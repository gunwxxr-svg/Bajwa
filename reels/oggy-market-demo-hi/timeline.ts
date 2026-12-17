// Placeholder timeline (overwritten automatically in CI by engine/tools/timeline.py).
export const FPS = 30;
export const OLD_TOTAL = 84;
export const WORDS: [string, number, number][] = [
  ['अरे', 0.12, 0.4], ['यार,', 0.4, 0.7], ['आज', 0.7, 1.0], ['बाज़ार', 1.0, 1.4],
  ['में', 1.4, 1.65], ['कितनी', 1.65, 2.05], ['भीड़', 2.05, 2.35], ['है!', 2.35, 2.6],
];
export const CAPS: [number, number][] = [[0, 1], [2, 4], [5, 7]];
export const SHOT_START: Record<string, number> = {market: 0};
export const SHOT_REAL: Record<string, number> = {market: 0};
export const WORDS_REAL = WORDS;
export const END_REAL = 2.8;
export const VOICE_END = 2.8;
export const WARP: [number, number][] = [[0, 0], [2.8, 2.8]];
export const warp = (t: number) => t;
