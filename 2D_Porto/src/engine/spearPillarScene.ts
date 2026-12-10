import { TILE_SIZE, drawPixelMatrix } from './sprites';
import { drawPixelText } from './devScene';
import type { Dir } from './types';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';

export const SPEAR_PILLAR_COLS = 15;
export const SPEAR_PILLAR_ROWS = 12;
export const SPEAR_PILLAR_FRAME_BG = '#0b1026';

export const SPEAR_PILLAR_SPAWN: { x: number; y: number; dir: Dir } = {
  x: 7,
  y: 10,
  dir: 'up',
};

export interface SpearPillarProp {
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
export const SPEAR_PILLAR_COLLISION: number[] = [
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=0: Marble Colonnade, Starry Mt. Coronet Windows & SPEAR PILLAR Plaque
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=1: Fluted Pilasters & Golden Creation Cornice
  1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1, // Y=2: Celestic Tablet(1..3,2..3) | Tri-Orb Altar(6..8,2..3) | Relic Treasury(11..13,2..3)
  1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, // Y=3: Tablet | Champion Cynthia(5,3) | Tri-Orb Altar(6..8,3) | Dialga(9,3) | Treasury
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=4: Alabaster Marble Temple Promenade
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=5: Celestial Creation Mandala Carpet
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=6: Celestial Creation Mandala Carpet
  1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, // Y=7: Astral Basin(1..2,7..8) | PMD Palkia(9,7) | Sinnoh Chronicle(12..13,7..8)
  1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, // Y=8: Astral Basin | Open Marble Floor | Sinnoh Chronicle
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=9: South Promenade
  1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, // Y=10: Corinthian Spirit Pillars(1,10 & 13,10) + Spawn(7,10)
  1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, // Y=11: South Wall + Exit Mat(7,11)
];

export const SPEAR_PILLAR_PROPS: SpearPillarProp[] = [
  {
    id: 'champion-cynthia',
    x: 5,
    y: 3,
    w: 1,
    h: 1,
    label: 'Champion Cynthia · Sinnoh Mythologist',
    target: { type: 'event', name: 'champion-cynthia' },
  },
  {
    id: 'celestial-dialga',
    x: 9,
    y: 3,
    w: 1,
    h: 1,
    label: 'Dialga · Ruler of Time',
    target: { type: 'event', name: 'celestial-dialga' },
  },
  {
    id: 'tri-orb-altar',
    x: 6,
    y: 2,
    w: 3,
    h: 2,
    label: 'Tri-Orb Creation Pedestal',
    target: { type: 'event', name: 'tri-orb-altar' },
  },
  {
    id: 'celestial-tablet',
    x: 1,
    y: 2,
    w: 3,
    h: 2,
    label: 'Celestic Ruin Star Tablet',
    target: { type: 'event', name: 'celestial-tablet' },
  },
  {
    id: 'relic-treasury',
    x: 11,
    y: 2,
    w: 3,
    h: 2,
    label: 'Celestic Relic & Ball Counter',
    target: { type: 'event', name: 'relic-treasury' },
  },
  {
    id: 'astral-fountain',
    x: 1,
    y: 7,
    w: 2,
    h: 2,
    label: 'Astral Starlight Basin',
    target: { type: 'event', name: 'astral-fountain' },
  },
  {
    id: 'celestial-palkia',
    x: 9,
    y: 7,
    w: 1,
    h: 1,
    label: 'Palkia · Ruler of Space',
    target: { type: 'event', name: 'celestial-palkia' },
  },
  {
    id: 'sinnoh-chronicle',
    x: 12,
    y: 7,
    w: 2,
    h: 2,
    label: 'Hall of Origin Chronicle Desk',
    target: { type: 'event', name: 'sinnoh-chronicle' },
  },
  {
    id: 'exit',
    x: 7,
    y: 11,
    w: 1,
    h: 1,
    label: 'Step Outside to Spear Torii',
    target: { type: 'place', id: 'town' },
  },
];

export type SpearPillarEffectKind = 'orb' | 'time' | 'space' | 'heart' | 'water' | 'battle';

interface SpearFloatingFx {
  text: string;
  color: string;
  x: number;
  y: number;
  startTick: number;
}

interface SpearParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
}

let activeSpearFx: SpearFloatingFx | null = null;
let highlightedSpearPropId: string | null = null;
let spearParticles: SpearParticle[] = [];
let duoHappyUntil = 0;

let spearVisualState = {
  creationCleared: false,
  duoOffered: false,
  riftActive: false,
  cosmicBuffActive: false,
};

export function setHighlightedSpearPillarStation(propId: string | null) {
  highlightedSpearPropId = propId;
}

export function syncSpearPillarVisualState(patch: {
  creationCleared?: boolean;
  duoOffered?: boolean;
  riftActive?: boolean;
  cosmicBuffActive?: boolean;
}) {
  if (typeof patch.creationCleared === 'boolean') spearVisualState.creationCleared = patch.creationCleared;
  if (typeof patch.duoOffered === 'boolean') spearVisualState.duoOffered = patch.duoOffered;
  if (typeof patch.riftActive === 'boolean') spearVisualState.riftActive = patch.riftActive;
  if (typeof patch.cosmicBuffActive === 'boolean') spearVisualState.cosmicBuffActive = patch.cosmicBuffActive;
}

export function triggerSpearPillarPulse(
  text = 'TRI-ORB ALIGNED!',
  color = '#fde047',
  kind: SpearPillarEffectKind = 'orb',
  propId?: string
) {
  const defaultPropByKind: Record<SpearPillarEffectKind, string> = {
    orb: 'tri-orb-altar',
    time: 'celestial-dialga',
    space: 'celestial-palkia',
    heart: 'celestial-dialga',
    water: 'astral-fountain',
    battle: 'champion-cynthia',
  };
  if (kind === 'heart') {
    duoHappyUntil = Date.now() + 2400;
  }
  const resolvedId = propId || defaultPropByKind[kind];
  const prop = SPEAR_PILLAR_PROPS.find((p) => p.id === resolvedId);
  const totalW = SPEAR_PILLAR_COLS * TILE_SIZE;
  const rawX = prop ? (prop.x + prop.w / 2) * TILE_SIZE : 7.5 * TILE_SIZE;
  const clampedX = Math.max(54, Math.min(totalW - 54, rawX));
  const startY = prop ? Math.max(24, prop.y * TILE_SIZE - 4) : 3.2 * TILE_SIZE;

  activeSpearFx = {
    text,
    color,
    x: clampedX,
    y: startY,
    startTick: performance.now(),
  };

  const palette =
    kind === 'time'
      ? ['#38bdf8', '#93c5fd', '#fde047', '#ffffff']
      : kind === 'space'
        ? ['#e879f9', '#f472b6', '#fde047', '#ffffff']
        : kind === 'water'
          ? ['#38bdf8', '#7dd3fc', '#c7d2fe', '#ffffff']
          : ['#fde047', '#38bdf8', '#e879f9', '#ffffff'];

  const originX = prop ? (prop.x + prop.w / 2) * TILE_SIZE : 7.5 * TILE_SIZE;
  const originY = prop ? (prop.y + prop.h / 2) * TILE_SIZE : 4 * TILE_SIZE;
  for (let i = 0; i < 16; i++) {
    const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.35;
    const speed = 0.45 + Math.random() * 0.85;
    spearParticles.push({
      x: originX + (Math.random() - 0.5) * 8,
      y: originY + (Math.random() - 0.5) * 6,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.55,
      color: palette[i % palette.length],
      size: Math.random() < 0.35 ? 2 : 1.5,
      life: 26 + Math.floor(Math.random() * 18),
    });
  }
  if (spearParticles.length > 64) {
    spearParticles = spearParticles.slice(-64);
  }
}

/** Stepped pixel oval shadow/glow helper (zero vector arcs/ellipses) */
function drawPixelShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color = 'rgba(15, 23, 42, 0.3)'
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

/** Stepped pixel hollow ring helper for Sinnoh Creation Mandala (zero vector arcs/ellipses) */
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

const LEFT_CORONET_X = 18;
const RIGHT_CORONET_X = 180;
const CORONET_WIN_W = 42;
const CORONET_WIN_Y = 4;

export function createSpearPillarBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = SPEAR_PILLAR_COLS * TILE_SIZE;
  canvas.height = SPEAR_PILLAR_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const W = canvas.width;
  const H = canvas.height;
  ctx.imageSmoothingEnabled = false;

  // 1. Alabaster Sinnoh Marble Temple Flagstones with Subtle Gold Corner Inlays
  const stoneTones = ['#dce4f0', '#d2dceb', '#c8d4e6', '#d6e0ee'];
  for (let y = 2; y < SPEAR_PILLAR_ROWS - 1; y++) {
    for (let x = 1; x < SPEAR_PILLAR_COLS - 1; x++) {
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const toneIdx = (x * 3 + y * 5) % stoneTones.length;
      ctx.fillStyle = stoneTones[toneIdx];
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

      // Marble bevel & flagstone mortar seams
      ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.fillRect(px + 1, py + 1, TILE_SIZE - 2, 1);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(px, py + 7, TILE_SIZE, 1);
      ctx.fillRect(px, py + 15, TILE_SIZE, 1);
      ctx.fillRect(px + ((x + y) % 2 === 0 ? 7 : 10), py, 1, 7);
      ctx.fillRect(px + ((x + y) % 2 === 0 ? 11 : 5), py + 8, 1, 7);

      // Subtle gold temple corner inlays every 2 tiles
      if ((x + y) % 2 === 0) {
        ctx.fillStyle = '#eab308';
        ctx.fillRect(px + 1, py + 1, 1, 1);
      }
    }
  }

  // Soft Twilight Starlight Pools under Twin Windows, Astral Basin & Spirit Pillar Halos
  ctx.fillStyle = 'rgba(199, 210, 254, 0.2)';
  for (const wx of [LEFT_CORONET_X, RIGHT_CORONET_X]) {
    for (let row = 0; row < 24; row++) {
      const shift = Math.floor(row / 4);
      ctx.fillRect(wx + shift + 2, 2 * TILE_SIZE + row, CORONET_WIN_W - 6, 1);
    }
  }
  drawPixelShadow(ctx, 2.0 * TILE_SIZE, 8.0 * TILE_SIZE, 20, 12, 'rgba(56, 189, 248, 0.14)');
  drawPixelShadow(ctx, 1.5 * TILE_SIZE, 10.5 * TILE_SIZE, 16, 9, 'rgba(56, 189, 248, 0.18)');
  drawPixelShadow(ctx, 13.5 * TILE_SIZE, 10.5 * TILE_SIZE, 16, 9, 'rgba(232, 121, 249, 0.18)');

  // 2. Grand Sinnoh Creation Mandala Carpet (x: 4..10, y: 4..8)
  const matX = 4 * TILE_SIZE + 2;
  const matY = 4 * TILE_SIZE + 7;
  const matW = 7 * TILE_SIZE - 4;
  const matH = 4 * TILE_SIZE + 2;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
  ctx.fillRect(matX + 2, matY + 2, matW, matH);
  // Cream fringe tassels along left/right carpet sides
  ctx.fillStyle = '#fef3c7';
  for (let ty = matY + 2; ty < matY + matH - 2; ty += 3) {
    ctx.fillRect(matX - 2, ty, 2, 1);
    ctx.fillRect(matX + matW, ty, 2, 1);
  }
  // Obsidian + Double Gold Brocade -> Royal Lapis Indigo Weave
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(matX, matY, matW, matH);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(matX + 1, matY + 1, matW - 2, matH - 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(matX + 3, matY + 3, matW - 6, matH - 6);
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(matX + 4, matY + 4, matW - 8, matH - 8);
  ctx.fillStyle = '#312e81';
  ctx.fillRect(matX + 6, matY + 6, matW - 12, matH - 12);
  // Subtle horizontal indigo brocade weave ticks
  ctx.fillStyle = '#3730a3';
  for (let ty = matY + 8; ty < matY + matH - 7; ty += 4) {
    ctx.fillRect(matX + 7, ty, matW - 14, 1);
  }
  // Woven gold corner star brackets
  for (const [kx, ky, dx, dy] of [
    [matX + 8, matY + 8, 1, 1],
    [matX + matW - 9, matY + 8, -1, 1],
    [matX + 8, matY + matH - 9, 1, -1],
    [matX + matW - 9, matY + matH - 9, -1, -1],
  ]) {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(dx > 0 ? kx : kx - 5, ky, 6, 1);
    ctx.fillRect(kx, dy > 0 ? ky : ky - 5, 1, 6);
    ctx.fillRect(kx + dx * 2, ky + dy * 2, 2, 2);
  }

  // Stepped-Pixel Sinnoh Creation Crest (Arceus Gold Wheel + Cyan Adamant + Magenta Lustrous)
  const matCx = Math.round(7.5 * TILE_SIZE);
  const matCy = Math.round(6.35 * TILE_SIZE);
  drawSinnohCreationCrest(ctx, matCx, matCy);

  // Royal Indigo & Gold Runner seamlessly joining South Exit (x: 7, y: 8..10)
  const runX = 7 * TILE_SIZE + 1;
  const runY = matY + matH - 1;
  const runH = H - TILE_SIZE - runY + 3;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(runX - 1, runY, TILE_SIZE + 2, runH);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(runX, runY, TILE_SIZE, runH);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(runX + 1, runY, 1, runH);
  ctx.fillRect(runX + TILE_SIZE - 2, runY, 1, runH);
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(runX + 2, runY, TILE_SIZE - 4, runH);
  ctx.fillStyle = '#3730a3';
  ctx.fillRect(runX + 4, runY, TILE_SIZE - 8, runH);
  ctx.fillStyle = 'rgba(253, 224, 71, 0.4)';
  for (let ry = runY + 3; ry < runY + runH - 4; ry += 5) {
    ctx.fillRect(7 * TILE_SIZE + 7, ry, 2, 2);
  }

  // 3. Classical Sinnoh Limestone Temple Entablature & Lapis Frieze North Wall (Y = 0..31)
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, W, 2 * TILE_SIZE);
  // Deep lapis-indigo upper temple frieze + golden cornice line
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(0, 0, W, 5);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(4, 4, W - 8, 1);
  // Subtle carved limestone dado band
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 13, W, 2);
  // Lower temple dado trim
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 26, W, 6);
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 26, W, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(0, 26, W, 1);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 31, W, 1);

  // Four Fluted Corinthian Marble Pilasters with Scroll Capitals
  for (const pilX of [TILE_SIZE - 3, 4 * TILE_SIZE + 1, 10 * TILE_SIZE + 6, W - TILE_SIZE - 2]) {
    ctx.fillStyle = '#475569';
    ctx.fillRect(pilX, 4, 5, 27);
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(pilX + 1, 4, 3, 26);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(pilX + 2, 7, 1, 19);
    // Gold scroll capital & base ring
    ctx.fillStyle = '#facc15';
    ctx.fillRect(pilX, 5, 5, 2);
    ctx.fillRect(pilX, 24, 5, 2);
  }

  // Cutaway Lapis-Obsidian Masonry Side & South Walls
  ctx.fillStyle = '#0b1026';
  ctx.fillRect(0, 0, TILE_SIZE, H);
  ctx.fillRect(W - TILE_SIZE, 0, TILE_SIZE, H);
  ctx.fillRect(0, H - TILE_SIZE, W, TILE_SIZE);

  for (let wy = 4; wy < H - 4; wy += 8) {
    for (const sx of [2, W - TILE_SIZE + 2]) {
      ctx.fillStyle = wy % 16 === 4 ? '#1e1b4b' : '#17153b';
      ctx.fillRect(sx, wy, TILE_SIZE - 5, 7);
      ctx.fillStyle = '#090d1f';
      ctx.fillRect(sx, wy + 7, TILE_SIZE - 5, 1);
      ctx.fillStyle = '#4338ca';
      ctx.fillRect(sx + 1, wy + 1, TILE_SIZE - 8, 1);
    }
  }
  for (let bx = 2; bx < W - 2; bx += 16) {
    ctx.fillStyle = (bx >> 4) % 2 === 0 ? '#1e1b4b' : '#17153b';
    ctx.fillRect(bx, H - TILE_SIZE + 2, 15, TILE_SIZE - 4);
    ctx.fillStyle = '#4338ca';
    ctx.fillRect(bx + 1, H - TILE_SIZE + 2, 13, 1);
  }

  // Lapis & Gold Cutaway Wall Molding
  ctx.fillStyle = '#6366f1';
  ctx.fillRect(2, 2, TILE_SIZE - 4, 3);
  ctx.fillRect(W - TILE_SIZE + 2, 2, TILE_SIZE - 4, 3);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(TILE_SIZE - 2, 2 * TILE_SIZE, 2, H - 3 * TILE_SIZE);
  ctx.fillRect(W - TILE_SIZE, 2 * TILE_SIZE, 2, H - 3 * TILE_SIZE);
  ctx.fillRect(TILE_SIZE - 2, H - TILE_SIZE, (SPEAR_PILLAR_COLS - 2) * TILE_SIZE + 4, 2);

  // Four Celestial Wall Braziers (West = Cyan Time, East = Magenta Space)
  for (const ly of [82, 132]) {
    for (const [lx, flameCol, glowCol] of [
      [5, '#38bdf8', 'rgba(56, 189, 248, 0.16)'],
      [W - 12, '#e879f9', 'rgba(232, 121, 249, 0.16)'],
    ] as const) {
      drawPixelShadow(ctx, lx + 3, ly + 6, 8, 7, glowCol);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(lx + 1, ly + 2, 5, 10);
      ctx.fillStyle = '#475569';
      ctx.fillRect(lx + 2, ly + 8, 3, 3);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(lx + 1, ly + 7, 5, 1);
      ctx.fillStyle = flameCol;
      ctx.fillRect(lx + 2, ly + 3, 3, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(lx + 3, ly + 4, 1, 2);
    }
  }

  // Ambient Wall Shadows
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, (SPEAR_PILLAR_COLS - 2) * TILE_SIZE, 4);
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, 3, (SPEAR_PILLAR_ROWS - 3) * TILE_SIZE);

  // 4. Centered Gilded SPEAR PILLAR Marble Plaque flanked by Adamant Cyan & Lustrous Magenta Gems
  const signW = 94;
  const signX = Math.round(7.5 * TILE_SIZE - signW / 2);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(signX + 8, 2, 2, 4);
  ctx.fillRect(signX + signW - 10, 2, 2, 4);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(signX - 1, 5, signW + 2, 17);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(signX, 6, signW, 15);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(signX + 1, 7, 2, 2);
  ctx.fillRect(signX + signW - 3, 7, 2, 2);
  ctx.fillRect(signX + 1, 18, 2, 2);
  ctx.fillRect(signX + signW - 3, 18, 2, 2);
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(signX + 4, 8, signW - 8, 11);
  // Left Adamant Cyan Diamond Gem & Right Lustrous Magenta Pearl Gem
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(signX + 7, 11, 4, 4);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(signX + 8, 12, 2, 2);
  ctx.fillStyle = '#e879f9';
  ctx.fillRect(signX + signW - 11, 11, 4, 4);
  ctx.fillStyle = '#fae8ff';
  ctx.fillRect(signX + signW - 10, 12, 2, 2);
  drawPixelText(ctx, 'SPEAR PILLAR', 7.5 * TILE_SIZE, 11, '#fef08a', 1, 'center', '#090d1f');

  // 5. Twin Upper-Glass Starry Mt. Coronet Aurora Windows (x=18 & x=180, above label pills)
  drawCoronetSkyWindow(ctx, LEFT_CORONET_X, CORONET_WIN_Y);
  drawCoronetSkyWindow(ctx, RIGHT_CORONET_X, CORONET_WIN_Y);

  // 6. Five Sculpted 2.5D Sinnoh Stations + Twin Corinthian Spirit Pillars
  drawCelesticTablet(ctx, 1 * TILE_SIZE, 2 * TILE_SIZE);
  drawTriOrbPedestal(ctx, 6 * TILE_SIZE, 2 * TILE_SIZE);
  drawRelicTreasuryCounter(ctx, 11 * TILE_SIZE, 2 * TILE_SIZE);
  drawAstralStarlightBasin(ctx, 1 * TILE_SIZE, 7 * TILE_SIZE);
  drawSinnohChronicleDesk(ctx, 12 * TILE_SIZE, 7 * TILE_SIZE);

  drawCorinthianSpiritPillar(ctx, 1 * TILE_SIZE, 10 * TILE_SIZE, '#38bdf8');
  drawCorinthianSpiritPillar(ctx, 13 * TILE_SIZE, 10 * TILE_SIZE, '#e879f9');

  // 7. Carved Marble Doorway Jambs + Indigo & Gold Exit Mat at (7, 11)
  const ex = 7 * TILE_SIZE;
  const ey = 11 * TILE_SIZE;
  ctx.fillStyle = '#334155';
  ctx.fillRect(ex - 4, ey, 3, TILE_SIZE);
  ctx.fillRect(ex + TILE_SIZE + 1, ey, 3, TILE_SIZE);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(ex - 3, ey + 1, 1, TILE_SIZE - 2);
  ctx.fillRect(ex + TILE_SIZE + 2, ey + 1, 1, TILE_SIZE - 2);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(ex - 1, ey, TILE_SIZE + 2, TILE_SIZE);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(ex, ey + 1, TILE_SIZE, TILE_SIZE - 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(ex + 1, ey + 2, TILE_SIZE - 2, 1);
  ctx.fillStyle = '#312e81';
  ctx.fillRect(ex + 1, ey + 4, TILE_SIZE - 2, 10);
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 7, '#fef08a', 1, 'center', '#090d1f');

  return canvas;
}

function drawSinnohCreationCrest(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  // Golden Arceus Wheel-of-Life Ring + Cross Spokes + Adamant Cyan & Lustrous Magenta Diamonds
  drawPixelCircleRing(ctx, cx, cy, 13, 10, '#facc15');
  drawPixelCircleRing(ctx, cx, cy, 9, 7, '#6366f1');
  // Four cardinal golden prongs of the Thousand Arms Wheel
  ctx.fillStyle = '#fde047';
  ctx.fillRect(cx - 16, cy - 1, 4, 2);
  ctx.fillRect(cx + 12, cy - 1, 4, 2);
  ctx.fillRect(cx - 1, cy - 15, 2, 3);
  ctx.fillRect(cx - 1, cy + 12, 2, 3);
  // Central Golden Origin Core
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(cx - 4, cy - 4, 8, 8);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx - 3, cy - 3, 6, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 1, cy - 1, 2, 2);
  // Left Adamant Diamond (Dialga Cyan)
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(cx - 26, cy - 3, 6, 6);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(cx - 24, cy - 1, 2, 2);
  // Right Lustrous Pearl (Palkia Magenta)
  ctx.fillStyle = '#e879f9';
  ctx.fillRect(cx + 20, cy - 3, 6, 6);
  ctx.fillStyle = '#fae8ff';
  ctx.fillRect(cx + 22, cy - 1, 2, 2);
}

function drawCoronetSkyWindow(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = CORONET_WIN_W;
  const h = 16;
  ctx.fillStyle = '#334155';
  ctx.fillRect(x - 2, y - 1, w + 4, h + 4);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x - 1, y, w + 2, h + 2);
  // Deep Midnight Mt. Coronet Summit Sky + Snow-Capped Alpine Ridges
  ctx.fillStyle = '#090d1f';
  ctx.fillRect(x + 1, y + 2, w - 2, h - 4);
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(x + 1, y + 6, w - 2, h - 8);
  // Twin Snow-Capped Mt. Coronet Ridges
  ctx.fillStyle = '#475569';
  ctx.fillRect(x + 3, y + 8, 14, 6);
  ctx.fillRect(x + 21, y + 6, 17, 8);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x + 6, y + 7, 8, 2);
  ctx.fillRect(x + 25, y + 5, 9, 2);
  // Crescent Moon & Stars
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(x + 12, y + 3, 3, 3);
  ctx.fillStyle = '#090d1f';
  ctx.fillRect(x + 13, y + 3, 2, 2);
  // Stone Sill & Mullions
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x, y + h - 2, w, 3);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 1, y + h - 2, w - 2, 1);
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 13, y + 1, 2, h - 2);
  ctx.fillRect(x + 26, y + 1, 2, h - 2);
}

function drawCelesticTablet(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Carved 3/4 Celestic Ruin Granite Stele
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x + 2, y + 4, w - 4, h - 6);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 3, y + 5, w - 6, h - 8);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x + 4, y + 5, w - 8, 2);
  // Stepped Stone Base + Golden Inlay
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 2, y + 22, w - 4, 7);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 4, y + 22, w - 8, 1);

  // Recessed Star Tablet Slab with Glowing Sinnoh Lake/Creation Glyphs
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 6, y + 8, w - 12, 12);
  // Uxie (Gold), Mesprit (Magenta), Azelf (Cyan) triangle + Origin core
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 10, y + 11, 5, 5);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(x + 11, y + 12, 3, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 21, y + 10, 6, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 23, y + 12, 2, 2);
  ctx.fillStyle = '#e879f9';
  ctx.fillRect(x + 33, y + 11, 5, 5);
  ctx.fillStyle = '#fae8ff';
  ctx.fillRect(x + 34, y + 12, 3, 2);

  // Twin Stone Offering Dishes on Base Step
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + 8, y + 24, 6, 3);
  ctx.fillRect(x + 34, y + 24, 6, 3);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 10, y + 24, 2, 2);
  ctx.fillStyle = '#e879f9';
  ctx.fillRect(x + 36, y + 24, 2, 2);
}

function drawTriOrbPedestal(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  const cx = x + Math.floor(w / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Stepped Alabaster Spear Pillar Dais & Royal Indigo Velvet Cloth
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 3, y + 12, w - 6, h - 14);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x + 4, y + 13, w - 8, h - 16);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 5, y + 13, w - 10, 2);
  ctx.fillStyle = '#312e81';
  ctx.fillRect(cx - 10, y + 16, 20, 6);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(cx - 10, y + 22, 20, 1);

  // Twin Fluted Marble Columns + Golden Spear Architrave
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(cx - 16, y + 1, 32, 3);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(cx - 15, y + 2, 30, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx - 14, y + 4, 28, 2);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(cx - 12, y + 6, 4, 13);
  ctx.fillRect(cx + 8, y + 6, 4, 13);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(cx - 11, y + 7, 1, 11);
  ctx.fillRect(cx + 9, y + 7, 1, 11);

  // Adamant (Cyan), Origin (Gold/Slate), Lustrous (Magenta) Sacred Orbs
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(cx - 10, y + 9, 6, 6);
  ctx.fillRect(cx - 3, y + 7, 6, 7);
  ctx.fillRect(cx + 4, y + 9, 6, 6);

  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(cx - 9, y + 10, 4, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 8, y + 11, 1, 1);

  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx - 2, y + 8, 4, 5);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(cx - 1, y + 9, 2, 2);

  ctx.fillStyle = '#e879f9';
  ctx.fillRect(cx + 5, y + 10, 4, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx + 6, y + 11, 1, 1);
}

function drawRelicTreasuryCounter(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // 3/4 Lapis & Gold Celestic Treasury Cabinet
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 7);
  // Top Cream & Indigo Velvet Countertop
  ctx.fillStyle = '#312e81';
  ctx.fillRect(x + 3, y + 6, w - 6, 12);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x + 4, y + 7, w - 8, 10);
  // Front Carved Indigo Panels + Gold Lattice Trim
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(x + 3, y + 18, w - 6, 11);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + 3, y + 17, w - 6, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 6, y + 20, 10, 6);
  ctx.fillRect(x + 19, y + 20, 10, 6);
  ctx.fillRect(x + 32, y + 20, 10, 6);
  ctx.fillStyle = '#3730a3';
  ctx.fillRect(x + 7, y + 21, 8, 4);
  ctx.fillRect(x + 20, y + 21, 8, 4);
  ctx.fillRect(x + 33, y + 21, 8, 4);

  // Ultra Ball & Quick Ball on Velvet Pads
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 6, y + 9, 6, 6);
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 7, y + 10, 4, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 7, y + 11, 4, 1);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 7, y + 12, 4, 2);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 14, y + 9, 6, 6);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 15, y + 10, 4, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 16, y + 10, 2, 2);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 15, y + 12, 4, 2);

  // Golden Star Piece + Dawn Stone inside Glass Cloche Dome
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 24, y + 9, 5, 5);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x + 25, y + 10, 3, 2);

  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 34, y + 14, 8, 2);
  ctx.fillStyle = 'rgba(224, 242, 254, 0.5)';
  ctx.fillRect(x + 35, y + 7, 6, 7);
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(x + 36, y + 9, 4, 5);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(x + 37, y + 10, 2, 2);
}

function drawAstralStarlightBasin(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 1, y + h - 3, w - 2, 4);

  // Fluted Alabaster Sinnoh Star-Font Basin
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 1, y + 3, w - 2, h - 5);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + 2, y + 4, w - 4, h - 7);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 3, y + 4, w - 6, 2);
  // Gold Crest Rim
  ctx.fillStyle = '#eab308';
  ctx.fillRect(x + 2, y + 5, 3, 3);
  ctx.fillRect(x + w - 5, y + h - 9, 3, 3);

  // Deep Luminous Astral Water
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(x + 5, y + 7, w - 10, h - 13);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 6, y + 8, w - 12, h - 15);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 7, y + 9, w - 14, h - 17);

  // Carved Stone Starlight Spout + Twin Silver Ladles
  ctx.fillStyle = '#475569';
  ctx.fillRect(x + 3, y + 1, 7, 4);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x + 4, y + 1, 5, 2);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(x + 8, y + 4, 2, 5);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 6, y + h - 5, 11, 1);
}

function drawSinnohChronicleDesk(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // 3/4 Dark Indigo & Walnut Scholar Desk with Brass Pulls
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 7);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 3, y + 6, w - 6, 15);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 4, y + 6, w - 8, 2);
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(x + 3, y + 21, w - 6, 7);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 9, y + 24, 2, 1);
  ctx.fillRect(x + 21, y + 24, 2, 1);

  // Sinnoh Myths Scroll & Golden Azure Flute on Stand
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 5, y + 9, 13, 10);
  ctx.fillStyle = '#4338ca';
  ctx.fillRect(x + 7, y + 11, 8, 2);
  ctx.fillRect(x + 7, y + 15, 6, 1);
  // Golden Azure Flute + Miniature Brass Astrolabe
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 21, y + 9, 6, 3);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 22, y + 10, 2, 1);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 20, y + 15, 7, 4);
}

function drawCorinthianSpiritPillar(ctx: CanvasRenderingContext2D, x: number, y: number, glowCol: string) {
  drawPixelShadow(ctx, x + 8, y + 13, 7, 3, 'rgba(253, 224, 71, 0.14)');
  drawPixelShadow(ctx, x + 8, y + 13, 5, 2, 'rgba(15, 23, 42, 0.3)');
  // Stepped marble plinth & fluted shaft
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 2, y + 11, 12, 3);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + 4, y + 4, 8, 8);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 5, y + 4, 3, 8);
  // Golden Corinthian scroll capital + Celestial flame bowl
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 2, y + 2, 12, 2);
  ctx.fillStyle = glowCol;
  ctx.fillRect(x + 6, y - 1, 4, 3);
}

// Sculpted Gen 4 Platinum Champion Cynthia Sprite Matrix (18x20)
const CYNTHIA_PALETTE: Record<string, string> = {
  K: '#181425',
  Y: '#fde047',
  y: '#eab308',
  O: '#f59e0b',
  S: '#fcd2b0',
  s: '#e8a37c',
  E: '#1e293b',
  W: '#ffffff',
  D: '#1e293b',
  d: '#0f172a',
  F: '#cbd5e1',
  B: '#334155',
};

const CYNTHIA_MATRIX: string[] = [
  '....KKKKKKKKKK....',
  '..KKYYYYYYYYYYKK..',
  '.KYYOYYYYYYYYOYYK.',
  '.KYKYYKSSSSKYYKYK.',
  '.KYYKWSKSSKSWKYYK.',
  '.KYYKESKSSKSKEYYK.',
  '.KYyKSSSSSSSSKyYK.',
  '..KYKKsSSSSsKKYK..',
  '..KYFFDDDDDDFFYK..',
  '.KYYKDDDDDDDDKYYK.',
  '.KY.KDDdOOdDDK.YK.',
  '....KDDDDDDDDK....',
  '....KDDDDDDDDK....',
  '....KDDdDDdDDK....',
  '....KBBBBBBBBK....',
  '....KBBK..KBBK....',
  '....KDDK..KDDK....',
  '....KKK....KKK....',
];

function drawChampionCynthia(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number) {
  const bob = Math.sin(tick * 0.08) * 0.45;
  ctx.save();
  drawPixelShadow(ctx, x + 8, y + 15, 7, 3);
  drawPixelMatrix(ctx, CYNTHIA_MATRIX, CYNTHIA_PALETTE, x - 1, Math.round(y - 3 + bob), 1, false);
  ctx.restore();
}

// Bespoke 16x14 Pixel Dialga Portrait Matrix (for DS Dialogue & Creation Duo Card)
const DIALGA_PORTRAIT_PALETTE: Record<string, string> = {
  K: '#0f172a',
  B: '#1d4ed8',
  b: '#1e3a8a',
  C: '#94a3b8',
  c: '#cbd5e1',
  D: '#38bdf8',
  W: '#ffffff',
  E: '#ef4444',
};

const DIALGA_PORTRAIT_MATRIX: string[] = [
  '.....KK....KK...',
  '....KCCK..KCCK..',
  '...KCBBBBBBCcK..',
  '..KBBBBBBBBBCK..',
  '..KBBKWEEBKKCK..',
  '.KBBBBBBBBBBcK..',
  '.KbbBCCDDCCBbbK.',
  '..KKBCWDDWCBKK..',
  '....KBCDDDCBK...',
  '....KBBBBBBBK...',
  '...KBBbBBBbBBK..',
  '...KCCK..KCCK...',
  '....KK....KK....',
];

// Bespoke 16x14 Pixel Palkia Portrait Matrix (for DS Dialogue)
const PALKIA_PORTRAIT_PALETTE: Record<string, string> = {
  K: '#1e1b4b',
  P: '#f3e8ff',
  p: '#d8b4fe',
  M: '#e879f9',
  m: '#a21caf',
  W: '#ffffff',
  E: '#ef4444',
  S: '#c084fc',
};

const PALKIA_PORTRAIT_MATRIX: string[] = [
  '....KKK..KKK....',
  '...KPpPKKPpPK...',
  '..KPPPPmmPPPPK..',
  '..KPPKEPKPEKPK..',
  '...KPPPPPPPPK...',
  '..KmPKPMMPKPmK..',
  '.KMmPKPWWPKPmMK.',
  '..KKpPPPPPPpKK..',
  '...KPPPmmPPPK...',
  '....KPPSSPPK....',
  '...KPPPKKPPPK...',
  '...KmmK..KmmK...',
  '....KK....KK....',
];

/** Render Sinnoh Champion Cynthia portrait for the DS panel & Dialogue box. */
export function renderCynthiaPortrait(canvas: HTMLCanvasElement, frame = 0) {
  const size = 44;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(0, 0, size, 28);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 28, size, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(0, 28, size, 1);

  const bob = Math.abs(frame) % 2 === 1 ? 1 : 0;
  drawPixelMatrix(ctx, CYNTHIA_MATRIX, CYNTHIA_PALETTE, 4, 4 + bob, 2, false);
}

/** Render Dialga Ruler of Time portrait for the DS Dialogue & Partner Card. */
export function renderDialgaPortrait(canvas: HTMLCanvasElement, frame = 0) {
  const size = 44;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  ctx.fillStyle = '#090d1f';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#172554';
  ctx.fillRect(0, 0, size, 30);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 30, size, 2);

  const bob = Math.abs(frame) % 2 === 1 ? -1 : 0;
  drawPixelMatrix(ctx, DIALGA_PORTRAIT_MATRIX, DIALGA_PORTRAIT_PALETTE, 6, 8 + bob, 2, false);
}

/** Render Palkia Ruler of Space portrait for the DS Dialogue & Partner Card. */
export function renderPalkiaPortrait(canvas: HTMLCanvasElement, frame = 0) {
  const size = 44;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  ctx.fillStyle = '#1a0926';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#4a044e';
  ctx.fillRect(0, 0, size, 30);
  ctx.fillStyle = '#e879f9';
  ctx.fillRect(0, 30, size, 2);

  const bob = Math.abs(frame) % 2 === 1 ? -1 : 0;
  drawPixelMatrix(ctx, PALKIA_PORTRAIT_MATRIX, PALKIA_PORTRAIT_PALETTE, 6, 8 + bob, 2, false);
}

export function drawSpearPillarDynamic(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator
) {
  const creationLit = spearVisualState.creationCleared;
  const W = SPEAR_PILLAR_COLS * TILE_SIZE;

  // 1. Twinkling Stars & Aurora Shimmer in Upper Mt. Coronet Windows
  for (const wx of [LEFT_CORONET_X, RIGHT_CORONET_X]) {
    const wy = CORONET_WIN_Y;
    const fx = Math.round(Math.sin(tick * 0.08 + wx) * 5);
    if (Math.floor(tick / 16) % 2 === 0) {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(wx + 6, wy + 4, 2, 2);
      ctx.fillRect(wx + 29, wy + 5, 2, 2);
    } else {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(wx + 18 + fx, wy + 3, 2, 2);
      ctx.fillStyle = '#e879f9';
      ctx.fillRect(wx + 24, wy + 7, 2, 2);
    }
    // Re-stamp crisp window mullions
    ctx.fillStyle = '#334155';
    ctx.fillRect(wx + 13, wy + 1, 2, 13);
    ctx.fillRect(wx + 26, wy + 1, 2, 13);
  }

  // 2. Pulsing Tri-Orb Pedestal Glow & Active Distortion Rift Sparks (6..8, 2..3)
  const orbPulse = Math.floor(tick / 14) % 2 === 0;
  if (creationLit || orbPulse) {
    ctx.fillStyle = orbPulse ? '#fef08a' : '#38bdf8';
    ctx.fillRect(7 * TILE_SIZE + 7, 2 * TILE_SIZE + 9, 2, 2);
  }
  if (creationLit || spearVisualState.riftActive) {
    const orbit = Math.floor((tick * 0.16) % 8);
    ctx.fillStyle = spearVisualState.riftActive ? '#c084fc' : '#38bdf8';
    ctx.fillRect(6 * TILE_SIZE + 7 + orbit, 3 * TILE_SIZE + 8, 2, 2);
    ctx.fillStyle = '#e879f9';
    ctx.fillRect(8 * TILE_SIZE + 6 - orbit, 3 * TILE_SIZE + 8, 2, 2);
  }
  if (spearVisualState.cosmicBuffActive && Math.floor(tick / 18) % 2 === 0) {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(7 * TILE_SIZE + 7, 6 * TILE_SIZE + 4, 2, 2);
  }

  // 3. Astral Basin Stardust Shimmer, Wall Brazier Flicker & Corinthian Spirit Pillars
  const shimmer = Math.floor((tick * 0.12) % 6);
  const spoutFroth = Math.floor(tick / 10) % 2;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.fillRect(1 * TILE_SIZE + 7 + shimmer, 7 * TILE_SIZE + 10, 5, 1);
  ctx.fillStyle = spoutFroth === 0 ? '#ffffff' : '#7dd3fc';
  ctx.fillRect(1 * TILE_SIZE + 8, 7 * TILE_SIZE + 8, 2, 2);

  if (Math.floor(tick / 12) % 2 === 0) {
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(1 * TILE_SIZE + 7, 10 * TILE_SIZE - 1, 2, 2);
    ctx.fillStyle = '#f5d0fe';
    ctx.fillRect(13 * TILE_SIZE + 7, 10 * TILE_SIZE - 1, 2, 2);
  }
  for (const ly of [82, 132]) {
    const flk = Math.floor(tick / 13) % 2 === 0;
    ctx.fillStyle = flk ? '#7dd3fc' : '#ffffff';
    ctx.fillRect(8, ly + 4, 1, 2);
    ctx.fillStyle = flk ? '#f5d0fe' : '#ffffff';
    ctx.fillRect(W - 9, ly + 4, 1, 2);
  }

  // 4. Champion Cynthia at (5, 3)
  drawChampionCynthia(ctx, 5 * TILE_SIZE, 3 * TILE_SIZE, tick);

  // 5. Animated PMD Dialga at (9, 3) with Stepped Cyan Glow Shadow
  const diaCx = 9 * TILE_SIZE + 8;
  const diaCy = 3 * TILE_SIZE + 11;
  ctx.save();
  drawPixelShadow(ctx, diaCx, diaCy + 3, 9, 3, 'rgba(56, 189, 248, 0.28)');
  const drewDia = pmdAnimator?.draw(ctx, 'dialga', 'idle', 'down', diaCx, diaCy, tick, 0.72);
  if (!drewDia) {
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(diaCx - 5, diaCy - 8, 10, 9);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(diaCx - 2, diaCy - 6, 4, 4);
  }
  ctx.restore();

  // 6. Animated PMD Palkia at (9, 7) with Stepped Magenta Glow Shadow
  const palCx = 9 * TILE_SIZE + 8;
  const palCy = 7 * TILE_SIZE + 11;
  ctx.save();
  drawPixelShadow(ctx, palCx, palCy + 4, 9, 3, 'rgba(232, 121, 249, 0.26)');
  const drewPal = pmdAnimator?.draw(ctx, 'palkia', 'idle', 'down', palCx, palCy, tick, 0.72);
  if (!drewPal) {
    ctx.fillStyle = '#a21caf';
    ctx.fillRect(palCx - 5, palCy - 8, 10, 9);
    ctx.fillStyle = '#f3e8ff';
    ctx.fillRect(palCx - 2, palCy - 6, 4, 4);
  }
  if ((Date.now() < duoHappyUntil || spearVisualState.duoOffered) && Math.floor(tick / 12) % 2 === 0) {
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(diaCx + 6, 3 * TILE_SIZE - 4, 2, 2);
  }
  ctx.restore();

  // 7. Highlight Bracket Synced with Active Tab / Clicked Station
  if (highlightedSpearPropId) {
    const hi = SPEAR_PILLAR_PROPS.find((p) => p.id === highlightedSpearPropId);
    if (hi) {
      const pulse = 0.68 + 0.32 * Math.sin(tick * 0.14);
      const isNpc =
        hi.id === 'champion-cynthia' ||
        hi.id === 'celestial-dialga' ||
        hi.id === 'celestial-palkia';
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
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(cxArrow - 3, ayArrow - 1, 7, 2);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cxArrow - 2, ayArrow, 5, 2);
      ctx.fillRect(cxArrow - 1, ayArrow + 2, 3, 2);
      ctx.fillRect(cxArrow, ayArrow + 4, 1, 1);
      ctx.restore();
    }
  }

  // 8. Burst Celestial Particles
  if (spearParticles.length > 0) {
    ctx.save();
    for (let i = spearParticles.length - 1; i >= 0; i--) {
      const pt = spearParticles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.03;
      pt.life--;
      if (pt.life <= 0) {
        spearParticles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.min(1, pt.life / 12);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.restore();
  }

  // 9. Floating Pulse Text
  if (activeSpearFx) {
    const elapsed = performance.now() - activeSpearFx.startTick;
    if (elapsed < 2400) {
      const progress = elapsed / 2400;
      const floatY = activeSpearFx.y - progress * 18;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - progress * 0.85);
      drawPixelText(ctx, activeSpearFx.text, activeSpearFx.x, floatY, activeSpearFx.color, 1, 'center', '#090d1f');
      ctx.restore();
    } else {
      activeSpearFx = null;
    }
  }
}
