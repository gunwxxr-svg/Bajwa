import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  phone: [[0.85, 1.15, 6.45], [0.36, 0.72, 0.12]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'wide 3D street plaza establishing shot arcing into friends whispering behind hero',
    keys: [
      K(R.hook, ['youngman', 'teen', 'youngwoman'], 'FS', -18, 8, 52, {push: 1.07, settle: [0.06, 0.35]}),
      K(T('hook', 'मुँह'), ['youngman', 'teen', 'youngwoman'], 'MS', 16, 5, 48, {move: 'arc', lead: 0.15, dur: 0.85, push: 1.06}),
      K(T('hook', 'पीठ'), 'youngman', 'MCU', -16, 4, 44, {move: 'dolly', lead: 0.15, dur: 0.7, push: 1.1}),
    ],
  },
  {
    name: 'drama',
    why: 'cast with floating 3D POV message cards popping overhead',
    keys: [
      K(R.drama, ['youngman', 'teen', 'youngwoman'], 'FS', 22, 7, 52, {push: 1.06, settle: [0.06, 0.35]}),
      K(T('drama', 'अच्छा'), ['youngman', 'youngwoman'], 'MS', -14, 5, 46, {move: 'arc', lead: 0.15, dur: 0.7, push: 1.05}),
      K(T('drama', 'कम'), ['youngman', 'gamer'], 'MS', 18, 5, 46, {move: 'whip', lead: 0.15, dur: 0.35, push: 1.06}),
      K(T('drama', 'बदला'), ['youngman', 'teen'], 'MS', -18, 6, 46, {move: 'dolly', lead: 0.15, dur: 0.65, push: 1.09}),
    ],
  },
  {
    name: 'phone',
    why: 'giant 3D POV smartphone reveal with orbiting 3D street depth',
    keys: [
      K(R.phone, ['youngman', 'prop:phone'], 'MS', -20, 6, 46, {push: 1.06, settle: [0.06, 0.35]}),
      K(T('phone', 'लिंक'), ['youngman', 'prop:phone'], 'FS', 30, 8, 50, {move: 'arc', lead: 0.15, dur: 1.0, arc: -16, push: 1.05}),
      K(T('phone', 'मैसेज'), ['youngman', 'prop:phone'], 'MS', 10, 5, 45, {move: 'dolly', lead: 0.15, dur: 0.75, push: 1.08}),
    ],
  },
  {
    name: 'cta',
    why: 'wide finale cheering cast + 3D phone + deep city view, landing on punchline',
    keys: [
      K(R.cta, ['youngman', 'prop:phone', 'teen'], 'FS', -22, 8, 52, {move: 'arc', lead: 0.15, dur: 0.85, arc: 16, push: 1.07}),
      K(T('cta', 'जवाब'), ['youngman', 'prop:phone'], 'MS', 0, 4, 44, {move: 'dolly', lead: 0.15, dur: 0.65, push: 1.1}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('drama', 'कम'), a: 0.6, z: 0.02},
  {t: T('drama', 'बदला'), a: 0.75, z: 0.025},
  {t: T('cta', 'जवाब'), a: 0.6, z: 0.02},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
