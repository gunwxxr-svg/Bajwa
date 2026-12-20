import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'futuristic dark obsidian arena frame-0 red candle zoom',
    keys: [
      K(R.hook, ['gamer', 'boss'], 'FS', 8, 5, 48, {push: 1.07}),
    ],
  },
  {
    name: 'twist',
    why: 'inner voice MS arcing cleanly into MCU',
    keys: [
      K(R.twist, 'gamer', 'MS', -14, 5, 46, {push: 1.05, settle: [0.05, 0.28]}),
      K(R.twist + 5.0, 'gamer', 'MCU', -4, 0, 42, {move: 'arc', lead: 0.14, dur: 0.78, push: 1.06}),
    ],
  },
  {
    name: 'greed',
    why: 'golden vault chamber #1 LALACH profit->loss reversal',
    keys: [
      K(R.greed, 'gamer', 'FS', 12, 5, 48, {push: 1.05, settle: [0.05, 0.28]}),
      K(R.greed + 7.5, 'arms:gamer', 'MS', 6, 3, 46, {move: 'dolly', lead: 0.14, dur: 0.78, push: 1.06}),
    ],
  },
  {
    name: 'fear',
    why: 'icy blue chamber #2 DARR early exit missed target',
    keys: [
      K(R.fear, 'gamer', 'FS', -12, 5, 48, {push: 1.05, settle: [0.05, 0.28]}),
      K(R.fear + 7.0, 'gamer', 'MS', -6, 2, 46, {move: 'dolly', lead: 0.14, dur: 0.78, push: 1.06}),
    ],
  },
  {
    name: 'ego',
    why: 'crimson alert chamber #3 EGO escalating into tight MCU',
    keys: [
      K(R.ego, 'gamer', 'MS', 12, 4, 46, {push: 1.06, settle: [0.05, 0.25]}),
      K(R.ego + 6.5, 'gamer', 'MCU', 4, -2, 42, {move: 'dolly', lead: 0.14, dur: 0.75, push: 1.07}),
    ],
  },
  {
    name: 'solution',
    why: 'bright white-marble & emerald zen atrium showing checklist',
    keys: [
      K(R.solution, 'boss', 'FS', 14, 5, 48, {push: 1.04, settle: [0.05, 0.3]}),
      K(R.solution + 6.5, 'boss', 'MS', 8, 3, 46, {move: 'dolly', lead: 0.14, dur: 0.78, push: 1.05}),
    ],
  },
  {
    name: 'cta',
    why: 'calm glowing FOLLOW REVERSAL KING reveal with smooth dolly out',
    keys: [
      K(R.cta, 'boss', 'MCU', 6, 2, 42, {push: 1.05, settle: [0.05, 0.3]}),
      K(R.cta + 5.0, ['gamer', 'boss'], 'FS', 8, 5, 48, {move: 'dolly', lead: 0.14, dur: 0.78, push: 1.04}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: R.greed, a: 1.0, z: 0.028},
  {t: R.fear, a: 1.0, z: 0.028},
  {t: R.ego, a: 1.0, z: 0.032},
  {t: R.cta + 5.0, a: 0.75, z: 0.018},
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: R.greed, a: 0.35},
  {t: R.fear, a: 0.32},
  {t: R.ego, a: 0.42},
  {t: R.solution, a: 0.22},
];
