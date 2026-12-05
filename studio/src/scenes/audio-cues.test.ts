import { expect, it } from "vitest";
import script from "../../fixtures/kich_ban.json";
import fixture from "../../fixtures/scenes.json";
import { shotTimes } from "../timing";
import { musicChanges, soundCues } from "./audio-cues";
import { checkScenes, ShotSchema } from "./schema";

const { kichBan, scenes } = checkScenes(script, fixture);
const schedule = shotTimes(kichBan!, scenes!);
const base = schedule.shots[0];

it("aligns animation onset, falling actors, a sweep and chapter cues to the shot schedule", () => {
  const chapter = schedule.shots.find(({ shot }) => shot.title_card)!;
  const cueList = soundCues(schedule.shots);
  expect(cueList).toEqual(expect.arrayContaining([
    expect.objectContaining({ kind: "soft-swell", frame: chapter.from - 23, shot: chapter.shot.id }),
    expect.objectContaining({ kind: "gong", frame: chapter.from, shot: chapter.shot.id }),
    expect.objectContaining({ kind: "whoosh", frame: chapter.from, shot: chapter.shot.id, source: "transition" }),
  ]));
  const shot = ShotSchema.parse({
    ...base.shot,
    actors: [{ ...base.shot.actors[0], action: "nga" }],
    props: [],
    split: { set: base.shot.set, actors: [], props: [
      { id: "price", type: "bang-led", pos: "giua", animation: { kind: "dem-so", start: 0.25 } },
    ] },
  });
  expect(soundCues([{ ...base, shot, from: 20, dur: 41 }])).toMatchObject([
    { kind: "count", frame: 30, seconds: 1, source: "prop", shot: shot.id },
    { kind: "hit", frame: 40, source: "actor" },
  ]);
});

it("supports add, replace and silence and limits cue onsets in every 300 ms window", () => {
  const actors = [{ ...base.shot.actors[0], action: "nhay" }];
  const cues = ["ting", "pop", "ka-ching", "xi-hoi"].map((kind) => ({ kind }));
  const make = (sfx: unknown) => [{ ...base, dur: 21, shot: ShotSchema.parse({ ...base.shot, actors, sfx }) }];
  expect(soundCues(make({ mode: "add", cues: [cues[0]] })).map(({ kind }) => kind)).toEqual(["ting", "boing"]);
  expect(soundCues(make({ mode: "replace", cues: [] }))).toEqual([]);
  expect(soundCues(make({ mode: "replace", cues })).map(({ kind }) => kind)).toEqual(["ting", "pop", "ka-ching"]);
  const later = make({ cues: [{ kind: "thich", start: 0.4 }, { kind: "thich", start: 0.45 }] });
  expect(soundCues([...make({ mode: "replace", cues }), ...later]).map(({ frame }) => frame))
    .toEqual([0, 0, 0, 9]);
});

it("switches from curiosity to tension at a crisis chapter and returns to curiosity", () => {
  const lines = schedule.lines;
  expect(musicChanges(kichBan!, lines)).toEqual([
    { from: 0, kind: "to-mo" },
    { from: lines[2].from, kind: "cang-thang" },
  ]);
  const next = { ...kichBan!.lines[0], i: 100, scene: "Kết" };
  expect(musicChanges({ ...kichBan!, lines: [...kichBan!.lines, next] }, [...lines, { ...lines[0], from: 900 }]).slice(-1))
    .toEqual([{ from: 900, kind: "to-mo" }]);
});