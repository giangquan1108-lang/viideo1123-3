
import React from "react";
import { K } from "../nhan-vat";

export type CastMember = { id: string; name: string; desc: string };

type CastPreset = {
  head?: "glasses" | "hard-hat" | "conical" | "headset";
  body?: "vest" | "uniform" | "tie" | "muscle";
  hand?: "clipboard" | "envelope" | "cup";
  crowd?: boolean;
};

export const CAST_PRESETS: Record<string, CastPreset> = {
  "ong-fed": { head: "glasses", body: "vest" },
  "thu-kho": { head: "hard-hat", body: "uniform", hand: "clipboard" },
  "dam-dong": { head: "conical", hand: "envelope", crowd: true },
  "thuong-nhan": { head: "headset", body: "tie", hand: "cup" },
  "ong-do-la": { body: "muscle" },
};

export function CastFace({ head, blink }: { head?: CastPreset["head"]; blink: boolean }) {
  return <>
    <circle cx="200" cy="140" r="65" fill="#fff" strokeWidth="6" />
    {blink ? <path d="M168 149 Q176 154 184 149 M216 149 Q224 154 232 149" fill="none" strokeWidth="4" />
      : <><circle cx="176" cy="150" r="5" fill={K} stroke="none" /><circle cx="224" cy="150" r="5" fill={K} stroke="none" /></>}
    <path d="M186 175 Q200 184 214 175" fill="none" strokeWidth="5" />
    {head === "glasses" && <>
      <path d="M139 123 Q149 74 199 73 Q251 74 261 123 Q244 104 234 94 Q203 108 162 97Z" fill="#b5bac0" strokeWidth="4" />
      <circle cx="176" cy="150" r="16" fill="none" strokeWidth="4" />
      <circle cx="224" cy="150" r="16" fill="none" strokeWidth="4" />
      <path d="M192 148 Q200 141 208 148" fill="none" strokeWidth="4" />
    </>}
    {head === "hard-hat" && <path d="M141 115 Q140 54 200 56 Q260 54 259 115 H274 V128 H126 V115Z" fill="#ffca52" strokeWidth="6" />}
    {head === "conical" && <path d="M127 123 L200 55 L273 123 Q200 142 127 123Z" fill="#e7bc77" strokeWidth="6" />}
    {head === "headset" && <path d="M137 151 V132 A63 63 0 0 1 263 132 V157 Q260 174 233 178 M135 143 V168 M265 143 V168" fill="none" stroke="#354355" strokeWidth="10" />}
  </>;
}

export function CastCostume({ body, muscle }: { body?: CastPreset["body"]; muscle: number }) {
  if (body === "muscle") {
    const shoulder = 203 + 48 * muscle;
    return <>
      <path d={`M190 212 Q${400 - shoulder} 227 ${400 - shoulder} 265 Q180 320 192 356 H208 Q220 320 ${shoulder} 265 Q${shoulder} 227 210 212Z`} fill="#76be5d" strokeWidth="5" />
      <text x="200" y="279" fill={K} stroke="none" fontSize="36" fontWeight="800" textAnchor="middle">$</text>
    </>;
  }
  if (body) {
    const color = body === "vest" ? "#a8aab3" : body === "uniform" ? "#8fb4c3" : "#fff";
    return <>
      <path d="M184 213 H216 L239 244 L229 344 H171 L161 244Z" fill={color} strokeWidth="5" />
      {body === "vest" && <>
        <path d="M183 222 L200 269 L217 222" fill="none" strokeWidth="4" />
        <rect x="177" y="259" width="46" height="29" rx="4" fill="#fff" strokeWidth="3" />
        <text x="200" y="280" fill={K} stroke="none" textAnchor="middle" fontSize="16" fontWeight="800">FED</text>
      </>}
      {body === "uniform" && <path d="M210 243 H224 V259 L217 264 L210 259Z" fill="#ffca52" strokeWidth="3" />}
      {body === "tie" && <path d="M192 220 H208 L204 235 L209 277 L200 292 L191 277 L196 235Z" fill="#cc4249" strokeWidth="3" />}
    </>;
  }
  return null;
}

export function CastHand({ hand }: { hand?: CastPreset["hand"] }) {
  switch (hand) {
    case "clipboard": return <g strokeWidth="4"><rect x="-17" y="-20" width="38" height="50" rx="4" fill="#f4e8aa" /><path d="M-11 -8 H15 M-11 3 H15 M-11 14 H11" /></g>;
    case "envelope": return <g strokeWidth="4"><rect x="-18" y="-15" width="39" height="27" rx="3" fill="#f8deb3" /><path d="M-18 -15 L1 0 L21 -15" fill="none" /></g>;
    case "cup": return <path d="M-12 -23 H14 L11 11 H-8Z M-16 -23 H17" fill="#f5e3cc" strokeWidth="4" />;
    default: return null;
  }
}
