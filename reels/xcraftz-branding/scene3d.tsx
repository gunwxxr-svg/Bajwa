import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import {shotAt} from '../../engine/core/clock';

const INK = '#241726';
const FONT_EN = '"Archivo Black", Impact, sans-serif';
const FONT_HI = '"Noto Sans Devanagari", "Archivo Black", sans-serif';

const cv = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
};

const tx = (c: HTMLCanvasElement, rep = false) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

function drawGridFloor(accent: string, bg: string) {
  const [c, g] = cv(512, 512);
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = accent;
  g.lineWidth = 4;
  for (let i = 0; i <= 512; i += 64) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i, 512);
    g.moveTo(0, i);
    g.lineTo(512, i);
    g.stroke();
  }
  const t = tx(c, true);
  t.repeat.set(10, 10);
  return t;
}

function drawStudioWall(top: string, bot: string, stripe: string) {
  const [c, g] = cv(512, 512);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, top);
  gr.addColorStop(1, bot);
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 512);
  g.fillStyle = stripe;
  for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 8, 512);
  return tx(c, true);
}

function drawBannerSign(hindi: boolean) {
  const [c, g] = cv(1024, 384);
  const gr = g.createLinearGradient(0, 0, 1024, 384);
  if (hindi) {
    gr.addColorStop(0, '#1f1038');
    gr.addColorStop(0.5, '#3b154c');
    gr.addColorStop(1, '#582018');
  } else {
    gr.addColorStop(0, '#0f183a');
    gr.addColorStop(0.5, '#172a5c');
    gr.addColorStop(1, '#0e3c54');
  }
  g.fillStyle = gr;
  g.beginPath();
  g.roundRect(12, 12, 1000, 360, 36);
  g.fill();
  g.lineWidth = 14;
  g.strokeStyle = hindi ? '#ffb834' : '#00e5ff';
  g.stroke();

  g.textAlign = 'center';
  g.textBaseline = 'middle';

  // Main X CRAFTZ title
  const mainTitle = hindi ? 'X CRAFTZ HINDI' : 'X CRAFTZ';
  g.font = `900 ${hindi ? 94 : 124}px ${FONT_EN}`;
  g.lineJoin = 'round';
  g.lineWidth = 18;
  g.strokeStyle = '#0d0918';
  g.strokeText(mainTitle, 512, 148);
  const tg = g.createLinearGradient(0, 75, 0, 220);
  tg.addColorStop(0, '#ffffff');
  tg.addColorStop(1, hindi ? '#ffd25a' : '#7cf0ff');
  g.fillStyle = tg;
  g.fillText(mainTitle, 512, 148);

  // Pill badge subtitle
  g.fillStyle = hindi ? '#ff7a22' : '#00b8e6';
  g.beginPath();
  g.roundRect(182, 246, 660, 74, 34);
  g.fill();
  g.lineWidth = 6;
  g.strokeStyle = INK;
  g.stroke();

  g.fillStyle = hindi ? '#ffffff' : '#0c1026';
  g.font = `900 32px ${hindi ? FONT_HI : FONT_EN}`;
  g.fillText(hindi ? 'असली कहानियाँ • 3D ANIMATION' : 'STORIES • 3D ANIMATION', 512, 285);
  return tx(c);
}

function drawAvatarBackdrop(hindi: boolean) {
  const [c, g] = cv(768, 768);
  const cx = 384;
  const cy = 384;
  const rg = g.createRadialGradient(cx, cy, 40, cx, cy, 460);
  if (hindi) {
    rg.addColorStop(0, '#ffb43a');
    rg.addColorStop(0.45, '#d84e24');
    rg.addColorStop(1, '#221036');
  } else {
    rg.addColorStop(0, '#22d8ff');
    rg.addColorStop(0.45, '#1958b8');
    rg.addColorStop(1, '#0b1228');
  }
  g.fillStyle = rg;
  g.fillRect(0, 0, 768, 768);

  // Comic radial speed rays
  g.save();
  g.translate(cx, cy);
  g.fillStyle = 'rgba(255,255,255,0.08)';
  for (let i = 0; i < 16; i++) {
    g.rotate((Math.PI * 2) / 16);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(-22, -480);
    g.lineTo(22, -480);
    g.closePath();
    g.fill();
  }
  g.restore();

  // Crisp glowing ring around character head
  g.strokeStyle = hindi ? '#ffe680' : '#8ef2ff';
  g.lineWidth = 10;
  g.beginPath();
  g.arc(cx, cy - 20, 290, 0, Math.PI * 2);
  g.stroke();

  // Brand emblem across bottom of avatar circle
  g.fillStyle = '#120e24';
  g.beginPath();
  g.roundRect(144, 608, 480, 96, 40);
  g.fill();
  g.lineWidth = 8;
  g.strokeStyle = hindi ? '#ffb834' : '#00e5ff';
  g.stroke();

  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `900 ${hindi ? 40 : 52}px ${FONT_EN}`;
  g.fillStyle = '#ffffff';
  g.fillText(hindi ? 'X CRAFTZ HINDI' : 'X CRAFTZ', cx, 658);
  return tx(c);
}

export const useBrandMats = () =>
  useMemo(() => {
    const T = (o: THREE.MeshToonMaterialParameters) => lookToon(o);
    return {
      floorEn: T({map: drawGridFloor('#1e6aa8', '#0d142a')}),
      floorHi: T({map: drawGridFloor('#b85a20', '#241126')}),
      wallEn: T({map: drawStudioWall('#0b1430', '#162c54', 'rgba(0,220,255,0.08)')}),
      wallHi: T({map: drawStudioWall('#220e34', '#4e1d2c', 'rgba(255,180,60,0.09)')}),
      bannerEn: new THREE.MeshBasicMaterial({map: drawBannerSign(false)}),
      bannerHi: new THREE.MeshBasicMaterial({map: drawBannerSign(true)}),
      avatarEn: new THREE.MeshBasicMaterial({map: drawAvatarBackdrop(false)}),
      avatarHi: new THREE.MeshBasicMaterial({map: drawAvatarBackdrop(true)}),
      dark: T({color: '#181a2c'}),
      steel: T({color: '#4a556e'}),
      olive: T({color: '#4e6448'}),
      silver: T({color: '#ccd4e0'}),
      gold: T({color: '#f6b834'}),
      orange: T({color: '#e85a2a'}),
      cyan: T({color: '#00d4ff'}),
      pink: T({color: '#e8387a'}),
      neonCyan: new THREE.MeshBasicMaterial({color: new THREE.Color(0.2, 1.8, 2.0)}),
      neonGold: new THREE.MeshBasicMaterial({color: new THREE.Color(2.0, 1.45, 0.35)}),
      neonPink: new THREE.MeshBasicMaterial({color: new THREE.Color(1.9, 0.4, 1.0)}),
    };
  }, []);

export type BrandMats = ReturnType<typeof useBrandMats>;

const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 16);
const sph = new THREE.SphereGeometry(1, 14, 10);
const plane = new THREE.PlaneGeometry(1, 1);

const M: React.FC<{
  m: THREE.Material;
  g?: THREE.BufferGeometry;
  p: [number, number, number];
  s: [number, number, number];
  r?: [number, number, number];
  sh?: boolean;
}> = ({m, g = box, p, s, r, sh = true}) => (
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />
);

const MiniPlane: React.FC<{mats: BrandMats; p: [number, number, number]; r: [number, number, number]}> = ({mats, p, r}) => (
  <group position={p} rotation={r} scale={0.48}>
    <M m={mats.olive} g={cyl} p={[0, 0, 0]} s={[0.38, 3.2, 0.38]} r={[Math.PI / 2, 0, 0]} />
    <M m={mats.silver} g={sph} p={[0, 0, 1.6]} s={[0.35, 0.35, 0.42]} />
    <M m={mats.steel} p={[0, 0, 0.2]} s={[4.2, 0.1, 0.9]} />
    <M m={mats.steel} p={[0, 0.05, -1.5]} s={[1.5, 0.08, 0.48]} />
    <M m={mats.olive} p={[0, 0.38, -1.5]} s={[0.1, 0.68, 0.45]} />
    <M m={mats.cyan} g={sph} p={[0, 0.3, 0.65]} s={[0.26, 0.22, 0.52]} />
    {[-0.95, 0.95].map((ex, i) => (
      <group key={i} position={[ex, 0, 0.48]}>
        <M m={mats.gold} g={cyl} p={[0, 0, 0]} s={[0.2, 0.58, 0.2]} r={[Math.PI / 2, 0, 0]} />
        <M m={mats.silver} p={[0, 0, 0.32]} s={[0.06, 0.66, 0.02]} sh={false} />
        <M m={mats.silver} p={[0, 0, 0.32]} s={[0.66, 0.06, 0.02]} sh={false} />
      </group>
    ))}
  </group>
);

const MiniController: React.FC<{mats: BrandMats; p: [number, number, number]; r: [number, number, number]}> = ({mats, p, r}) => (
  <group position={p} rotation={r} scale={0.95}>
    <M m={mats.dark} p={[0, 0, 0]} s={[0.72, 0.36, 0.16]} />
    <M m={mats.dark} g={cyl} p={[-0.28, -0.15, 0]} s={[0.12, 0.32, 0.12]} r={[0, 0, 0.35]} />
    <M m={mats.dark} g={cyl} p={[0.28, -0.15, 0]} s={[0.12, 0.32, 0.12]} r={[0, 0, -0.35]} />
    <M m={mats.silver} p={[-0.19, 0.02, 0.09]} s={[0.13, 0.045, 0.03]} />
    <M m={mats.silver} p={[-0.19, 0.02, 0.09]} s={[0.045, 0.13, 0.03]} />
    <M m={mats.neonCyan} g={sph} p={[0.18, 0.08, 0.09]} s={[0.036, 0.036, 0.02]} sh={false} />
    <M m={mats.neonPink} g={sph} p={[0.25, 0.02, 0.09]} s={[0.036, 0.036, 0.02]} sh={false} />
    <M m={mats.neonGold} g={sph} p={[0.11, 0.02, 0.09]} s={[0.036, 0.036, 0.02]} sh={false} />
  </group>
);

export const BrandStudio: React.FC<{mats: BrandMats; f: number}> = ({mats, f}) => {
  const s = shotAt(f);
  const hindi = s.name === 'bhi' || s.name === 'phi';
  const isProfile = s.name === 'pen' || s.name === 'phi';
  const neon = hindi ? mats.neonGold : mats.neonCyan;

  return (
    <group>
      {/* Enclosed 3D Studio Shell */}
      <M m={hindi ? mats.floorHi : mats.floorEn} g={plane} p={[0, 0, 0]} s={[58, 58, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={hindi ? mats.wallHi : mats.wallEn} p={[0, 6, -27]} s={[58, 12, 0.4]} />
      <M m={hindi ? mats.wallHi : mats.wallEn} p={[0, 6, 27]} s={[58, 12, 0.4]} />
      <M m={hindi ? mats.wallHi : mats.wallEn} p={[-27, 6, 0]} s={[0.4, 12, 58]} />
      <M m={hindi ? mats.wallHi : mats.wallEn} p={[27, 6, 0]} s={[0.4, 12, 58]} />
      <M m={mats.dark} g={plane} p={[0, 11.7, 0]} s={[58, 58, 1]} r={[Math.PI / 2, 0, 0]} sh={false} />

      {!isProfile ? (
        <>
          {/* YouTube Banner Diorama (centered inside safe-zone) */}
          <M m={mats.dark} p={[0, 0.08, -0.4]} s={[7.8, 0.16, 2.8]} />
          <M m={neon} p={[0, 0.17, 0.98]} s={[7.8, 0.04, 0.04]} sh={false} />
          {/* Center 3D Logo Crest */}
          <group position={[0, 1.15, -0.55]}>
            <M m={mats.dark} p={[0, 0, 0]} s={[3.1, 1.24, 0.16]} />
            <M m={hindi ? mats.bannerHi : mats.bannerEn} g={plane} p={[0, 0, 0.088]} s={[2.95, 1.12, 1]} sh={false} />
          </group>
          {/* Neon Arch Pillars framing the banner */}
          {[-4.2, -2.9, 2.9, 4.2].map((px, i) => (
            <group key={i} position={[px, 2.0, -1.6]}>
              <M m={mats.dark} p={[0, 0, 0]} s={[0.24, 4.0, 0.24]} />
              <M m={i % 2 ? mats.neonPink : neon} p={[0, 0, 0.13]} s={[0.08, 3.8, 0.03]} sh={false} />
            </group>
          ))}
          {/* 3D Channel Story Props flanking the safe-zone */}
          <MiniPlane mats={mats} p={[-3.3, 1.45, -0.3]} r={[0.15, 0.65, -0.18]} />
          <MiniController mats={mats} p={[3.3, 1.35, -0.1]} r={[0.12, -0.45, 0.15]} />
        </>
      ) : (
        <>
          {/* Square Profile Avatar Backdrop directly behind character */}
          <group position={[0, 0.92, -0.95]}>
            <M m={mats.dark} p={[0, 0, 0]} s={[3.6, 3.6, 0.12]} />
            <M m={hindi ? mats.avatarHi : mats.avatarEn} g={plane} p={[0, 0, 0.068]} s={[3.4, 3.4, 1]} sh={false} />
          </group>
          <MiniPlane mats={mats} p={[-1.05, 1.55, -0.45]} r={[0.15, 0.55, -0.2]} />
          <MiniController mats={mats} p={[1.05, 1.48, -0.35]} r={[0.1, -0.45, 0.18]} />
        </>
      )}
    </group>
  );
};
