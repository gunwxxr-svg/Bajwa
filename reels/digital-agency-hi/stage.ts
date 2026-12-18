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
        p: [-1.0, 0, -0.1],
        talk: true,
        ...seq(lf, [[0, 'present', 'happy'], [Math.max(14, W('hook', 'Website')), 'point', 'surprised']]),
        gaze: 'cam',
      });
      P.push({
        who: 'youngwoman',
        p: [1.0, 0, 0.1],
        ...seq(lf, [[0, 'idle', 'happy'], [Math.max(16, W('hook', 'Gaming')), 'cheer', 'grin']]),
        gaze: 'cam',
      });
      break;
    }
    case 'services': {
      const kGame = Math.max(14, W('services', 'Game'));
      const kMeta = Math.max(kGame + 12, W('services', 'Meta'));
      P.push({
        who: 'gamer',
        p: [-1.0, 0, -0.1],
        talk: true,
        pointUp: true,
        ...seq(lf, [[0, 'present', 'proud'], [kGame, 'point', 'happy'], [kMeta, 'eureka', 'grin']]),
        gaze: 'cam',
      });
      P.push({
        who: 'youngwoman',
        p: [1.0, 0, 0.1],
        act: 'idle',
        expr: 'happy',
        gaze: [-1.0, 1.2, -0.1],
      });
      break;
    }
    case 'build': {
      const u = ease(lf / 24);
      const yx = 1.0 - 0.25 * u;
      const yz = 0.1 + 0.3 * u;
      P.push({
        who: 'youngwoman',
        p: [yx, 0, yz],
        talk: true,
        ...seq(lf, [[0, 'walk', 'happy'], [24, 'present', 'proud'], [Math.max(34, W('build', 'Instagram')), 'cheer', 'grin']]),
        gaze: 'cam',
      });
      P.push({
        who: 'gamer',
        p: [-1.0, 0, -0.1],
        act: 'idle',
        expr: 'happy',
        gaze: [yx, 1.2, yz],
      });
      break;
    }
    case 'paid': {
      P.push({
        who: 'gamer',
        p: [-1.0, 0, -0.1],
        talk: true,
        ...seq(lf, [[0, 'idle', 'neutral'], [Math.max(14, W('paid', 'Payment')), 'present', 'proud']]),
        gaze: 'cam',
      });
      P.push({
        who: 'youngwoman',
        p: [0.75, 0, 0.4],
        act: 'cross',
        expr: 'happy',
        gaze: [-1.0, 1.2, -0.1],
      });
      break;
    }
    case 'cta': {
      const k1 = Math.max(16, W('cta', 'Amazing'));
      P.push({
        who: 'gamer',
        p: [-0.95, 0, 0.15],
        talk: true,
        ...seq(lf, [[0, 'present', 'happy'], [k1, 'cheer', 'grin']]),
        gaze: 'cam',
      });
      P.push({
        who: 'youngwoman',
        p: [0.95, 0, 0.15],
        talk: true,
        ...seq(lf, [[0, 'wave', 'happy'], [k1, 'eureka', 'grin']]),
        gaze: 'cam',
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
    clock: 10.5 + f / 30 / 120,
    nStoryCars: 0,
  };
}
