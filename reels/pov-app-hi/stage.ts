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

  // Parked cars far outside central plaza + continuous 3D traffic along LANE_W (z=14.4)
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
    const wFriend = W('hook', 'दोस्त');
    const wBehind = W('hook', 'पीठ');
    const wMind = W('hook', 'मन');
    P.push({
      who: 'youngman',
      p: [-0.15, 0, 6.65],
      talk: true,
      gaze: 'cam',
      ...seq(lf, [
        [0, 'wave', 'happy'],
        [wFriend, 'present', 'proud'],
        [wBehind, 'lookSide', 'smirk'],
        [wMind, 'shrug', 'surprised'],
      ]),
    });
    P.push({
      who: 'teen',
      p: [-1.15, 0, 6.25],
      gaze: lf < wBehind ? [-0.15, 1, 6.65] : [0.95, 1, 6.3],
      ...seq(lf, [
        [0, 'cheer', 'fake'],
        [wBehind, 'talk', 'smirk'],
        [wMind, 'wink', 'grin'],
      ]),
    });
    P.push({
      who: 'youngwoman',
      p: [0.95, 0, 6.3],
      gaze: lf < wBehind ? [-0.15, 1, 6.65] : [-1.15, 1, 6.25],
      ...seq(lf, [
        [0, 'present', 'fake'],
        [wBehind, 'lookSide', 'smirk'],
        [wMind, 'talk', 'wink'],
      ]),
    });
    P.push({
      who: 'gamer',
      p: [2.1, 0, 6.15],
      act: 'phone',
      expr: 'smirk',
      gaze: [2.1, 1, 5.2],
    });
  } else if (s.name === 'drama') {
    const wBest = W('drama', 'अच्छा');
    const wLess = W('drama', 'कम');
    const wPayback = W('drama', 'बदला');
    P.push({
      who: 'youngman',
      p: [-0.15, 0, 6.65],
      talk: true,
      gaze: 'cam',
      ...seq(lf, [
        [0, 'think', 'worried'],
        [wBest, 'present', 'happy'],
        [wLess, 'eureka', 'shock'],
        [wPayback, 'bounce', 'rage'],
      ]),
    });
    P.push({
      who: 'youngwoman',
      p: [0.95, 0, 6.3],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'idle', 'happy'],
        [wBest, 'cheer', 'grin'],
        [wLess, 'shrug', 'surprised'],
        [wPayback, 'wave', 'happy'],
      ]),
    });
    P.push({
      who: 'gamer',
      p: [1.95, 0, 6.45],
      gaze: lf < wLess ? [1.95, 1, 5.5] : [-0.15, 1, 6.65],
      ...seq(lf, [
        [0, 'phone', 'smirk'],
        [wLess, 'point', 'grin'],
        [wPayback, 'cheer', 'smug'],
      ]),
    });
    P.push({
      who: 'teen',
      p: [-1.15, 0, 6.25],
      gaze: lf < wPayback ? [-0.15, 1, 6.65] : 'cam',
      ...seq(lf, [
        [0, 'phone', 'smirk'],
        [wBest, 'lookSide', 'wink'],
        [wPayback, 'flex', 'grin'],
      ]),
    });
  } else if (s.name === 'phone') {
    const wAcct = W('phone', 'अकाउंट');
    const wStory = W('phone', 'Story');
    const wMsgs = W('phone', 'मैसेज');
    const wMind = W('phone', 'मन');
    P.push({
      who: 'youngman',
      p: [-0.2, 0, 6.65],
      talk: true,
      gaze: lf >= wAcct && lf < wMsgs ? [0.85, 1.15, 6.45] : 'cam',
      ...seq(lf, [
        [0, 'eureka', 'proud'],
        [wAcct, 'point', 'happy'],
        [wStory, 'present', 'grin'],
        [wMsgs, 'phone', 'surprised'],
        [wMind, 'cheer', 'wink'],
      ]),
    });
    P.push({
      who: 'teen',
      p: [-1.25, 0, 6.25],
      gaze: [0.85, 1.15, 6.45],
      ...seq(lf, [
        [0, 'lookSide', 'surprised'],
        [wStory, 'phone', 'happy'],
        [wMsgs, 'cheer', 'grin'],
      ]),
    });
    P.push({
      who: 'youngwoman',
      p: [1.85, 0, 6.25],
      gaze: [0.85, 1.15, 6.45],
      ...seq(lf, [
        [0, 'present', 'happy'],
        [wStory, 'phone', 'surprised'],
        [wMsgs, 'bounce', 'grin'],
      ]),
    });
    P.push({
      who: 'gamer',
      p: [2.85, 0, 6.45],
      act: 'phone',
      expr: 'happy',
      gaze: [0.85, 1.15, 6.45],
    });
  } else {
    const wDown = W('cta', 'डाउनलोड');
    const wBio = W('cta', 'Bio');
    const wAns = W('cta', 'जवाब');
    P.push({
      who: 'youngman',
      p: [-0.2, 0, 6.65],
      talk: true,
      pointUp: true,
      gaze: 'cam',
      ...seq(lf, [
        [0, 'bounce', 'happy'],
        [wDown, 'point', 'proud'],
        [wBio, 'present', 'grin'],
        [wAns, 'cheer', 'wink'],
      ]),
    });
    P.push({
      who: 'teen',
      p: [-1.2, 0, 6.25],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'wave', 'happy'],
        [wDown, 'cheer', 'grin'],
        [wAns, 'bounce', 'proud'],
      ]),
    });
    P.push({
      who: 'youngwoman',
      p: [1.85, 0, 6.25],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'present', 'happy'],
        [wDown, 'cheer', 'grin'],
        [wAns, 'wave', 'wink'],
      ]),
    });
    P.push({
      who: 'gamer',
      p: [2.85, 0, 6.45],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'cheer', 'happy'],
        [wAns, 'bounce', 'grin'],
      ]),
    });
  }

  // Far-sidewalk pedestrians on obstacle-free z=19.5..21.5 lanes (clear of hydrants/bins at z=18.75)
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
    clock: 10.4 + f / 30 / 120,
    nStoryCars: K.length,
  };
}
