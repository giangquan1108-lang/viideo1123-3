import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, extname, join, resolve } from "node:path";
import { checkScenes } from "#scenes/schema";
import { TimelineSchema, shotTimes } from "../src/timing.ts";

import { musicChanges, soundCues } from "#scenes/audio-cues";
import { generateAudio } from "./papercut-audio.mjs";
import { loadVoice, mixAudio, muxAudio } from "./mix-audio.mjs";

const require = createRequire(import.meta.url);
function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
  } catch (error) {
    throw new Error(`Không đọc được ${path}: ${error.message}`);
  }
}

function frameInterval(options, total) {
  const ranges = options.filter((option) => option.startsWith("--frames="));
  if (!ranges.length) return { first: 0, last: total - 1 };
  const match = /^--frames=(\d+)(?:-(\d+))?$/.exec(ranges[0]);
  const first = Number(match?.[1]);
  const last = Number(match?.[2] ?? match?.[1]);
  if (ranges.length !== 1 || !match || first > last || last >= total) {
    throw new Error("--frames= phải chỉ đến một frame hoặc khoảng frame hợp lệ.");
  }
  return { first, last };
}

async function main() {
  const started = performance.now();
  const [scriptPath, scenePath, outputPath, ...args] = process.argv.slice(2);
  if (!scriptPath || !scenePath || !outputPath || outputPath.startsWith("--") || extname(outputPath).toLowerCase() !== ".mp4") {
    throw new Error("Cách dùng: npm run render:scenes -- <kich_ban.json> <scenes.json> <out.mp4> [--nhac <file>] [--timeline=<timeline.json>] [--frames=0-59]");
  }
  const timelinePaths = args.filter((arg) => arg.startsWith("--timeline="));
  if (timelinePaths.length > 1) throw new Error("Chỉ truyền một --timeline.");
  let musicFile;
  const musicAt = args.findIndex((arg) => arg === "--nhac" || arg.startsWith("--nhac="));
  if (musicAt >= 0) {
    const separate = args[musicAt] === "--nhac";
    const value = separate ? args[musicAt + 1] : args[musicAt].slice("--nhac=".length);
    if (!value || value.startsWith("--")) throw new Error("--nhac cần đường dẫn file âm thanh.");
    musicFile = resolve(value);
    args.splice(musicAt, separate ? 2 : 1);
  }
  const options = args.filter((arg) => !arg.startsWith("--timeline="));
  const softwareGl = options.includes("--gl=swangle");
  if (options.some((arg) => arg !== "--gl=swangle" && !/^--(?:frames|concurrency|browser-executable|log)=.+$/.test(arg))) {
    throw new Error("Tùy chọn được hỗ trợ: --nhac (một file), --timeline=, --frames=, --concurrency=, --browser-executable=, --log=, --gl=swangle.");
  }

  const { errors, warnings, kichBan, scenes } = checkScenes(readJson(scriptPath), readJson(scenePath), { strict: false });
  if (errors.length) throw new Error(errors.join("\n"));
  for (const warning of warnings) console.warn(warning);
  for (const asset of scenes.thieu_tai_nguyen ?? []) {
    const ids = scenes.shots.filter((shot) => shot.line === asset.dong).map((shot) => shot.id);
    console.warn(`Tài nguyên tạm ở ${ids.join(", ")}: ${asset.ten}`);
  }
  const timelinePath = timelinePaths[0]?.slice("--timeline=".length);
  if (timelinePaths.length && !timelinePath) throw new Error("--timeline= cần đường dẫn tới timeline.json.");
  const timeline = timelinePath ? TimelineSchema.parse(readJson(timelinePath)) : undefined;
  const { total, lines, shots } = shotTimes(kichBan, scenes, timeline);
  const { first, last } = frameInterval(options, total);
  const cues = soundCues(shots, kichBan);
  const changes = musicChanges(kichBan, lines);
  console.log(`${scenes.shots.length} shot / ${kichBan.lines.length} dòng / ${total} frame`);

  const output = resolve(outputPath);
  mkdirSync(dirname(output), { recursive: true });
  const temp = mkdtempSync(join(dirname(output), ".scene-render-"));
  try {
    const props = join(temp, "props.json");
    const video = join(temp, "video.mp4");
    const final = join(temp, "final.mp4");
    const voice = timeline?.audio ? loadVoice(timelinePath, timeline, temp) : undefined;
    const sources = await generateAudio(join(temp, "am-thanh"), {
      kinds: [...new Set(cues.map(({ kind }) => kind))],
      synthesizeMusic: !musicFile,
      browserExecutable: options.find((option) => option.startsWith("--browser-executable="))?.slice("--browser-executable=".length),
      softwareGl,
    });
    const { audio, musicLevels, speechLevels } = mixAudio({
      temp, first, last, total, cues, changes, musicFile, voice, ...sources,
    });
    writeFileSync(props, JSON.stringify({ kichBan, scenes, timeline }));
    const cli = join(dirname(require.resolve("@remotion/cli/package.json")), "remotion-cli.js");
    const result = spawnSync(process.execPath, [
      cli, "render", "src/index.ts", "SceneVideo", video, `--props=${props}`, "--codec=h264", "--muted", ...options,
    ], { stdio: "inherit" });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`Remotion kết thúc với mã ${result.status ?? "không xác định"}.`);
    muxAudio(video, audio, final);
    renameSync(final, output);
    const counts = Object.fromEntries([...new Set(cues.map(({ kind }) => kind))].sort()
      .map((kind) => [kind, cues.filter((cue) => cue.kind === kind).length]));
    writeFileSync(output.replace(/\.mp4$/i, ".cues.json"), JSON.stringify({
      fps: scenes.fps, first, last, scope: "full-timeline", cues, counts,
      music: musicFile ? { file: musicFile, ...musicLevels } : changes,
      speech: speechLevels,
    }, null, 2) + "\n");
    console.log(`Tổng thời gian (tạo/trộn âm thanh, render và mux): ${((performance.now() - started) / 1000).toFixed(2)} giây.`);
  } finally {
    try {
      rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch (error) {
      console.warn(`Không dọn được thư mục tạm ${temp}: ${error.message}`);
    }
  }
}

try {
  await main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

