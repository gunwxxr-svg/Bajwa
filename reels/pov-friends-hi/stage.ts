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

/** Safe local word frame with fallback if Whisper shifts timing. */
function wSafe(shot: string, word: string, fallback: number): number {
  try {
    return Math.max(0, W(shot, word));
  } catch {
    return fallback;
  }
}

/** Ensure seq() keyframes stay strictly increasing in frame index. */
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
      const fDost = wSafe('hook', 'दोस्त', 86);
      P.push({
        who: 'teen',
        p: [-0.62, 0, 0.25],
        talk: true,
        sweat: lf >= fDost,
        ...seq(lf, mono([
          [0, 'present', 'worried'],
          [38, 'lookSide', 'shock'],
          [fDost, 'slump', 'worried'],
        ])),
        gaze: lf >= fDost ? [0.68, 1.25, -0.35] : 'cam',
      });
      P.push({
        who: 'youngman',
        p: [0.68, 0, -0.35],
        ...seq(lf, mono([
          [0, 'wave', 'happy'],
          [fDost, 'cross', 'smug'],
        ])),
        gaze: lf >= fDost ? 'cam' : [-0.62, 1.2, 0.25],
      });
      P.push({
        who: 'gamer',
        p: [1.55, 0, -1.75],
        act: 'phone',
        expr: 'smirk',
        gaze: [-0.62, 1.1, 0.25],
      });
      break;
    }

    case 'imagine': {
      const fAsli = wSafe('imagine', 'असली', 62);
      P.push({
        who: 'teen',
        p: [-0.85, 0, 0.25],
        talk: true,
        sweat: lf >= fAsli,
        ...seq(lf, mono([
          [0, 'phone', 'neutral'],
          [28, 'think', 'worried'],
          [fAsli, 'point', 'surprised'],
        ])),
        gaze: lf >= fAsli ? [0.85, 1.9, -0.35] : 'cam',
      });
      break;
    }

    case 'three_faces': {
      const fPasand = wSafe('three_faces', 'पसंद', 14);
      const fBurai = wSafe('three_faces', 'बुराई', 54);
      const fSamne = wSafe('three_faces', 'सामने', 96);
      const fSab = wSafe('three_faces', 'सब', 138);
      P.push({
        who: 'youngwoman',
        p: [-1.25, 0, -0.3],
        ...seq(lf, mono([
          [0, 'idle', 'happy'],
          [fPasand, 'wink', 'happy'],
          [fSab, 'wave', 'grin'],
        ])),
        gaze: 'cam',
      });
      P.push({
        who: 'shopper2',
        p: [0.0, 0, -0.45],
        ...seq(lf, mono([
          [0, 'cross', 'smirk'],
          [fBurai, 'point', 'angry'],
          [fSab, 'shrug', 'smug'],
        ])),
        gaze: lf >= fBurai && lf < fSab ? [-1.25, 1.2, -0.3] : 'cam',
      });
      P.push({
        who: 'youngman',
        p: [1.25, 0, -0.3],
        sweat: lf >= fSamne,
        ...seq(lf, mono([
          [0, 'present', 'fake'],
          [fSamne, 'lookSide', 'worried'],
          [fSab, 'slump', 'shock'],
        ])),
        gaze: lf >= fSamne ? [0.0, 1.2, -0.45] : 'cam',
      });
      break;
    }

    case 'how': {
      const hop = ease(Math.min(1, lf / 12));
      P.push({
        who: 'teen',
        p: [0.0, 0, 0.25 + 0.08 * hop],
        talk: true,
        ...seq(lf, mono([
          [0, 'shrug', 'surprised'],
          [14, 'think', 'shock'],
        ])),
        gaze: 'cam',
      });
      break;
    }

    case 'app_share': {
      const fWA = wSafe('app_share', 'WhatsApp', 54);
      const fShare = wSafe('app_share', 'शेयर', 86);
      P.push({
        who: 'teen',
        p: [-1.0, 0, 0.2],
        talk: true,
        ...seq(lf, mono([
          [0, 'present', 'proud'],
          [fWA, 'point', 'grin'],
          [fShare, 'cheer', 'happy'],
        ])),
        gaze: lf >= fWA && lf < fShare ? [0.8, 1.9, -0.35] : 'cam',
      });
      break;
    }

    case 'anon_inbox': {
      const fMsg = wSafe('anon_inbox', 'मैसेज', 74);
      P.push({
        who: 'youngwoman',
        p: [-1.3, 0, -0.25],
        ...seq(lf, mono([
          [0, 'phone', 'wink'],
          [fMsg, 'wave', 'smirk'],
        ])),
        gaze: [0.0, 1.3, 0.3],
      });
      P.push({
        who: 'teen',
        p: [-0.05, 0, 0.3],
        talk: true,
        ...seq(lf, mono([
          [0, 'present', 'happy'],
          [fMsg, 'bounce', 'surprised'],
        ])),
        gaze: lf >= fMsg ? [0.2, 2.2, -1.4] : 'cam',
      });
      P.push({
        who: 'gamer',
        p: [1.3, 0, -0.25],
        ...seq(lf, mono([
          [0, 'phone', 'smug'],
          [fMsg, 'lookSide', 'grin'],
        ])),
        gaze: [0.0, 1.3, 0.3],
      });
      break;
    }

    case 'twist': {
      const fShak = wSafe('twist', 'शक', 68);
      const fUsi = wSafe('twist', 'उसी', 108);
      P.push({
        who: 'teen',
        p: [-0.88, 0, 0.28],
        talk: true,
        ...seq(lf, mono([
          [0, 'wink', 'smug'],
          [fShak, 'point', 'grin'],
        ])),
        gaze: lf >= fShak ? [0.82, 1.25, -0.1] : 'cam',
      });
      P.push({
        who: 'gamer',
        p: [0.82, 0, -0.1],
        sweat: lf >= fShak,
        ...seq(lf, mono([
          [0, 'phone', 'neutral'],
          [fShak, 'shrug', 'worried'],
          [fUsi, 'bounce', 'shock'],
        ])),
        gaze: lf >= fUsi ? 'cam' : [-0.88, 1.25, 0.28],
      });
      P.push({
        who: 'youngman',
        p: [1.85, 0, -0.75],
        ...seq(lf, mono([
          [0, 'lookSide', 'fake'],
          [fUsi, 'cross', 'worried'],
        ])),
        gaze: [0.82, 1.2, -0.1],
      });
      break;
    }

    case 'cta_loop': {
      const fLekin = wSafe('cta_loop', 'लेकिन', 68);
      const fBharosa = wSafe('cta_loop', 'भरोसा', 96);
      P.push({
        who: 'teen',
        p: [-0.45, 0, 0.3],
        talk: true,
        sweat: lf >= fBharosa,
        ...seq(lf, mono([
          [0, 'cheer', 'grin'],
          [26, 'present', 'proud'],
          [fLekin, 'lookSide', 'worried'],
          [fBharosa, 'slump', 'shock'],
        ])),
        gaze: lf >= fLekin ? [0.95, 1.25, -0.35] : 'cam',
      });
      P.push({
        who: 'youngman',
        p: [0.95, 0, -0.35],
        ...seq(lf, mono([
          [0, 'wave', 'happy'],
          [fLekin, 'cross', 'smug'],
        ])),
        gaze: lf >= fLekin ? 'cam' : [-0.45, 1.25, 0.3],
      });
      break;
    }
  }

  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: [], meters: Mt, things: {}, clock: 20.5 + f / 30 / 120, nStoryCars: 0};
}
