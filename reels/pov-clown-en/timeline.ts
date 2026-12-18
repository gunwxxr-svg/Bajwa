export const FPS = 30;
export const OLD_TOTAL = 1320;
export const WORDS: [string, number, number][] = [
  ['friends', 0.8, 1.3], ['innocent', 2.0, 2.5], ['actually', 4.4, 5.0],
  ['best', 9.8, 10.4], ['behind', 12.0, 12.6], ['clown', 14.2, 14.8], ['exposed', 16.5, 17.2],
  ['POV!', 19.0, 19.7], ['link', 21.8, 22.4], ['messages', 26.0, 26.6], ['think', 29.8, 30.5],
  ['Download', 33.4, 34.0], ['group', 36.2, 36.8], ['lucky', 39.8, 40.5], ['truth', 42.6, 43.3],
];
export const CAPS: [number, number][] = [[0, 2], [3, 6], [7, 10], [11, 14]];
export const SHOT_START: Record<string, number> = {hangout: 0, backstab: 180, app: 540, cta: 960};
export const SHOT_REAL: Record<string, number> = {hangout: 0, backstab: 6.0, app: 18.0, cta: 32.0};
export const WORDS_REAL = WORDS;
export const END_REAL = 44.0;
export const VOICE_END = 44.0;
export const WARP: [number, number][] = [[0, 0], [44.0, 44.0]];
export const warp = (t: number) => t;
