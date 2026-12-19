type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [
  [-80, 80, -1.0, 0.0, -80, 80, 'floor'],
  [-80, 80, 29.8, 31.0, -80, 80, 'ceiling'],
  [-80, 80, 0, 30.0, -76, -74, 'north wall'],
  [-80, 80, 0, 30.0, 74, 76, 'south wall'],
  [-76, -74, 0, 30.0, -80, 80, 'west wall'],
  [74, 76, 0, 30.0, -80, 80, 'east wall'],
];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
