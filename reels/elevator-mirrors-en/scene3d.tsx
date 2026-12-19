import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../engine/look/look';
import {pop, shotAt, W} from '../../engine/core/clock';

const INK = '#1e1b24';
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

function drawMarbleFloor(a: string, b: string) {
  const [c, g] = cv(512, 512);
  for (let y = 0; y < 512; y += 128) {
    for (let x = 0; x < 512; x += 128) {
      g.fillStyle = ((x + y) / 128) % 2 === 0 ? a : b;
      g.fillRect(x, y, 128, 128);
      g.strokeStyle = 'rgba(180,150,95,0.22)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x + 12, y + 100);
      g.lineTo(x + 110, y + 24);
      g.stroke();
    }
  }
  const t = tx(c, true);
  t.repeat.set(7, 7);
  return t;
}

function drawLobbyWall(bg: string, wainscot: string) {
  const [c, g] = cv(512, 512);
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 330);
  g.fillStyle = 'rgba(255,255,255,0.06)';
  for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 8, 330);
  g.fillStyle = wainscot;
  g.fillRect(0, 330, 512, 182);
  g.fillStyle = '#c89b3c';
  g.fillRect(0, 326, 512, 10);
  const t = tx(c, true);
  t.repeat.set(6, 1);
  return t;
}

function drawGridFloor() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#0e1f2d';
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#2cd4e6';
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
  t.repeat.set(7, 7);
  return t;
}

function drawSkyGold() {
  const [c, g] = cv(512, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#1f2654');
  gr.addColorStop(0.5, '#7e487a');
  gr.addColorStop(0.84, '#f29248');
  gr.addColorStop(1, '#ffd584');
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 256);
  return tx(c);
}

function drawSign(title: string, sub: string, bg: string, border: string, tc: string, sc: string, hi: boolean) {
  const [c, g] = cv(512, 256);
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = border;
  g.lineWidth = 12;
  g.strokeRect(10, 10, 492, 236);
  fit(g, title, 256, 94, 42, 440, tc, hi ? FONT_HI : FONT_EN);
  fit(g, sub, 256, 174, 24, 440, sc, hi ? FONT_HI : FONT_EN);
  return tx(c);
}

function drawMirrorGlass(tintA: string, tintB: string, badge: string) {
  const [c, g] = cv(256, 512);
  const gr = g.createLinearGradient(0, 0, 256, 512);
  gr.addColorStop(0, tintA);
  gr.addColorStop(0.55, tintB);
  gr.addColorStop(1, tintA);
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 512);
  g.fillStyle = 'rgba(255,255,255,0.45)';
  g.beginPath();
  g.moveTo(28, 0);
  g.lineTo(94, 0);
  g.lineTo(24, 512);
  g.lineTo(-10, 512);
  g.closePath();
  g.fill();
  g.beginPath();
  g.moveTo(132, 0);
  g.lineTo(164, 0);
  g.lineTo(96, 512);
  g.lineTo(64, 512);
  g.closePath();
  g.fill();
  // subtle silhouette reflection inside mirror
  g.fillStyle = 'rgba(26,46,72,0.18)';
  g.beginPath();
  g.arc(128, 224, 34, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.roundRect(92, 268, 72, 145, 22);
  g.fill();
  if (badge) fit(g, badge, 128, 72, 24, 210, '#13324f', FONT_EN);
  return tx(c);
}

function drawBoardScreen(mode: 'cost' | 'mirror', hi: boolean) {
  const [c, g] = cv(512, 300);
  g.fillStyle = mode === 'cost' ? '#1c182a' : '#122c44';
  g.fillRect(0, 0, 512, 300);
  g.strokeStyle = mode === 'cost' ? '#ff5757' : '#53f2ff';
  g.lineWidth = 10;
  g.strokeRect(10, 10, 492, 280);
  if (mode === 'cost') {
    fit(g, hi ? 'मोटर अपग्रेड प्लान' : 'SHAFT & MOTOR UPGRADE', 256, 62, 26, 440, '#ffd470', hi ? FONT_HI : FONT_EN);
    fit(g, hi ? 'खर्च: ₹80+ करोड़ ❌' : 'COST: $10,000,000 ❌', 256, 152, 42, 440, '#ff6868', hi ? FONT_HI : FONT_EN);
    fit(g, hi ? 'बजट से बाहर!' : 'NO BUDGET LEFT!', 256, 232, 24, 440, '#ffffff', hi ? FONT_HI : FONT_EN);
  } else {
    fit(g, hi ? 'इंटर्न का आइडिया 💡' : "INTERN'S IDEA 💡", 256, 62, 26, 440, '#7df9ff', hi ? FONT_HI : FONT_EN);
    fit(g, hi ? 'लॉबी में शीशे लगाओ!' : 'HANG MIRRORS!', 256, 152, 44, 440, '#ffe46b', hi ? FONT_HI : FONT_EN);
    fit(g, hi ? 'खर्च: लगभग शून्य ✨' : 'COST: ALMOST ZERO ✨', 256, 232, 24, 440, '#a6ffb8', hi ? FONT_HI : FONT_EN);
  }
  return tx(c);
}

function drawComparePanel(kind: 'door' | 'mirror', hi: boolean) {
  const [c, g] = cv(320, 460);
  g.fillStyle = kind === 'door' ? '#3a404d' : '#1b3d63';
  g.fillRect(0, 0, 320, 460);
  g.strokeStyle = kind === 'door' ? '#ff6a6a' : '#ffe066';
  g.lineWidth = 10;
  g.strokeRect(10, 10, 300, 440);
  if (kind === 'door') {
    fit(g, hi ? 'लोहे का दरवाज़ा' : 'METAL DOOR', 160, 74, 28, 270, '#cfd6e2', hi ? FONT_HI : FONT_EN);
    g.fillStyle = '#535b6b';
    g.fillRect(46, 126, 106, 210);
    g.fillRect(168, 126, 106, 210);
    fit(g, hi ? '30 सेकंड = सदियाँ ⏳' : '30s = FOREVER ⏳', 160, 396, 24, 270, '#ff8080', hi ? FONT_HI : FONT_EN);
  } else {
    fit(g, hi ? 'लॉबी का शीशा' : 'LOBBY MIRROR', 160, 74, 28, 270, '#8ff7ff', hi ? FONT_HI : FONT_EN);
    const gr = g.createLinearGradient(54, 126, 266, 336);
    gr.addColorStop(0, '#9bf5ff');
    gr.addColorStop(1, '#e8fbff');
    g.fillStyle = gr;
    g.fillRect(54, 126, 212, 210);
    fit(g, hi ? '30 सेकंड = पलक झपकते ✨' : '30s = IN A BLINK ✨', 160, 396, 22, 270, '#ffe46b', hi ? FONT_HI : FONT_EN);
  }
  return tx(c);
}

export const useElevatorWorldMats = (lang: 'hi' | 'en') =>
  useMemo(() => {
    const T = (o: THREE.MeshToonMaterialParameters) => lookToon(o);
    const hi = lang === 'hi';
    return {
      lang,
      marbleFloor: T({map: drawMarbleFloor('#ece4d4', '#cfc3aa')}),
      lobbyWall: T({map: drawLobbyWall('#2c3448', '#5e432b')}),
      boardWall: T({map: drawLobbyWall('#3a251c', '#261710')}),
      boardFloor: T({map: drawMarbleFloor('#6c4930', '#543722')}),
      labGrid: T({map: drawGridFloor()}),
      labWall: T({color: '#112536'}),
      rooftopFloor: T({map: drawMarbleFloor('#86796b', '#726658')}),
      skyGold: new THREE.MeshBasicMaterial({map: drawSkyGold(), side: THREE.BackSide, fog: false}),
      steel: T({color: '#8894a8'}),
      darkSteel: T({color: '#343b48'}),
      gold: T({color: '#e8b648'}),
      wood: T({color: '#6e4226'}),
      cardboard: T({color: '#c9975b'}),
      velvet: T({color: '#9e2638'}),
      mirrorFrame: T({color: '#d9e3f0'}),
      mirrorGlass: new THREE.MeshBasicMaterial({map: drawMirrorGlass('#8ce6ff', '#e7fcff', '')}),
      mirrorVanity: new THREE.MeshBasicMaterial({map: drawMirrorGlass('#9df2ff', '#ffffff', 'MIRROR ✨')}),
      neonRed: new THREE.MeshBasicMaterial({color: new THREE.Color(1.8, 0.25, 0.25)}),
      neonGold: new THREE.MeshBasicMaterial({color: new THREE.Color(1.9, 1.5, 0.4)}),
      neonCyan: new THREE.MeshBasicMaterial({color: new THREE.Color(0.3, 1.75, 1.95)}),
      signSlow: new THREE.MeshBasicMaterial({
        map: drawSign(hi ? 'लिफ्ट बहुत धीमी!' : 'SLOW ELEVATOR!', hi ? 'किरायेदार नाराज़ हैं' : 'TENANTS MOVING OUT!', '#2a1218', '#ff4f4f', '#ff6e6e', '#ffe066', hi),
      }),
      signBox: new THREE.MeshBasicMaterial({
        map: drawSign(hi ? 'सामान पैक!' : 'PACKING UP!', hi ? 'गुस्से में किरायेदार' : 'TOO SLOW!', '#5c3c1e', '#f0b84a', '#ffffff', '#ffe46b', hi),
      }),
      boardCost: new THREE.MeshBasicMaterial({map: drawBoardScreen('cost', hi)}),
      boardMirror: new THREE.MeshBasicMaterial({map: drawBoardScreen('mirror', hi)}),
      signWeek: new THREE.MeshBasicMaterial({
        map: drawSign(hi ? '1 हफ्ता बीता' : 'WEEK 1', hi ? 'कोई शिकायत नहीं!' : '0 COMPLAINTS!', '#1c2b48', '#68dfff', '#ffffff', '#8effc8', hi),
      }),
      signMonth: new THREE.MeshBasicMaterial({
        map: drawSign(hi ? '1 महीने बाद ⭐' : 'MONTH 1 ⭐', hi ? 'लिफ्ट शानदार है! धन्यवाद!' : 'THANK YOU FOR UPGRADING!', '#223824', '#ffe066', '#ffe46b', '#ffffff', hi),
      }),
      psychSpeed: new THREE.MeshBasicMaterial({
        map: drawSign(hi ? 'लिफ्ट स्पीड: +0%' : 'ELEVATOR SPEED: +0%', hi ? 'एक सेकंड तेज़ नहीं!' : 'NOT 1 SECOND FASTER', '#16283e', '#ff6a6a', '#ff8080', '#ffffff', hi),
      }),
      psychMind: new THREE.MeshBasicMaterial({
        map: drawSign(hi ? 'दिमाग़ व्यस्त!' : 'MIND OCCUPIED!', hi ? 'शीशे से ध्यान बँटा ✨' : 'BOREDOM GONE ✨', '#143836', '#46f5c8', '#75ffe0', '#ffe46b', hi),
      }),
      panelDoor: new THREE.MeshBasicMaterial({map: drawComparePanel('door', hi)}),
      panelMirror: new THREE.MeshBasicMaterial({map: drawComparePanel('mirror', hi)}),
      dark: T({color: INK}),
    };
  }, [lang]);

export type ElevatorWorldMats = ReturnType<typeof useElevatorWorldMats>;

const ElevatorDoors: React.FC<{mats: ElevatorWorldMats; x: number; floorLabel?: boolean; pulse?: number}> = ({mats, x, pulse = 0}) => (
  <group position={[x, 0, -3.5]}>
    <mesh position={[0, 1.55, 0]} material={mats.gold}>
      <boxGeometry args={[2.35, 3.1, 0.24]} />
    </mesh>
    <mesh position={[-0.48, 1.45, 0.08]} material={mats.steel}>
      <boxGeometry args={[0.92, 2.8, 0.12]} />
    </mesh>
    <mesh position={[0.48, 1.45, 0.08]} material={mats.steel}>
      <boxGeometry args={[0.92, 2.8, 0.12]} />
    </mesh>
    <mesh position={[0, 1.45, 0.15]} material={mats.dark}>
      <boxGeometry args={[0.04, 2.8, 0.02]} />
    </mesh>
    <mesh position={[0, 3.35, 0.1]} material={mats.darkSteel}>
      <boxGeometry args={[0.95, 0.36, 0.16]} />
    </mesh>
    <mesh position={[-0.2 + 0.4 * Math.sin(pulse) * 0.5, 3.35, 0.19]} material={mats.neonRed}>
      <boxGeometry args={[0.16, 0.16, 0.04]} />
    </mesh>
  </group>
);

export const ElevatorMultiWorld: React.FC<{mats: ElevatorWorldMats; f: number}> = ({mats, f}) => {
  const s = shotAt(f);
  const lf = s.lf;
  const hi = mats.lang === 'hi';

  // Scene 1: Skyscraper Elevator Lobby (Frustrated Tenants & Moving Boxes)
  if (s.name === 'lobby_wait') {
    const pulse = f * 0.08;
    const wSlow = W('lobby_wait', hi ? 'धीमी' : 'slow');
    const pSlow = lf >= wSlow ? pop((lf - wSlow) / 10) : 0;
    return (
      <group>
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.marbleFloor} receiveShadow>
          <planeGeometry args={[58, 58]} />
        </mesh>
        <mesh position={[0, 11.7, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.lobbyWall}>
          <planeGeometry args={[58, 58]} />
        </mesh>
        <mesh position={[0, 5.8, -27]} material={mats.lobbyWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[0, 5.8, 27]} rotation={[0, Math.PI, 0]} material={mats.lobbyWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[-27, 5.8, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.lobbyWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[27, 5.8, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.lobbyWall}><planeGeometry args={[58, 12]} /></mesh>

        <ElevatorDoors mats={mats} x={-1.6} pulse={pulse} />
        <ElevatorDoors mats={mats} x={1.6} pulse={pulse + 1.2} />

        {/* Hanging neon alert sign */}
        <group position={[0, 4.25, -2.9]} scale={0.9 + 0.12 * pSlow}>
          <mesh material={mats.darkSteel}><boxGeometry args={[3.4, 1.35, 0.14]} /></mesh>
          <mesh position={[0, 0, 0.08]} material={mats.signSlow}><planeGeometry args={[3.2, 1.2]} /></mesh>
        </group>

        {/* Moving cardboard boxes stacked on left */}
        <group position={[-2.45, 0, 0.45]}>
          <mesh position={[0, 0.42, 0]} material={mats.cardboard}><boxGeometry args={[0.85, 0.84, 0.85]} /></mesh>
          <mesh position={[0.12, 1.15, -0.05]} rotation={[0, 0.18, 0]} material={mats.cardboard}><boxGeometry args={[0.68, 0.62, 0.68]} /></mesh>
          <mesh position={[0, 0.45, 0.44]} material={mats.signBox}><planeGeometry args={[0.72, 0.42]} /></mesh>
        </group>

        {/* Velvet stanchion line */}
        {[-3.4, 3.4].map((x, idx) => (
          <group key={idx} position={[x, 0, -2.2]}>
            <mesh position={[0, 0.52, 0]} material={mats.gold}><cylinderGeometry args={[0.06, 0.14, 1.04, 12]} /></mesh>
            <mesh position={[0, 0.9, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.velvet}><cylinderGeometry args={[0.03, 0.03, 1.2, 8]} /></mesh>
          </group>
        ))}
      </group>
    );
  }

  // Scene 2: Executive Boardroom (Expensive quote -> Intern mirror idea -> Laugh)
  if (s.name === 'boardroom') {
    const wMirror = W('boardroom', hi ? 'शीशे' : 'mirrors');
    const showIdea = lf >= wMirror;
    const pIdea = showIdea ? pop((lf - wMirror) / 10) : 0;
    return (
      <group>
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.boardFloor} receiveShadow>
          <planeGeometry args={[58, 58]} />
        </mesh>
        <mesh position={[0, 11.7, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.boardWall}><planeGeometry args={[58, 58]} /></mesh>
        <mesh position={[0, 5.8, -27]} material={mats.boardWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[0, 5.8, 27]} rotation={[0, Math.PI, 0]} material={mats.boardWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[-27, 5.8, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.boardWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[27, 5.8, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.boardWall}><planeGeometry args={[58, 12]} /></mesh>

        {/* Big executive presentation screen */}
        <group position={[0, 2.75, -3.4]} scale={0.95 + 0.1 * pIdea}>
          <mesh material={mats.darkSteel}><boxGeometry args={[4.4, 2.45, 0.18]} /></mesh>
          <mesh position={[0, 0, 0.1]} material={showIdea ? mats.boardMirror : mats.boardCost}>
            <planeGeometry args={[4.1, 2.2]} />
          </mesh>
        </group>

        {/* Sleek mahogany executive podium/desk behind the speakers */}
        <mesh position={[0, 0.45, -1.75]} material={mats.wood}>
          <boxGeometry args={[4.8, 0.9, 0.85]} />
        </mesh>
        <mesh position={[0, 0.92, -1.75]} material={mats.gold}>
          <boxGeometry args={[4.9, 0.05, 0.9]} />
        </mesh>

        {/* Warm pendant ceiling globes */}
        {[-1.6, 0, 1.6].map((x, idx) => (
          <group key={idx} position={[x, 4.8, -0.8]}>
            <mesh position={[0, 1.2, 0]} material={mats.dark}><cylinderGeometry args={[0.02, 0.02, 2.4, 6]} /></mesh>
            <mesh material={mats.neonGold}><sphereGeometry args={[0.2, 12, 12]} /></mesh>
          </group>
        ))}
      </group>
    );
  }

  // Scene 3: Transformed Mirror Lobby (1 Week -> 1 Month Thank You)
  if (s.name === 'mirrors_install') {
    const wMonth = W('mirrors_install', hi ? 'महीने' : 'month');
    const isMonth = lf >= wMonth;
    const pMonth = isMonth ? pop((lf - wMonth) / 10) : 0;
    const shimmer = 0.08 * Math.sin(f * 0.16);
    return (
      <group>
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.marbleFloor} receiveShadow>
          <planeGeometry args={[58, 58]} />
        </mesh>
        <mesh position={[0, 11.7, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.lobbyWall}><planeGeometry args={[58, 58]} /></mesh>
        <mesh position={[0, 5.8, -27]} material={mats.lobbyWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[0, 5.8, 27]} rotation={[0, Math.PI, 0]} material={mats.lobbyWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[-27, 5.8, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.lobbyWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[27, 5.8, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.lobbyWall}><planeGeometry args={[58, 12]} /></mesh>

        <ElevatorDoors mats={mats} x={0} pulse={f * 0.15} />

        {/* Giant reflective silver-framed mirrors flanking the elevator */}
        {[-2.35, 2.35].map((x, idx) => (
          <group key={idx} position={[x, 1.75, -2.95]}>
            <mesh material={mats.mirrorFrame}><boxGeometry args={[1.65, 3.15, 0.18]} /></mesh>
            <mesh position={[0, 0, 0.1]} material={mats.mirrorGlass}><planeGeometry args={[1.42, 2.9]} /></mesh>
            <mesh position={[0, 1.62 + shimmer * 0.2, 0.11]} material={mats.neonCyan}><boxGeometry args={[1.6, 0.06, 0.04]} /></mesh>
          </group>
        ))}

        {/* Overhead Week 1 -> Month 1 Flip Sign */}
        <group position={[0, 4.15, -2.6]} scale={0.95 + 0.12 * pMonth}>
          <mesh material={mats.darkSteel}><boxGeometry args={[3.5, 1.35, 0.16]} /></mesh>
          <mesh position={[0, 0, 0.09]} material={isMonth ? mats.signMonth : mats.signWeek}>
            <planeGeometry args={[3.3, 1.2]} />
          </mesh>
        </group>
      </group>
    );
  }

  // Scene 4: Mind & Perception Studio (Why people stopped hating the wait)
  if (s.name === 'psychology') {
    const ringSpin = f * 0.015;
    return (
      <group>
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.labGrid} receiveShadow>
          <planeGeometry args={[58, 58]} />
        </mesh>
        <mesh position={[0, 11.7, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.labWall}><planeGeometry args={[58, 58]} /></mesh>
        <mesh position={[0, 5.8, -27]} material={mats.labWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[0, 5.8, 27]} rotation={[0, Math.PI, 0]} material={mats.labWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[-27, 5.8, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.labWall}><planeGeometry args={[58, 12]} /></mesh>
        <mesh position={[27, 5.8, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.labWall}><planeGeometry args={[58, 12]} /></mesh>

        {/* Giant backlit central mirror */}
        <group position={[0, 1.8, -2.35]}>
          <mesh material={mats.neonCyan}><boxGeometry args={[2.1, 3.3, 0.12]} /></mesh>
          <mesh position={[0, 0, 0.07]} material={mats.mirrorFrame}><boxGeometry args={[1.9, 3.1, 0.1]} /></mesh>
          <mesh position={[0, 0, 0.13]} material={mats.mirrorVanity}><planeGeometry args={[1.66, 2.86]} /></mesh>
        </group>

        {/* Dual perception telemetry cards */}
        <group position={[-2.6, 2.45, -2.8]} rotation={[0, 0.28, 0]}>
          <mesh material={mats.darkSteel}><boxGeometry args={[2.45, 1.3, 0.1]} /></mesh>
          <mesh position={[0, 0, 0.06]} material={mats.psychSpeed}><planeGeometry args={[2.3, 1.15]} /></mesh>
        </group>
        <group position={[2.6, 2.45, -2.8]} rotation={[0, -0.28, 0]}>
          <mesh material={mats.darkSteel}><boxGeometry args={[2.45, 1.3, 0.1]} /></mesh>
          <mesh position={[0, 0, 0.06]} material={mats.psychMind}><planeGeometry args={[2.3, 1.15]} /></mesh>
        </group>

        {/* Rotating perception ring behind mirror */}
        <mesh position={[0, 2.2, -3.5]} rotation={[0, 0, ringSpin]} material={mats.neonCyan}>
          <torusGeometry args={[2.6, 0.04, 8, 48]} />
        </mesh>
      </group>
    );
  }

  // Scene 5: Golden-Hour Comparison Split Finale (30s Metal Door vs 30s Mirror)
  const wBlink = W('finale', hi ? 'पलक' : 'blink');
  const pBlink = lf >= wBlink ? pop((lf - wBlink) / 10) : 0;
  return (
    <group>
      <mesh material={mats.skyGold}><sphereGeometry args={[34, 24, 16]} /></mesh>
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.rooftopFloor} receiveShadow>
        <planeGeometry args={[58, 58]} />
      </mesh>

      {/* Left: Dull Metal Door 30s = Forever */}
      <group position={[-1.7, 2.15, -2.5]} rotation={[0, 0.14, 0]}>
        <mesh material={mats.darkSteel}><boxGeometry args={[2.15, 3.1, 0.2]} /></mesh>
        <mesh position={[0, 0, 0.11]} material={mats.panelDoor}><planeGeometry args={[1.95, 2.9]} /></mesh>
      </group>

      {/* Right: Shimmering Mirror 30s = In a blink */}
      <group position={[1.7, 2.15, -2.5]} rotation={[0, -0.14, 0]} scale={1 + 0.08 * pBlink}>
        <mesh material={mats.neonGold}><boxGeometry args={[2.22, 3.18, 0.18]} /></mesh>
        <mesh position={[0, 0, 0.1]} material={mats.panelMirror}><planeGeometry args={[1.98, 2.92]} /></mesh>
      </group>
    </group>
  );
};
