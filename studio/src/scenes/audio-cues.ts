import type { KichBan, KichBanLine, Stage } from "#scenes/schema";
import type { AnimationKind, TransitionKind } from "#scenes/catalog";
import type { MusicKind, SfxKind } from "#scenes/audio-catalog";
import { FPS } from "#thoi-gian";
import type { LineTime, ShotTime } from "../timing";

const ANIMATION_SOUND: Record<AnimationKind, SfxKind> = {
  "dem-so": "count", "ve-bieu-do": "ding", do: "slosh", "quay-kim": "tick",
  phong: "pop", xep: "squash", roi: "drop", bay: "whoosh", moc: "pop", "bat-ra": "pop",
  mo: "page-flip", dong: "stamp", truot: "slide", rung: "jar-rattle",
};

const TRANSITION_SOUND: Partial<Record<TransitionKind, SfxKind>> = {
  quet: "whoosh", whip: "whoosh", "zoom-through": "zoom", "stamp-cut": "stamp", "page-turn": "page-flip",
};

function propSound(type: string, animation?: AnimationKind): SfxKind {
  if (type === "domino") return (animation === "roi" || animation === "do") ? "stack-topple" : "drop";
  if (animation === "xep" || (type === "bang-dien-tu" && animation === "roi")) return "squash";
  if (type === "tram-thu-phi" && animation === "dong") return "stamp";
  if (["so-tiet-kiem", "thoi-vang", "ket-sat", "tram-thu-phi"].includes(type) &&
    (!animation || ["moc", "mo", "dong", "roi"].includes(animation))) {
    return type === "so-tiet-kiem" ? "printer" : "coin";
  }
  return animation ? ANIMATION_SOUND[animation] : type === "bang-led" ? "ding" : "pop";
}

type CueSource = "transition" | "chapter" | "prop" | "actor" | "manual";
export type Cue = { frame: number; seconds: number; kind: SfxKind; shot: string; source: CueSource };
type Candidate = Cue & { priority: number };

export function soundCues(shots: ShotTime[], script?: KichBan) {
  const candidates: Candidate[] = [];
  let lastReaction = -Infinity;
  const lines = new Map(script?.lines.map((line) => [line.i, line]));
  for (const { shot, index, from, dur } of shots) {
    const add = (kind: SfxKind, frame: number, source: CueSource, priority: number) => {
      candidates.push({ frame, seconds: frame / FPS, kind, shot: shot.id, source, priority });
    };
    const at = (progress: number) => from + Math.ceil((dur - 1) * progress);
    const previous = shots[index - 1]?.shot;
    if (shot.sfx?.mode !== "replace") {
      const transition = TRANSITION_SOUND[shot.transition];
      if (transition && index > 0) add(transition, from, "transition", 60);
      const line = lines.get(shot.line);
      if (previous?.line !== shot.line && line?.speaker === "cuong" && from - lastReaction >= 10 * FPS) {
        const attitude = line.expression.normalize("NFC").trim().toLocaleLowerCase("vi");
        const reaction = attitude === "cười khẩy" ? "scratch" : attitude === "bực bội" ? "buzz"
          : attitude === "ngạc nhiên" && shot.actors.some(({ role, action }) => role === "cuong" && action === "run") ? "gulp" : null;
        if (reaction) {
          lastReaction = at(0.16);
          add(reaction, lastReaction, "actor", 25);
        }
      }
      if (shot.title_card) {
        add("soft-swell", Math.max(0, from - Math.round(0.75 * FPS)), "chapter", 80);
        add("gong", from, "chapter", 80);
      }
      const stageCues = (stage: Stage, before?: Stage) => {
        for (const { animation, id, type } of stage.props) {
          if (animation) {
            add(propSound(type, animation.kind), at(animation.start), "prop", 40);
          } else if (before?.set === stage.set && !before.props.some((p) => p.id === id && p.type === type)) {
            add(propSound(type), from, "prop", 20);
          }
        }
        for (const { action } of stage.actors) {
          if (action === "nhay") add("boing", from, "actor", 50);
          if (action === "nga") add("hit", at(0.5), "actor", 50);
        }
      };
      stageCues(shot, previous);
      if (shot.split) stageCues(shot.split, previous?.split);
    }
    for (const cue of shot.sfx?.cues ?? []) add(cue.kind, at(cue.start), "manual", 100);
  }
  // Keep the three highest-priority onsets in each rolling 300 ms window.
  const window = Math.ceil(0.3 * FPS);
  const kept: Candidate[] = [];
  for (const cue of candidates.sort((a, b) => b.priority - a.priority || a.frame - b.frame)) {
    if (cue.source !== "manual" && kept.some((other) => cue.kind === other.kind && cue.frame === other.frame)) continue;
    const nearby = kept.filter((other) => Math.abs(other.frame - cue.frame) < window);
    const starts = [cue.frame, ...nearby.map(({ frame }) => frame)].filter((frame) => frame <= cue.frame);
    if (starts.some((start) => nearby.filter(({ frame }) => frame >= start && frame < start + window).length >= 3)) continue;
    kept.push(cue);
  }
  return kept.sort((a, b) => a.frame - b.frame).map(({ priority: _, ...cue }) => cue);
}

function chooseMusic(line: KichBanLine): MusicKind {
  const chapter = (line.scene + " " + (line.title_card ?? "")).normalize("NFC");
  return /sập|khủng hoảng|chiến tranh|bán tháo|hoảng loạn/iu.test(chapter) ? "cang-thang" : "to-mo";
}

export function musicChanges(script: KichBan, lines: LineTime[]) {
  const changes: { from: number; kind: MusicKind }[] = [];
  let scene: string | undefined;
  for (const [index, line] of script.lines.entries()) {
    if (scene === line.scene && !line.title_card) continue;
    scene = line.scene;
    const kind = chooseMusic(line);
    if (changes[changes.length - 1]?.kind !== kind) changes.push({ from: index === 0 ? 0 : lines[index].from, kind });
  }
  return changes;
}