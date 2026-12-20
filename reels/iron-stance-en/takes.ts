import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  barbell: [[-0.10, 0.90, -1.75], [1.40, 0.72, 0.55]],
  strength: [[0.55, 2.55, -2.05], [1.15, 0.75, 0.16]],
  boardwide: [[0.45, 2.35, -2.00], [1.34, 0.85, 0.16]],
  boardnarrow: [[0.45, 2.35, -2.00], [1.34, 0.85, 0.16]],
  truthboard: [[0.0, 2.58, -1.90], [1.38, 0.75, 0.16]],
  arenabanner: [[0.0, 2.75, -2.60], [1.80, 0.65, 0.20]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'low-angle hero MS push-in -> dramatic zoom-out FS showing challenger bouncing off unmovable man',
    keys: [
      K(R.hook, 'man', 'MS', -12, -4, 46, {push: 1.06, settle: [0.05, 0.26]}),
      K(T('hook', 'hit'), ['shopper2', 'man'], 'FS', 8, 5, 48, {move: 'pullpush', lead: 0.12, dur: 0.65, push: 1.04}),
    ],
  },
  {
    name: 'village',
    why: 'arc across defeated fighters -> wide zoom-out FS revealing whole astonished village ring',
    keys: [
      K(R.village, ['shopper2', 'man'], 'FS', 0, 4, 46, {arc: 6, push: 1.05, settle: [0.05, 0.26]}),
      K(T('village', 'knock'), ['youngwoman', 'shopper2', 'man', 'cop', 'kid'], 'FS', 4, 8, 50, {move: 'pullpush', lead: 0.12, dur: 0.72, push: 1.03}),
    ],
  },
  {
    name: 'wrestler',
    why: 'dramatic low-angle MCU on kingdom champion -> giant zoom-out FS exposing horse-lift barbell & plaque',
    keys: [
      K(R.wrestler, 'rancher', 'MCU', -14, -4, 42, {push: 1.05, settle: [0.05, 0.26]}),
      K(T('wrestler', 'lift'), ['rancher', 'youngman', 'prop:barbell', 'prop:strength'], 'FS', 10, 5, 50, {move: 'pullpush', lead: 0.14, dur: 0.76, push: 1.04}),
    ],
  },
  {
    name: 'punch1',
    why: 'MS impact collision -> whip punch MCU on deadpan hero -> zoom-out FS showing wrestler staggered back',
    keys: [
      K(R.punch1, ['rancher', 'man'], 'FS', -10, 3, 48, {push: 1.05, settle: [0.04, 0.25]}),
      K(T('punch1', 'punched'), 'man', 'MCU', 8, -2, 42, {move: 'whip', lead: 0.10, dur: 0.30, push: 1.05}),
      K(T('punch1', 'move'), ['rancher', 'man'], 'FS', 10, 5, 48, {move: 'pullpush', lead: 0.12, dur: 0.65, push: 1.03}),
    ],
  },
  {
    name: 'punch2',
    why: 'sweeping high-angle arena -> dolly push-in on immortal hero -> big crowd zoom-out FS',
    keys: [
      K(R.punch2, ['youngwoman', 'rancher', 'man', 'youngman'], 'FS', 8, 8, 50, {push: 1.05, settle: [0.05, 0.25]}),
      K(T('punch2', 'nothing'), 'man', 'MCU', -6, -3, 42, {move: 'dolly', lead: 0.12, dur: 0.56, push: 1.05}),
      K(T('punch2', 'immortal'), ['youngwoman', 'rancher', 'man', 'youngman'], 'FS', 0, 6, 50, {move: 'pullpush', lead: 0.12, dur: 0.70, push: 1.04}),
    ],
  },
  {
    name: 'trainer',
    why: 'analytical MCU on squinting old trainer -> pull-back FS highlighting glowing green base under boots',
    keys: [
      K(R.trainer, 'prof', 'MCU', -14, 1, 42, {push: 1.05, settle: [0.05, 0.26]}),
      K(T('trainer', 'feet'), ['prof', 'man'], 'FS', 8, 6, 48, {move: 'pullpush', lead: 0.12, dur: 0.68, push: 1.04}),
      K(T('trainer', 'stepped'), ['prof', 'man', 'rancher'], 'FS', -8, 4, 48, {move: 'arc', lead: 0.12, dur: 0.66, push: 1.03}),
    ],
  },
  {
    name: 'together',
    why: 'tight MS tension -> high-angle zoom-out FS revealing tiny shrinking red base ring',
    keys: [
      K(R.together, ['prof', 'man'], 'FS', -10, 4, 46, {push: 1.05, settle: [0.04, 0.24]}),
      K(T('together', 'together'), ['prof', 'man'], 'FS', 8, 9, 50, {move: 'pullpush', lead: 0.12, dur: 0.64, push: 1.03}),
    ],
  },
  {
    name: 'knockdown',
    why: 'MS windup -> whip CU on instant knockdown -> shocked wide zoom-out FS of whole courtyard',
    keys: [
      K(R.knockdown, ['rancher', 'man'], 'FS', -8, 3, 48, {push: 1.05, settle: [0.04, 0.22]}),
      K(T('knockdown', 'fell'), 'man', 'CU', 6, -1, 40, {move: 'whip', lead: 0.10, dur: 0.30, push: 1.03}),
      K(T('knockdown', 'shocked'), ['youngwoman', 'rancher', 'prof', 'man'], 'FS', 0, 7, 50, {move: 'pullpush', lead: 0.12, dur: 0.72, push: 1.03}),
    ],
  },
  {
    name: 'diagram_wide',
    why: 'trainer MCU explanation -> zoom-out FS revealing giant illustrated WIDE BASE = STABLE physics board',
    keys: [
      K(R.diagram_wide, 'prof', 'MCU', -12, 1, 42, {push: 1.05, settle: [0.05, 0.25]}),
      K(T('diagram_wide', 'balance'), ['prof', 'prop:boardwide'], 'FS', 4, 3, 48, {move: 'pullpush', lead: 0.12, dur: 0.68, push: 1.04}),
      K(T('diagram_wide', 'wider'), ['prof', 'prop:boardwide', 'man'], 'FS', 10, 4, 50, {move: 'arc', lead: 0.12, dur: 0.70, push: 1.03}),
    ],
  },
  {
    name: 'diagram_narrow',
    why: 'tight board contrast -> zoom-out FS sweeping across swaying man & red NARROW BASE tip-over diagram',
    keys: [
      K(R.diagram_narrow, ['prof', 'prop:boardnarrow', 'man'], 'FS', -8, 3, 48, {push: 1.05, settle: [0.04, 0.24]}),
      K(T('diagram_narrow', 'force'), ['prof', 'prop:boardnarrow', 'man'], 'FS', 10, 5, 50, {move: 'arc', lead: 0.12, dur: 0.68, push: 1.03}),
    ],
  },
  {
    name: 'sting',
    why: 'golden-hour MCU callback -> slow triumphant zoom-out FS framing truth billboard and full trio',
    keys: [
      K(R.sting, 'prof', 'MCU', -8, -1, 42, {push: 1.04, settle: [0.05, 0.26]}),
      K(T('sting', 'changed'), ['man', 'prof', 'rancher', 'prop:truthboard'], 'FS', 0, 5, 50, {move: 'pullpush', lead: 0.14, dur: 0.85, push: 1.03}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('hook', 'hit'), a: 0.70, z: 0.022},
  {t: T('punch1', 'punched'), a: 0.90, z: 0.028},
  {t: T('punch2', 'nothing'), a: 0.82, z: 0.024},
  {t: T('knockdown', 'fell'), a: 1.0, z: 0.034},
  {t: T('diagram_narrow', 'force'), a: 0.65, z: 0.020},
  {t: T('sting', 'changed'), a: 0.80, z: 0.024},
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: T('punch1', 'punched'), a: 0.28},
  {t: T('punch2', 'immortal'), a: 0.22},
  {t: T('knockdown', 'fell'), a: 0.36},
  {t: T('sting', 'changed'), a: 0.24},
];
