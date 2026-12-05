
import React from "react";
import { boil } from "../boil";
import type { Prop, Scenes } from "#scenes/schema";
import { Balloon, Chart, Cloud, Domino, Gold, Led, Safe, SavingsBook, Sign, Valve, Label, type DrawingProps } from "./artwork";
import { Boom, Calendar, Cup, Fog, Forklift, ForkRoad, Hammock, Magnifier, Motorcycle, Pallet, Paper, Phone, Pump, Tanker, Tape, Tollbooth } from "./objects";
import { samplePropAnimation, type Point } from "./motion";
import { PARAMETRIC_PROPS } from "./parametric";
import { Sketch } from "./sketch";

export { samplePropAnimation } from "./motion";

export const PROP_REGISTRY: Record<string, React.ComponentType<DrawingProps>> = {
  "bang-led": Led,
  "bang-dien-tu": Chart,
  "bien-hieu": Sign,
  "bang-ron": Sign,
  "thoi-vang": Gold,
  "dam-may": Cloud,
  "van-dong-ho": Valve,
  "bong-bay": Balloon,
  "domino": Domino,
  "to-giay": Paper,
  "dien-thoai": Phone,
  "coc": Cup,
  "so-tiet-kiem": SavingsBook,
  "ket-sat": Safe,
  "xe-nang": Forklift,
  "pallet": Pallet,
  "tau-dau": Tanker,
  "phao-chan": Boom,
  "tru-xang": Pump,
  "nga-ba": ForkRoad,
  "suong-mu": Fog,
  "tram-thu-phi": Tollbooth,
  "xe-may": Motorcycle,
  "vong": Hammock,
  "lich": Calendar,
  "kinh-lup": Magnifier,
  "thuoc-day": Tape,
  ...PARAMETRIC_PROPS,
  hinh: Sketch,
};

function getDrawing(type: string) {
  return Object.prototype.hasOwnProperty.call(PROP_REGISTRY, type) ? PROP_REGISTRY[type] : undefined;
}

export function listMissingProps(scenes: Scenes) {
  return scenes.shots.flatMap((shot) => {
    const missing = (props: Prop[], panel: "main" | "split") => props
      .filter((prop) => !getDrawing(prop.type))
      .map(({ id, type }) => ({ id, type, shot: shot.id, line: shot.line, panel }));
    return [...missing(shot.props, "main"), ...missing(shot.split?.props ?? [], "split")];
  });
}

function MissingProp({ prop }: DrawingProps) {
  return <g data-missing-prop={prop.type}>
    <rect x="-119" y="-46" width="238" height="92" rx="8" fill="#fff1cc" stroke="#9c604d" strokeDasharray="11 8" />
    <Label y={-15} width={205} fill="#9c4536">THIẾU ĐẠO CỤ</Label>
    <Label y={16} width={205}>{prop.fallback ?? prop.type}</Label>
  </g>;
}

const GRIPS: Record<string, [number, number, number]> = {
  "kinh-lup": [80, 79, 73], "to-giay": [-62, 34, 0],
  coc: [70, 6, 0], "dien-thoai": [-27, 37, 0],
  ly: [63, -54, 0], "tai-lieu": [-47, -26, 0], hop: [-68, -30, 0], "bao-tai": [-32, -102, -18],
};

export function HeldProp({ prop, progress, frame }: { prop: Prop; progress: number; frame: number }) {
  const Drawing = getDrawing(prop.type) ?? MissingProp;
  const motion = samplePropAnimation(prop, progress, { x: 0, y: 0 });
  const [x, y, angle] = Object.prototype.hasOwnProperty.call(GRIPS, prop.type) ? GRIPS[prop.type] : [0, 0, 0];
  const scale = prop.scale * motion.size;
  return <g data-prop={prop.type} transform={`rotate(${angle}) scale(${scale}) translate(${-x} ${-y})`}
    fill="none" strokeWidth={6 + boil(prop.id, frame, 0.65)}>
    <Drawing prop={prop} motion={motion} frame={frame} />
  </g>;
}

export function SceneProp({ prop, from, to, progress, width = 1280, height = 720, frame = 0 }: {
  prop: Prop;
  from: Point;
  to?: Point;
  progress: number;
  frame?: number;
  width?: number;
  height?: number;
}) {
  const Drawing = getDrawing(prop.type) ?? MissingProp;
  const motion = samplePropAnimation(prop, progress, from, to);
  const ratio = height / 720;
  const scale = prop.scale * ratio * motion.size;
  const drift = frame === 0 ? 0 : boil(prop.id, frame) * ratio;
  return <g data-prop={prop.type} transform={`translate(${motion.x * width + motion.dx * ratio + drift} ${motion.y * height + motion.dy * ratio}) rotate(${motion.rotation}) scale(${scale})`}
    stroke="#1a1a1a" strokeWidth={6 + drift} strokeLinecap="round" strokeLinejoin="round" fill="none" fontFamily="Arial, sans-serif">
    <Drawing prop={prop} motion={motion} frame={frame} />
  </g>;
}
