
import { createRequire } from "node:module";
import React from "react";
import { describe, expect, it } from "vitest";
import { POSES } from "#scenes/catalog";
import { ActorSchema } from "#scenes/schema";
import { NhanVat, QUAN_MAT, CUONG_MAT } from "../nhan-vat";
import { Puppet, samplePuppet } from "./index";
import { faceMotion } from "./motion";
import { BODY_QUAN, arms, blendAngles, legs, POSE_ANGLES } from "./skeleton";

const { renderToStaticMarkup } = createRequire(import.meta.url)("react-dom/server") as {
  renderToStaticMarkup: (element: React.ReactElement) => string;
};

const actor = ActorSchema.parse({ id: "q", role: "quan", pos: "trai" });
const shot = { actor, from: { x: 0.22, y: 0.86 }, durationInFrames: 31, fps: 30, frame: 0 };
const draw = (props: React.ComponentProps<typeof Puppet>) =>
  renderToStaticMarkup(React.createElement("svg", null, React.createElement(Puppet, props)));

describe("con rối", () => {
  it("có đủ dáng với khớp tay hữu hạn và nội suy qua cung ngắn", () => {
    expect(Object.keys(POSE_ANGLES)).toEqual([...POSES]);
    for (const pose of POSES) {
      const result = arms(BODY_QUAN, POSE_ANGLES[pose]);
      expect(result.l).toHaveLength(3);
      expect(result.r.flat().every(Number.isFinite)).toBe(true);
      expect(draw({ ...shot, actor: { ...actor, pose } })).toContain("<path");
    }
    expect(blendAngles({ l: [170, 0], r: [0, 0] }, { l: [-170, 0], r: [0, 0] }, 0.5).l[0]).toBe(180);
    const next = { ...actor, pose: "chi" as const };
    expect(samplePuppet({ ...shot, actor: next, previousPose: "dung" }).arms).toEqual(POSE_ANGLES.dung);
    const between = samplePuppet({ ...shot, actor: next, previousPose: "dung", frame: 4 }).arms.r[0];
    expect(between).toBeGreaterThan(POSE_ANGLES.chi.r[0]);
    expect(between).toBeLessThan(POSE_ANGLES.dung.r[0]);
  });

  it("đi đúng đầu cuối, bước gập gối và tự quay về hướng đi", () => {
    const walk = { ...shot, actor: { ...actor, action: "di" as const }, from: { x: 0.8, y: 0.82 }, to: shot.from };
    const start = samplePuppet(walk);
    const middle = samplePuppet({ ...walk, frame: 15 });
    const end = samplePuppet({ ...walk, frame: 30 });
    expect([start.x, middle.x, end.x]).toEqual([0.8, 0.51, expect.closeTo(0.22)]);
    expect(end.y).toBeCloseTo(0.86);
    expect(middle.turn).toBe(-1);
    expect(legs(BODY_QUAN, middle.walkPhase, middle.strideEnvelope)).not.toEqual(legs(BODY_QUAN, null));
    expect(legs(BODY_QUAN, end.walkPhase, end.strideEnvelope)).toEqual(legs(BODY_QUAN, null));
  });

  it("hỗ trợ vào/ra không đích, nhảy, ngã, run và vỗ tay", () => {
    const at = (action: typeof actor.action, frame: number) => samplePuppet({ ...shot, actor: { ...actor, action }, frame });
    expect(at("vao", 0).x).toBeLessThan(0);
    expect(at("vao", 30).x).toBeCloseTo(shot.from.x);
    expect(at("ra", 30).x).toBeLessThan(0);
    expect(at("nhay", 15).lift).toBe(110);
    expect(at("nhay", 30).lift).toBeCloseTo(0);
    expect(at("nga", 30).rotation).toBe(78);
    expect(at("run", 2).shake).not.toBe(0);
    const clap = { ...shot, actor: { ...actor, pose: "vo-tay" as const } };
    expect(samplePuppet(clap).arms).not.toEqual(samplePuppet({ ...clap, frame: 6 }).arms);
  });

  it("giữ các biểu cảm gốc, chớp mắt, nghiêng đầu và nhận cue khi nói", () => {
    for (const [role, faces] of [["quan", QUAN_MAT], ["cuong", CUONG_MAT]] as const) {
      for (const [expression, parts] of Object.entries(faces)) {
        const original = renderToStaticMarkup(React.createElement(NhanVat, { who: role, expression, talkingOpen: false, height: 300 }));
        expect(original).toContain(parts.mat);
        expect(draw({ ...shot, actor: { ...actor, role }, expression })).toContain(parts.mat);
      }
    }
    expect(draw({ ...shot, actor: { ...actor, role: "cuong" } })).toContain("#F1ECFA");
    expect(draw({ ...shot, speaking: true, mouthCue: "F" })).toContain('rx="6" ry="10"');
    expect(draw({ ...shot, speaking: false, mouthCue: "F" })).not.toContain('rx="6" ry="10"');
    expect(faceMotion("q", 0, true).mouth).toBe("beat");
    expect(faceMotion("q", 0.16, true).mouth).toBe("X");
    expect(faceMotion("q", 0.16, true).tilt).not.toBe(0);
    expect(Array.from({ length: 100 }, (_, i) => faceMotion("q", i / 30, false).blink)).toContain(true);
  });

  it("dùng thông tin cast, nhận diện năm vai, và chỉ nhân vật chính nhép miệng", () => {
    const render = (role: string, muscle = 0) => draw({
      ...shot, actor: { ...actor, role, muscle }, speaking: true, mouthCue: "F",
      castMember: { id: role, name: "Nhân vật phụ", desc: "" },
    });
    expect(render("ong-fed")).toContain(">FED<");
    expect(render("ong-do-la", 1)).toContain('stroke-width="19"');
    expect(render("ong-do-la", 0)).not.toContain('stroke-width="19"');
    expect(render("thu-kho")).toContain("#ffca52");
    expect(render("dam-dong").match(/r="65"/g)).toHaveLength(7);
    expect(render("thuong-nhan")).toContain("#cc4249");
    expect(render("thuong-nhan")).not.toContain('rx="6" ry="10"');
    expect(render("thuong-nhan")).toContain("<title>Nhân vật phụ</title>");
  });
});
