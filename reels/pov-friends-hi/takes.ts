import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  anonphone: [[0.85, 1.95, -0.35], [0.76, 1.32, 0.16]],
  povphone: [[0.80, 1.90, -0.35], [0.76, 1.34, 0.16]],
  inbox: [[0.20, 2.38, -1.45], [1.05, 0.78, 0.16]],
  ctaboard: [[0.20, 2.55, -1.65], [1.32, 0.70, 0.16]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'low-angle hero hook pulling forward into smug best friend whisper reveal',
    keys: [
      K(R.hook, ['teen', 'youngman'], 'FS', -10, -3, 48, {push: 1.05, settle: [0.05, 0.28]}),
      K(T('hook', 'दोस्त'), 'youngman', 'MCU', 14, -2, 42, {move: 'dolly', lead: 0.12, dur: 0.60, push: 1.06}),
    ],
  },
  {
    name: 'imagine',
    why: 'intimate MS on hero reacting, then pullpush reveal of floating anonymous message phone',
    keys: [
      K(R.imagine, 'teen', 'MS', -14, 3, 46, {push: 1.05, settle: [0.05, 0.26]}),
      K(T('imagine', 'असली'), ['teen', 'prop:anonphone'], 'FS', 8, 4, 48, {move: 'pullpush', lead: 0.12, dur: 0.68, push: 1.05}),
    ],
  },
  {
    name: 'three_faces',
    why: 'continuous Ricks-style pan across 3 friends (like, roast, two-face) then pullpush group verdict',
    keys: [
      K(R.three_faces, 'youngwoman', 'MS', -14, 3, 46, {push: 1.04, settle: [0.04, 0.24]}),
      K(T('three_faces', 'बुराई'), 'shopper2', 'MS', 0, 2, 46, {move: 'pan', lead: 0.12, dur: 0.52, push: 1.05}),
      K(T('three_faces', 'सामने'), 'youngman', 'MCU', 14, -3, 42, {move: 'dolly', lead: 0.12, dur: 0.52, push: 1.06}),
      K(T('three_faces', 'सब'), ['youngwoman', 'shopper2', 'youngman'], 'FS', 0, 5, 48, {move: 'pullpush', lead: 0.12, dur: 0.62, push: 1.04}),
    ],
  },
  {
    name: 'how',
    why: 'punchy low-angle close-up beat drop on single question word',
    keys: [
      K(R.how, 'teen', 'CU', 4, -5, 40, {push: 1.06, settle: [0.06, 0.22]}),
    ],
  },
  {
    name: 'app_share',
    why: 'dynamic studio sweep around hero presenting POV App with WhatsApp & Instagram share cards',
    keys: [
      K(R.app_share, ['teen', 'prop:povphone'], 'FS', -14, 4, 48, {push: 1.05, settle: [0.05, 0.26]}),
      K(T('app_share', 'WhatsApp'), ['teen', 'prop:povphone'], 'MS', 12, 2, 46, {move: 'arc', lead: 0.12, dur: 0.66, push: 1.05}),
    ],
  },
  {
    name: 'anon_inbox',
    why: 'high-angle reveal of secret senders dropping messages, dollying to buzzing inbox',
    keys: [
      K(R.anon_inbox, ['youngwoman', 'teen', 'gamer'], 'FS', -8, 8, 48, {push: 1.04, settle: [0.04, 0.26]}),
      K(T('anon_inbox', 'मैसेज'), ['youngwoman', 'teen', 'gamer', 'prop:inbox'], 'FS', 6, 3, 46, {move: 'dolly', lead: 0.12, dur: 0.65, push: 1.04}),
    ],
  },
  {
    name: 'twist',
    why: 'sneaky MCU build-up -> reveal of pointing hero -> whip punch CU on guilty suspect',
    keys: [
      K(R.twist, 'teen', 'MCU', -10, 1, 42, {push: 1.05, settle: [0.05, 0.25]}),
      K(T('twist', 'शक'), ['teen', 'gamer'], 'FS', 10, 3, 48, {move: 'pullpush', lead: 0.12, dur: 0.58, push: 1.04}),
      K(T('twist', 'उसी'), 'gamer', 'CU', 6, -1, 40, {move: 'whip', lead: 0.10, dur: 0.30, push: 1.03}),
    ],
  },
  {
    name: 'cta_loop',
    why: 'golden-hour celebratory CTA board pulling into chilling mirror-angle loop line',
    keys: [
      K(R.cta_loop, ['teen', 'youngman', 'prop:ctaboard'], 'FS', -10, 4, 48, {push: 1.04, settle: [0.05, 0.26]}),
      K(T('cta_loop', 'लेकिन'), 'teen', 'MCU', -6, 0, 42, {move: 'dolly', lead: 0.12, dur: 0.62, push: 1.03}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('hook', 'दोस्त'), a: 0.72, z: 0.022},
  {t: T('three_faces', 'बुराई'), a: 0.65, z: 0.018},
  {t: T('three_faces', 'सामने'), a: 0.75, z: 0.022},
  {t: R.how, a: 0.85, z: 0.028},
  {t: T('twist', 'उसी'), a: 1.0, z: 0.032},
  {t: T('cta_loop', 'भरोसा'), a: 0.70, z: 0.022},
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: T('three_faces', 'सामने'), a: 0.22},
  {t: R.how, a: 0.26},
  {t: T('twist', 'उसी'), a: 0.32},
];
