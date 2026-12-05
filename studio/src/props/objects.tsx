
import React from "react";
import { countText, Gold, Label, type DrawingProps } from "./artwork";
import { clamp, numberParam, stringParam } from "./motion";

export function Paper({ prop }: DrawingProps) {
  return <>
    <path d="M-64 -54H28L62 -21V56H-64Z" fill="#fff8de" />
    <path d="M28 -54V-21H62 M-42 -9H40 M-42 1H35" strokeWidth="3" fill="none" />
    <Label y={28} width={100} size={15}>{prop.text}</Label>
  </>;
}

export function Cup({ prop }: DrawingProps) {
  return <>
    <path d="M34 -15H50C86 -15 79 26 49 26H34" fill="none" strokeWidth="9" />
    <path d="M-51 -27H52L40 38Q0 60 -41 38Z" fill="#f2e4c8" />
    <ellipse cy="-27" rx="52" ry="13" fill="#795346" />
    <Label y={18} width={78} size={15}>{prop.text}</Label>
  </>;
}

export function Phone({ prop }: DrawingProps) {
  return <>
    <rect x="-32" y="-53" width="64" height="106" rx="10" fill="#2c3041" />
    <rect x="-24" y="-39" width="48" height="73" rx="3" fill="#b7d4e7" strokeWidth="2" />
    <path d="M-9 43H9" stroke="#eee" strokeWidth="4" />
    <Label y={3} width={42} size={12}>{prop.text}</Label>
  </>;
}

export function Forklift({ prop }: DrawingProps) {
  return <>
    <path d="M-136 48V-2L-114 -38H-46L-22 -9H24V56H-136Z" fill="#eda24c" />
    <path d="M-80 0V-97H16V40 M-89 -97H28" fill="none" strokeWidth="9" />
    <path d="M57 -92V52H146 M44 -92V69H155" fill="none" stroke="#41525d" strokeWidth="8" />
    <circle cx="-93" cy="55" r="31" fill="#3c4952" /><circle cx="0" cy="55" r="23" fill="#3c4952" />
    <circle cx="-93" cy="55" r="12" fill="#b5bcb8" /><circle cy="55" r="9" fill="#b5bcb8" />
    <Label x={-67} y={24} width={88} size={15}>{prop.text}</Label>
  </>;
}

export function Pallet({ prop }: DrawingProps) {
  const tiers = Math.round(clamp(numberParam(prop, "cao", 2), 6));
  const flag = stringParam(prop, "co", prop.text);
  const pole = -49 - tiers * 22;
  return <>
    {Array.from({ length: tiers }, (_, i) => [-102, -35, 32].map((x) =>
      <path key={`${x}-${i}`} d={`M${x} ${31 - i * 22} l10 -26 h49 l10 26Z`} fill={i % 2 ? "#f8d26b" : "#eaae4a"} strokeWidth="4" />))}
    <path d="M-118 32H119V48H104V59H81V48H-81V59H-104V48H-118Z" fill="#a97653" />
    {flag && <>
      <path d={`M-6 ${30 - tiers * 22} V${pole} H99 L86 ${pole + 19} L99 ${pole + 38} H-6`} fill="#fbf1d9" strokeWidth="4" />
      <Label x={44} y={pole + 19} width={86} size={17}>{flag}</Label>
    </>}
  </>;
}

export function Tanker({ prop }: DrawingProps) {
  return <>
    <path d="M-161 -13H170L123 62H-119Z" fill="#8c4e48" />
    <path d="M-148 12H153L124 39H-135Z" fill="#faf1db" strokeWidth="4" />
    <path d="M-108 -67H-43V-13H-108Z M-99 -87H-74V-67H-99Z" fill="#e5eceb" />
    <path d="M-100 -52H-56 M-28 -25H122 M-23 -24V-13 M44 -25V-13 M105 -25V-13" strokeWidth="4" />
    <Label x={31} y={26} width={183} size={17}>{prop.text}</Label>
  </>;
}

export function Boom({ prop }: DrawingProps) {
  return <>
    <path d="M-150 20 Q0 45 150 20" stroke="#77584e" strokeWidth="8" fill="none" />
    {[-138, -92, -46, 0, 46, 92, 138].map((x, i) =>
      <rect key={x} x={x - 18} y={i === 0 || i === 6 ? 13 : 22} width="36" height="23" rx="9" fill="#eb8861" strokeWidth="4" />)}
    <path d="M-7 24V-47" strokeWidth="6" />
    <rect x="-74" y="-65" width="148" height="49" rx="7" fill="#e57662" />
    <Label y={-40} width={123} fill="#fff">{prop.text ?? "ĐÓNG"}</Label>
  </>;
}

export function Pump({ prop, motion }: DrawingProps) {
  const price = countText(prop, motion);
  return <>
    <path d="M49 -24C119 -21 108 81 71 80C56 79 62 32 70 6" fill="none" stroke="#454d58" strokeWidth="8" />
    <path d="M59 -1L67 -18L81 -14L79 4Z" fill="#6c7e83" strokeWidth="4" />
    <rect x="-62" y="-103" width="122" height="210" rx="13" fill="#e77b60" />
    <rect x="-49" y="-84" width="96" height="68" rx="6" fill="#253848" />
    <path d="M-34 39H34 M-34 56H34" stroke="#ae513f" strokeWidth="4" />
    <Label x={-1} y={-51} width={80} size={24} fill="#ffeccc">{price}</Label>
    {motion.kind === "dem-so" && <Label y={16} width={98} size={17}>{prop.text}</Label>}
  </>;
}

export function ForkRoad({ prop }: DrawingProps) {
  return <>
    <path d="M-72 105L-31 23L-167 -52L-127 -103L0 -29L127 -103L167 -52L31 23L72 105Z" fill="#909ba1" />
    <path d="M0 102V24L-145 -77 M0 24L145 -77" fill="none" stroke="#f7e9b1" strokeWidth="4" strokeDasharray="12 9" />
    <path d="M-121 1V-62 M121 1V-62" stroke="#635b55" />
    <path d="M-196 -41L-174 -66H-56V-17H-174Z M196 -41L174 -66H56V-17H174Z" fill="#ffe39d" strokeWidth="4" />
    <Label x={-119} y={-41} width={111} size={17}>{stringParam(prop, "trai")}</Label>
    <Label x={119} y={-41} width={111} size={17}>{stringParam(prop, "phai")}</Label>
    <Label y={64} width={76} size={17}>{prop.text}</Label>
  </>;
}

export function Fog({ prop, motion }: DrawingProps) {
  const drift = motion.kind === "bay" || motion.kind === "truot" ? motion.t * 24 : 0;
  return <>
    <g transform={`translate(${drift} 0)`} fill="#eef8fb" stroke="#aac7ce" strokeWidth="3" opacity=".75">
      <path d="M-245 -5Q-208 -34 -142 -30Q-98 -65 -16 -45Q54 -73 152 -25Q221 -26 261 -6Q184 22 53 9Q-28 38 -122 22Q-196 32 -245 -5Z" />
      <path d="M-239 47Q-180 19 -110 40Q-11 8 66 37Q178 22 242 50Q182 74 55 67Q-27 92 -104 69Q-187 80 -239 47Z" />
    </g>
    <Label y={18} width={260} fill="#506b79">{prop.text}</Label>
  </>;
}

export function Tollbooth({ prop, motion }: DrawingProps) {
  const open = motion.kind === "mo" ? motion.value(0, 1) : motion.kind === "dong" ? motion.value(1, 0) : 0;
  return <>
    <path d="M-138 -67H-26V65H-138Z" fill="#e2b377" />
    <path d="M-155 -68L-82 -112L-9 -68Z" fill="#c17863" />
    <path d="M-122 -45H-43V3H-122Z" fill="#c5e4ec" strokeWidth="4" />
    <path d="M-13 67V19H10V67" fill="#427982" />
    <g transform={`translate(0 21) rotate(${-78 * clamp(open)})`}>
      <path d="M0 -8H156V8H0Z" fill="#fff3df" strokeWidth="4" />
      <path d="M28 -6L19 6 M55 -6L46 6 M82 -6L73 6 M109 -6L100 6 M136 -6L127 6" stroke="#d45b52" strokeWidth="6" />
    </g>
    <Label x={-83} y={31} width={87} size={16}>{prop.text}</Label>
  </>;
}

export function Motorcycle({ prop }: DrawingProps) {
  return <>
    <circle cx="-77" cy="37" r="32" fill="#c5cbd0" strokeWidth="9" />
    <circle cx="82" cy="37" r="32" fill="#c5cbd0" strokeWidth="9" />
    <path d="M-77 37L-42 -14L10 34H-77 M10 34L58 -20L82 37 M58 -20L49 -62H24" fill="none" stroke="#4a535a" strokeWidth="8" />
    <path d="M-81 -11Q-55 -36 -25 -23L-13 -12H35Q55 -6 35 8H-4L-19 28H-48Z" fill="#82b3ad" />
    <path d="M-81 -22H-28" stroke="#463f3f" strokeWidth="9" />
    <Label y={-49} width={172} size={19}>{prop.text}</Label>
  </>;
}

export function Hammock({ prop, motion }: DrawingProps) {
  return <>
    <path d="M-147 68L-123 -63 M147 68L123 -63" stroke="#9e7a58" strokeWidth="12" />
    <Gold prop={{ ...prop, text: "", params: { trang_thai: "kinh-ram" } }} motion={motion} />
    <path d="M-123 -61Q0 119 123 -61Q83 48 0 65Q-83 48 -123 -61Z" fill="#d9a2c4" />
    <Label y={54} width={122} size={16}>{prop.text}</Label>
  </>;
}

export function Calendar({ prop }: DrawingProps) {
  return <>
    <rect x="-80" y="-78" width="160" height="157" rx="10" fill="#fff9e8" />
    <path d="M-80 -48V-66Q-80 -78 -68 -78H68Q80 -78 80 -66V-48Z" fill="#df7473" strokeWidth="4" />
    <path d="M-42 -88V-67 M42 -88V-67" strokeWidth="7" />
    <path d="M-61 15H61 M-61 34H61 M-61 54H61 M-30 15V65 M0 15V65 M30 15V65" stroke="#c6afb0" strokeWidth="2" />
    <circle cx="14" cy="44" r="11" fill="none" stroke="#cc575e" strokeWidth="3" />
    <Label y={-16} width={136} size={24}>{prop.text}</Label>
  </>;
}

export function Magnifier({ prop }: DrawingProps) {
  return <>
    <path d="M32 32L83 83" strokeWidth="17" />
    <circle cx="-6" cy="-8" r="56" fill="#d6eaf5" />
    <path d="M-42 -14Q-37 -41 -11 -44" fill="none" stroke="#fff" strokeWidth="7" />
    <Label x={-6} y={-4} width={78} size={19}>{prop.text}</Label>
  </>;
}

export function Tape({ prop, motion }: DrawingProps) {
  const outer = motion.kind === "mo" ? motion.value(0, 1) : motion.kind === "dong" ? motion.value(1, 0) : 1;
  const end = -68 + 180 * clamp(outer);
  return <>
    <path d={`M-15 -69H16V${end}H-15Z`} fill="#ffdd72" strokeWidth="4" />
    {[-53, -37, -21, -5, 11, 27, 43, 59, 75, 91, 107].filter((y) => y < end - 4).map((y, i) =>
      <path key={y} d={`M-13 ${y} H${i % 2 ? -5 : 2}`} strokeWidth="2" />)}
    <rect x="-35" y="-113" width="70" height="47" rx="11" fill="#eda752" />
    <Label y={-90} width={58} size={14}>{prop.text}</Label>
  </>;
}
