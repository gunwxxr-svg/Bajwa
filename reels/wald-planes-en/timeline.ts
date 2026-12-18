// Placeholder timeline (overwritten automatically in CI by engine/tools/timeline.py).
export const FPS = 30;
export const OLD_TOTAL = 1650;
export const WORDS: [string, number, number][] = [
  ['bullet', 2.0, 2.5], ['armor', 5.4, 5.9],
  ['silent.', 8.0, 8.6], ['laughing.', 10.6, 11.2], ['wings', 13.5, 14.0], ['holes.', 17.5, 18.1],
  ['marker', 20.2, 20.8], ['engine', 23.0, 23.6], ['cockpit.', 24.4, 25.0], ['spy?', 29.0, 29.6],
  ['bottom', 36.2, 36.8], ['ocean.', 37.5, 38.2], ['engine', 41.2, 41.8],
  ['weak.', 47.5, 48.2], ['home.', 53.5, 54.5],
];
export const CAPS: [number, number][] = [[0, 1], [2, 5], [6, 9], [10, 12], [13, 14]];
export const SHOT_START: Record<string, number> = {hangar: 0, warroom: 210, chalk: 570, ocean: 960, finale: 1380};
export const SHOT_REAL: Record<string, number> = {hangar: 0, warroom: 7.0, chalk: 19.0, ocean: 32.0, finale: 46.0};
export const WORDS_REAL = WORDS;
export const END_REAL = 55.0;
export const VOICE_END = 55.0;
export const WARP: [number, number][] = [[0, 0], [55.0, 55.0]];
export const warp = (t: number) => t;
