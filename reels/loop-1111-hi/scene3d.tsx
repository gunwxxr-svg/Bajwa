import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import {drawBrick, drawWood} from '../../engine/look/draw';
import {Car} from '../../engine/kits/downtown/street';
import {cl, pop, shotAt, W} from '../../engine/core/clock';

const INK = '#181420';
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

function fit(g: CanvasRenderingContext2D, text: string, x: number, y: number, px: number, maxW: number, col: string, font = FONT_EN) {
  let fs = px;
  g.font = `900 ${fs}px ${font}`;
  while (g.measureText(text).width > maxW && fs > 13) {
    fs -= 2;
    g.font = `900 ${fs}px ${font}`;
  }
  g.fillStyle = col;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, x, y);
}

// ---------- rich drawn surface textures (10_RICKS_CRAFT: cracks, grain, pattern, zero flat plastic!) ----------
function drawSky(mode: 'night' | 'storm' | 'plaza') {
  const [c, g] = cv(512, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256);
  if (mode === 'storm') {
    gr.addColorStop(0, '#07121a');
    gr.addColorStop(0.55, '#172e3a');
    gr.addColorStop(1, '#2b4752');
  } else if (mode === 'plaza') {
    gr.addColorStop(0, '#2c5ca8');
    gr.addColorStop(0.55, '#8678a8');
    gr.addColorStop(0.84, '#f0a668');
    gr.addColorStop(1, '#ffd998');
  } else {
    gr.addColorStop(0, '#080f24');
    gr.addColorStop(0.52, '#16254a');
    gr.addColorStop(0.84, '#2a426e');
    gr.addColorStop(1, '#3b5882');
  }
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 256);
  if (mode === 'night') {
    g.fillStyle = '#f8f2d8';
    for (let i = 0; i < 65; i++) {
      const sx = (i * 89) % 512;
      const sy = (i * 47) % 140;
      g.fillRect(sx, sy, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
    }
    // pale moon peeking behind mist
    g.fillStyle = 'rgba(255,244,205,0.88)';
    g.beginPath();
    g.arc(390, 54, 20, 0, Math.PI * 2);
    g.fill();
  } else if (mode === 'storm') {
    g.fillStyle = 'rgba(10,20,28,0.65)';
    for (let i = 0; i < 10; i++) {
      g.beginPath();
      g.ellipse(i * 60, 48 + (i % 3) * 18, 65, 24, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  return tx(c);
}

function drawMountainRoad() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#2d323a';
  g.fillRect(0, 0, 512, 512);
  // weathered grain speckles + hairline cracks
  for (let i = 0; i < 380; i++) {
    g.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.14)';
    g.fillRect((i * 73) % 512, (i * 139) % 512, 6 + (i % 6), 3);
  }
  g.strokeStyle = 'rgba(18,20,24,0.6)';
  g.lineWidth = 3;
  for (let k = 0; k < 5; k++) {
    g.beginPath();
    g.moveTo(40 + k * 90, 0);
    g.lineTo(55 + k * 90, 140);
    g.lineTo(35 + k * 90, 310);
    g.stroke();
  }
  // edge white shoulder lines
  g.fillStyle = '#dce0e6';
  g.fillRect(28, 0, 14, 512);
  g.fillRect(470, 0, 14, 512);
  // double dashed yellow center line
  g.fillStyle = '#e8b63a';
  for (let y = 16; y < 512; y += 128) {
    g.fillRect(244, y, 10, 74);
    g.fillRect(258, y, 10, 74);
  }
  const t = tx(c, true);
  t.repeat.set(1, 14);
  return t;
}

function drawCliffRock() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#4c4648';
  g.fillRect(0, 0, 512, 512);
  // layered geological strata + dark cracks
  const tones = ['#5a5354', '#3f393c', '#6a5d58', '#464147', '#353138'];
  for (let y = 0; y < 512; y += 36) {
    g.fillStyle = tones[(y / 36) % tones.length | 0];
    g.beginPath();
    g.moveTo(0, y);
    for (let x = 0; x <= 512; x += 64) {
      g.lineTo(x, y + Math.sin(x * 0.03 + y * 0.1) * 14);
    }
    g.lineTo(512, y + 40);
    g.lineTo(0, y + 40);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(18,14,22,0.5)';
    g.lineWidth = 4;
    g.stroke();
  }
  const t = tx(c, true);
  t.repeat.set(4, 2);
  return t;
}

function drawGrassGround() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#2d4634';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) {
    const x = (i * 83) % 512;
    const y = (i * 151) % 512;
    g.fillStyle = i % 3 === 0 ? '#395a3f' : '#233829';
    g.fillRect(x, y, 8 + (i % 8), 4);
  }
  const t = tx(c, true);
  t.repeat.set(14, 14);
  return t;
}

function drawCobblePlaza() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#8b8378';
  g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) {
    const off = ((y / 32) % 2) * 24;
    for (let x = -24; x < 512; x += 48) {
      const sh = 115 + ((x * 7 + y * 13) & 31);
      g.fillStyle = `rgb(${sh},${sh - 6},${sh - 14})`;
      g.fillRect(x + off + 2, y + 2, 44, 28);
      g.strokeStyle = 'rgba(30,24,20,0.45)';
      g.lineWidth = 3;
      g.strokeRect(x + off + 2, y + 2, 44, 28);
    }
  }
  const t = tx(c, true);
  t.repeat.set(10, 10);
  return t;
}

function drawSign(title: string, sub: string, bg: string, border: string, tc: string, sc: string, hi: boolean) {
  const [c, g] = cv(512, 256);
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = border;
  g.lineWidth = 14;
  g.strokeRect(10, 10, 492, 236);
  fit(g, title, 256, 94, 48, 440, tc, hi ? FONT_HI : FONT_EN);
  fit(g, sub, 256, 174, 26, 440, sc, hi ? FONT_HI : FONT_EN);
  return tx(c);
}

function drawClock1111() {
  const [c, g] = cv(512, 256);
  g.fillStyle = '#0e141c';
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = '#ff4444';
  g.lineWidth = 12;
  g.strokeRect(10, 10, 492, 236);
  fit(g, '11:11', 256, 118, 128, 460, '#ff4d4d', FONT_EN);
  fit(g, 'PM  •  7 SEC STOP', 256, 206, 26, 440, '#ffd466', FONT_EN);
  return tx(c);
}

function drawWatchFace() {
  const [c, g] = cv(256, 256);
  g.fillStyle = '#18202c';
  g.beginPath();
  g.arc(128, 128, 120, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#d9b458';
  g.lineWidth = 14;
  g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.strokeStyle = '#f2efe4';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(128 + Math.cos(a) * 90, 128 + Math.sin(a) * 90);
    g.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106);
    g.stroke();
  }
  fit(g, '11:11', 128, 128, 62, 180, '#ff5555', FONT_EN);
  return tx(c);
}

function drawCCTVFotage(hi: boolean, shift: number) {
  const [c, g] = cv(640, 420);
  g.fillStyle = '#0c1f1a';
  g.fillRect(0, 0, 640, 420);
  // green CRT scanlines
  g.fillStyle = 'rgba(110,255,180,0.06)';
  for (let y = 0; y < 420; y += 6) g.fillRect(0, y, 640, 2);
  // cliff shoulder (fixed) on left
  g.fillStyle = '#2d453d';
  g.fillRect(0, 0, 170, 420);
  // sliding asphalt road strip (animated horizontally!)
  const rx = 185 + shift * 85;
  g.fillStyle = '#253533';
  g.fillRect(rx, 0, 250, 420);
  g.fillStyle = '#75ffb8';
  for (let y = 16; y < 420; y += 64) g.fillRect(rx + 120, y, 10, 34);
  // man standing STILL on firm shoulder beside the sliding road!
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(146, 200, 18, 0, Math.PI * 2);
  g.fill();
  g.fillRect(134, 218, 24, 48);
  // HUD overlay
  g.fillStyle = '#ff4242';
  g.beginPath();
  g.arc(38, 36, 10, 0, Math.PI * 2);
  g.fill();
  fit(g, 'REC  CAM-02  11:11:04 PM', 220, 38, 22, 340, '#9dffcb', FONT_EN);
  fit(g, hi ? 'सड़क खुद खिसक रही है →' : 'ROAD IS SLIDING →', 420, 376, 24, 380, '#ffe36b', hi ? FONT_HI : FONT_EN);
  fit(g, hi ? 'आदमी किनारे खड़ा था!' : 'MAN STOOD BESIDE IT', 165, 326, 18, 220, '#85ffd0', hi ? FONT_HI : FONT_EN);
  g.strokeStyle = '#6bffb8';
  g.lineWidth = 8;
  g.strokeRect(6, 6, 628, 408);
  return tx(c);
}

function drawCountBadge(n: number) {
  const [c, g] = cv(192, 192);
  g.fillStyle = '#181420';
  g.beginPath();
  g.arc(96, 96, 86, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#ffcf48';
  g.lineWidth = 12;
  g.stroke();
  fit(g, String(n), 96, 102, 98, 130, '#ffe36b', FONT_EN);
  return tx(c);
}

function drawGlowPool() {
  const [c, g] = cv(128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,220,145,0.65)');
  gr.addColorStop(0.5, 'rgba(255,190,100,0.22)');
  gr.addColorStop(1, 'rgba(255,180,80,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return tx(c);
}

export const useLoop1111Mats = (lang: 'hi' | 'en') =>
  useMemo(() => {
    const T = (o: THREE.MeshToonMaterialParameters) => lookToon(o);
    const hi = lang === 'hi';
    return {
      lang,
      skyNight: new THREE.MeshBasicMaterial({map: drawSky('night'), side: THREE.BackSide, fog: false}),
      skyStorm: new THREE.MeshBasicMaterial({map: drawSky('storm'), side: THREE.BackSide, fog: false}),
      skyPlaza: new THREE.MeshBasicMaterial({map: drawSky('plaza'), side: THREE.BackSide, fog: false}),
      road: T({map: drawMountainRoad()}),
      cliff: T({map: drawCliffRock()}),
      grass: T({map: drawGrassGround()}),
      plaza: T({map: drawCobblePlaza()}),
      brick: T({map: drawBrick('#8a4b38', '#4a3d38')}),
      wood: T({map: drawWood('#7a5130')}),
      pineDark: T({color: '#1e4230'}),
      pineMid: T({color: '#2c5b40'}),
      bark: T({color: '#4f3524'}),
      steel: T({color: '#6b7584'}),
      darkSteel: T({color: '#222832'}),
      concrete: T({color: '#737982'}),
      villageWall: T({color: '#cfc3a8'}),
      villageRoof: T({color: '#7c362c'}),
      busYellow: T({color: '#e6b22e'}),
      busNavy: T({color: '#243c64'}),
      skin: T({color: '#fffdf8'}),
      handInk: T({color: INK}),
      cuff: T({color: '#2c3448'}),
      goldTip: new THREE.MeshBasicMaterial({color: new THREE.Color(1.9, 1.45, 0.35)}),
      amberGlow: new THREE.MeshBasicMaterial({color: new THREE.Color(1.9, 1.38, 0.55)}),
      redGlow: new THREE.MeshBasicMaterial({color: new THREE.Color(1.95, 0.25, 0.25)}),
      blueGlow: new THREE.MeshBasicMaterial({color: new THREE.Color(0.28, 0.8, 2.0)}),
      windowWarm: new THREE.MeshBasicMaterial({color: '#ffdf88'}),
      lampBeam: new THREE.MeshBasicMaterial({color: '#fff1c2', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide}),
      lampPool: new THREE.MeshBasicMaterial({map: drawGlowPool(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false}),
      rain: new THREE.MeshBasicMaterial({color: '#a8dcf0', transparent: true, opacity: 0.52}),
      dust: new THREE.MeshBasicMaterial({color: '#9a8e7e', transparent: true, opacity: 0.5}),
      crackGlow: new THREE.MeshBasicMaterial({color: new THREE.Color(1.95, 0.55, 0.2)}),
      waveGlow: new THREE.MeshBasicMaterial({color: new THREE.Color(0.35, 1.85, 1.55)}),
      tireMark: new THREE.MeshBasicMaterial({color: '#101216', transparent: true, opacity: 0.78}),
      clock1111: new THREE.MeshBasicMaterial({map: drawClock1111()}),
      watchFace: new THREE.MeshBasicMaterial({map: drawWatchFace()}),
      barrier: T({map: drawSign(hi ? 'सड़क बंद • 7 सेकंड' : 'ROAD CLOSED • 7 SEC', hi ? 'कोई गाड़ी नहीं' : 'NO CARS • 11:11 PM', '#d8362a', '#ffffff', '#ffffff', '#ffe36b', hi)}),
      warnSign: new THREE.MeshBasicMaterial({map: drawSign(hi ? 'चेतावनी!' : 'WARNING!', hi ? 'सड़क रोकना मना है' : 'DO NOT BLOCK ROAD', '#e8b62e', '#1a1a1a', '#1a1a1a', '#a81c1c', hi)}),
      mayorSign: new THREE.MeshBasicMaterial({map: drawSign(hi ? 'सड़क हमेशा खुली!' : 'ROAD OPEN FOREVER!', hi ? 'चौकीदार बर्खास्त' : 'FIRED BY MAYOR', '#3a1a22', '#ffe066', '#ffe36b', '#ff8080', hi)}),
      townBanner: new THREE.MeshBasicMaterial({map: drawSign(hi ? 'टाउन हॉल' : 'TOWN HALL', hi ? 'गांव पंचायत' : 'VALLEY VILLAGE', '#26384d', '#e6b84c', '#ffffff', '#ffd86b', hi)}),
      busBanner: new THREE.MeshBasicMaterial({map: drawSign('EXPRESS', hi ? 'गांव बस' : 'VILLAGE PASS', '#182438', '#f2c23e', '#ffe066', '#ffffff', hi)}),
      cctvMid: new THREE.MeshBasicMaterial({map: drawCCTVFotage(hi, 0.35)}),
      cctvFar: new THREE.MeshBasicMaterial({map: drawCCTVFotage(hi, 0.92)}),
      countBadges: [1, 2, 3, 4, 5, 6, 7].map((n) => new THREE.MeshBasicMaterial({map: drawCountBadge(n)})),
      glass: new THREE.MeshBasicMaterial({color: '#9ad8eb', transparent: true, opacity: 0.45}),
    };
  }, [lang]);

export type Loop1111Mats = ReturnType<typeof useLoop1111Mats>;

// ---------- DETAILED 3D REUSABLE COMPONENTS ----------

/** Detailed articulated 3D twin hands explicitly raising & counting 1..7 fingers! */
const SevenFingers3D: React.FC<{mats: Loop1111Mats; count: number; pos: [number, number, number]; scale?: number}> = ({
  mats,
  count,
  pos,
  scale = 1,
}) => {
  const c = Math.max(1, Math.min(7, Math.round(count)));
  // Left hand raises up to 5 fingers (thumb..pinky), Right hand raises fingers 6..7 (index + middle)
  const leftUp = [c >= 1, c >= 2, c >= 3, c >= 4, c >= 5];
  const rightUp = [false, c >= 6, c >= 7, false, false];
  const renderHand = (side: -1 | 1, up: boolean[], hx: number) => (
    <group position={[hx, 0, 0]} scale={[side === -1 ? 1 : -1, 1, 1]}>
      {/* Wrist cuff + palm outline */}
      <mesh position={[0, -0.44, 0]} material={mats.cuff}><cylinderGeometry args={[0.17, 0.19, 0.24, 12]} /></mesh>
      <mesh position={[0, -0.02, -0.02]} material={mats.handInk}><boxGeometry args={[0.48, 0.56, 0.14]} /></mesh>
      <mesh position={[0, -0.02, 0.01]} material={mats.skin}><boxGeometry args={[0.42, 0.5, 0.12]} /></mesh>
      {/* 5 articulated fingers (index, middle, ring, pinky + thumb) */}
      {[
        {x: -0.27, y: -0.02, rot: 0.48, len: 0.34, idx: 0}, // thumb
        {x: -0.15, y: 0.38, rot: 0.12, len: 0.44, idx: 1},  // index
        {x: -0.04, y: 0.44, rot: 0.02, len: 0.5, idx: 2},   // middle
        {x: 0.07, y: 0.41, rot: -0.06, len: 0.45, idx: 3},  // ring
        {x: 0.17, y: 0.34, rot: -0.16, len: 0.36, idx: 4},  // pinky
      ].map(({x, y, rot, len, idx}) => {
        const raised = up[idx];
        return (
          <group
            key={idx}
            position={[x, raised ? y : 0.12, raised ? 0 : 0.08]}
            rotation={[raised ? 0 : 1.35, 0, raised ? rot : rot * 0.2]}
          >
            <mesh material={mats.handInk}><cylinderGeometry args={[0.048, 0.052, len + 0.04, 10]} /></mesh>
            <mesh position={[0, 0, 0.015]} material={mats.skin}><cylinderGeometry args={[0.036, 0.04, len, 10]} /></mesh>
            {raised && (
              <mesh position={[0, len * 0.5, 0.01]} material={mats.goldTip}>
                <sphereGeometry args={[0.044, 10, 8]} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
  return (
    <group position={pos} scale={scale}>
      {renderHand(-1, leftUp, -0.46)}
      {renderHand(1, rightUp, 0.46)}
      {/* Floating glowing numeric counter badge 1..7 */}
      <mesh position={[0, -0.12, 0.16]} material={mats.countBadges[c - 1]}>
        <circleGeometry args={[0.28, 20]} />
      </mesh>
    </group>
  );
};

/** Layered Pine Tree for realistic distant mountain slopes */
const PineTree: React.FC<{mats: Loop1111Mats; p: [number, number, number]; s?: number}> = ({mats, p, s = 1}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.9, 0]} material={mats.bark}><cylinderGeometry args={[0.16, 0.26, 1.8, 7]} /></mesh>
    <mesh position={[0, 2.1, 0]} material={mats.pineDark}><coneGeometry args={[1.35, 2.3, 8]} /></mesh>
    <mesh position={[0, 3.25, 0]} material={mats.pineMid}><coneGeometry args={[1.05, 2.0, 8]} /></mesh>
    <mesh position={[0, 4.2, 0]} material={mats.pineDark}><coneGeometry args={[0.7, 1.6, 8]} /></mesh>
  </group>
);

/** Distant Gabled Village Cluster visible far down the mountain road (matches Hardeep ref frame 2!) */
const DistantVillage: React.FC<{mats: Loop1111Mats}> = ({mats}) => (
  <group position={[1.5, 0, -40]}>
    {[[-5.5, 0, 2.8, 2.6], [-1.8, -4.5, 3.2, 2.8], [3.6, -2.5, 3.0, 2.7], [7.2, 1.5, 2.9, 2.5], [0.5, -8.5, 3.6, 3.0], [-4.8, -8.2, 2.6, 2.4]].map(
      ([x, z, w, h], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, h / 2, 0]} material={mats.villageWall}><boxGeometry args={[w, h, w]} /></mesh>
          <mesh position={[0, h + 0.85, 0]} rotation={[0, Math.PI / 4, 0]} material={mats.villageRoof}><coneGeometry args={[w * 0.82, 1.75, 4]} /></mesh>
          <mesh position={[0, h * 0.52, w * 0.51]} material={mats.windowWarm}><planeGeometry args={[0.65, 0.65]} /></mesh>
        </group>
      ),
    )}
    {/* Tall village church / clock tower spire silhouette */}
    <group position={[2.2, 0, -11.5]}>
      <mesh position={[0, 4.2, 0]} material={mats.villageWall}><boxGeometry args={[2.6, 8.4, 2.6]} /></mesh>
      <mesh position={[0, 10.2, 0]} rotation={[0, Math.PI / 4, 0]} material={mats.villageRoof}><coneGeometry args={[2.1, 3.8, 4]} /></mesh>
      <mesh position={[0, 6.2, 1.32]} material={mats.windowWarm}><planeGeometry args={[1.0, 1.4]} /></mesh>
    </group>
  </group>
);

/** Vast 120m Mountain Pass Environment — winding road, cliffs, trees, utility poles, streetlamps, distant village */
const MountainPassValley: React.FC<{
  mats: Loop1111Mats;
  storm?: boolean;
  crackGlow?: number;
  withVillage?: boolean;
  roadShift?: number;
}> = ({mats, storm = false, crackGlow = 0, withVillage = true, roadShift = 0}) => (
  <group>
    <mesh material={storm ? mats.skyStorm : mats.skyNight}><sphereGeometry args={[72, 24, 16]} /></mesh>
    {/* Wide valley terrain base */}
    <mesh position={[0, -0.08, -18]} rotation={[-Math.PI / 2, 0, 0]} material={mats.grass} receiveShadow>
      <planeGeometry args={[140, 140]} />
    </mesh>
    {/* Long asphalt mountain pass road stretching 110m into mist */}
    <group position={[roadShift, 0, -22]}>
      <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.road} receiveShadow>
        <planeGeometry args={[6.4, 110]} />
      </mesh>
      {/* Guardrails on both sides */}
      {[-3.45, 3.45].map((x, s) => (
        <group key={s} position={[x, 0, 0]}>
          <mesh position={[0, 0.72, 0]} material={mats.steel}><boxGeometry args={[0.14, 0.22, 100]} /></mesh>
          {Array.from({length: 14}).map((_, i) => (
            <mesh key={i} position={[0, 0.38, -32 + i * 5.2]} material={mats.darkSteel}><boxGeometry args={[0.16, 0.76, 0.16]} /></mesh>
          ))}
        </group>
      ))}
    </group>

    {/* Massive towering rocky cliff wall along left side */}
    {[-4, -14, -24, -36, -48].map((z, i) => (
      <group key={i} position={[-11.5 - (i % 2) * 2.2, 0, z]}>
        <mesh position={[0, 8.5 + (i % 3) * 2.5, 0]} rotation={[0, 0.12 * i, 0.08]} material={mats.cliff} castShadow>
          <boxGeometry args={[12, 18 + (i % 3) * 5, 13]} />
        </mesh>
        <mesh position={[3.5, 16 + (i % 2) * 3, 0]} rotation={[0, 0.4, 0]} material={mats.cliff}>
          <coneGeometry args={[7.5, 11, 5]} />
        </mesh>
      </group>
    ))}
    {/* Distant mountain backdrop peaks closing the horizon */}
    {[[-18, -58, 16, 26], [4, -62, 19, 31], [26, -56, 17, 24]].map(([x, z, r, h], i) => (
      <mesh key={i} position={[x, h * 0.45, z]} material={mats.cliff}><coneGeometry args={[r, h, 5]} /></mesh>
    ))}

    {/* Animated glowing geological mountain fault crack */}
    {crackGlow > 0.01 && (
      <group position={[-5.4, 3.2, -5.5]} rotation={[0, 0.25, 0.15]} scale={[1 + crackGlow * 1.4, 1, 1]}>
        <mesh material={mats.crackGlow}><boxGeometry args={[0.16, 5.5, 0.16]} /></mesh>
        <mesh position={[0.25, -1.1, 0]} rotation={[0, 0, -0.35]} material={mats.crackGlow}><boxGeometry args={[0.14, 2.8, 0.14]} /></mesh>
      </group>
    )}

    {/* Pine forest lining both slopes & far valley */}
    {[
      [-6.8, -9, 1.15], [-7.5, -18, 1.3], [-6.5, -28, 1.0],
      [6.2, -6, 1.05], [7.8, -12, 1.4], [6.8, -20, 1.2], [9.5, -24, 1.5], [7.2, -31, 1.15],
      [11.5, -15, 1.4], [13.2, -28, 1.6], [8.8, 3.5, 1.2], [-7.2, 2.5, 1.1],
    ].map(([x, z, s], i) => (
      <PineTree key={i} mats={mats} p={[x, 0, z]} s={s} />
    ))}

    {/* Streetlamps + Additive Light Pools (ZIP 11_VIDEO4_LESSONS!) + Utility Poles */}
    {[-2.5, -13.5, -25.5].map((z, i) => (
      <group key={i} position={[4.1, 0, z]}>
        <mesh position={[0, 2.6, 0]} material={mats.darkSteel}><cylinderGeometry args={[0.09, 0.13, 5.2, 8]} /></mesh>
        <mesh position={[-0.75, 5.05, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.darkSteel}><cylinderGeometry args={[0.06, 0.06, 1.5, 8]} /></mesh>
        <mesh position={[-1.4, 4.92, 0]} material={mats.amberGlow}><sphereGeometry args={[0.2, 10, 10]} /></mesh>
        <mesh position={[-1.4, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.lampPool}>
          <planeGeometry args={[5.8, 5.8]} />
        </mesh>
      </group>
    ))}

    {/* Foreground rock & parallax edge dressing */}
    {[[-3.9, 2.8, 0.45], [4.3, 2.6, 0.38], [-4.4, -1.6, 0.55]].map(([x, z, s], i) => (
      <mesh key={i} position={[x, s * 0.4, z]} material={mats.cliff}><dodecahedronGeometry args={[s, 0]} /></mesh>
    ))}

    {withVillage && <DistantVillage mats={mats} />}
  </group>
);

/** Extruded detailed 3D Passenger Coach Bus with glowing headlights & passenger windows */
const PassengerBus3D: React.FC<{mats: Loop1111Mats; p: [number, number, number]; ry?: number; braking?: boolean}> = ({
  mats,
  p,
  ry = 0,
  braking = false,
}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh position={[0, 1.48, 0]} material={mats.busYellow} castShadow><boxGeometry args={[2.55, 2.3, 7.6]} /></mesh>
    <mesh position={[0, 0.92, 0]} material={mats.busNavy}><boxGeometry args={[2.6, 0.72, 7.65]} /></mesh>
    {/* Lit passenger window strip */}
    {[-2.4, -1.1, 0.2, 1.5, 2.7].map((z, i) => (
      <React.Fragment key={i}>
        <mesh position={[1.31, 1.9, z]} material={mats.windowWarm}><planeGeometry args={[1.05, 0.82]} /></mesh>
        <mesh position={[-1.31, 1.9, z]} rotation={[0, Math.PI, 0]} material={mats.windowWarm}><planeGeometry args={[1.05, 0.82]} /></mesh>
      </React.Fragment>
    ))}
    {/* Front windshield + destination board + headlights */}
    <mesh position={[0, 1.85, 3.82]} material={mats.glass}><planeGeometry args={[2.2, 1.05]} /></mesh>
    <mesh position={[0, 2.48, 3.82]} material={mats.busBanner}><planeGeometry args={[1.55, 0.42]} /></mesh>
    {[-0.85, 0.85].map((x, i) => (
      <group key={i} position={[x, 0.72, 3.84]}>
        <mesh material={mats.amberGlow}><circleGeometry args={[0.2, 14]} /></mesh>
        <mesh position={[0, -0.1, 3.4]} rotation={[Math.PI / 2, 0, 0]} material={mats.lampBeam}>
          <coneGeometry args={[1.45, 6.8, 12, 1, true]} />
        </mesh>
      </group>
    ))}
    {braking && [-0.95, 0.95].map((x, i) => (
      <mesh key={i} position={[x, 0.85, -3.84]} material={mats.redGlow}><boxGeometry args={[0.45, 0.22, 0.08]} /></mesh>
    ))}
    {/* Wheels */}
    {[-1.28, 1.28].map((x, i) =>
      [-2.3, 2.3].map((z, j) => (
        <mesh key={`${i}-${j}`} position={[x, 0.48, z]} rotation={[0, 0, Math.PI / 2]} material={mats.handInk}>
          <cylinderGeometry args={[0.48, 0.48, 0.34, 16]} />
        </mesh>
      )),
    )}
  </group>
);

const RainStreaks: React.FC<{mats: Loop1111Mats; f: number}> = ({mats, f}) => (
  <group>
    {Array.from({length: 26}).map((_, i) => {
      const x = ((i * 1.9 + f * 0.22) % 14) - 7;
      const y = 9 - ((i * 2.3 + f * 0.55) % 9.5);
      const z = -6 + (i % 5) * 2.6;
      return (
        <mesh key={i} position={[x, y, z]} rotation={[0, 0, -0.3]} material={mats.rain}>
          <boxGeometry args={[0.025, 1.35, 0.025]} />
        </mesh>
      );
    })}
  </group>
);

export const Loop1111World: React.FC<{mats: Loop1111Mats; f: number}> = ({mats, f}) => {
  const s = shotAt(f);
  const lf = s.lf;
  const hi = mats.lang === 'hi';

  // Shot 1: Hook 11:11 — Distant Mountain Village Pass, Barricade, Clock, 7-Finger Count
  if (s.name === 'hook_1111') {
    const wSeven = W('hook_1111', hi ? 'गिनता' : 'seven');
    const cNum = 1 + Math.min(6, Math.floor((Math.max(0, lf - (wSeven - 35)) / 7)));
    return (
      <group>
        <MountainPassValley mats={mats} crackGlow={0.3} />
        {/* Striped Road Closed Barricade */}
        <group position={[0, 0, -0.35]}>
          <mesh position={[-1.4, 0.52, 0]} material={mats.darkSteel}><boxGeometry args={[0.12, 1.04, 0.12]} /></mesh>
          <mesh position={[1.4, 0.52, 0]} material={mats.darkSteel}><boxGeometry args={[0.12, 1.04, 0.12]} /></mesh>
          <mesh position={[0, 0.85, 0]} material={mats.barrier}><boxGeometry args={[3.1, 0.65, 0.12]} /></mesh>
        </group>
        {/* Towering 11:11 PM Digital Roadside Clock */}
        <group position={[-2.95, 0, -3.2]}>
          <mesh position={[0, 1.8, 0]} material={mats.darkSteel}><cylinderGeometry args={[0.1, 0.14, 3.6, 10]} /></mesh>
          <mesh position={[0, 3.55, 0]} material={mats.darkSteel}><boxGeometry args={[2.3, 1.25, 0.22]} /></mesh>
          <mesh position={[0, 3.55, 0.12]} material={mats.clock1111}><planeGeometry args={[2.1, 1.06]} /></mesh>
        </group>
        {/* 3D Articulated Twin Hands Counting 1..7 */}
        <SevenFingers3D mats={mats} count={cNum} pos={[0, 2.55, 1.15]} scale={1.15} />
      </group>
    );
  }

  // Shot 2: Police Chief Drives Out (reuses ZIP's extruded beveled <Car>!)
  if (s.name === 'confront') {
    const flashRed = Math.floor(f / 6) % 2 === 0;
    return (
      <group>
        <MountainPassValley mats={mats} />
        {/* Zip's Classic Extruded 3D Police Cruiser + Flashing Lightbar */}
        <group position={[-2.15, 0, -2.0]} rotation={[0, 0.35, 0]}>
          <Car c={{p: [0, 0, 0], col: '#1f2e4c', ry: 0, driver: '#222b44'}} />
          <mesh position={[-0.25, 1.78, 0]} material={flashRed ? mats.redGlow : mats.darkSteel}><boxGeometry args={[0.38, 0.14, 0.24]} /></mesh>
          <mesh position={[0.25, 1.78, 0]} material={!flashRed ? mats.blueGlow : mats.darkSteel}><boxGeometry args={[0.38, 0.14, 0.24]} /></mesh>
        </group>
        <group position={[1.95, 0, -0.4]}>
          <mesh position={[0, 0.85, 0]} material={mats.barrier}><boxGeometry args={[2.4, 0.58, 0.12]} /></mesh>
        </group>
      </group>
    );
  }

  // Shot 3: Warning Signs, CCTV Camera Poles & Officers Helping Count 1..7
  if (s.name === 'cameras') {
    const wThu = W('cameras', hi ? 'गुरुवार' : 'Thursday');
    const cNum = lf >= wThu ? 1 + Math.min(6, Math.floor((lf - wThu) / 5)) : 3;
    const blink = Math.floor(f / 10) % 2 === 0;
    return (
      <group>
        <MountainPassValley mats={mats} />
        {/* Warning sign post */}
        <group position={[-2.9, 0, -1.6]}>
          <mesh position={[0, 1.35, 0]} material={mats.steel}><cylinderGeometry args={[0.07, 0.08, 2.7, 10]} /></mesh>
          <mesh position={[0, 2.45, 0.08]} material={mats.warnSign}><planeGeometry args={[1.65, 0.92]} /></mesh>
        </group>
        {/* CCTV camera pole with blinking red REC indicator */}
        <group position={[2.8, 0, -1.6]}>
          <mesh position={[0, 1.75, 0]} material={mats.darkSteel}><cylinderGeometry args={[0.08, 0.1, 3.5, 10]} /></mesh>
          <mesh position={[-0.35, 3.35, 0.2]} rotation={[0.28, -0.5, 0]} material={mats.steel}><boxGeometry args={[0.62, 0.3, 0.32]} /></mesh>
          {blink && <mesh position={[-0.66, 3.35, 0.34]} material={mats.redGlow}><sphereGeometry args={[0.07, 8, 8]} /></mesh>}
        </group>
        <SevenFingers3D mats={mats} count={cNum} pos={[0, 2.7, 1.0]} scale={1.1} />
      </group>
    );
  }

  // Shot 4: Village Town Hall Plaza (Mayor Furious, Road Open Forever!)
  if (s.name === 'mayor') {
    return (
      <group>
        <mesh material={mats.skyPlaza}><sphereGeometry args={[68, 24, 16]} /></mesh>
        <mesh position={[0, -0.02, -8]} rotation={[-Math.PI / 2, 0, 0]} material={mats.plaza} receiveShadow>
          <planeGeometry args={[120, 120]} />
        </mesh>
        {/* Brick Village Town Hall Facade + Columns + Decree Banner */}
        <group position={[0, 0, -6.2]}>
          <mesh position={[0, 4.2, 0]} material={mats.brick}><boxGeometry args={[14, 8.4, 3.5]} /></mesh>
          <mesh position={[0, 0.35, 2.4]} material={mats.concrete}><boxGeometry args={[10.5, 0.7, 2.2]} /></mesh>
          {[-4.2, -1.4, 1.4, 4.2].map((x, i) => (
            <mesh key={i} position={[x, 3.1, 2.1]} material={mats.villageWall}><cylinderGeometry args={[0.32, 0.38, 5.2, 12]} /></mesh>
          ))}
          <mesh position={[0, 6.2, 1.82]} material={mats.townBanner}><planeGeometry args={[5.4, 1.8]} /></mesh>
          <mesh position={[0, 3.6, 1.82]} material={mats.mayorSign}><planeGeometry args={[4.2, 1.6]} /></mesh>
        </group>
        {/* Surrounding distant village cottages */}
        <DistantVillage mats={mats} />
      </group>
    );
  }

  // Shot 5: Storm Mountain Bus + Fleeing Animals Running Away From Cliff!
  if (s.name === 'storm_bus') {
    const busZ = -18 + cl(lf / 240) * 12;
    const animRun = (lf * 0.08) % 8;
    return (
      <group>
        <MountainPassValley mats={mats} storm crackGlow={0.75} />
        <RainStreaks mats={mats} f={f} />
        <PassengerBus3D mats={mats} p={[0.3, 0, busZ]} ry={0.04} />
        {/* Articulated fleeing mountain deer running RIGHT away from the cliff */}
        {[0, 1.6, 3.1].map((off, i) => (
          <group key={i} position={[-3.5 + animRun + off * 0.6, 0.35 + Math.abs(Math.sin(f * 0.25 + i)) * 0.28, -2.5 + i * 1.4]} rotation={[0, Math.PI / 2, 0]}>
            <mesh position={[0, 0.42, 0]} material={mats.wood}><boxGeometry args={[0.36, 0.38, 0.92]} /></mesh>
            <mesh position={[0, 0.72, 0.48]} material={mats.wood}><sphereGeometry args={[0.22, 10, 8]} /></mesh>
            <mesh position={[-0.12, 0.14, 0.32]} material={mats.bark}><cylinderGeometry args={[0.05, 0.05, 0.45, 6]} /></mesh>
            <mesh position={[0.12, 0.14, -0.32]} material={mats.bark}><cylinderGeometry args={[0.05, 0.05, 0.45, 6]} /></mesh>
          </group>
        ))}
      </group>
    );
  }

  // Shot 6: Man Standing Alone — NO Signs, NO Police, Just 7 Fingers Raised -> Bus Slams Brakes!
  if (s.name === 'seven_fingers') {
    const wBrakes = W('seven_fingers', hi ? 'ब्रेक' : 'brakes');
    const braking = lf >= wBrakes;
    const busZ = braking ? -5.8 : -11.5 + cl(lf / Math.max(1, wBrakes)) * 5.7;
    return (
      <group>
        <MountainPassValley mats={mats} storm crackGlow={0.9} />
        <RainStreaks mats={mats} f={f} />
        <PassengerBus3D mats={mats} p={[0.1, 0, busZ]} braking={braking} />
        <SevenFingers3D mats={mats} count={7} pos={[0, 2.75, 1.15]} scale={1.32} />
      </group>
    );
  }

  // Shot 7: Massive Mountain Landslide Collapsing — Bus Stops Inches Away!
  if (s.name === 'collapse') {
    const wBury = W('collapse', hi ? 'चट्टानें' : 'bury');
    const fall = cl(lf / Math.max(20, wBury));
    return (
      <group>
        <MountainPassValley mats={mats} storm crackGlow={1.0} />
        <RainStreaks mats={mats} f={f} />
        <PassengerBus3D mats={mats} p={[0.15, 0, 2.4]} ry={-0.06} braking />
        {/* Massive tumbling rockslide burying the asphalt road inches from the bus! */}
        {Array.from({length: 22}).map((_, i) => {
          const tx0 = -3.0 + (i % 5) * 1.4;
          const tz0 = -2.2 - Math.floor(i / 5) * 1.25;
          const ty = Math.max(0.55 + (i % 3) * 0.45, 11.5 * (1 - fall) + (i % 4) * 1.2);
          return (
            <mesh key={i} position={[tx0, ty, tz0]} rotation={[fall * i, fall * 1.5, i * 0.4]} material={mats.cliff} castShadow>
              <dodecahedronGeometry args={[0.85 + (i % 3) * 0.35, 0]} />
            </mesh>
          );
        })}
        {/* Billowing dust clouds */}
        {fall > 0.35 && [-2.0, 0, 2.0].map((x, i) => (
          <mesh key={i} position={[x, 1.6 + fall * 1.2, -3.0]} material={mats.dust}>
            <sphereGeometry args={[1.6 + fall * 0.8, 12, 10]} />
          </mesh>
        ))}
      </group>
    );
  }

  // Shot 8: Watch Says 11:11 + Fresh Tire Marks Behind
  if (s.name === 'watch_1111') {
    const wWatch = W('watch_1111', hi ? 'घड़ी' : 'watch');
    const pWatch = lf >= wWatch ? pop((lf - wWatch) / 10) : 0;
    return (
      <group>
        <MountainPassValley mats={mats} storm={false} crackGlow={0.6} />
        {/* Rock pile behind */}
        {[-2.2, 0, 2.2].map((x, i) => (
          <mesh key={i} position={[x, 1.2, -5.8]} material={mats.cliff}><dodecahedronGeometry args={[1.5, 0]} /></mesh>
        ))}
        {/* Curved fresh black tire skid marks */}
        {[-0.85, 0.85].map((x, i) => (
          <mesh key={i} position={[x, 0.02, 2.5]} rotation={[-Math.PI / 2, 0, 0.14]} material={mats.tireMark}>
            <planeGeometry args={[0.38, 7.5]} />
          </mesh>
        ))}
        {/* Detailed floating 3D wristwatch showing 11:11 */}
        {pWatch > 0.02 && (
          <group position={[-0.1, 2.55, 0.8]} scale={pWatch}>
            <mesh material={mats.darkSteel}><cylinderGeometry args={[0.85, 0.85, 0.16, 24]} /></mesh>
            <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.watchFace}><circleGeometry args={[0.76, 24]} /></mesh>
          </group>
        )}
      </group>
    );
  }

  // Shot 9: Widening Mountain Crack & Acoustic Tremor Waves in Silence
  if (s.name === 'crack_listen') {
    const wave = (f * 0.08) % 1;
    return (
      <group>
        <MountainPassValley mats={mats} crackGlow={1.0} />
        {/* Acoustic sound-wave vibration rings radiating from the asphalt crack */}
        {[0, 0.33, 0.66].map((off, i) => {
          const r = ((wave + off) % 1) * 3.8 + 0.4;
          return (
            <mesh key={i} position={[0, 0.05, 0.4]} rotation={[-Math.PI / 2, 0, 0]} material={mats.waveGlow}>
              <ringGeometry args={[r, r + 0.1, 32]} />
            </mesh>
          );
        })}
      </group>
    );
  }

  // Shot 10: Security Room CRT Monitor Showing Road Sliding Sideways While Man Stands BESIDE It!
  if (s.name === 'cctv_reveal') {
    const wMove = W('cctv_reveal', hi ? 'खिसक' : 'moving');
    const shifted = lf >= wMove;
    return (
      <group>
        {/* Enclosed Security Control Room (brick walls, warm desk lamp, binders) */}
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.wood} receiveShadow>
          <planeGeometry args={[58, 58]} />
        </mesh>
        <mesh position={[0, 12.0, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.darkSteel}><planeGeometry args={[58, 58]} /></mesh>
        <mesh position={[0, 6.0, -24]} material={mats.brick}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[0, 6.0, 24]} rotation={[0, Math.PI, 0]} material={mats.brick}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[-24, 6.0, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.brick}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[24, 6.0, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.brick}><planeGeometry args={[58, 12]} /></mesh>

        {/* Giant Green-Phosphor CCTV Monitor */}
        <group position={[0, 2.55, -2.5]}>
          <mesh material={mats.darkSteel}><boxGeometry args={[4.4, 3.0, 0.4]} /></mesh>
          <mesh position={[0, 0, 0.22]} material={shifted ? mats.cctvFar : mats.cctvMid}><planeGeometry args={[4.0, 2.65]} /></mesh>
        </group>
        {/* Control console desk */}
        <mesh position={[0, 0.48, -1.6]} material={mats.darkSteel}><boxGeometry args={[5.2, 0.96, 0.95]} /></mesh>
      </group>
    );
  }

  // Shot 11: Seamless Loop Bridge — Road Sliding + 7 Fingers Raised -> Matches Shot 1 Silhouette!
  return (
    <group>
      <MountainPassValley mats={mats} crackGlow={0.85} roadShift={0.85} />
      <group position={[-2.95, 0, -3.2]}>
        <mesh position={[0, 1.8, 0]} material={mats.darkSteel}><cylinderGeometry args={[0.1, 0.14, 3.6, 10]} /></mesh>
        <mesh position={[0, 3.55, 0]} material={mats.darkSteel}><boxGeometry args={[2.3, 1.25, 0.22]} /></mesh>
        <mesh position={[0, 3.55, 0.12]} material={mats.clock1111}><planeGeometry args={[2.1, 1.06]} /></mesh>
      </group>
      <SevenFingers3D mats={mats} count={7} pos={[0, 2.55, 1.15]} scale={1.15} />
    </group>
  );
};
