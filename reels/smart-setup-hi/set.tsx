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

function drawSurface(kind: 'lounge' | 'gallery' | 'herring' | 'parquet', rx: number, ry: number) {
  const [c, g] = cv(512, 512);
  const r = rnd(kind === 'lounge' ? 41 : kind === 'gallery' ? 43 : 47);
  if (kind === 'lounge') {
    g.fillStyle = '#5c3b2e';
    g.fillRect(0, 0, 512, 336);
    g.fillStyle = 'rgba(255,210,180,0.08)';
    for (let y = 0; y < 336; y += 42) {
      for (let x = ((y / 42) % 2) * 48; x < 512; x += 96) g.fillRect(x, y, 88, 36);
    }
    g.fillStyle = '#362119';
    g.fillRect(0, 336, 512, 176);
    g.fillStyle = '#b8864e';
    g.fillRect(0, 328, 512, 10);
  } else if (kind === 'gallery') {
    g.fillStyle = '#c8c4b4';
    g.fillRect(0, 0, 512, 336);
    g.strokeStyle = 'rgba(40,55,80,0.18)';
    g.lineWidth = 3;
    for (const x of [24, 272]) g.strokeRect(x, 28, 216, 280);
    g.fillStyle = '#2c3d59';
    g.fillRect(0, 336, 512, 176);
    g.fillStyle = '#d6ac3c';
    g.fillRect(0, 328, 512, 10);
  } else if (kind === 'herring') {
    g.fillStyle = '#6c4228';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      g.fillStyle = ['#6c4228', '#5e3820', '#764a2e', '#643c24'][(y / 64) % 4];
      g.fillRect(0, y, 512, 64);
      g.strokeStyle = 'rgba(20,10,5,0.3)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(512, y);
      g.stroke();
    }
  } else {
    g.fillStyle = '#b88b54';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      g.fillStyle = ['#b88b54', '#ab7e48', '#c29660', '#b1834c'][(y / 64) % 4];
      g.fillRect(0, y, 512, 64);
      g.strokeStyle = 'rgba(90,50,20,0.28)';
      g.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        const yy = y + 12 + r() * 40;
        g.beginPath();
        g.moveTo(0, yy);
        g.lineTo(512, yy);
        g.stroke();
      }
    }
  }
  return tx(c, rx, ry);
}

function drawCeiling(dark: boolean) {
  const [c, g] = cv(256, 256);
  g.fillStyle = dark ? '#2a201b' : '#c4bca8';
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = dark ? '#1a120e' : '#5e4632';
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

function drawBankSign() {
  const [c, g] = cv(512, 128);
  g.fillStyle = '#141e30';
  g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#e0b23c';
  g.lineWidth = 8;
  g.strokeRect(6, 6, 500, 116);
  txt(g, 'TRADING CENTRAL', 256, 48, 32, '#f8fafc');
  txt(g, 'FAKE BREAKOUT  •  REVERSAL', 256, 94, 19, '#ef4444');
  return tx(c);
}

function drawSetupChart(mode: 'fakeout' | 'setup' | 'king') {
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
  if (mode === 'fakeout') {
    g.fillStyle = '#ef4444';
    g.fillRect(28, 12, 260, 32);
    txt(g, 'BLIND ENTRY TRAP!', 158, 28, 18, '#ffffff');
    [70, 120, 175, 220, 135, 65].forEach((h, i) => {
      g.fillStyle = i < 4 ? '#22c55e' : '#ef4444';
      g.fillRect(58 + i * 68, 276 - h, 38, h);
    });
  } else if (mode === 'setup') {
    g.fillStyle = '#38bdf8';
    g.fillRect(28, 12, 275, 32);
    txt(g, 'SUPPORT & TRENDLINE', 165, 28, 17, '#0f172a');
    // Support & Resistance horizontal lines
    g.strokeStyle = '#22c55e';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(28, 236);
    g.lineTo(484, 236);
    g.stroke();
    g.strokeStyle = '#ef4444';
    g.beginPath();
    g.moveTo(28, 86);
    g.lineTo(484, 86);
    g.stroke();
    // Diagonal Trendline
    g.strokeStyle = '#f59e0b';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(40, 260);
    g.lineTo(460, 96);
    g.stroke();
    txt(g, 'SETUP CONFIRMED!', 336, 266, 18, '#22c55e');
  } else {
    g.fillStyle = '#f59e0b';
    g.fillRect(28, 12, 250, 32);
    txt(g, 'TRADE SMART', 153, 28, 19, '#0f172a');
    g.fillStyle = '#1e293b';
    g.fillRect(36, 72, 440, 128);
    g.strokeStyle = '#22c55e';
    g.lineWidth = 4;
    g.strokeRect(36, 72, 440, 128);
    txt(g, 'STAY DISCIPLINED', 256, 114, 20, '#f8fafc');
    txt(g, 'THIS IS REVERSAL KING!', 256, 160, 21, '#f59e0b');
    g.fillStyle = '#22c55e';
    g.fillRect(136, 224, 240, 44);
    txt(g, 'RIGHT DECISION', 256, 246, 18, '#0b101b');
  }
  g.strokeStyle = '#334155';
  g.lineWidth = 8;
  g.strokeRect(0, 0, 512, 320);
  return tx(c);
}

function drawDayWindow() {
  const [c, g] = cv(256, 320);
  const sk = g.createLinearGradient(0, 0, 0, 240);
  sk.addColorStop(0, '#6fa6d8');
  sk.addColorStop(1, '#d8e8f0');
  g.fillStyle = sk;
  g.fillRect(0, 0, 256, 320);
  g.fillStyle = '#4f9a46';
  g.beginPath();
  g.arc(70, 210, 46, 0, 7);
  g.arc(185, 215, 42, 0, 7);
  g.fill();
  g.fillStyle = '#6aaa4a';
  g.fillRect(0, 240, 256, 80);
  g.strokeStyle = INKC;
  g.lineWidth = 14;
  g.strokeRect(0, 0, 256, 320);
  g.beginPath();
  g.moveTo(128, 0);
  g.lineTo(128, 320);
  g.moveTo(0, 160);
  g.lineTo(256, 160);
  g.stroke();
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
  txt(g, title, 128, 55, 19, bg);
  txt(g, sub, 128, 180, 19, fg);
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
      stone: T({color: '#dfd5be'}),
      navy: T({color: '#1f2b42'}),
      bankSign: new THREE.MeshBasicMaterial({map: drawBankSign()}),
      wallLounge: T({map: drawSurface('lounge', 6, 1)}),
      wallGallery: T({map: drawSurface('gallery', 6, 1)}),
      floorHerring: T({map: drawSurface('herring', 6, 8)}),
      floorParquet: T({map: drawSurface('parquet', 6, 8)}),
      ceilDark: new THREE.MeshBasicMaterial({map: drawCeiling(true)}),
      ceilIvory: new THREE.MeshBasicMaterial({map: drawCeiling(false)}),
      sun: A(drawPatch('window'), '#fff1d6'),
      lampPool: A(drawPatch('pool'), '#9a6a38'),
      viewDay: T({map: drawDayWindow()}),
      oak: T({map: drawWood('#a8743e', {planks: 2, seed: 7})}),
      walnut: T({map: drawWood('#5e3a22', {planks: 3, seed: 8})}),
      dark: T({color: '#1c181d'}),
      frame: T({color: '#121826'}),
      brass: G({color: '#e0b23c'}),
      mug: G({color: '#f4ead8'}),
      coffee: G({color: '#3a2418'}),
      green: T({color: '#22c55e'}),
      gold: T({color: '#f59e0b'}),
      leaf: T({color: '#3f8a4b'}),
      pot: T({color: '#b86834'}),
      rugBrown: T({color: '#6b3228'}),
      rugNavy: T({color: '#1b2c48'}),
      clock: T({map: drawClock()}),
      posterL: T({map: drawPoster('TREND', 'LINE', '#f6e7c8', '#1e293b')}),
      posterR: T({map: drawPoster('TRADE', 'SMART', '#1e293b', '#f59e0b')}),
      scrFakeout: new THREE.MeshBasicMaterial({map: drawSetupChart('fakeout')}),
      scrSetup: new THREE.MeshBasicMaterial({map: drawSetupChart('setup')}),
      scrKing: new THREE.MeshBasicMaterial({map: drawSetupChart('king')}),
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
  const isOutdoor = shot === 'hook' || shot === 'fakeout';
  const isLounge = shot === 'patience' || shot === 'setup';
  const isGallery = shot === 'decision' || shot === 'king';

  return (
    <group>
      {/* SCENE 1: Downtown Trading Central Bank Corner */}
      <group visible={isOutdoor}>
        <Town tod={tod} />
        <StreetClock hours={st.clock} />
        {st.cars.map((c, i) => (
          <Car key={i} c={c} />
        ))}
        <group position={[0, 0, 1.1]}>
          <B m={d.navy} p={[0, 4.5, 0]} s={[8.2, 9.0, 6.0]} />
          <B m={d.stone} p={[0, 9.2, 0]} s={[8.5, 0.45, 6.3]} />
          {[-3.4, -1.6, 1.6, 3.4].map((cx) => (
            <B key={cx} m={d.stone} p={[cx, 2.3, 3.06]} s={[0.55, 4.6, 0.22]} />
          ))}
          <B m={d.frame} p={[0, 1.35, 3.05]} s={[2.1, 2.7, 0.1]} />
          <B m={d.brass} p={[0, 2.75, 3.1]} s={[2.25, 0.12, 0.14]} />
          <B m={d.frame} p={[0, 3.9, 3.1]} s={[5.4, 1.35, 0.16]} />
          <Q m={d.bankSign} p={[0, 3.9, 3.19]} s={[5.2, 1.2]} />
          <Q m={d.scrFakeout} p={[0, 6.2, 3.04]} s={[3.2, 1.85]} />
        </group>
      </group>

      {/* SCENE 2: Brick & Espresso Strategy Lounge (z = -50) */}
      <group visible={isLounge}>
        <RoomShell wall={d.wallLounge} floor={d.floorHerring} ceil={d.ceilDark} />
        <B m={d.frame} p={[0, 2.35, BZ + 0.14]} s={[3.8, 2.2, 0.08]} />
        <Q m={d.scrSetup} p={[0, 2.35, BZ + 0.19]} s={[3.6, 2.04]} />
        <B m={d.frame} p={[-2.6, 2.2, BZ + 0.14]} s={[0.88, 1.12, 0.05]} />
        <Q m={d.posterL} p={[-2.6, 2.2, BZ + 0.17]} s={[0.78, 1.02]} />
        <B m={d.frame} p={[2.6, 2.2, BZ + 0.14]} s={[0.88, 1.12, 0.05]} />
        <Q m={d.posterR} p={[2.6, 2.2, BZ + 0.17]} s={[0.78, 1.02]} />
        <group position={[0, 0, RZ - 2.5]}>
          <B m={d.walnut} p={[0, 0.75, 0]} s={[2.6, 0.06, 0.78]} />
          <B m={d.dark} p={[-1.15, 0.37, 0]} s={[0.14, 0.74, 0.7]} />
          <B m={d.dark} p={[1.15, 0.37, 0]} s={[0.14, 0.74, 0.7]} />
          <B m={d.frame} p={[0, 1.12, -0.14]} s={[1.05, 0.65, 0.05]} />
          <Q m={d.scrSetup} p={[0, 1.12, -0.11]} s={[0.98, 0.58]} />
          <C m={d.mug} p={[0.82, 0.83, 0.14]} s={[0.05, 0.11, 0.05]} />
          <C m={d.coffee} p={[0.82, 0.885, 0.14]} s={[0.044, 0.01, 0.044]} />
        </group>
        <Patch mat={d.lampPool} p={[0, 0.01, RZ - 0.3]} s={[2.8, 1.9]} />
        <B m={d.rugBrown} p={[0, 0.004, RZ - 0.1]} s={[3.8, 0.004, 2.0]} />
      </group>

      {/* SCENE 3: Sunlit Institutional Trading Gallery (z = -50) */}
      <group visible={isGallery}>
        <RoomShell wall={d.wallGallery} floor={d.floorParquet} ceil={d.ceilIvory} />
        <B m={d.frame} p={[0, 2.35, BZ + 0.14]} s={[3.8, 2.2, 0.08]} />
        <Q m={d.scrKing} p={[0, 2.35, BZ + 0.19]} s={[3.6, 2.04]} />
        <group position={[2.6, 3.1, BZ + 0.15]}>
          <C m={d.frame} p={[0, 0, 0]} s={[0.24, 0.05, 0.24]} r={[Math.PI / 2, 0, 0]} />
          <Q m={d.clock} p={[0, 0, 0.03]} s={[0.42, 0.42]} />
        </group>
        {[-51.8, -48.6].map((wz) => (
          <group key={wz}>
            <group position={[-6.52, 2.1, wz]} rotation={[0, Math.PI / 2, 0]}>
              <B m={d.oak} p={[0, 0, 0]} s={[1.15, 1.65, 0.05]} />
              <Q m={d.viewDay} p={[0, 0, 0.03]} s={[1.02, 1.5]} />
            </group>
            <Patch mat={d.sun} p={[-4.5, 0.008, wz + 0.35]} s={[2.2, 1.25]} rz={0.18} />
          </group>
        ))}
        <group position={[0, 0, RZ - 2.5]}>
          <B m={d.oak} p={[0, 0.75, 0]} s={[2.8, 0.06, 0.78]} />
          <B m={d.walnut} p={[-1.25, 0.37, 0]} s={[0.16, 0.74, 0.7]} />
          <B m={d.walnut} p={[1.25, 0.37, 0]} s={[0.16, 0.74, 0.7]} />
          {[-0.85, 0, 0.85].map((mx) => (
            <group key={mx} position={[mx, 0.78, -0.14]}>
              <B m={d.frame} p={[0, 0.31, 0]} s={[0.74, 0.46, 0.04]} />
              <Q m={d.scrKing} p={[0, 0.31, 0.025]} s={[0.68, 0.4]} />
            </group>
          ))}
        </group>
        <group position={[2.3, 0, RZ - 2.2]}>
          <C m={d.pot} p={[0, 0.2, 0]} s={[0.18, 0.4, 0.18]} />
          <C m={d.leaf} g={ico} p={[0, 0.58, 0]} s={[0.28, 0.32, 0.28]} />
        </group>
        <B m={d.rugNavy} p={[0, 0.004, RZ - 0.1]} s={[3.8, 0.004, 2.0]} />
      </group>
    </group>
  );
};

export const SetAfter: React.FC<P> = () => null;
