import React from "react";
import type { Wardrobe } from "#scenes/library";

export function WardrobeHead({ wardrobe }: { wardrobe: Wardrobe }) {
  const { hat, hatColor, hair } = wardrobe;
  return <>
    {hair && <path d="M141 113Q136 90 174 78Q170 45 199 45Q226 45 226 79Q254 86 261 115Q237 106 223 94Q193 112 141 113Z" fill="#523f40" strokeWidth="5" />}
    {hat === "non-la" && <path d="M124 124L200 49L276 124Q203 148 124 124Z" fill={hatColor ?? "#e4ba72"} />}
    {hat === "luoi-trai" && <path d="M137 113Q143 66 200 66Q251 68 261 113L282 123Q262 138 221 122L137 122Z" fill={hatColor ?? "#6288a9"} />}
    {hat === "bao-ho" && <path d="M141 115Q140 54 200 56Q260 54 259 115H274V128H126V115Z" fill={hatColor ?? "#efc258"} />}
    {hat === "phot" && <path d="M149 111L161 65Q179 54 200 69Q222 53 239 65L252 111Q288 111 278 128Q253 150 121 129Q106 111 149 111Z" fill={hatColor ?? "#9a7765"} />}
  </>;
}

export function WardrobeBody({ wardrobe }: { wardrobe: Wardrobe }) {
  const { bag, apron, shirt, vest } = wardrobe;
  return <>
    {bag && <><path d="M145 252H185V347Q150 360 136 338V267Z" fill="#b78f58" />
      <path d="M140 272H174 M138 290H173 M137 309H173 M137 327H173 M151 253V343 M164 253V348" stroke="#74543e" strokeWidth="3" /></>}
    {(shirt || apron || vest || bag) && <path d="M185 212H215L241 239L226 267L225 349H175L174 267L159 239Z" fill={shirt ?? "#f4e6ce"} />}
    {bag && <path d="M176 227L215 288" stroke="#9a734c" strokeWidth="9" />}
    {vest && <><path d="M182 218L199 255L215 218L231 238L228 340H172L169 238Z" fill={vest} />
      <path d="M179 286H221 M178 307H222" stroke="#fff0c9" strokeWidth="9" /></>}
    {apron && <><path d="M187 223L181 253 M213 223L219 253" stroke={apron} strokeWidth="8" />
      <path d="M181 249H219L231 342H169Z" fill={apron} /><path d="M189 292H211V315H189Z" fill="none" strokeWidth="4" /></>}
  </>;
}

export function WardrobeHand({ hand }: { hand?: Wardrobe["hand"] }) {
  switch (hand) {
    case "tai-lieu": return <g strokeWidth="4"><rect x="-19" y="-24" width="39" height="47" rx="4" fill="#f9e6b4" /><path d="M-12-13H13 M-12-3H13 M-12 7H6" /></g>;
    case "hop": return <g strokeWidth="4"><rect x="-23" y="-17" width="46" height="33" rx="4" fill="#d5a06d" /><path d="M0-17V0 M-23-6H23" /></g>;
    case "coc": return <path d="M-17-20H15L10 16H-12Z M15-16H24V-5H13" fill="#f0cd86" strokeWidth="4" />;
    default: return null;
  }
}

