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

  if (s.name === 'hook' || s.name === 'fakeout') {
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
      // Scene 1: Downtown Financial Bank Plaza
      const k1 = Math.max(14, W('hook', 'समझे'));
      P.push({
        who: 'youngman',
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
    case 'fakeout': {
      // Scene 1 continued: Fake breakout pull -> sudden direction flip
      P.push({
        who: 'youngman',
        p: [-1.05, 0, 6.4],
        pointUp: true,
        talk: true,
        sweat: lf >= Math.max(14, W('fakeout', 'Direction')),
        ...seq(lf, [[0, 'cheer', 'grin'], [Math.max(14, W('fakeout', 'Direction')), 'shrug', 'shock']]),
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
    case 'patience': {
      // Scene 2: Brick & Espresso Strategy Lounge (z = -50)
      const u = ease(lf / 26);
      const bx = 0.85 - 0.35 * u;
      const bz = -50.4 + 0.55 * u;
      P.push({
        who: 'boss',
        p: [bx, 0, bz],
        talk: true,
        ...seq(lf, [[0, 'walk', 'smug'], [26, 'think', 'proud'], [Math.max(34, W('patience', 'Red')), 'present', 'proud']]),
        gaze: 'cam',
      });
      break;
    }
    case 'setup': {
      // Scene 2 continued: Support, Resistance, Trendline & Confirmation setup
      const k1 = Math.max(12, W('setup', 'Trendline'));
      const k2 = Math.max(k1 + 14, W('setup', 'Confirmation'));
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
    case 'decision': {
      // Scene 3: Sunlit Institutional Trading Gallery (z = -50)
      P.push({
        who: 'boss',
        p: [0.65, 0, -49.85],
        talk: true,
        ...seq(lf, [[0, 'present', 'proud'], [Math.max(14, W('decision', 'फैसला')), 'proud', 'happy']]),
        gaze: 'cam',
      });
      break;
    }
    case 'king': {
      // Scene 3 finale: Low-angle hero CU -> 3D pullpush zoom-out FS reveal
      const k1 = Math.max(10, W('king', 'Disciplined'));
      const k2 = Math.max(k1 + 12, W('king', 'REVERSAL'));
      P.push({
        who: 'boss',
        p: [0.75, 0, -49.85],
        talk: true,
        ...seq(lf, [[0, 'present', 'proud'], [k1, 'proud', 'happy'], [k2, 'eureka', 'grin']]),
        gaze: 'cam',
      });
      P.push({
        who: 'youngman',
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
    clock: 14.2 + f / 30 / 120,
    nStoryCars: 0,
  };
}
