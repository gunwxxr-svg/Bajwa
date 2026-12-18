import {TOTAL, shotAt, W} from '../../engine/core/clock';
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

  // Parked cars far out + continuous 3D traffic along LANE_W (z=14.4)
  const K: CarP[] = [
    {p: [-15.5, 0, 9.45], ry: Math.PI, col: '#a8443a'},
    {p: [15.5, 0, 9.45], ry: Math.PI, col: '#2f4f6a'},
    carOn([[0, 28, 14.4], [800, -2, 14.4], [1600, -32, 14.4]], f, '#2f6f73', Math.PI, '#5a3a2a'),
    carOn([[0, 48, 14.4], [800, 18, 14.4], [1600, -12, 14.4]], f, '#d0532f', Math.PI, '#2e3c62'),
    carOn([[0, 8, 14.4], [800, -22, 14.4], [1600, -52, 14.4]], f, '#c9a24a', Math.PI, '#3a4a5a'),
  ];
  const Mt: MeterP[] = [];
  const carts: CartP[] = [{p: [-5.8, 0, 5.5], ry: 0.25, fill: 0.85}];

  if (s.name === 'hook') {
    const wChar = W('hook', 'कैरेक्टर');
    const wName = W('hook', 'नाम');
    const wWho = W('hook', 'कौन');
    P.push({
      who: 'teen',
      p: [-0.15, 0, 6.65],
      talk: true,
      gaze: 'cam',
      ...seq(lf, [
        [0, 'phone', 'happy'],
        [wChar, 'present', 'proud'],
        [wName, 'cheer', 'grin'],
        [wWho, 'shrug', 'worried'],
      ]),
    });
    P.push({
      who: 'gamer',
      p: [-1.2, 0, 6.25],
      gaze: lf < wWho ? [-0.15, 1, 6.65] : 'cam',
      ...seq(lf, [
        [0, 'phone', 'happy'],
        [wChar, 'cheer', 'grin'],
        [wWho, 'think', 'surprised'],
      ]),
    });
    P.push({
      who: 'youngwoman',
      p: [0.95, 0, 6.3],
      gaze: lf < wWho ? [-0.15, 1, 6.65] : [-1.2, 1, 6.25],
      ...seq(lf, [
        [0, 'idle', 'happy'],
        [wName, 'wave', 'grin'],
        [wWho, 'shrug', 'worried'],
      ]),
    });
  } else if (s.name === 'search') {
    const wGta = W('search', 'GTA');
    const wEasy = W('search', 'आसान');
    const wNo = W('search', 'नहीं');
    P.push({
      who: 'teen',
      p: [-0.15, 0, 6.65],
      talk: true,
      gaze: lf < wEasy ? [1.05, 1.15, 5.15] : 'cam',
      ...seq(lf, [
        [0, 'type', 'happy'],
        [wGta, 'eureka', 'shock'],
        [wEasy, 'present', 'tired'],
        [wNo, 'slump', 'sad'],
      ]),
    });
    P.push({
      who: 'gamer',
      p: [-1.2, 0, 6.25],
      gaze: [-0.15, 1, 6.65],
      ...seq(lf, [
        [0, 'lookSide', 'smirk'],
        [wGta, 'cheer', 'grin'],
        [wNo, 'shrug', 'smug'],
      ]),
    });
    P.push({
      who: 'youngwoman',
      p: [0.95, 0, 6.3],
      gaze: [-0.15, 1, 6.65],
      ...seq(lf, [
        [0, 'think', 'neutral'],
        [wGta, 'bounce', 'grin'],
        [wNo, 'lookSide', 'smirk'],
      ]),
    });
  } else if (s.name === 'xsupreme') {
    const wX = W('xsupreme', 'XSUPREME');
    const w2d = W('xsupreme', '2D');
    const wHor = W('xsupreme', 'Horror');
    const wRace = W('xsupreme', 'Racing');
    const wDev = W('xsupreme', 'डेवलपमेंट');
    P.push({
      who: 'teen',
      p: [-0.15, 0, 6.65],
      talk: true,
      gaze: 'cam',
      ...seq(lf, [
        [0, 'wave', 'happy'],
        [wX, 'eureka', 'proud'],
        [w2d, 'present', 'grin'],
        [wHor, 'point', 'surprised'],
        [wRace, 'cheer', 'happy'],
        [wDev, 'proud', 'wink'],
      ]),
    });
    // XSUPREME Dev Lead presenting with pride!
    P.push({
      who: 'youngman',
      p: [0.95, 0, 6.3],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'present', 'proud'],
        [wX, 'flex', 'grin'],
        [wHor, 'present', 'happy'],
        [wDev, 'cheer', 'proud'],
      ]),
    });
    P.push({
      who: 'gamer',
      p: [-1.2, 0, 6.25],
      gaze: lf < wRace ? [0.0, 2.2, 6.0] : 'cam',
      ...seq(lf, [
        [0, 'lookSide', 'surprised'],
        [wX, 'bounce', 'grin'],
        [wRace, 'cheer', 'happy'],
      ]),
    });
    P.push({
      who: 'youngwoman',
      p: [2.0, 0, 6.4],
      gaze: lf < wRace ? [0.0, 2.2, 6.0] : 'cam',
      ...seq(lf, [
        [0, 'idle', 'happy'],
        [w2d, 'wave', 'grin'],
        [wDev, 'cheer', 'happy'],
      ]),
    });
  } else {
    const wId = W('cta', 'पहचान');
    const wWorld = W('cta', 'विजिट');
    const wEnd = W('cta', 'World');
    P.push({
      who: 'teen',
      p: [-0.15, 0, 6.65],
      talk: true,
      pointUp: true,
      gaze: 'cam',
      ...seq(lf, [
        [0, 'bounce', 'happy'],
        [wId, 'flex', 'proud'],
        [wWorld, 'point', 'grin'],
        [wEnd, 'cheer', 'wink'],
      ]),
    });
    P.push({
      who: 'youngman',
      p: [0.95, 0, 6.3],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'present', 'proud'],
        [wWorld, 'cheer', 'grin'],
        [wEnd, 'bounce', 'happy'],
      ]),
    });
    P.push({
      who: 'gamer',
      p: [-1.2, 0, 6.25],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'wave', 'happy'],
        [wWorld, 'bounce', 'grin'],
        [wEnd, 'cheer', 'proud'],
      ]),
    });
    P.push({
      who: 'youngwoman',
      p: [2.0, 0, 6.4],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'cheer', 'happy'],
        [wEnd, 'wave', 'grin'],
      ]),
    });
  }

  // Far-sidewalk pedestrians on separate obstacle-free Z lanes (z=19.5..21.5)
  P.push({who: 'shopper', p: [8.0 - (f % 600) * 0.03, 0, 19.5], act: 'walk', expr: 'happy', basket: true, bg: true});
  P.push({who: 'man', p: [-10.0 + (f % 650) * 0.03, 0, 20.0], act: 'walk', expr: 'neutral', bg: true});
  P.push({who: 'grandma', p: [-6.0 + (f % 700) * 0.025, 0, 20.5], act: 'walk', expr: 'happy', bg: true});
  P.push({who: 'kid', p: [-7.5 + (f % 700) * 0.025, 0, 21.0], act: 'walk', expr: 'grin', bg: true});
  P.push({who: 'woman', p: [7.5 - (f % 600) * 0.025, 0, 21.5], act: 'walk', expr: 'happy', bg: true});

  autoGaze(P, Mt);
  return {
    people: P,
    carts,
    extra: [],
    cars: K,
    meters: Mt,
    things: {},
    clock: 11.2 + f / 30 / 120,
    nStoryCars: K.length,
  };
}
