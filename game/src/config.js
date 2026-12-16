// Twin Windows: layout numbers, scoring and the house palette in one place.
// The logical stage is 1280x800; the renderer scales it to the window, so
// hit-testing and painting never depend on the real screen size.

export const STAGE = { width: 1280, height: 800 };

// Each picture is painted in its own 600x600 coordinate space, then blitted
// into one of these two frames. Left and right frames are the same size, so a
// point in scene space lands on the same relative spot in both pictures.
export const PANELS = [
  { x: 18, y: 118, w: 606, h: 606 },
  { x: 656, y: 118, w: 606, h: 606 },
];
export const SCENE_SIZE = 600;

export const SCORE = {
  find: 1000,          // base points for one difference
  streakStep: 150,     // extra per link in the current streak
  wrong: -200,         // a click that hits nothing
  hint: -300,          // asking for a hint ring
  parBonusPerSecond: 25,
};

export const HINTS_PER_SCENE = 3;
export const COMBO_SECONDS = 12;   // finds inside this window keep the streak alive
export const FLIP_SECONDS = 4.5;   // a full flip-compare meter lasts this long
export const FLIP_REFILL = 0.38;   // fraction of the meter one find puts back
export const BEST_KEY = 'twin-windows.bests.v1';

export const INK = {
  backdrop: '#10182b',
  backdropDeep: '#0a0f1e',
  panelEdge: '#f4e9d4',
  cream: '#f7efdd',
  muted: '#a9b4cc',
  faint: '#6d7a99',
  coral: '#ff6b57',
  coralDeep: '#d94f3d',
  gold: '#ffc857',
  mint: '#5ee0b8',
  card: '#1a2440',
  cardEdge: '#33436e',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
export const DISPLAY_FONT = 'Georgia, "Times New Roman", serif';
