import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {};
export const TAKES: Take[] = [
  { name: 'hook', why: '10 trades grid (6 red, 4 green, total profit!) behind both traders', keys: [ K(R.hook, ['gamer', 'boss'], 'FS', 8, 5, 48, {push: 1.07}) ] },
  { name: 'problem', why: 'accuracy myth MS arcing to MCU', keys: [ K(R.problem, 'gamer', 'MS', -14, 5, 46, {push: 1.05, settle: [0.05, 0.28]}), K(R.problem + 4.5, 'gamer', 'MCU', -4, 0, 42, {move: 'arc', lead: 0.14, dur: 0.78, push: 1.06}) ] },
  { name: 'solution', why: 'calm green atrium showing 3D tilting brass Taraazu + 1:2 math', keys: [ K(R.solution, 'boss', 'FS', 14, 5, 48, {push: 1.04, settle: [0.05, 0.3]}), K(R.solution + 6.5, 'boss', 'MS', 8, 3, 46, {move: 'dolly', lead: 0.14, dur: 0.78, push: 1.05}) ] },
  { name: 'cta', why: 'calm glowing FOLLOW REVERSAL KING reveal', keys: [ K(R.cta, 'boss', 'MCU', 6, 2, 42, {push: 1.05, settle: [0.05, 0.3]}), K(R.cta + 4.0, ['gamer', 'boss'], 'FS', 8, 5, 48, {move: 'dolly', lead: 0.14, dur: 0.78, push: 1.04}) ] },
];
export const KICKS: Kick[] = [
  {t: R.hook, a: 1.0, z: 0.025},
  {t: R.problem, a: 0.85, z: 0.02},
  {t: R.cta + 4.0, a: 0.75, z: 0.018},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [
  {t: R.hook, a: 0.35},
  {t: R.solution, a: 0.22},
];
