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
const BZ = RZ - 5.0; // -55.0 north wall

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

function drawSurface(kind: 'flat' | 'study' | 'boards', rx: number, ry: number) {
  const [c, g] = cv(512, 512);
  const r = rnd(kind === 'flat' ? 5 : kind === 'study' ? 7 : 11);
  const L = (a: number, b: number, x: number, y: number) => {
    g.beginPath();
    g.moveTo(a, b);
    g.lineTo(x, y);
    g.stroke();
  };
  if (kind === 'flat') {
    g.fillStyle = '#3b2d4d';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(20,12,30,0.3)';
    g.lineWidth = 2;
    for (let k = -512; k < 512; k += 64) {
      L(k, 0, k + 350, 350);
      L(k + 350, 0, k, 350);
    }
    g.fillStyle = '#241a32';
    g.fillRect(0, 350, 512, 162);
    g.strokeStyle = INKC;
    g.lineWidth = 5;
    L(0, 350, 512, 350);
    g.lineWidth = 3;
    for (let x = 0; x < 512; x += 128) L(x, 350, x, 512);
  } else if (kind === 'study') {
    g.fillStyle = '#5c7f72';
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = 'rgba(34,62,52,0.28)';
    for (let x = 0; x < 512; x += 32) g.fillRect(x, 0, 6, 336);
    g.fillStyle = 'rgba(255,255,255,0.12)';
    for (let x = 16; x < 512; x += 32) g.fillRect(x, 0, 2, 336);
    g.fillStyle = '#254436';
    g.fillRect(0, 336, 512, 176);
    g.fillStyle = '#5e3a22';
    g.fillRect(0, 326, 512, 12);
    g.strokeStyle = INKC;
    g.lineWidth = 4;
    for (const x of [20, 272]) g.strokeRect(x, 358, 220, 134);
  } else {
    g.fillStyle = '#9e6836';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      g.fillStyle = ['#9e6836', '#925e2e', '#a8703c', '#986332'][(y / 64) % 4];
      g.fillRect(0, y, 512, 64);
      g.strokeStyle = 'rgba(110,60,24,0.34)';
      g.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        const yy = y + 10 + r() * 44;
        g.beginPath();
        g.moveTo(0, yy);
        g.bezierCurveTo(170, yy + 6 * (r() - 0.5), 340, yy + 6 * (r() - 0.5), 512, yy);
        g.stroke();
      }
      if (r() < 0.6) {
        g.fillStyle = 'rgba(100,55,22,0.45)';
        g.beginPath();
        g.ellipse(r() * 512, y + 32, 7, 4, 0, 0, 7);
        g.fill();
      }
    }
    g.strokeStyle = INKC;
    g.lineWidth = 4;
    for (let y = 0; y <= 512; y += 64) L(0, y, 512, y);
    for (let y = 0; y < 512; y += 64) L(((y / 64) % 2) * 256 + 100, y, ((y / 64) % 2) * 256 + 100, y + 64);
  }
  return tx(c, rx, ry);
}

function drawCeiling() {
  const [c, g] = cv(256, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#7c6e58');
  gr.addColorStop(1, '#645846');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#3a2719';
  for (let y = 0; y < 256; y += 128) g.fillRect(0, y, 256, 22);
  g.fillStyle = 'rgba(255,240,210,0.08)';
  for (let y = 22; y < 256; y += 128) g.fillRect(0, y, 256, 6);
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

function drawWindowView(night: boolean) {
  const [c, g] = cv(256, 320);
  const r = rnd(night ? 3 : 2);
  const sk = g.createLinearGradient(0, 0, 0, 240);
  sk.addColorStop(0, night ? '#111634' : '#6fa6d8');
  sk.addColorStop(1, night ? '#26305c' : '#d8e8f0');
  g.fillStyle = sk;
  g.fillRect(0, 0, 256, 320);
  if (night) {
    g.fillStyle = '#fbf3dc';
    for (let i = 0; i < 40; i++) g.fillRect(r() * 256, r() * 190, 2, 2);
    g.beginPath();
    g.arc(196, 62, 20, 0, 7);
    g.fill();
  }
  g.fillStyle = night ? '#1a2038' : '#7a9ab8';
  for (let x = 10; x < 250; x += 36) {
    const h = 70 + r() * 95;
    g.fillRect(x, 240 - h, 28, h);
    if (night) {
      g.fillStyle = '#f59e0b';
      for (let wy = 240 - h + 12; wy < 226; wy += 20) {
        if (r() < 0.45) g.fillRect(x + 6, wy, 6, 8);
        if (r() < 0.45) g.fillRect(x + 16, wy, 6, 8);
      }
      g.fillStyle = '#1a2038';
    }
  }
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

function drawSpines(seed: number) {
  const [c, g] = cv(256, 96);
  const r = rnd(seed);
  const cols = ['#c8432a', '#2c5aa0', '#2f6f53', '#e0a63a', '#7a3b22', '#4a3a5a'];
  let x = 0;
  while (x < 256) {
    const w = 14 + Math.floor(r() * 14);
    const h = 72 + Math.floor(r() * 20);
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.fillRect(x, 96 - h, w - 1, h);
    g.fillStyle = 'rgba(255,240,200,0.4)';
    g.fillRect(x + 3, 96 - h + 10, w - 7, 5);
    g.strokeStyle = INKC;
    g.lineWidth = 2;
    g.strokeRect(x, 96 - h, w - 1, h);
    x += w;
  }
  return tx(c);
}

function drawChart(phase: 'crash' | 'wait' | 'confirm') {
  const [c, g] = cv(512, 320);
  g.fillStyle = '#0f172a';
  g.fillRect(0, 0, 512, 320);
  g.strokeStyle = 'rgba(148,163,184,0.16)';
  g.lineWidth = 1.5;
  for (let x = 32; x < 512; x += 48) {
    g.beginPath();
    g.moveTo(x, 42);
    g.lineTo(x, 290);
    g.stroke();
  }
  for (let y = 60; y < 300; y += 44) {
    g.beginPath();
    g.moveTo(20, y);
    g.lineTo(492, y);
    g.stroke();
  }
  g.strokeStyle = '#f59e0b';
  g.lineWidth = 3;
  g.setLineDash([10, 6]);
  g.beginPath();
  g.moveTo(24, 152);
  g.lineTo(488, 152);
  g.stroke();
  g.setLineDash([]);

  const candle = (x: number, open: number, close: number, high: number, low: number, bull: boolean) => {
    const col = bull ? '#22c55e' : '#ef4444';
    g.strokeStyle = col;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x, high);
    g.lineTo(x, low);
    g.stroke();
    g.fillStyle = col;
    const top = Math.min(open, close);
    const h = Math.max(8, Math.abs(close - open));
    g.fillRect(x - 10, top, 20, h);
    g.strokeStyle = '#0b101b';
    g.lineWidth = 2;
    g.strokeRect(x - 10, top, 20, h);
  };

  candle(54, 240, 215, 205, 250, true);
  candle(94, 215, 190, 180, 222, true);
  candle(134, 190, 205, 184, 215, false);
  candle(174, 205, 175, 168, 210, true);
  candle(214, 175, 162, 154, 184, true);

  if (phase === 'crash') {
    candle(254, 162, 118, 106, 168, true);
    candle(294, 118, 198, 92, 206, false);
    candle(334, 198, 252, 188, 264, false);
    candle(374, 252, 282, 240, 294, false);
    g.fillStyle = '#ef4444';
    g.fillRect(28, 12, 250, 32);
    txt(g, 'TRAP! NO CONTROL!', 153, 28, 18, '#ffffff');
  } else if (phase === 'wait') {
    candle(254, 162, 196, 156, 206, false);
    candle(294, 196, 176, 168, 204, true);
    candle(334, 176, 156, 148, 184, true);
    g.fillStyle = 'rgba(245,158,11,0.22)';
    g.fillRect(24, 138, 464, 26);
    g.fillStyle = '#f59e0b';
    g.fillRect(28, 12, 230, 32);
    txt(g, 'WAIT FOR LEVEL', 143, 28, 19, '#111827');
  } else {
    candle(254, 162, 194, 156, 202, false);
    candle(294, 194, 152, 146, 198, true);
    candle(334, 152, 114, 104, 158, true);
    candle(374, 114, 78, 66, 122, true);
    candle(414, 78, 62, 52, 86, true);
    g.fillStyle = '#22c55e';
    g.fillRect(28, 12, 240, 32);
    txt(g, 'CONFIRMED ENTRY!', 148, 28, 19, '#0b101b');
    g.fillStyle = '#f59e0b';
    g.fillRect(298, 256, 192, 34);
    txt(g, 'REVERSAL KING', 394, 273, 18, '#111827');
  }
  g.strokeStyle = '#334155';
  g.lineWidth = 8;
  g.strokeRect(0, 0, 512, 320);
  return tx(c);
}

function drawExchangeSign() {
  const [c, g] = cv(512, 128);
  g.fillStyle = '#161b26';
  g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#f59e0b';
  g.lineWidth = 8;
  g.strokeRect(6, 6, 500, 116);
  txt(g, 'STOCK EXCHANGE', 256, 48, 34, '#f8fafc');
  txt(g, 'BREAKOUT  •  BREAKDOWN', 256, 94, 20, '#22c55e');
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

function drawRug() {
  const [c, g] = cv(512, 256);
  g.fillStyle = '#1e3a3a';
  g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#c89a4e';
  g.fillRect(16, 16, 480, 224);
  g.fillStyle = '#162834';
  g.fillRect(30, 30, 452, 196);
  return tx(c);
}

const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 16);
const plane = new THREE.PlaneGeometry(1, 1);
const ico = new THREE.IcosahedronGeometry(1, 1);
const sph = new THREE.SphereGeometry(1, 14, 10);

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
      brick: T({map: drawBrick('#8f4634', '#d8c9a8')}),
      stone: T({color: '#d8ceb8'}),
      exchangeSign: new THREE.MeshBasicMaterial({map: drawExchangeSign()}),
      wallFlat: T({map: drawSurface('flat', 6, 1)}),
      wallStudy: T({map: drawSurface('study', 6, 1)}),
      floor: T({map: drawSurface('boards', 6, 8)}),
      ceil: new THREE.MeshBasicMaterial({map: drawCeiling()}),
      sun: A(drawPatch('window'), '#fff1d6'),
      lampPool: A(drawPatch('pool'), '#9a6a38'),
      viewDay: T({map: drawWindowView(false)}),
      viewNight: new THREE.MeshBasicMaterial({map: drawWindowView(true)}),
      spines: [3, 8, 11, 14].map((k) => T({map: drawSpines(k)})),
      oak: T({map: drawWood('#a8743e', {planks: 2, seed: 7})}),
      walnut: T({map: drawWood('#5e3a22', {planks: 3, seed: 8})}),
      rug: T({map: drawRug()}),
      rugRed: T({color: '#7a2f32'}),
      rugRim: T({color: '#c89a4e'}),
      dark: T({color: '#1e2430'}),
      frame: T({color: '#161b26'}),
      brass: G({color: '#d6ac3c'}),
      iron: G({color: '#3a3644'}),
      green: T({color: '#22c55e'}),
      greenShade: T({color: '#2f8a5a'}),
      red: G({color: '#ef4444'}),
      gold: T({color: '#f59e0b'}),
      paper: T({color: '#e6dfd0'}),
      mug: G({color: '#d97736'}),
      coffee: G({color: '#3a2418'}),
      globe: G({color: '#3f8fc4'}),
      land: T({color: '#c8b45a'}),
      leaf: T({color: '#3f8a4b'}),
      pot: T({color: '#b86834'}),
      bulb: new THREE.MeshBasicMaterial({color: new THREE.Color(1.5, 1.3, 0.85)}),
      clock: T({map: drawClock()}),
      posterL: T({map: drawPoster('CONTROL', 'MINDSET', '#f6e7c8', '#1e293b')}),
      posterR: T({map: drawPoster('REVERSAL', 'KING', '#1e293b', '#f59e0b')}),
      chartCrash: new THREE.MeshBasicMaterial({map: drawChart('crash')}),
      chartWait: new THREE.MeshBasicMaterial({map: drawChart('wait')}),
      chartConfirm: new THREE.MeshBasicMaterial({map: drawChart('confirm')}),
    };
  }, []);

type Mats = ReturnType<typeof useSetData>;
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

const RoomShell: React.FC<{d: Mats; wall: THREE.Material}> = ({d, wall}) => (
  <group>
    <B m={d.floor} p={[RX, -0.25, RZ + 2.5]} s={[14.0, 0.5, 16.5]} />
    <B m={d.ceil} p={[RX, 4.75, RZ + 2.5]} s={[14.0, 0.1, 16.5]} />
    <B m={wall} p={[RX, 2.35, BZ]} s={[14.0, 4.7, 0.2]} />
    <B m={wall} p={[RX, 2.35, RZ + 10.2]} s={[14.0, 4.7, 0.2]} />
    <B m={wall} p={[RX - 6.65, 2.35, RZ + 2.5]} s={[0.2, 4.7, 16.0]} />
    <B m={wall} p={[RX + 6.65, 2.35, RZ + 2.5]} s={[0.2, 4.7, 16.0]} />
  </group>
);

const Bookcase: React.FC<{d: Mats; p: V3; k: number}> = ({d, p, k}) => (
  <group position={p}>
    <B m={d.walnut} p={[0, 1.05, -0.18]} s={[1.3, 2.1, 0.05]} />
    <B m={d.walnut} p={[-0.63, 1.05, 0]} s={[0.05, 2.1, 0.4]} />
    <B m={d.walnut} p={[0.63, 1.05, 0]} s={[0.05, 2.1, 0.4]} />
    {[0.03, 0.54, 1.05, 1.56, 2.08].map((y) => (
      <B key={y} m={d.walnut} p={[0, y, 0]} s={[1.3, 0.045, 0.4]} />
    ))}
    {[0, 1, 2, 3].map((i) => (
      <Q key={i} m={d.spines[(k + i) % 4]} p={[0, 0.27 + i * 0.51, 0.14]} s={[1.2, 0.38]} />
    ))}
  </group>
);

const Plant: React.FC<{d: Mats; p: V3; k?: number}> = ({d, p, k = 1}) => (
  <group position={p} scale={[k, k, k]}>
    <C m={d.pot} p={[0, 0.2, 0]} s={[0.16, 0.4, 0.16]} />
    <C m={d.leaf} g={ico} p={[0, 0.58, 0]} s={[0.26, 0.3, 0.26]} />
    <C m={d.leaf} g={ico} p={[-0.14, 0.48, 0.06]} s={[0.16, 0.18, 0.16]} />
    <C m={d.leaf} g={ico} p={[0.14, 0.5, -0.04]} s={[0.17, 0.19, 0.17]} />
  </group>
);

export const SetBefore: React.FC<P> = ({d, f, st, tod}) => {
  const shot = shotAt(f).name;
  const isOutdoor = shot === 'hook' || shot === 'breakout';
  const isTrap = shot === 'trap';
  const isStudy = shot === 'smart' || shot === 'confirm' || shot === 'king';
  const studyChart = shot === 'smart' ? d.chartWait : d.chartConfirm;

  return (
    <group>
      {/* SCENE 1: 3D Downtown Financial Street + Stock Exchange Plaza */}
      <group visible={isOutdoor}>
        <Town tod={tod} />
        <StreetClock hours={st.clock} />
        {st.cars.map((c, i) => (
          <Car key={i} c={c} />
        ))}
        {/* Hero Stock Exchange Plaza filling x = -4.1..4.1 at z = 4.12 */}
        <group position={[0, 0, 1.1]}>
          <B m={d.brick} p={[0, 4.8, 0]} s={[8.2, 9.6, 6.0]} />
          <B m={d.stone} p={[0, 9.8, 0]} s={[8.5, 0.45, 6.3]} />
          {[-3.4, -1.6, 1.6, 3.4].map((cx) => (
            <B key={cx} m={d.stone} p={[cx, 2.3, 3.06]} s={[0.55, 4.6, 0.22]} />
          ))}
          <B m={d.frame} p={[0, 1.35, 3.05]} s={[2.1, 2.7, 0.1]} />
          <B m={d.brass} p={[0, 2.75, 3.1]} s={[2.25, 0.12, 0.14]} />
          <B m={d.frame} p={[0, 3.9, 3.1]} s={[5.4, 1.35, 0.16]} />
          <Q m={d.exchangeSign} p={[0, 3.9, 3.19]} s={[5.2, 1.2]} />
          {[-2.5, 2.5].map((wx) => (
            <Q key={wx} m={d.viewDay} p={[wx, 6.4, 3.02]} s={[1.6, 2.0]} />
          ))}
          <Q m={d.chartCrash} p={[0, 6.4, 3.03]} s={[2.4, 1.5]} />
        </group>
      </group>

      {/* SCENE 2: Blue-Night Trader Panic Apartment (z = -50) */}
      <group visible={isTrap}>
        <RoomShell d={d} wall={d.wallFlat} />
        {/* Moonlit window on north wall */}
        <group position={[0, 2.3, BZ + 0.14]}>
          <B m={d.walnut} p={[0, 0, 0]} s={[1.7, 1.45, 0.06]} />
          <Q m={d.viewNight} p={[0, 0, 0.04]} s={[1.55, 1.3]} />
        </group>
        {/* Cluttered Crash Desk at z = -52.5 */}
        <group position={[0, 0, RZ - 2.5]}>
          <B m={d.walnut} p={[0, 0.74, 0]} s={[2.6, 0.06, 0.78]} />
          <B m={d.dark} p={[-1.15, 0.37, 0]} s={[0.14, 0.74, 0.7]} />
          <B m={d.dark} p={[1.15, 0.37, 0]} s={[0.14, 0.74, 0.7]} />
          {/* Red crash monitor */}
          <B m={d.frame} p={[0, 1.15, -0.14]} s={[1.15, 0.7, 0.05]} />
          <Q m={d.chartCrash} p={[0, 1.15, -0.11]} s={[1.08, 0.63]} />
          <B m={d.dark} p={[0, 0.8, -0.14]} s={[0.08, 0.14, 0.06]} />
          {/* Banker's lamp + spilled coffee */}
          <C m={d.brass} p={[-0.9, 0.8, -0.1]} s={[0.09, 0.04, 0.09]} />
          <C m={d.brass} p={[-0.9, 1.0, -0.1]} s={[0.02, 0.38, 0.02]} />
          <C m={d.greenShade} p={[-0.9, 1.18, -0.05]} s={[0.13, 0.08, 0.13]} />
          <C m={d.mug} p={[0.85, 0.83, 0.15]} s={[0.05, 0.12, 0.05]} />
          <C m={d.coffee} p={[0.85, 0.89, 0.15]} s={[0.044, 0.01, 0.044]} />
        </group>
        {/* Additive warm banker's lamp light pools */}
        <Patch mat={d.lampPool} p={[-0.6, 0.775, RZ - 2.45]} s={[1.2, 0.7]} />
        <Patch mat={d.lampPool} p={[0.0, 0.01, RZ - 0.5]} s={[2.8, 1.9]} />
        {/* Round carpet + crumpled paper balls on floor */}
        <mesh geometry={new THREE.CircleGeometry(1, 36)} material={d.rugRim} position={[0, 0.004, RZ - 0.1]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.6, 1.1, 1]} />
        <mesh geometry={new THREE.CircleGeometry(1, 36)} material={d.rugRed} position={[0, 0.006, RZ - 0.1]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.46, 0.96, 1]} />
        {[
          [-1.3, -49.5],
          [1.2, -49.4],
          [-0.85, -48.9],
          [0.95, -51.1],
        ].map(([px, pz], idx) => (
          <mesh key={idx} geometry={ico} material={d.paper} position={[px, 0.06, pz]} scale={[0.07, 0.065, 0.07]} castShadow />
        ))}
        {/* Side bookcase & posters */}
        <Bookcase d={d} p={[-4.0, 0, BZ + 0.3]} k={1} />
        <Bookcase d={d} p={[4.0, 0, BZ + 0.3]} k={3} />
      </group>

      {/* SCENE 3: Sunlit Emerald & Oak Master Command Study (z = -50) */}
      <group visible={isStudy}>
        <RoomShell d={d} wall={d.wallStudy} />
        {/* Giant glowing chart display on north wall */}
        <B m={d.frame} p={[0, 2.35, BZ + 0.14]} s={[3.8, 2.2, 0.08]} />
        <Q m={studyChart} p={[0, 2.35, BZ + 0.19]} s={[3.6, 2.04]} />
        {/* Posters + clock clear of board */}
        <B m={d.frame} p={[-2.6, 2.2, BZ + 0.14]} s={[0.88, 1.12, 0.05]} />
        <Q m={d.posterL} p={[-2.6, 2.2, BZ + 0.17]} s={[0.78, 1.02]} />
        <B m={d.frame} p={[2.6, 2.2, BZ + 0.14]} s={[0.88, 1.12, 0.05]} />
        <Q m={d.posterR} p={[2.6, 2.2, BZ + 0.17]} s={[0.78, 1.02]} />
        <group position={[2.6, 3.15, BZ + 0.15]}>
          <C m={d.frame} p={[0, 0, 0]} s={[0.24, 0.05, 0.24]} r={[Math.PI / 2, 0, 0]} />
          <Q m={d.clock} p={[0, 0, 0.03]} s={[0.42, 0.42]} />
        </group>
        {/* Left & Right tall sunlit windows throwing additive sunbeams onto floor */}
        {[-51.8, -48.6].map((wz) => (
          <group key={wz}>
            <group position={[-6.52, 2.1, wz]} rotation={[0, Math.PI / 2, 0]}>
              <B m={d.oak} p={[0, 0, 0]} s={[1.15, 1.65, 0.05]} />
              <Q m={d.viewDay} p={[0, 0, 0.03]} s={[1.02, 1.5]} />
            </group>
            <Patch mat={d.sun} p={[-4.5, 0.008, wz + 0.35]} s={[2.2, 1.25]} rz={0.18} />
          </group>
        ))}
        {/* Executive Oak Desk + 3 crisp screens + brass globe */}
        <group position={[0, 0, RZ - 2.5]}>
          <B m={d.oak} p={[0, 0.75, 0]} s={[2.8, 0.06, 0.78]} />
          <B m={d.walnut} p={[-1.25, 0.37, 0]} s={[0.16, 0.74, 0.7]} />
          <B m={d.walnut} p={[1.25, 0.37, 0]} s={[0.16, 0.74, 0.7]} />
          {[-0.85, 0, 0.85].map((mx, idx) => (
            <group key={mx} position={[mx, 0.78, -0.14]} rotation={[0, mx * -0.18, 0]}>
              <B m={d.frame} p={[0, 0.31, 0]} s={[0.74, 0.46, 0.04]} />
              <Q m={studyChart} p={[0, 0.31, 0.025]} s={[0.68, 0.4]} />
              <B m={d.dark} p={[0, 0.07, -0.02]} s={[0.06, 0.14, 0.04]} />
              <B m={idx === 1 ? d.gold : d.green} p={[0, 0.08, 0.22]} s={[0.34, 0.018, 0.12]} />
            </group>
          ))}
        </group>
        {/* Bookcases, brass globe, plants & carpet */}
        <Bookcase d={d} p={[-4.0, 0, BZ + 0.35]} k={0} />
        <Bookcase d={d} p={[4.0, 0, BZ + 0.35]} k={2} />
        <group position={[-2.2, 0, RZ - 2.2]}>
          <C m={d.walnut} p={[0, 0.4, 0]} s={[0.04, 0.8, 0.04]} />
          <C m={d.walnut} p={[0, 0.02, 0]} s={[0.24, 0.04, 0.24]} />
          <mesh geometry={sph} material={d.globe} position={[0, 0.98, 0]} scale={[0.22, 0.22, 0.22]} castShadow />
          <mesh geometry={sph} material={d.land} position={[0.08, 1.04, 0.12]} scale={[0.1, 0.08, 0.07]} />
        </group>
        <Plant d={d} p={[2.3, 0, RZ - 2.3]} k={1.25} />
        <Plant d={d} p={[-5.3, 0, RZ - 3.6]} k={1.4} />
        <Q m={d.rug} p={[0, 0.005, RZ - 0.1]} s={[3.8, 2.0]} r={[-Math.PI / 2, 0, 0]} />
      </group>
    </group>
  );
};

export const SetAfter: React.FC<P> = () => null;
