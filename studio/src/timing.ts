import { z } from "zod";
import type { KichBan, Scenes, Shot } from "./scenes/schema";
import { FPS, GAP_SEC, timeLines } from "#thoi-gian";

export { FPS };

export const TimelineSchema = z.object({
  duration: z.number().finite().positive().optional(),
  audio: z.string().trim().min(1).optional(),
  lines: z.array(z.object({
    i: z.number().int().positive(),
    start: z.number().finite().min(0),
    end: z.number().finite(),
  }).passthrough()).min(1),
}).passthrough();
export type Timeline = z.infer<typeof TimelineSchema>;

export type LineTime = { i: number; from: number; dur: number; talkEnd: number };
export type ShotTime = { shot: Shot; index: number; from: number; dur: number; line: number };

export function lineTimes(kb: KichBan, timeline?: Timeline): { lines: LineTime[]; total: number } {
  if (!timeline) {
    const { timed, total } = timeLines(kb);
    return {
      lines: timed.map(({ i, from, dur }) => ({ i, from, dur, talkEnd: from + dur - Math.round(GAP_SEC * FPS) })),
      total,
    };
  }

  const times = timeline.lines;
  if (times.length !== kb.lines.length) throw new Error("timeline.json phải có đúng một mục cho mỗi dòng kịch bản.");
  times.forEach((entry, index) => {
    const previous = times[index - 1];
    if (entry.i !== kb.lines[index].i || entry.end <= entry.start || (previous && previous.end > entry.start)) {
      throw new Error(`timeline.json mục ${index + 1} (dòng ${entry.i}): kiểm tra id, thứ tự và khoảng start/end.`);
    }
  });
  const lines = times.map(({ i, start, end }, index) => {
    const from = Math.round(start * FPS);
    const talkEnd = Math.round(end * FPS);
    const next = times[index + 1];
    const until = next ? Math.round(next.start * FPS) : Math.max(from + 1, talkEnd, Math.ceil(end * FPS));
    if (until <= from) throw new Error(`timeline.json dòng ${i}: không đủ một frame ở ${FPS} fps.`);
    return { i, from, dur: until - from, talkEnd };
  });
  if (timeline.duration !== undefined && timeline.duration < times[times.length - 1].end) {
    throw new Error("timeline.json: duration phải phủ hết các khoảng nói.");
  }
  const last = lines[lines.length - 1];
  return { lines, total: Math.max(last.from + last.dur, Math.ceil((timeline.duration ?? 0) * FPS)) };
}

export function shotTimes(kb: KichBan, scenes: Scenes, timeline?: Timeline) {
  const { lines, total } = lineTimes(kb, timeline);
  const byLine = new Map<number, Shot[]>();
  for (const shot of scenes.shots) {
    const group = byLine.get(shot.line) ?? [];
    group.push(shot);
    byLine.set(shot.line, group);
  }

  const shots: ShotTime[] = [];
  for (const line of lines) {
    const group = byLine.get(line.i)!;
    if (group.length > line.dur) {
      throw new Error(`Dòng ${line.i} không đủ frame cho các shot: ${group.map(({ id }) => id).join(", ")}.`);
    }
    // Normalize weights before summing and reserve at least one frame for every shot.
    const largest = group.reduce((max, shot) => Math.max(max, shot.weight), 0);
    const weights = group.map((shot) => shot.weight / largest);
    const sum = weights.reduce((a, b) => a + b, 0);
    let cumulative = 0;
    let from = line.from;
    const endOfLine = line.from + line.dur;
    group.forEach((shot, j) => {
      cumulative += weights[j];
      const ideal = line.from + Math.round(line.dur * cumulative / sum);
      const end = Math.max(from + 1, Math.min(ideal, endOfLine - (group.length - j - 1)));
      shots.push({ shot, index: shots.length, from, dur: end - from, line: line.i });
      from = end;
    });
  }
  const first = shots[0];
  first.dur += first.from;
  first.from = 0;
  const last = shots[shots.length - 1];
  last.dur = total - last.from;
  return { shots, lines, total };
}

export function findShot(shots: ShotTime[], frame: number) {
  let lo = 0;
  let hi = shots.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (shots[mid].from <= frame) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

