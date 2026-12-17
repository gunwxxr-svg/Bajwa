import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'both traders in front of the glowing trading desk and candlestick wall',
    keys: [
      K(R.hook, ['gamer', 'boss'], 'FS', 4, 5, 46, {push: 1.05, settle: [0.05, 0.35]}),
    ],
  },
  {
    name: 'breakout',
    why: 'impulsive trader gets excited pointing at fake breakout',
    keys: [
      K(R.breakout, 'arms:gamer', 'MS', -16, 4, 44, {push: 1.06, settle: [0.05, 0.3]}),
    ],
  },
  {
    name: 'trap',
    why: 'market reverses hard; tight push onto shocked trader',
    keys: [
      K(R.trap, 'gamer', 'MCU', -18, 3, 42, {push: 1.05, settle: [0.05, 0.28]}),
      K(T('trap', 'suddenly'), 'gamer', 'CU', -10, 2, 40, {move: 'arc', lead: 0.12, dur: 0.65, push: 1.07}),
    ],
  },
  {
    name: 'smart',
    why: 'cut to Reversal King walking calmly and waiting for the level',
    keys: [
      K(R.smart, 'boss', 'MS', 16, 4, 44, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('smart', 'exact'), 'boss', 'MCU', 12, 3, 42, {move: 'dolly', lead: 0.15, dur: 0.75, push: 1.06}),
    ],
  },
  {
    name: 'confirm',
    why: 'confirmation signal fires; crisp gesture toward confirmed entry',
    keys: [
      K(R.confirm, 'arms:boss', 'MS', 18, 4, 44, {push: 1.06, settle: [0.05, 0.3]}),
    ],
  },
  {
    name: 'king',
    why: 'hero push-in for Patience is the real strategy - This is Reversal King',
    keys: [
      K(R.king, 'boss', 'MCU', 8, 3, 42, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('king', 'Patience'), 'boss', 'CU', 3, 2, 40, {move: 'dolly', lead: 0.15, dur: 0.8, push: 1.07}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('trap', 'suddenly'), a: 1.0, z: 0.025},
  {t: T('confirm', 'confirmation'), a: 0.85, z: 0.02},
  {t: T('king', 'Reversal'), a: 1.0, z: 0.025},
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: T('trap', 'suddenly'), a: 0.32},
  {t: T('confirm', 'confirmation'), a: 0.25},
];
