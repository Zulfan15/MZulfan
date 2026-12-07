import { TILE_SIZE, drawPixelMatrix } from './sprites';
import { drawNpcCharacterOverworld } from './npcCharacterSprites';
import { drawPixelText } from './devScene';
import type { Dir } from './types';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';

export const NEIGHBOUR_COLS = 15;
export const NEIGHBOUR_ROWS = 12;

export const NEIGHBOUR_SPAWN: { x: number; y: number; dir: Dir } = {
  x: 7,
  y: 10,
  dir: 'up',
};

export interface NeighbourProp {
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
export const NEIGHBOUR_COLLISION: number[] = [
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=0: North Cottage Timber & Hearth Wall
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=1: Windows & DAY CARE Fireplace Chimney
  1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, // Y=2: Hearth Apron & Upper Tops
  1, 1, 1, 1, 0, 1, 0, 0, 0, 1, 0, 1, 1, 1, 1, // Y=3: Egg Incubator(1..3), Maya(5,3), Open Hearth(6..8), Eevee(9,3), Link-Trade(11..13)
  1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, // Y=4: Egg Incubator(1..3), Wide Sunlit Walkway, Link-Trade(11..13)
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=5: Open Cottage Living Room Promenade
  1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, // Y=6: Fireside Oolong Tea(6,6) + Animated PMD Gardevoir(9,6) on Hearth Rug
  1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, // Y=7: Sparring Battle TV(1..3), Open Rug, Name Rater & Grooming Shelf(11..13)
  1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, // Y=8: Sparring Battle TV(1..3), Open Rug, Name Rater & Grooming Shelf(11..13)
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=9: South Cottage Walkway
  1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, // Y=10: Hydrangea Planters(1,10 & 13,10) + Spawn(7,10)
  1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, // Y=11: South Wall & Cottage Exit Mat at (7,11)
];

export const NEIGHBOUR_PROPS: NeighbourProp[] = [
  {
    id: 'neighbour-maya',
    x: 5,
    y: 3,
    w: 1,
    h: 1,
    label: 'Rival Maya · Day Care Co-Host',
    target: { type: 'event', name: 'neighbour-maya' },
  },
  {
    id: 'eevee-companion',
    x: 9,
    y: 3,
    w: 1,
    h: 1,
    label: 'Eevee · Day Care Mascot',
    target: { type: 'event', name: 'eevee-companion' },
  },
  {
    id: 'guestbook-board',
    x: 1,
    y: 3,
    w: 3,
    h: 2,
    label: 'Mystery Egg Incubator Pods',
    target: { type: 'event', name: 'guestbook-board' },
  },
  {
    id: 'coop-table',
    x: 11,
    y: 3,
    w: 3,
    h: 2,
    label: 'Poké-Link Trade Machine',
    target: { type: 'event', name: 'coop-table' },
  },
  {
    id: 'fireplace-hearth',
    x: 6,
    y: 6,
    w: 1,
    h: 1,
    label: 'Fireside Oolong Tea Table',
    target: { type: 'event', name: 'fireplace-hearth' },
  },
  {
    id: 'daycare-gardevoir',
    x: 9,
    y: 6,
    w: 1,
    h: 1,
    label: 'Gardevoir · Day Care Guardian',
    target: { type: 'event', name: 'daycare-gardevoir' },
  },
  {
    id: 'retro-console',
    x: 1,
    y: 7,
    w: 3,
    h: 2,
    label: 'Rival Sparring Battle TV',
    target: { type: 'event', name: 'retro-console' },
  },
  {
    id: 'mentorship-shelf',
    x: 11,
    y: 7,
    w: 3,
    h: 2,
    label: 'Name Rater & Grooming Shelf',
    target: { type: 'event', name: 'mentorship-shelf' },
  },
  {
    id: 'exit',
    x: 7,
    y: 11,
    w: 1,
    h: 1,
    label: 'Return to Town Square',
    target: { type: 'place', id: 'town' },
  },
];

export type NeighbourEffectKind = 'heart' | 'egg' | 'warm' | 'spar' | 'trade' | 'rater';

interface NeighbourFloatingFx {
  text: string;
  color: string;
  x: number;
  y: number;
  startTick: number;
}

interface NeighbourParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
}

let activeNeighbourFx: NeighbourFloatingFx | null = null;
let highlightedNeighbourPropId: string | null = null;
let neighbourParticles: NeighbourParticle[] = [];
let gardevoirBlessingUntil = 0;
let neighbourVisualState = {
  eggCount: 0,
  eggsReady: 0,
  mayaTradeDone: false,
  inSparring: false,
  eggColors: [] as string[],
  boardedSpecies: [] as Array<{ speciesId: string; color: string; isShiny?: boolean }>,
};

export function triggerNeighbourGardevoirBlessing(durationMs = 1500) {
  gardevoirBlessingUntil = Date.now() + durationMs;
  triggerNeighbourAnimation('GARDEVOIR FAIRY BLESSING!', '#f472b6', 'heart', 'daycare-gardevoir');
}

export function setHighlightedNeighbourStation(propId: string | null) {
  highlightedNeighbourPropId = propId;
}

export function syncNeighbourVisualState(patch: {
  eggCount?: number;
  eggsReady?: number;
  mayaTradeDone?: boolean;
  inSparring?: boolean;
  eggColors?: string[];
  boardedSpecies?: Array<{ speciesId: string; color: string; isShiny?: boolean }>;
}) {
  if (typeof patch.eggCount === 'number') {
    neighbourVisualState.eggCount = Math.max(0, Math.min(3, Math.floor(patch.eggCount)));
  }
  if (typeof patch.eggsReady === 'number') {
    neighbourVisualState.eggsReady = Math.max(0, Math.min(3, Math.floor(patch.eggsReady)));
  }
  if (typeof patch.mayaTradeDone === 'boolean') {
    neighbourVisualState.mayaTradeDone = patch.mayaTradeDone;
  }
  if (typeof patch.inSparring === 'boolean') {
    neighbourVisualState.inSparring = patch.inSparring;
  }
  if (Array.isArray(patch.eggColors)) {
    neighbourVisualState.eggColors = patch.eggColors.slice(0, 3);
  }
  if (Array.isArray(patch.boardedSpecies)) {
    neighbourVisualState.boardedSpecies = patch.boardedSpecies.slice(0, 2);
  }
}

export function triggerNeighbourAnimation(
  text = 'FRIENDSHIP LEVEL UP!',
  color = '#fbbf24',
  kind: NeighbourEffectKind = 'heart',
  propId?: string
) {
  const defaultPropByKind: Record<NeighbourEffectKind, string> = {
    heart: 'eevee-companion',
    egg: 'guestbook-board',
    warm: 'fireplace-hearth',
    spar: 'retro-console',
    trade: 'coop-table',
    rater: 'mentorship-shelf',
  };
  const resolvedId = propId || defaultPropByKind[kind];
  const prop = NEIGHBOUR_PROPS.find((p) => p.id === resolvedId);
  const totalW = NEIGHBOUR_COLS * TILE_SIZE;
  const rawX = prop ? (prop.x + prop.w / 2) * TILE_SIZE : 7.5 * TILE_SIZE;
  const clampedX = Math.max(54, Math.min(totalW - 54, rawX));
  const startY = prop ? Math.max(26, prop.y * TILE_SIZE - 4) : 3.2 * TILE_SIZE;

  activeNeighbourFx = {
    text,
    color,
    x: clampedX,
    y: startY,
    startTick: performance.now(),
  };

  const palette =
    kind === 'heart'
      ? ['#f43f5e', '#fb7185', '#fde047', '#ffffff']
      : kind === 'warm'
        ? ['#f97316', '#fbbf24', '#fef08a', '#fb7185']
        : kind === 'egg'
          ? ['#4ade80', '#fde047', '#38bdf8', '#ffffff']
          : kind === 'spar'
            ? ['#38bdf8', '#c084fc', '#fde047', '#ffffff']
            : ['#fde047', '#f59e0b', '#fb7185', '#ffffff'];

  const originX = prop ? (prop.x + prop.w / 2) * TILE_SIZE : 7.5 * TILE_SIZE;
  const originY = prop ? (prop.y + prop.h / 2) * TILE_SIZE : 4 * TILE_SIZE;
  for (let i = 0; i < 14; i++) {
    const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.35;
    const speed = 0.45 + Math.random() * 0.9;
    neighbourParticles.push({
      x: originX + (Math.random() - 0.5) * 8,
      y: originY + (Math.random() - 0.5) * 6,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.55,
      color: palette[i % palette.length],
      size: Math.random() < 0.35 ? 2 : 1.5,
      life: 26 + Math.floor(Math.random() * 18),
    });
  }
  if (neighbourParticles.length > 56) {
    neighbourParticles = neighbourParticles.slice(-56);
  }
}

export function createNeighbourBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = NEIGHBOUR_COLS * TILE_SIZE;
  canvas.height = NEIGHBOUR_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;

  // 1. Warm Sunlit Honey-Pine Cottage Floorboards (brighter, cleaner & cozier)
  for (let y = 0; y < NEIGHBOUR_ROWS; y++) {
    for (let x = 0; x < NEIGHBOUR_COLS; x++) {
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const isAlt = (x + y) % 2 === 0;
      ctx.fillStyle = isAlt ? '#9f693e' : '#956138';
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

      // Gentle plank seams & staggered wood joints
      ctx.fillStyle = '#7e4f2c';
      ctx.fillRect(px, py + 7, TILE_SIZE, 1);
      ctx.fillRect(px, py + 15, TILE_SIZE, 1);
      ctx.fillRect(px + (isAlt ? 6 : 12), py, 1, 7);
      ctx.fillRect(px + (isAlt ? 11 : 4), py + 8, 1, 7);

      // Soft sunlit grain highlight
      ctx.fillStyle = 'rgba(255, 245, 214, 0.1)';
      if ((x + y * 3) % 3 === 0) ctx.fillRect(px + 2, py + 2, 5, 1);
      if ((x * 2 + y) % 4 === 0) ctx.fillRect(px + 7, py + 10, 6, 1);
    }
  }

  // Ambient 2.5D Wall Occlusion Shadows
  ctx.fillStyle = 'rgba(35, 18, 8, 0.24)';
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE + 8, (NEIGHBOUR_COLS - 2) * TILE_SIZE, 4);
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, 3, (NEIGHBOUR_ROWS - 3) * TILE_SIZE);
  ctx.fillRect((NEIGHBOUR_COLS - 1) * TILE_SIZE - 3, 2 * TILE_SIZE, 3, (NEIGHBOUR_ROWS - 3) * TILE_SIZE);
  ctx.fillRect(TILE_SIZE, (NEIGHBOUR_ROWS - 1) * TILE_SIZE - 3, (NEIGHBOUR_COLS - 2) * TILE_SIZE, 3);

  // 2. ZONE A (Top-Left): Pastel Mint & Cream Nursery Hatchery Floor (x: 1..3, y: 2..5)
  const nsX = 1 * TILE_SIZE;
  const nsY = 2 * TILE_SIZE + 8;
  const nsW = 3 * TILE_SIZE + 4;
  const nsH = 3 * TILE_SIZE - 4;
  ctx.fillStyle = '#5c361d';
  ctx.fillRect(nsX, nsY, nsW + 2, nsH + 2);
  for (let ty = 0; ty < nsH; ty += 8) {
    for (let tx = 0; tx < nsW; tx += 8) {
      const light = ((tx / 8) + (ty / 8)) % 2 === 0;
      ctx.fillStyle = light ? '#f0fdf4' : '#bbf7d0';
      ctx.fillRect(nsX + tx, nsY + ty, Math.min(8, nsW - tx), Math.min(8, nsH - ty));
    }
  }

  // 3. ZONE B (Top-Right): Poké-Link Trade Station Slate-Indigo Mat (x: 11..13, y: 2..5)
  const trX = 11 * TILE_SIZE - 4;
  const trY = 2 * TILE_SIZE + 8;
  const trW = 3 * TILE_SIZE + 4;
  const trH = 3 * TILE_SIZE - 4;
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(trX, trY, trW, trH);
  ctx.fillStyle = '#312e81';
  ctx.fillRect(trX + 2, trY + 2, trW - 4, trH - 4);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1;
  ctx.strokeRect(trX + 3.5, trY + 3.5, trW - 7, trH - 7);

  // 4. ZONE C (Center): Balanced Cozy Crimson & Cream Hearth Lounge Rug (x: 5..9, y: 4..8)
  const rugX = 5 * TILE_SIZE - 2;
  const rugY = 4 * TILE_SIZE + 2;
  const rugW = 5 * TILE_SIZE + 4;
  const rugH = 4 * TILE_SIZE + 6;
  ctx.fillStyle = 'rgba(20, 10, 5, 0.34)';
  ctx.fillRect(rugX + 2, rugY + 2, rugW, rugH);
  // Outer cream/gold tassel fringe
  ctx.fillStyle = '#f59e0b';
  for (let fy = rugY + 2; fy < rugY + rugH - 2; fy += 4) {
    ctx.fillRect(rugX - 2, fy, 2, 2);
    ctx.fillRect(rugX + rugW, fy, 2, 2);
  }
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(rugX, rugY, rugW, rugH);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(rugX + 2.5, rugY + 2.5, rugW - 5, rugH - 5);
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(rugX + 6, rugY + 6, rugW - 12, rugH - 12);
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 1;
  ctx.strokeRect(rugX + 8.5, rugY + 8.5, rugW - 17, rugH - 17);
  // Woven gold corner ornaments
  for (const [ox, oy] of [
    [rugX + 10, rugY + 10],
    [rugX + rugW - 14, rugY + 10],
    [rugX + 10, rugY + rugH - 14],
    [rugX + rugW - 14, rugY + rugH - 14],
  ]) {
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(ox, oy, 4, 4);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(ox + 1, oy + 1, 2, 2);
  }
  // Walkable Cozy Floor Sitting Cushions flanking Fireside Tea Table (at 5,6 & 7,6)
  for (const [cx, col, trim] of [
    [5 * TILE_SIZE + 8, '#0f766e', '#5eead4'],
    [7 * TILE_SIZE + 8, '#b45309', '#fde68a'],
  ] as const) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, 6 * TILE_SIZE + 10, 6.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(cx, 6 * TILE_SIZE + 9, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = trim;
    ctx.fillRect(cx - 2, 6 * TILE_SIZE + 8, 4, 2);
  }

  // 5. ZONE D (Bottom-Left): Rival Sparring Gaming Mat (x: 1..3, y: 7..9)
  const spX = 1 * TILE_SIZE;
  const spY = 7 * TILE_SIZE;
  const spW = 3 * TILE_SIZE + 4;
  const spH = 2 * TILE_SIZE + 10;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(spX, spY, spW, spH);
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(spX + 2, spY + 2, spW - 4, spH - 4);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(spX + 4, spY + 4, spW - 8, spH - 8);
  ctx.fillStyle = 'rgba(250, 204, 21, 0.45)';
  ctx.fillRect(spX + 4, spY + spH - 6, spW - 8, 2);

  // 6. ZONE E (Bottom-Right): Name Rater & Grooming Boutique Rug (x: 11..13, y: 7..9)
  const rtX = 11 * TILE_SIZE - 4;
  const rtY = 7 * TILE_SIZE;
  const rtW = 3 * TILE_SIZE + 4;
  const rtH = 2 * TILE_SIZE + 10;
  ctx.fillStyle = '#14532d';
  ctx.fillRect(rtX, rtY, rtW, rtH);
  for (let ty = 2; ty < rtH - 2; ty += 8) {
    for (let tx = 2; tx < rtW - 2; tx += 8) {
      const light = (((tx - 2) / 8) + ((ty - 2) / 8)) % 2 === 0;
      ctx.fillStyle = light ? '#fef9c3' : '#dcfce7';
      ctx.fillRect(rtX + tx, rtY + ty, Math.min(8, rtW - 2 - tx), Math.min(8, rtH - 2 - ty));
    }
  }

  // 7. Entry Welcome Runner from Exit Door (7, 11) up to Center Hearth Rug
  const enX = 6 * TILE_SIZE + 6;
  const enY = 9 * TILE_SIZE - 2;
  const enW = 2 * TILE_SIZE + 4;
  const enH = 2 * TILE_SIZE + 2;
  ctx.fillStyle = '#78350f';
  ctx.fillRect(enX, enY, enW, enH);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(enX + 1, enY + 1, enW - 2, enH - 2);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(enX + 3, enY + 1, 2, enH - 2);
  ctx.fillRect(enX + enW - 5, enY + 1, 2, enH - 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(enX + enW / 2 - 2, enY + 9, 4, 4);
  ctx.fillRect(enX + enW / 2 - 2, enY + 21, 4, 4);

  // 8. North Cottage Stucco & Cedar Timber Wall (Y=0..2)
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(TILE_SIZE, 4, (NEIGHBOUR_COLS - 2) * TILE_SIZE, 2 * TILE_SIZE + 8);
  ctx.fillStyle = '#5c2d0c';
  ctx.fillRect(TILE_SIZE, 4, (NEIGHBOUR_COLS - 2) * TILE_SIZE, 5);
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE + 6, (NEIGHBOUR_COLS - 2) * TILE_SIZE, 6);
  for (const bx of [1, 4, 6, 9, 11, 14]) {
    ctx.fillRect(bx * TILE_SIZE - 2, 4, 4, 2 * TILE_SIZE + 8);
  }
  ctx.fillStyle = '#78350f';
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, (NEIGHBOUR_COLS - 2) * TILE_SIZE, 8);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, (NEIGHBOUR_COLS - 2) * TILE_SIZE, 1);

  // 9. Sunlit Cottage Windows with Blue Shutters & Warm Daylight Beams
  drawCottageWindow(ctx, 2 * TILE_SIZE + 2, 10);
  drawCottageWindow(ctx, 11 * TILE_SIZE + 2, 10);
  ctx.save();
  ctx.fillStyle = 'rgba(254, 249, 195, 0.1)';
  ctx.fillRect(2 * TILE_SIZE, 38, 32, 22);
  ctx.fillRect(11 * TILE_SIZE, 38, 32, 22);
  ctx.restore();

  // 10. Center Brick Hearth Fireplace (x: 6..8, y: 0..2) — 100% Unobstructed!
  const fpX = 6 * TILE_SIZE;
  const fpY = 2;
  const fpW = 3 * TILE_SIZE;
  const fpH = 2 * TILE_SIZE + 12;
  ctx.fillStyle = '#475569';
  ctx.fillRect(fpX - 2, fpY, fpW + 4, fpH);
  ctx.fillStyle = '#9a3412';
  ctx.fillRect(fpX, fpY + 4, fpW, fpH - 4);
  ctx.fillStyle = '#7c2d12';
  for (let by = fpY + 8; by < fpY + fpH - 6; by += 6) {
    ctx.fillRect(fpX, by, fpW, 1);
  }
  ctx.fillStyle = '#451a03';
  ctx.fillRect(fpX - 4, fpY + 15, fpW + 8, 5);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(fpX - 3, fpY + 15, fpW + 6, 1.5);
  // Framed DAY CARE plaque
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(fpX + 4, fpY + 3, fpW - 8, 11);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1;
  ctx.strokeRect(fpX + 4.5, fpY + 3.5, fpW - 9, 10);
  drawPixelText(ctx, 'DAY CARE', fpX + fpW / 2, fpY + 6, '#fef08a', 1, 'center', '#0f172a');
  // Firebox & logs
  ctx.fillStyle = '#18181b';
  ctx.fillRect(fpX + 8, fpY + 21, fpW - 16, 22);
  ctx.fillStyle = '#5c2d0c';
  ctx.fillRect(fpX + 12, fpY + 37, 24, 4);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(fpX + 15, fpY + 35, 18, 3);
  // Stone hearth floor apron
  ctx.fillStyle = '#64748b';
  ctx.fillRect(fpX - 2, fpY + fpH - 2, fpW + 4, 6);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(fpX, fpY + fpH - 1, fpW, 2);

  // 11. Station 1 (Top-Left): AUTHENTIC 3-Pod Glass Pokémon Egg Incubator (x: 1..3, y: 3..4)
  drawEggIncubatorStation(ctx, 1 * TILE_SIZE, 3 * TILE_SIZE);

  // 12. Station 2 (Top-Right): AUTHENTIC Poké-Link Trade Capsule Machine (x: 11..13, y: 3..4)
  drawLinkTradeMachine(ctx, 11 * TILE_SIZE, 3 * TILE_SIZE);

  // 13. Station 3 (Center Hearth Rug): Cozy Fireside Oolong Tea Table (x: 6, y: 6)
  drawFiresideTeaTable(ctx, 6 * TILE_SIZE, 6 * TILE_SIZE);

  // 14. Station 4 (Bottom-Left): Rival Sparring Battle TV & Retro Console (x: 1..3, y: 7..8)
  drawSparringMonitorCorner(ctx, 1 * TILE_SIZE, 7 * TILE_SIZE);

  // 15. Station 5 (Bottom-Right): Name Rater & Grooming Library (x: 11..13, y: 7..8)
  drawNameRaterLibrary(ctx, 11 * TILE_SIZE, 7 * TILE_SIZE);

  // 16. Lush Oak Barrel Hydrangea Planters at South Corners (x=1, y=10 & x=13, y=10)
  drawCottagePlanter(ctx, 1 * TILE_SIZE, 10 * TILE_SIZE, '#38bdf8');
  drawCottagePlanter(ctx, 13 * TILE_SIZE, 10 * TILE_SIZE, '#f472b6');

  // 17. Perimeter Timber Framing & South Exit Mat at (7, 11)
  ctx.fillStyle = '#271409';
  ctx.fillRect(0, 0, TILE_SIZE, NEIGHBOUR_ROWS * TILE_SIZE);
  ctx.fillRect((NEIGHBOUR_COLS - 1) * TILE_SIZE, 0, TILE_SIZE, NEIGHBOUR_ROWS * TILE_SIZE);
  ctx.fillRect(0, (NEIGHBOUR_ROWS - 1) * TILE_SIZE, 7 * TILE_SIZE, TILE_SIZE);
  ctx.fillRect(8 * TILE_SIZE, (NEIGHBOUR_ROWS - 1) * TILE_SIZE, 7 * TILE_SIZE, TILE_SIZE);

  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 1;
  ctx.strokeRect(TILE_SIZE - 0.5, 3.5, (NEIGHBOUR_COLS - 2) * TILE_SIZE + 1, (NEIGHBOUR_ROWS - 1) * TILE_SIZE - 3);

  const ex = 7 * TILE_SIZE;
  const ey = 11 * TILE_SIZE;
  ctx.fillStyle = '#78350f';
  ctx.fillRect(ex - 2, ey, TILE_SIZE + 4, TILE_SIZE);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(ex, ey + 2, TILE_SIZE, TILE_SIZE - 4);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(ex + 2, ey + 4, TILE_SIZE - 4, 2);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(ex + 1, ey + 7, TILE_SIZE - 2, 7);
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 8, '#fffbeb', 1, 'center', '#271409');

  return canvas;
}

function drawCottageWindow(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 28;
  const h = 20;
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x - 5, y, 5, h);
  ctx.fillRect(x + w, y, 5, h);
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(x - 4, y + 3, 3, h - 6);
  ctx.fillRect(x + w + 1, y + 3, 3, h - 6);
  ctx.fillStyle = '#5c2d0c';
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(x + 2, y + 2, w - 4, 8);
  ctx.fillStyle = '#86efac';
  ctx.fillRect(x + 1, y + h - 5, w - 2, 4);
  ctx.fillStyle = '#5c2d0c';
  ctx.fillRect(x + w / 2 - 1, y, 2, h);
  ctx.fillRect(x, y + h / 2 - 1, w, 2);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x - 2, y + h, w + 4, 4);
  const colors = ['#ef4444', '#ec4899', '#fbbf24', '#ef4444'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = colors[i];
    ctx.fillRect(x + 2 + i * 6, y + h - 2, 3, 3);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(x + 3 + i * 6, y + h, 2, 2);
  }
}

function drawEggIncubatorStation(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  // Drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 2, y + h - 3, w - 2, 4);

  // Cream & Mint Day Care Nursery Cabinet Base
  ctx.fillStyle = '#14532d';
  ctx.fillRect(x + 1, y + 4, w - 2, h - 6);
  ctx.fillStyle = '#fefce8'; // Crisp warm ivory cabinet
  ctx.fillRect(x + 2, y + 5, w - 4, h - 8);
  ctx.fillStyle = '#22c55e'; // Mint nursery accent bar
  ctx.fillRect(x + 2, y + h - 10, w - 4, 4);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(x + 2, y + h - 6, w - 4, 3);

  // 3 Curved Glass Incubation Pods + Golden Straw Nests
  for (let i = 0; i < 3; i++) {
    const px = x + 4 + i * 14;
    const py = y + 3;
    // Glass dome housing
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px, py, 12, 16);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(px + 1, py + 1, 10, 14);
    // Warm amber incubation interior glow
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(px + 2, py + 3, 8, 10);
    // Golden straw nest bed at bottom of pod
    ctx.fillStyle = '#d97706';
    ctx.fillRect(px + 2, py + 11, 8, 3);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(px + 3, py + 11, 6, 1);
    // Curved glass reflection glint
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + 2, py + 2, 2, 4);
    // Pod status LED on cabinet front
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(px + 4, y + h - 9, 4, 2);
  }
}

function drawLinkTradeMachine(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fillRect(x + 2, y + h - 3, w - 2, 4);

  // Matte Silver & Indigo Poké-Link Console Chassis
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 1, y + 3, w - 2, h - 5);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + 2, y + 4, w - 4, h - 7);
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 2, y + h - 9, w - 4, 6);

  // Left & Right Glowing Poké Ball Transfer Cradles
  for (const [cx, topCol] of [
    [x + 11, '#dc2626'],
    [x + 37, '#f59e0b'],
  ] as const) {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(cx, y + 13, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(cx, y + 13, 5.5, 0, Math.PI * 2);
    ctx.fill();
    // Poké Ball / Shiny Gold Ball resting inside cradle
    ctx.fillStyle = topCol;
    ctx.fillRect(cx - 3, y + 10, 6, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 3, y + 13, 6, 3);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - 3, y + 12.5, 6, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 1, y + 12, 2, 2);
  }

  // Center Link Cable Bridge & Trade Status Screen
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 18, y + 12, 12, 2);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 18, y + 21, 12, 6);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(x + 20, y + 23, 8, 2);
}

function drawFiresideTeaTable(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(x + 8, y + 13, 8.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.arc(x + 8, y + 8, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.arc(x + 8, y + 7.5, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.arc(x + 8, y + 7, 5, 0, Math.PI * 2);
  ctx.fill();

  // Emerald ceramic teapot, 2 porcelain teacups & pink Poffin pastry
  ctx.fillStyle = '#0d9488';
  ctx.fillRect(x + 5, y + 3, 5, 5);
  ctx.fillStyle = '#99f6e4';
  ctx.fillRect(x + 6, y + 4, 2, 2);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 11, y + 6, 3, 3);
  ctx.fillRect(x + 3, y + 9, 3, 3);
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(x + 8, y + 10, 3, 2);
}

function drawSparringMonitorCorner(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fillRect(x + 2, y + 5, w - 2, h - 3);

  // Vintage media credenza
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 2, y + 4, w - 4, 18);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 4, y + 6, w - 8, 14);

  // Wide CRT Battle Monitor with VS Battle HP Bars
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 6, y + 1, 24, 16);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x + 8, y + 3, 20, 12);
  // Battle arena backdrop + HP bars
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(x + 9, y + 4, 18, 5);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(x + 9, y + 9, 18, 5);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(x + 10, y + 5, 6, 1.5);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 20, y + 5, 6, 1.5);
  // Tiny battlers facing off
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 11, y + 10, 3, 3);
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(x + 22, y + 9, 3, 3);

  // Retro Console & 2 Wired Controllers
  ctx.fillStyle = '#6366f1';
  ctx.fillRect(x + 33, y + 7, 9, 9);
  ctx.fillStyle = '#a5b4fc';
  ctx.fillRect(x + 35, y + 9, 5, 4);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x + 10, y + 24, 8, 4);
  ctx.fillRect(x + 25, y + 24, 8, 4);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x + 15, y + 25, 2, 2);
  ctx.fillRect(x + 30, y + 25, 2, 2);
}

function drawNameRaterLibrary(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fillRect(x + 2, y + 4, w - 2, h - 2);

  // Oak Bookcase Body
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 4, y + 4, w - 8, h - 8);

  // 2 Rows of Colorful Friendship & Evolution Encyclopedias
  const bookColors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#a855f7', '#ec4899', '#06b6d4'];
  for (let row = 0; row < 2; row++) {
    const sy = y + 6 + row * 10;
    ctx.fillStyle = '#271409';
    ctx.fillRect(x + 6, sy, w - 12, 8);
    for (let bx = x + 7; bx < x + w - 9; bx += 4) {
      ctx.fillStyle = bookColors[(bx + row * 3) % bookColors.length];
      ctx.fillRect(bx, sy + 1, 3, 7);
    }
  }

  // Top Shelf: Gold Poké Ball Trophy + Pink Grooming Ribbon Cushion + Framed Bond Cert
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(x + 7, y - 2, 6, 4);
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(x + 18, y - 1, 8, 3);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 21, y - 2, 2, 2);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 31, y - 2, 9, 4);
}

function drawCottagePlanter(ctx: CanvasRenderingContext2D, x: number, y: number, bloomColor: string) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + 3, y + 14, 10, 2);
  // Banded oak barrel pot
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 3, y + 7, 10, 8);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 4, y + 8, 8, 6);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + 4, y + 10, 8, 1);
  // Layered emerald hydrangea foliage
  ctx.fillStyle = '#14532d';
  ctx.fillRect(x + 2, y + 2, 12, 6);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(x + 3, y, 10, 6);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(x + 5, y + 1, 6, 3);
  // Crisp blossom clusters
  ctx.fillStyle = bloomColor;
  ctx.fillRect(x + 3, y + 1, 3, 3);
  ctx.fillRect(x + 9, y + 2, 3, 3);
  ctx.fillRect(x + 6, y + 4, 3, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 4, y + 2, 1, 1);
  ctx.fillRect(x + 10, y + 3, 1, 1);
}

// Crisp Gen-4 Pixel-Matrix Eevee Mascot Sprite (16×16 with dark outline, ears, cream mane & wagging tail)
const EEVEE_PALETTE: Record<string, string> = {
  K: '#1c1917', // crisp outline & eyes
  D: '#6b3410', // dark inner ear / fur shade
  B: '#b46024', // warm chestnut coat
  L: '#d6833c', // sunlit coat highlight
  C: '#fff6d6', // fluffy cream ruff & tail tip
  S: '#e6d3a3', // cream mane shadow
  W: '#ffffff', // eye shine
  P: '#f472b6', // tiny blush
};

const EEVEE_SPRITE_MATRIX: string[] = [
  '..KK........KK..',
  '.KDK........KDK.',
  '.KDBK......KBDK.',
  '..KBBK....KBBK..',
  '..KBBKKKKKKBBK..',
  '...KLLLLLLLLK...',
  '..KLLBBBBBBLLK..',
  '..KBKWBBBBWKBK..',
  '..KBPBKKBBBPBK..',
  '..KCCCKKKKCCCK..',
  '.KCCCCSCCSCCCCK.',
  '..KCCCSSSSCCCK..',
  '...KBBCCCCBBK...',
  '...KBBBBBBBBK...',
  '...KKBKKKKBKK...',
  '....KK....KK....',
];

function drawEeveeCompanion(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number) {
  const bob = Math.sin(tick * 0.1) * 1.0;
  const tailWag = Math.round(Math.sin(tick * 0.22) * 1.6);

  // Plush crimson velvet cushion under Eevee
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(x + 8, y + 14.5, 8, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#be123c';
  ctx.beginPath();
  ctx.ellipse(x + 8, y + 13.5, 7.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(x + 4, y + 12, 8, 1);

  // Animated wagging fluffy tail behind Eevee
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(x + 12 + tailWag, y + 4 + Math.round(bob), 5, 6);
  ctx.fillStyle = '#b46024';
  ctx.fillRect(x + 13 + tailWag, y + 6 + Math.round(bob), 3, 3);
  ctx.fillStyle = '#fff6d6';
  ctx.fillRect(x + 13 + tailWag, y + 4 + Math.round(bob), 4, 3);

  // Crisp 16×16 Gen-4 Eevee sprite
  drawPixelMatrix(ctx, EEVEE_SPRITE_MATRIX, EEVEE_PALETTE, x, Math.round(y - 2 + bob), 1, false);

  // Floating friendship heart above Eevee
  const heartY = y - 8 + Math.sin(tick * 0.08) * 1.8;
  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(x + 6, heartY, 2, 2);
  ctx.fillRect(x + 9, heartY, 2, 2);
  ctx.fillRect(x + 5, heartY + 1, 7, 2);
  ctx.fillRect(x + 6, heartY + 3, 5, 1);
  ctx.fillRect(x + 7.5, heartY + 4, 2, 1);
}

// Authentic Dawn / Maya Pixel Sprite Palette & Matrix (Gen 4 Pokémon Trainer & Fellow Dev)
export const MAYA_PALETTE: Record<string, string> = {
  A: '#ada5ce',
  B: '#39638c',
  C: '#efefff',
  D: '#000000',
  E: '#cecede',
  F: '#394252',
  G: '#ef94c6',
  H: '#c66b9c',
  I: '#dea57b',
  J: '#ffd6bd',
  K: '#7b4242',
  L: '#c63942',
  M: '#ef6b6b',
};

export const MAYA_SPRITE_MATRIX: string[] = [
  '.......AAA.......',
  '......BCCCB......',
  '...BBACCCCCABB...',
  '..BACCCCCCCCCAB..',
  '..DCCCCCCCCCCCD..',
  '.DECCCCCCCCCCCED.',
  '.FECCCCCCCCCCCEF.',
  'DFEECCCCCCCCCEEFD',
  'DFAEEECGGGCEEEAFD',
  'DFAEEEHEEEHEEEAFD',
  'DIFECEAAAAAECEDID',
  'DIFAAEECECEEAAFID',
  'DFFGFABIIIBAFGFFD',
  'DFBDICDJJJDCIDBFD',
  'DDBDIJJJJJJJIDBDD',
  '.DBDAIJJIJJIKDBD.',
  '.DDLEDKIIIKDLDD..',
  'DJJDBACEEECDLLDD.',
  'DIIBEFCALACADLEJK',
  '.DDCCBALLLADLDJJD',
  '..DAADGLLLGMKDDD.',
  '...DDDMMMMMDDD...',
  '...DHHDDDDDHHD...',
  '....DD.....DD....',
];

export function drawMayaCharacter(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number) {
  const bob = Math.sin(tick * 0.08) * 0.7;
  const destX = x;
  const destY = Math.round(y - 8 + bob);

  const drewMaya = drawNpcCharacterOverworld(ctx, 'npc_char_2', 'down', 0, x, y, 1, false);
  if (!drewMaya) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x + 8.5, y + 15, 8.5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    drawPixelMatrix(ctx, MAYA_SPRITE_MATRIX, MAYA_PALETTE, destX, destY, 1, false);
  }

  if (Math.floor(tick / 50) % 3 === 0) {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(destX + 17, destY - 2, 2, 2);
    ctx.fillRect(destX + 18, destY - 3, 1, 4);
    ctx.fillRect(destX + 16, destY - 1, 5, 1);
  }
}

export function renderNeighbourAnimations(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator
) {
  // 1. Crackling Animated Hearth Fire & Warm Radial Glow (x: 6..8, y: 1..2 — completely unobstructed!)
  const fireX = 7.5 * TILE_SIZE;
  const fireY = 2 * TILE_SIZE + 2;
  const flicker = Math.sin(tick * 0.22) * 3;

  const hearthGlow = ctx.createRadialGradient(fireX, fireY + 8, 2, fireX, fireY + 16, 64 + flicker);
  hearthGlow.addColorStop(0, 'rgba(251, 191, 36, 0.36)');
  hearthGlow.addColorStop(0.5, 'rgba(249, 115, 22, 0.14)');
  hearthGlow.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = hearthGlow;
  ctx.beginPath();
  ctx.arc(fireX, fireY + 16, 64 + flicker, 0, Math.PI * 2);
  ctx.fill();

  const fBaseX = 6 * TILE_SIZE + 14;
  const fBaseY = 34;
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(fBaseX, fBaseY - 6 + Math.sin(tick * 0.3) * 1.5, 20, 7);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(fBaseX + 3, fBaseY - 9 + Math.cos(tick * 0.25) * 2, 14, 7);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(fBaseX + 6, fBaseY - 5 + Math.sin(tick * 0.4) * 1.5, 8, 4);

  const sparkY = fBaseY - 6 - ((tick * 0.35) % 12);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(fBaseX + 5 + Math.sin(tick * 0.2) * 4, sparkY, 1.5, 1.5);
  ctx.fillRect(fBaseX + 13 + Math.cos(tick * 0.25) * 3, sparkY - 2, 1.5, 1.5);

  // 2. Rival Maya at (5, 3) & Crisp Gen-4 Eevee Mascot at (9, 3)
  drawMayaCharacter(ctx, 5 * TILE_SIZE, 3 * TILE_SIZE, tick);
  drawEeveeCompanion(ctx, 9 * TILE_SIZE, 3 * TILE_SIZE, tick);

  // 3. NEW! Animated PMD Gardevoir · Day Care Guardian at (9, 6) on Fairy-Emerald Sanctuary Cushion
  const gdCx = 9 * TILE_SIZE + 8;
  const gdCy = 6 * TILE_SIZE + 10;
  const isBlessing = Date.now() < gardevoirBlessingUntil;
  const fairyPulse = 0.45 + 0.35 * Math.sin(tick * 0.11);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(gdCx, gdCy + 4, 10, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#065f46';
  ctx.beginPath();
  ctx.ellipse(gdCx, gdCy + 3, 9.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isBlessing ? '#f9a8d4' : `rgba(110, 231, 183, ${fairyPulse})`;
  ctx.lineWidth = isBlessing ? 1.8 : 1.1;
  ctx.beginPath();
  ctx.ellipse(gdCx, gdCy + 3, 8.5, 3.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const gdAction = isBlessing ? 'shoot' : 'idle';
  const drewGardevoir = pmdAnimator?.draw(ctx, 'gardevoir', gdAction, 'down', gdCx, gdCy - 1, tick, 0.72);
  if (!drewGardevoir) {
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(gdCx, gdCy - 6, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (isBlessing) {
    const auraR = 4 + ((tick * 1.1) % 10);
    ctx.save();
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(gdCx, gdCy - 6, auraR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (Math.floor(tick / 22) % 2 === 0) {
    ctx.fillStyle = '#f9a8d4';
    ctx.fillRect(gdCx + 7, gdCy - 14 + Math.round(Math.sin(tick * 0.1) * 1.5), 2, 2);
  }

  // 4. Steaming Jasmine Oolong Tea at (6, 6)
  const steamOffset = (tick * 0.25) % 8;
  ctx.fillStyle = `rgba(255, 255, 255, ${0.58 - steamOffset * 0.06})`;
  ctx.fillRect(6 * TILE_SIZE + 7 + Math.sin(tick * 0.15) * 1.2, 6 * TILE_SIZE + 1 - steamOffset, 1.5, 2.5);

  // 5. Animated Poké-Link Trade Cable Energy Pulse (x: 11..13, y: 3)
  const pulsePos = (tick * 0.6) % 10;
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(Math.round(11 * TILE_SIZE + 18 + pulsePos), 3 * TILE_SIZE + 12, 3, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(Math.round(11 * TILE_SIZE + 28 - pulsePos), 3 * TILE_SIZE + 12, 2, 2);

  if (neighbourVisualState.inSparring) {
    const tvX = 1 * TILE_SIZE + 9;
    const tvY = 7 * TILE_SIZE + 4;
    const pulse = 0.25 + 0.3 * Math.abs(Math.sin(tick * 0.16));
    ctx.save();
    ctx.fillStyle = `rgba(250, 204, 21, ${pulse.toFixed(2)})`;
    ctx.fillRect(tvX, tvY, 18, 10);
    ctx.restore();
  }

  // 5b. Live Mystery Eggs Glowing Inside the 3 Glass Incubator Pods (guestbook-board at 1, 3)
  const fallbackEggSpots = ['#3b82f6', '#ec4899', '#eab308'];
  for (let i = 0; i < neighbourVisualState.eggCount && i < 3; i++) {
    const isReady = i < neighbourVisualState.eggsReady;
    const wobble = isReady ? Math.sin(tick * 0.35 + i) * 1.3 : Math.sin(tick * 0.09 + i * 2) * 0.45;
    const ex = Math.round(1 * TILE_SIZE + 7 + i * 14 + wobble);
    const ey = 3 * TILE_SIZE + 7 - (isReady ? 1 : 0);
    const spotColor = neighbourVisualState.eggColors[i] || fallbackEggSpots[i % fallbackEggSpots.length];
    ctx.save();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(ex, ey, 6, 7);
    ctx.fillStyle = isReady ? '#fef08a' : '#ffffff';
    ctx.fillRect(ex + 1, ey + 1, 4, 5);
    ctx.fillStyle = spotColor;
    ctx.fillRect(ex + 2, ey + 2, 2, 2);
    if (isReady && Math.floor(tick / 10) % 2 === 0) {
      ctx.fillStyle = '#fde047';
      ctx.fillRect(ex + 2, ey - 3, 2, 2);
    }
    ctx.restore();
  }

  // 5b-bis. Live Boarded Day Care Pokémon Playing on the Hearth Lounge Rug
  const boardSpots = [
    { cx: 6 * TILE_SIZE + 12, cy: 5 * TILE_SIZE - 1, dir: 'right' as Dir },
    { cx: 8 * TILE_SIZE + 6, cy: 5 * TILE_SIZE - 1, dir: 'left' as Dir },
  ];
  neighbourVisualState.boardedSpecies.slice(0, 2).forEach((mon, idx) => {
    const spot = boardSpots[idx];
    const bob = Math.sin(tick * 0.1 + idx * 1.8) * 1.2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    ctx.beginPath();
    ctx.ellipse(spot.cx, spot.cy + 4, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    const drewBoarded = pmdAnimator?.draw(
      ctx,
      mon.speciesId,
      'idle',
      spot.dir,
      spot.cx,
      spot.cy + bob,
      tick + idx * 14,
      0.66
    );
    if (!drewBoarded) {
      ctx.fillStyle = '#181425';
      ctx.beginPath();
      ctx.arc(spot.cx, spot.cy - 4 + bob, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = mon.color || '#38bdf8';
      ctx.beginPath();
      ctx.arc(spot.cx, spot.cy - 4 + bob, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (mon.isShiny && Math.floor(tick / 16 + idx) % 2 === 0) {
      ctx.fillStyle = '#fde047';
      ctx.fillRect(spot.cx + 5, spot.cy - 12, 2, 2);
    }
    ctx.restore();
  });

  // 5c. Golden Star Ribbon on Trade Machine after Shiny Vee Trade
  if (neighbourVisualState.mayaTradeDone) {
    const starAlpha = 0.55 + 0.45 * Math.sin(tick * 0.12);
    ctx.save();
    ctx.globalAlpha = starAlpha;
    const sx = 12 * TILE_SIZE + 7;
    const sy = 3 * TILE_SIZE + 4;
    ctx.fillStyle = '#fde047';
    ctx.fillRect(sx, sy, 3, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx + 1, sy, 1, 1);
    ctx.restore();
  }

  // 5d. Station Spotlight Bracket synced with active Day Care DS tab
  if (highlightedNeighbourPropId) {
    const hi = NEIGHBOUR_PROPS.find((p) => p.id === highlightedNeighbourPropId);
    if (hi) {
      const pulse = 0.65 + 0.35 * Math.sin(tick * 0.14);
      const bx = hi.x * TILE_SIZE - 2;
      const by = hi.y * TILE_SIZE - (hi.id === 'neighbour-maya' || hi.id === 'daycare-gardevoir' ? 8 : 2);
      const bw = hi.w * TILE_SIZE + 4;
      const bh = hi.h * TILE_SIZE + (hi.id === 'neighbour-maya' || hi.id === 'daycare-gardevoir' ? 10 : 4);
      const bob = Math.round(Math.sin(tick * 0.16) * 1.5);

      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#fde047';
      ctx.fillRect(bx, by, 5, 1.5);
      ctx.fillRect(bx, by, 1.5, 5);
      ctx.fillRect(bx + bw - 5, by, 5, 1.5);
      ctx.fillRect(bx + bw - 1.5, by, 1.5, 5);
      ctx.fillRect(bx, by + bh - 1.5, 5, 1.5);
      ctx.fillRect(bx, by + bh - 5, 1.5, 5);
      ctx.fillRect(bx + bw - 5, by + bh - 1.5, 5, 1.5);
      ctx.fillRect(bx + bw - 1.5, by + bh - 5, 1.5, 5);

      const cx = Math.round(bx + bw / 2);
      const ay = by - 5 + bob;
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(cx - 3, ay - 1, 7, 1.5);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cx - 2, ay, 5, 1.5);
      ctx.fillRect(cx - 1, ay + 1.5, 3, 1.5);
      ctx.fillRect(cx, ay + 3, 1, 1);
      ctx.restore();
    }
  }

  // 5e. Cozy Sparkle / Heart / Ember Burst Particles
  if (neighbourParticles.length > 0) {
    ctx.save();
    for (let i = neighbourParticles.length - 1; i >= 0; i--) {
      const pt = neighbourParticles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.035;
      pt.life--;
      if (pt.life <= 0) {
        neighbourParticles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.min(1, pt.life / 12);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.restore();
  }

  // 6. Targeted Floating Celebration / Friendship Text FX
  if (activeNeighbourFx) {
    const elapsed = performance.now() - activeNeighbourFx.startTick;
    if (elapsed < 2400) {
      const progress = elapsed / 2400;
      const floatY = activeNeighbourFx.y - progress * 18;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - progress * 0.85);
      drawPixelText(ctx, activeNeighbourFx.text, activeNeighbourFx.x, floatY, activeNeighbourFx.color, 1, 'center', '#1c1917');
      ctx.restore();
    } else {
      activeNeighbourFx = null;
    }
  }
}
