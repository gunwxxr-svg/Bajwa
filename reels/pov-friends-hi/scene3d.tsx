import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import {drawBrick, drawWood} from '../../engine/look/draw';
import {pop, shotAt, W} from '../../engine/core/clock';

const INK = '#1d1526';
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
  font = FONT_HI,
) {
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

// ---------- crisp vector icons (zero emoji font dependency on Linux!) ----------
function drawHeart(g: CanvasRenderingContext2D, cx: number, cy: number, s: number, fill: string) {
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  g.beginPath();
  g.moveTo(0, 0.35);
  g.bezierCurveTo(-0.55, -0.05, -0.55, -0.55, 0, -0.25);
  g.bezierCurveTo(0.55, -0.55, 0.55, -0.05, 0, 0.35);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 0.08;
  g.stroke();
  g.restore();
}

function drawFlame(g: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  g.beginPath();
  g.moveTo(0, -0.55);
  g.bezierCurveTo(0.45, -0.15, 0.42, 0.35, 0, 0.48);
  g.bezierCurveTo(-0.42, 0.35, -0.45, -0.15, 0, -0.55);
  g.closePath();
  g.fillStyle = '#ff5722';
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 0.07;
  g.stroke();
  g.beginPath();
  g.moveTo(0, -0.22);
  g.bezierCurveTo(0.22, 0.0, 0.2, 0.28, 0, 0.34);
  g.bezierCurveTo(-0.2, 0.28, -0.22, 0.0, 0, -0.22);
  g.fillStyle = '#ffd54f';
  g.fill();
  g.restore();
}

function drawMaskIcon(g: CanvasRenderingContext2D, cx: number, cy: number, s: number, col = '#ffd54f') {
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  g.beginPath();
  g.roundRect(-0.48, -0.26, 0.96, 0.52, 0.22);
  g.fillStyle = col;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 0.07;
  g.stroke();
  g.fillStyle = INK;
  g.beginPath();
  g.ellipse(-0.2, -0.02, 0.13, 0.09, -0.1, 0, Math.PI * 2);
  g.ellipse(0.2, -0.02, 0.13, 0.09, 0.1, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function drawLockIcon(g: CanvasRenderingContext2D, cx: number, cy: number, s: number, col = '#ffe066') {
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  g.strokeStyle = '#ffffff';
  g.lineWidth = 0.12;
  g.beginPath();
  g.arc(0, -0.15, 0.22, Math.PI, 0, false);
  g.stroke();
  g.fillStyle = col;
  g.beginPath();
  g.roundRect(-0.34, -0.14, 0.68, 0.52, 0.1);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 0.06;
  g.stroke();
  g.fillStyle = INK;
  g.beginPath();
  g.arc(0, 0.08, 0.07, 0, Math.PI * 2);
  g.fill();
  g.fillRect(-0.03, 0.12, 0.06, 0.15);
  g.restore();
}

function drawWhatsAppIcon(g: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  g.save();
  g.translate(cx, cy);
  g.fillStyle = '#25d366';
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(0, -2, r * 0.56, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(-r * 0.35, r * 0.3);
  g.lineTo(-r * 0.58, r * 0.62);
  g.lineTo(-r * 0.06, r * 0.45);
  g.closePath();
  g.fill();
  g.fillStyle = '#25d366';
  g.beginPath();
  g.arc(0, -2, r * 0.36, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#ffffff';
  g.fillRect(-r * 0.18, -5, r * 0.36, 7);
  g.restore();
}

function drawInstaIcon(g: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  g.save();
  g.translate(cx, cy);
  const gr = g.createLinearGradient(-s, s, s, -s);
  gr.addColorStop(0, '#feda75');
  gr.addColorStop(0.45, '#d62976');
  gr.addColorStop(1, '#4f5bd5');
  g.fillStyle = gr;
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.beginPath();
  g.roundRect(-s, -s, s * 2, s * 2, s * 0.52);
  g.fill();
  g.stroke();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 4;
  g.beginPath();
  g.roundRect(-s * 0.62, -s * 0.62, s * 1.24, s * 1.24, s * 0.3);
  g.stroke();
  g.beginPath();
  g.arc(0, 0, s * 0.3, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(s * 0.38, -s * 0.38, s * 0.09, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

// ---------- procedural surfaces ----------
function drawFloorTiles(a: string, b: string, gridCol = 'rgba(20,16,30,0.28)') {
  const [c, g] = cv(512, 512);
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; x += 64) {
      g.fillStyle = ((x + y) / 64) % 2 === 0 ? a : b;
      g.fillRect(x, y, 64, 64);
      g.strokeStyle = gridCol;
      g.lineWidth = 2;
      g.strokeRect(x, y, 64, 64);
    }
  }
  const t = tx(c, true);
  t.repeat.set(12, 12);
  return t;
}

function drawNeonGrid() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#151038';
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#2bd4ff';
  g.lineWidth = 4;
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
  t.repeat.set(12, 12);
  return t;
}

function drawSkyPanel() {
  const [c, g] = cv(512, 320);
  const gr = g.createLinearGradient(0, 0, 0, 320);
  gr.addColorStop(0, '#2a3d7c');
  gr.addColorStop(0.45, '#9d4c7f');
  gr.addColorStop(0.78, '#f08943');
  gr.addColorStop(1, '#ffe18a');
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 320);
  // golden sun disc
  g.fillStyle = '#fff3b8';
  g.beginPath();
  g.arc(256, 224, 58, 0, Math.PI * 2);
  g.fill();
  // crisp distant city skyline silhouette
  g.fillStyle = '#241a38';
  const heights = [62, 105, 82, 130, 74, 148, 92, 118, 68, 125, 88, 110, 64];
  heights.forEach((h, i) => {
    const bw = 42;
    const bx = i * 40 - 4;
    g.fillRect(bx, 320 - h, bw, h);
    g.fillStyle = '#ffd97a';
    for (let ry = 320 - h + 14; ry < 306; ry += 18) {
      if ((i + ry) % 2 === 0) g.fillRect(bx + 8, ry, 8, 9);
      if ((i * 3 + ry) % 3 !== 0) g.fillRect(bx + 24, ry, 8, 9);
    }
    g.fillStyle = '#241a38';
  });
  return tx(c);
}

function drawEvidenceBoard() {
  const [c, g] = cv(512, 288);
  g.fillStyle = '#6c4932';
  g.fillRect(0, 0, 512, 288);
  g.strokeStyle = INK;
  g.lineWidth = 10;
  g.strokeRect(5, 5, 502, 278);
  g.fillStyle = '#b9885b';
  g.fillRect(18, 18, 476, 252);
  // pinned Polaroid cards
  const cards: [number, number, string, string][] = [
    [95, 110, 'BFF?', '#fff9ee'],
    [256, 86, 'SECRET!', '#ffe8e8'],
    [415, 116, 'WHO?', '#eef8ff'],
    [176, 212, 'TRUST?', '#fff3d6'],
    [340, 212, 'FAKE!', '#f4e6ff'],
  ];
  // red string connecting pins
  g.strokeStyle = '#d62828';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(95, 76);
  g.lineTo(256, 54);
  g.lineTo(415, 82);
  g.lineTo(340, 178);
  g.lineTo(176, 178);
  g.lineTo(95, 76);
  g.moveTo(256, 54);
  g.lineTo(176, 178);
  g.stroke();
  cards.forEach(([x, y, label, bg], i) => {
    g.save();
    g.translate(x, y);
    g.rotate(((i % 2 === 0 ? -1 : 1) * 0.06));
    g.fillStyle = bg;
    g.strokeStyle = INK;
    g.lineWidth = 4;
    g.fillRect(-46, -34, 92, 68);
    g.strokeRect(-46, -34, 92, 68);
    g.fillStyle = '#d62828';
    g.beginPath();
    g.arc(0, -34, 7, 0, Math.PI * 2);
    g.fill();
    fit(g, label, 0, 4, 20, 80, '#2a1828', FONT_EN);
    g.restore();
  });
  return tx(c);
}

function drawHeightChart() {
  const [c, g] = cv(512, 320);
  g.fillStyle = '#e7e0cc';
  g.fillRect(0, 0, 512, 320);
  g.strokeStyle = INK;
  g.lineWidth = 8;
  g.strokeRect(4, 4, 504, 312);
  for (let i = 0; i <= 7; i++) {
    const y = 66 + i * 34;
    g.strokeStyle = i % 2 === 0 ? '#2b2535' : '#857f8c';
    g.lineWidth = i % 2 === 0 ? 4 : 2;
    g.beginPath();
    g.moveTo(22, y);
    g.lineTo(490, y);
    g.stroke();
    if (i % 2 === 0) fit(g, `${6 - i / 2}'0"`, 56, y - 10, 16, 70, '#2b2535', FONT_EN);
  }
  g.fillStyle = '#d62828';
  g.fillRect(92, 16, 328, 42);
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.strokeRect(92, 16, 328, 42);
  fit(g, '100% SUSPECT LINEUP', 256, 38, 22, 304, '#ffffff', FONT_EN);
  return tx(c);
}

function drawVerdictCard(tag: string, line1: string, line2: string, bg: string, accent: string, kind: 'heart' | 'flame' | 'mask') {
  const [c, g] = cv(384, 288);
  g.fillStyle = bg;
  g.fillRect(0, 0, 384, 288);
  g.fillStyle = accent;
  g.fillRect(0, 0, 384, 64);
  g.strokeStyle = INK;
  g.lineWidth = 10;
  g.strokeRect(5, 5, 374, 278);
  fit(g, tag, 192, 33, 24, 340, '#ffffff', FONT_EN);
  if (kind === 'heart') drawHeart(g, 192, 122, 62, '#e63973');
  if (kind === 'flame') drawFlame(g, 192, 122, 62);
  if (kind === 'mask') drawMaskIcon(g, 192, 122, 68, '#ffbe0b');
  fit(g, line1, 192, 198, 26, 336, INK, FONT_HI);
  fit(g, line2, 192, 244, 24, 336, accent, FONT_HI);
  return tx(c);
}

function drawAnonPhoneUI() {
  const [c, g] = cv(384, 680);
  const gr = g.createLinearGradient(0, 0, 384, 680);
  gr.addColorStop(0, '#1c154a');
  gr.addColorStop(0.55, '#4b2069');
  gr.addColorStop(1, '#12183a');
  g.fillStyle = gr;
  g.fillRect(0, 0, 384, 680);
  // notch
  g.fillStyle = '#090714';
  g.beginPath();
  g.roundRect(124, 16, 136, 26, 13);
  g.fill();
  drawLockIcon(g, 192, 118, 64, '#ffbe0b');
  fit(g, 'ANONYMOUS', 192, 198, 28, 330, '#38e8ff', FONT_EN);
  fit(g, '1 नया राज़ आया है!', 192, 242, 24, 330, '#ffffff', FONT_HI);
  // secret card
  g.fillStyle = '#fffaf0';
  g.strokeStyle = INK;
  g.lineWidth = 6;
  g.beginPath();
  g.roundRect(30, 290, 324, 210, 26);
  g.fill();
  g.stroke();
  fit(g, 'FROM: UNKNOWN ???', 192, 334, 19, 280, '#d62976', FONT_EN);
  fit(g, '"भाई सच बोलूँ..."', 192, 392, 26, 284, INK, FONT_HI);
  fit(g, 'तेरे बारे में असली राय!', 192, 444, 22, 284, '#4b2069', FONT_HI);
  // reveal pill
  g.fillStyle = '#ffbe0b';
  g.beginPath();
  g.roundRect(62, 540, 260, 68, 30);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.stroke();
  fit(g, 'WHO SENT THIS?', 192, 575, 22, 232, INK, FONT_EN);
  return tx(c);
}

function drawPovPhoneUI() {
  const [c, g] = cv(384, 680);
  const gr = g.createLinearGradient(0, 0, 384, 680);
  gr.addColorStop(0, '#3c2db8');
  gr.addColorStop(0.55, '#d62976');
  gr.addColorStop(1, '#ff7a3d');
  g.fillStyle = gr;
  g.fillRect(0, 0, 384, 680);
  g.fillStyle = '#120d26';
  g.beginPath();
  g.roundRect(124, 16, 136, 26, 13);
  g.fill();
  fit(g, 'POV', 192, 118, 90, 300, '#ffffff', FONT_EN);
  fit(g, 'NO NAMES • REAL TALK', 192, 184, 20, 326, '#ffe46b', FONT_EN);
  // link box
  g.fillStyle = '#ffffff';
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.beginPath();
  g.roundRect(30, 226, 324, 80, 24);
  g.fill();
  g.stroke();
  fit(g, 'pov.link/mera-link', 192, 266, 22, 286, '#3c2db8', FONT_EN);
  // WhatsApp & Instagram pills with crisp vector icons
  g.fillStyle = '#ecfff3';
  g.beginPath();
  g.roundRect(30, 340, 324, 96, 26);
  g.fill();
  g.stroke();
  drawWhatsAppIcon(g, 82, 388, 28);
  fit(g, 'WhatsApp पर शेयर', 216, 388, 22, 200, '#0f5c30', FONT_HI);

  g.fillStyle = '#fff0f7';
  g.beginPath();
  g.roundRect(30, 462, 324, 96, 26);
  g.fill();
  g.stroke();
  drawInstaIcon(g, 82, 510, 26);
  fit(g, 'Instagram पर डालो', 216, 510, 22, 200, '#8e1b53', FONT_HI);

  g.fillStyle = '#ffe066';
  g.beginPath();
  g.roundRect(54, 586, 276, 60, 26);
  g.fill();
  g.stroke();
  fit(g, 'अपना लिंक बनाओ!', 192, 617, 22, 244, INK, FONT_HI);
  return tx(c);
}

function drawInboxUI() {
  const [c, g] = cv(512, 380);
  g.fillStyle = '#1b1742';
  g.fillRect(0, 0, 512, 380);
  g.strokeStyle = '#38e8ff';
  g.lineWidth = 10;
  g.strokeRect(5, 5, 502, 370);
  g.fillStyle = '#d62976';
  g.fillRect(14, 14, 484, 62);
  fit(g, 'ANONYMOUS INBOX (3)', 256, 46, 24, 450, '#ffffff', FONT_EN);
  const rows: [string, string, string][] = [
    ['"तू भाई दिल का अच्छा है!"', '#dcf8c6', '#0d4726'],
    ['"तेरी एक हरकत सबको पता है"', '#ffe9d6', '#7a2f12'],
    ['"नाम मत पूछ, मैं वही हूँ!"', '#ffe0f0', '#7a1242'],
  ];
  rows.forEach(([txt, bg, tc], i) => {
    g.fillStyle = bg;
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.beginPath();
    g.roundRect(28, 100 + i * 86, 456, 68, 22);
    g.fill();
    g.stroke();
    fit(g, txt, 256, 135 + i * 86, 24, 416, tc, FONT_HI);
  });
  return tx(c);
}

function drawCtaBoardUI() {
  const [c, g] = cv(512, 272);
  const gr = g.createLinearGradient(0, 0, 512, 272);
  gr.addColorStop(0, '#3c2db8');
  gr.addColorStop(0.55, '#d62976');
  gr.addColorStop(1, '#ff883d');
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 272);
  g.strokeStyle = '#ffe066';
  g.lineWidth = 12;
  g.strokeRect(6, 6, 500, 260);
  fit(g, 'POV APP', 256, 76, 62, 440, '#ffffff', FONT_EN);
  fit(g, 'डाउनलोड करो और लिंक शेयर करो!', 256, 152, 24, 456, '#fff8dc', FONT_HI);
  g.fillStyle = '#ffe066';
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.beginPath();
  g.roundRect(102, 186, 308, 56, 26);
  g.fill();
  g.stroke();
  fit(g, 'DOWNLOAD NOW', 256, 215, 24, 270, INK, FONT_EN);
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

export const usePovFriendsMats = () =>
  useMemo(() => {
    const T = (o: THREE.MeshToonMaterialParameters) => lookToon(o);
    return {
      // Floors & outer shell
      floorLounge: T({map: drawFloorTiles('#3c334a', '#2e273a')}),
      floorGallery: T({map: drawFloorTiles('#7c6a5e', '#65564d')}),
      floorNeon: T({map: drawNeonGrid()}),
      floorGold: T({map: drawFloorTiles('#8f7566', '#756054')}),
      ceilingDark: new THREE.MeshBasicMaterial({color: '#191428'}),
      ceilingGold: new THREE.MeshBasicMaterial({color: '#342646'}),
      wallIndigo: T({color: '#2b2448'}),
      wallBrick: T({map: drawBrick('#844238', '#463434')}),
      wallTeal: T({color: '#285c6b'}),
      wallCream: T({color: '#dfd3be'}),
      wallViolet: T({color: '#241744'}),
      wallSlate: T({color: '#232838'}),
      wood: T({map: drawWood('#6d4428')}),
      dark: T({color: INK}),
      steel: T({color: '#5a6276'}),
      sofa: T({color: '#cf5338'}),
      cushion: T({color: '#f2b234'}),
      rug: T({color: '#2c6c78'}),
      skyPanel: new THREE.MeshBasicMaterial({map: drawSkyPanel()}),
      // Neon accents (Bloom-friendly MeshBasicMaterial)
      neonCyan: new THREE.MeshBasicMaterial({color: new THREE.Color(0.25, 1.85, 2.0)}),
      neonPink: new THREE.MeshBasicMaterial({color: new THREE.Color(1.9, 0.35, 1.05)}),
      neonGold: new THREE.MeshBasicMaterial({color: new THREE.Color(1.95, 1.55, 0.32)}),
      neonRed: new THREE.MeshBasicMaterial({color: new THREE.Color(1.95, 0.25, 0.28)}),
      lampBulb: new THREE.MeshBasicMaterial({color: new THREE.Color(1.9, 1.65, 1.1)}),
      lampPoolWarm: new THREE.MeshBasicMaterial({map: drawGlowPool('rgba(255,220,150,0.58)', 'rgba(255,170,80,0.18)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false}),
      lampPoolCyan: new THREE.MeshBasicMaterial({map: drawGlowPool('rgba(80,235,255,0.52)', 'rgba(60,140,255,0.16)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false}),
      // Hero story UI boards
      evidence: T({map: drawEvidenceBoard()}),
      heightChart: T({map: drawHeightChart()}),
      cardLike: new THREE.MeshBasicMaterial({map: drawVerdictCard('FRIEND #1', 'असली दोस्त!', 'हमेशा साथ खड़ा', '#f1fff7', '#1e9e5a', 'heart')}),
      cardRoast: new THREE.MeshBasicMaterial({map: drawVerdictCard('FRIEND #2', 'पीठ पीछे बुराई!', 'सारी बातें लीक', '#fff3ee', '#d9481f', 'flame')}),
      cardFake: new THREE.MeshBasicMaterial({map: drawVerdictCard('FRIEND #3', 'दो-चेहरे वाला!', 'सामने मीठा, पीछे...', '#fff9e6', '#c98a00', 'mask')}),
      anonPhone: new THREE.MeshBasicMaterial({map: drawAnonPhoneUI()}),
      povPhone: new THREE.MeshBasicMaterial({map: drawPovPhoneUI()}),
      inboxBoard: new THREE.MeshBasicMaterial({map: drawInboxUI()}),
      ctaBoard: new THREE.MeshBasicMaterial({map: drawCtaBoardUI()}),
    };
  }, []);

export type PovFriendsMats = ReturnType<typeof usePovFriendsMats>;

/** Clean floating smartphone shell with bevelled body, camera bar, and emissive screen */
const GiantPhone: React.FC<{
  mats: PovFriendsMats;
  pos: [number, number, number];
  size: [number, number];
  screenMat: THREE.Material;
  glowMat: THREE.Material;
  scale?: number;
  tiltZ?: number;
}> = ({mats, pos, size, screenMat, glowMat, scale = 1, tiltZ = 0}) => {
  const [w, h] = size;
  return (
    <group position={pos} rotation={[0, 0, tiltZ]} scale={scale}>
      {/* outer ink-framed glow trim */}
      <mesh material={glowMat} position={[0, 0, -0.02]}>
        <boxGeometry args={[w + 0.14, h + 0.14, 0.12]} />
      </mesh>
      {/* dark phone chassis */}
      <mesh material={mats.dark}>
        <boxGeometry args={[w + 0.08, h + 0.08, 0.14]} />
      </mesh>
      {/* crisp glowing screen */}
      <mesh material={screenMat} position={[0, 0, 0.08]}>
        <planeGeometry args={[w - 0.04, h - 0.04]} />
      </mesh>
    </group>
  );
};

/** Safe local word frame helper for prop pop-ins */
function popAt(shot: string, lf: number, word: string, fallback: number): number {
  let fw = fallback;
  try {
    fw = Math.max(0, W(shot, word));
  } catch {
    fw = fallback;
  }
  return Math.max(0.01, pop((lf - fw) / 10));
}

export const PovFriendsWorld: React.FC<{mats: PovFriendsMats; f: number}> = ({mats, f}) => {
  const s = shotAt(f);
  const n = s.name;
  const lf = s.lf;
  const bob = Math.sin(f * 0.09) * 0.05;
  const swing = Math.sin(f * 0.07) * 0.08;

  const isNeon = n === 'app_share';
  const isGallery = n === 'three_faces';
  const isGold = n === 'cta_loop';
  const isHow = n === 'how';
  const isTwist = n === 'twist';
  const isInbox = n === 'anon_inbox';

  const floorMat = isNeon ? mats.floorNeon : isGallery ? mats.floorGallery : isGold ? mats.floorGold : mats.floorLounge;
  const wallMat = isNeon ? mats.wallViolet : isGallery ? mats.wallCream : isTwist ? mats.wallSlate : isGold ? mats.wallTeal : mats.wallIndigo;
  const ceilMat = isGold ? mats.ceilingGold : mats.ceilingDark;

  const popLike = popAt('three_faces', lf, 'पसंद', 8);
  const popRoast = popAt('three_faces', lf, 'बुराई', 46);
  const popFake = popAt('three_faces', lf, 'सामने', 88);
  const popAnon = Math.max(0.01, pop(lf / 12));
  const popPov = Math.max(0.01, pop(lf / 12));
  const popSharePulse = 1.0 + 0.08 * Math.sin(f * 0.25);

  return (
    <group>
      {/* === 1. FULLY ENCLOSED OUTER SHELL (zero white void ever, castShadow=false!) === */}
      <mesh material={floorMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[62, 62]} />
      </mesh>
      <mesh material={ceilMat} rotation={[Math.PI / 2, 0, 0]} position={[0, 14.0, 0]}>
        <planeGeometry args={[62, 62]} />
      </mesh>
      {/* North, South, West, East outer walls */}
      <mesh material={wallMat} position={[0, 7, -28.5]}>
        <boxGeometry args={[60, 15, 0.8]} />
      </mesh>
      <mesh material={wallMat} position={[0, 7, 28.5]}>
        <boxGeometry args={[60, 15, 0.8]} />
      </mesh>
      <mesh material={wallMat} position={[-28.5, 7, 0]}>
        <boxGeometry args={[0.8, 15, 60]} />
      </mesh>
      <mesh material={wallMat} position={[28.5, 7, 0]}>
        <boxGeometry args={[0.8, 15, 60]} />
      </mesh>

      {/* === 2. STAGE BACKDROP WALL & WING WALLS (close cinematic richness, behind actors!) === */}
      <mesh material={isGallery || isTwist ? mats.wallBrick : wallMat} position={[0, 6.2, -4.4]}>
        <boxGeometry args={[16, 12.6, 0.35]} />
      </mesh>
      {/* Wainscot lower trim + baseboard */}
      <mesh material={mats.wood} position={[0, 0.55, -4.2]}>
        <boxGeometry args={[15.5, 1.1, 0.14]} />
      </mesh>
      <mesh material={mats.dark} position={[0, 1.12, -4.16]}>
        <boxGeometry args={[15.5, 0.08, 0.16]} />
      </mesh>
      {/* Side wing walls & framing decorative pilasters (well clear of wall boards!) */}
      <mesh material={isGold ? mats.wallBrick : wallMat} position={[-6.8, 6.2, 6.5]}>
        <boxGeometry args={[0.45, 12.6, 22.5]} />
      </mesh>
      <mesh material={isGold ? mats.wallBrick : wallMat} position={[6.8, 6.2, 6.5]}>
        <boxGeometry args={[0.45, 12.6, 22.5]} />
      </mesh>
      {[-5.2, 5.2].map((x) => (
        <group key={x} position={[x, 0, -4.08]}>
          <mesh material={mats.dark} position={[0, 5.0, 0]}>
            <boxGeometry args={[0.48, 10.0, 0.24]} />
          </mesh>
          <mesh material={isNeon ? mats.neonCyan : isGold ? mats.neonGold : mats.neonPink} position={[0, 4.8, 0.13]}>
            <boxGeometry args={[0.09, 8.8, 0.04]} />
          </mesh>
        </group>
      ))}
      {/* Horizontal ceiling LED rail */}
      <mesh material={isNeon ? mats.neonPink : isGold ? mats.neonGold : mats.neonCyan} position={[0, 6.1, -4.12]}>
        <boxGeometry args={[10.4, 0.11, 0.08]} />
      </mesh>

      {/* Cozy Lounge Furniture (kept safely behind actors at z=-3.2 so ZERO OCCL/LOGIC) */}
      {(n === 'hook' || n === 'imagine' || n === 'anon_inbox') && (
        <group>
          <mesh material={mats.rug} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -0.5]}>
            <planeGeometry args={[5.4, 3.2]} />
          </mesh>
          {/* Low modern sofa back against wall */}
          <group position={[-0.2, 0, -3.35]}>
            <mesh material={mats.sofa} position={[0, 0.42, 0]}>
              <boxGeometry args={[3.4, 0.62, 1.0]} />
            </mesh>
            <mesh material={mats.sofa} position={[0, 0.92, -0.38]}>
              <boxGeometry args={[3.4, 0.85, 0.26]} />
            </mesh>
            <mesh material={mats.cushion} position={[-1.0, 0.78, -0.1]}>
              <boxGeometry args={[0.48, 0.42, 0.2]} />
            </mesh>
            <mesh material={mats.cushion} position={[1.05, 0.78, -0.1]}>
              <boxGeometry args={[0.48, 0.42, 0.2]} />
            </mesh>
          </group>
          {/* Warm overhead festoon pendant lamp */}
          <group position={[0, 4.6, -1.6]}>
            <mesh material={mats.steel} position={[0, 1.2, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 2.4, 8]} />
            </mesh>
            <mesh material={mats.dark} position={[0, 0, 0]}>
              <coneGeometry args={[0.52, 0.36, 16]} />
            </mesh>
            <mesh material={mats.lampBulb} position={[0, -0.12, 0]}>
              <sphereGeometry args={[0.14, 12, 12]} />
            </mesh>
          </group>
        </group>
      )}

      {/* === 3. SHOT-SPECIFIC HERO PROPS & LIGHTING POOLS === */}
      {n === 'hook' && (
        <group>
          {/* Red-string mystery evidence board behind actors */}
          <mesh material={mats.evidence} position={[-0.3, 2.75, -4.08]}>
            <planeGeometry args={[4.4, 2.48]} />
          </mesh>
          <mesh material={mats.lampPoolWarm} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.0]}>
            <planeGeometry args={[5.5, 5.5]} />
          </mesh>
        </group>
      )}

      {n === 'imagine' && (
        <group>
          <mesh material={mats.evidence} position={[-1.2, 2.75, -4.08]}>
            <planeGeometry args={[3.8, 2.15]} />
          </mesh>
          <GiantPhone
            mats={mats}
            pos={[0.85, 1.95 + bob, -0.35]}
            size={[1.42, 2.52]}
            screenMat={mats.anonPhone}
            glowMat={mats.neonCyan}
            scale={popAnon}
            tiltZ={-0.04}
          />
          <mesh material={mats.lampPoolCyan} rotation={[-Math.PI / 2, 0, 0]} position={[0.6, 0.02, -0.2]}>
            <planeGeometry args={[5.2, 5.2]} />
          </mesh>
        </group>
      )}

      {n === 'three_faces' && (
        <group>
          {/* 3 floating comic verdict cards centered behind each friend */}
          <group position={[-1.25, 2.38 + bob * 0.6, -1.65]} scale={popLike}>
            <mesh material={mats.dark} position={[0, 0, -0.04]}>
              <boxGeometry args={[1.56, 1.18, 0.08]} />
            </mesh>
            <mesh material={mats.cardLike} position={[0, 0, 0.01]}>
              <planeGeometry args={[1.48, 1.10]} />
            </mesh>
          </group>
          <group position={[0.0, 2.52 - bob * 0.6, -1.85]} scale={popRoast}>
            <mesh material={mats.dark} position={[0, 0, -0.04]}>
              <boxGeometry args={[1.56, 1.18, 0.08]} />
            </mesh>
            <mesh material={mats.cardRoast} position={[0, 0, 0.01]}>
              <planeGeometry args={[1.48, 1.10]} />
            </mesh>
          </group>
          <group position={[1.25, 2.38 + bob * 0.6, -1.65]} scale={popFake}>
            <mesh material={mats.dark} position={[0, 0, -0.04]}>
              <boxGeometry args={[1.56, 1.18, 0.08]} />
            </mesh>
            <mesh material={mats.cardFake} position={[0, 0, 0.01]}>
              <planeGeometry args={[1.48, 1.10]} />
            </mesh>
          </group>
        </group>
      )}

      {isHow && (
        <group>
          {/* Dramatic glowing spotlight ring & giant floating '?' monolith behind hero */}
          <mesh material={mats.lampPoolCyan} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.2]}>
            <planeGeometry args={[4.4, 4.4]} />
          </mesh>
          <mesh material={mats.neonCyan} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0.2]}>
            <ringGeometry args={[1.05, 1.18, 32]} />
          </mesh>
          <group position={[0, 2.35 + bob, -1.75]} scale={1.0 + 0.06 * Math.sin(f * 0.3)}>
            <mesh material={mats.neonGold} position={[0, 0.45, 0]}>
              <torusGeometry args={[0.55, 0.14, 12, 24, Math.PI * 1.4]} />
            </mesh>
            <mesh material={mats.neonGold} position={[0.14, -0.15, 0]}>
              <boxGeometry args={[0.26, 0.48, 0.22]} />
            </mesh>
            <mesh material={mats.neonPink} position={[0.14, -0.68, 0]}>
              <sphereGeometry args={[0.18, 14, 14]} />
            </mesh>
          </group>
        </group>
      )}

      {isNeon && (
        <group>
          <GiantPhone
            mats={mats}
            pos={[0.80, 1.90 + bob, -0.35]}
            size={[1.42, 2.54]}
            screenMat={mats.povPhone}
            glowMat={mats.neonPink}
            scale={popPov}
            tiltZ={0.03}
          />
          {/* Floating neon share pulse rings */}
          <mesh material={mats.neonCyan} position={[0.80, 1.90, -0.65]} scale={popSharePulse}>
            <torusGeometry args={[1.75, 0.045, 8, 48]} />
          </mesh>
          <mesh material={mats.neonGold} position={[0.80, 1.90, -0.75]} scale={1.08 + 0.06 * Math.cos(f * 0.2)}>
            <torusGeometry args={[2.12, 0.035, 8, 48]} />
          </mesh>
        </group>
      )}

      {isInbox && (
        <group>
          <group position={[0.20, 2.38 + bob * 0.8, -1.45]}>
            <mesh material={mats.dark} position={[0, 0, -0.05]}>
              <boxGeometry args={[2.14, 1.60, 0.1]} />
            </mesh>
            <mesh material={mats.inboxBoard} position={[0, 0, 0.01]}>
              <planeGeometry args={[2.04, 1.50]} />
            </mesh>
          </group>
          {/* Animated floating message orbs flying inward from left/right friends */}
          {[-1, 1].map((side) => {
            const p = ((f * 0.04 + (side > 0 ? 0.5 : 0)) % 1);
            const ox = side * (1.35 * (1 - p));
            const oy = 1.25 + p * 0.95 + Math.sin(p * Math.PI) * 0.4;
            return (
              <mesh key={side} material={side < 0 ? mats.neonPink : mats.neonCyan} position={[ox, oy, -0.8]}>
                <boxGeometry args={[0.26, 0.18, 0.08]} />
              </mesh>
            );
          })}
        </group>
      )}

      {isTwist && (
        <group>
          {/* Police-style height chart lineup wall behind suspects */}
          <mesh material={mats.heightChart} position={[0.45, 2.15, -4.08]}>
            <planeGeometry args={[5.8, 3.6]} />
          </mesh>
          {/* Swinging interrogation pendant lamp */}
          <group position={[0.6, 4.4, -0.2]} rotation={[0, 0, swing]}>
            <mesh material={mats.steel} position={[0, 1.4, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 2.8, 8]} />
            </mesh>
            <mesh material={mats.dark} position={[0, 0, 0]}>
              <coneGeometry args={[0.45, 0.34, 14]} />
            </mesh>
            <mesh material={mats.lampBulb} position={[0, -0.1, 0]}>
              <sphereGeometry args={[0.13, 12, 12]} />
            </mesh>
          </group>
          <mesh material={mats.lampPoolWarm} rotation={[-Math.PI / 2, 0, 0]} position={[0.82, 0.02, -0.1]}>
            <planeGeometry args={[3.8, 3.8]} />
          </mesh>
        </group>
      )}

      {isGold && (
        <group>
          {/* Golden-hour framed sunset terrace window on backdrop (still enclosed!) */}
          <mesh material={mats.skyPanel} position={[0, 2.95, -4.16]}>
            <planeGeometry args={[9.2, 4.6]} />
          </mesh>
          {/* Window mullion frame */}
          {[-4.6, 0, 4.6].map((x) => (
            <mesh key={x} material={mats.dark} position={[x, 2.95, -4.05]}>
              <boxGeometry args={[0.22, 4.8, 0.16]} />
            </mesh>
          ))}
          <mesh material={mats.dark} position={[0, 5.25, -4.05]}>
            <boxGeometry args={[9.5, 0.24, 0.18]} />
          </mesh>
          {/* Warm overhead festoon bulb line */}
          {[-3.2, -1.6, 0, 1.6, 3.2].map((x) => (
            <mesh key={x} material={mats.neonGold} position={[x, 4.45 + Math.abs(x) * 0.04, -1.4]}>
              <sphereGeometry args={[0.11, 10, 10]} />
            </mesh>
          ))}
          {/* Hero CTA board above characters */}
          <group position={[0.20, 2.55 + bob * 0.6, -1.65]}>
            <mesh material={mats.dark} position={[0, 0, -0.05]}>
              <boxGeometry args={[2.68, 1.44, 0.1]} />
            </mesh>
            <mesh material={mats.ctaBoard} position={[0, 0, 0.01]}>
              <planeGeometry args={[2.58, 1.34]} />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
};
