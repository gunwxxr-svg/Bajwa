import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, Set, Cart, type Mats} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import {usePlazaMats, PlazaEnvironment, StoryAnimatedProps, type PlazaMats} from './scene3d';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => {
  const store = useMats();
  const plaza = usePlazaMats('hi');
  return {store, plaza};
};

type D = {store: Mats; plaza: PlazaMats};
type P = {d: D; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({d, f, st, tod}) => (
  <>
    <Set m={d.store} f={f} />
    <Town tod={tod} />
    <StreetClock hours={st.clock} />
    <PlazaEnvironment mats={d.plaza} f={f} />
    {st.cars.map((c, i) => (
      <Car key={i} c={c} />
    ))}
    {st.carts.map((c, i) => (
      <Cart key={'ct' + i} m={d.store} c={c} f={f} />
    ))}
  </>
);

export const SetAfter: React.FC<P> = ({d, f}) => <StoryAnimatedProps mats={d.plaza} f={f} />;
