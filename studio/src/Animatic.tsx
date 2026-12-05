import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/BeVietnamPro";
import { NhanVat, Who } from "./nhan-vat";
import { FPS, GAP_SEC, KichBan, timeLines, Timed } from "./thoi-gian";
import { subtitleCues } from "./scenes/subtitles";

const { fontFamily } = loadFont("normal", { weights: ["400", "700", "800"], subsets: ["vietnamese", "latin"] });
const K = "#1A1A1A";
const DEFAULT_EXPR: Record<Who, string> = { quan: "dẫn chuyện", cuong: "cười khẩy" };

const lastExpression = (timed: Timed[], idx: number, who: Who) => {
  for (let j = idx; j >= 0; j--) if (timed[j].speaker === who) return timed[j].expression;
  return DEFAULT_EXPR[who];
};

const Card: React.FC<{ line: Timed; frame: number }> = ({ line, frame }) => {
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - line.from, fps, config: { damping: 14, stiffness: 160 } });
  if (!line.onscreen && !line.visual) return null;
  return (
    <div style={{
      position: "absolute", left: 400, top: 70, width: 480, transform: `scale(${0.6 + 0.4 * pop})`, opacity: pop,
      display: "flex", flexDirection: "column", gap: 14, alignItems: "center",
    }}>
      {line.onscreen && (
        <div style={{
          background: "#fff", border: `4px solid ${K}`, borderRadius: 22, padding: "18px 26px",
          fontSize: 34, fontWeight: 800, textAlign: "center", lineHeight: 1.25, boxShadow: "6px 6px 0 #1A1A1A",
        }}>{line.onscreen}</div>
      )}
      {line.visual && (
        <div style={{
          border: "3px dashed #9A958A", borderRadius: 16, padding: "12px 18px", color: "#6B675E",
          fontSize: 20, fontStyle: "italic", textAlign: "center", background: "rgba(255,255,255,0.7)",
        }}>🎨 Hình: {line.visual}</div>
      )}
    </div>
  );
};

export const Animatic: React.FC<KichBan> = (kb) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { timed } = timeLines(kb);
  const idx = timed.findIndex((l) => frame >= l.from && frame < l.from + l.dur);
  const line = idx >= 0 ? timed[idx] : null;
  const subtitle = line && subtitleCues(line, { from: line.from, talkEnd: line.from + line.dur })
    .find(({ from, to }) => from <= frame && frame < to);
  const inIntro = frame < (timed[0]?.from ?? 0);
  const inOutro = !line && !inIntro;

  const actor = (who: Who, x: number) => {
    const speaking = line?.speaker === who;
    const local = line ? frame - line.from : 0;
    const talkFrames = line ? line.dur - GAP_SEC * FPS : 0;
    const open = speaking && local < talkFrames && Math.floor(local / 4) % 2 === 0;
    const expr = line ? lastExpression(timed, idx, who) : DEFAULT_EXPR[who];
    const bob = Math.sin(frame / 18 + (who === "quan" ? 0 : 2)) * 3 + (speaking ? Math.abs(Math.sin(frame / 5)) * -5 : 0);
    const scale = speaking ? 1.04 : 1;
    return (
      <div style={{ position: "absolute", left: x - 140, top: 150, transform: `translateY(${bob}px) scale(${scale})`, transformOrigin: "50% 100%" }}>
        <NhanVat who={who} expression={expr} talkingOpen={open} height={420} />
      </div>
    );
  };

  const introT = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  const outroStart = durationInFrames - 3 * FPS;
  const outroT = interpolate(frame, [outroStart, outroStart + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{
      fontFamily, color: K, background: "#FBFAF6",
      backgroundImage: "linear-gradient(#EFECE3 1px, transparent 1px), linear-gradient(90deg, #EFECE3 1px, transparent 1px)",
      backgroundSize: "40px 40px",
    }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 572, height: 6, background: "#E4E0D4" }} />
      {actor("quan", 230)}
      {actor("cuong", 1050)}

      {line && <Card line={line} frame={frame} />}

      {line && (
        <div style={{ position: "absolute", left: 24, top: 20, background: K, color: "#fff", borderRadius: 999, padding: "8px 18px", fontSize: 18, fontWeight: 700 }}>
          {line.scene}
        </div>
      )}

      {line && subtitle && (
        <div style={{ position: "absolute", left: 140, right: 140, bottom: 26, display: "flex", justifyContent: "center" }}>
          <div style={{
            background: "rgba(26,26,26,0.86)", color: "#fff", borderRadius: 14, padding: "10px 20px",
            fontSize: 24, lineHeight: 1.35, textAlign: "center", maxWidth: 1000,
          }}>
            <b style={{ color: line.speaker === "quan" ? "#F2C46B" : "#C7A8F0" }}>{line.speaker === "quan" ? "Quân" : "Cường"}: </b>
            {subtitle.rows.map((row, index) => (
              <React.Fragment key={index}>{index > 0 && <br />}{row}</React.Fragment>
            ))}
          </div>
        </div>
      )}

      {inIntro && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 90, opacity: introT }}>
          <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 2, color: "#7B4BC4" }}>QUÂN DẤM & CƯỜNG TỎY</div>
          <div style={{ marginTop: 14, maxWidth: 600, textAlign: "center", fontSize: 40, fontWeight: 800, lineHeight: 1.2 }}>{kb.title}</div>
        </AbsoluteFill>
      )}

      {inOutro && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 120, opacity: outroT }}>
          <div style={{ fontSize: 44, fontWeight: 800 }}>Cảm ơn đã xem!</div>
          <div style={{ marginTop: 18, background: "#E0483E", color: "#fff", borderRadius: 14, padding: "12px 28px", fontSize: 28, fontWeight: 800 }}>ĐĂNG KÝ KÊNH</div>
        </AbsoluteFill>
      )}

      <div style={{ position: "absolute", right: 18, top: 22, fontSize: 14, color: "#9A958A" }}>BẢN NHÁP HÌNH · CHƯA CÓ ÂM THANH</div>
    </AbsoluteFill>
  );
};
