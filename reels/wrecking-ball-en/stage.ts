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

  if (s.name === 'hook') {
    const wWreck = W('hook', 'wrecking');
    P.push({
      who: 'teen',
      p: [0.0, 0, 1.35],
      talk: true,
      gaze: [0, 3.85, -1.2],
      ...seq(lf, [
        [0, 'idle', 'proud'],
        [wWreck, 'present', 'happy'],
      ]),
    });
  } else if (s.name === 'inspector') {
    const wLaugh = W('inspector', 'laughs');
    const wPen = W('inspector', 'pen');
    P.push({
      who: 'judge',
      p: [-0.85, 0, 0.85],
      talk: true,
      gaze: lf < wLaugh ? [0.1, 0.9, -0.45] : 'cam',
      ...seq(lf, [
        [0, 'think', 'smirk'],
        [wLaugh, 'bounce', 'grin'],
        [wPen, 'shrug', 'grin'],
      ]),
    });
    P.push({
      who: 'teen',
      p: [1.15, 0, 0.9],
      gaze: [-0.85, 1.0, 0.85],
      ...seq(lf, [
        [0, 'idle', 'neutral'],
        [wLaugh, 'lookSide', 'worried'],
      ]),
    });
  } else if (s.name === 'nickname') {
    const wPend = W('nickname', 'pendulum');
    P.push({
      who: 'judge',
      p: [-1.05, 0, 0.95],
      talk: true,
      gaze: [1.05, 1.0, 0.95],
      ...seq(lf, [
        [0, 'point', 'rage'],
        [wPend, 'shrug', 'grin'],
      ]),
    });
    P.push({
      who: 'teen',
      p: [1.05, 0, 0.95],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'idle', 'neutral'],
        [wPend, 'think', 'worried'],
      ]),
    });
  } else if (s.name === 'rivals') {
    const wStiff = W('rivals', 'stiff');
    P.push({
      who: 'teen',
      p: [2.0, 0, 1.7],
      gaze: [0, 2.5, -2.5],
      ...seq(lf, [
        [0, 'present', 'neutral'],
        [wStiff, 'lookSide', 'worried'],
      ]),
    });
  } else if (s.name === 'storm80') {
    const wRip = W('storm80', 'rip');
    P.push({
      who: 'youngman',
      p: [-1.25, 0, 1.1],
      gaze: [1.45, 2.1, -1.4],
      ...seq(lf, [
        [0, 'slump', 'worried'],
        [wRip, 'lookSide', 'shock'],
      ]),
    });
    P.push({
      who: 'cop',
      p: [1.35, 0, 1.15],
      gaze: 'cam',
      ...seq(lf, [
        [0, 'tired', 'worried'],
        [wRip, 'eureka', 'shock'],
      ]),
    });
  } else if (s.name === 'storm100') {
    const wPop = W('storm100', 'popping');
    P.push({
      who: 'man',
      p: [-1.35, 0, 1.25],
      gaze: [0, 3.0, -2.9],
      ...seq(lf, [
        [0, 'tired', 'worried'],
        [wPop, 'eureka', 'shock'],
      ]),
    });
    P.push({
      who: 'woman',
      p: [1.35, 0, 1.25],
      gaze: [0, 3.0, -2.9],
      ...seq(lf, [
        [0, 'slump', 'worried'],
        [wPop, 'shrug', 'shock'],
      ]),
    });
  } else if (s.name === 'storm130') {
    const wWakes = W('storm130', 'wakes');
    P.push({
      who: 'teen',
      p: [1.45, 0, 1.2],
      talk: true,
      pointUp: true,
      gaze: lf < wWakes ? [0, 3.2, -2.5] : [0, 3.8, -1.2],
      ...seq(lf, [
        [0, 'lookSide', 'shock'],
        [wWakes, 'point', 'proud'],
      ]),
    });
  } else if (s.name === 'physics') {
    const wUpright = W('physics', 'upright');
    P.push({
      who: 'teen',
      p: [-1.95, 0, 1.15],
      talk: true,
      pointUp: true,
      gaze: [0.65, 2.8, -1.6],
      ...seq(lf, [
        [0, 'point', 'proud'],
        [wUpright, 'present', 'happy'],
      ]),
    });
  } else if (s.name === 'car') {
    const wBrakes = W('car', 'brakes');
    const wSeat = W('car', 'seat');
    P.push({
      who: 'youngman',
      p: [0.0, 0.14, 0.85],
      sit: true,
      inCar: true,
      gaze: [0, 1.0, -1.5],
      ...seq(lf, [
        [0, 'idle', 'happy'],
        [wBrakes, 'slump', 'shock'],
        [wSeat, 'flex', 'grin'],
      ]),
    });
  } else if (s.name === 'morning') {
    const wGlass = W('morning', 'glass');
    P.push({
      who: 'cop',
      p: [-1.35, 0, 1.1],
      gaze: [0, 0.1, -0.5],
      ...seq(lf, [
        [0, 'slump', 'worried'],
        [wGlass, 'think', 'shock'],
      ]),
    });
    P.push({
      who: 'woman',
      p: [1.35, 0, 1.1],
      gaze: [-0.5, 0.1, -0.5],
      ...seq(lf, [
        [0, 'lookSide', 'worried'],
        [wGlass, 'shrug', 'shock'],
      ]),
    });
  } else {
    const wCoffee = W('coffee', 'coffee');
    P.push({
      who: 'judge',
      p: [-0.85, 0, 1.05],
      gaze: [0.55, 0.9, 1.15],
      ...seq(lf, [
        [0, 'think', 'shock'],
        [wCoffee, 'idle', 'shock'],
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
