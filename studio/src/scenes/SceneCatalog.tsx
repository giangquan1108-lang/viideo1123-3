import React from "react";
import { Puppet } from "../puppet";
import { SceneProp } from "../props";
import { PARAMETRIC_PROPS } from "../props/parametric";
import { SetBackground } from "../sets";
import { FPS } from "../timing";
import { POSES, PROP_TYPES, SET_IDS } from "./catalog";
import { HEIGHT, WIDTH } from "./view";

function Tile({ label, x, y, w, h, children }: {
  label: string; x: number; y: number; w: number; h: number; children: React.ReactNode;
}) {
  return <svg x={x} y={y} width={w} height={h} style={{ overflow: "hidden" }}>
    <rect width={w} height={h} fill="#fbf4e7" />
    {children}
    <rect y={h - 18} width={w} height="18" fill="#2d252e" />
    <text x={w / 2} y={h - 5} textAnchor="middle" fontSize="12" fill="#fff7de">{label}</text>
  </svg>;
}

export function SceneCatalog() {
  const types = [...Object.keys(PROP_TYPES).filter((id) => !Object.hasOwnProperty.call(PARAMETRIC_PROPS, id)), "chua-co-mau"];
  return <svg width={WIDTH} height={HEIGHT} style={{ background: "#eee4d6", fontFamily: "Arial, sans-serif" }}>
    <g fill="#2d252e" fontSize="19" fontWeight="bold">
      <text x="20" y="26">Bối cảnh</text>
      <text x="20" y="174">Đạo cụ</text>
      <text x="20" y="572">Dáng nhân vật</text>
    </g>
    {SET_IDS.map((id, index) => <Tile key={id} label={id} x={20 + index * 1240 / SET_IDS.length} y={37} w={1240 / SET_IDS.length - 4} h={70}>
      <SetBackground id={id} width={1240 / SET_IDS.length - 4} height={52} />
    </Tile>)}
    {types.map((type, index) => <Tile key={type} label={type} x={20 + index % 10 * 124}
      y={184 + Math.floor(index / 10) * 120} w={116} h={112}>
      <SceneProp prop={{ id: type, type, pos: "giua", scale: 2, text: type === "bang-led" ? "190" : undefined }}
        width={116} height={94} from={{ x: 0.5, y: 0.5 }} progress={0.5} />
    </Tile>)}
    {POSES.map((pose, index) => <Tile key={pose} label={pose} x={20 + index * 124} y={582} w={116} h={123}>
      <Puppet actor={{ id: pose, role: pose === "cam-kinh-lup" ? "cuong" : "quan", pos: "giua", pose, scale: 2.9 }}
        from={{ x: 0.5, y: 0.96 }} frame={5} fps={FPS} durationInFrames={1} width={116} height={105} />
    </Tile>)}
  </svg>;
}

