import type {Tod} from '../../engine/look/look';
import {shotAt} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';

const INDOOR = ['lobby_wait', 'boardroom', 'mirrors_install', 'psychology'];
export const TOD: [number, Tod][] = Object.entries(SHOT_REAL)
  .sort((a, b) => a[1] - b[1])
  .map(([n, t]) => [t, INDOOR.includes(n) ? 'workshop' : 'golden'] as [number, Tod]);

export const INTERIOR = {
  shots: INDOOR,
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0.5, 4.4, 1.5] as [number, number, number],
  lampPt: [0, 3.6, 0.8] as [number, number, number],
  cool: [4.0, 2.2, 2.2] as [number, number, number],
  warm: [-2.8, 2.6, -1.0] as [number, number, number],
};

export const MOOD = (f: number) => (shotAt(f).name === 'psychology' ? 0.28 : 0);
export const TONE = false;
export const INK = {widthNear: 5.5, widthFar: 4.2, concaveGain: 0.45, farOpacity: 0.85, fadeNear: 22, fadeFar: 45};
export const DOF = 0.1;
export const VIG = 0;
export const AO = 0.6;
export const AOR = 0.35;
export const LAMP = '#fff0d8';
const S9 = {ky: [0.0, 0.075, 0.24, 0.54, 0.84, 0.955, 1], sat: [1.03, 1.22, 0.82], tintS: [0.004, 0.0], tintM: [0.01, -0.02], tintH: [0.008, -0.02]};
export const GRADE = {workshop: S9, day: S9, golden: {...S9, sat: [1.06, 1.3, 0.9], tintH: [0.0, -0.005]}};
export const BLACK: [number, number, number] = [0.0, 0.0, 0.006];
