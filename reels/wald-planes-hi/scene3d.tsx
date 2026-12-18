import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import {pop, shotAt, W, cl} from '../../engine/core/clock';

const INK = '#241726';
const FONT = '"Archivo Black", Impact, sans-serif';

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

function drawHangarFloor() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#5c626a';
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#3f444c';
  g.lineWidth = 4;
  for (let i = 0; i <= 512; i += 128) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i, 512);
    g.moveTo(0, i);
    g.lineTo(512, i);
    g.stroke();
  }
  // Subtle hazard stripe edge
  g.fillStyle = '#d9a234';
  g.fillRect(0, 480, 512, 24);
  g.fillStyle = '#241726';
  for (let x = 0; x < 512; x += 48) g.fillRect(x, 480, 24, 24);
  const t = tx(c, true);
  t.repeat.set(8, 8);
  return t;
}

function drawCorrugatedMetal() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#4e5866';
  g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 24) {
    g.fillStyle = 'rgba(255,255,255,0.08)';
    g.fillRect(x, 0, 8, 512);
    g.fillStyle = 'rgba(0,0,0,0.14)';
    g.fillRect(x + 14, 0, 8, 512);
  }
  g.fillStyle = '#2e3440';
  g.fillRect(0, 420, 512, 92);
  const t = tx(c, true);
  t.repeat.set(6, 2);
  return t;
}

function drawWarWall() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#8b997e';
  g.fillRect(0, 0, 512, 340);
  g.strokeStyle = 'rgba(36,23,38,0.14)';
  g.lineWidth = 3;
  for (let x = 0; x < 512; x += 64) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, 340);
    g.stroke();
  }
  g.fillStyle = '#4a3222';
  g.fillRect(0, 340, 512, 172);
  g.fillStyle = '#241726';
  g.fillRect(0, 336, 512, 8);
  const t = tx(c, true);
  t.repeat.set(6, 1);
  return t;
}

function drawWarMap() {
  const [c, g] = cv(512, 320);
  g.fillStyle = '#3a6280';
  g.fillRect(0, 0, 512, 320);
  g.fillStyle = '#c8be96';
  // Stylized continents
  g.beginPath();
  g.moveTo(40, 60);
  g.lineTo(180, 40);
  g.lineTo(220, 140);
  g.lineTo(140, 220);
  g.lineTo(50, 180);
  g.closePath();
  g.fill();
  g.beginPath();
  g.moveTo(270, 50);
  g.lineTo(460, 70);
  g.lineTo(440, 250);
  g.lineTo(290, 230);
  g.closePath();
  g.fill();
  // Tactical route lines & red pins
  g.strokeStyle = '#c8432a';
  g.lineWidth = 4;
  g.setLineDash([10, 8]);
  g.beginPath();
  g.moveTo(150, 120);
  g.quadraticCurveTo(240, 80, 340, 140);
  g.stroke();
  g.setLineDash([]);
  for (const [px, py] of [
    [150, 120],
    [340, 140],
    [380, 190],
    [110, 160],
  ]) {
    g.fillStyle = '#e8382a';
    g.beginPath();
    g.arc(px, py, 9, 0, 7);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.stroke();
  }
  g.strokeStyle = '#241726';
  g.lineWidth = 10;
  g.strokeRect(4, 4, 504, 312);
  return tx(c);
}

function drawBlueprintBoard(engineOn: boolean, cockpitOn: boolean, armorOn: boolean) {
  const [c, g] = cv(768, 512);
  g.fillStyle = '#183848';
  g.fillRect(0, 0, 768, 512);
  g.strokeStyle = 'rgba(130,220,255,0.16)';
  g.lineWidth = 2;
  for (let x = 0; x < 768; x += 48) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, 512);
    g.stroke();
  }
  for (let y = 0; y < 512; y += 48) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(768, y);
    g.stroke();
  }

  // Title
  g.fillStyle = '#e8f6ff';
  g.font = `900 30px ${FONT}`;
  g.textAlign = 'center';
  g.fillText('BOMBER SURVIVABILITY MAP', 384, 44);

  // Top-down Airplane blueprint silhouette
  g.fillStyle = '#c8dff0';
  g.strokeStyle = '#ffffff';
  g.lineWidth = 5;
  // Fuselage
  g.beginPath();
  g.roundRect(352, 84, 64, 336, 28);
  g.fill();
  g.stroke();
  // Main Wings
  g.beginPath();
  g.moveTo(86, 210);
  g.lineTo(352, 170);
  g.lineTo(416, 170);
  g.lineTo(682, 210);
  g.lineTo(682, 265);
  g.lineTo(416, 250);
  g.lineTo(352, 250);
  g.lineTo(86, 265);
  g.closePath();
  g.fill();
  g.stroke();
  // Tail
  g.beginPath();
  g.moveTo(260, 385);
  g.lineTo(508, 385);
  g.lineTo(488, 424);
  g.lineTo(280, 424);
  g.closePath();
  g.fill();
  g.stroke();
  // Twin Engines on wings
  g.fillStyle = '#607890';
  g.fillRect(256, 162, 40, 62);
  g.fillRect(472, 162, 40, 62);
  // Cockpit
  g.fillStyle = '#4898c8';
  g.beginPath();
  g.ellipse(384, 138, 20, 30, 0, 0, 7);
  g.fill();

  // Red bullet hole clusters on wings & tail
  g.fillStyle = '#e8342a';
  for (const [bx, by] of [
    [130, 224], [160, 238], [195, 220], [218, 240],
    [545, 225], [580, 238], [620, 220], [648, 234],
    [300, 404], [335, 398], [435, 406], [462, 396],
    [378, 315], [392, 336],
  ]) {
    g.beginPath();
    g.arc(bx, by, 7, 0, 7);
    g.fill();
  }

  // Green Marker Circles on ENGINES & COCKPIT!
  if (engineOn) {
    g.strokeStyle = '#36ff7a';
    g.lineWidth = 10;
    g.beginPath();
    g.arc(276, 193, 44, 0, 7);
    g.stroke();
    g.beginPath();
    g.arc(492, 193, 44, 0, 7);
    g.stroke();
    g.fillStyle = '#36ff7a';
    g.font = `900 22px ${FONT}`;
    g.fillText('ENGINE', 235, 130);
    g.fillText('ENGINE', 535, 130);
  }
  if (cockpitOn) {
    g.strokeStyle = '#36ff7a';
    g.lineWidth = 10;
    g.beginPath();
    g.arc(384, 138, 42, 0, 7);
    g.stroke();
    g.fillStyle = '#ffe066';
    g.font = `900 22px ${FONT}`;
    g.fillText('COCKPIT', 384, 82);
  }
  if (armorOn) {
    g.fillStyle = '#36ff7a';
    g.beginPath();
    g.roundRect(224, 446, 320, 46, 14);
    g.fill();
    g.fillStyle = INK;
    g.font = `900 24px ${FONT}`;
    g.fillText('PUT ARMOR HERE!', 384, 476);
  }
  g.strokeStyle = '#5a3a22';
  g.lineWidth = 14;
  g.strokeRect(4, 4, 760, 504);
  return tx(c);
}

function drawSkyDome(golden: boolean) {
  const [c, g] = cv(1024, 512);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  if (golden) {
    gr.addColorStop(0, '#2a468a');
    gr.addColorStop(0.5, '#7e6ea8');
    gr.addColorStop(0.78, '#e88b5a');
    gr.addColorStop(1, '#ffd082');
  } else {
    gr.addColorStop(0, '#2864b8');
    gr.addColorStop(0.65, '#7cb4e8');
    gr.addColorStop(1, '#d8ecfa');
  }
  g.fillStyle = gr;
  g.fillRect(0, 0, 1024, 512);
  return tx(c, true);
}

function drawOceanWall() {
  const [c, g] = cv(512, 512);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#287ca8');
  gr.addColorStop(0.45, '#12466e');
  gr.addColorStop(1, '#082036');
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 512);
  // Subtle vertical light shafts
  for (let i = 0; i < 6; i++) {
    g.fillStyle = 'rgba(130,225,255,0.08)';
    g.beginPath();
    g.moveTo(40 + i * 85, 0);
    g.lineTo(75 + i * 85, 0);
    g.lineTo(130 + i * 85, 512);
    g.lineTo(50 + i * 85, 512);
    g.closePath();
    g.fill();
  }
  return tx(c, true);
}

function drawSandFloor() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#2c4c5a';
  g.fillRect(0, 0, 512, 512);
  g.fillStyle = 'rgba(140,190,200,0.12)';
  for (let y = 0; y < 512; y += 36) {
    g.fillRect(0, y, 512, 12);
  }
  const t = tx(c, true);
  t.repeat.set(8, 8);
  return t;
}

export const useWarMats = () =>
  useMemo(() => {
    const T = (o: THREE.MeshToonMaterialParameters) => lookToon(o);
    return {
      hangarFloor: T({map: drawHangarFloor()}),
      hangarWall: T({map: drawCorrugatedMetal()}),
      warWall: T({map: drawWarWall()}),
      warFloor: T({color: '#63462c'}),
      mapMat: new THREE.MeshBasicMaterial({map: drawWarMap()}),
      board0: new THREE.MeshBasicMaterial({map: drawBlueprintBoard(false, false, false)}),
      boardEng: new THREE.MeshBasicMaterial({map: drawBlueprintBoard(true, false, false)}),
      boardBoth: new THREE.MeshBasicMaterial({map: drawBlueprintBoard(true, true, false)}),
      boardArmor: new THREE.MeshBasicMaterial({map: drawBlueprintBoard(true, true, true)}),
      skyDay: new THREE.MeshBasicMaterial({map: drawSkyDome(false), side: THREE.BackSide, fog: false}),
      skyGold: new THREE.MeshBasicMaterial({map: drawSkyDome(true), side: THREE.BackSide, fog: false}),
      oceanWall: new THREE.MeshBasicMaterial({map: drawOceanWall(), side: THREE.BackSide, fog: false}),
      oceanSurface: new THREE.MeshBasicMaterial({color: '#6ad2f6', transparent: true, opacity: 0.72, side: THREE.DoubleSide}),
      sand: T({map: drawSandFloor()}),
      olive: T({color: '#4f6448'}),
      oliveD: T({color: '#364632'}),
      silver: T({color: '#c4ccd6'}),
      steel: T({color: '#4a5260'}),
      armorSteel: T({color: '#36c86a'}),
      glass: T({color: '#88c4e8'}),
      tire: T({color: '#222028'}),
      wood: T({color: '#6e4226'}),
      woodD: T({color: '#422616'}),
      paper: T({color: '#efe8d4'}),
      brass: T({color: '#d8a644'}),
      redHole: new THREE.MeshBasicMaterial({color: new THREE.Color(1.8, 0.25, 0.2)}),
      glowGreen: new THREE.MeshBasicMaterial({color: new THREE.Color(0.3, 1.9, 0.7)}),
      lampGlow: new THREE.MeshBasicMaterial({color: new THREE.Color(1.8, 1.45, 0.95)}),
      bubble: new THREE.MeshBasicMaterial({color: '#bfefff', transparent: true, opacity: 0.75}),
      kelp: T({color: '#2a6e4a'}),
      rock: T({color: '#253844'}),
      cloud: T({color: '#fff0dc'}),
      cloudShade: T({color: '#d4b8c8'}),
      drum: T({color: '#b83e2a'}),
      crate: T({color: '#9c7244'}),
      shadow: new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.35, depthWrite: false}),
    };
  }, []);

export type WarMats = ReturnType<typeof useWarMats>;

const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 16);
const sph = new THREE.SphereGeometry(1, 14, 10);
const plane = new THREE.PlaneGeometry(1, 1);
const torus = new THREE.TorusGeometry(1, 0.14, 8, 22);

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

/** Reusable 3D WWII Twin-Engine Bomber / Fighter Plane */
export const WWIIPlane: React.FC<{
  mats: WarMats;
  p: [number, number, number];
  r?: [number, number, number];
  scale?: number;
  spin?: number;
  armored?: boolean;
  wrecked?: boolean;
  gear?: boolean;
  sh?: boolean;
}> = ({mats, p, r = [0, 0, 0], scale = 1, spin = 0, armored = false, wrecked = false, gear = false, sh = true}) => {
  const holes: [number, number, number][] = [
    [-1.4, 0.08, -0.1], [-1.75, 0.08, 0.18], [-2.05, 0.08, -0.14],
    [1.4, 0.08, 0.12], [1.75, 0.08, -0.15], [2.1, 0.08, 0.08],
    [0.0, 0.18, -1.65], [-0.4, 0.06, -1.95], [0.45, 0.06, -1.92],
  ];
  return (
    <group position={p} rotation={r} scale={scale}>
      {/* Main fuselage */}
      <M m={wrecked ? mats.rock : mats.olive} g={cyl} p={[0, 0, 0]} s={[0.42, 3.8, 0.42]} r={[Math.PI / 2, 0, 0]} sh={sh} />
      {/* Nose cone */}
      <M m={mats.silver} g={sph} p={[0, 0, 1.9]} s={[0.38, 0.38, 0.48]} sh={sh} />
      {/* Swept Wings */}
      <M m={wrecked ? mats.rock : mats.oliveD} p={[0, -0.02, 0.25]} s={[4.8, 0.1, 1.05]} sh={sh} />
      {/* Tail horizontal + vertical fins */}
      <M m={mats.oliveD} p={[0, 0.05, -1.75]} s={[1.7, 0.08, 0.55]} sh={sh} />
      <M m={mats.olive} p={[0, 0.45, -1.75]} s={[0.1, 0.78, 0.52]} sh={sh} />
      {/* Cockpit canopy (armored steel or shattered red or glass) */}
      <M
        m={armored ? mats.armorSteel : wrecked ? mats.redHole : mats.glass}
        g={sph}
        p={[0, 0.36, 0.75]}
        s={[0.3, 0.26, 0.62]}
        sh={sh}
      />
      {armored && <M m={mats.steel} p={[0, 0.42, 0.75]} s={[0.46, 0.1, 0.95]} sh={sh} />}
      {/* Twin Wing Engines + Propellers */}
      {[-1.05, 1.05].map((ex, i) => (
        <group key={i} position={[ex, 0.0, 0.55]}>
          <M
            m={armored ? mats.armorSteel : wrecked ? mats.redHole : mats.steel}
            g={cyl}
            p={[0, 0, 0]}
            s={[0.24, 0.72, 0.24]}
            r={[Math.PI / 2, 0, 0]}
            sh={sh}
          />
          {armored && <M m={mats.glowGreen} g={torus} p={[0, 0, 0.1]} s={[0.28, 0.28, 0.28]} sh={false} />}
          <group position={[0, 0, 0.4]} rotation={[0, 0, spin + i * 0.7]}>
            <M m={mats.silver} p={[0, 0, 0]} s={[0.06, 0.76, 0.02]} sh={false} />
            <M m={mats.silver} p={[0, 0, 0]} s={[0.76, 0.06, 0.02]} sh={false} />
          </group>
        </group>
      ))}
      {/* Bullet holes on wings & tail */}
      {holes.map(([hx, hy, hz], idx) => (
        <M key={idx} m={mats.redHole} g={sph} p={[hx, hy, hz]} s={[0.075, 0.04, 0.075]} sh={false} />
      ))}
      {/* Landing gear when parked in hangar */}
      {gear && (
        <>
          {[-0.8, 0.8].map((gx, i) => (
            <group key={i} position={[gx, -0.5, 0.4]}>
              <M m={mats.steel} p={[0, 0.22, 0]} s={[0.06, 0.48, 0.06]} />
              <M m={mats.tire} g={cyl} p={[0, 0, 0]} s={[0.2, 0.12, 0.2]} r={[0, 0, Math.PI / 2]} />
            </group>
          ))}
          <M m={mats.steel} p={[0, -0.25, -1.6]} s={[0.05, 0.36, 0.05]} />
          <M m={mats.tire} g={cyl} p={[0, -0.45, -1.6]} s={[0.12, 0.08, 0.12]} r={[0, 0, Math.PI / 2]} />
        </>
      )}
    </group>
  );
};

export const WarStoryWorld: React.FC<{mats: WarMats; f: number}> = ({mats, f}) => {
  const s = shotAt(f);
  const lf = s.lf;

  // Chalkboard diagram animation cues (work for both EN & HI)
  let tEng = 1e6;
  let tCock = 1e6;
  let tArmor = 1e6;
  for (const w of ['engine', 'इंजन']) {
    try {
      tEng = Math.min(tEng, W('chalk', w));
    } catch {}
  }
  for (const w of ['cockpit']) {
    try {
      tCock = Math.min(tCock, W('chalk', w));
    } catch {}
  }
  if (tCock > 1e5 && tEng < 1e5) tCock = tEng + 21;
  for (const w of ['armor', 'कवच']) {
    try {
      tArmor = Math.min(tArmor, W('chalk', w));
    } catch {}
  }

  const boardMat =
    lf >= tArmor ? mats.boardArmor : lf >= tCock ? mats.boardBoth : lf >= tEng ? mats.boardEng : mats.board0;

  if (s.name === 'hangar') {
    return (
      <group>
        {/* Enclosed Hangar Shell (56m x 56m x 12m) */}
        <M m={mats.hangarFloor} g={plane} p={[0, 0, 0]} s={[58, 58, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
        <M m={mats.hangarWall} p={[0, 6, -27]} s={[58, 12, 0.4]} />
        <M m={mats.hangarWall} p={[0, 6, 27]} s={[58, 12, 0.4]} />
        <M m={mats.hangarWall} p={[-27, 6, 0]} s={[0.4, 12, 58]} />
        <M m={mats.hangarWall} p={[27, 6, 0]} s={[0.4, 12, 58]} />
        <M m={mats.steel} g={plane} p={[0, 11.7, 0]} s={[58, 58, 1]} r={[Math.PI / 2, 0, 0]} sh={false} />
        {/* Overhead steel trusses & glowing industrial lamps */}
        {[-9, -3, 3, 9].map((z) => (
          <group key={z} position={[0, 9.2, z]}>
            <M m={mats.steel} p={[0, 0, 0]} s={[30, 0.35, 0.35]} sh={false} />
            <M m={mats.lampGlow} p={[0, -0.35, 0]} s={[1.6, 0.14, 0.4]} sh={false} />
          </group>
        ))}
        {/* Hangar props: crates, drums, floodlight tripods */}
        <M m={mats.crate} p={[-4.2, 0.45, -2.5]} s={[1.1, 0.9, 0.9]} />
        <M m={mats.crate} p={[-4.0, 1.25, -2.5]} s={[0.75, 0.7, 0.7]} r={[0, 0.2, 0]} />
        <M m={mats.drum} g={cyl} p={[4.2, 0.45, -2.2]} s={[0.35, 0.9, 0.35]} />
        <M m={mats.drum} g={cyl} p={[4.8, 0.45, -1.6]} s={[0.35, 0.9, 0.35]} />
        {/* Centerpiece 3D Fighter Plane shredded with bullet holes */}
        <WWIIPlane mats={mats} p={[0, 0.75, -0.8]} r={[0, 0.35, 0]} scale={1.15} spin={f * 0.08} gear />
      </group>
    );
  }

  if (s.name === 'warroom' || s.name === 'chalk') {
    return (
      <group>
        {/* Enclosed WWII War Briefing Room (56m x 56m x 12m) */}
        <M m={mats.warFloor} g={plane} p={[0, 0, 0]} s={[58, 58, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
        <M m={mats.warWall} p={[0, 6, -27]} s={[58, 12, 0.4]} />
        <M m={mats.warWall} p={[0, 6, 27]} s={[58, 12, 0.4]} />
        <M m={mats.warWall} p={[-27, 6, 0]} s={[0.4, 12, 58]} />
        <M m={mats.warWall} p={[27, 6, 0]} s={[0.4, 12, 58]} />
        <M m={mats.woodD} g={plane} p={[0, 11.7, 0]} s={[58, 58, 1]} r={[Math.PI / 2, 0, 0]} sh={false} />
        {/* War Room Wall Map + Tactical Chalkboard */}
        <group position={[-4.5, 2.3, -4.5]} rotation={[0, 0.45, 0]}>
          <M m={mats.woodD} p={[0, 0, 0]} s={[2.9, 1.85, 0.08]} />
          <M m={mats.mapMat} g={plane} p={[0, 0, 0.05]} s={[2.7, 1.65, 1]} sh={false} />
        </group>
        {/* Main Blueprint Chalkboard (prominent in 'chalk' shot) */}
        <group position={[0, 1.85, -1.85]}>
          <M m={mats.woodD} p={[0, 0, 0]} s={[3.5, 2.25, 0.1]} />
          <M m={boardMat} g={plane} p={[0, 0, 0.06]} s={[3.3, 2.05, 1]} sh={false} />
          <M m={mats.wood} p={[0, -1.14, 0.1]} s={[3.5, 0.08, 0.2]} />
        </group>
        {/* Heavy Mahogany Briefing Table + 3D Scale Plane Model */}
        {s.name === 'warroom' && (
          <group position={[0, 0, 0]}>
            <M m={mats.woodD} p={[0, 0.78, 0]} s={[3.3, 0.08, 1.45]} />
            {[-1.3, 1.3].map((lx) =>
              [-0.5, 0.5].map((lz) => <M key={`${lx}_${lz}`} m={mats.woodD} p={[lx, 0.38, lz]} s={[0.14, 0.76, 0.14]} />),
            )}
            {/* Scale Bomber Model on brass stand */}
            <M m={mats.brass} g={cyl} p={[0, 0.92, 0]} s={[0.05, 0.22, 0.05]} />
            <WWIIPlane mats={mats} p={[0, 1.06, 0]} r={[0.08, -0.45, 0]} scale={0.34} spin={0.4} />
            {/* Steel armor plate samples & papers */}
            <M m={mats.steel} p={[1.05, 0.85, 0.25]} s={[0.45, 0.06, 0.35]} r={[0, 0.2, 0]} />
            <M m={mats.paper} p={[-1.0, 0.83, 0.2]} s={[0.32, 0.02, 0.42]} r={[0, -0.25, 0]} />
            <M m={mats.lampGlow} g={sph} p={[-1.2, 1.12, -0.35]} s={[0.14, 0.1, 0.14]} sh={false} />
          </group>
        )}
        {/* Overhead hanging warm lamps */}
        {[-1.8, 1.8].map((lx) => (
          <group key={lx} position={[lx, 4.4, 0]}>
            <M m={mats.steel} p={[0, 2.5, 0]} s={[0.04, 5.0, 0.04]} sh={false} />
            <M m={mats.lampGlow} g={sph} p={[0, 0, 0]} s={[0.24, 0.16, 0.24]} sh={false} />
          </group>
        ))}
      </group>
    );
  }

  if (s.name === 'ocean') {
    const tSurvive = Math.min(1, lf / 90);
    return (
      <group>
        {/* Enclosed Deep Ocean Box (56m x 56m x 12m) */}
        <M m={mats.sand} g={plane} p={[0, 0, 0]} s={[58, 58, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
        <M m={mats.oceanWall} g={box} p={[0, 6, 0]} s={[56, 12.2, 56]} sh={false} />
        <M m={mats.oceanSurface} g={plane} p={[0, 11.4, 0]} s={[56, 56, 1]} r={[Math.PI / 2, 0, 0]} sh={false} />
        {/* Surviving plane flying high above sunlit surface early in the beat */}
        {lf < 130 && (
          <WWIIPlane mats={mats} p={[-6 + tSurvive * 12, 8.6, -4]} r={[0, Math.PI / 2, -0.15]} scale={0.75} spin={f * 0.4} sh={false} />
        )}
        {/* Seabed Rocks & Swaying Kelp */}
        {[
          [-3.2, 0.4, -2.0, 1.4],
          [3.6, 0.5, -1.8, 1.6],
          [-2.8, 0.35, 2.4, 1.1],
          [2.9, 0.4, 2.6, 1.2],
        ].map(([rx, ry, rz, sc], i) => (
          <M key={i} m={mats.rock} g={sph} p={[rx, ry, rz]} s={[sc, sc * 0.65, sc * 0.9]} />
        ))}
        {[-3.4, -2.4, 2.6, 3.8, -1.6, 1.9].map((kx, i) => (
          <M
            key={i}
            m={mats.kelp}
            p={[kx, 1.1, (i % 2 ? -2.2 : 1.9)]}
            s={[0.14, 2.2, 0.08]}
            r={[0, 0, Math.sin(f * 0.08 + i) * 0.18]}
          />
        ))}
        {/* Rising animated 3D air bubbles */}
        {Array.from({length: 26}, (_, i) => {
          const bx = Math.sin(i * 2.1) * 3.8;
          const bz = Math.cos(i * 1.7) * 3.2;
          const by = ((lf * 0.06 + i * 0.45) % 9.5) + 0.3;
          const r = 0.05 + (i % 3) * 0.03;
          return <M key={i} m={mats.bubble} g={sph} p={[bx, by, bz]} s={[r, r, r]} sh={false} />;
        })}
        {/* Sunken WWII Bomber Wreck on the ocean floor (damaged engine & cockpit!) */}
        <WWIIPlane mats={mats} p={[0, 0.72, 0]} r={[0.24, 0.42, -0.28]} scale={1.18} spin={0.2} wrecked />
      </group>
    );
  }

  // 'finale': Armored WWII Bomber soaring smoothly through Golden-Hour Wartime Sky!
  return (
    <group>
      {/* Enclosed Golden Sky Dome (56m x 56m x 12m) */}
      <M m={mats.skyGold} g={box} p={[0, 6, 0]} s={[56, 12.2, 56]} sh={false} />
      {/* Streaming 3D puffy clouds rushing backward to convey fast flight */}
      {Array.from({length: 14}, (_, i) => {
        const cx = ((i * 5.3) % 22) - 11;
        const cy = 1.2 + (i % 4) * 2.1;
        const cz = ((i * 4.7 - f * 0.28) % 32 + 32) % 32 - 16;
        return (
          <group key={i} position={[cx, cy, cz]}>
            <M m={mats.cloud} g={sph} p={[0, 0, 0]} s={[1.8, 0.75, 1.4]} sh={false} />
            <M m={mats.cloudShade} g={sph} p={[0.9, -0.15, 0.2]} s={[1.3, 0.55, 1.1]} sh={false} />
          </group>
        );
      })}
      {/* Distant wingman planes in formation */}
      <WWIIPlane mats={mats} p={[-5.2, 4.8, -6.5]} r={[0.04, 0.08, -0.1]} scale={0.55} spin={f * 0.55} armored sh={false} />
      <WWIIPlane mats={mats} p={[5.6, 5.1, -7.2]} r={[0.03, -0.08, 0.08]} scale={0.55} spin={f * 0.55} armored sh={false} />
      {/* Hero Armored Bomber soaring home safely */}
      <WWIIPlane
        mats={mats}
        p={[0, 3.6 + Math.sin(f * 0.09) * 0.14, 0]}
        r={[Math.sin(f * 0.07) * 0.06, 0.22, Math.sin(f * 0.06) * 0.14]}
        scale={1.2}
        spin={f * 0.65}
        armored
      />
    </group>
  );
};
