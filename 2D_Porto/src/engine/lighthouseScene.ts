import { TILE_SIZE, drawPixelMatrix } from './sprites';
import { drawPixelText } from './devScene';
import type { Dir } from './types';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';
import { isLighthouseBeaconLit } from '../game/worldSideQuests';
import type { LighthouseBeamMode } from '../game/lighthouseSystems';

export const LIGHTHOUSE_COLS = 15;
export const LIGHTHOUSE_ROWS = 12;
export const LIGHTHOUSE_FRAME_BG = '#0d1b2a';

export const LIGHTHOUSE_SPAWN: { x: number; y: number; dir: Dir } = {
  x: 7,
  y: 10,
  dir: 'up',
};

export interface LighthouseProp {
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
export const LIGHTHOUSE_COLLISION: number[] = [
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=0: Olivine Painted Masonry & Panorama Windows
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=1: Observation Windows, Cedar Wainscot & GLITTER BEACON Plaque
  1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1, // Y=2: Telescope(1..3,2..3) | Fresnel Beacon(6..8,2..3) | Aqua Sonar(11..13,2..3)
  1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, // Y=3: Telescope | Keeper Jasmine(5,3) | Beacon Pedestal(6..8,3) | Amphy(9,3) | Aqua Sonar
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=4: Sunlit Observation Deck Promenade
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=5: Woven Olivine Compass Rose Tapestry
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=6: Woven Olivine Compass Rose Tapestry
  1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, // Y=7: Volt Dynamo Coils(1..2,7..8) | PMD Samurott(9,7) | Maritime Logbook(12..13,7..8)
  1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, // Y=8: Volt Dynamo Coils | Open Deck | Maritime Logbook
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=9: South Promenade
  1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, // Y=10: Potted Coastal Palms(1,10 & 13,10) + Spawn(7,10)
  1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, // Y=11: South Wall + Brass Spiral Stairwell Exit(7,11)
];

export const LIGHTHOUSE_PROPS: LighthouseProp[] = [
  {
    id: 'beacon-core',
    x: 6,
    y: 2,
    w: 3,
    h: 2,
    label: 'Fresnel Beacon Core',
    target: { type: 'event', name: 'beacon-core' },
  },
  {
    id: 'keeper-jasmine',
    x: 5,
    y: 3,
    w: 1,
    h: 1,
    label: 'Beacon Keeper Jasmine',
    target: { type: 'event', name: 'keeper-jasmine' },
  },
  {
    id: 'beacon-amphy',
    x: 9,
    y: 3,
    w: 1,
    h: 1,
    label: 'Amphy · Beacon Ampharos',
    target: { type: 'event', name: 'beacon-amphy' },
  },
  {
    id: 'ocean-telescope',
    x: 1,
    y: 2,
    w: 3,
    h: 2,
    label: 'Brass Horizon Telescope',
    target: { type: 'event', name: 'ocean-telescope' },
  },
  {
    id: 'aqua-sonar',
    x: 11,
    y: 2,
    w: 3,
    h: 2,
    label: 'Aqua Sonar Radar Console',
    target: { type: 'event', name: 'aqua-sonar' },
  },
  {
    id: 'volt-generator',
    x: 1,
    y: 7,
    w: 2,
    h: 2,
    label: 'Dynamo Volt Coils',
    target: { type: 'event', name: 'volt-generator' },
  },
  {
    id: 'coast-samurott',
    x: 9,
    y: 7,
    w: 1,
    h: 1,
    label: 'Samurott · Coast Guard',
    target: { type: 'event', name: 'coast-samurott' },
  },
  {
    id: 'maritime-logbook',
    x: 12,
    y: 7,
    w: 2,
    h: 2,
    label: 'Maritime Logbook & Sea Chest',
    target: { type: 'event', name: 'maritime-logbook' },
  },
  {
    id: 'exit',
    x: 7,
    y: 11,
    w: 1,
    h: 1,
    label: 'Return to Town Coast',
    target: { type: 'place', id: 'town' },
  },
];

export type LighthouseEffectKind = 'beacon' | 'radar' | 'volt' | 'heart' | 'telescope' | 'surf';

interface LighthouseFloatingFx {
  text: string;
  color: string;
  x: number;
  y: number;
  startTick: number;
}

interface LighthouseParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
}

let activeLighthouseFx: LighthouseFloatingFx | null = null;
let highlightedLighthousePropId: string | null = null;
let lighthouseParticles: LighthouseParticle[] = [];
let amphyHappyUntil = 0;
let signalLampFlash: { color: string; until: number } | null = null;

let lighthouseVisualState: {
  lit: boolean;
  beamMode: LighthouseBeamMode;
  amphyCared: boolean;
} = {
  lit: false,
  beamMode: 'golden',
  amphyCared: false,
};

export function setHighlightedLighthouseStation(propId: string | null) {
  highlightedLighthousePropId = propId;
}

export function syncLighthouseVisualState(patch: {
  lit?: boolean;
  beamMode?: LighthouseBeamMode;
  amphyCared?: boolean;
}) {
  if (typeof patch.lit === 'boolean') lighthouseVisualState.lit = patch.lit;
  if (patch.beamMode) lighthouseVisualState.beamMode = patch.beamMode;
  if (typeof patch.amphyCared === 'boolean') lighthouseVisualState.amphyCared = patch.amphyCared;
}

export function flashLighthouseSignalLamp(colorHex: string, durationMs = 420) {
  signalLampFlash = { color: colorHex, until: Date.now() + durationMs };
}

export function triggerLighthouseAnimation(
  text = 'BEACON GLOWS BRIGHT!',
  color = '#fde047',
  kind: LighthouseEffectKind = 'beacon',
  propId?: string
) {
  const defaultPropByKind: Record<LighthouseEffectKind, string> = {
    beacon: 'beacon-core',
    radar: 'aqua-sonar',
    volt: 'volt-generator',
    heart: 'beacon-amphy',
    telescope: 'ocean-telescope',
    surf: 'coast-samurott',
  };
  if (kind === 'heart') {
    amphyHappyUntil = Date.now() + 2600;
  }
  const resolvedId = propId || defaultPropByKind[kind];
  const prop = LIGHTHOUSE_PROPS.find((p) => p.id === resolvedId);
  const totalW = LIGHTHOUSE_COLS * TILE_SIZE;
  const rawX = prop ? (prop.x + prop.w / 2) * TILE_SIZE : 7.5 * TILE_SIZE;
  const clampedX = Math.max(54, Math.min(totalW - 54, rawX));
  const startY = prop ? Math.max(24, prop.y * TILE_SIZE - 4) : 3.2 * TILE_SIZE;

  activeLighthouseFx = {
    text,
    color,
    x: clampedX,
    y: startY,
    startTick: performance.now(),
  };

  const palette =
    kind === 'beacon' || kind === 'volt'
      ? ['#fde047', '#f59e0b', '#fef08a', '#ffffff']
      : kind === 'radar'
        ? ['#38bdf8', '#22d3ee', '#4ade80', '#ffffff']
        : kind === 'heart'
          ? ['#fb7185', '#fde047', '#f472b6', '#ffffff']
          : ['#60a5fa', '#7dd3fc', '#fde047', '#ffffff'];

  const originX = prop ? (prop.x + prop.w / 2) * TILE_SIZE : 7.5 * TILE_SIZE;
  const originY = prop ? (prop.y + prop.h / 2) * TILE_SIZE : 4 * TILE_SIZE;
  for (let i = 0; i < 14; i++) {
    const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.35;
    const speed = 0.45 + Math.random() * 0.9;
    lighthouseParticles.push({
      x: originX + (Math.random() - 0.5) * 8,
      y: originY + (Math.random() - 0.5) * 6,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.55,
      color: palette[i % palette.length],
      size: Math.random() < 0.35 ? 2 : 1.5,
      life: 26 + Math.floor(Math.random() * 18),
    });
  }
  if (lighthouseParticles.length > 56) {
    lighthouseParticles = lighthouseParticles.slice(-56);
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

const LEFT_WIN_X = 18;
const RIGHT_WIN_X = 180;
const WIN_W = 42;
const WIN_Y = 5;

export function createLighthouseBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = LIGHTHOUSE_COLS * TILE_SIZE;
  canvas.height = LIGHTHOUSE_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const W = canvas.width;
  const H = canvas.height;
  ctx.imageSmoothingEnabled = false;

  // 1. Olivine Polished Honey-Teak Observation Decking (8px planks, rich subtle depth)
  for (let y = 2; y < LIGHTHOUSE_ROWS - 1; y++) {
    for (let x = 1; x < LIGHTHOUSE_COLS - 1; x++) {
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;

      for (let plank = 0; plank < 2; plank++) {
        const sy = py + plank * 8;
        const hash = (x * 3 + (y * 2 + plank) * 5) % 4;
        ctx.fillStyle =
          hash === 0 ? '#cc9b64' : hash === 1 ? '#c5945d' : hash === 2 ? '#be8d56' : '#c99861';
        ctx.fillRect(px, sy, TILE_SIZE, 8);

        ctx.fillStyle = 'rgba(255, 248, 224, 0.22)';
        ctx.fillRect(px, sy, TILE_SIZE, 1);
        ctx.fillStyle = '#a47240';
        ctx.fillRect(px, sy + 7, TILE_SIZE, 1);

        if ((x + y + plank) % 2 === 0) {
          const jx = plank === 0 ? 6 : 11;
          ctx.fillStyle = '#a47240';
          ctx.fillRect(px + jx, sy + 1, 1, 6);
          ctx.fillStyle = 'rgba(255, 248, 224, 0.14)';
          ctx.fillRect(px + jx + 1, sy + 1, 1, 6);
        }
      }
    }
  }

  // Soft Stepped Daylight Pools falling beneath Twin Ocean Windows
  ctx.fillStyle = 'rgba(254, 249, 195, 0.16)';
  for (const wx of [LEFT_WIN_X, RIGHT_WIN_X]) {
    for (let row = 0; row < 26; row++) {
      const shift = Math.floor(row / 4);
      ctx.fillRect(wx + shift, 2 * TILE_SIZE + row, WIN_W - 4, 1);
    }
  }

  // Embedded Brass-and-Copper Floor Conduit Channel connecting Dynamo Coils (2,7) -> Fresnel Core (6,3)
  ctx.fillStyle = '#475569';
  ctx.fillRect(3 * TILE_SIZE, 7 * TILE_SIZE + 5, 2 * TILE_SIZE - 4, 6);
  ctx.fillRect(4 * TILE_SIZE + 6, 4 * TILE_SIZE - 2, 6, 3 * TILE_SIZE + 13);
  ctx.fillRect(4 * TILE_SIZE + 6, 3 * TILE_SIZE + 10, 2 * TILE_SIZE - 2, 6);
  // Inner copper core + brass grate bars
  ctx.fillStyle = '#b45309';
  ctx.fillRect(3 * TILE_SIZE + 1, 7 * TILE_SIZE + 7, 2 * TILE_SIZE - 6, 2);
  ctx.fillRect(4 * TILE_SIZE + 8, 4 * TILE_SIZE, 2, 3 * TILE_SIZE + 9);
  ctx.fillRect(4 * TILE_SIZE + 8, 3 * TILE_SIZE + 12, 2 * TILE_SIZE - 4, 2);
  ctx.fillStyle = '#94a3b8';
  for (let gy = 4 * TILE_SIZE + 2; gy < 7 * TILE_SIZE + 4; gy += 6) {
    ctx.fillRect(4 * TILE_SIZE + 6, gy, 6, 1);
  }

  // 2. Richly Woven Olivine Tapestry Compass Carpet (x: 5..9, y: 4..7 — Zero Flat Slab!)
  const rugX = 5 * TILE_SIZE - 4;
  const rugY = 4 * TILE_SIZE + 6;
  const rugW = 5 * TILE_SIZE + 8;
  const rugH = 3 * TILE_SIZE + 6;

  drawPixelShadow(ctx, rugX + rugW / 2, rugY + rugH + 1, Math.floor(rugW / 2) - 2, 2, 'rgba(24,20,37,0.20)');
  ctx.fillStyle = '#181425';
  ctx.fillRect(rugX + 2, rugY, rugW - 4, rugH);
  ctx.fillRect(rugX, rugY + 2, rugW, rugH - 4);
  // Warm Gold & Cream Braided Border + Fringe Tassels
  ctx.fillStyle = '#f5e8c8';
  ctx.fillRect(rugX + 2, rugY + 1, rugW - 4, rugH - 2);
  ctx.fillRect(rugX + 1, rugY + 2, rugW - 2, rugH - 4);
  for (let ty = rugY + 4; ty < rugY + rugH - 3; ty += 4) {
    ctx.fillStyle = '#eab308';
    ctx.fillRect(rugX - 2, ty, 2, 2);
    ctx.fillRect(rugX + rugW, ty, 2, 2);
  }
  // Crimson Outer Trim + Gold Pinline
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(rugX + 4, rugY + 4, rugW - 8, rugH - 8);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(rugX + 6, rugY + 6, rugW - 12, rugH - 12);

  // Textured Diagonal 2-Tone Navy Weave Inside Rug
  for (let ry = 0; ry < rugH - 14; ry += 2) {
    for (let rx = 0; rx < rugW - 14; rx += 2) {
      ctx.fillStyle = ((rx + ry) / 2) % 2 === 0 ? '#1b3578' : '#214191';
      ctx.fillRect(rugX + 7 + rx, rugY + 7 + ry, 2, 2);
    }
  }
  // Inner Subtle Framed Ring & Brass Corner Anchors
  ctx.fillStyle = '#172554';
  ctx.fillRect(rugX + 11, rugY + 10, rugW - 22, 1);
  ctx.fillRect(rugX + 11, rugY + rugH - 11, rugW - 22, 1);
  ctx.fillStyle = '#fde047';
  for (const [ax, ay] of [
    [rugX + 9, rugY + 9],
    [rugX + rugW - 11, rugY + 9],
    [rugX + 9, rugY + rugH - 11],
    [rugX + rugW - 11, rugY + rugH - 11],
  ]) {
    ctx.fillRect(ax, ay, 2, 2);
  }

  // Ornate Stepped-Pixel 8-Point Olivine Nautical Compass Rose in Carpet Center
  const rcx = Math.round(rugX + rugW / 2);
  const rcy = Math.round(rugY + rugH / 2);
  // Outer Stepped Brass Compass Ring
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(rcx - 13, rcy - 13, 26, 26);
  for (let ry = 0; ry < 24; ry += 2) {
    for (let rx = 0; rx < 24; rx += 2) {
      ctx.fillStyle = ((rx + ry) / 2) % 2 === 0 ? '#162d66' : '#1b387d';
      ctx.fillRect(rcx - 12 + rx, rcy - 12 + ry, 2, 2);
    }
  }
  ctx.fillStyle = '#b45309';
  ctx.fillRect(rcx - 8, rcy - 13, 16, 2);
  ctx.fillRect(rcx - 8, rcy + 11, 16, 2);
  ctx.fillRect(rcx - 13, rcy - 8, 2, 16);
  ctx.fillRect(rcx + 11, rcy - 8, 2, 16);
  // Diagonal Gold Sub-Points
  for (let d = 4; d <= 9; d++) {
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(rcx - d, rcy - d, 1, 1);
    ctx.fillRect(rcx + d - 1, rcy - d, 1, 1);
    ctx.fillRect(rcx - d, rcy + d - 1, 1, 1);
    ctx.fillRect(rcx + d - 1, rcy + d - 1, 1, 1);
  }
  // Cardinal Crimson & Gold Needles
  ctx.fillStyle = '#facc15';
  ctx.fillRect(rcx - 1, rcy - 15, 2, 30);
  ctx.fillRect(rcx - 17, rcy - 1, 34, 2);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(rcx - 2, rcy - 14, 4, 6); // North Ruby Tip
  ctx.fillRect(rcx - 5, rcy - 5, 10, 10);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(rcx - 3, rcy - 3, 6, 6);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(rcx - 1, rcy - 1, 2, 2);

  // Wide Brass-Rodded Crimson Entrance Runner (20px wide) to Spiral Stairwell Exit
  ctx.fillStyle = '#181425';
  ctx.fillRect(7 * TILE_SIZE - 2, 8 * TILE_SIZE + 1, TILE_SIZE + 4, 2 * TILE_SIZE + 15);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(7 * TILE_SIZE - 1, 8 * TILE_SIZE + 1, TILE_SIZE + 2, 2 * TILE_SIZE + 15);
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(7 * TILE_SIZE + 1, 8 * TILE_SIZE + 1, TILE_SIZE - 2, 2 * TILE_SIZE + 15);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(7 * TILE_SIZE + 3, 8 * TILE_SIZE + 1, TILE_SIZE - 6, 2 * TILE_SIZE + 15);
  // Subtle runner carpet stair rods
  ctx.fillStyle = '#fde047';
  for (const ry of [8 * TILE_SIZE + 6, 9 * TILE_SIZE + 6, 10 * TILE_SIZE + 6]) {
    ctx.fillRect(7 * TILE_SIZE + 2, ry, TILE_SIZE - 4, 1);
  }

  // 3. Textured Olivine Red-and-Ivory Cutaway Tower Masonry Walls
  ctx.fillStyle = '#14213d';
  ctx.fillRect(0, 0, W, H);

  // Side Cutaway Stone Blocks (col 0 & col 14) with red-and-cream Olivine bands & brass bulkhead trim
  for (let row = 0; row < LIGHTHOUSE_ROWS - 1; row++) {
    const sy = row * TILE_SIZE;
    const isRedBand = row % 4 < 2;
    for (const sx of [2, W - TILE_SIZE + 2]) {
      ctx.fillStyle = isRedBand ? '#991b1b' : '#cbd5e1';
      ctx.fillRect(sx, sy + 1, TILE_SIZE - 4, TILE_SIZE - 2);
      ctx.fillStyle = isRedBand ? '#b91c1c' : '#e2e8f0';
      ctx.fillRect(sx + 1, sy + 2, TILE_SIZE - 6, 5);
      ctx.fillStyle = '#475569';
      ctx.fillRect(sx, sy + TILE_SIZE - 1, TILE_SIZE - 4, 1);
    }
  }
  // Inner Brass Bulkhead Framing along Side & Bottom Deck Edges
  ctx.fillStyle = '#78350f';
  ctx.fillRect(TILE_SIZE - 3, 2 * TILE_SIZE, 3, (LIGHTHOUSE_ROWS - 3) * TILE_SIZE);
  ctx.fillRect(W - TILE_SIZE, 2 * TILE_SIZE, 3, (LIGHTHOUSE_ROWS - 3) * TILE_SIZE);
  ctx.fillRect(TILE_SIZE, H - TILE_SIZE, W - 2 * TILE_SIZE, 3);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(TILE_SIZE - 1, 2 * TILE_SIZE, 1, (LIGHTHOUSE_ROWS - 3) * TILE_SIZE);
  ctx.fillRect(W - TILE_SIZE, 2 * TILE_SIZE, 1, (LIGHTHOUSE_ROWS - 3) * TILE_SIZE);

  // Diagonal Stepped Corner Masonry Turret Chamfers hinting at Circular Lighthouse Chamber
  for (const [cx, flip] of [
    [TILE_SIZE, 1],
    [W - TILE_SIZE - 1, -1],
  ] as const) {
    for (let step = 0; step < 6; step++) {
      ctx.fillStyle = '#14213d';
      ctx.fillRect(flip > 0 ? cx : cx - (5 - step), 2 * TILE_SIZE + step, 6 - step, 1);
      ctx.fillRect(flip > 0 ? cx : cx - (5 - step), (LIGHTHOUSE_ROWS - 1) * TILE_SIZE - 1 - step, 6 - step, 1);
    }
  }

  // North Gallery Wall (Y=0..1): Crimson Crown Trim + Ivory Plaster + Cedar Wainscot
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(TILE_SIZE, 1, W - 2 * TILE_SIZE, 3);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(TILE_SIZE, 1, W - 2 * TILE_SIZE, 1);

  ctx.fillStyle = '#faf4e4';
  ctx.fillRect(TILE_SIZE, 4, W - 2 * TILE_SIZE, 19);
  ctx.fillStyle = '#e7dcc2';
  ctx.fillRect(TILE_SIZE, 10, W - 2 * TILE_SIZE, 1);
  ctx.fillRect(TILE_SIZE, 16, W - 2 * TILE_SIZE, 1);

  ctx.fillStyle = '#b45309';
  ctx.fillRect(TILE_SIZE, 22, W - 2 * TILE_SIZE, 2);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(TILE_SIZE, 24, W - 2 * TILE_SIZE, 7);
  for (let wx = TILE_SIZE + 6; wx < W - TILE_SIZE - 2; wx += 8) {
    ctx.fillStyle = '#5c2d0c';
    ctx.fillRect(wx, 24, 1, 7);
  }
  ctx.fillStyle = '#181425';
  ctx.fillRect(TILE_SIZE, 31, W - 2 * TILE_SIZE, 1);

  // Olivine Crimson Structural Columns flanking Center Plaque
  for (const pilX of [TILE_SIZE, 4 * TILE_SIZE + 4, 10 * TILE_SIZE + 8, W - TILE_SIZE - 4]) {
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(pilX, 4, 4, 27);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(pilX + 1, 4, 2, 27);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(pilX, 22, 4, 2);
  }

  // Soft Ambient Floor Shadow under North & Side Walls
  ctx.fillStyle = 'rgba(24, 20, 37, 0.22)';
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, W - 2 * TILE_SIZE, 3);
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, 2, (LIGHTHOUSE_ROWS - 3) * TILE_SIZE);

  // Side Wall Brass Lantern Sconces (with Warm Golden Glow Halo) & Life Rings
  for (const [bx, isLeft] of [
    [4, true],
    [W - 12, false],
  ] as const) {
    ctx.fillStyle = '#181425';
    ctx.fillRect(bx, 74, 8, 8);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(bx + 1, 75, 6, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx + 3, 75, 2, 6);
    ctx.fillRect(bx + 1, 77, 6, 2);
    ctx.fillStyle = '#14213d';
    ctx.fillRect(bx + 3, 77, 2, 2);

    ctx.fillStyle = '#181425';
    ctx.fillRect(bx + 1, 130, 6, 8);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(bx + 2, 131, 4, 6);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(bx + 3, 132, 2, 4);

    // Warm Sconce Light Spill on Adjacent Floor Planks
    ctx.fillStyle = 'rgba(254, 240, 138, 0.14)';
    const spillX = isLeft ? TILE_SIZE : W - TILE_SIZE - 12;
    ctx.fillRect(spillX, 128, 12, 12);
  }

  // 4. Centered Riveted Brass Plaque: "GLITTER BEACON" (Clean, Zero Sconce Overlap)
  const signW = 90;
  const signX = Math.round(7.5 * TILE_SIZE - signW / 2);
  ctx.fillStyle = '#181425';
  ctx.fillRect(signX - 1, 5, signW + 2, 16);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(signX, 6, signW, 14);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(signX + 1, 7, 2, 2);
  ctx.fillRect(signX + signW - 3, 7, 2, 2);
  ctx.fillRect(signX + 1, 17, 2, 2);
  ctx.fillRect(signX + signW - 3, 17, 2, 2);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(signX + 3, 8, signW - 6, 10);
  // Ampharos ruby star crest on left of plaque
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(signX + 6, 11, 3, 3);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(signX + 7, 12, 1, 1);
  drawPixelText(ctx, 'GLITTER BEACON', signX + 49, 10, '#fde047', 1, 'center', '#181425');

  // 5. Twin Wide Panoramic Olivine Observation Windows
  drawLighthouseWindow(ctx, LEFT_WIN_X, WIN_Y);
  drawLighthouseWindow(ctx, RIGHT_WIN_X, WIN_Y);

  // 6. Sculpted 16-Bit Olivine Landmark Furniture
  drawHorizonTelescopeStation(ctx, 1 * TILE_SIZE, 2 * TILE_SIZE);
  drawFresnelBeaconPedestal(ctx, 6 * TILE_SIZE, 2 * TILE_SIZE);
  drawAquaSonarConsole(ctx, 11 * TILE_SIZE, 2 * TILE_SIZE);
  drawVoltDynamoCoils(ctx, 1 * TILE_SIZE, 7 * TILE_SIZE);
  drawMaritimeLogbookChest(ctx, 12 * TILE_SIZE, 7 * TILE_SIZE);

  // Amphy's Tasseled Crimson Velvet Cushion at (9, 3)
  drawAmphyVelvetPad(ctx, 9 * TILE_SIZE, 3 * TILE_SIZE);

  // Tall 2.5D Olivine Potted Coastal Palms at (1, 10) & (13, 10)
  drawCoastalPalmPlanter(ctx, 1 * TILE_SIZE, 10 * TILE_SIZE);
  drawCoastalPalmPlanter(ctx, 13 * TILE_SIZE, 10 * TILE_SIZE);

  // Detailed Olivine Brass Spiral Stairwell Landing at (7, 11)
  const ex = 7 * TILE_SIZE - 2;
  const ey = 11 * TILE_SIZE;
  ctx.fillStyle = '#181425';
  ctx.fillRect(ex, ey, TILE_SIZE + 4, TILE_SIZE);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(ex + 2, ey + 1, TILE_SIZE, TILE_SIZE - 2);
  // Brass handrail posts flanking exit stair
  ctx.fillStyle = '#facc15';
  ctx.fillRect(ex + 1, ey, 2, TILE_SIZE - 1);
  ctx.fillRect(ex + TILE_SIZE + 1, ey, 2, TILE_SIZE - 1);
  // Descending stair treads + EXIT plate
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(ex + 3, ey + 2, TILE_SIZE - 2, TILE_SIZE - 4);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(ex + 3, ey + 12, TILE_SIZE - 2, 2);
  drawPixelText(ctx, 'EXIT', ex + 10, ey + 5, '#fef08a', 1, 'center', '#0f172a');

  return canvas;
}

function drawLighthouseWindow(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = WIN_W;
  const h = 21;
  ctx.fillStyle = '#181425';
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x, y, w, h);
  // Upper panoramic sky + sunset horizon + sea base (positioned above sill)
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 2, y + 3, w - 4, 4);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(x + 2, y + 7, w - 4, 4);
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(x + 2, y + 11, w - 4, 6);
  // Distant Whirl Isles silhouette
  ctx.fillStyle = '#0c4a6e';
  ctx.fillRect(x + 6, y + 9, 9, 2);
  ctx.fillRect(x + 8, y + 8, 5, 1);
  // Brass gallery window sill rail at bottom
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 1, y + 17, w - 2, 3);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 2, y + 17, w - 4, 1);

  // Olivine Crimson-and-Ivory Scalloped Awning
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#dc2626' : '#faf4e4';
    ctx.fillRect(x + 2 + i * 6, y - 1, 6, 3);
    ctx.fillStyle = i % 2 === 0 ? '#991b1b' : '#d6ccb4';
    ctx.fillRect(x + 3 + i * 6, y + 2, 4, 1);
  }
}

function drawAmphyVelvetPad(ctx: CanvasRenderingContext2D, x: number, y: number) {
  drawPixelShadow(ctx, x + 8, y + 14, 7, 3);
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 1, y + 9, 14, 6);
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(x + 2, y + 10, 12, 4);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 3, y + 10, 10, 1);
  ctx.fillRect(x + 3, y + 13, 10, 1);
  // Gold corner tassels
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 1, y + 13, 2, 2);
  ctx.fillRect(x + 13, y + 13, 2, 2);
}

/**
 * Station 1 (1..3, 2..3): Angled 35° Brass Refractor Telescope on 3-Legged Tripod + Star Chart Lectern
 */
function drawHorizonTelescopeStation(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const h = 2 * TILE_SIZE;
  drawPixelShadow(ctx, x + 13, y + h - 3, 10, 3);
  drawPixelShadow(ctx, x + 36, y + h - 3, 10, 3);

  // A) Left: 3-Legged Wooden & Brass Tripod holding 35° Angled Brass Refractor Telescope
  ctx.fillStyle = '#181425';
  // Left tripod leg
  for (let s = 0; s < 10; s++) {
    ctx.fillRect(x + 11 - Math.floor(s * 0.55), y + 15 + s, 3, 2);
  }
  // Center vertical leg
  ctx.fillRect(x + 13, y + 14, 3, 12);
  // Right tripod leg
  for (let s = 0; s < 10; s++) {
    ctx.fillRect(x + 15 + Math.floor(s * 0.55), y + 15 + s, 3, 2);
  }
  // Tripod mahogany wood fill + brass feet
  ctx.fillStyle = '#92400e';
  for (let s = 0; s < 9; s++) {
    ctx.fillRect(x + 12 - Math.floor(s * 0.55), y + 16 + s, 1, 1);
    ctx.fillRect(x + 16 + Math.floor(s * 0.55), y + 16 + s, 1, 1);
  }
  ctx.fillRect(x + 14, y + 15, 1, 9);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 6, y + 25, 2, 1);
  ctx.fillRect(x + 14, y + 26, 2, 1);
  ctx.fillRect(x + 21, y + 25, 2, 1);

  // Tilted Brass Barrel (top-left sapphire lens at x+5,y+4 -> eyepiece at x+22,y+15)
  const segs = 16;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const bx = Math.round(x + 6 + t * 15);
    const by = Math.round(y + 5 + t * 9);
    const rad = i < 4 ? 3 : i < 12 ? 2 : 1;
    ctx.fillStyle = '#181425';
    ctx.fillRect(bx - 1, by - rad - 1, 3, rad * 2 + 2);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(bx, by - rad, 2, rad * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(bx, by - rad, 2, rad);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(bx, by - rad, 1, 1);
  }
  // Sapphire Objective Lens (top-left) & Brass Eyepiece Cup (bottom-right)
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 4, y + 3, 3, 5);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(x + 4, y + 4, 2, 2);
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 21, y + 14, 3, 2);

  // B) Right: Carved Mahogany Star & Tide Chart Lectern (x+25..46)
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 25, y + 8, 21, h - 10);
  ctx.fillRect(x + 26, y + h - 2, 4, 2);
  ctx.fillRect(x + 41, y + h - 2, 4, 2);
  ctx.fillStyle = '#5c2d0c';
  ctx.fillRect(x + 26, y + h - 8, 19, 5);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 26, y + 9, 19, h - 17);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 34, y + h - 6, 3, 1);
  // Rolled Cream Chart + Blue West Sea + Glowing Brass Lamp
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 28, y + 10, 14, 10);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 29, y + 11, 9, 8);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 32, y + 13, 2, 2);
  ctx.fillRect(x + 35, y + 16, 2, 2);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(x + 40, y + 12, 2, 2);
}

/**
 * Station 2 (6..8, 2..3): Monumental Octagonal Fresnel Beacon Core & Crystal Prism Cupola
 */
function drawFresnelBeaconPedestal(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  drawPixelShadow(ctx, x + w / 2, y + h - 2, 22, 3);

  // Octagonal Ivory Stone & Navy Steel Lighthouse Plinth
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 5, y + 14, w - 10, h - 15);
  ctx.fillRect(x + 3, y + 17, w - 6, h - 20);
  // Base Tier Steel Plate & Brass Bolts
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 4, y + 21, w - 8, 9);
  ctx.fillStyle = '#475569';
  ctx.fillRect(x + 6, y + 22, w - 12, 6);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + 6, y + 15, w - 12, 7);
  // Recessed Analog Gauge & Ignition Lever on Front
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 20, y + 22, 8, 5);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x + 22, y + 23, 4, 3);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(x + 31, y + 23, 3, 3);
  // Gold Trim Band
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 4, y + 14, w - 8, 3);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 6, y + 15, w - 12, 1);

  // Protective Brass Gallery Rail & Stanchions
  ctx.fillStyle = '#facc15';
  for (const sx of [x + 6, x + 13, x + 33, x + w - 8]) {
    ctx.fillRect(sx, y + 10, 2, 5);
  }
  ctx.fillRect(x + 6, y + 10, w - 12, 1);

  // Multi-Faceted Fresnel Crystal Glass Dome (NOT a flat square!)
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 13, y, 22, 14);
  ctx.fillRect(x + 15, y - 2, 18, 2);
  // Faceted Prism Glass (ice cyan -> pure white -> golden core bands)
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(x + 14, y + 1, 20, 12);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(x + 16, y + 1, 16, 12);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x + 19, y + 3, 10, 8);
  // Stepped Fresnel Brass Diopter Rings
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 14, y + 4, 20, 1);
  ctx.fillRect(x + 14, y + 9, 20, 1);
  ctx.fillRect(x + 18, y + 1, 1, 12);
  ctx.fillRect(x + 29, y + 1, 1, 12);

  // Crimson-and-Copper Cupola Cap + Lightning Finial
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(x + 13, y - 2, 22, 3);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(x + 16, y - 3, 16, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 23, y - 5, 2, 3);
}

/**
 * Station 3 (11..13, 2..3): Beveled Silph/Olivine Aqua Sonar Radar Workstation with Twin Antennas
 */
function drawAquaSonarConsole(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  drawPixelShadow(ctx, x + w / 2, y + h - 2, 22, 3);

  // Twin Silver Radio Antennas rising at back top
  for (const ax of [x + 8, x + 38]) {
    ctx.fillStyle = '#181425';
    ctx.fillRect(ax - 1, y - 5, 3, 9);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(ax, y - 3, 1, 7);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(ax, y - 5, 1, 2);
  }

  // Beveled Console Housing + Control Keyboard Shelf
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 2, y + 3, w - 4, h - 5);
  ctx.fillRect(x + 3, y + h - 2, 5, 2);
  ctx.fillRect(x + w - 8, y + h - 2, 5, 2);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x + 3, y + 4, w - 6, 15);
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(x + 4, y + 5, w - 8, 13);
  // Sloped Steel Keyboard & Blinking Indicator Deck
  ctx.fillStyle = '#475569';
  ctx.fillRect(x + 3, y + 19, w - 6, 7);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 4, y + 20, w - 8, 4);
  // Keypad Buttons & Status LEDs
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(x + 6, y + 21, 3, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 11, y + 21, 3, 2);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 16, y + 21, 3, 2);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x + 24, y + 21, 18, 2);

  // Left: Stepped Circular Radar CRT Scope
  const sx = x + 6;
  const sy = y + 6;
  ctx.fillStyle = '#020617';
  ctx.fillRect(sx, sy, 18, 12);
  ctx.fillStyle = '#064e3b';
  ctx.fillRect(sx + 2, sy + 1, 14, 10);
  // Concentric Sonar Grid Crosshairs
  ctx.fillStyle = '#059669';
  ctx.fillRect(sx + 8, sy + 1, 1, 10);
  ctx.fillRect(sx + 2, sy + 5, 14, 1);

  // Right: Bathymetry Sonar Depth Monitor + Gold Chart Pins
  ctx.fillStyle = '#020617';
  ctx.fillRect(x + 26, y + 6, 17, 12);
  ctx.fillStyle = '#0c4a6e';
  ctx.fillRect(x + 27, y + 7, 15, 10);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 30, y + 9, 2, 2);
  ctx.fillRect(x + 37, y + 13, 2, 2);
}

/**
 * Station 4 (1..2, 7..8): Riveted Iron Tesla-Dynamo Generator with 3D Cylindrical Copper Coils
 */
function drawVoltDynamoCoils(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  drawPixelShadow(ctx, x + w / 2, y + h - 2, 14, 3);

  // Riveted Heavy Dark-Iron Transformer Plinth
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 2, y + 12, w - 4, h - 13);
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 3, y + 13, w - 6, h - 15);
  ctx.fillStyle = '#475569';
  ctx.fillRect(x + 4, y + 14, w - 8, 4);
  // Brass Corner Bolts & Analog Voltage Meter
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 4, y + 14, 1, 1);
  ctx.fillRect(x + w - 5, y + 14, 1, 1);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 5, y + 19, 6, 5);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 6, y + 20, 4, 3);

  // Twin Shaded Cylindrical Copper Coils + Gleaming Chrome Discharge Spheres
  for (const cx of [x + 5, x + 18]) {
    ctx.fillStyle = '#181425';
    ctx.fillRect(cx - 1, y, 10, 15);
    // Cylindrical Copper Shading (left dark -> mid -> warm -> highlight -> shadow)
    for (let ring = 0; ring < 3; ring++) {
      const ry = y + 5 + ring * 3;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(cx, ry, 8, 2);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(cx + 1, ry, 5, 2);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cx + 2, ry, 2, 2);
    }
    // Ceramic Insulator Collar & Shaded Sphere
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(cx + 1, y + 1, 6, 4);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(cx + 2, y + 1, 4, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx + 2, y + 1, 2, 2);
  }

  // Poké Ball Recharge Cradle + Health Charge Bar
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(x + 14, y + 16, 4, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 14, y + 18, 4, 2);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(x + 13, y + 22, 10, 2);
}

/**
 * Station 5 (12..13, 7..8): Carved Oak Keeper's Chest with Tilted Open Logbook, Feather Quill & Ship-in-Bottle
 */
function drawMaritimeLogbookChest(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  drawPixelShadow(ctx, x + w / 2, y + h - 2, 14, 3);

  // Carved Walnut & Gold-Strapped Keeper Desk
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 7);
  ctx.fillRect(x + 3, y + h - 2, 4, 2);
  ctx.fillRect(x + w - 7, y + h - 2, 4, 2);
  ctx.fillStyle = '#5c2d0c';
  ctx.fillRect(x + 3, y + h - 9, w - 6, 6);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 3, y + 6, w - 6, h - 15);
  // Gold Trunk Corner Straps & Brass Clasp
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 3, y + 16, w - 6, 2);
  ctx.fillRect(x + 14, y + 15, 4, 4);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + 4, y + 18, 2, 6);
  ctx.fillRect(x + w - 6, y + 18, 2, 6);

  // Open Leather-Bound Logbook with Cream Pages, Ink Lines & Feather Quill
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(x + 4, y + 7, 13, 8);
  ctx.fillStyle = '#fefce8';
  ctx.fillRect(x + 5, y + 8, 5, 6);
  ctx.fillRect(x + 11, y + 8, 5, 6);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 6, y + 10, 3, 1);
  ctx.fillRect(x + 12, y + 10, 3, 1);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(x + 12, y + 12, 2, 2);
  // White Feather Quill
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 16, y + 4, 2, 3);
  ctx.fillRect(x + 15, y + 7, 1, 2);

  // Glass Ship-in-a-Bottle on Right Side
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 19, y + 8, 10, 6);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(x + 20, y + 9, 8, 4);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 22, y + 11, 4, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 23, y + 9, 2, 2);
}

/**
 * Tall 2.5D Potted Olivine Coastal Palm (1,10 & 13,10)
 */
function drawCoastalPalmPlanter(ctx: CanvasRenderingContext2D, x: number, y: number) {
  drawPixelShadow(ctx, x + 8, y + 13, 6, 2);
  // Ornate Terracotta Pot with Brass Rim
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 4, y + 7, 8, 7);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 5, y + 9, 6, 4);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 4, y + 8, 8, 1);
  // Trunk stem
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 7, y + 3, 2, 5);
  // Cascading Lush Emerald Palm Canopy (extending crisply upward for 2.5D height)
  ctx.fillStyle = '#14532d';
  ctx.fillRect(x + 1, y, 14, 5);
  ctx.fillRect(x + 3, y - 4, 10, 5);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(x + 2, y, 12, 4);
  ctx.fillRect(x + 4, y - 3, 8, 4);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(x + 3, y - 2, 4, 2);
  ctx.fillRect(x + 9, y, 4, 2);
}

// High-Detail Gen 4 HGSS Olivine Gym Leader Jasmine Sprite Matrix (20x21)
const JASMINE_PALETTE: Record<string, string> = {
  K: '#181425',
  H: '#6b3e26',
  h: '#9c603e',
  S: '#ffd6bd',
  s: '#e2a882',
  W: '#fffdf5',
  w: '#e2e8f0',
  G: '#f59e0b',
  g: '#fde047',
  B: '#334155',
  e: '#ffffff',
};

const JASMINE_MATRIX: string[] = [
  '......KKKKKKKK......',
  '....KKHHHHHHHHKK....',
  '...KHHhhHHHHhhHHK...',
  '.KKgKHHHHHHHHHHKgKK.',
  'KGGgKHSSSSSSSSHKgGGK',
  '.KKgKHSSeKSSKeSHKgKK',
  '....KHSSeKSSKeSHK...',
  '....KHSSSSSSSSSHK...',
  '.....KssKKKKssK.....',
  '....KKWWWWWWWWKK....',
  '...KWWWWgGGgWWWWK...',
  '..KSWWWWWWWWWWWWSK..',
  '..KsKWWWWWWWWWWKsK..',
  '...KKWWWWWWWWWWKK...',
  '...KwwwwwwwwwwwwK...',
  '...KWWWWWWWWWWWWK...',
  '...KWWWWwwwwWWWWK...',
  '....KKKKKKKKKKKK....',
  '.....KSSK..KSSK.....',
  '.....KBBK..KBBK.....',
  '.....KKK....KKK.....',
];

function drawJasmineCharacter(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number) {
  const bob = Math.sin(tick * 0.08) * 0.55;
  const destX = x - 2;
  const destY = Math.round(y - 6 + bob);

  ctx.save();
  drawPixelShadow(ctx, x + 8, y + 14, 7, 3);
  drawPixelMatrix(ctx, JASMINE_MATRIX, JASMINE_PALETTE, destX, destY, 1, false);
  ctx.restore();

  if (Math.floor(tick / 45) % 3 === 0) {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(destX + 18, destY, 2, 2);
    ctx.fillRect(destX + 19, destY - 1, 1, 4);
  }
}

// High-Detail 2-Frame HGSS Amphy (Ampharos) Sprite Matrix (18x20)
const AMPHY_PALETTE: Record<string, string> = {
  K: '#1e1b2e',
  Y: '#fde047',
  y: '#eab308',
  B: '#fffbeb',
  S: '#1e293b',
  R: '#ef4444',
  r: '#fca5a5',
};

const AMPHY_FRAMES: string[][] = [
  [
    '......KKKKKK......',
    '.....KRRRRRRK.....',
    '....KYYRRrRYYK....',
    '...KKYYYYYYYYKK...',
    '..KSSYKeKKKeKYSSK.',
    '..KSSYYYYYYYYSSK..',
    '...KKKBBBBBBKKK...',
    '.....KYYYYYYK.....',
    '....KYYSSSSYYK....',
    '...KYYBBBBBBYYK...',
    '..KYYBBBBBBBBYYK..',
    '..KYKYYYYYYYYKYK..',
    '...K.KYYYYYYK.K...',
    '.....KySSSSyK.....',
    '....KYYY..YYYK.KK.',
    '...KYYY....YYKKRRK',
    '...KKKK....KKKKKK.',
    '..................',
  ],
  [
    '......KKKKKK......',
    '.....KRRrrRRK.....',
    '....KYYRRRRYYK....',
    '...KKYYYYYYYYKK...',
    '..KSSYKeKKKeKYSSK.',
    '..KSSYYYYYYYYSSK..',
    '...KKKBBBBBBKKK...',
    '..KK.KYYYYYYK.KK..',
    '.KYK.KYSSSSYK.KYK.',
    '..KKYYBBBBBBYYKK..',
    '....KYYBBBBYYK....',
    '....KYYYYYYYYK....',
    '.....KySSSSyK.....',
    '....KYYY..YYYK.KK.',
    '...KYYY....YYKKrrK',
    '...KKKK....KKKKKK.',
    '..................',
    '..................',
  ],
];

function drawBeaconAmphy(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tick: number,
  lit: boolean,
  happy: boolean
) {
  const cx = x + 8;
  const bob = Math.sin(tick * (happy ? 0.25 : 0.09)) * (happy ? 1.8 : 0.8);
  const frameIdx = happy && Math.floor(tick / 10) % 2 === 1 ? 1 : 0;

  ctx.save();
  drawPixelMatrix(ctx, AMPHY_FRAMES[frameIdx], AMPHY_PALETTE, x - 1, Math.round(y - 5 + bob), 1, false);

  const blink = lit ? (Math.floor(tick / 12) % 2 === 0 ? 1 : 0) : 0;
  if (lit || blink) {
    ctx.fillStyle = 'rgba(250, 204, 21, 0.45)';
    ctx.fillRect(cx - 4, Math.round(y - 7 + bob), 6, 5);
  }
  if (happy && Math.floor(tick / 12) % 2 === 0) {
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(cx + 5, y - 8, 2, 2);
    ctx.fillRect(cx + 8, y - 8, 2, 2);
    ctx.fillRect(cx + 6, y - 6, 3, 2);
  }
  ctx.restore();
}

/** Render Olivine Keeper Jasmine's crisp 16-bit portrait into a DS UI canvas. */
export function renderJasminePortrait(canvas: HTMLCanvasElement, frame = 0) {
  const size = 44;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(0, 30, size, 14);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(0, 29, size, 2);

  const bob = Math.abs(frame) % 2 === 1 ? 1 : 0;
  drawPixelMatrix(ctx, JASMINE_MATRIX, JASMINE_PALETTE, 2, 1 + bob, 2, false);
}

/** Render Amphy the Beacon Ampharos portrait into a DS UI canvas. */
export function renderAmphyPortrait(canvas: HTMLCanvasElement, frame = 0) {
  const size = 44;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  ctx.fillStyle = '#991b1b';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, 0, size, 28);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 28, size, 2);

  const f = Math.abs(frame) % AMPHY_FRAMES.length;
  drawPixelMatrix(ctx, AMPHY_FRAMES[f], AMPHY_PALETTE, 4, 4 - f, 2, false);
}

export function renderLighthouseAnimations(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator
) {
  const isLit = lighthouseVisualState.lit || isLighthouseBeaconLit();
  const mode = lighthouseVisualState.beamMode;

  // 1. Live Ocean Waves, S.S. Aqua Ferry + Steam & Wingull in Upper Panorama Glass (above labels)
  const waveShift = Math.floor((tick * 0.08) % 10);
  const boatBob = Math.floor(tick / 18) % 2;

  for (const wx of [LEFT_WIN_X, RIGHT_WIN_X]) {
    ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.fillRect(wx + 4 + waveShift, WIN_Y + 12, 6, 1);
    ctx.fillRect(wx + 24 - waveShift, WIN_Y + 14, 6, 1);
  }
  // Tiny bobbing S.S. Aqua ferry in left panoramic window
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(LEFT_WIN_X + 24, WIN_Y + 9 + boatBob, 10, 3);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(LEFT_WIN_X + 25, WIN_Y + 11 + boatBob, 8, 1);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillRect(LEFT_WIN_X + 28, WIN_Y + 6 + (Math.floor(tick / 10) % 2), 2, 2);

  // Soaring Wingull silhouette across right panoramic window sky
  const gullX = RIGHT_WIN_X + 5 + (Math.floor(tick * 0.16) % 26);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(gullX, WIN_Y + 5 + (Math.floor(tick / 10) % 2), 3, 1);
  ctx.fillRect(gullX + 1, WIN_Y + 6, 1, 1);

  // Window mullions re-stamped cleanly
  for (const wx of [LEFT_WIN_X, RIGHT_WIN_X]) {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(wx + 20, WIN_Y + 2, 2, 15);
    ctx.fillRect(wx + 2, WIN_Y + 10, WIN_W - 4, 2);
  }

  // Flowing Golden Energy Pips along Recessed Brass Power Conduit when Beacon is Lit
  if (isLit) {
    const phase = Math.floor((tick * 0.5) % 48);
    ctx.fillStyle = '#fef08a';
    if (phase < 18) {
      ctx.fillRect(3 * TILE_SIZE + 2 + phase, 7 * TILE_SIZE + 7, 3, 2);
    } else if (phase < 40) {
      ctx.fillRect(4 * TILE_SIZE + 8, 7 * TILE_SIZE + 7 - (phase - 18) * 2, 2, 3);
    } else {
      ctx.fillRect(4 * TILE_SIZE + 8 + (phase - 40) * 3, 3 * TILE_SIZE + 12, 3, 2);
    }
  }

  // 2. Dual Rotating Fresnel Searchlight Cones Across Deck Floor (x: 7.5, y: 2.5)
  const bx = 7.5 * TILE_SIZE;
  const by = 2 * TILE_SIZE + 8;
  const paletteByMode: Record<LighthouseBeamMode, { core: string; cone: string; edge: string }> = {
    golden: {
      core: '#fde047',
      cone: 'rgba(254, 240, 138, 0.25)',
      edge: 'rgba(250, 204, 21, 0)',
    },
    aurora: {
      core: '#38bdf8',
      cone: 'rgba(56, 189, 248, 0.24)',
      edge: 'rgba(52, 211, 153, 0)',
    },
    foghorn: {
      core: '#fb923c',
      cone: 'rgba(251, 146, 60, 0.25)',
      edge: 'rgba(239, 68, 68, 0)',
    },
  };
  const beamStyle = paletteByMode[mode] || paletteByMode.golden;

  if (isLit) {
    const baseAngle = Math.PI * 0.5 + Math.sin(tick * 0.032) * 0.85;
    const len = 84;
    const spread = 0.26;

    ctx.save();
    for (const a of [baseAngle, baseAngle + Math.PI * 0.28]) {
      const grad = ctx.createRadialGradient(bx, by, 4, bx, by, len);
      grad.addColorStop(0, beamStyle.cone);
      grad.addColorStop(0.55, beamStyle.cone);
      grad.addColorStop(1, beamStyle.edge);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a - spread) * len, by + Math.sin(a - spread) * len);
      ctx.lineTo(bx + Math.cos(a + spread) * len, by + Math.sin(a + spread) * len);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = beamStyle.core;
    ctx.fillRect(bx - 5, by - 4, 10, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx - 2, by - 2, 4, 4);
    ctx.restore();
  } else {
    const emberAlpha = 0.35 + 0.3 * Math.sin(tick * 0.14);
    ctx.save();
    ctx.fillStyle = `rgba(245, 158, 11, ${emberAlpha.toFixed(2)})`;
    ctx.fillRect(bx - 4, by - 4, 8, 8);
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(bx - 1, by - 1, 2, 2);
    ctx.restore();
  }

  // Live Signal Lamp Morse Flash on Fresnel Core
  if (signalLampFlash && Date.now() < signalLampFlash.until) {
    ctx.save();
    ctx.fillStyle = signalLampFlash.color;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(bx - 10, by - 8, 20, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx - 4, by - 3, 8, 6);
    ctx.restore();
  }

  // 3. Bespoke Keeper Jasmine at (5, 3) & Amphy at (9, 3)
  drawJasmineCharacter(ctx, 5 * TILE_SIZE, 3 * TILE_SIZE, tick);
  const amphyHappy = Date.now() < amphyHappyUntil || lighthouseVisualState.amphyCared;
  drawBeaconAmphy(ctx, 9 * TILE_SIZE, 3 * TILE_SIZE, tick, isLit, amphyHappy);

  // 4. Coast Guard PMD Samurott at (9, 7) with Stepped Shadow
  const smCx = 9 * TILE_SIZE + 8;
  const smCy = 7 * TILE_SIZE + 11;
  ctx.save();
  drawPixelShadow(ctx, smCx, smCy + 4, 9, 3);
  const drewSamurott = pmdAnimator?.draw(ctx, 'samurott', 'idle', 'down', smCx, smCy, tick, 0.72);
  if (!drewSamurott) {
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(smCx - 4, smCy - 8, 8, 8);
  }
  ctx.restore();

  // 5. Aqua Sonar CRT Pixel Sweep & Animated Bathymetry Wave (11..13, 2..3)
  const sonarCx = 11 * TILE_SIZE + 15;
  const sonarCy = 2 * TILE_SIZE + 12;
  const sweepStep = Math.floor((tick / 4) % 8);
  const sweepDx = [0, 4, 6, 4, 0, -4, -6, -4][sweepStep];
  const sweepDy = [-4, -3, 0, 3, 4, 3, 0, -3][sweepStep];
  ctx.fillStyle = isLit ? '#4ade80' : '#38bdf8';
  ctx.fillRect(sonarCx, sonarCy, 1, 1);
  ctx.fillRect(sonarCx + Math.round(sweepDx / 2), sonarCy + Math.round(sweepDy / 2), 1, 1);
  ctx.fillRect(sonarCx + sweepDx, sonarCy + sweepDy, 1, 1);
  if (Math.floor(tick / 16) % 2 === 0) {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(sonarCx - 4, sonarCy - 2, 2, 2);
    ctx.fillRect(sonarCx + 3, sonarCy + 2, 2, 2);
  }
  // Scrolling bathymetry wave line inside right monitor
  for (let wx = 0; wx < 13; wx += 2) {
    const wy = 2 * TILE_SIZE + 11 + Math.round(Math.sin(tick * 0.16 + wx * 0.6) * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(11 * TILE_SIZE + 28 + wx, wy, 2, 1);
  }

  // 6. Dynamo Volt Coil Electric Arc Lightning Bolt between Chrome Spheres (1..2, 7..8)
  if (Math.floor(tick / 5) % 3 !== 0) {
    const zig = Math.floor(tick / 3) % 2;
    ctx.fillStyle = '#fde047';
    ctx.fillRect(1 * TILE_SIZE + 11, 7 * TILE_SIZE + 2 + zig, 4, 1);
    ctx.fillRect(1 * TILE_SIZE + 14, 7 * TILE_SIZE + 3 - zig, 5, 1);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(1 * TILE_SIZE + 12, 7 * TILE_SIZE + 3, 5, 1);
  }

  // 7. Highlight Bracket Synced with Active Tab / Clicked Station
  if (highlightedLighthousePropId) {
    const hi = LIGHTHOUSE_PROPS.find((p) => p.id === highlightedLighthousePropId);
    if (hi) {
      const pulse = 0.65 + 0.35 * Math.sin(tick * 0.14);
      const isNpc = hi.id === 'keeper-jasmine' || hi.id === 'beacon-amphy' || hi.id === 'coast-samurott';
      const bxHi = hi.x * TILE_SIZE - 2;
      const byHi = hi.y * TILE_SIZE - (isNpc ? 8 : 2);
      const bwHi = hi.w * TILE_SIZE + 4;
      const bhHi = hi.h * TILE_SIZE + (isNpc ? 10 : 4);
      const arrowBob = Math.round(Math.sin(tick * 0.16) * 1.5);

      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#fde047';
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
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cxArrow - 3, ayArrow - 1, 7, 2);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cxArrow - 2, ayArrow, 5, 2);
      ctx.fillRect(cxArrow - 1, ayArrow + 2, 3, 2);
      ctx.fillRect(cxArrow, ayArrow + 4, 1, 1);
      ctx.restore();
    }
  }

  // 8. Burst Sparkle Particles
  if (lighthouseParticles.length > 0) {
    ctx.save();
    for (let i = lighthouseParticles.length - 1; i >= 0; i--) {
      const pt = lighthouseParticles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.035;
      pt.life--;
      if (pt.life <= 0) {
        lighthouseParticles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.min(1, pt.life / 12);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.restore();
  }

  // 9. Floating Celebration Text
  if (activeLighthouseFx) {
    const elapsed = performance.now() - activeLighthouseFx.startTick;
    if (elapsed < 2400) {
      const progress = elapsed / 2400;
      const floatY = activeLighthouseFx.y - progress * 18;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - progress * 0.85);
      drawPixelText(ctx, activeLighthouseFx.text, activeLighthouseFx.x, floatY, activeLighthouseFx.color, 1, 'center', '#181425');
      ctx.restore();
    } else {
      activeLighthouseFx = null;
    }
  }
}
