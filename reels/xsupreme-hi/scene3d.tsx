import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import {pop, shotAt, W, cl} from '../../engine/core/clock';

const INK = '#241726';
const FONT_EN = '"Archivo Black", Impact, sans-serif';

const cv = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
};

const tx = (c: HTMLCanvasElement) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

function fitText(g: CanvasRenderingContext2D, text: string, x: number, y: number, maxPx: number, maxW: number, col: string) {
  let fs = maxPx;
  g.font = `900 ${fs}px ${FONT_EN}`;
  while (g.measureText(text).width > maxW && fs > 14) {
    fs -= 2;
    g.font = `900 ${fs}px ${FONT_EN}`;
  }
  g.fillStyle = col;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, x, y);
}

function drawDeck() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#1b1d30';
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#333b66';
  g.lineWidth = 3;
  for (let i = 0; i <= 512; i += 64) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i, 512);
    g.moveTo(0, i);
    g.lineTo(512, i);
    g.stroke();
  }
  g.fillStyle = 'rgba(0,220,255,0.08)';
  g.fillRect(24, 24, 464, 464);
  const t = tx(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 1.5);
  return t;
}

function drawKioskHook() {
  const [c, g] = cv(512, 512);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#18244a');
  gr.addColorStop(1, '#2d1c58');
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#00e5ff';
  g.lineWidth = 10;
  g.strokeRect(12, 12, 488, 488);
  fitText(g, 'YOUR OWN GAME?', 256, 84, 34, 440, '#ffe066');
  // Mini map + hero icon + blueprint grid
  g.fillStyle = '#101936';
  g.fillRect(48, 132, 416, 250);
  g.strokeStyle = '#48f0c8';
  g.lineWidth = 4;
  g.strokeRect(48, 132, 416, 250);
  g.fillStyle = '#38a868';
  g.beginPath();
  g.ellipse(170, 260, 75, 50, 0.2, 0, 7);
  g.fill();
  g.fillStyle = '#f2992a';
  g.beginPath();
  g.arc(340, 245, 42, 0, 7);
  g.fill();
  fitText(g, 'CHARACTER • MAP • STORY', 256, 440, 22, 440, '#7ce8ff');
  return tx(c);
}

function drawKioskSearch() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#14141c';
  g.fillRect(0, 0, 512, 512);
  // Red YouTube header
  g.fillStyle = '#e02a2a';
  g.fillRect(0, 0, 512, 92);
  fitText(g, 'YOUTUBE SEARCH', 256, 48, 30, 440, '#ffffff');
  // Search bar
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.roundRect(32, 128, 448, 96, 24);
  g.fill();
  fitText(g, 'How to make GTA 6', 256, 160, 24, 410, INK);
  fitText(g, 'in 5 minutes?!', 256, 196, 24, 410, '#c8432a');
  // Funny 999 hrs loading bar
  g.fillStyle = '#26283a';
  g.beginPath();
  g.roundRect(48, 280, 416, 54, 18);
  g.fill();
  g.fillStyle = '#ff4a4a';
  g.beginPath();
  g.roundRect(54, 286, 48, 42, 14);
  g.fill();
  fitText(g, 'ERROR: 9999 HOURS LEFT!', 256, 385, 22, 440, '#ffe066');
  fitText(g, 'TOO HARD ALONE!', 256, 445, 24, 440, '#ff8a8a');
  return tx(c);
}

function drawKioskXSupreme(ctaMode: boolean) {
  const [c, g] = cv(512, 512);
  const gr = g.createLinearGradient(0, 0, 512, 512);
  gr.addColorStop(0, '#140f36');
  gr.addColorStop(0.5, '#2b1866');
  gr.addColorStop(1, '#0e3454');
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#00e5ff';
  g.lineWidth = 12;
  g.strokeRect(10, 10, 492, 492);

  // XSUPREME Hero Logo
  fitText(g, 'XSUPREME', 256, 118, 56, 450, '#ffffff');
  g.fillStyle = '#00e5ff';
  g.fillRect(68, 168, 376, 8);

  if (ctaMode) {
    g.fillStyle = '#ffe066';
    g.beginPath();
    g.roundRect(44, 210, 424, 88, 28);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 6;
    g.stroke();
    fitText(g, 'XSUPREME.world', 256, 254, 32, 390, INK);
    fitText(g, 'YOUR GAME. YOUR WORLD.', 256, 365, 24, 440, '#7ce8ff');
    g.fillStyle = '#e83878';
    g.beginPath();
    g.roundRect(96, 415, 320, 54, 24);
    g.fill();
    fitText(g, 'START BUILDING NOW!', 256, 442, 20, 290, '#ffffff');
  } else {
    const tags: [string, number, number, string][] = [
      ['2D GAMES', 140, 240, '#ff6a3d'],
      ['3D WORLDS', 372, 240, '#00c8ff'],
      ['HORROR', 140, 330, '#d8387a'],
      ['RACING', 372, 330, '#f2b234'],
    ];
    for (const [label, x, y, bg] of tags) {
      g.fillStyle = bg;
      g.beginPath();
      g.roundRect(x - 95, y - 32, 190, 64, 18);
      g.fill();
      g.strokeStyle = '#ffffff';
      g.lineWidth = 4;
      g.stroke();
      fitText(g, label, x, y, 20, 170, '#ffffff');
    }
    fitText(g, 'YOUR IDEA -> REAL GAME!', 256, 436, 23, 440, '#ffe066');
  }
  return tx(c);
}

function drawBillboard() {
  const [c, g] = cv(512, 256);
  const gr = g.createLinearGradient(0, 0, 512, 256);
  gr.addColorStop(0, '#16113c');
  gr.addColorStop(1, '#321872');
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = '#00e5ff';
  g.lineWidth = 10;
  g.strokeRect(8, 8, 496, 240);
  fitText(g, 'XSUPREME.world', 256, 102, 42, 450, '#ffffff');
  fitText(g, 'YOUR GAME • YOUR WORLD', 256, 182, 23, 440, '#ffe066');
  return tx(c);
}

function drawArcadeScreen(title: string, colA: string, colB: string) {
  const [c, g] = cv(256, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, colA);
  gr.addColorStop(1, colB);
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(255,255,255,0.16)';
  for (let y = 20; y < 240; y += 28) g.fillRect(16, y, 224, 8);
  fitText(g, title, 128, 128, 30, 220, '#ffffff');
  return tx(c);
}

function drawBadge(label: string, bg: string) {
  const [c, g] = cv(256, 96);
  g.fillStyle = bg;
  g.beginPath();
  g.roundRect(6, 6, 244, 84, 24);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 8;
  g.stroke();
  fitText(g, label, 128, 48, 28, 215, '#ffffff');
  return tx(c);
}

function drawKeyboard() {
  const [c, g] = cv(256, 96);
  g.fillStyle = '#181824';
  g.fillRect(0, 0, 256, 96);
  const cols = ['#00e5ff', '#ff4fa3', '#ffe066', '#56f07a'];
  for (let r = 0; r < 4; r++) {
    for (let k = 0; k < 12; k++) {
      g.fillStyle = cols[(r + k) % 4];
      g.fillRect(10 + k * 20, 10 + r * 20, 15, 14);
    }
  }
  return tx(c);
}

export const useGamingMats = () =>
  useMemo(() => {
    const T = (o: THREE.MeshToonMaterialParameters) => lookToon(o);
    return {
      deck: T({map: drawDeck()}),
      dark: T({color: '#202236'}),
      steel: T({color: '#3a425e'}),
      cyan: T({color: '#00d8ff'}),
      magenta: T({color: '#e83882'}),
      gold: T({color: '#f6b834'}),
      orange: T({color: '#e85a2a'}),
      purple: T({color: '#6b42c8'}),
      green: T({color: '#36a858'}),
      leaf: T({color: '#468e4a'}),
      leafD: T({color: '#2e6a3a'}),
      wood: T({color: '#7a4b2a'}),
      planter: T({color: '#c85a32'}),
      white: T({color: '#f4f0e8'}),
      kioskHook: new THREE.MeshBasicMaterial({map: drawKioskHook()}),
      kioskSearch: new THREE.MeshBasicMaterial({map: drawKioskSearch()}),
      kioskBuild: new THREE.MeshBasicMaterial({map: drawKioskXSupreme(false)}),
      kioskCta: new THREE.MeshBasicMaterial({map: drawKioskXSupreme(true)}),
      billboard: new THREE.MeshBasicMaterial({map: drawBillboard()}),
      arcadeL: new THREE.MeshBasicMaterial({map: drawArcadeScreen('2D / 3D', '#321872', '#d03a7a')}),
      arcadeR: new THREE.MeshBasicMaterial({map: drawArcadeScreen('RACING', '#16386e', '#e86a2a')}),
      kb: new THREE.MeshBasicMaterial({map: drawKeyboard()}),
      badge2d: new THREE.MeshBasicMaterial({map: drawBadge('2D / 3D', '#e85a2a')}),
      badgeHorror: new THREE.MeshBasicMaterial({map: drawBadge('HORROR', '#7a2068')}),
      badgeAdv: new THREE.MeshBasicMaterial({map: drawBadge('ADVENTURE', '#28885a')}),
      badgeRace: new THREE.MeshBasicMaterial({map: drawBadge('RACING', '#1c68c8')}),
      neonCyan: new THREE.MeshBasicMaterial({color: new THREE.Color(0.2, 1.8, 2.0)}),
      neonPink: new THREE.MeshBasicMaterial({color: new THREE.Color(1.9, 0.35, 1.1)}),
      neonGold: new THREE.MeshBasicMaterial({color: new THREE.Color(1.9, 1.45, 0.35)}),
    };
  }, []);

export type GamingMats = ReturnType<typeof useGamingMats>;

const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 16);
const sph = new THREE.SphereGeometry(1, 14, 10);
const plane = new THREE.PlaneGeometry(1, 1);
const cone = new THREE.ConeGeometry(1, 1, 10);
const oct = new THREE.OctahedronGeometry(1, 0);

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

const ArcadeCabinet: React.FC<{mats: GamingMats; p: [number, number, number]; ry: number; screen: THREE.Material; col: THREE.Material}> = ({
  mats,
  p,
  ry,
  screen,
  col,
}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <M m={col} p={[0, 0.9, 0]} s={[0.72, 1.8, 0.65]} />
    <M m={mats.dark} p={[0, 0.55, 0.25]} s={[0.68, 0.85, 0.25]} />
    {/* Angled screen + marquee */}
    <M m={screen} g={plane} p={[0, 1.24, 0.335]} s={[0.58, 0.48, 1]} r={[-0.18, 0, 0]} sh={false} />
    <M m={mats.neonGold} p={[0, 1.66, 0.34]} s={[0.62, 0.16, 0.04]} sh={false} />
    {/* Joystick & arcade buttons */}
    <M m={mats.steel} p={[0, 0.92, 0.42]} s={[0.68, 0.06, 0.26]} />
    <M m={mats.dark} g={cyl} p={[-0.18, 0.99, 0.45]} s={[0.015, 0.08, 0.015]} />
    <M m={mats.magenta} g={sph} p={[-0.18, 1.04, 0.45]} s={[0.032, 0.032, 0.032]} />
    <M m={mats.cyan} g={sph} p={[0.08, 0.96, 0.45]} s={[0.025, 0.018, 0.025]} />
    <M m={mats.gold} g={sph} p={[0.18, 0.96, 0.43]} s={[0.025, 0.018, 0.025]} />
  </group>
);

const StreetTree: React.FC<{mats: GamingMats; p: [number, number, number]; scale?: number}> = ({mats, p, scale = 1}) => (
  <group position={p} scale={scale}>
    <M m={mats.planter} g={cyl} p={[0, 0.26, 0]} s={[0.42, 0.52, 0.42]} />
    <M m={mats.wood} g={cyl} p={[0, 1.05, 0]} s={[0.11, 1.2, 0.11]} />
    <M m={mats.leafD} g={sph} p={[0, 1.75, 0]} s={[0.78, 0.68, 0.78]} />
    <M m={mats.leaf} g={sph} p={[-0.36, 1.95, 0.2]} s={[0.56, 0.5, 0.56]} />
    <M m={mats.leaf} g={sph} p={[0.38, 1.92, -0.15]} s={[0.54, 0.48, 0.54]} />
  </group>
);

export const GamingPlaza: React.FC<{mats: GamingMats; f: number}> = ({mats, f}) => {
  const s = shotAt(f);
  const kioskScreen =
    s.name === 'hook'
      ? mats.kioskHook
      : s.name === 'search'
        ? mats.kioskSearch
        : s.name === 'xsupreme'
          ? mats.kioskBuild
          : mats.kioskCta;
  const rgbPulse = Math.sin(f * 0.2) * 0.02;

  return (
    <group>
      {/* Cyber Gaming Deck with RGB trim */}
      <M m={mats.deck} p={[0, 0.03, 5.1]} s={[8.4, 0.06, 1.75]} />
      <M m={mats.neonCyan} p={[0, 0.04, 5.99]} s={[8.4, 0.03, 0.04]} sh={false} />

      {/* Dual-Monitor RGB Gamer Desk Setup (left side, x=-1.8, z=5.0) */}
      <group position={[-1.8, 0.04, 5.0]}>
        <M m={mats.dark} p={[0, 0.76, 0]} s={[1.45, 0.06, 0.7]} />
        <M m={mats.steel} p={[-0.64, 0.38, 0]} s={[0.07, 0.76, 0.62]} />
        <M m={mats.steel} p={[0.64, 0.38, 0]} s={[0.07, 0.76, 0.62]} />
        {/* Dual angled monitors */}
        <group position={[-0.25, 1.08, -0.14]} rotation={[0, 0.16, 0]}>
          <M m={mats.dark} p={[0, 0, 0]} s={[0.62, 0.4, 0.04]} />
          <M m={kioskScreen} g={plane} p={[0, 0, 0.024]} s={[0.56, 0.34, 1]} sh={false} />
        </group>
        <group position={[0.38, 1.08, -0.12]} rotation={[0, -0.2, 0]}>
          <M m={mats.dark} p={[0, 0, 0]} s={[0.56, 0.38, 0.04]} />
          <M m={mats.arcadeL} g={plane} p={[0, 0, 0.024]} s={[0.5, 0.32, 1]} sh={false} />
        </group>
        {/* RGB PC Tower with pulsing fans */}
        <group position={[-0.54, 1.02, 0.04]}>
          <M m={mats.dark} p={[0, 0, 0]} s={[0.24, 0.48, 0.4]} />
          <M m={mats.neonPink} g={cyl} p={[0, 0.1 + rgbPulse, 0.205]} s={[0.06, 0.015, 0.06]} r={[Math.PI / 2, 0, 0]} sh={false} />
          <M m={mats.neonCyan} g={cyl} p={[0, -0.06 - rgbPulse, 0.205]} s={[0.06, 0.015, 0.06]} r={[Math.PI / 2, 0, 0]} sh={false} />
        </group>
        {/* RGB Keyboard + Mouse + Energy cans */}
        <M m={mats.kb} g={plane} p={[0.04, 0.798, 0.15]} s={[0.46, 0.16, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
        <M m={mats.magenta} p={[0.36, 0.805, 0.16]} s={[0.06, 0.03, 0.09]} />
        <M m={mats.cyan} g={cyl} p={[0.55, 0.85, 0.1]} s={[0.035, 0.12, 0.035]} />
      </group>

      {/* Two Classic 3D Arcade Cabinets flanking the pavilion */}
      <ArcadeCabinet mats={mats} p={[-3.4, 0.04, 4.9]} ry={0.28} screen={mats.arcadeL} col={mats.purple} />
      <ArcadeCabinet mats={mats} p={[3.4, 0.04, 4.9]} ry={-0.28} screen={mats.arcadeR} col={mats.cyan} />

      {/* Giant 3D XSUPREME Dev Kiosk (x=1.05, z=5.15) */}
      <group position={[1.05, 0.04, 5.15]} rotation={[0, -0.15, 0]}>
        <M m={mats.steel} p={[0, 0.06, 0]} s={[1.06, 0.12, 0.56]} />
        <M m={mats.dark} p={[0, 1.05, 0]} s={[0.98, 1.92, 0.18]} />
        <M m={mats.neonCyan} p={[0, 1.05, 0.01]} s={[1.02, 1.96, 0.12]} sh={false} />
        <M m={kioskScreen} g={plane} p={[0, 1.12, 0.098]} s={[0.88, 1.38, 1]} sh={false} />
        <M m={mats.neonPink} p={[0, 1.94, 0.1]} s={[0.66, 0.06, 0.03]} sh={false} />
      </group>

      {/* Lush Street Trees near and far for layered 3D depth */}
      <StreetTree mats={mats} p={[-4.5, 0, 5.3]} scale={0.95} />
      <StreetTree mats={mats} p={[4.5, 0, 5.3]} scale={0.95} />
      <StreetTree mats={mats} p={[-11.5, 0, 19.8]} scale={1.35} />
      <StreetTree mats={mats} p={[-3.5, 0, 19.8]} scale={1.28} />
      <StreetTree mats={mats} p={[5.5, 0, 19.8]} scale={1.38} />
      <StreetTree mats={mats} p={[13.5, 0, 19.8]} scale={1.3} />

      {/* Overhead Neon Archway + pulsing RGB bulbs */}
      {[-4.05, 4.05].map((x) =>
        [4.4, 5.9].map((z) => <M key={`${x}_${z}`} m={mats.steel} g={cyl} p={[x, 1.85, z]} s={[0.05, 3.7, 0.05]} />),
      )}
      <M m={mats.dark} p={[0, 3.65, 5.9]} s={[8.2, 0.06, 0.06]} sh={false} />
      {Array.from({length: 17}, (_, i) => {
        const u = i / 16;
        const x = -3.8 + u * 7.6;
        const sag = Math.sin(u * Math.PI) * 0.24;
        const sway = Math.sin(f * 0.14 + i * 0.7) * 0.025;
        const m = [mats.neonCyan, mats.neonPink, mats.neonGold][i % 3];
        return <M key={i} m={m} g={sph} p={[x, 3.55 - sag + sway, 5.9]} s={[0.065, 0.085, 0.065]} sh={false} />;
      })}

      {/* Distant skyline rooftop XSUPREME.world billboard (visible in wide 3D shots) */}
      <group position={[1.5, 13.6, 22.6]}>
        <M m={mats.steel} p={[-2.1, -1.3, 0]} s={[0.16, 1.6, 0.16]} />
        <M m={mats.steel} p={[2.1, -1.3, 0]} s={[0.16, 1.6, 0.16]} />
        <M m={mats.dark} p={[0, 0, 0]} s={[5.4, 2.7, 0.25]} />
        <M m={mats.billboard} g={plane} p={[0, 0, -0.14]} s={[5.1, 2.45, 1]} r={[0, Math.PI, 0]} sh={false} />
      </group>
    </group>
  );
};

export const AnimatedGameProps: React.FC<{mats: GamingMats; f: number}> = ({mats, f}) => {
  const s = shotAt(f);
  const lf = s.lf;

  let t2d = 1e6;
  let tHor = 1e6;
  let tAdv = 1e6;
  let tRace = 1e6;
  try {
    t2d = W('xsupreme', '2D');
  } catch {}
  try {
    tHor = W('xsupreme', 'Horror');
  } catch {}
  try {
    tAdv = W('xsupreme', 'Adventure');
  } catch {}
  try {
    tRace = W('xsupreme', 'Racing');
  } catch {}

  const showPad = s.name === 'hook' || s.name === 'cta';
  const showGenres = s.name === 'xsupreme' || s.name === 'cta';
  const sc2d = s.name === 'cta' ? 1 : lf >= t2d ? pop((lf - t2d) / 9) : 0;
  const scHor = s.name === 'cta' ? 1 : lf >= tHor ? pop((lf - tHor) / 9) : 0;
  const scAdv = s.name === 'cta' ? 1 : lf >= tAdv ? pop((lf - tAdv) / 9) : 0;
  const scRace = s.name === 'cta' ? 1 : lf >= tRace ? pop((lf - tRace) / 9) : 0;

  return (
    <group>
      {/* Floating 3D Game Controller orbiting beside hero in Hook & CTA */}
      {showPad && (
        <group
          position={[0.85, 1.55 + Math.sin(f * 0.14) * 0.06, 6.25]}
          rotation={[0.25, -0.25 + Math.sin(f * 0.09) * 0.3, Math.sin(f * 0.1) * 0.12]}
          scale={s.name === 'hook' ? pop(lf / 12) : 1.08}
        >
          <M m={mats.dark} p={[0, 0, 0]} s={[0.66, 0.32, 0.14]} />
          <M m={mats.dark} g={cyl} p={[-0.26, -0.14, 0]} s={[0.11, 0.3, 0.11]} r={[0, 0, 0.35]} />
          <M m={mats.dark} g={cyl} p={[0.26, -0.14, 0]} s={[0.11, 0.3, 0.11]} r={[0, 0, -0.35]} />
          {/* D-pad + RGB face buttons */}
          <M m={mats.white} p={[-0.18, 0.02, 0.08]} s={[0.12, 0.04, 0.03]} />
          <M m={mats.white} p={[-0.18, 0.02, 0.08]} s={[0.04, 0.12, 0.03]} />
          <M m={mats.neonCyan} g={sph} p={[0.18, 0.07, 0.08]} s={[0.032, 0.032, 0.02]} sh={false} />
          <M m={mats.neonPink} g={sph} p={[0.25, 0.02, 0.08]} s={[0.032, 0.032, 0.02]} sh={false} />
          <M m={mats.neonGold} g={sph} p={[0.11, 0.02, 0.08]} s={[0.032, 0.032, 0.02]} sh={false} />
          <M m={mats.green} g={sph} p={[0.18, -0.04, 0.08]} s={[0.032, 0.032, 0.02]} sh={false} />
        </group>
      )}

      {/* Genre 1: 2D/3D Spinning Pixel Cube */}
      {showGenres && sc2d > 0.01 && (
        <group position={[-1.45, 2.2 + Math.sin(f * 0.15) * 0.06, 6.0]} scale={sc2d}>
          <group rotation={[f * 0.05, f * 0.07, 0]}>
            <M m={mats.orange} p={[0, 0, 0]} s={[0.32, 0.32, 0.32]} />
            <M m={mats.neonGold} p={[0, 0, 0]} s={[0.36, 0.1, 0.36]} sh={false} />
          </group>
          <M m={mats.badge2d} g={plane} p={[0, -0.34, 0.04]} s={[0.68, 0.25, 1]} sh={false} />
        </group>
      )}

      {/* Genre 2: Horror Spooky Haunted House + Glowing Eyes */}
      {showGenres && scHor > 0.01 && (
        <group position={[-0.45, 2.38 + Math.sin(f * 0.15 + 1.2) * 0.06, 5.9]} scale={scHor}>
          <group rotation={[0, Math.sin(f * 0.06) * 0.35, 0]}>
            <M m={mats.purple} p={[0, -0.02, 0]} s={[0.32, 0.26, 0.28]} />
            <M m={mats.dark} g={cone} p={[0, 0.2, 0]} s={[0.28, 0.22, 0.28]} />
            <M m={mats.neonPink} g={sph} p={[-0.06, 0.02, 0.15]} s={[0.035, 0.035, 0.02]} sh={false} />
            <M m={mats.neonPink} g={sph} p={[0.06, 0.02, 0.15]} s={[0.035, 0.035, 0.02]} sh={false} />
          </group>
          <M m={mats.badgeHorror} g={plane} p={[0, -0.34, 0.04]} s={[0.68, 0.25, 1]} sh={false} />
        </group>
      )}

      {/* Genre 3: Adventure Floating Crystal Island */}
      {showGenres && scAdv > 0.01 && (
        <group position={[0.55, 2.38 + Math.sin(f * 0.15 + 2.4) * 0.06, 5.9]} scale={scAdv}>
          <group rotation={[0, f * 0.06, 0]}>
            <M m={mats.green} p={[0, -0.05, 0]} s={[0.34, 0.1, 0.34]} />
            <M m={mats.neonCyan} g={oct} p={[0, 0.15, 0]} s={[0.14, 0.22, 0.14]} sh={false} />
          </group>
          <M m={mats.badgeAdv} g={plane} p={[0, -0.34, 0.04]} s={[0.72, 0.25, 1]} sh={false} />
        </group>
      )}

      {/* Genre 4: 3D Mini Racing Car */}
      {showGenres && scRace > 0.01 && (
        <group position={[1.55, 2.2 + Math.sin(f * 0.15 + 3.6) * 0.06, 6.0]} scale={scRace}>
          <group rotation={[0.12, -0.35 + Math.sin(f * 0.08) * 0.25, 0]}>
            <M m={mats.cyan} p={[0, 0, 0]} s={[0.48, 0.12, 0.24]} />
            <M m={mats.white} p={[-0.04, 0.09, 0]} s={[0.22, 0.09, 0.18]} />
            <M m={mats.gold} p={[-0.22, 0.12, 0]} s={[0.06, 0.1, 0.26]} />
            {[
              [-0.16, -0.05, 0.13],
              [0.16, -0.05, 0.13],
              [-0.16, -0.05, -0.13],
              [0.16, -0.05, -0.13],
            ].map(([wx, wy, wz], idx) => (
              <M key={idx} m={mats.dark} g={cyl} p={[wx, wy, wz]} s={[0.06, 0.05, 0.06]} r={[Math.PI / 2, 0, f * 0.3]} />
            ))}
          </group>
          <M m={mats.badgeRace} g={plane} p={[0, -0.34, 0.04]} s={[0.68, 0.25, 1]} sh={false} />
        </group>
      )}
    </group>
  );
};
