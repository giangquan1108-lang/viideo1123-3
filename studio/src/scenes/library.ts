import { z } from "zod";
import { MARK_POINTS, type Mark } from "#scenes/catalog";

const unit = z.number().min(0).max(1);
const color = z.string().regex(/^#[0-9a-f]{6}$/i);
const name = z.string().trim().min(1).max(80);

export const FRAMES = ["trong-nha", "ngoai-troi", "doi", "duong-pho", "ben-cang", "ban-do", "studio"] as const;
export const BLOCKS = ["tuong", "san", "troi", "doi", "nuoc", "cua-so", "cua-ra-vao", "quay-ban", "ke", "bang",
  "may-tron", "bang-chuyen", "can-cau", "container", "hang-cay", "nha-kho", "ban-do-the-gioi"] as const;

export const SetRecipeSchema = z.object({
  frame: z.enum(FRAMES),
  floor: unit.optional(),
  blocks: z.array(z.object({
    type: z.enum(BLOCKS), x: unit, y: unit,
    width: z.number().positive().max(1), height: z.number().positive().max(1),
    color: color.optional(), accent: color.optional(),
    mode: z.enum(["day", "night"]).optional(), label: name.optional(), cable: z.boolean().optional(),
  }).strict()).max(60),
}).strict();
export type SetRecipe = z.infer<typeof SetRecipeSchema>;
export type Block = SetRecipe["blocks"][number];

export const WardrobeSchema = z.object({
  hat: z.enum(["non-la", "luoi-trai", "bao-ho", "phot"]).optional(),
  hatColor: color.optional(),
  shirt: color.optional(),
  apron: color.optional(),
  vest: color.optional(),
  hair: z.enum(["buoc-cao"]).optional(),
  bag: z.enum(["gui"]).optional(),
  hand: z.enum(["tai-lieu", "hop", "coc"]).optional(),
  label: name.optional(),
}).strict();
export type Wardrobe = z.infer<typeof WardrobeSchema>;

export const SUPPORTS = ["floor", "surface", "air", "float", "graphic"] as const;
export const SupportSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("floor") }).strict(),
  z.object({ kind: z.literal("surface"), y: unit }).strict(),
  z.object({ kind: z.literal("air") }).strict(),
  z.object({ kind: z.literal("float") }).strict(),
  z.object({ kind: z.literal("graphic") }).strict(),
]);

export function stageMark(mark: Mark, recipe?: SetRecipe) {
  const point = MARK_POINTS[mark];
  return recipe ? { x: point.x, y: recipe.floor ?? point.y } : point;
}

export function lookup<T>(record: Record<string, T> | undefined, key: string): T | undefined {
  return record && Object.prototype.hasOwnProperty.call(record, key) ? record[key] : undefined;
}

