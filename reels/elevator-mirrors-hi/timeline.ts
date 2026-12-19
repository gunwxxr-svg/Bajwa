export const FPS = 30;
export const OLD_TOTAL = 1680;
export const WORDS: [string, number, number][] = [
  ['इमारत', 0.8, 1.3], ['धीमी', 3.4, 3.9], ['तार', 5.8, 6.3],
  ['मोटर', 9.2, 9.8], ['सामान', 12.6, 13.2], ['इंटर्न', 15.6, 16.2], ['शीशे', 17.8, 18.4], ['हंस', 19.6, 20.1], ['केबल', 21.8, 22.4],
  ['लॉबी', 25.2, 25.8], ['शिकायतों', 27.6, 28.2], ['हफ्ता', 29.8, 30.4], ['महीने', 32.0, 32.6], ['धन्यवाद', 34.4, 35.1],
  ['सेकंड', 37.2, 37.8], ['खाली', 40.2, 40.8], ['शीशा', 42.4, 43.0], ['बाल', 44.0, 44.5], ['चुपके', 46.8, 47.4],
  ['लोहे', 49.4, 50.0], ['सदियों', 51.6, 52.2], ['खुद', 53.8, 54.3], ['पलक', 55.4, 56.0],
];
export const CAPS: [number, number][] = [[0, 2], [3, 8], [9, 13], [14, 18], [19, 22]];
export const SHOT_START: Record<string, number> = {lobby_wait: 0, boardroom: 240, mirrors_install: 720, psychology: 1080, finale: 1440};
export const SHOT_REAL: Record<string, number> = {lobby_wait: 0, boardroom: 8.0, mirrors_install: 24.0, psychology: 36.0, finale: 48.0};
export const WORDS_REAL = WORDS;
export const END_REAL = 56.5;
export const VOICE_END = 56.5;
export const WARP: [number, number][] = [[0, 0], [56.5, 56.5]];
export const warp = (t: number) => t;
