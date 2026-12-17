import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {drawClock} from '../../engine/look/draw';
import {shotAt, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};

const INKC = '#241726';
const FONT = '"Archivo Black", Impact, sans-serif';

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

function drawFloor() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#8b5c34';
  g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    g.fillStyle = ['#8b5c34', '#7f522d', '#94643c', '#855830'][(y / 64) % 4];
    g.fillRect(0, y, 512, 64);
    g.strokeStyle = 'rgba(40,22,12,0.3)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(512, y);
    g.stroke();
    const sx = ((y / 64) % 2) * 256 + 120;
    g.beginPath();
    g.moveTo(sx, y);
    g.lineTo(sx, y + 64);
    g.stroke();
  }
  return tx(c, 18, 18);
}

function drawWall() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#33425c';
  g.fillRect(0, 0, 512, 340);
  g.fillStyle = 'rgba(255,255,255,0.05)';
  for (let x = 0; x < 512; x += 32) g.fillRect(x, 0, 4, 340);
  g.fillStyle = '#222b3d';
  g.fillRect(0, 340, 512, 172);
  g.fillStyle = '#5e3a22';
  g.fillRect(0, 332, 512, 12);
  g.strokeStyle = INKC;
  g.lineWidth = 4;
  for (const x of [24, 276]) g.strokeRect(x, 360, 212, 132);
  return tx(c, 8, 1);
}

function drawChart(phase: 'breakout' | 'trap' | 'wait' | 'confirm') {
  const [c, g] = cv(512, 320);
  g.fillStyle = '#111827';
  g.fillRect(0, 0, 512, 320);
  g.strokeStyle = 'rgba(148,163,184,0.16)';
  g.lineWidth = 1.5;
  for (let x = 32; x < 512; x += 48) {
    g.beginPath();
    g.moveTo(x, 40);
    g.lineTo(x, 290);
    g.stroke();
  }
  for (let y = 60; y < 300; y += 44) {
    g.beginPath();
    g.moveTo(20, y);
    g.lineTo(492, y);
    g.stroke();
  }

  // Key resistance/support horizontal level
  g.strokeStyle = '#f59e0b';
  g.lineWidth = 3;
  g.setLineDash([10, 6]);
  g.beginPath();
  g.moveTo(24, 150);
  g.lineTo(488, 150);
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

  // Base candles leading up to key level
  candle(54, 240, 215, 205, 250, true);
  candle(94, 215, 190, 180, 222, true);
  candle(134, 190, 205, 184, 215, false);
  candle(174, 205, 175, 168, 210, true);
  candle(214, 175, 162, 154, 184, true);

  if (phase === 'breakout') {
    candle(254, 162, 120, 108, 168, true);
    candle(294, 120, 92, 82, 130, true);
    g.fillStyle = '#f59e0b';
    g.fillRect(28, 12, 230, 32);
    txt(g, 'FAKE BREAKOUT?', 143, 28, 20, '#111827');
  } else if (phase === 'trap') {
    candle(254, 162, 118, 106, 168, true);
    candle(294, 118, 195, 92, 204, false);
    candle(334, 195, 248, 188, 260, false);
    candle(374, 248, 278, 238, 290, false);
    g.fillStyle = '#ef4444';
    g.fillRect(28, 12, 220, 32);
    txt(g, 'TRAP! REVERSAL!', 138, 28, 20, '#ffffff');
  } else if (phase === 'wait') {
    candle(254, 162, 196, 156, 206, false);
    candle(294, 196, 176, 168, 204, true);
    candle(334, 176, 156, 148, 184, true);
    g.fillStyle = 'rgba(245,158,11,0.22)';
    g.fillRect(24, 138, 464, 26);
    g.fillStyle = '#f59e0b';
    g.fillRect(28, 12, 230, 32);
    txt(g, 'WAIT FOR LEVEL', 143, 28, 20, '#111827');
  } else {
    candle(254, 162, 194, 156, 202, false);
    candle(294, 194, 152, 146, 198, true);
    candle(334, 152, 114, 104, 158, true);
    candle(374, 114, 78, 66, 122, true);
    candle(414, 78, 62, 52, 86, true);
    g.fillStyle = '#22c55e';
    g.fillRect(28, 12, 240, 32);
    txt(g, 'CONFIRMED ENTRY!', 148, 28, 20, '#0b101b');
    g.fillStyle = '#f59e0b';
    g.fillRect(298, 256, 192, 34);
    txt(g, 'REVERSAL KING', 394, 273, 19, '#111827');
  }

  g.strokeStyle = '#334155';
  g.lineWidth = 8;
  g.strokeRect(0, 0, 512, 320);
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
  txt(g, title, 128, 55, 22, bg);
  txt(g, sub, 128, 180, 22, fg);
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

const B: React.FC<{m: THREE.Material; p: V3; s: V3; r?: V3}> = ({m, p, s, r}) => (
  <mesh geometry={box} material={m} position={p} scale={s} rotation={r} castShadow receiveShadow />
);
const C: React.FC<{m: THREE.Material; p: V3; s: V3; r?: V3; g?: THREE.BufferGeometry}> = ({m, p, s, r, g = cyl}) => (
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow receiveShadow />
);
const Q: React.FC<{m: THREE.Material; p: V3; s: [number, number]; r?: V3}> = ({m, p, s, r}) => (
  <mesh geometry={plane} material={m} position={p} scale={[s[0], s[1], 1]} rotation={r} />
);

export const useSetData = () =>
  useMemo(() => {
    const T = (o: THREE.MeshToonMaterialParameters) => lookToon(o);
    return {
      floor: T({map: drawFloor()}),
      wall: T({map: drawWall()}),
      ceiling: T({color: '#2b3242'}),
      rug: T({map: drawRug()}),
      oak: T({color: '#7a4f2d'}),
      dark: T({color: '#1e2430'}),
      frame: T({color: '#161b26'}),
      metal: T({color: '#94a3b8'}),
      green: T({color: '#22c55e'}),
      red: T({color: '#ef4444'}),
      gold: T({color: '#f59e0b'}),
      leaf: T({color: '#3f8a4b'}),
      pot: T({color: '#b86834'}),
      clock: T({map: drawClock()}),
      posterL: T({map: drawPoster('PATIENCE', 'STRATEGY', '#f6e7c8', '#1e293b')}),
      posterR: T({map: drawPoster('REVERSAL', 'KING', '#1e293b', '#f59e0b')}),
      chartBreakout: new THREE.MeshBasicMaterial({map: drawChart('breakout')}),
      chartTrap: new THREE.MeshBasicMaterial({map: drawChart('trap')}),
      chartWait: new THREE.MeshBasicMaterial({map: drawChart('wait')}),
      chartConfirm: new THREE.MeshBasicMaterial({map: drawChart('confirm')}),
    };
  }, []);

type Mats = ReturnType<typeof useSetData>;
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({d, f, st}) => {
  const shot = shotAt(f).name;
  const chartMat =
    shot === 'trap'
      ? d.chartTrap
      : shot === 'smart'
      ? d.chartWait
      : shot === 'confirm' || shot === 'king'
      ? d.chartConfirm
      : d.chartBreakout;

  return (
    <group>
      {/* Room shell */}
      <Q m={d.floor} p={[0, 0, 15]} s={[64, 66]} r={[-Math.PI / 2, 0, 0]} />
      <Q m={d.ceiling} p={[0, 8.8, 15]} s={[64, 66]} r={[Math.PI / 2, 0, 0]} />
      <B m={d.wall} p={[0, 4.4, -4.1]} s={[28, 8.8, 0.2]} />
      <B m={d.wall} p={[0, 4.4, 48.0]} s={[64, 8.8, 0.2]} />
      <B m={d.wall} p={[-14.0, 4.4, 22]} s={[0.2, 8.8, 54]} />
      <B m={d.wall} p={[14.0, 4.4, 22]} s={[0.2, 8.8, 54]} />

      {/* Floor carpet under traders */}
      <Q m={d.rug} p={[0, 0.004, 0.1]} s={[3.6, 1.8]} r={[-Math.PI / 2, 0, 0]} />

      {/* Giant Candlestick Wall Display */}
      <B m={d.frame} p={[0, 2.25, -3.96]} s={[3.8, 2.2, 0.08]} />
      <Q m={chartMat} p={[0, 2.25, -3.91]} s={[3.6, 2.04]} />

      {/* Left & Right Wall Dressing (well clear of giant chart) */}
      <B m={d.frame} p={[-2.9, 2.1, -3.96]} s={[0.9, 1.15, 0.05]} />
      <Q m={d.posterL} p={[-2.9, 2.1, -3.92]} s={[0.8, 1.05]} />
      <B m={d.frame} p={[2.9, 2.1, -3.96]} s={[0.9, 1.15, 0.05]} />
      <Q m={d.posterR} p={[2.9, 2.1, -3.92]} s={[0.8, 1.05]} />
      <group position={[2.9, 3.05, -3.95]}>
        <C m={d.frame} p={[0, 0, 0]} s={[0.26, 0.05, 0.26]} r={[Math.PI / 2, 0, 0]} />
        <Q m={d.clock} p={[0, 0, 0.03]} s={[0.46, 0.46]} />
      </group>

      {/* Trading Desk + 3 Candlestick Monitors */}
      <group position={[0, 0, -2.15]}>
        <B m={d.oak} p={[0, 0.75, 0]} s={[3.0, 0.06, 0.78]} />
        <B m={d.dark} p={[-1.35, 0.37, 0]} s={[0.14, 0.74, 0.7]} />
        <B m={d.dark} p={[1.35, 0.37, 0]} s={[0.14, 0.74, 0.7]} />
        {[-0.9, 0, 0.9].map((mx, idx) => (
          <group key={mx} position={[mx, 0.78, -0.15]} rotation={[0, mx * -0.18, 0]}>
            <B m={d.frame} p={[0, 0.32, 0]} s={[0.78, 0.48, 0.04]} />
            <Q m={chartMat} p={[0, 0.32, 0.025]} s={[0.72, 0.42]} />
            <B m={d.dark} p={[0, 0.07, -0.02]} s={[0.06, 0.14, 0.04]} />
            <B m={d.dark} p={[0, 0.01, 0.02]} s={[0.28, 0.02, 0.18]} />
            <B m={idx === 1 ? d.gold : d.green} p={[0, 0.08, 0.24]} s={[0.38, 0.018, 0.12]} />
          </group>
        ))}
      </group>

      {/* Left Server Rack & Right Plant Cabinet */}
      <group position={[-3.95, 0, -3.65]}>
        <B m={d.dark} p={[0, 1.05, 0]} s={[0.85, 2.1, 0.6]} />
        <B m={d.metal} p={[0, 1.5, 0.31]} s={[0.72, 0.12, 0.02]} />
        <B m={d.green} p={[-0.22, 1.75, 0.31]} s={[0.08, 0.04, 0.02]} />
        <B m={d.red} p={[-0.08, 1.75, 0.31]} s={[0.08, 0.04, 0.02]} />
      </group>
      <group position={[3.95, 0, -3.65]}>
        <B m={d.oak} p={[0, 0.55, 0]} s={[0.8, 1.1, 0.55]} />
        <C m={d.pot} p={[0, 1.24, 0]} s={[0.18, 0.28, 0.18]} />
        <C m={d.leaf} g={ico} p={[0, 1.56, 0]} s={[0.28, 0.32, 0.28]} />
      </group>
    </group>
  );
};

export const SetAfter: React.FC<P> = () => null;
