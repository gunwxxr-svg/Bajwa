import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'immediate frame-0 split screen +5K vs -5K behind both traders',
    keys: [
      K(R.hook, ['boss', 'gamer'], 'FS', 8, 5, 48, {push: 1.06}),
      K(T('hook', 'analysis'), ['boss', 'gamer'], 'MS', 4, 3, 46, {move: 'dolly', lead: 0.12, dur: 0.72, push: 1.05}),
    ],
  },
  {
    name: 'mindset',
    why: 'dim room showing #1 Exit Plan vs #2 Only Profit Dreams',
    keys: [
      K(R.mindset, 'gamer', 'MS', -16, 5, 46, {push: 1.05, settle: [0.05, 0.28]}),
    ],
  },
  {
    name: 'reversal',
    why: 'escalating MCU shock as #2 removes SL and doubles down',
    keys: [
      K(R.reversal, 'gamer', 'MS', 16, 5, 46, {push: 1.05, settle: [0.05, 0.28]}),
      K(T('reversal', 'doubled'), 'gamer', 'CU', 6, -2, 40, {move: 'dolly', lead: 0.12, dur: 0.65, push: 1.07}),
    ],
  },
  {
    name: 'truth',
    why: 'sunlit study FS walk-in showing WINNER ACCEPTS LOSS vs LOSER FIGHTS LOSS',
    keys: [
      K(R.truth, 'boss', 'FS', 14, 5, 48, {push: 1.04, settle: [0.05, 0.3]}),
      K(T('truth', 'winner'), 'boss', 'MS', 8, 3, 46, {move: 'dolly', lead: 0.14, dur: 0.75, push: 1.05}),
    ],
  },
  {
    name: 'task',
    why: 'reverse angle showing paper checklist BEFORE YOUR NEXT TRADE',
    keys: [
      K(R.task, 'arms:boss', 'MS', -14, 4, 46, {arc: 8, push: 1.05, settle: [0.05, 0.3]}),
      K(T('task', 'scared'), 'boss', 'MCU', -6, 2, 42, {move: 'dolly', lead: 0.14, dur: 0.72, push: 1.06}),
    ],
  },
  {
    name: 'cta',
    why: 'MCU -> CU on comment -> pullpush FS reveal with both cheering on Reversal King',
    keys: [
      K(R.cta, 'boss', 'MCU', 8, 2, 42, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('cta', 'comment'), 'boss', 'CU', 2, -4, 38, {move: 'dolly', lead: 0.12, dur: 0.6, push: 1.06}),
      K(T('cta', 'Reversal'), ['gamer', 'boss'], 'FS', 10, 7, 48, {move: 'pullpush', bump: 0.25, lead: 0.15, dur: 0.85, push: 1.04}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('reversal', 'doubled'), a: 1.0, z: 0.025},
  {t: T('truth', 'winner'), a: 0.85, z: 0.02},
  {t: T('cta', 'Reversal'), a: 1.0, z: 0.025},
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: T('reversal', 'doubled'), a: 0.28},
  {t: T('truth', 'winner'), a: 0.22},
  {t: T('cta', 'Reversal'), a: 0.28},
];
