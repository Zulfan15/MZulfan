import { TILE_SIZE } from '../sprites';
import {
  KINGDOM_BUILDING_DOORS,
  KINGDOM_RETURN_GATE,
  KINGDOM_STRUCTURES,
} from '../kingdomMap';
import {
  drawCastShadowRect,
  drawGroundShadow,
  drawPixelEllipse,
  drawPixelLine,
  drawPixelRadialGlow,
  hash2,
  pxRect,
} from '../skyCastle/skyCastleArtHelpers';

const T = TILE_SIZE;

// ── Warm Sunlit Travertine, Royal Sapphire & Antique Gold Palette ──
const STONE_OUT = '#2d241e';
const STONE_HI = '#f5eedc';
const STONE_LIT = '#e8dcc4';
const STONE_MID = '#d1c2a5';
const STONE_WEATHER = '#b8a689';
const STONE_SHADE = '#8f7f67';
const STONE_DARK = '#665a48';
const GOLD_HI = '#fde047';
const GOLD_MID = '#e5b84b';

// ═══════════════════════════════════════════════════════════════
// 1. SHARED 1PX ARCHITECTURAL PIXEL-ART PRIMITIVES
// ═══════════════════════════════════════════════════════════════

export function drawWallBaseAmbientShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  bottomY: number,
  w: number,
  doorCenterX: number,
  doorW: number
): void {
  const halfD = Math.floor(doorW / 2) + 2;
  const leftW = Math.max(0, Math.round(doorCenterX - halfD - x));
  const rightStart = Math.round(doorCenterX + halfD);
  const rightW = Math.max(0, Math.round(x + w - rightStart));
  if (leftW > 0) pxRect(ctx, x, bottomY - 1, leftW, 3, 'rgba(28, 22, 18, 0.38)');
  if (rightW > 0) pxRect(ctx, rightStart, bottomY - 1, rightW, 3, 'rgba(28, 22, 18, 0.38)');
}

/** Staggered fish-scale shingled 3/4 pitched hip roof with gilded ridge cresting & heavy eave shadow. */
export function drawScaledSlateRoof(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pal: { out: string; lit: string; mid: string; shade: string; ridge: string } = {
    out: STONE_OUT,
    lit: '#4772ab',
    mid: '#31578a',
    shade: '#1e375c',
    ridge: STONE_HI,
  }
): void {
  pxRect(ctx, x - 2, y, w + 4, h + 2, pal.out);
  pxRect(ctx, x, y + 2, w, h - 2, pal.mid);
  pxRect(ctx, x + 2, y + 3, Math.floor(w * 0.56), h - 5, pal.lit);
  pxRect(ctx, x + Math.floor(w * 0.72), y + 3, Math.floor(w * 0.28) - 2, h - 5, pal.shade);

  for (let row = 0; row * 5 < h - 5; row++) {
    const sy = y + 4 + row * 5;
    pxRect(ctx, x + 1, sy + 3, w - 2, 1, '#132645');
    const stagger = (row % 2) * 4;
    for (let sx = x + 3 + stagger; sx < x + w - 5; sx += 8) {
      pxRect(ctx, sx, sy, 3, 1, sx < x + w * 0.56 ? '#5e8cc4' : '#396296');
      pxRect(ctx, sx + 1, sy + 2, 2, 2, '#182e4d');
    }
  }

  // Stone ridge coping & burnished antique gold cresting
  pxRect(ctx, x + 8, y, w - 16, 4, pal.out);
  pxRect(ctx, x + 9, y + 1, w - 18, 2, pal.ridge);
  for (let gx = x + 12; gx < x + w - 14; gx += 12) {
    pxRect(ctx, gx, y - 2, 3, 2, GOLD_MID);
    pxRect(ctx, gx + 1, y - 3, 1, 1, GOLD_HI);
  }

  // Bottom gilded trim & strong 4px under-eave cast shadow
  pxRect(ctx, x - 1, y + h, w + 2, 2, GOLD_MID);
  pxRect(ctx, x - 1, y + h + 2, w + 2, 4, 'rgba(28, 22, 18, 0.42)');
}

/** 1px integer-stepped conical tower roof with staggered sapphire shingle notches and pennant. */
export function drawScaledConeRoof(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  baseW: number,
  height: number,
  bannerCol = '#9e1b24',
  bannerScale = 1
): void {
  const half = Math.floor(baseW / 2);
  for (let row = 0; row < height; row++) {
    const hw = Math.max(1, Math.round((row / Math.max(1, height - 1)) * half));
    const y = topY + row;
    pxRect(ctx, cx - hw - 1, y, hw * 2 + 2, 1, STONE_OUT);
    pxRect(ctx, cx - hw, y, Math.max(1, Math.floor(hw * 0.78)), 1, '#4772ab');
    pxRect(ctx, cx - Math.floor(hw * 0.22), y, Math.ceil(hw * 0.75), 1, '#31578a');
    pxRect(ctx, cx + Math.floor(hw * 0.45), y, Math.max(1, Math.ceil(hw * 0.55)), 1, '#1a3254');
    if (row > 4 && row % 5 === 0 && hw > 3) {
      pxRect(ctx, cx - hw + 1, y, hw * 2 - 2, 1, '#132645');
      const offset = ((row / 5) % 2) * 3;
      for (let sx = cx - hw + 2 + offset; sx < cx + hw - 2; sx += 6) {
        pxRect(ctx, sx, y - 2, 2, 1, sx < cx ? '#6b9ad4' : '#3d69a1');
      }
    }
  }
  pxRect(ctx, cx - half - 1, topY + height, baseW + 2, 3, STONE_OUT);
  pxRect(ctx, cx - half, topY + height, baseW, 2, GOLD_MID);

  const mastH = Math.round(11 * bannerScale);
  const bw = Math.round(11 * bannerScale);
  const bh = Math.round(5 * bannerScale);
  pxRect(ctx, cx - 1, topY - mastH, 2, mastH, STONE_OUT);
  pxRect(ctx, cx - 1, topY - mastH - 2, 3, 3, GOLD_HI);
  pxRect(ctx, cx + 1, topY - mastH, bw, bh, STONE_OUT);
  pxRect(ctx, cx + 1, topY - mastH + 1, bw - 1, bh - 2, bannerCol);
  pxRect(ctx, cx + 3, topY - mastH + 2, Math.max(3, bw - 6), Math.max(1, bh - 4), GOLD_HI);
}

/** Pointed Gothic arch stained-glass lancet window with warm travertine frame & tracery. */
export function drawGothicArchWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  glassCol = '#38bdf8',
  accentCol = '#fde047'
): void {
  pxRect(ctx, x - 1, y + 3, w + 2, h - 2, STONE_OUT);
  pxRect(ctx, x + 1, y + 1, w - 2, 3, STONE_OUT);
  pxRect(ctx, x + Math.floor(w / 2) - 1, y - 1, 3, 3, STONE_LIT);
  pxRect(ctx, x, y + 3, w, h - 3, STONE_WEATHER);
  pxRect(ctx, x + 2, y + 4, w - 4, h - 6, '#1e293b');
  pxRect(ctx, x + 3, y + 4, w - 6, h - 7, glassCol);
  pxRect(ctx, x + Math.floor(w / 2) - 1, y + 2, 2, 2, accentCol);
  pxRect(ctx, x + Math.floor(w / 2), y + 4, 1, h - 7, STONE_OUT);
  pxRect(ctx, x + 2, y + Math.floor(h * 0.56), w - 4, 1, STONE_OUT);
  pxRect(ctx, x - 1, y + h, w + 2, 2, STONE_HI);
}

/** Multi-ring carved warm travertine Gothic Rose Window with radial stained glass. */
function drawStainedRoseWindow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  palette: { rim: string; main: string; hi: string; jewel: string } = {
    rim: GOLD_MID,
    main: '#1d4ed8',
    hi: '#38bdf8',
    jewel: GOLD_HI,
  }
): void {
  drawPixelEllipse(ctx, cx, cy, r + 2, r + 2, STONE_OUT);
  drawPixelEllipse(ctx, cx, cy, r, r, STONE_WEATHER);
  drawPixelEllipse(ctx, cx, cy, r - 2, r - 2, palette.rim);
  drawPixelEllipse(ctx, cx, cy, r - 4, r - 4, STONE_OUT);
  drawPixelEllipse(ctx, cx, cy, r - 5, r - 5, palette.main);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const px = cx + Math.round(Math.cos(a) * (r - 8));
    const py = cy + Math.round(Math.sin(a) * (r - 8));
    const petalCol = i % 2 === 0 ? palette.hi : '#e11d48';
    drawPixelEllipse(ctx, px, py, Math.max(2, Math.floor(r * 0.16)), Math.max(2, Math.floor(r * 0.16)), petalCol);
  }
  for (const [dx, dy] of [
    [1, 0],
    [0, 1],
    [0.7, 0.7],
    [-0.7, 0.7],
  ] as const) {
    drawPixelLine(
      ctx,
      cx - Math.round(dx * (r - 4)),
      cy - Math.round(dy * (r - 4)),
      cx + Math.round(dx * (r - 4)),
      cy + Math.round(dy * (r - 4)),
      palette.rim,
      1
    );
  }
  drawPixelEllipse(ctx, cx, cy, Math.max(3, Math.floor(r * 0.24)), Math.max(3, Math.floor(r * 0.24)), STONE_OUT);
  drawPixelEllipse(ctx, cx, cy, Math.max(2, Math.floor(r * 0.18)), Math.max(2, Math.floor(r * 0.18)), palette.jewel);
}

/** 3-Layer Recessed Pointed-Arch Travertine Portal with optional Iron Portcullis & Crest Shield. */
export function drawRecessedGothicPortal(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  bottomY: number,
  doorW: number,
  doorH: number,
  opts: { portcullis?: boolean; crestColor?: string; oakTone?: 'dark' | 'warm' } = {}
): void {
  const dx = Math.round(centerX - doorW / 2);
  const dy = Math.round(bottomY - doorH);
  const portcullis = Boolean(opts.portcullis);
  const warm = opts.oakTone === 'warm';

  pxRect(ctx, dx - 7, dy - 6, doorW + 14, doorH + 6, STONE_OUT);
  pxRect(ctx, dx - 6, dy - 5, doorW + 12, doorH + 5, STONE_MID);
  pxRect(ctx, dx - 5, dy - 4, doorW + 10, 6, STONE_HI);
  pxRect(ctx, dx - 4, dy - 2, doorW + 8, doorH + 2, STONE_SHADE);
  pxRect(ctx, dx - 2, dy - 1, doorW + 4, doorH + 1, STONE_OUT);

  pxRect(ctx, dx, dy, doorW, doorH, '#1e1007');
  pxRect(ctx, dx, dy, 3, 4, STONE_SHADE);
  pxRect(ctx, dx + doorW - 3, dy, 3, 4, STONE_SHADE);

  const plank = warm ? '#8f5425' : '#5c3314';
  const plankLit = warm ? '#a86732' : '#754421';
  const halfW = Math.floor(doorW / 2) - 1;
  pxRect(ctx, dx + 2, dy + 3, halfW - 1, doorH - 3, plank);
  pxRect(ctx, dx + 3, dy + 4, Math.max(2, halfW - 4), doorH - 6, plankLit);
  pxRect(ctx, dx + halfW + 2, dy + 3, halfW - 1, doorH - 3, plank);
  pxRect(ctx, dx + halfW + 1, dy + 2, 1, doorH - 2, STONE_OUT);
  pxRect(ctx, dx + 2, dy + Math.floor(doorH * 0.36), doorW - 4, 2, '#333b48');
  pxRect(ctx, dx + 2, dy + Math.floor(doorH * 0.72), doorW - 4, 2, '#333b48');
  pxRect(ctx, dx + halfW - 3, dy + Math.floor(doorH * 0.56), 2, 3, GOLD_MID);
  pxRect(ctx, dx + halfW + 3, dy + Math.floor(doorH * 0.56), 2, 3, GOLD_MID);

  if (portcullis) {
    const grilleH = Math.floor(doorH * 0.44);
    pxRect(ctx, dx + 1, dy, doorW - 2, 3, '#222831');
    for (let gx = dx + 4; gx < dx + doorW - 3; gx += 7) {
      pxRect(ctx, gx, dy + 2, 2, grilleH, '#39414d');
      pxRect(ctx, gx, dy + 2, 1, grilleH - 2, '#737f8f');
      pxRect(ctx, gx, dy + 2 + grilleH, 2, 3, STONE_OUT);
    }
    pxRect(ctx, dx + 2, dy + 7, doorW - 4, 2, '#39414d');
    pxRect(ctx, dx + 2, dy + grilleH - 3, doorW - 4, 2, '#39414d');
  }

  if (opts.crestColor) {
    const kx = Math.round(centerX);
    pxRect(ctx, kx - 8, dy - 14, 16, 14, STONE_OUT);
    pxRect(ctx, kx - 7, dy - 13, 14, 11, GOLD_MID);
    pxRect(ctx, kx - 5, dy - 11, 10, 7, opts.crestColor);
    pxRect(ctx, kx - 2, dy - 10, 4, 5, GOLD_HI);
  }

  pxRect(ctx, dx - 4, bottomY, doorW + 8, 3, STONE_HI);
  pxRect(ctx, dx - 3, bottomY + 3, doorW + 6, 1, STONE_SHADE);
}

function drawStoneKnightStatue(ctx: CanvasRenderingContext2D, cx: number, baseY: number): void {
  drawGroundShadow(ctx, cx + 2, baseY, 8, 3, 0.34);
  // Sculpted 2-tier travertine & antique-gold pedestal
  pxRect(ctx, cx - 7, baseY - 8, 14, 9, STONE_OUT);
  pxRect(ctx, cx - 6, baseY - 7, 12, 7, STONE_MID);
  pxRect(ctx, cx - 5, baseY - 7, 8, 2, STONE_HI);
  pxRect(ctx, cx - 6, baseY - 4, 12, 1, GOLD_MID);
  // Gleaming Ivory-Marble & Gilded Royal Paladin Statue
  pxRect(ctx, cx - 5, baseY - 21, 10, 13, STONE_OUT);
  pxRect(ctx, cx - 4, baseY - 20, 8, 11, '#fffdf5');
  pxRect(ctx, cx - 2, baseY - 19, 4, 9, '#e8dcc4');
  pxRect(ctx, cx - 4, baseY - 15, 8, 1, GOLD_MID);
  pxRect(ctx, cx - 5, baseY - 20, 3, 3, GOLD_HI);
  pxRect(ctx, cx + 2, baseY - 20, 3, 3, GOLD_MID);
  // Crested Marble Helm + Gold Plume
  pxRect(ctx, cx - 3, baseY - 26, 6, 6, STONE_OUT);
  pxRect(ctx, cx - 2, baseY - 25, 4, 4, '#fffdf5');
  pxRect(ctx, cx - 1, baseY - 23, 3, 1, STONE_SHADE);
  pxRect(ctx, cx - 1, baseY - 29, 2, 3, GOLD_HI);
  // Royal Crimson-Gold Shield & Upright Gilded Spear
  pxRect(ctx, cx - 6, baseY - 18, 5, 8, STONE_OUT);
  pxRect(ctx, cx - 5, baseY - 17, 3, 6, '#9e1b24');
  pxRect(ctx, cx - 4, baseY - 16, 1, 4, GOLD_HI);
  pxRect(ctx, cx + 4, baseY - 28, 2, 20, GOLD_MID);
  pxRect(ctx, cx + 4, baseY - 30, 2, 3, GOLD_HI);
}

function drawSlenderCypressTree(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  height = 38,
  seed = 1
): void {
  drawGroundShadow(ctx, cx + 2, baseY, 7, 3, 0.3);
  pxRect(ctx, cx - 2, baseY - 6, 4, 6, '#4d2b15');
  for (let row = 0; row < height; row++) {
    const t = row / Math.max(1, height - 1);
    const widthCurve = t < 0.7 ? t / 0.7 : 1 - (t - 0.7) / 0.45;
    const flutter = (row + seed) % 5 === 4 && row > 4 ? -1 : 0;
    const hw = Math.max(1, Math.round(widthCurve * 5) + flutter);
    const y = baseY - 4 - (height - row);
    pxRect(ctx, cx - hw - 1, y, hw * 2 + 2, 1, '#0c1c10');
    pxRect(ctx, cx - hw, y, hw * 2, 1, '#1b4722');
    pxRect(ctx, cx - hw, y, Math.max(1, hw), 1, '#2f6f32');
    if (row > 2 && row < height - 5) {
      pxRect(ctx, cx - Math.max(1, hw - 1), y, Math.max(1, Math.floor(hw * 0.6)), 1, '#4c9446');
    }
  }
}

/** Weathered Gothic limestone ashlar stonework with subtle block variation & mortar joints. */
function drawLimestoneAshlar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  pxRect(ctx, x, y, w, h, STONE_SHADE);
  const rowH = 9;
  for (let row = 0; row * rowH < h - 1; row++) {
    const sy = y + row * rowH;
    const bh = Math.min(rowH - 1, y + h - sy - 1);
    if (bh <= 0) break;
    const offset = (row % 2) * 8;
    for (let bx = x - offset; bx < x + w; bx += 16) {
      const sx = Math.max(x, bx);
      const ex = Math.min(x + w, bx + 15);
      const bw = ex - sx;
      if (bw <= 1) continue;
      const hv = hash2(row * 23 + 11, bx + 19);
      const fill = hv % 4 === 0 ? STONE_HI : hv % 3 === 0 ? STONE_WEATHER : STONE_LIT;
      pxRect(ctx, sx, sy, bw, bh, fill);
      pxRect(ctx, sx, sy, bw, 1, hv % 2 === 0 ? '#faf6eb' : STONE_HI);
      pxRect(ctx, sx, sy + bh, bw, 1, STONE_WEATHER);
      if (ex < x + w) pxRect(ctx, ex, sy, 1, bh, STONE_WEATHER);
    }
  }
}

function drawPrayerFountain(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  drawGroundShadow(ctx, cx + 2, cy + 4, 17, 10, 0.3);
  drawPixelEllipse(ctx, cx, cy, 16, 10, STONE_OUT);
  drawPixelEllipse(ctx, cx, cy - 1, 15, 9, STONE_LIT);
  drawPixelEllipse(ctx, cx, cy - 1, 13, 8, STONE_HI);
  drawPixelEllipse(ctx, cx, cy - 1, 11, 6, '#124563');
  drawPixelEllipse(ctx, cx, cy - 1, 9, 5, '#287ca8');
  drawPixelEllipse(ctx, cx - 1, cy - 2, 5, 2, '#bae6fd');
  // Tiered upper pedestal basin
  pxRect(ctx, cx - 2, cy - 13, 4, 11, STONE_OUT);
  pxRect(ctx, cx - 1, cy - 12, 2, 10, STONE_HI);
  pxRect(ctx, cx - 5, cy - 9, 10, 3, STONE_LIT);
  pxRect(ctx, cx - 4, cy - 10, 8, 1, '#38bdf8');
  pxRect(ctx, cx - 4, cy - 14, 8, 3, STONE_MID);
  pxRect(ctx, cx - 3, cy - 15, 6, 2, GOLD_MID);
  pxRect(ctx, cx - 1, cy - 18, 2, 3, '#e0f2fe');
}

/** Sculpted stone angel prayer monument wrapped in abbey flowers to balance the Prayer Fountain. */
function drawAngelPrayerMonument(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  drawGroundShadow(ctx, cx + 2, cy + 3, 12, 5, 0.3);
  // Tiered octagonal limestone plinth
  drawPixelEllipse(ctx, cx, cy, 11, 6, STONE_OUT);
  drawPixelEllipse(ctx, cx, cy - 1, 10, 5, STONE_MID);
  pxRect(ctx, cx - 7, cy - 9, 14, 8, STONE_OUT);
  pxRect(ctx, cx - 6, cy - 8, 12, 6, STONE_LIT);
  pxRect(ctx, cx - 5, cy - 8, 10, 2, STONE_HI);
  // Flower wreath wrapping base (white lilies & sky-blue bells)
  for (const [fx, fy, col] of [
    [-7, -1, '#fffdf5'],
    [-3, 1, '#60a5fa'],
    [2, 1, '#fffdf5'],
    [6, -1, '#60a5fa'],
    [-5, 0, '#387e35'],
    [4, 0, '#387e35'],
  ] as const) {
    pxRect(ctx, cx + fx, cy + fy - 1, 2, 2, col);
  }
  // Spread carved stone angel wings + robed torso + halo + golden chalice
  pxRect(ctx, cx - 8, cy - 22, 5, 9, STONE_OUT);
  pxRect(ctx, cx - 7, cy - 21, 4, 7, STONE_HI);
  pxRect(ctx, cx + 3, cy - 22, 5, 9, STONE_OUT);
  pxRect(ctx, cx + 3, cy - 21, 4, 7, STONE_MID);
  pxRect(ctx, cx - 4, cy - 23, 8, 14, STONE_OUT);
  pxRect(ctx, cx - 3, cy - 22, 6, 12, STONE_LIT);
  pxRect(ctx, cx - 2, cy - 28, 4, 5, STONE_OUT);
  pxRect(ctx, cx - 1, cy - 27, 3, 3, STONE_HI);
  pxRect(ctx, cx - 2, cy - 30, 5, 1, GOLD_HI); // Carved stone-gold halo
  pxRect(ctx, cx - 1, cy - 18, 3, 4, GOLD_MID); // Golden prayer chalice
  pxRect(ctx, cx, cy - 19, 1, 1, GOLD_HI);
}

// ═══════════════════════════════════════════════════════════════
// 2. MONUMENT I — AVALON IMPERIAL PALACE (TRUE 3/4 3-TIER KEEP)
// ═══════════════════════════════════════════════════════════════

function drawLuxuryCastleTower(
  ctx: CanvasRenderingContext2D,
  tw: { x: number; y: number; w: number; h: number; roofH: number; banner: string }
): void {
  const cx = tw.x + Math.floor(tw.w / 2);
  pxRect(ctx, tw.x, tw.y, tw.w, tw.h, STONE_OUT);
  drawLimestoneAshlar(ctx, tw.x + 2, tw.y + 4, tw.w - 4, tw.h - 6);
  // Cylindrical 3-tone curvature shading (lit left face, deep right curve)
  pxRect(ctx, tw.x + 3, tw.y + 6, Math.floor(tw.w * 0.28), tw.h - 10, 'rgba(255, 253, 245, 0.24)');
  pxRect(ctx, tw.x + Math.floor(tw.w * 0.7), tw.y + 6, Math.floor(tw.w * 0.26), tw.h - 10, 'rgba(84, 72, 56, 0.28)');
  // Bold alternating travertine corner quoins
  for (let i = 0; i * 11 < tw.h - 14; i++) {
    const qy = tw.y + 8 + i * 11;
    const wq = i % 2 === 0 ? 7 : 4;
    pxRect(ctx, tw.x + 2, qy, wq, 7, STONE_HI);
    pxRect(ctx, tw.x + tw.w - 2 - wq, qy, wq, 7, STONE_WEATHER);
  }
  // 3 Gilded Stone Belt Cornices dividing tower stories cleanly
  for (const offsetY of [52, 110, 166]) {
    if (offsetY >= tw.h - 12) continue;
    const sy = tw.y + offsetY;
    pxRect(ctx, tw.x, sy, tw.w, 4, STONE_OUT);
    pxRect(ctx, tw.x + 1, sy + 1, tw.w - 2, 2, STONE_HI);
    pxRect(ctx, tw.x + 1, sy + 2, tw.w - 2, 1, GOLD_MID);
    pxRect(ctx, tw.x + 2, sy + 4, tw.w - 4, 2, 'rgba(28, 22, 18, 0.26)');
  }
  // Chamfered limestone plinth base
  pxRect(ctx, tw.x + 1, tw.y + tw.h - 12, tw.w - 2, 10, STONE_MID);
  pxRect(ctx, tw.x + 1, tw.y + tw.h - 12, tw.w - 2, 2, STONE_HI);

  // Upper Story: Stained Blue-Gold Gothic Lancet Window
  drawGothicArchWindow(ctx, cx - 5, tw.y + 18, 10, 22, '#38bdf8', GOLD_HI);

  // Mid Story: Blind Stone Arch framing Warm Lancet + Flanking Royal Velvet Banners
  const mY = tw.y + 62;
  pxRect(ctx, cx - 7, mY, 14, 34, STONE_SHADE);
  pxRect(ctx, cx - 6, mY + 1, 12, 32, STONE_WEATHER);
  drawGothicArchWindow(ctx, cx - 5, mY + 4, 10, 24, '#fde047');
  for (const bx of [tw.x + 5, tw.x + tw.w - 13]) {
    pxRect(ctx, bx, mY + 2, 8, 28, STONE_OUT);
    pxRect(ctx, bx + 1, mY + 3, 6, 25, tw.banner);
    pxRect(ctx, bx + 3, mY + 5, 2, 17, GOLD_MID);
    pxRect(ctx, bx + 3, mY + 25, 2, 4, STONE_WEATHER);
  }

  // Lower Story (fills lower 60% cleanly!): Twin Blind Arcade Niches with Gold-Lit Slits
  const lY = tw.y + 118;
  if (tw.h > 142) {
    for (const nx of [tw.x + 9, tw.x + tw.w - 21]) {
      pxRect(ctx, nx, lY, 12, 30, STONE_OUT);
      pxRect(ctx, nx + 1, lY + 1, 10, 28, STONE_WEATHER);
      pxRect(ctx, nx + 3, lY + 4, 6, 21, '#333b48');
      pxRect(ctx, nx + 4, lY + 5, 4, 18, '#fde047');
      pxRect(ctx, nx + 2, lY - 1, 8, 2, GOLD_MID);
    }
  }

  // Crown Corbeled Machicolations & Battlements under Sapphire Cone Spire
  pxRect(ctx, tw.x - 2, tw.y - 2, tw.w + 4, 9, STONE_OUT);
  pxRect(ctx, tw.x - 1, tw.y, tw.w + 2, 5, STONE_LIT);
  pxRect(ctx, tw.x, tw.y, tw.w, 2, GOLD_MID);
  for (let mx = tw.x + 1; mx < tw.x + tw.w - 3; mx += 8) {
    pxRect(ctx, mx, tw.y + 5, 4, 3, '#2d241e');
    pxRect(ctx, mx + 2, tw.y - 5, 5, 4, STONE_OUT);
    pxRect(ctx, mx + 3, tw.y - 4, 3, 2, STONE_HI);
  }

  // Gold-Ribbed Royal Sapphire Cone Roof + Finial
  drawScaledConeRoof(ctx, cx, tw.y - tw.roofH, tw.w + 10, tw.roofH, tw.banner, 1.0);
  const coneBot = tw.y - 2;
  const coneTop = tw.y - tw.roofH + 3;
  drawPixelLine(ctx, cx, coneTop, cx - Math.floor(tw.w * 0.34), coneBot, GOLD_MID, 1);
  drawPixelLine(ctx, cx, coneTop, cx + Math.floor(tw.w * 0.34), coneBot, '#b8860b', 1);
  drawPixelLine(ctx, cx, coneTop, cx, coneBot, GOLD_HI, 1);
}

export function drawRoyalCastleMonument(ctx: CanvasRenderingContext2D): void {
  const s = KINGDOM_STRUCTURES.royal_castle;
  const px = s.x * T; // 608
  const py = s.y * T; // 240
  const W = s.w * T; // 384
  const H = s.h * T; // 272 (bottom = 512)
  const rCx = px + Math.floor(W / 2); // 800

  drawCastShadowRect(ctx, px + 8, py + 44, W - 16, H - 44, 9, 7, 0.35);

  // ── Tier 3: Towering Sovereign Grand Keep Donjon + Gold Crown Finial ──
  const crownW = 104;
  const crownX = rCx - Math.floor(crownW / 2);
  const crownY = py - 14;
  pxRect(ctx, crownX, crownY, crownW, 58, STONE_OUT);
  drawLimestoneAshlar(ctx, crownX + 2, crownY + 2, crownW - 4, 54);
  pxRect(ctx, crownX + Math.floor(crownW * 0.68), crownY + 2, Math.floor(crownW * 0.3), 54, 'rgba(84, 72, 56, 0.24)');
  pxRect(ctx, crownX - 2, crownY - 2, crownW + 4, 6, STONE_OUT);
  pxRect(ctx, crownX - 1, crownY - 1, crownW + 2, 3, STONE_HI);
  pxRect(ctx, crownX, crownY + 1, crownW, 1, GOLD_MID);
  for (let mx = crownX + 3; mx < crownX + crownW - 7; mx += 11) {
    pxRect(ctx, mx, crownY - 6, 6, 5, STONE_OUT);
    pxRect(ctx, mx + 1, crownY - 5, 4, 3, STONE_HI);
  }
  drawGothicArchWindow(ctx, rCx - 7, crownY + 10, 14, 24, '#38bdf8', GOLD_HI);
  drawGothicArchWindow(ctx, crownX + 14, crownY + 14, 12, 20, '#fde047');
  drawGothicArchWindow(ctx, crownX + crownW - 26, crownY + 14, 12, 20, '#fde047');

  // Steep Gold-Ribbed Sapphire Spire + Royal Crown Finial above Grand Keep
  const keepTop = crownY - 46;
  drawScaledConeRoof(ctx, rCx, keepTop, crownW + 14, 46, '#9e1b24', 1.3);
  drawPixelLine(ctx, rCx, keepTop + 3, rCx - 36, crownY - 3, GOLD_MID, 1);
  drawPixelLine(ctx, rCx, keepTop + 3, rCx, crownY - 3, GOLD_HI, 1);
  drawPixelLine(ctx, rCx, keepTop + 3, rCx + 36, crownY - 3, '#b8860b', 1);
  pxRect(ctx, rCx - 6, keepTop - 7, 12, 8, STONE_OUT);
  pxRect(ctx, rCx - 5, keepTop - 6, 10, 6, GOLD_MID);
  pxRect(ctx, rCx - 3, keepTop - 5, 6, 3, '#9e1b24');
  pxRect(ctx, rCx - 4, keepTop - 7, 2, 2, GOLD_HI);
  pxRect(ctx, rCx - 1, keepTop - 8, 2, 3, GOLD_HI);
  pxRect(ctx, rCx + 2, keepTop - 7, 2, 2, GOLD_HI);

  // ── Tier 2: Broad 3/4 Great Hall Pitched Slate Roof + 3 Pointed Gothic Gold Dormers ──
  const hallW = 244;
  const hallX = rCx - Math.floor(hallW / 2); // 678..922
  const hallRoofY = py + 18;
  const hallRoofH = 64;
  const hallWallY = hallRoofY + hallRoofH; // py + 82 = 322
  pxRect(ctx, hallX, hallWallY, hallW, py + H - hallWallY, STONE_OUT);
  drawLimestoneAshlar(ctx, hallX + 2, hallWallY + 2, hallW - 4, py + H - hallWallY - 4);
  drawScaledSlateRoof(ctx, hallX - 4, hallRoofY, hallW + 8, hallRoofH);
  // 3 Pointed Gothic Gold-Trimmed Dormers
  for (const dx of [rCx - 66, rCx - 12, rCx + 42]) {
    pxRect(ctx, dx, hallRoofY + 24, 24, 24, STONE_OUT);
    pxRect(ctx, dx + 2, hallRoofY + 26, 20, 20, STONE_HI);
    const dCx = dx + 12;
    const dTop = hallRoofY + 11;
    for (let r = 0; r < 14; r++) {
      const hw = Math.max(2, Math.round(((r + 1) / 14) * 15));
      pxRect(ctx, dCx - hw, dTop + r, hw * 2, 1, r < 2 ? GOLD_HI : GOLD_MID);
      if (hw > 3) {
        pxRect(ctx, dCx - hw + 2, dTop + r, hw - 2, 1, '#4772ab');
        pxRect(ctx, dCx, dTop + r, hw - 2, 1, '#203c66');
      }
    }
    pxRect(ctx, dCx - 1, dTop - 3, 2, 3, GOLD_HI);
    drawGothicArchWindow(ctx, dx + 6, hallRoofY + 29, 12, 15, '#fde047', GOLD_HI);
  }

  // Narrow Cloister Connector Wings linking Outer & Inner Towers (zero overlapping blue roofs!)
  for (const wx of [px + 58, px + W - 70]) {
    pxRect(ctx, wx, py + 86, 12, H - 86, STONE_OUT);
    drawLimestoneAshlar(ctx, wx + 1, py + 88, 10, H - 90);
    pxRect(ctx, wx, py + 82, 12, 5, STONE_HI);
    drawGothicArchWindow(ctx, wx + 2, py + 104, 8, 20, '#38bdf8', GOLD_HI);
    drawGothicArchWindow(ctx, wx + 2, py + 146, 8, 20, '#fde047');
  }

  // ── Clean Clipping-Free Upper Center Facade: Rose Window + Flanking Lancets + Velvet Banners ──
  pxRect(ctx, hallX + 2, hallWallY, hallW - 4, 4, 'rgba(28, 22, 18, 0.30)');
  pxRect(ctx, hallX + 2, hallWallY + 74, hallW - 4, 3, GOLD_MID);
  drawStainedRoseWindow(ctx, rCx, hallWallY + 36, 20, {
    rim: GOLD_MID,
    main: '#1b355e',
    hi: '#38bdf8',
    jewel: GOLD_HI,
  });
  for (const ax of [rCx - 41, rCx + 29]) {
    drawGothicArchWindow(ctx, ax, hallWallY + 22, 12, 28, '#38bdf8', GOLD_HI);
  }
  for (const bx of [rCx - 61, rCx + 49]) {
    pxRect(ctx, bx - 1, hallWallY + 12, 14, 3, GOLD_HI);
    pxRect(ctx, bx, hallWallY + 15, 12, 42, STONE_OUT);
    pxRect(ctx, bx + 2, hallWallY + 16, 8, 37, '#9e1b24');
    pxRect(ctx, bx + 4, hallWallY + 19, 4, 24, GOLD_MID);
    pxRect(ctx, bx + 5, hallWallY + 22, 2, 12, GOLD_HI);
  }

  // ── Tier 1: Grand Recessed Royal Gatehouse, Fluted Columns & Baluster Balcony ──
  const gateBayW = 114;
  const gateBayX = rCx - Math.floor(gateBayW / 2); // 743..857
  const porticoY = py + 158; // 398..512
  pxRect(ctx, gateBayX - 2, porticoY, gateBayW + 4, py + H - porticoY, STONE_OUT);
  drawLimestoneAshlar(ctx, gateBayX, porticoY + 2, gateBayW, py + H - porticoY - 4);
  // Royal Baluster Balcony & Draped Velvet Mantle crowning Gatehouse
  pxRect(ctx, gateBayX - 3, porticoY - 12, gateBayW + 6, 13, STONE_OUT);
  pxRect(ctx, gateBayX - 2, porticoY - 11, gateBayW + 4, 3, STONE_HI);
  pxRect(ctx, gateBayX - 1, porticoY - 8, gateBayW + 2, 7, '#3b332b');
  for (let balX = gateBayX + 2; balX < gateBayX + gateBayW - 2; balX += 6) {
    pxRect(ctx, balX, porticoY - 8, 3, 7, STONE_HI);
    pxRect(ctx, balX + 1, porticoY - 7, 1, 5, GOLD_MID);
  }
  pxRect(ctx, rCx - 16, porticoY - 9, 32, 9, STONE_OUT);
  pxRect(ctx, rCx - 14, porticoY - 8, 28, 7, '#9e1b24');
  pxRect(ctx, rCx - 12, porticoY - 8, 24, 2, GOLD_HI);
  pxRect(ctx, gateBayX - 2, porticoY - 1, gateBayW + 4, 3, GOLD_MID);
  pxRect(ctx, gateBayX, porticoY + 2, gateBayW, 3, 'rgba(28, 22, 18, 0.30)');

  // Twin Carved Fluted Stone Columns with Gold Capitals flanking Portal
  for (const colX of [rCx - 50, rCx + 41]) {
    pxRect(ctx, colX, porticoY + 4, 9, py + H - porticoY - 6, STONE_OUT);
    pxRect(ctx, colX + 1, porticoY + 5, 7, py + H - porticoY - 8, STONE_LIT);
    pxRect(ctx, colX + 2, porticoY + 5, 2, py + H - porticoY - 8, STONE_HI);
    pxRect(ctx, colX + 6, porticoY + 5, 1, py + H - porticoY - 8, STONE_SHADE);
    pxRect(ctx, colX - 1, porticoY + 4, 11, 5, GOLD_MID);
    pxRect(ctx, colX, porticoY + 5, 9, 2, GOLD_HI);
  }

  // Sovereign Crown & Lion Crest Shield mounted cleanly above Portal Arch
  const crX = rCx - 11;
  const crY = porticoY + 13;
  pxRect(ctx, crX, crY, 22, 16, STONE_OUT);
  pxRect(ctx, crX + 3, crY + 16, 16, 3, STONE_OUT);
  pxRect(ctx, crX + 7, crY + 19, 8, 2, STONE_OUT);
  pxRect(ctx, crX + 2, crY + 2, 18, 13, GOLD_MID);
  pxRect(ctx, crX + 4, crY + 4, 14, 10, '#9e1b24');
  pxRect(ctx, crX + 8, crY + 6, 6, 6, GOLD_HI);
  pxRect(ctx, crX + 6, crY - 3, 10, 4, GOLD_HI);

  // Twin Wall-Mounted Flaming Royal Braziers on Gatehouse Piers (47.2*T & 52.8*T)
  for (const tx of [47.2 * T, 52.8 * T]) {
    const ty = 29 * T;
    pxRect(ctx, tx - 3, ty + 2, 6, 9, '#1e293b');
    pxRect(ctx, tx - 4, ty, 8, 3, GOLD_MID);
    pxRect(ctx, tx - 3, ty - 3, 6, 3, '#f97316');
  }

  // Monumental Recessed Gothic Portcullis Portal aligned strictly to xs: [48..51], y: 31
  const doorCenterX = (48 + 52) * T * 0.5;
  drawWallBaseAmbientShadow(ctx, px + 12, py + H, W - 24, doorCenterX, 62);
  drawRecessedGothicPortal(ctx, doorCenterX, (KINGDOM_BUILDING_DOORS.castle.y + 1) * T, 58, 48, {
    portcullis: true,
    oakTone: 'warm',
  });

  // ── 4 Cylindrical Ashlar Castle Towers Drawn Cleanly Above Wings ──
  const towers = [
    { x: px + 2, y: py + 54, w: 56, h: H - 54, roofH: 46, banner: '#1d4ed8' },
    { x: px + W - 58, y: py + 54, w: 56, h: H - 54, roofH: 46, banner: '#1d4ed8' },
    { x: px + 70, y: py + 24, w: 52, h: H - 24, roofH: 48, banner: '#9e1b24' },
    { x: px + W - 122, y: py + 24, w: 52, h: H - 24, roofH: 48, banner: '#9e1b24' },
  ];
  for (const tw of towers) {
    drawLuxuryCastleTower(ctx, tw);
  }

  // Forecourt: 2 Marble-Gold Paladin Pedestal Statues & 2 Lush Rose Parterres with Mini Obelisk
  drawStoneKnightStatue(ctx, 46.5 * T, 32.15 * T);
  drawStoneKnightStatue(ctx, 53.5 * T, 32.15 * T);

  for (const [idx, gxTile] of [
    [0, 38.2],
    [1, 56.6],
  ] as const) {
    const gx = Math.round(gxTile * T);
    const gy = Math.round(32.35 * T);
    const gw = Math.round(5.2 * T);
    const gh = Math.round(1.65 * T);
    pxRect(ctx, gx - 1, gy - 1, gw + 2, gh + 2, STONE_OUT);
    pxRect(ctx, gx, gy, gw, gh, STONE_LIT);
    pxRect(ctx, gx + 1, gy, gw - 2, 1, STONE_HI);
    pxRect(ctx, gx + 2, gy + 2, gw - 4, gh - 4, '#143d1b');
    for (let cx = gx + 6; cx < gx + gw - 5; cx += 9) {
      drawPixelEllipse(ctx, cx, gy + Math.floor(gh / 2), 5, 4, '#245c2a');
      drawPixelEllipse(ctx, cx - 1, gy + Math.floor(gh / 2) - 1, 3, 2, '#3b8738');
    }
    for (let fi = 0; fi < 10; fi++) {
      const hv = hash2(fi * 17 + idx * 31, gy + fi * 9);
      const fx = gx + 5 + (hv % Math.max(8, gw - 11));
      const fy = gy + 4 + ((hv >>> 4) % Math.max(5, gh - 9));
      pxRect(ctx, fx - 1, fy - 1, 4, 3, '#0f2b14');
      pxRect(ctx, fx, fy, 3, 2, hv % 2 === 0 ? '#be123c' : GOLD_HI);
      if (hv % 2 === 0) pxRect(ctx, fx + 1, fy, 1, 1, '#fda4af');
    }
    const mid = gx + Math.floor(gw / 2);
    pxRect(ctx, mid - 4, gy + 5, 8, 9, STONE_OUT);
    pxRect(ctx, mid - 3, gy + 6, 6, 7, GOLD_MID);
    pxRect(ctx, mid - 2, gy + 2, 4, 5, GOLD_HI);
    pxRect(ctx, mid - 1, gy, 2, 2, '#fef9c3');
  }
}

// ═══════════════════════════════════════════════════════════════
// 3. MONUMENT II — EXCALIBUR SHRINE & LUXURY MARKET STALLS
// ═══════════════════════════════════════════════════════════════

export function drawExcaliburShrineMonument(ctx: CanvasRenderingContext2D): void {
  const s = KINGDOM_STRUCTURES.excalibur_shrine;
  const px = s.x * T;
  const py = s.y * T;
  const cx = px + Math.floor((s.w * T) / 2);
  const cy = py + Math.floor((s.h * T) / 2) + 2;

  drawPixelRadialGlow(ctx, cx, cy, 78, 50, 250, 204, 21, 0.16, 4);
  drawPixelRadialGlow(ctx, cx, cy - 6, 56, 36, 56, 189, 248, 0.22, 4);
  drawGroundShadow(ctx, cx + 4, cy + 8, 54, 34, 0.34);

  // Tiered Warm Travertine Circular Reflection Pool
  drawPixelEllipse(ctx, cx, cy + 2, 52, 33, STONE_OUT);
  drawPixelEllipse(ctx, cx, cy, 50, 31, STONE_WEATHER);
  drawPixelEllipse(ctx, cx, cy - 1, 47, 29, STONE_HI);
  drawPixelEllipse(ctx, cx, cy, 43, 26, GOLD_MID);
  drawPixelEllipse(ctx, cx, cy + 1, 40, 24, '#0e385c');
  drawPixelEllipse(ctx, cx, cy, 37, 22, '#185a8f');
  drawPixelEllipse(ctx, cx - 3, cy - 1, 31, 18, '#287ca8');
  drawPixelEllipse(ctx, cx - 5, cy - 2, 22, 12, '#38bdf8');
  pxRect(ctx, cx - 28, cy + 9, 10, 1, '#bae6fd');
  pxRect(ctx, cx + 17, cy - 10, 9, 1, '#bae6fd');

  // 4 Cardinal Arched Travertine Mini-Bridges + Gold Curbs & Step Risers
  for (const bx of [cx - 43, cx + 20]) {
    pxRect(ctx, bx, cy - 4, 23, 9, 'rgba(28, 22, 18, 0.38)');
    pxRect(ctx, bx, cy - 7, 23, 10, STONE_OUT);
    pxRect(ctx, bx + 1, cy - 6, 21, 8, STONE_HI);
    pxRect(ctx, bx + 1, cy - 6, 21, 2, GOLD_MID);
    pxRect(ctx, bx + 1, cy + 1, 21, 2, STONE_SHADE);
    for (let sx = bx + 5; sx <= bx + 17; sx += 6) {
      pxRect(ctx, sx, cy - 4, 1, 5, STONE_WEATHER);
    }
  }
  for (const by of [cy - 28, cy + 12]) {
    pxRect(ctx, cx - 7, by, 14, 17, STONE_OUT);
    pxRect(ctx, cx - 6, by + 1, 12, 15, STONE_HI);
    pxRect(ctx, cx - 6, by + 1, 2, 15, GOLD_MID);
    pxRect(ctx, cx + 4, by + 1, 2, 15, GOLD_MID);
    for (let ry = by + 4; ry < by + 14; ry += 4) {
      pxRect(ctx, cx - 4, ry, 8, 1, STONE_WEATHER);
    }
  }

  // 4 Ornate Diagonal Travertine-and-Gold Crystal Rim Pylons
  for (const [ox, oy] of [
    [-36, -21],
    [36, -21],
    [-36, 21],
    [36, 21],
  ] as const) {
    const lx = cx + ox;
    const ly = cy + oy;
    drawGroundShadow(ctx, lx + 2, ly + 2, 4, 2, 0.28);
    pxRect(ctx, lx - 3, ly - 10, 6, 12, STONE_OUT);
    pxRect(ctx, lx - 2, ly - 9, 4, 10, STONE_LIT);
    pxRect(ctx, lx - 2, ly - 9, 2, 10, STONE_HI);
    pxRect(ctx, lx - 3, ly - 11, 6, 2, GOLD_MID);
    pxRect(ctx, lx - 2, ly - 15, 4, 4, STONE_OUT);
    pxRect(ctx, lx - 1, ly - 15, 2, 4, '#38bdf8');
    pxRect(ctx, lx - 1, ly - 15, 1, 2, '#e0f2fe');
  }

  // Central Mossy Limestone Island & Sculpted Rune-Carved Altar Boulder
  drawPixelEllipse(ctx, cx, cy + 3, 24, 14, STONE_OUT);
  drawPixelEllipse(ctx, cx, cy + 1, 22, 12, STONE_MID);
  drawPixelEllipse(ctx, cx, cy, 19, 10, STONE_HI);
  // Natural thin moss fringes clinging to boulder base
  drawPixelEllipse(ctx, cx - 10, cy + 2, 5, 3, '#2f6a27');
  drawPixelEllipse(ctx, cx + 10, cy + 1, 5, 3, '#4d7c0f');
  pxRect(ctx, cx - 7, cy + 4, 4, 2, '#3f8a3d');
  // Multi-faceted carved limestone altar boulder
  drawPixelEllipse(ctx, cx, cy - 1, 14, 8, STONE_OUT);
  drawPixelEllipse(ctx, cx, cy - 2, 13, 7, STONE_DARK);
  drawPixelEllipse(ctx, cx - 1, cy - 3, 11, 6, STONE_WEATHER);
  drawPixelEllipse(ctx, cx - 2, cy - 4, 8, 4, STONE_LIT);
  pxRect(ctx, cx - 5, cy - 6, 10, 2, STONE_HI);
  // Subtle glowing arcane runes etched across altar face
  pxRect(ctx, cx - 8, cy - 1, 3, 2, '#38bdf8');
  pxRect(ctx, cx - 7, cy - 2, 1, 4, '#7dd3fc');
  pxRect(ctx, cx + 5, cy - 1, 3, 2, '#38bdf8');
  pxRect(ctx, cx + 6, cy - 2, 1, 4, '#7dd3fc');
  pxRect(ctx, cx - 2, cy + 1, 4, 2, GOLD_HI);

  // Heroic Tapered 1px Faceted Sovereign Sword Excalibur embedded firmly in Altar
  // Steel tapered broadsword blade with dark outline, gleaming left bevel & central fuller
  pxRect(ctx, cx - 4, cy - 31, 8, 12, STONE_OUT);
  pxRect(ctx, cx - 3, cy - 19, 6, 10, STONE_OUT);
  pxRect(ctx, cx - 2, cy - 9, 4, 6, STONE_OUT);
  pxRect(ctx, cx - 3, cy - 31, 6, 12, '#cbd5e1');
  pxRect(ctx, cx - 2, cy - 19, 4, 10, '#cbd5e1');
  pxRect(ctx, cx - 1, cy - 9, 2, 5, '#cbd5e1');
  pxRect(ctx, cx - 3, cy - 31, 2, 12, '#ffffff');
  pxRect(ctx, cx - 2, cy - 19, 1, 10, '#ffffff');
  pxRect(ctx, cx + 1, cy - 31, 2, 12, '#64748b');
  pxRect(ctx, cx + 1, cy - 19, 1, 10, '#64748b');
  pxRect(ctx, cx, cy - 29, 1, 21, '#93c5fd'); // Subtle enchanted fuller shimmer
  pxRect(ctx, cx - 3, cy - 4, 6, 2, GOLD_MID); // Embedded altar socket ring

  // Winged Sculpted Golden Crossguard curving subtly upward at wingtips
  pxRect(ctx, cx - 15, cy - 37, 5, 4, STONE_OUT);
  pxRect(ctx, cx + 10, cy - 37, 5, 4, STONE_OUT);
  pxRect(ctx, cx - 12, cy - 35, 24, 5, STONE_OUT);
  pxRect(ctx, cx - 14, cy - 36, 4, 2, GOLD_HI);
  pxRect(ctx, cx + 10, cy - 36, 4, 2, GOLD_HI);
  pxRect(ctx, cx - 11, cy - 34, 22, 3, GOLD_MID);
  pxRect(ctx, cx - 10, cy - 34, 20, 1, '#fef9c3');
  pxRect(ctx, cx - 3, cy - 35, 6, 5, STONE_OUT);
  pxRect(ctx, cx - 2, cy - 34, 4, 3, '#38bdf8');
  pxRect(ctx, cx - 1, cy - 34, 2, 1, '#e0f2fe');

  // Sapphire & Gold Spiral-Wrapped Hilt + Faceted Golden Pommel
  pxRect(ctx, cx - 3, cy - 44, 6, 9, STONE_OUT);
  pxRect(ctx, cx - 2, cy - 43, 4, 8, '#1e3a8a');
  pxRect(ctx, cx - 1, cy - 42, 2, 6, '#3b82f6');
  pxRect(ctx, cx - 2, cy - 41, 4, 1, GOLD_HI);
  pxRect(ctx, cx - 2, cy - 38, 4, 1, GOLD_HI);
  pxRect(ctx, cx - 4, cy - 49, 8, 6, STONE_OUT);
  pxRect(ctx, cx - 3, cy - 48, 6, 4, GOLD_MID);
  pxRect(ctx, cx - 2, cy - 48, 4, 2, '#fef9c3');
  pxRect(ctx, cx - 1, cy - 50, 2, 2, GOLD_HI);
}

export function drawDetailedMarketStall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  _color: string,
  _accent: string,
  stallIdx = 0
): void {
  const px = x * T;
  const py = y * T;
  const W = w * T;
  const H = h * T;
  const cx = px + Math.floor(W / 2);

  // Warm woven merchant rug + front customer doormat + SE cast shadow
  pxRect(ctx, px - 2, py + H - 14, W + 4, 16, '#7a6348');
  pxRect(ctx, px - 1, py + H - 13, W + 2, 14, '#b8a689');
  const matPalette = ['#9e1b24', '#1e3a8a', '#1e5631', '#582873'] as const;
  pxRect(ctx, cx - 13, py + H + 1, 26, 6, '#594a39');
  pxRect(ctx, cx - 12, py + H + 2, 24, 4, matPalette[stallIdx % 4]);
  pxRect(ctx, cx - 10, py + H + 3, 20, 2, GOLD_MID);
  drawCastShadowRect(ctx, px + 2, py + 8, W - 4, H - 8, 5, 4, 0.3);

  // 2.5D Stall-Specific Exterior Side Props Anchored to Adjacent Plaza Tiles
  if (stallIdx === 0) {
    // NW Armorer: Royal kite shield display left + iron-hooped barrel right
    drawGroundShadow(ctx, px - 5, py + H - 4, 5, 3, 0.25);
    pxRect(ctx, px - 10, py + H - 17, 10, 14, STONE_OUT);
    pxRect(ctx, px - 9, py + H - 16, 8, 11, '#1e3a8a');
    pxRect(ctx, px - 6, py + H - 14, 2, 7, GOLD_HI);
    pxRect(ctx, px + W + 2, py + H - 12, 9, 11, STONE_OUT);
    pxRect(ctx, px + W + 3, py + H - 11, 7, 9, '#78350f');
    pxRect(ctx, px + W + 3, py + H - 8, 7, 1, '#94a3b8');
  } else if (stallIdx === 1) {
    // NE Alchemist: Potion bottle display rack left + bound herb crate right
    drawGroundShadow(ctx, px - 5, py + H - 4, 5, 3, 0.25);
    pxRect(ctx, px - 10, py + H - 18, 10, 15, '#2b180b');
    pxRect(ctx, px - 9, py + H - 17, 8, 13, '#78350f');
    pxRect(ctx, px - 8, py + H - 14, 2, 3, '#38bdf8');
    pxRect(ctx, px - 4, py + H - 14, 2, 3, '#e11d48');
    pxRect(ctx, px - 8, py + H - 9, 2, 3, '#22c55e');
    pxRect(ctx, px - 4, py + H - 9, 2, 3, '#c084fc');
    pxRect(ctx, px + W + 2, py + H - 12, 10, 10, '#2b180b');
    pxRect(ctx, px + W + 3, py + H - 11, 8, 8, '#a86732');
    pxRect(ctx, px + W + 4, py + H - 13, 6, 3, '#22c55e');
  } else if (stallIdx === 2) {
    // SW Baker: Wicker bread basket left + twin flour sacks right
    drawGroundShadow(ctx, px - 6, py + H - 3, 6, 3, 0.25);
    pxRect(ctx, px - 11, py + H - 12, 11, 10, STONE_OUT);
    pxRect(ctx, px - 10, py + H - 11, 9, 8, '#92400e');
    pxRect(ctx, px - 9, py + H - 14, 7, 4, '#d97706');
    pxRect(ctx, px - 7, py + H - 14, 4, 2, '#fef08a');
    pxRect(ctx, px + W + 2, py + H - 14, 9, 12, STONE_OUT);
    pxRect(ctx, px + W + 3, py + H - 13, 7, 10, '#f5eedc');
    pxRect(ctx, px + W + 4, py + H - 11, 5, 2, '#d1c2a5');
  } else {
    // SE Relic Collector: Grimoires & brass relic chest left + warm merchant lantern right
    drawGroundShadow(ctx, px - 6, py + H - 3, 6, 3, 0.25);
    pxRect(ctx, px - 11, py + H - 13, 11, 11, '#2b180b');
    pxRect(ctx, px - 10, py + H - 12, 9, 9, '#b45309');
    pxRect(ctx, px - 10, py + H - 9, 9, 2, GOLD_HI);
    pxRect(ctx, px - 8, py + H - 16, 6, 3, '#9e1b24');
    pxRect(ctx, px + W + 3, py + H - 19, 3, 17, '#1e293b');
    pxRect(ctx, px + W + 1, py + H - 23, 7, 6, '#1e293b');
    pxRect(ctx, px + W + 2, py + H - 22, 5, 4, GOLD_HI);
  }

  // Dark sheltered booth back interior + Distinct Pixel-Art Shopkeeper Sprite behind Counter
  pxRect(ctx, px + 6, py + 15, W - 12, H - 17, '#22150d');
  pxRect(ctx, px + 8, py + 17, W - 16, H - 22, '#3b2416');
  const kHat =
    stallIdx === 0
      ? '#451a03'
      : stallIdx === 1
        ? '#582873'
        : stallIdx === 2
          ? '#ffffff'
          : '#9e1b24';
  const kTunic =
    stallIdx === 0
      ? '#92400e'
      : stallIdx === 1
        ? '#7e22ce'
        : stallIdx === 2
          ? '#fef3c7'
          : '#6e1018';
  pxRect(ctx, cx - 5, py + 23, 10, 9, STONE_OUT);
  pxRect(ctx, cx - 4, py + 24, 8, 7, kTunic);
  pxRect(ctx, cx - 4, py + 16, 8, 8, STONE_OUT);
  pxRect(ctx, cx - 3, py + 19, 6, 4, '#fed7aa');
  pxRect(ctx, cx - 2, py + 20, 1, 1, '#1e293b');
  pxRect(ctx, cx + 1, py + 20, 1, 1, '#1e293b');
  pxRect(ctx, cx - 4, py + 14, 8, 5, STONE_OUT);
  pxRect(ctx, cx - 3, py + 15, 6, 3, kHat);
  if (stallIdx === 0) pxRect(ctx, cx - 2, py + 22, 4, 2, '#2d1609'); // Blacksmith beard
  if (stallIdx === 1) pxRect(ctx, cx + 3, py + 25, 3, 4, '#38bdf8'); // Potion flask
  if (stallIdx === 2) pxRect(ctx, cx - 3, py + 12, 6, 3, '#f8fafc'); // Chef toque puff
  if (stallIdx === 3) pxRect(ctx, cx + 1, py + 19, 2, 2, GOLD_HI); // Monocle glint

  // Front oak counter + timber frame posts
  pxRect(ctx, px + 6, py + H - 17, W - 12, 15, '#2b180b');
  pxRect(ctx, px + 7, py + H - 16, W - 14, 13, '#78350f');
  pxRect(ctx, px + 8, py + H - 16, W - 16, 5, '#d4a373');
  pxRect(ctx, px + 6, py + 16, 4, H - 16, '#451a03');
  pxRect(ctx, px + W - 10, py + 16, 4, H - 16, '#451a03');

  const ty = py + H - 19;
  if (stallIdx === 0) {
    pxRect(ctx, px + 11, ty - 2, 7, 6, STONE_OUT);
    pxRect(ctx, px + 12, ty - 1, 5, 4, '#cbd5e1');
    pxRect(ctx, px + 21, ty - 2, 8, 7, '#9e1b24');
    pxRect(ctx, px + 23, ty, 4, 3, GOLD_HI);
    pxRect(ctx, px + 31, ty, 7, 2, '#e2e8f0');
  } else if (stallIdx === 1) {
    for (const [ox, col] of [
      [11, '#e11d48'],
      [18, '#22c55e'],
      [25, '#38bdf8'],
      [32, '#c084fc'],
    ] as const) {
      pxRect(ctx, px + ox, ty - 2, 4, 6, STONE_OUT);
      pxRect(ctx, px + ox + 1, ty, 2, 3, col);
      pxRect(ctx, px + ox + 1, ty - 2, 2, 1, GOLD_HI);
    }
  } else if (stallIdx === 2) {
    pxRect(ctx, px + 11, ty, 9, 4, '#d97706');
    pxRect(ctx, px + 12, ty - 1, 6, 2, GOLD_MID);
    pxRect(ctx, px + 23, ty - 1, 13, 5, '#78350f');
    pxRect(ctx, px + 25, ty - 2, 3, 3, '#ef4444');
    pxRect(ctx, px + 29, ty - 2, 3, 3, '#84cc16');
    pxRect(ctx, px + 33, ty - 2, 2, 2, '#f97316');
  } else {
    pxRect(ctx, px + 10, ty, 9, 4, '#fef3c7');
    pxRect(ctx, px + 13, ty, 2, 4, '#9e1b24');
    pxRect(ctx, px + 22, ty - 2, 5, 6, GOLD_MID);
    pxRect(ctx, px + 31, ty - 2, 6, 6, STONE_OUT);
    pxRect(ctx, px + 32, ty - 1, 4, 4, '#38bdf8');
  }

  // Raised 3-tone folded cloth awnings so booth counter window remains cleanly visible
  const palettes: ReadonlyArray<[string, string, string]> = [
    ['#9e1b24', '#78111a', '#f5eedc'],
    ['#203c66', '#132645', '#f5eedc'],
    ['#1e5631', '#143b21', '#e8dcc4'],
    ['#582873', '#3b1950', '#e5b84b'],
  ];
  const [clothMain, clothShade, clothAlt] = palettes[stallIdx % palettes.length];
  pxRect(ctx, px, py + 19, W, 2, 'rgba(28, 22, 18, 0.34)');
  pxRect(ctx, px, py - 2, W, 20, STONE_OUT);
  pxRect(ctx, px + 2, py - 1, W - 4, 2, '#451a03');
  const sw = Math.floor((W - 2) / 6);
  for (let i = 0; i < 6; i++) {
    const sx = px + 1 + i * sw;
    const isMain = i % 2 === 0;
    pxRect(ctx, sx, py + 1, sw, 12, isMain ? clothMain : clothAlt);
    pxRect(ctx, sx, py + 13, sw, 3, isMain ? clothShade : STONE_WEATHER);
    pxRect(ctx, sx, py + 16, sw - 1, 3, isMain ? clothMain : clothAlt);
    pxRect(ctx, sx + 1, py + 18, sw - 3, 1, STONE_OUT);
  }
}

export function drawPlazaStoneBench(ctx: CanvasRenderingContext2D, px: number, py: number): void {
  drawGroundShadow(ctx, px + 16, py + 11, 14, 4, 0.26);
  pxRect(ctx, px + 2, py + 2, 28, 11, STONE_OUT);
  pxRect(ctx, px + 3, py + 3, 26, 8, STONE_LIT);
  pxRect(ctx, px + 4, py + 4, 24, 2, STONE_HI);
  pxRect(ctx, px + 5, py + 7, 22, 1, GOLD_MID);
  // Carved left & right travertine bench armrests
  pxRect(ctx, px + 2, py + 1, 5, 9, STONE_WEATHER);
  pxRect(ctx, px + 3, py + 2, 3, 7, STONE_HI);
  pxRect(ctx, px + 25, py + 1, 5, 9, STONE_WEATHER);
  pxRect(ctx, px + 26, py + 2, 3, 7, STONE_HI);
  pxRect(ctx, px + 5, py + 11, 5, 3, STONE_SHADE);
  pxRect(ctx, px + 22, py + 11, 5, 3, STONE_SHADE);
}

export function drawPlazaStreetLanterns(ctx: CanvasRenderingContext2D): void {
  for (const [lx, ly] of [
    [41.5, 45.2],
    [58.5, 45.2],
    [41.5, 58.2],
    [58.5, 58.2],
  ] as const) {
    const cx = Math.round(lx * T);
    const cy = Math.round(ly * T);
    drawGroundShadow(ctx, cx + 2, cy + 4, 5, 3, 0.3);
    pxRect(ctx, cx - 3, cy - 18, 6, 22, STONE_OUT);
    pxRect(ctx, cx - 2, cy, 4, 4, STONE_MID);
    pxRect(ctx, cx - 1, cy - 13, 2, 13, '#333b48');
    pxRect(ctx, cx - 3, cy - 19, 6, 6, '#1e293b');
    pxRect(ctx, cx - 2, cy - 18, 4, 4, '#fbbf24');
    pxRect(ctx, cx - 1, cy - 17, 2, 2, '#fffbeb');
    pxRect(ctx, cx - 2, cy - 21, 4, 2, GOLD_MID);
  }
}

// ═══════════════════════════════════════════════════════════════
// 4. MONUMENT III — SAINT AVALON GOTHIC CATHEDRAL (POLISHED SYMMETRY)
// ═══════════════════════════════════════════════════════════════

export function drawRoyalChapelMonument(ctx: CanvasRenderingContext2D): void {
  const s = KINGDOM_STRUCTURES.royal_chapel;
  const px = s.x * T; // 1024
  const py = s.y * T; // 1056
  const W = s.w * T; // 352
  const H = s.h * T; // 272 (right = 1376, bottom = 1328)
  const portalCx = (73 + 77) * T * 0.5; // 1200

  drawCastShadowRect(ctx, px + 8, py + 42, W - 14, H - 42, 8, 6, 0.35);

  // ── 1. Left 3-Tier Gothic Belltower with Pointed-Arch Belfry & Stone Cornice ──
  const twX = px + 4; // 1028
  const twW = 76; // ends 1104
  const twTop = py - 8; // 1048
  pxRect(ctx, twX, twTop, twW, py + H - twTop, STONE_OUT);
  drawLimestoneAshlar(ctx, twX + 2, twTop + 4, twW - 4, py + H - twTop - 6);
  pxRect(ctx, twX + Math.floor(twW * 0.72), twTop + 4, Math.floor(twW * 0.25), py + H - twTop - 6, 'rgba(102, 90, 72, 0.28)');
  // Bold alternating corner quoins & stone belt stringcourses
  for (let i = 0; i * 11 < py + H - twTop - 12; i++) {
    const qy = twTop + 6 + i * 11;
    const wide = i % 2 === 0;
    pxRect(ctx, twX + 2, qy, wide ? 9 : 6, 8, wide ? STONE_HI : STONE_MID);
    pxRect(ctx, twX + twW - 2 - (wide ? 6 : 9), qy, wide ? 6 : 9, 8, wide ? STONE_MID : STONE_WEATHER);
  }
  for (const sy of [twTop + 52, twTop + 106, twTop + 168]) {
    pxRect(ctx, twX, sy, twW, 4, STONE_OUT);
    pxRect(ctx, twX + 1, sy + 1, twW - 2, 2, STONE_HI);
  }

  // Pointed Gothic Stone Arch Belfry containing visible brass cathedral bell
  const bCx = twX + Math.floor(twW / 2); // 1066
  const bfY = twTop + 11;
  pxRect(ctx, bCx - 17, bfY + 7, 34, 30, STONE_OUT);
  pxRect(ctx, bCx - 12, bfY + 2, 24, 7, STONE_OUT);
  pxRect(ctx, bCx - 7, bfY - 2, 14, 5, STONE_OUT);
  pxRect(ctx, bCx - 15, bfY + 8, 30, 28, STONE_WEATHER);
  pxRect(ctx, bCx - 10, bfY + 3, 20, 6, STONE_HI);
  pxRect(ctx, bCx - 5, bfY, 10, 4, STONE_HI);
  // Vaulted dark belfry chamber + oak beam + brass bell
  pxRect(ctx, bCx - 11, bfY + 9, 22, 26, '#141115');
  pxRect(ctx, bCx - 7, bfY + 4, 14, 6, '#141115');
  pxRect(ctx, bCx - 11, bfY + 11, 22, 3, '#6e3b17');
  pxRect(ctx, bCx - 7, bfY + 15, 14, 11, '#d97706');
  pxRect(ctx, bCx - 9, bfY + 25, 18, 5, GOLD_MID);
  pxRect(ctx, bCx - 5, bfY + 16, 5, 11, GOLD_HI);
  pxRect(ctx, bCx - 2, bfY + 30, 4, 4, '#fbbf24');
  // Carved stone sill
  pxRect(ctx, bCx - 18, bfY + 37, 36, 3, STONE_HI);

  drawStainedRoseWindow(ctx, bCx, twTop + 78, 11);
  drawGothicArchWindow(ctx, bCx - 7, twTop + 124, 14, 30, '#38bdf8', GOLD_HI);
  drawGothicArchWindow(ctx, bCx - 7, twTop + 184, 14, 30, '#fde047');

  // Protruding carved stone cornice locking Belltower Masonry cleanly to Pyramid Spire
  pxRect(ctx, twX - 2, twTop - 2, twW + 4, 6, STONE_OUT);
  pxRect(ctx, twX - 1, twTop - 1, twW + 2, 3, STONE_HI);
  pxRect(ctx, twX + 1, twTop + 4, twW - 2, 3, 'rgba(28, 22, 18, 0.36)');
  for (const pxPin of [twX + 2, twX + twW - 10]) {
    pxRect(ctx, pxPin, twTop - 11, 8, 11, STONE_OUT);
    pxRect(ctx, pxPin + 1, twTop - 10, 6, 9, STONE_HI);
    pxRect(ctx, pxPin + 3, twTop - 15, 2, 5, GOLD_MID);
  }
  drawScaledConeRoof(ctx, bCx, twTop - 52, twW + 8, 44, '#203c66', 1.15);
  pxRect(ctx, bCx - 1, twTop - 68, 2, 14, GOLD_HI);
  pxRect(ctx, bCx - 5, twTop - 64, 10, 2, GOLD_HI);

  // ── 2. Graceful East Chancel / Vestry Apse Wing (1300..1364 — ZERO stray vertical blue roof!) ──
  const wingX = portalCx + 96; // 1296
  const wingW = px + W - 12 - wingX; // 68
  const wingY = py + 124;
  pxRect(ctx, wingX, wingY, wingW, py + H - wingY, STONE_OUT);
  drawLimestoneAshlar(ctx, wingX + 2, wingY + 2, wingW - 4, py + H - wingY - 4);
  pxRect(ctx, wingX + wingW - 14, wingY + 4, 12, py + H - wingY - 6, STONE_MID); // Corner buttress pier
  pxRect(ctx, wingX + wingW - 12, wingY - 6, 8, 10, STONE_HI);
  pxRect(ctx, wingX + wingW - 9, wingY - 10, 2, 4, GOLD_MID);
  for (let mx = wingX + 6; mx < wingX + wingW - 16; mx += 12) {
    pxRect(ctx, mx, wingY - 4, 7, 5, STONE_HI);
  }
  drawGothicArchWindow(ctx, wingX + 24, wingY + 28, 14, 34, '#38bdf8', GOLD_HI);

  // ── 3. Symmetric Central Gothic Nave Roof, Clerestory Dormers & Limestone Ashlar Facade ──
  const naveX = portalCx - 100; // 1100
  const naveW = 200; // ends 1300 (centered strictly on portalCx = 1200!)
  const roofTopY = py + 22;
  const roofH = 74;
  const naveTopY = roofTopY + roofH; // py + 96

  // Weathered Gothic Limestone Ashlar Nave Wall
  pxRect(ctx, naveX, naveTopY, naveW, py + H - naveTopY, STONE_OUT);
  drawLimestoneAshlar(ctx, naveX + 2, naveTopY + 2, naveW - 4, py + H - naveTopY - 4);
  pxRect(ctx, naveX + 2, naveTopY, naveW - 4, 4, 'rgba(28, 22, 18, 0.34)');

  // Symmetric Broad 3/4 Blue-Slate Pitched Nave Roof + Clerestory Dormer Gables + Gold Cross
  drawScaledSlateRoof(ctx, naveX - 2, roofTopY, naveW + 4, roofH, {
    out: STONE_OUT,
    lit: '#4772ab',
    mid: '#31578a',
    shade: '#1e375c',
    ridge: STONE_HI,
  });
  for (const dx of [portalCx - 64, portalCx + 42]) {
    pxRect(ctx, dx, roofTopY + 26, 22, 22, STONE_OUT);
    pxRect(ctx, dx + 2, roofTopY + 28, 18, 18, STONE_HI);
    drawScaledConeRoof(ctx, dx + 11, roofTopY + 12, 26, 15, '#1d4ed8', 0.65);
    drawGothicArchWindow(ctx, dx + 6, roofTopY + 32, 10, 12, '#fde047');
  }
  pxRect(ctx, portalCx - 1, py + 5, 3, 18, STONE_OUT);
  pxRect(ctx, portalCx, py + 6, 2, 16, GOLD_HI);
  pxRect(ctx, portalCx - 5, py + 10, 12, 3, GOLD_HI);

  // Symmetric Stepped Flying Buttresses with Angled 3/4 Shadows & Pointed Gold Finials
  for (const bx of [naveX + 2, naveX + naveW - 14]) {
    pxRect(ctx, bx + 11, naveTopY + 6, 4, py + H - naveTopY - 8, 'rgba(28, 22, 18, 0.24)');
    pxRect(ctx, bx, naveTopY + 4, 12, py + H - naveTopY - 6, STONE_OUT);
    pxRect(ctx, bx + 1, naveTopY + 5, 10, py + H - naveTopY - 8, STONE_MID);
    pxRect(ctx, bx + 2, naveTopY + 5, 4, py + H - naveTopY - 8, STONE_HI);
    pxRect(ctx, bx + 3, naveTopY - 7, 6, 13, STONE_LIT);
    pxRect(ctx, bx + 5, naveTopY - 11, 2, 4, GOLD_MID);
  }

  // 100% Symmetric Rose Window + Flanking Pointed Lancets (Left & Right Mirror Image!)
  drawPixelRadialGlow(ctx, portalCx, naveTopY + 36, 36, 30, 251, 191, 36, 0.14, 3);
  drawStainedRoseWindow(ctx, portalCx, naveTopY + 36, 22, {
    rim: '#e5b84b',
    main: '#1b355e',
    hi: '#38bdf8',
    jewel: '#fffdf5',
  });
  // Symmetric Upper Pairs: Inner Sky-Blue Lancets & Outer Crimson Lancets
  for (const lx of [portalCx - 50, portalCx + 36]) {
    drawGothicArchWindow(ctx, lx, naveTopY + 24, 14, 34, '#38bdf8', GOLD_HI);
  }
  for (const lx of [portalCx - 76, portalCx + 62]) {
    drawGothicArchWindow(ctx, lx, naveTopY + 24, 14, 34, '#e11d48', GOLD_HI);
  }
  // Symmetric Lower Warm-Gold Arched Windows (cleanly clear outside portico eaves!)
  for (const lx of [portalCx - 66, portalCx + 52]) {
    drawGothicArchWindow(ctx, lx, naveTopY + 90, 14, 28, '#fde047');
  }

  // ── 4. Lowered Gabled Portico & Recessed Pointed Gothic Portal (xs: [73..76], y: 82) ──
  pxRect(ctx, portalCx - 38, naveTopY + 90, 76, py + H - (naveTopY + 90), STONE_OUT);
  drawLimestoneAshlar(ctx, portalCx - 36, naveTopY + 92, 72, py + H - (naveTopY + 92) - 2);
  drawScaledSlateRoof(ctx, portalCx - 42, naveTopY + 70, 84, 20);
  drawWallBaseAmbientShadow(ctx, px + 4, py + H, W - 16, portalCx, 62);

  // Recessed Pointed-Arch Gothic Stone Portal + Hinged Dark Oak Doors & Crown Cross
  const pBottomY = (KINGDOM_BUILDING_DOORS.chapel.y + 1) * T; // 1328
  const pW = 54;
  const pH = 44;
  const pdx = Math.round(portalCx - pW / 2);
  const pdy = Math.round(pBottomY - pH);
  pxRect(ctx, pdx - 7, pdy + 6, pW + 14, pH - 6, STONE_OUT);
  pxRect(ctx, pdx - 4, pdy - 3, pW + 8, 11, STONE_OUT);
  pxRect(ctx, pdx - 6, pdy + 7, pW + 12, pH - 7, STONE_MID);
  pxRect(ctx, pdx - 3, pdy - 2, pW + 6, 11, STONE_HI);
  // Crown & Cross Keystone Crest above Portal Arch
  pxRect(ctx, portalCx - 8, pdy - 14, 16, 13, STONE_OUT);
  pxRect(ctx, portalCx - 7, pdy - 13, 14, 11, GOLD_MID);
  pxRect(ctx, portalCx - 5, pdy - 11, 10, 7, '#203c66');
  pxRect(ctx, portalCx - 1, pdy - 10, 2, 6, GOLD_HI);
  pxRect(ctx, portalCx - 3, pdy - 8, 6, 2, GOLD_HI);
  // Dark-oak double cathedral doors with wrought-iron & gold decorative strapwork
  pxRect(ctx, pdx, pdy + 4, pW, pH - 4, '#1b1008');
  const pHalf = Math.floor(pW / 2) - 1;
  pxRect(ctx, pdx + 2, pdy + 6, pHalf - 1, pH - 6, '#4d2b15');
  pxRect(ctx, pdx + 3, pdy + 7, pHalf - 3, pH - 8, '#663a1c');
  pxRect(ctx, pdx + pHalf + 2, pdy + 6, pHalf - 1, pH - 6, '#4d2b15');
  pxRect(ctx, pdx + pHalf + 3, pdy + 7, pHalf - 3, pH - 8, '#663a1c');
  pxRect(ctx, pdx + pHalf + 1, pdy + 6, 1, pH - 6, STONE_OUT);
  for (const hy of [pdy + 15, pdy + 31]) {
    pxRect(ctx, pdx + 2, hy, pW - 4, 2, '#334155');
    pxRect(ctx, pdx + 3, hy, 10, 1, GOLD_MID);
    pxRect(ctx, pdx + pW - 13, hy, 10, 1, GOLD_MID);
  }
  pxRect(ctx, pdx + pHalf - 3, pdy + 22, 2, 4, GOLD_HI);
  pxRect(ctx, pdx + pHalf + 3, pdy + 22, 2, 4, GOLD_HI);
  pxRect(ctx, pdx - 5, pBottomY, pW + 10, 3, STONE_HI);

  // Flanking Stone Pedestal Portal Lanterns (1164, 1316 & 1236, 1316)
  for (const lx of [portalCx - 36, portalCx + 36]) {
    pxRect(ctx, lx - 3, pBottomY - 18, 6, 18, STONE_OUT);
    pxRect(ctx, lx - 2, pBottomY - 17, 4, 16, STONE_MID);
    pxRect(ctx, lx - 4, pBottomY - 23, 8, 6, '#1e293b');
    pxRect(ctx, lx - 2, pBottomY - 22, 4, 4, GOLD_HI);
  }

  // ── 5. Forecourt Low Stone Baluster Fence, Gate Piers, Fountain & Winged Angel Monument ──
  const fenceY = Math.round(85.4 * T);
  for (const [fxStart, fxEnd] of [
    [64 * T, 72.4 * T],
    [77.6 * T, 85.4 * T],
  ] as const) {
    const fw = Math.round(fxEnd - fxStart);
    pxRect(ctx, fxStart, fenceY + 6, fw, 2, 'rgba(28, 22, 18, 0.24)');
    pxRect(ctx, fxStart, fenceY - 2, fw, 9, STONE_OUT);
    pxRect(ctx, fxStart + 1, fenceY - 1, fw - 2, 2, STONE_HI); // Stone top coping
    pxRect(ctx, fxStart + 1, fenceY + 4, fw - 2, 2, STONE_MID); // Stone plinth
    pxRect(ctx, fxStart + 1, fenceY + 1, fw - 2, 3, '#3c342e'); // Baluster cutouts
    for (let pxBal = fxStart + 4; pxBal < fxEnd - 4; pxBal += 6) {
      pxRect(ctx, pxBal, fenceY + 1, 3, 3, STONE_LIT);
    }
    for (let pxPost = fxStart; pxPost <= fxEnd - 4; pxPost += 28) {
      pxRect(ctx, pxPost, fenceY - 5, 6, 12, STONE_OUT);
      pxRect(ctx, pxPost + 1, fenceY - 4, 4, 10, STONE_LIT);
      pxRect(ctx, pxPost + 1, fenceY - 5, 4, 1, GOLD_MID);
    }
  }
  // Tall Gothic Stone Gate Piers framing main sanctuary approach (72.4*T & 77.6*T)
  for (const gpX of [Math.round(72.4 * T), Math.round(77.6 * T)]) {
    drawGroundShadow(ctx, gpX + 2, fenceY + 7, 7, 3, 0.28);
    pxRect(ctx, gpX - 5, fenceY - 15, 10, 22, STONE_OUT);
    pxRect(ctx, gpX - 4, fenceY - 14, 8, 20, STONE_MID);
    pxRect(ctx, gpX - 3, fenceY - 13, 4, 18, STONE_HI);
    pxRect(ctx, gpX - 3, fenceY - 20, 6, 5, '#1e293b');
    pxRect(ctx, gpX - 2, fenceY - 19, 4, 3, GOLD_HI);
    pxRect(ctx, gpX - 1, fenceY - 22, 2, 2, GOLD_MID);
  }

  for (const [cxTile, cyTile, h, seed] of [
    [63.2, 74, 40, 1],
    [63.2, 79, 36, 2],
    [86.6, 74, 40, 3],
    [86.6, 79, 36, 4],
    [64.8, 84.3, 32, 5],
    [84.9, 84.3, 32, 6],
  ] as const) {
    drawSlenderCypressTree(ctx, Math.round(cxTile * T), Math.round(cyTile * T), h, seed);
  }

  drawPrayerFountain(ctx, Math.round(69.8 * T), Math.round(84.2 * T));
  drawAngelPrayerMonument(ctx, Math.round(79.8 * T), Math.round(84.3 * T));
}

// ═══════════════════════════════════════════════════════════════
// 5. MONUMENT IV — WARM TRAVERTINE CITY GATEHOUSE OVERHEAD BARBICAN
// ═══════════════════════════════════════════════════════════════

export function renderKingdomOverheads(
  ctx: CanvasRenderingContext2D,
  _tick: number,
  view: { x0: number; y0: number; x1: number; y1: number },
  focus?: { px: number; py: number }
): void {
  const gx = 47 * T;
  const gy = 90 * T;
  const gw = 6 * T;
  const gh = 3 * T;

  const southInView =
    gx + gw >= view.x0 &&
    gx <= view.x1 &&
    gy + gh >= view.y0 &&
    gy <= view.y1;

  const nx = KINGDOM_RETURN_GATE.xMin * T;
  const ny = 1 * T + 8;
  const nw = (KINGDOM_RETURN_GATE.xMax - KINGDOM_RETURN_GATE.xMin + 1) * T;
  const nh = 28; // Bottom at y=52, cleanly clear of the Y=5.05 Digi-Portal Shrine Plinth!

  const wPostX = 4 * T;
  const wPostY = 46 * T + 8;
  const ePostX = 94 * T;
  const ePostY = 46 * T + 8;

  const northInView =
    nx + nw + 4 >= view.x0 &&
    nx - 4 <= view.x1 &&
    ny + nh + 8 >= view.y0 &&
    ny - 14 <= view.y1;

  const westPosternInView =
    wPostX + 2 * T + 4 >= view.x0 &&
    wPostX - 4 <= view.x1 &&
    wPostY + 3 * T >= view.y0 &&
    wPostY - 8 <= view.y1;

  const eastPosternInView =
    ePostX + 2 * T + 4 >= view.x0 &&
    ePostX - 4 <= view.x1 &&
    ePostY + 3 * T >= view.y0 &&
    ePostY - 8 <= view.y1;

  if (!southInView && !northInView && !westPosternInView && !eastPosternInView) {
    return;
  }

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  if (southInView) {
    const underArch = Boolean(
      focus &&
        focus.px >= gx - 8 &&
        focus.px <= gx + gw + 8 &&
        focus.py >= gy - 4 &&
        focus.py <= gy + gh + 18
    );
    ctx.globalAlpha = underArch ? 0.58 : 1;

    pxRect(ctx, gx - 2, gy - 6, gw + 4, gh + 4, STONE_OUT);
    drawLimestoneAshlar(ctx, gx, gy - 4, gw, gh - 2);
    pxRect(ctx, gx, gy - 3, gw, 3, GOLD_MID);
    for (let mx = gx + 3; mx < gx + gw - 7; mx += 12) {
      pxRect(ctx, mx, gy - 11, 8, 6, STONE_OUT);
      pxRect(ctx, mx + 1, gy - 10, 6, 4, STONE_HI);
    }

    const archTop = gy + gh - 16;
    pxRect(ctx, gx + 2, archTop - 2, gw - 4, 18, STONE_OUT);
    pxRect(ctx, gx + 4, archTop, gw - 8, 15, '#1b1f26');
    for (const [stepW, stepH] of [
      [12, 8],
      [7, 13],
    ] as const) {
      pxRect(ctx, gx + 2, archTop - 2, stepW, stepH, STONE_LIT);
      pxRect(ctx, gx + gw - 2 - stepW, archTop - 2, stepW, stepH, STONE_LIT);
    }
    pxRect(ctx, gx + 6, archTop + 2, gw - 12, 2, '#334155');
    pxRect(ctx, gx + 6, archTop + 8, gw - 12, 2, '#334155');
    for (let tx = gx + 10; tx < gx + gw - 8; tx += 8) {
      pxRect(ctx, tx, archTop, 2, 16, '#475569');
      pxRect(ctx, tx, archTop + 1, 1, 14, '#94a3b8');
      pxRect(ctx, tx, archTop + 2, 2, 2, GOLD_MID);
      pxRect(ctx, tx, archTop + 8, 2, 2, GOLD_MID);
      pxRect(ctx, tx, archTop + 15, 2, 3, GOLD_HI);
    }

    const midX = gx + Math.floor(gw / 2);
    pxRect(ctx, midX - 13, gy + 5, 26, 17, STONE_OUT);
    pxRect(ctx, midX - 11, gy + 7, 22, 13, GOLD_MID);
    pxRect(ctx, midX - 9, gy + 8, 18, 11, '#9e1b24');
    pxRect(ctx, midX - 4, gy + 11, 8, 6, GOLD_HI);
    pxRect(ctx, midX - 7, gy + 1, 14, 5, STONE_OUT);
    pxRect(ctx, midX - 6, gy + 2, 12, 3, GOLD_HI);
    for (const bx of [gx + 5, gx + gw - 15]) {
      pxRect(ctx, bx, gy + 6, 10, 20, STONE_OUT);
      pxRect(ctx, bx + 1, gy + 7, 8, 17, '#9e1b24');
      pxRect(ctx, bx + 3, gy + 9, 4, 10, GOLD_MID);
    }
  }

  // Open Vaulted Royal Digi-Portal Triumphal Archway (no portcullis iron bars overlapping the portal!)
  if (northInView) {
    const underNorthArch = Boolean(
      focus &&
        focus.px >= nx - 8 &&
        focus.px <= nx + nw + 8 &&
        focus.py >= ny - 6 &&
        focus.py <= ny + nh + 18
    );
    ctx.globalAlpha = underNorthArch ? 0.58 : 1;

    pxRect(ctx, nx - 2, ny - 5, nw + 4, nh + 5, STONE_OUT);
    drawLimestoneAshlar(ctx, nx, ny - 3, nw, nh - 2);
    pxRect(ctx, nx, ny - 2, nw, 3, GOLD_MID);
    for (let mx = nx + 3; mx < nx + nw - 7; mx += 12) {
      pxRect(ctx, mx, ny - 10, 8, 6, STONE_OUT);
      pxRect(ctx, mx + 1, ny - 9, 6, 4, STONE_HI);
    }

    // Open stepped vaulted archway framing upper Digi-World corridor cleanly
    const archTop = ny + nh - 10;
    pxRect(ctx, nx + 2, archTop, nw - 4, 10, STONE_OUT);
    pxRect(ctx, nx + 4, archTop + 2, nw - 8, 8, '#172554');
    for (const [stepW, stepH] of [
      [11, 5],
      [6, 8],
    ] as const) {
      pxRect(ctx, nx + 2, archTop, stepW, stepH, STONE_LIT);
      pxRect(ctx, nx + nw - 2 - stepW, archTop, stepW, stepH, STONE_LIT);
    }

    // Sovereign Crown & Glowing Azure Digi-Crest Keystone + Twin Royal Pennants
    const midX = nx + Math.floor(nw / 2);
    pxRect(ctx, midX - 13, ny + 3, 26, 15, STONE_OUT);
    pxRect(ctx, midX - 11, ny + 5, 22, 11, GOLD_MID);
    pxRect(ctx, midX - 9, ny + 6, 18, 9, '#1d4ed8');
    pxRect(ctx, midX - 4, ny + 8, 8, 5, '#7dd3fc');
    pxRect(ctx, midX - 2, ny + 9, 4, 3, '#e0f2fe');
    pxRect(ctx, midX - 7, ny - 1, 14, 5, STONE_OUT);
    pxRect(ctx, midX - 6, ny, 12, 3, GOLD_HI);
    for (const bx of [nx + 5, nx + nw - 15]) {
      pxRect(ctx, bx, ny + 4, 10, 14, STONE_OUT);
      pxRect(ctx, bx + 1, ny + 5, 8, 12, '#1e3a8a');
      pxRect(ctx, bx + 3, ny + 7, 4, 7, GOLD_MID);
    }
  }

  // Secret Postern Curtain Wall Archways (fading smoothly when crossing between city & forest glades)
  for (const [isVis, pxArch, pyArch] of [
    [westPosternInView, wPostX, wPostY],
    [eastPosternInView, ePostX, ePostY],
  ] as const) {
    if (!isVis) continue;
    const under = Boolean(
      focus &&
        focus.px >= pxArch - 6 &&
        focus.px <= pxArch + 2 * T + 6 &&
        focus.py >= pyArch - 4 &&
        focus.py <= pyArch + 3 * T + 8
    );
    ctx.globalAlpha = under ? 0.58 : 1;
    pxRect(ctx, pxArch, pyArch - 6, 2 * T, 22, STONE_OUT);
    drawLimestoneAshlar(ctx, pxArch + 1, pyArch - 4, 2 * T - 2, 18);
    pxRect(ctx, pxArch + 2, pyArch - 4, 2 * T - 4, 3, STONE_HI);
    pxRect(ctx, pxArch + 8, pyArch + 6, 2 * T - 16, 10, '#1b1f26');
    pxRect(ctx, pxArch + 12, pyArch + 1, 8, 5, GOLD_MID);
    pxRect(ctx, pxArch + 4, pyArch + 2, 4, 6, '#387e35');
  }

  ctx.restore();
}
