export const FPS = 30;
export const OLD_TOTAL = 150;
export const WORDS: [string, number, number][] = [
  ['"', 0.1, 1.1], ['"', 1.35, 2.35], ['"', 2.6, 3.6], ['"', 3.85, 4.85],
];
export const CAPS: [number, number][] = [];
export const SHOT_START: Record<string, number> = {ben: 0, bhi: 40, pen: 78, phi: 115};
export const SHOT_REAL: Record<string, number> = {ben: 0, bhi: 1.35, pen: 2.6, phi: 3.85};
export const WORDS_REAL = WORDS;
export const END_REAL = 5.0;
export const VOICE_END = 5.0;
export const WARP: [number, number][] = [[0, 0], [5.0, 5.0]];
export const warp = (t: number) => t;
