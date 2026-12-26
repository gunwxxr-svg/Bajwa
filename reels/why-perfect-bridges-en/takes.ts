import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  bothBridges: [[0, 0.2, -8.5], [4.2, 2.2, 7.5]],
  rivalSpan: [[0, 0.2, -17], [4.5, 2.0, 2.8]],
  newspaper: [[2.45, 2.2, -18.8], [1.4, 1.4, 0.8]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'hero drilling wind gaps into brand new steel bridge deck',
    keys: [
      K(R.hook, 'youngman', 'MS', 24, 10, 46, {push: 1.08}),
      K(T('hook', 'holes'), 'youngman', 'MCU', -18, 6, 42, {move: 'arc', lead: 0.2, dur: 0.65, push: 1.06}),
    ],
  },
  {
    name: 'race',
    why: 'aerial establishing view of both twin bridges across the canyon',
    keys: [K(R.race, 'prop:bothBridges', 'WS', 6, 28, 56, {push: 1.08, occOK: true})],
  },
  {
    name: 'boss',
    why: 'boss catches young engineer cutting gaps and turns bright red',
    keys: [
      K(R.boss, ['youngman', 'boss'], 'FS', 14, 7, 48, {push: 1.05}),
      K(T('boss', 'ruining'), 'boss', 'MCU', -16, 4, 42, {move: 'arc', lead: 0.15, dur: 0.55, push: 1.08}),
    ],
  },
  {
    name: 'refuse',
    why: 'hero refuses to weld a single gap shut',
    keys: [K(R.refuse, 'youngman', 'MCU', -14, 3, 40, {push: 1.1})],
  },
  {
    name: 'rival',
    why: 'rival smooth concrete bridge glides cars; newspaper mocks whistling bridge',
    keys: [
      K(R.rival, ['shopper2', 'youngwoman'], 'FS', 10, 8, 52, {push: 1.02}),
      K(T('rival', 'newspapers'), 'prop:newspaper', 'MS', -14, 5, 48, {move: 'pan', lead: 0.18, dur: 0.55, push: 1.05, occOK: true}),
    ],
  },
  {
    name: 'autumn',
    why: 'autumn golden wind slips through hero slots while boss smirks',
    keys: [
      K(R.autumn, ['youngman', 'boss'], 'FS', 28, 9, 48, {push: 1.05}),
      K(T('autumn', 'smirks'), 'boss', 'MCU', -16, 5, 42, {move: 'arc', lead: 0.2, dur: 0.55, push: 1.08}),
    ],
  },
  {
    name: 'sail',
    why: 'storm hits solid rival bridge like a giant sail and twists it violently',
    keys: [K(R.sail, 'prop:rivalSpan', 'WS', 18, 18, 56, {push: 1.12, occOK: true})],
  },
  {
    name: 'steady',
    why: 'hero bridge barely sways in fiercest storm; boss shocked',
    keys: [K(R.steady, ['youngman', 'boss'], 'FS', 16, 7, 46, {push: 1.08})],
  },
  {
    name: 'snap',
    why: 'rival bridge snaps like a ribbon into canyon; loop cut back to hero drilling',
    keys: [
      K(R.snap, 'prop:rivalSpan', 'WS', 16, 20, 56, {push: 1.1, occOK: true}),
      K(T('snap', 'drills'), 'youngman', 'MS', 24, 10, 46, {push: 1.06}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('boss', 'ruining'), a: 1.0, z: 0.025},
  {t: T('snap', 'snaps'), a: 1.8, z: 0.045},
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: T('snap', 'snaps'), a: 0.85},
];
