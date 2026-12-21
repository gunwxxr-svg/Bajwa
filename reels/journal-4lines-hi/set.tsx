import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {shotAt, ease, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};

const FONT = '"Archivo Black", Impact, sans-serif';
const [RX, RZ] = [0, -50];
const BZ = RZ - 5.0;

const cv = (w: number, h: number) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  return [c, c.getContext('2d')!] as const;
};
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); }
  return t;
};
const txt = (g: CanvasRenderingContext2D, t: string, x: number, y: number, px: number, col: string) => {
  g.fillStyle = col; g.font = `${px}px ${FONT}`;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y);
};

function drawWall(bg: string, lineCol: string, strip: string) {
  const [c, g] = cv(512, 512);
  g.fillStyle = bg; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = lineCol; g.lineWidth = 3;
  for (let x = 0; x <= 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  g.fillStyle = strip; g.fillRect(0, 118, 512, 8); g.fillRect(0, 396, 512, 10);
  return tx(c, 5, 1);
}

function drawFloor(base: string, grid: string, dot: string) {
  const [c, g] = cv(512, 512);
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = grid; g.lineWidth = 4;
  for (let i = 0; i <= 512; i += 64) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
  }
  g.fillStyle = dot;
  for (let x = 64; x < 512; x += 128) for (let y = 64; y < 512; y += 128) g.fillRect(x - 4, y - 4, 8, 8);
  return tx(c, 6, 8);
}

function drawCeil(bg: string, strip: string) {
  const [c, g] = cv(256, 256);
  g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
  g.fillStyle = strip; g.fillRect(0, 56, 256, 12); g.fillRect(0, 184, 256, 12);
  return tx(c, 4, 6);
}

function drawPool() {
  const [c, g] = cv(256, 256);
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.45, 'rgba(255,255,255,0.6)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return tx(c);
}

function drawDiaryPage() {
  const [c, g] = cv(256, 192);
  g.fillStyle = '#fef3c7'; g.fillRect(0, 0, 256, 192);
  g.fillStyle = '#b45309'; g.fillRect(126, 0, 4, 192);
  g.strokeStyle = '#94a3b8'; g.lineWidth = 2;
  for (let y = 32; y < 180; y += 22) {
    g.beginPath(); g.moveTo(14, y); g.lineTo(116, y); g.stroke();
    g.beginPath(); g.moveTo(140, y); g.lineTo(242, y); g.stroke();
  }
  txt(g, '1. KYUN', 65, 22, 13, '#0f172a');
  txt(g, '2. SL/TGT', 65, 44, 13, '#0f172a');
  txt(g, '3. DIMAAG', 191, 22, 13, '#0f172a');
  txt(g, '4. SUDHAR', 191, 44, 13, '#0f172a');
  return tx(c);
}

function drawTicker(text: string, bg: string, fg: string) {
  const [c, g] = cv(512, 64);
  g.fillStyle = bg; g.fillRect(0, 0, 512, 64);
  g.strokeStyle = fg; g.lineWidth = 4; g.strokeRect(2, 2, 508, 60);
  txt(g, text, 256, 32, 21, fg);
  return tx(c);
}

function drawScreen(phase: 'hook' | 'problem' | 'solution' | 'cta') {
  const [c, g] = cv(512, 320);
  g.fillStyle = '#0c0a09'; g.fillRect(0, 0, 512, 320);

  if (phase === 'hook') {
    g.fillStyle = '#1c1917'; g.fillRect(24, 18, 464, 284);
    g.strokeStyle = '#f59e0b'; g.lineWidth = 7; g.strokeRect(24, 18, 464, 284);
    // Open cream notebook icon
    g.fillStyle = '#fef3c7'; g.fillRect(106, 128, 146, 112); g.fillRect(260, 128, 146, 112);
    g.strokeStyle = '#b45309'; g.lineWidth = 4;
    g.strokeRect(106, 128, 146, 112); g.strokeRect(260, 128, 146, 112);
    g.fillStyle = '#92400e'; g.fillRect(126, 154, 106, 6); g.fillRect(126, 176, 86, 6);
    g.fillRect(280, 154, 106, 6); g.fillRect(280, 176, 86, 6);
    g.fillStyle = '#dc2626'; g.fillRect(46, 34, 420, 62);
    txt(g, '100 TRADES, SEEKHA KYA?', 256, 65, 25, '#ffffff');
    txt(g, 'OPEN YOUR TRADING COPY', 256, 272, 20, '#fde047');
  } else if (phase === 'problem') {
    g.fillStyle = '#2b080d'; g.fillRect(24, 18, 464, 284);
    g.strokeStyle = '#ef4444'; g.lineWidth = 7; g.strokeRect(24, 18, 464, 284);
    g.fillStyle = '#ef4444'; g.fillRect(46, 30, 420, 50);
    txt(g, 'WAHI GALTI, BAAR BAAR!', 256, 55, 25, '#ffffff');
    for (const [cx, lbl] of [[104, 'LOOP #1'], [256, 'LOOP #2'], [408, 'LOOP #3']] as const) {
      g.fillStyle = '#450a0a'; g.fillRect(cx - 60, 108, 120, 122);
      g.strokeStyle = '#ef4444'; g.lineWidth = 5; g.strokeRect(cx - 60, 108, 120, 122);
      txt(g, 'X', cx, 152, 48, '#ef4444');
      txt(g, lbl, cx, 204, 19, '#fecaca');
    }
    txt(g, 'HAAR KA KAARAN YAAD NAHI!', 256, 268, 20, '#fde047');
  } else if (phase === 'solution') {
    g.fillStyle = '#fefce8'; g.fillRect(24, 16, 464, 288);
    g.strokeStyle = '#059669'; g.lineWidth = 7; g.strokeRect(24, 16, 464, 288);
    g.fillStyle = '#059669'; g.fillRect(40, 28, 432, 46);
    txt(g, '4 LINES  •  1 MINUTE COPY', 256, 51, 22, '#ffffff');
    const items = [
      [108, '1. KYUN?  (ENTRY REASON)'],
      [158, '2. SL / TARGET  (PLAN)'],
      [208, '3. DIMAAG  (LALACH/DARR)'],
      [258, '4. SUDHAR  (NEXT CHANGE)'],
    ] as const;
    for (const [yy, lbl] of items) {
      g.fillStyle = '#d1fae5'; g.fillRect(52, yy - 19, 408, 38);
      g.strokeStyle = '#10b981'; g.lineWidth = 3; g.strokeRect(52, yy - 19, 408, 38);
      txt(g, lbl, 256, yy, 20, '#064e3b');
    }
  } else {
    g.fillStyle = '#064e3b'; g.fillRect(24, 20, 464, 280);
    g.strokeStyle = '#f59e0b'; g.lineWidth = 7; g.strokeRect(24, 20, 464, 280);
    g.fillStyle = '#f59e0b'; g.fillRect(54, 78, 404, 78);
    txt(g, 'FOLLOW: REVERSAL KING', 256, 117, 25, '#111827');
    g.fillStyle = '#ecfdf5'; g.fillRect(64, 186, 384, 58);
    txt(g, 'AAJ SE APNI COPY SHURU KARO', 256, 215, 19, '#064e3b');
  }

  g.strokeStyle = '#292524'; g.lineWidth = 8;
  g.strokeRect(0, 0, 512, 320);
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
const Patch: React.FC<{mat: THREE.Material; p: V3; s: [number, number]}> = ({mat, p, s}) => (
  <mesh geometry={plane} material={mat} position={p} rotation={[-Math.PI / 2, 0, 0]} scale={[s[0], s[1], 1]} renderOrder={2} />
);

export const useSetData = () =>
  useMemo(() => {
    const T = (o: THREE.MeshToonMaterialParameters) => lookToon(o);
    const A = (map: THREE.Texture, color: string) =>
      new THREE.MeshBasicMaterial({
        map, color, transparent: true, blending: THREE.AdditiveBlending,
        depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2,
      });
    return {
      wallDark: T({map: drawWall('#1c1410', 'rgba(245,158,11,0.16)', '#f59e0b')}),
      wallCalm: T({map: drawWall('#e6f5ee', 'rgba(16,185,129,0.22)', '#10b981')}),
      floorDark: T({map: drawFloor('#1c1917', '#292524', '#f59e0b')}),
      floorCalm: T({map: drawFloor('#f1f5f9', '#cbd5e1', '#10b981')}),
      ceilDark: new THREE.MeshBasicMaterial({map: drawCeil('#120e0b', '#44403c')}),
      ceilCalm: new THREE.MeshBasicMaterial({map: drawCeil('#d1fae5', '#10b981')}),
      glowWarm: A(drawPool(), '#92400e'),
      glowGreen: A(drawPool(), '#047857'),
      neonGold: new THREE.MeshBasicMaterial({color: '#f59e0b'}),
      neonGreen: new THREE.MeshBasicMaterial({color: '#10b981'}),
      deskWarm: T({color: '#451a03'}),
      deskCalm: T({color: '#e2e8f0'}),
      pillarDark: T({color: '#1c1917'}),
      pillarLight: T({color: '#f8fafc'}),
      diaryCover: T({color: '#78350f'}),
      diaryPage: new THREE.MeshBasicMaterial({map: drawDiaryPage()}),
      pen: T({color: '#f59e0b'}),
      frame: T({color: '#0c0a09'}),
      leaf: T({color: '#10b981'}),
      pot: T({color: '#f8fafc'}),
      tHook: new THREE.MeshBasicMaterial({map: drawTicker('TRADING JOURNAL  •  100 TRADES', '#1c1917', '#f59e0b')}),
      tSol: new THREE.MeshBasicMaterial({map: drawTicker('4 LINES  •  1 MINUTE  •  REVERSAL KING', '#064e3b', '#86efac')}),
      scrHook: new THREE.MeshBasicMaterial({map: drawScreen('hook')}),
      scrProb: new THREE.MeshBasicMaterial({map: drawScreen('problem')}),
      scrSol: new THREE.MeshBasicMaterial({map: drawScreen('solution')}),
      scrCta: new THREE.MeshBasicMaterial({map: drawScreen('cta')}),
    };
  }, []);

type Mats = ReturnType<typeof useSetData>;
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({d, f}) => {
  const s = shotAt(f); const shot = s.name;
  const isCalm = shot === 'solution' || shot === 'cta';
  const scr =
    shot === 'hook' ? d.scrHook :
    shot === 'problem' ? d.scrProb :
    shot === 'solution' ? d.scrSol : d.scrCta;

  // Animated progress bar sweeping down over the 4 diary points during 'solution'
  const penY = shot === 'solution' ? 2.65 - ease(s.lf / 240) * 1.15 : 0;

  return (
    <group>
      <B m={isCalm ? d.floorCalm : d.floorDark} p={[RX, -0.25, RZ + 2.5]} s={[14.0, 0.5, 16.5]} />
      <B m={isCalm ? d.ceilCalm : d.ceilDark} p={[RX, 4.75, RZ + 2.5]} s={[14.0, 0.1, 16.5]} />
      <B m={isCalm ? d.wallCalm : d.wallDark} p={[RX, 2.35, BZ]} s={[14.0, 4.7, 0.2]} />
      <B m={isCalm ? d.wallCalm : d.wallDark} p={[RX, 2.35, RZ + 10.2]} s={[14.0, 4.7, 0.2]} />
      <B m={isCalm ? d.wallCalm : d.wallDark} p={[RX - 6.65, 2.35, RZ + 2.5]} s={[0.2, 4.7, 16.0]} />
      <B m={isCalm ? d.wallCalm : d.wallDark} p={[RX + 6.65, 2.35, RZ + 2.5]} s={[0.2, 4.7, 16.0]} />

      {[-3.4, -2.55, 2.55, 3.4].map((px) => (
        <group key={px} position={[px, 2.35, BZ + 0.28]}>
          <B m={isCalm ? d.pillarLight : d.pillarDark} p={[0, 0, 0]} s={[0.28, 4.7, 0.28]} />
          <mesh geometry={box} material={isCalm ? d.neonGreen : d.neonGold} position={[0, 0, 0.15]} scale={[0.08, 4.4, 0.04]} />
        </group>
      ))}

      <B m={d.frame} p={[0, 3.92, BZ + 0.22]} s={[4.4, 0.62, 0.1]} />
      <Q m={isCalm ? d.tSol : d.tHook} p={[0, 3.92, BZ + 0.28]} s={[4.2, 0.52]} />

      <B m={d.frame} p={[0, 2.38, BZ + 0.16]} s={[4.25, 2.42, 0.08]} />
      <Q m={scr} p={[0, 2.38, BZ + 0.21]} s={[4.05, 2.24]} />

      {/* Warm highlight indicator stepping through the 4 checklist lines! */}
      {shot === 'solution' && (
        <mesh geometry={box} material={d.neonGold} position={[-1.65, penY, BZ + 0.24]} scale={[0.14, 0.24, 0.04]} />
      )}

      {/* Desk with physical 3D Open DIARY & Gold PEN right on the table! */}
      <group position={[0, 0, RZ - 2.5]}>
        <B m={isCalm ? d.deskCalm : d.deskWarm} p={[0, 0.74, 0]} s={[2.9, 0.07, 0.78]} />
        <mesh geometry={box} material={isCalm ? d.neonGreen : d.neonGold} position={[0, 0.74, 0.4]} scale={[2.9, 0.04, 0.03]} />
        <B m={isCalm ? d.pillarLight : d.pillarDark} p={[-1.28, 0.37, 0]} s={[0.14, 0.74, 0.68]} />
        <B m={isCalm ? d.pillarLight : d.pillarDark} p={[1.28, 0.37, 0]} s={[0.14, 0.74, 0.68]} />
        {/* Physical Open Trading Diary */}
        <B m={d.diaryCover} p={[-0.65, 0.79, 0.12]} s={[0.62, 0.03, 0.44]} />
        <Q m={d.diaryPage} p={[-0.65, 0.81, 0.12]} s={[0.58, 0.40]} r={[-Math.PI / 2, 0, 0]} />
        {/* Gold Pen resting beside diary */}
        <C m={d.pen} p={[-0.22, 0.80, 0.14]} s={[0.015, 0.32, 0.015]} r={[Math.PI / 2, 0, 0.35]} />
        {/* Monitor */}
        <B m={d.frame} p={[0.55, 1.15, -0.14]} s={[1.18, 0.68, 0.05]} />
        <Q m={scr} p={[0.55, 1.15, -0.11]} s={[1.1, 0.6]} />
      </group>

      {/* Warm overhead lamp light pool (or calm green!) */}
      <Patch mat={isCalm ? d.glowGreen : d.glowWarm} p={[0.0, 0.012, RZ - 0.5]} s={[4.2, 2.8]} />
      {isCalm && (
        <group>
          <group position={[-2.5, 0, RZ - 2.3]}>
            <C m={d.pot} p={[0, 0.22, 0]} s={[0.18, 0.44, 0.18]} />
            <C m={d.leaf} g={ico} p={[0, 0.62, 0]} s={[0.28, 0.32, 0.28]} />
          </group>
          <group position={[2.5, 0, RZ - 2.3]}>
            <C m={d.pot} p={[0, 0.22, 0]} s={[0.18, 0.44, 0.18]} />
            <C m={d.leaf} g={ico} p={[0, 0.62, 0]} s={[0.28, 0.32, 0.28]} />
          </group>
        </group>
      )}
    </group>
  );
};

export const SetAfter: React.FC<P> = () => null;
