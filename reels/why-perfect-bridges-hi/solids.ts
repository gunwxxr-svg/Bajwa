// Canyon & bridge tower collision/occlusion bounds (outdoor world, generous outer cliffs so aerial WS shots stay clear)
type Box = [number, number, number, number, number, number, string];

export const SOLIDS: Box[] = [
  [-95, -52, -18, 28, -95, 75, 'west canyon cliff'],
  [52, 95, -18, 28, -95, 75, 'east canyon cliff'],
  [-95, 95, -18, 28, -98, -72, 'north distant wall'],
  [-95, 95, -18, 28, 56, 78, 'south distant wall'],
  [-13.2, -11.8, -18, 15.2, -4.35, -3.35, 'hero tower west-north'],
  [-13.2, -11.8, -18, 15.2, 3.35, 4.35, 'hero tower west-south'],
  [11.8, 13.2, -18, 15.2, -4.35, -3.35, 'hero tower east-north'],
  [11.8, 13.2, -18, 15.2, 3.35, 4.35, 'hero tower east-south'],
  [-13.2, -11.8, -18, 15.2, -21.35, -20.35, 'rival tower west-north'],
  [-13.2, -11.8, -18, 15.2, -13.65, -12.65, 'rival tower west-south'],
  [11.8, 13.2, -18, 15.2, -21.35, -20.35, 'rival tower east-north'],
  [11.8, 13.2, -18, 15.2, -13.65, -12.65, 'rival tower east-south'],
];

export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[6].includes('cliff') || b[6].includes('tower'));

export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
