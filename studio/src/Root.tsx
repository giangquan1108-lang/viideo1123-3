import React from "react";
import { Composition } from "remotion";
import { SceneVideo, type SceneVideoProps } from "./scenes/SceneVideo";
import { SceneCatalog } from "./scenes/SceneCatalog";
import { BlockCatalog, CastLibraryCatalog, PropLibraryCatalog } from "./scenes/LibraryCatalog";
import { checkScenes } from "./scenes/schema";
import { shotTimes } from "./timing";
import sceneFixture from "../fixtures/scenes.json";
import scriptFixture from "../fixtures/kich_ban.json";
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

const fixture = checkScenes(scriptFixture, sceneFixture);
const sceneDefaults: SceneVideoProps = { kichBan: fixture.kichBan!, scenes: fixture.scenes! };

export const Root: React.FC = () => (
  <>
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
  <Composition id="SceneVideo" component={SceneVideo} width={1280} height={720} fps={FPS}
    durationInFrames={300} defaultProps={sceneDefaults}
    calculateMetadata={({ props }) => ({ durationInFrames: shotTimes(props.kichBan, props.scenes, props.timeline).total })} />
  <Composition id="SceneCatalog" component={SceneCatalog} width={1280} height={720} fps={FPS} durationInFrames={1} />
  <Composition id="BlockCatalog" component={BlockCatalog} width={1280} height={720} fps={FPS} durationInFrames={1} />
  <Composition id="PropLibraryCatalog" component={PropLibraryCatalog} width={1280} height={720} fps={FPS} durationInFrames={1} />
  <Composition id="CastLibraryCatalog" component={CastLibraryCatalog} width={1280} height={720} fps={FPS} durationInFrames={1} />
  </>
);
