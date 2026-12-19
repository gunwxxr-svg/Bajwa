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

function drawSurface(kind: 'quant' | 'dojo' | 'slate' | 'bamboo', rx: number, ry: number) {
  const [c, g] = cv(512, 512);
  const r = rnd(kind === 'quant' ? 51 : kind === 'dojo' ? 53 : 59);
  if (kind === 'quant') {
    g.fillStyle = '#152536';
    g.fillRect(0, 0, 512, 340);
    g.strokeStyle = 'rgba(34,211,238,0.14)';
    g.lineWidth = 2;
    for (let x = 0; x < 512; x += 64) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 340);
      g.stroke();
    }
    g.fillStyle = '#0e1824';
    g.fillRect(0, 340, 512, 172);
    g.fillStyle = '#22d3ee';
    g.fillRect(0, 336, 512, 6);
  } else if (kind === 'dojo') {
    g.fillStyle = '#d9c69e';
    g.fillRect(0, 0, 512, 336);
    g.fillStyle = 'rgba(130,90,40,0.12)';
    for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 6, 336);
    g.fillStyle = '#5c3c24';
    g.fillRect(0, 336, 512, 176);
    g.fillStyle = '#d6ac3c';
    g.fillRect(0, 328, 512, 10);
    g.strokeStyle = INKC;
    g.lineWidth = 4;
    for (const x of [24, 276]) g.strokeRect(x, 358, 212, 134);
  } else if (kind === 'slate') {
    g.fillStyle = '#1b2434';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 128) {
      for (let x = 0; x < 512; x += 128) {
        g.fillStyle = ((x / 128 + y / 128) % 2) === 0 ? '#202b3d' : '#18202f';
        g.fillRect(x, y, 128, 128);
        g.strokeStyle = '#0e141f';
        g.lineWidth = 3;
        g.strokeRect(x, y, 128, 128);
      }
    }
  } else {
    g.fillStyle = '#b48a4e';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      g.fillStyle = ['#b48a4e', '#a98045', '#be9458', '#ad8449'][(y / 64) % 4];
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
  g.fillStyle = dark ? '#131d2c' : '#cbb894';
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = dark ? '#0b111b' : '#5e3c24';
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

function drawTerminalSign() {
  const [c, g] = cv(512, 128);
  g.fillStyle = '#141a29';
  g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#ef4444';
  g.lineWidth = 8;
  g.strokeRect(6, 6, 500, 116);
  txt(g, 'BANK NIFTY LIVE', 256, 48, 32, '#f8fafc');
  txt(g, '90% TRADERS LOSE HERE', 256, 94, 20, '#ef4444');
  return tx(c);
}

function drawChart(mode: 'red' | 'fib' | 'rules' | 'cta') {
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
  if (mode === 'red') {
    g.fillStyle = '#ef4444';
    g.fillRect(28, 12, 260, 32);
    txt(g, 'BANK NIFTY • RED TRAP', 158, 28, 17, '#ffffff');
    // Green candle bait followed by sharp red crash candles
    const cs = [
      {x: 64, t: 160, h: 65, bull: true},
      {x: 124, t: 110, h: 75, bull: true},
      {x: 184, t: 125, h: 70, bull: false},
      {x: 244, t: 170, h: 80, bull: false},
      {x: 304, t: 205, h: 70, bull: false},
      {x: 364, t: 230, h: 60, bull: false},
      {x: 424, t: 248, h: 48, bull: false},
    ];
    for (const q of cs) {
      g.fillStyle = q.bull ? '#22c55e' : '#ef4444';
      g.fillRect(q.x, q.t, 32, q.h);
    }
  } else if (mode === 'fib') {
    g.fillStyle = '#22d3ee';
    g.fillRect(28, 12, 284, 32);
    txt(g, 'SUPPORT + FIB 0.618', 170, 28, 17, '#0f172a');
    // Resistance top line
    g.strokeStyle = '#ef4444';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(28, 76);
    g.lineTo(484, 76);
    g.stroke();
    txt(g, 'RESISTANCE', 100, 64, 14, '#ef4444');
    // Fibonacci 0.618 golden line
    g.strokeStyle = '#f59e0b';
    g.setLineDash([8, 6]);
    g.beginPath();
    g.moveTo(28, 198);
    g.lineTo(484, 198);
    g.stroke();
    g.setLineDash([]);
    txt(g, 'FIB 0.618', 415, 184, 15, '#f59e0b');
    // Support line
    g.strokeStyle = '#22c55e';
    g.beginPath();
    g.moveTo(28, 224);
    g.lineTo(484, 224);
    g.stroke();
    txt(g, 'STRONG SUPPORT', 120, 244, 14, '#22c55e');
    // Bounce candles
    const cs = [
      {x: 68, t: 105, h: 65, bull: false},
      {x: 132, t: 155, h: 68, bull: false},
      {x: 196, t: 175, h: 52, bull: true},
      {x: 260, t: 135, h: 65, bull: true},
      {x: 324, t: 92, h: 68, bull: true},
    ];
    for (const q of cs) {
      g.fillStyle = q.bull ? '#22c55e' : '#ef4444';
      g.fillRect(q.x, q.t, 32, q.h);
    }
  } else if (mode === 'rules') {
    g.fillStyle = '#f59e0b';
    g.fillRect(28, 12, 245, 32);
    txt(g, '3 GOLDEN RULES', 150, 28, 18, '#0f172a');
    const rows = [
      ['1. NEVER NO STOPLOSS', '#ef4444', 82],
      ['2. WAIT CONFIRMATION', '#38bdf8', 154],
      ['3. ONLY 1-2% RISK', '#22c55e', 226],
    ] as const;
    for (const [label, col, y] of rows) {
      g.fillStyle = '#1e293b';
      g.fillRect(36, y, 440, 52);
      g.strokeStyle = col;
      g.lineWidth = 3;
      g.strokeRect(36, y, 440, 52);
      txt(g, label, 256, y + 26, 20, '#f8fafc');
    }
  } else {
    g.fillStyle = '#22c55e';
    g.fillRect(28, 12, 250, 32);
    txt(g, 'REVERSAL KING', 153, 28, 19, '#0b101b');
    g.fillStyle = '#1e293b';
    g.fillRect(36, 74, 440, 128);
    g.strokeStyle = '#f59e0b';
    g.lineWidth = 4;
    g.strokeRect(36, 74, 440, 128);
    txt(g, 'BANK NIFTY LEVELS', 256, 118, 21, '#f8fafc');
    txt(g, 'FOLLOW FOR DAILY SETUPS', 256, 160, 19, '#f59e0b');
    g.fillStyle = '#22c55e';
    g.fillRect(126, 224, 260, 46);
    txt(g, 'FOLLOW NOW!', 256, 247, 20, '#0b101b');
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
      brick: T({map: drawBrick('#64352c', '#d8c9a8')}),
      stone: T({color: '#e0d6bf'}),
      termSign: new THREE.MeshBasicMaterial({map: drawTerminalSign()}),
      wallQuant: T({map: drawSurface('quant', 6, 1)}),
      wallDojo: T({map: drawSurface('dojo', 6, 1)}),
      floorSlate: T({map: drawSurface('slate', 6, 8)}),
      floorBamboo: T({map: drawSurface('bamboo', 6, 8)}),
      ceilDark: new THREE.MeshBasicMaterial({map: drawCeiling(true)}),
      ceilWarm: new THREE.MeshBasicMaterial({map: drawCeiling(false)}),
      sun: A(drawPatch('window'), '#fff1d6'),
      cyanPool: A(drawPatch('pool'), '#22d3ee'),
      viewDay: T({map: drawDayWindow()}),
      oak: T({map: drawWood('#a8743e', {planks: 2, seed: 7})}),
      walnut: T({map: drawWood('#5e3a22', {planks: 3, seed: 8})}),
      dark: T({color: '#141a29'}),
      frame: T({color: '#0e1420'}),
      metal: G({color: '#94a3b8'}),
      brass: G({color: '#e0b23c'}),
      cyan: T({color: '#22d3ee'}),
      green: T({color: '#22c55e'}),
      red: G({color: '#ef4444'}),
      leaf: T({color: '#3f8a4b'}),
      pot: T({color: '#b86834'}),
      rugTeal: T({color: '#163544'}),
      rugGold: T({color: '#6b3228'}),
      clock: T({map: drawClock()}),
      posterL: T({map: drawPoster('FIBONACCI', '0.618', '#1e293b', '#f59e0b')}),
      posterR: T({map: drawPoster('1-2% RISK', 'STOPLOSS', '#f6e7c8', '#1e293b')}),
      scrRed: new THREE.MeshBasicMaterial({map: drawChart('red')}),
      scrFib: new THREE.MeshBasicMaterial({map: drawChart('fib')}),
      scrRules: new THREE.MeshBasicMaterial({map: drawChart('rules')}),
      scrCta: new THREE.MeshBasicMaterial({map: drawChart('cta')}),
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
  const isOutdoor = shot === 'hook' || shot === 'problem';
  const isLab = shot === 'solution';
  const isDojo = shot === 'rules' || shot === 'cta';
  const dojoScr = shot === 'cta' ? d.scrCta : d.scrRules;

  return (
    <group>
      {/* SCENE 1: Bank Nifty Red-Candle Terminal Plaza */}
      <group visible={isOutdoor}>
        <Town tod={tod} />
        <StreetClock hours={st.clock} />
        {st.cars.map((c, i) => (
          <Car key={i} c={c} />
        ))}
        <group position={[0, 0, 1.1]}>
          <B m={d.brick} p={[0, 4.5, 0]} s={[8.2, 9.0, 6.0]} />
          <B m={d.stone} p={[0, 9.2, 0]} s={[8.5, 0.45, 6.3]} />
          {[-3.4, -1.6, 1.6, 3.4].map((cx) => (
            <B key={cx} m={d.stone} p={[cx, 2.3, 3.06]} s={[0.55, 4.6, 0.22]} />
          ))}
          <B m={d.frame} p={[0, 1.35, 3.05]} s={[2.1, 2.7, 0.1]} />
          <B m={d.brass} p={[0, 2.75, 3.1]} s={[2.25, 0.12, 0.14]} />
          <B m={d.frame} p={[0, 3.9, 3.1]} s={[5.4, 1.35, 0.16]} />
          <Q m={d.termSign} p={[0, 3.9, 3.19]} s={[5.2, 1.2]} />
          <Q m={d.scrRed} p={[0, 6.2, 3.04]} s={[3.2, 1.85]} />
        </group>
      </group>

      {/* SCENE 2: Quant Price-Action Lab (Support, Resistance, Fibonacci 0.618) */}
      <group visible={isLab}>
        <RoomShell wall={d.wallQuant} floor={d.floorSlate} ceil={d.ceilDark} />
        <B m={d.frame} p={[0, 2.35, BZ + 0.14]} s={[3.8, 2.2, 0.08]} />
        <Q m={d.scrFib} p={[0, 2.35, BZ + 0.19]} s={[3.6, 2.04]} />
        <B m={d.frame} p={[-2.6, 2.2, BZ + 0.14]} s={[0.88, 1.12, 0.05]} />
        <Q m={d.posterL} p={[-2.6, 2.2, BZ + 0.17]} s={[0.78, 1.02]} />
        <B m={d.frame} p={[2.6, 2.2, BZ + 0.14]} s={[0.88, 1.12, 0.05]} />
        <Q m={d.posterR} p={[2.6, 2.2, BZ + 0.17]} s={[0.78, 1.02]} />
        <group position={[0, 0, RZ - 2.5]}>
          <B m={d.metal} p={[0, 0.75, 0]} s={[2.8, 0.06, 0.78]} />
          <B m={d.dark} p={[-1.2, 0.37, 0]} s={[0.14, 0.74, 0.7]} />
          <B m={d.dark} p={[1.2, 0.37, 0]} s={[0.14, 0.74, 0.7]} />
          {[-0.85, 0, 0.85].map((mx) => (
            <group key={mx} position={[mx, 0.78, -0.14]}>
              <B m={d.frame} p={[0, 0.31, 0]} s={[0.74, 0.46, 0.04]} />
              <Q m={d.scrFib} p={[0, 0.31, 0.025]} s={[0.68, 0.4]} />
            </group>
          ))}
        </group>
        <Patch mat={d.cyanPool} p={[0, 0.01, RZ - 0.1]} s={[3.2, 2.0]} />
        <B m={d.rugTeal} p={[0, 0.004, RZ - 0.1]} s={[3.8, 0.005, 2.0]} />
        <B m={d.dark} p={[-4.0, 1.1, BZ + 0.35]} s={[0.9, 2.2, 0.6]} />
        <B m={d.cyan} p={[-4.0, 1.65, BZ + 0.66]} s={[0.7, 0.05, 0.02]} />
        <B m={d.dark} p={[4.0, 1.1, BZ + 0.35]} s={[0.9, 2.2, 0.6]} />
        <B m={d.green} p={[4.0, 1.65, BZ + 0.66]} s={[0.7, 0.05, 0.02]} />
      </group>

      {/* SCENE 3: Bamboo & Cedar Discipline Dojo (z = -50) */}
      <group visible={isDojo}>
        <RoomShell wall={d.wallDojo} floor={d.floorBamboo} ceil={d.ceilWarm} />
        <B m={d.frame} p={[0, 2.35, BZ + 0.14]} s={[3.8, 2.2, 0.08]} />
        <Q m={dojoScr} p={[0, 2.35, BZ + 0.19]} s={[3.6, 2.04]} />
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
          <B m={d.walnut} p={[0, 0.75, 0]} s={[2.8, 0.06, 0.78]} />
          <B m={d.dark} p={[-1.25, 0.37, 0]} s={[0.16, 0.74, 0.7]} />
          <B m={d.dark} p={[1.25, 0.37, 0]} s={[0.16, 0.74, 0.7]} />
          {[-0.85, 0, 0.85].map((mx) => (
            <group key={mx} position={[mx, 0.78, -0.14]}>
              <B m={d.frame} p={[0, 0.31, 0]} s={[0.74, 0.46, 0.04]} />
              <Q m={dojoScr} p={[0, 0.31, 0.025]} s={[0.68, 0.4]} />
            </group>
          ))}
        </group>
        <group position={[2.3, 0, RZ - 2.2]}>
          <C m={d.pot} p={[0, 0.2, 0]} s={[0.18, 0.4, 0.18]} />
          <C m={d.leaf} g={ico} p={[0, 0.58, 0]} s={[0.28, 0.32, 0.28]} />
        </group>
        <B m={d.rugGold} p={[0, 0.004, RZ - 0.1]} s={[3.8, 0.004, 2.0]} />
      </group>
    </group>
  );
};

export const SetAfter: React.FC<P> = () => null;
