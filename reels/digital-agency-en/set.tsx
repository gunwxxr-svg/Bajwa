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
  g.fillStyle = '#2d3b54';
  g.fillRect(0, 0, 512, 340);
  g.fillStyle = 'rgba(255,255,255,0.05)';
  for (let x = 0; x < 512; x += 32) g.fillRect(x, 0, 4, 340);
  g.fillStyle = '#1f283a';
  g.fillRect(0, 340, 512, 172);
  g.fillStyle = '#5e3a22';
  g.fillRect(0, 332, 512, 12);
  g.strokeStyle = INKC;
  g.lineWidth = 4;
  for (const x of [24, 276]) g.strokeRect(x, 360, 212, 132);
  return tx(c, 8, 1);
}

function drawScreen(phase: 'hook' | 'services' | 'build' | 'paid' | 'cta') {
  const [c, g] = cv(512, 320);
  g.fillStyle = '#0f172a';
  g.fillRect(0, 0, 512, 320);

  // Subtle tech grid
  g.strokeStyle = 'rgba(56,189,248,0.14)';
  g.lineWidth = 1.5;
  for (let x = 32; x < 512; x += 48) {
    g.beginPath();
    g.moveTo(x, 48);
    g.lineTo(x, 296);
    g.stroke();
  }
  for (let y = 56; y < 300; y += 44) {
    g.beginPath();
    g.moveTo(20, y);
    g.lineTo(492, y);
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

  if (phase === 'hook') {
    g.fillStyle = '#38bdf8';
    g.fillRect(28, 14, 240, 32);
    txt(g, 'GROW ONLINE NOW', 148, 30, 18, '#0f172a');
    // Rising digital growth bars
    const bars = [
      {x: 68, h: 70, c: '#38bdf8'},
      {x: 138, h: 110, c: '#22c55e'},
      {x: 208, h: 150, c: '#f59e0b'},
      {x: 278, h: 195, c: '#ec4899'},
    ];
    for (const b of bars) {
      g.fillStyle = b.c;
      g.fillRect(b.x, 276 - b.h, 46, b.h);
      g.strokeStyle = '#090d16';
      g.lineWidth = 2;
      g.strokeRect(b.x, 276 - b.h, 46, b.h);
    }
    card(348, 76, 136, 92, '#38bdf8', 'WEB', 'SITE');
    card(348, 184, 136, 92, '#22c55e', 'GAMING', 'APP');
  } else if (phase === 'services') {
    g.fillStyle = '#f59e0b';
    g.fillRect(28, 14, 260, 32);
    txt(g, 'PRO DIGITAL STUDIO', 158, 30, 18, '#0f172a');
    card(26, 74, 142, 196, '#38bdf8', '01. WEB', 'DEV');
    card(185, 74, 142, 196, '#22c55e', '02. GAME', 'APPS');
    card(344, 74, 142, 196, '#ec4899', '03. META', 'ADS');
  } else if (phase === 'build') {
    g.fillStyle = '#22c55e';
    g.fillRect(28, 14, 256, 32);
    txt(g, 'IDEA TO REALITY', 156, 30, 18, '#0f172a');
    card(28, 70, 214, 96, '#38bdf8', 'FACEBOOK ADS', 'TARGET LEADS');
    card(270, 70, 214, 96, '#ec4899', 'INSTAGRAM ADS', 'VIRAL REACH');
    card(28, 184, 456, 96, '#f59e0b', 'WEBSITE + GAMING APP', 'CUSTOM BUILT');
  } else if (phase === 'paid') {
    g.fillStyle = '#f59e0b';
    g.fillRect(28, 14, 270, 32);
    txt(g, 'PAID SERVICES INFO', 163, 30, 18, '#0f172a');
    card(36, 76, 204, 194, '#f59e0b', 'FULL INFO', 'UPFRONT');
    card(272, 76, 204, 194, '#22c55e', 'PAYMENT', 'DETAILS');
  } else {
    g.fillStyle = '#22c55e';
    g.fillRect(28, 14, 232, 32);
    txt(g, 'DM US TODAY!', 144, 30, 19, '#0f172a');
    g.fillStyle = '#1e293b';
    g.fillRect(36, 74, 440, 128);
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 4;
    g.strokeRect(36, 74, 440, 128);
    txt(g, "LET'S BUILD", 256, 118, 22, '#38bdf8');
    txt(g, 'SOMETHING AMAZING', 256, 158, 21, '#f8fafc');
    g.fillStyle = '#f59e0b';
    g.fillRect(126, 226, 260, 48);
    txt(g, 'DM TO START NOW', 256, 250, 20, '#0f172a');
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
  txt(g, title, 128, 55, 20, bg);
  txt(g, sub, 128, 180, 20, fg);
  return tx(c);
}

function drawRug() {
  const [c, g] = cv(512, 256);
  g.fillStyle = '#1e3a5f';
  g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#38bdf8';
  g.fillRect(16, 16, 480, 224);
  g.fillStyle = '#132238';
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
      ceiling: T({color: '#252d3d'}),
      rug: T({map: drawRug()}),
      oak: T({color: '#7a4f2d'}),
      dark: T({color: '#1e2430'}),
      frame: T({color: '#161b26'}),
      metal: T({color: '#94a3b8'}),
      cyan: T({color: '#38bdf8'}),
      green: T({color: '#22c55e'}),
      pink: T({color: '#ec4899'}),
      gold: T({color: '#f59e0b'}),
      leaf: T({color: '#3f8a4b'}),
      pot: T({color: '#b86834'}),
      clock: T({map: drawClock()}),
      posterL: T({map: drawPoster('WEBSITE', '& GAMES', '#f6e7c8', '#1e293b')}),
      posterR: T({map: drawPoster('META ADS', 'GROWTH', '#1e293b', '#38bdf8')}),
      scrHook: new THREE.MeshBasicMaterial({map: drawScreen('hook')}),
      scrServices: new THREE.MeshBasicMaterial({map: drawScreen('services')}),
      scrBuild: new THREE.MeshBasicMaterial({map: drawScreen('build')}),
      scrPaid: new THREE.MeshBasicMaterial({map: drawScreen('paid')}),
      scrCta: new THREE.MeshBasicMaterial({map: drawScreen('cta')}),
    };
  }, []);

type Mats = ReturnType<typeof useSetData>;
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({d, f}) => {
  const shot = shotAt(f).name;
  const screenMat =
    shot === 'services'
      ? d.scrServices
      : shot === 'build'
      ? d.scrBuild
      : shot === 'paid'
      ? d.scrPaid
      : shot === 'cta'
      ? d.scrCta
      : d.scrHook;

  return (
    <group>
      {/* Enclosed 4-wall + floor + ceiling room shell */}
      <Q m={d.floor} p={[0, 0, 15]} s={[64, 66]} r={[-Math.PI / 2, 0, 0]} />
      <Q m={d.ceiling} p={[0, 8.8, 15]} s={[64, 66]} r={[Math.PI / 2, 0, 0]} />
      <B m={d.wall} p={[0, 4.4, -4.1]} s={[28, 8.8, 0.2]} />
      <B m={d.wall} p={[0, 4.4, 48.0]} s={[64, 8.8, 0.2]} />
      <B m={d.wall} p={[-14.0, 4.4, 22]} s={[0.2, 8.8, 54]} />
      <B m={d.wall} p={[14.0, 4.4, 22]} s={[0.2, 8.8, 54]} />

      {/* Studio floor rug */}
      <Q m={d.rug} p={[0, 0.004, 0.1]} s={[3.6, 1.8]} r={[-Math.PI / 2, 0, 0]} />

      {/* Giant Digital Agency Wall Display */}
      <B m={d.frame} p={[0, 2.25, -3.96]} s={[3.8, 2.2, 0.08]} />
      <Q m={screenMat} p={[0, 2.25, -3.91]} s={[3.6, 2.04]} />

      {/* Left & Right Posters + Wall Clock (clear of giant display) */}
      <B m={d.frame} p={[-2.9, 2.1, -3.96]} s={[0.9, 1.15, 0.05]} />
      <Q m={d.posterL} p={[-2.9, 2.1, -3.92]} s={[0.8, 1.05]} />
      <B m={d.frame} p={[2.9, 2.1, -3.96]} s={[0.9, 1.15, 0.05]} />
      <Q m={d.posterR} p={[2.9, 2.1, -3.92]} s={[0.8, 1.05]} />
      <group position={[2.9, 3.05, -3.95]}>
        <C m={d.frame} p={[0, 0, 0]} s={[0.26, 0.05, 0.26]} r={[Math.PI / 2, 0, 0]} />
        <Q m={d.clock} p={[0, 0, 0.03]} s={[0.46, 0.46]} />
      </group>

      {/* Agency Workstation Desk + 3 Monitors (Web, Games, Meta Ads) */}
      <group position={[0, 0, -2.15]}>
        <B m={d.oak} p={[0, 0.75, 0]} s={[3.0, 0.06, 0.78]} />
        <B m={d.dark} p={[-1.35, 0.37, 0]} s={[0.14, 0.74, 0.7]} />
        <B m={d.dark} p={[1.35, 0.37, 0]} s={[0.14, 0.74, 0.7]} />
        {[
          {mx: -0.9, mat: d.scrBuild, pad: d.cyan},
          {mx: 0, mat: screenMat, pad: d.gold},
          {mx: 0.9, mat: d.scrServices, pad: d.pink},
        ].map(({mx, mat, pad}) => (
          <group key={mx} position={[mx, 0.78, -0.15]} rotation={[0, mx * -0.18, 0]}>
            <B m={d.frame} p={[0, 0.32, 0]} s={[0.78, 0.48, 0.04]} />
            <Q m={mat} p={[0, 0.32, 0.025]} s={[0.72, 0.42]} />
            <B m={d.dark} p={[0, 0.07, -0.02]} s={[0.06, 0.14, 0.04]} />
            <B m={d.dark} p={[0, 0.01, 0.02]} s={[0.28, 0.02, 0.18]} />
            <B m={pad} p={[0, 0.08, 0.24]} s={[0.38, 0.018, 0.12]} />
          </group>
        ))}
      </group>

      {/* Left Dev Server Tower & Right Plant Cabinet */}
      <group position={[-3.95, 0, -3.65]}>
        <B m={d.dark} p={[0, 1.05, 0]} s={[0.85, 2.1, 0.6]} />
        <B m={d.metal} p={[0, 1.5, 0.31]} s={[0.72, 0.12, 0.02]} />
        <B m={d.cyan} p={[-0.22, 1.75, 0.31]} s={[0.08, 0.04, 0.02]} />
        <B m={d.green} p={[-0.08, 1.75, 0.31]} s={[0.08, 0.04, 0.02]} />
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
