import { SKY_CASTLE_STRUCTURES } from '../../skyCastleMap';
import {
  drawAmethystCluster,
  drawPixelDome,
  drawPixelEllipse,
  drawPixelLine,
  drawPixelRadialGlow,
  pxRect,
  T,
} from '../skyCastleArtHelpers';
import {
  drawArmillarySphere,
  drawAstrolabeArc,
  STARLIGHT_DOME,
  tryBlitCustomMonumentSprite,
} from './skyCastleBuildingKit';

/** Crisp pixel-stepped 8-pointed celestial gold/amethyst starlight finial. */
function drawStarlightStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  coreCol = '#fff9c4',
  rayCol = '#f5c84c'
): void {
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const ir = Math.max(3, Math.round(r));
  const diag = Math.max(2, Math.round(ir * 0.62));
  drawPixelRadialGlow(ctx, icx, icy, ir + 4, ir + 4, 192, 132, 252, 0.24, 3);
  pxRect(ctx, icx - 1, icy - ir, 3, ir * 2 + 1, '#4a2b06');
  pxRect(ctx, icx - ir, icy - 1, ir * 2 + 1, 3, '#4a2b06');
  pxRect(ctx, icx, icy - ir, 1, ir * 2 + 1, coreCol);
  pxRect(ctx, icx - ir, icy, ir * 2 + 1, 1, coreCol);
  for (let d = 1; d <= diag; d++) {
    const col = d > diag * 0.55 ? coreCol : rayCol;
    pxRect(ctx, icx - d, icy - d, 1, 1, col);
    pxRect(ctx, icx + d, icy - d, 1, 1, col);
    pxRect(ctx, icx - d, icy + d, 1, 1, col);
    pxRect(ctx, icx + d, icy + d, 1, 1, col);
  }
  pxRect(ctx, icx - 1, icy - 1, 3, 3, '#ffffff');
}

/**
 * True ogival pointed Gothic-Astral arch window / portal dressed in dark bronze
 * + warm-ivory & burnished-gold frames with glowing Amethyst, Azure, or Portal fill.
 */
function drawAstralLancet(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  w: number,
  h: number,
  variant: 'amethyst' | 'azure' | 'portal'
): void {
  const icx = Math.round(cx);
  const half = Math.max(3, Math.floor(w / 2));
  const archH = Math.min(Math.floor(h * 0.40), half + 4);
  const bodyTop = Math.round(yTop + archH);

  for (let dy = 0; dy <= archH; dy++) {
    const t = dy / Math.max(1, archH);
    const rowW = Math.max(1, Math.round(half * Math.pow(t, 0.72)));
    const ry = Math.round(yTop + dy);
    pxRect(ctx, icx - rowW - 2, ry, rowW * 2 + 4, 1, '#2a1d10');
    pxRect(ctx, icx - rowW - 1, ry, rowW * 2 + 2, 1, dy % 3 === 0 ? '#f5c84c' : '#f4ecdc');
    if (rowW > 1) {
      const glassCol =
        variant === 'portal'
          ? t < 0.45
            ? '#c084fc'
            : '#f5c84c'
          : variant === 'amethyst'
            ? t < 0.45
              ? '#c084fc'
              : '#7c3aed'
            : t < 0.45
              ? '#7dd3fc'
              : '#0284c7';
      pxRect(ctx, icx - rowW + 1, ry, Math.max(1, rowW * 2 - 2), 1, glassCol);
      pxRect(ctx, icx, ry, 1, 1, '#fff9c4');
    }
  }

  const bodyH = Math.max(4, h - archH);
  pxRect(ctx, icx - half - 2, bodyTop, half * 2 + 4, bodyH + 1, '#2a1d10');
  pxRect(ctx, icx - half - 1, bodyTop, half * 2 + 2, bodyH, '#f4ecdc');

  if (variant === 'portal') {
    pxRect(ctx, icx - half + 1, bodyTop, half * 2 - 2, bodyH - 1, '#090d24');
    pxRect(ctx, icx - half + 3, bodyTop + 1, Math.max(2, half * 2 - 6), bodyH - 3, '#1e1b4b');
    pxRect(
      ctx,
      icx - Math.max(2, Math.floor(half * 0.58)),
      bodyTop + 2,
      Math.max(4, Math.floor(half * 1.16)),
      bodyH - 5,
      '#4c1d95'
    );
    // Warm amethyst-gold sanctuary light pouring between ajar Astral Sanctum doors
    pxRect(
      ctx,
      icx - Math.max(2, Math.floor(half * 0.24)),
      bodyTop + 4,
      Math.max(4, Math.floor(half * 0.48)),
      Math.max(4, bodyH - 6),
      '#f5c84c'
    );
    pxRect(ctx, icx - 1, bodyTop + 6, 2, Math.max(4, bodyH - 8), '#fff9c4');
    for (let fy = yTop + 8; fy < yTop + h - 8; fy += 10) {
      pxRect(ctx, icx - Math.max(2, half - 2), fy, Math.max(4, (half - 2) * 2), 1, '#f5c84c');
    }
  } else if (variant === 'amethyst') {
    pxRect(ctx, icx - half + 1, bodyTop, half * 2 - 2, bodyH - 1, '#4c1d95');
    pxRect(ctx, icx - half + 2, bodyTop + 1, Math.max(2, half * 2 - 4), Math.floor(bodyH * 0.56), '#7c3aed');
    pxRect(ctx, icx - half + 3, bodyTop + 2, Math.max(2, half * 2 - 6), Math.max(3, bodyH - 6), '#c084fc');
    pxRect(ctx, icx - 1, bodyTop + 2, 2, Math.max(3, bodyH - 6), '#f5f3ff');
  } else {
    pxRect(ctx, icx - half + 1, bodyTop, half * 2 - 2, bodyH - 1, '#1d4ed8');
    pxRect(ctx, icx - half + 2, bodyTop + 1, Math.max(2, half * 2 - 4), Math.floor(bodyH * 0.56), '#0284c7');
    pxRect(ctx, icx - half + 3, bodyTop + 2, Math.max(2, half * 2 - 6), Math.max(3, bodyH - 6), '#38bdf8');
    pxRect(ctx, icx - 1, bodyTop + 2, 2, Math.max(3, bodyH - 6), '#bae6fd');
  }

  pxRect(ctx, icx, yTop + 4, 1, h - 5, '#f5c84c');
  if (h >= 22) {
    pxRect(ctx, icx - half + 1, yTop + Math.floor(h * 0.54), half * 2 - 2, 1, '#f4ecdc');
  }
  pxRect(ctx, icx - half - 2, yTop + h - 1, half * 2 + 4, 2, '#9a6510');
  pxRect(ctx, icx - half - 1, yTop + h - 2, half * 2 + 2, 1, '#fff3b0');
}

/** Steep faceted night-indigo & burnished-gold needle spire for West Amethyst Minaret. */
function drawAstralSpire(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  halfW: number,
  h: number,
  withStar = true
): void {
  const icx = Math.round(cx);
  const iby = Math.round(baseY);
  const ihw = Math.max(4, Math.round(halfW));
  const ih = Math.max(16, Math.round(h));

  pxRect(ctx, icx - ihw, iby + 1, ihw * 2, 3, 'rgba(15, 23, 42, 0.34)');
  for (let dy = 0; dy <= ih; dy++) {
    const t = dy / ih;
    const hw = Math.max(0, Math.round(ihw * Math.pow(1 - t, 1.15)));
    const ry = iby - dy;
    pxRect(ctx, icx - hw - 1, ry, hw * 2 + 2, 1, '#090d24');
    if (hw >= 1) {
      pxRect(ctx, icx - hw, ry, hw * 2, 1, dy % 5 === 0 ? '#0c1236' : '#1f2d73');
      pxRect(ctx, icx - hw, ry, Math.max(1, Math.floor(hw * 0.7)), 1, dy % 5 === 0 ? '#131c4b' : '#354aa3');
      if (hw >= 4) {
        pxRect(ctx, icx - hw + 1, ry, Math.max(1, Math.floor(hw * 0.34)), 1, '#7c93e8');
      }
      pxRect(ctx, icx + hw - Math.max(1, Math.floor(hw * 0.45)), ry, Math.max(1, Math.floor(hw * 0.45)), 1, '#131c4b');
      pxRect(ctx, icx - hw, ry, 1, 1, '#f5c84c');
      pxRect(ctx, icx + hw - 1, ry, 1, 1, '#d49b27');
    }
  }
  pxRect(ctx, icx - ihw - 2, iby - 2, ihw * 2 + 4, 3, '#4a2b06');
  pxRect(ctx, icx - ihw - 1, iby - 1, ihw * 2 + 2, 1, '#f5c84c');
  if (withStar) {
    drawStarlightStar(ctx, icx, iby - ih - 2, 3, '#fff9c4', '#c084fc');
  }
}

/** Slender ivory-gold pinnacle lantern glowing with amethyst light flanking entrance steps. */
function drawAmethystSpireLantern(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  h: number
): void {
  const icx = Math.round(cx);
  const iby = Math.round(baseY);
  const lh = Math.max(10, Math.round(h));
  const tipH = Math.round(lh * 0.36);

  drawPixelRadialGlow(ctx, icx, iby - Math.round(lh * 0.55), 11, 8, 192, 132, 252, 0.25, 3);
  pxRect(ctx, icx - 4, iby - 3, 8, 4, '#3b3228');
  pxRect(ctx, icx - 3, iby - 2, 6, 2, '#d49b27');
  pxRect(ctx, icx - 3, iby - lh + tipH, 6, lh - tipH - 2, '#2e1065');
  pxRect(ctx, icx - 2, iby - lh + tipH + 1, 4, lh - tipH - 4, '#c084fc');
  pxRect(ctx, icx - 1, iby - lh + tipH + 2, 2, Math.max(2, lh - tipH - 6), '#f5f3ff');
  for (let dy = 0; dy <= tipH; dy++) {
    const hw = Math.max(1, Math.round(3 * (1 - dy / Math.max(1, tipH))));
    const sy = Math.round(iby - lh + tipH - dy);
    pxRect(ctx, icx - hw - 1, sy, hw * 2 + 2, 1, '#090d24');
    pxRect(ctx, icx - hw, sy, hw * 2, 1, dy > tipH * 0.5 ? '#f5c84c' : '#1f2d73');
  }
}

/**
 * Golden Astral Observatory -> Grand Starlight Astral Sanctum (12x9 tiles)
 * Plume of Starlight (Deoxys & GraceNovamon):
 *  - Tight SE shadow & carved Astral Undercroft Arcade Plinth with twin starry basins
 *  - Asymmetric Starlight Wings: West Amethyst Prism Minaret & East Armillary Pergola Pavilion
 *  - Wide 3-facet Octagonal Tier 1 Sanctuary Hall + pointed starlight portal + entrance steps
 *  - Tier 2 Astronomical Clerestory Rotunda + solid gilded balconies (ZERO grass peeking!)
 *  - Tier 3 Colossal Constellation Dome + Dual Brass Astrolabe Rings + Brass Refractor Telescope
 */
export function drawGoldenObservatory(ctx: CanvasRenderingContext2D): void {
  if (tryBlitCustomMonumentSprite(ctx, 'observatory')) return;

  const st = SKY_CASTLE_STRUCTURES.observatory;
  const cx = (st.x + st.w / 2) * T; // 1040 (center of x:59..70)
  const baseY = (st.y + st.h) * T; // 560 (y:26..34)

  // ── 0. Tight Architectural SE Ground Shadow & Carved Astral Undercroft Plinth (w=216) ──
  const plL = cx - 108;
  pxRect(ctx, plL + 4, baseY + 1, 214, 7, 'rgba(15, 23, 42, 0.28)');
  pxRect(ctx, plL - 2, baseY - 26, 220, 30, '#2a1d10');
  pxRect(ctx, plL, baseY - 24, 216, 26, '#131c4b');
  pxRect(ctx, plL + 2, baseY - 22, 212, 20, '#f4ecdc');
  pxRect(ctx, plL + 2, baseY - 24, 212, 3, '#f5c84c');
  pxRect(ctx, plL + 2, baseY - 4, 212, 4, '#a6977e');
  // Miniature pointed zodiac arches alternating amethyst & azure (skip stair mouth cx±26)
  for (let bx = plL + 8; bx <= plL + 202; bx += 14) {
    if (Math.abs(bx + 4 - cx) < 28) continue;
    drawAstralLancet(ctx, bx + 4, baseY - 19, 8, 13, bx % 28 === 0 ? 'amethyst' : 'azure');
  }
  // Vertical buttress pier bases aligning with upper octagonal piers
  for (const off of [-108, -70, -34, 30, 66, 104]) {
    pxRect(ctx, cx + off, baseY - 25, 4, 27, '#3b3228');
    pxRect(ctx, cx + off + 1, baseY - 24, 2, 25, '#fffdf5');
  }
  // Twin inset starry midnight-indigo reflection basins at cx ± 76, y = 555
  for (const dir of [-1, 1] as const) {
    const kx = cx + dir * 76;
    const ky = baseY - 5;
    pxRect(ctx, kx - 16, ky - 5, 32, 10, '#3b3228');
    pxRect(ctx, kx - 14, ky - 4, 28, 8, '#f5c84c');
    pxRect(ctx, kx - 12, ky - 3, 24, 6, '#090d24');
    pxRect(ctx, kx - 10, ky - 2, 20, 4, '#1f2d73');
    pxRect(ctx, kx - 6, ky - 1, 5, 1, '#c084fc');
    pxRect(ctx, kx + 2, ky, 4, 1, '#38bdf8');
    pxRect(ctx, kx - 1, ky - 1, 2, 1, '#ffffff');
  }

  // ── Layer 1A: West Wing — Amethyst Prism Minaret Tower (cx - 88 = 952) ──
  const wCx = cx - 88; // 952
  const wHalf = 19;
  const wTop = 498;
  pxRect(ctx, wCx - wHalf - 1, wTop, wHalf * 2 + 2, 56, '#3b3228');
  pxRect(ctx, wCx - wHalf, wTop + 1, 12, 54, '#f4ecdc');
  pxRect(ctx, wCx - wHalf + 12, wTop + 1, 16, 54, '#ddd2be');
  pxRect(ctx, wCx + wHalf - 10, wTop + 1, 10, 54, '#b8ab96');
  pxRect(ctx, wCx - wHalf, 544, wHalf * 2, 9, '#131c4b');
  pxRect(ctx, wCx - wHalf, 543, wHalf * 2, 2, '#f5c84c');
  drawAstralLancet(ctx, wCx, 506, 10, 34, 'amethyst');
  // Embedded glowing amethyst crystal outcrops sprouting from outer masonry shoulder
  drawAmethystCluster(ctx, wCx - 16, 540, 0.95);
  drawAmethystCluster(ctx, wCx - 14, 502, 0.80);

  // Projecting gilded gallery balcony collar (solid shaded stone behind balusters!)
  pxRect(ctx, wCx - 20, 493, 40, 6, '#a6977e');
  pxRect(ctx, wCx - 21, 497, 42, 3, 'rgba(15, 23, 42, 0.34)');
  pxRect(ctx, wCx - 21, 493, 42, 2, '#4a2b06');
  pxRect(ctx, wCx - 20, 493, 40, 1, '#f5c84c');
  for (let bx = wCx - 17; bx <= wCx + 17; bx += 5) {
    pxRect(ctx, bx, 495, 2, 3, '#f4ecdc');
  }
  // Upper slender prism lantern turret (halfW=14, y=456..493) + Night-Indigo Spire (peak 412, star 410!)
  pxRect(ctx, wCx - 15, 456, 30, 37, '#3b3228');
  pxRect(ctx, wCx - 14, 457, 28, 35, '#090d24');
  pxRect(ctx, wCx - 10, 460, 20, 28, '#4c1d95');
  pxRect(ctx, wCx - 6, 462, 12, 22, '#c084fc');
  pxRect(ctx, wCx - 2, 464, 4, 16, '#f5f3ff');
  for (const px of [wCx - 14, wCx - 5, wCx + 3, wCx + 11]) {
    pxRect(ctx, px, 456, 3, 37, '#3b3228');
    pxRect(ctx, px + 1, 456, 1, 37, '#f4ecdc');
    pxRect(ctx, px, 456, 3, 2, '#f5c84c');
  }
  drawAstralSpire(ctx, wCx, 456, 15, 44, true); // star centered at (952, 410)!

  // ── Layer 1B: East Wing — Golden Armillary Sanctuary Pavilion (cx + 88 = 1128) ──
  const eCx = cx + 88; // 1128
  const eHalf = 20;
  const eTop = 502;
  pxRect(ctx, eCx - eHalf - 1, eTop, eHalf * 2 + 2, 52, '#3b3228');
  pxRect(ctx, eCx - eHalf, eTop + 1, 13, 50, '#f4ecdc');
  pxRect(ctx, eCx - eHalf + 13, eTop + 1, 17, 50, '#ddd2be');
  pxRect(ctx, eCx + eHalf - 10, eTop + 1, 10, 50, '#b8ab96');
  pxRect(ctx, eCx - eHalf, 544, eHalf * 2, 9, '#131c4b');
  pxRect(ctx, eCx - eHalf, 543, eHalf * 2, 2, '#f5c84c');
  drawAstralLancet(ctx, eCx - 9, 510, 8, 30, 'azure');
  drawAstralLancet(ctx, eCx + 9, 510, 8, 30, 'amethyst');
  drawAmethystCluster(ctx, eCx + 17, 548, 0.85);

  // Elevated open gilded marble balcony pergola (halfW=22, y=468..502)
  pxRect(ctx, eCx - 22, 498, 44, 5, '#3b3228');
  pxRect(ctx, eCx - 21, 499, 42, 3, '#e8dfd0');
  pxRect(ctx, eCx - 21, 499, 42, 1, '#f5c84c');
  // 2 slender fluted ivory-gold pergola arch columns + delicate starry arch lintel framing Armillary Sphere!
  for (const colX of [eCx - 18, eCx + 14]) {
    pxRect(ctx, colX, 470, 4, 29, '#3b3228');
    pxRect(ctx, colX + 1, 470, 2, 29, '#fffdf5');
    pxRect(ctx, colX - 1, 469, 6, 3, '#d49b27');
  }
  pxRect(ctx, eCx - 20, 467, 40, 4, '#4a2b06');
  pxRect(ctx, eCx - 19, 468, 38, 2, '#f5c84c');
  drawStarlightStar(ctx, eCx, 464, 3, '#fff9c4', '#c084fc');
  // Hero Armillary Sphere mounted cleanly on East Pavilion Deck (1128, 500)!
  drawArmillarySphere(ctx, eCx, 500);

  // ── Layer 2: Wide Octagonal Tier 1 Sanctuary Hall (cx-66..cx+66, y=492..554) ──
  const hHalf = 66;
  const hTop = 492;
  pxRect(ctx, cx - hHalf - 1, hTop, hHalf * 2 + 2, 62, '#3b3228');
  pxRect(ctx, cx - hHalf, hTop + 1, 30, 60, '#f4ecdc');
  pxRect(ctx, cx - hHalf + 30, hTop + 1, 74, 60, '#ddd2be');
  pxRect(ctx, cx + hHalf - 28, hTop + 1, 28, 60, '#b8ab96');
  pxRect(ctx, cx - hHalf + 2, 543, hHalf * 2 - 4, 10, '#131c4b');
  pxRect(ctx, cx - hHalf + 2, 542, hHalf * 2 - 4, 2, '#f5c84c');
  // Engaged octagonal corner buttress piers
  for (const bx of [cx - 66, cx - 38, cx + 34, cx + 61]) {
    pxRect(ctx, bx, hTop, 5, 62, '#3b3228');
    pxRect(ctx, bx + 1, hTop + 1, 3, 60, '#fffdf5');
  }
  drawAstralLancet(ctx, cx - 51, 500, 11, 40, 'amethyst');
  drawAstralLancet(ctx, cx + 51, 500, 11, 40, 'azure');

  // Mid-level gilded gallery balcony (cx-68..cx+68, y=486..494 — solid shaded stone behind balusters!)
  pxRect(ctx, cx - 67, 486, 134, 8, '#a6977e');
  pxRect(ctx, cx - 68, 493, 136, 3, 'rgba(15, 23, 42, 0.34)');
  pxRect(ctx, cx - 68, 486, 136, 2, '#4a2b06');
  pxRect(ctx, cx - 67, 486, 134, 1, '#f5c84c');
  for (let bx = cx - 64; bx <= cx + 64; bx += 5) {
    pxRect(ctx, bx, 488, 2, 4, '#f4ecdc');
  }

  // ── Layer 3: Tier 2 Astronomical Clerestory Rotunda & Wrap-Around Brass Observation Balcony ──
  const rHalf = 50;
  const rTop = 438;
  pxRect(ctx, cx - rHalf - 1, rTop, rHalf * 2 + 2, 48, '#3b3228');
  pxRect(ctx, cx - rHalf, rTop + 1, 24, 46, '#f4ecdc');
  pxRect(ctx, cx - rHalf + 24, rTop + 1, 54, 46, '#ddd2be');
  pxRect(ctx, cx + rHalf - 22, rTop + 1, 22, 46, '#b8ab96');
  for (const ox of [-42, -16, 16, 42]) {
    pxRect(ctx, cx + ox - 2, rTop + 3, 4, 43, '#b8ab96');
    pxRect(ctx, cx + ox - 1, rTop + 3, 2, 43, '#fffdf5');
    pxRect(ctx, cx + ox - 2, rTop + 2, 4, 2, '#f5c84c');
  }
  drawAstralLancet(ctx, cx - 29, 446, 11, 34, 'azure');
  drawAstralLancet(ctx, cx, 444, 15, 36, 'amethyst');
  drawAstralLancet(ctx, cx + 29, 446, 11, 34, 'azure');
  // Tiny golden star-rose jewel centered on middle Tier 2 arch
  drawPixelEllipse(ctx, cx, 460, 4, 4, '#4a2b06');
  drawPixelEllipse(ctx, cx, 460, 3, 3, '#f5c84c');
  pxRect(ctx, cx - 1, 459, 2, 2, '#ffffff');

  // Wrap-around Upper Brass Observation Balcony (solid night-indigo backing behind gold balusters!)
  pxRect(ctx, cx - 55, 431, 110, 8, '#090d24');
  pxRect(ctx, cx - 56, 439, 112, 4, 'rgba(15, 23, 42, 0.36)');
  pxRect(ctx, cx - 56, 436, 112, 4, '#4a2b06');
  pxRect(ctx, cx - 55, 437, 110, 2, '#d49b27');
  for (let bx = cx - 52; bx <= cx + 52; bx += 5) {
    pxRect(ctx, bx, 431, 2, 6, '#f5c84c');
  }
  pxRect(ctx, cx - 56, 430, 112, 2, '#fff3b0');

  // ── Layer 4: Colossal Ribbed Starlight Dome, Dual Astrolabe Rings & Great Brass Telescope ──
  const domeBaseY = 434;
  drawPixelRadialGlow(ctx, cx, domeBaseY - 30, 68, 44, 192, 132, 252, 0.24, 4);
  drawAstrolabeArc(ctx, cx, domeBaseY - 26, 64, 18, -0.24, false);
  drawAstrolabeArc(ctx, cx, domeBaseY - 26, 58, 15, 0.18, false);

  drawPixelDome(ctx, cx, domeBaseY, 52, 54, STARLIGHT_DOME);
  // Gilded bottom collar ring framing dome springline
  pxRect(ctx, cx - 53, domeBaseY - 2, 106, 3, '#4a2b06');
  pxRect(ctx, cx - 52, domeBaseY - 1, 104, 1, '#f5c84c');

  // Delicate golden constellation lines & twinkling star clusters across night-indigo dome
  const stars: ReadonlyArray<[number, number]> = [
    [-38, -15], [-28, -26], [-20, -19], [-30, -35], [-16, -37],
    [16, -38], [30, -32], [24, -19], [38, -15], [32, -25],
    [-13, -28], [15, -28], [-24, -11], [28, -11], [-40, -25], [40, -23],
  ];
  drawPixelLine(ctx, cx - 38, domeBaseY - 15, cx - 28, domeBaseY - 26, 'rgba(245, 200, 76, 0.58)', 1);
  drawPixelLine(ctx, cx - 28, domeBaseY - 26, cx - 20, domeBaseY - 19, 'rgba(245, 200, 76, 0.58)', 1);
  drawPixelLine(ctx, cx - 28, domeBaseY - 26, cx - 30, domeBaseY - 35, 'rgba(245, 200, 76, 0.58)', 1);
  drawPixelLine(ctx, cx + 16, domeBaseY - 38, cx + 30, domeBaseY - 32, 'rgba(245, 200, 76, 0.58)', 1);
  drawPixelLine(ctx, cx + 30, domeBaseY - 32, cx + 24, domeBaseY - 19, 'rgba(245, 200, 76, 0.58)', 1);
  for (let i = 0; i < stars.length; i++) {
    const [sx, sy] = stars[i];
    pxRect(ctx, cx + sx, domeBaseY + sy, i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1, i % 2 === 0 ? '#fff3b0' : '#f5c84c');
  }

  // Ornate gilded dome crown finial & radiant 8-pointed Starlight Beacon (star at cx, 360)
  pxRect(ctx, cx - 6, domeBaseY - 58, 12, 5, '#4a2b06');
  pxRect(ctx, cx - 5, domeBaseY - 57, 10, 3, '#f5c84c');
  pxRect(ctx, cx - 1, domeBaseY - 68, 2, 11, '#d49b27');
  drawStarlightStar(ctx, cx, 360, 5, '#ffffff', '#f5c84c');

  // Gilded aperture slit & Detailed Brass Great Refractor Telescope + finder tube
  pxRect(ctx, cx - 8, domeBaseY - 50, 16, 48, '#090d24');
  pxRect(ctx, cx - 6, domeBaseY - 48, 12, 44, '#131c4b');
  pxRect(ctx, cx - 9, domeBaseY - 50, 1, 48, '#d49b27');
  pxRect(ctx, cx + 8, domeBaseY - 50, 1, 48, '#d49b27');
  // Main brass barrel & secondary finder scope
  drawPixelLine(ctx, cx - 2, domeBaseY - 12, cx + 15, domeBaseY - 66, '#4a2b06', 9);
  drawPixelLine(ctx, cx - 2, domeBaseY - 12, cx + 15, domeBaseY - 66, '#d49b27', 5);
  drawPixelLine(ctx, cx - 3, domeBaseY - 13, cx + 14, domeBaseY - 67, '#fff3b0', 2);
  drawPixelLine(ctx, cx + 4, domeBaseY - 26, cx + 12, domeBaseY - 52, '#f5c84c', 1);
  // Luminous faceted amethyst-cyan objective crystal lens at (1056, 366)
  drawPixelEllipse(ctx, cx + 16, domeBaseY - 68, 5, 4, '#2e1065');
  drawPixelEllipse(ctx, cx + 16, domeBaseY - 68, 4, 3, '#c084fc');
  pxRect(ctx, cx + 15, domeBaseY - 69, 2, 2, '#e0f2fe');

  // Front gleaming halves of Dual Brass Astrolabe Rings + star nodes
  drawAstrolabeArc(ctx, cx, domeBaseY - 26, 64, 18, -0.24, true);
  drawAstrolabeArc(ctx, cx, domeBaseY - 26, 58, 15, 0.18, true);
  for (const [nx, ny, col] of [
    [-58, -14, '#c084fc'], [58, -36, '#38bdf8'], [-20, -10, '#fff3b0'], [26, -18, '#c084fc'],
  ] as const) {
    drawPixelEllipse(ctx, cx + nx, domeBaseY + ny, 3, 3, col);
    pxRect(ctx, cx + nx - 1, domeBaseY + ny - 1, 2, 2, '#ffffff');
  }

  // ── Layer 5 (Foreground Center): Steep Gilded Entrance Gable, Portal & Grand Marble Steps ──
  // Steep gilded marble & night-indigo entrance gable (y=484..508, halfW=24)
  for (let row = 0; row <= 24; row++) {
    const hw = Math.max(2, Math.round(row * 1.0));
    const gy = 484 + row;
    pxRect(ctx, cx - hw - 3, gy, hw * 2 + 6, 1, '#2a1d10');
    pxRect(ctx, cx - hw - 1, gy, hw * 2 + 2, 1, row % 6 === 0 ? '#f5c84c' : '#f4ecdc');
    if (hw > 4) {
      pxRect(ctx, cx - hw + 3, gy, Math.max(1, (hw - 3) * 2), 1, row % 2 === 0 ? '#131c4b' : '#1f2d73');
    }
  }
  drawPixelEllipse(ctx, cx, 498, 6, 6, '#4a2b06');
  drawPixelEllipse(ctx, cx, 498, 5, 5, '#f5c84c');
  pxRect(ctx, cx - 2, 496, 4, 4, '#c084fc');
  drawStarlightStar(ctx, cx, 482, 3, '#fff9c4', '#c084fc');

  // Monumental recessed pointed Starlight Portal aligned dead-center to xs: [64, 65], y: 35
  drawAstralLancet(ctx, cx, 504, 34, 52, 'portal');
  drawPixelRadialGlow(ctx, cx, 554, 28, 13, 192, 132, 252, 0.24, 3);

  // Sweeping Carved Marble & Starlight-Violet Grand Entrance Steps (cx-26..cx+26, y=552..566)
  pxRect(ctx, cx - 28, 552, 56, 15, '#3b3228');
  for (let s = 0; s < 4; s++) {
    const sy = 552 + s * 4;
    pxRect(ctx, cx - 26, sy, 52, 4, s % 2 === 0 ? '#f4ecdc' : '#e8dfd0');
    pxRect(ctx, cx - 26, sy, 52, 1, '#fffdf5');
    pxRect(ctx, cx - 26, sy + 3, 52, 1, '#a6977e');
  }
  // Midnight-indigo & burnished-gold celestial runner down steps
  pxRect(ctx, cx - 13, 552, 26, 15, '#090d24');
  pxRect(ctx, cx - 11, 552, 22, 15, '#1f2d73');
  pxRect(ctx, cx - 12, 552, 2, 15, '#f5c84c');
  pxRect(ctx, cx + 10, 552, 2, 15, '#f5c84c');
  for (let s = 0; s < 4; s++) {
    pxRect(ctx, cx - 11, 552 + s * 4 + 3, 22, 1, 'rgba(9, 13, 36, 0.55)');
  }

  // Twin Glowing Amethyst Spire Lanterns flanking the entrance stairs
  drawAmethystSpireLantern(ctx, cx - 26, 564, 20);
  drawAmethystSpireLantern(ctx, cx + 26, 564, 20);
}
