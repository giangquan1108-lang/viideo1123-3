
import { spring } from "remotion";
import type { Pose } from "#scenes/catalog";
import type { Actor } from "#scenes/schema";
import { footOffset, sampleGait } from "./ik";
import { blendAngles, lerp, POSE_ANGLES, type ArmAngles } from "./skeleton";

export type StagePoint = { x: number; y: number };
export type MouthCue = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "X";

export type PuppetMotion = {
  actor: Actor;
  from: StagePoint;
  to?: StagePoint;
  frame: number;
  fps: number;
  durationInFrames: number;
  previousPose?: Pose;
  width?: number;
  height?: number;
};

export function samplePuppet({ actor, from, to, frame, fps, durationInFrames, previousPose, width = 1280, height = 720 }: PuppetMotion) {
  const { action = "dung", pose = "dung" } = actor;
  const progress = Math.max(0, Math.min(1, frame / Math.max(1, durationInFrames - 1)));
  const seconds = frame / fps;
  const entering = action === "vao";
  const exiting = action === "ra";
  const edge = actor.facing === "trai" ? (entering ? 1.24 : -0.24)
    : actor.facing === "phai" ? (entering ? -0.24 : 1.24)
    : from.x < 0.5 ? -0.24 : 1.24;
  // Với vào/ra và có to, pos/to lần lượt là đầu/cuối đường đi.
  const travelStart = entering && !to ? { x: edge, y: from.y } : from;
  const travelEnd = to ?? (exiting ? { x: edge, y: from.y } : from);
  const dx = travelEnd.x - travelStart.x;
  const dy = travelEnd.y - travelStart.y;
  const walking = (entering || exiting || action === "di") && (dx !== 0 || dy !== 0);
  const turn = actor.facing === "trai" || (!actor.facing && walking && dx < 0) ? -1 : 1;
  const scale = actor.scale * height / 1460;
  const gait = walking ? sampleGait(dx * width * turn / scale, dy * height / scale, progress) : null;

  const clap = pose === "vo-tay" ? (1 - Math.cos(seconds * Math.PI * 5)) / 2 : 0;
  const target = pose === "vo-tay"
    ? blendAngles({ l: [146, -55], r: [34, 235] }, POSE_ANGLES[pose], clap)
    : POSE_ANGLES[pose];
  const change = previousPose && previousPose !== pose
    ? spring({ frame: Math.max(0, frame), fps, config: { damping: 18, stiffness: 150 } })
    : 1;
  const angles = blendAngles(POSE_ANGLES[previousPose ?? pose], target, change);
  const swing = (phase: number) => gait ? 0.5 * footOffset(gait, phase).x : 0;
  const arms: ArmAngles = {
    l: [angles.l[0] + swing(0), angles.l[1] + swing(0)],
    r: [angles.r[0] + swing(0.5), angles.r[1] + swing(0.5)],
  };
  const fall = action === "nga" ? Math.min(1, progress * 2) : 0;
  return {
    x: walking || to ? lerp(travelStart.x, travelEnd.x, progress) : from.x,
    y: walking || to ? lerp(travelStart.y, travelEnd.y, progress) : from.y,
    turn,
    arms,
    gait,
    lift: action === "nhay" ? 110 * Math.sin(Math.PI * progress) ** 2 : 0,
    rotation: turn * 78 * fall ** 2,
    shake: action === "run" ? 5 * Math.sin(seconds * Math.PI * 22) : 0,
  };
}

export function faceMotion(id: string, seconds: number, speaking: boolean, mouthCue?: MouthCue) {
  let offset = 0;
  for (const char of id) offset = (offset * 31 + char.charCodeAt(0)) % 307;
  const blinkPhase = (seconds + offset / 100) % 3.07;
  return {
    blink: blinkPhase > 2.94,
    tilt: speaking ? 4 * Math.sin(seconds * Math.PI * 2.8) : 0,
    mouth: speaking ? mouthCue ?? (Math.sin(seconds * Math.PI * 9) > -0.1 ? "beat" : "X") : "X",
  } as const;
}
