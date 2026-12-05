import type { CameraKind, TransitionKind } from "#scenes/catalog";
import type { Shot } from "./schema";
import { FPS } from "../timing";

export const WIDTH = 1280;
export const HEIGHT = 720;

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));
const ease = (n: number) => n * n * (3 - 2 * n);

// Nhịp máy quay tham khảo papercut-explainer, library/papercut/kit/paper/camera.tsx.
export function cameraView(kind: CameraKind, focus: { x: number; y: number }, progress: number, frame: number, width: number, options?: Shot["camera_params"]) {
  const p = ease(progress);
  const strength = options?.strength ?? 1;
  const punch = clamp((frame - (options?.delay_frames ?? 0)) / 7, 0, 1);
  const zoom = {
    toan: 1, trung: 1.28, can: 1.7, "day-vao": 1 + 0.58 * p, "keo-ra": 1.58 - 0.58 * p,
    "lia-trai": 1.28, "lia-phai": 1.28, rung: 1.08,
    "snap-zoom": 1 + 0.65 * strength * (1 - (1 - punch) ** 4),
    "pull-back": 1 + 0.7 * strength * (1 - p),
    handheld: 1 + 0.16 * strength,
    "dutch-tilt": 1.18, "freeze-frame": 1.18, "crab-track": 1 + 0.35 * strength,
  }[kind];
  const direction = options?.direction === "right" ? -1 : 1;
  const pan = kind === "lia-trai" ? 0.2 - 0.4 * p : kind === "lia-phai" ? -0.2 + 0.4 * p
    : kind === "crab-track" ? direction * strength * (0.14 - 0.28 * p) : 0;
  const shakeX = kind === "rung" ? Math.sin(frame * 1.8) * 7
    : kind === "handheld" ? strength * (Math.sin(frame * 0.29) * 10 + Math.sin(frame * 0.71) * 2) : 0;
  const shakeY = kind === "rung" ? Math.cos(frame * 2.1) * 5
    : kind === "handheld" ? strength * Math.sin(frame * 0.41) * 7 : 0;
  const angle = kind === "dutch-tilt" ? direction * strength * 9 * p : 0;
  // Bù phần góc khung bị lộ khi xoay quanh tâm khung ngang hoặc khung chia đôi.
  const radians = Math.abs(angle) * Math.PI / 180;
  const overscan = Math.cos(radians) + Math.sin(radians) * Math.max(width / HEIGHT, HEIGHT / width);
  return {
    zoom, angle, overscan,
    x: clamp(width * (0.5 - (focus.x + pan) * zoom) + shakeX, width * (1 - zoom), 0),
    y: clamp(HEIGHT * (0.5 - focus.y * zoom) + shakeY, HEIGHT * (1 - zoom), 0),
  };
}

export function freezeFrame(frame: number, duration: number, options?: Shot["camera_params"]) {
  const last = duration - 1;
  const start = Math.round(last * (options?.freeze_at ?? 0.22));
  const hold = Math.min(options?.hold_frames ?? FPS, Math.max(0, last - start - 1));
  const end = start + hold;
  if (frame < start || hold === 0) return { sample: frame, frozen: false };
  if (frame < end) return { sample: start, frozen: true };
  return { sample: start + Math.round((frame - end) * (last - start) / (last - end)), frozen: false };
}

export function transitionProgress(frame: number, duration: number, options?: Shot["transition_params"]) {
  const frames = Math.min(options?.frames ?? Math.round(FPS * 0.45), Math.floor(duration / 2));
  return frames === 0 ? 1 : ease(clamp((frame + 1) / frames, 0, 1));
}

export function transitionKind(kind: TransitionKind) {
  return kind !== "cat" && kind !== "den";
}
