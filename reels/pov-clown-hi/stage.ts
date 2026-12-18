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

  if (s.name === 'hangout') {
    const wSweet = W('hangout', 'शरीफ');
    const wReal = W('hangout', 'सच');
    P.push({
      who: 'teen',
      p: [0.0, 0, 1.35],
      talk: true,
      gaze: 'cam',
      ...seq(lf, [
        [0, 'wave', 'happy'],
        [wSweet, 'present', 'smirk'],
        [wReal, 'wink', 'grin'],
      ]),
    });
    P.push({
      who: 'youngman',
      p: [-1.25, 0, 1.15],
      gaze: lf < wReal ? [0.0, 1.0, 1.35] : 'cam',
      ...seq(lf, [
        [0, 'cheer', 'fake'],
        [wReal, 'lookSide', 'smirk'],
      ]),
    });
    P.push({
      who: 'youngwoman',
      p: [1.25, 0, 1.15],
      gaze: lf < wReal ? [0.0, 1.0, 1.35] : 'cam',
      ...seq(lf, [
        [0, 'present', 'fake'],
        [wReal, 'wink', 'smirk'],
      ]),
    });
  } else if (s.name === 'backstab') {
    const wBest = W('backstab', 'अच्छा');
    const wBehind = W('backstab', 'पीछे');
    const wClown = W('backstab', 'बुराई');
    const wExp = W('backstab', 'पोल');
    P.push({
      who: 'gamer',
      p: [-1.2, 0, 1.4],
      gaze: lf < wBehind ? [0.3, 1.0, 1.1] : 'cam',
      ...seq(lf, [
        [0, 'present', 'fake'],
        [wBest, 'cheer', 'fake'],
        [wBehind, 'phone', 'smirk'],
        [wClown, 'talk', 'grin'],
        [wExp, 'eureka', 'shock'],
      ]),
    });
    P.push({
      who: 'teen',
      p: [0.3, 0, 1.1],
      talk: true,
      gaze: lf < wExp ? [-1.2, 1.0, 1.4] : 'cam',
      ...seq(lf, [
        [0, 'idle', 'happy'],
        [wBest, 'wave', 'happy'],
        [wClown, 'shrug', 'surprised'],
        [wExp, 'point', 'proud'],
      ]),
    });
    P.push({
      who: 'youngwoman',
      p: [1.55, 0, 1.25],
      gaze: [-1.2, 1.0, 1.4],
      ...seq(lf, [
        [0, 'lookSide', 'fake'],
        [wBehind, 'phone', 'smirk'],
        [wExp, 'bounce', 'surprised'],
      ]),
    });
  } else if (s.name === 'app') {
    const wLink = W('app', 'लिंक');
    const wMsgs = W('app', 'मैसेज');
    const wThink = W('app', 'सोचते');
    P.push({
      who: 'teen',
      p: [-0.55, 0, 0.9],
      talk: true,
      pointUp: true,
      gaze: lf < wThink ? [0.95, 1.25, 0.2] : 'cam',
      ...seq(lf, [
        [0, 'eureka', 'proud'],
        [wLink, 'point', 'happy'],
        [wMsgs, 'present', 'grin'],
        [wThink, 'cheer', 'wink'],
      ]),
    });
    P.push({
      who: 'youngman',
      p: [-1.75, 0, 0.7],
      gaze: [0.95, 1.25, 0.2],
      ...seq(lf, [
        [0, 'lookSide', 'surprised'],
        [wLink, 'phone', 'happy'],
        [wThink, 'bounce', 'grin'],
      ]),
    });
    P.push({
      who: 'youngwoman',
      p: [2.15, 0, 0.85],
      gaze: [0.95, 1.25, 0.2],
      ...seq(lf, [
        [0, 'present', 'happy'],
        [wMsgs, 'phone', 'surprised'],
        [wThink, 'cheer', 'grin'],
      ]),
    });
  } else {
    const wDown = W('cta', 'डाउनलोड');
    const wLuck = W('cta', 'किस्मत');
    const wTruth = W('cta', 'असली');
    P.push({
      who: 'teen',
      p: [-0.3, 0, 1.2],
      talk: true,
      pointUp: true,
      gaze: 'cam',
      ...seq(lf, [
        [0, 'bounce', 'happy'],
        [wDown, 'point', 'proud'],
        [wLuck, 'eureka', 'shock'],
        [wTruth, 'cheer', 'grin'],
      ]),
    });
    P.push({
      who: 'youngman',
      p: [-1.5, 0, 1.0],
      gaze: lf >= wLuck && lf < wTruth ? [-0.3, 1.0, 1.2] : 'cam',
      ...seq(lf, [
        [0, 'phone', 'happy'],
        [wLuck, 'shrug', 'rage'],
        [wTruth, 'cheer', 'grin'],
      ]),
    });
    P.push({
      who: 'youngwoman',
      p: [1.0, 0, 1.05],
      gaze: lf >= wLuck && lf < wTruth ? [2.15, 1.0, 1.15] : 'cam',
      ...seq(lf, [
        [0, 'phone', 'happy'],
        [wLuck, 'lookSide', 'shock'],
        [wTruth, 'wave', 'grin'],
      ]),
    });
    P.push({
      who: 'gamer',
      p: [2.15, 0, 1.15],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'phone', 'smirk'],
        [wLuck, 'slump', 'worried'],
        [wTruth, 'bounce', 'happy'],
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
    clock: 18,
    nStoryCars: 0,
  };
}
