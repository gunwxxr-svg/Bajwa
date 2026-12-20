import {TOTAL, shotAt, ease, W} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq, type ActName} from '../../engine/chars/rig';
import type {Expr} from '../../engine/chars/charparts';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';

export {TOTAL, shotAt};

export type Stage = {
  people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[];
  meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
};

function wSafe(shot: string, word: string, fallback: number): number {
  try {
    return Math.max(0, W(shot, word));
  } catch {
    return fallback;
  }
}

function mono(list: [number, ActName, Expr?][]): [number, ActName, Expr?][] {
  const out: [number, ActName, Expr?][] = [];
  for (const item of list) {
    const t = out.length === 0 ? Math.max(0, item[0]) : Math.max(out[out.length - 1][0] + 6, item[0]);
    out.push([t, item[1], item[2]]);
  }
  return out;
}

export function stage(f: number): Stage {
  const s = shotAt(f);
  const lf = s.lf;
  const P: PersonP[] = [];
  const Mt: MeterP[] = [];

  switch (s.name) {
    case 'hook': {
      const fHit = wSafe('hook', 'hit', 85);
      const u = ease(Math.max(0, Math.min(1, (lf - fHit) / 14)));
      P.push({
        who: 'man',
        p: [0.45, 0, 0.10],
        ...seq(lf, mono([
          [0, 'cross', 'proud'],
          [fHit, 'proud', 'smug'],
        ])),
        gaze: 'cam',
      });
      P.push({
        who: 'shopper2',
        p: [-0.75 - 0.95 * u, 0, 0.15],
        dir: 1,
        ...seq(lf, mono([
          [0, 'point', 'angry'],
          [fHit, 'shrug', 'shock'],
        ])),
        gaze: [0.45, 1.2, 0.1],
      });
      break;
    }

    case 'village': {
      const fDown = wSafe('village', 'knock', 92);
      P.push({
        who: 'man',
        p: [0.0, 0, 0.20],
        ...seq(lf, mono([
          [0, 'cross', 'smug'],
          [fDown, 'proud', 'happy'],
        ])),
        gaze: 'cam',
      });
      P.push({
        who: 'shopper2',
        p: [-1.45, 0, -0.25],
        sweat: true,
        ...seq(lf, mono([
          [0, 'flex', 'angry'],
          [fDown, 'tired', 'worried'],
        ])),
        gaze: [0.0, 1.2, 0.2],
      });
      P.push({
        who: 'cop',
        p: [1.45, 0, -0.25],
        sweat: lf >= fDown,
        ...seq(lf, mono([
          [0, 'point', 'angry'],
          [fDown, 'slump', 'shock'],
        ])),
        gaze: [0.0, 1.2, 0.2],
      });
      P.push({
        who: 'youngwoman',
        p: [-2.45, 0, -1.25],
        act: 'cheer',
        expr: 'surprised',
        gaze: [0.0, 1.2, 0.2],
      });
      P.push({
        who: 'kid',
        p: [2.45, 0, -1.25],
        act: 'bounce',
        expr: 'surprised',
        gaze: [0.0, 1.2, 0.2],
      });
      break;
    }

    case 'wrestler': {
      const fLift = wSafe('wrestler', 'lift', 165);
      P.push({
        who: 'rancher',
        p: [-0.35, 0, 0.25],
        ...seq(lf, mono([
          [0, 'walk', 'angry'],
          [32, 'flex', 'proud'],
          [fLift, 'eureka', 'rage'],
        ])),
        gaze: 'cam',
      });
      P.push({
        who: 'youngman',
        p: [1.45, 0, -0.55],
        sweat: true,
        act: 'shrug',
        expr: 'shock',
        gaze: [-0.35, 1.2, 0.25],
      });
      break;
    }

    case 'punch1': {
      const fPunch = wSafe('punch1', 'punched', 72);
      const fDid = wSafe('punch1', 'move', 135);
      const charge = ease(Math.max(0, Math.min(1, lf / Math.max(12, fPunch))));
      const recoil = ease(Math.max(0, Math.min(1, (lf - fPunch - 4) / 14)));
      const rx = -2.0 + 1.15 * charge - 0.85 * recoil;
      P.push({
        who: 'rancher',
        p: [rx, 0, 0.15],
        sweat: lf >= fDid,
        ...seq(lf, mono([
          [0, 'walk', 'angry'],
          [fPunch, 'point', 'rage'],
          [fPunch + 16, 'shrug', 'shock'],
        ])),
        gaze: [0.65, 1.2, 0.1],
      });
      P.push({
        who: 'man',
        p: [0.65, 0, 0.10],
        ...seq(lf, mono([
          [0, 'cross', 'neutral'],
          [fPunch, 'cross', 'smug'],
          [fDid, 'proud', 'happy'],
        ])),
        gaze: 'cam',
      });
      break;
    }

    case 'punch2': {
      const fImm = wSafe('punch2', 'immortal', 120);
      const hit1 = ease(Math.max(0, Math.min(1, (lf - 35) / 12)));
      P.push({
        who: 'rancher',
        p: [-1.10 - 0.75 * hit1, 0, 0.18],
        sweat: true,
        ...seq(lf, mono([
          [0, 'flex', 'rage'],
          [35, 'point', 'angry'],
          [60, 'slump', 'shock'],
        ])),
        gaze: [0.55, 1.2, 0.1],
      });
      P.push({
        who: 'man',
        p: [0.55, 0, 0.10],
        ...seq(lf, mono([
          [0, 'cross', 'proud'],
          [fImm, 'present', 'grin'],
        ])),
        gaze: 'cam',
      });
      P.push({
        who: 'youngwoman',
        p: [-2.45, 0, -1.15],
        act: lf >= fImm ? 'cheer' : 'idle',
        expr: lf >= fImm ? 'happy' : 'surprised',
        gaze: [0.55, 1.2, 0.1],
      });
      P.push({
        who: 'youngman',
        p: [2.25, 0, -1.15],
        act: lf >= fImm ? 'cheer' : 'idle',
        expr: lf >= fImm ? 'grin' : 'surprised',
        gaze: [0.55, 1.2, 0.1],
      });
      break;
    }

    case 'trainer': {
      const fFeet = wSafe('trainer', 'feet', 54);
      const fStep = wSafe('trainer', 'stepped', 110);
      const u = ease(Math.max(0, Math.min(1, (lf - fStep) / 20)));
      P.push({
        who: 'prof',
        p: [-1.35 + 0.55 * u, 0, 0.25],
        talk: true,
        ...seq(lf, mono([
          [0, 'think', 'neutral'],
          [fFeet, 'point', 'smirk'],
          [fStep, 'present', 'proud'],
        ])),
        gaze: [0.65, 0.4, 0.1],
      });
      P.push({
        who: 'man',
        p: [0.65, 0, 0.10],
        act: 'cross',
        expr: 'proud',
        gaze: [-0.8, 1.2, 0.25],
      });
      P.push({
        who: 'rancher',
        p: [2.05, 0, -0.55],
        act: 'shrug',
        expr: 'tired',
        gaze: [-0.8, 1.2, 0.25],
      });
      break;
    }

    case 'together': {
      const fTog = wSafe('together', 'together', 72);
      P.push({
        who: 'prof',
        p: [-0.95, 0, 0.20],
        talk: true,
        ...seq(lf, mono([
          [0, 'present', 'smirk'],
          [fTog, 'point', 'proud'],
        ])),
        gaze: [0.75, 0.4, 0.1],
      });
      P.push({
        who: 'man',
        p: [0.75, 0, 0.10],
        sweat: lf >= fTog,
        ...seq(lf, mono([
          [0, 'cross', 'neutral'],
          [fTog, 'idle', 'worried'],
        ])),
        gaze: 'cam',
      });
      break;
    }

    case 'knockdown': {
      const fPunch = wSafe('knockdown', 'punch', 24);
      const fFell = wSafe('knockdown', 'fell', 48);
      const knock = ease(Math.max(0, Math.min(1, (lf - fPunch) / 14)));
      P.push({
        who: 'rancher',
        p: [-1.15 + 0.35 * knock, 0, 0.18],
        ...seq(lf, mono([
          [0, 'point', 'rage'],
          [fFell, 'flex', 'shock'],
        ])),
        gaze: [0.70 + 1.15 * knock, 0.9, 0.1],
      });
      P.push({
        who: 'man',
        p: [0.70 + 1.15 * knock, 0, 0.10],
        sweat: true,
        ...seq(lf, mono([
          [0, 'idle', 'worried'],
          [fPunch, 'slump', 'shock'],
          [fFell, 'tired', 'shock'],
        ])),
        gaze: 'cam',
      });
      P.push({
        who: 'youngwoman',
        p: [-2.45, 0, -1.25],
        act: lf >= fFell ? 'shrug' : 'idle',
        expr: lf >= fFell ? 'shock' : 'neutral',
        gaze: [1.5, 1.0, 0.1],
      });
      P.push({
        who: 'prof',
        p: [-0.25, 0, -1.35],
        act: lf >= fFell ? 'cross' : 'think',
        expr: 'smug',
        gaze: [1.5, 1.0, 0.1],
      });
      break;
    }

    case 'diagram_wide': {
      const fBal = wSafe('diagram_wide', 'balance', 78);
      const fWide = wSafe('diagram_wide', 'wider', 142);
      P.push({
        who: 'prof',
        p: [-1.15, 0, 0.30],
        talk: true,
        ...seq(lf, mono([
          [0, 'present', 'proud'],
          [fBal, 'eureka', 'happy'],
          [fWide, 'point', 'proud'],
        ])),
        gaze: lf >= fWide ? [0.45, 2.2, -1.9] : 'cam',
      });
      P.push({
        who: 'man',
        p: [1.65, 0, -0.35],
        act: 'cross',
        expr: 'happy',
        gaze: [-1.15, 1.2, 0.30],
      });
      break;
    }

    case 'diagram_narrow': {
      const fForce = wSafe('diagram_narrow', 'force', 62);
      P.push({
        who: 'prof',
        p: [-1.15, 0, 0.30],
        talk: true,
        ...seq(lf, mono([
          [0, 'point', 'smirk'],
          [fForce, 'present', 'surprised'],
        ])),
        gaze: lf >= fForce ? [0.45, 2.2, -1.9] : 'cam',
      });
      P.push({
        who: 'man',
        p: [1.65, 0, -0.35],
        sweat: true,
        ...seq(lf, mono([
          [0, 'idle', 'worried'],
          [fForce, 'slump', 'shock'],
        ])),
        gaze: 'cam',
      });
      break;
    }

    case 'sting': {
      const fOne = wSafe('sting', 'changed', 100);
      P.push({
        who: 'prof',
        p: [-0.05, 0, 0.30],
        talk: true,
        ...seq(lf, mono([
          [0, 'present', 'proud'],
          [fOne, 'eureka', 'grin'],
        ])),
        gaze: 'cam',
      });
      P.push({
        who: 'man',
        p: [-1.45, 0, -0.25],
        sweat: lf >= fOne,
        ...seq(lf, mono([
          [0, 'cross', 'neutral'],
          [fOne, 'shrug', 'happy'],
        ])),
        gaze: [-0.05, 1.2, 0.3],
      });
      P.push({
        who: 'rancher',
        p: [1.45, 0, -0.25],
        ...seq(lf, mono([
          [0, 'flex', 'proud'],
          [fOne, 'slump', 'shock'],
        ])),
        gaze: [-0.05, 1.2, 0.3],
      });
      break;
    }
  }

  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: [], meters: Mt, things: {}, clock: 16.5 + f / 30 / 120, nStoryCars: 0};
}
