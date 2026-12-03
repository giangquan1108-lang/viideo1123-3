import type { LineTime } from "../timing";
import { stripDialogueTags, type Line } from "../thoi-gian";

const WIDTH = 42;
const size = (text: string) => Array.from(text).length;

export function subtitleRows(text: string) {
  const rows: string[] = [];
  let row = "";
  for (const word of text.normalize("NFC").match(/\S+/gu) ?? []) {
    if (row && size(row) + 1 + size(word) > WIDTH) {
      rows.push(row);
      row = "";
    }
    const chars = Array.from(word);
    while (chars.length > WIDTH) rows.push(chars.splice(0, WIDTH).join(""));
    row = row ? row + " " + word : chars.join("");
  }
  if (row) rows.push(row);
  return rows;
}

export function subtitleCues({ text, sub }: Pick<Line, "text" | "sub">, { from, talkEnd }: Pick<LineTime, "from" | "talkEnd">) {
  const rows = subtitleRows(stripDialogueTags((sub ?? text).normalize("NFC")));
  const chunks: string[][] = [];
  for (let i = 0; i < rows.length; i += 2) chunks.push(rows.slice(i, i + 2));
  if (!chunks.length || talkEnd <= from) return [];
  const weights = chunks.map((chunk) => size(chunk.join(" ")));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const frames = talkEnd - from;
  // Reserve a frame per chunk whenever the dialogue interval permits it.
  const reserve = frames >= chunks.length ? 1 : 0;
  let used = 0;
  let start = from;
  return chunks.flatMap((chunk, i) => {
    used += weights[i];
    const end = from + (i + 1) * reserve + Math.round((frames - reserve * chunks.length) * used / total);
    const cue = { from: start, to: end, rows: chunk };
    start = end;
    return cue.to > cue.from ? [cue] : [];
  });
}
