import { TILE_SIZE } from '../sprites';
import {
  buildKingdomSemanticGrid,
  KINGDOM_HARBOUR_GATE,
  KINGDOM_RETURN_GATE,
  KINGDOM_STRUCTURES,
  KingdomZone,
  type KingdomZoneId,
} from '../kingdomMap';
import {
  drawCastShadowRect,
  drawGroundShadow,
  drawPixelEllipse,
  drawPixelLine,
  hash2,
  pxRect,
} from '../skyCastle/skyCastleArtHelpers';
import type { TownMap } from '../types';

const T = TILE_SIZE;

// ── Warm Sunlit Travertine & Imperial Capital Palette ──
const STONE_OUT = '#2d241e';
const STONE_HI = '#f5eedc';
const STONE_LIT = '#e8dcc4';
const STONE_MID = '#d1c2a5';
const STONE_WEATHER = '#b8a689';
const STONE_SHADE = '#8f7f67';
const STONE_DARK = '#665a48';
const GOLD_HI = '#fde047';
const GOLD_MID = '#e5b84b';

function zoneAt(grid: Uint8Array, w: number, h: number, x: number, y: number): KingdomZoneId {
  if (x < 0 || y < 0 || x >= w || y >= h) return KingdomZone.FOREST;
  return grid[y * w + x] as KingdomZoneId;
}

function isGrassZone(z: KingdomZoneId): boolean {
  return z === KingdomZone.GRASS_T1 || z === KingdomZone.GRASS_T2 || z === KingdomZone.GRASS_T3;
}

function isWaterZone(z: KingdomZoneId): boolean {
  return z === KingdomZone.WATER_MOAT || z === KingdomZone.WATER_BROOK;
}

// ═══════════════════════════════════════════════════════════════
// 1. RICH MEADOW TURF, WILDFLOWERS & WOODLAND FLOOR
// ═══════════════════════════════════════════════════════════════

function drawTurfTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  tx: number,
  ty: number,
  tier: 1 | 2 | 3,
  grid: Uint8Array,
  w: number,
  h: number
): void {
  const palette =
    tier === 3
      ? { b0: '#58a846', b1: '#4c993c', b2: '#408733', dark: '#2d6825', hi: '#78c765' }
      : tier === 2
        ? { b0: '#49943b', b1: '#3f8433', b2: '#35742b', dark: '#265920', hi: '#62ab51' }
        : { b0: '#3f8234', b1: '#36722d', b2: '#2d6226', dark: '#1f4b1b', hi: '#549644' };

  const hv = hash2(tx, ty);
  const patchVal =
    Math.sin(tx * 0.24) +
    Math.cos(ty * 0.28) +
    ((hash2(tx >> 1, ty >> 1) & 3) - 1.5) * 0.25;
  const base = patchVal > 0.45 ? palette.b0 : patchVal < -0.35 ? palette.b2 : palette.b1;
  pxRect(ctx, px, py, T, T, base);

  if ((hv & 3) === 0) {
    pxRect(ctx, px + ((hv >>> 2) % 9), py + ((hv >>> 5) % 9), 5, 4, patchVal >= 0 ? palette.b0 : palette.b2);
  }

  if ((hv & 7) < 5) {
    const gx = 2 + ((hv >>> 3) % 10);
    const gy = 3 + ((hv >>> 7) % 10);
    pxRect(ctx, px + gx, py + gy, 3, 1, palette.dark);
    pxRect(ctx, px + gx, py + gy - 1, 1, 2, palette.hi);
    pxRect(ctx, px + gx + 2, py + gy - 1, 1, 1, palette.hi);
  }

  if ((hv & 63) === 17) {
    const fx = px + 4 + (hv % 6);
    const fy = py + 5 + ((hv >>> 4) % 5);
    const flowerPalette = (hv >>> 6) & 3;
    const petal =
      flowerPalette === 0
        ? '#fde047'
        : flowerPalette === 1
          ? '#fffbeb'
          : flowerPalette === 2
            ? '#f43f5e'
            : '#60a5fa';
    pxRect(ctx, fx - 1, fy + 2, 5, 2, '#1a4518');
    pxRect(ctx, fx, fy - 1, 3, 3, '#1a4518');
    pxRect(ctx, fx, fy, 3, 2, petal);
    pxRect(ctx, fx + 1, fy, 1, 1, flowerPalette === 0 ? '#d97706' : '#fef08a');
  } else if ((hv & 127) === 73) {
    const sx = px + 3 + (hv % 5);
    const sy = py + 4 + ((hv >>> 3) % 5);
    pxRect(ctx, sx, sy, 6, 4, '#244d1e');
    pxRect(ctx, sx + 1, sy, 5, 3, STONE_MID);
    pxRect(ctx, sx + 1, sy, 4, 1, STONE_HI);
  }

  if ((hv & 31) === 9 && isGrassZone(zoneAt(grid, w, h, tx, ty + 1)) && zoneAt(grid, w, h, tx, ty - 1) === KingdomZone.COBBLE) {
    pxRect(ctx, px + 3, py + 1, 6, 4, '#1b4723');
    pxRect(ctx, px + 4, py + 1, 4, 2, palette.hi);
  }
}

// ═══════════════════════════════════════════════════════════════
// 2. WARM SANDSTONE COBBLES, CHAMFERED CORNERS & TRAVERTINE PLAZA
// ═══════════════════════════════════════════════════════════════

function drawCobbleTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  tx: number,
  ty: number,
  grid: Uint8Array,
  w: number,
  h: number
): void {
  const hv = hash2(tx, ty);
  pxRect(ctx, px, py, T, T, '#7a6d58'); // Warm mortar grout
  const stones: ReadonlyArray<[number, number, number, number, string]> =
    (tx + ty) % 2 === 0
      ? [
          [1, 1, 7, 6, hv % 3 === 0 ? '#d9ceb6' : '#cfc2a6'],
          [9, 1, 6, 6, '#c4b597'],
          [1, 8, 5, 7, '#b8a789'],
          [7, 8, 8, 7, hv % 2 === 0 ? '#d5c9b0' : '#c6b79a'],
        ]
      : [
          [1, 1, 9, 6, '#cbc0a4'],
          [11, 1, 4, 6, '#b8a789'],
          [1, 8, 6, 7, hv % 3 === 1 ? '#d9ceb6' : '#c4b597'],
          [8, 8, 7, 7, '#c0b193'],
        ];

  for (const [sx, sy, sw, sh, col] of stones) {
    pxRect(ctx, px + sx, py + sy, sw, sh, col);
    pxRect(ctx, px + sx, py + sy, sw, 1, '#e8dec9');
    pxRect(ctx, px + sx, py + sy + sh - 1, sw, 1, '#8c7e68');
  }

  // Carved warm-limestone kerbstones along grass edges + 45-deg chamfered corners
  const nGrass = isGrassZone(zoneAt(grid, w, h, tx, ty - 1));
  const sGrass = isGrassZone(zoneAt(grid, w, h, tx, ty + 1));
  const wGrass = isGrassZone(zoneAt(grid, w, h, tx - 1, ty));
  const eGrass = isGrassZone(zoneAt(grid, w, h, tx + 1, ty));

  if (nGrass) {
    pxRect(ctx, px, py, T, 3, STONE_LIT);
    pxRect(ctx, px, py, T, 1, STONE_HI);
    pxRect(ctx, px, py + 3, T, 1, STONE_DARK);
  }
  if (sGrass) {
    pxRect(ctx, px, py + T - 3, T, 3, STONE_MID);
    pxRect(ctx, px, py + T - 4, T, 1, STONE_LIT);
    pxRect(ctx, px, py + T - 1, T, 1, STONE_DARK);
  }
  if (wGrass) {
    pxRect(ctx, px, py, 3, T, STONE_LIT);
    pxRect(ctx, px, py, 1, T, STONE_HI);
    pxRect(ctx, px + 3, py, 1, T, STONE_DARK);
  }
  if (eGrass) {
    pxRect(ctx, px + T - 3, py, 3, T, STONE_MID);
    pxRect(ctx, px + T - 4, py, 1, T, STONE_LIT);
    pxRect(ctx, px + T - 1, py, 1, T, STONE_DARK);
  }

  // 45-deg Chamfered corner softening where orthogonal grass edges meet
  const cornerTurf = '#3f8433';
  if (nGrass && wGrass) {
    for (let r = 0; r < 5; r++) {
      pxRect(ctx, px, py + r, 5 - r, 1, cornerTurf);
      pxRect(ctx, px + 5 - r, py + r, 2, 1, STONE_LIT);
    }
  }
  if (nGrass && eGrass) {
    for (let r = 0; r < 5; r++) {
      pxRect(ctx, px + T - (5 - r), py + r, 5 - r, 1, cornerTurf);
      pxRect(ctx, px + T - (7 - r), py + r, 2, 1, STONE_LIT);
    }
  }
  if (sGrass && wGrass) {
    for (let r = 0; r < 5; r++) {
      pxRect(ctx, px, py + T - 1 - r, 5 - r, 1, cornerTurf);
      pxRect(ctx, px + 5 - r, py + T - 1 - r, 2, 1, STONE_MID);
    }
  }
  if (sGrass && eGrass) {
    for (let r = 0; r < 5; r++) {
      pxRect(ctx, px + T - (5 - r), py + T - 1 - r, 5 - r, 1, cornerTurf);
      pxRect(ctx, px + T - (7 - r), py + T - 1 - r, 2, 1, STONE_MID);
    }
  }
}

function drawChapelCloisterWalkwayTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  tx: number
): void {
  const hv = hash2(tx, 65);
  pxRect(ctx, px, py, T, T, STONE_WEATHER);
  pxRect(ctx, px + 1, py + 1, 7, 6, hv % 2 === 0 ? STONE_HI : STONE_LIT);
  pxRect(ctx, px + 9, py + 1, 6, 6, STONE_LIT);
  pxRect(ctx, px + 1, py + 8, 6, 5, STONE_LIT);
  pxRect(ctx, px + 8, py + 8, 7, 5, STONE_HI);
  pxRect(ctx, px, py, T, 2, 'rgba(28, 22, 18, 0.24)');
  pxRect(ctx, px, py + T - 3, T, 1, GOLD_MID);
  pxRect(ctx, px, py + T - 2, T, 2, STONE_SHADE);
}

function drawPlazaTile(ctx: CanvasRenderingContext2D, px: number, py: number, tx: number, ty: number): void {
  const hv = hash2(tx, ty);
  const alt = (tx + ty) % 2 === 0;
  pxRect(ctx, px, py, T, T, '#b2a38a'); // Warm travertine grout
  pxRect(ctx, px + 1, py + 1, T - 1, T - 1, alt ? '#eee4d0' : '#e3d6bc');
  pxRect(ctx, px + 1, py + 1, T - 2, 1, '#f8f2e4');
  pxRect(ctx, px + 1, py + T - 1, T - 2, 1, '#c8b89b');
  if ((hv & 15) === 3) {
    pxRect(ctx, px + 5 + (hv % 5), py + 6 + ((hv >>> 4) % 5), 3, 1, '#d1c2a5');
  }

  // Subtle travertine & gold-corner mosaic inlay across the 4 open Excalibur Plaza quadrants
  const inQuadCols = (tx >= 36 && tx <= 44) || (tx >= 55 && tx <= 63);
  const inQuadRows = (ty >= 44 && ty <= 49) || (ty >= 53 && ty <= 59);
  if (inQuadCols && inQuadRows) {
    const isN = ty === 44 || ty === 53;
    const isS = ty === 49 || ty === 59;
    const isW = tx === 36 || tx === 55;
    const isE = tx === 44 || tx === 63;
    if (isN) pxRect(ctx, px + 1, py + 2, T - 2, 2, '#d8cab0');
    if (isS) pxRect(ctx, px + 1, py + T - 4, T - 2, 2, '#d8cab0');
    if (isW) pxRect(ctx, px + 2, py + 1, 2, T - 2, '#d8cab0');
    if (isE) pxRect(ctx, px + T - 4, py + 1, 2, T - 2, '#d8cab0');
    if ((isN || isS) && (isW || isE)) {
      const cx = isW ? px + 2 : px + T - 6;
      const cy = isN ? py + 2 : py + T - 6;
      pxRect(ctx, cx, cy, 4, 4, '#c2a661');
      pxRect(ctx, cx + 1, cy + 1, 2, 2, '#f5eedc');
    }
  }

  // Royal Sapphire & Gold Inlaid Perimeter Border around Excalibur Plaza & Forecourt
  const inExcaliburBorder =
    (tx >= 34 && tx <= 65 && (ty === 41 || ty === 62)) ||
    (ty >= 41 && ty <= 62 && (tx === 34 || tx === 65));
  const inForecourtBorder =
    tx >= 36 && tx <= 63 && ty >= 32 && ty <= 36 && (ty === 32 || ty === 36 || tx === 36 || tx === 63);
  if (inExcaliburBorder || inForecourtBorder) {
    if (ty === 41 || ty === 32) {
      pxRect(ctx, px, py + 1, T, 2, GOLD_MID);
      pxRect(ctx, px, py + 3, T, 2, '#1b355e');
    } else if (ty === 62 || ty === 36) {
      pxRect(ctx, px, py + T - 5, T, 2, '#1b355e');
      pxRect(ctx, px, py + T - 3, T, 2, GOLD_MID);
    } else if (tx === 34 || tx === 36) {
      pxRect(ctx, px + 1, py, 2, T, GOLD_MID);
      pxRect(ctx, px + 3, py, 2, T, '#1b355e');
    } else {
      pxRect(ctx, px + T - 5, py, 2, T, '#1b355e');
      pxRect(ctx, px + T - 3, py, 2, T, GOLD_MID);
    }
    if (inForecourtBorder && (tx === 36 || tx === 63) && (ty === 32 || ty === 36)) {
      const mx = tx === 36 ? px + 2 : px + T - 7;
      const my = ty === 32 ? py + 2 : py + T - 7;
      pxRect(ctx, mx, my, 5, 5, GOLD_HI);
      pxRect(ctx, mx + 1, my + 1, 3, 3, '#9e1b24');
    }
  }
}

function drawCarpetTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  tx: number,
  ty: number
): void {
  const isStairStep = ty === 37 || ty === 38 || ty === 63 || ty === 64;
  pxRect(ctx, px, py, T, T, '#78111a');
  pxRect(ctx, px + 1, py, T - 2, T, '#9e1b24');
  if ((tx + ty) % 2 === 0) {
    pxRect(ctx, px + 2, py + 2, T - 4, T - 4, '#b5212c');
  }
  if (isStairStep) {
    for (let sy = 0; sy < T; sy += 4) {
      pxRect(ctx, px, py + sy, T, 2, '#c82834');
      pxRect(ctx, px, py + sy + 2, T, 1, '#78111a');
      pxRect(ctx, px, py + sy + 3, T, 1, '#450a0a');
    }
  }
  if (tx === 48) {
    pxRect(ctx, px, py, 2, T, '#450a0a');
    pxRect(ctx, px + 2, py, 2, T, GOLD_MID);
    pxRect(ctx, px + 3, py, 1, T, GOLD_HI);
  } else if (tx === 51) {
    pxRect(ctx, px + T - 2, py, 2, T, '#450a0a');
    pxRect(ctx, px + T - 4, py, 2, T, GOLD_MID);
    pxRect(ctx, px + T - 4, py, 1, T, GOLD_HI);
  }
  if (ty === 32) {
    pxRect(ctx, px, py, T, 5, '#450a0a');
    pxRect(ctx, px, py + 1, T, 3, GOLD_MID);
    pxRect(ctx, px + 2, py + 1, T - 4, 1, GOLD_HI);
  }
  if (!isStairStep && (tx === 49 || tx === 50) && ty % 2 === 0) {
    const cx = tx === 49 ? px + T - 2 : px;
    pxRect(ctx, cx, py + 5, 2, 6, GOLD_MID);
    pxRect(ctx, cx - 1, py + 7, 4, 2, GOLD_HI);
  }
}

function drawSandTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  tx: number,
  ty: number,
  grid: Uint8Array,
  w: number,
  h: number
): void {
  const hv = hash2(tx, ty);
  const f = Math.sin(tx * 0.31) + Math.cos(ty * 0.35);
  const base = f > 0.35 ? '#e6cb8e' : f < -0.3 ? '#caa55d' : '#d8b66f';
  pxRect(ctx, px, py, T, T, base);

  if (hv % 3 === 0) pxRect(ctx, px + 2 + (hv % 7), py + 2 + ((hv >>> 3) % 7), 6, 4, '#c29c52');
  if (hv % 5 === 1) pxRect(ctx, px + 3 + (hv % 8), py + 3 + ((hv >>> 4) % 8), 2, 1, '#f4e2b6');
  if (hv % 7 === 2) pxRect(ctx, px + 2 + (hv % 9), py + 4 + ((hv >>> 5) % 8), 2, 2, '#ad8640');

  // Organic 3-tone horse-hoof tilt lanes tapering smoothly inside X: 13..36
  if (tx >= 13 && tx <= 36 && (ty === 77 || ty === 78 || ty === 82 || ty === 83)) {
    const endCap = tx === 13 || tx === 36;
    const laneY = ty === 77 || ty === 82 ? py + 6 : py + 2;
    const laneH = endCap ? 5 : 9;
    pxRect(ctx, px + (tx === 13 ? 5 : 0), laneY, endCap ? T - 5 : T, laneH, '#cfab62');
    pxRect(ctx, px + (tx === 13 ? 6 : 1), laneY + 2, endCap ? T - 7 : T - 2, Math.max(2, laneH - 4), '#be974d');
    if (hv % 2 === 0) {
      pxRect(ctx, px + 2 + (hv % 5), laneY + 2, 3, 2, '#9c7834');
      pxRect(ctx, px + 9 + ((hv >>> 3) % 4), laneY + 4, 3, 2, '#9c7834');
    }
    pxRect(ctx, px + 1, laneY + laneH, T - 2, 1, '#ebd49d');
  }

  // Organic sand-to-cobble scatter where East & South tournament entrances meet sand
  const nZone = zoneAt(grid, w, h, tx, ty - 1);
  const sZone = zoneAt(grid, w, h, tx, ty + 1);
  const wZone = zoneAt(grid, w, h, tx - 1, ty);
  const eZone = zoneAt(grid, w, h, tx + 1, ty);
  if (eZone === KingdomZone.COBBLE && ty >= 79 && ty <= 81) {
    pxRect(ctx, px + T - 4, py + 1, 4, T - 2, '#b9a98e');
    pxRect(ctx, px + T - 7, py + 3 + (hv % 5), 3, 4, '#c7b598');
  }
  if (sZone === KingdomZone.COBBLE && tx >= 23 && tx <= 26) {
    pxRect(ctx, px + 1, py + T - 4, T - 2, 4, '#b9a98e');
    pxRect(ctx, px + 3 + (hv % 5), py + T - 7, 4, 3, '#c7b598');
  }
  if (wZone === KingdomZone.COBBLE && tx === 71 && ty >= 50 && ty <= 58) {
    pxRect(ctx, px, py + 2, 4, T - 4, '#b9a98e');
    pxRect(ctx, px + 3, py + 4 + (hv % 5), 3, 3, '#c7b598');
  }
  if (sZone === KingdomZone.COBBLE && tx >= 71 && tx <= 82 && ty === 58) {
    pxRect(ctx, px + 2, py + T - 4, T - 4, 4, '#b9a98e');
    pxRect(ctx, px + 4 + (hv % 5), py + T - 6, 3, 3, '#c7b598');
  }

  if (isGrassZone(nZone)) {
    pxRect(ctx, px, py, T, 3, '#72863a');
    pxRect(ctx, px + 1 + (hv % 4), py, 6, 2, '#3c8333');
    pxRect(ctx, px + 9, py + 1, 5, 2, '#ad8640');
  }
  if (isGrassZone(sZone)) {
    pxRect(ctx, px, py + T - 3, T, 3, '#72863a');
    pxRect(ctx, px + 2 + ((hv >>> 2) % 4), py + T - 2, 6, 2, '#3c8333');
  }
  if (isGrassZone(wZone)) {
    pxRect(ctx, px, py, 3, T, '#72863a');
    pxRect(ctx, px, py + 2 + ((hv >>> 3) % 5), 2, 5, '#3c8333');
  }
  if (isGrassZone(eZone)) {
    pxRect(ctx, px + T - 3, py, 3, T, '#72863a');
    pxRect(ctx, px + T - 2, py + 3 + ((hv >>> 4) % 5), 2, 5, '#3c8333');
  }

  if (ty === 50 && tx >= 73 && tx <= 87) {
    pxRect(ctx, px, py, T, 4, 'rgba(28, 22, 18, 0.28)');
  }
  if (ty === 75 && tx >= 11 && tx <= 38) {
    pxRect(ctx, px, py, T, 4, 'rgba(28, 22, 18, 0.26)');
  }
}

function drawBarracksSparringRings(ctx: CanvasRenderingContext2D): void {
  // Single clean dusty-chalk Melee Sparring Ring centered at (77.6, 53.8)
  const cx = Math.round(77.6 * T);
  const cy = Math.round(53.8 * T);
  drawPixelEllipse(ctx, cx, cy, 27, 16, '#cfab62');
  drawPixelEllipse(ctx, cx, cy, 24, 14, '#e5d6b0');
  drawPixelEllipse(ctx, cx, cy, 23, 13, '#c49e54');
  drawPixelEllipse(ctx, cx, cy, 17, 9, '#d6b46c');
  ctx.fillStyle = '#ab843e';
  ctx.fillRect(cx - 8, cy - 3, 4, 1);
  ctx.fillRect(cx + 4, cy + 3, 5, 1);
  ctx.fillRect(cx - 3, cy + 5, 3, 1);

  // Dashed dusty-chalk Archery Firing Line separating Melee & Archery Zones (x = 81.6*T)
  const lineX = Math.round(81.6 * T);
  for (let fy = Math.round(51.6 * T); fy < Math.round(59.2 * T); fy += 10) {
    ctx.fillStyle = '#c49e54';
    ctx.fillRect(lineX - 1, fy, 4, 6);
    ctx.fillStyle = '#e5d6b0';
    ctx.fillRect(lineX, fy + 1, 2, 5);
  }
}

// ═══════════════════════════════════════════════════════════════
// 3. WARM TRAVERTINE 3/4 STAIRS, DRAWBRIDGE & LANTERN PIERS
// ═══════════════════════════════════════════════════════════════

function drawStairTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  tx: number,
  ty: number,
  grid: Uint8Array,
  w: number,
  h: number
): void {
  const isHorizontalFlight =
    (tx >= 26 && tx <= 28 && ty >= 53 && ty <= 55) ||
    (tx >= 32 && tx <= 34 && ty >= 33 && ty <= 35) ||
    (tx >= 65 && tx <= 67 && ty >= 33 && ty <= 35);

  if (isHorizontalFlight) {
    pxRect(ctx, px, py, T, T, STONE_MID);
    for (let sx = 0; sx < T; sx += 4) {
      pxRect(ctx, px + sx, py, 3, T, STONE_LIT);
      pxRect(ctx, px + sx, py + 1, 1, T - 2, STONE_HI);
      pxRect(ctx, px + sx + 3, py, 1, T, STONE_DARK);
    }
    if (zoneAt(grid, w, h, tx, ty - 1) !== KingdomZone.STAIRS_STONE) {
      pxRect(ctx, px, py, T, 3, STONE_DARK);
      pxRect(ctx, px, py, T, 2, STONE_HI);
    }
    if (zoneAt(grid, w, h, tx, ty + 1) !== KingdomZone.STAIRS_STONE) {
      pxRect(ctx, px, py + T - 3, T, 3, STONE_OUT);
      pxRect(ctx, px, py + T - 3, T, 2, STONE_LIT);
    }
    return;
  }

  pxRect(ctx, px, py, T, T, STONE_MID);
  for (let sy = 0; sy < T; sy += 4) {
    pxRect(ctx, px, py + sy, T, 2, STONE_HI);
    pxRect(ctx, px, py + sy + 2, T, 1, STONE_WEATHER);
    pxRect(ctx, px, py + sy + 3, T, 1, STONE_DARK);
    pxRect(ctx, px + ((sy * 3 + tx * 5) % 12) + 2, py + sy, 1, 3, STONE_SHADE);
  }
  const leftZone = zoneAt(grid, w, h, tx - 1, ty);
  const rightZone = zoneAt(grid, w, h, tx + 1, ty);
  if (leftZone !== KingdomZone.STAIRS_STONE && leftZone !== KingdomZone.CARPET) {
    pxRect(ctx, px, py, 3, T, STONE_DARK);
    pxRect(ctx, px, py, 2, T, STONE_HI);
    if (ty % 2 === 0) pxRect(ctx, px, py + 2, 2, 2, GOLD_MID);
  }
  if (rightZone !== KingdomZone.STAIRS_STONE && rightZone !== KingdomZone.CARPET) {
    pxRect(ctx, px + T - 3, py, 3, T, STONE_OUT);
    pxRect(ctx, px + T - 2, py, 2, T, STONE_LIT);
    if (ty % 2 === 0) pxRect(ctx, px + T - 2, py + 2, 2, 2, GOLD_MID);
  }
}

function drawStairBalustradesAndLanterns(ctx: CanvasRenderingContext2D): void {
  const posts: ReadonlyArray<[number, number]> = [
    [29, 19],
    [32, 19],
    [68, 19],
    [71, 19],
    [47, 37],
    [53, 37],
    [47, 39],
    [53, 39],
    [22, 63],
    [26, 63],
    [47, 63],
    [53, 63],
    [74, 63],
    [78, 63],
  ];
  for (const [tx, ty] of posts) {
    const cx = tx * T;
    const cy = ty * T;
    drawGroundShadow(ctx, cx + 1, cy + 4, 4, 2, 0.3);
    pxRect(ctx, cx - 3, cy - 10, 6, 13, STONE_OUT);
    pxRect(ctx, cx - 2, cy - 9, 4, 11, STONE_MID);
    pxRect(ctx, cx - 2, cy - 9, 3, 2, STONE_HI);
    pxRect(ctx, cx - 2, cy - 13, 4, 4, STONE_DARK);
    pxRect(ctx, cx - 1, cy - 12, 2, 2, GOLD_HI);
  }

  // Carved Stone-and-Gold Royal Forecourt Baluster Parapet & Terrace Lanterns (clear of stairs)
  const balY = Math.round(36.75 * T);
  for (const [bx0, bx1] of [
    [35.8 * T, 46.8 * T],
    [53.2 * T, 64.2 * T],
  ] as const) {
    const x0 = Math.round(bx0);
    const bw = Math.round(bx1 - bx0);
    pxRect(ctx, x0, balY + 6, bw, 3, 'rgba(28, 22, 18, 0.28)');
    pxRect(ctx, x0, balY - 2, bw, 9, STONE_OUT);
    pxRect(ctx, x0 + 1, balY - 1, bw - 2, 2, STONE_HI);
    pxRect(ctx, x0 + 1, balY + 1, bw - 2, 3, '#3c342e');
    pxRect(ctx, x0 + 1, balY + 4, bw - 2, 2, STONE_MID);
    for (let sx = x0 + 4; sx < x0 + bw - 4; sx += 6) {
      pxRect(ctx, sx, balY + 1, 3, 3, STONE_LIT);
    }
    for (let pxP = x0; pxP <= x0 + bw - 5; pxP += 28) {
      pxRect(ctx, pxP, balY - 5, 6, 12, STONE_OUT);
      pxRect(ctx, pxP + 1, balY - 4, 4, 10, STONE_LIT);
      pxRect(ctx, pxP + 1, balY - 5, 4, 1, GOLD_MID);
    }
  }
  for (const lxT of [38.5, 44.0, 56.0, 61.5]) {
    const cx = Math.round(lxT * T);
    drawGroundShadow(ctx, cx + 1, balY + 6, 5, 2, 0.28);
    pxRect(ctx, cx - 4, balY - 7, 8, 14, STONE_OUT);
    pxRect(ctx, cx - 3, balY - 6, 6, 12, STONE_MID);
    pxRect(ctx, cx - 2, balY - 5, 4, 4, STONE_HI);
    pxRect(ctx, cx - 3, balY - 12, 6, 5, '#1e293b');
    pxRect(ctx, cx - 2, balY - 11, 4, 3, GOLD_HI);
    pxRect(ctx, cx - 1, balY - 14, 2, 2, GOLD_MID);
  }
}

function drawBridgeTile(ctx: CanvasRenderingContext2D, px: number, py: number, tx: number, ty: number): void {
  const hv = hash2(tx, ty);

  // 1. Walkable Warm-Oak Canal Fishing Piers (West X=8 Y=25..26, East X=91 Y=31..32)
  const isWestPier = tx === 8 && (ty === 25 || ty === 26);
  const isEastPier = tx === 91 && (ty === 31 || ty === 32);
  if (isWestPier || isEastPier) {
    pxRect(ctx, px, py, T, T, '#1a5c8a');
    pxRect(ctx, px, py + 1, T, T - 2, '#593012');
    for (let row = 0; row < 4; row++) {
      const sy = py + 1 + row * 4;
      pxRect(ctx, px + 1, sy, T - 2, 3, (row + hv) % 2 === 0 ? '#a66734' : '#8f5425');
      pxRect(ctx, px + 1, sy, T - 2, 1, '#c88b52');
      pxRect(ctx, px + (isWestPier ? 2 : T - 4), sy + 1, 1, 1, '#e5b84b');
    }
    const postX = isWestPier ? px + 1 : px + T - 5;
    if (ty === 25 || ty === 31) {
      pxRect(ctx, postX, py + 1, 4, 5, STONE_OUT);
      pxRect(ctx, postX + 1, py + 2, 2, 3, '#c88b52');
    }
    if (ty === 26 || ty === 32) {
      pxRect(ctx, px, py + T - 3, T, 3, '#381d0b');
      pxRect(ctx, postX, py + T - 5, 4, 5, STONE_OUT);
      pxRect(ctx, postX + 1, py + T - 4, 2, 3, GOLD_MID);
    }
    return;
  }

  // 2. Arched Travertine Secret Postern Canal Bridges (Y=47..48, X<=8 or X>=91)
  if ((ty === 47 || ty === 48) && (tx <= 8 || tx >= 91)) {
    const insideWall = (tx >= 4 && tx <= 5) || (tx >= 94 && tx <= 95);
    pxRect(ctx, px, py, T, T, insideWall ? '#5c5243' : '#9c8c73');
    pxRect(ctx, px + 1, py + 1, 7, 6, insideWall ? '#8f7f67' : hv % 2 === 0 ? STONE_HI : STONE_LIT);
    pxRect(ctx, px + 9, py + 1, 6, 6, insideWall ? '#7a6d58' : STONE_LIT);
    pxRect(ctx, px + 1, py + 8, 6, 6, insideWall ? '#7a6d58' : STONE_MID);
    pxRect(ctx, px + 8, py + 8, 7, 6, insideWall ? '#8f7f67' : STONE_HI);
    if (!insideWall && (hv & 3) === 0) {
      pxRect(ctx, px + 3, py + 3, 3, 2, '#3f8433');
    }
    if (ty === 47) {
      pxRect(ctx, px, py, T, 3, STONE_OUT);
      pxRect(ctx, px, py + 1, T, 2, STONE_HI);
    } else {
      pxRect(ctx, px, py + T - 3, T, 3, STONE_OUT);
      pxRect(ctx, px, py + T - 3, T, 2, STONE_LIT);
    }
    return;
  }

  pxRect(ctx, px, py, T, T, '#b5a589');
  pxRect(ctx, px + 1, py + 1, 14, 6, hv % 2 === 0 ? STONE_HI : STONE_LIT);
  pxRect(ctx, px + 1, py + 8, 7, 7, STONE_LIT);
  pxRect(ctx, px + 9, py + 8, 6, 7, hv % 3 === 0 ? STONE_HI : STONE_MID);
  pxRect(ctx, px + 1, py + 1, 14, 1, '#fffdf5');

  // Royal Sapphire & Gold Ceremonial Center Stone Runner
  if (tx === 49 || tx === 50) {
    const edgeL = tx === 49;
    pxRect(ctx, edgeL ? px : px, py, 2, T, edgeL ? GOLD_MID : '#1b355e');
    pxRect(ctx, px + 2, py, T - 4, T, '#1b355e');
    pxRect(ctx, edgeL ? px + T - 2 : px + T - 2, py, 2, T, edgeL ? '#1b355e' : GOLD_MID);
    if (ty % 2 === 0) {
      pxRect(ctx, edgeL ? px + T - 2 : px, py + 5, 2, 6, GOLD_HI);
    }
  }
  // Carved Stone Arch Parapets with Lantern Coping along Bridge Edges
  if (tx === 47) {
    pxRect(ctx, px, py, 4, T, STONE_OUT);
    pxRect(ctx, px + 1, py, 2, T, STONE_HI);
    pxRect(ctx, px + 3, py, 1, T, GOLD_MID);
    if (ty === 8 || ty === 10) pxRect(ctx, px + 1, py + 5, 3, 5, GOLD_HI);
  } else if (tx === 52) {
    pxRect(ctx, px + T - 4, py, 4, T, STONE_OUT);
    pxRect(ctx, px + T - 3, py, 2, T, STONE_LIT);
    pxRect(ctx, px + T - 4, py, 1, T, GOLD_MID);
    if (ty === 8 || ty === 10) pxRect(ctx, px + T - 4, py + 5, 3, 5, GOLD_HI);
  }
  if (ty === 7 || ty === 11) {
    pxRect(ctx, px, ty === 7 ? py : py + T - 5, T, 5, STONE_OUT);
    pxRect(ctx, px, ty === 7 ? py + 1 : py + T - 4, T, 3, STONE_HI);
    pxRect(ctx, px, ty === 7 ? py + 2 : py + T - 3, T, 1, GOLD_MID);
  }
}

// ═══════════════════════════════════════════════════════════════
// 4. LUXURY WATERWAYS, TRAVERTINE CLIFFS & CURTAIN WALLS
// ═══════════════════════════════════════════════════════════════

function drawWaterTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  tx: number,
  ty: number,
  isBrook: boolean,
  grid: Uint8Array,
  w: number,
  h: number
): void {
  const hv = hash2(tx, ty);
  const nZ = zoneAt(grid, w, h, tx, ty - 1);
  const sZ = zoneAt(grid, w, h, tx, ty + 1);
  const wZ = zoneAt(grid, w, h, tx - 1, ty);
  const eZ = zoneAt(grid, w, h, tx + 1, ty);

  const isBankAdjacent =
    !isWaterZone(nZ) || !isWaterZone(sZ) || !isWaterZone(wZ) || !isWaterZone(eZ);

  // Emerald-sapphire depth gradient: emerald-teal shallows -> royal cerulean -> sapphire core
  const baseWater = isBrook ? '#1a5e8f' : isBankAdjacent ? '#1a5c8a' : '#113d66';
  pxRect(ctx, px, py, T, T, baseWater);
  if ((hv & 3) === 0) {
    pxRect(ctx, px + 2, py + 5, 7, 1, isBankAdjacent ? '#287ca8' : '#1d5687');
  }

  if (!isBrook) {
    // Warm travertine quay coping + wet darkened stone + organic bank steps & reeds
    const bankJog = (hv % 3);
    if (!isWaterZone(nZ) && nZ !== KingdomZone.BRIDGE) {
      pxRect(ctx, px, py, T, 2 + (bankJog === 0 ? 1 : 0), STONE_MID);
      pxRect(ctx, px, py + 2 + (bankJog === 0 ? 1 : 0), T, 2, '#4b453b');
      pxRect(ctx, px, py + 4 + (bankJog === 0 ? 1 : 0), T, 3, '#124563');
      pxRect(ctx, px, py + 7, T, 2, '#287ca8');
      if (hv % 5 === 1) {
        pxRect(ctx, px + 3, py + 1, 5, 3, '#2d6825');
        pxRect(ctx, px + 4, py + 1, 3, 2, '#4c993c');
      }
    }
    if (!isWaterZone(wZ) && wZ !== KingdomZone.BRIDGE) {
      pxRect(ctx, px, py, 2 + (bankJog === 1 ? 1 : 0), T, STONE_LIT);
      pxRect(ctx, px + 2 + (bankJog === 1 ? 1 : 0), py, 2, T, '#4b453b');
      pxRect(ctx, px + 4 + (bankJog === 1 ? 1 : 0), py, 3, T, '#124563');
    }
    if (!isWaterZone(eZ) && eZ !== KingdomZone.BRIDGE) {
      pxRect(ctx, px + T - 2 - (bankJog === 2 ? 1 : 0), py, 2 + (bankJog === 2 ? 1 : 0), T, STONE_SHADE);
      pxRect(ctx, px + T - 4 - (bankJog === 2 ? 1 : 0), py, 2, T, '#287ca8');
      if (hv % 4 === 2) {
        pxRect(ctx, px + T - 4, py + 4, 3, 4, '#245520');
      }
    }
    if (!isWaterZone(sZ) && sZ !== KingdomZone.BRIDGE) {
      pxRect(ctx, px, py + T - 2 - (bankJog === 0 ? 1 : 0), T, 2 + (bankJog === 0 ? 1 : 0), STONE_MID);
      pxRect(ctx, px, py + T - 4 - (bankJog === 0 ? 1 : 0), T, 2, '#287ca8');
    }

    if (tx === 53 && ty >= 7 && ty <= 11) {
      pxRect(ctx, px, py, 5, T, 'rgba(12, 24, 38, 0.36)');
    }

    // Shoreline reeds & deterministic lotus/lily pads in calm bends
    if ((ty === 10 && (tx === 10 || tx === 89 || tx === 22 || tx === 77)) || ((tx === 8 || tx === 91) && ty % 11 === 6 && ty < 60)) {
      pxRect(ctx, px + 3, py + 9, 1, 6, '#1f4f24');
      pxRect(ctx, px + 5, py + 8, 1, 7, '#347834');
      pxRect(ctx, px + 7, py + 10, 1, 5, '#4c993c');
    }

    const inCalmMoat = ty >= 9 && ty <= 10 && (tx < 45 || tx > 54) && (hv & 31) === 11;
    const inCalmCanal = (tx === 7 || tx === 92) && ty % 11 === 4 && ty < 60;
    if (inCalmMoat || inCalmCanal) {
      drawPixelEllipse(ctx, px + 8, py + 9, 4, 3, '#1a4518');
      drawPixelEllipse(ctx, px + 8, py + 8, 3, 2, '#347834');
      pxRect(ctx, px + 9, py + 8, 2, 1, '#113d66');
      if ((hv & 64) !== 0) {
        pxRect(ctx, px + 6, py + 6, 2, 2, '#fdf2f8');
      }
    }
  } else {
    if (!isWaterZone(wZ)) {
      pxRect(ctx, px, py, 3, T, '#275920');
      if (hv % 2 === 0) pxRect(ctx, px + 2, py + 4, 4, 4, STONE_SHADE);
    }
    if (!isWaterZone(eZ)) {
      pxRect(ctx, px + T - 3, py, 3, T, '#275920');
      if (hv % 3 === 0) pxRect(ctx, px + T - 5, py + 6, 4, 4, STONE_SHADE);
    }
    if (ty === 94) {
      drawPixelEllipse(ctx, px + 8, py + 8, 7, 5, '#4ca8d6');
      drawPixelEllipse(ctx, px + 8, py + 7, 5, 3, '#e0f2fe');
    } else if (hv % 3 === 0) {
      pxRect(ctx, px + 3, py + 6, 4, 2, '#bae6fd');
    }
  }
}

function drawCliffTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  tx: number,
  ty: number,
  zone: KingdomZoneId
): void {
  const hv = hash2(tx, ty);
  const isNorthParapet =
    (zone === KingdomZone.CLIFF_T3 && ty === 14) || (zone === KingdomZone.CLIFF_HILL && ty === 38);
  const isWestFlank =
    (zone === KingdomZone.CLIFF_T3 && tx === 32 && ty > 14 && ty < 37) ||
    (zone === KingdomZone.CLIFF_HILL && tx === 11 && ty > 38 && ty < 58);
  const isEastFlank =
    (zone === KingdomZone.CLIFF_T3 && tx === 67 && ty > 14 && ty < 37) ||
    (zone === KingdomZone.CLIFF_HILL && tx === 27 && ty > 38 && ty < 58);

  if (isNorthParapet) {
    pxRect(ctx, px, py, T, T, STONE_SHADE);
    pxRect(ctx, px, py + 2, T, 5, STONE_MID);
    pxRect(ctx, px, py, T, 2, STONE_DARK);
    pxRect(ctx, px, py + 7, T, 7, '#584e3f');
    if (tx % 2 === 0) pxRect(ctx, px + 2, py, 6, 4, STONE_HI);
    return;
  }

  if (isWestFlank || isEastFlank) {
    pxRect(ctx, px, py, T, T, STONE_SHADE);
    pxRect(ctx, isWestFlank ? px + T - 4 : px, py, 4, T, STONE_LIT);
    pxRect(ctx, isWestFlank ? px : px + T - 3, py, 3, T, STONE_DARK);
    for (let sy = 2; sy < T; sy += 6) {
      pxRect(ctx, px + 3, py + sy, T - 6, 4, (ty + sy) % 2 === 0 ? STONE_WEATHER : STONE_SHADE);
    }
    if (hv % 3 === 0) pxRect(ctx, px + 5, py + 6, 4, 4, '#2d6825');
    return;
  }

  // Warm Travertine Irregular Ashlar Retaining Cliffs with Turf Lip, Buttresses & Moss
  pxRect(ctx, px, py, T, T, STONE_SHADE);
  if (ty === 37 || ty === 58 || ty === 63) {
    pxRect(ctx, px, py, T, 2, '#3f8433');
    pxRect(ctx, px, py + 2, T, 3, STONE_LIT);
    pxRect(ctx, px + 2, py + 2, 10, 1, STONE_HI);
    pxRect(ctx, px, py + 5, T, 1, STONE_OUT);
  } else {
    pxRect(ctx, px, py, T, 2, STONE_WEATHER);
  }
  const b1 = hv % 3 === 0 ? STONE_MID : STONE_WEATHER;
  const b2 = hv % 2 === 0 ? STONE_SHADE : '#a6967a';
  pxRect(ctx, px + 1, py + 6, 7, 4, b1);
  pxRect(ctx, px + 9, py + 6, 6, 4, b2);
  pxRect(ctx, px, py + 11, 5, 4, b2);
  pxRect(ctx, px + 6, py + 11, 9, 4, b1);

  if (tx % 4 === 0) {
    pxRect(ctx, px + 5, py + 2, 6, T - 2, STONE_LIT);
    pxRect(ctx, px + 6, py + 2, 2, T - 3, STONE_HI);
    pxRect(ctx, px + 10, py + 3, 1, T - 3, STONE_DARK);
  }
  if (hv % 4 === 1) {
    pxRect(ctx, px + 2, py + 5, 3, 7, '#1f4f24');
    pxRect(ctx, px + 3, py + 6, 2, 5, '#3f8433');
  }
  pxRect(ctx, px, py + T - 1, T, 1, STONE_OUT);
}

function drawCurtainWallTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  tx: number,
  ty: number
): void {
  // 1. Jousting Arena Uniform Carved Stone & Oak Tournament Fence (with outer meadow & spaced shields)
  const isArenaListWall = tx >= 9 && tx <= 40 && ty >= 67 && ty <= 87;
  if (isArenaListWall) {
    const hvArena = hash2(tx, ty);
    const isOuterRing = tx === 9 || tx === 40 || ty === 87;
    if (isOuterRing) {
      // Clean Tier-1 Meadow Turf around outside of fence + soft stone edge facing South Boulevard
      pxRect(ctx, px, py, T, T, hvArena % 3 === 0 ? '#36722d' : '#3f8234');
      if (hvArena % 5 === 1) pxRect(ctx, px + 4, py + 5, 3, 2, '#549644');
      if (hvArena % 7 === 0) pxRect(ctx, px + 9, py + 9, 3, 2, '#2d6226');
      if (ty === 87 && (tx < 23 || tx > 26)) {
        pxRect(ctx, px, py + T - 3, T, 2, STONE_WEATHER);
        pxRect(ctx, px, py + T - 1, T, 1, STONE_OUT);
      }
      return;
    }

    // Inner Unified Fence Rail (West X=10, East X=39, South Y=86) with spaced heraldic shields every 3 tiles
    pxRect(ctx, px, py, T, T, '#d8b66f');
    if (hvArena % 2 === 0) pxRect(ctx, px + 2, py + 2, 6, 5, '#caa55d');

    if (tx === 10 || tx === 39) {
      const isEast = tx === 39;
      pxRect(ctx, px + 4, py, 8, T, STONE_OUT);
      pxRect(ctx, px + 5, py, 6, T, '#7d461d');
      pxRect(ctx, px + 6, py, 2, T, '#a86732');
      pxRect(ctx, px + 12, py, 2, T, 'rgba(28, 22, 18, 0.24)');
      if (ty >= 69 && ty <= 84 && ty % 3 === 1) {
        pxRect(ctx, px + 2, py + 2, 12, 12, STONE_OUT);
        pxRect(ctx, px + 3, py + 3, 10, 10, STONE_LIT);
        pxRect(ctx, px + 5, py + 5, 6, 7, isEast ? '#203c66' : '#9e1b24');
        pxRect(ctx, px + 7, py + 6, 2, 5, isEast ? '#e2e8f0' : GOLD_HI);
      }
    } else {
      const isEastHalf = tx > 26;
      pxRect(ctx, px, py + 3, T, 10, STONE_OUT);
      pxRect(ctx, px, py + 4, T, 4, STONE_LIT);
      pxRect(ctx, px, py + 8, T, 4, '#7d461d');
      pxRect(ctx, px, py + 13, T, 2, 'rgba(28, 22, 18, 0.24)');
      if (tx >= 12 && tx <= 37 && tx % 3 === 0) {
        pxRect(ctx, px + 3, py + 1, 10, 12, STONE_OUT);
        pxRect(ctx, px + 4, py + 2, 8, 10, STONE_MID);
        pxRect(ctx, px + 5, py + 2, 6, 3, STONE_HI);
        pxRect(ctx, px + 5, py + 7, 6, 7, isEastHalf ? '#203c66' : '#9e1b24');
        pxRect(ctx, px + 7, py + 8, 2, 4, isEastHalf ? '#e2e8f0' : GOLD_HI);
      }
    }
    return;
  }

  const hv = hash2(tx, ty);

  // 2. West Warm Travertine Curtain Wall (X=4 crenellated parapet, X=5 flagstone walkway)
  if (tx === 4 && ty >= 7 && ty <= 90) {
    pxRect(ctx, px, py, T, T, STONE_DARK);
    pxRect(ctx, px + 1, py, 6, T, STONE_LIT);
    pxRect(ctx, px + 7, py, 8, T, STONE_WEATHER);
    pxRect(ctx, px + T - 1, py, 1, T, STONE_OUT);
    if (ty % 2 === 0) {
      pxRect(ctx, px + 1, py + 2, 7, 11, STONE_HI);
      pxRect(ctx, px, py + 1, 1, 13, STONE_OUT);
    } else {
      pxRect(ctx, px + 2, py + 3, 5, 9, '#584c3c');
    }
    return;
  }
  if (tx === 5 && ty >= 7 && ty <= 90) {
    pxRect(ctx, px, py, T, T, STONE_SHADE);
    pxRect(ctx, px, py + 1, T - 2, T - 2, hv % 2 === 0 ? '#dad0bc' : STONE_MID);
    pxRect(ctx, px, py + 7, T - 2, 1, STONE_SHADE);
    pxRect(ctx, px + T - 2, py, 2, T, STONE_LIT);
    return;
  }

  // 3. East Warm Travertine Curtain Wall (X=94 flagstone walkway, X=95 crenellated parapet)
  if (tx === 94 && ty >= 7 && ty <= 90) {
    pxRect(ctx, px, py, T, T, STONE_SHADE);
    pxRect(ctx, px + 2, py + 1, T - 2, T - 2, hv % 2 === 0 ? '#dad0bc' : STONE_MID);
    pxRect(ctx, px + 2, py + 8, T - 2, 1, STONE_SHADE);
    pxRect(ctx, px, py, 2, T, STONE_LIT);
    return;
  }
  if (tx === 95 && ty >= 7 && ty <= 90) {
    pxRect(ctx, px, py, T, T, STONE_DARK);
    pxRect(ctx, px, py, 8, T, STONE_WEATHER);
    pxRect(ctx, px + 8, py, 7, T, STONE_LIT);
    pxRect(ctx, px, py, 1, T, STONE_OUT);
    if (ty % 2 === 0) {
      pxRect(ctx, px + 7, py + 2, 7, 11, STONE_HI);
      pxRect(ctx, px + T - 1, py + 1, 1, 13, STONE_OUT);
    } else {
      pxRect(ctx, px + 8, py + 3, 5, 9, '#584c3c');
    }
    return;
  }

  // 4. 3-Tile Monumental North Warm Travertine Curtain Wall (Y=4 crenellations & walkway, Y=5 upper ashlar, Y=6 lower ashlar & waterline plinth)
  if (ty >= 4 && ty <= 6) {
    if (ty === 4) {
      pxRect(ctx, px, py, T, T, STONE_DARK);
      if (tx % 2 === 0) {
        pxRect(ctx, px + 2, py, 11, 7, STONE_HI);
        pxRect(ctx, px + 2, py, 11, 1, '#fffdf5');
      } else {
        pxRect(ctx, px + 3, py + 1, 9, 6, '#584c3c');
      }
      pxRect(ctx, px, py + 7, T, 7, hv % 2 === 0 ? STONE_LIT : STONE_MID);
      pxRect(ctx, px + 8, py + 7, 1, 7, STONE_SHADE);
      pxRect(ctx, px, py + 14, T, 1, GOLD_MID);
      pxRect(ctx, px, py + 15, T, 1, STONE_OUT);
      return;
    }
    if (ty === 5) {
      pxRect(ctx, px, py, T, T, STONE_SHADE);
      pxRect(ctx, px, py, T, 2, 'rgba(28, 22, 18, 0.30)');
      pxRect(ctx, px + 1, py + 2, 7, 5, hv % 3 === 0 ? STONE_LIT : STONE_MID);
      pxRect(ctx, px + 9, py + 2, 6, 5, STONE_LIT);
      pxRect(ctx, px, py + 8, 9, 6, hv % 2 === 0 ? STONE_MID : STONE_WEATHER);
      pxRect(ctx, px + 10, py + 8, 5, 6, STONE_LIT);
      pxRect(ctx, px, py + 15, T, 1, STONE_SHADE);
      if (tx % 8 === 3) {
        pxRect(ctx, px + 6, py + 3, 4, 11, STONE_OUT);
        pxRect(ctx, px + 7, py + 4, 2, 9, '#1e293b');
      }
      return;
    }
    // ty === 6: Lower fortified ashlar wall face + mossy stones + dark chamfered moat plinth
    pxRect(ctx, px, py, T, T, STONE_SHADE);
    pxRect(ctx, px + 1, py + 1, 7, 5, hv % 3 === 0 ? STONE_MID : STONE_WEATHER);
    pxRect(ctx, px + 9, py + 1, 6, 5, STONE_MID);
    pxRect(ctx, px, py + 7, 9, 4, '#9c8c73');
    pxRect(ctx, px + 10, py + 7, 5, 4, STONE_WEATHER);
    if (hv % 5 === 0) {
      pxRect(ctx, px + 3, py + 3, 3, 7, '#245520');
      pxRect(ctx, px + 4, py + 4, 2, 5, '#3f8433');
    }
    pxRect(ctx, px, py + 11, T, 4, STONE_DARK);
    pxRect(ctx, px, py + 11, T, 1, STONE_MID);
    pxRect(ctx, px, py + 15, T, 1, STONE_OUT);
    return;
  }

  // 5. South Warm Travertine Curtain Wall (Y=91 walkway, Y=92 merlons, Y=93 weathered ashlar face)
  if (ty === 91) {
    pxRect(ctx, px, py, T, T, STONE_SHADE);
    pxRect(ctx, px, py + 2, T, T - 3, hv % 2 === 0 ? STONE_LIT : STONE_MID);
    pxRect(ctx, px, py, T, 2, STONE_HI);
    pxRect(ctx, px + 8, py + 2, 1, T - 2, STONE_SHADE);
    return;
  }
  if (ty === 92) {
    pxRect(ctx, px, py, T, T, STONE_DARK);
    pxRect(ctx, px, py + 6, T, 9, STONE_WEATHER);
    if (tx % 2 === 0) {
      pxRect(ctx, px + 2, py + 1, 11, 7, STONE_HI);
      pxRect(ctx, px + 2, py + 7, 11, 2, STONE_LIT);
    } else {
      pxRect(ctx, px + 3, py + 2, 9, 5, '#584c3c');
    }
    pxRect(ctx, px, py + 15, T, 1, STONE_OUT);
    return;
  }

  pxRect(ctx, px, py, T, T, STONE_SHADE);
  pxRect(ctx, px + 1, py + 1, 7, 6, hv % 3 === 0 ? STONE_MID : STONE_WEATHER);
  pxRect(ctx, px + 9, py + 1, 6, 6, STONE_SHADE);
  pxRect(ctx, px, py + 8, 9, 6, '#9c8c73');
  pxRect(ctx, px + 10, py + 8, 5, 6, STONE_SHADE);
  if (hv % 5 === 0) {
    pxRect(ctx, px + 3, py + 2, 3, 9, '#245520');
    pxRect(ctx, px + 4, py + 3, 2, 6, '#3f8433');
  }
  pxRect(ctx, px, py + 15, T, 1, STONE_OUT);
}

function drawBlacksmithYardSteppingStones(ctx: CanvasRenderingContext2D): void {
  // Weathered stone apron around the roofed Blacksmith well at (12..13, 22..23)
  const wellCx = 13 * T;
  const wellCy = Math.round(23.3 * T);
  drawPixelEllipse(ctx, wellCx, wellCy, 19, 13, STONE_OUT);
  drawPixelEllipse(ctx, wellCx, wellCy, 17, 11, STONE_WEATHER);
  drawPixelEllipse(ctx, wellCx, wellCy - 1, 14, 9, STONE_LIT);

  // 7 organic 1px-outlined weathered stone stepping pavers from well apron to fuel terrace & entrance
  const pavers: ReadonlyArray<[number, number, number, number]> = [
    [12.7, 24.4, 7, 4],
    [12.1, 25.8, 6, 4],
    [12.0, 27.5, 6, 5],
    [12.6, 29.0, 7, 4],
    [13.8, 30.2, 6, 4],
    [15.1, 31.0, 7, 4],
    [16.5, 30.8, 6, 4],
  ];
  for (const [tx, ty, rx, ry] of pavers) {
    const cx = Math.round(tx * T);
    const cy = Math.round(ty * T);
    drawGroundShadow(ctx, cx + 2, cy + 2, rx, ry, 0.22);
    drawPixelEllipse(ctx, cx, cy, rx + 1, ry + 1, '#261e19');
    drawPixelEllipse(ctx, cx, cy, rx, ry, STONE_MID);
    pxRect(ctx, cx - Math.max(2, rx - 3), cy - Math.max(1, ry - 2), Math.max(3, rx), 2, STONE_HI);
  }
}

function drawMageHillSanctumGrounds(ctx: CanvasRenderingContext2D): void {
  // 1. Octagonal Carved Flagstone Courtyard in front of Mage Tower door (20*T, 55.6*T)
  const cx = 20 * T;
  const cy = Math.round(55.6 * T);
  drawGroundShadow(ctx, cx + 2, cy + 2, 74, 30, 0.16);
  drawPixelEllipse(ctx, cx, cy, 73, 29, '#2b2430');
  drawPixelEllipse(ctx, cx, cy, 71, 27, '#827c8c');
  drawPixelEllipse(ctx, cx, cy - 1, 68, 25, '#a8a2b2');
  // Subtle inlaid astral ring + stone flagstone seam lines
  drawPixelEllipse(ctx, cx, cy, 45, 18, GOLD_MID);
  drawPixelEllipse(ctx, cx, cy, 43, 16, '#343f7a');
  drawPixelEllipse(ctx, cx, cy, 40, 14, '#c4bed0');
  pxRect(ctx, cx - 64, cy, 128, 1, '#6c6676');
  pxRect(ctx, cx, cy - 22, 1, 44, '#6c6676');
  // Paved fan apron stepping straight down into South Hill Stairs (X: 18..21, Y: 58)
  pxRect(ctx, 18 * T - 2, 57 * T - 2, 4 * T + 4, T + 4, STONE_OUT);
  pxRect(ctx, 18 * T, 57 * T, 4 * T, T + 2, STONE_LIT);
  pxRect(ctx, 18 * T + 4, 57 * T + 3, 4 * T - 8, 2, STONE_HI);

  // 2. Short Neat Stone Walkway connecting East Hill Stairs (X:26..28, Y:53..55) into Front Courtyard
  pxRect(ctx, Math.round(24.3 * T), Math.round(54.4 * T), Math.round(2.1 * T), Math.round(1.9 * T), '#2b2430');
  pxRect(ctx, Math.round(24.4 * T), Math.round(54.5 * T), Math.round(2.0 * T), Math.round(1.7 * T), STONE_LIT);
  pxRect(ctx, Math.round(24.5 * T), Math.round(52.7 * T), Math.round(1.8 * T), Math.round(1.8 * T), '#2b2430');
  pxRect(ctx, Math.round(24.6 * T), Math.round(52.8 * T), Math.round(1.6 * T), Math.round(1.7 * T), STONE_MID);

  // 3. Organic Weathered Stone Stepping Pavers linking Courtyard -> Rune Circle & East Herb Garden
  const hillStones: ReadonlyArray<[number, number, number, number]> = [
    // West path curving clear of (14,54) brazier & SW herb patch
    [15.4, 55.6, 6, 4],
    [14.4, 55.5, 6, 4],
    [13.6, 54.9, 6, 4],
    [13.9, 53.5, 6, 4],
    [14.2, 52.0, 6, 4],
    [13.8, 50.4, 6, 4],
    // East branch -> East Herb Garden
    [25.0, 52.4, 6, 4],
    [25.4, 51.0, 6, 4],
  ];
  for (const [tx, ty, rx, ry] of hillStones) {
    const sx = Math.round(tx * T);
    const sy = Math.round(ty * T);
    drawGroundShadow(ctx, sx + 2, sy + 2, rx, ry, 0.22);
    drawPixelEllipse(ctx, sx, sy, rx + 1, ry + 1, '#2b2430');
    drawPixelEllipse(ctx, sx, sy, rx, ry, STONE_MID);
    pxRect(ctx, sx - 3, sy - 2, rx + 1, 2, STONE_HI);
  }

  // 4. Organic Moss/Vine Clusters & Carved Corner Crystal Lantern Pillars along Hill Retaining Wall
  for (const [vx, vy] of [
    [13.2, 58.3],
    [15.8, 58.4],
    [23.5, 58.3],
    [25.6, 58.4],
    [11.3, 47.0],
    [11.3, 52.0],
    [27.4, 46.5],
    [27.4, 51.5],
  ] as const) {
    const mx = Math.round(vx * T);
    const my = Math.round(vy * T);
    pxRect(ctx, mx - 4, my - 3, 8, 6, '#1b4723');
    pxRect(ctx, mx - 3, my - 2, 6, 4, '#387e35');
    pxRect(ctx, mx - 2, my - 1, 3, 2, '#56a84a');
  }
  for (const [pxT, pyT] of [
    [11.5, 38.5],
    [27.5, 38.5],
    [11.5, 58.3],
    [27.5, 58.3],
    [17.7, 58.3],
    [22.3, 58.3],
  ] as const) {
    const lx = Math.round(pxT * T);
    const ly = Math.round(pyT * T);
    drawGroundShadow(ctx, lx + 2, ly + 2, 5, 2, 0.28);
    pxRect(ctx, lx - 3, ly - 10, 6, 12, '#1d1c29');
    pxRect(ctx, lx - 2, ly - 9, 4, 10, '#827c8c');
    pxRect(ctx, lx - 3, ly - 14, 6, 4, '#3b0764');
    pxRect(ctx, lx - 2, ly - 13, 4, 3, '#e879f9');
  }
}

function drawJoustingArenaGatesAndHedges(ctx: CanvasRenderingContext2D): void {
  // 1. Clean Ornamental Rear Low Boxwood Hedges flanking West Stairs behind Royal Pavilion
  for (const [xStart, xEnd] of [
    [11.5, 21.3],
    [26.5, 38.2],
  ] as const) {
    const hx = Math.round(xStart * T);
    const hw = Math.round((xEnd - xStart) * T);
    const hy = Math.round(66.2 * T);
    drawCastShadowRect(ctx, hx + 1, hy + 2, hw, 7, 2, 2, 0.22);
    pxRect(ctx, hx, hy, hw, 7, '#0f2b14');
    pxRect(ctx, hx + 1, hy + 1, hw - 2, 5, '#2b662b');
    pxRect(ctx, hx + 2, hy + 1, hw - 4, 2, '#519442');
    for (let fx = hx + 8; fx < hx + hw - 6; fx += 18) {
      pxRect(ctx, fx, hy + 2, 3, 2, fx % 36 === 8 ? '#e11d48' : GOLD_HI);
    }
  }

  // 2. Four Carved Stone-and-Oak Tournament Gate Pillars with Banners & Hanging Lanterns
  const gatePosts: ReadonlyArray<{ x: number; y: number; eastBlue: boolean }> = [
    { x: 39.5, y: 78.3, eastBlue: true },
    { x: 39.5, y: 81.8, eastBlue: true },
    { x: 22.3, y: 86.5, eastBlue: false },
    { x: 27.5, y: 86.5, eastBlue: true },
  ];
  for (const gp of gatePosts) {
    const gx = Math.round(gp.x * T);
    const gy = Math.round(gp.y * T);
    drawGroundShadow(ctx, gx + 2, gy + 2, 6, 3, 0.28);
    pxRect(ctx, gx - 5, gy - 15, 10, 17, STONE_OUT);
    pxRect(ctx, gx - 4, gy - 14, 8, 15, STONE_MID);
    pxRect(ctx, gx - 3, gy - 13, 4, 13, STONE_HI);
    pxRect(ctx, gx - 6, gy - 17, 12, 3, '#593012');
    // Miniature Hanging Tournament Banner & Glowing Golden Lantern
    pxRect(ctx, gx - 3, gy - 9, 6, 7, gp.eastBlue ? '#203c66' : '#9e1b24');
    pxRect(ctx, gx - 1, gy - 8, 2, 4, gp.eastBlue ? '#e2e8f0' : GOLD_HI);
    pxRect(ctx, gx - 2, gy - 21, 5, 4, STONE_OUT);
    pxRect(ctx, gx - 1, gy - 20, 3, 2, GOLD_HI);
  }
}

// ═══════════════════════════════════════════════════════════════
// 5. INTEGRATED ARCHED SLUICE GATES, CANAL SKIFFS, BASTIONS & GATEHOUSE
// ═══════════════════════════════════════════════════════════════

function drawCanalSluiceGates(ctx: CanvasRenderingContext2D): void {
  // Recessed warm-travertine arched sluice bridge joining the Tier 2->1 retaining wall
  for (const cxTile of [6, 92]) {
    const px = cxTile * T;
    const py = 63 * T;
    const W = 2 * T;

    // Retaining stone keystone bridge seamlessly integrated into cliff face
    pxRect(ctx, px - 4, py - 2, W + 8, 17, STONE_OUT);
    pxRect(ctx, px - 3, py, W + 6, 14, STONE_WEATHER);
    pxRect(ctx, px - 2, py + 1, W + 4, 4, STONE_LIT);
    pxRect(ctx, px + 10, py + 1, 12, 6, STONE_HI);
    // Deep shadowed vaulted tunnel opening & iron sluice grille
    pxRect(ctx, px + 3, py + 7, W - 6, 10, '#10263b');
    for (let bx = px + 6; bx < px + W - 4; bx += 5) {
      pxRect(ctx, bx, py + 7, 2, 9, '#2c2927');
    }

    // Controlled cerulean & whitewater translucent ribbons cascading through Y=64
    pxRect(ctx, px + 2, py + 16, W - 4, 16, '#184b7a');
    pxRect(ctx, px + 4, py + 16, W - 8, 16, '#1f6c9c');
    for (let sx = px + 5; sx < px + W - 5; sx += 5) {
      pxRect(ctx, sx, py + 17, 2, 14, '#4ca8d6');
      pxRect(ctx, sx + 1, py + 20, 1, 10, '#c4e9fa');
    }

    // Subtle foaming plunge collar spilling into Y=65
    drawPixelEllipse(ctx, px + W / 2, py + 33, 14, 6, '#1f6c9c');
    drawPixelEllipse(ctx, px + W / 2, py + 32, 10, 4, '#4ca8d6');
    drawPixelEllipse(ctx, px + W / 2, py + 32, 6, 2, '#c4e9fa');
  }
}

function drawCanalSkiffs(ctx: CanvasRenderingContext2D): void {
  // Two moored wooden supply skiffs tethered beside walkable Blacksmith & Tavern fishing piers
  const pierQuays: ReadonlyArray<{
    boatX: number;
    boatY: number;
    ropeDir: 1 | -1;
    bollardX: number;
    bollardY: number;
    stepX: number;
    stepY: number;
  }> = [
    { boatX: 6.95, boatY: 26.25, ropeDir: 1, bollardX: 8.15, bollardY: 25.3, stepX: 9.0, stepY: 25.35 },
    { boatX: 92.65, boatY: 31.65, ropeDir: -1, bollardX: 91.85, bollardY: 31.2, stepX: 90.7, stepY: 31.35 },
  ];
  for (const q of pierQuays) {
    const cx = Math.round(q.boatX * T);
    const cy = Math.round(q.boatY * T);
    drawGroundShadow(ctx, cx + 2, cy + 3, 7, 13, 0.3);
    pxRect(ctx, cx - 7, cy - 12, 14, 25, STONE_OUT);
    pxRect(ctx, cx - 6, cy - 11, 12, 23, '#8f5425');
    pxRect(ctx, cx - 4, cy - 9, 8, 19, '#5c3314');
    pxRect(ctx, cx - 3, cy - 6, 6, 6, '#a86732');
    pxRect(ctx, cx - 3, cy + 2, 6, 5, STONE_LIT);
    pxRect(ctx, cx - 1, cy - 14, 2, 3, '#a66734');

    // Stone pier entry threshold steps connecting cobble spur cleanly onto wood quay
    const sx = Math.round(q.stepX * T);
    const sy = Math.round(q.stepY * T);
    pxRect(ctx, sx, sy, 6, 18, STONE_OUT);
    pxRect(ctx, sx + 1, sy + 1, 4, 16, STONE_LIT);

    // Timber mooring bollard, fishing pole & taut rope to boat prow
    const bx = Math.round(q.bollardX * T);
    const by = Math.round(q.bollardY * T);
    pxRect(ctx, bx - 2, by - 4, 5, 6, STONE_OUT);
    pxRect(ctx, bx - 1, by - 3, 3, 4, GOLD_MID);
    drawPixelLine(ctx, cx + q.ropeDir * 4, cy - 9, bx, by, STONE_LIT, 1);
    drawPixelLine(ctx, bx + q.ropeDir * 2, by + 11, cx + q.ropeDir * 8, cy + 3, '#c89b6e', 1);
  }
}

function drawCanalPromenadesAndSecretGlades(ctx: CanvasRenderingContext2D): void {
  // 1. North Portal Rear Ceremonial Arrival Medallion (centered on X=50, Y=12.6 cobble plaza)
  const arrCx = 50 * T;
  const arrCy = Math.round(12.6 * T);
  drawPixelEllipse(ctx, arrCx, arrCy, 34, 13, STONE_OUT);
  drawPixelEllipse(ctx, arrCx, arrCy, 32, 11, STONE_LIT);
  drawPixelEllipse(ctx, arrCx, arrCy, 27, 9, '#1b355e');
  drawPixelEllipse(ctx, arrCx, arrCy, 19, 6, GOLD_MID);
  drawPixelEllipse(ctx, arrCx, arrCy, 11, 4, '#38bdf8');
  pxRect(ctx, arrCx - 3, arrCy - 1, 6, 2, STONE_HI);

  // 2. Dress West Canal Promenade (X=9..10) & East Canal Warden Walk (X=89..90)
  for (let pyTile = 37; pyTile <= 61; pyTile += 2) {
    if (pyTile >= 46 && pyTile <= 53) continue;
    const hvW = hash2(9, pyTile);
    const wx = Math.round((hvW % 2 === 0 ? 9.55 : 9.9) * T);
    const wy = Math.round(pyTile * T + 4);
    drawPixelEllipse(ctx, wx, wy, 5, 3, STONE_OUT);
    drawPixelEllipse(ctx, wx, wy, 4, 2, STONE_LIT);

    const hvE = hash2(89, pyTile);
    const ex = Math.round((hvE % 2 === 0 ? 89.8 : 90.2) * T);
    const ey = Math.round(pyTile * T + 6);
    drawPixelEllipse(ctx, ex, ey, 5, 3, STONE_OUT);
    drawPixelEllipse(ctx, ex, ey, 4, 2, STONE_LIT);
  }
  for (const [fxT, fyT, col] of [
    [9.4, 41.4, '#fde047'],
    [9.5, 56.2, '#f43f5e'],
    [89.4, 41.4, '#60a5fa'],
    [89.5, 56.2, '#fde047'],
  ] as const) {
    const fx = Math.round(fxT * T);
    const fy = Math.round(fyT * T);
    pxRect(ctx, fx - 3, fy - 2, 7, 5, '#1b4723');
    pxRect(ctx, fx - 1, fy - 1, 3, 2, col);
  }

  // Postern Bridgehead Stone Lantern Pillars flanking Y=47..48 canal openings
  for (const [lxT, lyT] of [
    [9.15, 46.75],
    [9.15, 49.15],
    [90.85, 46.75],
    [90.85, 49.15],
  ] as const) {
    const lx = Math.round(lxT * T);
    const ly = Math.round(lyT * T);
    drawGroundShadow(ctx, lx + 1, ly + 3, 4, 2, 0.28);
    pxRect(ctx, lx - 3, ly - 10, 6, 12, STONE_OUT);
    pxRect(ctx, lx - 2, ly - 9, 4, 10, STONE_MID);
    pxRect(ctx, lx - 3, ly - 14, 6, 4, '#1e293b');
    pxRect(ctx, lx - 2, ly - 13, 4, 3, GOLD_HI);
  }

  // 3. Outer Whispering Glade (X=1..3, Y=43..52) & Sunlit Oak Glade (X=96..98, Y=43..52)
  for (const [gxT, gyT] of [
    [2.5, 45.2],
    [97.5, 45.2],
  ] as const) {
    const gx = Math.round(gxT * T);
    const gy = Math.round(gyT * T);
    drawPixelEllipse(ctx, gx, gy, 18, 12, '#1f4d21');
    drawPixelEllipse(ctx, gx, gy, 15, 10, STONE_OUT);
    drawPixelEllipse(ctx, gx, gy, 14, 9, STONE_WEATHER);
    drawPixelEllipse(ctx, gx, gy, 10, 6, STONE_LIT);
    drawPixelEllipse(ctx, gx, gy, 6, 4, '#1b355e');
    pxRect(ctx, gx - 2, gy - 1, 4, 2, '#38bdf8');
  }
  for (const [rxT, ryT] of [
    [1.6, 50.2],
    [98.4, 50.2],
  ] as const) {
    const rx = Math.round(rxT * T);
    const ry = Math.round(ryT * T);
    drawGroundShadow(ctx, rx + 2, ry + 3, 6, 3, 0.28);
    pxRect(ctx, rx - 5, ry - 12, 10, 14, STONE_OUT);
    pxRect(ctx, rx - 4, ry - 11, 8, 12, STONE_MID);
    pxRect(ctx, rx - 2, ry - 8, 4, 5, '#38bdf8');
    pxRect(ctx, rx - 4, ry - 15, 8, 3, '#2d6825');
  }
}

function drawBastionRoofCap(ctx: CanvasRenderingContext2D, cx: number, topY: number, baseW: number, h: number): void {
  const half = Math.floor(baseW / 2);
  for (let row = 0; row < h; row++) {
    const hw = Math.max(1, Math.round((row / Math.max(1, h - 1)) * half));
    const y = topY + row;
    pxRect(ctx, cx - hw - 1, y, hw * 2 + 2, 1, STONE_OUT);
    pxRect(ctx, cx - hw, y, Math.max(1, Math.floor(hw * 0.7)), 1, '#4772ab');
    pxRect(ctx, cx - Math.floor(hw * 0.3), y, Math.ceil(hw * 0.75), 1, '#31578a');
    pxRect(ctx, cx + Math.floor(hw * 0.45), y, Math.max(1, Math.ceil(hw * 0.55)), 1, '#1a3254');
  }
  pxRect(ctx, cx - half - 1, topY + h, baseW + 2, 2, GOLD_MID);
  pxRect(ctx, cx - 1, topY - 7, 2, 7, STONE_OUT);
  pxRect(ctx, cx - 1, topY - 8, 3, 3, GOLD_HI);
}

function drawCulvertAndGatehouseStructures(ctx: CanvasRenderingContext2D): void {
  // 1. Tier 2 -> Tier 1 Integrated Arched Stone Sluice Gates + Moored Canal Skiffs
  drawCanalSluiceGates(ctx);
  drawCanalSkiffs(ctx);

  // 2. South Wall Vaulted Canal Culverts at X: 6..7 and X: 92..93 (Y: 91..93)
  for (const cxTile of [6, 92]) {
    const px = cxTile * T;
    const py = 91 * T;
    const W = 2 * T;
    const H = 3 * T;
    pxRect(ctx, px - 2, py, W + 4, 22, STONE_MID);
    pxRect(ctx, px, py + 2, W, 15, STONE_LIT);
    pxRect(ctx, px + 10, py + 11, 12, 6, STONE_HI);
    pxRect(ctx, px + 4, py + 17, W - 8, H - 17, '#10263b');
    pxRect(ctx, px + 6, py + 21, W - 12, H - 21, '#1a5c8a');
    for (let bx = px + 7; bx < px + W - 5; bx += 6) {
      pxRect(ctx, bx, py + 17, 2, 10, STONE_OUT);
    }
    pxRect(ctx, px + 2, py + 15, W - 4, 3, STONE_OUT);
  }

  // 3. Eight 3/4 Corner & Mid-Wall Warm Travertine Bastion Watchtowers
  for (const [cIdx, bx, by] of [
    [0, 4, 4],
    [1, 94, 4],
  ] as const) {
    const px = bx * T;
    const py = by * T;
    const W = 2 * T;
    const H = 3 * T + 8; // Spans Y=4..7 cleanly down to North Moat
    drawCastShadowRect(ctx, px, py + 4, W, H, 7, 6, 0.34);
    pxRect(ctx, px - 2, py - 5, W + 4, H + 5, STONE_OUT);
    pxRect(ctx, px, py - 3, W, H + 1, '#7a6f5f');
    for (let ry = 0; ry < H - 8; ry += 6) {
      const sy = py + ry;
      const off = ((ry / 6) % 2) * 5;
      for (let ax = 1 - off; ax < W - 1; ax += 10) {
        const bx0 = Math.max(1, ax);
        const bx1 = Math.min(W - 1, ax + 9);
        if (bx1 <= bx0) continue;
        const hv = hash2(ax + cIdx * 11, ry + bx);
        pxRect(ctx, px + bx0, sy, bx1 - bx0, 5, hv % 4 === 0 ? STONE_HI : hv % 2 === 0 ? STONE_LIT : STONE_MID);
      }
    }
    pxRect(ctx, px + Math.floor(W * 0.68), py, Math.floor(W * 0.28), H - 8, 'rgba(84, 72, 56, 0.24)');
    pxRect(ctx, px, py + 24, W, 3, GOLD_MID);
    pxRect(ctx, px + 1, py + H - 9, W - 2, 7, STONE_DARK);
    pxRect(ctx, px + T - 2, py + 31, 4, 12, STONE_OUT);
    pxRect(ctx, px + T - 1, py + 32, 2, 10, '#0f172a');
    for (let mx = px + 1; mx < px + W - 3; mx += 8) {
      pxRect(ctx, mx, py - 8, 5, 4, STONE_OUT);
      pxRect(ctx, mx + 1, py - 7, 3, 2, STONE_HI);
    }
    drawBastionRoofCap(ctx, px + T, py - 24, W + 4, 20);
  }

  const bastions: ReadonlyArray<[number, number]> = [
    [4, 34],
    [94, 34],
    [4, 63],
    [94, 63],
    [4, 91],
    [94, 91],
  ];
  for (const [bx, by] of bastions) {
    const px = bx * T;
    const py = by * T;
    drawCastShadowRect(ctx, px, py + 4, 2 * T, 2 * T, 7, 6, 0.34);
    pxRect(ctx, px - 2, py - 6, 2 * T + 4, 2 * T + 6, STONE_OUT);
    pxRect(ctx, px, py - 4, 2 * T, 2 * T + 2, STONE_MID);
    pxRect(ctx, px + 2, py - 2, Math.floor((2 * T - 4) * 0.6), 2 * T - 2, STONE_LIT);
    pxRect(ctx, px + 4, py + 16, 2 * T - 8, 1, STONE_SHADE);
    pxRect(ctx, px + T - 1, py + 8, 3, 9, STONE_OUT);
    drawBastionRoofCap(ctx, px + T, py - 22, 2 * T + 4, 18);
  }

  // 3b. Projecting Semi-Octagonal Luxury Moat Water Bastions (Carved Ashlar + Sapphire Hipped Roofs)
  for (const [idx, mx, my] of [
    [0, 24, 4],
    [1, 73, 4],
  ] as const) {
    const px = mx * T;
    const py = my * T;
    const W = 3 * T; // 48px
    const H = 4 * T + 8; // 72px (Y=4..8.5)
    drawCastShadowRect(ctx, px + 2, py + 6, W - 4, H, 7, 6, 0.34);
    pxRect(ctx, px, py - 4, W, H, STONE_OUT);
    pxRect(ctx, px + 2, py - 2, W - 4, H - 4, '#7a6f5f');
    for (let ry = 0; ry < H - 12; ry += 6) {
      const sy = py + ry;
      const off = ((ry / 6) % 2) * 5;
      for (let ax = 2 - off; ax < W - 2; ax += 10) {
        const bx0 = Math.max(2, ax);
        const bx1 = Math.min(W - 2, ax + 9);
        if (bx1 <= bx0) continue;
        const hv = hash2(ax + idx * 23, ry + mx);
        pxRect(ctx, px + bx0, sy, bx1 - bx0, 5, hv % 4 === 0 ? STONE_HI : hv % 2 === 0 ? STONE_LIT : STONE_MID);
      }
    }
    pxRect(ctx, px + Math.floor(W * 0.72), py, Math.floor(W * 0.22), H - 12, 'rgba(84, 72, 56, 0.24)');
    for (let qy = py + 4; qy < py + H - 14; qy += 10) {
      const qw = (qy / 10) % 2 === 0 ? 5 : 3;
      pxRect(ctx, px + 2, qy, qw, 6, STONE_HI);
      pxRect(ctx, px + W - 2 - qw, qy, qw, 6, STONE_WEATHER);
    }
    pxRect(ctx, px + 1, py + 32, W - 2, 3, GOLD_MID);
    pxRect(ctx, px + 2, py + H - 11, W - 4, 7, '#387e35'); // Waterline moss belt
    pxRect(ctx, px + Math.floor(W / 2) - 2, py + 38, 4, 14, STONE_OUT);
    pxRect(ctx, px + Math.floor(W / 2) - 1, py + 39, 2, 12, '#0f172a');
    // Flanking heraldic royal banner
    const bX = px + (idx === 0 ? 6 : W - 15);
    pxRect(ctx, bX, py + 8, 9, 20, STONE_OUT);
    pxRect(ctx, bX + 1, py + 9, 7, 17, '#9e1b24');
    pxRect(ctx, bX + 3, py + 11, 3, 10, GOLD_HI);
    // Machicolations & Battlements
    pxRect(ctx, px - 1, py - 5, W + 2, 7, STONE_OUT);
    pxRect(ctx, px, py - 4, W, 4, STONE_HI);
    pxRect(ctx, px + 1, py - 2, W - 2, 1, GOLD_MID);
    for (let mxx = px + 2; mxx < px + W - 4; mxx += 9) {
      pxRect(ctx, mxx, py, 4, 2, '#2d241e');
      pxRect(ctx, mxx + 1, py - 8, 5, 4, STONE_OUT);
      pxRect(ctx, mxx + 2, py - 7, 3, 2, STONE_HI);
    }
    // Full-Width Royal Sapphire Shingled Hipped Pavilion Roof
    const roofH = 19;
    const roofTopY = py - 23;
    const rCx = px + Math.floor(W / 2);
    for (let r = 0; r < roofH; r++) {
      const hw = 11 + Math.round((r / (roofH - 1)) * 13);
      const ry = roofTopY + r;
      pxRect(ctx, rCx - hw - 1, ry, hw * 2 + 2, 1, STONE_OUT);
      pxRect(ctx, rCx - hw, ry, Math.floor(hw * 1.15), 1, '#4772ab');
      pxRect(ctx, rCx + Math.floor(hw * 0.15), ry, Math.ceil(hw * 0.85), 1, '#1e375c');
      if (r > 3 && r % 5 === 0) {
        pxRect(ctx, rCx - hw + 2, ry, hw * 2 - 4, 1, '#132645');
      }
    }
    pxRect(ctx, px + 12, roofTopY - 2, W - 24, 4, STONE_OUT);
    pxRect(ctx, px + 13, roofTopY - 1, W - 26, 2, GOLD_MID);
    pxRect(ctx, px + 15, roofTopY - 1, W - 30, 1, GOLD_HI);
    for (const fx of [px + 13, px + W - 15]) {
      pxRect(ctx, fx, roofTopY - 6, 2, 5, GOLD_HI);
    }
  }

  // 3c. Mid-Wall Canal Spur Breakwaters jutting 1 tile into West & East Canals at Y=34 & Y=63
  for (const [cx, cy, dir] of [
    [6, 34, 1],
    [93, 34, -1],
    [6, 63, 1],
    [93, 63, -1],
  ] as const) {
    const px = cx * T;
    const py = cy * T + 4;
    pxRect(ctx, dir > 0 ? px : px + 4, py, 12, 22, STONE_OUT);
    pxRect(ctx, dir > 0 ? px : px + 5, py + 1, 10, 19, STONE_MID);
    pxRect(ctx, dir > 0 ? px : px + 6, py + 2, 7, 5, STONE_HI);
  }

  // 4 Miniature Tournament Corner Viewing Turrets on Unified Fence Corners (10,67), (39,67), (10,86), (39,86)
  for (const [tx, ty] of [
    [10, 67],
    [39, 67],
    [10, 86],
    [39, 86],
  ] as const) {
    const cx = tx * T + 8;
    const pyTop = ty * T;
    const eastBlue = tx === 39;
    pxRect(ctx, cx - 8, pyTop - 2, 16, 18, STONE_OUT);
    pxRect(ctx, cx - 7, pyTop, 14, 15, STONE_MID);
    pxRect(ctx, cx - 6, pyTop, 7, 15, STONE_LIT);
    for (let r = 0; r < 11; r++) {
      const hw = Math.max(1, Math.round((r / 10) * 8));
      pxRect(ctx, cx - hw - 1, pyTop - 12 + r, hw * 2 + 2, 1, STONE_OUT);
      pxRect(ctx, cx - hw, pyTop - 12 + r, hw * 2, 1, r % 3 === 0 ? GOLD_MID : eastBlue ? '#203c66' : '#9e1b24');
    }
    pxRect(ctx, cx - 1, pyTop - 16, 2, 4, GOLD_HI);
  }

  // 4. Grand North Digi-World Portal Gatehouse (Twin 3-Tile Luxury Towers matching South City Gate!)
  const gy = KINGDOM_RETURN_GATE.terraceYMin * T;
  const padCx = (KINGDOM_RETURN_GATE.xMin + KINGDOM_RETURN_GATE.xMax + 1) * T * 0.5;
  const padCy = Math.round(5.05 * T);

  // Ornate Octagonal-Rim Royal Digi-Portal Shrine Plinth + Gold Rune Collar + 4 Crystal Pylons
  drawPixelEllipse(ctx, padCx, padCy + 2, 40, 20, 'rgba(28, 22, 18, 0.28)');
  drawPixelEllipse(ctx, padCx, padCy, 40, 20, STONE_OUT);
  drawPixelEllipse(ctx, padCx, padCy, 38, 18, STONE_LIT);
  drawPixelEllipse(ctx, padCx, padCy - 1, 35, 16, STONE_HI);
  drawPixelEllipse(ctx, padCx, padCy, 32, 15, GOLD_MID);
  drawPixelEllipse(ctx, padCx, padCy, 29, 13, '#1e3a8a');
  drawPixelEllipse(ctx, padCx, padCy, 24, 11, '#1d4ed8');
  drawPixelEllipse(ctx, padCx, padCy, 18, 8, '#38bdf8');
  drawPixelEllipse(ctx, padCx, padCy, 10, 5, '#e0f2fe');
  // Subtle inlaid gold-and-white cardinal rune points inside vortex rim
  pxRect(ctx, padCx - 2, padCy - 15, 4, 3, GOLD_HI);
  pxRect(ctx, padCx - 2, padCy + 12, 4, 3, GOLD_HI);
  pxRect(ctx, padCx - 31, padCy - 1, 3, 3, GOLD_HI);
  pxRect(ctx, padCx + 28, padCy - 1, 3, 3, GOLD_HI);
  for (const [ox, oy] of [
    [-34, -14],
    [34, -14],
    [-34, 14],
    [34, 14],
  ] as const) {
    pxRect(ctx, padCx + ox - 3, padCy + oy - 7, 6, 9, STONE_OUT);
    pxRect(ctx, padCx + ox - 2, padCy + oy - 6, 4, 7, STONE_MID);
    pxRect(ctx, padCx + ox - 2, padCy + oy - 9, 4, 3, '#38bdf8');
    pxRect(ctx, padCx + ox - 1, padCy + oy - 9, 2, 2, '#e0f2fe');
  }

  // Twin Sculpted Lantern Bollards flanking Portal-to-Bridge Threshold (46.8, 7.05 & 53.2, 7.05)
  for (const bxT of [46.8, 53.2]) {
    const cx = Math.round(bxT * T);
    const cy = Math.round(7.05 * T);
    pxRect(ctx, cx - 3, cy - 8, 6, 10, STONE_OUT);
    pxRect(ctx, cx - 2, cy - 7, 4, 8, STONE_LIT);
    pxRect(ctx, cx - 3, cy - 11, 6, 4, '#1e293b');
    pxRect(ctx, cx - 2, cy - 10, 4, 2, '#7dd3fc');
  }

  for (const [nIdx, bxTile] of [
    [0, 44],
    [1, 53],
  ] as const) {
    const px = bxTile * T;
    const W = 3 * T; // 48px wide flanking towers
    const H = 6 * T; // 96px tall (Y: 2..7)
    drawCastShadowRect(ctx, px + 2, gy + 4, W - 4, H - 4, 7, 5, 0.34);
    pxRect(ctx, px, gy - 4, W, H + 4, STONE_OUT);
    pxRect(ctx, px + 2, gy - 2, W - 4, H, '#7a6f5f');
    for (let ry = 0; ry < H - 12; ry += 6) {
      const sy = gy + ry;
      const off = ((ry / 6) % 2) * 5;
      for (let ax = 2 - off; ax < W - 2; ax += 10) {
        const bx0 = Math.max(2, ax);
        const bx1 = Math.min(W - 2, ax + 9);
        if (bx1 <= bx0) continue;
        const hv = hash2(ax + nIdx * 17, ry + bxTile);
        pxRect(ctx, px + bx0, sy, bx1 - bx0, 5, hv % 4 === 0 ? STONE_HI : hv % 2 === 0 ? STONE_LIT : STONE_MID);
      }
    }
    pxRect(ctx, px + Math.floor(W * 0.72), gy, Math.floor(W * 0.22), H - 12, 'rgba(84, 72, 56, 0.24)');
    for (let qy = gy + 4; qy < gy + H - 14; qy += 10) {
      const qw = (qy / 10) % 2 === 0 ? 5 : 3;
      pxRect(ctx, px + 2, qy, qw, 6, STONE_HI);
      pxRect(ctx, px + W - 2 - qw, qy, qw, 6, STONE_WEATHER);
    }
    // Gilded stone mid-cornice & dark chamfered waterline plinth
    pxRect(ctx, px + 1, gy + 42, W - 2, 4, STONE_OUT);
    pxRect(ctx, px + 2, gy + 43, W - 4, 2, GOLD_MID);
    pxRect(ctx, px + 2, gy + H - 11, W - 4, 10, STONE_DARK);
    pxRect(ctx, px + 2, gy + H - 11, W - 4, 2, STONE_MID);

    // Pointed Gothic Stained-Glass Azure Lancet Window + Upper Arrow Slit
    const winX = px + Math.floor(W / 2) - 7;
    const winY = gy + 51;
    pxRect(ctx, winX - 1, winY + 2, 16, 22, STONE_OUT);
    pxRect(ctx, winX + 2, winY - 1, 10, 4, STONE_OUT);
    pxRect(ctx, winX, winY + 3, 14, 20, STONE_HI);
    pxRect(ctx, winX + 3, winY, 8, 4, STONE_HI);
    pxRect(ctx, winX + 2, winY + 4, 10, 17, '#1e3a8a');
    pxRect(ctx, winX + 3, winY + 4, 8, 16, '#0ea5e9');
    pxRect(ctx, winX + 5, winY + 5, 4, 14, '#bae6fd');
    pxRect(ctx, winX + 6, winY + 4, 2, 16, '#0f172a');
    pxRect(ctx, winX + 2, winY + 12, 10, 1, GOLD_MID);
    pxRect(ctx, winX - 1, winY + 23, 16, 2, GOLD_MID);

    pxRect(ctx, px + Math.floor(W / 2) - 2, gy + 16, 4, 16, '#594e40');
    pxRect(ctx, px + Math.floor(W / 2) - 1, gy + 18, 2, 12, '#0f172a');

    // Long Crimson-Gold Royal Banner flanking Gate Arch cleanly on inner face
    const banX = nIdx === 0 ? px + W - 14 : px + 4;
    pxRect(ctx, banX - 1, gy + 9, 12, 2, GOLD_HI);
    pxRect(ctx, banX, gy + 11, 10, 28, STONE_OUT);
    pxRect(ctx, banX + 1, gy + 12, 8, 25, '#9e1b24');
    pxRect(ctx, banX + 3, gy + 14, 4, 15, GOLD_MID);

    // Corbeled Machicolations & Battlements crowning full tower width below roof eave
    pxRect(ctx, px - 1, gy - 5, W + 2, 7, STONE_OUT);
    pxRect(ctx, px, gy - 4, W, 4, STONE_HI);
    pxRect(ctx, px + 1, gy - 2, W - 2, 1, GOLD_MID);
    for (let mx = px + 2; mx < px + W - 4; mx += 9) {
      pxRect(ctx, mx, gy, 4, 2, '#2d241e');
      pxRect(ctx, mx + 1, gy - 8, 5, 4, STONE_OUT);
      pxRect(ctx, mx + 2, gy - 7, 3, 2, STONE_HI);
    }

    // Full-Width Royal Sapphire Shingled Hipped Pavilion Roof (matches South Gatehouse luxury!)
    const roofH = 19;
    const roofTopY = gy - 23;
    const rCx = px + Math.floor(W / 2);
    for (let r = 0; r < roofH; r++) {
      const hw = 11 + Math.round((r / (roofH - 1)) * 13);
      const ry = roofTopY + r;
      pxRect(ctx, rCx - hw - 1, ry, hw * 2 + 2, 1, STONE_OUT);
      pxRect(ctx, rCx - hw, ry, Math.floor(hw * 1.15), 1, '#4772ab');
      pxRect(ctx, rCx + Math.floor(hw * 0.15), ry, Math.ceil(hw * 0.85), 1, '#1e375c');
      if (r > 3 && r % 5 === 0) {
        pxRect(ctx, rCx - hw + 2, ry, hw * 2 - 4, 1, '#132645');
      }
    }
    pxRect(ctx, px + 12, roofTopY - 2, W - 24, 4, STONE_OUT);
    pxRect(ctx, px + 13, roofTopY - 1, W - 26, 2, GOLD_MID);
    pxRect(ctx, px + 15, roofTopY - 1, W - 30, 1, GOLD_HI);
    for (const fx of [px + 13, px + W - 15]) {
      pxRect(ctx, fx, roofTopY - 6, 2, 5, GOLD_HI);
    }
  }
  // Twin North Gatehouse Entrance Braziers flanking drawbridge head (46.3, 11.4 & 53.7, 11.4)
  for (const bxT of [46.3, 53.7]) {
    const cx = Math.round(bxT * T);
    const cy = Math.round(11.4 * T);
    drawGroundShadow(ctx, cx + 1, cy + 2, 5, 2, 0.28);
    pxRect(ctx, cx - 4, cy - 7, 8, 9, STONE_OUT);
    pxRect(ctx, cx - 3, cy - 6, 6, 7, STONE_MID);
    pxRect(ctx, cx - 4, cy - 9, 8, 2, GOLD_MID);
    pxRect(ctx, cx - 2, cy - 12, 4, 3, '#38bdf8');
  }

  // 5. Fortified Carved-Limestone South City Gatehouse Twin Towers, Sapphire Roofs & Braziers (Harbour Town Exit)
  for (const [idx, bx, bw] of [
    [0, KINGDOM_HARBOUR_GATE.gatehouseXMin, 5],
    [1, 53, 5],
  ] as const) {
    const px = bx * T;
    const py = KINGDOM_HARBOUR_GATE.gatehouseYMin * T;
    const W = bw * T; // 80
    const H = 6 * T; // 96
    drawCastShadowRect(ctx, px + 3, py + 8, W - 6, H - 8, 8, 6, 0.35);

    // Carved limestone ashlar tower shaft + alternating corner quoins
    pxRect(ctx, px + 2, py - 4, W - 4, H + 4, STONE_OUT);
    pxRect(ctx, px + 4, py - 2, W - 8, H, '#7a6f5f');
    const rowH = 6;
    for (let ry = 0; ry < H - 12; ry += rowH) {
      const sy = py + ry;
      const off = (Math.floor(ry / rowH) % 2) * 6;
      for (let ax = 4 - off; ax < W - 4; ax += 12) {
        const bx0 = Math.max(4, ax);
        const bx1 = Math.min(W - 4, ax + 11);
        const abw = bx1 - bx0;
        if (abw <= 0) continue;
        const hv = hash2(ax + idx * 19, ry + bx);
        pxRect(ctx, px + bx0, sy, abw, rowH - 1, hv % 4 === 0 ? STONE_HI : hv % 2 === 0 ? STONE_LIT : STONE_MID);
      }
    }
    pxRect(ctx, px + Math.floor(W * 0.72), py, Math.floor(W * 0.22), H - 12, 'rgba(84, 72, 56, 0.24)');
    for (let qy = py + 4; qy < py + H - 14; qy += 10) {
      const qw = (qy / 10) % 2 === 0 ? 7 : 4;
      pxRect(ctx, px + 3, qy, qw, 6, STONE_HI);
      pxRect(ctx, px + W - 3 - qw, qy, qw, 6, STONE_WEATHER);
    }
    // Gilded stone mid-cornice & dark chamfered tower plinth
    pxRect(ctx, px + 2, py + 40, W - 4, 4, STONE_OUT);
    pxRect(ctx, px + 3, py + 41, W - 6, 2, GOLD_MID);
    pxRect(ctx, px + 3, py + H - 12, W - 6, 11, STONE_DARK);
    pxRect(ctx, px + 3, py + H - 12, W - 6, 2, STONE_MID);

    // Tall warm-lit arched Gothic tower window + upper arrow slit
    const winX = px + Math.floor(W / 2) - 8;
    const winY = py + 50;
    pxRect(ctx, winX - 1, winY, 18, 26, STONE_OUT);
    pxRect(ctx, winX, winY + 1, 16, 24, STONE_HI);
    pxRect(ctx, winX + 3, winY + 3, 10, 19, '#1e293b');
    pxRect(ctx, winX + 4, winY + 4, 8, 17, '#fde047');
    pxRect(ctx, winX + 7, winY + 4, 2, 17, '#451a03');
    pxRect(ctx, winX - 1, winY + 24, 18, 3, GOLD_MID);

    pxRect(ctx, px + Math.floor(W / 2) - 3, py + 14, 6, 18, '#594e40');
    pxRect(ctx, px + Math.floor(W / 2) - 1, py + 16, 2, 14, '#0f172a');

    // Long Crimson-Gold Royal Banner flanking road side of each tower
    const banX = idx === 0 ? px + W - 20 : px + 8;
    pxRect(ctx, banX - 1, py + 12, 14, 2, GOLD_HI);
    pxRect(ctx, banX, py + 14, 12, 34, STONE_OUT);
    pxRect(ctx, banX + 1, py + 15, 10, 30, '#9e1b24');
    pxRect(ctx, banX + 4, py + 17, 4, 18, GOLD_MID);
    pxRect(ctx, banX + 5, py + 20, 2, 10, GOLD_HI);

    // Corbeled machicolations & battlements crowning full tower width
    pxRect(ctx, px, py - 6, W, 8, STONE_OUT);
    pxRect(ctx, px + 1, py - 5, W - 2, 5, STONE_HI);
    pxRect(ctx, px + 2, py - 3, W - 4, 1, GOLD_MID);
    for (let mx = px + 3; mx < px + W - 6; mx += 10) {
      pxRect(ctx, mx, py + 1, 5, 3, '#2d241e');
      pxRect(ctx, mx + 2, py - 10, 6, 5, STONE_OUT);
      pxRect(ctx, mx + 3, py - 9, 4, 3, STONE_HI);
    }

    // Full-Width Royal Sapphire Shingled Hipped Pavilion Roof (covering entire 80px top cleanly)
    const roofH = 22;
    const roofTopY = py - 27;
    for (let r = 0; r < roofH; r++) {
      const hw = 21 + Math.round((r / (roofH - 1)) * 20);
      const rCx = px + Math.floor(W / 2);
      const ry = roofTopY + r;
      pxRect(ctx, rCx - hw - 1, ry, hw * 2 + 2, 1, STONE_OUT);
      pxRect(ctx, rCx - hw, ry, Math.floor(hw * 1.15), 1, '#4772ab');
      pxRect(ctx, rCx + Math.floor(hw * 0.15), ry, Math.ceil(hw * 0.85), 1, '#1e375c');
      if (r > 3 && r % 5 === 0) {
        pxRect(ctx, rCx - hw + 2, ry, hw * 2 - 4, 1, '#132645');
      }
    }
    pxRect(ctx, px + 17, roofTopY - 2, W - 34, 4, STONE_OUT);
    pxRect(ctx, px + 18, roofTopY - 1, W - 36, 2, GOLD_MID);
    pxRect(ctx, px + 20, roofTopY - 1, W - 40, 1, GOLD_HI);
    for (const fx of [px + 18, px + W - 20]) {
      pxRect(ctx, fx, roofTopY - 6, 2, 5, GOLD_HI);
    }
  }

  // Vaulted gate passage threshold (gilded travertine sill + twin entrance fire braziers, NO protruding poles!)
  pxRect(ctx, 47 * T, 90 * T, 6 * T, 5 * T, 'rgba(28, 22, 18, 0.28)');
  pxRect(ctx, 47 * T, 95 * T - 4, 6 * T, 6, STONE_OUT);
  pxRect(ctx, 47 * T + 1, 95 * T - 3, 6 * T - 2, 4, STONE_HI);
  pxRect(ctx, 47 * T + 2, 95 * T - 2, 6 * T - 4, 2, GOLD_MID);

  for (const [bxT, byT] of [
    [46.2, 95.6],
    [53.8, 95.6],
  ] as const) {
    const cx = Math.round(bxT * T);
    const cy = Math.round(byT * T);
    drawGroundShadow(ctx, cx + 1, cy + 3, 6, 3, 0.3);
    pxRect(ctx, cx - 5, cy - 8, 10, 11, STONE_OUT);
    pxRect(ctx, cx - 4, cy - 7, 8, 9, STONE_MID);
    pxRect(ctx, cx - 3, cy - 7, 4, 6, STONE_HI);
    pxRect(ctx, cx - 5, cy - 10, 10, 3, GOLD_MID);
    pxRect(ctx, cx - 3, cy - 13, 6, 3, '#f97316');
  }
  for (const [lx, ly] of [
    [46.8, 90.3],
    [53.2, 90.3],
    [46.8, 94.8],
    [53.2, 94.8],
  ] as const) {
    const cx = Math.round(lx * T);
    const cy = Math.round(ly * T);
    pxRect(ctx, cx - 2, cy - 6, 4, 8, STONE_OUT);
    pxRect(ctx, cx - 1, cy - 5, 2, 4, '#fbbf24');
  }
}

function drawPlazaOctagonalMosaic(ctx: CanvasRenderingContext2D): void {
  const s = KINGDOM_STRUCTURES.excalibur_shrine;
  const cx = (s.x + s.w / 2) * T;
  const cy = (s.y + s.h / 2) * T + 6;
  drawPixelEllipse(ctx, cx, cy, 112, 74, STONE_SHADE);
  drawPixelEllipse(ctx, cx, cy, 108, 71, STONE_LIT);
  drawPixelEllipse(ctx, cx, cy, 102, 67, GOLD_MID);
  drawPixelEllipse(ctx, cx, cy, 96, 62, '#1b355e');
  drawPixelEllipse(ctx, cx, cy, 85, 55, STONE_MID);
  drawPixelEllipse(ctx, cx, cy, 68, 44, STONE_WEATHER);
  drawPixelEllipse(ctx, cx, cy, 64, 41, STONE_HI);
  // Diagonal gold spoke inlays & Cardinal golden heraldic spears
  for (const [dx, dy] of [
    [68, 44],
    [-68, 44],
    [68, -44],
    [-68, -44],
  ] as const) {
    drawPixelLine(ctx, cx, cy, cx + dx, cy + dy, GOLD_MID, 2);
  }
  pxRect(ctx, cx - 4, cy - 68, 8, 9, GOLD_MID);
  pxRect(ctx, cx - 2, cy - 69, 4, 4, GOLD_HI);
  pxRect(ctx, cx - 4, cy + 59, 8, 9, GOLD_MID);
  pxRect(ctx, cx - 104, cy - 4, 10, 8, GOLD_MID);
  pxRect(ctx, cx + 94, cy - 4, 10, 8, GOLD_MID);

  // Ornate travertine-and-gold arch thresholds smoothly linking outer ring to N/S Carpets & E/W Roads
  for (const tyOff of [-72, 65]) {
    pxRect(ctx, cx - 34, cy + tyOff, 68, 8, STONE_OUT);
    pxRect(ctx, cx - 33, cy + tyOff + 1, 66, 6, STONE_LIT);
    pxRect(ctx, cx - 32, cy + tyOff + 1, 64, 2, STONE_HI);
    pxRect(ctx, cx - 32, cy + tyOff + 4, 64, 2, GOLD_MID);
    pxRect(ctx, cx - 8, cy + tyOff + 2, 16, 4, '#1b355e');
    pxRect(ctx, cx - 4, cy + tyOff + 3, 8, 2, GOLD_HI);
  }
  for (const rxOff of [-114, 106]) {
    pxRect(ctx, cx + rxOff, cy - 22, 8, 44, STONE_OUT);
    pxRect(ctx, cx + rxOff + 1, cy - 21, 6, 42, STONE_LIT);
    pxRect(ctx, cx + rxOff + 3, cy - 18, 2, 36, GOLD_MID);
  }
}

export function drawKingdomTerrain(ctx: CanvasRenderingContext2D, _map: TownMap): void {
  const { grid, w, h } = buildKingdomSemanticGrid();
  for (let ty = 57; ty <= 58; ty++) {
    for (let tx = 69; tx <= 70; tx++) {
      grid[ty * w + tx] = KingdomZone.COBBLE;
    }
  }

  for (let ty = 0; ty < h; ty++) {
    for (let tx = 0; tx < w; tx++) {
      const z = zoneAt(grid, w, h, tx, ty);
      const px = tx * T;
      const py = ty * T;

      switch (z) {
        case KingdomZone.FOREST: {
          const hv = hash2(tx, ty);
          pxRect(ctx, px, py, T, T, hv % 3 === 0 ? '#18321b' : '#204023');
          if ((hv & 7) === 1) pxRect(ctx, px + 3, py + 4, 5, 3, '#2d5731');
          if ((hv & 15) === 9) pxRect(ctx, px + 8, py + 9, 3, 2, '#132715');
          break;
        }
        case KingdomZone.GRASS_T1:
          drawTurfTile(ctx, px, py, tx, ty, 1, grid, w, h);
          break;
        case KingdomZone.GRASS_T2:
          drawTurfTile(ctx, px, py, tx, ty, 2, grid, w, h);
          break;
        case KingdomZone.GRASS_T3:
          drawTurfTile(ctx, px, py, tx, ty, 3, grid, w, h);
          break;
        case KingdomZone.COBBLE:
          if ((tx >= 21 && tx <= 27 && ty === 66) || (ty === 65 && (tx === 21 || tx === 26 || tx === 27))) {
            drawTurfTile(ctx, px, py, tx, ty, 1, grid, w, h);
          } else if (ty === 65 && tx >= 59 && tx <= 90) {
            drawChapelCloisterWalkwayTile(ctx, px, py, tx);
          } else {
            drawCobbleTile(ctx, px, py, tx, ty, grid, w, h);
          }
          break;
        case KingdomZone.PLAZA:
          if (tx >= 16 && tx <= 24 && ty >= 55 && ty <= 57) {
            drawTurfTile(ctx, px, py, tx, ty, 3, grid, w, h);
          } else {
            drawPlazaTile(ctx, px, py, tx, ty);
          }
          break;
        case KingdomZone.CARPET:
          drawCarpetTile(ctx, px, py, tx, ty);
          break;
        case KingdomZone.SAND:
          drawSandTile(ctx, px, py, tx, ty, grid, w, h);
          break;
        case KingdomZone.STAIRS_STONE:
          drawStairTile(ctx, px, py, tx, ty, grid, w, h);
          break;
        case KingdomZone.BRIDGE:
          drawBridgeTile(ctx, px, py, tx, ty);
          break;
        case KingdomZone.WATER_MOAT:
          drawWaterTile(ctx, px, py, tx, ty, false, grid, w, h);
          break;
        case KingdomZone.WATER_BROOK:
          drawWaterTile(ctx, px, py, tx, ty, true, grid, w, h);
          break;
        case KingdomZone.CLIFF_T3:
        case KingdomZone.CLIFF_T2:
        case KingdomZone.CLIFF_HILL:
          drawCliffTile(ctx, px, py, tx, ty, z);
          break;
        case KingdomZone.WALL_CURTAIN:
        case KingdomZone.GATEHOUSE_TOWER:
          drawCurtainWallTile(ctx, px, py, tx, ty);
          break;
        case KingdomZone.BUILDING_SOLID:
        case KingdomZone.STALL_SOLID:
          if (tx >= 38 && tx <= 61 && (ty === 15 || ((tx <= 41 || tx >= 58) && ty <= 18))) {
            drawTurfTile(ctx, px, py, tx, ty, 3, grid, w, h);
          } else if (tx >= 15 && tx <= 24 && ty >= 39 && ty <= 54) {
            drawTurfTile(ctx, px, py, tx, ty, 3, grid, w, h);
          } else if (tx >= 73 && tx <= 86 && ty === 16) {
            drawTurfTile(ctx, px, py, tx, ty, 2, grid, w, h);
          } else if (tx >= 73 && tx <= 87 && (ty === 39 || (tx >= 84 && ty <= 40))) {
            drawTurfTile(ctx, px, py, tx, ty, 2, grid, w, h);
          } else if (tx >= 11 && tx <= 38 && ty === 67) {
            drawTurfTile(ctx, px, py, tx, ty, 1, grid, w, h);
          } else if (tx >= 64 && tx <= 85 && (ty <= 67 || (tx >= 81 && ty <= 73))) {
            drawTurfTile(ctx, px, py, tx, ty, 1, grid, w, h);
          } else {
            drawPlazaTile(ctx, px, py, tx, ty);
          }
          break;
        default:
          drawTurfTile(ctx, px, py, tx, ty, 2, grid, w, h);
          break;
      }
    }
  }

  // Pass 2: Warm Directional SE Cast & Ambient Shadows
  pxRect(ctx, 6 * T, 7 * T, 6, 84 * T, 'rgba(12, 24, 38, 0.34)');
  pxRect(ctx, 96 * T, 7 * T, 6, 84 * T, 'rgba(28, 22, 18, 0.30)');
  pxRect(ctx, 6 * T, 7 * T, 40 * T, 6, 'rgba(12, 24, 38, 0.34)');
  pxRect(ctx, 54 * T, 7 * T, 40 * T, 6, 'rgba(12, 24, 38, 0.34)');
  pxRect(ctx, 8 * T, 94 * T, 34 * T, 7, 'rgba(28, 22, 18, 0.32)');
  pxRect(ctx, 58 * T, 94 * T, 34 * T, 7, 'rgba(28, 22, 18, 0.32)');

  pxRect(ctx, 68 * T, 15 * T, 6, 18 * T, 'rgba(28, 22, 18, 0.24)');
  pxRect(ctx, 28 * T, 39 * T, 6, 14 * T, 'rgba(28, 22, 18, 0.24)');
  pxRect(ctx, 32 * T, 39 * T, 15 * T, 3, 'rgba(28, 22, 18, 0.38)');
  pxRect(ctx, 32 * T, 39 * T + 3, 15 * T, 5, 'rgba(28, 22, 18, 0.22)');
  pxRect(ctx, 53 * T, 39 * T, 15 * T, 3, 'rgba(28, 22, 18, 0.38)');
  pxRect(ctx, 53 * T, 39 * T + 3, 15 * T, 5, 'rgba(28, 22, 18, 0.22)');
  pxRect(ctx, 11 * T, 59 * T, 7 * T, 3, 'rgba(28, 22, 18, 0.36)');
  pxRect(ctx, 11 * T, 59 * T + 3, 7 * T, 4, 'rgba(28, 22, 18, 0.20)');
  pxRect(ctx, 22 * T, 59 * T, 6 * T, 3, 'rgba(28, 22, 18, 0.36)');
  pxRect(ctx, 22 * T, 59 * T + 3, 6 * T, 4, 'rgba(28, 22, 18, 0.20)');
  for (const [sx, sw] of [
    [8, 14],
    [26, 21],
    [53, 21],
    [78, 14],
  ] as const) {
    pxRect(ctx, sx * T, 65 * T, sw * T, 3, 'rgba(28, 22, 18, 0.38)');
    pxRect(ctx, sx * T, 65 * T + 3, sw * T, 5, 'rgba(28, 22, 18, 0.22)');
  }

  // Pass 3: Barracks Sparring Rings, Excalibur Mosaic, Well, Mage Hill, Canal Promenades & Jousting Gates
  drawBarracksSparringRings(ctx);
  drawPlazaOctagonalMosaic(ctx);
  drawBlacksmithYardSteppingStones(ctx);
  drawMageHillSanctumGrounds(ctx);
  drawCanalPromenadesAndSecretGlades(ctx);
  drawJoustingArenaGatesAndHedges(ctx);
  drawStairBalustradesAndLanterns(ctx);

  // Pass 4: Integrated Sluice Gates, Moored Skiffs, South Culverts, Bastions & Gatehouses
  drawCulvertAndGatehouseStructures(ctx);
}
