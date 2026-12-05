import { expect, it } from "vitest";
import { footOffset, solveLimb, type Joint } from "./ik";
import { samplePuppet } from "./motion";
import { BODY_QUAN, legs, POSE_ANGLES } from "./skeleton";

const distance = (a: Joint, b: Joint) => Math.hypot(a[0] - b[0], a[1] - b[1]);

it("reaches an in-range target, clamps far and near targets, and keeps both segments rigid", () => {
  for (const [target, reach] of [[[45, 60], 75], [[300, 0], 130], [[0, 0], 10]] as const) {
    const [root, elbow, hand] = solveLimb([0, 0], [...target], 70, 60, 1);
    expect(distance(root, elbow)).toBeCloseTo(70);
    expect(distance(elbow, hand)).toBeCloseTo(60);
    expect(distance(root, hand)).toBeCloseTo(reach);
    if (reach === 75) expect(hand).toEqual([expect.closeTo(45), expect.closeTo(60)]);
  }
});

it.each([false, true])("locks the stance toe in stage coordinates across frames, mirrored=%s", (mirrored) => {
  const width = 640;
  const scale = 720 / 1460;
  const sample = (frame: number) => samplePuppet({
    actor: { id: "q", role: "quan", pos: "giua", action: "di", scale: 1 },
    from: { x: mirrored ? 0.75 : 0.25, y: 0.80 },
    to: { x: mirrored ? 0.25 : 0.75, y: 0.86 },
    frame, fps: 30, durationInFrames: 101, width,
  });
  const world = (frame: number) => {
    const motion = sample(frame);
    const feet = legs(BODY_QUAN, motion.gait);
    const worldToe = ([x, y]: Joint) => [motion.x * width + (x - 200) * scale * motion.turn, motion.y * 720 + (y - feet.ground) * scale];
    return { motion, left: worldToe(feet.l[3]), right: worldToe(feet.r[3]) };
  };
  const a = world(2);
  const b = world(5);
  expect(footOffset(a.motion.gait!, 0).planted).toBe(true);
  expect(footOffset(b.motion.gait!, 0).planted).toBe(true);
  expect(b.left).toEqual(a.left.map((n) => expect.closeTo(n, 7)));
  expect(b.right).not.toEqual(a.right);
  const leftStep = footOffset(a.motion.gait!, 0).x;
  expect((a.motion.arms.l[0] - POSE_ANGLES.dung.l[0]) * leftStep).toBeGreaterThan(0);
  expect(sample(50).gait!.phase).toBeCloseTo(sample(100).gait!.phase / 2);
});
