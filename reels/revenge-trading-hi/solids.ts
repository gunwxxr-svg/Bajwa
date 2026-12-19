import {townSolids, type Box} from '../../engine/kits/downtown/townData';

export const SOLIDS: Box[] = [
  ...townSolids(),
  // Hero Stock Exchange Plaza filling near-side downtown gap (-4.1..4.1)
  [-4.1, 4.1, 0, 12.0, -2.0, 4.2, 'exchange building'],
  // Shared Indoor Room Shell at z = -50 (Panic Night Apartment & Sunlit Master Study)
  [-7.0, 7.0, -0.5, 0.0, -56.0, -39.5, 'room floor'],
  [-7.0, 7.0, 4.7, 5.2, -56.0, -39.5, 'room ceiling'],
  [-7.0, 7.0, 0, 5.0, -55.4, -54.9, 'room north wall'],
  [-7.0, 7.0, 0, 5.0, -40.0, -39.5, 'room south wall'],
  [-6.9, -6.4, 0, 5.0, -55.4, -39.5, 'room west wall'],
  [6.4, 6.9, 0, 5.0, -55.4, -39.5, 'room east wall'],
  [-1.4, 1.4, 0, 0.78, -52.9, -52.1, 'indoor desk'],
  [-4.8, -3.2, 0, 2.2, -54.8, -54.1, 'left bookcase'],
  [3.2, 4.8, 0, 2.2, -54.8, -54.1, 'right bookcase'],
];

export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[3] > 0.1 && b[2] < 3.5);

export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
