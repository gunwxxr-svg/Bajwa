export const FPS = 30;
export const OLD_TOTAL = 1680;
export const WORDS: [string, number, number][] = [
  ['Tenants', 0.5, 1.0], ['slow', 4.6, 5.1], ['wire', 7.4, 7.9],
  ['millions', 9.2, 9.7], ['packing', 13.8, 14.3], ['intern', 16.0, 16.5], ['mirrors', 18.0, 18.6], ['laughed', 20.2, 20.7], ['cables', 22.8, 23.4],
  ['giant', 26.8, 27.3], ['complaints', 28.8, 29.5], ['week', 30.8, 31.3], ['month', 33.2, 33.7], ['thanking', 35.0, 35.6],
  ['second', 38.4, 38.9], ['nothing', 41.2, 41.8], ['mirror', 43.4, 44.0], ['hair', 45.2, 45.7], ['sneak', 47.4, 47.9],
  ['metal', 50.0, 50.5], ['forever', 51.8, 52.4], ['yourself', 54.0, 54.6], ['blink', 55.6, 56.2],
];
export const CAPS: [number, number][] = [[0, 2], [3, 8], [9, 13], [14, 18], [19, 22]];
export const SHOT_START: Record<string, number> = {lobby_wait: 0, boardroom: 240, mirrors_install: 720, psychology: 1080, finale: 1440};
export const SHOT_REAL: Record<string, number> = {lobby_wait: 0, boardroom: 8.0, mirrors_install: 24.0, psychology: 36.0, finale: 48.0};
export const WORDS_REAL = WORDS;
export const END_REAL = 56.5;
export const VOICE_END = 56.5;
export const WARP: [number, number][] = [[0, 0], [56.5, 56.5]];
export const warp = (t: number) => t;
