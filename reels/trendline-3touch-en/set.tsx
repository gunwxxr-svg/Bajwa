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

function drawSurface(kind: 'atelier' | 'lounge' | 'oak' | 'slate', rx: number, ry: number) {
  const [c, g] = cv(512, 512);
  const r = rnd(kind === 'atelier' ? 61 : kind === 'lounge' ? 67 : 71);
  if (kind === 'atelier') {
    g.fillStyle = '#c88d68';
    g.fillRect(0, 0, 512, 336);
    g.fillStyle = 'rgba(255,245,225,0.16)';
    for (let x = 0; x < 512; x += 48) g.fillRect(x, 0, 8, 336);
    g.fillStyle = '#4e2f24';
    g.fillRect(0, 336, 512, 176);
    g.fillStyle = '#e0b23c';
    g.fillRect(0, 328, 512, 10);
    g.strokeStyle = INKC;
    g.lineWidth = 4;
    for (const x of [24, 276]) g.strokeRect(x, 358, 212, 134);
  } else if (kind === 'lounge') {
    g.fillStyle = '#1f3a3a';
    g.fillRect(0, 0, 512, 336);
    g.strokeStyle = 'rgba(245,158,11,0.15)';
    g.lineWidth = 2;
    for (let x = 0; x < 512; x += 64) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 336);
      g.stroke();
    }
    g.fillStyle = '#132426';
    g.fillRect(0, 336, 512, 176);
    g.fillStyle = '#f59e0b';
    g.fillRect(0, 328, 512, 8);
  } else if (kind === 'oak') {
    g.fillStyle = '#b6844e';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      g.fillStyle = ['#b6844e', '#aa7844', '#c08e58', '#ae7d48'][(y / 64) % 4];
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
  } else {
    g.fillStyle = '#1c2432';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 128) {
      for (let x = 0; x < 512; x += 128) {
        g.fillStyle = ((x / 128 + y / 128) % 2) === 0 ? '#222c3d' : '#181f2c';
        g.fillRect(x, y, 128, 128);
        g.strokeStyle = '#0e141f';
        g.lineWidth = 3;
        g.strokeRect(x, y, 128, 128);
      }
    }
  }
  return tx(c, rx, ry);
}

function drawCeiling(dark: boolean) {
  const [c, g] = cv(256, 256);
  g.fillStyle = dark ? '#132024' : '#d8c5ae';
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = dark ? '#0a1214' : '#5e3c24';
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

function drawCafeSign() {
  const [c, g] = cv(512, 128);
  g.fillStyle = '#1f3a3a';
  g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#f59e0b';
  g.lineWidth = 8;
  g.strokeRect(6, 6, 500, 116);
  txt(g, 'CHART ACADEMY', 256, 48, 32, '#f8fafc');
  txt(g, 'BROKEN TRENDLINE?', 256, 94, 20, '#ef4444');
  return tx(c);
}

function drawTrendChart(mode: 'two' | 'three' | 'cta') {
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
  if (mode === 'two') {
    g.fillStyle = '#ef4444';
    g.fillRect(28, 12, 260, 32);
    txt(g, '2-POINT TRAP (BREAKS!)', 158, 28, 16, '#ffffff');
    g.strokeStyle = '#ef4444';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(46, 250);
    g.lineTo(440, 110);
    g.stroke();
    [
      [96, 232],
      [226, 186],
    ].forEach(([px, py]) => {
      g.fillStyle = '#f59e0b';
      g.beginPath();
      g.arc(px, py, 10, 0, 7);
      g.fill();
    });
  } else if (mode === 'three') {
    g.fillStyle = '#22c55e';
    g.fillRect(28, 12, 285, 32);
    txt(g, '3-TOUCH TRENDLINE RULE', 170, 28, 16, '#0b101b');
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(40, 256);
    g.lineTo(468, 96);
    g.stroke();
    const pts: [number, number, string][] = [
      [96, 235, '1'],
      [230, 185, '2'],
      [364, 135, '3'],
    ];
    for (const [px, py, lbl] of pts) {
      g.fillStyle = lbl === '3' ? '#22c55e' : '#f59e0b';
      g.beginPath();
      g.arc(px, py, 16, 0, 7);
      g.fill();
      txt(g, lbl, px, py, 16, '#0b101b');
    }
    txt(g, 'WAIT CANDLE CLOSE • NO WICK!', 256, 278, 16, '#f59e0b');
  } else {
    g.fillStyle = '#f59e0b';
    g.fillRect(28, 12, 250, 32);
    txt(g, 'REVERSAL KING', 153, 28, 19, '#0f172a');
    g.fillStyle = '#1e293b';
    g.fillRect(36, 74, 440, 128);
    g.strokeStyle = '#22c55e';
    g.lineWidth = 4;
    g.strokeRect(36, 74, 440, 128);
    txt(g, '3 TOUCHES + CANDLE CLOSE', 256, 118, 19, '#f8fafc');
    txt(g, 'SAVE BAD ENTRIES!', 256, 160, 20, '#22c55e');
    g.fillStyle = '#f59e0b';
    g.fillRect(126, 224, 260, 46);
    txt(g, 'FOLLOW FOR DAILY RULES', 256, 247, 17, '#0f172a');
  }
  g.strokeStyle = '#334155';
  g.lineWidth = 8;
  g.strokeRect(0, 0, 512, 320);
  return tx(c);
}

function drawWindowView(night: boolean) {
  const [c, g] = cv(256, 320);
  const sk = g.createLinearGradient(0, 0, 0, 240);
  sk.addColorStop(0, night ? '#111827' : '#6fa6d8');
  sk.addColorStop(1, night ? '#1f2937' : '#d8e8f0');
  g.fillStyle = sk;
  g.fillRect(0, 0, 256, 320);
  g.fillStyle = night ? '#0f172a' : '#4f9a46';
  g.fillRect(0, 220, 256, 100);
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
      brick: T({map: drawBrick('#8f4634', '#d8c9a8')}),
      teal: T({color: '#27493f'}),
      cafeSign: new THREE.MeshBasicMaterial({map: drawCafeSign()}),
      wallAtelier: T({map: drawSurface('atelier', 6, 1)}),
      wallLounge: T({map: drawSurface('lounge', 6, 1)}),
      floorOak: T({map: drawSurface('oak', 6, 8)}),
      floorSlate: T({map: drawSurface('slate', 6, 8)}),
      ceilWarm: new THREE.MeshBasicMaterial({map: drawCeiling(false)}),
      ceilDark: new THREE.MeshBasicMaterial({map: drawCeiling(true)}),
      sun: A(drawPatch('window'), '#fff1d6'),
      amberPool: A(drawPatch('pool'), '#9a6a38'),
      viewDay: T({map: drawWindowView(false)}),
      viewNight: new THREE.MeshBasicMaterial({map: drawWindowView(true)}),
      oak: T({map: drawWood('#a8743e', {planks: 2, seed: 7})}),
      walnut: T({map: drawWood('#5e3a22', {planks: 3, seed: 8})}),
      dark: T({color: '#18202c'}),
      frame: T({color: '#121826'}),
      brass: G({color: '#e0b23c'}),
      leaf: T({color: '#3f8a4b'}),
      pot: T({color: '#b86834'}),
      rugBrown: T({color: '#6b3228'}),
      rugTeal: T({color: '#163544'}),
      clock: T({map: drawClock()}),
      posterL: T({map: drawPoster('3 TOUCHES', 'MINIMUM', '#f6e7c8', '#1e293b')}),
      posterR: T({map: drawPoster('CANDLE', 'CLOSE', '#1e293b', '#38bdf8')}),
      scrTwo: new THREE.MeshBasicMaterial({map: drawTrendChart('two')}),
      scrThree: new THREE.MeshBasicMaterial({map: drawTrendChart('three')}),
      scrCta: new THREE.MeshBasicMaterial({map: drawTrendChart('cta')}),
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
  const isAtelier = shot === 'solution';
  const isLounge = shot === 'cta';

  return (
    <group>
      {/* SCENE 1: Downtown Chart Academy Cafe Street */}
      <group visible={isOutdoor}>
        <Town tod={tod} />
        <StreetClock hours={st.clock} />
        {st.cars.map((c, i) => (
          <Car key={i} c={c} />
        ))}
        <group position={[0, 0, 1.1]}>
          <B m={d.brick} p={[0, 4.2, 0]} s={[8.2, 8.4, 6.0]} />
          <B m={d.teal} p={[0, 2.8, 3.18]} s={[7.8, 0.45, 0.5]} />
          <B m={d.frame} p={[0, 1.35, 3.05]} s={[2.0, 2.7, 0.1]} />
          <B m={d.frame} p={[0, 3.85, 3.1]} s={[5.4, 1.35, 0.16]} />
          <Q m={d.cafeSign} p={[0, 3.85, 3.19]} s={[5.2, 1.2]} />
          <Q m={d.scrTwo} p={[0, 6.1, 3.04]} s={[3.2, 1.85]} />
        </group>
      </group>

      {/* SCENE 2: Sunlit Chart Drafting Atelier (3-Touch Trendline Rule) */}
      <group visible={isAtelier}>
        <RoomShell wall={d.wallAtelier} floor={d.floorOak} ceil={d.ceilWarm} />
        <B m={d.frame} p={[0, 2.35, BZ + 0.14]} s={[3.8, 2.2, 0.08]} />
        <Q m={d.scrThree} p={[0, 2.35, BZ + 0.19]} s={[3.6, 2.04]} />
        <B m={d.frame} p={[-2.6, 2.2, BZ + 0.14]} s={[0.88, 1.12, 0.05]} />
        <Q m={d.posterL} p={[-2.6, 2.2, BZ + 0.17]} s={[0.78, 1.02]} />
        <B m={d.frame} p={[2.6, 2.2, BZ + 0.14]} s={[0.88, 1.12, 0.05]} />
        <Q m={d.posterR} p={[2.6, 2.2, BZ + 0.17]} s={[0.78, 1.02]} />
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
              <Q m={d.scrThree} p={[0, 0.31, 0.025]} s={[0.68, 0.4]} />
            </group>
          ))}
        </group>
        <group position={[2.3, 0, RZ - 2.2]}>
          <C m={d.pot} p={[0, 0.2, 0]} s={[0.18, 0.4, 0.18]} />
          <C m={d.leaf} g={ico} p={[0, 0.58, 0]} s={[0.28, 0.32, 0.28]} />
        </group>
        <B m={d.rugBrown} p={[0, 0.004, RZ - 0.1]} s={[3.8, 0.004, 2.0]} />
      </group>

      {/* SCENE 3: Twilight City-View Chart Lounge (z = -50) */}
      <group visible={isLounge}>
        <RoomShell wall={d.wallLounge} floor={d.floorSlate} ceil={d.ceilDark} />
        <B m={d.frame} p={[0, 2.35, BZ + 0.14]} s={[3.8, 2.2, 0.08]} />
        <Q m={d.scrCta} p={[0, 2.35, BZ + 0.19]} s={[3.6, 2.04]} />
        <B m={d.frame} p={[-3.0, 2.2, BZ + 0.14]} s={[1.4, 1.4, 0.06]} />
        <Q m={d.viewNight} p={[-3.0, 2.2, BZ + 0.18]} s={[1.26, 1.26]} />
        <group position={[2.6, 3.1, BZ + 0.15]}>
          <C m={d.frame} p={[0, 0, 0]} s={[0.24, 0.05, 0.24]} r={[Math.PI / 2, 0, 0]} />
          <Q m={d.clock} p={[0, 0, 0.03]} s={[0.42, 0.42]} />
        </group>
        <group position={[0, 0, RZ - 2.5]}>
          <B m={d.dark} p={[0, 0.75, 0]} s={[2.8, 0.06, 0.78]} />
          <B m={d.brass} p={[0, 0.73, 0.39]} s={[2.8, 0.03, 0.02]} />
          {[-0.85, 0.85].map((mx) => (
            <group key={mx} position={[mx, 0.78, -0.14]}>
              <B m={d.frame} p={[0, 0.31, 0]} s={[0.74, 0.46, 0.04]} />
              <Q m={d.scrCta} p={[0, 0.31, 0.025]} s={[0.68, 0.4]} />
            </group>
          ))}
        </group>
        <Patch mat={d.amberPool} p={[0, 0.01, RZ - 0.1]} s={[3.2, 2.0]} />
        <B m={d.rugTeal} p={[0, 0.004, RZ - 0.1]} s={[3.8, 0.004, 2.0]} />
      </group>
    </group>
  );
};

export const SetAfter: React.FC<P> = () => null;
