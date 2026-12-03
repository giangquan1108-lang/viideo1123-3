import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { SFX } from "../src/scenes/audio-catalog.ts";

export const RATE = 48000;
const sin = (cycles) => Math.sin(2 * Math.PI * cycles);
const clamp = (n) => Math.max(0, Math.min(1, n));
const gate = (t, length, attack, release) => clamp(t / attack) * clamp((length - t) / release);
const hz = (note) => 440 * 2 ** ((note - 69) / 12);

function strike(t, frequency, decay) {
  return t < 0 ? 0 : clamp(t * 300) * Math.exp(-t / decay) *
    (0.78 * sin(t * frequency) + 0.22 * sin(t * frequency * 2.71));
}

const EFFECTS = {
  vuot: [0.34, (t, white, low) => (0.58 * low + 0.22 * white + 0.2 * sin(170 * t + 1240 * t * t)) * Math.sin(Math.PI * t / 0.34) ** 2],
  pop: [0.16, (t) => sin(120 * t + 9 * (1 - Math.exp(-t * 45))) * Math.exp(-30 * t)],
  ting: [0.34, (t) => strike(t, 1175, 0.085)],
  "ka-ching": [0.51, (t, white) => 0.24 * white * Math.exp(-60 * t) + 0.45 * strike(t - 0.055, 1319, 0.083) + 0.56 * strike(t - 0.14, 1760, 0.105)],
  thich: [0.36, (t, white, low) => (0.72 * sin(57 * t + 1.6 * (1 - Math.exp(-26 * t))) + 1.2 * low) * Math.exp(-15 * t)],
  "tich-tac": [0.29, (t, white) => 0.54 * strike(t, 1110, 0.018) + 0.45 * strike(t - 0.14, 790, 0.024) + 0.24 * white * Math.exp(-85 * t)],
  "xi-hoi": [0.56, (t, white, low) => (0.6 * white + 0.65 * low) * (1 - t / 0.56) ** 2 * (0.8 + 0.2 * sin(17 * t))],
  boing: [0.43, (t) => sin(192 * t + 1.6 * sin(8 * t) * Math.exp(-5 * t)) * Math.exp(-8 * t)],
  riser: [0.75, (t, white, low) => (0.34 * sin(90 * t + 450 * t * t) + 0.38 * white + 0.6 * low) * (t / 0.75) ** 1.4],
  stinger: [0.63, (t) => 0.34 * strike(t, 262, 0.13) + 0.27 * strike(t, 392, 0.18) + 0.42 * strike(t, 523, 0.21)],
};

function synthEffect(kind) {
  const [length, wave] = EFFECTS[kind];
  let seed = 20261203;
  let low = 0;
  return Float32Array.from({ length: Math.round(length * RATE) }, (_, i) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const white = seed / 2 ** 31 - 1;
    low += 0.075 * (white - low);
    const t = i / RATE;
    return 0.77 * gate(t, length, 0.005, 0.028) * wave(t, white, low);
  });
}

const ARRANGEMENTS = {
  "to-mo": { bpm: 104, chords: [[48, 55, 59, 64], [45, 52, 55, 60], [41, 53, 57, 64], [43, 50, 57, 62]],
    pattern: [1, 3, 2, null, 1, 2, 3, null] },
  "cang-thang": { bpm: 120, chords: [[38, 57, 60, 65], [34, 53, 57, 62], [31, 50, 53, 58], [33, 52, 55, 61]],
    pattern: [1, 2, null, 1, 3, 2, null, 2] },
};

function synthMusic(kind) {
  const { bpm, chords, pattern } = ARRANGEMENTS[kind];
  const beat = 60 / bpm;
  const bars = 16;
  const length = Math.round(bars * 4 * beat * RATE);
  const samples = new Float32Array(length * 2);
  function note(start, seconds, midi, gain, pan, bass = false) {
    const freq = hz(midi);
    const from = Math.round(start * RATE);
    for (let j = 0; j < Math.round(seconds * RATE); j++) {
      const t = j / RATE;
      const sample = gain * gate(t, seconds, bass ? 0.025 : 0.009, Math.min(0.15, seconds / 2)) *
        Math.exp(-t * (bass ? 1.05 : 4)) *
        (sin(freq * t) + 0.25 * sin(2 * freq * t) + 0.10 * sin(3 * freq * t));
      // Tails from the final bar continue into the first bar of the loop.
      const i = ((from + j) % length) * 2;
      samples[i] += sample * (1 - pan);
      samples[i + 1] += sample * (1 + pan);
    }
  }
  for (let bar = 0; bar < bars; bar++) {
    const start = bar * 4 * beat;
    const chord = chords[bar % chords.length];
    const tense = kind === "cang-thang";
    note(start, 1.65 * beat, chord[0], 0.18, 0, true);
    note(start + 2 * beat, 1.72 * beat, chord[0] + (tense ? 12 : 7), 0.13, 0, true);
    pattern.forEach((degree, step) => {
      if (degree === null) return;
      const lift = !tense && bar % 8 >= 4 && step % 3 === 1 ? 12 : 0;
      note(start + step * beat / 2, beat * (tense ? 0.48 : 1.14), chord[degree] + lift,
        step % 4 === 0 ? 0.14 : 0.105, step % 2 === 0 ? -0.24 : 0.24);
    });
  }
  return samples;
}

export function writeWave(path, samples, channels, format = 1) {
  const bytes = format === 3 ? 4 : 2;
  const wav = Buffer.alloc(44 + samples.length * bytes);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(format, 20);
  wav.writeUInt16LE(channels, 22);
  wav.writeUInt32LE(RATE, 24);
  wav.writeUInt32LE(RATE * channels * bytes, 28);
  wav.writeUInt16LE(channels * bytes, 32);
  wav.writeUInt16LE(bytes * 8, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(wav.length - 44, 40);
  if (format === 3) {
    Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength).copy(wav, 44);
  } else {
    for (let i = 0; i < samples.length; i++) {
      wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), 44 + 2 * i);
    }
  }
  writeFileSync(path, wav);
}

export function generateAudio(folder, { synthesizeMusic = true } = {}) {
  mkdirSync(folder, { recursive: true });
  const effects = new Map(SFX.map((kind) => [kind, synthEffect(kind)]));
  const music = new Map(synthesizeMusic ? Object.keys(ARRANGEMENTS).map((kind) => [kind, synthMusic(kind)]) : []);
  for (const [kind, samples] of effects) writeWave(join(folder, kind + ".wav"), samples, 1);
  for (const [kind, samples] of music) writeWave(join(folder, kind + ".wav"), samples, 2);
  return { effects, music };
}
