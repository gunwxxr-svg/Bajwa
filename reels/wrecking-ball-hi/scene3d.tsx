import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import {cl, pop, shotAt, W} from '../../engine/core/clock';

const INK = '#161b24';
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

function drawSky(mode: 'storm' | 'morning' | 'atrium') {
  const [c, g] = cv(512, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256);
  if (mode === 'storm') {
    gr.addColorStop(0, '#0a161c');
    gr.addColorStop(0.55, '#19323c');
    gr.addColorStop(1, '#2d4d57');
  } else if (mode === 'morning') {
    gr.addColorStop(0, '#2a4670');
    gr.addColorStop(0.52, '#a86b64');
    gr.addColorStop(0.84, '#f2a858');
    gr.addColorStop(1, '#ffe49e');
  } else {
    gr.addColorStop(0, '#121c28');
    gr.addColorStop(0.6, '#1f3246');
    gr.addColorStop(1, '#365268');
  }
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 256);
  return tx(c);
}

function drawAsphalt(wet: boolean) {
  const [c, g] = cv(512, 512);
  g.fillStyle = wet ? '#1d272e' : '#2a2f36';
  g.fillRect(0, 0, 512, 512);
  g.fillStyle = 'rgba(255,255,255,0.04)';
  for (let i = 0; i < 40; i++) {
    g.fillRect((i * 73) % 512, (i * 137) % 512, 18, 6);
  }
  g.fillStyle = '#d8b24c';
  g.fillRect(248, 0, 16, 512);
  const t = tx(c, true);
  t.repeat.set(4, 6);
  return t;
}

function drawWallGrid(dark: string, panel: string) {
  const [c, g] = cv(512, 512);
  g.fillStyle = dark;
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = panel;
  g.lineWidth = 6;
  for (let x = 0; x <= 512; x += 128) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, 512);
    g.stroke();
  }
  for (let y = 0; y <= 512; y += 128) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(512, y);
    g.stroke();
  }
  const t = tx(c, true);
  t.repeat.set(6, 2);
  return t;
}

function drawTowerWindows(colFrame: string, colPane: string, broken = false) {
  const [c, g] = cv(256, 512);
  g.fillStyle = colFrame;
  g.fillRect(0, 0, 256, 512);
  for (let r = 0; r < 10; r++) {
    for (let col = 0; col < 4; col++) {
      const dead = broken && (r * 7 + col * 3) % 5 === 0;
      g.fillStyle = dead ? '#10151b' : colPane;
      g.fillRect(14 + col * 58, 14 + r * 49, 44, 34);
    }
  }
  const t = tx(c, true);
  t.repeat.set(1, 2);
  return t;
}

function drawBlueprint(hi: boolean, stained: boolean) {
  const [c, g] = cv(512, 360);
  g.fillStyle = '#0f3d7a';
  g.fillRect(0, 0, 512, 360);
  g.strokeStyle = 'rgba(130,210,255,0.28)';
  g.lineWidth = 2;
  for (let x = 0; x <= 512; x += 32) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, 360);
    g.stroke();
  }
  for (let y = 0; y <= 360; y += 32) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(512, y);
    g.stroke();
  }
  g.strokeStyle = '#9ee8ff';
  g.lineWidth = 5;
  g.strokeRect(12, 12, 488, 336);
  // skyscraper + 730T sphere circle
  g.strokeRect(204, 48, 104, 260);
  g.strokeStyle = '#ffe170';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(256, 118, 38, 0, Math.PI * 2);
  g.stroke();
  fit(g, hi ? '730 टन पेंडुलम' : '730T DAMPER', 112, 82, 22, 160, '#ffe170', hi ? FONT_HI : FONT_EN);
  fit(g, hi ? 'स्काईस्क्रेपर प्लान' : 'TOWER SECTION', 402, 82, 20, 150, '#ffffff', hi ? FONT_HI : FONT_EN);
  if (stained) {
    g.fillStyle = '#081529';
    g.beginPath();
    g.arc(325, 215, 28, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(352, 232, 14, 0, Math.PI * 2);
    g.fill();
  }
  return tx(c);
}

function drawNewspaper(hi: boolean) {
  const [c, g] = cv(512, 640);
  g.fillStyle = '#ede3cc';
  g.fillRect(0, 0, 512, 640);
  g.strokeStyle = '#1d1b18';
  g.lineWidth = 10;
  g.strokeRect(10, 10, 492, 620);
  fit(g, 'THE DAILY CHRONICLE', 256, 56, 30, 450, '#1d1b18', FONT_EN);
  g.fillStyle = '#1d1b18';
  g.fillRect(28, 84, 456, 6);
  fit(g, hi ? 'रेकिंग बॉल टावर!' : 'THE WRECKING BALL', 256, 144, 40, 450, '#b51d1d', hi ? FONT_HI : FONT_EN);
  fit(g, hi ? 'हँसी का पात्र बना प्रोजेक्ट' : 'TOWER!', 256, 206, 54, 450, '#b51d1d', hi ? FONT_HI : FONT_EN);
  // caricature box: giant gold sphere smashing building
  g.fillStyle = '#d3e1e8';
  g.fillRect(54, 256, 404, 230);
  g.strokeStyle = '#1d1b18';
  g.lineWidth = 5;
  g.strokeRect(54, 256, 404, 230);
  g.fillStyle = '#536170';
  g.fillRect(256, 290, 80, 196);
  g.fillStyle = '#f2b938';
  g.beginPath();
  g.arc(194, 344, 52, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = '#6c665d';
  for (let r = 0; r < 4; r++) {
    g.fillRect(42, 514 + r * 24, 428, 10);
  }
  return tx(c);
}

function drawBadge(title: string, sub: string, bg: string, border: string, tc: string, sc: string, hi = false) {
  const [c, g] = cv(384, 192);
  g.fillStyle = bg;
  g.fillRect(0, 0, 384, 192);
  g.strokeStyle = border;
  g.lineWidth = 10;
  g.strokeRect(8, 8, 368, 176);
  fit(g, title, 192, 74, 48, 340, tc, hi ? FONT_HI : FONT_EN);
  fit(g, sub, 192, 138, 22, 340, sc, hi ? FONT_HI : FONT_EN);
  return tx(c);
}

function drawSignStop(hi: boolean) {
  const [c, g] = cv(256, 256);
  g.fillStyle = '#d89b1c';
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#181818';
  g.lineWidth = 14;
  g.strokeRect(12, 12, 232, 232);
  fit(g, hi ? 'सावधान' : 'WIND', 128, 96, 44, 200, '#181818', hi ? FONT_HI : FONT_EN);
  fit(g, '80 MPH!', 128, 168, 38, 200, '#b21c1c', FONT_EN);
  return tx(c);
}

function drawCautionTape() {
  const [c, g] = cv(512, 64);
  g.fillStyle = '#f2c12e';
  g.fillRect(0, 0, 512, 64);
  g.fillStyle = '#1a1a1a';
  for (let x = -64; x < 512; x += 64) {
    g.beginPath();
    g.moveTo(x, 64);
    g.lineTo(x + 28, 0);
    g.lineTo(x + 48, 0);
    g.lineTo(x + 20, 64);
    g.closePath();
    g.fill();
  }
  const t = tx(c, true);
  t.repeat.set(3, 1);
  return t;
}

export const useWreckingWorldMats = (lang: 'hi' | 'en') =>
  useMemo(() => {
    const T = (o: THREE.MeshToonMaterialParameters) => lookToon(o);
    const hi = lang === 'hi';
    return {
      lang,
      skyStorm: new THREE.MeshBasicMaterial({map: drawSky('storm'), side: THREE.BackSide, fog: false}),
      skyMorning: new THREE.MeshBasicMaterial({map: drawSky('morning'), side: THREE.BackSide, fog: false}),
      skyAtrium: new THREE.MeshBasicMaterial({map: drawSky('atrium'), side: THREE.BackSide, fog: false}),
      asphaltWet: T({map: drawAsphalt(true)}),
      asphaltRoad: T({map: drawAsphalt(false)}),
      atriumWall: T({map: drawWallGrid('#182430', '#2d4154')}),
      atriumFloor: T({color: '#222b36'}),
      draftWall: T({map: drawWallGrid('#3d2b20', '#5e4434')}),
      draftFloor: T({color: '#6e4c34'}),
      suiteWall: T({map: drawWallGrid('#3b3228', '#594b3b')}),
      suiteFloor: T({color: '#5a4230'}),
      goldBall: T({color: '#f2b830'}),
      goldBright: new THREE.MeshBasicMaterial({color: new THREE.Color(1.85, 1.35, 0.3)}),
      steel: T({color: '#4e5968'}),
      darkSteel: T({color: '#252c36'}),
      concrete: T({color: '#6f7782'}),
      towerFacade: T({map: drawTowerWindows('#5a626d', '#243a47')}),
      towerBroken: T({map: drawTowerWindows('#5a626d', '#2a3d4a', true)}),
      glassPane: new THREE.MeshBasicMaterial({color: '#6ad0e8', transparent: true, opacity: 0.65, side: THREE.DoubleSide}),
      glassShard: new THREE.MeshBasicMaterial({color: '#c7f4ff', transparent: true, opacity: 0.85, side: THREE.DoubleSide}),
      rain: new THREE.MeshBasicMaterial({color: '#9fd7e8', transparent: true, opacity: 0.45}),
      xrayGlow: new THREE.MeshBasicMaterial({color: new THREE.Color(0.3, 1.8, 1.95)}),
      windArrow: new THREE.MeshBasicMaterial({color: new THREE.Color(0.25, 1.65, 2.0)}),
      greenArrow: new THREE.MeshBasicMaterial({color: new THREE.Color(0.3, 1.8, 0.7)}),
      redGlow: new THREE.MeshBasicMaterial({color: new THREE.Color(1.9, 0.25, 0.25)}),
      wood: T({color: '#5e3c24'}),
      darkLeather: T({color: '#202228'}),
      porcelain: T({color: '#f7f4ec'}),
      coffeeLiquid: T({color: '#28150c'}),
      orange: T({color: '#ef6a24'}),
      ink: T({color: INK}),
      cautionTape: T({map: drawCautionTape()}),
      blueprintClean: new THREE.MeshBasicMaterial({map: drawBlueprint(hi, false)}),
      blueprintInk: new THREE.MeshBasicMaterial({map: drawBlueprint(hi, true)}),
      newspaper: new THREE.MeshBasicMaterial({map: drawNewspaper(hi)}),
      badge730: new THREE.MeshBasicMaterial({
        map: drawBadge('730 TONS', hi ? 'स्टील डैम्पर गोला' : 'STEEL PENDULUM', '#14202c', '#f2b830', '#ffd86b', '#ffffff', hi),
      }),
      badge80: new THREE.MeshBasicMaterial({
        map: drawBadge('80 MPH', hi ? 'तूफ़ानी हवा' : 'TYPHOON WIND', '#12222c', '#4ad8f0', '#70eeff', '#ffffff', hi),
      }),
      badge100: new THREE.MeshBasicMaterial({
        map: drawBadge('100 MPH', hi ? 'कंक्रीट में दरार!' : 'GLASS POPPING!', '#291722', '#ff5252', '#ff7070', '#ffe066', hi),
      }),
      badge130: new THREE.MeshBasicMaterial({
        map: drawBadge('130 MPH', hi ? 'गोला जाग उठा!' : 'BALL WAKES UP!', '#241c10', '#ffd24d', '#ffe378', '#ffffff', hi),
      }),
      badgeSpeed0: new THREE.MeshBasicMaterial({
        map: drawBadge('0 MPH!', hi ? 'ब्रेक लगे!' : 'HARD BRAKE!', '#2e1010', '#ff5252', '#ff7878', '#ffffff', hi),
      }),
      badgeSpeed60: new THREE.MeshBasicMaterial({
        map: drawBadge('60 MPH', hi ? 'तेज़ रफ़्तार' : 'CRUISING', '#122634', '#4ee8ff', '#7af2ff', '#ffffff', hi),
      }),
      signWind: new THREE.MeshBasicMaterial({map: drawSignStop(hi)}),
    };
  }, [lang]);

export type WreckingWorldMats = ReturnType<typeof useWreckingWorldMats>;

const GoldDamperAssembly: React.FC<{mats: WreckingWorldMats; pos: [number, number, number]; sway: number; radius?: number}> = ({
  mats,
  pos,
  sway,
  radius = 1.4,
}) => (
  <group position={pos}>
    {/* Top suspension ceiling anchor */}
    <mesh position={[0, 3.3, 0]} material={mats.darkSteel}>
      <cylinderGeometry args={[0.9, 1.1, 0.35, 20]} />
    </mesh>
    <group position={[0, 3.2, 0]} rotation={[0, 0, sway]}>
      {/* 4 heavy diagonal steel suspension cables */}
      {[-0.45, 0.45].map((x, i) =>
        [-0.35, 0.35].map((z, j) => (
          <mesh key={`${i}-${j}`} position={[x * 0.6, -1.65, z * 0.6]} rotation={[z * 0.1, 0, -x * 0.12]} material={mats.steel}>
            <cylinderGeometry args={[0.045, 0.045, 3.3, 8]} />
          </mesh>
        )),
      )}
      {/* Giant 730-ton gold sphere */}
      <group position={[0, -3.2, 0]}>
        <mesh material={mats.goldBall} castShadow>
          <sphereGeometry args={[radius, 28, 22]} />
        </mesh>
        {/* Equatorial bolted weld belt */}
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.steel}>
          <torusGeometry args={[radius * 1.01, 0.065, 10, 36]} />
        </mesh>
        {/* Warm glow ring + top clevis collar */}
        <mesh position={[0, radius * 0.92, 0]} material={mats.darkSteel}>
          <cylinderGeometry args={[0.38, 0.48, 0.36, 16]} />
        </mesh>
        <mesh position={[0, -radius * 0.95, 0]} material={mats.goldBright}>
          <cylinderGeometry args={[0.5, 0.32, 0.2, 16]} />
        </mesh>
      </group>
    </group>
  </group>
);

const RainStreaks: React.FC<{mats: WreckingWorldMats; f: number; heavy?: boolean}> = ({mats, f, heavy = false}) => {
  const count = heavy ? 22 : 14;
  return (
    <group>
      {Array.from({length: count}).map((_, i) => {
        const x = ((i * 1.9 + f * 0.22) % 10) - 5;
        const y = 7 - ((i * 2.1 + f * 0.48) % 7.5);
        const z = -3.8 + (i % 4) * 1.6;
        return (
          <mesh key={i} position={[x, y, z]} rotation={[0, 0, -0.32]} material={mats.rain}>
            <boxGeometry args={[0.025, 1.15, 0.025]} />
          </mesh>
        );
      })}
    </group>
  );
};

export const WreckingMultiWorld: React.FC<{mats: WreckingWorldMats; f: number}> = ({mats, f}) => {
  const s = shotAt(f);
  const lf = s.lf;
  const hi = mats.lang === 'hi';

  // Shot 1: Monumental Skyscraper Atrium + 730-ton dangling Gold Ball
  if (s.name === 'hook') {
    const sway = 0.045 * Math.sin(f * 0.055);
    return (
      <group>
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.atriumFloor} receiveShadow>
          <planeGeometry args={[58, 58]} />
        </mesh>
        <mesh position={[0, 14.5, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.atriumWall}><planeGeometry args={[58, 58]} /></mesh>
        <mesh position={[0, 7.2, -27]} material={mats.atriumWall}><planeGeometry args={[58, 15]} /></mesh>
        <mesh position={[0, 7.2, 27]} rotation={[0, Math.PI, 0]} material={mats.atriumWall}><planeGeometry args={[58, 15]} /></mesh>
        <mesh position={[-27, 7.2, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.atriumWall}><planeGeometry args={[58, 15]} /></mesh>
        <mesh position={[27, 7.2, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.atriumWall}><planeGeometry args={[58, 15]} /></mesh>

        {/* Heavy structural I-beams & diagonal steel cross trusses */}
        {[-3.4, 3.4].map((x, idx) => (
          <group key={idx} position={[x, 0, -2.8]}>
            <mesh position={[0, 4.5, 0]} material={mats.darkSteel}><boxGeometry args={[0.45, 9.0, 0.45]} /></mesh>
            <mesh position={[0, 4.5, 3.2]} material={mats.darkSteel}><boxGeometry args={[0.35, 9.0, 0.35]} /></mesh>
            <mesh position={[x > 0 ? -1.4 : 1.4, 3.2, 0]} rotation={[0, 0, x > 0 ? 0.52 : -0.52]} material={mats.steel}>
              <boxGeometry args={[0.18, 4.5, 0.18]} />
            </mesh>
          </group>
        ))}

        {/* Industrial 730 TONS plaque */}
        <group position={[0, 1.85, -3.5]}>
          <mesh material={mats.darkSteel}><boxGeometry args={[2.5, 1.25, 0.14]} /></mesh>
          <mesh position={[0, 0, 0.08]} material={mats.badge730}><planeGeometry args={[2.3, 1.1]} /></mesh>
        </group>

        <GoldDamperAssembly mats={mats} pos={[0, 3.85, -1.2]} sway={sway} radius={1.42} />
      </group>
    );
  }

  // Shot 2: Drafting Table + Blueprint + Falling Pen
  if (s.name === 'inspector') {
    const wPen = W('inspector', hi ? 'पेन' : 'pen');
    const penFall = cl((lf - wPen) / 10);
    const penY = 1.55 - 0.65 * penFall;
    return (
      <group>
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.draftFloor} receiveShadow>
          <planeGeometry args={[58, 58]} />
        </mesh>
        <mesh position={[0, 11.7, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.draftWall}><planeGeometry args={[58, 58]} /></mesh>
        <mesh position={[0, 5.8, -27]} material={mats.draftWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[0, 5.8, 27]} rotation={[0, Math.PI, 0]} material={mats.draftWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[-27, 5.8, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.draftWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[27, 5.8, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.draftWall}><planeGeometry args={[58, 12]} /></mesh>

        {/* Heavy mahogany drafting table in front-center */}
        <group position={[0.1, 0, -0.45]}>
          <mesh position={[-1.1, 0.42, 0]} material={mats.wood}><boxGeometry args={[0.14, 0.84, 1.1]} /></mesh>
          <mesh position={[1.1, 0.42, 0]} material={mats.wood}><boxGeometry args={[0.14, 0.84, 1.1]} /></mesh>
          <mesh position={[0, 0.86, 0]} rotation={[0.16, 0, 0]} material={mats.wood}><boxGeometry args={[2.75, 0.1, 1.55]} /></mesh>
          {/* Blueprint paper sheet */}
          <mesh position={[0, 0.93, 0.04]} rotation={[-Math.PI / 2 + 0.16, 0, 0]} material={penFall > 0.85 ? mats.blueprintInk : mats.blueprintClean}>
            <planeGeometry args={[2.1, 1.32]} />
          </mesh>
          {/* Falling 3D Fountain Pen */}
          <mesh position={[-0.25, penY, 0.2]} rotation={[0.4, 0.2, 0.8 * penFall]} material={mats.goldBall}>
            <cylinderGeometry args={[0.03, 0.025, 0.34, 10]} />
          </mesh>
        </group>
      </group>
    );
  }

  // Shot 3: Wrecking Ball Tower Newspaper Slam
  if (s.name === 'nickname') {
    const wNews = W('nickname', hi ? 'अखबारों' : 'newspapers');
    const pNews = lf >= wNews ? pop((lf - wNews) / 8) : 0;
    const spin = lf >= wNews ? Math.max(0, 1 - (lf - wNews) / 8) * 1.4 : 0;
    return (
      <group>
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.draftFloor} receiveShadow>
          <planeGeometry args={[58, 58]} />
        </mesh>
        <mesh position={[0, 11.7, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.draftWall}><planeGeometry args={[58, 58]} /></mesh>
        <mesh position={[0, 5.8, -27]} material={mats.draftWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[0, 5.8, 27]} rotation={[0, Math.PI, 0]} material={mats.draftWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[-27, 5.8, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.draftWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[27, 5.8, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.draftWall}><planeGeometry args={[58, 12]} /></mesh>

        {pNews > 0.02 && (
          <group position={[0, 1.85, 0.1]} rotation={[-0.08, 0.04, spin]} scale={pNews}>
            <mesh material={mats.ink}><boxGeometry args={[2.16, 2.66, 0.08]} /></mesh>
            <mesh position={[0, 0, 0.05]} material={mats.newspaper}><planeGeometry args={[2.06, 2.56]} /></mesh>
          </group>
        )}
      </group>
    );
  }

  // Shot 4: Rigid Concrete Rival Towers + X-Ray Cutaway
  if (s.name === 'rivals') {
    return (
      <group>
        <mesh material={mats.skyStorm}><sphereGeometry args={[34, 24, 16]} /></mesh>
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.asphaltRoad} receiveShadow>
          <planeGeometry args={[58, 58]} />
        </mesh>

        {/* Background Concrete Skyscrapers */}
        {[[-4.4, 8.2, -5.0, 2.1], [4.2, 8.8, -5.2, 2.2], [-2.5, 6.8, -7.0, 2.0], [2.8, 7.6, -7.2, 2.1]].map(([x, h, z, w], idx) => (
          <group key={idx} position={[x, h / 2, z]}>
            <mesh material={mats.towerFacade}><boxGeometry args={[w, h, w]} /></mesh>
            <mesh position={[0, h / 2 + 0.3, 0]} material={mats.darkSteel}><boxGeometry args={[0.9, 0.6, 0.9]} /></mesh>
          </group>
        ))}

        {/* Center Highlighted X-Ray Cutaway Concrete Tower */}
        <group position={[0, 2.8, -2.5]}>
          <mesh material={mats.concrete}><boxGeometry args={[2.3, 5.6, 1.8]} /></mesh>
          <mesh position={[0, 0, 0.92]} material={mats.xrayGlow}><boxGeometry args={[1.95, 4.9, 0.06]} /></mesh>
          {/* Solid concrete slabs + heavy rigid steel rebar grid inside */}
          {[-1.8, -0.9, 0, 0.9, 1.8].map((y, idx) => (
            <mesh key={idx} position={[0, y, 0.98]} material={mats.darkSteel}><boxGeometry args={[1.75, 0.14, 0.08]} /></mesh>
          ))}
          {[-0.55, 0, 0.55].map((x, idx) => (
            <mesh key={idx} position={[x, 0, 0.98]} material={mats.steel}><boxGeometry args={[0.1, 4.6, 0.08]} /></mesh>
          ))}
        </group>
      </group>
    );
  }

  // Shot 5: Typhoon 80 MPH Street Signs Rip Off
  if (s.name === 'storm80') {
    const wRip = W('storm80', hi ? 'बोर्ड' : 'rip');
    const rip = cl((lf - wRip) / 14);
    return (
      <group>
        <mesh material={mats.skyStorm}><sphereGeometry args={[34, 24, 16]} /></mesh>
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.asphaltWet} receiveShadow>
          <planeGeometry args={[58, 58]} />
        </mesh>
        <RainStreaks mats={mats} f={f} heavy />

        {/* Distant dark skyline silhouettes */}
        {[-4.5, -1.6, 2.4, 5.2].map((x, idx) => (
          <mesh key={idx} position={[x, 4.5, -7.5]} material={mats.towerFacade}><boxGeometry args={[2.2, 9.0, 2.0]} /></mesh>
        ))}

        {/* 80 MPH HUD Pylon */}
        <group position={[-1.4, 2.55, -2.1]}>
          <mesh material={mats.darkSteel}><boxGeometry args={[2.1, 1.08, 0.14]} /></mesh>
          <mesh position={[0, 0, 0.08]} material={mats.badge80}><planeGeometry args={[1.95, 0.95]} /></mesh>
        </group>

        {/* Street Sign Pole + Signboard Ripping Loose */}
        <group position={[1.45, 0, -1.4]}>
          <mesh position={[0, 1.2, 0]} rotation={[0, 0, -0.15]} material={mats.steel}><cylinderGeometry args={[0.05, 0.06, 2.4, 10]} /></mesh>
          <group position={[rip * 2.2, 2.25 + rip * 0.7, rip * 2.8]} rotation={[rip * 1.4, rip * 1.8, -0.35 - rip * 2.2]}>
            <mesh material={mats.darkSteel}><boxGeometry args={[0.92, 0.92, 0.06]} /></mesh>
            <mesh position={[0, 0, 0.04]} material={mats.signWind}><planeGeometry args={[0.84, 0.84]} /></mesh>
          </group>
        </group>
      </group>
    );
  }

  // Shot 6: 100 MPH Glass Windows Popping Out
  if (s.name === 'storm100') {
    const wPop = W('storm100', hi ? 'बाहर' : 'popping');
    const popT = cl((lf - wPop) / 18);
    return (
      <group>
        <mesh material={mats.skyStorm}><sphereGeometry args={[34, 24, 16]} /></mesh>
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.asphaltWet} receiveShadow>
          <planeGeometry args={[58, 58]} />
        </mesh>
        <RainStreaks mats={mats} f={f} heavy />

        {/* 100 MPH Warning Banner */}
        <group position={[0, 3.85, -2.0]}>
          <mesh material={mats.darkSteel}><boxGeometry args={[2.2, 1.1, 0.14]} /></mesh>
          <mesh position={[0, 0, 0.08]} material={mats.badge100}><planeGeometry args={[2.05, 0.96]} /></mesh>
        </group>

        {/* Close Concrete Glass Curtain Wall with Popping Panes */}
        <group position={[0, 2.1, -2.9]}>
          <mesh material={mats.concrete}><boxGeometry args={[4.4, 5.2, 0.6]} /></mesh>
          {[-1.3, 0, 1.3].map((x, cx) =>
            [-0.8, 0.5, 1.7].map((y, cy) => {
              const fly = ((cx + cy) % 2 === 0 ? 1 : 0.6) * popT;
              return (
                <mesh
                  key={`${cx}-${cy}`}
                  position={[x + fly * (cx - 1) * 0.6, y - fly * 0.9, 0.36 + fly * 2.4]}
                  rotation={[fly * 1.1, fly * 0.9, fly * 0.7]}
                  material={mats.glassPane}
                >
                  <boxGeometry args={[0.95, 0.95, 0.05]} />
                </mesh>
              );
            }),
          )}
        </group>
      </group>
    );
  }

  // Shot 7: 130 MPH Tower Bends Sideways -> Inside Gold Ball Wakes Up
  if (s.name === 'storm130') {
    const wWakes = W('storm130', hi ? 'जाग' : 'wakes');
    const inside = lf >= wWakes;
    const sway = inside ? 0.11 * Math.sin((lf - wWakes) * 0.14) : 0;
    const bend = inside ? 0 : -0.075;
    return (
      <group>
        {!inside ? (
          <>
            <mesh material={mats.skyStorm}><sphereGeometry args={[34, 24, 16]} /></mesh>
            <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.asphaltWet} receiveShadow>
              <planeGeometry args={[58, 58]} />
            </mesh>
            <RainStreaks mats={mats} f={f} heavy />
            {/* Bending Wrecking Ball Tower */}
            <group position={[0, 0, -2.5]} rotation={[0, 0, bend]}>
              <mesh position={[0, 3.2, 0]} material={mats.towerFacade}><boxGeometry args={[2.3, 6.4, 2.0]} /></mesh>
              {/* Warm amber 90th-floor chamber glow */}
              <mesh position={[0, 4.4, 1.02]} material={mats.goldBright}><planeGeometry args={[1.6, 1.1]} /></mesh>
            </group>
            <group position={[0, 4.75, -1.3]}>
              <mesh material={mats.darkSteel}><boxGeometry args={[2.2, 1.1, 0.14]} /></mesh>
              <mesh position={[0, 0, 0.08]} material={mats.badge130}><planeGeometry args={[2.05, 0.96]} /></mesh>
            </group>
          </>
        ) : (
          <>
            <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.atriumFloor} receiveShadow>
              <planeGeometry args={[58, 58]} />
            </mesh>
            <mesh position={[0, 14.5, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.atriumWall}><planeGeometry args={[58, 58]} /></mesh>
            <mesh position={[0, 7.2, -27]} material={mats.atriumWall}><planeGeometry args={[58, 15]} /></mesh>
            <mesh position={[0, 7.2, 27]} rotation={[0, Math.PI, 0]} material={mats.atriumWall}><planeGeometry args={[58, 15]} /></mesh>
            <mesh position={[-27, 7.2, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.atriumWall}><planeGeometry args={[58, 15]} /></mesh>
            <mesh position={[27, 7.2, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.atriumWall}><planeGeometry args={[58, 15]} /></mesh>

            {/* Heavy hydraulic damper pistons engaging around gold ball */}
            {[-2.2, 2.2].map((x, idx) => (
              <mesh key={idx} position={[x, 2.4, -1.2]} rotation={[0, 0, x > 0 ? 0.55 : -0.55]} material={mats.steel}>
                <cylinderGeometry args={[0.14, 0.2, 2.2, 12]} />
              </mesh>
            ))}
            <GoldDamperAssembly mats={mats} pos={[0, 3.85, -1.2]} sway={sway} radius={1.4} />
          </>
        )}
      </group>
    );
  }

  // Shot 8: Clean Side-Profile Cutaway Physics Diagram
  if (s.name === 'physics') {
    const wUpright = W('physics', hi ? 'सीधा' : 'upright');
    const u = cl((lf - wUpright) / 14);
    const towerTilt = -0.09 * (1 - u); // tilted right, pulled upright
    const ballSwing = -0.26 * Math.sin(u * Math.PI * 0.65); // swings left!
    return (
      <group>
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.atriumFloor} receiveShadow>
          <planeGeometry args={[58, 58]} />
        </mesh>
        <mesh position={[0, 11.7, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.atriumWall}><planeGeometry args={[58, 58]} /></mesh>
        <mesh position={[0, 5.8, -27]} material={mats.atriumWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[0, 5.8, 27]} rotation={[0, Math.PI, 0]} material={mats.atriumWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[-27, 5.8, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.atriumWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[27, 5.8, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.atriumWall}><planeGeometry args={[58, 12]} /></mesh>

        {/* Cross-Section Skyscraper Frame */}
        <group position={[0.65, 0, -1.6]} rotation={[0, 0, towerTilt]}>
          <mesh position={[-1.05, 2.75, 0]} material={mats.steel}><boxGeometry args={[0.16, 5.5, 0.4]} /></mesh>
          <mesh position={[1.05, 2.75, 0]} material={mats.steel}><boxGeometry args={[0.16, 5.5, 0.4]} /></mesh>
          {[0.6, 1.35, 2.1, 2.85, 5.45].map((y, idx) => (
            <mesh key={idx} position={[0, y, 0]} material={mats.darkSteel}><boxGeometry args={[2.25, 0.12, 0.4]} /></mesh>
          ))}
          {/* Cutaway Gold Damper Sphere swinging left */}
          <group position={[0, 5.3, 0]} rotation={[0, 0, ballSwing]}>
            <mesh position={[0, -0.75, 0]} material={mats.steel}><cylinderGeometry args={[0.04, 0.04, 1.5, 8]} /></mesh>
            <mesh position={[0, -1.45, 0]} material={mats.goldBall}><sphereGeometry args={[0.58, 20, 16]} /></mesh>
          </group>
        </group>

        {/* Wind Force Arrows hitting from Left -> Right */}
        {[2.4, 3.4, 4.3].map((y, idx) => (
          <group key={idx} position={[-1.15 + 0.18 * Math.sin(f * 0.25 + idx), y, -1.4]}>
            <mesh rotation={[0, 0, -Math.PI / 2]} material={mats.windArrow}><cylinderGeometry args={[0.05, 0.05, 0.75, 8]} /></mesh>
            <mesh position={[0.45, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={mats.windArrow}><coneGeometry args={[0.14, 0.28, 10]} /></mesh>
          </group>
        ))}

        {/* Restoring Balance Arrow once ball swings */}
        {u > 0.1 && (
          <group position={[0.65, 5.85, -1.3]}>
            <mesh rotation={[0, 0, Math.PI / 2]} material={mats.greenArrow}><cylinderGeometry args={[0.06, 0.06, 0.85, 8]} /></mesh>
            <mesh position={[-0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.greenArrow}><coneGeometry args={[0.16, 0.3, 10]} /></mesh>
          </group>
        )}
      </group>
    );
  }

  // Shot 9: 3D Car Cockpit Brakes Analogy -> Match Cut Back to Gold Ball
  if (s.name === 'car') {
    const wBrakes = W('car', hi ? 'ब्रेक' : 'brakes');
    const wBall = W('car', hi ? 'गोला' : 'ball');
    const braked = lf >= wBrakes;
    const isBallCut = lf >= wBall;
    const roadScroll = braked ? 0 : (f * 0.45) % 4;
    if (isBallCut) {
      return (
        <group>
          <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.atriumFloor} receiveShadow>
            <planeGeometry args={[58, 58]} />
          </mesh>
          <mesh position={[0, 11.7, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.atriumWall}><planeGeometry args={[58, 58]} /></mesh>
          <mesh position={[0, 5.8, -27]} material={mats.atriumWall}><planeGeometry args={[58, 12]} /></mesh>
          <mesh position={[0, 5.8, 27]} rotation={[0, Math.PI, 0]} material={mats.atriumWall}><planeGeometry args={[58, 12]} /></mesh>
          <mesh position={[-27, 5.8, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.atriumWall}><planeGeometry args={[58, 12]} /></mesh>
          <mesh position={[27, 5.8, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.atriumWall}><planeGeometry args={[58, 12]} /></mesh>
          <GoldDamperAssembly mats={mats} pos={[0, 3.85, -1.2]} sway={-0.18 * Math.sin((lf - wBall) * 0.14)} radius={1.35} />
        </group>
      );
    }
    return (
      <group>
        <mesh material={mats.skyAtrium}><sphereGeometry args={[34, 24, 16]} /></mesh>
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.asphaltRoad} receiveShadow>
          <planeGeometry args={[58, 58]} />
        </mesh>
        {/* Scrolling road lane posts outside */}
        {[-12, -8, -4, 0].map((z, idx) => (
          <mesh key={idx} position={[-2.2, 0.9, z + roadScroll]} material={mats.steel}><cylinderGeometry args={[0.06, 0.06, 1.8, 8]} /></mesh>
        ))}

        {/* Modern 3D Car Cockpit + Seat + Dashboard + Steering Wheel */}
        <group position={[0, 0, 0.85]}>
          {/* Car floor & sculpted driver seat */}
          <mesh position={[0, 0.12, 0]} material={mats.darkSteel}><boxGeometry args={[2.0, 0.24, 2.2]} /></mesh>
          <mesh position={[0, 0.85, 0.45]} rotation={[-0.12, 0, 0]} material={mats.darkLeather}><boxGeometry args={[0.72, 1.05, 0.22]} /></mesh>
          {/* Dashboard + Digital Speedometer */}
          <mesh position={[0, 0.72, -0.65]} material={mats.darkLeather}><boxGeometry args={[1.95, 0.36, 0.55]} /></mesh>
          <mesh position={[0.55, 0.96, -0.58]} material={braked ? mats.badgeSpeed0 : mats.badgeSpeed60}>
            <planeGeometry args={[0.68, 0.34]} />
          </mesh>
          {/* 3D Steering Wheel */}
          <mesh position={[-0.08, 0.94, -0.32]} rotation={[0.45, 0, 0]} material={mats.darkSteel}>
            <torusGeometry args={[0.22, 0.035, 10, 24]} />
          </mesh>
          {/* A-pillars & Roof Frame */}
          <mesh position={[-0.95, 1.4, -0.75]} rotation={[0.42, 0, 0]} material={mats.darkSteel}><boxGeometry args={[0.1, 1.25, 0.1]} /></mesh>
          <mesh position={[0.95, 1.4, -0.75]} rotation={[0.42, 0, 0]} material={mats.darkSteel}><boxGeometry args={[0.1, 1.25, 0.1]} /></mesh>
          <mesh position={[0, 1.98, 0.05]} material={mats.darkSteel}><boxGeometry args={[2.0, 0.1, 2.0]} /></mesh>
        </group>
      </group>
    );
  }

  // Shot 10: Golden Morning Aftermath + Shattered Glass Piles + Caution Tape
  if (s.name === 'morning') {
    return (
      <group>
        <mesh material={mats.skyMorning}><sphereGeometry args={[34, 24, 16]} /></mesh>
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.asphaltRoad} receiveShadow>
          <planeGeometry args={[58, 58]} />
        </mesh>

        {/* Scarred Concrete Rival Towers with Broken Panes */}
        {[-3.4, 3.4].map((x, idx) => (
          <mesh key={idx} position={[x, 4.5, -5.0]} material={mats.towerBroken}><boxGeometry args={[2.4, 9.0, 2.2]} /></mesh>
        ))}

        {/* Glistening 3D Shattered Glass Shards scattered on asphalt */}
        {Array.from({length: 28}).map((_, i) => {
          const x = -2.6 + (i % 7) * 0.85 + Math.sin(i * 3) * 0.18;
          const z = -2.2 + Math.floor(i / 7) * 0.95;
          return (
            <mesh key={i} position={[x, 0.06, z]} rotation={[0.6, i * 0.8, 0.4]} material={mats.glassShard}>
              <coneGeometry args={[0.16, 0.34, 4]} />
            </mesh>
          );
        })}

        {/* Orange Traffic Cones & Yellow Caution Tape */}
        {[-2.2, 0, 2.2].map((x, idx) => (
          <mesh key={idx} position={[x, 0.34, -0.4]} material={mats.orange}><coneGeometry args={[0.2, 0.68, 12]} /></mesh>
        ))}
        <mesh position={[0, 0.56, -0.4]} material={mats.cautionTape}><boxGeometry args={[4.6, 0.09, 0.03]} /></mesh>
      </group>
    );
  }

  // Shot 11: 90th Floor Sky-Suite — Inspector Staring at Ripple-Free Coffee Cup
  const wRipple = W('coffee', hi ? 'लहर' : 'ripple');
  const pRipple = lf >= wRipple ? pop((lf - wRipple) / 10) : 0;
  return (
    <group>
      <mesh material={mats.skyMorning}><sphereGeometry args={[34, 24, 16]} /></mesh>
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.suiteFloor} receiveShadow>
        <planeGeometry args={[58, 58]} />
      </mesh>
      <mesh position={[0, 11.7, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.suiteWall}><planeGeometry args={[58, 58]} /></mesh>
      <mesh position={[-27, 5.8, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.suiteWall}><planeGeometry args={[58, 12]} /></mesh>
      <mesh position={[27, 5.8, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.suiteWall}><planeGeometry args={[58, 12]} /></mesh>

      {/* Panoramic floor-to-ceiling window mullions overlooking golden city & peaceful gold ball */}
      {[-3.2, -1.1, 1.1, 3.2].map((x, idx) => (
        <mesh key={idx} position={[x, 3.2, -3.2]} material={mats.darkSteel}><boxGeometry args={[0.14, 6.4, 0.16]} /></mesh>
      ))}
      <GoldDamperAssembly mats={mats} pos={[-1.4, 3.6, -5.2]} sway={0.01} radius={1.2} />

      {/* Sleek Walnut Table & Pristine White Coffee Cup (Flat Mirror-Smooth Coffee) */}
      <group position={[0.55, 0, 1.15]}>
        <mesh position={[0, 0.42, 0]} material={mats.darkSteel}><cylinderGeometry args={[0.07, 0.09, 0.84, 12]} /></mesh>
        <mesh position={[0, 0.03, 0]} material={mats.darkSteel}><cylinderGeometry args={[0.35, 0.38, 0.06, 18]} /></mesh>
        <mesh position={[0, 0.85, 0]} material={mats.wood}><cylinderGeometry args={[0.52, 0.52, 0.07, 24]} /></mesh>
        {/* Saucer + Coffee Cup + Flat Black Coffee Surface */}
        <group position={[0, 0.9, 0]} scale={1 + 0.08 * pRipple}>
          <mesh material={mats.porcelain}><cylinderGeometry args={[0.21, 0.15, 0.03, 20]} /></mesh>
          <mesh position={[0, 0.09, 0]} material={mats.porcelain}><cylinderGeometry args={[0.13, 0.1, 0.15, 20]} /></mesh>
          <mesh position={[0.13, 0.09, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.porcelain}>
            <torusGeometry args={[0.05, 0.016, 8, 16]} />
          </mesh>
          <mesh position={[0, 0.162, 0]} material={mats.coffeeLiquid}><cylinderGeometry args={[0.118, 0.118, 0.012, 20]} /></mesh>
        </group>
      </group>
    </group>
  );
};
