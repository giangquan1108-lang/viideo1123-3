// Khuôn scenes.json v2 (nguồn sự thật dùng chung cho studio và lệnh kiểm tra).
// Mô tả cho người viết: .claude/skills/san-xuat-video/references/cau-truc-du-lieu.md
import { z, type ZodError } from "zod";
import { ACTIONS, ANIMATIONS, CAMERAS, FACINGS, LEAD_ROLES, MARKS, POSES, PROP_TYPES, SET_IDS, TRANSITIONS } from "#scenes/catalog";

import { SFX } from "#scenes/audio-catalog";
import { lookup, SetRecipeSchema, stageMark, SupportSchema, WardrobeSchema } from "#scenes/library";

const Id = z.string().regex(/\S/, "không được rỗng");
const Unit = z.number().finite().min(0, "phải trong 0..1").max(1, "phải trong 0..1");

export const PointSchema = z.object({ x: Unit, y: Unit }).strict();
export const PosSchema = z.union([z.enum(MARKS), PointSchema]);
export type Pos = z.infer<typeof PosSchema>;

export const AnimationSchema = z
  .object({
    kind: z.enum(ANIMATIONS),
    from: z.number().finite().optional(),
    to: z.number().finite().optional(),
    start: Unit.default(0),
    end: Unit.default(1),
  })
  .strict()
  .refine((a) => a.start < a.end, { message: "start phải nhỏ hơn end", path: ["start"] });
export type Animation = z.infer<typeof AnimationSchema>;

export const ActorSchema = z
  .object({
    id: Id,
    role: Id,
    pos: PosSchema,
    to: PosSchema.optional(),
    pose: z.enum(POSES).optional(),
    facing: z.enum(FACINGS).optional(),
    action: z.enum(ACTIONS).optional(),
    scale: z.number().finite().positive().default(1),
    muscle: Unit.optional(),
  })
  .strict();
export type Actor = z.infer<typeof ActorSchema>;

type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };
const JsonValueSchema: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([z.null(), z.boolean(), z.number().finite(), z.string(), z.array(JsonValueSchema), z.record(JsonValueSchema)]),
);

export const PropSchema = z
  .object({
    id: Id,
    type: Id,
    pos: PosSchema,
    to: PosSchema.optional(),
    scale: z.number().finite().positive().default(1),
    text: z.string().optional(),
    params: z.record(JsonValueSchema).optional(),
    animation: AnimationSchema.optional(),
    support: SupportSchema.optional(),
    fallback: z.string().trim().min(1).max(80).optional(),
    hold: z.object({
      actor: Id,
      hand: z.enum(["l", "r"]).default("r"),
      target: PointSchema.optional(),
    }).strict().optional(),
  })
  .strict();
export type Prop = z.infer<typeof PropSchema>;

const StageFields = {
  set: Id,
  layout: SetRecipeSchema.optional(),
  actors: z.array(ActorSchema),
  props: z.array(PropSchema),
};
export const StageSchema = z.object(StageFields).strict();
export type Stage = z.infer<typeof StageSchema>;

export const ShotSchema = z
  .object({
    id: Id,
    line: z.number().int().positive(),
    weight: z.number().finite().positive().default(1),
    ...StageFields,
    camera: z.enum(CAMERAS).default("toan"),
    camera_params: z.object({
      strength: Unit.optional(),
      delay_frames: z.number().int().min(0).max(90).optional(),
      direction: z.enum(["left", "right"]).optional(),
      label: Id.max(48).optional(),
      freeze_at: Unit.optional(),
      hold_frames: z.number().int().min(1).max(120).optional(),
    }).strict().optional(),
    focus: z.union([Id, PointSchema]).optional(),
    transition: z.enum(TRANSITIONS).default("cat"),
    transition_params: z.object({
      frames: z.number().int().min(2).max(30).optional(),
      direction: z.enum(["left", "right"]).optional(),
      accent: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
      label: Id.max(20).optional(),
    }).strict().optional(),
    title_card: Id.optional(),
    split: StageSchema.optional(),
    sfx: z.object({
      mode: z.enum(["add", "replace"]).default("add"),
      cues: z.array(z.object({ kind: z.enum(SFX), start: Unit.default(0) }).strict()),
    }).strict().optional(),
  })
  .strict();
export type Shot = z.infer<typeof ShotSchema>;

export const MissingAssetSchema = z
  .object({ loai: Id, ten: Id, mo_ta: Id, dong: z.number().int().positive() })
  .strict();

export const ScenesSchema = z
  .object({
    version: z.literal(2),
    id: Id,
    fps: z.literal(30),
    shots: z.array(ShotSchema).min(1, "cần ít nhất một shot"),
    set_presets: z.record(SetRecipeSchema).optional(),
    cast_presets: z.record(WardrobeSchema).optional(),
    thieu_tai_nguyen: z.array(MissingAssetSchema).optional(),
    subtitle_keywords: z.array(Id.max(80)).max(100).optional(),
  })
  .strict();
export type Scenes = z.infer<typeof ScenesSchema>;

// ---- kich_ban.json v2 (chỉ phần studio cần) ----
export const KichBanLineSchema = z
  .object({
    i: z.number().int().positive(),
    scene: z.string(),
    title_card: z.string().nullable().optional(),
    set: z.string().nullable().optional(),
    speaker: z.enum(LEAD_ROLES),
    expression: z.string(),
    text: z.string(),
    sub: z.string().nullable().optional(),
    visual: z.string().nullable().optional(),
    onscreen: z.string().nullable().optional(),
    camera: z.string().nullable().optional(),
    sources: z.array(z.string()).optional(),
  })
  .passthrough();
export const KichBanSchema = z
  .object({
    title: z.string(),
    cast: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string() }).passthrough()).default([]),
    sets: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string() }).passthrough()).default([]),
    lines: z.array(KichBanLineSchema).min(1),
  })
  .passthrough();
export type KichBan = z.infer<typeof KichBanSchema>;
export type KichBanLine = z.infer<typeof KichBanLineSchema>;

// ---- Tham chiếu giữa hai file ----
export type CheckResult = { errors: string[]; warnings: string[]; scenes?: Scenes; kichBan?: KichBan };

function formatIssues(file: string, error: ZodError, input: unknown): string[] {
  return error.issues.map(({ path, message }) => {
    const [field, index, ...rest] = path;
    if (field === "shots" && typeof index === "number") {
      const shot = (input as { shots?: { id?: unknown }[] })?.shots?.[index];
      const id = typeof shot?.id === "string" ? ` "${shot.id}"` : "";
      return `${file}: shots[${index}]${id} › ${rest.join(".") || "(shot)"}: ${message}`;
    }
    return `${file}: ${path.join(".") || "(root)"}: ${message}`;
  });
}

export function checkScenes(kbRaw: unknown, scRaw: unknown, opts: { strict?: boolean } = {}): CheckResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const script = KichBanSchema.safeParse(kbRaw);
  const scenes = ScenesSchema.safeParse(scRaw);
  if (!script.success) errors.push(...formatIssues("kich_ban.json", script.error, kbRaw));
  if (!scenes.success) errors.push(...formatIssues("scenes.json", scenes.error, scRaw));
  if (!script.success || !scenes.success) return { errors, warnings };

  const kb = script.data;
  const sc = scenes.data;
  const lineIndex = new Map<number, number>();
  kb.lines.forEach(({ i }, index) => {
    if (lineIndex.has(i)) errors.push(`kich_ban.json: lines.${index}.i: dòng ${i} bị trùng`);
    lineIndex.set(i, index);
  });
  const roles = new Set<string>([...LEAD_ROLES, ...kb.cast.map((actor) => actor.id)]);
  const scriptSets = new Set(kb.sets.map((set) => set.id));
  const registeredSets = new Set<string>(SET_IDS);

  for (const id of Object.keys(sc.set_presets ?? {})) {
    if (!scriptSets.has(id) || registeredSets.has(id)) errors.push(`set_presets.${id}: cần id bối cảnh mới đã khai báo trong kịch bản`);
  }
  for (const id of Object.keys(sc.cast_presets ?? {})) {
    if (!roles.has(id) || LEAD_ROLES.some((lead) => lead === id)) errors.push(`cast_presets.${id}: cần id vai phụ đã khai báo trong kịch bản`);
  }

  function checkStage(stage: Stage, at: string) {
    const recipe = stage.layout ?? lookup(sc.set_presets, stage.set);
    if (!scriptSets.has(stage.set)) errors.push(`${at}.set: "${stage.set}" chưa khai báo trong kịch bản`);
    if (!recipe && !registeredSets.has(stage.set)) errors.push(`${at}.set: "${stage.set}" chưa có trong danh mục`);
    if (stage.layout && registeredSets.has(stage.set)) errors.push(`${at}.layout: giữ artwork của preset vàng`);
    const ids = new Set<string>();
    function register(id: string, path: string) {
      if (ids.has(id)) errors.push(`${path}.id: "${id}" bị trùng trong cùng khung`);
      ids.add(id);
    }
    stage.actors.forEach((actor, index) => {
      const path = `${at}.actors.${index}`;
      register(actor.id, path);
      if (!roles.has(actor.role)) errors.push(`${path}.role: "${actor.role}" chưa khai báo trong cast`);
      if (actor.pose === "cam-kinh-lup" && actor.role !== "cuong") {
        errors.push(`${path}.pose: cam-kinh-lup là dáng của Cường`);
      }
    });
    const occupied = new Set<string>();
    stage.props.forEach((prop, index) => {
      const path = `${at}.props.${index}`;
      register(prop.id, path);
      if (prop.hold) {
        const { actor, hand } = prop.hold;
        const holder = stage.actors.find((entry) => entry.id === actor);
        if (!holder || holder.role === "dam-dong") errors.push(`${path}.hold.actor: chọn một diễn viên trong cùng khung`);
        const slot = JSON.stringify([actor, hand]);
        if (occupied.has(slot)) errors.push(`${path}.hold.hand: một tay chỉ cầm một đạo cụ`);
        occupied.add(slot);
      }
      if (!lookup(PROP_TYPES, prop.type)) {
        const issues = opts.strict === false || prop.fallback !== undefined ? warnings : errors;
        issues.push(`${path}.type: đạo cụ "${prop.id}" loại "${prop.type}" chưa có trong danh mục; dùng nhãn "${prop.fallback ?? prop.type}"`);
      }
      if (!prop.hold && recipe && !prop.support) {
        errors.push(`${path}.support: khai báo mặt đỡ, trạng thái bay/nổi hoặc lớp đồ họa`);
      }
      if (prop.support?.kind === "floor" || prop.support?.kind === "surface") {
        const expected = prop.support.kind === "floor" ? stageMark("giua", recipe).y : prop.support.y;
        const detached = [prop.pos, prop.to].some((pos) => pos !== undefined &&
          Math.abs((typeof pos === "string" ? stageMark(pos, recipe).y : pos.y) - expected) > 0.002);
        if (detached || prop.animation?.kind === "bay" || prop.animation?.kind === "roi") {
          errors.push(`${path}.support: tọa độ và chuyển động phải bám mặt đỡ`);
        }
      }
    });
    return ids;
  }

  const shotIds = new Set<string>();
  const covered = new Set<number>();
  let previousIndex = -1;
  for (const shot of sc.shots) {
    const at = `shot "${shot.id}" (dòng ${shot.line})`;
    if (shotIds.has(shot.id)) errors.push(`${at}.id: id shot bị trùng`);
    shotIds.add(shot.id);
    const index = lineIndex.get(shot.line);
    if (index === undefined) {
      errors.push(`${at}.line: dòng không có trong kịch bản`);
    } else {
      if (index < previousIndex) errors.push(`${at}.line: các shot phải liền nhau và theo thứ tự dòng của kịch bản`);
      if (shot.title_card !== undefined) {
        if (covered.has(shot.line)) errors.push(`${at}.title_card: chỉ đặt ở shot đầu của dòng`);
        if (shot.title_card !== kb.lines[index].title_card) errors.push(`${at}.title_card: phải trùng nguyên văn thẻ trong kịch bản`);
      }
      covered.add(shot.line);
      previousIndex = index;
    }

    const mainIds = checkStage(shot, at);
    if (shot.split) checkStage(shot.split, `${at}.split`);
    if (typeof shot.focus === "string" && !mainIds.has(shot.focus)) {
      errors.push(`${at}.focus: "${shot.focus}" phải là id diễn viên hoặc đạo cụ ở khung chính`);
    }
  }
  for (const { i } of kb.lines) {
    if (!covered.has(i)) errors.push(`shots: chưa có shot cho dòng ${i}`);
  }
  sc.thieu_tai_nguyen?.forEach((asset, index) => {
    if (!lineIndex.has(asset.dong)) errors.push(`thieu_tai_nguyen.${index}.dong: dòng ${asset.dong} không có trong kịch bản`);
  });
  return { errors, warnings, scenes: sc, kichBan: kb };
}
