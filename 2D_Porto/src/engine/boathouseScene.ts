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
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=0: Hoenn Cedar Cabin Wall, Bay Windows & BRINEY'S WHARF Plaque
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=1: Bay Windows, Wainscoting & Brass Molding
  1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1, // Y=2: Chart Table(1..3,2..3) | Ship's Helm(6..8,2..3) | Tackle Rack(11..13,2..3)
  1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, // Y=3: Chart Table | Capt. Briney(5,3) | Charter Helm(6..8,3) | Peeko(9,3) | Tackle Rack
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=4: Sunlit Cabin Promenade
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=5: Woven Compass Rose Rug
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=6: Woven Compass Rose Rug
  1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, // Y=7: Salvage Chest(1..2,7..8) | PMD Empoleon(9,7) | Tea Hearth(12..13,7..8)
  1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, // Y=8: Salvage Chest | Open Cabin Floor | Tea Hearth
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=9: South Promenade
  1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, // Y=10: Tropical Palms(1,10 & 13,10) + Spawn(7,10)
  1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, // Y=11: South Wall + Exit Threshold(7,11)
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
    peekoHappyUntil = Date.now() + 2600;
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

function drawPixelShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color = 'rgba(24, 20, 37, 0.28)'
) {
  ctx.fillStyle = color;
  const x0 = Math.round(cx);
  const y0 = Math.round(cy);
  for (let dy = -ry; dy <= ry; dy++) {
    const norm = dy / Math.max(1, ry);
    const halfW = Math.max(1, Math.round(rx * Math.sqrt(Math.max(0, 1 - norm * norm))));
    ctx.fillRect(x0 - halfW, y0 + dy, halfW * 2, 1);
  }
}

const LEFT_WIN_X = 20;
const RIGHT_WIN_X = 182;
const WIN_Y = 7;

export function createBoathouseBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = BOATHOUSE_COLS * TILE_SIZE;
  canvas.height = BOATHOUSE_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const W = canvas.width;
  const H = canvas.height;
  ctx.imageSmoothingEnabled = false;

  // 1. Clean Warm Hoenn Route 104 Honey-Driftwood Floorboards (Wide 8px planks, zero grid noise)
  for (let y = 2; y < BOATHOUSE_ROWS - 1; y++) {
    for (let x = 1; x < BOATHOUSE_COLS - 1; x++) {
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;

      // 2 wide horizontal planks per 16px tile
      for (let plank = 0; plank < 2; plank++) {
        const sy = py + plank * 8;
        const hash = (x * 5 + (y * 2 + plank) * 3) % 4;
        ctx.fillStyle =
          hash === 0 ? '#d8b080' : hash === 1 ? '#d1a776' : hash === 2 ? '#caa06e' : '#d4aa7a';
        ctx.fillRect(px, sy, TILE_SIZE, 8);

        // Soft top sheen & warm low-contrast plank seam
        ctx.fillStyle = 'rgba(255, 250, 232, 0.22)';
        ctx.fillRect(px, sy, TILE_SIZE, 1);
        ctx.fillStyle = '#b48353';
        ctx.fillRect(px, sy + 7, TILE_SIZE, 1);

        // Staggered subtle end-joint (1 joint per 2 tiles)
        if ((x + y + plank) % 2 === 0) {
          const jx = plank === 0 ? 5 : 11;
          ctx.fillStyle = '#b48353';
          ctx.fillRect(px + jx, sy + 1, 1, 6);
          ctx.fillStyle = 'rgba(255, 250, 232, 0.16)';
          ctx.fillRect(px + jx + 1, sy + 1, 1, 6);
        }
      }
    }
  }

  // Soft Stepped Sunlight Pools from the Twin Bay Windows (y = 2..5)
  ctx.fillStyle = 'rgba(254, 249, 195, 0.20)';
  for (const wx of [LEFT_WIN_X, RIGHT_WIN_X]) {
    for (let row = 0; row < 26; row++) {
      const shift = Math.floor(row / 4);
      ctx.fillRect(wx + shift, 2 * TILE_SIZE + row, 36, 1);
    }
  }

  // 2. Refined Woven Hoenn Marine & Compass Rug (x: 5..9, y: 4..7)
  const rugX = 5 * TILE_SIZE - 4;
  const rugY = 4 * TILE_SIZE + 6;
  const rugW = 5 * TILE_SIZE + 8;
  const rugH = 3 * TILE_SIZE + 6;

  drawPixelShadow(ctx, rugX + rugW / 2, rugY + rugH + 1, Math.floor(rugW / 2) - 2, 2, 'rgba(24,20,37,0.18)');
  ctx.fillStyle = '#181425';
  ctx.fillRect(rugX + 2, rugY, rugW - 4, rugH);
  ctx.fillRect(rugX, rugY + 2, rugW, rugH - 4);
  // Cream braided rope trim + subtle woven fringe tassels
  ctx.fillStyle = '#f5e8c8';
  ctx.fillRect(rugX + 2, rugY + 1, rugW - 4, rugH - 2);
  ctx.fillRect(rugX + 1, rugY + 2, rugW - 2, rugH - 4);
  for (let ty = rugY + 5; ty < rugY + rugH - 4; ty += 4) {
    ctx.fillStyle = '#e5cfa0';
    ctx.fillRect(rugX - 2, ty, 2, 2);
    ctx.fillRect(rugX + rugW, ty, 2, 2);
  }
  // Coral-crimson outer band & Deep-teal center field
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(rugX + 4, rugY + 4, rugW - 8, rugH - 8);
  ctx.fillStyle = '#f5e8c8';
  ctx.fillRect(rugX + 6, rugY + 6, rugW - 12, rugH - 12);
  ctx.fillStyle = '#0f5e6e';
  ctx.fillRect(rugX + 7, rugY + 7, rugW - 14, rugH - 14);
  ctx.fillStyle = '#117488';
  ctx.fillRect(rugX + 9, rugY + 9, rugW - 18, rugH - 18);

  // Corner gold studs
  ctx.fillStyle = '#fde047';
  for (const [ax, ay] of [
    [rugX + 10, rugY + 10],
    [rugX + rugW - 12, rugY + 10],
    [rugX + 10, rugY + rugH - 12],
    [rugX + rugW - 12, rugY + rugH - 12],
  ]) {
    ctx.fillRect(ax, ay, 2, 2);
  }

  // Clean Crisp Stepped Gold Compass Star in Rug Center
  const rcx = Math.round(rugX + rugW / 2);
  const rcy = Math.round(rugY + rugH / 2);
  ctx.fillStyle = '#093844';
  ctx.fillRect(rcx - 15, rcy - 1, 30, 3);
  ctx.fillRect(rcx - 1, rcy - 12, 3, 24);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(rcx - 1, rcy - 12, 2, 24);
  ctx.fillRect(rcx - 15, rcy - 1, 30, 2);
  ctx.fillRect(rcx - 5, rcy - 5, 10, 10);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(rcx - 3, rcy - 3, 6, 6);
  ctx.fillStyle = '#0f5e6e';
  ctx.fillRect(rcx - 1, rcy - 1, 2, 2);

  // Welcoming Entrance Runner Carpet connecting seamlessly to Exit Door (x: 7, y: 8..10)
  ctx.fillStyle = '#181425';
  ctx.fillRect(7 * TILE_SIZE, 8 * TILE_SIZE + 2, TILE_SIZE, 2 * TILE_SIZE + 14);
  ctx.fillStyle = '#f5e8c8';
  ctx.fillRect(7 * TILE_SIZE + 1, 8 * TILE_SIZE + 2, TILE_SIZE - 2, 2 * TILE_SIZE + 14);
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(7 * TILE_SIZE + 3, 8 * TILE_SIZE + 2, TILE_SIZE - 6, 2 * TILE_SIZE + 14);
  ctx.fillStyle = '#14b8a6';
  ctx.fillRect(7 * TILE_SIZE + 5, 8 * TILE_SIZE + 2, TILE_SIZE - 10, 2 * TILE_SIZE + 14);

  // 3. Exterior-Matched North Wall (Y=0..1): Cream Plaster, Cedar Wainscoting & Zero Clutter
  ctx.fillStyle = '#14213d';
  ctx.fillRect(0, 0, W, 5);
  ctx.fillStyle = '#334155';
  ctx.fillRect(TILE_SIZE, 1, W - 2 * TILE_SIZE, 3);

  ctx.fillStyle = '#faf3e0';
  ctx.fillRect(TILE_SIZE, 5, W - 2 * TILE_SIZE, 16);
  ctx.fillStyle = '#e7dcc2';
  ctx.fillRect(TILE_SIZE, 11, W - 2 * TILE_SIZE, 1);
  ctx.fillRect(TILE_SIZE, 16, W - 2 * TILE_SIZE, 1);

  // Cedar Wood Wainscoting Dado Rail & Lower Wall Panels (y=21..31)
  ctx.fillStyle = '#92400e';
  ctx.fillRect(TILE_SIZE, 20, W - 2 * TILE_SIZE, 2);
  ctx.fillStyle = '#7c4420';
  ctx.fillRect(TILE_SIZE, 22, W - 2 * TILE_SIZE, 9);
  for (let wx = TILE_SIZE + 6; wx < W - TILE_SIZE - 2; wx += 8) {
    ctx.fillStyle = '#643416';
    ctx.fillRect(wx, 22, 1, 9);
  }
  ctx.fillStyle = '#181425';
  ctx.fillRect(TILE_SIZE, 31, W - 2 * TILE_SIZE, 1);

  // Exposed Timber Structural Posts flanking Center Plaque & Corners (cleanly spaced!)
  for (const pilX of [TILE_SIZE, 4 * TILE_SIZE + 4, 10 * TILE_SIZE + 8, W - TILE_SIZE - 4]) {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(pilX, 5, 4, 26);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(pilX + 1, 5, 2, 26);
  }

  // Side & South Cutaway Walls
  ctx.fillStyle = '#14213d';
  ctx.fillRect(0, 0, TILE_SIZE, H);
  ctx.fillRect(W - TILE_SIZE, 0, TILE_SIZE, H);
  ctx.fillRect(0, H - TILE_SIZE, W, TILE_SIZE);
  // Warm Cedar Molding along inner edges
  ctx.fillStyle = '#7c4420';
  ctx.fillRect(TILE_SIZE - 3, 2 * TILE_SIZE, 3, (BOATHOUSE_ROWS - 3) * TILE_SIZE);
  ctx.fillRect(W - TILE_SIZE, 2 * TILE_SIZE, 3, (BOATHOUSE_ROWS - 3) * TILE_SIZE);
  ctx.fillRect(TILE_SIZE, H - TILE_SIZE, W - 2 * TILE_SIZE, 3);

  // Crisp ambient wall shadow onto floor
  ctx.fillStyle = 'rgba(24, 20, 37, 0.20)';
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, W - 2 * TILE_SIZE, 3);
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, 2, (BOATHOUSE_ROWS - 3) * TILE_SIZE);

  // Clean Wall-Mounted Life Preservers & Brass Lanterns on Left & Right Bulkheads (Zero Top-Wall Overlap!)
  for (const bx of [4, W - 12]) {
    // Life Ring
    ctx.fillStyle = '#181425';
    ctx.fillRect(bx, 76, 8, 8);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(bx + 1, 77, 6, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx + 3, 77, 2, 6);
    ctx.fillRect(bx + 1, 79, 6, 2);
    ctx.fillStyle = '#14213d';
    ctx.fillRect(bx + 3, 79, 2, 2);

    // Brass Wall Lantern
    ctx.fillStyle = '#181425';
    ctx.fillRect(bx + 1, 130, 6, 8);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(bx + 2, 131, 4, 6);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(bx + 3, 132, 2, 4);
  }

  // 4. Clean Brass-Riveted Center Plaque: "BRINEY'S WHARF" (x: 75..165, y: 6..21 — NO overlapping props!)
  const signW = 90;
  const signX = Math.round(7.5 * TILE_SIZE - signW / 2);
  ctx.fillStyle = '#181425';
  ctx.fillRect(signX - 1, 6, signW + 2, 16);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(signX, 7, signW, 14);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(signX + 1, 8, signW - 2, 1);
  ctx.fillStyle = '#0f4c5c';
  ctx.fillRect(signX + 3, 9, signW - 6, 10);
  // Brass Rivets
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(signX + 1, 8, 2, 2);
  ctx.fillRect(signX + signW - 3, 8, 2, 2);
  ctx.fillRect(signX + 1, 18, 2, 2);
  ctx.fillRect(signX + signW - 3, 18, 2, 2);
  // Mini Gold Anchor Emblem on Left Side of Sign Interior
  ctx.fillStyle = '#fde047';
  ctx.fillRect(signX + 7, 11, 2, 6);
  ctx.fillRect(signX + 5, 13, 6, 1);
  ctx.fillRect(signX + 6, 16, 4, 1);
  drawPixelText(ctx, "BRINEY'S WHARF", signX + 50, 11, '#fef08a', 1, 'center', '#181425');

  // 5. Twin Hoenn Bay Windows with Teal-and-Cream Scalloped Awnings (far clear of center sign)
  drawBoathouseWindow(ctx, LEFT_WIN_X, WIN_Y);
  drawBoathouseWindow(ctx, RIGHT_WIN_X, WIN_Y);

  // 6. Sculpted 16-Bit Stations (No Flat Brown Boxes!)
  drawSeaChartTable(ctx, 1 * TILE_SIZE, 2 * TILE_SIZE);
  drawCharterHelmWheel(ctx, 6 * TILE_SIZE, 2 * TILE_SIZE);
  drawFishingTackleRack(ctx, 11 * TILE_SIZE, 2 * TILE_SIZE);
  drawSalvageAppraisalCrate(ctx, 1 * TILE_SIZE, 7 * TILE_SIZE);
  drawCoastalTeaHammock(ctx, 12 * TILE_SIZE, 7 * TILE_SIZE);

  // Peeko's Woven Straw Basket at (9, 3)
  drawPeekoNestBasket(ctx, 9 * TILE_SIZE, 3 * TILE_SIZE);

  // Lush Potted Tropical Hoenn Palms at (1, 10) & (13, 10)
  drawTropicalPalmPlanter(ctx, 1 * TILE_SIZE, 10 * TILE_SIZE);
  drawTropicalPalmPlanter(ctx, 13 * TILE_SIZE, 10 * TILE_SIZE);

  // Framed Hoenn Exit Threshold at (7, 11)
  const ex = 7 * TILE_SIZE;
  const ey = 11 * TILE_SIZE;
  ctx.fillStyle = '#181425';
  ctx.fillRect(ex - 2, ey, TILE_SIZE + 4, TILE_SIZE);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(ex, ey + 1, TILE_SIZE, TILE_SIZE - 2);
  ctx.fillStyle = '#f5e8c8';
  ctx.fillRect(ex + 1, ey + 2, TILE_SIZE - 2, 2);
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(ex + 1, ey + 4, TILE_SIZE - 2, 10);
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 7, '#fef08a', 1, 'center', '#181425');

  return canvas;
}

function drawBoathouseWindow(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 38;
  const h = 19;
  ctx.fillStyle = '#181425';
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(x + 2, y + 3, w - 4, 8);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 2, y + 11, w - 4, 6);
  // Teal-and-cream coastal scalloped awning along top edge
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#0f766e' : '#faf3e0';
    ctx.fillRect(x + 1 + i * 6, y - 1, 6, 3);
    ctx.fillStyle = i % 2 === 0 ? '#14b8a6' : '#d6ccb4';
    ctx.fillRect(x + 2 + i * 6, y + 2, 4, 1);
  }
}

function drawPeekoNestBasket(ctx: CanvasRenderingContext2D, x: number, y: number) {
  drawPixelShadow(ctx, x + 8, y + 14, 7, 3);
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 1, y + 9, 14, 6);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 2, y + 10, 12, 4);
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(x + 3, y + 10, 10, 2);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 4, y + 12, 8, 2);
}

function drawSeaChartTable(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  drawPixelShadow(ctx, x + w / 2, y + h - 2, 22, 3);

  // 3D Sculpted Oak Desk Body + Front Cabinet Panels + Corner Legs
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 2, y + 4, w - 4, h - 6);
  // Left & Right Legs protruding 2px at bottom
  ctx.fillRect(x + 3, y + h - 2, 5, 2);
  ctx.fillRect(x + w - 8, y + h - 2, 5, 2);
  // Front Apron & 2 Drawer Pulls
  ctx.fillStyle = '#5c2d0c';
  ctx.fillRect(x + 3, y + h - 9, w - 6, 6);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 5, y + h - 8, 16, 4);
  ctx.fillRect(x + 24, y + h - 8, 16, 4);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 12, y + h - 7, 3, 2);
  ctx.fillRect(x + 31, y + h - 7, 3, 2);

  // Warm Oak Tabletop Surface
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 3, y + 5, w - 6, h - 14);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 4, y + 6, w - 8, 2);

  // Detailed Rolled Parchment Sea Chart (Coastal Edge + Ocean + Whirl Swirl + Route Pins)
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 6, y + 7, w - 18, h - 17);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + 5, y + 7, 2, h - 17);
  // Cobalt Ocean & Sandy Hoenn Coast
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 8, y + 8, 15, h - 19);
  ctx.fillStyle = '#fcd34d';
  ctx.fillRect(x + 23, y + 8, 3, h - 19);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(x + 26, y + 8, 6, h - 19);
  // Whirl Isles Ring & Route Pins
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(x + 11, y + 10, 4, 3);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x + 12, y + 11, 2, 1);
  ctx.fillRect(x + 17, y + 14, 2, 2);
  ctx.fillRect(x + 10, y + 16, 2, 2);

  // Brass Lantern on Right Edge
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + w - 12, y + 6, 7, 10);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + w - 11, y + 7, 5, 8);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x + w - 10, y + 9, 3, 4);
}

function drawCharterHelmWheel(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  drawPixelShadow(ctx, x + w / 2, y + h - 2, 22, 3);

  // Oak Quarterdeck Console with Recessed Teal Front Panel
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 4, y + 12, w - 8, h - 13);
  ctx.fillStyle = '#5c2d0c';
  ctx.fillRect(x + 5, y + 13, w - 10, h - 15);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 5, y + 13, w - 10, 5);
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(x + 10, y + 19, w - 20, 7);
  ctx.fillStyle = '#5eead4';
  ctx.fillRect(x + 11, y + 20, w - 22, 1);

  // Coiled Rope on Left & Hanging Brass Ship Bell on Right
  ctx.fillStyle = '#f5e8c8';
  ctx.fillRect(x + 6, y + 15, 6, 5);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + 7, y + 17, 4, 1);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + w - 11, y + 14, 5, 6);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + w - 10, y + 19, 3, 2);

  // Authentic Stepped-Pixel 8-Spoke Circular Ship's Wheel (NO Square Box!)
  const cx = x + Math.floor(w / 2);
  const cy = y + 9;
  const rimPts: Array<[number, number, number, number]> = [
    [-4, -8, 8, 2],
    [-4, 6, 8, 2],
    [-8, -4, 2, 8],
    [6, -4, 2, 8],
    [-6, -6, 3, 2],
    [3, -6, 3, 2],
    [-6, 4, 3, 2],
    [3, 4, 3, 2],
  ];
  // Outer Ink Outline + Handles
  ctx.fillStyle = '#181425';
  for (const [rx, ry, rw, rh] of rimPts) {
    ctx.fillRect(cx + rx - 1, cy + ry - 1, rw + 2, rh + 2);
  }
  ctx.fillRect(cx - 1, cy - 11, 2, 22);
  ctx.fillRect(cx - 11, cy - 1, 22, 2);
  // Warm Mahogany Wooden Rim
  ctx.fillStyle = '#b45309';
  for (const [rx, ry, rw, rh] of rimPts) {
    ctx.fillRect(cx + rx, cy + ry, rw, rh);
  }
  // Wooden Handles & Brass Spokes
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(cx - 1, cy - 10, 2, 3);
  ctx.fillRect(cx - 1, cy + 7, 2, 3);
  ctx.fillRect(cx - 10, cy - 1, 3, 2);
  ctx.fillRect(cx + 7, cy - 1, 3, 2);
  // Brass Hub
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx - 5, cy - 1, 10, 2);
  ctx.fillRect(cx - 1, cy - 5, 2, 10);
  ctx.fillRect(cx - 2, cy - 2, 4, 4);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(cx - 1, cy - 1, 2, 2);
}

function drawFishingTackleRack(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  drawPixelShadow(ctx, x + w / 2, y + h - 2, 22, 3);

  // Shaded Cedar Angler Workbench with Front Legs
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 2, y + 6, w - 4, h - 8);
  ctx.fillRect(x + 3, y + h - 2, 5, 2);
  ctx.fillRect(x + w - 8, y + h - 2, 5, 2);
  ctx.fillStyle = '#5c2d0c';
  ctx.fillRect(x + 3, y + h - 9, w - 6, 6);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 3, y + 7, w - 6, h - 15);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 4, y + 8, w - 8, 2);

  // 3 Distinct Pokémon Fishing Rods leaning cleanly on Rack (Bamboo, Good Cerulean, Super Crimson)
  const rodCols = ['#84cc16', '#38bdf8', '#f43f5e'];
  for (let i = 0; i < 3; i++) {
    const rx = x + 6 + i * 7;
    ctx.fillStyle = '#181425';
    ctx.fillRect(rx - 1, y + 3, 4, 18);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(rx, y + 12, 2, 8);
    ctx.fillStyle = rodCols[i];
    ctx.fillRect(rx, y + 4, 2, 8);
    // Silver reel & Poké-bobber
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(rx + 2, y + 14, 2, 2);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(rx + 2, y + 6, 2, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(rx + 2, y + 7, 2, 1);
  }

  // Round Wooden Stave Live-Bait Bucket on Right (Replacing Grey Box!)
  const bx = x + 28;
  const by = y + 9;
  ctx.fillStyle = '#181425';
  ctx.fillRect(bx, by, 13, 13);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(bx + 1, by + 4, 11, 8);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(bx + 1, by + 6, 11, 1);
  ctx.fillRect(bx + 1, by + 10, 11, 1);
  // Fresh Blue Water + Bobber Inside
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(bx + 2, by + 2, 9, 3);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(bx + 5, by + 2, 3, 2);
}

function drawSalvageAppraisalCrate(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  drawPixelShadow(ctx, x + w / 2, y + h - 2, 14, 3);

  // Open Shipwreck Treasure Chest (Arched Lid on Top, Iron Bands, Overflowing Pearls/Star/Gold)
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 3, y + 3, w - 6, 8);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 4, y + 4, w - 8, 6);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(x + 4, y + 4, 2, 6);
  ctx.fillRect(x + w - 6, y + 4, 2, 6);

  // Chest Base & Dark Interior Cavity
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 2, y + 10, w - 4, h - 12);
  ctx.fillStyle = '#291509';
  ctx.fillRect(x + 4, y + 10, w - 8, 6);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 3, y + 16, w - 6, h - 19);
  // Brass Lock Clasp
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(x + 3, y + 16, w - 6, 2);
  ctx.fillRect(x + w / 2 - 2, y + 15, 4, 4);

  // Overflowing Pearls, Heart Scale, Star Piece & Gold Nugget
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 5, y + 11, 4, 4);
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(x + 11, y + 11, 4, 4);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x + 17, y + 11, 4, 4);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 22, y + 12, 5, 3);
}

function drawCoastalTeaHammock(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  drawPixelShadow(ctx, x + w / 2, y + h - 2, 14, 3);

  // Oak Coastal Table with Blue-and-White Teapot, Jade Matcha Cup & Cushion
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 8);
  ctx.fillRect(x + 3, y + h - 3, 4, 2);
  ctx.fillRect(x + w - 7, y + h - 3, 4, 2);
  ctx.fillStyle = '#5c2d0c';
  ctx.fillRect(x + 3, y + h - 8, w - 6, 4);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 3, y + 6, w - 6, h - 14);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + 4, y + 7, w - 8, 2);

  // Ceramic Sea-Teapot & Jade Tea Cups
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 6, y + 8, 8, 6);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 7, y + 10, 6, 3);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(x + 17, y + 10, 4, 3);
  ctx.fillRect(x + 23, y + 10, 4, 3);

  // Sailor Striped Lounge Mat along bottom of Nook
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x + 4, y + 16, w - 8, 6);
  ctx.fillStyle = '#0d9488';
  ctx.fillRect(x + 4, y + 18, w - 8, 2);
}

function drawTropicalPalmPlanter(ctx: CanvasRenderingContext2D, x: number, y: number) {
  drawPixelShadow(ctx, x + 8, y + 13, 6, 2);
  // Rounded Terracotta Planter
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 4, y + 8, 8, 6);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 5, y + 10, 6, 3);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(x + 4, y + 9, 8, 2);
  // Lush 16-bit Emerald Palm Canopy (Not a Stick!)
  ctx.fillStyle = '#14532d';
  ctx.fillRect(x + 2, y + 3, 12, 6);
  ctx.fillRect(x + 4, y + 1, 8, 8);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(x + 3, y + 3, 10, 5);
  ctx.fillRect(x + 5, y + 1, 6, 6);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(x + 4, y + 2, 4, 3);
  ctx.fillRect(x + 9, y + 3, 3, 2);
}

// Refined Shaded Gen 4/5 Hoenn Captain Briney Sprite Matrix (18x20)
const BRINEY_PALETTE: Record<string, string> = {
  K: '#181425',
  W: '#f8fafc',
  w: '#cbd5e1',
  B: '#1e3a8a',
  b: '#2563eb',
  c: '#60a5fa',
  S: '#ffd6bd',
  s: '#e5aa84',
  R: '#dc2626',
  G: '#facc15',
};

const BRINEY_MATRIX: string[] = [
  '.....KKKKKKKK.....',
  '...KKWWWWWWWWKK...',
  '..KWWWWWWGGWWWWK..',
  '..KWwWWWWWWWWwWK..',
  '..KKBBBBBBBBBBKK..',
  '...KSSSSSSSSSSK...',
  '...KSSSKSSKSSSK...',
  '..KKWWWWWWWWWWKK..',
  '.KWWWWWWWWWWWWWWK.',
  '..KKWWWRRRRWWWKK..',
  '..KbbbbbbbbbbbbK..',
  '..KbccbbGGbbccbK..',
  '..KbbbbbbbbbbbbK..',
  '..KBBBBBBBBBBBBK..',
  '...KBBBBBBBBBBK...',
  '...KbbBBBBBBbbK...',
  '....KKKKKKKKKK....',
  '....KBBK..KBBK....',
  '....KBBK..KBBK....',
  '....KKK....KKK....',
];

function drawCaptainBriney(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number) {
  const bob = Math.sin(tick * 0.08) * 0.55;
  const destX = x - 1;
  const destY = Math.round(y - 5 + bob);

  ctx.save();
  drawPixelShadow(ctx, x + 8, y + 14, 7, 3);
  drawPixelMatrix(ctx, BRINEY_MATRIX, BRINEY_PALETTE, destX, destY, 1, false);
  ctx.restore();
}

const PEEKO_PALETTE: Record<string, string> = {
  K: '#181425',
  W: '#ffffff',
  w: '#cbd5e1',
  C: '#38bdf8',
  B: '#0284c7',
  O: '#f59e0b',
  o: '#ea580c',
};

const PEEKO_FRAMES: string[][] = [
  [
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
  ],
  [
    '.....KKKKKK.....',
    '....KWWWWWWK....',
    '...KWWKWWKWWK...',
    '.KKWWWWOOOoWWKK.',
    'KCCWWWWWWWWWWCCK',
    'KBB.KWWWWWWK.BBK',
    '.KK..KWWWWK..KK.',
    '.....KwwwwK.....',
    '.....KWWWWK.....',
    '......KooK......',
    '.....KO..OK.....',
  ],
];

function drawPeekoWingull(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tick: number,
  happy: boolean
) {
  const cx = x + 8;
  const flap = Math.sin(tick * (happy ? 0.3 : 0.12)) * (happy ? 2.0 : 0.8);
  const frameIdx = happy && Math.floor(tick / 9) % 2 === 1 ? 1 : 0;

  ctx.save();
  drawPixelMatrix(ctx, PEEKO_FRAMES[frameIdx], PEEKO_PALETTE, x, Math.round(y - 2 + flap), 1, false);
  if (happy && Math.floor(tick / 12) % 2 === 0) {
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(cx + 4, y - 7, 2, 2);
    ctx.fillRect(cx + 7, y - 7, 2, 2);
    ctx.fillRect(cx + 5, y - 5, 3, 2);
  }
  ctx.restore();
}

export function renderBrineyPortrait(canvas: HTMLCanvasElement, frame = 0) {
  const size = 44;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  ctx.fillStyle = '#0c4a6e';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 26, size, 18);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 26, size, 2);

  const bob = Math.abs(frame) % 2 === 1 ? 1 : 0;
  drawPixelMatrix(ctx, BRINEY_MATRIX, BRINEY_PALETTE, 4, 3 + bob, 2, false);
}

export function renderPeekoPortrait(canvas: HTMLCanvasElement, frame = 0) {
  const size = 44;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(0, 0, size, 28);
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(0, 28, size, 16);

  const f = Math.abs(frame) % PEEKO_FRAMES.length;
  drawPixelMatrix(ctx, PEEKO_FRAMES[f], PEEKO_PALETTE, 6, 10 - f * 2, 2, false);
}

export function renderBoathouseAnimations(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator
) {
  const charts = Math.max(boathouseVisualState.chartCount, getWestSeaChartProgress().count);

  // 1. Live Animated Hoenn West Sea Waves, Bobbing S.S. Tidal (Left Window) & Gliding Wingull (Right Window)
  const waveShift = Math.floor((tick * 0.08) % 10);
  const boatBob = Math.floor(tick / 18) % 2;

  for (const wx of [LEFT_WIN_X, RIGHT_WIN_X]) {
    ctx.fillStyle = 'rgba(224, 242, 254, 0.88)';
    ctx.fillRect(wx + 4 + waveShift, WIN_Y + 12, 5, 1);
    ctx.fillRect(wx + 22 - waveShift, WIN_Y + 15, 6, 1);
  }
  // Tiny bobbing S.S. Tidal ferry visible through West window
  ctx.fillStyle = '#78350f';
  ctx.fillRect(LEFT_WIN_X + 22, WIN_Y + 10 + boatBob, 8, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(LEFT_WIN_X + 24, WIN_Y + 7 + boatBob, 4, 3);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(LEFT_WIN_X + 25, WIN_Y + 5 + boatBob, 2, 2);

  // Tiny gliding Wingull silhouette across East window sky
  const gullX = RIGHT_WIN_X + 4 + (Math.floor(tick * 0.18) % 24);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(gullX, WIN_Y + 5 + (Math.floor(tick / 10) % 2), 3, 1);
  ctx.fillRect(gullX + 1, WIN_Y + 6, 1, 1);

  // Re-stamp window mullions crisply in front of animated sea/sky
  for (const wx of [LEFT_WIN_X, RIGHT_WIN_X]) {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(wx + 18, WIN_Y + 2, 2, 15);
    ctx.fillRect(wx + 2, WIN_Y + 10, 34, 2);
  }

  // 2. Charter Helm Brass Glint & Charted Progress Stars (6..8, 2..3)
  if (Math.floor(tick / 20) % 2 === 0) {
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(7 * TILE_SIZE + 7, 2 * TILE_SIZE + 5, 2, 2);
  }
  for (let i = 0; i < Math.min(3, charts); i++) {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(6 * TILE_SIZE + 14 + i * 8, 3 * TILE_SIZE + 10, 2, 2);
  }

  // 3. Captain Briney at (5, 3) & Peeko Wingull at (9, 3)
  drawCaptainBriney(ctx, 5 * TILE_SIZE, 3 * TILE_SIZE, tick);
  const peekoHappy = Date.now() < peekoHappyUntil || boathouseVisualState.peekoCared;
  drawPeekoWingull(ctx, 9 * TILE_SIZE, 3 * TILE_SIZE, tick, peekoHappy);

  // 4. Harbor Navigator PMD Empoleon at (9, 7)
  const empCx = 9 * TILE_SIZE + 8;
  const empCy = 7 * TILE_SIZE + 11;
  ctx.save();
  drawPixelShadow(ctx, empCx, empCy + 4, 9, 3);
  const drewEmp = pmdAnimator?.draw(ctx, 'empoleon', 'idle', 'down', empCx, empCy, tick, 0.72);
  if (!drewEmp) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(empCx - 4, empCy - 8, 8, 8);
  }
  ctx.restore();

  // 5. Soft Rising Tea Steam on Coastal Tea Table (12..13, 7..8)
  const steamOff = Math.floor((tick * 0.22) % 9);
  ctx.fillStyle = `rgba(255, 255, 255, ${(0.62 - steamOff * 0.06).toFixed(2)})`;
  ctx.fillRect(12 * TILE_SIZE + 9 + (Math.floor(tick / 8) % 2), 7 * TILE_SIZE + 6 - steamOff, 2, 2);

  // 6. Salvage Chest Jewel Sparkle (1..2, 7..8)
  if (Math.floor(tick / 14) % 3 === 0) {
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(1 * TILE_SIZE + 6, 7 * TILE_SIZE + 9, 2, 2);
    ctx.fillRect(1 * TILE_SIZE + 18, 7 * TILE_SIZE + 9, 2, 2);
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
      ctx.fillRect(bxHi, byHi, 5, 2);
      ctx.fillRect(bxHi, byHi, 2, 5);
      ctx.fillRect(bxHi + bwHi - 5, byHi, 5, 2);
      ctx.fillRect(bxHi + bwHi - 2, byHi, 2, 5);
      ctx.fillRect(bxHi, byHi + bhHi - 2, 5, 2);
      ctx.fillRect(bxHi, byHi + bhHi - 5, 2, 5);
      ctx.fillRect(bxHi + bwHi - 5, byHi + bhHi - 2, 5, 2);
      ctx.fillRect(bxHi + bwHi - 2, byHi + bhHi - 5, 2, 5);

      const cxArrow = Math.round(bxHi + bwHi / 2);
      const ayArrow = byHi - 5 + arrowBob;
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(cxArrow - 3, ayArrow - 1, 7, 2);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cxArrow - 2, ayArrow, 5, 2);
      ctx.fillRect(cxArrow - 1, ayArrow + 2, 3, 2);
      ctx.fillRect(cxArrow, ayArrow + 4, 1, 1);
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
      drawPixelText(ctx, activeBoathouseFx.text, activeBoathouseFx.x, floatY, activeBoathouseFx.color, 1, 'center', '#181425');
      ctx.restore();
    } else {
      activeBoathouseFx = null;
    }
  }
}
