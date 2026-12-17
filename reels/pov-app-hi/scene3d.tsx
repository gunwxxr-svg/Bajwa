import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import {pop, shotAt, W, cl} from '../../engine/core/clock';

const INK = '#241726';
const FONT_EN = '"Archivo Black", Impact, sans-serif';
const FONT_HI = '"Noto Sans Devanagari", "Archivo Black", sans-serif';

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

function drawPovSplash(w = 512, h = 512) {
  const [c, g] = cv(w, h);
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#3e38b5');
  gr.addColorStop(1, '#312b96');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);

  // Subtle top phone status bar accents for splash/phone look
  g.fillStyle = 'rgba(255,255,255,0.16)';
  g.beginPath();
  g.arc(w * 0.5, h * 0.44, w * 0.34, 0, Math.PI * 2);
  g.fill();

  // Chunky white POV title with bold dark drop shadow (matches user's uploaded splash)
  const cy = h * 0.44;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `900 ${Math.round(w * 0.27)}px ${FONT_EN}`;
  g.lineJoin = 'round';
  g.lineWidth = Math.round(w * 0.032);
  g.strokeStyle = '#14102c';
  g.fillStyle = '#14102c';
  g.fillText('POV', w / 2 + 4, cy + 8);
  g.strokeText('POV', w / 2, cy);
  g.fillStyle = '#ffffff';
  g.fillText('POV', w / 2, cy);

  g.font = `700 ${Math.round(w * 0.055)}px "Courier New", monospace`;
  g.fillStyle = '#e4e2ff';
  g.fillText('point of view', w / 2, cy + w * 0.17);

  g.strokeStyle = INK;
  g.lineWidth = 10;
  g.strokeRect(5, 5, w - 10, h - 10);
  return tx(c);
}

function drawPhoneLinkUI() {
  const [c, g] = cv(384, 768);
  const gr = g.createLinearGradient(0, 0, 0, 768);
  gr.addColorStop(0, '#3e38b5');
  gr.addColorStop(1, '#26207a');
  g.fillStyle = gr;
  g.fillRect(0, 0, 384, 768);

  // Header
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `900 54px ${FONT_EN}`;
  g.lineWidth = 9;
  g.strokeStyle = '#14102c';
  g.strokeText('POV', 192, 92);
  g.fillStyle = '#ffffff';
  g.fillText('POV', 192, 92);

  // Card
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.roundRect(28, 165, 328, 250, 26);
  g.fill();
  g.lineWidth = 6;
  g.strokeStyle = INK;
  g.stroke();

  g.fillStyle = '#3b34a8';
  g.font = `900 22px ${FONT_EN}`;
  g.fillText('STEP 1: YOUR LINK', 192, 210);

  g.fillStyle = '#eef0ff';
  g.beginPath();
  g.roundRect(52, 245, 280, 62, 16);
  g.fill();
  g.strokeStyle = '#3b34a8';
  g.lineWidth = 4;
  g.stroke();
  g.fillStyle = '#1c1848';
  g.font = `800 24px ${FONT_EN}`;
  g.fillText('pov.link/you', 192, 276);

  // Copy button pill
  g.fillStyle = '#f2992a';
  g.beginPath();
  g.roundRect(82, 330, 220, 52, 26);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.stroke();
  g.fillStyle = '#241726';
  g.font = `900 20px ${FONT_EN}`;
  g.fillText('COPY LINK', 192, 356);

  // IG Story Share CTA
  const ig = g.createLinearGradient(44, 460, 340, 540);
  ig.addColorStop(0, '#f58529');
  ig.addColorStop(0.5, '#dd2a7b');
  ig.addColorStop(1, '#8134af');
  g.fillStyle = ig;
  g.beginPath();
  g.roundRect(38, 460, 308, 86, 30);
  g.fill();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 5;
  g.stroke();
  g.fillStyle = '#ffffff';
  g.font = `900 22px ${FONT_EN}`;
  g.fillText('SHARE TO IG STORY', 192, 504);

  // Floating sticker badge
  g.fillStyle = '#ffe066';
  g.beginPath();
  g.roundRect(68, 595, 248, 66, 20);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.stroke();
  g.fillStyle = INK;
  g.font = `900 20px ${FONT_EN}`;
  g.fillText('ASK ME ANYTHING!', 192, 628);
  return tx(c);
}

function drawPhoneInboxUI() {
  const [c, g] = cv(384, 768);
  const gr = g.createLinearGradient(0, 0, 0, 768);
  gr.addColorStop(0, '#3e38b5');
  gr.addColorStop(1, '#1d185e');
  g.fillStyle = gr;
  g.fillRect(0, 0, 384, 768);

  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#ffe066';
  g.font = `900 26px ${FONT_EN}`;
  g.fillText('ANONYMOUS INBOX', 192, 74);

  const cards = [
    {y: 190, bg: '#ffedf2', tag: '#dd2a7b', title: 'NEW MESSAGE 1', body: 'SECRET FRIEND'},
    {y: 345, bg: '#fff5e0', tag: '#f2992a', title: 'NEW MESSAGE 2', body: 'HONEST REPLY!'},
    {y: 500, bg: '#eef0ff', tag: '#3b34a8', title: 'NEW MESSAGE 3', body: 'TAP TO REVEAL'},
  ];
  for (const cd of cards) {
    g.fillStyle = cd.bg;
    g.beginPath();
    g.roundRect(32, cd.y - 56, 320, 112, 22);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.stroke();

    g.fillStyle = cd.tag;
    g.beginPath();
    g.roundRect(52, cd.y - 38, 175, 28, 10);
    g.fill();
    g.fillStyle = '#ffffff';
    g.font = `900 15px ${FONT_EN}`;
    g.fillText(cd.title, 140, cd.y - 24);

    g.fillStyle = INK;
    g.font = `900 24px ${FONT_EN}`;
    g.fillText(cd.body, 192, cd.y + 20);
  }

  // Bottom Bio CTA
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.roundRect(42, 625, 300, 74, 34);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.stroke();
  g.fillStyle = '#3b34a8';
  g.font = `900 24px ${FONT_EN}`;
  g.fillText('LINK IN BIO!', 192, 662);
  return tx(c);
}

function drawMsgCard(header: string, line1: string, line2: string, accent: string, bg: string) {
  const [c, g] = cv(512, 256);
  g.fillStyle = bg;
  g.beginPath();
  g.roundRect(8, 8, 496, 240, 28);
  g.fill();
  g.lineWidth = 10;
  g.strokeStyle = INK;
  g.stroke();

  // Top header ribbon
  g.fillStyle = accent;
  g.beginPath();
  g.roundRect(14, 14, 484, 58, [22, 22, 0, 0]);
  g.fill();
  g.fillStyle = '#ffffff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `900 22px ${FONT_EN}`;
  g.fillText(header, 256, 44);

  g.fillStyle = INK;
  let fs1 = 28;
  g.font = `800 ${fs1}px ${FONT_HI}`;
  while (g.measureText(line1).width > 440 && fs1 > 16) {
    fs1 -= 2;
    g.font = `800 ${fs1}px ${FONT_HI}`;
  }
  g.fillText(line1, 256, line2 ? 126 : 148);
  if (line2) {
    let fs2 = 26;
    g.font = `800 ${fs2}px ${FONT_HI}`;
    while (g.measureText(line2).width > 440 && fs2 > 16) {
      fs2 -= 2;
      g.font = `800 ${fs2}px ${FONT_HI}`;
    }
    g.fillText(line2, 256, 182);
  }
  return tx(c);
}

function drawWoodDeck() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#9a683a';
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#6b4222';
  g.lineWidth = 4;
  for (let y = 0; y < 512; y += 42) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(512, y);
    g.stroke();
    g.fillStyle = y % 84 === 0 ? 'rgba(255,220,170,0.08)' : 'rgba(40,20,10,0.08)';
    g.fillRect(0, y + 2, 512, 38);
  }
  const t = tx(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 1.5);
  return t;
}

function drawLaptopScreen() {
  const [c, g] = cv(256, 160);
  g.fillStyle = '#25215c';
  g.fillRect(0, 0, 256, 160);
  g.fillStyle = '#ffffff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `900 38px ${FONT_EN}`;
  g.fillText('POV', 128, 56);
  g.fillStyle = '#7cdbff';
  g.fillRect(40, 100, 176, 14);
  g.fillStyle = '#ffe066';
  g.fillRect(58, 126, 140, 12);
  return tx(c);
}

export const usePlazaMats = (lang: 'hi' | 'en') =>
  useMemo(() => {
    const T = (o: THREE.MeshToonMaterialParameters) => lookToon(o);
    const povSplash = drawPovSplash(512, 512);
    const povBanner = drawPovSplash(512, 256);
    const msg1 =
      lang === 'hi'
        ? drawMsgCard('ANONYMOUS POV', 'भाई तू बहुत अच्छा है ♥', '', '#dd2a7b', '#fff5f8')
        : drawMsgCard('ANONYMOUS POV', "Bro you're the best! ♥", '', '#dd2a7b', '#fff5f8');
    const msg2 =
      lang === 'hi'
        ? drawMsgCard('ANONYMOUS POV', 'भाई तू थोड़ा कम बोला कर!', '💀 😂', '#e85a2a', '#fff7ea')
        : drawMsgCard('ANONYMOUS POV', 'Bro you talk way too much!', '💀 😂', '#e85a2a', '#fff7ea');
    const msg3 =
      lang === 'hi'
        ? drawMsgCard('ANONYMOUS POV', 'सालों पुराना बदला!', '😂 🔥', '#3b34a8', '#f2f1ff')
        : drawMsgCard('ANONYMOUS POV', 'Settling an old score!', '😂 🔥', '#3b34a8', '#f2f1ff');

    return {
      deck: T({map: drawWoodDeck()}),
      wood: T({color: '#7a4b2a'}),
      woodL: T({color: '#c48f5a'}),
      iron: T({color: '#2a2634'}),
      planter: T({color: '#c85a32'}),
      teal: T({color: '#2f6f73'}),
      leaf: T({color: '#468e4a'}),
      leafD: T({color: '#2e6a3a'}),
      flower: [T({color: '#f2992a'}), T({color: '#e8486a'}), T({color: '#ffe066'})],
      umbrellaA: T({color: '#d0532f'}),
      umbrellaB: T({color: '#fbf3e0'}),
      cup: T({color: '#f6efe0'}),
      coffee: T({color: '#5a341e'}),
      phoneBody: T({color: '#222030'}),
      phoneRim: T({color: '#5b56c8'}),
      phoneScreenSplash: new THREE.MeshBasicMaterial({map: povSplash}),
      phoneScreenLink: new THREE.MeshBasicMaterial({map: drawPhoneLinkUI()}),
      phoneScreenInbox: new THREE.MeshBasicMaterial({map: drawPhoneInboxUI()}),
      povStandee: new THREE.MeshBasicMaterial({map: povSplash}),
      povBillboard: new THREE.MeshBasicMaterial({map: povBanner}),
      laptopScreen: new THREE.MeshBasicMaterial({map: drawLaptopScreen()}),
      cardBack: T({color: '#262138'}),
      cards: [
        new THREE.MeshBasicMaterial({map: msg1}),
        new THREE.MeshBasicMaterial({map: msg2}),
        new THREE.MeshBasicMaterial({map: msg3}),
      ],
      bulbs: [
        new THREE.MeshBasicMaterial({color: new THREE.Color(1.7, 1.35, 0.7)}),
        new THREE.MeshBasicMaterial({color: new THREE.Color(0.85, 0.8, 1.85)}),
        new THREE.MeshBasicMaterial({color: new THREE.Color(1.65, 0.65, 0.95)}),
      ],
      heart: T({color: '#e83862'}),
      gold: T({color: '#f6b834'}),
    };
  }, [lang]);

export type PlazaMats = ReturnType<typeof usePlazaMats>;

const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 16);
const sph = new THREE.SphereGeometry(1, 14, 10);
const plane = new THREE.PlaneGeometry(1, 1);
const cone = new THREE.ConeGeometry(1, 1, 10);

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

const BistroTable: React.FC<{mats: PlazaMats; p: [number, number, number]; hasLaptop?: boolean; hasUmbrella?: boolean}> = ({
  mats,
  p,
  hasLaptop,
  hasUmbrella,
}) => (
  <group position={p}>
    <M m={mats.iron} g={cyl} p={[0, 0.04, 0]} s={[0.28, 0.08, 0.28]} />
    <M m={mats.iron} g={cyl} p={[0, 0.4, 0]} s={[0.045, 0.72, 0.045]} />
    <M m={mats.woodL} g={cyl} p={[0, 0.76, 0]} s={[0.52, 0.05, 0.52]} />
    {/* Bistro chairs */}
    {[-0.68, 0.68].map((dx, i) => (
      <group key={i} position={[dx, 0, 0.05]} rotation={[0, dx < 0 ? 0.35 : -0.35, 0]}>
        <M m={mats.teal} g={cyl} p={[0, 0.44, 0]} s={[0.2, 0.05, 0.2]} />
        <M m={mats.iron} p={[0, 0.22, 0]} s={[0.04, 0.44, 0.04]} />
        <M m={mats.iron} p={[dx < 0 ? -0.18 : 0.18, 0.64, 0]} s={[0.04, 0.4, 0.32]} />
      </group>
    ))}
    {/* Coffee cups */}
    <M m={mats.cup} g={cyl} p={[-0.18, 0.84, 0.12]} s={[0.05, 0.12, 0.05]} />
    <M m={mats.coffee} g={cyl} p={[-0.18, 0.905, 0.12]} s={[0.044, 0.01, 0.044]} sh={false} />
    <M m={mats.cup} g={cyl} p={[0.2, 0.84, -0.1]} s={[0.05, 0.12, 0.05]} />
    {hasLaptop && (
      <group position={[0.04, 0.79, 0]} rotation={[0, 0.2, 0]}>
        <M m={mats.iron} p={[0, 0.01, 0]} s={[0.32, 0.02, 0.22]} />
        <group position={[0, 0.02, -0.1]} rotation={[-0.3, 0, 0]}>
          <M m={mats.iron} p={[0, 0.1, 0]} s={[0.32, 0.2, 0.016]} />
          <M m={mats.laptopScreen} g={plane} p={[0, 0.1, 0.01]} s={[0.28, 0.16, 1]} sh={false} />
        </group>
      </group>
    )}
    {hasUmbrella && (
      <group position={[0, 0, 0]}>
        <M m={mats.wood} g={cyl} p={[0, 1.55, 0]} s={[0.03, 1.65, 0.03]} />
        <M m={mats.umbrellaA} g={cone} p={[0, 2.38, 0]} s={[1.15, 0.42, 1.15]} />
        <M m={mats.umbrellaB} g={cone} p={[0, 2.41, 0]} s={[0.72, 0.28, 0.72]} />
      </group>
    )}
  </group>
);

const StreetTree: React.FC<{mats: PlazaMats; p: [number, number, number]; scale?: number}> = ({mats, p, scale = 1}) => (
  <group position={p} scale={scale}>
    <M m={mats.planter} g={cyl} p={[0, 0.26, 0]} s={[0.42, 0.52, 0.42]} />
    <M m={mats.wood} g={cyl} p={[0, 1.05, 0]} s={[0.11, 1.2, 0.11]} />
    <M m={mats.leafD} g={sph} p={[0, 1.75, 0]} s={[0.78, 0.68, 0.78]} />
    <M m={mats.leaf} g={sph} p={[-0.36, 1.95, 0.2]} s={[0.56, 0.5, 0.56]} />
    <M m={mats.leaf} g={sph} p={[0.38, 1.92, -0.15]} s={[0.54, 0.48, 0.54]} />
    <M m={mats.leaf} g={sph} p={[0.05, 2.25, 0.05]} s={[0.55, 0.5, 0.55]} />
  </group>
);

export const PlazaEnvironment: React.FC<{mats: PlazaMats; f: number}> = ({mats, f}) => (
  <group>
    {/* Wooden hangout cafe deck */}
    <M m={mats.deck} p={[0, 0.03, 5.1]} s={[8.4, 0.06, 1.7]} />
    <M m={mats.iron} p={[0, 0.015, 5.96]} s={[8.45, 0.03, 0.04]} sh={false} />

    {/* Cafe Bistro tables */}
    <BistroTable mats={mats} p={[-2.85, 0.04, 5.05]} hasUmbrella />
    <BistroTable mats={mats} p={[3.05, 0.04, 5.05]} hasLaptop />

    {/* POV Brand Standee on the plaza */}
    <group position={[-1.6, 0.04, 5.0]} rotation={[0, 0.3, 0]}>
      <M m={mats.iron} p={[-0.38, 0.68, 0]} s={[0.05, 1.36, 0.06]} />
      <M m={mats.iron} p={[0.38, 0.68, 0]} s={[0.05, 1.36, 0.06]} />
      <M m={mats.phoneBody} p={[0, 0.85, 0]} s={[0.88, 0.88, 0.06]} />
      <M m={mats.povStandee} g={plane} p={[0, 0.85, 0.035]} s={[0.8, 0.8, 1]} sh={false} />
    </group>

    {/* Lush planters & trees near and far for rich 3D depth */}
    <StreetTree mats={mats} p={[-4.5, 0, 5.3]} scale={0.95} />
    <StreetTree mats={mats} p={[4.5, 0, 5.3]} scale={0.95} />
    <StreetTree mats={mats} p={[-11.5, 0, 19.8]} scale={1.35} />
    <StreetTree mats={mats} p={[-3.5, 0, 19.8]} scale={1.28} />
    <StreetTree mats={mats} p={[5.5, 0, 19.8]} scale={1.38} />
    <StreetTree mats={mats} p={[13.5, 0, 19.8]} scale={1.3} />

    {/* Overhead string-light arch poles + gently swaying glowing bulbs */}
    {[-4.05, 4.05].map((x) =>
      [4.4, 5.9].map((z) => <M key={`${x}_${z}`} m={mats.iron} g={cyl} p={[x, 1.8, z]} s={[0.045, 3.6, 0.045]} />),
    )}
    <M m={mats.iron} p={[0, 3.55, 5.9]} s={[8.2, 0.04, 0.04]} sh={false} />
    {Array.from({length: 17}, (_, i) => {
      const u = i / 16;
      const x = -3.8 + u * 7.6;
      const sag = Math.sin(u * Math.PI) * 0.25;
      const sway = Math.sin(f * 0.1 + i * 0.7) * 0.02;
      return <M key={i} m={mats.bulbs[i % 3]} g={sph} p={[x, 3.48 - sag + sway, 5.9]} s={[0.06, 0.08, 0.06]} sh={false} />;
    })}

    {/* Distant skyline rooftop POV billboard (visible in wide 3D street shots) */}
    <group position={[1.5, 13.6, 22.6]}>
      <M m={mats.iron} p={[-2.1, -1.3, 0]} s={[0.16, 1.6, 0.16]} />
      <M m={mats.iron} p={[2.1, -1.3, 0]} s={[0.16, 1.6, 0.16]} />
      <M m={mats.phoneBody} p={[0, 0, 0]} s={[5.4, 2.7, 0.25]} />
      <M m={mats.povBillboard} g={plane} p={[0, 0, -0.14]} s={[5.1, 2.45, 1]} r={[0, Math.PI, 0]} sh={false} />
    </group>
  </group>
);

export const StoryAnimatedProps: React.FC<{mats: PlazaMats; f: number}> = ({mats, f}) => {
  const s = shotAt(f);
  const lf = s.lf;

  // Floating 3D message cards in 'drama'
  let card1T = 1e6;
  let card2T = 1e6;
  let card3T = 1e6;
  let linkT = 1e6;
  let inboxT = 1e6;
  try {
    card1T = W('drama', 'अच्छा');
  } catch {
    try {
      card1T = W('drama', 'best');
    } catch {}
  }
  try {
    card2T = W('drama', 'कम');
  } catch {
    try {
      card2T = W('drama', 'much');
    } catch {}
  }
  try {
    card3T = W('drama', 'बदला');
  } catch {
    try {
      card3T = W('drama', 'score');
    } catch {}
  }
  try {
    linkT = W('phone', 'लिंक');
  } catch {
    try {
      linkT = W('phone', 'link');
    } catch {}
  }
  try {
    inboxT = W('phone', 'मैसेज');
  } catch {
    try {
      inboxT = W('phone', 'messages');
    } catch {}
  }

  const cardSpecs: {t0: number; p: [number, number, number]; rz: number; mat: THREE.Material}[] = [
    {t0: card1T, p: [-1.45, 2.15, 5.95], rz: 0.06, mat: mats.cards[0]},
    {t0: card2T, p: [0.05, 2.38, 5.85], rz: -0.04, mat: mats.cards[1]},
    {t0: card3T, p: [1.55, 2.15, 5.95], rz: 0.05, mat: mats.cards[2]},
  ];

  // Giant 3D Smartphone in 'phone' & 'cta'
  const showPhone = s.name === 'phone' || s.name === 'cta';
  const phoneScale = s.name === 'phone' ? pop(lf / 11) : 1.0;
  const phoneBob = Math.sin(f * 0.14) * 0.045;
  const phoneSpin = s.name === 'phone' ? Math.sin(cl(lf / 22) * Math.PI) * 0.35 + Math.sin(f * 0.08) * 0.08 : Math.sin(f * 0.1) * 0.12;
  const screenMat =
    s.name === 'cta' || (s.name === 'phone' && lf >= inboxT)
      ? mats.phoneScreenInbox
      : s.name === 'phone' && lf >= linkT
        ? mats.phoneScreenLink
        : mats.phoneScreenSplash;

  return (
    <group>
      {s.name === 'drama' &&
        cardSpecs.map((cd, i) => {
          if (lf < cd.t0) return null;
          const sc = pop((lf - cd.t0) / 10);
          const bob = Math.sin(f * 0.16 + i * 1.4) * 0.055;
          return (
            <group key={i} position={[cd.p[0], cd.p[1] + bob, cd.p[2]]} rotation={[0, 0, cd.rz]} scale={sc}>
              <M m={mats.cardBack} p={[0, 0, 0]} s={[1.08, 0.54, 0.05]} />
              <M m={cd.mat} g={plane} p={[0, 0, 0.028]} s={[1.02, 0.49, 1]} sh={false} />
              <M m={i === 0 ? mats.heart : mats.gold} g={sph} p={[0.48, 0.25, 0.04]} s={[0.075, 0.075, 0.075]} />
            </group>
          );
        })}

      {showPhone && (
        <group position={[1.12, 1.15 + phoneBob, 6.45]} rotation={[0, -0.24 + phoneSpin, 0]} scale={phoneScale}>
          {/* Metallic outer bezel & chassis */}
          <M m={mats.phoneRim} p={[0, 0, 0]} s={[0.72, 1.42, 0.065]} />
          <M m={mats.phoneBody} p={[0, 0, 0.005]} s={[0.68, 1.38, 0.07]} />
          {/* Rear triple camera bump */}
          <M m={mats.iron} p={[-0.16, 0.45, -0.042]} s={[0.24, 0.28, 0.02]} />
          {/* Dynamic POV screen */}
          <M m={screenMat} g={plane} p={[0, 0, 0.043]} s={[0.62, 1.24, 1]} sh={false} />
          {/* Orbiting 3D accent badges around the phone */}
          <M
            m={mats.heart}
            g={sph}
            p={[0.46, 0.52 + Math.sin(f * 0.2) * 0.06, 0.05]}
            s={[0.08, 0.08, 0.08]}
          />
          <M
            m={mats.gold}
            g={sph}
            p={[-0.44, -0.45 + Math.cos(f * 0.18) * 0.06, 0.05]}
            s={[0.07, 0.07, 0.07]}
          />
        </group>
      )}
    </group>
  );
};
