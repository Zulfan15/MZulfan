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
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=5: Woven Lavaridge Ember Crest Tapestry
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, // Y=6: Woven Lavaridge Ember Crest Tapestry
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

/** Stepped pixel oval helper (zero vector arcs/ellipses) for shadows & light halos */
function drawPixelShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color = 'rgba(20, 12, 10, 0.34)'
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

const LEFT_CALDERA_X = 18;
const RIGHT_CALDERA_X = 180;
const CALDERA_W = 42;
const CALDERA_Y = 4;

export function createEmberForgeBackgroundCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = EMBER_FORGE_COLS * TILE_SIZE;
  canvas.height = EMBER_FORGE_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const W = canvas.width;
  const H = canvas.height;
  ctx.imageSmoothingEnabled = false;

  // 1. Warm Lavaridge Staggered Ashlar Volcanic Terracotta-Slate Flagstones (8px courses)
  const stoneTones = ['#5a4136', '#543c31', '#60463b', '#4f382e'];
  for (let py = 2 * TILE_SIZE; py < H - TILE_SIZE; py += 8) {
    const rowIdx = Math.floor(py / 8);
    const stagger = (rowIdx % 2) * 8;
    for (let px = TILE_SIZE; px < W - TILE_SIZE; px += 16) {
      const stoneX = px + stagger - (stagger && px === TILE_SIZE ? 8 : 0);
      const stoneW = stagger && px === TILE_SIZE ? 8 : Math.min(16, W - TILE_SIZE - stoneX);
      if (stoneW <= 0) continue;

      const hash = ((stoneX >> 3) * 5 + rowIdx * 7) % stoneTones.length;
      ctx.fillStyle = stoneTones[hash];
      ctx.fillRect(stoneX, py, stoneW, 8);

      // Soft warm highlight top & left rim + understated stone mortar
      ctx.fillStyle = 'rgba(255, 228, 196, 0.14)';
      ctx.fillRect(stoneX + 1, py + 1, Math.max(1, stoneW - 2), 1);
      ctx.fillStyle = '#38251d';
      ctx.fillRect(stoneX, py + 7, stoneW, 1);
      ctx.fillRect(stoneX + stoneW - 1, py, 1, 7);

      // Subtle mineral flecks on select blocks
      if ((rowIdx + (stoneX >> 4)) % 4 === 0 && stoneW >= 12) {
        ctx.fillStyle = 'rgba(251, 146, 60, 0.14)';
        ctx.fillRect(stoneX + 4, py + 3, 2, 1);
        ctx.fillRect(stoneX + 9, py + 5, 1, 1);
      }
    }
  }

  // Soft Stepped-Pixel Ambient Lighting Pools (Caldera Windows + Onsen Mist + Braziers)
  ctx.fillStyle = 'rgba(251, 146, 60, 0.14)';
  for (const wx of [LEFT_CALDERA_X, RIGHT_CALDERA_X]) {
    for (let row = 0; row < 22; row++) {
      const shift = Math.floor(row / 5);
      ctx.fillRect(wx + shift + 2, 2 * TILE_SIZE + row, CALDERA_W - 6, 1);
    }
  }
  // Cool serene turquoise ambient reflection beside the Hinoki Hot Spring
  drawPixelShadow(ctx, 2.2 * TILE_SIZE, 8.2 * TILE_SIZE, 22, 14, 'rgba(45, 212, 191, 0.08)');
  // Warm amber firelight pools on south floor beside corner pedestal braziers
  drawPixelShadow(ctx, 1.5 * TILE_SIZE, 10.5 * TILE_SIZE, 18, 10, 'rgba(251, 146, 60, 0.16)');
  drawPixelShadow(ctx, 13.5 * TILE_SIZE, 10.5 * TILE_SIZE, 18, 10, 'rgba(251, 146, 60, 0.16)');

  // 2. Clean Back-Wall Geothermal Magma Conduit behind Flannery (Smelter -> Anvil, never under Flannery's legs!)
  drawMagmaConduitRow(ctx, 3 * TILE_SIZE + 12, 2 * TILE_SIZE + 8, 2 * TILE_SIZE + 6);
  // Short West Cavern Hot-Spring Mineral Feeder entering Hinoki Onsen rim
  drawMagmaConduitRow(ctx, TILE_SIZE - 4, 7 * TILE_SIZE + 11, 8);

  // 3. Grand Hoenn Lavaridge / Primal Groudon Ceremonial Tapestry Rug (x: 4..10, y: 5..8)
  const rugX = 4 * TILE_SIZE + 2;
  const rugY = 5 * TILE_SIZE - 5;
  const rugW = 7 * TILE_SIZE - 4;
  const rugH = 3 * TILE_SIZE + 11;

  // Drop shadow & cream woven fringe tassels along sides
  ctx.fillStyle = 'rgba(18, 8, 6, 0.42)';
  ctx.fillRect(rugX + 2, rugY + 2, rugW, rugH);
  ctx.fillStyle = '#fef3c7';
  for (let ty = rugY + 2; ty < rugY + rugH - 2; ty += 3) {
    ctx.fillRect(rugX - 2, ty, 2, 1);
    ctx.fillRect(rugX + rugW, ty, 2, 1);
  }
  // Outer obsidian border -> hammered gold band -> cream inner trim -> woven crimson field
  ctx.fillStyle = '#1c1010';
  ctx.fillRect(rugX, rugY, rugW, rugH);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(rugX + 1, rugY + 1, rugW - 2, rugH - 2);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(rugX + 3, rugY + 3, rugW - 6, rugH - 6);
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(rugX + 4, rugY + 4, rugW - 8, rugH - 8);
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(rugX + 7, rugY + 7, rugW - 14, rugH - 14);

  // Two-tone diagonal woven textile pattern
  ctx.fillStyle = '#881818';
  for (let wy = rugY + 8; wy < rugY + rugH - 8; wy += 4) {
    for (let wx = rugX + 8; wx < rugX + rugW - 8; wx += 4) {
      if (((wx + wy) >> 2) % 2 === 0) {
        ctx.fillRect(wx, wy, 2, 2);
      }
    }
  }

  // Woven Hoenn Corner Geometric Key-Motifs + Side Embroidered Flame Pillars
  for (const [kx, ky, dx, dy] of [
    [rugX + 8, rugY + 8, 1, 1],
    [rugX + rugW - 9, rugY + 8, -1, 1],
    [rugX + 8, rugY + rugH - 9, 1, -1],
    [rugX + rugW - 9, rugY + rugH - 9, -1, -1],
  ]) {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(dx > 0 ? kx : kx - 5, ky, 6, 1);
    ctx.fillRect(kx, dy > 0 ? ky : ky - 5, 1, 6);
    ctx.fillRect(kx + dx * 2, ky + dy * 2, 2, 2);
  }

  // Ornate Central Hoenn Heat-Badge / Primal Groudon Sun Medallion (~30x22 px)
  const rugCx = Math.round(7.5 * TILE_SIZE);
  const rugCy = Math.round(6.35 * TILE_SIZE);
  drawWovenFlameMedallion(ctx, rugCx, rugCy);

  // Gold-Trimmed Crimson Runner leading smoothly down to the EXIT mat (x: 7, y: 8..10)
  const runX = 7 * TILE_SIZE + 1;
  const runY = rugY + rugH - 1;
  const runH = H - TILE_SIZE - runY + 3;
  ctx.fillStyle = '#1c1010';
  ctx.fillRect(runX - 1, runY, TILE_SIZE + 2, runH);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(runX, runY, TILE_SIZE, runH);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(runX + 1, runY, 1, runH);
  ctx.fillRect(runX + TILE_SIZE - 2, runY, 1, runH);
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(runX + 2, runY, TILE_SIZE - 4, runH);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(runX + 4, runY, TILE_SIZE - 8, runH);
  // Subtle gold center stitch along runner
  ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
  for (let ry = runY + 3; ry < runY + runH - 4; ry += 5) {
    ctx.fillRect(7 * TILE_SIZE + 7, ry, 2, 2);
  }

  // 4. Cutaway Basalt Cavern Masonry North Wall (Y = 0..31)
  ctx.fillStyle = '#4e312a';
  ctx.fillRect(0, 0, W, 2 * TILE_SIZE);
  for (let by = 5; by < 24; by += 6) {
    ctx.fillStyle = '#2b1814';
    ctx.fillRect(0, by, W, 1);
    const stagger = (by / 6) % 2 === 0 ? 0 : 7;
    for (let bx = stagger; bx < W; bx += 14) {
      ctx.fillRect(bx, by + 1, 1, 5);
      ctx.fillStyle = '#68453b';
      ctx.fillRect(bx + 2, by + 1, 6, 1);
      ctx.fillStyle = '#2b1814';
    }
  }
  // Crimson-Iron Cutaway Crown & Chamfered Cavern Top Cap
  ctx.fillStyle = '#180c0a';
  ctx.fillRect(0, 0, W, 4);
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(2, 1, W - 4, 2);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(6, 3, W - 12, 1);

  // Warm Timber & Gold Belt Wainscoting Rail along Base of North Wall
  ctx.fillStyle = '#5f3b31';
  ctx.fillRect(0, 25, W, 7);
  ctx.fillStyle = '#1c0f0d';
  ctx.fillRect(0, 24, W, 1);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(0, 25, W, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(0, 25, W, 1);
  ctx.fillStyle = '#1c0f0d';
  ctx.fillRect(0, 31, W, 1);

  // Structural Iron Pilasters flanking Center Hearth Plaque
  for (const pilX of [TILE_SIZE - 3, 4 * TILE_SIZE + 1, 10 * TILE_SIZE + 6, W - TILE_SIZE - 2]) {
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(pilX, 4, 5, 27);
    ctx.fillStyle = '#57534e';
    ctx.fillRect(pilX + 1, 4, 2, 26);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(pilX + 1, 7, 2, 2);
    ctx.fillRect(pilX + 1, 21, 2, 2);
  }

  // Layered Cutaway Side & South Masonry Walls (zero flat empty brown side bars!)
  ctx.fillStyle = '#180c0a';
  ctx.fillRect(0, 0, TILE_SIZE, H);
  ctx.fillRect(W - TILE_SIZE, 0, TILE_SIZE, H);
  ctx.fillRect(0, H - TILE_SIZE, W, TILE_SIZE);

  // Textured stone courses inside side & bottom cutaway walls
  for (let wy = 4; wy < H - 4; wy += 8) {
    for (const sx of [2, W - TILE_SIZE + 2]) {
      ctx.fillStyle = wy % 16 === 4 ? '#5c3d33' : '#4a3028';
      ctx.fillRect(sx, wy, TILE_SIZE - 5, 7);
      ctx.fillStyle = '#291713';
      ctx.fillRect(sx, wy + 7, TILE_SIZE - 5, 1);
      ctx.fillStyle = '#755043';
      ctx.fillRect(sx + 1, wy + 1, TILE_SIZE - 8, 1);
    }
  }
  // Bottom stone course
  for (let bx = 2; bx < W - 2; bx += 16) {
    ctx.fillStyle = (bx >> 4) % 2 === 0 ? '#5c3d33' : '#4a3028';
    ctx.fillRect(bx, H - TILE_SIZE + 2, 15, TILE_SIZE - 4);
    ctx.fillStyle = '#755043';
    ctx.fillRect(bx + 1, H - TILE_SIZE + 2, 13, 1);
  }

  // Chamfered Inner Wall Trim + Crimson-Gold Cutaway Top Rim
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(2, 2, TILE_SIZE - 4, 3);
  ctx.fillRect(W - TILE_SIZE + 2, 2, TILE_SIZE - 4, 3);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(TILE_SIZE - 2, 2 * TILE_SIZE, 2, H - 3 * TILE_SIZE);
  ctx.fillRect(W - TILE_SIZE, 2 * TILE_SIZE, 2, H - 3 * TILE_SIZE);
  ctx.fillRect(TILE_SIZE - 2, H - TILE_SIZE, (EMBER_FORGE_COLS - 2) * TILE_SIZE + 4, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(TILE_SIZE - 2, H - TILE_SIZE, (EMBER_FORGE_COLS - 2) * TILE_SIZE + 4, 1);

  // Chamfered Cavern Rock Outcrops at Upper Left & Upper Right Corners
  ctx.fillStyle = '#140908';
  ctx.fillRect(0, 0, 11, 11);
  ctx.fillRect(W - 11, 0, 11, 11);
  ctx.fillStyle = '#44403c';
  ctx.fillRect(5, 4, 9, 6);
  ctx.fillRect(W - 14, 4, 9, 6);
  ctx.fillStyle = '#78716c';
  ctx.fillRect(6, 4, 7, 2);
  ctx.fillRect(W - 13, 4, 7, 2);

  // Sculpted Wrought-Iron Wall Torch Sconces (x=5..11 & x=W-12..W-6, y=82 & y=132)
  for (const ty of [82, 132]) {
    for (const tx of [5, W - 12]) {
      drawPixelShadow(ctx, tx + 3, ty + 6, 8, 8, 'rgba(251, 146, 60, 0.14)');
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(tx, ty + 4, 7, 10);
      ctx.fillStyle = '#57534e';
      ctx.fillRect(tx + 1, ty + 5, 5, 4);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(tx + 2, ty + 8, 3, 5);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(tx + 1, ty + 4, 5, 2);
    }
  }

  // Soft Ambient Drop Shadow beneath North & West Walls
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, (EMBER_FORGE_COLS - 2) * TILE_SIZE, 4);
  ctx.fillRect(TILE_SIZE, 2 * TILE_SIZE, 3, (EMBER_FORGE_ROWS - 3) * TILE_SIZE);

  // 5. Centered Riveted Iron & Brass Hanging Plaque: OBSIDIAN FORGE (with twin pixel badges, zero overlapping sconces!)
  const signW = 98;
  const signX = Math.round(7.5 * TILE_SIZE - signW / 2);
  // Short iron hanging chains
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(signX + 8, 2, 2, 4);
  ctx.fillRect(signX + signW - 10, 2, 2, 4);
  ctx.fillStyle = '#09090b';
  ctx.fillRect(signX - 1, 5, signW + 2, 17);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(signX, 6, signW, 15);
  // Corner gold rivets
  ctx.fillStyle = '#fde047';
  ctx.fillRect(signX + 1, 7, 2, 2);
  ctx.fillRect(signX + signW - 3, 7, 2, 2);
  ctx.fillRect(signX + 1, 18, 2, 2);
  ctx.fillRect(signX + signW - 3, 18, 2, 2);
  ctx.fillStyle = '#450a0a';
  ctx.fillRect(signX + 4, 8, signW - 8, 11);
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(signX + 5, 9, signW - 10, 9);
  // Twin Mini Flame-Crest Badges flanking title
  for (const bx of [signX + 7, signX + signW - 12]) {
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(bx, 11, 5, 5);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(bx + 1, 10, 3, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx + 2, 12, 1, 2);
  }
  drawPixelText(ctx, 'OBSIDIAN FORGE', 7.5 * TILE_SIZE, 11, '#fef08a', 1, 'center', '#1c1010');

  // 6. Twin Upper-Glass Caldera Viewing Windows (Magma Waterfalls & Peaks cleanly above station pills)
  drawMagmaAlcoveWindow(ctx, LEFT_CALDERA_X, CALDERA_Y);
  drawMagmaAlcoveWindow(ctx, RIGHT_CALDERA_X, CALDERA_Y);

  // 7. Five Sculpted 2.5D 16-Bit Pokémon Stations + Corner Temple Braziers
  drawMagmaSmelter(ctx, 1 * TILE_SIZE, 2 * TILE_SIZE);
  drawObsidianAnvilHearth(ctx, 6 * TILE_SIZE, 2 * TILE_SIZE);
  drawVolcanicSupplyCounter(ctx, 11 * TILE_SIZE, 2 * TILE_SIZE);
  drawHinokiMineralOnsen(ctx, 1 * TILE_SIZE, 7 * TILE_SIZE);
  drawForgemasterLedgerDesk(ctx, 12 * TILE_SIZE, 7 * TILE_SIZE);

  drawEmberBrazier(ctx, 1 * TILE_SIZE, 10 * TILE_SIZE);
  drawEmberBrazier(ctx, 13 * TILE_SIZE, 10 * TILE_SIZE);

  // 8. Carved Stone Doorway Jambs + Stepped Pokémon DS Exit Mat at (7, 11)
  const ex = 7 * TILE_SIZE;
  const ey = 11 * TILE_SIZE;
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(ex - 4, ey, 3, TILE_SIZE);
  ctx.fillRect(ex + TILE_SIZE + 1, ey, 3, TILE_SIZE);
  ctx.fillStyle = '#78716c';
  ctx.fillRect(ex - 3, ey + 1, 1, TILE_SIZE - 2);
  ctx.fillRect(ex + TILE_SIZE + 2, ey + 1, 1, TILE_SIZE - 2);

  ctx.fillStyle = '#09090b';
  ctx.fillRect(ex - 1, ey, TILE_SIZE + 2, TILE_SIZE);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(ex, ey + 1, TILE_SIZE, TILE_SIZE - 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(ex + 1, ey + 2, TILE_SIZE - 2, 1);
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(ex + 1, ey + 4, TILE_SIZE - 2, 10);
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 7, '#fef08a', 1, 'center', '#1c1010');

  return canvas;
}

function drawMagmaConduitRow(ctx: CanvasRenderingContext2D, x: number, y: number, w: number) {
  ctx.fillStyle = '#291814';
  ctx.fillRect(x, y - 1, w, 6);
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(x, y, w, 4);
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(x, y + 1, w, 2);
  ctx.fillStyle = '#1c1917';
  for (let gx = x + 2; gx < x + w - 2; gx += 6) {
    ctx.fillRect(gx, y, 2, 4);
  }
}

function drawWovenFlameMedallion(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  // Large Ornate Hoenn Heat-Badge / Groudon Sun-Crest Embroidered Medallion (~28x22)
  ctx.fillStyle = '#450a0a';
  for (let dy = -11; dy <= 11; dy++) {
    const hw = Math.max(2, 14 - Math.abs(dy));
    ctx.fillRect(cx - hw, cy + dy, hw * 2, 1);
  }
  ctx.fillStyle = '#d97706';
  for (let dy = -10; dy <= 10; dy++) {
    const hw = Math.max(2, 12 - Math.abs(dy));
    ctx.fillRect(cx - hw, cy + dy, hw * 2, 1);
  }
  ctx.fillStyle = '#fde047';
  for (let dy = -8; dy <= 8; dy++) {
    const hw = Math.max(1, 9 - Math.abs(dy));
    ctx.fillRect(cx - hw, cy + dy, hw * 2, 1);
  }
  // Cardinal sun rays & Groudon obsidian-crimson inner crest
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx - 17, cy - 1, 34, 2);
  ctx.fillRect(cx - 1, cy - 13, 2, 26);

  ctx.fillStyle = '#991b1b';
  ctx.fillRect(cx - 5, cy - 5, 10, 10);
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(cx - 3, cy - 3, 6, 6);
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(cx - 1, cy - 1, 2, 2);

  // Side decorative gold diamond accents along rug wings
  for (const sx of [cx - 31, cx + 31]) {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(sx - 2, cy - 1, 4, 2);
    ctx.fillRect(sx - 1, cy - 2, 2, 4);
  }
}

function drawMagmaAlcoveWindow(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = CALDERA_W;
  const h = 17;
  // Basalt Stone Window Frame + Thick Beveled Sill
  ctx.fillStyle = '#181110';
  ctx.fillRect(x - 2, y - 1, w + 4, h + 4);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x - 1, y, w + 2, h + 2);
  // Deep Indigo-Crimson Cavern Backdrop
  ctx.fillStyle = '#24121d';
  ctx.fillRect(x + 1, y + 2, w - 2, h - 4);
  // Layered Volcanic Silhouettes in upper glass
  ctx.fillStyle = '#3b1820';
  ctx.fillRect(x + 2, y + 7, 11, 6);
  ctx.fillRect(x + 5, y + 4, 5, 3);
  ctx.fillRect(x + w - 13, y + 6, 11, 7);
  ctx.fillRect(x + w - 10, y + 3, 5, 3);
  // Winding Glowing Magma Waterfall
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(x + 13, y + 2, 15, h - 4);
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(x + 16, y + 2, 9, h - 4);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 19, y + 2, 3, h - 4);
  // Carved Stone Sill beneath glass (above floating pill zone)
  ctx.fillStyle = '#57534e';
  ctx.fillRect(x, y + h - 2, w, 3);
  ctx.fillStyle = '#a8a29e';
  ctx.fillRect(x + 1, y + h - 2, w - 2, 1);
  // Crisp Iron Mullions
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(x + 13, y + 1, 2, h - 2);
  ctx.fillRect(x + 26, y + 1, 2, h - 2);
}

function drawMagmaSmelter(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Riveted Iron Chimney Stack rising into north wall
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(x + 10, y - 4, 13, 9);
  ctx.fillStyle = '#57534e';
  ctx.fillRect(x + 12, y - 4, 9, 8);
  ctx.fillStyle = '#a8a29e';
  ctx.fillRect(x + 13, y - 4, 2, 8);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + 10, y + 1, 13, 2);

  // Tapered 2.5D Domed Stone & Cast-Iron Blast Furnace Body
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(x + 5, y + 3, 23, 3);
  ctx.fillRect(x + 3, y + 5, 27, h - 7);
  ctx.fillStyle = '#44403c';
  ctx.fillRect(x + 6, y + 4, 21, 3);
  ctx.fillRect(x + 4, y + 6, 25, h - 9);
  // Top highlight stone crown & side shading
  ctx.fillStyle = '#78716c';
  ctx.fillRect(x + 6, y + 4, 21, 2);
  ctx.fillRect(x + 5, y + 6, 23, 2);
  ctx.fillStyle = '#292524';
  ctx.fillRect(x + 26, y + 6, 3, h - 9);

  // Deep Arched Firebox Mouth & Layered Glowing Coals
  ctx.fillStyle = '#450a0a';
  ctx.fillRect(x + 7, y + 10, 19, 18);
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(x + 9, y + 11, 15, 16);
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(x + 10, y + 14, 13, 13);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x + 12, y + 19, 9, 7);
  // Vertical Iron Grate Bars & Stone Arch Keystone
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(x + 12, y + 16, 2, 11);
  ctx.fillRect(x + 19, y + 16, 2, 11);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + 15, y + 9, 3, 2);

  // Brass Air Nozzle + Wooden-and-Crimson Leather Bellows on Right
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + 28, y + 15, 5, 3);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 32, y + 10, 13, 12);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 33, y + 11, 11, 10);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(x + 34, y + 12, 9, 7);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(x + 34, y + 14, 9, 1);
  ctx.fillRect(x + 34, y + 17, 9, 1);

  // 3D Iron Ore Bin filled with Gold & Ember Nuggets
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(x + 31, y + 22, 15, 8);
  ctx.fillStyle = '#57534e';
  ctx.fillRect(x + 32, y + 23, 13, 6);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 34, y + 21, 3, 3);
  ctx.fillRect(x + 38, y + 20, 4, 3);
  ctx.fillStyle = '#fb923c';
  ctx.fillRect(x + 41, y + 21, 3, 2);
}

function drawObsidianAnvilHearth(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  const cx = x + Math.floor(w / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.44)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // Elevated 3/4 Carved Basalt Forgemaster Dais (top deck + shaded front stone step)
  ctx.fillStyle = '#18181b';
  ctx.fillRect(x + 2, y + 11, w - 4, h - 13);
  ctx.fillStyle = '#52525b';
  ctx.fillRect(x + 3, y + 12, w - 6, 12);
  ctx.fillStyle = '#71717a';
  ctx.fillRect(x + 4, y + 12, w - 8, 2);
  ctx.fillStyle = '#27272a';
  ctx.fillRect(x + 3, y + 24, w - 6, 5);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 3, y + 23, w - 6, 1);
  // Hearth Coal Trough Accent on front rim
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(cx - 10, y + 25, 20, 3);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(cx - 8, y + 26, 16, 1);

  // Rear Molten Crest Shrine Pedestal (centered north of anvil)
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(cx - 8, y + 1, 16, 7);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(cx - 7, y + 2, 14, 5);
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(cx - 4, y + 3, 8, 3);

  // Iron-Hooped Oak Log Stump
  ctx.fillStyle = '#451a03';
  ctx.fillRect(cx - 7, y + 14, 14, 10);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(cx - 6, y + 14, 12, 9);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(cx - 4, y + 14, 3, 9);
  ctx.fillStyle = '#334155';
  ctx.fillRect(cx - 7, y + 18, 14, 2);

  // Unmistakable High-Contrast 16-Bit Horned Steel/Obsidian Blacksmith Anvil
  ctx.fillStyle = '#09090b';
  ctx.fillRect(cx - 9, y + 12, 18, 3); // foot outline
  ctx.fillRect(cx - 5, y + 9, 10, 4);  // waist
  ctx.fillRect(cx - 13, y + 5, 26, 5); // crown
  ctx.fillRect(cx - 16, y + 6, 4, 3);  // pointed horn
  // Metallic face & crisp specular highlight
  ctx.fillStyle = '#475569';
  ctx.fillRect(cx - 8, y + 12, 16, 2);
  ctx.fillRect(cx - 4, y + 10, 8, 2);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(cx - 12, y + 6, 24, 3);
  ctx.fillRect(cx - 15, y + 7, 3, 1);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(cx - 10, y + 6, 19, 1);
  // Glowing white-hot forged blade/ingot across anvil table
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(cx - 6, y + 4, 11, 2);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(cx - 4, y + 4, 7, 1);

  // Left: Round Wooden Quench Barrel with Iron Hoops & Standing Smith Tongs
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 5, y + 14, 10, 10);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 6, y + 15, 8, 8);
  ctx.fillStyle = '#52525b';
  ctx.fillRect(x + 5, y + 19, 10, 1);
  ctx.fillStyle = '#14b8a6';
  ctx.fillRect(x + 6, y + 15, 8, 3);
  ctx.fillStyle = '#99f6e4';
  ctx.fillRect(x + 8, y + 15, 3, 1);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + 16, y + 15, 2, 7);

  // Right: Glowing Molten Crucible Pot & Forgemaster Hammer
  ctx.fillStyle = '#292524';
  ctx.fillRect(x + w - 15, y + 14, 9, 8);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(x + w - 14, y + 15, 7, 3);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x + w - 13, y + 15, 5, 2);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + w - 13, y + 23, 7, 1);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x + w - 7, y + 21, 3, 4);
}

function drawVolcanicSupplyCounter(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // 3/4 Lavaridge Relic Display Counter (honey-walnut top + paneled mahogany cabinetry below)
  ctx.fillStyle = '#291206';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 7);
  // Top tabletop deck
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 3, y + 6, w - 6, 12);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 4, y + 6, w - 8, 2);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + 3, y + 17, w - 6, 2);
  // Detailed Carved Front Cabinet Panels + Brass Handles (eliminates empty brown rectangle!)
  ctx.fillStyle = '#5c2b0e';
  ctx.fillRect(x + 3, y + 19, w - 6, 10);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 6, y + 21, 10, 6);
  ctx.fillRect(x + 19, y + 21, 10, 6);
  ctx.fillRect(x + 32, y + 21, 10, 6);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 10, y + 23, 2, 1);
  ctx.fillRect(x + 23, y + 23, 2, 1);
  ctx.fillRect(x + 36, y + 23, 2, 1);
  // Crimson velvet runner draped center front
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(x + 21, y + 16, 6, 4);

  // Left: Round Pixel-Shaded Dusk Ball & Ultra Ball on Velvet Pads
  // Dusk Ball
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 6, y + 8, 7, 7);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(x + 7, y + 9, 5, 3);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(x + 8, y + 9, 2, 1);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x + 7, y + 12, 5, 2);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(x + 9, y + 11, 1, 2);
  // Ultra Ball
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 15, y + 8, 7, 7);
  ctx.fillStyle = '#27272a';
  ctx.fillRect(x + 16, y + 9, 5, 3);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 16, y + 9, 1, 2);
  ctx.fillRect(x + 20, y + 9, 1, 2);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 16, y + 12, 5, 2);
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 18, y + 11, 1, 2);

  // Right: Faceted Fire Stone & Dawn Stone inside Glass Cloche Domes
  for (const [dx, core, hi] of [
    [x + 25, '#ef4444', '#fde047'],
    [x + 35, '#0284c7', '#bae6fd'],
  ] as const) {
    // Glass cloche dome + dark stone plinth
    ctx.fillStyle = '#334155';
    ctx.fillRect(dx, y + 14, 8, 2);
    ctx.fillStyle = 'rgba(224, 242, 254, 0.34)';
    ctx.fillRect(dx + 1, y + 6, 6, 8);
    ctx.fillRect(dx + 2, y + 5, 4, 1);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(dx + 1, y + 7, 1, 5);
    // Faceted stone crystal
    ctx.fillStyle = core;
    ctx.fillRect(dx + 2, y + 9, 4, 5);
    ctx.fillRect(dx + 3, y + 8, 2, 1);
    ctx.fillStyle = hi;
    ctx.fillRect(dx + 3, y + 10, 2, 2);
  }
}

function drawHinokiMineralOnsen(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(x + 1, y + h - 3, w - 2, 4);

  // Lavaridge Warm Hinoki Cedar Timber Frame
  ctx.fillStyle = '#5c2b0e';
  ctx.fillRect(x + 1, y + 3, w - 2, h - 5);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 2, y + 4, w - 4, h - 7);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + 3, y + 4, w - 6, 2);

  // Geothermal Turquoise-Aqua Mineral Water Pool with Depth & Pebbles
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(x + 5, y + 7, w - 10, h - 13);
  ctx.fillStyle = '#14b8a6';
  ctx.fillRect(x + 6, y + 8, w - 12, h - 15);
  ctx.fillStyle = '#2dd4bf';
  ctx.fillRect(x + 7, y + 9, w - 14, h - 17);
  // Subtle submerged river pebbles
  ctx.fillStyle = '#0d9488';
  ctx.fillRect(x + 9, y + 16, 3, 2);
  ctx.fillRect(x + 18, y + 11, 2, 2);

  // Multi-Tone Sculpted Volcanic River Boulders with Mossy Tufts framing Corners
  ctx.fillStyle = '#292524';
  ctx.fillRect(x, y + 1, 9, 7);
  ctx.fillRect(x + w - 9, y + h - 11, 9, 9);
  ctx.fillStyle = '#57534e';
  ctx.fillRect(x + 1, y + 2, 7, 5);
  ctx.fillRect(x + w - 8, y + h - 10, 7, 7);
  ctx.fillStyle = '#a8a29e';
  ctx.fillRect(x + 2, y + 2, 4, 2);
  ctx.fillRect(x + w - 7, y + h - 10, 4, 2);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(x + 1, y + 4, 2, 2);

  // Angled Green Bamboo Shishi-Odoshi Water Spout
  ctx.fillStyle = '#166534';
  ctx.fillRect(x + 4, y + 1, 7, 4);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(x + 5, y + 1, 5, 2);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(x + 9, y + 4, 2, 5);

  // Golden-Wood Oke Bath Bucket (top-right rim) & Folded Striped Towel (bottom-left deck)
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + w - 10, y + 2, 6, 5);
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(x + w - 9, y + 3, 4, 3);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 4, y + h - 5, 7, 3);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(x + 5, y + h - 4, 5, 1);
}

function drawForgemasterLedgerDesk(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 2 * TILE_SIZE;
  const h = 2 * TILE_SIZE;
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.fillRect(x + 2, y + h - 3, w - 4, 4);

  // 3/4 Brass-Cornered Forgemaster Study Desk with Front Drawers
  ctx.fillStyle = '#291206';
  ctx.fillRect(x + 2, y + 5, w - 4, h - 7);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 3, y + 6, w - 6, 15);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 4, y + 6, w - 8, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 3, y + 6, 2, 2);
  ctx.fillRect(x + w - 5, y + 6, 2, 2);
  // Shaded Front Drawer Cabinets & Brass Pulls
  ctx.fillStyle = '#5c2b0e';
  ctx.fillRect(x + 3, y + 21, w - 6, 7);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 5, y + 23, 9, 4);
  ctx.fillRect(x + 17, y + 23, 9, 4);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 9, y + 24, 2, 1);
  ctx.fillRect(x + 21, y + 24, 2, 1);

  // Open Crimson-Bound Forgemaster Tome + Feather Quill & Inkwell
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(x + 4, y + 8, 13, 11);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x + 5, y + 9, 5, 9);
  ctx.fillRect(x + 11, y + 9, 5, 9);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(x + 6, y + 11, 3, 1);
  ctx.fillRect(x + 12, y + 12, 3, 1);
  ctx.fillStyle = '#181425';
  ctx.fillRect(x + 15, y + 8, 2, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 16, y + 5, 2, 4);

  // 3D Gilded Anvil Trophy + Rolled Blueprint Scroll
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 20, y + 14, 7, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 20, y + 8, 7, 5);
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(x + 21, y + 9, 4, 2);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(x + 19, y + 17, 9, 3);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(x + 23, y + 17, 1, 3);
}

function drawEmberBrazier(ctx: CanvasRenderingContext2D, x: number, y: number) {
  // Warm radial firelight + crisp Pokémon Gym Fluted Stone & Cast-Iron Brazier Pillar
  drawPixelShadow(ctx, x + 8, y + 13, 8, 4, 'rgba(234, 88, 12, 0.28)');
  drawPixelShadow(ctx, x + 8, y + 13, 5, 2, 'rgba(0, 0, 0, 0.4)');
  // Stone pedestal base & gold collar
  ctx.fillStyle = '#292524';
  ctx.fillRect(x + 4, y + 10, 8, 4);
  ctx.fillStyle = '#57534e';
  ctx.fillRect(x + 5, y + 9, 6, 4);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(x + 4, y + 8, 8, 1);
  // Wide flared cast-iron ember bowl
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(x + 2, y + 4, 12, 5);
  ctx.fillStyle = '#44403c';
  ctx.fillRect(x + 2, y + 4, 12, 2);
  // Glowing red coal bed base
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(x + 4, y + 2, 8, 3);
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(x + 5, y + 1, 6, 3);
}

// Authentic Gen 4/5 Hoenn Lavaridge Leader Flannery (18x21) — Natural anime eyes, fluffy twin ponytails
const FLANNERY_PALETTE: Record<string, string> = {
  K: '#181425', // crisp dark outline
  R: '#dc2626', // bright flame hair
  r: '#991b1b', // deep crimson hair shadow
  O: '#f97316', // fiery hair highlight & halter trim
  Y: '#fde047', // yellow hair ties & badge belt
  S: '#fcd2b0', // natural warm skin
  s: '#e8a37c', // skin shadow
  E: '#450a0a', // dark expressive anime iris
  W: '#ffffff', // crisp eye catchlight
  T: '#292524', // dark charcoal Lavaridge top
  t: '#44403c', // top highlight
  B: '#2563eb', // blue denim jeans
  b: '#1d4ed8', // shaded denim
};

const FLANNERY_MATRIX: string[] = [
  '....KKKKKKKKKK....',
  '..KKRRRRRRRRRRKK..',
  '.KRRRROORRRROORRK.',
  'KRRRYYRRRRRRRRYYRK',
  'KRr.KSSSSSSSSK.rRK',
  'KK..KSWKSSKWSK..KK',
  '....KSEKSSKESK....',
  '....KSSSSSSSSK....',
  '....KKsSSSSsKK....',
  '.....KTTTTTTK.....',
  '....KTTYYYYTTK....',
  '...KSSKTOOTKSSK...',
  '...KSSKTTTTKSSK...',
  '....KKKRROORRRKK..',
  '.....KBBBBBBBBK...',
  '.....KBBBBBBBBK...',
  '.....KBBbKKbBBK...',
  '.....KBBK..KBBK...',
  '.....KTTK..KTTK...',
  '.....KORK..KORK...',
  '.....KKK....KKK...',
];

function drawSmithFlannery(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number) {
  const bob = Math.sin(tick * 0.085) * 0.45;
  ctx.save();
  drawPixelShadow(ctx, x + 8, y + 15, 7, 3);
  drawPixelMatrix(ctx, FLANNERY_MATRIX, FLANNERY_PALETTE, x - 1, Math.round(y - 6 + bob), 1, false);
  ctx.restore();
}

// Adorable Sculpted 18x13 2-Frame Torkoal (Domed charcoal shell, glowing orange vents, cute forward head)
const TORKOAL_PALETTE: Record<string, string> = {
  K: '#181425',
  D: '#3f3f46', // dark shell base
  M: '#52525b', // shell dome highlight
  d: '#27272a', // shell underside
  O: '#f97316', // tortoise skin
  r: '#c2410c', // shaded skin
  R: '#ef4444', // glowing shell vent
  Y: '#fde047', // golden vent/rim
  W: '#ffffff',
};

const TORKOAL_FRAMES: string[][] = [
  [
    '.....KKKKKKKK.....',
    '...KKMMMMMMMMKK...',
    '..KMMDDRRRRDDMMK..',
    '.KMDDRYYDDRYYDDMK.',
    'KDDDDDDDDDDDDDDDDK',
    'KDDYDDDRRRRDDDYDDK',
    'KdYYYYYYYYYYYYYYdK',
    'KKOOOKKKKKKKKOOOKK',
    '.KOOWKKKKKKKWOOK..',
    '.KOOOK......KOOOK.',
    '.KOrOK......KOrOK.',
    '..KKK........KKK..',
  ],
  [
    '.....KKKKKKKK.....',
    '...KKMMMMMMMMKK...',
    '..KMMDDYYYYDDMMK..',
    '.KMDDRYYDDRYYDDMK.',
    'KDDDDDDDDDDDDDDDDK',
    'KDDYDDDOOOODDDYDDK',
    'KdYYYYYYYYYYYYYYdK',
    'KKOOOKKKKKKKKOOOKK',
    '.KOOWKKKKKKKWOOK..',
    '.KOOOK......KOOOK.',
    '.KOrOK......KOrOK.',
    '..KKK........KKK..',
  ],
];

function drawForgeTorkoal(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number, happy: boolean) {
  const cx = x + 8;
  const cy = y + 13;
  const puffY = (tick * 0.24) % 9;

  ctx.save();
  drawPixelShadow(ctx, cx, cy + 2, 8, 3);
  drawPixelShadow(ctx, cx, cy + 1, 7, 2, '#991b1b');

  const frameIdx = happy ? Math.floor(tick / 8) % 2 : Math.floor(tick / 22) % 2;
  const bounce = Math.sin(tick * (happy ? 0.25 : 0.09)) * (happy ? 1.1 : 0.35);
  drawPixelMatrix(ctx, TORKOAL_FRAMES[frameIdx], TORKOAL_PALETTE, x - 1, Math.round(y + bounce), 1, false);

  // Cute billowing cotton-ball coal steam puffs rising smoothly from shell vent
  const alpha = Math.max(0.15, 0.85 - puffY * 0.08);
  ctx.fillStyle = `rgba(248, 250, 252, ${alpha.toFixed(2)})`;
  const sx = Math.round(cx - 2 + Math.sin(tick * 0.12) * 1.4);
  const sy = Math.round(y - 3 - puffY);
  ctx.fillRect(sx, sy, 4, 3);
  ctx.fillRect(sx + 1, sy - 1, 2, 1);

  if (happy && Math.floor(tick / 12) % 2 === 0) {
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(cx + 5, y - 5, 2, 2);
  }
  ctx.restore();
}

/** Render Smith Master Flannery portrait for the PokéGear/DS panel & Trainer Card. */
export function renderFlanneryPortrait(canvas: HTMLCanvasElement, frame = 0) {
  const size = 44;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  ctx.fillStyle = '#450a0a';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(0, 0, size, 28);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(0, 28, size, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(0, 28, size, 1);

  const bob = Math.abs(frame) % 2 === 1 ? 1 : 0;
  drawPixelMatrix(ctx, FLANNERY_MATRIX, FLANNERY_PALETTE, 4, 1 + bob, 2, false);
}

/** Render Forge Partner Torkoal portrait for the PokéGear/DS panel & Dialogue box. */
export function renderTorkoalPortrait(canvas: HTMLCanvasElement, frame = 0) {
  const size = 44;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);

  ctx.fillStyle = '#291206';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(0, 0, size, 29);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(0, 29, size, 2);

  const f = Math.abs(frame) % TORKOAL_FRAMES.length;
  drawPixelMatrix(ctx, TORKOAL_FRAMES[f], TORKOAL_PALETTE, 4, 10 - f, 2, false);
}

export function drawEmberForgeDynamic(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator
) {
  const sideState = getCachedSideQuests();
  const crestActive = emberForgeVisualState.crestLit || sideState.emberForgeCompleted;
  const W = EMBER_FORGE_COLS * TILE_SIZE;

  // 1. Live Glowing Magma Waterfalls & Embers in Upper Caldera Windows
  for (const wx of [LEFT_CALDERA_X, RIGHT_CALDERA_X]) {
    const flowY = Math.floor((tick * 0.14) % 9);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(wx + 20, CALDERA_Y + 2 + (flowY % 7), 2, 3);
    ctx.fillRect(wx + 18, CALDERA_Y + 4 + ((flowY + 4) % 6), 2, 2);
    // Crisp mullions re-stamped
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(wx + 13, CALDERA_Y + 1, 2, 14);
    ctx.fillRect(wx + 26, CALDERA_Y + 1, 2, 14);
  }

  // 2. Flowing Magma Energy Pips along Upper Back Hearth Conduit (behind Flannery!)
  if (emberForgeVisualState.heatingActive || crestActive) {
    const speed = emberForgeVisualState.heatingActive ? 0.95 : 0.45;
    const pip = Math.floor((tick * speed) % 34);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(3 * TILE_SIZE + 12 + pip, 2 * TILE_SIZE + 9, 3, 2);
  }

  // 3. Pulsing Magma Smelter Fire & Pumping Leather Bellows (1..3, 2..3)
  const fireFlicker = Math.sin(tick * 0.24) > 0;
  ctx.fillStyle = fireFlicker ? '#fef08a' : '#f97316';
  ctx.fillRect(1 * TILE_SIZE + 12, 2 * TILE_SIZE + 18, 10, 5);
  if (emberForgeVisualState.heatingActive || fireFlicker) {
    ctx.fillStyle = 'rgba(251, 146, 60, 0.34)';
    ctx.fillRect(1 * TILE_SIZE + 9, 2 * TILE_SIZE + 13, 16, 13);
  }
  if (emberForgeVisualState.heatingActive) {
    const squeeze = Math.floor(tick / 6) % 2;
    ctx.fillStyle = '#fde047';
    ctx.fillRect(1 * TILE_SIZE + 34 + squeeze, 2 * TILE_SIZE + 14, 9 - squeeze * 2, 2);
  }

  // 4. Obsidian Anvil Molten Core & Crest Shrine Pedestal Flame (6..8, 2..3)
  const anvilGlow = crestActive || emberForgeVisualState.heatingActive || Date.now() < anvilSparkUntil;
  if (anvilGlow) {
    ctx.fillStyle = Math.floor(tick / 8) % 2 === 0 ? '#fef08a' : '#fb923c';
    ctx.fillRect(7 * TILE_SIZE + 3, 2 * TILE_SIZE + 25, 10, 2);
    if (crestActive) {
      ctx.fillStyle = Math.floor(tick / 10) % 2 === 0 ? '#fde047' : '#f97316';
      ctx.fillRect(7 * TILE_SIZE + 6, 2 * TILE_SIZE + 2, 4, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(7 * TILE_SIZE + 7, 2 * TILE_SIZE + 3, 2, 2);
    }
  }

  // 5. Hinoki Mineral Onsen Ripples + Pouring Bamboo Spout Froth + Steam (1..2, 7..8)
  const onsenWave = Math.floor(tick / 12) % 2;
  ctx.fillStyle = '#ccfbf1';
  ctx.fillRect(1 * TILE_SIZE + 8 + onsenWave * 2, 7 * TILE_SIZE + 11, 5, 1);
  ctx.fillRect(1 * TILE_SIZE + 15 - onsenWave * 2, 7 * TILE_SIZE + 17, 5, 1);
  // Frothy splash beneath bamboo spout
  ctx.fillStyle = onsenWave === 0 ? '#ffffff' : '#99f6e4';
  ctx.fillRect(1 * TILE_SIZE + 9, 7 * TILE_SIZE + 9, 3, 2);
  const onsenSteam = (tick * 0.2) % 10;
  ctx.fillStyle = `rgba(204, 251, 241, ${(0.68 - onsenSteam * 0.06).toFixed(2)})`;
  ctx.fillRect(1 * TILE_SIZE + 8 + Math.sin(tick * 0.14) * 1.5, 7 * TILE_SIZE + 7 - onsenSteam, 2, 3);
  ctx.fillRect(1 * TILE_SIZE + 18 - Math.sin(tick * 0.11) * 1.5, 7 * TILE_SIZE + 9 - ((onsenSteam + 4) % 10), 2, 2);

  // 6. Animated Multi-Tone Fire Plumes on Corner Pedestal Braziers & Side Wall Sconces
  for (const bx of [1 * TILE_SIZE, 13 * TILE_SIZE]) {
    const by = 10 * TILE_SIZE;
    const sway = Math.round(Math.sin(tick * 0.22 + bx) * 1);
    const fFlip = Math.floor(tick / 7) % 2;
    ctx.fillStyle = '#f97316';
    ctx.fillRect(bx + 5, by - 1, 6, 3);
    ctx.fillStyle = fFlip === 0 ? '#fde047' : '#fb923c';
    ctx.fillRect(bx + 6 + sway, by - 3, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx + 7, by + 1, 2, 2);
  }
  for (const ty of [82, 132]) {
    for (const tx of [5, W - 12]) {
      const sFlip = Math.floor(tick / 7) % 2;
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(tx + 2, ty + 1, 3, 3);
      ctx.fillStyle = sFlip === 0 ? '#fde047' : '#fb923c';
      ctx.fillRect(tx + 2 + sFlip, ty - 1, 2, 3);
    }
  }

  // 7. Smith Master Flannery (5, 3) & Torkoal (9, 3)
  drawSmithFlannery(ctx, 5 * TILE_SIZE, 3 * TILE_SIZE, tick);
  const torkoalHappy = Date.now() < torkoalHappyUntil || emberForgeVisualState.torkoalFed;
  drawForgeTorkoal(ctx, 9 * TILE_SIZE, 3 * TILE_SIZE, tick, torkoalHappy);

  // 8. Animated PMD Smithing Spirit Groudon at (9, 7) with Stepped Shadow
  const grCx = 9 * TILE_SIZE + 8;
  const grCy = 7 * TILE_SIZE + 11;
  ctx.save();
  drawPixelShadow(ctx, grCx, grCy + 4, 10, 4, 'rgba(220, 38, 38, 0.22)');
  drawPixelShadow(ctx, grCx, grCy + 3, 8, 3, 'rgba(0, 0, 0, 0.34)');
  const drewGroudon = pmdAnimator?.draw(ctx, 'groudon', 'idle', 'down', grCx, grCy, tick, 0.72);
  if (!drewGroudon) {
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(grCx - 5, grCy - 9, 10, 9);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(grCx - 3, grCy - 7, 2, 2);
    ctx.fillRect(grCx + 1, grCy - 7, 2, 2);
  }
  ctx.restore();

  // 9. Crisp DS Double-Layered Gold & White Corner Highlight Brackets
  if (highlightedForgePropId) {
    const hi = EMBER_FORGE_PROPS.find((p) => p.id === highlightedForgePropId);
    if (hi) {
      const pulse = 0.72 + 0.28 * Math.sin(tick * 0.14);
      const isNpc =
        hi.id === 'smith-flannery' || hi.id === 'forge-torkoal' || hi.id === 'guardian-groudon';
      const bxHi = hi.x * TILE_SIZE - 2;
      const byHi = hi.y * TILE_SIZE - (isNpc ? 8 : 2);
      const bwHi = hi.w * TILE_SIZE + 4;
      const bhHi = hi.h * TILE_SIZE + (isNpc ? 10 : 4);
      const arrowBob = Math.round(Math.sin(tick * 0.16) * 1.5);

      ctx.save();
      ctx.globalAlpha = pulse;
      // Outer dark pixel outline + crisp gold L-brackets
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
      const ayArrow = byHi - 6 + arrowBob;
      ctx.fillStyle = '#181425';
      ctx.fillRect(cxArrow - 3, ayArrow - 1, 7, 2);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cxArrow - 2, ayArrow, 5, 2);
      ctx.fillRect(cxArrow - 1, ayArrow + 2, 3, 2);
      ctx.fillRect(cxArrow, ayArrow + 4, 1, 1);
      ctx.restore();
    }
  }

  // 10. Burst Ember Spark Particles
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

  // 11. Floating Celebration Text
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
