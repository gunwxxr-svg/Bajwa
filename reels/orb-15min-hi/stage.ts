import {TOTAL, shotAt, W, ease} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';

export {TOTAL, shotAt};

export type Stage = {
  people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[];
  meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
};

export function stage(f: number): Stage {
  const s = shotAt(f); const lf = s.lf;
  const P: PersonP[] = []; const Mt: MeterP[] = [];

  switch (s.name) {
    case 'hook': {
      const k1 = Math.max(12, W('hook', 'trader'));
      P.push({who: 'gamer', p: [-0.95, 0, -50.1], sweat: true, talk: true, ...seq(lf, [[0, 'point', 'shock'], [k1, 'slump', 'worried']]), gaze: 'cam'});
      P.push({who: 'boss', p: [0.95, 0, -50.0], ...seq(lf, [[0, 'cross', 'smug'], [k1, 'present', 'proud']]), gaze: 'cam'});
      break;
    }
    case 'fomo': {
      const k1 = Math.max(12, W('fomo', 'FOMO'));
      P.push({who: 'gamer', p: [0.0, 0, -50.2], sweat: true, talk: true, pointUp: true, ...seq(lf, [[0, 'shrug', 'worried'], [k1, 'point', 'shock']]), gaze: 'cam'});
      break;
    }
    case 'mark': {
      const u = ease(lf / 22);
      const k1 = Math.max(26, W('mark', 'high'));
      P.push({who: 'boss', p: [1.05 - 0.35 * u, 0, -50.35 + 0.5 * u], talk: true, pointUp: true, ...seq(lf, [[0, 'walk', 'smug'], [22, 'present', 'proud'], [k1, 'point', 'happy']]), gaze: 'cam'});
      break;
    }
    case 'buy': {
      const k1 = Math.max(12, W('buy', 'retest'));
      P.push({who: 'boss', p: [0.65, 0, -49.85], talk: true, ...seq(lf, [[0, 'present', 'happy'], [k1, 'eureka', 'proud']]), gaze: 'cam'});
      break;
    }
    case 'sell': {
      const k1 = Math.max(12, W('sell', 'Stoploss'));
      P.push({who: 'boss', p: [-0.55, 0, -49.85], talk: true, ...seq(lf, [[0, 'point', 'smug'], [k1, 'present', 'proud']]), gaze: 'cam'});
      break;
    }
    case 'cta': {
      const k1 = Math.max(14, W('cta', 'Comment'));
      const k2 = Math.max(k1 + 16, W('cta', 'Reversal'));
      P.push({who: 'boss', p: [0.75, 0, -49.85], talk: true, ...seq(lf, [[0, 'present', 'proud'], [k1, 'proud', 'happy'], [k2, 'eureka', 'grin']]), gaze: 'cam'});
      P.push({who: 'gamer', p: [-0.95, 0, -50.05], act: 'cheer', expr: 'happy', gaze: [0.75, 1.2, -49.85]});
      break;
    }
  }

  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: [], meters: Mt, things: {}, clock: 9.25 + f / 30 / 120, nStoryCars: 0};
}
