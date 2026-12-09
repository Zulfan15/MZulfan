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
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=1: Fluted Pilasters & Golden Creation Braziers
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
};

export function setHighlightedSpearPillarStation(propId: string | null) {
  highlightedSpearPropId = propId;
}

export function syncSpearPillarVisualState(patch: {
  creationCleared?: boolean;
  duoOffered?: boolean;
}) {
  if (typeof patch.creationCleared === 'boolean') spearVisualState.creationCleared = patch.creationCleared;
  if (typeof patch.duoOffered === 'boolean') spearVisualState.duoOffered = patch.duoOffered;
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

export function createSpearPillarBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = SPEAR_PILLAR_COLS * TILE_SIZE;
  canvas.height = SPEAR_PILLAR_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;

  // 1. Alabaster Marble Temple Flagstones with Subtle Gold Corner Inlays
  for (let y = 0; y < SPEAR_PILLAR_ROWS; y++) {
    for (let x = 0; x < SPEAR_PILLAR_COLS; x++) {
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const isAlt = (x + y) % 2 === 0;
      ctx.fillStyle = isAlt ? '#dce4f0' : '#cfd9e8';
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(px, py + 7, TILE_SIZE, 1);
      ctx.fillRect(px, py + 15, TILE_SIZE, 1);
      ctx.fillRect(px + (isAlt ? 7 : 10), py, 1, 7);
      ctx.fillRect(px + (isAlt ? 11 : 5), py + 8, 1, 7);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      if ((x + y * 2) % 3 === 0) ctx.fillRect(px + 2, py + 2, 5, 1);
      if ((x * 3 + y) % 4 === 0) ctx.fillRect(px + 8, py + 10, 4, 1);
    }
  }

  // 2. Central Celestial Indigo & Gold Creation Mandala Carpet (x: 4..10, y: 4..8)
  const matX = 4 * TILE_SIZE + 2;
  const matY = 4 * TILE_SIZE + 6;
  const matW = 7 * TILE_SIZE - 4;
  const matH = 4 * TILE_SIZE + 4;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(matX - 1, matY - 1, matW + 2, matH + 2);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(matX, matY, matW, matH);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(matX + 2, matY + 2, matW - 4, matH - 4);
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(matX + 4, matY + 4, matW - 8, matH - 8);
  ctx.fillStyle = '#312e81';
  ctx.fillRect(matX + 8, matY + 8, matW - 16, matH - 16);

  // Tri-Orb Creation Mandala at Center (Cyan Time, Gold Origin, Magenta Space)
  const cx = Math.round(7.5 * TILE_SIZE);
  const cy = Math.round(6.3 * TILE_SIZE);
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 18, 13, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(cx - 12, cy - 2, 4, 4);
  ctx.fillStyle = '#e879f9';
  ctx.fillRect(cx + 8, cy - 2, 4, 4);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx - 3, cy - 3, 6, 6);

  // Royal Indigo & Gold Runner to Exit Mat (x: 7, y: 8..10)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(7 * TILE_SIZE + 1, 8 * TILE_SIZE + 8, TILE_SIZE - 2, 2.5 * TILE_SIZE);
  ctx.fillStyle = '#3730a3';
  ctx.fillRect(7 * TILE_SIZE + 3, 8 * TILE_SIZE + 8, TILE_SIZE - 6, 2.5 * TILE_SIZE);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(7 * TILE_SIZE + 2, 8 * TILE_SIZE + 8, 1, 2.5 * TILE_SIZE);
  ctx.fillRect(7 * TILE_SIZE + TILE_SIZE - 3, 8 * TILE_SIZE + 8, 1, 2.5 * TILE_SIZE);

  // 3. Pale Limestone & Indigo Temple North Wall (Y=0..1)
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, SPEAR_PILLAR_COLS * TILE_SIZE, 2 * TILE_SIZE);
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(0, 0, SPEAR_PILLAR_COLS * TILE_SIZE, 5);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(0, 13, SPEAR_PILLAR_COLS * TILE_SIZE, 2);
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 2 * TILE_SIZE - 5, SPEAR_PILLAR_COLS * TILE_SIZE, 5);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 2 * TILE_SIZE - 5, SPEAR_PILLAR_COLS * TILE_SIZE, 1);

  for (const pilX of [TILE_SIZE - 2, 4 * TILE_SIZE + 2, 10 * TILE_SIZE + 4, (SPEAR_PILLAR_COLS - 1) * TILE_SIZE - 2]) {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(pilX, 5, 4, 2 * TILE_SIZE - 10);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(pilX + 3, 5, 1, 2 * TILE_SIZE - 10);
  }

  // Side & South Celestial Indigo Walls
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(0, 0, TILE_SIZE, SPEAR_PILLAR_ROWS * TILE_SIZE);
  ctx.fillRect((SPEAR_PILLAR_COLS - 1) * TILE_SIZE, 0, TILE_SIZE, SPEAR_PILLAR_ROWS * TILE_SIZE);
  ctx.fillRect(0, (SPEAR_PILLAR_ROWS - 1) * TILE_SIZE, SPEAR_PILLAR_COLS * TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = '#6366f1';
  ctx.fillRect(TILE_SIZE - 2, 2 * TILE_SIZE, 2, (SPEAR_PILLAR_ROWS - 3) * TILE_SIZE);
  ctx.fillRect((SPEAR_PILLAR_COLS - 1) * TILE_SIZE, 2 * TILE_SIZE, 2, (SPEAR_PILLAR_ROWS - 3) * TILE_SIZE);

  // Ambient Shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, (SPEAR_PILLAR_COLS - 2) * TILE_SIZE, 4);
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, 3, (SPEAR_PILLAR_ROWS - 3) * TILE_SIZE);

  // 4. Wide Centered Marble & Gold Plaque: SPEAR PILLAR (6 * TILE_SIZE = 96px!)
  const signW = 6 * TILE_SIZE;
  const signX = Math.round(7.5 * TILE_SIZE - signW / 2);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(signX - 1, 7, signW + 2, 16);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(signX, 8, signW, 14);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(signX + 1, 9, 2, 2);
  ctx.fillRect(signX + signW - 3, 9, 2, 2);
  ctx.fillRect(signX + 1, 19, 2, 2);
  ctx.fillRect(signX + signW - 3, 19, 2, 2);
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(signX + 4, 10, signW - 8, 10);
  drawPixelText(ctx, 'SPEAR PILLAR', 7.5 * TILE_SIZE, 12, '#fef08a', 1, 'center', '#090d1f');

  // Twin Diamond/Pearl Sconces flanking plaque
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(signX - 6, 11, 4, 6);
  ctx.fillStyle = '#e879f9';
  ctx.fillRect(signX + signW + 2, 11, 4, 6);

  // 5. Two Arched Starry Mt. Coronet Cosmic Windows
  drawCoronetSkyWindow(ctx, 1 * TILE_SIZE + 8, 5);
  drawCoronetSkyWindow(ctx, 11 * TILE_SIZE + 8, 5);

  // 6. Stations
  drawCelesticTablet(ctx, 1 * TILE_SIZE, 2 * TILE_SIZE);
  drawTriOrbPedestal(ctx, 6 * TILE_SIZE, 2 * TILE_SIZE);
  drawRelicTreasuryCounter(ctx, 11 * TILE_SIZE, 2 * TILE_SIZE);
  drawAstralStarlightBasin(ctx, 1 * TILE_SIZE, 7 * TILE_SIZE);
  drawSinnohChronicleDesk(ctx, 12 * TILE_SIZE, 7 * TILE_SIZE);

  // Fluted Sinnoh Pillars with Celestial Flames at (1, 10) & (13, 10)
  drawCorinthianSpiritPillar(ctx, 1 * TILE_SIZE, 10 * TILE_SIZE, '#38bdf8');
  drawCorinthianSpiritPillar(ctx, 13 * TILE_SIZE, 10 * TILE_SIZE, '#e879f9');

  // South Indigo & Gold Exit Mat at (7, 11)
  const ex = 7 * TILE_SIZE;
  const ey = 11 * TILE_SIZE;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(ex - 2, ey, TILE_SIZE + 4, TILE_SIZE);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(ex, ey + 1, TILE_SIZE, TILE_SIZE - 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(ex + 1, ey + 2, TILE_SIZE - 2, 2);
  ctx.fillStyle = '#312e81';
  ctx.fillRect(ex + 1, ey + 5, TILE_SIZE - 2, 9);
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 7, '#fef08a', 1, 'center', '#090d1f');

  return canvas;
}

function drawCoronetSkyWindow(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 36;
  const h = 21;
  ctx.fillStyle = '#475569';
  ctx.fillRect(x - 2, y - 1, w + 4, h + 3);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x - 1, y, w + 2, h + 1);
  // Starry Night Summit Horizon
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 1, y + 2, w - 2, h - 2);
  ctx.fillStyle = '#312e81';
  ctx.fillRect(x + 1, y + 10, w - 2, h - 10);
  // Snow-Capped Mt. Coronet Ridge Silhouette
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 3, y + 14, 12, 6);
  ctx.fillRect(x + 18, y + 12, 14, 8);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x + 6, y + 14, 6, 2);
  ctx.fillRect(x + 21, y + 12, 7, 2);
  // Window Panes
  ctx.fillStyle = '#475569';
  ctx.fillRect(x + w / 2 - 1, y + 1, 2, h - 1);
  ctx.fillRect(x + 1, y + 11, w - 2, 2);
}

function drawCelesticTablet(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.26)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 2, y + 4, w - 4, h - 6);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x + 3, y + 5, w - 6, h - 8);
  // Ancient Carved Celestial Runes (Cyan, Gold, Magenta)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 6, y + 8, w - 12, h - 14);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 10, y + 11, 5, 5);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 21, y + 10, 6, 6);
  ctx.fillStyle = '#e879f9';
  ctx.fillRect(x + 33, y + 11, 5, 5);
}

function drawTriOrbPedestal(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Alabaster Temple Altar Base
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 4, y + 11, w - 8, h - 13);
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(x + 5, y + 12, w - 10, h - 15);
  ctx.fillStyle = '#3730a3';
  ctx.fillRect(x + 8, y + 14, w - 16, 4);

  // Flanking Marble Pillars + Overhead Arch
  const cx = x + Math.floor(w / 2);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(cx - 12, y + 4, 4, 12);
  ctx.fillRect(cx + 8, y + 4, 4, 12);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx - 13, y + 3, 26, 2);

  // Adamant (Cyan), Origin (Gold), Lustrous (Magenta) Orbs
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(cx - 9, y + 10, 4, 4);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx - 2, y + 8, 5, 5);
  ctx.fillStyle = '#e879f9';
  ctx.fillRect(cx + 6, y + 10, 4, 4);
}

function drawRelicTreasuryCounter(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(x + 2, y + 6, w - 4, h - 8);
  ctx.fillStyle = '#4338ca';
  ctx.fillRect(x + 3, y + 7, w - 6, h - 10);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x + 4, y + 8, w - 8, 7);

  // Ultra Ball, Quick Ball, Star Piece & Dawn Stone
  ctx.fillStyle = '#18181b';
  ctx.fillRect(x + 7, y + 9, 5, 5);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 8, y + 10, 3, 2);

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 15, y + 9, 5, 5);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 16, y + 10, 3, 2);

  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 25, y + 9, 5, 5);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 34, y + 9, 5, 5);
}

function drawAstralStarlightBasin(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + 1, y + h - 3, w - 2, 4);

  ctx.fillStyle = '#475569';
  ctx.fillRect(x + 1, y + 3, w - 2, h - 5);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x + 2, y + 4, w - 4, h - 7);

  ctx.fillStyle = '#312e81';
  ctx.fillRect(x + 5, y + 7, w - 10, h - 13);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 6, y + 8, w - 12, h - 15);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(x + 8, y + 10, 7, 3);
}

function drawSinnohChronicleDesk(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  ctx.fillStyle = '#312e81';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 7);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 3, y + 6, w - 6, h - 9);

  // Sinnoh Myths Folio & Golden Flute Emblem
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 5, y + 9, 13, 10);
  ctx.fillStyle = '#4338ca';
  ctx.fillRect(x + 7, y + 11, 8, 2);
  ctx.fillRect(x + 7, y + 15, 6, 1);

  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 21, y + 9, 5, 7);
}

function drawCorinthianSpiritPillar(ctx: CanvasRenderingContext2D, x: number, y: number, glowCol: string) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + 3, y + 11, 10, 4);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x + 4, y + 3, 8, 10);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 3, y + 2, 10, 2);
  ctx.fillStyle = glowCol;
  ctx.fillRect(x + 6, y, 4, 3);
}

// Bespoke Gen 4 Champion Cynthia Sprite Matrix (Blonde Flowing Hair, Black Fur-Trim Coat)
const CYNTHIA_PALETTE: Record<string, string> = {
  K: '#181425',
  Y: '#fde047',
  y: '#eab308',
  S: '#ffd6bd',
  D: '#1e293b',
  d: '#0f172a',
  F: '#cbd5e1',
  B: '#334155',
};

const CYNTHIA_MATRIX: string[] = [
  '....KKKKKKKKK....',
  '..KKYYYYYYYYYKK..',
  '.KYYYYyYYYYYyYYK.',
  '.KYKYYKSSSSSKYYK.',
  '.KYYKSSKSSKSKYYK.',
  '.KYyKSSSSSSSKyYK.',
  '.KYYKKDDDDDKKYYK.',
  '.KYKFFDDDDDFFKYK.',
  '..KKDDDDDDDDDKK..',
  '...KDDDDDDDDDK...',
  '...KDDdDDDdDDK...',
  '...KDDDDDDDDDK...',
  '....KBBBBBBBK....',
  '....KBBK.KBBK....',
  '....KDDK.KDDK....',
  '....KKK...KKK....',
];

function drawChampionCynthia(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number) {
  const bob = Math.sin(tick * 0.08) * 0.5;
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(x + 8, y + 14, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  drawPixelMatrix(ctx, CYNTHIA_MATRIX, CYNTHIA_PALETTE, x - 1, Math.round(y - 3 + bob), 1, false);
  ctx.restore();
}

export function drawSpearPillarDynamic(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator
) {
  const creationLit = spearVisualState.creationCleared;

  // 1. Twinkling Stars & Aurora Shimmer in Mt. Coronet Windows
  for (const wx of [1 * TILE_SIZE + 8, 11 * TILE_SIZE + 8]) {
    const wy = 5;
    if (Math.floor(tick / 16) % 2 === 0) {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(wx + 6, wy + 5, 2, 2);
      ctx.fillRect(wx + 26, wy + 8, 2, 2);
    } else {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(wx + 12, wy + 7, 2, 2);
      ctx.fillRect(wx + 21, wy + 4, 2, 2);
    }
  }

  // 2. Pulsing Tri-Orb Pedestal Glow (6..8, 2..3)
  const orbPulse = Math.floor(tick / 14) % 2 === 0;
  if (creationLit || orbPulse) {
    ctx.fillStyle = orbPulse ? '#fef08a' : '#38bdf8';
    ctx.fillRect(7 * TILE_SIZE + 7, 2 * TILE_SIZE + 9, 2, 2);
    if (creationLit) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(6 * TILE_SIZE + 8, 3 * TILE_SIZE + 9, 2, 2);
      ctx.fillStyle = '#e879f9';
      ctx.fillRect(8 * TILE_SIZE + 6, 3 * TILE_SIZE + 9, 2, 2);
    }
  }

  // 3. Astral Basin Stardust Shimmer (1..2, 7..8) & Spirit Pillars
  const shimmer = Math.floor((tick * 0.12) % 7);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fillRect(1 * TILE_SIZE + 7 + shimmer, 7 * TILE_SIZE + 10, 4, 1);

  if (Math.floor(tick / 12) % 2 === 0) {
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(1 * TILE_SIZE + 7, 10 * TILE_SIZE, 2, 2);
    ctx.fillStyle = '#f5d0fe';
    ctx.fillRect(13 * TILE_SIZE + 7, 10 * TILE_SIZE, 2, 2);
  }

  // 4. Champion Cynthia at (5, 3)
  drawChampionCynthia(ctx, 5 * TILE_SIZE, 3 * TILE_SIZE, tick);

  // 5. Animated PMD Dialga at (9, 3)
  const diaCx = 9 * TILE_SIZE + 8;
  const diaCy = 3 * TILE_SIZE + 11;
  ctx.save();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.beginPath();
  ctx.ellipse(diaCx, diaCy + 3, 9, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  const drewDia = pmdAnimator?.draw(ctx, 'dialga', 'idle', 'down', diaCx, diaCy, tick, 0.72);
  if (!drewDia) {
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.arc(diaCx, diaCy - 4, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 6. Animated PMD Palkia at (9, 7)
  const palCx = 9 * TILE_SIZE + 8;
  const palCy = 7 * TILE_SIZE + 11;
  ctx.save();
  ctx.fillStyle = 'rgba(232, 121, 249, 0.24)';
  ctx.beginPath();
  ctx.ellipse(palCx, palCy + 4, 9, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();
  const drewPal = pmdAnimator?.draw(ctx, 'palkia', 'idle', 'down', palCx, palCy, tick, 0.72);
  if (!drewPal) {
    ctx.fillStyle = '#a21caf';
    ctx.beginPath();
    ctx.arc(palCx, palCy - 4, 5.5, 0, Math.PI * 2);
    ctx.fill();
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
      const pulse = 0.65 + 0.35 * Math.sin(tick * 0.14);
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
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(cxArrow - 3, ayArrow - 1, 7, 1.5);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cxArrow - 2, ayArrow, 5, 1.5);
      ctx.fillRect(cxArrow - 1, ayArrow + 1.5, 3, 1.5);
      ctx.fillRect(cxArrow, ayArrow + 3, 1, 1);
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
