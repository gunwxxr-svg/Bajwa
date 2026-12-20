import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import {drawBrick, drawWood} from '../../engine/look/draw';
import {pop, ease, shotAt, W} from '../../engine/core/clock';

const INK = '#1e1624';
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

function fit(
  g: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  px: number,
  maxW: number,
  col: string,
  font = FONT_EN,
) {
  let fs = px;
  g.font = `900 ${fs}px ${font}`;
  while (g.measureText(text).width > maxW && fs > 12) {
    fs -= 2;
    g.font = `900 ${fs}px ${font}`;
  }
  g.fillStyle = col;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, x, y);
}

function drawCheck(g: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  g.save();
  g.translate(cx, cy);
  g.fillStyle = '#18a858';
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 7;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(-r * 0.45, r * 0.04);
  g.lineTo(-r * 0.12, r * 0.36);
  g.lineTo(r * 0.46, -r * 0.34);
  g.stroke();
  g.restore();
}

function drawCross(g: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  g.save();
  g.translate(cx, cy);
  g.fillStyle = '#dc2f2f';
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 7;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-r * 0.38, -r * 0.38);
  g.lineTo(r * 0.38, r * 0.38);
  g.moveTo(r * 0.38, -r * 0.38);
  g.lineTo(-r * 0.38, r * 0.38);
  g.stroke();
  g.restore();
}

function drawArrow(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, col: string, w = 8) {
  const ang = Math.atan2(y1 - y0, x1 - x0);
  g.save();
  g.strokeStyle = col;
  g.fillStyle = col;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
  const hl = w * 2.1;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x1 - hl * Math.cos(ang - 0.55), y1 - hl * Math.sin(ang - 0.55));
  g.lineTo(x1 - hl * Math.cos(ang + 0.55), y1 - hl * Math.sin(ang + 0.55));
  g.closePath();
  g.fill();
  g.restore();
}

function drawArenaSand(gold: boolean) {
  const [c, g] = cv(512, 512);
  g.fillStyle = gold ? '#d29e68' : '#c9a678';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) {
    const x = (i * 97) % 512;
    const y = (i * 173) % 512;
    g.fillStyle = i % 3 === 0 ? 'rgba(92,62,38,0.16)' : 'rgba(255,236,195,0.20)';
    g.fillRect(x, y, 8 + (i % 7), 4 + (i % 4));
  }
  const t = tx(c, true);
  t.repeat.set(9, 9);
  return t;
}

function drawLabGrid() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#182442';
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(72, 198, 255, 0.42)';
  g.lineWidth = 3;
  for (let i = 0; i <= 512; i += 64) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i, 512);
    g.stroke();
    g.beginPath();
    g.moveTo(0, i);
    g.lineTo(512, i);
    g.stroke();
  }
  const t = tx(c, true);
  t.repeat.set(11, 11);
  return t;
}

function drawSkyWindow(mode: 'day' | 'golden') {
  const [c, g] = cv(512, 288);
  const gr = g.createLinearGradient(0, 0, 0, 288);
  if (mode === 'day') {
    gr.addColorStop(0, '#4f8ed8');
    gr.addColorStop(0.65, '#9ed0f5');
    gr.addColorStop(1, '#f4dfb8');
  } else {
    gr.addColorStop(0, '#363b82');
    gr.addColorStop(0.45, '#b65b6e');
    gr.addColorStop(0.82, '#f59546');
    gr.addColorStop(1, '#ffe594');
  }
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 288);
  // crisp sun disc
  g.fillStyle = mode === 'day' ? '#fff8d4' : '#ffe896';
  g.beginPath();
  g.arc(mode === 'day' ? 390 : 256, mode === 'day' ? 76 : 196, mode === 'day' ? 36 : 56, 0, Math.PI * 2);
  g.fill();
  // stylized clouds
  g.fillStyle = mode === 'day' ? 'rgba(255,255,255,0.72)' : 'rgba(255,212,168,0.34)';
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.ellipse(75 + i * 125, 62 + (i % 2) * 32, 48, 16, 0, 0, Math.PI * 2);
    g.fill();
  }
  // distant rolling hills + village roofs
  g.fillStyle = mode === 'day' ? '#7b8c6b' : '#4f3548';
  g.beginPath();
  g.moveTo(0, 240);
  g.quadraticCurveTo(130, 175, 256, 226);
  g.quadraticCurveTo(385, 168, 512, 232);
  g.lineTo(512, 288);
  g.lineTo(0, 288);
  g.closePath();
  g.fill();
  // silhouette rooftops
  g.fillStyle = mode === 'day' ? '#5c4138' : '#2a1c30';
  [36, 118, 220, 326, 418].forEach((x, idx) => {
    const h = 42 + (idx % 2) * 18;
    g.fillRect(x, 288 - h, 52, h);
    g.beginPath();
    g.moveTo(x - 6, 288 - h);
    g.lineTo(x + 26, 288 - h - 22);
    g.lineTo(x + 58, 288 - h);
    g.closePath();
    g.fill();
  });
  return tx(c);
}

function drawArenaBanner(hi: boolean) {
  const [c, g] = cv(512, 160);
  g.fillStyle = '#9e2323';
  g.fillRect(0, 0, 512, 160);
  g.strokeStyle = '#f4c542';
  g.lineWidth = 10;
  g.strokeRect(8, 8, 496, 144);
  fit(g, hi ? 'गाँव का अखाड़ा' : 'VILLAGE ARENA', 256, 66, hi ? 36 : 38, 456, '#fff4cf', hi ? FONT_HI : FONT_EN);
  fit(g, hi ? 'कोई इसे हिला नहीं सका!' : 'NOBODY COULD KNOCK HIM DOWN', 256, 118, 20, 446, '#ffd15c', hi ? FONT_HI : FONT_EN);
  return tx(c);
}

function drawStrengthPlaque(hi: boolean) {
  const [c, g] = cv(512, 320);
  g.fillStyle = '#fff5e0';
  g.fillRect(0, 0, 512, 320);
  g.fillStyle = '#a82626';
  g.fillRect(0, 0, 512, 66);
  g.strokeStyle = INK;
  g.lineWidth = 10;
  g.strokeRect(5, 5, 502, 310);
  fit(g, hi ? 'राज्य का सबसे बड़ा पहलवान' : 'STRONGEST WRESTLER', 256, 34, 22, 464, '#ffffff', hi ? FONT_HI : FONT_EN);
  // crisp vector barbell + power badge
  g.fillStyle = '#38343c';
  g.fillRect(106, 148, 300, 16);
  g.fillStyle = '#5a5662';
  g.strokeStyle = INK;
  g.lineWidth = 5;
  [[106, 156, 26, 64], [134, 156, 20, 48], [378, 156, 20, 48], [406, 156, 26, 64]].forEach(([cx, cy, rw, rh]) => {
    g.beginPath();
    g.roundRect(cx - rw / 2, cy - rh / 2, rw, rh, 6);
    g.fill();
    g.stroke();
  });
  // golden badge ribbon
  g.fillStyle = '#f5b82e';
  g.beginPath();
  g.roundRect(96, 228, 320, 62, 24);
  g.fill();
  g.stroke();
  fit(g, hi ? 'घोड़ा उठाने जितनी ताकत!' : 'LIFT-A-HORSE POWER!', 256, 260, 22, 290, INK, hi ? FONT_HI : FONT_EN);
  return tx(c);
}

function drawImmortalCard(hi: boolean) {
  const [c, g] = cv(512, 200);
  g.fillStyle = '#241838';
  g.fillRect(0, 0, 512, 200);
  g.strokeStyle = '#ffcf48';
  g.lineWidth = 12;
  g.strokeRect(8, 8, 496, 184);
  fit(g, hi ? 'अमर है?!' : 'IMMORTAL?!', 256, 86, 56, 440, '#ffe066', hi ? FONT_HI : FONT_EN);
  fit(g, hi ? 'पूरी ताकत से वार = शून्य असर!' : 'FULL STRENGTH HIT = ZERO EFFECT', 256, 148, 20, 456, '#ffffff', hi ? FONT_HI : FONT_EN);
  return tx(c);
}

function drawImpactBurst(text: string, hi: boolean, col: string) {
  const [c, g] = cv(384, 384);
  g.clearRect(0, 0, 384, 384);
  g.save();
  g.translate(192, 192);
  g.beginPath();
  const spikes = 12;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? 172 : 102;
    const a = (i * Math.PI) / spikes;
    if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.closePath();
  g.fillStyle = col;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 10;
  g.stroke();
  g.restore();
  fit(g, text, 192, 192, hi ? 48 : 52, 220, '#ffffff', hi ? FONT_HI : FONT_EN);
  return tx(c);
}

function drawPhysicsWide(hi: boolean) {
  const [c, g] = cv(512, 320);
  g.fillStyle = '#13243a';
  g.fillRect(0, 0, 512, 320);
  g.strokeStyle = '#38e8ff';
  g.lineWidth = 10;
  g.strokeRect(5, 5, 502, 310);
  g.fillStyle = '#146b47';
  g.fillRect(10, 10, 492, 54);
  fit(g, hi ? 'चौड़ा आधार = मज़बूत संतुलन' : 'WIDE BASE = STABLE', 256, 38, 22, 460, '#ffffff', hi ? FONT_HI : FONT_EN);

  // floor line
  g.strokeStyle = '#9be8ff';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(42, 256);
  g.lineTo(470, 256);
  g.stroke();

  // green shaded trapezoid stability zone
  g.fillStyle = 'rgba(40, 220, 128, 0.28)';
  g.strokeStyle = '#28e080';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(166, 256);
  g.lineTo(346, 256);
  g.lineTo(290, 148);
  g.lineTo(222, 148);
  g.closePath();
  g.fill();
  g.stroke();

  // stick fighter with wide planted stance
  g.strokeStyle = '#ffffff';
  g.lineWidth = 9;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(256, 104, 22, 0, Math.PI * 2);
  g.fillStyle = '#fdf9f6';
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(256, 126);
  g.lineTo(256, 196);
  g.moveTo(256, 196);
  g.lineTo(176, 252);
  g.moveTo(256, 196);
  g.lineTo(336, 252);
  g.moveTo(212, 152);
  g.lineTo(300, 152);
  g.stroke();

  // center-of-gravity dot & plumb line safely INSIDE green base
  g.setLineDash([7, 6]);
  g.strokeStyle = '#ffe066';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(256, 156);
  g.lineTo(256, 256);
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = '#ffe066';
  g.beginPath();
  g.arc(256, 156, 10, 0, Math.PI * 2);
  g.fill();

  // punch force arrow resisted
  drawArrow(g, 56, 146, 192, 146, '#ff6b35', 9);
  fit(g, hi ? 'घूंसा' : 'PUNCH', 112, 122, 18, 120, '#ffae7a', hi ? FONT_HI : FONT_EN);
  drawCheck(g, 434, 154, 34);
  fit(g, hi ? 'गिरना मुश्किल!' : 'HARD TO PUSH OVER', 256, 286, 21, 440, '#72ffb2', hi ? FONT_HI : FONT_EN);
  return tx(c);
}

function drawPhysicsNarrow(hi: boolean) {
  const [c, g] = cv(512, 320);
  g.fillStyle = '#2a1628';
  g.fillRect(0, 0, 512, 320);
  g.strokeStyle = '#ff595e';
  g.lineWidth = 10;
  g.strokeRect(5, 5, 502, 310);
  g.fillStyle = '#a8222a';
  g.fillRect(10, 10, 492, 54);
  fit(g, hi ? 'जुड़े पैर = कमज़ोर आधार!' : 'FEET TOGETHER = FALL!', 256, 38, 22, 460, '#ffffff', hi ? FONT_HI : FONT_EN);

  // floor line
  g.strokeStyle = '#ff9aa2';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(42, 256);
  g.lineTo(470, 256);
  g.stroke();

  // tiny red narrow base highlight
  g.fillStyle = 'rgba(255, 70, 80, 0.35)';
  g.strokeStyle = '#ff595e';
  g.lineWidth = 4;
  g.fillRect(216, 240, 34, 16);
  g.strokeRect(216, 240, 34, 16);

  // tilting stickman falling over!
  g.strokeStyle = '#ffffff';
  g.lineWidth = 9;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(308, 106, 22, 0, Math.PI * 2);
  g.fillStyle = '#fdf9f6';
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(294, 124);
  g.lineTo(256, 194);
  g.moveTo(256, 194);
  g.lineTo(226, 252);
  g.moveTo(256, 194);
  g.lineTo(242, 252);
  g.moveTo(246, 152);
  g.lineTo(324, 144);
  g.stroke();

  // plumb line falling OUTSIDE base!
  g.setLineDash([7, 6]);
  g.strokeStyle = '#ffe066';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(286, 156);
  g.lineTo(286, 256);
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = '#ff4d4d';
  g.beginPath();
  g.arc(286, 156, 10, 0, Math.PI * 2);
  g.fill();

  // small push arrow knocking him over
  drawArrow(g, 82, 142, 210, 142, '#ffbe0b', 8);
  fit(g, hi ? 'हल्का धक्का' : 'SMALL FORCE', 132, 118, 18, 140, '#ffe066', hi ? FONT_HI : FONT_EN);
  drawCross(g, 434, 154, 34);
  fit(g, hi ? 'संतुलन आधार से बाहर!' : 'GRAVITY PAST THE BASE!', 256, 286, 21, 440, '#ff8e96', hi ? FONT_HI : FONT_EN);
  return tx(c);
}

function drawTruthBoard(hi: boolean) {
  const [c, g] = cv(512, 276);
  const gr = g.createLinearGradient(0, 0, 512, 276);
  gr.addColorStop(0, '#231942');
  gr.addColorStop(0.55, '#5e2c64');
  gr.addColorStop(1, '#c95c38');
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 276);
  g.strokeStyle = '#ffcf48';
  g.lineWidth = 12;
  g.strokeRect(6, 6, 500, 264);
  fit(g, hi ? 'राज़ ताकत नहीं था...' : 'NOT MUSCLES...', 256, 74, 30, 440, '#ffd8d8', hi ? FONT_HI : FONT_EN);
  fit(g, hi ? 'राज़ था संतुलन!' : 'IT WAS BALANCE!', 256, 146, 42, 460, '#ffe46b', hi ? FONT_HI : FONT_EN);
  g.fillStyle = '#18a858';
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.beginPath();
  g.roundRect(96, 192, 320, 54, 24);
  g.fill();
  g.stroke();
  fit(g, hi ? 'सिर्फ़ एक चीज़ बदली!' : 'JUST ONE THING CHANGED', 256, 220, 21, 292, '#ffffff', hi ? FONT_HI : FONT_EN);
  return tx(c);
}

function drawGlowPool(inner: string, outer: string) {
  const [c, g] = cv(128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, inner);
  gr.addColorStop(0.55, outer);
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return tx(c);
}

export const useIronStanceMats = (lang: 'en' | 'hi') =>
  useMemo(() => {
    const T = (o: THREE.MeshToonMaterialParameters) => lookToon(o);
    const hi = lang === 'hi';
    return {
      lang,
      sand: T({map: drawArenaSand(false)}),
      sandGold: T({map: drawArenaSand(true)}),
      labFloor: T({map: drawLabGrid()}),
      skyDay: new THREE.MeshBasicMaterial({map: drawSkyWindow('day')}),
      skyGold: new THREE.MeshBasicMaterial({map: drawSkyWindow('golden')}),
      ceilDay: new THREE.MeshBasicMaterial({color: '#6ca0dc'}),
      ceilLab: new THREE.MeshBasicMaterial({color: '#111930'}),
      ceilGold: new THREE.MeshBasicMaterial({color: '#342648'}),
      stoneWall: T({map: drawBrick('#b58e6e', '#6f5542')}),
      labWall: T({color: '#1f2d4f'}),
      goldWall: T({map: drawBrick('#9f6750', '#5a3a2f')}),
      wood: T({map: drawWood('#7c4d2e')}),
      dark: T({color: INK}),
      iron: T({color: '#4f5460'}),
      bannerRed: T({color: '#a8222a'}),
      bannerGold: T({color: '#e6b238'}),
      crate: T({color: '#a87444'}),
      glowGold: new THREE.MeshBasicMaterial({color: new THREE.Color(1.95, 1.55, 0.35)}),
      glowGreen: new THREE.MeshBasicMaterial({color: new THREE.Color(0.28, 1.9, 0.72)}),
      glowRed: new THREE.MeshBasicMaterial({color: new THREE.Color(1.95, 0.25, 0.28)}),
      glowCyan: new THREE.MeshBasicMaterial({color: new THREE.Color(0.28, 1.85, 2.0)}),
      glowFlame: new THREE.MeshBasicMaterial({color: new THREE.Color(1.98, 0.95, 0.22)}),
      poolWarm: new THREE.MeshBasicMaterial({map: drawGlowPool('rgba(255,215,130,0.52)', 'rgba(255,155,60,0.16)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false}),
      poolGreen: new THREE.MeshBasicMaterial({map: drawGlowPool('rgba(80,255,150,0.58)', 'rgba(30,180,95,0.16)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false}),
      poolRed: new THREE.MeshBasicMaterial({map: drawGlowPool('rgba(255,90,90,0.58)', 'rgba(200,30,40,0.18)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false}),
      arenaBanner: new THREE.MeshBasicMaterial({map: drawArenaBanner(hi)}),
      strengthPlaque: new THREE.MeshBasicMaterial({map: drawStrengthPlaque(hi)}),
      immortalCard: new THREE.MeshBasicMaterial({map: drawImmortalCard(hi)}),
      burstPow: new THREE.MeshBasicMaterial({map: drawImpactBurst(hi ? 'धड़ाम!' : 'BOOM!', hi, '#ff4d2e'), transparent: true, alphaTest: 0.2}),
      burstWham: new THREE.MeshBasicMaterial({map: drawImpactBurst(hi ? 'गया!' : 'WHAM!', hi, '#e62a3e'), transparent: true, alphaTest: 0.2}),
      boardWide: new THREE.MeshBasicMaterial({map: drawPhysicsWide(hi)}),
      boardNarrow: new THREE.MeshBasicMaterial({map: drawPhysicsNarrow(hi)}),
      truthBoard: new THREE.MeshBasicMaterial({map: drawTruthBoard(hi)}),
    };
  }, [lang]);

export type IronStanceMats = ReturnType<typeof useIronStanceMats>;

function wFrame(shot: string, words: string[], fallback: number): number {
  for (const w of words) {
    try {
      return Math.max(0, W(shot, w));
    } catch {
      // try next cue
    }
  }
  return fallback;
}

export const IronStanceWorld: React.FC<{mats: IronStanceMats; f: number}> = ({mats, f}) => {
  const s = shotAt(f);
  const n = s.name;
  const lf = s.lf;
  const isLab = n === 'diagram_wide' || n === 'diagram_narrow';
  const isGold = n === 'sting';
  const isAnalytic = n === 'trainer' || n === 'together';
  const bob = Math.sin(f * 0.08) * 0.04;

  const floorMat = isLab ? mats.labFloor : isGold ? mats.sandGold : mats.sand;
  const wallMat = isLab ? mats.labWall : isGold ? mats.goldWall : mats.stoneWall;
  const ceilMat = isLab ? mats.ceilLab : isGold ? mats.ceilGold : mats.ceilDay;

  const fPunch1 = wFrame('punch1', ['punched', 'घूंसा'], 72);
  const p1Ring = lf >= fPunch1 ? ease((lf - fPunch1) / 14) : 0;
  const fImm = wFrame('punch2', ['immortal', 'अमर'], 118);
  const sImm = lf >= fImm ? Math.max(0.01, pop((lf - fImm) / 10)) : 0.01;
  const fPunchK = wFrame('knockdown', ['punch', 'घूंसा'], 24);
  const fFell = wFrame('knockdown', ['fell', 'गिर'], 48);
  const sWham = lf >= fPunchK && lf < fPunchK + 44 ? Math.max(0.01, pop((lf - fPunchK) / 7)) : 0.01;
  const knockSlide = ease(Math.max(0, Math.min(1, (lf - fPunchK) / 14)));
  const fTog = wFrame('together', ['together', 'जोड़कर'], 72);
  const shrink = ease(Math.max(0, Math.min(1, (lf - fTog) / 22)));
  const ringRad = 0.88 - 0.56 * shrink;

  return (
    <group>
      {/* === 1. FULLY ENCLOSED OUTER ARENA / LAB SHELL (zero white void ever!) === */}
      <mesh material={floorMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[74, 74]} />
      </mesh>
      <mesh material={ceilMat} rotation={[Math.PI / 2, 0, 0]} position={[0, 18.0, 0]}>
        <planeGeometry args={[74, 74]} />
      </mesh>
      <mesh material={wallMat} position={[0, 9, -35.5]}>
        <boxGeometry args={[72, 19, 0.8]} />
      </mesh>
      <mesh material={wallMat} position={[0, 9, 35.5]}>
        <boxGeometry args={[72, 19, 0.8]} />
      </mesh>
      <mesh material={wallMat} position={[-35.5, 9, 0]}>
        <boxGeometry args={[0.8, 19, 72]} />
      </mesh>
      <mesh material={wallMat} position={[35.5, 9, 0]}>
        <boxGeometry args={[0.8, 19, 72]} />
      </mesh>

      {/* === 2. COURTYARD / LAB BACKDROP & WINGS === */}
      <mesh material={wallMat} position={[0, 7.2, -5.6]}>
        <boxGeometry args={[24, 15, 0.4]} />
      </mesh>
      <mesh material={wallMat} position={[-10.2, 7.2, 8.0]}>
        <boxGeometry args={[0.5, 15, 28]} />
      </mesh>
      <mesh material={wallMat} position={[10.2, 7.2, 8.0]}>
        <boxGeometry args={[0.5, 15, 28]} />
      </mesh>

      {/* Painted sky window framed cleanly above courtyard wall (non-lab shots) */}
      {!isLab && (
        <group>
          <mesh material={isGold ? mats.skyGold : mats.skyDay} position={[0, 3.65, -5.36]}>
            <planeGeometry args={[12.4, 4.5]} />
          </mesh>
          {/* Wooden archway pillars framing the sky cleanly */}
          {[-6.2, 6.2].map((x) => (
            <mesh key={x} material={mats.wood} position={[x, 3.4, -5.22]}>
              <boxGeometry args={[0.55, 6.8, 0.45]} />
            </mesh>
          ))}
          <mesh material={mats.wood} position={[0, 5.95, -5.2]}>
            <boxGeometry args={[13.2, 0.48, 0.52]} />
          </mesh>
          {/* Low wooden arena fence rails */}
          <mesh material={mats.wood} position={[0, 0.72, -4.65]}>
            <boxGeometry args={[11.6, 0.16, 0.16]} />
          </mesh>
          <mesh material={mats.wood} position={[0, 1.18, -4.65]}>
            <boxGeometry args={[11.6, 0.16, 0.16]} />
          </mesh>
          {[-5.0, -2.5, 0, 2.5, 5.0].map((x) => (
            <mesh key={x} material={mats.wood} position={[x, 0.78, -4.65]}>
              <boxGeometry args={[0.20, 1.56, 0.20]} />
            </mesh>
          ))}
          {/* Painted arena sand ring border on floor */}
          <mesh material={isGold ? mats.glowGold : mats.bannerRed} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
            <ringGeometry args={[3.15, 3.36, 48]} />
          </mesh>
          {/* Fluttering red & gold tournament banners on outer columns */}
          {[-4.2, 4.2].map((x, idx) => (
            <group key={x} position={[x, 3.85, -4.9]} rotation={[0, 0, Math.sin(f * 0.08 + idx) * 0.05]}>
              <mesh material={mats.wood} position={[0, 0.92, 0]}>
                <boxGeometry args={[0.92, 0.10, 0.10]} />
              </mesh>
              <mesh material={idx % 2 === 0 ? mats.bannerRed : mats.bannerGold} position={[0, 0.0, 0]}>
                <boxGeometry args={[0.76, 1.75, 0.05]} />
              </mesh>
            </group>
          ))}
          {/* Stone braziers glowing softly at back corners */}
          {[-3.4, 3.4].map((x) => (
            <group key={x} position={[x, 0, -4.1]}>
              <mesh material={mats.iron} position={[0, 0.55, 0]}>
                <cylinderGeometry args={[0.36, 0.26, 1.1, 10]} />
              </mesh>
              <mesh material={mats.glowFlame} position={[0, 1.24 + bob * 0.4, 0]}>
                <sphereGeometry args={[0.22, 10, 10]} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* === 3. LAB BACKDROP (diagram_wide & diagram_narrow) === */}
      {isLab && (
        <group>
          {[-5.6, 5.6].map((x) => (
            <group key={x} position={[x, 4.5, -5.28]}>
              <mesh material={mats.dark}>
                <boxGeometry args={[0.42, 9.0, 0.2]} />
              </mesh>
              <mesh material={n === 'diagram_narrow' ? mats.glowRed : mats.glowCyan} position={[0, 0, 0.12]}>
                <boxGeometry args={[0.09, 8.2, 0.04]} />
              </mesh>
            </group>
          ))}
          <mesh material={n === 'diagram_narrow' ? mats.glowRed : mats.glowCyan} position={[0, 5.8, -5.28]}>
            <boxGeometry args={[11.2, 0.10, 0.06]} />
          </mesh>
        </group>
      )}

      {/* === 4. SHOT-SPECIFIC STORY PROPS & VISUAL MECHANISMS === */}
      {(n === 'hook' || n === 'village') && (
        <group>
          <group position={[0, 2.75 + bob * 0.4, -2.6]}>
            <mesh material={mats.dark} position={[0, 0, -0.05]}>
              <boxGeometry args={[3.5, 1.16, 0.1]} />
            </mesh>
            <mesh material={mats.arenaBanner} position={[0, 0, 0.01]}>
              <planeGeometry args={[3.38, 1.06]} />
            </mesh>
          </group>
          <mesh material={mats.poolWarm} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.15]}>
            <planeGeometry args={[5.4, 5.4]} />
          </mesh>
        </group>
      )}

      {n === 'wrestler' && (
        <group>
          {/* Massive stone & iron barbell resting behind wrestler */}
          <group position={[-0.1, 0.56, -1.75]}>
            <mesh material={mats.iron} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.08, 0.08, 2.8, 12]} />
            </mesh>
            {[-1.12, 1.12].map((dx) => (
              <group key={dx} position={[dx, 0, 0]}>
                <mesh material={mats.iron} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.56, 0.56, 0.24, 16]} />
                </mesh>
                <mesh material={mats.dark} position={[dx > 0 ? 0.18 : -0.18, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.42, 0.42, 0.14, 14]} />
                </mesh>
              </group>
            ))}
          </group>
          {/* Strength Plaque */}
          <group position={[0.55, 2.55 + bob * 0.5, -2.05]}>
            <mesh material={mats.dark} position={[0, 0, -0.05]}>
              <boxGeometry args={[2.32, 1.48, 0.1]} />
            </mesh>
            <mesh material={mats.strengthPlaque} position={[0, 0, 0.01]}>
              <planeGeometry args={[2.22, 1.38]} />
            </mesh>
          </group>
        </group>
      )}

      {n === 'punch1' && p1Ring > 0.02 && p1Ring < 0.98 && (
        <group position={[-0.08, 1.05, 0.25]}>
          <mesh material={mats.glowGold} scale={0.4 + p1Ring * 2.2}>
            <torusGeometry args={[0.55, 0.07, 10, 28]} />
          </mesh>
          <mesh material={mats.burstPow} scale={Math.max(0.01, pop(p1Ring * 2)) * 1.15}>
            <planeGeometry args={[1.55, 1.55]} />
          </mesh>
        </group>
      )}

      {n === 'punch2' && (
        <group>
          {/* Glowing Golden Aura Ring around 'Immortal' hero */}
          <mesh material={mats.glowGold} position={[0.55, 1.15, -0.25]} scale={1.0 + 0.06 * Math.sin(f * 0.3)}>
            <torusGeometry args={[1.15, 0.07, 12, 42]} />
          </mesh>
          <group position={[0.35, 2.68 + bob * 0.5, -1.8]} scale={sImm}>
            <mesh material={mats.dark} position={[0, 0, -0.05]}>
              <boxGeometry args={[2.68, 1.08, 0.1]} />
            </mesh>
            <mesh material={mats.immortalCard} position={[0, 0, 0.01]}>
              <planeGeometry args={[2.56, 0.98]} />
            </mesh>
          </group>
        </group>
      )}

      {isAnalytic && n === 'trainer' && (
        <group>
          {/* Glowing GREEN WIDE BASE ring highlighting hero's planted feet */}
          <mesh material={mats.glowGreen} rotation={[-Math.PI / 2, 0, 0]} position={[0.65, 0.025, 0.10]} scale={1.0 + 0.05 * Math.sin(f * 0.22)}>
            <ringGeometry args={[0.72, 0.90, 36]} />
          </mesh>
          <mesh material={mats.poolGreen} rotation={[-Math.PI / 2, 0, 0]} position={[0.65, 0.02, 0.10]}>
            <planeGeometry args={[2.8, 2.8]} />
          </mesh>
        </group>
      )}

      {isAnalytic && n === 'together' && (
        <group>
          {/* Shrinking support base ring: GREEN wide -> RED narrow! */}
          <mesh
            material={shrink > 0.45 ? mats.glowRed : mats.glowGreen}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0.75, 0.03, 0.10]}
            scale={1.0 + 0.06 * Math.sin(f * 0.32)}
          >
            <ringGeometry args={[Math.max(0.14, ringRad - 0.12), ringRad, 36]} />
          </mesh>
          <mesh material={shrink > 0.45 ? mats.poolRed : mats.poolGreen} rotation={[-Math.PI / 2, 0, 0]} position={[0.75, 0.02, 0.10]}>
            <planeGeometry args={[2.4 * (1 - 0.35 * shrink), 2.4 * (1 - 0.35 * shrink)]} />
          </mesh>
        </group>
      )}

      {n === 'knockdown' && (
        <group>
          {/* Huge comic impact burst on punch! */}
          <mesh material={mats.burstWham} position={[0.45, 1.35, 0.35]} scale={sWham * 1.15}>
            <planeGeometry args={[1.65, 1.65]} />
          </mesh>
          {/* Orbiting comic dizzy stars around knocked-back man */}
          {lf >= fFell && (
            <group position={[0.70 + 1.15 * knockSlide, 1.88, 0.10]} rotation={[0.25, f * 0.20, 0]}>
              {[0, 1, 2].map((k) => {
                const a = (k * Math.PI * 2) / 3;
                return (
                  <mesh key={k} material={mats.glowGold} position={[Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42]}>
                    <octahedronGeometry args={[0.10, 0]} />
                  </mesh>
                );
              })}
            </group>
          )}
          <mesh material={mats.poolRed} rotation={[-Math.PI / 2, 0, 0]} position={[0.70 + 1.15 * knockSlide, 0.02, 0.10]}>
            <planeGeometry args={[2.6, 2.6]} />
          </mesh>
        </group>
      )}

      {n === 'diagram_wide' && (
        <group position={[0.45, 2.35 + bob * 0.35, -2.0]}>
          <mesh material={mats.dark} position={[0, 0, -0.05]}>
            <boxGeometry args={[2.76, 1.78, 0.1]} />
          </mesh>
          <mesh material={mats.boardWide} position={[0, 0, 0.01]}>
            <planeGeometry args={[2.64, 1.66]} />
          </mesh>
        </group>
      )}

      {n === 'diagram_narrow' && (
        <group position={[0.45, 2.35 + bob * 0.35, -2.0]}>
          <mesh material={mats.dark} position={[0, 0, -0.05]}>
            <boxGeometry args={[2.76, 1.78, 0.1]} />
          </mesh>
          <mesh material={mats.boardNarrow} position={[0, 0, 0.01]}>
            <planeGeometry args={[2.64, 1.66]} />
          </mesh>
        </group>
      )}

      {isGold && (
        <group>
          <group position={[0.0, 2.58 + bob * 0.5, -1.90]}>
            <mesh material={mats.dark} position={[0, 0, -0.05]}>
              <boxGeometry args={[2.80, 1.56, 0.1]} />
            </mesh>
            <mesh material={mats.truthBoard} position={[0, 0, 0.01]}>
              <planeGeometry args={[2.68, 1.44]} />
            </mesh>
          </group>
          <mesh material={mats.poolWarm} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.15]}>
            <planeGeometry args={[6.2, 6.2]} />
          </mesh>
        </group>
      )}
    </group>
  );
};
