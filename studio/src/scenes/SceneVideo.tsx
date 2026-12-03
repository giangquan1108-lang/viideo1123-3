import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { Puppet, samplePuppet } from "../puppet";
import { SceneProp, samplePropAnimation } from "../props";
import { SetBackground, resolveStagePoint } from "../sets";
import { FPS, findShot, shotTimes, type ShotTime, type Timeline } from "../timing";
import type { KichBan, KichBanLine, Scenes, Shot, Stage } from "./schema";
import { subtitleCues } from "./subtitles";
import { cameraView, transitionProgress, WIDTH, HEIGHT } from "./view";

export type SceneVideoProps = { kichBan: KichBan; scenes: Scenes; timeline?: Timeline };

function StageView({ stage, previous, shot, timing, frame, local, width, x, script, line, speaking }: {
  stage: Stage; previous?: Stage; shot?: Shot; timing: ShotTime; frame: number;
  local: number; width: number; x: number; script: KichBan; line: KichBanLine; speaking: boolean;
}) {
  const progress = local / Math.max(1, timing.dur - 1);
  const point = (pos: Parameters<typeof resolveStagePoint>[1]) => resolveStagePoint(stage.set, pos);
  const actors = stage.actors.map((actor) => ({
    actor, from: point(actor.pos), to: actor.to && point(actor.to), frame: local, fps: FPS, durationInFrames: timing.dur,
    previousPose: previous?.actors.find((a) => a.id === actor.id && a.role === actor.role)?.pose,
  }));
  const props = stage.props.map((prop) => ({ prop, from: point(prop.pos), to: prop.to && point(prop.to), progress }));
  const focus = shot?.focus;
  let target = typeof focus === "object" ? focus : { x: 0.5, y: 0.5 };
  if (typeof focus === "string") {
    const actor = actors.find((a) => a.actor.id === focus);
    const prop = props.find((p) => p.prop.id === focus);
    if (actor) {
      const motion = samplePuppet(actor);
      target = { x: motion.x, y: motion.y - (0.12 + motion.lift / 1460) * actor.actor.scale };
    } else if (prop) {
      const motion = samplePropAnimation(prop.prop, progress, prop.from, prop.to);
      target = { x: motion.x + motion.dx / WIDTH, y: motion.y + motion.dy / HEIGHT };
    }
  }
  const view = cameraView(shot?.camera ?? "toan", target, progress, local, width);
  return <svg x={x} width={width} height={HEIGHT} viewBox={`0 0 ${width} ${HEIGHT}`} style={{ overflow: "hidden" }}>
    <g transform={`translate(${view.x} ${view.y}) scale(${view.zoom})`}>
      <SetBackground id={stage.set} width={width} />
      {props.map((p) => <SceneProp key={p.prop.id} {...p} width={width} />)}
      {actors.map((a) => <Puppet key={a.actor.id} {...a} width={width} sceneFrame={frame}
        castMember={script.cast.find((member) => member.id === a.actor.role)}
        speaking={speaking && line.speaker === a.actor.role}
        expression={line.speaker === a.actor.role ? line.expression : undefined} />)}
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
  const blend = transitionProgress(local, active.dur);
  const showPrevious = index > 0 && transition !== "cat" && transition !== "den" && blend < 1;
  const showBlack = transition === "den" && blend < 1;

  function draw(timing: ShotTime, at: number) {
    const { shot } = timing;
    const previous = schedule.shots[timing.index - 1]?.shot;
    const line = kichBan.lines.find((entry) => entry.i === shot.line)!;
    const lineTime = schedule.lines.find((entry) => entry.i === shot.line)!;
    const age = at - timing.from;
    const common = {
      timing, frame: at, local: age, script: kichBan, line, speaking: at >= lineTime.from && at < lineTime.talkEnd,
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
      {title && age < titleEnd && <>
        <rect x="0" y="38" width={WIDTH} height="78" fill="#241e2b" />
        <text x={WIDTH / 2} y="88" textAnchor="middle" fill="#fff7de" fontSize={Math.min(34, 1450 / title.length)}
          fontWeight="bold">{title}</text>
      </>}
    </>;
  }

  return <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    style={{ display: "block", background: "#221d27", fontFamily: "Arial, sans-serif" }}>
    {showPrevious && draw(schedule.shots[index - 1], active.from - 1)}
    {showPrevious && transition === "quet"
      ? <svg width={Math.ceil(WIDTH * blend)} height={HEIGHT} style={{ overflow: "hidden" }}>{draw(active, frame)}</svg>
      : <g opacity={showPrevious ? blend : 1}>{draw(active, frame)}</g>}
    {showBlack && <rect width={WIDTH} height={HEIGHT} fill="#141217" opacity={Math.min(1, (1 - blend) * 2)} />}
    {subtitle && <text x={WIDTH / 2} y={674 - (subtitle.rows.length - 1) * 38} textAnchor="middle"
      fill="white" stroke="#111" strokeWidth="5" strokeLinejoin="round" paintOrder="stroke fill"
      fontSize="34" fontWeight="700">
      {subtitle.rows.map((row, i) => <tspan key={i} x={WIDTH / 2} dy={i === 0 ? 0 : 38}>{row}</tspan>)}
    </text>}
  </svg>;
}

