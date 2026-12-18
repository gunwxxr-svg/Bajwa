import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  banner: [[0, 1.15, -0.55], [1.65, 0.65, 0.2]],
  avatar: [[0, 0.92, -0.95], [1.4, 1.4, 0.1]],
};

export const TAKES: Take[] = [
  {
    name: 'ben',
    why: 'X CRAFTZ 16:9 YouTube banner centered in safe-zone',
    keys: [K(R.ben, ['teen', 'youngman', 'prop:banner'], 'FS', 0, 4, 48, {push: 1.0, arc: 0, settle: [0, 0.01]})],
  },
  {
    name: 'bhi',
    why: 'X CRAFTZ HINDI 16:9 YouTube banner centered in safe-zone',
    keys: [K(R.bhi, ['teen', 'youngwoman', 'prop:banner'], 'FS', 0, 4, 48, {push: 1.0, arc: 0, settle: [0, 0.01]})],
  },
  {
    name: 'pen',
    why: 'X CRAFTZ square-centered 1:1 profile avatar',
    keys: [K(R.pen, 'teen', 'FS', 0, 2, 42, {push: 1.0, arc: 0, sy: 0.1, settle: [0, 0.01]})],
  },
  {
    name: 'phi',
    why: 'X CRAFTZ HINDI square-centered 1:1 profile avatar',
    keys: [K(R.phi, 'teen', 'FS', 0, 2, 42, {push: 1.0, arc: 0, sy: 0.1, settle: [0, 0.01]})],
  },
];

export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
