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

  // Parked cars outside central plaza + continuous 3D traffic in both lanes
  const K: CarP[] = [
    {p: [-13.5, 0, 9.45], ry: Math.PI, col: '#a8443a'},
    {p: [13.5, 0, 9.45], ry: Math.PI, col: '#2f4f6a'},
    carOn([[0, -14, 11.7], [400, 12, 11.7], [900, 32, 11.7]], f, '#d0532f', 0, '#2e3c62'),
    carOn([[0, 26, 14.4], [450, 2, 14.4], [950, -24, 14.4]], f, '#2f6f73', Math.PI, '#5a3a2a'),
    carOn([[0, -32, 11.7], [600, -4, 11.7], [1100, 20, 11.7]], f, '#c9a24a', 0, '#3a4a5a'),
  ];
  const Mt: MeterP[] = [];
  const carts: CartP[] = [{p: [-5.8, 0, 5.5], ry: 0.25, fill: 0.85}];

  if (s.name === 'hook') {
    const wFriend = W('hook', 'दोस्त');
    const wBehind = W('hook', 'पीठ');
    const wMind = W('hook', 'मन');
    P.push({
      who: 'youngman',
      p: [-0.25, 0, 6.75],
      talk: true,
      gaze: 'cam',
      ...seq(lf, [
        [0, 'wave', 'happy'],
        [wFriend, 'present', 'proud'],
        [wBehind, 'lookSide', 'smirk'],
        [wMind, 'shrug', 'surprised'],
      ]),
    });
    // Friends act overly sweet at first, then turn and whisper behind his back
    P.push({
      who: 'teen',
      p: [-1.45, 0, 6.4],
      gaze: lf < wBehind ? [-0.25, 1, 6.75] : [0.95, 1, 6.35],
      ...seq(lf, [
        [0, 'cheer', 'fake'],
        [wBehind, 'talk', 'smirk'],
        [wMind, 'wink', 'grin'],
      ]),
    });
    P.push({
      who: 'youngwoman',
      p: [0.95, 0, 6.35],
      gaze: lf < wBehind ? [-0.25, 1, 6.75] : [-1.45, 1, 6.4],
      ...seq(lf, [
        [0, 'present', 'fake'],
        [wBehind, 'lookSide', 'smirk'],
        [wMind, 'talk', 'wink'],
      ]),
    });
    P.push({
      who: 'gamer',
      p: [3.2, 0, 6.3],
      act: 'phone',
      expr: 'smirk',
      gaze: [3.2, 1, 5.3],
    });
  } else if (s.name === 'drama') {
    const wBest = W('drama', 'अच्छा');
    const wLess = W('drama', 'कम');
    const wPayback = W('drama', 'बदला');
    P.push({
      who: 'youngman',
      p: [-0.25, 0, 6.75],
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
      p: [0.95, 0, 6.45],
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
      p: [2.15, 0, 6.55],
      gaze: lf < wLess ? [2.15, 1, 5.5] : [-0.25, 1, 6.75],
      ...seq(lf, [
        [0, 'phone', 'smirk'],
        [wLess, 'point', 'grin'],
        [wPayback, 'cheer', 'smug'],
      ]),
    });
    P.push({
      who: 'teen',
      p: [-1.45, 0, 6.45],
      gaze: lf < wPayback ? [-0.25, 1, 6.75] : 'cam',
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
      p: [-0.25, 0, 6.75],
      talk: true,
      gaze: lf >= wAcct && lf < wMsgs ? [1.12, 1.15, 6.45] : 'cam',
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
      p: [-1.6, 0, 6.55],
      gaze: [1.12, 1.15, 6.45],
      ...seq(lf, [
        [0, 'lookSide', 'surprised'],
        [wStory, 'phone', 'happy'],
        [wMsgs, 'cheer', 'grin'],
      ]),
    });
    P.push({
      who: 'youngwoman',
      p: [2.35, 0, 6.6],
      gaze: [1.12, 1.15, 6.45],
      ...seq(lf, [
        [0, 'present', 'happy'],
        [wStory, 'phone', 'surprised'],
        [wMsgs, 'bounce', 'grin'],
      ]),
    });
    P.push({
      who: 'gamer',
      p: [3.45, 0, 6.75],
      act: 'phone',
      expr: 'happy',
      gaze: [1.12, 1.15, 6.45],
    });
  } else {
    const wDown = W('cta', 'डाउनलोड');
    const wBio = W('cta', 'Bio');
    const wAns = W('cta', 'जवाब');
    P.push({
      who: 'youngman',
      p: [-0.25, 0, 6.75],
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
      p: [-1.55, 0, 6.55],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'wave', 'happy'],
        [wDown, 'cheer', 'grin'],
        [wAns, 'bounce', 'proud'],
      ]),
    });
    P.push({
      who: 'youngwoman',
      p: [2.35, 0, 6.6],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'present', 'happy'],
        [wDown, 'cheer', 'grin'],
        [wAns, 'wave', 'wink'],
      ]),
    });
    P.push({
      who: 'gamer',
      p: [3.45, 0, 6.75],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'cheer', 'happy'],
        [wAns, 'bounce', 'grin'],
      ]),
    });
  }

  // Far sidewalk pedestrians & distant walkers for deep 3D street life
  P.push({who: 'shopper', p: [8.0 - (f % 360) * 0.03, 0, 7.1], act: 'walk', expr: 'happy', basket: true, bg: true});
  P.push({who: 'man', p: [-9.0 + (f % 420) * 0.035, 0, 7.25], act: 'walk', expr: 'neutral', bg: true});
  P.push({who: 'grandma', p: [-2.0 + (f % 500) * 0.025, 0, 19.3], act: 'walk', expr: 'happy', bg: true});
  P.push({who: 'kid', p: [-3.5 + (f % 500) * 0.025, 0, 19.3], act: 'walk', expr: 'grin', bg: true});
  P.push({who: 'woman', p: [10.0 - (f % 460) * 0.03, 0, 19.6], act: 'walk', expr: 'happy', bg: true});
  P.push({who: 'shopper2', p: [5.0, 0, 20.1], act: 'idle', expr: 'smug', gaze: [5.0, 1, 22.0], bg: true});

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
