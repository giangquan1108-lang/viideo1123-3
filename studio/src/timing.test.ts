import { describe, expect, it } from "vitest";
import scriptFixture from "../fixtures/kich_ban.json";
import sceneFixture from "../fixtures/scenes.json";
import { checkScenes } from "./scenes/schema";
import { cameraView, transitionProgress } from "./scenes/view";
import { findShot, lineTimes, shotTimes } from "./timing";
import { timeLines } from "./thoi-gian";

const { kichBan, scenes } = checkScenes(scriptFixture, sceneFixture);
const kb = kichBan!;
const sc = scenes!;

describe("shot timing", () => {
  it("reuses the animatic estimate and covers every frame once", () => {
    const { shots, total } = shotTimes(kb, sc);
    expect(total).toBe(timeLines(kb).total);
    expect(shots[0].from).toBe(0);
    expect(shots[shots.length - 1].from + shots[shots.length - 1].dur).toBe(total);
    for (const [i, shot] of shots.entries()) {
      expect(findShot(shots, shot.from)).toBe(i);
      expect(findShot(shots, shot.from + shot.dur - 1)).toBe(i);
      if (i > 0) expect(shot.from).toBe(shots[i - 1].from + shots[i - 1].dur);
    }
  });

  const timeline = {
    lines: kb.lines.map(({ i }, index) => ({ i, start: 1 + index * 2, end: 2 + index * 2 })),
  };

  it("honors absolute audio offsets, gap and weighted shot boundaries", () => {
    const { shots, lines, total } = shotTimes(kb, sc, timeline);
    expect(lines[0]).toEqual({ i: 1, from: 30, talkEnd: 60, dur: 60 });
    expect(shots[0].from).toBe(0);
    expect(total).toBe(300);
    expect(shots.slice(-2).map(({ dur }) => dur)).toEqual([20, 10]);
  });

  it("includes trailing silence from the recording duration", () => {
    const { shots, lines, total } = shotTimes(kb, sc, { ...timeline, duration: 10.5 });
    expect(total).toBe(315);
    expect(lines[4].talkEnd).toBe(300);
    expect(shots[5].from + shots[5].dur).toBe(315);
    expect(() => lineTimes(kb, { ...timeline, duration: 9.5 })).toThrow(/duration/);
  });

  it("reserves a frame for a tiny weight", () => {
    const shots = sc.shots.map((shot) => ({ ...shot, weight: shot.id === "doi-chieu" ? Number.MIN_VALUE : 1 }));
    expect(shotTimes(kb, { ...sc, shots }, timeline).shots.slice(-2).map(({ dur }) => dur)).toEqual([29, 1]);
  });

  it("rejects overlaps and incomplete timelines", () => {
    expect(() => lineTimes(kb, { lines: timeline.lines.slice(1) })).toThrow(/đúng một mục/);
    const lines = timeline.lines.map((row, index) => index === 0 ? { ...row, end: 4 } : row);
    expect(() => lineTimes(kb, { lines })).toThrow(/start\/end/);
  });

  it("identifies shots whose timing cannot fit every shot", () => {
    const lines = timeline.lines.map((row, index) => index === 4 ? { ...row, end: 9.01 } : row);
    expect(() => shotTimes(kb, sc, { lines })).toThrow(/van-lai-suat, doi-chieu/);
  });
});

describe("camera and transition", () => {
  it("pushes toward its focus and pans in each direction", () => {
    const point = { x: 0.5, y: 0.5 };
    const start = cameraView("day-vao", point, 0, 0, 1280);
    const end = cameraView("day-vao", point, 1, 100, 1280);
    expect(start.zoom).toBe(1);
    expect(end.zoom).toBeGreaterThan(start.zoom);
    expect(end.x + 640 * end.zoom).toBeCloseTo(640);
    for (const [kind, sign] of [["lia-trai", 1], ["lia-phai", -1]] as const) {
      expect(sign * (cameraView(kind, point, 1, 30, 1280).x - cameraView(kind, point, 0, 0, 1280).x)).toBeGreaterThan(0);
    }
  });

  it("limits a transition to the first half of a short shot", () => {
    expect(transitionProgress(0, 1)).toBe(1);
    expect(transitionProgress(0, 6)).toBeLessThan(1);
    expect(transitionProgress(2, 6)).toBe(1);
  });
});

