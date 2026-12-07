import type { Dir } from './types';
import { TILE_SIZE } from './sprites';
import { drawNpcCharacterOverworld } from './npcCharacterSprites';
import { drawPixelText } from './devScene';

export const MART_COLS = 15;
export const MART_ROWS = 16;
export const MART_SPAWN: { x: number; y: number; dir: Dir } = { x: 7, y: 14, dir: 'up' };

// Exterior-matched HGSS / Gen 4-5 Poké Mart Palette (matches renderPokemonMartShop)
const C_INK = '#1b1f2b';           // Building Structural Outline
const C_ROOF_OUTLINE = '#0f1d45';  // Exterior Standing-Seam Roof Dark Outline
const C_ROOF_DEEP = '#1d4ed8';     // Deep Cobalt Ribbed Roof Shadow & Awning Stripe
const C_ROOF_BODY = '#2563eb';     // Signature Cerulean Storefront Accent
const C_ROOF_LIT = '#4f86f7';      // Sunlit Cerulean Eave Crown
const C_ROOF_RIDGE = '#dbeafe';    // Light Ice-Blue Highlight
const C_WALL_WHITE = '#f8fafc';    // Crisp Pearl Composite Interior Wall
const C_WALL_CHAMFER = '#cbd5e1';  // Soft Slate Wall Trim & Sill
const C_PLINTH = '#64748b';        // Slate Foundation Plinth & Molding
const C_FLOOR_A = '#f8fafc';       // Polished White Retail Ceramic Tile
const C_FLOOR_B = '#eef2f6';       // Cool Mist Ceramic Tile Alternate
const C_GROUT = '#cbd5e1';         // Crisp Tile Grout
const C_AISLE_A = '#eff6ff';       // Cerulean Runner Carpet Light
const C_AISLE_B = '#dbeafe';       // Cerulean Runner Carpet Alt
const C_SKY_DOOR = '#38bdf8';      // Sliding Glass / Cooler Neon Cyan
const C_SKY_LIT = '#bae6fd';       // Window Daylight Glass Glint
const C_SKY_SOFT = '#e0f2fe';      // Showcase Window Interior
const C_TEAK_DARK = '#78350f';     // Rich Walnut Counter Shadow
const C_TEAK = '#b45309';          // Warm Boutique Counter Body
const C_BIRCH = '#fde68a';         // Polished Countertop Trim
const C_STEEL_DARK = '#0f172a';    // Electronics / Gondola Panel Dark
const C_STEEL_MID = '#334155';     // Brushed Gondola Frame
const C_STEEL_SHELF = '#475569';   // Steel Display Shelf Divider
const C_GOLD = '#f59e0b';          // Amulet Coin & Key Item Brass Gold
const C_GOLD_LIT = '#fef08a';      // Coin Sparkle / Specular Highlight
const C_RED_BALL = '#ef4444';      // Classic Poké Ball Vermilion
const C_EMERALD = '#10b981';       // Potions & POS Healthy Green
const C_PURPLE = '#7c3aed';        // Tech TMs Violet Canopy
const C_PINK = '#f472b6';          // Meowth Inner Ear & Berry Tint

export const MART_FRAME_BG = C_ROOF_OUTLINE;

export interface MartPropTarget {
  type: 'event' | 'note' | 'place' | 'url';
  name?: string;
  text?: string;
  id?: string;
  href?: string;
  cta?: string;
}

export interface MartProp {
  id: string;
  kind: 'prop' | 'npc' | 'exit';
  x: number;
  y: number;
  w: number;
  h: number;
  target: MartPropTarget;
  label: string;
  style: string;
  labelLift?: number;
  hint?: string;
  hideLabel?: boolean;
}

export const MART_PROPS: MartProp[] = [
  {
    id: 'mart-marquee',
    kind: 'prop',
    x: 5,
    y: 0,
    w: 5,
    h: 2,
    target: { type: 'event', name: 'mart-marquee' },
    label: 'Poké Mart Marquee',
    style: 'mart-marquee',
    hideLabel: true,
    hint: 'View 10+1 Promo Board & Shelf Guide 🏷️',
  },
  {
    id: 'clerk',
    kind: 'npc',
    x: 5,
    y: 3,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'clerk' },
    label: 'Clerk Kevin',
    style: 'clerk',
    labelLift: 1.15,
    hint: 'Talk to Clerk Kevin (Shop Items & TMs) 🏪',
  },
  {
    id: 'meowth',
    kind: 'npc',
    x: 9,
    y: 3,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'meowth' },
    label: 'Meowth',
    style: 'meowth',
    labelLift: 0.75,
    hint: 'Meowth Pay Day Counter (Sell Loot & Coin Bonus) 🪙',
  },
  {
    id: 'services-shelf',
    kind: 'prop',
    x: 1,
    y: 4,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'services-shelf' },
    label: 'Poké Balls',
    style: 'services-shelf',
    labelLift: 0.35,
    hint: 'Poké Ball, Great Ball, Ultra Ball & Premier Promo Shelf 🔴',
  },
  {
    id: 'tech-tms',
    kind: 'prop',
    x: 11,
    y: 4,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'tech-tms' },
    label: 'TM Counter',
    style: 'tech-tms',
    labelLift: 0.35,
    hint: 'Technical Machines Collection (TMs & HMs) 💿',
  },
  {
    id: 'potions-shelf',
    kind: 'prop',
    x: 1,
    y: 8,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'potions-shelf' },
    label: 'Medicine',
    style: 'potions-shelf',
    labelLift: 0.35,
    hint: 'Potion, Super Potion, Hyper Potion & Revive Shelf 🧪',
  },
  {
    id: 'drink-cooler',
    kind: 'prop',
    x: 12,
    y: 8,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'drink-cooler' },
    label: 'Fresh Drinks',
    style: 'drink-cooler',
    labelLift: 0.35,
    hint: 'Fresh Water & Lemonade Cooler (Heal + Speed Boost) 🥤',
  },
  {
    id: 'starter-packs',
    kind: 'prop',
    x: 2,
    y: 12,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'starter-packs' },
    label: 'Promo 10+1',
    style: 'starter-packs',
    labelLift: 0.35,
    hint: '10× Poké Ball Bundle (+1 Free Premier Ball!) 🎁',
  },
  {
    id: 'key-showcase',
    kind: 'prop',
    x: 10,
    y: 12,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'key-showcase' },
    label: 'Stones & Gear',
    style: 'key-showcase',
    labelLift: 0.35,
    hint: 'Evolution Stones, Super Rod & Amulet Coin Showcase 💎',
  },
  {
    id: 'shopper',
    kind: 'npc',
    x: 10,
    y: 9,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'mart-shopper' },
    label: 'Shopper Tim',
    style: 'npc',
    hideLabel: true,
    hint: 'Chat with fellow Poké Mart Trainer for shopping tips! 🎒',
  },
  {
    id: 'exit',
    kind: 'exit',
    x: 7,
    y: 15,
    w: 1,
    h: 1,
    target: { type: 'place', id: 'town' },
    label: 'Exit to Town',
    style: 'exit',
    hideLabel: true,
  },
];

// Collision matrix (0 = walkable, 1 = blocked) — 15 cols x 16 rows
export const MART_COLLISION = new Uint8Array(MART_COLS * MART_ROWS).fill(0);
const cIdx = (x: number, y: number) => y * MART_COLS + x;

function markMartSolid(x: number, y: number, w: number, h: number) {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const tx = x + dx;
      const ty = y + dy;
      if (tx >= 0 && tx < MART_COLS && ty >= 0 && ty < MART_ROWS) {
        MART_COLLISION[cIdx(tx, ty)] = 1;
      }
    }
  }
}

// Perimeter cutaway walls
for (let x = 0; x < MART_COLS; x++) {
  MART_COLLISION[cIdx(x, 0)] = 1;
  MART_COLLISION[cIdx(x, 1)] = 1;
  MART_COLLISION[cIdx(x, MART_ROWS - 1)] = 1;
}
for (let y = 0; y < MART_ROWS; y++) {
  MART_COLLISION[cIdx(0, y)] = 1;
  MART_COLLISION[cIdx(MART_COLS - 1, y)] = 1;
}

// Clear south sliding glass doorway at (7, 15)
MART_COLLISION[cIdx(7, MART_ROWS - 1)] = 0;

// Solid retail counters, gondolas & corner plants
markMartSolid(1, 2, 1, 1);   // NW botanical corner plant
markMartSolid(13, 2, 1, 1);  // NE botanical corner plant
markMartSolid(5, 3, 5, 1);   // Behind-counter staff bay (Clerk Kevin + POS monitor + Meowth)
markMartSolid(5, 4, 5, 2);   // Main Checkout Counter
markMartSolid(1, 4, 3, 2);   // Dev Services Gondola
markMartSolid(11, 4, 3, 2);  // Tech TMs Optical Gondola
markMartSolid(1, 8, 3, 2);   // Dev Potions Gondola
markMartSolid(12, 8, 2, 2);  // Double-Door Drink Cooler
markMartSolid(1, 13, 1, 1);  // SW boutique corner plant
markMartSolid(2, 12, 2, 2);  // Starter Packs & Mart Baskets Display
markMartSolid(10, 12, 3, 2); // Key Items & CV Glass Showcase
markMartSolid(13, 13, 1, 1); // SE boutique corner plant
markMartSolid(10, 9, 1, 1);  // Fellow Trainer Customer (Shopper Tim)

function drawPokeballCrest(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, topColor = C_ROOF_BODY) {
  ctx.fillStyle = C_INK;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = topColor;
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = C_WALL_WHITE;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = C_INK;
  ctx.fillRect(cx - r, cy - 1, r * 2, 2);
  ctx.fillStyle = C_WALL_WHITE;
  ctx.fillRect(cx - 2, cy - 2, 4, 4);
  ctx.fillStyle = C_SKY_LIT;
  ctx.fillRect(cx - 1, cy - 1, 2, 2);
}

function drawMartPlanter(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.fillRect(x + 3, y + 13, 10, 3);
  ctx.fillStyle = C_INK;
  ctx.fillRect(x + 4, y + 7, 8, 8);
  ctx.fillStyle = C_WALL_WHITE;
  ctx.fillRect(x + 5, y + 8, 6, 6);
  ctx.fillStyle = C_ROOF_BODY;
  ctx.fillRect(x + 4, y + 8, 8, 2);
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.arc(x + 8, y + 3, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(x + 7, y + 1, 4.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawScallopedAwning(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  stripes: number,
  stripeW: number,
  stripeColorA = C_ROOF_DEEP,
  stripeColorB = C_WALL_WHITE
) {
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? stripeColorA : stripeColorB;
    ctx.fillRect(x + i * stripeW, y, stripeW, 5);
    ctx.fillStyle = i % 2 === 0 ? C_ROOF_LIT : C_WALL_CHAMFER;
    ctx.fillRect(x + i * stripeW + 1, y + 4, stripeW - 2, 2);
  }
}

/**
 * Procedural static background renderer for HGSS / Gen 4-5 Poké Mart Interior
 */
export function createMartBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = MART_COLS * TILE_SIZE;
  canvas.height = MART_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d')!;
  const W = canvas.width;
  const H = canvas.height;
  const midX = Math.floor(W / 2);

  // ── 1. Clean Ceramic Composite Retail Floor & Central Boutique Aisle ──
  for (let y = 2; y < MART_ROWS - 1; y++) {
    for (let x = 1; x < MART_COLS - 1; x++) {
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const isAlt = (x + y) % 2 === 0;
      const inRunner = x >= 6 && x <= 8;

      if (inRunner) {
        ctx.fillStyle = isAlt ? C_AISLE_A : C_AISLE_B;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        if (x === 6) {
          ctx.fillStyle = C_ROOF_BODY;
          ctx.fillRect(px, py, 2, TILE_SIZE);
          ctx.fillStyle = C_SKY_DOOR;
          ctx.fillRect(px + 3, py, 1, TILE_SIZE);
        }
        if (x === 8) {
          ctx.fillStyle = C_ROOF_BODY;
          ctx.fillRect(px + 14, py, 2, TILE_SIZE);
          ctx.fillStyle = C_SKY_DOOR;
          ctx.fillRect(px + 12, py, 1, TILE_SIZE);
        }
      } else {
        ctx.fillStyle = isAlt ? C_FLOOR_A : C_FLOOR_B;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px, py, 15, 1);
        ctx.fillRect(px, py, 1, 15);
        ctx.fillStyle = C_GROUT;
        ctx.fillRect(px, py + 15, TILE_SIZE, 1);
        ctx.fillRect(px + 15, py, 1, TILE_SIZE);
      }
    }
  }

  // Sunlit window reflections on north tiles & skylight wash
  ctx.fillStyle = 'rgba(186, 230, 253, 0.32)';
  ctx.fillRect(1 * TILE_SIZE + 2, 2 * TILE_SIZE + 1, 3 * TILE_SIZE - 4, 14);
  ctx.fillRect(11 * TILE_SIZE + 2, 2 * TILE_SIZE + 1, 3 * TILE_SIZE - 4, 14);

  const skylightWash = ctx.createLinearGradient(0, 32, 0, 96);
  skylightWash.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
  skylightWash.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = skylightWash;
  ctx.fillRect(midX - 42, 32, 84, 64);

  // Automatic Sliding Doorway Floor Sensor Strip (cols 6..8, row 14)
  ctx.fillStyle = 'rgba(37, 99, 235, 0.16)';
  ctx.fillRect(6 * TILE_SIZE + 8, 14 * TILE_SIZE + 8, 3 * TILE_SIZE - 16, 6);
  ctx.fillStyle = C_SKY_DOOR;
  ctx.fillRect(6 * TILE_SIZE + 12, 14 * TILE_SIZE + 13, 3 * TILE_SIZE - 24, 1);

  // ── 2. Central Boutique Poké Mart Carpet in Open Plaza (y: 7..10) ──
  const rugX = 5 * TILE_SIZE + 2;
  const rugY = 7 * TILE_SIZE + 4;
  const rugW = 5 * TILE_SIZE - 4;
  const rugH = 4 * TILE_SIZE - 8;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
  ctx.beginPath();
  ctx.roundRect(rugX + 1, rugY + 2, rugW, rugH, 8);
  ctx.fill();
  ctx.fillStyle = C_ROOF_DEEP;
  ctx.beginPath();
  ctx.roundRect(rugX, rugY, rugW, rugH, 8);
  ctx.fill();
  ctx.strokeStyle = C_WALL_WHITE;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(rugX + 3, rugY + 3, rugW - 6, rugH - 6);
  ctx.fillStyle = C_ROOF_BODY;
  ctx.fillRect(rugX + 5, rugY + 5, rugW - 10, rugH - 10);
  // Subtle watermark Poké Ball in center of Mart rug
  ctx.save();
  ctx.globalAlpha = 0.25;
  drawPokeballCrest(ctx, 7.5 * TILE_SIZE, 9 * TILE_SIZE, 16, C_SKY_DOOR);
  ctx.restore();
  drawPixelText(ctx, 'MART', 7.5 * TILE_SIZE, 9 * TILE_SIZE - 2, C_ROOF_RIDGE, 1, 'center');

  // ── 3. Exterior-Matched North Wall: Cerulean Standing-Seam Eave, Pearl Wall & Windows ──
  ctx.fillStyle = C_ROOF_OUTLINE;
  ctx.fillRect(0, 0, W, 6);
  ctx.fillStyle = C_ROOF_BODY;
  ctx.fillRect(16, 1, W - 32, 4);
  ctx.fillStyle = C_ROOF_RIDGE;
  ctx.fillRect(16, 1, W - 32, 1);

  // Pearl-White Composite Wall Facade + Royal-Blue Waist Accent & Slate Plinth
  ctx.fillStyle = C_WALL_WHITE;
  ctx.fillRect(16, 6, W - 32, 21);
  ctx.fillStyle = C_ROOF_BODY;
  ctx.fillRect(16, 8, W - 32, 2.5);
  ctx.fillStyle = C_SKY_DOOR;
  ctx.fillRect(16, 25, W - 32, 2);
  ctx.fillStyle = C_PLINTH;
  ctx.fillRect(16, 27, W - 32, 4);
  ctx.fillStyle = C_INK;
  ctx.fillRect(16, 31, W - 32, 1);

  // Iconic Center Projecting Blue-and-White Poké Mart Emblem Plaque (x: 5..9, y: 0..1)
  const signW = 5 * TILE_SIZE - 4; // 76px
  const signH = 22;
  const signX = 5 * TILE_SIZE + 2;
  const signY = 2;
  ctx.fillStyle = C_ROOF_OUTLINE;
  ctx.fillRect(signX - 1, signY - 1, signW + 2, signH + 2);
  ctx.fillStyle = C_WALL_WHITE;
  ctx.fillRect(signX, signY, signW, signH);
  ctx.fillStyle = C_ROOF_BODY;
  ctx.fillRect(signX + 2, signY + 2, signW - 4, signH - 4);
  ctx.fillStyle = C_SKY_DOOR;
  ctx.fillRect(signX + 3, signY + 3, signW - 6, 2);
  drawPokeballCrest(ctx, signX + 12, signY + 11, 5, C_SKY_DOOR);
  drawPixelText(ctx, 'POKE MART', signX + 22, signY + 7, '#ffffff', 1, 'left', '#0c2d48');
  drawPixelText(ctx, 'STORE #01', signX + 22, signY + 14, C_SKY_LIT, 1, 'left', '#0c2d48');

  // Left Showcase Wall Window + Blue-and-White Scalloped Awning (x: 1..3)
  const lwX = 1 * TILE_SIZE + 2;
  const lwW = 3 * TILE_SIZE - 4;
  ctx.fillStyle = C_INK;
  ctx.fillRect(lwX - 1, 7, lwW + 2, 19);
  ctx.fillStyle = C_SKY_SOFT;
  ctx.fillRect(lwX, 8, lwW, 17);
  // Display window ledges with colorful retail items (mirroring exterior shop window)
  ctx.fillStyle = C_WALL_CHAMFER;
  ctx.fillRect(lwX + 1, 16, lwW - 2, 1.5);
  ctx.fillStyle = '#a855f7'; ctx.fillRect(lwX + 4, 11, 4, 5);
  ctx.fillStyle = C_RED_BALL; ctx.fillRect(lwX + 12, 12, 4, 4);
  ctx.fillStyle = C_ROOF_BODY; ctx.fillRect(lwX + 20, 11, 4, 5);
  ctx.fillStyle = C_GOLD; ctx.fillRect(lwX + 28, 12, 4, 4);
  ctx.fillStyle = C_EMERALD; ctx.fillRect(lwX + 36, 11, 4, 5);
  drawScallopedAwning(ctx, lwX, 6, 7, 6);

  // Right Showcase Window + Scalloped Awning + Promo LED Board (x: 11..13)
  const rwX = 11 * TILE_SIZE + 2;
  const rwW = 3 * TILE_SIZE - 4;
  ctx.fillStyle = C_INK;
  ctx.fillRect(rwX - 1, 7, rwW + 2, 19);
  ctx.fillStyle = C_SKY_SOFT;
  ctx.fillRect(rwX, 8, rwW, 17);
  ctx.fillStyle = C_STEEL_DARK;
  ctx.fillRect(rwX + 3, 13, rwW - 6, 10);
  drawPixelText(ctx, '10+1 FREE', rwX + 5, 15, C_GOLD_LIT);
  drawScallopedAwning(ctx, rwX, 6, 7, 6);

  // ── 4. Side & South Cutaway Perimeter Framing + Sliding Automatic Glass Door ──
  ctx.fillStyle = C_INK;
  ctx.fillRect(0, 0, TILE_SIZE, H);
  ctx.fillRect(W - TILE_SIZE, 0, TILE_SIZE, H);
  ctx.fillStyle = C_ROOF_DEEP;
  ctx.fillRect(2, 2, TILE_SIZE - 4, H - 4);
  ctx.fillRect(W - TILE_SIZE + 2, 2, TILE_SIZE - 4, H - 4);
  ctx.fillStyle = C_WALL_WHITE;
  ctx.fillRect(TILE_SIZE - 3, 6, 2, H - 22);
  ctx.fillRect(W - TILE_SIZE + 1, 6, 2, H - 22);
  ctx.fillStyle = C_ROOF_BODY;
  ctx.fillRect(TILE_SIZE - 1, 6, 1, H - 22);
  ctx.fillRect(W - TILE_SIZE, 6, 1, H - 22);

  // Decorative brass retail wall sconces
  for (const wx of [4, W - TILE_SIZE + 4]) {
    for (const wy of [6 * TILE_SIZE + 4, 11 * TILE_SIZE + 4]) {
      ctx.fillStyle = C_STEEL_MID;
      ctx.fillRect(wx, wy, 8, 3);
      ctx.fillStyle = C_SKY_DOOR;
      ctx.fillRect(wx + 2, wy - 3, 4, 4);
      ctx.fillStyle = C_SKY_LIT;
      ctx.fillRect(wx + 3, wy - 2, 2, 2);
    }
  }

  // South Cutaway Wall (y = 15) + Automatic Sliding Blue Door at cols 6..8 (exit tile 7, 15)
  ctx.fillStyle = C_INK;
  ctx.fillRect(0, (MART_ROWS - 1) * TILE_SIZE, W, TILE_SIZE);
  ctx.fillStyle = C_ROOF_DEEP;
  ctx.fillRect(2, (MART_ROWS - 1) * TILE_SIZE + 2, W - 4, TILE_SIZE - 4);
  ctx.fillStyle = C_WALL_CHAMFER;
  ctx.fillRect(16, (MART_ROWS - 1) * TILE_SIZE, 5 * TILE_SIZE, 2);
  ctx.fillRect(9 * TILE_SIZE, (MART_ROWS - 1) * TILE_SIZE, 5 * TILE_SIZE, 2);

  // Exterior-matched Blue Welcome Mat + Glass Door Panels at (6..8, 15)
  const doorX = 6 * TILE_SIZE + 2;
  const doorW = 3 * TILE_SIZE - 4;
  const doorY = (MART_ROWS - 1) * TILE_SIZE;
  ctx.fillStyle = C_INK;
  ctx.fillRect(doorX - 1, doorY, doorW + 2, TILE_SIZE);
  ctx.fillStyle = C_ROOF_BODY;
  ctx.fillRect(doorX, doorY, doorW, 3);
  ctx.fillStyle = C_SKY_DOOR;
  ctx.fillRect(doorX + 1, doorY + 3, doorW - 2, TILE_SIZE - 4);
  ctx.fillStyle = C_SKY_LIT;
  ctx.fillRect(doorX + 3, doorY + 4, 17, TILE_SIZE - 6);
  ctx.fillRect(doorX + doorW - 20, doorY + 4, 17, TILE_SIZE - 6);
  ctx.fillStyle = C_ROOF_DEEP;
  ctx.fillRect(7 * TILE_SIZE - 6, doorY + 4, 28, 9);
  drawPixelText(ctx, 'EXIT', 7 * TILE_SIZE + 8, doorY + 6, '#ffffff', 1, 'center');

  // ── 5. Behind-Counter Inventory Wall Bay (x: 6..8, y: 3) ──
  const bayX = 6 * TILE_SIZE + 2;
  const bayY = 3 * TILE_SIZE - 1;
  ctx.fillStyle = C_WALL_CHAMFER;
  ctx.fillRect(bayX, bayY, 3 * TILE_SIZE - 4, TILE_SIZE + 1);
  ctx.fillStyle = C_STEEL_DARK;
  ctx.fillRect(bayX + 4, bayY + 2, 3 * TILE_SIZE - 12, 10);
  // Poké Ball Reserve Tray behind Clerk & Meowth
  for (let i = 0; i < 4; i++) {
    drawPokeballCrest(ctx, bayX + 8 + i * 9, bayY + 13, 2.5, i === 3 ? C_GOLD : C_RED_BALL);
  }

  // ── 6. Main Boutique Cashier Counter (x: 5..9, y: 4..5) ──
  drawCashierCounter(ctx, 5 * TILE_SIZE, 4 * TILE_SIZE, 5 * TILE_SIZE, 2 * TILE_SIZE);

  // ── 7. North-West Gondola: Poké Balls Display (x: 1..3, y: 4..5) ──
  drawRetailGondola(ctx, 1 * TILE_SIZE, 4 * TILE_SIZE, 3 * TILE_SIZE, 2 * TILE_SIZE, 'BALLS', C_RED_BALL);
  drawGondolaItems(ctx, 1 * TILE_SIZE, 4 * TILE_SIZE, 'balls');

  // ── 8. North-East Gondola: TM & HM Discs (x: 11..13, y: 4..5) ──
  drawRetailGondola(ctx, 11 * TILE_SIZE, 4 * TILE_SIZE, 3 * TILE_SIZE, 2 * TILE_SIZE, 'TM DISCS', C_PURPLE);
  drawGondolaItems(ctx, 11 * TILE_SIZE, 4 * TILE_SIZE, 'discs');

  // ── 9. Mid-West Gondola: Medicine & Potions (x: 1..3, y: 8..9) ──
  drawRetailGondola(ctx, 1 * TILE_SIZE, 8 * TILE_SIZE, 3 * TILE_SIZE, 2 * TILE_SIZE, 'MEDICINE', C_EMERALD);
  drawGondolaItems(ctx, 1 * TILE_SIZE, 8 * TILE_SIZE, 'potions');

  // ── 10. Mid-East Double-Door Drink Cooler (x: 12..13, y: 8..9) ──
  drawDrinkCooler(ctx, 12 * TILE_SIZE, 8 * TILE_SIZE, 2 * TILE_SIZE, 2 * TILE_SIZE);

  // ── 11. South-West Starter Packs & Basket Display (x: 2..3, y: 12..13) ──
  drawStarterPackDisplay(ctx, 2 * TILE_SIZE, 12 * TILE_SIZE, 2 * TILE_SIZE, 2 * TILE_SIZE);

  // ── 12. South-East Key Items & CV Glass Showcase Pedestal (x: 10..12, y: 12..13) ──
  drawKeyItemShowcase(ctx, 10 * TILE_SIZE, 12 * TILE_SIZE, 3 * TILE_SIZE, 2 * TILE_SIZE);

  // ── 13. Non-Overlapping Botanical Corner Planters ──
  drawMartPlanter(ctx, 1 * TILE_SIZE, 2 * TILE_SIZE);
  drawMartPlanter(ctx, 13 * TILE_SIZE, 2 * TILE_SIZE);
  drawMartPlanter(ctx, 1 * TILE_SIZE, 13 * TILE_SIZE);
  drawMartPlanter(ctx, 13 * TILE_SIZE, 13 * TILE_SIZE);

  return canvas;
}

function drawRetailGondola(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  accentColor: string
) {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
  ctx.fillRect(x + 2, y + h - 2, w, 4);

  // Pearl-White & Steel Retail Gondola Frame
  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C_WALL_WHITE;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = C_STEEL_DARK;
  ctx.fillRect(x + 2, y + 9, w - 4, h - 13);

  // Shelving ledges
  ctx.fillStyle = C_STEEL_SHELF;
  ctx.fillRect(x + 2, y + 18, w - 4, 2);

  // Scalloped Boutique Mini-Header Banner
  ctx.fillStyle = accentColor;
  ctx.fillRect(x + 1, y + 1, w - 2, 8);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.fillRect(x + 1, y + 1, w - 2, 2);
  drawPixelText(ctx, title, x + w / 2, y + 2, '#ffffff', 1, 'center', '#0f172a');

  // Brass price rail along bottom
  ctx.fillStyle = C_WALL_CHAMFER;
  ctx.fillRect(x + 2, y + h - 4, w - 4, 3);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 4, y + h - 3, w - 8, 1);
}

function drawGondolaItems(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  type: 'balls' | 'discs' | 'potions'
) {
  if (type === 'balls') {
    const topRow = [C_RED_BALL, C_ROOF_BODY, C_GOLD];
    for (let i = 0; i < 3; i++) {
      drawPokeballCrest(ctx, x + 10 + i * 14, y + 14, 3.2, topRow[i]);
    }
    const botRow = [C_EMERALD, C_SKY_DOOR, '#facc15'];
    for (let i = 0; i < 3; i++) {
      drawPokeballCrest(ctx, x + 10 + i * 14, y + 24, 3.2, botRow[i]);
    }
  } else if (type === 'discs') {
    const colors = [C_RED_BALL, C_ROOF_BODY, C_EMERALD, C_GOLD, C_PURPLE, C_PINK];
    for (let i = 0; i < 3; i++) {
      const ix = x + 6 + i * 14;
      ctx.fillStyle = colors[i];
      ctx.fillRect(ix, y + 11, 9, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ix + 3, y + 13, 3, 2);
    }
    for (let i = 0; i < 3; i++) {
      const ix = x + 6 + i * 14;
      ctx.fillStyle = colors[(i + 3) % colors.length];
      ctx.fillRect(ix, y + 21, 9, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ix + 3, y + 23, 3, 2);
    }
  } else {
    const potColors = ['#9333ea', C_ROOF_BODY, '#e11d48', C_TEAK, C_EMERALD, C_GOLD];
    for (let i = 0; i < 4; i++) {
      const ix = x + 5 + i * 10;
      ctx.fillStyle = potColors[i];
      ctx.fillRect(ix, y + 12, 6, 5);
      ctx.fillStyle = C_WALL_WHITE;
      ctx.fillRect(ix + 2, y + 10, 2, 2);
    }
    for (let i = 0; i < 4; i++) {
      const ix = x + 5 + i * 10;
      ctx.fillStyle = potColors[(i + 2) % potColors.length];
      ctx.fillRect(ix, y + 22, 6, 5);
      ctx.fillStyle = C_WALL_WHITE;
      ctx.fillRect(ix + 2, y + 20, 2, 2);
    }
  }
}

function drawDrinkCooler(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
  ctx.fillRect(x + 2, y + h - 2, w, 4);

  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C_ROOF_DEEP;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = C_SKY_DOOR;
  ctx.fillRect(x + 2, y + 2, w - 4, 6);
  drawPixelText(ctx, 'COLD', x + w / 2, y + 2, '#ffffff', 1, 'center', '#0c4a6e');

  // Double glass cooler doors
  for (const dx of [x + 3, x + 17]) {
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(dx, y + 9, 12, h - 12);
    // Frosted glass sheen
    ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
    ctx.fillRect(dx + 1, y + 10, 3, h - 14);
    // Illuminated soda/cold-brew bottles
    ctx.fillStyle = C_RED_BALL;  ctx.fillRect(dx + 2, y + 11, 3, 5);
    ctx.fillStyle = C_EMERALD;   ctx.fillRect(dx + 7, y + 11, 3, 5);
    ctx.fillStyle = C_GOLD;      ctx.fillRect(dx + 2, y + 19, 3, 5);
    ctx.fillStyle = C_SKY_LIT;   ctx.fillRect(dx + 7, y + 19, 3, 5);
  }
}

function drawStarterPackDisplay(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
  ctx.fillRect(x + 2, y + h - 2, w, 4);

  // Island Wood & Pearl Crate Stand
  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y + 4, w, h - 4);
  ctx.fillStyle = C_TEAK;
  ctx.fillRect(x + 1, y + 5, w - 2, h - 6);
  ctx.fillStyle = C_BIRCH;
  ctx.fillRect(x + 1, y + 5, w - 2, 5);

  // Stacked Gift Bundles & Red/Blue Shopping Baskets on top
  ctx.fillStyle = C_ROOF_BODY;
  ctx.fillRect(x + 4, y + 1, 10, 8);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(x + 8, y + 1, 2, 8);
  ctx.fillRect(x + 4, y + 4, 10, 2);

  ctx.fillStyle = C_RED_BALL;
  ctx.fillRect(x + 18, y + 2, 10, 7);
  ctx.fillStyle = C_WALL_WHITE;
  ctx.fillRect(x + 20, y + 0, 6, 2);

  // Front Promo Banner
  ctx.fillStyle = C_ROOF_DEEP;
  ctx.fillRect(x + 3, y + 14, w - 6, 12);
  drawPixelText(ctx, 'PROMO', x + w / 2, y + 15, '#ffffff', 1, 'center', '#7f1d1d');
  drawPixelText(ctx, '10+1', x + w / 2, y + 21, C_GOLD_LIT, 1, 'center', '#7f1d1d');
}

function drawKeyItemShowcase(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
  ctx.fillRect(x + 2, y + h - 2, w, 4);

  // Pearl & Dark Slate Display Pedestal
  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y + 10, w, h - 10);
  ctx.fillStyle = C_STEEL_MID;
  ctx.fillRect(x + 1, y + 11, w - 2, h - 12);
  ctx.fillStyle = C_STEEL_DARK;
  ctx.fillRect(x + 3, y + 13, w - 6, h - 16);

  // Illuminated Glass Vitrine Top
  ctx.fillStyle = 'rgba(186, 230, 253, 0.4)';
  ctx.fillRect(x + 2, y, w - 4, 12);
  ctx.strokeStyle = C_SKY_DOOR;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 2.5, y + 0.5, w - 5, 11);

  // Evolution Stones inside Glass Vitrine (Fire, Water, Thunder, Dawn)
  const stoneColors = ['#ef4444', '#3b82f6', '#facc15', '#38bdf8'];
  for (let i = 0; i < 4; i++) {
    const sx = x + 6 + i * 9;
    ctx.fillStyle = stoneColors[i];
    ctx.fillRect(sx, y + 4, 6, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx + 1, y + 5, 2, 2);
  }

  drawPixelText(ctx, 'STONES', x + w / 2, y + 15, C_WALL_WHITE, 1, 'center', '#0f172a');
  drawPixelText(ctx, '& GEAR', x + w / 2, y + 22, C_GOLD_LIT, 1, 'center', '#0f172a');
}

function drawCashierCounter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.fillRect(x + 2, y + h - 2, w, 4);

  // Mahogany / Walnut Base & Polished Birch Countertop
  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C_TEAK;
  ctx.fillRect(x + 1, y + 7, w - 2, h - 8);
  ctx.fillStyle = C_TEAK_DARK;
  ctx.fillRect(x + 1, y + h - 4, w - 2, 3);
  ctx.fillStyle = C_BIRCH;
  ctx.fillRect(x + 1, y + 1, w - 2, 6);

  // Royal Cerulean Mart Facade Strip across front counter
  ctx.fillStyle = C_ROOF_BODY;
  ctx.fillRect(x + 2, y + 10, w - 4, 13);
  ctx.fillStyle = C_SKY_DOOR;
  ctx.fillRect(x + 2, y + 10, w - 4, 2);
  drawPokeballCrest(ctx, x + 11, y + 17, 3.5, C_SKY_DOOR);
  drawPokeballCrest(ctx, x + w - 11, y + 17, 3.5, C_SKY_DOOR);
  drawPixelText(ctx, 'CHECKOUT', x + w / 2, y + 15, '#ffffff', 1, 'center', '#0f172a');

  // POS Cash Register & Barcode Scanner on Left End (in front of Clerk Kevin)
  const regX = x + 6;
  const regY = y - 4;
  ctx.fillStyle = C_INK;
  ctx.fillRect(regX, regY, 16, 11);
  ctx.fillStyle = C_STEEL_MID;
  ctx.fillRect(regX + 1, regY + 1, 14, 9);
  ctx.fillStyle = C_EMERALD;
  ctx.fillRect(regX + 3, regY + 2, 10, 4);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(regX + 4, regY + 3, 5, 1);
  ctx.fillStyle = C_RED_BALL;
  ctx.fillRect(regX + 12, regY + 7, 2, 2);

  // Service Bell & Mart Bag Display at Center
  ctx.fillStyle = C_GOLD;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 3, 3, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(x + w / 2 - 3, y + 3, 6, 2);

  // Golden Koban Tip Bowl on Right End (in front of Meowth)
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + w - 16, y + 1, 8, 5);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(x + w - 14, y + 2, 4, 2);
}

// ═══════════════════════════════════════════════════════════════
// ANIMATED LAYER — Clerk Kevin, Meowth, Register FX, Tickers & Glow
// ═══════════════════════════════════════════════════════════════

interface CashParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface MartVisualState {
  vipPct: number;
  readyGifts: number;
  dealSoldOut: boolean;
  cartCount: number;
}

let cashParticles: CashParticle[] = [];
let floatingCashText: { text: string; alpha: number; y: number } | null = null;
let registerFlashTimer = 0;
let highlightedMartPropId: string | null = 'services-shelf';
let martVisual: MartVisualState = { vipPct: 0, readyGifts: 0, dealSoldOut: false, cartCount: 0 };
let martShelfFx: { propId: string; label: string; color: string; timer: number } | null = null;

export function syncMartVisualState(patch: Partial<MartVisualState>) {
  martVisual = { ...martVisual, ...patch };
}

export function triggerMartShelfFx(propId: string, label: string, color = '#38bdf8') {
  martShelfFx = { propId, label, color, timer: 56 };
}

export function setHighlightedMartShelf(propId: string | null) {
  highlightedMartPropId = propId;
}

export function triggerCashRegisterAnimation(text = 'CHA-CHING!') {
  registerFlashTimer = 46;
  floatingCashText = {
    text: `[${text}]`,
    alpha: 1,
    y: 4 * TILE_SIZE - 8,
  };

  const regCenterX = 5 * TILE_SIZE + 14;
  const regCenterY = 4 * TILE_SIZE - 2;
  const meowthX = 9 * TILE_SIZE + 8;
  const meowthY = 3 * TILE_SIZE + 4;

  for (let i = 0; i < 22; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.8 + Math.random() * 1.9;
    cashParticles.push({
      x: regCenterX,
      y: regCenterY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.3,
      alpha: 1,
      life: 0,
      maxLife: 0.65 + Math.random() * 0.45,
      size: Math.random() > 0.4 ? 3 : 2,
      color: Math.random() > 0.45 ? C_GOLD : C_GOLD_LIT,
    });
  }

  // Extra Pay Day coin glint bursting from Meowth's Koban charm
  for (let i = 0; i < 8; i++) {
    const angle = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
    const speed = 0.7 + Math.random() * 1.3;
    cashParticles.push({
      x: meowthX,
      y: meowthY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.8,
      alpha: 1,
      life: 0,
      maxLife: 0.55 + Math.random() * 0.35,
      size: 2,
      color: i % 2 === 0 ? C_GOLD_LIT : C_GOLD,
    });
  }
}

export function renderMartAnimations(ctx: CanvasRenderingContext2D, frameTick: number) {
  ctx.save();
  const seqTick = Math.floor(frameTick / 8);

  // ── 1. Clerk Kevin (npc_char_16 — blue-vest Mart Clerk) at (5, 3) ──
  const kx = 5 * TILE_SIZE;
  const ky = 3 * TILE_SIZE;
  const kBob = Math.sin(frameTick * 0.08) * 0.85;
  const kevinStep = registerFlashTimer > 0 ? Math.floor(frameTick / 8) % 4 : 0;
  const drewKevin = drawNpcCharacterOverworld(ctx, 'npc_char_16', 'down', kevinStep, kx, ky + 1, 1, false);
  if (!drewKevin) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.fillRect(kx + 2, ky + 13, 12, 3);
    ctx.fillStyle = C_ROOF_DEEP;
    ctx.fillRect(kx + 4, ky + 9 + kBob, 8, 6);
    ctx.fillStyle = '#fedbb7';
    ctx.fillRect(kx + 4, ky + 3 + kBob, 8, 6);
    ctx.fillStyle = C_ROOF_BODY;
    ctx.fillRect(kx + 3, ky + kBob, 10, 4);
  }

  // ── 1b. Fellow Trainer Customer Shopper Tim (npc_char_7 — Sunny Youngster) at (10, 9) ──
  const sx = 10 * TILE_SIZE;
  const sy = 9 * TILE_SIZE;
  const sBob = Math.sin(frameTick * 0.07 + 1.4) * 0.7;
  const drewTim = drawNpcCharacterOverworld(ctx, 'npc_char_7', 'right', 0, sx, sy, 1, false);
  if (!drewTim) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.fillRect(sx + 3, sy + 13.5, 10, 2.5);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(sx + 3.5, sy + 7.5 + sBob, 9, 4);
    ctx.fillStyle = '#fedbb7';
    ctx.fillRect(sx + 4.5, sy + 3 + sBob, 7, 5);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(sx + 4, sy + 0.8 + sBob, 8, 3);
  }
  // Subtle periodic Poké Ball thought bubble cleanly above Shopper Tim's head
  if (seqTick % 24 < 7) {
    const tbY = sy - 16 + Math.sin(frameTick * 0.14) * 1.1;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.fillRect(sx + 3, tbY, 10, 7);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx + 3.5, tbY + 0.5, 9, 6);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(sx + 6, tbY + 1.5, 4, 2);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(sx + 6, tbY + 3.5, 4, 1);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(sx + 6, tbY + 4.5, 4, 1.5);
  }

  // ── 2. Meowth Sprite at (9, 3) ──
  const mx = 9 * TILE_SIZE;
  const my = 3 * TILE_SIZE;
  const jumpOffset = registerFlashTimer > 0 ? Math.abs(Math.sin(registerFlashTimer * 0.35)) * -2.2 : 0;
  const mBob = Math.sin(frameTick * 0.1) * 1.0 + jumpOffset;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.fillRect(mx + 2, my + 13, 12, 3);
  // Curled brown-tipped tail swaying subtly
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(mx + 13.5, my + 9 + mBob, 3.8, Math.PI * 0.4, Math.PI * 1.75);
  ctx.stroke();
  ctx.fillStyle = C_TEAK_DARK;
  ctx.fillRect(mx + 13, my + 5 + mBob, 2.5, 2);
  // Cream body & paws
  ctx.fillStyle = C_TEAK_DARK;
  ctx.fillRect(mx + 4, my + 13, 3, 2);
  ctx.fillRect(mx + 9, my + 13, 3, 2);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(mx + 4, my + 8 + mBob, 8, 6);
  // Pointed ears
  ctx.fillStyle = C_TEAK_DARK;
  ctx.fillRect(mx + 3, my + 1 + mBob, 3, 4);
  ctx.fillRect(mx + 10, my + 1 + mBob, 3, 4);
  ctx.fillStyle = C_PINK;
  ctx.fillRect(mx + 4, my + 2 + mBob, 1.5, 2);
  ctx.fillRect(mx + 10.5, my + 2 + mBob, 1.5, 2);
  // Head & whiskers
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.roundRect(mx + 3.5, my + 3 + mBob, 9, 6.5, 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(mx + 1.5, my + 5 + mBob, 2, 1);
  ctx.fillRect(mx + 1.5, my + 7 + mBob, 2, 1);
  ctx.fillRect(mx + 12.5, my + 5 + mBob, 2, 1);
  ctx.fillRect(mx + 12.5, my + 7 + mBob, 2, 1);
  // Anime eyes + pink nose
  ctx.fillRect(mx + 5, my + 5 + mBob, 2, 2);
  ctx.fillRect(mx + 9, my + 5 + mBob, 2, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(mx + 5, my + 5 + mBob, 1, 1);
  ctx.fillRect(mx + 9, my + 5 + mBob, 1, 1);
  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(mx + 7, my + 7.2 + mBob, 2, 1);
  // Golden Koban Amulet Coin on forehead
  ctx.fillStyle = '#d97706';
  ctx.fillRect(mx + 6, my + 0.5 + mBob, 4, 4);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(mx + 7, my + 0.5 + mBob, 2, 4);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(mx + 7, my + 1.5 + mBob, 2, 1);
  if (seqTick % 6 === 0 || registerFlashTimer > 0) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(mx + 8, my + 0.5 + mBob, 1, 1);
    ctx.fillRect(mx + 6, my + 2.5 + mBob, 1, 1);
  }

  // ── 3. Behind-Counter Inventory Screen Waveform (x: 6..8, y: 3) ──
  const scrX = 6 * TILE_SIZE + 8;
  const scrY = 3 * TILE_SIZE + 3;
  for (let i = 0; i < 6; i++) {
    const h = 2 + ((seqTick + i * 2) % 6);
    ctx.fillStyle = i % 2 === 0 ? C_SKY_DOOR : C_EMERALD;
    ctx.fillRect(scrX + i * 5, scrY + 7 - h, 3, h);
  }

  // ── 4. Illuminated Key Items Pedestal Spotlight Aura (x: 10..12, y: 12..13) ──
  const pedGlow = 0.16 + Math.sin(frameTick * 0.06) * 0.08;
  const pedCX = 11.5 * TILE_SIZE;
  const pedCY = 12.5 * TILE_SIZE;
  const radGrad = ctx.createRadialGradient(pedCX, pedCY, 4, pedCX, pedCY, 30);
  radGrad.addColorStop(0, `rgba(56, 189, 248, ${pedGlow})`);
  radGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = radGrad;
  ctx.beginPath();
  ctx.arc(pedCX, pedCY, 30, 0, Math.PI * 2);
  ctx.fill();

  // ── 5. Cooler Chilled LED Strip & Optical TM Scanner Sweep ──
  const coolRow = Math.floor(frameTick / 10) % 4;
  ctx.fillStyle = C_SKY_LIT;
  ctx.fillRect(12 * TILE_SIZE + 1, 8 * TILE_SIZE + 10 + coolRow * 5, 1, 3);
  ctx.fillRect(14 * TILE_SIZE - 2, 8 * TILE_SIZE + 10 + ((coolRow + 2) % 4) * 5, 1, 3);

  // Laser scan gleam across Tech TMs optical rack
  const scanX = 11 * TILE_SIZE + 4 + ((frameTick * 0.45) % (3 * TILE_SIZE - 8));
  ctx.fillStyle = 'rgba(192, 132, 252, 0.55)';
  ctx.fillRect(scanX, 4 * TILE_SIZE + 10, 2, 16);

  // ── 6. Right Wall Daily Deal & VIP Status LED Pulse ──
  const dealLedColor = martVisual.dealSoldOut
    ? '#64748b'
    : martVisual.vipPct >= 20
      ? C_GOLD_LIT
      : martVisual.vipPct >= 10
        ? C_SKY_DOOR
        : C_EMERALD;
  if (seqTick % 4 < 2 || martVisual.dealSoldOut) {
    ctx.fillStyle = dealLedColor;
    ctx.fillRect(11 * TILE_SIZE + 6, 15, 2, 2);
  }

  // Gift Pack ready beacon above Clerk Kevin & Cart pill on Checkout desk
  if (martVisual.readyGifts > 0) {
    const giftBob = Math.round(Math.sin(frameTick * 0.14) * 1.4);
    drawPixelText(ctx, 'GIFT!', 5.5 * TILE_SIZE, 2 * TILE_SIZE + 8 + giftBob, C_GOLD_LIT, 1, 'center', '#0f172a');
  }
  if (martVisual.cartCount > 0) {
    drawPixelText(
      ctx,
      `CART:${martVisual.cartCount}`,
      7.5 * TILE_SIZE,
      4 * TILE_SIZE - 5,
      C_SKY_LIT,
      1,
      'center',
      '#0f172a'
    );
  }

  // ── 6b. Active UI Shelf Spotlight Bracket (Synced with Right Poké Mart Panel) ──
  if (highlightedMartPropId) {
    const activeProp = MART_PROPS.find((p) => p.id === highlightedMartPropId);
    if (activeProp) {
      const px = activeProp.x * TILE_SIZE;
      const py = activeProp.y * TILE_SIZE;
      const pw = activeProp.w * TILE_SIZE;
      const ph = activeProp.h * TILE_SIZE;
      const pulse = 0.55 + Math.sin(frameTick * 0.14) * 0.35;

      ctx.save();
      ctx.strokeStyle = `rgba(250, 204, 21, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(px - 1.5, py - 1.5, pw + 3, ph + 3);

      // Crisp corner brackets
      ctx.fillStyle = C_GOLD_LIT;
      const corner = 5;
      ctx.fillRect(px - 2, py - 2, corner, 2);
      ctx.fillRect(px - 2, py - 2, 2, corner);
      ctx.fillRect(px + pw + 2 - corner, py - 2, corner, 2);
      ctx.fillRect(px + pw, py - 2, 2, corner);
      ctx.fillRect(px - 2, py + ph, corner, 2);
      ctx.fillRect(px - 2, py + ph + 2 - corner, 2, corner);
      ctx.fillRect(px + pw + 2 - corner, py + ph, corner, 2);
      ctx.fillRect(px + pw, py + ph + 2 - corner, 2, corner);

      // Gentle bouncing golden pointer arrow above shelf
      const arrowX = Math.floor(px + pw / 2);
      const arrowY = Math.floor(py - 5 + Math.sin(frameTick * 0.18) * 1.8);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(arrowX - 4, arrowY - 3, 8, 2);
      ctx.fillRect(arrowX - 3, arrowY - 1, 6, 2);
      ctx.fillRect(arrowX - 1, arrowY + 1, 2, 2);
      ctx.fillStyle = C_GOLD_LIT;
      ctx.fillRect(arrowX - 3, arrowY - 2, 6, 1.5);
      ctx.fillRect(arrowX - 2, arrowY - 0.5, 4, 1.5);
      ctx.fillRect(arrowX - 0.5, arrowY + 1, 1, 1);
      ctx.restore();
    }
  }

  // ── 7. POS Cash Register LED & Cha-Ching FX (5, 4) ──
  ctx.fillStyle = seqTick % 2 === 0 ? '#34d399' : '#059669';
  ctx.fillRect(5 * TILE_SIZE + 9, 4 * TILE_SIZE - 2, 4, 1);

  if (registerFlashTimer > 0) {
    registerFlashTimer--;
    ctx.fillStyle = registerFlashTimer % 6 < 3 ? C_GOLD_LIT : C_GOLD;
    ctx.fillRect(5 * TILE_SIZE + 6, 4 * TILE_SIZE - 4, 16, 11);
    ctx.fillStyle = C_EMERALD;
    ctx.fillRect(5 * TILE_SIZE + 9, 4 * TILE_SIZE - 2, 10, 4);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
    ctx.beginPath();
    ctx.arc(5 * TILE_SIZE + 14, 4 * TILE_SIZE + 1, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  if (floatingCashText) {
    floatingCashText.y -= 0.35;
    floatingCashText.alpha -= 0.016;
    if (floatingCashText.alpha <= 0) {
      floatingCashText = null;
    } else {
      ctx.save();
      ctx.globalAlpha = Math.max(0, floatingCashText.alpha);
      drawPixelText(ctx, floatingCashText.text, 5.5 * TILE_SIZE, Math.floor(floatingCashText.y), C_GOLD_LIT, 1, 'center', '#0f172a');
      ctx.restore();
    }
  }

  for (let i = cashParticles.length - 1; i >= 0; i--) {
    const p = cashParticles[i];
    p.life += 0.02;
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.06;
    p.alpha = 1 - p.life / p.maxLife;
    if (p.life >= p.maxLife || p.alpha <= 0) {
      cashParticles.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.floor(p.x), Math.floor(p.y), 1, 1);
    ctx.restore();
  }

  if (martShelfFx && martShelfFx.timer > 0) {
    martShelfFx.timer -= 1;
    const fxProp = MART_PROPS.find((p) => p.id === martShelfFx!.propId);
    if (fxProp) {
      const progress = 1 - martShelfFx.timer / 56;
      const fxX = (fxProp.x + fxProp.w / 2) * TILE_SIZE;
      const fxY = (fxProp.y + fxProp.h / 2) * TILE_SIZE;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - progress);
      ctx.strokeStyle = martShelfFx.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(fxX, fxY, 6 + progress * 22, 0, Math.PI * 2);
      ctx.stroke();
      drawPixelText(
        ctx,
        martShelfFx.label,
        fxX,
        fxY - 12 - Math.round(progress * 9),
        martShelfFx.color,
        1,
        'center',
        '#0f172a'
      );
      ctx.restore();
    }
    if (martShelfFx.timer <= 0) martShelfFx = null;
  }

  ctx.restore();
}
