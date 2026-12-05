export type Joint = [number, number];

// IK hai đoạn, tham khảo claude-stickman-shorts, src/kit/Stick.tsx.
export function solveLimb(origin: Joint, target: Joint, upper: number, lower: number, bend: number): [Joint, Joint, Joint] {
  const dx = target[0] - origin[0];
  const dy = target[1] - origin[1];
  const reach = Math.max(Math.abs(upper - lower) + 1e-6, Math.min(upper + lower, Math.hypot(dx, dy)));
  const angle = Math.atan2(dy, dx);
  const cosine = (upper ** 2 + reach ** 2 - lower ** 2) / (2 * upper * reach);
  const elbow = angle + bend * Math.acos(Math.max(-1, Math.min(1, cosine)));
  return [
    origin,
    [origin[0] + Math.cos(elbow) * upper, origin[1] + Math.sin(elbow) * upper],
    [origin[0] + Math.cos(angle) * reach, origin[1] + Math.sin(angle) * reach],
  ];
}

export type Gait = { phase: number; stepX: number; stepY: number };

export function footOffset(gait: Gait, phaseOffset: number) {
  const p = (gait.phase + phaseOffset) % 1;
  const swing = Math.max(0, p * 2 - 1);
  const catchUp = swing ** 2 * (3 - 2 * swing);
  const travel = 0.25 - p + catchUp;
  return {
    x: gait.stepX * travel,
    y: gait.stepY * travel - (Math.sin(Math.PI * swing) ** 2) * 33,
    planted: p <= 0.5,
  };
}

// Phase theo quãng đường, tham khảo strideCycles trong claude-stickman-shorts, src/kit/Stick.tsx.
export function sampleGait(dx: number, dy: number, progress: number): Gait {
  const cycles = Math.max(1, Math.ceil(Math.hypot(dx / 144, dy / 88)));
  return { phase: progress * cycles, stepX: dx / cycles, stepY: dy / cycles };
}
