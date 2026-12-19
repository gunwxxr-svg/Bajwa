import type {Tod} from '../../engine/look/look';
import {shotAt} from '../../engine/core/clock';
import {SHOT_REAL} from './timeline';

const INDOOR = ['replies', 'detective', 'app_reveal'];
export const TOD: [number, Tod][] = Object.entries(SHOT_REAL)
  .sort((a, b) => a[1] - b[1])
  .map(([n, t]) => [t, INDOOR.includes(n) ? 'workshop' : n === 'cta_rooftop' ? 'golden' : 'day'] as [number, Tod]);

export const INTERIOR = {
  shots: INDOOR,
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0.4, 4.4, 1.8] as [number, number, number],
  lampPt: [0, 3.5, 0.8] as [number, number, number],
  cool: [3.6, 2.2, 2.2] as [number, number, number],
  warm: [-2.8, 2.6, -1.0] as [number, number, number],
};

export const MOOD = (f: number) => {
  const n = shotAt(f).name;
  if (n === 'detective') return 0.36;
  if (n === 'app_reveal') return 0.28;
  if (n === 'group_drop') return 0.2;
  return 0;
};
export const TONE = false;
export const INK = {widthNear: 6.0, widthFar: 4.5, concaveGain: 0.6, farOpacity: 0.85, fadeNear: 24, fadeFar: 55};
export const DOF = 0.1;
export const VIG = 0;
export const SH = 0.86;
export const MD = 0;
export const AO = 0.6;
export const AOR = 0.35;
export const WORLD = 0.85;
export const LAMP = '#ffeed6';
const S9 = {ky: [0.0, 0.075, 0.245, 0.55, 0.85, 0.96, 1], sat: [1.0, 1.22, 0.8], tintS: [0.004, 0.004], tintM: [0.01, -0.02], tintH: [0.01, -0.022]};
export const GRADE = {workshop: S9, day: S9, golden: {...S9, sat: [1.06, 1.32, 0.9], tintH: [0.008, -0.004]}};
export const BLACK: [number, number, number] = [0.0, 0.0, 0.006];
export const COLOUR = {workshop: {vib: [0.2, 0.08, 0.3, 0.5], hue: [0.6, -0.15, 0.05, -0.3], hue2: [0.0, 0.85]}};
