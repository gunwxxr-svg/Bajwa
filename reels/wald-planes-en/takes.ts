import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  wing: [[0.0, 0.85, -0.8], [1.6, 0.65, 1.2]],
  tablemodel: [[0.0, 1.06, 0.0], [0.75, 0.35, 0.65]],
  board: [[0.0, 1.85, -1.85], [1.65, 1.05, 0.12]],
  wreck: [[0.0, 0.9, 0.0], [2.2, 0.85, 2.0]],
  wreckengine: [[0.9, 0.85, 0.45], [0.65, 0.55, 0.65]],
  flyplane: [[0.0, 3.6, 0.0], [2.4, 0.85, 2.2]],
};

export const TAKES: Take[] = [
  {
    name: 'hangar',
    why: 'low-angle hangar sweep past bullet-riddled wing into Abraham Wald MCU',
    keys: [
      K(R.hangar, ['prof', 'prop:wing'], 'FS', -72, -3, 50, {push: 1.07, settle: [0.06, 0.35]}),
      K(T('hangar', 'bullet'), ['prof', 'prop:wing'], 'MS', 18, 5, 46, {move: 'arc', lead: 0.15, dur: 1.1, arc: 35, push: 1.06}),
      K(T('hangar', 'armor'), 'prof', 'MCU', -14, 3, 42, {move: 'dolly', lead: 0.15, dur: 0.7, push: 1.1}),
    ],
  },
  {
    name: 'warroom',
    why: 'high-angle briefing table reveal sweeping around laughing commander onto scale bomber',
    keys: [
      K(R.warroom, ['boss', 'rancher', 'prop:tablemodel'], 'FS', 36, 17, 50, {push: 1.06, settle: [0.06, 0.35]}),
      K(T('warroom', 'laughing'), 'boss', 'MCU', -26, 5, 43, {move: 'arc', lead: 0.15, dur: 0.8, push: 1.09}),
      K(T('warroom', 'wings'), ['prop:tablemodel', 'rancher'], 'FS', 24, 13, 48, {move: 'arc', lead: 0.15, dur: 1.1, arc: -20, push: 1.06}),
      K(T('warroom', 'holes'), 'prop:tablemodel', 'MS', -18, 12, 44, {move: 'dolly', lead: 0.15, dur: 0.85, push: 1.1}),
    ],
  },
  {
    name: 'chalk',
    why: 'side over-shoulder to glowing blueprint board on engine/cockpit, then whip to accusing officer',
    keys: [
      K(R.chalk, ['prof', 'prop:board'], 'MS', -46, 5, 48, {push: 1.06, settle: [0.06, 0.35]}),
      K(T('chalk', 'engine'), ['prop:board', 'prof'], 'MS', -8, 4, 46, {move: 'arc', lead: 0.15, dur: 0.85, push: 1.07}),
      K(T('chalk', 'cockpit'), 'prop:board', 'MS', 4, 3, 44, {move: 'dolly', lead: 0.15, dur: 0.75, push: 1.08}),
      K(T('chalk', 'spy'), 'cop', 'MCU', 30, 3, 42, {move: 'whip', lead: 0.12, dur: 0.35, push: 1.1}),
    ],
  },
  {
    name: 'ocean',
    why: 'underwater crane-down reveal onto sunken WWII wreck and shattered engine',
    keys: [
      K(R.ocean, 'prop:wreck', 'FS', 35, 6, 50, {push: 1.06, settle: [0.06, 0.35]}),
      K(T('ocean', 'ocean'), 'prop:wreck', 'MS', -38, 15, 48, {move: 'arc', lead: 0.15, dur: 1.3, arc: -30, push: 1.06}),
      K(T('ocean', 'engine'), 'prop:wreckengine', 'MS', -14, 8, 44, {move: 'dolly', lead: 0.15, dur: 0.9, push: 1.12}),
    ],
  },
  {
    name: 'finale',
    why: '360-degree low-angle aerial sweep around armored bomber flying safely home',
    keys: [
      K(R.finale, 'prop:flyplane', 'FS', -118, -5, 50, {push: 1.06, settle: [0.06, 0.35]}),
      K(T('finale', 'home'), 'prop:flyplane', 'MS', 26, 9, 46, {move: 'arc', lead: 0.15, dur: 1.8, arc: 45, push: 1.08}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('warroom', 'laughing'), a: 0.65, z: 0.025},
  {t: T('chalk', 'spy'), a: 0.7, z: 0.025},
  {t: T('ocean', 'ocean'), a: 0.65, z: 0.02},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
