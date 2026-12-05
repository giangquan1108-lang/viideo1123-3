import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { checkScenes } from "#scenes/schema";
import { shotTimes, TimelineSchema } from "../src/timing.ts";

const read = (path) => JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
const [scriptFile, sceneFile, outDir, ...selectors] = process.argv.slice(2);
if (!scriptFile || !sceneFile || !outDir || !selectors.length) {
  throw new Error("node scripts/qa-stills.mjs <kich_ban.json> <scenes.json> <out-dir> <shot-id[:frame,frame,...]|catalog> [...] [--timeline=<file>] [--browser-executable=<file>]");
}
const option = (name) => selectors.find((arg) => arg.startsWith(name + "="))?.slice(name.length + 1);
const { errors, warnings, kichBan, scenes } = checkScenes(read(scriptFile), read(sceneFile), { strict: false });
if (errors.length) throw new Error(errors.join("\n"));
for (const warning of warnings) console.warn(warning);
const timelineFile = option("--timeline");
const timeline = timelineFile ? TimelineSchema.parse(read(timelineFile)) : undefined;
const schedule = shotTimes(kichBan, scenes, timeline);
const inputProps = { kichBan, scenes, timeline };
const outputDir = resolve(outDir);
mkdirSync(outputDir, { recursive: true });
const manifest = {};
const catalogs = new Map([
  ["catalog", ["SceneCatalog", "danh-muc.png"]],
  ["catalog-blocks", ["BlockCatalog", "luoi-khoi.png"]],
  ["catalog-props", ["PropLibraryCatalog", "luoi-dao-cu-icon.png"]],
  ["catalog-cast", ["CastLibraryCatalog", "luoi-vai-phu.png"]],
]);
const serveUrl = await bundle({ entryPoint: resolve(import.meta.dirname, "../src/index.ts") });
const puppeteerInstance = await openBrowser("chrome", { browserExecutable: option("--browser-executable"), logLevel: "warn" });
const common = { serveUrl, puppeteerInstance, logLevel: "warn" };
try {
  const composition = await selectComposition({ ...common, id: "SceneVideo", inputProps });
  for (const selector of selectors.filter((arg) => !arg.startsWith("--"))) {
    if (catalogs.has(selector)) {
      const [id, file] = catalogs.get(selector);
      const catalogProps = selector === "catalog-cast" ? { scenes: { cast_presets: scenes.cast_presets } } : {};
      const catalog = await selectComposition({ ...common, id, inputProps: catalogProps });
      await renderStill({ ...common, composition: catalog, inputProps: catalogProps, output: join(outputDir, file), frame: 0 });
      continue;
    }
    const [id, offsets] = selector.split(":");
    if (!/^[a-z0-9_-]+$/i.test(id)) throw new Error(`Id shot không dùng được làm tên ảnh: ${id}`);
    const shot = schedule.shots.find(({ shot }) => shot.id === id);
    if (!shot) throw new Error(`Không tìm thấy shot ${id}.`);
    const localFrames = offsets ? offsets.split(",").map(Number)
      : [0, 1 / 3, 2 / 3, 1].map((fraction) => Math.round(fraction * (shot.dur - 1)));
    if (localFrames.some((offset) => !Number.isInteger(offset) || offset < 0 || offset >= shot.dur)) {
      throw new Error(`Frame ngoài shot ${id} (0–${shot.dur - 1}).`);
    }
    manifest[id] = [];
    for (const [index, offset] of localFrames.entries()) {
      const frame = shot.from + offset;
      const file = `${id}-${index + 1}.png`;
      await renderStill({ ...common, composition, inputProps, output: join(outputDir, file), frame });
      manifest[id].push({ file, frame, offset });
    }
  }
  writeFileSync(join(outputDir, "frames.json"), JSON.stringify(manifest, null, 2) + "\n");
} finally {
  await puppeteerInstance.close({ silent: true });
}

