import { TILE_SIZE, drawPixelMatrix } from './sprites';
import { drawPixelText } from './devScene';
import type { Dir } from './types';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';
import { getWestSeaChartProgress } from '../game/worldSideQuests';

export const BOATHOUSE_COLS = 15;
export const BOATHOUSE_ROWS = 12;
export const BOATHOUSE_FRAME_BG = '#0a2239';

export const BOATHOUSE_SPAWN: { x: number; y: number; dir: Dir } = {
  x: 7,
  y: 10,
  dir: 'up',
};

export interface BoathouseProp {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  target: {
    type: 'event' | 'note' | 'place';
    name?: string;
    text?: string;
    id?: string;
  };
}

// 15x12 Collision Grid (1 = solid, 0 = walkable)
export const BOATHOUSE_COLLISION: number[] = [
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=0: Shiplap Cabin Wall, Bay Windows & BRINEY'S WHARF Plaque
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=1: Sea Windows, Hanging Nets & Brass Trim
  1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1, // Y=2: Chart Table(1..3,2..3) | Ship's Helm(6..8,2..3) | Tackle Rack(11..13,2..3)
  1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, // Y=3: Chart Table | Capt. Briney(5,3) | Charter Helm(6..8,3) | Peeko(9,3) | Tackle Rack
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=4: Wide Sunlit Cabin Promenade
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=5: Seafoam Ship-Wheel Rug
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=6: Seafoam Ship-Wheel Rug
  1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, // Y=7: Salvage Bench(1..2,7..8) | PMD Empoleon(9,7) | Tea Hearth(12..13,7..8)
  1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, // Y=8: Salvage Bench | Open Cabin Floor | Tea Hearth
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=9: South Promenade
  1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, // Y=10: Surfboard & Coral Planters(1,10 & 13,10) + Spawn(7,10)
  1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, // Y=11: South Wall + Exit Mat(7,11)
];

export const BOATHOUSE_PROPS: BoathouseProp[] = [
  {
    id: 'captain-briney',
    x: 5,
    y: 3,
    w: 1,
    h: 1,
    label: 'Captain Briney · Master Sailor',
    target: { type: 'event', name: 'captain-briney' },
  },
  {
    id: 'peeko-wingull',
    x: 9,
    y: 3,
    w: 1,
    h: 1,
    label: 'Peeko · Faithful Wingull',
    target: { type: 'event', name: 'peeko-wingull' },
  },
  {
    id: 'charter-helm',
    x: 6,
    y: 2,
    w: 3,
    h: 2,
    label: "Ship's Charter Helm",
    target: { type: 'event', name: 'charter-helm' },
  },
  {
    id: 'sea-chart-table',
    x: 1,
    y: 2,
    w: 3,
    h: 2,
    label: 'West Sea Cartography Table',
    target: { type: 'event', name: 'sea-chart-table' },
  },
  {
    id: 'fishing-rack',
    x: 11,
    y: 2,
    w: 3,
    h: 2,
    label: 'Master Angler Rod & Tackle',
    target: { type: 'event', name: 'fishing-rack' },
  },
  {
    id: 'salvage-bench',
    x: 1,
    y: 7,
    w: 2,
    h: 2,
    label: 'Deep-Sea Salvage Appraisal Crate',
    target: { type: 'event', name: 'salvage-bench' },
  },
  {
    id: 'sailor-empoleon',
    x: 9,
    y: 7,
    w: 1,
    h: 1,
    label: 'Empoleon · Harbor Navigator',
    target: { type: 'event', name: 'sailor-empoleon' },
  },
  {
    id: 'coastal-hearth',
    x: 12,
    y: 7,
    w: 2,
    h: 2,
    label: 'Sea-Salt Tea & Sailor Hammock',
    target: { type: 'event', name: 'coastal-hearth' },
  },
  {
    id: 'exit',
    x: 7,
    y: 11,
    w: 1,
    h: 1,
    label: 'Step Outside to Beach Wharf',
    target: { type: 'place', id: 'town' },
  },
];

export type BoathouseEffectKind = 'sail' | 'fish' | 'salvage' | 'heart' | 'tea' | 'battle';

interface BoathouseFloatingFx {
  text: string;
  color: string;
  x: number;
  y: number;
  startTick: number;
}

interface BoathouseParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
}

let activeBoathouseFx: BoathouseFloatingFx | null = null;
let highlightedBoathousePropId: string | null = null;
let boathouseParticles: BoathouseParticle[] = [];
let peekoHappyUntil = 0;

let boathouseVisualState = {
  chartCount: 0,
  peekoCared: false,
  castingFish: false,
};

export function setHighlightedBoathouseStation(propId: string | null) {
  highlightedBoathousePropId = propId;
}

export function syncBoathouseVisualState(patch: {
  chartCount?: number;
  peekoCared?: boolean;
  castingFish?: boolean;
}) {
  if (typeof patch.chartCount === 'number') boathouseVisualState.chartCount = patch.chartCount;
  if (typeof patch.peekoCared === 'boolean') boathouseVisualState.peekoCared = patch.peekoCared;
  if (typeof patch.castingFish === 'boolean') boathouseVisualState.castingFish = patch.castingFish;
}

export function triggerBoathouseAnimation(
  text = 'SET SAIL!',
  color = '#5eead4',
  kind: BoathouseEffectKind = 'sail',
  propId?: string
) {
  const defaultPropByKind: Record<BoathouseEffectKind, string> = {
    sail: 'charter-helm',
    fish: 'fishing-rack',
    salvage: 'salvage-bench',
    heart: 'peeko-wingull',
    tea: 'coastal-hearth',
    battle: 'captain-briney',
  };
  if (kind === 'heart') {
    peekoHappyUntil = Date.now() + 2400;
  }
  const resolvedId = propId || defaultPropByKind[kind];
  const prop = BOATHOUSE_PROPS.find((p) => p.id === resolvedId);
  const totalW = BOATHOUSE_COLS * TILE_SIZE;
  const rawX = prop ? (prop.x + prop.w / 2) * TILE_SIZE : 7.5 * TILE_SIZE;
  const clampedX = Math.max(54, Math.min(totalW - 54, rawX));
  const startY = prop ? Math.max(24, prop.y * TILE_SIZE - 4) : 3.2 * TILE_SIZE;

  activeBoathouseFx = {
    text,
    color,
    x: clampedX,
    y: startY,
    startTick: performance.now(),
  };

  const palette =
    kind === 'heart'
      ? ['#fb7185', '#fde047', '#f472b6', '#ffffff']
      : kind === 'salvage' || kind === 'battle'
        ? ['#fde047', '#f59e0b', '#38bdf8', '#ffffff']
        : ['#2dd4bf', '#38bdf8', '#fde047', '#ffffff'];

  const originX = prop ? (prop.x + prop.w / 2) * TILE_SIZE : 7.5 * TILE_SIZE;
  const originY = prop ? (prop.y + prop.h / 2) * TILE_SIZE : 4 * TILE_SIZE;
  for (let i = 0; i < 14; i++) {
    const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.35;
    const speed = 0.45 + Math.random() * 0.9;
    boathouseParticles.push({
      x: originX + (Math.random() - 0.5) * 8,
      y: originY + (Math.random() - 0.5) * 6,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.55,
      color: palette[i % palette.length],
      size: Math.random() < 0.35 ? 2 : 1.5,
      life: 26 + Math.floor(Math.random() * 18),
    });
  }
  if (boathouseParticles.length > 56) {
    boathouseParticles = boathouseParticles.slice(-56);
  }
}

export function createBoathouseBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = BOATHOUSE_COLS * TILE_SIZE;
  canvas.height = BOATHOUSE_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;

  // 1. Sun-Bleached Driftwood Coastal Pine Deck Planks
  for (let y = 0; y < BOATHOUSE_ROWS; y++) {
    for (let x = 0; x < BOATHOUSE_COLS; x++) {
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const isAlt = (x + y) % 2 === 0;
      ctx.fillStyle = isAlt ? '#c69a6b' : '#bb8e5f';
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

      ctx.fillStyle = '#8b5e34';
      ctx.fillRect(px, py + 7, TILE_SIZE, 1);
      ctx.fillRect(px, py + 15, TILE_SIZE, 1);
      ctx.fillRect(px + (isAlt ? 6 : 11), py, 1, 7);
      ctx.fillRect(px + (isAlt ? 12 : 5), py + 8, 1, 7);

      ctx.fillStyle = 'rgba(255, 251, 235, 0.16)';
      if ((x + y * 2) % 3 === 0) ctx.fillRect(px + 2, py + 2, 6, 1);
      if ((x * 3 + y) % 4 === 0) ctx.fillRect(px + 6, py + 10, 5, 1);
    }
  }

  // 2. Central Seafoam-Teal & Rope-Gold Ship's Wheel Rug (x: 4..10, y: 4..8)
  const rugCx = 7.5 * TILE_SIZE;
  const rugCy = 6.2 * TILE_SIZE;
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(rugCx, rugCy, 45, 31, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.ellipse(rugCx, rugCy, 43, 29, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f766e';
  ctx.beginPath();
  ctx.ellipse(rugCx, rugCy, 39, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#99f6e4';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(rugCx, rugCy, 36, 22, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Golden Ship's Wheel Motif at Rug Center
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(rugCx, rugCy, 14, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.fillRect(rugCx - 1, rugCy - 13, 2, 26);
  ctx.fillRect(rugCx - 16, rugCy - 1, 32, 2);
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(rugCx - 3, rugCy - 3, 6, 6);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(rugCx - 1, rugCy - 1, 2, 2);

  // Turquoise & Gold Dockside Runner to Beach Door (x: 7, y: 8..10)
  ctx.fillStyle = '#134e4a';
  ctx.fillRect(7 * TILE_SIZE + 1, 8 * TILE_SIZE + 8, TILE_SIZE - 2, 2.5 * TILE_SIZE);
  ctx.fillStyle = '#0d9488';
  ctx.fillRect(7 * TILE_SIZE + 3, 8 * TILE_SIZE + 8, TILE_SIZE - 6, 2.5 * TILE_SIZE);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(7 * TILE_SIZE + 2, 8 * TILE_SIZE + 8, 1, 2.5 * TILE_SIZE);
  ctx.fillRect(7 * TILE_SIZE + TILE_SIZE - 3, 8 * TILE_SIZE + 8, 1, 2.5 * TILE_SIZE);

  // 3. White Coastal Shiplap Walls with Hoenn Sea-Teal Trim (Y=0..1)
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, BOATHOUSE_COLS * TILE_SIZE, 2 * TILE_SIZE);
  // Horizontal shiplap plank lines
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 8, BOATHOUSE_COLS * TILE_SIZE, 1);
  ctx.fillRect(0, 16, BOATHOUSE_COLS * TILE_SIZE, 1);
  ctx.fillRect(0, 24, BOATHOUSE_COLS * TILE_SIZE, 1);
  // Sea-teal eaves & brass wainscoting rail
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(0, 0, BOATHOUSE_COLS * TILE_SIZE, 6);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(0, 2 * TILE_SIZE - 5, BOATHOUSE_COLS * TILE_SIZE, 5);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 2 * TILE_SIZE - 5, BOATHOUSE_COLS * TILE_SIZE, 1);

  // Timber Structural Pilasters
  for (const pilX of [TILE_SIZE - 2, 4 * TILE_SIZE + 2, 10 * TILE_SIZE + 4, (BOATHOUSE_COLS - 1) * TILE_SIZE - 2]) {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(pilX, 6, 4, 2 * TILE_SIZE - 11);
  }

  // Side & South Cedar Bulkhead Walls
  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(0, 0, TILE_SIZE, BOATHOUSE_ROWS * TILE_SIZE);
  ctx.fillRect((BOATHOUSE_COLS - 1) * TILE_SIZE, 0, TILE_SIZE, BOATHOUSE_ROWS * TILE_SIZE);
  ctx.fillRect(0, (BOATHOUSE_ROWS - 1) * TILE_SIZE, BOATHOUSE_COLS * TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = '#0d9488';
  ctx.fillRect(TILE_SIZE - 2, 2 * TILE_SIZE, 2, (BOATHOUSE_ROWS - 3) * TILE_SIZE);
  ctx.fillRect((BOATHOUSE_COLS - 1) * TILE_SIZE, 2 * TILE_SIZE, 2, (BOATHOUSE_ROWS - 3) * TILE_SIZE);

  // Ambient Wall Shadows
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, (BOATHOUSE_COLS - 2) * TILE_SIZE, 4);
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, 3, (BOATHOUSE_ROWS - 3) * TILE_SIZE);

  // 4. Wide Driftwood & Brass Plaque: BRINEY'S WHARF (centered cleanly at 7.5 * TILE_SIZE!)
  const signW = 6 * TILE_SIZE;
  const signX = Math.round(7.5 * TILE_SIZE - signW / 2);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(signX - 1, 7, signW + 2, 16);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(signX, 8, signW, 14);
  ctx.fillStyle = '#5eead4';
  ctx.fillRect(signX + 1, 9, 2, 2);
  ctx.fillRect(signX + signW - 3, 9, 2, 2);
  ctx.fillRect(signX + 1, 19, 2, 2);
  ctx.fillRect(signX + signW - 3, 19, 2, 2);
  ctx.fillStyle = '#134e4a';
  ctx.fillRect(signX + 4, 10, signW - 8, 10);
  drawPixelText(ctx, "BRINEY'S WHARF", 7.5 * TILE_SIZE, 12, '#fef08a', 1, 'center', '#0f172a');

  // Red-and-White Life Preservers flanking the plaque
  for (const lx of [signX - 8, signX + signW + 2]) {
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(lx, 11, 6, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(lx + 2, 11, 2, 6);
    ctx.fillRect(lx, 13, 6, 2);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(lx + 2, 13, 2, 2);
  }

  // 5. Two Arched Coastal Bay Windows looking out to the West Sea
  drawBoathouseWindow(ctx, 1 * TILE_SIZE + 8, 5);
  drawBoathouseWindow(ctx, 11 * TILE_SIZE + 8, 5);

  // 6. Stations
  drawSeaChartTable(ctx, 1 * TILE_SIZE, 2 * TILE_SIZE);
  drawCharterHelmWheel(ctx, 6 * TILE_SIZE, 2 * TILE_SIZE);
  drawFishingTackleRack(ctx, 11 * TILE_SIZE, 2 * TILE_SIZE);
  drawSalvageAppraisalCrate(ctx, 1 * TILE_SIZE, 7 * TILE_SIZE);
  drawCoastalTeaHammock(ctx, 12 * TILE_SIZE, 7 * TILE_SIZE);

  // Corner Surfboard & Coral Bollards at (1, 10) & (13, 10)
  drawSurfPlanter(ctx, 1 * TILE_SIZE, 10 * TILE_SIZE, '#0284c7');
  drawSurfPlanter(ctx, 13 * TILE_SIZE, 10 * TILE_SIZE, '#f59e0b');

  // South Driftwood & Teal Exit Mat at (7, 11)
  const ex = 7 * TILE_SIZE;
  const ey = 11 * TILE_SIZE;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(ex - 2, ey, TILE_SIZE + 4, TILE_SIZE);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(ex, ey + 1, TILE_SIZE, TILE_SIZE - 2);
  ctx.fillStyle = '#99f6e4';
  ctx.fillRect(ex + 1, ey + 2, TILE_SIZE - 2, 2);
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(ex + 1, ey + 5, TILE_SIZE - 2, 9);
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 7, '#fef08a', 1, 'center', '#0f172a');

  return canvas;
}

function drawBoathouseWindow(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 36;
  const h = 21;
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(x - 2, y - 1, w + 4, h + 3);
  ctx.fillStyle = '#5eead4';
  ctx.fillRect(x - 1, y, w + 2, h + 1);
  // Coastal Sky + Turquoise Sea
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(x + 1, y + 2, w - 2, 9);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 1, y + 11, w - 2, 9);
  // White Sailboat Silhouette on the horizon
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 22, y + 11, 7, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 24, y + 6, 3, 5);
  // Window Panes
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(x + w / 2 - 1, y + 1, 2, h - 1);
  ctx.fillRect(x + 1, y + 11, w - 2, 2);
}

function drawSeaChartTable(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 3, y + h - 4, w - 6, 4);

  // Teak Cartography Desk
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 7);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 3, y + 6, w - 6, h - 9);

  // Unrolled West Sea Nautical Chart Scroll + Red Marker Pins
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 6, y + 8, w - 16, h - 14);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 8, y + 10, 14, h - 18);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(x + 22, y + 10, 14, h - 18);
  // Red Route Pins (Whirl Isles, Coral Islet, Trench)
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(x + 10, y + 12, 2, 2);
  ctx.fillRect(x + 11, y + 18, 2, 2);
  ctx.fillRect(x + 16, y + 15, 2, 2);

  // Brass Spyglass + Compass Divider on right corner
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + w - 10, y + 9, 5, 5);
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(x + w - 9, y + 10, 3, 3);
}

function drawCharterHelmWheel(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Raised Quarterdeck Plinth
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 4, y + 12, w - 8, h - 14);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 5, y + 13, w - 10, h - 16);
  ctx.fillStyle = '#0d9488';
  ctx.fillRect(x + 8, y + 14, w - 16, 4);

  // Wooden Captain's Helm Wheel & Brass Binnacle
  const cx = x + Math.floor(w / 2);
  const cy = y + 9;
  ctx.fillStyle = '#92400e';
  ctx.fillRect(cx - 10, cy - 8, 20, 16);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(cx - 7, cy - 5, 14, 10);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(cx - 5, cy - 3, 10, 6);
  // Brass Wheel Hub & Spokes
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx - 2, cy - 9, 4, 18);
  ctx.fillRect(cx - 11, cy - 1, 22, 2);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(cx - 2, cy - 2, 4, 4);
}

function drawFishingTackleRack(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Cedar Rod Stand & Bait Counter
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 2, y + 6, w - 4, h - 8);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 3, y + 7, w - 6, h - 10);

  // 3 Fishing Rods (Bamboo, Good Salt, Crimson Super Rod)
  const rodCols = ['#a3e635', '#38bdf8', '#f43f5e'];
  for (let i = 0; i < 3; i++) {
    const rx = x + 6 + i * 7;
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(rx, y + 14, 2, 10);
    ctx.fillStyle = rodCols[i];
    ctx.fillRect(rx, y + 4, 2, 10);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(rx + 2, y + 6, 3, 1);
  }

  // Galvanized Bait Bucket & Bobber Tray
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x + 29, y + 12, 12, 12);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 31, y + 13, 8, 5);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x + 34, y + 14, 3, 2);
}

function drawSalvageAppraisalCrate(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Ironbound Sea Salvage Crate
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 7);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 3, y + 6, w - 6, h - 9);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(x + 3, y + 15, w - 6, 2);

  // Pearls, Star Piece & Turquoise Dive Goggles
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 5, y + 8, 5, 5);
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(x + 6, y + 9, 3, 3);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 13, y + 8, 5, 5);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 20, y + 8, 7, 4);
}

function drawCoastalTeaHammock(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Warm Driftwood Table & Cast-Iron Sea Kettle
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 2, y + 6, w - 4, h - 8);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 3, y + 7, w - 6, h - 10);

  // Striped Beach Towel + Emerald Matcha/Sea-Salt Kettle + Cups
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x + 4, y + 15, w - 8, 7);
  ctx.fillStyle = '#0d9488';
  ctx.fillRect(x + 4, y + 17, w - 8, 2);
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 7, y + 8, 9, 6);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(x + 19, y + 9, 5, 4);
}

function drawSurfPlanter(ctx: CanvasRenderingContext2D, x: number, y: number, boardCol: string) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + 3, y + 11, 10, 4);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 3, y + 8, 10, 6);
  // Surfboard propped in planter
  ctx.fillStyle = boardCol;
  ctx.fillRect(x + 5, y + 1, 6, 10);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 7, y + 2, 2, 8);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(x + 2, y + 5, 4, 4);
  ctx.fillRect(x + 10, y + 5, 4, 4);
}

// Authentic Gen 4 Captain Briney Sprite Matrix (White Sailor Cap, Bushy White Beard, Navy Peacoat)
const BRINEY_PALETTE: Record<string, string> = {
  K: '#181425',
  W: '#f8fafc',
  w: '#cbd5e1',
  B: '#1e3a8a',
  b: '#2563eb',
  S: '#ffd6bd',
  s: '#d99b72',
  R: '#dc2626',
  G: '#facc15',
};

const BRINEY_MATRIX: string[] = [
  '.....KKKKKKK.....',
  '...KKWWWWWWWKK...',
  '..KWWWWWWWWWWWK..',
  '..KKBBBBBBBBBKK..',
  '....KSSSSSSSK....',
  '....KSSKSSKSK....',
  '...KKWWWWWWWKK...',
  '..KWWWWWWWWWWWK..',
  '..KKWWRRRRRWWKK..',
  '..KBBBBBBBBBBBK..',
  '..KBbBBbGbBBbBK..',
  '..KBBBBBBBBBBBK..',
  '...KBBBBBBBBBK...',
  '...KbbBBBBBbbK...',
  '....KKKKKKKKK....',
  '....KBBK.KBBK....',
  '....KKK...KKK....',
];

function drawCaptainBriney(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number) {
  const bob = Math.sin(tick * 0.08) * 0.6;
  const destX = x - 1;
  const destY = Math.round(y - 3 + bob);

  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(x + 8, y + 14, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  drawPixelMatrix(ctx, BRINEY_MATRIX, BRINEY_PALETTE, destX, destY, 1, false);
  ctx.restore();
}

// Bespoke Peeko the Wingull Pixel Sprite (White gull body, Sky-blue wingtips, Yellow-orange beak)
const PEEKO_PALETTE: Record<string, string> = {
  K: '#181425',
  W: '#ffffff',
  w: '#e2e8f0',
  C: '#38bdf8',
  B: '#0284c7',
  O: '#f59e0b',
  o: '#ea580c',
};

const PEEKO_MATRIX: string[] = [
  '.....KKKKKK.....',
  '....KWWWWWWK....',
  '...KWWKWWKWWK...',
  '..KWWWWOOOoWWK..',
  '.KCCWWWWWWWWCCK.',
  'KBBCCWWWWWWCCBBK',
  'KBB.KWWWWWWK.BBK',
  '.KK..KwwwwK..KK.',
  '.....KWWWWK.....',
  '......KooK......',
  '.....KO..OK.....',
];

function drawPeekoWingull(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tick: number,
  happy: boolean
) {
  const cx = x + 8;
  const cy = y + 11;
  const flap = Math.sin(tick * (happy ? 0.3 : 0.12)) * (happy ? 2.2 : 1.0);

  // Brass & Rope Bird Perch Cushion
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, 8, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f766e';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 3, 7, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 1;
  ctx.stroke();

  drawPixelMatrix(ctx, PEEKO_MATRIX, PEEKO_PALETTE, x, Math.round(y - 2 + flap), 1, false);
  if (happy && Math.floor(tick / 12) % 2 === 0) {
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(cx + 5, y - 6, 2, 2);
  }
  ctx.restore();
}

export function renderBoathouseAnimations(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator
) {
  const charts = Math.max(boathouseVisualState.chartCount, getWestSeaChartProgress().count);

  // 1. Live West Sea Waves & Boat Bobbing in Bay Windows
  for (const wx of [1 * TILE_SIZE + 8, 11 * TILE_SIZE + 8]) {
    const wy = 5;
    const waveShift = Math.floor((tick * 0.08) % 9);
    ctx.fillStyle = 'rgba(224, 242, 254, 0.8)';
    ctx.fillRect(wx + 3 + waveShift, wy + 14, 6, 1);
    ctx.fillRect(wx + 20 - waveShift, wy + 17, 6, 1);
  }

  // 2. Charter Helm Brass Glint & Glowing Progress Stars (6..8, 2..3)
  if (Math.floor(tick / 20) % 2 === 0) {
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(7 * TILE_SIZE + 7, 2 * TILE_SIZE + 4, 2, 2);
  }
  for (let i = 0; i < Math.min(3, charts); i++) {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(6 * TILE_SIZE + 14 + i * 8, 3 * TILE_SIZE + 11, 2, 2);
  }

  // 3. Captain Briney at (5, 3) & Peeko Wingull at (9, 3)
  drawCaptainBriney(ctx, 5 * TILE_SIZE, 3 * TILE_SIZE, tick);
  const peekoHappy = Date.now() < peekoHappyUntil || boathouseVisualState.peekoCared;
  drawPeekoWingull(ctx, 9 * TILE_SIZE, 3 * TILE_SIZE, tick, peekoHappy);

  // 4. Harbor Navigator PMD Empoleon at (9, 7)
  const empCx = 9 * TILE_SIZE + 8;
  const empCy = 7 * TILE_SIZE + 11;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(empCx, empCy + 4, 9, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();
  const drewEmp = pmdAnimator?.draw(ctx, 'empoleon', 'idle', 'down', empCx, empCy, tick, 0.72);
  if (!drewEmp) {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(empCx, empCy - 5, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 5. Rising Tea Steam on Driftwood Hearth (12..13, 7..8)
  const steamOff = (tick * 0.24) % 9;
  ctx.fillStyle = `rgba(255, 255, 255, ${(0.62 - steamOff * 0.06).toFixed(2)})`;
  ctx.fillRect(12 * TILE_SIZE + 10 + Math.sin(tick * 0.14) * 1.2, 7 * TILE_SIZE + 6 - steamOff, 1.5, 2.5);

  // 6. Salvage Pearl Sparkle (1..2, 7..8)
  if (Math.floor(tick / 14) % 3 === 0) {
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(1 * TILE_SIZE + 7, 7 * TILE_SIZE + 6, 2, 2);
    ctx.fillRect(1 * TILE_SIZE + 15, 7 * TILE_SIZE + 7, 2, 2);
  }

  // 7. Highlight Bracket Synced with Active Tab / Clicked Station
  if (highlightedBoathousePropId) {
    const hi = BOATHOUSE_PROPS.find((p) => p.id === highlightedBoathousePropId);
    if (hi) {
      const pulse = 0.65 + 0.35 * Math.sin(tick * 0.14);
      const isNpc = hi.id === 'captain-briney' || hi.id === 'peeko-wingull' || hi.id === 'sailor-empoleon';
      const bxHi = hi.x * TILE_SIZE - 2;
      const byHi = hi.y * TILE_SIZE - (isNpc ? 8 : 2);
      const bwHi = hi.w * TILE_SIZE + 4;
      const bhHi = hi.h * TILE_SIZE + (isNpc ? 10 : 4);
      const arrowBob = Math.round(Math.sin(tick * 0.16) * 1.5);

      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#5eead4';
      ctx.fillRect(bxHi, byHi, 5, 1.5);
      ctx.fillRect(bxHi, byHi, 1.5, 5);
      ctx.fillRect(bxHi + bwHi - 5, byHi, 5, 1.5);
      ctx.fillRect(bxHi + bwHi - 1.5, byHi, 1.5, 5);
      ctx.fillRect(bxHi, byHi + bhHi - 1.5, 5, 1.5);
      ctx.fillRect(bxHi, byHi + bhHi - 5, 1.5, 5);
      ctx.fillRect(bxHi + bwHi - 5, byHi + bhHi - 1.5, 5, 1.5);
      ctx.fillRect(bxHi + bwHi - 1.5, byHi + bhHi - 5, 1.5, 5);

      const cxArrow = Math.round(bxHi + bwHi / 2);
      const ayArrow = byHi - 5 + arrowBob;
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(cxArrow - 3, ayArrow - 1, 7, 1.5);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cxArrow - 2, ayArrow, 5, 1.5);
      ctx.fillRect(cxArrow - 1, ayArrow + 1.5, 3, 1.5);
      ctx.fillRect(cxArrow, ayArrow + 3, 1, 1);
      ctx.restore();
    }
  }

  // 8. Burst Sparkle Particles
  if (boathouseParticles.length > 0) {
    ctx.save();
    for (let i = boathouseParticles.length - 1; i >= 0; i--) {
      const pt = boathouseParticles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.035;
      pt.life--;
      if (pt.life <= 0) {
        boathouseParticles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.min(1, pt.life / 12);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.restore();
  }

  // 9. Floating Celebration Text
  if (activeBoathouseFx) {
    const elapsed = performance.now() - activeBoathouseFx.startTick;
    if (elapsed < 2400) {
      const progress = elapsed / 2400;
      const floatY = activeBoathouseFx.y - progress * 18;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - progress * 0.85);
      drawPixelText(ctx, activeBoathouseFx.text, activeBoathouseFx.x, floatY, activeBoathouseFx.color, 1, 'center', '#0f172a');
      ctx.restore();
    } else {
      activeBoathouseFx = null;
    }
  }
}
