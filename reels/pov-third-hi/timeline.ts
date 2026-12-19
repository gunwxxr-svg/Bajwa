export const FPS = 30;
export const OLD_TOTAL = 1320;
export const WORDS: [string, number, number][] = [
  ['ग्रुप', 1.2, 1.7], ['लिंक', 2.2, 2.7], ['नाम', 5.2, 5.7],
  ['पहले', 6.8, 7.3], ['अच्छा', 8.8, 9.3], ['दूसरे', 10.6, 11.1], ['शक्ल', 12.2, 12.7], ['तीसरे', 15.0, 15.5], ['गर्लफ्रेंड', 16.5, 17.2],
  ['तीसरा', 20.0, 20.5], ['कौन', 21.2, 21.8],
  ['सोचते', 26.2, 26.8], ['इस्तेमाल', 27.6, 28.2], ['WhatsApp', 31.2, 31.8], ['anonymous', 32.8, 33.4],
  ['कमजोर', 36.8, 37.4], ['बाहर', 40.6, 41.2], ['डाउनलोड', 42.2, 42.9],
];
export const CAPS: [number, number][] = [[0, 2], [3, 8], [9, 10], [11, 14], [15, 17]];
export const SHOT_START: Record<string, number> = {
  group_drop: 0, replies: 195, detective: 560, app_reveal: 690, cta_rooftop: 1050,
};
export const SHOT_REAL: Record<string, number> = {
  group_drop: 0, replies: 6.5, detective: 18.7, app_reveal: 23.0, cta_rooftop: 35.0,
};
export const WORDS_REAL = WORDS;
export const END_REAL = 43.5;
export const VOICE_END = 43.5;
export const WARP: [number, number][] = [[0, 0], [43.5, 43.5]];
export const warp = (t: number) => t;
