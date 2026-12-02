import React from "react";
import { Composition } from "remotion";
import { Animatic } from "./Animatic";
import { FPS, KichBan, timeLines } from "./thoi-gian";

// Dữ liệu thật được truyền bằng --props=<kich_ban.json>; đây chỉ là mẫu để mở Studio.
const MAU: KichBan = {
  title: "Video mẫu",
  lines: [
    { i: 1, scene: "Mở đầu", speaker: "quan", expression: "dẫn chuyện", text: "Chào các bạn, mình là Quân dấm.", visual: null, onscreen: null, sources: [] },
    { i: 2, scene: "Mở đầu", speaker: "cuong", expression: "cười khẩy", text: "Còn tôi là Cường tỏy.", visual: "Cường vẫy tay", onscreen: "Xin chào!", sources: [] },
  ],
};

export const Root: React.FC = () => (
  <Composition
    id="Animatic"
    component={Animatic}
    width={1280}
    height={720}
    fps={FPS}
    durationInFrames={300}
    defaultProps={MAU}
    calculateMetadata={({ props }) => ({ durationInFrames: timeLines(props).total })}
  />
);
