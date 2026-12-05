import React from "react";
import type { Shot } from "./schema";
import { HEIGHT, WIDTH } from "./view";

// Ý tưởng chuyển cảnh giấy tham khảo papercut-explainer, library/papercut/kit/paper/transitions.tsx.
export function SceneTransition({ shot, previous, current, blend }: {
  shot: Shot; previous?: React.ReactNode; current: React.ReactNode; blend: number;
}) {
  const { transition, transition_params: options } = shot;
  const direction = options?.direction === "right" ? -1 : 1;
  const shift = Math.round(WIDTH * blend);
  const accent = options?.accent ?? "#a82f42";
  if (transition === "den" && blend < 1) return <>{current}
    <rect width={WIDTH} height={HEIGHT} fill="#141217" opacity={Math.min(1, (1 - blend) * 2)} />
  </>;
  if (!previous) return current;
  switch (transition) {
    case "quet":
      return <>{previous}<svg width={shift} height={HEIGHT} style={{ overflow: "hidden" }}>{current}</svg></>;
    case "whip":
      return <>
        <g transform={`translate(${-direction * shift} 0)`}>{previous}</g>
        <g transform={`translate(${direction * (WIDTH - shift)} 0)`}>{current}</g>
        <rect width={WIDTH} height={HEIGHT} fill="#f8e8db" opacity={0.3 * Math.sin(blend * Math.PI)} />
        {[100, 350, 540].map((y) => <path key={y} d={`M0 ${y}H${WIDTH}`} stroke="#fff7e9" strokeWidth={2 + y / 55} opacity={0.34 * Math.sin(blend * Math.PI)} />)}
      </>;
    case "zoom-through": {
      const zoom = 1 + 1.2 * (1 - blend);
      return <>
        <g transform={`translate(${-WIDTH * blend * 0.32} ${-HEIGHT * blend * 0.32}) scale(${1 + blend * 0.64})`}>{previous}</g>
        <g opacity={blend} transform={`translate(${WIDTH * (1 - zoom) / 2} ${HEIGHT * (1 - zoom) / 2}) scale(${zoom})`}>{current}</g>
      </>;
    }
    case "stamp-cut": {
      const switchAt = 0.42;
      const scale = 0.7 + 0.48 * Math.sin(Math.PI * Math.min(1, blend / 0.9));
      return <>
        {blend < switchAt ? previous : current}
        <rect width={WIDTH} height={HEIGHT} fill={accent} opacity={0.42 * Math.sin(Math.PI * blend)} />
        <g transform={`translate(${WIDTH / 2} ${HEIGHT / 2}) rotate(-13) scale(${scale})`}
          opacity={Math.min(1, Math.sin(Math.PI * blend) * 2)}>
          <rect x="-184" y="-76" width="368" height="152" rx="11" fill="#fff5e3" stroke={accent} strokeWidth="9" />
          <rect x="-164" y="-56" width="328" height="112" rx="4" fill="none" stroke={accent} strokeWidth="3" strokeDasharray="8 4" />
          <text textAnchor="middle" y="17" fill={accent} fontSize={Math.min(47, 490 / (options?.label?.length ?? 12))} fontWeight="900">{options?.label ?? "CHUYỂN CẢNH"}</text>
        </g>
      </>;
    }
    case "page-turn": {
      const page = WIDTH - shift;
      const edge = direction > 0 ? page : shift;
      const fold = Math.min(page, shift, 92);
      return <>
        {current}
        <svg x={direction > 0 ? 0 : shift} width={page} height={HEIGHT} style={{ overflow: "hidden" }}>
          <g transform={`translate(${direction > 0 ? 0 : -shift} 0)`}>{previous}</g>
        </svg>
        <path d={`M${edge} 0 L${edge - direction * fold} 0 Q${edge + direction * fold * 0.4} ${HEIGHT * 0.56} ${edge} ${HEIGHT}Z`}
          fill="#eddbbb" stroke="#715345" strokeWidth="2" opacity={0.95} />
      </>;
    }
    default:
      return <>{previous}<g opacity={blend}>{current}</g></>;
  }
}
