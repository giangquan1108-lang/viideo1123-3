import { expect, it } from "vitest";
import { boil, popIn } from "./boil";

it("boil lặp lại theo seed và frame, đổi nhịp mỗi bốn frame trong biên độ nhẹ", () => {
  const offsets = Array.from({ length: 24 }, (_, frame) => boil("quan", frame));
  expect(offsets.every((n) => Math.abs(n) <= 0.85)).toBe(true);
  expect(offsets[0]).toBe(offsets[3]);
  expect(offsets[4]).not.toBe(offsets[3]);
  expect(boil("quan", 8)).toBe(offsets[8]);
  expect(boil("cuong", 8)).not.toBe(offsets[8]);
});

it("đạo cụ vượt kích thước đích rồi trở về đúng kích thước", () => {
  expect(popIn(0)).toBe(0);
  expect(popIn(0.6)).toBeGreaterThan(1);
  expect(popIn(1)).toBe(1);
});
