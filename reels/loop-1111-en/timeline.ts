export const FPS = 30;
export const OLD_TOTAL = 2640;
export const WORDS: [string, number, number][] = [
  ['closes', 2.2, 2.7], ['seven', 9.2, 9.8], ['walks', 10.6, 11.2],
  ['police', 13.0, 13.5], ['ambulance', 16.5, 17.2], ['smiles', 18.2, 18.8],
  ['warning', 22.8, 23.4], ['cameras', 24.4, 25.0], ['Thursday', 27.6, 28.2],
  ['furious', 30.8, 31.4], ['fires', 32.6, 33.2], ['forever', 35.0, 35.7],
  ['storm', 36.8, 37.3], ['bus', 39.2, 39.7], ['animal', 46.8, 47.4],
  ['middle', 50.2, 50.7], ['fingers', 53.6, 54.2], ['brakes', 56.2, 56.8],
  ['collapses', 59.0, 59.7], ['bury', 60.5, 61.0], ['inches', 62.5, 63.1],
  ['watch', 67.2, 67.8], ['behind', 70.2, 70.8], ['tire', 72.2, 72.8],
  ['crack', 76.2, 76.8], ['shaking', 79.8, 80.5], ['traffic', 84.4, 85.1],
  ['footage', 88.2, 88.9], ['beside', 91.4, 92.0], ['moving', 93.2, 93.9],
  ['sliding', 95.8, 96.5], ['disappearing', 98.2, 99.0], ['why', 102.0, 102.6],
];
export const CAPS: [number, number][] = [
  [0, 2], [3, 5], [6, 8], [9, 11], [12, 14], [15, 17], [18, 20], [21, 23], [24, 26], [27, 29], [30, 32],
];
export const SHOT_START: Record<string, number> = {
  hook_1111: 0, confront: 360, cameras: 600, mayor: 900, storm_bus: 1080,
  seven_fingers: 1470, collapse: 1740, watch_1111: 1920, crack_listen: 2220, cctv_reveal: 2580, ending_loop: 2820,
};
export const SHOT_REAL: Record<string, number> = {
  hook_1111: 0, confront: 12.0, cameras: 20.0, mayor: 30.0, storm_bus: 36.0,
  seven_fingers: 49.0, collapse: 58.0, watch_1111: 64.0, crack_listen: 74.0, cctv_reveal: 86.0, ending_loop: 94.0,
};
export const WORDS_REAL = WORDS;
export const END_REAL = 103.0;
export const VOICE_END = 103.0;
export const WARP: [number, number][] = [[0, 0], [103.0, 103.0]];
export const warp = (t: number) => t;
