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
  const [c, g] = cv(512, 320);
  g.fillStyle = '#090d16'; g.fillRect(0, 0, 512, 320);

  if (phase === 'hook') {
    g.fillStyle = '#dc2626'; g.fillRect(24, 16, 464, 48);
    txt(g, '6 HAARE, PHIR BHI PROFIT?', 256, 40, 24, '#ffffff');
    // 10 trade boxes: 6 red L, 4 green W!
    const grid = [false, false, true, false, false, true, false, true, false, true];
    grid.forEach((win, i) => {
      const col = i % 5; const row = Math.floor(i / 5);
      const x = 44 + col * 88; const y = 86 + row * 78;
      g.fillStyle = win ? '#14532d' : '#7f1d1d'; g.fillRect(x, y, 76, 66);
      g.strokeStyle = win ? '#22c55e' : '#ef4444'; g.lineWidth = 4; g.strokeRect(x, y, 76, 66);
      txt(g, win ? 'W' : 'L', x + 38, y + 33, 28, win ? '#86efac' : '#fca5a5');
    });
    g.fillStyle = '#22c55e'; g.fillRect(46, 252, 420, 48);
    txt(g, '10 TRADES: TOTAL +Rs.200 GREEN!', 256, 276, 21, '#052e16');
  } else if (phase === 'problem') {
    g.fillStyle = '#1e293b'; g.fillRect(24, 18, 464, 284);
    g.strokeStyle = '#ef4444'; g.lineWidth = 7; g.strokeRect(24, 18, 464, 284);
    g.fillStyle = '#ef4444'; g.fillRect(46, 36, 420, 56);
    txt(g, 'ACCURACY NAHI, KUCH AUR!', 256, 64, 25, '#ffffff');
    txt(g, '80% - 90%', 256, 152, 44, '#fde047');
    g.fillStyle = '#7f1d1d'; g.fillRect(76, 210, 360, 58);
    txt(g, '80-90% WIN RATE = MYTH', 256, 239, 22, '#fca5a5');
  } else if (phase === 'solution') {
    g.fillStyle = '#ecfdf5'; g.fillRect(24, 16, 464, 288);
    g.strokeStyle = '#059669'; g.lineWidth = 7; g.strokeRect(24, 16, 464, 288);
    g.fillStyle = '#059669'; g.fillRect(40, 28, 432, 46);
    txt(g, 'RISK 1  :  REWARD 2', 256, 51, 25, '#ffffff');
    g.fillStyle = '#fee2e2'; g.fillRect(52, 94, 408, 52);
    g.strokeStyle = '#ef4444'; g.lineWidth = 4; g.strokeRect(52, 94, 408, 52);
    txt(g, '6 LOSS x 100  =  -Rs.600', 256, 120, 22, '#991b1b');
    g.fillStyle = '#dcfce7'; g.fillRect(52, 162, 408, 52);
    g.strokeStyle = '#16a34a'; g.lineWidth = 4; g.strokeRect(52, 162, 408, 52);
    txt(g, '4 WINS x 200  =  +Rs.800', 256, 188, 22, '#14532d');
    g.fillStyle = '#f59e0b'; g.fillRect(52, 230, 408, 54);
    txt(g, 'NET:  +Rs.200 PROFIT!', 256, 257, 25, '#111827');
  } else {
    g.fillStyle = '#064e3b'; g.fillRect(24, 20, 464, 280);
    g.strokeStyle = '#f59e0b'; g.lineWidth = 7; g.strokeRect(24, 20, 464, 280);
    g.fillStyle = '#f59e0b'; g.fillRect(54, 78, 404, 78);
    txt(g, 'FOLLOW: REVERSAL KING', 256, 117, 25, '#111827');
    g.fillStyle = '#ecfdf5'; g.fillRect(64, 186, 384, 58);
    txt(g, 'SAVE & CHECK 1:2 RATIO', 256, 215, 20, '#064e3b');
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
      wallDark: T({map: drawWall('#121420', 'rgba(239,68,68,0.16)', '#ef4444')}),
      wallCalm: T({map: drawWall('#e6f5ee', 'rgba(16,185,129,0.22)', '#10b981')}),
      floorDark: T({map: drawFloor('#0f111a', '#1f2937', '#ef4444')}),
      floorCalm: T({map: drawFloor('#f1f5f9', '#cbd5e1', '#10b981')}),
      ceilDark: new THREE.MeshBasicMaterial({map: drawCeil('#0a0c14', '#1e293b')}),
      ceilCalm: new THREE.MeshBasicMaterial({map: drawCeil('#d1fae5', '#10b981')}),
      glowRed: A(drawPool(), '#991b1b'),
      glowGreen: A(drawPool(), '#047857'),
      neonRed: new THREE.MeshBasicMaterial({color: '#ef4444'}),
      neonGreen: new THREE.MeshBasicMaterial({color: '#10b981'}),
      brass: G({color: '#eab308'}),
      redPan: G({color: '#ef4444'}),
      greenPan: G({color: '#22c55e'}),
      deskDark: T({color: '#1e293b'}),
      deskCalm: T({color: '#e2e8f0'}),
      pillarDark: T({color: '#111827'}),
      pillarLight: T({color: '#f8fafc'}),
      frame: T({color: '#0f172a'}),
      leaf: T({color: '#10b981'}),
      pot: T({color: '#f8fafc'}),
      tDark: new THREE.MeshBasicMaterial({map: drawTicker('10 TRADES  •  6 RED  •  4 GREEN', '#111827', '#ef4444')}),
      tZen: new THREE.MeshBasicMaterial({map: drawTicker('RISK 1 : REWARD 2  •  REVERSAL KING', '#064e3b', '#86efac')}),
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

  // Animated 3D Taraazu / Balance Scale tipping heavier on GREEN +800 side!
  const tilt = shot === 'solution' ? -0.26 * ease(s.lf / 110) : 0;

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

      {/* Desk + Physical 3D Tilting Brass TARAAZU (Balance Scale!) */}
      <group position={[0, 0, RZ - 2.5]}>
        <B m={isCalm ? d.deskCalm : d.deskDark} p={[0, 0.74, 0]} s={[2.9, 0.07, 0.78]} />
        <mesh geometry={box} material={isCalm ? d.neonGreen : d.neonRed} position={[0, 0.74, 0.4]} scale={[2.9, 0.04, 0.03]} />
        <B m={isCalm ? d.pillarLight : d.pillarDark} p={[-1.28, 0.37, 0]} s={[0.14, 0.74, 0.68]} />
        <B m={isCalm ? d.pillarLight : d.pillarDark} p={[1.28, 0.37, 0]} s={[0.14, 0.74, 0.68]} />
        {shot === 'solution' && (
          <group position={[-0.75, 0.78, 0.05]}>
            {/* Base & post */}
            <C m={d.brass} p={[0, 0.03, 0]} s={[0.2, 0.06, 0.2]} />
            <C m={d.brass} p={[0, 0.45, 0]} s={[0.03, 0.84, 0.03]} />
            {/* Tilting beam: right side GREEN +800 dips DOWN! */}
            <group position={[0, 0.86, 0]} rotation={[0, 0, tilt]}>
              <B m={d.brass} p={[0, 0, 0]} s={[1.05, 0.04, 0.04]} />
              <C m={d.redPan} p={[-0.48, -0.22, 0]} s={[0.18, 0.04, 0.18]} />
              <C m={d.greenPan} p={[0.48, -0.22, 0]} s={[0.21, 0.06, 0.21]} />
            </group>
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
