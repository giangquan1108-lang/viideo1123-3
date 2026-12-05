import React from "react";
import { FPS } from "../timing";
import { Puppet } from "../puppet";
import { CAST_PRESETS } from "../puppet/cast";
import { SceneProp } from "../props";
import { ICON_NAMES } from "../props/parametric";
import { SetBackground } from "../sets";
import { BLOCKS, FRAMES, type Wardrobe } from "#scenes/library";
import type { Scenes } from "./schema";

const WIDTH = 1280;
const HEIGHT = 720;
type CatalogProps = { scenes?: Pick<Scenes, "cast_presets"> };
type TileSpec = { id: string; content: React.ReactNode };

function Grid({ title, columns, entries }: { title: string; columns: number; entries: TileSpec[] }) {
  const gap = 12;
  const width = (WIDTH - (columns + 1) * gap) / columns;
  const height = Math.min(290, (HEIGHT - 61 - Math.ceil(entries.length / columns) * gap) / Math.ceil(entries.length / columns));
  return <svg width={WIDTH} height={HEIGHT} style={{ background: "#ede2d2", fontFamily: "Arial, sans-serif" }}>
    <text x="20" y="36" fontSize="28" fontWeight="800" fill="#302b30">{title}</text>
    {entries.map(({ id, content }, i) => <svg key={id} x={gap + i % columns * (width + gap)}
      y={54 + Math.floor(i / columns) * (height + gap)} width={width} height={height} viewBox="0 0 250 145" preserveAspectRatio="none">
      <rect width="250" height="145" rx="7" fill="#fff5df" />
      {content}
      <rect y="118" width="250" height="27" fill="#3a333a" />
      <text x="125" y="136" textAnchor="middle" fontSize="15" fill="#fff2d6">{id}</text>
    </svg>)}
  </svg>;
}

export function BlockCatalog() {
  return <Grid title="Khung và khối bối cảnh" columns={6} entries={[
    ...FRAMES.map((frame) => ({ id: frame, content: <SetBackground id={frame} recipe={{ frame, blocks: [] }} width={250} height={118} /> })),
    ...BLOCKS.map((type) => ({ id: type, content: <SetBackground id={type} recipe={{
      frame: "studio", blocks: [{ type, x: 0.12, y: 0.10, width: 0.76, height: 0.77, label: type === "bang" ? "BẢNG" : undefined }],
    }} width={250} height={118} /> })),
  ]} />;
}

const examples: { id: string; type?: string; text?: string; params?: Record<string, string | number | boolean | number[]> }[] = [
  { id: "biểu đồ đường", type: "bieu-do" }, { id: "biểu đồ cột", type: "bieu-do", params: { kieu: "cot" } },
  { id: "biểu đồ tròn", type: "bieu-do", params: { kieu: "tron" } }, { id: "bang-so", text: "1.250" },
  { id: "nhan", text: "NHÃN" }, { id: "mui-ten" }, { id: "duong-net-dut", params: { vat: "tau" } },
  { id: "dong-ho-do", text: "MỨC" }, { id: "can", params: { lech: -0.35 } }, { id: "hop", text: "HÀNG" },
  { id: "bao-tai" }, { id: "tien-xu", params: { loai: "xu" } }, { id: "tai-lieu" }, { id: "man-hinh" },
  { id: "ly" }, { id: "xe", text: "VẬN TẢI" }, { id: "tàu", type: "xe", params: { loai: "tau" } },
  { id: "xe máy", type: "xe", params: { loai: "xe-may" } }, { id: "cay", params: { qua: true } },
  { id: "hoi", params: { hinh: "tim", mau: "#e4ad9a" } },
  ...ICON_NAMES.map((name) => ({ id: name, type: "icon", params: { ten: name, nen: "#efd9aa", mau: "#3b4c50" } })),
  { id: "nhãn dự phòng", type: "chua-ve" },
];

export function PropLibraryCatalog() {
  return <Grid title="Đạo cụ tham số và icon" columns={6} entries={examples.map(({ id, type = id, text, params }) => ({
    id, content: <SceneProp prop={{ id, type, pos: "giua", scale: type === "duong-net-dut" ? 3.1 : 3.5, text, params }}
      width={250} height={118} from={{ x: 0.5, y: type === "duong-net-dut" ? 0.53 : type === "chua-ve" ? 0.51 : 0.91 }} progress={0.55} />,
  }))} />;
}

const samples: Record<string, Wardrobe> = {
  "nón lá": { hat: "non-la", shirt: "#ad795b", bag: "gui", label: "Nón lá" },
  "lưỡi trai": { hat: "luoi-trai", vest: "#e98d54", hand: "hop", label: "Lưỡi trai" },
  "mũ bảo hộ": { hat: "bao-ho", shirt: "#84a4b2", hand: "tai-lieu", label: "Mũ bảo hộ" },
  "mũ phớt": { hat: "phot", shirt: "#a68dad", hand: "coc", label: "Mũ phớt" },
  "tạp dề": { hair: "buoc-cao", shirt: "#e2cdad", apron: "#639a85", label: "Tạp dề" },
};

export function CastLibraryCatalog({ scenes }: CatalogProps) {
  const entries = [
    ...Object.entries(scenes?.cast_presets ?? samples).map(([id, wardrobe]) => ({ id, wardrobe })),
    ...Object.keys(CAST_PRESETS).map((id) => ({ id, wardrobe: undefined })),
  ];
  return <Grid title="Vai phụ từ dữ liệu và preset vàng" columns={4} entries={entries.map(({ id, wardrobe }) => ({
    id, content: <Puppet actor={{ id, role: id, pos: "giua", pose: "moi", scale: 2.15 }} wardrobe={wardrobe}
      from={{ x: 0.5, y: 0.94 }} width={250} height={118} frame={8} fps={FPS} durationInFrames={30} />,
  }))} />;
}

