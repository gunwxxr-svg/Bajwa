import {TOTAL, shotAt, W, ease, type V3} from '../../engine/core/clock';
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

  if (s.name === 'hook' || s.name === 'breakout') {
    const cxE = -24 + ((f * 0.24) % 60);
    const cxW = 24 - ((f * 0.22) % 60);
    cars.push(
      {p: [cxE, 0, LANE_E], ry: 0, col: '#c8432a', spin: f * 0.24},
      {p: [cxW, 0, LANE_W], ry: Math.PI, col: '#2f6f73', spin: f * 0.22},
      {p: [-9.5, 0, 9.45], ry: 0, col: '#2a5f9a'},
      {p: [9.5, 0, 9.45], ry: 0, col: '#e9b64a'},
    );
  }

  switch (s.name) {
    case 'hook': {
      // Scene 1: Downtown Financial Street sidewalk in front of Exchange Plaza
      const k1 = Math.max(14, W('hook', 'याद'));
      P.push({
        who: 'gamer',
        p: [-1.05, 0, 6.4],
        ...seq(lf, [[0, 'idle', 'happy'], [k1, 'present', 'smirk']]),
        gaze: 'cam',
      });
      P.push({
        who: 'boss',
        p: [1.05, 0, 6.5],
        talk: true,
        ...seq(lf, [[0, 'cross', 'smug'], [k1 + 10, 'think', 'smug']]),
        gaze: 'cam',
      });
      break;
    }
    case 'breakout': {
      // Scene 1 continued: Street-level reaction to fake breakout & breakdown
      P.push({
        who: 'gamer',
        p: [-1.05, 0, 6.4],
        pointUp: true,
        talk: true,
        ...seq(lf, [[0, 'point', 'surprised'], [Math.max(14, W('breakout', 'Breakdown')), 'shrug', 'worried']]),
        gaze: [0, 3.6, 4.2],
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
    case 'trap': {
      // Scene 2: Night Panic Trader Apartment (z = -50)
      const k1 = Math.max(12, W('trap', 'खेल'));
      const k2 = Math.max(k1 + 14, W('trap', 'Control'));
      P.push({
        who: 'gamer',
        p: [0.0, 0, -50.2],
        sweat: true,
        ...seq(lf, [[0, 'idle', 'worried'], [k1, 'shrug', 'shock'], [k2, 'slump', 'sad']]),
        gaze: 'cam',
      });
      break;
    }
    case 'smart': {
      // Scene 3: Sunlit Master Command Study (z = -50)
      const u = ease(lf / 26);
      const bx = 0.85 - 0.35 * u;
      const bz = -50.4 + 0.55 * u;
      P.push({
        who: 'boss',
        p: [bx, 0, bz],
        talk: true,
        ...seq(lf, [[0, 'walk', 'smug'], [26, 'think', 'proud'], [Math.max(34, W('smart', 'Confirmation')), 'present', 'proud']]),
        gaze: 'cam',
      });
      break;
    }
    case 'confirm': {
      // Scene 3 continued: Reverse angle crisp confirmation gesture
      P.push({
        who: 'boss',
        p: [0.5, 0, -49.85],
        talk: true,
        pointUp: true,
        ...seq(lf, [[0, 'present', 'happy'], [Math.max(14, W('confirm', 'सही')), 'point', 'proud']]),
        gaze: 'cam',
      });
      break;
    }
    case 'king': {
      // Scene 3 finale: Tight hero push-in then sweeping 3D zoom-out reveal with both hosts
      const k1 = Math.max(14, W('king', 'Control'));
      const k2 = Math.max(k1 + 16, W('king', 'Reversal'));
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
    clock: 10.2 + f / 30 / 120,
    nStoryCars: 0,
  };
}
