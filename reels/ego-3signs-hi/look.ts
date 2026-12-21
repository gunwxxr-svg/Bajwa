import type {Tod} from '../../engine/look/look';
import {shotAt} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';

const IN = ['hook', 'setup', 'sign1', 'sign2', 'sign3', 'solution', 'cta'];

export const TOD: [number, Tod][] = Object.entries(SHOT_REAL)
  .sort((a, b) => a[1] - b[1])
  .map(([n, t]) => [t, IN.includes(n) ? 'workshop' : 'day'] as [number, Tod]);

export const INTERIOR = {
  shots: IN,
  centre: [0, -50] as [number, number],
  pool: [0, 0, -50.2] as [number, number, number],
  lamp: [0.2, 3.6, -49.6] as [number, number, number],
  lampPt: [-1.4, 2.2, -51.6] as [number, number, number],
  cool: [-2.8, 1.8, -48.5] as [number, number, number],
  warm: [0.4, 3.0, -49.8] as [number, number, number],
};

export const MOOD = (f: number) => {
  const n = shotAt(f).name;
  if (n === 'hook') return 0.64;
  if (n === 'setup') return 0.52;
  if (n === 'sign1') return 0.36;
  if (n === 'sign2') return 0.58;
  if (n === 'sign3') return 0.48;
  return 0;
};

export const TONE = false;
export const INK = {widthNear: 5.8, widthFar: 4.5, concaveGain: 0.58, farOpacity: 0.85, fadeNear: 18, fadeFar: 32};
export const DOF = 0.1;
export const VIG = 0;
export const SH = 0.86;
export const MD = 0;
export const AO = 0.6;
export const AOR = 0.35;
export const WORLD = 0.62;
export const LAMP = '#fff0dc';

const S9 = {
  ky: [0.0, 0.075, 0.245, 0.55, 0.85, 0.96, 1],
  sat: [1.0, 1.18, 0.74],
  tintS: [0.005, 0.0],
  tintM: [0.01, -0.022],
  tintH: [0.01, -0.026],
};

export const GRADE = {
  workshop: S9,
  day: {...S9, ky: [0.0, 0.075, 0.23, 0.52, 0.81, 0.945, 1]},
  golden: {...S9, sat: [1.05, 1.28, 0.9]},
};

export const BLACK: [number, number, number] = [0.0, 0.0, 0.006];
export const COLOUR = {
  workshop: {vib: [0.22, 0.08, 0.3, 0.5], hue: [0.6, -0.12, 0.05, -0.25], hue2: [0.0, 0.85]},
};
