import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'far golden-dusk street WS over moving traffic dollying smoothly into MS on wrong decision',
    keys: [
      K(R.hook, ['gamer', 'boss'], 'WS', -16, 13, 46, {crane: -3, push: 1.06}),
      K(T('hook', 'wrong'), ['gamer', 'boss'], 'MS', -6, 4, 44, {move: 'dolly', lead: 0.14, dur: 0.85, push: 1.05}),
    ],
  },
  {
    name: 'crowd',
    why: 'low-angle street shot on gamer cheering candle breakout then shocked by sudden Reversal',
    keys: [
      K(R.crowd, 'arms:gamer', 'MS', -18, -5, 44, {arc: 8, push: 1.06, settle: [0.05, 0.3]}),
    ],
  },
  {
    name: 'mindset',
    why: 'night radar war-room FS walk-in arcing smoothly into MS on calm waiting trader',
    keys: [
      K(R.mindset, 'boss', 'FS', 20, 6, 46, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('mindset', 'waits'), 'boss', 'MS', 8, 4, 44, {move: 'arc', lead: 0.14, dur: 0.75, push: 1.05}),
    ],
  },
  {
    name: 'levels',
    why: 'reverse angle across radar lounge dollying into MCU on signal',
    keys: [
      K(R.levels, 'arms:boss', 'MS', -18, 3, 44, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('levels', 'signal'), 'boss', 'MCU', -10, 2, 42, {move: 'dolly', lead: 0.14, dur: 0.75, push: 1.06}),
    ],
  },
  {
    name: 'discipline',
    why: 'golden sunset penthouse MCU push onto champion trader',
    keys: [
      K(R.discipline, 'boss', 'MCU', 10, 2, 42, {push: 1.06, settle: [0.05, 0.3]}),
    ],
  },
  {
    name: 'king',
    why: 'hero low-angle CU on Only Discipline -> sweeping 3D pullpush zoom-out to FS reveal on I AM REVERSAL KING',
    keys: [
      K(R.king, 'boss', 'MCU', 6, 2, 42, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('king', 'Discipline'), 'boss', 'CU', 2, -5, 38, {move: 'dolly', lead: 0.12, dur: 0.55, push: 1.06}),
      K(T('king', 'REVERSAL'), ['gamer', 'boss'], 'FS', -8, 8, 48, {move: 'pullpush', bump: 0.28, lead: 0.14, dur: 0.8, push: 1.04}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('hook', 'wrong'), a: 0.75, z: 0.018},
  {t: T('crowd', 'Reversal'), a: 0.95, z: 0.024},
  {t: T('levels', 'signal'), a: 0.75, z: 0.018},
  {t: T('king', 'REVERSAL'), a: 1.0, z: 0.026},
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: T('crowd', 'Reversal'), a: 0.32},
  {t: T('king', 'REVERSAL'), a: 0.3},
];
