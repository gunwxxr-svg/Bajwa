import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'both digital creators in front of the glowing agency studio wall',
    keys: [
      K(R.hook, ['gamer', 'youngwoman'], 'FS', 3, 5, 46, {push: 1.05, settle: [0.05, 0.35]}),
    ],
  },
  {
    name: 'services',
    why: 'tech lead presents Web, Game Dev and Meta Ads',
    keys: [
      K(R.services, 'arms:gamer', 'MS', -16, 4, 44, {push: 1.06, settle: [0.05, 0.3]}),
    ],
  },
  {
    name: 'build',
    why: 'strategist walks forward explaining website, custom games and FB/IG ads',
    keys: [
      K(R.build, 'youngwoman', 'MS', 16, 4, 44, {push: 1.05, settle: [0.05, 0.3]}),
      K(T('build', 'Instagram'), 'youngwoman', 'MCU', 10, 3, 42, {move: 'dolly', lead: 0.14, dur: 0.75, push: 1.06}),
    ],
  },
  {
    name: 'paid',
    why: 'clear transparent explanation of paid services and payment details',
    keys: [
      K(R.paid, 'gamer', 'MCU', -14, 3, 42, {push: 1.05, settle: [0.05, 0.3]}),
    ],
  },
  {
    name: 'cta',
    why: 'both invite viewers to DM now and build together',
    keys: [
      K(R.cta, ['gamer', 'youngwoman'], 'MS', 2, 4, 45, {push: 1.06, settle: [0.05, 0.3]}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('services', 'Game'), a: 0.75, z: 0.02},
  {t: T('cta', 'Amazing'), a: 0.95, z: 0.025},
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: T('cta', 'Amazing'), a: 0.25},
];
