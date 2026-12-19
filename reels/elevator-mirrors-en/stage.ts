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

  if (s.name === 'lobby_wait') {
    const wSlow = W('lobby_wait', 'slow');
    const wWire = W('lobby_wait', 'wire');
    P.push({
      who: 'man',
      p: [-1.25, 0, 1.05],
      gaze: lf < wWire ? [-1.6, 1.5, -3.4] : 'cam',
      ...seq(lf, [
        [0, 'tired', 'worried'],
        [wSlow, 'shrug', 'rage'],
        [wWire, 'lookSide', 'surprised'],
      ]),
    });
    P.push({
      who: 'woman',
      p: [-0.05, 0, 1.2],
      gaze: lf < wWire ? [1.6, 1.5, -3.4] : 'cam',
      ...seq(lf, [
        [0, 'phone', 'rage'],
        [wSlow, 'slump', 'worried'],
        [wWire, 'eureka', 'surprised'],
      ]),
    });
    P.push({
      who: 'boss',
      p: [1.3, 0, 1.15],
      talk: true,
      gaze: 'cam',
      ...seq(lf, [
        [0, 'think', 'worried'],
        [wSlow, 'lookSide', 'shock'],
        [wWire, 'eureka', 'proud'],
      ]),
    });
  } else if (s.name === 'boardroom') {
    const wPack = W('boardroom', 'packing');
    const wIntern = W('boardroom', 'intern');
    const wMirrors = W('boardroom', 'mirrors');
    const wLaugh = W('boardroom', 'laughed');
    const wCables = W('boardroom', 'cables');
    P.push({
      who: 'judge',
      p: [-1.5, 0, 1.3],
      gaze: lf < wLaugh ? [1.95, 1.0, 1.2] : 'cam',
      ...seq(lf, [
        [0, 'think', 'neutral'],
        [wPack, 'shrug', 'worried'],
        [wMirrors, 'lookSide', 'surprised'],
        [wLaugh, 'cheer', 'grin'],
        [wCables, 'point', 'smirk'],
      ]),
    });
    P.push({
      who: 'prof',
      p: [-0.3, 0, 0.85],
      gaze: lf < wIntern ? [0.85, 1.0, 1.05] : [1.95, 1.0, 1.2],
      ...seq(lf, [
        [0, 'present', 'neutral'],
        [wPack, 'talk', 'worried'],
        [wLaugh, 'bounce', 'grin'],
      ]),
    });
    P.push({
      who: 'boss',
      p: [0.85, 0, 1.05],
      gaze: lf < wIntern ? [-0.3, 1.0, 0.85] : [1.95, 1.0, 1.2],
      ...seq(lf, [
        [0, 'slump', 'worried'],
        [wPack, 'think', 'shock'],
        [wMirrors, 'lookSide', 'surprised'],
      ]),
    });
    P.push({
      who: 'teen',
      p: [1.95, 0, 1.2],
      talk: true,
      pointUp: true,
      gaze: lf < wMirrors ? [0.85, 1.0, 1.05] : 'cam',
      ...seq(lf, [
        [0, 'idle', 'neutral'],
        [wIntern, 'wave', 'happy'],
        [wMirrors, 'point', 'proud'],
        [wLaugh, 'shrug', 'worried'],
      ]),
    });
  } else if (s.name === 'mirrors_install') {
    const wComp = W('mirrors_install', 'complaints');
    const wWeek = W('mirrors_install', 'week');
    const wMonth = W('mirrors_install', 'month');
    const wThanks = W('mirrors_install', 'thanking');
    P.push({
      who: 'woman',
      p: [-1.45, 0, 1.05],
      gaze: lf < wMonth ? [-2.35, 1.5, -2.9] : [0.2, 1.0, 1.2],
      ...seq(lf, [
        [0, 'present', 'neutral'],
        [wWeek, 'wink', 'happy'],
        [wThanks, 'cheer', 'grin'],
      ]),
    });
    P.push({
      who: 'boss',
      p: [0.15, 0, 1.2],
      talk: true,
      gaze: 'cam',
      ...seq(lf, [
        [0, 'slump', 'worried'],
        [wComp, 'think', 'shock'],
        [wWeek, 'lookSide', 'surprised'],
        [wMonth, 'eureka', 'happy'],
        [wThanks, 'wave', 'proud'],
      ]),
    });
    P.push({
      who: 'youngman',
      p: [1.5, 0, 1.05],
      gaze: lf < wMonth ? [2.35, 1.5, -2.9] : 'cam',
      ...seq(lf, [
        [0, 'idle', 'happy'],
        [wWeek, 'bounce', 'happy'],
        [wThanks, 'cheer', 'grin'],
      ]),
    });
  } else if (s.name === 'psychology') {
    const wEmpty = W('psychology', 'nothing');
    const wMirror = W('psychology', 'mirror');
    const wHair = W('psychology', 'hair');
    const wSneak = W('psychology', 'sneak');
    P.push({
      who: 'youngwoman',
      p: [-1.15, 0, 0.95],
      gaze: [0, 1.6, -2.2],
      ...seq(lf, [
        [0, 'tired', 'worried'],
        [wMirror, 'present', 'happy'],
        [wHair, 'bounce', 'grin'],
        [wSneak, 'wink', 'happy'],
      ]),
    });
    P.push({
      who: 'teen',
      p: [0.25, 0, 1.3],
      talk: true,
      pointUp: true,
      gaze: 'cam',
      ...seq(lf, [
        [0, 'present', 'happy'],
        [wEmpty, 'shrug', 'worried'],
        [wMirror, 'point', 'proud'],
        [wSneak, 'wink', 'grin'],
      ]),
    });
    P.push({
      who: 'youngman',
      p: [1.45, 0, 0.95],
      gaze: lf < wSneak ? [0, 1.6, -2.2] : [-1.15, 1.1, 0.95],
      ...seq(lf, [
        [0, 'slump', 'worried'],
        [wMirror, 'flex', 'proud'],
        [wSneak, 'lookSide', 'smirk'],
      ]),
    });
  } else {
    const wForever = W('finale', 'forever');
    const wSelf = W('finale', 'yourself');
    const wBlink = W('finale', 'blink');
    P.push({
      who: 'youngman',
      p: [-1.35, 0, 1.05],
      gaze: lf < wSelf ? [-1.7, 1.8, -2.5] : 'cam',
      ...seq(lf, [
        [0, 'tired', 'worried'],
        [wForever, 'slump', 'worried'],
        [wBlink, 'eureka', 'happy'],
      ]),
    });
    P.push({
      who: 'teen',
      p: [0.0, 0, 1.25],
      talk: true,
      pointUp: true,
      gaze: 'cam',
      ...seq(lf, [
        [0, 'present', 'neutral'],
        [wSelf, 'point', 'proud'],
        [wBlink, 'cheer', 'grin'],
      ]),
    });
    P.push({
      who: 'youngwoman',
      p: [1.35, 0, 1.05],
      gaze: lf < wSelf ? [1.7, 1.8, -2.5] : 'cam',
      ...seq(lf, [
        [0, 'present', 'happy'],
        [wBlink, 'bounce', 'grin'],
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
