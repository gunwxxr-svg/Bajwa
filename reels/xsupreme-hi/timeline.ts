// Placeholder timeline (overwritten automatically in CI by engine/tools/timeline.py).
export const FPS = 30;
export const OLD_TOTAL = 1350;
export const WORDS: [string, number, number][] = [
  ['भाई,', 0.2, 0.5], ['PUBG', 0.5, 0.9], ['कैरेक्टर,', 3.2, 3.8], ['नाम!', 5.6, 6.2], ['कौन?', 8.2, 8.8],
  ['YouTube', 9.8, 10.4], ['GTA', 11.4, 11.9], ['आसान', 13.8, 14.3], ['नहीं!', 15.2, 15.8],
  ['जरूरत', 18.2, 18.8], ['XSUPREME!', 20.0, 20.8], ['2D', 24.2, 24.6], ['3D,', 25.0, 25.5], ['Horror', 26.0, 26.5],
  ['Adventure,', 27.2, 27.9], ['Racing', 28.4, 29.0], ['डेवलपमेंट!', 32.0, 32.8],
  ['कब', 34.0, 34.4], ['पहचान', 37.2, 37.8], ['विजिट', 39.2, 40.2], ['World!', 44.0, 44.8],
];
export const CAPS: [number, number][] = [[0, 2], [3, 5], [6, 8], [9, 11], [12, 14], [15, 17], [18, 20]];
export const SHOT_START: Record<string, number> = {hook: 0, search: 276, xsupreme: 486, cta: 1005};
export const SHOT_REAL: Record<string, number> = {hook: 0, search: 9.2, xsupreme: 16.2, cta: 33.5};
export const WORDS_REAL = WORDS;
export const END_REAL = 45.0;
export const VOICE_END = 45.0;
export const WARP: [number, number][] = [[0, 0], [45.0, 45.0]];
export const warp = (t: number) => t;
