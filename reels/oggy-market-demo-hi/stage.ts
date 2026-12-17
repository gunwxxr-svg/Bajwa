import {TOTAL, shotAt} from '../../engine/core/clock';
import {autoGaze, carOn} from '../../engine/core/staging';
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
  const K: CarP[] = [
    {p: [-7.5, 0, 9.45], ry: Math.PI, col: '#a8443a'},
    {p: [8.5, 0, 9.45], ry: Math.PI, col: '#2f4f6a'},
    carOn([[0, 2.0, 11.7], [130, 18.0, 11.7]], lf, '#d0532f', 0, '#2e3c62'),
    carOn([[0, 19.0, 14.4], [130, 2.0, 14.4]], lf, '#2f6f73', Math.PI, '#5a3a2a'),
  ];
  const Mt: MeterP[] = [];
  const carts: CartP[] = [{p: [3.2, 0, 5.6], ry: -0.25, fill: 0.9}];

  // Main speaking character (Oggy voice) on the bustling market sidewalk
  P.push({
    who: 'youngman',
    p: [0.4, 0, 6.7],
    talk: true,
    gaze: 'cam',
    ...seq(lf, [[0, 'present', 'surprised'], [20, 'point', 'happy'], [44, 'cheer', 'grin']]),
  });

  // Busy market shoppers on near and far sidewalks (well clear of camera ray and each other)
  P.push({who: 'woman', p: [2.6 + lf * 0.035, 0, 6.1], act: 'walk', expr: 'happy'});
  P.push({who: 'shopper', p: [10.5 - lf * 0.032, 0, 6.7], act: 'walk', expr: 'happy', basket: true});
  P.push({who: 'man', p: [8.8 - lf * 0.04, 0, 7.2], act: 'walk', expr: 'neutral'});
  P.push({who: 'gamer', p: [6.2, 0, 5.15], act: 'lookSide', expr: 'happy', gaze: [6.2, 1.0, 4.2]});
  P.push({who: 'grandma', p: [4.5 + lf * 0.025, 0, 19.2], act: 'walk', expr: 'happy', bg: true});
  P.push({who: 'kid', p: [6.2 + lf * 0.025, 0, 19.2], act: 'walk', expr: 'grin', bg: true});
  P.push({who: 'shopper2', p: [3.0, 0, 19.6], act: 'idle', expr: 'smug', gaze: [3.0, 1.0, 22.0], bg: true});

  autoGaze(P, Mt);
  return {
    people: P,
    carts,
    extra: [],
    cars: K,
    meters: Mt,
    things: {},
    clock: 10.5 + f / 30 / 120,
    nStoryCars: K.length,
  };
}
