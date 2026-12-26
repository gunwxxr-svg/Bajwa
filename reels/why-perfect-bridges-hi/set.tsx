import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {cl, shotAt} from '../../engine/core/clock';
import {BridgeWorld, useBridgeMats, type BridgeMats, type BridgeState} from './bridgeWorld';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: 'why-perfect-bridges-hi/voice.wav',
  bed: 'why-perfect-bridges-hi/bed_sfx.wav',
};

export const useSetData = () => useBridgeMats('hi');

function stateFor(f: number): BridgeState {
  const s = shotAt(f);
  const u = cl(s.lf / Math.max(1, s.len));
  switch (s.name) {
    case 'hook':
      return {shot: s.name, lf: s.lf, wind: 0.28, autumn: 0, storm: 0, sparks: 1.0, twist: 0, snap: 0, showPaper: false, showCars: false, showRibbon: true};
    case 'race':
      return {shot: s.name, lf: s.lf, wind: 0.42, autumn: 0, storm: 0, sparks: 0.4, twist: 0, snap: 0, showPaper: false, showCars: true, showRibbon: true};
    case 'boss':
      return {shot: s.name, lf: s.lf, wind: 0.30, autumn: 0, storm: 0, sparks: 0.85, twist: 0, snap: 0, showPaper: false, showCars: false, showRibbon: true};
    case 'refuse':
      return {shot: s.name, lf: s.lf, wind: 0.34, autumn: 0, storm: 0, sparks: 0.2, twist: 0, snap: 0, showPaper: false, showCars: false, showRibbon: true};
    case 'rival':
      return {shot: s.name, lf: s.lf, wind: 0.45, autumn: 0, storm: 0, sparks: 0, twist: 0, snap: 0, showPaper: u > 0.48, showCars: true, showRibbon: false};
    case 'autumn':
      return {shot: s.name, lf: s.lf, wind: 0.65 + u * 0.2, autumn: 1.0, storm: 0, sparks: 0, twist: 0.14 * u, snap: 0, showPaper: false, showCars: true, showRibbon: false};
    case 'sail':
      return {shot: s.name, lf: s.lf, wind: 0.92, autumn: 0.3, storm: cl(0.3 + u * 0.6), sparks: 0, twist: cl(0.35 + u * 0.65), snap: 0, showPaper: false, showCars: true, showRibbon: false};
    case 'steady':
      return {shot: s.name, lf: s.lf, wind: 1.0, autumn: 0, storm: 0.78, sparks: 0, twist: 1.0, snap: 0, showPaper: false, showCars: false, showRibbon: false};
    case 'snap':
      return {
        shot: s.name,
        lf: s.lf,
        wind: u < 0.62 ? 1.0 : 0.35,
        autumn: 0,
        storm: u < 0.62 ? 0.85 : 0,
        sparks: u >= 0.62 ? 1.0 : 0,
        twist: 1.0,
        snap: u < 0.62 ? cl(u / 0.56) : 0,
        showPaper: false,
        showCars: false,
        showRibbon: u >= 0.62,
      };
    default:
      return {shot: s.name, lf: s.lf, wind: 0.3, autumn: 0, storm: 0, sparks: 0, twist: 0, snap: 0, showPaper: false, showCars: true, showRibbon: false};
  }
}

type P = {d: BridgeMats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, tod}) => <BridgeWorld d={d} f={f} tod={tod} st={stateFor(f)} />;
export const SetAfter: React.FC<P> = () => null;
