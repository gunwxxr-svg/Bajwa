import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'dark black-blue Bank Nifty glitch red candle zoom behind both traders',
    keys: [
      K(R.hook, ['gamer', 'boss'], 'FS', 8, 5, 48, {push: 1.07}),
    ],
  },
  {
    name: 'twist',
    why: 'silhouette trader voice-inside-head MS arcing into tight MCU',
    keys: [
      K(R.twist, 'gamer', 'MS', -14, 5, 46, {push: 1.05, settle: [0.05, 0.28]}),
      K(R.twist + 2.4, 'gamer', 'MCU', -4, 0, 42, {move: 'arc', lead: 0.12, dur: 0.72, push: 1.06}),
    ],
  },
  {
    name: 'greed',
    why: 'yellow flash dhamaka #1 GREED / LALACH',
    keys: [
      K(R.greed, 'arms:gamer', 'MS', 14, 4, 46, {push: 1.06, settle: [0.05, 0.25]}),
    ],
  },
  {
    name: 'fear',
    why: 'blue flash dhamaka #2 FEAR / DARR',
    keys: [
      K(R.fear, 'gamer', 'MS', -14, 4, 46, {push: 1.06, settle: [0.05, 0.25]}),
    ],
  },
  {
    name: 'ego',
    why: 'red flash dhamaka #3 EGO escalating into CU',
    keys: [
      K(R.ego, 'gamer', 'MCU', 6, -2, 42, {push: 1.07, settle: [0.05, 0.25]}),
    ],
  },
  {
    name: 'solution',
    why: 'calm green shift showing ENTRY / STOPLOSS / TARGET checklist',
    keys: [
      K(R.solution, 'boss', 'FS', 14, 5, 48, {push: 1.04, settle: [0.05, 0.3]}),
      K(R.solution + 4.0, 'boss', 'MS', 8, 3, 46, {move: 'dolly', lead: 0.14, dur: 0.75, push: 1.05}),
    ],
  },
  {
    name: 'cta',
    why: 'calm glowing FOLLOW REVERSAL KING reveal with smooth dolly out',
    keys: [
      K(R.cta, 'boss', 'MCU', 6, 2, 42, {push: 1.05, settle: [0.05, 0.3]}),
      K(R.cta + 3.0, ['gamer', 'boss'], 'FS', 8, 5, 48, {move: 'dolly', lead: 0.14, dur: 0.75, push: 1.04}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: R.greed, a: 1.0, z: 0.028},
  {t: R.fear, a: 1.0, z: 0.028},
  {t: R.ego, a: 1.0, z: 0.03},
  {t: R.cta + 3.0, a: 0.75, z: 0.018},
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: R.greed, a: 0.35},
  {t: R.fear, a: 0.35},
  {t: R.ego, a: 0.40},
  {t: R.solution, a: 0.20},
];
