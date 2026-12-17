import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  phone: [[1.12, 1.15, 6.45], [0.36, 0.72, 0.12]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'wide 3D street plaza establishing shot arcing into friends whispering behind hero',
    keys: [
      K(R.hook, ['youngman', 'teen', 'youngwoman'], 'FS', -46, 9, 48, {push: 1.07, settle: [0.06, 0.35]}),
      K(T('hook', 'face'), ['youngman', 'teen', 'youngwoman'], 'MS', 18, 5, 45, {move: 'arc', lead: 0.15, dur: 0.85, push: 1.06}),
      K(T('hook', 'behind'), 'youngman', 'MCU', -18, 4, 43, {move: 'dolly', lead: 0.15, dur: 0.7, push: 1.1}),
    ],
  },
  {
    name: 'drama',
    why: 'full cast with floating 3D POV message cards popping overhead',
    keys: [
      K(R.drama, ['youngman', 'teen', 'youngwoman', 'gamer'], 'FS', 24, 7, 48, {push: 1.06, settle: [0.06, 0.35]}),
      K(T('drama', 'best'), ['youngman', 'youngwoman'], 'MS', -16, 5, 45, {move: 'arc', lead: 0.15, dur: 0.7, push: 1.05}),
      K(T('drama', 'much'), ['youngman', 'gamer'], 'MS', 20, 5, 45, {move: 'whip', lead: 0.15, dur: 0.35, push: 1.06}),
      K(T('drama', 'score'), ['youngman', 'teen'], 'MS', -22, 6, 45, {move: 'dolly', lead: 0.15, dur: 0.65, push: 1.09}),
    ],
  },
  {
    name: 'phone',
    why: 'giant 3D POV smartphone reveal with orbiting 3D street depth',
    keys: [
      K(R.phone, ['youngman', 'prop:phone'], 'MS', -22, 6, 46, {push: 1.06, settle: [0.06, 0.35]}),
      K(T('phone', 'link'), ['youngman', 'prop:phone'], 'FS', 34, 8, 48, {move: 'arc', lead: 0.15, dur: 1.0, arc: -18, push: 1.05}),
      K(T('phone', 'messages'), ['youngman', 'prop:phone'], 'MS', 10, 5, 44, {move: 'dolly', lead: 0.15, dur: 0.75, push: 1.08}),
    ],
  },
  {
    name: 'cta',
    why: 'wide finale cheering cast + 3D phone + deep city view, landing on punchline',
    keys: [
      K(R.cta, ['youngman', 'prop:phone', 'youngwoman', 'teen'], 'FS', -38, 9, 48, {move: 'arc', lead: 0.15, dur: 0.85, arc: 20, push: 1.07}),
      K(T('cta', 'answers'), ['youngman', 'prop:phone'], 'MS', 0, 4, 43, {move: 'dolly', lead: 0.15, dur: 0.65, push: 1.1}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('drama', 'much'), a: 0.6, z: 0.02},
  {t: T('drama', 'score'), a: 0.75, z: 0.025},
  {t: T('cta', 'answers'), a: 0.6, z: 0.02},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
