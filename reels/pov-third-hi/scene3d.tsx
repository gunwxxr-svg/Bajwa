import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import {drawBrick, drawWood} from '../../engine/look/draw';
import {pop, shotAt, W} from '../../engine/core/clock';

const INK = '#1d1626';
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

function drawSky(mode: 'dusk' | 'golden') {
  const [c, g] = cv(512, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256);
  if (mode === 'dusk') {
    gr.addColorStop(0, '#161b40');
    gr.addColorStop(0.5, '#4c326e');
    gr.addColorStop(0.84, '#d96f5e');
    gr.addColorStop(1, '#ffba73');
  } else {
    gr.addColorStop(0, '#2a4d8f');
    gr.addColorStop(0.5, '#9d6290');
    gr.addColorStop(0.84, '#f59e4b');
    gr.addColorStop(1, '#ffe394');
  }
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 256);
  // crisp clouds
  g.fillStyle = 'rgba(255,220,185,0.28)';
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.ellipse(60 + i * 85, 70 + (i % 2) * 28, 48, 16, 0, 0, Math.PI * 2);
    g.fill();
  }
  return tx(c);
}

function drawTileDeck(a: string, b: string) {
  const [c, g] = cv(512, 512);
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; x += 64) {
      g.fillStyle = ((x + y) / 64) % 2 === 0 ? a : b;
      g.fillRect(x, y, 64, 64);
      g.strokeStyle = 'rgba(25,20,30,0.24)';
      g.lineWidth = 2;
      g.strokeRect(x, y, 64, 64);
    }
  }
  const t = tx(c, true);
  t.repeat.set(10, 10);
  return t;
}

function drawNeonGridFloor() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#141038';
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#38d8ff';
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
  t.repeat.set(10, 10);
  return t;
}

function drawTowerWin() {
  const [c, g] = cv(256, 512);
  g.fillStyle = '#24294a';
  g.fillRect(0, 0, 256, 512);
  for (let r = 0; r < 10; r++) {
    for (let col = 0; col < 4; col++) {
      const lit = (r * 7 + col * 11) % 3 !== 0;
      g.fillStyle = lit ? '#ffda85' : '#181c36';
      g.fillRect(16 + col * 58, 16 + r * 48, 38, 28);
    }
  }
  const t = tx(c, true);
  t.repeat.set(1, 2);
  return t;
}

function drawHeightChart() {
  const [c, g] = cv(512, 320);
  g.fillStyle = '#e8e2d0';
  g.fillRect(0, 0, 512, 320);
  g.strokeStyle = '#1e1c24';
  g.lineWidth = 6;
  g.strokeRect(6, 6, 500, 308);
  for (let i = 0; i <= 8; i++) {
    const y = 30 + i * 34;
    g.strokeStyle = i % 2 === 0 ? '#2b2832' : '#7b7880';
    g.lineWidth = i % 2 === 0 ? 4 : 2;
    g.beginPath();
    g.moveTo(20, y);
    g.lineTo(492, y);
    g.stroke();
    if (i % 2 === 0) fit(g, `${6 - i / 2}'0"`, 54, y - 10, 16, 70, '#2b2832', FONT_EN);
  }
  fit(g, 'WHO SENT #3?!', 280, 42, 32, 340, '#c82a2a', FONT_EN);
  return tx(c);
}

function drawReplyCard(
  header: string,
  line1: string,
  line2: string,
  badge: string,
  bg: string,
  accent: string,
  hi: boolean,
) {
  const [c, g] = cv(440, 340);
  g.fillStyle = bg;
  g.fillRect(0, 0, 440, 340);
  // bold comic header strip
  g.fillStyle = accent;
  g.fillRect(0, 0, 440, 74);
  g.strokeStyle = INK;
  g.lineWidth = 12;
  g.strokeRect(6, 6, 428, 328);
  fit(g, header, 220, 39, 28, 380, '#ffffff', hi ? FONT_HI : FONT_EN);
  fit(g, line1, 220, 152, 32, 390, INK, hi ? FONT_HI : FONT_EN);
  fit(g, line2, 220, 206, 30, 390, accent, hi ? FONT_HI : FONT_EN);
  // pill badge
  g.fillStyle = accent;
  g.beginPath();
  g.roundRect(100, 250, 240, 56, 26);
  g.fill();
  g.lineWidth = 5;
  g.stroke();
  fit(g, badge, 220, 279, 24, 210, '#ffffff', hi ? FONT_HI : FONT_EN);
  return tx(c);
}

function drawPhoneUI(hi: boolean, mode: 'group' | 'app') {
  const [c, g] = cv(384, 720);
  const gr = g.createLinearGradient(0, 0, 384, 720);
  if (mode === 'group') {
    gr.addColorStop(0, '#0f3828');
    gr.addColorStop(1, '#1b5a42');
  } else {
    gr.addColorStop(0, '#3e35b8');
    gr.addColorStop(1, '#dd2a7b');
  }
  g.fillStyle = gr;
  g.fillRect(0, 0, 384, 720);
  if (mode === 'group') {
    g.fillStyle = '#0c2b1f';
    g.fillRect(0, 0, 384, 88);
    fit(g, hi ? 'दोस्तों का ग्रुप 😂' : 'BRO SQUAD 😂', 192, 46, 28, 330, '#ffffff', hi ? FONT_HI : FONT_EN);
    // white message bubble containing POV link
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.roundRect(28, 130, 328, 220, 26);
    g.fill();
    fit(g, hi ? 'जो मन में है आज' : "Say what's on", 192, 184, 28, 290, INK, hi ? FONT_HI : FONT_EN);
    fit(g, hi ? 'बोल दो, नाम नहीं आएगा!' : 'your mind! No names!', 192, 232, 24, 290, '#c82850', hi ? FONT_HI : FONT_EN);
    g.fillStyle = '#3b34a8';
    g.beginPath();
    g.roundRect(54, 268, 276, 56, 22);
    g.fill();
    fit(g, 'pov.link/bro-qna', 192, 297, 22, 250, '#ffe46b', FONT_EN);
    // reaction bubbles
    g.fillStyle = '#dcf8c6';
    g.beginPath();
    g.roundRect(40, 410, 304, 76, 22);
    g.fill();
    fit(g, hi ? '3 नए Anonymous जवाब!' : '3 New Anon Replies!', 192, 448, 24, 270, '#0f3828', hi ? FONT_HI : FONT_EN);
    g.fillStyle = '#ffe066';
    g.beginPath();
    g.roundRect(70, 526, 244, 72, 24);
    g.fill();
    fit(g, '❤️   💀   🤣', 192, 564, 34, 220, INK, FONT_EN);
  } else {
    fit(g, 'POV', 192, 118, 92, 320, '#ffffff', FONT_EN);
    fit(g, hi ? 'Anonymous Messages' : 'NO NAMES • REAL TALK', 192, 192, 22, 330, '#ffe46b', FONT_EN);
    const items = hi
      ? ['अपना लिंक बनाओ', 'Instagram पर शेयर', 'WhatsApp पर डालो', 'दिल की बात बाहर!']
      : ['Create Your Link', 'Share on Instagram', 'Drop on WhatsApp', 'Real Thoughts Out!'];
    items.forEach((txt, i) => {
      g.fillStyle = i === 3 ? '#ffe066' : '#ffffff';
      g.beginPath();
      g.roundRect(38, 252 + i * 102, 308, 76, 26);
      g.fill();
      fit(g, txt, 192, 291 + i * 102, 24, 276, i === 3 ? INK : '#3b34a8', hi ? FONT_HI : FONT_EN);
    });
  }
  return tx(c);
}

function drawBadge(title: string, sub: string, bg: string, border: string, tc: string, sc: string, hi = false) {
  const [c, g] = cv(384, 180);
  g.fillStyle = bg;
  g.fillRect(0, 0, 384, 180);
  g.strokeStyle = border;
  g.lineWidth = 12;
  g.strokeRect(8, 8, 368, 164);
  fit(g, title, 192, 68, 38, 340, tc, hi ? FONT_HI : FONT_EN);
  fit(g, sub, 192, 128, 24, 340, sc, hi ? FONT_HI : FONT_EN);
  return tx(c);
}

function drawGlowPool() {
  const [c, g] = cv(128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,220,150,0.65)');
  gr.addColorStop(0.5, 'rgba(255,180,95,0.22)');
  gr.addColorStop(1, 'rgba(255,160,80,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return tx(c);
}

export const usePovThirdMats = (lang: 'hi' | 'en') =>
  useMemo(() => {
    const T = (o: THREE.MeshToonMaterialParameters) => lookToon(o);
    const hi = lang === 'hi';
    return {
      lang,
      skyDusk: new THREE.MeshBasicMaterial({map: drawSky('dusk'), side: THREE.BackSide, fog: false}),
      skyGold: new THREE.MeshBasicMaterial({map: drawSky('golden'), side: THREE.BackSide, fog: false}),
      tileDeck: T({map: drawTileDeck('#6e6274', '#584e60')}),
      tileGold: T({map: drawTileDeck('#8a7468', '#746258')}),
      replyFloor: T({map: drawTileDeck('#292446', '#1e1a36')}),
      neonGrid: T({map: drawNeonGridFloor()}),
      brick: T({map: drawBrick('#824438', '#443836')}),
      wood: T({map: drawWood('#6d452a')}),
      sofa: T({color: '#d4583c'}),
      rug: T({color: '#2e6472'}),
      towerWin: T({map: drawTowerWin()}),
      parapet: T({color: '#52445a'}),
      dark: T({color: INK}),
      steel: T({color: '#5a6274'}),
      pink: new THREE.MeshBasicMaterial({color: new THREE.Color(1.85, 0.35, 0.95)}),
      cyan: new THREE.MeshBasicMaterial({color: new THREE.Color(0.28, 1.8, 2.0)}),
      gold: new THREE.MeshBasicMaterial({color: new THREE.Color(1.9, 1.5, 0.35)}),
      red: new THREE.MeshBasicMaterial({color: new THREE.Color(1.95, 0.25, 0.28)}),
      green: new THREE.MeshBasicMaterial({color: new THREE.Color(0.28, 1.8, 0.65)}),
      lampPool: new THREE.MeshBasicMaterial({map: drawGlowPool(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false}),
      phoneGroup: new THREE.MeshBasicMaterial({map: drawPhoneUI(hi, 'group')}),
      phoneApp: new THREE.MeshBasicMaterial({map: drawPhoneUI(hi, 'app')}),
      heightChart: T({map: drawHeightChart()}),
      card1: new THREE.MeshBasicMaterial({
        map: drawReplyCard(
          hi ? 'दोस्त #1 💬' : 'FRIEND #1 💬',
          hi ? 'भाई तू दिल का' : 'Bro you honestly',
          hi ? 'बहुत अच्छा है! ❤️' : 'have a golden heart! ❤️',
          hi ? 'SWEET ❤️' : 'WHOLESOME ❤️',
          '#fff0f5',
          '#dd2a7b',
          hi,
        ),
      }),
      card2: new THREE.MeshBasicMaterial({
        map: drawReplyCard(
          hi ? 'दोस्त #2 💀' : 'FRIEND #2 💀',
          hi ? 'शक्ल अच्छी है, बस' : 'Nice face bro, just',
          hi ? 'हरकतें सुधार ले! 💀' : 'fix your habits! 💀',
          hi ? 'ROASTED 💀' : 'BRUTAL 💀',
          '#fff8e6',
          '#e0701e',
          hi,
        ),
      }),
      card3: new THREE.MeshBasicMaterial({
        map: drawReplyCard(
          hi ? 'दोस्त #3 🤣🚨' : 'FRIEND #3 🤣🚨',
          hi ? 'तेरी गर्लफ्रेंड को' : 'Tell your girlfriend',
          hi ? 'मेरा हेलो बोलना! 🤣' : 'I said HI! 🤣',
          hi ? 'ये कौन था?!' : 'WHO SENT THIS?!',
          '#ffeaea',
          '#d61f2c',
          hi,
        ),
      }),
      badgeWho: new THREE.MeshBasicMaterial({
        map: drawBadge(hi ? 'तीसरा कौन है?!' : 'WHO WAS #3?!', hi ? 'सच्चा दोस्त या गद्दार? 👀' : 'FIND THE SNITCH 👀', '#2b1018', '#ff4d4d', '#ffe36b', '#ffffff', hi),
      }),
      badgeIG: new THREE.MeshBasicMaterial({
        map: drawBadge('INSTAGRAM', hi ? 'स्टोरी पर लिंक!' : 'SHARE ON STORY', '#5c247a', '#ff5498', '#ffffff', '#ffe36b', hi),
      }),
      badgeWA: new THREE.MeshBasicMaterial({
        map: drawBadge('WHATSAPP', hi ? 'ग्रुप में डालो!' : 'DROP IN GROUP', '#124a2e', '#40f088', '#ffffff', '#d8ffe4', hi),
      }),
      billboard: new THREE.MeshBasicMaterial({
        map: drawBadge('POV APP', hi ? 'दिल की बात आएगी बाहर!' : 'REAL THOUGHTS OUT!', '#3630a8', '#ffe066', '#ffffff', '#ffe46b', hi),
      }),
      warnWeak: new THREE.MeshBasicMaterial({
        map: drawBadge(hi ? 'सावधान! 💓' : 'WARNING! 💓', hi ? 'कमजोर दिल वाले दूर!' : 'WEAK HEARTS BEWARE!', '#3d151b', '#ff5252', '#ffe066', '#ffffff', hi),
      }),
    };
  }, [lang]);

export type PovThirdMats = ReturnType<typeof usePovThirdMats>;

const RooftopCityBackdrop: React.FC<{mats: PovThirdMats; golden?: boolean}> = ({mats, golden = false}) => (
  <group>
    <mesh material={golden ? mats.skyGold : mats.skyDusk}><sphereGeometry args={[72, 24, 16]} /></mesh>
    <mesh position={[0, -0.02, -8]} rotation={[-Math.PI / 2, 0, 0]} material={golden ? mats.tileGold : mats.tileDeck} receiveShadow>
      <planeGeometry args={[120, 120]} />
    </mesh>
    {/* Distant glowing city skyline panorama */}
    {[[-14, 10, -18, 4.5], [-8.2, 13.5, -21, 4.8], [-2.5, 9, -24, 4.4], [3.5, 15, -20, 5.0], [9.5, 11.5, -22, 4.6], [15.5, 14, -19, 5.2]].map(
      ([x, h, z, w], i) => (
        <mesh key={i} position={[x, h / 2, z]} material={mats.towerWin}><boxGeometry args={[w, h, w]} /></mesh>
      ),
    )}
    {/* Rooftop terrace parapet wall & warm string lights */}
    <mesh position={[0, 0.65, -4.6]} material={mats.parapet}><boxGeometry args={[18, 1.3, 0.45]} /></mesh>
    {[-3.8, 3.8].map((x, i) => (
      <mesh key={i} position={[x, 2.2, -4.5]} material={mats.dark}><cylinderGeometry args={[0.07, 0.09, 4.4, 8]} /></mesh>
    ))}
    {[-3.0, -1.8, -0.6, 0.6, 1.8, 3.0].map((x, i) => (
      <mesh key={i} position={[x, 4.15 - Math.cos(x * 0.4) * 0.25, -4.5]} material={mats.gold}>
        <sphereGeometry args={[0.14, 10, 8]} />
      </mesh>
    ))}
  </group>
);

export const PovThirdWorld: React.FC<{mats: PovThirdMats; f: number}> = ({mats, f}) => {
  const s = shotAt(f);
  const lf = s.lf;
  const hi = mats.lang === 'hi';

  // Shot 1: Dusk Rooftop Lounge — Dropping the anonymous link in the group chat
  if (s.name === 'group_drop') {
    const wLink = W('group_drop', hi ? 'लिंक' : 'link');
    const pLink = lf >= wLink ? pop((lf - wLink) / 10) : 0.72;
    return (
      <group>
        <RooftopCityBackdrop mats={mats} />
        <mesh position={[0, 0.02, 0.2]} material={mats.rug}><boxGeometry args={[5.2, 0.04, 3.4]} /></mesh>
        {/* Cozy lounge sofa behind the squad */}
        <mesh position={[0, 0.38, -2.0]} material={mats.sofa}><boxGeometry args={[3.8, 0.76, 1.05]} /></mesh>
        <mesh position={[0, 0.88, -2.42]} material={mats.sofa}><boxGeometry args={[3.8, 0.82, 0.28]} /></mesh>
        <mesh position={[0, 0.28, -0.85]} material={mats.wood}><boxGeometry args={[1.9, 0.56, 0.78]} /></mesh>
        {/* Floating giant group-chat phone */}
        <group position={[1.45, 2.05 + Math.sin(f * 0.1) * 0.06, -0.2]} rotation={[0, -0.22, 0]} scale={0.78 + 0.26 * pLink}>
          <mesh material={mats.dark}><boxGeometry args={[1.42, 2.52, 0.14]} /></mesh>
          <mesh position={[0, 0, 0.08]} material={mats.phoneGroup}><planeGeometry args={[1.3, 2.38]} /></mesh>
        </group>
      </group>
    );
  }

  // Shot 2: 3 Floating Comic Reply Cards (Heart -> Roast -> GF Hello!)
  if (s.name === 'replies') {
    const w1 = W('replies', hi ? 'पहले' : 'heart');
    const w2 = W('replies', hi ? 'दूसरे' : 'two');
    const w3 = W('replies', hi ? 'तीसरे' : 'three');
    const s1 = lf >= w1 - 10 ? pop((lf - (w1 - 10)) / 9) : 0;
    const s2 = lf >= w2 - 6 ? pop((lf - (w2 - 6)) / 9) : 0;
    const s3 = lf >= w3 - 6 ? pop((lf - (w3 - 6)) / 9) : 0;
    return (
      <group>
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.replyFloor} receiveShadow>
          <planeGeometry args={[58, 58]} />
        </mesh>
        <mesh position={[0, 12, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.dark}><planeGeometry args={[58, 58]} /></mesh>
        <mesh position={[0, 6, -26]} material={mats.replyFloor}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[0, 6, 26]} rotation={[0, Math.PI, 0]} material={mats.replyFloor}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[-26, 6, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.replyFloor}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[26, 6, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.replyFloor}><planeGeometry args={[58, 12]} /></mesh>

        {/* Card 1: Sweet Heart */}
        {s1 > 0.01 && (
          <group position={[-2.25, 2.75, -1.55]} rotation={[0, 0.2, 0]} scale={s1}>
            <mesh material={mats.pink}><boxGeometry args={[2.02, 1.56, 0.1]} /></mesh>
            <mesh position={[0, 0, 0.06]} material={mats.card1}><planeGeometry args={[1.92, 1.46]} /></mesh>
          </group>
        )}
        {/* Card 2: Roast */}
        {s2 > 0.01 && (
          <group position={[0.0, 2.95, -1.75]} scale={s2}>
            <mesh material={mats.gold}><boxGeometry args={[2.02, 1.56, 0.1]} /></mesh>
            <mesh position={[0, 0, 0.06]} material={mats.card2}><planeGeometry args={[1.92, 1.46]} /></mesh>
          </group>
        )}
        {/* Card 3: Savage GF Hello! */}
        {s3 > 0.01 && (
          <group position={[2.25, 2.75, -1.55]} rotation={[0, -0.2, 0]} scale={s3 * 1.08}>
            <mesh material={mats.red}><boxGeometry args={[2.08, 1.62, 0.12]} /></mesh>
            <mesh position={[0, 0, 0.07]} material={mats.card3}><planeGeometry args={[1.96, 1.5]} /></mesh>
          </group>
        )}
      </group>
    );
  }

  // Shot 3: Suspect Lineup Room — WHO SENT #3?!
  if (s.name === 'detective') {
    return (
      <group>
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.wood} receiveShadow>
          <planeGeometry args={[58, 58]} />
        </mesh>
        <mesh position={[0, 12, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.dark}><planeGeometry args={[58, 58]} /></mesh>
        <mesh position={[0, 6, -24]} material={mats.brick}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[0, 6, 24]} rotation={[0, Math.PI, 0]} material={mats.brick}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[-24, 6, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.brick}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[24, 6, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.brick}><planeGeometry args={[58, 12]} /></mesh>

        {/* Police lineup measurement height board behind the 3 friends */}
        <mesh position={[0, 2.25, -1.45]} material={mats.heightChart}>
          <boxGeometry args={[5.4, 3.3, 0.14]} />
        </mesh>
        {/* Warm spotlight pools under suspects */}
        {[-1.55, 0.0, 1.55].map((x, i) => (
          <mesh key={i} position={[x, 0.03, 0.3]} rotation={[-Math.PI / 2, 0, 0]} material={mats.lampPool}>
            <planeGeometry args={[2.6, 2.6]} />
          </mesh>
        ))}
        {/* Floating WHO WAS #3 sign */}
        <group position={[0, 4.15, -1.0]}>
          <mesh material={mats.red}><boxGeometry args={[3.1, 1.45, 0.14]} /></mesh>
          <mesh position={[0, 0, 0.08]} material={mats.badgeWho}><planeGeometry args={[2.95, 1.32]} /></mesh>
        </group>
      </group>
    );
  }

  // Shot 4: Electric POV App Studio + Orbiting IG & WhatsApp Badges
  if (s.name === 'app_reveal') {
    const spin = f * 0.025;
    return (
      <group>
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.neonGrid} receiveShadow>
          <planeGeometry args={[58, 58]} />
        </mesh>
        <mesh position={[0, 12, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.dark}><planeGeometry args={[58, 58]} /></mesh>
        <mesh position={[0, 6, -26]} material={mats.replyFloor}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[0, 6, 26]} rotation={[0, Math.PI, 0]} material={mats.replyFloor}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[-26, 6, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.replyFloor}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[26, 6, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.replyFloor}><planeGeometry args={[58, 12]} /></mesh>

        {/* Giant Glowing POV Smartphone */}
        <group position={[0.9, 2.05, -0.45]}>
          <mesh material={mats.cyan}><boxGeometry args={[1.65, 2.95, 0.14]} /></mesh>
          <mesh position={[0, 0, 0.08]} material={mats.phoneApp}><planeGeometry args={[1.52, 2.82]} /></mesh>
        </group>
        {/* Rotating neon energy ring behind phone */}
        <mesh position={[0.9, 2.05, -1.25]} rotation={[0, 0, spin]} material={mats.pink}>
          <torusGeometry args={[2.1, 0.055, 10, 40]} />
        </mesh>
        {/* Instagram & WhatsApp share floating badges */}
        <group position={[-1.95, 2.85 + Math.sin(f * 0.12) * 0.08, -0.9]} rotation={[0, 0.25, 0]}>
          <mesh material={mats.pink}><boxGeometry args={[1.85, 0.9, 0.1]} /></mesh>
          <mesh position={[0, 0, 0.06]} material={mats.badgeIG}><planeGeometry args={[1.75, 0.8]} /></mesh>
        </group>
        <group position={[2.6, 1.55 + Math.cos(f * 0.12) * 0.08, -0.9]} rotation={[0, -0.25, 0]}>
          <mesh material={mats.green}><boxGeometry args={[1.85, 0.9, 0.1]} /></mesh>
          <mesh position={[0, 0, 0.06]} material={mats.badgeWA}><planeGeometry args={[1.75, 0.8]} /></mesh>
        </group>
      </group>
    );
  }

  // Shot 5: Golden-Hour Rooftop Party CTA + Weak-Hearted Friends Warning
  const wWarn = W('cta_rooftop', hi ? 'कमजोर' : 'warn');
  const pWarn = lf >= wWarn ? pop((lf - wWarn) / 9) : 0;
  return (
    <group>
      <RooftopCityBackdrop mats={mats} golden />
      <group position={[0, 3.15, -2.5]}>
        <mesh material={mats.gold}><boxGeometry args={[4.4, 2.05, 0.18]} /></mesh>
        <mesh position={[0, 0, 0.1]} material={mats.billboard}><planeGeometry args={[4.15, 1.85]} /></mesh>
      </group>
      {pWarn > 0.02 && (
        <group position={[-2.15, 2.35, -0.6]} rotation={[0, 0.24, 0.06]} scale={pWarn}>
          <mesh material={mats.red}><boxGeometry args={[1.85, 0.92, 0.1]} /></mesh>
          <mesh position={[0, 0, 0.06]} material={mats.warnWeak}><planeGeometry args={[1.75, 0.82]} /></mesh>
        </group>
      )}
    </group>
  );
};
