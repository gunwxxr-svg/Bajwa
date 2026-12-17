import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {
    name: 'market',
    why: 'hero in busy downtown market sidewalk, arcs out to reveal passing traffic and shoppers',
    keys: [
      K(R.market, 'youngman', 'MS', -114, 5, 46, {push: 1.06, settle: [0.06, 0.3]}),
      K(R.market + 1.3, 'youngman', 'FS', -122, 7, 48, {move: 'arc', lead: 0.15, dur: 0.9, push: 1.04}),
    ],
  },
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
