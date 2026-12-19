import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'far golden-sunset WS over moving traffic in front of 10% vs 90% Capital Vault dollying into MS',
    keys: [
      K(R.hook, ['gamer', 'boss'], 'WS', 18, 13, 46, {crane: -3, push: 1.06}),
      K(T('hook', 'difference'), ['gamer', 'boss'], 'MS', 6, 4, 44, {move: 'dolly', lead: 0.14, dur: 0.85, push: 1.05}),
    ],
  },
  {
    name: 'problem',
    why: 'low-angle street shot contrasting profit dreams vs risk-first thinking',
    keys: [
      K(R.problem, 'arms:gamer', 'MS', -18, -5, 44, {arc: 8, push: 1.06, settle: [0.05, 0.3]}),
    ],
  },
  {
    name: 'solution',
    why: 'steel & emerald risk vault FS walk-in arcing to shrink position size then dollying to MCU on surviving tomorrow',
    keys: [
      K(R.solution, 'boss', 'FS', -20, 6, 46, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('solution', 'position'), 'boss', 'MS', -8, 4, 44, {move: 'arc', lead: 0.14, dur: 0.75, push: 1.05}),
      K(T('solution', 'tomorrow'), 'boss', 'MCU', 4, 2, 42, {move: 'dolly', lead: 0.14, dur: 0.7, push: 1.06}),
    ],
  },
  {
    name: 'cta',
    why: 'sunset rooftop boardroom low-angle hero CU -> sweeping 3D pullpush zoom-out to FS reveal on Reversal King',
    keys: [
      K(R.cta, 'boss', 'CU', -2, -5, 38, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('cta', 'Reversal'), ['gamer', 'boss'], 'FS', 10, 7, 48, {move: 'pullpush', bump: 0.28, lead: 0.14, dur: 0.75, push: 1.04}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('problem', 'lose'), a: 0.85, z: 0.022},
  {t: T('solution', 'position'), a: 0.8, z: 0.02},
  {t: T('cta', 'Reversal'), a: 1.0, z: 0.026},
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: T('problem', 'lose'), a: 0.28},
  {t: T('cta', 'Reversal'), a: 0.3},
];
