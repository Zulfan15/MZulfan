import { SKY_CASTLE_STRUCTURES } from '../../skyCastleMap';
import {
  drawPixelEllipse,
  drawPixelRadialGlow,
  pxRect,
  T,
} from '../skyCastleArtHelpers';
import {
  draw34HipRoof,
  drawAstrolabeArc,
  drawCrenelations,
  drawRayquazaDragonStatue,
  drawRoseWindow,
  drawTowerBanner,
  drawTurretFlag,
  SAPPHIRE_ROOF,
  tryBlitCustomMonumentSprite,
} from './skyCastleBuildingKit';

type ImperialGlass = 'azure' | 'emerald' | 'gold' | 'portal';

/** Crisp pixel-stepped 8-pointed radiant golden Sovereign Star finial. */
function drawSovereignStar(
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
  drawPixelRadialGlow(ctx, icx, icy, ir + 4, ir + 4, 250, 204, 21, 0.22, 3);
  pxRect(ctx, icx - 1, icy - ir, 3, ir * 2 + 1, '#9a6510');
  pxRect(ctx, icx - ir, icy - 1, ir * 2 + 1, 3, '#9a6510');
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
 * Pointed ogival Gothic-Imperial arch window / grand portal dressed in warm
 * ivory & burnished gold with Azure, Emerald (Rayquaza), Gold, or Portal fill.
 */
function drawImperialLancet(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  w: number,
  h: number,
  variant: ImperialGlass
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
            ? '#38bdf8'
            : '#f5c84c'
          : variant === 'emerald'
            ? t < 0.45
              ? '#4ade80'
              : '#16a34a'
            : variant === 'gold'
              ? t < 0.45
                ? '#fff9c4'
                : '#f5c84c'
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
    pxRect(ctx, icx - half + 1, bodyTop, half * 2 - 2, bodyH - 1, '#0f1738');
    pxRect(ctx, icx - half + 3, bodyTop + 1, Math.max(2, half * 2 - 6), bodyH - 3, '#5b1224');
    pxRect(
      ctx,
      icx - Math.max(2, Math.floor(half * 0.62)),
      bodyTop + 2,
      Math.max(4, Math.floor(half * 1.24)),
      bodyH - 5,
      '#7e1931'
    );
    // Warm golden palace hall glow pouring between ajar sovereign double doors
    pxRect(
      ctx,
      icx - Math.max(2, Math.floor(half * 0.24)),
      bodyTop + 4,
      Math.max(4, Math.floor(half * 0.48)),
      Math.max(4, bodyH - 6),
      '#f5c84c'
    );
    pxRect(ctx, icx - 1, bodyTop + 6, 2, Math.max(4, bodyH - 8), '#fff9c4');
    for (let fy = yTop + 10; fy < yTop + h - 8; fy += 12) {
      pxRect(ctx, icx - Math.max(2, half - 2), fy, Math.max(4, (half - 2) * 2), 1, '#f5c84c');
    }
  } else if (variant === 'emerald') {
    pxRect(ctx, icx - half + 1, bodyTop, half * 2 - 2, bodyH - 1, '#14532d');
    pxRect(ctx, icx - half + 2, bodyTop + 1, Math.max(2, half * 2 - 4), Math.floor(bodyH * 0.56), '#16a34a');
    pxRect(ctx, icx - half + 3, bodyTop + 2, Math.max(2, half * 2 - 6), Math.max(3, bodyH - 6), '#4ade80');
    pxRect(ctx, icx - 1, bodyTop + 2, 2, Math.max(3, bodyH - 6), '#dcfce7');
  } else if (variant === 'gold') {
    pxRect(ctx, icx - half + 1, bodyTop, half * 2 - 2, bodyH - 1, '#9a6510');
    pxRect(ctx, icx - half + 2, bodyTop + 1, Math.max(2, half * 2 - 4), Math.floor(bodyH * 0.56), '#d49b27');
    pxRect(ctx, icx - half + 3, bodyTop + 2, Math.max(2, half * 2 - 6), Math.max(3, bodyH - 6), '#f5c84c');
    pxRect(ctx, icx - 1, bodyTop + 2, 2, Math.max(3, bodyH - 6), '#fff9c4');
  } else {
    pxRect(ctx, icx - half + 1, bodyTop, half * 2 - 2, bodyH - 1, '#1d4ed8');
    pxRect(ctx, icx - half + 2, bodyTop + 1, Math.max(2, half * 2 - 4), Math.floor(bodyH * 0.56), '#0284c7');
    pxRect(ctx, icx - half + 3, bodyTop + 2, Math.max(2, half * 2 - 6), Math.max(3, bodyH - 6), '#38bdf8');
    pxRect(ctx, icx - 1, bodyTop + 2, 2, Math.max(3, bodyH - 6), '#bae6fd');
  }

  pxRect(ctx, icx, yTop + 4, 1, h - 5, '#f5c84c');
  if (h >= 24) {
    pxRect(ctx, icx - half + 1, yTop + Math.floor(h * 0.54), half * 2 - 2, 1, '#f4ecdc');
  }
  pxRect(ctx, icx - half - 2, yTop + h - 1, half * 2 + 4, 2, '#9a6510');
  pxRect(ctx, icx - half - 1, yTop + h - 2, half * 2 + 2, 1, '#fff3b0');
}

/** Warm-ivory ashlar marble facade bay with gilded ribs, wainscot, buttresses & tall lancets. */
function drawPalaceWallBay(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  halfW: number,
  wallH: number,
  winCount: number,
  winVariant: ImperialGlass = 'azure'
): void {
  const xL = Math.round(cx - halfW);
  const wTot = Math.round(halfW * 2);
  const iy = Math.round(yTop);
  const ih = Math.round(wallH);

  pxRect(ctx, xL - 1, iy, wTot + 2, ih, '#3b3228');
  pxRect(ctx, xL + 1, iy + 2, wTot - 2, ih - 4, '#e3d8c4');
  pxRect(ctx, xL + 1, iy + 2, Math.max(2, Math.floor(wTot * 0.44)), ih - 4, '#f4ecdc');
  const shadeW = Math.max(2, Math.floor(wTot * 0.24));
  pxRect(ctx, xL + wTot - shadeW - 1, iy + 2, shadeW, ih - 4, '#c4b69e');

  for (let cy = iy + 10; cy < iy + ih - 10; cy += 10) {
    pxRect(ctx, xL + 3, cy, wTot - 6, 1, 'rgba(92, 78, 60, 0.22)');
  }
  for (let gx = xL + 12; gx < xL + wTot - 10; gx += 16) {
    pxRect(ctx, gx, iy + 5, 1, Math.max(4, ih - 14), 'rgba(212, 155, 39, 0.44)');
  }

  if (ih >= 26) {
    pxRect(ctx, xL + 1, iy + ih - 10, wTot - 2, 9, '#0f1738');
    pxRect(ctx, xL + 2, iy + ih - 8, wTot - 4, 6, '#172b69');
    pxRect(ctx, xL + 2, iy + ih - 10, wTot - 4, 2, '#f5c84c');
  }

  const pierW = wTot >= 32 ? 6 : 5;
  for (const dir of [-1, 1] as const) {
    const px = dir < 0 ? xL : xL + wTot - pierW;
    pxRect(ctx, px, iy, pierW, ih, '#3b3228');
    pxRect(ctx, px + 1, iy + 1, pierW - 2, ih - 2, dir < 0 ? '#f4ecdc' : '#ddd2be');
    pxRect(ctx, px + 1, iy + 1, 1, ih - 2, '#fffdf5');
    pxRect(ctx, px + pierW - 2, iy + 1, 1, ih - 2, '#d49b27');
  }

  pxRect(ctx, xL - 3, iy - 3, wTot + 6, 5, '#3b3228');
  pxRect(ctx, xL - 2, iy - 2, wTot + 4, 3, '#f4ecdc');
  pxRect(ctx, xL - 2, iy - 2, wTot + 4, 1, '#f5c84c');
  pxRect(ctx, xL + 1, iy + 2, wTot - 2, 2, 'rgba(15, 23, 42, 0.30)');
  for (let ix = xL + 3; ix < xL + wTot - 3; ix += 7) {
    pxRect(ctx, ix, iy + 2, 2, ix % 14 === 0 ? 3 : 2, '#d49b27');
  }

  if (winCount === 1) {
    const winW = Math.min(11, Math.max(7, wTot - 12));
    drawImperialLancet(ctx, cx, iy + 6, winW, Math.max(14, ih - 18), winVariant);
  } else if (winCount > 1) {
    const margin = Math.min(13, Math.max(9, Math.floor(wTot * 0.25)));
    const usable = Math.max(6, wTot - margin * 2);
    for (let i = 0; i < winCount; i++) {
      const frac = i / (winCount - 1);
      const wx = Math.round(xL + margin + frac * usable);
      const alt: ImperialGlass =
        winVariant === 'azure'
          ? i % 2 === 1 ? 'emerald' : 'azure'
          : winVariant;
      drawImperialLancet(ctx, wx, iy + 6, 9, Math.max(14, ih - 18), alt);
    }
  }
}

/** Faceted steep royal-sapphire & gold needle pinnacle spire (distinctly crisp 3D facets). */
function drawFacetedPalaceSpire(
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

  pxRect(ctx, icx - ihw, iby + 1, ihw * 2, 3, 'rgba(15, 23, 42, 0.32)');
  for (let dy = 0; dy <= ih; dy++) {
    const t = dy / ih;
    const hw = Math.max(0, Math.round(ihw * Math.pow(1 - t, 1.15)));
    const ry = iby - dy;
    pxRect(ctx, icx - hw - 1, ry, hw * 2 + 2, 1, '#0f1738');
    if (hw >= 1) {
      pxRect(ctx, icx - hw, ry, hw * 2, 1, dy % 5 === 0 ? '#111d4a' : '#22408f');
      pxRect(ctx, icx - hw, ry, Math.max(1, Math.floor(hw * 0.7)), 1, dy % 5 === 0 ? '#1d387d' : '#3b67ba');
      if (hw >= 4) {
        pxRect(ctx, icx - hw + 1, ry, Math.max(1, Math.floor(hw * 0.34)), 1, '#60a5fa');
      }
      pxRect(ctx, icx + hw - Math.max(1, Math.floor(hw * 0.45)), ry, Math.max(1, Math.floor(hw * 0.45)), 1, '#172b69');
      pxRect(ctx, icx - hw, ry, 1, 1, '#f5c84c');
      pxRect(ctx, icx + hw - 1, ry, 1, 1, '#d49b27');
    }
  }
  pxRect(ctx, icx - ihw - 2, iby - 2, ihw * 2 + 4, 3, '#4a2b06');
  pxRect(ctx, icx - ihw - 1, iby - 1, ihw * 2 + 2, 1, '#f5c84c');
  if (withStar) drawSovereignStar(ctx, icx, iby - ih - 2, 3);
}

/**
 * Distinct Sovereign Imperial Palace roofline: ribbed Royal-Sapphire-and-Gold
 * Cupola Dome seamlessly sweeping into a sleek gilded needle spire!
 */
function drawImperialSpireCupola(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  halfW: number,
  domeH: number,
  spireH: number,
  withStar = true
): void {
  const icx = Math.round(cx);
  const iby = Math.round(baseY);
  const ihw = Math.max(8, Math.round(halfW));
  const idh = Math.max(10, Math.round(domeH));

  // Eave overhang shadow & gilded collar ring
  pxRect(ctx, icx - ihw - 1, iby + 1, ihw * 2 + 2, 3, 'rgba(15, 23, 42, 0.34)');
  for (let dy = 0; dy <= idh; dy++) {
    const t = dy / idh;
    const hw = Math.max(3, Math.round(ihw * Math.sqrt(Math.max(0, 1 - t * t * 0.88))));
    const ry = iby - dy;
    pxRect(ctx, icx - hw - 1, ry, hw * 2 + 2, 1, '#0f1738');
    pxRect(ctx, icx - hw, ry, hw * 2, 1, dy < idh * 0.36 ? '#172b69' : '#22408f');
    pxRect(ctx, icx - hw, ry, Math.max(2, Math.floor(hw * 0.62)), 1, '#3b67ba');
    if (hw >= 6 && dy > 2) {
      pxRect(ctx, icx - Math.floor(hw * 0.56), ry, Math.max(2, Math.floor(hw * 0.22)), 1, '#93c0f5');
    }
    // Gleaming vertical gold meridian ribs
    for (const frac of [-0.55, 0, 0.55]) {
      pxRect(ctx, Math.round(icx + hw * frac), ry, 1, 1, '#f5c84c');
    }
  }
  pxRect(ctx, icx - ihw - 2, iby - 2, ihw * 2 + 4, 3, '#4a2b06');
  pxRect(ctx, icx - ihw - 1, iby - 1, ihw * 2 + 2, 1, '#f5c84c');

  // Sleek gilded lantern pedestal collar & tapering sapphire-gold needle spire
  const neckY = iby - idh;
  const neckHalf = Math.max(5, Math.round(ihw * 0.38));
  pxRect(ctx, icx - neckHalf - 2, neckY - 3, neckHalf * 2 + 4, 4, '#4a2b06');
  pxRect(ctx, icx - neckHalf - 1, neckY - 2, neckHalf * 2 + 2, 2, '#f5c84c');
  drawFacetedPalaceSpire(ctx, icx, neckY - 3, neckHalf + 1, spireH, false);
  if (withStar) {
    drawSovereignStar(ctx, icx, neckY - 3 - spireH - 2, 4, '#ffffff', '#f5c84c');
  }
}

/** Slender ivory-gold miniature palace lantern spire flanking grand stairs. */
function drawPalaceLanternSpire(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  h: number
): void {
  const icx = Math.round(cx);
  const iby = Math.round(baseY);
  const lh = Math.max(12, Math.round(h));
  const tipH = Math.round(lh * 0.36);

  drawPixelRadialGlow(ctx, icx, iby - Math.round(lh * 0.55), 11, 8, 250, 204, 21, 0.22, 3);
  pxRect(ctx, icx - 4, iby - 3, 8, 4, '#3b3228');
  pxRect(ctx, icx - 3, iby - 2, 6, 2, '#d49b27');
  pxRect(ctx, icx - 3, iby - lh + tipH, 6, lh - tipH - 2, '#4a2b06');
  pxRect(ctx, icx - 2, iby - lh + tipH + 1, 4, lh - tipH - 4, '#f5c84c');
  pxRect(ctx, icx - 1, iby - lh + tipH + 2, 2, Math.max(2, lh - tipH - 6), '#fff9c4');
  for (let dy = 0; dy <= tipH; dy++) {
    const hw = Math.max(1, Math.round(3 * (1 - dy / Math.max(1, tipH))));
    const sy = Math.round(iby - lh + tipH - dy);
    pxRect(ctx, icx - hw - 1, sy, hw * 2 + 2, 1, '#0f1738');
    pxRect(ctx, icx - hw, sy, hw * 2, 1, dy > tipH * 0.5 ? '#f5c84c' : '#22408f');
  }
}

/**
 * Sky Citadel -> Colossal Multi-Tiered Sovereign Aerie Palace (28x14 tiles)
 * Footprint: x: 26..53, y: 4..17 (448 x 224 px, cx=640, baseY=288)
 *  - Full-width arched undercroft plinth + twin starry royal reflection basins (ZERO grey ovals!)
 *  - 7-layer back-to-front imperial palace composition:
 *      Layer 1: Sweeping 2-story colonnade wings + inner curtain needle turrets
 *      Layer 2: Outer 2-tier corner bastion towers with crenelations & imperial cupolas
 *      Layer 3: Double-decked vaulted aerial sky-bridges
 *      Layer 4: Twin 3-tier octagonal belvederes crowned by tall sapphire-gold cupola spires
 *      Layer 5: 3-tier central sovereign keep, rose window, burgundy tapestry, steep gable portal & grand stairs
 *      Layer 6: Detached Floating Aether Crown Sanctum hovering above glowing astrolabe gap
 */
export function drawSkyCitadel(ctx: CanvasRenderingContext2D): void {
  if (tryBlitCustomMonumentSprite(ctx, 'citadel')) return;

  const st = SKY_CASTLE_STRUCTURES.citadel;
  const x = st.x * T; // 416
  const y = st.y * T; // 64
  const w = st.w * T; // 448
  const h = st.h * T; // 224
  const cx = x + w / 2; // 640
  const baseY = y + h; // 288

  // ── 0. Tight Architectural SE Ground Shadow & Full-Width Arched Undercroft Arcade Plinth ──
  pxRect(ctx, x + 4, baseY + 1, w + 4, 7, 'rgba(15, 23, 42, 0.28)');
  pxRect(ctx, x - 2, baseY - 26, w + 4, 30, '#2a1d10');
  pxRect(ctx, x, baseY - 24, w, 26, '#172b69');
  pxRect(ctx, x + 2, baseY - 22, w - 4, 20, '#f4ecdc');
  pxRect(ctx, x + 2, baseY - 24, w - 4, 3, '#f5c84c');
  pxRect(ctx, x + 2, baseY - 4, w - 4, 4, '#a6977e');
  // Miniature pointed palace undercroft arches (skip central staircase mouth cx±44)
  for (let bx = x + 10; bx <= x + w - 18; bx += 16) {
    if (Math.abs(bx + 5 - cx) < 46) continue;
    drawImperialLancet(ctx, bx + 5, baseY - 19, 9, 13, bx % 32 === 0 ? 'emerald' : 'azure');
  }
  // Vertical grounded buttress pier bases aligning with upper tower piers
  for (const off of [-224, -180, -142, -114, -74, -44, 40, 70, 110, 138, 176, 220]) {
    pxRect(ctx, cx + off, baseY - 25, 4, 27, '#3b3228');
    pxRect(ctx, cx + off + 1, baseY - 24, 2, 25, '#fffdf5');
  }
  // Twin inset starry sapphire & emerald royal reflection basins (cx±156, y=282)
  for (const dir of [-1, 1] as const) {
    const kx = cx + dir * 156;
    const ky = baseY - 6;
    pxRect(ctx, kx - 22, ky - 5, 44, 10, '#3b3228');
    pxRect(ctx, kx - 20, ky - 4, 40, 8, '#f5c84c');
    pxRect(ctx, kx - 18, ky - 3, 36, 6, '#0c1f4a');
    pxRect(ctx, kx - 16, ky - 2, 32, 4, '#1d4ed8');
    pxRect(ctx, kx - 10, ky - 1, 8, 1, '#4ade80');
    pxRect(ctx, kx + 4, ky, 7, 1, '#67e8f9');
    pxRect(ctx, kx - 1, ky - 1, 2, 1, '#ffffff');
  }

  // ── Layer 1: Sweeping Rear 2-Story Palace Curtain Wings & Inner Curtain Needle Turrets ──
  const drawCurtainWing = (wx: number, ww: number) => {
    const wCx = wx + ww / 2;
    drawPalaceWallBay(ctx, wCx, 152, ww / 2, 130, 0, 'azure');
    // Upper story (152..212): 3 recessed arched stained-glass loggia bays
    for (let i = 0; i < 3; i++) {
      const lx = Math.round(wx + 18 + i * ((ww - 36) / 2));
      drawImperialLancet(ctx, lx, 160, 14, 44, i === 1 ? 'emerald' : 'azure');
    }
    // Bold horizontal gilded gallery cornice separating Story 1 & Story 2 (212..218)
    pxRect(ctx, wx - 2, 212, ww + 4, 6, '#4a2b06');
    pxRect(ctx, wx - 1, 213, ww + 2, 4, '#f4ecdc');
    pxRect(ctx, wx - 1, 212, ww + 2, 1, '#f5c84c');
    for (let bx = wx + 4; bx < wx + ww - 4; bx += 7) {
      pxRect(ctx, bx, 214, 2, 2, '#b8ab96');
    }
    // Lower story (218..282): 3 tall pointed imperial lancets
    for (let i = 0; i < 3; i++) {
      const lx = Math.round(wx + 18 + i * ((ww - 36) / 2));
      drawImperialLancet(ctx, lx, 224, 12, 44, i % 2 === 0 ? 'gold' : 'azure');
    }
    // Deep 3/4 shingled royal-sapphire hip roof (y=154, h=26, ridge 128)
    draw34HipRoof(ctx, wx - 4, 154, ww + 8, 26, ww - 22, SAPPHIRE_ROOF, true);
  };
  drawCurtainWing(cx - 178, 114);
  drawCurtainWing(cx + 64, 114);

  // Inner Flanking Curtain Needle Turrets (cx ± 162, peak 72 px)
  for (const dir of [-1, 1] as const) {
    const ix = cx + dir * 162;
    drawPalaceWallBay(ctx, ix, 118, 11, 164, 1, 'azure');
    drawFacetedPalaceSpire(ctx, ix, 118, 12, 46, true);
  }

  // ── Layer 2: Outer 2-Tier Imperial Corner Bastion Towers (cx ± 202) ──
  for (const dir of [-1, 1] as const) {
    const bx = cx + dir * 202;
    // Lower wider fortified bastion (halfW=27, y=178..282)
    drawPalaceWallBay(ctx, bx, 178, 27, 104, 0, 'azure');
    drawImperialLancet(ctx, bx - 15, 198, 9, 44, 'emerald');
    drawImperialLancet(ctx, bx + 15, 198, 9, 44, 'gold');
    drawTowerBanner(ctx, bx, 192, 42);
    // Projecting crenelated marble & gold battlement terrace (y=170..178, w=60)
    pxRect(ctx, bx - 29, 178, 58, 4, 'rgba(15, 23, 42, 0.34)');
    pxRect(ctx, bx - 30, 170, 60, 8, '#3b3228');
    pxRect(ctx, bx - 29, 171, 58, 6, '#ddd2be');
    pxRect(ctx, bx - 29, 171, 58, 1, '#f5c84c');
    drawCrenelations(ctx, bx - 30, 170, 60);
    // Stepped narrower upper imperial watch-tower (halfW=20, y=134..170)
    drawPalaceWallBay(ctx, bx, 134, 20, 36, 2, 'azure');
    drawImperialSpireCupola(ctx, bx, 134, 21, 18, 26, true);
    drawTurretFlag(ctx, bx + dir * 18, 170, '#38bdf8');
  }

  // ── Layer 3: Double-Decked Vaulted Aerial Sky-Bridges (cx-102..cx+102, y=136..162) ──
  const brX0 = cx - 102;
  const brX1 = cx + 102;
  const brW = brX1 - brX0;
  // Lower vaulted stone arcade (150..162)
  pxRect(ctx, brX0, 150, brW, 12, '#3b3228');
  pxRect(ctx, brX0, 150, brW, 10, '#c4b69e');
  for (let i = 0; i < 8; i++) {
    const ax = Math.round(brX0 + (i + 0.5) * (brW / 8));
    drawPixelEllipse(ctx, ax, 161, Math.floor(brW / 18), 6, '#3b3228');
    drawPixelEllipse(ctx, ax, 162, Math.floor(brW / 20), 5, '#1c2a46');
  }
  // Upper open gilded marble sky-walk gallery (136..150)
  pxRect(ctx, brX0, 136, brW, 14, '#3b3228');
  pxRect(ctx, brX0, 137, brW, 12, '#f4ecdc');
  pxRect(ctx, brX0, 136, brW, 2, '#f5c84c');
  pxRect(ctx, brX0, 147, brW, 2, '#d49b27');
  for (let gx = brX0 + 8; gx < brX1 - 6; gx += 12) {
    pxRect(ctx, gx, 139, 5, 8, '#1d387d');
    pxRect(ctx, gx + 1, 139, 3, 7, '#60a5fa');
  }

  // ── Layer 4: Twin Monumental 3-Tier Octagonal Belvedere Towers (cx ± 114) ──
  for (const dir of [-1, 1] as const) {
    const tx = cx + dir * 114;
    // Stage 1: Base (halfW=25, y=198..282)
    drawPalaceWallBay(ctx, tx, 198, 25, 84, 0, 'azure');
    pxRect(ctx, tx - 24, 199, 7, 81, '#fffdf5');
    pxRect(ctx, tx + 17, 199, 7, 81, '#b8ab96');
    drawImperialLancet(ctx, tx - 13, 210, 8, 52, 'gold');
    drawImperialLancet(ctx, tx + 13, 210, 8, 52, 'gold');
    drawTowerBanner(ctx, tx, 208, 42);
    // Projecting gilded balcony collar (193..198)
    pxRect(ctx, tx - 26, 198, 52, 3, 'rgba(15, 23, 42, 0.34)');
    pxRect(ctx, tx - 27, 193, 54, 6, '#3b3228');
    pxRect(ctx, tx - 26, 194, 52, 4, '#f4ecdc');
    pxRect(ctx, tx - 26, 193, 52, 1, '#f5c84c');
    // Stage 2: Mid Gallery (halfW=22, y=142..193)
    drawPalaceWallBay(ctx, tx, 142, 22, 51, 0, 'azure');
    drawImperialLancet(ctx, tx, 148, 12, 38, 'emerald');
    // Stage 3: Open Golden-Pillared Octagonal Belvedere (116..142) + Tall Cupola Spire (peak 54 px!)
    pxRect(ctx, tx - 24, 138, 48, 5, '#3b3228');
    pxRect(ctx, tx - 23, 139, 46, 3, '#f4ecdc');
    pxRect(ctx, tx - 23, 138, 46, 1, '#f5c84c');
    pxRect(ctx, tx - 18, 116, 36, 22, '#0f1738');
    pxRect(ctx, tx - 15, 118, 30, 19, '#1e3a6e');
    pxRect(ctx, tx - 11, 120, 22, 15, '#60a5fa');
    // 4 slender gilded marble belvedere pillars
    for (const px of [tx - 19, tx - 7, tx + 4, tx + 16]) {
      pxRect(ctx, px, 116, 4, 22, '#3b3228');
      pxRect(ctx, px + 1, 116, 2, 22, '#fffdf5');
      pxRect(ctx, px, 115, 4, 2, '#f5c84c');
    }
    pxRect(ctx, tx - 23, 114, 46, 4, '#4a2b06');
    pxRect(ctx, tx - 22, 115, 44, 2, '#f5c84c');
    // Tall ribbed sapphire-gold imperial cupola + needle spire (baseY=114, domeH=24, spireH=34 -> star ~54 px!)
    drawImperialSpireCupola(ctx, tx, 114, 22, 24, 34, true);
  }

  // ── Layer 5: Monumental 3-Tier Central Sovereign Keep & Flanking Keep Pinnacles ──
  // Twin slender Keep Corner Pinnacle Turrets (cx ± 64, peak 76 px)
  for (const dir of [-1, 1] as const) {
    const px = cx + dir * 64;
    drawPalaceWallBay(ctx, px, 110, 9, 170, 1, 'azure');
    drawFacetedPalaceSpire(ctx, px, 110, 10, 34, true);
  }

  // Main Keep deep 3/4 royal-sapphire hip roof (y=114, h=24, ridge 90 px)
  draw34HipRoof(ctx, cx - 68, 114, 136, 24, 84, SAPPHIRE_ROOF, true);

  // Tier 2 Upper Keep Clerestory (y=112..182)
  drawPalaceWallBay(ctx, cx, 112, 64, 70, 0, 'azure');
  drawRoseWindow(ctx, cx, 146, 17, 'sovereign');
  drawImperialLancet(ctx, cx - 42, 124, 13, 44, 'azure');
  drawImperialLancet(ctx, cx + 42, 124, 13, 44, 'azure');

  // Tier 1 Ground Keep Facade (y=184..284)
  drawPalaceWallBay(ctx, cx, 184, 64, 100, 0, 'emerald');
  drawImperialLancet(ctx, cx - 48, 200, 12, 64, 'emerald');
  drawImperialLancet(ctx, cx + 48, 200, 12, 64, 'emerald');

  // Solid Carved Royal Sovereign Balcony (cx-56..cx+56, y=178..188 — solid stone behind balusters!)
  pxRect(ctx, cx - 55, 178, 110, 10, '#a6977e');
  pxRect(ctx, cx - 56, 187, 112, 4, 'rgba(15, 23, 42, 0.36)');
  pxRect(ctx, cx - 56, 184, 112, 4, '#3b3228');
  pxRect(ctx, cx - 55, 184, 110, 3, '#f4ecdc');
  pxRect(ctx, cx - 56, 178, 112, 2, '#4a2b06');
  pxRect(ctx, cx - 55, 178, 110, 1, '#f5c84c');
  for (let bx = cx - 52; bx <= cx + 52; bx += 5) {
    pxRect(ctx, bx, 180, 2, 4, '#f4ecdc');
  }
  // Royal Burgundy & Gold Sovereign Ceremonial Tapestry Drape
  pxRect(ctx, cx - 16, 180, 32, 19, '#5b1224');
  pxRect(ctx, cx - 14, 181, 28, 16, '#9c213d');
  pxRect(ctx, cx - 15, 180, 2, 19, '#f5c84c');
  pxRect(ctx, cx + 13, 180, 2, 19, '#f5c84c');
  pxRect(ctx, cx - 4, 186, 8, 6, '#f5c84c');
  pxRect(ctx, cx - 2, 188, 4, 3, '#4ade80'); // Rayquaza emerald crest diamond

  // Steep White-Marble & Burnished-Gold Imperial Gable Entrance (y=190..230, halfW=38)
  for (let row = 0; row <= 40; row++) {
    const hw = Math.max(2, Math.round(row * 0.95));
    const gy = 190 + row;
    pxRect(ctx, cx - hw - 3, gy, hw * 2 + 6, 1, '#2a1d10');
    pxRect(ctx, cx - hw - 1, gy, hw * 2 + 2, 1, row % 8 === 0 ? '#f5c84c' : '#f4ecdc');
    if (hw > 4) {
      pxRect(ctx, cx - hw + 3, gy, Math.max(1, (hw - 3) * 2), 1, row % 2 === 0 ? '#172b69' : '#22408f');
    }
  }
  drawPixelEllipse(ctx, cx, 212, 8, 8, '#9a6510');
  drawPixelEllipse(ctx, cx, 212, 6, 6, '#f5c84c');
  pxRect(ctx, cx - 2, 210, 4, 4, '#38bdf8');
  drawSovereignStar(ctx, cx, 188, 4);

  // Monumental Recessed Pointed Sovereign Palace Portal (aligned dead-center to xs:[39,40], y:18)
  drawImperialLancet(ctx, cx, 224, 42, 62, 'portal');
  drawPixelRadialGlow(ctx, cx, 286, 36, 15, 250, 204, 21, 0.24, 3);

  // Sweeping Wide Imperial Marble & Burgundy-Velvet Grand Staircase (cx-42..cx+42, y=278..296)
  pxRect(ctx, cx - 44, 278, 88, 20, '#3b3228');
  for (let s = 0; s < 5; s++) {
    const sy = 278 + s * 4;
    pxRect(ctx, cx - 42, sy, 84, 4, s % 2 === 0 ? '#f4ecdc' : '#e8dfd0');
    pxRect(ctx, cx - 42, sy, 84, 1, '#fffdf5');
    pxRect(ctx, cx - 42, sy + 3, 84, 1, '#a6977e');
  }
  // Central 32 px burgundy-and-gold royal carpet runner cascading cleanly down stairs
  pxRect(ctx, cx - 16, 278, 32, 20, '#5b1224');
  pxRect(ctx, cx - 14, 278, 28, 20, '#9c213d');
  pxRect(ctx, cx - 15, 278, 2, 20, '#f5c84c');
  pxRect(ctx, cx + 13, 278, 2, 20, '#f5c84c');
  for (let s = 0; s < 5; s++) {
    pxRect(ctx, cx - 14, 278 + s * 4 + 3, 28, 1, 'rgba(38, 6, 14, 0.55)');
  }
  // 2 Pairs of Tall Glowing Golden Palace Lantern Spires flanking grand staircase
  drawPalaceLanternSpire(ctx, cx - 42, 294, 22);
  drawPalaceLanternSpire(ctx, cx + 42, 294, 22);
  drawPalaceLanternSpire(ctx, cx - 28, 286, 18);
  drawPalaceLanternSpire(ctx, cx + 28, 286, 18);

  // Twin Carved Jade-Emerald & Gold Rayquaza Dragon Statues guarding grand stairs
  drawRayquazaDragonStatue(ctx, cx - 76, baseY + 2, 1);
  drawRayquazaDragonStatue(ctx, cx + 76, baseY + 2, -1);

  // ── Layer 6: Detached Floating Aether Crown Sanctum (y=30..100 px) ──
  // Gilded marble levitation cradle seated on keep hip roof ridge (92..100)
  pxRect(ctx, cx - 24, 93, 48, 7, '#4a2b06');
  pxRect(ctx, cx - 22, 94, 44, 5, '#f4ecdc');
  pxRect(ctx, cx - 20, 91, 40, 3, '#f5c84c');
  // Twin delicate golden Aether anchor finials flanking levitation gap
  for (const fx of [cx - 32, cx + 30]) {
    pxRect(ctx, fx, 78, 3, 16, '#4a2b06');
    pxRect(ctx, fx + 1, 78, 1, 16, '#f5c84c');
    pxRect(ctx, fx - 1, 76, 5, 3, '#38bdf8');
  }

  // Open luminous sky levitation gap (74..92 px) with Astrolabe Rings & Azure Sky-Diamond!
  drawPixelRadialGlow(ctx, cx, 82, 36, 18, 56, 189, 248, 0.30, 4);
  drawPixelRadialGlow(ctx, cx, 82, 22, 12, 250, 204, 21, 0.22, 3);
  drawAstrolabeArc(ctx, cx, 83, 30, 7, -0.06, false);
  for (let dy = -7; dy <= 7; dy++) {
    const hw = Math.max(0, 6 - Math.abs(dy));
    pxRect(ctx, cx - hw - 1, 83 + dy, hw * 2 + 2, 1, '#0f1738');
    if (hw > 0) {
      pxRect(ctx, cx - hw, 83 + dy, hw * 2, 1, dy < 0 ? '#bae6fd' : '#38bdf8');
    }
  }
  drawAstrolabeArc(ctx, cx, 83, 30, 7, -0.06, true);

  // Detached Floating Imperial Crown Sanctum (30..74 px)
  // Sculpted inverted ivory-and-gold floating keel (66..74)
  for (let dy = 0; dy <= 7; dy++) {
    const hw = Math.max(3, 24 - dy * 3);
    pxRect(ctx, cx - hw - 1, 66 + dy, hw * 2 + 2, 1, '#3b3228');
    pxRect(ctx, cx - hw, 66 + dy, hw * 2, 1, dy < 3 ? '#f4ecdc' : '#d49b27');
  }
  // Glowing 4-pillar golden-pillared sky-lantern chamber (52..66)
  pxRect(ctx, cx - 20, 52, 40, 14, '#0f1738');
  pxRect(ctx, cx - 17, 54, 34, 10, '#38bdf8');
  pxRect(ctx, cx - 12, 55, 24, 8, '#e0f2fe');
  pxRect(ctx, cx - 5, 56, 10, 6, '#ffffff');
  for (const lx of [cx - 21, cx - 8, cx + 6, cx + 19]) {
    pxRect(ctx, lx, 52, 3, 14, '#3b3228');
    pxRect(ctx, lx + 1, 52, 1, 14, '#f5c84c');
  }
  // Faceted royal-sapphire & gold crown dome-spire (35..52) + radiant Sovereign Star (cx, 32, r=6)!
  drawImperialSpireCupola(ctx, cx, 52, 22, 10, 7, false);
  drawSovereignStar(ctx, cx, 32, 6, '#ffffff', '#f5c84c');
}
