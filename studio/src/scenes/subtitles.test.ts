import { expect, it } from "vitest";
import { lineTimes } from "../timing";
import { KichBanSchema } from "./schema";
import { subtitleCues, subtitleRows, subtitleRuns } from "./subtitles";

const time = { i: 9, from: 12, dur: 125, talkEnd: 130 };

it("uses written subtitles while keeping the spoken line's timing", () => {
  const line = {
    i: 1, scene: "Vàng", speaker: "quan", expression: "dẫn chuyện",
    text: "Vàng giảm chín phẩy năm phần trăm vào ngày mười sáu tháng chín.",
  };
  const legacy = KichBanSchema.parse({ title: "Vàng", lines: [line] });
  const written = KichBanSchema.parse({ title: "Vàng", lines: [{ ...line, sub: "Vàng giảm 9,5% vào ngày 16/9." }] });
  const schedule = lineTimes(written);
  expect(schedule).toEqual(lineTimes(legacy));
  const [lineTime] = schedule.lines;
  expect(subtitleCues(written.lines[0], lineTime)).toEqual([
    { from: lineTime.from, to: lineTime.talkEnd, rows: ["Vàng giảm 9,5% vào ngày 16/9."] },
  ]);
});

it("falls back for missing or null subtitles and strips dialogue tags from either field", () => {
  const text = "[cười] Phét [thở dài]";
  for (const line of [{ text }, { text, sub: null }]) {
    expect(subtitleCues(line, time)).toEqual([{ from: 12, to: 130, rows: ["Phét"] }]);
  }
  expect(subtitleCues({ text, sub: "[cười] Fed [thở dài]" }, time)).toEqual([{ from: 12, to: 130, rows: ["Fed"] }]);
  expect(subtitleCues({ text, sub: "" }, time)).toEqual([]);
  expect(subtitleCues({ text: "[cười]" }, time)).toEqual([]);
});

it("handles Vietnamese accents, short text, whitespace and empty lines", () => {
  expect(subtitleCues({ text: "  Vàng   lên đỉnh.  " }, time)).toEqual([{ from: 12, to: 130, rows: ["Vàng lên đỉnh."] }]);
  expect(subtitleRows("Cường".normalize("NFD"))).toEqual(["Cường"]);
  expect(subtitleCues({ text: "   " }, time)).toEqual([]);
});

it("distributes long dialogue over consecutive two-row cues only during speech", () => {
  const text = "Ngày mười sáu tháng chín, Phét tăng lãi suất lần đầu tiên kể từ năm hai nghìn không trăm hai mươi ba.";
  const cues = subtitleCues({ text: "Lời đọc.", sub: text }, time);
  expect(cues).toHaveLength(2);
  expect(cues[0].from).toBe(time.from);
  expect(cues[0].to).toBe(cues[1].from);
  expect(cues[1].to).toBe(time.talkEnd);
  expect(cues[0].to - cues[0].from).toBeGreaterThan(cues[1].to - cues[1].from);
  expect(cues.flatMap(({ rows }) => rows).join(" ")).toBe(text);
  for (const { rows } of cues) {
    expect(rows.length).toBeLessThanOrEqual(2);
    rows.forEach((row) => expect(Array.from(row).length).toBeLessThanOrEqual(42));
  }
});

it("wraps single unbroken strings without dropping characters or emitting empty frames", () => {
  const text = "ă".repeat(128);
  expect(subtitleRows(text).map((row) => row.length)).toEqual([42, 42, 42, 2]);
  expect(subtitleRows(text).join("")).toBe(text);
  expect(subtitleCues({ text }, { ...time, talkEnd: time.from + 2 })).toHaveLength(2);
  expect(subtitleCues({ text }, { ...time, talkEnd: time.from })).toEqual([]);
});

it("tô màu phần trăm, tiền, tên riêng và từ khóa tùy chỉnh mà giữ từng ký tự", () => {
  const row = "Fed, SJC: 9,5%, 100 USD/thùng và Phố Wall.";
  const runs = subtitleRuns(row, ["phố wall", "SJC", "A+B"]);
  expect(runs.map(({ text }) => text).join("")).toBe(row);
  expect(runs.filter(({ highlight }) => highlight).map(({ text }) => text))
    .toEqual(["Fed", "SJC", "9,5%", "100 USD/thùng", "Phố Wall"]);
  expect(subtitleRuns("A+B và cộng đồng", ["A+B"]).filter(({ highlight }) => highlight).map(({ text }) => text)).toEqual(["A+B"]);
  const [cue] = subtitleCues({ text: "TTS thô", sub: "SJC 9,5%" }, { from: 0, talkEnd: 30 });
  expect(subtitleRuns(cue.rows[0]).filter(({ highlight }) => highlight).map(({ text }) => text)).toEqual(["SJC", "9,5%"]);
});
