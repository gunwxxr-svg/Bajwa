import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'downtown street WS with Business Online sign dollying to MS',
    keys: [
      K(R.hook, ['gamer', 'boss'], 'WS', 14, 12, 44, {crane: -3, push: 1.06}),
      K(T('hook', 'Customers'), ['gamer', 'boss'], 'MS', 6, 4, 44, {move: 'dolly', lead: 0.14, dur: 0.78, push: 1.05}),
    ],
  },
  {
    name: 'problem',
    why: 'night office MS arcing to MCU showing NO WEBSITE / SOCIAL / ADS screen',
    keys: [
      K(R.problem, 'gamer', 'MS', -20, 6, 46, {push: 1.05, settle: [0.05, 0.28]}),
      K(T('problem', 'Website'), 'arms:gamer', 'MCU', -10, 0, 42, {move: 'arc', lead: 0.12, dur: 0.72, push: 1.06}),
    ],
  },
  {
    name: 'agency',
    why: 'night office escalating to CU on expensive agency invoice',
    keys: [
      K(R.agency, 'gamer', 'MS', 18, 6, 46, {push: 1.05, settle: [0.05, 0.28]}),
      K(T('agency', 'Business'), 'gamer', 'CU', 6, -2, 40, {move: 'dolly', lead: 0.12, dur: 0.65, push: 1.07}),
    ],
  },
  {
    name: 'website',
    why: 'sunlit studio FS walk-in revealing Website mockup screen',
    keys: [
      K(R.website, 'boss', 'FS', 18, 6, 46, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('website', 'Website'), 'boss', 'MS', 8, 3, 44, {move: 'dolly', lead: 0.14, dur: 0.78, push: 1.06}),
    ],
  },
  {
    name: 'game',
    why: 'sunlit studio reverse MS revealing Game Development gamepad screen',
    keys: [
      K(R.game, 'arms:boss', 'MS', -16, 4, 44, {arc: 8, push: 1.05, settle: [0.05, 0.3]}),
    ],
  },
  {
    name: 'meta',
    why: 'sunlit studio MS -> MCU revealing Meta Ads + Social Media screen',
    keys: [
      K(R.meta, 'boss', 'MS', 16, 5, 46, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('meta', 'Social'), 'boss', 'MCU', 6, 2, 42, {move: 'dolly', lead: 0.14, dur: 0.76, push: 1.06}),
    ],
  },
  {
    name: 'cta',
    why: 'MCU -> CU on Website -> pullpush FS reveal with both cheering on Follow',
    keys: [
      K(R.cta, 'boss', 'MCU', 8, 2, 42, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('cta', 'Website'), 'boss', 'CU', 2, -4, 38, {move: 'dolly', lead: 0.12, dur: 0.6, push: 1.06}),
      K(T('cta', 'Follow'), ['gamer', 'boss'], 'FS', 10, 7, 48, {move: 'pullpush', bump: 0.25, lead: 0.15, dur: 0.85, push: 1.04}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('problem', 'Website'), a: 0.8, z: 0.02},
  {t: T('website', 'Website'), a: 0.9, z: 0.02},
  {t: T('game', 'Game'), a: 0.85, z: 0.02},
  {t: T('cta', 'Follow'), a: 1.0, z: 0.025},
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: T('website', 'Website'), a: 0.22},
  {t: T('game', 'Game'), a: 0.22},
  {t: T('cta', 'Follow'), a: 0.28},
];
