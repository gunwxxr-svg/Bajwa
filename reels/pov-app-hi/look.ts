import type {Tod} from '../../engine/look/look';
export const TOD: [number, Tod][] = [[0, 'day'], [20.0, 'golden']];
export const INTERIOR = {
  shots: [] as string[],
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number],
  lampPt: [0, 2.25, 0] as [number, number, number],
  cool: [0, 2.2, 0] as [number, number, number],
  warm: [0, 2.7, 0] as [number, number, number],
};
export const MOOD = (_f: number) => 0;
export const TONE = false;
export const INK = {widthNear: 5.5, widthFar: 4.2, concaveGain: 0.45, farOpacity: 0.85, fadeNear: 20, fadeFar: 38};
export const DOF = 0.14;
export const VIG = 0;
export const AO = 0.6;
export const AOR = 0.35;
const S9 = {ky: [0.0, 0.075, 0.24, 0.54, 0.84, 0.955, 1], sat: [1.02, 1.2, 0.78], tintS: [0.004, 0.0], tintM: [0.01, -0.02], tintH: [0.008, -0.022]};
export const GRADE = {day: S9, golden: {...S9, sat: [1.06, 1.28, 0.9], tintH: [0.0, -0.006]}};
export const BLACK: [number, number, number] = [0.0, 0.0, 0.006];
