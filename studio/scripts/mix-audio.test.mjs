import { mkdtempSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, test } from "vitest";
import { TimelineSchema } from "../src/timing.ts";
import { fileMusicGain, loadVoice, mixAudio } from "./mix-audio.mjs";
import { RATE, writeWave } from "./wave.mjs";

let temp;
afterEach(() => {
  if (temp) rmSync(temp, { recursive: true, force: true });
});

test.each(["file", "synthesized"])("mixes %s music and cue effects against narration RMS", (source) => {
  temp = mkdtempSync(join(tmpdir(), "ytubi-voice-"));
  mkdirSync(join(temp, "speech"));
  const path = join(temp, "speech", "giong.wav");
  const timeline = TimelineSchema.parse({
    duration: 3.5, audio: "speech/giong.wav",
    lines: [{ i: 1, start: 1.1, end: 1.6 }, { i: 2, start: 1.95, end: 2.45 }],
  });
  const timelinePath = join(temp, "timeline.json");
  expect(() => loadVoice(timelinePath, timeline, temp)).toThrow(/thiếu file giọng/);
  writeWave(path, new Float32Array(RATE), 1);
  expect(() => loadVoice(timelinePath, timeline, temp)).toThrow(/ngắn hơn timeline/);
  const samples = Float32Array.from({ length: RATE * timeline.duration }, (_, i) =>
    timeline.lines.some(({ start, end }) => i >= RATE * start && i < RATE * end)
      ? 0.2 * Math.sin(i / 10) : 0);
  writeWave(path, samples, 1);
  const voice = loadVoice(timelinePath, timeline, temp);
  // Opposite stereo channels isolate the music in the raw mix by subtraction.
  const bed = Float32Array.from({ length: RATE * 10 * 2 }, (_, i) =>
    (i % 2 ? -1 : 1) * 0.2 * Math.sin(2 * Math.PI * 200 * Math.floor(i / 2) / RATE));
  const musicPath = join(temp, "bed.wav");
  if (source === "file") writeWave(musicPath, bed, 2, 3);
  const effect = Float32Array.from({ length: RATE * 0.2 }, (_, i) => 0.03 * Math.sin(i / 6));
  const result = mixAudio({
    temp, first: 0, last: 104, total: 240, voice,
    cues: [{ frame: 15, kind: "pop" }, { frame: 36, kind: "stinger" }],
    effects: new Map([["pop", effect], ["stinger", effect.map((sample) => sample * 8)]]),
    changes: [{ from: 0, kind: "bed" }],
    music: new Map([["bed", bed]]),
    musicFile: source === "file" ? musicPath : undefined,
  });
  const { voiceRmsDbfs, music, effects, activeSeconds } = result.speechLevels;
  expect(activeSeconds).toBeCloseTo(1);
  const expectGap = (rms, min, max) => {
    expect(Number.isFinite(rms)).toBe(true);
    expect(voiceRmsDbfs - rms).toBeGreaterThanOrEqual(min);
    expect(voiceRmsDbfs - rms).toBeLessThanOrEqual(max);
  };
  expectGap(music.withSpeechRmsDbfs, 22, 27);
  expectGap(music.withoutSpeechRmsDbfs, 16, 20);
  expectGap(effects.withoutSpeechRmsDbfs, 6, 11);
  expectGap(effects.withSpeechRmsDbfs, 6, 16);
  expect(effects.speechDuckDb).toBeGreaterThan(0);
  expect(effects.speechDuckDb).toBeLessThanOrEqual(5);

  const raw = readFileSync(join(temp, "mix.wav"));
  const pauseLevels = Array.from({ length: 37 }, (_, block) => {
    const start = Math.round((1.59 + block / 100) * RATE);
    let power = 0;
    for (let offset = 0; offset < RATE / 100; offset++) {
      const byte = 44 + (start + offset) * 8;
      power += ((raw.readFloatLE(byte) - raw.readFloatLE(byte + 4)) / 2) ** 2;
    }
    return 10 * Math.log10(power / (RATE / 100));
  });
  const peak = Math.max(...pauseLevels);
  const peakIndex = pauseLevels.indexOf(peak);
  expect(peak - pauseLevels[0]).toBeGreaterThan(3);
  expect(pauseLevels.at(-1)).toBeCloseTo(pauseLevels[0], 1);
  for (let i = 1; i < pauseLevels.length; i++) {
    const step = pauseLevels[i] - pauseLevels[i - 1];
    expect(Math.abs(step)).toBeLessThan(2);
    expect(i <= peakIndex ? step : -step).toBeGreaterThanOrEqual(-0.02);
  }
});

test("file music is 26 dB below the reference effect energy", () => {
  expect(10 * Math.log10(25 * fileMusicGain(25, 4) ** 2 / 4)).toBeCloseTo(-26);
  expect(fileMusicGain(0, 0)).toBeCloseTo(0.25 * 10 ** (-6 / 20));
});

test("retains the 26 dB cue-window reference when rendering without narration", () => {
  temp = mkdtempSync(join(tmpdir(), "ytubi-no-voice-"));
  const musicFile = join(temp, "bed.wav");
  const tone = (i) => 0.2 * Math.sin(i / 10);
  writeWave(musicFile, Float32Array.from({ length: RATE * 6 * 2 }, (_, i) => tone(Math.floor(i / 2))), 2);
  const result = mixAudio({
    temp, first: 30, last: 59, total: 150, musicFile,
    cues: [{ frame: 35, kind: "pop" }],
    effects: new Map([["pop", Float32Array.from({ length: RATE / 4 }, (_, i) => tone(i))]]),
  });
  const { activeSeconds, effectsRmsDbfs, musicRmsDbfs } = result.musicLevels;
  expect(activeSeconds).toBeCloseTo(0.25);
  expect(effectsRmsDbfs - musicRmsDbfs).toBeCloseTo(26);
  expect(result.speechLevels).toBeUndefined();
});
