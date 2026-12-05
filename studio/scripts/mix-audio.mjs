import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FPS } from "../src/timing.ts";
import { RATE, writeWave } from "./wave.mjs";
import { musicLoop } from "./music-loop.mjs";

const SAMPLES_PER_FRAME = RATE / FPS;
const FADE = 1.2 * RATE;

function runFfmpeg(args) {
  const result = spawnSync("ffmpeg", ["-hide_banner", "-nostdin", ...args], { encoding: "utf8" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr || "FFmpeg không hoàn tất.");
  return result.stderr;
}

// Voice hook: aligned stereo PCM and a precomputed 0..1 speech envelope.
function voiceDuck(voice) {
  let gain = 1;
  return (sample) => {
    const target = 1 - 0.64 * (voice?.activity[sample] ?? 0);
    gain += (target - gain) / ((target < gain ? 0.035 : 0.28) * RATE);
    return gain;
  };
}

function addMusic(output, begin, end, changes, music, voice) {
  const bedGain = 0.40;
  const edgeFade = Math.min(0.22 * RATE, (end - begin) / 2);
  const duckAt = voiceDuck(voice);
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
      const gain = bedGain * edge * duckAt(t);
      for (let channel = 0; channel < 2; channel++) {
        const outgoing = prior && p < 1 ? prior[tail + channel] * (1 - p) : 0;
        const incoming = current[head + channel] * (prior ? p : 1);
        output[i + channel] = (incoming + outgoing) * gain + (voice?.stereo[t * 2 + channel] ?? 0);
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

function addFileMusic(output, begin, end, total, temp, musicFile, cues, effects, voice) {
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
  for (const window of cueWindows(cues, effects, duration)) {
    const effectBus = new Float32Array(window.end - window.start);
    for (const layer of window.layers) {
      for (let t = layer.start; t < layer.end; t++) {
        effectBus[t - window.start] += layer.samples[t - layer.start] * layer.gain;
      }
    }
    for (let t = window.start; t < window.end; t++) {
      musicEnergy += (sampleAt(t, 0) ** 2 + sampleAt(t, 1) ** 2) / 2;
      effectsEnergy += effectBus[t - window.start] ** 2;
    }
    activeSamples += effectBus.length;
  }
  const gain = musicEnergy > 0 && effectsEnergy > 0
    ? 10 ** (-20 / 20) * Math.sqrt(effectsEnergy / musicEnergy)
    : 0.25;
  const duckAt = voiceDuck(voice);
  for (let t = begin; t < end; t++) {
    const duck = duckAt(t);
    for (let channel = 0; channel < 2; channel++) {
      output[(t - begin) * 2 + channel] =
        sampleAt(t, channel) * gain * duck + (voice?.stereo[t * 2 + channel] ?? 0);
    }
  }
  return {
    ...schedule, gain, activeSeconds: activeSamples / RATE,
    musicRmsDbfs: activeSamples && musicEnergy > 0 ? 10 * Math.log10(musicEnergy * gain ** 2 / activeSamples) : null,
    effectsRmsDbfs: activeSamples && effectsEnergy > 0 ? 10 * Math.log10(effectsEnergy / activeSamples) : null,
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
  const musicLevels = musicFile
    ? addFileMusic(output, begin, end, total, temp, musicFile, cues, effects, voice)
    : undefined;
  if (!musicFile) addMusic(output, begin, end, changes, music, voice);
  for (const cue of cues) {
    const samples = effects.get(cue.kind);
    const start = cue.frame * SAMPLES_PER_FRAME;
    for (let t = Math.max(start, begin); t < Math.min(end, start + samples.length); t++) {
      const i = (t - begin) * 2;
      const fade = Math.min(1, (end - t - 1) / 240);
      const value = samples[t - start] * (CUE_GAIN[cue.kind] ?? 0.55) * fade;
      output[i] += value;
      output[i + 1] += value;
    }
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
      if (!musicFile || Math.abs(loudnessError) <= 0.4) return { audio: candidate, musicLevels };
      if (!accepted || Math.abs(loudnessError) < accepted.error) {
        accepted = { audio: candidate, error: Math.abs(loudnessError) };
      }
    }
    if (!Number.isFinite(peak)) throw new Error("Không đọc được true peak của AAC.");
    if (peak > -1.1) ceiling -= Math.max(0.5, peak + 1.4);
    if (musicFile) postGain += Math.max(-3, Math.min(3, loudnessError));
  }
  if (accepted) return { audio: accepted.audio, musicLevels };
  throw new Error("True peak của AAC vẫn vượt ngưỡng sau ba lần trộn.");
}

export function muxAudio(video, audio, output) {
  runFfmpeg(["-loglevel", "error", "-y", "-i", video, "-i", audio,
    "-map", "0:v:0", "-map", "1:a:0", "-c", "copy", "-movflags", "+faststart", output]);
}
