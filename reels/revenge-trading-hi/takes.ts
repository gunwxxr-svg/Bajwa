import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'downtown financial street WS over traffic dollying to MS on Account',
    keys: [
      K(R.hook, ['gamer', 'boss'], 'WS', 14, 12, 44, {crane: -3, push: 1.06}),
      K(T('hook', 'Account'), ['gamer', 'boss'], 'MS', 6, 4, 44, {move: 'dolly', lead: 0.14, dur: 0.8, push: 1.05}),
    ],
  },
  {
    name: 'revenge',
    why: 'night panic apartment MS pushing tightly on impulsive trader during Revenge',
    keys: [
      K(R.revenge, 'gamer', 'MS', -20, 6, 46, {push: 1.05, settle: [0.05, 0.28]}),
      K(T('revenge', 'Revenge'), 'arms:gamer', 'MCU', -10, 0, 42, {move: 'arc', lead: 0.12, dur: 0.72, push: 1.06}),
    ],
  },
  {
    name: 'double',
    why: 'night panic apartment escalating to CU shock on Double quantity loss',
    keys: [
      K(R.double, 'gamer', 'MS', 18, 6, 46, {push: 1.05, settle: [0.05, 0.28]}),
      K(T('double', 'Double'), 'gamer', 'CU', 6, -2, 40, {move: 'dolly', lead: 0.12, dur: 0.65, push: 1.07}),
    ],
  },
  {
    name: 'rule',
    why: 'sunlit study FS walk-in dollying to MCU on Screen off rule',
    keys: [
      K(R.rule, 'boss', 'FS', 18, 6, 46, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('rule', 'Screen'), 'boss', 'MCU', 10, 3, 42, {move: 'dolly', lead: 0.15, dur: 0.78, push: 1.06}),
    ],
  },
  {
    name: 'capital',
    why: 'reverse angle MS across sunlit study pushing smoothly on Capital',
    keys: [
      K(R.capital, 'arms:boss', 'MS', -18, 4, 44, {arc: 10, push: 1.05, settle: [0.05, 0.3]}),
      K(T('capital', 'Capital'), 'boss', 'MCU', -8, 2, 42, {move: 'dolly', lead: 0.14, dur: 0.75, push: 1.06}),
    ],
  },
  {
    name: 'cta',
    why: 'MCU -> CU on Comment -> sweeping pullpush FS reveal with both traders on Reversal King',
    keys: [
      K(R.cta, 'boss', 'MCU', 8, 2, 42, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('cta', 'Comment'), 'boss', 'CU', 2, -4, 38, {move: 'dolly', lead: 0.12, dur: 0.6, push: 1.06}),
      K(T('cta', 'Reversal'), ['gamer', 'boss'], 'FS', 10, 7, 48, {move: 'pullpush', bump: 0.25, lead: 0.15, dur: 0.85, push: 1.04}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('revenge', 'Revenge'), a: 0.85, z: 0.02},
  {t: T('double', 'Double'), a: 1.0, z: 0.025},
  {t: T('rule', 'Screen'), a: 0.9, z: 0.02},
  {t: T('cta', 'Reversal'), a: 1.0, z: 0.025},
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: T('double', 'Double'), a: 0.30},
  {t: T('rule', 'Screen'), a: 0.22},
  {t: T('cta', 'Reversal'), a: 0.28},
];
