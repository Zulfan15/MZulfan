import { drawPixelText } from '../devScene';
import { TILE_SIZE } from '../sprites';
import { isCitadelSealUnlocked } from './digiCitadelSeals';
import {
  createDigiInteriorBaseCollision,
  type DigiInteriorProp,
} from './digiInteriorShared';
import {
  drawDigiInteriorGuardians,
  renderDigiWaves,
  type DigiGuardianPlacement,
} from './digiSceneBase';
import type { Dir } from '../types';

export const OBSIDIAN_COLS = 31;
export const OBSIDIAN_ROWS = 28;
export const OBSIDIAN_FRAME_BG = '#140b0e';

export const OBSIDIAN_SPAWN: { x: number; y: number; dir: Dir } = {
  x: 15,
  y: 25,
  dir: 'up',
};

function buildObsidianCollision(): Uint8Array {
  const w = OBSIDIAN_COLS;
  const h = OBSIDIAN_ROWS;
  const coll = createDigiInteriorBaseCollision(w, h, 15, 3);

  // Stepped Basalt-Fortress Cruciform Corner Cutaways
  for (let y = 0; y <= 8; y++) {
    for (let x = 0; x <= 3; x++) coll[y * w + x] = 1;
    for (let x = 27; x <= 30; x++) coll[y * w + x] = 1;
  }
  for (let y = 21; y < h; y++) {
    for (let x = 0; x <= 3; x++) coll[y * w + x] = 1;
    for (let x = 27; x <= 30; x++) coll[y * w + x] = 1;
  }

  // Zone 1 — Foundry Narthex Foyer (y = 20..26, x = 4..26)
  // Ember Oath Stele (5..7, 22..23), 4-Seal Chronicle Lectern (9..11, 24..25), Dragon Anvil Forge (23..25, 22..23)
  for (let y = 22; y <= 23; y++) {
    for (let x = 5; x <= 7; x++) coll[y * w + x] = 1;
    for (let x = 23; x <= 25; x++) coll[y * w + x] = 1;
  }
  for (let y = 24; y <= 25; y++) {
    for (let x = 9; x <= 11; x++) coll[y * w + x] = 1;
  }
  // SE Volcanic Forgemaster NPC (20, 24) & Molten Ingot Brazier Stand (21, 24) + Stone Ember Lanterns (12, 25) & (18, 25)
  coll[24 * w + 20] = 1;
  coll[24 * w + 21] = 1;
  coll[25 * w + 12] = 1;
  coll[25 * w + 18] = 1;

  // Forged-Iron & Obsidian Portcullis Archway Divider (y = 20): solid wing walls (1..4 & 26..29) + Arch Piers (12, 20) & (18, 20)
  for (let x = 1; x <= 4; x++) coll[20 * w + x] = 1;
  for (let x = 26; x <= 29; x++) coll[20 * w + x] = 1;
  coll[20 * w + 12] = 1;
  coll[20 * w + 18] = 1;

  // Zone 2 — Twin Bubbling Magma Canals (x = 6..8 & x = 22..24, y = 11..19)
  // Single Forged-Iron & Basalt Chain Drawbridge per side at y = 14..15 leading to BryweLudramon & Fanglongmon RM
  for (let y = 11; y <= 19; y++) {
    if (y === 14 || y === 15) continue;
    for (let x = 6; x <= 8; x++) coll[y * w + x] = 1;
    for (let x = 22; x <= 24; x++) coll[y * w + x] = 1;
  }

  // 4 Towering Jagged Magma-Veined Basalt Obelisk Spires in Sanctuary Wing Corners
  coll[11 * w + 2] = 1;
  coll[18 * w + 2] = 1;
  coll[11 * w + 28] = 1;
  coll[18 * w + 28] = 1;

  // Zone 3 — Basalt Colonnade Pillars + Center Dragon Crucible Plinth + Wing Guardian Bastions
  for (const py of [17, 12, 8] as const) {
    coll[py * w + 12] = 1;
    coll[py * w + 18] = 1;
  }
  coll[14 * w + 15] = 1;
  for (let y = 12; y <= 16; y++) {
    coll[y * w + 1] = 1;
    coll[y * w + 29] = 1;
  }
  coll[14 * w + 3] = 1;
  coll[14 * w + 27] = 1;

  // Zone 4 — Elevated Sovereign Volcanic Terrace, 2-Tile Vertical Riser (y = 7..8), NW Skull Vault & NE Blacksmith Foundry
  for (let y = 3; y <= 8; y++) {
    coll[y * w + 8] = 1;
    coll[y * w + 22] = 1;
  }
  for (let y = 7; y <= 8; y++) {
    for (let x = 9; x <= 12; x++) coll[y * w + x] = 1;
    for (let x = 18; x <= 21; x++) coll[y * w + x] = 1;
  }
  // Sovereign Imperial Dragon-Horn Throne & Volcanic Fire-Bowls flanking RagnaLoardmon (15, 5)
  coll[5 * w + 15] = 1;
  coll[4 * w + 12] = 1;
  coll[4 * w + 18] = 1;
  coll[4 * w + 10] = 1;
  coll[4 * w + 20] = 1;

  // NW Ancient Dragon-Skull Relic Vault (4..7, 3..8): Relic Tablets (4..7,3), Ivory Dragon-Skull Altar (5..6,5), Brazier Tripod (4,7)
  for (let x = 4; x <= 7; x++) coll[3 * w + x] = 1;
  coll[5 * w + 5] = 1;
  coll[5 * w + 6] = 1;
  coll[7 * w + 4] = 1;

  // NE Volcanic Blacksmith Foundry (23..26, 3..8): Armor & Blade Rack (23..26,3), Quenching Trough & Bench (24..25,5), Dragon Standard (26,7)
  for (let x = 23; x <= 26; x++) coll[3 * w + x] = 1;
  coll[5 * w + 24] = 1;
  coll[5 * w + 25] = 1;
  coll[7 * w + 26] = 1;

  return coll;
}

export const OBSIDIAN_COLLISION = buildObsidianCollision();

export const OBSIDIAN_PROPS: DigiInteriorProp[] = [
  {
    id: 'ragnaloardmon',
    kind: 'npc',
    x: 15,
    y: 5,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'digi:obsidian:ragnaloardmon' },
    label: '🔥 RagnaLoardmon · Legend-Arms',
    style: 'obsidian-fortress',
    labelLift: -0.15,
    scrollTarget: 'obsidian-deck',
    tabTarget: 'sanctuary',
    hint: 'RagnaLoardmon, Sovereign of Legend-Arms wielding Durandamon & BryweLudramon, awaits atop the North Terrace! Defeat all 3 Guardians to awaken the Obsidian Seal.',
  },
  {
    id: 'furnace-core-altar',
    kind: 'prop',
    x: 14,
    y: 2,
    w: 3,
    h: 1,
    target: { type: 'event', name: 'digi:obsidian:altar' },
    label: '🌋 Dragon-Furnace Core Altar',
    style: 'obsidian-fortress',
    labelLift: -0.1,
    scrollTarget: 'obsidian-deck',
    tabTarget: 'sanctuary',
    hint: 'Blazing Circular Dragon-Furnace Core linking Mount Infinity’s Obsidian Dragon Citadel directly to the volcanic NW Corner Islet.',
  },
  {
    id: 'bryweludramon',
    kind: 'npc',
    x: 3,
    y: 14,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'digi:obsidian:bryweludramon' },
    label: '🛡️ BryweLudramon · Scarlet Shield',
    style: 'obsidian-fortress',
    labelLift: 1.8,
    scrollTarget: 'obsidian-deck',
    tabTarget: 'sanctuary',
    hint: 'BryweLudramon, West Bastion Shield Guardian — tests challengers with Chrome Digizoid Flame Shields in Wave 1 of the Obsidian Boss Trial.',
  },
  {
    id: 'fanglongmon_rm',
    kind: 'npc',
    x: 27,
    y: 14,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'digi:obsidian:fanglongmon_rm' },
    label: '🐲 Fanglongmon RM · Ruin Wyrm',
    style: 'obsidian-fortress',
    labelLift: 1.8,
    scrollTarget: 'obsidian-deck',
    tabTarget: 'sanctuary',
    hint: 'Fanglongmon (Ruin Mode), East Bastion Abyssal Wyrm — unleashes Taiji Ruin Claws & Soul Orbs in Wave 2 of the Obsidian Boss Trial.',
  },
  {
    id: 'dragon-crucible-altar',
    kind: 'prop',
    x: 15,
    y: 14,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'digi:obsidian:crucible' },
    label: '🔥 Obsidian Dragon Crucible',
    style: 'obsidian-fortress',
    labelLift: -0.45,
    scrollTarget: 'obsidian-deck',
    tabTarget: 'relics',
    hint: 'Central octagonal volcanic-iron crucible cradling a molten Dragon-Core Ember. Gather Ember Shards from Boss Trials & the Dragon Anvil to forge Relic Charms!',
  },
  {
    id: 'magma-caldera-spring',
    kind: 'prop',
    x: 6,
    y: 16,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'digi:obsidian:spring' },
    label: '♨️ Magma Caldera Spring',
    style: 'obsidian-fortress',
    labelLift: -0.1,
    scrollTarget: 'obsidian-deck',
    tabTarget: 'sanctuary',
    hint: 'Geothermal mineral-gold caldera vents deep within Mount Infinity — burns away fatigue, restores 100% Party HP, and refills Magma Elixirs!',
  },
  {
    id: 'ember-oath-stele',
    kind: 'prop',
    x: 5,
    y: 22,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'digi:obsidian:oath' },
    label: '🪨 Dragon-Rune Oath Stele',
    style: 'obsidian-fortress',
    labelLift: 0.4,
    scrollTarget: 'obsidian-deck',
    tabTarget: 'crucible',
    hint: 'Draw a daily Volcanic Dragon Omen for an active Boss Arena buff, or engrave your Legend-Arms vow onto the glowing Basalt Oath Stele.',
  },
  {
    id: 'obsidian-chronicle',
    kind: 'prop',
    x: 9,
    y: 24,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'digi:obsidian:chronicle' },
    label: '📜 4-Seal Volcanic Chronicle',
    style: 'obsidian-fortress',
    labelLift: 0.4,
    scrollTarget: 'obsidian-deck',
    tabTarget: 'license',
    hint: 'Obsidian Warden ledger tracking your Rank, Provisioner discounts, Daily 3/3 Stamps, and all 4 Citadel Seals across File Island.',
  },
  {
    id: 'dragon-anvil-forge',
    kind: 'prop',
    x: 23,
    y: 22,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'digi:obsidian:forge' },
    label: '⚒️ Dragon-Blade Anvil Forge',
    style: 'obsidian-fortress',
    labelLift: 0.4,
    scrollTarget: 'obsidian-deck',
    tabTarget: 'forge',
    hint: 'Hammer molten blades on the Masterwork Anvil while balancing Bellows Heat & Quench Trough to earn permanent +20% Dragon-Forge ATK!',
  },
  {
    id: 'obsidian-exit',
    kind: 'exit',
    x: 15,
    y: 27,
    w: 1,
    h: 1,
    target: { type: 'place', id: 'digimon' },
    label: 'Exit',
    style: 'obsidian-fortress',
    hideLabel: true,
  },
];

const OBSIDIAN_GUARDIANS: readonly DigiGuardianPlacement[] = [
  {
    id: 'ragnaloardmon',
    tx: 15,
    ty: 5,
    facing: 'down',
    scaleFactor: 1.04,
    fallbackColor: '#f97316',
    auraColor: '#fbbf24',
    hoverBob: false,
    actionCycleOffset: 0,
  },
  {
    id: 'bryweludramon',
    tx: 3,
    ty: 14,
    facing: 'right',
    scaleFactor: 0.96,
    fallbackColor: '#dc2626',
    auraColor: '#fb923c',
    hoverBob: false,
    actionCycleOffset: 52,
  },
  {
    id: 'fanglongmon_rm',
    tx: 27,
    ty: 14,
    facing: 'left',
    scaleFactor: 0.98,
    fallbackColor: '#991b1b',
    auraColor: '#f97316',
    hoverBob: true,
    actionCycleOffset: 104,
  },
];

const PILLAR_POSITIONS: ReadonlyArray<[number, number, string]> = [
  [12, 20, '#b91c1c'],
  [18, 20, '#b91c1c'],
  [12, 17, '#c2410c'],
  [18, 17, '#c2410c'],
  [12, 12, '#dc2626'],
  [18, 12, '#dc2626'],
  [12, 8, '#991b1b'],
  [18, 8, '#991b1b'],
];

let cachedObsidianBg: HTMLCanvasElement | null = null;
let highlightedStationId: string | null = null;
let highlightUntilTick = 0;

export function setHighlightedObsidianStation(propId: string | null, durationTicks = 240): void {
  highlightedStationId = propId;
  highlightUntilTick = propId ? durationTicks : 0;
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string): void {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawPixelOval(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string
): void {
  ctx.fillStyle = color;
  const x0 = Math.round(cx);
  const y0 = Math.round(cy);
  for (let dy = -ry; dy <= ry; dy++) {
    const norm = dy / Math.max(1, ry);
    const hw = Math.max(1, Math.round(rx * Math.sqrt(Math.max(0, 1 - norm * norm))));
    ctx.fillRect(x0 - hw, y0 + dy, hw * 2, 1);
  }
}

/**
 * SoftwareCanvas-safe crisp scanline volcanic basalt spire / dragon horn polygon.
 */
function drawVolcanicSpireShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  by: number,
  halfBaseW: number,
  height: number,
  leanX: number,
  leftCol: string,
  rightCol: string,
  outlineCol = '#090608',
  veinCol = '#f97316'
): void {
  const h = Math.max(4, Math.round(height));
  for (let dy = 0; dy <= h; dy++) {
    const t = dy / h;
    const rowY = Math.round(by - dy);
    const xCenter = Math.round(cx + leanX * t);
    const hw = Math.max(0, Math.round(halfBaseW * (1 - t)));
    if (hw === 0) {
      px(ctx, xCenter - 1, rowY - 1, 2, 2, outlineCol);
      px(ctx, xCenter, rowY, 1, 1, veinCol);
      continue;
    }
    px(ctx, xCenter - hw - 1, rowY, hw * 2 + 2, 1, outlineCol);
    px(ctx, xCenter - hw, rowY, hw, 1, leftCol);
    px(ctx, xCenter, rowY, hw, 1, rightCol);
    if (dy > 2 && dy < h - 2 && dy % 3 !== 0) {
      px(ctx, xCenter - Math.max(1, Math.floor(hw * 0.3)), rowY, 1, 1, veinCol);
    }
  }
}

/**
 * Checkered Volcanic Iron-Plate & Basalt Hearthstone Floor Bays for Narthex & Upper Chambers.
 */
function drawIronHearthBay(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  tw: number,
  th: number,
  trimCol = '#ea580c',
  accentGold = '#f59e0b'
): void {
  const x = tx * TILE_SIZE;
  const y = ty * TILE_SIZE;
  const w = tw * TILE_SIZE;
  const h = th * TILE_SIZE;
  px(ctx, x, y, w, h, '#0d0709');
  px(ctx, x + 1, y + 1, w - 2, h - 2, trimCol);
  px(ctx, x + 2, y + 2, w - 4, h - 4, accentGold);
  const innerX = x + 3;
  const innerY = y + 3;
  const innerW = w - 6;
  const innerH = h - 6;
  const cell = 8;
  for (let cy = innerY; cy < innerY + innerH; cy += cell) {
    const row = Math.floor((cy - innerY) / cell);
    const ch = Math.min(cell, innerY + innerH - cy);
    for (let cx = innerX; cx < innerX + innerW; cx += cell) {
      const col = Math.floor((cx - innerX) / cell);
      const cw = Math.min(cell, innerX + innerW - cx);
      const light = (row + col) % 2 === 0;
      px(ctx, cx, cy, cw, ch, light ? '#3b2b2e' : '#24191c');
      if (light && cw > 3 && ch > 3) {
        px(ctx, cx + 1, cy + 1, cw - 2, 1, 'rgba(251, 146, 60, 0.16)');
      }
      px(ctx, cx, cy + ch - 1, cw, 1, '#140b0e');
      px(ctx, cx + cw - 1, cy, 1, ch, '#140b0e');
    }
  }
  // Bronze rivet corners
  for (const [gx, gy] of [
    [x + 5, y + 5],
    [x + w - 8, y + 5],
    [x + 5, y + h - 8],
    [x + w - 8, y + h - 8],
  ] as const) {
    px(ctx, gx, gy, 3, 3, '#fbbf24');
  }
}

/**
 * Dark Scorched Volcanic Charcoal-Obsidian & Antique-Bronze Ceremonial Carpet for Wing Guardian Sanctums.
 * High dark contrast lets both fiery-red BryweLudramon and violet-crimson Fanglongmon RM pop sharply.
 */
function drawDragonScaleWingCarpet(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  tw: number,
  th: number,
  fillCol = '#1c1317',
  trimCol = '#b45309'
): void {
  const x = tx * TILE_SIZE;
  const y = ty * TILE_SIZE;
  const w = tw * TILE_SIZE;
  const h = th * TILE_SIZE;
  px(ctx, x, y, w, h, '#090608');
  px(ctx, x + 2, y + 2, w - 4, h - 4, '#5c2d0c');
  px(ctx, x + 3, y + 3, w - 6, h - 6, trimCol);
  px(ctx, x + 5, y + 5, w - 10, h - 10, fillCol);
  // Subtle antique-bronze & ember diamond lattice on dark obsidian weave
  for (let py = y + 9; py < y + h - 9; py += 12) {
    for (let px0 = x + 9; px0 < x + w - 9; px0 += 12) {
      px(ctx, px0, py, 2, 2, 'rgba(180, 83, 9, 0.22)');
      px(ctx, px0 + 6, py + 6, 2, 2, 'rgba(234, 88, 12, 0.16)');
    }
  }
  for (const [gx, gy] of [
    [x + 6, y + 6],
    [x + w - 9, y + 6],
    [x + 6, y + h - 9],
    [x + w - 9, y + h - 9],
  ] as const) {
    px(ctx, gx, gy, 3, 3, '#d97706');
  }
}

function drawBasaltSteppingPath(ctx: CanvasRenderingContext2D, tx: number, ty: number, tw: number, th: number): void {
  const bx = tx * TILE_SIZE;
  const by = ty * TILE_SIZE;
  const bw = tw * TILE_SIZE;
  const bh = th * TILE_SIZE;
  px(ctx, bx, by, bw, bh, '#23191c');
  for (let y = by + 4; y < by + bh - 2; y += 6) {
    px(ctx, bx + 2, y, bw - 4, 1, '#312327');
  }
  for (let sy = ty; sy < ty + th; sy++) {
    for (let sx = tx; sx < tx + tw; sx++) {
      if ((sx + sy) % 2 !== 0) continue;
      const fx = sx * TILE_SIZE + (sy % 2 === 0 ? 3 : 5);
      const fy = sy * TILE_SIZE + 4;
      const w = 9;
      const h = 8;
      if (fx + w < (tx + tw) * TILE_SIZE) {
        px(ctx, fx - 1, fy + 1, w + 2, h, '#140b0e');
        px(ctx, fx, fy, w, h, '#4f3b40');
        px(ctx, fx + 1, fy + 1, w - 2, 2, '#694f55');
      }
    }
  }
}

function drawVolcanicBasaltWallSegment(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  px(ctx, x, y, w, h, '#0d0709');
  px(ctx, x + 1, y + 2, w - 2, h - 4, '#2f2428');
  px(ctx, x + 1, y + 2, w - 2, Math.floor(h * 0.62), '#4b3b40');
  px(ctx, x + 1, y + 2, w - 2, 2, '#fb923c');
  px(ctx, x + 1, y + Math.floor(h * 0.64), w - 2, Math.floor(h * 0.31), '#1c1215');
  px(ctx, x + 1, y + Math.floor(h * 0.64), w - 2, 2, '#ea580c');
  px(ctx, x + 1, y + Math.floor(h * 0.66), w - 2, 1, '#fbbf24');
  for (let gx = x + 8; gx < x + w - 4; gx += 12) {
    px(ctx, gx, y + 3, 1, Math.floor(h * 0.6), '#382a2f');
  }
  px(ctx, x + 1, y + Math.floor(h * 0.34), w - 2, 1, '#382a2f');
}

function drawCornerCutawayFrame(ctx: CanvasRenderingContext2D): void {
  const width = OBSIDIAN_COLS * TILE_SIZE;
  const height = OBSIDIAN_ROWS * TILE_SIZE;

  const corners: ReadonlyArray<[number, number, number, number]> = [
    [0, 0, 4 * TILE_SIZE, 9 * TILE_SIZE],
    [27 * TILE_SIZE, 0, 4 * TILE_SIZE, 9 * TILE_SIZE],
    [0, 21 * TILE_SIZE, 4 * TILE_SIZE, 7 * TILE_SIZE],
    [27 * TILE_SIZE, 21 * TILE_SIZE, 4 * TILE_SIZE, 7 * TILE_SIZE],
  ];
  for (const [cx, cy, cw, ch] of corners) {
    px(ctx, cx, cy, cw, ch, OBSIDIAN_FRAME_BG);
    // Faint glowing volcanic bedrock veins & ember flecks inside Mount Infinity caldera walls
    px(ctx, cx + 6, cy + ch - 26, cw - 12, 6, '#1a0b0d');
    px(ctx, cx + 10, cy + ch - 21, cw - 20, 2, 'rgba(234, 88, 12, 0.25)');
    for (let vx = cx + 6; vx < cx + cw - 8; vx += 14) {
      for (let vy = cy + 8; vy < cy + ch - 28; vy += 20) {
        const ember = (vx + vy) % 2 === 0;
        px(ctx, vx + (vy % 5), vy, ember ? 3 : 2, 1, ember ? 'rgba(249, 115, 22, 0.28)' : 'rgba(253, 224, 71, 0.22)');
      }
    }
  }

  drawVolcanicBasaltWallSegment(ctx, 3 * TILE_SIZE, 0, TILE_SIZE, 9 * TILE_SIZE);
  px(ctx, 0, 8 * TILE_SIZE + 4, 4 * TILE_SIZE, 12, '#0d0709');
  px(ctx, 0, 8 * TILE_SIZE + 6, 4 * TILE_SIZE, 7, '#c2410c');
  px(ctx, 3 * TILE_SIZE - 2, 3 * TILE_SIZE, 4, 6 * TILE_SIZE, '#f97316');

  drawVolcanicBasaltWallSegment(ctx, 27 * TILE_SIZE, 0, TILE_SIZE, 9 * TILE_SIZE);
  px(ctx, 27 * TILE_SIZE, 8 * TILE_SIZE + 4, 4 * TILE_SIZE, 12, '#0d0709');
  px(ctx, 27 * TILE_SIZE, 8 * TILE_SIZE + 6, 4 * TILE_SIZE, 7, '#c2410c');
  px(ctx, 27 * TILE_SIZE, 3 * TILE_SIZE, 4, 6 * TILE_SIZE, '#f97316');

  drawVolcanicBasaltWallSegment(ctx, 3 * TILE_SIZE, 21 * TILE_SIZE, TILE_SIZE, 7 * TILE_SIZE);
  px(ctx, 3 * TILE_SIZE + 12, 21 * TILE_SIZE, 4, 6 * TILE_SIZE, '#f97316');
  drawVolcanicBasaltWallSegment(ctx, 27 * TILE_SIZE, 21 * TILE_SIZE, TILE_SIZE, 7 * TILE_SIZE);
  px(ctx, 27 * TILE_SIZE, 21 * TILE_SIZE, 4, 6 * TILE_SIZE, '#f97316');

  drawVolcanicBasaltWallSegment(ctx, 0, 9 * TILE_SIZE, TILE_SIZE, 12 * TILE_SIZE);
  drawVolcanicBasaltWallSegment(ctx, width - TILE_SIZE, 9 * TILE_SIZE, TILE_SIZE, 12 * TILE_SIZE);
  px(ctx, TILE_SIZE - 3, 9 * TILE_SIZE, 3, 12 * TILE_SIZE, '#f97316');
  px(ctx, width - TILE_SIZE, 9 * TILE_SIZE, 3, 12 * TILE_SIZE, '#f97316');

  drawVolcanicBasaltWallSegment(ctx, 4 * TILE_SIZE, height - TILE_SIZE, 23 * TILE_SIZE, TILE_SIZE);
  px(ctx, 4 * TILE_SIZE, height - TILE_SIZE, 23 * TILE_SIZE, 2, '#f97316');
}

/**
 * Heavy Rectangular Iron-Barred Volcanic Fortress Embrasure Windows (zero pointed Gothic arches!).
 */
function drawVolcanicFurnaceWindow(ctx: CanvasRenderingContext2D, tx: number, tw: number): void {
  const x = tx * TILE_SIZE + 2;
  const y = 7;
  const w = tw * TILE_SIZE - 4;
  const h = 30;
  // Stepped dark basalt war-lintel & bronze bolt studs
  px(ctx, x - 3, y - 1, w + 6, h + 3, '#090608');
  px(ctx, x - 2, y, w + 4, 5, '#292023');
  px(ctx, x - 1, y + 1, w + 2, 2, '#4b3b40');
  for (let rx = x + 2; rx < x + w - 2; rx += 10) {
    px(ctx, rx, y + 2, 2, 2, '#d97706');
  }

  // Two heavy rectangular volcanic fortress embrasure bays
  const bays = 2;
  const bw = Math.floor((w - 8) / bays);
  const gap = 4;
  const startX = x + Math.floor((w - (bays * bw + gap)) / 2);
  for (let i = 0; i < bays; i++) {
    const bx = startX + i * (bw + gap);
    px(ctx, bx - 1, y + 5, bw + 2, h - 7, '#090608');
    // Volcanic twilight sky gradient visible through embrasure
    px(ctx, bx, y + 6, bw, 5, '#7f1d1d');
    px(ctx, bx, y + 11, bw, 6, '#c2410c');
    px(ctx, bx, y + 17, bw, 6, '#f97316');
    px(ctx, bx, y + 23, bw, 4, '#fbbf24');
    // Thick Forged-Iron Vertical & Horizontal Prison/Fortress Grate Bars
    px(ctx, bx + Math.floor(bw * 0.3), y + 6, 2, h - 9, '#140b0e');
    px(ctx, bx + Math.floor(bw * 0.3), y + 6, 1, h - 9, '#5c464a');
    px(ctx, bx + Math.floor(bw * 0.68), y + 6, 2, h - 9, '#140b0e');
    px(ctx, bx + Math.floor(bw * 0.68), y + 6, 1, h - 9, '#5c464a');
    px(ctx, bx, y + 13, bw, 2, '#140b0e');
    px(ctx, bx, y + 13, bw, 1, '#5c464a');
    px(ctx, bx, y + 20, bw, 2, '#140b0e');
  }
  // Heavy iron sill with warm molten rim reflection
  px(ctx, x - 2, y + h - 3, w + 4, 4, '#1c1215');
  px(ctx, x - 1, y + h - 2, w + 2, 2, '#d97706');
  px(ctx, x, y + h - 1, w, 1, '#fb923c');
}

/**
 * Blazing Circular Dragon-Furnace Core Medallion matching Obsidian Keep's exterior fiery core!
 */
function drawStaticFurnaceCoreFrame(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  drawPixelOval(ctx, cx, cy, 20, 20, '#0d0709');
  drawPixelOval(ctx, cx, cy, 18, 18, '#3f3035');
  drawPixelOval(ctx, cx, cy, 16, 16, '#9a3412');
  drawPixelOval(ctx, cx, cy, 15, 15, '#d97706');
  drawPixelOval(ctx, cx, cy, 14, 14, '#fde047');
  drawPixelOval(ctx, cx, cy, 13, 13, '#1c0f0d');

  // 8 Blazing Sun-Dragon Furnace Spokes
  const vents: ReadonlyArray<[number, number, string]> = [
    [0, -8, '#fbbf24'],
    [6, -6, '#f97316'],
    [8, 0, '#dc2626'],
    [6, 6, '#f97316'],
    [0, 8, '#fbbf24'],
    [-6, 6, '#f97316'],
    [-8, 0, '#dc2626'],
    [-6, -6, '#f97316'],
  ];
  for (const [ox, oy, col] of vents) {
    drawPixelOval(ctx, cx + ox, cy + oy, 3, 3, col);
    px(ctx, cx + Math.round(ox * 0.55), cy + Math.round(oy * 0.55), 2, 2, '#fef08a');
  }

  // Bronze ironwork cross spokes
  px(ctx, cx - 12, cy, 25, 1, '#7c2d12');
  px(ctx, cx, cy - 12, 1, 25, '#7c2d12');
  for (let d = -8; d <= 8; d++) {
    px(ctx, cx + d, cy + d, 1, 1, '#b45309');
    px(ctx, cx + d, cy - d, 1, 1, '#b45309');
  }
  px(ctx, cx - 12, cy + 16, 24, 3, '#1c1215');
  px(ctx, cx - 10, cy + 16, 20, 2, '#d97706');
}

function drawDragonBastionBanner(ctx: CanvasRenderingContext2D, tx: number, tyStart: number, isEast: boolean): void {
  const x = tx * TILE_SIZE + (isEast ? 1 : 2);
  const y = tyStart * TILE_SIZE + 1;
  const h = 5 * TILE_SIZE - 2;
  px(ctx, x, y + 3, 13, h - 3, '#0d0709');
  px(ctx, x + 2, y, 9, 4, '#4b3b40');
  px(ctx, x + 4, y - 2, 5, 3, '#d97706');
  px(ctx, x + 1, y + 4, 11, h - 8, isEast ? '#7c2d12' : '#991b1b');
  px(ctx, x + 2, y + 5, 9, h - 10, isEast ? '#c2410c' : '#b91c1c');
  px(ctx, x + 1, y + 4, 11, 2, '#fbbf24');
  for (let sy = y + 10; sy < y + h - 12; sy += 16) {
    if (!isEast) {
      // BryweLudramon Scarlet Shield Emblem
      px(ctx, x + 4, sy, 5, 5, '#fbbf24');
      px(ctx, x + 5, sy + 1, 3, 3, '#ef4444');
      px(ctx, x + 3, sy + 7, 7, 2, '#fdba74');
    } else {
      // Fanglongmon Ruin Dragon Flame Emblem
      px(ctx, x + 4, sy, 5, 5, '#fde047');
      px(ctx, x + 5, sy + 1, 3, 3, '#ea580c');
      px(ctx, x + 3, sy + 7, 7, 2, '#fed7aa');
    }
  }
  px(ctx, x + 2, y + h - 6, 3, 3, '#fbbf24');
  px(ctx, x + 8, y + h - 6, 3, 3, '#fbbf24');
}

/**
 * Bubbling Magma Canal with Cooled Basalt Crust Islands + Single Forged-Iron & Basalt Chain Drawbridge (y=14..15).
 */
function drawMagmaCanalWithIronBridge(ctx: CanvasRenderingContext2D, startCol: number, isEastSide: boolean): void {
  const x = startCol * TILE_SIZE;
  const y = 11 * TILE_SIZE;
  const w = 3 * TILE_SIZE; // 48px
  const h = 9 * TILE_SIZE; // 144px

  const segs: ReadonlyArray<[number, number, number, number]> = [
    [x + 4, y + 3, w - 8, h - 6],
    [x + 1, y + 12, w - 2, h - 24],
    [x + 6, y + 6, w - 12, h - 12],
  ];
  for (const [sx, sy, sw, sh] of segs) px(ctx, sx, sy, sw, sh, '#1c0b08');
  px(ctx, x + 5, y + 6, w - 10, h - 12, isEastSide ? '#9a3412' : '#b45309');
  px(ctx, x + 8, y + 10, w - 16, h - 20, isEastSide ? '#ea580c' : '#d97706');
  px(ctx, x + 12, y + 14, w - 24, h - 28, isEastSide ? '#f97316' : '#fbbf24');

  // Volcanic Basalt Crust Outcrops along canal bank
  const boulders: ReadonlyArray<[number, number, number, number, boolean]> = [
    [x + 1, y + 2, 10, 7, true],
    [x + w - 12, y + 4, 11, 8, false],
    [x - 1, y + 26, 9, 10, true],
    [x + w - 8, y + 30, 9, 9, false],
    [x + 1, y + 92, 9, 10, true],
    [x + w - 9, y + 98, 9, 11, false],
    [x + 2, y + h - 12, 11, 9, false],
    [x + w - 13, y + h - 10, 12, 8, true],
  ];
  for (const [bx, by, bw, bh, emberCrack] of boulders) {
    px(ctx, bx, by, bw, bh, '#0d0709');
    px(ctx, bx + 1, by + 1, bw - 2, bh - 2, '#3b2b2e');
    px(ctx, bx + 2, by + 1, bw - 4, 3, '#5c464a');
    if (emberCrack) px(ctx, bx + 2, by + bh - 3, Math.max(3, bw - 5), 1, '#f97316');
  }

  // Cooled Obsidian Crust Slabs floating inside magma
  for (const [cx, cy, glowTop] of [
    [x + 13, y + 22, true],
    [x + w - 18, y + 36, false],
    [x + 12, y + 104, true],
    [x + w - 19, y + 118, false],
  ] as const) {
    drawPixelOval(ctx, cx + 3, cy + 3, 5, 3, '#451a03');
    px(ctx, cx + 1, cy + 1, 5, 4, '#292023');
    px(ctx, cx + 2, cy + 1, 3, 2, glowTop ? '#fb923c' : '#574348');
  }

  // Dark Forged-Iron Grate & Scorched Basalt Drawbridge with Magma Under-Glow at y = 14..15
  const py = 14 * TILE_SIZE;
  const ph = 2 * TILE_SIZE;
  // Warm molten-orange lava reflection beneath & framing bottom rim
  px(ctx, x - 3, py + ph - 1, w + 6, 4, 'rgba(249, 115, 22, 0.45)');
  px(ctx, x - 3, py + 3, w + 6, ph - 2, 'rgba(0, 0, 0, 0.48)');
  px(ctx, x - 2, py, w + 4, ph, '#090608');
  px(ctx, x - 1, py + 2, w + 2, ph - 4, '#1a1215');
  // Recessed magma heat slots glowing beneath dark forged-iron grate slats
  for (let row = 0; row < 3; row++) {
    const sy = py + 5 + row * 7;
    px(ctx, x + 2, sy + 1, w - 4, 4, '#451a03');
    for (let bx = x + 3; bx < x + w - 4; bx += 7) {
      px(ctx, bx, sy + 2, 3, 2, row === 1 ? '#f97316' : '#c2410c');
    }
    // Scorched forged-iron crossbars & scorched basalt deck plates
    for (let bx = x + 1; bx < x + w - 2; bx += 7) {
      const bw = Math.min(5, x + w - 2 - bx);
      px(ctx, bx, sy, bw, 6, '#261d21');
      px(ctx, bx, sy, bw, 1, '#47363b');
      px(ctx, bx, sy + 5, bw, 1, '#ea580c');
    }
  }
  // Riveted Dark Iron Guardrails & Magma-Heated Lower Edge Highlight
  px(ctx, x - 3, py - 1, w + 6, 4, '#090608');
  px(ctx, x - 2, py, w + 4, 2, '#3b2b2e');
  px(ctx, x - 2, py + 2, w + 4, 1, '#b45309');
  px(ctx, x - 3, py + ph - 3, w + 6, 4, '#090608');
  px(ctx, x - 2, py + ph - 3, w + 4, 2, '#3b2b2e');
  px(ctx, x - 2, py + ph - 1, w + 4, 1, '#fb923c');
  for (const postX of [x - 2, x + Math.floor(w / 2) - 2, x + w - 2] as const) {
    for (const postY of [py - 3, py + ph - 3] as const) {
      px(ctx, postX, postY, 4, 5, '#292023');
      px(ctx, postX + 1, postY, 2, 2, '#d97706');
      px(ctx, postX + 1, postY + 2, 2, 2, '#f97316');
    }
  }
}

function drawBasaltSpireBase(ctx: CanvasRenderingContext2D, tx: number, ty: number): void {
  const cx = tx * TILE_SIZE + 8;
  const by = ty * TILE_SIZE + 12;
  // Heavy Octagonal Iron-Clad Fire Brazier Bastion Footing
  px(ctx, cx - 9, by - 5, 18, 9, '#090608');
  px(ctx, cx - 8, by - 4, 16, 7, '#292023');
  px(ctx, cx - 7, by - 3, 14, 3, '#47363b');
  px(ctx, cx - 8, by - 2, 16, 1, '#b45309');
}

function buildObsidianBackgroundCanvas(): HTMLCanvasElement {
  const width = OBSIDIAN_COLS * TILE_SIZE; // 496
  const height = OBSIDIAN_ROWS * TILE_SIZE; // 448
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 1. Dark Charcoal-Basalt Flagstones across Nave (y = 3..26) so the North Volcanic-Gold Dais shines!
  const basaltTones = ['#3d3135', '#34292d', '#45383d', '#2e2428'];
  for (let py = 3 * TILE_SIZE; py < (OBSIDIAN_ROWS - 1) * TILE_SIZE; py += 8) {
    const rowIdx = Math.floor(py / 8);
    const stagger = (rowIdx % 2) * 8;
    for (let rawX = TILE_SIZE - stagger; rawX < width - TILE_SIZE; rawX += 16) {
      const boardX = Math.max(TILE_SIZE, rawX);
      const boardW = Math.min(width - TILE_SIZE, rawX + 16) - boardX;
      if (boardW <= 0) continue;
      const tone = basaltTones[((boardX >> 3) * 3 + rowIdx * 5) % basaltTones.length];
      px(ctx, boardX, py, boardW, 8, tone);
      px(ctx, boardX + 1, py + 1, Math.max(1, boardW - 2), 1, 'rgba(251, 146, 60, 0.08)');
      px(ctx, boardX, py + 7, boardW, 1, '#20171a');
      px(ctx, boardX + boardW - 1, py, 1, 7, '#281d20');
    }
  }

  // 2. Dark Scorched Iron-Plate Bays & Dark Charcoal-Obsidian Wing Floors (zero crimson blend!)
  drawIronHearthBay(ctx, 4, 21, 8, 5, '#ea580c', '#f59e0b');
  drawIronHearthBay(ctx, 19, 21, 8, 5, '#ea580c', '#f59e0b');
  drawDragonScaleWingCarpet(ctx, 1, 11, 4, 8, '#1c1317', '#b45309');
  drawDragonScaleWingCarpet(ctx, 26, 11, 4, 8, '#1b1419', '#b45309');
  drawIronHearthBay(ctx, 4, 3, 4, 6, '#dc2626', '#f59e0b');
  drawIronHearthBay(ctx, 23, 3, 4, 6, '#ea580c', '#fbbf24');

  // Basalt Stepping Paths flanking Twin Magma Canals
  drawBasaltSteppingPath(ctx, 5, 11, 1, 9);
  drawBasaltSteppingPath(ctx, 9, 11, 2, 9);
  drawBasaltSteppingPath(ctx, 20, 11, 2, 9);
  drawBasaltSteppingPath(ctx, 25, 11, 1, 9);

  // Split Crimson & Molten-Gold Ceremonial Runner — BROKEN cleanly around Center Dragon Crucible Rotunda (12..16)!
  const drawCarpetSpan = (yStartTile: number, yEndExclusive: number, capTop: boolean, capBottom: boolean) => {
    const cy = yStartTile * TILE_SIZE;
    const ch = (yEndExclusive - yStartTile) * TILE_SIZE;
    const cx = 14 * TILE_SIZE + 2;
    const cw = 3 * TILE_SIZE - 4;
    px(ctx, cx - 1, cy, cw + 2, ch, '#0d0709');
    px(ctx, cx, cy, cw, ch, '#d97706');
    px(ctx, cx + 1, cy, 1, ch, '#fde047');
    px(ctx, cx + cw - 2, cy, 1, ch, '#fde047');
    px(ctx, cx + 3, cy, cw - 6, ch, '#7f1d1d');
    px(ctx, cx + 6, cy, cw - 12, ch, '#b91c1c');
    if (capTop) {
      px(ctx, cx, cy, cw, 3, '#fde047');
      px(ctx, cx + 2, cy + 3, cw - 4, 2, '#1c1215');
    }
    if (capBottom) {
      px(ctx, cx, cy + ch - 3, cw, 3, '#fde047');
      px(ctx, cx + 2, cy + ch - 5, cw - 4, 2, '#1c1215');
    }
    for (let dy = cy + 12; dy < cy + ch - 8; dy += 16) {
      px(ctx, 15 * TILE_SIZE + 6, dy, 4, 4, 'rgba(253, 224, 71, 0.50)');
    }
  };
  drawCarpetSpan(5, 12, true, true);
  drawCarpetSpan(17, 27, true, false);

  // Open Center Carved Dark Volcanic Basalt & Magma-Fissure Rotunda (13..17, 12..16)
  const rotCx = Math.round(15.5 * TILE_SIZE);
  const rotCy = Math.round(14.5 * TILE_SIZE);
  drawPixelOval(ctx, rotCx, rotCy, 42, 42, '#090608');
  drawPixelOval(ctx, rotCx, rotCy, 40, 40, '#9a3412');
  drawPixelOval(ctx, rotCx, rotCy, 38, 38, '#1f1619');
  // Glowing circular outer magma fissure ring (r=31..33)
  drawPixelOval(ctx, rotCx, rotCy, 33, 33, '#ea580c');
  drawPixelOval(ctx, rotCx, rotCy, 31, 31, '#f97316');
  drawPixelOval(ctx, rotCx, rotCy, 29, 29, '#2a1d21');
  // Inner circular lava vein (r=22)
  drawPixelOval(ctx, rotCx, rotCy, 22, 22, '#7c2d12');
  drawPixelOval(ctx, rotCx, rotCy, 20, 20, '#181013');
  // 8 Radiating Volcanic Lava Crack Spokes converging into central hearth
  for (let d = 14; d <= 36; d += 2) {
    px(ctx, rotCx - 1, rotCy - d, 2, 2, d % 4 === 0 ? '#fde047' : '#f97316');
    px(ctx, rotCx - 1, rotCy + d - 1, 2, 2, d % 4 === 0 ? '#fde047' : '#f97316');
    px(ctx, rotCx - d, rotCy - 1, 2, 2, d % 4 === 0 ? '#fde047' : '#f97316');
    px(ctx, rotCx + d - 1, rotCy - 1, 2, 2, d % 4 === 0 ? '#fde047' : '#f97316');
  }
  for (let d = 11; d <= 25; d += 2) {
    px(ctx, rotCx - d, rotCy - d, 2, 2, '#ea580c');
    px(ctx, rotCx + d - 1, rotCy - d, 2, 2, '#ea580c');
    px(ctx, rotCx - d, rotCy + d - 1, 2, 2, '#ea580c');
    px(ctx, rotCx + d - 1, rotCy + d - 1, 2, 2, '#ea580c');
  }
  for (const [rx, ry] of [
    [rotCx - 2, rotCy - 33],
    [rotCx - 2, rotCy + 29],
    [rotCx - 33, rotCy - 2],
    [rotCx + 29, rotCy - 2],
    [rotCx - 23, rotCy - 23],
    [rotCx + 20, rotCy - 23],
    [rotCx - 23, rotCy + 20],
    [rotCx + 20, rotCy + 20],
  ] as const) {
    px(ctx, rx, ry, 4, 4, '#fbbf24');
  }
  drawPixelOval(ctx, rotCx, rotCy, 17, 17, '#090608');
  drawPixelOval(ctx, rotCx, rotCy, 15, 15, '#261b1f');
  drawPixelOval(ctx, rotCx, rotCy, 13, 13, '#3b2b2e');
  drawPixelOval(ctx, rotCx, rotCy, 11, 11, '#7c2d12');
  drawPixelOval(ctx, rotCx, rotCy, 9, 9, '#9a3412');
  drawPixelOval(ctx, rotCx, rotCy, 5, 5, '#090608');
  px(ctx, rotCx - 3, rotCy - 3, 6, 6, '#f97316');
  for (const [tx0, ty0] of [
    [rotCx - 9, rotCy - 9],
    [rotCx + 7, rotCy - 9],
    [rotCx - 9, rotCy + 7],
    [rotCx + 7, rotCy + 7],
  ] as const) {
    px(ctx, tx0, ty0, 2, 2, '#fde047');
  }

  // 3. Zone 4 — Elevated Glossy Black-Obsidian & Deep Maroon Sovereign Terrace (9..21, 3..6), Dark Basalt Risers & Stairs
  px(ctx, 9 * TILE_SIZE, 3 * TILE_SIZE, 13 * TILE_SIZE, 4 * TILE_SIZE, '#0d0709');
  px(ctx, 9 * TILE_SIZE + 2, 3 * TILE_SIZE + 2, 13 * TILE_SIZE - 4, 4 * TILE_SIZE - 4, '#b45309');
  px(ctx, 9 * TILE_SIZE + 3, 3 * TILE_SIZE + 3, 13 * TILE_SIZE - 6, 4 * TILE_SIZE - 6, '#f97316');
  px(ctx, 9 * TILE_SIZE + 4, 3 * TILE_SIZE + 4, 13 * TILE_SIZE - 8, 4 * TILE_SIZE - 8, '#1a1115');
  // Glossy black-obsidian & dark volcanic maroon checkerboard stone slabs
  for (let ty = 3; ty <= 6; ty++) {
    for (let tx = 9; tx <= 21; tx++) {
      const sx = tx * TILE_SIZE + (tx === 9 ? 4 : 0);
      const sy = ty * TILE_SIZE + (ty === 3 ? 4 : 0);
      const sw = TILE_SIZE - (tx === 9 ? 4 : 0) - (tx === 21 ? 4 : 0);
      const sh = TILE_SIZE - (ty === 3 ? 4 : 0) - (ty === 6 ? 4 : 0);
      const alt = (tx + ty) % 2 === 0;
      px(ctx, sx, sy, sw, sh, alt ? '#23161b' : '#181014');
      // Subtle specular obsidian sheen diagonal glint
      if (alt && sw > 8 && sh > 8) {
        px(ctx, sx + 2, sy + 2, sw - 5, 1, 'rgba(251, 146, 60, 0.14)');
      }
      px(ctx, sx, sy + sh - 1, sw, 1, '#0d0709');
      px(ctx, sx + sw - 1, sy, 1, sh, '#0d0709');
    }
  }
  for (const rwx of [8, 22] as const) {
    px(ctx, rwx * TILE_SIZE + 2, 3 * TILE_SIZE, 12, 6 * TILE_SIZE, '#140b0e');
    px(ctx, rwx * TILE_SIZE + 4, 3 * TILE_SIZE, 8, 6 * TILE_SIZE - 2, '#3b2b2e');
    px(ctx, rwx * TILE_SIZE + 3, 3 * TILE_SIZE, 10, 3, '#f97316');
  }
  for (const bx of [9, 18] as const) {
    px(ctx, bx * TILE_SIZE, 7 * TILE_SIZE, 4 * TILE_SIZE, 14, '#0d0709');
    px(ctx, bx * TILE_SIZE, 7 * TILE_SIZE + 2, 4 * TILE_SIZE, 8, '#7f1d1d');
    px(ctx, bx * TILE_SIZE, 7 * TILE_SIZE + 1, 4 * TILE_SIZE, 2, '#fbbf24');
    for (let pxR = 4; pxR < 4 * TILE_SIZE; pxR += 8) {
      px(ctx, bx * TILE_SIZE + pxR, 7 * TILE_SIZE + 10, 4, 4, '#4b3b40');
    }
    px(ctx, bx * TILE_SIZE, 8 * TILE_SIZE, 4 * TILE_SIZE, TILE_SIZE, '#292023');
    px(ctx, bx * TILE_SIZE, 8 * TILE_SIZE + 2, 4 * TILE_SIZE, 6, '#3b2b2e');
    px(ctx, bx * TILE_SIZE, 8 * TILE_SIZE + 9, 4 * TILE_SIZE, 7, '#0d0709');
    for (let ax = 6; ax < 4 * TILE_SIZE - 6; ax += 12) {
      px(ctx, bx * TILE_SIZE + ax, 8 * TILE_SIZE + 4, 6, 9, '#090608');
      px(ctx, bx * TILE_SIZE + ax + 1, 8 * TILE_SIZE + 5, 4, 6, '#ea580c');
    }
    px(ctx, bx * TILE_SIZE, 9 * TILE_SIZE, 4 * TILE_SIZE, 7, 'rgba(13, 7, 9, 0.45)');
  }
  const stairX = 13 * TILE_SIZE;
  const stairW = 5 * TILE_SIZE;
  for (let step = 0; step < 6; step++) {
    const sy = 7 * TILE_SIZE + step * 8;
    // Dark forged basalt steps inlaid with warm bronze step nosing (zero cream marble!)
    px(ctx, stairX, sy, stairW, 7, step % 2 === 0 ? '#2f2327' : '#23191d');
    px(ctx, stairX, sy, stairW, 1, '#9a3412');
    px(ctx, stairX, sy + 6, stairW, 2, '#090608');
  }
  for (let step = 0; step < 6; step++) {
    const sy = 7 * TILE_SIZE + step * 8;
    px(ctx, 14 * TILE_SIZE + 2, sy, 3 * TILE_SIZE - 4, 7, '#7f1d1d');
    px(ctx, 14 * TILE_SIZE + 5, sy, 3 * TILE_SIZE - 10, 7, '#b91c1c');
    px(ctx, 14 * TILE_SIZE + 2, sy + 7, 3 * TILE_SIZE - 4, 1, '#0d0709');
  }
  for (const rx of [stairX - 3, stairX + stairW] as const) {
    px(ctx, rx, 7 * TILE_SIZE, 3, 3 * TILE_SIZE, '#3b2b2e');
    px(ctx, rx, 7 * TILE_SIZE - 2, 3, 3, '#fde047');
    px(ctx, rx, 10 * TILE_SIZE - 2, 3, 3, '#fde047');
  }

  // 4. North Volcanic Basalt Fortress Wall (y = 0..2, x = 4..26) + Blazing Dragon-Furnace Core + Dragon-Horn Throne
  px(ctx, 4 * TILE_SIZE, 0, 23 * TILE_SIZE, 3 * TILE_SIZE, '#3b2b2e');
  px(ctx, 4 * TILE_SIZE, 0, 23 * TILE_SIZE, 6, '#0d0709');
  px(ctx, 4 * TILE_SIZE + 2, 2, 23 * TILE_SIZE - 4, 3, '#ea580c');
  px(ctx, 4 * TILE_SIZE, 3 * TILE_SIZE - 8, 23 * TILE_SIZE, 8, '#1c1215');
  px(ctx, 4 * TILE_SIZE, 3 * TILE_SIZE - 8, 23 * TILE_SIZE, 2, '#ea580c');
  px(ctx, 4 * TILE_SIZE, 3 * TILE_SIZE - 8, 23 * TILE_SIZE, 1, '#fde047');
  drawVolcanicFurnaceWindow(ctx, 5, 4);
  drawVolcanicFurnaceWindow(ctx, 22, 4);

  for (const colX of [4, 9, 12, 18, 21, 26] as const) {
    const px0 = colX * TILE_SIZE + 4;
    px(ctx, px0, 6, 8, 3 * TILE_SIZE - 7, '#1c1215');
    px(ctx, px0 + 1, 6, 6, 3 * TILE_SIZE - 8, '#4b3b40');
    px(ctx, px0 + 2, 6, 2, 3 * TILE_SIZE - 9, '#a68b7c');
    px(ctx, px0, 9, 8, 2, '#f97316');
  }

  // Circular Dragon-Furnace Core centered at (15.5 * TILE_SIZE, 29)
  drawStaticFurnaceCoreFrame(ctx, Math.round(15.5 * TILE_SIZE), 29);

  const signW = 92;
  const signX = Math.round(15.5 * TILE_SIZE - signW / 2);
  px(ctx, signX - 1, 1, signW + 2, 12, '#090608');
  px(ctx, signX, 2, signW, 10, '#d97706');
  px(ctx, signX + 2, 3, signW - 4, 8, '#1c1215');
  for (const bx of [signX + 4, signX + signW - 7] as const) px(ctx, bx, 5, 3, 3, '#f97316');
  drawPixelText(ctx, 'OBSIDIAN', Math.floor(15.5 * TILE_SIZE), 4, '#fef08a', 1, 'center');

  // Sovereign Imperial Dragon-Horn Obsidian & Gold Throne (13..17, 4..5) rising seamlessly below the Furnace Core
  px(ctx, 14 * TILE_SIZE - 4, 4 * TILE_SIZE + 5, 3 * TILE_SIZE + 8, 2 * TILE_SIZE - 4, 'rgba(0,0,0,0.36)');
  px(ctx, 14 * TILE_SIZE - 4, 5 * TILE_SIZE - 6, 3 * TILE_SIZE + 8, 20, '#0d0709');
  px(ctx, 14 * TILE_SIZE - 2, 5 * TILE_SIZE - 4, 3 * TILE_SIZE + 4, 16, '#7f1d1d');
  px(ctx, 14 * TILE_SIZE, 5 * TILE_SIZE - 2, 3 * TILE_SIZE, 13, '#b91c1c');
  px(ctx, 14 * TILE_SIZE - 2, 5 * TILE_SIZE + 11, 3 * TILE_SIZE + 4, 2, '#d97706');

  const throneCx = Math.round(15.5 * TILE_SIZE);
  // Twin Curving Outward Imperial Dragon Crown Horns flanking Throne!
  drawVolcanicSpireShape(ctx, throneCx - 16, 5 * TILE_SIZE + 6, 6, 28, -6, '#b45309', '#451a03', '#090608', '#fde047');
  drawVolcanicSpireShape(ctx, throneCx + 16, 5 * TILE_SIZE + 6, 6, 28, 6, '#b45309', '#451a03', '#090608', '#fde047');
  // Twin Inner Basalt-Crimson Turrets
  drawVolcanicSpireShape(ctx, throneCx - 10, 5 * TILE_SIZE + 4, 5, 22, -2, '#991b1b', '#450a0a', '#090608', '#fb923c');
  drawVolcanicSpireShape(ctx, throneCx + 10, 5 * TILE_SIZE + 4, 5, 22, 2, '#991b1b', '#450a0a', '#090608', '#fb923c');
  // Towering Central Obsidian & Molten-Gold Dragon-Scale Backrest kissing the Furnace Core above
  drawVolcanicSpireShape(ctx, throneCx, 5 * TILE_SIZE + 10, 12, 37, 0, '#44353a', '#1c1215', '#090608', '#fde047');
  drawVolcanicSpireShape(ctx, throneCx, 5 * TILE_SIZE + 9, 8, 28, 0, '#7f1d1d', '#450a0a', '#d97706', '#fde047');
  px(ctx, throneCx - 6, 4 * TILE_SIZE + 13, 12, 10, '#0d0709');
  px(ctx, throneCx - 5, 4 * TILE_SIZE + 14, 10, 8, '#7f1d1d');
  px(ctx, throneCx - 3, 4 * TILE_SIZE + 15, 6, 5, '#ea580c');
  px(ctx, throneCx - 2, 4 * TILE_SIZE + 16, 4, 3, '#fde047');
  px(ctx, throneCx - 1, 4 * TILE_SIZE + 8, 2, 5, '#fbbf24');
  // Gilded Dragon-Claw Armrests & Crimson Cushion
  px(ctx, 15 * TILE_SIZE, 5 * TILE_SIZE + 6, TILE_SIZE, 6, '#7f1d1d');
  px(ctx, 15 * TILE_SIZE + 2, 5 * TILE_SIZE + 7, TILE_SIZE - 4, 4, '#f97316');
  px(ctx, 15 * TILE_SIZE - 3, 5 * TILE_SIZE + 3, 4, 9, '#b45309');
  px(ctx, 16 * TILE_SIZE - 1, 5 * TILE_SIZE + 3, 4, 9, '#b45309');
  px(ctx, 15 * TILE_SIZE - 2, 5 * TILE_SIZE + 1, 2, 3, '#fde047');
  px(ctx, 16 * TILE_SIZE, 5 * TILE_SIZE + 1, 2, 3, '#fde047');

  // Flanking Molten Fire-Bowl Pedestals (12, 4) & (18, 4)
  for (const bx of [12, 18] as const) {
    const gx = bx * TILE_SIZE + 2;
    const gy = 4 * TILE_SIZE;
    px(ctx, gx, gy + 2, 12, 12, '#0d0709');
    px(ctx, gx + 1, gy + 3, 10, 10, '#fb923c');
    px(ctx, gx + 2, gy + 4, 8, 8, '#9a3412');
    px(ctx, gx - 1, gy, 14, 3, '#b45309');
  }

  // NW Ancient Dragon-Skull Relic Vault (x=4..7, y=3..8)
  for (let x = 4; x <= 7; x++) {
    const sx = x * TILE_SIZE + 1;
    const sy = 3 * TILE_SIZE + 1;
    px(ctx, sx, sy, 14, 14, '#0d0709');
    px(ctx, sx + 1, sy + 2, 12, 10, '#2c1810');
    px(ctx, sx + 2, sy + 1, 10, 2, '#d97706');
    px(ctx, sx + 2, sy + 3, 3, 4, '#dc2626');
    px(ctx, sx + 6, sy + 3, 3, 4, '#ea580c');
    px(ctx, sx + 10, sy + 3, 2, 4, '#fbbf24');
    px(ctx, sx + 2, sy + 8, 10, 3, '#451a03');
    px(ctx, sx + 3, sy + 9, 2, 1, '#fde047');
    px(ctx, sx + 8, sy + 9, 2, 1, '#fb923c');
  }
  // Carved Basalt Pedestals (4,5) & (7,5) flanking Ivory Dragon-Skull Altar (5..6, 5)
  for (const cx0 of [4, 7] as const) {
    const x0 = cx0 * TILE_SIZE + 3;
    const y0 = 5 * TILE_SIZE + 2;
    px(ctx, x0, y0, 10, 11, '#0d0709');
    px(ctx, x0 + 1, y0 + 1, 8, 4, '#4b3b40');
    px(ctx, x0 + 2, y0 + 5, 6, 5, '#7f1d1d');
    px(ctx, x0 + 3, y0 + 6, 4, 3, '#f97316');
  }
  // Obsidian Altar & Ancient Horned Dragon Skull (5..6, 5)
  px(ctx, 5 * TILE_SIZE + 2, 5 * TILE_SIZE + 2, 2 * TILE_SIZE - 4, 12, '#0d0709');
  px(ctx, 5 * TILE_SIZE + 3, 5 * TILE_SIZE + 3, 2 * TILE_SIZE - 6, 9, '#292023');
  px(ctx, 5 * TILE_SIZE + 8, 5 * TILE_SIZE + 3, 12, 7, '#f5e6d3');
  px(ctx, 5 * TILE_SIZE + 6, 5 * TILE_SIZE + 2, 3, 4, '#d97706');
  px(ctx, 5 * TILE_SIZE + 19, 5 * TILE_SIZE + 2, 3, 4, '#d97706');
  px(ctx, 5 * TILE_SIZE + 10, 5 * TILE_SIZE + 5, 2, 2, '#dc2626');
  px(ctx, 5 * TILE_SIZE + 16, 5 * TILE_SIZE + 5, 2, 2, '#dc2626');
  px(ctx, 5 * TILE_SIZE + 11, 5 * TILE_SIZE + 9, 6, 2, '#c4a484');
  // Standing Volcanic Brazier Tripod at (4, 7)
  {
    const tx0 = 4 * TILE_SIZE + 2;
    const ty0 = 7 * TILE_SIZE + 1;
    px(ctx, tx0 + 2, ty0 + 9, 2, 5, '#3b2b2e');
    px(ctx, tx0 + 8, ty0 + 9, 2, 5, '#3b2b2e');
    px(ctx, tx0 + 5, ty0 + 7, 2, 7, '#4b3b40');
    px(ctx, tx0 + 1, ty0 + 4, 10, 4, '#1c1215');
    px(ctx, tx0 + 2, ty0 + 3, 8, 3, '#b45309');
    px(ctx, tx0 + 4, ty0 + 1, 4, 3, '#fde047');
  }

  // NE Volcanic Blacksmith Foundry (x=23..26, y=3..8)
  for (const ax of [23, 26] as const) {
    const sx = ax * TILE_SIZE + 2;
    const sy = 3 * TILE_SIZE + 1;
    px(ctx, sx + 2, sy + 1, 8, 13, '#0d0709');
    px(ctx, sx + 1, sy, 2, 3, '#fbbf24');
    px(ctx, sx + 9, sy, 2, 3, '#fbbf24');
    px(ctx, sx + 3, sy + 2, 6, 5, '#5c464a');
    px(ctx, sx + 2, sy + 6, 8, 3, '#b91c1c');
    px(ctx, sx + 2, sy + 9, 8, 4, '#7c2d12');
  }
  // Molten Greatsword & Crimson Shield Weapon Rack (24..25, 3)
  px(ctx, 24 * TILE_SIZE + 2, 3 * TILE_SIZE + 1, 2 * TILE_SIZE - 4, 14, '#0d0709');
  px(ctx, 24 * TILE_SIZE + 3, 3 * TILE_SIZE + 2, 2 * TILE_SIZE - 6, 12, '#3b2b2e');
  for (const scx of [24 * TILE_SIZE + 8, 25 * TILE_SIZE + 8] as const) {
    drawPixelOval(ctx, scx, 3 * TILE_SIZE + 8, 5, 5, '#b45309');
    drawPixelOval(ctx, scx, 3 * TILE_SIZE + 8, 3, 3, '#b91c1c');
    px(ctx, scx - 1, 3 * TILE_SIZE + 7, 2, 2, '#fde047');
  }
  px(ctx, 24 * TILE_SIZE + 15, 3 * TILE_SIZE + 3, 2, 10, '#fde047');
  px(ctx, 24 * TILE_SIZE + 13, 3 * TILE_SIZE + 5, 6, 2, '#f97316');
  // Quenching Trough & Forging Bench (24..25, 5) + Crimson Dragon War-Standard (26, 7)
  px(ctx, 24 * TILE_SIZE + 2, 5 * TILE_SIZE + 2, 2 * TILE_SIZE - 4, 13, '#0d0709');
  px(ctx, 24 * TILE_SIZE + 3, 5 * TILE_SIZE + 3, 2 * TILE_SIZE - 6, 10, '#292023');
  px(ctx, 24 * TILE_SIZE + 5, 5 * TILE_SIZE + 5, 10, 6, '#0369a1');
  px(ctx, 24 * TILE_SIZE + 6, 5 * TILE_SIZE + 6, 8, 3, '#38bdf8');
  px(ctx, 25 * TILE_SIZE + 3, 5 * TILE_SIZE + 5, 9, 4, '#ea580c');
  px(ctx, 25 * TILE_SIZE + 5, 5 * TILE_SIZE + 9, 5, 3, '#fde047');
  px(ctx, 26 * TILE_SIZE + 5, 7 * TILE_SIZE + 1, 6, 13, '#7f1d1d');
  px(ctx, 26 * TILE_SIZE + 6, 7 * TILE_SIZE + 2, 4, 8, '#f97316');
  px(ctx, 26 * TILE_SIZE + 7, 7 * TILE_SIZE + 4, 2, 3, '#fde047');

  // Forged-Iron Basalt Threshold Sills & Arch Jambs at Upper Chamber Doors (y=9)
  for (const fxStart of [4, 23] as const) {
    const fx = fxStart * TILE_SIZE;
    const fy = 9 * TILE_SIZE - 2;
    px(ctx, fx, fy, 4 * TILE_SIZE, 5, '#0d0709');
    px(ctx, fx + 1, fy + 1, 4 * TILE_SIZE - 2, 3, '#4b3b40');
    px(ctx, fx + 2, fy + 1, 4 * TILE_SIZE - 4, 1, '#fb923c');
    px(ctx, fx + 1, fy - 4, 8, 8, '#292023');
    px(ctx, fx + 2, fy - 3, 6, 3, '#d97706');
    px(ctx, fx + 4 * TILE_SIZE - 9, fy - 4, 8, 8, '#292023');
    px(ctx, fx + 4 * TILE_SIZE - 8, fy - 3, 6, 3, '#d97706');
  }

  // 5. Cutaway Corners & Volcanic Basalt Perimeter Walls
  drawCornerCutawayFrame(ctx);

  // Nave Wing Basalt Pier Walls (y = 20)
  for (const [nx, nw] of [
    [1, 4],
    [26, 4],
  ] as const) {
    px(ctx, nx * TILE_SIZE, 20 * TILE_SIZE + 2, nw * TILE_SIZE, 14, '#0d0709');
    px(ctx, nx * TILE_SIZE + 1, 20 * TILE_SIZE + 3, nw * TILE_SIZE - 2, 10, '#4b3b40');
    px(ctx, nx * TILE_SIZE + 2, 20 * TILE_SIZE, nw * TILE_SIZE - 4, 4, '#c2410c');
    px(ctx, nx * TILE_SIZE + 2, 20 * TILE_SIZE + 3, nw * TILE_SIZE - 4, 1, '#fbbf24');
  }

  // 6. Magma Canals with Iron Drawbridges + Wing Dragon Banners & Spire Bases
  drawMagmaCanalWithIronBridge(ctx, 6, false);
  drawMagmaCanalWithIronBridge(ctx, 22, true);
  drawDragonBastionBanner(ctx, 1, 12, false);
  drawDragonBastionBanner(ctx, 29, 12, true);

  for (const [gx, trimCol] of [
    [3, '#fb923c'],
    [27, '#fde047'],
  ] as const) {
    const dx = gx * TILE_SIZE - 4;
    const dy = 14 * TILE_SIZE + 5;
    px(ctx, dx + 1, dy + 2, 24, 12, 'rgba(0,0,0,0.42)');
    px(ctx, dx, dy, 24, 12, '#090608');
    px(ctx, dx + 1, dy + 1, 22, 10, '#1d1317');
    px(ctx, dx + 2, dy + 2, 20, 8, '#2b1d22');
    px(ctx, dx + 2, dy + 8, 20, 1, trimCol);
    px(ctx, dx + 20, dy + 6, 3, 3, '#fde047');
  }
  for (const [tx, ty] of [
    [2, 11],
    [2, 18],
    [28, 11],
    [28, 18],
  ] as const) {
    drawBasaltSpireBase(ctx, tx, ty);
  }

  // 7. Monumental Pillar Plinths & Diagonal Floor Cast Shadows
  for (const [pxTile, pyTile] of PILLAR_POSITIONS) {
    const bx = pxTile * TILE_SIZE;
    const by = pyTile * TILE_SIZE;
    for (let s = 0; s < 14; s++) {
      px(ctx, bx + 4 + s, by + 6 - Math.floor(s * 0.4), 8, 4, 'rgba(13, 7, 9, 0.30)');
    }
    px(ctx, bx, by + 4, TILE_SIZE, 11, '#0d0709');
    px(ctx, bx + 1, by + 5, TILE_SIZE - 2, 9, '#7c655c');
    px(ctx, bx + 2, by + 6, TILE_SIZE - 4, 6, '#7f1d1d');
    px(ctx, bx + 3, by + 7, TILE_SIZE - 6, 4, '#f97316');
  }

  // 8. Narthex Foyer Bespoke Volcanic Foundry Props
  // Left (5..7, 22..23): Carved Basalt Dragon-Rune Oath Stele
  {
    const ex0 = 5 * TILE_SIZE + 2;
    const ey0 = 22 * TILE_SIZE + 1;
    px(ctx, ex0 + 2, ey0 + 27, 40, 4, 'rgba(0,0,0,0.36)');
    px(ctx, ex0, ey0 + 2, 44, 27, '#0d0709');
    px(ctx, ex0 + 2, ey0 + 4, 40, 23, '#292023');
    px(ctx, ex0 - 1, ey0 + 1, 46, 4, '#1c1215');
    px(ctx, ex0 + 1, ey0 + 2, 42, 2, '#d97706');
    px(ctx, ex0 + 18, ey0 - 2, 8, 3, '#f97316');
    // Glowing Basalt Dragon-Rune Tablet Frame
    px(ctx, ex0 + 4, ey0 + 6, 36, 12, '#090608');
    px(ctx, ex0 + 5, ey0 + 7, 34, 10, '#3b1512');
    px(ctx, ex0 + 8, ey0 + 10, 7, 2, '#f97316');
    px(ctx, ex0 + 17, ey0 + 9, 9, 2, '#fbbf24');
    px(ctx, ex0 + 28, ey0 + 11, 7, 2, '#f97316');
    for (const [sx, sy] of [
      [10, 13],
      [21, 12],
      [31, 9],
    ] as const) {
      px(ctx, ex0 + sx, ey0 + sy, 2, 2, '#fef08a');
    }
    // Lower Basalt Seal Tome Cubby
    px(ctx, ex0 + 5, ey0 + 20, 34, 5, '#1c1215');
    px(ctx, ex0 + 7, ey0 + 21, 7, 3, '#f97316');
    px(ctx, ex0 + 18, ey0 + 21, 7, 3, '#dc2626');
    px(ctx, ex0 + 29, ey0 + 21, 7, 3, '#fde047');
  }
  // Center-Left (9..11, 24..25): 4-Seal Volcanic Chronicle Iron Lectern
  {
    const cx = 9 * TILE_SIZE + 2;
    const cy = 24 * TILE_SIZE + 2;
    px(ctx, cx + 2, cy + 26, 40, 4, 'rgba(0,0,0,0.36)');
    px(ctx, cx, cy, 44, 28, '#0d0709');
    px(ctx, cx + 2, cy + 2, 40, 24, '#7f1d1d');
    px(ctx, cx + 2, cy + 2, 40, 2, '#fbbf24');
    px(ctx, cx + 5, cy + 6, 15, 13, '#fef3c7');
    px(ctx, cx + 24, cy + 6, 15, 13, '#fed7aa');
  }
  // Right (23..25, 22..23): Grand Volcanic Masterwork Anvil, Horned Bellows & Hearth Forge!
  {
    const bx = 23 * TILE_SIZE + 2;
    const by = 22 * TILE_SIZE + 1;
    px(ctx, bx + 2, by + 27, 40, 4, 'rgba(0,0,0,0.36)');
    // Basalt Hearth Frame + Chimney Flue
    px(ctx, bx, by + 4, 44, 24, '#0d0709');
    px(ctx, bx + 2, by + 6, 40, 20, '#3b2b2e');
    px(ctx, bx + 1, by + 3, 42, 3, '#d97706');
    // Twin Horned Basalt Chimney Finials
    for (const spx of [bx + 3, bx + 37] as const) {
      px(ctx, spx, by - 1, 4, 5, '#4b3b40');
      px(ctx, spx + 1, by - 3, 2, 3, '#f97316');
    }
    // Blazing Furnace Coal Hearth behind Anvil
    px(ctx, bx + 6, by + 6, 32, 10, '#090608');
    px(ctx, bx + 8, by + 7, 28, 8, '#9a3412');
    px(ctx, bx + 10, by + 9, 24, 5, '#f97316');
    px(ctx, bx + 14, by + 10, 16, 3, '#fde047');
    // Heavy Volcanic Forging Anvil & Glowing Red-Hot Dragon Blade atop it
    px(ctx, bx + 12, by + 17, 20, 4, '#1c1215');
    px(ctx, bx + 15, by + 21, 14, 4, '#292023');
    px(ctx, bx + 10, by + 16, 24, 3, '#7c655c');
    px(ctx, bx + 13, by + 14, 18, 2, '#fb923c');
    px(ctx, bx + 17, by + 14, 10, 1, '#fef08a');
  }
  // SE Forged-Iron Molten Ingot & Ember Brazier Stand (21, 24)
  {
    const sx = 21 * TILE_SIZE + 1;
    const sy = 24 * TILE_SIZE + 2;
    px(ctx, sx + 1, sy + 6, 12, 8, '#0d0709');
    px(ctx, sx + 2, sy + 7, 10, 6, '#3b2b2e');
    px(ctx, sx + 3, sy + 7, 8, 2, '#d97706');
    px(ctx, sx + 3, sy + 3, 8, 3, '#7c2d12');
    px(ctx, sx + 4, sy + 1, 6, 3, '#f97316');
    px(ctx, sx + 5, sy, 4, 2, '#fde047');
  }
  // Brass-and-Basalt Floor Ember Medallions & Wrought-Iron Torches
  for (const [zx, zy, col] of [
    [5, 25, '#f97316'],
    [7, 25, '#f97316'],
    [23, 25, '#fbbf24'],
    [25, 25, '#fbbf24'],
  ] as const) {
    const px0 = zx * TILE_SIZE + 3;
    const py0 = zy * TILE_SIZE + 3;
    drawPixelOval(ctx, px0 + 5, py0 + 5, 5, 5, '#0d0709');
    drawPixelOval(ctx, px0 + 5, py0 + 5, 4, 4, '#b45309');
    drawPixelOval(ctx, px0 + 5, py0 + 5, 2, 2, col);
  }
  for (const pxCorner of [4, 26] as const) {
    const bx = pxCorner * TILE_SIZE + 3;
    const by = 21 * TILE_SIZE + 2;
    px(ctx, bx + 3, by + 7, 4, 6, '#0d0709');
    px(ctx, bx + 4, by + 4, 2, 5, '#4b3b40');
    px(ctx, bx + 2, by + 2, 6, 3, '#d97706');
    px(ctx, bx + 3, by - 1, 4, 3, '#fb923c');
  }
  for (const ax of [8, 22] as const) {
    const lx = ax * TILE_SIZE + 4;
    const ly = 21 * TILE_SIZE + 2;
    px(ctx, lx, ly + 8, 8, 4, '#0d0709');
    px(ctx, lx + 1, ly + 1, 6, 8, '#fef3c7');
    px(ctx, lx + 2, ly + 3, 4, 4, '#f97316');
    px(ctx, lx, ly, 8, 2, '#d97706');
  }
  for (const [bx, by] of [
    [10, 4],
    [20, 4],
  ] as const) {
    const px0 = bx * TILE_SIZE + 2;
    const py0 = by * TILE_SIZE + 3;
    px(ctx, px0, py0 + 6, 12, 6, '#1c1215');
    px(ctx, px0 + 2, py0 + 2, 8, 5, '#d97706');
  }
  for (const [lx, ly] of [
    [12, 25],
    [18, 25],
  ] as const) {
    const sx = lx * TILE_SIZE + 2;
    const sy = ly * TILE_SIZE;
    px(ctx, sx + 1, sy + 11, 10, 4, '#1c1215');
    px(ctx, sx + 4, sy + 7, 4, 5, '#7c655c');
    px(ctx, sx + 2, sy + 2, 8, 5, '#0d0709');
    px(ctx, sx + 4, sy + 3, 4, 3, '#f97316');
    px(ctx, sx + 1, sy, 10, 2, '#d97706');
  }

  // Exit Mat (15, 27)
  const ex = 15 * TILE_SIZE;
  const ey = (OBSIDIAN_ROWS - 1) * TILE_SIZE;
  px(ctx, ex - 1, ey, TILE_SIZE + 2, TILE_SIZE, '#090608');
  px(ctx, ex, ey + 1, TILE_SIZE, TILE_SIZE - 2, '#d97706');
  px(ctx, ex + 1, ey + 4, TILE_SIZE - 2, 10, '#7f1d1d');
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 7, '#fde047', 1, 'center');

  return c;
}

export function renderObsidianScene(ctx: CanvasRenderingContext2D, tick: number): void {
  if (!cachedObsidianBg) {
    cachedObsidianBg = buildObsidianBackgroundCanvas();
  }
  ctx.drawImage(cachedObsidianBg, 0, 0);

  const sealObsidian = isCitadelSealUnlocked('inferno-citadel');
  const sealSkywind = isCitadelSealUnlocked('zephyr-citadel');
  const sealFrostspire = isCitadelSealUnlocked('frost-citadel');
  const sealCelestia = isCitadelSealUnlocked('celestia-citadel');
  const all4Seals = sealObsidian && sealSkywind && sealFrostspire && sealCelestia;
  const bob = Math.round(Math.sin(tick * 0.08) * 1.5);

  // 1. Live Dragon-Furnace Core Pulsing Flame atop North Altar (15.5, 29px)
  const mx = Math.round(15.5 * TILE_SIZE);
  const my = 29;
  ctx.fillStyle = sealObsidian ? 'rgba(253, 224, 71, 0.34)' : 'rgba(249, 115, 22, 0.24)';
  ctx.beginPath();
  ctx.arc(mx, my, 12 + Math.sin(tick * 0.07) * 1.6, 0, Math.PI * 2);
  ctx.fill();
  if (all4Seals) {
    ctx.strokeStyle = Math.floor(tick / 12) % 2 === 0 ? 'rgba(253, 224, 71, 0.85)' : 'rgba(249, 115, 22, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(mx, my, 18 + Math.sin(tick * 0.1) * 1.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = sealObsidian ? '#fef08a' : '#fbbf24';
  ctx.beginPath();
  ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
  ctx.fill();
  px(ctx, mx - 2, my - 2, 4, 4, sealObsidian ? '#ffffff' : '#f97316');

  // 2. Diagonal Amber, Crimson & Molten-Gold Magma Light Shafts from All 3 North Crucible Windows onto Terrace
  const shimmer = 0.015 * Math.sin(tick * 0.035);
  const centerBoost = sealObsidian ? 0.035 : 0;
  const shafts: ReadonlyArray<{ x0: number; wTop: number; x1: number; y1: number; col: string }> = [
    { x0: 84, wTop: 14, x1: 144, y1: 112, col: `rgba(249, 115, 22, ${(0.075 + shimmer).toFixed(3)})` },
    { x0: 108, wTop: 13, x1: 168, y1: 112, col: `rgba(220, 38, 38, ${(0.065 - shimmer).toFixed(3)})` },
    { x0: 131, wTop: 11, x1: 185, y1: 110, col: `rgba(253, 224, 71, ${(0.055 + shimmer).toFixed(3)})` },
    { x0: mx - 13, wTop: 10, x1: mx + 12, y1: 110, col: `rgba(251, 146, 60, ${(0.08 + centerBoost + shimmer).toFixed(3)})` },
    { x0: mx - 3, wTop: 10, x1: mx + 23, y1: 110, col: `rgba(220, 38, 38, ${(0.07 + centerBoost).toFixed(3)})` },
    { x0: mx + 6, wTop: 9, x1: mx + 33, y1: 108, col: `rgba(253, 224, 71, ${(0.07 + centerBoost - shimmer).toFixed(3)})` },
    { x0: 356, wTop: 14, x1: 400, y1: 108, col: `rgba(249, 115, 22, ${(0.07 + shimmer).toFixed(3)})` },
    { x0: 380, wTop: 13, x1: 422, y1: 108, col: `rgba(253, 224, 71, ${(0.06 - shimmer).toFixed(3)})` },
  ];
  for (const s of shafts) {
    ctx.fillStyle = s.col;
    ctx.beginPath();
    ctx.moveTo(s.x0, 38);
    ctx.lineTo(s.x0 + s.wTop, 38);
    ctx.lineTo(s.x1 + s.wTop + 6, s.y1);
    ctx.lineTo(s.x1, s.y1);
    ctx.closePath();
    ctx.fill();
  }
  drawPixelOval(ctx, 10.6 * TILE_SIZE, 6.2 * TILE_SIZE, 14, 5, 'rgba(249, 115, 22, 0.14)');
  drawPixelOval(ctx, 11.9 * TILE_SIZE, 6.3 * TILE_SIZE, 12, 4, 'rgba(220, 38, 38, 0.11)');
  drawPixelOval(ctx, 17.5 * TILE_SIZE, 6.1 * TILE_SIZE, 13, 5, 'rgba(253, 224, 71, 0.12)');
  drawPixelOval(ctx, 19.8 * TILE_SIZE, 6.2 * TILE_SIZE, 13, 5, 'rgba(249, 115, 22, 0.12)');

  // 3. Foyer 4-Seal Volcanic Chronicle Live Gems (9..11, 24..25)
  const sealGems: ReadonlyArray<[boolean, string]> = [
    [sealObsidian, '#f97316'],
    [sealSkywind, '#2dd4bf'],
    [sealFrostspire, '#38bdf8'],
    [sealCelestia, '#fde047'],
  ];
  sealGems.forEach(([on, col], idx) => {
    const gx = 9 * TILE_SIZE + 8 + idx * 9;
    const gy = 24 * TILE_SIZE + 22;
    px(ctx, gx - 1, gy - 1, 6, 6, '#0d0709');
    px(ctx, gx, gy, 4, 4, on ? col : '#3b2b2e');
    if (on && Math.floor(tick / 14 + idx) % 2 === 0) px(ctx, gx + 1, gy + 1, 1, 1, '#ffffff');
  });

  // 4. Animated Volcanic Forgemaster Knight NPC in SE Foyer (20, 24) holding Forge Hammer
  {
    const mx0 = 20 * TILE_SIZE + 3;
    const my0 = 24 * TILE_SIZE + 1 + Math.round(Math.sin(tick * 0.07) * 0.6);
    drawPixelOval(ctx, 20 * TILE_SIZE + 8, 24 * TILE_SIZE + 14, 5, 2, 'rgba(13,7,9,0.38)');
    px(ctx, mx0 + 1, my0 + 8, 8, 5, '#1c1215'); // heavy iron greaves
    px(ctx, mx0 + 2, my0 + 5, 6, 5, '#991b1b'); // crimson smith apron
    px(ctx, mx0 + 1, my0 + 4, 8, 2, '#7c655c'); // steel shoulder spaulders
    px(ctx, mx0 + 4, my0 + 6, 2, 2, '#fde047'); // brass belt clasp
    px(ctx, mx0 + 3, my0 + 1, 4, 3, '#fed7aa'); // face under visor
    px(ctx, mx0 + 2, my0 - 1, 6, 2, '#3b2b2e'); // horned iron helm
    // Forging hammer
    px(ctx, mx0 + 9, my0 + 1, 1, 11, '#92400e');
    px(ctx, mx0 + 8, my0 - 1, 4, 3, '#fb923c');
  }

  // 5. Magma Caldera Thermal Vents (West) & Bubbling Lava Ripples + North Cascades (Both Canals)
  for (const [cxBase, phase, isCaldera] of [
    [7.5 * TILE_SIZE, 0, true],
    [23.5 * TILE_SIZE, 1.8, false],
  ] as const) {
    // North terrace molten magma cascades & bright yellow-orange splash foam
    const topY = 11 * TILE_SIZE + 6;
    for (let f = 0; f < 3; f++) {
      const fy = topY + ((tick * 0.72 + f * 4) % 9);
      px(ctx, cxBase - 6 + f * 5, Math.round(fy), 3, 3, '#fde047');
    }
    const foamW = 10 + Math.round(Math.sin(tick * 0.14 + phase) * 2);
    px(ctx, cxBase - Math.round(foamW / 2), topY + 7, foamW, 2, 'rgba(254, 240, 138, 0.78)');

    if (isCaldera) {
      for (let st = 0; st < 4; st++) {
        const sy = 13 * TILE_SIZE + st * 26 - ((tick * 0.24 + st * 9) % 14);
        const sx = cxBase + Math.sin(tick * 0.04 + st) * 7;
        px(ctx, sx, sy, 3, 2, 'rgba(253, 224, 71, 0.56)');
      }
    } else {
      for (let k = 0; k < 4; k++) {
        const cy = 12 * TILE_SIZE + k * 28 + Math.sin(tick * 0.028 + k + phase) * 3;
        const cx = cxBase + Math.cos(tick * 0.032 + k * 2) * 7;
        px(ctx, cx - 2, cy - 1, 5, 3, '#f97316');
        px(ctx, cx, cy, 2, 1, '#fef08a');
      }
    }
    const rp = (tick * 0.028 + phase * 0.2) % 1;
    ctx.strokeStyle = `rgba(251, 146, 60, ${(0.55 * (1 - rp)).toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cxBase, 16.5 * TILE_SIZE, 3 + rp * 7, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 5b. Live NW Dragon-Skull Embers, NE Foundry Blade Glint, Terrace Arches Pulse & SE Anvil Forge Sparks
  {
    // NW Dragon-Skull glowing eye embers & rising crimson-gold ritual wisps (5..6, 5)
    const eyeCol = Math.floor(tick / 10) % 2 === 0 ? '#fde047' : '#ef4444';
    px(ctx, 5 * TILE_SIZE + 10, 5 * TILE_SIZE + 5, 2, 2, eyeCol);
    px(ctx, 5 * TILE_SIZE + 16, 5 * TILE_SIZE + 5, 2, 2, eyeCol);
    for (let w = 0; w < 2; w++) {
      const wy = 5 * TILE_SIZE - ((tick * 0.35 + w * 8) % 14);
      const wx = 6 * TILE_SIZE + Math.sin(tick * 0.09 + w * 2) * 5;
      px(ctx, wx, wy, 2, 2, w === 0 ? 'rgba(249, 115, 22, 0.72)' : 'rgba(253, 224, 71, 0.72)');
    }
    // NE Blacksmith Foundry molten glint & ember sparks (24..25, 5)
    const forgeGlint = (tick * 0.8) % 14;
    px(ctx, 24 * TILE_SIZE + 6 + (forgeGlint % 10), 5 * TILE_SIZE + 7, 2, 2, '#fef08a');
    // North Terrace magma embrasure glow pulse (y = 8 * TILE_SIZE + 5)
    const pulseCol = Math.floor(tick / 14) % 2 === 0 ? '#fb923c' : '#fde047';
    for (const bx of [9, 18] as const) {
      for (let ax = 6; ax < 4 * TILE_SIZE - 6; ax += 12) {
        px(ctx, bx * TILE_SIZE + ax + 2, 8 * TILE_SIZE + 6, 2, 3, pulseCol);
      }
    }
    // SE Anvil Forge live hammer spark bursts (24.5 * TILE_SIZE, 22.8 * TILE_SIZE)
    for (let s = 0; s < 3; s++) {
      const age = (tick * 0.45 + s * 7) % 18;
      const sx = 24.4 * TILE_SIZE + Math.cos(s * 2.1 + tick * 0.04) * (2 + age * 0.5);
      const sy = 22.8 * TILE_SIZE - age;
      px(ctx, sx, sy, 2, 2, s % 2 === 0 ? '#fde047' : '#f97316');
    }
  }

  // 6. Levitating Molten Dragon-Core Ember & Orbiting Sparks atop Central Rotunda Plinth (15, 14)
  {
    const rotCx = 15.5 * TILE_SIZE;
    const rotCy = 14.5 * TILE_SIZE;
    const cy = rotCy - 3 + bob;
    const rp = (tick * 0.032) % 1;
    ctx.strokeStyle = `rgba(249, 115, 22, ${(0.58 * (1 - rp)).toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(rotCx, rotCy, 4 + rp * 8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = sealObsidian ? '#fde047' : '#f97316';
    ctx.beginPath();
    ctx.moveTo(rotCx, cy - 8);
    ctx.lineTo(rotCx + 6, cy);
    ctx.lineTo(rotCx, cy + 8);
    ctx.lineTo(rotCx - 6, cy);
    ctx.closePath();
    ctx.fill();
    px(ctx, rotCx - 2, cy - 4, 3, 5, '#fef08a');
    for (let m = 0; m < 4; m++) {
      const a = tick * 0.055 + (m * Math.PI) / 2;
      px(ctx, rotCx + Math.cos(a) * 11, rotCy + Math.sin(a) * 6 - 1, 2, 2, m % 2 === 0 ? '#f97316' : '#fde047');
    }
  }

  // 7. Blazing Fire-Bowl Pedestals, Foyer Torch Halos & Rising Ember Sparks
  for (const [fx, fy] of [
    [10 * TILE_SIZE + 8, 4 * TILE_SIZE + 2],
    [20 * TILE_SIZE + 8, 4 * TILE_SIZE + 2],
  ] as const) {
    const fl = Math.round(Math.sin(tick * 0.18 + fx) * 1.5);
    px(ctx, fx - 3, fy + fl - 2, 6, 5, '#ea580c');
    px(ctx, fx - 2, fy + fl - 5, 4, 4, '#fef08a');
  }
  const lanternGlow = (0.18 + 0.06 * Math.sin(tick * 0.11)).toFixed(2);
  ctx.fillStyle = `rgba(249, 115, 22, ${lanternGlow})`;
  for (const ax of [8 * TILE_SIZE + 8, 22 * TILE_SIZE + 8] as const) {
    ctx.beginPath();
    ctx.arc(ax, 21 * TILE_SIZE + 6, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 24; i++) {
    const pxPos = ((i * 41 + Math.sin(tick * 0.025 + i) * 18) % (OBSIDIAN_COLS * TILE_SIZE - 48)) + 24;
    const rise = (tick * 0.34 + i * 31) % ((OBSIDIAN_ROWS - 5) * TILE_SIZE);
    const pyPos = (OBSIDIAN_ROWS - 3) * TILE_SIZE - rise;
    px(ctx, pxPos, pyPos, 2, 2, i % 3 === 0 ? 'rgba(253, 224, 71, 0.78)' : 'rgba(249, 115, 22, 0.80)');
  }

  // 8. Pulsing 4-Corner DS Selection Reticle on active station
  if (highlightedStationId && highlightUntilTick > 0) {
    highlightUntilTick -= 1;
    const hp = OBSIDIAN_PROPS.find((p) => p.id === highlightedStationId);
    if (hp) {
      const rx = hp.x * TILE_SIZE - 2;
      const ry = hp.y * TILE_SIZE - 2;
      const rw = hp.w * TILE_SIZE + 4;
      const rh = hp.h * TILE_SIZE + 4;
      const col = Math.floor(tick / 10) % 2 === 0 ? '#f97316' : '#fde047';
      px(ctx, rx, ry, 5, 2, col);
      px(ctx, rx, ry, 2, 5, col);
      px(ctx, rx + rw - 5, ry, 5, 2, col);
      px(ctx, rx + rw - 2, ry, 2, 5, col);
      px(ctx, rx, ry + rh - 2, 5, 2, col);
      px(ctx, rx, ry + rh - 5, 2, 5, col);
      px(ctx, rx + rw - 5, ry + rh - 2, 5, 2, col);
      px(ctx, rx + rw - 2, ry + rh - 5, 2, 5, col);
    }
    if (highlightUntilTick <= 0) highlightedStationId = null;
  }

  // 9. Three Live Animated Obsidian Guardians + Impulse Waves
  drawDigiInteriorGuardians(ctx, OBSIDIAN_GUARDIANS, tick);
  renderDigiWaves(ctx, 'digi-obsidian', 15.5 * TILE_SIZE, 14.5 * TILE_SIZE);
}

/**
 * Overhead depth pass drawn AFTER character sprite:
 * - Tall 52px Fluted Basalt & Forged-Iron Colonnade Pillars + Waving Crimson-Gold Dragon Banners
 * - Forged-Iron & Obsidian Dragon-Fang Portcullis Archway at y=20
 * - 4 Towering Jagged Magma-Veined Basalt Obelisk Spires in wing corners
 * - Upper NW & NE Forged-Iron Dragon Archway Lintels at y=9
 */
export function renderObsidianOverhead(ctx: CanvasRenderingContext2D, tick: number): void {
  // 1. Tall Monumental Basalt Pillars (52px tall!) & Waving Dragon-Crest Banners
  for (const [tx, ty, bannerCol] of PILLAR_POSITIONS) {
    const x = tx * TILE_SIZE + 2;
    const topY = ty * TILE_SIZE - 42;
    px(ctx, x, topY, 12, 52, '#0d0709');
    px(ctx, x + 2, topY, 8, 52, '#4b3b40');
    px(ctx, x + 3, topY + 2, 2, 48, '#a68b7c');
    px(ctx, x - 2, topY - 2, 16, 4, '#b45309');
    px(ctx, x - 1, topY - 1, 14, 2, '#fde047');
    px(ctx, x + 1, ty * TILE_SIZE + 4, 10, 2, '#f97316');
    const bw = Math.round(Math.sin(tick * 0.05 + tx + ty) * 1.1);
    px(ctx, x + 2 + bw, topY + 6, 8, 26, '#090608');
    px(ctx, x + 3 + bw, topY + 7, 6, 23, bannerCol);
    px(ctx, x + 5 + bw, topY + 11, 2, 3, '#fde047');
    px(ctx, x + 5 + bw, topY + 17, 2, 3, '#fb923c');
    px(ctx, x + 5 + bw, topY + 23, 2, 3, '#fde047');
  }

  // 2. Angular Trapezoidal War-Fortress Gatehouse Arch spanning Nave Entrance (x=12..18, y=20)
  {
    const leftX = 12 * TILE_SIZE + 2;
    const rightX = 19 * TILE_SIZE - 2;
    const spanW = rightX - leftX;
    const archCx = Math.round((leftX + rightX) / 2);
    const springY = 20 * TILE_SIZE - 4;
    const chamferH = 11;
    const lintelTopY = springY - 22;

    // Vertical iron-clad piers & sharp 45-degree chamfered corbel brackets (angular war-gatehouse, zero cathedral arch!)
    for (let dy = 0; dy <= chamferH; dy++) {
      const y = springY - dy;
      const corbelW = 10 + Math.round(dy * 1.15);
      // Left pier & chamfer bracket
      px(ctx, leftX, y, corbelW, 1, dy % 3 === 0 ? '#241a1d' : '#3d2f33');
      px(ctx, leftX, y, 2, 1, '#090608');
      px(ctx, leftX + corbelW - 3, y, 2, 1, '#b45309');
      px(ctx, leftX + corbelW - 1, y, 1, 1, '#f97316');
      // Right pier & chamfer bracket
      px(ctx, rightX - corbelW, y, corbelW, 1, dy % 3 === 0 ? '#241a1d' : '#3d2f33');
      px(ctx, rightX - 2, y, 2, 1, '#090608');
      px(ctx, rightX - corbelW + 1, y, 2, 1, '#b45309');
      px(ctx, rightX - corbelW, y, 1, 1, '#f97316');
    }
    // Massive Flat Iron-Plated Trapezoidal War-Lintel across top
    px(ctx, leftX - 2, lintelTopY, spanW + 4, springY - chamferH - lintelTopY + 1, '#090608');
    px(ctx, leftX, lintelTopY + 2, spanW, springY - chamferH - lintelTopY - 2, '#2b2024');
    px(ctx, leftX + 2, lintelTopY + 3, spanW - 4, 3, '#4b3b40');
    // Vertical black-iron armor straps & bronze rivets across gatehouse brow
    for (let bx = leftX + 10; bx <= rightX - 14; bx += 16) {
      px(ctx, bx, lintelTopY + 1, 4, springY - chamferH - lintelTopY - 1, '#140b0e');
      px(ctx, bx + 1, lintelTopY + 3, 2, 2, '#d97706');
      px(ctx, bx + 1, lintelTopY + 8, 2, 2, '#d97706');
    }
    // Forged-iron portcullis spikes hanging beneath gatehouse brow
    for (let tx = archCx - 24; tx <= archCx + 24; tx += 12) {
      px(ctx, tx - 1, springY - chamferH + 1, 3, 4, '#7c655c');
      px(ctx, tx, springY - chamferH + 5, 1, 2, '#fb923c');
    }
    // Heavy beveled iron cornice + twin curved golden dragon-horn finials
    px(ctx, leftX - 3, lintelTopY - 3, spanW + 6, 4, '#090608');
    px(ctx, leftX - 1, lintelTopY - 2, spanW + 2, 2, '#5c464a');
    px(ctx, leftX + 1, lintelTopY - 1, spanW - 2, 1, '#f97316');
    drawVolcanicSpireShape(ctx, archCx - 9, lintelTopY - 2, 4, 12, -4, '#d97706', '#7c2d12', '#090608', '#fde047');
    drawVolcanicSpireShape(ctx, archCx + 9, lintelTopY - 2, 4, 12, 4, '#d97706', '#7c2d12', '#090608', '#fde047');
    for (const qx of [leftX + 5, rightX - 9] as const) {
      px(ctx, qx, lintelTopY + 4, 4, 4, '#090608');
      px(ctx, qx + 1, lintelTopY + 5, 2, 2, '#dc2626');
    }
  }

  // 3. Heavy Forged-Iron Volcanic Fire-Brazier Pylons at 4 Wing Corners (replaces Frostspire crystal clusters!)
  for (const [tx, ty] of [
    [2, 11],
    [2, 18],
    [28, 11],
    [28, 18],
  ] as const) {
    const cx = tx * TILE_SIZE + 8;
    const by = ty * TILE_SIZE + 8;
    const fl = Math.round(Math.sin(tick * 0.16 + tx * 2 + ty) * 1.5);
    const sparkLift = Math.round((tick * 0.4 + tx * 5 + ty * 3) % 10);

    // Chunky Stepped Octagonal Basalt Pedestal & Forged-Iron Brazier Bowl
    px(ctx, cx - 8, by - 9, 16, 12, '#090608');
    px(ctx, cx - 7, by - 8, 14, 10, '#292023');
    px(ctx, cx - 5, by - 6, 10, 6, '#47363b');
    px(ctx, cx - 7, by - 5, 14, 1, '#b45309');
    // Wide Riveted Iron Fire-Cauldron Rim
    px(ctx, cx - 10, by - 16, 20, 8, '#090608');
    px(ctx, cx - 9, by - 15, 18, 6, '#3b2b2e');
    px(ctx, cx - 10, by - 17, 20, 3, '#7c655c');
    px(ctx, cx - 8, by - 16, 16, 1, '#d97706');
    // Blazing Animated Volcanic Fire Plume + Rising Sparks
    px(ctx, cx - 7, by - 21 + Math.round(fl * 0.4), 14, 5, '#b91c1c');
    px(ctx, cx - 5, by - 24 + fl, 10, 7, '#f97316');
    px(ctx, cx - 3, by - 26 + fl, 6, 6, '#fbbf24');
    px(ctx, cx - 1, by - 28 + Math.round(fl * 0.6), 2, 4, '#fef08a');
    px(ctx, cx - 4, by - 26 - sparkLift, 2, 2, '#fb923c');
    px(ctx, cx + 3, by - 24 - ((sparkLift + 5) % 10), 2, 2, '#fde047');
  }

  // 4. Upper Chamber Chunky Forged-Iron & Basalt War-Lintels at y=9 so hero passes cleanly underneath
  for (const fxStart of [4, 23] as const) {
    const fx = fxStart * TILE_SIZE;
    const fy = 9 * TILE_SIZE - 14;
    px(ctx, fx - 2, fy, 4 * TILE_SIZE + 4, 6, '#090608');
    px(ctx, fx, fy + 1, 4 * TILE_SIZE, 4, '#3b2b2e');
    px(ctx, fx + 2, fy + 2, 4 * TILE_SIZE - 4, 1, '#f97316');
    for (let sx = fx + 6; sx < fx + 4 * TILE_SIZE - 6; sx += 14) {
      px(ctx, sx, fy + 1, 3, 4, '#140b0e');
      px(ctx, sx + 1, fy + 2, 1, 2, '#d97706');
    }
  }
}
