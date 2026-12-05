import { writeFileSync } from "node:fs";

export const RATE = 48000;

export function writeWave(path, samples, channels, format = 1) {
  const bytes = format === 3 ? 4 : 2;
  const wav = Buffer.alloc(44 + samples.length * bytes);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(format, 20);
  wav.writeUInt16LE(channels, 22);
  wav.writeUInt32LE(RATE, 24);
  wav.writeUInt32LE(RATE * channels * bytes, 28);
  wav.writeUInt16LE(channels * bytes, 32);
  wav.writeUInt16LE(bytes * 8, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(wav.length - 44, 40);
  if (format === 3) {
    Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength).copy(wav, 44);
  } else {
    for (let i = 0; i < samples.length; i++) {
      wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), 44 + 2 * i);
    }
  }
  writeFileSync(path, wav);
}
