import { TILE_SIZE } from './sprites';
import { drawPixelText } from './devScene';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';
import type { Dir } from './types';
import { getDigimonById } from './digimonCatalog';
import { DIGIMON_INTERIOR_SCALE } from './mountRigConfig';
import { requestDigimonSprites, selectDigimonOverworldFrame } from './digiSpriteLoader';
import { getAbyssalSeals, type DarkInteriorProp } from './darkInteriorShared';

export const FORGE_COLS = 27;
export const FORGE_ROWS = 24;
export const FORGE_FRAME_BG = '#0b0408';
export const FORGE_SPAWN: { x: number; y: number; dir: Dir } = { x: 13, y: 21, dir: 'up' };
export const FORGE_EXIT_TILE = { x: 13, y: 23 };

export interface ForgeLabelSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  lift?: number;
  anchorBelow?: boolean;
  belowOffset?: number;
  proximity?: boolean;
}

export const FORGE_LABELS: Record<string, ForgeLabelSpec> = {
  'magma-core': { x: 11, y: 2, w: 5, h: 2, lift: 0.35, proximity: true },
  machinedramon: { x: 13, y: 4, w: 1, h: 1, anchorBelow: true, belowOffset: 0.2, proximity: true },
  'tech-anvil': { x: 3, y: 7, w: 2, h: 2, lift: 0.55, proximity: true },
  'telemetry-terminal': { x: 22, y: 7, w: 2, h: 2, lift: 0.55, proximity: true },
  charizard: { x: 5, y: 11, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  groudon: { x: 21, y: 11, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  'forge-altar': { x: 13, y: 11, w: 1, h: 1, lift: 0.9, proximity: true },
  'coolant-valves': { x: 3, y: 14, w: 2, h: 2, lift: 0.55, proximity: true },
  'plasma-batteries': { x: 22, y: 14, w: 2, h: 2, lift: 0.55, proximity: true },
};

export const FORGE_PROPS: DarkInteriorProp[] = [
  {
    id: 'machinedramon',
    kind: 'npc',
    x: 13,
    y: 4,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'machinedramon' },
    label: '🤖 Machinedramon',
    style: 'machinedramon',
    labelLift: 0,
    hint: 'Consult Forge Master Machinedramon 🤖',
  },
  {
    id: 'magma-core',
    kind: 'prop',
    x: 11,
    y: 2,
    w: 5,
    h: 2,
    target: { type: 'event', name: 'magma-core' },
    label: '🌋 Magma Core',
    style: 'magma-core',
    labelLift: 6,
    hint: 'Stabilize Geothermal Reactor Core ⚡',
  },
  {
    id: 'tech-anvil',
    kind: 'prop',
    x: 3,
    y: 7,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'tech-anvil' },
    label: '🔨 Tech Anvil',
    style: 'anvil',
    labelLift: 9,
    hint: 'Forge Distributed Stack on Tech Anvil 🔨',
  },
  {
    id: 'telemetry-terminal',
    kind: 'prop',
    x: 22,
    y: 7,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'telemetry-terminal' },
    label: '📊 Telemetry',
    style: 'terminal',
    labelLift: 9,
    hint: 'Inspect Reactor Thermal Telemetry 📊',
  },
  {
    id: 'charizard',
    kind: 'npc',
    x: 5,
    y: 11,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'charizard' },
    label: '🔥 Charizard',
    style: 'charizard',
    labelLift: 0,
    hint: 'Stoke the Smelting Furnace with Charizard 🔥',
  },
  {
    id: 'groudon',
    kind: 'npc',
    x: 21,
    y: 11,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'groudon' },
    label: '🌋 Groudon',
    style: 'groudon',
    labelLift: 0,
    hint: 'Channel Tectonic Pressure with Groudon 🌋',
  },
  {
    id: 'forge-altar',
    kind: 'prop',
    x: 13,
    y: 11,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'forge-altar' },
    label: '⚙️ Core Pedestal',
    style: 'forge-altar',
    labelLift: 14,
    hint: 'Inspect Central Chaos Turbine Pedestal ⚙️',
  },
  {
    id: 'coolant-valves',
    kind: 'prop',
    x: 3,
    y: 14,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'coolant-valves' },
    label: '❄️ Cryo Valves',
    style: 'valves',
    labelLift: 9,
    hint: 'Tune Liquid Nitrogen Coolant Conduits ❄️',
  },
  {
    id: 'plasma-batteries',
    kind: 'prop',
    x: 22,
    y: 14,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'plasma-batteries' },
    label: '🔋 Relic Coffer',
    style: 'batteries',
    labelLift: 9,
    hint: 'Open Foundry Coffer & Overdrive Buff ⚡',
  },
  {
    id: 'exit',
    kind: 'exit',
    x: 13,
    y: 23,
    w: 1,
    h: 1,
    target: { type: 'place', id: 'dark-castle' },
    label: 'Exit',
    style: 'exit',
    hideLabel: true,
  },
];

// ── Spatial Masks: Distinct "Suspended Catwalk Foundry & Magma Reactor" ──
function isNorthGantry(x: number, y: number): boolean {
  return x >= 8 && x <= 18 && y >= 4 && y <= 5;
}

function isWestDeck(x: number, y: number): boolean {
  return x >= 2 && x <= 6 && y >= 6 && y <= 16;
}

function isEastDeck(x: number, y: number): boolean {
  return x >= 20 && x <= 24 && y >= 6 && y <= 16;
}

function isCentralPlatform(x: number, y: number): boolean {
  if (x < 10 || x > 16 || y < 9 || y > 13) return false;
  // Cut 4 extreme corners for an unmistakable octagonal floating reactor island
  if ((x === 10 || x === 16) && (y === 9 || y === 13)) return false;
  return true;
}

function isCatwalk(x: number, y: number): boolean {
  // North-South spine catwalks (3 tiles wide)
  if (x >= 12 && x <= 14 && y >= 6 && y <= 8) return true;
  if (x >= 12 && x <= 14 && y >= 14 && y <= 17) return true;
  // West-East cross catwalks (3 tiles wide)
  if (y >= 10 && y <= 12 && x >= 7 && x <= 9) return true;
  if (y >= 10 && y <= 12 && x >= 17 && x <= 19) return true;
  return false;
}

function isSouthAirlock(x: number, y: number): boolean {
  return x >= 11 && x <= 15 && y >= 18 && y <= 22;
}

function isWalkableDeck(x: number, y: number): boolean {
  return (
    isNorthGantry(x, y) ||
    isWestDeck(x, y) ||
    isEastDeck(x, y) ||
    isCentralPlatform(x, y) ||
    isCatwalk(x, y) ||
    isSouthAirlock(x, y) ||
    (x === FORGE_EXIT_TILE.x && y === FORGE_EXIT_TILE.y)
  );
}

function isInteriorMagmaVat(x: number, y: number): boolean {
  if (x < 2 || x > 24 || y < 4 || y > 17) return false;
  // Cut outer diagonal bay corners so the foundry bay reads octagonal/industrial
  if ((x === 2 || x === 24) && (y === 4 || y === 17)) return false;
  if ((x === 3 || x === 23) && y === 4) return false;
  return !isWalkableDeck(x, y);
}

function isBayWallTile(x: number, y: number): boolean {
  // Inside main upper reactor bay frame (0..26, 0..19) excluding far outer void corners
  if (x >= 1 && x <= 25 && y >= 0 && y <= 18) {
    if ((x === 1 || x === 25) && (y <= 2 || y >= 18)) return false;
    return !isWalkableDeck(x, y) && !isInteriorMagmaVat(x, y);
  }
  // Airlock chamber outer walls (x=10..16, y=19..23)
  if (x >= 10 && x <= 16 && y >= 19 && y <= 23) {
    return !isWalkableDeck(x, y);
  }
  return false;
}

export function createForgeCollision(): Uint8Array {
  const coll = new Uint8Array(FORGE_COLS * FORGE_ROWS);
  coll.fill(1);

  for (let y = 0; y < FORGE_ROWS; y++) {
    for (let x = 0; x < FORGE_COLS; x++) {
      if (isWalkableDeck(x, y)) {
        coll[y * FORGE_COLS + x] = 0;
      }
    }
  }

  // Block solid props & guardian plinths
  for (const prop of FORGE_PROPS) {
    if (prop.kind === 'exit') continue;
    for (let dy = 0; dy < prop.h; dy++) {
      for (let dx = 0; dx < prop.w; dx++) {
        const px = prop.x + dx;
        const py = prop.y + dy;
        if (px >= 0 && px < FORGE_COLS && py >= 0 && py < FORGE_ROWS) {
          coll[py * FORGE_COLS + px] = 1;
        }
      }
    }
  }

  return coll;
}

export const FORGE_COLLISION = createForgeCollision();

// --- Reactor Stability State (driven by forge.astro sliders) ---
let forgeReactorStability = 0.35;

export function setForgeReactorStability(level: number): void {
  forgeReactorStability = Math.max(0, Math.min(1, level));
}

// --- Zone Change Tracking ---
let lastForgeZone = '';

function resolveForgeZone(tileX: number, tileY: number): string {
  if (tileY >= 18) return 'South Airlock';
  if (tileX <= 6 && tileY >= 6 && tileY <= 16) return 'Smelting & Cooling Deck';
  if (tileX >= 20 && tileY >= 6 && tileY <= 16) return 'Control & Vault Deck';
  if (tileY <= 5) return 'North Reactor Gantry';
  return 'Suspended Catwalk Core';
}

// --- Interactive Magma Plasma Shockwave Effect ---
interface PlasmaWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  text: string;
  alpha: number;
}

const activePlasmaWaves: PlasmaWave[] = [];

export function triggerForgePlasmaWave(text = 'REACTOR STABILIZED!', color = '#fb923c'): void {
  activePlasmaWaves.push({
    x: 13.5 * TILE_SIZE,
    y: 11.5 * TILE_SIZE,
    radius: 6,
    maxRadius: 96,
    color,
    text,
    alpha: 1,
  });
}

// Rising ambient forge ember motes spanning the foundry bay
const FORGE_MOTES = Array.from({ length: 34 }, (_, i) => ({
  x: 34 + ((i * 53 + 17) % (23 * TILE_SIZE - 4)),
  y: 68 + ((i * 41 + 13) % (15 * TILE_SIZE)),
  speed: 0.22 + (i % 5) * 0.08,
  phase: i * 0.9,
  color: i % 5 === 0 ? '#38bdf8' : i % 3 === 0 ? '#fef08a' : i % 2 === 0 ? '#fb923c' : '#f87171',
}));

// Cold vapor steam puffs rising from SW magma pit where cryo pipe plunges
const CRYO_STEAM = Array.from({ length: 12 }, (_, i) => ({
  x: 7 * TILE_SIZE + 8 + ((i * 7) % 24) - 8,
  y: 14 * TILE_SIZE + 12 + (i % 3) * 8,
  speed: 0.16 + (i % 4) * 0.04,
  phase: i * 1.4,
}));

// --- Offscreen Static Foundry Architecture Cache ---
let cachedForgeBg: HTMLCanvasElement | null = null;

function drawHazardStripeH(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  ctx.fillStyle = '#111827';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#fbbf24';
  for (let i = 0; i < w; i += 6) {
    const segW = Math.min(3, w - i);
    if (segW > 0) ctx.fillRect(x + i, y, segW, h);
  }
}

function drawHazardStripeV(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  ctx.fillStyle = '#111827';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#fbbf24';
  for (let j = 0; j < h; j += 6) {
    const segH = Math.min(3, h - j);
    if (segH > 0) ctx.fillRect(x, y + j, w, segH);
  }
}

function drawSteelDeckTile(ctx: CanvasRenderingContext2D, tx: number, ty: number): void {
  const px = tx * TILE_SIZE;
  const py = ty * TILE_SIZE;
  const alt = (tx + ty) % 2 === 0;
  ctx.fillStyle = alt ? '#232833' : '#1d222c';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  // Grating slats on catwalks, diamond-plate panels on side decks/gantry
  if (isCatwalk(tx, ty)) {
    ctx.fillStyle = '#141821';
    for (let gy = 2; gy < TILE_SIZE; gy += 4) {
      ctx.fillRect(px + 1, py + gy, TILE_SIZE - 2, 2);
    }
    ctx.fillStyle = '#363f50';
    for (let gx = 4; gx < TILE_SIZE; gx += 6) {
      ctx.fillRect(px + gx, py + 1, 1, TILE_SIZE - 2);
    }
  } else {
    // Panel seam lines
    ctx.fillStyle = '#131720';
    ctx.fillRect(px, py + TILE_SIZE - 1, TILE_SIZE, 1);
    ctx.fillRect(px + TILE_SIZE - 1, py, 1, TILE_SIZE);
    // Subtle top bevel & rivets
    ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.fillRect(px + 1, py + 1, TILE_SIZE - 2, 1);
    ctx.fillStyle = '#475569';
    ctx.fillRect(px + 2, py + 2, 1, 1);
    ctx.fillRect(px + TILE_SIZE - 3, py + 2, 1, 1);
    ctx.fillRect(px + 2, py + TILE_SIZE - 3, 1, 1);
    ctx.fillRect(px + TILE_SIZE - 3, py + TILE_SIZE - 3, 1, 1);
  }
}

function drawMagmaRimWalls(ctx: CanvasRenderingContext2D, tx: number, ty: number): void {
  const px = tx * TILE_SIZE;
  const py = ty * TILE_SIZE;
  // Steel retaining girder drop-face on south edges of decks overhanging magma
  if (isWalkableDeck(tx, ty) && isInteriorMagmaVat(tx, ty + 1)) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px, py + TILE_SIZE, TILE_SIZE, 7);
    ctx.fillStyle = '#334155';
    ctx.fillRect(px, py + TILE_SIZE, TILE_SIZE, 2);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 3, py + TILE_SIZE + 2, 3, 5);
    ctx.fillRect(px + 10, py + TILE_SIZE + 2, 3, 5);
    // Warm orange bounce reflection on girder underside
    ctx.fillStyle = 'rgba(251, 146, 60, 0.5)';
    ctx.fillRect(px, py + TILE_SIZE + 6, TILE_SIZE, 1);
  }
}

function createForgeBackgroundCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = FORGE_COLS * TILE_SIZE;
  c.height = FORGE_ROWS * TILE_SIZE;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Base Abyss Void
  ctx.fillStyle = FORGE_FRAME_BG;
  ctx.fillRect(0, 0, c.width, c.height);

  // 1. Industrial Foundry Outer Wall Masonry & Steel Columns
  for (let y = 0; y < FORGE_ROWS; y++) {
    for (let x = 0; x < FORGE_COLS; x++) {
      if (!isBayWallTile(x, y)) continue;
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      ctx.fillStyle = '#16131c';
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

      // Brick / steel plate relief on north & airlock walls
      if (y <= 3 || y >= 18) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#231c28' : '#1e1824';
        ctx.fillRect(px + 1, py + 1, TILE_SIZE - 2, 6);
        ctx.fillRect(px + 1, py + 9, TILE_SIZE - 2, 6);
        ctx.fillStyle = 'rgba(251, 146, 60, 0.08)';
        ctx.fillRect(px + 1, py + 1, TILE_SIZE - 2, 1);
      } else {
        // Side foundry ribbed bulkhead walls
        ctx.fillStyle = '#212633';
        ctx.fillRect(px + 1, py, TILE_SIZE - 2, TILE_SIZE);
        ctx.fillStyle = '#11151d';
        ctx.fillRect(px + 4, py, 2, TILE_SIZE);
        ctx.fillRect(px + 10, py, 2, TILE_SIZE);
      }
    }
  }

  // Heavy North Industrial Steel Wall Framing (above North Gantry & flanking Magma Core)
  ctx.fillStyle = '#272f3d';
  ctx.fillRect(2 * TILE_SIZE, 1 * TILE_SIZE + 8, 23 * TILE_SIZE, 10);
  ctx.fillStyle = '#475569';
  ctx.fillRect(2 * TILE_SIZE, 1 * TILE_SIZE + 8, 23 * TILE_SIZE, 2);
  // Decorative exhaust vents on outer upper wall wings (clear of inner pipe manifolds)
  for (const vx of [4, 21]) {
    const px = vx * TILE_SIZE;
    const py = 2 * TILE_SIZE + 2;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px, py, 30, 20);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 0.5, py + 0.5, 29, 19);
    for (let ly = 4; ly <= 16; ly += 4) {
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(px + 3, py + ly, 24, 2);
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(px + 4, py + ly, 14, 1);
    }
  }
  // Small steel gauge panels framing inner flanks behind pipe manifolds
  for (const gx of [7.5, 18]) {
    const px = Math.round(gx * TILE_SIZE);
    const py = 2 * TILE_SIZE + 4;
    ctx.fillStyle = '#181e29';
    ctx.fillRect(px, py, 16, 16);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 0.5, py + 0.5, 15, 15);
    ctx.fillStyle = gx < 12 ? '#0284c7' : '#d97706';
    ctx.fillRect(px + 3, py + 3, 10, 2);
  }

  // North Steel Pipe Manifolds leading into Magma Core flanks
  for (const side of [-1, 1]) {
    const sx = side < 0 ? 7 * TILE_SIZE : 16 * TILE_SIZE;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(sx, 2 * TILE_SIZE + 10, 4 * TILE_SIZE, 8);
    ctx.fillStyle = side < 0 ? '#0284c7' : '#b45309';
    ctx.fillRect(sx, 2 * TILE_SIZE + 12, 4 * TILE_SIZE, 4);
    ctx.fillStyle = side < 0 ? '#7dd3fc' : '#fcd34d';
    ctx.fillRect(sx, 2 * TILE_SIZE + 12, 4 * TILE_SIZE, 1);
    for (let fx = 8; fx < 4 * TILE_SIZE; fx += 18) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(sx + fx, 2 * TILE_SIZE + 9, 3, 10);
    }
  }

  // 2. Open Molten Magma Basin Base Fill
  for (let y = 0; y < FORGE_ROWS; y++) {
    for (let x = 0; x < FORGE_COLS; x++) {
      if (!isInteriorMagmaVat(x, y)) continue;
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      // Darker crust border near outer retaining walls
      if (!isInteriorMagmaVat(x - 1, y) && !isWalkableDeck(x - 1, y)) {
        ctx.fillStyle = '#3b0f06';
        ctx.fillRect(px, py, 3, TILE_SIZE);
      }
      if (!isInteriorMagmaVat(x + 1, y) && !isWalkableDeck(x + 1, y)) {
        ctx.fillStyle = '#3b0f06';
        ctx.fillRect(px + TILE_SIZE - 3, py, 3, TILE_SIZE);
      }
      if (!isInteriorMagmaVat(x, y - 1) && !isWalkableDeck(x, y - 1)) {
        ctx.fillStyle = '#290a04';
        ctx.fillRect(px, py, TILE_SIZE, 4);
      }
    }
  }

  // 3. Walkable Steel Decks, Suspended Catwalks & South Airlock
  for (let y = 0; y < FORGE_ROWS; y++) {
    for (let x = 0; x < FORGE_COLS; x++) {
      if (!isWalkableDeck(x, y)) continue;
      drawSteelDeckTile(ctx, x, y);
    }
  }

  // Soft radial floor light pools radiating naturally from deck equipment (zero 1px boxes)
  const deckGlows: Array<{ cx: number; cy: number; r: number; c0: string; c1: string; bx: number; by: number; bw: number; bh: number }> = [
    // Cool cyan spill from Cryo Valves onto SW deck
    { cx: 4 * TILE_SIZE + 2, cy: 15 * TILE_SIZE, r: 44, c0: 'rgba(56, 189, 248, 0.22)', c1: 'rgba(14, 116, 144, 0.08)', bx: 2 * TILE_SIZE, by: 11 * TILE_SIZE, bw: 5 * TILE_SIZE, bh: 6 * TILE_SIZE },
    // Warm forge spill from Tech Anvil onto NW deck
    { cx: 4 * TILE_SIZE, cy: 8 * TILE_SIZE, r: 34, c0: 'rgba(251, 146, 60, 0.14)', c1: 'rgba(234, 88, 12, 0.05)', bx: 2 * TILE_SIZE, by: 6 * TILE_SIZE, bw: 5 * TILE_SIZE, bh: 5 * TILE_SIZE },
    // Soft cyan-amber spill from Telemetry screens onto NE deck
    { cx: 22.8 * TILE_SIZE, cy: 8.2 * TILE_SIZE, r: 40, c0: 'rgba(45, 212, 191, 0.17)', c1: 'rgba(217, 119, 6, 0.06)', bx: 20 * TILE_SIZE, by: 6 * TILE_SIZE, bw: 5 * TILE_SIZE, bh: 6 * TILE_SIZE },
    // Subtle amber spill from Relic Coffer onto SE deck
    { cx: 22.8 * TILE_SIZE, cy: 15 * TILE_SIZE, r: 32, c0: 'rgba(245, 158, 11, 0.12)', c1: 'rgba(245, 158, 11, 0.04)', bx: 20 * TILE_SIZE, by: 12 * TILE_SIZE, bw: 5 * TILE_SIZE, bh: 5 * TILE_SIZE },
  ];
  for (const g of deckGlows) {
    const grad = ctx.createRadialGradient(g.cx, g.cy, 2, g.cx, g.cy, g.r);
    grad.addColorStop(0, g.c0);
    grad.addColorStop(0.55, g.c1);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(g.bx, g.by, g.bw, g.bh);
  }

  // 4. Hazard Trim Stripes & Safety Railings along all Magma-facing Deck Edges
  for (let y = 0; y < FORGE_ROWS; y++) {
    for (let x = 0; x < FORGE_COLS; x++) {
      if (!isWalkableDeck(x, y)) continue;
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      if (isInteriorMagmaVat(x, y - 1)) {
        drawHazardStripeH(ctx, px, py, TILE_SIZE, 3);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(px, py - 2, 2, 3);
        ctx.fillRect(px + TILE_SIZE - 2, py - 2, 2, 3);
      }
      if (isInteriorMagmaVat(x, y + 1)) {
        drawHazardStripeH(ctx, px, py + TILE_SIZE - 3, TILE_SIZE, 3);
      }
      if (isInteriorMagmaVat(x - 1, y)) {
        drawHazardStripeV(ctx, px, py, 3, TILE_SIZE);
      }
      if (isInteriorMagmaVat(x + 1, y)) {
        drawHazardStripeV(ctx, px + TILE_SIZE - 3, py, 3, TILE_SIZE);
      }
    }
  }

  // Girder drop shadows overhanging magma vats
  for (let y = 0; y < FORGE_ROWS; y++) {
    for (let x = 0; x < FORGE_COLS; x++) {
      drawMagmaRimWalls(ctx, x, y);
    }
  }

  // 5. Recessed Steel Floor Power Conduits on 4 Catwalks converging on Core Pedestal
  // South conduit terminates cleanly at airlock threshold junction coupler (y = 18 * TILE_SIZE - 4)
  ctx.fillStyle = '#111827';
  ctx.fillRect(13 * TILE_SIZE + 5, 5 * TILE_SIZE, 6, 13 * TILE_SIZE - 4);
  ctx.fillRect(6 * TILE_SIZE, 11 * TILE_SIZE + 5, 15 * TILE_SIZE, 6);
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(13 * TILE_SIZE + 6, 5 * TILE_SIZE, 4, 13 * TILE_SIZE - 4);
  ctx.fillRect(6 * TILE_SIZE, 11 * TILE_SIZE + 6, 15 * TILE_SIZE, 4);

  // 6. West Cryo Coolant Floor Pipe running from Cryo Valves (3..4, 14..15) into SW Magma Pit
  const cpY = 15 * TILE_SIZE + 4;
  // Soft girder shadow underneath suspended section over magma
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(7 * TILE_SIZE, cpY + 9, 18, 4);
  ctx.fillStyle = '#082f49';
  ctx.fillRect(4 * TILE_SIZE + 14, cpY - 1, 3 * TILE_SIZE + 2, 10);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(4 * TILE_SIZE + 14, cpY + 1, 3 * TILE_SIZE + 2, 6);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(4 * TILE_SIZE + 14, cpY + 2, 3 * TILE_SIZE + 2, 2);
  // Pipe flange clamps
  for (const fx of [5 * TILE_SIZE + 6, 6 * TILE_SIZE + 4, 7 * TILE_SIZE - 1]) {
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(fx, cpY - 2, 3, 12);
  }
  // Vertical nozzle plunging into SW magma vat
  ctx.fillStyle = '#082f49';
  ctx.fillRect(7 * TILE_SIZE + 6, cpY + 2, 10, 12);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(7 * TILE_SIZE + 8, cpY + 2, 6, 11);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(7 * TILE_SIZE + 8, cpY + 11, 6, 2);

  // 7. East Heavy Armored Power Cables snaking cleanly behind Groudon into East Catwalk Conduit
  const cablePts: Array<[number, number, number, number]> = [
    [22 * TILE_SIZE + 12, 9 * TILE_SIZE - 1, 4, 2 * TILE_SIZE + 8], // vertical drop from console
    [21 * TILE_SIZE + 14, 11 * TILE_SIZE + 6, 16, 4], // short bridge into conduit line
    [20 * TILE_SIZE + 14, 10 * TILE_SIZE + 2, 28, 3], // secondary upper harness
    [20 * TILE_SIZE + 14, 10 * TILE_SIZE + 2, 3, 16], // turn down into catwalk center
  ];
  for (const [cx, cy, cw, ch] of cablePts) {
    ctx.fillStyle = '#09090b';
    ctx.fillRect(cx - 1, cy - 1, cw + 2, ch + 2);
    ctx.fillStyle = '#27272a';
    ctx.fillRect(cx, cy, cw, ch);
    ctx.fillStyle = '#f59e0b';
    if (cw > ch) {
      for (let bx = cx + 4; bx < cx + cw - 3; bx += 10) ctx.fillRect(bx, cy, 3, ch);
    } else {
      for (let by = cy + 4; by < cy + ch - 3; by += 10) ctx.fillRect(cx, by, cw, 3);
    }
  }

  // 8. South Airlock Foyer (Bulkhead Door Frame + Industrial Tread Walkway + EXIT Sign)
  drawHazardStripeH(ctx, 11 * TILE_SIZE, 18 * TILE_SIZE, 5 * TILE_SIZE, 3);
  // Riveted steel junction coupler terminating the south power conduit squarely on the hazard line
  const cX = 13 * TILE_SIZE + 1;
  const cY = 18 * TILE_SIZE - 5;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(cX, cY, 14, 9);
  ctx.fillStyle = '#475569';
  ctx.fillRect(cX + 1, cY + 1, 12, 2);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(cX + 1, cY + 3, 12, 5);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(cX + 2, cY + 2, 1, 1);
  ctx.fillRect(cX + 11, cY + 2, 1, 1);
  ctx.fillRect(cX + 2, cY + 6, 1, 1);
  ctx.fillRect(cX + 11, cY + 6, 1, 1);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(cX + 4, cY + 4, 2, 2);
  ctx.fillRect(cX + 8, cY + 4, 2, 2);

  // Crimson-iron blast mat with clamped steel side rails & anti-slip central grate
  const matX = 13 * TILE_SIZE - 4;
  const matY = 18 * TILE_SIZE + 3;
  const matW = TILE_SIZE + 8;
  const matH = 5 * TILE_SIZE - 3;
  ctx.fillStyle = '#3b1214';
  ctx.fillRect(matX, matY, matW, matH);
  // Clamped dark-steel side rails + rivets
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(matX, matY, 3, matH);
  ctx.fillRect(matX + matW - 3, matY, 3, matH);
  ctx.fillStyle = '#475569';
  ctx.fillRect(matX + 2, matY, 1, matH);
  ctx.fillRect(matX + matW - 3, matY, 1, matH);
  ctx.fillStyle = '#9a3412';
  ctx.fillRect(matX + 3, matY, 1, matH);
  ctx.fillRect(matX + matW - 4, matY, 1, matH);
  for (let ry = matY + 5; ry < matY + matH - 3; ry += 10) {
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(matX + 1, ry, 1, 1);
    ctx.fillRect(matX + matW - 2, ry, 1, 1);
  }
  // Recessed central metallic tread grate & subtle amber directional dashes
  const grateX = 13 * TILE_SIZE + 3;
  const grateW = 10;
  ctx.fillStyle = '#18141c';
  ctx.fillRect(grateX, matY, grateW, matH);
  for (let gy = matY + 3; gy < matY + matH - 2; gy += 5) {
    ctx.fillStyle = '#33252d';
    ctx.fillRect(grateX + 1, gy, grateW - 2, 2);
    ctx.fillStyle = '#475569';
    ctx.fillRect(grateX + 1, gy, grateW - 2, 1);
  }
  ctx.fillStyle = 'rgba(251, 191, 36, 0.30)';
  for (let dy = matY + 6; dy < matY + matH - 8; dy += 12) {
    ctx.fillRect(grateX + 4, dy, 2, 3);
    ctx.fillRect(grateX + 3, dy + 1, 1, 1);
    ctx.fillRect(grateX + 6, dy + 1, 1, 1);
  }

  // Bulkhead steel door jaws around Airlock threshold (y=18)
  ctx.fillStyle = '#334155';
  ctx.fillRect(10 * TILE_SIZE + 2, 18 * TILE_SIZE, 14, 18);
  ctx.fillRect(16 * TILE_SIZE, 18 * TILE_SIZE, 14, 18);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(10 * TILE_SIZE + 4, 18 * TILE_SIZE + 2, 10, 14);
  ctx.fillRect(16 * TILE_SIZE + 2, 18 * TILE_SIZE + 2, 10, 14);

  // Recessed Exit Threshold Mat at (13, 23) with 4 corner steel bolts
  ctx.fillStyle = '#450a0a';
  ctx.fillRect(12 * TILE_SIZE + 4, 23 * TILE_SIZE, 2 * TILE_SIZE + 8, TILE_SIZE);
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(13 * TILE_SIZE - 3, 23 * TILE_SIZE + 1, TILE_SIZE + 6, TILE_SIZE - 2);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(13 * TILE_SIZE - 2, 23 * TILE_SIZE + 2, 1, 1);
  ctx.fillRect(13 * TILE_SIZE + TILE_SIZE + 1, 23 * TILE_SIZE + 2, 1, 1);
  ctx.fillRect(13 * TILE_SIZE - 2, 23 * TILE_SIZE + TILE_SIZE - 3, 1, 1);
  ctx.fillRect(13 * TILE_SIZE + TILE_SIZE + 1, 23 * TILE_SIZE + TILE_SIZE - 3, 1, 1);
  drawPixelText(ctx, 'EXIT', 13 * TILE_SIZE + 8, 23 * TILE_SIZE + 5, '#fed7aa', 1, 'center');

  // 9. Static Central Octagonal Reactor Frame Ring on Platform (10..16, 9..13)
  const rcx = 13.5 * TILE_SIZE;
  const rcy = 11.5 * TILE_SIZE;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const vx = rcx + Math.cos(a) * 44;
    const vy = rcy + Math.sin(a) * 34;
    if (i === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const vx = rcx + Math.cos(a) * 44;
    const vy = rcy + Math.sin(a) * 34;
    if (i === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
  ctx.stroke();

  return c;
}

// --- Animated Open Molten Magma Vats (organic multi-tile flowing lava veins) ---
function drawAnimatedMagmaVats(ctx: CanvasRenderingContext2D, tick: number): void {
  const pulse = 0.5 + 0.5 * Math.sin(tick * 0.06);
  const brightShift = forgeReactorStability * 0.22;

  // 1. Sub-surface glowing heat bands, incandescent hotspots & organic veins across all 4 magma quadrants
  const flowX = (tick * 0.35) % 48;
  const hotspots: ReadonlyArray<[number, number]> = [
    [9.3, 7.2],
    [17.7, 7.2],
    [9.6, 15.4],
    [17.4, 15.4],
  ];
  for (let y = 4; y <= 17; y++) {
    for (let x = 2; x <= 24; x++) {
      if (!isInteriorMagmaVat(x, y)) continue;
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      // Richer deep crimson base variation so vats never look flat
      const n = Math.sin(x * 0.9 + y * 0.7 + tick * 0.03) + Math.cos(x * 0.45 - y * 1.15 - tick * 0.025);
      if (n > 0.25) {
        ctx.fillStyle = `rgba(234, 88, 12, ${0.46 + 0.24 * pulse + brightShift})`;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      } else if (n < -0.6) {
        ctx.fillStyle = 'rgba(69, 10, 10, 0.5)';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      }

      // Per-tile incandescent hotspot glow (zero bleed onto walkable steel decks)
      let minDist = Infinity;
      for (const [hx, hy] of hotspots) {
        const d = Math.hypot(x + 0.5 - hx, y + 0.5 - hy);
        if (d < minDist) minDist = d;
      }
      if (minDist < 2.65) {
        const k = 1 - minDist / 2.65;
        ctx.fillStyle = `rgba(249, 115, 22, ${(0.24 + 0.1 * pulse) * k})`;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        if (k > 0.45) {
          ctx.fillStyle = `rgba(254, 240, 138, ${(0.28 + 0.12 * pulse) * (k - 0.35)})`;
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        }
      }

      // Organic stepped pixel magma ribbons spanning seamlessly across tile edges
      for (let sy = 2; sy < TILE_SIZE; sy += 6) {
        const wy = py + sy;
        const ribbon = Math.sin((wy + flowX * 0.4) * 0.19 + x * 0.65) + Math.cos(px * 0.09 - wy * 0.14);
        if (ribbon > 0.92) {
          ctx.fillStyle = `rgba(251, 146, 60, ${0.68 + 0.25 * pulse})`;
          ctx.fillRect(px, wy, TILE_SIZE, 3);
          if (ribbon > 1.32) {
            ctx.fillStyle = `rgba(254, 240, 138, ${0.58 + 0.3 * pulse})`;
            ctx.fillRect(px + ((x * 5 + sy) % 6), wy + 1, 8, 1);
            if (ribbon > 1.58) {
              ctx.fillStyle = `rgba(254, 249, 195, ${0.52 + 0.3 * pulse})`;
              ctx.fillRect(px + ((x * 7 + sy) % 8), wy + 1, 4, 1);
            }
          }
        }
      }

      // Warm rim bounce right underneath overhanging hazard girders & beside vertical deck edges
      if (isWalkableDeck(x, y - 1)) {
        ctx.fillStyle = `rgba(251, 146, 60, ${0.38 + 0.14 * pulse})`;
        ctx.fillRect(px, py + 7, TILE_SIZE, 2);
        ctx.fillStyle = `rgba(254, 240, 138, ${0.22 + 0.1 * pulse})`;
        ctx.fillRect(px + 2, py + 7, TILE_SIZE - 4, 1);
      }
      if (isWalkableDeck(x - 1, y)) {
        ctx.fillStyle = `rgba(251, 146, 60, ${0.32 + 0.1 * pulse})`;
        ctx.fillRect(px, py, 2, TILE_SIZE);
      }
      if (isWalkableDeck(x + 1, y)) {
        ctx.fillStyle = `rgba(251, 146, 60, ${0.32 + 0.1 * pulse})`;
        ctx.fillRect(px + TILE_SIZE - 2, py, 2, TILE_SIZE);
      }

      // Subtle jagged dark obsidian crust islands hugging corners
      const hash = (x * 41 + y * 67) % 29;
      if (hash < 4) {
        const ox = px + 2 + (hash % 3) * 2;
        const oy = py + 3 + (hash % 2) * 3;
        ctx.fillStyle = '#290d07';
        ctx.fillRect(ox, oy, 9, 5);
        ctx.fillRect(ox + 2, oy - 1, 5, 7);
        ctx.fillStyle = 'rgba(251, 146, 60, 0.65)';
        ctx.fillRect(ox + 1, oy + 5, 7, 1);
      }
    }
  }

  // Cyan thermal quench shimmer around the SW magma vat where cryo pipe plunges
  const qx = 7 * TILE_SIZE + 11;
  const qy = 15 * TILE_SIZE + 16;
  const qPulse = 0.55 + 0.45 * Math.sin(tick * 0.12);
  ctx.fillStyle = `rgba(56, 189, 248, ${0.32 * qPulse})`;
  ctx.beginPath();
  ctx.ellipse(qx, qy, 16 + qPulse * 3, 8 + qPulse * 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(224, 242, 254, ${0.55 * qPulse})`;
  ctx.beginPath();
  ctx.ellipse(qx, qy, 7, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
}

// --- 6 Upgraded 2.5D Industrial Props ---
function drawMagmaCoreVessel(ctx: CanvasRenderingContext2D, tick: number): void {
  const x = 11 * TILE_SIZE;
  const y = 2 * TILE_SIZE - 10;
  const w = 5 * TILE_SIZE; // 80px wide monumental cylindrical reactor
  const h = 2 * TILE_SIZE + 12; // 44px tall
  const seals = getAbyssalSeals();
  const glow = 0.7 + 0.3 * Math.sin(tick * 0.1) + forgeReactorStability * 0.25;

  // Ground shadow onto North Gantry
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(x - 4, y + h - 4, w + 8, 8);

  // Outer Armored Base Skirt
  ctx.fillStyle = '#09090b';
  ctx.fillRect(x + 2, y + 6, w - 4, h - 6);
  ctx.fillStyle = '#272f3d';
  ctx.fillRect(x + 4, y + 8, w - 8, h - 10);

  // Cylindrical Ribbed Reactor Glass Core housing blazing magma
  const coreX = x + 12;
  const coreW = w - 24;
  ctx.fillStyle = '#450a0a';
  ctx.fillRect(coreX, y + 10, coreW, h - 16);

  const grad = ctx.createLinearGradient(coreX, y + 10, coreX + coreW, y + 10);
  grad.addColorStop(0, '#dc2626');
  grad.addColorStop(0.3, '#f97316');
  grad.addColorStop(0.5, seals.ember || forgeReactorStability > 0.75 ? '#fef9c3' : '#fde047');
  grad.addColorStop(0.7, '#f97316');
  grad.addColorStop(1, '#dc2626');
  ctx.globalAlpha = Math.min(1, glow * 0.85);
  ctx.fillStyle = grad;
  ctx.fillRect(coreX + 2, y + 12, coreW - 4, h - 20);
  ctx.globalAlpha = 1;

  // Rising plasma bubbles inside vessel
  for (let b = 0; b < 5; b++) {
    const bx = coreX + 6 + b * 10;
    const by = y + h - 10 - ((tick * 0.5 + b * 9) % (h - 22));
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(bx, Math.floor(by), 3, 2);
  }

  // Curved Horizontal & Vertical Steel Containment Ribs
  for (const ry of [y + 12, y + 22, y + 32]) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(coreX - 2, ry, coreW + 4, 3);
    ctx.fillStyle = '#475569';
    ctx.fillRect(coreX - 1, ry, coreW + 2, 1);
  }
  for (const rx of [coreX + 12, coreX + 28, coreX + 44]) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(rx, y + 9, 3, h - 15);
  }

  // Top Pressure Dome Cap & Exhaust Manifolds
  ctx.fillStyle = '#111827';
  ctx.fillRect(x + 6, y + 2, w - 12, 9);
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 8, y + 3, w - 16, 6);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 12, y + 3, w - 24, 2);
  // Amber warning light strip across top collar
  const blink = tick % 24 < 12;
  ctx.fillStyle = seals.ember ? '#10b981' : blink ? '#fbbf24' : '#78350f';
  ctx.fillRect(x + 34, y + 5, 12, 2);

  // Flanking Cryo-Intake Steel Collars
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(x + 2, y + 14, 9, 14);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 4, y + 16, 5, 10);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + w - 11, y + 14, 9, 14);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(x + w - 9, y + 16, 5, 10);

  // Base Floor Grate Apron spilling soft feathered furnace glow (no hard oval edge)
  const gCx = x + w / 2;
  const gCy = y + h + 3;
  const apronLayers: ReadonlyArray<[number, number, number]> = [
    [48, 15, 0.04],
    [39, 12, 0.06],
    [29, 9, 0.075],
    [19, 6, 0.09],
  ];
  for (const [rx, ry, a] of apronLayers) {
    ctx.fillStyle = `rgba(249, 115, 22, ${a * glow})`;
    ctx.beginPath();
    ctx.ellipse(gCx, gCy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCorePedestalOctagon(ctx: CanvasRenderingContext2D, tick: number): void {
  const cx = 13.5 * TILE_SIZE;
  const cy = 11.5 * TILE_SIZE;
  const seals = getAbyssalSeals();
  const pulse = 0.65 + 0.35 * Math.sin(tick * 0.11);
  const rot = tick * (0.015 + forgeReactorStability * 0.035);

  // Ambient octagonal pool glow
  ctx.fillStyle = seals.ember
    ? `rgba(250, 204, 21, ${0.18 * pulse})`
    : `rgba(249, 115, 22, ${0.22 * pulse})`;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 34, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // Heavy Spinning Geared Turbine Ring (NO radar crosshairs!)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(0, 2, 18, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 11, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 8 rotating brass gear teeth around turbine collar
  for (let i = 0; i < 8; i++) {
    const a = rot + (i * Math.PI) / 4;
    const tx = Math.cos(a) * 18;
    const ty = Math.sin(a) * 12.5;
    ctx.fillStyle = i % 2 === 0 ? '#f59e0b' : '#b45309';
    ctx.fillRect(Math.round(tx - 2), Math.round(ty - 2), 4, 4);
  }
  ctx.restore();

  // Central Raised Octagonal Steel Pedestal Base
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(cx - 8, cy - 3, 16, 9);
  ctx.fillStyle = '#475569';
  ctx.fillRect(cx - 9, cy - 5, 18, 3);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(cx - 7, cy - 4, 14, 1);

  // Floating Plasma-Magma Reactor Crystal Core
  const bob = Math.sin(tick * 0.1) * 2.5;
  ctx.fillStyle = seals.ember ? '#f59e0b' : '#ea580c';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 17 + bob);
  ctx.lineTo(cx + 6, cy - 9 + bob);
  ctx.lineTo(cx, cy - 1 + bob);
  ctx.lineTo(cx - 6, cy - 9 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(cx - 2, Math.round(cy - 11 + bob), 4, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 1, Math.round(cy - 10 + bob), 2, 2);
}

function drawTechAnvil(ctx: CanvasRenderingContext2D, tick: number): void {
  const x = 3 * TILE_SIZE;
  const y = 7 * TILE_SIZE;
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(x + 1, y + 18, w - 2, h - 16);

  // Heavy Charred Oak & Riveted Steel Hydraulic Pedestal
  ctx.fillStyle = '#1f1008';
  ctx.fillRect(x + 3, y + 13, w - 6, h - 14);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 5, y + 14, w - 10, h - 16);
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 3.5, y + 13.5, w - 7, h - 15);
  // Hydraulic side pistons
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 4, y + 11, 3, 12);
  ctx.fillRect(x + w - 7, y + 11, 3, 12);

  // Mithril 2.5D Anvil Body + Horn
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 7, y + 8, w - 14, 7);
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 8, y + 9, w - 16, 5);
  ctx.fillStyle = '#475569';
  ctx.fillRect(x + 5, y + 4, w - 10, 6);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x + 6, y + 5, w - 12, 2);
  // Pointed anvil horn on left
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 1, y + 6, 5, 3);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + 1, y + 6, 4, 1);

  // Glowing Molten Forged Blade Blank on top
  const hot = 0.72 + 0.28 * Math.sin(tick * 0.14);
  ctx.fillStyle = `rgba(251, 146, 60, ${hot})`;
  ctx.fillRect(x + 9, y + 2, 13, 3);
  ctx.fillStyle = `rgba(254, 249, 195, ${hot})`;
  ctx.fillRect(x + 11, y + 3, 9, 1);

  // Side Hammer & Tongs Rack
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + w - 4, y + 16, 2, 11);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x + w - 6, y + 14, 6, 3);

  // Periodic anvil sparks
  if (tick % 32 < 12) {
    ctx.fillStyle = '#fef08a';
    const f = tick % 12;
    ctx.fillRect(x + 10 + f, y - (f % 4), 1, 1);
    ctx.fillRect(x + 20 - f, y - ((f + 2) % 5), 1, 1);
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(x + 15, y - (f % 6) - 1, 1, 1);
  }
}

function drawTelemetryTerminal(ctx: CanvasRenderingContext2D, tick: number): void {
  const x = 22 * TILE_SIZE;
  const y = 7 * TILE_SIZE;
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  ctx.fillRect(x, y + 18, w, h - 16);

  // Tiered 2.5D Industrial Console Frame
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 1, y + 3, w - 2, h - 5);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x + 2, y + 4, w - 4, h - 7);
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 1.5, y + 3.5, w - 3, h - 6);

  // Three Angled Dark CRT Monitors
  for (let s = 0; s < 3; s++) {
    const sx = x + 4 + s * 8;
    const sy = y + 6;
    ctx.fillStyle = '#042f2e';
    ctx.fillRect(sx, sy, 7, 11);
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(sx, sy, 7, 1);
    if (s === 0) {
      // Live thermal bars
      for (let b = 0; b < 3; b++) {
        const bh = 2 + Math.round((Math.sin(tick * 0.14 + b * 1.1) + 1) * 3);
        ctx.fillStyle = b === 2 ? '#fbbf24' : '#2dd4bf';
        ctx.fillRect(sx + 1 + b * 2, sy + 9 - bh, 1, bh);
      }
    } else if (s === 1) {
      // Live cyan waveform line
      for (let wx = 0; wx < 5; wx++) {
        const wy = sy + 5 + Math.round(Math.sin(tick * 0.18 + wx * 1.05) * 2.5);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(sx + 1 + wx, wy, 1, 1);
      }
    } else {
      // Stability readout dot
      ctx.fillStyle = forgeReactorStability > 0.65 ? '#22c55e' : '#f59e0b';
      ctx.fillRect(sx + 2, sy + 4, 3, 3);
    }
  }

  // Slanted Control Keyboard Desk & Blinking LEDs
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 3, y + 20, w - 6, 7);
  ctx.fillStyle = '#475569';
  ctx.fillRect(x + 3, y + 20, w - 6, 1);
  ctx.fillStyle = tick % 28 < 14 ? '#22c55e' : '#f59e0b';
  ctx.fillRect(x + 5, y + 22, 2, 2);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 9, y + 22, 2, 2);
  ctx.fillStyle = tick % 18 < 9 ? '#ef4444' : '#7f1d1d';
  ctx.fillRect(x + 13, y + 22, 2, 2);
}

function drawCoolantValves(ctx: CanvasRenderingContext2D, tick: number): void {
  const x = 3 * TILE_SIZE;
  const y = 14 * TILE_SIZE;
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(x + 1, y + 18, w - 2, h - 16);

  // Pressurized Steel Manifold Base
  ctx.fillStyle = '#0c4a6e';
  ctx.fillRect(x + 2, y + 12, w - 4, h - 14);
  ctx.fillStyle = '#075985';
  ctx.fillRect(x + 3, y + 13, w - 6, h - 16);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 2.5, y + 12.5, w - 5, h - 15);

  // Twin Tall Pressurized Cyan Cryo Cylinders
  for (const offset of [4, 17]) {
    ctx.fillStyle = '#082f49';
    ctx.fillRect(x + offset, y + 2, 11, 20);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(x + offset + 1, y + 4, 9, 16);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(x + offset + 2, y + 5, 5, 14);
    // Rising coolant bubbles
    const by1 = y + 18 - ((tick * 0.25 + offset) % 12);
    const by2 = y + 18 - ((tick * 0.35 + offset + 5) % 12);
    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect(x + offset + 4, Math.floor(by1), 2, 2);
    ctx.fillRect(x + offset + 6, Math.floor(by2), 1, 1);
    // Brushed steel collar rings
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x + offset, y + 4, 11, 2);
    ctx.fillRect(x + offset, y + 18, 11, 2);
    // Red/Bronze Manual Valve Wheel on top
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(x + offset + 1, y, 9, 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(x + offset + 4, y - 1, 3, 2);
  }

  // Subtle cold mist drifting around cylinder base
  const mist = 0.22 + 0.14 * Math.sin(tick * 0.08);
  ctx.fillStyle = `rgba(186, 230, 253, ${mist})`;
  ctx.fillRect(x + 2, y + h - 4, w - 4, 3);
}

function drawRelicVaultCrate(ctx: CanvasRenderingContext2D, tick: number): void {
  const x = 22 * TILE_SIZE;
  const y = 14 * TILE_SIZE;
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  const unlocked = getAbyssalSeals().ember || forgeReactorStability > 0.85;

  // Heavy Drop Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x + 1, y + 16, w - 2, h - 14);

  // Armored Steel Vault Crate Body
  ctx.fillStyle = '#09090b';
  ctx.fillRect(x + 2, y + 6, w - 4, h - 8);
  ctx.fillStyle = '#272f3d';
  ctx.fillRect(x + 3, y + 7, w - 6, h - 10);
  // Top bevel lid
  ctx.fillStyle = '#475569';
  ctx.fillRect(x + 3, y + 7, w - 6, 5);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 4, y + 8, w - 8, 2);

  // Diagonal yellow/black hazard trim band across lower lid
  drawHazardStripeH(ctx, x + 4, y + 14, w - 8, 3);

  // Hydraulic Corner Clamps
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 3, y + 6, 4, h - 8);
  ctx.fillRect(x + w - 7, y + 6, 4, h - 8);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(x + 4, y + 8, 2, h - 12);
  ctx.fillRect(x + w - 6, y + 8, 2, h - 12);

  // Center Biometric Lock Indicator (Amber locked -> Emerald unlocked)
  const pulse = 0.72 + 0.28 * Math.sin(tick * 0.14);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 11, y + 18, 10, 7);
  ctx.fillStyle = unlocked ? '#10b981' : '#f59e0b';
  ctx.globalAlpha = pulse;
  ctx.fillRect(x + 13, y + 20, 6, 3);
  ctx.globalAlpha = 1;
  ctx.fillStyle = unlocked ? '#a7f3d0' : '#fef08a';
  ctx.fillRect(x + 15, y + 21, 2, 1);
}

function drawMachinedramonGuardian(ctx: CanvasRenderingContext2D, tick: number): void {
  const centerX = 13 * TILE_SIZE + 8;
  const footY = 4 * TILE_SIZE + 14;

  // Ground shadow under Machinedramon
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.ellipse(centerX, footY, 12, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle brass plinth ring
  ctx.strokeStyle = 'rgba(251, 146, 60, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(centerX, footY, 11, 3.6, 0, 0, Math.PI * 2);
  ctx.stroke();

  const entry = getDigimonById('machinedramon');
  const sprites = entry ? requestDigimonSprites('machinedramon') : null;
  if (entry && sprites) {
    const { frame, flipX } = selectDigimonOverworldFrame(entry, sprites, 'S', tick, false, false);
    if (frame) {
      const targetH = Math.round((entry.overworldTargetHeight || 35) * DIGIMON_INTERIOR_SCALE);
      const scale = targetH / frame.height;
      const drawW = Math.max(14, Math.round(frame.width * scale));
      const drawH = Math.max(14, Math.round(frame.height * scale));

      ctx.save();
      ctx.translate(Math.round(centerX), Math.round(footY));
      if (flipX) ctx.scale(-1, 1);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(frame.canvas, -Math.round(drawW / 2), -drawH, drawW, drawH);
      ctx.restore();
      return;
    }
  }

  // Fallback while spritesheet loads
  const bob = Math.round(Math.sin(tick * 0.08));
  const px = 13 * TILE_SIZE;
  const py = 4 * TILE_SIZE + bob;
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 3, py + 2, 10, 10);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(px + 5, py + 1, 6, 2);
}

function drawDeckGuardian(
  ctx: CanvasRenderingContext2D,
  species: 'charizard' | 'groudon',
  tx: number,
  ty: number,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator,
): void {
  const cx = tx * TILE_SIZE + 8;
  const fy = ty * TILE_SIZE + 14;
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.beginPath();
  ctx.ellipse(cx, fy, 9, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = species === 'charizard' ? 'rgba(56, 189, 248, 0.5)' : 'rgba(245, 158, 11, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(cx, fy, 10, 3.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  const drew = pmdAnimator?.draw(ctx, species, 'idle', 'down', cx, fy, tick, 0.9);
  if (!drew) {
    const bob = Math.round(Math.sin(tick * 0.1 + tx));
    ctx.fillStyle = species === 'charizard' ? '#ea580c' : '#b91c1c';
    ctx.fillRect(tx * TILE_SIZE + 4, ty * TILE_SIZE + 3 + bob, 8, 9);
    ctx.fillStyle = species === 'charizard' ? '#fde047' : '#fbbf24';
    ctx.fillRect(tx * TILE_SIZE + 5, ty * TILE_SIZE + 5 + bob, 6, 4);
  }
}

function drawAirlockWarningBeacon(ctx: CanvasRenderingContext2D, tx: number, ty: number, tick: number): void {
  const px = tx * TILE_SIZE + 8;
  const py = ty * TILE_SIZE + 6;
  const blink = 0.5 + 0.5 * Math.sin(tick * 0.18 + tx);
  ctx.fillStyle = `rgba(251, 191, 36, ${0.32 * blink})`;
  ctx.beginPath();
  ctx.arc(px, py, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px - 3, py - 2, 6, 5);
  ctx.fillStyle = blink > 0.5 ? '#fde047' : '#b45309';
  ctx.fillRect(px - 2, py - 1, 4, 3);
}

// --- Main Render Passes (with Y-sorted Overhead support) ---
export function renderForgeScene(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator,
  playerTileY = 999,
): void {
  // 1. Cached Suspended Catwalk Foundry Architecture
  if (!cachedForgeBg) {
    cachedForgeBg = createForgeBackgroundCanvas();
  }
  ctx.drawImage(cachedForgeBg, 0, 0);

  // 2. Animated Churning Molten Magma Vats & SW Cryo Quench Glow
  drawAnimatedMagmaVats(ctx, tick);

  // 3. Pulsing Floor Conduit Power Pulses along 4 Catwalks (terminates at south coupler)
  const pulse = 0.3 + 0.25 * Math.sin(tick * 0.1);
  ctx.fillStyle = `rgba(253, 224, 71, ${pulse})`;
  ctx.fillRect(13 * TILE_SIZE + 7, 5 * TILE_SIZE, 2, 13 * TILE_SIZE - 4);
  ctx.fillRect(6 * TILE_SIZE, 11 * TILE_SIZE + 7, 15 * TILE_SIZE, 2);

  // 4. Industrial Prop Layer (Base / Behind Player)
  drawMagmaCoreVessel(ctx, tick);
  drawCorePedestalOctagon(ctx, tick);
  drawTechAnvil(ctx, tick);
  drawTelemetryTerminal(ctx, tick);
  drawCoolantValves(ctx, tick);
  drawRelicVaultCrate(ctx, tick);

  // 5. Twin Airlock Warning Beacons
  drawAirlockWarningBeacon(ctx, 10, 18, tick);
  drawAirlockWarningBeacon(ctx, 16, 18, tick);

  // 6. Y-Sorted Guardians (draw behind Hero when Hero is south of them)
  if (playerTileY >= 4) {
    drawMachinedramonGuardian(ctx, tick);
  }
  if (playerTileY >= 11) {
    drawDeckGuardian(ctx, 'charizard', 5, 11, tick, pmdAnimator);
    drawDeckGuardian(ctx, 'groudon', 21, 11, tick, pmdAnimator);
  }
}

export function renderForgeOverhead(
  ctx: CanvasRenderingContext2D,
  tick: number,
  playerTileY = 999,
  pmdAnimator?: PokemonPMDAnimator,
  playerTileX = 13,
): void {
  // Emit live zone-change event for UI badges
  const curZone = resolveForgeZone(Math.round(playerTileX), Math.round(playerTileY));
  if (curZone !== lastForgeZone) {
    lastForgeZone = curZone;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('forge:zone-change', { detail: { zone: curZone } }));
    }
  }

  // 1. Guardians standing IN FRONT of Hero when Hero walks north behind them
  if (playerTileY < 4) {
    drawMachinedramonGuardian(ctx, tick);
  }
  if (playerTileY < 11) {
    drawDeckGuardian(ctx, 'charizard', 5, 11, tick, pmdAnimator);
    drawDeckGuardian(ctx, 'groudon', 21, 11, tick, pmdAnimator);
  }

  // 2. Overhead Industrial Floodlight Cones onto North Gantry
  ctx.save();
  for (const fx of [10 * TILE_SIZE, 17 * TILE_SIZE]) {
    const fGrad = ctx.createRadialGradient(fx, 2 * TILE_SIZE, 2, fx, 4.5 * TILE_SIZE, 54);
    fGrad.addColorStop(0, 'rgba(254, 243, 199, 0.22)');
    fGrad.addColorStop(0.5, 'rgba(251, 146, 60, 0.08)');
    fGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = fGrad;
    ctx.beginPath();
    ctx.moveTo(fx - 6, 1.5 * TILE_SIZE);
    ctx.lineTo(fx + 6, 1.5 * TILE_SIZE);
    ctx.lineTo(fx + 38, 6 * TILE_SIZE);
    ctx.lineTo(fx - 38, 6 * TILE_SIZE);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 3. Cold Cryo Steam Puffs rising where blue pipe plunges into SW magma vat
  ctx.save();
  for (const s of CRYO_STEAM) {
    const life = (tick * s.speed + s.phase * 12) % 28;
    const py = s.y - life * 0.9;
    const px = s.x + Math.sin(tick * 0.05 + s.phase) * 4;
    const sz = 4 + Math.floor(life / 7);
    ctx.globalAlpha = Math.max(0.05, 0.36 * (1 - life / 28));
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(Math.floor(px - sz / 2), Math.floor(py), sz, Math.max(3, sz - 1));
  }
  ctx.restore();

  // 4. Rising Foundry Embers & Coolant Sparks
  ctx.save();
  for (const m of FORGE_MOTES) {
    const span = 14 * TILE_SIZE;
    const py = (m.y - tick * m.speed) % span;
    const actualY = 3.5 * TILE_SIZE + ((py + span) % span);
    const floatX = m.x + Math.sin(tick * 0.05 + m.phase) * 3;
    ctx.fillStyle = m.color;
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(tick * 0.1 + m.phase);
    ctx.fillRect(Math.floor(floatX), Math.floor(actualY), 1.5, 1.5);
  }
  ctx.restore();

  // 5. Interactive Plasma Shockwaves
  ctx.save();
  for (let i = activePlasmaWaves.length - 1; i >= 0; i--) {
    const wave = activePlasmaWaves[i];
    wave.radius += 2.6;
    wave.alpha = Math.max(0, 1 - wave.radius / wave.maxRadius);

    ctx.strokeStyle = wave.color;
    ctx.globalAlpha = wave.alpha;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
    ctx.stroke();

    if (wave.alpha > 0.2) {
      drawPixelText(
        ctx,
        wave.text,
        Math.floor(wave.x),
        Math.floor(wave.y - 20 - (1 - wave.alpha) * 16),
        wave.color,
        1,
        'center',
      );
    }

    if (wave.radius >= wave.maxRadius) {
      activePlasmaWaves.splice(i, 1);
    }
  }
  ctx.restore();
}
