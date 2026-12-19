import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'immediate frame-0 indoor chart with 3 red stoploss X marks!',
    keys: [
      K(R.hook, ['gamer', 'boss'], 'FS', 8, 5, 48, {push: 1.06}),
      K(T('hook', 'market'), ['gamer', 'boss'], 'MS', 4, 3, 46, {move: 'dolly', lead: 0.12, dur: 0.72, push: 1.05}),
    ],
  },
  {
    name: 'story',
    why: 'mid-candle entry mistake MS arcing to MCU on confirmation',
    keys: [
      K(R.story, 'gamer', 'MS', -18, 6, 46, {push: 1.05, settle: [0.05, 0.28]}),
      K(T('story', 'confirmation'), 'arms:gamer', 'MCU', -8, 0, 42, {move: 'arc', lead: 0.12, dur: 0.7, push: 1.06}),
    ],
  },
  {
    name: 'wait',
    why: 'sunlit study FS showing animated green candle closing at level',
    keys: [
      K(R.wait, 'boss', 'FS', 14, 5, 48, {push: 1.04, settle: [0.05, 0.3]}),
      K(T('wait', 'close'), 'boss', 'MS', 8, 3, 46, {move: 'dolly', lead: 0.14, dur: 0.75, push: 1.05}),
    ],
  },
  {
    name: 'close',
    why: 'reverse MS -> MCU showing close confirmed green entry',
    keys: [
      K(R.close, 'arms:boss', 'MS', -16, 4, 46, {arc: 8, push: 1.05, settle: [0.05, 0.3]}),
      K(T('close', 'entry'), 'boss', 'MCU', -6, 2, 42, {move: 'dolly', lead: 0.14, dur: 0.72, push: 1.06}),
    ],
  },
  {
    name: 'cta',
    why: 'MCU -> CU on comment -> pullpush FS reveal with both cheering on Reversal King',
    keys: [
      K(R.cta, 'boss', 'MCU', 8, 2, 42, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('cta', 'Comment'), 'boss', 'CU', 2, -4, 38, {move: 'dolly', lead: 0.12, dur: 0.6, push: 1.06}),
      K(T('cta', 'Reversal'), ['gamer', 'boss'], 'FS', 10, 7, 48, {move: 'pullpush', bump: 0.25, lead: 0.15, dur: 0.85, push: 1.04}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('story', 'confirmation'), a: 0.85, z: 0.02},
  {t: T('wait', 'close'), a: 0.8, z: 0.018},
  {t: T('close', 'entry'), a: 0.85, z: 0.02},
  {t: T('cta', 'Reversal'), a: 1.0, z: 0.025},
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: T('wait', 'close'), a: 0.22},
  {t: T('close', 'entry'), a: 0.20},
  {t: T('cta', 'Reversal'), a: 0.28},
];
