import { TILE_SIZE } from './sprites';
import { drawPixelText } from './devScene';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';
import type { Dir } from './types';
import { getAbyssalSeals, type DarkInteriorProp } from './darkInteriorShared';

export const MANOR_COLS = 29;
export const MANOR_ROWS = 24;
export const MANOR_FRAME_BG = '#090306';
export const MANOR_SPAWN: { x: number; y: number; dir: Dir } = { x: 14, y: 21, dir: 'up' };
export const MANOR_EXIT_TILE = { x: 14, y: 23 };

export interface ManorLabelSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  lift?: number;
  anchorBelow?: boolean;
  belowOffset?: number;
  proximity?: boolean;
}

export const MANOR_LABELS: Record<string, ManorLabelSpec> = {
  'darkrai-throne': { x: 13, y: 1, w: 3, h: 2, lift: 0.35, proximity: true },
  darkrai: { x: 14, y: 3, w: 1, h: 1, anchorBelow: true, belowOffset: 0.18, proximity: true },
  'bug-gallery-1': { x: 2, y: 8, w: 3, h: 2, lift: 0.35, proximity: true },
  'bug-gallery-2': { x: 24, y: 8, w: 3, h: 2, lift: 0.35, proximity: true },
  giratina: { x: 4, y: 13, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  urshifu: { x: 24, y: 12, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  'crimson-altar': { x: 14, y: 13, w: 1, h: 1, lift: 0.95, proximity: true },
  'blood-fireplace': { x: 13, y: 7, w: 3, h: 2, lift: 0.12, proximity: true },
  'demon-crenellations': { x: 26, y: 14, w: 2, h: 2, lift: 1.05, proximity: true },
};

export const MANOR_PROPS: DarkInteriorProp[] = [
  {
    id: 'darkrai',
    kind: 'npc',
    x: 14,
    y: 3,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'darkrai' },
    label: '🌑 Darkrai',
    style: 'darkrai',
    labelLift: 0,
    hint: 'Challenge Darkrai in Shadow Logic Trial ⚔️',
  },
  {
    id: 'darkrai-throne',
    kind: 'prop',
    x: 13,
    y: 1,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'darkrai-throne' },
    label: '👑 Obsidian Throne',
    style: 'throne',
    labelLift: 6,
    hint: 'Inspect Nightmare Sovereign Throne 🩸',
  },
  {
    id: 'bug-gallery-1',
    kind: 'prop',
    x: 2,
    y: 8,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'bug-gallery-1' },
    label: '🖼️ Phantom Bug',
    style: 'portrait',
    labelLift: 6,
    hint: 'Inspect Floating-Point Phantom Exhibit 🐞',
  },
  {
    id: 'bug-gallery-2',
    kind: 'prop',
    x: 24,
    y: 8,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'bug-gallery-2' },
    label: '🖼️ Ouroboros Art',
    style: 'portrait',
    labelLift: 6,
    hint: 'Inspect Render Ouroboros Exhibit ♾️',
  },
  {
    id: 'giratina',
    kind: 'npc',
    x: 4,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'giratina' },
    label: '🐉 Giratina',
    style: 'giratina',
    labelLift: 0,
    hint: 'Consult Distortion Rift Arbiter 🟣',
  },
  {
    id: 'urshifu',
    kind: 'npc',
    x: 24,
    y: 12,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'urshifu' },
    label: '🥋 Urshifu',
    style: 'urshifu',
    labelLift: 0,
    hint: 'Train with Martial Sentinel Urshifu & Cast Valor Ward 🥋',
  },
  {
    id: 'crimson-altar',
    kind: 'prop',
    x: 14,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'crimson-altar' },
    label: '⚔️ Duel Altar',
    style: 'altar',
    labelLift: 15,
    hint: 'Begin Tactical Scenario Duel ⚔️',
  },
  {
    id: 'blood-fireplace',
    kind: 'prop',
    x: 13,
    y: 7,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'blood-fireplace' },
    label: '🔥 Crimson Hearth',
    style: 'fireplace',
    labelLift: 7,
    hint: 'Warm by the Grand Crimson Hearth 🔥',
  },
  {
    id: 'demon-crenellations',
    kind: 'prop',
    x: 26,
    y: 14,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'demon-crenellations' },
    label: '🦇 Gargoyle Perch',
    style: 'gargoyle',
    labelLift: 16,
    hint: 'Inspect Valor Relic & Gargoyle Warder 🦇',
  },
  {
    id: 'exit',
    kind: 'exit',
    x: MANOR_EXIT_TILE.x,
    y: MANOR_EXIT_TILE.y,
    w: 1,
    h: 1,
    target: { type: 'place', id: 'dark-castle' },
    label: 'Exit',
    style: 'exit',
    hideLabel: true,
  },
];

// Candelabra world tile positions
const BALLROOM_CANDELABRA: ReadonlyArray<[number, number]> = [
  [11, 11],
  [17, 11],
  [11, 16],
  [17, 16],
];

const WING_CANDELABRA: ReadonlyArray<[number, number]> = [
  [6, 10],
  [2, 17],
  [22, 10],
];

const ALL_CANDELABRA: ReadonlyArray<[number, number]> = [
  ...BALLROOM_CANDELABRA,
  ...WING_CANDELABRA,
];

const FOYER_SCONCES: ReadonlyArray<{ x: number; y: number; side: 'left' | 'right' }> = [
  { x: 11 * TILE_SIZE, y: 19 * TILE_SIZE + 12, side: 'left' },
  { x: 18 * TILE_SIZE, y: 19 * TILE_SIZE + 12, side: 'right' },
  { x: 11 * TILE_SIZE, y: 21 * TILE_SIZE + 12, side: 'left' },
  { x: 18 * TILE_SIZE, y: 21 * TILE_SIZE + 12, side: 'right' },
];

function isInsideManorFloorOrWall(x: number, y: number): boolean {
  // North Mezzanine Balcony
  if (y >= 0 && y <= 6) return x >= 5 && x <= 23;
  // Grand Wings + Ballroom
  if (y >= 7 && y <= 18) return x >= 0 && x <= 28;
  // South Entry Foyer
  if (y >= 19 && y <= 23) return x >= 10 && x <= 18;
  return false;
}

export function createManorCollision(): Uint8Array {
  const w = MANOR_COLS;
  const h = MANOR_ROWS;
  const coll = new Uint8Array(w * h);
  coll.fill(1); // Void default solid

  const open = (x: number, y: number) => {
    if (x >= 0 && x < w && y >= 0 && y < h) coll[y * w + x] = 0;
  };
  const block = (x: number, y: number) => {
    if (x >= 0 && x < w && y >= 0 && y < h) coll[y * w + x] = 1;
  };

  // 1. North Mezzanine Balcony walkable floor (x: 6..22, y: 3..5)
  for (let y = 3; y <= 5; y++) {
    for (let x = 6; x <= 22; x++) open(x, y);
  }

  // 2. Grand Split Staircases (Left: x=9..11, Right: x=17..19, y=6..8)
  for (let y = 6; y <= 8; y++) {
    for (let x = 9; x <= 11; x++) open(x, y);
    for (let x = 17; x <= 19; x++) open(x, y);
  }

  // 3. Grand Ballroom walkable floor (x: 9..19, y: 9..17)
  for (let y = 9; y <= 17; y++) {
    for (let x = 9; x <= 19; x++) open(x, y);
  }

  // 4. West Wing — Cursed Gallery floor (x: 1..7, y: 10..17) + arch (x=8, y=11..16)
  for (let y = 10; y <= 17; y++) {
    for (let x = 1; x <= 7; x++) open(x, y);
  }
  for (let y = 11; y <= 16; y++) open(8, y);

  // 5. East Wing — Crimson Parlor floor (x: 21..27, y: 10..17) + arch (x=20, y=11..16)
  for (let y = 10; y <= 17; y++) {
    for (let x = 21; x <= 27; x++) open(x, y);
  }
  for (let y = 11; y <= 16; y++) open(20, y);

  // 6. South Entry Foyer (x: 11..17, y: 18..22) + Exit threshold (14, 23)
  for (let y = 18; y <= 22; y++) {
    for (let x = 11; x <= 17; x++) open(x, y);
  }
  open(MANOR_EXIT_TILE.x, MANOR_EXIT_TILE.y);

  // 7. Block solid interior props & sentinels
  // Darkrai on mezzanine dais
  block(14, 3);

  // Duel Altar centerpiece
  block(14, 13);

  // Candelabra bases
  for (const [cx, cy] of ALL_CANDELABRA) block(cx, cy);

  // West Wing: bookshelves, Giratina & gothic reading nook (5,16 table & 6,16 armchair)
  block(1, 11);
  block(1, 12);
  block(1, 15);
  block(1, 16);
  block(4, 13);
  block(5, 16);
  block(6, 16);

  // East Wing: Urshifu, Gargoyle Perch (26..27, 14..15), Banquet table (22..24, 15..16)
  block(24, 12);
  for (let y = 14; y <= 15; y++) {
    for (let x = 26; x <= 27; x++) block(x, y);
  }
  for (let y = 15; y <= 16; y++) {
    for (let x = 22; x <= 24; x++) block(x, y);
  }

  return coll;
}

export const MANOR_COLLISION = createManorCollision();

// Interactive Shadow Duel Shockwave FX Queue
interface ManorShadowWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  text: string;
  alpha: number;
}

const activeManorWaves: ManorShadowWave[] = [];

export function triggerManorShadowWave(
  text = 'NIGHTMARE COUNTERED! ⚔️',
  color = '#ef4444'
) {
  activeManorWaves.push({
    x: 14.5 * TILE_SIZE,
    y: 13.5 * TILE_SIZE,
    radius: 6,
    maxRadius: 96,
    color,
    text,
    alpha: 1,
  });
}

// ── Palatial Crimson Gothic Palette ──────────────────────────────────────────
const P = {
  voidBg: '#090306',
  outline: '#0d0409',
  wallDark: '#16070d',
  wallMid: '#28101a',
  wallLight: '#3f1928',
  wallTrim: '#562135',
  wainscotDark: '#230b14',
  wainscotMid: '#3b1320',
  wainscotHi: '#521a2b',
  marbleDark: '#190a10',
  marbleMid: '#2a1019',
  marbleLight: '#3c1623',
  marbleVein: '#4f1e2e',
  mezzA: '#220c15',
  mezzB: '#2f111e',
  parquetA: '#2b1318',
  parquetB: '#35181e',
  parquetLine: '#1d0b0f',
  velvetDark: '#4a0715',
  velvetMid: '#7f1225',
  velvetLight: '#a61b32',
  velvetHi: '#c82b44',
  goldDark: '#78350f',
  goldMid: '#b45309',
  gold: '#d97706',
  goldBright: '#f59e0b',
  goldHi: '#fef08a',
  stoneDark: '#1c1923',
  stoneMid: '#2f2b3a',
  stoneLight: '#494358',
  stoneHi: '#6b637d',
  ironDark: '#111218',
  ironMid: '#252834',
  ironHi: '#474c60',
  woodDark: '#1f0e0a',
  woodMid: '#3a1a12',
  woodLight: '#58291d',
};

let cachedManorBg: HTMLCanvasElement | null = null;
let cachedSealUnlockState: boolean | null = null;

function drawBrickWall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base = P.wallMid,
  mortar = P.wallDark
) {
  ctx.fillStyle = mortar;
  ctx.fillRect(x, y, w, h);
  const bh = 6;
  const bw = 12;
  for (let row = 0; row * bh < h; row++) {
    const py = y + row * bh;
    const off = (row % 2) * 6;
    for (let col = -1; col * bw < w + bw; col++) {
      const px = x + col * bw + off;
      const sx = Math.max(x, px + 1);
      const ex = Math.min(x + w, px + bw - 1);
      if (ex <= sx) continue;
      const sh = Math.min(bh - 1, y + h - py - 1);
      if (sh <= 0) continue;
      const shade = (row * 7 + col * 13) & 3;
      ctx.fillStyle = shade === 0 ? P.wallLight : shade === 1 ? base : '#220c15';
      ctx.fillRect(sx, py + 1, ex - sx, sh);
      if (row % 2 === 0 && shade === 0) {
        ctx.fillStyle = 'rgba(255,210,220,0.06)';
        ctx.fillRect(sx, py + 1, ex - sx, 1);
      }
    }
  }
}

function drawPilaster(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = P.outline;
  ctx.fillRect(x - 1, y, w + 2, h);
  ctx.fillStyle = P.stoneDark;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = P.stoneMid;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = P.stoneLight;
  ctx.fillRect(x + 2, y + 2, Math.max(1, w - 5), h - 4);
  // Gold capital & base
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(x - 1, y, w + 2, 4);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(x - 1, y + 1, w + 2, 1);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(x - 1, y + h - 4, w + 2, 4);
  ctx.fillStyle = P.gold;
  ctx.fillRect(x, y + h - 3, w, 1);
}

function drawLancetWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  hasRose: boolean
) {
  // Deep stone recess
  ctx.fillStyle = P.outline;
  ctx.fillRect(x - 2, y - 1, w + 4, h + 3);
  ctx.fillStyle = P.stoneLight;
  ctx.fillRect(x - 1, y, w + 2, h + 1);

  // Arched gothic stained glass
  ctx.fillStyle = '#200617';
  ctx.fillRect(x + 1, y + 2, w - 2, h - 2);

  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#c084fc');
  grad.addColorStop(0.35, '#9f1239');
  grad.addColorStop(0.75, '#4c0519');
  grad.addColorStop(1, '#2a0826');
  ctx.fillStyle = grad;
  ctx.fillRect(x + 2, y + 4, w - 4, h - 5);

  // Pointed lancet top pixels
  const mid = x + w / 2;
  ctx.fillStyle = '#e879f9';
  ctx.fillRect(Math.floor(mid - 3), y + 2, 6, 3);
  ctx.fillStyle = '#f5d0fe';
  ctx.fillRect(Math.floor(mid - 1), y + 1, 2, 2);

  // Lead mullions
  ctx.fillStyle = P.outline;
  ctx.fillRect(Math.floor(mid), y + 2, 1, h - 3);
  for (let ly = y + 10; ly < y + h - 2; ly += 8) {
    ctx.fillRect(x + 1, ly, w - 2, 1);
  }
  if (hasRose) {
    // Central crimson-gold rose emblem
    const ry = y + 12;
    ctx.fillStyle = P.gold;
    ctx.beginPath();
    ctx.arc(mid, ry, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#be123c';
    ctx.beginPath();
    ctx.arc(mid, ry, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f0abfc';
    ctx.beginPath();
    ctx.arc(mid, ry, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.goldHi;
    ctx.fillRect(Math.floor(mid - 1), Math.floor(ry - 1), 2, 2);
  }

  // Side bevels & sill
  ctx.fillStyle = P.stoneHi;
  ctx.fillRect(x - 2, y + h, w + 4, 2);
  ctx.fillStyle = P.outline;
  ctx.fillRect(x - 2, y + h + 2, w + 4, 2);
}

function drawVelvetDrape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tieSide: 'left' | 'right' | 'center',
  tattered = false
) {
  ctx.fillStyle = P.outline;
  ctx.fillRect(x - 1, y, w + 2, h);

  // Curtain rod
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(x - 2, y - 2, w + 4, 3);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(x - 1, y - 2, w + 2, 1);

  for (let i = 0; i < w; i++) {
    const fold = i % 4;
    const dropExtra = tattered ? ((i * 7) % 5) - 2 : 0;
    const colH = h + dropExtra;
    ctx.fillStyle =
      fold === 0 ? P.velvetDark : fold === 1 ? P.velvetMid : fold === 2 ? P.velvetLight : P.velvetMid;
    ctx.fillRect(x + i, y + 1, 1, Math.max(4, colH - 1));
    if (fold === 2 && i % 8 === 2) {
      ctx.fillStyle = 'rgba(255,190,200,0.22)';
      ctx.fillRect(x + i, y + 2, 1, Math.max(3, colH - 6));
    }
  }

  // Gold fringe bottom
  if (!tattered) {
    ctx.fillStyle = P.goldDark;
    ctx.fillRect(x, y + h - 3, w, 3);
    ctx.fillStyle = P.goldBright;
    for (let fx = x; fx < x + w; fx += 2) {
      ctx.fillRect(fx, y + h - 2, 1, 2);
    }
  }

  // Braided gold tie-back
  const ty = Math.floor(y + h * 0.56);
  ctx.fillStyle = P.goldDark;
  if (tieSide === 'left') {
    ctx.fillRect(x - 1, ty, Math.floor(w * 0.7), 3);
    ctx.fillStyle = P.goldHi;
    ctx.fillRect(x, ty + 1, Math.floor(w * 0.6), 1);
  } else if (tieSide === 'right') {
    ctx.fillRect(x + Math.floor(w * 0.3), ty, Math.ceil(w * 0.7) + 1, 3);
    ctx.fillStyle = P.goldHi;
    ctx.fillRect(x + Math.floor(w * 0.35), ty + 1, Math.ceil(w * 0.6), 1);
  }
}

function drawWainscotWall(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = P.wainscotDark;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(x, y, w, 2);
  ctx.fillStyle = P.gold;
  ctx.fillRect(x, y, w, 1);
  for (let px = x + 2; px + 10 < x + w; px += 12) {
    ctx.fillStyle = P.wainscotMid;
    ctx.fillRect(px, y + 3, 9, h - 5);
    ctx.fillStyle = P.wainscotHi;
    ctx.fillRect(px + 1, y + 4, 7, 1);
    ctx.fillRect(px + 1, y + 4, 1, h - 7);
    ctx.fillStyle = P.outline;
    ctx.fillRect(px + 1, y + h - 3, 7, 1);
  }
  ctx.fillStyle = P.outline;
  ctx.fillRect(x, y + h - 1, w, 1);
}

function drawGrandStaircase(ctx: CanvasRenderingContext2D, sx: number, sy: number) {
  const sw = 3 * TILE_SIZE; // 48 px
  const sh = 3 * TILE_SIZE; // 48 px
  const steps = 9;
  const stepH = sh / steps;

  // Base shadow under stairs
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(sx - 2, sy + sh, sw + 4, 4);

  for (let i = 0; i < steps; i++) {
    const py = Math.floor(sy + i * stepH);
    const nxt = Math.floor(sy + (i + 1) * stepH);
    const h = Math.max(2, nxt - py);
    const treadShade = i % 2 === 0 ? '#3d2432' : '#462a39';
    // Step tread
    ctx.fillStyle = treadShade;
    ctx.fillRect(sx, py, sw, h - 1);
    // Bright top lip
    ctx.fillStyle = 'rgba(255,215,220,0.12)';
    ctx.fillRect(sx, py, sw, 1);
    // Step riser
    ctx.fillStyle = '#1b0b13';
    ctx.fillRect(sx, py + h - 1, sw, 1);

    // Scarlet velvet center runner (middle tile + margin)
    const rx = sx + 12;
    const rw = 24;
    ctx.fillStyle = i % 2 === 0 ? P.velvetMid : P.velvetLight;
    ctx.fillRect(rx, py, rw, h - 1);
    ctx.fillStyle = P.velvetDark;
    ctx.fillRect(rx, py + h - 1, rw, 1);
    // Gold runner edge trim
    ctx.fillStyle = P.gold;
    ctx.fillRect(rx + 1, py, 1, h);
    ctx.fillRect(rx + rw - 2, py, 1, h);
    // Brass stair rod
    ctx.fillStyle = P.goldDark;
    ctx.fillRect(rx - 1, py + h - 2, rw + 2, 1);
    ctx.fillStyle = P.goldHi;
    ctx.fillRect(rx + 2, py + h - 2, rw - 4, 1);
  }

  // Carved marble banisters on left & right outer edges
  for (const bx of [sx - 2, sx + sw - 2]) {
    ctx.fillStyle = P.outline;
    ctx.fillRect(bx - 1, sy, 6, sh + 2);
    ctx.fillStyle = P.stoneMid;
    ctx.fillRect(bx, sy, 4, sh);
    ctx.fillStyle = P.goldBright;
    ctx.fillRect(bx + 1, sy, 1, sh);
    // Newel finial at bottom
    ctx.fillStyle = P.stoneLight;
    ctx.fillRect(bx - 1, sy + sh - 5, 6, 7);
    ctx.fillStyle = P.gold;
    ctx.fillRect(bx, sy + sh - 7, 4, 3);
    ctx.fillStyle = P.goldHi;
    ctx.fillRect(bx + 1, sy + sh - 7, 2, 1);
  }
}

function drawObsidianThrone(ctx: CanvasRenderingContext2D, tx: number, ty: number) {
  // Grounded carpet shadow behind/around throne
  const cx = tx + 24;
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.beginPath();
  ctx.ellipse(cx, ty + 31, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Outer bat-wing obsidian silhouette spires (tall, rising into row 0!)
  const drawWing = (side: -1 | 1) => {
    const pts: Array<[number, number, number, number, string]> = [
      [cx + side * 4, ty - 10, 6, 36, P.outline],
      [cx + side * 5, ty - 8, 5, 34, P.stoneDark],
      [cx + side * 8, ty - 12, 6, 30, P.outline],
      [cx + side * 9, ty - 10, 4, 28, '#1e1629'],
      [cx + side * 12, ty - 6, 6, 24, P.outline],
      [cx + side * 13, ty - 4, 4, 21, '#261b33'],
      [cx + side * 16, ty + 2, 5, 16, P.outline],
      [cx + side * 17, ty + 3, 3, 14, P.stoneMid],
    ];
    for (const [px, py, pw, ph, col] of pts) {
      const rx = side === -1 ? px - pw + 1 : px;
      ctx.fillStyle = col;
      ctx.fillRect(rx, py, pw, ph);
    }
    // Gold filigree edge highlight
    ctx.fillStyle = P.gold;
    const gx1 = side === -1 ? cx - 10 : cx + 9;
    const gx2 = side === -1 ? cx - 14 : cx + 13;
    ctx.fillRect(gx1, ty - 9, 1, 24);
    ctx.fillRect(gx2, ty - 3, 1, 18);
    ctx.fillStyle = P.goldHi;
    ctx.fillRect(side === -1 ? cx - 10 : cx + 9, ty - 10, 1, 2);
    ctx.fillRect(side === -1 ? cx - 18 : cx + 17, ty + 2, 1, 2);
  };
  drawWing(-1);
  drawWing(1);

  // Central towering pointed gothic spire
  ctx.fillStyle = P.outline;
  ctx.fillRect(cx - 8, ty - 6, 16, 36);
  ctx.fillRect(cx - 6, ty - 11, 12, 6);
  ctx.fillRect(cx - 3, ty - 15, 6, 5);
  ctx.fillStyle = P.stoneDark;
  ctx.fillRect(cx - 7, ty - 5, 14, 34);
  ctx.fillRect(cx - 5, ty - 10, 10, 5);
  ctx.fillRect(cx - 2, ty - 14, 4, 4);

  // Tufted crimson velvet high back
  ctx.fillStyle = P.velvetDark;
  ctx.fillRect(cx - 6, ty - 2, 12, 26);
  ctx.fillStyle = P.velvetMid;
  ctx.fillRect(cx - 5, ty - 1, 10, 23);
  ctx.fillStyle = P.velvetLight;
  ctx.fillRect(cx - 3, ty + 1, 6, 14);
  // Diamond tufting
  ctx.fillStyle = P.velvetDark;
  for (let dy = 3; dy <= 15; dy += 4) {
    ctx.fillRect(cx - 3, ty + dy, 1, 1);
    ctx.fillRect(cx + 2, ty + dy, 1, 1);
  }
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(cx - 1, ty + 5, 2, 1);
  ctx.fillRect(cx - 1, ty + 9, 2, 1);

  // Gold crest & ruby cabochon crown
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(cx - 4, ty - 10, 8, 6);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(cx - 3, ty - 9, 6, 4);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(cx - 2, ty - 8, 4, 3);
  ctx.fillStyle = '#fca5a5';
  ctx.fillRect(cx - 1, ty - 8, 1, 1);
  ctx.fillStyle = P.goldHi;
  ctx.fillRect(cx - 1, ty - 13, 2, 3);

  // Claw armrests
  for (const ax of [cx - 13, cx + 8]) {
    ctx.fillStyle = P.outline;
    ctx.fillRect(ax, ty + 17, 5, 11);
    ctx.fillStyle = P.stoneMid;
    ctx.fillRect(ax + 1, ty + 18, 3, 9);
    ctx.fillStyle = P.goldBright;
    ctx.fillRect(ax, ty + 17, 5, 2);
  }

  // Velvet seat cushion & stepped base
  ctx.fillStyle = P.outline;
  ctx.fillRect(cx - 9, ty + 21, 18, 8);
  ctx.fillStyle = P.velvetLight;
  ctx.fillRect(cx - 8, ty + 22, 16, 4);
  ctx.fillStyle = P.gold;
  ctx.fillRect(cx - 8, ty + 26, 16, 2);
}

function drawGrandCrimsonHearth(ctx: CanvasRenderingContext2D, hx: number, hy: number) {
  const hw = 3 * TILE_SIZE; // 48 px
  const hh = 2 * TILE_SIZE; // 32 px

  // Tapering chimney hood rising into mezzanine balustrade (y=6)
  ctx.fillStyle = P.outline;
  ctx.fillRect(hx + 10, hy - 14, 28, 16);
  ctx.fillStyle = P.stoneDark;
  ctx.fillRect(hx + 11, hy - 13, 26, 15);
  ctx.fillStyle = P.stoneMid;
  ctx.fillRect(hx + 13, hy - 12, 22, 13);
  ctx.fillStyle = P.stoneLight;
  ctx.fillRect(hx + 15, hy - 11, 2, 11);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(hx + 11, hy - 3, 26, 2);

  // Hearth apron floor shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(hx - 2, hy + hh, hw + 4, 4);

  // Main carved dark marble surround
  ctx.fillStyle = P.outline;
  ctx.fillRect(hx, hy, hw, hh);
  ctx.fillStyle = P.stoneDark;
  ctx.fillRect(hx + 1, hy + 1, hw - 2, hh - 2);
  ctx.fillStyle = P.stoneMid;
  ctx.fillRect(hx + 2, hy + 5, 9, hh - 6);
  ctx.fillRect(hx + hw - 11, hy + 5, 9, hh - 6);
  ctx.fillStyle = P.stoneLight;
  ctx.fillRect(hx + 3, hy + 6, 3, hh - 8);
  ctx.fillRect(hx + hw - 6, hy + 6, 3, hh - 8);

  // Mantel shelf
  ctx.fillStyle = P.outline;
  ctx.fillRect(hx - 2, hy, hw + 4, 6);
  ctx.fillStyle = P.stoneLight;
  ctx.fillRect(hx - 1, hy + 1, hw + 2, 3);
  ctx.fillStyle = P.stoneHi;
  ctx.fillRect(hx, hy + 1, hw, 1);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(hx - 1, hy + 4, hw + 2, 2);
  ctx.fillStyle = P.gold;
  ctx.fillRect(hx + 19, hy + 3, 10, 4);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(hx + 22, hy + 4, 4, 2);

  // Melted wax candles on mantel
  const candleXs = [hx + 4, hx + 9, hx + 37, hx + 42, hx + 23];
  candleXs.forEach((cx, i) => {
    const ch = i === 4 ? 5 : 4 + (i % 2);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(cx, hy - ch + 1, 2, ch);
    ctx.fillStyle = '#d6d3d1';
    ctx.fillRect(cx + 1, hy - ch + 2, 1, ch - 1);
  });

  // Recessed arched firebox
  ctx.fillStyle = '#070204';
  ctx.fillRect(hx + 11, hy + 9, 26, 21);
  ctx.fillRect(hx + 13, hy + 7, 22, 3);
  // Subtle brick interior
  ctx.fillStyle = '#240b10';
  for (let by = hy + 10; by < hy + 28; by += 4) {
    ctx.fillRect(hx + 12, by, 24, 1);
  }

  // Charred logs
  ctx.fillStyle = '#2c120d';
  ctx.fillRect(hx + 14, hy + 25, 20, 4);
  ctx.fillStyle = '#4a1d14';
  ctx.fillRect(hx + 16, hy + 24, 14, 2);

  // Wrought iron grate bars (drawn in bg; flames animate behind/around)
  ctx.fillStyle = P.ironMid;
  ctx.fillRect(hx + 12, hy + 28, 24, 2);
}

function drawBookshelf(ctx: CanvasRenderingContext2D, bx: number, by: number) {
  // 1×2 tile tall mahogany bookcase (extending slightly into upper row for 3/4 feel)
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(bx, by + 31, 16, 4);

  ctx.fillStyle = P.outline;
  ctx.fillRect(bx, by - 6, 16, 38);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(bx + 1, by - 5, 14, 36);
  ctx.fillStyle = P.woodMid;
  ctx.fillRect(bx + 1, by - 5, 14, 3);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(bx + 1, by - 3, 14, 1);

  const bookColors = ['#7f1d1d', '#4c1d95', '#1e3a8a', '#78350f', '#064e3b', '#9f1239'];
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = by + shelf * 8;
    ctx.fillStyle = '#0c0506';
    ctx.fillRect(bx + 2, sy, 12, 6);
    for (let i = 0; i < 6; i++) {
      const col = bookColors[(shelf * 3 + i) % bookColors.length];
      const bh = 4 + ((shelf + i) % 2);
      ctx.fillStyle = col;
      ctx.fillRect(bx + 2 + i * 2, sy + 6 - bh, 2, bh);
      ctx.fillStyle = 'rgba(254,240,138,0.28)';
      ctx.fillRect(bx + 2 + i * 2, sy + 6 - bh + 1, 1, 1);
    }
    ctx.fillStyle = P.woodLight;
    ctx.fillRect(bx + 1, sy + 6, 14, 2);
  }
}

function drawBanquetTable(ctx: CanvasRenderingContext2D, tx: number, ty: number) {
  // 3×2 tile crimson-draped noble banquet table with chairs
  const tw = 3 * TILE_SIZE;
  const th = 2 * TILE_SIZE;

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(tx + 1, ty + 24, tw - 2, 7);

  // Two velvet chairs peeking from behind (north side)
  for (const cx of [tx + 8, tx + 32]) {
    ctx.fillStyle = P.outline;
    ctx.fillRect(cx, ty - 2, 8, 9);
    ctx.fillStyle = P.velvetMid;
    ctx.fillRect(cx + 1, ty - 1, 6, 6);
    ctx.fillStyle = P.gold;
    ctx.fillRect(cx + 1, ty - 2, 6, 1);
  }

  // Tablecloth front drape
  ctx.fillStyle = P.outline;
  ctx.fillRect(tx + 2, ty + 5, tw - 4, th - 8);
  ctx.fillStyle = P.velvetDark;
  ctx.fillRect(tx + 3, ty + 16, tw - 6, 12);
  ctx.fillStyle = P.velvetMid;
  ctx.fillRect(tx + 5, ty + 16, tw - 10, 10);
  // Gold bottom border
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(tx + 3, ty + 25, tw - 6, 2);
  ctx.fillStyle = P.goldBright;
  for (let gx = tx + 4; gx < tx + tw - 5; gx += 4) {
    ctx.fillRect(gx, ty + 25, 2, 1);
  }

  // Tabletop perspective plane
  ctx.fillStyle = P.velvetLight;
  ctx.fillRect(tx + 3, ty + 6, tw - 6, 10);
  ctx.fillStyle = P.velvetHi;
  ctx.fillRect(tx + 5, ty + 7, tw - 10, 7);
  // Gold center table runner
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(tx + 4, ty + 10, tw - 8, 3);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(tx + 5, ty + 11, tw - 10, 1);

  // Silver goblet & dark wine decanter + centerpiece candle
  ctx.fillStyle = '#d6d3d1';
  ctx.fillRect(tx + 10, ty + 8, 3, 4);
  ctx.fillRect(tx + 35, ty + 8, 3, 4);
  ctx.fillStyle = '#9f1239';
  ctx.fillRect(tx + 11, ty + 9, 1, 1);
  ctx.fillRect(tx + 36, ty + 9, 1, 1);
  ctx.fillStyle = P.goldHi;
  ctx.fillRect(tx + 23, ty + 7, 2, 5);
  ctx.fillStyle = '#fb923c';
  ctx.fillRect(tx + 23, ty + 5, 2, 2);
}

function drawBaroqueFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  canvasFill: string
) {
  // Drop shadow on gallery wall
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x + 2, y + 3, w, h);

  // Outer carved antique-gold frame
  ctx.fillStyle = P.outline;
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
  ctx.fillStyle = P.outline;
  ctx.fillRect(x + 4, y + 4, w - 8, h - 8);

  // Corner scroll flourishes
  ctx.fillStyle = P.goldHi;
  ctx.fillRect(x, y, 3, 2);
  ctx.fillRect(x, y, 2, 3);
  ctx.fillRect(x + w - 3, y, 3, 2);
  ctx.fillRect(x + w - 2, y, 2, 3);
  ctx.fillRect(x, y + h - 2, 3, 2);
  ctx.fillRect(x, y + h - 3, 2, 3);
  ctx.fillRect(x + w - 3, y + h - 2, 3, 2);
  ctx.fillRect(x + w - 2, y + h - 3, 2, 3);

  // Inner canvas background
  ctx.fillStyle = canvasFill;
  ctx.fillRect(x + 5, y + 5, w - 10, h - 10);

  // Brass museum plaque
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(Math.floor(x + w / 2 - 7), y + h + 1, 14, 3);
  ctx.fillStyle = P.goldHi;
  ctx.fillRect(Math.floor(x + w / 2 - 5), y + h + 2, 10, 1);

  // Velvet stanchion posts + rope along base of y+h+4
  const ry = y + h + 6;
  for (const px of [x + 1, x + w - 3]) {
    ctx.fillStyle = P.outline;
    ctx.fillRect(px, ry - 4, 3, 7);
    ctx.fillStyle = P.gold;
    ctx.fillRect(px + 1, ry - 3, 1, 5);
    ctx.fillStyle = P.goldHi;
    ctx.fillRect(px, ry - 4, 3, 2);
  }
  ctx.strokeStyle = P.velvetLight;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x + 3, ry - 2);
  ctx.quadraticCurveTo(x + w / 2, ry + 3, x + w - 2, ry - 2);
  ctx.stroke();
}

function drawCandelabraBase(ctx: CanvasRenderingContext2D, tx: number, ty: number) {
  const cx = tx * TILE_SIZE + 8;
  const by = ty * TILE_SIZE + 13;

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(cx, by + 1, 6, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tripod forged iron base
  ctx.fillStyle = P.ironDark;
  ctx.fillRect(cx - 5, by - 1, 10, 2);
  ctx.fillRect(cx - 3, by - 3, 6, 2);
  ctx.fillStyle = P.ironHi;
  ctx.fillRect(cx - 4, by - 1, 3, 1);

  // Tall slender stem extending upward for 3/4 feel
  ctx.fillStyle = P.outline;
  ctx.fillRect(cx - 2, by - 18, 4, 16);
  ctx.fillStyle = P.ironMid;
  ctx.fillRect(cx - 1, by - 18, 2, 16);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(cx - 2, by - 10, 4, 2);

  // Three curved candle arms
  ctx.fillStyle = P.ironMid;
  ctx.fillRect(cx - 6, by - 17, 12, 2);
  ctx.fillRect(cx - 6, by - 20, 2, 4);
  ctx.fillRect(cx + 4, by - 20, 2, 4);
  ctx.fillRect(cx - 1, by - 22, 2, 5);
  ctx.fillStyle = P.gold;
  ctx.fillRect(cx - 6, by - 20, 2, 1);
  ctx.fillRect(cx + 4, by - 20, 2, 1);
  ctx.fillRect(cx - 1, by - 22, 2, 1);

  // Ivory wax tapers
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(cx - 6, by - 23, 2, 3);
  ctx.fillRect(cx + 4, by - 23, 2, 3);
  ctx.fillRect(cx - 1, by - 25, 2, 3);
}

function drawGargoylePerch(ctx: CanvasRenderingContext2D, gx: number, gy: number) {
  const cx = gx + 16;
  const baseY = gy + 28;

  // Grounded elliptical shadow
  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 1, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2-tile tall cracked obsidian stone pillar
  ctx.fillStyle = P.outline;
  ctx.fillRect(cx - 10, gy - 6, 20, 34);
  ctx.fillStyle = P.stoneDark;
  ctx.fillRect(cx - 9, gy - 5, 18, 32);
  ctx.fillStyle = P.stoneMid;
  ctx.fillRect(cx - 8, gy - 4, 15, 29);
  ctx.fillStyle = P.stoneLight;
  ctx.fillRect(cx - 7, gy - 3, 4, 27);
  // Cracks
  ctx.fillStyle = P.outline;
  ctx.fillRect(cx + 1, gy + 4, 1, 6);
  ctx.fillRect(cx + 2, gy + 8, 2, 1);
  ctx.fillRect(cx - 4, gy + 14, 1, 5);
  ctx.fillRect(cx - 3, gy + 17, 3, 1);
  // Pillar base & capital
  ctx.fillStyle = P.stoneLight;
  ctx.fillRect(cx - 11, baseY - 4, 22, 4);
  ctx.fillRect(cx - 11, gy - 8, 22, 4);
  ctx.fillStyle = P.stoneHi;
  ctx.fillRect(cx - 11, gy - 8, 22, 1);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(cx - 10, gy - 5, 20, 1);

  // 3/4 Winged Stone Gargoyle perched atop the pillar (sharp flared bat wings & swept horns)
  const drawGargoyleWing = (side: -1 | 1) => {
    const px = (dx: number) => cx + side * dx;
    ctx.beginPath();
    ctx.moveTo(px(4), gy - 17);
    ctx.lineTo(px(9), gy - 25);   // High pointed elbow
    ctx.lineTo(px(13), gy - 23);  // Upper ridge
    ctx.lineTo(px(17), gy - 22);  // Outer flared wing-tip spur (+7px past pillar!)
    ctx.lineTo(px(15), gy - 16);  // Outer scallop tip
    ctx.lineTo(px(13), gy - 11);  // Outer membrane point
    ctx.lineTo(px(10), gy - 14);  // Inner scallop notch 1
    ctx.lineTo(px(8), gy - 10);   // Middle membrane point
    ctx.lineTo(px(5), gy - 13);   // Inner scallop notch 2
    ctx.closePath();
    ctx.fillStyle = '#182132';
    ctx.fill();
    ctx.strokeStyle = P.outline;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Raised bone arm ridge & claw spur
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(px(5), gy - 17);
    ctx.lineTo(px(9), gy - 24);
    ctx.lineTo(px(16), gy - 21);
    ctx.stroke();

    // Inner wing finger ribs
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px(9), gy - 23);
    ctx.lineTo(px(12), gy - 13);
    ctx.moveTo(px(9), gy - 23);
    ctx.lineTo(px(8), gy - 12);
    ctx.stroke();

    // Crisp rim highlight on wing elbow & tip
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px(9) - (side === -1 ? 1 : 0), gy - 25, 2, 1);
    ctx.fillRect(px(16) - (side === -1 ? 1 : 0), gy - 22, 2, 1);
  };
  drawGargoyleWing(-1);
  drawGargoyleWing(1);

  // Muscular crouched torso & haunches
  ctx.fillStyle = P.outline;
  ctx.fillRect(cx - 7, gy - 15, 14, 8);
  ctx.fillStyle = '#293548';
  ctx.fillRect(cx - 6, gy - 14, 12, 6);
  ctx.fillStyle = '#475569';
  ctx.fillRect(cx - 5, gy - 14, 4, 5);
  ctx.fillRect(cx + 1, gy - 14, 4, 5);

  // Sculpted tapered cranium, brow & jaw
  ctx.fillStyle = P.outline;
  ctx.fillRect(cx - 5, gy - 22, 10, 8);
  ctx.fillRect(cx - 4, gy - 15, 8, 3);
  ctx.fillStyle = '#334155';
  ctx.fillRect(cx - 4, gy - 21, 8, 7);
  ctx.fillRect(cx - 3, gy - 15, 6, 2);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(cx - 3, gy - 21, 6, 2); // Brow ridge
  // Flared pointed ears
  ctx.fillStyle = '#475569';
  ctx.fillRect(cx - 7, gy - 20, 2, 2);
  ctx.fillRect(cx + 5, gy - 20, 2, 2);

  // Long curved swept horns flaring outward above temples
  for (const side of [-1, 1] as const) {
    ctx.fillStyle = P.outline;
    ctx.fillRect(cx + (side === -1 ? -6 : 4), gy - 25, 2, 4);
    ctx.fillRect(cx + (side === -1 ? -8 : 6), gy - 28, 3, 4);
    ctx.fillRect(cx + (side === -1 ? -9 : 8), gy - 29, 2, 2);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(cx + (side === -1 ? -5 : 4), gy - 24, 1, 2);
    ctx.fillRect(cx + (side === -1 ? -7 : 6), gy - 27, 2, 2);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(cx + (side === -1 ? -9 : 8), gy - 29, 1, 1);
  }

  // Claws gripping capital edge
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(cx - 5, gy - 8, 2, 2);
  ctx.fillRect(cx - 2, gy - 8, 1, 2);
  ctx.fillRect(cx + 1, gy - 8, 1, 2);
  ctx.fillRect(cx + 3, gy - 8, 2, 2);

  // Valor Strongbox tucked beside pillar base
  ctx.fillStyle = P.outline;
  ctx.fillRect(cx - 16, baseY - 8, 10, 8);
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(cx - 15, baseY - 7, 8, 6);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(cx - 15, baseY - 5, 8, 1);
  ctx.fillRect(cx - 12, baseY - 6, 2, 3);
}

function drawGalleryReadingNook(ctx: CanvasRenderingContext2D) {
  // Round mahogany gothic table at (5, 16) with open grimoire & candle
  const tx = 5 * TILE_SIZE + 8;
  const ty = 16 * TILE_SIZE + 9;
  ctx.fillStyle = 'rgba(0,0,0,0.44)';
  ctx.beginPath();
  ctx.ellipse(tx, ty + 4, 8, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Pedestal base
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(tx - 2, ty - 1, 4, 6);
  ctx.fillRect(tx - 4, ty + 4, 8, 2);
  // Tabletop
  ctx.fillStyle = P.outline;
  ctx.beginPath();
  ctx.ellipse(tx, ty - 3, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.woodMid;
  ctx.beginPath();
  ctx.ellipse(tx, ty - 3, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.woodLight;
  ctx.beginPath();
  ctx.ellipse(tx, ty - 4, 6, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Open parchment grimoire + gold bookmark
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(tx - 4, ty - 6, 7, 5);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(tx - 3, ty - 5, 2, 3);
  ctx.fillRect(tx, ty - 5, 2, 3);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(tx + 4, ty - 8, 1, 4);

  // Carved crimson velvet armchair at (6, 16) facing left toward table
  const cx = 6 * TILE_SIZE + 2;
  const cy = 16 * TILE_SIZE + 2;
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.fillRect(cx + 1, cy + 12, 12, 3);
  ctx.fillStyle = P.outline;
  ctx.fillRect(cx + 2, cy - 2, 11, 14);
  // High velvet back (right side)
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(cx + 9, cy - 1, 3, 12);
  ctx.fillStyle = P.velvetDark;
  ctx.fillRect(cx + 7, cy, 4, 10);
  ctx.fillStyle = P.velvetMid;
  ctx.fillRect(cx + 8, cy + 1, 2, 8);
  // Seat cushion & carved arms
  ctx.fillStyle = P.velvetLight;
  ctx.fillRect(cx + 3, cy + 4, 6, 6);
  ctx.fillStyle = P.velvetMid;
  ctx.fillRect(cx + 3, cy + 9, 6, 2);
  ctx.fillStyle = P.woodMid;
  ctx.fillRect(cx + 3, cy + 2, 7, 2);
  ctx.fillRect(cx + 3, cy + 10, 7, 2);
  ctx.fillStyle = P.gold;
  ctx.fillRect(cx + 9, cy - 2, 3, 1);
  ctx.fillRect(cx + 3, cy + 11, 2, 2);
  ctx.fillRect(cx + 8, cy + 11, 2, 2);
}

function drawFoyerWallSconce(ctx: CanvasRenderingContext2D, x: number, y: number, side: 'left' | 'right') {
  const dir = side === 'left' ? 1 : -1;
  // Wall mounting bracket
  ctx.fillStyle = P.outline;
  ctx.fillRect(x + (dir === 1 ? -1 : -3), y - 2, 4, 7);
  ctx.fillStyle = P.ironMid;
  ctx.fillRect(x + (dir === 1 ? 0 : -2), y - 1, 2, 5);
  // Iron arm projecting inward over foyer marble
  const bx = x + dir * 3;
  ctx.fillStyle = P.ironMid;
  ctx.fillRect(Math.min(x, bx), y, Math.abs(bx - x) + 1, 2);
  // Brass cup & ivory torch candle
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(bx - 2, y - 2, 5, 3);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(bx - 1, y - 2, 3, 1);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(bx - 1, y - 6, 3, 4);
}

function drawFloorRugAndAltar(ctx: CanvasRenderingContext2D, isUnlocked: boolean) {
  const cx = 14.5 * TILE_SIZE;
  const cy = 13.5 * TILE_SIZE;

  // Plush round burgundy velvet rug (replaces radar crosshairs!)
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.arc(cx, cy + 2, 46, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.outline;
  ctx.beginPath();
  ctx.arc(cx, cy, 45, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.goldDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 44, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isUnlocked ? '#14532d' : P.velvetDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = P.goldBright;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, 39.5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = isUnlocked ? '#166534' : '#5e0e1e';
  ctx.beginPath();
  ctx.arc(cx, cy, 37, 0, Math.PI * 2);
  ctx.fill();

  // 8 miniature crimson/gold roses along rug rim
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rx = Math.round(cx + Math.cos(a) * 40);
    const ry = Math.round(cy + Math.sin(a) * 40);
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(rx - 2, ry - 1, 4, 2);
    ctx.fillStyle = isUnlocked ? '#4ade80' : '#f43f5e';
    ctx.fillRect(rx - 1, ry - 1, 2, 2);
  }

  // Central Blood Moon Rose Magic Circle (subtle gothic ornament, no radar crosshairs!)
  ctx.strokeStyle = isUnlocked ? 'rgba(74,222,128,0.65)' : 'rgba(244,63,94,0.55)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(cx, cy, 32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = isUnlocked ? 'rgba(254,240,138,0.45)' : 'rgba(217,119,6,0.45)';
  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, Math.PI * 2);
  ctx.stroke();

  // 8 curved gothic rose petals
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const px = cx + Math.cos(a) * 26;
    const py = cy + Math.sin(a) * 26;
    ctx.fillStyle = isUnlocked ? 'rgba(134,239,172,0.28)' : 'rgba(251,113,133,0.25)';
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.gold;
    ctx.fillRect(Math.round(px) - 1, Math.round(py) - 1, 2, 2);
  }

  // 4 cardinal crescent moons
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const mx = Math.round(cx + Math.cos(a) * 16);
    const my = Math.round(cy + Math.sin(a) * 16);
    ctx.fillStyle = P.goldBright;
    ctx.beginPath();
    ctx.arc(mx, my, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isUnlocked ? '#166534' : '#5e0e1e';
    ctx.beginPath();
    ctx.arc(mx + Math.cos(a) * 1.1, my + Math.sin(a) * 1.1, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Central octagonal obsidian Duel Altar pedestal (14, 13)
  const ax = 14 * TILE_SIZE;
  const ay = 13 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.beginPath();
  ctx.ellipse(ax + 8, ay + 14, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.outline;
  ctx.fillRect(ax + 2, ay + 3, 12, 11);
  ctx.fillStyle = P.stoneDark;
  ctx.fillRect(ax + 3, ay + 4, 10, 9);
  ctx.fillStyle = P.stoneLight;
  ctx.fillRect(ax + 2, ay + 2, 12, 4);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(ax + 3, ay + 11, 10, 2);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(ax + 3, ay + 2, 10, 1);
}

function createManorBackgroundCanvas(isUnlocked: boolean): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = MANOR_COLS * TILE_SIZE; // 464 px
  canvas.height = MANOR_ROWS * TILE_SIZE; // 384 px
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Void backdrop
  ctx.fillStyle = P.voidBg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // ── 1. Floors by Zone ───────────────────────────────────────────────────────
  for (let y = 0; y < MANOR_ROWS; y++) {
    for (let x = 0; x < MANOR_COLS; x++) {
      if (!isInsideManorFloorOrWall(x, y)) continue;
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;

      // Mezzanine balcony floor (x=6..22, y=3..5)
      if (y >= 3 && y <= 5 && x >= 6 && x <= 22) {
        ctx.fillStyle = (x + y) % 2 === 0 ? P.mezzA : P.mezzB;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(px, py + TILE_SIZE - 1, TILE_SIZE, 1);
        ctx.fillRect(px + TILE_SIZE - 1, py, 1, TILE_SIZE);
        continue;
      }

      // Grand Ballroom checkered black-burgundy marble (x=9..19, y=9..17)
      if (y >= 9 && y <= 17 && x >= 9 && x <= 19) {
        const dark = (x + y) % 2 === 0;
        ctx.fillStyle = dark ? P.marbleDark : P.marbleMid;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        if (!dark && (x * 5 + y * 3) % 4 === 0) {
          ctx.fillStyle = P.marbleVein;
          ctx.fillRect(px + 2, py + 4, 5, 1);
          ctx.fillRect(px + 7, py + 5, 4, 1);
          ctx.fillRect(px + 10, py + 9, 4, 1);
        }
        ctx.fillStyle = 'rgba(255,215,220,0.04)';
        ctx.fillRect(px, py, TILE_SIZE, 1);
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(px, py + TILE_SIZE - 1, TILE_SIZE, 1);
        ctx.fillRect(px + TILE_SIZE - 1, py, 1, TILE_SIZE);
        continue;
      }

      // West Wing — Cursed Gallery dark parquet (x=1..8, y=10..17)
      if (y >= 10 && y <= 17 && x >= 1 && x <= 8) {
        ctx.fillStyle = (y % 2 === 0) ? P.parquetA : P.parquetB;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = P.parquetLine;
        ctx.fillRect(px, py + 7, TILE_SIZE, 1);
        ctx.fillRect(px, py + 15, TILE_SIZE, 1);
        if (x % 2 === 0) ctx.fillRect(px + 8, py, 1, 7);
        else ctx.fillRect(px + 4, py + 8, 1, 7);
        continue;
      }

      // East Wing — Crimson Parlor dark parquet (x=20..27, y=10..17)
      if (y >= 10 && y <= 17 && x >= 20 && x <= 27) {
        ctx.fillStyle = (y % 2 === 0) ? P.parquetA : P.parquetB;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = P.parquetLine;
        ctx.fillRect(px, py + 7, TILE_SIZE, 1);
        ctx.fillRect(px, py + 15, TILE_SIZE, 1);
        if (x % 2 === 0) ctx.fillRect(px + 4, py, 1, 7);
        else ctx.fillRect(px + 10, py + 8, 1, 7);
        continue;
      }

      // South Entry Foyer marble (x=11..17, y=18..22)
      if (y >= 18 && y <= 22 && x >= 11 && x <= 17) {
        ctx.fillStyle = (x + y) % 2 === 0 ? P.marbleDark : P.marbleMid;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.fillRect(px, py + TILE_SIZE - 1, TILE_SIZE, 1);
        ctx.fillRect(px + TILE_SIZE - 1, py, 1, TILE_SIZE);
      }
    }
  }

  // Gold ballroom floor inlay border
  ctx.strokeStyle = P.goldDark;
  ctx.lineWidth = 1;
  ctx.strokeRect(9 * TILE_SIZE + 1.5, 9 * TILE_SIZE + 1.5, 11 * TILE_SIZE - 3, 9 * TILE_SIZE - 3);

  // ── 2. Carpets & Wing Runners ───────────────────────────────────────────────
  // South Entry Foyer welcome runner (x=13..15, y=17..22)
  ctx.fillStyle = P.velvetDark;
  ctx.fillRect(13 * TILE_SIZE, 17 * TILE_SIZE, 3 * TILE_SIZE, 6 * TILE_SIZE);
  ctx.fillStyle = P.velvetMid;
  ctx.fillRect(13 * TILE_SIZE + 3, 17 * TILE_SIZE, 3 * TILE_SIZE - 6, 6 * TILE_SIZE);
  ctx.fillStyle = P.gold;
  ctx.fillRect(13 * TILE_SIZE + 2, 17 * TILE_SIZE, 1, 6 * TILE_SIZE);
  ctx.fillRect(16 * TILE_SIZE - 3, 17 * TILE_SIZE, 1, 6 * TILE_SIZE);

  // Hearthstone apron in front of Grand Crimson Hearth (x=13..15, y=9)
  ctx.fillStyle = P.stoneDark;
  ctx.fillRect(12 * TILE_SIZE + 8, 9 * TILE_SIZE, 4 * TILE_SIZE, 14);
  ctx.fillStyle = P.stoneMid;
  ctx.fillRect(12 * TILE_SIZE + 10, 9 * TILE_SIZE + 1, 4 * TILE_SIZE - 4, 11);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(12 * TILE_SIZE + 8, 9 * TILE_SIZE + 13, 4 * TILE_SIZE, 1);

  // West Wing Cursed Gallery unified rectangular burgundy rug framing Phantom Bug & Giratina
  const wRugX = 2 * TILE_SIZE + 2;
  const wRugY = 10 * TILE_SIZE + 2;
  const wRugW = 5 * TILE_SIZE + 12;
  const wRugH = 5 * TILE_SIZE + 6;
  ctx.fillStyle = P.velvetDark;
  ctx.fillRect(wRugX, wRugY, wRugW, wRugH);
  ctx.fillStyle = P.velvetMid;
  ctx.fillRect(wRugX + 3, wRugY + 3, wRugW - 6, wRugH - 6);
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 1;
  ctx.strokeRect(wRugX + 2.5, wRugY + 2.5, wRugW - 5, wRugH - 5);
  ctx.strokeStyle = P.goldDark;
  ctx.strokeRect(wRugX + 5.5, wRugY + 5.5, wRugW - 11, wRugH - 11);
  // Corner gold rosette accents
  for (const [ox, oy] of [
    [wRugX + 4, wRugY + 4],
    [wRugX + wRugW - 6, wRugY + 4],
    [wRugX + 4, wRugY + wRugH - 6],
    [wRugX + wRugW - 6, wRugY + wRugH - 6],
  ]) {
    ctx.fillStyle = P.goldBright;
    ctx.fillRect(ox, oy, 2, 2);
  }
  // Seamless doorway runner connecting West Gallery rug into Grand Ballroom arch
  ctx.fillStyle = P.velvetDark;
  ctx.fillRect(7 * TILE_SIZE + 10, 12 * TILE_SIZE + 2, 2 * TILE_SIZE - 10, 2 * TILE_SIZE + 10);
  ctx.fillStyle = P.velvetMid;
  ctx.fillRect(7 * TILE_SIZE + 6, 12 * TILE_SIZE + 5, 2 * TILE_SIZE - 6, 2 * TILE_SIZE + 4);
  ctx.fillStyle = P.gold;
  ctx.fillRect(7 * TILE_SIZE + 12, 12 * TILE_SIZE + 2, 2 * TILE_SIZE - 12, 1);
  ctx.fillRect(7 * TILE_SIZE + 12, 14 * TILE_SIZE + 11, 2 * TILE_SIZE - 12, 1);

  // Giratina Distortion Rift medallion (4, 13)
  const gCx = 4.5 * TILE_SIZE;
  const gCy = 13.5 * TILE_SIZE;
  ctx.fillStyle = '#1e1033';
  ctx.beginPath();
  ctx.arc(gCx, gCy, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9333ea';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(gCx, gCy, 12, 0, Math.PI * 2);
  ctx.stroke();

  // East Wing Crimson Parlor runner (symmetric seamless T-junction under Ouroboros Art & Urshifu)
  ctx.fillStyle = P.velvetDark;
  ctx.fillRect(20 * TILE_SIZE, 12 * TILE_SIZE + 2, 6 * TILE_SIZE, 2 * TILE_SIZE + 10);
  ctx.fillStyle = P.velvetMid;
  ctx.fillRect(20 * TILE_SIZE + 3, 12 * TILE_SIZE + 5, 6 * TILE_SIZE - 6, 2 * TILE_SIZE + 4);
  ctx.strokeStyle = P.gold;
  ctx.strokeRect(20 * TILE_SIZE + 2.5, 12 * TILE_SIZE + 4.5, 6 * TILE_SIZE - 5, 2 * TILE_SIZE + 5);
  // Seamless vertical approach mat under Ouroboros Art
  ctx.fillStyle = P.velvetDark;
  ctx.fillRect(24 * TILE_SIZE + 4, 10 * TILE_SIZE + 2, 2 * TILE_SIZE + 8, 2 * TILE_SIZE + 6);
  ctx.fillStyle = P.velvetMid;
  ctx.fillRect(24 * TILE_SIZE + 7, 10 * TILE_SIZE + 4, 2 * TILE_SIZE + 2, 2 * TILE_SIZE + 6);
  ctx.fillStyle = P.gold;
  ctx.fillRect(24 * TILE_SIZE + 6, 10 * TILE_SIZE + 3, 1, 2 * TILE_SIZE + 2);
  ctx.fillRect(27 * TILE_SIZE - 7, 10 * TILE_SIZE + 3, 1, 2 * TILE_SIZE + 2);
  ctx.fillRect(24 * TILE_SIZE + 6, 10 * TILE_SIZE + 3, 2 * TILE_SIZE + 4, 1);

  // Urshifu martial crest (24, 12) framed cleanly inside vertical mat
  const uCx = 24.5 * TILE_SIZE;
  const uCy = 12.5 * TILE_SIZE;
  ctx.fillStyle = '#3b0b12';
  ctx.beginPath();
  ctx.arc(uCx, uCy, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(uCx, uCy, 9.5, 0, Math.PI * 2);
  ctx.stroke();

  // Stepped Crimson Dais under Obsidian Throne (x=12..16, y=3..4)
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(12 * TILE_SIZE - 2, 3 * TILE_SIZE + 2, 5 * TILE_SIZE + 4, 2 * TILE_SIZE + 4);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(12 * TILE_SIZE, 3 * TILE_SIZE, 5 * TILE_SIZE, 2 * TILE_SIZE + 2);
  ctx.fillStyle = P.velvetDark;
  ctx.fillRect(12 * TILE_SIZE + 2, 3 * TILE_SIZE, 5 * TILE_SIZE - 4, 2 * TILE_SIZE - 2);
  ctx.fillStyle = P.velvetMid;
  ctx.fillRect(12 * TILE_SIZE + 5, 3 * TILE_SIZE, 5 * TILE_SIZE - 10, 2 * TILE_SIZE - 5);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(12 * TILE_SIZE + 2, 5 * TILE_SIZE - 2, 5 * TILE_SIZE - 4, 1);

  // Round Velvet Ballroom Rug & Blood Moon Rose Circle + Altar
  drawFloorRugAndAltar(ctx, isUnlocked);

  // ── 3. North Mezzanine Walls, Stained Glass, Drapes & Throne ────────────────
  drawBrickWall(ctx, 5 * TILE_SIZE, 0, 19 * TILE_SIZE, 3 * TILE_SIZE);
  // Cornice top & bottom molding
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(5 * TILE_SIZE, 0, 19 * TILE_SIZE, 3);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(5 * TILE_SIZE, 1, 19 * TILE_SIZE, 1);
  ctx.fillStyle = P.stoneDark;
  ctx.fillRect(6 * TILE_SIZE, 3 * TILE_SIZE - 3, 17 * TILE_SIZE, 3);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(6 * TILE_SIZE, 3 * TILE_SIZE - 1, 17 * TILE_SIZE, 1);

  // 3 tall red-violet lancet stained-glass windows (wider center rose-lancet framing throne)
  drawLancetWindow(ctx, 7 * TILE_SIZE + 2, 6, 28, 34, false);
  drawLancetWindow(ctx, 12 * TILE_SIZE + 10, 3, 60, 40, true);
  drawLancetWindow(ctx, 20 * TILE_SIZE + 2, 6, 28, 34, false);

  // Pilasters along mezzanine north wall
  for (const px of [6, 9, 10, 18, 19, 22]) {
    drawPilaster(ctx, px * TILE_SIZE + 4, 3, 8, 3 * TILE_SIZE - 5);
  }

  // Massive velvet curtains flanking the Obsidian Throne
  drawVelvetDrape(ctx, 11 * TILE_SIZE + 1, 4, 24, 42, 'left');
  drawVelvetDrape(ctx, 16 * TILE_SIZE + 7, 4, 24, 42, 'right');

  // Towering bat-wing Obsidian Throne
  drawObsidianThrone(ctx, 13 * TILE_SIZE, 1 * TILE_SIZE);

  // Mezzanine Outer Side Walls
  drawBrickWall(ctx, 5 * TILE_SIZE, 0, TILE_SIZE, 7 * TILE_SIZE);
  drawBrickWall(ctx, 23 * TILE_SIZE, 0, TILE_SIZE, 7 * TILE_SIZE);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(6 * TILE_SIZE - 1, 0, 1, 6 * TILE_SIZE);
  ctx.fillRect(23 * TILE_SIZE, 0, 1, 6 * TILE_SIZE);

  // ── 4. Mezzanine Balustrade, Split Staircases & Under-Mezzanine Drop Wall ───
  // Under-mezzanine 2-story masonry drop wall behind hearth (x=12..16, y=6..8)
  drawBrickWall(ctx, 12 * TILE_SIZE, 6 * TILE_SIZE, 5 * TILE_SIZE, 3 * TILE_SIZE);
  // Subtle recessed arches on left & right of hearth
  for (const ax of [12 * TILE_SIZE + 3, 16 * TILE_SIZE + 3]) {
    ctx.fillStyle = P.outline;
    ctx.fillRect(ax, 7 * TILE_SIZE + 2, 10, 26);
    ctx.fillStyle = '#1b070e';
    ctx.fillRect(ax + 1, 7 * TILE_SIZE + 4, 8, 22);
    // Wall sconce iron bracket
    ctx.fillStyle = P.ironMid;
    ctx.fillRect(ax + 4, 7 * TILE_SIZE + 13, 2, 5);
    ctx.fillStyle = P.gold;
    ctx.fillRect(ax + 3, 7 * TILE_SIZE + 12, 4, 1);
  }

  // Grand Crimson Hearth tucked into central under-mezzanine niche
  drawGrandCrimsonHearth(ctx, 13 * TILE_SIZE, 7 * TILE_SIZE);

  // Balustrade segments along y=6: left (6..8), center over hearth (12..16), right (20..22)
  const drawBalustrade = (bx: number, bw: number) => {
    const by = 6 * TILE_SIZE;
    ctx.fillStyle = P.outline;
    ctx.fillRect(bx, by, bw, 12);
    ctx.fillStyle = P.stoneDark;
    ctx.fillRect(bx, by + 2, bw, 9);
    // Balusters
    for (let sx = bx + 4; sx < bx + bw - 3; sx += 6) {
      ctx.fillStyle = P.stoneLight;
      ctx.fillRect(sx, by + 3, 2, 6);
      ctx.fillStyle = P.goldDark;
      ctx.fillRect(sx, by + 5, 2, 1);
    }
    // Top rail
    ctx.fillStyle = P.stoneLight;
    ctx.fillRect(bx, by, bw, 3);
    ctx.fillStyle = P.gold;
    ctx.fillRect(bx, by, bw, 1);
    // Bottom plinth
    ctx.fillStyle = P.stoneMid;
    ctx.fillRect(bx, by + 9, bw, 3);
  };
  drawBalustrade(6 * TILE_SIZE, 3 * TILE_SIZE);
  drawBalustrade(12 * TILE_SIZE, 5 * TILE_SIZE);
  drawBalustrade(20 * TILE_SIZE, 3 * TILE_SIZE);

  // Overhang drop shadow beneath central mezzanine balcony (sells 2-story height)
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.fillRect(12 * TILE_SIZE, 6 * TILE_SIZE + 12, 5 * TILE_SIZE, 5);

  // Grand Split Staircases (Left: x=9..11, Right: x=17..19, y=6..8)
  drawGrandStaircase(ctx, 9 * TILE_SIZE, 6 * TILE_SIZE);
  drawGrandStaircase(ctx, 17 * TILE_SIZE, 6 * TILE_SIZE);

  // ── 5. Wing North Walls, Wainscoting & Outer Walls ──────────────────────────
  // West Wing north wall (x=0..8, y=7..8) + wainscoted base (x=1..7, y=9)
  drawBrickWall(ctx, 0, 7 * TILE_SIZE, 9 * TILE_SIZE, 2 * TILE_SIZE);
  drawWainscotWall(ctx, 1 * TILE_SIZE, 9 * TILE_SIZE, 7 * TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(0, 7 * TILE_SIZE, 9 * TILE_SIZE, 2);

  // East Wing north wall (x=20..28, y=7..8) + wainscoted base (x=21..27, y=9)
  drawBrickWall(ctx, 20 * TILE_SIZE, 7 * TILE_SIZE, 9 * TILE_SIZE, 2 * TILE_SIZE);
  drawWainscotWall(ctx, 21 * TILE_SIZE, 9 * TILE_SIZE, 7 * TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(20 * TILE_SIZE, 7 * TILE_SIZE, 9 * TILE_SIZE, 2);

  // Outer West & East walls
  drawBrickWall(ctx, 0, 7 * TILE_SIZE, TILE_SIZE, 12 * TILE_SIZE);
  drawBrickWall(ctx, 28 * TILE_SIZE, 7 * TILE_SIZE, TILE_SIZE, 12 * TILE_SIZE);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(TILE_SIZE - 1, 9 * TILE_SIZE, 1, 9 * TILE_SIZE);
  ctx.fillRect(28 * TILE_SIZE, 9 * TILE_SIZE, 1, 9 * TILE_SIZE);

  // Open Gothic Archway Piers connecting Wings to Ballroom
  drawPilaster(ctx, 8 * TILE_SIZE + 2, 9 * TILE_SIZE, 12, 2 * TILE_SIZE);
  drawPilaster(ctx, 8 * TILE_SIZE + 2, 17 * TILE_SIZE, 12, 2 * TILE_SIZE);
  drawPilaster(ctx, 20 * TILE_SIZE + 2, 9 * TILE_SIZE, 12, 2 * TILE_SIZE);
  drawPilaster(ctx, 20 * TILE_SIZE + 2, 17 * TILE_SIZE, 12, 2 * TILE_SIZE);

  // Tattered crimson drapes hanging on East Wing wall (stops cleanly above Gargoyle wings)
  drawVelvetDrape(ctx, 27 * TILE_SIZE + 7, 10 * TILE_SIZE, 9, 28, 'right', true);

  // ── 6. Baroque Paintings + Velvet Stanchions ────────────────────────────────
  // Phantom Bug (West Wing Cursed Gallery, x=2..4, y=8..9)
  drawBaroqueFrame(ctx, 2 * TILE_SIZE + 3, 8 * TILE_SIZE - 2, 42, 24, '#071110');
  // Ouroboros Art (East Wing Crimson Parlor, x=24..26, y=8..9)
  drawBaroqueFrame(ctx, 24 * TILE_SIZE + 3, 8 * TILE_SIZE - 2, 42, 24, '#1b060d');

  // ── 7. Wing Furniture, Reading Nook & Gargoyle Perch ────────────────────────
  drawBookshelf(ctx, 1 * TILE_SIZE, 11 * TILE_SIZE);
  drawBookshelf(ctx, 1 * TILE_SIZE, 15 * TILE_SIZE);
  drawGalleryReadingNook(ctx);
  drawBanquetTable(ctx, 22 * TILE_SIZE, 15 * TILE_SIZE);
  drawGargoylePerch(ctx, 26 * TILE_SIZE, 14 * TILE_SIZE);

  // ── 8. South Wing Walls & South Entry Foyer ─────────────────────────────────
  drawBrickWall(ctx, 0, 18 * TILE_SIZE, 11 * TILE_SIZE, TILE_SIZE);
  drawBrickWall(ctx, 18 * TILE_SIZE, 18 * TILE_SIZE, 11 * TILE_SIZE, TILE_SIZE);
  // Top gold cap on south wing walls
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(0, 18 * TILE_SIZE, 11 * TILE_SIZE, 2);
  ctx.fillRect(18 * TILE_SIZE, 18 * TILE_SIZE, 11 * TILE_SIZE, 2);

  // Foyer side walls (x=10, x=18, y=19..23)
  drawBrickWall(ctx, 10 * TILE_SIZE, 19 * TILE_SIZE, TILE_SIZE, 5 * TILE_SIZE);
  drawBrickWall(ctx, 18 * TILE_SIZE, 19 * TILE_SIZE, TILE_SIZE, 5 * TILE_SIZE);
  // Foyer south threshold wall (y=23)
  drawBrickWall(ctx, 10 * TILE_SIZE, 23 * TILE_SIZE, 9 * TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(10 * TILE_SIZE, 23 * TILE_SIZE, 9 * TILE_SIZE, 2);
  // Warm symmetric foyer wall torch sconces leading from EXIT to Grand Ballroom
  for (const s of FOYER_SCONCES) {
    drawFoyerWallSconce(ctx, s.x, s.y, s.side);
  }
  // Entrance archway columns
  drawPilaster(ctx, 10 * TILE_SIZE + 2, 18 * TILE_SIZE, 12, TILE_SIZE);
  drawPilaster(ctx, 18 * TILE_SIZE + 2, 18 * TILE_SIZE, 12, TILE_SIZE);

  // Exit Mat at (14, 23)
  const ex = MANOR_EXIT_TILE.x * TILE_SIZE;
  const ey = MANOR_EXIT_TILE.y * TILE_SIZE;
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(ex - 4, ey, TILE_SIZE + 8, TILE_SIZE);
  ctx.fillStyle = P.velvetMid;
  ctx.fillRect(ex - 2, ey + 1, TILE_SIZE + 4, TILE_SIZE - 2);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(ex - 2, ey + 1, TILE_SIZE + 4, 1);
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 6, P.goldHi, 1, 'center');

  // ── 9. All Candelabra Bases (Flames animated in renderManorScene) ───────────
  for (const [cx, cy] of ALL_CANDELABRA) {
    drawCandelabraBase(ctx, cx, cy);
  }

  return canvas;
}

function drawUrshifuLoadingFallback(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number) {
  const py = y + Math.round(Math.sin(tick * 0.14) * 1.5);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(x + 3, y + 13, 10, 2);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x + 4, py + 4, 8, 9);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x + 5, py + 2, 6, 2);
}

// ── Particle Pools ───────────────────────────────────────────────────────────
const ROSE_PETALS = Array.from({ length: 18 }, (_, i) => ({
  x: 24 + ((i * 53) % 416),
  y: 28 + ((i * 37) % 310),
  speed: 0.14 + (i % 4) * 0.045,
  sway: 0.025 + (i % 3) * 0.012,
  amp: 5 + (i % 4) * 2.5,
  phase: i * 1.37,
  color: i % 3 === 0 ? '#be123c' : i % 3 === 1 ? '#881337' : '#e11d48',
}));

const HEARTH_EMBERS = Array.from({ length: 14 }, (_, i) => ({
  dx: -12 + ((i * 19) % 25),
  speed: 0.24 + (i % 4) * 0.08,
  life: 28 + (i % 3) * 14,
  phase: i * 9,
  color: i % 3 === 0 ? '#fbbf24' : i % 3 === 1 ? '#f97316' : '#f43f5e',
}));

const CHANDELIER_GLINTS = Array.from({ length: 6 }, (_, i) => ({
  ang: (i * Math.PI * 2) / 6,
  dist: 24 + (i % 3) * 16,
  speed: 0.008 + (i % 2) * 0.005,
  phase: i * 1.7,
}));

function drawSparkle(ctx: CanvasRenderingContext2D, x: number, y: number, col: string, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = col;
  const rx = Math.round(x);
  const ry = Math.round(y);
  ctx.fillRect(rx - 2, ry, 5, 1);
  ctx.fillRect(rx, ry - 2, 1, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(rx, ry, 1, 1);
  ctx.restore();
}

// Live Boss Trial Progress & Zone State
let manorShieldsBroken: number | null = null;
let lastManorZone: string | null = null;

export function setManorTrialProgress(shieldsBroken: number) {
  manorShieldsBroken = Math.max(0, Math.min(4, Math.floor(shieldsBroken)));
}

function getEffectiveManorZone(tx: number, ty: number): string {
  if (ty >= 18) return 'Entry Foyer';
  if (ty <= 5) return 'Obsidian Mezzanine';
  if (ty >= 6 && ty <= 8) return 'Grand Staircase';
  if (tx <= 8) return 'Cursed Gallery';
  if (tx >= 20) return 'Crimson Parlor';
  return 'Grand Ballroom';
}

function drawCandelabraUpperAndFlames(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  tick: number,
  isValorFlame: boolean,
  idx: number
) {
  const cx = tx * TILE_SIZE + 8;
  const by = ty * TILE_SIZE + 13;

  // Upper slender stem, curved arms & ivory wax tapers (sorted against Hero Y)
  ctx.fillStyle = P.outline;
  ctx.fillRect(cx - 2, by - 18, 4, 15);
  ctx.fillStyle = P.ironMid;
  ctx.fillRect(cx - 1, by - 18, 2, 15);
  ctx.fillStyle = P.goldDark;
  ctx.fillRect(cx - 2, by - 10, 4, 2);

  ctx.fillStyle = P.ironMid;
  ctx.fillRect(cx - 6, by - 17, 12, 2);
  ctx.fillRect(cx - 6, by - 20, 2, 4);
  ctx.fillRect(cx + 4, by - 20, 2, 4);
  ctx.fillRect(cx - 1, by - 22, 2, 5);
  ctx.fillStyle = P.gold;
  ctx.fillRect(cx - 6, by - 20, 2, 1);
  ctx.fillRect(cx + 4, by - 20, 2, 1);
  ctx.fillRect(cx - 1, by - 22, 2, 1);

  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(cx - 6, by - 23, 2, 3);
  ctx.fillRect(cx + 4, by - 23, 2, 3);
  ctx.fillRect(cx - 1, by - 25, 2, 3);

  // Soft pulsing glow (emerald-gold Valor flame vs crimson-amber nightmare flame)
  const rad = 20 + Math.sin(tick * 0.14 + idx) * 2.5;
  const cg = ctx.createRadialGradient(cx, by - 22, 2, cx, by - 22, rad);
  if (isValorFlame) {
    cg.addColorStop(0, 'rgba(74,222,128,0.40)');
    cg.addColorStop(0.55, 'rgba(250,204,21,0.16)');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
  } else {
    cg.addColorStop(0, 'rgba(248,113,113,0.32)');
    cg.addColorStop(0.6, 'rgba(245,158,11,0.10)');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
  }
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(cx, by - 22, rad, 0, Math.PI * 2);
  ctx.fill();

  const flames: ReadonlyArray<[number, number]> = [
    [cx - 6, by - 25],
    [cx + 4, by - 25],
    [cx - 1, by - 27],
  ];
  flames.forEach(([fx, fy], fi) => {
    const fOff = Math.round(Math.sin(tick * 0.25 + idx + fi * 1.8) * 0.6);
    ctx.fillStyle = isValorFlame ? '#22c55e' : '#f97316';
    ctx.fillRect(fx, fy + fOff, 2, 2);
    ctx.fillStyle = isValorFlame ? '#fef08a' : '#fef08a';
    ctx.fillRect(fx, fy + 1, 1, 1);
  });
}

function drawGargoyleUpperAndEyes(ctx: CanvasRenderingContext2D, tick: number, isUnlocked: boolean) {
  const gx = 26 * TILE_SIZE;
  const gy = 14 * TILE_SIZE;
  const cx = gx + 16;

  // Pillar capital lip
  ctx.fillStyle = P.stoneLight;
  ctx.fillRect(cx - 11, gy - 8, 22, 4);
  ctx.fillStyle = P.stoneHi;
  ctx.fillRect(cx - 11, gy - 8, 22, 1);

  const drawGargoyleWing = (side: -1 | 1) => {
    const px = (dx: number) => cx + side * dx;
    ctx.beginPath();
    ctx.moveTo(px(4), gy - 17);
    ctx.lineTo(px(9), gy - 25);
    ctx.lineTo(px(13), gy - 23);
    ctx.lineTo(px(17), gy - 22);
    ctx.lineTo(px(15), gy - 16);
    ctx.lineTo(px(13), gy - 11);
    ctx.lineTo(px(10), gy - 14);
    ctx.lineTo(px(8), gy - 10);
    ctx.lineTo(px(5), gy - 13);
    ctx.closePath();
    ctx.fillStyle = '#182132';
    ctx.fill();
    ctx.strokeStyle = P.outline;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(px(5), gy - 17);
    ctx.lineTo(px(9), gy - 24);
    ctx.lineTo(px(16), gy - 21);
    ctx.stroke();

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px(9), gy - 23);
    ctx.lineTo(px(12), gy - 13);
    ctx.moveTo(px(9), gy - 23);
    ctx.lineTo(px(8), gy - 12);
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px(9) - (side === -1 ? 1 : 0), gy - 25, 2, 1);
    ctx.fillRect(px(16) - (side === -1 ? 1 : 0), gy - 22, 2, 1);
  };
  drawGargoyleWing(-1);
  drawGargoyleWing(1);

  ctx.fillStyle = P.outline;
  ctx.fillRect(cx - 7, gy - 15, 14, 8);
  ctx.fillStyle = '#293548';
  ctx.fillRect(cx - 6, gy - 14, 12, 6);
  ctx.fillStyle = '#475569';
  ctx.fillRect(cx - 5, gy - 14, 4, 5);
  ctx.fillRect(cx + 1, gy - 14, 4, 5);

  ctx.fillStyle = P.outline;
  ctx.fillRect(cx - 5, gy - 22, 10, 8);
  ctx.fillRect(cx - 4, gy - 15, 8, 3);
  ctx.fillStyle = '#334155';
  ctx.fillRect(cx - 4, gy - 21, 8, 7);
  ctx.fillRect(cx - 3, gy - 15, 6, 2);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(cx - 3, gy - 21, 6, 2);
  ctx.fillStyle = '#475569';
  ctx.fillRect(cx - 7, gy - 20, 2, 2);
  ctx.fillRect(cx + 5, gy - 20, 2, 2);

  for (const side of [-1, 1] as const) {
    ctx.fillStyle = P.outline;
    ctx.fillRect(cx + (side === -1 ? -6 : 4), gy - 25, 2, 4);
    ctx.fillRect(cx + (side === -1 ? -8 : 6), gy - 28, 3, 4);
    ctx.fillRect(cx + (side === -1 ? -9 : 8), gy - 29, 2, 2);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(cx + (side === -1 ? -5 : 4), gy - 24, 1, 2);
    ctx.fillRect(cx + (side === -1 ? -7 : 6), gy - 27, 2, 2);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(cx + (side === -1 ? -9 : 8), gy - 29, 1, 1);
  }

  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(cx - 5, gy - 8, 2, 2);
  ctx.fillRect(cx - 2, gy - 8, 1, 2);
  ctx.fillRect(cx + 1, gy - 8, 1, 2);
  ctx.fillRect(cx + 3, gy - 8, 2, 2);

  const eyeLit = tick % 26 < 20;
  ctx.fillStyle = isUnlocked ? (eyeLit ? '#4ade80' : '#166534') : eyeLit ? '#ef4444' : '#7f1d1d';
  ctx.fillRect(cx - 3, gy - 18, 2, 2);
  ctx.fillRect(cx + 1, gy - 18, 2, 2);
}

function drawDuelAltarFloatingBlades(ctx: CanvasRenderingContext2D, tick: number, isUnlocked: boolean) {
  const cx = 14.5 * TILE_SIZE;
  const cy = 13.5 * TILE_SIZE;
  const bob = Math.sin(tick * 0.08) * 1.8;

  const aGlow = ctx.createRadialGradient(cx, cy - 3, 2, cx, cy - 3, 18);
  aGlow.addColorStop(0, isUnlocked ? 'rgba(74,222,128,0.45)' : 'rgba(244,63,94,0.42)');
  aGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aGlow;
  ctx.beginPath();
  ctx.arc(cx, cy - 3, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, cy - 4 + bob);
  ctx.strokeStyle = isUnlocked ? '#4ade80' : '#fb7185';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-5, -5);
  ctx.lineTo(5, 5);
  ctx.moveTo(5, -5);
  ctx.lineTo(-5, 5);
  ctx.stroke();
  ctx.fillStyle = isUnlocked ? '#fde047' : '#ef4444';
  ctx.fillRect(-2, -2, 4, 4);
  ctx.restore();
}

function drawSentinel(
  ctx: CanvasRenderingContext2D,
  who: 'darkrai' | 'giratina' | 'urshifu',
  tick: number,
  isUnlocked: boolean,
  pmdAnimator?: PokemonPMDAnimator
) {
  if (who === 'darkrai') {
    const dX = 14 * TILE_SIZE + 8;
    const dY = 3 * TILE_SIZE + 14;
    const dHover = Math.sin(tick * 0.06) * 1.4;
    const dAura = 12 + Math.sin(tick * 0.08) * 1.8;
    ctx.strokeStyle = isUnlocked ? 'rgba(74,222,128,0.55)' : 'rgba(239,68,68,0.62)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(dX, dY - 6 + dHover, dAura, 0, Math.PI * 2);
    ctx.stroke();
    const darkraiPmd = pmdAnimator?.draw(ctx, 'darkrai', 'idle', 'down', dX, dY + dHover * 0.5, tick, 0.98);
    if (!darkraiPmd) {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(dX - 6, dY - 14 + dHover, 12, 12);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(dX - 4, dY - 10 + dHover, 8, 2);
    }
    for (let i = 0; i < 3; i++) {
      const ang = tick * 0.05 + (i * Math.PI * 2) / 3;
      ctx.fillStyle = isUnlocked ? '#4ade80' : i % 2 === 0 ? '#ef4444' : '#a855f7';
      ctx.fillRect(
        Math.round(dX + Math.cos(ang) * 14 - 1),
        Math.round(dY - 6 + dHover + Math.sin(ang) * 5 - 1),
        2,
        2
      );
    }
    return;
  }

  if (who === 'giratina') {
    const gX = 4 * TILE_SIZE + 8;
    const gY = 13 * TILE_SIZE + 14;
    const gHover = Math.sin(tick * 0.07) * 1.4;
    const giratinaPmd = pmdAnimator?.draw(ctx, 'giratina', 'idle', 'right', gX, gY + gHover * 0.4, tick, 0.88);
    if (!giratinaPmd) {
      ctx.fillStyle = '#4c1d95';
      ctx.fillRect(gX - 6, gY - 14 + gHover, 12, 12);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(gX - 4, gY - 12 + gHover, 8, 2);
    }
    return;
  }

  const uX = 24 * TILE_SIZE + 8;
  const uY = 12 * TILE_SIZE + 14;
  const urshifuPmd = pmdAnimator?.draw(ctx, 'urshifu', 'idle', 'down', uX, uY, tick, 0.82);
  if (!urshifuPmd) {
    drawUrshifuLoadingFallback(ctx, 24 * TILE_SIZE, 12 * TILE_SIZE, tick);
  }
}

export function renderManorScene(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator,
  playerTileY = 999
) {
  const seals = getAbyssalSeals();
  const isUnlocked = seals.valor;
  const effectiveBroken = manorShieldsBroken !== null ? manorShieldsBroken : isUnlocked ? 4 : 0;

  if ((!cachedManorBg || cachedSealUnlockState !== isUnlocked) && typeof document !== 'undefined') {
    cachedManorBg = createManorBackgroundCanvas(isUnlocked);
    cachedSealUnlockState = isUnlocked;
  }

  if (cachedManorBg) {
    ctx.drawImage(cachedManorBg, 0, 0);
  }

  // 1. Animated Phantom Bug Canvas (x=2..4, y=8..9)
  {
    const bx = 2 * TILE_SIZE + 24;
    const by = 8 * TILE_SIZE + 10;
    const glitch = tick % 28 < 3 ? Math.round(Math.sin(tick * 2) * 2) : 0;

    // Subtle scanlines
    ctx.fillStyle = isUnlocked ? 'rgba(74,222,128,0.12)' : 'rgba(45,212,191,0.12)';
    const scanY = by - 5 + (tick % 12);
    ctx.fillRect(bx - 14, scanY, 28, 1);

    // Winged digital glitch-scarab silhouette
    ctx.fillStyle = isUnlocked ? '#4ade80' : '#2dd4bf';
    ctx.fillRect(bx - 4 + glitch, by - 3, 8, 6);
    ctx.fillRect(bx - 9 + glitch, by - 2, 4, 4);
    ctx.fillRect(bx + 5 + glitch, by - 2, 4, 4);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(bx - 2 + glitch, by - 2, 1, 2);
    ctx.fillRect(bx + 1 + glitch, by - 2, 1, 2);
    // Crimson code shards
    ctx.fillStyle = isUnlocked ? '#fef08a' : '#f43f5e';
    ctx.fillRect(bx - 12 - glitch, by + 3, 5, 1);
    ctx.fillRect(bx + 6 + glitch, by - 4, 5, 1);
  }

  // 2. Animated Ouroboros Canvas (x=24..26, y=8..9)
  {
    const ox = 24 * TILE_SIZE + 24;
    const oy = 8 * TILE_SIZE + 10;
    const rot = tick * 0.025;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(rot);
    // Coiled crimson-gold scaled serpent ring
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12;
      const sx = Math.cos(a) * 6.5;
      const sy = Math.sin(a) * 6.5;
      ctx.fillStyle = isUnlocked ? (i % 2 === 0 ? '#4ade80' : '#facc15') : i % 2 === 0 ? '#e11d48' : '#f59e0b';
      ctx.fillRect(Math.round(sx - 1.5), Math.round(sy - 1.5), 3, 3);
    }
    // Serpent head eating its tail
    ctx.fillStyle = P.goldHi;
    ctx.fillRect(5, -2, 3, 3);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(7, -1, 1, 1);
    ctx.restore();
  }

  // 3. Grand Crimson Hearth Fire & Warm Apron Spill (x=13..15, y=7..8)
  {
    const hx = 13 * TILE_SIZE + 24;
    const hy = 7 * TILE_SIZE + 20;
    const flicker = Math.sin(tick * 0.24) * 1.4;
    const glowR = 30 + Math.sin(tick * 0.16) * 3.5;

    const hGrad = ctx.createRadialGradient(hx, hy + 4, 3, hx, hy + 10, glowR);
    hGrad.addColorStop(0, isUnlocked ? 'rgba(74,222,128,0.42)' : 'rgba(239,68,68,0.45)');
    hGrad.addColorStop(0.55, isUnlocked ? 'rgba(250,204,21,0.16)' : 'rgba(249,115,22,0.18)');
    hGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hGrad;
    ctx.beginPath();
    ctx.arc(hx, hy + 8, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Multi-layered crimson-violet-blue fire
    ctx.fillStyle = isUnlocked ? '#16a34a' : '#dc2626';
    ctx.fillRect(hx - 10, hy - 2 + Math.round(flicker), 20, 8);
    ctx.fillRect(hx - 7, hy - 5 - Math.round(flicker * 0.6), 14, 6);
    ctx.fillStyle = isUnlocked ? '#4ade80' : '#f97316';
    ctx.fillRect(hx - 7, hy + Math.round(flicker * 0.5), 14, 6);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(hx - 4, hy + 2, 8, 4);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(hx - 2, hy + 3, 4, 3);

    // Wrought-iron vertical grate bars across fire
    ctx.fillStyle = P.ironDark;
    for (let gx = hx - 9; gx <= hx + 9; gx += 4) {
      ctx.fillRect(gx, 7 * TILE_SIZE + 14, 1, 15);
    }

    // Mantel mini candle flames
    const mantelXs = [13 * TILE_SIZE + 4, 13 * TILE_SIZE + 9, 13 * TILE_SIZE + 37, 13 * TILE_SIZE + 42, 13 * TILE_SIZE + 23];
    mantelXs.forEach((mx, i) => {
      ctx.fillStyle = tick % 10 < 5 && i % 2 === 0 ? '#fef08a' : '#fb923c';
      ctx.fillRect(mx, 7 * TILE_SIZE - 5 - (i === 4 ? 1 : 0), 2, 2);
    });
  }

  // 4. Flanking Under-Mezzanine Wall Sconce Flames
  for (const [idx, sx] of [12 * TILE_SIZE + 7, 16 * TILE_SIZE + 7].entries()) {
    const sy = 7 * TILE_SIZE + 9;
    const flick = Math.sin(tick * 0.23 + idx * 1.9);
    const sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, 16);
    sg.addColorStop(0, 'rgba(251,146,60,0.34)');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sx, sy, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.fillRect(sx - 1, sy + Math.round(flick * 0.5), 3, 3);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(sx, sy + 1, 1, 2);
  }

  // 4b. Warm Foyer Wall Torch Sconces guiding eye from EXIT into Ballroom
  FOYER_SCONCES.forEach((s, idx) => {
    const dir = s.side === 'left' ? 1 : -1;
    const fx = s.x + dir * 3;
    const fy = s.y - 8;
    const flick = Math.sin(tick * 0.21 + idx * 1.4) * 0.6;
    const rad = 24 + Math.sin(tick * 0.13 + idx * 1.1) * 2.5;
    const fg = ctx.createRadialGradient(fx, fy + 2, 2, fx, fy + 2, rad);
    fg.addColorStop(0, isUnlocked ? 'rgba(250,204,21,0.34)' : 'rgba(251,146,60,0.34)');
    fg.addColorStop(0.55, 'rgba(220,38,38,0.12)');
    fg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(fx, fy + 2, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.fillRect(fx - 1, Math.round(fy + flick), 3, 3);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(fx, Math.round(fy + 1 + flick * 0.4), 1, 2);
  });

  // Reading nook tiny candle flame at (5, 16)
  {
    const rx = 5 * TILE_SIZE + 12;
    const ry = 16 * TILE_SIZE - 1;
    const rg = ctx.createRadialGradient(rx, ry, 1, rx, ry, 11);
    rg.addColorStop(0, 'rgba(251,191,36,0.30)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(rx, ry, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = tick % 12 < 6 ? '#fef08a' : '#fb923c';
    ctx.fillRect(rx, ry, 1, 2);
  }

  // 5. All Candelabra Flames & Soft Warm Glows (Y-sorted against Hero)
  ALL_CANDELABRA.forEach(([tx, ty], idx) => {
    if (ty > playerTileY) return;
    const isValorFlame = idx < BALLROOM_CANDELABRA.length ? idx < effectiveBroken : isUnlocked;
    drawCandelabraUpperAndFlames(ctx, tx, ty, tick, isValorFlame, idx);
  });

  // 6. Gargoyle Glowing Crimson Eyes (x=26..27, y=14..15)
  if (14 <= playerTileY) {
    const cx = 26 * TILE_SIZE + 16;
    const gy = 14 * TILE_SIZE;
    const eyeLit = tick % 26 < 20;
    ctx.fillStyle = isUnlocked ? (eyeLit ? '#4ade80' : '#166534') : eyeLit ? '#ef4444' : '#7f1d1d';
    ctx.fillRect(cx - 3, gy - 18, 2, 2);
    ctx.fillRect(cx + 1, gy - 18, 2, 2);
  }

  // 7. Duel Altar Floating Crossed Crimson Blades (or Valor Emerald Gem)
  if (13 <= playerTileY) {
    drawDuelAltarFloatingBlades(ctx, tick, isUnlocked);
  }

  // 8. Exit Mat Portal Pulse
  {
    const ex = MANOR_EXIT_TILE.x * TILE_SIZE;
    const ey = MANOR_EXIT_TILE.y * TILE_SIZE;
    const pulse = 0.16 + 0.14 * Math.sin(tick * 0.1);
    ctx.fillStyle = `rgba(251, 191, 36, ${pulse})`;
    ctx.fillRect(ex - 2, ey + 1, TILE_SIZE + 4, TILE_SIZE - 2);
  }

  // 9. Three Guardian Sentinels (Y-sorted against Hero)
  if (3 <= playerTileY) drawSentinel(ctx, 'darkrai', tick, isUnlocked, pmdAnimator);
  if (12 <= playerTileY) drawSentinel(ctx, 'urshifu', tick, isUnlocked, pmdAnimator);
  if (13 <= playerTileY) drawSentinel(ctx, 'giratina', tick, isUnlocked, pmdAnimator);
}

export function renderManorOverhead(
  ctx: CanvasRenderingContext2D,
  tick: number,
  playerTileY = 999,
  pmdAnimator?: PokemonPMDAnimator,
  playerTileX = 14
) {
  const isUnlocked = getAbyssalSeals().valor;
  const effectiveBroken = manorShieldsBroken !== null ? manorShieldsBroken : isUnlocked ? 4 : 0;

  // 0. True 2.5D Y-Sorted Foreground Pass (objects south of Hero drawn on top)
  ALL_CANDELABRA.forEach(([tx, ty], idx) => {
    if (ty <= playerTileY) return;
    const isValorFlame = idx < BALLROOM_CANDELABRA.length ? idx < effectiveBroken : isUnlocked;
    drawCandelabraUpperAndFlames(ctx, tx, ty, tick, isValorFlame, idx);
  });
  if (3 > playerTileY) drawSentinel(ctx, 'darkrai', tick, isUnlocked, pmdAnimator);
  if (12 > playerTileY) drawSentinel(ctx, 'urshifu', tick, isUnlocked, pmdAnimator);
  if (13 > playerTileY) {
    drawDuelAltarFloatingBlades(ctx, tick, isUnlocked);
    drawSentinel(ctx, 'giratina', tick, isUnlocked, pmdAnimator);
  }
  if (14 > playerTileY) {
    drawGargoyleUpperAndEyes(ctx, tick, isUnlocked);
  }

  // Emit live zone transition event for panel HUD badge
  if (typeof window !== 'undefined') {
    const zone = getEffectiveManorZone(playerTileX, playerTileY);
    if (zone !== lastManorZone) {
      lastManorZone = zone;
      window.dispatchEvent(new CustomEvent('manor:zone-change', { detail: { zone } }));
    }
  }

  // 1. Diagonal Moonlight Shafts from North Stained-Glass Windows
  ctx.save();
  const shafts: ReadonlyArray<[number, number, number, number]> = [
    [7 * TILE_SIZE + 4, 34, 26, 62],
    [13 * TILE_SIZE + 6, 36, 38, 72],
    [20 * TILE_SIZE + 4, 34, 26, 62],
  ];
  for (const [sx, sy, sw, sh] of shafts) {
    const mGrad = ctx.createLinearGradient(sx, sy, sx + 20, sy + sh);
    mGrad.addColorStop(0, isUnlocked ? 'rgba(134,239,172,0.12)' : 'rgba(216,180,254,0.11)');
    mGrad.addColorStop(0.55, isUnlocked ? 'rgba(250,204,21,0.05)' : 'rgba(244,63,94,0.055)');
    mGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + sw, sy);
    ctx.lineTo(sx + sw + 24, sy + sh);
    ctx.lineTo(sx + 16, sy + sh);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 2. Invisible Ceiling Chandelier Warm Crimson-Gold Light Cast over Duel Altar
  {
    const cx = 14.5 * TILE_SIZE;
    const cy = 13.5 * TILE_SIZE;
    const pulse = 72 + Math.sin(tick * 0.05) * 4;
    const chGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, pulse);
    chGrad.addColorStop(0, isUnlocked ? 'rgba(254,240,138,0.13)' : 'rgba(251,146,60,0.12)');
    chGrad.addColorStop(0.45, isUnlocked ? 'rgba(74,222,128,0.07)' : 'rgba(225,29,72,0.08)');
    chGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = chGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, pulse, 0, Math.PI * 2);
    ctx.fill();

    // Subtle chandelier crystal refraction glints
    for (const g of CHANDELIER_GLINTS) {
      const ang = g.ang + tick * g.speed;
      const gx = cx + Math.cos(ang) * g.dist;
      const gy = cy + Math.sin(ang) * g.dist * 0.65;
      const alpha = 0.25 + 0.45 * Math.max(0, Math.sin(tick * 0.09 + g.phase));
      if (alpha > 0.38) drawSparkle(ctx, gx, gy, '#fef08a', alpha);
    }
  }

  // 3. Slowly Falling Dark Rose Petals (clipped inside manor silhouette)
  ctx.save();
  for (const p of ROSE_PETALS) {
    const py = ((p.y + tick * p.speed) % 320) + 22;
    const px = p.x + Math.sin(tick * p.sway + p.phase) * p.amp;
    const tx = Math.floor(px / TILE_SIZE);
    const ty = Math.floor(py / TILE_SIZE);
    if (!isInsideManorFloorOrWall(tx, ty)) continue;
    ctx.globalAlpha = 0.68;
    ctx.fillStyle = p.color;
    const rx = Math.round(px);
    const ry = Math.round(py);
    ctx.fillRect(rx, ry, 2, 1);
    ctx.fillRect(rx + (Math.sin(tick * 0.08 + p.phase) > 0 ? 1 : 0), ry + 1, 2, 1);
  }
  ctx.restore();

  // 4. Rising Crimson Hearth Embers
  {
    const baseX = 14.5 * TILE_SIZE;
    const baseY = 8.4 * TILE_SIZE;
    ctx.save();
    for (const e of HEARTH_EMBERS) {
      const age = (tick + e.phase) % e.life;
      const t = age / e.life;
      const ey = baseY - t * 32;
      const ex = baseX + e.dx + Math.sin(tick * 0.08 + e.phase) * 3;
      ctx.globalAlpha = (1 - t) * 0.8;
      ctx.fillStyle = e.color;
      ctx.fillRect(Math.round(ex), Math.round(ey), 1, 1);
    }
    ctx.restore();
  }

  // 5. Periodic Gargoyle Eye & Stained-Glass Specular Glints
  if (tick % 64 < 10) {
    const alpha = Math.sin(((tick % 64) / 10) * Math.PI) * 0.85;
    drawSparkle(ctx, 26 * TILE_SIZE + 14, 14 * TILE_SIZE - 17, '#fca5a5', alpha);
    drawSparkle(ctx, 26 * TILE_SIZE + 18, 14 * TILE_SIZE - 17, '#fca5a5', alpha);
  }
  if ((tick + 30) % 72 < 12) {
    const alpha = Math.sin((((tick + 30) % 72) / 12) * Math.PI) * 0.7;
    drawSparkle(ctx, 14.5 * TILE_SIZE, 15, '#f5d0fe', alpha);
  }

  // 6. Active Shadow Duel Shockwaves
  ctx.save();
  for (let i = activeManorWaves.length - 1; i >= 0; i--) {
    const wave = activeManorWaves[i];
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
        Math.floor(wave.y - 18 - (1 - wave.alpha) * 14),
        '#fef08a',
        1,
        'center'
      );
    }

    if (wave.radius >= wave.maxRadius) {
      activeManorWaves.splice(i, 1);
    }
  }
  ctx.restore();

  // 7. Subtle Edge Vignette keeping central floor crisp & readable
  const mw = MANOR_COLS * TILE_SIZE;
  const mh = MANOR_ROWS * TILE_SIZE;
  const vg = ctx.createRadialGradient(mw / 2, mh / 2, mh * 0.34, mw / 2, mh / 2, mw * 0.62);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(5,1,4,0.42)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, mw, mh);
}
