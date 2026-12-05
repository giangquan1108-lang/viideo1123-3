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

// Tham khảo nhấn từ khoá của claude-stickman-shorts, src/kit/Overlays.tsx.
const amount = String.raw`\d+(?:[.,]\d+)*(?:[ \u00a0]?[-–][ \u00a0]?\d+(?:[.,]\d+)*)?`;
const currency = String.raw`(?:(?:nghìn|ngàn|triệu|tỷ|tỉ)\s+)?(?:USD|VND|VNĐ|đồng|đô\s+la|[₫$€£])(?:\s*[/／]\s*(?:lượng|chỉ|ounce|oz|thùng))?`;
const numberKeyword = new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${amount}\s*(?:%|${currency}|(?:triệu|tỷ|tỉ)(?:\s*[/／]\s*(?:lượng|chỉ))?)|[$€£₫]\s*${amount}|(?:USD|VND|VNĐ)(?:\s*[/／]\s*(?:lượng|chỉ|ounce|oz|thùng))?)(?![\p{L}\p{N}])`, "giu");
const properName = /(?<![\p{L}\p{N}])(?:Fed|[A-ZĐ]{2,}[A-ZĐ0-9]*)(?![\p{L}\p{N}])/gu;
const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function subtitleRuns(row: string, keywords: string[] = []) {
  const custom = keywords.map((word) => escape(word.normalize("NFC").trim())).filter(Boolean);
  const patterns = custom.length ? [numberKeyword, properName,
    new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${custom.join("|")})(?![\p{L}\p{N}])`, "giu"),
  ] : [numberKeyword, properName];
  const matches = patterns.flatMap((pattern) =>
    [...row.matchAll(pattern)].map((match) => ({ from: match.index!, to: match.index! + match[0].length })));
  const ranges: typeof matches = [];
  for (const match of matches.sort((a, b) => a.from - b.from || b.to - a.to)) {
    const previous = ranges[ranges.length - 1];
    if (previous && previous.to >= match.from) previous.to = Math.max(previous.to, match.to);
    else ranges.push(match);
  }
  let start = 0;
  const runs = ranges.flatMap(({ from, to }) => {
    const before = row.slice(start, from);
    start = to;
    return [...(before ? [{ text: before, highlight: false }] : []), { text: row.slice(from, to), highlight: true }];
  });
  if (start < row.length) runs.push({ text: row.slice(start), highlight: false });
  return runs;
}
