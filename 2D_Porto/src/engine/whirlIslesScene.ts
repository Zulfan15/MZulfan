import { TILE_SIZE, drawPixelMatrix } from './sprites';
import { drawPixelText } from './devScene';
import type { Dir } from './types';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';
import { getCachedSideQuests } from '../game/worldSideQuests';

export const WHIRL_ISLES_COLS = 15;
export const WHIRL_ISLES_ROWS = 12;
export const WHIRL_ISLES_FRAME_BG = '#071526';

export const WHIRL_ISLES_SPAWN: { x: number; y: number; dir: Dir } = {
  x: 7,
  y: 10,
  dir: 'up',
};

export interface WhirlIslesProp {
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
export const WHIRL_ISLES_COLLISION: number[] = [
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=0: Subterranean Rock Wall, Silver Waterfalls & WHIRL ISLES Plaque
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=1: Carved Ocean-Basalt Pillars & Silver Wing Torch Frieze
  1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1, // Y=2: Abyss Chart(1..3,2..3) | Tidal Bell Altar(6..8,2..3) | Sea Counter(11..13,2..3)
  1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, // Y=3: Abyss Chart | Kimono Elder Kura(5,3) | Tidal Altar | Lugia(9,3) | Sea Counter
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=4: Wet Limestone Cavern Promenade
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=5: Silver Wing Tidal Mosaic Carpet
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=6: Silver Wing Tidal Mosaic Carpet
  1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, // Y=7: Tide-Spring Pool(1..2,7..8) | PMD Kyogre(9,7) | Voyager Desk(12..13,7..8)
  1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, // Y=8: Tide-Spring Pool | Open Cavern Floor | Voyager Desk
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=9: South Cavern Promenade
  1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, // Y=10: Sea-Crystal Pillars(1,10 & 13,10) + Spawn(7,10)
  1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, // Y=11: South Cavern Wall + Exit Mat(7,11)
];

export const WHIRL_ISLES_PROPS: WhirlIslesProp[] = [
  {
    id: 'kimono-kura',
    x: 5,
    y: 3,
    w: 1,
    h: 1,
    label: 'Kimono Elder Kura · Tidal Keeper',
    target: { type: 'event', name: 'kimono-kura' },
  },
  {
    id: 'sanctum-lugia',
    x: 9,
    y: 3,
    w: 1,
    h: 1,
    label: 'Lugia · Guardian of the Seas',
    target: { type: 'event', name: 'sanctum-lugia' },
  },
  {
    id: 'tidal-bell-altar',
    x: 6,
    y: 2,
    w: 3,
    h: 2,
    label: 'Silver Wing Tidal Bell Altar',
    target: { type: 'event', name: 'tidal-bell-altar' },
  },
  {
    id: 'abyss-dive-chart',
    x: 1,
    y: 2,
    w: 3,
    h: 2,
    label: 'Deep-Sea Abyss Chart & Currents',
    target: { type: 'event', name: 'abyss-dive-chart' },
  },
  {
    id: 'sea-relic-counter',
    x: 11,
    y: 2,
    w: 3,
    h: 2,
    label: 'Sea-Cave Supply & Pearl Counter',
    target: { type: 'event', name: 'sea-relic-counter' },
  },
  {
    id: 'tidal-spring-pool',
    x: 1,
    y: 7,
    w: 2,
    h: 2,
    label: 'Silver Tide-Spring Pool',
    target: { type: 'event', name: 'tidal-spring-pool' },
  },
  {
    id: 'guardian-kyogre',
    x: 9,
    y: 7,
    w: 1,
    h: 1,
    label: 'Kyogre · Sovereign of Abyssal Tides',
    target: { type: 'event', name: 'guardian-kyogre' },
  },
  {
    id: 'voyager-ledger',
    x: 12,
    y: 7,
    w: 2,
    h: 2,
    label: 'Sea-Voyager Chronicle Desk',
    target: { type: 'event', name: 'voyager-ledger' },
  },
  {
    id: 'exit',
    x: 7,
    y: 11,
    w: 1,
    h: 1,
    label: 'Surf Back Outside to Whirl Sanctum',
    target: { type: 'place', id: 'town' },
  },
];

export type WhirlIslesEffectKind = 'bell' | 'tide' | 'abyss' | 'heart' | 'spring' | 'battle';

interface WhirlFloatingFx {
  text: string;
  color: string;
  x: number;
  y: number;
  startTick: number;
}

interface WhirlParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
}

let activeWhirlFx: WhirlFloatingFx | null = null;
let highlightedWhirlPropId: string | null = null;
let whirlParticles: WhirlParticle[] = [];
let lugiaHappyUntil = 0;

let whirlVisualState = {
  whirlCleared: false,
  lugiaOffered: false,
  echoActive: false,
  currentBuffActive: false,
};

export function setHighlightedWhirlIslesStation(propId: string | null) {
  highlightedWhirlPropId = propId;
}

export function syncWhirlIslesVisualState(patch: {
  whirlCleared?: boolean;
  lugiaOffered?: boolean;
  echoActive?: boolean;
  currentBuffActive?: boolean;
}) {
  if (typeof patch.whirlCleared === 'boolean') whirlVisualState.whirlCleared = patch.whirlCleared;
  if (typeof patch.lugiaOffered === 'boolean') whirlVisualState.lugiaOffered = patch.lugiaOffered;
  if (typeof patch.echoActive === 'boolean') whirlVisualState.echoActive = patch.echoActive;
  if (typeof patch.currentBuffActive === 'boolean') whirlVisualState.currentBuffActive = patch.currentBuffActive;
}

export function triggerWhirlIslesPulse(
  text = 'TIDAL BELL RUNG!',
  color = '#7dd3fc',
  kind: WhirlIslesEffectKind = 'bell',
  propId?: string
) {
  const defaultPropByKind: Record<WhirlIslesEffectKind, string> = {
    bell: 'tidal-bell-altar',
    tide: 'tidal-bell-altar',
    abyss: 'guardian-kyogre',
    heart: 'sanctum-lugia',
    spring: 'tidal-spring-pool',
    battle: 'kimono-kura',
  };
  if (kind === 'heart') {
    lugiaHappyUntil = Date.now() + 2400;
  }
  const resolvedId = propId || defaultPropByKind[kind];
  const prop = WHIRL_ISLES_PROPS.find((p) => p.id === resolvedId);
  const totalW = WHIRL_ISLES_COLS * TILE_SIZE;
  const rawX = prop ? (prop.x + prop.w / 2) * TILE_SIZE : 7.5 * TILE_SIZE;
  const clampedX = Math.max(54, Math.min(totalW - 54, rawX));
  const startY = prop ? Math.max(24, prop.y * TILE_SIZE - 4) : 3.2 * TILE_SIZE;

  activeWhirlFx = {
    text,
    color,
    x: clampedX,
    y: startY,
    startTick: performance.now(),
  };

  const palette =
    kind === 'spring'
      ? ['#38bdf8', '#7dd3fc', '#bae6fd', '#ffffff']
      : kind === 'abyss'
        ? ['#0ea5e9', '#6366f1', '#fde047', '#ffffff']
        : ['#7dd3fc', '#fde047', '#e0f2fe', '#ffffff'];

  const originX = prop ? (prop.x + prop.w / 2) * TILE_SIZE : 7.5 * TILE_SIZE;
  const originY = prop ? (prop.y + prop.h / 2) * TILE_SIZE : 4 * TILE_SIZE;
  for (let i = 0; i < 16; i++) {
    const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.35;
    const speed = 0.45 + Math.random() * 0.85;
    whirlParticles.push({
      x: originX + (Math.random() - 0.5) * 8,
      y: originY + (Math.random() - 0.5) * 6,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.55,
      color: palette[i % palette.length],
      size: Math.random() < 0.35 ? 2 : 1.5,
      life: 26 + Math.floor(Math.random() * 18),
    });
  }
  if (whirlParticles.length > 64) {
    whirlParticles = whirlParticles.slice(-64);
  }
}

/** Stepped pixel oval shadow/glow helper (zero vector arcs/ellipses) */
function drawPixelShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color = 'rgba(7, 21, 38, 0.34)'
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

/** Stepped pixel hollow ring helper (zero vector arcs/ellipses) */
function drawPixelCircleRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  color: string
) {
  ctx.fillStyle = color;
  const x0 = Math.round(cx);
  const y0 = Math.round(cy);
  for (let dy = -outerR; dy <= outerR; dy++) {
    for (let dx = -outerR; dx <= outerR; dx++) {
      const distSq = dx * dx + dy * dy;
      if (distSq <= outerR * outerR && distSq >= innerR * innerR) {
        ctx.fillRect(x0 + dx, y0 + dy, 1, 1);
      }
    }
  }
}

const LEFT_FALLS_X = 18;
const RIGHT_FALLS_X = 180;
const FALLS_WIN_W = 42;
const FALLS_WIN_Y = 3;

function drawWaterConduitRow(ctx: CanvasRenderingContext2D, x: number, y: number, w: number) {
  ctx.fillStyle = '#071526';
  ctx.fillRect(x, y, w, 5);
  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(x, y, w, 1);
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(x, y + 1, w, 3);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x, y + 2, w, 1);
}

function drawWaterConduitCol(ctx: CanvasRenderingContext2D, x: number, y: number, h: number) {
  ctx.fillStyle = '#071526';
  ctx.fillRect(x, y, 5, h);
  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(x, y, 1, h);
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(x + 1, y, 3, h);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 2, y, 1, h);
}

export function createWhirlIslesBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = WHIRL_ISLES_COLS * TILE_SIZE;
  canvas.height = WHIRL_ISLES_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const W = canvas.width;
  const H = canvas.height;
  ctx.imageSmoothingEnabled = false;

  // 1. Deep Ocean-Slate HGSS Sea-Cavern Ashlar Limestone Floor (8px staggered courses)
  const stoneTones = ['#2e4661', '#283e57', '#334d69', '#243950'];
  for (let y = 2; y < WHIRL_ISLES_ROWS - 1; y++) {
    for (let x = 1; x < WHIRL_ISLES_COLS - 1; x++) {
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const topIdx = (x * 5 + y * 3) % stoneTones.length;
      const botIdx = (x * 3 + y * 7 + 1) % stoneTones.length;

      // Top course (8px) & Bottom staggered course (8px)
      ctx.fillStyle = stoneTones[topIdx];
      ctx.fillRect(px, py, TILE_SIZE, 8);
      ctx.fillStyle = stoneTones[botIdx];
      ctx.fillRect(px, py + 8, TILE_SIZE, 8);

      // Soft wet top-edge bevel & subtle lower slab shade
      ctx.fillStyle = 'rgba(186, 230, 253, 0.16)';
      ctx.fillRect(px + 1, py + 1, TILE_SIZE - 2, 1);
      ctx.fillRect(px + 1, py + 9, TILE_SIZE - 2, 1);
      ctx.fillStyle = 'rgba(7, 21, 38, 0.24)';
      ctx.fillRect(px, py + 6, TILE_SIZE, 1);
      ctx.fillRect(px, py + 14, TILE_SIZE, 1);

      // Deep dark sea-mortar joints
      ctx.fillStyle = '#152438';
      ctx.fillRect(px, py + 7, TILE_SIZE, 1);
      ctx.fillRect(px, py + 15, TILE_SIZE, 1);
      const jointTopX = (x + y) % 2 === 0 ? 7 : 10;
      const jointBotX = (x + y) % 2 === 0 ? 12 : 4;
      ctx.fillRect(px + jointTopX, py, 1, 7);
      ctx.fillRect(px + jointBotX, py + 8, 1, 7);

      // Scattered glossy shallow sea-puddle reflections
      if ((x * 7 + y * 11) % 6 === 0) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.fillRect(px + 2, py + 2, 8, 4);
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(px + 4, py + 3, 3, 1);
      }

      // Subtle damp cavern moss specks near wall edges
      if ((x === 1 || x === WHIRL_ISLES_COLS - 2 || y === 9) && (x + y * 3) % 4 === 0) {
        ctx.fillStyle = '#0e7490';
        ctx.fillRect(px + 11, py + 11, 2, 2);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(px + 12, py + 11, 1, 1);
      }
    }
  }

  // Sunken Glowing Subterranean Water Conduits (never crossing Kura(5,3) or Lugia(9,3) feet)
  drawWaterConduitRow(ctx, 4 * TILE_SIZE - 2, 2 * TILE_SIZE + 9, 2 * TILE_SIZE + 6);
  drawWaterConduitCol(ctx, 4 * TILE_SIZE + 6, 2 * TILE_SIZE + 12, 2 * TILE_SIZE - 3);
  drawWaterConduitRow(ctx, 3 * TILE_SIZE - 2, 7 * TILE_SIZE + 12, TILE_SIZE + 6);

  // Soft Stepped Turquoise Mist Pools & Glowing Crystal Floor Halos
  ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
  for (const wx of [LEFT_FALLS_X, RIGHT_FALLS_X]) {
    for (let row = 0; row < 20; row++) {
      const shift = Math.floor(row / 5);
      ctx.fillRect(wx + shift + 3, 2 * TILE_SIZE + row, FALLS_WIN_W - 8, 1);
    }
  }
  drawPixelShadow(ctx, 2.0 * TILE_SIZE, 8.0 * TILE_SIZE, 21, 12, 'rgba(56, 189, 248, 0.16)');
  drawPixelShadow(ctx, 1.5 * TILE_SIZE, 10.5 * TILE_SIZE, 16, 9, 'rgba(56, 189, 248, 0.22)');
  drawPixelShadow(ctx, 13.5 * TILE_SIZE, 10.5 * TILE_SIZE, 16, 9, 'rgba(56, 189, 248, 0.22)');

  // 2. Grand Silver Wing Tidal Sanctuary Mosaic (x: 4..10, y: 4..8)
  const matX = 4 * TILE_SIZE + 2;
  const matY = 4 * TILE_SIZE + 7;
  const matW = 7 * TILE_SIZE - 4;
  const matH = 4 * TILE_SIZE + 2;

  ctx.fillStyle = 'rgba(7, 21, 38, 0.45)';
  ctx.fillRect(matX + 2, matY + 2, matW, matH);
  // Silver-white woven side tassels
  ctx.fillStyle = '#e0f2fe';
  for (let ty = matY + 3; ty < matY + matH - 2; ty += 3) {
    ctx.fillRect(matX - 2, ty, 2, 1);
    ctx.fillRect(matX + matW, ty, 2, 1);
  }
  // Obsidian + Cerulean + Alabaster + Thin Gold Border -> Diagonal Brocade Tapestry
  ctx.fillStyle = '#071526';
  ctx.fillRect(matX, matY, matW, matH);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(matX + 1, matY + 1, matW - 2, matH - 2);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(matX + 2, matY + 2, matW - 4, matH - 4);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(matX + 3, matY + 3, matW - 6, matH - 6);
  ctx.fillStyle = '#082f49';
  ctx.fillRect(matX + 4, matY + 4, matW - 8, matH - 8);
  ctx.fillStyle = '#0c3c68';
  ctx.fillRect(matX + 5, matY + 5, matW - 10, matH - 10);

  // Subtle diagonal diamond brocade weave
  ctx.fillStyle = '#124b7f';
  for (let ty = matY + 7; ty < matY + matH - 7; ty += 4) {
    const offset = ((ty - matY) >> 2) % 2 === 0 ? 0 : 4;
    for (let tx = matX + 7 + offset; tx < matX + matW - 7; tx += 8) {
      ctx.fillRect(tx, ty, 2, 2);
    }
  }
  // Ornate Gold Corner Wave Brackets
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
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(kx + dx * 4, ky + dy, 1, 1);
    ctx.fillRect(kx + dx, ky + dy * 4, 1, 1);
  }

  // Stepped-Pixel Silver Wing & Whirlpool Vortex Crest at Carpet Center
  const matCx = Math.round(7.5 * TILE_SIZE);
  const matCy = Math.round(6.35 * TILE_SIZE);
  drawSilverWingMosaicCrest(ctx, matCx, matCy);

  // Recessed Kyogre Abyssal Shrine Pedestal at (9, 7)
  const kyoPadX = 9 * TILE_SIZE + 1;
  const kyoPadY = 7 * TILE_SIZE + 4;
  ctx.fillStyle = '#071526';
  ctx.fillRect(kyoPadX - 1, kyoPadY - 1, 16, 15);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(kyoPadX, kyoPadY, 14, 13);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(kyoPadX + 1, kyoPadY, 12, 1);
  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(kyoPadX + 1, kyoPadY + 1, 12, 11);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(kyoPadX + 2, kyoPadY + 2, 10, 9);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(kyoPadX + 3, kyoPadY + 3, 8, 7);
  // Subtle crimson primordial rune corners
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(kyoPadX + 2, kyoPadY + 2, 2, 1);
  ctx.fillRect(kyoPadX + 10, kyoPadY + 2, 2, 1);
  ctx.fillRect(kyoPadX + 2, kyoPadY + 10, 2, 1);
  ctx.fillRect(kyoPadX + 10, kyoPadY + 10, 2, 1);

  // Silver & Gold Ocean Runner to South Exit (x: 7, y: 8..10)
  const runX = 7 * TILE_SIZE + 1;
  const runY = matY + matH - 1;
  const runH = H - TILE_SIZE - runY + 3;
  ctx.fillStyle = '#071526';
  ctx.fillRect(runX - 1, runY, TILE_SIZE + 2, runH);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(runX, runY, TILE_SIZE, runH);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(runX + 1, runY, 1, runH);
  ctx.fillRect(runX + TILE_SIZE - 2, runY, 1, runH);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(runX + 2, runY, 1, runH);
  ctx.fillRect(runX + TILE_SIZE - 3, runY, 1, runH);
  ctx.fillStyle = '#082f49';
  ctx.fillRect(runX + 3, runY, TILE_SIZE - 6, runH);
  ctx.fillStyle = '#0c3c68';
  ctx.fillRect(runX + 4, runY, TILE_SIZE - 8, runH);
  for (let ry = runY + 3; ry < runY + runH - 4; ry += 6) {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(7 * TILE_SIZE + 7, ry, 2, 2);
  }

  // 3. Carved Basalt Cliff North Wall (Y = 0..31)
  ctx.fillStyle = '#1b3149';
  ctx.fillRect(0, 0, W, 2 * TILE_SIZE);
  ctx.fillStyle = '#071526';
  ctx.fillRect(0, 0, W, 3);
  // Stalactite rock teeth silhouettes along top cliff ceiling
  ctx.fillStyle = '#0c1c2e';
  for (let sx = 12; sx < W - 12; sx += 11) {
    const toothH = 2 + ((sx * 3) % 3);
    ctx.fillRect(sx, 2, 4, toothH);
    ctx.fillRect(sx + 1, 2 + toothH, 2, 1);
  }
  // Layered basalt cliff strata & wet mineral fissures
  ctx.fillStyle = '#16283d';
  ctx.fillRect(0, 11, W, 5);
  ctx.fillStyle = '#112033';
  ctx.fillRect(0, 18, W, 6);
  ctx.fillStyle = '#243d59';
  ctx.fillRect(0, 24, W, 2);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 24, W, 1);
  ctx.fillStyle = '#132438';
  ctx.fillRect(0, 26, W, 5);
  ctx.fillStyle = '#071526';
  ctx.fillRect(0, 31, W, 1);

  // Carved Ocean-Basalt Pillars framing Alcoves (capped with gold bands & glowing cyan slits)
  for (const pilX of [TILE_SIZE - 3, 4 * TILE_SIZE + 1, 10 * TILE_SIZE + 6, W - TILE_SIZE - 2]) {
    ctx.fillStyle = '#071526';
    ctx.fillRect(pilX, 3, 6, 28);
    ctx.fillStyle = '#364f6b';
    ctx.fillRect(pilX + 1, 4, 4, 26);
    ctx.fillStyle = '#6482a3';
    ctx.fillRect(pilX + 2, 6, 2, 21);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(pilX, 4, 6, 2);
    ctx.fillRect(pilX, 24, 6, 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(pilX + 2, 12, 2, 6);
  }

  // Cutaway Dark Sea-Basalt Side & South Walls (Staggered Stone Blocks + Cyan Moss + Braziers)
  ctx.fillStyle = '#071526';
  ctx.fillRect(0, 0, TILE_SIZE, H);
  ctx.fillRect(W - TILE_SIZE, 0, TILE_SIZE, H);
  ctx.fillRect(0, H - TILE_SIZE, W, TILE_SIZE);

  for (let wy = 4; wy < H - TILE_SIZE; wy += 10) {
    for (const sx of [2, W - TILE_SIZE + 2]) {
      const alt = (wy / 10) % 2 === 0;
      ctx.fillStyle = alt ? '#102640' : '#0c1e33';
      ctx.fillRect(sx, wy, TILE_SIZE - 4, 9);
      ctx.fillStyle = '#1d3d61';
      ctx.fillRect(sx + 1, wy + 1, TILE_SIZE - 6, 1);
      ctx.fillStyle = '#050f1c';
      ctx.fillRect(sx, wy + 9, TILE_SIZE - 4, 1);
      ctx.fillRect(sx + (alt ? 5 : 8), wy, 1, 9);
      if ((wy + sx) % 20 < 10) {
        ctx.fillStyle = '#0e7490';
        ctx.fillRect(sx + 2, wy + 6, 3, 2);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(sx + 3, wy + 6, 1, 1);
      }
    }
  }
  for (let bx = 2; bx < W - 2; bx += 16) {
    const even = (bx >> 4) % 2 === 0;
    ctx.fillStyle = even ? '#102640' : '#0c1e33';
    ctx.fillRect(bx, H - TILE_SIZE + 2, 15, TILE_SIZE - 4);
    ctx.fillStyle = '#1d3d61';
    ctx.fillRect(bx + 1, H - TILE_SIZE + 2, 13, 1);
    ctx.fillStyle = '#050f1c';
    ctx.fillRect(bx + 15, H - TILE_SIZE + 2, 1, TILE_SIZE - 4);
  }

  // Silver-Cyan Inner Cavern Molding
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(2, 2, TILE_SIZE - 4, 2);
  ctx.fillRect(W - TILE_SIZE + 2, 2, TILE_SIZE - 4, 2);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(TILE_SIZE - 2, 2 * TILE_SIZE, 2, H - 3 * TILE_SIZE);
  ctx.fillRect(W - TILE_SIZE, 2 * TILE_SIZE, 2, H - 3 * TILE_SIZE);
  ctx.fillRect(TILE_SIZE - 2, H - TILE_SIZE, (WHIRL_ISLES_COLS - 2) * TILE_SIZE + 4, 2);

  // 4 Sculpted Sea-Stone Lantern Braziers (y = 80 & y = 130)
  for (const ly of [80, 130]) {
    for (const lx of [4, W - 12]) {
      drawPixelShadow(ctx, lx + 4, ly + 6, 10, 8, 'rgba(56, 189, 248, 0.22)');
      ctx.fillStyle = '#050f1c';
      ctx.fillRect(lx, ly + 1, 8, 12);
      ctx.fillStyle = '#334155';
      ctx.fillRect(lx + 1, ly + 8, 6, 4);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(lx + 1, ly + 7, 6, 1);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(lx + 2, ly + 2, 4, 5);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(lx + 2, ly + 3, 4, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(lx + 3, ly + 4, 2, 2);
    }
  }

  // Ambient Wall Shadows
  ctx.fillStyle = 'rgba(7, 21, 38, 0.3)';
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, (WHIRL_ISLES_COLS - 2) * TILE_SIZE, 4);
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, 3, (WHIRL_ISLES_ROWS - 3) * TILE_SIZE);

  // 4. Compact Gilded WHIRL ISLES Plaque (y = 3..19 — clears lower label ledge cleanly)
  const signW = 94;
  const signX = Math.round(7.5 * TILE_SIZE - signW / 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(signX + 8, 1, 2, 3);
  ctx.fillRect(signX + signW - 10, 1, 2, 3);
  ctx.fillStyle = '#071526';
  ctx.fillRect(signX - 1, 3, signW + 2, 16);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(signX, 4, signW, 14);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(signX + 1, 4, signW - 2, 1);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(signX + 1, 5, 2, 2);
  ctx.fillRect(signX + signW - 3, 5, 2, 2);
  ctx.fillRect(signX + 1, 15, 2, 2);
  ctx.fillRect(signX + signW - 3, 15, 2, 2);
  ctx.fillStyle = '#082f49';
  ctx.fillRect(signX + 4, 6, signW - 8, 10);
  // Left Silver Wing Emblem & Right Luminous Pearl Emblem
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(signX + 6, 9, 5, 4);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(signX + 7, 10, 3, 2);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(signX + signW - 11, 9, 4, 4);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(signX + signW - 10, 10, 2, 2);
  drawPixelText(ctx, 'WHIRL ISLES', 7.5 * TILE_SIZE, 9, '#e0f2fe', 1, 'center', '#071526');

  // 5. Twin Natural Rock-Arch Waterfall Alcoves (y = 3..19)
  drawWaterfallAlcove(ctx, LEFT_FALLS_X, FALLS_WIN_Y);
  drawWaterfallAlcove(ctx, RIGHT_FALLS_X, FALLS_WIN_Y);

  // 6. Five Sculpted 2.5D Cavern Stations + Corner Bioluminescent Sea-Crystals
  drawAbyssDiveChart(ctx, 1 * TILE_SIZE, 2 * TILE_SIZE);
  drawTidalBellAltar(ctx, 6 * TILE_SIZE, 2 * TILE_SIZE);
  drawSeaRelicCounter(ctx, 11 * TILE_SIZE, 2 * TILE_SIZE);
  drawTidalSpringPool(ctx, 1 * TILE_SIZE, 7 * TILE_SIZE);
  drawVoyagerLedgerDesk(ctx, 12 * TILE_SIZE, 7 * TILE_SIZE);

  drawSeaCrystalPillar(ctx, 1 * TILE_SIZE, 10 * TILE_SIZE);
  drawSeaCrystalPillar(ctx, 13 * TILE_SIZE, 10 * TILE_SIZE);

  // 7. Carved Stone Doorway Jambs + Ocean & Gold Exit Mat at (7, 11)
  const ex = 7 * TILE_SIZE;
  const ey = 11 * TILE_SIZE;
  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(ex - 4, ey, 3, TILE_SIZE);
  ctx.fillRect(ex + TILE_SIZE + 1, ey, 3, TILE_SIZE);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(ex - 3, ey + 1, 1, TILE_SIZE - 2);
  ctx.fillRect(ex + TILE_SIZE + 2, ey + 1, 1, TILE_SIZE - 2);

  ctx.fillStyle = '#071526';
  ctx.fillRect(ex - 1, ey, TILE_SIZE + 2, TILE_SIZE);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(ex, ey + 1, TILE_SIZE, TILE_SIZE - 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(ex + 1, ey + 2, TILE_SIZE - 2, 1);
  ctx.fillStyle = '#082f49';
  ctx.fillRect(ex + 1, ey + 4, TILE_SIZE - 2, 10);
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 7, '#e0f2fe', 1, 'center', '#071526');

  return canvas;
}

function drawSilverWingMosaicCrest(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  drawPixelCircleRing(ctx, cx, cy, 14, 11, '#7dd3fc');
  drawPixelCircleRing(ctx, cx, cy, 10, 8, '#0284c7');
  drawPixelCircleRing(ctx, cx, cy, 7, 6, '#e0f2fe');
  // Cardinal silver wave spokes
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(cx - 17, cy - 1, 4, 2);
  ctx.fillRect(cx + 13, cy - 1, 4, 2);
  ctx.fillRect(cx - 1, cy - 16, 2, 3);
  ctx.fillRect(cx - 1, cy + 13, 2, 3);
  // Central Golden Tidal Bell Core
  ctx.fillStyle = '#071526';
  ctx.fillRect(cx - 4, cy - 4, 8, 8);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx - 3, cy - 3, 6, 6);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(cx - 2, cy - 2, 3, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 1, cy - 1, 1, 1);
  // Twin Sweeping Multi-Feather Silver Wings (Left & Right)
  for (const dir of [-1, 1]) {
    const base = dir > 0 ? cx + 12 : cx - 26;
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(base + (dir > 0 ? 1 : 2), cy - 3, 11, 6);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(base + (dir > 0 ? 0 : 4), cy - 2, 10, 4);
    ctx.fillRect(base + (dir > 0 ? 8 : 0), cy - 5, 5, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(base + (dir > 0 ? 10 : 1), cy - 4, 2, 2);
  }
}

function drawWaterfallAlcove(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = FALLS_WIN_W;
  const h = 15;
  // Natural stepped stone cavern arch outline
  ctx.fillStyle = '#071526';
  ctx.fillRect(x + 2, y - 1, w - 4, 2);
  ctx.fillRect(x - 1, y + 1, w + 2, h + 1);
  ctx.fillStyle = '#2d4766';
  ctx.fillRect(x + 2, y, w - 4, 2);
  ctx.fillRect(x, y + 1, w, h - 1);

  // Abyssal cavern interior & twin cascading waterfalls
  ctx.fillStyle = '#06243b';
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 7, y + 2, 10, h - 5);
  ctx.fillRect(x + 25, y + 2, 10, h - 5);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 8, y + 2, 8, h - 5);
  ctx.fillRect(x + 26, y + 2, 8, h - 5);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(x + 10, y + 2, 4, h - 5);
  ctx.fillRect(x + 28, y + 2, 4, h - 5);

  // Frothing plunge basin & stepped stone sill
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(x + 4, y + h - 4, w - 8, 2);
  ctx.fillStyle = '#364f6b';
  ctx.fillRect(x, y + h - 2, w, 2);
  ctx.fillStyle = '#6482a3';
  ctx.fillRect(x + 2, y + h - 2, w - 4, 1);
}

function drawAbyssDiveChart(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(7, 21, 38, 0.48)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // 3/4 Dark Weathered-Teak & Brass Bathymetric Table
  ctx.fillStyle = '#071526';
  ctx.fillRect(x + 2, y + 3, w - 4, h - 5);
  ctx.fillStyle = '#4a301e';
  ctx.fillRect(x + 3, y + 4, w - 6, h - 7);
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(x + 4, y + 4, w - 8, 2);
  // Gilded brass corners
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 3, y + 4, 2, 2);
  ctx.fillRect(x + w - 5, y + 4, 2, 2);

  // Inlaid Pixel-Art West Sea & Whirl Isles Archipelago Chart
  ctx.fillStyle = '#082f49';
  ctx.fillRect(x + 6, y + 7, w - 12, 13);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 7, y + 8, 20, 11);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 22, y + 8, 7, 11);
  // Eastern shoreline & islands
  ctx.fillStyle = '#e2c28b';
  ctx.fillRect(x + 29, y + 8, 12, 11);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(x + 32, y + 9, 8, 8);
  // Whirl Isles & Coral Islet dots + crimson dive route
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 11, y + 10, 4, 4);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x + 16, y + 12, 2, 1);
  ctx.fillRect(x + 20, y + 13, 2, 1);
  ctx.fillRect(x + 25, y + 12, 2, 1);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 12, y + 11, 2, 2);

  // Front Wood Drawer Fascia + Rolled Chart & Brass Compass
  ctx.fillStyle = '#2c1b10';
  ctx.fillRect(x + 3, y + 21, w - 6, 8);
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(x + 5, y + 22, 15, 5);
  ctx.fillRect(x + 28, y + 22, 15, 5);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 11, y + 24, 3, 1);
  ctx.fillRect(x + 34, y + 24, 3, 1);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 21, y + 23, 6, 3);
}

function drawTidalBellAltar(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  const cx = x + Math.floor(w / 2);
  ctx.fillStyle = 'rgba(7, 21, 38, 0.5)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Tiered White-Silver HGSS Shrine Dais & Sapphire-Gold Altar Runner
  ctx.fillStyle = '#071526';
  ctx.fillRect(x + 3, y + 12, w - 6, h - 14);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x + 4, y + 13, w - 8, h - 16);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x + 5, y + 13, w - 10, h - 18);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 6, y + 13, w - 12, 2);
  // Draped Ocean Runner
  ctx.fillStyle = '#075985';
  ctx.fillRect(cx - 10, y + 16, 20, 11);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(cx - 10, y + 26, 20, 1);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx - 9, y + 16, 1, 10);
  ctx.fillRect(cx + 8, y + 16, 1, 10);

  // Upturned Silver-Sapphire Shrine Roof Eaves & Gold Finials
  ctx.fillStyle = '#071526';
  ctx.fillRect(cx - 18, y, 36, 5);
  ctx.fillStyle = '#0c4a6e';
  ctx.fillRect(cx - 16, y + 1, 32, 3);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(cx - 17, y + 1, 3, 2);
  ctx.fillRect(cx + 14, y + 1, 3, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(cx - 14, y + 4, 28, 2);

  // Fluted Marble Shrine Columns + Crimson Shimenawa Cords
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(cx - 13, y + 6, 4, 12);
  ctx.fillRect(cx + 9, y + 6, 4, 12);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(cx - 12, y + 6, 1, 11);
  ctx.fillRect(cx + 10, y + 6, 1, 11);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(cx - 9, y + 6, 18, 1);

  // Sculpted Golden Tidal Bell + Clapper + Flanking Luminous Silver Wings
  ctx.fillStyle = '#071526';
  ctx.fillRect(cx - 5, y + 7, 10, 9);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(cx - 4, y + 8, 8, 6);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(cx - 3, y + 8, 6, 5);
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(cx - 2, y + 9, 2, 3);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(cx - 5, y + 14, 10, 2);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(cx - 9, y + 9, 4, 4);
  ctx.fillRect(cx + 5, y + 9, 4, 4);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(cx - 8, y + 10, 2, 2);
  ctx.fillRect(cx + 6, y + 10, 2, 2);
}

function drawSeaRelicCounter(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(7, 21, 38, 0.48)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // 3/4 Dark Ship-Mahogany & Gilded Brass Relic Counter
  ctx.fillStyle = '#071526';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 7);
  ctx.fillStyle = '#5c3820';
  ctx.fillRect(x + 3, y + 6, w - 6, 12);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(x + 4, y + 7, w - 8, 10);
  // Front Carved Timber Panels + Gilded Brass Trim & Sapphire Wave Inlays
  ctx.fillStyle = '#3b2212';
  ctx.fillRect(x + 3, y + 18, w - 6, 11);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 3, y + 17, w - 6, 1);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 3, y + 18, w - 6, 1);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(x + 6, y + 21, 10, 5);
  ctx.fillRect(x + 19, y + 21, 10, 5);
  ctx.fillRect(x + 32, y + 21, 10, 5);
  ctx.fillStyle = '#075985';
  ctx.fillRect(x + 7, y + 22, 8, 3);
  ctx.fillRect(x + 20, y + 22, 8, 3);
  ctx.fillRect(x + 33, y + 22, 8, 3);

  // Net Ball (Teal cross-mesh + white)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 6, y + 9, 6, 6);
  ctx.fillStyle = '#0d9488';
  ctx.fillRect(x + 7, y + 10, 4, 2);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 8, y + 10, 2, 1);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 7, y + 12, 4, 2);

  // Quick Ball (Cobalt blue + Yellow lightning X + white)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 14, y + 9, 6, 6);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(x + 15, y + 10, 4, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 16, y + 10, 2, 2);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 15, y + 12, 4, 2);

  // Lustrous Pearl on Crimson Velvet Pad
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(x + 23, y + 12, 7, 4);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 24, y + 9, 5, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 25, y + 10, 2, 2);

  // Faceted Water Stone inside Translucent Glass Cloche Dome
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 33, y + 14, 9, 2);
  ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
  ctx.fillRect(x + 34, y + 7, 7, 7);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 35, y + 9, 5, 5);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(x + 36, y + 9, 2, 3);
}

function drawTidalSpringPool(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(7, 21, 38, 0.46)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Stepped Natural Mossy Basalt Sea-Grotto Rim (organic corners)
  ctx.fillStyle = '#071526';
  ctx.fillRect(x + 2, y + 3, w - 4, h - 5);
  ctx.fillRect(x + 1, y + 5, w - 2, h - 9);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 3, y + 4, w - 6, h - 7);
  ctx.fillRect(x + 2, y + 6, w - 4, h - 11);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + 4, y + 4, w - 8, 2);
  // Emerald Sea-Moss Patches on Stone Rim
  ctx.fillStyle = '#059669';
  ctx.fillRect(x + 2, y + 10, 3, 5);
  ctx.fillRect(x + w - 5, y + 16, 3, 5);
  ctx.fillStyle = '#34d399';
  ctx.fillRect(x + 3, y + 11, 1, 2);

  // Multi-Depth Luminous Bioluminescent Spring Water
  ctx.fillStyle = '#082f49';
  ctx.fillRect(x + 5, y + 7, w - 10, h - 13);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 6, y + 8, w - 12, h - 15);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 7, y + 9, w - 14, h - 17);
  // Floating Pale-Pink & White Sea-Lily Blossoms
  ctx.fillStyle = '#10b981';
  ctx.fillRect(x + 18, y + 17, 4, 3);
  ctx.fillStyle = '#fbcfe8';
  ctx.fillRect(x + 19, y + 17, 2, 2);

  // Carved Silver Dragon-Head Rock Spout & Splash
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 3, y + 1, 8, 5);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x + 4, y + 1, 6, 3);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 5, y + 2, 1, 1);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(x + 9, y + 4, 2, 5);
}

function drawVoyagerLedgerDesk(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(7, 21, 38, 0.48)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // 3/4 Dark Ocean-Teak Scholar Desk with Drawer Fronts
  ctx.fillStyle = '#071526';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 7);
  ctx.fillStyle = '#4a301e';
  ctx.fillRect(x + 3, y + 6, w - 6, 15);
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(x + 4, y + 6, w - 8, 2);
  ctx.fillStyle = '#2c1b10';
  ctx.fillRect(x + 3, y + 21, w - 6, 7);
  ctx.fillStyle = '#5c3820';
  ctx.fillRect(x + 5, y + 22, 10, 5);
  ctx.fillRect(x + 17, y + 22, 10, 5);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 9, y + 24, 2, 1);
  ctx.fillRect(x + 21, y + 24, 2, 1);

  // Open Johto Sea-Voyager Parchment Folio + Crimson Ribbon
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 5, y + 9, 13, 10);
  ctx.fillStyle = '#e5d3a6';
  ctx.fillRect(x + 11, y + 9, 1, 10);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 6, y + 11, 4, 2);
  ctx.fillRect(x + 13, y + 11, 4, 1);
  ctx.fillRect(x + 13, y + 14, 3, 2);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x + 11, y + 17, 2, 3);

  // Bottled Bioluminescent Sea-Lantern & Brass Astrolabe
  ctx.fillStyle = 'rgba(253, 224, 71, 0.2)';
  ctx.fillRect(x + 19, y + 8, 9, 9);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 21, y + 9, 5, 7);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x + 22, y + 11, 3, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 23, y + 12, 1, 1);
}

function drawSeaCrystalPillar(ctx: CanvasRenderingContext2D, x: number, y: number) {
  drawPixelShadow(ctx, x + 8, y + 13, 8, 3, 'rgba(56, 189, 248, 0.2)');
  drawPixelShadow(ctx, x + 8, y + 13, 6, 2, 'rgba(7, 21, 38, 0.45)');
  // Stepped wet basalt base boulder
  ctx.fillStyle = '#071526';
  ctx.fillRect(x + 1, y + 10, 14, 5);
  ctx.fillStyle = '#243950';
  ctx.fillRect(x + 2, y + 11, 12, 3);
  // Side Left & Right Crystal Spires
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(x + 2, y + 6, 4, 6);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 3, y + 5, 2, 6);
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(x + 10, y + 5, 4, 7);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 11, y + 4, 2, 7);
  // Central Tall Multi-Faceted Sapphire Spire
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 5, y + 2, 6, 10);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(x + 6, y + 1, 3, 9);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(x + 7, y, 2, 5);
}

// Sculpted 18x20 Johto Kimono Elder Kura Sprite Matrix (Deep Sapphire Silk Kimono, Gold Obi, White Collar)
const KURA_PALETTE: Record<string, string> = {
  K: '#071526',
  H: '#f1f5f9',
  h: '#94a3b8',
  G: '#fde047',
  S: '#fcd2b0',
  s: '#e8a37c',
  E: '#0f172a',
  W: '#ffffff',
  B: '#0284c7',
  b: '#0c4a6e',
  N: '#facc15',
};

const KURA_MATRIX: string[] = [
  '.....KKKKKKKK.....',
  '...KKHHHHHHHHKK...',
  '..KHHHhGWHHHHhHK..',
  '..KHHhHHHHHHHhHK..',
  '..KHKSSSSSSSSKHK..',
  '..KHKWSKSSKSWKHK..',
  '...KKESKSSKSEKK...',
  '....KSSSSSSSSK....',
  '....KKsSSSSsKK....',
  '.....KWWWWWWK.....',
  '....KBBNNNNBBK....',
  '...KSSKBBBBKSSK...',
  '...KSSKBBBBKSSK...',
  '....KKBBBBBBKK....',
  '....KBBBBBBBBK....',
  '....KBbBBBBbBK....',
  '....KBBbBBbBBK....',
  '....KBBBBBBBBK....',
  '.....KWWKKWWK.....',
  '.....KKK..KKK.....',
];

function drawKimonoKura(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number) {
  const bob = Math.sin(tick * 0.08) * 0.45;
  ctx.save();
  drawPixelShadow(ctx, x + 8, y + 15, 7, 3);
  drawPixelMatrix(ctx, KURA_MATRIX, KURA_PALETTE, x - 1, Math.round(y - 5 + bob), 1, false);
  ctx.restore();
}

// Bespoke 16x14 Pixel Lugia Portrait Matrix
const LUGIA_PORTRAIT_PALETTE: Record<string, string> = {
  K: '#0f172a',
  W: '#f8fafc',
  w: '#cbd5e1',
  B: '#1d4ed8',
  C: '#38bdf8',
  E: '#0f172a',
};

const LUGIA_PORTRAIT_MATRIX: string[] = [
  '....KK....KK....',
  '...KBBK..KWWK...',
  '..KBBWWKKWWWWK..',
  '.KBBKWEWWKWWWWK.',
  '..KKKWWWWWWWWK..',
  '...KWwWWWWWWwK..',
  '..KWWWWBBBBWWK..',
  '.KWWWWBBBBBBWWK.',
  '.KwwWWBBBBBBwwK.',
  '..KKWWWWWWWWKK..',
  '...KWWwwWWwwK...',
  '...KWWK..KWWK...',
  '....KK....KK....',
];

// Bespoke 16x14 Pixel Kyogre Portrait Matrix
const KYOGRE_PORTRAIT_PALETTE: Record<string, string> = {
  K: '#090d1f',
  B: '#0284c7',
  b: '#1e3a8a',
  R: '#ef4444',
  W: '#e0f2fe',
  Y: '#fde047',
};

const KYOGRE_PORTRAIT_MATRIX: string[] = [
  '..KK........KK..',
  '.KBBK......KBBK.',
  '.KBRBK.KK.KBRBK.',
  '..KBBKBBBBKBBK..',
  '..KBBBBBBBBBBK..',
  '.KBKWYBBBBYWKBK.',
  '.KBBBBRRRRBBBBK.',
  '.KbbBWWWWWWBbbK.',
  '..KKBWWWWWWBKK..',
  '...KBBBBBBBBK...',
  '..KBBK.KK.KBBK..',
  '..KKK......KKK..',
];

/** Render Kimono Elder Kura portrait for DS Dialogue & VS banner. */
export function renderKuraPortrait(canvas: HTMLCanvasElement, frame = 0) {
  const size = 44;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  ctx.fillStyle = '#071526';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#0c4a6e';
  ctx.fillRect(0, 0, size, 28);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 28, size, 2);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(0, 28, size, 1);

  const bob = Math.abs(frame) % 2 === 1 ? 1 : 0;
  drawPixelMatrix(ctx, KURA_MATRIX, KURA_PALETTE, 4, 2 + bob, 2, false);
}

/** Render Guardian Lugia portrait for DS Dialogue & Partner card. */
export function renderLugiaPortrait(canvas: HTMLCanvasElement, frame = 0) {
  const size = 44;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  ctx.fillStyle = '#071526';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(0, 0, size, 30);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(0, 30, size, 2);

  const bob = Math.abs(frame) % 2 === 1 ? -1 : 0;
  drawPixelMatrix(ctx, LUGIA_PORTRAIT_MATRIX, LUGIA_PORTRAIT_PALETTE, 6, 8 + bob, 2, false);
}

/** Render Abyssal Sovereign Kyogre portrait for DS Dialogue & Trial banner. */
export function renderKyogrePortrait(canvas: HTMLCanvasElement, frame = 0) {
  const size = 44;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  ctx.fillStyle = '#081c3a';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(0, 0, size, 30);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 30, size, 2);

  const bob = Math.abs(frame) % 2 === 1 ? -1 : 0;
  drawPixelMatrix(ctx, KYOGRE_PORTRAIT_MATRIX, KYOGRE_PORTRAIT_PALETTE, 6, 9 + bob, 2, false);
}

export function drawWhirlIslesDynamic(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator
) {
  const sideState = getCachedSideQuests();
  const sanctumLit = whirlVisualState.whirlCleared || sideState.whirlSanctumCleared;
  const W = WHIRL_ISLES_COLS * TILE_SIZE;

  // 1. Cascading Twin Waterfall Streams & Plunge Mist Dots
  const fallScroll = Math.floor((tick * 0.38) % 4);
  const mistPulse = Math.floor(tick / 10) % 2 === 0;
  for (const wx of [LEFT_FALLS_X, RIGHT_FALLS_X]) {
    const wy = FALLS_WIN_Y;
    ctx.fillStyle = '#e0f2fe';
    for (let row = fallScroll; row < 10; row += 4) {
      ctx.fillRect(wx + 9, wy + 2 + row, 5, 2);
      ctx.fillRect(wx + 27, wy + 2 + row, 5, 2);
    }
    ctx.fillStyle = mistPulse ? '#ffffff' : '#bae6fd';
    ctx.fillRect(wx + 6, wy + 11, 11, 2);
    ctx.fillRect(wx + 24, wy + 11, 11, 2);
    ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
    ctx.fillRect(wx + (mistPulse ? 11 : 13), wy + 10, 2, 1);
    ctx.fillRect(wx + (mistPulse ? 29 : 31), wy + 10, 2, 1);
  }

  // 2. Flowing Water Conduit Pulses (North Channel & West Spring Feeder)
  const northFlow = Math.floor((tick * 0.4) % (2 * TILE_SIZE + 4));
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(4 * TILE_SIZE - 1 + northFlow, 2 * TILE_SIZE + 11, 3, 1);
  const vertFlow = Math.floor((tick * 0.35) % (2 * TILE_SIZE - 5));
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(4 * TILE_SIZE + 8, 2 * TILE_SIZE + 12 + vertFlow, 1, 3);
  const westFlow = Math.floor((tick * 0.35) % (TILE_SIZE + 3));
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(3 * TILE_SIZE - 1 + westFlow, 7 * TILE_SIZE + 14, 3, 1);

  // 3. Tidal Bell Altar Glow & Resonant Silver-Gold Sparks (6..8, 2..3)
  const bellPulse = Math.floor(tick / 14) % 2 === 0;
  if (sanctumLit || bellPulse) {
    ctx.fillStyle = bellPulse ? '#fef08a' : '#7dd3fc';
    ctx.fillRect(7 * TILE_SIZE + 7, 2 * TILE_SIZE + 10, 2, 2);
  }
  if (sanctumLit || whirlVisualState.echoActive) {
    const orbit = Math.floor((tick * 0.16) % 8);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(6 * TILE_SIZE + 7 + orbit, 3 * TILE_SIZE + 8, 2, 2);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(8 * TILE_SIZE + 6 - orbit, 3 * TILE_SIZE + 8, 2, 2);
  }
  if (whirlVisualState.currentBuffActive && Math.floor(tick / 16) % 2 === 0) {
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(7 * TILE_SIZE + 7, 6 * TILE_SIZE + 4, 2, 2);
  }

  // 4. Tide-Spring Cascade Bubbles, Lantern Flicker & Sea Crystal Shimmer
  const shimmer = Math.floor((tick * 0.14) % 6);
  const froth = Math.floor(tick / 9) % 2;
  ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
  ctx.fillRect(1 * TILE_SIZE + 7 + shimmer, 7 * TILE_SIZE + 12, 5, 1);
  ctx.fillStyle = froth === 0 ? '#ffffff' : '#7dd3fc';
  ctx.fillRect(1 * TILE_SIZE + 9, 7 * TILE_SIZE + 8, 2, 2);
  ctx.fillRect(1 * TILE_SIZE + 14 + froth * 2, 8 * TILE_SIZE + 3, 1, 1);

  if (Math.floor(tick / 12) % 2 === 0) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(1 * TILE_SIZE + 7, 10 * TILE_SIZE + 1, 2, 2);
    ctx.fillRect(13 * TILE_SIZE + 7, 10 * TILE_SIZE + 1, 2, 2);
  }
  for (const ly of [80, 130]) {
    const flk = Math.floor(tick / 13) % 2 === 0;
    for (const lx of [4, W - 12]) {
      ctx.fillStyle = flk ? '#ffffff' : '#7dd3fc';
      ctx.fillRect(lx + 3, ly + 3, 2, 2);
    }
  }

  // Ambient Drifting Bioluminescent Sea-Mist Motes across Cavern
  const moteAnchors = [
    [52, 74],
    [118, 86],
    [186, 72],
    [76, 136],
    [164, 138],
    [118, 152],
  ];
  for (let i = 0; i < moteAnchors.length; i++) {
    const [mx, baseY] = moteAnchors[i];
    const driftY = baseY - Math.floor(((tick * 0.08 + i * 5) % 14));
    const fade = Math.floor((tick + i * 9) / 14) % 2 === 0;
    ctx.fillStyle = fade ? 'rgba(186, 230, 253, 0.7)' : 'rgba(56, 189, 248, 0.45)';
    ctx.fillRect(mx, driftY, 1, 1);
  }

  // 5. Kimono Elder Kura at (5, 3)
  drawKimonoKura(ctx, 5 * TILE_SIZE, 3 * TILE_SIZE, tick);

  // 6. Animated PMD Lugia hovering at (9, 3)
  const lugCx = 9 * TILE_SIZE + 8;
  const lugCy = 3 * TILE_SIZE + 10 + Math.sin(tick * 0.12) * 1.2;
  const lugHappy = Date.now() < lugiaHappyUntil || whirlVisualState.lugiaOffered;
  ctx.save();
  drawPixelShadow(ctx, lugCx, 3 * TILE_SIZE + 14, 9, 3, 'rgba(125, 211, 252, 0.28)');
  const drewLug = pmdAnimator?.draw(ctx, 'lugia', 'idle', 'down', lugCx, lugCy, tick, 0.72);
  if (!drewLug) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(lugCx - 5, lugCy - 8, 10, 9);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(lugCx - 2, lugCy - 6, 4, 4);
  }
  if (lugHappy && Math.floor(tick / 12) % 2 === 0) {
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(lugCx + 6, 3 * TILE_SIZE - 4, 2, 2);
  }
  ctx.restore();

  // 7. Animated PMD Kyogre at (9, 7) on Recessed Abyssal Pedestal
  const kyoCx = 9 * TILE_SIZE + 8;
  const kyoCy = 7 * TILE_SIZE + 11;
  ctx.save();
  if (Math.floor(tick / 16) % 2 === 0) {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
    ctx.fillRect(9 * TILE_SIZE + 3, 7 * TILE_SIZE + 14, 10, 1);
  }
  drawPixelShadow(ctx, kyoCx, kyoCy + 4, 9, 3, 'rgba(56, 189, 248, 0.28)');
  const drewKyo = pmdAnimator?.draw(ctx, 'kyogre', 'idle', 'down', kyoCx, kyoCy, tick, 0.72);
  if (!drewKyo) {
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(kyoCx - 5, kyoCy - 8, 10, 9);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(kyoCx - 2, kyoCy - 6, 4, 2);
  }
  ctx.restore();

  // 8. Highlight Bracket Synced with Active Tab / Clicked Station
  if (highlightedWhirlPropId) {
    const hi = WHIRL_ISLES_PROPS.find((p) => p.id === highlightedWhirlPropId);
    if (hi) {
      const pulse = 0.68 + 0.32 * Math.sin(tick * 0.14);
      const isNpc =
        hi.id === 'kimono-kura' ||
        hi.id === 'sanctum-lugia' ||
        hi.id === 'guardian-kyogre';
      const bxHi = hi.x * TILE_SIZE - 2;
      const byHi = hi.y * TILE_SIZE - (isNpc ? 8 : 2);
      const bwHi = hi.w * TILE_SIZE + 4;
      const bhHi = hi.h * TILE_SIZE + (isNpc ? 10 : 4);
      const arrowBob = Math.round(Math.sin(tick * 0.16) * 1.5);

      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#38bdf8';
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
      ctx.fillStyle = '#0c4a6e';
      ctx.fillRect(cxArrow - 3, ayArrow - 1, 7, 2);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cxArrow - 2, ayArrow, 5, 2);
      ctx.fillRect(cxArrow - 1, ayArrow + 2, 3, 2);
      ctx.fillRect(cxArrow, ayArrow + 4, 1, 1);
      ctx.restore();
    }
  }

  // 9. Burst Sea-Light Particles
  if (whirlParticles.length > 0) {
    ctx.save();
    for (let i = whirlParticles.length - 1; i >= 0; i--) {
      const pt = whirlParticles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.03;
      pt.life--;
      if (pt.life <= 0) {
        whirlParticles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.min(1, pt.life / 12);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.restore();
  }

  // 10. Floating Pulse Text
  if (activeWhirlFx) {
    const elapsed = performance.now() - activeWhirlFx.startTick;
    if (elapsed < 2400) {
      const progress = elapsed / 2400;
      const floatY = activeWhirlFx.y - progress * 18;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - progress * 0.85);
      drawPixelText(ctx, activeWhirlFx.text, activeWhirlFx.x, floatY, activeWhirlFx.color, 1, 'center', '#071526');
      ctx.restore();
    } else {
      activeWhirlFx = null;
    }
  }
}
