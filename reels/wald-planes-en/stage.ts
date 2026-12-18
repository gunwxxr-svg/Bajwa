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

  if (s.name === 'hangar') {
    const wBullet = W('hangar', 'bullet');
    const wArmor = W('hangar', 'armor');
    P.push({
      who: 'prof',
      p: [-1.7, 0, 2.0],
      talk: true,
      gaze: lf < wArmor ? [0.0, 0.9, -0.5] : [1.1, 1.0, 2.1],
      ...seq(lf, [
        [0, 'think', 'neutral'],
        [wBullet, 'present', 'neutral'],
        [wArmor, 'point', 'proud'],
      ]),
    });
    P.push({
      who: 'boss',
      p: [1.1, 0, 2.1],
      gaze: [-1.7, 1.0, 2.0],
      ...seq(lf, [
        [0, 'cross', 'neutral'],
        [wArmor, 'shrug', 'surprised'],
      ]),
    });
    P.push({
      who: 'cop',
      p: [2.2, 0, 1.8],
      gaze: [-1.7, 1.0, 2.0],
      ...seq(lf, [
        [0, 'idle', 'neutral'],
        [wArmor, 'lookSide', 'worried'],
      ]),
    });
  } else if (s.name === 'warroom') {
    const wLaugh = W('warroom', 'laughing');
    const wWings = W('warroom', 'wings');
    const wHoles = W('warroom', 'holes');
    P.push({
      who: 'boss',
      p: [0.0, 0, 1.35],
      gaze: lf < wWings ? [-2.35, 1.0, 0.15] : [0, 1.0, 0],
      ...seq(lf, [
        [0, 'idle', 'shock'],
        [wLaugh, 'cheer', 'grin'],
        [wWings, 'present', 'smug'],
        [wHoles, 'point', 'proud'],
      ]),
    });
    P.push({
      who: 'rancher',
      p: [1.35, 0, 1.15],
      gaze: [0, 1.0, 0],
      ...seq(lf, [
        [0, 'idle', 'neutral'],
        [wLaugh, 'bounce', 'grin'],
        [wHoles, 'flex', 'smug'],
      ]),
    });
    P.push({
      who: 'cop',
      p: [-1.35, 0, 1.15],
      gaze: [0, 1.0, 0],
      ...seq(lf, [
        [0, 'cross', 'neutral'],
        [wLaugh, 'cheer', 'happy'],
        [wHoles, 'present', 'smug'],
      ]),
    });
    P.push({
      who: 'prof',
      p: [-2.35, 0, 0.15],
      gaze: [0.0, 1.0, 1.35],
      ...seq(lf, [
        [0, 'think', 'neutral'],
        [wHoles, 'lookSide', 'tired'],
      ]),
    });
  } else if (s.name === 'chalk') {
    const wEng = W('chalk', 'engine');
    const wCock = W('chalk', 'cockpit');
    const wSpy = W('chalk', 'spy');
    P.push({
      who: 'prof',
      p: [-1.35, 0, -0.35],
      talk: true,
      pointUp: true,
      gaze: lf < wSpy ? [0.0, 1.85, -1.85] : [1.65, 1.0, 0.55],
      ...seq(lf, [
        [0, 'eureka', 'neutral'],
        [wEng, 'point', 'proud'],
        [wCock, 'present', 'happy'],
        [wSpy, 'idle', 'neutral'],
      ]),
    });
    P.push({
      who: 'cop',
      p: [1.65, 0, 0.55],
      gaze: [-1.35, 1.0, -0.35],
      ...seq(lf, [
        [0, 'cross', 'smirk'],
        [wEng, 'lookSide', 'surprised'],
        [wSpy, 'point', 'angry'],
      ]),
    });
    P.push({
      who: 'boss',
      p: [2.65, 0, 0.35],
      gaze: [-1.35, 1.0, -0.35],
      ...seq(lf, [
        [0, 'think', 'neutral'],
        [wSpy, 'shrug', 'worried'],
      ]),
    });
  }
  // 'ocean' and 'finale' are pure 3D underwater & aerial sequences (P stays empty!)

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
