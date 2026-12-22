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

const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tx = (c: HTMLCanvasElement, rx = 1, ry = 1) => {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); }
  return t;
};
const txt = (g: CanvasRenderingContext2D, t: string, x: number, y: number, px: number, col: string) => {
  g.fillStyle = col; g.font = `${px}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y);
};

function drawWall(bg: string, lineCol: string, strip: string) {
  const [c, g] = cv(512, 512); g.fillStyle = bg; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = lineCol; g.lineWidth = 3;
  for (let x = 0; x <= 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  g.fillStyle = strip; g.fillRect(0, 118, 512, 8); g.fillRect(0, 396, 512, 10);
  return tx(c, 5, 1);
}
function drawFloor(base: string, grid: string, dot: string) {
  const [c, g] = cv(512, 512); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = grid; g.lineWidth = 4;
  for (let i = 0; i <= 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  g.fillStyle = dot;
  for (let x = 64; x < 512; x += 128) for (let y = 64; y < 512; y += 128) g.fillRect(x - 4, y - 4, 8, 8);
  return tx(c, 6, 8);
}
function drawCeil(bg: string, strip: string) {
  const [c, g] = cv(256, 256); g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
  g.fillStyle = strip; g.fillRect(0, 56, 256, 12); g.fillRect(0, 184, 256, 12); return tx(c, 4, 6);
}
function drawPool() {
  const [c, g] = cv(256, 256);
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return tx(c);
}
function drawTicker(text: string, bg: string, fg: string) {
  const [c, g] = cv(512, 64); g.fillStyle = bg; g.fillRect(0, 0, 512, 64);
  g.strokeStyle = fg; g.lineWidth = 4; g.strokeRect(2, 2, 508, 60); txt(g, text, 256, 32, 21, fg); return tx(c);
}

function drawScreen(phase: 'hook' | 'problem' | 'solution' | 'cta') {
  const [c, g] = cv(512, 320); g.fillStyle = '#090d16'; g.fillRect(0, 0, 512, 320);
  if (phase === 'hook') {
    g.fillStyle = '#450a0a'; g.fillRect(24, 18, 464, 284);
    g.strokeStyle = '#ef4444'; g.lineWidth = 8; g.strokeRect(24, 18, 464, 284);
    g.fillStyle = '#dc2626'; g.fillRect(46, 36, 420, 56);
    txt(g, 'STRATEGY SAHI, ACCOUNT ZERO!', 256, 64, 22, '#ffffff');
    // Balance bar crashing from 100K -> 0!
    g.fillStyle = '#22c55e'; g.fillRect(66, 130, 380, 42);
    txt(g, 'Rs. 1,00,000', 256, 151, 22, '#052e16');
    g.fillStyle = '#ef4444'; g.fillRect(66, 196, 56, 42);
    txt(g, 'Rs. 0  (WIPED!)', 290, 217, 25, '#fca5a5');
    txt(g, 'POSITION SIZING MISTAKE!', 256, 272, 19, '#fde047');
  } else if (phase === 'problem') {
    g.fillStyle = '#1e293b'; g.fillRect(24, 18, 464, 284);
    g.strokeStyle = '#ef4444'; g.lineWidth = 7; g.strokeRect(24, 18, 464, 284);
    g.fillStyle = '#ef4444'; g.fillRect(46, 32, 420, 52);
    txt(g, '50% LOSS = 100% RECOVERY!', 256, 58, 22, '#ffffff');
    // 100 -> 50 -> NEED +100%!
    g.fillStyle = '#14532d'; g.fillRect(46, 114, 128, 92);
    txt(g, 'Rs.100', 110, 160, 26, '#86efac');
    txt(g, '->', 190, 160, 28, '#fde047');
    g.fillStyle = '#7f1d1d'; g.fillRect(208, 114, 128, 92);
    txt(g, 'Rs.50', 272, 160, 26, '#fca5a5');
    txt(g, '->', 352, 160, 28, '#fde047');
    g.fillStyle = '#f59e0b'; g.fillRect(368, 114, 100, 92);
    txt(g, '+100%', 418, 160, 24, '#111827');
    txt(g, 'WAPAS AANE KE LIYE DOUBLE!', 256, 256, 20, '#fde047');
  } else if (phase === 'solution') {
    g.fillStyle = '#ecfdf5'; g.fillRect(24, 16, 464, 288);
    g.strokeStyle = '#059669'; g.lineWidth = 7; g.strokeRect(24, 16, 464, 288);
    g.fillStyle = '#059669'; g.fillRect(40, 28, 432, 46);
    txt(g, 'RISK = CAPITAL KA 1 - 2%', 256, 51, 24, '#ffffff');
    g.fillStyle = '#d1fae5'; g.fillRect(52, 92, 408, 48);
    g.strokeStyle = '#10b981'; g.lineWidth = 3; g.strokeRect(52, 92, 408, 48);
    txt(g, '1 LAKH x 1%  =  Rs. 1,000 MAX', 256, 116, 21, '#064e3b');
    g.fillStyle = '#d1fae5'; g.fillRect(52, 154, 408, 48); g.strokeRect(52, 154, 408, 48);
    txt(g, '5 LOSSES = ONLY 5 - 10% DOWN', 256, 178, 21, '#064e3b');
    g.fillStyle = '#f59e0b'; g.fillRect(52, 222, 408, 56);
    txt(g, 'STOPLOSS PEHLE  ->  QTY BAAD ME', 256, 250, 20, '#111827');
  } else {
    g.fillStyle = '#064e3b'; g.fillRect(24, 20, 464, 280);
    g.strokeStyle = '#f59e0b'; g.lineWidth = 7; g.strokeRect(24, 20, 464, 280);
    g.fillStyle = '#f59e0b'; g.fillRect(54, 78, 404, 78);
    txt(g, 'FOLLOW: REVERSAL KING', 256, 117, 25, '#111827');
    g.fillStyle = '#ecfdf5'; g.fillRect(64, 186, 384, 58);
    txt(g, 'SAVE & CHECK YOUR QUANTITY', 256, 215, 19, '#064e3b');
  }
  g.strokeStyle = '#1e293b'; g.lineWidth = 8; g.strokeRect(0, 0, 512, 320);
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
    const G = (o: THREE.MeshToonMaterialParameters) => lookToon(o, 1);
    const A = (map: THREE.Texture, color: string) =>
      new THREE.MeshBasicMaterial({
        map, color, transparent: true, blending: THREE.AdditiveBlending,
        depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2,
      });
    return {
      wallDark: T({map: drawWall('#12101d', 'rgba(239,68,68,0.16)', '#ef4444')}),
      wallCalm: T({map: drawWall('#e6f5ee', 'rgba(16,185,129,0.22)', '#10b981')}),
      floorDark: T({map: drawFloor('#0e0f18', '#1f2937', '#ef4444')}),
      floorCalm: T({map: drawFloor('#f1f5f9', '#cbd5e1', '#10b981')}),
      ceilDark: new THREE.MeshBasicMaterial({map: drawCeil('#0a0c14', '#1e293b')}),
      ceilCalm: new THREE.MeshBasicMaterial({map: drawCeil('#d1fae5', '#10b981')}),
      glowRed: A(drawPool(), '#991b1b'),
      glowGreen: A(drawPool(), '#047857'),
      neonRed: new THREE.MeshBasicMaterial({color: '#ef4444'}),
      neonGreen: new THREE.MeshBasicMaterial({color: '#10b981'}),
      vaultBody: G({color: '#334155'}),
      vaultDoor: G({color: '#475569'}),
      gold: G({color: '#facc15'}),
      deskDark: T({color: '#1e293b'}),
      deskCalm: T({color: '#e2e8f0'}),
      pillarDark: T({color: '#111827'}),
      pillarLight: T({color: '#f8fafc'}),
      frame: T({color: '#0f172a'}),
      leaf: T({color: '#10b981'}),
      pot: T({color: '#f8fafc'}),
      tDark: new THREE.MeshBasicMaterial({map: drawTicker('ACCOUNT PROTECTION  •  1-2% RULE', '#111827', '#ef4444')}),
      tZen: new THREE.MeshBasicMaterial({map: drawTicker('RISK 1-2%  •  REVERSAL KING', '#064e3b', '#86efac')}),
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

  // Single 1% gold coin gently drops beside the locked vault safe!
  const coinDrop = shot === 'solution' ? Math.max(0.0, 1.0 - ease(s.lf / 55)) : 0;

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
          <mesh geometry={box} material={isCalm ? d.neonGreen : d.neonRed} position={[0, 0, 0.15]} scale={[0.08, 4.4, 0.04]} />
        </group>
      ))}

      <B m={d.frame} p={[0, 3.92, BZ + 0.22]} s={[4.4, 0.62, 0.1]} />
      <Q m={isCalm ? d.tZen : d.tDark} p={[0, 3.92, BZ + 0.28]} s={[4.2, 0.52]} />

      <B m={d.frame} p={[0, 2.38, BZ + 0.16]} s={[4.25, 2.42, 0.08]} />
      <Q m={scr} p={[0, 2.38, BZ + 0.21]} s={[4.05, 2.24]} />

      {/* Desk + 3D Locked Bank Vault Safe (Tijori) + 1% Gold Coin */}
      <group position={[0, 0, RZ - 2.5]}>
        <B m={isCalm ? d.deskCalm : d.deskDark} p={[0, 0.74, 0]} s={[2.9, 0.07, 0.78]} />
        <mesh geometry={box} material={isCalm ? d.neonGreen : d.neonRed} position={[0, 0.74, 0.4]} scale={[2.9, 0.04, 0.03]} />
        <B m={isCalm ? d.pillarLight : d.pillarDark} p={[-1.28, 0.37, 0]} s={[0.14, 0.74, 0.68]} />
        <B m={isCalm ? d.pillarLight : d.pillarDark} p={[1.28, 0.37, 0]} s={[0.14, 0.74, 0.68]} />
        {shot === 'solution' && (
          <group position={[-0.75, 0.78, 0.05]}>
            {/* Tijori steel body + door + gold spinning wheel */}
            <B m={d.vaultBody} p={[0, 0.36, 0]} s={[0.68, 0.72, 0.54]} />
            <B m={d.vaultDoor} p={[0, 0.36, 0.28]} s={[0.56, 0.6, 0.04]} />
            <C m={d.gold} p={[0, 0.36, 0.32]} s={[0.14, 0.04, 0.14]} r={[Math.PI / 2, 0, 0]} />
            {/* Single tiny 1% gold coin dropping beside locked vault */}
            <C m={d.gold} p={[0.5, 0.04 + coinDrop * 0.65, 0.24]} s={[0.09, 0.03, 0.09]} />
          </group>
        )}
        <B m={d.frame} p={[0.55, 1.15, -0.14]} s={[1.18, 0.68, 0.05]} />
        <Q m={scr} p={[0.55, 1.15, -0.11]} s={[1.1, 0.6]} />
      </group>

      <Patch mat={isCalm ? d.glowGreen : d.glowRed} p={[0.0, 0.012, RZ - 0.5]} s={[4.2, 2.8]} />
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
