import { describe, expect, it } from "vitest";
import { musicLoop } from "./music-loop.mjs";

describe("musicLoop", () => {
  const rate = 4;
  const samples = Float32Array.from({ length: 24 * 2 }, (_, i) => i);

  it("repeats with a two-second equal-power overlap at every join", () => {
    const { sampleAt, joinCount, joinIntervalSeconds, crossfadeSeconds } = musicLoop(samples, rate, 64);
    expect(crossfadeSeconds).toBe(2);
    expect(joinIntervalSeconds).toBe(4);
    expect(joinCount).toBe(3);
    for (const start of [16, 32]) {
      expect(sampleAt(start - 1, 0)).toBe(30);
      expect(sampleAt(start, 0)).toBe(32);
      expect(sampleAt(start + 4, 1)).toBeCloseTo((41 + 9) / Math.sqrt(2));
      expect(sampleAt(start + 8, 0)).toBe(16);
    }
  });

  it("fades for one second at the start and three seconds at the end", () => {
    const { sampleAt, joinCount } = musicLoop(new Float32Array(200).fill(1), rate, 40);
    expect(joinCount).toBe(0);
    expect([0, 2, 4, 27, 33, 39].map((frame) => sampleAt(frame, 0))).toEqual([0, 0.5, 1, 1, 0.5, 0]);
  });

  it("shortens the overlap on a short file and supports single-sample input", () => {
    const short = musicLoop(samples.slice(0, 12), rate, 40);
    expect(short.crossfadeSeconds).toBe(0.5);
    expect(short.joinIntervalSeconds).toBe(1);
    expect(short.sampleAt(10, 1)).toBe(5);
    const single = musicLoop(new Float32Array([0.25, 0.5]), rate, 40);
    expect(single.crossfadeSeconds).toBe(0);
    expect(single.sampleAt(10, 1)).toBe(0.5);
  });

  it("starts the crossfade before a very quiet recorded tail", () => {
    const track = new Float32Array(20 * rate * 2).fill(0.5);
    track.fill(0.001, 17 * rate * 2);
    const loop = musicLoop(track, rate, 40 * rate);
    expect(loop.sourceSeconds).toBe(20);
    expect(loop.loopEndSeconds).toBe(17);
    expect(loop.joinIntervalSeconds).toBe(15);
    expect(loop.sampleAt(15 * rate, 0)).toBe(0.5);
  });
});
