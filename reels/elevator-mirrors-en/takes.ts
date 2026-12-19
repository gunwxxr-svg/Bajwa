import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  mirrorL: [[-2.35, 1.75, -2.95], [1.65, 3.15, 0.25]],
  mirrorR: [[2.35, 1.75, -2.95], [1.65, 3.15, 0.25]],
  timesign: [[0.0, 4.15, -2.6], [3.5, 1.35, 0.2]],
  vanity: [[0.0, 1.8, -2.35], [2.1, 3.3, 0.2]],
};

export const TAKES: Take[] = [
  {
    name: 'lobby_wait',
    why: 'wide marble elevator lobby arcing from impatient tenants + boxes onto boss secret fix',
    keys: [
      K(R.lobby_wait, ['man', 'woman', 'boss'], 'FS', -40, 7, 50, {push: 1.07, settle: [0.06, 0.35]}),
      K(T('lobby_wait', 'slow'), ['man', 'woman', 'boss'], 'MS', 24, 6, 46, {move: 'arc', lead: 0.15, dur: 0.9, push: 1.06}),
      K(T('lobby_wait', 'wire'), 'boss', 'MCU', -12, 3, 42, {move: 'dolly', lead: 0.15, dur: 0.7, push: 1.1}),
    ],
  },
  {
    name: 'boardroom',
    why: 'high-angle executive room sweeping onto young intern idea then whipping across to laughing board',
    keys: [
      K(R.boardroom, ['judge', 'prof', 'boss', 'teen'], 'FS', 34, 9, 50, {push: 1.06, settle: [0.06, 0.35]}),
      K(T('boardroom', 'intern'), ['boss', 'teen'], 'MS', 28, 5, 47, {move: 'arc', lead: 0.15, dur: 0.85, push: 1.05, pull: 1.16}),
      K(T('boardroom', 'mirrors'), 'teen', 'MCU', 54, 4, 46, {move: 'dolly', lead: 0.15, dur: 0.65, push: 1.06, pull: 1.14}),
      K(T('boardroom', 'laughed'), 'judge', 'MS', -68, 5, 48, {move: 'whip', lead: 0.12, dur: 0.35, push: 1.05, pull: 1.2}),
    ],
  },
  {
    name: 'mirrors_install',
    why: 'sweeping past glowing lobby mirrors and flipping Week 1 -> Month 1 thank-you sign',
    keys: [
      K(R.mirrors_install, ['woman', 'boss', 'youngman'], 'FS', -34, 5, 50, {push: 1.06, settle: [0.06, 0.35]}),
      K(T('mirrors_install', 'week'), ['boss', 'prop:mirrorR'], 'MS', 24, 6, 48, {move: 'arc', lead: 0.15, dur: 0.9, arc: -18, push: 1.05, pull: 1.16}),
      K(T('mirrors_install', 'month'), ['boss', 'woman', 'youngman'], 'MS', -14, 5, 47, {move: 'arc', lead: 0.15, dur: 0.85, push: 1.06, pull: 1.1}),
    ],
  },
  {
    name: 'psychology',
    why: '360-style perception lab arc around glowing mirror as people fix hair and sneak glances',
    keys: [
      K(R.psychology, ['youngwoman', 'teen', 'youngman'], 'FS', -30, 6, 49, {push: 1.06, settle: [0.06, 0.35]}),
      K(T('psychology', 'mirror'), ['teen', 'prop:vanity'], 'MS', 26, 6, 48, {move: 'arc', lead: 0.15, dur: 1.0, arc: -18, push: 1.05, pull: 1.16}),
      K(T('psychology', 'sneak'), ['youngwoman', 'youngman'], 'MS', -12, 4, 46, {move: 'dolly', lead: 0.15, dur: 0.75, push: 1.07, pull: 1.1}),
    ],
  },
  {
    name: 'finale',
    why: 'low-angle golden comparison gallery comparing Metal Door Forever vs Mirror In A Blink',
    keys: [
      K(R.finale, ['youngman', 'teen', 'youngwoman'], 'FS', -30, -2, 50, {push: 1.07, settle: [0.06, 0.35]}),
      K(T('finale', 'yourself'), ['teen', 'youngwoman'], 'MS', 14, 4, 45, {move: 'arc', lead: 0.15, dur: 0.85, push: 1.08}),
      K(T('finale', 'blink'), 'teen', 'MCU', -6, 3, 42, {move: 'dolly', lead: 0.15, dur: 0.65, push: 1.1}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('boardroom', 'mirrors'), a: 0.7, z: 0.025},
  {t: T('boardroom', 'laughed'), a: 0.75, z: 0.025},
  {t: T('mirrors_install', 'month'), a: 0.75, z: 0.025},
  {t: T('finale', 'blink'), a: 0.8, z: 0.025},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
