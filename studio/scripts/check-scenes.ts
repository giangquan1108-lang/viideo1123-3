import { readFileSync } from "node:fs";
import { checkScenes } from "#scenes/schema";

const files = process.argv.slice(2);
if (files.length !== 2) {
  console.error("Cách dùng: npm run check:scenes -- <kich_ban.json> <scenes.json>");
  process.exit(2);
}
function readJson(path: string): unknown {
  try {
    return JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
  } catch (error) {
    console.error(`Không đọc được ${path}: ${(error as Error).message}`);
    process.exit(2);
  }
}
const result = checkScenes(readJson(files[0]), readJson(files[1]));
for (const error of result.errors) console.error(error);
for (const warning of result.warnings) console.warn(warning);
if (result.errors.length) {
  console.error(`${result.errors.length} lỗi`);
  process.exitCode = 1;
} else {
  console.log(`Hợp lệ: ${result.scenes!.shots.length} shot / ${result.kichBan!.lines.length} dòng`);
}
