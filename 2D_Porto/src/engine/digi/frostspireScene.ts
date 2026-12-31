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

export const FROSTSPIRE_COLS = 31;
export const FROSTSPIRE_ROWS = 28;
export const FROSTSPIRE_FRAME_BG = '#081426';

export const FROSTSPIRE_SPAWN: { x: number; y: number; dir: Dir } = {
  x: 15,
  y: 25,
  dir: 'up',
};

function buildFrostspireCollision(): Uint8Array {
  const w = FROSTSPIRE_COLS;
  const h = FROSTSPIRE_ROWS;
  const coll = createDigiInteriorBaseCollision(w, h, 15, 3);

  // Stepped Gothic Cathedral-Cruciform Corner Cutaways
  for (let y = 0; y <= 8; y++) {
    for (let x = 0; x <= 3; x++) coll[y * w + x] = 1;
    for (let x = 27; x <= 30; x++) coll[y * w + x] = 1;
  }
  for (let y = 21; y < h; y++) {
    for (let x = 0; x <= 3; x++) coll[y * w + x] = 1;
    for (let x = 27; x <= 30; x++) coll[y * w + x] = 1;
  }

  // Zone 1 — Cathedral Narthex Foyer (y = 20..26, x = 4..26)
  // Star-Chart & Seal Cabinet (5..7, 22..23), Polar Chronicle Lectern (9..11, 24..25), Crystal Pipe Organ (23..25, 22..23)
  for (let y = 22; y <= 23; y++) {
    for (let x = 5; x <= 7; x++) coll[y * w + x] = 1;
    for (let x = 23; x <= 25; x++) coll[y * w + x] = 1;
  }
  for (let y = 24; y <= 25; y++) {
    for (let x = 9; x <= 11; x++) coll[y * w + x] = 1;
  }
  // SE Nordic Sentinel NPC (20, 24) & Reliquary Candelabra (21, 24) + Stone Frost-Lanterns (12, 25) & (18, 25)
  coll[24 * w + 20] = 1;
  coll[24 * w + 21] = 1;
  coll[25 * w + 12] = 1;
  coll[25 * w + 18] = 1;

  // Pointed Gothic Archway Divider (y = 20): solid wing walls (1..4 & 26..29) + Arch Gate Piers (12, 20) & (18, 20)
  for (let x = 1; x <= 4; x++) coll[20 * w + x] = 1;
  for (let x = 26; x <= 29; x++) coll[20 * w + x] = 1;
  coll[20 * w + 12] = 1;
  coll[20 * w + 18] = 1;

  // Zone 2 — Organic Glacier Hot-Spring & Ice-Crystal Basins (x = 6..8 & x = 22..24, y = 11..19)
  // Single arched Cathedral Ice-Stone & Gold Bridge per side at y = 14..15 leading to Fenriloogamon TM & Gaspiritamon
  for (let y = 11; y <= 19; y++) {
    if (y === 14 || y === 15) continue;
    for (let x = 6; x <= 8; x++) coll[y * w + x] = 1;
    for (let x = 22; x <= 24; x++) coll[y * w + x] = 1;
  }

  // 4 Towering Jagged Ice Crystal Spire Formations in Sanctuary Wings (replaces round blue trees!)
  coll[11 * w + 2] = 1;
  coll[18 * w + 2] = 1;
  coll[11 * w + 28] = 1;
  coll[18 * w + 28] = 1;

  // Zone 3 — Monumental Colonnade Pillars + Center Aurora Compass Plinth + Wing Guardian Alcoves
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

  // Zone 4 — Elevated Sovereign Glacier Terrace, 2-Tile Vertical Riser (y = 7..8), NW Astronomy & NE Armory
  for (let y = 3; y <= 8; y++) {
    coll[y * w + 8] = 1;
    coll[y * w + 22] = 1;
  }
  for (let y = 7; y <= 8; y++) {
    for (let x = 9; x <= 12; x++) coll[y * w + x] = 1;
    for (let x = 18; x <= 21; x++) coll[y * w + x] = 1;
  }
  // Sovereign Crystal Spire Throne & Blue-Flame Braziers flanking GraceNovamon (15, 5)
  coll[5 * w + 15] = 1;
  coll[4 * w + 12] = 1;
  coll[4 * w + 18] = 1;
  coll[4 * w + 10] = 1;
  coll[4 * w + 20] = 1;

  // NW Polar Astronomy & Star-Chart Chamber (4..7, 3..8): Astronomy Cabinet (4..7,3), Star-Globe Table (5..6,5), Brass Telescope (4,7)
  for (let x = 4; x <= 7; x++) coll[3 * w + x] = 1;
  coll[5 * w + 5] = 1;
  coll[5 * w + 6] = 1;
  coll[7 * w + 4] = 1;

  // NE Nordic Frost-Knight Armory (23..26, 3..8): Armor & Shield-Hammer Rack (23..26,3), Runic Anvil Bench (24..25,5), Nordic Banner (26,7)
  for (let x = 23; x <= 26; x++) coll[3 * w + x] = 1;
  coll[5 * w + 24] = 1;
  coll[5 * w + 25] = 1;
  coll[7 * w + 26] = 1;

  return coll;
}

export const FROSTSPIRE_COLLISION = buildFrostspireCollision();

export const FROSTSPIRE_PROPS: DigiInteriorProp[] = [
  {
    id: 'gracenovamon',
    kind: 'npc',
    x: 15,
    y: 5,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'digi:frostspire:gracenovamon' },
    label: '🌌 GraceNovamon · Aurora Sovereign',
    style: 'frostspire-cathedral',
    labelLift: -0.15,
    scrollTarget: 'frostspire-deck',
    tabTarget: 'sanctuary',
    hint: 'GraceNovamon · Aurora Solstice Sovereign awaits atop the North Glacier Terrace! Defeat all 3 Cathedral Guardians to awaken the Frostspire Elemental Seal.',
  },
  {
    id: 'rose-window-altar',
    kind: 'prop',
    x: 14,
    y: 2,
    w: 3,
    h: 1,
    target: { type: 'event', name: 'digi:frostspire:altar' },
    label: '💠 Aurora Rose Window Altar',
    style: 'frostspire-cathedral',
    labelLift: -0.1,
    scrollTarget: 'frostspire-deck',
    tabTarget: 'sanctuary',
    hint: 'Circular Stained-Glass Rose Window & Polar Prism Dais linking Freezeland’s Frostspire Citadel directly to the frozen offshore Corner Islet.',
  },
  {
    id: 'fenriloogamon_tm',
    kind: 'npc',
    x: 3,
    y: 14,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'digi:frostspire:fenriloogamon_tm' },
    label: '🐺 Fenriloogamon TM · Frost Fang',
    style: 'frostspire-cathedral',
    labelLift: 1.8,
    scrollTarget: 'frostspire-deck',
    tabTarget: 'sanctuary',
    hint: 'Fenriloogamon Takemikazuchi, West Ice-Wolf Wing Guardian — tests challengers with razor glacial fangs in Wave 1 of the Frostspire Boss Trial.',
  },
  {
    id: 'gaspiritamon',
    kind: 'npc',
    x: 27,
    y: 14,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'digi:frostspire:gaspiritamon' },
    label: '🛡️ Gaspiritamon · Glacier Warden',
    style: 'frostspire-cathedral',
    labelLift: 1.8,
    scrollTarget: 'frostspire-deck',
    tabTarget: 'sanctuary',
    hint: 'Gaspiritamon, East Polar Bastion Warden — crushes unsteady guards beneath its runic glacier warhammer in Wave 2 of the Frostspire Trial.',
  },
  {
    id: 'aurora-compass-altar',
    kind: 'prop',
    x: 15,
    y: 14,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'digi:frostspire:compass' },
    label: '🧭 Aurora Star-Compass Altar',
    style: 'frostspire-cathedral',
    labelLift: -0.45,
    scrollTarget: 'frostspire-deck',
    tabTarget: 'relics',
    hint: 'Central octagonal obsidian plinth cradling the Aurora Star-Prism. Collect Frost Shards from Boss Trials & the Pipe Organ to forge Relic Charms!',
  },
  {
    id: 'glacier-spring',
    kind: 'prop',
    x: 6,
    y: 16,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'digi:frostspire:spring' },
    label: '♨️ Glacier Thermal Spring',
    style: 'frostspire-cathedral',
    labelLift: -0.1,
    scrollTarget: 'frostspire-deck',
    tabTarget: 'sanctuary',
    hint: 'Steaming mineral glacier hot-spring heated by deep cryo-vents — thaws fatigue, restores 100% Party HP, and refills Glacier Elixirs!',
  },
  {
    id: 'aurora-rune-wall',
    kind: 'prop',
    x: 5,
    y: 22,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'digi:frostspire:runes' },
    label: '🔮 Star-Chart & Seal Tome Lectern',
    style: 'frostspire-cathedral',
    labelLift: 0.4,
    scrollTarget: 'frostspire-deck',
    tabTarget: 'aurora',
    hint: 'Consult the daily Polar Star-Chart for a Boss Arena buff, or inscribe your Sentinel oath onto Frostspire’s Glowing Ice-Rune Wall.',
  },
  {
    id: 'frostspire-chronicle',
    kind: 'prop',
    x: 9,
    y: 24,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'digi:frostspire:chronicle' },
    label: '📜 4-Seal Polar Chronicle',
    style: 'frostspire-cathedral',
    labelLift: 0.4,
    scrollTarget: 'frostspire-deck',
    tabTarget: 'license',
    hint: 'Cathedral Sentinel ledger tracking your Rank, Provisioner discounts, Daily 3/3 Stamps, and all 4 Citadel Seals across File Island.',
  },
  {
    id: 'aurora-organ-rack',
    kind: 'prop',
    x: 23,
    y: 22,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'digi:frostspire:organ' },
    label: '❄️ 5-Crystal Pipe Organ',
    style: 'frostspire-cathedral',
    labelLift: 0.4,
    scrollTarget: 'frostspire-deck',
    tabTarget: 'organ',
    hint: 'Chime the Gothic Crystal Pipe Organ in sequence to unlock permanent +20% Aurora Resonance ATK inside the Boss Arena!',
  },
  {
    id: 'frostspire-exit',
    kind: 'exit',
    x: 15,
    y: 27,
    w: 1,
    h: 1,
    target: { type: 'place', id: 'digimon' },
    label: 'Exit',
    style: 'frostspire-cathedral',
    hideLabel: true,
  },
];

const FROSTSPIRE_GUARDIANS: readonly DigiGuardianPlacement[] = [
  {
    id: 'gracenovamon',
    tx: 15,
    ty: 5,
    facing: 'down',
    scaleFactor: 1.04,
    fallbackColor: '#38bdf8',
    auraColor: '#bae6fd',
    hoverBob: true,
    actionCycleOffset: 0,
  },
  {
    id: 'fenriloogamon_tm',
    tx: 3,
    ty: 14,
    facing: 'right',
    scaleFactor: 0.96,
    fallbackColor: '#0284c7',
    auraColor: '#7dd3fc',
    hoverBob: true,
    actionCycleOffset: 52,
  },
  {
    id: 'gaspiritamon',
    tx: 27,
    ty: 14,
    facing: 'left',
    scaleFactor: 0.98,
    fallbackColor: '#60a5fa',
    auraColor: '#e0f2fe',
    hoverBob: true,
    actionCycleOffset: 104,
  },
];

const PILLAR_POSITIONS: ReadonlyArray<[number, number, string]> = [
  [12, 20, '#0284c7'],
  [18, 20, '#0284c7'],
  [12, 17, '#1d4ed8'],
  [18, 17, '#1d4ed8'],
  [12, 12, '#0ea5e9'],
  [18, 12, '#0ea5e9'],
  [12, 8, '#6d28d9'],
  [18, 8, '#6d28d9'],
];

let cachedFrostspireBg: HTMLCanvasElement | null = null;
let highlightedStationId: string | null = null;
let highlightUntilTick = 0;

export function setHighlightedFrostspireStation(propId: string | null, durationTicks = 240): void {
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
 * SoftwareCanvas-safe crisp scanline spire polygon (flat base at by, sharp peak at tipY).
 */
function drawCrystalSpireShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  by: number,
  halfBaseW: number,
  height: number,
  leanX: number,
  leftCol: string,
  rightCol: string,
  outlineCol = '#090d1a',
  ridgeCol = '#f8fafc'
): void {
  const h = Math.max(4, Math.round(height));
  for (let dy = 0; dy <= h; dy++) {
    const t = dy / h; // 0 = base, 1 = tip
    const rowY = Math.round(by - dy);
    const xCenter = Math.round(cx + leanX * t);
    const hw = Math.max(0, Math.round(halfBaseW * (1 - t)));
    if (hw === 0) {
      px(ctx, xCenter - 1, rowY - 1, 2, 2, outlineCol);
      px(ctx, xCenter, rowY, 1, 1, ridgeCol);
      continue;
    }
    px(ctx, xCenter - hw - 1, rowY, hw * 2 + 2, 1, outlineCol);
    px(ctx, xCenter - hw, rowY, hw, 1, leftCol);
    px(ctx, xCenter, rowY, hw, 1, rightCol);
    if (dy > 2 && dy < h - 1) {
      px(ctx, xCenter - Math.max(1, Math.floor(hw * 0.35)), rowY, 1, 1, ridgeCol);
    }
  }
}

/**
 * Checkered Gothic-Nordic Slate Tiles for Narthex Bays & Upper Chambers (zero tatami horizontal stripes!).
 */
function drawCheckeredSlateBay(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  tw: number,
  th: number,
  trimCol = '#38bdf8',
  accentGold = '#d97706'
): void {
  const x = tx * TILE_SIZE;
  const y = ty * TILE_SIZE;
  const w = tw * TILE_SIZE;
  const h = th * TILE_SIZE;
  px(ctx, x, y, w, h, '#0f172a');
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
      px(ctx, cx, cy, cw, ch, light ? '#2c3f5c' : '#1b283d');
      if (light && cw > 3 && ch > 3) {
        px(ctx, cx + 1, cy + 1, cw - 2, 1, 'rgba(186, 230, 253, 0.14)');
      }
      px(ctx, cx, cy + ch - 1, cw, 1, '#111a29');
      px(ctx, cx + cw - 1, cy, 1, ch, '#111a29');
    }
  }
  for (const [gx, gy] of [
    [x + 5, y + 5],
    [x + w - 8, y + 5],
    [x + 5, y + h - 8],
    [x + w - 8, y + h - 8],
  ] as const) {
    px(ctx, gx, gy, 3, 3, '#fde047');
  }
}

/**
 * European/Nordic Heraldic Sapphire Tapestry Carpet for Wing Guardian Sanctums (diagonal diamond weave, zero tatami).
 */
function drawNordicWingCarpet(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  tw: number,
  th: number,
  fillCol = '#0c4a6e',
  trimCol = '#7dd3fc'
): void {
  const x = tx * TILE_SIZE;
  const y = ty * TILE_SIZE;
  const w = tw * TILE_SIZE;
  const h = th * TILE_SIZE;
  px(ctx, x, y, w, h, '#0f172a');
  px(ctx, x + 2, y + 2, w - 4, h - 4, '#d97706');
  px(ctx, x + 3, y + 3, w - 6, h - 6, trimCol);
  px(ctx, x + 5, y + 5, w - 10, h - 10, fillCol);
  // Subtle diagonal heraldic diamond lattice
  for (let py = y + 9; py < y + h - 9; py += 12) {
    for (let px0 = x + 9; px0 < x + w - 9; px0 += 12) {
      px(ctx, px0, py, 2, 2, 'rgba(253, 224, 71, 0.24)');
      px(ctx, px0 + 6, py + 6, 2, 2, 'rgba(186, 230, 253, 0.22)');
    }
  }
  for (const [gx, gy] of [
    [x + 6, y + 6],
    [x + w - 9, y + 6],
    [x + 6, y + h - 9],
    [x + w - 9, y + h - 9],
  ] as const) {
    px(ctx, gx, gy, 3, 3, '#fde047');
  }
}

function drawFrostSlateSteppingPath(ctx: CanvasRenderingContext2D, tx: number, ty: number, tw: number, th: number): void {
  const bx = tx * TILE_SIZE;
  const by = ty * TILE_SIZE;
  const bw = tw * TILE_SIZE;
  const bh = th * TILE_SIZE;
  px(ctx, bx, by, bw, bh, '#2e3c52');
  for (let y = by + 4; y < by + bh - 2; y += 6) {
    px(ctx, bx + 2, y, bw - 4, 1, '#36465f');
  }
  for (let sy = ty; sy < ty + th; sy++) {
    for (let sx = tx; sx < tx + tw; sx++) {
      if ((sx + sy) % 2 !== 0) continue;
      const fx = sx * TILE_SIZE + (sy % 2 === 0 ? 3 : 5);
      const fy = sy * TILE_SIZE + 4;
      const w = 9;
      const h = 8;
      if (fx + w < (tx + tw) * TILE_SIZE) {
        px(ctx, fx - 1, fy + 1, w + 2, h, '#1b2638');
        px(ctx, fx, fy, w, h, '#4c607a');
        px(ctx, fx + 1, fy + 1, w - 2, 2, '#647b96');
      }
    }
  }
}

function drawGothicIceStoneWallSegment(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  px(ctx, x, y, w, h, '#0f172a');
  px(ctx, x + 1, y + 2, w - 2, h - 4, '#334155');
  px(ctx, x + 1, y + 2, w - 2, Math.floor(h * 0.62), '#5b708b');
  px(ctx, x + 1, y + 2, w - 2, 2, '#bae6fd');
  px(ctx, x + 1, y + Math.floor(h * 0.64), w - 2, Math.floor(h * 0.31), '#1e293b');
  px(ctx, x + 1, y + Math.floor(h * 0.64), w - 2, 2, '#38bdf8');
  px(ctx, x + 1, y + Math.floor(h * 0.66), w - 2, 1, '#d97706');
  for (let gx = x + 8; gx < x + w - 4; gx += 12) {
    px(ctx, gx, y + 3, 1, Math.floor(h * 0.6), '#3e5068');
  }
  px(ctx, x + 1, y + Math.floor(h * 0.34), w - 2, 1, '#3e5068');
}

function drawCornerCutawayFrame(ctx: CanvasRenderingContext2D): void {
  const width = FROSTSPIRE_COLS * TILE_SIZE;
  const height = FROSTSPIRE_ROWS * TILE_SIZE;

  const corners: ReadonlyArray<[number, number, number, number]> = [
    [0, 0, 4 * TILE_SIZE, 9 * TILE_SIZE],
    [27 * TILE_SIZE, 0, 4 * TILE_SIZE, 9 * TILE_SIZE],
    [0, 21 * TILE_SIZE, 4 * TILE_SIZE, 7 * TILE_SIZE],
    [27 * TILE_SIZE, 21 * TILE_SIZE, 4 * TILE_SIZE, 7 * TILE_SIZE],
  ];
  for (const [cx, cy, cw, ch] of corners) {
    px(ctx, cx, cy, cw, ch, FROSTSPIRE_FRAME_BG);
    // Faint Polar Aurora Mist & Crisp Starlight inside Navy Cutaway Corners
    px(ctx, cx + 6, cy + 16, cw - 14, 4, 'rgba(45, 212, 191, 0.08)');
    px(ctx, cx + 10, cy + 38, cw - 18, 4, 'rgba(167, 139, 250, 0.08)');
    px(ctx, cx + 4, cy + ch - 28, cw - 12, 3, 'rgba(56, 189, 248, 0.08)');
    for (let i = 0; i < 9; i++) {
      const sx = cx + ((i * 19 + 7) % Math.max(8, cw - 10));
      const sy = cy + ((i * 23 + 9) % Math.max(8, ch - 10));
      const sz = i % 4 === 0 ? 2 : 1;
      const col = i % 3 === 0 ? '#a78bfa' : i % 2 === 0 ? '#7dd3fc' : '#e0f2fe';
      px(ctx, sx, sy, sz, sz, col);
    }
  }

  drawGothicIceStoneWallSegment(ctx, 3 * TILE_SIZE, 0, TILE_SIZE, 9 * TILE_SIZE);
  px(ctx, 0, 8 * TILE_SIZE + 4, 4 * TILE_SIZE, 12, '#0f172a');
  px(ctx, 0, 8 * TILE_SIZE + 6, 4 * TILE_SIZE, 7, '#0284c7');
  px(ctx, 3 * TILE_SIZE - 2, 3 * TILE_SIZE, 4, 6 * TILE_SIZE, '#38bdf8');

  drawGothicIceStoneWallSegment(ctx, 27 * TILE_SIZE, 0, TILE_SIZE, 9 * TILE_SIZE);
  px(ctx, 27 * TILE_SIZE, 8 * TILE_SIZE + 4, 4 * TILE_SIZE, 12, '#0f172a');
  px(ctx, 27 * TILE_SIZE, 8 * TILE_SIZE + 6, 4 * TILE_SIZE, 7, '#0284c7');
  px(ctx, 27 * TILE_SIZE, 3 * TILE_SIZE, 4, 6 * TILE_SIZE, '#38bdf8');

  drawGothicIceStoneWallSegment(ctx, 3 * TILE_SIZE, 21 * TILE_SIZE, TILE_SIZE, 7 * TILE_SIZE);
  px(ctx, 3 * TILE_SIZE + 12, 21 * TILE_SIZE, 4, 6 * TILE_SIZE, '#38bdf8');
  drawGothicIceStoneWallSegment(ctx, 27 * TILE_SIZE, 21 * TILE_SIZE, TILE_SIZE, 7 * TILE_SIZE);
  px(ctx, 27 * TILE_SIZE, 21 * TILE_SIZE, 4, 6 * TILE_SIZE, '#38bdf8');

  drawGothicIceStoneWallSegment(ctx, 0, 9 * TILE_SIZE, TILE_SIZE, 12 * TILE_SIZE);
  drawGothicIceStoneWallSegment(ctx, width - TILE_SIZE, 9 * TILE_SIZE, TILE_SIZE, 12 * TILE_SIZE);
  px(ctx, TILE_SIZE - 3, 9 * TILE_SIZE, 3, 12 * TILE_SIZE, '#38bdf8');
  px(ctx, width - TILE_SIZE, 9 * TILE_SIZE, 3, 12 * TILE_SIZE, '#38bdf8');

  drawGothicIceStoneWallSegment(ctx, 4 * TILE_SIZE, height - TILE_SIZE, 23 * TILE_SIZE, TILE_SIZE);
  px(ctx, 4 * TILE_SIZE, height - TILE_SIZE, 23 * TILE_SIZE, 2, '#38bdf8');
}

/**
 * Triple Pointed-Arch Gothic Stained-Glass Lancet Windows (arched ogival tops + gold tracery!).
 */
function drawGothicLancetWindow(ctx: CanvasRenderingContext2D, tx: number, tw: number): void {
  const x = tx * TILE_SIZE + 2;
  const y = 7;
  const w = tw * TILE_SIZE - 4;
  const h = 30;
  // Stone lancet surround base
  px(ctx, x - 2, y + 6, w + 4, h - 3, '#0f172a');
  px(ctx, x - 1, y + 6, w + 2, h - 5, '#334155');
  const numLancets = 3;
  const lw = Math.floor((w - 8) / numLancets);
  const gap = 3;
  const startX = x + Math.floor((w - (numLancets * lw + (numLancets - 1) * gap)) / 2);

  for (let i = 0; i < numLancets; i++) {
    const lx = startX + i * (lw + gap);
    const lcx = lx + Math.floor(lw / 2);
    // Pointed arch peak carved into stone
    for (let dy = 0; dy <= 7; dy++) {
      const span = Math.max(1, Math.round(((lw + 2) / 2) * (dy / 7)));
      px(ctx, lcx - span - 1, y + dy, span * 2 + 2, 1, '#0f172a');
      px(ctx, lcx - span, y + dy + 1, span * 2, 1, dy <= 2 ? '#a78bfa' : '#38bdf8');
    }
    // Lancet window glass body
    px(ctx, lx - 1, y + 7, lw + 2, h - 9, '#0f172a');
    px(ctx, lx, y + 8, lw, 6, '#6d28d9');
    px(ctx, lx, y + 14, lw, 6, '#2dd4bf');
    px(ctx, lx, y + 20, lw, 8, '#38bdf8');
    // Gold lead tracery crossbar & quatrefoil dot
    px(ctx, lx, y + 13, lw, 1, '#fbbf24');
    px(ctx, lx, y + 21, lw, 1, '#fbbf24');
    px(ctx, lcx - 1, y + 9, 2, 2, '#fde047');
  }
  px(ctx, x - 1, y + h - 2, w + 2, 3, '#bae6fd');
  px(ctx, x, y + h - 2, w, 1, '#d97706');
}

/**
 * Circular Gothic Stained-Glass Rose Window echoing Frostspire's exterior facade!
 */
function drawStaticRoseWindowFrame(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  // Arched Gothic masonry niche behind circular Rose Window (no square Yata mirror!)
  drawPixelOval(ctx, cx, cy, 20, 20, '#0f172a');
  drawPixelOval(ctx, cx, cy, 18, 18, '#475569');
  drawPixelOval(ctx, cx, cy, 16, 16, '#94a3b8');
  drawPixelOval(ctx, cx, cy, 15, 15, '#d97706');
  drawPixelOval(ctx, cx, cy, 14, 14, '#fde047');
  drawPixelOval(ctx, cx, cy, 13, 13, '#090d1a');

  // 8 Aurora Rainbow Stained-Glass Petals inside the Rose Window
  const petals: ReadonlyArray<[number, number, string]> = [
    [0, -8, '#38bdf8'],
    [6, -6, '#2dd4bf'],
    [8, 0, '#a78bfa'],
    [6, 6, '#f472b6'],
    [0, 8, '#60a5fa'],
    [-6, 6, '#2dd4bf'],
    [-8, 0, '#38bdf8'],
    [-6, -6, '#a78bfa'],
  ];
  for (const [ox, oy, col] of petals) {
    drawPixelOval(ctx, cx + ox, cy + oy, 3, 3, col);
    px(ctx, cx + Math.round(ox * 0.6), cy + Math.round(oy * 0.6), 2, 2, '#fef08a');
  }

  // Golden radial tracery spokes (cross + diagonal mullions)
  px(ctx, cx - 12, cy, 25, 1, '#d97706');
  px(ctx, cx, cy - 12, 1, 25, '#d97706');
  for (let d = -8; d <= 8; d++) {
    px(ctx, cx + d, cy + d, 1, 1, '#b45309');
    px(ctx, cx + d, cy - d, 1, 1, '#b45309');
  }
  // Golden stone sill & pointed crest at base/top
  px(ctx, cx - 12, cy + 16, 24, 3, '#1e293b');
  px(ctx, cx - 10, cy + 16, 20, 2, '#d97706');
}

function drawGothicAlcoveBanner(ctx: CanvasRenderingContext2D, tx: number, tyStart: number, isEast: boolean): void {
  const x = tx * TILE_SIZE + (isEast ? 1 : 2);
  const y = tyStart * TILE_SIZE + 1;
  const h = 5 * TILE_SIZE - 2;
  // Gothic pointed stone wall niche framing hanging wool banner
  px(ctx, x, y + 3, 13, h - 3, '#0f172a');
  px(ctx, x + 2, y, 9, 4, '#334155');
  px(ctx, x + 4, y - 2, 5, 3, '#d97706');
  // Banner drape
  px(ctx, x + 1, y + 4, 11, h - 8, isEast ? '#1e3a8a' : '#0369a1');
  px(ctx, x + 2, y + 5, 9, h - 10, isEast ? '#1d4ed8' : '#0284c7');
  px(ctx, x + 1, y + 4, 11, 2, '#fde047');
  for (let sy = y + 10; sy < y + h - 12; sy += 16) {
    if (!isEast) {
      // Ice-Wolf claw & star crest
      px(ctx, x + 4, sy, 5, 5, '#e0f2fe');
      px(ctx, x + 5, sy + 1, 3, 3, '#38bdf8');
      px(ctx, x + 3, sy + 7, 7, 2, '#bae6fd');
    } else {
      // Nordic Warhammer & Sun-Shield crest
      px(ctx, x + 4, sy, 5, 5, '#fde047');
      px(ctx, x + 5, sy + 1, 3, 3, '#60a5fa');
      px(ctx, x + 3, sy + 7, 7, 2, '#e2e8f0');
    }
  }
  // Forked pennant swallowtail fringe
  px(ctx, x + 2, y + h - 6, 3, 3, '#fde047');
  px(ctx, x + 8, y + h - 6, 3, 3, '#fde047');
}

/**
 * Fantasy Cathedral Carved Ice-Stone & Gold Arch Bridge (zero metallic sci-fi bars!).
 */
function drawGlacierBasinWithStoneBridge(ctx: CanvasRenderingContext2D, startCol: number, isEastSide: boolean): void {
  const x = startCol * TILE_SIZE;
  const y = 11 * TILE_SIZE;
  const w = 3 * TILE_SIZE; // 48px
  const h = 9 * TILE_SIZE; // 144px

  const segs: ReadonlyArray<[number, number, number, number]> = [
    [x + 4, y + 3, w - 8, h - 6],
    [x + 1, y + 12, w - 2, h - 24],
    [x + 6, y + 6, w - 12, h - 12],
  ];
  for (const [sx, sy, sw, sh] of segs) px(ctx, sx, sy, sw, sh, '#082f49');
  px(ctx, x + 5, y + 6, w - 10, h - 12, isEastSide ? '#0369a1' : '#0e7490');
  px(ctx, x + 8, y + 10, w - 16, h - 20, isEastSide ? '#0284c7' : '#06b6d4');
  px(ctx, x + 12, y + 14, w - 24, h - 28, isEastSide ? '#38bdf8' : '#22d3ee');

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
  for (const [bx, by, bw, bh, snowCap] of boulders) {
    px(ctx, bx, by, bw, bh, '#1e293b');
    px(ctx, bx + 1, by + 1, bw - 2, bh - 2, '#475569');
    px(ctx, bx + 2, by + 1, bw - 4, 3, '#94a3b8');
    if (snowCap) px(ctx, bx + 2, by + 1, Math.max(3, bw - 5), 2, '#e0f2fe');
  }

  for (const [cx, cy, tall] of [
    [x + 13, y + 22, true],
    [x + w - 18, y + 36, false],
    [x + 12, y + 104, true],
    [x + w - 19, y + 118, false],
  ] as const) {
    drawPixelOval(ctx, cx + 3, cy + 3, 5, 3, '#0c4a6e');
    px(ctx, cx + 1, cy + 1, 5, 4, '#7dd3fc');
    px(ctx, cx + 2, cy, 3, tall ? 4 : 2, '#e0f2fe');
    if (tall) px(ctx, cx + 3, cy - 1, 1, 2, '#ffffff');
  }

  // Carved Ashlar Ice-Stone & Golden Filigree Arched Cathedral Bridge at y = 14..15
  const py = 14 * TILE_SIZE;
  const ph = 2 * TILE_SIZE;
  px(ctx, x - 3, py + 3, w + 6, ph - 2, 'rgba(0, 0, 0, 0.36)');
  px(ctx, x - 2, py, w + 4, ph, '#0f172a');
  px(ctx, x - 1, py + 2, w + 2, ph - 4, '#475569');
  // Staggered carved stone masonry pavers (replacing vertical metallic slats!)
  for (let row = 0; row < 3; row++) {
    const sy = py + 5 + row * 7;
    const stag = (row % 2) * 5;
    for (let bx = x + 3 - stag; bx < x + w - 3; bx += 10) {
      const clampedX = Math.max(x + 2, bx);
      const clampedW = Math.min(x + w - 2, bx + 10) - clampedX;
      if (clampedW <= 1) continue;
      px(ctx, clampedX, sy, clampedW - 1, 6, row === 1 ? '#cbd5e1' : '#94a3b8');
      px(ctx, clampedX, sy, clampedW - 1, 1, '#e2e8f0');
      px(ctx, clampedX, sy + 5, clampedW - 1, 1, '#475569');
    }
  }
  // Carved Stone Arch Balustrades inlaid with warm Golden Trim + Crystal Orb Newel Posts
  px(ctx, x - 3, py - 1, w + 6, 4, '#1e293b');
  px(ctx, x - 2, py, w + 4, 2, '#bae6fd');
  px(ctx, x - 2, py + 2, w + 4, 1, '#d97706');
  px(ctx, x - 3, py + ph - 3, w + 6, 4, '#1e293b');
  px(ctx, x - 2, py + ph - 2, w + 4, 2, '#bae6fd');
  px(ctx, x - 2, py + ph - 3, w + 4, 1, '#d97706');
  for (const postX of [x - 2, x + Math.floor(w / 2) - 2, x + w - 2] as const) {
    for (const postY of [py - 3, py + ph - 3] as const) {
      px(ctx, postX, postY, 4, 5, '#b45309');
      px(ctx, postX + 1, postY, 2, 2, '#fde047');
      px(ctx, postX + 1, postY + 2, 2, 2, '#38bdf8');
    }
  }
}

function drawIceCrystalBase(ctx: CanvasRenderingContext2D, tx: number, ty: number): void {
  const cx = tx * TILE_SIZE + 8;
  const by = ty * TILE_SIZE + 12;
  drawPixelOval(ctx, cx, by, 8, 4, '#0f172a');
  drawPixelOval(ctx, cx, by - 1, 6, 3, '#334155');
  px(ctx, cx - 4, by - 2, 8, 2, '#bae6fd');
}

function buildFrostspireBackgroundCanvas(): HTMLCanvasElement {
  const width = FROSTSPIRE_COLS * TILE_SIZE; // 496
  const height = FROSTSPIRE_ROWS * TILE_SIZE; // 448
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 1. Slightly Darker Cool Slate-Blue Ashlar Flagstones across Nave (y = 3..26) so White Marble Terrace shines!
  const slateTones = ['#869bb5', '#7c92ad', '#7389a4', '#90a4bd'];
  for (let py = 3 * TILE_SIZE; py < (FROSTSPIRE_ROWS - 1) * TILE_SIZE; py += 8) {
    const rowIdx = Math.floor(py / 8);
    const stagger = (rowIdx % 2) * 8;
    for (let rawX = TILE_SIZE - stagger; rawX < width - TILE_SIZE; rawX += 16) {
      const boardX = Math.max(TILE_SIZE, rawX);
      const boardW = Math.min(width - TILE_SIZE, rawX + 16) - boardX;
      if (boardW <= 0) continue;
      const tone = slateTones[((boardX >> 3) * 3 + rowIdx * 5) % slateTones.length];
      px(ctx, boardX, py, boardW, 8, tone);
      px(ctx, boardX + 1, py + 1, Math.max(1, boardW - 2), 1, 'rgba(226, 240, 255, 0.20)');
      px(ctx, boardX, py + 7, boardW, 1, '#536782');
      px(ctx, boardX + boardW - 1, py, 1, 7, '#647a96');
    }
  }

  // 2. Checkered Gothic Slate Bays (NO tatami stripes!) & Nordic Wing Carpets
  drawCheckeredSlateBay(ctx, 4, 21, 8, 5, '#38bdf8', '#d97706');
  drawCheckeredSlateBay(ctx, 19, 21, 8, 5, '#38bdf8', '#d97706');
  drawNordicWingCarpet(ctx, 1, 11, 4, 8, '#0c4a6e', '#7dd3fc');
  drawNordicWingCarpet(ctx, 26, 11, 4, 8, '#1e3a8a', '#93c5fd');
  drawCheckeredSlateBay(ctx, 4, 3, 4, 6, '#2dd4bf', '#d97706');
  drawCheckeredSlateBay(ctx, 23, 3, 4, 6, '#60a5fa', '#d97706');

  // Muted Slate Stepping Paths flanking Twin Glacier Basins
  drawFrostSlateSteppingPath(ctx, 5, 11, 1, 9);
  drawFrostSlateSteppingPath(ctx, 9, 11, 2, 9);
  drawFrostSlateSteppingPath(ctx, 20, 11, 2, 9);
  drawFrostSlateSteppingPath(ctx, 25, 11, 1, 9);

  // Split Royal Sapphire & Gold Ceremonial Runner — BROKEN cleanly around Center Compass Rotunda (12..16)!
  const drawCarpetSpan = (yStartTile: number, yEndExclusive: number, capTop: boolean, capBottom: boolean) => {
    const cy = yStartTile * TILE_SIZE;
    const ch = (yEndExclusive - yStartTile) * TILE_SIZE;
    const cx = 14 * TILE_SIZE + 2;
    const cw = 3 * TILE_SIZE - 4;
    px(ctx, cx - 1, cy, cw + 2, ch, '#0f172a');
    px(ctx, cx, cy, cw, ch, '#d97706');
    px(ctx, cx + 1, cy, 1, ch, '#fde047');
    px(ctx, cx + cw - 2, cy, 1, ch, '#fde047');
    px(ctx, cx + 3, cy, cw - 6, ch, '#1e3a8a');
    px(ctx, cx + 6, cy, cw - 12, ch, '#2563eb');
    if (capTop) {
      px(ctx, cx, cy, cw, 3, '#fde047');
      px(ctx, cx + 2, cy + 3, cw - 4, 2, '#1e293b');
    }
    if (capBottom) {
      px(ctx, cx, cy + ch - 3, cw, 3, '#fde047');
      px(ctx, cx + 2, cy + ch - 5, cw - 4, 2, '#1e293b');
    }
    for (let dy = cy + 12; dy < cy + ch - 8; dy += 16) {
      px(ctx, 15 * TILE_SIZE + 6, dy, 4, 4, 'rgba(253, 224, 71, 0.50)');
    }
  };
  drawCarpetSpan(5, 12, true, true);
  drawCarpetSpan(17, 27, true, false);

  // Open Center Aurora Star-Compass Rotunda (13..17, 12..16)
  const rotCx = Math.round(15.5 * TILE_SIZE);
  const rotCy = Math.round(14.5 * TILE_SIZE);
  drawPixelOval(ctx, rotCx, rotCy, 42, 42, '#0f172a');
  drawPixelOval(ctx, rotCx, rotCy, 40, 40, '#0284c7');
  drawPixelOval(ctx, rotCx, rotCy, 36, 36, '#f8fafc');
  drawPixelOval(ctx, rotCx, rotCy, 29, 29, '#e0f2fe');
  drawPixelOval(ctx, rotCx, rotCy, 22, 22, '#bae6fd');
  for (const [rx, ry] of [
    [rotCx - 2, rotCy - 34],
    [rotCx - 2, rotCy + 30],
    [rotCx - 34, rotCy - 2],
    [rotCx + 30, rotCy - 2],
    [rotCx - 24, rotCy - 24],
    [rotCx + 21, rotCy - 24],
    [rotCx - 24, rotCy + 21],
    [rotCx + 21, rotCy + 21],
  ] as const) {
    px(ctx, rx, ry, 4, 4, '#0369a1');
  }
  drawPixelOval(ctx, rotCx, rotCy, 17, 17, '#090d1a');
  drawPixelOval(ctx, rotCx, rotCy, 15, 15, '#1e293b');
  drawPixelOval(ctx, rotCx, rotCy, 13, 13, '#334155');
  drawPixelOval(ctx, rotCx, rotCy, 11, 11, '#1e1b4b');
  drawPixelOval(ctx, rotCx, rotCy, 9, 9, '#312e81');
  drawPixelOval(ctx, rotCx, rotCy, 5, 5, '#0f172a');
  px(ctx, rotCx - 3, rotCy - 3, 6, 6, '#0284c7');
  for (const [tx0, ty0] of [
    [rotCx - 9, rotCy - 9],
    [rotCx + 7, rotCy - 9],
    [rotCx - 9, rotCy + 7],
    [rotCx + 7, rotCy + 7],
  ] as const) {
    px(ctx, tx0, ty0, 2, 2, '#fde047');
  }

  // 3. Zone 4 — Elevated Radiant White Frost-Marble Sovereign Terrace (9..21, 3..6), 2-Tile Vertical Riser & Stairs
  px(ctx, 9 * TILE_SIZE, 3 * TILE_SIZE, 13 * TILE_SIZE, 4 * TILE_SIZE, '#ffffff');
  px(ctx, 9 * TILE_SIZE + 4, 3 * TILE_SIZE + 4, 13 * TILE_SIZE - 8, 4 * TILE_SIZE - 8, '#eef6ff');
  for (let gx = 9 * TILE_SIZE; gx < 22 * TILE_SIZE; gx += TILE_SIZE) {
    px(ctx, gx, 3 * TILE_SIZE, 1, 4 * TILE_SIZE, '#cbd5e1');
  }
  // High-Contrast Midnight-Indigo Polar Velvet Dais Rug & Golden Star-Compass Astral Circle behind GraceNovamon (13..17, 3..6)
  {
    const rugX = 13 * TILE_SIZE + 2;
    const rugY = 3 * TILE_SIZE + 2;
    const rugW = 5 * TILE_SIZE - 4;
    const rugH = 4 * TILE_SIZE - 3;
    px(ctx, rugX - 1, rugY - 1, rugW + 2, rugH + 2, '#090d1a');
    px(ctx, rugX, rugY, rugW, rugH, '#d97706');
    px(ctx, rugX + 1, rugY + 1, rugW - 2, rugH - 2, '#fde047');
    px(ctx, rugX + 3, rugY + 3, rugW - 6, rugH - 6, '#172554');
    px(ctx, rugX + 6, rugY + 6, rugW - 12, rugH - 12, '#1e3a8a');
    const astralCx = Math.round(15.5 * TILE_SIZE);
    const astralCy = Math.round(5.15 * TILE_SIZE);
    drawPixelOval(ctx, astralCx, astralCy, 23, 18, '#0f172a');
    drawPixelOval(ctx, astralCx, astralCy, 21, 16, '#d97706');
    drawPixelOval(ctx, astralCx, astralCy, 19, 14, '#0c4a6e');
    drawPixelOval(ctx, astralCx, astralCy, 14, 10, '#172554');
    for (const [ox, oy] of [
      [0, -15],
      [0, 15],
      [-20, 0],
      [20, 0],
      [-13, -10],
      [13, -10],
      [-13, 10],
      [13, 10],
    ] as const) {
      px(ctx, astralCx + ox - 1, astralCy + oy - 1, 2, 2, '#fde047');
    }
  }
  for (const rwx of [8, 22] as const) {
    px(ctx, rwx * TILE_SIZE + 2, 3 * TILE_SIZE, 12, 6 * TILE_SIZE, '#1e293b');
    px(ctx, rwx * TILE_SIZE + 4, 3 * TILE_SIZE, 8, 6 * TILE_SIZE - 2, '#64748b');
    px(ctx, rwx * TILE_SIZE + 3, 3 * TILE_SIZE, 10, 3, '#38bdf8');
  }
  for (const bx of [9, 18] as const) {
    px(ctx, bx * TILE_SIZE, 7 * TILE_SIZE, 4 * TILE_SIZE, 14, '#0f172a');
    px(ctx, bx * TILE_SIZE, 7 * TILE_SIZE + 2, 4 * TILE_SIZE, 8, '#1e3a8a');
    px(ctx, bx * TILE_SIZE, 7 * TILE_SIZE + 1, 4 * TILE_SIZE, 2, '#fde047');
    for (let pxR = 4; pxR < 4 * TILE_SIZE; pxR += 8) {
      px(ctx, bx * TILE_SIZE + pxR, 7 * TILE_SIZE + 10, 4, 4, '#475569');
    }
    px(ctx, bx * TILE_SIZE, 8 * TILE_SIZE, 4 * TILE_SIZE, TILE_SIZE, '#1e293b');
    px(ctx, bx * TILE_SIZE, 8 * TILE_SIZE + 2, 4 * TILE_SIZE, 6, '#334155');
    px(ctx, bx * TILE_SIZE, 8 * TILE_SIZE + 9, 4 * TILE_SIZE, 7, '#0f172a');
    for (let ax = 6; ax < 4 * TILE_SIZE - 6; ax += 12) {
      px(ctx, bx * TILE_SIZE + ax, 8 * TILE_SIZE + 4, 6, 9, '#090d1a');
      px(ctx, bx * TILE_SIZE + ax + 1, 8 * TILE_SIZE + 5, 4, 6, '#0284c7');
    }
    px(ctx, bx * TILE_SIZE, 9 * TILE_SIZE, 4 * TILE_SIZE, 7, 'rgba(8, 20, 38, 0.42)');
  }
  const stairX = 13 * TILE_SIZE;
  const stairW = 5 * TILE_SIZE;
  for (let step = 0; step < 6; step++) {
    const sy = 7 * TILE_SIZE + step * 8;
    px(ctx, stairX, sy, stairW, 7, step % 2 === 0 ? '#ffffff' : '#e0f2fe');
    px(ctx, stairX, sy + 7, stairW, 1, '#64748b');
  }
  for (let step = 0; step < 6; step++) {
    const sy = 7 * TILE_SIZE + step * 8;
    px(ctx, 14 * TILE_SIZE + 2, sy, 3 * TILE_SIZE - 4, 7, '#1e3a8a');
    px(ctx, 14 * TILE_SIZE + 5, sy, 3 * TILE_SIZE - 10, 7, '#2563eb');
    px(ctx, 14 * TILE_SIZE + 2, sy + 7, 3 * TILE_SIZE - 4, 1, '#0f172a');
  }
  for (const rx of [stairX - 3, stairX + stairW] as const) {
    px(ctx, rx, 7 * TILE_SIZE, 3, 3 * TILE_SIZE, '#334155');
    px(ctx, rx, 7 * TILE_SIZE - 2, 3, 3, '#fde047');
    px(ctx, rx, 10 * TILE_SIZE - 2, 3, 3, '#fde047');
  }

  // 4. North Gothic Cathedral Wall (y = 0..2, x = 4..26) + Circular Stained-Glass Rose Window + Pointed Throne
  px(ctx, 4 * TILE_SIZE, 0, 23 * TILE_SIZE, 3 * TILE_SIZE, '#475569');
  px(ctx, 4 * TILE_SIZE, 0, 23 * TILE_SIZE, 6, '#0f172a');
  px(ctx, 4 * TILE_SIZE + 2, 2, 23 * TILE_SIZE - 4, 3, '#0284c7');
  px(ctx, 4 * TILE_SIZE, 3 * TILE_SIZE - 8, 23 * TILE_SIZE, 8, '#1e293b');
  px(ctx, 4 * TILE_SIZE, 3 * TILE_SIZE - 8, 23 * TILE_SIZE, 2, '#0284c7');
  px(ctx, 4 * TILE_SIZE, 3 * TILE_SIZE - 8, 23 * TILE_SIZE, 1, '#fde047');
  drawGothicLancetWindow(ctx, 5, 4);
  drawGothicLancetWindow(ctx, 22, 4);

  for (const colX of [4, 9, 12, 18, 21, 26] as const) {
    const px0 = colX * TILE_SIZE + 4;
    px(ctx, px0, 6, 8, 3 * TILE_SIZE - 7, '#1e293b');
    px(ctx, px0 + 1, 6, 6, 3 * TILE_SIZE - 8, '#64748b');
    px(ctx, px0 + 2, 6, 2, 3 * TILE_SIZE - 9, '#cbd5e1');
    px(ctx, px0, 9, 8, 2, '#fbbf24');
  }

  // Circular Aurora Stained-Glass Rose Window centered at (15.5 * TILE_SIZE, 29)
  drawStaticRoseWindowFrame(ctx, Math.round(15.5 * TILE_SIZE), 29);

  const signW = 98;
  const signX = Math.round(15.5 * TILE_SIZE - signW / 2);
  px(ctx, signX - 1, 1, signW + 2, 12, '#09090b');
  px(ctx, signX, 2, signW, 10, '#d97706');
  px(ctx, signX + 2, 3, signW - 4, 8, '#0f172a');
  for (const bx of [signX + 4, signX + signW - 7] as const) px(ctx, bx, 5, 3, 3, '#38bdf8');
  drawPixelText(ctx, 'FROSTSPIRE', Math.floor(15.5 * TILE_SIZE), 4, '#e0f2fe', 1, 'center');

  // Sovereign Soaring Navy-and-Gold Pointed Gothic Cathedral Throne (13..17, 4..5) tying seamlessly into Rose Window above
  px(ctx, 14 * TILE_SIZE - 4, 4 * TILE_SIZE + 5, 3 * TILE_SIZE + 8, 2 * TILE_SIZE - 4, 'rgba(0,0,0,0.34)');
  // Chamfered Stepped Gothic Dais (continuing sapphire runner cleanly beneath the throne)
  px(ctx, 14 * TILE_SIZE - 4, 5 * TILE_SIZE - 6, 3 * TILE_SIZE + 8, 20, '#0f172a');
  px(ctx, 14 * TILE_SIZE - 2, 5 * TILE_SIZE - 4, 3 * TILE_SIZE + 4, 16, '#1e3a8a');
  px(ctx, 14 * TILE_SIZE, 5 * TILE_SIZE - 2, 3 * TILE_SIZE, 13, '#2563eb');
  px(ctx, 14 * TILE_SIZE - 2, 5 * TILE_SIZE + 11, 3 * TILE_SIZE + 4, 2, '#d97706');

  const throneCx = Math.round(15.5 * TILE_SIZE);
  // Twin Outer Gilded-Navy Gothic Buttress Pinnacles flanking Throne (rising to y = 52px)
  drawCrystalSpireShape(ctx, throneCx - 17, 5 * TILE_SIZE + 6, 6, 24, 0, '#1e3a8a', '#0f172a', '#090d1a', '#fde047');
  drawCrystalSpireShape(ctx, throneCx + 17, 5 * TILE_SIZE + 6, 6, 24, 0, '#1e3a8a', '#0f172a', '#090d1a', '#fde047');
  // Twin Inner Frosted Sapphire-Gold Arch Turrets (rising to y = 50px)
  drawCrystalSpireShape(ctx, throneCx - 10, 5 * TILE_SIZE + 4, 5, 22, 0, '#2563eb', '#172554', '#090d1a', '#fde047');
  drawCrystalSpireShape(ctx, throneCx + 10, 5 * TILE_SIZE + 4, 5, 22, 0, '#2563eb', '#172554', '#090d1a', '#fde047');
  // Tall Soaring Central Midnight-Navy & Gold Pointed Gothic Throne Backrest (rising right up to y = 49px below Rose Window!)
  drawCrystalSpireShape(ctx, throneCx, 5 * TILE_SIZE + 10, 12, 37, 0, '#1e3a8a', '#0f172a', '#090d1a', '#fde047');
  // Inner Recessed Velvet Navy Panel with Gold Gothic Tracery Arch & Star Crest
  drawCrystalSpireShape(ctx, throneCx, 5 * TILE_SIZE + 9, 8, 28, 0, '#172554', '#0f172a', '#d97706', '#fde047');
  px(ctx, throneCx - 6, 4 * TILE_SIZE + 13, 12, 10, '#0f172a');
  px(ctx, throneCx - 5, 4 * TILE_SIZE + 14, 10, 8, '#1e3a8a');
  px(ctx, throneCx - 3, 4 * TILE_SIZE + 15, 6, 5, '#b45309');
  px(ctx, throneCx - 2, 4 * TILE_SIZE + 16, 4, 3, '#fde047');
  px(ctx, throneCx - 1, 4 * TILE_SIZE + 8, 2, 5, '#fde047');
  // Gilded Gothic Armrests & Velvet Seat Cushion
  px(ctx, 15 * TILE_SIZE, 5 * TILE_SIZE + 6, TILE_SIZE, 6, '#1e3a8a');
  px(ctx, 15 * TILE_SIZE + 2, 5 * TILE_SIZE + 7, TILE_SIZE - 4, 4, '#38bdf8');
  px(ctx, 15 * TILE_SIZE - 3, 5 * TILE_SIZE + 3, 4, 9, '#b45309');
  px(ctx, 16 * TILE_SIZE - 1, 5 * TILE_SIZE + 3, 4, 9, '#b45309');
  px(ctx, 15 * TILE_SIZE - 2, 5 * TILE_SIZE + 1, 2, 3, '#fde047');
  px(ctx, 16 * TILE_SIZE, 5 * TILE_SIZE + 1, 2, 3, '#fde047');
  // Flanking Blue-Fire Crystal Pedestals (12, 4) & (18, 4)
  for (const bx of [12, 18] as const) {
    const gx = bx * TILE_SIZE + 2;
    const gy = 4 * TILE_SIZE;
    px(ctx, gx, gy + 2, 12, 12, '#0f172a');
    px(ctx, gx + 1, gy + 3, 10, 10, '#7dd3fc');
    px(ctx, gx + 2, gy + 4, 8, 8, '#0284c7');
    px(ctx, gx - 1, gy, 14, 3, '#b45309');
  }

  // NW Polar Astronomy & Star-Chart Chamber (x=4..7, y=3..8) — Zero Japanese scrolls/bonsai!
  for (let x = 4; x <= 7; x++) {
    const sx = x * TILE_SIZE + 1;
    const sy = 3 * TILE_SIZE + 1;
    // Gothic arched astronomy cabinet & star-atlas chest
    px(ctx, sx, sy, 14, 14, '#0f172a');
    px(ctx, sx + 1, sy + 2, 12, 10, '#271a12');
    px(ctx, sx + 2, sy + 1, 10, 2, '#d97706');
    px(ctx, sx + 2, sy + 3, 3, 4, '#1d4ed8');
    px(ctx, sx + 6, sy + 3, 3, 4, '#0284c7');
    px(ctx, sx + 10, sy + 3, 2, 4, '#6d28d9');
    // Rolled celestial chart tubes & astrolabe discs
    px(ctx, sx + 2, sy + 8, 10, 3, '#0c4a6e');
    px(ctx, sx + 3, sy + 9, 2, 1, '#fde047');
    px(ctx, sx + 8, sy + 9, 2, 1, '#7dd3fc');
  }
  // Carved Wooden Scholar Chairs (4,5) & (7,5) + Celestial Globe & Star-Atlas Table (5..6, 5)
  for (const cx0 of [4, 7] as const) {
    const x0 = cx0 * TILE_SIZE + 3;
    const y0 = 5 * TILE_SIZE + 2;
    px(ctx, x0, y0, 10, 11, '#0f172a');
    px(ctx, x0 + 1, y0 + 1, 8, 4, '#78350f');
    px(ctx, x0 + 2, y0 + 5, 6, 5, '#1e3a8a');
    px(ctx, x0 + 3, y0 + 6, 4, 3, '#d97706');
  }
  px(ctx, 5 * TILE_SIZE + 2, 5 * TILE_SIZE + 2, 2 * TILE_SIZE - 4, 12, '#0f172a');
  px(ctx, 5 * TILE_SIZE + 3, 5 * TILE_SIZE + 3, 2 * TILE_SIZE - 6, 9, '#5c2e14');
  // Open Star-Atlas Chart & Glowing Celestial Armillary Sphere on Table
  px(ctx, 5 * TILE_SIZE + 5, 5 * TILE_SIZE + 5, 10, 5, '#0c4a6e');
  px(ctx, 5 * TILE_SIZE + 7, 5 * TILE_SIZE + 6, 2, 1, '#fde047');
  px(ctx, 5 * TILE_SIZE + 11, 5 * TILE_SIZE + 8, 2, 1, '#7dd3fc');
  drawPixelOval(ctx, 6 * TILE_SIZE + 6, 5 * TILE_SIZE + 6, 4, 4, '#d97706');
  drawPixelOval(ctx, 6 * TILE_SIZE + 6, 5 * TILE_SIZE + 6, 3, 3, '#0284c7');
  px(ctx, 6 * TILE_SIZE + 5, 5 * TILE_SIZE + 5, 2, 2, '#bae6fd');
  // Brass Refracting Telescope on Iron Tripod at (4, 7)
  {
    const tx0 = 4 * TILE_SIZE + 2;
    const ty0 = 7 * TILE_SIZE + 1;
    px(ctx, tx0 + 2, ty0 + 9, 2, 5, '#334155');
    px(ctx, tx0 + 8, ty0 + 9, 2, 5, '#334155');
    px(ctx, tx0 + 5, ty0 + 7, 2, 7, '#475569');
    px(ctx, tx0 + 1, ty0 + 4, 10, 4, '#b45309');
    px(ctx, tx0 + 3, ty0 + 3, 8, 3, '#fde047');
    px(ctx, tx0 + 10, ty0 + 2, 3, 4, '#38bdf8');
  }

  // NE Nordic Frost-Knight Armory & Forge (x=23..26, y=3..8) — Zero Katanas! Warhammers & Round Shields!
  for (const ax of [23, 26] as const) {
    const sx = ax * TILE_SIZE + 2;
    const sy = 3 * TILE_SIZE + 1;
    // Horned Nordic fur-cape armor stand
    px(ctx, sx + 2, sy + 1, 8, 13, '#0f172a');
    px(ctx, sx + 1, sy, 2, 3, '#fde047');
    px(ctx, sx + 9, sy, 2, 3, '#fde047');
    px(ctx, sx + 3, sy + 2, 6, 5, '#cbd5e1');
    px(ctx, sx + 2, sy + 6, 8, 3, '#e2e8f0');
    px(ctx, sx + 2, sy + 9, 8, 4, '#1e3a8a');
  }
  // Nordic Runic Warhammer, Ice-Spear & Round-Shield Wall Rack (24..25, 3)
  px(ctx, 24 * TILE_SIZE + 2, 3 * TILE_SIZE + 1, 2 * TILE_SIZE - 4, 14, '#0f172a');
  px(ctx, 24 * TILE_SIZE + 3, 3 * TILE_SIZE + 2, 2 * TILE_SIZE - 6, 12, '#334155');
  // Twin Gold-rimmed Round Shields flanking Vertical Runic Warhammer
  for (const scx of [24 * TILE_SIZE + 8, 25 * TILE_SIZE + 8] as const) {
    drawPixelOval(ctx, scx, 3 * TILE_SIZE + 8, 5, 5, '#b45309');
    drawPixelOval(ctx, scx, 3 * TILE_SIZE + 8, 3, 3, '#0284c7');
    px(ctx, scx - 1, 3 * TILE_SIZE + 7, 2, 2, '#fde047');
  }
  px(ctx, 24 * TILE_SIZE + 15, 3 * TILE_SIZE + 5, 2, 9, '#d97706');
  px(ctx, 24 * TILE_SIZE + 12, 3 * TILE_SIZE + 3, 8, 4, '#7dd3fc');
  // Runic Anvil & Round-Shield Bench (24..25, 5) + Nordic Battle Standard (26, 7)
  px(ctx, 24 * TILE_SIZE + 2, 5 * TILE_SIZE + 2, 2 * TILE_SIZE - 4, 13, '#0f172a');
  px(ctx, 24 * TILE_SIZE + 3, 5 * TILE_SIZE + 3, 2 * TILE_SIZE - 6, 10, '#334155');
  drawPixelOval(ctx, 24 * TILE_SIZE + 9, 5 * TILE_SIZE + 8, 4, 4, '#d97706');
  px(ctx, 24 * TILE_SIZE + 8, 5 * TILE_SIZE + 7, 2, 2, '#38bdf8');
  px(ctx, 25 * TILE_SIZE + 3, 5 * TILE_SIZE + 5, 9, 4, '#94a3b8');
  px(ctx, 25 * TILE_SIZE + 5, 5 * TILE_SIZE + 9, 5, 3, '#7dd3fc');
  px(ctx, 26 * TILE_SIZE + 5, 7 * TILE_SIZE + 1, 6, 13, '#1e3a8a');
  px(ctx, 26 * TILE_SIZE + 6, 7 * TILE_SIZE + 2, 4, 8, '#38bdf8');
  px(ctx, 26 * TILE_SIZE + 7, 7 * TILE_SIZE + 4, 2, 3, '#fde047');

  // Carved Gothic Stone Threshold Sills & Fluted Stone Arch Jambs at Upper Chamber Doors (y=9) — ZERO Fusuma!
  for (const fxStart of [4, 23] as const) {
    const fx = fxStart * TILE_SIZE;
    const fy = 9 * TILE_SIZE - 2;
    px(ctx, fx, fy, 4 * TILE_SIZE, 5, '#0f172a');
    px(ctx, fx + 1, fy + 1, 4 * TILE_SIZE - 2, 3, '#64748b');
    px(ctx, fx + 2, fy + 1, 4 * TILE_SIZE - 4, 1, '#bae6fd');
    px(ctx, fx + 1, fy - 4, 8, 8, '#334155');
    px(ctx, fx + 2, fy - 3, 6, 3, '#d97706');
    px(ctx, fx + 4 * TILE_SIZE - 9, fy - 4, 8, 8, '#334155');
    px(ctx, fx + 4 * TILE_SIZE - 8, fy - 3, 6, 3, '#d97706');
  }

  // 5. Cutaway Corners & Gothic Glacier Stone Perimeter Walls
  drawCornerCutawayFrame(ctx);

  // Nave Wing Stone Pier Walls (y = 20)
  for (const [nx, nw] of [
    [1, 4],
    [26, 4],
  ] as const) {
    px(ctx, nx * TILE_SIZE, 20 * TILE_SIZE + 2, nw * TILE_SIZE, 14, '#0f172a');
    px(ctx, nx * TILE_SIZE + 1, 20 * TILE_SIZE + 3, nw * TILE_SIZE - 2, 10, '#475569');
    px(ctx, nx * TILE_SIZE + 2, 20 * TILE_SIZE, nw * TILE_SIZE - 4, 4, '#0284c7');
    px(ctx, nx * TILE_SIZE + 2, 20 * TILE_SIZE + 3, nw * TILE_SIZE - 4, 1, '#fde047');
  }

  // 6. Glacier Basins with Cathedral Stone Bridges + Wing Gothic Banners & Ice Crystal Bases
  drawGlacierBasinWithStoneBridge(ctx, 6, false);
  drawGlacierBasinWithStoneBridge(ctx, 22, true);
  drawGothicAlcoveBanner(ctx, 1, 12, false);
  drawGothicAlcoveBanner(ctx, 29, 12, true);

  for (const [gx, trimCol] of [
    [3, '#38bdf8'],
    [27, '#fde047'],
  ] as const) {
    const dx = gx * TILE_SIZE - 4;
    const dy = 14 * TILE_SIZE + 5;
    px(ctx, dx + 1, dy + 2, 24, 12, 'rgba(0,0,0,0.34)');
    px(ctx, dx, dy, 24, 12, '#0f172a');
    px(ctx, dx + 1, dy + 1, 22, 10, '#1e3a8a');
    px(ctx, dx + 2, dy + 2, 20, 8, '#1d4ed8');
    px(ctx, dx + 2, dy + 8, 20, 1, trimCol);
    px(ctx, dx + 20, dy + 6, 3, 3, '#bae6fd');
  }
  for (const [tx, ty] of [
    [2, 11],
    [2, 18],
    [28, 11],
    [28, 18],
  ] as const) {
    drawIceCrystalBase(ctx, tx, ty);
  }

  // 7. Monumental Pillar Plinths & Diagonal Floor Cast Shadows
  for (const [pxTile, pyTile] of PILLAR_POSITIONS) {
    const bx = pxTile * TILE_SIZE;
    const by = pyTile * TILE_SIZE;
    for (let s = 0; s < 14; s++) {
      px(ctx, bx + 4 + s, by + 6 - Math.floor(s * 0.4), 8, 4, 'rgba(15, 23, 42, 0.24)');
    }
    px(ctx, bx, by + 4, TILE_SIZE, 11, '#0f172a');
    px(ctx, bx + 1, by + 5, TILE_SIZE - 2, 9, '#cbd5e1');
    px(ctx, bx + 2, by + 6, TILE_SIZE - 4, 6, '#1e3a8a');
    px(ctx, bx + 3, by + 7, TILE_SIZE - 6, 4, '#38bdf8');
  }

  // 8. Narthex Foyer Gothic-Nordic Props (Zero Omikuji / Zero Suzu Bells / Zero Zabuton Cushions!)
  // Left (5..7, 22..23): Gothic Star-Chart & Seal-Tome Lectern Cabinet
  {
    const ex0 = 5 * TILE_SIZE + 2;
    const ey0 = 22 * TILE_SIZE + 1;
    px(ctx, ex0 + 2, ey0 + 27, 40, 4, 'rgba(0,0,0,0.34)');
    px(ctx, ex0, ey0 + 2, 44, 27, '#0f172a');
    px(ctx, ex0 + 2, ey0 + 4, 40, 23, '#271a12');
    // Pointed gilded Gothic cornice crest
    px(ctx, ex0 - 1, ey0 + 1, 46, 4, '#1e293b');
    px(ctx, ex0 + 1, ey0 + 2, 42, 2, '#d97706');
    px(ctx, ex0 + 18, ey0 - 2, 8, 3, '#fde047');
    // Wide Indigo Celestial Star-Chart Frame
    px(ctx, ex0 + 4, ey0 + 6, 36, 12, '#090d1a');
    px(ctx, ex0 + 5, ey0 + 7, 34, 10, '#0c4a6e');
    // Golden constellation lines & glowing star nodes
    px(ctx, ex0 + 8, ey0 + 11, 10, 1, '#fde047');
    px(ctx, ex0 + 17, ey0 + 9, 12, 1, '#fde047');
    for (const [sx, sy] of [
      [8, 11],
      [14, 9],
      [20, 13],
      [27, 9],
      [34, 12],
    ] as const) {
      px(ctx, ex0 + sx, ey0 + sy, 2, 2, '#ffffff');
    }
    // Illuminated Seal Tomes Shelf below
    px(ctx, ex0 + 5, ey0 + 20, 34, 5, '#1e293b');
    px(ctx, ex0 + 7, ey0 + 21, 7, 3, '#38bdf8');
    px(ctx, ex0 + 18, ey0 + 21, 7, 3, '#a78bfa');
    px(ctx, ex0 + 29, ey0 + 21, 7, 3, '#fde047');
  }
  // Center-Left (9..11, 24..25): 4-Seal Polar Chronicle Lectern
  {
    const cx = 9 * TILE_SIZE + 2;
    const cy = 24 * TILE_SIZE + 2;
    px(ctx, cx + 2, cy + 26, 40, 4, 'rgba(0,0,0,0.34)');
    px(ctx, cx, cy, 44, 28, '#0f172a');
    px(ctx, cx + 2, cy + 2, 40, 24, '#1e3a8a');
    px(ctx, cx + 2, cy + 2, 40, 2, '#d97706');
    px(ctx, cx + 5, cy + 6, 15, 13, '#e0f2fe');
    px(ctx, cx + 24, cy + 6, 15, 13, '#ccfbf1');
  }
  // Right (23..25, 22..23): Grand Gothic Crystal Pipe Organ (M-Arch Cathedral Pipe Array + Keyboard Manual!)
  {
    const bx = 23 * TILE_SIZE + 2;
    const by = 22 * TILE_SIZE + 1;
    px(ctx, bx + 2, by + 27, 40, 4, 'rgba(0,0,0,0.34)');
    // Carved Dark Oak Gothic Organ Case
    px(ctx, bx, by + 4, 44, 24, '#0f172a');
    px(ctx, bx + 2, by + 6, 40, 20, '#3b2416');
    px(ctx, bx + 1, by + 3, 42, 3, '#d97706');
    // Outer & center cathedral spire finials
    for (const spx of [bx + 2, bx + 20, bx + 38] as const) {
      px(ctx, spx, by - 1, 4, 5, '#b45309');
      px(ctx, spx + 1, by - 3, 2, 3, '#fde047');
    }
    // 9 Graduated Vertical Crystal Organ Pipes in M-arch Cathedral Silhouette
    const pipeSpecs: ReadonlyArray<[number, string]> = [
      [15, '#38bdf8'],
      [12, '#60a5fa'],
      [10, '#2dd4bf'],
      [13, '#a78bfa'],
      [17, '#fde047'],
      [13, '#a78bfa'],
      [10, '#2dd4bf'],
      [12, '#60a5fa'],
      [15, '#38bdf8'],
    ];
    pipeSpecs.forEach(([ph, col], idx) => {
      const ix = bx + 5 + idx * 4;
      const py0 = by + 18 - ph;
      px(ctx, ix - 1, py0 - 1, 4, ph + 2, '#090d1a');
      px(ctx, ix, py0, 2, ph, col);
      px(ctx, ix, py0 + 1, 1, Math.max(2, ph - 3), '#ffffff');
    });
    // Organ Keyboard Console Manual at base
    px(ctx, bx + 5, by + 20, 34, 5, '#090d1a');
    px(ctx, bx + 7, by + 21, 30, 3, '#f8fafc');
    for (let kx = bx + 9; kx < bx + 35; kx += 4) {
      px(ctx, kx, by + 21, 1, 2, '#0f172a');
    }
  }
  // SE Carved Gothic Reliquary & 3-Branch Blue-Flame Candelabra (21, 24)
  {
    const sx = 21 * TILE_SIZE + 1;
    const sy = 24 * TILE_SIZE + 2;
    px(ctx, sx + 1, sy + 6, 12, 8, '#0f172a');
    px(ctx, sx + 2, sy + 7, 10, 6, '#334155');
    px(ctx, sx + 3, sy + 7, 8, 2, '#d97706');
    // Triple brass candelabra arms with blue flames
    px(ctx, sx + 6, sy + 1, 2, 6, '#d97706');
    px(ctx, sx + 3, sy + 3, 8, 1, '#fde047');
    px(ctx, sx + 3, sy + 1, 2, 3, '#e0f2fe');
    px(ctx, sx + 9, sy + 1, 2, 3, '#e0f2fe');
    px(ctx, sx + 6, sy - 1, 2, 3, '#38bdf8');
  }
  // Gothic Brass-and-Slate Floor Compass Medallions (5,25), (7,25), (23,25), (25,25) + Wrought-Iron Torches (4,21), (26,21)
  for (const [zx, zy, col] of [
    [5, 25, '#38bdf8'],
    [7, 25, '#38bdf8'],
    [23, 25, '#a78bfa'],
    [25, 25, '#a78bfa'],
  ] as const) {
    const px0 = zx * TILE_SIZE + 3;
    const py0 = zy * TILE_SIZE + 3;
    drawPixelOval(ctx, px0 + 5, py0 + 5, 5, 5, '#0f172a');
    drawPixelOval(ctx, px0 + 5, py0 + 5, 4, 4, '#d97706');
    drawPixelOval(ctx, px0 + 5, py0 + 5, 2, 2, col);
  }
  for (const pxCorner of [4, 26] as const) {
    const bx = pxCorner * TILE_SIZE + 3;
    const by = 21 * TILE_SIZE + 2;
    px(ctx, bx + 3, by + 7, 4, 6, '#0f172a');
    px(ctx, bx + 4, by + 4, 2, 5, '#475569');
    px(ctx, bx + 2, by + 2, 6, 3, '#d97706');
    px(ctx, bx + 3, by - 1, 4, 3, '#7dd3fc');
  }
  for (const ax of [8, 22] as const) {
    const lx = ax * TILE_SIZE + 4;
    const ly = 21 * TILE_SIZE + 2;
    px(ctx, lx, ly + 8, 8, 4, '#0f172a');
    px(ctx, lx + 1, ly + 1, 6, 8, '#e0f2fe');
    px(ctx, lx + 2, ly + 3, 4, 4, '#38bdf8');
    px(ctx, lx, ly, 8, 2, '#d97706');
  }
  for (const [bx, by] of [
    [10, 4],
    [20, 4],
  ] as const) {
    const px0 = bx * TILE_SIZE + 2;
    const py0 = by * TILE_SIZE + 3;
    px(ctx, px0, py0 + 6, 12, 6, '#1e293b');
    px(ctx, px0 + 2, py0 + 2, 8, 5, '#d97706');
  }
  for (const [lx, ly] of [
    [12, 25],
    [18, 25],
  ] as const) {
    const sx = lx * TILE_SIZE + 2;
    const sy = ly * TILE_SIZE;
    px(ctx, sx + 1, sy + 11, 10, 4, '#1e293b');
    px(ctx, sx + 4, sy + 7, 4, 5, '#94a3b8');
    px(ctx, sx + 2, sy + 2, 8, 5, '#0f172a');
    px(ctx, sx + 4, sy + 3, 4, 3, '#38bdf8');
    px(ctx, sx + 1, sy, 10, 2, '#d97706');
  }

  // Exit Mat (15, 27)
  const ex = 15 * TILE_SIZE;
  const ey = (FROSTSPIRE_ROWS - 1) * TILE_SIZE;
  px(ctx, ex - 1, ey, TILE_SIZE + 2, TILE_SIZE, '#090d1a');
  px(ctx, ex, ey + 1, TILE_SIZE, TILE_SIZE - 2, '#d97706');
  px(ctx, ex + 1, ey + 4, TILE_SIZE - 2, 10, '#1e3a8a');
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 7, '#fde047', 1, 'center');

  return c;
}

export function renderFrostspireScene(ctx: CanvasRenderingContext2D, tick: number): void {
  if (!cachedFrostspireBg) {
    cachedFrostspireBg = buildFrostspireBackgroundCanvas();
  }
  ctx.drawImage(cachedFrostspireBg, 0, 0);

  const sealObsidian = isCitadelSealUnlocked('inferno-citadel');
  const sealSkywind = isCitadelSealUnlocked('zephyr-citadel');
  const sealFrostspire = isCitadelSealUnlocked('frost-citadel');
  const sealCelestia = isCitadelSealUnlocked('celestia-citadel');
  const bob = Math.round(Math.sin(tick * 0.08) * 1.5);

  // 1. Live Aurora Rose Window Prismatic Core atop North Altar (15.5, 29px) & 4-Citadel Convergence Crown
  const mx = Math.round(15.5 * TILE_SIZE);
  const my = 29;
  const convergenceAll4 = sealObsidian && sealSkywind && sealFrostspire && sealCelestia;
  if (convergenceAll4) {
    ctx.strokeStyle = `rgba(253, 224, 71, ${(0.48 + 0.18 * Math.sin(tick * 0.08)).toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(mx, my, 21 + Math.sin(tick * 0.06) * 1.4, 0, Math.PI * 2);
    ctx.stroke();
    const convColors = ['#f97316', '#2dd4bf', '#38bdf8', '#fde047'] as const;
    for (let c = 0; c < 4; c++) {
      const ca = tick * 0.03 + (c * Math.PI) / 2;
      px(ctx, mx + Math.cos(ca) * 21 - 1, my + Math.sin(ca) * 21 - 1, 3, 3, convColors[c]);
    }
  }
  ctx.fillStyle = sealFrostspire ? 'rgba(253, 224, 71, 0.28)' : 'rgba(56, 189, 248, 0.22)';
  ctx.beginPath();
  ctx.arc(mx, my, 12 + Math.sin(tick * 0.06) * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = sealFrostspire ? '#fde047' : '#e0f2fe';
  ctx.beginPath();
  ctx.arc(mx, my, 4, 0, Math.PI * 2);
  ctx.fill();
  px(ctx, mx - 2, my - 2, 4, 4, sealFrostspire ? '#2dd4bf' : '#38bdf8');

  // 2. Super-Thin Diagonal Stained-Glass Aurora Light Shafts from All 3 North Windows onto White Marble Terrace
  const shimmer = 0.015 * Math.sin(tick * 0.03);
  const centerBoost = sealFrostspire ? 0.035 : 0;
  const shafts: ReadonlyArray<{ x0: number; wTop: number; x1: number; y1: number; col: string }> = [
    // Left Lancet Bay (5..8) -> cyan & violet shafts slanting diagonally onto west marble terrace
    { x0: 84, wTop: 14, x1: 144, y1: 112, col: `rgba(56, 189, 248, ${(0.07 + shimmer).toFixed(3)})` },
    { x0: 108, wTop: 13, x1: 168, y1: 112, col: `rgba(167, 139, 250, ${(0.065 - shimmer).toFixed(3)})` },
    { x0: 131, wTop: 11, x1: 185, y1: 110, col: `rgba(253, 224, 71, ${(0.05 + shimmer).toFixed(3)})` },
    // Center Rose Window (14..16) -> ethereal tri-band cyan / violet / gold aurora shafts over Sovereign Terrace
    { x0: mx - 13, wTop: 10, x1: mx + 12, y1: 110, col: `rgba(56, 189, 248, ${(0.075 + centerBoost + shimmer).toFixed(3)})` },
    { x0: mx - 3, wTop: 10, x1: mx + 23, y1: 110, col: `rgba(167, 139, 250, ${(0.07 + centerBoost).toFixed(3)})` },
    { x0: mx + 6, wTop: 9, x1: mx + 33, y1: 108, col: `rgba(253, 224, 71, ${(0.065 + centerBoost - shimmer).toFixed(3)})` },
    // Right Lancet Bay (22..25) -> cyan & gold shafts onto east marble terrace
    { x0: 356, wTop: 14, x1: 400, y1: 108, col: `rgba(56, 189, 248, ${(0.065 + shimmer).toFixed(3)})` },
    { x0: 380, wTop: 13, x1: 422, y1: 108, col: `rgba(253, 224, 71, ${(0.055 - shimmer).toFixed(3)})` },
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
  // Faint Stained-Glass Aurora Floor Pools across the White Marble Terrace (9..21, 5..6)
  drawPixelOval(ctx, 10.6 * TILE_SIZE, 6.2 * TILE_SIZE, 14, 5, 'rgba(56, 189, 248, 0.08)');
  drawPixelOval(ctx, 11.9 * TILE_SIZE, 6.3 * TILE_SIZE, 12, 4, 'rgba(167, 139, 250, 0.08)');
  drawPixelOval(ctx, 17.5 * TILE_SIZE, 6.1 * TILE_SIZE, 13, 5, 'rgba(253, 224, 71, 0.07)');
  drawPixelOval(ctx, 19.8 * TILE_SIZE, 6.2 * TILE_SIZE, 13, 5, 'rgba(56, 189, 248, 0.07)');

  // 3. Foyer 4-Seal Polar Chronicle Live Gems (9..11, 24..25)
  const sealGems: ReadonlyArray<[boolean, string]> = [
    [sealObsidian, '#f97316'],
    [sealSkywind, '#2dd4bf'],
    [sealFrostspire, '#38bdf8'],
    [sealCelestia, '#fde047'],
  ];
  sealGems.forEach(([on, col], idx) => {
    const gx = 9 * TILE_SIZE + 8 + idx * 9;
    const gy = 24 * TILE_SIZE + 22;
    px(ctx, gx - 1, gy - 1, 6, 6, '#0f172a');
    px(ctx, gx, gy, 4, 4, on ? col : '#334155');
    if (on && Math.floor(tick / 14 + idx) % 2 === 0) px(ctx, gx + 1, gy + 1, 1, 1, '#ffffff');
  });

  // 4. Animated Nordic Frost Knight-Cleric Sentinel in SE Foyer (20, 24) — Zero Miko attire!
  {
    const mx0 = 20 * TILE_SIZE + 3;
    const my0 = 24 * TILE_SIZE + 1 + Math.round(Math.sin(tick * 0.07) * 0.6);
    drawPixelOval(ctx, 20 * TILE_SIZE + 8, 24 * TILE_SIZE + 14, 5, 2, 'rgba(15,23,42,0.34)');
    px(ctx, mx0 + 1, my0 + 8, 8, 5, '#0f172a'); // heavy dark slate cloak base
    px(ctx, mx0 + 2, my0 + 5, 6, 5, '#1e3a8a'); // Nordic sapphire tabard
    px(ctx, mx0 + 1, my0 + 4, 8, 2, '#e2e8f0'); // white wolf-fur shoulder cape
    px(ctx, mx0 + 4, my0 + 6, 2, 2, '#fde047'); // gold belt buckle
    px(ctx, mx0 + 3, my0 + 1, 4, 3, '#fed7aa'); // face under cowl
    px(ctx, mx0 + 2, my0 - 1, 6, 2, '#334155'); // winter slate hood
    // Vertical glowing Crystal Halberd / Crozier Staff
    px(ctx, mx0 + 9, my0 - 1, 1, 13, '#94a3b8');
    px(ctx, mx0 + 8, my0 - 3, 3, 3, '#38bdf8');
  }

  // 5. Thermal Glacier Spring Steam (West), North Ice-Mist Cascades & Shimmering Ice-Crystal Ripples (Both Basins)
  for (const [cxBase, phase, isThermal] of [
    [7.5 * TILE_SIZE, 0, true],
    [23.5 * TILE_SIZE, 1.8, false],
  ] as const) {
    // North Basin Cryo Ice-Mist Cascade & Shimmer
    const casY = 11 * TILE_SIZE + 5;
    for (let s = 0; s < 3; s++) {
      const off = (tick * 0.35 + s * 4) % 9;
      px(ctx, cxBase - 7 + s * 6, casY + off, 3, 2, 'rgba(224, 242, 254, 0.62)');
    }
    const topRp = (tick * 0.03 + phase * 0.15) % 1;
    ctx.strokeStyle = `rgba(125, 211, 252, ${(0.45 * (1 - topRp)).toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cxBase, casY + 10, 3 + topRp * 6, 0, Math.PI * 2);
    ctx.stroke();

    if (isThermal) {
      for (let st = 0; st < 4; st++) {
        const sy = 13 * TILE_SIZE + st * 26 - ((tick * 0.22 + st * 9) % 14);
        const sx = cxBase + Math.sin(tick * 0.04 + st) * 7;
        px(ctx, sx, sy, 3, 2, 'rgba(224, 242, 254, 0.52)');
      }
    } else {
      for (let k = 0; k < 4; k++) {
        const cy = 12 * TILE_SIZE + k * 28 + Math.sin(tick * 0.025 + k + phase) * 3;
        const cx = cxBase + Math.cos(tick * 0.03 + k * 2) * 7;
        px(ctx, cx - 2, cy - 1, 5, 3, '#bae6fd');
        px(ctx, cx, cy, 2, 1, '#ffffff');
      }
    }
    const rp = (tick * 0.025 + phase * 0.2) % 1;
    ctx.strokeStyle = `rgba(186, 230, 253, ${(0.5 * (1 - rp)).toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cxBase, 16.5 * TILE_SIZE, 3 + rp * 7, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 5b. Live NW Polar Astronomy Chamber Glints & NE Nordic Armory Steel Sheens & SE Organ Floating Notes
  {
    const armAngle = tick * 0.06;
    px(ctx, 6 * TILE_SIZE + 6 + Math.cos(armAngle) * 5, 5 * TILE_SIZE + 6 + Math.sin(armAngle) * 4, 2, 2, '#fde047');
    if (Math.floor(tick / 14) % 3 === 0) {
      px(ctx, 4 * TILE_SIZE + 12, 7 * TILE_SIZE + 4, 2, 2, '#ffffff');
    }
    if (Math.floor(tick / 12 + 1) % 3 === 0) {
      px(ctx, 24 * TILE_SIZE + 15, 3 * TILE_SIZE + 5, 2, 2, '#e0f2fe');
      px(ctx, 25 * TILE_SIZE + 7, 5 * TILE_SIZE + 7, 2, 2, '#7dd3fc');
    }
    const noteCols = ['#38bdf8', '#a78bfa', '#fde047'] as const;
    for (let n = 0; n < 3; n++) {
      const ny = 22 * TILE_SIZE + 2 - ((tick * 0.24 + n * 7) % 16);
      const nx = 23 * TILE_SIZE + 10 + n * 11 + Math.round(Math.sin(tick * 0.05 + n) * 2);
      px(ctx, nx, ny, 2, 2, noteCols[n]);
      px(ctx, nx + 1, ny - 2, 1, 2, noteCols[n]);
    }
  }

  // 6. Levitating Aurora Star-Prism & Orbiting Motes atop Open Dark Compass Plinth (15, 14)
  {
    const rotCx = 15.5 * TILE_SIZE;
    const rotCy = 14.5 * TILE_SIZE;
    const cy = rotCy - 3 + bob;
    const rp = (tick * 0.03) % 1;
    ctx.strokeStyle = `rgba(167, 139, 250, ${(0.55 * (1 - rp)).toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(rotCx, rotCy, 4 + rp * 8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = sealFrostspire ? '#38bdf8' : '#7dd3fc';
    ctx.beginPath();
    ctx.moveTo(rotCx, cy - 8);
    ctx.lineTo(rotCx + 6, cy);
    ctx.lineTo(rotCx, cy + 8);
    ctx.lineTo(rotCx - 6, cy);
    ctx.closePath();
    ctx.fill();
    px(ctx, rotCx - 2, cy - 4, 3, 5, '#ffffff');
    for (let m = 0; m < 4; m++) {
      const a = tick * 0.05 + (m * Math.PI) / 2;
      px(ctx, rotCx + Math.cos(a) * 11, rotCy + Math.sin(a) * 6 - 1, 2, 2, m % 2 === 0 ? '#7dd3fc' : '#fde047');
    }
  }

  // 7. Blue-Fire Ice Braziers, Foyer Lantern Halos, Cryo Mist & Drifting Snowflakes
  for (const [fx, fy] of [
    [10 * TILE_SIZE + 8, 4 * TILE_SIZE + 2],
    [20 * TILE_SIZE + 8, 4 * TILE_SIZE + 2],
  ] as const) {
    const fl = Math.round(Math.sin(tick * 0.16 + fx) * 1.5);
    px(ctx, fx - 3, fy + fl - 2, 6, 5, '#0ea5e9');
    px(ctx, fx - 2, fy + fl - 5, 4, 4, '#e0f2fe');
  }
  const lanternGlow = (0.16 + 0.06 * Math.sin(tick * 0.1)).toFixed(2);
  ctx.fillStyle = `rgba(56, 189, 248, ${lanternGlow})`;
  for (const ax of [8 * TILE_SIZE + 8, 22 * TILE_SIZE + 8] as const) {
    ctx.beginPath();
    ctx.arc(ax, 21 * TILE_SIZE + 6, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const ix of [3 * TILE_SIZE + 17, 27 * TILE_SIZE + 17] as const) {
    const iy = 14 * TILE_SIZE + 9 - ((tick * 0.25) % 11);
    px(ctx, ix + Math.round(Math.sin(tick * 0.08 + ix)), iy, 1, 2, 'rgba(224, 242, 254, 0.58)');
  }
  for (let i = 0; i < 24; i++) {
    const pxPos = ((i * 41 + Math.sin(tick * 0.02 + i) * 18) % (FROSTSPIRE_COLS * TILE_SIZE - 48)) + 24;
    const pyPos = ((i * 31 + tick * 0.28) % ((FROSTSPIRE_ROWS - 5) * TILE_SIZE)) + 52;
    px(ctx, pxPos, pyPos, 2, 2, i % 3 === 0 ? 'rgba(167, 139, 250, 0.72)' : 'rgba(224, 242, 254, 0.82)');
  }

  // 8. Pulsing 4-Corner DS Selection Reticle on active station
  if (highlightedStationId && highlightUntilTick > 0) {
    highlightUntilTick -= 1;
    const hp = FROSTSPIRE_PROPS.find((p) => p.id === highlightedStationId);
    if (hp) {
      const rx = hp.x * TILE_SIZE - 2;
      const ry = hp.y * TILE_SIZE - 2;
      const rw = hp.w * TILE_SIZE + 4;
      const rh = hp.h * TILE_SIZE + 4;
      const col = Math.floor(tick / 10) % 2 === 0 ? '#38bdf8' : '#fde047';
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

  // 9. Three Live Animated Frostspire Guardians + Impulse Waves
  drawDigiInteriorGuardians(ctx, FROSTSPIRE_GUARDIANS, tick);
  renderDigiWaves(ctx, 'digi-frostspire', 15.5 * TILE_SIZE, 14.5 * TILE_SIZE);
}

/**
 * Overhead depth pass drawn AFTER character sprite:
 * - Tall 3.25-tile (52px) Gothic Ice-Marble Pillars & Waving Polar Heraldic Banners
 * - Sculpted Pointed Gothic Stone-and-Gold Archway at y=20 (zero Noren curtains!)
 * - Jagged Faceted Ice Crystal Spire Clusters in Sanctuary Wings (zero round blue trees!)
 * - Upper NW & NE Pointed Stone-Gold Gothic Archway Lintels at y=9
 */
export function renderFrostspireOverhead(ctx: CanvasRenderingContext2D, tick: number): void {
  // 1. Tall Monumental Pillars (52px tall!) & Waving Polar Heraldic Banners
  for (const [tx, ty, bannerCol] of PILLAR_POSITIONS) {
    const x = tx * TILE_SIZE + 2;
    const topY = ty * TILE_SIZE - 42;
    px(ctx, x, topY, 12, 52, '#0f172a');
    px(ctx, x + 2, topY, 8, 52, '#64748b');
    px(ctx, x + 3, topY + 2, 2, 48, '#e2e8f0');
    px(ctx, x - 2, topY - 2, 16, 4, '#d97706');
    px(ctx, x - 1, topY - 1, 14, 2, '#fde047');
    px(ctx, x + 1, ty * TILE_SIZE + 4, 10, 2, '#38bdf8');
    const bw = Math.round(Math.sin(tick * 0.05 + tx + ty) * 1.1);
    px(ctx, x + 2 + bw, topY + 6, 8, 26, '#090d1a');
    px(ctx, x + 3 + bw, topY + 7, 6, 23, bannerCol);
    px(ctx, x + 5 + bw, topY + 11, 2, 3, '#fde047');
    px(ctx, x + 5 + bw, topY + 17, 2, 3, '#7dd3fc');
    px(ctx, x + 5 + bw, topY + 23, 2, 3, '#fde047');
  }

  // 2. Pointed Gothic Stone-and-Gold Archway spanning Nave Entrance (x=12..18, y=20) — ZERO Noren curtains!
  {
    const leftX = 12 * TILE_SIZE + 2;
    const rightX = 19 * TILE_SIZE - 2;
    const spanW = rightX - leftX;
    const archCx = Math.round((leftX + rightX) / 2);
    const springY = 20 * TILE_SIZE - 4;
    const archH = 18;

    // Carved arch spandrel stone & pointed ogival curve opening underneath
    for (let dy = 0; dy <= archH; dy++) {
      const y = springY - dy;
      const t = dy / archH; // 0 = springline (wide open), 1 = pointed apex
      const openHalf = Math.round((spanW / 2 - 10) * Math.pow(Math.max(0, 1 - t), 0.72));
      // Left & right carved stone arch jambs/spandrels outside the pointed opening
      const lw = Math.max(0, archCx - openHalf - leftX);
      const rw = Math.max(0, rightX - (archCx + openHalf));
      if (lw > 0) {
        px(ctx, leftX, y, lw, 1, dy % 4 === 0 ? '#475569' : '#64748b');
        px(ctx, leftX, y, 2, 1, '#0f172a');
        px(ctx, archCx - openHalf - 3, y, 2, 1, '#d97706');
        px(ctx, archCx - openHalf - 1, y, 1, 1, '#fde047');
      }
      if (rw > 0) {
        px(ctx, archCx + openHalf, y, rw, 1, dy % 4 === 0 ? '#475569' : '#64748b');
        px(ctx, rightX - 2, y, 2, 1, '#0f172a');
        px(ctx, archCx + openHalf + 1, y, 2, 1, '#d97706');
        px(ctx, archCx + openHalf, y, 1, 1, '#fde047');
      }
    }
    // Flat Gothic stone cornice molding + gilded spire apex finial
    px(ctx, leftX - 1, springY - archH - 4, spanW + 2, 5, '#0f172a');
    px(ctx, leftX + 1, springY - archH - 3, spanW - 2, 3, '#cbd5e1');
    px(ctx, leftX + 2, springY - archH - 2, spanW - 4, 1, '#fde047');
    drawCrystalSpireShape(ctx, archCx, springY - archH - 4, 6, 12, 0, '#d97706', '#b45309', '#090d1a', '#7dd3fc');
    // Quatrefoil aurora medallions in spandrels
    for (const qx of [leftX + 9, rightX - 12] as const) {
      px(ctx, qx, springY - archH + 3, 4, 4, '#0f172a');
      px(ctx, qx + 1, springY - archH + 4, 2, 2, '#38bdf8');
    }
  }

  // 3. Towering Jagged Faceted Ice Crystal Spires at 4 Wing Corners (replaces round cotton-candy trees!)
  for (const [tx, ty] of [
    [2, 11],
    [2, 18],
    [28, 11],
    [28, 18],
  ] as const) {
    const cx = tx * TILE_SIZE + 8;
    const by = ty * TILE_SIZE + 10;
    const glint = Math.floor(tick / 18 + tx + ty) % 3 === 0;
    // Flanking angled crystal shards + tall central prism spike
    drawCrystalSpireShape(ctx, cx - 7, by, 5, 16, -4, '#7dd3fc', '#0369a1', '#090d1a', '#e0f2fe');
    drawCrystalSpireShape(ctx, cx + 7, by, 5, 15, 4, '#38bdf8', '#0c4a6e', '#090d1a', '#bae6fd');
    drawCrystalSpireShape(ctx, cx, by + 1, 7, 26, 0, '#bae6fd', '#0284c7', '#090d1a', '#ffffff');
    drawCrystalSpireShape(ctx, cx - 3, by + 2, 4, 12, -2, '#a78bfa', '#0369a1', '#090d1a', '#f8fafc');
    if (glint) {
      px(ctx, cx - 1, by - 22, 3, 1, '#ffffff');
      px(ctx, cx, by - 23, 1, 3, '#fde047');
    }
  }

  // 4. Upper Chamber Pointed Stone-and-Gold Gothic Archway Lintels at y=9 so hero passes cleanly underneath
  for (const fxStart of [4, 23] as const) {
    const fx = fxStart * TILE_SIZE;
    const fy = 9 * TILE_SIZE - 14;
    px(ctx, fx - 2, fy, 4 * TILE_SIZE + 4, 5, '#0f172a');
    px(ctx, fx, fy + 1, 4 * TILE_SIZE, 3, '#cbd5e1');
    px(ctx, fx + 2, fy + 2, 4 * TILE_SIZE - 4, 1, '#d97706');
    const midX = fx + 2 * TILE_SIZE;
    drawCrystalSpireShape(ctx, midX, fy + 1, 5, 8, 0, '#d97706', '#b45309', '#090d1a', '#38bdf8');
  }
}
