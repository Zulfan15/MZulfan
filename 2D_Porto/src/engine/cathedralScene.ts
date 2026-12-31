import { TILE_SIZE } from './sprites';
import { drawPixelText } from './devScene';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';
import type { Dir } from './types';
import { getAbyssalSeals, type DarkInteriorProp } from './darkInteriorShared';

export const CATHEDRAL_COLS = 27;
export const CATHEDRAL_ROWS = 25;
export const CATHEDRAL_FRAME_BG = '#06030f';
export const CATHEDRAL_SPAWN: { x: number; y: number; dir: Dir } = { x: 13, y: 22, dir: 'up' };
export const CATHEDRAL_EXIT_TILE = { x: 13, y: 24 };

export interface CathedralLabelSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  lift?: number;
  anchorBelow?: boolean;
  belowOffset?: number;
  proximity?: boolean;
}

export const CATHEDRAL_LABELS: Record<string, CathedralLabelSpec> = {
  'pipe-organ': { x: 11, y: 2, w: 5, h: 2, lift: 0.35, proximity: true },
  lunala: { x: 13, y: 4, w: 1, h: 1, anchorBelow: true, belowOffset: 0.2, proximity: true },
  'war-stories-grimoire': { x: 3, y: 8, w: 2, h: 2, lift: 0.55, proximity: true },
  'confession-shrine': { x: 22, y: 8, w: 2, h: 2, lift: 0.55, proximity: true },
  necrozma: { x: 5, y: 11, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  gardevoir: { x: 21, y: 11, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  'stained-rose': { x: 13, y: 11, w: 1, h: 1, lift: 0.95, proximity: true },
  'west-pews': { x: 8, y: 18, w: 3, h: 1, lift: 0.45, proximity: true },
  'east-pews': { x: 22, y: 13, w: 2, h: 2, lift: 1.05, proximity: true },
};

export const CATHEDRAL_PROPS: DarkInteriorProp[] = [
  {
    id: 'lunala',
    kind: 'npc',
    x: 13,
    y: 4,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'lunala' },
    label: '🌙 Lunala',
    style: 'lunala',
    labelLift: 0,
    hint: 'Commune with Choir Matriarch Lunala 🌙',
  },
  {
    id: 'pipe-organ',
    kind: 'prop',
    x: 11,
    y: 2,
    w: 5,
    h: 2,
    target: { type: 'event', name: 'pipe-organ' },
    label: '🎹 Echo Organ',
    style: 'pipe-organ',
    labelLift: 6,
    hint: 'Play Echo Organ Harmonic Puzzle 🎶',
  },
  {
    id: 'war-stories-grimoire',
    kind: 'prop',
    x: 3,
    y: 8,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'war-stories-grimoire' },
    label: '📖 Grimoire',
    style: 'grimoire',
    labelLift: 9,
    hint: 'Read Obsidian Grimoire War Stories 📜',
  },
  {
    id: 'confession-shrine',
    kind: 'prop',
    x: 22,
    y: 8,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'confession-shrine' },
    label: '🕯️ Spirit Shrine',
    style: 'shrine',
    labelLift: 9,
    hint: 'Cleanse Spirit & Cast Speed Buff ✨',
  },
  {
    id: 'necrozma',
    kind: 'npc',
    x: 5,
    y: 11,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'necrozma' },
    label: '💠 Necrozma',
    style: 'necrozma',
    labelLift: 0,
    hint: 'Challenge Prism Necrozma 🎶',
  },
  {
    id: 'gardevoir',
    kind: 'npc',
    x: 21,
    y: 11,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'gardevoir' },
    label: '✨ Gardevoir',
    style: 'gardevoir',
    labelLift: 0,
    hint: 'Listen to Cantor Gardevoir 📖',
  },
  {
    id: 'stained-rose',
    kind: 'prop',
    x: 13,
    y: 11,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'stained-rose' },
    label: '🔮 Rose Altar',
    style: 'stained-rose',
    labelLift: 15,
    hint: 'Inspect Harmonic Rose Resonance Orb 🟣',
  },
  {
    id: 'west-pews',
    kind: 'prop',
    x: 8,
    y: 18,
    w: 3,
    h: 1,
    target: {
      type: 'note',
      text: 'Carved dark-oak cathedral pews inlaid with amethyst hymnals tuned to 432 Hz.',
    },
    label: '🪑 Choir Pews',
    style: 'pews',
    labelLift: 7,
  },
  {
    id: 'east-pews',
    kind: 'prop',
    x: 22,
    y: 13,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'east-pews' },
    label: '🔔 Bell Chimes',
    style: 'chimes',
    labelLift: 17,
    hint: 'Inspect Hanging Gothic Bell Chimes 🔔',
  },
  {
    id: 'exit',
    kind: 'exit',
    x: CATHEDRAL_EXIT_TILE.x,
    y: CATHEDRAL_EXIT_TILE.y,
    w: 1,
    h: 1,
    target: { type: 'place', id: 'dark-castle' },
    label: 'Exit',
    style: 'exit',
    hideLabel: true,
  },
];

/** Cruciform silhouette: Choir Apse (N), wide Transept (mid), long Nave & Narthex (S). */
export function isInsideCathedralShell(x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= CATHEDRAL_COLS || y >= CATHEDRAL_ROWS) return false;
  // North Choir Apse (y = 0..5)
  if (y <= 5) {
    if (x < 7 || x > 19) return false;
    if ((x === 7 || x === 19) && y <= 1) return false;
    if ((x === 8 || x === 18) && y === 0) return false;
    return true;
  }
  // Central Transept & Grand Crossing (y = 6..15)
  if (y >= 6 && y <= 15) {
    if ((y === 6 || y === 15) && (x === 0 || x === 26)) return false;
    return true;
  }
  // Grand Gothic Nave (y = 16..22)
  if (y >= 16 && y <= 22) {
    return x >= 5 && x <= 21;
  }
  // South Entry Narthex (y = 23..24)
  return x >= 10 && x <= 16;
}

function isWalkableFloorBase(x: number, y: number): boolean {
  // Elevated Choir Apse floor (y = 4..5, x = 9..17)
  if (y >= 4 && y <= 5 && x >= 9 && x <= 17) return true;
  // Choir wide stone steps (y = 6, x = 11..15)
  if (y === 6 && x >= 11 && x <= 15) return true;
  // Crossing apron below Choir steps (y = 7, x = 9..17)
  if (y === 7 && x >= 9 && x <= 17) return true;
  // Full Transept & Crossing floor (y = 8..14, x = 2..24)
  if (y >= 8 && y <= 14 && x >= 2 && x <= 24) return true;
  // Grand Gothic Nave floor (y = 15..21, x = 7..19)
  if (y >= 15 && y <= 21 && x >= 7 && x <= 19) return true;
  // South Entry Narthex (y = 22..23, x = 11..15)
  if (y >= 22 && y <= 23 && x >= 11 && x <= 15) return true;
  // Exit doorway
  if (x === CATHEDRAL_EXIT_TILE.x && y === CATHEDRAL_EXIT_TILE.y) return true;
  return false;
}

const SPECTRAL_LANTERNS: ReadonlyArray<[number, number]> = [
  [8, 8],
  [18, 8],
  [8, 14],
  [18, 14],
];

const NAVE_SCONCES: ReadonlyArray<{ x: number; y: number; side: 'left' | 'right' }> = [
  { x: 11 * TILE_SIZE + 2, y: 22 * TILE_SIZE + 6, side: 'left' },
  { x: 16 * TILE_SIZE - 2, y: 22 * TILE_SIZE + 6, side: 'right' },
];

const PEW_ROWS: ReadonlyArray<{ x: number; y: number; w: number }> = [
  { x: 8, y: 16, w: 3 },
  { x: 8, y: 18, w: 3 },
  { x: 8, y: 20, w: 3 },
  { x: 16, y: 16, w: 3 },
  { x: 16, y: 18, w: 3 },
  { x: 16, y: 20, w: 3 },
];

export function createCathedralCollision(): Uint8Array {
  const coll = new Uint8Array(CATHEDRAL_COLS * CATHEDRAL_ROWS);
  coll.fill(1);
  const open = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < CATHEDRAL_COLS && y < CATHEDRAL_ROWS) {
      coll[y * CATHEDRAL_COLS + x] = 0;
    }
  };
  const block = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < CATHEDRAL_COLS && y < CATHEDRAL_ROWS) {
      coll[y * CATHEDRAL_COLS + x] = 1;
    }
  };

  for (let y = 0; y < CATHEDRAL_ROWS; y++) {
    for (let x = 0; x < CATHEDRAL_COLS; x++) {
      if (isWalkableFloorBase(x, y)) open(x, y);
    }
  }

  // Sentinels & Central Rose Altar
  block(13, 4);  // Lunala
  block(5, 11);  // Necrozma
  block(21, 11); // Gardevoir
  block(13, 11); // Rose Altar

  // NW Grimoire Lectern (3..4, 8..9) & NE Spirit Shrine (22..23, 8..9)
  for (let y = 8; y <= 9; y++) {
    for (let x = 3; x <= 4; x++) block(x, y);
    for (let x = 22; x <= 23; x++) block(x, y);
  }

  // SE Hanging Bell Chimes (22..23, 13..14)
  for (let y = 13; y <= 14; y++) {
    for (let x = 22; x <= 23; x++) block(x, y);
  }

  // Tall SW Gothic Scriptorium Bookcase & Prism Reliquary (3..4, 13..14) mirroring Bell Chimes
  for (let y = 13; y <= 14; y++) {
    for (let x = 3; x <= 4; x++) block(x, y);
  }

  // 4 Tall Gothic Spectral Lanterns framing the Rose Crossing
  for (const [lx, ly] of SPECTRAL_LANTERNS) block(lx, ly);

  // Symmetrical Carved Dark-Oak Cathedral Pews (3 rows each side of the Nave)
  for (const pew of PEW_ROWS) {
    for (let dx = 0; dx < pew.w; dx++) block(pew.x + dx, pew.y);
  }

  return coll;
}

export const CATHEDRAL_COLLISION = createCathedralCollision();

interface CathedralEchoWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  text: string;
  alpha: number;
}

const activeCathedralWaves: CathedralEchoWave[] = [];
let organStage = 0;
let echoResonanceTimer = 0;
let lastCathedralZone = '';

export function setCathedralOrganStage(stage: number) {
  organStage = Math.max(0, Math.min(3, Math.floor(stage)));
  echoResonanceTimer = 90;
}

export function triggerCathedralEchoWave(
  text = 'ECHO HARMONY! 🎶',
  color = '#c084fc'
) {
  echoResonanceTimer = 110;
  activeCathedralWaves.push({
    x: 13.5 * TILE_SIZE,
    y: 11.5 * TILE_SIZE,
    radius: 6,
    maxRadius: 96,
    color,
    text,
    alpha: 1,
  });
}

function getEffectiveCathedralZone(tx: number, ty: number): string {
  if (ty >= 22) return 'Entry Narthex';
  if (ty >= 15) return 'Grand Nave';
  if (ty <= 6) return 'Choir Apse';
  if (tx <= 7) return 'West Scriptorium';
  if (tx >= 19) return 'East Sanctuary';
  return 'Rose Crossing';
}

// Sacred Midnight Indigo, Amethyst Violet, Lunar Silver & Antique Gold Palette (ZERO red/orange fire)
const P = {
  voidBg: '#06030f',
  outline: '#090414',
  wallDark: '#120a24',
  wallMid: '#1f133b',
  wallLight: '#33205c',
  wallTrim: '#4c3282',
  floorA: '#140d26',
  floorB: '#1a1130',
  apseA: '#1d1236',
  apseB: '#261846',
  silverDark: '#475569',
  silverMid: '#94a3b8',
  silverHi: '#e2e8f0',
  violetDeep: '#2e1065',
  violetMid: '#581c87',
  violetBright: '#a855f7',
  violetHi: '#d8b4fe',
  magenta: '#d946ef',
  spiritBlue: '#38bdf8',
  spiritCyan: '#bae6fd',
  goldDark: '#78350f',
  goldMid: '#b45309',
  gold: '#d97706',
  goldBright: '#f59e0b',
  goldHi: '#fef08a',
  oakDark: '#1a0e29',
  oakMid: '#2d1942',
  oakLight: '#462963',
  velvetDark: '#260845',
  velvetMid: '#3b0f6b',
  velvetHi: '#5b21b6',
} as const;

let cachedCathedralBg: HTMLCanvasElement | null = null;

function drawGothicBrickTile(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.fillStyle = P.wallDark;
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = P.wallMid;
  ctx.fillRect(px + 1, py + 1, 6, 6);
  ctx.fillRect(px + 9, py + 1, 6, 6);
  ctx.fillRect(px + 5, py + 9, 10, 6);
  ctx.fillRect(px + 1, py + 9, 3, 6);
  ctx.fillStyle = P.wallLight;
  ctx.fillRect(px + 1, py + 1, 6, 1);
  ctx.fillRect(px + 9, py + 1, 6, 1);
  ctx.fillRect(px + 5, py + 9, 10, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.fillRect(px, py + TILE_SIZE - 1, TILE_SIZE, 1);
  ctx.fillRect(px + TILE_SIZE - 1, py, 1, TILE_SIZE);
}

function drawLancetWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  orientation: 'north' | 'side'
) {
  const cx = x + w / 2;
  ctx.fillStyle = P.outline;
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = P.wallTrim;
  ctx.fillRect(x, y, w, h);

  // Pointed gothic inner glass recess
  const ix = x + 2;
  const iy = y + 3;
  const iw = w - 4;
  const ih = h - 5;
  ctx.fillStyle = '#090418';
  ctx.fillRect(ix, iy, iw, ih);

  const g = ctx.createLinearGradient(0, iy, 0, iy + ih);
  g.addColorStop(0, '#c084fc');
  g.addColorStop(0.38, '#6b21a8');
  g.addColorStop(0.75, '#3b0764');
  g.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = g;
  ctx.fillRect(ix + 1, iy + 2, iw - 2, ih - 2);

  // Moon-silver lead tracery & jewel accents
  ctx.fillStyle = P.silverHi;
  ctx.fillRect(Math.round(cx - 1), iy + 1, 1, ih - 1);
  if (orientation === 'north') {
    for (let my = iy + 9; my < iy + ih - 4; my += 10) {
      ctx.fillStyle = '#090418';
      ctx.fillRect(ix, my, iw, 2);
      ctx.fillStyle = P.silverMid;
      ctx.fillRect(ix + 1, my, iw - 2, 1);
    }
    ctx.fillStyle = '#f0abfc';
    ctx.fillRect(Math.round(cx - 3), iy + 4, 2, 3);
    ctx.fillRect(Math.round(cx + 1), iy + 4, 2, 3);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(Math.round(cx - 3), iy + 13, 2, 4);
    ctx.fillRect(Math.round(cx + 1), iy + 13, 2, 4);
    ctx.fillStyle = P.goldHi;
    ctx.fillRect(Math.round(cx - 1), y + 1, 2, 2);
  } else {
    for (let my = iy + 12; my < iy + ih - 6; my += 14) {
      ctx.fillStyle = '#090418';
      ctx.fillRect(ix, my, iw, 2);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(ix + 1, my, iw - 2, 1);
    }
    ctx.fillStyle = 'rgba(216,180,254,0.4)';
    ctx.fillRect(ix + 2, iy + 3, 2, ih - 6);
  }
}

function drawPilaster(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = P.outline;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = P.wallLight;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = P.silverMid;
  ctx.fillRect(x + 2, y + 2, 1, h - 4);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(x - 1, y, w + 2, 3);
  ctx.fillRect(x - 1, y + h - 3, w + 2, 3);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(x - 1, y, w + 2, 1);
}

/** Monumental 7-tile arched cathedral pipe organ (x=10..16, y=0..3, 112 px wide). */
function drawMonumentalPipeOrgan(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 7 * TILE_SIZE; // 112 px
  const cx = x + w / 2;

  // Grounded shadow beneath organ choir casing
  ctx.fillStyle = 'rgba(0,0,0,0.58)';
  ctx.fillRect(x + 2, y + 54, w - 4, 8);

  // Carved gothic organ oak & obsidian casework
  ctx.fillStyle = P.outline;
  ctx.fillRect(x + 4, y + 8, w - 8, 48);
  ctx.fillStyle = '#1b0f33';
  ctx.fillRect(x + 6, y + 10, w - 12, 44);
  ctx.fillStyle = '#2b184f';
  ctx.fillRect(x + 6, y + 10, w - 12, 6);

  // Arched gothic side towers
  for (const tx of [x + 4, x + w - 20]) {
    ctx.fillStyle = P.outline;
    ctx.fillRect(tx, y + 2, 16, 52);
    ctx.fillStyle = '#251445';
    ctx.fillRect(tx + 2, y + 4, 12, 48);
    ctx.fillStyle = P.goldDark;
    ctx.fillRect(tx + 1, y + 2, 14, 3);
    ctx.fillRect(tx + 1, y + 42, 14, 2);
    ctx.fillStyle = P.goldBright;
    ctx.fillRect(tx + 2, y + 2, 12, 1);
    // Spire finial on each tower
    ctx.fillStyle = P.silverHi;
    ctx.fillRect(tx + 7, y, 2, 3);
  }

  // Soaring center crown gable
  ctx.fillStyle = P.outline;
  ctx.fillRect(cx - 18, y + 1, 36, 12);
  ctx.fillStyle = '#2d1854';
  ctx.fillRect(cx - 16, y + 3, 32, 9);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(cx - 16, y + 3, 32, 1);
  ctx.fillStyle = P.violetHi;
  ctx.fillRect(cx - 3, y + 5, 6, 4);
  ctx.fillStyle = P.silverHi;
  ctx.fillRect(cx - 1, y, 2, 4);

  // 17 graduated gold-and-silver cathedral pipes spanning the arch
  const pipeCount = 17;
  const startX = x + 21;
  const pipeStep = 4.3;
  const pipeBottom = y + 42;
  for (let i = 0; i < pipeCount; i++) {
    const px = Math.round(startX + i * pipeStep);
    const dist = Math.abs(i - 8) / 8;
    // Double-arch cathedral silhouette (tall center + slight shoulders)
    const archH = Math.round(35 - dist * 16 + (i === 1 || i === 15 ? 6 : 0));
    const isGold = i % 2 === 0;
    ctx.fillStyle = P.outline;
    ctx.fillRect(px - 1, pipeBottom - archH, 4, archH);
    ctx.fillStyle = isGold ? P.goldBright : P.silverMid;
    ctx.fillRect(px, pipeBottom - archH + 1, 3, archH - 1);
    ctx.fillStyle = isGold ? P.goldHi : P.silverHi;
    ctx.fillRect(px, pipeBottom - archH + 1, 1, archH - 1);
    ctx.fillStyle = isGold ? P.goldDark : P.silverDark;
    ctx.fillRect(px + 2, pipeBottom - archH + 1, 1, archH - 1);
    // Mouth lip notch near base of each pipe
    ctx.fillStyle = P.outline;
    ctx.fillRect(px, pipeBottom - 6, 3, 1);
  }

  // Carved brass pipe retaining rail
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(x + 19, y + 41, w - 38, 3);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(x + 19, y + 41, w - 38, 1);

  // Dual-manual ivory & ebony cathedral organ console directly in front
  ctx.fillStyle = P.outline;
  ctx.fillRect(cx - 24, y + 44, 48, 12);
  ctx.fillStyle = '#251442';
  ctx.fillRect(cx - 22, y + 45, 44, 10);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(cx - 19, y + 46, 38, 3);
  ctx.fillRect(cx - 17, y + 50, 34, 3);
  ctx.fillStyle = '#0f172a';
  for (let k = 0; k < 9; k++) {
    ctx.fillRect(cx - 17 + k * 4, y + 46, 2, 2);
    if (k < 8) ctx.fillRect(cx - 15 + k * 4, y + 50, 2, 2);
  }
}

/** 8-petal stained-glass Rose Window floor mandala projected at Rose Crossing (ZERO radar lines). */
function drawRoseWindowFloorMandala(ctx: CanvasRenderingContext2D) {
  const cx = 13.5 * TILE_SIZE;
  const cy = 11.5 * TILE_SIZE;

  // Deep recessed circular sanctuary ring
  ctx.fillStyle = '#0c061c';
  ctx.beginPath();
  ctx.arc(cx, cy, 52, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(216,180,254,0.34)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 51, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(217,119,6,0.42)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, 46, 0, Math.PI * 2);
  ctx.stroke();

  // 8 stained-glass radial petals (alternating amethyst violet & rose magenta)
  const petalCols = ['#581c87', '#701a75', '#4c1d95', '#86198f'];
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const px = cx + Math.cos(ang) * 29;
    const py = cy + Math.sin(ang) * 29;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.fillStyle = petalCols[i % petalCols.length];
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(245,158,11,0.55)' : 'rgba(226,232,240,0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Inner bright stained-glass lens
    ctx.fillStyle = i % 2 === 0 ? 'rgba(192,132,252,0.55)' : 'rgba(232,121,249,0.50)';
    ctx.beginPath();
    ctx.ellipse(2, 0, 7, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Delicate antique-gold tracery eyelet on outer rim between petals
    const eyeAng = ang + Math.PI / 8;
    ctx.fillStyle = 'rgba(250,204,21,0.40)';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(eyeAng) * 41, cy + Math.sin(eyeAng) * 41, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Inner concentric silver-gold halo
  ctx.fillStyle = '#1b0d38';
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(226,232,240,0.55)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Central carved amethyst-gold altar plinth (13, 11)
  ctx.fillStyle = 'rgba(0,0,0,0.58)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.outline;
  ctx.beginPath();
  ctx.arc(cx, cy + 1, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3b1566';
  ctx.beginPath();
  ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = P.goldBright;
  ctx.lineWidth = 1.3;
  ctx.stroke();
}

/** Dark carved amethyst-obsidian rune medallion (NO bright white patch under Necrozma or Gardevoir!). */
function drawDarkRuneMedallion(ctx: CanvasRenderingContext2D, tx: number, ty: number, ringCol: string, innerCol: string) {
  const cx = tx * TILE_SIZE + 8;
  const cy = ty * TILE_SIZE + 9;
  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, 13, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#140a24';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 12, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ringCol;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = innerCol;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 7.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCathedralPewRow(ctx: CanvasRenderingContext2D, tx: number, ty: number, wTiles: number) {
  const x = tx * TILE_SIZE;
  const y = ty * TILE_SIZE;
  const w = wTiles * TILE_SIZE;
  // Grounded drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  ctx.fillRect(x + 1, y + 11, w - 2, 5);
  // Dark-oak bench frame
  ctx.fillStyle = P.outline;
  ctx.fillRect(x, y + 1, w, 12);
  ctx.fillStyle = P.oakDark;
  ctx.fillRect(x + 1, y + 2, w - 2, 10);
  // Carved backrest rail with antique-gold edge
  ctx.fillStyle = P.oakLight;
  ctx.fillRect(x + 2, y + 2, w - 4, 3);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(x + 2, y + 2, w - 4, 1);
  // Velvet seat cushion
  ctx.fillStyle = P.velvetDark;
  ctx.fillRect(x + 3, y + 6, w - 6, 4);
  ctx.fillStyle = P.velvetMid;
  ctx.fillRect(x + 4, y + 6, w - 8, 2);
  // Twin carved gothic armrest finials
  for (const fx of [x, x + w - 4]) {
    ctx.fillStyle = P.outline;
    ctx.fillRect(fx, y - 1, 4, 14);
    ctx.fillStyle = P.oakMid;
    ctx.fillRect(fx + 1, y, 2, 12);
    ctx.fillStyle = P.gold;
    ctx.fillRect(fx + 1, y, 2, 1);
  }
}

/** Grimoire 2.5D gothic lectern base + stacked antique tomes (x=3..4, y=8..9). */
function drawGrimoireLecternBase(ctx: CanvasRenderingContext2D, x: number, y: number) {
  // Grounded shadow + stepped dark stone pedestal
  ctx.fillStyle = 'rgba(0,0,0,0.58)';
  ctx.fillRect(x - 1, y + 27, 34, 7);
  ctx.fillStyle = P.outline;
  ctx.fillRect(x, y + 18, 32, 12);
  ctx.fillStyle = '#1b1133';
  ctx.fillRect(x + 1, y + 19, 30, 10);
  ctx.fillStyle = '#2d1c52';
  ctx.fillRect(x + 1, y + 19, 30, 2);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(x + 2, y + 26, 28, 2);

  // Stacked antique tomes on left shelf
  ctx.fillStyle = P.outline;
  ctx.fillRect(x + 2, y + 14, 10, 9);
  ctx.fillStyle = '#581c87';
  ctx.fillRect(x + 3, y + 15, 8, 7);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(x + 3, y + 18, 8, 1);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x + 4, y + 16, 6, 1);

  // Carved gothic wooden lectern pillar on right
  ctx.fillStyle = P.outline;
  ctx.fillRect(x + 14, y + 8, 14, 16);
  ctx.fillStyle = P.oakDark;
  ctx.fillRect(x + 15, y + 9, 12, 14);
  ctx.fillStyle = P.oakLight;
  ctx.fillRect(x + 16, y + 10, 10, 4);
  ctx.fillStyle = P.gold;
  ctx.fillRect(x + 15, y + 9, 12, 1);
  ctx.fillRect(x + 19, y + 15, 4, 6);
}

/** 3-tier gothic reliquary stone altar base (x=22..23, y=8..9). */
function drawSpiritShrineBase(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = 'rgba(0,0,0,0.58)';
  ctx.fillRect(x - 1, y + 27, 34, 7);

  // Tier 1: stepped obsidian base plinth
  ctx.fillStyle = P.outline;
  ctx.fillRect(x, y + 21, 32, 9);
  ctx.fillStyle = '#1b1133';
  ctx.fillRect(x + 1, y + 22, 30, 7);
  ctx.fillStyle = P.silverDark;
  ctx.fillRect(x + 1, y + 22, 30, 1);

  // Tier 2: main carved altar table draped in royal violet brocade cloth
  ctx.fillStyle = P.outline;
  ctx.fillRect(x + 2, y + 8, 28, 15);
  ctx.fillStyle = '#261845';
  ctx.fillRect(x + 3, y + 9, 26, 13);
  ctx.fillStyle = P.silverMid;
  ctx.fillRect(x + 3, y + 9, 26, 2);
  // Draped violet altar runner with gilt cross trim
  ctx.fillStyle = P.velvetDark;
  ctx.fillRect(x + 10, y + 10, 12, 14);
  ctx.fillStyle = P.velvetHi;
  ctx.fillRect(x + 12, y + 10, 8, 12);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(x + 15, y + 12, 2, 8);
  ctx.fillRect(x + 13, y + 14, 6, 2);

  // Tier 3: reliquary silver-gold chalice arch
  ctx.fillStyle = P.outline;
  ctx.fillRect(x + 11, y + 1, 10, 9);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(x + 12, y + 2, 8, 7);
  ctx.fillStyle = P.goldHi;
  ctx.fillRect(x + 14, y + 4, 4, 4);
}

/** Tall SW Gothic Scriptorium Bookcase & Prism Reliquary lower cabinet (x=3..4, y=13..14). */
function drawWestReliquaryBase(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = 'rgba(0,0,0,0.58)';
  ctx.fillRect(x - 1, y + 26, 34, 7);
  // Carved obsidian-and-oak stepped base plinth
  ctx.fillStyle = P.outline;
  ctx.fillRect(x, y + 18, 32, 11);
  ctx.fillStyle = '#1b1133';
  ctx.fillRect(x + 1, y + 19, 30, 9);
  ctx.fillStyle = P.silverDark;
  ctx.fillRect(x + 1, y + 19, 30, 1);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(x + 2, y + 26, 28, 1);

  // Paneled lower reliquary cabinet with antique-gold clasp & trim
  ctx.fillStyle = P.outline;
  ctx.fillRect(x + 2, y + 10, 28, 12);
  ctx.fillStyle = P.oakDark;
  ctx.fillRect(x + 3, y + 11, 26, 10);
  ctx.fillStyle = P.oakMid;
  ctx.fillRect(x + 5, y + 13, 9, 6);
  ctx.fillRect(x + 18, y + 13, 9, 6);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(x + 3, y + 11, 26, 1);
  ctx.fillRect(x + 3, y + 20, 26, 1);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(x + 15, y + 14, 2, 4);
}

/** Tall SW Gothic Bookcase arch, grimoire spines & central glowing prism alcove (Y-sorted). */
function drawWestReliquaryUpper(ctx: CanvasRenderingContext2D, tick: number, isUnlocked: boolean) {
  const x = 3 * TILE_SIZE;
  const y = 13 * TILE_SIZE;

  // Pointed gothic gable pediment & silver-gold apex cross (matches Bell Chimes height)
  ctx.fillStyle = P.outline;
  ctx.fillRect(x + 6, y - 12, 20, 4);
  ctx.fillStyle = P.oakMid;
  ctx.fillRect(x + 7, y - 11, 18, 3);
  ctx.fillStyle = P.gold;
  ctx.fillRect(x + 7, y - 11, 18, 1);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(x + 15, y - 14, 2, 4);
  ctx.fillRect(x + 13, y - 13, 6, 1);
  // Twin corner gilt finials
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(x + 2, y - 11, 2, 3);
  ctx.fillRect(x + 28, y - 11, 2, 3);

  // Tall carved gothic oak & obsidian bookcase arch frame
  ctx.fillStyle = P.outline;
  ctx.fillRect(x + 1, y - 9, 30, 21);
  ctx.fillStyle = P.oakDark;
  ctx.fillRect(x + 2, y - 8, 28, 19);
  ctx.fillStyle = '#120821';
  ctx.fillRect(x + 4, y - 6, 24, 15);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(x + 2, y - 8, 28, 1);
  ctx.fillRect(x + 4, y + 1, 24, 2); // Shelf divider bar

  // Lower library shelf (y+3..y+8): antique leather grimoire spines
  const lowerBooks: ReadonlyArray<[number, string, string]> = [
    [5, '#7e22ce', '#e9d5ff'],
    [8, '#3730a3', '#93c5fd'],
    [11, '#86198f', '#f5d0fe'],
    [14, '#d97706', '#fef08a'],
    [17, '#4c1d95', '#c4b5fd'],
    [20, '#475569', '#e2e8f0'],
    [23, '#7e22ce', '#fde047'],
  ];
  for (const [ox, body, band] of lowerBooks) {
    ctx.fillStyle = body;
    ctx.fillRect(x + ox, y + 3, 2, 6);
    ctx.fillStyle = band;
    ctx.fillRect(x + ox, y + 5, 2, 1);
  }

  // Upper shelf outer books flanking the central prism reliquary alcove
  const upperBooks: ReadonlyArray<[number, string, string]> = [
    [5, '#3730a3', '#e2e8f0'],
    [8, '#86198f', '#fde047'],
    [22, '#7e22ce', '#94a3b8'],
    [25, '#d97706', '#fef08a'],
  ];
  for (const [ox, body, band] of upperBooks) {
    ctx.fillStyle = body;
    ctx.fillRect(x + ox, y - 5, 2, 6);
    ctx.fillStyle = band;
    ctx.fillRect(x + ox, y - 3, 2, 1);
  }

  // Central glowing prism reliquary alcove (x+11..x+20, y-6..y+1)
  ctx.fillStyle = '#090418';
  ctx.fillRect(x + 11, y - 6, 10, 7);
  ctx.strokeStyle = P.goldDark;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 11.5, y - 5.5, 9, 6);

  const bob = Math.sin(tick * 0.08) * 0.9;
  const cx = x + 16;
  const cy = y - 2.5 + bob;
  const aura = ctx.createRadialGradient(cx, cy, 1, cx, cy, isUnlocked ? 9 : 7);
  aura.addColorStop(0, isUnlocked ? 'rgba(125,211,252,0.44)' : 'rgba(56,189,248,0.26)');
  aura.addColorStop(0.6, 'rgba(192,132,252,0.16)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, isUnlocked ? 9 : 7, 0, Math.PI * 2);
  ctx.fill();

  // Gently bobbing cyan-violet Obsidian Prism Crystal
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 3);
  ctx.lineTo(cx + 2, cy);
  ctx.lineTo(cx, cy + 3);
  ctx.lineTo(cx - 2, cy);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(Math.round(cx - 1), Math.round(cy - 1), 1, 2);
}

/** Hanging Gothic Bell Chimes lower obsidian base (x=22..23, y=13..14). */
function drawBellChimesBase(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = 'rgba(0,0,0,0.58)';
  ctx.fillRect(x - 1, y + 26, 34, 7);
  ctx.fillStyle = P.outline;
  ctx.fillRect(x, y + 20, 32, 9);
  ctx.fillStyle = '#1b1133';
  ctx.fillRect(x + 1, y + 21, 30, 7);
  ctx.fillStyle = P.silverDark;
  ctx.fillRect(x + 1, y + 21, 30, 1);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(x + 2, y + 26, 28, 1);
  // Iron base feet
  ctx.fillStyle = P.outline;
  ctx.fillRect(x + 2, y + 10, 4, 12);
  ctx.fillRect(x + 26, y + 10, 4, 12);
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 3, y + 11, 2, 10);
  ctx.fillRect(x + 27, y + 11, 2, 10);
}

/** 2-tile tall wrought-iron arch & 5 swaying tubular brass-silver chimes (Y-sorted foreground). */
function drawBellChimesUpper(ctx: CanvasRenderingContext2D, tick: number, isUnlocked: boolean) {
  const x = 22 * TILE_SIZE;
  const y = 13 * TILE_SIZE;
  const boost = echoResonanceTimer > 0 ? 1.8 : isUnlocked ? 1.25 : 1.0;

  // Wrought-iron gothic frame soaring up to y-8
  ctx.fillStyle = P.outline;
  ctx.fillRect(x + 2, y - 9, 4, 21);
  ctx.fillRect(x + 26, y - 9, 4, 21);
  ctx.fillRect(x + 1, y - 10, 30, 4);
  ctx.fillStyle = '#475569';
  ctx.fillRect(x + 3, y - 8, 2, 19);
  ctx.fillRect(x + 27, y - 8, 2, 19);
  ctx.fillRect(x + 2, y - 9, 28, 2);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(x + 2, y - 9, 28, 1);
  ctx.fillRect(x + 15, y - 13, 2, 4);

  // 5 graduated brass-and-silver tubular chimes gently swaying
  const heights = [24, 20, 17, 14, 11];
  heights.forEach((ch, i) => {
    const cx = x + 8 + i * 4;
    const sway = Math.sin(tick * 0.065 * boost + i * 0.8) * (echoResonanceTimer > 0 ? 1.8 : 0.7);
    const isGold = i % 2 === 0;
    ctx.save();
    ctx.translate(cx, y - 7);
    ctx.rotate(sway * 0.06);
    ctx.fillStyle = P.outline;
    ctx.fillRect(-1, 0, 3, ch);
    ctx.fillStyle = isGold ? P.goldBright : P.silverMid;
    ctx.fillRect(0, 0, 2, ch - 1);
    ctx.fillStyle = isGold ? P.goldHi : P.silverHi;
    ctx.fillRect(0, 0, 1, ch - 1);
    ctx.restore();
  });

  // Subtle expanding note ripple when Echo wave rings
  if (echoResonanceTimer > 0 || isUnlocked) {
    const r = ((tick * 0.6) % 14) + 4;
    const alpha = Math.max(0, 0.35 * (1 - r / 18));
    ctx.save();
    ctx.strokeStyle = `rgba(192,132,252,${alpha})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x + 16, y + 6, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawSpectralLanternBase(ctx: CanvasRenderingContext2D, tx: number, ty: number) {
  const cx = tx * TILE_SIZE + 8;
  const by = ty * TILE_SIZE + 13;
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.beginPath();
  ctx.ellipse(cx, by + 1, 6, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(cx - 4, by - 2, 8, 3);
  ctx.fillStyle = P.silverMid;
  ctx.fillRect(cx - 3, by - 3, 6, 1);
}

/** Spectral violet-indigo & moonlit cyan-blue spirit flame lantern (ZERO red/orange fire!). */
function drawSpectralLanternUpper(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  tick: number,
  isUnlocked: boolean,
  idx: number
) {
  const cx = tx * TILE_SIZE + 8;
  const by = ty * TILE_SIZE + 13;

  // Tall gothic wrought-iron post
  ctx.fillStyle = P.outline;
  ctx.fillRect(cx - 2, by - 20, 4, 18);
  ctx.fillStyle = '#334155';
  ctx.fillRect(cx - 1, by - 20, 2, 18);
  ctx.fillStyle = P.silverMid;
  ctx.fillRect(cx - 3, by - 14, 6, 2);

  // Soft violet-blue spirit glow halo
  const glowR = 22 + Math.sin(tick * 0.1 + idx * 1.4) * 2.5;
  const g = ctx.createRadialGradient(cx, by - 22, 2, cx, by - 22, glowR);
  g.addColorStop(0, isUnlocked ? 'rgba(192,132,252,0.48)' : 'rgba(129,140,248,0.42)');
  g.addColorStop(0.5, 'rgba(56,189,248,0.16)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, by - 22, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Lantern iron cage & dancing violet-cyan flame
  ctx.fillStyle = P.outline;
  ctx.fillRect(cx - 4, by - 25, 8, 7);
  const fl = Math.round(Math.sin(tick * 0.18 + idx * 1.9));
  ctx.fillStyle = '#7e22ce';
  ctx.fillRect(cx - 3, by - 24, 6, 5);
  ctx.fillStyle = isUnlocked ? '#c084fc' : '#38bdf8';
  ctx.fillRect(cx - 2, by - 24 + (fl > 0 ? 0 : 1), 4, 4);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(cx - 1, by - 23, 2, 2);
  ctx.fillStyle = P.silverHi;
  ctx.fillRect(cx - 3, by - 26, 6, 1);
}

function drawNaveSconce(ctx: CanvasRenderingContext2D, x: number, y: number, side: 'left' | 'right') {
  const dir = side === 'left' ? 1 : -1;
  ctx.fillStyle = P.outline;
  ctx.fillRect(x - 1, y - 4, 4, 9);
  ctx.fillStyle = '#475569';
  ctx.fillRect(x, y - 3, 2, 7);
  ctx.fillStyle = P.silverMid;
  ctx.fillRect(x + (dir > 0 ? 1 : -3), y - 3, 3, 2);
}

function createCathedralBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = CATHEDRAL_COLS * TILE_SIZE;  // 432 px
  canvas.height = CATHEDRAL_ROWS * TILE_SIZE; // 400 px
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = P.voidBg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // ── 1. Cruciform Masonry Shell & Indigo-Slate Flagstone Floors ─────────────
  for (let y = 0; y < CATHEDRAL_ROWS; y++) {
    for (let x = 0; x < CATHEDRAL_COLS; x++) {
      if (!isInsideCathedralShell(x, y)) continue;
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;

      if (isWalkableFloorBase(x, y)) {
        const isApse = y <= 5;
        const alt = (x + y) % 2 === 0;
        ctx.fillStyle = isApse ? (alt ? P.apseA : P.apseB) : alt ? P.floorA : P.floorB;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = 'rgba(216,180,254,0.06)';
        ctx.fillRect(px, py, TILE_SIZE, 1);
        ctx.fillRect(px, py, 1, TILE_SIZE);
        ctx.fillStyle = 'rgba(4,2,10,0.42)';
        ctx.fillRect(px, py + TILE_SIZE - 1, TILE_SIZE, 1);
        ctx.fillRect(px + TILE_SIZE - 1, py, 1, TILE_SIZE);
        continue;
      }

      drawGothicBrickTile(ctx, px, py);
    }
  }

  // ── 2. North Choir Apse: Monumental 7-Tile Organ & Twin Lancet Windows ─────
  drawLancetWindow(ctx, 8 * TILE_SIZE + 2, 12, 20, 46, 'north');
  drawLancetWindow(ctx, 17 * TILE_SIZE + 10, 12, 20, 46, 'north');
  drawPilaster(ctx, 9 * TILE_SIZE + 6, 10, 8, 52);
  drawPilaster(ctx, 17 * TILE_SIZE + 2, 10, 8, 52);
  drawMonumentalPipeOrgan(ctx, 10 * TILE_SIZE, 6);

  // Subtle floor runner & stone balustrade framing Choir Steps (y = 6)
  const drawChoirBalustrade = (bx: number, bw: number) => {
    const by = 6 * TILE_SIZE;
    ctx.fillStyle = P.outline;
    ctx.fillRect(bx, by, bw, 14);
    ctx.fillStyle = '#241545';
    ctx.fillRect(bx + 1, by + 2, bw - 2, 10);
    for (let sx = bx + 5; sx < bx + bw - 3; sx += 7) {
      ctx.fillStyle = P.silverDark;
      ctx.fillRect(sx, by + 3, 2, 7);
      ctx.fillStyle = P.silverHi;
      ctx.fillRect(sx, by + 3, 1, 5);
    }
    ctx.fillStyle = P.silverMid;
    ctx.fillRect(bx, by, bw, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.fillRect(bx, by + 14, bw, 5);
  };
  drawChoirBalustrade(9 * TILE_SIZE, 2 * TILE_SIZE);
  drawChoirBalustrade(16 * TILE_SIZE, 2 * TILE_SIZE);

  // Wide carved Choir Steps (x = 11..15, y = 6) with royal violet runner
  for (let s = 0; s < 4; s++) {
    const sy = 6 * TILE_SIZE + s * 4;
    ctx.fillStyle = s % 2 === 0 ? '#2b2048' : '#1f1636';
    ctx.fillRect(11 * TILE_SIZE, sy, 5 * TILE_SIZE, 4);
    ctx.fillStyle = 'rgba(226,232,240,0.18)';
    ctx.fillRect(11 * TILE_SIZE, sy, 5 * TILE_SIZE, 1);
  }

  // Semicircular Lunar Amethyst Podium under Lunala (x=13, y=4)
  const lCx = 13.5 * TILE_SIZE;
  ctx.fillStyle = P.silverDark;
  ctx.beginPath();
  ctx.ellipse(lCx, 5 * TILE_SIZE, 30, 13, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = P.velvetDark;
  ctx.beginPath();
  ctx.ellipse(lCx, 5 * TILE_SIZE - 2, 28, 11, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = P.velvetHi;
  ctx.beginPath();
  ctx.ellipse(lCx, 5 * TILE_SIZE - 3, 21, 7.5, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(Math.round(lCx - 28), 4 * TILE_SIZE - 1, 56, 1);

  // ── 3. Twin Side Transept Stained-Glass Windows & Translucent Floor Spill ──
  drawLancetWindow(ctx, 6, 9 * TILE_SIZE + 2, 20, 4 * TILE_SIZE - 4, 'side');
  drawLancetWindow(ctx, CATHEDRAL_COLS * TILE_SIZE - 26, 9 * TILE_SIZE + 2, 20, 4 * TILE_SIZE - 4, 'side');

  {
    const wGrad = ctx.createLinearGradient(26, 0, 104, 0);
    wGrad.addColorStop(0, 'rgba(192,132,252,0.16)');
    wGrad.addColorStop(0.55, 'rgba(56,189,248,0.09)');
    wGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = wGrad;
    ctx.fillRect(26, 9 * TILE_SIZE + 2, 78, 4 * TILE_SIZE - 4);

    const eastEdge = CATHEDRAL_COLS * TILE_SIZE - 26;
    const eGrad = ctx.createLinearGradient(eastEdge, 0, eastEdge - 48, 0);
    eGrad.addColorStop(0, 'rgba(192,132,252,0.14)');
    eGrad.addColorStop(0.55, 'rgba(147,51,234,0.05)');
    eGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = eGrad;
    ctx.fillRect(eastEdge - 48, 9 * TILE_SIZE + 2, 48, 4 * TILE_SIZE - 4);
  }

  // ── 4. Royal Violet & Moon-Silver Processional Carpet Runner ───────────────
  const drawCarpetSpan = (y0: number, y1: number) => {
    const rx = 12 * TILE_SIZE;
    const rw = 3 * TILE_SIZE;
    const rh = y1 - y0;
    const cx = 13.5 * TILE_SIZE;

    ctx.fillStyle = P.velvetDark;
    ctx.fillRect(rx, y0, rw, rh);
    ctx.fillStyle = P.velvetMid;
    ctx.fillRect(rx + 3, y0, rw - 6, rh);
    ctx.fillStyle = P.silverMid;
    ctx.fillRect(rx + 2, y0, 1, rh);
    ctx.fillRect(rx + rw - 3, y0, 1, rh);
    ctx.fillStyle = 'rgba(217,119,6,0.45)';
    ctx.fillRect(rx + 5, y0, 1, rh);
    ctx.fillRect(rx + rw - 6, y0, 1, rh);

    // Subtle silver-gold quatrefoil medallions down the center axis
    ctx.lineWidth = 1;
    for (let my = y0 + 12; my <= y1 - 10; my += 18) {
      ctx.strokeStyle = 'rgba(226,232,240,0.28)';
      ctx.beginPath();
      ctx.moveTo(cx, my - 5);
      ctx.lineTo(cx + 8, my);
      ctx.lineTo(cx, my + 5);
      ctx.lineTo(cx - 8, my);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = 'rgba(250,204,21,0.42)';
      ctx.fillRect(Math.round(cx - 1), Math.round(my - 1), 2, 2);
    }
  };
  drawCarpetSpan(5 * TILE_SIZE, 8 * TILE_SIZE + 4);      // Choir Apse -> Steps -> North Crossing edge
  // Define 4 stepped stair treads, riser shadows & brass stair rods across the Choir carpet (y = 6)
  for (let s = 0; s < 4; s++) {
    const sy = 6 * TILE_SIZE + s * 4;
    ctx.fillStyle = 'rgba(226,232,240,0.20)';
    ctx.fillRect(12 * TILE_SIZE + 3, sy, 3 * TILE_SIZE - 6, 1);
    ctx.fillStyle = 'rgba(5,2,16,0.58)';
    ctx.fillRect(12 * TILE_SIZE, sy + 2, 3 * TILE_SIZE, 2);
    ctx.fillStyle = 'rgba(245,158,11,0.68)';
    ctx.fillRect(12 * TILE_SIZE + 2, sy + 3, 3 * TILE_SIZE - 4, 1);
    ctx.fillStyle = P.goldHi;
    ctx.fillRect(12 * TILE_SIZE + 2, sy + 2, 2, 2);
    ctx.fillRect(15 * TILE_SIZE - 4, sy + 2, 2, 2);
  }
  ctx.fillStyle = 'rgba(4,2,12,0.48)';
  ctx.fillRect(12 * TILE_SIZE, 7 * TILE_SIZE, 3 * TILE_SIZE, 2);

  drawCarpetSpan(14 * TILE_SIZE + 12, 24 * TILE_SIZE);   // South Crossing -> Nave -> Narthex EXIT

  // ── 5. Rose Crossing Mandala, Pews & 4 Corner Installations ───────────────
  drawRoseWindowFloorMandala(ctx);
  drawDarkRuneMedallion(ctx, 5, 11, 'rgba(125,211,252,0.72)', 'rgba(56,189,248,0.22)');
  drawDarkRuneMedallion(ctx, 21, 11, 'rgba(216,180,254,0.58)', 'rgba(76,29,149,0.45)');

  // Symmetrical Dark-Oak Cathedral Pews flanking Nave center carpet
  for (const pew of PEW_ROWS) {
    drawCathedralPewRow(ctx, pew.x, pew.y, pew.w);
  }

  // Transept sanctuary props
  drawGrimoireLecternBase(ctx, 3 * TILE_SIZE, 8 * TILE_SIZE);
  drawSpiritShrineBase(ctx, 22 * TILE_SIZE, 8 * TILE_SIZE);
  drawWestReliquaryBase(ctx, 3 * TILE_SIZE, 13 * TILE_SIZE);
  drawBellChimesBase(ctx, 22 * TILE_SIZE, 13 * TILE_SIZE);

  // 4 Spectral Lantern bases
  for (const [lx, ly] of SPECTRAL_LANTERNS) drawSpectralLanternBase(ctx, lx, ly);

  // South Nave Entry Wall Sconces
  for (const s of NAVE_SCONCES) drawNaveSconce(ctx, s.x, s.y, s.side);

  // ── 6. Grand South Entry Arch EXIT Threshold ──────────────────────────────
  const ex = CATHEDRAL_EXIT_TILE.x * TILE_SIZE;
  const ey = CATHEDRAL_EXIT_TILE.y * TILE_SIZE;
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(ex - 4, ey, TILE_SIZE + 8, TILE_SIZE);
  ctx.fillStyle = P.velvetDark;
  ctx.fillRect(ex - 2, ey + 1, TILE_SIZE + 4, TILE_SIZE - 2);
  ctx.fillStyle = P.silverHi;
  ctx.fillRect(ex - 2, ey + 1, TILE_SIZE + 4, 1);
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 6, P.goldHi, 1, 'center');

  return canvas;
}

const CHOIR_MOTES = Array.from({ length: 22 }, (_, i) => ({
  x: 24 + ((i * 39) % 384),
  y: 44 + ((i * 31) % 310),
  speed: 0.14 + (i % 4) * 0.045,
  phase: i * 1.15,
  color: i % 3 === 0 ? '#c084fc' : i % 3 === 1 ? '#e0f2fe' : '#f0abfc',
}));

function drawCathedralSentinelFallback(
  ctx: CanvasRenderingContext2D,
  cx: number,
  by: number,
  tick: number,
  color: string,
  accent: string
) {
  const bob = Math.sin(tick * 0.08) * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(cx, by + 1, 6, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillRect(cx - 5, Math.round(by - 12 + bob), 10, 11);
  ctx.fillStyle = accent;
  ctx.fillRect(cx - 3, Math.round(by - 10 + bob), 6, 3);
}

function drawOrganEchoGlow(ctx: CanvasRenderingContext2D, tick: number, isUnlocked: boolean) {
  const activeCount = isUnlocked ? 4 : organStage;
  const pulse = 0.24 + 0.18 * Math.sin(tick * (echoResonanceTimer > 0 ? 0.22 : 0.07));
  const startX = 10 * TILE_SIZE + 20;
  const y = 18;
  for (let i = 0; i < 4; i++) {
    const glowOn = i < activeCount || echoResonanceTimer > 0;
    if (!glowOn) continue;
    const gx = startX + i * 20;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = i % 2 === 0 ? '#c084fc' : '#38bdf8';
    ctx.fillRect(gx, y, 10, 26);
    ctx.restore();
  }
}

function drawGrimoireFloatingBook(ctx: CanvasRenderingContext2D, tick: number, isUnlocked: boolean) {
  const bx = 3 * TILE_SIZE + 21;
  const by = 8 * TILE_SIZE + 3 + Math.sin(tick * 0.08) * 1.8;

  // Soft violet-cyan magic aura under floating book
  const g = ctx.createRadialGradient(bx, by + 3, 1, bx, by + 3, 14);
  g.addColorStop(0, isUnlocked ? 'rgba(56,189,248,0.42)' : 'rgba(192,132,252,0.38)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(bx, by + 3, 14, 0, Math.PI * 2);
  ctx.fill();

  // Open illuminated pages
  ctx.fillStyle = P.outline;
  ctx.fillRect(bx - 7, Math.round(by), 14, 7);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(bx - 6, Math.round(by + 1), 5, 5);
  ctx.fillRect(bx + 1, Math.round(by + 1), 5, 5);
  ctx.fillStyle = '#a855f7';
  ctx.fillRect(bx - 5, Math.round(by + 2), 3, 1);
  ctx.fillRect(bx + 2, Math.round(by + 2), 3, 1);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(bx - 5, Math.round(by + 4), 3, 1);
  ctx.fillRect(bx + 2, Math.round(by + 4), 3, 1);

  // Orbiting prism shards drifting around Necrozma's Grimoire
  for (let i = 0; i < 2; i++) {
    const a = tick * 0.07 + i * Math.PI;
    ctx.fillStyle = i === 0 ? '#c084fc' : '#7dd3fc';
    ctx.fillRect(Math.round(bx + Math.cos(a) * 10), Math.round(by - 2 + Math.sin(a) * 3), 2, 2);
  }
}

function drawSpiritShrineFlamesAndWisps(ctx: CanvasRenderingContext2D, tick: number, isUnlocked: boolean) {
  const sx = 22 * TILE_SIZE;
  const sy = 8 * TILE_SIZE;

  // 4 softly flickering white wax altar tapers
  for (const [cx, cy] of [
    [sx + 5, sy + 7],
    [sx + 9, sy + 5],
    [sx + 21, sy + 5],
    [sx + 25, sy + 7],
  ]) {
    const fl = (tick + cx) % 10 < 5 ? 0 : 1;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cx, cy + 2, 2, 5);
    ctx.fillStyle = isUnlocked ? '#c084fc' : '#7dd3fc';
    ctx.fillRect(cx, cy - fl, 2, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx, cy, 1, 1);
  }

  // 3 floating blue-violet will-o'-wisps hovering gently around Gardevoir's Sanctuary wing
  for (let i = 0; i < 3; i++) {
    const ang = tick * 0.045 + (i * Math.PI * 2) / 3;
    const wx = Math.round(sx + 16 + Math.cos(ang) * 14);
    const wy = Math.round(sy + 4 + Math.sin(ang * 1.4) * 5);
    const g = ctx.createRadialGradient(wx, wy, 1, wx, wy, 7);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(192,132,252,0.5)' : 'rgba(56,189,248,0.45)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(wx, wy, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect(wx, wy, 1, 1);
  }
}

function drawRoseFloatingCrystals(ctx: CanvasRenderingContext2D, tick: number, isUnlocked: boolean) {
  const cx = 13.5 * TILE_SIZE;
  const cy = 11.5 * TILE_SIZE - 4;
  const orbBob = Math.sin(tick * 0.08) * 1.6;

  // Luminous violet-silver halo
  const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 24);
  g.addColorStop(0, isUnlocked ? 'rgba(216,180,254,0.55)' : 'rgba(168,85,247,0.38)');
  g.addColorStop(0.55, 'rgba(217,70,239,0.16)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();

  // 4 levitating faceted Seal of Echoes resonance crystals
  const cols = ['#c084fc', '#e879f9', '#38bdf8', '#fde047'];
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + tick * (isUnlocked ? 0.045 : 0.022);
    const kx = cx + Math.cos(a) * 8.5;
    const ky = cy + orbBob + Math.sin(a) * 4.5;
    ctx.fillStyle = P.outline;
    ctx.beginPath();
    ctx.moveTo(kx, ky - 4);
    ctx.lineTo(kx + 3, ky);
    ctx.lineTo(kx, ky + 4);
    ctx.lineTo(kx - 3, ky);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = cols[i];
    ctx.beginPath();
    ctx.moveTo(kx, ky - 3);
    ctx.lineTo(kx + 2, ky);
    ctx.lineTo(kx, ky + 3);
    ctx.lineTo(kx - 2, ky);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(kx), Math.round(ky - 2), 1, 2);
  }

  // Luminous lunar core
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.arc(cx, cy + orbBob, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawCathedralSentinel(
  ctx: CanvasRenderingContext2D,
  who: 'lunala' | 'necrozma' | 'gardevoir',
  tick: number,
  isUnlocked: boolean,
  pmdAnimator?: PokemonPMDAnimator
) {
  if (who === 'lunala') {
    const lX = 13 * TILE_SIZE + 8;
    const lY = 4 * TILE_SIZE + 14;
    const lHover = Math.sin(tick * 0.05) * 1.6;
    const lAura = 14 + Math.sin(tick * 0.07) * 2;
    ctx.strokeStyle = isUnlocked ? 'rgba(192,132,252,0.75)' : 'rgba(217,70,239,0.52)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(lX, lY - 7 + lHover, lAura, 0, Math.PI * 2);
    ctx.stroke();

    const drew = pmdAnimator?.draw(ctx, 'lunala', 'idle', 'down', lX, lY + lHover * 0.5, tick, 0.92);
    if (!drew) {
      drawCathedralSentinelFallback(ctx, lX, lY + lHover * 0.4, tick, '#312e81', '#fde047');
    }
    for (let i = 0; i < 3; i++) {
      const ang = tick * 0.05 + (i * Math.PI * 2) / 3;
      ctx.fillStyle = i % 2 === 0 ? '#c084fc' : '#fde047';
      ctx.fillRect(
        Math.round(lX + Math.cos(ang) * 14 - 1),
        Math.round(lY - 7 + lHover + Math.sin(ang) * 5 - 1),
        2,
        2
      );
    }
    return;
  }

  if (who === 'necrozma') {
    const nX = 5 * TILE_SIZE + 8;
    const nY = 11 * TILE_SIZE + 14;
    // Prism backlight aura lifts Necrozma's dark silhouette cleanly off dark stone
    const auraR = 18 + Math.sin(tick * 0.07) * 2;
    const aura = ctx.createRadialGradient(nX, nY - 7, 2, nX, nY - 7, auraR);
    aura.addColorStop(0, 'rgba(56,189,248,0.28)');
    aura.addColorStop(0.55, 'rgba(192,132,252,0.14)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(nX, nY - 7, auraR, 0, Math.PI * 2);
    ctx.fill();

    const drew = pmdAnimator?.draw(ctx, 'necrozma', 'idle', 'right', nX, nY, tick, 0.58);
    if (!drew) {
      drawCathedralSentinelFallback(ctx, nX, nY, tick, '#4c1d95', '#38bdf8');
    }
    for (let i = 0; i < 2; i++) {
      const ang = tick * 0.055 + i * Math.PI;
      ctx.fillStyle = i === 0 ? '#7dd3fc' : '#e879f9';
      ctx.fillRect(
        Math.round(nX + Math.cos(ang) * 12 - 1),
        Math.round(nY - 7 + Math.sin(ang) * 4.5 - 1),
        2,
        2
      );
    }
    return;
  }

  const gX = 21 * TILE_SIZE + 8;
  const gY = 11 * TILE_SIZE + 14;
  const drew = pmdAnimator?.draw(ctx, 'gardevoir', 'idle', 'left', gX, gY, tick, 0.82);
  if (!drew) {
    drawCathedralSentinelFallback(ctx, gX, gY, tick, '#a7f3d0', '#c084fc');
  }
}

export function renderCathedralScene(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator,
  playerTileY = 999
) {
  if (!cachedCathedralBg && typeof document !== 'undefined') {
    cachedCathedralBg = createCathedralBackgroundCanvas();
  }
  if (cachedCathedralBg) {
    ctx.drawImage(cachedCathedralBg, 0, 0);
  }

  if (echoResonanceTimer > 0) echoResonanceTimer--;
  const isUnlocked = getAbyssalSeals().echoes;

  // 1. Organ harmonic glow channels & live corner prop animations
  drawOrganEchoGlow(ctx, tick, isUnlocked);
  drawGrimoireFloatingBook(ctx, tick, isUnlocked);
  drawSpiritShrineFlamesAndWisps(ctx, tick, isUnlocked);

  // 2. Nave Entry Wall Lantern Spirit Glows (violet-blue, zero red/orange)
  NAVE_SCONCES.forEach((s, idx) => {
    const dir = s.side === 'left' ? 1 : -1;
    const fx = s.x + dir * 3;
    const fy = s.y - 2;
    const rad = 20 + Math.sin(tick * 0.12 + idx * 1.4) * 2.5;
    const g = ctx.createRadialGradient(fx, fy, 2, fx, fy, rad);
    g.addColorStop(0, isUnlocked ? 'rgba(192,132,252,0.38)' : 'rgba(129,140,248,0.32)');
    g.addColorStop(0.6, 'rgba(56,189,248,0.12)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(fx, fy, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(fx - 1, fy - 1, 2, 2);
  });

  // 3. Exit Mat Pulse
  {
    const ex = CATHEDRAL_EXIT_TILE.x * TILE_SIZE;
    const ey = CATHEDRAL_EXIT_TILE.y * TILE_SIZE;
    ctx.fillStyle = `rgba(192,132,252,${0.1 + 0.1 * Math.sin(tick * 0.08)})`;
    ctx.fillRect(ex - 2, ey + 1, TILE_SIZE + 4, TILE_SIZE - 2);
  }

  // 4. Y-Sorted Background Pass (elements strictly at or behind Hero)
  if (4 <= playerTileY) drawCathedralSentinel(ctx, 'lunala', tick, isUnlocked, pmdAnimator);
  SPECTRAL_LANTERNS.forEach(([lx, ly], idx) => {
    if (ly <= playerTileY) drawSpectralLanternUpper(ctx, lx, ly, tick, isUnlocked, idx);
  });
  if (11 <= playerTileY) {
    drawRoseFloatingCrystals(ctx, tick, isUnlocked);
    drawCathedralSentinel(ctx, 'necrozma', tick, isUnlocked, pmdAnimator);
    drawCathedralSentinel(ctx, 'gardevoir', tick, isUnlocked, pmdAnimator);
  }
  if (13 <= playerTileY) {
    drawWestReliquaryUpper(ctx, tick, isUnlocked);
    drawBellChimesUpper(ctx, tick, isUnlocked);
  }
}

export function renderCathedralOverhead(
  ctx: CanvasRenderingContext2D,
  tick: number,
  playerTileY = 999,
  pmdAnimator?: PokemonPMDAnimator,
  playerTileX = 13
) {
  const isUnlocked = getAbyssalSeals().echoes;

  // 0. True 2.5D Y-Sorted Foreground Pass (elements in front of Hero)
  if (4 > playerTileY) drawCathedralSentinel(ctx, 'lunala', tick, isUnlocked, pmdAnimator);
  SPECTRAL_LANTERNS.forEach(([lx, ly], idx) => {
    if (ly > playerTileY) drawSpectralLanternUpper(ctx, lx, ly, tick, isUnlocked, idx);
  });
  if (11 > playerTileY) {
    drawRoseFloatingCrystals(ctx, tick, isUnlocked);
    drawCathedralSentinel(ctx, 'necrozma', tick, isUnlocked, pmdAnimator);
    drawCathedralSentinel(ctx, 'gardevoir', tick, isUnlocked, pmdAnimator);
  }
  if (13 > playerTileY) {
    drawWestReliquaryUpper(ctx, tick, isUnlocked);
    drawBellChimesUpper(ctx, tick, isUnlocked);
  }

  // Live Zone Transition Event
  if (typeof window !== 'undefined') {
    const zone = getEffectiveCathedralZone(playerTileX, playerTileY);
    if (zone !== lastCathedralZone) {
      lastCathedralZone = zone;
      window.dispatchEvent(new CustomEvent('cathedral:zone-change', { detail: { zone } }));
    }
  }

  // 1. Slanted Purple-Silver Moonlight Shafts from North Choir Lancet Windows
  ctx.save();
  const beams: ReadonlyArray<[number, number, number, number]> = [
    [8.2 * TILE_SIZE, 54, 24, 118],
    [17.6 * TILE_SIZE, 54, 24, 118],
  ];
  for (const [bx, by, bw, bh] of beams) {
    const bg = ctx.createLinearGradient(bx, by, bx + 20, by + bh);
    bg.addColorStop(0, isUnlocked ? 'rgba(216,180,254,0.16)' : 'rgba(192,132,252,0.12)');
    bg.addColorStop(0.55, 'rgba(226,232,240,0.06)');
    bg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + bw, by);
    ctx.lineTo(bx + bw + 26, by + bh);
    ctx.lineTo(bx + 18, by + bh);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 2. Overhead Stained-Glass Rose Skylight Cast over Crossing
  {
    const cx = 13.5 * TILE_SIZE;
    const cy = 11.5 * TILE_SIZE;
    const pulse = 74 + Math.sin(tick * 0.05) * 4;
    const sg = ctx.createRadialGradient(cx, cy, 4, cx, cy, pulse);
    sg.addColorStop(0, isUnlocked ? 'rgba(216,180,254,0.16)' : 'rgba(192,132,252,0.11)');
    sg.addColorStop(0.5, 'rgba(147,51,234,0.06)');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(cx, cy, pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Floating Amethyst & Silver Choir Motes (clipped inside cruciform silhouette)
  ctx.save();
  for (const p of CHOIR_MOTES) {
    const py = ((p.y - tick * p.speed) % 340 + 340) % 340 + 34;
    const px = p.x + Math.sin(tick * 0.04 + p.phase) * 4;
    if (!isInsideCathedralShell(Math.floor(px / TILE_SIZE), Math.floor(py / TILE_SIZE))) continue;
    ctx.globalAlpha = 0.28 + 0.3 * Math.sin(tick * 0.08 + p.phase);
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.floor(px), Math.floor(py), 2, 2);
  }
  ctx.restore();

  // 4. Active Harmonic Shockwaves
  ctx.save();
  for (let i = activeCathedralWaves.length - 1; i >= 0; i--) {
    const wave = activeCathedralWaves[i];
    wave.radius += 2.6;
    wave.alpha = Math.max(0, 1 - wave.radius / wave.maxRadius);

    ctx.strokeStyle = wave.color;
    ctx.globalAlpha = wave.alpha;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(wave.x, wave.y, Math.max(1, wave.radius * 0.65), 0, Math.PI * 2);
    ctx.stroke();

    if (wave.alpha > 0.2) {
      drawPixelText(
        ctx,
        wave.text,
        Math.floor(wave.x),
        Math.floor(wave.y - 20 - (1 - wave.alpha) * 14),
        P.goldHi,
        1,
        'center'
      );
    }

    if (wave.radius >= wave.maxRadius) {
      activeCathedralWaves.splice(i, 1);
    }
  }
  ctx.restore();
}
