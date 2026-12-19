import {TOTAL, shotAt, W, ease} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import {LANE_E, LANE_W} from '../../engine/kits/downtown/townData';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';

export {TOTAL, shotAt};

export type Stage = {
  people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[];
  meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
};

export function stage(f: number): Stage {
  const s = shotAt(f); const lf = s.lf;
  const P: PersonP[] = []; const Mt: MeterP[] = []; const cars: CarP[] = [];

  if (s.name === 'hook') {
    cars.push(
      {p: [-8 + f * 0.25, 0, LANE_E], ry: 0, col: '#2563eb', spin: f * 0.25},
      {p: [8 - f * 0.25, 0, LANE_W], ry: Math.PI, col: '#f59e0b', spin: f * 0.25},
      {p: [-9.5, 0, 9.45], ry: 0, col: '#2a5f9a'},
      {p: [9.5, 0, 9.45], ry: 0, col: '#22c55e'},
    );
  }

  switch (s.name) {
    case 'hook': {
      const k1 = Math.max(12, W('hook', 'Customers'));
      P.push({who: 'gamer', p: [-1.05, 0, 6.4], ...seq(lf, [[0, 'shrug', 'worried'], [k1, 'slump', 'shock']]), gaze: 'cam'});
      P.push({who: 'boss', p: [1.05, 0, 6.5], talk: true, ...seq(lf, [[0, 'present', 'smug'], [k1, 'point', 'proud']]), gaze: 'cam'});
      break;
    }
    case 'problem': {
      const k1 = Math.max(12, W('problem', 'Website'));
      P.push({who: 'gamer', p: [0.0, 0, -50.2], sweat: true, talk: true, pointUp: true, ...seq(lf, [[0, 'idle', 'worried'], [k1, 'point', 'shock']]), gaze: 'cam'});
      break;
    }
    case 'agency': {
      const k1 = Math.max(12, W('agency', 'Business'));
      P.push({who: 'gamer', p: [0.0, 0, -50.2], sweat: true, ...seq(lf, [[0, 'shrug', 'worried'], [k1, 'slump', 'sad']]), gaze: 'cam'});
      break;
    }
    case 'website': {
      const u = ease(lf / 22);
      const k1 = Math.max(26, W('website', 'Website'));
      P.push({who: 'boss', p: [0.85 - 0.35 * u, 0, -50.4 + 0.55 * u], talk: true, ...seq(lf, [[0, 'walk', 'smug'], [22, 'present', 'proud'], [k1, 'point', 'happy']]), gaze: 'cam'});
      break;
    }
    case 'game': {
      const k1 = Math.max(12, W('game', 'Game'));
      P.push({who: 'boss', p: [0.5, 0, -49.85], talk: true, ...seq(lf, [[0, 'present', 'happy'], [k1, 'eureka', 'grin']]), gaze: 'cam'});
      break;
    }
    case 'meta': {
      const k1 = Math.max(14, W('meta', 'Social'));
      P.push({who: 'boss', p: [0.5, 0, -49.85], talk: true, ...seq(lf, [[0, 'point', 'proud'], [k1, 'present', 'happy']]), gaze: 'cam'});
      break;
    }
    case 'cta': {
      const k1 = Math.max(14, W('cta', 'Website'));
      const k2 = Math.max(k1 + 16, W('cta', 'Follow'));
      P.push({who: 'boss', p: [0.75, 0, -49.85], talk: true, ...seq(lf, [[0, 'present', 'proud'], [k1, 'proud', 'happy'], [k2, 'eureka', 'grin']]), gaze: 'cam'});
      P.push({who: 'gamer', p: [-0.95, 0, -50.05], act: 'cheer', expr: 'happy', gaze: [0.75, 1.2, -49.85]});
      break;
    }
  }

  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars, meters: Mt, things: {}, clock: 11.2 + f / 30 / 120, nStoryCars: 0};
}
