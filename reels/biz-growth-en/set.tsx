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

function drawSurface(kind: 'loft' | 'neon' | 'maple' | 'slate', rx: number, ry: number) {
  const [c, g] = cv(512, 512);
  const r = rnd(kind === 'loft' ? 23 : kind === 'neon' ? 27 : 31);
  if (kind === 'loft') {
    g.fillStyle = '#3f8a86';
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = 'rgba(255,255,255,0.12)';
    for (let x = 0; x < 512; x += 40) g.fillRect(x, 0, 8, 336);
    g.fillStyle = '#c49a62';
    g.fillRect(0, 336, 512, 176);
    g.fillStyle = '#5e3a22';
    g.fillRect(0, 328, 512, 10);
    g.strokeStyle = INKC;
    g.lineWidth = 4;
    for (const x of [20, 272]) g.strokeRect(x, 358, 220, 134);
  } else if (kind === 'neon') {
    g.fillStyle = '#251e42';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(236,72,153,0.18)';
    g.lineWidth = 2;
    for (let x = 0; x < 512; x += 64) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 340);
      g.stroke();
    }
    g.fillStyle = '#18132c';
    g.fillRect(0, 340, 512, 172);
    g.fillStyle = '#ec4899';
    g.fillRect(0, 336, 512, 6);
  } else if (kind === 'maple') {
    g.fillStyle = '#b98850';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      g.fillStyle = ['#b98850', '#ad7d46', '#c2925a', '#b3824a'][(y / 64) % 4];
      g.fillRect(0, y, 512, 64);
      g.strokeStyle = 'rgba(100,55,20,0.28)';
      g.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        const yy = y + 10 + r() * 44;
        g.beginPath();
        g.moveTo(0, yy);
        g.lineTo(512, yy);
        g.stroke();
      }
    }
    g.strokeStyle = INKC;
    g.lineWidth = 3;
    for (let y = 0; y <= 512; y += 64) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(512, y);
      g.stroke();
    }
  } else {
    g.fillStyle = '#1f2538';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 128) {
      for (let x = 0; x < 512; x += 128) {
        g.fillStyle = ((x / 128 + y / 128) % 2) === 0 ? '#242b40' : '#1b2032';
        g.fillRect(x, y, 128, 128);
        g.strokeStyle = '#111522';
        g.lineWidth = 3;
        g.strokeRect(x, y, 128, 128);
      }
    }
  }
  return tx(c, rx, ry);
}

function drawCeiling(dark: boolean) {
  const [c, g] = cv(256, 256);
  g.fillStyle = dark ? '#1a1530' : '#d6c8b0';
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = dark ? '#100c20' : '#7a5838';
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

function drawShopSign() {
  const [c, g] = cv(512, 128);
  g.fillStyle = '#27493f';
  g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#f6e7b4';
  g.lineWidth = 8;
  g.strokeRect(6, 6, 500, 116);
  txt(g, 'YOUR LOCAL SHOP', 256, 48, 32, '#f6e7b4');
  txt(g, 'NO WEBSITE YET?', 256, 94, 21, '#f59e0b');
  return tx(c);
}

function drawBoard(mode: 'shop' | 'services' | 'budget' | 'cta') {
  const [c, g] = cv(512, 320);
  g.fillStyle = '#0f172a';
  g.fillRect(0, 0, 512, 320);
  g.strokeStyle = 'rgba(56,189,248,0.16)';
  g.lineWidth = 1.5;
  for (let x = 32; x < 512; x += 48) {
    g.beginPath();
    g.moveTo(x, 46);
    g.lineTo(x, 290);
    g.stroke();
  }
  const card = (x: number, y: number, w: number, h: number, accent: string, title: string, sub: string) => {
    g.fillStyle = '#1e293b';
    g.fillRect(x, y, w, h);
    g.strokeStyle = accent;
    g.lineWidth = 3;
    g.strokeRect(x, y, w, h);
    g.fillStyle = accent;
    g.fillRect(x, y, w, 26);
    txt(g, title, x + w / 2, y + 13, 14, '#0f172a');
    txt(g, sub, x + w / 2, y + h * 0.62, 17, '#f8fafc');
  };
  if (mode === 'shop') {
    g.fillStyle = '#ef4444';
    g.fillRect(28, 14, 250, 32);
    txt(g, 'PROFILE UNMANAGED', 153, 30, 17, '#ffffff');
    card(32, 74, 208, 190, '#38bdf8', 'WEBSITE', 'MISSING!');
    card(272, 74, 208, 190, '#ec4899', 'IG & FB', '0 GROWTH');
  } else if (mode === 'services') {
    g.fillStyle = '#38bdf8';
    g.fillRect(28, 14, 270, 32);
    txt(g, 'COMPLETE BRANDING', 163, 30, 18, '#0f172a');
    card(26, 74, 142, 194, '#38bdf8', 'PRO', 'WEBSITES');
    card(185, 74, 142, 194, '#22c55e', 'META', 'ADS');
    card(344, 74, 142, 194, '#ec4899', 'SOCIAL', 'MEDIA');
  } else if (mode === 'budget') {
    g.fillStyle = '#22c55e';
    g.fillRect(28, 14, 260, 32);
    txt(g, 'YOUR BUDGET PLAN', 158, 30, 18, '#0f172a');
    card(36, 76, 204, 192, '#22c55e', 'AFFORDABLE', 'PRICE');
    card(272, 76, 204, 192, '#f59e0b', 'ONLINE', 'BRANDING');
  } else {
    g.fillStyle = '#ec4899';
    g.fillRect(28, 14, 240, 32);
    txt(g, 'DM ON INSTAGRAM!', 148, 30, 18, '#ffffff');
    g.fillStyle = '#1e293b';
    g.fillRect(36, 74, 440, 128);
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 4;
    g.strokeRect(36, 74, 440, 128);
    txt(g, 'GROW YOUR BUSINESS', 256, 118, 21, '#38bdf8');
    txt(g, 'IN THE DIGITAL WORLD', 256, 158, 20, '#f8fafc');
    g.fillStyle = '#f59e0b';
    g.fillRect(126, 226, 260, 48);
    txt(g, 'DM US TODAY!', 256, 250, 20, '#0f172a');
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
  txt(g, title, 128, 55, 20, bg);
  txt(g, sub, 128, 180, 20, fg);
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
      brick: T({map: drawBrick('#a44c38', '#e2d5b8')}),
      cream: T({color: '#f2e3c0'}),
      shopSign: new THREE.MeshBasicMaterial({map: drawShopSign()}),
      wallLoft: T({map: drawSurface('loft', 6, 1)}),
      wallNeon: T({map: drawSurface('neon', 6, 1)}),
      floorMaple: T({map: drawSurface('maple', 6, 8)}),
      floorSlate: T({map: drawSurface('slate', 6, 8)}),
      ceilCream: new THREE.MeshBasicMaterial({map: drawCeiling(false)}),
      ceilDark: new THREE.MeshBasicMaterial({map: drawCeiling(true)}),
      sun: A(drawPatch('window'), '#fff1d6'),
      neonPool: A(drawPatch('pool'), '#ec4899'),
      viewDay: T({map: drawDayWindow()}),
      oak: T({map: drawWood('#a8743e', {planks: 2, seed: 7})}),
      walnut: T({map: drawWood('#5e3a22', {planks: 3, seed: 8})}),
      dark: T({color: '#18142c'}),
      frame: T({color: '#121826'}),
      metal: G({color: '#94a3b8'}),
      pink: T({color: '#ec4899'}),
      cyan: T({color: '#38bdf8'}),
      green: T({color: '#22c55e'}),
      gold: T({color: '#f59e0b'}),
      leaf: T({color: '#3f8a4b'}),
      pot: T({color: '#b86834'}),
      rugTeal: T({color: '#1e4a4a'}),
      rugPurple: T({color: '#3a1d5e'}),
      clock: T({map: drawClock()}),
      posterL: T({map: drawPoster('META ADS', 'GROWTH', '#f6e7c8', '#1e293b')}),
      posterR: T({map: drawPoster('BRANDING', 'ON BUDGET', '#1e293b', '#ec4899')}),
      scrShop: new THREE.MeshBasicMaterial({map: drawBoard('shop')}),
      scrServices: new THREE.MeshBasicMaterial({map: drawBoard('services')}),
      scrBudget: new THREE.MeshBasicMaterial({map: drawBoard('budget')}),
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
  const isLoft = shot === 'services' || shot === 'budget';
  const isNeon = shot === 'branding' || shot === 'cta';
  const loftScr = shot === 'budget' ? d.scrBudget : d.scrServices;

  return (
    <group>
      {/* SCENE 1: Daytime Local Business Shopfront Street */}
      <group visible={isOutdoor}>
        <Town tod={tod} />
        <StreetClock hours={st.clock} />
        {st.cars.map((c, i) => (
          <Car key={i} c={c} />
        ))}
        <group position={[0, 0, 1.1]}>
          <B m={d.brick} p={[0, 4.2, 0]} s={[8.2, 8.4, 6.0]} />
          <B m={d.cream} p={[0, 8.6, 0]} s={[8.5, 0.4, 6.3]} />
          <B m={d.frame} p={[0, 1.35, 3.05]} s={[2.0, 2.7, 0.1]} />
          <B m={d.green} p={[0, 2.8, 3.18]} s={[7.8, 0.45, 0.5]} />
          <B m={d.frame} p={[0, 3.85, 3.1]} s={[5.4, 1.35, 0.16]} />
          <Q m={d.shopSign} p={[0, 3.85, 3.19]} s={[5.2, 1.2]} />
          <Q m={d.scrShop} p={[0, 6.1, 3.04]} s={[3.2, 1.85]} />
        </group>
      </group>

      {/* SCENE 2: Sunlit Creative Brand Design Loft (z = -50) */}
      <group visible={isLoft}>
        <RoomShell wall={d.wallLoft} floor={d.floorMaple} ceil={d.ceilCream} />
        <B m={d.frame} p={[0, 2.35, BZ + 0.14]} s={[3.8, 2.2, 0.08]} />
        <Q m={loftScr} p={[0, 2.35, BZ + 0.19]} s={[3.6, 2.04]} />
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
          {[-0.85, 0, 0.85].map((mx) => (
            <group key={mx} position={[mx, 0.78, -0.14]}>
              <B m={d.frame} p={[0, 0.31, 0]} s={[0.74, 0.46, 0.04]} />
              <Q m={loftScr} p={[0, 0.31, 0.025]} s={[0.68, 0.4]} />
            </group>
          ))}
        </group>
        <group position={[-2.3, 0, RZ - 2.2]}>
          <C m={d.pot} p={[0, 0.2, 0]} s={[0.18, 0.4, 0.18]} />
          <C m={d.leaf} g={ico} p={[0, 0.58, 0]} s={[0.28, 0.32, 0.28]} />
        </group>
        <B m={d.rugTeal} p={[0, 0.004, RZ - 0.1]} s={[3.8, 0.004, 2.0]} />
      </group>

      {/* SCENE 3: Neon Creator & Reels Launch Studio (z = -50) */}
      <group visible={isNeon}>
        <RoomShell wall={d.wallNeon} floor={d.floorSlate} ceil={d.ceilDark} />
        <B m={d.frame} p={[0, 2.35, BZ + 0.14]} s={[3.8, 2.2, 0.08]} />
        <Q m={d.scrCta} p={[0, 2.35, BZ + 0.19]} s={[3.6, 2.04]} />
        {/* Vertical neon tubes flanking screen */}
        <B m={d.pink} p={[-2.3, 2.3, BZ + 0.16]} s={[0.12, 2.6, 0.08]} />
        <B m={d.cyan} p={[2.3, 2.3, BZ + 0.16]} s={[0.12, 2.6, 0.08]} />
        {/* Studio Ring Light & Tripod props */}
        <group position={[-3.4, 0, RZ - 2.2]}>
          <C m={d.metal} p={[0, 0.9, 0]} s={[0.03, 1.8, 0.03]} />
          <C m={d.pink} p={[0, 1.95, 0]} s={[0.32, 0.06, 0.32]} r={[Math.PI / 2, 0, 0]} />
        </group>
        <group position={[3.4, 0, RZ - 2.2]}>
          <C m={d.metal} p={[0, 0.9, 0]} s={[0.03, 1.8, 0.03]} />
          <C m={d.cyan} p={[0, 1.95, 0]} s={[0.32, 0.06, 0.32]} r={[Math.PI / 2, 0, 0]} />
        </group>
        <group position={[0, 0, RZ - 2.5]}>
          <B m={d.dark} p={[0, 0.75, 0]} s={[2.8, 0.06, 0.78]} />
          <B m={d.pink} p={[0, 0.73, 0.39]} s={[2.8, 0.03, 0.02]} />
          {[-0.85, 0.85].map((mx) => (
            <group key={mx} position={[mx, 0.78, -0.14]}>
              <B m={d.frame} p={[0, 0.31, 0]} s={[0.76, 0.48, 0.04]} />
              <Q m={d.scrCta} p={[0, 0.31, 0.025]} s={[0.7, 0.42]} />
            </group>
          ))}
        </group>
        <Patch mat={d.neonPool} p={[0, 0.01, RZ - 0.1]} s={[3.2, 2.0]} />
        <B m={d.rugPurple} p={[0, 0.004, RZ - 0.1]} s={[3.8, 0.005, 2.0]} />
      </group>
    </group>
  );
};

export const SetAfter: React.FC<P> = () => null;
