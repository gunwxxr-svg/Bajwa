type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [
  // Sealed arena studio shell (prevents any white void or CAMIN even on fast pull-backs / whips)
  [-38, 38, -1.0, 0.0, -38, 38, 'floor'],
  [-38, 38, 17.8, 18.8, -38, 38, 'ceiling'],
  [-38, 38, 0.0, 18.5, -36.0, -35.0, 'north wall'],
  [-38, 38, 0.0, 18.5, 35.0, 36.0, 'south wall'],
  [-36.0, -35.0, 0.0, 18.5, -38, 38, 'west wall'],
  [35.0, 36.0, 0.0, 18.5, -38, 38, 'east wall'],
  // Courtyard backdrop & wide wing walls (well outside camera framing)
  [-34.0, 34.0, 0.0, 16.0, -5.8, -5.4, 'arena backdrop wall'],
  [-10.5, -9.9, 0.0, 16.0, -5.8, 22.0, 'arena west wing'],
  [9.9, 10.5, 0.0, 16.0, -5.8, 22.0, 'arena east wing'],
];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
