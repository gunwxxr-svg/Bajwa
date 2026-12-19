import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {usePovThirdMats, PovThirdWorld, type PovThirdMats} from './scene3d';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => usePovThirdMats('en');

type P = {d: PovThirdMats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({d, f}) => <PovThirdWorld mats={d} f={f} />;
export const SetAfter: React.FC<P> = () => null;
