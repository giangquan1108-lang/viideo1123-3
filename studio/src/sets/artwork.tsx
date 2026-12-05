
import React from "react";

const ink = "#1a1a1a";

function Room({ wall, floor, children }: React.PropsWithChildren<{ wall: string; floor: string }>) {
  return <>
    <rect width="1280" height="720" fill={wall} stroke="none" />
    <path d="M0 522 H1280 V720 H0Z" fill={floor} />
    <path d="M0 658H1280 M286 522L168 720 M540 522L506 720 M740 522L774 720 M994 522L1112 720" stroke={ink} strokeWidth="2" opacity=".14" />
    {children}
  </>;
}

export function GoldShop() {
  return <Room wall="#fff3cf" floor="#e8d2b3">
    <path d="M0 0H1280V94H0Z" fill="#f7c858" />
    <path d="M90 95H385V520H90Z" fill="#d2b99c" />
    <path d="M109 114H369V489H109Z" fill="#bbafa6" />
    <path d="M112 148H367 M112 179H367 M112 210H367 M112 241H367 M112 272H367 M112 303H367 M112 334H367 M112 365H367 M112 396H367 M112 427H367 M112 458H367" stroke="#75695f" strokeWidth="3" />
    <path d="M767 117 H1172 V251 H767Z" fill="#4b3239" />
    <path d="M793 149 H1146 M793 183 H1146 M793 217 H1146" stroke="#b36551" strokeWidth="3" strokeDasharray="3 7" />
    <path d="M556 367H1110L1190 418H623Z" fill="#e5fff9" />
    <path d="M556 367L623 418V529L556 478Z" fill="#acd9d5" />
    <path d="M623 418H1190V530H623Z" fill="#d8f1ed" />
    <path d="M624 491H1190V530H624Z" fill="#c28c49" />
    {[676, 780, 884, 988, 1092].map((x) => <path key={x} d={`M${x} 483 l11 -20 h34 l11 20Z`} fill="#f1b94d" strokeWidth="3" />)}
    <path d="M0 685H1280" stroke="#94795d" strokeWidth="3" />
  </Room>;
}

export function TradingFloor() {
  return <Room wall="#e9f1f9" floor="#b7ccdf">
    {[130, 524, 918].map((x) => <rect key={x} x={x} y="45" width="232" height="19" rx="8" fill="#fff" stroke="#99b5cb" strokeWidth="3" />)}
    <rect x="205" y="105" width="870" height="270" rx="18" fill="#3f566f" />
    <path d="M236 143H1044V342H236Z" fill="#354960" stroke="#7e99b4" />
    <path d="M236 193H1044 M236 243H1044 M236 293H1044 M371 143V342 M506 143V342 M641 143V342 M776 143V342 M911 143V342" stroke="#65809a" strokeWidth="2" />
    <path d="M258 308 L389 268 L472 289 L585 216 L670 237 L783 190 L860 211 L1007 167" stroke="#73cbb0" fill="none" />
    {[91, 511, 931].map((x) => <g key={x} transform={`translate(${x} 399)`}>
      <path d="M0 67H252V107H0Z" fill="#d0dde7" />
      <rect x="53" y="0" width="108" height="61" rx="6" fill="#536a81" />
      <path d="M107 61V78 M83 78H132" strokeWidth="4" />
    </g>)}
  </Room>;
}

export function GoldVault() {
  return <Room wall="#e4e9e5" floor="#aebcb6">
    <rect x="54" y="83" width="544" height="428" rx="45" fill="#aebbbf" />
    <circle cx="326" cy="300" r="182" fill="#84979e" />
    <circle cx="326" cy="300" r="146" fill="#c1cccb" />
    <circle cx="326" cy="300" r="60" fill="#87999d" />
    <path d="M326 229V371 M255 300H397 M276 250L376 350 M276 350L376 250" stroke="#52676b" strokeWidth="8" />
    <rect x="627" y="112" width="556" height="386" fill="#b0bfb8" />
    {[206, 295, 384, 473].map((y) => <g key={y}>
      {[656, 761, 866, 971, 1076].map((x) => <path key={x} d={`M${x} ${y} l13 -33 h64 l13 33Z`} fill="#e9b54e" strokeWidth="4" />)}
      <path d={`M627 ${y} H1183`} strokeWidth="12" />
    </g>)}
  </Room>;
}

export function FedRoom() {
  return <Room wall="#d9eeea" floor="#adc9c6">
    <path d="M-10 168H155Q201 168 201 215V333Q201 378 248 378H446 M1290 201H1045Q984 201 984 265V388Q984 438 936 438H826"
      stroke="#617e83" strokeWidth="42" fill="none" />
    <path d="M-10 168H155Q201 168 201 215V333Q201 378 248 378H446 M1290 201H1045Q984 201 984 265V388Q984 438 936 438H826"
      stroke="#abc7c5" strokeWidth="29" fill="none" />
    <path d="M0 461H1280 M320 0V242H493 M833 0V120H1059V0" stroke="#8caeaf" strokeWidth="20" fill="none" />
    <rect x="420" y="126" width="439" height="350" rx="24" fill="#c6dad6" stroke="#759b9e" />
    <path d="M454 194H825 M454 407H825" stroke="#90b1b1" strokeWidth="3" strokeDasharray="12 16" />
    <path d="M118 144V192 M178 266H225 M1055 177V225 M961 315H1008" stroke="#526e73" strokeWidth="10" />
  </Room>;
}

export function Strait() {
  return <>
    <rect width="1280" height="720" fill="#d5eff4" stroke="none" />
    <circle cx="1003" cy="131" r="60" fill="#ffdf95" stroke="none" />
    <path d="M0 262L147 179L215 216L332 174L466 268L553 297H0Z M1280 199L1200 191L1112 238L1065 223L947 295H1280Z" fill="#9bb5a1" stroke="#758f87" />
    <path d="M0 290 Q243 315 513 290 T1280 286 V720 H0Z" fill="#82c4d8" stroke="#629eb4" />
    <path d="M46 389q73 -17 143 0t144 0 M824 358q73 -17 143 0t144 0 M359 564q73 -17 143 0t144 0 M780 502q73 -17 143 0t144 0 M85 655q73 -17 143 0t144 0 M932 635q73 -17 143 0t144 0" fill="none" stroke="#d6f2f5" strokeWidth="5" />
    <path d="M0 606 Q74 587 203 627 T365 720 H0Z" fill="#edd7a7" stroke="#8b9277" />
  </>;
}

export function GasStation() {
  return <Room wall="#e5f1f7" floor="#c2c8cc">
    <path d="M0 490H1280V522H0Z" fill="#b8c9a8" stroke="none" />
    <path d="M124 185H1154L1098 133H178Z" fill="#fff4dc" />
    <path d="M124 185H1154V231H124Z" fill="#d96a50" />
    {[245, 636, 1018].map((x) => <path key={x} d={`M${x} 231 h27 v292 h-27Z`} fill="#eee9df" />)}
    <path d="M842 474 L875 423 H952 L991 467 H1089 L1112 488 V523 H824 V493Z" fill="#889dab" stroke="#5e717a" strokeWidth="4" />
    <path d="M884 435H943L964 463H864Z" fill="#cfe3ec" stroke="#5e717a" strokeWidth="3" />
    <circle cx="879" cy="524" r="19" fill="#55636d" stroke="none" /><circle cx="1056" cy="524" r="19" fill="#55636d" stroke="none" />
    <path d="M49 677H1238" stroke="#fff1bb" strokeDasharray="65 32" />
  </Room>;
}

export function Bank() {
  return <Room wall="#faede5" floor="#d4b9ab">
    <path d="M78 92H504V410H78Z" fill="#d8e9f2" />
    <path d="M219 92V410 M363 92V410 M78 231H504" stroke="#aa94a0" />
    <path d="M574 107H1119V305H574Z" fill="#f7f0e7" stroke="#a17784" />
    <path d="M590 164H1102 M590 215H1102 M590 263H1102 M803 122V290" stroke="#b69aa1" strokeWidth="3" />
    <path d="M438 423H1172L1213 448H402Z" fill="#f6b9ab" />
    <path d="M402 448H1213V528H402Z" fill="#a75e6a" />
    <path d="M428 471H1188V505H428Z" fill="#d99a96" stroke="#764d58" strokeWidth="3" />
    <path d="M153 422H285V514H153Z" fill="#8b8090" />
    <circle cx="217" cy="470" r="21" fill="#d6c3c7" />
  </Room>;
}
