import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'far daytime street WS over moving traffic dollying into MS on local business owner',
    keys: [
      K(R.hook, ['youngman', 'youngwoman'], 'WS', 18, 13, 46, {crane: -3, push: 1.06}),
      K(T('hook', 'Manage'), ['youngman', 'youngwoman'], 'MS', 6, 4, 44, {move: 'dolly', lead: 0.14, dur: 0.85, push: 1.05}),
    ],
  },
  {
    name: 'problem',
    why: 'low-angle street shot on strategist stepping in with Digital growth solution',
    keys: [
      K(R.problem, 'arms:youngwoman', 'MS', 18, -5, 44, {arc: -8, push: 1.06, settle: [0.05, 0.3]}),
    ],
  },
  {
    name: 'services',
    why: 'sunlit creative brand loft FS walk-in arcing smoothly into MS on Social Media Management',
    keys: [
      K(R.services, 'youngwoman', 'FS', -18, 6, 46, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('services', 'Social'), 'youngwoman', 'MS', -8, 4, 44, {move: 'arc', lead: 0.14, dur: 0.75, push: 1.05}),
    ],
  },
  {
    name: 'budget',
    why: 'reverse angle in creative loft dollying into MCU on Affordable Price',
    keys: [
      K(R.budget, 'arms:youngwoman', 'MS', 18, 3, 44, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('budget', 'Affordable'), 'youngwoman', 'MCU', 8, 2, 42, {move: 'dolly', lead: 0.12, dur: 0.55, push: 1.06}),
    ],
  },
  {
    name: 'branding',
    why: 'neon creator studio MS push onto Online Branding',
    keys: [
      K(R.branding, 'youngwoman', 'MS', -14, 4, 44, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('branding', 'Branding'), 'youngwoman', 'MCU', -6, 2, 42, {move: 'dolly', lead: 0.14, dur: 0.7, push: 1.06}),
    ],
  },
  {
    name: 'cta',
    why: 'low-angle hero CU on Instagram DM -> sweeping 3D pullpush zoom-out to FS reveal on Digital growth',
    keys: [
      K(R.cta, 'youngwoman', 'MCU', 6, 2, 42, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('cta', 'Instagram'), 'youngwoman', 'CU', 2, -4, 38, {move: 'dolly', lead: 0.12, dur: 0.55, push: 1.06}),
      K(T('cta', 'Digital'), ['youngman', 'youngwoman'], 'FS', 10, 7, 48, {move: 'pullpush', bump: 0.28, lead: 0.14, dur: 0.75, push: 1.04}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('problem', 'Digital'), a: 0.75, z: 0.018},
  {t: T('budget', 'Affordable'), a: 0.85, z: 0.02},
  {t: T('cta', 'Digital'), a: 1.0, z: 0.025},
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: T('budget', 'Affordable'), a: 0.26},
  {t: T('cta', 'Digital'), a: 0.28},
];
