import type { PokemonPMDAnimator } from '../pokemonPMDAnimator';
import {
  SKY_PLUMES_META,
  getSkyPlumes,
  type SkyInteriorProp,
  type SkyPlumeKey,
} from '../skyInteriorShared';
import {
  drawSkyGuardians,
  renderSkyWaves,
  type SkyGuardianPlacement,
} from './skySceneBase';
import {
  drawCastShadowRect,
  drawPixelEllipse,
  drawPixelLine,
  drawPixelRadialGlow,
  pxRect,
} from '../skyCastle/skyCastleArtHelpers';
import { drawRoseWindow } from '../skyCastle/buildings/skyCastleBuildingKit';
import { TILE_SIZE } from '../sprites';
import { drawPixelText } from '../devScene';
import type { Dir } from '../types';

export const CHAPEL_COLS = 31;
export const CHAPEL_ROWS = 27;
export const CHAPEL_FRAME_BG = '#0B1226';
export const CHAPEL_SPAWN: { x: number; y: number; dir: Dir } = { x: 15, y: 24, dir: 'up' };
export const CHAPEL_EXIT_TILE = { x: 15, y: 26 };

export interface ChapelLabelSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  lift?: number;
  anchorBelow?: boolean;
  belowOffset?: number;
  proximity?: boolean;
}

export const CHAPEL_LABELS: Record<string, ChapelLabelSpec> = {
  'radiant-altar': { x: 13, y: 3, w: 5, h: 2, lift: 0.45, proximity: true },
  arceus: { x: 15, y: 5, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  'honors-scroll': { x: 4, y: 9, w: 2, h: 2, lift: 0.55, proximity: true },
  'sapphire-belfry': { x: 25, y: 9, w: 2, h: 2, lift: 0.55, proximity: true },
  seraphimon: { x: 6, y: 13, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  sakuyamon: { x: 24, y: 13, w: 1, h: 1, anchorBelow: true, belowOffset: 0.22, proximity: true },
  'bell-resonance-font': { x: 15, y: 13, w: 1, h: 1, lift: 1.0, proximity: true },
  'vow-lectern': { x: 4, y: 16, w: 2, h: 2, lift: 0.55, proximity: true },
  'plume-sanctuary': { x: 25, y: 16, w: 2, h: 2, lift: 0.55, proximity: true },
};

export const CHAPEL_PROPS: SkyInteriorProp[] = [
  {
    id: 'arceus',
    kind: 'npc',
    x: 15,
    y: 5,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:chapel:arceus' },
    label: '✨ Arceus · Light Sovereign',
    style: 'sky-chapel',
    scrollTarget: 'chapel-trial',
    hint: 'Arceus stands at Avalon’s radiant high altar! Chime all 3 Sapphire Sky-Bell Hymns below to claim the Plume of Radiance.',
  },
  {
    id: 'radiant-altar',
    kind: 'prop',
    x: 13,
    y: 3,
    w: 5,
    h: 2,
    target: { type: 'event', name: 'sky:chapel:altar' },
    label: '⛪ Radiant Sapphire Altar',
    style: 'sky-chapel',
    scrollTarget: 'chapel-trial',
    hint: 'Stepped sacred marble altar dressed in sapphire & antique gold beneath the luminous Rose Window.',
  },
  {
    id: 'honors-scroll',
    kind: 'prop',
    x: 4,
    y: 9,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:chapel:honors' },
    label: '📜 Sacred Vow Scroll',
    style: 'sky-chapel',
    scrollTarget: 'chapel-lore',
    hint: 'Illuminated sapphire parchment recording the Three Ancient Vows of the Sky Wardens.',
  },
  {
    id: 'sapphire-belfry',
    kind: 'prop',
    x: 25,
    y: 9,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:chapel:belfry' },
    label: '🔔 Golden Bell Chimes',
    style: 'sky-chapel',
    scrollTarget: 'chapel-trial',
    hint: 'Three tuned golden sanctuary bells vibrating at C5, E5 & G5 to sanctify the final Celestial Plume.',
  },
  {
    id: 'seraphimon',
    kind: 'npc',
    x: 6,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:chapel:seraphimon' },
    label: '🕊️ Seraphimon',
    style: 'sky-chapel',
    scrollTarget: 'chapel-lore',
    hint: 'Guardian of Seven Heavens — keeps eternal vigil over the Sapphire Basilica and sanctifies weary travelers.',
  },
  {
    id: 'sakuyamon',
    kind: 'npc',
    x: 24,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:chapel:sakuyamon' },
    label: '🦊 Sakuyamon · Invocation Sage',
    style: 'sky-chapel',
    scrollTarget: 'chapel-lore',
    hint: 'Fox Mystic of the Sapphire Choir — channels purifying radiance into every traveler’s party before high summit trials.',
  },
  {
    id: 'bell-resonance-font',
    kind: 'prop',
    x: 15,
    y: 13,
    w: 1,
    h: 1,
    target: { type: 'event', name: 'sky:chapel:font' },
    label: '💧 Sanctuary Halo Font',
    style: 'sky-chapel',
    scrollTarget: 'chapel-trial',
    hint: 'Sacred azure reflection font anchored at the basilica crossing — unite all 6 Plumes to awaken Grand Sky Plaza!',
  },
  {
    id: 'vow-lectern',
    kind: 'prop',
    x: 4,
    y: 16,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:chapel:lectern' },
    label: '✉️ Sacred Reliquary Stele',
    style: 'sky-chapel',
    scrollTarget: 'chapel-lore',
    hint: 'Inscribed marble vow stele preserving Avalon’s Oath of Cloud & Starlight.',
  },
  {
    id: 'plume-sanctuary',
    kind: 'prop',
    x: 25,
    y: 16,
    w: 2,
    h: 2,
    target: { type: 'event', name: 'sky:chapel:sanctuary' },
    label: '🕯️ Prayer Candle Rack',
    style: 'sky-chapel',
    scrollTarget: 'chapel-plumes-ledger',
    hint: 'Votive candle rack & Six Plumes tracker lighting your progress toward awakening Avalon’s Azure Crystal.',
  },
  {
    id: 'exit',
    kind: 'exit',
    x: 15,
    y: 26,
    w: 1,
    h: 1,
    target: { type: 'place', id: 'sky-castle' },
    label: 'Exit',
    style: 'sky-chapel',
    hideLabel: true,
  },
];

const GUARDIANS: SkyGuardianPlacement[] = [
  { kind: 'pmd', id: 'arceus', tx: 15, ty: 5, facing: 'down', scaleFactor: 0.92, fallbackColor: '#fef08a' },
  { kind: 'digimon', id: 'seraphimon', tx: 6, ty: 13, facing: 'right', scaleFactor: 0.85, fallbackColor: '#60a5fa' },
  { kind: 'digimon', id: 'sakuyamon', tx: 24, ty: 13, facing: 'left', scaleFactor: 0.85, fallbackColor: '#facc15' },
];

// 6 Sturdy Carved Marble Colonnade Pillars (3 Left, 3 Right)
const SANCTUARY_PILLARS: ReadonlyArray<readonly [number, number]> = [
  [10, 10],
  [20, 10],
  [10, 14],
  [20, 14],
  [10, 18],
  [20, 18],
];

// 4 Dimensional Cathedral Choir Pews flanking Nave Carpet
const CHOIR_PEWS: ReadonlyArray<{ x: number; y: number; w: number }> = [
  { x: 10, y: 20, w: 3 },
  { x: 10, y: 22, w: 3 },
  { x: 18, y: 20, w: 3 },
  { x: 18, y: 22, w: 3 },
];

// Twin Entry Narthex Carved Marble-Gold Candelabra Pedestals
const ENTRY_CANDELABRA: ReadonlyArray<readonly [number, number]> = [
  [13, 24],
  [17, 24],
];

function isWalkableFloorBase(x: number, y: number): boolean {
  // High Chancel Dais (y = 3..5, x = 10..20)
  if (y >= 3 && y <= 5 && x >= 10 && x <= 20) return true;
  // Wide Carved Chancel Stairs (y = 6, x = 13..17)
  if (y === 6 && x >= 13 && x <= 17) return true;
  // Cruciform Chancel Crossing Neck (y = 7..8, x = 10..20)
  if (y >= 7 && y <= 8 && x >= 10 && x <= 20) return true;
  // Wide Basilica Crossing & West/East Cloister Wings (y = 9..17, x = 2..28)
  if (y >= 9 && y <= 17 && x >= 2 && x <= 28) return true;
  // Sunlit Basilica Nave (y = 18..23, x = 7..23; Twin Reflection Canals at x=7..8 & 22..23 blocked below)
  if (y >= 18 && y <= 23 && x >= 7 && x <= 23) return true;
  // South Entry Narthex (y = 24..25, x = 12..18)
  if (y >= 24 && y <= 25 && x >= 12 && x <= 18) return true;
  // Exit threshold tile
  if (x === CHAPEL_EXIT_TILE.x && y === CHAPEL_EXIT_TILE.y) return true;
  return false;
}

function isInsideChapelShell(x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= CHAPEL_COLS || y >= CHAPEL_ROWS) return false;
  if (isWalkableFloorBase(x, y)) return true;
  // South Entry Portico thick jambs at y = 26
  if (y === 26 && x >= 10 && x <= 20) return true;
  // Thick 3/4 cutaway wall shell: 3 tiles north (dy=1..3), 2 tiles sides (dx=-2..2), 1 tile south
  for (let dy = -1; dy <= 3; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (isWalkableFloorBase(x + dx, y + dy)) {
        if (y === 0 && (x <= 8 || x >= 22)) return false;
        if (y === 6 && (x === 0 || x === 30)) return false;
        return true;
      }
    }
  }
  return false;
}

export function createChapelCollision(): Uint8Array {
  const coll = new Uint8Array(CHAPEL_COLS * CHAPEL_ROWS);
  coll.fill(1);
  const open = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < CHAPEL_COLS && y < CHAPEL_ROWS) {
      coll[y * CHAPEL_COLS + x] = 0;
    }
  };
  const block = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < CHAPEL_COLS && y < CHAPEL_ROWS) {
      coll[y * CHAPEL_COLS + x] = 1;
    }
  };

  for (let y = 0; y < CHAPEL_ROWS; y++) {
    for (let x = 0; x < CHAPEL_COLS; x++) {
      if (isWalkableFloorBase(x, y)) open(x, y);
    }
  }

  // Radiant Sacred Altar (13..17, 3..4) & Guardians + Sanctuary Halo Font
  for (let y = 3; y <= 4; y++) {
    for (let x = 13; x <= 17; x++) block(x, y);
  }
  block(15, 5);  // Arceus
  block(6, 13);  // Seraphimon
  block(24, 13); // Sakuyamon
  block(15, 13); // Sanctuary Halo Font

  // Four 2x2 Cloister Monuments (cleanly clear of carpets & south gold wall border)
  for (const [bx, by] of [
    [4, 9],
    [25, 9],
    [4, 16],
    [25, 16],
  ] as const) {
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 2; dx++) block(bx + dx, by + dy);
    }
  }

  // 6 Sturdy Carved Marble Columns framing Crossing
  for (const [lx, ly] of SANCTUARY_PILLARS) block(lx, ly);

  // Twin 3/4 Sacred Reflection Canals (x = 7..8 & x = 22..23, y = 18..23)
  for (let y = 18; y <= 23; y++) {
    block(7, y);
    block(8, y);
    block(22, y);
    block(23, y);
  }

  // 4 Dimensional Cathedral Choir Pews & Twin Narthex Candelabra
  for (const pew of CHOIR_PEWS) {
    for (let dx = 0; dx < pew.w; dx++) block(pew.x + dx, pew.y);
  }
  for (const [cx, cy] of ENTRY_CANDELABRA) block(cx, cy);

  return coll;
}

export const CHAPEL_COLLISION = createChapelCollision();

let bgCache: HTMLCanvasElement | null = null;

function drawArchedLancetWindow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  w: number,
  h: number,
  glassHex: string
): void {
  const hw = Math.floor(w / 2);
  pxRect(ctx, cx - 1, topY, 2, 2, '#4a2b06');
  pxRect(ctx, cx - 3, topY + 2, 6, 2, '#d49b27');
  pxRect(ctx, cx - hw + 1, topY + 4, w - 2, 2, '#121C42');
  pxRect(ctx, cx - hw - 1, topY + 6, w + 2, h - 6, '#3b3228');
  pxRect(ctx, cx - hw, topY + 6, w, h - 7, '#121C42');
  pxRect(ctx, cx - hw + 1, topY + 5, w - 2, h - 7, glassHex);
  pxRect(ctx, cx - 1, topY + 3, 2, 2, glassHex);
  pxRect(ctx, cx - hw + 2, topY + 6, Math.max(1, Math.floor(w / 3)), h - 9, '#fef9c3');
  pxRect(ctx, cx - hw + 1, topY + Math.floor(h * 0.48), w - 2, 1, '#121C42');
  pxRect(ctx, cx - hw + 1, topY + Math.floor(h * 0.72), w - 2, 1, '#121C42');
  pxRect(ctx, cx - hw - 1, topY + h - 1, w + 2, 2, '#d49b27');
}

function drawWallPilaster(ctx: CanvasRenderingContext2D, cx: number, topY: number, h: number): void {
  pxRect(ctx, cx - 2, topY, 4, h, '#bfb299');
  pxRect(ctx, cx - 1, topY + 1, 2, h - 2, '#efe6d4');
  pxRect(ctx, cx - 2, topY, 4, 2, '#d49b27');
  pxRect(ctx, cx - 2, topY + h - 2, 4, 2, '#d49b27');
}

function drawCathedralBanner(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  variant: 'sapphire' | 'violet'
): void {
  const h = 21;
  const pal =
    variant === 'sapphire'
      ? { edge: '#0f1738', dark: '#172b69', mid: '#2563eb', emblem: '#fde047' }
      : { edge: '#1e103c', dark: '#4c1d95', mid: '#7e22ce', emblem: '#38bdf8' };
  pxRect(ctx, cx - 5, topY, 10, 2, '#f5c84c');
  pxRect(ctx, cx - 4, topY + 2, 8, h, pal.edge);
  pxRect(ctx, cx - 3, topY + 2, 6, h - 2, pal.dark);
  pxRect(ctx, cx - 2, topY + 3, 4, h - 5, pal.mid);
  pxRect(ctx, cx - 1, topY + 5, 2, h - 8, '#f5c84c');
  pxRect(ctx, cx - 2, topY + 9, 4, 2, pal.emblem);
  pxRect(ctx, cx - 4, topY + h - 2, 3, 3, '#d49b27');
  pxRect(ctx, cx + 1, topY + h - 2, 3, 3, '#d49b27');
}

function drawBalustradeSpan(ctx: CanvasRenderingContext2D, xTiles: number[], yTile: number): void {
  const T = TILE_SIZE;
  for (const bx of xTiles) {
    const px = bx * T;
    const py = yTile * T;
    pxRect(ctx, px, py + T, T, 4, 'rgba(15, 28, 66, 0.24)');
    pxRect(ctx, px, py + 2, T, 14, '#121C42');
    pxRect(ctx, px, py + 3, T, 12, '#e8dec9');
    pxRect(ctx, px, py + 2, T, 2, '#f5c84c');
    for (let cx = 2; cx < T; cx += 5) {
      pxRect(ctx, px + cx, py + 6, 2, 7, '#a6977e');
    }
  }
}

function drawStaticChapelShell(ctx: CanvasRenderingContext2D): void {
  const T = TILE_SIZE;
  const W = CHAPEL_COLS * T;
  const H = CHAPEL_ROWS * T;

  // 1. Clean Midnight Exterior Void (#0B1226)
  pxRect(ctx, 0, 0, W, H, CHAPEL_FRAME_BG);

  // 2. Dark Sapphire Cutaway Wall Caps (#121C42-#1B2B63), Warm Ivory North Walls & Muted Marble Floor
  for (let y = 0; y < CHAPEL_ROWS; y++) {
    for (let x = 0; x < CHAPEL_COLS; x++) {
      if (!isInsideChapelShell(x, y)) continue;
      const px = x * T;
      const py = y * T;

      if (!isWalkableFloorBase(x, y)) {
        const floorAtY1 = y + 1 < CHAPEL_ROWS && isWalkableFloorBase(x, y + 1);
        const floorAtY2 = y + 2 < CHAPEL_ROWS && isWalkableFloorBase(x, y + 2);
        const isBalustradeTile = y === 6 && ((x >= 10 && x <= 12) || (x >= 18 && x <= 20));
        const isApseOuterShoulder = (y === 5 || y === 6) && (x === 9 || x === 21);

        if (floorAtY1 && !isBalustradeTile && !isApseOuterShoulder) {
          // Lower half of unified 32px Warm-Ivory Clerestory + Royal Sapphire Plinth
          pxRect(ctx, px, py, T, T, '#ece2ce');
          pxRect(ctx, px, py + T - 8, T, 1, '#d49b27');
          pxRect(ctx, px, py + T - 7, T, 6, '#121C42');
          pxRect(ctx, px, py + T - 6, T, 3, '#1B2B63');
          pxRect(ctx, px, py + T - 1, T, 1, '#09102A');
        } else if (floorAtY2 && !isApseOuterShoulder) {
          // Upper half of unified 32px Warm-Ivory Clerestory
          pxRect(ctx, px, py, T, T, '#efe6d4');
          pxRect(ctx, px, py, T, 2, '#f5c84c');
          pxRect(ctx, px, py + 2, T, 1, 'rgba(15, 28, 66, 0.24)');
        } else {
          // Monolithic Dark Sapphire Cutaway Wall Cap (zero 16x16 grid seams!)
          pxRect(ctx, px, py, T, T, '#121C42');
          const innerFloorN = y > 0 && isWalkableFloorBase(x, y - 1);
          const innerFloorS = y + 1 < CHAPEL_ROWS && isWalkableFloorBase(x, y + 1);
          const innerFloorW = x > 0 && isWalkableFloorBase(x - 1, y);
          const innerFloorE = x + 1 < CHAPEL_COLS && isWalkableFloorBase(x + 1, y);
          const innerClerestoryS =
            y + 1 < CHAPEL_ROWS &&
            isInsideChapelShell(x, y + 1) &&
            !isWalkableFloorBase(x, y + 1) &&
            y + 3 < CHAPEL_ROWS &&
            isWalkableFloorBase(x, y + 3) &&
            !((y + 1 === 5 || y + 1 === 6) && (x === 9 || x === 21));

          if (innerFloorN) {
            pxRect(ctx, px, py, T, 3, '#1B2B63');
            pxRect(ctx, px, py, T, 1, '#d49b27');
          }
          if (innerFloorS || innerClerestoryS) {
            pxRect(ctx, px, py + T - 3, T, 3, '#1B2B63');
            pxRect(ctx, px, py + T - 2, T, 1, '#f5c84c');
            pxRect(ctx, px, py + T - 1, T, 1, '#09102A');
          }
          if (innerFloorW) {
            pxRect(ctx, px, py, 3, T, '#1B2B63');
            pxRect(ctx, px, py, 1, T, '#d49b27');
          }
          if (innerFloorE) {
            pxRect(ctx, px + T - 3, py, 3, T, '#1B2B63');
            pxRect(ctx, px + T - 1, py, 1, T, '#d49b27');
          }

          if (!isInsideChapelShell(x, y - 1)) pxRect(ctx, px, py, T, 2, '#09102A');
          if (!isInsideChapelShell(x, y + 1)) pxRect(ctx, px, py + T - 2, T, 2, '#09102A');
          if (!isInsideChapelShell(x - 1, y)) pxRect(ctx, px, py, 2, T, '#09102A');
          if (!isInsideChapelShell(x + 1, y)) pxRect(ctx, px + T - 2, py, 2, T, '#09102A');
        }
        continue;
      }

      // Uniform Calmer Warm-Ivory Cathedral Marble Floor (toned glare + ambient shadow)
      const isChancel = y <= 5;
      const checker = (x + y) % 2 === 0;
      const col = isChancel
        ? checker
          ? '#e8dec9'
          : '#ddd0b7'
        : checker
          ? '#dfd5c2'
          : '#d4c8b2';

      pxRect(ctx, px, py, T, T, col);
      pxRect(ctx, px + 1, py + 1, T - 2, 1, 'rgba(255, 250, 240, 0.22)');
      pxRect(ctx, px, py + T - 1, T, 1, 'rgba(18, 28, 66, 0.14)');
      pxRect(ctx, px + T - 1, py, 1, T, 'rgba(18, 28, 66, 0.11)');

      // Soft Ambient Wall-Base Shadow & Royal Sapphire-Gold Perimeter Floor Inlay
      if (!isWalkableFloorBase(x, y - 1)) {
        pxRect(ctx, px, py, T, 3, 'rgba(15, 28, 66, 0.28)');
        pxRect(ctx, px, py + 3, T, 2, 'rgba(15, 28, 66, 0.14)');
        pxRect(ctx, px, py + 5, T, 2, 'rgba(15, 28, 66, 0.06)');
      }
      if (!isWalkableFloorBase(x - 1, y)) {
        pxRect(ctx, px, py, 3, T, 'rgba(15, 28, 66, 0.20)');
        pxRect(ctx, px + 2, py, 1, T, '#121C42');
        pxRect(ctx, px + 3, py, 1, T, '#d49b27');
      }
      if (!isWalkableFloorBase(x + 1, y)) {
        pxRect(ctx, px + T - 3, py, 3, T, 'rgba(15, 28, 66, 0.16)');
        pxRect(ctx, px + T - 3, py, 1, T, '#121C42');
        pxRect(ctx, px + T - 4, py, 1, T, '#d49b27');
      }
      if (!isWalkableFloorBase(x, y + 1)) {
        pxRect(ctx, px, py + T - 2, T, 1, '#121C42');
        pxRect(ctx, px, py + T - 3, T, 1, '#d49b27');
      }
    }
  }

  // Intentional Vertical Gold Mosaic Inlay Seams Separating West & East Cloisters from Crossing
  for (const seamX of [9 * T - 1, 22 * T]) {
    pxRect(ctx, seamX, 9 * T, 1, 9 * T - 3, '#d49b27');
    pxRect(ctx, seamX + (seamX < 15 * T ? 1 : -1), 9 * T, 1, 9 * T - 3, 'rgba(18, 28, 66, 0.34)');
  }

  // 3. Elevated Chancel Balustrades & 5-Tile Shaded Marble Chancel Stairs (y = 6)
  drawBalustradeSpan(ctx, [10, 11, 12, 18, 19, 20], 6);
  for (let s = 0; s < 4; s++) {
    const sy = 6 * T + s * 4;
    pxRect(ctx, 13 * T, sy, 5 * T, 3, s % 2 === 0 ? '#e8dec9' : '#d2c4aa');
    pxRect(ctx, 13 * T, sy + 3, 5 * T, 1, 'rgba(15, 28, 66, 0.28)');
  }

  // 4. Twin Prayer Carpets under Seraphimon & Sakuyamon + Continuous Sapphire Runner (NO yellow oval!)
  // West Cloister Royal Sapphire & Gold Prayer Carpet (x = 4..8, y = 12..14)
  pxRect(ctx, 4 * T + 2, 12 * T + 2, 5 * T - 4, 3 * T - 4, '#0f1738');
  pxRect(ctx, 4 * T + 4, 12 * T + 4, 5 * T - 8, 3 * T - 8, '#172b69');
  pxRect(ctx, 4 * T + 6, 12 * T + 6, 5 * T - 12, 3 * T - 12, '#1d4ed8');
  pxRect(ctx, 4 * T + 3, 12 * T + 3, 5 * T - 6, 1, '#f5c84c');
  pxRect(ctx, 4 * T + 3, 15 * T - 4, 5 * T - 6, 1, '#f5c84c');
  for (const [cx, cy] of [
    [4 * T + 5, 12 * T + 5],
    [9 * T - 8, 12 * T + 5],
    [4 * T + 5, 15 * T - 8],
    [9 * T - 8, 15 * T - 8],
  ] as const) {
    pxRect(ctx, cx, cy, 3, 3, '#f5c84c');
  }
  drawPixelEllipse(ctx, Math.round(6.5 * T), Math.round(13.5 * T), 16, 11, '#121C42');
  drawPixelEllipse(ctx, Math.round(6.5 * T), Math.round(13.5 * T), 12, 8, '#2563eb');

  // East Cloister Sacred Violet-Sapphire & Gold Prayer Carpet (x = 22..26, y = 12..14)
  pxRect(ctx, 22 * T + 2, 12 * T + 2, 5 * T - 4, 3 * T - 4, '#1e103c');
  pxRect(ctx, 22 * T + 4, 12 * T + 4, 5 * T - 8, 3 * T - 8, '#4c1d95');
  pxRect(ctx, 22 * T + 6, 12 * T + 6, 5 * T - 12, 3 * T - 12, '#6d28d9');
  pxRect(ctx, 22 * T + 3, 12 * T + 3, 5 * T - 6, 1, '#fde047');
  pxRect(ctx, 22 * T + 3, 15 * T - 4, 5 * T - 6, 1, '#fde047');
  for (const [cx, cy] of [
    [22 * T + 5, 12 * T + 5],
    [27 * T - 8, 12 * T + 5],
    [22 * T + 5, 15 * T - 8],
    [27 * T - 8, 15 * T - 8],
  ] as const) {
    pxRect(ctx, cx, cy, 3, 3, '#fde047');
  }
  drawPixelEllipse(ctx, Math.round(24.5 * T), Math.round(13.5 * T), 16, 11, '#2e1065');
  drawPixelEllipse(ctx, Math.round(24.5 * T), Math.round(13.5 * T), 12, 8, '#7e22ce');

  // Continuous Royal Sapphire Processional Carpet (x: 14..16, y: 5..25) — NO south yellow oval!
  {
    const cx = 14 * T + 4;
    const cw = 3 * T - 8;
    const cy = 5 * T;
    const ch = 21 * T;
    pxRect(ctx, cx - 1, cy, cw + 2, ch, '#0f1738');
    pxRect(ctx, cx, cy, cw, ch, '#172b69');
    pxRect(ctx, cx + 3, cy, cw - 6, ch, '#1d4ed8');
    pxRect(ctx, cx + 1, cy, 2, ch, '#f5c84c');
    pxRect(ctx, cx + cw - 3, cy, 2, ch, '#f5c84c');

    for (let ry = 6 * T; ry <= 24 * T; ry += T) {
      if (ry >= 11 * T && ry <= 16 * T) continue;
      pxRect(ctx, Math.round(cx + cw / 2 - 2), ry + 6, 4, 4, '#d49b27');
      pxRect(ctx, Math.round(cx + cw / 2 - 1), ry + 7, 2, 2, '#fef08a');
    }
    for (let s = 0; s < 4; s++) {
      pxRect(ctx, cx - 1, 6 * T + s * 4 + 3, cw + 2, 1, 'rgba(9, 13, 36, 0.36)');
    }
    // Stitched antique-gold narthex carpet fringe above EXIT
    pxRect(ctx, cx, 25 * T + 12, cw, 2, '#f5c84c');
    for (let fx = cx + 2; fx < cx + cw - 2; fx += 4) {
      pxRect(ctx, fx, 25 * T + 14, 2, 2, '#d49b27');
    }
  }

  // 5. Sanctuary Halo Font 2.5D Basin & Outer Crossing Mosaic (centered at 15.5*T, 13.5*T)
  {
    const rx = Math.round(15.5 * T);
    const ry = Math.round(13.5 * T);
    // Outer crossing marble & gold floor mosaic halo
    drawPixelEllipse(ctx, rx, ry, 46, 36, '#121C42');
    drawPixelEllipse(ctx, rx, ry, 44, 34, '#e8dec9');
    drawPixelEllipse(ctx, rx, ry, 41, 31, '#d49b27');
    drawPixelEllipse(ctx, rx, ry, 38, 28, '#172b69');
    drawPixelLine(ctx, rx - 37, ry, rx + 37, ry, '#f5c84c', 1);
    drawPixelLine(ctx, rx, ry - 27, rx, ry + 27, '#f5c84c', 1);
    drawPixelLine(ctx, rx - 25, ry - 19, rx + 25, ry + 19, '#d49b27', 1);
    drawPixelLine(ctx, rx - 25, ry + 19, rx + 25, ry - 19, '#d49b27', 1);

    // Sculpted 2.5D circular marble-gold Sanctuary Font basin filled with sacred azure water
    drawPixelEllipse(ctx, rx + 2, ry + 4, 27, 21, 'rgba(15, 28, 66, 0.30)');
    drawPixelEllipse(ctx, rx, ry + 1, 26, 20, '#121C42');
    drawPixelEllipse(ctx, rx, ry, 25, 19, '#efe6d4');
    drawPixelEllipse(ctx, rx, ry, 22, 16, '#d49b27');
    drawPixelEllipse(ctx, rx, ry, 20, 14, '#0369a1');
    drawPixelEllipse(ctx, rx, ry, 16, 11, '#0284c7');
    // Golden 8-point sacred star inlaid under crystal water surface
    drawPixelLine(ctx, rx - 14, ry, rx + 14, ry, 'rgba(245, 200, 76, 0.65)', 1);
    drawPixelLine(ctx, rx, ry - 10, rx, ry + 10, 'rgba(245, 200, 76, 0.65)', 1);
    drawPixelLine(ctx, rx - 9, ry - 7, rx + 9, ry + 7, 'rgba(254, 240, 138, 0.50)', 1);
    drawPixelLine(ctx, rx - 9, ry + 7, rx + 9, ry - 7, 'rgba(254, 240, 138, 0.50)', 1);
  }

  // 6. Twin 3/4 Sculpted Sacred Reflection Canals (x = 7..8 & x = 22..23, y = 18..23)
  for (const cxTile of [7, 22]) {
    const cx = cxTile * T + 2;
    const cy = 18 * T + 2;
    const cw = 2 * T - 4;
    const ch = 6 * T - 4;
    // Carved marble stone coping curb + gold corner studs
    drawCastShadowRect(ctx, cx, cy + 3, cw, ch - 2, 3, 3, 0.24);
    pxRect(ctx, cx, cy, cw, ch, '#121C42');
    pxRect(ctx, cx + 1, cy + 1, cw - 2, ch - 2, '#efe6d4');
    pxRect(ctx, cx + 1, cy + 1, 2, 2, '#f5c84c');
    pxRect(ctx, cx + cw - 3, cy + 1, 2, 2, '#f5c84c');
    pxRect(ctx, cx + 1, cy + ch - 3, 2, 2, '#f5c84c');
    pxRect(ctx, cx + cw - 3, cy + ch - 3, 2, 2, '#f5c84c');
    // Recessed 3/4 inner north basin rim + layered luminous azure sacred water
    pxRect(ctx, cx + 3, cy + 3, cw - 6, ch - 6, '#121C42');
    pxRect(ctx, cx + 4, cy + 4, cw - 8, 4, '#64748b');
    pxRect(ctx, cx + 4, cy + 8, cw - 8, ch - 12, '#0369a1');
    pxRect(ctx, cx + 6, cy + 10, cw - 12, ch - 16, '#0284c7');
    pxRect(ctx, cx + 8, cy + 12, cw - 16, ch - 20, '#38bdf8');
  }

  // 7. North Apse Facade: Luminous Rose Window Halo, Banners, Pilasters & Violet/Sky Lancets
  drawPixelRadialGlow(ctx, Math.round(15.5 * T), 33, 52, 28, 250, 204, 21, 0.24, 4);
  drawRoseWindow(ctx, Math.round(15.5 * T), 25, 13, 'radiance');
  drawCathedralBanner(ctx, Math.round(12.7 * T), 16, 'sapphire');
  drawCathedralBanner(ctx, Math.round(18.3 * T), 16, 'sapphire');
  drawWallPilaster(ctx, Math.round(11.15 * T), 17, 23);
  drawWallPilaster(ctx, Math.round(19.85 * T), 17, 23);
  drawArchedLancetWindow(ctx, Math.round(10.5 * T), 17, 11, 22, '#a855f7');
  drawArchedLancetWindow(ctx, Math.round(11.75 * T), 18, 10, 21, '#38bdf8');
  drawArchedLancetWindow(ctx, Math.round(19.25 * T), 18, 10, 21, '#38bdf8');
  drawArchedLancetWindow(ctx, Math.round(20.5 * T), 17, 11, 22, '#a855f7');

  // West & East Cloister North Walls: Arched Stained-Glass Lancets (violet & sky-blue) & Banners
  drawWallPilaster(ctx, Math.round(2.15 * T), 6 * T + 17, 23);
  drawWallPilaster(ctx, Math.round(8.85 * T), 6 * T + 17, 23);
  for (const [lx, col] of [
    [3.0, '#a855f7'],
    [5.5, '#38bdf8'],
    [8.0, '#a855f7'],
  ] as const) {
    drawArchedLancetWindow(ctx, Math.round(lx * T), 6 * T + 17, 11, 22, col);
  }
  drawCathedralBanner(ctx, Math.round(4.25 * T), 6 * T + 18, 'sapphire');
  drawCathedralBanner(ctx, Math.round(6.75 * T), 6 * T + 18, 'sapphire');

  drawWallPilaster(ctx, Math.round(22.15 * T), 6 * T + 17, 23);
  drawWallPilaster(ctx, Math.round(28.85 * T), 6 * T + 17, 23);
  for (const [lx, col] of [
    [23.0, '#38bdf8'],
    [25.5, '#a855f7'],
    [28.0, '#38bdf8'],
  ] as const) {
    drawArchedLancetWindow(ctx, Math.round(lx * T), 6 * T + 17, 11, 22, col);
  }
  drawCathedralBanner(ctx, Math.round(24.25 * T), 6 * T + 18, 'violet');
  drawCathedralBanner(ctx, Math.round(26.75 * T), 6 * T + 18, 'violet');

  // 8. Sacred High Altar Platform Base (13..17, 3..4 — lifted clear north of Arceus!)
  {
    const ax = 13 * T + 1;
    const ay = 3 * T - 1;
    const aw = 5 * T - 2;
    const ah = 2 * T - 5;
    drawCastShadowRect(ctx, ax, ay + 4, aw, ah - 2, 4, 4, 0.28);
    pxRect(ctx, ax, ay, aw, ah, '#121C42');
    pxRect(ctx, ax + 1, ay + 1, aw - 2, ah - 2, '#f5c84c');
    pxRect(ctx, ax + 2, ay + 2, aw - 4, ah - 5, '#efe6d4');
    // Royal sapphire-and-gold frontal altar cloth
    pxRect(ctx, ax + 10, ay + 4, aw - 20, ah - 6, '#172b69');
    pxRect(ctx, ax + 12, ay + 5, aw - 24, ah - 8, '#1d4ed8');
  }

  // 9. Four Carved 2x2 Cloister Monument Plinths (NE Belfry lowered +3px; lower plinths north of south gold border)
  for (const [bx, by, topBorder, faceTint] of [
    [4, 9, '#60a5fa', '#172b69'],
    [25, 9, '#f5c84c', '#172b69'],
    [4, 16, '#38bdf8', '#121C42'],
    [25, 16, '#f5c84c', '#4c1d95'],
  ] as const) {
    const isLower = by === 16;
    const isBelfry = bx === 25 && by === 9;
    const px = bx * T + 1;
    const py = isLower ? by * T - 5 : isBelfry ? by * T + 5 : by * T + 2;
    const pw = 2 * T - 2;
    const ph = isLower ? 2 * T - 4 : isBelfry ? 2 * T - 2 : 2 * T - 3;
    drawCastShadowRect(ctx, px, py + 4, pw, ph - 2, 3, isLower ? 2 : 4, 0.26);
    pxRect(ctx, px, py, pw, ph, '#121C42');
    pxRect(ctx, px + 1, py + 1, pw - 2, ph - 2, topBorder);
    pxRect(ctx, px + 2, py + 2, pw - 4, ph - 5, '#e8dec9');
    pxRect(ctx, px + 2, py + ph - 5, pw - 4, 3, faceTint);
  }

  // 10. Four Dimensional Cathedral Choir Pews (x = 10..12 & 18..20, y = 20 & 22)
  for (const pew of CHOIR_PEWS) {
    const px = pew.x * T;
    const py = pew.y * T;
    const pw = pew.w * T;
    drawCastShadowRect(ctx, px + 1, py + 5, pw - 2, 9, 3, 4, 0.26);
    // Carved wood-ivory pew body + raised backrest + royal sapphire cushion
    pxRect(ctx, px, py + 1, pw, 13, '#29150b');
    pxRect(ctx, px + 1, py + 2, pw - 2, 4, '#efe6d4');
    pxRect(ctx, px + 2, py + 2, pw - 4, 1, '#f5c84c');
    pxRect(ctx, px + 1, py + 6, pw - 2, 7, '#172b69');
    pxRect(ctx, px + 2, py + 7, pw - 4, 4, '#1d4ed8');
    // Sculpted side end-scroll armrests with antique-gold caps
    pxRect(ctx, px, py + 1, 3, 12, '#874c2b');
    pxRect(ctx, px + pw - 3, py + 1, 3, 12, '#874c2b');
    pxRect(ctx, px, py, 3, 2, '#f5c84c');
    pxRect(ctx, px + pw - 3, py, 3, 2, '#f5c84c');
  }

  // 11. South Entry Narthex Archway (15, 26)
  const ex = CHAPEL_EXIT_TILE.x * T;
  const ey = CHAPEL_EXIT_TILE.y * T;
  pxRect(ctx, ex - 4, ey, 3, T, '#f5c84c');
  pxRect(ctx, ex + T + 1, ey, 3, T, '#f5c84c');
  pxRect(ctx, ex - 2, ey, T + 4, T, '#121C42');
  pxRect(ctx, ex, ey + 1, T, T - 1, '#0284c7');
  pxRect(ctx, ex + 2, ey + 2, T - 4, 2, '#f5c84c');
  drawPixelText(ctx, 'EXIT', ex + 8, ey + 8, '#fffdf5', 1, 'center');
}

function drawChapelProps25D(ctx: CanvasRenderingContext2D, tick: number): void {
  const T = TILE_SIZE;
  const pulse = Math.sin(tick * 0.1) > 0;
  const plumes = getSkyPlumes();

  // 1. Diagonal Golden & Soft-Violet Sunbeams Streaming from Rose Window & Lancets
  for (let i = 0; i < 24; i++) {
    const sy = 3 * T + i * 3;
    pxRect(ctx, 13 * T + i, sy, 3 * T + 4, 3, 'rgba(254, 240, 138, 0.12)');
    pxRect(ctx, 2 * T + Math.floor(i * 0.7), 9 * T + i * 3, 28, 3, 'rgba(192, 132, 252, 0.09)');
    pxRect(ctx, 7 * T + Math.floor(i * 0.7), 9 * T + i * 3, 22, 3, 'rgba(125, 211, 252, 0.08)');
    pxRect(ctx, 22 * T + Math.floor(i * 0.7), 9 * T + i * 3, 28, 3, 'rgba(125, 211, 252, 0.09)');
    pxRect(ctx, 26 * T + Math.floor(i * 0.7), 9 * T + i * 3, 22, 3, 'rgba(254, 240, 138, 0.08)');
  }

  // 2. Stepped Marble-Gold Sacred High Altar, Reredos & Tapers (13..17, 3..4 — clear of Arceus)
  {
    const cx = Math.round(15.5 * T);
    const by = 4 * T + 2;
    drawPixelRadialGlow(ctx, cx, by - 11, 32, 16, 250, 204, 21, pulse ? 0.24 : 0.17, 3);
    // Reredos golden arch crest framing Arceus sanctuary seat
    pxRect(ctx, cx - 18, by - 17, 36, 13, '#121C42');
    pxRect(ctx, cx - 17, by - 16, 34, 11, '#efe6d4');
    pxRect(ctx, cx - 15, by - 14, 30, 8, '#172b69');
    pxRect(ctx, cx - 10, by - 21, 20, 5, '#121C42');
    pxRect(ctx, cx - 9, by - 20, 18, 4, '#f5c84c');
    // Sacred golden cross & glowing light core on altar table
    pxRect(ctx, cx - 2, by - 17, 4, 11, '#fde047');
    pxRect(ctx, cx - 6, by - 14, 12, 3, '#fde047');
    pxRect(ctx, cx - 1, by - 13, 2, 2, '#ffffff');
    // Twin golden altar candlesticks & flanking high tapers
    for (const tx of [cx - 26, cx + 24]) {
      pxRect(ctx, tx - 1, by - 2, 4, 3, '#d49b27');
      pxRect(ctx, tx, by - 9, 2, 7, '#f5eedc');
      pxRect(ctx, tx, by - 12, 2, 3, pulse ? '#fef08a' : '#f59e0b');
    }
  }

  // 3. NW 2.5D Illuminated Marble Lectern & Scripture Codex (4..5, 9..10)
  {
    const bx = 4 * T + 2;
    const by = 9 * T + 1;
    drawPixelRadialGlow(ctx, bx + 14, by + 9, 14, 10, 250, 204, 21, 0.16, 2);
    // Carved ivory & gold angled lectern frame + open illuminated scripture codex
    pxRect(ctx, bx + 3, by + 2, 22, 18, '#121C42');
    pxRect(ctx, bx + 4, by + 3, 20, 16, '#874c2b');
    pxRect(ctx, bx + 6, by + 5, 16, 11, '#fef9c3');
    pxRect(ctx, bx + 13, by + 5, 2, 11, '#d49b27');
    pxRect(ctx, bx + 8, by + 7, 4, 2, '#1d4ed8');
    pxRect(ctx, bx + 8, by + 11, 4, 2, '#0284c7');
    pxRect(ctx, bx + 16, by + 7, 4, 2, '#7e22ce');
    pxRect(ctx, bx + 16, by + 11, 4, 4, '#38bdf8');
    pxRect(ctx, bx + 5, by + 16, 18, 2, '#f5c84c');
  }

  // 4. NE 2.5D Dimensional Golden Bell Chimes Belfry (25..26, 9..10 — clear below north wall)
  {
    const bx = 25 * T + 2;
    const by = 9 * T + 5;
    const chimeGlow = plumes.radiance;
    pxRect(ctx, bx + 1, by, 26, 25, '#121C42');
    pxRect(ctx, bx + 2, by + 1, 24, 23, '#efe6d4');
    pxRect(ctx, bx + 5, by + 5, 18, 16, '#0f1738');
    pxRect(ctx, bx + 2, by - 2, 24, 3, '#f5c84c');
    pxRect(ctx, bx + 12, by - 4, 4, 3, '#fef08a');
    for (const [ox, bh, phase] of [
      [6, 10, 0],
      [12, 12, 1.2],
      [18, 8, 2.4],
    ] as const) {
      const sway = Math.round(Math.sin(tick * 0.08 + phase));
      const bpx = bx + ox + (chimeGlow ? sway : 0);
      pxRect(ctx, bpx, by + 6, 4, bh, '#9a6510');
      pxRect(ctx, bpx + 1, by + 6, 2, bh - 1, chimeGlow ? '#fef08a' : '#f5c84c');
      pxRect(ctx, bpx - 1, by + 6 + bh - 2, 6, 2, '#f5c84c');
    }
    if (chimeGlow) {
      drawPixelRadialGlow(ctx, bx + 14, by + 12, 18, 12, 250, 204, 21, 0.24, 3);
    }
  }

  // 5. SW 2.5D Sacred Reliquary & Inscribed Marble Vow Stele (4..5, 16..17 — clear of south gold border)
  {
    const lx = 4 * T + 2;
    const ly = 16 * T - 8;
    pxRect(ctx, lx + 3, ly, 22, 22, '#121C42');
    pxRect(ctx, lx + 4, ly + 1, 20, 20, '#efe6d4');
    pxRect(ctx, lx + 5, ly - 2, 18, 3, '#f5c84c');
    // Inscribed golden sanctuary tablet + azure reliquary crest
    pxRect(ctx, lx + 6, ly + 3, 16, 14, '#172b69');
    pxRect(ctx, lx + 8, ly + 5, 12, 2, '#fde047');
    pxRect(ctx, lx + 8, ly + 8, 10, 2, '#38bdf8');
    pxRect(ctx, lx + 8, ly + 11, 12, 2, '#bae6fd');
    pxRect(ctx, lx + 12, ly + 14, 4, 3, '#f5c84c');
  }

  // 6. SE 2.5D Lit Prayer Candle Rack & 6-Plume Sanctuary Shrine (25..26, 16..17 — clear of south gold border)
  {
    const sx = 25 * T + 2;
    const sy = 16 * T - 8;
    pxRect(ctx, sx + 2, sy, 24, 22, '#121C42');
    pxRect(ctx, sx + 3, sy + 1, 22, 20, '#172b69');
    pxRect(ctx, sx + 3, sy - 2, 22, 3, '#f5c84c');
    // Warm candlelight glow + 5 lit votive prayer candles along upper sanctuary gallery
    drawPixelRadialGlow(ctx, sx + 14, sy + 2, 16, 8, 250, 204, 21, pulse ? 0.28 : 0.20, 3);
    for (let i = 0; i < 5; i++) {
      const cx = sx + 5 + i * 4;
      const flick = (pulse && i % 2 === 0) ? -1 : 0;
      pxRect(ctx, cx, sy + 4, 2, 4, '#fffdf5');
      pxRect(ctx, cx, sy + 2 + flick, 2, 2, '#f59e0b');
      pxRect(ctx, cx, sy + 1 + flick, 2, 1, '#fef08a');
      if (i % 2 === 0) pxRect(ctx, cx, sy + 2 + flick, 1, 1, '#ffffff');
    }
    // Lower illuminated 6-Plume Sanctuary Tracker panel
    pxRect(ctx, sx + 5, sy + 9, 18, 10, '#0f1738');
    const plumeKeys = Object.keys(SKY_PLUMES_META) as SkyPlumeKey[];
    plumeKeys.forEach((key, idx) => {
      const px = sx + 6 + (idx % 3) * 6;
      const py = sy + 10 + Math.floor(idx / 3) * 4;
      const active = Boolean(plumes[key]);
      pxRect(ctx, px, py, 5, 3, '#121C42');
      pxRect(ctx, px + 1, py + 1, 3, 1, active ? SKY_PLUMES_META[key].color : '#64748b');
    });
  }

  // 7. Six Sturdy Carved Fluted Marble Colonnade Pillars (3 Left, 3 Right)
  for (const [lx, ly] of SANCTUARY_PILLARS) {
    const cx = lx * T + 8;
    const by = ly * T + 14;
    drawPixelLine(ctx, cx + 4, by - 1, cx + 14, by + 6, 'rgba(15, 28, 66, 0.26)', 6);
    pxRect(ctx, cx - 7, by - 4, 14, 5, '#121C42');
    pxRect(ctx, cx - 6, by - 3, 12, 3, '#e8dec9');
    pxRect(ctx, cx - 6, by - 5, 12, 2, '#d49b27');
    pxRect(ctx, cx - 5, by - 25, 10, 20, '#121C42');
    pxRect(ctx, cx - 4, by - 24, 8, 19, '#efe6d4');
    pxRect(ctx, cx - 2, by - 24, 1, 19, '#cbbca0');
    pxRect(ctx, cx, by - 24, 1, 19, '#cbbca0');
    pxRect(ctx, cx + 2, by - 24, 1, 19, '#b5a488');
    pxRect(ctx, cx - 7, by - 29, 14, 4, '#121C42');
    pxRect(ctx, cx - 6, by - 28, 12, 2, '#f5c84c');
    pxRect(ctx, cx - 7, by - 27, 2, 2, '#d49b27');
    pxRect(ctx, cx + 5, by - 27, 2, 2, '#d49b27');
    pxRect(ctx, cx - 5, by - 26, 10, 2, '#e8dec9');
  }

  // 8. Center Sanctuary Halo Font Floating Resonance Prism & Vertical Sunlit Shaft (15, 13)
  {
    const fx = Math.round(15.5 * T);
    const fy = Math.round(13.5 * T);
    const bob = Math.round(Math.sin(tick * 0.08) * 1.5);
    // Soft vertical golden-azure dome shaft
    pxRect(ctx, fx - 5, 5 * T, 10, fy - 5 * T, 'rgba(186, 230, 253, 0.11)');
    pxRect(ctx, fx - 2, 5 * T, 4, fy - 5 * T, 'rgba(254, 240, 138, 0.10)');
    drawPixelRadialGlow(ctx, fx, fy - 2, 24, 16, 56, 189, 248, 0.24, 3);
    pxRect(ctx, fx - 4, fy - 6 + bob, 8, 9, '#121C42');
    pxRect(ctx, fx - 3, fy - 5 + bob, 6, 7, '#0284c7');
    pxRect(ctx, fx - 2, fy - 4 + bob, 4, 5, '#38bdf8');
    pxRect(ctx, fx - 1, fy - 7 + bob, 2, 11, '#e0f2fe');
    pxRect(ctx, fx - 1, fy - 3 + bob, 2, 2, '#ffffff');
  }

  // 9. Luminous Specular Water Ripples & Mid-Canal Shimmer Accent inside Twin Reflection Canals (x=7..8 & 22..23)
  const rOff = Math.floor(tick * 0.5) % 10;
  for (const cxTile of [7, 22]) {
    const midX = cxTile * T + 16;
    const midY = 21 * T;
    const wx = cxTile * T + 9;
    drawPixelRadialGlow(ctx, midX, midY, 13, 28, 56, 189, 248, 0.14, 2);
    drawPixelRadialGlow(ctx, midX, midY, 10, 14, 186, 230, 253, pulse ? 0.24 : 0.14, 3);
    pxRect(ctx, wx, 19 * T + 4 + rOff * 5, 7, 1, '#e0f2fe');
    pxRect(ctx, wx + 4, 21 * T + 14 - rOff * 3, 6, 1, '#bae6fd');
    // Sparkling mid-canal diamond glint & concentric ripple pair
    pxRect(ctx, midX - 4, midY - 2 + (pulse ? 1 : 0), 8, 1, '#bae6fd');
    pxRect(ctx, midX - 1, midY - 1, 2, 2, pulse ? '#ffffff' : '#e0f2fe');
    pxRect(ctx, midX - 3, midY + 2 - (pulse ? 1 : 0), 6, 1, '#e0f2fe');
  }

  // 10. Twin Marble-Gold Entry Narthex Candelabra Pedestals (13,24 & 17,24)
  for (const [cxTile, cyTile] of ENTRY_CANDELABRA) {
    const cx = cxTile * T + 8;
    const py = cyTile * T + 13;
    drawPixelRadialGlow(ctx, cx, py - 12, 16, 11, 250, 204, 21, pulse ? 0.24 : 0.16, 3);
    pxRect(ctx, cx - 4, py - 3, 8, 4, '#121C42');
    pxRect(ctx, cx - 3, py - 2, 6, 2, '#e5dac5');
    pxRect(ctx, cx - 2, py - 10, 4, 8, '#efe6d4');
    // 3-branch antique gold candelabra
    pxRect(ctx, cx - 5, py - 12, 10, 2, '#d49b27');
    pxRect(ctx, cx - 5, py - 15, 2, 3, '#fffdf5');
    pxRect(ctx, cx - 1, py - 16, 2, 4, '#fffdf5');
    pxRect(ctx, cx + 3, py - 15, 2, 3, '#fffdf5');
    pxRect(ctx, cx - 5, py - 17 + (pulse ? 0 : -1), 2, 2, '#fde047');
    pxRect(ctx, cx - 1, py - 18 + (pulse ? -1 : 0), 2, 2, '#fef08a');
    pxRect(ctx, cx + 3, py - 17 + (pulse ? 0 : -1), 2, 2, '#fde047');
  }

  // 11. Guardian Aura Floor Sigils (Arceus, Seraphimon & Sakuyamon)
  drawPixelRadialGlow(ctx, 15 * T + 8, 5 * T + 10, 16, 10, 250, 204, 21, 0.24, 3);
  drawPixelEllipse(ctx, 15 * T + 8, 5 * T + 12, 11, 6, '#f5c84c');
  drawPixelEllipse(ctx, 15 * T + 8, 5 * T + 12, 8, 4, '#fffdf7');

  drawPixelRadialGlow(ctx, 6 * T + 8, 13 * T + 10, 15, 9, 56, 189, 248, 0.24, 3);
  drawPixelEllipse(ctx, 6 * T + 8, 13 * T + 12, 10, 5, '#60a5fa');
  drawPixelEllipse(ctx, 6 * T + 8, 13 * T + 12, 7, 3, '#e0f2fe');

  drawPixelRadialGlow(ctx, 24 * T + 8, 13 * T + 10, 15, 9, 192, 132, 252, 0.22, 3);
  drawPixelEllipse(ctx, 24 * T + 8, 13 * T + 12, 10, 5, '#c084fc');
  drawPixelEllipse(ctx, 24 * T + 8, 13 * T + 12, 7, 3, '#fef08a');
}

export function renderChapelScene(
  ctx: CanvasRenderingContext2D,
  tick: number,
  pmdAnimator?: PokemonPMDAnimator,
  _playerTileY = 12,
): void {
  const W = CHAPEL_COLS * TILE_SIZE;
  const H = CHAPEL_ROWS * TILE_SIZE;
  if (typeof document !== 'undefined') {
    if (!bgCache) {
      bgCache = document.createElement('canvas');
      bgCache.width = W;
      bgCache.height = H;
      const octx = bgCache.getContext('2d');
      if (octx) drawStaticChapelShell(octx);
    }
    ctx.drawImage(bgCache, 0, 0);
  } else {
    drawStaticChapelShell(ctx);
  }

  drawChapelProps25D(ctx, tick);
  drawSkyGuardians(ctx, GUARDIANS, tick, pmdAnimator);
  renderSkyWaves(ctx, 'sky-chapel', 15.5, 13.5);
}

export function renderChapelOverhead(
  ctx: CanvasRenderingContext2D,
  tick: number,
  _playerTileY = 12,
): void {
  // Subtle drifting golden sunlit dust motes strictly inside walkable Basilica floor
  const t = tick * 0.05;
  for (let i = 0; i < 16; i++) {
    const mx = Math.round(((i * 47 + tick * 0.35) % 384) + 48);
    const my = Math.round(((i * 31 + tick * 0.22) % 304) + 80);
    if (!isWalkableFloorBase(Math.floor(mx / TILE_SIZE), Math.floor(my / TILE_SIZE))) continue;
    const alpha = 0.26 + 0.22 * Math.sin(t + i);
    pxRect(ctx, mx, my, 2, 2, `rgba(254, 240, 138, ${alpha.toFixed(2)})`);
  }
}
