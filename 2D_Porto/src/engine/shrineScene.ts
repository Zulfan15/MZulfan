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
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=1: Cedar Pilasters & Vermilion Chochin Lanterns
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

/** Stepped pixel oval shadow/glow helper (zero vector arcs/ellipses) */
function drawPixelShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color = 'rgba(20, 24, 16, 0.28)'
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

const LEFT_FOREST_X = 18;
const RIGHT_FOREST_X = 180;
const FOREST_WIN_W = 42;
const FOREST_WIN_Y = 4;

export function createShrineBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = SHRINE_COLS * TILE_SIZE;
  canvas.height = SHRINE_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const W = canvas.width;
  const H = canvas.height;
  ctx.imageSmoothingEnabled = false;

  // 1. Polished Hinoki Cedar Plank Floor (8px running-bond planks, subtle warm depth)
  const plankTones = ['#d5af80', '#cea676', '#c79e6e', '#d1aa7b'];
  for (let py = 2 * TILE_SIZE; py < H - TILE_SIZE; py += 8) {
    const rowIdx = Math.floor(py / 8);
    const stagger = (rowIdx % 2) * 8;
    for (let px = TILE_SIZE; px < W - TILE_SIZE; px += 16) {
      const boardX = px + stagger - (stagger && px === TILE_SIZE ? 8 : 0);
      const boardW = stagger && px === TILE_SIZE ? 8 : Math.min(16, W - TILE_SIZE - boardX);
      if (boardW <= 0) continue;

      const hash = ((boardX >> 3) * 3 + rowIdx * 5) % plankTones.length;
      ctx.fillStyle = plankTones[hash];
      ctx.fillRect(boardX, py, boardW, 8);

      // Gentle highlight grain + seam line
      ctx.fillStyle = 'rgba(255, 250, 232, 0.24)';
      ctx.fillRect(boardX + 1, py + 1, Math.max(1, boardW - 2), 1);
      ctx.fillStyle = '#a87c4b';
      ctx.fillRect(boardX, py + 7, boardW, 1);
      ctx.fillRect(boardX + boardW - 1, py, 1, 7);
    }
  }

  // Soft Dappled Sunlight Pools under Twin Windows, Aqua Mist by Temizuya & Warm Lantern Halos
  ctx.fillStyle = 'rgba(254, 249, 195, 0.17)';
  for (const wx of [LEFT_FOREST_X, RIGHT_FOREST_X]) {
    for (let row = 0; row < 24; row++) {
      const shift = Math.floor(row / 4);
      ctx.fillRect(wx + shift + 2, 2 * TILE_SIZE + row, FOREST_WIN_W - 6, 1);
    }
  }
  drawPixelShadow(ctx, 2.2 * TILE_SIZE, 8.2 * TILE_SIZE, 20, 12, 'rgba(45, 212, 191, 0.08)');
  drawPixelShadow(ctx, 1.5 * TILE_SIZE, 10.5 * TILE_SIZE, 16, 9, 'rgba(253, 224, 71, 0.16)');
  drawPixelShadow(ctx, 13.5 * TILE_SIZE, 10.5 * TILE_SIZE, 16, 9, 'rgba(253, 224, 71, 0.16)');

  // 2. Grand Emerald Tatami & Vermilion Brocade Sanctuary Mat (x: 4..10, y: 5..8)
  const matX = 4 * TILE_SIZE + 2;
  const matY = 5 * TILE_SIZE - 5;
  const matW = 7 * TILE_SIZE - 4;
  const matH = 3 * TILE_SIZE + 11;

  ctx.fillStyle = 'rgba(15, 28, 18, 0.34)';
  ctx.fillRect(matX + 2, matY + 2, matW, matH);
  // Cream fringe tassels along sides
  ctx.fillStyle = '#fef3c7';
  for (let ty = matY + 2; ty < matY + matH - 2; ty += 3) {
    ctx.fillRect(matX - 2, ty, 2, 1);
    ctx.fillRect(matX + matW, ty, 2, 1);
  }
  // Obsidian + Vermilion + Gold Brocade Border -> Woven Emerald Igusa Tatami
  ctx.fillStyle = '#14261c';
  ctx.fillRect(matX, matY, matW, matH);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(matX + 1, matY + 1, matW - 2, matH - 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(matX + 3, matY + 3, matW - 6, matH - 6);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(matX + 4, matY + 4, matW - 8, matH - 8);
  ctx.fillStyle = '#166534';
  for (let ty = matY + 7; ty < matY + matH - 6; ty += 4) {
    ctx.fillRect(matX + 5, ty, matW - 10, 1);
  }
  // Woven gold corner leaf brackets
  for (const [kx, ky, dx, dy] of [
    [matX + 7, matY + 7, 1, 1],
    [matX + matW - 8, matY + 7, -1, 1],
    [matX + 7, matY + matH - 8, 1, -1],
    [matX + matW - 8, matY + matH - 8, -1, -1],
  ]) {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(dx > 0 ? kx : kx - 5, ky, 6, 1);
    ctx.fillRect(kx, dy > 0 ? ky : ky - 5, 1, 6);
    ctx.fillRect(kx + dx * 2, ky + dy * 2, 2, 2);
  }

  // Stepped-Pixel Sacred GS Ball & Emerald Time-Leaf Crest at Tatami Center (ZERO ctx.arc!)
  const matCx = Math.round(7.5 * TILE_SIZE);
  const matCy = Math.round(6.35 * TILE_SIZE);
  drawTatamiGsBallCrest(ctx, matCx, matCy);

  // Vermilion Ceremonial Runner leading seamlessly to South Exit (x: 7, y: 8..10)
  const runX = 7 * TILE_SIZE + 1;
  const runY = matY + matH - 1;
  const runH = H - TILE_SIZE - runY + 3;
  ctx.fillStyle = '#181425';
  ctx.fillRect(runX - 1, runY, TILE_SIZE + 2, runH);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(runX, runY, TILE_SIZE, runH);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(runX + 1, runY, 1, runH);
  ctx.fillRect(runX + TILE_SIZE - 2, runY, 1, runH);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(runX + 2, runY, TILE_SIZE - 4, runH);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(runX + 4, runY, TILE_SIZE - 8, runH);
  ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
  for (let ry = runY + 3; ry < runY + runH - 4; ry += 5) {
    ctx.fillRect(7 * TILE_SIZE + 7, ry, 2, 2);
  }

  // 3. Authentic HGSS Ecruteak Shikkui Plaster & Cedar North Wall (Y = 0..31)
  ctx.fillStyle = '#f5efe0';
  ctx.fillRect(0, 0, W, 2 * TILE_SIZE);
  // Subtle plaster horizontal timber band & roof tile cutaway cap
  ctx.fillStyle = '#e5dcc5';
  ctx.fillRect(0, 12, W, 2);
  ctx.fillStyle = '#14532d';
  ctx.fillRect(0, 0, W, 4);
  ctx.fillStyle = '#166534';
  ctx.fillRect(2, 1, W - 4, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(6, 3, W - 12, 1);

  // Cedar dado wainscoting & vermilion trim rail at wall base
  ctx.fillStyle = '#78350f';
  ctx.fillRect(0, 25, W, 7);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 25, W, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(0, 25, W, 1);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(0, 31, W, 1);

  // Dark Cedar Structural Posts framing North Alcoves
  for (const pilX of [TILE_SIZE - 3, 4 * TILE_SIZE + 1, 10 * TILE_SIZE + 6, W - TILE_SIZE - 2]) {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(pilX, 4, 5, 27);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(pilX + 1, 4, 3, 26);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(pilX + 1, 7, 2, 2);
    ctx.fillRect(pilX + 1, 21, 2, 2);
  }

  // Layered Mossy Cedar & Stone Cutaway Side & South Walls
  ctx.fillStyle = '#0c2319';
  ctx.fillRect(0, 0, TILE_SIZE, H);
  ctx.fillRect(W - TILE_SIZE, 0, TILE_SIZE, H);
  ctx.fillRect(0, H - TILE_SIZE, W, TILE_SIZE);

  for (let wy = 4; wy < H - 4; wy += 8) {
    for (const sx of [2, W - TILE_SIZE + 2]) {
      ctx.fillStyle = wy % 16 === 4 ? '#14532d' : '#113c29';
      ctx.fillRect(sx, wy, TILE_SIZE - 5, 7);
      ctx.fillStyle = '#091f15';
      ctx.fillRect(sx, wy + 7, TILE_SIZE - 5, 1);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(sx + 1, wy + 1, TILE_SIZE - 8, 1);
    }
  }
  for (let bx = 2; bx < W - 2; bx += 16) {
    ctx.fillStyle = (bx >> 4) % 2 === 0 ? '#14532d' : '#113c29';
    ctx.fillRect(bx, H - TILE_SIZE + 2, 15, TILE_SIZE - 4);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(bx + 1, H - TILE_SIZE + 2, 13, 1);
  }

  // Cedar & Gold Cutaway Wall Molding
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(2, 2, TILE_SIZE - 4, 3);
  ctx.fillRect(W - TILE_SIZE + 2, 2, TILE_SIZE - 4, 3);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(TILE_SIZE - 2, 2 * TILE_SIZE, 2, H - 3 * TILE_SIZE);
  ctx.fillRect(W - TILE_SIZE, 2 * TILE_SIZE, 2, H - 3 * TILE_SIZE);
  ctx.fillRect(TILE_SIZE - 2, H - TILE_SIZE, (SHRINE_COLS - 2) * TILE_SIZE + 4, 2);

  // Hanging Vermilion Chochin Paper Lanterns neatly on Side Walls (y = 82 & y = 132)
  for (const ly of [82, 132]) {
    for (const lx of [5, W - 12]) {
      drawPixelShadow(ctx, lx + 3, ly + 6, 8, 7, 'rgba(253, 224, 71, 0.14)');
      ctx.fillStyle = '#181425';
      ctx.fillRect(lx + 1, ly + 2, 5, 10);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(lx + 2, ly + 3, 3, 7);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(lx + 2, ly + 5, 3, 3);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(lx + 1, ly + 2, 5, 1);
      ctx.fillRect(lx + 1, ly + 10, 5, 1);
    }
  }

  // Ambient Wall Shadows
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, (SHRINE_COLS - 2) * TILE_SIZE, 4);
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, 3, (SHRINE_ROWS - 3) * TILE_SIZE);

  // 4. Clean Centered Hanging Cedar & Gold Plaque: ILEX SHRINE (twin sakura/leaf crests, NO overlapping lanterns!)
  const signW = 94;
  const signX = Math.round(7.5 * TILE_SIZE - signW / 2);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(signX + 8, 2, 2, 4);
  ctx.fillRect(signX + signW - 10, 2, 2, 4);
  ctx.fillStyle = '#181425';
  ctx.fillRect(signX - 1, 5, signW + 2, 17);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(signX, 6, signW, 15);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(signX + 1, 7, 2, 2);
  ctx.fillRect(signX + signW - 3, 7, 2, 2);
  ctx.fillRect(signX + 1, 18, 2, 2);
  ctx.fillRect(signX + signW - 3, 18, 2, 2);
  ctx.fillStyle = '#14532d';
  ctx.fillRect(signX + 4, 8, signW - 8, 11);
  // Twin Sakura / Time-Leaf emblems flanking ILEX SHRINE
  for (const bx of [signX + 7, signX + signW - 12]) {
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(bx, 11, 5, 4);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(bx + 1, 12, 3, 2);
  }
  drawPixelText(ctx, 'ILEX SHRINE', 7.5 * TILE_SIZE, 11, '#fef08a', 1, 'center', '#091a12');

  // 5. Twin Upper-Glass Ilex Forest Twilight Windows (scenery safely above station pills)
  drawIlexForestWindow(ctx, LEFT_FOREST_X, FOREST_WIN_Y);
  drawIlexForestWindow(ctx, RIGHT_FOREST_X, FOREST_WIN_Y);

  // 6. Five Sculpted 2.5D 16-Bit Johto Stations + Corner Mossy Stone Toro Lanterns
  drawOmikujiStand(ctx, 1 * TILE_SIZE, 2 * TILE_SIZE);
  drawGsBallToriiAltar(ctx, 6 * TILE_SIZE, 2 * TILE_SIZE);
  drawShrineAmuletCounter(ctx, 11 * TILE_SIZE, 2 * TILE_SIZE);
  drawTemizuyaBasin(ctx, 1 * TILE_SIZE, 7 * TILE_SIZE);
  drawJohtoChronicleDesk(ctx, 12 * TILE_SIZE, 7 * TILE_SIZE);

  drawStoneToroLantern(ctx, 1 * TILE_SIZE, 10 * TILE_SIZE);
  drawStoneToroLantern(ctx, 13 * TILE_SIZE, 10 * TILE_SIZE);

  // 7. Carved Cedar Doorway Jambs + Exit Mat at (7, 11)
  const ex = 7 * TILE_SIZE;
  const ey = 11 * TILE_SIZE;
  ctx.fillStyle = '#451a03';
  ctx.fillRect(ex - 4, ey, 3, TILE_SIZE);
  ctx.fillRect(ex + TILE_SIZE + 1, ey, 3, TILE_SIZE);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(ex - 3, ey + 1, 1, TILE_SIZE - 2);
  ctx.fillRect(ex + TILE_SIZE + 2, ey + 1, 1, TILE_SIZE - 2);

  ctx.fillStyle = '#181425';
  ctx.fillRect(ex - 1, ey, TILE_SIZE + 2, TILE_SIZE);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(ex, ey + 1, TILE_SIZE, TILE_SIZE - 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(ex + 1, ey + 2, TILE_SIZE - 2, 1);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(ex + 1, ey + 4, TILE_SIZE - 2, 10);
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 7, '#fef08a', 1, 'center', '#091a12');

  return canvas;
}

function drawTatamiGsBallCrest(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  // Stepped-pixel Sacred GS Ball & Emerald Time-Leaf Medallion (~26x22)
  ctx.fillStyle = '#14532d';
  for (let dy = -11; dy <= 11; dy++) {
    const hw = Math.max(2, Math.round(13 * Math.sqrt(Math.max(0, 1 - (dy / 11) ** 2))));
    ctx.fillRect(cx - hw, cy + dy, hw * 2, 1);
  }
  // Upper Golden Hemisphere
  ctx.fillStyle = '#facc15';
  for (let dy = -10; dy <= -1; dy++) {
    const hw = Math.max(2, Math.round(11 * Math.sqrt(Math.max(0, 1 - (dy / 10) ** 2))));
    ctx.fillRect(cx - hw, cy + dy, hw * 2, 1);
  }
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(cx - 5, cy - 8, 5, 2);
  // Lower Silver Pearl Hemisphere
  ctx.fillStyle = '#e2e8f0';
  for (let dy = 1; dy <= 10; dy++) {
    const hw = Math.max(2, Math.round(11 * Math.sqrt(Math.max(0, 1 - (dy / 10) ** 2))));
    ctx.fillRect(cx - hw, cy + dy, hw * 2, 1);
  }
  // Center Band + Glowing Emerald Time-Key Center
  ctx.fillStyle = '#181425';
  ctx.fillRect(cx - 11, cy - 1, 22, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(cx - 4, cy - 4, 8, 8);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(cx - 2, cy - 2, 4, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 1, cy - 1, 2, 2);

  // Side Sacred Leaf Accents
  for (const dir of [-1, 1]) {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(cx + dir * 16 - 1, cy - 1, 3, 2);
    ctx.fillRect(cx + dir * 18 - 1, cy - 2, 2, 4);
  }
}

function drawIlexForestWindow(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = FOREST_WIN_W;
  const h = 17;
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x - 2, y - 1, w + 4, h + 4);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x - 1, y, w + 2, h + 2);
  // Deep Ilex Twilight Sky + Ancient Canopy Silhouettes
  ctx.fillStyle = '#064e3b';
  ctx.fillRect(x + 1, y + 2, w - 2, h - 4);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(x + 2, y + 6, 13, 7);
  ctx.fillRect(x + 16, y + 4, 10, 9);
  ctx.fillRect(x + w - 13, y + 7, 11, 6);
  // Crescent moon glow + sakura petals in upper sky
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(x + 8, y + 3, 3, 3);
  ctx.fillStyle = '#064e3b';
  ctx.fillRect(x + 9, y + 3, 2, 2);
  ctx.fillStyle = '#fbcfe8';
  ctx.fillRect(x + 28, y + 5, 2, 1);
  // Cedar Shoji Window Sill & Mullions
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x, y + h - 2, w, 3);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + 1, y + h - 2, w - 2, 1);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 13, y + 1, 2, h - 2);
  ctx.fillRect(x + 26, y + 1, 2, h - 2);
}

function drawOmikujiStand(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // 3/4 Cedar Shrine Fortune Kiosk Body & Crimson Canopy Roof Trim
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 7);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 3, y + 6, w - 6, h - 9);
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(x + 2, y + 4, w - 4, 3);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 3, y + 6, w - 6, 1);

  // Numbered Omikuji Fortune Drawers (left) with Brass Ring Pulls
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const dx = x + 5 + col * 8;
      const dy = y + 9 + row * 7;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(dx, dy, 6, 5);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(dx + 2, dy + 2, 2, 1);
    }
  }
  // Hexagonal Bamboo Fortune Stick Shaker (Mikuji-Zutsu)
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 22, y + 23, 6, 5);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x + 24, y + 21, 1, 3);

  // Tied White Fortune Slips & Crimson Ofuda Seals hanging on Right Rack
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 31, y + 8, 12, 14);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + 34, y + 8, 1, 14);
  ctx.fillRect(x + 39, y + 8, 1, 14);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(x + 31, y + 10, 12, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 35, y + 14, 4, 3);
}

function drawGsBallToriiAltar(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  const cx = x + Math.floor(w / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Stepped 3/4 Hinoki Cedar Sanctuary Dais & Crimson Offering Cloth
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 3, y + 12, w - 6, h - 14);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 4, y + 13, w - 8, h - 16);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + 5, y + 13, w - 10, 2);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(cx - 10, y + 15, 20, 6);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(cx - 10, y + 21, 20, 1);

  // Iconic Johto Curved Vermilion Torii Archway with Braided Shimenawa Rope & White Shide
  ctx.fillStyle = '#181425';
  ctx.fillRect(cx - 16, y + 1, 32, 3);
  ctx.fillRect(cx - 14, y + 3, 28, 3);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(cx - 15, y + 2, 30, 2);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(cx - 13, y + 4, 26, 2);
  // Twin Torii Columns + Nuki Crossbar
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(cx - 11, y + 5, 3, 14);
  ctx.fillRect(cx + 8, y + 5, 3, 14);
  ctx.fillRect(cx - 13, y + 8, 26, 2);
  // Braided gold Shimenawa rope & 3 crisp white Shide paper zigzags
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx - 8, y + 9, 16, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 6, y + 11, 2, 2);
  ctx.fillRect(cx - 1, y + 11, 2, 2);
  ctx.fillRect(cx + 4, y + 11, 2, 2);

  // Sacred Gold & Silver GS Ball on Velvet Cushion in Center
  ctx.fillStyle = '#181425';
  ctx.fillRect(cx - 5, y + 11, 10, 9);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx - 4, y + 12, 8, 3);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(cx - 3, y + 12, 3, 1);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(cx - 4, y + 16, 8, 3);
  ctx.fillStyle = '#181425';
  ctx.fillRect(cx - 4, y + 15, 8, 1);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(cx - 1, y + 14, 2, 2);
}

function drawShrineAmuletCounter(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // 3/4 Juyosho Amulet Counter with Carved Cedar Front Panels & Brass Pulls
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 7);
  // Top Cream & Gold Ritual Cloth Deck
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 3, y + 6, w - 6, 12);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 4, y + 7, w - 8, 10);
  // Front Vermilion Wood Cabinetry + Shoji Lattice Windows (no blank slab!)
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(x + 3, y + 18, w - 6, 11);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 3, y + 17, w - 6, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 6, y + 20, 10, 6);
  ctx.fillRect(x + 19, y + 20, 10, 6);
  ctx.fillRect(x + 32, y + 20, 10, 6);
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(x + 7, y + 21, 8, 4);
  ctx.fillRect(x + 20, y + 21, 8, 4);
  ctx.fillRect(x + 33, y + 21, 8, 4);

  // Round Pixel-Shaded Luxury Ball & Quick Ball on Pads
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 6, y + 9, 6, 6);
  ctx.fillStyle = '#27272a';
  ctx.fillRect(x + 7, y + 10, 4, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 7, y + 11, 4, 1);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 7, y + 12, 4, 2);

  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 14, y + 9, 6, 6);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 15, y + 10, 4, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 16, y + 10, 2, 2);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 15, y + 12, 4, 2);

  // Hanging Omamori Lucky Charms + Dawn Stone inside Glass Cloche Dome
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(x + 24, y + 8, 5, 7);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 25, y + 10, 3, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 26, y + 7, 1, 2);

  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 34, y + 14, 8, 2);
  ctx.fillStyle = 'rgba(224, 242, 254, 0.45)';
  ctx.fillRect(x + 35, y + 7, 6, 7);
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(x + 36, y + 9, 4, 5);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(x + 37, y + 10, 2, 2);
}

function drawTemizuyaBasin(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fillRect(x + 1, y + h - 3, w - 2, 4);

  // Mossy Carved Granite Temizuya Basin
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 1, y + 3, w - 2, h - 5);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 2, y + 4, w - 4, h - 7);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x + 3, y + 4, w - 6, 2);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(x + 2, y + 5, 3, 4);
  ctx.fillRect(x + w - 5, y + h - 9, 3, 4);

  // Turquoise-Emerald Pure Spirit Water with Depth & Pebbles
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(x + 5, y + 7, w - 10, h - 13);
  ctx.fillStyle = '#14b8a6';
  ctx.fillRect(x + 6, y + 8, w - 12, h - 15);
  ctx.fillStyle = '#2dd4bf';
  ctx.fillRect(x + 7, y + 9, w - 14, h - 17);

  // Sloped Green Bamboo Kakehi Spout + Two Wooden Hishaku Ladles on Rail
  ctx.fillStyle = '#166534';
  ctx.fillRect(x + 3, y + 1, 7, 4);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(x + 4, y + 1, 5, 2);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(x + 8, y + 4, 2, 5);
  // Cedar Hishaku ladles
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 6, y + h - 5, 11, 1);
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(x + w - 9, y + 2, 6, 4);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + w - 8, y + 3, 4, 2);
}

function drawJohtoChronicleDesk(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // 3/4 Lacquered Cedar Scholar Desk with Drawer Fronts
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 7);
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(x + 3, y + 6, w - 6, 15);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 4, y + 6, w - 8, 2);
  ctx.fillStyle = '#5c2b0e';
  ctx.fillRect(x + 3, y + 21, w - 6, 7);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 9, y + 24, 2, 1);
  ctx.fillRect(x + 21, y + 24, 2, 1);

  // Unrolled Ancient Johto Map Scroll + Calligraphy Brush + Pink Sakura Vase
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 5, y + 9, 13, 10);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(x + 7, y + 11, 8, 2);
  ctx.fillRect(x + 7, y + 15, 6, 1);
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 15, y + 7, 2, 3);
  // Gilded Bell Tower Miniature + Sakura Vase
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 21, y + 8, 5, 7);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(x + 22, y + 10, 3, 3);
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(x + 20, y + 17, 5, 3);
  ctx.fillStyle = '#fbcfe8';
  ctx.fillRect(x + 21, y + 16, 3, 2);
}

function drawStoneToroLantern(ctx: CanvasRenderingContext2D, x: number, y: number) {
  drawPixelShadow(ctx, x + 8, y + 13, 7, 3, 'rgba(253, 224, 71, 0.16)');
  drawPixelShadow(ctx, x + 8, y + 13, 5, 2, 'rgba(0,0,0,0.3)');
  // Stepped mossy granite pedestal + column
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 3, y + 11, 10, 3);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 5, y + 8, 6, 4);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(x + 4, y + 11, 2, 2);
  // Lantern Firebox Chamber & Golden Window
  ctx.fillStyle = '#475569';
  ctx.fillRect(x + 3, y + 4, 10, 5);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(x + 6, y + 5, 4, 3);
  // Curved Pyramidal Stone Roof (Kasa) + Finial
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x + 1, y + 2, 14, 2);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 3, y + 1, 10, 2);
  ctx.fillRect(x + 7, y, 2, 1);
}

// Sculpted Gen 4/5 HGSS Ecruteak Kimono Girl / Shrine Maiden Sayo Sprite Matrix (18x21)
const SAYO_PALETTE: Record<string, string> = {
  K: '#181425', // outline
  H: '#1e1b4b', // indigo hair
  h: '#312e81', // hair highlight
  G: '#facc15', // gold sakura kanzashi
  P: '#f472b6', // pink blossom
  S: '#fcd2b0', // natural skin
  s: '#e8a37c', // skin shadow
  E: '#1e1b4b', // dark anime eye
  W: '#ffffff', // kosode white & eye shine
  R: '#dc2626', // pleated crimson hakama
  r: '#991b1b', // shaded pleats
};

const SAYO_MATRIX: string[] = [
  '.....KKKKKKKK.....',
  '...KKHHHHHHHHKK...',
  '..KHHHhGPHHHHhHK..',
  '..KHHhHHHHHHHhHK..',
  '..KHKSSSSSSSSKHK..',
  '..KHKWSKSSKSWKHK..',
  '...KKESKSSKSEKK...',
  '....KSSSSSSSSK....',
  '....KKsSSSSsKK....',
  '.....KWWWWWWK.....',
  '....KWWWRRWWWK....',
  '...KSSKWWWWKSSK...',
  '...KSSKRRRRKSSK...',
  '....KKRRRRRRKK....',
  '....KRRRRRRRRK....',
  '....KRrRRRRrRK....',
  '....KRRrRRrRRK....',
  '....KRRRRRRRRK....',
  '.....KWWKKWWK.....',
  '.....KKK..KKK.....',
];

function drawShrineMaidenSayo(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number) {
  const bob = Math.sin(tick * 0.08) * 0.45;
  ctx.save();
  drawPixelShadow(ctx, x + 8, y + 15, 7, 3);
  drawPixelMatrix(ctx, SAYO_MATRIX, SAYO_PALETTE, x - 1, Math.round(y - 5 + bob), 1, false);
  ctx.restore();
}

// Bespoke Pixel Celebi Portrait Matrix (16x16 rendered 2x inside 44x44 DS frame)
const CELEBI_PORTRAIT_PALETTE: Record<string, string> = {
  K: '#14532d',
  L: '#86efac', // mint onion-crest & body
  l: '#4ade80', // emerald shading
  B: '#38bdf8', // sky-blue antenna tips
  E: '#0284c7', // expressive blue eyes
  W: '#ffffff', // fairy wing & eye catchlight
  R: '#16a34a',
};

const CELEBI_PORTRAIT_MATRIX: string[] = [
  '..BB........BB..',
  '...BK......KB...',
  '....KLL..LLK....',
  '....KLLLLLLK....',
  '...KLLLLLLLLK...',
  '..KLLWKEEKWLLK..',
  '..KLLLEEEELlLK..',
  '...KLLlLLlLLK...',
  '..WWKKLLLLKKWW..',
  '.WWWWKLLLLKWWWW.',
  '..WW.KlRRlK.WW..',
  '.....KLLLLK.....',
  '....KLLKKLLK....',
  '....KKK..KKK....',
];

/** Render Shrine Maiden Sayo portrait for the PokéGear/DS panel & Dialogue box. */
export function renderSayoPortrait(canvas: HTMLCanvasElement, frame = 0) {
  const size = 44;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  ctx.fillStyle = '#064e3b';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(0, 0, size, 28);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 28, size, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(0, 28, size, 1);

  const bob = Math.abs(frame) % 2 === 1 ? 1 : 0;
  drawPixelMatrix(ctx, SAYO_MATRIX, SAYO_PALETTE, 4, 2 + bob, 2, false);
}

/** Render Voice of the Forest Celebi portrait for the PokéGear/DS panel & Dialogue box. */
export function renderCelebiPortrait(canvas: HTMLCanvasElement, frame = 0) {
  const size = 44;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  ctx.fillStyle = '#052e16';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#14532d';
  ctx.fillRect(0, 0, size, 30);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(0, 30, size, 2);

  const bob = Math.abs(frame) % 2 === 1 ? -1 : 0;
  drawPixelMatrix(ctx, CELEBI_PORTRAIT_MATRIX, CELEBI_PORTRAIT_PALETTE, 6, 7 + bob, 2, false);
}

export function drawShrineDynamic(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator
) {
  const sideState = getCachedSideQuests();
  const gsActive = shrineVisualState.gsChimeLit || sideState.ilexToriiCompleted;
  const W = SHRINE_COLS * TILE_SIZE;

  // 1. Drifting Forest Fireflies & Sakura Petals in Upper Ilex Windows
  for (const wx of [LEFT_FOREST_X, RIGHT_FOREST_X]) {
    const wy = FOREST_WIN_Y;
    const fx = Math.round(Math.sin(tick * 0.09 + wx) * 6);
    const fy = Math.round(Math.cos(tick * 0.11 + wx) * 2.5);
    ctx.fillStyle = Math.floor(tick / 15) % 2 === 0 ? '#fde047' : '#86efac';
    ctx.fillRect(wx + 12 + fx, wy + 7 + fy, 2, 2);
    ctx.fillRect(wx + 25 - fx, wy + 10 - fy, 2, 2);
    // Crisp mullions re-stamped cleanly
    ctx.fillStyle = '#451a03';
    ctx.fillRect(wx + 13, wy + 1, 2, 14);
    ctx.fillRect(wx + 26, wy + 1, 2, 14);
  }

  // 2. GS Ball Altar Glow & Orbiting Emerald Time-Sparks (6..8, 2..3)
  if (gsActive || Math.floor(tick / 20) % 2 === 0) {
    ctx.fillStyle = gsActive ? '#fef08a' : 'rgba(253, 224, 71, 0.72)';
    ctx.fillRect(7 * TILE_SIZE + 7, 2 * TILE_SIZE + 14, 2, 2);
  }
  if (gsActive) {
    const orb = Math.floor((tick * 0.18) % 8);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(6 * TILE_SIZE + 8 + orb, 3 * TILE_SIZE + 8, 2, 2);
    ctx.fillRect(8 * TILE_SIZE + 6 - orb, 3 * TILE_SIZE + 8, 2, 2);
  }

  // 3. Temizuya Spirit Basin Ripples, Pouring Spout Froth & Stone Toro/Chochin Lantern Flicker
  const ripple = Math.floor((tick * 0.12) % 6);
  const froth = Math.floor(tick / 10) % 2;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fillRect(1 * TILE_SIZE + 7 + ripple, 7 * TILE_SIZE + 11, 5, 1);
  ctx.fillStyle = froth === 0 ? '#ffffff' : '#99f6e4';
  ctx.fillRect(1 * TILE_SIZE + 8, 7 * TILE_SIZE + 9, 3, 2);

  for (const bx of [1 * TILE_SIZE, 13 * TILE_SIZE]) {
    const by = 10 * TILE_SIZE;
    ctx.fillStyle = Math.floor(tick / 11) % 2 === 0 ? '#fef08a' : '#f59e0b';
    ctx.fillRect(bx + 6, by + 5, 4, 3);
  }
  for (const ly of [82, 132]) {
    for (const lx of [5, W - 12]) {
      ctx.fillStyle = Math.floor(tick / 13) % 2 === 0 ? '#fef08a' : '#fdba74';
      ctx.fillRect(lx + 2, ly + 5, 3, 3);
    }
  }

  // 4. Shrine Maiden Sayo at (5, 3)
  drawShrineMaidenSayo(ctx, 5 * TILE_SIZE, 3 * TILE_SIZE, tick);

  // 5. Animated PMD Celebi hovering at (9, 3) with Stepped Emerald Glow Shadow
  const celCx = 9 * TILE_SIZE + 8;
  const celCy = 3 * TILE_SIZE + 10 + Math.sin(tick * 0.14) * 1.4;
  const celHappy = Date.now() < celebiHappyUntil || shrineVisualState.celebiFed;
  ctx.save();
  drawPixelShadow(ctx, celCx, 3 * TILE_SIZE + 14, 7, 3, 'rgba(74, 222, 128, 0.28)');
  const drewCelebi = pmdAnimator?.draw(ctx, 'celebi', 'idle', 'down', celCx, celCy, tick, 0.72);
  if (!drewCelebi) {
    ctx.fillStyle = '#86efac';
    ctx.fillRect(celCx - 4, celCy - 8, 8, 8);
  }
  if (celHappy && Math.floor(tick / 12) % 2 === 0) {
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(celCx + 5, 3 * TILE_SIZE - 4, 2, 2);
  }
  ctx.restore();

  // 6. Animated PMD Guardian Gardevoir at (9, 7) with Stepped Shadow
  const garCx = 9 * TILE_SIZE + 8;
  const garCy = 7 * TILE_SIZE + 11;
  ctx.save();
  drawPixelShadow(ctx, garCx, garCy + 4, 8, 3);
  const drewGar = pmdAnimator?.draw(ctx, 'gardevoir', 'idle', 'down', garCx, garCy, tick, 0.72);
  if (!drewGar) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(garCx - 4, garCy - 9, 8, 9);
  }
  ctx.restore();

  // 7. Crisp DS Double-Layered Emerald & Gold Corner Highlight Brackets
  if (highlightedShrinePropId) {
    const hi = SHRINE_PROPS.find((p) => p.id === highlightedShrinePropId);
    if (hi) {
      const pulse = 0.7 + 0.3 * Math.sin(tick * 0.14);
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
      ctx.fillRect(bxHi, byHi, 5, 2);
      ctx.fillRect(bxHi, byHi, 2, 5);
      ctx.fillRect(bxHi + bwHi - 5, byHi, 5, 2);
      ctx.fillRect(bxHi + bwHi - 2, byHi, 2, 5);
      ctx.fillRect(bxHi, byHi + bhHi - 2, 5, 2);
      ctx.fillRect(bxHi, byHi + bhHi - 5, 2, 5);
      ctx.fillRect(bxHi + bwHi - 5, byHi + bhHi - 2, 5, 2);
      ctx.fillRect(bxHi + bwHi - 2, byHi + bhHi - 5, 2, 5);

      const cxArrow = Math.round(bxHi + bwHi / 2);
      const ayArrow = byHi - 6 + arrowBob;
      ctx.fillStyle = '#14532d';
      ctx.fillRect(cxArrow - 3, ayArrow - 1, 7, 2);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cxArrow - 2, ayArrow, 5, 2);
      ctx.fillRect(cxArrow - 1, ayArrow + 2, 3, 2);
      ctx.fillRect(cxArrow, ayArrow + 4, 1, 1);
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
