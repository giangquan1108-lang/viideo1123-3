
import React from "react";
import type { Prop } from "#scenes/schema";
import { lookup, type Wardrobe } from "#scenes/library";
import { WardrobeBody, WardrobeHand, WardrobeHead } from "./wardrobe";
import { boil } from "../boil";
import { HeldProp } from "../props";
import { puppetRig } from "./rig";
import { CUONG_DAU, CUONG_KHAN, CUONG_MAT, K, QUAN_BOW, QUAN_DAU, QUAN_HEAD_OFFSET, QUAN_MAT, ln } from "../nhan-vat";
import { CAST_PRESETS, CastCostume, CastFace, CastHand, type CastMember } from "./cast";
import { faceMotion, samplePuppet, type MouthCue, type PuppetMotion } from "./motion";
import { poly } from "./skeleton";

export { samplePuppet } from "./motion";
export type { MouthCue, PuppetMotion, StagePoint } from "./motion";

type PuppetProps = PuppetMotion & {
  castMember?: CastMember;
  wardrobe?: Wardrobe;
  expression?: string;
  speaking?: boolean;
  mouthCue?: MouthCue;
  sceneFrame?: number;
  width?: number;
  height?: number;
  held?: Prop[];
};

const cueSize = {
  A: [12, 2], B: [13, 4], C: [13, 7], D: [12, 12],
  E: [9, 8], F: [6, 10], G: [11, 3], H: [8, 7],
};

function BodyDrawing({ props, motion }: { props: PuppetProps; motion: ReturnType<typeof samplePuppet> }) {
  const { actor, expression, speaking, mouthCue, frame, sceneFrame = frame, fps } = props;
  const { role } = actor;
  const wardrobe = props.wardrobe;
  const preset = wardrobe ? undefined : lookup(CAST_PRESETS, role);
  const isQ = role === "quan";
  const isC = role === "cuong";
  const face = faceMotion(actor.id, sceneFrame / fps, Boolean((isQ || isC) && speaking), mouthCue);
  const held = props.held ?? [];
  const rightHeld = held.find((prop) => prop.hold?.hand === "r");
  const leftHeld = held.find((prop) => prop.hold?.hand === "l");
  const { body, feet, hands } = puppetRig(props, motion, held);
  const ground = feet.ground;
  const ink = boil(actor.id, sceneFrame);
  const progress = frame / Math.max(1, props.durationInFrames - 1);
  const [handX, handY] = hands.r[2];
  const muscle = role === "ong-do-la" ? actor.muscle ?? 0 : 0;
  const expressions = isQ ? QUAN_MAT : CUONG_MAT;
  const features = expression && Object.prototype.hasOwnProperty.call(expressions, expression) ? expressions[expression] : Object.values(expressions)[0];
  const mouth = face.mouth === "X" ? features.mieng : features.noi;
  const laughPause = isC && speaking && face.mouth === "X" && features.mieng === features.noi;
  const coveringFace = actor.pose === "om-mat" && handY < 210;
  const rightArm = <>
    <path d={poly(hands.r)} strokeWidth={6 + muscle * 13} />
    <circle cx={handX} cy={handY} r="6" fill={K} stroke="none" />
  </>;

  return <g transform={`translate(-200 ${-ground})`} stroke={K} strokeWidth={6 + ink} strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path d={poly(feet.l)} />
    <path d={poly(feet.r)} />
    <path d={poly([body.neck, body.hip])} stroke={muscle > 0 ? "#438a37" : K} strokeWidth={6 + muscle * 10} />
    <path d={poly(hands.l)} strokeWidth={6 + muscle * 13} />
    {!coveringFace && rightArm}
    <circle cx={hands.l[2][0]} cy={hands.l[2][1]} r="6" fill={K} stroke="none" />
    {isQ && <g dangerouslySetInnerHTML={{ __html: QUAN_BOW }} />}
    {!isQ && !isC && (wardrobe ? <WardrobeBody wardrobe={wardrobe} /> : <CastCostume body={preset?.body} muscle={muscle} />)}
    {leftHeld && <g transform={`translate(${hands.l[2].join(" ")})`}>
      <HeldProp prop={leftHeld} progress={progress} frame={sceneFrame} />
    </g>}
    <g transform={`translate(${handX} ${handY})`}>
      {rightHeld ? <HeldProp prop={rightHeld} progress={progress} frame={sceneFrame} /> : isC ? <g>
        <path d="M0 0 L13 -19" strokeWidth="9" />
        <circle cx="28" cy="-40" r="26" fill="#F1ECFA" />
        <path d="M14 -48 Q18 -58 28 -61" stroke="#B9A6DE" strokeWidth="3" />
      </g> : wardrobe ? <WardrobeHand hand={wardrobe.hand} /> : <CastHand hand={preset?.hand} />}
    </g>
    <g transform={`translate(${ink} ${boil(actor.id + ":head", sceneFrame, 0.6)}) rotate(${face.tilt} 200 ${body.neck[1]})`}>
      {isQ || isC ? <g transform={isQ ? `translate(0 ${QUAN_HEAD_OFFSET})` : undefined}>
        <g dangerouslySetInnerHTML={{ __html: (isQ ? QUAN_DAU : CUONG_DAU) + (isC ? CUONG_KHAN : "") }} />
        <g dangerouslySetInnerHTML={{ __html: face.blink
          ? (isQ ? ln("M167 148 Q174 152 181 148 M219 148 Q226 152 233 148", 4)
            : ln("M168 151 Q176 155 184 151 M216 151 Q224 155 232 151", 4))
          : features.mat }} />
        {face.mouth === "X" || face.mouth === "beat"
          ? <g transform={laughPause ? "translate(0 81) scale(1 0.55)" : undefined} dangerouslySetInnerHTML={{ __html: mouth }} />
          : <ellipse cx="200" cy={isQ ? 184 : 186} rx={cueSize[face.mouth][0]} ry={cueSize[face.mouth][1]} fill={K} stroke="none" />}
      </g> : <><CastFace head={preset?.head} blink={face.blink} />{wardrobe && <WardrobeHead wardrobe={wardrobe} />}</>}
    </g>
    {coveringFace && rightArm}
  </g>;
}

export function Puppet(props: PuppetProps) {
  const { actor, castMember, width = 1280, height = 720 } = props;
  const motion = samplePuppet(props);
  const scale = actor.scale * height / 1460;
  const group = !props.wardrobe && lookup(CAST_PRESETS, actor.role)?.crowd;
  const label = props.wardrobe?.label;
  return <g transform={`translate(${motion.x * width + motion.shake} ${motion.y * height - motion.lift * scale}) rotate(${motion.rotation}) scale(${scale * motion.turn} ${scale})`}>
    {actor.role !== "quan" && actor.role !== "cuong" && <title>{castMember?.name ?? actor.role}</title>}
    {group && [[-138, -53], [-68, -36], [65, -49], [133, -20], [-91, 9], [91, 14]].map(([x, y], index) =>
      <g key={index} transform={`translate(${x} ${y}) scale(${0.69 + index * 0.035})`}>
        <BodyDrawing props={props} motion={motion} />
      </g>
    )}
    <g transform={group ? "scale(0.86)" : undefined}>
      <BodyDrawing props={props} motion={motion} />
    </g>
    {label && <g transform={`scale(${motion.turn} 1) translate(0 -543)`}>
      <rect x={-Math.min(135, 30 + label.length * 8)} y="-31" width={Math.min(270, 60 + label.length * 16)} height="42"
        rx="10" fill="#f8e9c7" stroke={K} strokeWidth="4" />
      <text textAnchor="middle" y="-2" fill={K} fontSize={Math.min(29, 430 / label.length)} fontWeight="700">{label}</text>
    </g>}
  </g>;
}
