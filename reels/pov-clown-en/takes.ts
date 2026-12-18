import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  povphone: [[0.95, 1.25, 0.2], [0.44, 0.85, 0.14]],
  ctabillboard: [[0.0, 2.5, -3.2], [2.0, 1.0, 0.2]],
};

export const TAKES: Take[] = [
  {
    name: 'hangout',
    why: 'wide gaming lounge arcing across fake-innocent friends into hero knowing wink',
    keys: [
      K(R.hangout, ['teen', 'youngman', 'youngwoman'], 'FS', -38, 6, 50, {push: 1.07, settle: [0.06, 0.35]}),
      K(T('hangout', 'innocent'), ['teen', 'youngman', 'youngwoman'], 'MS', 24, 5, 46, {move: 'arc', lead: 0.15, dur: 0.9, push: 1.06}),
      K(T('hangout', 'actually'), 'teen', 'MCU', -14, 3, 42, {move: 'dolly', lead: 0.15, dur: 0.7, push: 1.1}),
    ],
  },
  {
    name: 'backstab',
    why: 'high-angle corridor sweeping into fake bestie then whipping behind his back for clown roast',
    keys: [
      K(R.backstab, ['teen', 'gamer', 'youngwoman'], 'FS', 32, 13, 50, {push: 1.06, settle: [0.06, 0.35]}),
      K(T('backstab', 'best'), ['gamer', 'teen'], 'MS', -16, 5, 45, {move: 'arc', lead: 0.15, dur: 0.8, push: 1.06}),
      K(T('backstab', 'clown'), 'gamer', 'MS', -80, 6, 46, {move: 'whip', lead: 0.12, dur: 0.35, push: 1.08}),
      K(T('backstab', 'exposed'), ['teen', 'gamer'], 'MS', 14, 4, 44, {move: 'arc', lead: 0.15, dur: 0.75, push: 1.08}),
    ],
  },
  {
    name: 'app',
    why: '360-style cyber portal arc around giant glowing POV phone & orbiting anonymous cards',
    keys: [
      K(R.app, ['teen', 'prop:povphone'], 'MS', -26, 5, 48, {push: 1.06, settle: [0.06, 0.35]}),
      K(T('app', 'link'), ['teen', 'prop:povphone'], 'FS', 28, 9, 50, {move: 'arc', lead: 0.15, dur: 1.1, arc: -20, push: 1.05}),
      K(T('app', 'messages'), 'prop:povphone', 'MS', 10, 4, 44, {move: 'dolly', lead: 0.15, dur: 0.8, push: 1.08}),
      K(T('app', 'think'), ['teen', 'prop:povphone'], 'MS', -12, 4, 44, {move: 'arc', lead: 0.15, dur: 0.75, push: 1.09}),
    ],
  },
  {
    name: 'cta',
    why: 'low-angle golden rooftop party sweeping across shocked friends onto punchline',
    keys: [
      K(R.cta, ['teen', 'youngman', 'youngwoman', 'gamer'], 'FS', -36, -3, 52, {push: 1.07, settle: [0.06, 0.35]}),
      K(T('cta', 'lucky'), ['teen', 'youngman', 'youngwoman'], 'MS', 20, 5, 46, {move: 'arc', lead: 0.15, dur: 0.9, push: 1.06}),
      K(T('cta', 'truth'), ['teen', 'youngman'], 'MS', -6, 3, 43, {move: 'dolly', lead: 0.15, dur: 0.7, push: 1.1}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('backstab', 'clown'), a: 0.65, z: 0.025},
  {t: T('backstab', 'exposed'), a: 0.75, z: 0.025},
  {t: T('cta', 'lucky'), a: 0.7, z: 0.025},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
