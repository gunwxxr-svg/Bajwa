import {TOTAL, shotAt, W, ease, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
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

  switch (s.name) {
    case 'hook': {
      P.push({
        who: 'gamer',
        p: [-1.05, 0, -0.15],
        ...seq(lf, [[0, 'idle', 'happy'], [Math.max(14, W('hook', 'remember')), 'present', 'smirk']]),
        gaze: 'cam',
      });
      P.push({
        who: 'boss',
        p: [1.05, 0, 0.05],
        talk: true,
        ...seq(lf, [[0, 'cross', 'smug'], [Math.max(24, W('hook', 'remember') + 10), 'think', 'smug']]),
        gaze: 'cam',
      });
      break;
    }
    case 'breakout': {
      P.push({
        who: 'gamer',
        p: [-1.05, 0, -0.15],
        pointUp: true,
        talk: true,
        ...seq(lf, [[0, 'point', 'surprised'], [Math.max(14, W('breakout', 'Breakdown')), 'shrug', 'worried']]),
        gaze: [0, 2.0, -3.9],
      });
      P.push({
        who: 'boss',
        p: [1.05, 0, 0.05],
        act: 'cross',
        expr: 'smug',
        gaze: [-1.05, 1.2, -0.15],
      });
      break;
    }
    case 'trap': {
      const k1 = Math.max(12, W('trap', 'game'));
      const k2 = Math.max(k1 + 14, W('trap', 'Control'));
      P.push({
        who: 'gamer',
        p: [-1.05, 0, -0.15],
        sweat: true,
        ...seq(lf, [[0, 'idle', 'worried'], [k1, 'shrug', 'shock'], [k2, 'slump', 'sad']]),
        gaze: 'cam',
      });
      P.push({
        who: 'boss',
        p: [1.05, 0, 0.05],
        act: 'think',
        expr: 'smug',
        gaze: [-1.05, 1.2, -0.15],
      });
      break;
    }
    case 'smart': {
      const u = ease(lf / 26);
      const bx = 1.05 - 0.3 * u;
      const bz = 0.05 + 0.35 * u;
      P.push({
        who: 'boss',
        p: [bx, 0, bz],
        talk: true,
        ...seq(lf, [[0, 'walk', 'smug'], [26, 'think', 'proud'], [Math.max(34, W('smart', 'Confirmation')), 'present', 'proud']]),
        gaze: 'cam',
      });
      P.push({
        who: 'gamer',
        p: [-1.05, 0, -0.15],
        act: 'slump',
        expr: 'worried',
        gaze: [bx, 1.2, bz],
      });
      break;
    }
    case 'confirm': {
      P.push({
        who: 'boss',
        p: [0.75, 0, 0.4],
        talk: true,
        pointUp: true,
        ...seq(lf, [[0, 'present', 'happy'], [Math.max(14, W('confirm', 'right')), 'point', 'proud']]),
        gaze: 'cam',
      });
      P.push({
        who: 'gamer',
        p: [-1.05, 0, -0.15],
        act: 'idle',
        expr: 'surprised',
        gaze: [0, 2.0, -3.9],
      });
      break;
    }
    case 'king': {
      const k1 = Math.max(14, W('king', 'Control'));
      const k2 = Math.max(k1 + 16, W('king', 'Reversal'));
      P.push({
        who: 'boss',
        p: [0.75, 0, 0.4],
        talk: true,
        ...seq(lf, [[0, 'present', 'proud'], [k1, 'proud', 'happy'], [k2, 'eureka', 'grin']]),
        gaze: 'cam',
      });
      P.push({
        who: 'gamer',
        p: [-1.05, 0, -0.15],
        act: 'cheer',
        expr: 'happy',
        gaze: [0.75, 1.2, 0.4],
      });
      break;
    }
  }

  autoGaze(P, Mt);
  return {
    people: P,
    carts: [],
    extra: [],
    cars: [],
    meters: Mt,
    things: {},
    clock: 9.5 + f / 30 / 120,
    nStoryCars: 0,
  };
}
