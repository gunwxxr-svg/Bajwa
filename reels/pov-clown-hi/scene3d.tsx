import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import {pop, shotAt, W} from '../../engine/core/clock';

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

function fit(g: CanvasRenderingContext2D, text: string, x: number, y: number, px: number, maxW: number, col: string, font = FONT_EN) {
  let fs = px;
  g.font = `900 ${fs}px ${font}`;
  while (g.measureText(text).width > maxW && fs > 14) {
    fs -= 2;
    g.font = `900 ${fs}px ${font}`;
  }
  g.fillStyle = col;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, x, y);
}

function drawLoungeWall() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#322b52';
  g.fillRect(0, 0, 512, 360);
  g.fillStyle = 'rgba(255,255,255,0.06)';
  for (let x = 0; x < 512; x += 48) g.fillRect(x, 0, 10, 360);
  g.fillStyle = '#5a3a28';
  g.fillRect(0, 360, 512, 152);
  const t = tx(c, true);
  t.repeat.set(6, 1);
  return t;
}

function drawCorridorWall() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#d8cfb8';
  g.fillRect(0, 0, 512, 310);
  g.fillStyle = '#2f6f73';
  g.fillRect(0, 310, 512, 202);
  g.fillStyle = INK;
  g.fillRect(0, 306, 512, 8);
  const t = tx(c, true);
  t.repeat.set(6, 1);
  return t;
}

function drawTileFloor(a: string, b: string) {
  const [c, g] = cv(512, 512);
  for (let y = 0; y < 512; y += 128) {
    for (let x = 0; x < 512; x += 128) {
      g.fillStyle = ((x + y) / 128) % 2 === 0 ? a : b;
      g.fillRect(x, y, 128, 128);
    }
  }
  const t = tx(c, true);
  t.repeat.set(8, 8);
  return t;
}

function drawNeonGridFloor() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#141136';
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#4840b8';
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

function drawSkyDome() {
  const [c, g] = cv(1024, 512);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#364694');
  gr.addColorStop(0.45, '#866ab0');
  gr.addColorStop(0.75, '#ea865e');
  gr.addColorStop(1, '#ffd080');
  g.fillStyle = gr;
  g.fillRect(0, 0, 1024, 512);
  return tx(c, true);
}

function drawPopupCard(header: string, line1: string, line2: string, bg: string, accent: string, hindi: boolean) {
  const [c, g] = cv(512, 256);
  g.fillStyle = bg;
  g.beginPath();
  g.roundRect(8, 8, 496, 240, 28);
  g.fill();
  g.lineWidth = 10;
  g.strokeStyle = INK;
  g.stroke();
  g.fillStyle = accent;
  g.beginPath();
  g.roundRect(14, 14, 484, 58, [22, 22, 0, 0]);
  g.fill();
  fit(g, header, 256, 44, 22, 440, '#ffffff', FONT_EN);
  fit(g, line1, 256, line2 ? 124 : 150, 30, 440, INK, hindi ? FONT_HI : FONT_EN);
  if (line2) fit(g, line2, 256, 182, 28, 440, '#c8342a', hindi ? FONT_HI : FONT_EN);
  return tx(c);
}

function drawPhoneScreen(mode: 'splash' | 'link' | 'inbox') {
  const [c, g] = cv(384, 768);
  const gr = g.createLinearGradient(0, 0, 0, 768);
  gr.addColorStop(0, '#3e38b5');
  gr.addColorStop(1, '#221c70');
  g.fillStyle = gr;
  g.fillRect(0, 0, 384, 768);

  if (mode === 'splash') {
    fit(g, 'POV', 192, 320, 104, 320, '#ffffff', FONT_EN);
    fit(g, 'point of view', 192, 405, 22, 300, '#d8dcff', FONT_EN);
  } else if (mode === 'link') {
    fit(g, 'POV', 192, 90, 56, 240, '#ffffff', FONT_EN);
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.roundRect(28, 165, 328, 250, 26);
    g.fill();
    g.lineWidth = 6;
    g.strokeStyle = INK;
    g.stroke();
    fit(g, 'SHARE TO FRIENDS', 192, 212, 22, 290, '#3b34a8', FONT_EN);
    g.fillStyle = '#eef0ff';
    g.beginPath();
    g.roundRect(50, 250, 284, 60, 16);
    g.fill();
    fit(g, 'pov.link/you', 192, 280, 24, 250, INK, FONT_EN);
    g.fillStyle = '#f2992a';
    g.beginPath();
    g.roundRect(72, 332, 240, 54, 24);
    g.fill();
    fit(g, 'COPY & SHARE', 192, 359, 20, 210, INK, FONT_EN);
    g.fillStyle = '#dd2a7b';
    g.beginPath();
    g.roundRect(42, 468, 300, 82, 28);
    g.fill();
    fit(g, 'DROP IN GROUP CHAT', 192, 509, 20, 270, '#ffffff', FONT_EN);
  } else {
    fit(g, '99+ ANONYMOUS REPLIES', 192, 74, 22, 340, '#ffe066', FONT_EN);
    for (const [y, col, msg] of [
      [195, '#ffedf2', 'ACTING SO SWEET!'],
      [345, '#fff5e0', 'SECRET ROAST!'],
      [495, '#eef0ff', 'WHO SENT THIS?!'],
    ] as [number, string, string][]) {
      g.fillStyle = col;
      g.beginPath();
      g.roundRect(32, y - 54, 320, 108, 22);
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 5;
      g.stroke();
      fit(g, msg, 192, y, 22, 280, INK, FONT_EN);
    }
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.roundRect(46, 622, 292, 72, 34);
    g.fill();
    fit(g, 'DOWNLOAD POV!', 192, 658, 24, 260, '#3b34a8', FONT_EN);
  }
  return tx(c);
}

function drawBillboard() {
  const [c, g] = cv(512, 256);
  const gr = g.createLinearGradient(0, 0, 512, 256);
  gr.addColorStop(0, '#3e38b5');
  gr.addColorStop(1, '#201a66');
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = '#ffe066';
  g.lineWidth = 10;
  g.strokeRect(8, 8, 496, 240);
  fit(g, 'POV', 256, 104, 86, 440, '#ffffff', FONT_EN);
  fit(g, 'NO NAMES • REAL TRUTH', 256, 194, 22, 440, '#ffe066', FONT_EN);
  return tx(c);
}

function drawTvScreen() {
  const [c, g] = cv(256, 160);
  g.fillStyle = '#1e1a4a';
  g.fillRect(0, 0, 256, 160);
  fit(g, 'FRIENDS?', 128, 65, 32, 220, '#7ce8ff', FONT_EN);
  fit(g, 'WATCH OUT 👀', 128, 112, 22, 220, '#ffe066', FONT_EN);
  return tx(c);
}

export const usePovWorldMats = (lang: 'hi' | 'en') =>
  useMemo(() => {
    const T = (o: THREE.MeshToonMaterialParameters) => lookToon(o);
    const hi = lang === 'hi';
    return {
      loungeWall: T({map: drawLoungeWall()}),
      loungeFloor: T({color: '#6e523a'}),
      rug: T({color: '#2e5d6b'}),
      sofa: T({color: '#d05a3a'}),
      wood: T({color: '#5a3a24'}),
      corridorWall: T({map: drawCorridorWall()}),
      corridorFloor: T({map: drawTileFloor('#e6dec8', '#c8be9e')}),
      locker: T({color: '#3a587a'}),
      neonGrid: T({map: drawNeonGridFloor()}),
      indigoWall: T({color: '#231d58'}),
      skyGold: new THREE.MeshBasicMaterial({map: drawSkyDome(), side: THREE.BackSide, fog: false}),
      rooftopFloor: T({map: drawTileFloor('#7a7068', '#68605a')}),
      parapet: T({color: '#8e6248'}),
      skyline: T({color: '#2e3454'}),
      dark: T({color: '#1e1c2c'}),
      steel: T({color: '#4e5672'}),
      gold: T({color: '#f6b834'}),
      pink: T({color: '#dd2a7b'}),
      white: T({color: '#f6f2e8'}),
      neonCyan: new THREE.MeshBasicMaterial({color: new THREE.Color(0.25, 1.8, 2.0)}),
      neonPink: new THREE.MeshBasicMaterial({color: new THREE.Color(1.9, 0.35, 1.0)}),
      neonGold: new THREE.MeshBasicMaterial({color: new THREE.Color(1.95, 1.5, 0.35)}),
      tv: new THREE.MeshBasicMaterial({map: drawTvScreen()}),
      billboard: new THREE.MeshBasicMaterial({map: drawBillboard()}),
      phoneSplash: new THREE.MeshBasicMaterial({map: drawPhoneScreen('splash')}),
      phoneLink: new THREE.MeshBasicMaterial({map: drawPhoneScreen('link')}),
      phoneInbox: new THREE.MeshBasicMaterial({map: drawPhoneScreen('inbox')}),
      cardBestie: new THREE.MeshBasicMaterial({
        map: drawPopupCard('TO YOUR FACE', hi ? 'तू सबसे अच्छा दोस्त है!' : "You're my best bro!", '♥ ♥ ♥', '#fff4f8', '#dd2a7b', hi),
      }),
      cardClown: new THREE.MeshBasicMaterial({
        map: drawPopupCard('BEHIND YOUR BACK 🤡', hi ? 'सबसे ज़्यादा बुराई!' : 'Roasting you non-stop!', 'FAKE FRIEND!', '#fff5ea', '#e8482a', hi),
      }),
      cardAnon1: new THREE.MeshBasicMaterial({
        map: drawPopupCard('ANONYMOUS POV', hi ? 'बिना नाम के सवाल!' : 'No names, real questions!', '', '#eef0ff', '#3b34a8', hi),
      }),
      cardAnon2: new THREE.MeshBasicMaterial({
        map: drawPopupCard('SECRET TRUTH', hi ? 'असली राय सामने!' : 'See what they really think!', '', '#fff5e0', '#f2992a', hi),
      }),
    };
  }, [lang]);

export type PovWorldMats = ReturnType<typeof usePovWorldMats>;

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

export const PovMultiWorld: React.FC<{mats: PovWorldMats; f: number}> = ({mats, f}) => {
  const s = shotAt(f);
  const lf = s.lf;

  if (s.name === 'hangout') {
    let tSweet = 1e6;
    for (const w of ['शरीफ', 'innocent']) {
      try {
        tSweet = Math.min(tSweet, W('hangout', w));
      } catch {}
    }
    const scHalo = lf >= tSweet ? pop((lf - tSweet) / 10) : 0;
    return (
      <group>
        {/* Enclosed Gaming Lounge (56m x 56m x 12m) */}
        <M m={mats.loungeFloor} g={plane} p={[0, 0, 0]} s={[58, 58, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
        <M m={mats.loungeWall} p={[0, 6, -27]} s={[58, 12, 0.4]} />
        <M m={mats.loungeWall} p={[0, 6, 27]} s={[58, 12, 0.4]} />
        <M m={mats.loungeWall} p={[-27, 6, 0]} s={[0.4, 12, 58]} />
        <M m={mats.loungeWall} p={[27, 6, 0]} s={[0.4, 12, 58]} />
        <M m={mats.dark} g={plane} p={[0, 11.7, 0]} s={[58, 58, 1]} r={[Math.PI / 2, 0, 0]} sh={false} />
        {/* Rug + Sofa + Coffee Table + TV */}
        <M m={mats.rug} p={[0, 0.015, 0.1]} s={[4.6, 0.03, 3.2]} />
        <M m={mats.sofa} p={[0, 0.35, -1.7]} s={[3.2, 0.7, 1.0]} />
        <M m={mats.sofa} p={[0, 0.85, -2.08]} s={[3.2, 0.75, 0.28]} />
        <M m={mats.wood} p={[0, 0.28, -0.45]} s={[1.6, 0.42, 0.8]} />
        <M m={mats.pink} g={cyl} p={[-0.3, 0.56, -0.45]} s={[0.04, 0.14, 0.04]} />
        <M m={mats.gold} g={cyl} p={[0.35, 0.56, -0.4]} s={[0.04, 0.14, 0.04]} />
        <group position={[-3.4, 1.2, -0.4]} rotation={[0, 0.65, 0]}>
          <M m={mats.dark} p={[0, 0, 0]} s={[1.8, 1.1, 0.1]} />
          <M m={mats.tv} g={plane} p={[0, 0, 0.06]} s={[1.65, 0.96, 1]} sh={false} />
        </group>
        <M m={mats.neonCyan} p={[0, 2.5, -2.5]} s={[3.4, 0.1, 0.06]} sh={false} />
        {/* Floating 3D Fake-Angel Halo & Horns */}
        {scHalo > 0.01 && (
          <group position={[0, 2.15 + Math.sin(f * 0.15) * 0.05, 0.6]} scale={scHalo}>
            <M m={mats.neonGold} g={cyl} p={[0, 0, 0]} s={[0.34, 0.06, 0.34]} sh={false} />
            <M m={mats.neonPink} g={sph} p={[-0.24, 0.12, 0]} s={[0.08, 0.18, 0.08]} sh={false} />
            <M m={mats.neonPink} g={sph} p={[0.24, 0.12, 0]} s={[0.08, 0.18, 0.08]} sh={false} />
          </group>
        )}
      </group>
    );
  }

  if (s.name === 'backstab') {
    let tBest = 1e6;
    let tClown = 1e6;
    for (const w of ['अच्छा', 'best']) {
      try {
        tBest = Math.min(tBest, W('backstab', w));
      } catch {}
    }
    for (const w of ['बुराई', 'clown']) {
      try {
        tClown = Math.min(tClown, W('backstab', w));
      } catch {}
    }
    const scBest = lf >= tBest && lf < tClown ? pop((lf - tBest) / 9) : 0;
    const scClown = lf >= tClown ? pop((lf - tClown) / 9) : 0;

    return (
      <group>
        {/* Enclosed College / Cafe Corridor */}
        <M m={mats.corridorFloor} g={plane} p={[0, 0, 0]} s={[58, 58, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
        <M m={mats.corridorWall} p={[0, 6, -27]} s={[58, 12, 0.4]} />
        <M m={mats.corridorWall} p={[0, 6, 27]} s={[58, 12, 0.4]} />
        <M m={mats.corridorWall} p={[-27, 6, 0]} s={[0.4, 12, 58]} />
        <M m={mats.corridorWall} p={[27, 6, 0]} s={[0.4, 12, 58]} />
        <M m={mats.white} g={plane} p={[0, 11.7, 0]} s={[58, 58, 1]} r={[Math.PI / 2, 0, 0]} sh={false} />
        {/* Row of Lockers on Back Wall + Cafe Table */}
        {[-2.4, -1.6, -0.8, 0.0, 0.8].map((lx, i) => (
          <group key={i} position={[lx, 1.15, -2.3]}>
            <M m={mats.locker} p={[0, 0, 0]} s={[0.72, 2.3, 0.6]} />
            <M m={mats.steel} p={[0.25, 0.05, 0.31]} s={[0.05, 0.25, 0.03]} />
          </group>
        ))}
        <group position={[2.6, 0, -1.2]}>
          <M m={mats.wood} g={cyl} p={[0, 0.74, 0]} s={[0.55, 0.06, 0.55]} />
          <M m={mats.dark} g={cyl} p={[0, 0.37, 0]} s={[0.06, 0.74, 0.06]} />
        </group>
        {/* Pop-up 3D Cards */}
        {scBest > 0.01 && (
          <group position={[0.2, 2.15 + Math.sin(f * 0.15) * 0.05, 0.7]} scale={scBest}>
            <M m={mats.dark} p={[0, 0, 0]} s={[1.18, 0.58, 0.05]} />
            <M m={mats.cardBestie} g={plane} p={[0, 0, 0.03]} s={[1.1, 0.52, 1]} sh={false} />
          </group>
        )}
        {scClown > 0.01 && (
          <group position={[-1.15, 2.15 + Math.sin(f * 0.18) * 0.06, 0.95]} rotation={[0, -0.35, 0]} scale={scClown}>
            <M m={mats.dark} p={[0, 0, 0]} s={[1.18, 0.58, 0.05]} />
            <M m={mats.cardClown} g={plane} p={[0, 0, 0.03]} s={[1.1, 0.52, 1]} sh={false} />
            <M m={mats.neonPink} g={sph} p={[0, 0.42, 0.05]} s={[0.14, 0.14, 0.14]} sh={false} />
          </group>
        )}
      </group>
    );
  }

  if (s.name === 'app') {
    let tLink = 1e6;
    let tMsgs = 1e6;
    for (const w of ['लिंक', 'link']) {
      try {
        tLink = Math.min(tLink, W('app', w));
      } catch {}
    }
    for (const w of ['मैसेज', 'messages']) {
      try {
        tMsgs = Math.min(tMsgs, W('app', w));
      } catch {}
    }
    const screen = lf >= tMsgs ? mats.phoneInbox : lf >= tLink ? mats.phoneLink : mats.phoneSplash;
    const scCard1 = lf >= tLink ? pop((lf - tLink) / 9) : 0;
    const scCard2 = lf >= tMsgs ? pop((lf - tMsgs) / 9) : 0;

    return (
      <group>
        {/* Enclosed Neon Indigo POV Portal Studio */}
        <M m={mats.neonGrid} g={plane} p={[0, 0, 0]} s={[58, 58, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
        <M m={mats.indigoWall} p={[0, 6, -27]} s={[58, 12, 0.4]} />
        <M m={mats.indigoWall} p={[0, 6, 27]} s={[58, 12, 0.4]} />
        <M m={mats.indigoWall} p={[-27, 6, 0]} s={[0.4, 12, 58]} />
        <M m={mats.indigoWall} p={[27, 6, 0]} s={[0.4, 12, 58]} />
        <M m={mats.dark} g={plane} p={[0, 11.7, 0]} s={[58, 58, 1]} r={[Math.PI / 2, 0, 0]} sh={false} />
        {/* Giant 3D POV Smartphone */}
        <group position={[0.95, 1.25 + Math.sin(f * 0.14) * 0.04, 0.2]} rotation={[0, -0.18 + Math.sin(f * 0.08) * 0.12, 0]} scale={pop(lf / 11)}>
          <M m={mats.neonCyan} p={[0, 0, 0]} s={[0.88, 1.72, 0.08]} sh={false} />
          <M m={mats.dark} p={[0, 0, 0.005]} s={[0.82, 1.66, 0.085]} />
          <M m={screen} g={plane} p={[0, 0, 0.052]} s={[0.74, 1.5, 1]} sh={false} />
        </group>
        {/* Orbiting Anonymous Message Cards */}
        {scCard1 > 0.01 && (
          <group position={[-1.05, 2.25 + Math.sin(f * 0.16) * 0.05, 0.1]} scale={scCard1}>
            <M m={mats.dark} p={[0, 0, 0]} s={[1.15, 0.56, 0.05]} />
            <M m={mats.cardAnon1} g={plane} p={[0, 0, 0.03]} s={[1.08, 0.5, 1]} sh={false} />
          </group>
        )}
        {scCard2 > 0.01 && (
          <group position={[1.35, 2.45 + Math.cos(f * 0.16) * 0.05, -0.1]} scale={scCard2}>
            <M m={mats.dark} p={[0, 0, 0]} s={[1.15, 0.56, 0.05]} />
            <M m={mats.cardAnon2} g={plane} p={[0, 0, 0.03]} s={[1.08, 0.5, 1]} sh={false} />
          </group>
        )}
      </group>
    );
  }

  // 'cta': Golden-Hour Rooftop Terrace + City Skyline + Giant POV Billboard
  return (
    <group>
      <M m={mats.skyGold} g={box} p={[0, 6, 0]} s={[56, 12.2, 56]} sh={false} />
      <M m={mats.rooftopFloor} g={plane} p={[0, 0, 0]} s={[58, 58, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      {/* Rooftop Parapet Wall */}
      <M m={mats.parapet} p={[0, 0.55, -3.5]} s={[16, 1.1, 0.35]} />
      <M m={mats.parapet} p={[-7.8, 0.55, 0]} s={[0.35, 1.1, 14]} />
      <M m={mats.parapet} p={[7.8, 0.55, 0]} s={[0.35, 1.1, 14]} />
      {/* Distant 3D City Skyline Towers */}
      {[
        [-10, 6, -15, 3.5, 12, 3.5],
        [-4.5, 7.5, -18, 4.0, 15, 4.0],
        [3.5, 8.5, -17, 4.2, 17, 4.2],
        [10.5, 5.5, -15, 3.6, 11, 3.6],
      ].map(([x, y, z, w, h, d], i) => (
        <M key={i} m={mats.skyline} p={[x, y, z]} s={[w, h, d]} sh={false} />
      ))}
      {/* Giant POV Rooftop Billboard */}
      <group position={[0, 2.5, -3.2]}>
        <M m={mats.steel} p={[-1.6, -1.1, 0]} s={[0.14, 1.4, 0.14]} />
        <M m={mats.steel} p={[1.6, -1.1, 0]} s={[0.14, 1.4, 0.14]} />
        <M m={mats.dark} p={[0, 0, 0]} s={[4.2, 2.1, 0.2]} />
        <M m={mats.billboard} g={plane} p={[0, 0, 0.11]} s={[3.95, 1.9, 1]} sh={false} />
      </group>
      {/* Golden String Lights */}
      {Array.from({length: 13}, (_, i) => {
        const x = -4.2 + i * 0.7;
        return <M key={i} m={mats.neonGold} g={sph} p={[x, 3.5 - Math.sin((i / 12) * Math.PI) * 0.3, -1.8]} s={[0.07, 0.09, 0.07]} sh={false} />;
      })}
    </group>
  );
};
