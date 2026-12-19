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
  const Mt: MeterP[] = [];

  if (s.name === 'group_drop') {
    const wLink = W('group_drop', 'link');
    const wName = W('group_drop', 'names');
    P.push({
      who: 'teen',
      p: [-0.35, 0, 1.25],
      talk: true,
      gaze: lf < wLink ? 'cam' : [1.45, 2.0, -0.2],
      ...seq(lf, [
        [0, 'phone', 'happy'],
        [wLink, 'present', 'grin'],
        [wName, 'wink', 'proud'],
      ]),
    });
    P.push({
      who: 'youngman',
      p: [-1.55, 0, 1.05],
      gaze: [-0.35, 1.0, 1.25],
      ...seq(lf, [
        [0, 'wave', 'happy'],
        [wName, 'bounce', 'grin'],
      ]),
    });
    P.push({
      who: 'youngwoman',
      p: [0.85, 0, 1.05],
      gaze: [1.45, 2.0, -0.2],
      ...seq(lf, [
        [0, 'phone', 'happy'],
        [wName, 'lookSide', 'smirk'],
      ]),
    });
  } else if (s.name === 'replies') {
    const w1 = W('replies', 'heart');
    const w2 = W('replies', 'habits');
    const w3 = W('replies', 'girlfriend');
    P.push({
      who: 'youngman',
      p: [-1.85, 0, 1.15],
      gaze: [0.0, 1.0, 1.25],
      ...seq(lf, [
        [0, 'present', 'happy'],
        [w1, 'cheer', 'happy'],
        [w3, 'lookSide', 'shock'],
      ]),
    });
    P.push({
      who: 'teen',
      p: [0.0, 0, 1.25],
      talk: true,
      gaze: 'cam',
      ...seq(lf, [
        [0, 'phone', 'happy'],
        [w1, 'present', 'proud'],
        [w2, 'shrug', 'surprised'],
        [w3, 'eureka', 'shock'],
      ]),
    });
    P.push({
      who: 'gamer',
      p: [1.85, 0, 1.15],
      gaze: [0.0, 1.0, 1.25],
      ...seq(lf, [
        [0, 'phone', 'smirk'],
        [w2, 'point', 'grin'],
        [w3, 'wink', 'smirk'],
      ]),
    });
  } else if (s.name === 'detective') {
    const wThird = W('detective', 'number');
    P.push({
      who: 'youngman',
      p: [-1.55, 0, 0.3],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'idle', 'fake'],
        [wThird, 'shrug', 'worried'],
      ]),
    });
    P.push({
      who: 'gamer',
      p: [0.0, 0, 0.3],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'lookSide', 'smirk'],
        [wThird, 'wink', 'grin'],
      ]),
    });
    P.push({
      who: 'rancher',
      p: [1.55, 0, 0.3],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'idle', 'fake'],
        [wThird, 'lookSide', 'surprised'],
      ]),
    });
    P.push({
      who: 'teen',
      p: [0.0, 0, 1.85],
      talk: true,
      gaze: [0.0, 1.1, 0.3],
      ...seq(lf, [
        [0, 'think', 'shock'],
        [wThird, 'point', 'rage'],
      ]),
    });
  } else if (s.name === 'app_reveal') {
    const wUse = W('app_reveal', 'POV');
    const wShare = W('app_reveal', 'share');
    P.push({
      who: 'teen',
      p: [-0.95, 0, 1.15],
      talk: true,
      pointUp: true,
      gaze: lf < wShare ? [0.9, 2.0, -0.45] : 'cam',
      ...seq(lf, [
        [0, 'eureka', 'proud'],
        [wUse, 'point', 'happy'],
        [wShare, 'present', 'grin'],
      ]),
    });
    P.push({
      who: 'youngwoman',
      p: [-2.15, 0, 1.05],
      gaze: [0.9, 2.0, -0.45],
      ...seq(lf, [
        [0, 'phone', 'happy'],
        [wShare, 'cheer', 'grin'],
      ]),
    });
  } else {
    const wWarn = W('cta_rooftop', 'warn');
    const wDown = W('cta_rooftop', 'Download');
    P.push({
      who: 'gamer',
      p: [-1.55, 0, 1.1],
      sweat: true,
      gaze: 'cam',
      ...seq(lf, [
        [0, 'phone', 'worried'],
        [wWarn, 'slump', 'shock'],
        [wDown, 'bounce', 'happy'],
      ]),
    });
    P.push({
      who: 'teen',
      p: [0.0, 0, 1.25],
      talk: true,
      pointUp: true,
      gaze: 'cam',
      ...seq(lf, [
        [0, 'present', 'happy'],
        [wWarn, 'wink', 'grin'],
        [wDown, 'point', 'proud'],
      ]),
    });
    P.push({
      who: 'youngwoman',
      p: [1.55, 0, 1.1],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'phone', 'happy'],
        [wWarn, 'cheer', 'grin'],
        [wDown, 'wave', 'grin'],
      ]),
    });
  }

  autoGaze(P, Mt);
  return {
    people: P,
    carts: [],
    extra: [],
    cars: [],
    meters: Mt,
    things: {},
    clock: 19,
    nStoryCars: 0,
  };
}
