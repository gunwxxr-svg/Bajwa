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

  if (s.name === 'hook' || s.name === 'problem') {
    const cxE = -6 + f * 0.35;
    const cxW = 6 - f * 0.35;
    cars.push(
      {p: [cxE, 0, LANE_E], ry: 0, col: '#c8432a', spin: f * 0.35},
      {p: [cxW, 0, LANE_W], ry: Math.PI, col: '#2f6f73', spin: f * 0.35},
      {p: [-9.5, 0, 9.45], ry: 0, col: '#2a5f9a'},
      {p: [9.5, 0, 9.45], ry: 0, col: '#e9b64a'},
    );
  }

  switch (s.name) {
    case 'hook': {
      // Scene 1: Bank Nifty Terminal Plaza (Red Candles Screen)
      const k1 = Math.max(14, W('hook', 'गलती'));
      P.push({
        who: 'gamer',
        p: [-1.05, 0, 6.4],
        ...seq(lf, [[0, 'idle', 'worried'], [k1, 'shrug', 'sad']]),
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
    case 'problem': {
      // Scene 1 continued: Crowd late entry on green candle -> sudden flip trap
      const kFlip = Math.max(14, W('problem', 'पलट'));
      const kTrap = Math.max(kFlip + 16, W('problem', 'फँसती'));
      P.push({
        who: 'gamer',
        p: [-1.05, 0, 6.4],
        pointUp: true,
        talk: true,
        sweat: lf >= kFlip,
        ...seq(lf, [[0, 'cheer', 'grin'], [kFlip, 'shrug', 'shock'], [kTrap, 'slump', 'sad']]),
        gaze: 'cam',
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
    case 'solution': {
      // Scene 2: Quant Price-Action Lab (Support, Resistance, Fibonacci 0.618)
      const u = ease(lf / 26);
      const bx = 0.85 - 0.35 * u;
      const bz = -50.4 + 0.55 * u;
      const kSup = Math.max(30, W('solution', 'Support'));
      const kFib = Math.max(kSup + 14, W('solution', 'Fibonacci'));
      P.push({
        who: 'boss',
        p: [bx, 0, bz],
        talk: true,
        pointUp: lf >= kSup,
        ...seq(lf, [[0, 'walk', 'smug'], [26, 'think', 'proud'], [kSup, 'point', 'happy'], [kFib, 'eureka', 'grin']]),
        gaze: 'cam',
      });
      break;
    }
    case 'rules': {
      // Scene 3: Bamboo & Cedar Discipline Dojo (3 Golden Rules)
      const k1 = Math.max(14, W('rules', 'Stoploss'));
      const k2 = Math.max(k1 + 14, W('rules', 'Confirmation'));
      P.push({
        who: 'boss',
        p: [0.5, 0, -49.85],
        talk: true,
        ...seq(lf, [[0, 'present', 'proud'], [k1, 'point', 'happy'], [k2, 'eureka', 'smirk']]),
        gaze: 'cam',
      });
      break;
    }
    case 'cta': {
      // Scene 3 finale: Daily Bank Nifty setups + Follow Reversal King!
      const k1 = Math.max(14, W('cta', 'Nifty'));
      const k2 = Math.max(k1 + 14, W('cta', 'Reversal'));
      P.push({
        who: 'boss',
        p: [0.75, 0, -49.85],
        talk: true,
        ...seq(lf, [[0, 'present', 'happy'], [k1, 'proud', 'happy'], [k2, 'eureka', 'grin']]),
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
    clock: 11.4 + f / 30 / 120,
    nStoryCars: 0,
  };
}
