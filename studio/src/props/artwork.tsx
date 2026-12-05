
import React from "react";
import type { Prop } from "#scenes/schema";
import { clamp, labels, numberParam, stringParam, type PropAnimation } from "./motion";

export type DrawingProps = { prop: Prop; motion: PropAnimation; frame?: number };
const ink = "#1a1a1a";
const gold = "#ffc850";
const purple = "#805cc4";

export function Label({ children, y = 0, x = 0, width = 160, size = 21, fill = ink }: {
  children?: string; x?: number; y?: number; width?: number; size?: number; fill?: string;
}) {
  if (!children) return null;
  const lines = children.split(/\r?\n/);
  const longest = Math.max(...lines.map((line) => Array.from(line).length), 1);
  const fontSize = Math.min(size, width / (longest * 0.62));
  return <text x={x} y={y - (lines.length - 1) * fontSize * 0.56} fill={fill} stroke="none"
    textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight="700">
    {lines.map((line, i) => <tspan key={i} x={x} dy={i ? fontSize * 1.12 : 0}>{line}</tspan>)}
  </text>;
}

export function countText(prop: Prop, motion: PropAnimation) {
  const format = stringParam(prop, "dinh_dang", "{n}");
  if (motion.kind !== "dem-so") return prop.text ?? (format.includes("{n}") ? "" : format);
  const digits = Math.max(0, ...[prop.animation?.from, prop.animation?.to].map((n) =>
    n === undefined ? 0 : Math.min(3, String(n).split(".")[1]?.length ?? 0)));
  const n = motion.value(0, 100).toLocaleString("vi-VN", { maximumFractionDigits: digits });
  return format.replace(/\{n\}/g, n);
}

export function Led({ prop, motion }: DrawingProps) {
  const count = countText(prop, motion);
  const separate = motion.kind === "dem-so" && prop.text;
  return <>
    <rect x="-188" y="-59" width="376" height="118" rx="12" fill="#30252d" />
    <rect x="-177" y="-48" width="354" height="96" rx="7" fill="#432730" stroke="#765058" strokeWidth="2" />
    <Label y={separate ? 9 : 0} width={330} size={36} fill="#ff8068">{count}</Label>
    {separate && <Label y={-26} width={320} size={15} fill="#ffd8c4">{prop.text}</Label>}
  </>;
}

export function Chart({ prop, motion }: DrawingProps) {
  const points = prop.params?.diem;
  const data = Array.isArray(points) && points.length > 0 && points.every((n) => typeof n === "number")
    ? points : [10, 14, 13, 19, 16, 24];
  const divisor = data.reduce((max, n) => Math.max(max, Math.abs(n)), 1);
  const scaled = data.map((n) => n / divisor);
  const { low, high } = scaled.reduce(({ low, high }, n) => ({ low: Math.min(low, n), high: Math.max(high, n) }),
    { low: scaled[0], high: scaled[0] });
  const xy = scaled.map((n, i) => ({
    x: scaled.length === 1 ? 0 : -155 + 310 * i / (scaled.length - 1),
    y: high === low ? 22 : 66 - (n - low) / (high - low) * 99,
  }));
  const limit = (xy.length - 1) * (motion.kind === "ve-bieu-do" ? clamp(motion.value(0, 1)) : 1);
  const line = xy.slice(0, Math.floor(limit) + 1);
  const next = xy[line.length];
  const step = limit % 1;
  if (next && step > 0) {
    const tail = line[line.length - 1];
    line.push({ x: tail.x + (next.x - tail.x) * step, y: tail.y + (next.y - tail.y) * step });
  }
  const tail = line[line.length - 1];
  const color = stringParam(prop, "mau") === "do" ? "#ff776a" : "#8ee2af";
  return <>
    <rect x="-181" y="-105" width="362" height="210" rx="13" fill="#28364b" />
    <path d="M-155 -34H155 M-155 0H155 M-155 34H155 M-155 68H155 M-155 -34V68 M-78 -34V68 M0 -34V68 M78 -34V68 M155 -34V68" stroke="#556782" strokeWidth="2" />
    <polyline points={line.map(({ x, y }) => `${x},${y}`).join(" ")} fill="none" stroke={color} />
    <circle cx={tail.x} cy={tail.y} r="5" fill={color} stroke="none" />
    <Label y={-72} width={326} fill="#fff">{prop.text ?? stringParam(prop, "nhan")}</Label>
  </>;
}

export function Sign({ prop, motion }: DrawingProps) {
  const banner = prop.type === "bang-ron";
  const paint = stringParam(prop, "mau");
  const fill = /^(#[a-f0-9]{3,8}|[a-z]{1,24})$/i.test(paint) ? paint : banner ? "#ffe09a" : "#fff0c4";
  const revealed = motion.kind === "mo" ? clamp(motion.value(0, 1))
    : motion.kind === "dong" ? clamp(motion.value(1, 0)) : 1;
  return <g transform={`translate(0 ${-49 + 49 * revealed}) scale(1 ${revealed})`}>
    <path d={banner ? "M-180 -41 H180 L160 0 L180 43 H-180 L-160 0Z" : "M-48 -43L0 -77L48 -43 M-151 -43H151V43H-151Z"} fill={fill} />
    <Label width={banner ? 296 : 275} size={27}>{prop.text}</Label>
  </g>;
}

export function Gold({ prop, motion }: DrawingProps) {
  const status = stringParam(prop, "trang_thai");
  const tag = prop.text ?? labels(prop, []).join(" · ");
  const angle = motion.kind === "do" ? clamp(motion.value(0, 1)) * 82 : 0;
  return <g transform={`rotate(${angle} 50 39)`}>
    <path d="M-91 39 L-61 -36 H54 L89 39Z" fill={gold} />
    <path d="M-61 -36 L-38 -54 H75 L54 -36Z" fill="#ffe59c" />
    <path d="M54 -36 L75 -54 L113 20 L89 39Z" fill="#e8a338" />
    {status === "ngu" ? <path d="M-48 -12 Q-39 -2 -30 -12 M19 -12 Q28 -2 37 -12" fill="none" strokeWidth="4" />
      : status === "kinh-ram" ? <path d="M-51 -19H-4L-10 -1H-43Z M4 -19H51L43 -1H10Z M-4 -16H4" fill={ink} strokeWidth="4" />
      : <path d="M-37 -13V-8 M28 -13V-8" />}
    {status === "mu-cuu-ho" && <path d="M-62 -34V-47H-54Q-54 -86 1 -86Q56 -86 56 -47H65V-34Z M0 -84V-56" fill="#f3a946" strokeWidth="5" />}
    <Label y={23} width={135} size={18}>{tag}</Label>
  </g>;
}

export function Cloud({ prop }: DrawingProps) {
  return <>
    <path d="M-97 29Q-133 26 -129 -4Q-129 -29 -103 -35Q-110 -72 -67 -75Q-42 -102 -10 -74Q26 -107 58 -65Q103 -73 109 -33Q140 -22 130 8Q123 32 93 29Z" fill="#4f5367" />
    <Label y={-19} width={198} fill="#fff">{prop.text ?? stringParam(prop, "nhan")}</Label>
  </>;
}

export function Valve({ prop, motion }: DrawingProps) {
  const angle = -125 + 250 * clamp(motion.kind === "quay-kim" ? motion.value(0, 1) : numberParam(prop, "kim", 0.35));
  return <>
    <path d="M-157 37H157V90H-157Z" fill="#88adaa" />
    <path d="M-43 23H43V100H-43Z M-137 26H-116V99H-137Z M116 26H137V99H116Z" fill="#6a8488" />
    <circle cy="61" r="32" fill="#df7455" />
    <path d="M-24 61H24 M0 37V85 M0 23V-3" stroke="#4e3a38" />
    <g transform="translate(0 -56)">
      <circle r="63" fill="#fff9ec" />
      {[-120, -80, -40, 0, 40, 80, 120].map((a) => <path key={a} d="M0 -52V-44" transform={`rotate(${a})`} strokeWidth="3" />)}
      <path data-needle="true" d="M0 8V-44" transform={`rotate(${angle})`} stroke="#c63d40" />
      <circle r="5" fill={ink} stroke="none" />
    </g>
    <Label y={113} width={280} size={18}>{prop.text}</Label>
  </>;
}

export function Balloon({ prop, motion }: DrawingProps) {
  const scale = motion.kind === "phong" || motion.kind === "xep" ? 1 : clamp(numberParam(prop, "co", 1), 8);
  return <g transform={`scale(${scale})`}>
    <path d="M0 62Q-21 87 0 113T0 154" fill="none" strokeWidth="4" />
    <ellipse cy="-4" rx="62" ry="73" fill="#ed9875" />
    <path d="M0 64 L-9 76 H9Z" fill="#ed9875" />
    <path d="M-45 -15 Q-42 -39 -26 -49" fill="none" stroke="#ffd9ab" strokeWidth="5" />
    <Label width={99}>{prop.text}</Label>
  </g>;
}

export function Domino({ prop, motion }: DrawingProps) {
  const names = labels(prop, ["1", "2", "3", "4"]);
  const fallen = numberParam(prop, "da_do", 0);
  const count = motion.kind === "do" ? motion.value(fallen, names.length) : fallen;
  const step = Math.min(74, 340 / names.length);
  const left = -step * names.length / 2 - 27;
  const right = step * names.length / 2 + 79;
  return <>
    {prop.params?.de_noi === true && <g data-support="floating-deck">
      <path d={`M${left - 13} 100q28 7 58 0M${right - 49} 100q35 7 66 0`} stroke="#d6f2f5" strokeWidth="5" />
      <path d={`M${left} 54H${right}L${right - 32} 89H${left + 25}Z`} fill="#a87251" />
      <path d={`M${left} 55l15-9H${right - 19}l19 9v13H${left}Z`} fill="#e0b07a" />
      <path d={`M${left + 25} 77H${right - 25}`} stroke="#6f4e45" strokeWidth="4" />
    </g>}
    <path d={`M${-step * names.length / 2 - 16} 54 H${step * names.length / 2 + 75}`} stroke="#b4a389" strokeWidth="4" />
    {names.map((label, i) => <g key={i}
      transform={`translate(${(i - (names.length - 1) / 2) * step} 48) rotate(${clamp(count - i) ** 2 * 81}) scale(${Math.min(1, step / 64)})`}>
      <rect x="-24" y="-113" width="48" height="113" rx="6" fill={i % 2 ? "#d9c5f1" : "#f9d68a"} />
      <path d="M-21 -52H21" strokeWidth="3" />
      <circle cy="-28" r="5" fill={purple} stroke="none" />
      <Label y={-82} width={40} size={16}>{label}</Label>
    </g>)}
    <Label y={77} width={300}>{prop.text}</Label>
  </>;
}

export function SavingsBook({ prop, motion }: DrawingProps) {
  const pages = clamp(motion.kind === "moc" ? motion.value(0, 7) : numberParam(prop, "tien", 0), 20);
  return <>
    {Array.from({ length: Math.ceil(pages) }, (_, i) => {
      const emerge = clamp(pages - i);
      const swing = (i % 7) - 3;
      return <g key={i} transform={`translate(${swing * 23 * emerge} ${-92 * emerge - Math.floor(i / 7) * 15}) rotate(${swing * 14})`}>
        <rect x="-15" y="-35" width="30" height="67" rx="3" fill="#8fd1a2" strokeWidth="3" />
        <circle cy="-11" r="7" fill="#def2d4" strokeWidth="2" />
      </g>;
    })}
    <path d="M-108 -34H93L113 46H-89Z" fill="#c97b86" />
    <path d="M-89 46H113V62H-89L-108 46V-34" fill="#f8ead2" />
    <path d="M-80 -31L-61 43" stroke="#985263" strokeWidth="3" />
    <Label width={160}>{prop.text ?? "SỔ TIẾT KIỆM"}</Label>
  </>;
}

export function Safe({ prop, motion }: DrawingProps) {
  const open = motion.kind === "mo" ? motion.value(0, 1) : motion.kind === "dong" ? motion.value(1, 0) : prop.params?.mo === true ? 1 : 0;
  const door = 1 - 0.81 * clamp(open);
  return <>
    <rect x="-99" y="-88" width="198" height="170" rx="9" fill="#71858c" />
    <path d="M-78 -67H78V61H-78Z" fill="#384c57" />
    {open > 0 && <path d="M-45 55 L-24 24 H20 L41 55Z" fill={gold} />}
    <g transform={`translate(-79 0) scale(${door} 1)`}>
      <path d="M0 -66H158V63H0Z" fill="#a8bcc0" />
      <circle cx="83" r="26" fill="#d7e0de" />
      <path d="M66 0H100 M83 -16V16" strokeWidth="4" />
    </g>
    <Label y={106} width={190}>{prop.text}</Label>
  </>;
}
