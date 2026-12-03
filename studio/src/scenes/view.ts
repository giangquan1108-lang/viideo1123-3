import type { CameraKind } from "#scenes/catalog";
import { FPS } from "../timing";

export const WIDTH = 1280;
export const HEIGHT = 720;

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));
const ease = (n: number) => n * n * (3 - 2 * n);

export function cameraView(kind: CameraKind, focus: { x: number; y: number }, progress: number, frame: number, width: number) {
  const p = ease(progress);
  const zoom = {
    toan: 1, trung: 1.28, can: 1.7, "day-vao": 1 + 0.58 * p, "keo-ra": 1.58 - 0.58 * p,
    "lia-trai": 1.28, "lia-phai": 1.28, rung: 1.08,
  }[kind];
  const pan = kind === "lia-trai" ? 0.2 - 0.4 * p : kind === "lia-phai" ? -0.2 + 0.4 * p : 0;
  const shakeX = kind === "rung" ? Math.sin(frame * 1.8) * 7 : 0;
  const shakeY = kind === "rung" ? Math.cos(frame * 2.1) * 5 : 0;
  return {
    zoom,
    x: clamp(width * (0.5 - (focus.x + pan) * zoom) + shakeX, width * (1 - zoom), 0),
    y: clamp(HEIGHT * (0.5 - focus.y * zoom) + shakeY, HEIGHT * (1 - zoom), 0),
  };
}

export function transitionProgress(frame: number, duration: number) {
  const frames = Math.min(Math.round(FPS * 0.45), Math.floor(duration / 2));
  return frames === 0 ? 1 : ease(clamp((frame + 1) / frames, 0, 1));
}

