import {TOTAL, shotAt, W, ease} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import {LANE_E, LANE_W} from '../../engine/kits/downtown/townData';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';

export {TOTAL, shotAt};

export type Stage = {
  people: PersonP[];
  carts: CartP[];
  extra: string[];
  cars: CarP[];
  meters: MeterP[];
  things: Things;
  clock: number;
  nStoryCars: number;
};

export function stage(f: number): Stage {
  const s = shotAt(f);
  const lf = s.lf;
  const P: PersonP[] = [];
  const Mt: MeterP[] = [];
  const cars: CarP[] = [];

  if (s.name === 'hook' || s.name === 'problem') {
    const cxE = -6 + f * 0.35;
    const cxW = 6 - f * 0.35;
    cars.push(
      {p: [cxE, 0, LANE_E], ry: 0, col: '#2f6f73', spin: f * 0.35},
      {p: [cxW, 0, LANE_W], ry: Math.PI, col: '#e9b64a', spin: f * 0.35},
      {p: [-9.5, 0, 9.45], ry: 0, col: '#2a5f9a'},
      {p: [9.5, 0, 9.45], ry: 0, col: '#c8432a'},
    );
  }

  switch (s.name) {
    case 'hook': {
      // Scene 1: Daytime Local Business Shopfront Street
      const k1 = Math.max(14, W('hook', 'Website'));
      const k2 = Math.max(k1 + 14, W('hook', 'Manage'));
      P.push({
        who: 'youngman',
        p: [-1.05, 0, 6.4],
        talk: true,
        ...seq(lf, [[0, 'idle', 'neutral'], [k1, 'shrug', 'worried'], [k2, 'slump', 'worried']]),
        gaze: 'cam',
      });
      P.push({
        who: 'youngwoman',
        p: [1.05, 0, 6.5],
        ...seq(lf, [[0, 'idle', 'happy'], [k2, 'present', 'happy']]),
        gaze: [-1.05, 1.2, 6.4],
      });
      break;
    }
    case 'problem': {
      // Scene 1 continued: Digital solution offer right outside the shop
      const k1 = Math.max(12, W('problem', 'Digital'));
      P.push({
        who: 'youngman',
        p: [-1.05, 0, 6.4],
        ...seq(lf, [[0, 'shrug', 'worried'], [k1, 'idle', 'surprised']]),
        gaze: [1.05, 1.2, 6.5],
      });
      P.push({
        who: 'youngwoman',
        p: [1.05, 0, 6.5],
        talk: true,
        pointUp: true,
        ...seq(lf, [[0, 'present', 'happy'], [k1, 'eureka', 'grin']]),
        gaze: 'cam',
      });
      break;
    }
    case 'services': {
      // Scene 2: Sunlit Creative Brand Design Loft (z = -50)
      const u = ease(lf / 26);
      const yx = 0.85 - 0.35 * u;
      const yz = -50.4 + 0.55 * u;
      const k1 = Math.max(30, W('services', 'Meta'));
      const k2 = Math.max(k1 + 12, W('services', 'Social'));
      P.push({
        who: 'youngwoman',
        p: [yx, 0, yz],
        talk: true,
        ...seq(lf, [[0, 'walk', 'happy'], [26, 'present', 'proud'], [k1, 'point', 'happy'], [k2, 'eureka', 'grin']]),
        gaze: 'cam',
      });
      break;
    }
    case 'budget': {
      // Scene 2 continued: Reverse angle showing Affordable Price & Budget board
      P.push({
        who: 'youngwoman',
        p: [0.5, 0, -49.85],
        talk: true,
        ...seq(lf, [[0, 'present', 'happy'], [Math.max(12, W('budget', 'Affordable')), 'cheer', 'grin']]),
        gaze: 'cam',
      });
      break;
    }
    case 'branding': {
      // Scene 3: Neon Creator & Reels Launch Studio (z = -50)
      P.push({
        who: 'youngwoman',
        p: [0.55, 0, -49.85],
        talk: true,
        pointUp: true,
        ...seq(lf, [[0, 'present', 'proud'], [Math.max(16, W('branding', 'Branding')), 'point', 'happy']]),
        gaze: 'cam',
      });
      break;
    }
    case 'cta': {
      // Scene 3 finale: Low-angle CU on Instagram -> 3D Pullpush Zoom-Out FS reveal
      const k1 = Math.max(12, W('cta', 'Instagram'));
      const k2 = Math.max(k1 + 14, W('cta', 'Digital'));
      P.push({
        who: 'youngwoman',
        p: [0.75, 0, -49.85],
        talk: true,
        ...seq(lf, [[0, 'present', 'happy'], [k1, 'point', 'proud'], [k2, 'eureka', 'grin']]),
        gaze: 'cam',
      });
      P.push({
        who: 'youngman',
        p: [-0.95, 0, -50.05],
        act: 'cheer',
        expr: 'happy',
        gaze: [0.75, 1.2, -49.85],
      });
      break;
    }
  }

  autoGaze(P, Mt);
  return {
    people: P,
    carts: [],
    extra: [],
    cars,
    meters: Mt,
    things: {},
    clock: 11.2 + f / 30 / 120,
    nStoryCars: 0,
  };
}
