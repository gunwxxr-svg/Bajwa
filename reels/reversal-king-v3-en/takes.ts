import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'far across-the-street 3D WS over busy downtown traffic zooming into MS on both traders',
    keys: [
      K(R.hook, ['gamer', 'boss'], 'WS', 14, 12, 44, {crane: -3, push: 1.06}),
      K(T('hook', 'remember'), ['gamer', 'boss'], 'MS', 6, 4, 44, {move: 'dolly', lead: 0.14, dur: 0.85, push: 1.05}),
    ],
  },
  {
    name: 'breakout',
    why: 'low-angle street shot looking up as impulsive trader points at fake breakout and reacts to breakdown',
    keys: [
      K(R.breakout, 'arms:gamer', 'MS', -18, -5, 44, {arc: 8, push: 1.06, settle: [0.05, 0.3]}),
    ],
  },
  {
    name: 'trap',
    why: 'night panic apartment: MS in moonlit clutter sweeping via arc into tight CU on Control',
    keys: [
      K(R.trap, 'gamer', 'MS', -22, 8, 46, {push: 1.05, settle: [0.05, 0.28]}),
      K(T('trap', 'Control'), 'gamer', 'CU', -8, -2, 40, {move: 'arc', lead: 0.14, dur: 0.75, push: 1.07}),
    ],
  },
  {
    name: 'smart',
    why: 'sunlit master study FS walk-in dollying smoothly to MCU on Confirmation',
    keys: [
      K(R.smart, 'boss', 'FS', 18, 6, 46, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('smart', 'Confirmation'), 'boss', 'MCU', 10, 3, 42, {move: 'dolly', lead: 0.15, dur: 0.8, push: 1.06}),
    ],
  },
  {
    name: 'confirm',
    why: 'reverse angle across sunlit study for crisp gesture on right Trade',
    keys: [
      K(R.confirm, 'arms:boss', 'MS', -18, 4, 44, {arc: 10, push: 1.06, settle: [0.05, 0.3]}),
    ],
  },
  {
    name: 'king',
    why: 'MCU -> low-angle hero CU on Control -> sweeping 3D pullpush zoom-out to FS reveal on Reversal King',
    keys: [
      K(R.king, 'boss', 'MCU', 8, 2, 42, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('king', 'Control'), 'boss', 'CU', 2, -4, 38, {move: 'dolly', lead: 0.12, dur: 0.6, push: 1.06}),
      K(T('king', 'Reversal'), ['gamer', 'boss'], 'FS', 10, 7, 48, {move: 'pullpush', bump: 0.25, lead: 0.15, dur: 0.85, push: 1.04}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('breakout', 'Breakdown'), a: 0.75, z: 0.018},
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
