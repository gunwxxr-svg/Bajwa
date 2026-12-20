import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {drawClock, drawWood} from '../../engine/look/draw';
import {shotAt, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};

const INKC = '#241726';
const FONT = '"Archivo Black", Impact, sans-serif';
const [RX, RZ] = [0, -50];
const BZ = RZ - 5.0;

const cv = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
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

function drawSurface(kind: 'dark' | 'calm' | 'boards', rx: number, ry: number) {
  const [c, g] = cv(512, 512);
  const r = rnd(kind === 'dark' ? 5 : kind === 'calm' ? 7 : 11);
  const L = (a: number, b: number, x: number, y: number) => { g.beginPath(); g.moveTo(a, b); g.lineTo(x, y); g.stroke(); };
  if (kind === 'dark') {
    g.fillStyle = '#0f162b'; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(56,189,248,0.12)'; g.lineWidth = 2;
    for (let k = -512; k < 512; k += 64) { L(k, 0, k + 350, 350); L(k + 350, 0, k, 350); }
    g.fillStyle = '#090d1c'; g.fillRect(0, 350, 512, 162);
    g.strokeStyle = INKC; g.lineWidth = 5; L(0, 350, 512, 350);
  } else if (kind === 'calm') {
    g.fillStyle = '#2d5c4e'; g.fillRect(0, 0, 512, 512);
    g.fillStyle = 'rgba(20,52,42,0.28)'; for (let x = 0; x < 512; x += 32) g.fillRect(x, 0, 6, 336);
    g.fillStyle = 'rgba(255,255,255,0.10)'; for (let x = 16; x < 512; x += 32) g.fillRect(x, 0, 2, 336);
    g.fillStyle = '#18372e'; g.fillRect(0, 336, 512, 176);
    g.fillStyle = '#5e3a22'; g.fillRect(0, 326, 512, 12);
    g.strokeStyle = INKC; g.lineWidth = 4;
    for (const x of [20, 272]) g.strokeRect(x, 358, 220, 134);
  } else {
    g.fillStyle = '#6f4b2b'; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      g.fillStyle = ['#6f4b2b', '#664326', '#775130', '#694628'][(y / 64) % 4];
      g.fillRect(0, y, 512, 64);
      g.strokeStyle = 'rgba(40,22,10,0.34)'; g.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        const yy = y + 10 + r() * 44;
        g.beginPath(); g.moveTo(0, yy);
        g.bezierCurveTo(170, yy + 6 * (r() - 0.5), 340, yy + 6 * (r() - 0.5), 512, yy);
        g.stroke();
      }
    }
    g.strokeStyle = INKC; g.lineWidth = 4;
    for (let y = 0; y <= 512; y += 64) L(0, y, 512, y);
  }
  return tx(c, rx, ry);
}

function drawCeiling() {
  const [c, g] = cv(256, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#1e293b'); gr.addColorStop(1, '#0f172a');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return tx(c, 4, 6);
}

function drawPatch(kind: 'pool') {
  const [c, g] = cv(256, 256);
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.45, 'rgba(255,255,255,0.65)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return tx(c);
}

function drawWindowView(night: boolean) {
  const [c, g] = cv(256, 320);
  const r = rnd(night ? 3 : 2);
  const sk = g.createLinearGradient(0, 0, 0, 240);
  sk.addColorStop(0, night ? '#070a18' : '#3e7f6d');
  sk.addColorStop(1, night ? '#152040' : '#a7e0ce');
  g.fillStyle = sk; g.fillRect(0, 0, 256, 320);
  g.fillStyle = night ? '#0d1428' : '#2f5f52';
  for (let x = 10; x < 250; x += 36) {
    const h = 70 + r() * 95; g.fillRect(x, 240 - h, 28, h);
  }
  g.strokeStyle = INKC; g.lineWidth = 14; g.strokeRect(0, 0, 256, 320);
  return tx(c);
}

function drawScreen(phase: 'hook' | 'twist' | 'greed' | 'fear' | 'ego' | 'solution' | 'cta') {
  const [c, g] = cv(512, 320);
  g.fillStyle = '#070c18';
  g.fillRect(0, 0, 512, 320);
  g.strokeStyle = 'rgba(148,163,184,0.12)'; g.lineWidth = 1.5;
  for (let x = 32; x < 512; x += 48) { g.beginPath(); g.moveTo(x, 42); g.lineTo(x, 290); g.stroke(); }
  for (let y = 60; y < 300; y += 44) { g.beginPath(); g.moveTo(20, y); g.lineTo(492, y); g.stroke(); }

  const candle = (x: number, o: number, cl: number, h: number, l: number, bull: boolean, w = 26) => {
    const col = bull ? '#22c55e' : '#ef4444';
    g.strokeStyle = col; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(x, h); g.lineTo(x, l); g.stroke();
    g.fillStyle = col;
    g.fillRect(x - w / 2, Math.min(o, cl), w, Math.max(8, Math.abs(cl - o)));
    g.strokeStyle = '#050811'; g.lineWidth = 2;
    g.strokeRect(x - w / 2, Math.min(o, cl), w, Math.max(8, Math.abs(cl - o)));
  };

  if (phase === 'hook') {
    candle(96, 120, 210, 96, 232, false, 30);
    candle(176, 210, 146, 128, 224, true, 26);
    candle(256, 108, 266, 86, 286, false, 40);
    candle(346, 266, 210, 194, 276, true, 26);
    candle(422, 166, 250, 146, 266, false, 30);
    g.fillStyle = '#dc2626'; g.fillRect(24, 18, 464, 52);
    txt(g, 'MARKET NE NAHI HARAAYA', 256, 44, 24, '#ffffff');
    g.fillStyle = '#0f172a'; g.fillRect(96, 258, 320, 42);
    g.strokeStyle = '#ef4444'; g.lineWidth = 4; g.strokeRect(96, 258, 320, 42);
    txt(g, 'BANK NIFTY  •  GLITCH', 256, 279, 19, '#fca5a5');
  } else if (phase === 'twist') {
    candle(96, 180, 130, 118, 198, true, 22);
    candle(176, 130, 212, 118, 226, false, 22);
    candle(336, 210, 152, 138, 224, true, 22);
    candle(416, 152, 232, 140, 248, false, 22);
    g.fillStyle = '#1e293b'; g.fillRect(24, 18, 464, 50);
    g.strokeStyle = '#38bdf8'; g.lineWidth = 4; g.strokeRect(24, 18, 464, 50);
    txt(g, 'WO AAWAZ JO ANDAR HAI', 256, 43, 22, '#38bdf8');
    // Shadow silhouette circle in center
    g.fillStyle = '#0b1020'; g.beginPath(); g.arc(256, 178, 62, 0, 7); g.fill();
    g.strokeStyle = '#ef4444'; g.lineWidth = 4; g.stroke();
    txt(g, '?', 256, 178, 64, '#f59e0b');
  } else if (phase === 'greed') {
    g.fillStyle = '#422006'; g.fillRect(24, 24, 464, 272);
    g.strokeStyle = '#facc15'; g.lineWidth = 7; g.strokeRect(24, 24, 464, 272);
    candle(100, 246, 198, 186, 256, true, 26);
    candle(176, 198, 148, 136, 206, true, 26);
    candle(256, 148, 92, 78, 158, true, 30);
    candle(342, 92, 248, 84, 266, false, 34);
    g.fillStyle = '#facc15'; g.fillRect(54, 34, 404, 56);
    txt(g, '1. LALACH', 256, 62, 30, '#111827');
    txt(g, 'AUR RUK... AUR KAMANE DE', 256, 268, 21, '#fde047');
  } else if (phase === 'fear') {
    g.fillStyle = '#082f49'; g.fillRect(24, 24, 464, 272);
    g.strokeStyle = '#38bdf8'; g.lineWidth = 7; g.strokeRect(24, 24, 464, 272);
    candle(110, 240, 204, 196, 250, true, 26);
    candle(196, 204, 180, 172, 212, true, 26);
    // Early exit arrow
    g.strokeStyle = '#ef4444'; g.lineWidth = 4;
    g.beginPath(); g.arc(196, 190, 22, 0, 7); g.stroke();
    candle(286, 180, 114, 102, 186, true, 26);
    candle(376, 114, 68, 56, 120, true, 26);
    g.fillStyle = '#38bdf8'; g.fillRect(54, 34, 404, 56);
    txt(g, '2. DARR', 256, 62, 30, '#0b101b');
    txt(g, 'PROFIT ME HI BHAAG JAO!', 256, 268, 21, '#7dd3fc');
  } else if (phase === 'ego') {
    g.fillStyle = '#450a0a'; g.fillRect(24, 24, 464, 272);
    g.strokeStyle = '#ef4444'; g.lineWidth = 7; g.strokeRect(24, 24, 464, 272);
    candle(110, 104, 152, 92, 162, false, 28);
    candle(196, 152, 202, 144, 214, false, 30);
    candle(286, 202, 242, 192, 256, false, 34);
    candle(376, 242, 266, 234, 274, false, 38);
    g.fillStyle = '#ef4444'; g.fillRect(54, 34, 404, 56);
    txt(g, '3. EGO', 256, 62, 30, '#ffffff');
    txt(g, 'MAIN GALAT NAHI HO SAKTA!', 256, 274, 20, '#fecaca');
  } else if (phase === 'solution') {
    g.fillStyle = '#052e16'; g.fillRect(24, 20, 464, 280);
    g.strokeStyle = '#22c55e'; g.lineWidth = 6; g.strokeRect(24, 20, 464, 280);
    g.fillStyle = '#22c55e'; g.fillRect(46, 36, 420, 48);
    txt(g, 'APNI DIARY KI SUNO!', 256, 60, 21, '#052e16');
    for (const [yy, label] of [[124, 'ENTRY     [OK]'], [182, 'STOPLOSS  [OK]'], [240, 'TARGET    [OK]']] as const) {
      g.fillStyle = '#14532d'; g.fillRect(66, yy - 22, 380, 44);
      g.strokeStyle = '#4ade80'; g.lineWidth = 3; g.strokeRect(66, yy - 22, 380, 44);
      txt(g, label, 256, yy, 24, '#dcfce7');
    }
  } else {
    g.fillStyle = '#0b1120'; g.fillRect(24, 24, 464, 272);
    g.strokeStyle = '#22c55e'; g.lineWidth = 6; g.strokeRect(24, 24, 464, 272);
    g.fillStyle = '#f59e0b'; g.fillRect(56, 86, 400, 74);
    txt(g, 'FOLLOW: REVERSAL KING', 256, 123, 24, '#111827');
    g.fillStyle = '#14532d'; g.fillRect(76, 188, 360, 52);
    g.strokeStyle = '#22c55e'; g.lineWidth = 3; g.strokeRect(76, 188, 360, 52);
    txt(g, 'KAL: EGO KA ASLI NUKSAAN', 256, 214, 19, '#bbf7d0');
  }

  g.strokeStyle = '#1e293b'; g.lineWidth = 8;
  g.strokeRect(0, 0, 512, 320);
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
        map, color, transparent: true, blending: THREE.AdditiveBlending,
        depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2,
      });
    return {
      wallDark: T({map: drawSurface('dark', 6, 1)}),
      wallCalm: T({map: drawSurface('calm', 6, 1)}),
      floor: T({map: drawSurface('boards', 6, 8)}),
      ceil: new THREE.MeshBasicMaterial({map: drawCeiling()}),
      glowRed: A(drawPatch('pool'), '#7f1d1d'),
      glowGreen: A(drawPatch('pool'), '#14532d'),
      glowYellow: A(drawPatch('pool'), '#713f12'),
      glowBlue: A(drawPatch('pool'), '#0c4a6e'),
      viewNight: new THREE.MeshBasicMaterial({map: drawWindowView(true)}),
      viewCalm: T({map: drawWindowView(false)}),
      oak: T({map: drawWood('#a8743e', {planks: 2, seed: 7})}),
      walnut: T({map: drawWood('#472c1b', {planks: 3, seed: 8})}),
      dark: T({color: '#0f172a'}),
      frame: T({color: '#111827'}),
      brass: G({color: '#d6ac3c'}),
      green: T({color: '#22c55e'}),
      gold: T({color: '#f59e0b'}),
      leaf: T({color: '#2f8a5a'}),
      pot: T({color: '#8f5229'}),
      clock: T({map: drawClock()}),
      scrHook: new THREE.MeshBasicMaterial({map: drawScreen('hook')}),
      scrTwist: new THREE.MeshBasicMaterial({map: drawScreen('twist')}),
      scrGreed: new THREE.MeshBasicMaterial({map: drawScreen('greed')}),
      scrFear: new THREE.MeshBasicMaterial({map: drawScreen('fear')}),
      scrEgo: new THREE.MeshBasicMaterial({map: drawScreen('ego')}),
      scrSolution: new THREE.MeshBasicMaterial({map: drawScreen('solution')}),
      scrCta: new THREE.MeshBasicMaterial({map: drawScreen('cta')}),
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

export const SetBefore: React.FC<P> = ({d, f}) => {
  const shot = shotAt(f).name;
  const isCalm = shot === 'solution' || shot === 'cta';
  const scr =
    shot === 'hook' ? d.scrHook :
    shot === 'twist' ? d.scrTwist :
    shot === 'greed' ? d.scrGreed :
    shot === 'fear' ? d.scrFear :
    shot === 'ego' ? d.scrEgo :
    shot === 'solution' ? d.scrSolution : d.scrCta;

  const floorGlow =
    shot === 'greed' ? d.glowYellow :
    shot === 'fear' ? d.glowBlue :
    shot === 'ego' || shot === 'hook' ? d.glowRed :
    d.glowGreen;

  return (
    <group>
      <RoomShell d={d} wall={isCalm ? d.wallCalm : d.wallDark} />
      {/* Side window matching mood */}
      <group position={[-3.2, 2.3, BZ + 0.14]}>
        <B m={d.walnut} p={[0, 0, 0]} s={[1.5, 1.4, 0.06]} />
        <Q m={isCalm ? d.viewCalm : d.viewNight} p={[0, 0, 0.04]} s={[1.38, 1.26]} />
      </group>
      {/* Huge Hero Screen */}
      <B m={d.frame} p={[0.15, 2.4, BZ + 0.14]} s={[4.1, 2.38, 0.08]} />
      <Q m={scr} p={[0.15, 2.4, BZ + 0.19]} s={[3.9, 2.2]} />
      {/* Desk with mirrored monitor */}
      <group position={[0, 0, RZ - 2.5]}>
        <B m={isCalm ? d.oak : d.walnut} p={[0, 0.74, 0]} s={[2.7, 0.06, 0.78]} />
        <B m={d.dark} p={[-1.18, 0.37, 0]} s={[0.14, 0.74, 0.7]} />
        <B m={d.dark} p={[1.18, 0.37, 0]} s={[0.14, 0.74, 0.7]} />
        <B m={d.frame} p={[0, 1.15, -0.14]} s={[1.28, 0.74, 0.05]} />
        <Q m={scr} p={[0, 1.15, -0.11]} s={[1.2, 0.66]} />
        <B m={d.dark} p={[0, 0.8, -0.14]} s={[0.08, 0.14, 0.06]} />
      </group>
      {/* Dynamic color floor glow pools (Red / Yellow / Blue / Calm Green!) */}
      <Patch mat={floorGlow} p={[0.0, 0.012, RZ - 0.5]} s={[3.8, 2.6]} />
      <Patch mat={shot === 'hook' ? d.glowGreen : floorGlow} p={[-1.6, 0.01, RZ - 2.2]} s={[2.4, 1.8]} />
      {/* Wall clock & plants */}
      <group position={[2.8, 3.1, BZ + 0.15]}>
        <C m={d.frame} p={[0, 0, 0]} s={[0.24, 0.05, 0.24]} r={[Math.PI / 2, 0, 0]} />
        <Q m={d.clock} p={[0, 0, 0.03]} s={[0.42, 0.42]} />
      </group>
      <group position={[2.3, 0, RZ - 2.3]}>
        <C m={d.pot} p={[0, 0.2, 0]} s={[0.16, 0.4, 0.16]} />
        <C m={d.leaf} g={ico} p={[0, 0.58, 0]} s={[0.26, 0.3, 0.26]} />
      </group>
    </group>
  );
};

export const SetAfter: React.FC<P> = () => null;
