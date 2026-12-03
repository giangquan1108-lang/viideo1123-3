// Khi chưa có timeline.json (chưa thu giọng), ước lượng thời lượng mỗi dòng theo số âm tiết,
// cùng công thức với viet-kich-ban/scripts/kiem_tra.py.
export type Line = {
  i: number; scene: string; speaker: "quan" | "cuong"; expression: string;
  text: string; sub?: string | null; visual: string | null; onscreen: string | null; sources: string[];
};
export type KichBan = { title: string; lines: Line[] };

export const FPS = 30;
export const INTRO_SEC = 3;
export const OUTRO_SEC = 3;
const SYLLABLES_PER_MIN = 200;
export const GAP_SEC = 0.35;
const MIN_LINE_SEC = 1.6;

export const stripDialogueTags = (text: string) => text.replace(/\[(cười|thở dài)\]/g, " ");

export const syllables = (t: string) =>
  stripDialogueTags(t).replace(/[^\p{L}\p{N}\s-]/gu, " ").split(/[\s-]+/).filter(Boolean).length;

export type Timed = Line & { from: number; dur: number };

export function timeLines<T extends Pick<Line, "text">>(kb: { lines: T[] }): { timed: (T & { from: number; dur: number })[]; total: number } {
  let t = INTRO_SEC * FPS;
  const timed = kb.lines.map((l) => {
    const speak = Math.max(MIN_LINE_SEC, (syllables(l.text) / SYLLABLES_PER_MIN) * 60);
    const dur = Math.round((speak + GAP_SEC) * FPS);
    const item = { ...l, from: t, dur };
    t += dur;
    return item;
  });
  return { timed, total: t + OUTRO_SEC * FPS };
}
