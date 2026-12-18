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
    why: 'impulsive trader gets fooled by fake breakout and scared by breakdown',
    keys: [
      K(R.breakout, 'arms:gamer', 'MS', -16, 4, 44, {push: 1.06, settle: [0.05, 0.3]}),
    ],
  },
  {
    name: 'trap',
    why: 'traders lose control; tight push onto shocked trader',
    keys: [
      K(R.trap, 'gamer', 'MCU', -18, 3, 42, {push: 1.05, settle: [0.05, 0.28]}),
      K(T('trap', 'Control'), 'gamer', 'CU', -10, 2, 40, {move: 'arc', lead: 0.12, dur: 0.65, push: 1.07}),
    ],
  },
  {
    name: 'smart',
    why: 'cut to Reversal King walking calmly and waiting for level and confirmation',
    keys: [
      K(R.smart, 'boss', 'MS', 16, 4, 44, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('smart', 'Confirmation'), 'boss', 'MCU', 12, 3, 42, {move: 'dolly', lead: 0.15, dur: 0.75, push: 1.06}),
    ],
  },
  {
    name: 'confirm',
    why: 'discipline goal: not every trade, only the right trade',
    keys: [
      K(R.confirm, 'arms:boss', 'MS', 18, 4, 44, {push: 1.06, settle: [0.05, 0.3]}),
    ],
  },
  {
    name: 'king',
    why: 'hero push-in for Control yourself - This is not gambling - This is Reversal King',
    keys: [
      K(R.king, 'boss', 'MCU', 8, 3, 42, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('king', 'Reversal'), 'boss', 'CU', 3, 2, 40, {move: 'dolly', lead: 0.15, dur: 0.8, push: 1.07}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('breakout', 'Breakdown'), a: 0.7, z: 0.018},
  {t: T('trap', 'Control'), a: 1.0, z: 0.025},
  {t: T('confirm', 'right'), a: 0.85, z: 0.02},
  {t: T('king', 'Reversal'), a: 1.0, z: 0.025},
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: T('trap', 'Control'), a: 0.32},
  {t: T('confirm', 'right'), a: 0.24},
  {t: T('king', 'Reversal'), a: 0.28},
];
