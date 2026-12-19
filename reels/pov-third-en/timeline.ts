export const FPS = 30;
export const OLD_TOTAL = 1320;
export const WORDS: [string, number, number][] = [
  ['dropped', 1.0, 1.5], ['link', 2.0, 2.5], ['names', 5.0, 5.6],
  ['heart', 8.5, 9.0], ['two', 10.2, 10.7], ['habits', 12.6, 13.2], ['three', 14.8, 15.3], ['girlfriend', 16.4, 17.1],
  ['wondering', 19.8, 20.4], ['number', 21.0, 21.6],
  ['think', 25.8, 26.4], ['POV', 27.6, 28.2], ['WhatsApp', 31.2, 31.8], ['anonymous', 32.8, 33.4],
  ['warn', 36.2, 36.8], ['thoughts', 40.4, 41.0], ['Download', 42.0, 42.8],
];
export const CAPS: [number, number][] = [[0, 2], [3, 7], [8, 9], [10, 13], [14, 16]];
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
