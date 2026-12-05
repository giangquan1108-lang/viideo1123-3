// Bối cảnh vẽ viền đen, màu chuyển sắc. Chân nhân vật ở y ≈ 619, x ≈ 282 / 640 / 998: chừa thoáng các chỗ đó.
import React from "react";

const INK = "#1a1a1a";
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); };
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
const edge = (w = 4) => ({ stroke: INK, strokeWidth: w, strokeLinejoin: "round" as const });

function Grad({ id, from, to }: { id: string; from: string; to: string }) {
  return <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stopColor={from} /><stop offset="1" stopColor={to} />
  </linearGradient></defs>;
}
function Fill({ id, from, to, y = 0, h = 720 }: { id: string; from: string; to: string; y?: number; h?: number }) {
  return <><Grad id={id} from={from} to={to} /><rect y={y} width="1280" height={h} fill={`url(#${id})`} /></>;
}
function Cloud({ x, y, s }: { x: number; y: number; s: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} fill="#f4f9fc">
    {[edge(7 / s), {}].map((p, k) => <g key={k} {...p}>
      <ellipse rx="105" ry="25" /><ellipse cx="-28" cy="-17" rx="48" ry="32" /><ellipse cx="34" cy="-11" rx="55" ry="29" />
    </g>)}
  </g>;
}

export function ContainerPort() {
  const colors = ["#d9573f", "#2f7fb8", "#e0a02e", "#3d9a6c", "#8a63b0"];
  return <g stroke="none">
    <Fill id="pt-sky" from="#6fb6e0" to="#ffe2bd" />
    <Cloud x={220} y={110} s={0.9} /><Cloud x={640} y={70} s={0.6} />
    <Fill id="pt-sea" from="#4ea3c4" to="#1f5f86" y={400} h={170} />
    <path d="M0 400H1280" {...edge(3.5)} />
    {seq(26).map((i) => <path key={i} d={`M${rnd(i) * 1240} ${425 + rnd(i + 40) * 110}q20 -9 40 0`} fill="none" stroke="#bfe6ef" strokeWidth="3" strokeLinecap="round" />)}
    {/* tàu hàng */}
    <g {...edge()}>
      <path d="M330 392H835L790 462H378Z" fill="#33445c" /><path d="M351 428H812" stroke="#d9573f" strokeWidth="9" />
      {seq(14).map((i) => <rect key={i} x={392 + (i % 7) * 52} y={362 - Math.floor(i / 7) * 32} width="52" height="32" fill={colors[(i * 3) % 5]} />)}
      <rect x="766" y="310" width="48" height="82" fill="#f3ead8" /><rect x="776" y="278" width="22" height="32" fill="#d9573f" />
    </g>
    {/* cẩu */}
    <g {...edge(3.5)} fill="#f2b632">
      <path d="M1112 548L1140 132H1166L1196 548H1172L1153 250L1136 548Z" />
      <path d="M850 128H1236V156H850Z" /><path d="M1153 70L920 128M1153 70L1228 128M1153 70V132" fill="none" />
      <path d="M938 156V268" fill="none" /><rect x="902" y="268" width="74" height="44" fill="#2f7fb8" />
    </g>
    <Fill id="pt-dock" from="#c3bdb2" to="#8f897f" y={536} h={184} />
    <path d="M0 536H1280" {...edge(5)} />
    {seq(17).map((i) => <path key={i} d={`M${i * 80} 541h40v13h-40z`} fill="#f2c230" {...edge(2.5)} />)}
    {[[20, 460], [52, 386], [1190, 462]].map(([x, y], i) => <g key={i} {...edge()}>
      <rect x={x} y={y} width="150" height="76" fill={colors[i]} />
      {seq(6).map((k) => <path key={k} d={`M${x + 20 + k * 22} ${y + 10}v56`} strokeWidth="3" />)}
    </g>)}
  </g>;
}

export function CoffeeShop() {
  return <g stroke="none">
    <Fill id="cs-wall" from="#f6dfb8" to="#e9bf8c" />
    {/* cửa sổ */}
    <g {...edge(5)}>
      <rect x="60" y="96" width="330" height="260" rx="8" fill="#a9d8ee" />
      <path d="M60 300Q150 240 235 292T390 270V356H60Z" fill="#7fb062" /><path d="M225 96V356M60 224H390" fill="none" />
      <rect x="46" y="356" width="358" height="20" fill="#9a6038" />
    </g>
    {/* bảng giá */}
    <g {...edge(6)}><rect x="882" y="92" width="318" height="220" rx="10" fill="#2f4a41" /></g>
    <text x="1041" y="142" textAnchor="middle" fill="#fff3c8" fontSize="32" fontWeight="700">THỰC ĐƠN</text>
    {seq(4).map((i) => <path key={i} d={`M916 ${180 + i * 32}h${150 - (i % 2) * 34}m26 0h56`} stroke="#d8e8d4" strokeWidth="7" strokeLinecap="round" />)}
    {/* đèn thả */}
    {[500, 640, 780].map((x) => <g key={x} {...edge()}>
      <path d={`M${x} 0V92`} /><ellipse cx={x} cy="146" rx="62" ry="40" fill="#ffe59a" stroke="none" opacity="0.35" />
      <path d={`M${x - 36} 130Q${x} 62 ${x + 36} 130Z`} fill="#d9573f" />
    </g>)}
    {/* kệ cốc */}
    <g {...edge(3.5)}>
      <rect x="452" y="266" width="376" height="16" fill="#9a6038" />
      {seq(6).map((i) => <path key={i} d={`M${474 + i * 60} 228h34l-5 38h-24z`} fill={i % 2 ? "#f3ead8" : "#7fc0c4"} />)}
    </g>
    <Fill id="cs-floor" from="#b5794a" to="#7d4d2f" y={500} h={220} />
    <path d="M0 500H1280" {...edge(5)} />
    {seq(9).map((i) => <path key={i} d={`M${i * 160} 500L${i * 230 - 280} 720`} stroke="#5f3721" strokeWidth="3" />)}
    {/* quầy + máy pha */}
    <g {...edge(5)}>
      <rect x="452" y="426" width="376" height="130" fill="#8a5636" /><rect x="436" y="404" width="408" height="30" rx="6" fill="#d9ab77" />
      {[470, 562, 654, 746].map((x) => <rect key={x} x={x} y="456" width="70" height="78" fill="#a56a42" strokeWidth="3" />)}
      <rect x="680" y="320" width="120" height="84" rx="12" fill="#c9d2d6" /><circle cx="712" cy="346" r="11" fill="#d9573f" />
      <path d="M724 372h40v32h-40z" fill="#f3ead8" strokeWidth="3" />
    </g>
  </g>;
}

export function StockExchange() {
  const price = seq(24).map((i) => 250 - i * 3 - Math.sin(i * 0.9) * 38 - rnd(i) * 22 + (i > 17 ? (i - 17) * 30 : 0));
  return <g stroke="none">
    <Fill id="se-wall" from="#1d2a4a" to="#37507c" />
    <g {...edge(7)}><rect x="250" y="66" width="780" height="350" rx="16" fill="#0f1830" /></g>
    {seq(5).map((i) => <path key={i} d={`M270 ${128 + i * 56}H1010`} stroke="#2c3d66" strokeWidth="2" />)}
    {price.map((y, i) => {
      const prev = i ? price[i - 1] : y + 20, up = y < prev, color = up ? "#3fd08a" : "#ff6b5e";
      return <g key={i} fill={color} stroke={color}>
        <path d={`M${297 + i * 29.5} ${Math.min(y, prev) - 16}V${Math.max(y, prev) + 16}`} strokeWidth="3" />
        <rect x={288 + i * 29.5} y={Math.min(y, prev)} width="18" height={Math.max(6, Math.abs(y - prev))} {...edge(2)} />
      </g>;
    })}
    {[[40, 100], [40, 196], [40, 292], [1062, 100], [1062, 196], [1062, 292]].map(([x, y], i) => <g key={i}>
      <rect x={x} y={y} width="178" height="76" rx="8" fill="#0f1830" {...edge(5)} />
      <path d={i % 3 === 1 ? `M${x + 28} ${y + 28}h30l-15 24z` : `M${x + 28} ${y + 52}h30l-15 -24z`} fill={i % 3 === 1 ? "#ff6b5e" : "#3fd08a"} />
      <path d={`M${x + 76} ${y + 30}h76m-76 22h52`} stroke="#9fb4de" strokeWidth="8" strokeLinecap="round" />
    </g>)}
    <Fill id="se-floor" from="#8793ad" to="#4a536b" y={500} h={220} />
    <path d="M0 500H1280" {...edge(5)} />
    {seq(11).map((i) => <path key={i} d={`M${i * 128} 500L${i * 210 - 420} 720`} stroke="#39415a" strokeWidth="3" />)}
    <g {...edge()}>{[430, 650].map((x) => <g key={x}>
      <rect x={x} y="448" width="200" height="86" fill="#6a4a3a" /><rect x={x + 54} y="390" width="92" height="58" rx="6" fill="#26324f" />
      <path d={`M${x + 66} 432l22 -16 18 8 28 -22`} fill="none" stroke="#3fd08a" />
    </g>)}</g>
  </g>;
}

export function WorldMap() {
  const land = [
    "M92 150L230 108L352 128L372 196L296 232L282 300L232 328L214 276L150 252Z",
    "M300 348L382 356L430 410L396 470L362 566L330 560L318 470L286 400Z",
    "M560 150L628 112L702 130L690 196L610 214L566 196Z",
    "M574 240L692 232L750 306L702 346L682 456L636 466L610 372L560 320Z",
    "M706 124L880 96L1080 118L1176 172L1104 216L1090 296L1030 320L992 262L940 346L898 270L792 268L720 214Z",
    "M1030 404L1126 386L1180 440L1150 492L1060 486L1020 450Z",
  ];
  return <g stroke="none">
    <Fill id="wm-sea" from="#8fd0e8" to="#3f8fbf" />
    {[150, 290, 430, 570].map((y) => <path key={y} d={`M0 ${y}Q640 ${y - 46} 1280 ${y}`} fill="none" stroke="#d6f1f8" strokeWidth="2" opacity="0.5" />)}
    {seq(7).map((i) => <path key={i} d={`M${80 + i * 187} 0Q${i * 213} 360 ${80 + i * 187} 720`} fill="none" stroke="#d6f1f8" strokeWidth="2" opacity="0.5" />)}
    <Grad id="wm-land" from="#b9d97f" to="#5f9a55" />
    {land.map((d, i) => <g key={i}>
      <path d={d} transform="translate(9 12)" fill="#1d4d6e" opacity="0.35" />
      <path d={d} fill="url(#wm-land)" {...edge(5)} />
    </g>)}
  </g>;
}

export function HostStudio() {
  return <g stroke="none">
    <Fill id="hs-wall" from="#4b3568" to="#8a5a86" />
    {[170, 1110].map((x) => <g key={x}>
      <path d={`M${x - 30} 40L${x - 190} 540H${x + 190}L${x + 30} 40Z`} fill="#ffe9a8" opacity="0.14" />
      <path d={`M${x - 36} 0h72l-8 52h-56z`} fill="#2d2438" {...edge()} />
    </g>)}
    {/* màn hình lớn để đặt chữ hoặc biểu đồ lên trên */}
    <g {...edge(7)}><rect x="372" y="96" width="536" height="310" rx="22" fill="#f6e7c4" /></g>
    <rect x="396" y="120" width="488" height="262" rx="10" fill="#fffaf0" {...edge(3)} />
    {seq(22).map((i) => <circle key={i} cx={410 + i * 22} cy="62" r="6" fill={i % 2 ? "#ffd95a" : "#fff3c8"} {...edge(2)} />)}
    <Fill id="hs-floor" from="#c98a5a" to="#7a4a34" y={510} h={210} />
    <path d="M0 510H1280" {...edge(5)} />
    <ellipse cx="640" cy="628" rx="520" ry="72" fill="#b8433f" {...edge(5)} />
    <ellipse cx="640" cy="628" rx="440" ry="52" fill="none" stroke="#f2c230" strokeWidth="6" />
    {[64, 1216].map((x) => <g key={x} {...edge()}>
      <path d={`M${x - 42} 456h84l-14 78h-56z`} fill="#d9783f" />
      {[[-30, 420, 36], [30, 416, 38], [0, 372, 46]].map(([dx, y, r], i) => <circle key={i} cx={x + dx} cy={y} r={r} fill="#4f9a55" />)}
    </g>)}
  </g>;
}
