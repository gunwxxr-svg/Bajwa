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

  if (s.name === 'hook') {
    const cxE = -8 + f * 0.25;
    const cxW = 8 - f * 0.25;
    cars.push(
      {p: [cxE, 0, LANE_E], ry: 0, col: '#c8432a', spin: f * 0.25},
      {p: [cxW, 0, LANE_W], ry: Math.PI, col: '#2f6f73', spin: f * 0.25},
      {p: [-9.5, 0, 9.45], ry: 0, col: '#2a5f9a'},
      {p: [9.5, 0, 9.45], ry: 0, col: '#e9b64a'},
    );
  }

  switch (s.name) {
    case 'hook': {
      const k1 = Math.max(12, W('hook', 'accounts'));
      P.push({
        who: 'gamer',
        p: [-1.05, 0, 6.4],
        ...seq(lf, [[0, 'shrug', 'worried'], [k1, 'slump', 'shock']]),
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
    case 'revenge': {
      const k1 = Math.max(12, W('revenge', 'revenge'));
      P.push({
        who: 'gamer',
        p: [0.0, 0, -50.2],
        sweat: true,
        talk: true,
        pointUp: true,
        ...seq(lf, [[0, 'idle', 'worried'], [k1, 'point', 'shock']]),
        gaze: 'cam',
      });
      break;
    }
    case 'double': {
      const k1 = Math.max(12, W('double', 'Double'));
      const k2 = Math.max(k1 + 16, W('double', 'wipes'));
      P.push({
        who: 'gamer',
        p: [0.0, 0, -50.2],
        sweat: true,
        ...seq(lf, [[0, 'shrug', 'worried'], [k1, 'point', 'shock'], [k2, 'slump', 'sad']]),
        gaze: 'cam',
      });
      break;
    }
    case 'rule': {
      const u = ease(lf / 24);
      const bx = 0.85 - 0.35 * u;
      const bz = -50.4 + 0.55 * u;
      const k1 = Math.max(30, W('rule', 'screen'));
      P.push({
        who: 'boss',
        p: [bx, 0, bz],
        talk: true,
        ...seq(lf, [[0, 'walk', 'smug'], [24, 'present', 'proud'], [k1, 'point', 'proud']]),
        gaze: 'cam',
      });
      break;
    }
    case 'capital': {
      const k1 = Math.max(14, W('capital', 'capital'));
      P.push({
        who: 'boss',
        p: [0.5, 0, -49.85],
        talk: true,
        ...seq(lf, [[0, 'think', 'happy'], [k1, 'present', 'proud']]),
        gaze: 'cam',
      });
      break;
    }
    case 'cta': {
      const k1 = Math.max(14, W('cta', 'comment'));
      const k2 = Math.max(k1 + 16, W('cta', 'Reversal'));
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
    clock: 10.4 + f / 30 / 120,
    nStoryCars: 0,
  };
}
