import type { Dir } from './types';
import { TILE_SIZE } from './sprites';
import { drawNpcCharacterOverworld } from './npcCharacterSprites';
import { drawPixelText } from './devScene';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';
import type { TowerProp } from './towerScene';
import type { LoungeSkyView } from '../game/towerSystems';

export type { LoungeSkyView };

export const TOWER_LOUNGE_COLS = 15;
export const TOWER_LOUNGE_ROWS = 14;
export const TOWER_LOUNGE_SPAWN: { x: number; y: number; dir: Dir } = { x: 7, y: 11, dir: 'up' };
export const TOWER_LOUNGE_FRAME_BG = '#0f172a';

export type LoungeFxKind = 'brew' | 'latios' | 'rest' | 'music' | 'vista';

let loungeFxTimer = 0;
let loungeFxMax = 84;
let loungeFxKind: LoungeFxKind = 'brew';
let loungeFxText = '';
let loungeLatiosBlessingTimer = 0;
let loungeSkyView: LoungeSkyView = 'sunset';

export function setTowerLoungeSkyView(mode: LoungeSkyView) {
  loungeSkyView = mode;
}

export function getTowerLoungeSkyView(): LoungeSkyView {
  return loungeSkyView;
}

export function triggerTowerLoungeFx(kind: LoungeFxKind, text?: string) {
  loungeFxKind = kind;
  loungeFxMax = kind === 'latios' || kind === 'rest' ? 92 : 76;
  loungeFxTimer = loungeFxMax;
  if (kind === 'latios') loungeLatiosBlessingTimer = 96;
  loungeFxText =
    text ||
    (kind === 'latios'
      ? 'EON BLESSING!'
      : kind === 'rest'
        ? 'PARTY RESTED!'
        : kind === 'music'
          ? 'LO-FI ON AIR!'
          : kind === 'vista'
            ? 'SKYLINE SCAN!'
            : 'SPEED BREW!');
}

// Luxury Stratosphere Penthouse Palette
const C_INK = '#0f172a';
const C_COBALT_DEEP = '#172554';
const C_COBALT = '#1d4ed8';
const C_COBALT_LIT = '#3b82f6';
const C_SKY_CYAN = '#38bdf8';
const C_SKY_PALE = '#bae6fd';
const C_PEARL = '#f1f5f9';
const C_PLINTH = '#475569';
const C_GOLD = '#eab308';
const C_GOLD_LIT = '#fef08a';
const C_AMBER = '#f59e0b';
const C_WALNUT_DARK = '#3b1d0c';
const C_WALNUT = '#6b3416';
const C_WOOD_A = '#9c6638';
const C_WOOD_B = '#8e5a2e';
const C_WOOD_C = '#a87242';
const C_WOOD_GROOVE = '#683f1d';
const C_SLATE_DARK = '#0b1222';
const C_WHITE = '#f8fafc';
const C_GREEN = '#10b981';

export const LOUNGE_LATIOS_HIT_ZONE = {
  xMin: 10,
  xMax: 12,
  yMin: 3,
  yMax: 4,
  cx: 11 * TILE_SIZE + TILE_SIZE / 2,
  cy: 3 * TILE_SIZE + TILE_SIZE,
};

export function isTowerLoungeLatiosHit(tx: number, ty: number, worldX: number, worldY: number): boolean {
  const z = LOUNGE_LATIOS_HIT_ZONE;
  return (
    (tx >= z.xMin && tx <= z.xMax && ty >= z.yMin && ty <= z.yMax) ||
    Math.hypot(worldX - z.cx, worldY - z.cy) <= 24
  );
}

export const TOWER_LOUNGE_PROPS: TowerProp[] = [
  {
    id: 'lounge-bar',
    kind: 'npc',
    x: 1,
    y: 3,
    w: 4,
    h: 2,
    target: { type: 'event', name: 'lounge-bar' },
    label: 'Barista Vera',
    style: 'lounge-bar',
    labelLift: 0.35,
    hint: 'Order Executive Speed Brews or Sky Berry Matcha',
  },
  {
    id: 'lounge-latios',
    kind: 'npc',
    x: 10,
    y: 3,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'lounge-latios' },
    label: 'Latios (Eon)',
    style: 'lounge-latios',
    labelLift: -0.65,
    hint: 'Eon Jet-Stream Blessing, Follow Partner or 2v2 Sky Spar',
  },
  {
    id: 'lounge-sofa',
    kind: 'prop',
    x: 5,
    y: 7,
    w: 5,
    h: 2,
    target: { type: 'event', name: 'lounge-sofa' },
    label: 'VIP Cloud Sofa',
    style: 'lounge-sofa',
    labelLift: 0.35,
    hint: 'Rest Party & Boost All Partner Bond on VIP Sofas',
  },
  {
    id: 'lounge-telescope',
    kind: 'prop',
    x: 1,
    y: 8,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'lounge-telescope' },
    label: 'Sky Telescope',
    style: 'lounge-telescope',
    labelLift: 0.35,
    hint: 'Scan Zulfan’s Town & Overworld Swarms from 6F',
  },
  {
    id: 'lounge-jukebox',
    kind: 'prop',
    x: 12,
    y: 8,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'lounge-jukebox' },
    label: 'Hi-Fi Vinyl',
    style: 'lounge-jukebox',
    labelLift: 0.35,
    hint: 'Stream Penthouse Chiptune Radio & Buena’s Show',
  },
  {
    id: 'lounge-exit',
    kind: 'exit',
    x: 7,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'lounge-exit' },
    label: 'Spire Lobby (1F)',
    style: 'lounge-exit',
    labelLift: 0.15,
    hint: 'Ride the Sky Lift back down to Silph Spire Lobby',
  },
];

// Collision Matrix (0 = walkable, 1 = blocked) — 15 cols × 14 rows
export const TOWER_LOUNGE_COLLISION = new Uint8Array(TOWER_LOUNGE_COLS * TOWER_LOUNGE_ROWS).fill(0);
const lIdx = (x: number, y: number) => y * TOWER_LOUNGE_COLS + x;

function markLoungeSolid(x: number, y: number, w: number, h: number) {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const tx = x + dx;
      const ty = y + dy;
      if (tx >= 0 && tx < TOWER_LOUNGE_COLS && ty >= 0 && ty < TOWER_LOUNGE_ROWS) {
        TOWER_LOUNGE_COLLISION[lIdx(tx, ty)] = 1;
      }
    }
  }
}

for (let x = 0; x < TOWER_LOUNGE_COLS; x++) {
  TOWER_LOUNGE_COLLISION[lIdx(x, 0)] = 1;
  TOWER_LOUNGE_COLLISION[lIdx(x, 1)] = 1;
  TOWER_LOUNGE_COLLISION[lIdx(x, TOWER_LOUNGE_ROWS - 1)] = 1;
}
for (let y = 0; y < TOWER_LOUNGE_ROWS; y++) {
  TOWER_LOUNGE_COLLISION[lIdx(0, y)] = 1;
  TOWER_LOUNGE_COLLISION[lIdx(TOWER_LOUNGE_COLS - 1, y)] = 1;
}
// Walkable South Glass Sky-Lift Threshold at (7, 13)
TOWER_LOUNGE_COLLISION[lIdx(7, TOWER_LOUNGE_ROWS - 1)] = 0;

// Solid Lounge Stations (zero overlap, wide open walkways on rows 2, 5..6, 10..12, cols 3..4 & 10..11)
markLoungeSolid(1, 3, 4, 2);   // Executive Espresso Bar & Barista Vera
markLoungeSolid(10, 3, 3, 2);  // Latios Celestial Marble Balcony Perch
markLoungeSolid(5, 7, 5, 2);   // Royal Cobalt Velvet VIP Sofas & Coffee Table
markLoungeSolid(1, 8, 2, 2);   // Stratosphere Brass Telescope Deck
markLoungeSolid(12, 8, 2, 2);  // Goldenrod Hi-Fi Vinyl & Radio Deck

// Crisp Gen-4 Barista Vera Pixel Matrix (12×15)
const BARISTA_SPRITE = [
  '....kkkk....',
  '...kppppk...',
  '..kppppppk..',
  '..kpffffpk..',
  '..kfefkfek..',
  '...kffffk...',
  '..kkwwwwkk..',
  '.kbbwrrwbbk.',
  '.kbbwwwwbbk.',
  '.kffwwwwffk.',
  '..kkwwwwkk..',
  '...kwwwwk...',
  '...kbbbbk...',
  '...k.kk.k...',
  '...kk..kk...',
];

const BARISTA_PAL: Record<string, string> = {
  k: '#0f172a',
  p: '#3b1d0c', // Deep espresso hair
  f: '#fde2c4', // Skin tone
  e: '#1e293b', // Eyes
  w: '#f8fafc', // Crisp white barista apron/shirt
  r: '#dc2626', // Crimson bowtie
  b: '#1e3a8a', // Silph cobalt waistcoat/vest
};

function drawPixelMatrix(
  ctx: CanvasRenderingContext2D,
  matrix: string[],
  palette: Record<string, string>,
  ox: number,
  oy: number
) {
  for (let r = 0; r < matrix.length; r++) {
    const row = matrix[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(ox + c, oy + r, 1, 1);
    }
  }
}

function drawPanoramicWindow(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = C_INK;
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  // Stratosphere sunset-to-cobalt twilight sky gradient
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.45, '#1d4ed8');
  grad.addColorStop(0.78, '#38bdf8');
  grad.addColorStop(1, '#fbbf24');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // Distant silhouettes of high-rise sky spires along horizon
  ctx.fillStyle = 'rgba(30, 58, 138, 0.55)';
  ctx.fillRect(x + 4, y + h - 5, 5, 5);
  ctx.fillRect(x + 12, y + h - 7, 4, 7);
  ctx.fillRect(x + w - 15, y + h - 6, 5, 6);
  ctx.fillRect(x + w - 7, y + h - 4, 4, 4);

  // Subtle brass window mullions
  ctx.fillStyle = 'rgba(248, 250, 252, 0.25)';
  ctx.fillRect(x, y, w, 1);
  ctx.fillStyle = '#334155';
  const thirds = Math.floor(w / 3);
  ctx.fillRect(x + thirds, y, 1, h);
  ctx.fillRect(x + thirds * 2, y, 1, h);
}

function drawEspressoBar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  // Ground shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.fillRect(x + 2, y + 4, w - 2, h - 1);

  // Back Espresso Credenza & Barista Standing Space
  ctx.fillStyle = C_WALNUT_DARK;
  ctx.fillRect(x + 2, y, w - 4, 12);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 4, y + 1, w - 8, 1);

  // Barista Vera is now rendered live via Digimon DS Character NPC (`npc_char_24`) in renderTowerLoungeAnimations!

  // Curved Carrara Marble & Walnut Front Bar Counter
  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y + 9, w, h - 9);
  ctx.fillStyle = C_PEARL;
  ctx.fillRect(x + 1, y + 10, w - 2, 8);
  ctx.fillStyle = C_WHITE;
  ctx.fillRect(x + 2, y + 11, w - 4, 2);
  ctx.fillStyle = C_WALNUT;
  ctx.fillRect(x + 1, y + 18, w - 2, h - 19);
  ctx.fillStyle = C_WALNUT_DARK;
  ctx.fillRect(x + 2, y + 24, w - 4, 6);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 3, y + 19, w - 6, 1.5);

  // Gleaming Brass Espresso Machine (left side)
  ctx.fillStyle = C_INK;
  ctx.fillRect(x + 4, y + 2, 16, 11);
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 5, y + 3, 14, 9);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 6, y + 4, 12, 3);
  ctx.fillStyle = C_SKY_CYAN;
  ctx.fillRect(x + 8, y + 8, 3, 2);
  ctx.fillStyle = C_GREEN;
  ctx.fillRect(x + 13, y + 8, 3, 2);

  // Glass Pastry Dome & Steaming Ceramic Mugs (right side)
  ctx.fillStyle = C_SKY_PALE;
  ctx.fillRect(x + 44, y + 6, 14, 7);
  ctx.fillStyle = '#f472b6'; // Poké-Puffs inside dome
  ctx.fillRect(x + 46, y + 9, 4, 3);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(x + 52, y + 9, 4, 3);
  ctx.fillStyle = C_WHITE;
  ctx.fillRect(x + 21, y + 12, 4, 4);
  ctx.fillRect(x + 38, y + 12, 4, 4);
}

function drawLatiosPerch(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  // Soft shadow under recessed sapphire pedestal
  ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
  ctx.fillRect(x + 2, y + 4, w - 2, h);

  // Recessed Deep Sapphire & Brushed-Gold Eon Viewing Pedestal (3x2)
  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.fillRect(x + 2, y + 2, w - 4, h - 5);
  // Chamfered upper cobalt inlay apron
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(x + 4, y + 4, w - 8, h - 10);
  // Lower beveled marble riser edge
  ctx.fillStyle = '#93c5fd';
  ctx.fillRect(x + 2, y + h - 4, w - 4, 1);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(x + 2, y + h - 3, w - 4, 1.5);

  // Glowing Celestial Sapphire Ring + Golden Eon Wing Emblem on Dais Center
  const cx = x + Math.floor(w / 2);
  const cy = y + Math.floor(h / 2) - 1;
  ctx.fillStyle = C_GOLD;
  ctx.beginPath();
  ctx.arc(cx, cy, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f2557';
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_SKY_CYAN;
  ctx.beginPath();
  ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
  ctx.fill();
  // Eon Wing V-crest inside medallion
  ctx.fillStyle = C_GOLD_LIT;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 5);
  ctx.lineTo(cx + 5, cy + 3);
  ctx.lineTo(cx, cy + 1);
  ctx.lineTo(cx - 5, cy + 3);
  ctx.closePath();
  ctx.fill();

  // Four glowing sapphire corner beacons
  for (const [bx, by] of [
    [x + 3, y + 2],
    [x + w - 6, y + 2],
    [x + 3, y + h - 7],
    [x + w - 6, y + h - 7],
  ]) {
    ctx.fillStyle = C_INK;
    ctx.fillRect(bx, by, 3, 4);
    ctx.fillStyle = C_GOLD;
    ctx.fillRect(bx + 0.5, by + 2, 2, 2);
    ctx.fillStyle = C_SKY_PALE;
    ctx.fillRect(bx + 0.5, by + 0.5, 2, 2);
  }
}

function drawVipSofaSuite(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.fillRect(x + 2, y + 3, w - 2, h);

  // Left Tufted Cobalt Velvet Armchair (walnut arms + gold studs)
  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y + 3, 18, h - 6);
  ctx.fillStyle = C_WALNUT;
  ctx.fillRect(x + 1, y + 4, 4, h - 8);
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.fillRect(x + 4, y + 4, 13, h - 8);
  ctx.fillStyle = C_COBALT_LIT;
  ctx.fillRect(x + 6, y + 6, 10, h - 12);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 8, y + 11, 4, 6);
  ctx.fillRect(x + 2, y + 6, 1, 1);
  ctx.fillRect(x + 2, y + h - 8, 1, 1);

  // Right Tufted Cobalt Velvet Armchair
  ctx.fillStyle = C_INK;
  ctx.fillRect(x + w - 18, y + 3, 18, h - 6);
  ctx.fillStyle = C_WALNUT;
  ctx.fillRect(x + w - 5, y + 4, 4, h - 8);
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.fillRect(x + w - 17, y + 4, 13, h - 8);
  ctx.fillStyle = C_COBALT_LIT;
  ctx.fillRect(x + w - 16, y + 6, 10, h - 12);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + w - 12, y + 11, 4, 6);
  ctx.fillRect(x + w - 3, y + 6, 1, 1);
  ctx.fillRect(x + w - 3, y + h - 8, 1, 1);

  // Top Wide Cobalt Velvet Loveseat Sofa (with diamond cushion buttons & walnut trim)
  ctx.fillStyle = C_INK;
  ctx.fillRect(x + 20, y, w - 40, 12);
  ctx.fillStyle = C_WALNUT;
  ctx.fillRect(x + 21, y + 1, w - 42, 2);
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.fillRect(x + 21, y + 3, w - 42, 8);
  ctx.fillStyle = C_COBALT_LIT;
  ctx.fillRect(x + 23, y + 5, w - 46, 6);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 26, y + 4, 6, 4);
  ctx.fillRect(x + w - 32, y + 4, 6, 4);
  ctx.fillStyle = C_SKY_PALE;
  ctx.fillRect(x + 39, y + 7, 2, 1.5);

  // Low Marble & Brass Executive Coffee Table (center)
  ctx.fillStyle = C_INK;
  ctx.fillRect(x + 22, y + 14, w - 44, 15);
  ctx.fillStyle = C_PEARL;
  ctx.fillRect(x + 23, y + 15, w - 46, 12);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 23, y + 26, w - 46, 2);
  // Pour-over carafe, Tiered Poké-Puff stand & glowing mini table lamp
  ctx.fillStyle = C_WALNUT;
  ctx.fillRect(x + 26, y + 18, 6, 6);
  ctx.fillStyle = C_SKY_PALE;
  ctx.fillRect(x + 27, y + 17, 4, 2);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x + 36, y + 18, 8, 6);
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(x + 37, y + 19, 3, 2.5);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 40, y + 19, 3, 2.5);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 38, y + 21, 4, 2);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(x + 48, y + 17, 5, 5);
}

function drawTelescopeDeck(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const cx = x + Math.floor(w / 2);
  const cy = y + Math.floor(h / 2);

  // Brass circular observation pad with compass-rose ticks
  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.beginPath();
  ctx.arc(cx + 1, cy + 2, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_INK;
  ctx.beginPath();
  ctx.arc(cx, cy, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.beginPath();
  ctx.arc(cx, cy, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C_GOLD;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(cx - 0.5, cy - 12, 1, 2);
  ctx.fillRect(cx - 0.5, cy + 10, 1, 2);
  ctx.fillRect(cx - 12, cy - 0.5, 2, 1);
  ctx.fillRect(cx + 10, cy - 0.5, 2, 1);

  // Tripod & Angled Brass Stratosphere Telescope
  ctx.fillStyle = C_INK;
  ctx.fillRect(cx - 5, cy + 4, 2, 6);
  ctx.fillRect(cx + 3, cy + 4, 2, 6);
  ctx.fillRect(cx - 1, cy + 1, 2, 8);
  // Optical tube + eyepiece
  ctx.fillStyle = C_INK;
  ctx.fillRect(cx - 9, cy - 6, 18, 7);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(cx - 8, cy - 5, 16, 5);
  ctx.fillStyle = C_COBALT;
  ctx.fillRect(cx - 3, cy - 5, 6, 5);
  ctx.fillStyle = C_SKY_PALE;
  ctx.fillRect(cx - 8, cy - 4, 2, 3);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(cx + 6, cy - 4, 2, 3);
}

function drawVinylHiFiDeck(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.fillRect(x + 2, y + 3, w - 2, h);

  // Midnight-Cobalt & Walnut Audiophile Cabinet (2x2)
  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C_WALNUT;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = C_SLATE_DARK;
  ctx.fillRect(x + 2, y + 2, w - 4, 15);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 2, y + 17, w - 4, 1.5);

  // Grooved Vinyl Platter
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.arc(x + 12, y + 9, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.arc(x + 12, y + 9, 4.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = C_AMBER;
  ctx.beginPath();
  ctx.arc(x + 12, y + 9, 2, 0, Math.PI * 2);
  ctx.fill();
  // Tonearm & glowing amp dial
  ctx.fillStyle = C_PEARL;
  ctx.fillRect(x + 21, y + 4, 2, 9);
  ctx.fillStyle = C_SKY_CYAN;
  ctx.fillRect(x + 25, y + 5, 3, 7);

  // Twin Lower Hi-Fi Speakers with Silph cobalt rings
  for (const sx of [x + 4, x + 18]) {
    ctx.fillStyle = C_INK;
    ctx.fillRect(sx, y + 20, 10, 9);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(sx + 1, y + 21, 8, 7);
    ctx.fillStyle = C_COBALT;
    ctx.fillRect(sx + 2, y + 22, 6, 5);
    ctx.fillStyle = C_GOLD;
    ctx.fillRect(sx + 3, y + 23, 4, 3);
  }
}

function drawCornerLoungePalm(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Compact ornate potted gold-rim indoor palm sitting cleanly on the south wall ledge
  ctx.fillStyle = C_INK;
  ctx.fillRect(px + 2, py + 2, 12, 10);
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.fillRect(px + 3, py + 3, 10, 8);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(px + 2, py + 2, 12, 2);
  // Lush layered emerald fronds above planter
  ctx.fillStyle = C_INK;
  ctx.fillRect(px + 1, py - 8, 14, 10);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(px + 2, py - 7, 12, 8);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(px + 4, py - 9, 8, 5);
  ctx.fillRect(px + 1, py - 5, 4, 4);
  ctx.fillRect(px + 11, py - 5, 4, 4);
  ctx.fillStyle = '#86efac';
  ctx.fillRect(px + 6, py - 8, 4, 2);
}

function drawWallPlaque(ctx: CanvasRenderingContext2D, x: number, y: number, accent: string) {
  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y, 12, 8);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 1, y + 1, 10, 6);
  ctx.fillStyle = '#0f2557';
  ctx.fillRect(x + 2, y + 2, 8, 4);
  ctx.fillStyle = accent;
  ctx.fillRect(x + 4, y + 3, 4, 2);
}

export function createTowerLoungeBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = TOWER_LOUNGE_COLS * TILE_SIZE;
  canvas.height = TOWER_LOUNGE_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d')!;
  const midX = Math.floor(canvas.width / 2);

  // 1. Warm Luxury Herringbone Walnut-Amber Parquet Flooring
  for (let ty = 2; ty < TOWER_LOUNGE_ROWS - 1; ty++) {
    for (let tx = 1; tx < TOWER_LOUNGE_COLS - 1; tx++) {
      const px = tx * TILE_SIZE;
      const py = ty * TILE_SIZE;
      const tone = (tx + ty) % 3;
      ctx.fillStyle = tone === 0 ? C_WOOD_A : tone === 1 ? C_WOOD_B : C_WOOD_C;
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      // Warm wood plank grooves
      ctx.fillStyle = C_WOOD_GROOVE;
      ctx.fillRect(px, py + 7, TILE_SIZE, 1);
      ctx.fillRect(px, py + 15, TILE_SIZE, 1);
      ctx.fillRect(px + ((ty % 2) * 8), py, 1, 7);
      ctx.fillRect(px + (((ty + 1) % 2) * 8), py + 8, 1, 7);
    }
  }

  // Perimeter walnut-and-brass floor inlay border (purely floor graphic — 0 collision)
  ctx.strokeStyle = C_WALNUT_DARK;
  ctx.lineWidth = 2;
  ctx.strokeRect(TILE_SIZE + 2, 2 * TILE_SIZE + 2, (TOWER_LOUNGE_COLS - 2) * TILE_SIZE - 4, (TOWER_LOUNGE_ROWS - 3) * TILE_SIZE - 4);
  ctx.strokeStyle = 'rgba(234, 179, 8, 0.42)';
  ctx.lineWidth = 1;
  ctx.strokeRect(TILE_SIZE + 4.5, 2 * TILE_SIZE + 4.5, (TOWER_LOUNGE_COLS - 2) * TILE_SIZE - 9, (TOWER_LOUNGE_ROWS - 3) * TILE_SIZE - 9);

  // Soft 2.5D Perimeter Ambient Occlusion
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, (TOWER_LOUNGE_COLS - 2) * TILE_SIZE, 4);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, 3, (TOWER_LOUNGE_ROWS - 3) * TILE_SIZE);
  ctx.fillRect((TOWER_LOUNGE_COLS - 1) * TILE_SIZE - 3, 2 * TILE_SIZE, 3, (TOWER_LOUNGE_ROWS - 3) * TILE_SIZE);

  // 2. Royal Cobalt & Gold Celestial Lounge Carpet (x: 4..10, y: 6..10)
  const carpX = 4 * TILE_SIZE;
  const carpY = 6 * TILE_SIZE;
  const carpW = 7 * TILE_SIZE;
  const carpH = 5 * TILE_SIZE;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
  ctx.fillRect(carpX + 2, carpY + 2, carpW, carpH);
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.fillRect(carpX, carpY, carpW, carpH);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(carpX + 2, carpY + 2, carpW - 4, carpH - 4);
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(carpX + 4, carpY + 4, carpW - 8, carpH - 8);
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.48)';
  ctx.lineWidth = 1;
  ctx.strokeRect(carpX + 7.5, carpY + 7.5, carpW - 15, carpH - 15);
  // Gold corner tassels
  for (const [tx, ty] of [
    [carpX + 5, carpY + 5],
    [carpX + carpW - 8, carpY + 5],
    [carpX + 5, carpY + carpH - 8],
    [carpX + carpW - 8, carpY + carpH - 8],
  ]) {
    ctx.fillStyle = C_GOLD_LIT;
    ctx.fillRect(tx, ty, 3, 3);
  }

  // Woven Gold-Trimmed Poké Ball Star Medallion on South Carpet Center
  const medY = carpY + carpH - 12;
  ctx.fillStyle = C_GOLD;
  ctx.beginPath();
  ctx.arc(midX, medY, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d4ed8';
  ctx.beginPath();
  ctx.arc(midX, medY, 7.5, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(midX, medY, 7.5, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = C_INK;
  ctx.fillRect(midX - 7.5, medY - 1, 15, 2);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.beginPath();
  ctx.arc(midX, medY, 2.6, 0, Math.PI * 2);
  ctx.fill();

  // Walkable Elevator Welcome Runner leading to South Sky-Lift
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.fillRect(6 * TILE_SIZE + 4, 11 * TILE_SIZE, 2 * TILE_SIZE + 8, 2 * TILE_SIZE);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(6 * TILE_SIZE + 4, 11 * TILE_SIZE, 1.5, 2 * TILE_SIZE);
  ctx.fillRect(9 * TILE_SIZE - 5.5, 11 * TILE_SIZE, 1.5, 2 * TILE_SIZE);
  ctx.fillStyle = 'rgba(254, 240, 138, 0.32)';
  ctx.fillRect(7 * TILE_SIZE + 4, 11 * TILE_SIZE, 8, 2 * TILE_SIZE);

  // 3. Panoramic Stratosphere North Wall (y: 0..31px)
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.fillRect(0, 0, canvas.width, 5);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(16, 4, canvas.width - 32, 1);
  ctx.fillStyle = C_SLATE_DARK;
  ctx.fillRect(16, 5, canvas.width - 32, 22);
  ctx.fillStyle = C_PLINTH;
  ctx.fillRect(16, 27, canvas.width - 32, 4);
  ctx.fillStyle = C_INK;
  ctx.fillRect(16, 31, canvas.width - 32, 1);

  // Left & Right Sweeping Panoramic Cloud Windows
  drawPanoramicWindow(ctx, 20, 7, 58, 18);
  drawPanoramicWindow(ctx, 162, 7, 58, 18);
  // Wall-mounted Eon Starlight & Gold Disc Plaques framing the South Wall dado
  const bottomY = (TOWER_LOUNGE_ROWS - 1) * TILE_SIZE;
  drawWallPlaque(ctx, 52, bottomY + 3, C_SKY_CYAN);
  drawWallPlaque(ctx, canvas.width - 64, bottomY + 3, C_GOLD_LIT);

  // Center Penthouse Marquee: "SKY LOUNGE 6F"
  const domeW = 76;
  const domeX = midX - Math.floor(domeW / 2);
  ctx.fillStyle = C_INK;
  ctx.fillRect(domeX - 1, 2, domeW + 2, 28);
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.fillRect(domeX, 3, domeW, 26);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(domeX + 2, 4, domeW - 4, 1);
  ctx.fillStyle = C_SLATE_DARK;
  ctx.fillRect(domeX + 2, 13, domeW - 4, 14);
  ctx.fillStyle = C_SKY_CYAN;
  ctx.fillRect(domeX + 2, 13, domeW - 4, 1);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(domeX + 2, 26, domeW - 4, 1);
  // Golden Eon Wing Crest above text
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(midX - 10, 7, 7, 2);
  ctx.fillRect(midX + 3, 7, 7, 2);
  ctx.fillStyle = C_SKY_CYAN;
  ctx.fillRect(midX - 2, 6, 4, 5);
  drawPixelText(ctx, 'SKY LOUNGE 6F', midX, 18, C_GOLD_LIT, 1, 'center', '#0f172a');

  // 4. West, East & South Luxury Cutaway Walls
  ctx.fillStyle = C_INK;
  ctx.fillRect(0, 0, TILE_SIZE, canvas.height);
  ctx.fillRect(canvas.width - TILE_SIZE, 0, TILE_SIZE, canvas.height);
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.fillRect(2, 2, 11, canvas.height - 4);
  ctx.fillRect(canvas.width - 13, 2, 11, canvas.height - 4);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(14, 16, 1, canvas.height - 32);
  ctx.fillRect(canvas.width - 15, 16, 1, canvas.height - 32);

  // Warm Penthouse Wall Sconces
  for (const sy of [86, 152]) {
    for (const sx of [5, canvas.width - 11]) {
      ctx.fillStyle = C_INK;
      ctx.fillRect(sx, sy, 6, 10);
      ctx.fillStyle = C_GOLD;
      ctx.fillRect(sx + 1, sy + 1, 4, 8);
      ctx.fillStyle = C_GOLD_LIT;
      ctx.fillRect(sx + 2, sy + 3, 2, 4);
    }
  }

  // South Centered Glass Sky-Lift Return Door ("LOBBY")
  ctx.fillStyle = C_INK;
  ctx.fillRect(0, bottomY, canvas.width, TILE_SIZE);
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.fillRect(2, bottomY + 2, canvas.width - 4, 12);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(15, bottomY, canvas.width - 30, 1);

  for (const px of [96, 138]) {
    ctx.fillStyle = C_PLINTH;
    ctx.fillRect(px, bottomY, 6, 15);
    ctx.fillStyle = C_GOLD;
    ctx.fillRect(px + 2, bottomY + 3, 2, 8);
  }
  const doorX = 102;
  const doorW = 36;
  ctx.fillStyle = C_COBALT;
  ctx.fillRect(doorX, bottomY + 1, doorW, 14);
  ctx.fillStyle = C_SKY_CYAN;
  ctx.fillRect(doorX + 2, bottomY + 2, doorW - 4, 12);
  ctx.fillStyle = C_SKY_PALE;
  ctx.fillRect(doorX + 3, bottomY + 3, doorW - 6, 2);
  ctx.fillStyle = C_COBALT_DEEP;
  ctx.fillRect(doorX + 4, bottomY + 5, doorW - 8, 7);
  drawPixelText(ctx, 'LOBBY', midX, bottomY + 6, C_GOLD_LIT, 1, 'center', '#0f172a');

  // Re-stamp plaques & corner potted palms cleanly atop south wall trim (0 walkable tiles covered!)
  drawWallPlaque(ctx, 52, bottomY + 3, C_SKY_CYAN);
  drawWallPlaque(ctx, canvas.width - 64, bottomY + 3, C_GOLD_LIT);
  drawCornerLoungePalm(ctx, 18, bottomY + 2);
  drawCornerLoungePalm(ctx, canvas.width - 34, bottomY + 2);

  // 5. All 5 Executive Penthouse Stations
  drawEspressoBar(ctx, 1 * TILE_SIZE, 3 * TILE_SIZE, 4 * TILE_SIZE, 2 * TILE_SIZE);
  drawLatiosPerch(ctx, 10 * TILE_SIZE, 3 * TILE_SIZE, 3 * TILE_SIZE, 2 * TILE_SIZE);
  drawVipSofaSuite(ctx, 5 * TILE_SIZE, 7 * TILE_SIZE, 5 * TILE_SIZE, 2 * TILE_SIZE);
  drawTelescopeDeck(ctx, 1 * TILE_SIZE, 8 * TILE_SIZE, 2 * TILE_SIZE, 2 * TILE_SIZE);
  drawVinylHiFiDeck(ctx, 12 * TILE_SIZE, 8 * TILE_SIZE, 2 * TILE_SIZE, 2 * TILE_SIZE);

  return canvas;
}

export function renderTowerLoungeAnimations(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator
) {
  ctx.save();
  const midX = Math.floor((TOWER_LOUNGE_COLS * TILE_SIZE) / 2);

  // 1. Live Panoramic Skyline Backdrop + Drifting Clouds/Aurora/Stars inside Both Windows
  const drawPanoramicSkyLive = (wx: number, wy: number, ww: number, wh: number) => {
    const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    if (loungeSkyView === 'night') {
      grad.addColorStop(0, '#020617');
      grad.addColorStop(0.55, '#0f172a');
      grad.addColorStop(1, '#1e3a8a');
    } else if (loungeSkyView === 'aurora') {
      grad.addColorStop(0, '#04091a');
      grad.addColorStop(0.5, '#0f2942');
      grad.addColorStop(1, '#065f46');
    } else if (loungeSkyView === 'day') {
      grad.addColorStop(0, '#0284c7');
      grad.addColorStop(0.6, '#38bdf8');
      grad.addColorStop(1, '#bae6fd');
    } else {
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(0.45, '#1d4ed8');
      grad.addColorStop(0.78, '#38bdf8');
      grad.addColorStop(1, '#fbbf24');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(wx, wy, ww, wh);

    if (loungeSkyView === 'aurora') {
      for (let ax = 0; ax < ww; ax += 2) {
        const wave = Math.sin(tick * 0.06 + ax * 0.14) * 3;
        ctx.fillStyle = ax % 4 === 0 ? 'rgba(52, 211, 153, 0.42)' : 'rgba(56, 189, 248, 0.34)';
        ctx.fillRect(wx + ax, wy + 4 + wave, 2, 5);
      }
    }

    if (loungeSkyView === 'night' || loungeSkyView === 'aurora') {
      // Crescent moon & twinkling stars
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(wx + ww - 11, wy + 2, 4, 4);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(wx + ww - 10, wy + 2, 3, 3);
      if (Math.floor(tick / 16) % 2 === 0) {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(wx + 8, wy + 3, 1, 1);
        ctx.fillRect(wx + 29, wy + 5, 1, 1);
        ctx.fillRect(wx + ww - 18, wy + 3, 1, 1);
      } else {
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(wx + 16, wy + 2, 1, 1);
        ctx.fillRect(wx + 42, wy + 4, 1, 1);
      }
    } else {
      // Drifting clouds
      const c1 = wx + Math.floor((tick * 0.14) % (ww - 14));
      const c2 = wx + Math.floor(((tick * 0.09) + 26) % (ww - 12));
      ctx.fillStyle = loungeSkyView === 'day' ? 'rgba(255, 255, 255, 0.88)' : 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(c1, wy + 8, 12, 3);
      ctx.fillRect(c1 + 2, wy + 6, 7, 2);
      ctx.fillStyle = loungeSkyView === 'day' ? 'rgba(255, 255, 255, 0.76)' : 'rgba(254, 240, 138, 0.65)';
      ctx.fillRect(c2, wy + 12, 10, 2);
    }

    // Distant skyline spire silhouettes + lit city windows in night/sunset
    ctx.fillStyle = loungeSkyView === 'day' ? 'rgba(3, 105, 161, 0.45)' : 'rgba(15, 23, 42, 0.72)';
    ctx.fillRect(wx + 4, wy + wh - 5, 5, 5);
    ctx.fillRect(wx + 12, wy + wh - 7, 4, 7);
    ctx.fillRect(wx + ww - 15, wy + wh - 6, 5, 6);
    ctx.fillRect(wx + ww - 7, wy + wh - 4, 4, 4);
    if (loungeSkyView === 'night' || loungeSkyView === 'sunset') {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(wx + 13, wy + wh - 5, 1, 1);
      ctx.fillRect(wx + ww - 13, wy + wh - 4, 1, 1);
    }
    // Crisp mullions
    ctx.fillStyle = 'rgba(248, 250, 252, 0.25)';
    ctx.fillRect(wx, wy, ww, 1);
    ctx.fillStyle = '#334155';
    const thirds = Math.floor(ww / 3);
    ctx.fillRect(wx + thirds, wy, 1, wh);
    ctx.fillRect(wx + thirds * 2, wy, 1, wh);
  };
  drawPanoramicSkyLive(20, 7, 58, 18);
  drawPanoramicSkyLive(162, 7, 58, 18);

  // Subtle matching window light wash across the North Promenade floor
  const skyWashTop =
    loungeSkyView === 'night'
      ? 'rgba(56, 189, 248, 0.10)'
      : loungeSkyView === 'aurora'
        ? 'rgba(52, 211, 153, 0.16)'
        : loungeSkyView === 'day'
          ? 'rgba(186, 230, 253, 0.22)'
          : 'rgba(251, 191, 36, 0.18)';
  const beamGrad = ctx.createLinearGradient(0, 2 * TILE_SIZE, 0, 4 * TILE_SIZE);
  beamGrad.addColorStop(0, skyWashTop);
  beamGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = beamGrad;
  ctx.fillRect(18, 2 * TILE_SIZE, 64, 24);
  ctx.fillRect(158, 2 * TILE_SIZE, 64, 24);

  // 2. Live Digimon DS Barista Vera (npc_char_24 — Executive Lounge Hostess) behind Espresso Bar
  const barX = 1 * TILE_SIZE;
  const barY = 3 * TILE_SIZE;
  const veraStep = loungeFxTimer > 0 && loungeFxKind === 'brew' ? Math.floor(tick / 10) % 4 : 0;
  const drewVera = drawNpcCharacterOverworld(ctx, 'npc_char_24', 'down', veraStep, barX + 24, barY - 2, 1, true);
  if (!drewVera) {
    drawPixelMatrix(ctx, BARISTA_SPRITE, BARISTA_PAL, barX + 26, barY - 3);
  }
  // Redraw front Carrara marble bar counter lip cleanly in front of Vera's legs so she stands behind the bar
  ctx.fillStyle = C_INK;
  ctx.fillRect(barX, barY + 9, 4 * TILE_SIZE, 2 * TILE_SIZE - 9);
  ctx.fillStyle = C_PEARL;
  ctx.fillRect(barX + 1, barY + 10, 4 * TILE_SIZE - 2, 8);
  ctx.fillStyle = C_WHITE;
  ctx.fillRect(barX + 2, barY + 11, 4 * TILE_SIZE - 4, 2);
  ctx.fillStyle = C_WALNUT;
  ctx.fillRect(barX + 1, barY + 18, 4 * TILE_SIZE - 2, 2 * TILE_SIZE - 19);
  ctx.fillStyle = C_WALNUT_DARK;
  ctx.fillRect(barX + 2, barY + 24, 4 * TILE_SIZE - 4, 6);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(barX + 3, barY + 19, 4 * TILE_SIZE - 6, 1.5);
  ctx.fillStyle = C_WHITE;
  ctx.fillRect(barX + 21, barY + 12, 4, 4);
  ctx.fillRect(barX + 38, barY + 12, 4, 4);

  // 2b. Steaming Espresso Bar Mugs & VIP Coffee Table Carafe
  const steamRise = (tick * 0.42) % 8;
  const steamAlpha = Math.max(0, 0.75 - steamRise / 8);
  ctx.fillStyle = `rgba(248, 250, 252, ${steamAlpha.toFixed(2)})`;
  ctx.fillRect(1 * TILE_SIZE + 22 + Math.round(Math.sin(tick * 0.1) * 1.2), 3 * TILE_SIZE + 11 - steamRise, 2, 2);
  ctx.fillRect(1 * TILE_SIZE + 39 + Math.round(Math.cos(tick * 0.1) * 1.2), 3 * TILE_SIZE + 11 - ((steamRise + 4) % 8), 2, 2);
  ctx.fillRect(5 * TILE_SIZE + 28 + Math.round(Math.sin(tick * 0.12) * 1), 7 * TILE_SIZE + 16 - ((steamRise + 2) % 8), 2, 2);

  // Warm tabletop lamp glow on VIP Coffee Table
  const lampPulse = 0.14 + Math.sin(tick * 0.08) * 0.05;
  ctx.fillStyle = `rgba(254, 240, 138, ${lampPulse.toFixed(2)})`;
  ctx.beginPath();
  ctx.arc(5 * TILE_SIZE + 50, 7 * TILE_SIZE + 19, 10, 0, Math.PI * 2);
  ctx.fill();

  // 3. Animated PMD Latios (Eon Sky Guardian) at (11, 3..4)
  const lCx = LOUNGE_LATIOS_HIT_ZONE.cx;
  const floatY = Math.sin(tick * 0.09) * 2.2;
  const lCy = 4 * TILE_SIZE + 2 + floatY;

  const auraAlpha = 0.20 + Math.sin(tick * 0.09) * 0.08;
  const auraGrad = ctx.createRadialGradient(lCx, lCy - 4, 3, lCx, lCy - 4, 22);
  auraGrad.addColorStop(0, `rgba(56, 189, 248, ${(auraAlpha + 0.16).toFixed(2)})`);
  auraGrad.addColorStop(0.55, `rgba(250, 204, 21, ${(auraAlpha * 0.7).toFixed(2)})`);
  auraGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(lCx, lCy - 4, 22, 0, Math.PI * 2);
  ctx.fill();

  const latiosAnim = loungeLatiosBlessingTimer > 0 ? 'rearUp' : 'idle';
  if (loungeLatiosBlessingTimer > 0) loungeLatiosBlessingTimer--;
  const drawn = pmdAnimator?.draw(ctx, 'latios', latiosAnim, 'down', lCx, lCy + 6, tick, 0.76);
  if (!drawn) {
    // Crisp Eon fallback sprite if sheet still loading
    ctx.fillStyle = C_COBALT_LIT;
    ctx.fillRect(lCx - 6, lCy - 8, 12, 8);
    ctx.fillStyle = C_WHITE;
    ctx.fillRect(lCx - 4, lCy - 12, 8, 6);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(lCx - 1, lCy - 6, 2, 2);
  }

  // Orbiting Eon stardust glints around Latios
  const orb = tick * 0.07;
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(Math.round(lCx + Math.cos(orb) * 14), Math.round(lCy - 6 + Math.sin(orb) * 5), 2, 2);
  ctx.fillStyle = C_SKY_PALE;
  ctx.fillRect(Math.round(lCx - Math.cos(orb) * 14), Math.round(lCy - 4 - Math.sin(orb) * 5), 2, 2);

  // 4. Stratosphere Telescope Lens Starlight Glint (1..2, 8..9)
  if (Math.floor(tick / 14) % 2 === 0) {
    ctx.fillStyle = C_GOLD_LIT;
    ctx.fillRect(1 * TILE_SIZE + 8, 8 * TILE_SIZE + 10, 2, 2);
    ctx.fillStyle = C_WHITE;
    ctx.fillRect(1 * TILE_SIZE + 9, 8 * TILE_SIZE + 9, 1, 4);
  }

  // 5. Hi-Fi Vinyl Turntable Equalizer, Rotating Platter Glint & Floating Music Notes (12..13, 8..9)
  const jx = 12 * TILE_SIZE;
  const jy = 8 * TILE_SIZE;
  const vinylAngle = tick * 0.14;
  ctx.fillStyle = 'rgba(248, 250, 252, 0.45)';
  ctx.fillRect(
    Math.round(jx + 12 + Math.cos(vinylAngle) * 3.5),
    Math.round(jy + 9 + Math.sin(vinylAngle) * 3.5),
    1.5,
    1.5
  );
  for (let b = 0; b < 3; b++) {
    const bh = 2 + Math.floor(Math.abs(Math.sin(tick * 0.16 + b * 1.1)) * 5);
    ctx.fillStyle = b === 1 ? C_GOLD_LIT : C_SKY_CYAN;
    ctx.fillRect(jx + 24 + b * 2, jy + 13 - bh, 1.5, bh);
  }
  const noteRise = (tick * 0.38) % 14;
  ctx.fillStyle = `rgba(254, 240, 138, ${Math.max(0, 0.9 - noteRise / 14).toFixed(2)})`;
  ctx.fillRect(jx + 11 + Math.round(Math.sin(tick * 0.12) * 3), jy + 4 - noteRise, 2, 3);
  ctx.fillRect(jx + 13 + Math.round(Math.sin(tick * 0.12) * 3), jy + 3 - noteRise, 2, 1);

  // 6. Pulsing Down-Arrow Indicator above South Sky-Lift Return Door
  const arrowY = Math.floor(12 * TILE_SIZE + 9 + Math.sin(tick * 0.14) * 1.4);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(midX - 3, arrowY, 6, 1.5);
  ctx.fillRect(midX - 2, arrowY + 1.5, 4, 1.5);
  ctx.fillRect(midX - 1, arrowY + 3, 2, 1.5);

  // 7. Interactive Sky Lounge FX Burst
  if (loungeFxTimer > 0) {
    const progress = (loungeFxMax - loungeFxTimer) / Math.max(1, loungeFxMax);
    const alpha = Math.max(0, 1 - progress * 0.85);
    const fxX =
      loungeFxKind === 'latios'
        ? lCx
        : loungeFxKind === 'brew'
          ? 3 * TILE_SIZE
          : loungeFxKind === 'vista'
            ? 2 * TILE_SIZE
            : loungeFxKind === 'music'
              ? 13 * TILE_SIZE
              : midX;
    const fxY =
      loungeFxKind === 'latios' || loungeFxKind === 'brew'
        ? 4 * TILE_SIZE
        : 8 * TILE_SIZE;

    ctx.strokeStyle = `rgba(254, 240, 138, ${alpha.toFixed(2)})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(fxX, fxY, 6 + progress * 24, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 6; i++) {
      const ang = progress * 7 + (i * Math.PI) / 3;
      const r = 6 + progress * 18;
      ctx.fillStyle = i % 2 === 0 ? C_GOLD_LIT : C_SKY_CYAN;
      ctx.fillRect(Math.round(fxX + Math.cos(ang) * r), Math.round(fxY - progress * 12 + Math.sin(ang) * 8), 2, 2);
    }
    drawPixelText(ctx, loungeFxText, fxX, fxY - 16, C_GOLD_LIT, 1, 'center', '#0f172a');
    loungeFxTimer--;
  }

  ctx.restore();
}
