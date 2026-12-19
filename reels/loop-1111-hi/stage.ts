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

  if (s.name === 'hook_1111') {
    const wSeven = W('hook_1111', 'गिनता');
    const wWalk = W('hook_1111', 'चला');
    P.push({
      who: 'preacher',
      p: [0.0, 0, 1.1],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'idle', 'neutral'],
        [wSeven, 'cheer', 'proud'],
        [wWalk, 'walk', 'neutral'],
      ]),
    });
  } else if (s.name === 'confront') {
    const wAmb = W('confront', 'एम्बुलेंस');
    const wSmile = W('confront', 'मुस्कुराता');
    P.push({
      who: 'cop',
      p: [-0.85, 0, 1.1],
      talk: true,
      gaze: [1.05, 1.0, 1.15],
      ...seq(lf, [
        [0, 'point', 'rage'],
        [wAmb, 'shrug', 'shock'],
      ]),
    });
    P.push({
      who: 'preacher',
      p: [1.05, 0, 1.15],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'idle', 'neutral'],
        [wSmile, 'wink', 'happy'],
      ]),
    });
  } else if (s.name === 'cameras') {
    const wThu = W('cameras', 'गुरुवार');
    P.push({
      who: 'cop',
      p: [-1.4, 0, 1.05],
      gaze: [0, 1.1, 1.15],
      ...seq(lf, [
        [0, 'think', 'worried'],
        [wThu, 'cheer', 'happy'],
      ]),
    });
    P.push({
      who: 'preacher',
      p: [0.0, 0, 1.15],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'cheer', 'neutral'],
        [wThu, 'cheer', 'proud'],
      ]),
    });
    P.push({
      who: 'rancher',
      p: [1.4, 0, 1.05],
      gaze: [0, 1.1, 1.15],
      ...seq(lf, [
        [0, 'lookSide', 'neutral'],
        [wThu, 'cheer', 'happy'],
      ]),
    });
  } else if (s.name === 'mayor') {
    const wFire = W('mayor', 'नौकरी');
    P.push({
      who: 'preacher',
      p: [-1.6, 0, 1.1],
      gaze: [0, 1.0, 1.0],
      ...seq(lf, [
        [0, 'slump', 'neutral'],
        [wFire, 'idle', 'worried'],
      ]),
    });
    P.push({
      who: 'boss',
      p: [0.0, 0, 1.05],
      talk: true,
      gaze: [-1.6, 1.0, 1.1],
      ...seq(lf, [
        [0, 'point', 'rage'],
        [wFire, 'cheer', 'rage'],
      ]),
    });
    P.push({
      who: 'woman',
      p: [1.55, 0, 1.1],
      gaze: [-1.6, 1.0, 1.1],
      ...seq(lf, [
        [0, 'shrug', 'rage'],
        [wFire, 'point', 'rage'],
      ]),
    });
  } else if (s.name === 'storm_bus') {
    const wAnimal = W('storm_bus', 'जानवर');
    P.push({
      who: 'youngman',
      p: [2.1, 0, 1.5],
      gaze: [-1.5, 0.8, -2.5],
      ...seq(lf, [
        [0, 'lookSide', 'worried'],
        [wAnimal, 'eureka', 'shock'],
      ]),
    });
  } else if (s.name === 'seven_fingers') {
    const wFing = W('seven_fingers', 'उंगलियाँ');
    P.push({
      who: 'preacher',
      p: [0.0, 0, 1.15],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'idle', 'proud'],
        [wFing, 'cheer', 'proud'],
      ]),
    });
  } else if (s.name === 'collapse') {
    const wBury = W('collapse', 'चट्टानें');
    P.push({
      who: 'preacher',
      p: [-1.4, 0, 1.3],
      gaze: [0, 1.5, -2.5],
      ...seq(lf, [
        [0, 'idle', 'neutral'],
        [wBury, 'present', 'proud'],
      ]),
    });
    P.push({
      who: 'cop',
      p: [1.65, 0, 1.5],
      gaze: [0, 1.5, -2.5],
      ...seq(lf, [
        [0, 'slump', 'shock'],
        [wBury, 'eureka', 'shock'],
      ]),
    });
  } else if (s.name === 'watch_1111') {
    const wTire = W('watch_1111', 'टायरों');
    P.push({
      who: 'cop',
      p: [-1.35, 0, 1.15],
      gaze: lf < wTire ? [-0.1, 2.5, 0.8] : [0, 0.1, 2.5],
      ...seq(lf, [
        [0, 'think', 'shock'],
        [wTire, 'point', 'surprised'],
      ]),
    });
    P.push({
      who: 'preacher',
      p: [0.25, 0, 1.15],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'idle', 'neutral'],
        [wTire, 'present', 'happy'],
      ]),
    });
    P.push({
      who: 'woman',
      p: [1.6, 0, 1.15],
      gaze: [0.25, 1.0, 1.15],
      ...seq(lf, [
        [0, 'lookSide', 'shock'],
        [wTire, 'shrug', 'surprised'],
      ]),
    });
  } else if (s.name === 'crack_listen') {
    const wShake = W('crack_listen', 'कांप');
    P.push({
      who: 'preacher',
      p: [0.0, 0, 1.15],
      sit: true,
      gaze: [-2.0, 1.0, -2.0],
      ...seq(lf, [
        [0, 'think', 'worried'],
        [wShake, 'lookSide', 'shock'],
      ]),
    });
  } else if (s.name === 'cctv_reveal') {
    const wMove = W('cctv_reveal', 'खिसक');
    P.push({
      who: 'cop',
      p: [-1.35, 0, 1.15],
      gaze: [0, 2.5, -2.5],
      ...seq(lf, [
        [0, 'think', 'worried'],
        [wMove, 'eureka', 'shock'],
      ]),
    });
    P.push({
      who: 'boss',
      p: [1.35, 0, 1.15],
      gaze: [0, 2.5, -2.5],
      ...seq(lf, [
        [0, 'idle', 'neutral'],
        [wMove, 'shrug', 'shock'],
      ]),
    });
  } else {
    const wWhy = W('ending_loop', 'वजह');
    P.push({
      who: 'preacher',
      p: [0.0, 0, 1.1],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'idle', 'proud'],
        [wWhy, 'cheer', 'proud'],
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
    clock: 11,
    nStoryCars: 0,
  };
}
