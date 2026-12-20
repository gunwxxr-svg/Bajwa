import type {Tod} from '../../engine/look/look';
import {shotAt} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';

const LAB = ['trainer', 'together', 'diagram_wide', 'diagram_narrow'];

export const TOD: [number, Tod][] = Object.entries(SHOT_REAL)
  .sort((a, b) => a[1] - b[1])
  .map(([n, t]) => [
    t,
    n === 'sting' ? 'golden' : LAB.includes(n) ? 'workshop' : 'day',
  ] as [number, Tod]);

export const INTERIOR = {
  shots: ['hook', 'village', 'wrestler', 'punch1', 'punch2', 'trainer', 'together', 'knockdown', 'diagram_wide', 'diagram_narrow', 'sting'],
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0.0] as [number, number, number],
  lamp: [0.4, 5.4, 2.2] as [number, number, number],
  lampPt: [0.0, 4.0, 1.0] as [number, number, number],
  cool: [4.2, 2.4, 2.6] as [number, number, number],
  warm: [-3.4, 3.0, -0.6] as [number, number, number],
};

export const MOOD = (f: number) => {
  const n = shotAt(f).name;
  if (n === 'trainer') return 0.30;
  if (n === 'together') return 0.38;
  if (n === 'diagram_wide') return 0.16;
  if (n === 'diagram_narrow') return 0.24;
  return 0;
};

export const TONE = false;
export const INK = {widthNear: 5.9, widthFar: 4.3, concaveGain: 0.58, farOpacity: 0.85, fadeNear: 20, fadeFar: 42};
export const DOF = 0.08;
export const VIG = 0;
export const SH = 0.86;
export const MD = 0;
export const AO = 0.56;
export const AOR = 0.35;
export const WORLD = 0.82;
export const LAMP = '#ffeed4';

const S9 = {
  ky: [0.0, 0.075, 0.245, 0.55, 0.85, 0.96, 1],
  sat: [1.0, 1.24, 0.82],
  tintS: [0.005, 0.004],
  tintM: [0.01, -0.02],
  tintH: [0.01, -0.02],
};

export const GRADE = {
  workshop: S9,
  day: {...S9, ky: [0.0, 0.072, 0.235, 0.53, 0.83, 0.95, 1]},
  golden: {...S9, sat: [1.06, 1.32, 0.90], tintH: [0.012, -0.004]},
};

export const BLACK: [number, number, number] = [0.0, 0.0, 0.006];

export const COLOUR = {
  workshop: {vib: [0.22, 0.08, 0.3, 0.5], hue: [0.58, -0.14, 0.05, -0.25], hue2: [0.0, 0.85]},
};
