import type { Dir } from './types';
import { TILE_SIZE } from './sprites';
import { drawNpcCharacterOverworld } from './npcCharacterSprites';
import { drawPixelText } from './devScene';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';
import { LATIOS_IMAGE_SRC } from './latiosSprite';
import { LATIAS_IMAGE_SRC } from './latiasSprite';

let latiosFallbackImg: HTMLImageElement | null = null;
let latiasFallbackImg: HTMLImageElement | null = null;
if (typeof window !== 'undefined') {
  latiosFallbackImg = new Image();
  latiosFallbackImg.src = LATIOS_IMAGE_SRC;
  latiasFallbackImg = new Image();
  latiasFallbackImg.src = LATIAS_IMAGE_SRC;
}

export const CONTEST_COLS = 15;
export const CONTEST_ROWS = 16;
export const CONTEST_SPAWN: { x: number; y: number; dir: Dir } = {
  x: 7,
  y: 14,
  dir: 'up',
};

// Architectural Palette — Grand Contest Hall & Hearthome Rose-Quartz Dome
// Matches exterior renderContestStageGround & renderContestProps in townBackground.ts
const C_INK = '#500724';           // Deep Burgundy-Rosewood Outline
const C_STAGE_WOOD_DK = '#451a03'; // Walnut Stage Base Trim
const C_STAGE_GOLD = '#f59e0b';    // Warm Amber-Gold Stage Rim
const C_STAGE_RUBY = '#881337';    // Deep Rosewood Parquet Skirt
const C_STAGE_PINK = '#be185d';    // Glossy Magenta-Cherry Stage Deck
const C_GOLD_TRIM = '#eab308';     // Exterior Gold Plaza Mortar Trim
const C_GOLD_LIT = '#facc15';      // Luminous Gold Highlight & Ribbon Knot
const C_GOLD_BEAM = '#fde047';     // Radiant Stage Spotlight Sparkle
const C_TILE_A = '#fff5f7';        // Pearl-Rose Checker Tile
const C_TILE_B = '#fce7f3';        // Blush-Quartz Checker Tile
const C_CARPET_EDGE = '#991b1b';   // Crimson-Velvet Runner Border
const C_CARPET_MID = '#e11d48';    // Bright Scarlet Velvet Carpet
const C_DOME_BASE = '#ec4899';     // Rose-Quartz Fluted Dome Roof
const C_DOME_LIT = '#f9a8d4';      // Rose-Quartz Highlight Ribs
const C_MARBLE = '#fdf2f8';        // Pearl-Marble Colonnade Wing
const C_RIBBON = '#f43f5e';        // Master-Rank Contest Ribbon Bow
const C_FOOTLIGHTS = ['#f43f5e', '#06b6d4', '#fde047', '#a855f7', '#10b981', '#f97316', '#38bdf8'];

export const CONTEST_FRAME_BG = C_INK;

export const CONTEST_LATIOS_TILE = { x: 4, y: 3 };
export const CONTEST_LATIAS_TILE = { x: 10, y: 3 };

export type ContestSpotlightMode = 'rainbow' | 'cool' | 'beauty' | 'cute' | 'smart' | 'tough';

let activeSpotlightMode: ContestSpotlightMode = 'rainbow';
let highlightedContestPropId: string | null = null;
let contestVisualState: { ribbonsEarned: number; claimableVip: number; rhythmReady: boolean } = {
  ribbonsEarned: 0,
  claimableVip: 0,
  rhythmReady: false,
};

export function setHighlightedContestStation(propId: string | null) {
  highlightedContestPropId = propId;
}

export function syncContestVisualState(next: {
  ribbonsEarned?: number;
  claimableVip?: number;
  rhythmReady?: boolean;
}) {
  if (typeof next.ribbonsEarned === 'number') contestVisualState.ribbonsEarned = next.ribbonsEarned;
  if (typeof next.claimableVip === 'number') contestVisualState.claimableVip = next.claimableVip;
  if (typeof next.rhythmReady === 'boolean') contestVisualState.rhythmReady = next.rhythmReady;
}

export function setContestSpotlightMode(mode: ContestSpotlightMode) {
  activeSpotlightMode = mode;
}

export function getContestSpotlightMode(): ContestSpotlightMode {
  return activeSpotlightMode;
}

export function isContestNpcHit(tx: number, ty: number, worldX: number, worldY: number): 'latios' | 'latias' | null {
  const lx = CONTEST_LATIOS_TILE.x * TILE_SIZE + TILE_SIZE / 2;
  const ly = CONTEST_LATIOS_TILE.y * TILE_SIZE;
  if (
    (tx >= 4 && tx <= 4 && ty >= 2 && ty <= 3) ||
    Math.hypot(worldX - lx, worldY - ly) <= 20
  ) {
    return 'latios';
  }
  const rx = CONTEST_LATIAS_TILE.x * TILE_SIZE + TILE_SIZE / 2;
  const ry = CONTEST_LATIAS_TILE.y * TILE_SIZE;
  if (
    (tx >= 10 && tx <= 10 && ty >= 2 && ty <= 3) ||
    Math.hypot(worldX - rx, worldY - ry) <= 20
  ) {
    return 'latias';
  }
  return null;
}

export interface ContestProp {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  labelLift?: number;
  hideLabel?: boolean;
  target: {
    type: 'event' | 'place' | 'note';
    name?: string;
    id?: string;
    text?: string;
  };
}

export const CONTEST_PROPS: ContestProp[] = [
  {
    id: 'stage-podium',
    x: 6,
    y: 2,
    w: 3,
    h: 2,
    label: 'Star Podium',
    labelLift: 0.75,
    target: { type: 'event', name: 'stage-podium' },
  },
  {
    id: 'latios',
    x: 4,
    y: 3,
    w: 1,
    h: 1,
    label: 'Latios',
    labelLift: 0.95,
    target: { type: 'event', name: 'latios' },
  },
  {
    id: 'latias',
    x: 10,
    y: 3,
    w: 1,
    h: 1,
    label: 'Latias',
    labelLift: 0.95,
    target: { type: 'event', name: 'latias' },
  },
  {
    id: 'judges-booth',
    x: 1,
    y: 3,
    w: 2,
    h: 2,
    label: 'Judge Desk',
    labelLift: 0.45,
    target: { type: 'event', name: 'judges-booth' },
  },
  {
    id: 'dressup-mirror',
    x: 12,
    y: 3,
    w: 2,
    h: 2,
    label: 'Lighting Rig',
    labelLift: 0.45,
    target: { type: 'event', name: 'dressup-mirror' },
  },
  {
    id: 'ribbon-case',
    x: 1,
    y: 11,
    w: 3,
    h: 2,
    label: 'Ribbon Case',
    labelLift: 0.35,
    target: { type: 'event', name: 'ribbon-case' },
  },
  {
    id: 'sound-booth',
    x: 11,
    y: 11,
    w: 3,
    h: 2,
    label: 'Audio Booth',
    labelLift: 0.35,
    target: { type: 'event', name: 'sound-booth' },
  },
  {
    id: 'idol-viola',
    x: 2,
    y: 7,
    w: 1,
    h: 1,
    label: 'Idol Viola',
    labelLift: 0.35,
    target: { type: 'event', name: 'idol-viola' },
  },
  {
    id: 'coord-iris',
    x: 12,
    y: 7,
    w: 1,
    h: 1,
    label: 'Coord. Iris',
    labelLift: 0.35,
    target: { type: 'event', name: 'coord-iris' },
  },
  {
    id: 'exit',
    x: 7,
    y: 15,
    w: 1,
    h: 1,
    hideLabel: true,
    target: { type: 'place', id: 'town' },
  },
];

// Collision matrix (0 = walkable, 1 = blocked) — 15 cols x 16 rows
export const CONTEST_COLLISION = new Uint8Array(CONTEST_COLS * CONTEST_ROWS).fill(0);
const cIdx = (x: number, y: number) => y * CONTEST_COLS + x;

function markContestSolid(x: number, y: number, w: number, h: number) {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const tx = x + dx;
      const ty = y + dy;
      if (tx >= 0 && tx < CONTEST_COLS && ty >= 0 && ty < CONTEST_ROWS) {
        CONTEST_COLLISION[cIdx(tx, ty)] = 1;
      }
    }
  }
}

// Perimeter Contest Hall walls & backstage dome fascia
for (let x = 0; x < CONTEST_COLS; x++) {
  CONTEST_COLLISION[cIdx(x, 0)] = 1;
  CONTEST_COLLISION[cIdx(x, 1)] = 1;
  CONTEST_COLLISION[cIdx(x, CONTEST_ROWS - 1)] = 1;
}
for (let y = 0; y < CONTEST_ROWS; y++) {
  CONTEST_COLLISION[cIdx(0, y)] = 1;
  CONTEST_COLLISION[cIdx(CONTEST_COLS - 1, y)] = 1;
}
// South Carpet Archway Exit at (7, 15)
CONTEST_COLLISION[cIdx(7, CONTEST_ROWS - 1)] = 0;

// Stage Podium, Eon Performers & Wing Consoles
markContestSolid(6, 2, 3, 2);   // Central Star Podium
markContestSolid(4, 3, 1, 1);   // Latios
markContestSolid(10, 3, 1, 1);  // Latias
markContestSolid(1, 3, 2, 2);   // 3-Judge Scoring Desk
markContestSolid(12, 3, 2, 2);  // Dressing Vanity & DMX Lighting Rig

// Twin Audience Benches flanking the Crimson VIP Carpet + Idol NPCs
markContestSolid(2, 8, 3, 1);
markContestSolid(10, 8, 3, 1);
markContestSolid(2, 7, 1, 1);   // Idol Viola
markContestSolid(12, 7, 1, 1);  // Coord. Iris

// Lower Hall Showcase Vault & Audio Mixer Booth
markContestSolid(1, 11, 3, 2);  // Master Ribbon Case
markContestSolid(11, 11, 3, 2); // Stage Audio & Synth Rig

// Particle Burst Queue for Stage Appeal Confetti & Spotlights
interface ContestParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}
const contestParticles: ContestParticle[] = [];
let floatingContestBanner: { text: string; color: string; y: number; alpha: number } | null = null;

export function triggerContestAppealAnimation(
  text = 'BRILLIANT APPEAL! ✨',
  color = '#fde047',
  preset?: ContestSpotlightMode
) {
  if (preset) {
    activeSpotlightMode = preset;
  }
  const cx = 7.5 * TILE_SIZE;
  const cy = 4.2 * TILE_SIZE;
  const burstPalette = [color, '#f43f5e', '#38bdf8', '#fde047', '#f9a8d4', '#4ade80'];
  for (let i = 0; i < 24; i++) {
    const angle = (Math.PI * 2 * i) / 24 + Math.random() * 0.2;
    const speed = 0.65 + Math.random() * 1.45;
    contestParticles.push({
      x: cx + (Math.random() - 0.5) * 18,
      y: cy + (Math.random() - 0.5) * 10,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.55,
      life: 0,
      maxLife: 32 + Math.floor(Math.random() * 16),
      color: burstPalette[i % burstPalette.length],
      size: i % 3 === 0 ? 3 : 2,
    });
  }
  floatingContestBanner = {
    text,
    color,
    y: cy - 8,
    alpha: 1.5,
  };
}

/**
 * Procedural static pixel-art background for the Grand Contest Hall & Stage (/contest)
 */
export function createContestBackgroundCanvas(): HTMLCanvasElement {
  const w = CONTEST_COLS * TILE_SIZE; // 240 px
  const h = CONTEST_ROWS * TILE_SIZE; // 256 px
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const midX = w / 2;

  // ── 1. Exterior-Matched Rose-Marble & Champagne Gold Checker Plaza Floor ──
  ctx.fillStyle = C_INK;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = C_GOLD_TRIM;
  ctx.fillRect(2, 2, w - 4, h - 4);

  for (let ty = 1; ty < CONTEST_ROWS - 1; ty++) {
    for (let tx = 1; tx < CONTEST_COLS - 1; tx++) {
      const px = tx * TILE_SIZE;
      const py = ty * TILE_SIZE;
      ctx.fillStyle = (tx + ty) % 2 === 0 ? C_TILE_A : C_TILE_B;
      ctx.fillRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);
      // Faint champagne bevel sheen inside each slab
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, 1);
    }
  }

  // Soft velvet gallery runner trim inside lower side aisles
  ctx.fillStyle = 'rgba(236, 72, 153, 0.08)';
  ctx.fillRect(TILE_SIZE, 9 * TILE_SIZE, 3 * TILE_SIZE, 5 * TILE_SIZE);
  ctx.fillRect(11 * TILE_SIZE, 9 * TILE_SIZE, 3 * TILE_SIZE, 5 * TILE_SIZE);

  // ── 2. Grand Crimson-Velvet & Gold VIP Walk-Up Carpet (x: 6..8, y: 6..15) ──
  const carpetX = 6 * TILE_SIZE;
  const carpetW = 3 * TILE_SIZE;
  const carpetY = 6 * TILE_SIZE;
  const carpetH = h - carpetY;
  ctx.fillStyle = C_CARPET_EDGE;
  ctx.fillRect(carpetX + 3, carpetY, carpetW - 6, carpetH);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(carpetX + 5, carpetY, 2, carpetH);
  ctx.fillRect(carpetX + carpetW - 7, carpetY, 2, carpetH);
  ctx.fillStyle = C_CARPET_MID;
  ctx.fillRect(carpetX + 8, carpetY, carpetW - 16, carpetH);
  // Subtle chevron weave texture along runner
  ctx.fillStyle = '#be123c';
  for (let cy = carpetY + 6; cy < h - 4; cy += 12) {
    ctx.fillRect(midX - 8, cy, 16, 2);
    ctx.fillStyle = C_GOLD_LIT;
    ctx.fillRect(midX - 2, cy + 4, 4, 2);
    ctx.fillStyle = '#be123c';
  }

  // ── 3. Elevated Curved Semi-Circular Rosewood & Gold Contest Stage Deck (y: 2..6) ──
  const stageLeft = TILE_SIZE;
  const stageTop = 2 * TILE_SIZE - 2;
  const stageW = (CONTEST_COLS - 2) * TILE_SIZE; // 208px
  const stageBottom = 6 * TILE_SIZE;
  const stageH = stageBottom - stageTop; // 66px

  // Drop shadow on marble below curved apron
  ctx.fillStyle = 'rgba(24, 10, 28, 0.36)';
  ctx.fillRect(stageLeft + 4, stageBottom + 1, stageW - 8, 5);
  ctx.beginPath();
  ctx.ellipse(midX, stageBottom + 4, stageW * 0.45, 8, 0, 0, Math.PI);
  ctx.fill();

  // Outer Walnut Skirt & Bevel
  ctx.fillStyle = C_STAGE_WOOD_DK;
  ctx.fillRect(stageLeft, stageTop, stageW, stageH);
  ctx.beginPath();
  ctx.ellipse(midX, stageBottom - 1, stageW * 0.45, 7, 0, 0, Math.PI);
  ctx.fill();

  // Warm Gold Platform Border
  ctx.fillStyle = C_STAGE_GOLD;
  ctx.fillRect(stageLeft + 2, stageTop + 1, stageW - 4, stageH - 2);
  ctx.beginPath();
  ctx.ellipse(midX, stageBottom - 2, stageW * 0.43, 6, 0, 0, Math.PI);
  ctx.fill();

  // Deep Rosewood Stage Skirt & Glossy Magenta Parquet Stage Surface
  ctx.fillStyle = C_STAGE_RUBY;
  ctx.fillRect(stageLeft + 4, stageTop + 3, stageW - 8, stageH - 5);
  ctx.beginPath();
  ctx.ellipse(midX, stageBottom - 3, stageW * 0.41, 4.5, 0, 0, Math.PI);
  ctx.fill();

  ctx.fillStyle = C_STAGE_PINK;
  ctx.fillRect(stageLeft + 8, stageTop + 5, stageW - 16, stageH - 10);
  // Subtle stage plank grain lines
  ctx.fillStyle = '#9d174d';
  for (let sy = stageTop + 12; sy < stageBottom - 6; sy += 8) {
    ctx.fillRect(stageLeft + 10, sy, stageW - 20, 1);
  }

  // Central Golden Contest Star Inlay on Main Performance Floor (7.5, 4.4)
  const starY = Math.round(4.45 * TILE_SIZE);
  ctx.fillStyle = C_GOLD_BEAM;
  ctx.beginPath();
  ctx.arc(midX, starY, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#db2777';
  ctx.beginPath();
  ctx.arc(midX, starY, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(midX - 9, starY - 1.5, 18, 3);
  ctx.fillRect(midX - 1.5, starY - 9, 3, 18);
  // Corner diamond studs around center star ring
  for (const [dx, dy] of [[-10, -10], [9, -10], [-10, 9], [9, 9]]) {
    ctx.fillStyle = C_GOLD_LIT;
    ctx.fillRect(midX + dx, starY + dy, 2, 2);
  }

  // Twin Stepped Ceremonial Center Stairs joining Carpet -> Stage Deck (x: 6..8, y: 6)
  for (let s = 0; s < 3; s++) {
    const sy = stageBottom - 1 + s * 3;
    ctx.fillStyle = C_STAGE_WOOD_DK;
    ctx.fillRect(midX - 18, sy, 36, 3);
    ctx.fillStyle = s === 0 ? C_GOLD_LIT : C_CARPET_MID;
    ctx.fillRect(midX - 16, sy, 32, 2);
  }

  // 7 Rainbow Stage Footlight Housings along curved stage lip
  for (let i = 0; i < 7; i++) {
    const lx = stageLeft + 18 + i * 28;
    const ly = stageBottom - 1 + Math.round(Math.sin(((i + 0.5) / 7) * Math.PI) * 4);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(lx - 3, ly - 1, 7, 5);
    ctx.fillStyle = C_FOOTLIGHTS[i];
    ctx.fillRect(lx - 2, ly, 5, 3);
  }

  // ── 4. North Backstage Facade, Fluted Rose-Quartz Dome & 5 Category Pennants (y: 0..2) ──
  // Perimeter heavy rosewood cornices & walls
  ctx.fillStyle = C_INK;
  ctx.fillRect(0, 0, w, 32);
  ctx.fillRect(0, 0, 12, h);
  ctx.fillRect(w - 12, 0, 12, h);
  ctx.fillRect(0, h - 10, 6 * TILE_SIZE + 2, 10);
  ctx.fillRect(9 * TILE_SIZE - 2, h - 10, 6 * TILE_SIZE + 2, 10);

  // Side Pearl-Marble Colonnade Walls (West & East wings + vertical fluted columns)
  ctx.fillStyle = C_MARBLE;
  ctx.fillRect(8, 6, w - 16, 23);
  ctx.fillStyle = '#db2777';
  ctx.fillRect(8, 6, w - 16, 6);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(8, 12, w - 16, 2);
  ctx.fillStyle = '#f9a8d4';
  for (let colX = 24; colX < w - 20; colX += 24) {
    if (colX > 72 && colX < 168) continue;
    ctx.fillStyle = '#e9d5ff';
    ctx.fillRect(colX, 14, 4, 15);
  }

  // Backstage Velvet Theater Curtains draped symmetrically along West & East stage edges
  for (const side of ['left', 'right'] as const) {
    const curX = side === 'left' ? 12 : w - 42;
    ctx.fillStyle = '#881337';
    ctx.fillRect(curX, 14, 30, 16);
    ctx.fillStyle = '#be123c';
    ctx.fillRect(curX + 2, 14, 8, 15);
    ctx.fillRect(curX + 12, 14, 8, 15);
    ctx.fillRect(curX + 22, 14, 6, 15);
    ctx.fillStyle = C_GOLD_LIT;
    ctx.fillRect(curX, 13, 30, 2);
  }

  // Center Faceted Rose-Crystal Dome Archway (matching exterior!)
  ctx.fillStyle = C_INK;
  ctx.beginPath();
  ctx.arc(midX, 26, 44, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = C_DOME_BASE;
  ctx.beginPath();
  ctx.arc(midX, 26, 41, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = C_DOME_LIT;
  ctx.beginPath();
  ctx.arc(midX - 5, 26, 30, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  // Crystal ribs on Dome
  ctx.strokeStyle = C_MARBLE;
  ctx.lineWidth = 1.3;
  for (const rx of [-18, 0, 18]) {
    ctx.beginPath();
    ctx.moveTo(midX + rx * 0.45, 2);
    ctx.lineTo(midX + rx * 1.4, 24);
    ctx.stroke();
  }
  // Dome Apex Cross Finial
  ctx.fillStyle = '#b45309';
  ctx.fillRect(midX - 6, 1, 12, 3);
  ctx.fillStyle = C_GOLD_BEAM;
  ctx.fillRect(midX - 1.5, 0, 3, 5);
  ctx.fillRect(midX - 4, 2, 8, 2);

  // Iconic 3D Pokémon Contest Master-Ribbon Bow Emblem at Center Backstage Wall!
  const ribY = 17;
  ctx.fillStyle = '#831843';
  ctx.fillRect(midX - 18, ribY - 6, 36, 12);
  ctx.fillStyle = C_RIBBON;
  ctx.fillRect(midX - 16, ribY - 5, 13, 10);
  ctx.fillRect(midX + 3, ribY - 5, 13, 10);
  ctx.fillRect(midX - 10, ribY + 5, 6, 6);
  ctx.fillRect(midX + 4, ribY + 5, 6, 6);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.beginPath();
  ctx.arc(midX, ribY, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(midX - 1, ribY - 1, 2, 2);

  // CONTEST STAGE Nameplate plaque right below Dome Bow
  ctx.fillStyle = C_STAGE_WOOD_DK;
  ctx.fillRect(midX - 36, 24, 72, 10);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(midX - 35, 25, 70, 8);
  ctx.fillStyle = '#831843';
  ctx.fillRect(midX - 33, 26, 66, 6);
  drawPixelText(ctx, 'CONTEST HALL', midX, 27, '#fefce8', 1, 'center', '#3b0764');

  // 5 Master-Rank Contest Category Pennant Banners (Cool, Beauty, Cute, Smart, Tough)
  const banners = [
    { x: 30, col: '#ef4444' },  // Cool (Crimson)
    { x: 54, col: '#3b82f6' },  // Beauty (Sapphire)
    { x: 170, col: '#22c55e' }, // Smart (Emerald)
    { x: 194, col: '#eab308' }, // Tough (Gold)
  ];
  for (const b of banners) {
    ctx.fillStyle = C_INK;
    ctx.fillRect(b.x - 1, 14, 12, 14);
    ctx.fillStyle = b.col;
    ctx.fillRect(b.x, 15, 10, 12);
    ctx.fillStyle = C_GOLD_BEAM;
    ctx.fillRect(b.x, 15, 10, 2);
  }

  // Twin Golden Spotlight Truss Towers at NW (1,1) & NE (13,1)
  for (const spX of [16, w - 24]) {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(spX, 6, 8, 24);
    ctx.fillStyle = C_GOLD_LIT;
    ctx.fillRect(spX + 1, 7, 6, 22);
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(spX + 4, 9, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // ── 5. Central Gold Star Podium & Vintage Microphone (6..8, 2..3) ──
  const podX = 6 * TILE_SIZE + 8;
  const podY = 2 * TILE_SIZE + 6;
  const podW = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(20, 10, 20, 0.45)';
  ctx.fillRect(podX - 2, podY + 18, podW + 4, 4);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(podX, podY + 6, podW, 13);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(podX + 2, podY + 8, podW - 4, 9);
  ctx.fillStyle = '#be123c';
  ctx.fillRect(podX + 4, podY + 9, podW - 8, 7);
  // Star cross inlay on front lectern
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(midX - 1, podY + 10, 2, 5);
  ctx.fillRect(midX - 3, podY + 12, 6, 1);
  // Chrome Condenser Microphone
  ctx.fillStyle = '#64748b';
  ctx.fillRect(midX - 0.5, podY - 2, 1, 8);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(midX - 2, podY - 5, 4, 3);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(midX - 0.5, podY - 4, 1, 1);

  // Twin Floral Celebration Pedestals flanking Podium
  for (const urnX of [6 * TILE_SIZE - 4, 8 * TILE_SIZE + 14]) {
    const urnY = 2 * TILE_SIZE + 16;
    ctx.fillStyle = C_STAGE_WOOD_DK;
    ctx.fillRect(urnX, urnY + 3, 8, 7);
    ctx.fillStyle = C_GOLD_LIT;
    ctx.fillRect(urnX + 1, urnY + 4, 6, 5);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(urnX + 1, urnY, 6, 4);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(urnX, urnY + 2, 2, 2);
    ctx.fillRect(urnX + 6, urnY + 2, 2, 2);
  }

  // ── 6. West Stage: 3-Judge Contest Panel Desk (1..2, 3..4) ──
  const jdX = 1 * TILE_SIZE + 2;
  const jdY = 3 * TILE_SIZE + 4;
  ctx.fillStyle = 'rgba(20, 10, 20, 0.35)';
  ctx.fillRect(jdX, jdY + 22, 28, 4);
  // Desk Mahogany Base & Gold Trim
  ctx.fillStyle = C_STAGE_WOOD_DK;
  ctx.fillRect(jdX, jdY + 6, 28, 17);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(jdX + 1, jdY + 7, 26, 2);
  ctx.fillStyle = '#881337';
  ctx.fillRect(jdX + 2, jdY + 9, 24, 12);
  // 3 Judge Velvet Seats & Glowing Score Placards behind desk
  for (let j = 0; j < 3; j++) {
    const jx = jdX + 3 + j * 8;
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(jx, jdY, 6, 7);
    ctx.fillStyle = C_GOLD_BEAM;
    ctx.fillRect(jx + 1, jdY + 11, 4, 5);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(jx + 2, jdY + 12, 2, 2);
  }
  drawPixelText(ctx, 'JURY', jdX + 14, jdY + 18, '#fef9c3', 1, 'center', '#3b0764');

  // ── 7. East Stage: Backstage Vanity & DMX Lighting Rig (12..13, 3..4) ──
  const drX = 12 * TILE_SIZE + 2;
  const drY = 3 * TILE_SIZE + 2;
  ctx.fillStyle = 'rgba(20, 10, 20, 0.35)';
  ctx.fillRect(drX, drY + 24, 28, 4);
  // Mirror Frame + Reflective Glass + DMX Faders Table
  ctx.fillStyle = C_STAGE_WOOD_DK;
  ctx.fillRect(drX, drY, 28, 25);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(drX + 1, drY + 1, 26, 13);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(drX + 3, drY + 3, 22, 9);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(drX + 5, drY + 4, 3, 6);
  // DMX Console Table Surface
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(drX + 2, drY + 15, 24, 9);
  const faderCols = ['#f43f5e', '#38bdf8', '#facc15', '#4ade80'];
  faderCols.forEach((fc, idx) => {
    const fx = drX + 5 + idx * 5;
    ctx.fillStyle = '#64748b';
    ctx.fillRect(fx, drY + 16, 2, 7);
    ctx.fillStyle = fc;
    ctx.fillRect(fx - 0.5, drY + 17 + (idx % 2) * 2, 3, 2);
  });

  // ── 8. Twin Plush Crimson Spectator Benches (2..4, 8 and 10..12, 8) ──
  for (const bx of [2 * TILE_SIZE, 10 * TILE_SIZE]) {
    const by = 8 * TILE_SIZE + 2;
    ctx.fillStyle = 'rgba(24, 10, 28, 0.35)';
    ctx.fillRect(bx + 1, by + 12, 46, 3);
    ctx.fillStyle = C_STAGE_WOOD_DK;
    ctx.fillRect(bx, by, 48, 12);
    ctx.fillStyle = '#be123c';
    ctx.fillRect(bx + 2, by + 1, 44, 4);
    ctx.fillStyle = C_RIBBON;
    ctx.fillRect(bx + 2, by + 6, 44, 5);
    ctx.fillStyle = C_GOLD_LIT;
    ctx.fillRect(bx, by, 3, 11);
    ctx.fillRect(bx + 45, by, 3, 11);
  }

  // Brass Stanchions beside VIP Carpet steps
  for (const sx of [6 * TILE_SIZE - 5, 9 * TILE_SIZE + 2]) {
    for (const sy of [7 * TILE_SIZE + 4, 10 * TILE_SIZE + 4, 13 * TILE_SIZE + 4]) {
      ctx.fillStyle = C_STAGE_WOOD_DK;
      ctx.fillRect(sx - 1, sy + 7, 5, 2);
      ctx.fillStyle = C_GOLD_LIT;
      ctx.fillRect(sx, sy, 3, 8);
      ctx.fillStyle = C_GOLD_BEAM;
      ctx.fillRect(sx, sy - 1, 3, 2);
    }
  }

  // ── 9. Lower West: Master Ribbon & Honors Trophy Vitrine (1..3, 11..12) ──
  const rcX = 1 * TILE_SIZE + 2;
  const rcY = 11 * TILE_SIZE + 2;
  ctx.fillStyle = 'rgba(24, 10, 28, 0.38)';
  ctx.fillRect(rcX, rcY + 26, 44, 4);
  ctx.fillStyle = C_STAGE_WOOD_DK;
  ctx.fillRect(rcX, rcY, 44, 26);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(rcX + 1, rcY + 1, 42, 24);
  ctx.fillStyle = '#4c0519';
  ctx.fillRect(rcX + 3, rcY + 3, 38, 15);
  // Glass Display Shelf Glare & 4 Contest Ribbons / Medals
  const ribbonShades = ['#f43f5e', '#38bdf8', '#facc15', '#4ade80'];
  ribbonShades.forEach((rc, idx) => {
    const rx = rcX + 6 + idx * 8;
    ctx.fillStyle = rc;
    ctx.fillRect(rx, rcY + 5, 5, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(rx + 1, rcY + 6, 2, 2);
    ctx.fillStyle = C_GOLD_BEAM;
    ctx.fillRect(rx + 1, rcY + 11, 3, 4);
  });
  ctx.fillStyle = 'rgba(186, 230, 253, 0.25)';
  ctx.fillRect(rcX + 4, rcY + 4, 12, 13);
  ctx.fillStyle = '#881337';
  ctx.fillRect(rcX + 3, rcY + 19, 38, 5);
  drawPixelText(ctx, 'RIBBONS', rcX + 22, rcY + 20, '#fefce8', 1, 'center', '#3b0764');

  // ── 10. Lower East: Stage Audio & Synth Mixer Console (11..13, 11..12) ──
  const abX = 11 * TILE_SIZE + 2;
  const abY = 11 * TILE_SIZE + 2;
  ctx.fillStyle = 'rgba(24, 10, 28, 0.38)';
  ctx.fillRect(abX, abY + 26, 44, 4);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(abX, abY, 44, 26);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(abX + 1, abY + 1, 42, 2);
  // Dual Side Studio Speaker Monitors
  for (const spkX of [abX + 2, abX + 34]) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(spkX, abY + 3, 8, 18);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(spkX + 2, abY + 5, 4, 4);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(spkX + 2, abY + 11, 4, 5);
  }
  // Center Mixing Board Deck & Turntables
  ctx.fillStyle = '#334155';
  ctx.fillRect(abX + 11, abY + 5, 22, 16);
  ctx.fillStyle = '#020617';
  ctx.beginPath();
  ctx.arc(abX + 17, abY + 12, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e11d48';
  ctx.fillRect(abX + 16, abY + 11, 2, 2);
  ctx.fillStyle = '#475569';
  ctx.fillRect(abX + 24, abY + 8, 7, 10);
  drawPixelText(ctx, 'AUDIO', abX + 22, abY + 21, '#bae6fd', 1, 'center', '#0f172a');

  // Crisp Gold Exit Welcome Arrow along South Doorway (7, 15)
  ctx.fillStyle = C_GOLD_BEAM;
  ctx.fillRect(midX - 5, h - 6, 10, 2);
  ctx.fillRect(midX - 3, h - 4, 6, 2);
  ctx.fillRect(midX - 1, h - 2, 2, 2);

  return canvas;
}

/**
 * Dynamic frame-by-frame animations for the Grand Contest Hall (/contest)
 */
export function renderContestAnimations(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator
) {
  ctx.save();
  const w = CONTEST_COLS * TILE_SIZE;
  const midX = w / 2;
  const stageTop = 2 * TILE_SIZE - 2;
  const stageBottom = 6 * TILE_SIZE;

  // ── 1. Dynamic Sweeping Stage Spotlights synced to Lighting Mode ──
  const spotlightColors: Record<ContestSpotlightMode, [string, string]> = {
    rainbow: ['rgba(244, 63, 94, 0.22)', 'rgba(56, 189, 248, 0.22)'],
    cool: ['rgba(239, 68, 68, 0.28)', 'rgba(251, 146, 60, 0.22)'],
    beauty: ['rgba(56, 189, 248, 0.26)', 'rgba(129, 140, 248, 0.24)'],
    cute: ['rgba(244, 114, 182, 0.28)', 'rgba(251, 207, 232, 0.24)'],
    smart: ['rgba(34, 197, 94, 0.25)', 'rgba(45, 212, 191, 0.22)'],
    tough: ['rgba(250, 204, 21, 0.28)', 'rgba(245, 158, 11, 0.22)'],
  };
  const [beamLeftCol, beamRightCol] = spotlightColors[activeSpotlightMode];
  const sweepL = Math.sin(tick * 0.035) * 18;
  const sweepR = -Math.sin(tick * 0.035) * 18;

  // Left Truss Beam
  ctx.fillStyle = beamLeftCol;
  ctx.beginPath();
  ctx.moveTo(20, 12);
  ctx.lineTo(midX - 24 + sweepL, 4.6 * TILE_SIZE);
  ctx.lineTo(midX + 18 + sweepL, 4.6 * TILE_SIZE);
  ctx.closePath();
  ctx.fill();

  // Right Truss Beam
  ctx.fillStyle = beamRightCol;
  ctx.beginPath();
  ctx.moveTo(w - 20, 12);
  ctx.lineTo(midX - 18 + sweepR, 4.6 * TILE_SIZE);
  ctx.lineTo(midX + 24 + sweepR, 4.6 * TILE_SIZE);
  ctx.closePath();
  ctx.fill();

  // Center Stage Star Core Pulse
  const starY = Math.round(4.45 * TILE_SIZE);
  const starPulse = 0.2 + Math.sin(tick * 0.08) * 0.12;
  const starGlow = ctx.createRadialGradient(midX, starY, 2, midX, starY, 24);
  starGlow.addColorStop(0, `rgba(254, 240, 138, ${starPulse + 0.2})`);
  starGlow.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = starGlow;
  ctx.beginPath();
  ctx.arc(midX, starY, 24, 0, Math.PI * 2);
  ctx.fill();

  // ── 2. Sequential Chasing Footlights along Stage Lip ──
  const activeLamp = Math.floor(tick / 10) % 7;
  for (let i = 0; i < 7; i++) {
    const lx = TILE_SIZE + 18 + i * 28;
    const ly = stageBottom - 1 + Math.round(Math.sin(((i + 0.5) / 7) * Math.PI) * 4);
    if (i === activeLamp || i === (activeLamp + 3) % 7) {
      ctx.fillStyle = C_FOOTLIGHTS[i];
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.arc(lx, ly + 1, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(lx - 1, ly, 3, 2);
    }
  }

  // ── 3. Audio EQ LED Bars & Vanity Bulb Sparkle ──
  for (let bar = 0; bar < 4; bar++) {
    const barH = 2 + Math.floor((Math.sin(tick * 0.18 + bar * 1.4) + 1) * 3.5);
    ctx.fillStyle = bar % 2 === 0 ? '#38bdf8' : '#f43f5e';
    ctx.fillRect(11 * TILE_SIZE + 26 + bar * 2, 11 * TILE_SIZE + 18 - barH, 1, barH);
  }
  // Hollywood Vanity Lights Twinkle on East Stage
  for (let b = 0; b < 5; b++) {
    const lit = (Math.floor(tick / 8) + b) % 2 === 0;
    ctx.fillStyle = lit ? '#fef9c3' : '#facc15';
    ctx.fillRect(12 * TILE_SIZE + 5 + b * 5, 3 * TILE_SIZE + 3, 2, 2);
  }

  // ── 4. Latios (Eon Jet Coordinator) at (4, 3) ──
  const ltX = CONTEST_LATIOS_TILE.x * TILE_SIZE;
  const ltY = CONTEST_LATIOS_TILE.y * TILE_SIZE;
  const ltCoreX = ltX + 8;
  const ltCoreY = ltY + 15;
  const latiosHover = Math.sin(tick * 0.08) * 1.8;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
  ctx.beginPath();
  ctx.ellipse(ltCoreX, ltCoreY + 2, 11 - latiosHover * 0.4, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  const azureGrad = ctx.createRadialGradient(ltCoreX, ltCoreY - 10 + latiosHover, 2, ltCoreX, ltCoreY - 10 + latiosHover, 19);
  azureGrad.addColorStop(0, 'rgba(186, 230, 253, 0.65)');
  azureGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.32)');
  azureGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = azureGrad;
  ctx.beginPath();
  ctx.arc(ltCoreX, ltCoreY - 10 + latiosHover, 19, 0, Math.PI * 2);
  ctx.fill();

  const ltDrawn = pmdAnimator?.draw(ctx, 'latios', 'idle', 'down', ltCoreX, ltCoreY + latiosHover, tick);
  if (!ltDrawn && latiosFallbackImg?.complete) {
    ctx.drawImage(latiosFallbackImg, ltX - 13, ltY - 20 + latiosHover, 42, 42);
  }

  // ── 5. Latias (Eon Beauty Ace) at (10, 3) ──
  const laX = CONTEST_LATIAS_TILE.x * TILE_SIZE;
  const laY = CONTEST_LATIAS_TILE.y * TILE_SIZE;
  const laCoreX = laX + 8;
  const laCoreY = laY + 15;
  const latiasHover = Math.sin(tick * 0.08 + Math.PI * 0.7) * 1.8;

  ctx.fillStyle = 'rgba(24, 10, 28, 0.36)';
  ctx.beginPath();
  ctx.ellipse(laCoreX, laCoreY + 2, 11 - latiasHover * 0.4, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  const roseGrad = ctx.createRadialGradient(laCoreX, laCoreY - 10 + latiasHover, 2, laCoreX, laCoreY - 10 + latiasHover, 19);
  roseGrad.addColorStop(0, 'rgba(254, 205, 211, 0.65)');
  roseGrad.addColorStop(0.5, 'rgba(244, 63, 94, 0.32)');
  roseGrad.addColorStop(1, 'rgba(225, 29, 72, 0)');
  ctx.fillStyle = roseGrad;
  ctx.beginPath();
  ctx.arc(laCoreX, laCoreY - 10 + latiasHover, 19, 0, Math.PI * 2);
  ctx.fill();

  const laDrawn = pmdAnimator?.draw(ctx, 'latias', 'idle', 'down', laCoreX, laCoreY + latiasHover, tick);
  if (!laDrawn && latiasFallbackImg?.complete) {
    ctx.drawImage(latiasFallbackImg, laX - 13, laY - 20 + latiasHover, 42, 42);
  }

  // ── 5b. Contest Idol Viola (npc_char_5) & Starlight Coordinator Iris (npc_char_6) on stage wings ──
  const npcAnimFrame = contestParticles.length > 0 ? Math.floor(tick / 10) % 4 : 0;
  drawNpcCharacterOverworld(ctx, 'npc_char_5', 'right', npcAnimFrame, 2 * TILE_SIZE, 7 * TILE_SIZE, 1, false);
  drawNpcCharacterOverworld(ctx, 'npc_char_6', 'left', npcAnimFrame, 12 * TILE_SIZE, 7 * TILE_SIZE, 1, false);

  if (contestVisualState.ribbonsEarned >= 5) {
    const sp = tick * 0.1;
    const rx = 2.5 * TILE_SIZE;
    const ry = 12 * TILE_SIZE;
    ctx.fillStyle = '#fde047';
    ctx.fillRect(Math.round(rx + Math.cos(sp) * 14), Math.round(ry + Math.sin(sp) * 6), 2, 2);
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(Math.round(rx - Math.cos(sp) * 14), Math.round(ry - Math.sin(sp) * 6), 2, 2);
  }

  if (contestVisualState.claimableVip > 0 || contestVisualState.rhythmReady) {
    const isVip = contestVisualState.claimableVip > 0;
    const cueText = isVip ? 'VIP!' : 'DANCE!';
    const cueW = isVip ? 24 : 36;
    const cxCue = 12 * TILE_SIZE + 8;
    const cyCue = Math.round(7 * TILE_SIZE - 9 + Math.sin(tick * 0.14) * 1.5);
    ctx.fillStyle = isVip ? 'rgba(120, 53, 15, 0.94)' : 'rgba(131, 24, 67, 0.94)';
    ctx.fillRect(cxCue - Math.floor(cueW / 2), cyCue, cueW, 8);
    drawPixelText(ctx, cueText, cxCue, cyCue + 1, isVip ? '#fef08a' : '#fbcfe8', 1, 'center', '#0f172a');
  }

  // ── 6. Drifting Arena Stage Glitter & Camera Flash Sparkles ──
  for (let i = 0; i < 8; i++) {
    const sx = ((tick * 0.36 + i * 31) % (w - 32)) + 16;
    const sy = ((tick * 0.22 + i * 27) % (stageBottom + 36)) + stageTop;
    if ((tick + i * 11) % 30 < 18) {
      ctx.fillStyle = i % 3 === 0 ? C_GOLD_BEAM : i % 3 === 1 ? '#fbcfe8' : '#bae6fd';
      ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
    }
  }
  // Audience Camera Flashes along West & East Benches
  const flashPhase = tick % 90;
  if (flashPhase < 8) {
    const fx = flashPhase < 4 ? 3 * TILE_SIZE + 8 : 11 * TILE_SIZE + 12;
    const fy = 8 * TILE_SIZE - 1;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(fx - 2, fy, 5, 1);
    ctx.fillRect(fx, fy - 2, 1, 5);
  }

  // ── 7. Active Appeal Confetti & Floating Callout Banner ──
  for (let i = contestParticles.length - 1; i >= 0; i--) {
    const p = contestParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.03; // gentle confetti gravity
    p.life += 1;
    const alpha = Math.max(0, 1 - p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = alpha;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    if (p.life >= p.maxLife) {
      contestParticles.splice(i, 1);
    }
  }
  ctx.globalAlpha = 1;

  if (floatingContestBanner) {
    floatingContestBanner.y -= 0.35;
    floatingContestBanner.alpha -= 0.02;
    if (floatingContestBanner.alpha <= 0) {
      floatingContestBanner = null;
    } else {
      ctx.save();
      ctx.globalAlpha = Math.min(1, floatingContestBanner.alpha);
      drawPixelText(
        ctx,
        floatingContestBanner.text,
        Math.floor(midX),
        Math.floor(floatingContestBanner.y),
        floatingContestBanner.color,
        1,
        'center'
      );
      ctx.restore();
    }
  }

  // ── 8. Active UI Station Spotlight Bracket ──
  if (highlightedContestPropId) {
    const activeProp = CONTEST_PROPS.find((p) => p.id === highlightedContestPropId);
    if (activeProp) {
      const px = activeProp.x * TILE_SIZE;
      const py = activeProp.y * TILE_SIZE;
      const pw = activeProp.w * TILE_SIZE;
      const ph = activeProp.h * TILE_SIZE;
      const pulse = 0.55 + Math.sin(tick * 0.14) * 0.35;

      ctx.strokeStyle = `rgba(244, 114, 182, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(px - 1.5, py - 1.5, pw + 3, ph + 3);

      ctx.fillStyle = '#fde047';
      const corner = 5;
      ctx.fillRect(px - 2, py - 2, corner, 2);
      ctx.fillRect(px - 2, py - 2, 2, corner);
      ctx.fillRect(px + pw + 2 - corner, py - 2, corner, 2);
      ctx.fillRect(px + pw, py - 2, 2, corner);
      ctx.fillRect(px - 2, py + ph, corner, 2);
      ctx.fillRect(px - 2, py + ph + 2 - corner, 2, corner);
      ctx.fillRect(px + pw + 2 - corner, py + ph, corner, 2);
      ctx.fillRect(px + pw, py + ph + 2 - corner, 2, corner);

      const arrowX = Math.floor(px + pw / 2);
      const arrowY = Math.floor(Math.max(10, py - 6) + Math.sin(tick * 0.18) * 1.8);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(arrowX - 4, arrowY - 3, 8, 2);
      ctx.fillRect(arrowX - 3, arrowY - 1, 6, 2);
      ctx.fillRect(arrowX - 1, arrowY + 1, 2, 2);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(arrowX - 3, arrowY - 2, 6, 1.5);
      ctx.fillRect(arrowX - 2, arrowY - 0.5, 4, 1.5);
      ctx.fillRect(arrowX - 0.5, arrowY + 1, 1, 1);
    }
  }

  ctx.restore();
}
