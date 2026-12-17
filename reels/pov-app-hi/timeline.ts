// Placeholder timeline (overwritten automatically in CI by engine/tools/timeline.py).
export const FPS = 30;
export const OLD_TOTAL = 1080;
export const WORDS: [string, number, number][] = [
  ['भाई', 0.2, 0.5], ['एक', 0.5, 0.7], ['बात', 0.7, 1.0], ['बताओ।', 1.0, 1.4],
  ['तुम्हारे', 1.4, 1.8], ['दोस्त', 1.8, 2.2], ['मुँह', 2.6, 3.0], ['पीठ', 4.5, 5.0], ['मन', 6.2, 6.7],
  ['और', 8.0, 8.3], ['मौका', 8.5, 9.0], ['अच्छा', 12.2, 12.7], ['कम', 15.0, 15.5], ['बदला', 18.0, 18.6],
  ['तो', 20.0, 20.3], ['अकाउंट', 22.0, 22.5], ['लिंक', 23.4, 23.9], ['Story', 24.4, 24.9], ['मैसेज', 26.2, 26.7], ['मन', 28.0, 28.5],
  ['डाउनलोड', 30.2, 30.8], ['असली', 32.0, 32.5], ['Bio', 33.8, 34.3], ['जवाब!', 35.2, 35.8],
];
export const CAPS: [number, number][] = [[0, 2], [3, 5], [6, 8], [9, 11], [12, 14], [15, 17], [18, 20], [21, 23]];
export const SHOT_START: Record<string, number> = {hook: 0, drama: 240, phone: 600, cta: 900};
export const SHOT_REAL: Record<string, number> = {hook: 0, drama: 8.0, phone: 20.0, cta: 30.0};
export const WORDS_REAL = WORDS;
export const END_REAL = 36.0;
export const VOICE_END = 36.0;
export const WARP: [number, number][] = [[0, 0], [36.0, 36.0]];
export const warp = (t: number) => t;
