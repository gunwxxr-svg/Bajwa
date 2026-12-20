import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {usePovFriendsMats, PovFriendsWorld, type PovFriendsMats} from './scene3d';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => usePovFriendsMats();

type P = {d: PovFriendsMats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({d, f}) => <PovFriendsWorld mats={d} f={f} />;
export const SetAfter: React.FC<P> = () => null;
