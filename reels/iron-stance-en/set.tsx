import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useIronStanceMats, IronStanceWorld, type IronStanceMats} from './scene3d';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => useIronStanceMats('en');

type P = {d: IronStanceMats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({d, f}) => <IronStanceWorld mats={d} f={f} />;
export const SetAfter: React.FC<P> = () => null;
