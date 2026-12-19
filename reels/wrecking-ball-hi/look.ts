import type {Tod} from '../../engine/look/look';
import {shotAt} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';

const GOLDEN = ['morning', 'coffee'];
const INDOOR = ['hook', 'inspector', 'nickname', 'storm130', 'car', 'coffee'];
export const TOD: [number, Tod][] = Object.entries(SHOT_REAL)
  .sort((a, b) => a[1] - b[1])
  .map(([n, t]) => [t, GOLDEN.includes(n) ? 'golden' : INDOOR.includes(n) ? 'workshop' : 'day'] as [number, Tod]);

export const INTERIOR = {
  shots: INDOOR,
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0.5, 5.2, 1.5] as [number, number, number],
  lampPt: [0, 4.4, 0.8] as [number, number, number],
  cool: [4.0, 2.4, 2.4] as [number, number, number],
  warm: [-2.8, 3.0, -1.0] as [number, number, number],
};

// Teal-grey storm mood during typhoon & concrete city Contrast; crisp normal elsewhere
export const MOOD = (f: number) => {
  const n = shotAt(f).name;
  if (n === 'storm80' || n === 'storm100' || n === 'storm130') return 0.42;
  if (n === 'rivals') return 0.28;
  return 0;
};
export const TONE = false;
export const INK = {widthNear: 5.5, widthFar: 4.2, concaveGain: 0.45, farOpacity: 0.85, fadeNear: 22, fadeFar: 45};
export const DOF = 0.1;
export const VIG = 0;
export const AO = 0.6;
export const AOR = 0.35;
export const LAMP = '#ffebd0';
const S9 = {ky: [0.0, 0.075, 0.24, 0.54, 0.84, 0.955, 1], sat: [1.03, 1.24, 0.84], tintS: [0.002, 0.008], tintM: [0.005, -0.01], tintH: [0.01, -0.015]};
const STORM = {ky: [0.0, 0.075, 0.24, 0.54, 0.84, 0.955, 1], sat: [0.95, 1.08, 0.82], tintS: [-0.015, 0.02], tintM: [-0.01, 0.012], tintH: [0.012, -0.008]};
export const GRADE = {
  workshop: S9,
  day: STORM,
  golden: {...S9, sat: [1.08, 1.32, 0.92], tintH: [0.012, -0.005]},
};
export const BLACK: [number, number, number] = [0.0, 0.0, 0.006];
