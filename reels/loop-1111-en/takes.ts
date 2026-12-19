import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  clock1111: [[-2.95, 3.55, -3.2], [1.15, 0.65, 0.25]],
  sevenhands: [[0.0, 2.55, 1.15], [1.15, 0.85, 0.25]],
  bus: [[0.2, 1.5, -9.0], [1.4, 1.4, 3.8]],
  rockslide: [[0.0, 1.8, -3.5], [3.2, 2.2, 2.5]],
  watch: [[-0.1, 2.55, 0.8], [0.85, 0.85, 0.25]],
  cctv: [[0.0, 2.55, -2.5], [2.2, 1.5, 0.3]],
};

export const TAKES: Take[] = [
  {
    name: 'hook_1111',
    why: 'far-distance high-angle vista down misty mountain pass toward village, sweeping into 7-finger count',
    keys: [
      K(R.hook_1111, ['preacher', 'prop:clock1111'], 'WS', -22, 13, 52, {arc: 20, push: 1.06, settle: [0.06, 0.35]}),
      K(T('hook_1111', 'seven'), ['preacher', 'prop:sevenhands'], 'FS', 8, -3, 48, {move: 'dolly', lead: 0.15, dur: 0.9, push: 1.08}),
    ],
  },
  {
    name: 'confront',
    why: 'wide cruiser & man standoff arcing to smiling man under mountain cliffs',
    keys: [
      K(R.confront, ['cop', 'preacher'], 'FS', 28, 6, 50, {arc: -20, push: 1.05, settle: [0.06, 0.35]}),
      K(T('confront', 'smiles'), 'preacher', 'FS', -18, 2, 46, {move: 'whip', lead: 0.12, dur: 0.35, push: 1.06}),
    ],
  },
  {
    name: 'cameras',
    why: 'high-angle road shot showing signs + CCTV poles sweeping down into 3 people counting 7 fingers',
    keys: [
      K(R.cameras, ['cop', 'preacher', 'rancher'], 'WS', -30, 12, 52, {arc: 26, push: 1.05, settle: [0.06, 0.35]}),
      K(T('cameras', 'Thursday'), ['cop', 'preacher', 'rancher', 'prop:sevenhands'], 'FS', 12, 3, 48, {move: 'dolly', lead: 0.15, dur: 0.9, push: 1.06}),
    ],
  },
  {
    name: 'mayor',
    why: 'bright golden town hall plaza wide sweep past brick facade onto angry mayor firing him',
    keys: [
      K(R.mayor, ['preacher', 'boss', 'woman'], 'WS', -24, 9, 52, {arc: 22, push: 1.06, settle: [0.06, 0.35]}),
      K(T('mayor', 'fires'), ['boss', 'woman'], 'FS', 16, 4, 48, {move: 'arc', lead: 0.15, dur: 0.75, push: 1.06}),
    ],
  },
  {
    name: 'storm_bus',
    why: 'vast storm canyon drone vista showing bus curving past pine forest & deer fleeing cliff',
    keys: [
      K(R.storm_bus, ['prop:bus', 'youngman'], 'WS', 34, 14, 54, {arc: -28, push: 1.06, settle: [0.06, 0.35]}),
      K(T('storm_bus', 'animal'), ['youngman', 'prop:bus'], 'WS', -12, 7, 54, {move: 'dolly', lead: 0.15, dur: 0.85, push: 1.04}),
    ],
  },
  {
    name: 'seven_fingers',
    why: 'dramatic low-angle headlight silhouette on man raising 7 fingers as bus slams brakes',
    keys: [
      K(R.seven_fingers, ['preacher', 'prop:sevenhands'], 'FS', -14, -4, 48, {push: 1.06, settle: [0.06, 0.35]}),
      K(T('seven_fingers', 'brakes'), ['preacher', 'prop:sevenhands'], 'FS', 16, 3, 48, {move: 'whip', lead: 0.12, dur: 0.32, roll: 0.08, roll1: 0, push: 1.08}),
    ],
  },
  {
    name: 'collapse',
    why: 'wide dramatic landslide burial view catching rocks inches from stopped passenger bus',
    keys: [
      K(R.collapse, ['preacher', 'cop', 'prop:rockslide'], 'WS', -28, 10, 54, {arc: 22, push: 1.07, settle: [0.06, 0.35]}),
    ],
  },
  {
    name: 'watch_1111',
    why: 'crowd shock sweeping onto glowing 11:11 watch then tilting low onto fresh black tire tracks',
    keys: [
      K(R.watch_1111, ['cop', 'preacher', 'woman'], 'FS', 22, 6, 50, {push: 1.04, settle: [0.06, 0.35]}),
      K(T('watch_1111', 'watch'), ['cop', 'prop:watch'], 'FS', -12, 4, 46, {move: 'dolly', lead: 0.15, dur: 0.7, push: 1.07}),
      K(T('watch_1111', 'tire'), ['cop', 'preacher'], 'FS', 14, 14, 50, {move: 'arc', lead: 0.15, dur: 0.85, push: 1.06}),
    ],
  },
  {
    name: 'crack_listen',
    why: 'low quiet pass angle orbiting around crouching man listening to growing cliff crack waves',
    keys: [
      K(R.crack_listen, 'preacher', 'FS', -28, 4, 50, {arc: 38, push: 1.07, settle: [0.06, 0.35]}),
    ],
  },
  {
    name: 'cctv_reveal',
    why: 'brick security room sweeping into giant green CCTV footage of road sliding under cliff',
    keys: [
      K(R.cctv_reveal, ['cop', 'boss', 'prop:cctv'], 'FS', -18, 6, 50, {push: 1.05, settle: [0.06, 0.35]}),
      K(T('cctv_reveal', 'moving'), 'prop:cctv', 'FS', 4, 3, 45, {move: 'dolly', lead: 0.15, dur: 0.85, push: 1.08}),
    ],
  },
  {
    name: 'ending_loop',
    why: 'mirrors Shot 1 silhouette & 7 fingers pulling back seamlessly into opening loop frame',
    keys: [
      K(R.ending_loop, ['preacher', 'prop:sevenhands'], 'FS', 8, -3, 48, {push: 1.04, settle: [0.06, 0.35]}),
      K(T('ending_loop', 'why'), ['preacher', 'prop:clock1111'], 'WS', -22, 13, 52, {move: 'dolly', lead: 0.15, dur: 0.9, push: 0.98}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('seven_fingers', 'brakes'), a: 0.85, z: 0.03},
  {t: T('collapse', 'collapses'), a: 0.95, z: 0.04},
  {t: T('cctv_reveal', 'moving'), a: 0.75, z: 0.025},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
