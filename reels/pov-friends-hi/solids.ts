type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [
  // Outer sealed studio room (prevents any white void or CAMIN even during whip pans)
  [-30, 30, -1.0, 0.0, -30, 30, 'floor'],
  [-30, 30, 14.0, 15.0, -30, 30, 'ceiling'],
  [-30, 30, 0.0, 14.5, -29.0, -28.0, 'north wall'],
  [-30, 30, 0.0, 14.5, 28.0, 29.0, 'south wall'],
  [-29.0, -28.0, 0.0, 14.5, -30, 30, 'west wall'],
  [28.0, 29.0, 0.0, 14.5, -30, 30, 'east wall'],
  // Stage backdrop wall & side wing walls (cameras stay safely at z > +0.5 looking -z)
  [-28.0, 28.0, 0.0, 14.0, -4.6, -4.2, 'stage backdrop wall'],
  [-7.2, -6.6, 0.0, 14.0, -4.6, 18.0, 'stage west wing'],
  [6.6, 7.2, 0.0, 14.0, -4.6, 18.0, 'stage east wing'],
];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
