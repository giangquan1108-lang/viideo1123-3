import React from "react";
import { stageMark, type Block, type SetRecipe } from "#scenes/library";

type Palette = { back: string; floor: string; edge: string };
const PALETTES: Record<SetRecipe["frame"], Palette> = {
  "trong-nha": { back: "#f1dfc6", floor: "#bd9578", edge: "#956a53" },
  "ngoai-troi": { back: "#c5e8ee", floor: "#b4c185", edge: "#7f9257" },
  doi: { back: "#c9edf0", floor: "#aec280", edge: "#6b8d58" },
  "duong-pho": { back: "#d7e4e9", floor: "#9397a0", edge: "#f1dfaa" },
  "ben-cang": { back: "#cce9f0", floor: "#c4ab8e", edge: "#846955" },
  "ban-do": { back: "#cde8ee", floor: "#cde8ee", edge: "#9fc9d4" },
  studio: { back: "#f5ecd9", floor: "#ddd2ba", edge: "#b0a389" },
};

export function BlockArtwork({ block }: { block: Block }) {
  const { type, color, accent, mode, label } = block;
  const c = (fallback: string) => color ?? fallback;
  const a = (fallback: string) => accent ?? fallback;
  const box = (fill: string) => <rect width="240" height="160" fill={fill} stroke="none" />;
  switch (type) {
    case "tuong": return <>{box(c("#ecd6be"))}<path d="M0 154H240" stroke={a("#ad8d79")} /></>;
    case "san": return <>{box(c("#b9977b"))}<path d="M0 30H240 M0 82H240 M0 139H240 M80 30L51 160 M164 30L192 160" stroke={a("#aa8168")} /></>;
    case "troi": return <>{box(c(mode === "night" ? "#34446c" : "#ccecf0"))}
      <ellipse cx="186" cy="42" rx="12" ry="24" fill={a(mode === "night" ? "#efecda" : "#ffda87")} stroke="none" />
      {mode === "night" ? <path d="M49 39h1 M87 69h1 M149 28h1 M223 91h1" stroke="#fff2ca" strokeWidth="4" /> :
        <path d="M24 60q0-10 12-10q4-16 20-12q11 2 14 14q15-3 18 8Z M112 73q7-13 20-10q7-10 20 1q15-1 16 9Z" fill="#f9fcf3" stroke="none" />}</>;
    case "doi": return <path d="M0 90Q40 30 102 30T240 0V160H0Z" fill={c("#8eb36b")} stroke={a("#658b56")} />;
    case "nuoc": return <>{box(c("#82bdcf"))}<path d="M10 25q18-7 35 0t35 0 M130 48q18-7 35 0t35 0 M65 84q18-7 35 0t35 0 M152 120q18-7 35 0t35 0 M16 138q18-7 35 0t35 0" stroke={a("#d4f3ef")} strokeWidth="1.5" /></>;
    case "cua-so": return <><rect x="3" y="3" width="234" height="154" rx="7" fill={c("#b8dce3")} />
      <path d="M12 81L93 12M147 147L230 66" stroke="#ecf9fa" strokeWidth="9" />
      <path d="M120 5V155 M5 80H235 M0 157H240" stroke={a("#705b52")} strokeWidth="7" /></>;
    case "cua-ra-vao": return <><rect x="25" y="3" width="190" height="154" rx="5" fill={c("#a87758")} />
      <rect x="52" y="20" width="136" height="111" rx="3" fill={a("#c2916c")} /><circle cx="173" cy="87" r="5" fill="#ffda87" /></>;
    case "quay-ban": return <><path d="M15 19H225V157H15Z" fill={c("#ae7957")} />
      <path d="M33 39H207V136H33Z M45 72H194 M45 102H194" stroke={a("#80563e")} /><path d="M4 3H236V22H4Z" fill={a("#cc9670")} /></>;
    case "ke": return <><rect x="4" y="3" width="232" height="154" fill={c("#88644f")} />
      <path d="M13 12H227V73H13Z M13 86H227V147H13Z" fill={a("#f3dfb9")} />
      {[26, 54, 80, 125, 170, 194].map((x, i) => <rect key={x} x={x} y={i % 2 ? 106 : 30} width="17" height={i % 2 ? 40 : 42} rx="4" fill={i % 2 ? "#a5bca5" : "#ddb784"} />)}</>;
    case "bang": return <><rect x="3" y="3" width="234" height="154" rx="6" fill={c("#345d51")} />
      <path d="M23 104H174 M23 122H155 M23 139H182" stroke={a("#b9d2b0")} strokeDasharray="16 7" />
      {label && <text x="120" y="67" fontSize={Math.min(31, 330 / label.length)} textAnchor="middle" fill="#ffefd0" stroke="none" fontWeight="800">{label}</text>}</>;
    case "may-tron": return <><rect x="3" y="14" width="234" height="144" rx="15" fill={c("#8c9d9c")} />
      <circle cx="101" cy="80" r="61" fill={a("#c6d3d0")} /><circle cx="101" cy="80" r="44" fill="#55434a" />
      <path d="M76 76Q103 100 122 67" stroke="#e5ae77" strokeWidth="7" /><path d="M176 107h38 M176 121h38 M176 135h38" />
      <circle cx="188" cy="48" r="7" fill="#efb661" /><circle cx="211" cy="48" r="7" fill="#86beb0" /></>;
    case "bang-chuyen": return <><path d="M39 71V157 M201 71V157" stroke={a("#75645b")} strokeWidth="9" />
      <rect x="3" y="2" width="234" height="79" rx="39" fill={c("#52616a")} />
      {[36, 78, 120, 162, 204].map((x) => <circle key={x} cx={x} cy="42" r="13" fill={a("#d7b79a")} />)}</>;
    case "can-cau": return <><path d="M37 154V9H222V21H48V154Z" fill={c("#dfa948")} />
      <path d="M39 36L8 154H72L48 36 M54 13L111 48L167 13" stroke={a("#705a48")} />
      {block.cable !== false && <path d="M170 21V96q0 20 14 20q14 0 14-14" stroke={a("#705a48")} />}
      <rect x="49" y="23" width="49" height="27" fill="#adccd4" /></>;
    case "container": return <><rect x="3" y="3" width="234" height="154" rx="7" fill={c("#c8735b")} />
      <path d="M20 22H220V139H20Z M43 22V139 M69 22V139 M95 22V139 M121 22V139 M147 22V139 M173 22V139 M199 22V139" stroke={a("#884e49")} />
      {label && <text x="120" y="91" textAnchor="middle" fill="#fff3d6" stroke="none" fontSize={Math.min(25, 315 / label.length)} fontWeight="800">{label}</text>}</>;
    case "hang-cay": return <g strokeWidth="3">{[28, 76, 124, 172, 220].map((x, i) => <g key={x} transform={`translate(${x} ${i * 9 + 78})`}>
      <path d="M0 0V32" stroke="#66513d" /><path d="M-24 7Q-31-10-14-14Q-16-36 4-37Q19-38 19-21Q34-17 22 7Q8 18-24 7Z" fill={c("#608c57")} stroke="#385d40" />
      <circle cx="-10" cy="-6" r="4" fill={a("#e27a58")} /><circle cx="11" cy="-17" r="4" fill={a("#e27a58")} /><circle cx="10" cy="4" r="4" fill={a("#e27a58")} />
    </g>)}</g>;
    case "nha-kho": return <><path d="M17 68L120 10L223 68V157H17Z" fill={c("#b7865c")} />
      <path d="M6 73L120 4L234 73 M50 72V155 M189 72V155" stroke={a("#705144")} strokeWidth="7" />
      <rect x="79" y="91" width="82" height="66" fill="#745543" /><path d="M120 91V155" stroke="#ae8561" /></>;
    case "ban-do-the-gioi": return <path d="M7 29l11-13 26 1 9 7 16-7 13 6-9 22-15 5-2 15 12 14-9 7-12-7-6-18-19-11-13-1z
      M62 83l12-5 16 9 10 14-7 13-7 8-9 15-8 9-6-11 4-15-7-16z M84 13l17-7 13 7-6 14-13 7-9-9z
      M113 45l10-12 13 3 13-10 16 4 14-8 30 1 24 12-7 12-14 5-8 18-14 5-4 16-10 10-10-16-11-8-7-15-15 1-4-10-9 2z
      M111 66l16 1 13 9 6 17-13 22-11 2-5-14-14-19z M186 113l17-14 16 6 8 16-5 15-22-3-11 4z M160 113l3 10-6 10-3-7z
      M191 89l14 4 6 8-17-3z M229 140l6-9 3 7-6 8z" fill={c("#a0bb90")} stroke={a("#668b73")} strokeWidth="1.7" />;
  }
}

export function BlockSet({ recipe }: { recipe: SetRecipe }) {
  const { back, floor, edge } = PALETTES[recipe.frame];
  const standing = stageMark("giua", recipe).y * 720;
  const horizon = standing - 125;
  return <>
    <rect width="1280" height="720" fill={back} stroke="none" />
    {recipe.frame !== "ban-do" && <>
      <path d={`M0 ${horizon}H1280V720H0Z`} fill={floor} stroke="none" />
      <path d={`M0 ${horizon}H1280`} stroke={edge} strokeWidth="4" />
      {recipe.frame === "duong-pho" && <path d={`M0 ${standing + 30}H1280`} stroke={edge} strokeDasharray="64 38" />}
    </>}
    {recipe.blocks.map((block, i) => <g key={i} data-block={block.type} transform={`translate(${block.x * 1280} ${block.y * 720})`}>
      <svg width={block.width * 1280} height={block.height * 720} viewBox="0 0 240 160" preserveAspectRatio="none" overflow="visible" fill="none" strokeWidth="2.5">
        <BlockArtwork block={block} />
      </svg>
    </g>)}
  </>;
}

