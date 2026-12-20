import type {Tod} from '../../engine/look/look';
import {shotAt} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';

const IN = ['hook', 'imagine', 'three_faces', 'how', 'app_share', 'anon_inbox', 'twist', 'cta_loop'];

export const TOD: [number, Tod][] = Object.entries(SHOT_REAL)
  .sort((a, b) => a[1] - b[1])
  .map(([n, t]) => [t, n === 'cta_loop' ? 'golden' : IN.includes(n) ? 'workshop' : 'day'] as [number, Tod]);

export const INTERIOR = {
  shots: ['hook', 'imagine', 'three_faces', 'how', 'app_share', 'anon_inbox', 'twist'],
  centre: [0, 0] as [number, number],
  pool: [0, 0, -0.1] as [number, number, number],
  lamp: [0.3, 4.8, 1.9] as [number, number, number],
  lampPt: [0.0, 3.6, 0.8] as [number, number, number],
  cool: [3.4, 2.3, 2.2] as [number, number, number],
  warm: [-2.8, 2.7, -0.8] as [number, number, number],
};

export const MOOD = (f: number) => {
  const n = shotAt(f).name;
  if (n === 'hook') return 0.34;
  if (n === 'imagine') return 0.48;
  if (n === 'how') return 0.54;
  if (n === 'twist') return 0.40;
  return 0;
};

export const TONE = false;
export const INK = {widthNear: 5.9, widthFar: 4.4, concaveGain: 0.58, farOpacity: 0.85, fadeNear: 18, fadeFar: 36};
export const DOF = 0.08;
export const VIG = 0;
export const SH = 0.86;
export const MD = 0;
export const AO = 0.58;
export const AOR = 0.35;
export const WORLD = 0.78;
export const LAMP = '#ffe9cc';

const S9 = {
  ky: [0.0, 0.075, 0.245, 0.55, 0.85, 0.96, 1],
  sat: [1.0, 1.24, 0.82],
  tintS: [0.005, 0.004],
  tintM: [0.01, -0.02],
  tintH: [0.01, -0.022],
};

export const GRADE = {
  workshop: S9,
  day: {...S9, ky: [0.0, 0.075, 0.235, 0.53, 0.83, 0.95, 1]},
  golden: {...S9, sat: [1.06, 1.32, 0.9], tintH: [0.01, -0.004]},
};

export const BLACK: [number, number, number] = [0.0, 0.0, 0.008];

export const COLOUR = {
  workshop: {vib: [0.22, 0.08, 0.3, 0.5], hue: [0.58, -0.14, 0.05, -0.26], hue2: [0.0, 0.85]},
};
