import { footOffset, solveLimb, type Gait, type Joint } from "./ik";
import { QUAN_NECK_Y } from "../nhan-vat";
// Khung xương người que: góc khớp theo dáng, nội suy, chu kỳ đi bộ.
// Toạ độ cục bộ của khung 400x600 (giống component "Dáng chuẩn" trong Figma), chân chạm đất ở y≈552.
import type { Pose } from "../scenes/catalog.ts";

/** Góc (độ) của [cánh tay trên, cẳng tay] cho tay bên TRÁI màn hình và tay bên PHẢI màn hình. 0° = sang phải, 90° = xuống. */
export type ArmAngles = { l: [number, number]; r: [number, number] };

export const POSE_ANGLES: Record<Pose, ArmAngles> = {
  "dung": { l: [112, 98], r: [68, 82] },
  "moi": { l: [112, 98], r: [-15, -52] },
  "chi": { l: [112, 98], r: [-6, -10] },
  "chong-hong": { l: [130, 50], r: [50, 130] },
  "nhun-vai": { l: [140, 215], r: [40, -35] },
  "om-mat": { l: [112, 98], r: [-25, -137] },
  "khoanh-tay": { l: [120, -8], r: [60, 188] },
  "gio-tay": { l: [112, 98], r: [-40, -64] },
  "cam-kinh-lup": { l: [130, 50], r: [36, -52] },
  "vo-tay": { l: [146, -22], r: [34, 202] },
};

export type Body = {
  neck: [number, number];
  shoulder: [number, number];
  hip: [number, number];
  upper: number;
  fore: number;
  leg: number;
};

export const BODY_QUAN: Body = { neck: [200, QUAN_NECK_Y], shoulder: [200, 272], hip: [200, 400], upper: 70, fore: 64, leg: 152 };
export const BODY_CUONG: Body = { neck: [200, 232], shoulder: [200, 260], hip: [200, 400], upper: 72, fore: 66, leg: 152 };
export const BODY_CAST: Body = { neck: [200, 205], shoulder: [200, 262], hip: [200, 400], upper: 70, fore: 64, leg: 152 };

const rad = (d: number) => (d * Math.PI) / 180;
const pt = (o: [number, number], len: number, deg: number): [number, number] => [o[0] + len * Math.cos(rad(deg)), o[1] + len * Math.sin(rad(deg))];

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const blendAngle = (a: number, b: number, t: number) => a + ((((b - a + 180) % 360) + 360) % 360 - 180) * t;

export function blendAngles(a: ArmAngles, b: ArmAngles, t: number): ArmAngles {
  return {
    l: [blendAngle(a.l[0], b.l[0], t), blendAngle(a.l[1], b.l[1], t)],
    r: [blendAngle(a.r[0], b.r[0], t), blendAngle(a.r[1], b.r[1], t)],
  };
}

/** Điểm khớp của hai tay. */
export function arms(body: Body, ang: ArmAngles, targets: Partial<Record<"l" | "r", Joint>> = {}) {
  const le = pt(body.shoulder, body.upper, ang.l[0]);
  const lh = pt(le, body.fore, ang.l[1]);
  const re = pt(body.shoulder, body.upper, ang.r[0]);
  const rh = pt(re, body.fore, ang.r[1]);
  return {
    l: targets.l ? solveLimb(body.shoulder, targets.l, body.upper, body.fore, -1) : [body.shoulder, le, lh],
    r: targets.r ? solveLimb(body.shoulder, targets.r, body.upper, body.fore, 1) : [body.shoulder, re, rh],
  };
}

export function legs(body: Body, gait: Gait | null) {
  const half = body.leg / 2;
  // Mốc neo cố định giúp chuyển động chân bên kia không kéo chân trụ lên khỏi sàn.
  const ground = gait ? body.hip[1] + 138 - Math.abs(gait.stepY) / 4 : pt(body.hip, body.leg, 77)[1] + 26 * Math.sin(rad(8));
  const leg = (side: -1 | 1): Joint[] => {
    if (!gait) {
      const angle = 90 - side * 13;
      const ankle = pt(body.hip, body.leg, angle);
      return [body.hip, pt(body.hip, half, angle), ankle, pt(ankle, 26, side < 0 ? 172 : 8)];
    }
    const offset = footOffset(gait, side < 0 ? 0 : 0.5);
    const ankle: Joint = [body.hip[0] + offset.x + side * 13, ground + offset.y];
    const chain = solveLimb(body.hip, ankle, half, half, -1);
    return [...chain, [chain[2][0] + 24, chain[2][1]]];
  };
  return { l: leg(-1), r: leg(1), ground };
}

export const poly = (p: [number, number][]) => p.map(([x, y], k) => `${k ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
