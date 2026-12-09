import { TILE_SIZE, drawPixelMatrix } from './sprites';
import { drawPixelText } from './devScene';
import type { Dir } from './types';
import type { PokemonPMDAnimator } from './pokemonPMDAnimator';
import { getCachedSideQuests } from '../game/worldSideQuests';

export const EMBER_FORGE_COLS = 15;
export const EMBER_FORGE_ROWS = 12;
export const EMBER_FORGE_FRAME_BG = '#1a0c0a';

export const EMBER_FORGE_SPAWN: { x: number; y: number; dir: Dir } = {
  x: 7,
  y: 10,
  dir: 'up',
};

export interface EmberForgeProp {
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
export const EMBER_FORGE_COLLISION: number[] = [
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=0: Obsidian Cavern Wall, Magma Alcoves & OBSIDIAN FORGE Plaque
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, // Y=1: Volcanic Stonework & Brass Chains
  1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1, // Y=2: Magma Smelter(1..3,2..3) | Obsidian Anvil(6..8,2..3) | Supply Counter(11..13,2..3)
  1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, // Y=3: Smelter | Flannery(5,3) | Anvil(6..8,3) | Torkoal(9,3) | Supply Counter
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=4: Wide Forge Promenade
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=5: Crimson & Gold Ember Crest Carpet
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=6: Crimson & Gold Ember Crest Carpet
  1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, // Y=7: Hinoki Onsen(1..2,7..8) | PMD Groudon(9,7) | Forge Ledger(12..13,7..8)
  1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, // Y=8: Hinoki Onsen | Open Hearth Floor | Forge Ledger
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=9: South Promenade
  1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, // Y=10: Ember Braziers(1,10 & 13,10) + Spawn(7,10)
  1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, // Y=11: South Wall + Exit Mat(7,11)
];

export const EMBER_FORGE_PROPS: EmberForgeProp[] = [
  {
    id: 'smith-flannery',
    x: 5,
    y: 3,
    w: 1,
    h: 1,
    label: 'Smith Master Flannery · Forge Master',
    target: { type: 'event', name: 'smith-flannery' },
  },
  {
    id: 'forge-torkoal',
    x: 9,
    y: 3,
    w: 1,
    h: 1,
    label: 'Torkoal · Bellows Partner',
    target: { type: 'event', name: 'forge-torkoal' },
  },
  {
    id: 'molten-anvil',
    x: 6,
    y: 2,
    w: 3,
    h: 2,
    label: 'Obsidian Anvil & Crucible',
    target: { type: 'event', name: 'molten-anvil' },
  },
  {
    id: 'ore-smelter',
    x: 1,
    y: 2,
    w: 3,
    h: 2,
    label: 'Magma Smelter & Bellows',
    target: { type: 'event', name: 'ore-smelter' },
  },
  {
    id: 'relic-shelf',
    x: 11,
    y: 2,
    w: 3,
    h: 2,
    label: 'Volcanic Relic & Supply Counter',
    target: { type: 'event', name: 'relic-shelf' },
  },
  {
    id: 'mineral-onsen',
    x: 1,
    y: 7,
    w: 2,
    h: 2,
    label: 'Lavaridge Hinoki Hot Spring',
    target: { type: 'event', name: 'mineral-onsen' },
  },
  {
    id: 'guardian-groudon',
    x: 9,
    y: 7,
    w: 1,
    h: 1,
    label: 'Smithing Spirit Groudon',
    target: { type: 'event', name: 'guardian-groudon' },
  },
  {
    id: 'volcanic-ledger',
    x: 12,
    y: 7,
    w: 2,
    h: 2,
    label: 'Forgemaster Ledger & Trophies',
    target: { type: 'event', name: 'volcanic-ledger' },
  },
  {
    id: 'exit',
    x: 7,
    y: 11,
    w: 1,
    h: 1,
    label: 'Step Outside to Ember Glade',
    target: { type: 'place', id: 'town' },
  },
];

export type EmberForgeEffectKind = 'temper' | 'anvil' | 'onsen' | 'heart' | 'supply' | 'battle';

interface EmberForgeFloatingFx {
  text: string;
  color: string;
  x: number;
  y: number;
  startTick: number;
}

interface EmberForgeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
}

let activeForgeFx: EmberForgeFloatingFx | null = null;
let highlightedForgePropId: string | null = null;
let forgeParticles: EmberForgeParticle[] = [];
let torkoalHappyUntil = 0;
let anvilSparkUntil = 0;

let emberForgeVisualState = {
  crestLit: false,
  torkoalFed: false,
  heatingActive: false,
};

export function setHighlightedEmberForgeStation(propId: string | null) {
  highlightedForgePropId = propId;
}

export function syncEmberForgeVisualState(patch: {
  crestLit?: boolean;
  torkoalFed?: boolean;
  heatingActive?: boolean;
}) {
  if (typeof patch.crestLit === 'boolean') emberForgeVisualState.crestLit = patch.crestLit;
  if (typeof patch.torkoalFed === 'boolean') emberForgeVisualState.torkoalFed = patch.torkoalFed;
  if (typeof patch.heatingActive === 'boolean') emberForgeVisualState.heatingActive = patch.heatingActive;
}

export function triggerEmberForgeSpark(
  text = 'CLANG! TEMPERED!',
  color = '#fde047',
  kind: EmberForgeEffectKind = 'anvil',
  propId?: string
) {
  const defaultPropByKind: Record<EmberForgeEffectKind, string> = {
    temper: 'ore-smelter',
    anvil: 'molten-anvil',
    onsen: 'mineral-onsen',
    heart: 'forge-torkoal',
    supply: 'relic-shelf',
    battle: 'guardian-groudon',
  };
  if (kind === 'heart') {
    torkoalHappyUntil = Date.now() + 2400;
  }
  if (kind === 'anvil' || kind === 'temper') {
    anvilSparkUntil = Date.now() + 2000;
  }
  const resolvedId = propId || defaultPropByKind[kind];
  const prop = EMBER_FORGE_PROPS.find((p) => p.id === resolvedId);
  const totalW = EMBER_FORGE_COLS * TILE_SIZE;
  const rawX = prop ? (prop.x + prop.w / 2) * TILE_SIZE : 7.5 * TILE_SIZE;
  const clampedX = Math.max(54, Math.min(totalW - 54, rawX));
  const startY = prop ? Math.max(24, prop.y * TILE_SIZE - 4) : 3.2 * TILE_SIZE;

  activeForgeFx = {
    text,
    color,
    x: clampedX,
    y: startY,
    startTick: performance.now(),
  };

  const palette =
    kind === 'onsen'
      ? ['#2dd4bf', '#99f6e4', '#bae6fd', '#ffffff']
      : kind === 'heart'
        ? ['#fb7185', '#fde047', '#fb923c', '#ffffff']
        : ['#fde047', '#f97316', '#ef4444', '#ffffff'];

  const originX = prop ? (prop.x + prop.w / 2) * TILE_SIZE : 7.5 * TILE_SIZE;
  const originY = prop ? (prop.y + prop.h / 2) * TILE_SIZE : 4 * TILE_SIZE;
  for (let i = 0; i < 16; i++) {
    const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.35;
    const speed = 0.5 + Math.random() * 0.95;
    forgeParticles.push({
      x: originX + (Math.random() - 0.5) * 8,
      y: originY + (Math.random() - 0.5) * 6,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.65,
      color: palette[i % palette.length],
      size: Math.random() < 0.35 ? 2 : 1.5,
      life: 26 + Math.floor(Math.random() * 18),
    });
  }
  if (forgeParticles.length > 64) {
    forgeParticles = forgeParticles.slice(-64);
  }
}

export function createEmberForgeBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = EMBER_FORGE_COLS * TILE_SIZE;
  canvas.height = EMBER_FORGE_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;

  // 1. Dark Basalt Flagstone Floor with Subtle Warm Magma Glint
  for (let y = 0; y < EMBER_FORGE_ROWS; y++) {
    for (let x = 0; x < EMBER_FORGE_COLS; x++) {
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const isAlt = (x + y) % 2 === 0;
      ctx.fillStyle = isAlt ? '#2c1e1d' : '#241817';
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

      // Stone slab mortar lines & warm edge highlight
      ctx.fillStyle = '#160d0c';
      ctx.fillRect(px, py + 7, TILE_SIZE, 1);
      ctx.fillRect(px, py + 15, TILE_SIZE, 1);
      ctx.fillRect(px + (isAlt ? 7 : 11), py, 1, 7);
      ctx.fillRect(px + (isAlt ? 12 : 4), py + 8, 1, 7);

      ctx.fillStyle = 'rgba(251, 146, 60, 0.08)';
      if ((x + y * 2) % 3 === 0) ctx.fillRect(px + 2, py + 2, 5, 1);
      if ((x * 3 + y) % 5 === 0) ctx.fillRect(px + 7, py + 10, 4, 1);
    }
  }

  // Magma Fissure Floor Vents framing the north smithing platform
  ctx.fillStyle = '#450a0a';
  ctx.fillRect(TILE_SIZE + 2, 4 * TILE_SIZE - 2, (EMBER_FORGE_COLS - 2) * TILE_SIZE - 4, 2);
  ctx.fillStyle = '#ea580c';
  for (let gx = TILE_SIZE + 8; gx < (EMBER_FORGE_COLS - 1) * TILE_SIZE - 8; gx += 12) {
    ctx.fillRect(gx, 4 * TILE_SIZE - 2, 5, 1);
  }

  // 2. Central Crimson & Gold Ember Crest Carpet (x: 4..10, y: 4..8)
  const rugX = 4 * TILE_SIZE + 2;
  const rugY = 4 * TILE_SIZE + 6;
  const rugW = 7 * TILE_SIZE - 4;
  const rugH = 4 * TILE_SIZE + 4;
  ctx.fillStyle = '#180c0a';
  ctx.fillRect(rugX - 1, rugY - 1, rugW + 2, rugH + 2);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(rugX, rugY, rugW, rugH);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(rugX + 2, rugY + 2, rugW - 4, rugH - 4);
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(rugX + 4, rugY + 4, rugW - 8, rugH - 8);
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(rugX + 8, rugY + 8, rugW - 16, rugH - 16);

  // Golden Groudon / Flame Diamond Crest inside Carpet
  const rugCx = Math.round(7.5 * TILE_SIZE);
  const rugCy = Math.round(6.3 * TILE_SIZE);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(rugCx - 10, rugCy - 10, 20, 20);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(rugCx - 7, rugCy - 7, 14, 14);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(rugCx - 4, rugCy - 4, 8, 8);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(rugCx - 2, rugCy - 2, 4, 4);

  // Red & Gold Carpet Runner to Exit (x: 7, y: 8..10)
  ctx.fillStyle = '#450a0a';
  ctx.fillRect(7 * TILE_SIZE + 1, 8 * TILE_SIZE + 8, TILE_SIZE - 2, 2.5 * TILE_SIZE);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(7 * TILE_SIZE + 3, 8 * TILE_SIZE + 8, TILE_SIZE - 6, 2.5 * TILE_SIZE);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(7 * TILE_SIZE + 2, 8 * TILE_SIZE + 8, 1, 2.5 * TILE_SIZE);
  ctx.fillRect(7 * TILE_SIZE + TILE_SIZE - 3, 8 * TILE_SIZE + 8, 1, 2.5 * TILE_SIZE);

  // 3. Basalt Cavern & Lavaridge Cedar North Wall (Y=0..1)
  ctx.fillStyle = '#3b2420';
  ctx.fillRect(0, 0, EMBER_FORGE_COLS * TILE_SIZE, 2 * TILE_SIZE);
  // Ashlar volcanic stone masonry courses
  ctx.fillStyle = '#241412';
  ctx.fillRect(0, 8, EMBER_FORGE_COLS * TILE_SIZE, 1);
  ctx.fillRect(0, 16, EMBER_FORGE_COLS * TILE_SIZE, 1);
  ctx.fillRect(0, 24, EMBER_FORGE_COLS * TILE_SIZE, 1);
  for (let bx = 0; bx < EMBER_FORGE_COLS * TILE_SIZE; bx += 16) {
    ctx.fillRect(bx, 0, 1, 8);
    ctx.fillRect(bx + 8, 9, 1, 7);
    ctx.fillRect(bx + 4, 17, 1, 7);
  }
  // Obsidian Crown Cornice & Warm Gold Wainscoting Rail
  ctx.fillStyle = '#1c1010';
  ctx.fillRect(0, 0, EMBER_FORGE_COLS * TILE_SIZE, 5);
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(0, 2 * TILE_SIZE - 5, EMBER_FORGE_COLS * TILE_SIZE, 5);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 2 * TILE_SIZE - 5, EMBER_FORGE_COLS * TILE_SIZE, 1);

  // Timber & Iron Structural Pilasters
  for (const pilX of [TILE_SIZE - 2, 4 * TILE_SIZE + 2, 10 * TILE_SIZE + 4, (EMBER_FORGE_COLS - 1) * TILE_SIZE - 2]) {
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(pilX, 5, 4, 2 * TILE_SIZE - 10);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(pilX + 1, 9, 2, 2);
  }

  // Side & South Obsidian Bulkhead Walls
  ctx.fillStyle = '#1c1110';
  ctx.fillRect(0, 0, TILE_SIZE, EMBER_FORGE_ROWS * TILE_SIZE);
  ctx.fillRect((EMBER_FORGE_COLS - 1) * TILE_SIZE, 0, TILE_SIZE, EMBER_FORGE_ROWS * TILE_SIZE);
  ctx.fillRect(0, (EMBER_FORGE_ROWS - 1) * TILE_SIZE, EMBER_FORGE_COLS * TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(TILE_SIZE - 2, 2 * TILE_SIZE, 2, (EMBER_FORGE_ROWS - 3) * TILE_SIZE);
  ctx.fillRect((EMBER_FORGE_COLS - 1) * TILE_SIZE, 2 * TILE_SIZE, 2, (EMBER_FORGE_ROWS - 3) * TILE_SIZE);

  // Ambient Cavern Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, (EMBER_FORGE_COLS - 2) * TILE_SIZE, 4);
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, 3, (EMBER_FORGE_ROWS - 3) * TILE_SIZE);

  // 4. Wide Centered Brass & Obsidian Plaque: OBSIDIAN FORGE (6 * TILE_SIZE = 96px!)
  const signW = 6 * TILE_SIZE;
  const signX = Math.round(7.5 * TILE_SIZE - signW / 2);
  ctx.fillStyle = '#09090b';
  ctx.fillRect(signX - 1, 7, signW + 2, 16);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(signX, 8, signW, 14);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(signX + 1, 9, 2, 2);
  ctx.fillRect(signX + signW - 3, 9, 2, 2);
  ctx.fillRect(signX + 1, 19, 2, 2);
  ctx.fillRect(signX + signW - 3, 19, 2, 2);
  ctx.fillStyle = '#450a0a';
  ctx.fillRect(signX + 4, 10, signW - 8, 10);
  drawPixelText(ctx, 'OBSIDIAN FORGE', 7.5 * TILE_SIZE, 12, '#fef08a', 1, 'center', '#1c1010');

  // Glowing Fire-Stone Sconces flanking the plaque
  for (const sx of [signX - 7, signX + signW + 3]) {
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(sx - 1, 10, 6, 8);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(sx, 11, 4, 5);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(sx + 1, 12, 2, 3);
  }

  // 5. Two Glowing Magma-Cascade Alcove Windows
  drawMagmaAlcoveWindow(ctx, 1 * TILE_SIZE + 8, 5);
  drawMagmaAlcoveWindow(ctx, 11 * TILE_SIZE + 8, 5);

  // 6. Stations
  drawMagmaSmelter(ctx, 1 * TILE_SIZE, 2 * TILE_SIZE);
  drawObsidianAnvilHearth(ctx, 6 * TILE_SIZE, 2 * TILE_SIZE);
  drawVolcanicSupplyCounter(ctx, 11 * TILE_SIZE, 2 * TILE_SIZE);
  drawHinokiMineralOnsen(ctx, 1 * TILE_SIZE, 7 * TILE_SIZE);
  drawForgemasterLedgerDesk(ctx, 12 * TILE_SIZE, 7 * TILE_SIZE);

  // Corner Iron Ember Braziers at (1, 10) & (13, 10)
  drawEmberBrazier(ctx, 1 * TILE_SIZE, 10 * TILE_SIZE);
  drawEmberBrazier(ctx, 13 * TILE_SIZE, 10 * TILE_SIZE);

  // South Obsidian & Gold Exit Mat at (7, 11)
  const ex = 7 * TILE_SIZE;
  const ey = 11 * TILE_SIZE;
  ctx.fillStyle = '#09090b';
  ctx.fillRect(ex - 2, ey, TILE_SIZE + 4, TILE_SIZE);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(ex, ey + 1, TILE_SIZE, TILE_SIZE - 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(ex + 1, ey + 2, TILE_SIZE - 2, 2);
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(ex + 1, ey + 5, TILE_SIZE - 2, 9);
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 7, '#fef08a', 1, 'center', '#1c1010');

  return canvas;
}

function drawMagmaAlcoveWindow(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 36;
  const h = 21;
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(x - 2, y - 1, w + 4, h + 3);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x - 1, y, w + 2, h + 1);
  // Deep Caldera Wall + Glowing Magma Stream
  ctx.fillStyle = '#291514';
  ctx.fillRect(x + 1, y + 2, w - 2, h - 2);
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(x + 11, y + 2, 14, h - 2);
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(x + 14, y + 2, 8, h - 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 17, y + 2, 2, h - 2);
  // Iron Grille Bars
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(x + 12, y + 1, 2, h);
  ctx.fillRect(x + 22, y + 1, 2, h);
  ctx.fillRect(x + 1, y + 11, w - 2, 2);
}

function drawMagmaSmelter(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Basalt Blast Furnace Body
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(x + 2, y + 3, w - 4, h - 5);
  ctx.fillStyle = '#44403c';
  ctx.fillRect(x + 3, y + 4, w - 6, h - 7);

  // Glowing Smelter Arch & Coal Grate
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(x + 8, y + 11, 18, 13);
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(x + 10, y + 13, 14, 10);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x + 13, y + 17, 8, 5);

  // Iron Leather Bellows on right side
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 30, y + 10, 12, 12);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + 31, y + 11, 10, 2);
  ctx.fillRect(x + 31, y + 15, 10, 2);
}

function drawObsidianAnvilHearth(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Stepped Obsidian Hearth Plinth
  ctx.fillStyle = '#18181b';
  ctx.fillRect(x + 4, y + 12, w - 8, h - 14);
  ctx.fillStyle = '#44403c';
  ctx.fillRect(x + 5, y + 13, w - 10, h - 16);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(x + 8, y + 23, w - 16, 3);

  // Timber Anvil Stump + Heavy Steel/Obsidian Horned Anvil
  const cx = x + Math.floor(w / 2);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(cx - 8, y + 12, 16, 10);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(cx - 12, y + 6, 24, 7);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(cx - 10, y + 6, 20, 3);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(cx - 7, y + 6, 12, 1);

  // Crucible Ladle & Glowing Ingot beside Anvil
  ctx.fillStyle = '#f97316';
  ctx.fillRect(x + 7, y + 15, 5, 4);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 8, y + 16, 3, 2);
}

function drawVolcanicSupplyCounter(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Dark Mahogany & Brass Relic Counter
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 2, y + 6, w - 4, h - 8);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 3, y + 7, w - 6, h - 10);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 3, y + 16, w - 6, 2);

  // Display: Dusk Ball, Ultra Ball, Fire Stone & Dawn Stone
  ctx.fillStyle = '#312e81';
  ctx.fillRect(x + 7, y + 9, 5, 5);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(x + 8, y + 10, 3, 2);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x + 15, y + 9, 5, 5);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 16, y + 10, 3, 2);

  // Fire Stone & Dawn Stone Pedestals
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x + 24, y + 8, 6, 6);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 26, y + 10, 2, 2);

  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 34, y + 8, 6, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 36, y + 10, 2, 2);
}

function drawHinokiMineralOnsen(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 1, y + h - 3, w - 2, 4);

  // Lavaridge Hinoki Cedar & River Stone Tub
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 1, y + 3, w - 2, h - 5);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 2, y + 4, w - 4, h - 7);

  // Steaming Geothermal Mineral Pool
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(x + 5, y + 7, w - 10, h - 13);
  ctx.fillStyle = '#2dd4bf';
  ctx.fillRect(x + 6, y + 8, w - 12, h - 15);
  ctx.fillStyle = '#99f6e4';
  ctx.fillRect(x + 8, y + 10, 7, 3);

  // Wooden Onsen Ladle Bucket on rim
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(x + w - 9, y + 3, 6, 5);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + w - 8, y + 4, 4, 3);
}

function drawForgemasterLedgerDesk(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Ironbound Forgemaster Ledger & Trophy Stand
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 7);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 3, y + 6, w - 6, h - 9);

  // Open Forging Ledger Page + Gold Molten Crest Trophy
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 5, y + 9, 12, 10);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(x + 7, y + 11, 8, 1);
  ctx.fillRect(x + 7, y + 14, 6, 1);

  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 20, y + 8, 6, 8);
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(x + 22, y + 10, 2, 3);
}

function drawEmberBrazier(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(x + 3, y + 11, 10, 4);
  ctx.fillStyle = '#292524';
  ctx.fillRect(x + 3, y + 7, 10, 6);
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(x + 4, y + 5, 8, 4);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(x + 5, y + 2, 6, 5);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x + 7, y + 1, 2, 4);
}

// Bespoke Gen 4 Lava-Gym / Smith Master Flannery Sprite Matrix
// Crimson-orange side-ponytail hair, dark charcoal Lavaridge tunic, fiery gold trim
const FLANNERY_PALETTE: Record<string, string> = {
  K: '#181425',
  R: '#dc2626',
  O: '#f97316',
  Y: '#fde047',
  S: '#ffd6bd',
  s: '#d99b72',
  T: '#292524',
  t: '#44403c',
  B: '#1d4ed8',
};

const FLANNERY_MATRIX: string[] = [
  '....KKKKKKKK.....',
  '..KKRRRRRRRROKK..',
  '.KRRRRROORRRRRKK.',
  'KRRR.KSSSSSSK.ORK',
  'KRR..KSSKSSKSK.OK',
  '.KK..KSSSSSSSK...',
  '....KKTTTTTTTKK..',
  '...KTTTTYYTTTTTK.',
  '..KSSKTTTTTTKSSK.',
  '..KSSKTTYYTTKSSK.',
  '...KK.KTTTTK.KK..',
  '......KBBBBK.....',
  '.....KBBBBBBK....',
  '.....KBBK.BBK....',
  '.....KTTK.TTK....',
  '.....KKK..KKK....',
];

function drawSmithFlannery(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number) {
  const bob = Math.sin(tick * 0.085) * 0.55;
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.beginPath();
  ctx.ellipse(x + 8, y + 14, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  drawPixelMatrix(ctx, FLANNERY_MATRIX, FLANNERY_PALETTE, x - 1, Math.round(y - 3 + bob), 1, false);
  ctx.restore();
}

// Bespoke Torkoal Pixel Sprite (Orange-red tortoise head & legs, dark volcanic shell with glowing cracks)
const TORKOAL_PALETTE: Record<string, string> = {
  K: '#181425',
  D: '#3f3f46',
  d: '#27272a',
  O: '#f97316',
  R: '#ea580c',
  Y: '#facc15',
  W: '#ffffff',
};

const TORKOAL_MATRIX: string[] = [
  '....KKKKKKKK....',
  '..KKDDDDDDDDKK..',
  '.KDDDDOORODDDDK.',
  '.KDDDOYYDYYDDDK.',
  'KDDDDDDDDDDDDDDK',
  'KDDDRRDDDDDRRDDK',
  'KYYYYYYYYYYYYYYK',
  'KKOOOKKKKKKOOOKK',
  '.KOWOK....KOOOK.',
  '.KOOOK....KOOOK.',
  '..KKK......KKK..',
];

function drawForgeTorkoal(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number, happy: boolean) {
  const cx = x + 8;
  const cy = y + 12;
  const puffY = (tick * 0.25) % 8;

  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 3, 8, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7c2d12';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, 7, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const bounce = Math.sin(tick * (happy ? 0.26 : 0.09)) * (happy ? 1.3 : 0.45);
  drawPixelMatrix(ctx, TORKOAL_MATRIX, TORKOAL_PALETTE, x, Math.round(y + 1 + bounce), 1, false);

  // Cute rising Torkoal coal steam puff
  ctx.fillStyle = `rgba(248, 250, 252, ${(0.78 - puffY * 0.08).toFixed(2)})`;
  ctx.fillRect(cx - 2 + Math.sin(tick * 0.12) * 1.4, Math.round(y - 2 - puffY), 3, 3);
  if (happy && Math.floor(tick / 12) % 2 === 0) {
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(cx + 5, y - 5, 2, 2);
  }
  ctx.restore();
}

export function drawEmberForgeDynamic(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator
) {
  const sideState = getCachedSideQuests();
  const crestActive = emberForgeVisualState.crestLit || sideState.emberForgeCompleted;

  // 1. Live Glowing Magma Cascades in Alcove Windows
  for (const wx of [1 * TILE_SIZE + 8, 11 * TILE_SIZE + 8]) {
    const wy = 5;
    const flowY = Math.floor((tick * 0.14) % 10);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(wx + 17, wy + 3 + (flowY % 8), 2, 3);
    ctx.fillRect(wx + 15, wy + 12 + ((flowY + 4) % 6), 2, 2);
  }

  // 2. Pulsing Magma Smelter Fire & Bellows Glow (1..3, 2..3)
  const fireFlicker = Math.sin(tick * 0.24) > 0;
  ctx.fillStyle = fireFlicker ? '#fef08a' : '#f97316';
  ctx.fillRect(1 * TILE_SIZE + 12, 2 * TILE_SIZE + 14, 10, 4);
  if (emberForgeVisualState.heatingActive || fireFlicker) {
    ctx.fillStyle = 'rgba(251, 146, 60, 0.35)';
    ctx.fillRect(1 * TILE_SIZE + 8, 2 * TILE_SIZE + 10, 18, 14);
  }

  // 3. Obsidian Anvil Molten Core & Crest Starlight Glow (6..8, 2..3)
  const anvilGlow = crestActive || Date.now() < anvilSparkUntil;
  if (anvilGlow) {
    ctx.fillStyle = Math.floor(tick / 10) % 2 === 0 ? '#fef08a' : '#fb923c';
    ctx.fillRect(7 * TILE_SIZE + 5, 2 * TILE_SIZE + 17, 6, 2);
    if (crestActive) {
      ctx.fillStyle = '#fde047';
      ctx.fillRect(6 * TILE_SIZE + 8, 3 * TILE_SIZE + 9, 2, 2);
      ctx.fillRect(8 * TILE_SIZE + 6, 3 * TILE_SIZE + 9, 2, 2);
    }
  }

  // 4. Rising Steam above Hinoki Mineral Onsen (1..2, 7..8) & Flickering Braziers
  const onsenSteam = (tick * 0.22) % 10;
  ctx.fillStyle = `rgba(204, 251, 241, ${(0.68 - onsenSteam * 0.06).toFixed(2)})`;
  ctx.fillRect(1 * TILE_SIZE + 8 + Math.sin(tick * 0.14) * 1.5, 7 * TILE_SIZE + 7 - onsenSteam, 2, 3);
  ctx.fillRect(1 * TILE_SIZE + 18 - Math.sin(tick * 0.11) * 1.5, 7 * TILE_SIZE + 9 - ((onsenSteam + 4) % 10), 2, 2);

  for (const bx of [1 * TILE_SIZE, 13 * TILE_SIZE]) {
    const by = 10 * TILE_SIZE;
    ctx.fillStyle = Math.floor(tick / 9) % 2 === 0 ? '#fef08a' : '#f97316';
    ctx.fillRect(bx + 6, by + 1, 4, 3);
  }

  // 5. Smith Master Flannery (5, 3) & Torkoal (9, 3)
  drawSmithFlannery(ctx, 5 * TILE_SIZE, 3 * TILE_SIZE, tick);
  const torkoalHappy = Date.now() < torkoalHappyUntil || emberForgeVisualState.torkoalFed;
  drawForgeTorkoal(ctx, 9 * TILE_SIZE, 3 * TILE_SIZE, tick, torkoalHappy);

  // 6. Animated PMD Smithing Spirit Groudon at (9, 7)
  const grCx = 9 * TILE_SIZE + 8;
  const grCy = 7 * TILE_SIZE + 11;
  ctx.save();
  ctx.fillStyle = 'rgba(220, 38, 38, 0.26)';
  ctx.beginPath();
  ctx.ellipse(grCx, grCy + 4, 10, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  const drewGroudon = pmdAnimator?.draw(ctx, 'groudon', 'idle', 'down', grCx, grCy, tick, 0.72);
  if (!drewGroudon) {
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.arc(grCx, grCy - 5, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 7. Highlight Bracket Synced with Active Tab / Clicked Station
  if (highlightedForgePropId) {
    const hi = EMBER_FORGE_PROPS.find((p) => p.id === highlightedForgePropId);
    if (hi) {
      const pulse = 0.65 + 0.35 * Math.sin(tick * 0.14);
      const isNpc =
        hi.id === 'smith-flannery' || hi.id === 'forge-torkoal' || hi.id === 'guardian-groudon';
      const bxHi = hi.x * TILE_SIZE - 2;
      const byHi = hi.y * TILE_SIZE - (isNpc ? 8 : 2);
      const bwHi = hi.w * TILE_SIZE + 4;
      const bhHi = hi.h * TILE_SIZE + (isNpc ? 10 : 4);
      const arrowBob = Math.round(Math.sin(tick * 0.16) * 1.5);

      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#fb923c';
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
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(cxArrow - 3, ayArrow - 1, 7, 1.5);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cxArrow - 2, ayArrow, 5, 1.5);
      ctx.fillRect(cxArrow - 1, ayArrow + 1.5, 3, 1.5);
      ctx.fillRect(cxArrow, ayArrow + 3, 1, 1);
      ctx.restore();
    }
  }

  // 8. Burst Ember Spark Particles
  if (forgeParticles.length > 0) {
    ctx.save();
    for (let i = forgeParticles.length - 1; i >= 0; i--) {
      const pt = forgeParticles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.035;
      pt.life--;
      if (pt.life <= 0) {
        forgeParticles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.min(1, pt.life / 12);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.restore();
  }

  // 9. Floating Celebration Text
  if (activeForgeFx) {
    const elapsed = performance.now() - activeForgeFx.startTick;
    if (elapsed < 2400) {
      const progress = elapsed / 2400;
      const floatY = activeForgeFx.y - progress * 18;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - progress * 0.85);
      drawPixelText(ctx, activeForgeFx.text, activeForgeFx.x, floatY, activeForgeFx.color, 1, 'center', '#1c1010');
      ctx.restore();
    } else {
      activeForgeFx = null;
    }
  }
}
