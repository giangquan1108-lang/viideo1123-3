export const SFX = ["vuot", "pop", "ting", "ka-ching", "thich", "tich-tac", "xi-hoi", "boing", "riser", "stinger"] as const;
export type SfxKind = (typeof SFX)[number];
export type MusicKind = "to-mo" | "cang-thang";