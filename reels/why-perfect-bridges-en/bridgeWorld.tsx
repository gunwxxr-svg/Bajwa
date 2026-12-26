// Procedural 3D Twin Suspension Bridge Canyon World for "Why Perfect Bridges Collapse"
// Built in the animated-shorts-kit toon + dark ink style (deterministic pure function of frame f).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon, LOOK_SKY, type Tod} from '../../engine/look/look';
import {cl, ease} from '../../engine/core/clock';

const INK = '#241726';
const toon = lookToon;

const mkCanvas = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

const asTex = (c: HTMLCanvasElement, rx = 1, ry = 1) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
};

function makeAsphaltTex(stripes = true, rx = 6, ry = 1) {
  const c = mkCanvas(512, 256);
  const g = c.getContext('2d')!;
  g.fillStyle = '#484d58';
  g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 420; i++) {
    const x = (i * 73) % 512;
    const y = (i * 41) % 256;
    g.fillStyle = i % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(20,18,28,0.12)';
    g.fillRect(x, y, 4 + (i % 5), 2);
  }
  if (stripes) {
    g.fillStyle = '#f2ead0';
    g.fillRect(0, 12, 512, 10);
    g.fillRect(0, 234, 512, 10);
    g.fillStyle = '#f4c84a';
    for (let x = 20; x < 512; x += 96) g.fillRect(x, 121, 52, 14);
  }
  return asTex(c, rx, ry);
}

function makeRiverTex() {
  const c = mkCanvas(512, 512);
  const g = c.getContext('2d')!;
  g.fillStyle = '#2d769e';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 18; i++) {
    const x = (i * 67) % 512;
    g.fillStyle = i % 3 === 0 ? 'rgba(200,240,255,0.34)' : 'rgba(72,158,196,0.36)';
    g.fillRect(x, 0, 14 + (i % 4) * 8, 512);
  }
  g.fillStyle = 'rgba(240,250,255,0.45)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 91) % 490;
    const y = (i * 127) % 490;
    g.beginPath();
    g.roundRect(x, y, 8, 42 + (i % 3) * 18, 4);
    g.fill();
  }
  return asTex(c, 2, 10);
}

function makeNewspaperTex(lang: 'hi' | 'en') {
  const c = mkCanvas(512, 512);
  const g = c.getContext('2d')!;
  g.fillStyle = '#f4ecd8';
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = INK;
  g.lineWidth = 14;
  g.strokeRect(10, 10, 492, 492);
  g.fillStyle = '#b4322a';
  g.fillRect(28, 28, 456, 62);
  g.fillStyle = '#fffaf0';
  g.textAlign = 'center';
  g.font = lang === 'hi' ? '800 22px "Noto Sans Devanagari", sans-serif' : '900 22px "Archivo Black", Impact, sans-serif';
  g.fillText(lang === 'hi' ? 'द डेली टाइम्स • ताज़ा ख़बर' : 'THE DAILY CHRONICLE • EXTRA', 256, 67);
  g.fillStyle = INK;
  g.font = lang === 'hi' ? '800 24px "Noto Sans Devanagari", sans-serif' : '900 24px "Archivo Black", Impact, sans-serif';
  g.fillText(lang === 'hi' ? 'सीटी वाला पुल!' : 'THE WHISTLING', 256, 152);
  g.fillText(lang === 'hi' ? 'ड्राइवर घबराए — बंद करो!' : 'BRIDGE!', 256, 194);
  // Stylized bridge illustration box
  g.fillStyle = '#bdd6ea';
  g.fillRect(58, 224, 396, 178);
  g.strokeStyle = INK;
  g.lineWidth = 6;
  g.strokeRect(58, 224, 396, 178);
  // Red bridge sketch inside newspaper
  g.fillStyle = '#c44536';
  g.fillRect(118, 250, 20, 128);
  g.fillRect(374, 250, 20, 128);
  g.fillRect(68, 340, 376, 18);
  g.strokeStyle = '#241726';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(128, 256);
  g.quadraticCurveTo(256, 338, 384, 256);
  g.stroke();
  // Wind swirl marks
  g.strokeStyle = '#2e7aa8';
  g.lineWidth = 4;
  for (const wy of [282, 306, 326]) {
    g.beginPath();
    g.moveTo(175, wy);
    g.bezierCurveTo(220, wy - 14, 275, wy + 14, 330, wy);
    g.stroke();
  }
  g.fillStyle = '#5c5346';
  for (let i = 0; i < 4; i++) {
    g.fillRect(58, 424 + i * 16, 184, 8);
    g.fillRect(270, 424 + i * 16, 184, 8);
  }
  return asTex(c, 1, 1);
}

function makeSkyTex(tod: Tod, storm: number) {
  const c = mkCanvas(1024, 512);
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 0, 512);
  if (storm > 0.35) {
    grad.addColorStop(0, '#141a36');
    grad.addColorStop(0.45, '#252d57');
    grad.addColorStop(0.76, '#48527d');
    grad.addColorStop(0.92, '#737ba0');
    grad.addColorStop(1, '#313752');
  } else if (tod === 'golden') {
    grad.addColorStop(0, '#3a4fa8');
    grad.addColorStop(0.38, '#8d6ba0');
    grad.addColorStop(0.68, '#eb925d');
    grad.addColorStop(0.88, '#ffd285');
    grad.addColorStop(1, '#b87d64');
  } else {
    const sk = LOOK_SKY.day;
    for (const [s, col] of sk.stops) grad.addColorStop(s, col);
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, 1024, 512);
  // Stylized clouds
  const cloudCol = storm > 0.35 ? 'rgba(62,72,108,0.85)' : tod === 'golden' ? 'rgba(255,216,178,0.9)' : 'rgba(255,255,255,0.94)';
  const shadeCol = storm > 0.35 ? 'rgba(28,34,58,0.75)' : tod === 'golden' ? 'rgba(182,110,126,0.45)' : 'rgba(155,180,224,0.45)';
  for (let i = 0; i < 14; i++) {
    const cx = (i * 84 + 30) % 1024;
    const cy = 105 + (i % 4) * 44;
    const rx = 56 + (i % 3) * 26;
    const ry = 22 + (i % 2) * 10;
    g.fillStyle = shadeCol;
    g.beginPath();
    g.ellipse(cx, cy + 8, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = cloudCol;
    g.beginPath();
    g.ellipse(cx, cy, rx * 0.94, ry * 0.9, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(cx - rx * 0.35, cy - 8, rx * 0.42, ry * 0.72, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(cx + rx * 0.3, cy - 5, rx * 0.36, ry * 0.65, 0, 0, Math.PI * 2);
    g.fill();
  }
  // Distant mountain silhouette band near horizon
  const mCol = storm > 0.35 ? '#1f2544' : tod === 'golden' ? '#7a5c7e' : '#89a8cb';
  g.fillStyle = mCol;
  g.beginPath();
  g.moveTo(0, 512);
  for (let x = 0; x <= 1024; x += 32) {
    const h = 385 - Math.abs(Math.sin(x * 0.011)) * 58 - Math.abs(Math.cos(x * 0.025)) * 28;
    g.lineTo(x, h);
  }
  g.lineTo(1024, 512);
  g.closePath();
  g.fill();
  return asTex(c, 1, 1);
}

const useParabolicCable = (x0: number, y0: number, x1: number, y1: number, sag: number, z: number, radius: number) =>
  useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const x = x0 + (x1 - x0) * u;
      const lin = y0 + (y1 - y0) * u;
      const y = lin - 4 * sag * u * (1 - u);
      pts.push(new THREE.Vector3(x, y, z));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, radius, 6, false);
  }, [x0, y0, x1, y1, sag, z, radius]);

const MiniCar: React.FC<{x: number; y?: number; z: number; col: string; ry?: number; roll?: number}> = ({x, y = 0, z, col, ry = 0, roll = 0}) => (
  <group position={[x, y, z]} rotation={[roll, ry, 0]}>
    <mesh position={[0, 0.42, 0]} castShadow>
      <boxGeometry args={[3.3, 0.56, 1.48]} />
      <meshToonMaterial color={col} />
    </mesh>
    <mesh position={[-0.15, 0.96, 0]} castShadow>
      <boxGeometry args={[1.85, 0.58, 1.32]} />
      <meshToonMaterial color={col} />
    </mesh>
    <mesh position={[-0.15, 0.98, 0.67]}>
      <boxGeometry args={[1.55, 0.36, 0.04]} />
      <meshBasicMaterial color="#cde7f8" />
    </mesh>
    <mesh position={[-0.15, 0.98, -0.67]}>
      <boxGeometry args={[1.55, 0.36, 0.04]} />
      <meshBasicMaterial color="#cde7f8" />
    </mesh>
    <mesh position={[1.66, 0.48, 0.48]}>
      <sphereGeometry args={[0.14, 8, 8]} />
      <meshBasicMaterial color="#fff3b5" />
    </mesh>
    <mesh position={[1.66, 0.48, -0.48]}>
      <sphereGeometry args={[0.14, 8, 8]} />
      <meshBasicMaterial color="#fff3b5" />
    </mesh>
    {([[-1.05, 0.72], [1.05, 0.72], [-1.05, -0.72], [1.05, -0.72]] as [number, number][]).map(([wx, wz], i) => (
      <mesh key={i} position={[wx, 0.28, wz]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 0.22, 12]} />
        <meshToonMaterial color="#252029" />
      </mesh>
    ))}
  </group>
);

const BridgeTower: React.FC<{x: number; zCenter: number; col: string; darkCol: string; halfW: number}> = ({x, zCenter, col, darkCol, halfW}) => (
  <group position={[x, 0, zCenter]}>
    {[-halfW, halfW].map((dz, i) => (
      <group key={i} position={[0, 0, dz]}>
        <mesh position={[0, -1.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.25, 32.5, 0.92]} />
          <meshToonMaterial color={col} />
        </mesh>
        <mesh position={[0, 14.8, 0]} castShadow>
          <boxGeometry args={[1.55, 0.9, 1.18]} />
          <meshToonMaterial color={darkCol} />
        </mesh>
        <mesh position={[0, -16.8, 0]} receiveShadow>
          <boxGeometry args={[2.5, 3.2, 2.2]} />
          <meshToonMaterial color="#9c938c" />
        </mesh>
      </group>
    ))}
    {[6.8, 10.6, 13.7].map((sy, i) => (
      <mesh key={i} position={[0, sy, 0]} castShadow>
        <boxGeometry args={[0.92, i === 2 ? 1.15 : 0.72, halfW * 2 - 0.5]} />
        <meshToonMaterial color={darkCol} />
      </mesh>
    ))}
    <mesh position={[0, -5.2, 0]} receiveShadow>
      <boxGeometry args={[0.95, 0.85, halfW * 2 - 0.5]} />
      <meshToonMaterial color={darkCol} />
    </mesh>
    <mesh position={[0, -10.8, 0]} receiveShadow>
      <boxGeometry args={[0.95, 0.85, halfW * 2 - 0.5]} />
      <meshToonMaterial color={darkCol} />
    </mesh>
  </group>
);

const PineTree: React.FC<{p: [number, number, number]; s?: number; autumn?: number}> = ({p, s = 1, autumn = 0}) => {
  const leafA = autumn > 0.3 ? '#d96b2c' : '#356d45';
  const leafB = autumn > 0.3 ? '#eaa032' : '#4a8c57';
  return (
    <group position={p} scale={s}>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.18, 0.28, 1.8, 7]} />
        <meshToonMaterial color="#6b442b" />
      </mesh>
      <mesh position={[0, 2.4, 0]} castShadow>
        <coneGeometry args={[1.4, 2.6, 7]} />
        <meshToonMaterial color={leafA} />
      </mesh>
      <mesh position={[0, 3.8, 0]} castShadow>
        <coneGeometry args={[1.05, 2.2, 7]} />
        <meshToonMaterial color={leafB} />
      </mesh>
      <mesh position={[0, 4.9, 0]} castShadow>
        <coneGeometry args={[0.68, 1.6, 7]} />
        <meshToonMaterial color={leafA} />
      </mesh>
    </group>
  );
};

export type BridgeMats = {
  asphaltHero: THREE.CanvasTexture;
  asphaltRival: THREE.CanvasTexture;
  river: THREE.CanvasTexture;
  paper: THREE.CanvasTexture;
  skyDay: THREE.CanvasTexture;
  skyGold: THREE.CanvasTexture;
  skyStorm: THREE.CanvasTexture;
  heroSteel: THREE.MeshToonMaterial;
  heroDark: THREE.MeshToonMaterial;
  rivalConc: THREE.MeshToonMaterial;
  rivalDark: THREE.MeshToonMaterial;
  cable: THREE.MeshToonMaterial;
  cliff: THREE.MeshToonMaterial;
  cliffDark: THREE.MeshToonMaterial;
  grass: THREE.MeshToonMaterial;
};

export function useBridgeMats(lang: 'hi' | 'en'): BridgeMats {
  return useMemo(() => ({
    asphaltHero: makeAsphaltTex(true, 4, 1),
    asphaltRival: makeAsphaltTex(true, 6, 1),
    river: makeRiverTex(),
    paper: makeNewspaperTex(lang),
    skyDay: makeSkyTex('day', 0),
    skyGold: makeSkyTex('golden', 0),
    skyStorm: makeSkyTex('day', 1),
    heroSteel: toon({color: '#c94436'}, 0.2),
    heroDark: toon({color: '#8f2920'}, 0.15),
    rivalConc: toon({color: '#ece6db'}, 0.1),
    rivalDark: toon({color: '#b8b2a8'}, 0.1),
    cable: toon({color: '#343642'}, 0.4),
    cliff: toon({color: '#b97b56'}),
    cliffDark: toon({color: '#8f593f'}),
    grass: toon({color: '#5a8f52'}),
  }), [lang]);
}

export type BridgeState = {
  shot: string;
  lf: number;
  wind: number;      // 0..1 intensity
  autumn: number;    // 0..1 autumn leaves + warm tint
  storm: number;     // 0..1 dark storm sky + rain
  sparks: number;    // 0..1 saw/drill sparks on hero bridge
  twist: number;     // 0..1 rival bridge torsion twist
  snap: number;      // 0..1 rival bridge snaps & falls into canyon
  showPaper: boolean;
  showCars: boolean;
  showRibbon: boolean;
};

export const BridgeWorld: React.FC<{d: BridgeMats; f: number; tod: Tod; st: BridgeState}> = ({d, f, tod, st}) => {
  const t = f / 30;
  // Scroll river subtly
  const riverOff = (t * 0.22) % 1;
  d.river.offset.y = -riverOff;

  // Sky texture selection
  const skyTex = st.storm > 0.35 ? d.skyStorm : tod === 'golden' ? d.skyGold : d.skyDay;

  // Hero bridge barely sways a few inches even in strongest storm!
  const heroSwayRoll = st.storm > 0.1 ? Math.sin(t * 2.2) * 0.016 * st.wind : 0;
  const heroSwayY = st.storm > 0.1 ? Math.sin(t * 3.1) * 0.04 * st.wind : 0;

  // Rival solid bridge catches wind like a sail -> violent torsional wave -> snap!
  const twistAmp = st.twist * (0.28 + 0.22 * st.storm);
  const rivalRoll = Math.sin(t * 2.6) * twistAmp;
  const rivalHeave = Math.sin(t * 2.6 + 0.8) * twistAmp * 1.15;
  const snapEase = ease(cl(st.snap));

  // Parabolic cables for hero (z = 0 ± 3.75) and rival (z = -17 ± 3.75)
  const hCabL = useParabolicCable(-12.5, 14.3, 12.5, 14.3, 10.6, -3.75, 0.18);
  const hCabR = useParabolicCable(-12.5, 14.3, 12.5, 14.3, 10.6, 3.75, 0.18);
  const hBackWL = useParabolicCable(-24, 1.5, -12.5, 14.3, 1.8, -3.75, 0.16);
  const hBackWR = useParabolicCable(-24, 1.5, -12.5, 14.3, 1.8, 3.75, 0.16);
  const hBackEL = useParabolicCable(12.5, 14.3, 24, 1.5, 1.8, -3.75, 0.16);
  const hBackER = useParabolicCable(12.5, 14.3, 24, 1.5, 1.8, 3.75, 0.16);

  const rCabL = useParabolicCable(-12.5, 14.3, 12.5, 14.3, 10.6, -3.75, 0.18);
  const rCabR = useParabolicCable(-12.5, 14.3, 12.5, 14.3, 10.6, 3.75, 0.18);

  const suspXs = [-10, -7.5, -5, -2.5, 0, 2.5, 5, 7.5, 10];
  const cableY = (x: number) => {
    const u = (x + 12.5) / 25;
    return 14.3 - 4 * 10.6 * u * (1 - u);
  };

  // Hero bridge deck segments with visible dramatic wind-relief SLOTS cutting across steel!
  const heroDeckSlices: [number, number][] = [
    [-25, -12.8], [-12.0, -7.4], [-6.6, -2.4], [-1.6, 1.6], [2.4, 6.6], [7.4, 12.0], [12.8, 25],
  ];

  // Classic cars moving on rival bridge when intact
  const carSpecs = [
    {speed: 5.4, off: -16, z: -15.4, col: '#d9534f', dir: 1},
    {speed: 4.8, off: -4, z: -15.4, col: '#f0b429', dir: 1},
    {speed: 5.1, off: 8, z: -18.5, col: '#3a7ca5', dir: -1},
    {speed: 4.5, off: -10, z: -18.5, col: '#5a9e6f', dir: -1},
  ];

  return (
    <group>
      {/* 360° Painted Sky Dome + Cap */}
      <mesh position={[0, 34, -8]}>
        <cylinderGeometry args={[145, 145, 160, 48, 1, true]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} fog={false} />
      </mesh>
      <mesh position={[0, 114, -8]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[146, 36]} />
        <meshBasicMaterial color={st.storm > 0.35 ? '#141a36' : tod === 'golden' ? '#3a4fa8' : '#2f6fd0'} fog={false} />
      </mesh>

      {/* Deep Canyon Floor & Rushing River */}
      <mesh position={[0, -18.2, -8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[280, 280]} />
        <meshToonMaterial color={st.storm > 0.35 ? '#2d3a36' : '#537a4e'} />
      </mesh>
      <mesh position={[0, -17.9, -8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[24, 240]} />
        <meshBasicMaterial map={d.river} />
      </mesh>

      {/* West & East Canyon Cliffs + Grassy Road Plateaus */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 34, -9.2, -8]} receiveShadow>
            <boxGeometry args={[32, 18, 92]} />
            <meshToonMaterial color={d.cliff.color} />
          </mesh>
          <mesh position={[side * 34, -0.35, -8]} receiveShadow>
            <boxGeometry args={[32, 0.7, 92]} />
            <meshToonMaterial color={st.autumn > 0.3 ? '#8c763f' : '#5a8f52'} />
          </mesh>
          {/* Approach roads */}
          <mesh position={[side * 32, -0.02, 0]} receiveShadow>
            <boxGeometry args={[28, 0.14, 7.2]} />
            <meshToonMaterial map={d.asphaltHero} />
          </mesh>
          <mesh position={[side * 32, -0.02, -17]} receiveShadow>
            <boxGeometry args={[28, 0.14, 6.8]} />
            <meshToonMaterial map={d.asphaltRival} />
          </mesh>
          {/* Stepped rock mesas for scenic silhouette */}
          <mesh position={[side * 21.5, -10.5, -8]} rotation={[0, 0, side * 0.24]}>
            <boxGeometry args={[8.5, 19, 86]} />
            <meshToonMaterial color={d.cliffDark.color} />
          </mesh>
          <mesh position={[side * 52, 8, -28]}>
            <boxGeometry args={[22, 24, 42]} />
            <meshToonMaterial color={d.cliff.color} />
          </mesh>
          <mesh position={[side * 54, 6, 18]}>
            <boxGeometry args={[24, 18, 36]} />
            <meshToonMaterial color={d.cliffDark.color} />
          </mesh>
          {/* Pine trees on canyon rim */}
          {[-26, -12, 8, 16, 26].map((tz, ti) => (
            <PineTree key={ti} p={[side * (23 + (ti % 2) * 5.5), 0, tz]} s={1.0 + (ti % 3) * 0.28} autumn={st.autumn} />
          ))}
        </group>
      ))}

      {/* ================= HERO BRIDGE (SLOTTED STEEL, z = 0) ================= */}
      <group position={[0, 0, 0]}>
        <BridgeTower x={-12.5} zCenter={0} col="#c94436" darkCol="#8c261d" halfW={3.85} />
        <BridgeTower x={12.5} zCenter={0} col="#c94436" darkCol="#8c261d" halfW={3.85} />
        <mesh geometry={hCabL} material={d.cable} />
        <mesh geometry={hCabR} material={d.cable} />
        <mesh geometry={hBackWL} material={d.cable} />
        <mesh geometry={hBackWR} material={d.cable} />
        <mesh geometry={hBackEL} material={d.cable} />
        <mesh geometry={hBackER} material={d.cable} />

        {/* Vertical suspender cables */}
        {suspXs.map((sx) => {
          const topY = cableY(sx);
          const h = Math.max(0.6, topY - 0.1);
          return [-3.75, 3.75].map((sz) => (
            <mesh key={`${sx}_${sz}`} position={[sx, h / 2, sz]}>
              <cylinderGeometry args={[0.045, 0.045, h, 5]} />
              <meshToonMaterial color="#343642" />
            </mesh>
          ));
        })}

        {/* Hero deck — barely sways a few inches even in fierce storm */}
        <group rotation={[heroSwayRoll, 0, 0]} position={[0, heroSwayY, 0]}>
          {/* Solid outer structural edge girders leaving unmistakable wind-relief gaps between slices! */}
          {[-3.2, 3.2].map((gz, gi) => (
            <mesh key={gi} position={[0, -0.45, gz]} castShadow receiveShadow>
              <boxGeometry args={[52, 0.85, 0.72]} />
              <meshToonMaterial color="#c94436" />
            </mesh>
          ))}
          {heroDeckSlices.map(([x0, x1], i) => {
            const w = x1 - x0;
            const cx = (x0 + x1) / 2;
            return (
              <group key={i} position={[cx, 0, 0]}>
                <mesh position={[0, -0.18, 0]} receiveShadow>
                  <boxGeometry args={[w, 0.36, 6.2]} />
                  <meshToonMaterial color="#7d251d" />
                </mesh>
                <mesh position={[0, 0.005, 0]} receiveShadow>
                  <boxGeometry args={[w, 0.04, 5.7]} />
                  <meshToonMaterial map={d.asphaltHero} />
                </mesh>
              </group>
            );
          })}
          {/* Steel wind-grating bars visible right inside every cut slot! */}
          {[-12.4, -7.0, -2.0, 2.0, 7.0, 12.4].map((gx, i) => (
            <group key={i} position={[gx, -0.06, 0]}>
              {[-2.2, -1.1, 0, 1.1, 2.2].map((bz, bi) => (
                <mesh key={bi} position={[0, -0.05, bz]}>
                  <boxGeometry args={[0.82, 0.14, 0.09]} />
                  <meshToonMaterial color="#404552" />
                </mesh>
              ))}
              {/* Subtle glowing rim on hero's freshly cut center gap (-2.0 / +2.0) */}
              {Math.abs(gx) === 2.0 && (
                <mesh position={[0, 0.04, 0]}>
                  <boxGeometry args={[0.78, 0.03, 5.2]} />
                  <meshBasicMaterial color="#ffb84d" transparent opacity={st.sparks > 0.1 ? 0.55 : 0.18} />
                </mesh>
              )}
            </group>
          ))}
          {/* Clean low guardrails along north/south edge */}
          {[-3.45, 3.45].map((rz, ri) => (
            <group key={ri}>
              <mesh position={[0, 0.88, rz]}>
                <boxGeometry args={[48, 0.09, 0.1]} />
                <meshToonMaterial color="#e8eaee" />
              </mesh>
              <mesh position={[0, 0.45, rz]}>
                <boxGeometry args={[48, 0.06, 0.07]} />
                <meshToonMaterial color="#c94436" />
              </mesh>
              {Array.from({length: 19}, (_, i) => -18 + i * 2).map((px, pi) => (
                <mesh key={pi} position={[px, 0.45, rz]}>
                  <boxGeometry args={[0.1, 0.9, 0.1]} />
                  <meshToonMaterial color="#a82c22" />
                </mesh>
              ))}
            </group>
          ))}
          {/* Portable steel cutter / saw cart right near the cut slot */}
          <group position={[-2.05, 0.0, -1.6]}>
            <mesh position={[0, 0.36, 0]} castShadow>
              <boxGeometry args={[0.92, 0.56, 0.62]} />
              <meshToonMaterial color="#f0a024" />
            </mesh>
            <mesh position={[0.42, 0.25, 0.36]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.28, 0.28, 0.05, 16]} />
              <meshToonMaterial color="#cfd6de" />
            </mesh>
            {([-0.3, 0.3] as number[]).map((wx) => (
              <mesh key={wx} position={[wx, 0.12, 0.34]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.12, 0.12, 0.08, 10]} />
                <meshToonMaterial color="#252029" />
              </mesh>
            ))}
          </group>
          {/* Hazard cones framing the work gap */}
          {([[-3.0, 1.35], [3.0, 1.35], [-3.0, -1.65]] as [number, number][]).map(([cx, cz], ci) => (
            <group key={ci} position={[cx, 0, cz]}>
              <mesh position={[0, 0.04, 0]}>
                <boxGeometry args={[0.42, 0.08, 0.42]} />
                <meshToonMaterial color="#2b2b34" />
              </mesh>
              <mesh position={[0, 0.32, 0]} castShadow>
                <coneGeometry args={[0.18, 0.56, 8]} />
                <meshToonMaterial color="#f46c22" />
              </mesh>
              <mesh position={[0, 0.35, 0]}>
                <cylinderGeometry args={[0.095, 0.12, 0.1, 8]} />
                <meshBasicMaterial color="#fff8ea" />
              </mesh>
            </group>
          ))}
          {/* Opening-day red ribbon stretched across hero approach */}
          {st.showRibbon && (
            <group position={[-6.2, 0, 0]}>
              <mesh position={[0, 0.96, 0]}>
                <boxGeometry args={[0.08, 0.24, 6.4]} />
                <meshBasicMaterial color="#e02e2e" />
              </mesh>
            </group>
          )}
        </group>

        {/* Bright animated cutting sparks right at the gap in HOOK/BOSS! */}
        {st.sparks > 0.05 && (
          <group position={[-1.95, 0.18, -0.9]}>
            {Array.from({length: 12}, (_, i) => {
              const ph = ((t * 4.5 + i * 0.29) % 1);
              const ang = i * 0.52;
              const sx = Math.cos(ang) * ph * 1.4;
              const sy = ph * 1.35 - ph * ph * 1.4 + 0.1;
              const sz = Math.sin(ang) * ph * 1.1;
              return (
                <mesh key={i} position={[sx, sy, sz]} scale={(1 - ph * 0.7) * st.sparks}>
                  <octahedronGeometry args={[0.11, 0]} />
                  <meshBasicMaterial color={i % 2 ? '#ffe566' : '#ff8c24'} />
                </mesh>
              );
            })}
          </group>
        )}
      </group>

      {/* ================= RIVAL "PERFECT" SOLID BRIDGE (z = -17) ================= */}
      <group position={[0, 0, -17]}>
        <BridgeTower x={-12.5} zCenter={0} col="#ece6db" darkCol="#b0aaa0" halfW={3.85} />
        <BridgeTower x={12.5} zCenter={0} col="#ece6db" darkCol="#b0aaa0" halfW={3.85} />
        <mesh geometry={rCabL} material={d.cable} />
        <mesh geometry={rCabR} material={d.cable} />

        {/* Approach ramps (remain intact) */}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 19, -0.18, 0]} receiveShadow>
            <boxGeometry args={[13, 0.5, 6.8]} />
            <meshToonMaterial color="#ece6db" />
          </mesh>
        ))}

        {/* Suspender cables */}
        {suspXs.map((sx) => {
          const topY = cableY(sx);
          const broken = snapEase > 0.2 && Math.abs(sx) < 5.5;
          const h = Math.max(0.6, topY - (broken ? -3.0 : 0.1));
          return [-3.75, 3.75].map((sz) => (
            <mesh
              key={`${sx}_${sz}`}
              position={[sx, broken ? topY - h / 2 : h / 2, sz]}
              rotation={[broken ? Math.sin(t * 7 + sx) * 0.22 : 0, 0, broken ? 0.16 * Math.sign(sx || 1) : 0]}
            >
              <cylinderGeometry args={[0.045, 0.045, h, 5]} />
              <meshToonMaterial color="#343642" />
            </mesh>
          ));
        })}

        {/* Intact / Twisting Central Span BEFORE Snap */}
        {snapEase < 0.05 && (
          <group position={[0, rivalHeave, 0]} rotation={[rivalRoll, 0, 0]}>
            <mesh position={[0, -0.35, 0]} castShadow receiveShadow>
              <boxGeometry args={[25.2, 0.72, 6.9]} />
              <meshToonMaterial color="#f0eadf" />
            </mesh>
            <mesh position={[0, 0.02, 0]} receiveShadow>
              <boxGeometry args={[25.0, 0.06, 6.2]} />
              <meshToonMaterial map={d.asphaltRival} />
            </mesh>
            {[-3.35, 3.35].map((rz, ri) => (
              <mesh key={ri} position={[0, 0.56, rz]}>
                <boxGeometry args={[25.2, 0.92, 0.34]} />
                <meshToonMaterial color="#e6dfd2" />
              </mesh>
            ))}
            {/* Smooth classic cars riding smoothly on the rival bridge */}
            {st.showCars && carSpecs.map((car, ci) => {
              const span = 34;
              const cx = ((((t * car.speed + car.off + span / 2) % span) + span) % span) - span / 2;
              return <MiniCar key={ci} x={car.dir > 0 ? cx : -cx} y={0.05} z={car.z + 17} col={car.col} ry={car.dir > 0 ? 0 : Math.PI} />;
            })}
          </group>
        )}

        {/* DRAMATIC SNAP & FALLING RIBBON SEGMENTS */}
        {snapEase >= 0.05 && (
          <group>
            {/* Left torn half twisting down */}
            <group position={[-12.5, 0, 0]} rotation={[rivalRoll * 1.1 + snapEase * 0.48, 0, -snapEase * 0.56]}>
              <mesh position={[4.5, -0.35, 0]} castShadow>
                <boxGeometry args={[9.0, 0.72, 6.9]} />
                <meshToonMaterial color="#f0eadf" />
              </mesh>
              <mesh position={[4.5, 0.02, 0]}>
                <boxGeometry args={[8.8, 0.06, 6.2]} />
                <meshToonMaterial map={d.asphaltRival} />
              </mesh>
            </group>
            {/* Right torn half twisting opposite */}
            <group position={[12.5, 0, 0]} rotation={[-rivalRoll * 1.2 - snapEase * 0.52, 0, snapEase * 0.58]}>
              <mesh position={[-4.5, -0.35, 0]} castShadow>
                <boxGeometry args={[9.0, 0.72, 6.9]} />
                <meshToonMaterial color="#f0eadf" />
              </mesh>
              <mesh position={[-4.5, 0.02, 0]}>
                <boxGeometry args={[8.8, 0.06, 6.2]} />
                <meshToonMaterial map={d.asphaltRival} />
              </mesh>
            </group>
            {/* Tumbling concrete slabs plunging into the canyon! */}
            {[
              [-2.2, 0.0, 0.9, 0.6],
              [0.2, -0.3, -0.7, 1.0],
              [2.6, 0.2, 0.4, -0.8],
              [-0.8, 0.8, -0.5, 1.3],
              [1.6, -0.9, 0.6, -1.1],
            ].map(([bx, bz, rx, rz], bi) => (
              <mesh
                key={bi}
                position={[bx * (1 + snapEase * 0.55), -snapEase * snapEase * (14 + bi * 2.2) - 0.5, bz * (1 + snapEase * 0.8)]}
                rotation={[snapEase * 2.4 * rx, snapEase * 1.5 * (bi % 2 ? 1 : -1), snapEase * 2.8 * rz]}
              >
                <boxGeometry args={[2.8, 0.68, 3.1]} />
                <meshToonMaterial color={bi % 2 ? '#e6dfd2' : '#c9c1b4'} />
              </mesh>
            ))}
            {/* Dramatic canyon splash / dust clouds */}
            {Array.from({length: 8}, (_, di) => {
              const sc = 0.6 + snapEase * 3.4 + (di % 3) * 0.5;
              const px = (di - 3.5) * 1.8;
              const py = -11.5 + snapEase * 4.5 + (di % 2) * 1.8;
              const pz = Math.sin(di * 1.9) * 2.6;
              return (
                <mesh key={di} position={[px, py, pz]} scale={sc}>
                  <dodecahedronGeometry args={[1.0, 0]} />
                  <meshBasicMaterial color="#e8edf5" transparent opacity={cl(0.65 * snapEase * (1.2 - snapEase * 0.35))} />
                </mesh>
              );
            })}
          </group>
        )}
      </group>

      {/* Newspaper Billboard Prop on Rival Bridge (for "The Whistling Bridge" beat!) */}
      {st.showPaper && (
        <group position={[2.45, 0, -18.8]} rotation={[0, -0.35, 0]}>
          <mesh position={[0, 1.35, 0]}>
            <cylinderGeometry args={[0.07, 0.09, 2.7, 8]} />
            <meshToonMaterial color="#42342c" />
          </mesh>
          <mesh position={[0, 2.45, 0.05]} castShadow>
            <boxGeometry args={[2.2, 2.2, 0.14]} />
            <meshBasicMaterial map={d.paper} />
          </mesh>
          <mesh position={[0, 2.45, -0.02]}>
            <boxGeometry args={[2.38, 2.38, 0.1]} />
            <meshToonMaterial color="#2a1e24" />
          </mesh>
        </group>
      )}

      {/* Animated WIND RIBBON Streamlines (slipping through hero gaps / slamming solid rival bridge!) */}
      {st.wind > 0.08 && (
        <group>
          {Array.from({length: 14}, (_, wi) => {
            const zBase = wi < 7 ? -2.2 + wi * 0.72 : -17 - 2.2 + (wi - 7) * 0.72;
            const yBase = wi < 7 ? 0.65 + (wi % 3) * 0.95 : -0.8 + (wi % 4) * 1.1;
            const speed = 9.0 + (wi % 3) * 3.0;
            const xPos = ((((t * speed + wi * 3.7) % 34) + 34) % 34) - 17;
            const isHero = wi < 7;
            return (
              <mesh
                key={wi}
                position={[xPos, yBase + Math.sin(t * 5 + wi) * (isHero ? 0.14 : 0.45), zBase]}
                rotation={[0, 0, isHero ? 0 : Math.sin(t * 4 + wi) * 0.22]}
              >
                <boxGeometry args={[isHero ? 3.8 : 4.6, 0.06, isHero ? 0.12 : 0.28]} />
                <meshBasicMaterial
                  color={st.storm > 0.35 ? '#c6ecff' : '#ffffff'}
                  transparent
                  opacity={cl(st.wind * (isHero ? 0.48 : 0.62))}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Swirling Autumn Leaves */}
      {st.autumn > 0.05 && (
        <group>
          {Array.from({length: 28}, (_, li) => {
            const lx = ((((t * (4.2 + (li % 3)) + li * 2.3) % 24) + 24) % 24) - 12;
            const ly = 0.6 + ((li * 0.9 + Math.sin(t * 2 + li) * 0.8) % 5.5);
            const lz = -10 + (li % 7) * 2.4;
            return (
              <mesh key={li} position={[lx, ly, lz]} rotation={[t * 3 + li, t * 2 + li, li]}>
                <boxGeometry args={[0.24, 0.04, 0.14]} />
                <meshBasicMaterial color={li % 3 === 0 ? '#f08b2d' : li % 3 === 1 ? '#d44c26' : '#f2c144'} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Slanted Storm Rain Streaks */}
      {st.storm > 0.25 && (
        <group>
          {Array.from({length: 44}, (_, ri) => {
            const rx = ((ri * 3.1 + t * 11) % 30) - 15;
            const ry = 12 - ((t * 16 + ri * 1.7) % 14);
            const rz = ((ri * 2.3) % 28) - 22;
            return (
              <mesh key={ri} position={[rx, ry, rz]} rotation={[0, 0, 0.32]}>
                <boxGeometry args={[0.04, 1.35, 0.04]} />
                <meshBasicMaterial color="#cde7ff" transparent opacity={0.48 * st.storm} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};
