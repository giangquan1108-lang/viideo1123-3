import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { openBrowser } from "@remotion/renderer";
import { LEGACY_SFX, PAPERCUT_SFX } from "#scenes/audio-catalog";

const library = new URL("../audio-lib/", import.meta.url);
const read = (file) => readFileSync(new URL(file, library), "utf8");
const beds = {
  "to-mo": "kalimba-story-G-66",
  "cang-thang": "marimba-heist-Dm-112",
};
const silentBed = { bpm: 120, tailSec: 120 };

function pcm(wav, mono) {
  const channels = mono ? 1 : 2;
  const samples = new Float32Array((wav.length - 44) / (4 / channels));
  for (let i = 0; i < samples.length; i++) {
    if (mono) {
      const offset = 44 + i * 4;
      samples[i] = (wav.readInt16LE(offset) + wav.readInt16LE(offset + 2)) / 65536;
    } else samples[i] = wav.readInt16LE(44 + i * 2) / 32768;
  }
  return samples;
}

export async function generateAudio(folder, { kinds, synthesizeMusic, browserExecutable, softwareGl }) {
  mkdirSync(folder, { recursive: true });
  const effects = new Map();
  const music = new Map();
  if (!synthesizeMusic && kinds.length === 0) return { effects, music };
  const browser = await openBrowser("chrome", {
    browserExecutable, logLevel: "error", chromiumOptions: softwareGl ? { gl: "swangle" } : undefined,
  });
  try {
    const page = await browser.newPage({
      context: () => null, logLevel: "error", indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => {},
    });
    const sources = new Map(kinds.map((kind) => {
      const name = LEGACY_SFX[kind] ?? kind;
      if (!PAPERCUT_SFX.includes(name)) throw new Error(`Thiếu SFX papercut: ${kind}`);
      return [name, read(`sfx/${name}.js`)];
    }));
    await page.evaluate((source) => {
      const script = document.createElement("script");
      script.textContent = source;
      document.head.appendChild(script);
    }, [read("engine.js"), ...sources.values()].join("\n"));
    const render = async (score, only, bed) =>
      Buffer.from(await page.evaluate((data, bus, preset) => window.renderScore(data, bus, preset), score, only, bed), "base64");

    const cached = new Map();
    for (const kind of kinds) {
      const name = LEGACY_SFX[kind] ?? kind;
      if (!cached.has(name)) {
        const duration = Number(sources.get(name).split("|")[2]);
        if (!Number.isFinite(duration) || duration <= 0) throw new Error(`SFX thiếu thời lượng: ${name}`);
        // Outro dùng K.pluck trên bus nhạc. silentBed vẫn chặn phần đệm nền.
        const bus = name === "outro" ? "all" : "fx";
        const wav = await render({ dur: duration + 0.18, cues: [{ type: name, t: 0 }] }, bus, silentBed);
        cached.set(name, { wav, samples: pcm(wav, true) });
      }
      const { wav, samples } = cached.get(name);
      writeFileSync(join(folder, kind + ".wav"), wav);
      effects.set(kind, samples);
    }
    if (synthesizeMusic) {
      for (const [kind, name] of Object.entries(beds)) {
        const bed = JSON.parse(read(`beds/${name}.json`));
        const dur = bed.prog.length * 8 * 60 / bed.bpm + (bed.tailSec ?? 1.3);
        const wav = await render({ dur, cues: [] }, "music", bed);
        writeFileSync(join(folder, kind + ".wav"), wav);
        music.set(kind, pcm(wav, false));
      }
    }
    return { effects, music };
  } finally {
    await browser.close({ silent: true });
  }
}
