import {type Box} from '../../engine/kits/downtown/townData';

export const SOLIDS: Box[] = [
  [-7.0, 7.0, -0.5, 0.0, -56.0, -39.5, 'arena floor'],
  [-7.0, 7.0, 4.7, 5.2, -56.0, -39.5, 'arena ceiling'],
  [-7.0, 7.0, 0, 5.0, -55.4, -54.9, 'arena north wall'],
  [-7.0, 7.0, 0, 5.0, -40.0, -39.5, 'arena south wall'],
  [-6.9, -6.4, 0, 5.0, -55.4, -39.5, 'arena west wall'],
  [6.4, 6.9, 0, 5.0, -55.4, -39.5, 'arena east wall'],
  [-1.5, 1.5, 0, 0.78, -52.9, -52.1, 'glass console desk'],
];

export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[3] > 0.1 && b[2] < 3.5);

export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
