import type { Dir } from './types';
import { TILE_SIZE } from './sprites';
import { drawNpcCharacterOverworld } from './npcCharacterSprites';
import { drawPixelText } from './devScene';

export const CAFE_COLS = 15;
export const CAFE_ROWS = 16;
export const CAFE_SPAWN: { x: number; y: number; dir: Dir } = { x: 7, y: 14, dir: 'up' };

// Architectural Palette — HGSS Poké-Café & Artisanal Roastery (matches exterior renderPokemonCafeKiosk)
const C_INK = '#291407';           // Dark Roasted Espresso Outline & Timber Framing
const C_TIMBER_DEEP = '#3b1f0e';   // Dark Café Backwall & Trim Shadow
const C_CEDAR = '#9a5220';         // Exterior Honey-Cedar Counter & Panelling
const C_CEDAR_DARK = '#783912';    // Cedar Plank Shadow & Grooves
const C_FLOOR_A = '#5c2d16';       // Deep Walnut Hardwood Floor
const C_FLOOR_B = '#6e371b';       // Warm Chestnut Hardwood Plank Alt
const C_BRICK_DARK = '#451a03';    // Exposed Roasted Brick Wainscoting
const C_AWNING_TERRA = '#c2410c';  // Signature Terracotta Awning Stripe
const C_AWNING_LIT = '#ea580c';    // Sunlit Burnt-Orange Awning Highlight
const C_CREAM = '#fffbeb';         // Warm Whipped-Cream Awning Stripe & Parasol
const C_MARBLE = '#f8f5ec';        // Exterior Cream-Marble Service Countertop
const C_MARBLE_EDGE = '#d6cbb8';   // Marble Edge Bevel
const C_RUG_MAIN = '#7f1d1d';      // Cozy Burgundy Bistro Runner
const C_RUG_LIT = '#991b1b';       // Carpet Checker Alternate
const C_CUSHION_PINK = '#f43f5e';  // Velour Counter Stool Highlight
const C_GOLD = '#f59e0b';          // La Marzocco Brass & Filigree Trim
const C_GOLD_LIT = '#fef08a';      // Warm Fairy Light & Foam Gleam
const C_WINDOW_WARM = '#fde68a';   // Sunlit Bistro Bay Window
const C_GLASS = '#bae6fd';         // Illuminated Patisserie & Cloche Glass
const C_BERRY_PINK = '#fb7185';    // Alcremie Strawberry Cream & Tarts
const C_MINT = '#10b981';          // Matcha & Fresh Leaf Garnish
const C_DARK_SLATE = '#1e293b';    // Chalkboard Slate & Coffee Machine Frame

export const CAFE_FRAME_BG = C_INK;

export interface CafePropTarget {
  type: 'event' | 'note' | 'place' | 'url';
  name?: string;
  text?: string;
  id?: string;
  href?: string;
  cta?: string;
}

export interface CafeProp {
  id: string;
  kind: 'prop' | 'npc' | 'exit';
  x: number;
  y: number;
  w: number;
  h: number;
  target: CafePropTarget;
  label: string;
  style: string;
  labelLift?: number;
  hint?: string;
  hideLabel?: boolean;
}

export const CAFE_PROPS: CafeProp[] = [
  {
    id: 'cafe-marquee',
    kind: 'prop',
    x: 5,
    y: 0,
    w: 5,
    h: 2,
    target: { type: 'event', name: 'cafe-marquee' },
    label: 'Café Marquee',
    style: 'cafe-marquee',
    hideLabel: true,
    hint: 'View Pokémon Café Menu & Buffs Board ☕',
  },
  {
    id: 'barista',
    kind: 'npc',
    x: 5,
    y: 3,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'barista' },
    label: 'Barista Rio',
    style: 'barista',
    labelLift: 1.15,
    hint: 'Order Moomoo Latte & Starlight Espresso ☕',
  },
  {
    id: 'alcremie',
    kind: 'npc',
    x: 9,
    y: 3,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'alcremie' },
    label: 'Alcremie',
    style: 'alcremie',
    labelLift: 0.75,
    hint: 'Greet Alcremie & Claim Daily Treat 🍓',
  },
  {
    id: 'vinyl-jukebox',
    kind: 'prop',
    x: 1,
    y: 4,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'vinyl-jukebox' },
    label: 'Vinyl Jukebox',
    style: 'vinyl-jukebox',
    labelLift: 0.35,
    hint: 'Spin Lo-Fi Vinyl & 8-Bit BGM 🎵',
  },
  {
    id: 'pastry-case',
    kind: 'prop',
    x: 11,
    y: 4,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'pastry-case' },
    label: 'Pastry Case',
    style: 'pastry-case',
    labelLift: 0.35,
    hint: 'Order Castelia Cone & Alcremie Parfait 🍦',
  },
  {
    id: 'roast-board',
    kind: 'prop',
    x: 1,
    y: 8,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'roast-board' },
    label: 'Buff Brews',
    style: 'roast-board',
    labelLift: 0.35,
    hint: 'Craft +35% XP & 2× Shiny Luck Brews 🫘',
  },
  {
    id: 'craft-tap',
    kind: 'prop',
    x: 12,
    y: 8,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'craft-tap' },
    label: 'Craft Tap',
    style: 'craft-tap',
    labelLift: 0.35,
    hint: 'Pour Honey Tea & Berry Speed Elixir 🍹',
  },
  {
    id: 'chalkboard-menu',
    kind: 'prop',
    x: 2,
    y: 12,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'chalkboard-menu' },
    label: 'Daily Menu',
    style: 'chalkboard-menu',
    labelLift: 0.35,
    hint: 'Read Pokémon Café Daily Specials 📋',
  },
  {
    id: 'vip-booth',
    kind: 'prop',
    x: 10,
    y: 12,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'vip-booth' },
    label: 'VIP Lounge',
    style: 'vip-booth',
    labelLift: 0.35,
    hint: 'Relax in the VIP Lounge with Partner (Bond & Heal) 🛋️',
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
export const CAFE_COLLISION = new Uint8Array(CAFE_COLS * CAFE_ROWS).fill(0);
const cIdx = (x: number, y: number) => y * CAFE_COLS + x;

function markCafeSolid(x: number, y: number, w: number, h: number) {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const tx = x + dx;
      const ty = y + dy;
      if (tx >= 0 && tx < CAFE_COLS && ty >= 0 && ty < CAFE_ROWS) {
        CAFE_COLLISION[cIdx(tx, ty)] = 1;
      }
    }
  }
}

// Perimeter cutaway timber walls
for (let x = 0; x < CAFE_COLS; x++) {
  CAFE_COLLISION[cIdx(x, 0)] = 1;
  CAFE_COLLISION[cIdx(x, 1)] = 1;
  CAFE_COLLISION[cIdx(x, CAFE_ROWS - 1)] = 1;
}
for (let y = 0; y < CAFE_ROWS; y++) {
  CAFE_COLLISION[cIdx(0, y)] = 1;
  CAFE_COLLISION[cIdx(CAFE_COLS - 1, y)] = 1;
}

// Clear south doorway at (7, 15)
CAFE_COLLISION[cIdx(7, CAFE_ROWS - 1)] = 0;

// Solid Stations & Corner Planters
markCafeSolid(1, 2, 1, 1);   // NW terracotta café plant
markCafeSolid(13, 2, 1, 1);  // NE terracotta café plant
markCafeSolid(5, 3, 5, 1);   // Behind-bar staff bay (Barista Rio + Backbar + Alcremie)
markCafeSolid(5, 4, 5, 2);   // Cream-Marble & Honey-Cedar Espresso Counter
markCafeSolid(1, 4, 3, 2);   // Lo-Fi Vinyl Jukebox & Crates Deck
markCafeSolid(11, 4, 3, 2);  // Castelia Cone & Patisserie Cloche Case
markCafeSolid(1, 8, 3, 2);   // Copper Drum Roaster & V60 Brew Lab
markCafeSolid(12, 8, 2, 2);  // Double Nitro Cold Brew & Craft Tap Tower
markCafeSolid(1, 13, 1, 1);  // SW potted café fern
markCafeSolid(2, 12, 2, 2);  // A-Frame Chalkboard & Mocha-Cream Bistro Table
markCafeSolid(10, 12, 3, 2); // Tufted Burgundy VIP Coffee Chat Booth
markCafeSolid(13, 13, 1, 1); // SE potted café palm

function drawCafePlanter(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(x + 3, y + 13, 10, 3);
  ctx.fillStyle = C_INK;
  ctx.fillRect(x + 4, y + 7, 8, 8);
  ctx.fillStyle = C_AWNING_TERRA;
  ctx.fillRect(x + 5, y + 8, 6, 6);
  ctx.fillStyle = C_CEDAR;
  ctx.fillRect(x + 4, y + 7, 8, 2);
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.arc(x + 8, y + 3, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(x + 7, y + 1, 4.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawScallopedMochaAwning(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, step = 8) {
  for (let sx = 0; sx < width; sx += step) {
    const isCream = Math.floor(sx / step) % 2 === 1;
    ctx.fillStyle = isCream ? C_CREAM : C_AWNING_TERRA;
    ctx.fillRect(x + sx, y, Math.min(step, width - sx), 4);
    ctx.fillStyle = isCream ? C_WINDOW_WARM : C_AWNING_LIT;
    ctx.fillRect(x + sx, y, Math.min(step, width - sx), 1.5);
    // Scalloped fringe lip
    ctx.fillStyle = isCream ? C_CREAM : C_AWNING_TERRA;
    ctx.fillRect(x + sx + 1, y + 4, Math.max(1, Math.min(step - 2, width - sx - 1)), 1.5);
  }
}

/**
 * Procedural static background renderer for Poké-Café & Developer Roastery Bar (15×16)
 */
export function createCafeBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = CAFE_COLS * TILE_SIZE;
  canvas.height = CAFE_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d')!;
  const W = canvas.width;
  const H = canvas.height;
  const midX = Math.floor(W / 2);

  // ── 1. Warm Honey-Walnut Plank Floor & Burgundy Bistro Runner ──
  for (let y = 2; y < CAFE_ROWS - 1; y++) {
    for (let x = 1; x < CAFE_COLS - 1; x++) {
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const isAlt = (x + y) % 2 === 0;
      const inRunner = x >= 6 && x <= 8 && y >= 6;

      if (inRunner) {
        ctx.fillStyle = isAlt ? C_RUG_MAIN : C_RUG_LIT;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        if (x === 6) {
          ctx.fillStyle = C_GOLD;
          ctx.fillRect(px, py, 2, TILE_SIZE);
          ctx.fillStyle = C_GOLD_LIT;
          ctx.fillRect(px + 2, py, 1, TILE_SIZE);
        }
        if (x === 8) {
          ctx.fillStyle = C_GOLD;
          ctx.fillRect(px + 14, py, 2, TILE_SIZE);
          ctx.fillStyle = C_GOLD_LIT;
          ctx.fillRect(px + 13, py, 1, TILE_SIZE);
        }
      } else {
        ctx.fillStyle = isAlt ? C_FLOOR_A : C_FLOOR_B;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(px, py + 7, TILE_SIZE, 1);
        ctx.fillRect(px, py + 15, TILE_SIZE, 1);
        ctx.fillStyle = 'rgba(255, 224, 178, 0.06)';
        ctx.fillRect(px, py, TILE_SIZE, 1);
      }
    }
  }

  // Sunbeams streaming diagonally from the two sunlit north café windows
  ctx.fillStyle = 'rgba(253, 224, 71, 0.065)';
  ctx.fillRect(1 * TILE_SIZE + 4, 2 * TILE_SIZE, 3 * TILE_SIZE - 8, 2 * TILE_SIZE);
  ctx.fillRect(11 * TILE_SIZE + 4, 2 * TILE_SIZE, 3 * TILE_SIZE - 8, 2 * TILE_SIZE);

  // Warm ambient glow halo behind Espresso Counter
  const barGlow = ctx.createRadialGradient(midX, 4 * TILE_SIZE, 8, midX, 4 * TILE_SIZE, 64);
  barGlow.addColorStop(0, 'rgba(245, 158, 11, 0.14)');
  barGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = barGlow;
  ctx.fillRect(4 * TILE_SIZE, 2 * TILE_SIZE, 7 * TILE_SIZE, 4 * TILE_SIZE);

  // ── 2. Central Bistro Café Woven Rug & Coffee-Bean Emblem (y: 7..10, walkable) ──
  const rugX = 5 * TILE_SIZE + 2;
  const rugY = 7 * TILE_SIZE + 4;
  const rugW = 5 * TILE_SIZE - 4;
  const rugH = 4 * TILE_SIZE - 8;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.beginPath();
  ctx.roundRect(rugX + 1, rugY + 2, rugW, rugH, 8);
  ctx.fill();
  ctx.fillStyle = C_RUG_MAIN;
  ctx.beginPath();
  ctx.roundRect(rugX, rugY, rugW, rugH, 8);
  ctx.fill();
  ctx.strokeStyle = C_GOLD;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(rugX + 3, rugY + 3, rugW - 6, rugH - 6);
  ctx.fillStyle = C_BRICK_DARK;
  ctx.fillRect(rugX + 5, rugY + 5, rugW - 10, rugH - 10);
  // Decorative Cream & Gold Coffee Cup Crest inlaid in rug
  const rugCX = 7.5 * TILE_SIZE;
  const rugCY = 9 * TILE_SIZE;
  ctx.fillStyle = C_CREAM;
  ctx.beginPath();
  ctx.arc(rugCX, rugCY, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C_GOLD;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = C_CEDAR_DARK;
  ctx.fillRect(rugCX - 5, rugCY - 3, 10, 6);
  ctx.fillRect(rugCX + 5, rugCY - 2, 2, 3);
  ctx.fillStyle = C_CEDAR;
  ctx.fillRect(rugCX - 6, rugCY + 3, 12, 2);

  // ── 3. Exterior-Matched North Wall: Brick, Cedar Trim & Scalloped Mocha-Cream Awning ──
  ctx.fillStyle = C_INK;
  ctx.fillRect(0, 0, W, 2 * TILE_SIZE);
  ctx.fillStyle = C_TIMBER_DEEP;
  ctx.fillRect(TILE_SIZE, 2, W - 2 * TILE_SIZE, 2 * TILE_SIZE - 6);

  // Exposed warm roasted brickwork texture
  ctx.fillStyle = C_BRICK_DARK;
  for (let wy = 7; wy < 2 * TILE_SIZE - 7; wy += 5) {
    const off = Math.floor(wy / 5) % 2 === 0 ? 0 : 6;
    for (let wx = TILE_SIZE + off; wx < W - TILE_SIZE - 8; wx += 11) {
      ctx.fillRect(wx, wy, 9, 3);
    }
  }

  // Signature Exterior Mocha-Orange & Cream Scalloped Awning Crown along top
  drawScallopedMochaAwning(ctx, TILE_SIZE, 1, W - 2 * TILE_SIZE, 8);

  // Cedar & Cream-Marble Baseboard Trim
  ctx.fillStyle = C_CEDAR;
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE - 5, W - 2 * TILE_SIZE, 3);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE - 5, W - 2 * TILE_SIZE, 1);
  ctx.fillStyle = C_INK;
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE - 2, W - 2 * TILE_SIZE, 2);

  // Warm-Lit Paneled Bay Windows on North Wall (Left x: 1..3 & Right x: 11..13)
  for (const wx of [1 * TILE_SIZE + 3, 11 * TILE_SIZE + 3]) {
    const ww = 3 * TILE_SIZE - 6;
    ctx.fillStyle = C_INK;
    ctx.fillRect(wx - 1, 7, ww + 2, 18);
    ctx.fillStyle = C_CEDAR;
    ctx.fillRect(wx, 8, ww, 16);
    ctx.fillStyle = C_WINDOW_WARM;
    ctx.fillRect(wx + 2, 10, ww - 4, 12);
    // Mullion crossbars & cafe curtain valance
    ctx.fillStyle = C_CEDAR_DARK;
    ctx.fillRect(wx + ww / 2 - 1, 10, 2, 12);
    ctx.fillRect(wx + 2, 15, ww - 4, 1.5);
    ctx.fillStyle = C_AWNING_TERRA;
    ctx.fillRect(wx + 2, 10, ww - 4, 2.5);
  }

  // Center Exterior-Matched Coffee-Cup Poké-Café Crest & Marquee (x: 5..9, y: 0..1)
  const signW = 5 * TILE_SIZE - 4;
  const signH = 21;
  const signX = 5 * TILE_SIZE + 2;
  const signY = 3;
  ctx.fillStyle = C_INK;
  ctx.fillRect(signX - 1, signY - 1, signW + 2, signH + 2);
  ctx.fillStyle = C_TIMBER_DEEP;
  ctx.fillRect(signX, signY, signW, signH);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(signX + 1, signY + 1, signW - 2, 1.5);
  ctx.fillRect(signX + 1, signY + signH - 2.5, signW - 2, 1.5);
  // Circular Coffee-Cup Sign Crest matching exterior rooftop crest
  ctx.fillStyle = C_INK;
  ctx.beginPath();
  ctx.arc(signX + 12, signY + 10.5, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_CREAM;
  ctx.beginPath();
  ctx.arc(signX + 12, signY + 10.5, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_CEDAR_DARK;
  ctx.fillRect(signX + 9, signY + 9, 6, 3.5);
  ctx.fillStyle = C_CEDAR;
  ctx.fillRect(signX + 8, signY + 12.5, 8, 1);

  drawPixelText(ctx, 'POKE-CAFE', signX + 22, signY + 6, C_CREAM, 1, 'left', '#140802');
  drawPixelText(ctx, 'ROASTERY', signX + 22, signY + 13, C_GOLD_LIT, 1, 'left', '#140802');

  // ── 4. Side & South Cutaway Perimeter Framing + Bistro Doors ──
  ctx.fillStyle = C_INK;
  ctx.fillRect(0, 0, TILE_SIZE, H);
  ctx.fillRect(W - TILE_SIZE, 0, TILE_SIZE, H);
  ctx.fillStyle = C_TIMBER_DEEP;
  ctx.fillRect(2, 2, TILE_SIZE - 4, H - 4);
  ctx.fillRect(W - TILE_SIZE + 2, 2, TILE_SIZE - 4, H - 4);
  ctx.fillStyle = C_CEDAR;
  ctx.fillRect(TILE_SIZE - 3, 6, 2, H - 22);
  ctx.fillRect(W - TILE_SIZE + 1, 6, 2, H - 22);

  // Warm Brass Café Wall Sconces
  for (const sx of [4, W - TILE_SIZE + 4]) {
    for (const sy of [6 * TILE_SIZE + 4, 11 * TILE_SIZE + 4]) {
      ctx.fillStyle = C_CEDAR_DARK;
      ctx.fillRect(sx, sy, 8, 3);
      ctx.fillStyle = C_GOLD;
      ctx.fillRect(sx + 2, sy - 3, 4, 4);
      ctx.fillStyle = C_GOLD_LIT;
      ctx.fillRect(sx + 3, sy - 2, 2, 2);
    }
  }

  // South Cutaway Wall (y = 15) + French Glass Terrace Door at cols 6..8 (exit 7, 15)
  ctx.fillStyle = C_INK;
  ctx.fillRect(0, (CAFE_ROWS - 1) * TILE_SIZE, W, TILE_SIZE);
  ctx.fillStyle = C_TIMBER_DEEP;
  ctx.fillRect(2, (CAFE_ROWS - 1) * TILE_SIZE + 2, W - 4, TILE_SIZE - 4);
  ctx.fillStyle = C_CEDAR;
  ctx.fillRect(16, (CAFE_ROWS - 1) * TILE_SIZE, 5 * TILE_SIZE, 2);
  ctx.fillRect(9 * TILE_SIZE, (CAFE_ROWS - 1) * TILE_SIZE, 5 * TILE_SIZE, 2);

  const doorX = 6 * TILE_SIZE + 2;
  const doorW = 3 * TILE_SIZE - 4;
  const doorY = (CAFE_ROWS - 1) * TILE_SIZE;
  ctx.fillStyle = C_INK;
  ctx.fillRect(doorX - 1, doorY, doorW + 2, TILE_SIZE);
  ctx.fillStyle = C_AWNING_TERRA;
  ctx.fillRect(doorX, doorY, doorW, 3);
  ctx.fillStyle = C_WINDOW_WARM;
  ctx.fillRect(doorX + 2, doorY + 4, 17, TILE_SIZE - 6);
  ctx.fillRect(doorX + doorW - 19, doorY + 4, 17, TILE_SIZE - 6);
  ctx.fillStyle = C_CEDAR_DARK;
  ctx.fillRect(7 * TILE_SIZE - 6, doorY + 4, 28, 9);
  drawPixelText(ctx, 'EXIT', 7 * TILE_SIZE + 8, doorY + 6, C_CREAM, 1, 'center');

  // ── 5. Behind-Bar Espresso Shelf & Artisan Jar Display (x: 6..8, y: 3) ──
  const bayX = 6 * TILE_SIZE + 2;
  const bayY = 3 * TILE_SIZE - 1;
  ctx.fillStyle = C_BRICK_DARK;
  ctx.fillRect(bayX, bayY, 3 * TILE_SIZE - 4, TILE_SIZE + 1);
  ctx.fillStyle = C_CEDAR;
  ctx.fillRect(bayX + 2, bayY + 2, 3 * TILE_SIZE - 8, 9);
  ctx.fillStyle = C_CREAM;
  ctx.fillRect(bayX + 4, bayY + 4, 5, 5);
  ctx.fillStyle = C_BERRY_PINK;
  ctx.fillRect(bayX + 12, bayY + 4, 5, 5);
  ctx.fillStyle = C_MINT;
  ctx.fillRect(bayX + 20, bayY + 4, 5, 5);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(bayX + 28, bayY + 4, 5, 5);

  // ── 6. Honey-Cedar & Cream-Marble Espresso Counter (x: 5..9, y: 4..5) ──
  drawEspressoBarCounter(ctx, 5 * TILE_SIZE, 4 * TILE_SIZE, 5 * TILE_SIZE, 2 * TILE_SIZE);

  // ── 7. NW Lo-Fi Vinyl Jukebox & Record Crates (x: 1..3, y: 4..5) ──
  drawVinylJukeboxArea(ctx, 1 * TILE_SIZE, 4 * TILE_SIZE, 3 * TILE_SIZE, 2 * TILE_SIZE);

  // ── 8. NE Castelia Cone & Patisserie Cloche Showcase (x: 11..13, y: 4..5) ──
  drawPastryShowcase(ctx, 11 * TILE_SIZE, 4 * TILE_SIZE, 3 * TILE_SIZE, 2 * TILE_SIZE);

  // ── 9. MW Copper Drum Roaster & V60 Brew Lab (x: 1..3, y: 8..9) ──
  drawRoasteryLabStation(ctx, 1 * TILE_SIZE, 8 * TILE_SIZE, 3 * TILE_SIZE, 2 * TILE_SIZE);

  // ── 10. ME Nitro Cold Brew & Craft Mocktail Tap Bar (x: 12..13, y: 8..9) ──
  drawNitroTapStation(ctx, 12 * TILE_SIZE, 8 * TILE_SIZE, 2 * TILE_SIZE, 2 * TILE_SIZE);

  // ── 11. SW A-Frame Chalkboard & Mocha-Cream Bistro Table (x: 2..3, y: 12..13) ──
  drawChalkboardBistro(ctx, 2 * TILE_SIZE, 12 * TILE_SIZE, 2 * TILE_SIZE, 2 * TILE_SIZE);

  // ── 12. SE Tufted Burgundy VIP Coffee Chat Booth (x: 10..12, y: 12..13) ──
  drawVipCoffeeBooth(ctx, 10 * TILE_SIZE, 12 * TILE_SIZE, 3 * TILE_SIZE, 2 * TILE_SIZE);

  // ── 13. Non-Overlapping Corner Terracotta Planters ──
  drawCafePlanter(ctx, 1 * TILE_SIZE, 2 * TILE_SIZE);
  drawCafePlanter(ctx, 13 * TILE_SIZE, 2 * TILE_SIZE);
  drawCafePlanter(ctx, 1 * TILE_SIZE, 13 * TILE_SIZE);
  drawCafePlanter(ctx, 13 * TILE_SIZE, 13 * TILE_SIZE);

  return canvas;
}

function drawVinylJukeboxArea(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(x + 2, y + h - 2, w, 4);

  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C_CEDAR_DARK;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);

  // Classic Wurlitzer Neon Jukebox on left
  ctx.fillStyle = C_AWNING_TERRA;
  ctx.fillRect(x + 3, y + 3, 18, 22);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 4, y + 4, 16, 3);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(x + 6, y + 7, 12, 8);
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(x + 12, y + 11, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_CUSHION_PINK;
  ctx.fillRect(x + 11, y + 10, 2, 2);

  // Warm speaker grille
  ctx.fillStyle = C_TIMBER_DEEP;
  ctx.fillRect(x + 6, y + 17, 12, 6);
  ctx.fillStyle = C_GOLD;
  for (let sy = y + 18; sy < y + 22; sy += 2) {
    ctx.fillRect(x + 7, sy, 10, 1);
  }

  // Vinyl Record Crates on right
  ctx.fillStyle = C_CEDAR;
  ctx.fillRect(x + 25, y + 9, 19, 15);
  const sleeves = ['#38bdf8', '#f43f5e', '#10b981', '#eab308'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = sleeves[i];
    ctx.fillRect(x + 27 + i * 4, y + 6, 3, 6);
  }

  ctx.fillStyle = '#1e1008';
  ctx.fillRect(x + 1, y + 24, w - 2, 7);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 1, y + 23, w - 2, 1);
  drawPixelText(ctx, 'LO-FI VINYL', x + w / 2, y + 25, C_CREAM, 1, 'center', '#0f0703');
}

function drawPastryShowcase(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(x + 2, y + h - 2, w, 4);

  // Cream-Marble & Cedar Base
  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y + 10, w, h - 10);
  ctx.fillStyle = C_CEDAR;
  ctx.fillRect(x + 1, y + 11, w - 2, h - 12);
  ctx.fillStyle = C_MARBLE;
  ctx.fillRect(x + 1, y + 11, w - 2, 4);

  // Illuminated Glass Cloche Display
  ctx.fillStyle = 'rgba(186, 230, 253, 0.36)';
  ctx.fillRect(x + 2, y + 1, w - 4, 13);
  ctx.strokeStyle = C_GLASS;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 2.5, y + 1.5, w - 5, 12);

  // Castelia Cones & Strawberry Tarts (echoing exterior cloche display)
  const coneX = [x + 7, x + 17, x + 27, x + 37];
  const scoops = [C_GOLD_LIT, C_BERRY_PINK, '#34d399', '#60a5fa'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#d97706';
    ctx.fillRect(coneX[i], y + 9, 4, 4);
    ctx.fillStyle = scoops[i];
    ctx.fillRect(coneX[i] - 1, y + 5, 6, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(coneX[i] + 1, y + 4, 2, 2);
  }

  ctx.fillStyle = '#1e1008';
  ctx.fillRect(x + 1, y + 24, w - 2, 7);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 1, y + 23, w - 2, 1);
  drawPixelText(ctx, 'CASTELIA', x + w / 2, y + 25, C_CREAM, 1, 'center', '#0f0703');
}

function drawRoasteryLabStation(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(x + 2, y + h - 2, w, 4);

  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C_CEDAR_DARK;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = C_MARBLE_EDGE;
  ctx.fillRect(x + 2, y + 2, w - 4, 3);

  // Copper Coffee Roaster Drum
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 4, y + 5, 15, 17);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 6, y + 7, 11, 8);
  ctx.fillStyle = C_DARK_SLATE;
  ctx.fillRect(x + 8, y + 9, 7, 4);

  // Twin V60 Pour-Over Glass Carafes
  for (let i = 0; i < 2; i++) {
    const vx = x + 24 + i * 10;
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(vx, y + 11, 7, 9);
    ctx.fillStyle = C_TIMBER_DEEP;
    ctx.fillRect(vx + 1, y + 14, 5, 5);
    ctx.fillStyle = C_CREAM;
    ctx.fillRect(vx + 1, y + 7, 5, 4);
  }

  ctx.fillStyle = '#1e1008';
  ctx.fillRect(x + 1, y + 24, w - 2, 7);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 1, y + 23, w - 2, 1);
  drawPixelText(ctx, 'ROAST LAB', x + w / 2, y + 25, C_GOLD_LIT, 1, 'center', '#0f0703');
}

function drawNitroTapStation(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(x + 2, y + h - 2, w, 4);

  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C_CEDAR_DARK;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = C_MARBLE;
  ctx.fillRect(x + 2, y + 13, w - 4, 5);

  // Stainless & Brass Draft Tap Tower (4 Taps)
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x + 4, y + 3, w - 8, 10);
  const taps = [C_GOLD, '#38bdf8', '#ec4899', C_MINT];
  for (let i = 0; i < 4; i++) {
    const tx = x + 5 + i * 6;
    ctx.fillStyle = C_DARK_SLATE;
    ctx.fillRect(tx + 1, y + 7, 2, 4);
    ctx.fillStyle = taps[i];
    ctx.fillRect(tx, y + 4, 4, 4);
  }

  ctx.fillStyle = '#1e1008';
  ctx.fillRect(x + 1, y + 24, w - 2, 7);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 1, y + 23, w - 2, 1);
  drawPixelText(ctx, 'NITRO', x + w / 2, y + 25, C_GOLD_LIT, 1, 'center', '#0f0703');
}

function drawChalkboardBistro(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(x + 2, y + h - 2, w, 4);

  // Sidewalk A-Frame Chalkboard Sign (left tile, matching exterior renderPokemonCafeKiosk)
  ctx.fillStyle = C_INK;
  ctx.fillRect(x + 1, y + 3, 13, 24);
  ctx.fillStyle = C_CEDAR;
  ctx.fillRect(x + 2, y + 4, 11, 22);
  ctx.fillStyle = C_DARK_SLATE;
  ctx.fillRect(x + 3, y + 5, 9, 17);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(x + 4, y + 7, 7, 1.5);
  ctx.fillStyle = C_CREAM;
  ctx.fillRect(x + 4, y + 11, 6, 1);
  ctx.fillRect(x + 4, y + 14, 7, 1);
  ctx.fillStyle = C_BERRY_PINK;
  ctx.fillRect(x + 4, y + 17, 5, 1);

  // Mocha-Cream Bistro Table + Espresso Mug (right tile)
  const tbCX = x + 23;
  const tbCY = y + 16;
  ctx.fillStyle = C_CEDAR_DARK;
  ctx.fillRect(tbCX - 2, tbCY + 4, 4, 6);
  ctx.fillStyle = C_INK;
  ctx.beginPath();
  ctx.arc(tbCX, tbCY, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_CREAM;
  ctx.beginPath();
  ctx.arc(tbCX, tbCY, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C_MARBLE_EDGE;
  ctx.lineWidth = 1;
  ctx.stroke();
  // Cute Espresso Cup on Table
  ctx.fillStyle = C_AWNING_TERRA;
  ctx.fillRect(tbCX - 2, tbCY - 2, 4, 3);
  ctx.fillStyle = C_TIMBER_DEEP;
  ctx.fillRect(tbCX - 1, tbCY - 1, 2, 1.5);
}

function drawVipCoffeeBooth(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(x + 2, y + h - 2, w, 4);

  // Tufted Burgundy Leather Side Benches
  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y + 1, w, h - 2);
  ctx.fillStyle = C_RUG_MAIN;
  ctx.fillRect(x + 1, y + 2, 10, h - 4);
  ctx.fillRect(x + w - 11, y + 2, 10, h - 4);
  ctx.fillStyle = C_RUG_LIT;
  ctx.fillRect(x + 3, y + 4, 6, h - 8);
  ctx.fillRect(x + w - 9, y + 4, 6, h - 8);

  // Center Walnut & Cream-Trim Table
  ctx.fillStyle = C_CEDAR_DARK;
  ctx.fillRect(x + 11, y + 3, w - 22, h - 6);
  ctx.fillStyle = C_CEDAR;
  ctx.fillRect(x + 12, y + 4, w - 24, h - 8);

  // Laptop + Dual Espresso Mugs
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + 15, y + 6, 12, 6);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 16, y + 7, 10, 4);

  ctx.fillStyle = C_CREAM;
  ctx.fillRect(x + 16, y + 15, 4, 4);
  ctx.fillRect(x + 26, y + 14, 4, 4);
  ctx.fillStyle = C_TIMBER_DEEP;
  ctx.fillRect(x + 17, y + 16, 2, 2);
  ctx.fillRect(x + 27, y + 15, 2, 2);

  ctx.fillStyle = '#1e1008';
  ctx.fillRect(x + 4, y + 24, w - 8, 7);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 4, y + 23, w - 8, 1);
  drawPixelText(ctx, 'VIP BOOTH', x + w / 2, y + 25, C_GOLD_LIT, 1, 'center', '#0f0703');
}

function drawEspressoBarCounter(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.fillRect(x + 2, y + h - 2, w, 4);

  // Exterior-Matched Honey-Cedar Base + Cream-Marble Service Countertop
  ctx.fillStyle = C_INK;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C_CEDAR;
  ctx.fillRect(x + 1, y + 6, w - 2, h - 7);
  ctx.fillStyle = C_CEDAR_DARK;
  ctx.fillRect(x + 1, y + h - 4, w - 2, 3);
  // Cream-Marble Countertop
  ctx.fillStyle = C_MARBLE;
  ctx.fillRect(x + 1, y + 1, w - 2, 5);
  ctx.fillStyle = C_MARBLE_EDGE;
  ctx.fillRect(x + 1, y + 5, w - 2, 1.5);

  // Front Striped Bistro Panel
  ctx.fillStyle = C_RUG_MAIN;
  ctx.fillRect(x + 3, y + 9, w - 6, 12);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 3, y + 9, w - 6, 1.5);
  drawPixelText(ctx, 'ESPRESSO', x + w / 2, y + 13, C_CREAM, 1, 'center', '#3b0712');

  // 3 Red-Cushioned Barista Counter Stools tucked nicely against south apron
  for (const stX of [x + 14, x + w / 2, x + w - 14]) {
    ctx.fillStyle = C_INK;
    ctx.beginPath();
    ctx.arc(stX, y + h - 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C_RUG_LIT;
    ctx.beginPath();
    ctx.arc(stX, y + h - 2.5, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C_CUSHION_PINK;
    ctx.fillRect(stX - 2, y + h - 4, 4, 1.5);
  }

  // La Marzocco Brass & Chrome Espresso Machine on Left (x + 5, y - 4)
  const emX = x + 5;
  const emY = y - 4;
  ctx.fillStyle = C_INK;
  ctx.fillRect(emX, emY, 18, 10);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(emX + 1, emY + 1, 16, 8);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(emX + 2, emY - 1, 14, 2);
  ctx.fillStyle = C_DARK_SLATE;
  ctx.fillRect(emX + 4, emY + 5, 3, 3);
  ctx.fillRect(emX + 11, emY + 5, 3, 3);

  // Alcremie Sweet Dessert Dome & Syrup Bottles on Right
  ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
  ctx.beginPath();
  ctx.arc(x + w - 12, y + 2, 5, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = C_BERRY_PINK;
  ctx.fillRect(x + w - 14, y + 1, 4, 2);
  ctx.fillStyle = C_CREAM;
  ctx.fillRect(x + w - 15, y + 3, 6, 1.5);
}

// ═══════════════════════════════════════════════════════════════
// ANIMATED LAYER — Barista Rio, Alcremie, Steam, Vinyl, Spotlight & FX
// ═══════════════════════════════════════════════════════════════

export type CafeEffectStation = 'espresso' | 'alcremie' | 'vinyl' | 'roast' | 'lounge';

interface BrewParticle {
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

interface CafeVisualState {
  activeBuffCount: number;
  bgmPlaying: boolean;
  voucherReady: boolean;
}

let brewParticles: BrewParticle[] = [];
let floatingBrewText: { text: string; alpha: number; x: number; y: number; color: string } | null = null;
let brewRing: { x: number; y: number; r: number; maxR: number; color: string; alpha: number } | null = null;
let machineGlowTimer = 0;
let alcremieJoyTimer = 0;
let highlightedCafePropId: string | null = null;
let cafeVisualState: CafeVisualState = {
  activeBuffCount: 0,
  bgmPlaying: false,
  voucherReady: false,
};

export function setHighlightedCafeStation(propId: string | null) {
  highlightedCafePropId = propId;
}

export function syncCafeVisualState(patch: Partial<CafeVisualState>) {
  cafeVisualState = {
    ...cafeVisualState,
    ...patch,
  };
}

export function triggerCafeBrewAnimation(text = 'FRESH BREW!', station: CafeEffectStation = 'espresso') {
  machineGlowTimer = 44;
  if (station === 'alcremie' || station === 'lounge') {
    alcremieJoyTimer = 54;
  }

  let cx = 5.5 * TILE_SIZE + 4;
  let cy = 4 * TILE_SIZE - 2;
  let colors = [C_GOLD_LIT, C_GOLD, C_BERRY_PINK, '#ffffff', '#34d399'];
  let ringColor = C_GOLD_LIT;
  let textColor = C_GOLD_LIT;

  if (station === 'alcremie') {
    cx = 9.5 * TILE_SIZE;
    cy = 3.5 * TILE_SIZE;
    colors = ['#fb7185', '#f43f5e', '#fff1f2', C_GOLD_LIT, '#fda4af'];
    ringColor = '#fb7185';
    textColor = '#fecdd3';
  } else if (station === 'vinyl') {
    cx = 2.5 * TILE_SIZE;
    cy = 4.8 * TILE_SIZE;
    colors = ['#38bdf8', C_GOLD_LIT, '#a78bfa', '#f472b6', '#ffffff'];
    ringColor = '#38bdf8';
    textColor = '#bae6fd';
  } else if (station === 'roast') {
    cx = 2.5 * TILE_SIZE;
    cy = 8.8 * TILE_SIZE;
    colors = [C_GOLD, C_AWNING_LIT, '#34d399', C_GOLD_LIT, '#ffffff'];
    ringColor = '#f59e0b';
    textColor = C_GOLD_LIT;
  } else if (station === 'lounge') {
    cx = 11.5 * TILE_SIZE;
    cy = 12.6 * TILE_SIZE;
    colors = ['#f43f5e', '#fb7185', C_GOLD_LIT, '#fde68a', '#ffffff'];
    ringColor = '#f43f5e';
    textColor = '#fecdd3';
  }

  floatingBrewText = {
    text: `[${text}]`,
    alpha: 1,
    x: cx,
    y: cy - 6,
    color: textColor,
  };

  brewRing = {
    x: cx,
    y: cy,
    r: 4,
    maxR: 28,
    color: ringColor,
    alpha: 0.9,
  };

  for (let i = 0; i < 24; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.55 + Math.random() * 1.55;
    brewParticles.push({
      x: cx + (Math.random() - 0.5) * 14,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: -0.85 - Math.random() * 1.35,
      alpha: 1,
      life: 0,
      maxLife: 0.68 + Math.random() * 0.42,
      size: Math.random() > 0.4 ? 3 : 2,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  }
}

export function renderCafeAnimations(ctx: CanvasRenderingContext2D, tick: number) {
  ctx.save();

  // ── 1. Warm Twinkling Fairy String Lights along North Cedar Trim ──
  for (let i = 0; i < 12; i++) {
    const lx = 1.5 * TILE_SIZE + i * 17;
    const ly = 2 * TILE_SIZE - 4 + Math.sin(i * 0.9) * 1.5;
    const pulse = 0.52 + Math.sin(tick / (cafeVisualState.voucherReady ? 7 : 12) + i) * 0.4;
    if (cafeVisualState.voucherReady && i % 2 === 0) {
      ctx.fillStyle = `rgba(251, 113, 133, ${pulse})`;
    } else {
      ctx.fillStyle = `rgba(254, 240, 138, ${pulse})`;
    }
    ctx.fillRect(lx, ly, 2, 2);
  }

  // ── 1b. Active Station Spotlight Bracket (synced with 4-Tab DS UI) ──
  if (highlightedCafePropId) {
    const sp = CAFE_PROPS.find((p) => p.id === highlightedCafePropId);
    if (sp) {
      const isMainBar = sp.id === 'barista' || sp.id === 'cafe-marquee';
      const sx = (isMainBar ? 5 : sp.x) * TILE_SIZE - 2;
      const sy = (isMainBar ? 3 : sp.y) * TILE_SIZE - 2;
      const sw = (isMainBar ? 5 : sp.w) * TILE_SIZE + 4;
      const sh = (isMainBar ? 3 : sp.h) * TILE_SIZE + 4;
      const pulse = 0.55 + Math.sin(tick * 0.14) * 0.35;

      ctx.strokeStyle = `rgba(251, 191, 36, ${pulse})`;
      ctx.lineWidth = 1.5;
      const cLen = 5;
      // 4 crisp corner brackets
      ctx.beginPath();
      ctx.moveTo(sx, sy + cLen); ctx.lineTo(sx, sy); ctx.lineTo(sx + cLen, sy);
      ctx.moveTo(sx + sw - cLen, sy); ctx.lineTo(sx + sw, sy); ctx.lineTo(sx + sw, sy + cLen);
      ctx.moveTo(sx, sy + sh - cLen); ctx.lineTo(sx, sy + sh); ctx.lineTo(sx + cLen, sy + sh);
      ctx.moveTo(sx + sw - cLen, sy + sh); ctx.lineTo(sx + sw, sy + sh); ctx.lineTo(sx + sw, sy + sh - cLen);
      ctx.stroke();

      // Bouncing golden caret indicator above highlighted station
      const bounce = Math.sin(tick * 0.18) * 2;
      const ax = Math.floor(sx + sw / 2);
      const ay = Math.floor(sy - 5 + bounce);
      ctx.fillStyle = C_INK;
      ctx.fillRect(ax - 3, ay - 1, 6, 4);
      ctx.fillStyle = C_GOLD_LIT;
      ctx.fillRect(ax - 2, ay, 4, 2);
      ctx.fillRect(ax - 1, ay + 2, 2, 1);
    }
  }

  // ── 2. Master Barista Rio (npc_char_11) at (5, 3) ──
  const rx = 5 * TILE_SIZE;
  const ry = 3 * TILE_SIZE;
  const rBob = Math.sin(tick * 0.08) * 0.85;
  const rioStep = machineGlowTimer > 0 ? Math.floor(tick / 10) % 4 : 0;
  const drewRio = drawNpcCharacterOverworld(ctx, 'npc_char_11', 'down', rioStep, rx, ry + 1, 1, false);
  if (!drewRio) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(rx + 2, ry + 13, 12, 3);
    ctx.fillStyle = C_CREAM;
    ctx.fillRect(rx + 3, ry + 8 + rBob, 10, 7);
    ctx.fillStyle = C_CEDAR_DARK;
    ctx.fillRect(rx + 4, ry + 9 + rBob, 8, 6);
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(rx + 4, ry + 3 + rBob, 8, 6);
    ctx.fillStyle = C_RUG_LIT;
    ctx.fillRect(rx + 3, ry + rBob, 10, 3.5);
  }

  // ── 2b. Café Guest Boutique Stylist Chloe (npc_char_17) enjoying coffee at VIP Lounge (10, 11) ──
  drawNpcCharacterOverworld(ctx, 'npc_char_17', 'right', 0, 10 * TILE_SIZE, 11 * TILE_SIZE, 1, false);

  // ── 3. Alcremie (Whipped Cream Fairy Mascot) at (9, 3) ──
  const ax = 9 * TILE_SIZE;
  const ay = 3 * TILE_SIZE;
  if (alcremieJoyTimer > 0) alcremieJoyTimer--;
  const jumpOffset =
    alcremieJoyTimer > 0
      ? Math.abs(Math.sin(alcremieJoyTimer * 0.32)) * -3
      : machineGlowTimer > 0
        ? Math.abs(Math.sin(machineGlowTimer * 0.3)) * -2
        : 0;
  const aBob = Math.sin(tick * 0.1) * 1.1 + jumpOffset;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(ax + 2, ay + 13, 12, 3);
  // Fluffy Cream Body
  ctx.fillStyle = '#fff1f2';
  ctx.fillRect(ax + 4, ay + 8 + aBob, 8, 6);
  ctx.fillStyle = '#fecdd3';
  ctx.fillRect(ax + 3, ay + 10 + aBob, 10, 4);
  // Head & Side Cream Swirls
  ctx.fillStyle = '#fff1f2';
  ctx.beginPath();
  ctx.roundRect(ax + 3.5, ay + 3 + aBob, 9, 6, 2);
  ctx.fill();
  ctx.fillStyle = '#fda4af';
  ctx.fillRect(ax + 2.5, ay + 4 + aBob, 2, 4);
  ctx.fillRect(ax + 11.5, ay + 4 + aBob, 2, 4);
  // Twin Ruby Sweet Berries + Leaf
  ctx.fillStyle = '#e11d48';
  ctx.fillRect(ax + 5, ay + 1 + aBob, 2, 2);
  ctx.fillRect(ax + 9, ay + 1 + aBob, 2, 2);
  ctx.fillStyle = C_MINT;
  ctx.fillRect(ax + 7, ay + 1 + aBob, 2, 1);
  // Ruby Eyes & Sweet Smile
  ctx.fillStyle = '#be123c';
  ctx.fillRect(ax + 5.5, ay + 5 + aBob, 1.5, 2);
  ctx.fillRect(ax + 9, ay + 5 + aBob, 1.5, 2);
  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(ax + 7, ay + 7.2 + aBob, 2, 1);

  if (tick % 40 < 14 || machineGlowTimer > 0 || alcremieJoyTimer > 0) {
    ctx.fillStyle = C_GOLD_LIT;
    ctx.fillRect(ax + 2, ay + 2 + aBob, 1, 1);
    ctx.fillRect(ax + 13, ay + 5 + aBob, 1, 1);
  }

  // ── 4. Copper Drum Roaster Flame Flicker & Jukebox Vinyl Rotation ──
  ctx.fillStyle = tick % 16 < 8 ? C_AWNING_LIT : C_GOLD;
  ctx.fillRect(1 * TILE_SIZE + 9, 8 * TILE_SIZE + 10, 5, 2);

  // Active Buff Golden Sparkle Shimmer above Espresso Machine & Roast Lab
  if (cafeVisualState.activeBuffCount > 0) {
    const buffAlpha = 0.45 + Math.sin(tick * 0.16) * 0.3;
    ctx.fillStyle = `rgba(254, 240, 138, ${buffAlpha})`;
    const bx = 5 * TILE_SIZE + 8 + ((tick * 0.6) % 14);
    const by = 4 * TILE_SIZE - 5 - Math.abs(Math.sin(tick * 0.12)) * 4;
    ctx.fillRect(Math.floor(bx), Math.floor(by), 2, 2);
    ctx.fillStyle = `rgba(52, 211, 153, ${buffAlpha})`;
    ctx.fillRect(2 * TILE_SIZE + 10, Math.floor(8 * TILE_SIZE + 4 - ((tick * 0.35) % 8)), 2, 2);
  }

  // Jukebox vinyl gleam rotating faster & brighter when BGM is actively spinning
  const spinRate = cafeVisualState.bgmPlaying ? 0.24 : 0.12;
  const vx = 1 * TILE_SIZE + 12 + Math.cos(tick * spinRate) * 2.6;
  const vy = 4 * TILE_SIZE + 11 + Math.sin(tick * spinRate) * 2.6;
  ctx.fillStyle = cafeVisualState.bgmPlaying ? '#38bdf8' : '#ffffff';
  ctx.fillRect(vx, vy, 1.5, 1.5);

  // Floating Lo-Fi Musical Notes (extra vibrant wave when BGM is playing)
  const noteProg = ((tick + 18) % 60) / 60;
  ctx.fillStyle = cafeVisualState.bgmPlaying
    ? `rgba(56, 189, 248, ${0.95 * (1 - noteProg)})`
    : `rgba(254, 240, 138, ${0.72 * (1 - noteProg)})`;
  const nx = 1 * TILE_SIZE + 14 + Math.sin(tick / 10) * 3;
  const ny = 4 * TILE_SIZE - noteProg * 13;
  ctx.fillRect(nx, ny, 3, 2);
  ctx.fillRect(nx + 2, ny - 3, 1, 3);

  if (cafeVisualState.bgmPlaying) {
    const noteProg2 = ((tick + 48) % 60) / 60;
    ctx.fillStyle = `rgba(254, 240, 138, ${0.9 * (1 - noteProg2)})`;
    const nx2 = 2 * TILE_SIZE + 4 + Math.cos(tick / 9) * 3;
    const ny2 = 4 * TILE_SIZE - noteProg2 * 14;
    ctx.fillRect(nx2, ny2, 3, 2);
    ctx.fillRect(nx2 + 2, ny2 - 3, 1, 3);
  }

  // ── 5. Chilled Pastry Case Sheen & Rising Steam Wisps ──
  const sheenX = 11 * TILE_SIZE + 4 + ((tick * 0.4) % (3 * TILE_SIZE - 8));
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.fillRect(sheenX, 4 * TILE_SIZE + 2, 2, 11);

  const steam = (tick % 48) / 48;
  ctx.fillStyle = `rgba(255, 255, 255, ${0.48 * (1 - steam)})`;
  ctx.fillRect(5 * TILE_SIZE + 11 + Math.sin(tick / 8) * 1.5, 4 * TILE_SIZE - 6 - steam * 10, 2, 3);
  ctx.fillRect(11 * TILE_SIZE + 2 + Math.cos(tick / 9) * 1.2, 12 * TILE_SIZE + 12 - steam * 8, 2, 2);

  // ── 6. Active Brew Flash, Shockwave Ring & Aroma Burst Particles ──
  if (machineGlowTimer > 0) {
    machineGlowTimer--;
    ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
    ctx.beginPath();
    ctx.arc(5.5 * TILE_SIZE + 4, 4 * TILE_SIZE, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  if (brewRing) {
    brewRing.r += 1.25;
    brewRing.alpha -= 0.032;
    if (brewRing.alpha <= 0 || brewRing.r >= brewRing.maxR) {
      brewRing = null;
    } else {
      ctx.save();
      ctx.globalAlpha = Math.max(0, brewRing.alpha);
      ctx.strokeStyle = brewRing.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(brewRing.x, brewRing.y, brewRing.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  if (floatingBrewText) {
    floatingBrewText.y -= 0.35;
    floatingBrewText.alpha -= 0.015;
    if (floatingBrewText.alpha <= 0) {
      floatingBrewText = null;
    } else {
      ctx.save();
      ctx.globalAlpha = Math.max(0, floatingBrewText.alpha);
      const clampedX = Math.max(46, Math.min(CAFE_COLS * TILE_SIZE - 46, floatingBrewText.x));
      drawPixelText(ctx, floatingBrewText.text, clampedX, Math.floor(floatingBrewText.y), floatingBrewText.color, 1, 'center', '#140802');
      ctx.restore();
    }
  }

  for (let i = brewParticles.length - 1; i >= 0; i--) {
    const p = brewParticles[i];
    p.life += 0.02;
    p.x += p.vx;
    p.y += p.vy;
    p.alpha = 1 - p.life / p.maxLife;
    if (p.life >= p.maxLife || p.alpha <= 0) {
      brewParticles.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    ctx.restore();
  }

  ctx.restore();
}
