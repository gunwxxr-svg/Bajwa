import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {drawBrick, drawClock, drawWood} from '../../engine/look/draw';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import {shotAt, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};

const INKC = '#241726';
const FONT = '"Archivo Black", Impact, sans-serif';
const [RX, RZ] = [0, -50];
const BZ = RZ - 5.0;

const cv = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
};

const tx = (c: HTMLCanvasElement, repeatX = 1, repeatY = 1) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeatX !== 1 || repeatY !== 1) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
  }
  return t;
};

const txt = (g: CanvasRenderingContext2D, t: string, x: number, y: number, px: number, col: string) => {
  g.fillStyle = col;
  g.font = `${px}px ${FONT}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(t, x, y);
};

const rnd = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);

function drawSurface(kind: 'radar' | 'penthouse' | 'marble' | 'wood', rx: number, ry: number) {
  const [c, g] = cv(512, 512);
  const r = rnd(kind === 'radar' ? 13 : kind === 'penthouse' ? 17 : 19);
  if (kind === 'radar') {
    g.fillStyle = '#1d273b';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(56,189,248,0.12)';
    g.lineWidth = 2;
    for (let x = 0; x < 512; x += 64) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 340);
      g.stroke();
    }
    g.fillStyle = '#121928';
    g.fillRect(0, 340, 512, 172);
    g.fillStyle = '#38bdf8';
    g.fillRect(0, 336, 512, 6);
  } else if (kind === 'penthouse') {
    g.fillStyle = '#8b6d4b';
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = 'rgba(255,235,195,0.14)';
    for (let x = 0; x < 512; x += 48) g.fillRect(x, 0, 6, 336);
    g.fillStyle = '#4a3120';
    g.fillRect(0, 336, 512, 176);
    g.fillStyle = '#d6ac3c';
    g.fillRect(0, 328, 512, 10);
    g.strokeStyle = INKC;
    g.lineWidth = 4;
    for (const x of [24, 276]) g.strokeRect(x, 358, 212, 134);
  } else if (kind === 'marble') {
    g.fillStyle = '#252c3b';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 128) {
      for (let x = 0; x < 512; x += 128) {
        g.fillStyle = ((x / 128 + y / 128) % 2) === 0 ? '#2b3446' : '#212836';
        g.fillRect(x, y, 128, 128);
        g.strokeStyle = '#141923';
        g.lineWidth = 3;
        g.strokeRect(x, y, 128, 128);
      }
    }
  } else {
    g.fillStyle = '#9c6838';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      g.fillStyle = ['#9c6838', '#905e30', '#a6703f', '#966234'][(y / 64) % 4];
      g.fillRect(0, y, 512, 64);
      g.strokeStyle = 'rgba(110,60,24,0.32)';
      g.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        const yy = y + 10 + r() * 44;
        g.beginPath();
        g.moveTo(0, yy);
        g.lineTo(512, yy);
        g.stroke();
      }
    }
    g.strokeStyle = INKC;
    g.lineWidth = 3;
    for (let y = 0; y <= 512; y += 64) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(512, y);
      g.stroke();
    }
  }
  return tx(c, rx, ry);
}

function drawCeiling(dark: boolean) {
  const [c, g] = cv(256, 256);
  g.fillStyle = dark ? '#1a2030' : '#7b6c56';
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = dark ? '#0f1420' : '#3a2719';
  for (let y = 0; y < 256; y += 128) g.fillRect(0, y, 256, 22);
  return tx(c, 4, 6);
}

function drawPatch(kind: 'window' | 'pool') {
  const [c, g] = cv(256, 256);
  if (kind === 'pool') {
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.45, 'rgba(255,255,255,0.75)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
  } else {
    g.filter = 'blur(5px)';
    g.fillStyle = '#ffffff';
    for (const [x, y] of [[20, 20], [134, 20], [20, 134], [134, 134]]) g.fillRect(x, y, 102, 102);
  }
  return tx(c);
}

function drawSkylineWin(sunset: boolean) {
  const [c, g] = cv(320, 240);
  const r = rnd(sunset ? 29 : 31);
  const sk = g.createLinearGradient(0, 0, 0, 185);
  sk.addColorStop(0, sunset ? '#c8603a' : '#0f172a');
  sk.addColorStop(1, sunset ? '#f6cf8a' : '#1e293b');
  g.fillStyle = sk;
  g.fillRect(0, 0, 320, 240);
  if (sunset) {
    g.fillStyle = '#fff1c2';
    g.beginPath();
    g.arc(240, 62, 26, 0, 7);
    g.fill();
  }
  g.fillStyle = sunset ? '#3b2c3a' : '#0b101b';
  for (let x = 4; x < 316; x += 28) {
    const h = 55 + r() * 95;
    g.fillRect(x, 240 - h, 22, h);
    g.fillStyle = sunset ? '#f59e0b' : '#38bdf8';
    for (let wy = 240 - h + 10; wy < 224; wy += 18) {
      if (r() < 0.45) g.fillRect(x + 5, wy, 5, 7);
      if (r() < 0.45) g.fillRect(x + 12, wy, 5, 7);
    }
    g.fillStyle = sunset ? '#3b2c3a' : '#0b101b';
  }
  g.strokeStyle = INKC;
  g.lineWidth = 10;
  g.strokeRect(0, 0, 320, 240);
  return tx(c);
}

function drawScreen(mode: 'arena' | 'radar' | 'king') {
  const [c, g] = cv(512, 320);
  g.fillStyle = '#0f172a';
  g.fillRect(0, 0, 512, 320);
  g.strokeStyle = 'rgba(148,163,184,0.16)';
  g.lineWidth = 1.5;
  for (let x = 32; x < 512; x += 48) {
    g.beginPath();
    g.moveTo(x, 46);
    g.lineTo(x, 290);
    g.stroke();
  }
  for (let y = 60; y < 300; y += 44) {
    g.beginPath();
    g.moveTo(20, y);
    g.lineTo(492, y);
    g.stroke();
  }
  if (mode === 'arena') {
    g.fillStyle = '#ef4444';
    g.fillRect(28, 12, 260, 32);
    txt(g, 'TRAP! REVERSAL!', 158, 28, 19, '#ffffff');
    const heights = [60, 95, 135, 190, 220, 120, 55];
    heights.forEach((h, i) => {
      g.fillStyle = i < 5 ? '#22c55e' : '#ef4444';
      g.fillRect(46 + i * 62, 275 - h, 36, h);
    });
  } else if (mode === 'radar') {
    g.fillStyle = '#38bdf8';
    g.fillRect(28, 12, 268, 32);
    txt(g, 'ORDER FLOW RADAR', 162, 28, 18, '#0f172a');
    g.fillStyle = '#1e293b';
    g.fillRect(28, 72, 214, 190);
    g.strokeStyle = '#ef4444';
    g.lineWidth = 3;
    g.strokeRect(28, 72, 214, 190);
    txt(g, 'BUYERS', 135, 126, 22, '#f8fafc');
    txt(g, 'TRAPPED', 135, 172, 22, '#ef4444');
    g.fillStyle = '#1e293b';
    g.fillRect(270, 72, 214, 190);
    g.strokeStyle = '#22c55e';
    g.strokeRect(270, 72, 214, 190);
    txt(g, 'SELLERS', 377, 126, 22, '#f8fafc');
    txt(g, 'WEAK', 377, 172, 22, '#22c55e');
  } else {
    g.fillStyle = '#f59e0b';
    g.fillRect(28, 12, 250, 32);
    txt(g, 'ONLY DISCIPLINE', 153, 28, 19, '#0f172a');
    g.fillStyle = '#1e293b';
    g.fillRect(36, 72, 440, 130);
    g.strokeStyle = '#22c55e';
    g.lineWidth = 4;
    g.strokeRect(36, 72, 440, 130);
    txt(g, 'NO EMOTION • NO BLIND ENTRY', 256, 114, 19, '#f8fafc');
    txt(g, 'I AM REVERSAL KING!', 256, 162, 22, '#f59e0b');
    g.fillStyle = '#22c55e';
    g.fillRect(136, 224, 240, 44);
    txt(g, 'CONFIRMED LEVEL', 256, 246, 18, '#0b101b');
  }
  g.strokeStyle = '#334155';
  g.lineWidth = 8;
  g.strokeRect(0, 0, 512, 320);
  return tx(c);
}

function drawArenaSign() {
  const [c, g] = cv(512, 128);
  g.fillStyle = '#161b26';
  g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#f59e0b';
  g.lineWidth = 8;
  g.strokeRect(6, 6, 500, 116);
  txt(g, 'THE STOCK ARENA', 256, 48, 32, '#f8fafc');
  txt(g, 'MILLIONS EVERY SECOND', 256, 94, 20, '#f59e0b');
  return tx(c);
}

function drawPoster(title: string, sub: string, bg: string, fg: string) {
  const [c, g] = cv(256, 320);
  g.fillStyle = bg;
  g.fillRect(0, 0, 256, 320);
  g.strokeStyle = INKC;
  g.lineWidth = 10;
  g.strokeRect(8, 8, 240, 304);
  g.fillStyle = fg;
  g.fillRect(24, 34, 208, 42);
  txt(g, title, 128, 55, 20, bg);
  txt(g, sub, 128, 180, 20, fg);
  return tx(c);
}

const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 16);
const plane = new THREE.PlaneGeometry(1, 1);
const ico = new THREE.IcosahedronGeometry(1, 1);

const B: React.FC<{m: THREE.Material; p: V3; s: V3; r?: V3}> = ({m, p, s, r}) => (
  <mesh geometry={box} material={m} position={p} scale={s} rotation={r} castShadow receiveShadow />
);
const C: React.FC<{m: THREE.Material; p: V3; s: V3; r?: V3; g?: THREE.BufferGeometry}> = ({m, p, s, r, g = cyl}) => (
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow receiveShadow />
);
const Q: React.FC<{m: THREE.Material; p: V3; s: [number, number]; r?: V3}> = ({m, p, s, r}) => (
  <mesh geometry={plane} material={m} position={p} scale={[s[0], s[1], 1]} rotation={r} />
);
const Patch: React.FC<{mat: THREE.Material; p: V3; s: [number, number]; rz?: number}> = ({mat, p, s, rz = 0}) => (
  <mesh geometry={plane} material={mat} position={p} rotation={[-Math.PI / 2, 0, rz]} scale={[s[0], s[1], 1]} renderOrder={2} />
);

export const useSetData = () =>
  useMemo(() => {
    const T = (o: THREE.MeshToonMaterialParameters) => lookToon(o);
    const G = (o: THREE.MeshToonMaterialParameters) => lookToon(o, 1);
    const A = (map: THREE.Texture, color: string) =>
      new THREE.MeshBasicMaterial({
        map,
        color,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      });
    return {
      brick: T({map: drawBrick('#783a2c', '#d8c9a8')}),
      stone: T({color: '#e5dac2'}),
      arenaSign: new THREE.MeshBasicMaterial({map: drawArenaSign()}),
      wallRadar: T({map: drawSurface('radar', 6, 1)}),
      wallPenthouse: T({map: drawSurface('penthouse', 6, 1)}),
      floorMarble: T({map: drawSurface('marble', 6, 8)}),
      floorWood: T({map: drawSurface('wood', 6, 8)}),
      ceilDark: new THREE.MeshBasicMaterial({map: drawCeiling(true)}),
      ceilWarm: new THREE.MeshBasicMaterial({map: drawCeiling(false)}),
      sun: A(drawPatch('window'), '#ffe8b8'),
      cyanPool: A(drawPatch('pool'), '#38bdf8'),
      winNight: new THREE.MeshBasicMaterial({map: drawSkylineWin(false)}),
      winSunset: new THREE.MeshBasicMaterial({map: drawSkylineWin(true)}),
      oak: T({map: drawWood('#a8743e', {planks: 2, seed: 7})}),
      walnut: T({map: drawWood('#5e3a22', {planks: 3, seed: 8})}),
      dark: T({color: '#161b26'}),
      frame: T({color: '#0f141e'}),
      brass: G({color: '#e0b23c'}),
      metal: G({color: '#64748b'}),
      cyan: T({color: '#38bdf8'}),
      green: T({color: '#22c55e'}),
      red: G({color: '#ef4444'}),
      gold: T({color: '#f59e0b'}),
      leaf: T({color: '#3f8a4b'}),
      pot: T({color: '#b86834'}),
      rugNavy: T({color: '#132238'}),
      rugGold: T({color: '#7a2f32'}),
      clock: T({map: drawClock()}),
      posterL: T({map: drawPoster('BUYERS', 'TRAPPED', '#1e293b', '#ef4444')}),
      posterR: T({map: drawPoster('ONLY', 'DISCIPLINE', '#f6e7c8', '#1e293b')}),
      scrArena: new THREE.MeshBasicMaterial({map: drawScreen('arena')}),
      scrRadar: new THREE.MeshBasicMaterial({map: drawScreen('radar')}),
      scrKing: new THREE.MeshBasicMaterial({map: drawScreen('king')}),
    };
  }, []);

type Mats = ReturnType<typeof useSetData>;
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

const RoomShell: React.FC<{wall: THREE.Material; floor: THREE.Material; ceil: THREE.Material}> = ({wall, floor, ceil}) => (
  <group>
    <B m={floor} p={[RX, -0.25, RZ + 2.5]} s={[14.0, 0.5, 16.5]} />
    <B m={ceil} p={[RX, 4.75, RZ + 2.5]} s={[14.0, 0.1, 16.5]} />
    <B m={wall} p={[RX, 2.35, BZ]} s={[14.0, 4.7, 0.2]} />
    <B m={wall} p={[RX, 2.35, RZ + 10.2]} s={[14.0, 4.7, 0.2]} />
    <B m={wall} p={[RX - 6.65, 2.35, RZ + 2.5]} s={[0.2, 4.7, 16.0]} />
    <B m={wall} p={[RX + 6.65, 2.35, RZ + 2.5]} s={[0.2, 4.7, 16.0]} />
  </group>
);

export const SetBefore: React.FC<P> = ({d, f, st, tod}) => {
  const shot = shotAt(f).name;
  const isOutdoor = shot === 'hook' || shot === 'crowd';
  const isRadar = shot === 'mindset' || shot === 'levels';
  const isPenthouse = shot === 'discipline' || shot === 'king';

  return (
    <group>
      {/* SCENE 1: Golden Dusk 3D Financial Street + Market Arena */}
      <group visible={isOutdoor}>
        <Town tod={tod} />
        <StreetClock hours={st.clock} />
        {st.cars.map((c, i) => (
          <Car key={i} c={c} />
        ))}
        <group position={[0, 0, 1.1]}>
          <B m={d.brick} p={[0, 4.8, 0]} s={[8.2, 9.6, 6.0]} />
          <B m={d.stone} p={[0, 9.8, 0]} s={[8.5, 0.45, 6.3]} />
          {[-3.4, -1.6, 1.6, 3.4].map((cx) => (
            <B key={cx} m={d.stone} p={[cx, 2.3, 3.06]} s={[0.55, 4.6, 0.22]} />
          ))}
          <B m={d.frame} p={[0, 1.35, 3.05]} s={[2.1, 2.7, 0.1]} />
          <B m={d.brass} p={[0, 2.75, 3.1]} s={[2.25, 0.12, 0.14]} />
          <B m={d.frame} p={[0, 3.9, 3.1]} s={[5.4, 1.35, 0.16]} />
          <Q m={d.arenaSign} p={[0, 3.9, 3.19]} s={[5.2, 1.2]} />
          <Q m={d.scrArena} p={[0, 6.4, 3.04]} s={[3.2, 1.9]} />
        </group>
      </group>

      {/* SCENE 2: Blue-Night Order-Flow Radar War-Room (z = -50) */}
      <group visible={isRadar}>
        <RoomShell wall={d.wallRadar} floor={d.floorMarble} ceil={d.ceilDark} />
        <B m={d.frame} p={[0, 2.35, BZ + 0.14]} s={[3.8, 2.2, 0.08]} />
        <Q m={d.scrRadar} p={[0, 2.35, BZ + 0.19]} s={[3.6, 2.04]} />
        <B m={d.frame} p={[-3.2, 2.2, BZ + 0.14]} s={[1.6, 1.25, 0.06]} />
        <Q m={d.winNight} p={[-3.2, 2.2, BZ + 0.18]} s={[1.46, 1.12]} />
        <B m={d.frame} p={[3.2, 2.2, BZ + 0.14]} s={[1.6, 1.25, 0.06]} />
        <Q m={d.winNight} p={[3.2, 2.2, BZ + 0.18]} s={[1.46, 1.12]} />
        <group position={[0, 0, RZ - 2.5]}>
          <B m={d.metal} p={[0, 0.75, 0]} s={[2.8, 0.06, 0.78]} />
          <B m={d.dark} p={[-1.2, 0.37, 0]} s={[0.14, 0.74, 0.7]} />
          <B m={d.dark} p={[1.2, 0.37, 0]} s={[0.14, 0.74, 0.7]} />
          {[-0.8, 0.8].map((mx) => (
            <group key={mx} position={[mx, 0.78, -0.14]}>
              <B m={d.frame} p={[0, 0.31, 0]} s={[0.78, 0.48, 0.04]} />
              <Q m={d.scrRadar} p={[0, 0.31, 0.025]} s={[0.72, 0.42]} />
            </group>
          ))}
        </group>
        <Patch mat={d.cyanPool} p={[0, 0.01, RZ - 0.1]} s={[3.2, 2.0]} />
        <B m={d.rugNavy} p={[0, 0.004, RZ - 0.1]} s={[3.8, 0.006, 2.0]} />
        <B m={d.dark} p={[-4.2, 1.1, BZ + 0.35]} s={[0.9, 2.2, 0.6]} />
        <B m={d.cyan} p={[-4.2, 1.65, BZ + 0.66]} s={[0.7, 0.05, 0.02]} />
        <B m={d.dark} p={[4.2, 1.1, BZ + 0.35]} s={[0.9, 2.2, 0.6]} />
        <B m={d.green} p={[4.2, 1.65, BZ + 0.66]} s={[0.7, 0.05, 0.02]} />
      </group>

      {/* SCENE 3: Golden Sunset Skyscraper Penthouse (z = -50) */}
      <group visible={isPenthouse}>
        <RoomShell wall={d.wallPenthouse} floor={d.floorWood} ceil={d.ceilWarm} />
        {/* Giant I AM REVERSAL KING screen */}
        <B m={d.frame} p={[0, 2.35, BZ + 0.14]} s={[3.8, 2.2, 0.08]} />
        <Q m={d.scrKing} p={[0, 2.35, BZ + 0.19]} s={[3.6, 2.04]} />
        {/* Panoramic Golden Sunset City Skyline Windows flanking the screen */}
        <B m={d.walnut} p={[-3.3, 2.25, BZ + 0.14]} s={[2.0, 1.5, 0.06]} />
        <Q m={d.winSunset} p={[-3.3, 2.25, BZ + 0.18]} s={[1.86, 1.36]} />
        <B m={d.walnut} p={[3.3, 2.25, BZ + 0.14]} s={[2.0, 1.5, 0.06]} />
        <Q m={d.winSunset} p={[3.3, 2.25, BZ + 0.18]} s={[1.86, 1.36]} />
        {/* Additive golden sunset sunbeams on floor */}
        <Patch mat={d.sun} p={[-2.8, 0.009, RZ - 1.2]} s={[2.4, 1.5]} rz={0.18} />
        <Patch mat={d.sun} p={[2.8, 0.009, RZ - 1.2]} s={[2.4, 1.5]} rz={-0.18} />
        {/* Executive Oak & Brass Desk + Golden Trophies */}
        <group position={[0, 0, RZ - 2.5]}>
          <B m={d.oak} p={[0, 0.75, 0]} s={[2.8, 0.06, 0.78]} />
          <B m={d.walnut} p={[-1.25, 0.37, 0]} s={[0.16, 0.74, 0.7]} />
          <B m={d.walnut} p={[1.25, 0.37, 0]} s={[0.16, 0.74, 0.7]} />
          {[-0.9, 0.9].map((txp) => (
            <group key={txp} position={[txp, 0.78, 0]}>
              <C m={d.brass} p={[0, 0.16, 0]} s={[0.09, 0.32, 0.09]} />
              <C m={d.gold} p={[0, 0.34, 0]} s={[0.14, 0.08, 0.14]} />
            </group>
          ))}
          <B m={d.frame} p={[0, 1.09, -0.14]} s={[0.82, 0.5, 0.04]} />
          <Q m={d.scrKing} p={[0, 1.09, -0.115]} s={[0.75, 0.44]} />
        </group>
        {/* Flanking Plants & Gold-Trimmed Carpet */}
        <group position={[-2.4, 0, RZ - 2.2]}>
          <C m={d.pot} p={[0, 0.2, 0]} s={[0.18, 0.4, 0.18]} />
          <C m={d.leaf} g={ico} p={[0, 0.58, 0]} s={[0.28, 0.32, 0.28]} />
        </group>
        <group position={[2.4, 0, RZ - 2.2]}>
          <C m={d.pot} p={[0, 0.2, 0]} s={[0.18, 0.4, 0.18]} />
          <C m={d.leaf} g={ico} p={[0, 0.58, 0]} s={[0.28, 0.32, 0.28]} />
        </group>
        <B m={d.brass} p={[0, 0.004, RZ - 0.1]} s={[3.8, 0.004, 2.0]} />
        <B m={d.rugGold} p={[0, 0.007, RZ - 0.1]} s={[3.55, 0.004, 1.75]} />
      </group>
    </group>
  );
};

export const SetAfter: React.FC<P> = () => null;
