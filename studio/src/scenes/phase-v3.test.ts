import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import baseScript from "../../fixtures/kich_ban.json";
import baseScenes from "../../fixtures/scenes.json";
import demoScript from "../../fixtures/kien-chat-v3-kich-ban.json";
import demoScenes from "../../fixtures/kien-chat-v3-scenes.json";
import goldenVariant from "../../fixtures/scenes-vang-v3.json";
import { checkScenes, ScenesSchema } from "./schema";
import { soundCues } from "./audio-cues";
import { shotTimes } from "../timing";

it("keeps v2 defaults, parses all new camera and transition types, and checks hold references", () => {
  const original = checkScenes(baseScript, baseScenes);
  expect(original.errors).toEqual([]);
  expect(original.scenes?.shots[0]).toMatchObject({ camera: "toan", transition: "cat" });
  const demo = checkScenes(demoScript, demoScenes);
  expect(demo.errors).toEqual([]);
  expect(new Set(demo.scenes?.shots.map((shot) => shot.camera)).size).toBe(7);
  expect(new Set(demo.scenes?.shots.map((shot) => shot.transition)).size).toBe(5);
  const bad = ScenesSchema.parse(demoScenes);
  bad.shots[0].props[0].hold!.actor = "unknown";
  expect(checkScenes(demoScript, bad).errors[0]).toContain("hold.actor");
  const invalid = structuredClone(demoScenes);
  const timing = invalid.shots[1].transition_params!;
  timing.frames = 31;
  expect(ScenesSchema.safeParse(invalid).success).toBe(false);
});

it("places semantically distinct cues for money, squash, domino and transitions within density bounds", () => {
  const { scenes, kichBan } = checkScenes(demoScript, demoScenes);
  const cues = soundCues(shotTimes(kichBan!, scenes!).shots, kichBan);
  expect(cues.map(({ kind, source }) => [kind, source])).toEqual(expect.arrayContaining([
    ["printer", "prop"], ["squash", "prop"], ["stack-topple", "prop"], ["whoosh", "transition"],
    ["zoom", "transition"], ["stamp", "transition"], ["page-flip", "transition"], ["scratch", "actor"],
  ]));
  expect(Math.max(...cues.map((cue) => cues.filter(({ frame }) => frame >= cue.frame && frame < cue.frame + 9).length))).toBeLessThanOrEqual(3);
});

it("preserves the original golden shot order and total frames with the v3 changes", () => {
  expect(ScenesSchema.safeParse(goldenVariant).success).toBe(true);
  const source = process.env.YTUBI_GOLDEN_SOURCE;
  if (!source) return;
  const read = (name: string) => JSON.parse(readFileSync(join(source, name), "utf8").replace(/^\uFEFF/, ""));
  const script = read("kich_ban.json");
  const original = checkScenes(script, read("scenes.json"));
  const updated = checkScenes(script, goldenVariant);
  expect(original.errors).toEqual([]);
  expect(updated.errors).toEqual([]);
  const schedule = (result: typeof original) => shotTimes(result.kichBan!, result.scenes!);
  const shotFrames = (result: typeof original) => schedule(result).shots.map(({ shot, from, dur }) => [shot.id, from, dur]);
  expect(shotFrames(updated)).toEqual(shotFrames(original));
  expect(schedule(updated).total).toBe(schedule(original).total);
});
