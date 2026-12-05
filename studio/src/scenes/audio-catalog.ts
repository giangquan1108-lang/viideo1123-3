export const PAPERCUT_SFX = [
  "birds", "boing", "bonk", "bubbles", "burn-away", "buzz", "chain-clink", "cheer",
  "chime", "click", "clink", "coin", "cork", "count", "crack", "crackle",
  "crowd-roar", "curtain", "cut", "ding", "door", "drip", "drop", "elevator",
  "end-chime", "fire-flare", "fizz", "foam-bonk", "glint", "gong", "gulp", "hang-up",
  "hit", "jar-rattle", "key", "keys", "monitor-beeps", "moth", "outro", "page-flip",
  "plip", "plug", "plugs", "poof", "pop", "pop3", "pour", "printer",
  "radio", "ring", "rip", "rope-tap", "salt-rustle", "scratch", "scribble", "sizzle",
  "slide", "slosh", "soft-swell", "sparkle", "splash", "squash", "squeak", "stack-topple",
  "stamp", "sticky-flap", "tape-peel", "thud", "tick", "toss", "type", "unplug",
  "unroll", "vhs-blip", "whip-crack", "whip", "whoosh", "x", "zoom",
] as const;

export const LEGACY_SFX = {
  vuot: "whoosh", ting: "ding", "ka-ching": "printer", thich: "thud",
  "tich-tac": "tick", "xi-hoi": "squash", riser: "soft-swell", stinger: "gong",
} as const;

export const SFX = [...PAPERCUT_SFX, ...Object.keys(LEGACY_SFX) as (keyof typeof LEGACY_SFX)[]] as const;
export type SfxKind = (typeof SFX)[number];
export type MusicKind = "to-mo" | "cang-thang";
