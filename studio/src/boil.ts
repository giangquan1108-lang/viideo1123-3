// Tham khảo cadence vẽ từng lớp của weilanx-claude-videos, src/library/anim.ts.
export function boil(seed: string, frame: number, amplitude = 0.85) {
  let hash = Math.imul(Math.floor(frame / 4), 16777619);
  for (const char of seed) hash = Math.imul(hash ^ char.codePointAt(0)!, 16777619);
  hash = Math.imul(hash ^ (hash >>> 16), 0x45d9f3b);
  return (((hash ^ (hash >>> 16)) >>> 0) / 0xffffffff * 2 - 1) * amplitude;
}

// Tham khảo easing overshoot của weilanx-claude-videos, src/library/anim.ts.
export function popIn(progress: number) {
  const tail = 1 - Math.max(0, Math.min(1, progress));
  return 1 + 1.7 * tail ** 2 - 2.7 * tail ** 3;
}
