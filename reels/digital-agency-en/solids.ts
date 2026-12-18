type Box = [number, number, number, number, number, number, string];

export const SOLIDS: Box[] = [
  [-32, 32, -0.5, 0.0, -18, 48, 'floor'],
  [-32, 32, 8.8, 9.4, -18, 48, 'ceiling'],
  [-32, 32, 0, 9.4, -4.6, -4.1, 'north wall'],
  [-32, 32, 0, 9.4, 48.0, 48.5, 'south wall'],
  [-14.5, -14.0, 0, 9.4, -4.6, 48, 'west wall'],
  [14.0, 14.5, 0, 9.4, -4.6, 48, 'east wall'],
  [-1.55, 1.55, 0, 0.78, -2.55, -1.75, 'agency desk'],
  [-4.4, -3.5, 0, 2.2, -4.0, -3.3, 'left dev rack'],
  [3.5, 4.4, 0, 1.8, -4.0, -3.3, 'right plant cabinet'],
];

export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[3] > 0.1 && b[2] < 2.5);

export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
