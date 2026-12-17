// Placeholder timeline (overwritten automatically in CI by engine/tools/timeline.py).
export const FPS = 30;
export const OLD_TOTAL = 84;
export const WORDS: [string, number, number][] = [
  ['Oh', 0.12, 0.35], ['man,', 0.35, 0.65], ['this', 0.65, 0.9], ['market', 0.9, 1.3],
  ['is', 1.3, 1.5], ['totally', 1.5, 2.0], ['packed!', 2.0, 2.55],
];
export const CAPS: [number, number][] = [[0, 1], [2, 4], [5, 6]];
export const SHOT_START: Record<string, number> = {market: 0};
export const SHOT_REAL: Record<string, number> = {market: 0};
export const WORDS_REAL = WORDS;
export const END_REAL = 2.8;
export const VOICE_END = 2.8;
export const WARP: [number, number][] = [[0, 0], [2.8, 2.8]];
export const warp = (t: number) => t;
