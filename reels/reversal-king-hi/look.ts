import type {Tod} from '../../engine/look/look';
import {shotAt} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';

const SHOTS = ['hook', 'breakout', 'trap', 'smart', 'confirm', 'king'];

export const TOD: [number, Tod][] = Object.entries(SHOT_REAL)
  .sort((a, b) => a[1] - b[1])
  .map(([n, t]) => [t, 'workshop'] as [number, Tod]);

export const INTERIOR = {
  shots: SHOTS,
  centre: [0, -1.2] as [number, number],
  pool: [0, 0, -0.2] as [number, number, number],
  lamp: [0, 3.8, 0.6] as [number, number, number],
  lampPt: [0, 3.1, 0.4] as [number, number, number],
  cool: [-2.6, 2.0, 1.0] as [number, number, number],
  warm: [0.4, 3.2, 0.5] as [number, number, number],
};

export const MOOD = (f: number) => (shotAt(f).name === 'trap' ? 0.35 : 0);

export const TONE = false;
export const INK = {widthNear: 5.8, widthFar: 4.4, concaveGain: 0.55, farOpacity: 0.85, fadeNear: 18, fadeFar: 30};
export const DOF = 0.12;
export const VIG = 0;
export const SH = 0.86;
export const MD = 0;
export const AO = 0.6;
export const AOR = 0.35;
export const WORLD = 0.65;
export const LAMP = '#fff2df';

const S9 = {
  ky: [0.0, 0.075, 0.245, 0.55, 0.85, 0.96, 1],
  sat: [1.0, 1.2, 0.78],
  tintS: [0.004, 0.0],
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
