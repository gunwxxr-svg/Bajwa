import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  goldball: [[0.0, 3.85, -1.2], [1.45, 1.45, 1.45]],
  blueprint: [[0.1, 0.92, -0.45], [1.25, 0.55, 0.75]],
  newspaper: [[0.0, 1.85, 0.1], [1.1, 1.35, 0.2]],
  xraytower: [[0.0, 2.8, -2.5], [1.25, 2.8, 1.0]],
  wind80: [[-1.4, 2.55, -2.1], [1.05, 0.6, 0.2]],
  glasswall: [[0.0, 2.1, -2.9], [2.2, 2.4, 0.4]],
  cutaway: [[0.65, 2.8, -1.6], [1.35, 2.8, 0.5]],
  carcockpit: [[0.0, 0.95, 0.45], [1.0, 0.95, 1.0]],
  coffee: [[0.55, 0.98, 1.15], [0.35, 0.3, 0.35]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'extreme low-angle dolly-out revealing giant 730-ton gold sphere above tiny engineer',
    keys: [
      K(R.hook, ['teen', 'prop:goldball'], 'FS', -26, -11, 52, {push: 0.9, arc: 14, settle: [0.06, 0.35]}),
    ],
  },
  {
    name: 'inspector',
    why: 'OTS blueprint opening whipping into mocking chief inspector laughing and dropping pen',
    keys: [
      K(R.inspector, ['judge', 'prop:blueprint'], 'FS', 24, 9, 48, {push: 1.05, settle: [0.06, 0.35]}),
      K(T('inspector', 'laughs'), ['judge', 'prop:blueprint'], 'MS', -18, 5, 47, {move: 'whip', lead: 0.12, dur: 0.32, push: 1.05}),
    ],
  },
  {
    name: 'nickname',
    why: 'two-shot of pointing inspector & calm engineer cutting straight onto spinning newspaper headline',
    keys: [
      K(R.nickname, ['judge', 'teen'], 'FS', -12, 4, 48, {push: 1.04, settle: [0.06, 0.35]}),
      K(T('nickname', 'newspapers'), 'prop:newspaper', 'FS', 5, 4, 45, {move: 'whip', lead: 0.12, dur: 0.3, push: 1.08}),
    ],
  },
  {
    name: 'rivals',
    why: 'fast low-angle drone orbit around solid concrete X-ray rival skyscraper',
    keys: [
      K(R.rivals, ['prop:xraytower', 'teen'], 'FS', -36, 4, 50, {arc: 40, push: 1.05, settle: [0.06, 0.35]}),
    ],
  },
  {
    name: 'storm80',
    why: 'tilted Dutch street shot as 80 MPH wind tears metal street sign loose',
    keys: [
      K(R.storm80, ['youngman', 'cop', 'prop:wind80'], 'FS', -18, 3, 50, {roll: 0.12, roll1: -0.06, arc: 12, push: 1.06, settle: [0.06, 0.35]}),
    ],
  },
  {
    name: 'storm100',
    why: 'low close push-in onto groaning rival facade as glass panes pop outward',
    keys: [
      K(R.storm100, ['man', 'woman', 'prop:glasswall'], 'FS', 24, -4, 50, {push: 1.08, arc: -16, settle: [0.06, 0.35]}),
    ],
  },
  {
    name: 'storm130',
    why: 'wide aerial sway at 130 MPH zooming inside onto hydraulic pistons waking gold ball',
    keys: [
      K(R.storm130, ['teen', 'prop:goldball'], 'FS', -26, 8, 50, {push: 1.05, settle: [0.06, 0.35]}),
      K(T('storm130', 'wakes'), ['teen', 'prop:goldball'], 'FS', 14, 3, 47, {move: 'dolly', lead: 0.14, dur: 0.5, push: 1.08}),
    ],
  },
  {
    name: 'physics',
    why: 'clean side-profile cutaway tripod shot showing wind push right vs gold ball swing left',
    keys: [
      K(R.physics, ['teen', 'prop:cutaway'], 'FS', 0, 4, 48, {pan: true, push: 1.03, settle: [0.06, 0.35]}),
    ],
  },
  {
    name: 'car',
    why: 'dashboard cockpit view slamming brakes with sudden jolt cutting back to gold sphere',
    keys: [
      K(R.car, ['youngman', 'prop:carcockpit'], 'MS', 18, 5, 50, {roll: 0.04, push: 1.06, settle: [0.06, 0.35]}),
      K(T('car', 'ball'), 'prop:goldball', 'FS', -14, -4, 46, {move: 'whip', lead: 0.1, dur: 0.28, push: 1.08}),
    ],
  },
  {
    name: 'morning',
    why: 'descending golden-hour crane sweep over shattered glass street & caution tape',
    keys: [
      K(R.morning, ['cop', 'woman'], 'FS', -26, 12, 50, {crane: -7, arc: 14, push: 1.05, settle: [0.06, 0.35]}),
    ],
  },
  {
    name: 'coffee',
    why: 'shocked chief inspector pushing into dead-still coffee cup on 90th floor table',
    keys: [
      K(R.coffee, ['judge', 'prop:coffee'], 'FS', -18, 6, 48, {push: 1.04, settle: [0.06, 0.35]}),
      K(T('coffee', 'ripple'), 'prop:coffee', 'FS', 8, 12, 42, {move: 'dolly', lead: 0.15, dur: 1.1, push: 1.1}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('hook', 'wrecking'), a: 0.7, z: 0.025},
  {t: T('nickname', 'newspapers'), a: 0.85, z: 0.03},
  {t: T('storm80', 'rip'), a: 0.8, z: 0.03},
  {t: T('storm100', 'popping'), a: 0.85, z: 0.03},
  {t: T('storm130', 'wakes'), a: 0.85, z: 0.025},
  {t: T('car', 'brakes'), a: 0.9, z: 0.035},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
