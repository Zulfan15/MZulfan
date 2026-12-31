import { TILE_SIZE } from '../sprites';
import {
  KINGDOM_BUILDING_DOORS,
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
import {
  drawGothicArchWindow,
  drawRecessedGothicPortal,
  drawScaledConeRoof,
  drawScaledSlateRoof,
  drawWallBaseAmbientShadow,
} from './kingdomMonuments';

const T = TILE_SIZE;

// ── Unified Warm Sunlit Travertine, Sapphire & Oak Palette ──
const STONE_OUT = '#2d241e';
const STONE_HI = '#f5eedc';
const STONE_LIT = '#e8dcc4';
const STONE_MID = '#d1c2a5';
const STONE_WEATHER = '#b8a689';
const STONE_SHADE = '#8f7f67';

const GOLD_HI = '#fde047';
const GOLD_MID = '#e5b84b';
const GOLD_DARK = '#b8860b';

const CRIMSON_HI = '#be2530';
const CRIMSON_MID = '#9e1b24';
const CRIMSON_DARK = '#6e1018';

const OAK_LIT = '#a66734';
const OAK_MID = '#82491f';
const OAK_DARK = '#593012';
const OAK_DEEP = '#381d0b';

function drawMullionedWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w = 14,
  h = 16,
  glow = '#fde047',
  frameCol = OAK_DARK
): void {
  pxRect(ctx, x - 1, y - 1, w + 2, h + 2, STONE_OUT);
  pxRect(ctx, x, y, w, h, frameCol);
  pxRect(ctx, x + 2, y + 2, w - 4, h - 4, glow);
  pxRect(ctx, x + 3, y + 3, Math.max(2, w - 8), 3, '#fffbeb');
  pxRect(ctx, x + Math.floor(w / 2), y + 2, 1, h - 4, STONE_OUT);
  pxRect(ctx, x + 2, y + Math.floor(h / 2), w - 4, 1, STONE_OUT);
  pxRect(ctx, x - 1, y + h, w + 2, 2, STONE_LIT);
}

function drawWoodenCrate(ctx: CanvasRenderingContext2D, px: number, py: number, w = 12, h = 11): void {
  drawGroundShadow(ctx, px + Math.floor(w / 2) + 1, py + h, Math.floor(w * 0.55), 3, 0.24);
  pxRect(ctx, px, py, w, h, STONE_OUT);
  pxRect(ctx, px + 1, py + 1, w - 2, h - 2, OAK_MID);
  pxRect(ctx, px + 2, py + 2, w - 4, 3, OAK_LIT);
  pxRect(ctx, px + 1, py + Math.floor(h / 2), w - 2, 1, OAK_DEEP);
}

/** Shared warm travertine flagstone apron beneath district workyards & terraces. */
function drawFlagstoneApron(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  pxRect(ctx, x - 1, y - 1, w + 2, h + 2, STONE_OUT);
  pxRect(ctx, x, y, w, h, STONE_MID);
  pxRect(ctx, x + 1, y + 1, w - 2, h - 2, STONE_LIT);
  for (let sy = y + 8; sy < y + h - 2; sy += 8) {
    pxRect(ctx, x + 1, sy, w - 2, 1, STONE_SHADE);
    const stagger = ((sy - y) / 8) % 2 === 0 ? 0 : 6;
    for (let sx = x + 6 + stagger; sx < x + w - 4; sx += 12) {
      pxRect(ctx, sx, sy - 7, 1, 7, STONE_WEATHER);
      if ((sx + sy) % 3 === 0) {
        pxRect(ctx, sx + 2, sy - 5, 6, 3, STONE_HI);
      }
    }
  }
  pxRect(ctx, x, y + h - 2, w, 2, STONE_SHADE);
}

// ═══════════════════════════════════════════════════════════════
// 1. ROYAL BLACKSMITH (NW WARD — AAA MEDIEVAL STONE FORGE & MILL)
// ═══════════════════════════════════════════════════════════════

const FORGE_OUT = '#261e19';
const FORGE_HI = '#bfb29e';
const FORGE_LIT = '#a69885';
const FORGE_MID = '#8c7e6d';
const FORGE_SHADE = '#6e6254';
const FORGE_DARK = '#4f453b';

/** Staggered 1px running-bond weathered castle stone courses with subtle tonal variation. */
function drawWeatheredForgeMasonry(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  pxRect(ctx, x, y, w, h, FORGE_DARK);
  const rowH = 8;
  for (let row = 0; row * rowH < h - 2; row++) {
    const sy = y + row * rowH;
    const bh = Math.min(rowH - 1, y + h - sy - 1);
    if (bh <= 0) break;
    const offset = (row % 2) * 7;
    for (let bx = x - offset; bx < x + w; bx += 14) {
      const startX = Math.max(x, bx);
      const endX = Math.min(x + w, bx + 13);
      const bw = endX - startX;
      if (bw <= 1) continue;
      const hv = hash2(row * 19 + 7, bx + 31);
      const tone = hv % 4 === 0 ? FORGE_LIT : hv % 3 === 0 ? FORGE_SHADE : FORGE_MID;
      pxRect(ctx, startX, sy, bw, bh, tone);
      pxRect(ctx, startX, sy, bw, 1, hv % 2 === 0 ? FORGE_HI : FORGE_LIT);
      if (bh > 3 && hv % 5 === 0) {
        pxRect(ctx, startX + 2, sy + 2, Math.max(2, bw - 5), 2, FORGE_LIT);
      }
    }
  }
}

/** Staggered 1px aged clay-brick chimney coursework with soot patina & ashlar collars. */
function drawBrickworkChimney(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  pxRect(ctx, x - 2, y, w + 4, h, STONE_OUT);
  pxRect(ctx, x, y + 2, w, h - 4, '#401c12');
  const rowH = 5;
  for (let row = 0; (row + 1) * rowH < h - 4; row++) {
    const by = y + 3 + row * rowH;
    const off = (row % 2) * 4;
    for (let bx = x - off; bx < x + w; bx += 9) {
      const sx = Math.max(x + 1, bx);
      const ex = Math.min(x + w - 1, bx + 8);
      const bw = ex - sx;
      if (bw <= 1) continue;
      const hv = hash2(row * 13 + 3, bx + 17);
      const shadeRight = sx > x + Math.floor(w * 0.62);
      const col = shadeRight
        ? hv % 2 === 0
          ? '#732e1a'
          : '#5c2414'
        : hv % 3 === 0
          ? '#b85a36'
          : hv % 2 === 0
            ? '#a84a2b'
            : '#8f3b22';
      pxRect(ctx, sx, by, bw, rowH - 1, col);
      if (!shadeRight && hv % 3 === 0) {
        pxRect(ctx, sx, by, Math.max(1, bw - 2), 1, '#c96f49');
      }
    }
  }
  // Vertical soot weather streaking descending from chimney flue rim
  pxRect(ctx, x + 5, y + 2, 10, 14, 'rgba(32, 24, 20, 0.34)');
  pxRect(ctx, x + 8, y + 14, 7, 12, 'rgba(32, 24, 20, 0.18)');
  pxRect(ctx, x + 1, y + 34, w - 2, 5, FORGE_HI);
  pxRect(ctx, x + 1, y + 38, w - 2, 2, FORGE_DARK);
  pxRect(ctx, x + 1, y + 64, w - 2, 5, FORGE_HI);
  pxRect(ctx, x + 1, y + 68, w - 2, 2, FORGE_DARK);
  // Corbeled weathered stone flue crown
  pxRect(ctx, x - 4, y - 4, w + 8, 8, STONE_OUT);
  pxRect(ctx, x - 3, y - 3, w + 6, 5, FORGE_LIT);
  pxRect(ctx, x - 3, y - 3, w + 6, 2, FORGE_HI);
  pxRect(ctx, x + 4, y - 3, w - 8, 2, '#1f1916');
}

export function drawRoyalBlacksmithDistrict(ctx: CanvasRenderingContext2D): void {
  const s = KINGDOM_STRUCTURES.blacksmith_forge;
  const px = s.x * T; // 224
  const py = s.y * T; // 256
  const W = s.w * T; // 208
  const H = s.h * T; // 192
  const doorCenterX = (19 + 22) * T * 0.5; // 328 = px + 104

  drawCastShadowRect(ctx, px + 4, py + 24, W - 8, H - 24, 8, 6, 0.34);

  // ── Grounded Cohesive Outdoor Workyard Aprons (strictly clear of East Road X=29 / 464px & Center X=17..24) ──
  // Left fuel & material terrace (X: 13.9..16.9, Y: 27.9..30.75)
  drawFlagstoneApron(ctx, px - 2, py + H - 2, 48, 46);
  // Right smithing & quench terrace (X: 24.9..28.5, Y: 27.9..30.75 -> ends at 456px, 8px clear before X=29)
  drawFlagstoneApron(ctx, Math.round(24.9 * T), py + H - 2, 58, 46);
  // Compact East Weapon Rack stone pad (x=426..456, y=340..406 -> ends at 456px & clear above (27,26) barrel at y=416)
  drawFlagstoneApron(ctx, px + W - 6, py + 84, 30, 66);

  // ── Integrated Mossy-Stone & Half-Timbered Waterwheel Wing (X: 8.7..14.6, Y: 17.5..21.2) ──
  const flumeX = Math.round(8.7 * T); // 139
  const flumeY = Math.round(17.5 * T); // 280
  const flumeW = px + 10 - flumeX; // 95
  const flumeH = Math.round(3.7 * T); // 59
  drawCastShadowRect(ctx, flumeX + 2, flumeY + 12, flumeW - 2, flumeH - 12, 5, 5, 0.3);

  // Mossy weathered stone lower foundation + warm timbered upper bay
  pxRect(ctx, flumeX, flumeY + 16, flumeW, flumeH - 16, STONE_OUT);
  drawWeatheredForgeMasonry(ctx, flumeX + 2, flumeY + 30, flumeW - 4, flumeH - 32);
  pxRect(ctx, flumeX + 2, flumeY + 17, flumeW - 4, 14, '#e6dac4');
  pxRect(ctx, flumeX + 2, flumeY + 29, flumeW - 4, 3, OAK_DARK);
  for (const bx of [flumeX + 6, flumeX + 38, flumeX + 62]) {
    pxRect(ctx, bx, flumeY + 17, 4, 13, OAK_DARK);
  }
  // Warm mullioned oak window above wheel shaft (10.5*T, 19.1*T)
  drawMullionedWindow(ctx, flumeX + 19, flumeY + 17, 16, 12, '#fbbf24', OAK_DARK);
  // Stepped dark-stone axle housing arch & mossy damp base stones
  pxRect(ctx, flumeX + 2, flumeY + 33, 24, 18, FORGE_OUT);
  pxRect(ctx, flumeX + 4, flumeY + 35, 20, 15, FORGE_SHADE);
  pxRect(ctx, flumeX + 6, flumeY + 38, 16, 12, '#1f1916');
  for (const [mx, mw] of [
    [flumeX + 3, 7],
    [flumeX + 26, 9],
    [flumeX + 42, 8],
    [flumeX + 58, 7],
  ] as const) {
    pxRect(ctx, mx, flumeY + flumeH - 7, mw, 5, '#2f6f2e');
    pxRect(ctx, mx + 1, flumeY + flumeH - 6, Math.max(2, mw - 3), 2, '#4e9644');
  }
  // Pitched blue-slate shingled wheelhouse roof
  drawScaledSlateRoof(ctx, flumeX - 2, flumeY, flumeW + 4, 18, {
    out: STONE_OUT,
    lit: '#4c5f7a',
    mid: '#35465e',
    shade: '#1e2b3d',
    ridge: STONE_HI,
  });
  // Thick iron-banded oak mainshaft beam entering the stone arch cleanly
  pxRect(ctx, flumeX - 10, Math.round(19.32 * T), 26, 8, STONE_OUT);
  pxRect(ctx, flumeX - 9, Math.round(19.32 * T) + 1, 24, 6, OAK_MID);
  pxRect(ctx, flumeX - 8, Math.round(19.32 * T) + 2, 22, 2, OAK_LIT);
  pxRect(ctx, flumeX - 2, Math.round(19.2 * T), 4, 10, '#475569');
  pxRect(ctx, flumeX + 8, Math.round(19.2 * T), 3, 10, '#475569');

  // Iron-studded spoked wooden waterwheel dipped in West Canal (anchor: 8.15*T, 19.6*T)
  const wheelCx = Math.round(8.15 * T);
  const wheelCy = Math.round(19.6 * T);
  drawPixelEllipse(ctx, wheelCx, wheelCy, 12, 19, STONE_OUT);
  drawPixelEllipse(ctx, wheelCx, wheelCy, 10, 17, OAK_DARK);
  drawPixelEllipse(ctx, wheelCx, wheelCy, 8, 13, '#184b7d');
  drawPixelLine(ctx, wheelCx - 8, wheelCy, wheelCx + 8, wheelCy, OAK_LIT, 2);
  drawPixelLine(ctx, wheelCx, wheelCy - 14, wheelCx, wheelCy + 14, OAK_LIT, 2);
  pxRect(ctx, wheelCx - 1, wheelCy - 16, 2, 2, '#94a3b8');
  pxRect(ctx, wheelCx - 1, wheelCy + 14, 2, 2, '#94a3b8');
  pxRect(ctx, wheelCx - 4, wheelCy - 4, 8, 8, STONE_OUT);
  pxRect(ctx, wheelCx - 3, wheelCy - 3, 6, 6, '#64748b');
  pxRect(ctx, wheelCx - 1, wheelCy - 1, 2, 2, FORGE_HI);

  // ── 2-Story Weathered Castle Stone Lower Facade (py+112 .. py+192, 80px) ──
  const lowerY = py + 112;
  const lowerH = H - 112;
  pxRect(ctx, px + 6, lowerY, W - 12, lowerH, STONE_OUT);
  drawWeatheredForgeMasonry(ctx, px + 8, lowerY + 2, W - 16, lowerH - 4);
  // Alternating dressed corner quoins
  for (let i = 0; i * 10 < lowerH - 8; i++) {
    const qy = lowerY + 4 + i * 10;
    const wide = i % 2 === 0;
    pxRect(ctx, px + 8, qy, wide ? 10 : 7, 8, wide ? FORGE_HI : FORGE_LIT);
    pxRect(ctx, px + 8, qy + 8, wide ? 10 : 7, 1, FORGE_DARK);
    pxRect(ctx, px + W - 8 - (wide ? 7 : 10), qy, wide ? 7 : 10, 8, wide ? FORGE_LIT : FORGE_MID);
    pxRect(ctx, px + W - 8 - (wide ? 7 : 10), qy + 8, wide ? 7 : 10, 1, FORGE_DARK);
  }
  // Subtle soot weathering rising above the forge hood onto the lower masonry
  pxRect(ctx, px + 20, lowerY + 4, 34, 18, 'rgba(32, 24, 20, 0.34)');
  pxRect(ctx, px + 26, lowerY + 2, 22, 10, 'rgba(32, 24, 20, 0.20)');

  // ── Overhanging Half-Timbered Dark Oak Upper Loft (py+74 .. py+114) ──
  const loftY = py + 74;
  const loftH = 40;
  pxRect(ctx, px + 2, loftY, W - 4, loftH, STONE_OUT);
  pxRect(ctx, px + 4, loftY + 2, W - 8, loftH - 4, '#e6dac4');
  pxRect(ctx, px + 4, loftY + loftH - 12, W - 8, 6, '#d5c5ab');
  pxRect(ctx, px + 4, loftY + loftH - 6, W - 8, 5, OAK_DARK);
  pxRect(ctx, px + 6, loftY + loftH - 1, W - 12, 4, 'rgba(28, 22, 18, 0.38)');
  // Carved oak jetty corbel brackets casting shadow onto ground floor masonry
  for (let cxCorb = px + 14; cxCorb <= px + W - 18; cxCorb += 24) {
    pxRect(ctx, cxCorb, loftY + loftH - 1, 5, 5, OAK_DEEP);
    pxRect(ctx, cxCorb + 1, loftY + loftH, 2, 3, OAK_MID);
  }
  // Complete half-timbered dark oak bays & mid-rail
  pxRect(ctx, px + 64, loftY + 18, W - 76, 3, OAK_DARK);
  for (const bx of [px + 10, px + 64, px + 106, px + 148, px + W - 18]) {
    pxRect(ctx, bx, loftY + 2, 7, loftH - 8, OAK_DARK);
    pxRect(ctx, bx + 1, loftY + 3, 2, loftH - 10, OAK_LIT);
  }
  // Left panel beneath chimney: diagonal dark-oak braces + stone chimney breast & iron straps
  drawPixelLine(ctx, px + 17, loftY + 5, px + 64, loftY + 31, OAK_DARK, 3);
  drawPixelLine(ctx, px + 64, loftY + 5, px + 17, loftY + 31, OAK_DARK, 3);
  pxRect(ctx, px + 26, loftY + 2, 28, loftH - 8, STONE_OUT);
  drawWeatheredForgeMasonry(ctx, px + 28, loftY + 3, 24, loftH - 10);
  pxRect(ctx, px + 26, loftY + 11, 28, 2, '#334155'); // Iron tie-bar strap
  pxRect(ctx, px + 26, loftY + 24, 28, 2, '#334155');
  // Diagonal upper braces + twin warm amber leaded loft windows (px+76 & px+158)
  drawPixelLine(ctx, px + 113, loftY + 5, px + 124, loftY + 17, OAK_MID, 2);
  drawPixelLine(ctx, px + 147, loftY + 5, px + 136, loftY + 17, OAK_MID, 2);
  drawMullionedWindow(ctx, px + 76, loftY + 9, 20, 17, '#fbbf24', OAK_DARK);
  drawMullionedWindow(ctx, px + 158, loftY + 9, 20, 17, '#fde047', OAK_DARK);

  // ── Broad 3/4 Blue-Slate Shingled Roof (py+4, h=72) + Authentic Pitched Smithy Dormer ──
  drawScaledSlateRoof(ctx, px + 2, py + 4, W - 4, 72, {
    out: STONE_OUT,
    lit: '#4c5f7a',
    mid: '#35465e',
    shade: '#1f2d40',
    ridge: STONE_HI,
  });
  // Broad pitched-gable slate & dark-oak smithy workshop dormer (right roof bay, x=px+105, y=py+22)
  const dmX = px + 105;
  const dmY = py + 22;
  drawCastShadowRect(ctx, dmX + 2, dmY + 8, 38, 26, 3, 3, 0.3);
  pxRect(ctx, dmX, dmY + 8, 38, 25, STONE_OUT);
  pxRect(ctx, dmX + 2, dmY + 10, 34, 21, '#e6dac4');
  pxRect(ctx, dmX + 2, dmY + 10, 4, 21, OAK_DARK);
  pxRect(ctx, dmX + 32, dmY + 10, 4, 21, OAK_DARK);
  // Gabled slate pitched cap + bargeboards & wrought-iron anvil/hammer weathervane
  for (let row = 0; row < 12; row++) {
    const inset = Math.max(0, 11 - row);
    pxRect(ctx, dmX - 3 + inset, dmY - 3 + row, 44 - inset * 2, 1, STONE_OUT);
    if (row > 0 && row < 11) {
      pxRect(ctx, dmX - 1 + inset, dmY - 3 + row, 40 - inset * 2, 1, row % 3 === 0 ? '#1f2d40' : '#4c5f7a');
    }
  }
  pxRect(ctx, dmX + 18, dmY - 11, 2, 9, '#334155');
  pxRect(ctx, dmX + 15, dmY - 10, 7, 2, '#94a3b8'); // Wrought-iron smithy hammer finial
  pxRect(ctx, dmX + 14, dmY - 8, 3, 3, '#cbd5e1');
  drawMullionedWindow(ctx, dmX + 9, dmY + 13, 20, 14, '#fde047', OAK_DEEP);

  // ── Textured 1px Running-Bond Brick Chimney (smoke anchor preserved at (bs.x+2)*T+6, (bs.y-1)*T) ──
  drawBrickworkChimney(ctx, px + 24, py - 15, 32, 90);

  // ── Arched Weathered Stone Forge Furnace (West Lower Gable: px+14..62, lowerY+18..76) ──
  const fgX = px + 15;
  const fgY = lowerY + 20;
  // Tapered dressed stone chimney hood shoulder
  pxRect(ctx, fgX + 3, fgY - 8, 40, 10, STONE_OUT);
  pxRect(ctx, fgX + 4, fgY - 7, 38, 8, FORGE_MID);
  pxRect(ctx, fgX + 5, fgY - 7, 36, 3, FORGE_HI);
  // Semicircular stepped voussoir stone arch surround
  pxRect(ctx, fgX, fgY, 46, 56, STONE_OUT);
  drawWeatheredForgeMasonry(ctx, fgX + 2, fgY + 2, 42, 52);
  pxRect(ctx, fgX + 13, fgY + 11, 20, 4, FORGE_HI); // Keystone top
  pxRect(ctx, fgX + 8, fgY + 15, 30, 4, FORGE_LIT);
  // Dark vaulted furnace chamber + wrought-iron grate bars + glowing ember bed
  pxRect(ctx, fgX + 7, fgY + 19, 32, 33, '#1f0b05');
  pxRect(ctx, fgX + 9, fgY + 25, 28, 25, '#7c2d12');
  pxRect(ctx, fgX + 11, fgY + 32, 24, 17, '#ea580c');
  pxRect(ctx, fgX + 14, fgY + 37, 18, 11, GOLD_HI);
  pxRect(ctx, fgX + 18, fgY + 41, 10, 6, '#fef9c3');
  for (let gx = fgX + 11; gx <= fgX + 35; gx += 6) {
    pxRect(ctx, gx, fgY + 19, 2, 31, '#262930');
  }
  pxRect(ctx, fgX + 7, fgY + 47, 32, 2, '#334155');
  // Protruding warm hearth stone apron lip
  pxRect(ctx, fgX - 2, py + H - 4, 50, 5, STONE_OUT);
  pxRect(ctx, fgX - 1, py + H - 3, 48, 3, FORGE_LIT);
  // Soft warm baked radial firelight spilling onto flagstones directly in front of the furnace mouth
  drawPixelRadialGlow(ctx, fgX + 23, py + H + 8, 28, 12, 249, 115, 22, 0.24, 4);

  // ── Right Lower Wall Details beside Main Door (px+146..196) ──
  // 1. Iron-barred fiery forge window (px+150, lowerY+17)
  const fwWinX = px + 150;
  const fwWinY = lowerY + 17;
  pxRect(ctx, fwWinX - 2, fwWinY - 2, 26, 24, STONE_OUT);
  pxRect(ctx, fwWinX - 1, fwWinY - 1, 24, 22, FORGE_MID);
  pxRect(ctx, fwWinX + 2, fwWinY + 2, 18, 16, '#9a3412');
  pxRect(ctx, fwWinX + 3, fwWinY + 3, 16, 13, '#fbbf24');
  pxRect(ctx, fwWinX + 5, fwWinY + 5, 10, 6, '#fef08a');
  for (const bx of [fwWinX + 5, fwWinX + 10, fwWinX + 15]) {
    pxRect(ctx, bx, fwWinY + 2, 2, 16, '#262930');
  }
  pxRect(ctx, fwWinX + 2, fwWinY + 9, 18, 2, '#262930');
  pxRect(ctx, fwWinX - 2, fwWinY + 20, 26, 3, FORGE_HI);

  // 2. Mounted royal heraldic kite shield & crossed smith hammer beside window (px+179, lowerY+18)
  const shX = px + 179;
  const shY = lowerY + 18;
  drawPixelLine(ctx, shX - 1, shY + 16, shX + 11, shY + 2, '#94a3b8', 2);
  drawPixelLine(ctx, shX + 11, shY + 16, shX - 1, shY + 2, OAK_LIT, 2);
  pxRect(ctx, shX, shY + 2, 11, 14, STONE_OUT);
  pxRect(ctx, shX + 1, shY + 3, 9, 12, '#1d4ed8');
  pxRect(ctx, shX + 4, shY + 5, 3, 8, GOLD_HI);
  pxRect(ctx, shX + 2, shY + 8, 7, 2, GOLD_MID);

  // 3. Grounded iron-bound oak tool & ingot chest against lower wall (px+148, lowerY+52)
  const chX = px + 148;
  const chY = lowerY + 52;
  drawGroundShadow(ctx, chX + 18, chY + 17, 19, 4, 0.28);
  pxRect(ctx, chX, chY, 36, 17, STONE_OUT);
  pxRect(ctx, chX + 1, chY + 1, 34, 15, OAK_DARK);
  pxRect(ctx, chX + 2, chY + 2, 32, 6, OAK_LIT);
  pxRect(ctx, chX + 1, chY + 7, 34, 2, '#334155');
  pxRect(ctx, chX + 8, chY + 1, 3, 15, '#475569');
  pxRect(ctx, chX + 25, chY + 1, 3, 15, '#475569');
  pxRect(ctx, chX + 16, chY + 6, 4, 5, GOLD_MID);

  // ── Hanging Iron Anvil/Hammer Signboard + Timber Entrance Portico & Studded Door (xs:[19..21], y:27) ──
  drawWallBaseAmbientShadow(ctx, px + 6, py + H, W - 12, doorCenterX, 46);
  const doorBottomY = (KINGDOM_BUILDING_DOORS.blacksmith.y + 1) * T;
  const doorW = 42;
  const doorH = 38;
  const dx = Math.round(doorCenterX - doorW / 2);
  const dy = Math.round(doorBottomY - doorH);

  // Stone surround & timber entrance portico roof above door
  pxRect(ctx, dx - 6, dy - 4, doorW + 12, doorH + 4, STONE_OUT);
  pxRect(ctx, dx - 5, dy - 3, doorW + 10, doorH + 3, FORGE_MID);
  pxRect(ctx, dx - 3, dy - 1, doorW + 6, doorH + 1, FORGE_DARK);
  // Dark-oak studded double forge door with wrought-iron strap hinges & brass rings
  pxRect(ctx, dx, dy, doorW, doorH, '#1b0f07');
  const halfDoor = Math.floor(doorW / 2) - 1;
  pxRect(ctx, dx + 2, dy + 2, halfDoor - 1, doorH - 2, OAK_DEEP);
  pxRect(ctx, dx + 3, dy + 3, halfDoor - 4, doorH - 4, OAK_DARK);
  pxRect(ctx, dx + halfDoor + 2, dy + 2, halfDoor - 1, doorH - 2, OAK_DEEP);
  pxRect(ctx, dx + halfDoor + 3, dy + 3, halfDoor - 4, doorH - 4, OAK_DARK);
  pxRect(ctx, dx + halfDoor + 1, dy + 2, 1, doorH - 2, STONE_OUT);
  // Wrought-iron strap hinges, corner reinforcement & steel 1px rivet studs
  for (const hy of [dy + 9, dy + 23]) {
    pxRect(ctx, dx + 2, hy, 15, 3, '#1e293b');
    pxRect(ctx, dx + 3, hy, 13, 1, '#94a3b8');
    pxRect(ctx, dx + doorW - 17, hy, 15, 3, '#1e293b');
    pxRect(ctx, dx + doorW - 16, hy, 13, 1, '#94a3b8');
    for (const rx of [dx + 5, dx + 11, dx + doorW - 7, dx + doorW - 13]) {
      pxRect(ctx, rx, hy + 1, 1, 1, '#e2e8f0');
    }
  }
  pxRect(ctx, dx + halfDoor - 3, dy + 17, 2, 4, GOLD_MID);
  pxRect(ctx, dx + halfDoor + 3, dy + 17, 2, 4, GOLD_MID);
  // Flanking oak portico columns + pitched timber-and-slate canopy
  pxRect(ctx, dx - 6, dy + 2, 5, doorH - 2, OAK_DEEP);
  pxRect(ctx, dx - 5, dy + 2, 2, doorH - 3, OAK_MID);
  pxRect(ctx, dx + doorW + 1, dy + 2, 5, doorH - 2, OAK_DEEP);
  pxRect(ctx, dx + doorW + 2, dy + 2, 2, doorH - 3, OAK_MID);
  drawScaledSlateRoof(ctx, dx - 9, dy - 16, doorW + 18, 15, {
    out: STONE_OUT,
    lit: '#4c5f7a',
    mid: '#35465e',
    shade: '#1e2b3d',
    ridge: OAK_LIT,
  });

  // Scrolled wrought-iron hanging signboard over portico with Golden Anvil & Hammer icon
  const signW = 32;
  const signH = 20;
  const signX = Math.round(doorCenterX - signW / 2);
  const signY = loftY + 18;
  pxRect(ctx, signX - 2, signY - 3, signW + 4, 2, '#334155');
  pxRect(ctx, signX + 5, signY - 1, 2, 2, '#94a3b8');
  pxRect(ctx, signX + signW - 7, signY - 1, 2, 2, '#94a3b8');
  pxRect(ctx, signX, signY, signW, signH, STONE_OUT);
  pxRect(ctx, signX + 1, signY + 1, signW - 2, signH - 2, GOLD_DARK);
  pxRect(ctx, signX + 2, signY + 2, signW - 4, signH - 4, '#241811');
  // Pixel-art Golden Anvil + Hammer emblem inside board
  pxRect(ctx, signX + 11, signY + 11, 10, 4, GOLD_MID);
  pxRect(ctx, signX + 8, signY + 9, 14, 3, GOLD_HI);
  pxRect(ctx, signX + 21, signY + 9, 3, 2, '#fef9c3');
  drawPixelLine(ctx, signX + 7, signY + 8, signX + 14, signY + 4, OAK_LIT, 1);
  pxRect(ctx, signX + 13, signY + 4, 5, 3, '#cbd5e1');

  // ── East Timber Weapon Rack Lean-To (strictly inside X < 29 = 464px & above (27,26) barrel) ──
  const rackX = px + W - 4; // 428 -> 456 (8px margin clear of 464px cobble!)
  const rackY = py + 86; // 342 -> 404 (clear above barrel at y=416)
  drawCastShadowRect(ctx, rackX, rackY + 8, 28, 54, 4, 4, 0.28);
  pxRect(ctx, rackX, rackY, 28, 12, STONE_OUT);
  pxRect(ctx, rackX + 1, rackY + 1, 26, 10, OAK_MID);
  pxRect(ctx, rackX + 2, rackY + 2, 24, 3, OAK_LIT);
  pxRect(ctx, rackX + 2, rackY + 12, 3, 46, OAK_DEEP);
  pxRect(ctx, rackX + 23, rackY + 12, 3, 46, OAK_DEEP);
  pxRect(ctx, rackX + 5, rackY + 18, 18, 3, OAK_DARK);
  pxRect(ctx, rackX + 7, rackY + 21, 2, 24, '#f1f5f9'); // Broadsword 1
  pxRect(ctx, rackX + 6, rackY + 20, 4, 2, GOLD_MID);
  pxRect(ctx, rackX + 11, rackY + 17, 2, 29, '#cbd5e1'); // Halberd
  pxRect(ctx, rackX + 10, rackY + 15, 4, 3, '#e2e8f0');
  pxRect(ctx, rackX + 15, rackY + 21, 9, 13, STONE_OUT); // Royal Kite Shield
  pxRect(ctx, rackX + 16, rackY + 22, 7, 11, '#1d4ed8');
  pxRect(ctx, rackX + 19, rackY + 24, 1, 7, GOLD_HI);

  // ── Left Outdoor Fuel & Material Terrace (13.9..16.9, 27.9..30.75) ──
  // 1. Fuller Coal Heap with Glowing Red-Orange Embers (15.3*T, 28.5*T)
  const coalCx = Math.round(15.3 * T);
  const coalCy = Math.round(28.5 * T);
  drawGroundShadow(ctx, coalCx + 2, coalCy + 2, 13, 6, 0.3);
  drawPixelEllipse(ctx, coalCx, coalCy, 12, 7, STONE_OUT);
  drawPixelEllipse(ctx, coalCx, coalCy - 1, 10, 6, '#1e293b');
  pxRect(ctx, coalCx - 5, coalCy - 4, 5, 3, '#334155');
  pxRect(ctx, coalCx + 1, coalCy - 3, 4, 2, '#ea580c');
  pxRect(ctx, coalCx - 2, coalCy, 3, 2, '#dc2626');

  // 2. Woven Firewood Basket with Split Oak Logs (14.3*T, 29.5*T)
  const fbX = Math.round(14.0 * T);
  const fbY = Math.round(29.3 * T);
  drawGroundShadow(ctx, fbX + 7, fbY + 10, 7, 3, 0.26);
  pxRect(ctx, fbX, fbY + 2, 13, 9, STONE_OUT);
  pxRect(ctx, fbX + 1, fbY + 3, 11, 7, '#784821');
  pxRect(ctx, fbX + 2, fbY + 1, 4, 4, OAK_LIT);
  pxRect(ctx, fbX + 6, fbY, 4, 4, OAK_MID);
  pxRect(ctx, fbX + 8, fbY + 2, 4, 3, '#d6c19e');

  // 3. Miniature Iron Ore Wheelbarrow (15.8*T, 29.8*T)
  const wbX = Math.round(15.3 * T);
  const wbY = Math.round(29.6 * T);
  drawGroundShadow(ctx, wbX + 9, wbY + 11, 9, 3, 0.28);
  pxRect(ctx, wbX + 1, wbY + 3, 12, 7, STONE_OUT);
  pxRect(ctx, wbX + 2, wbY + 4, 10, 5, '#334155');
  pxRect(ctx, wbX + 4, wbY + 2, 6, 3, '#475569'); // Heaped ore
  pxRect(ctx, wbX - 2, wbY + 4, 3, 2, OAK_LIT); // Handles
  pxRect(ctx, wbX - 2, wbY + 7, 3, 2, OAK_MID);
  drawPixelEllipse(ctx, wbX + 13, wbY + 8, 4, 4, STONE_OUT); // Iron-rimmed wheel
  drawPixelEllipse(ctx, wbX + 13, wbY + 8, 2, 2, OAK_LIT);
  pxRect(ctx, wbX + 13, wbY + 8, 1, 1, '#e2e8f0');

  // ── Right Outdoor Smithing Terrace (24.9..28.5, 27.9..30.75) ──
  // 1. Horned Anvil on Gold-Banded Oak Block (25.5*T, 29.0*T — aligns with smith NPC)
  const anvCx = Math.round(25.5 * T);
  const anvCy = Math.round(29.0 * T);
  drawGroundShadow(ctx, anvCx + 2, anvCy + 4, 11, 5, 0.3);
  pxRect(ctx, anvCx - 6, anvCy - 4, 12, 10, OAK_DEEP);
  pxRect(ctx, anvCx - 5, anvCy - 3, 10, 8, OAK_MID);
  pxRect(ctx, anvCx - 5, anvCy + 1, 10, 1, GOLD_MID);
  pxRect(ctx, anvCx - 11, anvCy - 11, 22, 7, STONE_OUT);
  pxRect(ctx, anvCx - 10, anvCy - 10, 17, 5, '#475569');
  pxRect(ctx, anvCx + 5, anvCy - 10, 6, 3, '#e2e8f0');
  pxRect(ctx, anvCx - 5, anvCy - 11, 7, 2, '#fb923c'); // Glowing heated blade bar on anvil face

  // 2. Weathered Stone Quench Water Trough with Foam Shimmer (26.7*T, 28.4*T)
  const trX = Math.round(26.6 * T);
  const trY = Math.round(28.3 * T);
  drawGroundShadow(ctx, trX + 11, trY + 12, 11, 4, 0.28);
  pxRect(ctx, trX, trY, 22, 13, STONE_OUT);
  pxRect(ctx, trX + 1, trY + 1, 20, 11, FORGE_LIT);
  pxRect(ctx, trX + 3, trY + 3, 16, 6, '#1d5a91');
  pxRect(ctx, trX + 5, trY + 4, 12, 3, '#38bdf8');
  pxRect(ctx, trX + 8, trY + 5, 5, 1, '#e0f2fe');

  // 3. Iron-Bound Steel Tool & Ingot Chest (26.8*T, 29.7*T)
  const scX = Math.round(26.7 * T);
  const scY = Math.round(29.7 * T);
  drawGroundShadow(ctx, scX + 9, scY + 10, 9, 3, 0.26);
  pxRect(ctx, scX, scY, 17, 10, STONE_OUT);
  pxRect(ctx, scX + 1, scY + 1, 15, 8, '#475569');
  pxRect(ctx, scX + 2, scY + 2, 13, 3, '#64748b');
  pxRect(ctx, scX + 7, scY + 4, 3, 3, GOLD_HI);
}

// ═══════════════════════════════════════════════════════════════
// 2. GRIFFIN TAVERN (NE WARD — COZY MEDIEVAL TUDOR INN & STABLES)
// ═══════════════════════════════════════════════════════════════

/** Burnished terracotta clay-tile roof with smooth copper-terracotta ridge coping. */
function drawTerracottaShingleRoof(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  pxRect(ctx, x - 2, y, w + 4, h + 2, STONE_OUT);
  pxRect(ctx, x, y + 2, w, h - 2, '#a54822');
  pxRect(ctx, x + 2, y + 3, Math.floor(w * 0.56), h - 5, '#c86335');
  pxRect(ctx, x + Math.floor(w * 0.72), y + 3, Math.floor(w * 0.28) - 2, h - 5, '#782f14');

  for (let row = 0; row * 5 < h - 5; row++) {
    const sy = y + 4 + row * 5;
    pxRect(ctx, x + 1, sy + 3, w - 2, 1, '#4d1c0b');
    const stagger = (row % 2) * 4;
    for (let sx = x + 3 + stagger; sx < x + w - 5; sx += 8) {
      pxRect(ctx, sx, sy, 3, 1, sx < x + w * 0.56 ? '#df8352' : '#b8582e');
      pxRect(ctx, sx + 1, sy + 2, 2, 2, '#63240f');
    }
  }

  // Smooth curved terracotta-and-copper barrel ridge coping (no jagged spikes)
  pxRect(ctx, x + 4, y - 1, w - 8, 5, STONE_OUT);
  pxRect(ctx, x + 5, y, w - 10, 3, '#c86d3b');
  pxRect(ctx, x + 6, y, w - 12, 1, '#e8a878');
  for (let sx = x + 14; sx < x + w - 10; sx += 10) {
    pxRect(ctx, sx, y, 1, 3, '#7c3217');
  }

  // Dark carved-oak fascia trim & 4px under-eave cast shadow
  pxRect(ctx, x - 1, y + h, w + 2, 2, OAK_DEEP);
  pxRect(ctx, x, y + h, w, 1, OAK_LIT);
  pxRect(ctx, x - 1, y + h + 2, w + 2, 4, 'rgba(28, 22, 18, 0.42)');
}

/** Staggered warm rustic fieldstone & sandstone masonry for tavern ground wall. */
function drawWarmRusticStoneWall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number
): void {
  pxRect(ctx, x, y, w, h, '#5e5041');
  const rowH = 6;
  const tones = ['#c9b596', '#bca584', '#ae9675', '#d6c5a9', '#9c8566'] as const;
  for (let ry = 0; ry < h - 4; ry += rowH) {
    const bh = Math.min(rowH - 1, h - 4 - ry);
    if (bh <= 0) break;
    const rowIdx = Math.floor(ry / rowH);
    const stagger = (rowIdx % 2) * 5;
    for (let rx = -stagger; rx < w; rx += 11) {
      const bx0 = Math.max(0, rx);
      const bx1 = Math.min(w, rx + 10);
      const bw = bx1 - bx0;
      if (bw <= 0) continue;
      const hv = hash2(rx + seed, ry + rowIdx * 7);
      pxRect(ctx, x + bx0, y + ry, bw, bh, tones[hv % tones.length]);
      if (bh >= 3 && hv % 2 === 0) {
        pxRect(ctx, x + bx0, y + ry, bw, 1, '#e5d8c0');
      }
    }
  }
  pxRect(ctx, x, y + h - 5, w, 5, '#6b5b49');
  pxRect(ctx, x, y + h - 5, w, 1, '#9c8566');
}

export function drawGriffinTavernDistrict(ctx: CanvasRenderingContext2D): void {
  const s = KINGDOM_STRUCTURES.medieval_tavern;
  const px = s.x * T;
  const py = s.y * T;
  const W = s.w * T; // 224px
  const H = s.h * T; // 208px
  const signCx = Math.round((79 + 81) * T * 0.5);

  drawCastShadowRect(ctx, px + 6, py + 24, W - 12, H - 24, 8, 6, 0.34);

  // ── 1. Organic Dirt-and-Straw Horse Paddock Base (cleanly meeting East Terrace) ──
  const padX = Math.round(86.9 * T);
  const padY = Math.round(24.5 * T);
  const padW = Math.round(3.6 * T);
  const padH = Math.round(4.1 * T);
  pxRect(ctx, padX + 2, padY + 2, padW - 4, padH - 4, '#8d6b3f');
  for (let pyOff = 4; pyOff < padH - 4; pyOff += 6) {
    for (let pxOff = 4; pxOff < padW - 4; pxOff += 7) {
      const hv = hash2(pxOff + 87, pyOff + 25);
      pxRect(
        ctx,
        padX + pxOff,
        padY + pyOff,
        4 + (hv % 3),
        3,
        hv % 3 === 0 ? '#a6814e' : hv % 2 === 0 ? '#bfa06a' : '#7b5b33'
      );
      if (hv % 4 === 0) pxRect(ctx, padX + pxOff + 1, padY + pyOff + 1, 3, 1, '#eab308');
    }
  }

  // ── 2. Symmetric Front Flagstone Beer Garden Terraces with Carved Oak Railings ──
  const drawBeerTerrace = (tx: number, ty: number, tw: number, th: number, side: 'left' | 'right') => {
    drawFlagstoneApron(ctx, tx, ty, tw, th);
    // Low oak railing along south front & outer edge, open facing center cobble court
    pxRect(ctx, tx, ty + th - 5, tw, 2, OAK_DARK);
    pxRect(ctx, tx + 1, ty + th - 4, tw - 2, 1, OAK_LIT);
    pxRect(ctx, tx, ty + th - 2, tw, 2, OAK_DEEP);
    const outerX = side === 'left' ? tx : tx + tw - 4;
    pxRect(ctx, outerX, ty + 4, 4, th - 6, OAK_DEEP);
    pxRect(ctx, outerX + 1, ty + 4, 2, th - 8, OAK_MID);
    for (let fx = tx + 2; fx <= tx + tw - 6; fx += 18) {
      pxRect(ctx, fx, ty + th - 8, 5, 8, OAK_DEEP);
      pxRect(ctx, fx + 1, ty + th - 7, 3, 6, OAK_LIT);
      pxRect(ctx, fx + 1, ty + th - 8, 3, 1, GOLD_MID);
    }
    const postX = side === 'left' ? tx : tx + tw - 5;
    pxRect(ctx, postX, ty + 2, 5, 7, OAK_DEEP);
    pxRect(ctx, postX + 1, ty + 3, 3, 5, OAK_LIT);
  };
  const wTerrX = Math.round(71.2 * T);
  const wTerrY = Math.round(28.4 * T);
  const eTerrX = Math.round(84.0 * T);
  const eTerrY = Math.round(28.4 * T);
  const terrW = Math.round(4.6 * T);
  const terrH = Math.round(3.7 * T);
  drawBeerTerrace(wTerrX, wTerrY, terrW, terrH, 'left');
  drawBeerTerrace(eTerrX, eTerrY, terrW, terrH, 'right');

  // ── 3. Warm Rustic Fieldstone Ground Floor + Precision Half-Timbered Upper Jetty ──
  const wallY = py + 84;
  const wallH = H - 84;
  const midY = wallY + 52;
  pxRect(ctx, px + 6, wallY, W - 12, wallH, STONE_OUT);
  // Upper parchment plaster jetty
  pxRect(ctx, px + 8, wallY + 2, W - 16, midY - wallY, '#f3ead7');
  // Warm rustic stone ground wall + sturdy dark-oak corner & pier posts
  drawWarmRusticStoneWall(ctx, px + 8, midY + 7, W - 16, py + H - midY - 9, 31);
  for (const postX of [px + 8, px + W - 14]) {
    pxRect(ctx, postX, midY + 6, 6, py + H - midY - 8, OAK_DEEP);
    pxRect(ctx, postX + 1, midY + 6, 3, py + H - midY - 9, OAK_MID);
  }
  // Overhanging timber jetty beam with corbels + under-jetty cast shadow
  pxRect(ctx, px + 5, midY, W - 10, 7, STONE_OUT);
  pxRect(ctx, px + 6, midY + 1, W - 12, 5, OAK_DARK);
  pxRect(ctx, px + 8, midY + 2, W - 16, 2, OAK_LIT);
  for (let cx = px + 16; cx < px + W - 18; cx += 28) {
    pxRect(ctx, cx, midY + 6, 4, 4, OAK_DEEP);
  }
  pxRect(ctx, px + 8, midY + 7, W - 16, 3, 'rgba(28, 22, 18, 0.34)');

  // Precision Half-Timbered Tudor Framing (zero diagonals crossing windows!)
  pxRect(ctx, px + 8, wallY + 6, W - 16, 4, OAK_DEEP);
  pxRect(ctx, px + 8, wallY + 7, W - 16, 2, OAK_MID);
  pxRect(ctx, px + 8, midY - 8, W - 16, 4, OAK_DEEP);
  pxRect(ctx, px + 8, midY - 7, W - 16, 2, OAK_MID);
  for (const bx of [px + 8, px + 18, px + 50, px + 80, px + W - 84, px + W - 54, px + W - 22, px + W - 14]) {
    pxRect(ctx, bx, wallY + 2, 5, midY - wallY - 2, OAK_DEEP);
    pxRect(ctx, bx + 1, wallY + 3, 2, midY - wallY - 4, OAK_MID);
  }
  // Short upper corner braces confined strictly to narrow bays beside windows
  for (const [x0, y0, x1, y1] of [
    [px + 13, wallY + 14, px + 18, wallY + 9],
    [px + 54, wallY + 9, px + 60, wallY + 15],
    [px + W - 55, wallY + 9, px + W - 61, wallY + 15],
    [px + W - 15, wallY + 14, px + W - 20, wallY + 9],
  ] as const) {
    drawPixelLine(ctx, x0, y0, x1, y1, OAK_DARK, 2);
  }

  // ── 4. Burnished Terracotta Shingle Roof + 3 Pointed Gabled Dormers + Brick Chimney ──
  drawTerracottaShingleRoof(ctx, px + 2, py + 4, W - 4, 80);
  for (const dx of [px + 26, px + Math.floor(W / 2) - 16, px + W - 58]) {
    // Timber-framed attic dormer walls
    pxRect(ctx, dx, py + 30, 32, 32, STONE_OUT);
    pxRect(ctx, dx + 2, py + 32, 28, 28, '#f3ead7');
    pxRect(ctx, dx + 2, py + 32, 3, 28, OAK_DARK);
    pxRect(ctx, dx + 27, py + 32, 3, 28, OAK_DARK);
    // Pointed 1px-stepped triangular gable roof + gold finial
    const gCx = dx + 16;
    const gTop = py + 17;
    for (let r = 0; r < 14; r++) {
      const hw = Math.max(2, Math.round(((r + 1) / 14) * 19));
      pxRect(ctx, gCx - hw, gTop + r, hw * 2, 1, OAK_DEEP);
      if (hw > 3) {
        pxRect(ctx, gCx - hw + 2, gTop + r, hw - 2, 1, '#c86335');
        pxRect(ctx, gCx, gTop + r, hw - 2, 1, '#9f4723');
      }
    }
    pxRect(ctx, gCx - 1, gTop - 3, 2, 3, GOLD_HI);
    drawMullionedWindow(ctx, dx + 8, py + 38, 16, 14, '#fde047', OAK_DEEP);
  }
  // Compact textured brick-and-soot chimney cleanly nestled on East roof (no stray block)
  const chimX = Math.round(84.2 * T);
  const chimY = Math.round(14.8 * T);
  pxRect(ctx, chimX, chimY, 18, 30, STONE_OUT);
  pxRect(ctx, chimX + 2, chimY + 2, 14, 26, '#401c12');
  for (let row = 0; row * 4 < 24; row++) {
    const by = chimY + 3 + row * 4;
    const off = (row % 2) * 3;
    for (let bx = chimX + 2 - off; bx < chimX + 16; bx += 7) {
      const sx = Math.max(chimX + 2, bx);
      const ex = Math.min(chimX + 16, bx + 6);
      const bw = ex - sx;
      if (bw <= 0) continue;
      const hv = hash2(row * 11 + 5, bx + 19);
      const col = sx > chimX + 10 ? '#732e1a' : hv % 2 === 0 ? '#b85a36' : '#9f4723';
      pxRect(ctx, sx, by, bw, 3, col);
    }
  }
  pxRect(ctx, chimX + 5, chimY + 2, 8, 9, 'rgba(32, 24, 20, 0.28)');
  pxRect(ctx, chimX - 2, chimY - 2, 22, 5, STONE_OUT);
  pxRect(ctx, chimX - 1, chimY - 1, 20, 3, STONE_LIT);
  pxRect(ctx, chimX + 4, chimY - 5, 4, 3, '#732e1a');
  pxRect(ctx, chimX + 10, chimY - 5, 4, 3, '#732e1a');

  // ── 5. Glowing Mullioned Windows & Lush Overflowing Flower Boxes ──
  for (const [wx, wy, ww] of [
    [px + 26, wallY + 12, 20],
    [px + W - 46, wallY + 12, 20],
    [px + 26, midY + 17, 22],
    [px + W - 48, midY + 17, 22],
  ] as const) {
    drawMullionedWindow(ctx, wx, wy, ww, 20, '#fde047', OAK_DARK);
    pxRect(ctx, wx - 2, wy + 20, ww + 4, 5, OAK_DEEP);
    pxRect(ctx, wx - 1, wy + 21, ww + 2, 3, OAK_MID);
    pxRect(ctx, wx - 1, wy + 19, ww + 2, 2, '#166534');
    pxRect(ctx, wx + 1, wy + 18, 4, 3, '#e11d48');
    pxRect(ctx, wx + 7, wy + 17, 4, 3, '#fbbf24');
    pxRect(ctx, wx + 13, wy + 18, 4, 3, '#f43f5e');
    if (ww > 20) pxRect(ctx, wx + 18, wy + 19, 3, 2, '#fbbf24');
  }

  // ── 6. Winged Golden Griffin Plaque under Timber Gable + Floral Juliet Balcony ──
  pxRect(ctx, signCx - 22, wallY + 2, 44, 5, OAK_DEEP);
  pxRect(ctx, signCx - 20, wallY + 3, 40, 3, '#9f4723');
  pxRect(ctx, signCx - 17, wallY + 7, 34, 24, STONE_OUT);
  pxRect(ctx, signCx - 11, wallY + 31, 22, 3, STONE_OUT);
  pxRect(ctx, signCx - 5, wallY + 34, 10, 2, STONE_OUT);
  pxRect(ctx, signCx - 15, wallY + 9, 30, 20, GOLD_MID);
  pxRect(ctx, signCx - 13, wallY + 11, 26, 17, '#26140b');
  pxRect(ctx, signCx - 7, wallY + 29, 14, 3, GOLD_DARK);
  // Crisp 1px pixel-art Winged Golden Griffin silhouette inside shield
  pxRect(ctx, signCx - 11, wallY + 13, 8, 2, GOLD_HI);
  pxRect(ctx, signCx - 9, wallY + 15, 7, 3, GOLD_MID);
  pxRect(ctx, signCx + 3, wallY + 13, 8, 2, GOLD_HI);
  pxRect(ctx, signCx + 2, wallY + 15, 7, 3, GOLD_MID);
  pxRect(ctx, signCx - 3, wallY + 12, 6, 4, '#fef08a'); // Eagle crest & hooked beak
  pxRect(ctx, signCx + 3, wallY + 13, 2, 2, GOLD_HI);
  pxRect(ctx, signCx - 4, wallY + 17, 8, 6, GOLD_HI); // Lion torso
  pxRect(ctx, signCx - 6, wallY + 23, 3, 3, GOLD_MID); // Foreclaws
  pxRect(ctx, signCx + 3, wallY + 23, 3, 3, GOLD_MID);
  pxRect(ctx, signCx - 1, wallY + 23, 2, 5, GOLD_DARK); // Tail

  // Enriched Juliet Balcony with carved balusters & 3 flower boxes
  pxRect(ctx, signCx - 26, midY - 9, 52, 11, STONE_OUT);
  pxRect(ctx, signCx - 24, midY - 7, 48, 7, OAK_MID);
  for (let rx = signCx - 20; rx <= signCx + 20; rx += 5) {
    pxRect(ctx, rx, midY - 8, 2, 9, OAK_DEEP);
  }
  for (const [fx, fc] of [
    [signCx - 21, '#e11d48'],
    [signCx - 4, '#fbbf24'],
    [signCx + 13, '#e11d48'],
  ] as const) {
    pxRect(ctx, fx, midY - 7, 8, 4, '#166534');
    pxRect(ctx, fx + 1, midY - 8, 3, 2, fc);
    pxRect(ctx, fx + 5, midY - 8, 2, 2, '#fde047');
  }

  // ── 7. Timber Porch Awning, Arched Iron-Strapped Portal, Flanking Lanterns & Ale Sign ──
  drawWallBaseAmbientShadow(ctx, px + 6, py + H, W - 12, signCx, 44);
  drawRecessedGothicPortal(ctx, signCx, (KINGDOM_BUILDING_DOORS.tavern.y + 1) * T, 42, 38, {
    crestColor: '#b45309',
    oakTone: 'warm',
  });
  for (const bandY of [py + H - 24, py + H - 12]) {
    pxRect(ctx, signCx - 14, bandY, 11, 2, '#1e293b');
    pxRect(ctx, signCx + 3, bandY, 11, 2, '#1e293b');
    pxRect(ctx, signCx - 6, bandY - 2, 2, 2, GOLD_HI);
    pxRect(ctx, signCx + 4, bandY - 2, 2, 2, GOLD_HI);
  }
  // Projecting sloped timber porch awning & stout side posts
  for (const postX of [signCx - 27, signCx + 23]) {
    pxRect(ctx, postX, midY + 18, 4, 24, OAK_DEEP);
    pxRect(ctx, postX + 1, midY + 19, 2, 22, OAK_MID);
  }
  pxRect(ctx, signCx - 30, midY + 11, 60, 12, STONE_OUT);
  pxRect(ctx, signCx - 28, midY + 12, 56, 9, '#9f4723');
  pxRect(ctx, signCx - 26, midY + 13, 36, 4, '#c86335');
  pxRect(ctx, signCx - 28, midY + 21, 56, 2, OAK_LIT);
  // Twin hanging lanterns on awning outer piers
  for (const lx of [78.3 * T, 81.7 * T]) {
    pxRect(ctx, lx - 1, 27.1 * T, 2, 6, '#1e293b');
    pxRect(ctx, lx - 3, 27.5 * T, 6, 7, STONE_OUT);
    pxRect(ctx, lx - 2, 27.5 * T + 1, 4, 5, GOLD_HI);
  }
  // Side-bracket hanging tavern signboard painted with foamy golden ale mug
  const sbX = Math.round(81.9 * T);
  const sbY = Math.round(26.6 * T);
  pxRect(ctx, sbX - 4, sbY - 2, 14, 2, '#1e293b');
  pxRect(ctx, sbX, sbY, 13, 14, STONE_OUT);
  pxRect(ctx, sbX + 1, sbY + 1, 11, 12, '#3b2110');
  pxRect(ctx, sbX + 3, sbY + 5, 6, 6, GOLD_MID);
  pxRect(ctx, sbX + 9, sbY + 6, 2, 4, GOLD_HI);
  pxRect(ctx, sbX + 3, sbY + 3, 6, 2, '#fffbeb');

  // ── 8. Beer Garden Oak Tables, Iron-Hooped Ale Keg Clusters & Warm Lantern Posts ──
  const drawBeerTable = (tx: number, ty: number) => {
    drawGroundShadow(ctx, tx + 14, ty + 14, 15, 6, 0.26);
    pxRect(ctx, tx + 2, ty + 1, 24, 4, OAK_DEEP);
    pxRect(ctx, tx + 3, ty + 2, 22, 2, OAK_MID);
    pxRect(ctx, tx, ty + 6, 28, 11, STONE_OUT);
    pxRect(ctx, tx + 1, ty + 7, 26, 9, OAK_LIT);
    pxRect(ctx, tx + 2, ty + 18, 24, 4, OAK_DEEP);
    pxRect(ctx, tx + 3, ty + 19, 22, 2, OAK_MID);
    // Frothy ale mugs & roast platter
    for (const mx of [tx + 5, tx + 19]) {
      pxRect(ctx, mx, ty + 9, 4, 5, GOLD_DARK);
      pxRect(ctx, mx, ty + 8, 4, 2, STONE_HI);
    }
    pxRect(ctx, tx + 11, ty + 9, 6, 4, STONE_LIT);
    pxRect(ctx, tx + 12, ty + 10, 4, 2, '#92400e');
  };
  drawBeerTable(Math.round(72.1 * T), Math.round(29.6 * T));
  drawBeerTable(Math.round(84.9 * T), Math.round(29.6 * T));
  drawWoodenCrate(ctx, Math.round(71.8 * T), Math.round(28.6 * T), 12, 10);

  // Ale keg clusters tucked flush against left & right tavern ground walls
  for (const [kx, ky] of [
    [73.1 * T, 27.9 * T],
    [73.9 * T, 28.0 * T],
    [84.9 * T, 27.9 * T],
    [85.7 * T, 28.0 * T],
  ] as const) {
    const rx = Math.round(kx);
    const ry = Math.round(ky);
    drawGroundShadow(ctx, rx + 5, ry + 11, 6, 3, 0.25);
    pxRect(ctx, rx, ry, 10, 12, STONE_OUT);
    pxRect(ctx, rx + 1, ry + 1, 8, 10, OAK_MID);
    pxRect(ctx, rx + 2, ry + 2, 3, 8, OAK_LIT);
    pxRect(ctx, rx + 1, ry + 3, 8, 1, '#475569');
    pxRect(ctx, rx + 1, ry + 8, 8, 1, '#475569');
    pxRect(ctx, rx + 4, ry + 6, 2, 2, GOLD_HI);
  }

  for (const [lx, ly] of [
    [75.3, 29.0],
    [84.4, 29.0],
  ] as const) {
    const cx = Math.round(lx * T);
    const cy = Math.round(ly * T);
    pxRect(ctx, cx - 1, cy - 12, 2, 13, OAK_DEEP);
    pxRect(ctx, cx - 3, cy - 15, 6, 5, STONE_OUT);
    pxRect(ctx, cx - 2, cy - 14, 4, 3, GOLD_HI);
  }

  // ── 9. Complete 2.5D Open Horse Stables (Chestnut & White Steeds) + Hay Yard ──
  const stX = Math.round(87.1 * T);
  const stY = Math.round(19.2 * T);
  const stW = Math.round(3.2 * T);
  const stH = Math.round(6.2 * T);
  drawCastShadowRect(ctx, stX + 2, stY + 14, stW - 4, stH - 14, 5, 4, 0.3);
  pxRect(ctx, stX, stY + 24, stW, stH - 24, STONE_OUT);
  pxRect(ctx, stX + 2, stY + 26, stW - 4, stH - 26, OAK_DARK);
  pxRect(ctx, stX + 2, stY + 26, 4, stH - 26, OAK_MID);
  pxRect(ctx, stX + stW - 6, stY + 26, 4, stH - 26, OAK_MID);

  const drawStallHorseAndDoor = (hy: number, isChestnut: boolean) => {
    // Deep sheltered stall void
    pxRect(ctx, stX + 6, hy, stW - 12, 26, '#1c0f08');
    // Sharp 1px Horse Head & Neck leaning out over Dutch half-door
    const hx = stX + 12;
    const coatOut = STONE_OUT;
    const coatDark = isChestnut ? '#78350f' : '#94a3b8';
    const coatMid = isChestnut ? '#9a3412' : '#e2e8f0';
    const coatLit = isChestnut ? '#c2410c' : '#ffffff';
    const mane = isChestnut ? '#2d1609' : '#fef08a';
    // Neck & shoulder silhouette
    pxRect(ctx, hx, hy + 7, 13, 10, coatOut);
    pxRect(ctx, hx + 1, hy + 8, 11, 8, coatMid);
    pxRect(ctx, hx + 1, hy + 8, 3, 7, mane); // Flowing mane on left of neck
    // Ears
    pxRect(ctx, hx + 3, hy + 1, 3, 4, coatOut);
    pxRect(ctx, hx + 4, hy + 2, 1, 2, coatLit);
    pxRect(ctx, hx + 7, hy + 1, 3, 4, coatOut);
    pxRect(ctx, hx + 8, hy + 2, 1, 2, coatLit);
    // Elongated muzzle & bridle
    pxRect(ctx, hx + 3, hy + 4, 15, 8, coatOut);
    pxRect(ctx, hx + 4, hy + 5, 13, 6, coatLit);
    pxRect(ctx, hx + 9, hy + 7, 8, 4, coatDark);
    pxRect(ctx, hx + 14, hy + 6, 4, 4, isChestnut ? '#7c2d12' : '#fed7aa');
    pxRect(ctx, hx + 6, hy + 6, 2, 2, '#0f172a'); // Expressive eye
    pxRect(ctx, hx + 7, hy + 5, 5, 1, isChestnut ? '#fef3c7' : '#cbd5e1'); // Forehead blaze
    pxRect(ctx, hx + 12, hy + 5, 2, 5, isChestnut ? '#451a03' : '#dc2626'); // Bridle strap + brass bit
    pxRect(ctx, hx + 13, hy + 9, 2, 1, GOLD_HI);

    // Lower wooden Dutch Half-Door with X-brace & iron hinges
    const dy = hy + 15;
    pxRect(ctx, stX + 5, dy, stW - 10, 12, STONE_OUT);
    pxRect(ctx, stX + 6, dy + 1, stW - 12, 10, OAK_MID);
    pxRect(ctx, stX + 6, dy + 1, stW - 12, 2, OAK_LIT);
    for (let sx = stX + 10; sx < stX + stW - 8; sx += 5) {
      pxRect(ctx, sx, dy + 3, 1, 7, OAK_DEEP);
    }
    pxRect(ctx, stX + 6, dy + 3, 4, 2, '#475569');
    pxRect(ctx, stX + 6, dy + 8, 4, 2, '#475569');
    pxRect(ctx, stX + stW - 9, dy + 5, 2, 2, GOLD_HI);
  };
  drawStallHorseAndDoor(stY + 29, true);
  drawStallHorseAndDoor(stY + 60, false);

  drawTerracottaShingleRoof(ctx, stX - 2, stY, stW + 4, 26);

  // Stable Yard Props inside dirt-straw paddock (clear of (87, 27) prop barrel!)
  // 1. Timber Hay Trough brimming with golden straw (87.8*T, 25.4*T)
  const trX = Math.round(87.9 * T);
  const trY = Math.round(25.4 * T);
  drawGroundShadow(ctx, trX + 12, trY + 10, 12, 3, 0.25);
  pxRect(ctx, trX, trY + 1, 24, 9, STONE_OUT);
  pxRect(ctx, trX + 1, trY + 2, 22, 7, OAK_MID);
  pxRect(ctx, trX + 2, trY, 20, 4, '#eab308');
  pxRect(ctx, trX + 4, trY + 1, 16, 2, '#fef08a');
  // 2. Iron-Banded Oak Water Bucket (88.2*T, 26.6*T)
  const bkX = Math.round(88.2 * T);
  const bkY = Math.round(26.6 * T);
  drawGroundShadow(ctx, bkX + 5, bkY + 9, 5, 2, 0.24);
  pxRect(ctx, bkX, bkY, 10, 10, STONE_OUT);
  pxRect(ctx, bkX + 1, bkY + 1, 8, 8, OAK_MID);
  pxRect(ctx, bkX + 2, bkY + 2, 6, 3, '#38bdf8');
  pxRect(ctx, bkX + 1, bkY + 6, 8, 1, '#475569');
  // 3. Tied Golden Hay Bale Stack (89.1*T, 26.1*T)
  const hbX = Math.round(89.1 * T);
  const hbY = Math.round(26.1 * T);
  drawGroundShadow(ctx, hbX + 7, hbY + 13, 7, 3, 0.25);
  pxRect(ctx, hbX, hbY, 13, 13, STONE_OUT);
  pxRect(ctx, hbX + 1, hbY + 1, 11, 3, '#facc15');
  pxRect(ctx, hbX + 1, hbY + 4, 8, 8, '#d97706');
  pxRect(ctx, hbX + 9, hbY + 4, 3, 8, '#92400e');
  pxRect(ctx, hbX + 1, hbY + 6, 11, 1, '#5c3a1a');
  pxRect(ctx, hbX + 1, hbY + 10, 11, 1, '#5c3a1a');
  // 4. Horse Hitching Post & Rope (88.6*T, 27.6*T)
  const hpX = Math.round(88.6 * T);
  const hpY = Math.round(27.6 * T);
  drawGroundShadow(ctx, hpX + 8, hpY + 8, 8, 2, 0.24);
  pxRect(ctx, hpX, hpY, 4, 9, OAK_DEEP);
  pxRect(ctx, hpX + 13, hpY, 4, 9, OAK_DEEP);
  pxRect(ctx, hpX, hpY + 2, 17, 3, OAK_MID);
  pxRect(ctx, hpX + 1, hpY + 2, 15, 1, OAK_LIT);
  pxRect(ctx, hpX + 7, hpY + 5, 2, 4, '#d6c5a9');
}

// ═══════════════════════════════════════════════════════════════
// 3. MAGE TOWER (MID-WEST HILL — WARM TRAVERTINE ASTRAL OBSERVATORY)
// ═══════════════════════════════════════════════════════════════
// 3. MAGE TOWER (MID-WEST HILL — TOWERING ARCANE SANCTUM & GARDEN)
// ═══════════════════════════════════════════════════════════════

const ARC_OUT = '#1d1c29';
const ARC_HI = '#b8c0cf';
const ARC_LIT = '#9aa4b6';
const ARC_MID = '#7b8599';
const ARC_SHADE = '#5b6478';
const ARC_DARK = '#3f4759';

/** Curved 3/4 weathered slate-grey ashlar drum with subtle running-bond stone variation. */
function drawWeatheredSlateDrum(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  pxRect(ctx, x, y, w, h, ARC_OUT);
  const rowH = 9;
  for (let row = 0; row * rowH < h - 2; row++) {
    const sy = y + 2 + row * rowH;
    const bh = Math.min(rowH - 1, y + h - sy - 2);
    if (bh <= 0) break;
    const stagger = (row % 2) * 7;
    for (let bx = x + 2 - stagger; bx < x + w - 2; bx += 14) {
      const sx = Math.max(x + 2, bx);
      const ex = Math.min(x + w - 2, bx + 13);
      const bw = ex - sx;
      if (bw <= 0) continue;
      const relX = (sx + bw * 0.5 - x) / w;
      const hv = hash2(row * 29 + 5, bx + 41);
      const baseTone =
        relX < 0.24
          ? hv % 2 === 0
            ? ARC_HI
            : ARC_LIT
          : relX < 0.58
            ? hv % 3 === 0
              ? ARC_LIT
              : ARC_MID
            : relX < 0.8
              ? hv % 2 === 0
                ? ARC_MID
                : ARC_SHADE
              : hv % 2 === 0
                ? ARC_SHADE
                : ARC_DARK;
      pxRect(ctx, sx, sy, bw, bh, baseTone);
      if (relX < 0.65 && hv % 2 === 0) {
        pxRect(ctx, sx, sy, bw, 1, ARC_HI);
      }
      pxRect(ctx, sx, sy + bh, bw, 1, ARC_DARK);
      if (ex < x + w - 2) {
        pxRect(ctx, ex, sy, 1, bh, ARC_DARK);
      }
    }
  }
}

/** 1px-stepped indigo-slate conical spire with scalloped tiles, gold meridian ribs & dormer. */
function drawMageIndigoSpire(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  baseW: number,
  height: number
): void {
  const half = Math.floor(baseW / 2);
  for (let row = 0; row < height; row++) {
    const t = row / Math.max(1, height - 1);
    const hw = Math.max(1, Math.round(t * half));
    const y = topY + row;
    pxRect(ctx, cx - hw - 1, y, hw * 2 + 2, 1, ARC_OUT);
    pxRect(ctx, cx - hw, y, Math.max(1, Math.floor(hw * 0.72)), 1, '#4b589c');
    pxRect(ctx, cx - Math.floor(hw * 0.28), y, Math.max(1, Math.ceil(hw * 0.75)), 1, '#343f7a');
    pxRect(ctx, cx + Math.floor(hw * 0.44), y, Math.max(1, Math.ceil(hw * 0.56)), 1, '#222a57');
    pxRect(ctx, cx + Math.floor(hw * 0.78), y, Math.max(1, Math.ceil(hw * 0.22)), 1, '#151b3b');

    if (row > 5 && row % 6 === 0 && hw > 4) {
      pxRect(ctx, cx - hw + 1, y, hw * 2 - 2, 1, '#151b3b');
      const offset = ((row / 6) % 2) * 3;
      for (let sx = cx - hw + 2 + offset; sx < cx + hw - 2; sx += 6) {
        pxRect(ctx, sx, y - 2, 2, 1, sx < cx ? '#6e7cc7' : '#3d4aa0');
      }
    }
    // Curved gilded meridian ribs flanking cone slope (no flat + cross)
    if (row > 8 && hw >= 6) {
      const ribL = Math.round(hw * 0.46);
      const ribR = Math.round(hw * 0.48);
      pxRect(ctx, cx - ribL, y, 2, 1, row % 3 === 0 ? GOLD_HI : GOLD_MID);
      pxRect(ctx, cx + ribR - 1, y, 2, 1, GOLD_DARK);
      pxRect(ctx, cx, y, 1, 1, GOLD_MID);
    }
  }

  // Engraved gold star & crescent-moon eave trim along cone rim
  pxRect(ctx, cx - half - 1, topY + height, baseW + 2, 4, ARC_OUT);
  pxRect(ctx, cx - half, topY + height + 1, baseW, 2, GOLD_MID);
  for (let gx = cx - half + 8; gx < cx + half - 6; gx += 12) {
    pxRect(ctx, gx, topY + height, 3, 3, GOLD_HI);
    pxRect(ctx, gx + 5, topY + height + 1, 2, 2, '#c084fc');
  }

  // Pointed spire dormer lancet on lower-left roof flank
  const dX = cx - 26;
  const dY = topY + Math.floor(height * 0.46);
  pxRect(ctx, dX, dY + 8, 16, 18, ARC_OUT);
  pxRect(ctx, dX + 2, dY + 10, 12, 14, ARC_LIT);
  for (let r = 0; r < 9; r++) {
    const dhw = Math.max(1, Math.round((r / 8) * 9));
    pxRect(ctx, dX + 8 - dhw - 1, dY + r, dhw * 2 + 2, 1, ARC_OUT);
    pxRect(ctx, dX + 8 - dhw, dY + r, dhw * 2, 1, dhw < 4 ? '#4b589c' : '#222a57');
  }
  pxRect(ctx, dX + 7, dY - 4, 2, 4, GOLD_HI);
  drawGothicArchWindow(ctx, dX + 4, dY + 11, 8, 11, '#c084fc', '#fdf4ff');

  // Sculpted antique-brass astral spire cradle at cone apex (crystal hovers cleanly above)
  pxRect(ctx, cx - 2, topY - 10, 4, 11, ARC_OUT);
  pxRect(ctx, cx - 1, topY - 9, 2, 9, GOLD_MID);
  pxRect(ctx, cx - 5, topY - 8, 10, 2, GOLD_HI);
}

/** 1px-outlined 3D faceted amethyst crystal cluster sprouting from a mossy boulder. */
function drawAmethystCrystalCluster(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  flip = false
): void {
  drawGroundShadow(ctx, ox + 2, oy + 3, 10, 4, 0.3);
  // Mossy slate base boulder
  drawPixelEllipse(ctx, ox, oy, 9, 5, ARC_OUT);
  drawPixelEllipse(ctx, ox, oy, 8, 4, ARC_SHADE);
  drawPixelEllipse(ctx, ox - 2, oy - 1, 5, 3, ARC_MID);
  pxRect(ctx, ox - 6, oy - 2, 5, 3, '#2f6f2e');
  pxRect(ctx, ox + 1, oy - 1, 5, 3, '#499842');

  const dir = flip ? -1 : 1;
  // Side secondary crystal shards
  pxRect(ctx, ox - 6 * dir - 2, oy - 11, 5, 11, '#240d3d');
  pxRect(ctx, ox - 6 * dir - 1, oy - 10, 3, 9, '#9333ea');
  pxRect(ctx, ox - 6 * dir - 1, oy - 9, 1, 6, '#e879f9');

  pxRect(ctx, ox + 4 * dir - 1, oy - 9, 5, 9, '#240d3d');
  pxRect(ctx, ox + 4 * dir, oy - 8, 3, 7, '#7e22ce');
  pxRect(ctx, ox + 4 * dir, oy - 7, 1, 5, '#c084fc');

  // Tall faceted main central amethyst crystal spire
  pxRect(ctx, ox - 2, oy - 17, 7, 16, '#240d3d');
  pxRect(ctx, ox - 1, oy - 18, 5, 2, '#240d3d');
  pxRect(ctx, ox, oy - 17, 3, 15, '#a855f7');
  pxRect(ctx, ox - 1, oy - 15, 2, 13, '#e879f9');
  pxRect(ctx, ox - 1, oy - 14, 1, 7, '#fdf4ff');
  pxRect(ctx, ox + 2, oy - 15, 2, 13, '#6b21a8');
}

/** Stepped voussoir stone arch arcane portal + moon/eye emblem + plated oak doors. */
function drawArcanePortal(ctx: CanvasRenderingContext2D, centerX: number, bottomY: number): void {
  const doorW = 40;
  const doorH = 42;
  const dx = Math.round(centerX - doorW / 2);
  const dy = Math.round(bottomY - doorH);

  // Outer stepped stone portal piers & semicircular arch voussoir stones
  pxRect(ctx, dx - 8, dy + 4, doorW + 16, doorH - 4, ARC_OUT);
  pxRect(ctx, dx - 5, dy - 4, doorW + 10, 12, ARC_OUT);
  pxRect(ctx, dx - 7, dy + 5, doorW + 14, doorH - 5, ARC_MID);
  pxRect(ctx, dx - 4, dy - 3, doorW + 8, 12, ARC_LIT);
  pxRect(ctx, dx - 5, dy + 6, doorW + 10, doorH - 6, ARC_SHADE);

  // Crisp 1px voussoir radial block notches
  for (const vx of [dx - 2, dx + 6, dx + doorW - 8, dx + doorW]) {
    pxRect(ctx, vx, dy - 2, 1, 6, ARC_DARK);
  }

  // Carved Golden Crescent Moon & Arcane Eye keystone crest above portal
  const kx = Math.round(centerX);
  pxRect(ctx, kx - 9, dy - 14, 18, 14, ARC_OUT);
  pxRect(ctx, kx - 8, dy - 13, 16, 12, '#343f7a');
  pxRect(ctx, kx - 6, dy - 11, 12, 8, GOLD_MID);
  pxRect(ctx, kx - 4, dy - 10, 8, 6, '#343f7a');
  pxRect(ctx, kx - 2, dy - 9, 4, 4, '#e879f9');
  pxRect(ctx, kx - 1, dy - 8, 2, 2, '#ffffff');
  pxRect(ctx, kx - 6, dy - 5, 12, 2, GOLD_HI);

  // Recessed iron-and-gold plated dark oak double doors
  pxRect(ctx, dx - 2, dy + 2, doorW + 4, doorH - 2, ARC_OUT);
  pxRect(ctx, dx, dy + 4, doorW, doorH - 4, '#1b1124');
  const halfW = Math.floor(doorW / 2) - 1;
  pxRect(ctx, dx + 2, dy + 6, halfW - 1, doorH - 6, OAK_DEEP);
  pxRect(ctx, dx + 3, dy + 7, halfW - 3, doorH - 8, OAK_DARK);
  pxRect(ctx, dx + halfW + 2, dy + 6, halfW - 1, doorH - 6, OAK_DEEP);
  pxRect(ctx, dx + halfW + 3, dy + 7, halfW - 3, doorH - 8, OAK_DARK);
  pxRect(ctx, dx + halfW + 1, dy + 5, 1, doorH - 5, ARC_OUT);

  // Ornate wrought-iron + gold arcane bands & glowing purple lock runes
  for (const sy of [dy + 14, dy + 28]) {
    pxRect(ctx, dx + 2, sy, doorW - 4, 2, '#334155');
    pxRect(ctx, dx + 3, sy, 8, 1, GOLD_MID);
    pxRect(ctx, dx + doorW - 11, sy, 8, 1, GOLD_MID);
  }
  pxRect(ctx, dx + halfW - 4, dy + 20, 3, 5, GOLD_HI);
  pxRect(ctx, dx + halfW + 2, dy + 20, 3, 5, GOLD_HI);
  pxRect(ctx, dx + halfW - 3, dy + 21, 1, 3, '#c084fc');
  pxRect(ctx, dx + halfW + 3, dy + 21, 1, 3, '#c084fc');

  // Stone threshold step
  pxRect(ctx, dx - 6, bottomY, doorW + 12, 3, ARC_HI);
  pxRect(ctx, dx - 5, bottomY + 3, doorW + 10, 1, ARC_SHADE);

  // Flanking Purple Crystal Brazier Torches (at cx-28 and cx+28, bottomY-28)
  for (const bx of [Math.round(centerX - 28), Math.round(centerX + 28)]) {
    pxRect(ctx, bx - 4, bottomY - 26, 8, 26, ARC_OUT);
    pxRect(ctx, bx - 3, bottomY - 25, 6, 24, ARC_MID);
    pxRect(ctx, bx - 5, bottomY - 29, 10, 5, '#334155');
    pxRect(ctx, bx - 3, bottomY - 34, 6, 6, '#9333ea');
    pxRect(ctx, bx - 2, bottomY - 33, 4, 4, '#e879f9');
  }
}

export function drawMageTowerDistrict(ctx: CanvasRenderingContext2D): void {
  const s = KINGDOM_STRUCTURES.mage_tower;
  const px = s.x * T; // 240
  const py = s.y * T; // 624
  const W = s.w * T; // 160
  const H = s.h * T; // 256
  const cx = px + Math.floor(W / 2); // 320

  // ── 1. Precise 3/4 Oval Ritual Rune Circle + 6 Symmetric Rune Obelisks (13.3*T, 47.8*T) ──
  const rcX = Math.round(13.3 * T);
  const rcY = Math.round(47.8 * T);
  drawGroundShadow(ctx, rcX + 2, rcY + 3, 27, 20, 0.25);
  drawPixelEllipse(ctx, rcX, rcY, 26, 19, ARC_OUT);
  drawPixelEllipse(ctx, rcX, rcY, 24, 17, ARC_MID);
  drawPixelEllipse(ctx, rcX, rcY - 1, 22, 15, ARC_HI);
  drawPixelEllipse(ctx, rcX, rcY, 19, 13, '#312e81');
  drawPixelEllipse(ctx, rcX, rcY, 17, 11, '#241845');
  drawPixelEllipse(ctx, rcX, rcY, 16, 10, GOLD_MID);
  drawPixelEllipse(ctx, rcX, rcY, 14, 9, '#1f163b');
  // Crisp 6-point purple-and-gold astral sigil inlaid inside oval floor
  drawPixelLine(ctx, rcX - 11, rcY, rcX + 11, rcY, '#9333ea', 1);
  drawPixelLine(ctx, rcX - 6, rcY - 7, rcX + 6, rcY + 7, '#a855f7', 1);
  drawPixelLine(ctx, rcX - 6, rcY + 7, rcX + 6, rcY - 7, '#a855f7', 1);
  pxRect(ctx, rcX - 3, rcY - 3, 6, 6, '#7e22ce');
  pxRect(ctx, rcX - 2, rcY - 2, 4, 4, '#e879f9');
  pxRect(ctx, rcX - 1, rcY - 1, 2, 2, GOLD_HI);

  // 6 symmetric carved stone rune obelisks sorted North -> South around oval perimeter
  const obelisks: Array<{ x: number; y: number; seed: number }> = [];
  for (let i = 0; i < 6; i++) {
    const ang = (i * Math.PI) / 3;
    obelisks.push({
      x: Math.round(rcX + Math.cos(ang) * 28),
      y: Math.round(rcY + Math.sin(ang) * 21),
      seed: i,
    });
  }
  obelisks.sort((a, b) => a.y - b.y);
  for (const ob of obelisks) {
    drawGroundShadow(ctx, ob.x + 2, ob.y + 2, 5, 2, 0.28);
    pxRect(ctx, ob.x - 4, ob.y - 12, 8, 13, ARC_OUT);
    pxRect(ctx, ob.x - 2, ob.y - 15, 4, 3, ARC_OUT);
    pxRect(ctx, ob.x - 3, ob.y - 11, 6, 11, ARC_MID);
    pxRect(ctx, ob.x - 2, ob.y - 13, 3, 13, ARC_HI);
    pxRect(ctx, ob.x - 1, ob.y - 10, 2, 2, GOLD_HI);
    pxRect(ctx, ob.x - 1, ob.y - 6, 3, 2, ob.seed % 2 === 0 ? '#e879f9' : '#38bdf8');
  }

  // ── 2. Organic Alchemy Herb & Mushroom Gardens + Wooden Potion Rack (Zero Circuit Boxes!) ──
  const drawOrganicHerbPatch = (hx: number, hy: number, hw: number, hh: number, seed: number) => {
    drawCastShadowRect(ctx, hx + 1, hy + 2, hw, hh, 3, 2, 0.22);
    // Low rustic split-rail oak fence border & rich soil bed
    pxRect(ctx, hx, hy, hw, hh, ARC_OUT);
    pxRect(ctx, hx + 1, hy + 1, hw - 2, hh - 2, OAK_MID);
    pxRect(ctx, hx + 3, hy + 3, hw - 6, hh - 6, '#362316');
    pxRect(ctx, hx + 4, hy + 4, hw - 8, hh - 8, '#1f4924');
    // South garden opening gap
    pxRect(ctx, hx + Math.floor(hw / 2) - 5, hy + hh - 3, 10, 3, '#362316');

    for (let gy = hy + 6; gy < hy + hh - 7; gy += 9) {
      for (let gx = hx + 6; gx < hx + hw - 7; gx += 9) {
        const hv = hash2(gx + seed, gy * 3);
        // Lush 3-tone foliage clump
        drawPixelEllipse(ctx, gx + 1, gy + 1, 4, 3, '#173b1c');
        drawPixelEllipse(ctx, gx, gy, 3, 2, '#2f6f2e');
        pxRect(ctx, gx - 2, gy - 1, 3, 2, '#56a84a');
        if (hv % 3 === 0) {
          // Glowing lavender / violet moonblossom cluster
          pxRect(ctx, gx - 1, gy - 2, 3, 3, '#a855f7');
          pxRect(ctx, gx, gy - 2, 2, 2, '#f5d0fe');
        } else if (hv % 4 === 1) {
          // Tiny luminous indigo alchemy mushroom
          pxRect(ctx, gx, gy, 1, 2, STONE_HI);
          pxRect(ctx, gx - 1, gy - 1, 3, 2, '#c084fc');
          pxRect(ctx, gx, gy - 1, 1, 1, '#ffffff');
        }
      }
    }
  };
  // East Herb Garden (24.4..26.6, 44.6..50.6 — well clear of East Stairs & NE Pine)
  drawOrganicHerbPatch(Math.round(24.4 * T), Math.round(44.6 * T), Math.round(2.2 * T), Math.round(5.6 * T), 11);
  // SW Herb & Mushroom Patch (11.7..13.5, 51.7..53.6 — west of stepping stones & north of brazier)
  drawOrganicHerbPatch(Math.round(11.7 * T), Math.round(51.7 * T), Math.round(1.9 * T), Math.round(2.0 * T), 29);

  // Wooden Alchemist Potion Shelf & Bench beside East Wall (23.7..25.6, 50.8..52.2)
  const pbX = Math.round(23.8 * T);
  const pbY = Math.round(50.7 * T);
  drawGroundShadow(ctx, pbX + 14, pbY + 18, 14, 4, 0.28);
  pxRect(ctx, pbX, pbY, 27, 17, ARC_OUT);
  pxRect(ctx, pbX + 1, pbY + 1, 25, 15, OAK_DARK);
  pxRect(ctx, pbX + 2, pbY + 2, 23, 5, OAK_MID);
  pxRect(ctx, pbX + 2, pbY + 9, 23, 6, OAK_LIT);
  // Colorful glowing glass alchemy bottles + mortar + grimoire
  pxRect(ctx, pbX + 4, pbY + 3, 3, 4, '#22c55e');
  pxRect(ctx, pbX + 9, pbY + 2, 3, 5, '#e879f9');
  pxRect(ctx, pbX + 14, pbY + 3, 3, 4, '#38bdf8');
  pxRect(ctx, pbX + 19, pbY + 2, 3, 5, '#ef4444');
  pxRect(ctx, pbX + 5, pbY + 10, 6, 4, GOLD_MID);
  pxRect(ctx, pbX + 14, pbY + 10, 9, 4, STONE_HI);

  // ── 3. Multi-Shard 3D Faceted Amethyst Crystal Clusters on Mossy Boulders ──
  drawAmethystCrystalCluster(ctx, Math.round(12.2 * T), Math.round(44.2 * T), false);
  drawAmethystCrystalCluster(ctx, Math.round(25.8 * T), Math.round(43.6 * T), true);
  drawAmethystCrystalCluster(ctx, Math.round(12.0 * T), Math.round(56.2 * T), false);

  // ── 4. Towering Multi-Tier Mage Observatory Silhouette (NO Floating Spiral Stairs!) ──
  drawCastShadowRect(ctx, cx - 38, py + 76, 86, H - 76, 9, 7, 0.36);

  // Left-Shoulder Cantilevered Stone Observatory Balcony + Brass Telescope (balX = cx - 56, py + 114..136)
  const balX = cx - 56;
  const balY = py + 118;
  drawCastShadowRect(ctx, balX + 2, balY + 4, 24, 18, 4, 4, 0.28);
  pxRect(ctx, balX + 4, balY + 12, 18, 7, ARC_OUT);
  pxRect(ctx, balX + 5, balY + 13, 16, 5, ARC_SHADE);
  pxRect(ctx, balX, balY, 24, 13, ARC_OUT);
  pxRect(ctx, balX + 1, balY + 1, 22, 11, ARC_LIT);
  for (let rx = balX + 2; rx < balX + 20; rx += 5) {
    pxRect(ctx, rx, balY + 2, 3, 7, ARC_DARK);
  }
  pxRect(ctx, balX + 1, balY, 22, 2, GOLD_MID);
  // Tripod antique-brass balcony telescope aiming skyward NW
  pxRect(ctx, balX + 8, balY - 4, 2, 5, OAK_DARK);
  pxRect(ctx, balX + 12, balY - 4, 2, 5, OAK_DARK);
  drawPixelLine(ctx, balX + 4, balY - 10, balX + 14, balY - 4, GOLD_HI, 3);
  pxRect(ctx, balX + 3, balY - 11, 2, 2, '#38bdf8');

  // Right-Shoulder Corbeled Side Turret + Miniature Conical Spire (turretX = cx + 26, py + 96..186)
  const turX = cx + 26;
  const turW = 34;
  const turY = py + 96;
  const turH = 88;
  drawCastShadowRect(ctx, turX + 2, turY + 6, turW - 2, turH - 6, 6, 5, 0.3);
  pxRect(ctx, turX + 4, turY + turH, turW - 10, 12, ARC_OUT);
  pxRect(ctx, turX + 5, turY + turH + 1, turW - 12, 9, ARC_SHADE);
  drawWeatheredSlateDrum(ctx, turX, turY, turW, turH);
  // Turret gold belt & glowing amethyst gothic window
  pxRect(ctx, turX + 1, turY + 52, turW - 2, 3, GOLD_MID);
  drawGothicArchWindow(ctx, turX + 12, turY + 24, 10, 22, '#c084fc', '#fdf4ff');
  // Turret crenellated rim + miniature indigo cone cap & crescent finial
  pxRect(ctx, turX - 2, turY - 4, turW + 4, 6, ARC_OUT);
  pxRect(ctx, turX - 1, turY - 3, turW + 2, 4, ARC_HI);
  drawScaledConeRoof(ctx, turX + Math.floor(turW / 2), turY - 36, turW + 6, 32, '#7e22ce', 0.72);

  // Stepped Octagonal Weathered Slate Plinth (py + H - 58 .. py + H, cx - 50 .. cx + 50)
  pxRect(ctx, cx - 50, py + H - 58, 100, 58, ARC_OUT);
  drawWeatheredSlateDrum(ctx, cx - 48, py + H - 56, 96, 54);
  pxRect(ctx, cx - 51, py + H - 60, 102, 5, ARC_OUT);
  pxRect(ctx, cx - 50, py + H - 59, 100, 3, ARC_HI);
  pxRect(ctx, cx - 48, py + H - 56, 96, 2, GOLD_MID);
  for (const bx of [cx - 48, cx + 40]) {
    pxRect(ctx, bx, py + H - 66, 8, 64, ARC_OUT);
    pxRect(ctx, bx + 1, py + H - 65, 6, 62, ARC_SHADE);
    pxRect(ctx, bx + 2, py + H - 65, 2, 62, ARC_HI);
    pxRect(ctx, bx + 2, py + H - 68, 4, 3, GOLD_HI);
  }

  // Slender Towering Cylindrical Slate-Grey Drum (cx - 38 .. cx + 38, py + 76 .. py + H - 56)
  const drumW = 76;
  const drumX = cx - Math.floor(drumW / 2);
  const drumY = py + 76;
  const drumH = H - 132;
  drawWeatheredSlateDrum(ctx, drumX, drumY, drumW, drumH);

  // Two Protruding Carved Stone Rune-Belt Rings separating vertical tower levels
  for (const beltY of [py + 124, py + 168]) {
    pxRect(ctx, drumX - 3, beltY, drumW + 6, 7, ARC_OUT);
    pxRect(ctx, drumX - 2, beltY + 1, drumW + 4, 5, ARC_HI);
    pxRect(ctx, drumX - 2, beltY + 5, drumW + 4, 3, 'rgba(20, 18, 34, 0.36)');
    for (let rx = drumX + 4; rx < drumX + drumW - 6; rx += 9) {
      pxRect(ctx, rx, beltY + 2, 4, 2, rx % 18 === 4 ? GOLD_HI : '#c084fc');
    }
  }

  // Aligned, Unobstructed Arched Amethyst Windows across All 3 Tiers
  drawGothicArchWindow(ctx, cx - 7, py + 93, 14, 25, '#c084fc', '#fdf4ff');
  drawGothicArchWindow(ctx, cx - 7, py + 137, 14, 25, '#a855f7', '#e879f9');
  drawGothicArchWindow(ctx, cx - 28, py + 179, 10, 18, '#9333ea', '#38bdf8');
  drawGothicArchWindow(ctx, cx + 18, py + 179, 10, 18, '#9333ea', '#38bdf8');

  // Upper Openwork Parapet Gallery supporting Steep Indigo Spire (py + 66..80)
  pxRect(ctx, cx - 44, py + 68, 88, 13, ARC_OUT);
  pxRect(ctx, cx - 42, py + 70, 84, 9, ARC_LIT);
  for (let mx = cx - 40; mx < cx + 38; mx += 11) {
    pxRect(ctx, mx, py + 64, 6, 6, ARC_HI);
    pxRect(ctx, mx + 2, py + 66, 2, 2, '#c084fc');
  }
  pxRect(ctx, cx - 42, py + 79, 84, 2, GOLD_MID);

  // Steep Indigo-Slate Shingled Cone Spire with Gold Ribs & Dormer (apex topY = py - 14)
  drawMageIndigoSpire(ctx, cx, py - 14, 98, 84);

  // Arched Arcane Stone Portal & Twin Crystal Braziers aligned to xs: [19..20], y: 54
  const doorCenterX = (19 + 21) * T * 0.5;
  drawWallBaseAmbientShadow(ctx, cx - 48, py + H, 96, doorCenterX, 42);
  drawArcanePortal(ctx, doorCenterX, (KINGDOM_BUILDING_DOORS['mage-tower'].y + 1) * T);

  // Flanking Weathered-Stone Courtyard Crystal Lantern Posts (15.3*T, 55.2*T & 24.7*T, 55.2*T)
  for (const lx of [15.3, 24.7]) {
    const cxLan = Math.round(lx * T);
    const cyLan = Math.round(55.2 * T);
    drawGroundShadow(ctx, cxLan + 2, cyLan + 2, 4, 2, 0.28);
    pxRect(ctx, cxLan - 2, cyLan - 13, 4, 15, ARC_DARK);
    pxRect(ctx, cxLan - 1, cyLan - 12, 2, 13, ARC_MID);
    pxRect(ctx, cxLan - 3, cyLan - 17, 6, 5, '#3b0764');
    pxRect(ctx, cxLan - 2, cyLan - 16, 4, 3, '#e879f9');
  }
}

// ═══════════════════════════════════════════════════════════════
// 4. ROYAL BARRACKS (MID-EAST WARD — FORTIFIED GARRISON + SAND YARD)
// ═══════════════════════════════════════════════════════════════

function drawFortressAshlarWall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number
): void {
  pxRect(ctx, x, y, w, h, STONE_OUT);
  pxRect(ctx, x + 2, y + 2, w - 4, h - 4, '#6b655d');
  const rowH = 6;
  const colW = 10;
  for (let ry = 2; ry < h - 2; ry += rowH) {
    const bh = Math.min(rowH - 1, h - 2 - ry);
    if (bh <= 0) break;
    const rowIdx = Math.floor(ry / rowH);
    const stagger = (rowIdx % 2) * 5;
    for (let rx = 2 - stagger; rx < w - 2; rx += colW) {
      const bx0 = Math.max(2, rx);
      const bx1 = Math.min(w - 2, rx + colW - 1);
      const bw = bx1 - bx0;
      if (bw <= 0) continue;
      const hv = hash2(rx + seed, ry + seed * 3);
      const col =
        hv % 7 === 0
          ? '#b8b0a3'
          : hv % 5 === 0
            ? '#90887e'
            : hv % 3 === 0
              ? '#aba396'
              : '#9f978b';
      pxRect(ctx, x + bx0, y + ry, bw, bh, col);
      if (bh >= 3 && hv % 2 === 0) {
        pxRect(ctx, x + bx0, y + ry, bw, 1, '#c9c1b4');
      }
    }
  }
}

export function drawArcheryTargetStand(
  ctx: CanvasRenderingContext2D,
  txPx: number,
  tyPx: number
): void {
  // Separate 3D-shaded rustic straw hay bale behind-right of tripod target
  drawGroundShadow(ctx, txPx + 31, tyPx + 24, 7, 3, 0.25);
  pxRect(ctx, txPx + 25, tyPx + 9, 12, 14, STONE_OUT);
  pxRect(ctx, txPx + 26, tyPx + 10, 10, 4, '#d4a64a');
  pxRect(ctx, txPx + 26, tyPx + 10, 10, 1, '#e6c270');
  pxRect(ctx, txPx + 26, tyPx + 14, 7, 8, '#b88935');
  pxRect(ctx, txPx + 33, tyPx + 14, 3, 8, '#8c6323');
  pxRect(ctx, txPx + 27, tyPx + 12, 4, 1, '#e6c270');
  pxRect(ctx, txPx + 27, tyPx + 18, 4, 1, '#d9ad54');
  pxRect(ctx, txPx + 29, tyPx + 15, 3, 1, '#9c7129');
  pxRect(ctx, txPx + 26, tyPx + 16, 10, 1, '#5c3a1a');
  pxRect(ctx, txPx + 26, tyPx + 20, 10, 1, '#5c3a1a');
  pxRect(ctx, txPx + 24, tyPx + 24, 2, 1, '#b88935');
  pxRect(ctx, txPx + 28, tyPx + 25, 3, 1, '#d4a64a');

  // Angled oak tripod legs cleanly grounding the woven straw roundel
  drawGroundShadow(ctx, txPx + 12, tyPx + 28, 10, 4, 0.28);
  drawPixelLine(ctx, txPx + 12, tyPx + 14, txPx + 19, tyPx + 26, OAK_DEEP);
  drawPixelLine(ctx, txPx + 11, tyPx + 13, txPx + 5, tyPx + 27, OAK_DEEP);
  drawPixelLine(ctx, txPx + 12, tyPx + 13, txPx + 6, tyPx + 27, OAK_MID);
  drawPixelLine(ctx, txPx + 13, tyPx + 13, txPx + 18, tyPx + 27, OAK_DEEP);
  drawPixelLine(ctx, txPx + 12, tyPx + 13, txPx + 17, tyPx + 27, OAK_DARK);

  // Crisp concentric target roundel with outer straw braid trim
  const cx = txPx + 12;
  const cy = tyPx + 13;
  drawPixelEllipse(ctx, cx, cy, 11, 11, STONE_OUT);
  drawPixelEllipse(ctx, cx, cy, 10, 10, '#ca8a04');
  drawPixelEllipse(ctx, cx, cy, 8, 8, STONE_HI);
  drawPixelEllipse(ctx, cx, cy, 6, 6, '#2563eb');
  drawPixelEllipse(ctx, cx, cy, 3, 3, '#dc2626');
  pxRect(ctx, cx, cy, 1, 1, '#fde047');
  // Embedded arrow fletching glint
  drawPixelLine(ctx, cx - 3, cy - 3, cx - 6, cy - 5, OAK_DARK);
  pxRect(ctx, cx - 7, cy - 6, 2, 2, '#dc2626');
}

export function drawArmoredSparringDummy(
  ctx: CanvasRenderingContext2D,
  dmPx: number,
  dmPy: number
): void {
  drawGroundShadow(ctx, dmPx + 8, dmPy + 28, 7, 3, 0.28);
  // Crossed dark oak base & vertical post
  pxRect(ctx, dmPx + 2, dmPy + 25, 12, 3, OAK_DEEP);
  pxRect(ctx, dmPx + 3, dmPy + 26, 10, 1, OAK_MID);
  pxRect(ctx, dmPx + 6, dmPy + 19, 4, 8, OAK_DEEP);
  pxRect(ctx, dmPx + 7, dmPy + 19, 2, 7, OAK_MID);

  // Stuffed burlap straw torso on oak crossbeam with straw tufts
  pxRect(ctx, dmPx + 0, dmPy + 11, 16, 4, OAK_DEEP);
  pxRect(ctx, dmPx + 1, dmPy + 12, 14, 2, OAK_MID);
  pxRect(ctx, dmPx + 3, dmPy + 9, 10, 12, STONE_OUT);
  pxRect(ctx, dmPx + 4, dmPy + 10, 8, 10, '#bfa582');
  pxRect(ctx, dmPx + 4, dmPy + 10, 4, 9, '#d6c5a9');
  pxRect(ctx, dmPx + 9, dmPy + 11, 3, 8, '#9e8462');
  // Rope cinch belt & protruding golden straw tufts
  pxRect(ctx, dmPx + 4, dmPy + 17, 8, 2, '#451a03');
  pxRect(ctx, dmPx + 5, dmPy + 20, 2, 2, '#ca8a04');
  pxRect(ctx, dmPx + 9, dmPy + 20, 2, 2, '#d4a64a');
  pxRect(ctx, dmPx + 1, dmPy + 11, 2, 2, '#ca8a04');

  // Weathered wooden practice target buckler & straw-wrapped bat stub
  pxRect(ctx, dmPx + 0, dmPy + 13, 5, 6, STONE_OUT);
  pxRect(ctx, dmPx + 1, dmPy + 14, 3, 4, '#78350f');
  pxRect(ctx, dmPx + 2, dmPy + 15, 1, 2, '#94a3b8');
  pxRect(ctx, dmPx + 13, dmPy + 10, 2, 5, '#d4a64a');

  // Tied burlap sack head with top twine knot & stitched X-mark
  pxRect(ctx, dmPx + 4, dmPy + 2, 8, 8, STONE_OUT);
  pxRect(ctx, dmPx + 5, dmPy + 3, 6, 6, '#d6c5a9');
  pxRect(ctx, dmPx + 8, dmPy + 3, 3, 6, '#bfa582');
  pxRect(ctx, dmPx + 6, dmPy + 1, 4, 2, '#78350f');
  pxRect(ctx, dmPx + 6, dmPy + 5, 1, 1, '#593012');
  pxRect(ctx, dmPx + 9, dmPy + 5, 1, 1, '#593012');
  pxRect(ctx, dmPx + 7, dmPy + 6, 2, 1, '#593012');
  pxRect(ctx, dmPx + 6, dmPy + 7, 1, 1, '#593012');
  pxRect(ctx, dmPx + 9, dmPy + 7, 1, 1, '#593012');
}

export function drawRoyalBarracksDistrict(ctx: CanvasRenderingContext2D): void {
  const s = KINGDOM_STRUCTURES.knights_barracks;
  const px = s.x * T;
  const py = s.y * T;
  const W = s.w * T; // 240px
  const H = s.h * T; // 176px
  const doorCenterX = (79 + 82) * T * 0.5;
  const mainW = 186;
  const stX = px + W - 56; // 184px offset, 52px wide -> ends px+236
  const stW = 52;
  const wallY = py + 58;

  drawCastShadowRect(ctx, px + 6, py + 24, W - 10, H - 24, 7, 5, 0.32);

  // ── 1. Fortified Fortress-Ashlar Garrison Main Wall ──
  drawFortressAshlarWall(ctx, px + 6, wallY, mainW - 6, H - 58, 41);
  // Corner stone quoins & vertical pilaster buttresses
  for (let qy = wallY + 4; qy < py + H - 8; qy += 10) {
    const qw = (qy / 10) % 2 === 0 ? 7 : 5;
    pxRect(ctx, px + 7, qy, qw, 6, STONE_OUT);
    pxRect(ctx, px + 8, qy + 1, qw - 2, 4, '#c9c1b4');
  }
  for (const bx of [px + 54, px + 148]) {
    pxRect(ctx, bx, wallY + 2, 6, H - 62, '#635d55');
    pxRect(ctx, bx + 1, wallY + 2, 4, H - 64, '#b8b0a3');
    pxRect(ctx, bx + 1, wallY + 2, 2, H - 66, '#d6cfc2');
  }
  // Horizontal carved belt molding dividing floor levels
  pxRect(ctx, px + 6, wallY + 52, mainW - 6, 4, '#524a42');
  pxRect(ctx, px + 8, wallY + 52, mainW - 10, 2, '#c9c1b4');
  // Eave ambient shadow under main roof
  pxRect(ctx, px + 8, wallY + 2, mainW - 10, 4, 'rgba(28, 22, 18, 0.28)');

  // ── 2. Broad 3/4 Royal-Sapphire Shingled Garrison Roof + 2 Stone Dormers ──
  drawScaledSlateRoof(ctx, px + 3, py + 6, mainW, 54, {
    out: STONE_OUT,
    lit: '#4772ab',
    mid: '#31578a',
    shade: '#1e375c',
    ridge: '#cbd5e1',
  });
  for (const dx of [px + 34, px + 114]) {
    pxRect(ctx, dx, py + 22, 22, 22, STONE_OUT);
    pxRect(ctx, dx + 2, py + 24, 18, 18, '#a8a095');
    drawScaledConeRoof(ctx, dx + 11, py + 9, 26, 14, '#1d4ed8', 0.65);
    drawGothicArchWindow(ctx, dx + 6, py + 27, 10, 12, '#fde047');
  }

  // ── 3. Fortified NE Watchtower: Ashlar, Machicolations, Arrow Slits & Clean Cone Spire ──
  const stY = py + 16;
  drawFortressAshlarWall(ctx, stX, stY, stW, H - 16, 73);
  for (let qy = stY + 8; qy < py + H - 8; qy += 10) {
    const qw = (qy / 10) % 2 === 0 ? 6 : 4;
    pxRect(ctx, stX + 1, qy, qw, 6, STONE_OUT);
    pxRect(ctx, stX + 2, qy + 1, qw - 2, 4, '#c9c1b4');
    pxRect(ctx, stX + stW - qw - 1, qy, qw, 6, STONE_OUT);
    pxRect(ctx, stX + stW - qw, qy + 1, qw - 2, 4, '#a8a095');
  }
  pxRect(ctx, stX + 2, stY + 46, stW - 4, 3, '#524a42');
  pxRect(ctx, stX + 2, stY + 46, stW - 4, 1, '#c9c1b4');
  pxRect(ctx, stX + 2, stY + 92, stW - 4, 3, '#524a42');
  pxRect(ctx, stX + 2, stY + 92, stW - 4, 1, '#c9c1b4');

  // Projecting battlement machicolations (overhanging corbelled parapet under spire)
  pxRect(ctx, stX - 3, stY - 5, stW + 6, 10, STONE_OUT);
  pxRect(ctx, stX - 1, stY - 3, stW + 2, 6, '#b8b0a3');
  pxRect(ctx, stX - 1, stY - 3, stW + 2, 2, '#d6cfc2');
  for (let mx = stX; mx < stX + stW - 2; mx += 8) {
    pxRect(ctx, mx, stY + 2, 4, 4, '#2d241e');
    pxRect(ctx, mx + 2, stY - 7, 5, 4, STONE_OUT);
    pxRect(ctx, mx + 3, stY - 6, 3, 2, '#c9c1b4');
  }

  // Watchtower upper arched window + 2 vertically aligned arrow slits + base moss
  drawGothicArchWindow(ctx, stX + 20, stY + 18, 12, 18, '#fde047');
  for (const sy of [stY + 58, stY + 98]) {
    pxRect(ctx, stX + 22, sy, 8, 18, '#635d55');
    pxRect(ctx, stX + 23, sy + 1, 6, 16, '#9f978b');
    pxRect(ctx, stX + 25, sy + 2, 2, 14, '#0f172a');
    pxRect(ctx, stX + 25, sy + 4, 2, 3, '#f59e0b');
  }
  // Subtle muted grey-olive stone lichen along plinth base
  pxRect(ctx, stX + 4, py + H - 3, 9, 2, '#596150');
  pxRect(ctx, stX + 14, py + H - 2, 5, 1, '#6b7361');
  pxRect(ctx, stX + stW - 14, py + H - 3, 10, 2, '#596150');
  pxRect(ctx, stX + stW - 11, py + H - 4, 4, 1, '#6b7361');

  // Steep sapphire cone roof + tall iron flagpole (no wall peeking behind!)
  drawScaledConeRoof(ctx, stX + Math.floor(stW / 2), py - 24, 58, 40, '#1d4ed8', 1.1);
  pxRect(ctx, stX + Math.floor(stW / 2), py - 38, 2, 15, '#1e293b');
  pxRect(ctx, stX + Math.floor(stW / 2) - 1, py - 40, 4, 3, GOLD_HI);

  // ── 4. Unclipped Symmetric Royal Blue-Gold Banners + Windows + Clerestory above Portico ──
  for (const bx of [px + 60, px + 154]) {
    pxRect(ctx, bx - 1, wallY + 8, 16, 3, STONE_OUT);
    pxRect(ctx, bx, wallY + 9, 14, 1, GOLD_HI);
    pxRect(ctx, bx, wallY + 11, 14, 38, STONE_OUT);
    pxRect(ctx, bx + 2, wallY + 12, 10, 34, '#1e3a8a');
    pxRect(ctx, bx + 3, wallY + 13, 8, 30, '#2563eb');
    pxRect(ctx, bx + 5, wallY + 16, 4, 18, GOLD_MID);
    pxRect(ctx, bx + 6, wallY + 18, 2, 12, GOLD_HI);
    pxRect(ctx, bx + 5, wallY + 43, 4, 6, '#90887e');
  }
  // Upper-center arched clerestory garrison window & carved stone rosettes above portico
  drawGothicArchWindow(ctx, doorCenterX - 7, wallY + 7, 14, 18, '#fde047');
  for (const rx of [doorCenterX - 18, doorCenterX + 14]) {
    pxRect(ctx, rx, wallY + 13, 4, 4, '#635d55');
    pxRect(ctx, rx + 1, wallY + 14, 2, 2, '#c9c1b4');
  }
  // Left upper arched window & lower iron-barred armory window
  drawGothicArchWindow(ctx, px + 28, wallY + 12, 14, 24, '#fde047');
  const awX = px + 24;
  const awY = py + H - 46;
  pxRect(ctx, awX, awY, 24, 20, STONE_OUT);
  pxRect(ctx, awX + 2, awY + 2, 20, 16, '#451a03');
  pxRect(ctx, awX + 3, awY + 3, 18, 14, '#b45309');
  pxRect(ctx, awX + 4, awY + 4, 16, 11, '#f59e0b');
  pxRect(ctx, awX + 6, awY + 5, 12, 6, '#fef08a');
  for (const barX of [awX + 6, awX + 11, awX + 16]) {
    pxRect(ctx, barX, awY + 1, 2, 17, '#1e293b');
  }
  pxRect(ctx, awX + 2, awY + 9, 20, 2, '#1e293b');
  pxRect(ctx, awX - 2, awY + 19, 28, 4, STONE_OUT);
  pxRect(ctx, awX - 1, awY + 20, 26, 2, '#c9c1b4');

  // ── 5. Projecting Stone Gatehouse Portico, Clear Shield Crest, Outward Torches & Arch Gate ──
  drawFortressAshlarWall(ctx, doorCenterX - 31, py + H - 68, 62, 68, 59);
  drawScaledSlateRoof(ctx, doorCenterX - 35, py + H - 86, 70, 18, {
    out: STONE_OUT,
    lit: '#4772ab',
    mid: '#31578a',
    shade: '#1e375c',
    ridge: '#cbd5e1',
  });
  // Heroic Blue & Gold Garrison Shield Crest seated cleanly below portico eave
  const shX = doorCenterX - 8;
  const shY = py + H - 59;
  pxRect(ctx, shX, shY, 16, 13, STONE_OUT);
  pxRect(ctx, shX + 3, shY + 13, 10, 2, STONE_OUT);
  pxRect(ctx, shX + 6, shY + 15, 4, 2, STONE_OUT);
  pxRect(ctx, shX + 2, shY + 2, 12, 10, GOLD_MID);
  pxRect(ctx, shX + 4, shY + 3, 8, 8, '#1e3a8a');
  pxRect(ctx, shX + 7, shY + 3, 2, 9, GOLD_HI);
  pxRect(ctx, shX + 5, shY + 6, 6, 2, GOLD_HI);

  drawWallBaseAmbientShadow(ctx, px + 6, py + H, W - 12, doorCenterX, 48);
  drawRecessedGothicPortal(ctx, doorCenterX, (KINGDOM_BUILDING_DOORS.barracks.y + 1) * T, 46, 38, {
    crestColor: '#1d4ed8',
    oakTone: 'dark',
  });
  // Heavy iron hinge bands on the double oak gate
  for (const bandY of [py + H - 24, py + H - 12]) {
    pxRect(ctx, doorCenterX - 15, bandY, 12, 2, '#1e293b');
    pxRect(ctx, doorCenterX + 3, bandY, 12, 2, '#1e293b');
    pxRect(ctx, doorCenterX - 13, bandY, 2, 1, '#94a3b8');
    pxRect(ctx, doorCenterX + 11, bandY, 2, 1, '#94a3b8');
  }
  // Twin iron wall torch sconces shifted 3px outward on flanking stone piers
  for (const tx of [doorCenterX - 27, doorCenterX + 27]) {
    pxRect(ctx, tx - 2, py + H - 36, 4, 9, '#1e293b');
    pxRect(ctx, tx - 3, py + H - 38, 6, 3, '#475569');
  }

  // ── 6. Sand Training Yard Enrichment (clear of (80, 51) spawn & (80, 55) center!) ──
  // 1. Expanded NW Weapon Racks + Lean Shields + Bound Ammo/Armor Crates (73.1*T, 49.6*T)
  const srX = Math.round(73.1 * T);
  const srY = Math.round(49.6 * T);
  drawGroundShadow(ctx, srX + 24, srY + 15, 24, 5, 0.28);
  pxRect(ctx, srX, srY + 8, 44, 5, OAK_DEEP);
  pxRect(ctx, srX + 1, srY + 9, 42, 3, OAK_MID);
  for (let sx = srX + 3; sx < srX + 26; sx += 5) {
    pxRect(ctx, sx, srY - 7, 2, 20, OAK_MID);
    pxRect(ctx, sx - 1, srY - 10, 3, 4, '#e2e8f0');
    pxRect(ctx, sx, srY - 11, 1, 2, '#ffffff');
  }
  for (const [kX, trimCol] of [
    [srX + 29, '#1e3a8a'],
    [srX + 41, '#b91c1c'],
  ] as const) {
    pxRect(ctx, kX, srY - 2, 10, 14, STONE_OUT);
    pxRect(ctx, kX + 1, srY - 1, 8, 12, trimCol);
    pxRect(ctx, kX + 3, srY + 2, 4, 6, GOLD_HI);
  }
  // Open arrow-barrel & strapped iron supply chest next to rack
  const crX = srX + 54;
  const crY = srY + 2;
  pxRect(ctx, crX, crY, 13, 11, OAK_DEEP);
  pxRect(ctx, crX + 1, crY + 1, 11, 9, '#a16207');
  pxRect(ctx, crX + 1, crY + 3, 11, 2, '#475569');
  pxRect(ctx, crX + 5, crY + 4, 3, 2, GOLD_HI);

  // 2. 3rd Archery Target Tripod + Hay Bale at (85, 58) matching (85, 52) & (85, 55)
  drawArcheryTargetStand(ctx, 85 * T, 58 * T);

  // 3. 3rd Armored Sparring Dummy at (82, 57) matching (76, 57) & (79, 57)
  drawArmoredSparringDummy(ctx, 82 * T, 57 * T);

  // 4. Commander's Striped Sapphire & Ivory Field Tent cleanly seated inside sand + Grounded Chest
  const ctX = Math.round(71.65 * T);
  const ctY = Math.round(55.4 * T);
  const ctW = Math.round(3.0 * T);
  const ctH = Math.round(2.95 * T);
  const ctCx = ctX + Math.floor(ctW / 2);
  drawCastShadowRect(ctx, ctX + 2, ctY + 10, ctW - 4, ctH - 10, 5, 4, 0.3);
  pxRect(ctx, ctX, ctY + 14, ctW, ctH - 14, STONE_OUT);
  const sw = Math.floor((ctW - 2) / 6);
  for (let i = 0; i < 6; i++) {
    pxRect(ctx, ctX + 1 + i * sw, ctY + 16, sw, ctH - 18, i % 2 === 0 ? '#203c66' : STONE_HI);
  }
  // True parted V-shaped canvas flap doorway reaching all the way to the bottom hem
  for (let row = 0; row < 24; row++) {
    const hw = Math.max(2, Math.round(((row + 2) / 25) * 9));
    const fy = ctY + 19 + row;
    pxRect(ctx, ctCx - hw, fy, hw * 2, 1, '#170c06');
    pxRect(ctx, ctCx - hw - 2, fy, 2, 1, STONE_HI);
    pxRect(ctx, ctCx + hw, fy, 2, 1, '#203c66');
  }
  // Gold flap tie cords & cozy warm interior floor lantern peeking from base threshold
  pxRect(ctx, ctCx - 8, ctY + 32, 3, 2, GOLD_MID);
  pxRect(ctx, ctCx + 5, ctY + 32, 3, 2, GOLD_MID);
  pxRect(ctx, ctCx - 3, ctY + ctH - 7, 6, 4, '#b45309');
  pxRect(ctx, ctCx - 2, ctY + ctH - 6, 4, 2, '#fbbf24');

  // Bespoke 1px-stepped Striped Sapphire & Ivory Conical Pavilion Roof (no duplicate cone flag!)
  for (let row = 0; row < 26; row++) {
    const hw = Math.max(1, Math.round((row / 25) * 26));
    const ry = ctY - 11 + row;
    pxRect(ctx, ctCx - hw - 1, ry, hw * 2 + 2, 1, STONE_OUT);
    for (let sx = -hw; sx < hw; sx++) {
      const band = Math.floor(((sx + hw) * 5) / Math.max(1, hw * 2));
      const col = band % 2 === 0 ? (sx < 0 ? '#2563eb' : '#1e3a8a') : '#f5eedc';
      pxRect(ctx, ctCx + sx, ry, 1, 1, col);
    }
  }
  // Scalloped gold valance trim along tent roof eave + single clean oak flagpole
  pxRect(ctx, ctX - 2, ctY + 15, ctW + 4, 3, STONE_OUT);
  for (let vx = ctX - 1; vx < ctX + ctW; vx += 6) {
    pxRect(ctx, vx, ctY + 15, 4, 2, vx % 12 === 0 ? GOLD_HI : GOLD_MID);
  }
  pxRect(ctx, ctCx, ctY - 22, 2, 11, OAK_DEEP);
  pxRect(ctx, ctCx - 1, ctY - 23, 3, 2, GOLD_HI);

  // Grounded Strategy Chest & Tactical Parchment Scroll beside Tent
  const chX = ctX + ctW + 4;
  const chY = ctY + 28;
  drawGroundShadow(ctx, chX + 6, chY + 10, 7, 3, 0.28);
  pxRect(ctx, chX, chY, 13, 10, OAK_DEEP);
  pxRect(ctx, chX + 1, chY + 1, 11, 8, '#b45309');
  pxRect(ctx, chX + 1, chY + 4, 11, 1, '#475569');
  pxRect(ctx, chX + 2, chY - 1, 8, 4, STONE_HI);
  pxRect(ctx, chX + 4, chY, 3, 1, '#dc2626');

  // 5. Continuous Double-Rail Timber Perimeter Fence ending cleanly at East edge of South Gate (no road intrusion)
  const eastFx = Math.round(88.2 * T);
  const southFy = Math.round(60.3 * T);
  const southFenceStart = Math.round(83.15 * T);
  // East vertical double-rail fence (Y: 50.0 .. 60.3)
  pxRect(ctx, eastFx - 1, 50 * T, 2, 10.3 * T, OAK_DEEP);
  pxRect(ctx, eastFx + 2, 50 * T, 2, 10.3 * T, OAK_MID);
  for (let fy = 50 * T; fy <= 60 * T; fy += 16) {
    drawGroundShadow(ctx, eastFx + 3, fy + 6, 4, 2, 0.24);
    pxRect(ctx, eastFx - 2, fy - 2, 6, 8, OAK_DEEP);
    pxRect(ctx, eastFx - 1, fy - 1, 4, 5, OAK_MID);
    pxRect(ctx, eastFx - 1, fy - 1, 4, 1, OAK_LIT);
  }
  // SE horizontal double-rail fence strictly along sand border (83.15*T .. 88.2*T, Y: 60.3)
  pxRect(ctx, southFenceStart, southFy - 2, eastFx - southFenceStart, 2, OAK_MID);
  pxRect(ctx, southFenceStart, southFy + 1, eastFx - southFenceStart, 2, OAK_DARK);
  for (let fx = southFenceStart; fx <= eastFx; fx += 16) {
    drawGroundShadow(ctx, fx + 2, southFy + 6, 4, 2, 0.24);
    pxRect(ctx, fx - 1, southFy - 4, 5, 8, OAK_DEEP);
    pxRect(ctx, fx, southFy - 3, 3, 5, OAK_MID);
    pxRect(ctx, fx, southFy - 3, 3, 1, OAK_LIT);
  }
  pxRect(ctx, southFenceStart - 1, southFy - 6, 6, 11, OAK_DEEP);
  pxRect(ctx, southFenceStart, southFy - 5, 4, 9, OAK_MID);
  pxRect(ctx, southFenceStart, southFy - 5, 4, 2, OAK_LIT);
}

// ═══════════════════════════════════════════════════════════════
// 5. JOUSTING ARENA (SW WARD — GRAND TOURNAMENT PAVILION & LISTS)
// ═══════════════════════════════════════════════════════════════

/** Crisp 1px-outlined miniature noble spectator seated in tournament bleachers. */
function drawPixelSpectator(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  tunicCol: string,
  hatCol: string,
  facingNorth = false
): void {
  drawGroundShadow(ctx, sx + 4, sy + 7, 4, 2, 0.24);
  pxRect(ctx, sx, sy + 2, 7, 6, STONE_OUT);
  pxRect(ctx, sx + 1, sy + 3, 5, 4, tunicCol);
  pxRect(ctx, sx + 1, sy - 2, 5, 5, STONE_OUT);
  pxRect(ctx, sx + 2, sy - 1, 3, 3, facingNorth ? hatCol : '#fed7aa');
  pxRect(ctx, sx + 1, sy - 3, 5, 2, hatCol);
}

export function drawJoustingArenaDistrict(ctx: CanvasRenderingContext2D): void {
  const px = 11 * T; // 176
  const py = 67 * T; // 1072
  const W = 28 * T; // 448
  const H = 8 * T; // 128 (bottom = 1200)
  const cx = px + Math.floor(W / 2); // 400
  const doorCx = (23 + 27) * T * 0.5; // 400

  drawCastShadowRect(ctx, px + 4, py + 24, W - 8, H - 24, 7, 6, 0.34);

  // ── 1. Stone Arcade Lower Facade + Recessed Vaulted Arches, Shields & Spear Racks ──
  const arcadeY = py + 76;
  const arcadeH = H - 76; // 52px
  pxRect(ctx, px, arcadeY, W, arcadeH, STONE_OUT);
  pxRect(ctx, px + 2, arcadeY + 2, W - 4, arcadeH - 4, STONE_WEATHER);
  pxRect(ctx, px + 2, arcadeY + 2, W - 4, 6, STONE_MID);
  // Beveled stone arcade plinth along base
  pxRect(ctx, px + 2, py + H - 6, W - 4, 4, STONE_SHADE);

  // Draw 4 recessed semicircular stone arches per wing flanking Central Portal
  const wingConfigs: ReadonlyArray<{ startX: number; isEast: boolean }> = [
    { startX: px + 10, isEast: false },
    { startX: doorCx + 42, isEast: true },
  ];
  for (const wing of wingConfigs) {
    for (let i = 0; i < 4; i++) {
      const ax = wing.startX + i * 42;
      const archW = 28;
      // Stone arcade pier separating arches (decorated with heraldic shields!)
      if (i > 0) {
        const pierX = ax - 10;
        pxRect(ctx, pierX, arcadeY + 6, 8, arcadeH - 10, STONE_LIT);
        pxRect(ctx, pierX + 2, arcadeY + 6, 2, arcadeH - 12, STONE_HI);
        // Hanging Faction Shield on pier (Crimson-Gold West / Sapphire-Silver East)
        pxRect(ctx, pierX, arcadeY + 14, 9, 12, STONE_OUT);
        pxRect(ctx, pierX + 1, arcadeY + 15, 7, 10, wing.isEast ? '#1d4ed8' : CRIMSON_MID);
        pxRect(ctx, pierX + 3, arcadeY + 17, 3, 6, wing.isEast ? '#e2e8f0' : GOLD_HI);
      }
      // Stepped stone arch opening + dark vaulted recess + leaning tournament lances inside!
      pxRect(ctx, ax, arcadeY + 8, archW, arcadeH - 14, STONE_OUT);
      pxRect(ctx, ax + 1, arcadeY + 9, archW - 2, 4, STONE_HI);
      pxRect(ctx, ax + 2, arcadeY + 13, archW - 4, arcadeH - 19, '#2b221c');
      pxRect(ctx, ax + 4, arcadeY + 15, archW - 8, 8, '#1b1410');
      // Leaning striped jousting lances inside recess
      drawPixelLine(ctx, ax + 7, py + H - 8, ax + 13, arcadeY + 16, wing.isEast ? '#93c5fd' : '#fca5a5', 2);
      drawPixelLine(ctx, ax + 15, py + H - 8, ax + 20, arcadeY + 16, STONE_HI, 2);
      pxRect(ctx, ax + 12, arcadeY + 14, 2, 3, '#e2e8f0');
      pxRect(ctx, ax + 19, arcadeY + 14, 2, 3, '#e2e8f0');
    }
  }

  // Heavy Carved Dark-Oak Arcade Posts holding up upper bleachers
  for (let colX = px + 6; colX < px + W - 10; colX += 42) {
    if (colX > doorCx - 42 && colX < doorCx + 36) continue;
    pxRect(ctx, colX, py + 40, 6, H - 42, OAK_DEEP);
    pxRect(ctx, colX + 1, py + 40, 3, H - 44, OAK_MID);
    pxRect(ctx, colX - 1, arcadeY + 2, 8, 4, GOLD_MID);
  }

  // ── 2. North Timber Spectator Bleachers with Lively 1px Pixel Spectators ──
  pxRect(ctx, px, py + 38, W, 39, STONE_OUT);
  pxRect(ctx, px + 2, py + 40, W - 4, 35, OAK_DEEP);
  const spectatorClothes = [CRIMSON_HI, '#2563eb', '#059669', '#d97706', '#7e22ce', STONE_HI];
  for (const [bx, bw, eastSide] of [
    [px + 8, 152, false],
    [px + W - 160, 152, true],
  ] as const) {
    pxRect(ctx, bx, py + 42, bw, 32, OAK_DEEP);
    pxRect(ctx, bx + 2, py + 44, bw - 4, 9, OAK_LIT);
    pxRect(ctx, bx + 2, py + 55, bw - 4, 9, OAK_MID);
    // Draped tournament rail bunting (Crimson-Gold West, Sapphire-Gold East)
    pxRect(ctx, bx + 2, py + 66, bw - 4, 7, eastSide ? '#203c66' : CRIMSON_MID);
    pxRect(ctx, bx + 2, py + 66, bw - 4, 2, GOLD_MID);
    for (let gx = bx + 10; gx < bx + bw - 10; gx += 18) {
      pxRect(ctx, gx, py + 69, 4, 3, GOLD_HI);
    }
    for (let sx = bx + 8; sx < bx + bw - 14; sx += 16) {
      const idx = Math.floor((sx - bx) / 16);
      if (idx % 5 === 2) continue; // Natural seating gaps
      drawPixelSpectator(
        ctx,
        sx,
        idx % 2 === 0 ? py + 45 : py + 56,
        spectatorClothes[(idx + (eastSide ? 2 : 0)) % spectatorClothes.length],
        idx % 3 === 0 ? '#1e293b' : '#78350f',
        false
      );
    }
  }

  // ── 3. Layered 3/4 Royal Crimson & Warm Ivory Folded Tent Canopy ──
  const roofTopY = py + 12;
  const roofH = 28;
  pxRect(ctx, px - 2, roofTopY, W + 4, roofH + 5, STONE_OUT);
  for (let ax = px; ax < px + W; ax += 16) {
    const crimson = ((ax - px) / 16) % 2 === 0;
    const wSeg = Math.min(16, px + W - ax);
    pxRect(ctx, ax, roofTopY + 2, wSeg, roofH - 4, crimson ? CRIMSON_MID : STONE_HI);
    pxRect(ctx, ax + 1, roofTopY + 3, Math.max(2, wSeg - 4), 8, crimson ? CRIMSON_HI : '#ffffff');
    pxRect(ctx, ax, roofTopY + roofH - 6, wSeg, 4, crimson ? CRIMSON_DARK : STONE_MID);
    pxRect(ctx, ax + 1, roofTopY + roofH - 2, Math.max(1, wSeg - 2), 2, GOLD_MID);
  }
  pxRect(ctx, px + 4, roofTopY + 1, W - 8, 2, GOLD_MID);
  pxRect(ctx, px, roofTopY + roofH + 3, W, 3, 'rgba(28, 22, 18, 0.38)');

  // ── 4. Central Elevated Royal Box (Velvet Drapes, Carved Gold Rail, Twin Golden Thrones) ──
  const boxW = 104;
  const boxX = cx - Math.floor(boxW / 2);
  pxRect(ctx, boxX, py + 36, boxW, 46, STONE_OUT);
  pxRect(ctx, boxX + 2, py + 38, boxW - 4, 42, STONE_LIT);
  pxRect(ctx, boxX + 6, py + 41, boxW - 12, 29, '#24070a');
  // Draped Crimson Velvet Curtains with Gold Tassel Tie-Backs flanking Box
  pxRect(ctx, boxX + 6, py + 41, 13, 27, CRIMSON_MID);
  pxRect(ctx, boxX + 7, py + 42, 4, 24, CRIMSON_HI);
  pxRect(ctx, boxX + 16, py + 53, 4, 4, GOLD_HI);
  pxRect(ctx, boxX + boxW - 19, py + 41, 13, 27, CRIMSON_MID);
  pxRect(ctx, boxX + boxW - 12, py + 42, 4, 24, CRIMSON_DARK);
  pxRect(ctx, boxX + boxW - 20, py + 53, 4, 4, GOLD_HI);
  // Twin Prominent Gilded Sovereign Thrones inside Royal Box
  for (const tx of [cx - 21, cx + 7]) {
    pxRect(ctx, tx - 1, py + 41, 16, 21, STONE_OUT);
    pxRect(ctx, tx, py + 42, 14, 19, GOLD_MID);
    pxRect(ctx, tx + 2, py + 40, 10, 4, GOLD_HI);
    pxRect(ctx, tx + 3, py + 46, 8, 12, CRIMSON_MID);
    pxRect(ctx, tx + 4, py + 47, 6, 6, CRIMSON_HI);
    pxRect(ctx, tx, py + 57, 14, 4, GOLD_HI);
  }
  // Carved Stone & Burnished Gold Balcony Balustrade
  pxRect(ctx, boxX + 3, py + 67, boxW - 6, 12, STONE_OUT);
  pxRect(ctx, boxX + 4, py + 68, boxW - 8, 3, GOLD_HI);
  pxRect(ctx, boxX + 4, py + 71, boxW - 8, 7, CRIMSON_MID);
  for (let gx = boxX + 10; gx < boxX + boxW - 8; gx += 12) {
    pxRect(ctx, gx, py + 71, 3, 6, GOLD_MID);
  }
  drawScaledConeRoof(ctx, px + 26, py - 14, 54, 34, CRIMSON_MID, 1.0);
  drawScaledConeRoof(ctx, px + W - 26, py - 14, 54, 34, '#203c66', 1.0);
  drawScaledConeRoof(ctx, cx, py - 28, 86, 48, CRIMSON_MID, 1.3);

  // ── 5. Grand Arched Iron-Plated Tournament Portal (xs: [23..26], y: 74) ──
  drawWallBaseAmbientShadow(ctx, px, py + H, W, doorCx, 62);
  const doorBottomY = (KINGDOM_BUILDING_DOORS.jousting.y + 1) * T;
  const doorW = 56;
  const doorH = 42;
  const dx = Math.round(doorCx - doorW / 2);
  const dy = Math.round(doorBottomY - doorH);
  pxRect(ctx, dx - 9, dy + 4, doorW + 18, doorH - 4, STONE_OUT);
  pxRect(ctx, dx - 6, dy - 5, doorW + 12, 12, STONE_OUT);
  pxRect(ctx, dx - 8, dy + 5, doorW + 16, doorH - 5, STONE_MID);
  pxRect(ctx, dx - 5, dy - 4, doorW + 10, 12, STONE_HI);
  for (const vx of [dx - 2, dx + 10, dx + doorW - 12, dx + doorW]) {
    pxRect(ctx, vx, dy - 3, 1, 7, STONE_SHADE);
  }
  // Golden Heraldic Royal Crest Shield above arch
  pxRect(ctx, doorCx - 10, dy - 13, 20, 14, STONE_OUT);
  pxRect(ctx, doorCx - 9, dy - 12, 18, 12, GOLD_MID);
  pxRect(ctx, doorCx - 6, dy - 10, 12, 8, CRIMSON_MID);
  pxRect(ctx, doorCx - 2, dy - 9, 4, 6, GOLD_HI);
  // Iron-plated heavy oak double tournament doors
  pxRect(ctx, dx - 2, dy + 2, doorW + 4, doorH - 2, STONE_OUT);
  const halfD = Math.floor(doorW / 2) - 1;
  pxRect(ctx, dx + 1, dy + 4, halfD, doorH - 4, OAK_DARK);
  pxRect(ctx, dx + 3, dy + 5, halfD - 3, doorH - 6, OAK_MID);
  pxRect(ctx, dx + halfD + 2, dy + 4, halfD, doorH - 4, OAK_DARK);
  pxRect(ctx, dx + halfD + 4, dy + 5, halfD - 3, doorH - 6, OAK_MID);
  pxRect(ctx, dx + halfD + 1, dy + 4, 1, doorH - 4, STONE_OUT);
  for (const sy of [dy + 13, dy + 29]) {
    pxRect(ctx, dx + 1, sy, doorW - 2, 3, '#1e293b');
    pxRect(ctx, dx + 2, sy, doorW - 4, 1, '#94a3b8');
    for (let rx = dx + 6; rx < dx + doorW - 4; rx += 9) {
      pxRect(ctx, rx, sy + 1, 1, 1, '#f1f5f9');
    }
  }
  pxRect(ctx, dx + halfD - 4, dy + 20, 3, 4, GOLD_HI);
  pxRect(ctx, dx + halfD + 3, dy + 20, 3, 4, GOLD_HI);
  pxRect(ctx, dx - 6, doorBottomY, doorW + 12, 3, STONE_HI);

  // ── 6. Two Enriched Participant Knight Tent Camps (clear of (25,76) & tilting rails) ──
  const drawKnightTentCamp = (
    txTile: number,
    tyTile: number,
    isEastBlue: boolean
  ) => {
    const tx = Math.round(txTile * T);
    const ty = Math.round(tyTile * T);
    const colA = isEastBlue ? '#203c66' : CRIMSON_MID;
    const colB = STONE_HI;
    const shieldCol = isEastBlue ? '#2563eb' : CRIMSON_HI;
    const trimCol = isEastBlue ? '#e2e8f0' : GOLD_HI;

    // Woven Faction Tent Flap Carpet
    pxRect(ctx, tx + 13, ty + 40, 22, 10, STONE_OUT);
    pxRect(ctx, tx + 14, ty + 41, 20, 8, colA);
    pxRect(ctx, tx + 16, ty + 42, 16, 6, trimCol);
    pxRect(ctx, tx + 17, ty + 43, 14, 4, shieldCol);

    // Striped Tent Body & Conical Cap
    drawCastShadowRect(ctx, tx + 2, ty + 6, 44, 34, 5, 4, 0.3);
    pxRect(ctx, tx, ty + 14, 48, 26, STONE_OUT);
    for (let i = 0; i < 6; i++) {
      pxRect(ctx, tx + 2 + i * 7, ty + 16, 7, 22, i % 2 === 0 ? colA : colB);
    }
    pxRect(ctx, tx + 17, ty + 23, 14, 17, '#1e1007');
    drawScaledConeRoof(ctx, tx + 24, ty - 14, 52, 30, colA, 0.9);

    // Standing Heraldic Shield on Wooden Easel
    pxRect(ctx, tx + 4, ty + 26, 10, 14, STONE_OUT);
    pxRect(ctx, tx + 5, ty + 27, 8, 11, shieldCol);
    pxRect(ctx, tx + 8, ty + 29, 2, 7, trimCol);

    // Lance Rack (3 long striped jousting lances) on outside tent flank
    const rackX = isEastBlue ? tx - 14 : tx + 50;
    drawGroundShadow(ctx, rackX + 6, ty + 38, 8, 3, 0.24);
    pxRect(ctx, rackX, ty + 22, 12, 16, STONE_OUT);
    pxRect(ctx, rackX + 1, ty + 23, 10, 14, OAK_DARK);
    for (const lx of [rackX + 2, rackX + 5, rackX + 8]) {
      pxRect(ctx, lx, ty + 10, 2, 27, colA);
      pxRect(ctx, lx, ty + 15, 2, 4, STONE_HI);
      pxRect(ctx, lx, ty + 24, 2, 4, STONE_HI);
      pxRect(ctx, lx, ty + 7, 2, 3, '#e2e8f0'); // Steel lance tip
    }

    // Wooden Hitching Post + Golden Hay Feed Trough on inner shoulder (safe clear of rail)
    const hpX = isEastBlue ? tx - 32 : tx + 54;
    const hpY = ty + 4;
    drawGroundShadow(ctx, hpX + 9, hpY + 13, 10, 3, 0.24);
    pxRect(ctx, hpX, hpY, 17, 3, OAK_MID);
    pxRect(ctx, hpX + 1, hpY, 3, 13, OAK_DEEP);
    pxRect(ctx, hpX + 13, hpY, 3, 13, OAK_DEEP);
    pxRect(ctx, hpX + 2, hpY + 6, 13, 7, STONE_OUT);
    pxRect(ctx, hpX + 3, hpY + 7, 11, 5, '#b45309');
    pxRect(ctx, hpX + 4, hpY + 6, 9, 3, GOLD_HI);
  };
  drawKnightTentCamp(11.4, 75.3, false);
  drawKnightTentCamp(35.4, 75.3, true);

  // ── 7. South 3-Tier Timber Spectator Bleachers facing North with Pixel Crowd ──
  for (const [sxStart, sxW, eastSide] of [
    [12 * T, 9 * T, false],
    [29 * T, 8 * T, true],
  ] as const) {
    const sy = Math.round(84.75 * T);
    drawCastShadowRect(ctx, sxStart + 2, sy + 4, sxW - 4, 21, 5, 4, 0.28);
    pxRect(ctx, sxStart, sy, sxW, 25, STONE_OUT);
    pxRect(ctx, sxStart + 2, sy + 2, sxW - 4, 4, eastSide ? '#203c66' : CRIMSON_MID);
    pxRect(ctx, sxStart + 2, sy + 2, sxW - 4, 1, GOLD_MID);
    pxRect(ctx, sxStart + 2, sy + 7, sxW - 4, 7, OAK_LIT);
    pxRect(ctx, sxStart + 2, sy + 16, sxW - 4, 7, OAK_MID);
    for (let gx = sxStart + 8; gx < sxStart + sxW - 10; gx += 14) {
      const idx = Math.floor((gx - sxStart) / 14);
      if (idx % 6 === 3) continue;
      drawPixelSpectator(
        ctx,
        gx,
        idx % 2 === 0 ? sy + 8 : sy + 15,
        spectatorClothes[(idx + (eastSide ? 1 : 0)) % spectatorClothes.length],
        idx % 2 === 0 ? '#1e293b' : '#92400e',
        true
      );
    }
  }
}

export function drawBanneredTiltRail(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  wTiles: number
): void {
  const W = wTiles * T;
  const isEast = px >= 24 * T;
  const clothCol = isEast ? '#203c66' : CRIMSON_MID;
  const stripeCol = isEast ? '#93c5fd' : GOLD_HI;

  drawGroundShadow(ctx, px + W / 2, py + 13, W / 2, 4, 0.26);
  // Thick Beveled Oak Tilting Beam
  pxRect(ctx, px, py + 2, W, 10, STONE_OUT);
  pxRect(ctx, px + 1, py + 3, W - 2, 5, OAK_LIT);
  pxRect(ctx, px + 1, py + 3, W - 2, 1, STONE_HI);
  pxRect(ctx, px + 1, py + 8, W - 2, 3, OAK_DARK);

  for (let rx = 8; rx < W; rx += 16) {
    pxRect(ctx, px + rx, py + 1, 4, 14, OAK_DARK);
    pxRect(ctx, px + rx + 1, py, 2, 2, GOLD_MID);
    pxRect(ctx, px + rx + 5, py + 8, 9, 6, clothCol);
    pxRect(ctx, px + rx + 7, py + 9, 5, 2, stripeCol);
  }

  // Tall Steel-Tipped Upright Tournament Lances & Faction Pennants at Both Rail Ends
  for (const lx of [px + 2, px + W - 5]) {
    pxRect(ctx, lx, py - 12, 2, 25, OAK_DEEP);
    pxRect(ctx, lx, py - 16, 2, 4, '#e2e8f0');
    pxRect(ctx, lx + (isEast ? -7 : 2), py - 12, 7, 4, clothCol);
    pxRect(ctx, lx + (isEast ? -5 : 3), py - 11, 3, 2, stripeCol);
  }
}
