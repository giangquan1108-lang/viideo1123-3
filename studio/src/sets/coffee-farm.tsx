import React from "react";

// Vị trí "ngẫu nhiên" nhưng cố định theo chỉ số, để mọi khung render giống nhau.
const INK = "#1a1a1a";
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); };

function Bush({ x, y, s, seed }: { x: number; y: number; s: number; seed: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cy="4" rx="92" ry="16" fill="#3b2314" opacity="0.28" />
    <rect x="-6" y="-34" width="12" height="38" rx="5" fill="#5b3a26" stroke={INK} strokeWidth="4" />
    {[{ stroke: INK, strokeWidth: 9 }, {}].map((edge, layer) => <g key={layer} {...edge}>
      {[[-48, -48, 42], [46, -50, 44], [-22, -88, 46], [26, -92, 42], [0, -52, 52]].map(([cx, cy, r], i) =>
        <circle key={i} cx={cx} cy={cy} r={r} fill="url(#cf-leaf)" />)}
    </g>)}
    {Array.from({ length: 26 }, (_, i) => {
      const lx = (rnd(seed + i) - 0.5) * 150, ly = -22 - rnd(seed + i + 50) * 100;
      return <path key={i} transform={`translate(${lx} ${ly}) rotate(${rnd(seed + i + 90) * 140 - 70})`}
        d="M-13 0Q0 -9 13 0Q0 9 -13 0Z" fill={i % 3 ? "#3f8a4a" : "#79b95a"} stroke={INK} strokeWidth="1.8" />;
    })}
    {Array.from({ length: 7 }, (_, i) => {
      const bx = (rnd(seed + i + 7) - 0.5) * 130, by = -30 - rnd(seed + i + 70) * 80;
      return <g key={i} transform={`translate(${bx} ${by})`} stroke={INK} strokeWidth="2.5">
        <circle r="6.5" fill="url(#cf-cherry)" /><circle cx="9" cy="4" r="5.5" fill="url(#cf-cherry)" />
      </g>;
    })}
  </g>;
}

export function CoffeeFarm() {
  return <g stroke="none">
    <defs>
      <linearGradient id="cf-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6fb6e0" /><stop offset="0.65" stopColor="#cfe8e6" /><stop offset="1" stopColor="#ffe6b8" />
      </linearGradient>
      <radialGradient id="cf-sun">
        <stop offset="0" stopColor="#fffdf0" /><stop offset="0.22" stopColor="#ffe59a" />
        <stop offset="0.4" stopColor="#ffd27a" stopOpacity="0.5" /><stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="cf-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7f9fc0" /><stop offset="1" stopColor="#bcd3d6" /></linearGradient>
      <linearGradient id="cf-mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5d9078" /><stop offset="1" stopColor="#a9c9a4" /></linearGradient>
      <linearGradient id="cf-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fbf62" /><stop offset="1" stopColor="#4f8a48" /></linearGradient>
      <linearGradient id="cf-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9693f" /><stop offset="1" stopColor="#7c3f27" /></linearGradient>
      <linearGradient id="cf-path" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e2a870" /><stop offset="1" stopColor="#c67d4c" /></linearGradient>
      <radialGradient id="cf-leaf" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#6fae55" /><stop offset="1" stopColor="#255c39" /></radialGradient>
      <radialGradient id="cf-cherry" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#ff9a6b" /><stop offset="0.5" stopColor="#d9362f" /><stop offset="1" stopColor="#8c1723" /></radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#cf-sky)" />
    <circle cx="1010" cy="150" r="190" fill="url(#cf-sun)" />
    {[[190, 112, 1], [585, 78, 0.7], [820, 190, 0.5]].map(([x, y, s], i) =>
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`} fill="#f4f9fc">
        {[{ stroke: INK, strokeWidth: 7 / s }, {}].map((edge, layer) => <g key={layer} {...edge}>
          <ellipse rx="105" ry="25" /><ellipse cx="-28" cy="-17" rx="48" ry="32" /><ellipse cx="34" cy="-11" rx="55" ry="29" />
        </g>)}
      </g>)}
    <path d="M0 360L150 232L262 300L420 190L585 322L742 246L905 334L1088 214L1280 318V450H0Z" fill="url(#cf-far)" stroke={INK} strokeWidth="3" />
    <path d="M0 390Q150 292 330 368T700 352T1030 372T1280 340V480H0Z" fill="url(#cf-mid)" stroke={INK} strokeWidth="3.5" />
    <path d="M0 424Q250 356 560 420T1280 398V520H0Z" fill="url(#cf-hill)" stroke={INK} strokeWidth="4" />
    {Array.from({ length: 70 }, (_, i) =>
      <ellipse key={i} cx={(i % 24) * 56 + rnd(i) * 22} cy={430 + Math.floor(i / 24) * 22 + rnd(i + 9) * 6} rx="15" ry="9" fill="#356d41" stroke={INK} strokeWidth="2" />)}
    {/* nhà sàn */}
    <g transform="translate(752 408)" stroke={INK} strokeWidth="4" strokeLinejoin="round">
      <ellipse cy="70" rx="120" ry="12" stroke="none" fill="#2f4a26" opacity="0.35" />
      {[-70, -24, 24, 70].map((x) => <rect key={x} x={x - 5} y="34" width="10" height="38" fill="#5d3a28" />)}
      <rect x="-84" y="-26" width="168" height="62" fill="#c9905a" />
      <rect x="30" y="-26" width="54" height="62" fill="#a86f45" />
      <path d="M-108 -22L-38 -86H62L108 -22Z" fill="#8e3f32" /><path d="M62 -86L108 -22H48Z" fill="#6d2d28" />
      <rect x="-18" y="-10" width="28" height="46" fill="#5d3a28" />
      <rect x="-66" y="-10" width="30" height="22" fill="#ffe9a8" /><rect x="42" y="-10" width="28" height="22" fill="#ffe9a8" />
    </g>
    <path d="M0 482Q330 452 660 480T1280 466V720H0Z" fill="url(#cf-soil)" stroke={INK} strokeWidth="4.5" />
    <path d="M600 478Q650 520 520 570T250 720H1030Q820 610 700 552T668 478Z" fill="url(#cf-path)" stroke={INK} strokeWidth="4" />
    {Array.from({ length: 60 }, (_, i) =>
      <ellipse key={i} cx={rnd(i + 200) * 1280} cy={500 + rnd(i + 300) * 210} rx={2 + rnd(i) * 5} ry={1.5 + rnd(i) * 2} fill="#5c2f1d" opacity="0.35" />)}
    <Bush x={52} y={520} s={0.7} seed={1} /><Bush x={190} y={506} s={0.55} seed={2} /><Bush x={308} y={496} s={0.45} seed={3} />
    <Bush x={968} y={496} s={0.48} seed={4} /><Bush x={1095} y={508} s={0.62} seed={5} /><Bush x={1230} y={528} s={0.78} seed={6} />
    <Bush x={30} y={668} s={1.3} seed={7} /><Bush x={1255} y={676} s={1.38} seed={8} />
    {/* thúng cà phê */}
    <g transform="translate(862 652)" stroke={INK} strokeWidth="4.5" strokeLinejoin="round">
      <ellipse cy="38" rx="72" ry="12" stroke="none" fill="#3b2314" opacity="0.35" />
      <path d="M-62 -10L-46 36Q0 48 46 36L62 -10Z" fill="#c8944f" />
      {[-28, 0, 28].map((x) => <path key={x} d={`M${x * 1.35} -8L${x} 40`} strokeWidth="3" />)}
      <ellipse cy="-10" rx="62" ry="17" fill="#8d6232" />
      {Array.from({ length: 22 }, (_, i) =>
        <circle key={i} cx={(rnd(i + 400) - 0.5) * 96} cy={-12 - rnd(i + 450) * 14} r="8" fill="url(#cf-cherry)" />)}
    </g>
  </g>;
}
