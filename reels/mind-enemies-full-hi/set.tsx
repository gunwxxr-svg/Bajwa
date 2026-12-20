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

// Sleek geometric tile walls & glossy grid floors (ZERO wood!)
function drawArenaWall(bg: string, lineCol: string, accent: string) {
  const [c, g] = cv(512, 512);
  g.fillStyle = bg; g.fillRect(0, 0, 512, 512);
  // Hex / panel grid
  g.strokeStyle = lineCol; g.lineWidth = 3;
  for (let x = 0; x <= 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  for (let y = 0; y <= 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  // Horizontal neon LED strip bands
  g.fillStyle = accent;
  g.fillRect(0, 118, 512, 8);
  g.fillRect(0, 392, 512, 10);
  g.fillStyle = 'rgba(255,255,255,0.08)';
  g.fillRect(0, 32, 512, 24);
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
  for (let x = 64; x < 512; x += 128) for (let y = 64; y < 512; y += 128) {
    g.fillRect(x - 4, y - 4, 8, 8);
  }
  return tx(c, 6, 8);
}

function drawCeil(bg: string, strip: string) {
  const [c, g] = cv(256, 256);
  g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
  g.fillStyle = strip;
  g.fillRect(0, 56, 256, 12);
  g.fillRect(0, 184, 256, 12);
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
  txt(g, text, 256, 32, 22, fg);
  return tx(c);
}

function drawScreen(phase: 'hook' | 'twist' | 'greed' | 'fear' | 'ego' | 'solution' | 'cta') {
  const [c, g] = cv(512, 320);
  g.fillStyle = '#050814'; g.fillRect(0, 0, 512, 320);
  g.strokeStyle = 'rgba(148,163,184,0.14)'; g.lineWidth = 1.5;
  for (let x = 32; x < 512; x += 48) { g.beginPath(); g.moveTo(x, 42); g.lineTo(x, 290); g.stroke(); }
  for (let y = 60; y < 300; y += 44) { g.beginPath(); g.moveTo(20, y); g.lineTo(492, y); g.stroke(); }

  const candle = (x: number, o: number, cl: number, h: number, l: number, bull: boolean, w = 24) => {
    const col = bull ? '#22c55e' : '#ef4444';
    g.strokeStyle = col; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(x, h); g.lineTo(x, l); g.stroke();
    g.fillStyle = col;
    g.fillRect(x - w / 2, Math.min(o, cl), w, Math.max(8, Math.abs(cl - o)));
    g.strokeStyle = '#050811'; g.lineWidth = 2;
    g.strokeRect(x - w / 2, Math.min(o, cl), w, Math.max(8, Math.abs(cl - o)));
  };

  if (phase === 'hook') {
    candle(90, 120, 210, 96, 232, false, 30);
    candle(170, 210, 146, 128, 224, true, 26);
    candle(256, 98, 268, 76, 288, false, 44);
    candle(346, 268, 206, 188, 276, true, 26);
    candle(426, 160, 250, 140, 266, false, 30);
    g.fillStyle = '#dc2626'; g.fillRect(24, 18, 464, 52);
    txt(g, 'MARKET NE NAHI HARAAYA', 256, 44, 24, '#ffffff');
    g.fillStyle = '#0f172a'; g.fillRect(86, 256, 340, 42);
    g.strokeStyle = '#ef4444'; g.lineWidth = 4; g.strokeRect(86, 256, 340, 42);
    txt(g, 'RED CANDLE  •  GLITCH', 256, 277, 19, '#fca5a5');
  } else if (phase === 'twist') {
    g.fillStyle = '#1e293b'; g.fillRect(24, 18, 464, 50);
    g.strokeStyle = '#38bdf8'; g.lineWidth = 4; g.strokeRect(24, 18, 464, 50);
    txt(g, 'WO AAWAZ JO ANDAR HAI', 256, 43, 22, '#38bdf8');
    // Left vs Right voices
    g.fillStyle = '#082f49'; g.fillRect(26, 86, 218, 170);
    g.strokeStyle = '#38bdf8'; g.lineWidth = 4; g.strokeRect(26, 86, 218, 170);
    txt(g, 'ABHI', 135, 148, 28, '#7dd3fc');
    txt(g, 'NIKAL LE!', 135, 198, 24, '#38bdf8');
    g.fillStyle = '#422006'; g.fillRect(268, 86, 218, 170);
    g.strokeStyle = '#facc15'; g.lineWidth = 4; g.strokeRect(268, 86, 218, 170);
    txt(g, 'ABHI AUR', 377, 148, 26, '#fde047');
    txt(g, 'RUK JA!', 377, 198, 26, '#facc15');
    txt(g, 'SAME CHART • DIFFERENT RESULT', 256, 282, 18, '#e2e8f0');
  } else if (phase === 'greed') {
    g.fillStyle = '#422006'; g.fillRect(24, 18, 464, 284);
    g.strokeStyle = '#facc15'; g.lineWidth = 7; g.strokeRect(24, 18, 464, 284);
    g.fillStyle = '#facc15'; g.fillRect(46, 30, 420, 50);
    txt(g, '1. LALACH (GREED)', 256, 55, 28, '#111827');
    candle(80, 240, 192, 180, 250, true, 24);
    candle(144, 192, 140, 128, 200, true, 24);
    candle(208, 140, 96, 84, 148, true, 26);
    candle(272, 96, 252, 86, 266, false, 30);
    // Profit crossed out -> Loss!
    g.fillStyle = '#14532d'; g.fillRect(316, 102, 152, 62);
    txt(g, '+Rs.12,000', 392, 133, 21, '#86efac');
    g.strokeStyle = '#ef4444'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(324, 156); g.lineTo(460, 110); g.stroke();
    g.fillStyle = '#7f1d1d'; g.fillRect(316, 180, 152, 66);
    txt(g, '-Rs.6,000', 392, 213, 22, '#fca5a5');
    txt(g, 'PROFIT -> STOPLOSS!', 256, 276, 20, '#fde047');
  } else if (phase === 'fear') {
    g.fillStyle = '#082f49'; g.fillRect(24, 18, 464, 284);
    g.strokeStyle = '#38bdf8'; g.lineWidth = 7; g.strokeRect(24, 18, 464, 284);
    g.fillStyle = '#38bdf8'; g.fillRect(46, 30, 420, 50);
    txt(g, '2. DARR (FEAR)', 256, 55, 28, '#082f49');
    candle(80, 240, 202, 194, 248, true, 24);
    candle(148, 202, 178, 170, 210, true, 24);
    g.strokeStyle = '#ef4444'; g.lineWidth = 4;
    g.beginPath(); g.arc(148, 190, 24, 0, 7); g.stroke();
    candle(220, 178, 126, 116, 184, true, 24);
    candle(292, 126, 94, 86, 134, true, 24);
    candle(364, 94, 72, 64, 102, true, 24);
    g.fillStyle = '#ef4444'; g.fillRect(344, 196, 124, 48);
    txt(g, 'EXIT EARLY!', 406, 220, 16, '#ffffff');
    txt(g, 'MISSED FULL TARGET!', 256, 276, 20, '#7dd3fc');
  } else if (phase === 'ego') {
    g.fillStyle = '#450a0a'; g.fillRect(24, 18, 464, 284);
    g.strokeStyle = '#ef4444'; g.lineWidth = 7; g.strokeRect(24, 18, 464, 284);
    g.fillStyle = '#ef4444'; g.fillRect(46, 30, 420, 50);
    txt(g, '3. EGO  •  STOPLOSS HIT!', 256, 55, 25, '#ffffff');
    for (const [cx, lbl, col] of [[104, '1X QTY', '#fde047'], [256, '2X QTY', '#fb923c'], [408, '4X QTY', '#ef4444']] as const) {
      g.fillStyle = '#1f2937'; g.fillRect(cx - 64, 106, 128, 122);
      g.strokeStyle = col; g.lineWidth = 5; g.strokeRect(cx - 64, 106, 128, 122);
      txt(g, lbl, cx, 167, 23, col);
    }
    txt(g, 'MARKET GALAT HAI, MAIN NAHI!', 256, 266, 20, '#fecaca');
  } else if (phase === 'solution') {
    g.fillStyle = '#ecfdf5'; g.fillRect(24, 18, 464, 284);
    g.strokeStyle = '#10b981'; g.lineWidth = 7; g.strokeRect(24, 18, 464, 284);
    g.fillStyle = '#059669'; g.fillRect(46, 32, 420, 48);
    txt(g, 'APNI DIARY KI SUNO!', 256, 56, 23, '#ffffff');
    for (const [yy, lbl] of [[122, 'ENTRY     [OK]'], [180, 'STOPLOSS  [OK]'], [238, 'TARGET    [OK]']] as const) {
      g.fillStyle = '#d1fae5'; g.fillRect(66, yy - 22, 380, 44);
      g.strokeStyle = '#059669'; g.lineWidth = 3; g.strokeRect(66, yy - 22, 380, 44);
      txt(g, lbl, 256, yy, 24, '#064e3b');
    }
  } else {
    g.fillStyle = '#064e3b'; g.fillRect(24, 20, 464, 280);
    g.strokeStyle = '#f59e0b'; g.lineWidth = 7; g.strokeRect(24, 20, 464, 280);
    g.fillStyle = '#f59e0b'; g.fillRect(54, 78, 404, 78);
    txt(g, 'FOLLOW: REVERSAL KING', 256, 117, 25, '#111827');
    g.fillStyle = '#ecfdf5'; g.fillRect(64, 186, 384, 58);
    txt(g, 'KAL: EGO KE 3 SIGNS!', 256, 215, 22, '#064e3b');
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
      // 5 COMPLETELY DIFFERENT ARENA BACKGROUNDS (NO wood planks, NO bookshelves!)
      wallObsidian: T({map: drawArenaWall('#0b1021', 'rgba(56,189,248,0.16)', '#ef4444')}),
      wallGold: T({map: drawArenaWall('#231805', 'rgba(250,204,21,0.22)', '#facc15')}),
      wallIce: T({map: drawArenaWall('#062035', 'rgba(56,189,248,0.24)', '#38bdf8')}),
      wallCrimson: T({map: drawArenaWall('#2b080d', 'rgba(239,68,68,0.24)', '#ef4444')}),
      wallMarble: T({map: drawArenaWall('#e6f5ee', 'rgba(16,185,129,0.25)', '#10b981')}),

      floorDark: T({map: drawTileFloor('#111827', '#1f2937', '#38bdf8')}),
      floorGold: T({map: drawTileFloor('#1c1507', '#422006', '#facc15')}),
      floorIce: T({map: drawTileFloor('#081e30', '#0c4a6e', '#38bdf8')}),
      floorCrimson: T({map: drawTileFloor('#1f0609', '#7f1d1d', '#ef4444')}),
      floorMarble: T({map: drawTileFloor('#f1f5f9', '#cbd5e1', '#10b981')}),

      ceilDark: new THREE.MeshBasicMaterial({map: drawCeil('#070b17', '#1e293b')}),
      ceilLight: new THREE.MeshBasicMaterial({map: drawCeil('#d1fae5', '#10b981')}),

      glowRed: A(drawPool(), '#991b1b'),
      glowGold: A(drawPool(), '#854d0e'),
      glowBlue: A(drawPool(), '#0369a1'),
      glowGreen: A(drawPool(), '#047857'),

      neonRed: new THREE.MeshBasicMaterial({color: '#ef4444'}),
      neonGold: new THREE.MeshBasicMaterial({color: '#facc15'}),
      neonBlue: new THREE.MeshBasicMaterial({color: '#38bdf8'}),
      neonGreen: new THREE.MeshBasicMaterial({color: '#10b981'}),
      pillarDark: T({color: '#111827'}),
      pillarLight: T({color: '#f8fafc'}),
      deskDark: T({color: '#1e293b'}),
      deskMarble: T({color: '#e2e8f0'}),
      frame: T({color: '#0f172a'}),
      leaf: T({color: '#10b981'}),
      pot: T({color: '#f8fafc'}),

      tickerTrap: new THREE.MeshBasicMaterial({map: drawTicker('BANK NIFTY  •  MIND GAME', '#111827', '#ef4444')}),
      tickerGold: new THREE.MeshBasicMaterial({map: drawTicker('ENEMY 1  •  LALACH (GREED)', '#422006', '#facc15')}),
      tickerIce: new THREE.MeshBasicMaterial({map: drawTicker('ENEMY 2  •  DARR (FEAR)', '#082f49', '#38bdf8')}),
      tickerRed: new THREE.MeshBasicMaterial({map: drawTicker('ENEMY 3  •  EGO (DANGER)', '#450a0a', '#ef4444')}),
      tickerZen: new THREE.MeshBasicMaterial({map: drawTicker('DISCIPLINE  •  REVERSAL KING', '#064e3b', '#86efac')}),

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

export const SetBefore: React.FC<P> = ({d, f}) => {
  const s = shotAt(f);
  const shot = s.name;
  const isZen = shot === 'solution' || shot === 'cta';

  const wall =
    shot === 'greed' ? d.wallGold :
    shot === 'fear' ? d.wallIce :
    shot === 'ego' ? d.wallCrimson :
    isZen ? d.wallMarble : d.wallObsidian;

  const floor =
    shot === 'greed' ? d.floorGold :
    shot === 'fear' ? d.floorIce :
    shot === 'ego' ? d.floorCrimson :
    isZen ? d.floorMarble : d.floorDark;

  const neon =
    shot === 'greed' ? d.neonGold :
    shot === 'fear' ? d.neonBlue :
    shot === 'ego' || shot === 'hook' ? d.neonRed :
    isZen ? d.neonGreen : d.neonBlue;

  const glow =
    shot === 'greed' ? d.glowGold :
    shot === 'fear' ? d.glowBlue :
    shot === 'ego' || shot === 'hook' ? d.glowRed :
    d.glowGreen;

  const ticker =
    shot === 'greed' ? d.tickerGold :
    shot === 'fear' ? d.tickerIce :
    shot === 'ego' ? d.tickerRed :
    isZen ? d.tickerZen : d.tickerTrap;

  const scr =
    shot === 'hook' ? d.scrHook :
    shot === 'twist' ? d.scrTwist :
    shot === 'greed' ? d.scrGreed :
    shot === 'fear' ? d.scrFear :
    shot === 'ego' ? d.scrEgo :
    shot === 'solution' ? d.scrSolution : d.scrCta;

  // Subtle animated quantity pulse bars during 'ego'!
  const egoPulse = shot === 'ego' ? 0.55 + 0.65 * ease(s.lf / 60) : 0;

  return (
    <group>
      {/* Enclosed Futuristic Arena Shell */}
      <B m={floor} p={[RX, -0.25, RZ + 2.5]} s={[14.0, 0.5, 16.5]} />
      <B m={isZen ? d.ceilLight : d.ceilDark} p={[RX, 4.75, RZ + 2.5]} s={[14.0, 0.1, 16.5]} />
      <B m={wall} p={[RX, 2.35, BZ]} s={[14.0, 4.7, 0.2]} />
      <B m={wall} p={[RX, 2.35, RZ + 10.2]} s={[14.0, 4.7, 0.2]} />
      <B m={wall} p={[RX - 6.65, 2.35, RZ + 2.5]} s={[0.2, 4.7, 16.0]} />
      <B m={wall} p={[RX + 6.65, 2.35, RZ + 2.5]} s={[0.2, 4.7, 16.0]} />

      {/* Tall Glowing Vertical Architectural Pillars (clear of hero screen!) */}
      {[-3.4, -2.55, 2.55, 3.4].map((px) => (
        <group key={px} position={[px, 2.35, BZ + 0.28]}>
          <B m={isZen ? d.pillarLight : d.pillarDark} p={[0, 0, 0]} s={[0.28, 4.7, 0.28]} />
          <mesh geometry={box} material={neon} position={[0, 0, 0.15]} scale={[0.08, 4.4, 0.04]} />
        </group>
      ))}

      {/* Overhead Glowing Ticker Banner */}
      <B m={d.frame} p={[0, 3.92, BZ + 0.22]} s={[4.4, 0.62, 0.1]} />
      <Q m={ticker} p={[0, 3.92, BZ + 0.28]} s={[4.2, 0.52]} />

      {/* Giant Hero Screen */}
      <B m={d.frame} p={[0, 2.38, BZ + 0.16]} s={[4.25, 2.42, 0.08]} />
      <Q m={scr} p={[0, 2.38, BZ + 0.21]} s={[4.05, 2.24]} />

      {/* Ego growing red side columns */}
      {shot === 'ego' && (
        <group>
          <mesh geometry={box} material={d.neonRed} position={[-2.25, 1.0 + egoPulse / 2, BZ + 0.3]} scale={[0.2, 1.0 + egoPulse, 0.15]} />
          <mesh geometry={box} material={d.neonRed} position={[2.25, 1.0 + egoPulse / 2, BZ + 0.3]} scale={[0.2, 1.0 + egoPulse, 0.15]} />
        </group>
      )}

      {/* Sleek Modern Glass-Style Console Desk */}
      <group position={[0, 0, RZ - 2.5]}>
        <B m={isZen ? d.deskMarble : d.deskDark} p={[0, 0.74, 0]} s={[2.9, 0.07, 0.78]} />
        <mesh geometry={box} material={neon} position={[0, 0.74, 0.4]} scale={[2.9, 0.04, 0.03]} />
        <B m={isZen ? d.pillarLight : d.pillarDark} p={[-1.28, 0.37, 0]} s={[0.14, 0.74, 0.68]} />
        <B m={isZen ? d.pillarLight : d.pillarDark} p={[1.28, 0.37, 0]} s={[0.14, 0.74, 0.68]} />
        <B m={d.frame} p={[0, 1.15, -0.14]} s={[1.34, 0.76, 0.05]} />
        <Q m={scr} p={[0, 1.15, -0.11]} s={[1.26, 0.68]} />
      </group>

      {/* Floor neon ring + atmospheric glow pool */}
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
