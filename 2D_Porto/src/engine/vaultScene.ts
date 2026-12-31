import { TILE_SIZE } from './sprites';
import { DIALGA_IMAGE_SRC } from './dialgaSprite';
import { drawPixelText } from './devScene';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';
import type { Dir } from './types';
import { getDigimonById } from './digimonCatalog';
import { DIGIMON_INTERIOR_SCALE } from './mountRigConfig';
import { requestDigimonSprites, selectDigimonOverworldFrame } from './digiSpriteLoader';
import { getAbyssalSeals, type DarkInteriorProp } from './darkInteriorShared';

export const VAULT_COLS = 27;
export const VAULT_ROWS = 23;
export const VAULT_FRAME_BG = '#050814';
export const VAULT_SPAWN: { x: number; y: number; dir: Dir } = { x: 13, y: 20, dir: 'up' };
export const VAULT_EXIT_TILE = { x: 13, y: 22 };

export interface VaultLabelSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  lift?: number;
  anchorBelow?: boolean;
  belowOffset?: number;
  proximity?: boolean;
}

export const VAULT_LABELS: Record<string, VaultLabelSpec> = {
  'clockwork-face': { x: 12, y: 1, w: 3, h: 2, lift: 0.35, proximity: true },
  dialga: { x: 13, y: 3, w: 1, h: 1, anchorBelow: true, belowOffset: 0.18, proximity: true },
  'gear-pedestal-1': { x: 3, y: 7, w: 2, h: 2, lift: 0.45, proximity: true },
  'gear-pedestal-2': { x: 22, y: 7, w: 2, h: 2, lift: 0.45, proximity: true },
  celebi: { x: 5, y: 11, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  chronomon: { x: 21, y: 11, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  'time-capsule': { x: 13, y: 11, w: 1, h: 1, lift: 0.95, proximity: true },
  'chrono-pendulum': { x: 3, y: 13, w: 2, h: 2, lift: 1.15, proximity: true },
  'temporal-coffer': { x: 22, y: 13, w: 2, h: 2, lift: 0.5, proximity: true },
};

export const VAULT_PROPS: DarkInteriorProp[] = [
  {
    id: 'dialga',
    kind: 'npc',
    x: 13,
    y: 3,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'dialga' },
    label: '👑 Dialga',
    style: 'dialga',
    labelLift: 0,
    hint: 'Commune with Time Warden Dialga 💎',
  },
  {
    id: 'clockwork-face',
    kind: 'prop',
    x: 12,
    y: 1,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'clockwork-face' },
    label: '⏳ Chronometer',
    style: 'clockwork',
    labelLift: 6,
    hint: 'Synchronize the 4 Gears ⚙️',
  },
  {
    id: 'gear-pedestal-1',
    kind: 'prop',
    x: 3,
    y: 7,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'gear-pedestal-1' },
    label: '⚙️ Sun Foundry',
    style: 'gear',
    labelLift: 7,
    hint: 'Inspect West Sun-Gear Foundry 🧭',
  },
  {
    id: 'gear-pedestal-2',
    kind: 'prop',
    x: 22,
    y: 7,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'gear-pedestal-2' },
    label: '⏱️ Crystal Loom',
    style: 'gear',
    labelLift: 7,
    hint: 'Inspect East Escapement Crystal Loom ⚡',
  },
  {
    id: 'celebi',
    kind: 'npc',
    x: 5,
    y: 11,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'celebi' },
    label: '🌿 Celebi',
    style: 'celebi',
    labelLift: 0,
    hint: 'Consult Time-Travel Envoy Celebi 🌿',
  },
  {
    id: 'chronomon',
    kind: 'npc',
    x: 21,
    y: 11,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'chronomon' },
    label: '🕰️ Chronomon',
    style: 'chronomon',
    labelLift: 0,
    hint: 'Consult Time-Keeper Chronomon DM 🕰️',
  },
  {
    id: 'time-capsule',
    kind: 'prop',
    x: 13,
    y: 11,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'time-capsule' },
    label: '🕰️ Astral Orrery',
    style: 'capsule',
    labelLift: 15,
    hint: 'Open Portfolio Time-Machine 📜',
  },
  {
    id: 'chrono-pendulum',
    kind: 'prop',
    x: 3,
    y: 13,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'chrono-pendulum' },
    label: '🔔 Horologe',
    style: 'pendulum',
    labelLift: 18,
    hint: 'Inspect Grandfather Pendulum Horologe ⌛',
  },
  {
    id: 'temporal-coffer',
    kind: 'prop',
    x: 22,
    y: 13,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'temporal-coffer' },
    label: '🔐 Vault Safe',
    style: 'safe',
    labelLift: 8,
    hint: 'Requires Seal of Eternity 🔑',
  },
  {
    id: 'exit',
    kind: 'exit',
    x: VAULT_EXIT_TILE.x,
    y: VAULT_EXIT_TILE.y,
    w: 1,
    h: 1,
    target: { type: 'place', id: 'dark-castle' },
    label: 'Exit',
    style: 'exit',
    hideLabel: true,
  },
];

// 4 Astrolabe Lantern Stands framing the octagonal central rotunda & wing archways (clear of diagonal Seal Chains!)
const ROTUNDA_LANTERNS: ReadonlyArray<[number, number]> = [
  [8, 9],
  [18, 9],
  [8, 13],
  [18, 13],
];

const FOYER_LANTERNS: ReadonlyArray<{ x: number; y: number; side: 'left' | 'right' }> = [
  { x: 10 * TILE_SIZE, y: 18 * TILE_SIZE + 10, side: 'left' },
  { x: 17 * TILE_SIZE, y: 18 * TILE_SIZE + 10, side: 'right' },
  { x: 10 * TILE_SIZE, y: 20 * TILE_SIZE + 10, side: 'left' },
  { x: 17 * TILE_SIZE, y: 20 * TILE_SIZE + 10, side: 'right' },
];

function isInsideVaultShell(x: number, y: number): boolean {
  if (y === 0) return x >= 8 && x <= 18;
  if (y === 1) return x >= 6 && x <= 20;
  if (y === 2) return x >= 5 && x <= 21;
  if (y === 3) return x >= 4 && x <= 22;
  if (y === 4) return x >= 3 && x <= 23;
  if (y === 5) return x >= 2 && x <= 24;
  if (y >= 6 && y <= 14) return x >= 0 && x <= 26;
  if (y === 15) return x >= 2 && x <= 24;
  if (y === 16) return x >= 3 && x <= 23;
  if (y === 17) return x >= 5 && x <= 21;
  if (y >= 18 && y <= 22) return x >= 9 && x <= 17;
  return false;
}

export function createVaultCollision(): Uint8Array {
  const w = VAULT_COLS;
  const h = VAULT_ROWS;
  const coll = new Uint8Array(w * h);
  coll.fill(1);

  const open = (x: number, y: number) => {
    if (x >= 0 && x < w && y >= 0 && y < h) coll[y * w + x] = 0;
  };
  const block = (x: number, y: number) => {
    if (x >= 0 && x < w && y >= 0 && y < h) coll[y * w + x] = 1;
  };

  // 1. Curved North Chronometer Podium (y=3: x=9..17, y=4..5: x=8..18)
  for (let x = 9; x <= 17; x++) open(x, 3);
  for (let y = 4; y <= 5; y++) {
    for (let x = 8; x <= 18; x++) open(x, y);
  }

  // 2. Single Wide Curved Staircase (x=11..15, y=6..7)
  for (let y = 6; y <= 7; y++) {
    for (let x = 11; x <= 15; x++) open(x, y);
  }

  // 3. Central Octagonal Rotunda (x=7..19, y=8..16)
  for (let y = 8; y <= 16; y++) {
    for (let x = 7; x <= 19; x++) open(x, y);
  }

  // 4. Twin Arched Glass Wing Alcoves
  // West Alcove (x=2..6, y=7..14)
  for (let y = 7; y <= 14; y++) {
    for (let x = 2; x <= 6; x++) open(x, y);
  }
  // East Alcove (x=20..24, y=7..14)
  for (let y = 7; y <= 14; y++) {
    for (let x = 20; x <= 24; x++) open(x, y);
  }

  // 5. Short South Entry Foyer (x=10..16, y=17..21) + Exit threshold (13, 22)
  for (let y = 17; y <= 21; y++) {
    for (let x = 10; x <= 16; x++) open(x, y);
  }
  open(VAULT_EXIT_TILE.x, VAULT_EXIT_TILE.y);

  // 6. Block solid interior stations, sentinels & lanterns
  block(13, 3);  // Dialga
  block(13, 11); // Astral Orrery

  // Sun Foundry (3..4, 7..8) & Crystal Loom (22..23, 7..8)
  for (let y = 7; y <= 8; y++) {
    for (let x = 3; x <= 4; x++) block(x, y);
    for (let x = 22; x <= 23; x++) block(x, y);
  }

  // Horologe (3..4, 13..14) & Vault Safe (22..23, 13..14)
  for (let y = 13; y <= 14; y++) {
    for (let x = 3; x <= 4; x++) block(x, y);
    for (let x = 22; x <= 23; x++) block(x, y);
  }

  // Sentinels
  block(5, 11);  // Celebi
  block(21, 11); // Chronomon

  // 4 Astrolabe Lantern Stands
  for (const [lx, ly] of ROTUNDA_LANTERNS) block(lx, ly);

  return coll;
}

export const VAULT_COLLISION = createVaultCollision();

// Cached Dialga fallback image before PMD sprite finishes loading
let cachedDialgaImg: HTMLImageElement | null = null;
function getDialgaFallbackSprite(): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!cachedDialgaImg) {
    cachedDialgaImg = new Image();
    cachedDialgaImg.src = DIALGA_IMAGE_SRC;
  }
  return cachedDialgaImg.complete && cachedDialgaImg.naturalWidth > 0 ? cachedDialgaImg : null;
}

// Interactive Chrono Wave FX queue
interface VaultChronoWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  text: string;
  alpha: number;
}

const activeVaultWaves: VaultChronoWave[] = [];

export function triggerVaultChronoWave(
  text = 'TEMPORAL SHIFT +90° ⚙️',
  color = '#fbbf24'
) {
  activeVaultWaves.push({
    x: 13.5 * TILE_SIZE,
    y: 11.5 * TILE_SIZE,
    radius: 6,
    maxRadius: 96,
    color,
    text,
    alpha: 1,
  });
}

// Real-time Gear Chain Alignment & Spin Boost State
let vaultAlignedMask: boolean[] | null = null;
let vaultSpinBoostTicks = 0;
let lastVaultZone: string | null = null;

export function setVaultGearState(alignedMask: boolean[], spinBoost = false): void {
  if (Array.isArray(alignedMask) && alignedMask.length === 4) {
    vaultAlignedMask = alignedMask.map(Boolean);
  }
  if (spinBoost) {
    vaultSpinBoostTicks = 55;
  }
}

function getEffectiveVaultZone(tx: number, ty: number): string {
  if (ty >= 17) return 'Entry Foyer';
  if (ty <= 5) return 'Chronometer Podium';
  if (tx <= 6) return 'West Glass Alcove';
  if (tx >= 20) return 'East Glass Alcove';
  return 'Grand Rotunda';
}

// ── Royal Astral Sapphire & Antique Brass Palette ────────────────────────────
const P = {
  voidBg: '#050814',
  outline: '#060914',
  wallDark: '#0b1122',
  wallMid: '#18243f',
  wallLight: '#28395e',
  floorA: '#131d36',
  floorB: '#1a2747',
  floorAlt: '#213157',
  lapisDark: '#0c1630',
  lapisMid: '#15254d',
  alcoveA: '#101a33',
  alcoveB: '#162344',
  podiumA: '#1c2a4d',
  podiumB: '#253763',
  velvetDark: '#260d2d',
  velvetMid: '#3d1547',
  velvetLight: '#5a1e66',
  brassDark: '#6b3410',
  brassMid: '#a1520c',
  gold: '#d97706',
  goldBright: '#f59e0b',
  goldHi: '#fef08a',
  cyanDark: '#0c4a6e',
  cyanMid: '#0284c7',
  cyan: '#38bdf8',
  cyanHi: '#bae6fd',
  emerald: '#34d399',
  woodDark: '#1c120d',
  woodMid: '#352216',
  woodLight: '#523421',
  steelDark: '#1e293b',
  steelMid: '#475569',
  steelHi: '#94a3b8',
};

let cachedVaultBg: HTMLCanvasElement | null = null;
let cachedVaultUnlockState: boolean | null = null;

function drawSapphireBrickTile(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.fillStyle = P.wallDark;
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = P.wallMid;
  ctx.fillRect(px + 1, py + 1, 7, 6);
  ctx.fillRect(px + 9, py + 1, 6, 6);
  ctx.fillRect(px + 1, py + 9, 3, 6);
  ctx.fillRect(px + 5, py + 9, 10, 6);
  ctx.fillStyle = P.wallLight;
  ctx.fillRect(px + 1, py + 1, 7, 1);
  ctx.fillRect(px + 5, py + 9, 10, 1);
}

function drawPilaster(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = P.outline;
  ctx.fillRect(x - 1, y, w + 2, h);
  ctx.fillStyle = P.wallMid;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = P.wallLight;
  ctx.fillRect(x + 1, y + 1, Math.max(1, w - 4), h - 2);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(x - 1, y, w + 2, 4);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(x - 1, y + 1, w + 2, 1);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(x - 1, y + h - 4, w + 2, 4);
  ctx.fillStyle = P.gold;
  ctx.fillRect(x, y + h - 3, w, 1);
}

function drawTallGlassWindow(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = P.outline;
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = P.brassMid;
  ctx.fillRect(x, y, w, h);
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#38bdf8');
  g.addColorStop(0.45, '#0369a1');
  g.addColorStop(1, '#082f49');
  ctx.fillStyle = g;
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  // Diagonal glass shine & lead crossbars
  ctx.fillStyle = 'rgba(186,230,253,0.28)';
  ctx.fillRect(x + 3, y + 4, 2, h - 10);
  ctx.fillStyle = P.brassDark;
  for (let ly = y + 14; ly < y + h - 4; ly += 14) {
    ctx.fillRect(x + 1, ly, w - 2, 2);
  }
}

function drawOpenDomeStarWindow(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  // Deep arched cosmic aperture behind Chronometer & Dialga
  ctx.fillStyle = P.outline;
  ctx.fillRect(x - 2, y, w + 4, h + 2);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(x - 1, y + 1, w + 2, h);

  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, '#04091d');
  sky.addColorStop(0.5, '#0c1f4a');
  sky.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = sky;
  ctx.fillRect(x + 2, y + 3, w - 4, h - 3);

  // Brass observatory ribs
  ctx.fillStyle = P.brassMid;
  for (let rx = x + 16; rx < x + w - 8; rx += 22) {
    ctx.fillRect(rx, y + 3, 2, h - 3);
  }
  ctx.fillStyle = P.gold;
  ctx.fillRect(x + 2, y + 16, w - 4, 1);
  ctx.fillRect(x + 2, y + 32, w - 4, 1);

  // Crisp stars inside cosmic window
  const stars: ReadonlyArray<[number, number, string]> = [
    [x + 10, y + 9, '#fef08a'],
    [x + 28, y + 12, '#bae6fd'],
    [x + 42, y + 7, '#ffffff'],
    [x + 96, y + 10, '#fef08a'],
    [x + 114, y + 14, '#bae6fd'],
    [x + 128, y + 8, '#ffffff'],
    [x + 22, y + 25, '#fde047'],
    [x + 118, y + 26, '#7dd3fc'],
    [x + 36, y + 36, '#bae6fd'],
    [x + 106, y + 37, '#fef08a'],
  ];
  for (const [sx, sy, col] of stars) {
    ctx.fillStyle = col;
    ctx.fillRect(sx, sy, 1, 1);
  }
  // Golden sill
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(x - 2, y + h, w + 4, 2);
}

function drawCurvedStaircase(ctx: CanvasRenderingContext2D, sx: number, sy: number) {
  const sw = 5 * TILE_SIZE; // 80 px
  const sh = 2 * TILE_SIZE; // 32 px
  const steps = 7;
  const stepH = sh / steps;

  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(sx - 2, sy + sh, sw + 4, 4);

  for (let i = 0; i < steps; i++) {
    const py = Math.floor(sy + i * stepH);
    const nxt = Math.floor(sy + (i + 1) * stepH);
    const h = Math.max(2, nxt - py);
    // Subtle curved widening toward the bottom step
    const inset = Math.max(0, Math.round((steps - 1 - i) * 0.9));
    const lx = sx + inset;
    const lw = sw - inset * 2;
    ctx.fillStyle = i % 2 === 0 ? '#24355e' : '#2d4172';
    ctx.fillRect(lx, py, lw, h - 1);
    ctx.fillStyle = 'rgba(186,230,253,0.16)';
    ctx.fillRect(lx, py, lw, 1);
    ctx.fillStyle = '#0e172e';
    ctx.fillRect(lx, py + h - 1, lw, 1);

    // Royal plum-indigo velvet center runner (x=12..14)
    const rx = sx + 16;
    const rw = 48;
    ctx.fillStyle = i % 2 === 0 ? P.velvetMid : P.velvetLight;
    ctx.fillRect(rx, py, rw, h - 1);
    ctx.fillStyle = P.velvetDark;
    ctx.fillRect(rx, py + h - 1, rw, 1);
    ctx.fillStyle = P.gold;
    ctx.fillRect(rx + 1, py, 1, h);
    ctx.fillRect(rx + rw - 2, py, 1, h);
    ctx.fillStyle = P.goldHi;
    ctx.fillRect(rx + 2, py + h - 2, rw - 4, 1);
  }

  // Carved brass cog banisters flanking curved stairs
  for (const [bx, side] of [
    [sx - 4, -1],
    [sx + sw - 2, 1],
  ] as const) {
    ctx.fillStyle = P.outline;
    ctx.fillRect(bx, sy, 6, sh + 4);
    ctx.fillStyle = P.brassDark;
    ctx.fillRect(bx + 1, sy + 1, 4, sh + 2);
    ctx.fillStyle = P.goldBright;
    ctx.fillRect(bx + 2, sy + 1, 1, sh);
    // Decorative brass gear wheel finial at bottom landing
    const gx = bx + 3 + side;
    const gy = sy + sh;
    ctx.fillStyle = P.gold;
    ctx.beginPath();
    ctx.arc(gx, gy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.outline;
    ctx.beginPath();
    ctx.arc(gx, gy, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.goldHi;
    ctx.fillRect(gx - 1, gy - 5, 2, 1);
  }
}

function drawOrreryClockFloor(ctx: CanvasRenderingContext2D, isUnlocked: boolean) {
  const cx = 13.5 * TILE_SIZE;
  const cy = 11.5 * TILE_SIZE;

  // Ground shadow & recessed lapis dial bezel
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.arc(cx, cy + 2, 48, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.outline;
  ctx.beginPath();
  ctx.arc(cx, cy, 47, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.brassDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 45, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = isUnlocked ? P.cyan : P.goldBright;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, 42.5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = isUnlocked ? '#0b2547' : P.lapisDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 41, 0, Math.PI * 2);
  ctx.fill();

  // Concentric brass astrolabe rings (zero radar crosshairs!)
  ctx.strokeStyle = isUnlocked ? 'rgba(56,189,248,0.55)' : 'rgba(217,119,6,0.52)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, 33, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = isUnlocked ? 'rgba(254,240,138,0.5)' : 'rgba(245,158,11,0.42)';
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.stroke();

  // 12 crisp astronomical hour indices + cardinal Roman-style crests
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 - Math.PI / 2;
    const isCard = i % 3 === 0;
    const rx = Math.round(cx + Math.cos(a) * 37);
    const ry = Math.round(cy + Math.sin(a) * 37);
    if (isCard) {
      ctx.fillStyle = isUnlocked ? P.cyanHi : P.goldHi;
      ctx.fillRect(rx - 2, ry - 2, 4, 4);
      ctx.fillStyle = isUnlocked ? P.cyanMid : P.gold;
      ctx.fillRect(rx - 1, ry - 1, 2, 2);
    } else {
      ctx.fillStyle = P.gold;
      ctx.fillRect(rx - 1, ry - 1, 2, 2);
    }
  }
  drawPixelText(ctx, 'XII', Math.round(cx), Math.round(cy - 32), isUnlocked ? P.cyanHi : P.goldHi, 1, 'center');
  drawPixelText(ctx, 'VI', Math.round(cx), Math.round(cy + 27), isUnlocked ? P.cyanHi : P.goldHi, 1, 'center');
  drawPixelText(ctx, 'IX', Math.round(cx - 28), Math.round(cy - 3), isUnlocked ? P.cyanHi : P.goldHi, 1, 'center');
  drawPixelText(ctx, 'III', Math.round(cx + 28), Math.round(cy - 3), isUnlocked ? P.cyanHi : P.goldHi, 1, 'center');

  // Subtle brass star inlays around inner ring
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const sx = Math.round(cx + Math.cos(a) * 18);
    const sy = Math.round(cy + Math.sin(a) * 18);
    ctx.fillStyle = isUnlocked ? P.cyan : P.goldBright;
    ctx.fillRect(sx, sy, 1, 1);
  }

  // Carved octagonal pedestal base at (13, 11)
  const px = 13 * TILE_SIZE;
  const py = 11 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.outline;
  ctx.fillRect(px + 2, py + 4, 12, 10);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(px + 3, py + 5, 10, 8);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(px + 2, py + 3, 12, 3);
  ctx.fillStyle = P.cyan;
  ctx.fillRect(px + 4, py + 4, 8, 1);
}

function drawSunFoundryBase(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.fillRect(x + 1, y + 27, 30, 6);
  ctx.fillStyle = P.outline;
  ctx.fillRect(x + 1, y + 5, 30, 24);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(x + 2, y + 6, 28, 22);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(x + 2, y + 22, 28, 6);
  ctx.fillStyle = P.gold;
  ctx.fillRect(x + 2, y + 6, 28, 2);
  ctx.fillRect(x + 2, y + 22, 28, 1);
  // Mechanical conduit rivets
  ctx.fillStyle = P.steelHi;
  for (const rx of [x + 4, x + 26]) {
    ctx.fillRect(rx, y + 24, 2, 2);
  }
}

function drawCrystalLoomBase(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = 'rgba(0,0,0,0.46)';
  ctx.fillRect(x + 1, y + 27, 30, 6);
  ctx.fillStyle = P.outline;
  ctx.fillRect(x + 2, y + 21, 28, 8);
  ctx.fillStyle = P.lapisMid;
  ctx.fillRect(x + 3, y + 22, 26, 6);
  ctx.fillStyle = P.gold;
  ctx.fillRect(x + 2, y + 21, 28, 1);

  // Twin sculpted sapphire crystal pillars
  for (const px of [x + 4, x + 22]) {
    ctx.fillStyle = P.outline;
    ctx.fillRect(px, y + 1, 6, 21);
    ctx.fillStyle = P.cyanDark;
    ctx.fillRect(px + 1, y + 2, 4, 19);
    ctx.fillStyle = P.cyan;
    ctx.fillRect(px + 2, y + 3, 2, 16);
    ctx.fillStyle = P.goldBright;
    ctx.fillRect(px, y + 1, 6, 2);
  }
  // Curved brass loom arch crowning both pillars
  ctx.strokeStyle = P.goldBright;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 7, y + 3);
  ctx.quadraticCurveTo(x + 16, y - 5, x + 25, y + 3);
  ctx.stroke();
}

function drawHorologeLowerBase(ctx: CanvasRenderingContext2D, x: number, y: number) {
  // Lower base plinth seated on tiles (3..4, 13..14)
  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  ctx.beginPath();
  ctx.ellipse(x + 16, y + 29, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.outline;
  ctx.fillRect(x + 4, y + 14, 24, 16);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(x + 5, y + 15, 22, 14);
  ctx.fillStyle = P.woodMid;
  ctx.fillRect(x + 7, y + 16, 18, 10);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(x + 5, y + 26, 22, 3);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(x + 6, y + 27, 20, 1);
}

function drawHorologeUpperAndPendulum(ctx: CanvasRenderingContext2D, tick: number, isUnlocked: boolean) {
  const x = 3 * TILE_SIZE;
  const y = 13 * TILE_SIZE;
  const cx = x + 16;

  // Tall 2-tile grandfather clock body rising into y=12!
  ctx.fillStyle = P.outline;
  ctx.fillRect(x + 5, y - 13, 22, 32);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(x + 6, y - 12, 20, 30);
  ctx.fillStyle = P.woodMid;
  ctx.fillRect(x + 7, y - 11, 18, 28);
  // Gilded brass finial crown
  ctx.fillStyle = P.gold;
  ctx.fillRect(x + 5, y - 14, 22, 3);
  ctx.fillRect(cx - 4, y - 18, 8, 5);
  ctx.fillStyle = P.goldHi;
  ctx.fillRect(cx - 1, y - 21, 2, 4);
  ctx.fillRect(x + 6, y - 14, 20, 1);

  // Mini upper dial face
  ctx.fillStyle = '#050914';
  ctx.beginPath();
  ctx.arc(cx, y - 5, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isUnlocked ? P.cyan : P.goldBright;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  const minA = isUnlocked ? -Math.PI / 2 : -Math.PI / 2 + tick * 0.05;
  ctx.strokeStyle = P.goldHi;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx, y - 5);
  ctx.lineTo(cx + Math.cos(minA) * 4, y - 5 + Math.sin(minA) * 4);
  ctx.stroke();

  // Tall sapphire glass cabinet pane & swinging golden pendulum bob
  ctx.fillStyle = '#07142b';
  ctx.fillRect(x + 9, y + 2, 14, 15);
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 9.5, y + 2.5, 13, 14);
  ctx.fillStyle = 'rgba(125,211,252,0.16)';
  ctx.fillRect(x + 10, y + 3, 2, 12);

  const swing = Math.sin(tick * (isUnlocked ? 0.1 : 0.065)) * 4.2;
  ctx.strokeStyle = P.goldBright;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx, y + 3);
  ctx.lineTo(cx + swing, y + 13);
  ctx.stroke();
  ctx.fillStyle = isUnlocked ? P.cyanHi : P.goldHi;
  ctx.beginPath();
  ctx.arc(cx + swing, y + 13.5, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawVaultSafeBulkhead(ctx: CanvasRenderingContext2D, x: number, y: number) {
  // Heavier layered floor drop shadow for visual grounding matching Horologe
  ctx.fillStyle = 'rgba(0,0,0,0.40)';
  ctx.fillRect(x - 3, y + 27, 38, 8);
  ctx.fillStyle = 'rgba(0,0,0,0.68)';
  ctx.fillRect(x - 2, y + 28, 36, 5);

  // Side reinforced pilaster flanges
  ctx.fillStyle = P.outline;
  ctx.fillRect(x - 1, y + 4, 3, 21);
  ctx.fillRect(x + 30, y + 4, 3, 21);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x, y + 5, 2, 19);
  ctx.fillRect(x + 30, y + 5, 2, 19);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(x, y + 6, 1, 17);
  ctx.fillRect(x + 31, y + 6, 1, 17);

  // Thickened dark carved marble bulkhead
  ctx.fillStyle = P.outline;
  ctx.fillRect(x + 1, y + 2, 30, 23);
  ctx.fillStyle = '#141a2b';
  ctx.fillRect(x + 2, y + 3, 28, 21);
  ctx.fillStyle = '#25314f';
  ctx.fillRect(x + 2, y + 3, 28, 3);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(x + 2, y + 23, 28, 1);

  // Stepped carved stone & antique-brass base plinth
  ctx.fillStyle = P.outline;
  ctx.fillRect(x - 2, y + 24, 36, 6);
  ctx.fillStyle = '#1b243b';
  ctx.fillRect(x - 1, y + 25, 34, 4);
  ctx.fillStyle = '#334155';
  ctx.fillRect(x - 1, y + 25, 34, 1);
  ctx.fillStyle = '#0c1222';
  ctx.fillRect(x - 1, y + 28, 34, 1);
  ctx.fillStyle = P.brassMid;
  ctx.fillRect(x - 1, y + 26, 34, 1);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(x + 14, y + 25, 4, 2);

  // Sculpted brass-trimmed crown cornice & central keystone pediment
  ctx.fillStyle = P.outline;
  ctx.fillRect(x - 1, y - 2, 34, 5);
  ctx.fillStyle = '#25314f';
  ctx.fillRect(x, y - 1, 32, 3);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(x, y - 1, 32, 1);
  ctx.fillStyle = P.gold;
  ctx.fillRect(x, y + 1, 32, 1);

  ctx.fillStyle = P.outline;
  ctx.fillRect(x + 8, y - 5, 16, 4);
  ctx.fillStyle = '#25314f';
  ctx.fillRect(x + 9, y - 4, 14, 3);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(x + 9, y - 4, 14, 1);
  ctx.fillStyle = P.cyan;
  ctx.fillRect(x + 15, y - 3, 2, 2);

  // Twin corner brass finials
  ctx.fillStyle = P.outline;
  ctx.fillRect(x, y - 5, 4, 3);
  ctx.fillRect(x + 28, y - 5, 4, 3);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(x + 1, y - 4, 2, 2);
  ctx.fillRect(x + 29, y - 4, 2, 2);

  // Crisp eave shadow beneath crown lip for 2.5D depth
  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  ctx.fillRect(x + 2, y + 3, 28, 2);

  // Corner steel rivets
  ctx.fillStyle = P.steelHi;
  for (const [rx, ry] of [
    [x + 4, y + 6],
    [x + 26, y + 6],
    [x + 4, y + 21],
    [x + 26, y + 21],
  ]) {
    ctx.fillRect(rx, ry, 2, 2);
  }
}

function drawLanternBase(ctx: CanvasRenderingContext2D, tx: number, ty: number) {
  const cx = tx * TILE_SIZE + 8;
  const by = ty * TILE_SIZE + 13;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(cx, by + 1, 6, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(cx - 4, by - 2, 8, 3);
  ctx.fillStyle = P.gold;
  ctx.fillRect(cx - 3, by - 3, 6, 1);
}

function drawLanternUpperAndGlow(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  tick: number,
  isUnlocked: boolean,
  idx: number
) {
  const cx = tx * TILE_SIZE + 8;
  const by = ty * TILE_SIZE + 13;
  // Brass pole & sapphire-gold astrolabe orb lantern
  ctx.fillStyle = P.outline;
  ctx.fillRect(cx - 2, by - 19, 4, 17);
  ctx.fillStyle = P.brassMid;
  ctx.fillRect(cx - 1, by - 19, 2, 17);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(cx - 3, by - 13, 6, 2);

  const glowR = 20 + Math.sin(tick * 0.1 + idx * 1.6) * 2.5;
  const g = ctx.createRadialGradient(cx, by - 21, 2, cx, by - 21, glowR);
  g.addColorStop(0, isUnlocked ? 'rgba(56,189,248,0.42)' : 'rgba(251,191,36,0.34)');
  g.addColorStop(0.55, 'rgba(56,189,248,0.10)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, by - 21, glowR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.outline;
  ctx.beginPath();
  ctx.arc(cx, by - 21, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = isUnlocked ? P.cyanHi : P.goldHi;
  ctx.beginPath();
  ctx.arc(cx, by - 21, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 1, by - 22, 1, 1);
}

function drawFoyerSconce(ctx: CanvasRenderingContext2D, x: number, y: number, side: 'left' | 'right') {
  const dir = side === 'left' ? 1 : -1;
  ctx.fillStyle = P.outline;
  ctx.fillRect(x + (dir === 1 ? -1 : -3), y - 2, 4, 7);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(x + (dir === 1 ? 0 : -2), y - 1, 2, 5);
  const bx = x + dir * 3;
  ctx.fillStyle = P.brassMid;
  ctx.fillRect(Math.min(x, bx), y, Math.abs(bx - x) + 1, 2);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(bx - 2, y - 4, 4, 5);
  ctx.fillStyle = P.cyan;
  ctx.fillRect(bx - 1, y - 3, 2, 3);
}

function drawSmallCog(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  teeth: number,
  angle: number,
  fill: string,
  rim: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = rim;
  for (let i = 0; i < teeth; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / teeth);
    ctx.fillRect(-1.2, -r - 2, 2.4, 3);
    ctx.restore();
  }
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rim;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = P.outline;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1.2, r * 0.32), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function createVaultBackgroundCanvas(isUnlocked: boolean): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = VAULT_COLS * TILE_SIZE; // 432 px
  canvas.height = VAULT_ROWS * TILE_SIZE; // 368 px
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Void cosmic backdrop
  ctx.fillStyle = P.voidBg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // ── 1. Shell Masonry & Zone Floors ──────────────────────────────────────────
  for (let y = 0; y < VAULT_ROWS; y++) {
    for (let x = 0; x < VAULT_COLS; x++) {
      if (!isInsideVaultShell(x, y)) continue;
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;

      // North Podium Floor (y=3: x=9..17, y=4..5: x=8..18)
      if ((y === 3 && x >= 9 && x <= 17) || ((y === 4 || y === 5) && x >= 8 && x <= 18)) {
        ctx.fillStyle = (x + y) % 2 === 0 ? P.podiumA : P.podiumB;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(px, py + TILE_SIZE - 1, TILE_SIZE, 1);
        ctx.fillRect(px + TILE_SIZE - 1, py, 1, TILE_SIZE);
        continue;
      }

      // Central Octagonal Rotunda (x=7..19, y=8..16)
      if (y >= 8 && y <= 16 && x >= 7 && x <= 19) {
        const dark = (x + y) % 2 === 0;
        ctx.fillStyle = dark ? P.floorA : P.floorB;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        if (!dark && (x * 3 + y * 5) % 4 === 0) {
          ctx.fillStyle = P.floorAlt;
          ctx.fillRect(px + 2, py + 2, 12, 12);
        }
        ctx.fillStyle = 'rgba(186,230,253,0.04)';
        ctx.fillRect(px, py, TILE_SIZE, 1);
        ctx.fillStyle = 'rgba(0,0,0,0.24)';
        ctx.fillRect(px, py + TILE_SIZE - 1, TILE_SIZE, 1);
        ctx.fillRect(px + TILE_SIZE - 1, py, 1, TILE_SIZE);
        continue;
      }

      // West & East Glass Alcoves (y=7..14, x=2..6 or x=20..24)
      if (y >= 7 && y <= 14 && ((x >= 2 && x <= 6) || (x >= 20 && x <= 24))) {
        ctx.fillStyle = (x + y) % 2 === 0 ? P.alcoveA : P.alcoveB;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = 'rgba(0,0,0,0.24)';
        ctx.fillRect(px, py + TILE_SIZE - 1, TILE_SIZE, 1);
        ctx.fillRect(px + TILE_SIZE - 1, py, 1, TILE_SIZE);
        continue;
      }

      // South Entry Foyer (x=10..16, y=17..21)
      if (y >= 17 && y <= 21 && x >= 10 && x <= 16) {
        ctx.fillStyle = (x + y) % 2 === 0 ? P.floorA : P.floorB;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = 'rgba(0,0,0,0.24)';
        ctx.fillRect(px, py + TILE_SIZE - 1, TILE_SIZE, 1);
        ctx.fillRect(px + TILE_SIZE - 1, py, 1, TILE_SIZE);
        continue;
      }

      // Outer sapphire stone shell walls
      drawSapphireBrickTile(ctx, px, py);
    }
  }

  // Softened beveled octagonal gold border inlay framing central rotunda
  const traceOctagon = (x0: number, y0: number, x1: number, y1: number, cut: number) => {
    ctx.beginPath();
    ctx.moveTo(x0 + cut, y0);
    ctx.lineTo(x1 - cut, y0);
    ctx.lineTo(x1, y0 + cut);
    ctx.lineTo(x1, y1 - cut);
    ctx.lineTo(x1 - cut, y1);
    ctx.lineTo(x0 + cut, y1);
    ctx.lineTo(x0, y1 - cut);
    ctx.lineTo(x0, y0 + cut);
    ctx.closePath();
  };
  const octX0 = 7 * TILE_SIZE + 1.5;
  const octY0 = 8 * TILE_SIZE + 1.5;
  const octX1 = 20 * TILE_SIZE - 1.5;
  const octY1 = 17 * TILE_SIZE - 1.5;
  const octCut = 32;

  ctx.strokeStyle = 'rgba(217, 119, 6, 0.40)';
  ctx.lineWidth = 1;
  traceOctagon(octX0, octY0, octX1, octY1, octCut);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(254, 240, 138, 0.14)';
  traceOctagon(octX0 + 4, octY0 + 4, octX1 - 4, octY1 - 4, octCut - 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
  const octVerts: ReadonlyArray<[number, number]> = [
    [octX0 + octCut, octY0],
    [octX1 - octCut, octY0],
    [octX1, octY0 + octCut],
    [octX1, octY1 - octCut],
    [octX1 - octCut, octY1],
    [octX0 + octCut, octY1],
    [octX0, octY1 - octCut],
    [octX0, octY0 + octCut],
  ];
  for (const [vx, vy] of octVerts) {
    ctx.fillRect(Math.round(vx - 1), Math.round(vy - 1), 2, 2);
  }

  // ── 2. North Open Starry Dome Window & Gilded Podium ────────────────────────
  drawOpenDomeStarWindow(ctx, 9 * TILE_SIZE, 4, 9 * TILE_SIZE, 42);
  drawPilaster(ctx, 8 * TILE_SIZE + 3, 6, 10, 42);
  drawPilaster(ctx, 18 * TILE_SIZE + 3, 6, 10, 42);

  // Curved brass retaining rim at y=6 flanking the central curved staircase
  const drawCurvedRim = (rx: number, rw: number) => {
    const ry = 6 * TILE_SIZE;
    ctx.fillStyle = P.outline;
    ctx.fillRect(rx, ry, rw, 14);
    ctx.fillStyle = P.wallMid;
    ctx.fillRect(rx, ry + 2, rw, 10);
    for (let sx = rx + 5; sx < rx + rw - 3; sx += 8) {
      ctx.fillStyle = P.brassDark;
      ctx.fillRect(sx, ry + 3, 2, 7);
      ctx.fillStyle = P.gold;
      ctx.fillRect(sx, ry + 5, 2, 2);
    }
    ctx.fillStyle = P.goldBright;
    ctx.fillRect(rx, ry, rw, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.fillRect(rx, ry + 14, rw, 5);
  };
  drawCurvedRim(8 * TILE_SIZE, 3 * TILE_SIZE);
  drawCurvedRim(16 * TILE_SIZE, 3 * TILE_SIZE);
  drawCurvedStaircase(ctx, 11 * TILE_SIZE, 6 * TILE_SIZE);

  // Semicircular royal plum-indigo dais under Dialga
  const dCx = 13.5 * TILE_SIZE;
  ctx.fillStyle = P.brassDark;
  ctx.beginPath();
  ctx.ellipse(dCx, 4 * TILE_SIZE + 2, 34, 15, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = P.velvetDark;
  ctx.beginPath();
  ctx.ellipse(dCx, 4 * TILE_SIZE, 32, 13, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = P.velvetLight;
  ctx.beginPath();
  ctx.ellipse(dCx, 4 * TILE_SIZE - 1, 26, 9, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(Math.round(dCx - 32), 3 * TILE_SIZE, 64, 1);

  // ── 3. Twin Tall Sapphire Observatory Glass Windows in Wing Alcoves ─────────
  drawTallGlassWindow(ctx, 6, 7 * TILE_SIZE + 2, 20, 7 * TILE_SIZE - 4);
  drawTallGlassWindow(ctx, VAULT_COLS * TILE_SIZE - 26, 7 * TILE_SIZE + 2, 20, 7 * TILE_SIZE - 4);

  // Translucent sapphire floor light spill echoing the north dome starlight beams
  {
    const spillBase = isUnlocked ? 'rgba(125,211,252,0.13)' : 'rgba(96,165,250,0.10)';
    const bands: ReadonlyArray<[number, number]> = [
      [7.2 * TILE_SIZE, 28],
      [9.4 * TILE_SIZE, 30],
      [11.7 * TILE_SIZE, 28],
    ];
    const westGrad = ctx.createLinearGradient(26, 0, 76, 0);
    westGrad.addColorStop(0, spillBase);
    westGrad.addColorStop(0.55, 'rgba(56,189,248,0.04)');
    westGrad.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = westGrad;
    for (const [by, bh] of bands) {
      ctx.beginPath();
      ctx.moveTo(26, by);
      ctx.lineTo(76, by + 6);
      ctx.lineTo(76, by + bh + 6);
      ctx.lineTo(26, by + bh);
      ctx.closePath();
      ctx.fill();
    }

    const eastEdge = VAULT_COLS * TILE_SIZE - 26;
    const eastGrad = ctx.createLinearGradient(eastEdge, 0, eastEdge - 50, 0);
    eastGrad.addColorStop(0, spillBase);
    eastGrad.addColorStop(0.55, 'rgba(56,189,248,0.04)');
    eastGrad.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = eastGrad;
    for (const [by, bh] of bands) {
      ctx.beginPath();
      ctx.moveTo(eastEdge, by);
      ctx.lineTo(eastEdge - 50, by + 6);
      ctx.lineTo(eastEdge - 50, by + bh + 6);
      ctx.lineTo(eastEdge, by + bh);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Gilded alcove transition pilasters
  drawPilaster(ctx, 6 * TILE_SIZE + 4, 5 * TILE_SIZE + 4, 8, 22);
  drawPilaster(ctx, 20 * TILE_SIZE + 4, 5 * TILE_SIZE + 4, 8, 22);

  // Subtle floor rugs/medallions beneath Celebi & Chronomon
  ctx.fillStyle = 'rgba(6,78,59,0.55)';
  ctx.beginPath();
  ctx.arc(5.5 * TILE_SIZE, 11.5 * TILE_SIZE, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = P.emerald;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = 'rgba(30,58,138,0.55)';
  ctx.beginPath();
  ctx.arc(21.5 * TILE_SIZE, 11.5 * TILE_SIZE, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = P.goldBright;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // ── 4. South Entry Foyer Runner, Lantern Sconces & Exit Mat ─────────────────
  {
    const rx = 12 * TILE_SIZE;
    const ry = 15 * TILE_SIZE + 8;
    const rw = 3 * TILE_SIZE;
    const rh = 6 * TILE_SIZE + 8;
    const cx = 13.5 * TILE_SIZE;

    ctx.fillStyle = P.velvetDark;
    ctx.fillRect(rx, ry, rw, rh);
    ctx.fillStyle = P.velvetMid;
    ctx.fillRect(rx + 3, ry, rw - 6, rh);
    ctx.fillStyle = P.gold;
    ctx.fillRect(rx + 2, ry, 1, rh);
    ctx.fillRect(rx + rw - 3, ry, 1, rh);

    // Subtle recessed inner antique-gold trim & header/footer bars
    ctx.fillStyle = 'rgba(217, 119, 6, 0.40)';
    ctx.fillRect(rx + 5, ry, 1, rh);
    ctx.fillRect(rx + rw - 6, ry, 1, rh);
    ctx.fillRect(rx + 5, ry + 2, rw - 10, 1);
    ctx.fillRect(rx + 5, ry + rh - 4, rw - 10, 1);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.36)';
    ctx.fillRect(rx + 5, ry + 2, 2, 1);
    ctx.fillRect(rx + rw - 7, ry + 2, 2, 1);
    ctx.fillRect(rx + 5, ry + rh - 4, 2, 1);
    ctx.fillRect(rx + rw - 7, ry + rh - 4, 2, 1);

    // Faint central axis stripe & stitch guidelines
    ctx.fillStyle = 'rgba(24, 20, 62, 0.34)';
    ctx.fillRect(cx - 9, ry + 4, 18, rh - 8);
    ctx.fillStyle = 'rgba(217, 119, 6, 0.22)';
    ctx.fillRect(cx - 9, ry + 4, 1, rh - 8);
    ctx.fillRect(cx + 8, ry + 4, 1, rh - 8);
    ctx.fillStyle = 'rgba(217, 119, 6, 0.24)';
    ctx.fillRect(Math.round(cx), ry + 6, 1, rh - 12);

    // Woven golden diamond-and-clockwork medallions down the center axis
    ctx.lineWidth = 1;
    for (let my = ry + 16; my <= ry + rh - 16; my += 18) {
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.32)';
      ctx.beginPath();
      ctx.moveTo(cx, my - 6);
      ctx.lineTo(cx + 9, my);
      ctx.lineTo(cx, my + 6);
      ctx.lineTo(cx - 9, my);
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(254, 240, 138, 0.22)';
      ctx.beginPath();
      ctx.moveTo(cx, my - 2.5);
      ctx.lineTo(cx + 4, my);
      ctx.lineTo(cx, my + 2.5);
      ctx.lineTo(cx - 4, my);
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = 'rgba(254, 240, 138, 0.48)';
      ctx.fillRect(Math.round(cx - 1), Math.round(my - 1), 2, 2);
      ctx.fillStyle = 'rgba(217, 119, 6, 0.30)';
      ctx.fillRect(Math.round(cx - 13), Math.round(my), 2, 1);
      ctx.fillRect(Math.round(cx + 11), Math.round(my), 2, 1);
    }
  }

  for (const s of FOYER_LANTERNS) drawFoyerSconce(ctx, s.x, s.y, s.side);

  // Exit threshold at (13, 22)
  const ex = VAULT_EXIT_TILE.x * TILE_SIZE;
  const ey = VAULT_EXIT_TILE.y * TILE_SIZE;
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(ex - 4, ey, TILE_SIZE + 8, TILE_SIZE);
  ctx.fillStyle = P.cyanDark;
  ctx.fillRect(ex - 2, ey + 1, TILE_SIZE + 4, TILE_SIZE - 2);
  ctx.fillStyle = P.goldBright;
  ctx.fillRect(ex - 2, ey + 1, TILE_SIZE + 4, 1);
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 6, P.goldHi, 1, 'center');

  // ── 5. Central 12-Hour Astronomical Orrery Floor & Corner Bases ─────────────
  drawOrreryClockFloor(ctx, isUnlocked);
  drawSunFoundryBase(ctx, 3 * TILE_SIZE, 7 * TILE_SIZE);
  drawCrystalLoomBase(ctx, 22 * TILE_SIZE, 7 * TILE_SIZE);
  drawHorologeLowerBase(ctx, 3 * TILE_SIZE, 13 * TILE_SIZE);
  drawVaultSafeBulkhead(ctx, 22 * TILE_SIZE, 13 * TILE_SIZE);

  // 4 Rotunda Astrolabe Lantern Bases
  for (const [lx, ly] of ROTUNDA_LANTERNS) drawLanternBase(ctx, lx, ly);

  // 4 Diagonal Chain Mooring Anchors at octagon corners
  const anchors: ReadonlyArray<[number, number]> = [
    [6.5 * TILE_SIZE, 5.5 * TILE_SIZE],
    [20.5 * TILE_SIZE, 5.5 * TILE_SIZE],
    [6.5 * TILE_SIZE, 16.0 * TILE_SIZE],
    [20.5 * TILE_SIZE, 16.0 * TILE_SIZE],
  ];
  for (const [ax, ay] of anchors) {
    ctx.fillStyle = P.outline;
    ctx.beginPath();
    ctx.arc(ax, ay, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.brassMid;
    ctx.beginPath();
    ctx.arc(ax, ay, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.goldHi;
    ctx.fillRect(Math.round(ax) - 1, Math.round(ay) - 1, 2, 2);
  }

  return canvas;
}

const TIME_MOTES = Array.from({ length: 18 }, (_, i) => ({
  x: 40 + ((i * 47) % 352),
  y: 36 + ((i * 31) % 280),
  speed: 0.14 + (i % 4) * 0.04,
  phase: i * 1.15,
  color: i % 3 === 0 ? '#7dd3fc' : i % 3 === 1 ? '#fde047' : '#a78bfa',
}));

function drawFourSealChains(ctx: CanvasRenderingContext2D, tick: number, alignedMask: boolean[]) {
  const chains: ReadonlyArray<{ x0: number; y0: number; x1: number; y1: number }> = [
    { x0: 6.5 * TILE_SIZE, y0: 5.5 * TILE_SIZE, x1: 11.2 * TILE_SIZE, y1: 9.2 * TILE_SIZE },
    { x0: 20.5 * TILE_SIZE, y0: 5.5 * TILE_SIZE, x1: 15.8 * TILE_SIZE, y1: 9.2 * TILE_SIZE },
    { x0: 6.5 * TILE_SIZE, y0: 16.0 * TILE_SIZE, x1: 11.2 * TILE_SIZE, y1: 13.8 * TILE_SIZE },
    { x0: 20.5 * TILE_SIZE, y0: 16.0 * TILE_SIZE, x1: 15.8 * TILE_SIZE, y1: 13.8 * TILE_SIZE },
  ];

  chains.forEach((c, idx) => {
    const snapped = Boolean(alignedMask[idx]);
    const steps = 14;
    for (let s = 1; s < steps; s++) {
      // Visually break middle links when dial aligned to 12:00!
      if (snapped && (s === 6 || s === 7 || s === 8)) continue;
      const t = s / steps;
      const drift = snapped ? Math.sin(tick * 0.08 + idx + s) * 1.2 : 0;
      const px = Math.round(c.x0 + (c.x1 - c.x0) * t);
      const py = Math.round(c.y0 + (c.y1 - c.y0) * t + drift);

      // Floor drop shadow
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.fillRect(px - 1, py + 3, 4, 2);
      // Link body
      ctx.fillStyle = P.outline;
      ctx.fillRect(px - 2, py - 2, 5, 5);
      ctx.fillStyle = snapped ? P.goldBright : s % 2 === 0 ? P.steelMid : P.steelDark;
      ctx.fillRect(px - 1, py - 1, 3, 3);
      ctx.fillStyle = snapped ? P.cyanHi : P.steelHi;
      ctx.fillRect(px - 1, py - 1, 1, 1);
    }

    // Golden-cyan snap sparkles at severed center when aligned
    if (snapped) {
      const mx = (c.x0 + c.x1) * 0.5;
      const my = (c.y0 + c.y1) * 0.5;
      const pulse = 0.45 + 0.4 * Math.sin(tick * 0.14 + idx * 1.7);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = P.goldHi;
      ctx.fillRect(Math.round(mx - 4 + Math.cos(tick * 0.1 + idx) * 3), Math.round(my - 1), 2, 2);
      ctx.fillStyle = P.cyanHi;
      ctx.fillRect(Math.round(mx + 2 + Math.sin(tick * 0.12 + idx) * 3), Math.round(my + 1), 2, 2);
      ctx.restore();
    }
  });
}

function drawOrreryFloatingCore(ctx: CanvasRenderingContext2D, tick: number, isUnlocked: boolean) {
  const capX = 13.5 * TILE_SIZE;
  const capY = 11.5 * TILE_SIZE;
  const floatOff = Math.sin(tick * 0.08) * 1.8;

  const capGlow = ctx.createRadialGradient(capX, capY - 4, 2, capX, capY - 4, 20);
  capGlow.addColorStop(0, isUnlocked ? 'rgba(56, 189, 248, 0.52)' : 'rgba(251, 191, 36, 0.36)');
  capGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = capGlow;
  ctx.beginPath();
  ctx.arc(capX, capY - 4, 20, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(capX, capY - 5 + floatOff);
  ctx.strokeStyle = isUnlocked ? P.cyanHi : P.goldBright;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9.5, 4, tick * 0.03, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 3.2, -tick * 0.025 + Math.PI / 3, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = P.goldHi;
  ctx.fillRect(-3.5, -5, 7, 1.5);
  ctx.fillRect(-3.5, 3.5, 7, 1.5);
  ctx.fillStyle = isUnlocked ? P.cyan : P.cyanHi;
  ctx.beginPath();
  ctx.moveTo(-2.5, -3.5);
  ctx.lineTo(2.5, -3.5);
  ctx.lineTo(0, 0);
  ctx.lineTo(2.5, 3.5);
  ctx.lineTo(-2.5, 3.5);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawVaultSentinel(
  ctx: CanvasRenderingContext2D,
  who: 'dialga' | 'celebi' | 'chronomon',
  tick: number,
  isUnlocked: boolean,
  pmdAnimator?: PokemonPMDAnimator
) {
  if (who === 'dialga') {
    const dX = 13 * TILE_SIZE + 8;
    const dY = 3 * TILE_SIZE + 14;
    const dHover = Math.sin(tick * 0.05) * 1.4;
    const dAura = 12 + Math.sin(tick * 0.07) * 2;
    ctx.strokeStyle = isUnlocked ? 'rgba(56, 189, 248, 0.7)' : 'rgba(251, 191, 36, 0.58)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(dX, dY - 6 + dHover, dAura, 0, Math.PI * 2);
    ctx.stroke();

    const dialgaPmd = pmdAnimator?.draw(ctx, 'dialga', 'idle', 'down', dX, dY + dHover * 0.5, tick, 0.96);
    if (!dialgaPmd) {
      const fb = getDialgaFallbackSprite();
      if (fb) {
        ctx.drawImage(fb, dX - 18, dY - 26 + dHover, 36, 36);
      } else {
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(dX - 6, dY - 14 + dHover, 12, 12);
      }
    }
    for (let i = 0; i < 3; i++) {
      const ang = tick * 0.05 + (i * Math.PI * 2) / 3;
      ctx.fillStyle = i % 2 === 0 ? P.cyanHi : P.goldHi;
      ctx.fillRect(
        Math.round(dX + Math.cos(ang) * 14 - 1),
        Math.round(dY - 6 + dHover + Math.sin(ang) * 5 - 1),
        2,
        2
      );
    }
    return;
  }

  if (who === 'celebi') {
    const cX = 5 * TILE_SIZE + 8;
    const cY = 11 * TILE_SIZE + 13;
    const cHover = Math.sin(tick * 0.09) * 1.8;
    const celebiPmd = pmdAnimator?.draw(ctx, 'celebi', 'idle', 'right', cX, cY + cHover * 0.4, tick, 1.0);
    if (!celebiPmd) {
      ctx.fillStyle = P.emerald;
      ctx.beginPath();
      ctx.arc(cX, cY - 7 + cHover, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    const ang = tick * 0.06;
    ctx.fillStyle = '#6ee7b7';
    ctx.fillRect(Math.round(cX + Math.cos(ang) * 8), Math.round(cY - 6 + Math.sin(ang) * 4), 2, 2);
    return;
  }

  const chX = 21 * TILE_SIZE + 8;
  const chY = 11 * TILE_SIZE + 14;
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.beginPath();
  ctx.ellipse(chX, chY, 10, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  const chEntry = getDigimonById('chronomon_dm');
  const chSprites = chEntry ? requestDigimonSprites('chronomon_dm') : null;
  let drewChronomon = false;
  if (chEntry && chSprites) {
    const { frame, flipX } = selectDigimonOverworldFrame(chEntry, chSprites, 'S', tick, false, false);
    if (frame) {
      const targetH = Math.round((chEntry.overworldTargetHeight || 36) * DIGIMON_INTERIOR_SCALE);
      const scale = targetH / frame.height;
      const drawW = Math.max(14, Math.round(frame.width * scale));
      const drawH = Math.max(14, Math.round(frame.height * scale));
      ctx.save();
      ctx.translate(Math.round(chX), Math.round(chY));
      if (flipX) ctx.scale(-1, 1);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(frame.canvas, -Math.round(drawW / 2), -drawH, drawW, drawH);
      ctx.restore();
      drewChronomon = true;
    }
  }
  if (!drewChronomon) {
    const chHover = Math.round(Math.sin(tick * 0.08));
    ctx.fillStyle = P.goldBright;
    ctx.fillRect(chX - 5, chY - 12 + chHover, 10, 10);
    ctx.fillStyle = P.cyan;
    ctx.fillRect(chX - 3, chY - 9 + chHover, 6, 3);
  }
}

export function renderVaultScene(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator,
  playerTileY = 999
) {
  const isUnlocked = getAbyssalSeals().eternity;
  const alignedMask =
    vaultAlignedMask ?? (isUnlocked ? [true, true, true, true] : [false, false, false, false]);

  if ((!cachedVaultBg || cachedVaultUnlockState !== isUnlocked) && typeof document !== 'undefined') {
    cachedVaultBg = createVaultBackgroundCanvas(isUnlocked);
    cachedVaultUnlockState = isUnlocked;
  }

  if (cachedVaultBg) {
    ctx.drawImage(cachedVaultBg, 0, 0);
  }

  if (vaultSpinBoostTicks > 0) vaultSpinBoostTicks--;
  const spinMult = vaultSpinBoostTicks > 0 ? 3.2 : 1;

  // 1. Grand Wall Astronomical Chronometer (x=12..14, y=1..2)
  {
    const clockX = 13.5 * TILE_SIZE;
    const clockY = 20;
    const clockR = 14;
    if (isUnlocked) {
      const halo = ctx.createRadialGradient(clockX, clockY, 6, clockX, clockY, 30);
      halo.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
      halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(clockX, clockY, 30, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = P.brassDark;
    ctx.beginPath();
    ctx.arc(clockX, clockY, clockR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isUnlocked ? P.cyan : P.goldBright;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#060a16';
    ctx.beginPath();
    ctx.arc(clockX, clockY, clockR - 2.5, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 12; i++) {
      const ang = (i * Math.PI) / 6;
      ctx.fillStyle = i % 3 === 0 ? P.goldHi : '#64748b';
      ctx.fillRect(
        Math.round(clockX + Math.cos(ang) * 9.5 - 0.5),
        Math.round(clockY + Math.sin(ang) * 9.5 - 0.5),
        i % 3 === 0 ? 2 : 1,
        i % 3 === 0 ? 2 : 1
      );
    }
    const minAng = isUnlocked ? -Math.PI / 2 : -Math.PI / 2 + tick * 0.04;
    const hourAng = isUnlocked ? -Math.PI / 2 : -Math.PI / 2 + tick * 0.008;
    ctx.strokeStyle = isUnlocked ? P.cyan : P.goldHi;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(clockX, clockY);
    ctx.lineTo(clockX + Math.cos(minAng) * 8.5, clockY + Math.sin(minAng) * 8.5);
    ctx.stroke();
    ctx.strokeStyle = '#fb923c';
    ctx.beginPath();
    ctx.moveTo(clockX, clockY);
    ctx.lineTo(clockX + Math.cos(hourAng) * 5.5, clockY + Math.sin(hourAng) * 5.5);
    ctx.stroke();
  }

  // 2. 4 Physical Steel-and-Gold Seal Chains across the octagonal rotunda
  drawFourSealChains(ctx, tick, alignedMask);

  // 3. West Sun Foundry: 3 interlocking brass gears (x=3..4, y=7..8)
  {
    const fx = 3 * TILE_SIZE;
    const fy = 7 * TILE_SIZE;
    const spd = (isUnlocked ? 0.015 : 0.03) * spinMult;
    drawSmallCog(ctx, fx + 12, fy + 14, 7, 10, tick * spd, P.brassDark, P.goldBright);
    drawSmallCog(ctx, fx + 22, fy + 10, 4.5, 6, -tick * spd * 1.45, '#475569', P.gold);
    drawSmallCog(ctx, fx + 22, fy + 20, 4, 6, -tick * spd * 1.6 + 0.4, P.brassMid, P.goldHi);
  }

  // 4. East Crystal Loom: weaving cyan-white temporal light threads (x=22..23, y=7..8)
  {
    const lx = 22 * TILE_SIZE;
    const ly = 7 * TILE_SIZE;
    const pulse = 0.55 + 0.35 * Math.sin(tick * 0.12 * spinMult);
    ctx.save();
    ctx.strokeStyle = `rgba(125,211,252,${pulse})`;
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      const yy = ly + 6 + i * 3.5 + Math.sin(tick * 0.1 * spinMult + i) * 1.4;
      ctx.beginPath();
      ctx.moveTo(lx + 9, yy);
      ctx.lineTo(lx + 23, ly + 6 + ((i + 1) % 4) * 3.5);
      ctx.stroke();
    }
    ctx.restore();
    // Levitating sapphire prism core
    const bob = Math.sin(tick * 0.09) * 1.4;
    ctx.fillStyle = P.cyan;
    ctx.beginPath();
    ctx.moveTo(lx + 16, ly + 6 + bob);
    ctx.lineTo(lx + 19.5, ly + 11 + bob);
    ctx.lineTo(lx + 16, ly + 16 + bob);
    ctx.lineTo(lx + 12.5, ly + 11 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(lx + 15, Math.round(ly + 9 + bob), 1, 2);
  }

  // 5. East Vault Safe: 3/4 angled circular brass vault door (x=22..23, y=13..14)
  {
    const sx = 22 * TILE_SIZE + 16;
    const sy = 13 * TILE_SIZE + 15;
    ctx.fillStyle = P.outline;
    ctx.beginPath();
    ctx.ellipse(sx, sy, 10.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.brassDark;
    ctx.beginPath();
    ctx.ellipse(sx, sy, 9.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isUnlocked ? P.emerald : P.goldBright;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Heavy spoked locking wheel
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(isUnlocked ? tick * 0.035 : 0);
    ctx.strokeStyle = isUnlocked ? P.cyanHi : P.steelHi;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -6, Math.sin(a) * -5.2);
      ctx.lineTo(Math.cos(a) * 6, Math.sin(a) * 5.2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = isUnlocked ? '#22c55e' : '#ef4444';
    ctx.beginPath();
    ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. South Foyer Sapphire-Gold Wall Lantern Glows
  FOYER_LANTERNS.forEach((s, idx) => {
    const dir = s.side === 'left' ? 1 : -1;
    const fx = s.x + dir * 3;
    const fy = s.y - 2;
    const rad = 22 + Math.sin(tick * 0.12 + idx * 1.4) * 2.5;
    const g = ctx.createRadialGradient(fx, fy, 2, fx, fy, rad);
    g.addColorStop(0, isUnlocked ? 'rgba(56,189,248,0.34)' : 'rgba(251,191,36,0.28)');
    g.addColorStop(0.6, 'rgba(14,165,233,0.10)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(fx, fy, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.cyanHi;
    ctx.fillRect(fx - 1, fy - 1, 2, 2);
  });

  // 7. Exit Mat Portal Pulse
  {
    const ex = VAULT_EXIT_TILE.x * TILE_SIZE;
    const ey = VAULT_EXIT_TILE.y * TILE_SIZE;
    const pulse = 0.16 + 0.14 * Math.sin(tick * 0.1);
    ctx.fillStyle = `rgba(56, 189, 248, ${pulse})`;
    ctx.fillRect(ex - 2, ey + 1, TILE_SIZE + 4, TILE_SIZE - 2);
  }

  // 8. Y-Sorted Background Pass (drawn behind Hero)
  ROTUNDA_LANTERNS.forEach(([lx, ly], idx) => {
    if (ly > playerTileY) return;
    drawLanternUpperAndGlow(ctx, lx, ly, tick, isUnlocked, idx);
  });
  if (3 <= playerTileY) drawVaultSentinel(ctx, 'dialga', tick, isUnlocked, pmdAnimator);
  if (11 <= playerTileY) {
    drawOrreryFloatingCore(ctx, tick, isUnlocked);
    drawVaultSentinel(ctx, 'celebi', tick, isUnlocked, pmdAnimator);
    drawVaultSentinel(ctx, 'chronomon', tick, isUnlocked, pmdAnimator);
  }
  if (13 <= playerTileY) drawHorologeUpperAndPendulum(ctx, tick, isUnlocked);
}

export function renderVaultOverhead(
  ctx: CanvasRenderingContext2D,
  tick: number,
  playerTileY = 999,
  pmdAnimator?: PokemonPMDAnimator,
  playerTileX = 13
) {
  const isUnlocked = getAbyssalSeals().eternity;

  // 0. True 2.5D Y-Sorted Foreground Pass
  ROTUNDA_LANTERNS.forEach(([lx, ly], idx) => {
    if (ly <= playerTileY) return;
    drawLanternUpperAndGlow(ctx, lx, ly, tick, isUnlocked, idx);
  });
  if (3 > playerTileY) drawVaultSentinel(ctx, 'dialga', tick, isUnlocked, pmdAnimator);
  if (11 > playerTileY) {
    drawOrreryFloatingCore(ctx, tick, isUnlocked);
    drawVaultSentinel(ctx, 'celebi', tick, isUnlocked, pmdAnimator);
    drawVaultSentinel(ctx, 'chronomon', tick, isUnlocked, pmdAnimator);
  }
  if (13 > playerTileY) drawHorologeUpperAndPendulum(ctx, tick, isUnlocked);

  // Live Zone Transition Event
  if (typeof window !== 'undefined') {
    const zone = getEffectiveVaultZone(playerTileX, playerTileY);
    if (zone !== lastVaultZone) {
      lastVaultZone = zone;
      window.dispatchEvent(new CustomEvent('vault:zone-change', { detail: { zone } }));
    }
  }

  // 1. Diagonal Blue-Gold Starlight Beams from North Dome Window
  ctx.save();
  const beams: ReadonlyArray<[number, number, number, number]> = [
    [9.4 * TILE_SIZE, 40, 34, 88],
    [13 * TILE_SIZE - 8, 42, 42, 96],
    [15.6 * TILE_SIZE, 40, 34, 88],
  ];
  for (const [bx, by, bw, bh] of beams) {
    const bg = ctx.createLinearGradient(bx, by, bx + 18, by + bh);
    bg.addColorStop(0, isUnlocked ? 'rgba(125,211,252,0.14)' : 'rgba(186,230,253,0.11)');
    bg.addColorStop(0.55, 'rgba(250,204,21,0.05)');
    bg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + bw, by);
    ctx.lineTo(bx + bw + 18, by + bh);
    ctx.lineTo(bx + 12, by + bh);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 1b. Whisper-thin live sapphire window haze from West & East Alcoves
  ctx.save();
  {
    const shimmer = 0.85 + 0.15 * Math.sin(tick * 0.04);
    const alpha = (isUnlocked ? 0.07 : 0.05) * shimmer;
    const wy = 7.2 * TILE_SIZE;
    const wh = 6.6 * TILE_SIZE;

    const wHaze = ctx.createLinearGradient(22, 0, 54, 0);
    wHaze.addColorStop(0, `rgba(125,211,252,${alpha.toFixed(4)})`);
    wHaze.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = wHaze;
    ctx.fillRect(22, wy, 32, wh);

    const exEdge = VAULT_COLS * TILE_SIZE - 22;
    const eHaze = ctx.createLinearGradient(exEdge, 0, exEdge - 32, 0);
    eHaze.addColorStop(0, `rgba(125,211,252,${alpha.toFixed(4)})`);
    eHaze.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = eHaze;
    ctx.fillRect(exEdge - 32, wy, 32, wh);
  }
  ctx.restore();

  // 2. Overhead Dome Skylight Cast over Central Astral Orrery
  {
    const cx = 13.5 * TILE_SIZE;
    const cy = 11.5 * TILE_SIZE;
    const pulse = 74 + Math.sin(tick * 0.05) * 4;
    const sg = ctx.createRadialGradient(cx, cy, 4, cx, cy, pulse);
    sg.addColorStop(0, isUnlocked ? 'rgba(125,211,252,0.14)' : 'rgba(254,240,138,0.11)');
    sg.addColorStop(0.5, 'rgba(56,189,248,0.06)');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(cx, cy, pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Floating Temporal Starlight Motes (clipped inside octagonal silhouette)
  ctx.save();
  for (const p of TIME_MOTES) {
    const py = ((p.y - tick * p.speed) % 290 + 290) % 290 + 28;
    const px = p.x + Math.sin(tick * 0.04 + p.phase) * 4;
    if (!isInsideVaultShell(Math.floor(px / TILE_SIZE), Math.floor(py / TILE_SIZE))) continue;
    ctx.globalAlpha = 0.3 + 0.32 * Math.sin(tick * 0.08 + p.phase);
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.floor(px), Math.floor(py), 2, 2);
  }
  ctx.restore();

  // 4. Active Chrono Shockwaves
  ctx.save();
  for (let i = activeVaultWaves.length - 1; i >= 0; i--) {
    const wave = activeVaultWaves[i];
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
      activeVaultWaves.splice(i, 1);
    }
  }
  ctx.restore();

  // 5. Subtle Edge Vignette keeping sapphire floor crisp & readable
  const mw = VAULT_COLS * TILE_SIZE;
  const mh = VAULT_ROWS * TILE_SIZE;
  const vg = ctx.createRadialGradient(mw / 2, mh / 2, mh * 0.36, mw / 2, mh / 2, mw * 0.64);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(3,5,14,0.42)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, mw, mh);
}
