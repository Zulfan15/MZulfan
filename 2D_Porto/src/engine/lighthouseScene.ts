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
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=0: Olivine Tower Masonry & Sea Windows
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=1: Ocean Windows, Sconces & GLITTER BEACON Plaque
  1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1, // Y=2: Horizon Telescope(1..3,2..3) | Fresnel Beacon(6..8,2..3) | Aqua Sonar(11..13,2..3)
  1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, // Y=3: Telescope | Keeper Jasmine(5,3) | Beacon Pedestal(6..8,3) | Amphy(9,3) | Aqua Sonar
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=4: Wide Upper Deck Promenade
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=5: Compass Rose Rug
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=6: Compass Rose Rug
  1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, // Y=7: Volt Dynamo Coils(1..2,7..8) | PMD Samurott(9,7) | Maritime Logbook(12..13,7..8)
  1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, // Y=8: Volt Dynamo Coils(1..2,7..8) | Open Floor | Maritime Logbook(12..13,7..8)
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=9: South Promenade
  1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, // Y=10: Lifebuoy Bollards(1,10 & 13,10) + Spawn(7,10)
  1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, // Y=11: South Wall + Stairwell Exit Mat(7,11)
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
    amphyHappyUntil = Date.now() + 2400;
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

export function createLighthouseBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = LIGHTHOUSE_COLS * TILE_SIZE;
  canvas.height = LIGHTHOUSE_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;

  // 1. Warm Olivine Teak-Oak Maritime Planks + Brass Deck Rivets
  for (let y = 0; y < LIGHTHOUSE_ROWS; y++) {
    for (let x = 0; x < LIGHTHOUSE_COLS; x++) {
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const isAlt = (x + y) % 2 === 0;
      ctx.fillStyle = isAlt ? '#ba854d' : '#ad7740';
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

      // Horizontal deck seams & staggered plank joints
      ctx.fillStyle = '#7e4e24';
      ctx.fillRect(px, py + 7, TILE_SIZE, 1);
      ctx.fillRect(px, py + 15, TILE_SIZE, 1);
      ctx.fillRect(px + (isAlt ? 5 : 11), py, 1, 7);
      ctx.fillRect(px + (isAlt ? 12 : 4), py + 8, 1, 7);

      // Sunlit oak grain highlights & brass pins
      ctx.fillStyle = 'rgba(255, 245, 214, 0.14)';
      if ((x * 2 + y) % 3 === 0) ctx.fillRect(px + 2, py + 2, 6, 1);
      if ((x + y * 3) % 4 === 0) ctx.fillRect(px + 7, py + 10, 5, 1);
      if ((x + y) % 4 === 0) {
        ctx.fillStyle = '#eab308';
        ctx.fillRect(px + 1, py + 5, 1, 1);
      }
    }
  }

  // 2. Central Nautical Navy & Gold Compass Rose Carpet (x: 4..10, y: 4..8)
  const rugCx = 7.5 * TILE_SIZE;
  const rugCy = 6.2 * TILE_SIZE;
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(rugCx, rugCy, 45, 31, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#991b1b';
  ctx.beginPath();
  ctx.ellipse(rugCx, rugCy, 43, 29, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath();
  ctx.ellipse(rugCx, rugCy, 39, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(rugCx, rugCy, 37, 23, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 8-Point Golden Compass Star & Cardinal Ticks
  ctx.fillStyle = '#facc15';
  ctx.fillRect(rugCx - 1, rugCy - 15, 2, 30);
  ctx.fillRect(rugCx - 17, rugCy - 1, 34, 2);
  for (let d = 2; d <= 9; d++) {
    ctx.fillStyle = d < 6 ? '#fde047' : '#ca8a04';
    ctx.fillRect(rugCx - d, rugCy - d, 1, 1);
    ctx.fillRect(rugCx + d - 1, rugCy - d, 1, 1);
    ctx.fillRect(rugCx - d, rugCy + d - 1, 1, 1);
    ctx.fillRect(rugCx + d - 1, rugCy + d - 1, 1, 1);
  }
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(rugCx - 3, rugCy - 3, 6, 6);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(rugCx - 1, rugCy - 1, 2, 2);

  // Crimson & Gold Maritime Runner to Spiral Stairwell Exit (x: 7, y: 8..10)
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(7 * TILE_SIZE + 1, 8 * TILE_SIZE + 8, TILE_SIZE - 2, 2.5 * TILE_SIZE);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(7 * TILE_SIZE + 3, 8 * TILE_SIZE + 8, TILE_SIZE - 6, 2.5 * TILE_SIZE);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(7 * TILE_SIZE + 2, 8 * TILE_SIZE + 8, 1, 2.5 * TILE_SIZE);
  ctx.fillRect(7 * TILE_SIZE + TILE_SIZE - 3, 8 * TILE_SIZE + 8, 1, 2.5 * TILE_SIZE);

  // 3. Olivine Red-and-Cream Striped Lighthouse Masonry Wall (Y=0..1)
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, 0, LIGHTHOUSE_COLS * TILE_SIZE, 2 * TILE_SIZE);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, LIGHTHOUSE_COLS * TILE_SIZE, 5);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 5, LIGHTHOUSE_COLS * TILE_SIZE, 2);
  // Alternating vertical Olivine crimson structural pilasters
  for (const pilX of [TILE_SIZE - 2, 4 * TILE_SIZE + 2, 10 * TILE_SIZE + 4, (LIGHTHOUSE_COLS - 1) * TILE_SIZE - 2]) {
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(pilX, 5, 4, 2 * TILE_SIZE - 9);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(pilX, 5, 4, 2);
  }
  // Brass cornice & lower wainscoting rail
  ctx.fillStyle = '#92400e';
  ctx.fillRect(0, 2 * TILE_SIZE - 5, LIGHTHOUSE_COLS * TILE_SIZE, 5);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 2 * TILE_SIZE - 5, LIGHTHOUSE_COLS * TILE_SIZE, 1);

  // Side & South Masonry Walls
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, TILE_SIZE, LIGHTHOUSE_ROWS * TILE_SIZE);
  ctx.fillRect((LIGHTHOUSE_COLS - 1) * TILE_SIZE, 0, TILE_SIZE, LIGHTHOUSE_ROWS * TILE_SIZE);
  ctx.fillRect(0, (LIGHTHOUSE_ROWS - 1) * TILE_SIZE, LIGHTHOUSE_COLS * TILE_SIZE, TILE_SIZE);
  // Inner Brass Bulkhead Trim + Rivets
  ctx.fillStyle = '#b45309';
  ctx.fillRect(TILE_SIZE - 2, 2 * TILE_SIZE, 2, (LIGHTHOUSE_ROWS - 3) * TILE_SIZE);
  ctx.fillRect((LIGHTHOUSE_COLS - 1) * TILE_SIZE, 2 * TILE_SIZE, 2, (LIGHTHOUSE_ROWS - 3) * TILE_SIZE);

  // Ambient Wall Occlusion Shadows
  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, (LIGHTHOUSE_COLS - 2) * TILE_SIZE, 4);
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, 3, (LIGHTHOUSE_ROWS - 3) * TILE_SIZE);

  // 4. Ornate Wide Center Brass Plaque: GLITTER BEACON (centered cleanly at 7.5 * TILE_SIZE!)
  const signW = 6 * TILE_SIZE;
  const signX = Math.round(7.5 * TILE_SIZE - signW / 2);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(signX - 1, 7, signW + 2, 16);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(signX, 8, signW, 14);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(signX + 1, 9, 2, 2);
  ctx.fillRect(signX + signW - 3, 9, 2, 2);
  ctx.fillRect(signX + 1, 19, 2, 2);
  ctx.fillRect(signX + signW - 3, 19, 2, 2);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(signX + 4, 10, signW - 8, 10);
  drawPixelText(ctx, 'GLITTER BEACON', 7.5 * TILE_SIZE, 12, '#fde047', 1, 'center', '#0f172a');

  // Warm Brass Wall Sconces flanking the Plaque
  for (const sx of [signX - 6, signX + signW + 4]) {
    ctx.fillStyle = '#92400e';
    ctx.fillRect(sx, 12, 3, 7);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(sx, 10, 3, 3);
  }

  // 5. Two Detailed Arched West Sea Lookout Windows
  drawLighthouseWindow(ctx, 1 * TILE_SIZE + 8, 5);
  drawLighthouseWindow(ctx, 11 * TILE_SIZE + 8, 5);

  // 6. Stations
  drawHorizonTelescopeStation(ctx, 1 * TILE_SIZE, 2 * TILE_SIZE);
  drawFresnelBeaconPedestal(ctx, 6 * TILE_SIZE, 2 * TILE_SIZE);
  drawAquaSonarConsole(ctx, 11 * TILE_SIZE, 2 * TILE_SIZE);
  drawVoltDynamoCoils(ctx, 1 * TILE_SIZE, 7 * TILE_SIZE);
  drawMaritimeLogbookChest(ctx, 12 * TILE_SIZE, 7 * TILE_SIZE);

  // Corner Lifebuoy Bollards at (1, 10) & (13, 10)
  drawBuoyPlanter(ctx, 1 * TILE_SIZE, 10 * TILE_SIZE);
  drawBuoyPlanter(ctx, 13 * TILE_SIZE, 10 * TILE_SIZE);

  // South Brass Spiral Stairwell Exit Landing at (7, 11)
  const ex = 7 * TILE_SIZE;
  const ey = 11 * TILE_SIZE;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(ex - 2, ey, TILE_SIZE + 4, TILE_SIZE);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(ex, ey + 1, TILE_SIZE, TILE_SIZE - 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(ex + 1, ey + 2, TILE_SIZE - 2, 2);
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(ex + 1, ey + 5, TILE_SIZE - 2, 9);
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 7, '#fef08a', 1, 'center', '#0f172a');

  return canvas;
}

function drawLighthouseWindow(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 36;
  const h = 21;
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x - 2, y - 1, w + 4, h + 3);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x - 1, y, w + 2, h + 1);
  // Crisp Coastal Sky & Sunset Horizon + West Ocean Base
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(x + 1, y + 2, w - 2, 7);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(x + 1, y + 9, w - 2, 3);
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(x + 1, y + 12, w - 2, 8);
  // Tiny distant Whirl Isles silhouette on the horizon
  ctx.fillStyle = '#0c4a6e';
  ctx.fillRect(x + 7, y + 10, 8, 2);
  ctx.fillRect(x + 9, y + 9, 4, 1);
  // Wooden Window Mullions
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + w / 2 - 1, y + 1, 2, h - 1);
  ctx.fillRect(x + 1, y + 11, w - 2, 2);
}

function drawHorizonTelescopeStation(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(x + 3, y + h - 4, w - 6, 4);

  // Brass & Mahogany Observatory Desk
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x + 2, y + 6, w - 4, h - 8);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 3, y + 7, w - 6, h - 10);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 3, y + h - 7, w - 6, 3);

  // Ornate Brass Refractor Telescope on Tripod
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 14, y + 12, 2, 13);
  ctx.fillRect(x + 9, y + 21, 3, 5);
  ctx.fillRect(x + 18, y + 21, 3, 5);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(x + 6, y + 5, 18, 5);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 7, y + 6, 15, 2);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 5, y + 5, 2, 5);

  // Illuminated Nautical Star & Tide Chart Lectern
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 28, y + 10, 15, 12);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 30, y + 12, 11, 8);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 32, y + 14, 2, 2);
  ctx.fillRect(x + 37, y + 16, 2, 2);
}

function drawFresnelBeaconPedestal(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Octagonal Carved Stone & Riveted Brass Lighthouse Plinth
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x + 4, y + 14, w - 8, h - 16);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + 6, y + 15, w - 12, h - 18);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 5, y + 14, w - 10, 4);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 8, y + 15, w - 16, 1);

  // Fresnel Glass Prism Housing (center top)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 13, y + 1, 22, 15);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x + 14, y + 2, 20, 13);
  // Concentric brass prism ribs
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 14, y + 5, 20, 1);
  ctx.fillRect(x + 14, y + 10, 20, 1);
  ctx.fillRect(x + 19, y + 2, 1, 13);
  ctx.fillRect(x + 28, y + 2, 1, 13);
  // Brass Cupola Finial Cap
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 12, y, 24, 3);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 22, y - 1, 4, 2);
}

function drawAquaSonarConsole(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Navy & Brushed Steel Sonar Command Desk
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + 2, y + 4, w - 4, h - 6);
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(x + 3, y + 5, w - 6, h - 8);
  ctx.fillStyle = '#475569';
  ctx.fillRect(x + 3, y + h - 8, w - 6, 5);

  // Left Deep-Sea Sonar CRT Bezel with Concentric Ring
  ctx.fillStyle = '#020617';
  ctx.fillRect(x + 5, y + 7, 19, 14);
  ctx.fillStyle = '#064e3b';
  ctx.fillRect(x + 6, y + 8, 17, 12);
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 9, y + 10, 11, 8);

  // Right Bathymetry Scroll & Brass Compass Dials
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 27, y + 8, 15, 11);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(x + 28, y + 9, 13, 9);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 32, y + 12, 2, 2);
  ctx.fillRect(x + 37, y + 15, 2, 2);
}

function drawVoltDynamoCoils(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Heavy Brushed-Steel Transformer Deck
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x + 2, y + 6, w - 4, h - 8);
  ctx.fillStyle = '#475569';
  ctx.fillRect(x + 3, y + 7, w - 6, h - 10);

  // Twin Copper Capacitor Coils with Ceramic Rings
  for (const cx of [x + 6, x + 18]) {
    ctx.fillStyle = '#92400e';
    ctx.fillRect(cx, y + 4, 8, 15);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(cx + 1, y + 6, 6, 2);
    ctx.fillRect(cx + 1, y + 10, 6, 2);
    ctx.fillRect(cx + 1, y + 14, 6, 2);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(cx + 1, y + 2, 6, 3);
  }
  // Poké Ball Recharge Cradle + Green Health LED Bar
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(x + 6, y + h - 7, w - 12, 2);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(x + 14, y + 19, 4, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 14, y + 21, 4, 2);
}

function drawMaritimeLogbookChest(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Polished Oak Captain's Sea Chest & Ledger Desk
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 7);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 3, y + 6, w - 6, h - 9);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(x + 3, y + 15, w - 6, 2);

  // Open Parchment Logbook + Brass Lock + Mini Poké-Ship-in-Bottle
  ctx.fillStyle = '#fefce8';
  ctx.fillRect(x + 5, y + 7, 11, 7);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 10, y + 7, 1, 7);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(x + 19, y + 7, 9, 5);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 21, y + 9, 5, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 15, y + 15, 2, 3);
}

function drawBuoyPlanter(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + 3, y + 11, 10, 4);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 3, y + 7, 10, 7);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(x + 2, y + 2, 12, 6);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(x + 4, y + 1, 8, 4);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(x + 5, y + 9, 6, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 7, y + 9, 2, 3);
}

// Authentic Gen 4 HGSS Olivine Gym Leader Jasmine Pixel Matrix (chestnut buns + ivory dress + amber ribbon)
const JASMINE_PALETTE: Record<string, string> = {
  K: '#181425',
  H: '#7c4a2d',
  h: '#a1623b',
  S: '#ffd6bd',
  s: '#e2a882',
  W: '#fffdf5',
  w: '#e2e8f0',
  G: '#f59e0b',
  B: '#334155',
  P: '#fb7185',
};

const JASMINE_MATRIX: string[] = [
  '.....KKKKKKK.....',
  '...KKHHHHHHHKK...',
  '..KHHhhHHHhhHHK..',
  '.KGGHHHHHHHHHGGK.',
  '.KGGHSSSSSSSHGGK.',
  '..KKHSSKSSKSSHKK.',
  '....KSSSSSSSK....',
  '....KssKKKssK....',
  '...KKWWWWWWWKK...',
  '..KWWWWGGGWWWWK..',
  '..KSWWWWWWWWWSK..',
  '..KsKWWWWWWWKsk..',
  '...KKWWWWWWWKK...',
  '...KwwwwwwwwwK...',
  '...KWWWWWWWWWK...',
  '...KwwwwwwwwwK...',
  '....KKKKKKKKK....',
  '.....KSK.KSK.....',
  '.....KBK.KBK.....',
];

function drawJasmineCharacter(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number) {
  const bob = Math.sin(tick * 0.08) * 0.6;
  const destX = x - 1;
  const destY = Math.round(y - 4 + bob);

  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(x + 8, y + 14, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  drawPixelMatrix(ctx, JASMINE_MATRIX, JASMINE_PALETTE, destX, destY, 1, false);
  ctx.restore();

  if (Math.floor(tick / 45) % 3 === 0) {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(destX + 16, destY, 2, 2);
    ctx.fillRect(destX + 17, destY - 1, 1, 4);
  }
}

const AMPHY_PALETTE: Record<string, string> = {
  K: '#1e1b2e',
  Y: '#fde047',
  y: '#eab308',
  B: '#fef9c3',
  S: '#1e293b',
  R: '#ef4444',
  r: '#fca5a5',
};

const AMPHY_MATRIX: string[] = [
  '.....KKKK.......',
  '....KRRRRK......',
  '...KYYRrrYK.....',
  '...KYYYYYYK.....',
  '..KSSYKKYSSK....',
  '.KSSYYYYYYSSK...',
  '..KKKBBBBKKK....',
  '....KYYYYK......',
  '...KYBBBBYK.....',
  '..KYYBBBBYYK....',
  '..K.KYYYYK.K....',
  '....KySSyK......',
  '...KYY..YYK.....',
  '...KKK..KKK.....',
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
  const cy = y + 11;
  const bob = Math.sin(tick * (happy ? 0.25 : 0.09)) * (happy ? 1.8 : 0.8);

  // Ornate Crimson Velvet & Gold-Piped Cushion
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, 8.5, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#991b1b';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 3, 7.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lit ? '#fde047' : '#f59e0b';
  ctx.lineWidth = 1;
  ctx.stroke();

  drawPixelMatrix(ctx, AMPHY_MATRIX, AMPHY_PALETTE, x, Math.round(y - 3 + bob), 1, false);

  // Pulsing Red/Gold Forehead & Tail Beacon Glow
  const orbAlpha = lit ? 0.55 + 0.35 * Math.sin(tick * 0.14) : 0.22 + 0.15 * Math.sin(tick * 0.08);
  ctx.fillStyle = `rgba(250, 204, 21, ${orbAlpha.toFixed(2)})`;
  ctx.beginPath();
  ctx.arc(cx, Math.round(y - 1 + bob), lit ? 6.5 : 3.5, 0, Math.PI * 2);
  ctx.fill();
  if (happy && Math.floor(tick / 12) % 2 === 0) {
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(cx + 6, y - 5, 2, 2);
  }
  ctx.restore();
}

export function renderLighthouseAnimations(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator
) {
  const isLit = lighthouseVisualState.lit || isLighthouseBeaconLit();
  const mode = lighthouseVisualState.beamMode;

  // 1. Live West Sea Waves inside Both Panorama Windows
  for (const wx of [1 * TILE_SIZE + 8, 11 * TILE_SIZE + 8]) {
    const wy = 5;
    const waveShift = Math.floor((tick * 0.08) % 9);
    ctx.fillStyle = 'rgba(224, 242, 254, 0.78)';
    ctx.fillRect(wx + 3 + waveShift, wy + 14, 6, 1);
    ctx.fillRect(wx + 20 - waveShift, wy + 17, 6, 1);
    if (isLit) {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.48)';
      ctx.fillRect(wx + 2, wy + 3, 4, 2);
    }
  }

  // 2. Dual Opposite Rotating Fresnel Searchlight Cones Across Gallery Floor (x: 7.5, y: 2.5)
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

    // Glowing Prism Lens Core
    ctx.fillStyle = beamStyle.core;
    ctx.fillRect(bx - 5, by - 4, 10, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx - 2, by - 2, 4, 4);
    ctx.restore();
  } else {
    const emberAlpha = 0.35 + 0.3 * Math.sin(tick * 0.14);
    ctx.save();
    ctx.fillStyle = `rgba(245, 158, 11, ${emberAlpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(bx, by, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(bx - 1, by - 1, 2, 2);
    ctx.restore();
  }

  // Live Signal Lamp Morse Flash on Fresnel Lantern Core
  if (signalLampFlash && Date.now() < signalLampFlash.until) {
    ctx.save();
    ctx.fillStyle = signalLampFlash.color;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(bx, by, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx - 4, by - 3, 8, 6);
    ctx.restore();
  }

  // 3. Bespoke Keeper Jasmine at (5, 3) & Amphy at (9, 3)
  drawJasmineCharacter(ctx, 5 * TILE_SIZE, 3 * TILE_SIZE, tick);
  const amphyHappy = Date.now() < amphyHappyUntil || lighthouseVisualState.amphyCared;
  drawBeaconAmphy(ctx, 9 * TILE_SIZE, 3 * TILE_SIZE, tick, isLit, amphyHappy);

  // 4. Coast Guard PMD Samurott at (9, 7)
  const smCx = 9 * TILE_SIZE + 8;
  const smCy = 7 * TILE_SIZE + 11;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(smCx, smCy + 4, 9, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();
  const drewSamurott = pmdAnimator?.draw(ctx, 'samurott', 'idle', 'down', smCx, smCy, tick, 0.72);
  if (!drewSamurott) {
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.arc(smCx, smCy - 5, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 5. Aqua Sonar CRT Sweep Line & West Sea Blips (11..13, 2..3)
  const sonarCx = 11 * TILE_SIZE + 15;
  const sonarCy = 2 * TILE_SIZE + 14;
  const radarAngle = tick * 0.08;
  ctx.save();
  ctx.strokeStyle = isLit ? '#4ade80' : '#38bdf8';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(sonarCx, sonarCy);
  ctx.lineTo(sonarCx + Math.cos(radarAngle) * 6, sonarCy + Math.sin(radarAngle) * 5);
  ctx.stroke();
  if (Math.floor(tick / 16) % 2 === 0) {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(sonarCx - 4, sonarCy - 2, 1.5, 1.5);
    ctx.fillRect(sonarCx + 3, sonarCy + 2, 1.5, 1.5);
  }
  ctx.restore();

  // 6. Dynamo Volt Coil Electric Arc Sparks (1..2, 7..8)
  if (Math.floor(tick / 8) % 3 !== 0) {
    const sparkX = 1 * TILE_SIZE + 11 + Math.round(Math.sin(tick * 0.6) * 4);
    const sparkY = 7 * TILE_SIZE + 5 + Math.round(Math.cos(tick * 0.5) * 2);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(sparkX, sparkY, 4, 1.5);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(sparkX + 2, sparkY + 1, 3, 1.5);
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
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cxArrow - 3, ayArrow - 1, 7, 1.5);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cxArrow - 2, ayArrow, 5, 1.5);
      ctx.fillRect(cxArrow - 1, ayArrow + 1.5, 3, 1.5);
      ctx.fillRect(cxArrow, ayArrow + 3, 1, 1);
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
      drawPixelText(ctx, activeLighthouseFx.text, activeLighthouseFx.x, floatY, activeLighthouseFx.color, 1, 'center', '#0f172a');
      ctx.restore();
    } else {
      activeLighthouseFx = null;
    }
  }
}
