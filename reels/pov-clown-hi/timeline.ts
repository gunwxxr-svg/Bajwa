export const FPS = 30;
export const OLD_TOTAL = 1320;
export const WORDS: [string, number, number][] = [
  ['दोस्त', 0.8, 1.3], ['शरीफ', 2.2, 2.7], ['सच', 4.6, 5.1],
  ['अच्छा', 10.2, 10.8], ['पीछे', 12.2, 12.8], ['बुराई', 14.0, 14.6], ['पोल', 16.5, 17.2],
  ['POV!', 19.0, 19.7], ['लिंक', 22.0, 22.6], ['मैसेज', 26.2, 26.8], ['सोचते', 29.8, 30.5],
  ['डाउनलोड', 33.4, 34.0], ['ग्रुप', 36.2, 36.8], ['किस्मत', 39.8, 40.5], ['असली', 42.6, 43.3],
];
export const CAPS: [number, number][] = [[0, 2], [3, 6], [7, 10], [11, 14]];
export const SHOT_START: Record<string, number> = {hangout: 0, backstab: 180, app: 540, cta: 960};
export const SHOT_REAL: Record<string, number> = {hangout: 0, backstab: 6.0, app: 18.0, cta: 32.0};
export const WORDS_REAL = WORDS;
export const END_REAL = 44.0;
export const VOICE_END = 44.0;
export const WARP: [number, number][] = [[0, 0], [44.0, 44.0]];
export const warp = (t: number) => t;
