import {townSolids} from '../../engine/kits/downtown/townData';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [
  ...townSolids(),
  [-4.1, 4.1, 0, 8.5, -14.0, 4.15, 'grocery building'],
  [-68, 68, -0.5, 0.0, -30, 50, 'street ground'],
  [-68, -66, 0, 32, -30, 50, 'west boundary'],
  [66, 68, 0, 32, -30, 50, 'east boundary'],
];
export const LOGIC_SOLIDS: Box[] = townSolids().filter((b) => b[2] < 1.0 && !b[6].startsWith('far car'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
