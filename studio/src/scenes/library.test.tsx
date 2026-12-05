import React from "react";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { BLOCKS, FRAMES, SetRecipeSchema } from "#scenes/library";
import { checkScenes, PropSchema, type Prop } from "#scenes/schema";
import { PARAMETRIC_PROPS } from "../props/parametric";
import { SceneProp, listMissingProps } from "../props";
import { Puppet } from "../puppet";
import { resolveStagePoint, SetBackground } from "../sets";
import goldenV3 from "../../fixtures/scenes-vang-v3.json";

const { renderToStaticMarkup } = createRequire(import.meta.url)("react-dom/server") as {
  renderToStaticMarkup: (element: React.ReactElement) => string;
};

const script = {
  title: "Thử thư viện",
  lines: [{ i: 1, scene: "Mở", set: "xuong", speaker: "quan", expression: "dẫn chuyện", text: "Thử." }],
  sets: [{ id: "xuong", name: "Xưởng", desc: "Mẫu" }],
  cast: [{ id: "khach", name: "Khách", desc: "Vai thử" }],
};
const recipe = { frame: "trong-nha" as const, floor: 0.8, blocks: [
  { type: "quay-ban" as const, x: 0.16, y: 0.54, width: 0.42, height: 0.2, color: "#b98658" },
] };
const actor = { id: "guest", role: "khach", pos: "phai" as const, scale: 1 };
const scene = {
  version: 2, id: "mau", fps: 30,
  set_presets: { xuong: recipe },
  cast_presets: { khach: { shirt: "#a37562", apron: "#71a58b", hat: "phot", hand: "hop", label: "Khách" } },
  shots: [{ id: "s1", line: 1, set: "xuong", actors: [actor], props: [] as unknown[] }],
};

function drawing(type: string, params?: Prop["params"], fallback?: string) {
  return renderToStaticMarkup(<svg><SceneProp prop={{ id: "a", type, params, fallback, scale: 1, pos: "giua" }}
    from={{ x: 0.5, y: 0.5 }} progress={0.4} /></svg>);
}

describe("thư viện cảnh", () => {
  it("kiểm preset và nội tuyến, ánh xạ mốc, kiểm id và kích thước", () => {
    expect(checkScenes(script, scene).errors).toEqual([]);
    expect(checkScenes(script, { ...scene, set_presets: undefined, shots: [{ ...scene.shots[0], layout: recipe }] }).errors).toEqual([]);
    expect(checkScenes(script, { ...scene, set_presets: undefined }).errors.join()).toContain("chưa có trong danh mục");
    expect(resolveStagePoint("xuong", "phai", recipe)).toEqual({ x: 0.78, y: 0.8 });
    expect(SetRecipeSchema.safeParse({ ...recipe, blocks: [{ ...recipe.blocks[0], width: -1 }] }).success).toBe(false);
    expect(checkScenes(script, { ...scene, cast_presets: { "khong-co": {} } }).errors.join()).toContain("cast_presets.khong-co");
  });

  it("vẽ toàn bộ khối và khung", () => {
    for (const frame of FRAMES) {
      const result = renderToStaticMarkup(<svg><SetBackground id="mau" recipe={{
        frame, blocks: BLOCKS.map((type) => ({ type, x: 0.1, y: 0.1, width: 0.2, height: 0.2 })),
      }} /></svg>);
      for (const type of BLOCKS) expect(result).toContain(`data-block="${type}"`);
      expect(result).not.toMatch(/NaN|undefined/);
    }
  });

  it("yêu cầu điểm tựa và phát hiện vị trí rời sàn hoặc chuyển động bay", () => {
    const p = { id: "box", type: "hop", pos: "giua" };
    const check = (input: unknown) => checkScenes(script, { ...scene, shots: [{ ...scene.shots[0], props: [input] }] }).errors;
    expect(check(p).join()).toContain("support");
    expect(check({ ...p, support: { kind: "floor" } })).toEqual([]);
    expect(check({ ...p, to: { x: 0.6, y: 0.72 }, support: { kind: "floor" } }).join()).toContain("bám mặt đỡ");
    expect(check({ ...p, animation: { kind: "bay" }, support: { kind: "floor" } }).join()).toContain("bám mặt đỡ");
    expect(check({ ...p, pos: { x: 0.6, y: 0.72 }, support: { kind: "surface", y: 0.72 } })).toEqual([]);
    expect(check({ ...p, support: { kind: "air" } })).toEqual([]);
  });

  it("vẽ các nhóm đạo cụ tham số và dùng dữ liệu cho biến thể", () => {
    expect(Object.keys(PARAMETRIC_PROPS).length).toBeGreaterThanOrEqual(15);
    for (const type of Object.keys(PARAMETRIC_PROPS)) {
      const markup = drawing(type);
      expect(markup).toContain(`data-prop="${type}"`);
      expect(markup).not.toMatch(/NaN|undefined|data-missing/);
    }
    expect(drawing("bieu-do", { kieu: "duong", diem: [0, 5, -4] })).toContain("<polyline");
    expect(drawing("bieu-do", { kieu: "cot", diem: [0, 5, -4] })).toContain("<rect");
    expect(drawing("bieu-do", { kieu: "tron", diem: [3, 5, 4] })).toContain("stroke-dasharray");
    expect(drawing("xe", { loai: "tau", mau: "#883345" })).toContain("#883345");
    expect(drawing("duong-net-dut", { diem: [[0, 0], [0, 0]], vat: "tau" })).not.toContain("NaN");
  });

  it("dùng icon Tabler và truy vết nhãn thay thế khi thiếu đạo cụ", () => {
    expect(drawing("icon", { ten: "map-pin", net: 3, nen: "#f0dfa4" })).toContain('data-icon="map-pin"');
    expect(drawing("icon", { ten: "constructor" })).toContain('data-missing-icon="constructor"');
    const missing = { id: "missing", type: "constructor", pos: "giua", support: { kind: "graphic" }, fallback: "Dự phòng" };
    const checked = checkScenes(script, { ...scene, shots: [{ ...scene.shots[0], props: [missing] }] });
    expect(checked.errors).toEqual([]);
    expect(checked.warnings[0]).toContain("Dự phòng");
    expect(listMissingProps(checked.scenes!)).toEqual([{ id: "missing", type: "constructor", shot: "s1", line: 1, panel: "main" }]);
    expect(drawing("constructor", undefined, "Dự phòng")).toContain("Dự phòng");
  });

  it("dùng con rối chung và vẽ nhận diện vai phụ từ dữ liệu", () => {
    const parsed = checkScenes(script, scene);
    const markup = renderToStaticMarkup(<svg><Puppet actor={{ ...actor, facing: "trai" }}
      wardrobe={parsed.scenes?.cast_presets?.khach} from={{ x: 0.5, y: 0.8 }} fps={30} frame={6} durationInFrames={90} /></svg>);
    for (const token of ["#a37562", "#71a58b", "#d5a06d", "Khách"]) expect(markup).toContain(token);
  });

  it("đặt domino d053a trên bè nổi và giữ preset eo biển", () => {
    const raw = goldenV3.shots.find(({ id }) => id === "d053a")!;
    expect(raw.set).toBe("eo-bien");
    const prop = PropSchema.parse(raw.props[0]);
    expect(prop.support?.kind).toBe("float");
    expect(renderToStaticMarkup(<svg><SceneProp prop={prop} from={{ x: 0.65, y: 0.72 }} progress={0.68} /></svg>))
      .toContain('data-support="floating-deck"');
  });

  it("kịch bản thử dùng đủ năm preset, ba vai dữ liệu và không cần nhãn dự phòng", () => {
    const path = process.env.YTUBI_SAMPLE_SCRIPT;
    if (!path) return;
    const read = (p: string) => JSON.parse(readFileSync(p, "utf8").replace(/^\uFEFF/, ""));
    const checked = checkScenes(read(path), read("fixtures/ca-phe/scenes.json"));
    expect(checked.errors).toEqual([]);
    expect(checked.warnings).toEqual([]);
    expect(new Set(checked.scenes?.shots.map(({ set }) => set)).size).toBe(5);
    expect(new Set(checked.scenes?.shots.flatMap(({ actors }) =>
      actors.filter(({ role }) => checked.scenes?.cast_presets?.[role]).map(({ role }) => role))).size).toBe(3);
  });
});

