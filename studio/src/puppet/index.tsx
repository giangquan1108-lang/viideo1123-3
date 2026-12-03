
import React from "react";
import { CUONG_DAU, CUONG_KHAN, CUONG_MAT, K, QUAN_BOW, QUAN_DAU, QUAN_HEAD_OFFSET, QUAN_MAT, ln } from "../nhan-vat";
import { CastCostume, CastFace, CastHand, type CastMember } from "./cast";
import { faceMotion, samplePuppet, type MouthCue, type PuppetMotion } from "./motion";
import { arms, BODY_CAST, BODY_CUONG, BODY_QUAN, legs, poly } from "./skeleton";

export { samplePuppet } from "./motion";
export type { MouthCue, PuppetMotion, StagePoint } from "./motion";

type PuppetProps = PuppetMotion & {
  castMember?: CastMember;
  expression?: string;
  speaking?: boolean;
  mouthCue?: MouthCue;
  sceneFrame?: number;
  width?: number;
  height?: number;
};

const cueSize = {
  A: [12, 2], B: [13, 4], C: [13, 7], D: [12, 12],
  E: [9, 8], F: [6, 10], G: [11, 3], H: [8, 7],
};

function BodyDrawing({ props, motion }: { props: PuppetProps; motion: ReturnType<typeof samplePuppet> }) {
  const { actor, expression, speaking, mouthCue, frame, sceneFrame = frame, fps } = props;
  const { role } = actor;
  const isQ = role === "quan";
  const isC = role === "cuong";
  const body = isQ ? BODY_QUAN : isC ? BODY_CUONG : BODY_CAST;
  const face = faceMotion(actor.id, sceneFrame / fps, Boolean((isQ || isC) && speaking), mouthCue);
  const feet = legs(body, motion.walkPhase, motion.strideEnvelope);
  const hands = arms(body, motion.arms);
  const ground = Math.max(...[...feet.l, ...feet.r].map(([, y]) => y));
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

  return <g transform={`translate(-200 ${-ground})`} stroke={K} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path d={poly(feet.l)} />
    <path d={poly(feet.r)} />
    <path d={poly([body.neck, body.hip])} stroke={muscle > 0 ? "#438a37" : K} strokeWidth={6 + muscle * 10} />
    <path d={poly(hands.l)} strokeWidth={6 + muscle * 13} />
    {!coveringFace && rightArm}
    <circle cx={hands.l[2][0]} cy={hands.l[2][1]} r="6" fill={K} stroke="none" />
    {isQ && <g dangerouslySetInnerHTML={{ __html: QUAN_BOW }} />}
    {!isQ && !isC && <CastCostume role={role} muscle={muscle} />}
    <g transform={`translate(${handX} ${handY})`}>
      {isC ? <g>
        <path d="M0 0 L13 -19" strokeWidth="9" />
        <circle cx="28" cy="-40" r="26" fill="#F1ECFA" />
        <path d="M14 -48 Q18 -58 28 -61" stroke="#B9A6DE" strokeWidth="3" />
      </g> : <CastHand role={role} />}
    </g>
    <g transform={`rotate(${face.tilt} 200 ${body.neck[1]})`}>
      {isQ || isC ? <g transform={isQ ? `translate(0 ${QUAN_HEAD_OFFSET})` : undefined}>
        <g dangerouslySetInnerHTML={{ __html: (isQ ? QUAN_DAU : CUONG_DAU) + (isC ? CUONG_KHAN : "") }} />
        <g dangerouslySetInnerHTML={{ __html: face.blink
          ? (isQ ? ln("M167 148 Q174 152 181 148 M219 148 Q226 152 233 148", 4)
            : ln("M168 151 Q176 155 184 151 M216 151 Q224 155 232 151", 4))
          : features.mat }} />
        {face.mouth === "X" || face.mouth === "beat"
          ? <g transform={laughPause ? "translate(0 81) scale(1 0.55)" : undefined} dangerouslySetInnerHTML={{ __html: mouth }} />
          : <ellipse cx="200" cy={isQ ? 184 : 186} rx={cueSize[face.mouth][0]} ry={cueSize[face.mouth][1]} fill={K} stroke="none" />}
      </g> : <CastFace role={role} blink={face.blink} />}
    </g>
    {coveringFace && rightArm}
  </g>;
}

export function Puppet(props: PuppetProps) {
  const { actor, castMember, width = 1280, height = 720 } = props;
  const motion = samplePuppet(props);
  const scale = actor.scale * height / 1460;
  const group = actor.role === "dam-dong";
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
  </g>;
}
