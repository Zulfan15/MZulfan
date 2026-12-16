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

export const CELESTIA_COLS = 31;
export const CELESTIA_ROWS = 28;
export const CELESTIA_FRAME_BG = '#0b1d1a';

export const CELESTIA_SPAWN: { x: number; y: number; dir: Dir } = {
  x: 15,
  y: 25,
  dir: 'up',
};

function buildCelestiaCollision(): Uint8Array {
  const w = CELESTIA_COLS;
  const h = CELESTIA_ROWS;
  const coll = createDigiInteriorBaseCollision(w, h, 15, 3);

  // Stepped Pagoda-Cruciform Corner Cutaways (breaking rectangular box into classic pagoda cross silhouette)
  for (let y = 0; y <= 8; y++) {
    for (let x = 0; x <= 3; x++) coll[y * w + x] = 1;
    for (let x = 27; x <= 30; x++) coll[y * w + x] = 1;
  }
  for (let y = 21; y < h; y++) {
    for (let x = 0; x <= 3; x++) coll[y * w + x] = 1;
    for (let x = 27; x <= 30; x++) coll[y * w + x] = 1;
  }

  // Zone 1 — Grand Entry Foyer (y = 20..26, x = 4..26)
  // Ema Wish Pavilion (5..7, 22..23), Chronicle Lectern (9..11, 24..25), Suzu Bell Rack (23..25, 22..23)
  for (let y = 22; y <= 23; y++) {
    for (let x = 5; x <= 7; x++) coll[y * w + x] = 1;
    for (let x = 23; x <= 25; x++) coll[y * w + x] = 1;
  }
  for (let y = 24; y <= 25; y++) {
    for (let x = 9; x <= 11; x++) coll[y * w + x] = 1;
  }
  // SE Miko NPC (20, 24) & Sanbō Offering Altar (21, 24) + Stone Tōrō Entry Lanterns (12, 25) & (18, 25)
  coll[24 * w + 20] = 1;
  coll[24 * w + 21] = 1;
  coll[25 * w + 12] = 1;
  coll[25 * w + 18] = 1;

  // Noren Zone Divider (y = 20): solid wing walls (1..4 & 26..29) + Monumental Gate Pillars (12, 20) & (18, 20)
  for (let x = 1; x <= 4; x++) coll[20 * w + x] = 1;
  for (let x = 26; x <= 29; x++) coll[20 * w + x] = 1;
  coll[20 * w + 12] = 1;
  coll[20 * w + 18] = 1;

  // Zone 2 — Organic Japanese Koi Ponds (x = 6..8 & x = 22..24, y = 11..19)
  // Single arched red Taiko-bashi Bridge per side at y = 14..15 leading to Sakuyamon X & Shogun Alphamon
  for (let y = 11; y <= 19; y++) {
    if (y === 14 || y === 15) continue;
    for (let x = 6; x <= 8; x++) coll[y * w + x] = 1;
    for (let x = 22; x <= 24; x++) coll[y * w + x] = 1;
  }

  // 4 Blossoming Organic Sakura Tree trunks in Garden Wings
  coll[11 * w + 2] = 1;
  coll[18 * w + 2] = 1;
  coll[11 * w + 28] = 1;
  coll[18 * w + 28] = 1;

  // Zone 3 — Monumental Colonnade Pillars + Center Magatama Basin + Wing Byōbu Screens & Guardians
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

  // Zone 4 — Elevated Sovereign Terrace, 2-Tile Vertical Riser (y = 7..8), NW Library & NE Armory
  for (let y = 3; y <= 8; y++) {
    coll[y * w + 8] = 1;
    coll[y * w + 22] = 1;
  }
  for (let y = 7; y <= 8; y++) {
    for (let x = 9; x <= 12; x++) coll[y * w + x] = 1;
    for (let x = 18; x <= 21; x++) coll[y * w + x] = 1;
  }
  // Sovereign Dais & Back Torii/Byōbu flanking Amaterasumon (15, 5)
  coll[5 * w + 15] = 1;
  coll[4 * w + 12] = 1;
  coll[4 * w + 18] = 1;
  coll[4 * w + 10] = 1;
  coll[4 * w + 20] = 1;

  // NW Royal Scroll Library (4..7, 3..8): Scroll Shelving (4..7,3), Low Table (5..6,5), Potted Bonsai (4,7)
  for (let x = 4; x <= 7; x++) coll[3 * w + x] = 1;
  coll[5 * w + 5] = 1;
  coll[5 * w + 6] = 1;
  coll[7 * w + 4] = 1;

  // NE Imperial Strategy & Samurai Armory Hall (23..26, 3..8): Armor & Sword Rack (23..26,3), Sand-Map Table (24..25,5), War Banner (26,7)
  for (let x = 23; x <= 26; x++) coll[3 * w + x] = 1;
  coll[5 * w + 24] = 1;
  coll[5 * w + 25] = 1;
  coll[7 * w + 26] = 1;

  return coll;
}

export const CELESTIA_COLLISION = buildCelestiaCollision();

export const CELESTIA_PROPS: DigiInteriorProp[] = [
  {
    id: 'amaterasumon',
    kind: 'npc',
    x: 15,
    y: 5,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'digi:celestia:amaterasumon' },
    label: '☀️ Amaterasumon · Solar Sovereign',
    style: 'celestia-sanctuary',
    labelLift: -0.15,
    scrollTarget: 'celestia-deck',
    tabTarget: 'battle',
    hint: 'Amaterasumon · Solar Sovereign awaits atop the North Terrace! Vanquish all 3 Sanctuary Guardians in the Celestia Boss Trial to awaken the Celestia Elemental Seal.',
  },
  {
    id: 'yata-mirror-altar',
    kind: 'prop',
    x: 14,
    y: 2,
    w: 3,
    h: 1,
    target: { type: 'event', name: 'digi:celestia:altar' },
    label: '🪞 Yata Solar Mirror Altar',
    style: 'celestia-sanctuary',
    labelLift: -0.1,
    scrollTarget: 'celestia-deck',
    tabTarget: 'battle',
    hint: 'Ancient Shimenawa & Yata Solar Mirror Dais linking File Island’s Celestia Citadel directly to the hidden Sakura Corner Islet.',
  },
  {
    id: 'sakuyamon_x',
    kind: 'npc',
    x: 3,
    y: 14,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'digi:celestia:sakuyamon_x' },
    label: '🌸 Sakuyamon X · High Miko',
    style: 'celestia-sanctuary',
    labelLift: 1.8,
    scrollTarget: 'celestia-deck',
    tabTarget: 'battle',
    hint: 'Sakuyamon (X-Antibody), High Shrine Miko — challenges intruders with golden sakura foxes or blesses travelers with Spirit Purification.',
  },
  {
    id: 'shogun_alphamon',
    kind: 'npc',
    x: 27,
    y: 14,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'digi:celestia:shogun_alphamon' },
    label: '⚔️ Shogun Alphamon · Warden',
    style: 'celestia-sanctuary',
    labelLift: 1.8,
    scrollTarget: 'celestia-deck',
    tabTarget: 'battle',
    hint: 'Shogun Alphamon, Imperial Gate Warden — tests Champion discipline with Dragon Armor strikes in Wave 2 of the Celestia Boss Trial.',
  },
  {
    id: 'magatama-pedestal',
    kind: 'prop',
    x: 15,
    y: 14,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'digi:celestia:magatama' },
    label: '💎 Sacred Magatama Basin',
    style: 'celestia-sanctuary',
    labelLift: -1.45,
    scrollTarget: 'celestia-deck',
    tabTarget: 'battle',
    hint: 'Luminous Jade Magatama Reflection Basin channeling the harmony of Celestia’s 5 pagoda tiers into your Champion team.',
  },
  {
    id: 'ema-wish-wall',
    kind: 'prop',
    x: 5,
    y: 22,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'digi:celestia:ema' },
    label: '🎋 Omikuji & Ema Wish Wall',
    style: 'celestia-sanctuary',
    labelLift: 0.4,
    scrollTarget: 'celestia-deck',
    tabTarget: 'omikuji',
    hint: 'Draw a daily Sakura Omikuji fortune for real Boss Battle buffs, or hang your own wooden Ema wish plaque on the Sanctuary Wall.',
  },
  {
    id: 'celestia-chronicle',
    kind: 'prop',
    x: 9,
    y: 24,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'digi:celestia:chronicle' },
    label: '📜 4-Seal Sanctuary Chronicle',
    style: 'celestia-sanctuary',
    labelLift: 0.4,
    scrollTarget: 'celestia-deck',
    tabTarget: 'chronicle',
    hint: 'Imperial temple ledger recording Guardian lore and the awakening status of all 4 Elemental Citadel Seals across File Island.',
  },
  {
    id: 'lotus-spring',
    kind: 'prop',
    x: 6,
    y: 16,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'digi:celestia:spring' },
    label: '🪷 Lotus & Koi Spring',
    style: 'celestia-sanctuary',
    labelLift: -0.1,
    scrollTarget: 'celestia-deck',
    tabTarget: 'omikuji',
    hint: 'Natural Koi garden ponds fed by warm hinoki springs — cleanses fatigue, restores stamina, and refills your Sakura Elixirs!',
  },
  {
    id: 'suzu-bell-rack',
    kind: 'prop',
    x: 23,
    y: 22,
    w: 3,
    h: 2,
    target: { type: 'event', name: 'digi:celestia:bells' },
    label: '🔔 5-Tier Suzu Bell Rack',
    style: 'celestia-sanctuary',
    labelLift: 0.4,
    scrollTarget: 'celestia-deck',
    tabTarget: 'bells',
    hint: 'Chime all 5 Jade Pagoda Suzu Bells in harmonic order to unlock permanent +20% Bell Resonance ATK inside the Boss Arena!',
  },
  {
    id: 'exit',
    kind: 'exit',
    x: 15,
    y: 27,
    w: 1,
    h: 1,
    target: { type: 'place', id: 'digimon' },
    label: 'Exit',
    style: 'celestia-sanctuary',
    hideLabel: true,
  },
];

const CELESTIA_GUARDIANS: readonly DigiGuardianPlacement[] = [
  { id: 'amaterasumon', tx: 15, ty: 5, facing: 'down', scaleFactor: 1.04, fallbackColor: '#f59e0b', auraColor: '#fde047', hoverBob: true, actionCycleOffset: 0 },
  { id: 'sakuyamon_x', tx: 3, ty: 14, facing: 'right', scaleFactor: 0.96, fallbackColor: '#f472b6', auraColor: '#fbcfe8', hoverBob: false, actionCycleOffset: 105 },
  { id: 'shogun_alphamon', tx: 27, ty: 14, facing: 'left', scaleFactor: 0.98, fallbackColor: '#dc2626', auraColor: '#fbbf24', hoverBob: false, actionCycleOffset: 205 },
];

const PILLAR_POSITIONS: ReadonlyArray<[number, number, string]> = [
  [12, 20, '#0f766e'],
  [18, 20, '#0f766e'],
  [12, 17, '#b91c1c'],
  [18, 17, '#b91c1c'],
  [12, 12, '#d97706'],
  [18, 12, '#d97706'],
  [12, 8, '#be185d'],
  [18, 8, '#be185d'],
];

let cachedCelestiaBg: HTMLCanvasElement | null = null;
let highlightedStationId: string | null = null;
let highlightUntilTick = 0;

export function setHighlightedCelestiaStation(propId: string | null): void {
  highlightedStationId = propId;
  highlightUntilTick = propId ? 240 : 0;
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

function drawTatamiZone(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  tw: number,
  th: number,
  borderCol = '#064e3b'
): void {
  const x = tx * TILE_SIZE;
  const y = ty * TILE_SIZE;
  const w = tw * TILE_SIZE;
  const h = th * TILE_SIZE;
  px(ctx, x, y, w, h, '#0f2922');
  px(ctx, x + 1, y + 1, w - 2, h - 2, borderCol);
  px(ctx, x + 3, y + 3, w - 6, h - 6, '#fbbf24');
  px(ctx, x + 4, y + 4, w - 8, h - 8, '#7fa686');
  for (let ry = y + 7; ry < y + h - 5; ry += 4) {
    px(ctx, x + 5, ry, w - 10, 1, '#688f70');
  }
  for (let mx = TILE_SIZE; mx < w - 8; mx += 2 * TILE_SIZE) {
    px(ctx, x + mx, y + 4, 1, h - 8, borderCol);
  }
}

function drawGardenMossSteppingPath(ctx: CanvasRenderingContext2D, tx: number, ty: number, tw: number, th: number): void {
  const bx = tx * TILE_SIZE;
  const by = ty * TILE_SIZE;
  const bw = tw * TILE_SIZE;
  const bh = th * TILE_SIZE;
  // Muted mossy dark-jade gravel bed (low visual noise so Guardians command focus)
  px(ctx, bx, by, bw, bh, '#3c4e43');
  for (let y = by + 3; y < by + bh - 2; y += 5) {
    px(ctx, bx + 2, y, bw - 4, 1, '#465a4e');
  }
  // Sparse weathered grey-green Japanese Tobi-ishi stepping stones
  for (let sy = ty; sy < ty + th; sy++) {
    for (let sx = tx; sx < tx + tw; sx++) {
      if ((sx + sy) % 2 !== 0) continue;
      const fx = sx * TILE_SIZE + (sy % 2 === 0 ? 3 : 5);
      const fy = sy * TILE_SIZE + 4;
      const w = 9;
      const h = 8;
      if (fx + w < (tx + tw) * TILE_SIZE) {
        px(ctx, fx - 1, fy + 1, w + 2, h, '#2d3a33');
        px(ctx, fx, fy, w, h, '#64746b');
        px(ctx, fx + 1, fy + 1, w - 2, 2, '#78897f');
      }
    }
  }
}

function drawKyotoShojiWallSegment(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  px(ctx, x, y, w, h, '#3b1e0a');
  px(ctx, x + 1, y + 2, w - 2, h - 4, '#efe4cb');
  // Timber lattice crossbeams + crimson lower wainscot
  px(ctx, x + 1, y + Math.floor(h * 0.65), w - 2, Math.floor(h * 0.3), '#7f1d1d');
  px(ctx, x + 1, y + Math.floor(h * 0.65), w - 2, 2, '#d97706');
  for (let gx = x + 6; gx < x + w - 4; gx += 10) {
    px(ctx, gx, y + 2, 1, Math.floor(h * 0.63), '#78350f');
  }
  px(ctx, x + 1, y + Math.floor(h * 0.32), w - 2, 1, '#78350f');
}

function drawCornerCutawayFrame(ctx: CanvasRenderingContext2D): void {
  const width = CELESTIA_COLS * TILE_SIZE;
  const height = CELESTIA_ROWS * TILE_SIZE;

  // Fill 4 stepped pagoda corner cutouts cleanly in deep exterior backdrop + timber/shoji walls
  const corners: ReadonlyArray<[number, number, number, number]> = [
    [0, 0, 4 * TILE_SIZE, 9 * TILE_SIZE],
    [27 * TILE_SIZE, 0, 4 * TILE_SIZE, 9 * TILE_SIZE],
    [0, 21 * TILE_SIZE, 4 * TILE_SIZE, 7 * TILE_SIZE],
    [27 * TILE_SIZE, 21 * TILE_SIZE, 4 * TILE_SIZE, 7 * TILE_SIZE],
  ];
  for (const [cx, cy, cw, ch] of corners) {
    px(ctx, cx, cy, cw, ch, CELESTIA_FRAME_BG);
  }

  // Sculpted interior Kyoto timber-and-shoji walls hugging the cruciform boundary
  // West Upper Wing inner face (x=3, y=0..8) & bottom return (x=0..3, y=8)
  drawKyotoShojiWallSegment(ctx, 3 * TILE_SIZE, 0, TILE_SIZE, 9 * TILE_SIZE);
  px(ctx, 0, 8 * TILE_SIZE + 4, 4 * TILE_SIZE, 12, '#451a03');
  px(ctx, 0, 8 * TILE_SIZE + 6, 4 * TILE_SIZE, 7, '#0f766e');
  px(ctx, 3 * TILE_SIZE - 2, 3 * TILE_SIZE, 4, 6 * TILE_SIZE, '#b45309');

  // East Upper Wing inner face (x=27, y=0..8) & bottom return (x=27..30, y=8)
  drawKyotoShojiWallSegment(ctx, 27 * TILE_SIZE, 0, TILE_SIZE, 9 * TILE_SIZE);
  px(ctx, 27 * TILE_SIZE, 8 * TILE_SIZE + 4, 4 * TILE_SIZE, 12, '#451a03');
  px(ctx, 27 * TILE_SIZE, 8 * TILE_SIZE + 6, 4 * TILE_SIZE, 7, '#0f766e');
  px(ctx, 27 * TILE_SIZE, 3 * TILE_SIZE, 4, 6 * TILE_SIZE, '#b45309');

  // West Lower Foyer cutaway wall (x=3, y=21..27) + stepped sill at (y=20)
  drawKyotoShojiWallSegment(ctx, 3 * TILE_SIZE, 21 * TILE_SIZE, TILE_SIZE, 7 * TILE_SIZE);
  px(ctx, 3 * TILE_SIZE + 12, 21 * TILE_SIZE, 4, 6 * TILE_SIZE, '#b45309');

  // East Lower Foyer cutaway wall (x=27, y=21..27)
  drawKyotoShojiWallSegment(ctx, 27 * TILE_SIZE, 21 * TILE_SIZE, TILE_SIZE, 7 * TILE_SIZE);
  px(ctx, 27 * TILE_SIZE, 21 * TILE_SIZE, 4, 6 * TILE_SIZE, '#b45309');

  // Middle Cruciform outer side walls (x=0 & x=30, y=9..20) crafted as warm timber & shoji panels!
  drawKyotoShojiWallSegment(ctx, 0, 9 * TILE_SIZE, TILE_SIZE, 12 * TILE_SIZE);
  drawKyotoShojiWallSegment(ctx, width - TILE_SIZE, 9 * TILE_SIZE, TILE_SIZE, 12 * TILE_SIZE);
  px(ctx, TILE_SIZE - 3, 9 * TILE_SIZE, 3, 12 * TILE_SIZE, '#b45309');
  px(ctx, width - TILE_SIZE, 9 * TILE_SIZE, 3, 12 * TILE_SIZE, '#b45309');

  // South Threshold Timber-Shoji Wall (x=4..26, y=27)
  drawKyotoShojiWallSegment(ctx, 4 * TILE_SIZE, height - TILE_SIZE, 23 * TILE_SIZE, TILE_SIZE);
  px(ctx, 4 * TILE_SIZE, height - TILE_SIZE, 23 * TILE_SIZE, 2, '#b45309');
}

function drawPanoramicShojiWindow(ctx: CanvasRenderingContext2D, tx: number, tw: number): void {
  const x = tx * TILE_SIZE + 2;
  const y = 7;
  const w = tw * TILE_SIZE - 4;
  const h = 30;
  px(ctx, x - 2, y - 2, w + 4, h + 5, '#451a03');
  px(ctx, x - 1, y - 1, w + 2, h + 2, '#78350f');
  px(ctx, x + 1, y + 1, w - 2, 10, '#0c4a6e');
  px(ctx, x + 1, y + 11, w - 2, 9, '#0f766e');
  px(ctx, x + 1, y + 20, w - 2, 5, '#b45309');
  px(ctx, x + 1, y + 25, w - 2, 3, '#f59e0b');
  const pgX = x + Math.floor(w * 0.56);
  px(ctx, pgX, y + 12, 12, 16, '#1e293b');
  px(ctx, pgX - 3, y + 12, 18, 2, '#0f172a');
  px(ctx, pgX + 2, y + 7, 8, 5, '#1e293b');
  px(ctx, pgX + 5, y + 3, 2, 4, '#fbbf24');
  for (const [cx, cw] of [
    [x + 6, 18],
    [x + w - 24, 18],
  ] as const) {
    px(ctx, cx, y + 16, cw, 8, '#be185d');
    px(ctx, cx + 2, y + 14, cw - 4, 5, '#f472b6');
  }
  px(ctx, x + 12, y + 4, 4, 4, '#fef9c3');
  px(ctx, x + 14, y + 4, 3, 3, '#0c4a6e');
  for (let mx = x + TILE_SIZE; mx < x + w - 6; mx += TILE_SIZE) {
    px(ctx, mx, y, 2, h, '#451a03');
  }
  px(ctx, x, y + h - 2, w, 3, '#92400e');
}

function drawGoldenByobuScreen(ctx: CanvasRenderingContext2D, tx: number, tyStart: number, isEast: boolean): void {
  const x = tx * TILE_SIZE + (isEast ? 1 : 2);
  const y = tyStart * TILE_SIZE + 1;
  const h = 5 * TILE_SIZE - 2;
  px(ctx, x, y, 13, h, '#451a03');
  px(ctx, x + 1, y + 2, 11, h - 4, '#f59e0b');
  px(ctx, x + 2, y + 3, 9, h - 6, '#fde047');
  for (let sy = y + TILE_SIZE; sy < y + h - 4; sy += TILE_SIZE) {
    px(ctx, x + 1, sy, 11, 1, '#92400e');
  }
  for (let sy = y + 6; sy < y + h - 10; sy += 16) {
    if (!isEast) {
      px(ctx, x + 3, sy, 7, 5, '#db2777');
      px(ctx, x + 4, sy + 1, 5, 3, '#f9a8d4');
      px(ctx, x + 3, sy + 8, 7, 2, '#fef9c3');
    } else {
      px(ctx, x + 4, sy, 5, 5, '#991b1b');
      px(ctx, x + 5, sy + 1, 3, 3, '#dc2626');
      px(ctx, x + 3, sy + 8, 7, 2, '#7f1d1d');
    }
  }
}

function drawNaturalKoiPondWithTaikoBridge(ctx: CanvasRenderingContext2D, startCol: number, isEastSide: boolean): void {
  const x = startCol * TILE_SIZE;
  const y = 11 * TILE_SIZE;
  const w = 3 * TILE_SIZE; // 48px
  const h = 9 * TILE_SIZE; // 144px

  // Undulating organic water basin & graduated depth rings
  const segs: ReadonlyArray<[number, number, number, number]> = [
    [x + 4, y + 3, w - 8, h - 6],
    [x + 1, y + 12, w - 2, h - 24],
    [x + 6, y + 6, w - 12, h - 12],
  ];
  for (const [sx, sy, sw, sh] of segs) px(ctx, sx, sy, sw, sh, '#082f49');
  px(ctx, x + 5, y + 6, w - 10, h - 12, '#0369a1');
  px(ctx, x + 8, y + 10, w - 16, h - 20, '#0284c7');
  px(ctx, x + 12, y + 14, w - 24, h - 28, '#38bdf8');

  // Sculpted natural mossy granite shore boulders along undulating pond banks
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
  for (const [bx, by, bw, bh, mossy] of boulders) {
    px(ctx, bx, by, bw, bh, '#334155');
    px(ctx, bx + 1, by + 1, bw - 2, bh - 2, '#64748b');
    px(ctx, bx + 2, by + 1, bw - 4, 3, '#94a3b8');
    if (mossy) px(ctx, bx + 2, by + 2, 4, 3, '#15803d');
  }

  // Scalloped lily pads & layered pink lotus flowers
  for (const [lx, ly, hasFlower] of [
    [x + 12, y + 20, true],
    [x + w - 20, y + 36, false],
    [x + 11, y + 102, true],
    [x + w - 20, y + 118, true],
  ] as const) {
    drawPixelOval(ctx, lx + 4, ly + 4, 5, 4, '#14532d');
    drawPixelOval(ctx, lx + 4, ly + 3, 4, 3, '#16a34a');
    if (hasFlower) {
      px(ctx, lx + 2, ly + 1, 5, 4, '#db2777');
      px(ctx, lx + 3, ly, 3, 3, '#fbcfe8');
      px(ctx, lx + 4, ly + 1, 1, 1, '#fef08a');
    }
  }

  // Bamboo shishi-odoshi spout feeding water from outer bank
  const spX = isEastSide ? x + w - 8 : x + 1;
  px(ctx, spX, y + 16, 7, 5, '#78350f');
  px(ctx, spX + 1, y + 17, 5, 2, '#a16207');

  // Single Crimson Arched Taiko-bashi Bridge at y = 14..15 leading cleanly to Guard Wings
  const py = 14 * TILE_SIZE;
  const ph = 2 * TILE_SIZE;
  px(ctx, x - 3, py + 3, w + 6, ph - 3, 'rgba(0, 0, 0, 0.34)');
  px(ctx, x - 2, py, w + 4, ph, '#451a03');
  px(ctx, x - 1, py + 2, w + 2, ph - 4, '#991b1b');
  px(ctx, x + 4, py + 3, w - 8, ph - 6, '#b45309');
  // Bowed deck planks (visual arch!)
  for (let pxOff = 4; pxOff < w - 4; pxOff += 4) {
    const mid = Math.abs(pxOff - w / 2) < 10 ? -1 : 0;
    px(ctx, x + pxOff, py + 4 + mid, 3, ph - 8, '#d97706');
  }
  // Sculpted Vermilion Taiko-bashi Handrails & Golden Giboshi Finials
  px(ctx, x - 3, py - 1, w + 6, 3, '#dc2626');
  px(ctx, x - 3, py + ph - 2, w + 6, 3, '#dc2626');
  for (const postX of [x - 2, x + Math.floor(w / 2) - 1, x + w - 1] as const) {
    px(ctx, postX, py - 2, 3, 4, '#fde047');
    px(ctx, postX, py + ph - 2, 3, 4, '#fde047');
  }
}

function drawGnarledSakuraTrunk(ctx: CanvasRenderingContext2D, tx: number, ty: number): void {
  const cx = tx * TILE_SIZE + 8;
  const by = ty * TILE_SIZE + 13;
  // Circular dark soil planter & mossy border
  drawPixelOval(ctx, cx, by, 7, 4, '#451a03');
  drawPixelOval(ctx, cx, by - 1, 5, 3, '#166534');
  // Gnarled crooked cherry-wood roots & trunk
  px(ctx, cx - 3, by - 3, 6, 4, '#4a2511');
  px(ctx, cx - 2, by - 9, 4, 7, '#5c2e14');
  px(ctx, cx - 1, by - 14, 3, 6, '#713818');
  px(ctx, cx - 4, by - 11, 3, 2, '#5c2e14');
  px(ctx, cx + 2, by - 10, 3, 2, '#5c2e14');
}

function buildCelestiaBackgroundCanvas(): HTMLCanvasElement {
  const width = CELESTIA_COLS * TILE_SIZE; // 496
  const height = CELESTIA_ROWS * TILE_SIZE; // 448
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 1. Running-Bond Warm Hinoki Cedar Planks across Interior (y = 3..26)
  const plankTones = ['#d6a36a', '#cd985f', '#c48e54', '#d09c62'];
  for (let py = 3 * TILE_SIZE; py < (CELESTIA_ROWS - 1) * TILE_SIZE; py += 8) {
    const rowIdx = Math.floor(py / 8);
    const stagger = (rowIdx % 2) * 8;
    for (let rawX = TILE_SIZE - stagger; rawX < width - TILE_SIZE; rawX += 16) {
      const boardX = Math.max(TILE_SIZE, rawX);
      const boardW = Math.min(width - TILE_SIZE, rawX + 16) - boardX;
      if (boardW <= 0) continue;
      const tone = plankTones[((boardX >> 3) * 3 + rowIdx * 5) % plankTones.length];
      px(ctx, boardX, py, boardW, 8, tone);
      px(ctx, boardX + 1, py + 1, Math.max(1, boardW - 2), 1, 'rgba(255, 250, 232, 0.22)');
      px(ctx, boardX, py + 7, boardW, 1, '#8e592c');
      px(ctx, boardX + boardW - 1, py, 1, 7, '#a66b36');
    }
  }

  // 2. Varied Flooring Zones: Tatami Bays, Stepping-Stone Koi Gardens & Open Magatama Rotunda
  // South Foyer Tatami Lounges
  drawTatamiZone(ctx, 4, 21, 8, 5);
  drawTatamiZone(ctx, 19, 21, 8, 5);
  // Wing Guardian Tatami Pavilions
  drawTatamiZone(ctx, 1, 11, 4, 8, '#be185d');
  drawTatamiZone(ctx, 26, 11, 4, 8, '#991b1b');
  // Upper Side Chambers: NW Ancient Scroll Library & NE Imperial Strategy Armory
  drawTatamiZone(ctx, 4, 3, 4, 6, '#0f766e');
  drawTatamiZone(ctx, 23, 3, 4, 6, '#991b1b');

  // Natural Raked-Moss Stepping Stone Walks framing Twin Koi Ponds
  drawGardenMossSteppingPath(ctx, 5, 11, 1, 9);
  drawGardenMossSteppingPath(ctx, 9, 11, 2, 9);
  drawGardenMossSteppingPath(ctx, 20, 11, 2, 9);
  drawGardenMossSteppingPath(ctx, 25, 11, 1, 9);

  // Split Imperial Crimson-Gold Carpet — BROKEN cleanly around the Center Magatama Rotunda (12..16)!
  const drawCarpetSpan = (yStartTile: number, yEndExclusive: number, capTop: boolean, capBottom: boolean) => {
    const cy = yStartTile * TILE_SIZE;
    const ch = (yEndExclusive - yStartTile) * TILE_SIZE;
    const cx = 14 * TILE_SIZE + 2;
    const cw = 3 * TILE_SIZE - 4;
    px(ctx, cx - 1, cy, cw + 2, ch, '#181425');
    px(ctx, cx, cy, cw, ch, '#d97706');
    px(ctx, cx + 1, cy, 1, ch, '#fde047');
    px(ctx, cx + cw - 2, cy, 1, ch, '#fde047');
    px(ctx, cx + 3, cy, cw - 6, ch, '#991b1b');
    px(ctx, cx + 6, cy, cw - 12, ch, '#dc2626');
    if (capTop) {
      px(ctx, cx, cy, cw, 3, '#fde047');
      px(ctx, cx + 2, cy + 3, cw - 4, 2, '#7f1d1d');
    }
    if (capBottom) {
      px(ctx, cx, cy + ch - 3, cw, 3, '#fde047');
      px(ctx, cx + 2, cy + ch - 5, cw - 4, 2, '#7f1d1d');
    }
    for (let dy = cy + 12; dy < cy + ch - 8; dy += 16) {
      px(ctx, 15 * TILE_SIZE + 6, dy, 4, 4, 'rgba(253, 224, 71, 0.52)');
    }
  };
  drawCarpetSpan(5, 12, true, true); // North runner from Throne to north edge of Rotunda (stops at y=11!)
  drawCarpetSpan(17, 27, true, false); // South runner from south edge of Rotunda (y=17) down to Exit (y=26)!

  // Open Center Magatama Marble Rotunda & Sacred Reflection Basin (13..17, 12..16) — ZERO carpet inside!
  const rotCx = Math.round(15.5 * TILE_SIZE);
  const rotCy = Math.round(14.5 * TILE_SIZE);
  drawPixelOval(ctx, rotCx, rotCy, 42, 42, '#0f2922');
  drawPixelOval(ctx, rotCx, rotCy, 40, 40, '#0f766e');
  drawPixelOval(ctx, rotCx, rotCy, 36, 36, '#f8fafc');
  drawPixelOval(ctx, rotCx, rotCy, 29, 29, '#e2e8f0');
  drawPixelOval(ctx, rotCx, rotCy, 22, 22, '#cbd5e1');
  // Inlaid jade compass ticks on white marble ring
  for (const [rx, ry] of [
    [rotCx - 2, rotCy - 34],
    [rotCx - 2, rotCy + 30],
    [rotCx - 34, rotCy - 2],
    [rotCx + 30, rotCy - 2],
  ] as const) {
    px(ctx, rx, ry, 4, 4, '#0f766e');
  }
  // Sculpted Dark-Obsidian Octagonal Podium & Crimson-Gold Silk Brocade Cushion at Center (15, 14)
  drawPixelOval(ctx, rotCx, rotCy, 17, 17, '#0f172a');
  drawPixelOval(ctx, rotCx, rotCy, 15, 15, '#1e293b');
  drawPixelOval(ctx, rotCx, rotCy, 13, 13, '#334155');
  drawPixelOval(ctx, rotCx, rotCy, 11, 11, '#7f1d1d');
  drawPixelOval(ctx, rotCx, rotCy, 9, 9, '#b91c1c');
  drawPixelOval(ctx, rotCx, rotCy, 5, 5, '#064e3b');
  px(ctx, rotCx - 3, rotCy - 3, 6, 6, '#0f766e');
  for (const [tx0, ty0] of [
    [rotCx - 9, rotCy - 9],
    [rotCx + 7, rotCy - 9],
    [rotCx - 9, rotCy + 7],
    [rotCx + 7, rotCy + 7],
  ] as const) {
    px(ctx, tx0, ty0, 2, 2, '#fde047');
  }

  // 3. Zone 4 — Elevated Sovereign Marble Terrace (9..21, 3..6), 2-Tile Vertical Riser (y=7..8) & Staircase
  px(ctx, 9 * TILE_SIZE, 3 * TILE_SIZE, 13 * TILE_SIZE, 4 * TILE_SIZE, '#f8fafc');
  px(ctx, 9 * TILE_SIZE + 4, 3 * TILE_SIZE + 4, 13 * TILE_SIZE - 8, 4 * TILE_SIZE - 8, '#e2e8f0');
  for (let gx = 9 * TILE_SIZE; gx < 22 * TILE_SIZE; gx += TILE_SIZE) {
    px(ctx, gx, 3 * TILE_SIZE, 1, 4 * TILE_SIZE, '#cbd5e1');
  }
  // 2-Tile High Vertical Stage Wall Riser (y=7 balustrade + y=8 cedar/stone wall face + y=9 drop shadow!)
  for (const rwx of [8, 22] as const) {
    px(ctx, rwx * TILE_SIZE + 2, 3 * TILE_SIZE, 12, 6 * TILE_SIZE, '#334155');
    px(ctx, rwx * TILE_SIZE + 4, 3 * TILE_SIZE, 8, 6 * TILE_SIZE - 2, '#94a3b8');
    px(ctx, rwx * TILE_SIZE + 3, 3 * TILE_SIZE, 10, 3, '#064e3b');
  }
  for (const bx of [9, 18] as const) {
    // Upper Balustrade (y=7)
    px(ctx, bx * TILE_SIZE, 7 * TILE_SIZE, 4 * TILE_SIZE, 14, '#451a03');
    px(ctx, bx * TILE_SIZE, 7 * TILE_SIZE + 2, 4 * TILE_SIZE, 8, '#b91c1c');
    px(ctx, bx * TILE_SIZE, 7 * TILE_SIZE + 1, 4 * TILE_SIZE, 2, '#fde047');
    for (let pxR = 4; pxR < 4 * TILE_SIZE; pxR += 8) {
      px(ctx, bx * TILE_SIZE + pxR, 7 * TILE_SIZE + 10, 4, 4, '#334155');
    }
    // Vertical Stone & Dark Cedar Riser Face (y=8) + Long Drop Shadow on y=9!
    px(ctx, bx * TILE_SIZE, 8 * TILE_SIZE, 4 * TILE_SIZE, TILE_SIZE, '#3f1d0b');
    px(ctx, bx * TILE_SIZE, 8 * TILE_SIZE + 2, 4 * TILE_SIZE, 6, '#5c2e14');
    px(ctx, bx * TILE_SIZE, 8 * TILE_SIZE + 9, 4 * TILE_SIZE, 7, '#334155');
    px(ctx, bx * TILE_SIZE, 9 * TILE_SIZE, 4 * TILE_SIZE, 7, 'rgba(15, 23, 42, 0.34)');
  }
  // Grand 5-Tile Wide Marble Staircase (x=13..17, y=7..9)
  const stairX = 13 * TILE_SIZE;
  const stairW = 5 * TILE_SIZE;
  for (let step = 0; step < 6; step++) {
    const sy = 7 * TILE_SIZE + step * 8;
    px(ctx, stairX, sy, stairW, 7, step % 2 === 0 ? '#f8fafc' : '#e2e8f0');
    px(ctx, stairX, sy + 7, stairW, 1, '#64748b');
  }
  // Re-draw carpet strip cleanly down the middle of stairs (14..16)
  for (let step = 0; step < 6; step++) {
    const sy = 7 * TILE_SIZE + step * 8;
    px(ctx, 14 * TILE_SIZE + 2, sy, 3 * TILE_SIZE - 4, 7, '#b91c1c');
    px(ctx, 14 * TILE_SIZE + 5, sy, 3 * TILE_SIZE - 10, 7, '#dc2626');
    px(ctx, 14 * TILE_SIZE + 2, sy + 7, 3 * TILE_SIZE - 4, 1, '#7f1d1d');
  }
  for (const rx of [stairX - 3, stairX + stairW] as const) {
    px(ctx, rx, 7 * TILE_SIZE, 3, 3 * TILE_SIZE, '#991b1b');
    px(ctx, rx, 7 * TILE_SIZE - 2, 3, 3, '#fde047');
    px(ctx, rx, 10 * TILE_SIZE - 2, 3, 3, '#fde047');
  }

  // 4. North Sovereign Sanctuary Wall (y = 0..2, x = 4..26) + Elevated Throne & Side Furnishings
  px(ctx, 4 * TILE_SIZE, 0, 23 * TILE_SIZE, 3 * TILE_SIZE, '#f6efe0');
  px(ctx, 4 * TILE_SIZE, 0, 23 * TILE_SIZE, 6, '#064e3b');
  px(ctx, 4 * TILE_SIZE + 2, 2, 23 * TILE_SIZE - 4, 3, '#0f766e');
  px(ctx, 4 * TILE_SIZE, 3 * TILE_SIZE - 8, 23 * TILE_SIZE, 8, '#78350f');
  px(ctx, 4 * TILE_SIZE, 3 * TILE_SIZE - 8, 23 * TILE_SIZE, 2, '#b91c1c');
  px(ctx, 4 * TILE_SIZE, 3 * TILE_SIZE - 8, 23 * TILE_SIZE, 1, '#fde047');
  drawPanoramicShojiWindow(ctx, 5, 4);
  drawPanoramicShojiWindow(ctx, 22, 4);

  // Structural Wall Pillars flanking Sovereign Alcove
  for (const colX of [4, 9, 12, 18, 21, 26] as const) {
    const px0 = colX * TILE_SIZE + 4;
    px(ctx, px0, 6, 8, 3 * TILE_SIZE - 7, '#7f1d1d');
    px(ctx, px0 + 1, 6, 6, 3 * TILE_SIZE - 8, '#dc2626');
    px(ctx, px0 + 2, 6, 2, 3 * TILE_SIZE - 9, '#f87171');
    px(ctx, px0, 9, 8, 2, '#fbbf24');
  }

  // Sculpted Yata-no-Kagami Tokonoma Alcove (14..16, y=1..2) + High Roof Plaque CELESTIA
  px(ctx, 14 * TILE_SIZE - 2, 15, 3 * TILE_SIZE + 4, 31, '#0f172a');
  px(ctx, 14 * TILE_SIZE, 17, 3 * TILE_SIZE, 27, '#991b1b');
  px(ctx, 14 * TILE_SIZE + 2, 19, 3 * TILE_SIZE - 4, 23, '#1e293b');
  px(ctx, 15 * TILE_SIZE + 3, 39, 10, 3, '#b45309');
  px(ctx, 14 * TILE_SIZE + 1, 18, 3 * TILE_SIZE - 2, 2, '#ca8a04');
  px(ctx, 14 * TILE_SIZE + 4, 19, 3 * TILE_SIZE - 8, 2, '#fde047');
  for (const sx of [14 * TILE_SIZE + 5, 15 * TILE_SIZE + 6, 16 * TILE_SIZE + 7] as const) {
    px(ctx, sx, 21, 2, 3, '#f8fafc');
    px(ctx, sx + 1, 23, 2, 2, '#e2e8f0');
  }

  const signW = 92;
  const signX = Math.round(15.5 * TILE_SIZE - signW / 2);
  px(ctx, signX - 1, 1, signW + 2, 12, '#09090b');
  px(ctx, signX, 2, signW, 10, '#b45309');
  px(ctx, signX + 2, 3, signW - 4, 8, '#064e3b');
  for (const bx of [signX + 5, signX + signW - 8] as const) px(ctx, bx, 5, 3, 3, '#f472b6');
  drawPixelText(ctx, 'CELESTIA', Math.floor(15.5 * TILE_SIZE), 4, '#fef08a', 1, 'center');

  // Amaterasumon Tiered Sovereign Throne, Sun-Ray 5-Panel Gold Byōbu & High Lacquer Backrest (13..17, 4..5)
  px(ctx, 13 * TILE_SIZE + 2, 4 * TILE_SIZE + 4, 5 * TILE_SIZE - 4, 2 * TILE_SIZE - 1, 'rgba(0,0,0,0.32)');
  px(ctx, 14 * TILE_SIZE - 6, 4 * TILE_SIZE + 1, 3 * TILE_SIZE + 12, 2 * TILE_SIZE - 2, '#1e293b');
  px(ctx, 14 * TILE_SIZE - 4, 4 * TILE_SIZE + 3, 3 * TILE_SIZE + 8, 2 * TILE_SIZE - 6, '#f8fafc');
  px(ctx, 14 * TILE_SIZE - 2, 5 * TILE_SIZE + 11, 3 * TILE_SIZE + 4, 2, '#d97706');
  // 5-panel Gold-Leaf Imperial Byōbu Screen behind Throne (y=4 upper backdrop)
  px(ctx, 14 * TILE_SIZE + 1, 4 * TILE_SIZE - 2, 3 * TILE_SIZE - 2, 16, '#451a03');
  px(ctx, 14 * TILE_SIZE + 3, 4 * TILE_SIZE, 3 * TILE_SIZE - 6, 12, '#f59e0b');
  px(ctx, 14 * TILE_SIZE + 5, 4 * TILE_SIZE + 1, 3 * TILE_SIZE - 10, 10, '#fde047');
  for (let sx = 14 * TILE_SIZE + 10; sx < 17 * TILE_SIZE - 6; sx += 9) {
    px(ctx, sx, 4 * TILE_SIZE, 1, 12, '#92400e');
  }
  // Subtle vermilion solar disc & radiating rays on center Byōbu
  px(ctx, 15 * TILE_SIZE + 5, 4 * TILE_SIZE + 3, 6, 6, '#dc2626');
  px(ctx, 15 * TILE_SIZE + 7, 4 * TILE_SIZE + 5, 2, 2, '#fef08a');
  px(ctx, 15 * TILE_SIZE + 1, 4 * TILE_SIZE + 6, 3, 1, '#ea580c');
  px(ctx, 15 * TILE_SIZE + 12, 4 * TILE_SIZE + 6, 3, 1, '#ea580c');
  // High Crimson-Gold Phoenix Throne Backrest & Armrests (at 15, 5)
  px(ctx, 15 * TILE_SIZE - 2, 4 * TILE_SIZE + 8, TILE_SIZE + 4, 15, '#451a03');
  px(ctx, 15 * TILE_SIZE, 4 * TILE_SIZE + 9, TILE_SIZE, 13, '#991b1b');
  px(ctx, 15 * TILE_SIZE + 2, 4 * TILE_SIZE + 10, TILE_SIZE - 4, 10, '#dc2626');
  px(ctx, 15 * TILE_SIZE + 5, 4 * TILE_SIZE + 11, 6, 4, '#fde047');
  px(ctx, 15 * TILE_SIZE - 3, 5 * TILE_SIZE + 3, 4, 8, '#b45309');
  px(ctx, 16 * TILE_SIZE - 1, 5 * TILE_SIZE + 3, 4, 8, '#b45309');
  for (const bx of [12, 18] as const) {
    const gx = bx * TILE_SIZE + 2;
    const gy = 4 * TILE_SIZE;
    px(ctx, gx, gy + 2, 12, 12, '#451a03');
    px(ctx, gx + 1, gy + 3, 10, 10, '#fbbf24');
    px(ctx, gx + 2, gy + 4, 8, 8, '#dc2626');
    px(ctx, gx - 1, gy, 14, 3, '#991b1b');
  }

  // NW Royal Relic & Ancient Scroll Library (x=4..7, y=3..8)
  for (let x = 4; x <= 7; x++) {
    const sx = x * TILE_SIZE + 1;
    const sy = 3 * TILE_SIZE + 1;
    px(ctx, sx, sy, 14, 14, '#451a03');
    px(ctx, sx + 1, sy + 2, 12, 10, '#78350f');
    px(ctx, sx + 2, sy + 3, 3, 3, '#fef3c7');
    px(ctx, sx + 6, sy + 3, 3, 3, '#2dd4bf');
    px(ctx, sx + 2, sy + 7, 3, 3, '#ef4444');
    px(ctx, sx + 6, sy + 7, 4, 3, '#fde047');
  }
  // Low Lacquered Calligraphy Table (5..6, 5) + Two Red Zabuton Floor Cushions (4,5) & (7,5) + Bonsai (4,7)
  px(ctx, 4 * TILE_SIZE + 3, 5 * TILE_SIZE + 3, 10, 10, '#991b1b');
  px(ctx, 4 * TILE_SIZE + 5, 5 * TILE_SIZE + 5, 6, 6, '#dc2626');
  px(ctx, 7 * TILE_SIZE + 3, 5 * TILE_SIZE + 3, 10, 10, '#991b1b');
  px(ctx, 7 * TILE_SIZE + 5, 5 * TILE_SIZE + 5, 6, 6, '#dc2626');
  px(ctx, 5 * TILE_SIZE + 2, 5 * TILE_SIZE + 2, 2 * TILE_SIZE - 4, 12, '#1e293b');
  px(ctx, 5 * TILE_SIZE + 3, 5 * TILE_SIZE + 3, 2 * TILE_SIZE - 6, 9, '#92400e');
  px(ctx, 5 * TILE_SIZE + 6, 5 * TILE_SIZE + 5, 11, 5, '#fef9c3');
  px(ctx, 6 * TILE_SIZE + 4, 5 * TILE_SIZE + 5, 4, 4, '#d97706');
  // Bonsai pot at (4, 7)
  px(ctx, 4 * TILE_SIZE + 3, 7 * TILE_SIZE + 8, 10, 5, '#1e293b');
  px(ctx, 4 * TILE_SIZE + 5, 7 * TILE_SIZE + 4, 6, 5, '#78350f');
  drawPixelOval(ctx, 4 * TILE_SIZE + 8, 7 * TILE_SIZE + 3, 5, 4, '#15803d');

  // NE Imperial Strategy & Samurai Armory Hall (x=23..26, y=3..8)
  for (const ax of [23, 26] as const) {
    const sx = ax * TILE_SIZE + 2;
    const sy = 3 * TILE_SIZE + 1;
    px(ctx, sx + 2, sy + 1, 8, 13, '#1e293b');
    px(ctx, sx + 3, sy + 2, 6, 6, '#991b1b');
    px(ctx, sx + 4, sy, 4, 3, '#fbbf24');
    px(ctx, sx + 2, sy + 8, 8, 4, '#dc2626');
  }
  // Katana Sword Rack (24..25, 3)
  px(ctx, 24 * TILE_SIZE + 2, 3 * TILE_SIZE + 2, 2 * TILE_SIZE - 4, 12, '#451a03');
  px(ctx, 24 * TILE_SIZE + 5, 3 * TILE_SIZE + 4, 2 * TILE_SIZE - 10, 2, '#e2e8f0');
  px(ctx, 24 * TILE_SIZE + 5, 3 * TILE_SIZE + 8, 2 * TILE_SIZE - 10, 2, '#cbd5e1');
  px(ctx, 25 * TILE_SIZE + 6, 3 * TILE_SIZE + 4, 3, 6, '#fbbf24');
  // Tactical File Island Sand-Map Table (24..25, 5) + Clan War Banner (26, 7)
  px(ctx, 24 * TILE_SIZE + 2, 5 * TILE_SIZE + 2, 2 * TILE_SIZE - 4, 13, '#1e293b');
  px(ctx, 24 * TILE_SIZE + 3, 5 * TILE_SIZE + 3, 2 * TILE_SIZE - 6, 10, '#0c4a6e');
  px(ctx, 24 * TILE_SIZE + 5, 5 * TILE_SIZE + 5, 5, 4, '#ea580c');
  px(ctx, 24 * TILE_SIZE + 18, 5 * TILE_SIZE + 5, 6, 4, '#14b8a6');
  px(ctx, 24 * TILE_SIZE + 12, 5 * TILE_SIZE + 7, 5, 4, '#16a34a');
  px(ctx, 26 * TILE_SIZE + 5, 7 * TILE_SIZE + 1, 6, 13, '#7f1d1d');
  px(ctx, 26 * TILE_SIZE + 6, 7 * TILE_SIZE + 2, 4, 8, '#ef4444');
  px(ctx, 26 * TILE_SIZE + 7, 7 * TILE_SIZE + 4, 2, 3, '#fde047');

  // Open Fusuma Doorway Sliding Tracks (Shikii) & Tucked Side Panels at Upper Chamber Thresholds (y=9)
  for (const fxStart of [4, 23] as const) {
    const fx = fxStart * TILE_SIZE;
    const fy = 9 * TILE_SIZE - 2;
    px(ctx, fx, fy, 4 * TILE_SIZE, 5, '#451a03');
    px(ctx, fx + 1, fy + 1, 4 * TILE_SIZE - 2, 3, '#92400e');
    px(ctx, fx + 2, fy + 2, 4 * TILE_SIZE - 4, 1, '#5c2e14');
    // Slid-open cream/gold Fusuma leaves flanking doorway jambs
    px(ctx, fx + 1, fy - 4, 8, 8, '#fef3c7');
    px(ctx, fx + 2, fy - 3, 6, 2, '#d97706');
    px(ctx, fx + 4 * TILE_SIZE - 9, fy - 4, 8, 8, '#fef3c7');
    px(ctx, fx + 4 * TILE_SIZE - 8, fy - 3, 6, 2, '#d97706');
  }

  // 5. Draw Cutaway Corners & Kyoto Shoji Perimeter Walls cleanly over corner overlaps
  drawCornerCutawayFrame(ctx);

  // Noren Wing Walls (y = 20)
  for (const [nx, nw] of [
    [1, 4],
    [26, 4],
  ] as const) {
    px(ctx, nx * TILE_SIZE, 20 * TILE_SIZE + 2, nw * TILE_SIZE, 14, '#451a03');
    px(ctx, nx * TILE_SIZE + 1, 20 * TILE_SIZE + 3, nw * TILE_SIZE - 2, 10, '#78350f');
    px(ctx, nx * TILE_SIZE + 2, 20 * TILE_SIZE, nw * TILE_SIZE - 4, 4, '#064e3b');
  }

  // 6. Natural Koi Ponds with Single Red Taiko-bashi Bridge + Wing Byōbu Screens & Garden Trees
  drawNaturalKoiPondWithTaikoBridge(ctx, 6, false);
  drawNaturalKoiPondWithTaikoBridge(ctx, 22, true);
  drawGoldenByobuScreen(ctx, 1, 12, false);
  drawGoldenByobuScreen(ctx, 29, 12, true);
  for (const [gx, trimCol] of [
    [3, '#f472b6'],
    [27, '#fbbf24'],
  ] as const) {
    const dx = gx * TILE_SIZE - 4;
    const dy = 14 * TILE_SIZE + 5;
    px(ctx, dx + 1, dy + 2, 24, 12, 'rgba(0,0,0,0.3)');
    px(ctx, dx, dy, 24, 12, '#1e293b');
    px(ctx, dx + 1, dy + 1, 22, 10, '#7f1d1d');
    px(ctx, dx + 2, dy + 2, 20, 8, '#991b1b');
    px(ctx, dx + 2, dy + 8, 20, 1, trimCol);
    px(ctx, dx + 20, dy + 6, 3, 3, '#d97706');
  }
  for (const [tx, ty] of [
    [2, 11],
    [2, 18],
    [28, 11],
    [28, 18],
  ] as const) {
    drawGnarledSakuraTrunk(ctx, tx, ty);
  }

  // 7. Monumental Pillar Octagonal Plinths & Diagonal Floor Cast Shadows (Shafts & Banners drawn in Overhead!)
  for (const [pxTile, pyTile] of PILLAR_POSITIONS) {
    const bx = pxTile * TILE_SIZE;
    const by = pyTile * TILE_SIZE;
    // Diagonal cast floor shadow toward NW/NE
    for (let s = 0; s < 14; s++) {
      px(ctx, bx + 4 + s, by + 6 - Math.floor(s * 0.4), 8, 4, 'rgba(15, 23, 42, 0.20)');
    }
    px(ctx, bx, by + 4, TILE_SIZE, 11, '#334155');
    px(ctx, bx + 1, by + 5, TILE_SIZE - 2, 9, '#cbd5e1');
    px(ctx, bx + 2, by + 6, TILE_SIZE - 4, 6, '#7f1d1d');
    px(ctx, bx + 3, by + 7, TILE_SIZE - 6, 4, '#dc2626');
  }

  // 8. Foyer Stations (Ema Pavilion, 4-Seal Chronicle, SE Miko Attendant & Sanbō Altar, 5-Tier Suzu Bell Torii, Exit Mat)
  {
    const ex0 = 5 * TILE_SIZE + 2;
    const ey0 = 22 * TILE_SIZE + 1;
    px(ctx, ex0 + 2, ey0 + 27, 40, 4, 'rgba(0,0,0,0.32)');
    px(ctx, ex0, ey0 + 2, 44, 27, '#451a03');
    px(ctx, ex0 + 2, ey0 + 4, 40, 23, '#92400e');
    px(ctx, ex0 - 1, ey0 + 1, 46, 4, '#064e3b');
    px(ctx, ex0 + 1, ey0 + 2, 42, 2, '#14b8a6');
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 5; col++) {
        px(ctx, ex0 + 4 + col * 7, ey0 + 8 + row * 8, 5, 6, (row + col) % 2 === 0 ? '#fef3c7' : '#fbcfe8');
        px(ctx, ex0 + 6 + col * 7, ey0 + 7 + row * 8, 1, 2, '#dc2626');
      }
    }
  }
  {
    const cx = 9 * TILE_SIZE + 2;
    const cy = 24 * TILE_SIZE + 2;
    px(ctx, cx + 2, cy + 26, 40, 4, 'rgba(0,0,0,0.32)');
    px(ctx, cx, cy, 44, 28, '#1e293b');
    px(ctx, cx + 2, cy + 2, 40, 24, '#78350f');
    px(ctx, cx + 2, cy + 2, 40, 2, '#fbbf24');
    px(ctx, cx + 5, cy + 6, 15, 13, '#fef3c7');
    px(ctx, cx + 24, cy + 6, 15, 13, '#ccfbf1');
  }
  {
    const bx = 23 * TILE_SIZE + 2;
    const by = 22 * TILE_SIZE + 1;
    px(ctx, bx + 2, by + 27, 40, 4, 'rgba(0,0,0,0.32)');
    px(ctx, bx, by + 24, 44, 5, '#451a03');
    px(ctx, bx + 3, by + 3, 4, 23, '#991b1b');
    px(ctx, bx + 37, by + 3, 4, 23, '#991b1b');
    px(ctx, bx - 1, by + 1, 46, 4, '#064e3b');
    px(ctx, bx + 2, by + 2, 40, 2, '#14b8a6');
    px(ctx, bx + 3, by + 6, 38, 2, '#fbbf24');
    const bellCols = ['#f59e0b', '#38bdf8', '#2dd4bf', '#f472b6', '#fde047'];
    for (let i = 0; i < 5; i++) {
      const ix = bx + 7 + i * 7;
      px(ctx, ix - 1, by + 8, 5, 8, '#0f172a');
      px(ctx, ix, by + 9, 3, 6, bellCols[i]);
      px(ctx, ix + 1, by + 15, 1, 3, '#f8fafc');
    }
  }
  // SE Sanbō Lacquer Offering Table (21, 24)
  {
    const sx = 21 * TILE_SIZE + 1;
    const sy = 24 * TILE_SIZE + 2;
    px(ctx, sx, sy + 2, 14, 11, '#451a03');
    px(ctx, sx + 1, sy + 3, 12, 8, '#991b1b');
    px(ctx, sx + 2, sy + 4, 10, 5, '#fbbf24');
    px(ctx, sx + 3, sy + 1, 3, 4, '#f8fafc');
    px(ctx, sx + 9, sy + 1, 3, 4, '#fde047');
  }
  // Foyer Balance Accents: Silk Zabuton Prayer Cushions, Corner Potted Bamboo & Low Andon Floor Lanterns
  for (const [zx, zy, col, trim] of [
    [5, 25, '#991b1b', '#fde047'],
    [7, 25, '#991b1b', '#fde047'],
    [23, 25, '#064e3b', '#fde047'],
    [25, 25, '#064e3b', '#fde047'],
  ] as const) {
    const px0 = zx * TILE_SIZE + 3;
    const py0 = zy * TILE_SIZE + 3;
    px(ctx, px0, py0, 10, 10, col);
    px(ctx, px0 + 1, py0 + 1, 8, 8, trim);
    px(ctx, px0 + 2, py0 + 2, 6, 6, col);
  }
  for (const pxCorner of [4, 26] as const) {
    const bx = pxCorner * TILE_SIZE + 3;
    const by = 21 * TILE_SIZE + 4;
    px(ctx, bx + 1, by + 6, 8, 5, '#1e293b');
    px(ctx, bx + 3, by + 1, 4, 6, '#15803d');
    px(ctx, bx + 2, by, 6, 3, '#22c55e');
  }
  for (const ax of [8, 22] as const) {
    const lx = ax * TILE_SIZE + 4;
    const ly = 21 * TILE_SIZE + 2;
    px(ctx, lx, ly + 8, 8, 4, '#451a03');
    px(ctx, lx + 1, ly + 1, 6, 8, '#fef9c3');
    px(ctx, lx + 2, ly + 3, 4, 4, '#fbbf24');
    px(ctx, lx, ly, 8, 2, '#78350f');
  }
  // Flame Braziers (10, 4) & (20, 4) + Entry Stone Tōrō Lanterns (12, 25) & (18, 25)
  for (const [bx, by] of [
    [10, 4],
    [20, 4],
  ] as const) {
    const px0 = bx * TILE_SIZE + 2;
    const py0 = by * TILE_SIZE + 3;
    px(ctx, px0, py0 + 6, 12, 6, '#334155');
    px(ctx, px0 + 2, py0 + 2, 8, 5, '#b45309');
  }
  for (const [lx, ly] of [
    [12, 25],
    [18, 25],
  ] as const) {
    const sx = lx * TILE_SIZE + 2;
    const sy = ly * TILE_SIZE;
    px(ctx, sx + 1, sy + 11, 10, 4, '#334155');
    px(ctx, sx + 4, sy + 7, 4, 5, '#94a3b8');
    px(ctx, sx + 2, sy + 2, 8, 5, '#1e293b');
    px(ctx, sx + 4, sy + 3, 4, 3, '#f59e0b');
    px(ctx, sx + 1, sy, 10, 2, '#064e3b');
  }

  // Exit Mat (15, 27)
  const ex = 15 * TILE_SIZE;
  const ey = (CELESTIA_ROWS - 1) * TILE_SIZE;
  px(ctx, ex - 1, ey, TILE_SIZE + 2, TILE_SIZE, '#181425');
  px(ctx, ex, ey + 1, TILE_SIZE, TILE_SIZE - 2, '#b45309');
  px(ctx, ex + 1, ey + 4, TILE_SIZE - 2, 10, '#b91c1c');
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 7, '#fef08a', 1, 'center');

  return c;
}

export function renderCelestiaScene(ctx: CanvasRenderingContext2D, tick: number): void {
  if (!cachedCelestiaBg) {
    cachedCelestiaBg = buildCelestiaBackgroundCanvas();
  }
  ctx.drawImage(cachedCelestiaBg, 0, 0);

  const sealObsidian = isCitadelSealUnlocked('inferno-citadel');
  const sealSkywind = isCitadelSealUnlocked('zephyr-citadel');
  const sealFrostspire = isCitadelSealUnlocked('frost-citadel');
  const sealCelestia = isCitadelSealUnlocked('celestia-citadel');
  const bob = Math.round(Math.sin(tick * 0.08) * 1.5);

  // 1. Live Yata Solar Mirror Glow atop North Altar (15.5, 30px)
  const mx = Math.round(15.5 * TILE_SIZE);
  const my = 30;
  if (sealCelestia) {
    ctx.fillStyle = 'rgba(253, 224, 71, 0.14)';
    ctx.beginPath();
    ctx.moveTo(mx - 14, 42);
    ctx.lineTo(mx + 14, 42);
    ctx.lineTo(mx + 34, 98);
    ctx.lineTo(mx - 34, 98);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = sealCelestia ? 'rgba(253, 224, 71, 0.28)' : 'rgba(186, 230, 253, 0.18)';
  ctx.beginPath();
  ctx.arc(mx, my, 11 + Math.sin(tick * 0.06) * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = sealCelestia ? '#fde047' : '#e0f2fe';
  ctx.beginPath();
  ctx.arc(mx, my, 5, 0, Math.PI * 2);
  ctx.fill();
  px(ctx, mx - 2, my - 2, 4, 4, sealCelestia ? '#f97316' : '#38bdf8');

  // 2. Refined Diagonal Volumetric Sunbeams from North & Wing Shoji (ZERO yellow discs!)
  const beamAlpha = (0.05 + 0.015 * Math.sin(tick * 0.025)).toFixed(3);
  ctx.fillStyle = `rgba(254, 249, 195, ${beamAlpha})`;
  for (const bx of [86, 118, 354, 386] as const) {
    ctx.beginPath();
    ctx.moveTo(bx, 38);
    ctx.lineTo(bx + 20, 38);
    ctx.lineTo(bx + 54, 152);
    ctx.lineTo(bx + 24, 152);
    ctx.closePath();
    ctx.fill();
  }

  // 3. Foyer 4-Seal Chronicle Live Elemental Gems (9..11, 24..25)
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

  // 4. Animated Pixel Shrine Maiden (Miko) Attendant in SE Foyer (20, 24)
  {
    const mx0 = 20 * TILE_SIZE + 3;
    const my0 = 24 * TILE_SIZE + 1 + Math.round(Math.sin(tick * 0.07) * 0.6);
    drawPixelOval(ctx, 20 * TILE_SIZE + 8, 24 * TILE_SIZE + 14, 5, 2, 'rgba(15,23,42,0.32)');
    px(ctx, mx0 + 2, my0 + 8, 6, 5, '#dc2626'); // crimson hakama
    px(ctx, mx0 + 2, my0 + 4, 6, 4, '#f8fafc'); // white kosode
    px(ctx, mx0 + 3, my0, 4, 4, '#fed7aa'); // face
    px(ctx, mx0 + 2, my0 - 1, 6, 2, '#1e293b'); // dark hair
    px(ctx, mx0 + 7, my0, 2, 2, '#ef4444'); // red ribbon
  }

  // 5. Swimming Koi, Ripples & Shishi-Odoshi Water Drops in Both Organic Koi Ponds
  for (const [cxBase, phase] of [
    [7.5 * TILE_SIZE, 0],
    [23.5 * TILE_SIZE, 1.8],
  ] as const) {
    for (let k = 0; k < 4; k++) {
      const cy = 12 * TILE_SIZE + k * 28 + Math.sin(tick * 0.032 + k + phase) * 6;
      const cx = cxBase + Math.cos(tick * 0.045 + k * 2 + phase) * 9;
      const col = k % 2 === 0 ? '#f97316' : '#f8fafc';
      px(ctx, cx - 2, cy - 1, 5, 2, col);
      px(ctx, cx, cy - 1, 2, 1, k % 2 === 0 ? '#fef08a' : '#dc2626');
    }
    const rp = (tick * 0.025 + phase * 0.2) % 1;
    ctx.strokeStyle = `rgba(224, 242, 254, ${(0.5 * (1 - rp)).toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cxBase, 16.5 * TILE_SIZE, 3 + rp * 7, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 6. Prominent Faceted Sacred Magatama Jewel & Orbiting Gold Motes in Open Center Basin (15, 14)
  {
    const rotCx = 15.5 * TILE_SIZE;
    const rotCy = 14.5 * TILE_SIZE;
    const cy = rotCy - 3 + bob;
    const rp = (tick * 0.03) % 1;
    ctx.strokeStyle = `rgba(94, 234, 212, ${(0.55 * (1 - rp)).toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(rotCx, rotCy, 4 + rp * 8, 0, Math.PI * 2);
    ctx.stroke();

    // Faceted glowing crystal centerpiece
    ctx.fillStyle = sealCelestia ? '#fde047' : '#2dd4bf';
    ctx.beginPath();
    ctx.moveTo(rotCx, cy - 8);
    ctx.lineTo(rotCx + 6, cy);
    ctx.lineTo(rotCx, cy + 8);
    ctx.lineTo(rotCx - 6, cy);
    ctx.closePath();
    ctx.fill();
    px(ctx, rotCx - 2, cy - 4, 3, 5, '#ffffff');
    // Orbiting gold spirit motes
    for (let m = 0; m < 4; m++) {
      const a = tick * 0.05 + (m * Math.PI) / 2;
      px(ctx, rotCx + Math.cos(a) * 11, rotCy + Math.sin(a) * 6 - 1, 2, 2, '#fde047');
    }
  }

  // 7. Flickering Flame Braziers, Low Foyer Andon Halos, Guardian Incense & Sakura Petals
  for (const [fx, fy] of [
    [10 * TILE_SIZE + 8, 4 * TILE_SIZE + 2],
    [20 * TILE_SIZE + 8, 4 * TILE_SIZE + 2],
  ] as const) {
    const fl = Math.round(Math.sin(tick * 0.16 + fx) * 1.5);
    px(ctx, fx - 3, fy + fl - 2, 6, 5, '#ea580c');
    px(ctx, fx - 2, fy + fl - 5, 4, 4, '#fef08a');
  }
  const andonGlow = (0.14 + 0.06 * Math.sin(tick * 0.1)).toFixed(2);
  ctx.fillStyle = `rgba(253, 224, 71, ${andonGlow})`;
  for (const ax of [8 * TILE_SIZE + 8, 22 * TILE_SIZE + 8] as const) {
    ctx.beginPath();
    ctx.arc(ax, 21 * TILE_SIZE + 6, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const ix of [3 * TILE_SIZE + 17, 27 * TILE_SIZE + 17] as const) {
    const iy = 14 * TILE_SIZE + 9 - ((tick * 0.25) % 11);
    px(ctx, ix + Math.round(Math.sin(tick * 0.08 + ix)), iy, 1, 2, 'rgba(241, 245, 249, 0.55)');
  }
  for (let i = 0; i < 22; i++) {
    const pxPos = ((i * 41 + Math.sin(tick * 0.02 + i) * 18) % (CELESTIA_COLS * TILE_SIZE - 48)) + 24;
    const pyPos = ((i * 31 + tick * 0.3) % ((CELESTIA_ROWS - 5) * TILE_SIZE)) + 52;
    px(ctx, pxPos, pyPos, 2, 2, i % 2 === 0 ? 'rgba(251, 207, 232, 0.78)' : 'rgba(244, 114, 182, 0.7)');
  }

  // 8. Pulsing 4-Corner DS Selection Reticle on active station
  if (highlightedStationId && highlightUntilTick > 0) {
    highlightUntilTick -= 1;
    const hp = CELESTIA_PROPS.find((p) => p.id === highlightedStationId);
    if (hp) {
      const rx = hp.x * TILE_SIZE - 2;
      const ry = hp.y * TILE_SIZE - 2;
      const rw = hp.w * TILE_SIZE + 4;
      const rh = hp.h * TILE_SIZE + 4;
      const col = Math.floor(tick / 10) % 2 === 0 ? '#fde047' : '#38bdf8';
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

  // 9. Three Live Animated Celestia Digimon Guardians + Impulse Waves
  drawDigiInteriorGuardians(ctx, CELESTIA_GUARDIANS, tick);
  renderDigiWaves(ctx, 'digi-celestia', 15.5 * TILE_SIZE, 14.5 * TILE_SIZE);
}

/**
 * Overhead depth pass drawn AFTER character sprite:
 * - Tall 3.25-tile (52px) Monumental Vermilion Pillars with cylindrical shading & waving silk Nobori banners
 * - Heavy Noren Gate Beam & 5-Panel Embroidered Curtains at y=20
 * - Multi-cluster asymmetric blossoming Sakura canopies (never plain round blobs!)
 */
export function renderCelestiaOverhead(ctx: CanvasRenderingContext2D, tick: number): void {
  // 1. Tall Monumental Pillars (52px tall!) & Waving Imperial Nobori Banners
  for (const [tx, ty, bannerCol] of PILLAR_POSITIONS) {
    const x = tx * TILE_SIZE + 2;
    const topY = ty * TILE_SIZE - 42;
    // Tall shaded vermilion column shaft rising 52px up
    px(ctx, x, topY, 12, 52, '#7f1d1d');
    px(ctx, x + 2, topY, 8, 52, '#dc2626');
    px(ctx, x + 3, topY + 2, 2, 48, '#f87171');
    // Imperial gold crown bracket & collar rings
    px(ctx, x - 2, topY - 2, 16, 4, '#b45309');
    px(ctx, x - 1, topY - 1, 14, 2, '#fde047');
    px(ctx, x + 1, ty * TILE_SIZE + 4, 10, 2, '#fbbf24');
    // Waving 26px silk Nobori banner hanging along upper shaft
    const bw = Math.round(Math.sin(tick * 0.05 + tx + ty) * 1.1);
    px(ctx, x + 2 + bw, topY + 6, 8, 26, '#0f172a');
    px(ctx, x + 3 + bw, topY + 7, 6, 23, bannerCol);
    px(ctx, x + 5 + bw, topY + 11, 2, 3, '#fde047');
    px(ctx, x + 5 + bw, topY + 17, 2, 3, '#fde047');
    px(ctx, x + 5 + bw, topY + 23, 2, 3, '#fde047');
  }

  // 2. Heavy Cedar & Jade Noren Gate Lintels + Grand 5-Panel Curtains across Center Archway (x=13..17, y=20)
  const ny = 20 * TILE_SIZE - 16;
  px(ctx, 12 * TILE_SIZE + 2, ny, 7 * TILE_SIZE - 4, 5, '#064e3b');
  px(ctx, 12 * TILE_SIZE + 4, ny + 1, 7 * TILE_SIZE - 8, 2, '#14b8a6');
  px(ctx, 12 * TILE_SIZE + 4, ny + 5, 7 * TILE_SIZE - 8, 2, '#b45309');
  const sway = Math.round(Math.sin(tick * 0.045) * 0.9);
  for (let i = 0; i < 5; i++) {
    const cx = 13 * TILE_SIZE + i * TILE_SIZE + 1;
    px(ctx, cx + sway, ny + 7, TILE_SIZE - 2, 14, i % 2 === 0 ? '#0f766e' : '#991b1b');
    px(ctx, cx + 1 + sway, ny + 19, TILE_SIZE - 4, 2, '#fde047');
    px(ctx, cx + 4 + sway, ny + 11, 6, 5, '#fef08a');
  }

  // 3. Organic Multi-Tuft Asymmetric Sakura Canopies above 4 Courtyard Trees
  for (const [tx, ty] of [
    [2, 11],
    [2, 18],
    [28, 11],
    [28, 18],
  ] as const) {
    const cx = tx * TILE_SIZE + 8;
    const cy = ty * TILE_SIZE - 8;
    const sw = Math.round(Math.sin(tick * 0.03 + tx + ty) * 0.8);
    // Layered irregular blossom tufts
    const tufts: ReadonlyArray<[number, number, number, number]> = [
      [-10, 2, 10, 8],
      [9, 3, 10, 7],
      [-2, -6, 12, 9],
      [1, 1, 14, 9],
    ];
    for (const [ox, oy, rx, ry] of tufts) {
      drawPixelOval(ctx, cx + ox + sw, cy + oy, rx, ry, '#831843');
      drawPixelOval(ctx, cx + ox + sw, cy + oy - 1, Math.max(4, rx - 2), Math.max(3, ry - 2), '#db2777');
      drawPixelOval(ctx, cx + ox - 1 + sw, cy + oy - 2, Math.max(3, rx - 5), Math.max(2, ry - 4), '#f9a8d4');
    }
    px(ctx, cx - 5 + sw, cy - 5, 3, 2, '#fdf2f8');
    px(ctx, cx + 4 + sw, cy - 2, 3, 2, '#fdf2f8');
  }

  // 4. Upper Chamber Open Fusuma Doorway Cedar Lintels (Kamoi) at y=9 so hero passes cleanly underneath
  for (const fxStart of [4, 23] as const) {
    const fx = fxStart * TILE_SIZE;
    const fy = 9 * TILE_SIZE - 14;
    px(ctx, fx - 2, fy, 4 * TILE_SIZE + 4, 4, '#451a03');
    px(ctx, fx, fy + 1, 4 * TILE_SIZE, 2, '#b45309');
    px(ctx, fx + 2, fy + 4, 4 * TILE_SIZE - 4, 2, '#064e3b');
  }
}
