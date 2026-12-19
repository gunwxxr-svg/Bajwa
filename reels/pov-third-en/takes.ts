import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  groupphone: [[1.45, 2.05, -0.2], [0.75, 1.3, 0.2]],
  card1: [[-2.25, 2.75, -1.55], [1.0, 0.78, 0.15]],
  card2: [[0.0, 2.95, -1.75], [1.0, 0.78, 0.15]],
  card3: [[2.25, 2.75, -1.55], [1.05, 0.82, 0.15]],
  appphone: [[0.9, 2.05, -0.45], [0.85, 1.5, 0.2]],
};

export const TAKES: Take[] = [
  {
    name: 'group_drop',
    why: 'wide dusk rooftop skyline sweeping from friends onto floating group-chat link phone',
    keys: [
      K(R.group_drop, ['youngman', 'teen', 'youngwoman', 'prop:groupphone'], 'WS', -28, 8, 52, {arc: 22, push: 1.06, settle: [0.06, 0.35]}),
      K(T('group_drop', 'link'), ['teen', 'prop:groupphone'], 'FS', 14, 4, 48, {move: 'dolly', lead: 0.15, dur: 0.8, push: 1.07}),
    ],
  },
  {
    name: 'replies',
    why: 'whipping across 3 floating comic reply cards culminating in savage GF hello card',
    keys: [
      K(R.replies, ['youngman', 'teen', 'prop:card1'], 'WS', -26, 6, 52, {push: 1.05, settle: [0.06, 0.35]}),
      K(T('replies', 'habits'), ['teen', 'prop:card2'], 'FS', 8, 4, 48, {move: 'whip', lead: 0.12, dur: 0.32, push: 1.06}),
      K(T('replies', 'girlfriend'), ['gamer', 'prop:card3'], 'FS', 24, 5, 48, {move: 'whip', lead: 0.12, dur: 0.32, push: 1.08}),
    ],
  },
  {
    name: 'detective',
    why: 'dramatic spotlight lineup pan across 3 sweating suspects under height chart',
    keys: [
      K(R.detective, ['youngman', 'gamer', 'rancher', 'teen'], 'WS', -20, 7, 52, {arc: 36, push: 1.07, settle: [0.06, 0.35]}),
    ],
  },
  {
    name: 'app_reveal',
    why: 'electric POV studio sweep showcasing giant phone UI + IG & WhatsApp share badges',
    keys: [
      K(R.app_reveal, ['youngwoman', 'teen', 'prop:appphone'], 'WS', -24, 6, 52, {arc: 22, push: 1.05, settle: [0.06, 0.35]}),
      K(T('app_reveal', 'share'), ['teen', 'prop:appphone'], 'FS', 14, 4, 48, {move: 'arc', lead: 0.15, dur: 0.85, push: 1.08}),
    ],
  },
  {
    name: 'cta_rooftop',
    why: 'golden-hour low-angle rooftop sweep highlighting sweating friend warning & final CTA',
    keys: [
      K(R.cta_rooftop, ['gamer', 'teen', 'youngwoman'], 'WS', -26, -3, 52, {arc: 24, push: 1.06, settle: [0.06, 0.35]}),
      K(T('cta_rooftop', 'Download'), ['teen', 'youngwoman'], 'FS', 10, 3, 48, {move: 'dolly', lead: 0.15, dur: 0.75, push: 1.08}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('replies', 'habits'), a: 0.65, z: 0.025},
  {t: T('replies', 'girlfriend'), a: 0.85, z: 0.035},
  {t: T('detective', 'number'), a: 0.75, z: 0.025},
  {t: T('cta_rooftop', 'warn'), a: 0.7, z: 0.025},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
