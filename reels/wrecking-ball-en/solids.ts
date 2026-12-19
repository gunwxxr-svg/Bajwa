type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [
  [-32, 32, -1.0, 0.0, -32, 32, 'floor'],
  [-32, 32, 14.8, 15.8, -32, 32, 'ceiling'],
  [-32, 32, 0, 15.0, -30, -28, 'north wall'],
  [-32, 32, 0, 15.0, 28, 30, 'south wall'],
  [-30, -28, 0, 15.0, -32, 32, 'west wall'],
  [28, 30, 0, 15.0, -32, 32, 'east wall'],
];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
