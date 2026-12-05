import { expect, it } from "vitest";
import { cameraView, freezeFrame, transitionProgress } from "./view";

const focus = { x: 0.5, y: 0.5 };
it("samples the six new cameras and keeps a tilted panel covered", () => {
  const camera = (kind: Parameters<typeof cameraView>[0], t: number) => cameraView(kind, focus, t, t * 40, 1280);
  expect(camera("snap-zoom", 0.2).zoom).toBeCloseTo(camera("snap-zoom", 1).zoom);
  expect(camera("pull-back", 0).zoom).toBeGreaterThan(camera("pull-back", 1).zoom);
  expect(camera("handheld", 0.2).x).not.toBe(camera("handheld", 0.4).x);
  expect(camera("dutch-tilt", 1)).toMatchObject({ angle: 9, overscan: expect.closeTo(1.27, 1) });
  expect(camera("crab-track", 0).x).not.toBe(camera("crab-track", 1).x);
  expect(camera("freeze-frame", 0.3)).toEqual(camera("freeze-frame", 0.6));
});

it("holds a single source frame then resumes at the exact last frame", () => {
  const params = { freeze_at: 0.3, hold_frames: 20 };
  expect(freezeFrame(30, 101, params)).toEqual({ sample: 30, frozen: true });
  expect(freezeFrame(49, 101, params)).toEqual({ sample: 30, frozen: true });
  expect(freezeFrame(50, 101, params)).toEqual({ sample: 30, frozen: false });
  expect(freezeFrame(100, 101, params)).toEqual({ sample: 100, frozen: false });
  expect(freezeFrame(0, 1, params)).toEqual({ sample: 0, frozen: false });
  expect(transitionProgress(3, 60, { frames: 20 })).toBeLessThan(transitionProgress(3, 60, { frames: 8 }));
  expect(transitionProgress(0, 1, { frames: 20 })).toBe(1);
});
