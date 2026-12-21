import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {};
export const TAKES: Take[] = [
  { name: 'hook', why: 'dark red-black mirror hall STOPLOSS HIT glitch', keys: [ K(R.hook, ['gamer', 'boss'], 'FS', 8, 5, 48, {push: 1.07}) ] },
  { name: 'setup', why: 'silver mirror reflection framing 3 SIGNS', keys: [ K(R.setup, 'gamer', 'MS', -14, 5, 46, {push: 1.05, settle: [0.05, 0.28]}), K(R.setup + 5.0, 'gamer', 'MCU', -4, 0, 42, {move: 'arc', lead: 0.14, dur: 0.78, push: 1.06}) ] },
  { name: 'sign1', why: 'yellow glow animated SL sliding down 100->150 pts', keys: [ K(R.sign1, 'gamer', 'FS', 12, 5, 48, {push: 1.05, settle: [0.05, 0.28]}), K(R.sign1 + 7.5, 'arms:gamer', 'MS', 6, 3, 46, {move: 'dolly', lead: 0.14, dur: 0.78, push: 1.06}) ] },
  { name: 'sign2', why: 'red glow revenge entry 1X->2X->4X', keys: [ K(R.sign2, 'gamer', 'MS', 12, 4, 46, {push: 1.06, settle: [0.05, 0.25]}), K(R.sign2 + 6.5, 'gamer', 'MCU', 4, -2, 42, {move: 'dolly', lead: 0.14, dur: 0.75, push: 1.07}) ] },
  { name: 'sign3', why: 'blue glow excuse bubbles -> MY FAULT?', keys: [ K(R.sign3, 'gamer', 'FS', -12, 5, 48, {push: 1.05, settle: [0.05, 0.28]}), K(R.sign3 + 7.0, 'gamer', 'MS', -6, 2, 46, {move: 'dolly', lead: 0.14, dur: 0.78, push: 1.06}) ] },
  { name: 'solution', why: 'calm marble-emerald atrium diary reflection', keys: [ K(R.solution, 'boss', 'FS', 14, 5, 48, {push: 1.04, settle: [0.05, 0.3]}), K(R.solution + 6.0, 'boss', 'MS', 8, 3, 46, {move: 'dolly', lead: 0.14, dur: 0.78, push: 1.05}) ] },
  { name: 'cta', why: 'calm glowing FOLLOW REVERSAL KING reveal', keys: [ K(R.cta, 'boss', 'MCU', 6, 2, 42, {push: 1.05, settle: [0.05, 0.3]}), K(R.cta + 4.5, ['gamer', 'boss'], 'FS', 8, 5, 48, {move: 'dolly', lead: 0.14, dur: 0.78, push: 1.04}) ] },
];
export const KICKS: Kick[] = [
  {t: R.hook, a: 1.0, z: 0.025},
  {t: R.sign1, a: 1.0, z: 0.028},
  {t: R.sign2, a: 1.0, z: 0.032},
  {t: R.sign3, a: 0.9, z: 0.025},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [
  {t: R.hook, a: 0.35},
  {t: R.sign1, a: 0.32},
  {t: R.sign2, a: 0.40},
  {t: R.sign3, a: 0.30},
  {t: R.solution, a: 0.22},
];
