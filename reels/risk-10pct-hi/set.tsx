import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {drawClock, drawWood} from '../../engine/look/draw';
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

function drawSurface(kind: 'vault' | 'boardroom' | 'steel' | 'walnutFloor', rx: number, ry: number) {
  const [c, g] = cv(512, 512);
  const r = rnd(kind === 'vault' ? 73 : kind === 'boardroom' ? 79 : 83);
  if (kind === 'vault') {
    g.fillStyle = '#19323c';
    g.fillRect(0, 0, 512, 340);
    g.strokeStyle = 'rgba(34,211,238,0.16)';
    g.lineWidth = 2;
    for (let x = 0; x < 512; x += 64) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 340);
      g.stroke();
    }
    g.fillStyle = '#112229';
    g.fillRect(0, 340, 512, 172);
    g.fillStyle = '#22c55e';
    g.fillRect(0, 336, 512, 6);
  } else if (kind === 'boardroom') {
    g.fillStyle = '#73533a';
    g.fillRect(0, 0, 512, 336);
    g.fillStyle = 'rgba(255,230,190,0.12)';
    for (let x = 0; x < 512; x += 48) g.fillRect(x, 0, 6, 336);
    g.fillStyle = '#3d281a';
    g.fillRect(0, 336, 512, 176);
    g.fillStyle = '#e0b23c';
    g.fillRect(0, 328, 512, 10);
    g.strokeStyle = INKC;
    g.lineWidth = 4;
    for (const x of [24, 276]) g.strokeRect(x, 358, 212, 134);
  } else if (kind === 'steel') {
    g.fillStyle = '#1c2530';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 128) {
      for (let x = 0; x < 512; x += 128) {
        g.fillStyle = ((x / 128 + y / 128) % 2) === 0 ? '#222d3a' : '#18202a';
        g.fillRect(x, y, 128, 128);
        g.strokeStyle = '#0e141a';
        g.lineWidth = 3;
        g.strokeRect(x, y, 128, 128);
      }
    }
  } else {
    g.fillStyle = '#9c6c3e';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      g.fillStyle = ['#9c6c3e', '#8e6136', '#a67444', '#94663a'][(y / 64) % 4];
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
  g.fillStyle = dark ? '#111e24' : '#7a6852';
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = dark ? '#081014' : '#3a2719';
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

function drawVaultSign() {
  const [c, g] = cv(512, 128);
  g.fillStyle = '#141b26';
  g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#f59e0b';
  g.lineWidth = 8;
  g.strokeRect(6, 6, 500, 116);
  txt(g, '10% vs 90% VAULT', 256, 48, 30, '#f8fafc');
  txt(g, 'RISK FIRST • WIN LONG', 256, 94, 19, '#22c55e');
  return tx(c);
}

function drawBoard(mode: 'street' | 'vault' | 'cta') {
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
  if (mode === 'street') {
    g.fillStyle = '#ef4444';
    g.fillRect(28, 12, 260, 32);
    txt(g, '90% THINK PROFIT FIRST', 158, 28, 16, '#ffffff');
    g.fillStyle = '#1e293b';
    g.fillRect(36, 76, 204, 190);
    g.strokeStyle = '#ef4444';
    g.lineWidth = 3;
    g.strokeRect(36, 76, 204, 190);
    txt(g, '90% LOSE', 138, 170, 22, '#ef4444');
    g.fillStyle = '#1e293b';
    g.fillRect(272, 76, 204, 190);
    g.strokeStyle = '#22c55e';
    g.strokeRect(272, 76, 204, 190);
    txt(g, '10% WIN', 374, 170, 22, '#22c55e');
  } else if (mode === 'vault') {
    g.fillStyle = '#22c55e';
    g.fillRect(28, 12, 275, 32);
    txt(g, 'CAPITAL PROTECTION', 165, 28, 17, '#0b101b');
    const rows = [
      ['1. CHECK MAX LOSS FIRST', '#f59e0b', 82],
      ['2. SHRINK POSITION SIZE', '#38bdf8', 154],
      ['3. SURVIVE TOMORROW!', '#22c55e', 226],
    ] as const;
    for (const [lbl, col, y] of rows) {
      g.fillStyle = '#1e293b';
      g.fillRect(36, y, 440, 52);
      g.strokeStyle = col;
      g.lineWidth = 3;
      g.strokeRect(36, y, 440, 52);
      txt(g, lbl, 256, y + 26, 19, '#f8fafc');
    }
  } else {
    g.fillStyle = '#f59e0b';
    g.fillRect(28, 12, 250, 32);
    txt(g, 'REVERSAL KING', 153, 28, 19, '#0b101b');
    g.fillStyle = '#1e293b';
    g.fillRect(36, 74, 440, 128);
    g.strokeStyle = '#22c55e';
    g.lineWidth = 4;
    g.strokeRect(36, 74, 440, 128);
    txt(g, 'REAL MARKET TRUTH DAILY', 256, 118, 20, '#f8fafc');
    txt(g, 'ZERO FAKE PROMISES', 256, 160, 20, '#f59e0b');
    g.fillStyle = '#22c55e';
    g.fillRect(126, 224, 260, 46);
    txt(g, 'SAVE & FOLLOW NOW!', 256, 247, 18, '#0b101b');
  }
  g.strokeStyle = '#334155';
  g.lineWidth = 8;
  g.strokeRect(0, 0, 512, 320);
  return tx(c);
}

function drawSunsetWin() {
  const [c, g] = cv(320, 240);
  const r = rnd(37);
  const sk = g.createLinearGradient(0, 0, 0, 185);
  sk.addColorStop(0, '#c8603a');
  sk.addColorStop(1, '#f6cf8a');
  g.fillStyle = sk;
  g.fillRect(0, 0, 320, 240);
  g.fillStyle = '#fff1c2';
  g.beginPath();
  g.arc(240, 62, 26, 0, 7);
  g.fill();
  g.fillStyle = '#3b2c3a';
  for (let x = 4; x < 316; x += 28) {
    const h = 55 + r() * 95;
    g.fillRect(x, 240 - h, 22, h);
  }
  g.strokeStyle = INKC;
  g.lineWidth = 10;
  g.strokeRect(0, 0, 320, 240);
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
      stone: T({color: '#e0d6bf'}),
      vaultSign: new THREE.MeshBasicMaterial({map: drawVaultSign()}),
      wallVault: T({map: drawSurface('vault', 6, 1)}),
      wallBoardroom: T({map: drawSurface('boardroom', 6, 1)}),
      floorSteel: T({map: drawSurface('steel', 6, 8)}),
      floorWalnut: T({map: drawSurface('walnutFloor', 6, 8)}),
      ceilDark: new THREE.MeshBasicMaterial({map: drawCeiling(true)}),
      ceilWarm: new THREE.MeshBasicMaterial({map: drawCeiling(false)}),
      sun: A(drawPatch('window'), '#ffe8b8'),
      cyanPool: A(drawPatch('pool'), '#22c55e'),
      winSunset: new THREE.MeshBasicMaterial({map: drawSunsetWin()}),
      oak: T({map: drawWood('#a8743e', {planks: 2, seed: 7})}),
      walnut: T({map: drawWood('#5e3a22', {planks: 3, seed: 8})}),
      dark: T({color: '#141b26'}),
      frame: T({color: '#0e141f'}),
      metal: G({color: '#94a3b8'}),
      brass: G({color: '#e0b23c'}),
      green: T({color: '#22c55e'}),
      leaf: T({color: '#3f8a4b'}),
      pot: T({color: '#b86834'}),
      rugEmerald: T({color: '#143832'}),
      rugGold: T({color: '#6b3228'}),
      clock: T({map: drawClock()}),
      posterL: T({map: drawPoster('RISK FIRST', 'ALWAYS', '#1e293b', '#22c55e')}),
      posterR: T({map: drawPoster('PROTECT', 'CAPITAL', '#f6e7c8', '#1e293b')}),
      scrStreet: new THREE.MeshBasicMaterial({map: drawBoard('street')}),
      scrVault: new THREE.MeshBasicMaterial({map: drawBoard('vault')}),
      scrCta: new THREE.MeshBasicMaterial({map: drawBoard('cta')}),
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
  const isVault = shot === 'solution';
  const isBoardroom = shot === 'cta';

  return (
    <group>
      {/* SCENE 1: Golden-Hour 10% vs 90% Capital Vault Plaza */}
      <group visible={isOutdoor}>
        <Town tod={tod} />
        <StreetClock hours={st.clock} />
        {st.cars.map((c, i) => (
          <Car key={i} c={c} />
        ))}
        <group position={[0, 0, 1.1]}>
          <B m={d.stone} p={[0, 4.5, 0]} s={[8.2, 9.0, 6.0]} />
          {[-3.4, -1.6, 1.6, 3.4].map((cx) => (
            <B key={cx} m={d.dark} p={[cx, 2.3, 3.06]} s={[0.55, 4.6, 0.22]} />
          ))}
          <B m={d.frame} p={[0, 1.35, 3.05]} s={[2.1, 2.7, 0.1]} />
          <B m={d.brass} p={[0, 2.75, 3.1]} s={[2.25, 0.12, 0.14]} />
          <B m={d.frame} p={[0, 3.9, 3.1]} s={[5.4, 1.35, 0.16]} />
          <Q m={d.vaultSign} p={[0, 3.9, 3.19]} s={[5.2, 1.2]} />
          <Q m={d.scrStreet} p={[0, 6.2, 3.04]} s={[3.2, 1.85]} />
        </group>
      </group>

      {/* SCENE 2: Steel & Emerald Capital-Protection Vault (z = -50) */}
      <group visible={isVault}>
        <RoomShell wall={d.wallVault} floor={d.floorSteel} ceil={d.ceilDark} />
        <B m={d.frame} p={[0, 2.35, BZ + 0.14]} s={[3.8, 2.2, 0.08]} />
        <Q m={d.scrVault} p={[0, 2.35, BZ + 0.19]} s={[3.6, 2.04]} />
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
              <Q m={d.scrVault} p={[0, 0.31, 0.025]} s={[0.68, 0.4]} />
            </group>
          ))}
        </group>
        <Patch mat={d.cyanPool} p={[0, 0.01, RZ - 0.1]} s={[3.2, 2.0]} />
        <B m={d.rugEmerald} p={[0, 0.004, RZ - 0.1]} s={[3.8, 0.004, 2.0]} />
      </group>

      {/* SCENE 3: Sunset Rooftop Boardroom (z = -50) */}
      <group visible={isBoardroom}>
        <RoomShell wall={d.wallBoardroom} floor={d.floorWalnut} ceil={d.ceilWarm} />
        <B m={d.frame} p={[0, 2.35, BZ + 0.14]} s={[3.8, 2.2, 0.08]} />
        <Q m={d.scrCta} p={[0, 2.35, BZ + 0.19]} s={[3.6, 2.04]} />
        <B m={d.walnut} p={[-3.3, 2.25, BZ + 0.14]} s={[2.0, 1.5, 0.06]} />
        <Q m={d.winSunset} p={[-3.3, 2.25, BZ + 0.18]} s={[1.86, 1.36]} />
        <B m={d.walnut} p={[3.3, 2.25, BZ + 0.14]} s={[2.0, 1.5, 0.06]} />
        <Q m={d.winSunset} p={[3.3, 2.25, BZ + 0.18]} s={[1.86, 1.36]} />
        <Patch mat={d.sun} p={[-2.8, 0.009, RZ - 1.2]} s={[2.4, 1.5]} rz={0.18} />
        <Patch mat={d.sun} p={[2.8, 0.009, RZ - 1.2]} s={[2.4, 1.5]} rz={-0.18} />
        <group position={[0, 0, RZ - 2.5]}>
          <B m={d.oak} p={[0, 0.75, 0]} s={[2.8, 0.06, 0.78]} />
          <B m={d.walnut} p={[-1.25, 0.37, 0]} s={[0.16, 0.74, 0.7]} />
          <B m={d.walnut} p={[1.25, 0.37, 0]} s={[0.16, 0.74, 0.7]} />
          <B m={d.frame} p={[0, 1.09, -0.14]} s={[0.82, 0.5, 0.04]} />
          <Q m={d.scrCta} p={[0, 1.09, -0.115]} s={[0.75, 0.44]} />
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
