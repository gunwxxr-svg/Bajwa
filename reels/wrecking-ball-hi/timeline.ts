export const FPS = 30;
export const OLD_TOTAL = 1740;
export const WORDS: [string, number, number][] = [
  ['ऊँची', 1.0, 1.5], ['स्टील', 2.6, 3.1], ['रेकिंग', 4.3, 4.9],
  ['इंस्पेक्टर', 5.8, 6.4], ['नक्शे', 7.2, 7.8], ['हँसा', 8.8, 9.4], ['पेन', 10.2, 10.8],
  ['बच्चे', 11.8, 12.4], ['पेंडुलम', 14.0, 14.6], ['अखबारों', 16.0, 16.6], ['टावर', 17.0, 17.6],
  ['दूसरी', 18.8, 19.3], ['कंक्रीट', 20.6, 21.2], ['पेड़', 22.0, 22.6],
  ['साल', 24.0, 24.5], ['मील', 25.8, 26.4], ['बोर्ड', 27.2, 27.8],
  ['व्हेल', 29.5, 30.1], ['बाहर', 32.0, 32.7],
  ['झुक', 35.4, 36.0], ['सुनहरा', 37.8, 38.4], ['जाग', 39.4, 40.1],
  ['हवा', 41.8, 42.3], ['सीधा', 45.0, 45.7],
  ['ब्रेक', 47.0, 47.6], ['सीट', 48.2, 48.8], ['गोला', 50.0, 50.6],
  ['सुबह', 51.6, 52.2], ['शहर', 52.8, 53.4], ['कांच', 53.8, 54.4],
  ['मंजिल', 55.8, 56.4], ['कॉफी', 57.6, 58.2], ['लहर', 59.3, 60.0],
];
export const CAPS: [number, number][] = [[0, 2], [3, 6], [7, 10], [11, 13], [14, 16], [17, 18], [19, 21], [22, 23], [24, 26], [27, 29], [30, 32]];
export const SHOT_START: Record<string, number> = {
  hook: 0, inspector: 150, nickname: 330, rivals: 540, storm80: 690,
  storm100: 840, storm130: 1020, physics: 1230, car: 1380, morning: 1530, coffee: 1650,
};
export const SHOT_REAL: Record<string, number> = {
  hook: 0, inspector: 5.0, nickname: 11.0, rivals: 18.0, storm80: 23.0,
  storm100: 28.0, storm130: 34.0, physics: 41.0, car: 46.0, morning: 51.0, coffee: 55.0,
};
export const WORDS_REAL = WORDS;
export const END_REAL = 60.5;
export const VOICE_END = 60.5;
export const WARP: [number, number][] = [[0, 0], [60.5, 60.5]];
export const warp = (t: number) => t;
