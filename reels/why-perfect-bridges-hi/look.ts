import type {Tod} from '../../engine/look/look';
import {cl, shotAt} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const TOD: [number, Tod][] = [
  [0, 'day'],
  [R.autumn ?? 28, 'golden'],
  [R.sail ?? 38, 'day'],
];

export const INTERIOR = {
  shots: [] as string[],
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number],
  lampPt: [0, 2.25, 0] as [number, number, number],
  cool: [0, 2.2, 0] as [number, number, number],
  warm: [0, 2.7, 0] as [number, number, number],
};

export const BLACK: [number, number, number] = [0.008, 0.008, 0.018];
export const INK = {farOpacity: 0.56, fadeNear: 12, fadeFar: 42};
export const DOF = 0.42;

/** Storm darkening 0..0.62 (loop cut returns to sunny day cleanly!) */
export const MOOD = (f: number) => {
  const s = shotAt(f);
  const u = cl(s.lf / Math.max(1, s.len));
  if (s.name === 'sail') return cl(0.18 + u * 0.40);
  if (s.name === 'steady') return 0.58;
  if (s.name === 'snap') return u < 0.62 ? 0.62 : 0.0;
  return 0;
};
