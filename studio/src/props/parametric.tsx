import React from "react";
import tablerPaths from "../../third_party/tabler/paths.json";
import { lookup } from "#scenes/library";
import { Label, countText, type DrawingProps } from "./artwork";
import { clamp, numberParam, stringParam } from "./motion";

const ink = "#1a1a1a";
const cream = "#fff0ce";
const palette = ["#d37655", "#64988b", "#d9a446", "#8a78a4", "#597eac"];
const tone = ({ prop }: DrawingProps, fallback: string) => {
  const color = stringParam(prop, "mau");
  return /^#[0-9a-f]{6}$/i.test(color) ? color : fallback;
};

export function Caption({ children, y = -14 }: { children?: string; y?: number }) {
  return <Label y={y} width={156} size={18}>{children}</Label>;
}

export const ICON_NAMES = Object.keys(tablerPaths);
export function LibraryIcon(d: DrawingProps) {
  const { prop } = d;
  const name = stringParam(prop, "ten", "star");
  const paths = lookup<string[]>(tablerPaths, name);
  const background = stringParam(prop, "nen");
  return <g data-icon={paths ? name : undefined} data-missing-icon={paths ? undefined : name}>
    {/^#[0-9a-f]{6}$/i.test(background) && <rect x="-51" y="-102" width="102" height="102" rx="18" fill={background} stroke={ink} />}
    {paths ? <g transform="translate(-42 -93) scale(3.5)" stroke={tone(d, ink)}
      strokeWidth={Math.max(1, Math.min(4, numberParam(prop, "net", 2.15)))}>
      {paths.map((path, i) => <path key={i} d={path} />)}
    </g> : <LibraryLabel {...d} prop={{ ...prop, text: prop.text ?? name }} />}
    {paths && <Caption y={16}>{prop.text}</Caption>}
  </g>;
}

function LibraryChart(d: DrawingProps) {
  const { prop, motion } = d;
  const input = prop.params?.diem;
  const values = Array.isArray(input) ? input.filter((n): n is number => typeof n === "number").slice(0, 12) : [];
  const data = values.length ? values : [2, 5, 4, 8, 6];
  const mode = stringParam(prop, "kieu", "duong");
  const color = tone(d, palette[0]);
  const positive = data.map((n) => Math.max(0, n));
  const max = Math.max(0, ...data);
  const min = Math.min(0, ...data);
  const magnitude = Math.max(Math.abs(min), max) || 1;
  const low = min / magnitude;
  const range = max / magnitude - low || 1;
  const y = (n: number) => -31 - (n / magnitude - low) / range * 69;
  const x = (i: number) => -85 + i * 170 / Math.max(1, data.length - 1);
  const amount = motion.kind === "ve-bieu-do" ? 1 + Math.floor(motion.t * (data.length - 1)) : data.length;
  const shown = data.slice(0, amount);
  const sum = positive.reduce((total, value) => total + value / magnitude, 0);
  let offset = 0;
  return <>
    <rect x="-111" y="-136" width="222" height="136" rx="10" fill={cream} />
    <Label y={-117} width={191}>{prop.text ?? "BIỂU ĐỒ"}</Label>
    {mode === "tron" ? <>
      <circle cy="-57" r="39" fill="#e5d2b1" />
      {positive.slice(0, amount).map((n, i) => {
        const fraction = sum ? n / magnitude / sum : 0;
        const start = offset;
        offset += fraction;
        return <circle key={i} cy="-57" r="19.5" pathLength="1" transform="rotate(-90 0 -57)" stroke={i ? palette[i % palette.length] : color}
          strokeWidth="39" strokeDasharray={`${fraction} ${1 - fraction}`} strokeDashoffset={-start} strokeLinecap="butt" />;
      })}
    </> : <>
      <path d={`M-91 -100V-30H92 M-91 ${y(0)}H92`} stroke="#b9a081" strokeWidth="3" />
      {mode === "cot" ? shown.map((n, i) => <rect key={i} x={-86 + i * 175 / data.length}
        y={Math.min(y(n), y(0))} width={132 / data.length} height={Math.abs(y(n) - y(0))} fill={color} strokeWidth="2" />) :
        <><polyline points={shown.map((n, i) => `${x(i)},${y(n)}`).join(" ")} stroke={color} />
          {shown.map((n, i) => <circle key={i} cx={x(i)} cy={y(n)} r="4" fill={color} stroke="none" />)}</>}
    </>}
  </>;
}

function LibraryCounter(d: DrawingProps) {
  return <><rect x="-107" y="-94" width="214" height="94" rx="11" fill={tone(d, "#394e55")} />
    <Label y={-48} width={182} size={42} fill="#ffdc8f">{countText(d.prop, d.motion) || String(numberParam(d.prop, "gia_tri", 0))}</Label></>;
}

export function LibraryLabel(d: DrawingProps) {
  return <><rect x="-104" y="-55" width="208" height="55" rx="10" fill={tone(d, cream)} />
    <Label y={-28} width={185} size={23}>{d.prop.text ?? "NHÃN"}</Label></>;
}

function LibraryArrow(d: DrawingProps) {
  const left = stringParam(d.prop, "huong") === "trai";
  return <><path transform={left ? "scale(-1 1)" : undefined} d="M-88-51H30V-72L90-37L30-2V-22H-88Z" fill={tone(d, "#dc9f53")} />
    <Label x={left ? 17 : -17} y={-37} width={90}>{d.prop.text}</Label></>;
}

const defaultRoute = [[-130, 34], [-62, -40], [46, -54], [130, 30]];
function LibraryRoute(d: DrawingProps) {
  const { prop, motion } = d;
  const raw = prop.params?.diem;
  const points = Array.isArray(raw) ? raw.slice(0, 16).filter((p): p is [number, number] =>
    Array.isArray(p) && p.length === 2 && p.every((v) => typeof v === "number" && Math.abs(v) <= 600)) : [];
  const route = points.length >= 2 ? points : defaultRoute;
  const segments = route.slice(1).map(([x, y], i) => Math.hypot(x - route[i][0], y - route[i][1]));
  const total = segments.reduce((acc, value) => acc + value, 0);
  let distance = (motion.kind === "truot" ? motion.t : motion.progress) * total;
  const index = segments.findIndex((length, i) => {
    if (distance <= length || i === segments.length - 1) return true;
    distance -= length;
    return false;
  });
  const fraction = segments[index] ? clamp(distance / segments[index]) : 0;
  const [sx, sy] = route[index];
  const [ex, ey] = route[index + 1];
  const marker = stringParam(prop, "vat", "cham");
  const color = tone(d, "#a55343");
  return <>
    <polyline points={route.map((p) => p.join(",")).join(" ")} stroke="#fff2d2" strokeWidth="13" />
    <polyline points={route.map((p) => p.join(",")).join(" ")} stroke={color} strokeDasharray="12 13" />
    {[route[0], route[route.length - 1]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="7" fill={cream} stroke={color} />)}
    <g transform={`translate(${sx + (ex - sx) * fraction} ${sy + (ey - sy) * fraction})`}>
      {marker === "tau" ? <g transform={`scale(${ex < sx ? -0.29 : 0.29} 0.29)`}><LibraryVehicle {...d} prop={{ ...prop, text: undefined, params: { loai: "tau", mau: color } }} /></g> :
        marker === "hop" ? <rect x="-10" y="-10" width="20" height="20" rx="3" fill={cream} stroke={color} /> :
          <circle r="12" fill={cream} stroke={color} />}
    </g>
    <Caption y={52}>{prop.text}</Caption>
  </>;
}

function LibraryGauge(d: DrawingProps) {
  const { prop, motion } = d;
  const value = clamp(motion.kind === "quay-kim" ? motion.value(0, 1) : numberParam(prop, "kim", 0.55));
  return <><rect x="-80" y="-98" width="160" height="98" rx="16" fill={tone(d, "#efd2a0")} />
    <path d="M-56-29a56 56 0 0 1 112 0Z" fill={cream} />
    <path d="M0-29L0-69" transform={`rotate(${-90 + value * 180} 0 -29)`} stroke="#b64542" />
    <circle cy="-29" r="7" fill={ink} /><Caption>{prop.text}</Caption></>;
}

function LibraryScale(d: DrawingProps) {
  const tilt = clamp(numberParam(d.prop, "lech", 0), 1) * 22 - clamp(-numberParam(d.prop, "lech", 0), 1) * 22;
  return <><path d="M-45 0L-23-20H23L45 0Z" fill={tone(d, "#dbb675")} /><path d="M0-21V-118" />
    <g transform={`rotate(${tilt} 0 -95)`}><path d="M-85-95H85 M-62-95L-96-39H-29Z M62-95L29-39H96Z" fill={cream} /></g>
    <circle cy="-95" r="7" fill={tone(d, "#dbb675")} />
    <Caption y={18}>{d.prop.text}</Caption></>;
}

function LibraryBox(d: DrawingProps) {
  const anchor = d.prop.params?.day_treo;
  const cable = typeof anchor === "number" && anchor >= 0 && anchor <= 1
    ? (anchor - d.motion.y) * 720 / d.prop.scale : 0;
  return <>
    {cable < -111 && <path d={`M0 ${cable}V-135L-27-111 M0-135L27-111`} stroke="#705a48" />}
    <path d="M-77-77L-53-111H53L77-77V0H-77Z" fill={tone(d, "#ce9963")} />
    <path d="M-77-77H77 M-12-111V-77H12V-111 M-12-77V-51H12V-77" fill={cream} /><Caption y={-27}>{d.prop.text}</Caption></>;
}

function LibrarySack(d: DrawingProps) {
  return <><path d="M-31-110L-41-135Q0-121 39-135L29-110Q66-82 65-30Q64 0 37 0H-38Q-64 0-65-29Q-67-79-31-110Z"
    fill={tone(d, "#cfaa7e")} /><path d="M-31-110Q1-104 29-110 M-26-101H26 M38-108l14 17" />
    <rect x="-46" y="-68" width="92" height="37" rx="6" fill={cream} strokeWidth="3" />
    <Label y={-49} width={79} size={18}>{d.prop.text ?? "HẠT"}</Label></>;
}

function LibraryMoney(d: DrawingProps) {
  const coin = stringParam(d.prop, "loai") === "xu";
  return coin ? <><circle cy="-53" r="53" fill={tone(d, "#e5ae4c")} /><circle cy="-53" r="39" strokeWidth="3" />
    <Label y={-53} width={63} size={40}>{d.prop.text ?? "₫"}</Label></> :
    <><rect x="-82" y="-85" width="164" height="85" rx="7" fill={tone(d, "#8eae79")} />
      <rect x="-65" y="-69" width="130" height="52" rx="15" strokeWidth="3" />
      <Label y={-43} width={109} size={31}>{d.prop.text ?? "₫"}</Label></>;
}

function LibraryDocument(d: DrawingProps) {
  return <><path d="M-57-143H20L57-108V0H-57Z" fill={tone(d, "#f9e9c4")} /><path d="M20-143V-108H57 M-35-53H35 M-35-37H35 M-35-21H20" />
    <Label y={-83} width={91}>{d.prop.text ?? "HỒ SƠ"}</Label></>;
}

function LibraryScreen(d: DrawingProps) {
  const phone = stringParam(d.prop, "loai") === "dien-thoai";
  const w = phone ? 80 : 184;
  return <><rect x={-w / 2} y="-114" width={w} height={phone ? 114 : 99} rx="10" fill="#35454c" />
    <rect x={-w / 2 + 9} y="-103" width={w - 18} height={phone ? 80 : 70} rx="4" fill={tone(d, "#bee0da")} />
    {phone ? <circle cy="-13" r="4" fill={cream} stroke="none" /> : <path d="M0-14V-2 M-32-1H32" />}
    <Label y={-62} width={w - 23}>{d.prop.text}</Label></>;
}

function LibraryCup(d: DrawingProps) {
  const steam = d.prop.params?.khoi !== false;
  return <>
    <path d="M42-75H61Q86-73 77-51Q68-34 42-38" strokeWidth="8" />
    <path d="M-57-82H53L40-16Q36 0 22 0H-25Q-39 0-43-15Z" fill={tone(d, "#f3d58f")} />
    <ellipse cx="-2" cy="-82" rx="55" ry="11" fill="#72513e" />
    <Caption y={-38}>{d.prop.text}</Caption>
    {steam && <path transform={`translate(0 ${Math.sin(d.motion.progress * Math.PI * 4) * 6})`}
      d="M-21-102Q-41-122-20-142 M8-109Q30-128 7-155" stroke="#fff6dc" strokeWidth="8" />}
  </>;
}

function LibraryVehicle(d: DrawingProps) {
  const { prop } = d;
  const kind = stringParam(prop, "loai", "tai");
  const color = tone(d, "#cf8851");
  if (kind === "tau") return <>
    <path d="M-144-36H143L112-2H-103Z" fill={color} />
    <path d="M64-36V-88H112V-36Z" fill="#f8e0a9" /><path d="M70-69H105" />
    <path d="M-112-36V-68H51V-36Z" fill="#92afaa" /><path d="M-59-69V-38 M-4-69V-38" />
    <Label y={-18} width={179} fill={cream}>{prop.text}</Label>
  </>;
  if (kind === "xe-may") return <>
    <circle cx="-62" cy="-24" r="23" fill="#4c494f" /><circle cx="59" cy="-24" r="23" fill="#4c494f" />
    <path d="M-68-25L-38-68H18L59-25H-68Z" fill={color} />
    <path d="M59-25L32-82H54 M-53-68H-22" /><Label y={-42} width={64}>{prop.text}</Label>
  </>;
  return <>
    <path d="M51-71H92L125-40V-20H51Z" fill={color} /><path d="M69-66H89L113-41H69Z" fill="#d6eced" strokeWidth="3" />
    <rect x="-124" y="-104" width="181" height="85" rx="9" fill={color} />
    {[-85, 88].map((x) => <React.Fragment key={x}><circle cx={x} cy="-18" r="18" fill="#45424a" /><circle cx={x} cy="-18" r="6" fill={cream} stroke="none" /></React.Fragment>)}
    <Label x={-34} y={-62} width={156}>{prop.text}</Label>
  </>;
}

function LibraryTree(d: DrawingProps) {
  const hue = tone(d, "#79a167");
  return <><path d="M-13 0L-7-88H11L15 0Z" fill="#a47a56" />
    <path d="M-45-52Q-87-80-53-105Q-44-161-5-147Q31-166 51-118Q87-97 53-65Q42-42 17-57Q-15-32-45-52Z" fill={hue} />
    {d.prop.params?.qua === true && [-37, 29, 4].map((x, i) => <circle key={x} cx={x} cy={-76 - i * 18} r="8" fill="#db7056" strokeWidth="3" />)}
    <Caption y={17}>{d.prop.text}</Caption></>;
}

function LibrarySteam(d: DrawingProps) {
  const shape = stringParam(d.prop, "hinh", "luon");
  const color = tone(d, "#f5dfbb");
  return <g transform={`translate(0 ${-d.motion.progress * 24})`} opacity={0.78 + 0.22 * Math.sin(d.motion.progress * Math.PI)}>
    {shape === "tim" ? <path d="M0-10C-108-70-51-127 0-76C51-127 108-70 0-10Z" fill={color} stroke="#a16c57" /> :
      shape === "tron" ? <><circle cy="-30" r="23" fill={color} /><circle cx="26" cy="-71" r="18" fill={color} /><circle cx="-1" cy="-107" r="12" fill={color} /></> :
      <path d="M-25-2Q-65-35-24-60T-27-122 M28-12Q64-44 30-66T32-125" stroke={color} strokeWidth="11" />}
    <Caption y={18}>{d.prop.text}</Caption>
  </g>;
}

export const PARAMETRIC_PROPS = {
  "bieu-do": LibraryChart, "bang-so": LibraryCounter, "nhan": LibraryLabel, "mui-ten": LibraryArrow,
  "duong-net-dut": LibraryRoute, "dong-ho-do": LibraryGauge, "can": LibraryScale, "hop": LibraryBox,
  "bao-tai": LibrarySack, "tien-xu": LibraryMoney, "tai-lieu": LibraryDocument, "man-hinh": LibraryScreen,
  "ly": LibraryCup, "xe": LibraryVehicle, "cay": LibraryTree, "hoi": LibrarySteam, "icon": LibraryIcon,
};

