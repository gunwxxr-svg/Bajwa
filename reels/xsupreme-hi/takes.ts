import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  kiosk: [[1.05, 1.15, 5.15], [0.55, 1.0, 0.25]],
  pad: [[0.85, 1.55, 6.25], [0.42, 0.35, 0.22]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'wide 3D gaming arcade plaza into hero dreaming up his own game, zooming on punchline',
    keys: [
      K(R.hook, ['teen', 'gamer', 'youngwoman'], 'FS', -18, 8, 52, {push: 1.07, settle: [0.06, 0.35]}),
      K(T('hook', 'कैरेक्टर'), ['teen', 'prop:pad'], 'MS', 14, 5, 46, {move: 'arc', lead: 0.15, dur: 0.85, push: 1.06}),
      K(T('hook', 'कौन'), 'teen', 'MCU', -16, 4, 43, {move: 'dolly', lead: 0.15, dur: 0.65, push: 1.12}),
    ],
  },
  {
    name: 'search',
    why: 'whip to hero & kiosk showing YouTube GTA 6 search, landing on comedy slump',
    keys: [
      K(R.search, ['teen', 'prop:kiosk'], 'MS', 18, 6, 48, {push: 1.06, settle: [0.06, 0.35]}),
      K(T('search', 'GTA'), ['teen', 'prop:kiosk'], 'MS', -14, 5, 45, {move: 'whip', lead: 0.12, dur: 0.35, push: 1.08}),
      K(T('search', 'नहीं'), ['teen', 'gamer', 'youngwoman'], 'FS', 12, 6, 50, {move: 'arc', lead: 0.15, dur: 0.8, push: 1.05}),
    ],
  },
  {
    name: 'xsupreme',
    why: 'epic XSUPREME reveal + wide 3D crane/arc showcase as 2D/3D/Horror/Adventure/Racing islands pop overhead',
    keys: [
      K(R.xsupreme, ['teen', 'youngman'], 'MS', -16, 5, 46, {push: 1.06, settle: [0.06, 0.35]}),
      K(T('xsupreme', 'XSUPREME'), ['teen', 'youngman', 'prop:kiosk'], 'FS', 20, 7, 50, {move: 'arc', lead: 0.15, dur: 0.85, push: 1.06}),
      K(T('xsupreme', '2D'), ['teen', 'youngman', 'gamer', 'youngwoman'], 'FS', -14, 8, 52, {move: 'dolly', lead: 0.15, dur: 1.1, arc: 22, push: 1.05}),
      K(T('xsupreme', 'डेवलपमेंट'), ['teen', 'youngman'], 'MS', 10, 5, 45, {move: 'arc', lead: 0.15, dur: 0.8, push: 1.08}),
    ],
  },
  {
    name: 'cta',
    why: 'wide 3D plaza finale with glowing controller, kiosk, and skyline XSUPREME.world billboard',
    keys: [
      K(R.cta, ['teen', 'youngman', 'prop:pad', 'gamer'], 'FS', -20, 8, 52, {move: 'arc', lead: 0.15, dur: 0.9, arc: 18, push: 1.07}),
      K(T('cta', 'विजिट'), ['teen', 'youngman', 'prop:kiosk'], 'MS', 16, 5, 46, {move: 'dolly', lead: 0.15, dur: 0.85, push: 1.06}),
      K(T('cta', 'World'), ['teen', 'youngman', 'prop:pad'], 'MS', 0, 4, 44, {move: 'arc', lead: 0.15, dur: 0.65, push: 1.1}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('search', 'GTA'), a: 0.7, z: 0.025},
  {t: T('xsupreme', 'XSUPREME'), a: 0.75, z: 0.025},
  {t: T('xsupreme', 'Racing'), a: 0.55, z: 0.02},
  {t: T('cta', 'World'), a: 0.75, z: 0.025},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
