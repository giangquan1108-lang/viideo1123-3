import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { boil } from "../boil";
import { gripOnStage } from "../puppet/rig";
import { Puppet, samplePuppet } from "../puppet";
import { SceneProp, samplePropAnimation } from "../props";
import { SetBackground, resolveStagePoint } from "../sets";
import { lookup, type SetRecipe } from "#scenes/library";
import { FPS, findShot, shotTimes, type ShotTime, type Timeline } from "../timing";
import type { KichBan, KichBanLine, Scenes, Shot, Stage } from "./schema";
import { subtitleCues, subtitleRuns } from "./subtitles";
import { SceneTransition } from "./SceneTransition";
import { cameraView, freezeFrame, transitionKind, transitionProgress, WIDTH, HEIGHT } from "./view";

export type SceneVideoProps = { kichBan: KichBan; scenes: Scenes; timeline?: Timeline };

function StageView({ stage, previous, shot, timing, frame, local, width, x, script, scenes, line, speaking }: {
  scenes: Scenes;
  stage: Stage; previous?: Stage; shot?: Shot; timing: ShotTime; frame: number;
  local: number; width: number; x: number; script: KichBan; line: KichBanLine; speaking: boolean;
}) {
  const progress = local / Math.max(1, timing.dur - 1);
  const recipe: SetRecipe | undefined = stage.layout ?? lookup(scenes.set_presets, stage.set);
  const point = (pos: Parameters<typeof resolveStagePoint>[1]) => resolveStagePoint(stage.set, pos, recipe);
  const actors = stage.actors.map((actor) => ({
    actor, from: point(actor.pos), to: actor.to && point(actor.to), frame: local, width, fps: FPS, durationInFrames: timing.dur,
    previousPose: previous?.actors.find((a) => a.id === actor.id && a.role === actor.role)?.pose,
    held: stage.props.filter((prop) => prop.hold?.actor === actor.id),
  }));
  const props = stage.props.filter((prop) => !prop.hold).map((prop) => ({ prop, from: point(prop.pos), to: prop.to && point(prop.to), progress }));
  const focus = shot?.focus;
  let target = typeof focus === "object" ? focus : { x: 0.5, y: 0.5 };
  if (typeof focus === "string") {
    const actor = actors.find((a) => a.actor.id === focus);
    const prop = props.find((p) => p.prop.id === focus);
    const hold = stage.props.find((item) => item.id === focus)?.hold;
    const holder = hold && actors.find((item) => item.actor.id === hold.actor);
    if (hold && holder) {
      target = gripOnStage(holder, holder.held, hold.hand);
    } else if (actor) {
      const motion = samplePuppet(actor);
      target = { x: motion.x, y: motion.y - (0.12 + motion.lift / 1460) * actor.actor.scale };
    } else if (prop) {
      const motion = samplePropAnimation(prop.prop, progress, prop.from, prop.to);
      target = { x: motion.x + motion.dx / WIDTH, y: motion.y + motion.dy / HEIGHT };
    }
  }
  const view = cameraView(shot?.camera ?? "toan", target, progress, local, width, shot?.camera_params);
  return <svg x={x} width={width} height={HEIGHT} viewBox={`0 0 ${width} ${HEIGHT}`} style={{ overflow: "hidden" }}>
    <g transform={view.angle ? `translate(${width / 2} ${HEIGHT / 2}) rotate(${view.angle}) scale(${view.overscan}) translate(${-width / 2} ${-HEIGHT / 2})` : undefined}>
    <g transform={`translate(${view.x} ${view.y}) scale(${view.zoom})`}>
      <SetBackground id={stage.set} recipe={recipe} width={width} />
      {props.map((p) => <SceneProp key={p.prop.id} {...p} width={width} frame={frame} />)}
      {actors.map((a) => {
        const feet = samplePuppet(a);
        return <ellipse key={a.actor.id} data-shadow={a.actor.id} cx={feet.x * width} cy={feet.y * HEIGHT + 4}
          rx={58 * a.actor.scale} ry={11 * a.actor.scale} fill="#000" opacity="0.25" />;
      })}
      <g style={{ filter: "drop-shadow(0 0 2px #fff) drop-shadow(0 0 3px #fff)" }}>
      {actors.map((a) => <Puppet key={a.actor.id} {...a} width={width} sceneFrame={frame}
        castMember={script.cast.find((member) => member.id === a.actor.role)}
        wardrobe={lookup(scenes.cast_presets, a.actor.role)}
        speaking={speaking && line.speaker === a.actor.role}
        expression={line.speaker === a.actor.role ? line.expression : undefined} />)}
      </g>
    </g>
    </g>
  </svg>;
}

export function SceneVideo({ kichBan, scenes, timeline }: SceneVideoProps) {
  const frame = useCurrentFrame();
  const schedule = useMemo(() => shotTimes(kichBan, scenes, timeline), [kichBan, scenes, timeline]);
  const subtitles = useMemo(() => new Map(schedule.lines.map((time, index) =>
    [time.i, subtitleCues(kichBan.lines[index], time)])), [schedule, kichBan]);
  const index = findShot(schedule.shots, frame);
  const active = schedule.shots[index];
  const local = frame - active.from;
  const subtitle = subtitles.get(active.line)?.find(({ from, to }) => from <= frame && frame < to);
  const transition = active.shot.transition;
  const blend = transitionProgress(local, active.dur, active.shot.transition_params);
  const showPrevious = index > 0 && transitionKind(transition) && blend < 1;

  function draw(timing: ShotTime, at: number) {
    const { shot } = timing;
    const previous = schedule.shots[timing.index - 1]?.shot;
    const line = kichBan.lines.find((entry) => entry.i === shot.line)!;
    const lineTime = schedule.lines.find((entry) => entry.i === shot.line)!;
    const age = at - timing.from;
    const held = shot.camera === "freeze-frame" ? freezeFrame(age, timing.dur, shot.camera_params) : { sample: age, frozen: false };
    const stageFrame = timing.from + held.sample;
    const common = {
      timing, frame: stageFrame, local: held.sample, script: kichBan, scenes, line, speaking: stageFrame >= lineTime.from && stageFrame < lineTime.talkEnd,
    };
    const width = shot.split ? WIDTH / 2 : WIDTH;
    const title = shot.title_card;
    const titleEnd = Math.min(timing.dur, 2 * FPS);
    return <>
      <StageView {...common} stage={shot} previous={previous} shot={shot} width={width} x={0} />
      {shot.split && <>
        <StageView {...common} stage={shot.split} previous={previous?.split} width={width} x={width} />
        <path d={`M${width} 0 V${HEIGHT}`} stroke="#1a1a1a" strokeWidth="6" />
      </>}
      {held.frozen && <>
        <rect x="36" y="140" width="485" height="58" rx="4" fill="#3a2838" />
        <text x="56" y="179" fill="#fff3c8" fontSize={Math.min(30, 645 / (shot.camera_params?.label?.length ?? 11))} fontWeight="bold">
          {shot.camera_params?.label ?? "DỪNG HÌNH"}
        </text>
      </>}
      {title && age < titleEnd && <>
        <rect x="0" y="38" width={WIDTH} height="78" fill="#241e2b" />
        <text x={WIDTH / 2 + boil(shot.id, at)} y="88" textAnchor="middle" fill="#fff7de" fontSize={Math.min(34, 1450 / title.length)}
          fontWeight="bold">{title}</text>
      </>}
    </>;
  }

  return <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    style={{ display: "block", background: "#221d27", fontFamily: "Arial, sans-serif" }}>
    <SceneTransition shot={active.shot} blend={blend}
      previous={showPrevious ? draw(schedule.shots[index - 1], active.from - 1) : undefined}
      current={draw(active, frame)} />
    {subtitle && <text x={WIDTH / 2} y={674 - (subtitle.rows.length - 1) * 38} textAnchor="middle"
      fill="white" stroke="#111" strokeWidth="5" strokeLinejoin="round" paintOrder="stroke fill"
      fontSize="34" fontWeight="700">
      {subtitle.rows.map((row, i) => <tspan key={i} x={WIDTH / 2} dy={i === 0 ? 0 : 38}>{subtitleRuns(row, scenes.subtitle_keywords).map((run, index) =>
        <tspan key={index} fill={run.highlight ? "#ffdb63" : undefined}>{run.text}</tspan>)}</tspan>)}
    </text>}
  </svg>;
}

