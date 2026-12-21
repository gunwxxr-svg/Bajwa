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

function drawMirrorWall(bg: string, lineCol: string, accent: string) {
  const [c, g] = cv(512, 512);
  g.fillStyle = bg; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = lineCol; g.lineWidth = 3;
  for (let k = -512; k < 512; k += 80) {
    g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 512, 512); g.stroke();
  }
  g.fillStyle = accent; g.fillRect(0, 110, 512, 8); g.fillRect(0, 400, 512, 10);
  return tx(c, 5, 1);
}

function drawTileFloor(base: string, grid: string, dot: string) {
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
  gr.addColorStop(0.5, 'rgba(255,255,255,0.55)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return tx(c);
}

function drawTicker(text: string, bg: string, fg: string) {
  const [c, g] = cv(512, 64);
  g.fillStyle = bg; g.fillRect(0, 0, 512, 64);
  g.strokeStyle = fg; g.lineWidth = 4; g.strokeRect(2, 2, 508, 60);
  txt(g, text, 256, 32, 21, fg);
  return tx(c);
}

function drawScreen(phase: 'hook' | 'setup' | 'sign1' | 'sign2' | 'sign3' | 'solution' | 'cta') {
  const [c, g] = cv(512, 320);
  g.fillStyle = '#070912'; g.fillRect(0, 0, 512, 320);
  g.strokeStyle = 'rgba(148,163,184,0.12)'; g.lineWidth = 1.5;
  for (let x = 32; x < 512; x += 48) { g.beginPath(); g.moveTo(x, 42); g.lineTo(x, 290); g.stroke(); }
  for (let y = 60; y < 300; y += 44) { g.beginPath(); g.moveTo(20, y); g.lineTo(492, y); g.stroke(); }

  const candle = (x: number, o: number, cl: number, h: number, l: number, bull: boolean, w = 24) => {
    const col = bull ? '#22c55e' : '#ef4444';
    g.strokeStyle = col; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(x, h); g.lineTo(x, l); g.stroke();
    g.fillStyle = col; g.fillRect(x - w / 2, Math.min(o, cl), w, Math.max(8, Math.abs(cl - o)));
  };

  if (phase === 'hook') {
    g.fillStyle = '#450a0a'; g.fillRect(24, 18, 464, 284);
    g.strokeStyle = '#ef4444'; g.lineWidth = 8; g.strokeRect(24, 18, 464, 284);
    candle(96, 110, 224, 90, 240, false, 30);
    candle(416, 120, 240, 98, 256, false, 30);
    g.fillStyle = '#dc2626'; g.fillRect(86, 86, 340, 74);
    txt(g, 'STOPLOSS HIT!', 256, 123, 30, '#ffffff');
    g.fillStyle = '#f59e0b'; g.fillRect(86, 184, 340, 56);
    txt(g, 'IS THE MARKET WRONG?', 256, 212, 23, '#111827');
  } else if (phase === 'setup') {
    // Silver Mirror visual!
    g.fillStyle = '#1e293b'; g.fillRect(146, 74, 220, 196);
    g.strokeStyle = '#cbd5e1'; g.lineWidth = 8; g.strokeRect(146, 74, 220, 196);
    g.fillStyle = '#0f172a'; g.beginPath(); g.arc(256, 146, 36, 0, 7); g.fill();
    g.fillRect(214, 186, 84, 68);
    g.fillStyle = '#ef4444'; g.fillRect(24, 18, 464, 46);
    txt(g, '3 SIGNS OF EGO', 256, 41, 24, '#ffffff');
    txt(g, 'PROTECTING PRIDE, NOT CAPITAL', 256, 290, 19, '#fde047');
  } else if (phase === 'sign1') {
    g.fillStyle = '#422006'; g.fillRect(24, 18, 464, 284);
    g.strokeStyle = '#facc15'; g.lineWidth = 7; g.strokeRect(24, 18, 464, 284);
    g.fillStyle = '#facc15'; g.fillRect(46, 30, 420, 48);
    txt(g, '1. MOVING STOPLOSS', 256, 54, 23, '#111827');
    candle(96, 108, 160, 96, 172, false, 24);
    candle(168, 160, 198, 148, 210, false, 24);
    candle(240, 198, 238, 188, 248, false, 28);
    // Dashed initial SL at 100 pts (y=178)
    g.strokeStyle = '#fde047'; g.lineWidth = 3.5; g.setLineDash([8, 5]);
    g.beginPath(); g.moveTo(46, 178); g.lineTo(466, 178); g.stroke();
    g.setLineDash([]);
    txt(g, 'OLD SL: 100', 402, 162, 16, '#fde047');
    txt(g, '100 PTS -> 150 PTS!', 256, 276, 21, '#fca5a5');
  } else if (phase === 'sign2') {
    g.fillStyle = '#450a0a'; g.fillRect(24, 18, 464, 284);
    g.strokeStyle = '#ef4444'; g.lineWidth = 7; g.strokeRect(24, 18, 464, 284);
    g.fillStyle = '#ef4444'; g.fillRect(46, 30, 420, 48);
    txt(g, '2. REVENGE ENTRY', 256, 54, 24, '#ffffff');
    for (const [cx, lbl, col] of [[104, '1X', '#fde047'], [256, '2X', '#fb923c'], [408, '4X!', '#ef4444']] as const) {
      g.fillStyle = '#1f2937'; g.fillRect(cx - 60, 106, 120, 122);
      g.strokeStyle = col; g.lineWidth = 5; g.strokeRect(cx - 60, 106, 120, 122);
      txt(g, lbl, cx, 167, 30, col);
    }
    txt(g, 'MARKET = MACHINE, NOT HUMAN', 256, 266, 19, '#fecaca');
  } else if (phase === 'sign3') {
    g.fillStyle = '#082f49'; g.fillRect(24, 18, 464, 284);
    g.strokeStyle = '#38bdf8'; g.lineWidth = 7; g.strokeRect(24, 18, 464, 284);
    g.fillStyle = '#38bdf8'; g.fillRect(46, 30, 420, 48);
    txt(g, '3. MAKING EXCUSES', 256, 54, 23, '#082f49');
    // Excuse bubbles
    for (const [bx, by, lbl] of [[136, 122, 'NEWS?'], [376, 122, 'MANIPULATED?'], [136, 190, 'FAKE MOVE?']] as const) {
      g.fillStyle = '#1e293b'; g.fillRect(bx - 88, by - 24, 176, 48);
      g.strokeStyle = '#7dd3fc'; g.lineWidth = 3; g.strokeRect(bx - 88, by - 24, 176, 48);
      txt(g, lbl, bx, by, 18, '#e0f2fe');
    }
    // Glowing accountability bubble
    g.fillStyle = '#f59e0b'; g.fillRect(268, 166, 200, 48);
    txt(g, 'MY FAULT?', 368, 190, 20, '#111827');
    txt(g, 'STOP BLAMING. OWN IT.', 256, 268, 19, '#bae6fd');
  } else if (phase === 'solution') {
    g.fillStyle = '#ecfdf5'; g.fillRect(24, 18, 464, 284);
    g.strokeStyle = '#10b981'; g.lineWidth = 7; g.strokeRect(24, 18, 464, 284);
    g.fillStyle = '#059669'; g.fillRect(46, 32, 420, 52);
    txt(g, 'WHAT WAS MY MISTAKE?', 256, 58, 22, '#ffffff');
    g.fillStyle = '#d1fae5'; g.fillRect(56, 114, 400, 62);
    g.strokeStyle = '#059669'; g.lineWidth = 3; g.strokeRect(56, 114, 400, 62);
    txt(g, 'WRITE AFTER EVERY LOSS', 256, 145, 20, '#064e3b');
    g.fillStyle = '#d1fae5'; g.fillRect(56, 198, 400, 62);
    g.strokeRect(56, 198, 400, 62);
    txt(g, 'BLAME YOURSELF, NOT PRICE', 256, 229, 19, '#064e3b');
  } else {
    g.fillStyle = '#064e3b'; g.fillRect(24, 20, 464, 280);
    g.strokeStyle = '#f59e0b'; g.lineWidth = 7; g.strokeRect(24, 20, 464, 280);
    g.fillStyle = '#f59e0b'; g.fillRect(54, 78, 404, 78);
    txt(g, 'FOLLOW: REVERSAL KING', 256, 117, 25, '#111827');
    g.fillStyle = '#ecfdf5'; g.fillRect(64, 186, 384, 58);
    txt(g, 'TOMORROW: 90-DAY JOURNAL', 256, 215, 19, '#064e3b');
  }

  g.strokeStyle = '#1e293b'; g.lineWidth = 8;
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
      wallRedBlack: T({map: drawMirrorWall('#19080f', 'rgba(239,68,68,0.18)', '#ef4444')}),
      wallGold: T({map: drawMirrorWall('#231805', 'rgba(250,204,21,0.22)', '#facc15')}),
      wallCrimson: T({map: drawMirrorWall('#2b080d', 'rgba(239,68,68,0.24)', '#ef4444')}),
      wallIce: T({map: drawMirrorWall('#062035', 'rgba(56,189,248,0.24)', '#38bdf8')}),
      wallMarble: T({map: drawMirrorWall('#e6f5ee', 'rgba(16,185,129,0.25)', '#10b981')}),

      floorDark: T({map: drawTileFloor('#120a10', '#2b121c', '#ef4444')}),
      floorGold: T({map: drawTileFloor('#1c1507', '#422006', '#facc15')}),
      floorCrimson: T({map: drawTileFloor('#1f0609', '#7f1d1d', '#ef4444')}),
      floorIce: T({map: drawTileFloor('#081e30', '#0c4a6e', '#38bdf8')}),
      floorMarble: T({map: drawTileFloor('#f1f5f9', '#cbd5e1', '#10b981')}),

      ceilDark: new THREE.MeshBasicMaterial({map: drawCeil('#0a060d', '#2b121c')}),
      ceilLight: new THREE.MeshBasicMaterial({map: drawCeil('#d1fae5', '#10b981')}),

      glowRed: A(drawPool(), '#991b1b'),
      glowGold: A(drawPool(), '#854d0e'),
      glowBlue: A(drawPool(), '#0369a1'),
      glowGreen: A(drawPool(), '#047857'),

      neonRed: new THREE.MeshBasicMaterial({color: '#ef4444'}),
      neonGold: new THREE.MeshBasicMaterial({color: '#facc15'}),
      neonBlue: new THREE.MeshBasicMaterial({color: '#38bdf8'}),
      neonGreen: new THREE.MeshBasicMaterial({color: '#10b981'}),
      silver: T({color: '#cbd5e1'}),
      pillarDark: T({color: '#111827'}),
      pillarLight: T({color: '#f8fafc'}),
      deskDark: T({color: '#1f1620'}),
      deskMarble: T({color: '#e2e8f0'}),
      frame: T({color: '#0f172a'}),
      leaf: T({color: '#10b981'}),
      pot: T({color: '#f8fafc'}),

      tTrap: new THREE.MeshBasicMaterial({map: drawTicker('EGO MIRROR  •  3 SIGNS', '#19080f', '#ef4444')}),
      tS1: new THREE.MeshBasicMaterial({map: drawTicker('SIGN 1  •  MOVING SL', '#422006', '#facc15')}),
      tS2: new THREE.MeshBasicMaterial({map: drawTicker('SIGN 2  •  REVENGE ENTRY', '#450a0a', '#ef4444')}),
      tS3: new THREE.MeshBasicMaterial({map: drawTicker('SIGN 3  •  BLAMING OTHERS', '#082f49', '#38bdf8')}),
      tZen: new THREE.MeshBasicMaterial({map: drawTicker('SELF-AUDIT  •  REVERSAL KING', '#064e3b', '#86efac')}),

      scrHook: new THREE.MeshBasicMaterial({map: drawScreen('hook')}),
      scrSetup: new THREE.MeshBasicMaterial({map: drawScreen('setup')}),
      scrS1: new THREE.MeshBasicMaterial({map: drawScreen('sign1')}),
      scrS2: new THREE.MeshBasicMaterial({map: drawScreen('sign2')}),
      scrS3: new THREE.MeshBasicMaterial({map: drawScreen('sign3')}),
      scrSolution: new THREE.MeshBasicMaterial({map: drawScreen('solution')}),
      scrCta: new THREE.MeshBasicMaterial({map: drawScreen('cta')}),
    };
  }, []);

type Mats = ReturnType<typeof useSetData>;
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({d, f}) => {
  const s = shotAt(f); const shot = s.name;
  const isZen = shot === 'solution' || shot === 'cta';

  const wall =
    shot === 'sign1' ? d.wallGold :
    shot === 'sign2' ? d.wallCrimson :
    shot === 'sign3' ? d.wallIce :
    isZen ? d.wallMarble : d.wallRedBlack;

  const floor =
    shot === 'sign1' ? d.floorGold :
    shot === 'sign2' ? d.floorCrimson :
    shot === 'sign3' ? d.floorIce :
    isZen ? d.floorMarble : d.floorDark;

  const neon =
    shot === 'sign1' ? d.neonGold :
    shot === 'sign3' ? d.neonBlue :
    isZen ? d.neonGreen : d.neonRed;

  const glow =
    shot === 'sign1' ? d.glowGold :
    shot === 'sign3' ? d.glowBlue :
    isZen ? d.glowGreen : d.glowRed;

  const ticker =
    shot === 'sign1' ? d.tS1 :
    shot === 'sign2' ? d.tS2 :
    shot === 'sign3' ? d.tS3 :
    isZen ? d.tZen : d.tTrap;

  const scr =
    shot === 'hook' ? d.scrHook :
    shot === 'setup' ? d.scrSetup :
    shot === 'sign1' ? d.scrS1 :
    shot === 'sign2' ? d.scrS2 :
    shot === 'sign3' ? d.scrS3 :
    shot === 'solution' ? d.scrSolution : d.scrCta;

  // Animated dragging Stoploss red line sliding DOWN during Sign 1!
  const slDrop = shot === 'sign1' ? ease(s.lf / 90) * 0.65 : 0;

  return (
    <group>
      <B m={floor} p={[RX, -0.25, RZ + 2.5]} s={[14.0, 0.5, 16.5]} />
      <B m={isZen ? d.ceilLight : d.ceilDark} p={[RX, 4.75, RZ + 2.5]} s={[14.0, 0.1, 16.5]} />
      <B m={wall} p={[RX, 2.35, BZ]} s={[14.0, 4.7, 0.2]} />
      <B m={wall} p={[RX, 2.35, RZ + 10.2]} s={[14.0, 4.7, 0.2]} />
      <B m={wall} p={[RX - 6.65, 2.35, RZ + 2.5]} s={[0.2, 4.7, 16.0]} />
      <B m={wall} p={[RX + 6.65, 2.35, RZ + 2.5]} s={[0.2, 4.7, 16.0]} />

      {/* Silver-bordered mirror hall pillars */}
      {[-3.4, -2.55, 2.55, 3.4].map((px) => (
        <group key={px} position={[px, 2.35, BZ + 0.28]}>
          <B m={isZen ? d.pillarLight : d.pillarDark} p={[0, 0, 0]} s={[0.28, 4.7, 0.28]} />
          <mesh geometry={box} material={neon} position={[0, 0, 0.15]} scale={[0.08, 4.4, 0.04]} />
        </group>
      ))}

      <B m={d.frame} p={[0, 3.92, BZ + 0.22]} s={[4.4, 0.62, 0.1]} />
      <Q m={ticker} p={[0, 3.92, BZ + 0.28]} s={[4.2, 0.52]} />

      {/* Main Mirror-framed Screen */}
      <B m={shot === 'setup' ? d.silver : d.frame} p={[0, 2.38, BZ + 0.16]} s={[4.3, 2.48, 0.08]} />
      <Q m={scr} p={[0, 2.38, BZ + 0.21]} s={[4.05, 2.24]} />

      {/* Animated SL bar being dragged DOWN from 100 pts -> 150 pts! */}
      {shot === 'sign1' && (
        <mesh geometry={box} material={d.neonRed} position={[0, 2.45 - slDrop, BZ + 0.24]} scale={[3.4, 0.06, 0.04]} />
      )}

      <group position={[0, 0, RZ - 2.5]}>
        <B m={isZen ? d.deskMarble : d.deskDark} p={[0, 0.74, 0]} s={[2.9, 0.07, 0.78]} />
        <mesh geometry={box} material={neon} position={[0, 0.74, 0.4]} scale={[2.9, 0.04, 0.03]} />
        <B m={isZen ? d.pillarLight : d.pillarDark} p={[-1.28, 0.37, 0]} s={[0.14, 0.74, 0.68]} />
        <B m={isZen ? d.pillarLight : d.pillarDark} p={[1.28, 0.37, 0]} s={[0.14, 0.74, 0.68]} />
        <B m={d.frame} p={[0, 1.15, -0.14]} s={[1.34, 0.76, 0.05]} />
        <Q m={scr} p={[0, 1.15, -0.11]} s={[1.26, 0.68]} />
      </group>

      <Patch mat={glow} p={[0.0, 0.012, RZ - 0.5]} s={[4.2, 2.8]} />
      {isZen && (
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
