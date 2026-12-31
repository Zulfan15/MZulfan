import { SKY_CASTLE_STRUCTURES } from '../../skyCastleMap';
import {
  drawPixelEllipse,
  drawPixelRadialGlow,
  pxRect,
  T,
} from '../skyCastleArtHelpers';
import { tryBlitCustomMonumentSprite } from './skyCastleBuildingKit';

/** Crisp pixel-stepped 8-pointed radiant golden Seraph Star finial. */
function drawSeraphStar(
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
  // Subtle warm halo
  drawPixelRadialGlow(ctx, icx, icy, ir + 4, ir + 4, 250, 204, 21, 0.22, 3);
  // Cardinal gold beams
  pxRect(ctx, icx - 1, icy - ir, 3, ir * 2 + 1, '#9a6510');
  pxRect(ctx, icx - ir, icy - 1, ir * 2 + 1, 3, '#9a6510');
  pxRect(ctx, icx, icy - ir, 1, ir * 2 + 1, coreCol);
  pxRect(ctx, icx - ir, icy, ir * 2 + 1, 1, coreCol);
  // Diagonal crystal-gold rays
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
 * True ogival pointed Gothic cathedral arch (inspired by Frostspire's lancets)
 * dressed in bronze/ivory/gold frames with Azure, Amethyst, Portal, or Bell fill.
 */
function drawPointedCathedralArch(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  w: number,
  h: number,
  variant: 'azure' | 'amethyst' | 'portal' | 'bell'
): void {
  const icx = Math.round(cx);
  const half = Math.max(3, Math.floor(w / 2));
  const archH = Math.min(Math.floor(h * 0.42), half + 4);
  const bodyTop = Math.round(yTop + archH);

  // Pointed ogival upper arch scanlines
  for (let dy = 0; dy <= archH; dy++) {
    const t = dy / Math.max(1, archH);
    const rowW = Math.max(1, Math.round(half * Math.pow(t, 0.72)));
    const ry = Math.round(yTop + dy);
    pxRect(ctx, icx - rowW - 2, ry, rowW * 2 + 4, 1, '#2a1d10');
    pxRect(ctx, icx - rowW - 1, ry, rowW * 2 + 2, 1, dy % 3 === 0 ? '#f5c84c' : '#f4ecdc');
    if (rowW > 1) {
      const glassCol =
        variant === 'portal'
          ? t < 0.48
            ? '#38bdf8'
            : '#f5c84c'
          : variant === 'bell'
            ? '#172b69'
            : variant === 'amethyst'
              ? t < 0.45
                ? '#c084fc'
                : '#7c3aed'
              : t < 0.45
                ? '#7dd3fc'
                : '#0284c7';
      pxRect(ctx, icx - rowW + 1, ry, Math.max(1, rowW * 2 - 2), 1, glassCol);
      if (variant !== 'bell') {
        pxRect(ctx, icx, ry, 1, 1, '#fff9c4');
      }
    }
  }

  // Vertical lancet body below arch springline
  const bodyH = Math.max(4, h - archH);
  pxRect(ctx, icx - half - 2, bodyTop, half * 2 + 4, bodyH + 1, '#2a1d10');
  pxRect(ctx, icx - half - 1, bodyTop, half * 2 + 2, bodyH, '#f4ecdc');

  if (variant === 'portal') {
    pxRect(ctx, icx - half + 1, bodyTop, half * 2 - 2, bodyH - 1, '#0f1738');
    pxRect(ctx, icx - half + 3, bodyTop + 1, Math.max(2, half * 2 - 6), bodyH - 3, '#172b69');
    pxRect(
      ctx,
      icx - Math.max(2, Math.floor(half * 0.56)),
      bodyTop + 2,
      Math.max(4, Math.floor(half * 1.12)),
      bodyH - 5,
      '#22408f'
    );
    // Warm golden sanctuary glow pouring between ajar cathedral doors
    pxRect(
      ctx,
      icx - Math.max(2, Math.floor(half * 0.25)),
      bodyTop + 4,
      Math.max(4, Math.floor(half * 0.5)),
      Math.max(4, bodyH - 6),
      '#f5c84c'
    );
    pxRect(ctx, icx - 1, bodyTop + 6, 2, Math.max(4, bodyH - 8), '#fff9c4');
    // Delicate golden Gothic tracery crossbars across portal fanlight
    for (let fy = yTop + 8; fy < yTop + h - 8; fy += 11) {
      pxRect(ctx, icx - Math.max(2, half - 2), fy, Math.max(4, (half - 2) * 2), 1, '#f5c84c');
    }
  } else if (variant === 'bell') {
    // Deep midnight-sapphire belfry chamber framing suspended golden Sky-Bell
    pxRect(ctx, icx - half + 1, bodyTop, half * 2 - 2, bodyH - 1, '#0f1738');
    pxRect(ctx, icx - half + 2, bodyTop + 1, half * 2 - 4, bodyH - 3, '#1d387d');
    const bellY = bodyTop + Math.floor(bodyH * 0.28);
    pxRect(ctx, icx - 1, bodyTop, 2, Math.max(2, bellY - bodyTop), '#4a2b06');
    pxRect(ctx, icx - 5, bellY, 10, 9, '#9a6510');
    pxRect(ctx, icx - 4, bellY + 1, 8, 7, '#f5c84c');
    pxRect(ctx, icx - 3, bellY + 1, 3, 5, '#fff3b0');
    pxRect(ctx, icx - 2, bellY + 8, 4, 3, '#f5c84c');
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

  // Gilded center mullion & horizontal transom + carved marble sill
  if (variant !== 'bell') {
    pxRect(ctx, icx, yTop + 4, 1, h - 5, '#f5c84c');
    if (h >= 24) {
      pxRect(ctx, icx - half + 1, yTop + Math.floor(h * 0.54), half * 2 - 2, 1, '#f4ecdc');
    }
  }
  pxRect(ctx, icx - half - 2, yTop + h - 1, half * 2 + 4, 2, '#9a6510');
  pxRect(ctx, icx - half - 1, yTop + h - 2, half * 2 + 2, 1, '#fff3b0');
}

/** Slender ivory-gold miniature pinnacle lantern spire (flanking portal & stairs). */
function drawGoldLanternSpire(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  h: number
): void {
  const icx = Math.round(cx);
  const iby = Math.round(baseY);
  const lh = Math.max(10, Math.round(h));
  const tipH = Math.round(lh * 0.36);

  drawPixelRadialGlow(ctx, icx, iby - Math.round(lh * 0.55), 10, 8, 250, 204, 21, 0.22, 3);
  pxRect(ctx, icx - 4, iby - 3, 8, 4, '#3b3228');
  pxRect(ctx, icx - 3, iby - 2, 6, 2, '#d49b27');
  // Glowing golden glass prism body
  pxRect(ctx, icx - 3, iby - lh + tipH, 6, lh - tipH - 2, '#4a2b06');
  pxRect(ctx, icx - 2, iby - lh + tipH + 1, 4, lh - tipH - 4, '#f5c84c');
  pxRect(ctx, icx - 1, iby - lh + tipH + 2, 2, Math.max(2, lh - tipH - 6), '#fff9c4');
  // Pointed royal sapphire spirelet cap
  for (let dy = 0; dy <= tipH; dy++) {
    const hw = Math.max(1, Math.round(3 * (1 - dy / Math.max(1, tipH))));
    const sy = Math.round(iby - lh + tipH - dy);
    pxRect(ctx, icx - hw - 1, sy, hw * 2 + 2, 1, '#0f1738');
    pxRect(ctx, icx - hw, sy, hw * 2, 1, dy > tipH * 0.5 ? '#f5c84c' : '#22408f');
  }
}

/**
 * Warm-ivory marble ashlar Gothic facade panel with vertical gilded ribs,
 * deep royal-sapphire & gold base wainscot, bold corner buttress piers,
 * carved cornice with hanging gilded corbels, and ultra-tall lancet windows.
 */
function drawCathedralWallPanel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  halfW: number,
  wallH: number,
  winCount: number,
  preferAmethyst = false,
  withCornerLanterns = false
): void {
  const xL = Math.round(cx - halfW);
  const wTot = Math.round(halfW * 2);
  const iy = Math.round(yTop);
  const ih = Math.round(wallH);

  // Warm ivory-cream marble body with crisp NW sunlit / SE shaded bevels
  pxRect(ctx, xL - 1, iy, wTot + 2, ih, '#3b3228');
  pxRect(ctx, xL + 1, iy + 2, wTot - 2, ih - 4, '#e3d8c4');
  pxRect(ctx, xL + 1, iy + 2, Math.max(2, Math.floor(wTot * 0.44)), ih - 4, '#f4ecdc');
  const shadeW = Math.max(2, Math.floor(wTot * 0.24));
  pxRect(ctx, xL + wTot - shadeW - 1, iy + 2, shadeW, ih - 4, '#c4b69e');

  // Subtle horizontal ashlar joints + vertical gilded stone ribs
  for (let cy = iy + 10; cy < iy + ih - 10; cy += 10) {
    pxRect(ctx, xL + 3, cy, wTot - 6, 1, 'rgba(92, 78, 60, 0.22)');
  }
  for (let gx = xL + 12; gx < xL + wTot - 10; gx += 16) {
    pxRect(ctx, gx, iy + 5, 1, Math.max(4, ih - 14), 'rgba(212, 155, 39, 0.45)');
  }

  // Deep royal-sapphire & gold base wainscot anchoring facade solidly
  if (ih >= 26) {
    pxRect(ctx, xL + 1, iy + ih - 10, wTot - 2, 9, '#0f1738');
    pxRect(ctx, xL + 2, iy + ih - 8, wTot - 4, 6, '#172b69');
    pxRect(ctx, xL + 2, iy + ih - 10, wTot - 4, 2, '#f5c84c');
  }

  // Bold ivory-gold vertical corner buttress piers (5-6 px wide)
  const pierW = wTot >= 32 ? 6 : 5;
  for (const dir of [-1, 1] as const) {
    const px = dir < 0 ? xL : xL + wTot - pierW;
    pxRect(ctx, px, iy, pierW, ih, '#3b3228');
    pxRect(ctx, px + 1, iy + 1, pierW - 2, ih - 2, dir < 0 ? '#f4ecdc' : '#ddd2be');
    pxRect(ctx, px + 1, iy + 1, 1, ih - 2, '#fffdf5');
    pxRect(ctx, px + pierW - 2, iy + 1, 1, ih - 2, '#d49b27');
  }

  // Projecting carved ivory-and-gold top cornice with hanging gilded corbels
  pxRect(ctx, xL - 3, iy - 3, wTot + 6, 5, '#3b3228');
  pxRect(ctx, xL - 2, iy - 2, wTot + 4, 3, '#f4ecdc');
  pxRect(ctx, xL - 2, iy - 2, wTot + 4, 1, '#f5c84c');
  pxRect(ctx, xL + 1, iy + 2, wTot - 2, 2, 'rgba(15, 23, 42, 0.30)');
  for (let ix = xL + 3; ix < xL + wTot - 3; ix += 7) {
    pxRect(ctx, ix, iy + 2, 2, ix % 14 === 0 ? 3 : 2, '#d49b27');
  }

  // Ultra-tall slender pointed Gothic lancets alternating azure & amethyst glass
  if (winCount === 1) {
    const winW = Math.min(11, Math.max(7, wTot - 12));
    drawPointedCathedralArch(
      ctx,
      cx,
      iy + 6,
      winW,
      Math.max(16, ih - 18),
      preferAmethyst ? 'amethyst' : 'azure'
    );
  } else if (winCount > 1) {
    const margin = Math.min(13, Math.max(9, Math.floor(wTot * 0.25)));
    const usable = Math.max(6, wTot - margin * 2);
    for (let i = 0; i < winCount; i++) {
      const frac = i / (winCount - 1);
      const wx = Math.round(xL + margin + frac * usable);
      const variant = preferAmethyst || i % 2 === 1 ? 'amethyst' : 'azure';
      drawPointedCathedralArch(ctx, wx, iy + 6, 9, Math.max(16, ih - 18), variant);
    }
  }

  if (withCornerLanterns) {
    for (const dir of [-1, 1] as const) {
      drawGoldLanternSpire(ctx, dir < 0 ? xL + 8 : xL + wTot - 8, iy + ih - 8, 14);
    }
  }
}

/**
 * Steep soaring needle-sharp faceted royal-sapphire Gothic spire with shingle
 * courses, gleaming burnished gold corner ribs, collar band, and optional star tip.
 */
function drawFacetedSapphireSpire(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  halfW: number,
  h: number,
  withStarTip = true
): void {
  const icx = Math.round(cx);
  const iby = Math.round(baseY);
  const ihw = Math.max(4, Math.round(halfW));
  const ih = Math.max(18, Math.round(h));

  // Crisp eave shadow beneath spire skirt
  pxRect(ctx, icx - ihw, iby + 1, ihw * 2, 3, 'rgba(15, 23, 42, 0.34)');

  // Faceted tapering scanlines
  for (let dy = 0; dy <= ih; dy++) {
    const t = dy / ih;
    const hw = Math.max(0, Math.round(ihw * Math.pow(1 - t, 1.18)));
    const ry = iby - dy;
    pxRect(ctx, icx - hw - 1, ry, hw * 2 + 2, 1, '#0f1738');
    if (hw >= 1) {
      // Shaded base center royal sapphire
      pxRect(ctx, icx - hw, ry, hw * 2, 1, dy % 5 === 0 ? '#111d4a' : '#22408f');
      // Sunlit NW sapphire facet
      const litW = Math.max(1, Math.floor(hw * 0.72));
      pxRect(ctx, icx - hw, ry, litW, 1, dy % 5 === 0 ? '#1d387d' : '#3b67ba');
      if (hw >= 4) {
        pxRect(ctx, icx - hw + 1, ry, Math.max(1, Math.floor(hw * 0.36)), 1, '#60a5fa');
      }
      // Deep SE shaded facet
      const shW = Math.max(1, Math.floor(hw * 0.45));
      pxRect(ctx, icx + hw - shW, ry, shW, 1, '#172b69');
      // Gleaming burnished gold corner ribs along both edges
      pxRect(ctx, icx - hw, ry, 1, 1, '#f5c84c');
      pxRect(ctx, icx + hw - 1, ry, 1, 1, '#d49b27');
      if (hw >= 3) {
        pxRect(ctx, icx - 1, ry, 1, 1, '#d49b27');
      }
    }
  }

  // Burnished gilded base collar lip
  pxRect(ctx, icx - ihw - 2, iby - 2, ihw * 2 + 4, 3, '#4a2b06');
  pxRect(ctx, icx - ihw - 1, iby - 1, ihw * 2 + 2, 1, '#f5c84c');

  if (withStarTip) {
    drawSeraphStar(ctx, icx, iby - ih - 2, 3, '#fff9c4', '#f5c84c');
  }
}

/**
 * Radiant Sky Chapel -> Colossal 9-Spire Multi-Tiered Gothic Cathedral (16x10 tiles)
 * Modeled after Frostspire Aurora Citadel's soaring layered silhouette, rendered in
 * Warm Ivory Marble · Deep Royal Sapphire · Burnished Gold · Azure/Amethyst Glass.
 * Footprint: x: 60..75, y: 56..65 (cx=1088 px, baseY=1056 px, central star ~823 px)
 */
export function drawRadiantChapel(ctx: CanvasRenderingContext2D): void {
  if (tryBlitCustomMonumentSprite(ctx, 'chapel')) return;

  const st = SKY_CASTLE_STRUCTURES.chapel;
  const cx = (st.x + st.w / 2) * T; // 1088
  const baseY = (st.y + st.h) * T; // 1056

  // ── 0. Directional SE Grounding Shadow & Arched Undercroft Arcade Plinth (y=1030..1060, w=272) ──
  const plL = cx - 136;
  pxRect(ctx, plL + 6, baseY + 1, 274, 8, 'rgba(15, 23, 42, 0.30)');
  pxRect(ctx, plL - 2, baseY - 26, 276, 30, '#2a1d10');
  pxRect(ctx, plL, baseY - 24, 272, 26, '#172b69');
  pxRect(ctx, plL + 2, baseY - 22, 268, 20, '#f4ecdc');
  pxRect(ctx, plL + 2, baseY - 24, 268, 3, '#f5c84c');
  pxRect(ctx, plL + 2, baseY - 4, 268, 4, '#a6977e');
  // Miniature pointed Gothic undercroft arches alternating azure & amethyst
  for (let bx = plL + 8; bx <= plL + 258; bx += 14) {
    if (Math.abs(bx + 4 - cx) < 34) continue;
    drawPointedCathedralArch(ctx, bx + 4, baseY - 19, 8, 13, bx % 28 === 0 ? 'amethyst' : 'azure');
  }
  // Grounded vertical buttress pier bases aligned with upper towers
  for (const off of [-136, -118, -78, -52, -26, 22, 48, 74, 114, 132]) {
    pxRect(ctx, cx + off, baseY - 25, 4, 27, '#3b3228');
    pxRect(ctx, cx + off + 1, baseY - 24, 2, 25, '#fffdf5');
  }
  // Twin miniature starry sapphire reflection pools inset symmetrically at cx±94
  for (const dir of [-1, 1] as const) {
    const kx = cx + dir * 94;
    const ky = baseY - 6;
    pxRect(ctx, kx - 18, ky - 5, 36, 10, '#3b3228');
    pxRect(ctx, kx - 16, ky - 4, 32, 8, '#f5c84c');
    pxRect(ctx, kx - 14, ky - 3, 28, 6, '#0c1f4a');
    pxRect(ctx, kx - 12, ky - 2, 24, 4, '#1d4ed8');
    pxRect(ctx, kx - 8, ky - 1, 6, 1, '#67e8f9');
    pxRect(ctx, kx + 3, ky, 5, 1, '#c084fc');
    pxRect(ctx, kx - 1, ky - 1, 2, 1, '#ffffff');
  }

  // ── Layer 1: Outermost Wing Buttress Pavilions (cx ± 126, grounded at 1048) ──
  for (const dir of [-1, 1] as const) {
    const fx = cx + dir * 126;
    drawCathedralWallPanel(ctx, fx, 1006, 12, 42, 1, true, false);
    drawFacetedSapphireSpire(ctx, fx, 1006, 12, 48, true);
  }

  // ── Layer 2: Inner Connecting Tall Curtain Turrets (cx ± 72, full height 958..1048) ──
  for (const dir of [-1, 1] as const) {
    const innerCx = cx + dir * 72;
    drawCathedralWallPanel(ctx, innerCx, 958, 12, 90, 1, true, false);
    drawFacetedSapphireSpire(ctx, innerCx, 958, 11, 46, true);
  }

  // ── Layer 3: Twin Monumental 2-Tier Corner Cathedral Towers (cx ± 98, grounded at 1048) ──
  for (const dir of [-1, 1] as const) {
    const towerCx = cx + dir * 98;
    // Lower wider tower stage with 2 ultra-tall lancets
    drawCathedralWallPanel(ctx, towerCx, 980, 21, 68, 2, true, false);
    // Projecting gilded cornice collar separating Stage 1 & Stage 2
    pxRect(ctx, towerCx - 23, 980, 46, 3, 'rgba(15, 23, 42, 0.34)');
    pxRect(ctx, towerCx - 24, 975, 48, 6, '#3b3228');
    pxRect(ctx, towerCx - 23, 976, 46, 4, '#f4ecdc');
    pxRect(ctx, towerCx - 23, 975, 46, 1, '#f5c84c');
    for (let bx = towerCx - 20; bx <= towerCx + 20; bx += 6) {
      pxRect(ctx, bx, 977, 2, 2, '#b8ab96');
    }
    // Narrower upper stage + soaring faceted spire
    drawCathedralWallPanel(ctx, towerCx, 942, 16, 33, 2, false, false);
    drawFacetedSapphireSpire(ctx, towerCx, 942, 19, 58, true);
  }

  // ── Layer 4: Mid-Center Clerestory Sanctuary Wall & Mid-Tier Needle Towers (cx ± 44) ──
  drawCathedralWallPanel(ctx, cx, 926, 34, 54, 0, false, false);
  drawPointedCathedralArch(ctx, cx - 27, 934, 7, 28, 'azure');
  drawPointedCathedralArch(ctx, cx + 27, 934, 7, 28, 'azure');

  for (const dir of [-1, 1] as const) {
    const mx = cx + dir * 44;
    drawCathedralWallPanel(ctx, mx, 920, 10, 56, 1, false, false);
    drawFacetedSapphireSpire(ctx, mx, 920, 11, 48, true);
  }

  // ── Layer 5: Soaring Upper Royal Belfry & 3-Spire Crown (cx = 1088) ──
  drawCathedralWallPanel(ctx, cx, 880, 32, 48, 0, false, false);
  drawPointedCathedralArch(ctx, cx - 20, 886, 11, 36, 'amethyst');
  drawPointedCathedralArch(ctx, cx, 884, 16, 38, 'bell');
  drawPointedCathedralArch(ctx, cx + 20, 886, 11, 36, 'amethyst');
  // Twin flanking pinnacle needle spires (peak 844 px)
  drawFacetedSapphireSpire(ctx, cx - 23, 880, 7, 36, true);
  drawFacetedSapphireSpire(ctx, cx + 23, 880, 7, 36, true);
  // Central soaring crown spire (peak 834 px) + radiant 8-pointed golden Seraph Star!
  drawFacetedSapphireSpire(ctx, cx, 880, 20, 46, false);
  drawSeraphStar(ctx, cx, 830, 7, '#ffffff', '#f5c84c');

  // ── Layer 6: Foreground Central Nave, Solid Balcony Cornice, Steep Gable & 2-Zone Portal ──
  drawCathedralWallPanel(ctx, cx, 968, 54, 80, 0, true, false);
  // Towering flanking amethyst-gold lancets spanning near-full nave height
  drawPointedCathedralArch(ctx, cx - 41, 975, 11, 62, 'amethyst');
  drawPointedCathedralArch(ctx, cx + 41, 975, 11, 62, 'amethyst');

  // Solid carved marble & gold gallery balcony cornice along top of nave flanks (ZERO grass peeking!)
  pxRect(ctx, cx - 53, 964, 106, 7, '#a6977e');
  pxRect(ctx, cx - 54, 969, 108, 2, 'rgba(15, 23, 42, 0.34)');
  pxRect(ctx, cx - 54, 964, 108, 2, '#4a2b06');
  pxRect(ctx, cx - 53, 964, 106, 1, '#f5c84c');
  for (let bx = cx - 50; bx <= cx + 50; bx += 5) {
    pxRect(ctx, bx, 966, 2, 3, '#f4ecdc');
  }

  // Steep White-and-Gold Gothic Gable (y=928..974, halfW=29)
  for (let row = 0; row <= 46; row++) {
    const hw = Math.max(2, Math.round(row * 0.63));
    const gy = 928 + row;
    pxRect(ctx, cx - hw - 3, gy, hw * 2 + 6, 1, '#2a1d10');
    pxRect(ctx, cx - hw - 1, gy, hw * 2 + 2, 1, row % 8 === 0 ? '#f5c84c' : '#f4ecdc');
    if (hw > 4) {
      pxRect(ctx, cx - hw + 3, gy, Math.max(1, (hw - 3) * 2), 1, row % 2 === 0 ? '#172b69' : '#22408f');
    }
  }
  drawSeraphStar(ctx, cx, 926, 5, '#fff9c4', '#f5c84c');

  // Grand 2-Zone Stacked Pointed Gothic Portal (Upper Choir/Rose Arch + Lower Warm-Lit Doorway)
  drawPointedCathedralArch(ctx, cx, 940, 26, 44, 'azure');
  // Radiant miniature stained-glass rose medallion glint centered inside upper choir arch
  drawPixelEllipse(ctx, cx, 964, 6, 6, '#4a2b06');
  drawPixelEllipse(ctx, cx, 964, 5, 5, '#f5c84c');
  drawPixelEllipse(ctx, cx, 964, 3, 3, '#38bdf8');
  pxRect(ctx, cx - 1, 963, 2, 2, '#fff9c4');

  drawPointedCathedralArch(ctx, cx, 988, 34, 62, 'portal');
  // Warm golden sanctuary glow spilling down onto sweeping Grand Marble Staircase
  drawPixelRadialGlow(ctx, cx, 1048, 34, 16, 250, 204, 21, 0.28, 3);

  // Flanking Golden Sanctuary Spire Lanterns framing the grand portal
  drawGoldLanternSpire(ctx, cx - 23, 1048, 20);
  drawGoldLanternSpire(ctx, cx + 23, 1048, 20);
}
