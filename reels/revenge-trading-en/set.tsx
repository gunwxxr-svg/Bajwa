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
    g.fillStyle = '#3b243e';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(20,10,25,0.34)';
    g.lineWidth = 2;
    for (let k = -512; k < 512; k += 64) {
      L(k, 0, k + 350, 350);
      L(k + 350, 0, k, 350);
    }
    g.fillStyle = '#241428';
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

function drawChart(phase: 'revenge' | 'double' | 'rule' | 'capital' | 'cta') {
  const [c, g] = cv(512, 320);
  g.fillStyle = '#0f172a';
  g.fillRect(0, 0, 512, 320);
  g.strokeStyle = 'rgba(148,163,184,0.16)';
  g.lineWidth = 1.5;
  for (let x = 32; x < 512; x += 48) {
    g.beginPath(); g.moveTo(x, 42); g.lineTo(x, 290); g.stroke();
  }
  for (let y = 60; y < 300; y += 44) {
    g.beginPath(); g.moveTo(20, y); g.lineTo(492, y); g.stroke();
  }

  const candle = (x: number, open: number, close: number, high: number, low: number, bull: boolean, w = 20) => {
    const col = bull ? '#22c55e' : '#ef4444';
    g.strokeStyle = col; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, high); g.lineTo(x, low); g.stroke();
    g.fillStyle = col;
    const top = Math.min(open, close);
    const h = Math.max(8, Math.abs(close - open));
    g.fillRect(x - w / 2, top, w, h);
    g.strokeStyle = '#0b101b'; g.lineWidth = 2;
    g.strokeRect(x - w / 2, top, w, h);
  };

  if (phase === 'revenge') {
    candle(64, 150, 128, 118, 158, true);
    candle(112, 128, 168, 122, 178, false);
    candle(160, 168, 212, 160, 224, false);
    candle(216, 212, 198, 190, 220, true);
    candle(272, 198, 248, 192, 260, false);
    candle(328, 248, 282, 240, 294, false);
    g.strokeStyle = '#ef4444'; g.lineWidth = 3; g.setLineDash([10, 6]);
    g.beginPath(); g.moveTo(24, 168); g.lineTo(488, 168); g.stroke();
    g.setLineDash([]);
    g.fillStyle = '#ef4444'; g.fillRect(26, 16, 300, 38);
    txt(g, 'REVENGE TRADE!', 176, 35, 22, '#ffffff');
    g.fillStyle = '#f59e0b'; g.fillRect(340, 250, 148, 42);
    txt(g, 'NO PLAN!', 414, 271, 20, '#111827');
  } else if (phase === 'double') {
    candle(64, 112, 150, 102, 162, false, 20);
    candle(124, 150, 196, 144, 208, false, 26);
    candle(196, 196, 248, 188, 264, false, 34);
    candle(278, 248, 292, 240, 302, false, 40);
    g.fillStyle = '#dc2626'; g.fillRect(26, 16, 310, 40);
    txt(g, '2X QTY -> BIG LOSS!', 181, 36, 22, '#ffffff');
    g.fillStyle = '#1f2937'; g.fillRect(302, 104, 186, 116);
    g.strokeStyle = '#ef4444'; g.lineWidth = 4; g.strokeRect(302, 104, 186, 116);
    txt(g, 'ACCOUNT', 395, 138, 22, '#fca5a5');
    txt(g, '-80%', 395, 182, 34, '#ef4444');
  } else if (phase === 'rule') {
    g.fillStyle = '#f59e0b'; g.fillRect(26, 18, 460, 46);
    txt(g, 'RULE: 2 STOPLOSS = STOP', 256, 41, 24, '#111827');
    for (const [cx, label] of [[156, 'SL #1'], [356, 'SL #2']] as const) {
      g.fillStyle = '#7f1d1d'; g.fillRect(cx - 72, 92, 144, 118);
      g.strokeStyle = '#ef4444'; g.lineWidth = 5; g.strokeRect(cx - 72, 92, 144, 118);
      txt(g, 'X', cx, 136, 52, '#ef4444');
      txt(g, label, cx, 184, 22, '#fecaca');
    }
    g.fillStyle = '#22c55e'; g.fillRect(96, 236, 320, 50);
    txt(g, 'SCREEN OFF TODAY!', 256, 261, 24, '#0b101b');
  } else if (phase === 'capital') {
    candle(64, 250, 226, 218, 260, true);
    candle(116, 226, 238, 218, 248, false);
    candle(168, 238, 202, 194, 244, true);
    candle(220, 202, 174, 164, 210, true);
    candle(272, 174, 142, 132, 182, true);
    candle(324, 142, 110, 102, 150, true);
    candle(376, 110, 82, 72, 120, true);
    candle(428, 82, 64, 54, 92, true);
    g.fillStyle = '#22c55e'; g.fillRect(26, 16, 290, 40);
    txt(g, 'PROTECT CAPITAL', 171, 36, 22, '#0b101b');
    g.fillStyle = '#f59e0b'; g.fillRect(246, 252, 240, 42);
    txt(g, 'TRADE TOMORROW', 366, 273, 20, '#111827');
  } else {
    g.fillStyle = '#1e293b'; g.fillRect(26, 26, 460, 268);
    g.strokeStyle = '#f59e0b'; g.lineWidth = 6; g.strokeRect(26, 26, 460, 268);
    g.fillStyle = '#22c55e'; g.fillRect(76, 76, 360, 62);
    txt(g, 'COMMENT: TRUTH', 256, 107, 26, '#0b101b');
    g.fillStyle = '#f59e0b'; g.fillRect(76, 174, 360, 68);
    txt(g, 'REVERSAL KING', 256, 208, 30, '#111827');
    txt(g, 'FOLLOW FOR DAILY TRUTH', 256, 268, 18, '#e2e8f0');
  }

  g.strokeStyle = '#334155'; g.lineWidth = 8;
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
  txt(g, 'REVERSAL KING', 256, 48, 34, '#f8fafc');
  txt(g, 'STOP REVENGE TRADING', 256, 94, 20, '#ef4444');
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
      clock: T({map: drawClock()}),
      posterL: T({map: drawPoster('2 SL RULE', 'STOP DAY', '#f6e7c8', '#dc2626')}),
      posterR: T({map: drawPoster('REVERSAL', 'KING', '#1e293b', '#f59e0b')}),
      chartRevenge: new THREE.MeshBasicMaterial({map: drawChart('revenge')}),
      chartDouble: new THREE.MeshBasicMaterial({map: drawChart('double')}),
      chartRule: new THREE.MeshBasicMaterial({map: drawChart('rule')}),
      chartCapital: new THREE.MeshBasicMaterial({map: drawChart('capital')}),
      chartCta: new THREE.MeshBasicMaterial({map: drawChart('cta')}),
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
  const isOutdoor = shot === 'hook';
  const isPanic = shot === 'revenge' || shot === 'double';
  const isStudy = shot === 'rule' || shot === 'capital' || shot === 'cta';
  const panicChart = shot === 'double' ? d.chartDouble : d.chartRevenge;
  const studyChart = shot === 'rule' ? d.chartRule : shot === 'capital' ? d.chartCapital : d.chartCta;

  return (
    <group>
      {/* SCENE 1: 3D Downtown Financial Street + Stock Exchange Plaza */}
      <group visible={isOutdoor}>
        <Town tod={tod} />
        <StreetClock hours={st.clock} />
        {st.cars.map((c, i) => (
          <Car key={i} c={c} />
        ))}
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
          <Q m={d.chartDouble} p={[0, 6.4, 3.03]} s={[2.4, 1.5]} />
        </group>
      </group>

      {/* SCENE 2: Night Panic Revenge-Trading Apartment (z = -50) */}
      <group visible={isPanic}>
        <RoomShell d={d} wall={d.wallFlat} />
        <group position={[-2.9, 2.3, BZ + 0.14]}>
          <B m={d.walnut} p={[0, 0, 0]} s={[1.7, 1.45, 0.06]} />
          <Q m={d.viewNight} p={[0, 0, 0.04]} s={[1.55, 1.3]} />
        </group>
        <B m={d.frame} p={[0.3, 2.4, BZ + 0.14]} s={[3.6, 2.15, 0.08]} />
        <Q m={panicChart} p={[0.3, 2.4, BZ + 0.19]} s={[3.4, 1.98]} />
        <group position={[0, 0, RZ - 2.5]}>
          <B m={d.walnut} p={[0, 0.74, 0]} s={[2.6, 0.06, 0.78]} />
          <B m={d.dark} p={[-1.15, 0.37, 0]} s={[0.14, 0.74, 0.7]} />
          <B m={d.dark} p={[1.15, 0.37, 0]} s={[0.14, 0.74, 0.7]} />
          <B m={d.frame} p={[0, 1.15, -0.14]} s={[1.15, 0.7, 0.05]} />
          <Q m={panicChart} p={[0, 1.15, -0.11]} s={[1.08, 0.63]} />
          <B m={d.dark} p={[0, 0.8, -0.14]} s={[0.08, 0.14, 0.06]} />
          <C m={d.brass} p={[-0.9, 0.8, -0.1]} s={[0.09, 0.04, 0.09]} />
          <C m={d.brass} p={[-0.9, 1.0, -0.1]} s={[0.02, 0.38, 0.02]} />
          <C m={d.greenShade} p={[-0.9, 1.18, -0.05]} s={[0.13, 0.08, 0.13]} />
          <C m={d.mug} p={[0.85, 0.83, 0.15]} s={[0.05, 0.12, 0.05]} />
          <C m={d.coffee} p={[0.85, 0.89, 0.15]} s={[0.044, 0.01, 0.044]} />
        </group>
        <Patch mat={d.lampPool} p={[-0.6, 0.775, RZ - 2.45]} s={[1.2, 0.7]} />
        <Patch mat={d.lampPool} p={[0.0, 0.01, RZ - 0.5]} s={[2.8, 1.9]} />
        <mesh geometry={new THREE.CircleGeometry(1, 36)} material={d.rugRim} position={[0, 0.004, RZ - 0.1]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.6, 1.1, 1]} />
        <mesh geometry={new THREE.CircleGeometry(1, 36)} material={d.rugRed} position={[0, 0.006, RZ - 0.1]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.46, 0.96, 1]} />
        {[[-1.3, -49.5], [1.2, -49.4], [-0.85, -48.9], [0.95, -51.1]].map(([px, pz], idx) => (
          <mesh key={idx} geometry={ico} material={d.paper} position={[px, 0.06, pz]} scale={[0.07, 0.065, 0.07]} castShadow />
        ))}
        <Bookcase d={d} p={[4.0, 0, BZ + 0.3]} k={3} />
      </group>

      {/* SCENE 3: Sunlit Emerald & Oak Discipline Command Study (z = -50) */}
      <group visible={isStudy}>
        <RoomShell d={d} wall={d.wallStudy} />
        <B m={d.frame} p={[0, 2.35, BZ + 0.14]} s={[3.8, 2.2, 0.08]} />
        <Q m={studyChart} p={[0, 2.35, BZ + 0.19]} s={[3.6, 2.04]} />
        <B m={d.frame} p={[-2.6, 2.2, BZ + 0.14]} s={[0.88, 1.12, 0.05]} />
        <Q m={d.posterL} p={[-2.6, 2.2, BZ + 0.17]} s={[0.78, 1.02]} />
        <B m={d.frame} p={[2.6, 2.2, BZ + 0.14]} s={[0.88, 1.12, 0.05]} />
        <Q m={d.posterR} p={[2.6, 2.2, BZ + 0.17]} s={[0.78, 1.02]} />
        <group position={[2.6, 3.15, BZ + 0.15]}>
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
          {[-0.85, 0, 0.85].map((mx, idx) => (
            <group key={mx} position={[mx, 0.78, -0.14]} rotation={[0, mx * -0.18, 0]}>
              <B m={d.frame} p={[0, 0.31, 0]} s={[0.74, 0.46, 0.04]} />
              <Q m={studyChart} p={[0, 0.31, 0.025]} s={[0.68, 0.4]} />
              <B m={d.dark} p={[0, 0.07, -0.02]} s={[0.06, 0.14, 0.04]} />
              <B m={idx === 1 ? d.gold : d.green} p={[0, 0.08, 0.22]} s={[0.34, 0.018, 0.12]} />
            </group>
          ))}
        </group>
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
