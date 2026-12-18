import {TOTAL, shotAt, W, ease} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import {LANE_E, LANE_W} from '../../engine/kits/downtown/townData';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';

export {TOTAL, shotAt};

export type Stage = {
  people: PersonP[];
  carts: CartP[];
  extra: string[];
  cars: CarP[];
  meters: MeterP[];
  things: Things;
  clock: number;
  nStoryCars: number;
};

export function stage(f: number): Stage {
  const s = shotAt(f);
  const lf = s.lf;
  const P: PersonP[] = [];
  const Mt: MeterP[] = [];
  const cars: CarP[] = [];

  if (s.name === 'hook' || s.name === 'crowd') {
    const cxE = -6 + f * 0.32;
    const cxW = 6 - f * 0.32;
    cars.push(
      {p: [cxE, 0, LANE_E], ry: 0, col: '#f2992a', spin: f * 0.32},
      {p: [cxW, 0, LANE_W], ry: Math.PI, col: '#2a5f9a', spin: f * 0.32},
      {p: [-9.5, 0, 9.45], ry: 0, col: '#c8432a'},
      {p: [9.5, 0, 9.45], ry: 0, col: '#2f6f73'},
    );
  }

  switch (s.name) {
    case 'hook': {
      // Scene 1: Golden Dusk Financial Plaza
      const k1 = Math.max(14, W('hook', 'गलत'));
      P.push({
        who: 'gamer',
        p: [-1.05, 0, 6.4],
        ...seq(lf, [[0, 'idle', 'happy'], [k1, 'shrug', 'worried']]),
        gaze: 'cam',
      });
      P.push({
        who: 'boss',
        p: [1.05, 0, 6.5],
        talk: true,
        ...seq(lf, [[0, 'present', 'smug'], [k1, 'point', 'proud']]),
        gaze: 'cam',
      });
      break;
    }
    case 'crowd': {
      // Scene 1 continued: Sky-high candle breakout -> sudden Reversal panic
      P.push({
        who: 'gamer',
        p: [-1.05, 0, 6.4],
        pointUp: true,
        talk: true,
        sweat: lf >= Math.max(14, W('crowd', 'Reversal')),
        ...seq(lf, [[0, 'cheer', 'grin'], [Math.max(14, W('crowd', 'Reversal')), 'shrug', 'shock']]),
        gaze: [0, 4.0, 4.2],
      });
      P.push({
        who: 'boss',
        p: [1.05, 0, 6.5],
        act: 'cross',
        expr: 'smug',
        gaze: [-1.05, 1.2, 6.4],
      });
      break;
    }
    case 'mindset': {
      // Scene 2: Moody Night Radar War-Room (z = -50)
      const u = ease(lf / 26);
      const bx = 0.85 - 0.35 * u;
      const bz = -50.4 + 0.55 * u;
      P.push({
        who: 'boss',
        p: [bx, 0, bz],
        talk: true,
        ...seq(lf, [[0, 'walk', 'smug'], [26, 'think', 'proud'], [Math.max(34, W('mindset', 'इंतजार')), 'present', 'proud']]),
        gaze: 'cam',
      });
      break;
    }
    case 'levels': {
      // Scene 2 continued: Reading Buyers Trapped & Sellers Weak on glowing radar
      const k1 = Math.max(12, W('levels', 'Direction'));
      const k2 = Math.max(k1 + 12, W('levels', 'संकेत'));
      P.push({
        who: 'boss',
        p: [0.45, 0, -49.85],
        talk: true,
        pointUp: true,
        ...seq(lf, [[0, 'present', 'happy'], [k1, 'point', 'proud'], [k2, 'eureka', 'smirk']]),
        gaze: 'cam',
      });
      break;
    }
    case 'discipline': {
      // Scene 3: Golden Sunset Penthouse (z = -50)
      P.push({
        who: 'boss',
        p: [0.65, 0, -49.85],
        talk: true,
        ...seq(lf, [[0, 'present', 'proud'], [Math.max(14, W('discipline', 'मौके')), 'proud', 'happy']]),
        gaze: 'cam',
      });
      break;
    }
    case 'king': {
      // Scene 3 finale: Only Discipline -> I AM REVERSAL KING!
      const k1 = Math.max(12, W('king', 'Discipline'));
      const k2 = Math.max(k1 + 14, W('king', 'REVERSAL'));
      P.push({
        who: 'boss',
        p: [0.75, 0, -49.85],
        talk: true,
        ...seq(lf, [[0, 'present', 'proud'], [k1, 'proud', 'happy'], [k2, 'eureka', 'grin']]),
        gaze: 'cam',
      });
      P.push({
        who: 'gamer',
        p: [-0.95, 0, -50.05],
        act: 'cheer',
        expr: 'happy',
        gaze: [0.75, 1.2, -49.85],
      });
      break;
    }
  }

  autoGaze(P, Mt);
  return {
    people: P,
    carts: [],
    extra: [],
    cars,
    meters: Mt,
    things: {},
    clock: 17.5 + f / 30 / 120,
    nStoryCars: 0,
  };
}
