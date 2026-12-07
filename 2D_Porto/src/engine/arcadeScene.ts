import type { Dir } from './types';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';
import { drawPixelText } from './devScene';
import { drawNpcCharacterOverworld } from './npcCharacterSprites';

export const ARCADE_COLS = 19;
export const ARCADE_ROWS = 14;
export const ARCADE_SPAWN: { x: number; y: number; dir: Dir } = { x: 9, y: 12, dir: 'up' };

export interface ArcadePropTarget {
  type: 'event' | 'note' | 'place' | 'url';
  name?: string;
  text?: string;
  id?: string;
  href?: string;
}

export interface ArcadeProp {
  id: string;
  kind: 'prop' | 'npc' | 'exit';
  x: number;
  y: number;
  w: number;
  h: number;
  target: ArcadePropTarget;
  label: string;
  style: string;
  labelLift?: number;
  hint?: string;
  hideLabel?: boolean;
  door?: { x: number; y: number };
}

// Pseudo-random fast deterministic hash [0, 1)
function hashNoise(x: number, y: number, seed = 0): number {
  let r = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  r = Math.imul(r ^ (r >>> 13), 1274126177);
  return ((r ^ (r >>> 16)) >>> 0) / 4294967296;
}

function fill(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export type ArcadeEffectKind = 'win' | 'claw' | 'coin' | 'deoxys' | 'vending' | 'prize';

interface ArcadeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

let floatingArcadeFx: { text: string; color: string; x: number; y: number; timer: number } | null = null;
let highlightedArcadePropId: string | null = null;
let arcadeParticles: ArcadeParticle[] = [];
let arcadeVisualState = {
  hasHeuristicBadge: false,
  voltorbLevel: 1,
  clawGrabTimer: 0,
  clawGrabbing: false,
  clawTargetOffset: 0.5,
  slotsFever: false,
};

export function setHighlightedArcadeStation(propId: string | null) {
  highlightedArcadePropId = propId;
}

export function syncArcadeVisualState(patch: {
  hasHeuristicBadge?: boolean;
  voltorbLevel?: number;
  clawGrabbing?: boolean;
  slotsFever?: boolean;
}) {
  if (typeof patch.hasHeuristicBadge === 'boolean') {
    arcadeVisualState.hasHeuristicBadge = patch.hasHeuristicBadge;
  }
  if (typeof patch.voltorbLevel === 'number') {
    arcadeVisualState.voltorbLevel = Math.max(1, Math.min(8, Math.floor(patch.voltorbLevel)));
  }
  if (typeof patch.clawGrabbing === 'boolean') {
    arcadeVisualState.clawGrabbing = patch.clawGrabbing;
  }
  if (typeof patch.slotsFever === 'boolean') {
    arcadeVisualState.slotsFever = patch.slotsFever;
  }
}

export function triggerArcadeAnimation(
  text = 'GAME CORNER!',
  color = '#fde047',
  kind: ArcadeEffectKind = 'coin',
  propId?: string
) {
  const defaultPropByKind: Record<ArcadeEffectKind, string | undefined> = {
    win: 'voltorb-flip',
    claw: 'claw',
    coin: 'prize-kiosk',
    deoxys: 'robot',
    vending: 'vending',
    prize: 'prize-kiosk',
  };
  const resolvedId = propId || defaultPropByKind[kind];
  const prop = resolvedId ? ARCADE_PROPS.find((p) => p.id === resolvedId) : undefined;
  const totalW = ARCADE_COLS * 16;
  const rawX = prop ? (prop.x + prop.w / 2) * 16 : totalW / 2;
  const clampedX = Math.max(58, Math.min(totalW - 58, rawX));
  const startY = prop ? Math.max(28, prop.y * 16 - 8) : 78;

  floatingArcadeFx = {
    text,
    color,
    x: clampedX,
    y: startY,
    timer: 76,
  };

  if (kind === 'claw') {
    arcadeVisualState.clawGrabTimer = 68;
    arcadeVisualState.clawTargetOffset = 0.22 + Math.random() * 0.56;
  }

  const palette =
    kind === 'deoxys'
      ? ['#7df9ff', '#e879f9', '#c084fc', '#ffffff']
      : kind === 'vending'
        ? ['#38bdf8', '#f43f5e', '#facc15', '#ffffff']
        : kind === 'win'
          ? ['#4ade80', '#fde047', '#38bdf8', '#ffffff']
          : ['#fde047', '#f472b6', '#59f0d0', '#c084fc'];

  const originX = prop ? (prop.x + prop.w / 2) * 16 : totalW / 2;
  const originY = prop ? (prop.y + prop.h / 2) * 16 - 4 : 88;
  const count = kind === 'win' || kind === 'prize' || kind === 'claw' ? 18 : 12;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
    const speed = 0.55 + Math.random() * 1.15;
    arcadeParticles.push({
      x: originX + (Math.random() - 0.5) * 8,
      y: originY + (Math.random() - 0.5) * 6,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.65,
      color: palette[i % palette.length],
      size: Math.random() < 0.35 ? 2 : 1.5,
      life: 28 + Math.floor(Math.random() * 20),
      maxLife: 48,
    });
  }
  if (arcadeParticles.length > 64) {
    arcadeParticles = arcadeParticles.slice(-64);
  }
}

// Color Palette for Classic DS Pokémon Game Corner
const C_DARK = '#1b1128';
const C_WALL_BG = '#43264c';
const C_WALL_PANEL = '#2b1634';
const C_FLOOR_TILE = '#321c3b';
const CONFETTI_COLORS = ['#fbbf24', '#f43f5e', '#38bdf8', '#fde047'];
const C_ROBOT_BODY = '#d5dde8';
const C_ROBOT_SHADOW = '#9aa8b8';
const C_ROBOT_CYAN = '#7df9ff';

export const DEOXYS_IMAGE_SRC =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAAALVBMVEUAAAAYGBg5UmJSUlJSlKxiOTlqxd5zOYtzc2qcYrS9amrFxdX/c0r/tJT///+ODjS3AAAAAXRSTlMAQObYZgAAAy5JREFUeNrt2W1v2kAQBOCby84Bk6X//+c2e17zIuRS22epUhkSyUmUeZhDMh8on3zyyb8WScfWX915YP/16u46TOA1gBCO7XcdI4jemiZA5GBDktcW6QDdfagRhdWbhaAA5BEOBFqrrV1aRJEQhHGAZDNQAUlmrQ0ECinUDuAXqAzKwBDfdrm0+v0NiRIBlLEB7NIASBJZDgjsZD/JszlMEIFyVHAxgSBZDgkJ0ASXeEg9xWoB+BEAdaXTTE53ihx9OPluk/2SOLLeHdcOZCQCI+vd4Vd3Asz+cfc69HoYev8kSBM6guh9qBYAgMsJHaiAghjSj+i3Cgcuvy7o/fFzUOCA/hL9KAGcYsEEJCGM6G+GUiACpxNd6kJrtWDfGyd6f6mtoZQUEP1kqbXtFvjUH8CcXrlfgDt6kaE8CygjBLqL8wACIWS6BtTWbBKweUACdAko+IpHp6KWNSbkhm0D8oToigDnBKJTUrVmk4DdAyLEuRPxN/XEhHwuO4HsP3/9PM7ZfwMKJOw4oQSoAOILrgymM6Ik7hgwA4z+M+F3YPsEuO4A8g7NrzPlcI0A9AjIJfiUrokMgAlQEjcChigIQDMgUfldqtk8YQuQ/w/6TRBcVIRiGQU4OxCZALcAMAiAuTwETgDlapI4CEAz9wAkRAIwMwllHyAm0PvZCbJAdLe2FyhUHjGa9zAIRBl9wIKcEIB5huglGLIgJ9QYkEHJvAJUAqsn1PsAlGUAsbZsEarh1r8I5IDV4b3/FbBHAHG9IXgasLyA2g+Iy4DVuNwU3IDe/3pEOSH4zUDeQp8AuZoeAWwEqhkkd70Abo8AynagQsquZ+ER4Ob+ReD+S4SwY4AmgEsAtRqodb5oZtAsLABYDdTW6uS0ZuAMYBFIYQ3Q6k9a9Jd3ALUaQG1Tsl/knwGUB6H+BQVkPfI2jBegcAYwATH6dr7vg57swSKAkkD0Nqs/sQBWBL2GfAfEhoytATC3vAFCSKKu6Ae0COAZ6ERk7dOXMF9yAXixVwFAXi8BOWFbEPULQGECOWF3yLIAzEtHBwnkpXAgUHAskK/W8FBiOTIAP5/sfvLJf5Tf1501spbpxLUAAAAASUVORK5CYII=';

let deoxysImg: HTMLImageElement | null = null;
if (typeof Image !== 'undefined') {
  deoxysImg = new Image();
  deoxysImg.src = DEOXYS_IMAGE_SRC;
}

export const ARCADE_PROPS: ArcadeProp[] = [
  {
    id: 'robot',
    kind: 'npc',
    x: 8,
    y: 4,
    w: 3,
    h: 3,
    target: { type: 'event', name: 'mancala' },
    label: 'Deoxys',
    style: 'deoxys',
    labelLift: 22,
    hint: 'Challenge Deoxys (Mancala or Cosmic 2v2)',
  },
  {
    id: 'Stone Muncher',
    kind: 'prop',
    x: 2,
    y: 2,
    w: 1,
    h: 2,
    target: {
      type: 'event',
      name: 'arcade-cabinet',
      text: 'Stone Muncher · High score: 48, set by DEOXYS. Cosmic supremacy.',
    },
    label: 'Stone Muncher',
    style: '#ff7a59',
    hideLabel: true,
  },
  {
    id: 'Kalah Kart',
    kind: 'prop',
    x: 4,
    y: 2,
    w: 1,
    h: 2,
    target: {
      type: 'event',
      name: 'arcade-cabinet',
      text: 'Kalah Kart · Out of order. Deoxys telepathically claims it warped space-time too hard.',
    },
    label: 'Kalah Kart',
    style: '#59f0d0',
    hideLabel: true,
  },
  {
    id: 'voltorb-flip',
    kind: 'prop',
    x: 6,
    y: 2,
    w: 1,
    h: 2,
    target: { type: 'event', name: 'arcade-voltorb' },
    label: 'Voltorb Flip',
    style: '#22c55e',
    labelLift: 16,
    hint: 'Play classic HGSS 5x5 Voltorb Flip',
    hideLabel: false,
  },
  {
    id: 'Pit Fighter',
    kind: 'prop',
    x: 12,
    y: 2,
    w: 1,
    h: 2,
    target: {
      type: 'event',
      name: 'arcade-cabinet',
      text: 'Pit Fighter · Every round so far has ended in a draw.',
    },
    label: 'Pit Fighter',
    style: '#ffd166',
    hideLabel: true,
  },
  {
    id: 'Alpha-Beta Blasters',
    kind: 'prop',
    x: 14,
    y: 2,
    w: 1,
    h: 2,
    target: {
      type: 'event',
      name: 'arcade-cabinet',
      text: 'Alpha-Beta Blasters · Prunes most enemies before they even spawn.',
    },
    label: 'Alpha-Beta Blasters',
    style: '#7cc8f2',
    hideLabel: true,
  },
  {
    id: 'prize-kiosk',
    kind: 'prop',
    x: 16,
    y: 2,
    w: 1,
    h: 2,
    target: { type: 'event', name: 'arcade-prize' },
    label: 'Prize Corner',
    style: 'prize-kiosk',
    labelLift: 16,
    hint: 'Redeem Coins for Riolu, Gible, Eevee, Porygon, TMs & Items',
    hideLabel: false,
  },
  {
    id: 'secret-poster',
    kind: 'prop',
    x: 3,
    y: 1,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'arcade-poster' },
    label: 'Lucky Poster',
    style: 'poster',
    labelLift: 14,
    hint: 'Inspect behind the Game Corner poster',
    hideLabel: true,
  },
  {
    id: 'scoreboard',
    kind: 'prop',
    x: 13,
    y: 1,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'scoreboard' },
    label: 'Scoreboard',
    style: 'scoreboard',
    labelLift: 18,
    hint: 'Check live Game Corner records & Rank',
    hideLabel: false,
  },
  {
    id: 'vending',
    kind: 'prop',
    x: 1,
    y: 6,
    w: 1,
    h: 2,
    target: { type: 'event', name: 'arcade-vending' },
    label: 'Vending',
    style: 'vending',
    labelLift: 16,
    hint: 'Buy Fresh Water, Soda Pop & Game Coins',
    hideLabel: false,
  },
  {
    id: 'slot-machine',
    kind: 'prop',
    x: 1,
    y: 9,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'arcade-slots' },
    label: '777 Slots',
    style: 'slots',
    labelLift: 18,
    hint: 'Spin the 3-Reel 777 Slot Machine Bank',
    hideLabel: false,
  },
  {
    id: 'claw',
    kind: 'prop',
    x: 15,
    y: 8,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'arcade-claw' },
    label: 'Claw Machine',
    style: 'claw',
    labelLift: 18,
    hint: 'Play Standard or VIP Golden Plush Crane',
    hideLabel: false,
  },
  {
    id: 'plant-l',
    kind: 'prop',
    x: 1,
    y: 12,
    w: 1,
    h: 1,
    target: { type: 'note', text: 'A plastic plant. Low maintenance, like a good heuristic.' },
    label: 'Plant',
    style: 'plant',
    hideLabel: true,
  },
  {
    id: 'plant-r',
    kind: 'prop',
    x: 17,
    y: 12,
    w: 1,
    h: 1,
    target: { type: 'note', text: 'Another plastic plant. It has seen many rematches.' },
    label: 'Plant',
    style: 'plant',
    hideLabel: true,
  },
  {
    id: 'exit',
    kind: 'exit',
    x: 9,
    y: 13,
    w: 1,
    h: 1,
    door: { x: 9, y: 13 },
    target: { type: 'place', id: 'town' },
    label: 'Exit',
    style: 'exit',
    hideLabel: true,
  },
];

// Base map grid: 14 rows, 19 cols
const ARCADE_GRID = [
  '###################',
  '###################',
  '#.................#',
  '#.................#',
  '#.................#',
  '#.................#',
  '#.................#',
  '#.................#',
  '#.................#',
  '#.................#',
  '#.................#',
  '#.................#',
  '#.................#',
  '#########.#########'
];

export const ARCADE_COLLISION: Uint8Array = new Uint8Array(ARCADE_COLS * ARCADE_ROWS);

// Initialize collision matrix from base grid
for (let y = 0; y < ARCADE_ROWS; y++) {
  for (let x = 0; x < ARCADE_COLS; x++) {
    if (ARCADE_GRID[y][x] === '#') {
      ARCADE_COLLISION[y * ARCADE_COLS + x] = 1;
    }
  }
}

// Mark props as solid
ARCADE_PROPS.forEach((prop) => {
  if (prop.kind === 'exit') return;
  for (let dy = 0; dy < prop.h; dy++) {
    for (let dx = 0; dx < prop.w; dx++) {
      const tx = prop.x + dx;
      const ty = prop.y + dy;
      if (tx >= 0 && tx < ARCADE_COLS && ty >= 0 && ty < ARCADE_ROWS) {
        ARCADE_COLLISION[ty * ARCADE_COLS + tx] = 1;
      }
    }
  }
});

// Render Goldenrod/Veilstone royal diamond carpet & aisle runners
function renderFloorTile(ctx: CanvasRenderingContext2D, tileX: number, tileY: number) {
  const px = tileX * 16;
  const py = tileY * 16;
  const checker = (tileX + tileY) % 2 === 0;
  fill(ctx, checker ? C_FLOOR_TILE : '#3b2147', px, py, 16, 16);

  // Subtle woven diamond lattice inside each carpet square
  fill(ctx, '#4f2c5b', px + 7, py + 2, 2, 2);
  fill(ctx, '#4f2c5b', px + 7, py + 12, 2, 2);
  fill(ctx, '#4f2c5b', px + 2, py + 7, 2, 2);
  fill(ctx, '#4f2c5b', px + 12, py + 7, 2, 2);
  fill(ctx, '#8b5e34', px + 7, py + 7, 2, 2);

  // Crimson-gold aisle runner down center doorway & cross aisle
  if (tileX === 9 && tileY >= 10 && tileY <= 12) {
    fill(ctx, '#d97706', px + 1, py, 14, 16);
    fill(ctx, '#7f1d1d', px + 2, py, 12, 16);
    fill(ctx, '#991b1b', px + 3, py, 10, 16);
    fill(ctx, '#fde047', px + 2, py + 4, 1, 2);
    fill(ctx, '#fde047', px + 13, py + 4, 1, 2);
  } else if (tileY === 9 && tileX >= 3 && tileX <= 14) {
    fill(ctx, '#d97706', px, py + 2, 16, 12);
    fill(ctx, '#6b1a33', px, py + 3, 16, 10);
    fill(ctx, '#fbbf24', px + 7, py + 7, 2, 2);
  }
}

// Render Game Corner wainscoted wall, Poké Ball + Coin emblems & neon marquee
function renderArcadeWall(ctx: CanvasRenderingContext2D) {
  const totalW = ARCADE_COLS * 16;
  fill(ctx, C_WALL_BG, 0, 0, totalW, 32);
  // Rich striped wallpaper panels
  for (let x = 0; x < totalW; x += 12) {
    fill(ctx, '#4f2d59', x, 0, 2, 20);
  }
  // Oak wainscoting lower band & brass dado rail
  fill(ctx, '#4a2518', 0, 20, totalW, 12);
  fill(ctx, '#78350f', 0, 22, totalW, 9);
  fill(ctx, '#fbbf24', 0, 20, totalW, 1);
  fill(ctx, '#d97706', 0, 21, totalW, 1);

  // Bulbs running across wall top
  for (let x = 4; x < totalW; x += 8) {
    fill(ctx, (x / 8) % 2 ? '#fde047' : '#f43f5e', x, 2, 2, 2);
  }

  // "GAME CORNER" marquee centered above Deoxys (fits cleanly before scoreboard at x=203)
  const signW = 88;
  const signX = Math.round((totalW - signW) / 2);
  fill(ctx, C_DARK, signX - 1, 4, signW + 2, 15);
  fill(ctx, '#b45309', signX, 5, signW, 13);
  fill(ctx, '#4c1d95', signX + 2, 6, signW - 4, 11);
  fill(ctx, '#fde047', signX + 2, 6, signW - 4, 1);
  drawPixelText(ctx, 'GAME CORNER', totalW / 2, 9, '#fef08a', 1, 'center', '#1b1128');

  // Left Mini Poké Ball emblem & Right Mini Coin emblem inside marquee frame
  const lx = signX + 5;
  fill(ctx, '#ef4444', lx, 8, 5, 3);
  fill(ctx, '#f8fafc', lx, 11, 5, 3);
  fill(ctx, C_DARK, lx, 10, 5, 1);
  fill(ctx, '#ffffff', lx + 2, 10, 1, 1);

  const rx = signX + signW - 10;
  fill(ctx, '#fbbf24', rx + 1, 8, 4, 6);
  fill(ctx, '#fef08a', rx, 9, 6, 4);
  fill(ctx, '#b45309', rx + 2, 9, 2, 4);

  // Neon side accents on far corners
  for (const [nx, col] of [
    [18, '#fbbf24'],
    [totalW - 30, '#38bdf8'],
  ] as [number, string][]) {
    fill(ctx, C_DARK, nx, 5, 12, 13);
    fill(ctx, col, nx + 1, 6, 10, 11);
    fill(ctx, C_DARK, nx + 3, 8, 6, 7);
    fill(ctx, '#fef08a', nx + 5, 10, 2, 3);
  }

  // Side oak/plum pillars
  for (let y = 2; y < ARCADE_ROWS; y++) {
    fill(ctx, C_WALL_PANEL, 0, y * 16, 16, 16);
    fill(ctx, C_WALL_PANEL, totalW - 16, y * 16, 16, 16);
  }
  fill(ctx, '#854d0e', 15, 32, 1, (ARCADE_ROWS - 3) * 16);
  fill(ctx, '#854d0e', totalW - 16, 32, 1, (ARCADE_ROWS - 3) * 16);

  // Bottom edge wall
  const bottomY = (ARCADE_ROWS - 1) * 16;
  fill(ctx, C_WALL_PANEL, 0, bottomY, totalW, 16);
  fill(ctx, '#854d0e', 0, bottomY, totalW, 1);
}

// Exit doorway mat
function renderExitMat(ctx: CanvasRenderingContext2D, prop: ArcadeProp) {
  const px = prop.x * 16;
  const py = prop.y * 16;
  fill(ctx, C_FLOOR_TILE, px, py, 16, 16);
  fill(ctx, '#991b1b', px + 1, py + 1, 14, 13);
  fill(ctx, '#dc2626', px + 2, py + 2, 12, 11);
  for (let i = 0; i < 4; i++) {
    fill(ctx, '#fef08a', px + 4 + i, py + 4 + i, 1, 2);
    fill(ctx, '#fef08a', px + 11 - i, py + 4 + i, 1, 2);
  }
}

// Center royal crimson/gold Poké Ball medallion rug
function renderCenterRug(ctx: CanvasRenderingContext2D) {
  fill(ctx, '#fbbf24', 112, 60, 80, 80);
  fill(ctx, '#881337', 114, 62, 76, 76);
  fill(ctx, '#be123c', 118, 66, 68, 68);
  // Gold corner filigree
  for (const [cx, cy] of [
    [118, 66],
    [182, 66],
    [118, 130],
    [182, 130],
  ]) {
    fill(ctx, '#fde047', cx, cy, 4, 4);
  }
  for (let x = 118; x < 186; x += 6) {
    fill(ctx, '#fde047', x, 63, 2, 1);
    fill(ctx, '#fde047', x, 136, 2, 1);
  }
  // Faint baked Poké Ball watermark on southern rug apron
  fill(ctx, '#9f1239', 142, 118, 20, 14);
  fill(ctx, '#e11d48', 144, 119, 16, 6);
  fill(ctx, '#fda4af', 144, 126, 16, 5);
  fill(ctx, '#fbbf24', 150, 124, 4, 3);
}

// Arcade cabinet with Goldenrod dome trim & cushioned stool edge
function renderArcadeCabinet(ctx: CanvasRenderingContext2D, prop: ArcadeProp) {
  const px = prop.x * 16;
  const py = prop.y * 16 - 10;
  const h = prop.h * 16 + 10;

  fill(ctx, 'rgba(0,0,0,0.35)', px + 2, py + h - 2, 14, 3);
  fill(ctx, C_DARK, px + 1, py, 14, h);
  fill(ctx, prop.style, px + 2, py + 1, 12, h - 2);
  fill(ctx, 'rgba(0,0,0,0.25)', px + 12, py + 1, 2, h - 2);

  // Marquee topper with warm gold cap
  fill(ctx, '#fff8ee', px + 3, py + 2, 10, 3);
  fill(ctx, prop.style, px + 5, py + 3, 6, 1);

  // CRT Screen
  fill(ctx, C_DARK, px + 3, py + 7, 10, 10);
  fill(ctx, '#14202c', px + 4, py + 8, 8, 8);
  for (let i = 0; i < 4; i++) {
    const col = CONFETTI_COLORS[Math.floor(hashNoise(prop.x, i, 3) * CONFETTI_COLORS.length)];
    fill(
      ctx,
      col,
      px + 5 + Math.floor(hashNoise(prop.x, i, 1) * 6),
      py + 9 + Math.floor(hashNoise(prop.x, i, 2) * 6),
      1,
      1
    );
  }
  fill(ctx, '#ffffff', px + 5, py + 9, 1, 1);

  // Control panel
  fill(ctx, C_DARK, px + 1, py + 18, 14, 5);
  fill(ctx, C_ROBOT_SHADOW, px + 2, py + 19, 12, 3);
  fill(ctx, '#e63946', px + 4, py + 18, 2, 2);
  fill(ctx, C_DARK, px + 5, py + 20, 1, 1);
  fill(ctx, '#ffd166', px + 8, py + 20, 2, 1);
  fill(ctx, '#59f0d0', px + 11, py + 20, 2, 1);

  // Coin slot door & plush red cabinet stool edge
  fill(ctx, C_DARK, px + 5, py + 27, 6, 5);
  fill(ctx, '#ff7a59', px + 7, py + 28, 2, 1);
  fill(ctx, '#78350f', px + 4, py + h - 3, 8, 3);
  fill(ctx, '#be123c', px + 5, py + h - 4, 6, 2);
}

// Velvet Poké Ball & TM Prize Showcase Counter
function renderPrizeShowcase(ctx: CanvasRenderingContext2D, prop: ArcadeProp) {
  const px = prop.x * 16;
  const py = prop.y * 16 - 10;
  const h = prop.h * 16 + 10;

  fill(ctx, 'rgba(0,0,0,0.38)', px + 1, py + h - 2, 15, 3);
  fill(ctx, C_DARK, px, py, 16, h);
  fill(ctx, '#9f1239', px + 1, py + 1, 14, h - 2);
  // Gold crown signage
  fill(ctx, '#fbbf24', px + 2, py + 2, 12, 4);
  fill(ctx, '#dc2626', px + 5, py + 3, 6, 2);
  // Glass vitrine displaying miniature Poké Ball, Coin & TM
  fill(ctx, C_DARK, px + 2, py + 8, 12, 13);
  fill(ctx, '#cffafe', px + 3, py + 9, 10, 11);
  // Poké Ball mini
  fill(ctx, '#ef4444', px + 4, py + 11, 3, 2);
  fill(ctx, '#ffffff', px + 4, py + 13, 3, 1);
  // Gold coin mini
  fill(ctx, '#f59e0b', px + 9, py + 11, 3, 3);
  // Velvet lower shelf & gold trim
  fill(ctx, '#fde047', px + 1, py + 22, 14, 1);
  fill(ctx, '#78350f', px + 2, py + 24, 12, h - 26);
  fill(ctx, '#fbbf24', px + 6, py + 28, 4, 2);
}

// 3-Reel 777 Slot Machine Bank (2 tiles wide x 2 tall)
function renderSlotBank(ctx: CanvasRenderingContext2D, prop: ArcadeProp) {
  const px = prop.x * 16;
  const py = prop.y * 16 - 10;
  const w = prop.w * 16;
  const h = prop.h * 16 + 10;

  fill(ctx, 'rgba(0,0,0,0.4)', px + 2, py + h - 2, w, 3);
  // Render twin slot machines side-by-side
  for (let i = 0; i < 2; i++) {
    const sx = px + i * 16;
    fill(ctx, C_DARK, sx + 1, py + 2, 13, h - 2);
    fill(ctx, '#b91c1c', sx + 2, py + 3, 11, h - 4);
    fill(ctx, '#fbbf24', sx + 2, py + 3, 11, 4);
    fill(ctx, '#fef08a', sx + 5, py + 4, 5, 2);
    // Reel glass window
    fill(ctx, C_DARK, sx + 3, py + 9, 9, 10);
    fill(ctx, '#fef9c3', sx + 4, py + 10, 7, 8);
    // Brass buttons + side lever
    fill(ctx, '#fbbf24', sx + 3, py + 21, 9, 3);
    fill(ctx, '#ef4444', sx + 4, py + 22, 2, 1);
    fill(ctx, '#38bdf8', sx + 7, py + 22, 2, 1);
    fill(ctx, '#22c55e', sx + 10, py + 22, 1, 1);
    // Side lever shaft + ball
    fill(ctx, '#94a3b8', sx + 14, py + 11, 1, 8);
    fill(ctx, '#ef4444', sx + 13, py + 9, 3, 3);
    // Coin tray
    fill(ctx, C_DARK, sx + 4, py + 28, 7, 5);
    fill(ctx, '#fde047', sx + 5, py + 30, 5, 2);
  }
}

// Secret Rocket Wall Poster Easter Egg
function renderSecretPoster(ctx: CanvasRenderingContext2D, prop: ArcadeProp) {
  const px = prop.x * 16;
  const py = prop.y * 16;
  fill(ctx, C_DARK, px + 2, py + 1, 12, 13);
  fill(ctx, '#fef3c7', px + 3, py + 2, 10, 11);
  // Stylized crimson 'R' / badge crest on poster
  fill(ctx, '#dc2626', px + 5, py + 4, 6, 2);
  fill(ctx, '#dc2626', px + 5, py + 6, 2, 5);
  fill(ctx, '#dc2626', px + 9, py + 6, 2, 2);
  fill(ctx, '#dc2626', px + 7, py + 8, 2, 1);
  fill(ctx, '#dc2626', px + 9, py + 9, 2, 2);
  fill(ctx, '#fbbf24', px + 11, py + 2, 2, 2);
}

// Vending Machine
function renderVendingMachine(ctx: CanvasRenderingContext2D, prop: ArcadeProp) {
  const px = prop.x * 16;
  const py = prop.y * 16 - 8;
  const h = prop.h * 16 + 8;

  fill(ctx, C_DARK, px, py, 16, h);
  fill(ctx, '#e63946', px + 1, py + 1, 14, h - 2);
  fill(ctx, C_DARK, px + 2, py + 3, 9, 26);
  fill(ctx, '#bfe6ff', px + 3, py + 4, 7, 24);

  for (let i = 0; i < 4; i++) {
    fill(ctx, i === 1 ? '#bfe6ff' : CONFETTI_COLORS[i % CONFETTI_COLORS.length], px + 4, py + 5 + i * 6, 5, 3);
  }
  fill(ctx, '#ffd166', px + 12, py + 6, 2, 4);
  fill(ctx, C_DARK, px + 3, py + 32, 8, 4);
}

// Claw Machine
function renderClawMachine(ctx: CanvasRenderingContext2D, prop: ArcadeProp) {
  const px = prop.x * 16;
  const py = prop.y * 16 - 10;
  const w = prop.w * 16;
  const h = prop.h * 16 + 10;

  fill(ctx, 'rgba(0,0,0,0.35)', px + 2, py + h - 2, w, 3);
  fill(ctx, C_DARK, px, py, w, h);
  fill(ctx, '#ffd166', px + 1, py + 1, w - 2, 4);
  fill(ctx, '#bfe6ff', px + 2, py + 6, w - 4, 20);
  fill(ctx, '#e8f6ff', px + 3, py + 7, 2, 18);

  // Plush toys inside (live metal crane renders dynamically in renderArcadeAnimations)
  ['#ff8fab', '#59f0d0', '#c49bff', '#ffd166', '#ff7a59'].forEach((col, idx) => {
    fill(ctx, col, px + 4 + idx * 5, py + 21 + (idx % 2), 4, 5 - (idx % 2));
  });

  // Plush robot
  fill(ctx, C_ROBOT_BODY, px + 19, py + 18, 4, 4);
  fill(ctx, C_ROBOT_CYAN, px + 20, py + 19, 1, 1);
  fill(ctx, C_ROBOT_CYAN, px + 22, py + 19, 1, 1);

  // Base panel and prize shoot
  fill(ctx, '#ff8fab', px + 1, py + 27, w - 2, h - 28);
  fill(ctx, C_DARK, px + 12, py + 31, 8, 3);
}

// Goldenrod potted palm planter
function renderArcadePlant(ctx: CanvasRenderingContext2D, prop: ArcadeProp) {
  const px = prop.x * 16;
  const py = prop.y * 16;
  fill(ctx, '#166534', px + 2, py - 3, 12, 6);
  fill(ctx, '#22c55e', px + 4, py - 6, 8, 7);
  fill(ctx, '#4ade80', px + 6, py - 7, 4, 4);
  fill(ctx, '#15803d', px + 1, py, 3, 4);
  fill(ctx, '#15803d', px + 12, py, 3, 4);
  fill(ctx, C_DARK, px + 4, py + 6, 8, 9);
  fill(ctx, '#d97706', px + 5, py + 7, 6, 7);
  fill(ctx, '#fbbf24', px + 5, py + 7, 6, 1);
}

// Retro digital scoreboard
function renderScoreboard(ctx: CanvasRenderingContext2D, prop: ArcadeProp) {
  const px = prop.x * 16 - 5;
  const py = prop.y * 16 - 13;
  fill(ctx, C_DARK, px, py, 26, 18);
  fill(ctx, '#0b0d14', px + 1, py + 1, 24, 16);

  // Scoreboard green/red tallies
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 4; i++) {
      fill(ctx, '#7dffb0', px + 3 + i * 2, py + 3 + row * 4, 1, 2);
    }
    for (let i = 0; i < 3; i++) {
      fill(ctx, '#ff6b6b', px + 14 + i * 2, py + 3 + row * 4, 1, 2);
    }
  }
  fill(ctx, '#ffd166', px + 11, py + 18, 4, 2);
}

// Wooden Mancala table & physical board baked onto arcade background canvas
function renderMancalaTable(ctx: CanvasRenderingContext2D, prop: ArcadeProp) {
  // Wooden Mancala Table
  const tableX = prop.x * 16 + 1;
  const tableY = (prop.y + 1) * 16;
  const tableW = prop.w * 16 - 2;

  fill(ctx, 'rgba(0,0,0,0.35)', tableX + 2, tableY + 30, tableW, 3);
  fill(ctx, C_DARK, tableX, tableY, tableW, 24);
  fill(ctx, '#c98f5c', tableX + 1, tableY + 1, tableW - 2, 18);
  fill(ctx, '#9c6a3f', tableX + 1, tableY + 19, tableW - 2, 4);
  fill(ctx, C_DARK, tableX + 3, tableY + 23, 3, 9);
  fill(ctx, C_DARK, tableX + tableW - 6, tableY + 23, 3, 9);

  // Physical Mancala Board on the table
  const boardX = tableX + 4;
  const boardY = tableY + 3;
  const boardW = tableW - 8;

  fill(ctx, C_DARK, boardX, boardY, boardW, 14);
  fill(ctx, '#8a5a3b', boardX + 1, boardY + 1, boardW - 2, 12);
  fill(ctx, '#5e3a22', boardX + 2, boardY + 3, 4, 8);
  fill(ctx, '#5e3a22', boardX + boardW - 6, boardY + 3, 4, 8);

  // Mancala pits with colorful little stones
  for (let pitIdx = 0; pitIdx < 6; pitIdx++) {
    const pitX = boardX + 9 + pitIdx * 4;
    for (const pitRow of [boardY + 3, boardY + 8]) {
      fill(ctx, '#5e3a22', pitX, pitRow, 3, 3);
      fill(ctx, CONFETTI_COLORS[(pitIdx + pitRow) % CONFETTI_COLORS.length], pitX + 1, pitRow + 1, 1, 1);
    }
  }
}

/**
 * Dynamic frame-by-frame Neon Game Corner animations:
 * - Chasing neon marquee bulbs & Heuristic Badge gold crown sparkles
 * - Live CRT cabinet scanlines & pulsing Voltorb/Prize screens
 * - Swinging & dropping Plush Claw Machine crane
 * - Station spotlight bracket synchronized with active DS tab
 * - Deoxys cosmic psychic aura, orbiting DNA sparks & PMD sprite
 * - Confetti / coin burst particles & targeted floating action banners
 */
export function renderArcadeAnimations(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator
) {
  const totalW = ARCADE_COLS * 16;

  // 1. Chasing North Wall Marquee Neon Bulbs, Heuristic Shimmer & 777 Fever Flash
  const bulbStep = arcadeVisualState.slotsFever ? 5 : 12;
  const bulbPhase = Math.floor(tick / bulbStep);
  for (let x = 4, idx = 0; x < totalW; x += 8, idx++) {
    const lit = (idx + bulbPhase) % 3 === 0;
    const bulbColor = arcadeVisualState.slotsFever
      ? lit
        ? '#fef08a'
        : idx % 2 === 0
          ? '#f43f5e'
          : '#38bdf8'
      : arcadeVisualState.hasHeuristicBadge
        ? lit
          ? '#fef08a'
          : idx % 2 === 0
            ? '#f59e0b'
            : '#38bdf8'
        : lit
          ? '#59f0d0'
          : idx % 2 === 0
            ? '#ffd166'
            : '#ff7a59';
    fill(ctx, bulbColor, x, 2, 2, 2);
    if (lit || arcadeVisualState.slotsFever) {
      ctx.fillStyle = arcadeVisualState.slotsFever ? 'rgba(253, 224, 71, 0.5)' : 'rgba(255, 255, 255, 0.35)';
      ctx.fillRect(x - 1, 1, 4, 4);
    }
  }

  // 1b. Neon Arcade Tamer Volt (npc_char_20) cheering beside the eastern arcade cabinets
  drawNpcCharacterOverworld(ctx, 'npc_char_20', 'up', 0, 12 * 16, 6 * 16, 1, false);

  // Heuristic Badge golden marquee shimmer next to GAME CORNER sign
  if (arcadeVisualState.hasHeuristicBadge) {
    const glint = 0.45 + 0.55 * Math.abs(Math.sin(tick * 0.08));
    ctx.save();
    ctx.globalAlpha = glint;
    const signCenter = totalW / 2;
    fill(ctx, '#fde047', Math.round(signCenter - 47), 9, 2, 2);
    fill(ctx, '#fde047', Math.round(signCenter + 45), 9, 2, 2);
    fill(ctx, '#ffffff', Math.round(signCenter - 47), 8, 1, 1);
    fill(ctx, '#ffffff', Math.round(signCenter + 46), 8, 1, 1);
    ctx.restore();
  }

  // 2. Pulsing CRT Screens on Arcade Cabinets + Animated 777 Slot Reels + Secret Poster Glint
  ctx.save();
  for (const prop of ARCADE_PROPS) {
    if (prop.style === 'slots') {
      const spx = prop.x * 16;
      const spy = prop.y * 16 - 10;
      const reelPhase = Math.floor(tick / (arcadeVisualState.slotsFever ? 5 : 14));
      for (let m = 0; m < 2; m++) {
        const mx = spx + m * 16;
        for (let r = 0; r < 3; r++) {
          const symIdx = (reelPhase + m + r) % 4;
          const col = symIdx === 0 ? '#dc2626' : symIdx === 1 ? '#eab308' : symIdx === 2 ? '#38bdf8' : '#ec4899';
          fill(ctx, col, mx + 4 + r * 2, spy + 12 + ((reelPhase + r) % 2), 2, 3);
        }
        if (arcadeVisualState.slotsFever && Math.floor(tick / 6 + m) % 2 === 0) {
          ctx.fillStyle = 'rgba(253, 224, 71, 0.4)';
          ctx.fillRect(mx + 2, spy + 3, 11, 4);
        }
      }
      continue;
    }
    if (prop.style === 'poster') {
      if (Math.floor(tick / 18) % 3 === 0) {
        fill(ctx, '#ffffff', prop.x * 16 + 11, prop.y * 16 + 2, 2, 2);
      }
      continue;
    }
    if (
      prop.kind !== 'prop' ||
      prop.style === 'vending' ||
      prop.style === 'claw' ||
      prop.style === 'plant' ||
      prop.style === 'scoreboard'
    ) {
      continue;
    }
    const sx = prop.x * 16 + 4;
    const sy = prop.y * 16 - 2;
    if (prop.style === 'prize-kiosk') {
      if (Math.floor(tick / 14) % 2 === 0) {
        fill(ctx, '#ffffff', sx + 1, sy + 2, 2, 1);
        fill(ctx, '#fde047', sx + 5, sy + 2, 2, 2);
      }
      continue;
    }
    const scanY = sy + (Math.floor(tick / 10 + prop.x) % 8);
    ctx.fillStyle = prop.id === 'voltorb-flip' ? 'rgba(74, 222, 128, 0.45)' : 'rgba(125, 249, 255, 0.28)';
    ctx.fillRect(sx, scanY, 8, 1);
    if (prop.id === 'voltorb-flip' && Math.floor(tick / 18) % 2 === 0) {
      fill(ctx, '#fde047', sx + 2, sy + 2, 2, 2);
      fill(ctx, '#ef4444', sx + 5, sy + 4, 2, 2);
    }
  }
  ctx.restore();

  // 3. Live Animated Claw Machine Crane (sways idle, drops cleanly during grab)
  const clawProp = ARCADE_PROPS.find((p) => p.id === 'claw');
  if (clawProp) {
    const cpx = clawProp.x * 16;
    const cpy = clawProp.y * 16 - 10;
    let normX = 0.5 + Math.sin(tick * 0.045) * 0.36;
    let dropLen = 5;
    let prongSpread = 2;

    if (arcadeVisualState.clawGrabTimer > 0) {
      const progress = 1 - arcadeVisualState.clawGrabTimer / 68;
      normX = arcadeVisualState.clawTargetOffset;
      if (progress < 0.38) {
        // Descending
        const p = progress / 0.38;
        dropLen = 5 + p * 10;
        prongSpread = 3;
      } else if (progress < 0.56) {
        // Clamping onto plush
        dropLen = 15;
        prongSpread = 1;
      } else {
        // Lifting back up
        const p = (progress - 0.56) / 0.44;
        dropLen = 15 - p * 10;
        prongSpread = 1;
      }
      arcadeVisualState.clawGrabTimer--;
    } else if (arcadeVisualState.clawGrabbing) {
      normX = 0.5 + Math.sin(tick * 0.14) * 0.4;
      dropLen = 6;
      prongSpread = 3;
    }

    const railX = Math.round(cpx + 5 + normX * 20);
    const cableTop = cpy + 6;
    const headY = Math.round(cableTop + dropLen);

    ctx.save();
    // Crane trolley & cable
    fill(ctx, '#334155', railX - 1, cableTop, 3, 1);
    fill(ctx, '#64748b', railX, cableTop + 1, 1, Math.max(1, headY - cableTop));
    // Claw head & prongs
    fill(ctx, '#475569', railX - prongSpread, headY, prongSpread * 2 + 1, 1);
    fill(ctx, '#1e293b', railX - prongSpread, headY + 1, 1, 2);
    fill(ctx, '#1e293b', railX + prongSpread, headY + 1, 1, 2);
    // Glow pulse when actively grabbing
    if (arcadeVisualState.clawGrabTimer > 0) {
      ctx.fillStyle = 'rgba(253, 224, 71, 0.32)';
      ctx.fillRect(cpx + 2, cpy + 6, 28, 20);
    }
    ctx.restore();
  }

  // 4. Active Station Spotlight Bracket (synced with focused Game Corner tab)
  if (highlightedArcadePropId) {
    const hi = ARCADE_PROPS.find((p) => p.id === highlightedArcadePropId);
    if (hi) {
      const pulse = 0.65 + 0.35 * Math.sin(tick * 0.14);
      const bx = hi.x * 16 - 2;
      const by = hi.y * 16 - (hi.id === 'robot' ? 4 : 10);
      const bw = hi.w * 16 + 4;
      const bh = hi.h * 16 + (hi.id === 'robot' ? 6 : 12);
      const bob = Math.round(Math.sin(tick * 0.16) * 1.5);

      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#fde047';
      // 4 pixel corner brackets
      ctx.fillRect(bx, by, 5, 1.5);
      ctx.fillRect(bx, by, 1.5, 5);
      ctx.fillRect(bx + bw - 5, by, 5, 1.5);
      ctx.fillRect(bx + bw - 1.5, by, 1.5, 5);
      ctx.fillRect(bx, by + bh - 1.5, 5, 1.5);
      ctx.fillRect(bx, by + bh - 5, 1.5, 5);
      ctx.fillRect(bx + bw - 5, by + bh - 1.5, 5, 1.5);
      ctx.fillRect(bx + bw - 1.5, by + bh - 5, 1.5, 5);

      // Bouncing downward chevron pointer
      const cx = Math.round(bx + bw / 2);
      const ay = by - 5 + bob;
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(cx - 3, ay - 1, 7, 1.5);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cx - 2, ay, 5, 1.5);
      ctx.fillRect(cx - 1, ay + 1.5, 3, 1.5);
      ctx.fillRect(cx, ay + 3, 1, 1);
      ctx.restore();
    }
  }

  // 5. Deoxys Cosmic Psychic Aura, Orbiting DNA Sparks & PMD Sprite
  const deoxysProp = ARCADE_PROPS.find((p) => p.id === 'robot');
  if (deoxysProp) {
    const centerX = (deoxysProp.x + deoxysProp.w / 2) * 16;
    const py = deoxysProp.y * 16;
    const levitate = Math.sin(tick * 0.055) * 1.8;

    ctx.save();
    const auraR = 15 + Math.sin(tick * 0.07) * 2;
    const grad = ctx.createRadialGradient(centerX, py + 2 + levitate, 2, centerX, py + 2 + levitate, auraR + 4);
    grad.addColorStop(0, arcadeVisualState.hasHeuristicBadge ? 'rgba(253, 224, 71, 0.36)' : 'rgba(125, 249, 255, 0.34)');
    grad.addColorStop(0.5, 'rgba(168, 85, 247, 0.25)');
    grad.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(centerX, py + 2 + levitate, auraR + 4, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 3; i++) {
      const ang = tick * 0.045 + (i * Math.PI * 2) / 3;
      const ox = centerX + Math.cos(ang) * 14;
      const oy = py + 2 + levitate + Math.sin(ang) * 5;
      ctx.fillStyle = i % 2 === 0 ? '#7df9ff' : '#e879f9';
      ctx.fillRect(Math.round(ox), Math.round(oy), 1.5, 1.5);
    }

    const pmdDrawn = pmdAnimator?.draw(
      ctx,
      'deoxys',
      'idle',
      'down',
      centerX,
      py + 15 + levitate * 0.4,
      tick
    );

    if (!pmdDrawn && deoxysImg && deoxysImg.complete && deoxysImg.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(deoxysImg, centerX - 18, py - 18 + levitate * 0.4, 36, 36);
    }
    ctx.restore();
  }

  // 6. Confetti & Coin Burst Particles
  if (arcadeParticles.length > 0) {
    ctx.save();
    for (let i = arcadeParticles.length - 1; i >= 0; i--) {
      const pt = arcadeParticles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.045;
      pt.life--;
      if (pt.life <= 0) {
        arcadeParticles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.min(1, pt.life / 14);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.restore();
  }

  // 7. Targeted Floating Arcade Action Banner (Claw Jackpot, Vending, Coins, Voltorb Clear)
  if (floatingArcadeFx && floatingArcadeFx.timer > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, floatingArcadeFx.timer / 20);
    const fy = Math.round(floatingArcadeFx.y);
    drawPixelText(ctx, floatingArcadeFx.text, floatingArcadeFx.x, fy, floatingArcadeFx.color, 1, 'center', '#0f0720');
    ctx.restore();
    floatingArcadeFx.y -= 0.24;
    floatingArcadeFx.timer--;
    if (floatingArcadeFx.timer <= 0) floatingArcadeFx = null;
  }
}

// Create an offscreen pre-baked canvas for the arcade interior
export function createArcadeBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = ARCADE_COLS * 16;
  canvas.height = ARCADE_ROWS * 16;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;

  // 1. Draw checkered confetti floor
  for (let y = 2; y < ARCADE_ROWS - 1; y++) {
    for (let x = 1; x < ARCADE_COLS - 1; x++) {
      renderFloorTile(ctx, x, y);
    }
  }

  // 2. Draw wall marquee and framing
  renderArcadeWall(ctx);

  // 3. Draw center rug
  renderCenterRug(ctx);

  // 4. Draw props sorted by Y-depth
  const sorted = [...ARCADE_PROPS].sort((a, b) => a.y + a.h - (b.y + b.h));
  sorted.forEach((prop) => {
    switch (prop.style) {
      case 'exit':
        renderExitMat(ctx, prop);
        break;
      case 'deoxys':
      case 'robot':
        renderMancalaTable(ctx, prop);
        break;
      case 'vending':
        renderVendingMachine(ctx, prop);
        break;
      case 'claw':
        renderClawMachine(ctx, prop);
        break;
      case 'plant':
        renderArcadePlant(ctx, prop);
        break;
      case 'scoreboard':
        renderScoreboard(ctx, prop);
        break;
      case 'prize-kiosk':
        renderPrizeShowcase(ctx, prop);
        break;
      case 'slots':
        renderSlotBank(ctx, prop);
        break;
      case 'poster':
        renderSecretPoster(ctx, prop);
        break;
      default:
        renderArcadeCabinet(ctx, prop);
        break;
    }
  });

  return canvas;
}
