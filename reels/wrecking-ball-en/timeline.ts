export const FPS = 30;
export const OLD_TOTAL = 1740;
export const WORDS: [string, number, number][] = [
  ['steel', 1.2, 1.7], ['tallest', 2.4, 2.9], ['wrecking', 4.3, 4.9],
  ['inspector', 5.8, 6.4], ['blueprint', 7.4, 8.0], ['laughs', 8.8, 9.4], ['pen', 10.3, 10.8],
  ['typhoons', 12.0, 12.6], ['pendulum', 14.2, 14.8], ['newspapers', 16.0, 16.6], ['calling', 16.8, 17.4],
  ['rival', 18.8, 19.3], ['concrete', 20.6, 21.2], ['stiff', 21.8, 22.4],
  ['typhoon', 24.0, 24.6], ['miles', 25.8, 26.4], ['rip', 27.2, 27.8],
  ['towers', 29.0, 29.6], ['groaning', 30.2, 30.8], ['popping', 32.0, 32.7],
  ['bends', 35.4, 36.0], ['gold', 37.8, 38.4], ['wakes', 39.4, 40.1],
  ['shoves', 41.8, 42.4], ['swings', 43.4, 44.0], ['upright', 45.1, 45.8],
  ['brakes', 47.0, 47.6], ['seat', 48.4, 49.0], ['ball', 49.8, 50.4],
  ['morning', 51.6, 52.2], ['buried', 53.0, 53.6], ['glass', 54.0, 54.6],
  ['floor', 55.8, 56.4], ['staring', 57.2, 57.8], ['coffee', 58.2, 58.8], ['ripple', 59.3, 60.0],
];
export const CAPS: [number, number][] = [[0, 2], [3, 6], [7, 10], [11, 13], [14, 16], [17, 19], [20, 22], [23, 25], [26, 28], [29, 31], [32, 35]];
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
