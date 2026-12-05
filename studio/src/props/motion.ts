
import { popIn } from "../boil";
import type { Prop } from "#scenes/schema";

export type Point = { x: number; y: number };
export type PropAnimation = ReturnType<typeof samplePropAnimation>;

export const clamp = (n: number, max = 1) => Math.max(0, Math.min(n, max));
export const mix = (from: number, to: number, t: number) => from * (1 - t) + to * t;

export function samplePropAnimation(prop: Prop, progress: number, from: Point, to?: Point) {
  const { animation } = prop;
  const p = clamp(progress);
  const t = animation ? clamp((p - animation.start) / (animation.end - animation.start)) : 0;
  const kind = animation?.kind;
  const moving = kind === "roi" || kind === "bay" || kind === "truot";
  const travel = kind === "roi" ? t ** 2 : t;
  const value = (initial: number, final: number) => mix(animation?.from ?? initial, animation?.to ?? final, t);
  const size = kind === "phong" ? clamp(value(1, 1.35), 8)
    : kind === "xep" ? clamp(value(1, 0.18), 8)
    : kind === "bat-ra" ? Math.max(0, mix(animation?.from ?? 0, animation?.to ?? 1, popIn(t))) : 1;
  const drop = kind === "roi" ? travel * 92 : 0;
  const flight = kind === "bay" ? -Math.sin(Math.PI * t) * 64 : 0;
  return {
    kind, t, value, size, progress: p,
    x: to && (moving || !animation) ? mix(from.x, to.x, moving ? travel : p) : from.x,
    y: to && (moving || !animation) ? mix(from.y, to.y, moving ? travel : p) : from.y,
    dx: kind === "rung" ? Math.sin(t * Math.PI * 22) * Math.sin(Math.PI * t) * clamp(value(9, 9), 100)
      : !to && kind === "bay" ? 105 * t : !to && kind === "truot" ? 120 * t : 0,
    dy: flight + (!to ? drop : 0),
    rotation: kind === "roi" ? mix(animation?.from ?? 0, animation?.to ?? 100, travel)
      : kind === "bay" ? 12 * Math.sin(2 * Math.PI * t) : 0,
  };
}

export function numberParam(prop: Prop, key: string, fallback: number) {
  const value = prop.params?.[key];
  return typeof value === "number" ? value : fallback;
}

export function stringParam(prop: Prop, key: string, fallback = "") {
  const value = prop.params?.[key];
  return typeof value === "string" ? value : fallback;
}

export function labels(prop: Prop, fallback: string[]) {
  const value = prop.params?.nhan;
  return Array.isArray(value) && value.length > 0 && value.every((label) => typeof label === "string")
    ? value : fallback;
}
