import { TILE_SIZE, drawPixelMatrix } from './sprites';
import { drawPixelText } from './devScene';
import type { Dir } from './types';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';

export const SURF_SHACK_COLS = 15;
export const SURF_SHACK_ROWS = 12;
export const SURF_SHACK_FRAME_BG = '#082032';

export const SURF_SHACK_SPAWN: { x: number; y: number; dir: Dir } = {
  x: 7,
  y: 10,
  dir: 'up',
};

export interface SurfShackProp {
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
export const SURF_SHACK_COLLISION: number[] = [
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=0: North Bamboo Wall & Ocean Windows
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=1: SURF SHACK Plaque & Surfboard Frieze
  1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1, // Y=2: Volley Rack(1..3,2..3) | Mantine Deck(6..8,2..3) | Shell Counter(11..13,2..3)
  1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, // Y=3: Volley Rack | Kai(5,3) | Mantine Deck | Samurott(9,3) | Shell Counter
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=4: Sunlit Driftwood Promenade
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=5: Alolan Hibiscus Pandanus Mat
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=6: Alolan Hibiscus Pandanus Mat
  1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, // Y=7: Fresh Rinse(1..2,7..8) | PMD Gyarados(9,7) | Coast Chronicle(12..13,7..8)
  1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, // Y=8: Fresh Rinse | Open Driftwood Floor | Coast Chronicle
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=9: South Driftwood Promenade
  1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, // Y=10: Potted Tropical Hibiscus(1,10 & 13,10) + Spawn(7,10)
  1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, // Y=11: South Bamboo Wall + Exit Mat(7,11)
];

export const SURF_SHACK_PROPS: SurfShackProp[] = [
  {
    id: 'surf-captain-kai',
    x: 5,
    y: 3,
    w: 1,
    h: 1,
    label: 'Surf Kahuna Kai · Alola Surf Instructor',
    target: { type: 'event', name: 'surf-captain-kai' },
  },
  {
    id: 'shack-samurott',
    x: 9,
    y: 3,
    w: 1,
    h: 1,
    label: 'Samurott · Tide Partner',
    target: { type: 'event', name: 'shack-samurott' },
  },
  {
    id: 'mantine-wave-board',
    x: 6,
    y: 2,
    w: 3,
    h: 2,
    label: 'Mantine Surf Wave Deck & Records',
    target: { type: 'event', name: 'mantine-wave-board' },
  },
  {
    id: 'volley-gear-rack',
    x: 1,
    y: 2,
    w: 3,
    h: 2,
    label: 'Beach Volleyball Net & Ball Stand',
    target: { type: 'event', name: 'volley-gear-rack' },
  },
  {
    id: 'shell-bell-counter',
    x: 11,
    y: 2,
    w: 3,
    h: 2,
    label: 'Alola Surf Shop & Shell Bell Workbench',
    target: { type: 'event', name: 'shell-bell-counter' },
  },
  {
    id: 'refresh-shower',
    x: 1,
    y: 7,
    w: 2,
    h: 2,
    label: 'Fresh-Water Rinse Basin & Towel Stand',
    target: { type: 'event', name: 'refresh-shower' },
  },
  {
    id: 'guardian-gyarados',
    x: 9,
    y: 7,
    w: 1,
    h: 1,
    label: 'Gyarados · Big Wave Guardian',
    target: { type: 'event', name: 'guardian-gyarados' },
  },
  {
    id: 'coast-chronicle',
    x: 12,
    y: 7,
    w: 2,
    h: 2,
    label: 'Coral Coast Tide & Record Desk',
    target: { type: 'event', name: 'coast-chronicle' },
  },
  {
    id: 'exit',
    x: 7,
    y: 11,
    w: 1,
    h: 1,
    label: 'Step Outside to North Pearl Cove',
    target: { type: 'place', id: 'town' },
  },
];

export type SurfShackEffectKind = 'surf' | 'volley' | 'gear' | 'heart' | 'rinse' | 'battle';

interface SurfFloatingFx {
  text: string;
  color: string;
  x: number;
  y: number;
  startTick: number;
}

interface SurfParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
}

let activeSurfFx: SurfFloatingFx | null = null;
let highlightedSurfPropId: string | null = null;
let surfParticles: SurfParticle[] = [];
let samurottHappyUntil = 0;

let surfVisualState = {
  mantineRunsTotal: 0,
  volleyWinsTotal: 0,
  surfTrialWins: 0,
  samurottFedToday: false,
};

export function setHighlightedSurfShackStation(propId: string | null) {
  highlightedSurfPropId = propId;
}

export function syncSurfShackVisualState(patch: {
  mantineRunsTotal?: number;
  volleyWinsTotal?: number;
  surfTrialWins?: number;
  samurottFedToday?: boolean;
}) {
  if (typeof patch.mantineRunsTotal === 'number') surfVisualState.mantineRunsTotal = patch.mantineRunsTotal;
  if (typeof patch.volleyWinsTotal === 'number') surfVisualState.volleyWinsTotal = patch.volleyWinsTotal;
  if (typeof patch.surfTrialWins === 'number') surfVisualState.surfTrialWins = patch.surfTrialWins;
  if (typeof patch.samurottFedToday === 'boolean') surfVisualState.samurottFedToday = patch.samurottFedToday;
}

export function triggerSurfShackPulse(
  text = 'BIG WAVE!',
  color = '#38bdf8',
  kind: SurfShackEffectKind = 'surf',
  propId?: string
) {
  const defaultPropByKind: Record<SurfShackEffectKind, string> = {
    surf: 'mantine-wave-board',
    volley: 'volley-gear-rack',
    gear: 'shell-bell-counter',
    heart: 'shack-samurott',
    rinse: 'refresh-shower',
    battle: 'surf-captain-kai',
  };
  if (kind === 'heart') {
    samurottHappyUntil = Date.now() + 2400;
  }
  const resolvedId = propId || defaultPropByKind[kind];
  const prop = SURF_SHACK_PROPS.find((p) => p.id === resolvedId);
  const totalW = SURF_SHACK_COLS * TILE_SIZE;
  const rawX = prop ? (prop.x + prop.w / 2) * TILE_SIZE : 7.5 * TILE_SIZE;
  const clampedX = Math.max(54, Math.min(totalW - 54, rawX));
  const startY = prop ? Math.max(24, prop.y * TILE_SIZE - 4) : 3.2 * TILE_SIZE;

  activeSurfFx = {
    text,
    color,
    x: clampedX,
    y: startY,
    startTick: performance.now(),
  };

  const palette =
    kind === 'volley'
      ? ['#fde047', '#fb7185', '#ffffff', '#38bdf8']
      : kind === 'gear'
        ? ['#7dd3fc', '#fde047', '#f8fafc', '#2dd4bf']
        : ['#38bdf8', '#7dd3fc', '#bae6fd', '#ffffff'];

  const originX = prop ? (prop.x + prop.w / 2) * TILE_SIZE : 7.5 * TILE_SIZE;
  const originY = prop ? (prop.y + prop.h / 2) * TILE_SIZE : 4 * TILE_SIZE;
  for (let i = 0; i < 16; i++) {
    const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.35;
    const speed = 0.45 + Math.random() * 0.85;
    surfParticles.push({
      x: originX + (Math.random() - 0.5) * 8,
      y: originY + (Math.random() - 0.5) * 6,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.55,
      color: palette[i % palette.length],
      size: Math.random() < 0.35 ? 2 : 1.5,
      life: 26 + Math.floor(Math.random() * 18),
    });
  }
  if (surfParticles.length > 64) {
    surfParticles = surfParticles.slice(-64);
  }
}

function drawPixelShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color = 'rgba(8, 32, 50, 0.32)'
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

function drawPixelRing(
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

const LEFT_WIN_X = 18;
const RIGHT_WIN_X = 180;
const WIN_W = 42;
const WIN_Y = 3;

export function createSurfShackBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = SURF_SHACK_COLS * TILE_SIZE;
  canvas.height = SURF_SHACK_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const W = canvas.width;
  const H = canvas.height;
  ctx.imageSmoothingEnabled = false;

  // 1. Sun-Bleached Coastal Driftwood Plank Floor (8px staggered warm timber planks)
  const plankTones = ['#c49a6c', '#b88c5c', '#cfa577', '#ad8153'];
  for (let y = 2; y < SURF_SHACK_ROWS - 1; y++) {
    for (let x = 1; x < SURF_SHACK_COLS - 1; x++) {
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const topIdx = (x * 3 + y * 5) % plankTones.length;
      const botIdx = (x * 7 + y * 2 + 1) % plankTones.length;

      ctx.fillStyle = plankTones[topIdx];
      ctx.fillRect(px, py, TILE_SIZE, 8);
      ctx.fillStyle = plankTones[botIdx];
      ctx.fillRect(px, py + 8, TILE_SIZE, 8);

      // Soft plank highlight & plank seam grooves
      ctx.fillStyle = 'rgba(255, 248, 225, 0.25)';
      ctx.fillRect(px + 1, py + 1, TILE_SIZE - 2, 1);
      ctx.fillRect(px + 1, py + 9, TILE_SIZE - 2, 1);
      ctx.fillStyle = '#6f4e2a';
      ctx.fillRect(px, py + 7, TILE_SIZE, 1);
      ctx.fillRect(px, py + 15, TILE_SIZE, 1);
      const pegX1 = (x + y) % 2 === 0 ? 5 : 11;
      const pegX2 = (x + y) % 2 === 0 ? 12 : 4;
      ctx.fillRect(px + pegX1, py, 1, 7);
      ctx.fillRect(px + pegX2, py + 8, 1, 7);

      // Subtle golden beach sand specks near south exit & corners
      if (y >= 9 && (x * 5 + y * 13) % 4 === 0) {
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(px + 4, py + 4, 2, 1);
        ctx.fillRect(px + 10, py + 11, 2, 1);
      }
    }
  }

  // Soft sunlit window light shafts onto top planks + rinse pool reflection
  ctx.fillStyle = 'rgba(224, 247, 255, 0.14)';
  for (const wx of [LEFT_WIN_X, RIGHT_WIN_X]) {
    for (let row = 0; row < 20; row++) {
      ctx.fillRect(wx + Math.floor(row / 4) + 3, 2 * TILE_SIZE + row, WIN_W - 8, 1);
    }
  }
  drawPixelShadow(ctx, 2.0 * TILE_SIZE, 8.0 * TILE_SIZE, 18, 10, 'rgba(56, 189, 248, 0.15)');

  // 2. Grand Alolan Hibiscus & Mantine Wave Pandanus Mat (x: 4..10, y: 4..8)
  const matX = 4 * TILE_SIZE + 2;
  const matY = 4 * TILE_SIZE + 7;
  const matW = 7 * TILE_SIZE - 4;
  const matH = 4 * TILE_SIZE + 2;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.fillRect(matX + 2, matY + 2, matW, matH);
  // Natural woven straw tassels
  ctx.fillStyle = '#fef3c7';
  for (let ty = matY + 3; ty < matY + matH - 2; ty += 3) {
    ctx.fillRect(matX - 2, ty, 2, 1);
    ctx.fillRect(matX + matW, ty, 2, 1);
  }
  // Obsidian + Teal-Coral Border -> Ocean Cerulean Woven Mat
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(matX, matY, matW, matH);
  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(matX + 1, matY + 1, matW - 2, matH - 2);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(matX + 3, matY + 3, matW - 6, matH - 6);
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(matX + 4, matY + 4, matW - 8, matH - 8);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(matX + 6, matY + 6, matW - 12, matH - 12);
  ctx.fillStyle = '#0ea5e9';
  for (let ty = matY + 8; ty < matY + matH - 7; ty += 4) {
    ctx.fillRect(matX + 8, ty, matW - 16, 1);
  }
  // Coral & Gold corner hibiscus accents
  for (const [kx, ky, dx, dy] of [
    [matX + 8, matY + 8, 1, 1],
    [matX + matW - 9, matY + 8, -1, 1],
    [matX + 8, matY + matH - 9, 1, -1],
    [matX + matW - 9, matY + matH - 9, -1, -1],
  ]) {
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(dx > 0 ? kx : kx - 4, ky, 5, 1);
    ctx.fillRect(kx, dy > 0 ? ky : ky - 4, 1, 5);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(kx + dx * 2, ky + dy * 2, 2, 2);
  }

  // Stepped-Pixel Mantine Wave Crest at Mat Center
  const matCx = Math.round(7.5 * TILE_SIZE);
  const matCy = Math.round(6.35 * TILE_SIZE);
  drawPixelRing(ctx, matCx, matCy, 13, 10, '#e0f2fe');
  drawPixelRing(ctx, matCx, matCy, 9, 7, '#fde047');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(matCx - 16, matCy - 1, 4, 2);
  ctx.fillRect(matCx + 12, matCy - 1, 4, 2);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(matCx - 4, matCy - 3, 8, 6);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(matCx - 2, matCy - 1, 4, 3);

  // Raised Wave Dais for PMD Gyarados at (9, 7)
  const gPadX = 9 * TILE_SIZE + 1;
  const gPadY = 7 * TILE_SIZE + 4;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(gPadX - 1, gPadY - 1, 16, 15);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(gPadX, gPadY, 14, 13);
  ctx.fillStyle = '#075985';
  ctx.fillRect(gPadX + 1, gPadY + 1, 12, 11);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(gPadX + 2, gPadY + 2, 10, 9);

  // Turquoise-and-Coral Runner to South Doorway (x: 7, y: 8..10)
  const runX = 7 * TILE_SIZE + 1;
  const runY = matY + matH - 1;
  const runH = H - TILE_SIZE - runY + 3;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(runX - 1, runY, TILE_SIZE + 2, runH);
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(runX, runY, TILE_SIZE, runH);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(runX + 1, runY, 1, runH);
  ctx.fillRect(runX + TILE_SIZE - 2, runY, 1, runH);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(runX + 2, runY, TILE_SIZE - 4, runH);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(runX + 4, runY, TILE_SIZE - 8, runH);

  // 3. Bamboo & Driftwood North Wall (Y = 0..31)
  ctx.fillStyle = '#78350f';
  ctx.fillRect(0, 0, W, 2 * TILE_SIZE);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(0, 4, W, 21);
  // Warm bamboo slat texture
  ctx.fillStyle = '#92400e';
  for (let bx = 12; bx < W - 12; bx += 6) {
    ctx.fillRect(bx, 4, 1, 21);
  }
  ctx.fillStyle = '#071526';
  ctx.fillRect(0, 0, W, 3);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 24, W, 2);
  ctx.fillStyle = '#5c3416';
  ctx.fillRect(0, 26, W, 5);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 31, W, 1);

  // Twin Bamboo Support Pillars flanking Windows
  for (const pilX of [TILE_SIZE - 3, 4 * TILE_SIZE + 1, 10 * TILE_SIZE + 6, W - TILE_SIZE - 2]) {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(pilX, 3, 5, 28);
    ctx.fillStyle = '#a16207';
    ctx.fillRect(pilX + 1, 4, 3, 26);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(pilX + 2, 6, 1, 21);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(pilX, 5, 5, 2);
    ctx.fillRect(pilX, 24, 5, 2);
  }

  // Cutaway Bamboo Side & South Walls
  ctx.fillStyle = '#082032';
  ctx.fillRect(0, 0, TILE_SIZE, H);
  ctx.fillRect(W - TILE_SIZE, 0, TILE_SIZE, H);
  ctx.fillRect(0, H - TILE_SIZE, W, TILE_SIZE);

  for (let wy = 4; wy < H - TILE_SIZE; wy += 10) {
    for (const sx of [2, W - TILE_SIZE + 2]) {
      ctx.fillStyle = (wy / 10) % 2 === 0 ? '#78350f' : '#5c2a0b';
      ctx.fillRect(sx, wy, TILE_SIZE - 4, 9);
      ctx.fillStyle = '#a16207';
      ctx.fillRect(sx + 1, wy + 1, TILE_SIZE - 6, 1);
      ctx.fillStyle = '#291003';
      ctx.fillRect(sx, wy + 9, TILE_SIZE - 4, 1);
    }
  }
  for (let bx = 2; bx < W - 2; bx += 16) {
    ctx.fillStyle = (bx >> 4) % 2 === 0 ? '#78350f' : '#5c2a0b';
    ctx.fillRect(bx, H - TILE_SIZE + 2, 15, TILE_SIZE - 4);
    ctx.fillStyle = '#a16207';
    ctx.fillRect(bx + 1, H - TILE_SIZE + 2, 13, 1);
  }
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(TILE_SIZE - 2, 2 * TILE_SIZE, 2, H - 3 * TILE_SIZE);
  ctx.fillRect(W - TILE_SIZE, 2 * TILE_SIZE, 2, H - 3 * TILE_SIZE);
  ctx.fillRect(TILE_SIZE - 2, H - TILE_SIZE, (SURF_SHACK_COLS - 2) * TILE_SIZE + 4, 2);

  // 4 Coconut-Shell Tiki Wall Sconces (y = 80 & y = 130)
  for (const ly of [80, 130]) {
    for (const lx of [4, W - 12]) {
      drawPixelShadow(ctx, lx + 4, ly + 6, 9, 7, 'rgba(251, 146, 60, 0.2)');
      ctx.fillStyle = '#291003';
      ctx.fillRect(lx, ly + 1, 8, 11);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(lx + 1, ly + 7, 6, 4);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(lx + 2, ly + 2, 4, 5);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(lx + 3, ly + 3, 2, 3);
    }
  }

  // 4. Compact Gilded SURF SHACK Turquoise Plaque (y = 3..18 — clears station pills cleanly)
  const signW = 94;
  const signX = Math.round(7.5 * TILE_SIZE - signW / 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(signX + 8, 1, 2, 3);
  ctx.fillRect(signX + signW - 10, 1, 2, 3);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(signX - 1, 3, signW + 2, 15);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(signX, 4, signW, 13);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(signX + 1, 5, 2, 2);
  ctx.fillRect(signX + signW - 3, 5, 2, 2);
  ctx.fillRect(signX + 1, 14, 2, 2);
  ctx.fillRect(signX + signW - 3, 14, 2, 2);
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(signX + 4, 6, signW - 8, 9);
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(signX + 6, 9, 4, 3);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(signX + signW - 10, 9, 4, 3);
  drawPixelText(ctx, 'SURF SHACK', 7.5 * TILE_SIZE, 8, '#fef9c3', 1, 'center', '#082032');

  // 5. Twin Panoramic Coral Bay Ocean Windows (y = 3..18)
  drawCoastWindow(ctx, LEFT_WIN_X, WIN_Y);
  drawCoastWindow(ctx, RIGHT_WIN_X, WIN_Y);

  // 6. Five Sculpted 2.5D Surf Shack Stations + Corner Tropical Hibiscus Plants
  drawVolleyGearRack(ctx, 1 * TILE_SIZE, 2 * TILE_SIZE);
  drawMantineWaveDeck(ctx, 6 * TILE_SIZE, 2 * TILE_SIZE);
  drawShellBellCounter(ctx, 11 * TILE_SIZE, 2 * TILE_SIZE);
  drawFreshRinseBasin(ctx, 1 * TILE_SIZE, 7 * TILE_SIZE);
  drawCoastChronicleDesk(ctx, 12 * TILE_SIZE, 7 * TILE_SIZE);

  drawTropicalHibiscusPlant(ctx, 1 * TILE_SIZE, 10 * TILE_SIZE);
  drawTropicalHibiscusPlant(ctx, 13 * TILE_SIZE, 10 * TILE_SIZE);

  // 7. South Driftwood Doorway Jambs & Ocean Exit Mat at (7, 11)
  const ex = 7 * TILE_SIZE;
  const ey = 11 * TILE_SIZE;
  ctx.fillStyle = '#a16207';
  ctx.fillRect(ex - 4, ey, 3, TILE_SIZE);
  ctx.fillRect(ex + TILE_SIZE + 1, ey, 3, TILE_SIZE);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(ex - 1, ey, TILE_SIZE + 2, TILE_SIZE);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(ex, ey + 1, TILE_SIZE, TILE_SIZE - 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(ex + 1, ey + 2, TILE_SIZE - 2, 1);
  ctx.fillStyle = '#0c4a6e';
  ctx.fillRect(ex + 1, ey + 4, TILE_SIZE - 2, 10);
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 7, '#fef08a', 1, 'center', '#082032');

  return canvas;
}

function drawCoastWindow(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = WIN_W;
  const h = 15;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(x + 2, y + 2, w - 4, 6);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 2, y + 8, w - 4, 5);
  // Crisp sunlit island horizon silhouettes
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(x + w - 9, y + 3, 4, 3);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + Math.floor(w / 2) - 1, y + 1, 2, h - 2);
}

function drawVolleyGearRack(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Bamboo Beach Volleyball Net & Ball Stand
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 2, y + 4, w - 4, h - 6);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 3, y + 5, w - 6, h - 8);
  // Net frame top
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 5, y + 6, w - 10, 2);
  ctx.fillStyle = '#cbd5e1';
  for (let nx = x + 6; nx < x + w - 6; nx += 4) {
    ctx.fillRect(nx, y + 8, 1, 10);
  }
  ctx.fillRect(x + 5, y + 11, w - 10, 1);
  ctx.fillRect(x + 5, y + 15, w - 10, 1);
  // 2 Striped Poké-Volleyballs on lower timber shelf
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 4, y + 19, w - 8, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 9, y + 20, 6, 6);
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(x + 11, y + 20, 2, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 22, y + 20, 6, 6);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 22, y + 22, 6, 2);
}

function drawMantineWaveDeck(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  const cx = x + Math.floor(w / 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Display Surfboard Cradle & Champion Surfboards
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 3, y + 13, w - 6, h - 15);
  ctx.fillStyle = '#a16207';
  ctx.fillRect(x + 4, y + 14, w - 8, h - 17);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(cx - 12, y + 17, 24, 9);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(cx - 12, y + 17, 24, 1);

  // Twin Hero Surfboards mounted upright (Blue Mantine Pro & Sunburst Trophy Board)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(cx - 13, y + 1, 9, 17);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(cx - 12, y + 2, 7, 15);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(cx - 9, y + 3, 2, 13);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(cx + 4, y + 1, 9, 17);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx + 5, y + 2, 7, 15);
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(cx + 8, y + 3, 2, 13);

  // Golden Wave Cup Trophy in Center
  ctx.fillStyle = '#fde047';
  ctx.fillRect(cx - 3, y + 8, 6, 7);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 2, y + 9, 2, 3);
}

function drawShellBellCounter(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Driftwood Surf Shop & Shell Bell Workbench
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 7);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + 3, y + 6, w - 6, 11);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 4, y + 7, w - 8, 9);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 3, y + 18, w - 6, 11);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 3, y + 17, w - 6, 2);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(x + 7, y + 21, 9, 5);
  ctx.fillRect(x + 20, y + 21, 9, 5);
  ctx.fillRect(x + 33, y + 21, 9, 5);

  // Net Ball, Quick Ball, Moomoo Milk & Shell Bell on top
  ctx.fillStyle = '#0d9488';
  ctx.fillRect(x + 6, y + 9, 5, 5);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(x + 14, y + 9, 5, 5);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 23, y + 8, 5, 6);
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(x + 24, y + 10, 3, 2);
  // Crafted Shell Bell display
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 33, y + 8, 6, 6);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 34, y + 13, 4, 2);
}

function drawFreshRinseBasin(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Cedar & Coral-Stone Surf Rinse Pool + Towel Rack
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x + 2, y + 4, w - 4, h - 6);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + 3, y + 5, w - 6, h - 8);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 4, y + 5, w - 8, 2);

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 5, y + 8, w - 10, h - 14);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 6, y + 9, w - 12, h - 16);

  // Bamboo shower spout + rolled turquoise/coral beach towels
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 4, y + 1, 7, 4);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(x + 9, y + 4, 2, 5);
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(x + 19, y + 5, 5, 3);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x + 25, y + 5, 4, 3);
}

function drawCoastChronicleDesk(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 7);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 3, y + 6, w - 6, 14);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + 4, y + 6, w - 8, 2);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 3, y + 20, w - 6, 8);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 9, y + 23, 2, 1);
  ctx.fillRect(x + 21, y + 23, 2, 1);

  // Tide Chart Book & Brass Conch Timer
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 5, y + 9, 13, 9);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 7, y + 11, 8, 2);
  ctx.fillRect(x + 7, y + 14, 6, 2);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(x + 21, y + 10, 6, 6);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x + 22, y + 11, 3, 3);
}

function drawTropicalHibiscusPlant(ctx: CanvasRenderingContext2D, x: number, y: number) {
  drawPixelShadow(ctx, x + 8, y + 13, 6, 2);
  // Terracotta pot
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(x + 4, y + 9, 8, 5);
  ctx.fillStyle = '#c2410c';
  ctx.fillRect(x + 5, y + 10, 6, 3);
  // Lush green monstera fronds + coral hibiscus blooms
  ctx.fillStyle = '#15803d';
  ctx.fillRect(x + 2, y + 4, 12, 6);
  ctx.fillRect(x + 4, y + 2, 8, 6);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(x + 4, y + 3, 4, 3);
  ctx.fillRect(x + 9, y + 4, 3, 2);
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(x + 5, y + 2, 3, 2);
  ctx.fillRect(x + 10, y + 6, 3, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 6, y + 2, 1, 1);
}

// Sculpted 18x20 Alolan Surf Kahuna Kai Sprite (Sunglasses, Turquoise Hibiscus Shirt, Coral Shorts)
const KAI_PALETTE: Record<string, string> = {
  K: '#0f172a',
  H: '#451a03',
  h: '#92400e',
  G: '#fde047',
  S: '#eab38c',
  s: '#c98a5f',
  E: '#0284c7',
  W: '#ffffff',
  T: '#06b6d4',
  t: '#0284c7',
  R: '#fb7185',
};

const KAI_MATRIX: string[] = [
  '.....KKKKKKKK.....',
  '...KKHHHHHHHHKK...',
  '..KHHhHHHHHHhHHK..',
  '..KHHKKKKKKKKHHK..',
  '..KHKSEKKKKESKHK..',
  '..KHKSsSSSSsSKHK..',
  '...KKSSSSSSSSKK...',
  '....KKsSSSSsKK....',
  '.....KKGGGGKK.....',
  '....KTTTRRTTTKK...',
  '...KSSKTTTTKSSK...',
  '...KSSKTWTWKSSK...',
  '....KKTTTTTTKK....',
  '....KTtTTTTtTK....',
  '....KRRRRRRRRK....',
  '....KRRKKRRKK.....',
  '....KSSK.KSSK.....',
  '....KSSK.KSSK.....',
  '.....KK...KK......',
  '..................',
];

function drawSurfKahunaKai(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number) {
  const bob = Math.sin(tick * 0.08) * 0.45;
  ctx.save();
  drawPixelShadow(ctx, x + 8, y + 15, 7, 3);
  drawPixelMatrix(ctx, KAI_MATRIX, KAI_PALETTE, x - 1, Math.round(y - 5 + bob), 1, false);
  ctx.restore();
}

const MANTINE_MASCOT_PALETTE: Record<string, string> = {
  K: '#0f172a',
  B: '#1e3a8a',
  b: '#0284c7',
  L: '#e0f2fe',
  Y: '#fde047',
};

const MANTINE_MASCOT_MATRIX: string[] = [
  '...KK........KK...',
  '..KBBK......KBBK..',
  '.KBBBBKKKKKKBBBBK.',
  'KBBBBBBBBBBBBBBBBK',
  'KbbLLLLBBBBLLLLbbK',
  '.KKLLLLBBBBLLLLKK.',
  '...KKBBBBBBBBKK...',
  '.....KBBbbBBK.....',
  '......KKBBKK......',
  '.......KBBK.......',
  '........KBY.......',
];

/** Render Surf Kahuna Kai portrait for DS Dialogue & VS banner. */
export function renderSurfKaiPortrait(canvas: HTMLCanvasElement, frame = 0) {
  const size = 44;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  ctx.fillStyle = '#082032';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 0, size, 28);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(0, 28, size, 2);

  const bob = Math.abs(frame) % 2 === 1 ? 1 : 0;
  drawPixelMatrix(ctx, KAI_MATRIX, KAI_PALETTE, 4, 2 + bob, 2, false);
}

/** Render Mantine mascot portrait for Surf Rank License card. */
export function renderMantineMascotPortrait(canvas: HTMLCanvasElement, frame = 0) {
  const size = 44;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  ctx.fillStyle = '#082032';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(0, 0, size, 30);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 30, size, 2);

  const bob = Math.abs(frame) % 2 === 1 ? -1 : 0;
  drawPixelMatrix(ctx, MANTINE_MASCOT_MATRIX, MANTINE_MASCOT_PALETTE, 4, 10 + bob, 2, false);
}

export function drawSurfShackDynamic(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator
) {
  const W = SURF_SHACK_COLS * TILE_SIZE;

  // 1. Live Ocean Waves & Gliding Wingull in Twin Panoramic North Windows
  const waveOffset = Math.floor((tick * 0.14) % 8);
  const gullX = Math.floor((tick * 0.25) % 28);
  const gullY = Math.floor(tick / 14) % 2;
  for (const wx of [LEFT_WIN_X, RIGHT_WIN_X]) {
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(wx + 4 + waveOffset, WIN_Y + 9, 5, 1);
    ctx.fillRect(wx + 22 - Math.floor(waveOffset / 2), WIN_Y + 11, 6, 1);
    // Tiny Wingull silhouette gliding across window sky
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(wx + 4 + gullX, WIN_Y + 4 + gullY, 3, 1);
    ctx.fillRect(wx + 5 + gullX, WIN_Y + 5, 1, 1);
  }

  // 2. Trophy Sparkle on Mantine Wave Deck & Volley Net Bounce Shimmer
  if (surfVisualState.mantineRunsTotal > 0 || Math.floor(tick / 16) % 2 === 0) {
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(7 * TILE_SIZE + 7, 2 * TILE_SIZE + 7, 2, 2);
  }
  if (surfVisualState.surfTrialWins > 0 && Math.floor(tick / 18) % 2 === 0) {
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(7 * TILE_SIZE + 12, 2 * TILE_SIZE + 4, 2, 2);
  }

  // 3. Fresh-Water Rinse Droplets & Coconut Sconce Flicker
  const dropletY = Math.floor((tick * 0.25) % 5);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(1 * TILE_SIZE + 9, 7 * TILE_SIZE + 5 + dropletY, 2, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(1 * TILE_SIZE + 12, 7 * TILE_SIZE + 11, 3, 1);

  for (const ly of [80, 130]) {
    const flk = Math.floor(tick / 11) % 2 === 0;
    for (const lx of [4, W - 12]) {
      ctx.fillStyle = flk ? '#ffffff' : '#fde047';
      ctx.fillRect(lx + 3, ly + 2, 2, 2);
    }
  }

  // 4. Surf Kahuna Kai at (5, 3)
  drawSurfKahunaKai(ctx, 5 * TILE_SIZE, 3 * TILE_SIZE, tick);

  // 5. Animated PMD Samurott at (9, 3)
  const samCx = 9 * TILE_SIZE + 8;
  const samCy = 3 * TILE_SIZE + 10 + Math.sin(tick * 0.1) * 0.9;
  const samHappy = Date.now() < samurottHappyUntil || surfVisualState.samurottFedToday;
  ctx.save();
  drawPixelShadow(ctx, samCx, 3 * TILE_SIZE + 14, 8, 3, 'rgba(56, 189, 248, 0.26)');
  const drewSam = pmdAnimator?.draw(ctx, 'samurott', 'idle', 'down', samCx, samCy, tick, 0.72);
  if (!drewSam) {
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(samCx - 5, samCy - 8, 10, 9);
  }
  if (samHappy && Math.floor(tick / 12) % 2 === 0) {
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(samCx + 6, 3 * TILE_SIZE - 4, 2, 2);
  }
  ctx.restore();

  // 6. Animated PMD Gyarados at (9, 7) on Wave Dais
  const gyaCx = 9 * TILE_SIZE + 8;
  const gyaCy = 7 * TILE_SIZE + 11;
  ctx.save();
  drawPixelShadow(ctx, gyaCx, gyaCy + 4, 9, 3, 'rgba(56, 189, 248, 0.28)');
  const drewGya = pmdAnimator?.draw(ctx, 'gyarados', 'idle', 'down', gyaCx, gyaCy, tick, 0.72);
  if (!drewGya) {
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(gyaCx - 5, gyaCy - 8, 10, 9);
  }
  ctx.restore();

  // 7. Highlight Bracket Synced with Active Tab / Clicked Station
  if (highlightedSurfPropId) {
    const hi = SURF_SHACK_PROPS.find((p) => p.id === highlightedSurfPropId);
    if (hi) {
      const pulse = 0.68 + 0.32 * Math.sin(tick * 0.14);
      const isNpc =
        hi.id === 'surf-captain-kai' ||
        hi.id === 'shack-samurott' ||
        hi.id === 'guardian-gyarados';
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
      ctx.fillStyle = '#082032';
      ctx.fillRect(cxArrow - 3, ayArrow - 1, 7, 2);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cxArrow - 2, ayArrow, 5, 2);
      ctx.fillRect(cxArrow - 1, ayArrow + 2, 3, 2);
      ctx.fillRect(cxArrow, ayArrow + 4, 1, 1);
      ctx.restore();
    }
  }

  // 8. Burst Particles
  if (surfParticles.length > 0) {
    ctx.save();
    for (let i = surfParticles.length - 1; i >= 0; i--) {
      const pt = surfParticles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.03;
      pt.life--;
      if (pt.life <= 0) {
        surfParticles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.min(1, pt.life / 12);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.restore();
  }

  // 9. Floating Pulse Text
  if (activeSurfFx) {
    const elapsed = performance.now() - activeSurfFx.startTick;
    if (elapsed < 2400) {
      const progress = elapsed / 2400;
      const floatY = activeSurfFx.y - progress * 18;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - progress * 0.85);
      drawPixelText(ctx, activeSurfFx.text, activeSurfFx.x, floatY, activeSurfFx.color, 1, 'center', '#082032');
      ctx.restore();
    } else {
      activeSurfFx = null;
    }
  }
}
