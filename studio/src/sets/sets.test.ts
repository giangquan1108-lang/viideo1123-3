
import { createRequire } from "node:module";
import React from "react";
import { describe, expect, it } from "vitest";
import { MARKS, MARK_POINTS, SET_IDS } from "#scenes/catalog";
import { resolveStagePoint, SET_REGISTRY, SetBackground } from "./index";

const { renderToStaticMarkup } = createRequire(import.meta.url)("react-dom/server") as {
  renderToStaticMarkup: (element: React.ReactElement) => string;
};
const draw = (props: React.ComponentProps<typeof SetBackground>) =>
  renderToStaticMarkup(React.createElement("svg", null, React.createElement(SetBackground, props)));

describe("bối cảnh", () => {
  it("vẽ đủ mười ba hình phân biệt được và có đủ mốc chân", () => {
    expect(Object.keys(SET_REGISTRY)).toEqual([...SET_IDS]);
    const markup = SET_IDS.map((id) => {
      for (const mark of MARKS) expect(resolveStagePoint(id, mark)).toEqual(MARK_POINTS[mark]);
      const svg = draw({ id });
      expect(svg).toContain('width="1280" height="720"');
      expect(svg).toContain("<path");
      return svg.replace(/data-set="[^"]+"/, "");
    });
    expect(new Set(markup).size).toBe(13);
  });

  it("giữ tọa độ tự do và cho thay artwork độc lập với mốc", () => {
    const id = "tiem-vang";
    const pos = { x: 0.12, y: 0.91 };
    expect(resolveStagePoint(id, pos)).toBe(pos);
    const next = draw({ id, Artwork: () => React.createElement("circle", { id: "new-art" }), width: 640, height: 360 });
    expect(next).toContain('id="new-art"');
    expect(next).toContain('scale(0.5 0.5)');
    expect(next).not.toContain('width="1280"');
    expect(resolveStagePoint(id, "giua")).toEqual(MARK_POINTS.giua);
  });

  it("báo lỗi id ngoài danh mục", () => {
    expect(() => resolveStagePoint("constructor", "giua")).toThrow(/chưa có/);
  });
});
