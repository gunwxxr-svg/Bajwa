import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'far downtown WS over moving traffic dollying smoothly into MS on blind entry warning',
    keys: [
      K(R.hook, ['youngman', 'boss'], 'WS', -18, 13, 46, {crane: -3, push: 1.06}),
      K(T('hook', 'understanding'), ['youngman', 'boss'], 'MS', -6, 4, 44, {move: 'dolly', lead: 0.14, dur: 0.85, push: 1.05}),
    ],
  },
  {
    name: 'fakeout',
    why: 'low-angle street shot on trader lured by fake breakout then shocked by sudden direction flip',
    keys: [
      K(R.fakeout, 'arms:youngman', 'MS', -18, -5, 44, {arc: 8, push: 1.06, settle: [0.05, 0.3]}),
    ],
  },
  {
    name: 'patience',
    why: 'warm brick strategy lounge FS walk-in arcing smoothly into MS on calm waiting trader',
    keys: [
      K(R.patience, 'boss', 'FS', 20, 6, 46, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('patience', 'Red'), 'boss', 'MS', 8, 4, 44, {move: 'arc', lead: 0.14, dur: 0.75, push: 1.05}),
    ],
  },
  {
    name: 'setup',
    why: 'reverse angle across strategy lounge dollying into MCU on Confirmation setup',
    keys: [
      K(R.setup, 'arms:boss', 'MS', -18, 3, 44, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('setup', 'Confirmation'), 'boss', 'MCU', -10, 2, 42, {move: 'dolly', lead: 0.14, dur: 0.75, push: 1.06}),
    ],
  },
  {
    name: 'decision',
    why: 'sunlit institutional trading gallery MS dollying into MCU on right decision',
    keys: [
      K(R.decision, 'boss', 'MS', 14, 4, 44, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('decision', 'decision'), 'boss', 'MCU', 6, 2, 42, {move: 'dolly', lead: 0.12, dur: 0.55, push: 1.06}),
    ],
  },
  {
    name: 'king',
    why: 'low-angle hero CU on Trade Smart Stay Disciplined -> sweeping 3D pullpush zoom-out to FS reveal on THIS IS REVERSAL KING',
    keys: [
      K(R.king, 'boss', 'CU', 2, -5, 38, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('king', 'REVERSAL'), ['youngman', 'boss'], 'FS', 10, 7, 48, {move: 'pullpush', bump: 0.28, lead: 0.14, dur: 0.75, push: 1.04}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('fakeout', 'Direction'), a: 0.95, z: 0.024},
  {t: T('setup', 'Confirmation'), a: 0.8, z: 0.02},
  {t: T('king', 'REVERSAL'), a: 1.0, z: 0.026},
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: T('fakeout', 'Direction'), a: 0.3},
  {t: T('king', 'REVERSAL'), a: 0.3},
];
