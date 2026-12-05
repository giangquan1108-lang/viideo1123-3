import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { FPS } from "../src/timing.ts";
import { RATE, writeWave } from "./wave.mjs";
import { musicLoop } from "./music-loop.mjs";

const SAMPLES_PER_FRAME = RATE / FPS;
const FADE = 1.2 * RATE;
export const FILE_MUSIC_BELOW_FX_DB = 26;
const SPEECH_BLOCK = RATE / 100;
const MUSIC_SPEECH_DB = -24;
const MUSIC_QUIET_DB = -18;
const EFFECTS_QUIET_DB = -8;
const EFFECTS_DUCK_DB = -4;
const dbGain = (db) => 10 ** (db / 20);
const rmsDbfs = (energy, count) => energy > 0 ? 10 * Math.log10(energy / count) : null;

function runFfmpeg(args) {
  const result = spawnSync("ffmpeg", ["-hide_banner", "-nostdin", ...args], { encoding: "utf8" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr || "FFmpeg không hoàn tất.");
  return result.stderr;
}

export function loadVoice(timelinePath, timeline, temp) {
  if (isAbsolute(timeline.audio) || /^[A-Za-z]:/.test(timeline.audio)) {
    throw new Error("timeline.json: audio phải là đường dẫn tương đối.");
  }
  const path = resolve(dirname(timelinePath), timeline.audio);
  if (!existsSync(path)) throw new Error(`timeline.json: thiếu file giọng ${path}`);
  const pcm = join(temp, "giong.f32");
  try {
    runFfmpeg(["-loglevel", "error", "-y", "-i", path, "-map", "0:a:0",
      "-ac", "2", "-ar", String(RATE), "-f", "f32le", pcm]);
  } catch (error) {
    throw new Error(`Không đọc được file giọng ${path}: ${error.message}`);
  }
  const data = readFileSync(pcm);
  const stereo = new Float32Array(data.buffer, data.byteOffset, data.length / 4);
  const required = timeline.duration ?? timeline.lines.at(-1).end;
  if (!stereo.length || stereo.length / 2 < Math.round(required * RATE)) {
    throw new Error(`File giọng ngắn hơn timeline (${required} s): ${path}`);
  }
  const activity = new Uint8Array(Math.ceil(stereo.length / 2 / SPEECH_BLOCK));
  for (const { start, end } of timeline.lines) {
    const first = Math.round(start * RATE);
    const last = Math.round(end * RATE);
    for (let block = Math.floor(first / SPEECH_BLOCK); block * SPEECH_BLOCK < last; block++) {
      const from = Math.max(first, block * SPEECH_BLOCK);
      const to = Math.min(last, (block + 1) * SPEECH_BLOCK);
      let energy = 0;
      for (let t = from * 2; t < to * 2; t++) energy += stereo[t] ** 2;
      if (energy > (to - from) * 2 * 0.005 ** 2) activity[block] = 1;
    }
  }
  return { stereo, activity };
}

function speechEnvelope(activity) {
  const blend = new Float32Array(activity.length + 1);
  // Hold for 50 ms between syllables, then release over 120 ms.
  let distance = Infinity;
  for (let block = 0; block < blend.length; block++) {
    distance = activity[block] || activity[block - 1] ? 0 : distance + 1;
    blend[block] = Math.max(0, Math.min(1, (17 - distance) / 12));
  }
  distance = Infinity;
  for (let block = blend.length - 1; block >= 0; block--) {
    distance = activity[block] ? 0 : distance + 1;
    const progress = Math.max(blend[block], 1 - distance / 7);
    blend[block] = progress ** 2 * (3 - 2 * progress);
  }
  return (sample) => {
    const block = Math.floor(sample / SPEECH_BLOCK);
    const start = blend[block] ?? 0;
    const end = blend[block + 1] ?? 0;
    const fraction = (sample % SPEECH_BLOCK) / SPEECH_BLOCK;
    return start + (end - start) * fraction;
  };
}

function addMusic(output, begin, end, changes, music) {
  const bedGain = 0.40;
  const edgeFade = Math.min(0.22 * RATE, (end - begin) / 2);
  for (let index = 0; index < changes.length; index++) {
    const { kind, from } = changes[index];
    const start = from * SAMPLES_PER_FRAME;
    const next = (changes[index + 1]?.from ?? Infinity) * SAMPLES_PER_FRAME;
    const current = music.get(kind);
    const prior = index > 0 ? music.get(changes[index - 1].kind) : undefined;
    const priorStart = index > 0 ? changes[index - 1].from * SAMPLES_PER_FRAME : 0;
    const fade = Math.min(FADE, next - start);
    for (let t = Math.max(start, begin); t < Math.min(next, end); t++) {
      const i = (t - begin) * 2;
      const p = Math.min(1, (t - start) / fade);
      const head = ((t - start) * 2) % current.length;
      const tail = prior ? ((t - priorStart) * 2) % prior.length : 0;
      const edge = Math.min(1, (t - begin) / edgeFade, (end - t - 1) / edgeFade);
      const gain = bedGain * edge;
      for (let channel = 0; channel < 2; channel++) {
        const outgoing = prior && p < 1 ? prior[tail + channel] * (1 - p) : 0;
        const incoming = current[head + channel] * (prior ? p : 1);
        output[i + channel] = (incoming + outgoing) * gain;
      }
    }
  }
}

const CUE_GAIN = {
  vuot: 0.38, pop: 0.47, ting: 0.43, "ka-ching": 0.51, thich: 0.58,
  "tich-tac": 0.60, "xi-hoi": 0.56, boing: 0.43, riser: 0.49, stinger: 0.51,
};

function cueWindows(cues, effects, duration) {
  const windows = [];
  for (const cue of [...cues].sort((a, b) => a.frame - b.frame)) {
    const start = cue.frame * SAMPLES_PER_FRAME;
    const samples = effects.get(cue.kind);
    const end = Math.min(start + samples.length, duration);
    if (start >= end) continue;
    const layer = { start, end, samples, gain: (CUE_GAIN[cue.kind] ?? 0.55) };
    const previous = windows.at(-1);
    if (previous && start <= previous.end) {
      previous.end = Math.max(previous.end, end);
      previous.layers.push(layer);
    } else {
      windows.push({ start, end, layers: [layer] });
    }
  }
  return windows;
}

function cueBus(window, start, end, renderEnd = Infinity) {
  const bus = new Float32Array(end - start);
  for (const layer of window.layers) {
    for (let t = Math.max(start, layer.start); t < Math.min(end, layer.end); t++) {
      const fade = Math.min(1, (renderEnd - t - 1) / 240);
      bus[t - start] += layer.samples[t - layer.start] * layer.gain * fade;
    }
  }
  return bus;
}

export function fileMusicGain(musicEnergy, effectsEnergy) {
  const reference = musicEnergy > 0 && effectsEnergy > 0 ? Math.sqrt(effectsEnergy / musicEnergy) : 2.5;
  return 10 ** (-FILE_MUSIC_BELOW_FX_DB / 20) * reference;
}

function addFileMusic(output, begin, end, total, temp, musicFile, windows, voice) {
  const pcm = join(temp, "nhac.f32");
  runFfmpeg(["-loglevel", "error", "-i", musicFile, "-map", "0:a:0",
    "-ac", "2", "-ar", String(RATE), "-f", "f32le", pcm]);
  const data = readFileSync(pcm);
  if (!data.length) throw new Error("File nhạc không có mẫu âm thanh.");
  const duration = total * SAMPLES_PER_FRAME;
  const { sampleAt, ...schedule } =
    musicLoop(new Float32Array(data.buffer, data.byteOffset, data.length / 4), RATE, duration);
  let musicEnergy = 0;
  let effectsEnergy = 0;
  let activeSamples = 0;
  for (const window of voice ? [] : windows) {
    const effectBus = cueBus(window, window.start, window.end);
    for (let t = window.start; t < window.end; t++) {
      musicEnergy += (sampleAt(t, 0) ** 2 + sampleAt(t, 1) ** 2) / 2;
      effectsEnergy += effectBus[t - window.start] ** 2;
    }
    activeSamples += effectBus.length;
  }
  const gain = voice ? 1 : fileMusicGain(musicEnergy, effectsEnergy);
  for (let t = begin; t < end; t++) {
    for (let channel = 0; channel < 2; channel++) {
      output[(t - begin) * 2 + channel] = sampleAt(t, channel) * gain;
    }
  }
  if (voice) return schedule;
  return {
    ...schedule, gain, activeSeconds: activeSamples / RATE,
    musicRmsDbfs: activeSamples && musicEnergy > 0 ? 10 * Math.log10(musicEnergy * gain ** 2 / activeSamples) : null,
    effectsRmsDbfs: activeSamples && effectsEnergy > 0 ? 10 * Math.log10(effectsEnergy / activeSamples) : null,
  };
}

function activityLevels() {
  return [0, 1].map(() => ({ count: 0, energy: 0, duckEnergy: 0 }));
}

function voicePower(voice, begin, end) {
  let energy = 0;
  let count = 0;
  for (let t = begin; t < end; t++) {
    if (!voice.activity[Math.floor(t / SPEECH_BLOCK)]) continue;
    energy += (voice.stereo[t * 2] ** 2 + voice.stereo[t * 2 + 1] ** 2) / 2;
    count++;
  }
  return { energy, count };
}

function musicGains([quiet, speech], referencePower) {
  if (!(referencePower > 0)) return [1, 1];
  const quietTarget = referencePower * dbGain(MUSIC_QUIET_DB) ** 2 * quiet.count;
  const speechTarget = referencePower * dbGain(MUSIC_SPEECH_DB) ** 2 * speech.count;
  const quietDry = quiet.energy - quiet.duckEnergy;
  const speechDry = speech.energy - speech.duckEnergy;
  const determinant = quietDry * speech.duckEnergy - speechDry * quiet.duckEnergy;
  // Solve for the two squared gains, including attack and release samples in both measurements.
  if (determinant > 0) {
    const quietGain = (quietTarget * speech.duckEnergy - speechTarget * quiet.duckEnergy) / determinant;
    const speechGain = (quietDry * speechTarget - speechDry * quietTarget) / determinant;
    if (quietGain >= speechGain && speechGain > 0) return [quietGain, speechGain];
  }
  // A silent stem or uneven source may provide only one usable reference.
  // Keep a 6 dB envelope and anchor it to the audible speech group when available.
  const ratio = dbGain(MUSIC_SPEECH_DB - MUSIC_QUIET_DB) ** 2;
  const reference = speech.energy > 0 ? speech : quiet;
  const target = speech.energy > 0 ? speechTarget : quietTarget;
  const weighted = reference.energy - reference.duckEnergy * (1 - ratio);
  const gain = weighted > 0 ? target / weighted : 1;
  return [gain, gain * ratio];
}

function levelMusic(output, begin, end, groupAt, envelopeAt, referencePower) {
  const levels = activityLevels();
  for (let t = begin; t < end; t++) {
    const i = (t - begin) * 2;
    const power = (output[i] ** 2 + output[i + 1] ** 2) / 2;
    const group = levels[groupAt(t)];
    group.count++;
    group.energy += power;
    group.duckEnergy += power * envelopeAt(t);
  }
  const [quietGain, speechGain] = musicGains(levels, referencePower);
  for (const group of levels) {
    group.energy = (group.energy - group.duckEnergy) * quietGain + group.duckEnergy * speechGain;
  }
  for (let t = begin; t < end; t++) {
    const i = (t - begin) * 2;
    const gain = Math.sqrt(quietGain + (speechGain - quietGain) * envelopeAt(t));
    output[i] *= gain;
    output[i + 1] *= gain;
  }
  return levels;
}

function mixEffects(output, begin, end, windows, groupAt, envelopeAt, referencePower) {
  const levels = activityLevels();
  const buses = [];
  for (const window of windows) {
    const start = Math.max(begin, window.start);
    const stop = Math.min(end, window.end);
    if (start >= stop) continue;
    const bus = cueBus(window, start, stop, end);
    const windowLevels = activityLevels();
    if (groupAt) {
      for (let i = 0; i < bus.length; i++) {
        const t = start + i;
        const group = windowLevels[groupAt(t)];
        const power = bus[i] ** 2;
        group.count++;
        group.energy += power;
        group.duckEnergy += power * dbGain(EFFECTS_DUCK_DB * envelopeAt(t)) ** 2;
      }
    }
    // One gain per cue window keeps loud cue clusters from overpowering speech.
    // The gain stays constant across the window, including across speech boundaries.
    const loudest = Math.max(...windowLevels.map(({ energy, count }) => count ? energy / count : 0));
    const target = referencePower * dbGain(EFFECTS_QUIET_DB) ** 2;
    const windowGain = loudest > 0 && target > 0 ? Math.sqrt(target / loudest) : 1;
    windowLevels.forEach(({ energy, count, duckEnergy }, index) => {
      levels[index].count += count;
      levels[index].energy += energy * windowGain ** 2;
      levels[index].duckEnergy += duckEnergy * windowGain ** 2;
    });
    buses.push({ start, bus, windowGain });
  }
  const [quiet, speech] = levels;
  const gain = quiet.duckEnergy > 0 && referencePower > 0
    ? Math.min(dbGain(3), dbGain(EFFECTS_QUIET_DB) * Math.sqrt(referencePower * quiet.count / quiet.duckEnergy))
    : 1;
  for (const { start, bus, windowGain } of buses) {
    for (let i = 0; i < bus.length; i++) {
      const t = start + i;
      const offset = (t - begin) * 2;
      const value = bus[i] * windowGain * gain * (envelopeAt ? dbGain(EFFECTS_DUCK_DB * envelopeAt(t)) : 1);
      output[offset] += value;
      output[offset + 1] += value;
    }
  }
  return {
    withSpeechRmsDbfs: rmsDbfs(speech.duckEnergy * gain ** 2, speech.count),
    withoutSpeechRmsDbfs: rmsDbfs(quiet.duckEnergy * gain ** 2, quiet.count),
    speechDuckDb: speech.energy > 0 ? 10 * Math.log10(speech.energy / speech.duckEnergy) : null,
    withSpeechSeconds: speech.count / RATE,
    withoutSpeechSeconds: quiet.count / RATE,
  };
}

function normalizationFilter(raw, ceiling) {
  const target = `loudnorm=I=-14:TP=${ceiling}:LRA=11`;
  const analysis = runFfmpeg(["-i", raw, "-af", target + ":print_format=json", "-f", "null", "-"]);
  const measured = JSON.parse(analysis.slice(analysis.lastIndexOf("{"), analysis.lastIndexOf("}") + 1));
  // ebur128 needs at least one 400 ms block for an integrated measurement.
  return Number.isFinite(Number(measured.input_i))
    ? target + `:measured_I=${measured.input_i}:measured_TP=${measured.input_tp}:measured_LRA=${measured.input_lra}:measured_thresh=${measured.input_thresh}:offset=${measured.target_offset}:linear=true`
    : `alimiter=limit=${10 ** (ceiling / 20)}:level=false:latency=true`;
}

export function mixAudio({ temp, first, last, total = last + 1, cues, changes, effects, music, musicFile, voice }) {
  const begin = first * SAMPLES_PER_FRAME;
  const end = (last + 1) * SAMPLES_PER_FRAME;
  const output = new Float32Array((end - begin) * 2);
  const windows = cueWindows(cues, effects, total * SAMPLES_PER_FRAME);
  const musicLevels = musicFile
    ? addFileMusic(output, begin, end, total, temp, musicFile, windows, voice)
    : undefined;
  if (!musicFile) addMusic(output, begin, end, changes, music);

  let speechLevels;
  if (voice) {
    const groupAt = (t) => voice.activity[Math.floor(t / SPEECH_BLOCK)] ?? 0;
    const envelopeAt = speechEnvelope(voice.activity);
    const speech = voicePower(voice, begin, end);
    const reference = speech.count ? speech : voicePower(voice, 0, voice.stereo.length / 2);
    const referencePower = reference.energy / reference.count;
    const [quietMusic, speechMusic] = levelMusic(output, begin, end, groupAt, envelopeAt, referencePower);
    const effectLevels = mixEffects(output, begin, end, windows, groupAt, envelopeAt, referencePower);
    for (let t = begin; t < end; t++) {
      output[(t - begin) * 2] += voice.stereo[t * 2] ?? 0;
      output[(t - begin) * 2 + 1] += voice.stereo[t * 2 + 1] ?? 0;
    }
    const voiceRmsDbfs = rmsDbfs(reference.energy, reference.count);
    const musicRmsDbfs = rmsDbfs(speechMusic.energy, speechMusic.count);
    speechLevels = {
      activeSeconds: speech.count / RATE,
      voiceRmsDbfs,
      voiceReferenceScope: speech.count ? "rendered-range" : reference.count ? "full-timeline" : null,
      musicRmsDbfs,
      voiceOverMusicDb: voiceRmsDbfs != null && musicRmsDbfs != null ? voiceRmsDbfs - musicRmsDbfs : null,
      music: {
        withSpeechRmsDbfs: musicRmsDbfs,
        withoutSpeechRmsDbfs: rmsDbfs(quietMusic.energy, quietMusic.count),
      },
      effects: effectLevels,
    };
  } else {
    mixEffects(output, begin, end, windows);
  }

  const raw = join(temp, "mix.wav");
  const encoded = join(temp, "mix.m4a");
  writeWave(raw, output, 2, 3);
  const duration = (last - first + 1) / FPS;
  // Limiting PCM alone cannot guarantee the reconstructed AAC true peak.
  let ceiling = -3.5;
  let postGain = 0;
  const fileNormalization = musicFile ? normalizationFilter(raw, ceiling) : undefined;
  let accepted;
  for (let attempt = 0; attempt < (musicFile ? 4 : 3); attempt++) {
    const normalization = fileNormalization ?? normalizationFilter(raw, ceiling);
    const limiter = musicFile
      ? `,aresample=192000,volume=${postGain}dB,alimiter=limit=${10 ** (ceiling / 20)}:level=false:latency=true`
      : "";
    const candidate = musicFile ? join(temp, `mix-${attempt}.m4a`) : encoded;
    runFfmpeg(["-loglevel", "error", "-y", "-i", raw, "-af", normalization + limiter + ",apad",
      "-t", String(duration), "-c:a", "aac", "-b:a", "256k", "-ar", String(RATE), "-ac", "2", candidate]);
    const stats = runFfmpeg(["-i", candidate, "-af", "ebur128=peak=true:framelog=verbose", "-f", "null", "-"]);
    const peak = Number(/True peak:\s+Peak:\s+(-?(?:\d+(?:\.\d+)?|inf)) dBFS/i.exec(stats)?.[1].replace("-inf", "-Infinity"));
    const loudness = Number(/Integrated loudness:\s+I:\s+(-?\d+(?:\.\d+)?) LUFS/i.exec(stats)?.[1]);
    const loudnessError = duration >= 0.4 && loudness > -70 ? -14 - loudness : 0;
    if (peak <= -1.1) {
      if (!musicFile || Math.abs(loudnessError) <= 0.4) return { audio: candidate, musicLevels, speechLevels };
      if (!accepted || Math.abs(loudnessError) < accepted.error) {
        accepted = { audio: candidate, error: Math.abs(loudnessError) };
      }
    }
    if (!Number.isFinite(peak)) throw new Error("Không đọc được true peak của AAC.");
    if (peak > -1.1) ceiling -= Math.max(0.5, peak + 1.4);
    if (musicFile) postGain += Math.max(-3, Math.min(3, loudnessError));
  }
  if (accepted) return { audio: accepted.audio, musicLevels, speechLevels };
  throw new Error("True peak của AAC vẫn vượt ngưỡng sau ba lần trộn.");
}

export function muxAudio(video, audio, output) {
  runFfmpeg(["-loglevel", "error", "-y", "-i", video, "-i", audio,
    "-map", "0:v:0", "-map", "1:a:0", "-c", "copy", "-movflags", "+faststart", output]);
}
