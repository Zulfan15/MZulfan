import { TILE_SIZE, drawPixelMatrix } from './sprites';
import { drawPixelText } from './devScene';
import type { Dir } from './types';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';
import { getCachedSideQuests } from '../game/worldSideQuests';

export const SHRINE_COLS = 15;
export const SHRINE_ROWS = 12;
export const SHRINE_FRAME_BG = '#0b1d17';

export const SHRINE_SPAWN: { x: number; y: number; dir: Dir } = {
  x: 7,
  y: 10,
  dir: 'up',
};

export interface ShrineProp {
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
export const SHRINE_COLLISION: number[] = [
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=0: Johto Shikkui Wall, Bamboo Windows & ILEX SHRINE Plaque
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=1: Cedar Pilasters & Vermilion Lanterns
  1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1, // Y=2: Omikuji Stand(1..3,2..3) | GS Ball Altar(6..8,2..3) | Amulet Shop(11..13,2..3)
  1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, // Y=3: Omikuji | Maiden Sayo(5,3) | GS Altar(6..8,3) | Celebi(9,3) | Amulet Shop
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=4: Wide Hinoki Cedar Promenade
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=5: Emerald & Vermilion Tatami Prayer Mat
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=6: Emerald & Vermilion Tatami Prayer Mat
  1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, // Y=7: Temizuya Basin(1..2,7..8) | PMD Gardevoir(9,7) | Johto Scroll Desk(12..13,7..8)
  1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, // Y=8: Temizuya Basin | Open Shrine Floor | Johto Scroll Desk
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=9: South Promenade
  1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, // Y=10: Stone Toro Lanterns(1,10 & 13,10) + Spawn(7,10)
  1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, // Y=11: South Wall + Exit Mat(7,11)
];

export const SHRINE_PROPS: ShrineProp[] = [
  {
    id: 'maiden-sayo',
    x: 5,
    y: 3,
    w: 1,
    h: 1,
    label: 'Shrine Maiden Sayo · Ecruteak Keeper',
    target: { type: 'event', name: 'maiden-sayo' },
  },
  {
    id: 'shrine-celebi',
    x: 9,
    y: 3,
    w: 1,
    h: 1,
    label: 'Celebi · Voice of the Forest',
    target: { type: 'event', name: 'shrine-celebi' },
  },
  {
    id: 'gs-altar',
    x: 6,
    y: 2,
    w: 3,
    h: 2,
    label: 'Sacred GS Ball Altar & Torii',
    target: { type: 'event', name: 'gs-altar' },
  },
  {
    id: 'omikuji-stand',
    x: 1,
    y: 2,
    w: 3,
    h: 2,
    label: 'Omikuji Fortune & Ofuda Stand',
    target: { type: 'event', name: 'omikuji-stand' },
  },
  {
    id: 'shrine-amulet-shop',
    x: 11,
    y: 2,
    w: 3,
    h: 2,
    label: 'Sacred Amulet & Supply Counter',
    target: { type: 'event', name: 'shrine-amulet-shop' },
  },
  {
    id: 'purification-basin',
    x: 1,
    y: 7,
    w: 2,
    h: 2,
    label: 'Temizuya Spirit Spring Basin',
    target: { type: 'event', name: 'purification-basin' },
  },
  {
    id: 'guardian-gardevoir',
    x: 9,
    y: 7,
    w: 1,
    h: 1,
    label: 'Shrine Guardian Gardevoir',
    target: { type: 'event', name: 'guardian-gardevoir' },
  },
  {
    id: 'shrine-scroll',
    x: 12,
    y: 7,
    w: 2,
    h: 2,
    label: 'Johto Chronicle & Pilgrimage Desk',
    target: { type: 'event', name: 'shrine-scroll' },
  },
  {
    id: 'exit',
    x: 7,
    y: 11,
    w: 1,
    h: 1,
    label: 'Step Outside to Ilex Forest',
    target: { type: 'place', id: 'town' },
  },
];

export type ShrineEffectKind = 'gs' | 'chime' | 'omikuji' | 'heart' | 'water' | 'battle';

interface ShrineFloatingFx {
  text: string;
  color: string;
  x: number;
  y: number;
  startTick: number;
}

interface ShrineParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
}

let activeShrineFx: ShrineFloatingFx | null = null;
let highlightedShrinePropId: string | null = null;
let shrineParticles: ShrineParticle[] = [];
let celebiHappyUntil = 0;

let shrineVisualState = {
  gsChimeLit: false,
  celebiFed: false,
  omikujiDrawn: false,
};

export function setHighlightedShrineStation(propId: string | null) {
  highlightedShrinePropId = propId;
}

export function syncShrineVisualState(patch: {
  gsChimeLit?: boolean;
  celebiFed?: boolean;
  omikujiDrawn?: boolean;
}) {
  if (typeof patch.gsChimeLit === 'boolean') shrineVisualState.gsChimeLit = patch.gsChimeLit;
  if (typeof patch.celebiFed === 'boolean') shrineVisualState.celebiFed = patch.celebiFed;
  if (typeof patch.omikujiDrawn === 'boolean') shrineVisualState.omikujiDrawn = patch.omikujiDrawn;
}

export function triggerShrineBlessing(
  text = 'TIME CHIME!',
  color = '#86efac',
  kind: ShrineEffectKind = 'gs',
  propId?: string
) {
  const defaultPropByKind: Record<ShrineEffectKind, string> = {
    gs: 'gs-altar',
    chime: 'gs-altar',
    omikuji: 'omikuji-stand',
    heart: 'shrine-celebi',
    water: 'purification-basin',
    battle: 'guardian-gardevoir',
  };
  if (kind === 'heart') {
    celebiHappyUntil = Date.now() + 2400;
  }
  const resolvedId = propId || defaultPropByKind[kind];
  const prop = SHRINE_PROPS.find((p) => p.id === resolvedId);
  const totalW = SHRINE_COLS * TILE_SIZE;
  const rawX = prop ? (prop.x + prop.w / 2) * TILE_SIZE : 7.5 * TILE_SIZE;
  const clampedX = Math.max(54, Math.min(totalW - 54, rawX));
  const startY = prop ? Math.max(24, prop.y * TILE_SIZE - 4) : 3.2 * TILE_SIZE;

  activeShrineFx = {
    text,
    color,
    x: clampedX,
    y: startY,
    startTick: performance.now(),
  };

  const palette =
    kind === 'water'
      ? ['#2dd4bf', '#99f6e4', '#bae6fd', '#ffffff']
      : kind === 'heart'
        ? ['#fb7185', '#fde047', '#86efac', '#ffffff']
        : ['#86efac', '#fde047', '#4ade80', '#ffffff'];

  const originX = prop ? (prop.x + prop.w / 2) * TILE_SIZE : 7.5 * TILE_SIZE;
  const originY = prop ? (prop.y + prop.h / 2) * TILE_SIZE : 4 * TILE_SIZE;
  for (let i = 0; i < 16; i++) {
    const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.35;
    const speed = 0.45 + Math.random() * 0.85;
    shrineParticles.push({
      x: originX + (Math.random() - 0.5) * 8,
      y: originY + (Math.random() - 0.5) * 6,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.55,
      color: palette[i % palette.length],
      size: Math.random() < 0.35 ? 2 : 1.5,
      life: 26 + Math.floor(Math.random() * 18),
    });
  }
  if (shrineParticles.length > 64) {
    shrineParticles = shrineParticles.slice(-64);
  }
}

export function createShrineBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = SHRINE_COLS * TILE_SIZE;
  canvas.height = SHRINE_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;

  // 1. Warm Sacred Hinoki Cedar Plank Floor
  for (let y = 0; y < SHRINE_ROWS; y++) {
    for (let x = 0; x < SHRINE_COLS; x++) {
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const isAlt = (x + y) % 2 === 0;
      ctx.fillStyle = isAlt ? '#d6b488' : '#cca87b';
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

      ctx.fillStyle = '#9a7144';
      ctx.fillRect(px, py + 7, TILE_SIZE, 1);
      ctx.fillRect(px, py + 15, TILE_SIZE, 1);
      ctx.fillRect(px + (isAlt ? 6 : 11), py, 1, 7);
      ctx.fillRect(px + (isAlt ? 12 : 5), py + 8, 1, 7);

      ctx.fillStyle = 'rgba(255, 251, 235, 0.18)';
      if ((x + y * 2) % 3 === 0) ctx.fillRect(px + 2, py + 2, 6, 1);
      if ((x * 3 + y) % 4 === 0) ctx.fillRect(px + 6, py + 10, 5, 1);
    }
  }

  // 2. Central Emerald Tatami & Vermilion Brocade Prayer Mat (x: 4..10, y: 4..8)
  const matX = 4 * TILE_SIZE + 2;
  const matY = 4 * TILE_SIZE + 6;
  const matW = 7 * TILE_SIZE - 4;
  const matH = 4 * TILE_SIZE + 4;
  ctx.fillStyle = '#14261c';
  ctx.fillRect(matX - 1, matY - 1, matW + 2, matH + 2);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(matX, matY, matW, matH);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(matX + 2, matY + 2, matW - 4, matH - 4);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(matX + 4, matY + 4, matW - 8, matH - 8);
  ctx.fillStyle = '#166534';
  for (let ty = matY + 7; ty < matY + matH - 6; ty += 6) {
    ctx.fillRect(matX + 5, ty, matW - 10, 1);
  }

  // Golden GS Ball Crest at Tatami Center
  const matCx = Math.round(7.5 * TILE_SIZE);
  const matCy = Math.round(6.3 * TILE_SIZE);
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(matCx, matCy, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(matCx, matCy, 11, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#14532d';
  ctx.fillRect(matCx - 11, matCy - 1, 22, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(matCx - 3, matCy - 3, 6, 6);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(matCx - 1, matCy - 1, 2, 2);

  // Vermilion Prayer Runner to South Torii Exit (x: 7, y: 8..10)
  ctx.fillStyle = '#450a0a';
  ctx.fillRect(7 * TILE_SIZE + 1, 8 * TILE_SIZE + 8, TILE_SIZE - 2, 2.5 * TILE_SIZE);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(7 * TILE_SIZE + 3, 8 * TILE_SIZE + 8, TILE_SIZE - 6, 2.5 * TILE_SIZE);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(7 * TILE_SIZE + 2, 8 * TILE_SIZE + 8, 1, 2.5 * TILE_SIZE);
  ctx.fillRect(7 * TILE_SIZE + TILE_SIZE - 3, 8 * TILE_SIZE + 8, 1, 2.5 * TILE_SIZE);

  // 3. Johto Shikkui Cream Plaster & Cedar North Wall (Y=0..1)
  ctx.fillStyle = '#f5f0e1';
  ctx.fillRect(0, 0, SHRINE_COLS * TILE_SIZE, 2 * TILE_SIZE);
  // Cedar crossbeams & emerald header
  ctx.fillStyle = '#14532d';
  ctx.fillRect(0, 0, SHRINE_COLS * TILE_SIZE, 5);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(0, 14, SHRINE_COLS * TILE_SIZE, 2);
  ctx.fillRect(0, 2 * TILE_SIZE - 5, SHRINE_COLS * TILE_SIZE, 5);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 2 * TILE_SIZE - 5, SHRINE_COLS * TILE_SIZE, 1);

  for (const pilX of [TILE_SIZE - 2, 4 * TILE_SIZE + 2, 10 * TILE_SIZE + 4, (SHRINE_COLS - 1) * TILE_SIZE - 2]) {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(pilX, 5, 4, 2 * TILE_SIZE - 10);
  }

  // Side & South Mossy Hinoki Walls
  ctx.fillStyle = '#143326';
  ctx.fillRect(0, 0, TILE_SIZE, SHRINE_ROWS * TILE_SIZE);
  ctx.fillRect((SHRINE_COLS - 1) * TILE_SIZE, 0, TILE_SIZE, SHRINE_ROWS * TILE_SIZE);
  ctx.fillRect(0, (SHRINE_ROWS - 1) * TILE_SIZE, SHRINE_COLS * TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(TILE_SIZE - 2, 2 * TILE_SIZE, 2, (SHRINE_ROWS - 3) * TILE_SIZE);
  ctx.fillRect((SHRINE_COLS - 1) * TILE_SIZE, 2 * TILE_SIZE, 2, (SHRINE_ROWS - 3) * TILE_SIZE);

  // Ambient Wall Shadows
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, (SHRINE_COLS - 2) * TILE_SIZE, 4);
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, 3, (SHRINE_ROWS - 3) * TILE_SIZE);

  // 4. Wide Centered Cedar & Gold Plaque: ILEX SHRINE (6 * TILE_SIZE = 96px!)
  const signW = 6 * TILE_SIZE;
  const signX = Math.round(7.5 * TILE_SIZE - signW / 2);
  ctx.fillStyle = '#181425';
  ctx.fillRect(signX - 1, 7, signW + 2, 16);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(signX, 8, signW, 14);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(signX + 1, 9, 2, 2);
  ctx.fillRect(signX + signW - 3, 9, 2, 2);
  ctx.fillRect(signX + 1, 19, 2, 2);
  ctx.fillRect(signX + signW - 3, 19, 2, 2);
  ctx.fillStyle = '#14532d';
  ctx.fillRect(signX + 4, 10, signW - 8, 10);
  drawPixelText(ctx, 'ILEX SHRINE', 7.5 * TILE_SIZE, 12, '#fef08a', 1, 'center', '#091a12');

  // Vermilion Shide Paper Lanterns flanking plaque
  for (const lx of [signX - 7, signX + signW + 3]) {
    ctx.fillStyle = '#181425';
    ctx.fillRect(lx, 10, 5, 8);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(lx + 1, 11, 3, 6);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(lx + 1, 13, 3, 2);
  }

  // 5. Two Twilight Bamboo-Latticed Forest Windows
  drawIlexForestWindow(ctx, 1 * TILE_SIZE + 8, 5);
  drawIlexForestWindow(ctx, 11 * TILE_SIZE + 8, 5);

  // 6. Stations
  drawOmikujiStand(ctx, 1 * TILE_SIZE, 2 * TILE_SIZE);
  drawGsBallToriiAltar(ctx, 6 * TILE_SIZE, 2 * TILE_SIZE);
  drawShrineAmuletCounter(ctx, 11 * TILE_SIZE, 2 * TILE_SIZE);
  drawTemizuyaBasin(ctx, 1 * TILE_SIZE, 7 * TILE_SIZE);
  drawJohtoChronicleDesk(ctx, 12 * TILE_SIZE, 7 * TILE_SIZE);

  // Corner Stone Toro Lanterns at (1, 10) & (13, 10)
  drawStoneToroLantern(ctx, 1 * TILE_SIZE, 10 * TILE_SIZE);
  drawStoneToroLantern(ctx, 13 * TILE_SIZE, 10 * TILE_SIZE);

  // South Cedar & Emerald Exit Mat at (7, 11)
  const ex = 7 * TILE_SIZE;
  const ey = 11 * TILE_SIZE;
  ctx.fillStyle = '#181425';
  ctx.fillRect(ex - 2, ey, TILE_SIZE + 4, TILE_SIZE);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(ex, ey + 1, TILE_SIZE, TILE_SIZE - 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(ex + 1, ey + 2, TILE_SIZE - 2, 2);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(ex + 1, ey + 5, TILE_SIZE - 2, 9);
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 7, '#fef08a', 1, 'center', '#091a12');

  return canvas;
}

function drawIlexForestWindow(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 36;
  const h = 21;
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x - 2, y - 1, w + 4, h + 3);
  ctx.fillStyle = '#14532d';
  ctx.fillRect(x - 1, y, w + 2, h + 1);
  // Ilex Canopy Twilight Foliage
  ctx.fillStyle = '#064e3b';
  ctx.fillRect(x + 1, y + 2, w - 2, h - 2);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(x + 3, y + 6, 12, 13);
  ctx.fillRect(x + 19, y + 4, 13, 15);
  // Bamboo Shoji Lattice
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 12, y + 1, 2, h);
  ctx.fillRect(x + 23, y + 1, 2, h);
  ctx.fillRect(x + 1, y + 11, w - 2, 2);
}

function drawOmikujiStand(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Cedar Omikuji Drawer Cabinet
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 7);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 3, y + 6, w - 6, h - 9);

  // Drawer Compartments + White Omikuji Fortune Strips
  ctx.fillStyle = '#fef3c7';
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const dx = x + 6 + col * 8;
      const dy = y + 9 + row * 7;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(dx, dy, 6, 5);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(dx + 2, dy + 2, 2, 1);
    }
  }
  // Tied White Fortune Slips & Red Seal Box on Right
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 32, y + 8, 9, 12);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(x + 33, y + 10, 7, 2);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x + 34, y + 14, 5, 2);
}

function drawGsBallToriiAltar(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Hinoki Altar Plinth
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 4, y + 12, w - 8, h - 14);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 5, y + 13, w - 10, h - 16);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(x + 8, y + 14, w - 16, 4);

  // Miniature Vermilion Torii Archway over Center
  const cx = x + Math.floor(w / 2);
  ctx.fillStyle = '#181425';
  ctx.fillRect(cx - 12, y + 2, 24, 5);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(cx - 11, y + 3, 22, 3);
  ctx.fillRect(cx - 9, y + 6, 3, 12);
  ctx.fillRect(cx + 6, y + 6, 3, 12);

  // Sacred Gold & Silver GS Ball in Center
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx - 4, y + 10, 8, 4);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(cx - 4, y + 14, 8, 4);
  ctx.fillStyle = '#181425';
  ctx.fillRect(cx - 4, y + 13, 8, 2);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(cx - 1, y + 13, 2, 2);
}

function drawShrineAmuletCounter(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Vermilion Cloth-Draped Amulet Booth
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 2, y + 6, w - 4, h - 8);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(x + 3, y + 7, w - 6, h - 10);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 4, y + 8, w - 8, 7);

  // Luxury Ball, Quick Ball, Omamori Charm & Dawn Stone
  ctx.fillStyle = '#18181b';
  ctx.fillRect(x + 6, y + 9, 5, 5);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 7, y + 10, 3, 2);

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 14, y + 9, 5, 5);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 15, y + 10, 3, 2);

  // Omamori Lucky Charm & Dawn Stone
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x + 24, y + 8, 5, 7);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 25, y + 10, 3, 2);

  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 34, y + 9, 5, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 35, y + 10, 3, 3);
}

function drawTemizuyaBasin(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 1, y + h - 3, w - 2, 4);

  // Mossy Carved Stone Temizuya Trough
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 1, y + 3, w - 2, h - 5);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 2, y + 4, w - 4, h - 7);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(x + 2, y + 4, 4, 4);

  // Turquoise-Emerald Pure Spirit Water
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(x + 5, y + 7, w - 10, h - 13);
  ctx.fillStyle = '#2dd4bf';
  ctx.fillRect(x + 6, y + 8, w - 12, h - 15);
  ctx.fillStyle = '#ccfbf1';
  ctx.fillRect(x + 8, y + 10, 7, 3);

  // Green Bamboo Spout & Cedar Ladle
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(x + 3, y + 1, 7, 4);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + w - 9, y + 3, 6, 4);
}

function drawJohtoChronicleDesk(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 7);
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(x + 3, y + 6, w - 6, h - 9);

  // Unrolled Ancient Johto Map Scroll & Brass Seal
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 5, y + 9, 13, 10);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(x + 7, y + 11, 8, 2);
  ctx.fillRect(x + 7, y + 15, 6, 1);

  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 21, y + 9, 5, 7);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(x + 22, y + 11, 3, 3);
}

function drawStoneToroLantern(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + 3, y + 11, 10, 4);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 4, y + 8, 8, 5);
  ctx.fillStyle = '#475569';
  ctx.fillRect(x + 3, y + 4, 10, 5);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 6, y + 5, 4, 3);
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 2, y + 2, 12, 2);
}

// Bespoke Gen-4 Ecruteak Kimono Girl / Shrine Maiden Sayo Sprite Matrix
const SAYO_PALETTE: Record<string, string> = {
  K: '#181425',
  H: '#1e1b4b',
  G: '#facc15',
  S: '#ffd6bd',
  W: '#ffffff',
  R: '#dc2626',
  r: '#991b1b',
  P: '#f472b6',
};

const SAYO_MATRIX: string[] = [
  '.....KKKKKKK.....',
  '...KKHHHHHHHKK...',
  '..KHHHHGPHHHHHK..',
  '..KHHKSSSSSKHHK..',
  '..KHHKSSKSSKHHK..',
  '...KKKSSSSSKKK...',
  '....KKWWWWWKK....',
  '...KWWWRRRWWWK...',
  '..KSSKWWWWWKKSSK.',
  '..KSSKRRRRRRKSSK.',
  '...KKKRRRRRRKKK..',
  '....KRRRRRRRRK...',
  '....KRrRRRRrRK...',
  '....KRRRRRRRRK...',
  '.....KWWK.WWK....',
  '.....KKK..KKK....',
];

function drawShrineMaidenSayo(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number) {
  const bob = Math.sin(tick * 0.08) * 0.5;
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(x + 8, y + 14, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  drawPixelMatrix(ctx, SAYO_MATRIX, SAYO_PALETTE, x - 1, Math.round(y - 3 + bob), 1, false);
  ctx.restore();
}

export function drawShrineDynamic(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator
) {
  const sideState = getCachedSideQuests();
  const gsActive = shrineVisualState.gsChimeLit || sideState.ilexToriiCompleted;

  // 1. Drifting Forest Fireflies in Bamboo Twilight Windows
  for (const wx of [1 * TILE_SIZE + 8, 11 * TILE_SIZE + 8]) {
    const wy = 5;
    const fx = Math.round(Math.sin(tick * 0.09 + wx) * 6);
    const fy = Math.round(Math.cos(tick * 0.11 + wx) * 3);
    ctx.fillStyle = Math.floor(tick / 15) % 2 === 0 ? '#fde047' : '#86efac';
    ctx.fillRect(wx + 10 + fx, wy + 7 + fy, 2, 2);
    ctx.fillRect(wx + 24 - fx, wy + 13 - fy, 2, 2);
  }

  // 2. GS Ball Altar Glow & Chime Resonance (6..8, 2..3)
  if (gsActive || Math.floor(tick / 20) % 2 === 0) {
    ctx.fillStyle = gsActive ? '#fef08a' : 'rgba(253, 224, 71, 0.7)';
    ctx.fillRect(7 * TILE_SIZE + 7, 2 * TILE_SIZE + 11, 2, 2);
  }
  if (gsActive) {
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(6 * TILE_SIZE + 8, 3 * TILE_SIZE + 9, 2, 2);
    ctx.fillRect(8 * TILE_SIZE + 6, 3 * TILE_SIZE + 9, 2, 2);
  }

  // 3. Temizuya Spirit Basin Ripples & Stone Toro Flames
  const ripple = Math.floor((tick * 0.1) % 6);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
  ctx.fillRect(1 * TILE_SIZE + 7 + ripple, 7 * TILE_SIZE + 11, 5, 1);

  for (const bx of [1 * TILE_SIZE, 13 * TILE_SIZE]) {
    const by = 10 * TILE_SIZE;
    ctx.fillStyle = Math.floor(tick / 12) % 2 === 0 ? '#fef08a' : '#f59e0b';
    ctx.fillRect(bx + 6, by + 5, 4, 3);
  }

  // 4. Shrine Maiden Sayo at (5, 3)
  drawShrineMaidenSayo(ctx, 5 * TILE_SIZE, 3 * TILE_SIZE, tick);

  // 5. Animated PMD Celebi hovering at (9, 3)
  const celCx = 9 * TILE_SIZE + 8;
  const celCy = 3 * TILE_SIZE + 10 + Math.sin(tick * 0.14) * 1.4;
  const celHappy = Date.now() < celebiHappyUntil || shrineVisualState.celebiFed;
  ctx.save();
  ctx.fillStyle = 'rgba(74, 222, 128, 0.25)';
  ctx.beginPath();
  ctx.ellipse(celCx, 3 * TILE_SIZE + 14, 7.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  const drewCelebi = pmdAnimator?.draw(ctx, 'celebi', 'idle', 'down', celCx, celCy, tick, 0.72);
  if (!drewCelebi) {
    ctx.fillStyle = '#86efac';
    ctx.beginPath();
    ctx.arc(celCx, celCy - 4, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (celHappy && Math.floor(tick / 12) % 2 === 0) {
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(celCx + 5, 3 * TILE_SIZE - 4, 2, 2);
  }
  ctx.restore();

  // 6. Animated PMD Guardian Gardevoir at (9, 7)
  const garCx = 9 * TILE_SIZE + 8;
  const garCy = 7 * TILE_SIZE + 11;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.26)';
  ctx.beginPath();
  ctx.ellipse(garCx, garCy + 4, 8, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  const drewGar = pmdAnimator?.draw(ctx, 'gardevoir', 'idle', 'down', garCx, garCy, tick, 0.72);
  if (!drewGar) {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(garCx, garCy - 5, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 7. Highlight Bracket Synced with Active Tab / Clicked Station
  if (highlightedShrinePropId) {
    const hi = SHRINE_PROPS.find((p) => p.id === highlightedShrinePropId);
    if (hi) {
      const pulse = 0.65 + 0.35 * Math.sin(tick * 0.14);
      const isNpc =
        hi.id === 'maiden-sayo' || hi.id === 'shrine-celebi' || hi.id === 'guardian-gardevoir';
      const bxHi = hi.x * TILE_SIZE - 2;
      const byHi = hi.y * TILE_SIZE - (isNpc ? 8 : 2);
      const bwHi = hi.w * TILE_SIZE + 4;
      const bhHi = hi.h * TILE_SIZE + (isNpc ? 10 : 4);
      const arrowBob = Math.round(Math.sin(tick * 0.16) * 1.5);

      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#4ade80';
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
      ctx.fillStyle = '#14532d';
      ctx.fillRect(cxArrow - 3, ayArrow - 1, 7, 1.5);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cxArrow - 2, ayArrow, 5, 1.5);
      ctx.fillRect(cxArrow - 1, ayArrow + 1.5, 3, 1.5);
      ctx.fillRect(cxArrow, ayArrow + 3, 1, 1);
      ctx.restore();
    }
  }

  // 8. Burst Forest Light Particles
  if (shrineParticles.length > 0) {
    ctx.save();
    for (let i = shrineParticles.length - 1; i >= 0; i--) {
      const pt = shrineParticles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.03;
      pt.life--;
      if (pt.life <= 0) {
        shrineParticles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.min(1, pt.life / 12);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.restore();
  }

  // 9. Floating Blessing Text
  if (activeShrineFx) {
    const elapsed = performance.now() - activeShrineFx.startTick;
    if (elapsed < 2400) {
      const progress = elapsed / 2400;
      const floatY = activeShrineFx.y - progress * 18;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - progress * 0.85);
      drawPixelText(ctx, activeShrineFx.text, activeShrineFx.x, floatY, activeShrineFx.color, 1, 'center', '#091a12');
      ctx.restore();
    } else {
      activeShrineFx = null;
    }
  }
}
