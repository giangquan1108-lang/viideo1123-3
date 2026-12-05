
import { createRequire } from "node:module";
import React from "react";
import { describe, expect, it } from "vitest";
import { ANIMATIONS, PROP_TYPES } from "#scenes/catalog";
import { PropSchema, ScenesSchema } from "#scenes/schema";
import { listMissingProps, PROP_REGISTRY, samplePropAnimation, SceneProp } from "./index";

const { renderToStaticMarkup } = createRequire(import.meta.url)("react-dom/server") as {
  renderToStaticMarkup: (element: React.ReactElement) => string;
};
const center = { x: 0.5, y: 0.5 };
const prop = (type: string, fields = {}) => PropSchema.parse({ id: type, type, pos: center, ...fields });
const draw = (item: ReturnType<typeof prop>, progress = 0) =>
  renderToStaticMarkup(React.createElement("svg", null, React.createElement(SceneProp, { prop: item, from: center, progress })));

describe("đạo cụ", () => {
  it("render mọi loại đã khai báo thành SVG riêng, có chữ và dùng được khi thiếu params", () => {
    expect(Object.keys(PROP_REGISTRY)).toEqual(Object.keys(PROP_TYPES));
    const svg = Object.keys(PROP_TYPES).map((type) => {
      const html = draw(prop(type, { text: "Vàng & dầu" }));
      expect(html).not.toMatch(/undefined|NaN|data-missing-prop/);
      expect(html).toContain("Vàng &amp; dầu");
      return html.replace(/data-prop="[^"]+"/, "");
    });
    expect(new Set(svg).size).toBe(Object.keys(PROP_TYPES).length);
  });

  it("đếm số trên LED và trụ xăng trong cửa sổ, giữ nhãn tĩnh", () => {
    for (const type of ["bang-led", "tru-xang"]) {
      const item = prop(type, {
        text: "Giá mới", params: { dinh_dang: "≈ {n} USD" },
        animation: { kind: "dem-so", from: 180.5, to: 190.5, start: 0.25, end: 0.75 },
      });
      expect(draw(item, 0)).toContain("≈ 180,5 USD");
      expect(draw(item, 0.5)).toContain("≈ 185,5 USD");
      expect(draw(item, 1)).toContain("≈ 190,5 USD");
      expect(draw(item, 1)).toContain("Giá mới");
    }
  });

  it("vẽ dần biểu đồ và xử lý dãy một điểm, dãy đều và số hữu hạn rất lớn", () => {
    const chart = (diem: number[]) => prop("bang-dien-tu", {
      params: { diem, mau: "do", nhan: "Giá vàng" }, animation: { kind: "ve-bieu-do" },
    });
    const item = chart([10, 12, 8]);
    const beginning = draw(item, 0).match(/points="([^"]+)"/)?.[1].split(",");
    expect(beginning?.map(Number)).toEqual([-155, expect.closeTo(16.5)]);
    expect(draw(item, 1)).toContain("155,66");
    expect(draw(item, 1)).toContain("#ff776a");
    expect(draw(item, 1)).toContain("Giá vàng");
    for (const data of [[5], [3, 3], [-1e308, 1e308]]) {
      expect(draw(chart(data), 1)).not.toMatch(/NaN|Infinity/);
    }
  });

  it("lần lượt đổ domino, quay kim, đổi trạng thái vàng, bơm bóng và làm mọc tiền", () => {
    const domino = prop("domino", { params: { nhan: ["DẦU", "XĂNG", "ĐÔ LA"], da_do: 1 }, animation: { kind: "do" } });
    expect(draw(domino, 0.5).match(/rotate\(81\)/g)).toHaveLength(2);
    expect(draw(domino, 1).match(/rotate\(81\)/g)).toHaveLength(3);
    expect(draw(domino, 1)).toContain("ĐÔ LA");
    const gauge = prop("van-dong-ho", { animation: { kind: "quay-kim", from: 0.3, to: 0.8 } });
    expect(draw(gauge, 0)).toContain('transform="rotate(-50)" stroke="#c63d40"');
    expect(draw(gauge, 1)).toContain('transform="rotate(75)" stroke="#c63d40"');
    for (const trang_thai of ["thuong", "ngu", "kinh-ram", "mu-cuu-ho"]) {
      const gold = prop("thoi-vang", { params: { trang_thai, nhan: ["NỖI SỢ", "LÃI THẤP"] }, animation: { kind: "do" } });
      expect(draw(gold, 1)).toContain('rotate(82 50 39)');
      expect(draw(gold, 1)).toContain("NỖI SỢ · LÃI THẤP");
    }
    expect(draw(prop("bong-bay", { animation: { kind: "phong", from: 1, to: 2 } }), 1)).toContain('rotate(0) scale(2)');
    expect(draw(prop("thoi-vang", { animation: { kind: "xep" } }), 1)).toContain('rotate(0) scale(0.18)');
    const savings = prop("so-tiet-kiem", { animation: { kind: "moc", from: 0, to: 4 } });
    expect(draw(savings, 0)).not.toContain("#8fd1a2");
    expect(draw(savings, 1).match(/#8fd1a2/g)).toHaveLength(4);
  });

  it("đổi hình khi mở/đóng và vẽ thông tin biển, cờ, số tầng", () => {
    for (const type of ["ket-sat", "tram-thu-phi", "bang-ron", "thuoc-day"]) {
      const open = prop(type, { animation: { kind: "mo" } });
      const close = prop(type, { animation: { kind: "dong" } });
      expect(draw(open, 0)).not.toEqual(draw(open, 1));
      expect(draw(close, 1)).toEqual(draw(open, 0));
      expect(draw(close, 0)).toEqual(draw(open, 1));
    }
    expect(draw(prop("nga-ba", { params: { trai: "LÃI CAO", phai: "HẠ LÃI" } }))).toMatch(/LÃI CAO.*HẠ LÃI/);
    const pallet = draw(prop("pallet", { params: { co: "VIỆT NAM", cao: 3 } }));
    expect(pallet).toContain("VIỆT NAM");
    expect(pallet.match(/#eaae4a|#f8d26b/g)).toHaveLength(9);
  });

  it("sinh chuyển động hữu hạn cho mọi kind, giữ tọa độ biên khi có đường đi", () => {
    const to = { x: 0.8, y: 0.8 };
    for (const kind of ANIMATIONS) {
      const item = prop("coc", { animation: { kind, start: 0.2, end: 0.8 } });
      const begin = samplePropAnimation(item, 0, center, to);
      const middle = samplePropAnimation(item, 0.49, center, to);
      const end = samplePropAnimation(item, 1, center, to);
      expect([begin.t, end.t]).toEqual([0, 1]);
      expect([middle.x, middle.y, middle.dx, middle.dy, middle.rotation, middle.size].every(Number.isFinite)).toBe(true);
      if (kind === "roi" || kind === "bay" || kind === "truot") {
        expect([begin.x, begin.y, end.x, end.y]).toEqual([center.x, center.y, to.x, to.y]);
        expect(middle.x).toBeGreaterThan(center.x);
        expect(middle.x).toBeLessThan(to.x);
      }
      if (kind === "roi") expect(middle.rotation).toBeGreaterThan(0);
      if (kind === "bay") expect(middle.dy).toBeLessThan(0);
      if (kind === "rung") expect(middle.dx).not.toBe(0);
    }
    expect(samplePropAnimation(prop("to-giay", { animation: { kind: "bay" } }), 1, center).dx).toBe(105);
  });

  it("hiện khung nét đứt, báo instance thiếu ở cả hai khung và xử lý text an toàn", () => {
    const unknown = prop("constructor");
    const split = prop("<lạ>");
    expect(draw(split)).toContain('stroke-dasharray="11 8"');
    expect(draw(split)).toContain("&lt;lạ&gt;");
    const scenes = ScenesSchema.parse({
      version: 2, id: "test", fps: 30, shots: [{
        id: "s1", line: 4, set: "tiem-vang", actors: [], props: [unknown, prop("domino")],
        split: { set: "kho-vang", actors: [], props: [split] },
      }],
    });
    expect(listMissingProps(scenes)).toEqual([
      { id: "constructor", type: "constructor", shot: "s1", line: 4, panel: "main" },
      { id: "<lạ>", type: "<lạ>", shot: "s1", line: 4, panel: "split" },
    ]);
  });
});
