// Hai nhân vật vẽ bằng SVG, khung gốc 400x600 giống component "Dáng chuẩn" trong Figma.
import React from "react";

export const K = "#1A1A1A";
export const ln = (d: string, w = 6, c = K) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
export const dot = (x: number, y: number, r = 5.5, c = K) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const arch = (x1: number, y1: number, cx: number, cy: number, x2: number, y2: number, t: number) =>
  `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2} Q${cx} ${cy + t} ${x1} ${y1} Z" fill="${K}" stroke="${K}" stroke-width="2.5"/>`;

export type Face = { mat: string; mieng: string; noi: string };

// ---------- Quân dấm ----------
export const QUAN_HEAD_OFFSET = 24;
export const QUAN_NECK_Y = 210 + QUAN_HEAD_OFFSET;
export const QUAN_BOW = `<g transform="translate(0 24)"><path d="M196 222 L169 209 Q162 222 169 235 Z" fill="#E8A33D" stroke="#1A1A1A" stroke-width="3.5" stroke-linejoin="round"/><path d="M204 222 L231 209 Q238 222 231 235 Z" fill="#E8A33D" stroke="#1A1A1A" stroke-width="3.5" stroke-linejoin="round"/><rect x="193.5" y="214.5" width="13" height="15" rx="3.5" fill="#E8A33D" stroke="#1A1A1A" stroke-width="3.5"/></g>`;
const QUAN_THAN =
  ln("M200 400 L166 548 L140 552") + ln("M200 400 L234 548 L260 552") + ln(`M200 ${QUAN_NECK_Y} L200 400`) +
  `${QUAN_BOW}` +
  ln("M200 272 L160 334 L146 396") + dot(146, 400, 7) +
  ln("M200 272 L262 256 L302 206") + dot(305, 201, 8);
export const QUAN_DAU =
  `<circle cx="200" cy="140" r="70" fill="#fff" stroke="${K}" stroke-width="6"/>` +
  `<path d="M131 132 Q128 66 200 66 Q270 66 269 128 Q250 100 212 96 Q222 108 214 116 Q190 96 150 108 Q138 116 131 132 Z" fill="${K}" stroke="${K}" stroke-width="4"/>` +
  `<circle cx="174" cy="146" r="17" fill="#fff" stroke="${K}" stroke-width="4"/><circle cx="226" cy="146" r="17" fill="#fff" stroke="${K}" stroke-width="4"/>` +
  ln("M191 146 Q200 140 209 146", 4) + ln("M157 143 L133 137", 4) + ln("M243 143 L267 137", 4);
const QUAN_NOI = `<ellipse cx="200" cy="184" rx="11" ry="8" fill="${K}"/>`;
export const QUAN_MAT: Record<string, Face> = {
  "dẫn chuyện": { mat: ln("M160 121 Q174 115 188 120", 5) + ln("M212 120 Q226 115 240 121", 5) + dot(174, 148) + dot(226, 148), mieng: ln("M182 180 Q200 194 218 180", 5), noi: QUAN_NOI },
  "vui": { mat: ln("M160 118 Q174 111 188 117", 5) + ln("M212 117 Q226 111 240 118", 5) + ln("M166 151 Q174 141 182 151", 4) + ln("M218 151 Q226 141 234 151", 4), mieng: `<path d="M178 176 Q200 206 222 176 Z" fill="${K}" stroke="${K}" stroke-width="4"/>`, noi: `<path d="M180 177 Q200 202 220 177 Z" fill="${K}" stroke="${K}" stroke-width="4"/>` },
  "ngạc nhiên": { mat: ln("M160 113 Q174 104 188 112", 5) + ln("M212 112 Q226 104 240 113", 5) + dot(174, 147, 7) + dot(226, 147, 7), mieng: `<ellipse cx="200" cy="188" rx="9" ry="12" fill="${K}"/>`, noi: `<ellipse cx="200" cy="188" rx="10" ry="14" fill="${K}"/>` },
  "nghiêm túc": { mat: ln("M160 119 L188 125", 5) + ln("M212 125 L240 119", 5) + dot(174, 149) + dot(226, 149), mieng: ln("M186 186 L214 186", 5), noi: `<ellipse cx="200" cy="186" rx="10" ry="6" fill="${K}"/>` },
};

// ---------- Cường tỏy ----------
const GREEN = "#7CC04B", GREEN_D = "#5E9E3A", PURPLE = "#7B4BC4", PINK = "#F28B9A";
const CUONG_THAN =
  ln("M200 400 L176 548 L150 552") + ln("M200 400 L240 546 L266 548") + ln("M200 232 L200 400") +
  ln("M200 260 L150 318 L194 372") + ln("M200 260 L254 300 L284 262") +
  ln("M284 262 L297 243", 9) + `<circle cx="312" cy="222" r="26" fill="#F1ECFA" stroke="${K}" stroke-width="6"/>` + ln("M298 214 Q302 204 312 201", 3, "#B9A6DE");
export const CUONG_DAU =
  `<path d="M191 72 C176 92 128 100 128 152 C128 196 160 215 200 215 C240 215 272 196 272 152 C272 100 224 92 209 72 Z" fill="#fff" stroke="${K}" stroke-width="6"/>` +
  ln("M193 78 Q166 98 159 126", 2.5, "#D7A6C4") + ln("M197 80 Q184 98 182 112", 2.5, "#D7A6C4") +
  ln("M203 80 Q216 98 218 112", 2.5, "#D7A6C4") + ln("M207 78 Q234 98 241 126", 2.5, "#D7A6C4") +
  `<path d="M190 78 Q193 60 192 44 L208 44 Q207 60 210 78 Q200 82 190 78 Z" fill="#EAD9B5" stroke="${K}" stroke-width="5"/>` +
  ln("M197 48 L197 75", 1.5, "#C9A878") + ln("M203 48 L203 75", 1.5, "#C9A878") +
  `<ellipse cx="200" cy="44" rx="8" ry="3" fill="#C9A878" stroke="${K}" stroke-width="3"/>` +
  `<path d="M199 44 Q192 24 166 17 Q187 30 194 45 Z" fill="${GREEN}" stroke="${GREEN_D}" stroke-width="3"/>`;
export const CUONG_KHAN =
  `<path d="M172 214 Q200 228 228 214 L230 230 Q200 246 170 230 Z" fill="${PURPLE}" stroke="${K}" stroke-width="3"/>` +
  `<path d="M212 236 L226 290 L210 294 L203 240 Z" fill="${PURPLE}" stroke="${K}" stroke-width="3"/>`;
const CUONG_NOI = `<path d="M182 180 Q204 178 222 176 Q220 198 200 199 Q184 198 182 180 Z" fill="${K}"/>`;
const qmark = (x: number, y: number) => ln(`M${x} ${y + 8} Q${x} ${y} ${x + 8} ${y} Q${x + 16} ${y} ${x + 16} ${y + 8} Q${x + 16} ${y + 14} ${x + 8} ${y + 17} L${x + 8} ${y + 22}`, 4.5) + dot(x + 8, y + 30, 3);
const CUOI_LON_MIENG =
  `<path d="M160 148 Q200 170 242 146 Q240 208 202 210 Q164 209 160 148 Z" fill="#A3121A" stroke="${K}" stroke-width="4"/>` +
  `<path d="M183 183 Q201 176 220 183 Q222 200 201 202 Q181 200 183 183 Z" fill="#4A0609"/>` +
  `<path d="M198 178 Q197 189 201 191 Q205 189 204 178 Z" fill="#D11A22"/>` +
  `<path d="M179 202 Q190 191 201 196 Q212 190 225 200 Q214 209 202 209 Q188 209 179 202 Z" fill="#F4A3B0"/>` +
  `<path d="M163 150 Q200 172 239 148 L237 162 Q200 188 166 164 Z" fill="#fff" stroke="${K}" stroke-width="2.5"/>` +
  ln("M150 141 Q152 150 161 150", 3.5) + ln("M250 139 Q248 148 241 148", 3.5);
export const CUONG_MAT: Record<string, Face> = {
  "cười khẩy": {
    mat: ln("M162 130 L190 133", 5) + ln("M210 118 Q226 106 242 116", 5) + dot(176, 151) + dot(224, 151) + ln("M163 145 Q176 140 189 145", 4) + ln("M211 145 Q224 140 237 145", 4),
    mieng: ln("M180 186 Q204 192 224 174", 5), noi: CUONG_NOI,
  },
  "cười lớn": {
    mat: arch(161, 114, 175, 94, 190, 110, 9) + arch(239, 114, 225, 94, 210, 110, 9) + arch(160, 131, 172, 113, 189, 132, 9) + arch(240, 131, 228, 113, 211, 132, 9),
    mieng: CUOI_LON_MIENG, noi: CUOI_LON_MIENG,
  },
  "nghi ngờ": {
    mat: ln("M162 129 Q176 123 190 127", 5) + ln("M210 127 Q224 123 238 129", 5) + dot(178, 151) + dot(222, 151) + ln("M164 146 L191 145", 5) + ln("M209 145 L236 146", 5) + ln("M169 157 Q178 160 188 156", 3) + ln("M212 156 Q222 160 231 157", 3) + qmark(236, 22) + qmark(256, 16) + qmark(276, 22),
    mieng: ln("M170 180 Q200 200 230 180", 5) + ln("M167 176 L172 183", 4) + ln("M233 176 L228 183", 4), noi: CUONG_NOI,
  },
  "bực bội": {
    mat: ln("M158 120 L192 137", 7) + ln("M208 137 L242 120", 7) +
      `<path d="M167 146 L190 151 Q189 161 179 161 Q169 160 167 146 Z" fill="${K}"/><path d="M233 146 L210 151 Q211 161 221 161 Q231 160 233 146 Z" fill="${K}"/>` +
      ln("M231 97 Q237 103 243 97", 3.5, "#E0483E") + ln("M231 113 Q237 107 243 113", 3.5, "#E0483E") + ln("M229 99 Q235 105 229 111", 3.5, "#E0483E") + ln("M245 99 Q239 105 245 111", 3.5, "#E0483E"),
    mieng: `<path d="M191 191 L191 203 Q195.5 205.5 200 203 L200 189.5 Z" fill="#fff" stroke="${K}" stroke-width="3"/><path d="M200 189.5 L200 203 Q204.5 205.5 209 203 L209 191 Z" fill="#fff" stroke="${K}" stroke-width="3"/>` + ln("M184 193 Q200 186 216 193", 5),
    noi: CUONG_NOI.replace(K, K) + `<path d="M193 181 L193 189 L207 189 L207 181 Z" fill="#fff"/>`,
  },
};
void PINK;

export type Who = "quan" | "cuong";

export const NhanVat: React.FC<{ who: Who; expression: string; talkingOpen: boolean; height: number }> = ({ who, expression, talkingOpen, height }) => {
  const isQ = who === "quan";
  const faces = isQ ? QUAN_MAT : CUONG_MAT;
  const face = faces[expression] ?? Object.values(faces)[0];
  const inner = isQ
    ? QUAN_THAN + `<g transform="translate(0 ${QUAN_HEAD_OFFSET})">${QUAN_DAU + face.mat + (talkingOpen ? face.noi : face.mieng)}</g>`
    : CUONG_THAN + CUONG_DAU + CUONG_KHAN + face.mat + (talkingOpen ? face.noi : face.mieng);
  return (
    <svg viewBox="0 0 400 600" width={(height * 400) / 600} height={height} style={{ overflow: "visible" }}
      strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: inner }} />
  );
};
