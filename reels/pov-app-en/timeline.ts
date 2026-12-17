// Placeholder timeline (overwritten automatically in CI by engine/tools/timeline.py).
export const FPS = 30;
export const OLD_TOTAL = 1080;
export const WORDS: [string, number, number][] = [
  ['Hey,', 0.2, 0.5], ['friends', 1.4, 1.8], ['face,', 2.6, 3.0], ['behind', 4.5, 5.0], ['back?', 5.8, 6.4],
  ['secret', 8.5, 9.0], ['best!', 12.2, 12.7], ['much!', 15.0, 15.5], ['score', 18.0, 18.6],
  ['account,', 21.8, 22.4], ['link,', 23.2, 23.7], ['Story.', 24.4, 24.9], ['messages', 26.2, 26.7], ['think', 28.0, 28.5],
  ['download', 30.2, 30.8], ['truth.', 32.0, 32.5], ['bio!', 33.8, 34.3], ['answers!', 35.2, 35.8],
];
export const CAPS: [number, number][] = [[0, 2], [3, 5], [6, 8], [9, 11], [12, 14], [15, 17]];
export const SHOT_START: Record<string, number> = {hook: 0, drama: 240, phone: 600, cta: 900};
export const SHOT_REAL: Record<string, number> = {hook: 0, drama: 8.0, phone: 20.0, cta: 30.0};
export const WORDS_REAL = WORDS;
export const END_REAL = 36.0;
export const VOICE_END = 36.0;
export const WARP: [number, number][] = [[0, 0], [36.0, 36.0]];
export const warp = (t: number) => t;
