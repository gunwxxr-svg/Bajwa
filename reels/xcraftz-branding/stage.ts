import {TOTAL, shotAt} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP} from '../../engine/chars/rig';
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
  const P: PersonP[] = [];
  const Mt: MeterP[] = [];

  if (s.name === 'ben') {
    P.push({who: 'teen', p: [-2.05, 0, 0.15], act: 'present', expr: 'proud', gaze: 'cam'});
    P.push({who: 'youngman', p: [2.05, 0, 0.15], act: 'cheer', expr: 'grin', gaze: 'cam'});
  } else if (s.name === 'bhi') {
    P.push({who: 'teen', p: [-2.05, 0, 0.15], act: 'cheer', expr: 'grin', gaze: 'cam'});
    P.push({who: 'youngwoman', p: [2.05, 0, 0.15], act: 'wave', expr: 'happy', gaze: 'cam'});
  } else if (s.name === 'pen') {
    P.push({who: 'teen', p: [0, 0, 0.25], act: 'present', expr: 'proud', gaze: 'cam'});
  } else {
    P.push({who: 'teen', p: [0, 0, 0.25], act: 'cheer', expr: 'grin', gaze: 'cam'});
  }

  autoGaze(P, Mt);
  return {
    people: P,
    carts: [],
    extra: [],
    cars: [],
    meters: Mt,
    things: {},
    clock: 12,
    nStoryCars: 0,
  };
}
