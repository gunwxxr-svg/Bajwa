// Placeholder timeline (overwritten automatically in CI by engine/tools/timeline.py).
export const FPS = 30;
export const OLD_TOTAL = 1680;
export const WORDS: [string, number, number][] = [
  ['गोलियों', 1.2, 1.8], ['कवच', 5.2, 5.8],
  ['सन्नाटा', 8.0, 8.6], ['हँस', 10.6, 11.2], ['पंख', 13.5, 14.0], ['छेदों', 17.5, 18.1],
  ['मार्कर', 20.2, 20.8], ['इंजन', 23.4, 24.0], ['कवच', 26.2, 26.8], ['जासूस', 29.0, 29.6],
  ['समंदर', 36.2, 36.8], ['गहराई', 37.5, 38.2], ['इंजन', 41.2, 41.8],
  ['कमज़ोर', 48.0, 48.8], ['लौट', 54.0, 55.0],
];
export const CAPS: [number, number][] = [[0, 1], [2, 5], [6, 9], [10, 12], [13, 14]];
export const SHOT_START: Record<string, number> = {hangar: 0, warroom: 210, chalk: 570, ocean: 960, finale: 1380};
export const SHOT_REAL: Record<string, number> = {hangar: 0, warroom: 7.0, chalk: 19.0, ocean: 32.0, finale: 46.0};
export const WORDS_REAL = WORDS;
export const END_REAL = 56.0;
export const VOICE_END = 56.0;
export const WARP: [number, number][] = [[0, 0], [56.0, 56.0]];
export const warp = (t: number) => t;
