import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'far downtown WS over moving traffic in front of Bank Nifty red-candle terminal dollying into MS',
    keys: [
      K(R.hook, ['gamer', 'boss'], 'WS', 16, 13, 46, {crane: -3, push: 1.06}),
      K(T('hook', 'गलती'), ['gamer', 'boss'], 'MS', 6, 4, 44, {move: 'dolly', lead: 0.14, dur: 0.85, push: 1.05}),
    ],
  },
  {
    name: 'problem',
    why: 'low-angle street shot on gamer buying green candle then shocked by crowd reversal trap',
    keys: [
      K(R.problem, 'arms:gamer', 'MS', -18, -5, 44, {arc: 8, push: 1.06, settle: [0.05, 0.3]}),
    ],
  },
  {
    name: 'solution',
    why: 'quant lab FS walk-in arcing to Support & Resistance then dollying to MCU on Fibonacci 0.618',
    keys: [
      K(R.solution, 'boss', 'FS', -20, 6, 46, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('solution', 'Support'), 'boss', 'MS', -10, 4, 44, {move: 'arc', lead: 0.14, dur: 0.75, push: 1.05}),
      K(T('solution', 'Fibonacci'), 'boss', 'MCU', -4, 2, 42, {move: 'dolly', lead: 0.14, dur: 0.7, push: 1.06}),
    ],
  },
  {
    name: 'rules',
    why: 'bamboo discipline dojo reverse-angle MS dollying into MCU on Confirmation rule',
    keys: [
      K(R.rules, 'arms:boss', 'MS', 18, 4, 44, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('rules', 'Confirmation'), 'boss', 'MCU', 8, 2, 42, {move: 'dolly', lead: 0.14, dur: 0.7, push: 1.06}),
    ],
  },
  {
    name: 'cta',
    why: 'low-angle hero CU -> sweeping 3D pullpush zoom-out to FS reveal on Reversal King',
    keys: [
      K(R.cta, 'boss', 'CU', -2, -5, 38, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('cta', 'Reversal'), ['gamer', 'boss'], 'FS', 10, 7, 48, {move: 'pullpush', bump: 0.28, lead: 0.14, dur: 0.75, push: 1.04}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('problem', 'पलट'), a: 0.95, z: 0.024},
  {t: T('solution', 'Fibonacci'), a: 0.8, z: 0.02},
  {t: T('rules', 'Confirmation'), a: 0.75, z: 0.018},
  {t: T('cta', 'Reversal'), a: 1.0, z: 0.026},
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: T('problem', 'पलट'), a: 0.3},
  {t: T('cta', 'Reversal'), a: 0.3},
];
