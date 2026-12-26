import {TOTAL, shotAt, W} from '../../engine/core/clock';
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
  const K: CarP[] = [];
  const Mt: MeterP[] = [];

  switch (s.name) {
    case 'hook':
      P.push({
        who: 'youngman',
        p: [-0.95, 0, 0.25],
        ...seq(lf, [
          [0, 'push', 'neutral'],
          [W('hook', 'holes'), 'point', 'proud'],
        ]),
        gaze: 'cam',
      });
      P.push({who: 'man', p: [-3.4, 0, -0.4], act: 'idle', expr: 'worried', gaze: [-0.95, 1.3, 0.25]});
      break;

    case 'race':
      P.push({who: 'youngman', p: [-1.0, 0, 0.3], act: 'point', expr: 'proud', gaze: [0, 1.2, -17]});
      P.push({who: 'shopper2', p: [0.6, 0, -16.8], act: 'flex', expr: 'smug', gaze: 'cam'});
      break;

    case 'boss':
      P.push({
        who: 'youngman',
        p: [-0.85, 0, 0.1],
        ...seq(lf, [
          [0, 'idle', 'neutral'],
          [W('boss', 'ruining'), 'cross', 'neutral'],
        ]),
        gaze: [0.8, 1.4, 0.2],
      });
      P.push({
        who: 'boss',
        p: [0.8, 0, 0.2],
        ...seq(lf, [
          [0, 'walk', 'angry'],
          [W('boss', 'boss'), 'point', 'rage'],
          [W('boss', 'ruining'), 'talk', 'rage'],
        ]),
        talk: lf >= W('boss', 'ruining'),
        gaze: [-0.85, 1.3, 0.1],
      });
      break;

    case 'refuse':
      P.push({
        who: 'youngman',
        p: [-0.7, 0, 0.2],
        ...seq(lf, [
          [0, 'cross', 'proud'],
          [W('refuse', 'refuses'), 'proud', 'smug'],
        ]),
        gaze: 'cam',
      });
      P.push({who: 'boss', p: [1.1, 0, -0.2], act: 'slump', expr: 'angry', gaze: [-0.7, 1.3, 0.2]});
      break;

    case 'rival':
      P.push({
        who: 'shopper2',
        p: [-0.62, 0, -16.8],
        ...seq(lf, [
          [0, 'present', 'grin'],
          [W('rival', 'solid'), 'flex', 'smug'],
        ]),
        gaze: 'cam',
      });
      P.push({
        who: 'youngwoman',
        p: [0.85, 0, -16.6],
        ...seq(lf, [
          [0, 'idle', 'happy'],
          [W('rival', 'newspapers'), 'point', 'surprised'],
        ]),
        gaze: [2.45, 2.2, -18.8],
      });
      break;

    case 'autumn':
      P.push({
        who: 'youngman',
        p: [-0.85, 0, 0.2],
        ...seq(lf, [
          [0, 'idle', 'happy'],
          [W('autumn', 'autumn'), 'present', 'proud'],
        ]),
        gaze: 'cam',
      });
      P.push({
        who: 'boss',
        p: [0.85, 0, 0.3],
        ...seq(lf, [
          [0, 'idle', 'neutral'],
          [W('autumn', 'smirks'), 'talk', 'smirk'],
        ]),
        talk: lf >= W('autumn', 'smirks'),
        gaze: [-0.85, 1.3, 0.2],
      });
      break;

    case 'sail':
      P.push({who: 'shopper2', p: [0.0, 0, -16.8], act: 'slump', expr: 'shock', gaze: 'cam'});
      break;

    case 'steady':
      P.push({who: 'youngman', p: [-0.85, 0, 0.2], act: 'cross', expr: 'proud', gaze: 'cam'});
      P.push({who: 'boss', p: [0.85, 0, 0.25], act: 'tired', expr: 'shock', gaze: 'cam'});
      break;

    case 'snap': {
      const cutLoop = lf >= W('snap', 'drills');
      if (cutLoop) {
        P.push({who: 'youngman', p: [-0.95, 0, 0.25], act: 'push', expr: 'neutral', gaze: 'cam'});
      } else {
        P.push({who: 'youngman', p: [-0.85, 0, 0.2], act: 'idle', expr: 'proud', gaze: [0, 0, -17]});
      }
      break;
    }
  }

  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: K, meters: Mt, things: {}, clock: 9 + f / 30 / 120, nStoryCars: 0};
}
