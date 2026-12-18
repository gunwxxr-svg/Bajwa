import type {Tod} from '../../engine/look/look';
import {shotAt} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';

export const TOD: [number, Tod][] = Object.entries(SHOT_REAL)
  .sort((a, b) => a[1] - b[1])
  .map(([n, t]) => [t, n === 'bhi' || n === 'phi' ? 'golden' : 'day'] as [number, Tod]);

export const INTERIOR = {
  shots: [] as string[],
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 3.8, 1.5] as [number, number, number],
  lampPt: [0, 3.2, 0.8] as [number, number, number],
  cool: [4.0, 2.0, 2.0] as [number, number, number],
  warm: [-3.0, 2.5, -1.0] as [number, number, number],
};

export const MOOD = (f: number) => (shotAt(f).name === 'ben' || shotAt(f).name === 'pen' ? 0.35 : 0);
export const TONE = false;
export const INK = {widthNear: 5.8, widthFar: 4.4, concaveGain: 0.45, farOpacity: 0.88, fadeNear: 24, fadeFar: 48};
export const DOF = 0.04;
export const VIG = 0;
export const AO = 0.55;
export const AOR = 0.35;
const S9 = {ky: [0.0, 0.075, 0.24, 0.54, 0.84, 0.955, 1], sat: [1.04, 1.24, 0.85], tintS: [0.004, 0.0], tintM: [0.01, -0.02], tintH: [0.008, -0.02]};
export const GRADE = {day: S9, golden: {...S9, sat: [1.06, 1.32, 0.92], tintH: [0.0, -0.005]}};
export const BLACK: [number, number, number] = [0.0, 0.0, 0.006];
