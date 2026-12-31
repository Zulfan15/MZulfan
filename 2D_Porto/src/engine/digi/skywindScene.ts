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

export const SKYWIND_COLS = 31;
export const SKYWIND_ROWS = 28;
export const SKYWIND_FRAME_BG = '#0f1f44';

export const SKYWIND_SPAWN: { x: number; y: number; dir: Dir } = {
  x: 15,
  y: 25,
  dir: 'up',
};

function buildSkywindCollision(): Uint8Array {
  const w = SKYWIND_COLS;
  const h = SKYWIND_ROWS;
  const coll = createDigiInteriorBaseCollision(w, h, 15, 3);

  // Stepped Celestial-Marble Cruciform Corner Cutaways
  for (let y = 0; y <= 8; y++) {
    for (let x = 0; x <= 3; x++) coll[y * w + x] = 1;
    for (let x = 27; x <= 30; x++) coll[y * w + x] = 1;
  }
  for (let y = 21; y < h; y++) {
    for (let x = 0; x <= 3; x++) coll[y * w + x] = 1;
    for (let x = 27; x <= 30; x++) coll[y * w + x] = 1;
  }

  // Zone 1 — Celestial Portico Foyer (y = 20..26, x = 4..26)
  // Wind-Vane Oracle (5..7, 22..23), 4-Seal Chronicle Lectern (9..11, 24..25), Aeolian Wind-Harp (23..25, 22..23)
  for (let y = 22; y <= 23; y++) {
    for (let x = 5; x <= 7; x++) coll[y * w + x] = 1;
    for (let x = 23; x <= 25; x++) coll[y * w + x] = 1;
  }
  for (let y = 24; y <= 25; y++) {
    for (let x = 9; x <= 11; x++) coll[y * w + x] = 1;
  }
  // SE Skywind Harpist NPC (20, 24) & Rose Urn (21, 24) + Entrance Rose Urns (12, 25) & (18, 25)
  coll[24 * w + 20] = 1;
  coll[24 * w + 21] = 1;
  coll[25 * w + 12] = 1;
  coll[25 * w + 18] = 1;

  // Grand Marble Archway Divider (y = 20): solid wing walls (1..4 & 26..29) + Arch Piers (12, 20) & (18, 20)
  for (let x = 1; x <= 4; x++) coll[20 * w + x] = 1;
  for (let x = 26; x <= 29; x++) coll[20 * w + x] = 1;
  coll[20 * w + 12] = 1;
  coll[20 * w + 18] = 1;

  // Zone 2 — Twin Reflecting Azure Mirror Canals (x = 6..8 & x = 22..24, y = 11..19)
  // Single Arched White-Marble & Gold Bridge per side at y = 14..15 leading to Jesmon X & Jupitermon WM
  for (let y = 11; y <= 19; y++) {
    if (y === 14 || y === 15) continue;
    for (let x = 6; x <= 8; x++) coll[y * w + x] = 1;
    for (let x = 22; x <= 24; x++) coll[y * w + x] = 1;
  }

  // 4 Carved White-Marble Blue-Rose Fountain Urns in Wing Corners
  coll[11 * w + 2] = 1;
  coll[18 * w + 2] = 1;
  coll[11 * w + 28] = 1;
  coll[18 * w + 28] = 1;

  // Zone 3 — Ivory Corinthian Pillars + Center Wind-Rose Fountain Altar + Wing Guardian Sanctums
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

  // Zone 4 — Elevated Celestial Marble Terrace, 2-Tile Riser (y = 7..8), NW Observatory & NE Trophy Hall
  for (let y = 3; y <= 8; y++) {
    coll[y * w + 8] = 1;
    coll[y * w + 22] = 1;
  }
  for (let y = 7; y <= 8; y++) {
    for (let x = 9; x <= 12; x++) coll[y * w + x] = 1;
    for (let x = 18; x <= 21; x++) coll[y * w + x] = 1;
  }
  // Sovereign Winged Ivory-Gold Throne, Rose Urns & Crystal Wind Lamps flanking Vortexdramon X (15, 5)
  coll[5 * w + 15] = 1;
  coll[4 * w + 12] = 1;
  coll[4 * w + 18] = 1;
  coll[4 * w + 10] = 1;
  coll[4 * w + 20] = 1;

  // NW Celestial Observatory Room (4..7, 3..8): Astrolabe Shelves (4..7,3), Sky-Orrery Table (5..6,5), Rose Urn (4,7)
  for (let x = 4; x <= 7; x++) coll[3 * w + x] = 1;
  coll[5 * w + 5] = 1;
  coll[5 * w + 6] = 1;
  coll[7 * w + 4] = 1;

  // NE Sky-Knight Trophy & Banner Room (23..26, 3..8): Lance & Banner Rack (23..26,3), Armor Pedestal (24..25,5), Star Standard (26,7)
  for (let x = 23; x <= 26; x++) coll[3 * w + x] = 1;
  coll[5 * w + 24] = 1;
  coll[5 * w + 25] = 1;
  coll[7 * w + 26] = 1;

  return coll;
}

export const SKYWIND_COLLISION = buildSkywindCollision();

export const SKYWIND_PROPS: DigiInteriorProp[] = [
  {
    id: 'vortexdramon_x',
    kind: 'npc',
    x: 15,
    y: 5,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'digi:skywind:vortexdramon_x' },
    label: '🍃 Vortexdramon X · Sovereign',
    style: 'skywind-palace',
    labelLift: -0.15,
    scrollTarget: 'skywind-deck',
    tabTarget: 'sanctuary',
    hint: 'Vortexdramon (X-Antibody), Sovereign of Skywind Aether Citadel, presides atop the North Marble Terrace! Conquer all 3 Guardians to awaken the Skywind Seal.',
  },
  {
    id: 'sky-oculus-altar',
    kind: 'prop',
    x: 14,
    y: 2,
    w: 3,
    h: 1,
    target: { type: 'event', name: 'digi:skywind:altar' },
    label: '✨ Celestial Oculus Altar',
    style: 'skywind-palace',
    labelLift: -0.1,
    scrollTarget: 'skywind-deck',
    tabTarget: 'sanctuary',
    hint: 'Radiant Royal-Sapphire Sunburst Oculus linking Zephyr Highlands’ Skywind Citadel directly to the NE offshore Corner Islet.',
  },
  {
    id: 'jesmon_x',
    kind: 'npc',
    x: 3,
    y: 14,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'digi:skywind:jesmon_x' },
    label: '⚔️ Jesmon X · OS Knight',
    style: 'skywind-palace',
    labelLift: 1.8,
    scrollTarget: 'skywind-deck',
    tabTarget: 'sanctuary',
    hint: 'Jesmon (X-Antibody), West Colonnade Royal Knight — tests challengers with OS Generics & Tactical Blades in Wave 1 of the Skywind Boss Trial.',
  },
  {
    id: 'jupitermon_wm',
    kind: 'npc',
    x: 27,
    y: 14,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'digi:skywind:jupitermon_wm' },
    label: '⚡ Jupitermon WM · Sky Judge',
    style: 'skywind-palace',
    labelLift: 1.8,
    scrollTarget: 'skywind-deck',
    tabTarget: 'sanctuary',
    hint: 'Jupitermon (Wrath Mode), East Colonnade Olympos Arbiter — unleashes Keraunos Wrath thunder in Wave 2 of the Skywind Boss Trial.',
  },
  {
    id: 'wind-rose-altar',
    kind: 'prop',
    x: 15,
    y: 14,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'digi:skywind:altar-center' },
    label: '🧭 Wind-Rose Fountain',
    style: 'skywind-palace',
    labelLift: -0.45,
    scrollTarget: 'skywind-deck',
    tabTarget: 'relics',
    hint: 'Central gilded marble Wind-Rose Fountain cradling a levitating Tempest Prism. Spend Aether Shards from Boss Trials & Harp recitals to craft Relic Charms!',
  },
  {
    id: 'aether-fountain-spring',
    kind: 'prop',
    x: 6,
    y: 16,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'digi:skywind:spring' },
    label: '⛲ Aether Mirror Spring',
    style: 'skywind-palace',
    labelLift: -0.1,
    scrollTarget: 'skywind-deck',
    tabTarget: 'sanctuary',
    hint: 'Sunlit celestial spring fed by Skywind’s terrace waterfalls — refreshes every Champion, restores 100% Party HP, and refills Aether Elixirs!',
  },
  {
    id: 'aether-oracle-stele',
    kind: 'prop',
    x: 5,
    y: 22,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'digi:skywind:oracle' },
    label: '🌟 Wind-Vane Oracle',
    style: 'skywind-palace',
    labelLift: 0.4,
    scrollTarget: 'skywind-deck',
    tabTarget: 'oracle',
    hint: 'Draw a daily Skywind Cloud-Oracle for an active Boss Arena buff, or inscribe your Paladin vow onto the Ivory Compass Stele.',
  },
  {
    id: 'skywind-chronicle',
    kind: 'prop',
    x: 9,
    y: 24,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'digi:skywind:chronicle' },
    label: '📜 4-Seal Sky Chronicle',
    style: 'skywind-palace',
    labelLift: 0.4,
    scrollTarget: 'skywind-deck',
    tabTarget: 'license',
    hint: 'Skywind Archon ledger tracking your Rank, Provisioner discounts, Daily 3/3 Stamps, and all 4 Citadel Seals across File Island.',
  },
  {
    id: 'aeolian-wind-harp',
    kind: 'prop',
    x: 23,
    y: 22,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'digi:skywind:harp' },
    label: '🎻 Aeolian Wind-Harp',
    style: 'skywind-palace',
    labelLift: 0.4,
    scrollTarget: 'skywind-deck',
    tabTarget: 'harp',
    hint: 'Pluck the 4 shimmering Aeolian Wind-Harp strings [1]-[4] in time with descending gale notes to earn permanent +20% Tempest Resonance ATK!',
  },
  {
    id: 'skywind-exit',
    kind: 'exit',
    x: 15,
    y: 27,
    w: 1,
    h: 1,
    target: { type: 'place', id: 'digimon' },
    label: 'Exit',
    style: 'skywind-palace',
    hideLabel: true,
  },
];

const SKYWIND_GUARDIANS: readonly DigiGuardianPlacement[] = [
  {
    id: 'vortexdramon_x',
    tx: 15,
    ty: 5.18,
    facing: 'down',
    scaleFactor: 1.04,
    fallbackColor: '#38bdf8',
    auraColor: '#fde047',
    hoverBob: true,
    actionCycleOffset: 0,
  },
  {
    id: 'jesmon_x',
    tx: 3,
    ty: 14,
    facing: 'right',
    scaleFactor: 0.96,
    fallbackColor: '#f8fafc',
    auraColor: '#60a5fa',
    hoverBob: false,
    actionCycleOffset: 52,
  },
  {
    id: 'jupitermon_wm',
    tx: 27,
    ty: 14,
    facing: 'left',
    scaleFactor: 0.98,
    fallbackColor: '#facc15',
    auraColor: '#38bdf8',
    hoverBob: true,
    actionCycleOffset: 104,
  },
];

const PILLAR_POSITIONS: ReadonlyArray<[number, number, string]> = [
  [12, 20, '#1e40af'],
  [18, 20, '#1e40af'],
  [12, 17, '#1d4ed8'],
  [18, 17, '#1d4ed8'],
  [12, 12, '#2563eb'],
  [18, 12, '#2563eb'],
  [12, 8, '#1e3a8a'],
  [18, 8, '#1e3a8a'],
];

let cachedSkywindBg: HTMLCanvasElement | null = null;
let highlightedStationId: string | null = null;
let highlightUntilTick = 0;

export function setHighlightedSkywindStation(propId: string | null, durationTicks = 240): void {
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
 * SoftwareCanvas-safe crisp scanline ivory-marble & gold spire/wing polygon.
 */
function drawMarblePinnacleShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  by: number,
  halfBaseW: number,
  height: number,
  leanX: number,
  leftCol: string,
  rightCol: string,
  outlineCol = '#0f1f44',
  ribCol = '#fde047'
): void {
  const h = Math.max(4, Math.round(height));
  for (let dy = 0; dy <= h; dy++) {
    const t = dy / h;
    const rowY = Math.round(by - dy);
    const xCenter = Math.round(cx + leanX * t);
    const hw = Math.max(0, Math.round(halfBaseW * (1 - t)));
    if (hw === 0) {
      px(ctx, xCenter - 1, rowY - 1, 2, 2, outlineCol);
      px(ctx, xCenter, rowY, 1, 1, ribCol);
      continue;
    }
    px(ctx, xCenter - hw - 1, rowY, hw * 2 + 2, 1, outlineCol);
    px(ctx, xCenter - hw, rowY, hw, 1, leftCol);
    px(ctx, xCenter, rowY, hw, 1, rightCol);
    if (dy > 2 && dy < h - 2 && dy % 4 === 0) {
      px(ctx, xCenter, rowY, 1, 1, ribCol);
    }
  }
}

function drawCelestialInlayBay(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  tw: number,
  th: number,
  trimCol = '#1d4ed8',
  accentGold = '#fbbf24'
): void {
  const x = tx * TILE_SIZE;
  const y = ty * TILE_SIZE;
  const w = tw * TILE_SIZE;
  const h = th * TILE_SIZE;
  px(ctx, x, y, w, h, '#0f1f44');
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
      px(ctx, cx, cy, cw, ch, light ? '#fdfcf7' : '#dbeafe');
      px(ctx, cx, cy + ch - 1, cw, 1, '#bfdbfe');
      px(ctx, cx + cw - 1, cy, 1, ch, '#bfdbfe');
    }
  }
  for (const [gx, gy] of [
    [x + 5, y + 5],
    [x + w - 8, y + 5],
    [x + 5, y + h - 8],
    [x + w - 8, y + h - 8],
  ] as const) {
    px(ctx, gx, gy, 3, 3, '#f59e0b');
  }
}

function drawWingMarbleAlcove(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  tw: number,
  th: number,
  fillCol = '#1e3a8a',
  trimCol = '#fbbf24'
): void {
  const x = tx * TILE_SIZE;
  const y = ty * TILE_SIZE;
  const w = tw * TILE_SIZE;
  const h = th * TILE_SIZE;
  px(ctx, x, y, w, h, '#0f1f44');
  px(ctx, x + 2, y + 2, w - 4, h - 4, '#fdfcf7');
  px(ctx, x + 3, y + 3, w - 6, h - 6, trimCol);
  px(ctx, x + 5, y + 5, w - 10, h - 10, fillCol);
  for (let py = y + 9; py < y + h - 9; py += 12) {
    for (let px0 = x + 9; px0 < x + w - 9; px0 += 12) {
      px(ctx, px0, py, 2, 2, 'rgba(253, 224, 71, 0.25)');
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

function drawMarbleSteppingPath(ctx: CanvasRenderingContext2D, tx: number, ty: number, tw: number, th: number): void {
  const bx = tx * TILE_SIZE;
  const by = ty * TILE_SIZE;
  const bw = tw * TILE_SIZE;
  const bh = th * TILE_SIZE;
  px(ctx, bx, by, bw, bh, '#dbeafe');
  for (let y = by + 4; y < by + bh - 2; y += 6) {
    px(ctx, bx + 2, y, bw - 4, 1, '#bfdbfe');
  }
  for (let sy = ty; sy < ty + th; sy++) {
    for (let sx = tx; sx < tx + tw; sx++) {
      if ((sx + sy) % 2 !== 0) continue;
      const fx = sx * TILE_SIZE + (sy % 2 === 0 ? 3 : 5);
      const fy = sy * TILE_SIZE + 4;
      const w = 9;
      const h = 8;
      if (fx + w < (tx + tw) * TILE_SIZE) {
        px(ctx, fx - 1, fy + 1, w + 2, h, '#94a3b8');
        px(ctx, fx, fy, w, h, '#fdfcf7');
        px(ctx, fx + 1, fy + 1, w - 2, 2, '#ffffff');
      }
    }
  }
}

function drawMarbleWallSegment(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  px(ctx, x, y, w, h, '#0f1f44');
  px(ctx, x + 1, y + 2, w - 2, h - 4, '#cbd5e1');
  px(ctx, x + 1, y + 2, w - 2, Math.floor(h * 0.62), '#fdfcf7');
  px(ctx, x + 1, y + 2, w - 2, 2, '#fbbf24');
  px(ctx, x + 1, y + Math.floor(h * 0.64), w - 2, Math.floor(h * 0.31), '#1e3a8a');
  px(ctx, x + 1, y + Math.floor(h * 0.64), w - 2, 2, '#fbbf24');
  for (let gx = x + 8; gx < x + w - 4; gx += 12) {
    px(ctx, gx, y + 3, 1, Math.floor(h * 0.6), '#e2e8f0');
  }
  px(ctx, x + 1, y + Math.floor(h * 0.34), w - 2, 1, '#e2e8f0');
}

function drawCornerCutawayFrame(ctx: CanvasRenderingContext2D): void {
  const width = SKYWIND_COLS * TILE_SIZE;
  const height = SKYWIND_ROWS * TILE_SIZE;

  const corners: ReadonlyArray<[number, number, number, number]> = [
    [0, 0, 4 * TILE_SIZE, 9 * TILE_SIZE],
    [27 * TILE_SIZE, 0, 4 * TILE_SIZE, 9 * TILE_SIZE],
    [0, 21 * TILE_SIZE, 4 * TILE_SIZE, 7 * TILE_SIZE],
    [27 * TILE_SIZE, 21 * TILE_SIZE, 4 * TILE_SIZE, 7 * TILE_SIZE],
  ];
  for (const [cx, cy, cw, ch] of corners) {
    px(ctx, cx, cy, cw, ch, SKYWIND_FRAME_BG);
    // Subtle high-altitude sky clouds & starlight flecks so Palace visibly floats above Zephyr Highlands
    px(ctx, cx + 6, cy + ch - 28, cw - 12, 8, '#172554');
    px(ctx, cx + 10, cy + ch - 22, cw - 20, 5, 'rgba(56, 189, 248, 0.16)');
    px(ctx, cx + 14, cy + ch - 19, cw - 28, 2, 'rgba(224, 242, 254, 0.22)');
    for (let sx = cx + 8; sx < cx + cw - 6; sx += 15) {
      for (let sy = cy + 10; sy < cy + ch - 30; sy += 22) {
        const twinkle = (sx + sy) % 2 === 0;
        px(ctx, sx + (sy % 7), sy, twinkle ? 2 : 1, 1, twinkle ? 'rgba(224, 242, 254, 0.45)' : 'rgba(253, 224, 71, 0.35)');
      }
    }
  }

  drawMarbleWallSegment(ctx, 3 * TILE_SIZE, 0, TILE_SIZE, 9 * TILE_SIZE);
  px(ctx, 0, 8 * TILE_SIZE + 4, 4 * TILE_SIZE, 12, '#0f1f44');
  px(ctx, 0, 8 * TILE_SIZE + 6, 4 * TILE_SIZE, 7, '#2563eb');
  px(ctx, 3 * TILE_SIZE - 2, 3 * TILE_SIZE, 4, 6 * TILE_SIZE, '#fbbf24');

  drawMarbleWallSegment(ctx, 27 * TILE_SIZE, 0, TILE_SIZE, 9 * TILE_SIZE);
  px(ctx, 27 * TILE_SIZE, 8 * TILE_SIZE + 4, 4 * TILE_SIZE, 12, '#0f1f44');
  px(ctx, 27 * TILE_SIZE, 8 * TILE_SIZE + 6, 4 * TILE_SIZE, 7, '#2563eb');
  px(ctx, 27 * TILE_SIZE, 3 * TILE_SIZE, 4, 6 * TILE_SIZE, '#fbbf24');

  drawMarbleWallSegment(ctx, 3 * TILE_SIZE, 21 * TILE_SIZE, TILE_SIZE, 7 * TILE_SIZE);
  px(ctx, 3 * TILE_SIZE + 12, 21 * TILE_SIZE, 4, 6 * TILE_SIZE, '#fbbf24');
  drawMarbleWallSegment(ctx, 27 * TILE_SIZE, 21 * TILE_SIZE, TILE_SIZE, 7 * TILE_SIZE);
  px(ctx, 27 * TILE_SIZE, 21 * TILE_SIZE, 4, 6 * TILE_SIZE, '#fbbf24');

  drawMarbleWallSegment(ctx, 0, 9 * TILE_SIZE, TILE_SIZE, 12 * TILE_SIZE);
  drawMarbleWallSegment(ctx, width - TILE_SIZE, 9 * TILE_SIZE, TILE_SIZE, 12 * TILE_SIZE);
  px(ctx, TILE_SIZE - 3, 9 * TILE_SIZE, 3, 12 * TILE_SIZE, '#fbbf24');
  px(ctx, width - TILE_SIZE, 9 * TILE_SIZE, 3, 12 * TILE_SIZE, '#fbbf24');

  drawMarbleWallSegment(ctx, 4 * TILE_SIZE, height - TILE_SIZE, 23 * TILE_SIZE, TILE_SIZE);
  px(ctx, 4 * TILE_SIZE, height - TILE_SIZE, 23 * TILE_SIZE, 2, '#fbbf24');
}

/**
 * Arched Celestial Sapphire Sky-Window with Burnished Gold Gothic Mullion Tracery.
 */
function drawCelestialArchWindow(ctx: CanvasRenderingContext2D, tx: number, tw: number): void {
  const x = tx * TILE_SIZE + 2;
  const y = 7;
  const w = tw * TILE_SIZE - 4;
  const h = 30;
  px(ctx, x - 3, y - 1, w + 6, h + 3, '#0f1f44');
  px(ctx, x - 2, y, w + 4, 5, '#fdfcf7');
  px(ctx, x - 1, y + 1, w + 2, 2, '#fbbf24');

  const bays = 2;
  const bw = Math.floor((w - 8) / bays);
  const gap = 4;
  const startX = x + Math.floor((w - (bays * bw + gap)) / 2);
  for (let i = 0; i < bays; i++) {
    const bx = startX + i * (bw + gap);
    px(ctx, bx - 1, y + 5, bw + 2, h - 7, '#0f1f44');
    // Sunlit azure cloud-sky glass
    px(ctx, bx, y + 6, bw, 5, '#1e40af');
    px(ctx, bx, y + 11, bw, 6, '#0284c7');
    px(ctx, bx, y + 17, bw, 6, '#38bdf8');
    px(ctx, bx, y + 23, bw, 4, '#e0f2fe');
    // Sunlit cloud highlight wisp + gold diamond mullion
    px(ctx, bx + 2, y + 19, Math.max(4, bw - 6), 3, '#ffffff');
    px(ctx, bx + Math.floor(bw * 0.48), y + 6, 2, h - 9, '#d97706');
    px(ctx, bx, y + 16, bw, 2, '#d97706');
  }
  px(ctx, x - 2, y + h - 3, w + 4, 4, '#1e3a8a');
  px(ctx, x - 1, y + h - 2, w + 2, 2, '#fbbf24');
}

/**
 * Radiant Circular Sunburst Sky-Dome Oculus matching Skywind's exterior royal sapphire dome!
 */
function drawStaticSkyOculusFrame(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  drawPixelOval(ctx, cx, cy, 18, 18, '#0f1f44');
  drawPixelOval(ctx, cx, cy, 16, 16, '#fdfcf7');
  drawPixelOval(ctx, cx, cy, 14, 14, '#d97706');
  drawPixelOval(ctx, cx, cy, 13, 13, '#fde047');
  drawPixelOval(ctx, cx, cy, 12, 12, '#1e3a8a');

  const rays: ReadonlyArray<[number, number, string]> = [
    [0, -7, '#e0f2fe'],
    [5, -5, '#38bdf8'],
    [7, 0, '#2563eb'],
    [5, 5, '#38bdf8'],
    [0, 7, '#e0f2fe'],
    [-5, 5, '#38bdf8'],
    [-7, 0, '#2563eb'],
    [-5, -5, '#38bdf8'],
  ];
  for (const [ox, oy, col] of rays) {
    drawPixelOval(ctx, cx + ox, cy + oy, 3, 3, col);
    px(ctx, cx + Math.round(ox * 0.55), cy + Math.round(oy * 0.55), 2, 2, '#ffffff');
  }

  px(ctx, cx - 10, cy, 21, 1, '#fbbf24');
  px(ctx, cx, cy - 10, 1, 21, '#fbbf24');
  for (let d = -7; d <= 7; d++) {
    px(ctx, cx + d, cy + d, 1, 1, '#d97706');
    px(ctx, cx + d, cy - d, 1, 1, '#d97706');
  }
  px(ctx, cx - 11, cy + 15, 22, 3, '#fdfcf7');
  px(ctx, cx - 9, cy + 15, 18, 2, '#fbbf24');
}

function drawSkywindWingBanner(ctx: CanvasRenderingContext2D, tx: number, tyStart: number, isEast: boolean): void {
  const x = tx * TILE_SIZE + (isEast ? 1 : 2);
  const y = tyStart * TILE_SIZE + 1;
  const h = 5 * TILE_SIZE - 2;
  px(ctx, x, y + 3, 13, h - 3, '#0f1f44');
  px(ctx, x + 2, y, 9, 4, '#fdfcf7');
  px(ctx, x + 4, y - 2, 5, 3, '#fbbf24');
  px(ctx, x + 1, y + 4, 11, h - 8, '#1e3a8a');
  px(ctx, x + 2, y + 5, 9, h - 10, '#2563eb');
  px(ctx, x + 1, y + 4, 11, 2, '#fde047');
  for (let sy = y + 10; sy < y + h - 12; sy += 16) {
    // 8-Point Golden Compass-Star Crest
    px(ctx, x + 6, sy, 1, 7, '#fde047');
    px(ctx, x + 3, sy + 3, 7, 1, '#fde047');
    px(ctx, x + 5, sy + 2, 3, 3, '#ffffff');
  }
  px(ctx, x + 2, y + h - 6, 3, 3, '#fde047');
  px(ctx, x + 8, y + h - 6, 3, 3, '#fde047');
}

/**
 * Twin Shimmering Azure Reflecting Canals with Arched White-Marble & Gold Bridges (y = 14..15).
 */
function drawAzureMirrorCanalWithBridge(ctx: CanvasRenderingContext2D, startCol: number, isEastSide: boolean): void {
  const x = startCol * TILE_SIZE;
  const y = 11 * TILE_SIZE;
  const w = 3 * TILE_SIZE;
  const h = 9 * TILE_SIZE;

  const segs: ReadonlyArray<[number, number, number, number]> = [
    [x + 4, y + 3, w - 8, h - 6],
    [x + 1, y + 12, w - 2, h - 24],
    [x + 6, y + 6, w - 12, h - 12],
  ];
  for (const [sx, sy, sw, sh] of segs) px(ctx, sx, sy, sw, sh, '#0f1f44');
  px(ctx, x + 5, y + 6, w - 10, h - 12, isEastSide ? '#1e40af' : '#0369a1');
  px(ctx, x + 8, y + 10, w - 16, h - 20, isEastSide ? '#0284c7' : '#38bdf8');
  px(ctx, x + 12, y + 14, w - 24, h - 28, '#bae6fd');

  // Carved marble balustrade boulders & rose planters along banks
  const piers: ReadonlyArray<[number, number, number, number, boolean]> = [
    [x + 1, y + 2, 10, 7, true],
    [x + w - 12, y + 4, 11, 8, false],
    [x - 1, y + 26, 9, 10, true],
    [x + w - 8, y + 30, 9, 9, false],
    [x + 1, y + 92, 9, 10, true],
    [x + w - 9, y + 98, 9, 11, false],
    [x + 2, y + h - 12, 11, 9, false],
    [x + w - 13, y + h - 10, 12, 8, true],
  ];
  for (const [bx, by, bw, bh, goldTrim] of piers) {
    px(ctx, bx, by, bw, bh, '#0f1f44');
    px(ctx, bx + 1, by + 1, bw - 2, bh - 2, '#cbd5e1');
    px(ctx, bx + 2, by + 1, bw - 4, 3, '#ffffff');
    if (goldTrim) px(ctx, bx + 2, by + bh - 3, Math.max(3, bw - 5), 1, '#fbbf24');
  }

  // Lily/fountain marble islands
  for (const [cx, cy, lit] of [
    [x + 13, y + 22, true],
    [x + w - 18, y + 36, false],
    [x + 12, y + 104, true],
    [x + w - 19, y + 118, false],
  ] as const) {
    drawPixelOval(ctx, cx + 3, cy + 3, 5, 3, '#0369a1');
    px(ctx, cx + 1, cy + 1, 5, 4, '#fdfcf7');
    px(ctx, cx + 2, cy + 1, 3, 2, lit ? '#fde047' : '#bae6fd');
  }

  // Arched White-Marble & Burnished Gold Bridge at y = 14..15
  const py = 14 * TILE_SIZE;
  const ph = 2 * TILE_SIZE;
  px(ctx, x - 3, py + ph - 1, w + 6, 4, 'rgba(56, 189, 248, 0.36)');
  px(ctx, x - 3, py + 3, w + 6, ph - 2, 'rgba(15, 31, 68, 0.30)');
  px(ctx, x - 2, py, w + 4, ph, '#0f1f44');
  px(ctx, x - 1, py + 2, w + 2, ph - 4, '#cbd5e1');
  for (let bx = x + 1; bx < x + w - 2; bx += 6) {
    const bw = Math.min(5, x + w - 2 - bx);
    px(ctx, bx, py + 4, bw, ph - 8, '#fdfcf7');
    px(ctx, bx, py + 5, bw, 2, '#ffffff');
    px(ctx, bx, py + ph - 6, bw, 1, '#94a3b8');
  }
  px(ctx, x + 2, py + 13, w - 4, 6, '#1e40af');
  px(ctx, x + 4, py + 14, w - 8, 4, '#38bdf8');
  // Marble balustrades & gold finials
  px(ctx, x - 3, py - 1, w + 6, 4, '#0f1f44');
  px(ctx, x - 2, py, w + 4, 2, '#fdfcf7');
  px(ctx, x - 2, py + 2, w + 4, 1, '#fbbf24');
  px(ctx, x - 3, py + ph - 3, w + 6, 4, '#0f1f44');
  px(ctx, x - 2, py + ph - 3, w + 4, 2, '#fdfcf7');
  px(ctx, x - 2, py + ph - 1, w + 4, 1, '#fbbf24');
  for (const postX of [x - 2, x + Math.floor(w / 2) - 2, x + w - 2] as const) {
    for (const postY of [py - 3, py + ph - 3] as const) {
      px(ctx, postX, postY, 4, 5, '#0f1f44');
      px(ctx, postX + 1, postY, 2, 2, '#fde047');
      px(ctx, postX + 1, postY + 2, 2, 2, '#ffffff');
    }
  }
}

function drawWingRoseUrnBase(ctx: CanvasRenderingContext2D, tx: number, ty: number): void {
  const cx = tx * TILE_SIZE + 8;
  const by = ty * TILE_SIZE + 12;
  px(ctx, cx - 9, by - 5, 18, 9, '#0f1f44');
  px(ctx, cx - 8, by - 4, 16, 7, '#cbd5e1');
  px(ctx, cx - 7, by - 3, 14, 3, '#fdfcf7');
  px(ctx, cx - 8, by - 2, 16, 1, '#fbbf24');
}

function buildSkywindBackgroundCanvas(): HTMLCanvasElement {
  const width = SKYWIND_COLS * TILE_SIZE; // 496
  const height = SKYWIND_ROWS * TILE_SIZE; // 448
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 1. Sunlit Pearl-Alabaster Marble Floor Slabs across Main Hall (y = 3..26)
  const marbleTones = ['#fdfcf7', '#f1f5f9', '#e8eef8', '#eef3fb'];
  for (let py = 3 * TILE_SIZE; py < (SKYWIND_ROWS - 1) * TILE_SIZE; py += 8) {
    const rowIdx = Math.floor(py / 8);
    const stagger = (rowIdx % 2) * 8;
    for (let rawX = TILE_SIZE - stagger; rawX < width - TILE_SIZE; rawX += 16) {
      const boardX = Math.max(TILE_SIZE, rawX);
      const boardW = Math.min(width - TILE_SIZE, rawX + 16) - boardX;
      if (boardW <= 0) continue;
      const tone = marbleTones[((boardX >> 3) * 3 + rowIdx * 5) % marbleTones.length];
      px(ctx, boardX, py, boardW, 8, tone);
      px(ctx, boardX + 1, py + 1, Math.max(1, boardW - 2), 1, '#ffffff');
      px(ctx, boardX, py + 7, boardW, 1, '#cbd5e1');
      px(ctx, boardX + boardW - 1, py, 1, 7, '#dce6f5');
    }
  }

  // 2. Celestial Inlaid Marble Floor Bays & Royal Sapphire Wing Alcoves
  drawCelestialInlayBay(ctx, 4, 21, 8, 5, '#1d4ed8', '#fbbf24');
  drawCelestialInlayBay(ctx, 19, 21, 8, 5, '#1d4ed8', '#fbbf24');
  drawWingMarbleAlcove(ctx, 1, 11, 4, 8, '#1e3a8a', '#fbbf24');
  drawWingMarbleAlcove(ctx, 26, 11, 4, 8, '#1e40af', '#fbbf24');
  drawCelestialInlayBay(ctx, 4, 3, 4, 6, '#0284c7', '#fbbf24');
  drawCelestialInlayBay(ctx, 23, 3, 4, 6, '#1d4ed8', '#fbbf24');

  // Ivory Marble Stepping Paths flanking Twin Azure Mirror Canals
  drawMarbleSteppingPath(ctx, 5, 11, 1, 9);
  drawMarbleSteppingPath(ctx, 9, 11, 2, 9);
  drawMarbleSteppingPath(ctx, 20, 11, 2, 9);
  drawMarbleSteppingPath(ctx, 25, 11, 1, 9);

  // Split Royal Cobalt-Sapphire & Gold Ceremonial Runner — BROKEN around Center Wind-Rose Fountain (12..16)!
  const drawCarpetSpan = (yStartTile: number, yEndExclusive: number, capTop: boolean, capBottom: boolean) => {
    const cy = yStartTile * TILE_SIZE;
    const ch = (yEndExclusive - yStartTile) * TILE_SIZE;
    const cx = 14 * TILE_SIZE + 2;
    const cw = 3 * TILE_SIZE - 4;
    px(ctx, cx - 1, cy, cw + 2, ch, '#0f1f44');
    px(ctx, cx, cy, cw, ch, '#fbbf24');
    px(ctx, cx + 1, cy, 1, ch, '#fef08a');
    px(ctx, cx + cw - 2, cy, 1, ch, '#fef08a');
    px(ctx, cx + 3, cy, cw - 6, ch, '#1e3a8a');
    px(ctx, cx + 6, cy, cw - 12, ch, '#2563eb');
    if (capTop) {
      px(ctx, cx, cy, cw, 3, '#fde047');
      px(ctx, cx + 2, cy + 3, cw - 4, 2, '#0f1f44');
    }
    if (capBottom) {
      px(ctx, cx, cy + ch - 3, cw, 3, '#fde047');
      px(ctx, cx + 2, cy + ch - 5, cw - 4, 2, '#0f1f44');
    }
    for (let dy = cy + 12; dy < cy + ch - 8; dy += 16) {
      px(ctx, 15 * TILE_SIZE + 7, dy - 1, 2, 6, 'rgba(253, 224, 71, 0.72)');
      px(ctx, 15 * TILE_SIZE + 5, dy + 1, 6, 2, 'rgba(253, 224, 71, 0.72)');
    }
  };
  drawCarpetSpan(5, 12, true, true);
  drawCarpetSpan(17, 27, true, false);

  // Open Center Carved White-Marble & Gold Wind-Rose Compass Fountain Rotunda (13..17, 12..16)
  const rotCx = Math.round(15.5 * TILE_SIZE);
  const rotCy = Math.round(14.5 * TILE_SIZE);
  drawPixelOval(ctx, rotCx, rotCy, 42, 42, '#0f1f44');
  drawPixelOval(ctx, rotCx, rotCy, 40, 40, '#fbbf24');
  drawPixelOval(ctx, rotCx, rotCy, 38, 38, '#fdfcf7');
  drawPixelOval(ctx, rotCx, rotCy, 32, 32, '#1e40af');
  drawPixelOval(ctx, rotCx, rotCy, 30, 30, '#38bdf8');
  drawPixelOval(ctx, rotCx, rotCy, 27, 27, '#f8fafc');
  drawPixelOval(ctx, rotCx, rotCy, 21, 21, '#1d4ed8');
  drawPixelOval(ctx, rotCx, rotCy, 19, 19, '#e0f2fe');
  for (let d = 14; d <= 36; d += 2) {
    px(ctx, rotCx - 1, rotCy - d, 2, 2, '#d97706');
    px(ctx, rotCx - 1, rotCy + d - 1, 2, 2, '#d97706');
    px(ctx, rotCx - d, rotCy - 1, 2, 2, '#d97706');
    px(ctx, rotCx + d - 1, rotCy - 1, 2, 2, '#d97706');
  }
  for (const [rx, ry] of [
    [rotCx - 2, rotCy - 33],
    [rotCx - 2, rotCy + 29],
    [rotCx - 33, rotCy - 2],
    [rotCx + 29, rotCy - 2],
  ] as const) {
    px(ctx, rx, ry, 4, 4, '#fde047');
  }
  drawPixelOval(ctx, rotCx, rotCy, 16, 16, '#0f1f44');
  drawPixelOval(ctx, rotCx, rotCy, 14, 14, '#cbd5e1');
  drawPixelOval(ctx, rotCx, rotCy, 12, 12, '#fdfcf7');
  drawPixelOval(ctx, rotCx, rotCy, 10, 10, '#0284c7');
  drawPixelOval(ctx, rotCx, rotCy, 8, 8, '#38bdf8');
  drawPixelOval(ctx, rotCx, rotCy, 4, 4, '#0f1f44');
  px(ctx, rotCx - 3, rotCy - 3, 6, 6, '#bae6fd');

  // 3. Zone 4 — Elevated Sunlit Ivory & Royal-Sapphire Sovereign Terrace (9..21, 3..6), Risers & Stairs
  px(ctx, 9 * TILE_SIZE, 3 * TILE_SIZE, 13 * TILE_SIZE, 4 * TILE_SIZE, '#0f1f44');
  px(ctx, 9 * TILE_SIZE + 2, 3 * TILE_SIZE + 2, 13 * TILE_SIZE - 4, 4 * TILE_SIZE - 4, '#fbbf24');
  px(ctx, 9 * TILE_SIZE + 3, 3 * TILE_SIZE + 3, 13 * TILE_SIZE - 6, 4 * TILE_SIZE - 6, '#ffffff');
  px(ctx, 9 * TILE_SIZE + 4, 3 * TILE_SIZE + 4, 13 * TILE_SIZE - 8, 4 * TILE_SIZE - 8, '#eff6ff');
  for (let ty = 3; ty <= 6; ty++) {
    for (let tx = 9; tx <= 21; tx++) {
      const sx = tx * TILE_SIZE + (tx === 9 ? 4 : 0);
      const sy = ty * TILE_SIZE + (ty === 3 ? 4 : 0);
      const sw = TILE_SIZE - (tx === 9 ? 4 : 0) - (tx === 21 ? 4 : 0);
      const sh = TILE_SIZE - (ty === 3 ? 4 : 0) - (ty === 6 ? 4 : 0);
      const alt = (tx + ty) % 2 === 0;
      px(ctx, sx, sy, sw, sh, alt ? '#ffffff' : '#dbeafe');
      px(ctx, sx, sy + sh - 1, sw, 1, '#bfdbfe');
      px(ctx, sx + sw - 1, sy, 1, sh, '#bfdbfe');
    }
  }
  for (const rwx of [8, 22] as const) {
    px(ctx, rwx * TILE_SIZE + 2, 3 * TILE_SIZE, 12, 6 * TILE_SIZE, '#0f1f44');
    px(ctx, rwx * TILE_SIZE + 4, 3 * TILE_SIZE, 8, 6 * TILE_SIZE - 2, '#fdfcf7');
    px(ctx, rwx * TILE_SIZE + 3, 3 * TILE_SIZE, 10, 3, '#fbbf24');
  }
  for (const bx of [9, 18] as const) {
    px(ctx, bx * TILE_SIZE, 7 * TILE_SIZE, 4 * TILE_SIZE, 14, '#0f1f44');
    px(ctx, bx * TILE_SIZE, 7 * TILE_SIZE + 2, 4 * TILE_SIZE, 8, '#fdfcf7');
    px(ctx, bx * TILE_SIZE, 7 * TILE_SIZE + 1, 4 * TILE_SIZE, 2, '#fbbf24');
    for (let pxR = 4; pxR < 4 * TILE_SIZE; pxR += 8) {
      px(ctx, bx * TILE_SIZE + pxR, 7 * TILE_SIZE + 10, 4, 4, '#cbd5e1');
    }
    px(ctx, bx * TILE_SIZE, 8 * TILE_SIZE, 4 * TILE_SIZE, TILE_SIZE, '#cbd5e1');
    px(ctx, bx * TILE_SIZE, 8 * TILE_SIZE + 2, 4 * TILE_SIZE, 6, '#e2e8f0');
    px(ctx, bx * TILE_SIZE, 8 * TILE_SIZE + 9, 4 * TILE_SIZE, 7, '#0f1f44');
    for (let ax = 6; ax < 4 * TILE_SIZE - 6; ax += 12) {
      px(ctx, bx * TILE_SIZE + ax, 8 * TILE_SIZE + 4, 6, 9, '#0f1f44');
      px(ctx, bx * TILE_SIZE + ax + 1, 8 * TILE_SIZE + 5, 4, 6, '#2563eb');
    }
    px(ctx, bx * TILE_SIZE, 9 * TILE_SIZE, 4 * TILE_SIZE, 7, 'rgba(15, 31, 68, 0.25)');
  }
  const stairX = 13 * TILE_SIZE;
  const stairW = 5 * TILE_SIZE;
  for (let step = 0; step < 6; step++) {
    const sy = 7 * TILE_SIZE + step * 8;
    px(ctx, stairX, sy, stairW, 7, step % 2 === 0 ? '#fdfcf7' : '#e2e8f0');
    px(ctx, stairX, sy, stairW, 1, '#ffffff');
    px(ctx, stairX, sy + 6, stairW, 2, '#94a3b8');
  }
  for (let step = 0; step < 6; step++) {
    const sy = 7 * TILE_SIZE + step * 8;
    px(ctx, 14 * TILE_SIZE + 2, sy, 3 * TILE_SIZE - 4, 7, '#1e3a8a');
    px(ctx, 14 * TILE_SIZE + 5, sy, 3 * TILE_SIZE - 10, 7, '#2563eb');
    px(ctx, 14 * TILE_SIZE + 2, sy + 7, 3 * TILE_SIZE - 4, 1, '#0f1f44');
  }
  for (const rx of [stairX - 3, stairX + stairW] as const) {
    px(ctx, rx, 7 * TILE_SIZE, 3, 3 * TILE_SIZE, '#cbd5e1');
    px(ctx, rx, 7 * TILE_SIZE - 2, 3, 3, '#fbbf24');
    px(ctx, rx, 10 * TILE_SIZE - 2, 3, 3, '#fbbf24');
  }

  // 4. North Celestial Marble Wall (y = 0..2, x = 4..26) + Sky-Dome Oculus + Winged Ivory-Gold Throne
  px(ctx, 4 * TILE_SIZE, 0, 23 * TILE_SIZE, 3 * TILE_SIZE, '#f1f5f9');
  px(ctx, 4 * TILE_SIZE, 0, 23 * TILE_SIZE, 6, '#0f1f44');
  px(ctx, 4 * TILE_SIZE + 2, 2, 23 * TILE_SIZE - 4, 3, '#fbbf24');
  px(ctx, 4 * TILE_SIZE, 3 * TILE_SIZE - 8, 23 * TILE_SIZE, 8, '#1e3a8a');
  px(ctx, 4 * TILE_SIZE, 3 * TILE_SIZE - 8, 23 * TILE_SIZE, 2, '#fbbf24');
  drawCelestialArchWindow(ctx, 5, 4);
  drawCelestialArchWindow(ctx, 22, 4);

  for (const colX of [4, 9, 12, 18, 21, 26] as const) {
    const px0 = colX * TILE_SIZE + 4;
    px(ctx, px0, 6, 8, 3 * TILE_SIZE - 7, '#0f1f44');
    px(ctx, px0 + 1, 6, 6, 3 * TILE_SIZE - 8, '#fdfcf7');
    px(ctx, px0 + 2, 6, 2, 3 * TILE_SIZE - 9, '#ffffff');
    px(ctx, px0, 9, 8, 2, '#fbbf24');
  }

  drawStaticSkyOculusFrame(ctx, Math.round(15.5 * TILE_SIZE), 25);

  const signW = 92;
  const signX = Math.round(15.5 * TILE_SIZE - signW / 2);
  px(ctx, signX - 1, 1, signW + 2, 12, '#0f1f44');
  px(ctx, signX, 2, signW, 10, '#fbbf24');
  px(ctx, signX + 2, 3, signW - 4, 8, '#1e3a8a');
  for (const bx of [signX + 4, signX + signW - 7] as const) px(ctx, bx, 5, 3, 3, '#38bdf8');
  drawPixelText(ctx, 'SKYWIND', Math.floor(15.5 * TILE_SIZE), 4, '#ffffff', 1, 'center');

  // Royal Sapphire Velvet Sovereign Rug & Golden Sunburst Halo Ring behind Vortexdramon X (13..17, 3..6)
  {
    const rugCx = Math.round(15.5 * TILE_SIZE);
    const rugCy = Math.round(5.05 * TILE_SIZE);
    px(ctx, 13 * TILE_SIZE + 4, 3 * TILE_SIZE + 6, 5 * TILE_SIZE - 8, 3 * TILE_SIZE - 10, '#0f1f44');
    px(ctx, 13 * TILE_SIZE + 5, 3 * TILE_SIZE + 7, 5 * TILE_SIZE - 10, 3 * TILE_SIZE - 12, '#fbbf24');
    px(ctx, 13 * TILE_SIZE + 7, 3 * TILE_SIZE + 9, 5 * TILE_SIZE - 14, 3 * TILE_SIZE - 16, '#172554');
    px(ctx, 13 * TILE_SIZE + 9, 3 * TILE_SIZE + 11, 5 * TILE_SIZE - 18, 3 * TILE_SIZE - 20, '#1e3a8a');
    drawPixelOval(ctx, rugCx, rugCy, 24, 15, '#0f1f44');
    drawPixelOval(ctx, rugCx, rugCy, 22, 13, '#d97706');
    drawPixelOval(ctx, rugCx, rugCy, 20, 11, '#1e40af');
    drawPixelOval(ctx, rugCx, rugCy, 15, 8, '#172554');
    px(ctx, rugCx - 1, rugCy - 12, 2, 24, '#fbbf24');
    px(ctx, rugCx - 18, rugCy - 1, 36, 2, '#fbbf24');
  }

  // Sovereign Winged Ivory-Marble & Sapphire Throne (13..17, 4..5)
  px(ctx, 14 * TILE_SIZE - 4, 4 * TILE_SIZE + 6, 3 * TILE_SIZE + 8, 2 * TILE_SIZE - 5, 'rgba(15, 31, 68, 0.30)');
  px(ctx, 14 * TILE_SIZE - 4, 5 * TILE_SIZE - 5, 3 * TILE_SIZE + 8, 20, '#0f1f44');
  px(ctx, 14 * TILE_SIZE - 2, 5 * TILE_SIZE - 3, 3 * TILE_SIZE + 4, 16, '#1e3a8a');
  px(ctx, 14 * TILE_SIZE, 5 * TILE_SIZE - 1, 3 * TILE_SIZE, 13, '#2563eb');
  px(ctx, 14 * TILE_SIZE - 2, 5 * TILE_SIZE + 12, 3 * TILE_SIZE + 4, 2, '#fbbf24');

  const throneCx = Math.round(15.5 * TILE_SIZE);
  // Compacted Winged Ivory-Marble Plumes & Royal Gold Pinions so Sky-Oculus remains crisp & unobstructed
  drawMarblePinnacleShape(ctx, throneCx - 15, 5 * TILE_SIZE + 6, 6, 23, -5, '#fdfcf7', '#cbd5e1', '#0f1f44', '#fbbf24');
  drawMarblePinnacleShape(ctx, throneCx + 15, 5 * TILE_SIZE + 6, 6, 23, 5, '#fdfcf7', '#cbd5e1', '#0f1f44', '#fbbf24');
  drawMarblePinnacleShape(ctx, throneCx - 9, 5 * TILE_SIZE + 4, 5, 18, -2, '#3b82f6', '#1e40af', '#0f1f44', '#fde047');
  drawMarblePinnacleShape(ctx, throneCx + 9, 5 * TILE_SIZE + 4, 5, 18, 2, '#3b82f6', '#1e40af', '#0f1f44', '#fde047');
  drawMarblePinnacleShape(ctx, throneCx, 5 * TILE_SIZE + 9, 11, 29, 0, '#fdfcf7', '#cbd5e1', '#0f1f44', '#fbbf24');
  drawMarblePinnacleShape(ctx, throneCx, 5 * TILE_SIZE + 8, 7, 22, 0, '#2563eb', '#1e3a8a', '#fbbf24', '#ffffff');
  px(ctx, throneCx - 6, 4 * TILE_SIZE + 14, 12, 9, '#0f1f44');
  px(ctx, throneCx - 5, 4 * TILE_SIZE + 15, 10, 7, '#1e3a8a');
  px(ctx, throneCx - 3, 4 * TILE_SIZE + 16, 6, 5, '#38bdf8');
  px(ctx, throneCx - 2, 4 * TILE_SIZE + 17, 4, 3, '#ffffff');
  px(ctx, throneCx - 1, 4 * TILE_SIZE + 10, 2, 4, '#fde047');
  // Gilded armrest & cobalt velvet throne cushion
  px(ctx, 15 * TILE_SIZE, 5 * TILE_SIZE + 6, TILE_SIZE, 6, '#1e3a8a');
  px(ctx, 15 * TILE_SIZE + 2, 5 * TILE_SIZE + 7, TILE_SIZE - 4, 4, '#38bdf8');
  px(ctx, 15 * TILE_SIZE - 3, 5 * TILE_SIZE + 3, 4, 9, '#fbbf24');
  px(ctx, 16 * TILE_SIZE - 1, 5 * TILE_SIZE + 3, 4, 9, '#fbbf24');
  px(ctx, 15 * TILE_SIZE - 2, 5 * TILE_SIZE + 1, 2, 3, '#ffffff');
  px(ctx, 16 * TILE_SIZE, 5 * TILE_SIZE + 1, 2, 3, '#ffffff');

  // Flanking Blue-Rose Marble Urn Pedestals (12, 4) & (18, 4)
  for (const bx of [12, 18] as const) {
    const gx = bx * TILE_SIZE + 2;
    const gy = 4 * TILE_SIZE;
    px(ctx, gx, gy + 2, 12, 12, '#0f1f44');
    px(ctx, gx + 1, gy + 3, 10, 10, '#fdfcf7');
    px(ctx, gx + 2, gy + 4, 8, 8, '#15803d');
    px(ctx, gx + 3, gy + 4, 3, 3, '#ffffff');
    px(ctx, gx + 6, gy + 5, 3, 3, '#2563eb');
    px(ctx, gx - 1, gy, 14, 3, '#fbbf24');
  }

  // NW Celestial Observatory Room (x=4..7, y=3..8)
  for (let x = 4; x <= 7; x++) {
    const sx = x * TILE_SIZE + 1;
    const sy = 3 * TILE_SIZE + 1;
    px(ctx, sx, sy, 14, 14, '#0f1f44');
    px(ctx, sx + 1, sy + 2, 12, 10, '#fdfcf7');
    px(ctx, sx + 2, sy + 1, 10, 2, '#fbbf24');
    px(ctx, sx + 2, sy + 3, 3, 4, '#1e40af');
    px(ctx, sx + 6, sy + 3, 3, 4, '#0284c7');
    px(ctx, sx + 10, sy + 3, 2, 4, '#fbbf24');
    px(ctx, sx + 2, sy + 8, 10, 3, '#cbd5e1');
    px(ctx, sx + 3, sy + 9, 2, 1, '#38bdf8');
    px(ctx, sx + 8, sy + 9, 2, 1, '#fde047');
  }
  for (const cx0 of [4, 7] as const) {
    const x0 = cx0 * TILE_SIZE + 3;
    const y0 = 5 * TILE_SIZE + 2;
    px(ctx, x0, y0, 10, 11, '#0f1f44');
    px(ctx, x0 + 1, y0 + 1, 8, 4, '#fdfcf7');
    px(ctx, x0 + 2, y0 + 5, 6, 5, '#1e3a8a');
    px(ctx, x0 + 3, y0 + 6, 4, 3, '#fde047');
  }
  // Golden Sky-Orrery Table (5..6, 5)
  px(ctx, 5 * TILE_SIZE + 2, 5 * TILE_SIZE + 2, 2 * TILE_SIZE - 4, 12, '#0f1f44');
  px(ctx, 5 * TILE_SIZE + 3, 5 * TILE_SIZE + 3, 2 * TILE_SIZE - 6, 9, '#1e3a8a');
  drawPixelOval(ctx, 6 * TILE_SIZE, 5 * TILE_SIZE + 7, 7, 4, '#fbbf24');
  drawPixelOval(ctx, 6 * TILE_SIZE, 5 * TILE_SIZE + 7, 4, 2, '#38bdf8');
  px(ctx, 6 * TILE_SIZE - 1, 5 * TILE_SIZE + 6, 2, 2, '#ffffff');
  // Standing Rose Urn at (4, 7)
  {
    const tx0 = 4 * TILE_SIZE + 2;
    const ty0 = 7 * TILE_SIZE + 1;
    px(ctx, tx0 + 2, ty0 + 8, 8, 6, '#fdfcf7');
    px(ctx, tx0 + 1, ty0 + 5, 10, 4, '#cbd5e1');
    px(ctx, tx0 + 2, ty0 + 2, 8, 4, '#15803d');
    px(ctx, tx0 + 3, ty0 + 1, 3, 3, '#ffffff');
    px(ctx, tx0 + 6, ty0 + 2, 3, 3, '#2563eb');
  }

  // NE Sky-Knight Trophy & Banner Room (x=23..26, y=3..8)
  for (const ax of [23, 26] as const) {
    const sx = ax * TILE_SIZE + 2;
    const sy = 3 * TILE_SIZE + 1;
    px(ctx, sx + 2, sy + 1, 8, 13, '#0f1f44');
    px(ctx, sx + 1, sy, 2, 3, '#fbbf24');
    px(ctx, sx + 9, sy, 2, 3, '#fbbf24');
    px(ctx, sx + 3, sy + 2, 6, 5, '#fdfcf7');
    px(ctx, sx + 2, sy + 6, 8, 3, '#1d4ed8');
    px(ctx, sx + 2, sy + 9, 8, 4, '#1e3a8a');
  }
  px(ctx, 24 * TILE_SIZE + 2, 3 * TILE_SIZE + 1, 2 * TILE_SIZE - 4, 14, '#0f1f44');
  px(ctx, 24 * TILE_SIZE + 3, 3 * TILE_SIZE + 2, 2 * TILE_SIZE - 6, 12, '#cbd5e1');
  for (const scx of [24 * TILE_SIZE + 8, 25 * TILE_SIZE + 8] as const) {
    drawPixelOval(ctx, scx, 3 * TILE_SIZE + 8, 5, 5, '#fbbf24');
    drawPixelOval(ctx, scx, 3 * TILE_SIZE + 8, 3, 3, '#1d4ed8');
    px(ctx, scx - 1, 3 * TILE_SIZE + 7, 2, 2, '#ffffff');
  }
  px(ctx, 24 * TILE_SIZE + 15, 3 * TILE_SIZE + 3, 2, 10, '#fde047');
  // Trophy Display Table (24..25, 5) + Heraldic Sky Standard (26, 7)
  px(ctx, 24 * TILE_SIZE + 2, 5 * TILE_SIZE + 2, 2 * TILE_SIZE - 4, 13, '#0f1f44');
  px(ctx, 24 * TILE_SIZE + 3, 5 * TILE_SIZE + 3, 2 * TILE_SIZE - 6, 10, '#fdfcf7');
  px(ctx, 24 * TILE_SIZE + 5, 5 * TILE_SIZE + 5, 10, 6, '#1e40af');
  px(ctx, 24 * TILE_SIZE + 6, 5 * TILE_SIZE + 6, 8, 3, '#38bdf8');
  px(ctx, 25 * TILE_SIZE + 4, 5 * TILE_SIZE + 5, 8, 5, '#fbbf24');
  px(ctx, 26 * TILE_SIZE + 5, 7 * TILE_SIZE + 1, 6, 13, '#1e3a8a');
  px(ctx, 26 * TILE_SIZE + 6, 7 * TILE_SIZE + 2, 4, 8, '#3b82f6');
  px(ctx, 26 * TILE_SIZE + 7, 7 * TILE_SIZE + 4, 2, 3, '#fde047');

  // Ivory Marble Arch Jambs at Upper Chamber Doors (y = 9)
  for (const fxStart of [4, 23] as const) {
    const fx = fxStart * TILE_SIZE;
    const fy = 9 * TILE_SIZE - 2;
    px(ctx, fx, fy, 4 * TILE_SIZE, 5, '#0f1f44');
    px(ctx, fx + 1, fy + 1, 4 * TILE_SIZE - 2, 3, '#fdfcf7');
    px(ctx, fx + 2, fy + 1, 4 * TILE_SIZE - 4, 1, '#fbbf24');
    px(ctx, fx + 1, fy - 4, 8, 8, '#cbd5e1');
    px(ctx, fx + 2, fy - 3, 6, 3, '#fbbf24');
    px(ctx, fx + 4 * TILE_SIZE - 9, fy - 4, 8, 8, '#cbd5e1');
    px(ctx, fx + 4 * TILE_SIZE - 8, fy - 3, 6, 3, '#fbbf24');
  }

  // 5. Cutaway Corners & Celestial Marble Perimeter Walls
  drawCornerCutawayFrame(ctx);

  for (const [nx, nw] of [
    [1, 4],
    [26, 4],
  ] as const) {
    px(ctx, nx * TILE_SIZE, 20 * TILE_SIZE + 2, nw * TILE_SIZE, 14, '#0f1f44');
    px(ctx, nx * TILE_SIZE + 1, 20 * TILE_SIZE + 3, nw * TILE_SIZE - 2, 10, '#fdfcf7');
    px(ctx, nx * TILE_SIZE + 2, 20 * TILE_SIZE, nw * TILE_SIZE - 4, 4, '#2563eb');
    px(ctx, nx * TILE_SIZE + 2, 20 * TILE_SIZE + 3, nw * TILE_SIZE - 4, 1, '#fbbf24');
  }

  // 6. Twin Azure Mirror Canals with Marble Bridges + Wing Star Banners & Rose Urn Bases
  drawAzureMirrorCanalWithBridge(ctx, 6, false);
  drawAzureMirrorCanalWithBridge(ctx, 22, true);
  drawSkywindWingBanner(ctx, 1, 12, false);
  drawSkywindWingBanner(ctx, 29, 12, true);

  for (const [gx, trimCol] of [
    [3, '#38bdf8'],
    [27, '#fde047'],
  ] as const) {
    const dx = gx * TILE_SIZE - 4;
    const dy = 14 * TILE_SIZE + 5;
    px(ctx, dx + 1, dy + 2, 24, 12, 'rgba(15, 31, 68, 0.30)');
    px(ctx, dx, dy, 24, 12, '#0f1f44');
    px(ctx, dx + 1, dy + 1, 22, 10, '#fdfcf7');
    px(ctx, dx + 2, dy + 2, 20, 8, '#1e40af');
    px(ctx, dx + 2, dy + 8, 20, 1, trimCol);
    px(ctx, dx + 20, dy + 6, 3, 3, '#fde047');
  }
  for (const [tx, ty] of [
    [2, 11],
    [2, 18],
    [28, 11],
    [28, 18],
  ] as const) {
    drawWingRoseUrnBase(ctx, tx, ty);
  }

  // 7. Monumental Marble Pillar Plinths & Cast Shadows
  for (const [pxTile, pyTile] of PILLAR_POSITIONS) {
    const bx = pxTile * TILE_SIZE;
    const by = pyTile * TILE_SIZE;
    for (let s = 0; s < 14; s++) {
      px(ctx, bx + 4 + s, by + 6 - Math.floor(s * 0.4), 8, 4, 'rgba(15, 31, 68, 0.16)');
    }
    px(ctx, bx, by + 4, TILE_SIZE, 11, '#0f1f44');
    px(ctx, bx + 1, by + 5, TILE_SIZE - 2, 9, '#fdfcf7');
    px(ctx, bx + 2, by + 6, TILE_SIZE - 4, 6, '#1e40af');
    px(ctx, bx + 3, by + 7, TILE_SIZE - 6, 4, '#fbbf24');
  }

  // 8. Portico Foyer Celestial Props
  // Left (5..7, 22..23): Golden Wind-Vane Oracle Armillary Stele
  {
    const ex0 = 5 * TILE_SIZE + 2;
    const ey0 = 22 * TILE_SIZE + 1;
    px(ctx, ex0 + 2, ey0 + 27, 40, 4, 'rgba(15, 31, 68, 0.25)');
    px(ctx, ex0, ey0 + 2, 44, 27, '#0f1f44');
    px(ctx, ex0 + 2, ey0 + 4, 40, 23, '#fdfcf7');
    px(ctx, ex0 - 1, ey0 + 1, 46, 4, '#1e3a8a');
    px(ctx, ex0 + 1, ey0 + 2, 42, 2, '#fbbf24');
    px(ctx, ex0 + 18, ey0 - 2, 8, 3, '#38bdf8');
    px(ctx, ex0 + 4, ey0 + 6, 36, 12, '#0f1f44');
    px(ctx, ex0 + 5, ey0 + 7, 34, 10, '#1e40af');
    px(ctx, ex0 + 10, ey0 + 10, 6, 2, '#38bdf8');
    px(ctx, ex0 + 19, ey0 + 9, 6, 4, '#fde047');
    px(ctx, ex0 + 28, ey0 + 11, 6, 2, '#38bdf8');
    px(ctx, ex0 + 5, ey0 + 20, 34, 5, '#e2e8f0');
    px(ctx, ex0 + 7, ey0 + 21, 7, 3, '#1d4ed8');
    px(ctx, ex0 + 18, ey0 + 21, 7, 3, '#fbbf24');
    px(ctx, ex0 + 29, ey0 + 21, 7, 3, '#38bdf8');
  }
  // Center-Left (9..11, 24..25): 4-Seal Sky Chronicle Marble Lectern
  {
    const cx = 9 * TILE_SIZE + 2;
    const cy = 24 * TILE_SIZE + 2;
    px(ctx, cx + 2, cy + 26, 40, 4, 'rgba(15, 31, 68, 0.25)');
    px(ctx, cx, cy, 44, 28, '#0f1f44');
    px(ctx, cx + 2, cy + 2, 40, 24, '#1e3a8a');
    px(ctx, cx + 2, cy + 2, 40, 2, '#fbbf24');
    px(ctx, cx + 5, cy + 6, 15, 13, '#fdfcf7');
    px(ctx, cx + 24, cy + 6, 15, 13, '#e0f2fe');
  }
  // Right (23..25, 22..23): Grand Golden-Arched Aeolian Celestial Wind-Harp!
  {
    const bx = 23 * TILE_SIZE + 2;
    const by = 22 * TILE_SIZE + 1;
    px(ctx, bx + 2, by + 27, 40, 4, 'rgba(15, 31, 68, 0.25)');
    px(ctx, bx, by + 18, 44, 10, '#0f1f44');
    px(ctx, bx + 2, by + 19, 40, 8, '#fdfcf7');
    px(ctx, bx + 3, by + 19, 38, 2, '#fbbf24');
    // Ornate Swan-Neck Golden Harp Pillar & Crown Arch
    px(ctx, bx + 4, by + 1, 5, 19, '#0f1f44');
    px(ctx, bx + 5, by + 2, 3, 17, '#fbbf24');
    px(ctx, bx + 35, by + 4, 5, 16, '#0f1f44');
    px(ctx, bx + 36, by + 5, 3, 14, '#fbbf24');
    px(ctx, bx + 7, by + 1, 30, 5, '#d97706');
    px(ctx, bx + 9, by + 2, 26, 3, '#fde047');
    // Shimmering Blue-Gold Harp Strings
    for (let s = 0; s < 5; s++) {
      const sx = bx + 11 + s * 5;
      px(ctx, sx, by + 6, 1, 13, s % 2 === 0 ? '#38bdf8' : '#fef08a');
    }
  }
  // SE Carved Blue-Rose Urn Stand (21, 24)
  {
    const sx = 21 * TILE_SIZE + 1;
    const sy = 24 * TILE_SIZE + 2;
    px(ctx, sx + 1, sy + 6, 12, 8, '#0f1f44');
    px(ctx, sx + 2, sy + 7, 10, 6, '#fdfcf7');
    px(ctx, sx + 3, sy + 7, 8, 2, '#fbbf24');
    px(ctx, sx + 3, sy + 3, 8, 4, '#15803d');
    px(ctx, sx + 4, sy + 1, 3, 3, '#ffffff');
    px(ctx, sx + 7, sy + 2, 3, 3, '#2563eb');
  }
  // Compass-Star Floor Medallions & Marble Urns
  for (const [zx, zy, col] of [
    [5, 25, '#38bdf8'],
    [7, 25, '#38bdf8'],
    [23, 25, '#fbbf24'],
    [25, 25, '#fbbf24'],
  ] as const) {
    const px0 = zx * TILE_SIZE + 3;
    const py0 = zy * TILE_SIZE + 3;
    drawPixelOval(ctx, px0 + 5, py0 + 5, 5, 5, '#0f1f44');
    drawPixelOval(ctx, px0 + 5, py0 + 5, 4, 4, '#1e40af');
    drawPixelOval(ctx, px0 + 5, py0 + 5, 2, 2, col);
  }
  for (const [bx, by] of [
    [10, 4],
    [20, 4],
  ] as const) {
    const px0 = bx * TILE_SIZE + 2;
    const py0 = by * TILE_SIZE + 3;
    px(ctx, px0, py0 + 6, 12, 6, '#cbd5e1');
    px(ctx, px0 + 2, py0 + 2, 8, 5, '#fbbf24');
  }
  for (const [lx, ly] of [
    [12, 25],
    [18, 25],
    [4, 21],
    [26, 21],
    [8, 21],
    [22, 21],
  ] as const) {
    const sx = lx * TILE_SIZE + 2;
    const sy = ly * TILE_SIZE;
    px(ctx, sx + 2, sy + 10, 8, 4, '#cbd5e1');
    px(ctx, sx + 1, sy + 7, 10, 4, '#fdfcf7');
    px(ctx, sx + 2, sy + 2, 8, 5, '#15803d');
    px(ctx, sx + 3, sy + 1, 3, 3, '#ffffff');
    px(ctx, sx + 6, sy + 2, 3, 3, '#1d4ed8');
  }

  // Exit Mat (15, 27)
  const ex = 15 * TILE_SIZE;
  const ey = (SKYWIND_ROWS - 1) * TILE_SIZE;
  px(ctx, ex - 1, ey, TILE_SIZE + 2, TILE_SIZE, '#0f1f44');
  px(ctx, ex, ey + 1, TILE_SIZE, TILE_SIZE - 2, '#fbbf24');
  px(ctx, ex + 1, ey + 4, TILE_SIZE - 2, 10, '#1e3a8a');
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 7, '#ffffff', 1, 'center');

  return c;
}

export function renderSkywindScene(ctx: CanvasRenderingContext2D, tick: number): void {
  if (!cachedSkywindBg) {
    cachedSkywindBg = buildSkywindBackgroundCanvas();
  }
  ctx.drawImage(cachedSkywindBg, 0, 0);

  const sealSkywind = isCitadelSealUnlocked('zephyr-citadel');
  const sealObsidian = isCitadelSealUnlocked('inferno-citadel');
  const sealFrostspire = isCitadelSealUnlocked('frost-citadel');
  const sealCelestia = isCitadelSealUnlocked('celestia-citadel');
  const all4Seals = sealSkywind && sealObsidian && sealFrostspire && sealCelestia;
  const bob = Math.round(Math.sin(tick * 0.08) * 1.5);

  // 1. Live Celestial Sky-Dome Oculus Halo atop North Wall (15.5, 25px)
  const mx = Math.round(15.5 * TILE_SIZE);
  const my = 25;
  ctx.fillStyle = sealSkywind ? 'rgba(253, 224, 71, 0.36)' : 'rgba(56, 189, 248, 0.24)';
  ctx.beginPath();
  ctx.arc(mx, my, 11 + Math.sin(tick * 0.07) * 1.5, 0, Math.PI * 2);
  ctx.fill();
  if (all4Seals) {
    ctx.strokeStyle = Math.floor(tick / 12) % 2 === 0 ? 'rgba(253, 224, 71, 0.85)' : 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(mx, my, 17 + Math.sin(tick * 0.1) * 1.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = sealSkywind ? '#fef08a' : '#e0f2fe';
  ctx.beginPath();
  ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
  ctx.fill();
  px(ctx, mx - 2, my - 2, 4, 4, '#ffffff');

  // 2. Diagonal Sunlit Cerulean & Gold Sky Light Shafts across North Terrace
  const shimmer = 0.015 * Math.sin(tick * 0.035);
  const centerBoost = sealSkywind ? 0.035 : 0;
  const shafts: ReadonlyArray<{ x0: number; wTop: number; x1: number; y1: number; col: string }> = [
    { x0: 84, wTop: 14, x1: 144, y1: 112, col: `rgba(56, 189, 248, ${(0.075 + shimmer).toFixed(3)})` },
    { x0: 108, wTop: 13, x1: 168, y1: 112, col: `rgba(253, 224, 71, ${(0.055 - shimmer).toFixed(3)})` },
    { x0: mx - 13, wTop: 10, x1: mx + 12, y1: 110, col: `rgba(186, 230, 253, ${(0.08 + centerBoost + shimmer).toFixed(3)})` },
    { x0: mx + 6, wTop: 9, x1: mx + 33, y1: 108, col: `rgba(253, 224, 71, ${(0.065 + centerBoost - shimmer).toFixed(3)})` },
    { x0: 356, wTop: 14, x1: 400, y1: 108, col: `rgba(56, 189, 248, ${(0.07 + shimmer).toFixed(3)})` },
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
  drawPixelOval(ctx, 10.6 * TILE_SIZE, 6.2 * TILE_SIZE, 14, 5, 'rgba(56, 189, 248, 0.14)');
  drawPixelOval(ctx, 17.5 * TILE_SIZE, 6.1 * TILE_SIZE, 13, 5, 'rgba(253, 224, 71, 0.12)');
  drawPixelOval(ctx, 19.8 * TILE_SIZE, 6.2 * TILE_SIZE, 13, 5, 'rgba(56, 189, 248, 0.12)');

  // 3. Foyer 4-Seal Chronicle Live Gems (9..11, 24..25)
  const sealGems: ReadonlyArray<[boolean, string]> = [
    [sealObsidian, '#f97316'],
    [sealSkywind, '#2563eb'],
    [sealFrostspire, '#38bdf8'],
    [sealCelestia, '#fde047'],
  ];
  sealGems.forEach(([on, col], idx) => {
    const gx = 9 * TILE_SIZE + 8 + idx * 9;
    const gy = 24 * TILE_SIZE + 22;
    px(ctx, gx - 1, gy - 1, 6, 6, '#0f1f44');
    px(ctx, gx, gy, 4, 4, on ? col : '#475569');
    if (on && Math.floor(tick / 14 + idx) % 2 === 0) px(ctx, gx + 1, gy + 1, 1, 1, '#ffffff');
  });

  // 4. Animated Skywind Harpist NPC in SE Foyer (20, 24) holding Mini Azure Harp
  {
    const mx0 = 20 * TILE_SIZE + 3;
    const my0 = 24 * TILE_SIZE + 1 + Math.round(Math.sin(tick * 0.07) * 0.6);
    drawPixelOval(ctx, 20 * TILE_SIZE + 8, 24 * TILE_SIZE + 14, 5, 2, 'rgba(15, 31, 68, 0.28)');
    px(ctx, mx0 + 1, my0 + 8, 8, 5, '#ffffff'); // flowing white cantor robe
    px(ctx, mx0 + 2, my0 + 5, 6, 5, '#1e40af'); // cobalt sash tunic
    px(ctx, mx0 + 1, my0 + 4, 8, 2, '#fbbf24'); // gold mantle trim
    px(ctx, mx0 + 4, my0 + 6, 2, 2, '#fde047');
    px(ctx, mx0 + 3, my0 + 1, 4, 3, '#fde68a');
    px(ctx, mx0 + 2, my0 - 1, 6, 2, '#1e3a8a'); // sapphire cantor circlet
    // Golden hand lyre
    px(ctx, mx0 + 9, my0 + 2, 3, 7, '#fbbf24');
    px(ctx, mx0 + 10, my0 + 3, 1, 5, '#38bdf8');
  }

  // 5. Shimmering Sunlit Ripples & North Terrace Waterfall Sprays in Twin Aether Mirror Canals
  for (const [cxBase, phase] of [
    [7.5 * TILE_SIZE, 0],
    [23.5 * TILE_SIZE, 1.8],
  ] as const) {
    // North terrace waterfall cascades pouring into mirror canals
    const topY = 11 * TILE_SIZE + 6;
    for (let f = 0; f < 3; f++) {
      const fy = topY + ((tick * 0.7 + f * 4) % 9);
      px(ctx, cxBase - 6 + f * 5, Math.round(fy), 3, 3, '#e0f2fe');
    }
    const foamW = 10 + Math.round(Math.sin(tick * 0.12 + phase) * 2);
    px(ctx, cxBase - Math.round(foamW / 2), topY + 7, foamW, 2, 'rgba(255, 255, 255, 0.72)');

    for (let k = 0; k < 4; k++) {
      const cy = 12 * TILE_SIZE + k * 28 + Math.sin(tick * 0.028 + k + phase) * 3;
      const cx = cxBase + Math.cos(tick * 0.032 + k * 2) * 7;
      px(ctx, cx - 2, cy - 1, 5, 2, '#e0f2fe');
      px(ctx, cx, cy, 2, 1, '#ffffff');
    }
    const rp = (tick * 0.028 + phase * 0.2) % 1;
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.55 * (1 - rp)).toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cxBase, 16.5 * TILE_SIZE, 3 + rp * 7, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 5b. Live Orbiting Orrery (NW Observatory), Gleaming Blade & Fluttering Standard (NE Hall) + Floating Harp Notes (SE Foyer)
  {
    const orrCx = 6 * TILE_SIZE;
    const orrCy = 5 * TILE_SIZE + 7;
    for (let p = 0; p < 2; p++) {
      const ang = tick * 0.06 + p * Math.PI;
      px(ctx, orrCx + Math.cos(ang) * 9, orrCy + Math.sin(ang) * 5, 2, 2, p === 0 ? '#fde047' : '#38bdf8');
    }
    // NE Trophy blade glint + swaying royal pennant tip
    const bladeGlint = (tick * 0.8) % 14;
    px(ctx, 24 * TILE_SIZE + 5 + (bladeGlint % 9), 5 * TILE_SIZE + 7, 2, 2, '#ffffff');
    const stdWave = Math.round(Math.sin(tick * 0.09) * 1.4);
    px(ctx, 26 * TILE_SIZE + 5 + stdWave, 7 * TILE_SIZE + 2, 5, 3, '#38bdf8');
    // Rising Aeolian Harp musical notes (24.5, 22)
    for (let n = 0; n < 3; n++) {
      const age = (tick * 0.4 + n * 9) % 24;
      const nx = 24.4 * TILE_SIZE + Math.sin(tick * 0.08 + n * 2) * 6 + (n - 1) * 5;
      const ny = 22.2 * TILE_SIZE - age;
      px(ctx, nx, ny, 2, 3, n % 2 === 0 ? '#fde047' : '#7dd3fc');
      px(ctx, nx + 2, ny, 1, 1, '#ffffff');
    }
    // 4 Sweeping sunlit diagonal gale ribbons across central marble nave
    for (let w = 0; w < 4; w++) {
      const wx = ((tick * 1.15 + w * 96) % (SKYWIND_COLS * TILE_SIZE - 80)) + 40;
      const wy = 9 * TILE_SIZE + w * 54 + Math.sin(tick * 0.05 + w) * 6;
      px(ctx, wx, wy, 14, 1, w % 2 === 0 ? 'rgba(186, 230, 253, 0.45)' : 'rgba(253, 224, 71, 0.36)');
      px(ctx, wx + 4, wy + 2, 10, 1, 'rgba(255, 255, 255, 0.38)');
    }
  }

  // 6. Levitating Tempest Diamond Prism & Orbiting Wind-Sparks atop Central Wind-Rose Altar (15, 14)
  {
    const rotCx = 15.5 * TILE_SIZE;
    const rotCy = 14.5 * TILE_SIZE;
    const cy = rotCy - 3 + bob;
    const rp = (tick * 0.032) % 1;
    ctx.strokeStyle = `rgba(56, 189, 248, ${(0.58 * (1 - rp)).toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(rotCx, rotCy, 4 + rp * 8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = sealSkywind ? '#fde047' : '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(rotCx, cy - 8);
    ctx.lineTo(rotCx + 6, cy);
    ctx.lineTo(rotCx, cy + 8);
    ctx.lineTo(rotCx - 6, cy);
    ctx.closePath();
    ctx.fill();
    px(ctx, rotCx - 2, cy - 4, 3, 5, '#ffffff');
    for (let m = 0; m < 4; m++) {
      const a = tick * 0.055 + (m * Math.PI) / 2;
      px(ctx, rotCx + Math.cos(a) * 11, rotCy + Math.sin(a) * 6 - 1, 2, 2, m % 2 === 0 ? '#7dd3fc' : '#fde047');
    }
  }

  // 7. Crystal Wind-Prism Lamps (10,4 / 20,4) + Drifting White Feathers & Golden Breeze Motes
  for (const [fx, fy] of [
    [10 * TILE_SIZE + 8, 4 * TILE_SIZE + 2],
    [20 * TILE_SIZE + 8, 4 * TILE_SIZE + 2],
  ] as const) {
    const fl = Math.round(Math.sin(tick * 0.14 + fx) * 1.2);
    px(ctx, fx - 3, fy + fl - 2, 6, 5, '#38bdf8');
    px(ctx, fx - 2, fy + fl - 4, 4, 4, '#ffffff');
  }
  for (let i = 0; i < 24; i++) {
    const pxPos = ((i * 41 + tick * 0.35 + Math.sin(tick * 0.025 + i) * 14) % (SKYWIND_COLS * TILE_SIZE - 48)) + 24;
    const pyPos = 48 + ((i * 37 + Math.sin(tick * 0.03 + i) * 20) % ((SKYWIND_ROWS - 6) * TILE_SIZE));
    px(ctx, pxPos, pyPos, i % 3 === 0 ? 3 : 2, 1, i % 3 === 0 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(253, 224, 71, 0.72)');
  }

  // 8. Pulsing 4-Corner DS Selection Reticle on active station
  if (highlightedStationId && highlightUntilTick > 0) {
    highlightUntilTick -= 1;
    const hp = SKYWIND_PROPS.find((p) => p.id === highlightedStationId);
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

  // 9. Three Live Animated Skywind Guardians + Impulse Waves
  drawDigiInteriorGuardians(ctx, SKYWIND_GUARDIANS, tick);
  renderDigiWaves(ctx, 'digi-skywind', 15.5 * TILE_SIZE, 14.5 * TILE_SIZE);
}

/**
 * Overhead depth pass drawn AFTER character sprite:
 * - Tall 52px Fluted Ivory Corinthian Columns + Hanging Blue-Gold Compass-Star Banners
 * - Grand Ivory-Marble & Sapphire Pointed Archway at y = 20
 * - 4 Ornate Blue-White Rose Fountain Urns in wing corners
 * - Upper Observatory & Trophy Hall Ivory Arch Lintels at y = 9
 */
export function renderSkywindOverhead(ctx: CanvasRenderingContext2D, tick: number): void {
  // 1. Tall Fluted Ivory Corinthian Columns & Royal Blue-Gold Star Banners
  for (const [tx, ty, bannerCol] of PILLAR_POSITIONS) {
    const x = tx * TILE_SIZE + 2;
    const topY = ty * TILE_SIZE - 42;
    px(ctx, x, topY, 12, 52, '#0f1f44');
    px(ctx, x + 2, topY, 8, 52, '#fdfcf7');
    px(ctx, x + 3, topY + 2, 2, 48, '#ffffff');
    px(ctx, x - 2, topY - 2, 16, 4, '#d97706');
    px(ctx, x - 1, topY - 1, 14, 2, '#fde047');
    px(ctx, x + 1, ty * TILE_SIZE + 4, 10, 2, '#fbbf24');
    const bw = Math.round(Math.sin(tick * 0.05 + tx + ty) * 1.1);
    px(ctx, x + 2 + bw, topY + 6, 8, 26, '#0f1f44');
    px(ctx, x + 3 + bw, topY + 7, 6, 23, bannerCol);
    px(ctx, x + 5 + bw, topY + 12, 2, 6, '#fde047');
    px(ctx, x + 4 + bw, topY + 14, 4, 2, '#fde047');
    px(ctx, x + 5 + bw, topY + 22, 2, 3, '#ffffff');
  }

  // 2. Grand Celestial Ivory-Marble Triumphal Archway spanning Entrance (x = 12..18, y = 20)
  {
    const leftX = 12 * TILE_SIZE + 2;
    const rightX = 19 * TILE_SIZE - 2;
    const spanW = rightX - leftX;
    const archCx = Math.round((leftX + rightX) / 2);
    const springY = 20 * TILE_SIZE - 4;
    const archRise = 14;
    const lintelTopY = springY - 24;

    // Curved alabaster arch voussoirs + gold keystone trim
    for (let dy = 0; dy <= archRise; dy++) {
      const y = springY - dy;
      const t = dy / archRise;
      const openingHalf = Math.max(4, Math.round(36 * (1 - t * 0.78)));
      const sideW = Math.max(4, Math.round((spanW - openingHalf * 2) / 2));
      px(ctx, leftX, y, sideW, 1, '#fdfcf7');
      px(ctx, leftX, y, 2, 1, '#0f1f44');
      px(ctx, leftX + sideW - 2, y, 2, 1, '#fbbf24');
      px(ctx, rightX - sideW, y, sideW, 1, '#fdfcf7');
      px(ctx, rightX - 2, y, 2, 1, '#0f1f44');
      px(ctx, rightX - sideW, y, 2, 1, '#fbbf24');
    }
    px(ctx, leftX - 2, lintelTopY, spanW + 4, springY - archRise - lintelTopY + 1, '#0f1f44');
    px(ctx, leftX, lintelTopY + 2, spanW, springY - archRise - lintelTopY - 2, '#fdfcf7');
    px(ctx, leftX + 2, lintelTopY + 3, spanW - 4, 4, '#1e40af');
    px(ctx, leftX - 3, lintelTopY - 3, spanW + 6, 4, '#0f1f44');
    px(ctx, leftX - 1, lintelTopY - 2, spanW + 2, 2, '#fbbf24');
    // Central Sapphire Star Crest & Ivory Pinions atop Archway
    drawMarblePinnacleShape(ctx, archCx, lintelTopY - 2, 6, 13, 0, '#fdfcf7', '#cbd5e1', '#0f1f44', '#fde047');
    px(ctx, archCx - 3, lintelTopY + 2, 6, 6, '#38bdf8');
    px(ctx, archCx - 1, lintelTopY + 4, 2, 2, '#ffffff');
  }

  // 3. Four Carved Marble Celestial Rose & Fountain Urns in Wing Corners
  for (const [tx, ty] of [
    [2, 11],
    [2, 18],
    [28, 11],
    [28, 18],
  ] as const) {
    const cx = tx * TILE_SIZE + 8;
    const by = ty * TILE_SIZE + 8;
    const fl = Math.round(Math.sin(tick * 0.14 + tx * 2 + ty) * 1.2);
    px(ctx, cx - 8, by - 9, 16, 12, '#0f1f44');
    px(ctx, cx - 7, by - 8, 14, 10, '#cbd5e1');
    px(ctx, cx - 5, by - 6, 10, 6, '#fdfcf7');
    px(ctx, cx - 7, by - 5, 14, 1, '#fbbf24');
    px(ctx, cx - 10, by - 16, 20, 8, '#0f1f44');
    px(ctx, cx - 9, by - 15, 18, 6, '#fdfcf7');
    px(ctx, cx - 8, by - 16, 16, 2, '#fbbf24');
    // Overflowing Blue & White Roses + Sparkles
    px(ctx, cx - 8, by - 21, 16, 6, '#15803d');
    px(ctx, cx - 6, by - 23 + Math.round(fl * 0.3), 5, 4, '#2563eb');
    px(ctx, cx + 1, by - 23 + Math.round(fl * 0.3), 5, 4, '#60a5fa');
    px(ctx, cx - 3, by - 26 + fl, 6, 5, '#ffffff');
    px(ctx, cx - 1, by - 28 + Math.round(fl * 0.6), 2, 3, '#fde047');
  }

  // 4. Upper Chamber Ivory-Gold Arch Lintels at y = 9
  for (const fxStart of [4, 23] as const) {
    const fx = fxStart * TILE_SIZE;
    const fy = 9 * TILE_SIZE - 14;
    px(ctx, fx - 2, fy, 4 * TILE_SIZE + 4, 6, '#0f1f44');
    px(ctx, fx, fy + 1, 4 * TILE_SIZE, 4, '#fdfcf7');
    px(ctx, fx + 2, fy + 2, 4 * TILE_SIZE - 4, 1, '#fbbf24');
    for (let sx = fx + 6; sx < fx + 4 * TILE_SIZE - 6; sx += 14) {
      px(ctx, sx, fy + 1, 3, 4, '#1e40af');
      px(ctx, sx + 1, fy + 2, 1, 2, '#fde047');
    }
  }
}
