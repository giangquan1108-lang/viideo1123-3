import React from "react";
import { getEntry } from "../motionsketch/library/catalog";
import { getPalette } from "../motionsketch/engine/palette";
import { FPS } from "../thoi-gian";
import { Label, type DrawingProps } from "./artwork";
import { stringParam } from "./motion";

// Hình của motionsketch (MIT, third_party/motionsketch.LICENSE). Rộng 220 px ở scale 1.
export function Sketch({ prop, frame = 0 }: DrawingProps) {
  const { Draw } = getEntry(stringParam(prop, "ten", "car"));
  const t = frame / FPS;
  return <>
    {/* chặn nét và màu mà SceneProp đặt sẵn cho đạo cụ cũ */}
    <g stroke="none" fill="black" strokeWidth="1">
      <Draw t={t} tc={t} size={220} palette={getPalette(stringParam(prop, "bang_mau", "light"))} options={{}}
        id={`ms-${prop.id.replace(/[^\w-]/g, "_")}`} />
    </g>
    <Label y={135} width={220}>{prop.text}</Label>
  </>;
}
