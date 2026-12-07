import type { Dir } from './types';
import { TILE_SIZE } from './sprites';
import { drawNpcCharacterOverworld } from './npcCharacterSprites';
import { drawPixelText } from './devScene';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';
import { GARDEVOIR_IMAGE_SRC } from './gardevoirSprite';
import { CELEBI_IMAGE_SRC } from './celebiSprite';

let gardevoirFallbackImg: HTMLImageElement | null = null;
let celebiFallbackImg: HTMLImageElement | null = null;
if (typeof window !== 'undefined') {
  gardevoirFallbackImg = new Image();
  gardevoirFallbackImg.src = GARDEVOIR_IMAGE_SRC;
  celebiFallbackImg = new Image();
  celebiFallbackImg.src = CELEBI_IMAGE_SRC;
}

export const GARDEN_COLS = 15;
export const GARDEN_ROWS = 16;
export const GARDEN_SPAWN: { x: number; y: number; dir: Dir } = {
  x: 7,
  y: 14,
  dir: 'up',
};

// Architectural Palette — Botanical Berry Plantation & Sakura Conservatory
// Matches exterior renderBerryGardenGround & renderBerryGardenFoliage in townBackground.ts
const C_INK = '#1a2e05';          // Deep Botanical Canopy Outline
const C_WALL_TIMBER = '#3b1d0a';  // Cedar Greenhouse Beam & Bed Outline
const C_WOOD_MID = '#b4692c';     // Honey-Cedar Planter Rail
const C_WOOD_LIT = '#e09850';     // Sunlit Honey-Cedar Highlight
const C_LIMESTONE = '#ede6d8';    // Exterior Warm Limestone Promenade
const C_LIMESTONE_ALT = '#dfd5c3';// Alternating Limestone Paver
const C_LIMESTONE_RIM = '#e7decb';// Chamfered Sandstone Wall Border
const C_LIMESTONE_LINE = '#cfc5b4';// Paver Grout Line
const C_TURF_A = '#5fb03d';       // Lush Emerald Clover Orchard Turf
const C_TURF_B = '#539e33';       // Alternate Turf Patch
const C_TURF_GLINT = '#75c950';   // Sunlit Clover Highlight
const C_HEDGE_DEEP = '#14532d';   // Perimeter Boxwood Hedge Shadow
const C_HEDGE_MID = '#15803d';    // Perimeter Leafy Hedge Shrubs
const C_SOIL_DARK = '#5c3315';    // Moist Raised Bed Loam
const C_SOIL_FURROW = '#3e210c';  // Tilled Soil Furrow
const C_SKY_GLASS = '#38bdf8';    // Glasshouse Arched Skylight Glass
const C_SKY_LIT = '#bae6fd';      // Glass Specular Glint
const C_SAKURA_DEEP = '#db2777';  // Rich Cherry Blossom Canopy
const C_SAKURA_MID = '#f472b6';   // Pink Blossom Foliage
const C_SAKURA_LIT = '#fbcfe8';   // Blossom Petals Highlight
const C_GOLD = '#f59e0b';         // Golden Sun Medallion & Apiary Hive
const C_GOLD_LIT = '#fef08a';     // Sunlit Specular Sparkle

export const GARDEN_FRAME_BG = C_INK;

export const GARDEN_GARDEVOIR_TILE = { x: 5, y: 3 };
export const GARDEN_CELEBI_TILE = { x: 9, y: 3 };

export function isGardenNpcHit(tx: number, ty: number, worldX: number, worldY: number): 'gardevoir' | 'celebi' | null {
  const gCx = GARDEN_GARDEVOIR_TILE.x * TILE_SIZE + TILE_SIZE / 2;
  const gCy = GARDEN_GARDEVOIR_TILE.y * TILE_SIZE;
  if (
    (tx >= 4 && tx <= 5 && ty >= 2 && ty <= 3) ||
    Math.hypot(worldX - gCx, worldY - gCy) <= 20
  ) {
    return 'gardevoir';
  }
  const cCx = GARDEN_CELEBI_TILE.x * TILE_SIZE + TILE_SIZE / 2;
  const cCy = GARDEN_CELEBI_TILE.y * TILE_SIZE;
  if (
    (tx >= 9 && tx <= 10 && ty >= 2 && ty <= 3) ||
    Math.hypot(worldX - cCx, worldY - cCy) <= 20
  ) {
    return 'celebi';
  }
  return null;
}

export interface GardenProp {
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

export const GARDEN_PROPS: GardenProp[] = [
  {
    id: 'sakura-shrine',
    x: 6,
    y: 2,
    w: 3,
    h: 2,
    label: 'Sakura Spring',
    hideLabel: true,
    target: { type: 'event', name: 'sakura-shrine' },
  },
  {
    id: 'gardevoir',
    x: 5,
    y: 3,
    w: 1,
    h: 1,
    label: 'Gardevoir',
    labelLift: 0.9,
    target: { type: 'event', name: 'gardevoir' },
  },
  {
    id: 'celebi',
    x: 9,
    y: 3,
    w: 1,
    h: 1,
    label: 'Celebi',
    labelLift: 0.9,
    target: { type: 'event', name: 'celebi' },
  },
  {
    id: 'botanist-flora',
    x: 5,
    y: 3,
    w: 1,
    h: 1,
    label: 'Gardevoir',
    hideLabel: true,
    target: { type: 'event', name: 'gardevoir' },
  },
  {
    id: 'shaymin-npc',
    x: 9,
    y: 3,
    w: 1,
    h: 1,
    label: 'Celebi',
    hideLabel: true,
    target: { type: 'event', name: 'celebi' },
  },
  {
    id: 'plot-oran',
    x: 1,
    y: 4,
    w: 3,
    h: 2,
    label: 'NW Berry Bed',
    labelLift: 0.35,
    target: { type: 'event', name: 'plot-oran' },
  },
  {
    id: 'plot-sitrus',
    x: 11,
    y: 4,
    w: 3,
    h: 2,
    label: 'NE Berry Bed',
    labelLift: 0.35,
    target: { type: 'event', name: 'plot-sitrus' },
  },
  {
    id: 'plot-cheri',
    x: 1,
    y: 8,
    w: 3,
    h: 2,
    label: 'SW Berry Bed',
    labelLift: 0.35,
    target: { type: 'event', name: 'plot-cheri' },
  },
  {
    id: 'watering-well',
    x: 12,
    y: 8,
    w: 2,
    h: 2,
    label: 'Sprayduck Well',
    labelLift: 0.35,
    target: { type: 'event', name: 'watering-well' },
  },
  {
    id: 'botanical-desk',
    x: 2,
    y: 12,
    w: 2,
    h: 2,
    label: 'Poffin Table',
    labelLift: 0.35,
    target: { type: 'event', name: 'botanical-desk' },
  },
  {
    id: 'berry-blender',
    x: 10,
    y: 12,
    w: 3,
    h: 2,
    label: 'Berry Blender',
    labelLift: 0.35,
    target: { type: 'event', name: 'berry-blender' },
  },
  {
    id: 'aroma-lady',
    x: 9,
    y: 11,
    w: 1,
    h: 1,
    label: 'Aroma Lady Flora',
    hideLabel: true,
    target: { type: 'event', name: 'aroma-lady' },
  },
  {
    id: 'botanist-nora',
    x: 4,
    y: 7,
    w: 1,
    h: 1,
    label: 'Botanist Nora',
    labelLift: 0.75,
    target: { type: 'event', name: 'botanist-nora' },
  },
  {
    id: 'grower-hana',
    x: 10,
    y: 7,
    w: 1,
    h: 1,
    label: 'Grower Hana',
    labelLift: 0.75,
    target: { type: 'event', name: 'grower-hana' },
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
export const GARDEN_COLLISION = new Uint8Array(GARDEN_COLS * GARDEN_ROWS).fill(0);
const cIdx = (x: number, y: number) => y * GARDEN_COLS + x;

function markGardenSolid(x: number, y: number, w: number, h: number) {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const tx = x + dx;
      const ty = y + dy;
      if (tx >= 0 && tx < GARDEN_COLS && ty >= 0 && ty < GARDEN_ROWS) {
        GARDEN_COLLISION[cIdx(tx, ty)] = 1;
      }
    }
  }
}

// Perimeter Conservatory Walls & Hedgerows
for (let x = 0; x < GARDEN_COLS; x++) {
  GARDEN_COLLISION[cIdx(x, 0)] = 1;
  GARDEN_COLLISION[cIdx(x, 1)] = 1;
  GARDEN_COLLISION[cIdx(x, GARDEN_ROWS - 1)] = 1;
}
for (let y = 0; y < GARDEN_ROWS; y++) {
  GARDEN_COLLISION[cIdx(0, y)] = 1;
  GARDEN_COLLISION[cIdx(GARDEN_COLS - 1, y)] = 1;
}

// Clear south rose-vine wooden archway exit at (7, 15)
GARDEN_COLLISION[cIdx(7, GARDEN_ROWS - 1)] = 0;

// Solid Plantation Plots, Guardians & Corner Flora
markGardenSolid(1, 2, 1, 1);    // NW flowering camellia tree
markGardenSolid(13, 2, 1, 1);   // NE flowering camellia tree
markGardenSolid(5, 2, 5, 2);    // North Sanctuary: Gardevoir (5,3) + Sakura Spring (6..8,2..3) + Celebi (9,3)
markGardenSolid(1, 4, 3, 2);    // NW Raised Bed: Oran & Pecha Cultivars
markGardenSolid(11, 4, 3, 2);   // NE Raised Bed: Sitrus & Lum Trellis
markGardenSolid(1, 8, 3, 2);    // MW Raised Bed: Cheri & Leppa Orchard
markGardenSolid(12, 8, 2, 2);   // ME Sprayduck Spring Well & Wooden Water Trough
markGardenSolid(1, 13, 1, 1);   // SW conservatory blossom shrub
markGardenSolid(2, 12, 2, 2);   // SW Botanist Potting Bench & Compendium
markGardenSolid(10, 12, 3, 2);  // SE Hoenn Copper Berry Blender & Combee Apiary
markGardenSolid(13, 13, 1, 1);  // SE conservatory blossom shrub
markGardenSolid(9, 11, 1, 1);   // Aroma Lady Flora NPC
markGardenSolid(4, 7, 1, 1);    // Botanist Nora NPC
markGardenSolid(10, 7, 1, 1);   // Grower Hana NPC

interface GardenBurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface FloatingGardenBanner {
  text: string;
  y: number;
  alpha: number;
  color: string;
}

export interface LiveGardenPlotVisual {
  strainId: string;
  stage: 0 | 1 | 2 | 3;
  moisture: number;
  hasMulch?: boolean;
  hasSparkle?: boolean;
  hasVisitor?: boolean;
}

const STRAIN_BERRY_COLOR: Record<string, string> = {
  oran: '#38bdf8',
  pecha: '#f472b6',
  sitrus: '#facc15',
  lum: '#4ade80',
  cheri: '#ef4444',
  leppa: '#fb923c',
  kelpsy: '#06b6d4',
  liechi: '#f43f5e',
  salac: '#a3e635',
  starf: '#c084fc',
};

export interface GardenVisualState {
  climate: 'balanced' | 'drizzle' | 'sunbeam';
  hasSprinkler: boolean;
  hasRoyalHive: boolean;
  honeyReady: boolean;
  hasGuildClaim: boolean;
  mutationBeds: [boolean, boolean, boolean];
}

let gardenVisualState: GardenVisualState = {
  climate: 'balanced',
  hasSprinkler: false,
  hasRoyalHive: false,
  honeyReady: false,
  hasGuildClaim: false,
  mutationBeds: [false, false, false],
};

export function syncGardenVisualState(next: Partial<GardenVisualState>) {
  gardenVisualState = {
    ...gardenVisualState,
    ...next,
    mutationBeds: next.mutationBeds
      ? [Boolean(next.mutationBeds[0]), Boolean(next.mutationBeds[1]), Boolean(next.mutationBeds[2])]
      : gardenVisualState.mutationBeds,
  };
}

const gardenParticles: GardenBurstParticle[] = [];
let floatingGardenBanner: FloatingGardenBanner | null = null;
let highlightedGardenPropId: string | null = 'plot-oran';
let blenderSpinTimer = 0;

let liveGardenPlots: LiveGardenPlotVisual[] = [
  { strainId: 'oran', stage: 3, moisture: 90 },
  { strainId: 'sitrus', stage: 2, moisture: 75 },
  { strainId: 'cheri', stage: 3, moisture: 85 },
  { strainId: 'pecha', stage: 1, moisture: 70 },
  { strainId: 'lum', stage: 2, moisture: 80, hasMulch: true },
  { strainId: 'leppa', stage: 0, moisture: 60 },
];
let gardenVisualLoaded = false;

function ensureGardenPlotsLoaded() {
  if (gardenVisualLoaded || typeof window === 'undefined') return;
  gardenVisualLoaded = true;
  try {
    const raw = localStorage.getItem('zulfan_berry_garden_ds_v2') || localStorage.getItem('zulfan_berry_garden_ds_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.plots) && parsed.plots.length === 6) {
        liveGardenPlots = parsed.plots.map((p: LiveGardenPlotVisual) => ({
          strainId: p.strainId || 'oran',
          stage: (p.stage ?? 0) as 0 | 1 | 2 | 3,
          moisture: typeof p.moisture === 'number' ? p.moisture : 60,
          hasMulch: Boolean(p.hasMulch),
          hasSparkle: Boolean(p.hasSparkle),
          hasVisitor: Boolean(p.hasVisitor),
        }));
      }
    }
  } catch {
    // ignore storage errors
  }
}

export function syncGardenPlotsVisual(plots: LiveGardenPlotVisual[]) {
  if (!Array.isArray(plots) || plots.length !== 6) return;
  gardenVisualLoaded = true;
  liveGardenPlots = plots.map((p) => ({
    strainId: p.strainId || 'oran',
    stage: p.stage,
    moisture: p.moisture,
    hasMulch: Boolean(p.hasMulch),
    hasSparkle: Boolean(p.hasSparkle),
    hasVisitor: Boolean(p.hasVisitor),
  }));
}

export function triggerWateringSplash(plotIdx?: number) {
  const bedCenters = [
    { x: 2.5 * TILE_SIZE, y: 4.5 * TILE_SIZE },
    { x: 12.5 * TILE_SIZE, y: 4.5 * TILE_SIZE },
    { x: 2.5 * TILE_SIZE, y: 8.5 * TILE_SIZE },
    { x: 2.5 * TILE_SIZE, y: 5.3 * TILE_SIZE },
    { x: 12.5 * TILE_SIZE, y: 5.3 * TILE_SIZE },
    { x: 2.5 * TILE_SIZE, y: 9.3 * TILE_SIZE },
  ];
  const targets = typeof plotIdx === 'number' && bedCenters[plotIdx] ? [bedCenters[plotIdx]] : [bedCenters[0], bedCenters[1], bedCenters[2]];
  for (const t of targets) {
    for (let i = 0; i < 10; i++) {
      gardenParticles.push({
        x: t.x + (Math.random() - 0.5) * 32,
        y: t.y - 4 + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 1.1,
        vy: -0.9 - Math.random() * 1.1,
        color: i % 2 === 0 ? '#38bdf8' : '#bae6fd',
        size: 2,
        life: 0,
        maxLife: 22 + Math.random() * 10,
      });
    }
  }
}

export function setHighlightedGardenStation(propId: string | null) {
  highlightedGardenPropId = propId;
}

export function triggerBlenderSpinAnimation(rpm = 3600) {
  blenderSpinTimer = Math.min(120, Math.max(48, Math.round(rpm / 45)));
  const bx = 10 * TILE_SIZE + 13;
  const by = 12 * TILE_SIZE + 14;
  const colors = ['#facc15', '#f472b6', '#38bdf8', '#4ade80', '#fb923c'];
  for (let i = 0; i < 16; i++) {
    const angle = (Math.PI * 2 * i) / 16 + Math.random() * 0.2;
    const spd = 0.8 + Math.random() * 1.4;
    gardenParticles.push({
      x: bx,
      y: by,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 0.6,
      color: colors[i % colors.length],
      size: 2,
      life: 0,
      maxLife: 28 + Math.random() * 14,
    });
  }
}

export function triggerGardenHarvestAnimation(
  text = 'FRESH BERRIES HARVESTED! 🍇',
  color = '#fde047'
) {
  floatingGardenBanner = {
    text,
    y: 7.5 * TILE_SIZE,
    alpha: 1.3,
    color,
  };

  const palette = ['#38bdf8', '#f472b6', '#facc15', '#4ade80', '#fb7185', color];
  for (let i = 0; i < 28; i++) {
    const angle = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.3;
    const speed = 0.6 + Math.random() * 1.8;
    gardenParticles.push({
      x: 7.5 * TILE_SIZE + (Math.random() - 0.5) * 44,
      y: 8.5 * TILE_SIZE + (Math.random() - 0.5) * 28,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.5,
      color: palette[i % palette.length],
      size: i % 3 === 0 ? 3 : 2,
      life: 0,
      maxLife: 38 + Math.random() * 18,
    });
  }
}

function drawBlossomPlanter(ctx: CanvasRenderingContext2D, x: number, y: number, flowerColor: string) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.fillRect(x + 2, y + 13, 12, 3);
  ctx.fillStyle = C_WALL_TIMBER;
  ctx.fillRect(x + 3, y + 8, 10, 7);
  ctx.fillStyle = C_WOOD_MID;
  ctx.fillRect(x + 4, y + 9, 8, 5);
  ctx.fillStyle = C_HEDGE_DEEP;
  ctx.beginPath();
  ctx.arc(x + 8, y + 4, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_HEDGE_MID;
  ctx.beginPath();
  ctx.arc(x + 7, y + 2, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = flowerColor;
  ctx.fillRect(x + 4, y + 1, 2.5, 2.5);
  ctx.fillRect(x + 10, y + 3, 2.5, 2.5);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(x + 7, y + 5, 2, 2);
}

/**
 * Procedural static background renderer for Botanical Berry Plantation & Sakura Conservatory (15×16)
 */
export function createGardenBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = GARDEN_COLS * TILE_SIZE;
  canvas.height = GARDEN_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d')!;
  const W = canvas.width;
  const H = canvas.height;
  const midX = Math.floor(W / 2);

  // ── 1. Lush Orchard Clover Turf & Cross-Shaped Warm Limestone Promenade ──
  for (let y = 2; y < GARDEN_ROWS - 1; y++) {
    for (let x = 1; x < GARDEN_COLS - 1; x++) {
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const isAlt = (x + y) % 2 === 0;
      const onCentralAisle = x >= 6 && x <= 8 && y >= 4;
      const onCrossWalk = (y === 6 || y === 10) && x >= 1 && x <= 13;
      const onSideWalk = (x === 4 || x === 10) && y >= 4 && y <= 11;

      if (onCentralAisle || onCrossWalk || onSideWalk) {
        ctx.fillStyle = isAlt ? C_LIMESTONE : C_LIMESTONE_ALT;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.fillRect(px, py, TILE_SIZE - 1, 1);
        ctx.fillRect(px, py, 1, TILE_SIZE - 1);
        ctx.fillStyle = C_LIMESTONE_LINE;
        ctx.fillRect(px, py + 15, TILE_SIZE, 1);
        ctx.fillRect(px + 15, py, 1, TILE_SIZE);
      } else {
        ctx.fillStyle = isAlt ? C_TURF_A : C_TURF_B;
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = C_TURF_GLINT;
        ctx.fillRect(px + 3, py + 4, 2, 2);
        ctx.fillRect(px + 11, py + 10, 2, 2);
        if ((y * 5 + x * 11) % 6 === 0) {
          ctx.fillStyle = C_SAKURA_LIT;
          ctx.fillRect(px + 7, py + 6, 2, 2);
        }
      }
    }
  }

  // Sunbeams cascading down from Glasshouse North Skylights
  ctx.fillStyle = 'rgba(254, 249, 195, 0.09)';
  ctx.fillRect(1 * TILE_SIZE + 4, 2 * TILE_SIZE, 3 * TILE_SIZE - 8, 2 * TILE_SIZE);
  ctx.fillRect(11 * TILE_SIZE + 4, 2 * TILE_SIZE, 3 * TILE_SIZE - 8, 2 * TILE_SIZE);

  // ── 2. Central Golden Floral Sun Medallion Plaza (y: 7..10, walkable!) ──
  const plazaCX = 7.5 * TILE_SIZE;
  const plazaCY = 8.5 * TILE_SIZE;
  ctx.fillStyle = C_LIMESTONE_ALT;
  ctx.beginPath();
  ctx.arc(plazaCX, plazaCY, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C_LIMESTONE_LINE;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Golden Sun Medallion matching exterior renderBerryGardenGround
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.arc(plazaCX, plazaCY, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(plazaCX, plazaCY, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C_GOLD;
  ctx.beginPath();
  ctx.arc(plazaCX, plazaCY, 7, 0, Math.PI * 2);
  ctx.fill();
  // Sunburst compass petals
  ctx.fillStyle = C_GOLD;
  for (let a = 0; a < 8; a++) {
    const rad = (Math.PI / 4) * a;
    const tx = plazaCX + Math.cos(rad) * 10.5;
    const ty = plazaCY + Math.sin(rad) * 10.5;
    ctx.fillRect(Math.round(tx - 1), Math.round(ty - 1), 2, 2);
  }

  // ── 3. North Botanical Glasshouse Conservatory Wall (y: 0..1) ──
  ctx.fillStyle = C_WALL_TIMBER;
  ctx.fillRect(0, 0, W, 2 * TILE_SIZE);
  ctx.fillStyle = C_WOOD_MID;
  ctx.fillRect(16, 2, W - 32, 2 * TILE_SIZE - 6);

  // Glasshouse Arched Windows across Left & Right Conservatory Bays
  for (const gx of [
    1 * TILE_SIZE + 4, 2 * TILE_SIZE + 8, 3 * TILE_SIZE + 12,
    10 * TILE_SIZE + 4, 11 * TILE_SIZE + 8, 12 * TILE_SIZE + 12,
  ]) {
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(gx, 5, 16, 20);
    ctx.fillStyle = C_SKY_GLASS;
    ctx.fillRect(gx + 1, 6, 14, 18);
    ctx.fillStyle = C_SKY_LIT;
    ctx.fillRect(gx + 2, 7, 4, 10);
    ctx.fillRect(gx + 8, 12, 4, 9);
  }

  // Cedar Trellis Beams & Cream-Limestone Plinth Molding
  ctx.fillStyle = C_LIMESTONE_RIM;
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE - 5, W - 2 * TILE_SIZE, 3);
  ctx.fillStyle = C_WALL_TIMBER;
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE - 2, W - 2 * TILE_SIZE, 2);

  // Hanging Flower Baskets under Skylights
  for (const bx of [2 * TILE_SIZE, 4 * TILE_SIZE, 10 * TILE_SIZE + 2, 12 * TILE_SIZE + 2]) {
    ctx.fillStyle = C_WALL_TIMBER;
    ctx.fillRect(bx + 3, 18, 10, 5);
    ctx.fillStyle = C_HEDGE_MID;
    ctx.fillRect(bx + 1, 15, 14, 4);
    ctx.fillStyle = C_SAKURA_MID;
    ctx.fillRect(bx + 2, 14, 3, 3);
    ctx.fillRect(bx + 10, 14, 3, 3);
    ctx.fillStyle = C_GOLD_LIT;
    ctx.fillRect(bx + 6, 15, 3, 2);
  }

  // Center Carved Conservatory Plaque ("BERRY GARDEN")
  const signW = 5 * TILE_SIZE - 4;
  const signH = 18;
  const signX = 5 * TILE_SIZE + 2;
  const signY = 4;
  ctx.fillStyle = C_INK;
  ctx.fillRect(signX - 1, signY - 1, signW + 2, signH + 2);
  ctx.fillStyle = C_HEDGE_DEEP;
  ctx.fillRect(signX, signY, signW, signH);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(signX + 1, signY + 1, signW - 2, 1);
  ctx.fillRect(signX + 1, signY + signH - 2, signW - 2, 1);
  drawPixelText(ctx, 'BERRY GARDEN', midX, signY + 6, '#fefce8', 1, 'center', '#142914');

  // ── 4. Side & South Limestone/Boxwood Perimeter Enclosure + Rose-Vine Wooden Archway ──
  ctx.fillStyle = C_HEDGE_DEEP;
  ctx.fillRect(0, 0, TILE_SIZE, H);
  ctx.fillRect(W - TILE_SIZE, 0, TILE_SIZE, H);
  ctx.fillRect(0, (GARDEN_ROWS - 1) * TILE_SIZE, W, TILE_SIZE);

  // Chamfered sandstone border edge lining interior lawn
  ctx.fillStyle = C_LIMESTONE_RIM;
  ctx.fillRect(TILE_SIZE - 3, 6, 2, H - 22);
  ctx.fillRect(W - TILE_SIZE + 1, 6, 2, H - 22);

  // Alternating flowering boxwood shrubs around West, East & South perimeter
  for (let y = 2; y < GARDEN_ROWS - 1; y++) {
    ctx.fillStyle = C_HEDGE_MID;
    ctx.fillRect(2, y * TILE_SIZE + 2, 11, 12);
    ctx.fillRect(W - 13, y * TILE_SIZE + 2, 11, 12);
    ctx.fillStyle = y % 2 === 0 ? C_SAKURA_MID : C_GOLD_LIT;
    ctx.fillRect(5, y * TILE_SIZE + 5, 3, 3);
    ctx.fillRect(W - 10, y * TILE_SIZE + 7, 3, 3);
  }
  for (let x = 1; x < GARDEN_COLS - 1; x++) {
    if (x >= 6 && x <= 8) continue;
    ctx.fillStyle = C_HEDGE_MID;
    ctx.fillRect(x * TILE_SIZE + 2, (GARDEN_ROWS - 1) * TILE_SIZE + 2, 12, 12);
    ctx.fillStyle = x % 2 === 0 ? C_SAKURA_LIT : C_GOLD_LIT;
    ctx.fillRect(x * TILE_SIZE + 5, (GARDEN_ROWS - 1) * TILE_SIZE + 5, 3, 3);
  }

  // Rose-Vine Wooden Garden Archway at South Entrance (cols 6..8, row 15)
  const archX = 6 * TILE_SIZE + 2;
  const archW = 3 * TILE_SIZE - 4;
  const archY = (GARDEN_ROWS - 1) * TILE_SIZE;
  ctx.fillStyle = C_LIMESTONE;
  ctx.fillRect(archX, archY, archW, TILE_SIZE);
  ctx.fillStyle = C_WALL_TIMBER;
  ctx.fillRect(archX, archY + 1, 5, TILE_SIZE - 2);
  ctx.fillRect(archX + archW - 5, archY + 1, 5, TILE_SIZE - 2);
  ctx.fillStyle = C_HEDGE_MID;
  ctx.fillRect(archX + 5, archY + 2, archW - 10, 12);
  ctx.fillStyle = C_SAKURA_MID;
  ctx.fillRect(archX + 8, archY + 3, 4, 3);
  ctx.fillRect(archX + archW - 12, archY + 3, 4, 3);
  ctx.fillStyle = '#142914';
  ctx.fillRect(archX + 6, archY + 5, archW - 12, 7);
  drawPixelText(ctx, 'EXIT', midX, archY + 6, '#fefce8', 1, 'center', '#071207');

  // ── 5. Center North: Ancient Sakura Mother Tree & Crystal Spring (x: 5..9, y: 2..3) ──
  drawSakuraSpringSanctuary(ctx, 5 * TILE_SIZE, 2 * TILE_SIZE, 5 * TILE_SIZE, 2 * TILE_SIZE);

  // ── 6. NW Plot (1..3, 4..5): Oran (Blue) & Pecha (Pink) Cultivars ──
  drawBerryPlanterBed(ctx, 1 * TILE_SIZE, 4 * TILE_SIZE, 3 * TILE_SIZE, 2 * TILE_SIZE, '#38bdf8', C_SAKURA_MID, 'ORAN');

  // ── 7. NE Plot (11..13, 4..5): Sitrus (Gold) & Lum (Emerald) + Blossom Trellis ──
  drawBerryPlanterBed(ctx, 11 * TILE_SIZE, 4 * TILE_SIZE, 3 * TILE_SIZE, 2 * TILE_SIZE, '#facc15', '#4ade80', 'SITRUS', true);

  // ── 8. MW Plot (1..3, 8..9): Cheri (Ruby) & Leppa (Sunset Orange) Bed ──
  drawBerryPlanterBed(ctx, 1 * TILE_SIZE, 8 * TILE_SIZE, 3 * TILE_SIZE, 2 * TILE_SIZE, '#ef4444', '#fb923c', 'CHERI');

  // ── 9. ME Station (12..13, 8..9): Sprayduck Spring Well & Wooden Water Trough ──
  drawSprayduckWellStation(ctx, 12 * TILE_SIZE, 8 * TILE_SIZE, 2 * TILE_SIZE, 2 * TILE_SIZE);

  // ── 10. SW Station (2..3, 12..13): Botanist Potting Bench & Compendium Board ──
  drawPottingBenchStation(ctx, 2 * TILE_SIZE, 12 * TILE_SIZE, 2 * TILE_SIZE, 2 * TILE_SIZE);

  // ── 11. SE Station (10..12, 12..13): Copper Berry Blender & Combee Apiary ──
  drawBerryBlenderApiary(ctx, 10 * TILE_SIZE, 12 * TILE_SIZE, 3 * TILE_SIZE, 2 * TILE_SIZE);

  // ── 12. Four Corner Botanical Blossom Shrubs (Non-overlapping) ──
  drawBlossomPlanter(ctx, 1 * TILE_SIZE, 2 * TILE_SIZE, C_SAKURA_MID);
  drawBlossomPlanter(ctx, 13 * TILE_SIZE, 2 * TILE_SIZE, C_GOLD_LIT);
  drawBlossomPlanter(ctx, 1 * TILE_SIZE, 13 * TILE_SIZE, C_SAKURA_LIT);
  drawBlossomPlanter(ctx, 13 * TILE_SIZE, 13 * TILE_SIZE, C_SAKURA_MID);

  return canvas;
}

function drawSakuraSpringSanctuary(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  // Chamfered mossy stone sanctuary terrace
  ctx.fillStyle = '#57534e';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#a8a29e';
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  ctx.fillStyle = C_TURF_A;
  ctx.fillRect(x + 4, y + 4, w - 8, h - 8);

  const cx = x + Math.floor(w / 2);
  // Ancient Sakura Tree Trunk at center
  ctx.fillStyle = '#5c2d16';
  ctx.fillRect(cx - 5, y + 3, 10, 14);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(cx - 3, y + 3, 4, 14);

  // Broad Pink Cherry Blossom Canopy Crown
  ctx.fillStyle = C_SAKURA_DEEP;
  ctx.fillRect(cx - 20, y - 4, 40, 12);
  ctx.fillStyle = C_SAKURA_MID;
  ctx.fillRect(cx - 18, y - 6, 36, 11);
  ctx.fillStyle = C_SAKURA_LIT;
  ctx.fillRect(cx - 14, y - 5, 11, 5);
  ctx.fillRect(cx + 3, y - 4, 11, 5);

  // Crystal Spring Water Basin below tree
  ctx.fillStyle = '#78716c';
  ctx.fillRect(cx - 11, y + 17, 22, 13);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(cx - 9, y + 19, 18, 9);
  ctx.fillStyle = C_SKY_GLASS;
  ctx.fillRect(cx - 8, y + 20, 16, 7);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(cx - 5, y + 22, 5, 2);
}

function drawBerryPlanterBed(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  berryColorA: string,
  berryColorB: string,
  signLabel: string,
  withTrellis = false
) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(x + 2, y + 3, w, h - 1);

  // Exterior-Matched Honey-Cedar Frame (#3b1d0a / #b4692c / #e09850)
  ctx.fillStyle = C_WALL_TIMBER;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C_WOOD_MID;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = C_WOOD_LIT;
  ctx.fillRect(x + 1, y + 1, w - 2, 2);

  // Moist Soil & Tilled Furrows
  ctx.fillStyle = C_SOIL_DARK;
  ctx.fillRect(x + 3, y + 4, w - 6, h - 7);
  ctx.fillStyle = C_SOIL_FURROW;
  for (let fy = y + 6; fy < y + h - 5; fy += 5) {
    ctx.fillRect(x + 5, fy, w - 10, 2);
  }

  // Optional Wooden Garden Trellis (echoing NE Bed in exterior)
  if (withTrellis) {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 4, y - 1, w - 8, 2);
    ctx.fillRect(x + 6, y - 2, 2, 5);
    ctx.fillRect(x + w - 8, y - 2, 2, 5);
  }

  // Mini cream sign badge (dynamic crops render live in renderGardenAnimations)
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 2, y + h - 5, 11, 4);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 3, y + h - 4, 9, 2);
  void berryColorA;
  void berryColorB;
  void signLabel;
}

function drawSprayduckWellStation(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  ctx.fillRect(x + 2, y + 3, w, h - 1);

  // Mossy Limestone Base Patio
  ctx.fillStyle = '#57534e';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C_LIMESTONE;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);

  // Left: Stone Spring Well with Blue Water & Wooden Overhead Bucket Bar
  ctx.fillStyle = '#78716c';
  ctx.fillRect(x + 2, y + 8, 16, 16);
  ctx.fillStyle = '#a8a29e';
  ctx.fillRect(x + 3, y + 9, 14, 14);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 5, y + 11, 10, 9);
  ctx.fillStyle = C_SKY_LIT;
  ctx.fillRect(x + 6, y + 12, 4, 2);
  // Roof posts & tiny cedar canopy over well
  ctx.fillStyle = C_WALL_TIMBER;
  ctx.fillRect(x + 2, y + 2, 2, 8);
  ctx.fillRect(x + 16, y + 2, 2, 8);
  ctx.fillStyle = C_WOOD_MID;
  ctx.fillRect(x + 1, y + 1, 18, 4);

  // Right: Iconic Yellow Sprayduck Watering Can + Timber Water Barrel
  ctx.fillStyle = C_WALL_TIMBER;
  ctx.fillRect(x + 20, y + 14, 10, 12);
  ctx.fillStyle = C_WOOD_MID;
  ctx.fillRect(x + 21, y + 15, 8, 10);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 21, y + 5, 8, 6);
  ctx.fillStyle = '#fb923c';
  ctx.fillRect(x + 29, y + 7, 2, 2);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x + 24, y + 7, 1.5, 1.5);
}

function drawPottingBenchStation(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  ctx.fillRect(x + 2, y + 3, w, h - 1);

  ctx.fillStyle = C_WALL_TIMBER;
  ctx.fillRect(x, y + 4, w, h - 4);
  ctx.fillStyle = C_WOOD_MID;
  ctx.fillRect(x + 1, y + 5, w - 2, h - 6);
  ctx.fillStyle = C_WOOD_LIT;
  ctx.fillRect(x + 1, y + 5, w - 2, 6);

  // Open Botanical Compendium Guidebook & Seed Pouches on Bench
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 4, y + 6, 10, 7);
  ctx.fillStyle = C_SAKURA_DEEP;
  ctx.fillRect(x + 4, y + 6, 4, 7);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 17, y + 6, 5, 6);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 23, y + 6, 5, 6);

  const plaqueX = Math.round(x + w / 2 - 15);
  ctx.fillStyle = '#271409';
  ctx.fillRect(plaqueX, y + 18, 30, 7);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(plaqueX, y + 17, 30, 1);
  drawPixelText(ctx, 'POFFIN', x + w / 2, y + 19, '#fefce8', 1, 'center', '#140a04');
}

function drawBerryBlenderApiary(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.fillRect(x + 2, y + 3, w, h - 1);

  ctx.fillStyle = C_WALL_TIMBER;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);

  // Left: Copper Berry Blender Barrel
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 5, y + 6, 16, 18);
  ctx.fillStyle = C_GOLD;
  ctx.fillRect(x + 7, y + 8, 12, 12);
  ctx.fillStyle = C_GOLD_LIT;
  ctx.fillRect(x + 12, y + 9, 2, 10);
  ctx.fillRect(x + 8, y + 13, 10, 2);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x + 12, y + 13, 2, 2);

  // Right: Tiered Golden Combee Honey Apiary Hive + Berry Jam Jars
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + 27, y + 5, 14, 12);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(x + 28, y + 6, 12, 3);
  ctx.fillRect(x + 28, y + 10, 12, 3);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 33, y + 13, 3, 3);

  const jarColors = ['#38bdf8', C_SAKURA_MID, '#4ade80'];
  jarColors.forEach((jc, idx) => {
    const jx = x + 26 + idx * 6;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(jx, y + 20, 4, 2);
    ctx.fillStyle = jc;
    ctx.fillRect(jx, y + 22, 4, 5);
  });
}

/**
 * Dynamic frame-by-frame animations for the Botanical Berry Plantation (/garden)
 */
export function renderGardenAnimations(ctx: CanvasRenderingContext2D, tick: number, pmdAnimator?: PokemonPMDAnimator) {
  ctx.save();

  // ── 1. Gardevoir (Psychic/Fairy Sakura Sanctuary Guardian) at (5, 3) ──
  const gdX = GARDEN_GARDEVOIR_TILE.x * TILE_SIZE;
  const gdY = GARDEN_GARDEVOIR_TILE.y * TILE_SIZE;
  const gdCoreX = gdX + 8;
  const gdCoreY = gdY + 16;

  ctx.fillStyle = 'rgba(20, 25, 30, 0.35)';
  ctx.beginPath();
  ctx.ellipse(gdCoreX, gdCoreY, 11, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const fairyPulse = 0.32 + Math.sin(tick * 0.09) * 0.14;
  const fairyGrad = ctx.createRadialGradient(gdCoreX, gdCoreY - 10, 2, gdCoreX, gdCoreY - 10, 18);
  fairyGrad.addColorStop(0, `rgba(251, 207, 232, ${fairyPulse + 0.3})`);
  fairyGrad.addColorStop(0.45, `rgba(244, 114, 182, ${fairyPulse + 0.1})`);
  fairyGrad.addColorStop(0.8, `rgba(192, 132, 252, ${fairyPulse * 0.6})`);
  fairyGrad.addColorStop(1, 'rgba(147, 51, 234, 0)');
  ctx.fillStyle = fairyGrad;
  ctx.beginPath();
  ctx.arc(gdCoreX, gdCoreY - 10, 18, 0, Math.PI * 2);
  ctx.fill();

  if (tick % 18 < 11) {
    ctx.fillStyle = C_SAKURA_LIT;
    ctx.fillRect(gdCoreX + Math.sin(tick * 0.22) * 11, gdCoreY - 14 + Math.cos(tick * 0.22) * 6, 1.5, 1.5);
    ctx.fillStyle = C_SAKURA_MID;
    ctx.fillRect(gdCoreX - 6 + Math.cos(tick * 0.18) * 9, gdCoreY - 7 - (tick % 8), 1.5, 1.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(gdCoreX + 4 + Math.sin(tick * 0.28) * 8, gdCoreY - 16 - (tick % 6), 1.5, 1.5);
  }

  const gdDrawn = pmdAnimator?.draw(ctx, 'gardevoir', 'idle', 'down', gdCoreX, gdCoreY, tick);
  if (!gdDrawn && gardevoirFallbackImg?.complete) {
    ctx.drawImage(gardevoirFallbackImg, gdX - 16, gdY - 24, 48, 48);
  }

  // ── 2. Celebi (Voice of the Forest & Time Guardian) at (9, 3) ──
  const cbX = GARDEN_CELEBI_TILE.x * TILE_SIZE;
  const cbY = GARDEN_CELEBI_TILE.y * TILE_SIZE;
  const cbCoreX = cbX + 8;
  const cbCoreY = cbY + 16;
  const floatBob = Math.sin(tick * 0.08) * 1.8;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
  ctx.beginPath();
  ctx.ellipse(cbCoreX, cbCoreY, 10 - floatBob * 0.4, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  const timePulse = 0.32 + Math.sin(tick * 0.09) * 0.14;
  const timeGrad = ctx.createRadialGradient(cbCoreX, cbCoreY - 10 + floatBob, 2, cbCoreX, cbCoreY - 10 + floatBob, 18);
  timeGrad.addColorStop(0, `rgba(254, 240, 138, ${timePulse + 0.3})`);
  timeGrad.addColorStop(0.45, `rgba(74, 222, 128, ${timePulse + 0.15})`);
  timeGrad.addColorStop(0.8, `rgba(34, 197, 94, ${timePulse * 0.6})`);
  timeGrad.addColorStop(1, 'rgba(21, 128, 61, 0)');
  ctx.fillStyle = timeGrad;
  ctx.beginPath();
  ctx.arc(cbCoreX, cbCoreY - 10 + floatBob, 18, 0, Math.PI * 2);
  ctx.fill();

  if (tick % 18 < 11) {
    ctx.fillStyle = C_GOLD_LIT;
    ctx.fillRect(cbCoreX + Math.sin(tick * 0.24) * 11, cbCoreY - 15 + Math.cos(tick * 0.24) * 7 + floatBob, 1.5, 1.5);
    ctx.fillStyle = '#86efac';
    ctx.fillRect(cbCoreX - 6 + Math.cos(tick * 0.18) * 10, cbCoreY - 7 - (tick % 8) + floatBob, 1.5, 1.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cbCoreX + 4 + Math.sin(tick * 0.3) * 8, cbCoreY - 16 - (tick % 7) + floatBob, 1.5, 1.5);
  }

  const cbDrawn = pmdAnimator?.draw(ctx, 'celebi', 'idle', 'down', cbCoreX, cbCoreY + floatBob, tick);
  if (!cbDrawn && celebiFallbackImg?.complete) {
    ctx.drawImage(celebiFallbackImg, cbX - 16, cbY - 24 + floatBob, 48, 48);
  }

  // ── 2b. Botanist Nora (npc_char_32) & Berry Grower Hana (npc_char_9) tending Conservatory Beds ──
  drawNpcCharacterOverworld(ctx, 'npc_char_32', 'right', 0, 4 * TILE_SIZE, 7 * TILE_SIZE, 1, false);
  drawNpcCharacterOverworld(ctx, 'npc_char_9', 'left', 0, 10 * TILE_SIZE, 7 * TILE_SIZE, 1, false);

  if (gardenVisualState.mutationBeds.some(Boolean)) {
    const nx = 4 * TILE_SIZE + 8;
    const ny = 6 * TILE_SIZE + 10 + Math.sin(tick * 0.14) * 1.2;
    ctx.fillStyle = tick % 24 < 12 ? '#e879f9' : '#facc15';
    ctx.fillRect(nx - 2, ny, 4, 1.5);
    ctx.fillRect(nx - 0.75, ny - 1.25, 1.5, 4);
  }

  if (gardenVisualState.hasGuildClaim) {
    const gx = 10 * TILE_SIZE + 8;
    const gy = 6 * TILE_SIZE + 2 + Math.sin(tick * 0.2) * 1.5;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(gx - 12, gy, 24, 8);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(gx - 11, gy + 1, 22, 6);
    drawPixelText(ctx, 'GUILD!', gx, gy + 2, '#fef9c3', 1, 'center');
  }

  // ── 3. Sparkling Spring Water Ripple inside Center Basin (7.5, 3.5) ──
  const rippleR = 3 + ((tick % 40) / 40) * 6;
  const rippleAlpha = (1 - (tick % 40) / 40) * 0.7;
  ctx.strokeStyle = `rgba(224, 242, 254, ${rippleAlpha})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(7.5 * TILE_SIZE, 3.5 * TILE_SIZE, rippleR, 0, Math.PI * 2);
  ctx.stroke();

  // ── 4. Live Dynamic 6-Plot Berry Crops across the 3 Cedar Raised Beds ──
  ensureGardenPlotsLoaded();
  const plotRows: Array<{ bedX: number; rowY: number; plotIdx: number }> = [
    { bedX: 1 * TILE_SIZE, rowY: 4 * TILE_SIZE + 5, plotIdx: 0 },   // Plot #1 (NW Top)
    { bedX: 11 * TILE_SIZE, rowY: 4 * TILE_SIZE + 5, plotIdx: 1 },  // Plot #2 (NE Top)
    { bedX: 1 * TILE_SIZE, rowY: 8 * TILE_SIZE + 5, plotIdx: 2 },   // Plot #3 (SW Top)
    { bedX: 1 * TILE_SIZE, rowY: 4 * TILE_SIZE + 16, plotIdx: 3 },  // Plot #4 (NW Bottom)
    { bedX: 11 * TILE_SIZE, rowY: 4 * TILE_SIZE + 16, plotIdx: 4 }, // Plot #5 (NE Bottom)
    { bedX: 1 * TILE_SIZE, rowY: 8 * TILE_SIZE + 16, plotIdx: 5 },  // Plot #6 (SW Bottom)
  ];

  for (const pr of plotRows) {
    const plot = liveGardenPlots[pr.plotIdx];
    if (!plot) continue;
    const berryColor = STRAIN_BERRY_COLOR[plot.strainId] || '#38bdf8';

    // Moist soil darkening & Rich Mulch nutrient flecks per row
    ctx.fillStyle = plot.moisture >= 65 ? '#3d1f0a' : '#6c3f1d';
    ctx.fillRect(pr.bedX + 4, pr.rowY + 1, 3 * TILE_SIZE - 8, 9);
    if (plot.hasMulch) {
      ctx.fillStyle = '#65a30d';
      ctx.fillRect(pr.bedX + 6, pr.rowY + 8, 2, 1);
      ctx.fillRect(pr.bedX + 22, pr.rowY + 7, 2, 1);
      ctx.fillRect(pr.bedX + 36, pr.rowY + 8, 2, 1);
    }

    const cols = [pr.bedX + 6, pr.bedX + 19, pr.bedX + 32];
    const shakeX = plot.hasVisitor && plot.stage === 3 ? Math.sin(tick * 0.48 + pr.plotIdx) * 1.4 : 0;

    if (plot.stage === 1) {
      // Stage 1: Cute swaying pixel sprouts
      cols.forEach((bx, cIdx) => {
        const sway = Math.sin(tick * 0.1 + pr.plotIdx + cIdx) * 0.6;
        ctx.fillStyle = '#15803d';
        ctx.fillRect(bx + 4, pr.rowY + 5, 2, 4);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(bx + 2 + sway, pr.rowY + 4, 3, 2);
        ctx.fillRect(bx + 5 + sway, pr.rowY + 3, 3, 2);
      });
    } else if (plot.stage === 2) {
      // Stage 2: Leafy blooming bushes with tiny white/tinted buds
      cols.forEach((bx, cIdx) => {
        const sway = Math.sin(tick * 0.08 + pr.plotIdx + cIdx) * 0.5;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.fillRect(bx + 1, pr.rowY + 8, 8, 2);
        ctx.fillStyle = C_HEDGE_MID;
        ctx.fillRect(bx + 1, pr.rowY + 3, 8, 6);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(bx + 2 + sway, pr.rowY + 2, 6, 5);
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(bx + 3 + sway, pr.rowY + 3, 2, 2);
        ctx.fillStyle = berryColor;
        ctx.fillRect(bx + 6 + sway, pr.rowY + 4, 1.5, 1.5);
      });
    } else if (plot.stage === 3) {
      // Stage 3: Lush full berry trees bursting with exact strain-colored fruit + sparkles
      cols.forEach((bx, cIdx) => {
        const ox = bx + shakeX;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(ox + 1, pr.rowY + 9, 8, 2);
        ctx.fillStyle = C_HEDGE_MID;
        ctx.fillRect(ox, pr.rowY + 2, 10, 8);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(ox + 1, pr.rowY + 1, 8, 6);
        ctx.fillStyle = '#86efac';
        ctx.fillRect(ox + 2, pr.rowY + 2, 3, 2);
        ctx.fillStyle = berryColor;
        ctx.fillRect(ox + 1, pr.rowY + 5, 3, 3);
        ctx.fillRect(ox + 6, pr.rowY + 4, 3, 3);
        ctx.fillRect(ox + 4, pr.rowY + 7, 2, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ox + 1, pr.rowY + 5, 1, 1);
        ctx.fillRect(ox + 6, pr.rowY + 4, 1, 1);

        // Harvest-ready golden twinkle (Starf glows iridescent violet + gold!)
        if ((tick + pr.plotIdx * 9 + cIdx * 13) % 42 < 10 || plot.strainId === 'starf') {
          ctx.fillStyle = plot.strainId === 'starf' && (tick + cIdx * 7) % 16 < 8 ? '#e879f9' : C_GOLD_LIT;
          ctx.fillRect(ox + 4, pr.rowY - 1, 1, 3);
          ctx.fillRect(ox + 3, pr.rowY, 3, 1);
        }
      });
    }

    // Cross-pollination shimmering arc linking top & bottom rows of an active bed
    if (pr.plotIdx < 3 && gardenVisualState.mutationBeds[pr.plotIdx]) {
      const mY = pr.rowY + 11;
      const pulseX = pr.bedX + 10 + ((tick * 0.7 + pr.plotIdx * 8) % 28);
      ctx.fillStyle = 'rgba(232, 121, 249, 0.45)';
      ctx.fillRect(pr.bedX + 8, mY, 3 * TILE_SIZE - 16, 1.5);
      ctx.fillStyle = '#fdf4ff';
      ctx.fillRect(Math.round(pulseX), mY - 1, 2, 3);
    }

    // Auto-Irrigator nozzle mist shimmer over beds when upgraded
    if (pr.plotIdx < 3 && gardenVisualState.hasSprinkler && (tick + pr.plotIdx * 11) % 30 < 12) {
      ctx.fillStyle = 'rgba(125, 211, 252, 0.65)';
      const mPhase = ((tick + pr.plotIdx * 5) % 12) * 0.6;
      ctx.fillRect(pr.bedX + 14 - mPhase, pr.rowY + 2, 2, 2);
      ctx.fillRect(pr.bedX + 32 + mPhase, pr.rowY + 2, 2, 2);
    }

    // Hovering wild Combee above sparkled plots
    if (plot.hasSparkle) {
      const hx = pr.bedX + 24 + Math.cos(tick * 0.1 + pr.plotIdx) * 8;
      const hy = pr.rowY - 2 + Math.sin(tick * 0.16 + pr.plotIdx) * 2;
      ctx.fillStyle = '#facc15';
      ctx.fillRect(Math.round(hx), Math.round(hy), 4, 3);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(Math.round(hx + 1), Math.round(hy + 1), 2, 1);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(hx + 1), Math.round(hy - (tick % 4 < 2 ? 2 : 1)), 2, 1.5);
    }

    // Bouncing red '!' visitor alert above shaking ripe tree
    if (plot.hasVisitor && plot.stage === 3) {
      const vx = pr.bedX + 24;
      const vy = pr.rowY - 8 + Math.sin(tick * 0.25) * 1.5;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(vx - 4, vy, 8, 8);
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 1;
      ctx.strokeRect(vx - 3.5, vy + 0.5, 7, 7);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(vx - 0.5, vy + 1.5, 1.5, 3.2);
      ctx.fillRect(vx - 0.5, vy + 5.5, 1.5, 1.3);
    }
  }

  // Fluttering Conservatory Butterfree gliding in a soft figure-8 across the sunlit plaza
  const bfAngle = tick * 0.028;
  const bfX = 7.5 * TILE_SIZE + Math.sin(bfAngle) * 34;
  const bfY = 7.8 * TILE_SIZE + Math.sin(bfAngle * 2) * 14;
  const wingFlap = Math.abs(Math.sin(tick * 0.35)) * 3;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(Math.round(bfX - 3 - wingFlap), Math.round(bfY - 2), 3 + wingFlap, 4);
  ctx.fillRect(Math.round(bfX + 1), Math.round(bfY - 2), 3 + wingFlap, 4);
  ctx.fillStyle = '#6366f1';
  ctx.fillRect(Math.round(bfX - 1), Math.round(bfY - 1), 2, 4);
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(Math.round(bfX - 2), Math.round(bfY - 1), 1, 1);
  ctx.fillRect(Math.round(bfX + 2), Math.round(bfY - 1), 1, 1);

  // Sprayduck Well Water Shimmer
  const wAlpha = 0.4 + Math.sin(tick * 0.1) * 0.3;
  ctx.fillStyle = `rgba(186, 230, 253, ${wAlpha})`;
  ctx.fillRect(12 * TILE_SIZE + 6, 8 * TILE_SIZE + 12, 6, 3);

  // ── 5. Climate Atmosphere, Drifting Pink Sakura Petals & Pollinator Combees ──
  if (gardenVisualState.climate === 'sunbeam') {
    const beamAlpha = 0.08 + Math.sin(tick * 0.06) * 0.04;
    ctx.fillStyle = `rgba(253, 224, 71, ${beamAlpha.toFixed(3)})`;
    ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, 13 * TILE_SIZE, 12 * TILE_SIZE);
  } else if (gardenVisualState.climate === 'drizzle') {
    ctx.fillStyle = 'rgba(125, 211, 252, 0.58)';
    for (let r = 0; r < 14; r++) {
      const rx = ((r * 37 + tick * 0.9) % (13 * TILE_SIZE)) + TILE_SIZE;
      const ry = ((r * 29 + tick * 2.2) % (12 * TILE_SIZE)) + 2 * TILE_SIZE;
      ctx.fillRect(Math.round(rx), Math.round(ry), 1, 4);
    }
  }

  for (let i = 0; i < 8; i++) {
    const px = ((tick * 0.42 + i * 38) % (13 * TILE_SIZE)) + TILE_SIZE;
    const py = ((tick * 0.28 + i * 34) % (12 * TILE_SIZE)) + 2 * TILE_SIZE;
    const sway = Math.sin(tick * 0.06 + i) * 3;
    ctx.fillStyle = i % 2 === 0 ? C_SAKURA_LIT : C_SAKURA_MID;
    ctx.fillRect(Math.round(px + sway), Math.round(py), 2, 2);
  }

  const hiveBees = gardenVisualState.hasRoyalHive ? 4 : 2;
  for (let b = 0; b < hiveBees; b++) {
    const cx = (b % 2 === 0 ? 3.0 : 12.1) * TILE_SIZE + Math.cos(tick * 0.05 + b * 1.7) * 11;
    const cy = (b < 2 ? 5.2 : 12.6) * TILE_SIZE + Math.sin(tick * 0.08 + b) * 6;
    const wing = tick % 6 < 3 ? -1 : 1;
    ctx.fillStyle = b === 3 ? '#f59e0b' : '#facc15';
    ctx.fillRect(Math.round(cx), Math.round(cy), 3, 2);
    ctx.fillStyle = C_GOLD_LIT;
    ctx.fillRect(Math.round(cx + 1), Math.round(cy + wing), 1, 2);
  }

  if (gardenVisualState.honeyReady) {
    const hx = Math.floor(11.7 * TILE_SIZE);
    const hy = Math.floor(11.5 * TILE_SIZE + Math.sin(tick * 0.18) * 1.4);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(hx - 12, hy, 24, 8);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(hx - 11, hy + 1, 22, 6);
    drawPixelText(ctx, 'HONEY!', hx, hy + 2, '#fefce8', 1, 'center');
  }

  // ── 5b. Aroma Lady Flora NPC at (9, 11) ──
  const ax = 9 * TILE_SIZE;
  const ay = 11 * TILE_SIZE;
  const aBob = Math.sin(tick * 0.08 + 1.2) * 0.7;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.fillRect(ax + 3, ay + 13.5, 10, 2.5);
  // Emerald & cream sundress + shoes
  ctx.fillStyle = '#78350f';
  ctx.fillRect(ax + 4.5, ay + 13.2, 2.5, 1.8);
  ctx.fillRect(ax + 9, ay + 13.2, 2.5, 1.8);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(ax + 3.5, ay + 8 + aBob, 9, 5.5);
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(ax + 5, ay + 8.5 + aBob, 6, 3.5);
  // Tiny berry basket on left arm
  ctx.fillStyle = '#b45309';
  ctx.fillRect(ax + 0.8, ay + 9.5 + aBob, 3.5, 3);
  ctx.fillStyle = '#ec4899';
  ctx.fillRect(ax + 1.4, ay + 8.8 + aBob, 1.5, 1.5);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(ax + 2.8, ay + 9 + aBob, 1.3, 1.3);
  // Head & warm chestnut hair
  ctx.fillStyle = '#fedbb7';
  ctx.fillRect(ax + 4.5, ay + 3 + aBob, 7, 5);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(ax + 3.5, ay + 4 + aBob, 1.5, 4);
  ctx.fillRect(ax + 11, ay + 4 + aBob, 1.5, 4);
  // Woven straw sunhat with pink flower
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(ax + 2.5, ay + 2 + aBob, 11, 1.8);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(ax + 4, ay + 0.5 + aBob, 8, 2);
  ctx.fillStyle = '#ec4899';
  ctx.fillRect(ax + 9.5, ay + 0.8 + aBob, 2.5, 2);
  // Eyes with natural blink
  ctx.fillStyle = '#1e293b';
  if ((tick + 33) % 120 < 4) {
    ctx.fillRect(ax + 5.5, ay + 5.5 + aBob, 1.5, 1);
    ctx.fillRect(ax + 9, ay + 5.5 + aBob, 1.5, 1);
  } else {
    ctx.fillRect(ax + 5.7, ay + 4.8 + aBob, 1.3, 1.7);
    ctx.fillRect(ax + 9, ay + 4.8 + aBob, 1.3, 1.7);
  }
  // Periodic blossom emote bubble above Aroma Lady Flora
  if (Math.floor(tick / 8) % 24 < 6) {
    const abY = ay - 7 + Math.sin(tick * 0.14) * 1.1;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.fillRect(ax + 3, abY, 10, 7);
    ctx.strokeStyle = '#166534';
    ctx.lineWidth = 1;
    ctx.strokeRect(ax + 3.5, abY + 0.5, 9, 6);
    ctx.fillStyle = '#ec4899';
    ctx.fillRect(ax + 6, abY + 2, 4, 3);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(ax + 7.2, abY + 2.8, 1.6, 1.5);
  }

  // ── 5c. Spinning Copper Berry Blender Blades when Active ──
  if (blenderSpinTimer > 0) {
    blenderSpinTimer--;
    const bCx = 10 * TILE_SIZE + 13;
    const bCy = 12 * TILE_SIZE + 14;
    const angle = (120 - blenderSpinTimer) * 0.55;
    ctx.save();
    ctx.translate(bCx, bCy);
    ctx.rotate(angle);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-5, -1, 10, 2);
    ctx.fillRect(-1, -5, 2, 10);
    ctx.restore();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(bCx, bCy, 8 + (blenderSpinTimer % 4), 0, Math.PI * 2);
    ctx.stroke();
  }

  // ── 5d. Active UI Station Spotlight Bracket (Synced with Right Berry Garden Panel) ──
  if (highlightedGardenPropId) {
    const activeProp = GARDEN_PROPS.find((p) => p.id === highlightedGardenPropId);
    if (activeProp) {
      const px = activeProp.x * TILE_SIZE;
      const py = activeProp.y * TILE_SIZE;
      const pw = activeProp.w * TILE_SIZE;
      const ph = activeProp.h * TILE_SIZE;
      const pulse = 0.55 + Math.sin(tick * 0.14) * 0.35;

      ctx.save();
      ctx.strokeStyle = `rgba(74, 222, 128, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(px - 1.5, py - 1.5, pw + 3, ph + 3);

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

      const arrowX = Math.floor(px + pw / 2);
      const arrowY = Math.floor(Math.max(10, py - 5) + Math.sin(tick * 0.18) * 1.8);
      ctx.fillStyle = '#142914';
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

  // ── 6. Active Harvest / Watering Particle Burst ──
  for (let i = gardenParticles.length - 1; i >= 0; i--) {
    const p = gardenParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life += 1;
    const alpha = Math.max(0, 1 - p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = alpha;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    if (p.life >= p.maxLife) {
      gardenParticles.splice(i, 1);
    }
  }
  ctx.globalAlpha = 1;

  if (floatingGardenBanner) {
    floatingGardenBanner.y -= 0.35;
    floatingGardenBanner.alpha -= 0.02;
    if (floatingGardenBanner.alpha <= 0) {
      floatingGardenBanner = null;
    } else {
      ctx.save();
      ctx.globalAlpha = Math.min(1, floatingGardenBanner.alpha);
      drawPixelText(
        ctx,
        floatingGardenBanner.text,
        Math.floor(7.5 * TILE_SIZE),
        Math.floor(floatingGardenBanner.y),
        floatingGardenBanner.color,
        1,
        'center'
      );
      ctx.restore();
    }
  }

  ctx.restore();
}
