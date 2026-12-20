import {TOTAL, shotAt, ease} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';

export {TOTAL, shotAt};

export type Stage = {
  people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[];
  meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
};

export function stage(f: number): Stage {
  const s = shotAt(f); const lf = s.lf;
  const P: PersonP[] = []; const Mt: MeterP[] = [];

  switch (s.name) {
    case 'hook': {
      P.push({who: 'gamer', p: [-0.95, 0, -50.1], sweat: true, ...seq(lf, [[0, 'idle', 'shock'], [45, 'slump', 'sad']]), gaze: 'cam'});
      P.push({who: 'boss', p: [0.95, 0, -50.0], talk: true, ...seq(lf, [[0, 'cross', 'smug'], [45, 'present', 'proud']]), gaze: 'cam'});
      break;
    }
    case 'twist': {
      P.push({who: 'gamer', p: [0.0, 0, -50.2], sweat: true, talk: true, ...seq(lf, [[0, 'think', 'worried'], [120, 'point', 'shock']]), gaze: 'cam'});
      break;
    }
    case 'greed': {
      P.push({who: 'gamer', p: [0.0, 0, -50.2], talk: true, ...seq(lf, [[0, 'point', 'grin'], [180, 'shrug', 'worried'], [320, 'slump', 'sad']]), gaze: 'cam'});
      break;
    }
    case 'fear': {
      P.push({who: 'gamer', p: [0.0, 0, -50.2], sweat: true, talk: true, ...seq(lf, [[0, 'shrug', 'worried'], [190, 'point', 'shock'], [320, 'slump', 'sad']]), gaze: 'cam'});
      break;
    }
    case 'ego': {
      P.push({who: 'gamer', p: [0.0, 0, -50.2], sweat: true, talk: true, ...seq(lf, [[0, 'cross', 'smug'], [140, 'point', 'shock'], [280, 'slump', 'sad']]), gaze: 'cam'});
      break;
    }
    case 'solution': {
      const u = ease(lf / 22);
      P.push({who: 'boss', p: [0.9 - 0.35 * u, 0, -50.35 + 0.5 * u], talk: true, ...seq(lf, [[0, 'walk', 'smug'], [22, 'present', 'proud'], [180, 'point', 'happy']]), gaze: 'cam'});
      break;
    }
    case 'cta': {
      P.push({who: 'boss', p: [0.75, 0, -49.85], talk: true, ...seq(lf, [[0, 'present', 'proud'], [150, 'eureka', 'grin']]), gaze: 'cam'});
      P.push({who: 'gamer', p: [-0.95, 0, -50.05], act: 'cheer', expr: 'happy', gaze: [0.75, 1.2, -49.85]});
      break;
    }
  }

  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: [], meters: Mt, things: {}, clock: 10.8 + f / 30 / 120, nStoryCars: 0};
}
