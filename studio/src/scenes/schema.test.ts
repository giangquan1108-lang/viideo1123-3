import { spawnSync } from "node:child_process";
import { mkdtempSync, rmdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import script from "../../fixtures/kich_ban.json";
import fixture from "../../fixtures/scenes.json";
import { ActorSchema, AnimationSchema, checkScenes, PropSchema, ScenesSchema, ShotSchema } from "./schema";

const reference = ScenesSchema.parse(fixture);
const errors = (scenes: unknown, kb: unknown = script) => checkScenes(kb, scenes).errors.join("\n");
const shots = (...items: unknown[]) => ({ ...fixture, shots: items });
const [walk, led, chapter, domino, valve, split] = reference.shots;
const actor = walk.actors[0];
const prop = led.props[0];

it("parses the complete fixture with defaults, cast, weighted shots and a split", () => {
  const result = checkScenes(script, fixture);
  expect(result.errors).toEqual([]);
  expect(result.warnings).toEqual([]);
  expect(walk).toMatchObject({ weight: 1, camera: "toan", transition: "cat" });
  expect(actor).toMatchObject({ pos: "trai", to: "giua", action: "di", scale: 1 });
  expect(valve.line).toBe(split.line);
  expect([valve.weight, split.weight]).toEqual([2, 1]);
  expect(split.split?.set).toBe("tiem-vang");
  expect(chapter.title_card).toBe(script.lines.find(l => l.i === chapter.line)?.title_card);
  expect(chapter.transition).toBe("quet");
  expect(led).toMatchObject({ camera: "day-vao", focus: prop.id });
  expect(prop).toMatchObject({ scale: 1, animation: { kind: "dem-so", start: 0, end: 0.8 } });
  expect(domino.props[0].animation?.kind).toBe("do");
  expect(valve.props[0].animation).toMatchObject({ kind: "quay-kim", start: 0, end: 1 });
  expect(new Set(reference.shots.map(s => s.set)).size).toBeGreaterThanOrEqual(3);
  expect(new Set(reference.shots.flatMap(s => s.actors.map(a => a.pose))).size).toBeGreaterThanOrEqual(3);
});

describe("line and shot references", () => {
  it("rejects missing, unknown, reordered and nonadjacent lines", () => {
    expect(errors(shots(...reference.shots.slice(1)))).toContain(`chưa có shot cho dòng ${walk.line}`);
    expect(errors(shots({ ...walk, line: 999 }))).toContain(`"${walk.id}" (dòng 999).line`);
    expect(errors(shots(led, walk, ...reference.shots.slice(2)))).toContain("thứ tự dòng");
    expect(errors(shots(...reference.shots, { ...walk, id: "again" }))).toContain("liền nhau");
  });
  it("rejects duplicate shot ids and ambiguous line ids in the script", () => {
    expect(errors(shots(...reference.shots, split))).toContain("id shot bị trùng");
    expect(errors(fixture, { ...script, lines: [...script.lines, script.lines[0]] })).toContain("lines.5.i");
  });
  it("requires the exact script card on the first shot if a card is used", () => {
    for (const s of [walk, chapter]) {
      expect(errors(shots({ ...s, title_card: "khác" }))).toContain("trùng nguyên văn");
    }
    expect(errors(shots(chapter, { ...chapter, id: "again" }))).toContain("shot đầu");
  });
  it("checks the line reference of a missing asset", () => {
    const asset = { loai: "dao-cu", ten: "la", mo_ta: "Lá bay", dong: 999 };
    expect(errors({ ...fixture, thieu_tai_nguyen: [asset] })).toContain("thieu_tai_nguyen.0.dong");
    expect(errors({ ...fixture, thieu_tai_nguyen: [{ ...asset, dong: walk.line }] })).toBe("");
  });
});

describe.each(["main", "split"])("%s stage", (side) => {
  const example = (changes: object) => {
    const stage = { set: walk.set, actors: [actor], props: [prop], ...changes };
    return shots(side === "main" ? { ...walk, ...stage } : { ...walk, split: stage }, ...reference.shots.slice(1));
  };
  it("checks required fields, registered sets and script sets", () => {
    for (const key of ["set", "actors", "props"]) expect(errors(example({ [key]: undefined }))).toContain(key);
    expect(errors(example({ set: "kho-vang" }))).toContain("chưa khai báo");
    const kb = { ...script, sets: [...script.sets, { ...script.sets[0], id: "la" }] };
    expect(errors(example({ set: "la" }), kb)).toContain("chưa có trong danh mục");
  });
  it("checks actor roles, poses and ids shared with props", () => {
    expect(errors(example({ actors: [{ ...actor, role: "vo-danh" }] }))).toContain("actors.0.role");
    expect(errors(example({ actors: [{ ...actor, pose: "cam-kinh-lup" }] }))).toContain("actors.0.pose");
    expect(errors(example({ props: [{ ...prop, id: actor.id }] }))).toContain("props.0.id");
    expect(errors(example({ actors: [actor, { ...actor, id: "q2" }] }))).toBe("");
  });
  it.each(["chua-ve", "constructor", "__proto__"])("preserves unknown type %s only for preview", (type) => {
    const sc = { ...example({ props: [{ ...prop, type }] }),
      thieu_tai_nguyen: [{ loai: "dao-cu", ten: type, mo_ta: "Vật mẫu", dong: walk.line }] };
    expect(errors(sc)).toContain("props.0.type");
    const preview = checkScenes(script, sc, { strict: false });
    expect(preview.errors).toEqual([]);
    expect(preview.warnings.join("")).toContain(type);
    const first = preview.scenes!.shots[0];
    expect((side === "main" ? first : first.split!).props[0].type).toBe(type);
  });
});

it("resolves focus in the main stage and accepts normalized frame coordinates", () => {
  const focused = (focus: unknown) => shots(...reference.shots.slice(0, -1), { ...split, focus });
  expect(errors(focused(split.actors[0].id))).toBe("");
  expect(errors(focused({ x: 0, y: 1 }))).toBe("");
  expect(errors(focused(split.split!.actors[0].id))).toContain(".focus");
  expect(errors(focused({ x: 1.1, y: 0 }))).toContain("focus");
});

it("validates coordinates, scale, muscle, weight, names and closed vocabularies", () => {
  for (const patch of [{ id: " " }, { pos: "left" }, { to: { x: -1, y: 0 } }, { muscle: 2 },
    { pose: "la" }, { action: "la" }, { facing: "la" }, { scale: 0 }]) {
    expect(ActorSchema.safeParse({ ...actor, ...patch }).success).toBe(false);
  }
  for (const patch of [{ scale: -1 }, { pos: { x: 0.5, y: Infinity } }, { params: [] }, { params: { diem: [Infinity] } }]) {
    expect(PropSchema.safeParse({ ...prop, ...patch }).success).toBe(false);
  }
  expect(PropSchema.safeParse({ ...prop, params: { diem: [1, 2], labels: { dau: "Mở", cuoi: null } } }).success).toBe(true);
  for (const patch of [{ weight: 0 }, { camera: "la" }, { transition: "la" }, { line: 1.5 }, { template: "cu" }]) {
    expect(ScenesSchema.safeParse(shots({ ...walk, ...patch })).success).toBe(false);
  }
  for (const patch of [{ version: 1 }, { id: "" }, { fps: 25 }, { shots: [] }]) {
    expect(ScenesSchema.safeParse({ ...fixture, ...patch }).success).toBe(false);
  }
});

it("validates animation windows and finite values, including defaults", () => {
  expect(AnimationSchema.parse({ kind: "do" })).toEqual({ kind: "do", start: 0, end: 1 });
  for (const patch of [{ kind: "la" }, { from: Infinity }, { to: NaN }, { start: -0.1 },
    { end: 1.1 }, { start: 1 }, { start: 0.8, end: 0.3 }]) {
    expect(AnimationSchema.safeParse({ kind: "do", ...patch }).success).toBe(false);
  }
  expect(PropSchema.safeParse({ ...prop, animation: [{ kind: "do" }] }).success).toBe(false);
});

it("runs the CLI on disk and reports the failing shot and field", () => {
  const studio = fileURLToPath(new URL("../../", import.meta.url));
  const dir = mkdtempSync(join(studio, ".check-scenes-"));
  const file = join(dir, "invalid scenes.json");
  const cli = (path: string) => spawnSync(process.execPath, ["scripts/check-scenes.ts", "fixtures/kich_ban.json", path],
    { cwd: studio, encoding: "utf8" });
  try {
    expect(cli(join(studio, "fixtures", "scenes.json")).status).toBe(0);
    writeFileSync(file, JSON.stringify(shots({ ...led, set: "la", line: 999, props: [{ ...prop, type: "la" }] })));
    const invalid = cli(file);
    expect(invalid.status).toBe(1);
    for (const field of [".set", ".line", ".props.0.type"]) expect(invalid.stderr).toContain(`"${led.id}" (dòng 999)${field}`);
    writeFileSync(file, JSON.stringify(shots({ ...walk, props: undefined })));
    expect(cli(file)).toMatchObject({ status: 1, stderr: expect.stringContaining(`"${walk.id}" › props`) });
    writeFileSync(file, "{");
    expect(cli(file)).toMatchObject({ status: 2, stderr: expect.stringContaining(file) });
  } finally {
    rmSync(file, { force: true });
    rmdirSync(dir);
  }
});

it("accepts backward-compatible shot SFX and validates kind, mode and normalized onset", () => {
  expect(ShotSchema.parse(walk).sfx).toBeUndefined();
  const parse = (sfx: unknown) => ShotSchema.safeParse({ ...walk, sfx });
  expect(parse({ cues: [{ kind: "pop" }] })).toMatchObject({
    success: true, data: { sfx: { mode: "add", cues: [{ kind: "pop", start: 0 }] } },
  });
  expect(parse({ mode: "replace", cues: [] }).success).toBe(true);
  expect(parse({ cues: [{ kind: "file.wav" }] }).success).toBe(false);
  expect(parse({ cues: [{ kind: "ting", start: 1.01 }] }).success).toBe(false);
  expect(parse({ mode: "merge", cues: [] }).success).toBe(false);
});
