import {
  buildSkyCastleZoneGrid,
  SKY_CASTLE_COLS,
  SKY_CASTLE_ROWS,
  SkyZone,
} from '../skyCastleMap';
import type { TownMap } from '../types';
import {
  drawAetherCliffCrystal,
  drawAmethystCluster,
  drawCastShadowRect,
  drawCumulusBank,
  drawFlowerPatch,
  drawGildedUrn,
  drawGoldBridgeLantern,
  drawGroundShadow,
  drawPixelEllipse,
  drawPixelLine,
  drawPixelRadialGlow,
  hash2,
  pxRect,
  T,
} from './skyCastleArtHelpers';

// Warm natural floating-island limestone/craggy basalt-earth cliff palette (zero uniform bricks)
const PAL_LIT = {
  outline: '#241409',
  crevice: '#38200f',
  deep: '#4f3018',
  dark: '#6e4928',
  mid: '#8f6239',
  light: '#be8e5c',
  hl: '#e3be8c',
};

// Warm 4-tone natural RPG grass palette matching Zulfan's Town
function warmGrassTone(x: number, y: number): string {
  const wave = Math.sin(x * 0.37 + y * 0.23) + Math.cos(x * 0.19 - y * 0.41);
  if (wave > 0.72) return '#76c54e';
  if (wave > 0.05) return '#6bb945';
  if (wave < -0.72) return '#57a336';
  return '#60ae3c';
}

function isIslandLand(z: number): boolean {
  return (
    z === SkyZone.GRASS ||
    z === SkyZone.MARBLE ||
    z === SkyZone.COBBLE ||
    z === SkyZone.DIRT_PATH ||
    z === SkyZone.GARDEN ||
    z === SkyZone.CLIFF ||
    z === SkyZone.BUILDING ||
    z === SkyZone.PROP ||
    z === SkyZone.CARPET ||
    z === SkyZone.REFLECTION_POOL ||
    z === SkyZone.TERRACE_WALL
  );
}

// Stratified Altitude Sky Gradient (vivid cerulean zenith -> alpine mid-sky -> misty lower sky horizon)
const SKY_STOPS: ReadonlyArray<[number, number, number, number]> = [
  [0, 24, 82, 194],      // deep sunlit sapphire-cerulean zenith
  [320, 56, 138, 236],   // upper sky
  [760, 114, 194, 255],  // radiant mid altitude sky
  [1100, 174, 224, 255], // soft luminous mist horizon
  [1280, 210, 238, 255], // high-altitude cloud haze veil
];

function lerpSkyRgb(py: number): [number, number, number] {
  const y = Math.max(0, Math.min(1280, py));
  for (let i = 0; i < SKY_STOPS.length - 1; i++) {
    const a = SKY_STOPS[i];
    const b = SKY_STOPS[i + 1];
    if (y >= a[0] && y <= b[0]) {
      const t = (y - a[0]) / Math.max(1, b[0] - a[0]);
      return [
        Math.round(a[1] + (b[1] - a[1]) * t),
        Math.round(a[2] + (b[2] - a[2]) * t),
        Math.round(a[3] + (b[3] - a[3]) * t),
      ];
    }
  }
  return [182, 230, 255];
}

function rgbHex(r: number, g: number, b: number): string {
  const to = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

function getSkyColorAtY(py: number): string {
  const [r, g, b] = lerpSkyRgb(py);
  return rgbHex(r, g, b);
}

/** Draws a natural craggy floating-island rock column fragment (zero brick rectangles). */
function drawCragSpireRock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.max(8, Math.round(w));
  const rh = Math.max(10, Math.round(h));
  const skew = (seed % 5) - 2;
  for (let dy = 0; dy < rh; dy++) {
    const t = dy / rh;
    // Irregular craggy taper with mid-belly ledges & sharp stalactite tip
    const stepJag = (hash2(seed + (dy >> 2), dy * 3) % 3) - 1;
    const halfSpan = Math.max(
      1,
      Math.round((rw * 0.5) * (t < 0.25 ? 0.96 : 1 - Math.pow((t - 0.22) / 0.82, 1.35)) + stepJag * 0.6)
    );
    const cx = rx + Math.floor(rw * 0.5) + Math.round(skew * t * 3);
    const rowY = ry + dy;
    pxRect(ctx, cx - halfSpan - 1, rowY, halfSpan * 2 + 2, 1, PAL_LIT.outline);
    const mainCol =
      t < 0.22
        ? PAL_LIT.mid
        : t < 0.52
          ? PAL_LIT.dark
          : t < 0.78
            ? PAL_LIT.deep
            : PAL_LIT.crevice;
    pxRect(ctx, cx - halfSpan, rowY, halfSpan * 2, 1, mainCol);
    // Sunlit NW crag facet + dark SE shadow fissure
    const litW = Math.max(1, Math.floor(halfSpan * (0.85 - t * 0.45)));
    if (litW >= 1) {
      pxRect(ctx, cx - halfSpan, rowY, litW, 1, t < 0.35 ? PAL_LIT.light : PAL_LIT.mid);
    }
    if (dy % 5 === 1 && halfSpan >= 4) {
      pxRect(ctx, cx - halfSpan + 1, rowY, Math.max(2, Math.floor(halfSpan * 0.55)), 1, PAL_LIT.hl);
    }
    if (dy > rh * 0.35 && halfSpan >= 3 && (dy + seed) % 6 === 0) {
      pxRect(ctx, cx, rowY, halfSpan, 1, PAL_LIT.crevice);
    }
  }
}

/** Draws an irregular craggy sculpted floating mini-islet with Aether crystal & aerial haze. */
function drawMiniFloatingIslet(
  ctx: CanvasRenderingContext2D,
  tileX: number,
  tileY: number,
  wTiles: number,
  deco: 'sakura' | 'oak' | 'crystal' | 'arch' | 'beacon' | 'drip',
  skew = 0
): void {
  const x = tileX * T;
  const y = tileY * T;
  const w = wTiles * T;
  const cx = x + Math.floor(w / 2);

  // Soft cumulus cradle puff tucked behind underside
  drawCumulusBank(ctx, cx, y + Math.round(w * 0.56), w * 1.45, 24, tileX * 19 + tileY);

  const rockH = Math.round(w * (0.60 + (hash2(tileX, tileY) % 14) / 100));
  const rootX = cx + Math.round(skew * 10);
  const rootY = y + 10 + rockH - 3;

  // Natural jagged crag fangs tapering irregularly downward (zero rectangular slabs!)
  drawCragSpireRock(ctx, cx - w * 0.46, y + 7, w * 0.42, rockH * 0.72, tileX * 7 + tileY);
  drawCragSpireRock(ctx, cx + w * 0.04, y + 8, w * 0.42, rockH * 0.68, tileX * 11 + tileY + 3);
  drawCragSpireRock(ctx, rootX - w * 0.28, y + 7, w * 0.56, rockH, tileX * 13 + tileY + 5);

  // Diagonal azure/amethyst vein inside crag
  drawPixelLine(
    ctx,
    cx - Math.round(w * 0.16),
    y + 15,
    cx - Math.round(w * 0.04),
    y + 23,
    deco === 'crystal' ? '#a855f7' : '#38bdf8',
    1
  );

  // Embedded glowing levitation crystal clearly protruding beneath islet crag root
  drawAetherCliffCrystal(ctx, rootX, rootY + 2, 0.72, deco === 'crystal' ? 'amethyst' : 'azure');

  // Warm-green overhanging turf cap + trailing moss vines
  drawPixelEllipse(ctx, cx - 3, y + 9, w / 2 + 1, 8, '#234a1c');
  drawPixelEllipse(ctx, cx + 4, y + 10, w * 0.38, 7, '#234a1c');
  drawPixelEllipse(ctx, cx - 2, y + 7, w / 2, 7, '#4f9a34');
  drawPixelEllipse(ctx, cx + 3, y + 8, w * 0.36, 6, '#5fad3b');
  drawPixelEllipse(ctx, cx - 4, y + 5, w * 0.38, 5, '#78c94f');
  for (let mx = cx - Math.floor(w * 0.34); mx <= cx + Math.floor(w * 0.3); mx += 11) {
    const vh = 5 + (hash2(mx, tileY) % 8);
    pxRect(ctx, mx, y + 12, 2, vh, '#3f7d2c');
    pxRect(ctx, mx, y + 12, 1, vh - 2, '#69b844');
  }

  if (deco === 'sakura') {
    drawGroundShadow(ctx, cx + 4, y + 8, 13, 4, 0.25);
    pxRect(ctx, cx - 3, y - 6, 6, 13, '#4f2919');
    for (const [ox, oy, rx, ry] of [[-7, -10, 7, 5], [7, -9, 7, 5], [-1, -15, 9, 6], [4, -13, 7, 5]] as const) {
      drawPixelEllipse(ctx, cx + ox, y + oy, rx + 1, ry + 1, '#4D1E3B');
    }
    for (const [ox, oy, rx, ry] of [[-7, -10, 7, 5], [7, -9, 7, 5], [-1, -15, 9, 6], [4, -13, 7, 5]] as const) {
      drawPixelEllipse(ctx, cx + ox, y + oy + 1, rx, ry - 1, '#881349');
      drawPixelEllipse(ctx, cx + ox - 1, y + oy - 1, rx - 1, Math.max(2, ry - 2), '#db2777');
      drawPixelEllipse(ctx, cx + ox - 1, y + oy - 2, Math.max(2, rx - 3), Math.max(2, ry - 3), '#f9a8d4');
    }
    pxRect(ctx, cx - 3, y - 18, 3, 1, '#fff1f2');
    // Tiny roadside lantern & fallen sakura blossoms
    pxRect(ctx, cx + 9, y + 4, 2, 4, '#3b3228');
    pxRect(ctx, cx + 9, y + 3, 2, 2, '#fde047');
    pxRect(ctx, cx - 8, y + 7, 2, 1, '#f472b6');
    pxRect(ctx, cx + 5, y + 8, 2, 1, '#fbcfe8');
  } else if (deco === 'oak') {
    drawGroundShadow(ctx, cx + 4, y + 8, 13, 4, 0.25);
    pxRect(ctx, cx - 3, y - 5, 6, 12, '#4a2915');
    for (const [ox, oy, rx, ry] of [[-7, -9, 7, 5], [7, -9, 7, 5], [0, -14, 9, 6], [-4, -13, 6, 5]] as const) {
      drawPixelEllipse(ctx, cx + ox, y + oy, rx + 1, ry + 1, '#133118');
    }
    for (const [ox, oy, rx, ry] of [[-7, -9, 7, 5], [7, -9, 7, 5], [0, -14, 9, 6], [-4, -13, 6, 5]] as const) {
      drawPixelEllipse(ctx, cx + ox, y + oy + 1, rx, ry - 1, '#1d4d23');
      drawPixelEllipse(ctx, cx + ox - 1, y + oy - 1, rx - 1, Math.max(2, ry - 2), '#468f36');
      drawPixelEllipse(ctx, cx + ox - 1, y + oy - 2, Math.max(2, rx - 3), Math.max(2, ry - 3), '#88d45b');
    }
    pxRect(ctx, cx - 10, y + 6, 3, 2, '#f472b6');
    pxRect(ctx, cx + 8, y + 6, 2, 2, '#fef08a');
  } else if (deco === 'crystal') {
    drawAmethystCluster(ctx, cx - 6, y + 7, 1.05);
    drawAmethystCluster(ctx, cx + 7, y + 9, 0.85);
    drawAmethystCluster(ctx, cx, y + 6, 0.72);
  } else if (deco === 'arch') {
    // Complete symmetrical classical marble-and-gold curved archway + azure keystone + ivy
    drawGroundShadow(ctx, cx, y + 8, 15, 4, 0.25);
    pxRect(ctx, cx - 12, y - 9, 6, 17, '#3b3228');
    pxRect(ctx, cx - 11, y - 8, 4, 15, '#f4ecdc');
    pxRect(ctx, cx - 11, y - 8, 2, 15, '#fffdf5');
    pxRect(ctx, cx + 6, y - 9, 6, 17, '#3b3228');
    pxRect(ctx, cx + 7, y - 8, 4, 15, '#ddd2be');
    pxRect(ctx, cx + 7, y - 8, 2, 15, '#f4ecdc');
    // Curved arch lintel & cornice
    pxRect(ctx, cx - 13, y - 13, 26, 5, '#3b3228');
    pxRect(ctx, cx - 12, y - 12, 24, 3, '#f4ecdc');
    pxRect(ctx, cx - 12, y - 12, 24, 1, '#f5c84c');
    pxRect(ctx, cx - 6, y - 9, 12, 2, '#d49b27');
    pxRect(ctx, cx - 2, y - 12, 4, 4, '#0f1738');
    pxRect(ctx, cx - 1, y - 11, 2, 2, '#38bdf8');
    pxRect(ctx, cx - 10, y - 10, 4, 3, '#468f36');
    pxRect(ctx, cx + 6, y - 10, 3, 2, '#468f36');
  } else if (deco === 'beacon') {
    // Miniature warm-ivory & royal sapphire Sky-Beacon Lighthouse with glowing lantern dome
    drawGroundShadow(ctx, cx + 3, y + 8, 11, 4, 0.26);
    pxRect(ctx, cx - 6, y - 12, 12, 20, '#3b3228');
    pxRect(ctx, cx - 5, y - 11, 10, 18, '#f4ecdc');
    pxRect(ctx, cx - 5, y - 11, 4, 18, '#fffdf5');
    pxRect(ctx, cx - 5, y - 2, 10, 3, '#1d387d');
    pxRect(ctx, cx - 7, y - 14, 14, 3, '#9a6510');
    pxRect(ctx, cx - 6, y - 13, 12, 1, '#f5c84c');
    drawPixelRadialGlow(ctx, cx, y - 17, 14, 10, 250, 204, 21, 0.28, 3);
    pxRect(ctx, cx - 4, y - 20, 8, 6, '#4a2b06');
    pxRect(ctx, cx - 3, y - 19, 6, 4, '#fde047');
    pxRect(ctx, cx - 1, y - 18, 2, 2, '#ffffff');
    drawPixelEllipse(ctx, cx, y - 21, 5, 3, '#172b69');
    pxRect(ctx, cx - 1, y - 25, 2, 3, '#f5c84c');
  } else {
    drawPixelEllipse(ctx, cx + 4, y + 6, 9, 4, '#0284c7');
    drawPixelEllipse(ctx, cx + 4, y + 5, 7, 3, '#38bdf8');
    pxRect(ctx, cx + 1, y + 6, 6, rockH - 2, '#38bdf8');
    pxRect(ctx, cx + 3, y + 7, 2, rockH - 6, '#e0f2fe');
    drawPixelEllipse(ctx, cx + 4, y + rockH + 5, 10, 5, '#dbeafe');
    drawPixelEllipse(ctx, cx + 4, y + rockH + 3, 7, 3, '#ffffff');
    drawAmethystCluster(ctx, cx - 9, y + 7, 0.72);
  }

  // Subtle distant sky-haze tint so peripheral mini-islets recede into atmosphere
  drawPixelEllipse(ctx, cx, y + 6, w * 0.65, rockH * 0.7, 'rgba(147, 205, 255, 0.14)');
}

/**
 * Renders an organic, jagged floating-island craggy rock cliff span with layered strata
 * shading, diagonal crystal veins, gnarled hanging roots, trailing green vines, and
 * glowing downward Aether crystals (replaces uniform brick/block slabs).
 */
function drawCraggyCliffSpan(
  ctx: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  tileY: number,
  topZoneAt: (tx: number) => number
): void {
  const startPx = x0 * T;
  const endPx = (x1 + 1) * T;
  const spanW = endPx - startPx;
  const topY = (tileY + 1) * T;

  const depthForPx = (px: number): number => {
    const u = spanW <= T ? 0.5 : (px - startPx) / spanW;
    const arch = Math.sin(u * Math.PI);
    const jag =
      Math.sin(px * 0.08 + tileY * 1.3) * 8 +
      Math.cos(px * 0.21 - tileY * 0.7) * 5 +
      Math.sin(px * 0.42 + tileY * 2.1) * 2;
    if (spanW <= T) {
      return Math.max(15, Math.round(20 + jag * 0.25));
    }
    if (spanW <= 2 * T) {
      return Math.max(17, Math.round(22 + arch * 7 + jag * 0.35));
    }
    const base = 22 + arch * Math.min(58, 28 + spanW * 0.095);
    return Math.max(18, Math.round(base + jag * (0.45 + arch * 0.55)));
  };

  // Pass A: jagged multi-stepped vertical strata rock face (column-by-column natural erosion)
  const depths = new Int16Array(spanW);
  for (let dx = 0; dx < spanW; dx++) {
    depths[dx] = depthForPx(startPx + dx);
  }
  for (let dx = 0; dx < spanW; dx++) {
    const px = startPx + dx;
    const colH = depths[dx];
    const ridgeNoise = (hash2(px >> 1, tileY * 5) % 5) - 2;
    const bandA = Math.round(colH * 0.24 + ridgeNoise);
    const bandB = Math.round(colH * 0.50 + Math.sin(px * 0.14) * 3);
    const bandC = Math.round(colH * 0.76 + Math.cos(px * 0.17) * 3);

    pxRect(ctx, px, topY, 1, colH, PAL_LIT.outline);
    pxRect(ctx, px, topY + 1, 1, Math.max(1, bandA), PAL_LIT.mid);
    pxRect(ctx, px, topY + bandA, 1, Math.max(1, bandB - bandA), PAL_LIT.dark);
    pxRect(ctx, px, topY + bandB, 1, Math.max(1, bandC - bandB), PAL_LIT.deep);
    if (colH - 2 > bandC) {
      pxRect(ctx, px, topY + bandC, 1, colH - bandC - 2, PAL_LIT.crevice);
    }
    // Diagonal sunlit strata ridges & stepped shelf highlights
    const strataWave = Math.round(Math.sin(px * 0.09 + tileY) * 3 + Math.cos(px * 0.22) * 2);
    for (const frac of [0.16, 0.42, 0.68]) {
      const sy = topY + Math.round(colH * frac) + strataWave;
      if (sy > topY + 2 && sy < topY + colH - 3) {
        if (frac < 0.5 && hash2(px, sy) % 3 !== 0) {
          pxRect(ctx, px, sy, 1, 1, PAL_LIT.light);
          if (frac < 0.22 && dx % 3 === 0) pxRect(ctx, px, sy - 1, 1, 1, PAL_LIT.hl);
        } else {
          pxRect(ctx, px, sy, 1, 1, PAL_LIT.outline);
        }
      }
    }
    // Cool sky-blue ambient bounce along deepest tapered root tips
    if (colH >= 16) {
      pxRect(ctx, px, topY + colH - 2, 1, 1, 'rgba(125, 211, 252, 0.26)');
    }
  }

  // Pass B: Vertical rock fissures, crag facet planes & diagonal azure/amethyst crystal veins
  for (let px = startPx + 6; px < endPx - 8; px += 12) {
    const colH = depths[px - startPx];
    const seed = hash2(px, tileY * 11);
    if (seed % 2 === 0 && colH >= 24) {
      const fy = topY + 5 + (seed % Math.max(4, Math.floor(colH * 0.35)));
      const fh = 8 + (seed % Math.max(4, Math.floor(colH * 0.42)));
      const shift = seed % 4 < 2 ? 2 : -2;
      drawPixelLine(ctx, px, fy, px + shift, Math.min(topY + colH - 4, fy + fh), PAL_LIT.outline, 1);
      drawPixelLine(ctx, px - 1, fy, px + shift - 1, Math.min(topY + colH - 5, fy + fh - 1), PAL_LIT.light, 1);
    }
    // Embedded natural kinked crystal veins inside deeper rock faces
    if (seed % 5 === 0 && colH >= 32) {
      const isAmethyst = (seed + Math.floor(tileY / 8)) % 2 === 0;
      const vx0 = px;
      const vy0 = topY + Math.round(colH * 0.36);
      const stepX = (seed % 3) + 4;
      const vx1 = Math.min(endPx - 4, vx0 + stepX);
      const vy1 = Math.min(topY + colH - 5, vy0 + stepX + 1);
      const midX = Math.round((vx0 + vx1) / 2);
      const midY = Math.round((vy0 + vy1) / 2) + 1;
      const darkCol = isAmethyst ? '#6d28d9' : '#0369a1';
      const litCol = isAmethyst ? '#c084fc' : '#38bdf8';
      drawPixelLine(ctx, vx0, vy0, midX, midY, darkCol, 2);
      drawPixelLine(ctx, midX, midY, vx1, vy1, darkCol, 2);
      drawPixelLine(ctx, vx0 + 1, vy0, midX, midY - 1, litCol, 1);
      pxRect(ctx, midX, midY - 1, 1, 1, '#ffffff');
    }
  }

  // Pass C: Hanging gnarled earth roots & glowing Aether levitation crystals jutting out of deepest fangs
  if (spanW >= 48) {
    const count = spanW >= 240 ? 3 : spanW >= 120 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const u = (i + 1) / (count + 1);
      const cx = Math.round(startPx + spanW * u);
      const rootY = topY + depthForPx(cx) - 7;
      const variant: 'azure' | 'amethyst' = (i + Math.floor(tileY / 10)) % 2 === 0 ? 'azure' : 'amethyst';
      drawAetherCliffCrystal(ctx, cx, rootY, spanW >= 220 ? 1.15 : 0.92, variant);
    }
  }

  // Pass D: Scalloped overhanging turf/warm-marble lip, gnarled roots & lush hanging green vines
  for (let tx = x0; tx <= x1; tx++) {
    const px = tx * T;
    const z = topZoneAt(tx);
    if (z === SkyZone.MARBLE || z === SkyZone.REFLECTION_POOL) {
      if (tx < 25) {
        // Rustic West spring-pond mossy stone cliff lip
        pxRect(ctx, px, topY, T, 4, '#3e7d2e');
        pxRect(ctx, px, topY + 4, T, 2, PAL_LIT.dark);
        pxRect(ctx, px, topY + 6, T, 2, 'rgba(15, 23, 42, 0.24)');
      } else {
        pxRect(ctx, px, topY, T, 5, '#ddd2be');
        pxRect(ctx, px, topY + 2, T, 1, '#d49b27');
        pxRect(ctx, px, topY + 5, T, 2, '#6e604e');
        pxRect(ctx, px, topY + 7, T, 2, 'rgba(15, 23, 42, 0.26)');
      }
    } else if (z === SkyZone.CLIFF) {
      pxRect(ctx, px, topY, T, 6, '#c4b69e');
      pxRect(ctx, px, topY + 2, T, 1, '#d49b27');
      pxRect(ctx, px, topY + 6, T, 2, '#4a3f32');
      pxRect(ctx, px, topY + 8, T, 2, 'rgba(15, 23, 42, 0.28)');
    } else {
      pxRect(ctx, px, topY, T, 4, '#3e7d2e');
      pxRect(ctx, px, topY + 4, T, 2, '#234a1c');
      for (let gx = 0; gx < T; gx += 3) {
        const drop = 2 + (hash2(tx * 5 + gx, tileY) % 6);
        pxRect(ctx, px + gx, topY, 2, drop + 2, '#549c36');
        pxRect(ctx, px + gx, topY + drop + 1, 2, 2, '#2b5920');
      }
      // Hanging vine tendrils + gnarled dark wood root filaments
      const seed = hash2(tx, tileY + 3);
      if (seed % 2 === 0) {
        const vx = px + 2 + (seed % 9);
        const maxVh = Math.max(8, (depths[Math.min(spanW - 1, vx - startPx)] ?? 20) - 5);
        const vh = Math.min(maxVh, 10 + (hash2(tx + 2, tileY) % 18));
        pxRect(ctx, vx, topY + 4, 2, vh, '#2b5920');
        pxRect(ctx, vx, topY + 4, 1, Math.max(3, vh - 2), '#69b844');
        if (vh >= 14) {
          pxRect(ctx, vx - 1, topY + 9, 3, 2, '#468f36');
          pxRect(ctx, vx + 1, topY + Math.floor(vh * 0.65), 2, 2, '#549c36');
        }
      }
      if (seed % 5 === 1) {
        const rx = px + 6 + (seed % 6);
        pxRect(ctx, rx, topY + 4, 2, 11, '#3b2016');
        pxRect(ctx, rx + 1, topY + 8, 1, 9, '#5e3322');
      }
    }
  }
}

/** Draws a warm-ivory & gilded corner bastion tower along the Citadel perimeter ramparts. */
function drawRampartBastion(ctx: CanvasRenderingContext2D, tileX: number, tileY: number): void {
  const cx = tileX * T + 8;
  const by = tileY * T + 16;
  drawCastShadowRect(ctx, cx - 10, by - 14, 22, 16, 7, 6, 0.28);
  pxRect(ctx, cx - 11, by - 26, 22, 26, '#3b3228');
  pxRect(ctx, cx - 10, by - 25, 20, 24, '#ddd2be');
  pxRect(ctx, cx - 10, by - 25, 9, 24, '#f4ecdc');
  pxRect(ctx, cx + 4, by - 25, 6, 24, '#b8ab96');
  // Gilded turret collar & crenelated merlons
  pxRect(ctx, cx - 13, by - 29, 26, 5, '#4a2b06');
  pxRect(ctx, cx - 12, by - 28, 24, 3, '#f4ecdc');
  pxRect(ctx, cx - 12, by - 26, 24, 1, '#f5c84c');
  for (const mx of [-12, -5, 2, 9]) {
    pxRect(ctx, cx + mx, by - 33, 4, 4, '#3b3228');
    pxRect(ctx, cx + mx + 1, by - 32, 2, 3, '#fffdf5');
    pxRect(ctx, cx + mx + 1, by - 33, 2, 1, '#f5c84c');
  }
  pxRect(ctx, cx - 1, by - 17, 2, 7, '#22408f');
  // Royal sapphire-and-gold pennant
  pxRect(ctx, cx, by - 42, 1, 10, '#4a2b06');
  pxRect(ctx, cx + 1, by - 41, 7, 4, '#172b69');
  pxRect(ctx, cx + 2, by - 40, 5, 2, '#f5c84c');
}

/** Miniature ornate marble courtyard fountain for Citadel forecourt parterres. */
function drawMiniCitadelFountain(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  drawPixelRadialGlow(ctx, cx, cy - 2, 18, 12, 56, 189, 248, 0.16, 3);
  drawGroundShadow(ctx, cx + 3, cy + 4, 12, 6, 0.28);
  drawPixelEllipse(ctx, cx, cy + 2, 11, 7, '#3b3228');
  drawPixelEllipse(ctx, cx, cy + 1, 10, 6, '#f4ecdc');
  drawPixelEllipse(ctx, cx, cy, 8, 5, '#0369a1');
  drawPixelEllipse(ctx, cx, cy, 6, 3, '#38bdf8');
  pxRect(ctx, cx - 2, cy - 6, 4, 7, '#ddd2be');
  pxRect(ctx, cx - 1, cy - 8, 2, 3, '#f5c84c');
  pxRect(ctx, cx - 4, cy - 3, 2, 2, '#e0f2fe');
  pxRect(ctx, cx + 2, cy - 3, 2, 2, '#e0f2fe');
  pxRect(ctx, cx, cy - 9, 1, 2, '#ffffff');
}

/** Renders the complete 80x80 (1280x1280 px) Celestia-tier Sky Castle terrain canvas. */
export function drawSkyCastleTerrain(ctx: CanvasRenderingContext2D, _map: TownMap): void {
  const W = SKY_CASTLE_COLS * T;
  const H = SKY_CASTLE_ROWS * T;
  const grid = buildSkyCastleZoneGrid();
  const at = (x: number, y: number): number =>
    x < 0 || y < 0 || x >= SKY_CASTLE_COLS || y >= SKY_CASTLE_ROWS ? SkyZone.SKY : grid[y * SKY_CASTLE_COLS + x];

  // ── 1. Smooth Dithered Cerulean Sky Backdrop ──
  for (let py = 0; py < H; py++) {
    const col = getSkyColorAtY(py);
    pxRect(ctx, 0, py, W, 1, col);
    if (py % 4 === 0 && py < H - 2) {
      const nextCol = getSkyColorAtY(py + 3);
      if (nextCol !== col) {
        for (let px = (py % 8 === 0 ? 0 : 2); px < W; px += 8) {
          pxRect(ctx, px, py, 2, 1, nextCol);
        }
      }
    }
  }

  // Layer 1 (Far Atmospheric Horizon Clouds): small wispy pastel-blue clouds behind mini-islets & chasms
  for (const [fx, fy, fw, fh] of [
    [220, 140, 110, 22],
    [1070, 130, 120, 22],
    [350, 395, 130, 24],
    [930, 395, 130, 24],
    [450, 740, 140, 24],
    [830, 740, 140, 24],
    [430, 1050, 150, 26],
    [850, 1050, 150, 26],
    [180, 1180, 160, 28],
    [1100, 1180, 160, 28],
  ] as const) {
    drawPixelEllipse(ctx, fx, fy + 3, fw * 0.52, fh * 0.52, 'rgba(147, 197, 253, 0.42)');
    drawPixelEllipse(ctx, fx - 12, fy, fw * 0.40, fh * 0.44, 'rgba(219, 234, 254, 0.52)');
    drawPixelEllipse(ctx, fx + 18, fy + 1, fw * 0.34, fh * 0.40, 'rgba(239, 246, 255, 0.46)');
  }

  // Layer 2 (Near Volumetric Cumulus Cloud Sea): thick billowing banks + subtle cast island shadows
  for (const [cx, cy, w, h, seed] of [
    [130, 190, 290, 74, 1],
    [1140, 210, 280, 72, 2],
    [430, 390, 220, 54, 3],
    [850, 390, 220, 54, 4],
    [640, 910, 340, 72, 5],
    [320, 1185, 360, 88, 6],
    [960, 1185, 360, 88, 7],
  ] as const) {
    drawCumulusBank(ctx, cx, cy, w, h, seed);
  }
  // Subtle sky-indigo shadows cast onto near cumulus beds underneath major floating islands
  drawPixelEllipse(ctx, 430, 396, 94, 18, 'rgba(30, 64, 138, 0.14)');
  drawPixelEllipse(ctx, 850, 396, 94, 18, 'rgba(30, 64, 138, 0.14)');
  drawPixelEllipse(ctx, 640, 896, 128, 22, 'rgba(30, 64, 138, 0.14)');

  // Massive multi-lobed Cumulus Cloud Sea framing corners & horizon
  for (const [cx, cy, w, h, seed] of [
    [120, 50, 340, 110, 11],
    [350, 24, 260, 84, 12],
    [930, 24, 260, 84, 13],
    [1160, 52, 340, 110, 14],
    [40, 270, 180, 110, 15],
    [1240, 290, 180, 110, 16],
    [36, 1080, 220, 130, 17],
    [1244, 1080, 220, 130, 18],
    [170, 1262, 390, 96, 19],
    [460, 1266, 290, 88, 20],
    [820, 1266, 290, 88, 21],
    [1110, 1260, 390, 98, 22],
  ] as const) {
    drawCumulusBank(ctx, cx, cy, w, h, seed);
  }

  // ── 2. Seven Varied Sculpted Floating Sky Mini-Islets (with aerial haze + crystals) ──
  drawMiniFloatingIslet(ctx, 5, 7, 5, 'sakura', -0.4);
  drawMiniFloatingIslet(ctx, 69, 7, 5, 'crystal', 0.45);
  drawMiniFloatingIslet(ctx, 13, 14, 4, 'arch', -0.2);
  drawMiniFloatingIslet(ctx, 63, 14, 4, 'oak', 0.3);
  drawMiniFloatingIslet(ctx, 4, 71, 4, 'drip', -0.25);
  drawMiniFloatingIslet(ctx, 25, 72, 5, 'beacon', 0.25);
  drawMiniFloatingIslet(ctx, 50, 72, 5, 'sakura', -0.25);

  // ── 3. Sculpted Boulder-Layered Floating Cliffs + Aether Levitation Crystals ──
  const isViaductCarpetTile = (tx: number, ty: number): boolean =>
    (ty === 40 && ((tx >= 22 && tx <= 27) || (tx >= 52 && tx <= 57))) ||
    (ty === 30 && tx >= 39 && tx <= 40);
  for (let y = 0; y < SKY_CASTLE_ROWS; y++) {
    let x = 0;
    while (x < SKY_CASTLE_COLS) {
      if (isIslandLand(at(x, y)) && !isIslandLand(at(x, y + 1)) && !isViaductCarpetTile(x, y)) {
        if (y >= 74 && x >= 37 && x <= 42) {
          x++;
          continue;
        }
        const x0 = x;
        while (
          x + 1 < SKY_CASTLE_COLS &&
          !(y >= 74 && x + 1 >= 37 && x + 1 <= 42) &&
          !isViaductCarpetTile(x + 1, y) &&
          isIslandLand(at(x + 1, y)) &&
          !isIslandLand(at(x + 1, y + 1))
        ) {
          x++;
        }
        drawCraggyCliffSpan(ctx, x0, x, y, (tx) => at(tx, y));
      }
      x++;
    }
  }

  drawCumulusBank(ctx, 640, 444, 340, 56, 31);
  drawCumulusBank(ctx, 220, 1146, 230, 48, 32);
  drawCumulusBank(ctx, 1088, 1200, 290, 52, 33);

  // ── 4. Bridge Arches (Royal Ivory-Gold Viaducts vs Rustic Village Causeway) ──
  const drawViaductUnderside = (x0: number, x1: number, yBottom: number, isRoyal: boolean) => {
    const px = x0 * T;
    const pw = (x1 - x0 + 1) * T;
    const py = (yBottom + 1) * T;
    if (isRoyal) {
      pxRect(ctx, px + 4, py + 16, pw, 6, 'rgba(15, 23, 42, 0.16)');
      // Tall warm-ivory sculpted viaduct spandrel & gilded cornice
      pxRect(ctx, px, py, pw, 20, '#3b3228');
      pxRect(ctx, px + 1, py, pw - 2, 18, '#ddd2be');
      pxRect(ctx, px + 1, py, pw - 2, 4, '#f4ecdc');
      pxRect(ctx, px + 1, py + 3, pw - 2, 2, '#d49b27');
      pxRect(ctx, px + 1, py + 12, pw - 2, 6, '#b8ab96');
      if (pw >= 48) {
        const archCount = Math.max(1, Math.floor(pw / 44));
        const step = pw / archCount;
        const skyBg = getSkyColorAtY(py + 16);
        for (let i = 0; i < archCount; i++) {
          const acx = Math.round(px + step * (i + 0.5));
          // Stepped arch ring + carved vertical pier + gilded keystone
          drawPixelEllipse(ctx, acx, py + 20, Math.floor(step * 0.36), 12, '#3b3228');
          drawPixelEllipse(ctx, acx, py + 21, Math.floor(step * 0.33), 11, '#f4ecdc');
          drawPixelEllipse(ctx, acx, py + 21, Math.floor(step * 0.29), 9, skyBg);
          pxRect(ctx, acx - 3, py + 5, 6, 4, '#4a2b06');
          pxRect(ctx, acx - 2, py + 6, 4, 2, '#f5c84c');
          if (i > 0) {
            const pierX = Math.round(px + step * i) - 3;
            pxRect(ctx, pierX, py + 4, 6, 16, '#b8ab96');
            pxRect(ctx, pierX + 1, py + 4, 2, 16, '#f4ecdc');
            pxRect(ctx, pierX, py + 17, 6, 2, '#d49b27');
          }
        }
      }
    } else {
      // Rustic brick/stone village causeway underside (West Island contrast)
      pxRect(ctx, px + 4, py + 12, pw, 5, 'rgba(15, 23, 42, 0.14)');
      pxRect(ctx, px, py, pw, 15, '#29150b');
      pxRect(ctx, px + 1, py, pw - 2, 13, '#8a4c32');
      pxRect(ctx, px + 1, py + 8, pw - 2, 5, '#5e3220');
      if (pw >= 48) {
        const archCount = Math.max(1, Math.floor(pw / 44));
        const step = pw / archCount;
        const skyBg = getSkyColorAtY(py + 13);
        for (let i = 0; i < archCount; i++) {
          const acx = Math.round(px + step * (i + 0.5));
          drawPixelEllipse(ctx, acx, py + 15, Math.floor(step * 0.34), 9, '#29150b');
          drawPixelEllipse(ctx, acx, py + 16, Math.floor(step * 0.31), 8, skyBg);
          pxRect(ctx, acx - 2, py + 2, 4, 3, '#c88a4b');
        }
      }
    }
  };
  const drawTimberTrestleUnderside = (x0: number, x1: number, yBottom: number) => {
    const px = x0 * T;
    const pw = (x1 - x0 + 1) * T;
    const py = (yBottom + 1) * T;
    const legH = 34;

    // Horizontal heavy oak deck stringer girder + iron bolts under timber bridge
    pxRect(ctx, px, py + 9, pw, 4, 'rgba(15, 23, 42, 0.16)');
    pxRect(ctx, px, py, pw, 9, '#29150b');
    pxRect(ctx, px + 1, py + 1, pw - 2, 7, '#6e391b');
    pxRect(ctx, px + 1, py + 1, pw - 2, 2, '#9a5b2e');
    pxRect(ctx, px + 1, py + 6, pw - 2, 2, '#451a03');
    for (let bx = px + 12; bx < px + pw - 8; bx += 24) {
      pxRect(ctx, bx, py + 3, 2, 2, '#cbd5e1');
    }

    // 4 Sturdy Timber Trestle Bent Towers with Diagonal X-Bracing descending into cloud bank
    const spanStep = (pw - 28) / 3;
    for (let i = 0; i < 4; i++) {
      const txL = Math.round(px + 8 + i * spanStep);
      const txR = txL + 10;
      const midY = py + 22;
      const endY = py + legH;
      // Diagonal X-brace timbers behind vertical legs
      drawPixelLine(ctx, txL + 1, py + 8, txR + 1, midY, '#3b1c0c', 3);
      drawPixelLine(ctx, txR + 1, py + 8, txL + 1, midY, '#3b1c0c', 3);
      drawPixelLine(ctx, txL + 1, py + 8, txR + 1, midY, '#874c2b', 1);
      drawPixelLine(ctx, txR + 1, py + 8, txL + 1, midY, '#874c2b', 1);
      drawPixelLine(ctx, txL + 1, midY, txR + 1, endY - 4, '#3b1c0c', 3);
      drawPixelLine(ctx, txR + 1, midY, txL + 1, endY - 4, '#3b1c0c', 3);
      drawPixelLine(ctx, txL + 1, midY, txR + 1, endY - 4, '#6e391b', 1);
      drawPixelLine(ctx, txR + 1, midY, txL + 1, endY - 4, '#6e391b', 1);
      // Vertical trestle bent legs + sunlit bevel + horizontal collar beam
      for (const lx of [txL, txR]) {
        pxRect(ctx, lx - 1, py + 7, 5, legH - 6, '#29150b');
        pxRect(ctx, lx, py + 7, 3, legH - 7, '#6e391b');
        pxRect(ctx, lx, py + 7, 1, legH - 7, '#a1622e');
      }
      pxRect(ctx, txL - 2, midY - 1, 17, 4, '#29150b');
      pxRect(ctx, txL - 1, midY, 15, 2, '#9a5b2e');
      // Fluffy cloud cradle puff hugging base of trestle bents
      drawPixelEllipse(ctx, txL + 6, endY - 2, 16, 6, '#dbeafe');
      drawPixelEllipse(ctx, txL + 6, endY - 3, 12, 4, '#ffffff');
    }
  };
  drawViaductUnderside(22, 27, 41, true);   // West Royal Plaza Viaduct
  drawViaductUnderside(52, 57, 41, true);   // East Royal Plaza Viaduct
  drawViaductUnderside(42, 55, 62, true);   // SE Royal Chapel Viaduct
  drawTimberTrestleUnderside(22, 37, 62);   // SW Rustic Cedar Timber Trestle Bridge (zero dark-blue cutouts!)

  // East Marble Loop Bridge carved ivory-gold stone arch & corbel underside support (64..67, 45..49)
  {
    const bx = 64 * T;
    const bw = 4 * T;
    const by = 50 * T;
    pxRect(ctx, bx + 4, 45 * T + 4, bw, 5 * T, 'rgba(15, 23, 42, 0.16)');
    pxRect(ctx, bx, by, bw, 11, '#3b3228');
    pxRect(ctx, bx + 1, by, bw - 2, 9, '#ddd2be');
    pxRect(ctx, bx + 1, by, bw - 2, 3, '#f4ecdc');
    pxRect(ctx, bx + 1, by + 2, bw - 2, 1, '#d49b27');
    drawPixelEllipse(ctx, bx + bw / 2, by + 11, 20, 7, '#3b3228');
    drawPixelEllipse(ctx, bx + bw / 2, by + 12, 18, 6, '#f4ecdc');
    drawPixelEllipse(ctx, bx + bw / 2, by + 12, 15, 4, getSkyColorAtY(by + 10));
  }

  // Wooden Sky-Pier stilts extending into cloud banks (trimmed for x: 1..5 piers)
  for (const pierY of [37, 58]) {
    const basePy = (pierY + 1) * T;
    for (const stX of [1 * T + 4, 3 * T + 2, 4 * T + 8]) {
      pxRect(ctx, stX + 2, basePy, 5, 26, 'rgba(15, 23, 42, 0.14)');
      pxRect(ctx, stX, basePy, 5, 25, '#29150b');
      pxRect(ctx, stX + 1, basePy, 3, 23, '#784421');
      pxRect(ctx, stX + 1, basePy, 1, 21, '#9a5b2e');
    }
    pxRect(ctx, 1 * T + 6, basePy + 9, 3 * T + 4, 3, '#451a03');
  }

  // Helper for ornate ivory-and-gold baluster railings on plaza & viaduct rims
  const drawIvoryBalustradeEdge = (
    px: number,
    py: number,
    side: 'L' | 'R' | 'T' | 'B'
  ) => {
    if (side === 'L') {
      pxRect(ctx, px + 4, py, 2, T, 'rgba(15, 23, 42, 0.20)');
      pxRect(ctx, px, py, 4, T, '#3b3228');
      pxRect(ctx, px + 1, py, 2, T, '#f4ecdc');
      pxRect(ctx, px, py, 1, T, '#f5c84c');
      for (let by = 2; by < T; by += 4) pxRect(ctx, px + 1, py + by, 2, 1, '#b8ab96');
    } else if (side === 'R') {
      pxRect(ctx, px + T - 4, py, 4, T, '#3b3228');
      pxRect(ctx, px + T - 3, py, 2, T, '#ddd2be');
      pxRect(ctx, px + T - 1, py, 1, T, '#d49b27');
      for (let by = 2; by < T; by += 4) pxRect(ctx, px + T - 3, py + by, 2, 1, '#9a6510');
    } else if (side === 'T') {
      pxRect(ctx, px, py + 4, T, 2, 'rgba(15, 23, 42, 0.18)');
      pxRect(ctx, px, py, T, 4, '#3b3228');
      pxRect(ctx, px, py + 1, T, 2, '#f4ecdc');
      pxRect(ctx, px, py, T, 1, '#f5c84c');
      for (let bx = 2; bx < T; bx += 4) pxRect(ctx, px + bx, py + 1, 1, 2, '#b8ab96');
    } else {
      pxRect(ctx, px, py + T - 4, T, 4, '#3b3228');
      pxRect(ctx, px, py + T - 3, T, 2, '#ddd2be');
      pxRect(ctx, px, py + T - 1, T, 1, '#d49b27');
      for (let bx = 2; bx < T; bx += 4) pxRect(ctx, px + bx, py + T - 3, 1, 2, '#9a6510');
    }
  };

  // ── 5. Walkable Surface Tile Pass (Celestia Warm Ivory, Gold, Sapphire & Velvet) ──
  const inferPropBaseZone = (x: number, y: number): number => {
    const nbs = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)];
    const count = (target: number) => nbs.filter((v) => v === target).length;
    if (count(SkyZone.MARBLE) >= 2) return SkyZone.MARBLE;
    if (count(SkyZone.MARBLE_VIADUCT) >= 1 && count(SkyZone.GRASS) === 0) {
      return SkyZone.MARBLE_VIADUCT;
    }
    if (count(SkyZone.COBBLE) >= 2 || (count(SkyZone.COBBLE) >= 1 && count(SkyZone.GRASS) <= 1)) {
      return SkyZone.COBBLE;
    }
    if (count(SkyZone.WOOD_PIER) >= 2) return SkyZone.WOOD_PIER;
    if (count(SkyZone.DIRT_PATH) >= 2) return SkyZone.DIRT_PATH;
    return SkyZone.GRASS;
  };

  for (let y = 0; y < SKY_CASTLE_ROWS; y++) {
    for (let x = 0; x < SKY_CASTLE_COLS; x++) {
      const rawZ = at(x, y);
      if (rawZ === SkyZone.SKY || rawZ === SkyZone.WATERFALL) continue;
      if (rawZ === SkyZone.REFLECTION_POOL) {
        const px = x * T;
        const py = y * T;
        const h = hash2(x, y);
        const isWestNaturalSpring = x < 25;
        const poursDown =
          (isWestNaturalSpring && y === 66 && x >= 9 && x <= 11) ||
          (x >= 73 && y === 37) ||
          (x >= 58 && y === 70 && ((x >= 61 && x <= 63) || (x >= 69 && x <= 70)));
        const poursEast = x === 72 && (y === 38 || y === 39);
        const isPoolOrFall = (nx: number, ny: number) =>
          at(nx, ny) === SkyZone.REFLECTION_POOL || at(nx, ny) === SkyZone.WATERFALL;

        if (isWestNaturalSpring) {
          // West Island Rustic SW Natural Mountain Spring Pond (turquoise water, lily pads & mossy stone shore)
          pxRect(ctx, px, py, T, T, '#0284c7');
          pxRect(ctx, px, py + 1, T, T - 2, '#0ea5e9');
          if ((x + y) % 2 === 0 || h % 3 === 0) {
            pxRect(ctx, px + 2, py + 3, T - 4, 4, '#38bdf8');
          }
          if (h % 4 === 0) {
            pxRect(ctx, px + (h % 7) + 2, py + ((h >>> 2) % 8) + 3, 5, 1, '#e0f2fe');
          }
          if ((x === 9 && y === 65) || (x === 11 && y === 64)) {
            drawPixelEllipse(ctx, px + 8, py + 8, 4, 3, '#193c1e');
            drawPixelEllipse(ctx, px + 8, py + 7, 3, 2, '#468f36');
            pxRect(ctx, px + 7, py + 6, 2, 2, x === 9 ? '#fbcfe8' : '#fef08a');
          }
          if (!isPoolOrFall(x, y - 1)) {
            pxRect(ctx, px, py, T, 4, '#3e7d2e');
            pxRect(ctx, px + 1, py + 2, T - 2, 3, PAL_LIT.mid);
            pxRect(ctx, px + 2, py + 1, 5, 2, PAL_LIT.light);
            pxRect(ctx, px, py + 5, T, 2, 'rgba(15, 23, 42, 0.24)');
            // Open mouth where meandering brook enters SW spring pond (x=10, y=64)
            if (x === 10 && y === 64) {
              pxRect(ctx, px, py, 6, 6, '#0284c7');
              pxRect(ctx, px + 1, py, 4, 6, '#38bdf8');
              pxRect(ctx, px + 2, py + 3, 2, 2, '#e0f2fe');
            }
          }
          if (!isPoolOrFall(x, y + 1)) {
            pxRect(ctx, px, py + T - 4, T, 4, '#3e7d2e');
            pxRect(ctx, px + 1, py + T - 4, T - 2, 2, PAL_LIT.dark);
          }
          if (!isPoolOrFall(x - 1, y)) {
            pxRect(ctx, px, py, 4, T, '#3e7d2e');
            pxRect(ctx, px + 2, py + 1, 2, T - 2, PAL_LIT.mid);
          }
          if (!isPoolOrFall(x + 1, y)) {
            pxRect(ctx, px + T - 4, py, 4, T, '#3e7d2e');
            pxRect(ctx, px + T - 4, py + 1, 2, T - 2, PAL_LIT.dark);
          }
          if (poursDown) {
            pxRect(ctx, px, py + T - 4, T, 4, '#38bdf8');
            pxRect(ctx, px, py + T - 5, T, 2, '#e0f2fe');
            pxRect(ctx, px + 2, py + T - 3, T - 4, 2, '#ffffff');
          }
          continue;
        }

        // Formal Royal District Sapphire-Cerulean Reflection Pools, Observatory Spring & East Sanctuary Canal
        pxRect(ctx, px, py, T, T, '#0369a1');
        pxRect(ctx, px, py + 1, T, T - 2, '#0284c7');
        if ((x + y) % 2 === 0 || h % 3 === 0) {
          pxRect(ctx, px + 2, py + 3, T - 4, 4, '#38bdf8');
        }
        if (y <= 40 && (x + y) % 2 === 1) {
          pxRect(ctx, px + 4, py + 5, 6, 3, 'rgba(192, 132, 252, 0.25)');
        }
        if (y === 69 && ((x >= 60 && x <= 62) || (x >= 70 && x <= 72))) {
          pxRect(ctx, px + 3, py + 2, 10, 6, 'rgba(244, 236, 220, 0.22)');
          pxRect(ctx, px + 5, py + 9, 6, 3, 'rgba(245, 200, 76, 0.26)');
        }
        if (h % 5 === 0) {
          pxRect(ctx, px + (h % 8) + 2, py + ((h >>> 3) % 8) + 3, 5, 1, '#bae6fd');
        }
        if (!isPoolOrFall(x, y - 1)) {
          pxRect(ctx, px, py, T, 4, '#3b3228');
          pxRect(ctx, px, py, T, 3, '#f4ecdc');
          pxRect(ctx, px, py + 2, T, 1, '#d49b27');
          pxRect(ctx, px, py + 4, T, 2, 'rgba(15, 23, 42, 0.28)');
        }
        if (!isPoolOrFall(x, y + 1)) {
          pxRect(ctx, px, py + T - 4, T, 4, '#3b3228');
          pxRect(ctx, px, py + T - 3, T, 2, '#ddd2be');
          pxRect(ctx, px, py + T - 1, T, 1, '#d49b27');
        }
        if (!isPoolOrFall(x - 1, y)) {
          pxRect(ctx, px, py, 4, T, '#3b3228');
          pxRect(ctx, px + 1, py, 2, T, '#f4ecdc');
          pxRect(ctx, px + 3, py, 1, T, '#d49b27');
          pxRect(ctx, px + 4, py, 2, T, 'rgba(15, 23, 42, 0.22)');
        }
        if (!isPoolOrFall(x + 1, y)) {
          pxRect(ctx, px + T - 4, py, 4, T, '#3b3228');
          pxRect(ctx, px + T - 3, py, 2, T, '#ddd2be');
          pxRect(ctx, px + T - 1, py, 1, T, '#d49b27');
        }
        if (poursDown) {
          pxRect(ctx, px, py + T - 4, T, 4, '#38bdf8');
          pxRect(ctx, px, py + T - 5, T, 2, '#e0f2fe');
          pxRect(ctx, px + 2, py + T - 3, T - 4, 2, '#ffffff');
          pxRect(ctx, px, py + T - 6, 2, 6, '#f4ecdc');
          pxRect(ctx, px + T - 2, py + T - 6, 2, 6, '#d49b27');
        } else if (poursEast) {
          pxRect(ctx, px + T - 4, py + 2, 4, T - 4, '#38bdf8');
          pxRect(ctx, px + T - 3, py + 4, 3, T - 8, '#ffffff');
        }
        continue;
      }
      if (rawZ === SkyZone.TERRACE_WALL) {
        const px = x * T;
        const py = y * T;
        // 2.5D Carved Warm-Ivory & Gold Raised Terrace Retaining Wall (~20 px / 1.25 tile)
        // Ground shadow cast southward onto Lower Terrace below
        pxRect(ctx, px, py + T, T, 5, 'rgba(15, 23, 42, 0.28)');
        // Warm-ivory ashlar vertical retaining face extending 4 px above tile top
        pxRect(ctx, px, py - 4, T, T + 4, '#3b3228');
        pxRect(ctx, px, py - 3, T, T + 2, '#ddd2be');
        pxRect(ctx, px, py - 3, T, 6, '#f4ecdc');
        // Shaded lower stone plinth course
        pxRect(ctx, px, py + T - 5, T, 4, '#a6977e');
        pxRect(ctx, px, py + T - 6, T, 1, '#8a7c68');
        // Recessed arched blind-arcade panel per tile
        pxRect(ctx, px + 3, py + 2, 10, 8, '#b8ab96');
        pxRect(ctx, px + 4, py + 3, 8, 7, '#6e604e');
        pxRect(ctx, px + 5, py + 3, 6, 6, '#c4b69e');
        pxRect(ctx, px + 4, py + 1, 8, 1, '#f4ecdc');
        // Vertical carved stone pilaster with gilded cap every 2 tiles
        if (x % 2 === 0) {
          pxRect(ctx, px, py - 2, 3, T + 1, '#b8ab96');
          pxRect(ctx, px + 1, py - 2, 1, T + 1, '#fffdf5');
          pxRect(ctx, px, py - 3, 3, 2, '#d49b27');
        }
        // Horizontal gilded cornice strip along upper lip
        pxRect(ctx, px, py - 2, T, 2, '#9a6510');
        pxRect(ctx, px, py - 2, T, 1, '#f5c84c');
        // Carved white-and-gold marble balustrade crowning top edge
        pxRect(ctx, px, py - 8, T, 5, '#3b3228');
        pxRect(ctx, px, py - 7, T, 3, '#f4ecdc');
        pxRect(ctx, px, py - 8, T, 1, '#f5c84c');
        for (let bx = 2; bx < T; bx += 5) {
          pxRect(ctx, px + bx, py - 6, 2, 2, '#b8ab96');
        }
        continue;
      }
      const z = rawZ === SkyZone.PROP ? inferPropBaseZone(x, y) : rawZ;
      const px = x * T;
      const py = y * T;
      const h = hash2(x, y);

      if (z === SkyZone.GRASS || z === SkyZone.BUILDING) {
        pxRect(ctx, px, py, T, T, warmGrassTone(x, y));
        // Richer natural clover clumps, wildflower specks & soft wall/tree grounding shading on open meadow
        if (h % 3 === 0) {
          pxRect(ctx, px + (h % 11) + 2, py + ((h >>> 4) % 10) + 2, 2, 2, '#519632');
          pxRect(ctx, px + (h % 11) + 3, py + ((h >>> 4) % 10) + 1, 1, 2, '#86cf5c');
        }
        if (h % 5 === 1) {
          pxRect(ctx, px + ((h >>> 2) % 9) + 2, py + ((h >>> 6) % 9) + 3, 3, 2, '#448229');
          pxRect(ctx, px + ((h >>> 2) % 9) + 3, py + ((h >>> 6) % 9) + 2, 2, 1, '#98e06c');
        }
        if (h % 13 === 0) {
          const flCol = h % 3 === 0 ? '#fbcfe8' : h % 2 === 0 ? '#fef08a' : '#ffffff';
          pxRect(ctx, px + (h % 10) + 3, py + ((h >>> 5) % 10) + 3, 2, 2, flCol);
          pxRect(ctx, px + (h % 10) + 4, py + ((h >>> 5) % 10) + 4, 1, 1, '#bae6fd');
        }
        // 4–6 px Sculpted 3D Limestone Side Rock Lips + Shadow & Smooth Curved 90-deg Outer Grass Corners
        const skyN = at(x, y - 1) === SkyZone.SKY;
        const skyW = at(x - 1, y) === SkyZone.SKY;
        const skyE = at(x + 1, y) === SkyZone.SKY;
        if (skyW) {
          pxRect(ctx, px, py, 1, T, PAL_LIT.outline);
          pxRect(ctx, px + 1, py, 3, T, PAL_LIT.light);
          pxRect(ctx, px + 4, py, 1, T, PAL_LIT.dark);
          pxRect(ctx, px + 2, py, 3, T, '#4f9a34');
          if (h % 3 === 0) pxRect(ctx, px + 1, py + 4, 2, 5, '#69b844');
        }
        if (skyE) {
          pxRect(ctx, px + T - 1, py, 1, T, PAL_LIT.outline);
          pxRect(ctx, px + T - 5, py, 4, T, PAL_LIT.dark);
          pxRect(ctx, px + T - 2, py, 1, T, PAL_LIT.deep);
          pxRect(ctx, px + T - 6, py, 1, T, 'rgba(15, 23, 42, 0.14)');
          pxRect(ctx, px + T - 4, py, 2, T, '#3e7d2e');
          if (h % 3 === 1) pxRect(ctx, px + T - 3, py + 6, 2, 4, '#549c36');
        }
        if (skyN) {
          pxRect(ctx, px, py, T, 2, '#89d463');
          pxRect(ctx, px + (h % 6) + 2, py + 2, 4, 1, '#549c36');
        }
        if (skyN && skyW) {
          pxRect(ctx, px, py, 4, 4, getSkyColorAtY(py));
          pxRect(ctx, px + 3, py + 1, 2, 2, '#3e7d2e');
          pxRect(ctx, px + 1, py + 3, 2, 2, PAL_LIT.outline);
        }
        if (skyN && skyE) {
          pxRect(ctx, px + T - 4, py, 4, 4, getSkyColorAtY(py));
          pxRect(ctx, px + T - 5, py + 1, 2, 2, '#3e7d2e');
          pxRect(ctx, px + T - 3, py + 3, 2, 2, PAL_LIT.outline);
        }
      } else if (z === SkyZone.MARBLE) {
        // Warm Ivory Cream Plaza Marble with subtle gold inlay accents
        const checker = (x + y) % 2 === 0;
        pxRect(ctx, px, py, T, T, checker ? '#f6efe1' : '#ede4d2');
        pxRect(ctx, px, py + T - 1, T, 1, '#cbbda6');
        pxRect(ctx, px + T - 1, py, 1, T, '#cbbda6');
        pxRect(ctx, px + 1, py + 1, T - 2, 1, '#fffdf5');
        if (at(x - 1, y) === SkyZone.SKY) drawIvoryBalustradeEdge(px, py, 'L');
        if (at(x + 1, y) === SkyZone.SKY) drawIvoryBalustradeEdge(px, py, 'R');
        if (at(x, y - 1) === SkyZone.SKY) drawIvoryBalustradeEdge(px, py, 'T');
        if (at(x, y + 1) === SkyZone.SKY) drawIvoryBalustradeEdge(px, py, 'B');
      } else if (z === SkyZone.MARBLE_VIADUCT) {
        // Royal Marble & Gold Viaduct ashlar paving
        pxRect(ctx, px, py, T, T, '#c9bda6');
        pxRect(ctx, px + 1, py + 1, 7, 6, '#f4ecdc');
        pxRect(ctx, px + 9, py + 1, 6, 6, '#ebe1ce');
        pxRect(ctx, px + 1, py + 8, 9, 7, '#ebe1ce');
        pxRect(ctx, px + 11, py + 8, 4, 7, '#f4ecdc');
        pxRect(ctx, px + 1, py + 1, 7, 1, '#fffdf5');
        // Golden inlaid inner border strip along viaduct flanks
        if (at(x - 1, y) === SkyZone.SKY) {
          pxRect(ctx, px + 5, py, 1, T, '#d49b27');
          drawIvoryBalustradeEdge(px, py, 'L');
        }
        if (at(x + 1, y) === SkyZone.SKY) {
          pxRect(ctx, px + T - 6, py, 1, T, '#b88218');
          drawIvoryBalustradeEdge(px, py, 'R');
        }
        if (at(x, y - 1) === SkyZone.SKY) {
          pxRect(ctx, px, py + 5, T, 1, '#d49b27');
          drawIvoryBalustradeEdge(px, py, 'T');
        }
        if (at(x, y + 1) === SkyZone.SKY) {
          pxRect(ctx, px, py + T - 6, T, 1, '#b88218');
          drawIvoryBalustradeEdge(px, py, 'B');
        }
      } else if (z === SkyZone.COBBLE) {
        pxRect(ctx, px, py, T, T, '#bfb3a0');
        pxRect(ctx, px + 1, py + 1, 6, 6, '#e3d8c4');
        pxRect(ctx, px + 8, py + 1, 7, 6, '#efe7d8');
        pxRect(ctx, px + 1, py + 8, 9, 7, '#efe7d8');
        pxRect(ctx, px + 11, py + 8, 4, 7, '#e3d8c4');
        pxRect(ctx, px + 1, py + 1, 6, 1, '#fffdf5');
        pxRect(ctx, px + 8, py + 1, 7, 1, '#fffdf5');
      } else if (z === SkyZone.DIRT_PATH) {
        // Warm sun-packed earthen lane with pebbles, subtle stepping cobbles & organic grass margins (ZERO sawtooth zipper!)
        pxRect(ctx, px, py, T, T, '#e2bb76');
        if (h % 2 === 0) pxRect(ctx, px + (h % 9) + 2, py + ((h >>> 3) % 9) + 2, 4, 3, '#d6a95e');
        if (h % 4 === 0) pxRect(ctx, px + ((h >>> 5) % 10) + 2, py + ((h >>> 1) % 10) + 2, 3, 2, '#edd096');
        if (h % 7 === 0) pxRect(ctx, px + ((h >>> 4) % 10) + 2, py + ((h >>> 7) % 10) + 2, 2, 1, '#b88b47');
        if (h % 11 === 2) {
          const sx = px + 4 + (h % 5);
          const sy = py + 4 + ((h >>> 3) % 5);
          pxRect(ctx, sx, sy, 6, 5, '#6b533b');
          pxRect(ctx, sx + 1, sy + 1, 4, 3, '#dfd3bc');
          pxRect(ctx, sx + 1, sy + 1, 3, 1, '#f7f1e5');
        }
        if (at(x - 1, y) === SkyZone.GRASS) {
          for (let oy = 0; oy < T; oy += 2) {
            const nh = hash2(x * 7 + oy, y * 11);
            const gSpan = nh % 4 === 0 ? 3 : nh % 3 === 0 ? 2 : 1;
            pxRect(ctx, px, py + oy, gSpan, 2, '#62af3d');
            pxRect(ctx, px + gSpan, py + oy, 1 + (nh % 2), 2, '#c89b52');
          }
        }
        if (at(x + 1, y) === SkyZone.GRASS) {
          for (let oy = 0; oy < T; oy += 2) {
            const nh = hash2(x * 9 + oy, y * 13);
            const gSpan = nh % 4 === 0 ? 3 : nh % 3 === 0 ? 2 : 1;
            pxRect(ctx, px + T - gSpan, py + oy, gSpan, 2, '#5ca839');
            pxRect(ctx, px + T - gSpan - 1 - (nh % 2), py + oy, 1 + (nh % 2), 2, '#c89b52');
          }
        }
        if (at(x, y - 1) === SkyZone.GRASS) {
          for (let ox = 0; ox < T; ox += 2) {
            const nh = hash2(x * 11 + ox, y * 5);
            const gSpan = nh % 4 === 0 ? 3 : nh % 3 === 0 ? 2 : 1;
            pxRect(ctx, px + ox, py, 2, gSpan, '#69b844');
            pxRect(ctx, px + ox, py + gSpan, 2, 1 + (nh % 2), '#c89b52');
          }
        }
        if (at(x, y + 1) === SkyZone.GRASS) {
          for (let ox = 0; ox < T; ox += 2) {
            const nh = hash2(x * 5 + ox, y * 17);
            const gSpan = nh % 4 === 0 ? 3 : nh % 3 === 0 ? 2 : 1;
            pxRect(ctx, px + ox, py + T - gSpan, 2, gSpan, '#5ca839');
            pxRect(ctx, px + ox, py + T - gSpan - 1 - (nh % 2), 2, 1 + (nh % 2), '#c89b52');
          }
        }
      } else if (z === SkyZone.BRICK_BRIDGE) {
        // Warm weathered cedar/oak timber deck planks for SW Trestle Bridge (x:22..37, y:60..62)
        pxRect(ctx, px, py, T, T, '#451a03');
        for (let pxOff = 0; pxOff < T; pxOff += 4) {
          const grain = (pxOff + x * 4 + y) % 8 === 0;
          pxRect(ctx, px + pxOff, py + 1, 3, T - 2, grain ? '#9a5b2e' : '#854b23');
          pxRect(ctx, px + pxOff, py + 1, 1, T - 2, '#c88a4b');
          pxRect(ctx, px + pxOff + 3, py + 1, 1, T - 2, '#3b1c0c');
          pxRect(ctx, px + pxOff + 1, py + 4, 1, 1, '#29150b');
          pxRect(ctx, px + pxOff + 1, py + T - 5, 1, 1, '#29150b');
        }
        if (at(x, y - 1) === SkyZone.SKY) {
          pxRect(ctx, px, py + 4, T, 2, 'rgba(15, 23, 42, 0.20)');
          pxRect(ctx, px, py, T, 4, '#29150b');
          pxRect(ctx, px, py + 1, T, 2, '#b06d38');
          pxRect(ctx, px, py + 1, T, 1, '#d99b66');
          pxRect(ctx, px + 6, py - 1, 4, 5, '#29150b');
          pxRect(ctx, px + 7, py, 2, 3, '#c88a4b');
        }
        if (at(x, y + 1) === SkyZone.SKY) {
          pxRect(ctx, px, py + T - 4, T, 4, '#29150b');
          pxRect(ctx, px, py + T - 3, T, 2, '#874c2b');
          pxRect(ctx, px + 6, py + T - 4, 4, 4, '#29150b');
          pxRect(ctx, px + 7, py + T - 3, 2, 2, '#b06d38');
        }
      } else if (z === SkyZone.LOOP_BRIDGE) {
        // Royal White-Marble & Antique-Gold Stepped Stair Bridge linking NE Observatory & SE Sky Chapel
        pxRect(ctx, px, py, T, T, '#cbbda6');
        for (let st = 0; st < 4; st++) {
          const sy = py + st * 4;
          pxRect(ctx, px + 1, sy, T - 2, 3, st % 2 === 0 ? '#f6efe1' : '#ede4d2');
          pxRect(ctx, px + 1, sy, T - 2, 1, '#fffdf5');
          pxRect(ctx, px + 1, sy + 3, T - 2, 1, '#b8ab96');
        }
        if (x === 65) {
          pxRect(ctx, px + T - 2, py + 6, 2, 4, '#d49b27');
          pxRect(ctx, px + T - 1, py + 7, 1, 2, '#f5c84c');
        } else if (x === 66) {
          pxRect(ctx, px, py + 6, 2, 4, '#d49b27');
          pxRect(ctx, px, py + 7, 1, 2, '#f5c84c');
        }
        if (at(x - 1, y) === SkyZone.SKY) {
          pxRect(ctx, px + 5, py, 1, T, '#d49b27');
          drawIvoryBalustradeEdge(px, py, 'L');
        }
        if (at(x + 1, y) === SkyZone.SKY) {
          pxRect(ctx, px + T - 6, py, 1, T, '#b88218');
          drawIvoryBalustradeEdge(px, py, 'R');
        }
      } else if (z === SkyZone.WOOD_PIER) {
        const isMainSkyDock = y <= 40;
        pxRect(ctx, px, py, T, T, '#451a03');
        for (let pxOff = 1; pxOff < T; pxOff += 4) {
          pxRect(ctx, px + pxOff, py + 1, 3, T - 2, pxOff % 8 === 1 ? '#a1622e' : '#8a5022');
          pxRect(ctx, px + pxOff, py + 1, 1, T - 2, '#c88a4b');
          pxRect(ctx, px + pxOff + 1, py + 2, 1, 1, '#29150b');
          pxRect(ctx, px + pxOff + 1, py + T - 3, 1, 1, '#29150b');
        }
        if (isMainSkyDock) {
          // Upper Main Sky-Dock: sturdy dock stringer edge, bollard cleats on north berth & brass dockside trim
          if (at(x, y - 1) === SkyZone.SKY) {
            pxRect(ctx, px, py, T, 3, '#29150b');
            pxRect(ctx, px, py + 1, T, 1, '#d99b66');
            if (x === 2 || x === 4) {
              // Iron-ringed oak mooring bollard for docked Sky-Skiff lines
              pxRect(ctx, px + 2, py - 1, 4, 4, '#1e293b');
              pxRect(ctx, px + 3, py, 2, 2, '#f5c84c');
            }
          }
          if (at(x, y + 1) === SkyZone.SKY) {
            pxRect(ctx, px, py + T - 3, T, 3, '#29150b');
            pxRect(ctx, px, py + T - 2, T, 1, '#c88a4b');
          }
          if (at(x - 1, y) === SkyZone.SKY) {
            pxRect(ctx, px, py, 3, T, '#5c3317');
            pxRect(ctx, px + 1, py + 2, 2, 2, '#f5c84c');
            pxRect(ctx, px + 1, py + T - 4, 2, 2, '#f5c84c');
          }
        } else {
          // Lower Wooden Scenic Overlook Balcony (x:1..5, y:56..58): high-contrast oak balustrade + corner newels
          if (at(x, y - 1) === SkyZone.SKY) {
            pxRect(ctx, px, py + 4, T, 2, 'rgba(15, 23, 42, 0.24)');
            pxRect(ctx, px, py, T, 5, '#29150b');
            pxRect(ctx, px, py + 1, T, 2, '#f5d08a');
            pxRect(ctx, px, py + 2, T, 1, '#d99b66');
            for (let bx = 2; bx < T; bx += 4) pxRect(ctx, px + bx, py + 3, 1, 2, '#5c3317');
            if (x === 1 || x === 3 || x === 5) {
              pxRect(ctx, px + 1, py - 2, 4, 7, '#29150b');
              pxRect(ctx, px + 2, py - 1, 2, 5, '#f5c84c');
            }
          }
          if (at(x, y + 1) === SkyZone.SKY) {
            pxRect(ctx, px, py + T - 5, T, 5, '#29150b');
            pxRect(ctx, px, py + T - 4, T, 2, '#f5d08a');
            pxRect(ctx, px, py + T - 2, T, 1, '#c88a4b');
            for (let bx = 2; bx < T; bx += 4) pxRect(ctx, px + bx, py + T - 2, 1, 2, '#5c3317');
            if (x === 1 || x === 3 || x === 5) {
              pxRect(ctx, px + 1, py + T - 6, 4, 6, '#29150b');
              pxRect(ctx, px + 2, py + T - 5, 2, 4, '#f5c84c');
            }
          }
          if (at(x - 1, y) === SkyZone.SKY) {
            pxRect(ctx, px + 4, py, 2, T, 'rgba(15, 23, 42, 0.20)');
            pxRect(ctx, px, py, 5, T, '#29150b');
            pxRect(ctx, px + 1, py, 2, T, '#f5d08a');
            pxRect(ctx, px + 3, py, 1, T, '#b06d38');
            for (let by = 2; by < T; by += 4) pxRect(ctx, px + 2, py + by, 2, 1, '#5c3317');
          }
        }
      } else if (z === SkyZone.CARPET) {
        // Royal Burgundy Velvet Carpet with double gilded gold borders & diamond flecks
        pxRect(ctx, px, py, T, T, '#5b1224');
        pxRect(ctx, px + 1, py + 1, T - 2, T - 2, '#7e1931');
        pxRect(ctx, px + 3, py + 3, T - 6, T - 6, '#9c213d');
        if ((x + y) % 2 === 0) {
          pxRect(ctx, px + 7, py + 6, 2, 1, '#e5b94c');
          pxRect(ctx, px + 6, py + 7, 4, 2, '#f5c84c');
          pxRect(ctx, px + 7, py + 9, 2, 1, '#e5b94c');
        }
        if (at(x - 1, y) !== SkyZone.CARPET) {
          pxRect(ctx, px, py, 1, T, '#b88218');
          pxRect(ctx, px + 1, py, 1, T, '#f5c84c');
        }
        if (at(x + 1, y) !== SkyZone.CARPET) {
          pxRect(ctx, px + T - 1, py, 1, T, '#b88218');
          pxRect(ctx, px + T - 2, py, 1, T, '#f5c84c');
        }
        if (at(x, y - 1) !== SkyZone.CARPET) {
          pxRect(ctx, px, py, T, 1, '#b88218');
          pxRect(ctx, px, py + 1, T, 1, '#f5c84c');
        }
        if (at(x, y + 1) !== SkyZone.CARPET) {
          pxRect(ctx, px, py + T - 1, T, 1, '#b88218');
          pxRect(ctx, px, py + T - 2, T, 1, '#f5c84c');
        }
      } else if (z === SkyZone.GARDEN) {
        pxRect(ctx, px, py, T, T, '#5c3c24');
        pxRect(ctx, px + 1, py + 2, T - 2, 5, '#784f30');
        pxRect(ctx, px + 1, py + 9, T - 2, 5, '#784f30');
        drawPixelEllipse(ctx, px + 5, py + 5, 4, 3, '#2d6a2d');
        drawPixelEllipse(ctx, px + 11, py + 11, 4, 3, '#468f36');
        pxRect(ctx, px + 4, py + 4, 2, 2, '#38bdf8');
        pxRect(ctx, px + 10, py + 10, 2, 2, '#60a5fa');
        pxRect(ctx, px + 12, py + 12, 1, 1, '#e0f2fe');
      } else if (z === SkyZone.CLIFF) {
        // Warm Ivory & Gilded Perimeter Citadel Rampart Wall + thick inner SE shadow
        const innerGrassBelow = isIslandLand(at(x, y + 1)) && at(x, y + 1) !== SkyZone.CLIFF;
        const innerGrassRight = isIslandLand(at(x + 1, y)) && at(x + 1, y) !== SkyZone.CLIFF;
        if (innerGrassBelow) pxRect(ctx, px, py + T, T, 7, 'rgba(15, 23, 42, 0.28)');
        if (innerGrassRight) pxRect(ctx, px + T, py + 3, 6, T - 2, 'rgba(15, 23, 42, 0.25)');
        pxRect(ctx, px, py - 2, T, T + 2, '#3b3228');
        pxRect(ctx, px, py - 1, T, T, '#ddd2be');
        pxRect(ctx, px, py - 1, T, 5, '#f4ecdc');
        pxRect(ctx, px, py + 4, T, 1, '#d49b27');
        pxRect(ctx, px, py + 8, T, 1, 'rgba(74, 63, 50, 0.42)');
        pxRect(ctx, px, py + 12, T, 2, '#b8ab96');
        // Gilded-tip merlons
        pxRect(ctx, px + 1, py - 5, 6, 5, '#3b3228');
        pxRect(ctx, px + 2, py - 4, 4, 4, '#f4ecdc');
        pxRect(ctx, px + 2, py - 5, 4, 1, '#f5c84c');
        pxRect(ctx, px + 9, py - 5, 6, 5, '#3b3228');
        pxRect(ctx, px + 10, py - 4, 4, 4, '#e3d8c4');
        pxRect(ctx, px + 10, py - 5, 4, 1, '#f5c84c');
      }
    }
  }

  // Citadel ornamental flanking trimmed emerald boxwood hedges with blossoms (left x=24, right x=55, y:9..17)
  for (const hx of [24 * T + 5, 55 * T + 5]) {
    const hy = 9 * T;
    const hh = 9 * T;
    pxRect(ctx, hx + 6, hy + 2, 2, hh, 'rgba(15, 23, 42, 0.22)');
    pxRect(ctx, hx, hy, 6, hh, '#133118');
    pxRect(ctx, hx + 1, hy + 1, 4, hh - 2, '#2e722e');
    pxRect(ctx, hx + 1, hy + 1, 2, hh - 2, '#50a13a');
    for (let by = hy + 6; by < hy + hh - 4; by += 12) {
      pxRect(ctx, hx + 2, by, 2, 2, '#fbcfe8');
      pxRect(ctx, hx + 3, by + 5, 2, 2, '#fef08a');
    }
  }

  // Citadel ornamental forecourt parterre labyrinth scrolls (clear of Valkyrimon at 31..32, 20..21)
  const drawParterreScroll = (x0: number, x1: number) => {
    const px = x0 * T;
    const py = 19 * T + 12;
    const pw = (x1 - x0 + 1) * T;
    const ph = 2 * T + 6;
    // Warm-ivory inlaid gravel parterre frame with gilded corner pips
    pxRect(ctx, px, py, pw, ph, '#e8dfd0');
    pxRect(ctx, px + 2, py + 2, pw - 4, ph - 4, '#5fa83e');
    pxRect(ctx, px, py, pw, 2, '#f4ecdc');
    pxRect(ctx, px, py + 2, pw, 1, '#d49b27');
    pxRect(ctx, px, py + ph - 2, pw, 2, '#ddd2be');
    // Symmetrical trimmed low boxwood scroll hedges & blossom corner beds
    pxRect(ctx, px + 6, py + 6, pw - 12, 4, '#234a1c');
    pxRect(ctx, px + 7, py + 6, pw - 14, 3, '#3c8532');
    pxRect(ctx, px + 6, py + ph - 10, pw - 12, 4, '#234a1c');
    pxRect(ctx, px + 7, py + ph - 10, pw - 14, 3, '#3c8532');
    pxRect(ctx, px + 6, py + 6, 4, ph - 12, '#3c8532');
    pxRect(ctx, px + pw - 10, py + 6, 4, ph - 12, '#3c8532');
    // Inner cross gravel walk & blossom jewels
    pxRect(ctx, px + Math.floor(pw / 2) - 4, py + 10, 8, ph - 20, '#f4ecdc');
    pxRect(ctx, px + 12, py + Math.floor(ph / 2) - 3, pw - 24, 6, '#f4ecdc');
    for (const [fx, fy] of [
      [px + 13, py + 12], [px + pw - 16, py + 12],
      [px + 13, py + ph - 15], [px + pw - 16, py + ph - 15],
    ] as const) {
      pxRect(ctx, fx, fy, 3, 3, '#f472b6');
      pxRect(ctx, fx + 1, fy + 1, 1, 1, '#fff1f2');
    }
  };
  drawParterreScroll(25, 30);
  drawParterreScroll(33, 37);
  drawParterreScroll(42, 46);
  drawParterreScroll(49, 54);
  drawMiniCitadelFountain(ctx, 27 * T + 8, 20 * T + 16);
  drawMiniCitadelFountain(ctx, 52 * T + 8, 20 * T + 16);
  drawGildedUrn(ctx, 37 * T + 8, 20 * T + 14);
  drawGildedUrn(ctx, 42 * T + 8, 20 * T + 14);

  // Citadel octagonal warm-ivory stone corner bastions & south entrance piers
  for (const [bx, by] of [
    [20, 7], [59, 7],
    [20, 19], [59, 19],
    [24, 23], [55, 23],
    [37, 23], [42, 23],
  ] as const) {
    drawRampartBastion(ctx, bx, by);
  }

  // Raised South Return Gate seamless royal marble viaduct apron extending cleanly below piers (y: 75..79)
  for (let y = 75; y <= 79; y++) {
    for (let x = 38; x <= 41; x++) {
      const px = x * T;
      const py = y * T;
      if (x === 39 || x === 40) {
        pxRect(ctx, px, py, T, T, '#7e1931');
        pxRect(ctx, px + 2, py + 2, T - 4, T - 4, '#9c213d');
        if (x === 39) pxRect(ctx, px, py, 2, T, '#f5c84c');
        if (x === 40) pxRect(ctx, px + T - 2, py, 2, T, '#f5c84c');
      } else {
        pxRect(ctx, px, py, T, T, '#f4ecdc');
        pxRect(ctx, px, py + 8, T, 1, '#c9bda6');
        if (x === 38) drawIvoryBalustradeEdge(px, py, 'L');
        if (x === 41) drawIvoryBalustradeEdge(px, py, 'R');
      }
    }
  }
  pxRect(ctx, 37 * T + 1, 75 * T, 14, 80, '#3b3228');
  pxRect(ctx, 37 * T + 2, 75 * T, 12, 80, '#ddd2be');
  pxRect(ctx, 37 * T + 2, 75 * T, 12, 2, '#f5c84c');
  pxRect(ctx, 42 * T + 1, 75 * T, 14, 80, '#3b3228');
  pxRect(ctx, 42 * T + 2, 75 * T, 12, 80, '#b8ab96');
  pxRect(ctx, 42 * T + 2, 75 * T, 12, 2, '#f5c84c');

  // ── 6. Grand Crystal Plaza Royal Mosaic (flat inlaid mosaic, symmetrical booths & unified diamond velvet runners) ──
  const pcx = 40 * T;
  const pcy = 40 * T;
  drawPixelEllipse(ctx, pcx, pcy, 114, 80, '#9a6510');
  drawPixelEllipse(ctx, pcx, pcy, 112, 78, '#f5c84c');
  drawPixelEllipse(ctx, pcx, pcy, 106, 74, '#1d387d');
  // 16 golden star pips around the deep sapphire royal ring
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const sx = Math.round(pcx + Math.cos(a) * 99);
    const sy = Math.round(pcy + Math.sin(a) * 69);
    pxRect(ctx, sx - 1, sy - 1, 3, 3, '#fff3b0');
  }
  drawPixelEllipse(ctx, pcx, pcy, 91, 63, '#b88218');
  drawPixelEllipse(ctx, pcx, pcy, 88, 61, '#f6efe1');
  drawPixelEllipse(ctx, pcx, pcy, 73, 50, '#d49b27');
  drawPixelEllipse(ctx, pcx, pcy, 70, 48, '#ede4d2');
  // 4 flat inlaid sapphire-and-gold diagonal compass rays strictly clipped inside inner sapphire ring
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
    const x0 = pcx + dx * 28;
    const y0 = pcy + dy * 20;
    const x1 = pcx + dx * 63;
    const y1 = pcy + dy * 44;
    drawPixelLine(ctx, x0, y0, x1, y1, '#d49b27', 5);
    drawPixelLine(ctx, x0, y0, x1, y1, '#264796', 3);
    drawPixelLine(ctx, x0 + dx * 2, y0 + dy * 2, x1 - dx * 2, y1 - dy * 2, '#e8c45a', 1);
  }
  // Re-lay crisp burgundy velvet cardinal runners matching Sky Citadel & Chapel diamond-flecked carpet standard
  const drawVelvetRunner = (rx: number, ry: number, rw: number, rh: number, vert: boolean) => {
    pxRect(ctx, rx, ry, rw, rh, '#5b1224');
    pxRect(ctx, rx + 2, ry + 2, rw - 4, rh - 4, '#7e1931');
    pxRect(ctx, rx + 4, ry + 4, rw - 8, rh - 8, '#9c213d');
    if (vert) {
      pxRect(ctx, rx, ry, 1, rh, '#b88218');
      pxRect(ctx, rx + 1, ry, 1, rh, '#f5c84c');
      pxRect(ctx, rx + rw - 1, ry, 1, rh, '#b88218');
      pxRect(ctx, rx + rw - 2, ry, 1, rh, '#f5c84c');
      const cxMid = rx + Math.floor(rw / 2);
      for (let py = ry + 6; py <= ry + rh - 10; py += 16) {
        pxRect(ctx, cxMid - 1, py, 2, 1, '#e5b94c');
        pxRect(ctx, cxMid - 2, py + 1, 4, 2, '#f5c84c');
        pxRect(ctx, cxMid - 1, py + 3, 2, 1, '#e5b94c');
      }
    } else {
      pxRect(ctx, rx, ry, rw, 1, '#b88218');
      pxRect(ctx, rx, ry + 1, rw, 1, '#f5c84c');
      pxRect(ctx, rx, ry + rh - 1, rw, 1, '#b88218');
      pxRect(ctx, rx, ry + rh - 2, rw, 1, '#f5c84c');
      const cyMid = ry + Math.floor(rh / 2);
      for (let px = rx + 6; px <= rx + rw - 10; px += 16) {
        pxRect(ctx, px, cyMid - 1, 1, 2, '#e5b94c');
        pxRect(ctx, px + 1, cyMid - 2, 2, 4, '#f5c84c');
        pxRect(ctx, px + 3, cyMid - 1, 1, 2, '#e5b94c');
      }
    }
  };
  drawVelvetRunner(39 * T, 24 * T, 2 * T, 14 * T, true);
  drawVelvetRunner(39 * T, 42 * T, 2 * T, 38 * T, true);
  drawVelvetRunner(22 * T, 39 * T, 16 * T, 2 * T, false);
  drawVelvetRunner(42 * T, 39 * T, 16 * T, 2 * T, false);

  // Flush gilded marble threshold joints on viaduct flanks (no bar cutting across red runner)
  for (const tyPx of [31 * T - 1, 49 * T - 1]) {
    pxRect(ctx, 38 * T + 5, tyPx, T - 5, 2, '#9a6510');
    pxRect(ctx, 38 * T + 6, tyPx, T - 6, 1, '#f5c84c');
    pxRect(ctx, 41 * T, tyPx, T - 5, 2, '#9a6510');
    pxRect(ctx, 41 * T, tyPx, T - 6, 1, '#f5c84c');
    pxRect(ctx, 39 * T + 2, tyPx, 2 * T - 4, 1, '#b88218');
  }
  for (const txPx of [27 * T - 1, 53 * T - 1]) {
    pxRect(ctx, txPx, 38 * T + 5, 2, T - 5, '#9a6510');
    pxRect(ctx, txPx, 38 * T + 6, 1, T - 6, '#f5c84c');
    pxRect(ctx, txPx, 41 * T, 2, T - 5, '#9a6510');
    pxRect(ctx, txPx, 41 * T, 1, T - 6, '#f5c84c');
    pxRect(ctx, txPx, 39 * T + 2, 1, 2 * T - 4, '#b88218');
  }

  // Sculpted low marble-and-gold balustrades crowning all non-bridge perimeter rims of Crystal Plaza
  const drawNewelPost = (cx: number, by: number) => {
    pxRect(ctx, cx - 3, by - 9, 6, 10, '#3b3228');
    pxRect(ctx, cx - 2, by - 8, 4, 8, '#f4ecdc');
    pxRect(ctx, cx, by - 8, 2, 8, '#ddd2be');
    pxRect(ctx, cx - 3, by - 10, 6, 2, '#9a6510');
    pxRect(ctx, cx - 2, by - 10, 4, 1, '#f5c84c');
  };
  const drawBalustradeSpanH = (x0: number, x1: number, tileY: number, isSouthRim: boolean) => {
    const px = x0 * T;
    const pw = (x1 - x0 + 1) * T;
    const topY = isSouthRim ? tileY * T + T - 6 : tileY * T;
    pxRect(ctx, px, topY + (isSouthRim ? 6 : 6), pw, 2, 'rgba(15, 23, 42, 0.22)');
    pxRect(ctx, px, topY, pw, 6, '#3b3228');
    pxRect(ctx, px, topY + 1, pw, 4, '#ddd2be');
    pxRect(ctx, px, topY + 1, pw, 2, '#f4ecdc');
    pxRect(ctx, px, topY, pw, 1, '#f5c84c');
    for (let bx = px + 3; bx < px + pw - 2; bx += 4) {
      pxRect(ctx, bx, topY + 2, 2, 3, '#8a7c68');
    }
    for (let tx = x0; tx <= x1; tx += 3) {
      drawNewelPost(tx * T + 8, topY + 5);
    }
    drawNewelPost(x1 * T + 13, topY + 5);
  };
  const drawBalustradeSpanV = (y0: number, y1: number, tileX: number, isEastRim: boolean) => {
    const py = y0 * T;
    const ph = (y1 - y0 + 1) * T;
    const leftX = isEastRim ? tileX * T + T - 5 : tileX * T;
    pxRect(ctx, leftX + (isEastRim ? -2 : 5), py, 2, ph, 'rgba(15, 23, 42, 0.20)');
    pxRect(ctx, leftX, py, 5, ph, '#3b3228');
    pxRect(ctx, leftX + 1, py, 3, ph, '#f4ecdc');
    pxRect(ctx, leftX + (isEastRim ? 4 : 0), py, 1, ph, '#f5c84c');
    for (let by = py + 3; by < py + ph - 2; by += 4) {
      pxRect(ctx, leftX + 1, by, 3, 2, '#9a8c76');
    }
    for (let ty = y0; ty <= y1; ty += 2) {
      drawNewelPost(leftX + 2, ty * T + 8);
    }
    drawNewelPost(leftX + 2, y1 * T + 14);
  };
  // North & South balustrade spans clear of north/south viaduct openings (38..41)
  drawBalustradeSpanH(29, 37, 31, false);
  drawBalustradeSpanH(42, 50, 31, false);
  drawBalustradeSpanH(29, 37, 48, true);
  drawBalustradeSpanH(42, 50, 48, true);
  // West & East balustrade spans clear of west/east viaduct openings (38..41)
  drawBalustradeSpanV(33, 37, 27, false);
  drawBalustradeSpanV(42, 46, 27, false);
  drawBalustradeSpanV(33, 37, 52, true);
  drawBalustradeSpanV(42, 46, 52, true);
  // Corner chamfer newel posts framing NW/NE/SW/SE urn terraces
  drawNewelPost(28 * T + 3, 32 * T + 12);
  drawNewelPost(51 * T + 13, 32 * T + 12);
  drawNewelPost(28 * T + 3, 47 * T + 14);
  drawNewelPost(51 * T + 13, 47 * T + 14);

  // 4 Miniature Marble-and-Gold Gate Pylons framing Plaza Bridge Entrances (non-blocking rims)
  const drawMiniGatePylon = (cx: number, by: number) => {
    drawGroundShadow(ctx, cx + 3, by + 2, 5, 2, 0.28);
    pxRect(ctx, cx - 4, by - 19, 8, 20, '#3b3228');
    pxRect(ctx, cx - 3, by - 18, 6, 18, '#f4ecdc');
    pxRect(ctx, cx, by - 18, 3, 18, '#ddd2be');
    pxRect(ctx, cx - 5, by - 21, 10, 3, '#9a6510');
    pxRect(ctx, cx - 4, by - 20, 8, 1, '#f5c84c');
    drawPixelEllipse(ctx, cx, by - 23, 3, 3, '#f5c84c');
    pxRect(ctx, cx - 1, by - 24, 1, 1, '#fff3b0');
  };
  drawMiniGatePylon(38 * T + 8, 31 * T + 10);
  drawMiniGatePylon(41 * T + 8, 31 * T + 10);
  drawMiniGatePylon(38 * T + 8, 48 * T + 12);
  drawMiniGatePylon(41 * T + 8, 48 * T + 12);
  drawMiniGatePylon(27 * T + 8, 38 * T + 10);
  drawMiniGatePylon(27 * T + 8, 41 * T + 12);
  drawMiniGatePylon(52 * T + 8, 38 * T + 10);
  drawMiniGatePylon(52 * T + 8, 41 * T + 12);

  // 4 Corner Gilded Ornamental Urns fully unobstructed in all 4 Crystal Plaza corners
  drawGildedUrn(ctx, 28 * T + 11, 32 * T + 14);
  drawGildedUrn(ctx, 51 * T + 5, 32 * T + 14);
  drawGildedUrn(ctx, 28 * T + 11, 47 * T + 13);
  drawGildedUrn(ctx, 51 * T + 5, 47 * T + 13);

  // Gilded Bridgehead Lanterns marking every Royal Viaduct entry (non-blocking rim corners)
  for (const [lx, ly] of [
    [38, 24], [41, 24], [38, 30], [41, 30],
    [22, 38], [22, 41], [57, 38], [57, 41],
    [37, 59], [42, 59], [37, 63], [42, 63],
    [55, 60], [55, 62], [38, 68], [41, 68],
  ] as const) {
    drawGoldBridgeLantern(ctx, lx * T + (lx % 2 === 0 ? 4 : 12), ly * T + 12);
  }

  // Flush South Crossroad Royal Compass Medallion uniting the 4-way marble viaduct terrace (x:40, y:61)
  {
    const mcx = 40 * T;
    const mcy = 61 * T + 8;
    drawPixelEllipse(ctx, mcx, mcy, 26, 18, '#9a6510');
    drawPixelEllipse(ctx, mcx, mcy, 24, 16, '#f5c84c');
    drawPixelEllipse(ctx, mcx, mcy, 20, 13, '#1d387d');
    drawPixelEllipse(ctx, mcx, mcy, 15, 10, '#f6efe1');
    // 4-point royal gold & sapphire compass star inlaid flush on ivory centerpiece
    pxRect(ctx, mcx - 10, mcy - 1, 20, 2, '#d49b27');
    pxRect(ctx, mcx - 1, mcy - 7, 2, 14, '#d49b27');
    pxRect(ctx, mcx - 5, mcy - 2, 10, 4, '#22408f');
    pxRect(ctx, mcx - 2, mcy - 4, 4, 8, '#22408f');
    pxRect(ctx, mcx - 2, mcy - 1, 4, 2, '#f5c84c');
    for (const [dx, dy] of [[-13, -7], [13, -7], [-13, 7], [13, 7]] as const) {
      pxRect(ctx, mcx + dx - 1, mcy + dy - 1, 2, 2, '#fff3b0');
    }
  }

  // ── 6B. Hilltop Elevation Embankments, Bridgehead Piers, & Natural Crystal Irrigation Brook ──
  // Sunlit 1-tier terraced grassy hill ridge behind Upper Windmill meadow (x:14..20, y:24..26)
  {
    const hillY = 26 * T + 2;
    for (let hx = 14 * T; hx < 20 * T + 8; hx += 6) {
      const wave = Math.round(Math.sin(hx * 0.08) * 2);
      pxRect(ctx, hx, hillY + wave - 5, 6, 5, '#78c94f');
      pxRect(ctx, hx, hillY + wave, 6, 3, '#3e7d2e');
      pxRect(ctx, hx, hillY + wave + 3, 6, 2, 'rgba(15, 23, 42, 0.16)');
    }
    // Two warm hillside rock outcrops anchoring east slope
    for (const [rx, ry] of [[19 * T + 4, 26 * T + 2], [20 * T + 6, 27 * T + 4]] as const) {
      drawPixelEllipse(ctx, rx, ry, 6, 4, PAL_LIT.outline);
      drawPixelEllipse(ctx, rx, ry, 5, 3, PAL_LIT.mid);
      pxRect(ctx, rx - 3, ry - 2, 4, 1, PAL_LIT.hl);
    }
  }
  // 2-tier terraced starlight hilltop rise framing NE Observatory plateau (strictly inside island land)
  {
    for (let hx = 61 * T; hx < 72 * T; hx += 6) {
      if (at(Math.floor(hx / T), 25) === SkyZone.SKY) continue;
      const wave = Math.round(Math.sin(hx * 0.06) * 2);
      pxRect(ctx, hx, 25 * T + wave, 6, 3, '#78c94f');
      pxRect(ctx, hx, 25 * T + wave + 3, 6, 2, '#3e7d2e');
    }
    for (let hy = 27 * T; hy < 35 * T; hy += 6) {
      const xRidge = 72 * T + Math.round(Math.sin(hy * 0.07) * 3);
      pxRect(ctx, xRidge, hy, 4, 6, '#549c36');
      pxRect(ctx, xRidge + 4, hy, 3, 6, '#3e7d2e');
      pxRect(ctx, xRidge + 7, hy, 2, 6, 'rgba(15, 23, 42, 0.14)');
    }
  }

  // Carved Bridgehead Gate Piers & Smooth Threshold Aprons
  const drawBridgeheadPier = (cx: number, by: number, isTimber: boolean) => {
    drawGroundShadow(ctx, cx + 2, by + 2, 5, 2, 0.28);
    if (isTimber) {
      pxRect(ctx, cx - 4, by - 14, 8, 15, '#29150b');
      pxRect(ctx, cx - 3, by - 13, 6, 13, '#854b23');
      pxRect(ctx, cx - 2, by - 13, 2, 13, '#b06d38');
      pxRect(ctx, cx - 5, by - 16, 10, 3, '#3b3228');
      pxRect(ctx, cx - 4, by - 15, 8, 2, '#e2d5be');
      pxRect(ctx, cx - 2, by - 18, 4, 2, '#f5c84c');
    } else {
      pxRect(ctx, cx - 4, by - 16, 8, 17, '#3b3228');
      pxRect(ctx, cx - 3, by - 15, 6, 15, '#f4ecdc');
      pxRect(ctx, cx, by - 15, 3, 15, '#ddd2be');
      pxRect(ctx, cx - 5, by - 18, 10, 3, '#9a6510');
      pxRect(ctx, cx - 4, by - 17, 8, 1, '#f5c84c');
      pxRect(ctx, cx - 2, by - 20, 4, 2, '#fef08a');
    }
  };
  // 1) West Bridgehead (Dirt Lane <-> West Royal Marble Viaduct, x=21..22, y=38..41)
  for (let pyOff = 0; pyOff < 4 * T; pyOff += 6) {
    pxRect(ctx, 21 * T + 11, 38 * T + pyOff + 1, 5, 4, '#6b533b');
    pxRect(ctx, 21 * T + 12, 38 * T + pyOff + 2, 3, 2, '#e2d5be');
  }
  pxRect(ctx, 22 * T, 38 * T + 1, 2, 4 * T - 2, '#d49b27');
  drawBridgeheadPier(22 * T + 3, 38 * T + 9, false);
  drawBridgeheadPier(22 * T + 3, 41 * T + 13, false);

  // 2) SW Rustic Cedar Timber Trestle Bridgeheads (BOTH ends: West x=22 & East x=37, y=60..62)
  for (const [bx, isEastEnd] of [[22 * T + 2, false], [37 * T + 13, true]] as const) {
    const sillX = isEastEnd ? 37 * T + 14 : 22 * T - 2;
    pxRect(ctx, sillX, 60 * T + 2, 3, 3 * T - 4, '#3b3228');
    pxRect(ctx, sillX + 1, 60 * T + 3, 1, 3 * T - 6, '#e2d5be');
    drawBridgeheadPier(bx, 60 * T + 7, true);
    drawBridgeheadPier(bx, 62 * T + 14, true);
  }

  // 3) East Royal Marble Stair Bridgehead Piers (North x=64/67,y=45 & South x=64/67,y=49)
  drawBridgeheadPier(64 * T + 3, 45 * T + 7, false);
  drawBridgeheadPier(67 * T + 13, 45 * T + 7, false);
  drawBridgeheadPier(64 * T + 3, 49 * T + 13, false);
  drawBridgeheadPier(67 * T + 13, 49 * T + 13, false);

  // 4) South Viaduct Symmetrical Architectural Bays (Mini Overlook Balconies, Tall Lantern Towers & Banners)
  const drawViaductLanternTower = (cx: number, by: number) => {
    drawGroundShadow(ctx, cx + 2, by + 2, 5, 2, 0.28);
    pxRect(ctx, cx - 4, by - 4, 8, 5, '#3b3228');
    pxRect(ctx, cx - 3, by - 3, 6, 3, '#ddd2be');
    pxRect(ctx, cx - 2, by - 17, 4, 14, '#f4ecdc');
    pxRect(ctx, cx, by - 17, 2, 14, '#cbbda6');
    pxRect(ctx, cx - 3, by - 17, 6, 2, '#d49b27');
    drawPixelRadialGlow(ctx, cx, by - 21, 14, 10, 250, 204, 21, 0.18, 3);
    pxRect(ctx, cx - 4, by - 24, 8, 7, '#4a2b06');
    pxRect(ctx, cx - 3, by - 23, 6, 5, '#f5c84c');
    pxRect(ctx, cx - 2, by - 22, 4, 3, '#fff9c4');
    pxRect(ctx, cx - 5, by - 26, 10, 2, '#172b69');
    pxRect(ctx, cx - 2, by - 28, 4, 2, '#f5c84c');
  };
  const drawViaductBannerPost = (cx: number, by: number, isCrimson: boolean) => {
    pxRect(ctx, cx - 1, by - 20, 2, 20, '#3b3228');
    pxRect(ctx, cx, by - 20, 1, 20, '#f4ecdc');
    pxRect(ctx, cx - 2, by - 22, 4, 2, '#f5c84c');
    const colMain = isCrimson ? '#9c213d' : '#1d387d';
    const colHi = isCrimson ? '#be123c' : '#3b67ba';
    pxRect(ctx, cx - 4, by - 18, 8, 12, '#0f1738');
    pxRect(ctx, cx - 3, by - 17, 6, 10, colMain);
    pxRect(ctx, cx - 3, by - 17, 3, 9, colHi);
    pxRect(ctx, cx - 2, by - 14, 4, 2, '#f5c84c');
    pxRect(ctx, cx - 1, by - 15, 2, 4, '#fff3b0');
  };
  // Mid-upper overlook balconies framing y = 53..56
  for (const [bx, isEast] of [[37 * T - 2, false], [42 * T + 2, true]] as const) {
    const by = 52 * T + 6;
    const bw = 16;
    const bh = 46;
    pxRect(ctx, bx + 2, by + bh, bw - 4, 6, '#3b3228');
    pxRect(ctx, bx + 3, by + bh, bw - 6, 4, '#b8ab96');
    pxRect(ctx, bx, by, bw, bh, '#3b3228');
    pxRect(ctx, bx + 1, by + 1, bw - 2, bh - 2, '#f4ecdc');
    pxRect(ctx, bx + 2, by + 2, bw - 4, bh - 4, '#ede4d2');
    pxRect(ctx, bx + 1, by + 1, bw - 2, 2, '#d49b27');
    pxRect(ctx, bx + 1, by + bh - 3, bw - 2, 2, '#d49b27');
    pxRect(ctx, isEast ? bx + bw - 4 : bx + 1, by + 1, 3, bh - 2, '#ddd2be');
  }
  drawViaductLanternTower(37 * T + 5, 53 * T + 12);
  drawViaductLanternTower(42 * T + 11, 53 * T + 12);
  drawViaductBannerPost(37 * T + 5, 55 * T + 10, false);
  drawViaductBannerPost(42 * T + 11, 55 * T + 10, false);

  // Mid-lower royal corbel bay compactly framing y = 64..66 (clear between Crossroad & raised gate capsule)
  for (const [bx, isEast] of [[37 * T - 1, false], [42 * T + 3, true]] as const) {
    const by = 64 * T + 6;
    const bw = 14;
    const bh = 34;
    pxRect(ctx, bx + 2, by + bh, bw - 4, 5, '#3b3228');
    pxRect(ctx, bx + 3, by + bh, bw - 6, 3, '#b8ab96');
    pxRect(ctx, bx, by, bw, bh, '#3b3228');
    pxRect(ctx, bx + 1, by + 1, bw - 2, bh - 2, '#f4ecdc');
    pxRect(ctx, bx + 2, by + 2, bw - 4, bh - 4, '#ede4d2');
    pxRect(ctx, bx + 1, by + 1, bw - 2, 2, '#d49b27');
    pxRect(ctx, bx + 1, by + bh - 3, bw - 2, 2, '#d49b27');
    pxRect(ctx, isEast ? bx + bw - 4 : bx + 1, by + 1, 3, bh - 2, '#ddd2be');
  }
  drawViaductLanternTower(37 * T + 8, 65 * T + 14);
  drawViaductLanternTower(42 * T + 8, 65 * T + 14);
  drawViaductBannerPost(37 * T + 2, 66 * T + 4, true);
  drawViaductBannerPost(42 * T + 14, 66 * T + 4, true);

  // 5) SW Meadow Stone Stepping Footpath & Sky-Dock Pier Details (Upper Pier cargo + Lower Scenic Overlook Deck)
  for (const [sx, sy] of [
    [8 * T + 4, 59 * T + 6],
    [8 * T + 2, 60 * T + 7],
    [8 * T + 4, 61 * T + 8],
    [8 * T + 3, 62 * T + 10],
    [8 * T + 7, 63 * T + 8],
  ] as const) {
    pxRect(ctx, sx, sy, 6, 4, '#6b533b');
    pxRect(ctx, sx + 1, sy + 1, 4, 2, '#e2d5be');
  }
  // Upper Sky-Dock cargo crates & rope coil on non-blocking north rim (x=3..4, y=35)
  pxRect(ctx, 3 * T + 2, 35 * T + 2, 10, 7, '#29150b');
  pxRect(ctx, 3 * T + 3, 35 * T + 3, 8, 5, '#b06d38');
  pxRect(ctx, 3 * T + 2, 35 * T + 5, 10, 1, '#f5c84c');
  pxRect(ctx, 4 * T + 4, 35 * T + 3, 5, 5, '#92400e');
  pxRect(ctx, 4 * T + 5, 35 * T + 4, 3, 3, '#fde68a');

  // Lower Wooden Scenic Overlook Deck: carved velvet-cushioned oak bench, flower planter & 2 standing glow lanterns
  {
    const bx = 3 * T + 1;
    const by = 56 * T + 5;
    pxRect(ctx, bx, by + 8, 22, 3, 'rgba(15, 23, 42, 0.25)');
    pxRect(ctx, bx, by, 22, 9, '#29150b');
    pxRect(ctx, bx + 1, by + 1, 20, 3, '#b06d38');
    pxRect(ctx, bx + 1, by + 1, 20, 1, '#f5d08a');
    pxRect(ctx, bx + 1, by + 4, 20, 3, '#9c213d');
    pxRect(ctx, bx + 2, by + 4, 2, 2, '#f5c84c');
    pxRect(ctx, bx + 18, by + 4, 2, 2, '#f5c84c');
    pxRect(ctx, bx + 2, by + 7, 3, 2, '#784421');
    pxRect(ctx, bx + 17, by + 7, 3, 2, '#784421');
  }
  // Overlook South Rail Flower Planter Box (x=2, y=58)
  {
    const fx = 2 * T + 6;
    const fy = 58 * T + 3;
    pxRect(ctx, fx, fy + 1, 16, 6, '#29150b');
    pxRect(ctx, fx + 1, fy + 2, 14, 4, '#a1622e');
    pxRect(ctx, fx + 1, fy + 2, 14, 1, '#d99b66');
    pxRect(ctx, fx + 1, fy - 1, 14, 4, '#193c1e');
    pxRect(ctx, fx + 2, fy, 12, 3, '#468f36');
    pxRect(ctx, fx + 3, fy, 2, 2, '#f472b6');
    pxRect(ctx, fx + 8, fy + 1, 2, 1, '#fef08a');
    pxRect(ctx, fx + 11, fy, 2, 2, '#f43f5e');
  }
  // Twin Standing Wrought-Iron & Gold Overlook Lantern Posts framing NW & SW corners (leaving y=57 center lane open)
  for (const [lx, ly] of [
    [1 * T + 4, 56 * T + 2],
    [1 * T + 4, 58 * T + 10],
  ] as const) {
    drawPixelRadialGlow(ctx, lx, ly - 6, 15, 11, 250, 204, 21, 0.22, 3);
    pxRect(ctx, lx - 2, ly + 1, 5, 2, 'rgba(15, 23, 42, 0.28)');
    pxRect(ctx, lx - 1, ly - 8, 3, 10, '#1e293b');
    pxRect(ctx, lx - 3, ly - 13, 7, 6, '#0f172a');
    pxRect(ctx, lx - 2, ly - 12, 5, 4, '#f5c84c');
    pxRect(ctx, lx - 1, ly - 11, 3, 2, '#fff9c4');
    pxRect(ctx, lx - 4, ly - 14, 9, 2, '#172b69');
    pxRect(ctx, lx - 1, ly - 16, 3, 2, '#f5c84c');
  }

  // Natural Stone-Rimmed Headwater Spring Pool + Organic 1-Tile Meandering Brook (y=59..64)
  {
    const sx = 10 * T + 6;
    const sy = 59 * T + 8;
    // Soft mossy shore halo & rugged limestone rim stones
    drawPixelEllipse(ctx, sx, sy, 14, 10, '#3e7d2e');
    drawPixelEllipse(ctx, sx, sy, 12, 8, PAL_LIT.outline);
    drawPixelEllipse(ctx, sx, sy, 11, 7, PAL_LIT.mid);
    drawPixelEllipse(ctx, sx, sy, 9, 5, '#0284c7');
    drawPixelEllipse(ctx, sx, sy + 1, 8, 4, '#0ea5e9');
    drawPixelEllipse(ctx, sx - 1, sy, 5, 2, '#38bdf8');
    pxRect(ctx, sx - 3, sy - 1, 3, 2, '#e0f2fe');
    // Rim boulders + tiny lily pad on east spring bank
    for (const [rx, ry, rw, rh, col] of [
      [sx - 12, sy - 6, 5, 4, PAL_LIT.light],
      [sx + 6, sy - 7, 6, 4, PAL_LIT.light],
      [sx + 9, sy - 1, 4, 4, PAL_LIT.mid],
      [sx - 11, sy + 3, 4, 3, PAL_LIT.mid],
    ] as const) {
      pxRect(ctx, rx - 1, ry - 1, rw + 2, rh + 2, PAL_LIT.outline);
      pxRect(ctx, rx, ry, rw, rh, col);
      pxRect(ctx, rx + 1, ry, rw - 2, 1, '#3e7d2e');
    }
    pxRect(ctx, sx + 4, sy + 1, 3, 2, '#468f36');
    pxRect(ctx, sx + 5, sy, 1, 1, '#fbcfe8');
  }
  // Smooth 1-tile S-curve meandering brook flowing south into SW waterfall pond (x=10, y=64)
  for (let i = 0; i <= 28; i++) {
    const u = i / 28;
    const bx = Math.round(162 - Math.sin(u * Math.PI * 1.15) * 14 + Math.sin(u * Math.PI * 2.0) * 3);
    const by = Math.round(59 * T + 14 + u * (64 * T - (59 * T + 14)));
    pxRect(ctx, bx - 4, by - 1, 9, 4, '#3e7d2e');
    pxRect(ctx, bx - 3, by, 7, 3, '#0284c7');
    pxRect(ctx, bx - 2, by, 5, 2, '#0ea5e9');
    pxRect(ctx, bx - 1, by, 3, 2, '#38bdf8');
    if (i % 5 === 2) pxRect(ctx, bx, by, 1, 2, '#e0f2fe');
  }
  for (const [pxStone, pyStone] of [
    [143, 61 * T + 4],
    [154, 63 * T + 2],
  ] as const) {
    pxRect(ctx, pxStone, pyStone, 5, 4, PAL_LIT.outline);
    pxRect(ctx, pxStone + 1, pyStone + 1, 3, 2, PAL_LIT.mid);
  }

  // Ceremonial Starlight Spring Ring & Carved Spillway for Widened Observatory & Chapel Waterfall Basins
  {
    const ox = 74 * T + 8;
    const oy = 36 * T + 8;
    drawPixelEllipse(ctx, ox, oy, 11, 8, '#3b3228');
    drawPixelEllipse(ctx, ox, oy, 10, 7, '#f5c84c');
    drawPixelEllipse(ctx, ox, oy, 8, 5, '#0284c7');
    drawPixelEllipse(ctx, ox, oy, 5, 3, '#38bdf8');
    pxRect(ctx, ox - 2, oy - 1, 4, 2, '#e0f2fe');
    // Carved ivory-gold spillway cheek stones where 72,38..39 feeds East Fall
    pxRect(ctx, 72 * T + 12, 38 * T - 2, 4, 5, '#f4ecdc');
    pxRect(ctx, 72 * T + 12, 40 * T - 3, 4, 5, '#d49b27');
  }
  {
    const cxSpout = 74 * T + 2;
    const cySpout = 68 * T + 7;
    drawPixelEllipse(ctx, cxSpout, cySpout, 7, 5, '#3b3228');
    drawPixelEllipse(ctx, cxSpout, cySpout, 6, 4, '#f5c84c');
    drawPixelEllipse(ctx, cxSpout, cySpout, 4, 3, '#38bdf8');
    pxRect(ctx, cxSpout - 1, cySpout - 1, 3, 2, '#ffffff');
  }

  // ── 7. Four Enriched Sky-Waterfalls Fed Directly by Spring Ponds, Canals & Mist ──
  const waterfalls: ReadonlyArray<{ x0: number; x1: number; y0: number; y1: number }> = [
    { x0: 9, x1: 11, y0: 67, y1: 75 },
    { x0: 73, x1: 75, y0: 38, y1: 49 },
    { x0: 61, x1: 63, y0: 71, y1: 77 },
    { x0: 69, x1: 70, y0: 71, y1: 77 },
  ];
  for (const wf of waterfalls) {
    const wx = wf.x0 * T;
    const wy = wf.y0 * T;
    const ww = (wf.x1 - wf.x0 + 1) * T;
    const wh = (wf.y1 - wf.y0 + 1) * T;

    // Fed by real pools: natural mossy limestone banks for SW fall, carved ivory-gold piers for East Royal falls!
    if (wf.x0 < 25) {
      pxRect(ctx, wx - 3, wy, 4, 6, PAL_LIT.outline);
      pxRect(ctx, wx - 2, wy, 3, 5, PAL_LIT.mid);
      pxRect(ctx, wx - 2, wy, 3, 2, '#4f9a34');
      pxRect(ctx, wx + ww - 1, wy, 4, 6, PAL_LIT.outline);
      pxRect(ctx, wx + ww - 1, wy, 3, 5, PAL_LIT.dark);
      pxRect(ctx, wx + ww - 1, wy, 3, 2, '#3e7d2e');
    } else {
      pxRect(ctx, wx - 2, wy, 3, 6, '#3b3228');
      pxRect(ctx, wx - 1, wy, 2, 5, '#f4ecdc');
      pxRect(ctx, wx + ww - 1, wy, 3, 6, '#3b3228');
      pxRect(ctx, wx + ww - 1, wy, 2, 5, '#d49b27');
    }
    pxRect(ctx, wx + 2, wy + 2, ww - 4, 3, '#e0f2fe');
    pxRect(ctx, wx + 4, wy + 1, ww - 8, 2, '#ffffff');

    pxRect(ctx, wx - 1, wy + 4, ww + 2, wh - 4, '#0c4a6e');
    pxRect(ctx, wx, wy + 4, ww, wh - 4, '#0284c7');
    pxRect(ctx, wx + 2, wy + 4, ww - 4, wh - 4, '#38bdf8');
    for (let sx = 3; sx < ww - 3; sx += 6) {
      const len = Math.floor(wh * (0.48 + ((sx * 7) % 30) / 100));
      pxRect(ctx, wx + sx, wy + 5, 3, wh - 11, '#bae6fd');
      pxRect(ctx, wx + sx + 1, wy + 7 + (sx % 6), 2, len, '#ffffff');
    }
    drawCumulusBank(ctx, wx + ww / 2, wy + wh + 6, ww * 2.5, 36, wf.x0 * 11 + wf.y0);
    drawPixelEllipse(ctx, wx + ww / 2, wy + wh - 4, ww * 0.72, 9, '#e0f2fe');
    drawPixelEllipse(ctx, wx + ww / 2 - 4, wy + wh - 7, ww * 0.48, 6, '#ffffff');
  }

  // ── 8. Decorative Wildflowers & Rustic Timber Fences ──
  const flowerSpots: ReadonlyArray<[number, number]> = [
    [25, 19], [28, 21], [51, 20], [54, 19],
    [15, 26], [18, 28], [15, 36], [5, 32],
    [13, 43], [18, 44], [6, 61], [18, 65], [22, 51], [22, 54],
    [59, 36], [68, 37], [60, 43], [70, 36],
    [57, 53], [69, 55], [56, 63], [75, 70],
    [24, 11], [55, 11], [14, 32], [69, 43],
  ];
  flowerSpots.forEach(([fx, fy], idx) => {
    drawFlowerPatch(ctx, fx * T + 3, fy * T + 4, idx * 3 + 1);
  });

  const drawTimberFenceH = (tx0: number, tx1: number, ty: number) => {
    const px = tx0 * T;
    const py = ty * T + 8;
    const pw = (tx1 - tx0 + 1) * T;
    drawCastShadowRect(ctx, px, py + 2, pw, 4, 3, 3, 0.25);
    pxRect(ctx, px, py, pw, 2, '#5c3317');
    pxRect(ctx, px, py + 3, pw, 2, '#784421');
    for (let sx = px; sx <= px + pw - 3; sx += 8) {
      pxRect(ctx, sx, py - 2, 3, 7, '#3b2016');
      pxRect(ctx, sx + 1, py - 1, 1, 5, '#b4713c');
    }
  };
  drawTimberFenceH(7, 10, 53);
  drawTimberFenceH(14, 19, 26);
  drawTimberFenceH(59, 62, 43);

  // ── 9. Fase C & D Immediate Themed Yard Inlays (Non-Blocking!) ──
  // Warm beveled sandstone-flagstone entrance terrace beneath Upper Windmill (9..10, 30) + stepping stones into dirt lane
  {
    const px = 9 * T - 2;
    const py = 30 * T;
    const aw = 2 * T + 4;
    pxRect(ctx, px, py + T + 1, aw, 2, 'rgba(30, 20, 12, 0.22)');
    pxRect(ctx, px, py, aw, T + 1, '#5c4936');
    pxRect(ctx, px + 1, py + 1, aw - 2, T - 2, '#e2d5be');
    pxRect(ctx, px + 2, py + 1, aw - 4, 2, '#faf3e6');
    pxRect(ctx, px + 2, py + T - 3, aw - 4, 2, '#b6a183');
    // Staggered flagstone paver joints
    pxRect(ctx, px + 1, py + 8, aw - 2, 1, '#b6a183');
    for (const gx of [8, 18, 28]) {
      pxRect(ctx, px + gx, py + 2, 1, 6, '#b6a183');
    }
    for (const gx of [12, 23]) {
      pxRect(ctx, px + gx, py + 9, 1, T - 12, '#9a8466');
    }
    // 3 warm sandstone stepping stones leading organically south into the dirt trail
    for (const [sx, sy, sw, sh] of [
      [152, 496, 8, 4],
      [162, 498, 7, 4],
      [156, 502, 8, 3],
    ] as const) {
      pxRect(ctx, sx, sy + sh, sw, 1, 'rgba(30, 20, 12, 0.18)');
      pxRect(ctx, sx, sy, sw, sh, '#6b533b');
      pxRect(ctx, sx + 1, sy + 1, sw - 2, sh - 2, '#e5d9c3');
      pxRect(ctx, sx + 1, sy + 1, sw - 3, 1, '#faf3e6');
    }
  }

  // Sky Workshop Stone-Steel Hangar Forecourt, Flush Launch Ramp, NW Pier Spur & Yard Gear (clear of doors/path)
  {
    // NW staggered stone-steel stepping pavers leading cleanly toward Upper Sky-Pier base (clear above crane boom y=667)
    for (const [px, py] of [[56, 613], [54, 626], [56, 639]] as const) {
      pxRect(ctx, px, py + 2, 8, 9, 'rgba(15, 23, 42, 0.14)');
      pxRect(ctx, px, py, 8, 9, '#1e293b');
      pxRect(ctx, px + 1, py + 1, 6, 7, '#cbd5e1');
      pxRect(ctx, px + 1, py + 1, 6, 2, '#e2e8f0');
      pxRect(ctx, px + 2, py + 6, 1, 1, '#475569');
      pxRect(ctx, px + 5, py + 2, 1, 1, '#475569');
    }

    // Main stone-steel hangar apron wrapping Workshop base (x: 58..180, y: 733..758)
    const ax = 58;
    const ay = 733;
    const aw = 122;
    const ah = 25;
    pxRect(ctx, ax, ay + ah, aw, 2, 'rgba(15, 23, 42, 0.22)');
    pxRect(ctx, ax, ay, aw, ah, '#1e293b');
    for (let sy = ay + 1; sy < ay + ah - 1; sy += 8) {
      const rowH = Math.min(7, ay + ah - 1 - sy);
      for (let sx = ax + 1; sx < ax + aw - 1; sx += 12) {
        const colW = Math.min(11, ax + aw - 1 - sx);
        const shade = ((sx + sy) / 4) % 2 === 0 ? '#cbd5e1' : '#b6c2cf';
        pxRect(ctx, sx, sy, colW, rowH, shade);
        pxRect(ctx, sx, sy, colW, 1, '#e2e8f0');
        pxRect(ctx, sx + colW - 1, sy, 1, rowH, '#94a3b8');
        pxRect(ctx, sx + 1, sy + 1, 1, 1, '#64748b');
      }
    }
    // Staggered stepping stones bridging east yard edge smoothly onto dirt lane (x: 179..189)
    for (const [spX, spY] of [[180, 738], [181, 748]] as const) {
      pxRect(ctx, spX, spY, 8, 7, '#1e293b');
      pxRect(ctx, spX + 1, spY + 1, 6, 5, '#cbd5e1');
      pxRect(ctx, spX + 1, spY + 1, 6, 1, '#e2e8f0');
    }

    // Centered Flush Steel Launch Ramp extending forward from hangar door (x: 102..138, y: 735..754)
    const rx = 102;
    const ry = 735;
    const rw = 36;
    const rh = 19;
    pxRect(ctx, rx, ry, rw, rh, '#1e293b');
    pxRect(ctx, rx + 2, ry + 1, rw - 4, rh - 3, '#64748b');
    pxRect(ctx, rx + 3, ry + 1, rw - 6, rh - 4, '#94a3b8');
    // Horizontal steel anti-slip tread ribs every 4px + inlaid brass launch rails
    for (let ty = ry + 3; ty < ry + rh - 2; ty += 4) {
      pxRect(ctx, rx + 3, ty, rw - 6, 1, '#cbd5e1');
      pxRect(ctx, rx + 3, ty + 1, rw - 6, 1, '#475569');
    }
    pxRect(ctx, 109, ry, 2, rh - 2, '#92400e');
    pxRect(ctx, 110, ry, 1, rh - 2, '#f5c84c');
    pxRect(ctx, 128, ry, 2, rh - 2, '#92400e');
    pxRect(ctx, 129, ry, 1, rh - 2, '#f5c84c');
    // Corner rivets on steel launch curb
    pxRect(ctx, rx + 1, ry + rh - 3, 2, 2, '#f5c84c');
    pxRect(ctx, rx + rw - 3, ry + rh - 3, 2, 2, '#f5c84c');

    // Left Yard Details: Strapped Tool/Blueprint Crate (63..76, 742..752) & Teal Oil Drum (79..86, 743..752)
    pxRect(ctx, 63, 752, 14, 2, 'rgba(15, 23, 42, 0.24)');
    pxRect(ctx, 63, 742, 13, 10, '#29150b');
    pxRect(ctx, 64, 743, 11, 8, '#874c2b');
    pxRect(ctx, 64, 743, 11, 2, '#b06d38');
    pxRect(ctx, 66, 743, 2, 8, '#334155');
    pxRect(ctx, 71, 743, 2, 8, '#334155');
    pxRect(ctx, 67, 741, 6, 2, '#f5c84c'); // coiled brass wire atop crate
    // Teal-iron oil drum with brass bung cap
    pxRect(ctx, 79, 752, 8, 2, 'rgba(15, 23, 42, 0.22)');
    pxRect(ctx, 79, 743, 7, 9, '#0f2d2e');
    pxRect(ctx, 80, 744, 5, 7, '#155e63');
    pxRect(ctx, 80, 744, 2, 6, '#3eb5ad');
    pxRect(ctx, 79, 746, 7, 1, '#94a3b8');
    pxRect(ctx, 79, 749, 7, 1, '#94a3b8');
    pxRect(ctx, 82, 743, 2, 1, '#f5c84c');

    // Right Yard Detail: Brass Spare-Parts Chest & Spool (159..171, 743..752)
    pxRect(ctx, 159, 752, 13, 2, 'rgba(15, 23, 42, 0.22)');
    pxRect(ctx, 159, 743, 12, 9, '#1e293b');
    pxRect(ctx, 160, 744, 10, 7, '#475569');
    pxRect(ctx, 160, 744, 10, 2, '#94a3b8');
    pxRect(ctx, 160, 747, 10, 1, '#f5c84c');
    pxRect(ctx, 164, 746, 2, 3, '#fef08a');

    // Twin Cyan-Amber Workshop Yard Lantern Posts flanking launch ramp at (93, 741) & (152, 741)
    for (const lx of [93, 152]) {
      pxRect(ctx, lx - 1, 753, 4, 2, 'rgba(15, 23, 42, 0.24)');
      pxRect(ctx, lx - 2, 751, 5, 3, '#1e293b');
      pxRect(ctx, lx - 1, 744, 3, 8, '#334155');
      pxRect(ctx, lx - 2, 738, 5, 6, '#0f172a');
      pxRect(ctx, lx - 1, 739, 3, 2, '#f5c84c');
      pxRect(ctx, lx - 1, 741, 3, 2, '#38bdf8');
      pxRect(ctx, lx, 737, 1, 1, '#fef08a');
    }
  }

  // Golden wheat patch beside Upper Windmill meadow (x: 14..16, y: 27..28)
  for (let wy = 27; wy <= 28; wy++) {
    for (let wx = 14; wx <= 16; wx++) {
      const px = wx * T;
      const py = wy * T;
      pxRect(ctx, px + 1, py + 1, T - 2, T - 2, '#5c3c24');
      for (let sx = 2; sx < T - 2; sx += 3) {
        pxRect(ctx, px + sx, py + 3, 2, 10, '#ca8a04');
        pxRect(ctx, px + sx, py + 2, 2, 6, '#eab308');
        pxRect(ctx, px + sx, py + 2, 1, 3, '#fef08a');
      }
    }
  }

  // Outdoor Sky Cafe wooden terrace beside Cloudhaven Inn lower-left plaza (x: 204..241, y: 898..936, clear of lamp at x=248)
  {
    const dx = 204;
    const dy = 898;
    const dw = 38;
    const dh = 38;
    // Tight 2px right/bottom terrace drop shadow
    pxRect(ctx, dx + 2, dy + dh, dw, 2, 'rgba(15, 23, 42, 0.22)');
    pxRect(ctx, dx + dw, dy + 2, 2, dh - 2, 'rgba(15, 23, 42, 0.22)');
    // Cedar deck framing & horizontal floorboards with plank seams
    pxRect(ctx, dx, dy, dw, dh, '#3b2016');
    for (let py = dy + 1; py < dy + dh - 1; py += 5) {
      const ph = Math.min(4, dy + dh - 1 - py);
      pxRect(ctx, dx + 1, py, dw - 2, ph, py % 10 === 0 ? '#9a5b2e' : '#874c2b');
      pxRect(ctx, dx + 1, py, dw - 2, 1, '#c88a4b');
      pxRect(ctx, dx + 14, py + 1, 1, Math.max(1, ph - 1), '#5c3317');
      pxRect(ctx, dx + 26, py + 2, 1, Math.max(1, ph - 2), '#5c3317');
    }
    // Low wooden perimeter railings (west edge, south edge, NE corner post — inviting open east step-in!)
    pxRect(ctx, dx, dy, 3, dh, '#3b2016');
    pxRect(ctx, dx + 1, dy + 1, 1, dh - 2, '#d99b66');
    pxRect(ctx, dx, dy + dh - 4, dw, 4, '#3b2016');
    pxRect(ctx, dx + 1, dy + dh - 3, dw - 2, 2, '#b4713c');
    for (let rx = dx + 6; rx < dx + dw - 4; rx += 6) {
      pxRect(ctx, rx, dy + dh - 4, 2, 4, '#5c3317');
      pxRect(ctx, rx, dy + dh - 5, 2, 1, '#d99b66');
    }
    // NE corner railing stub + golden finials on NW, SW & NE corner posts
    pxRect(ctx, dx + dw - 3, dy, 3, 9, '#3b2016');
    pxRect(ctx, dx + dw - 2, dy + 1, 1, 7, '#d99b66');
    for (const [cxp, cyp] of [[dx, dy], [dx, dy + dh - 5], [dx + dw - 3, dy], [dx + dw - 3, dy + dh - 5]] as const) {
      pxRect(ctx, cxp, cyp, 3, 3, '#3b2016');
      pxRect(ctx, cxp + 1, cyp + 1, 2, 2, '#f5c84c');
    }

    // Two terracotta potted ornamental plants tucked at NW & SW railing corners
    for (const [pxp, pyp, col] of [[dx + 4, dy + 3, '#f472b6'], [dx + 4, dy + dh - 12, '#fef08a']] as const) {
      pxRect(ctx, pxp, pyp + 3, 5, 4, '#3b1810');
      pxRect(ctx, pxp + 1, pyp + 4, 3, 2, '#b44322');
      pxRect(ctx, pxp - 1, pyp, 7, 4, '#193c1e');
      pxRect(ctx, pxp, pyp, 5, 3, '#468f36');
      pxRect(ctx, pxp + 1, pyp + 1, 2, 1, col);
      pxRect(ctx, pxp + 4, pyp, 1, 1, '#fff1f2');
    }

    // Upper-left round bistro table (cream & gold cloth + mug + brass lantern at 220, 907) + 2 wooden chairs
    const t1x = 219;
    const t1y = 910;
    for (const chx of [t1x - 9, t1x + 8]) {
      pxRect(ctx, chx - 2, t1y - 1, 5, 5, '#29150b');
      pxRect(ctx, chx - 1, t1y, 3, 3, '#b4713c');
      pxRect(ctx, chx - 1, t1y - 2, 3, 2, '#d99b66');
    }
    drawGroundShadow(ctx, t1x, t1y + 4, 7, 3, 0.25);
    pxRect(ctx, t1x - 1, t1y + 1, 3, 4, '#451a03');
    drawPixelEllipse(ctx, t1x, t1y, 6, 4, '#3b2016');
    drawPixelEllipse(ctx, t1x, t1y - 1, 5, 3, '#fffdf5');
    pxRect(ctx, t1x - 4, t1y + 1, 9, 1, '#d97706');
    // Miniature foaming mug & tiny glowing brass table lantern (220, 907)
    pxRect(ctx, t1x - 3, t1y - 3, 2, 2, '#c88a4b');
    pxRect(ctx, t1x - 3, t1y - 4, 2, 1, '#fff9c3');
    pxRect(ctx, t1x + 1, t1y - 4, 2, 3, '#4a2b06');
    pxRect(ctx, t1x + 1, t1y - 3, 2, 2, '#f5c84c');
    pxRect(ctx, t1x + 2, t1y - 3, 1, 1, '#fef08a');

    // Lower-right round bistro table (burgundy cloth + napkin/tart/teacup) + 2 wooden chairs
    const t2x = 227;
    const t2y = 924;
    for (const chx of [t2x - 8, t2x + 7]) {
      pxRect(ctx, chx - 2, t2y - 1, 4, 5, '#29150b');
      pxRect(ctx, chx - 1, t2y, 2, 3, '#b4713c');
      pxRect(ctx, chx - 1, t2y - 2, 2, 2, '#d99b66');
    }
    drawGroundShadow(ctx, t2x, t2y + 4, 6, 3, 0.25);
    pxRect(ctx, t2x - 1, t2y + 1, 2, 4, '#451a03');
    drawPixelEllipse(ctx, t2x, t2y, 5, 4, '#3b2016');
    drawPixelEllipse(ctx, t2x, t2y - 1, 4, 3, '#991b1b');
    pxRect(ctx, t2x - 3, t2y - 2, 6, 2, '#dc2626');
    pxRect(ctx, t2x - 2, t2y - 2, 3, 2, '#fffdf5');
    pxRect(ctx, t2x - 1, t2y - 2, 1, 1, '#38bdf8');
    pxRect(ctx, t2x + 2, t2y - 2, 1, 2, '#f5c84c');
  }

  // Starlight Midnight-Indigo & Gold Carpet Runner linking Observatory stairs to Zodiac Sundial (x:64..65, y:35..36)
  {
    const cpX = 64 * T;
    const cpY = 35 * T + 5;
    const cpW = 2 * T;
    const cpH = 2 * T - 6;
    pxRect(ctx, cpX, cpY, cpW, cpH, '#090d24');
    pxRect(ctx, cpX + 2, cpY, cpW - 4, cpH - 2, '#131c4b');
    pxRect(ctx, cpX + 4, cpY, cpW - 8, cpH - 4, '#1f2d73');
    pxRect(ctx, cpX + 1, cpY, 2, cpH - 2, '#f5c84c');
    pxRect(ctx, cpX + cpW - 3, cpY, 2, cpH - 2, '#f5c84c');
    pxRect(ctx, cpX + 14, cpY + 10, 4, 2, '#f5c84c');
    pxRect(ctx, cpX + 15, cpY + 9, 2, 4, '#c084fc');
  }

  // Inlaid Stone Sundial / Zodiac Compass Circle in front of Observatory (1040, 37*T+8)
  const sdX = 1040;
  const sdY = 37 * T + 8;
  drawPixelEllipse(ctx, sdX, sdY, 24, 15, '#3b3228');
  drawPixelEllipse(ctx, sdX, sdY, 22, 14, '#f4ecdc');
  drawPixelEllipse(ctx, sdX, sdY, 18, 11, '#131c4b');
  drawPixelEllipse(ctx, sdX, sdY, 16, 10, '#1f2d73');
  drawPixelLine(ctx, sdX - 15, sdY, sdX + 15, sdY, 'rgba(245, 200, 76, 0.55)', 1);
  drawPixelLine(ctx, sdX, sdY - 9, sdX, sdY + 9, 'rgba(245, 200, 76, 0.55)', 1);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const tx = Math.round(sdX + Math.cos(a) * 14);
    const ty = Math.round(sdY + Math.sin(a) * 8);
    pxRect(ctx, tx - 1, ty - 1, 2, 2, '#f5c84c');
  }
  drawPixelLine(ctx, sdX, sdY, sdX + 7, sdY - 5, '#f5c84c', 2);
  drawPixelEllipse(ctx, sdX, sdY, 3, 2, '#c084fc');
  pxRect(ctx, sdX - 1, sdY - 1, 2, 2, '#ffffff');

  // NE Island Rear Carved Ivory & Gold Sanctuary Balustrade + Lavender Tufts behind Observatory (y=25, x:60..69)
  {
    const px0 = 60 * T;
    const pw = 10 * T;
    const py = 25 * T + 10;
    pxRect(ctx, px0, py + 5, pw, 2, 'rgba(15, 23, 42, 0.22)');
    pxRect(ctx, px0, py, pw, 5, '#3b3228');
    pxRect(ctx, px0, py + 1, pw, 3, '#f4ecdc');
    pxRect(ctx, px0, py, pw, 1, '#f5c84c');
    for (let bx = px0 + 3; bx < px0 + pw - 2; bx += 5) {
      pxRect(ctx, bx, py + 2, 2, 2, '#b8ab96');
    }
    for (const fx of [61, 65, 68] as const) {
      const fpx = fx * T + 2;
      const fpy = 25 * T + 2;
      drawPixelEllipse(ctx, fpx + 6, fpy + 5, 6, 3, '#234a1c');
      drawPixelEllipse(ctx, fpx + 6, fpy + 4, 5, 2, '#468f36');
      pxRect(ctx, fpx + 3, fpy + 2, 2, 2, '#c084fc');
      pxRect(ctx, fpx + 7, fpy + 3, 2, 2, '#fef08a');
    }
  }

  // ── Natural Mossy Cliff-Bank Outcrops Nestled Beside SE Waterfall Headwaters ──
  const drawMossyBankOutcrop = (cx: number, by: number, seed: number) => {
    drawGroundShadow(ctx, cx + 2, by + 4, 12, 4, 0.28);
    // Warm sculpted sandstone/limestone base boulders matching floating island cliffs
    drawPixelEllipse(ctx, cx, by, 10, 6, PAL_LIT.outline);
    drawPixelEllipse(ctx, cx - 4, by + 1, 7, 5, PAL_LIT.outline);
    drawPixelEllipse(ctx, cx + 4, by + 1, 6, 5, PAL_LIT.outline);
    drawPixelEllipse(ctx, cx, by, 9, 5, PAL_LIT.dark);
    drawPixelEllipse(ctx, cx - 4, by, 6, 4, PAL_LIT.mid);
    drawPixelEllipse(ctx, cx + 3, by + 1, 5, 4, PAL_LIT.deep);
    // Sunlit bevel ridges & dark rock crevices
    pxRect(ctx, cx - 6, by - 3, 5, 2, PAL_LIT.light);
    pxRect(ctx, cx - 5, by - 3, 3, 1, PAL_LIT.hl);
    pxRect(ctx, cx + 1, by, 2, 4, PAL_LIT.crevice);
    // Overhanging lush emerald moss & turf cap blending seamlessly into island grass
    drawPixelEllipse(ctx, cx - 1, by - 4, 8, 3, '#234a1c');
    drawPixelEllipse(ctx, cx - 1, by - 4, 7, 2, '#3e7d2e');
    pxRect(ctx, cx - 5, by - 5, 6, 2, '#69b844');
    pxRect(ctx, cx - 3 + (seed % 2), by - 2, 2, 4, '#4f9a34');
    pxRect(ctx, cx + 3, by - 2, 2, 3, '#3e7d2e');
  };
  drawMossyBankOutcrop(64 * T + 9, 71 * T + 5, 1);
  drawMossyBankOutcrop(71 * T + 9, 71 * T + 5, 2);

  // ── SE Island 2-Elevation Terrace: Dual Staircases, West Balustrade, Carpet Mosaic, & Balcony ──
  {
    const drawMarbleStairTreads = (x0: number, x1: number, ty: number) => {
      const px0 = x0 * T;
      const py0 = ty * T;
      const pw = (x1 - x0 + 1) * T;
      pxRect(ctx, px0, py0 + T, pw, 3, 'rgba(15, 23, 42, 0.24)');
      for (let i = 0; i < 5; i++) {
        const sy = py0 + i * 3;
        pxRect(ctx, px0, sy, pw, 3, i % 2 === 0 ? '#f4ecdc' : '#e8dfd0');
        pxRect(ctx, px0, sy, pw, 1, '#fffdf5');
        pxRect(ctx, px0, sy + 2, pw, 1, '#a6977e');
      }
      pxRect(ctx, px0, py0 + 15, pw, 1, '#8a7c68');
    };
    const drawStairCheekRail = (rx: number, topY: number, tallSpire = false) => {
      pxRect(ctx, rx, topY - 2, 5, T + 3, '#3b3228');
      pxRect(ctx, rx + 1, topY - 1, 3, T + 1, '#f4ecdc');
      pxRect(ctx, rx + 1, topY - 2, 3, 1, '#f5c84c');
      // Gilded finial orb / pinnacle at foot of stair cheek
      if (tallSpire) {
        pxRect(ctx, rx - 1, topY - 6, 7, 5, '#4a2b06');
        pxRect(ctx, rx, topY - 5, 5, 3, '#f5c84c');
        pxRect(ctx, rx + 1, topY - 8, 3, 3, '#fff3b0');
      }
      pxRect(ctx, rx, topY + T - 4, 5, 5, '#4a2b06');
      pxRect(ctx, rx + 1, topY + T - 3, 3, 3, '#f5c84c');
      pxRect(ctx, rx + 1, topY + T - 3, 1, 1, '#fff3b0');
    };

    // 1. Small West Marble Staircase connecting Upper Promenade (y=65) down to Lower Terrace (y=67)
    drawMarbleStairTreads(57, 59, 66);
    drawStairCheekRail(57 * T - 1, 66 * T);
    drawStairCheekRail(60 * T - 4, 66 * T);

    // 2. West Promenade Balustrade bordering Upper West Promenade beside Cathedral's left wing (x=59, y:56..65)
    for (let cy = 56 * T; cy < 65 * T; cy += 8) {
      pxRect(ctx, 59 * T + 11, cy, 5, 8, '#3b3228');
      pxRect(ctx, 59 * T + 12, cy, 3, 8, '#f4ecdc');
      pxRect(ctx, 59 * T + 11, cy, 1, 8, '#f5c84c');
    }

    // 3. Sweeping 4-Tile Central Grand Marble Staircase (x:66..69, y=66) with Twin Gold Spire Finials
    drawMarbleStairTreads(66, 69, 66);
    drawStairCheekRail(66 * T - 1, 66 * T, true);
    drawStairCheekRail(70 * T - 4, 66 * T, true);

    // 4. Lower Terrace Courtyard gold-ivory inlay border (x:65..69, y:67..68 — clear of expanded East Sanctuary Canal!)
    const cyX = 65 * T;
    const cyY = 67 * T;
    const cyW = 5 * T;
    const cyH = 2 * T - 1;
    pxRect(ctx, cyX, cyY + cyH - 2, cyW, 2, '#f4ecdc');
    pxRect(ctx, cyX, cyY + cyH - 3, cyW, 1, '#d49b27');
    pxRect(ctx, cyX, cyY, 2, cyH, '#d49b27');
    pxRect(ctx, cyX + cyW - 2, cyY, 2, cyH, '#d49b27');

    // 5. South Carved Marble Overlook Balcony (x:65..68, y=70) overlooking gap between twin waterfalls
    const bkX = 65 * T;
    const bkY = 70 * T;
    const bkW = 4 * T;
    pxRect(ctx, bkX, bkY, bkW, T, '#f6efe1');
    pxRect(ctx, bkX, bkY + 1, bkW, 1, '#fffdf5');
    for (let tx = 65; tx <= 68; tx++) {
      pxRect(ctx, tx * T, bkY, 1, T, '#cbbda6');
      drawIvoryBalustradeEdge(tx * T, bkY, 'B');
    }
    drawIvoryBalustradeEdge(bkX, bkY, 'L');
    drawIvoryBalustradeEdge(bkX + 3 * T, bkY, 'R');
    for (const fx of [bkX + 2, bkX + bkW - 2]) {
      pxRect(ctx, fx - 2, bkY + T - 7, 4, 4, '#4a2b06');
      pxRect(ctx, fx - 1, bkY + T - 6, 2, 2, '#f5c84c');
    }

    // 6. Continuous Royal Sapphire Velvet Processional Carpet cascading down Grand Stairs (y:66..69)
    const cpX = 67 * T;
    const cpW = 2 * T;
    const cpY = 66 * T;
    const cpH = 4 * T + 2;
    pxRect(ctx, cpX, cpY, cpW, cpH, '#0f1738');
    pxRect(ctx, cpX + 2, cpY, cpW - 4, cpH - 2, '#172b69');
    pxRect(ctx, cpX + 4, cpY, cpW - 8, cpH - 4, '#22408f');
    pxRect(ctx, cpX + 1, cpY, 2, cpH - 2, '#f5c84c');
    pxRect(ctx, cpX + cpW - 3, cpY, 2, cpH - 2, '#f5c84c');
    for (let i = 0; i < 5; i++) {
      pxRect(ctx, cpX + 2, cpY + i * 3 + 2, cpW - 4, 1, 'rgba(9, 13, 36, 0.52)');
    }
    for (let gy = 67 * T + 8; gy < 70 * T; gy += 14) {
      pxRect(ctx, cpX + 14, gy, 4, 2, '#f5c84c');
      pxRect(ctx, cpX + 15, gy - 1, 2, 4, '#fff3b0');
    }

    // Flush 1px-inlaid flat Celestial Star & Wing gold floor mosaic on Lower Terrace carpet (68*T, 68*T+8)
    const mx = 68 * T;
    const my = 68 * T + 8;
    const inlaySteps = 44;
    for (let i = 0; i < inlaySteps; i++) {
      const a = (i / inlaySteps) * Math.PI * 2;
      pxRect(ctx, Math.round(mx + Math.cos(a) * 13), Math.round(my + Math.sin(a) * 9), 1, 1, '#f5c84c');
      if (i % 2 === 0) {
        pxRect(ctx, Math.round(mx + Math.cos(a) * 9), Math.round(my + Math.sin(a) * 6), 1, 1, 'rgba(255, 243, 176, 0.72)');
      }
    }
    drawPixelLine(ctx, mx - 12, my, mx + 12, my, 'rgba(245, 200, 76, 0.65)', 1);
    drawPixelLine(ctx, mx, my - 8, mx, my + 8, 'rgba(245, 200, 76, 0.65)', 1);
    drawPixelEllipse(ctx, mx, my, 4, 3, 'rgba(244, 236, 220, 0.45)');
    pxRect(ctx, mx - 1, my - 1, 2, 2, '#f5c84c');

    // 7. North Sanctuary trimmed boxwood hedge & marble balustrade behind colossal 16-tile Cathedral (y=55)
    const drawBoxwoodHedgeH = (x0: number, x1: number, py: number) => {
      const px0 = x0 * T;
      const pw = (x1 - x0 + 1) * T;
      pxRect(ctx, px0, py + 7, pw, 2, 'rgba(15, 23, 42, 0.24)');
      pxRect(ctx, px0, py, pw, 7, '#193c1e');
      pxRect(ctx, px0 + 1, py + 1, pw - 2, 5, '#2b632a');
      pxRect(ctx, px0 + 1, py + 1, pw - 2, 2, '#468f36');
      for (let hx = px0 + 4; hx < px0 + pw - 4; hx += 9) {
        pxRect(ctx, hx, py + 2, 2, 2, '#fef08a');
      }
    };
    const drawMiniBalustradeH = (x0: number, x1: number, py: number) => {
      const px0 = x0 * T;
      const pw = (x1 - x0 + 1) * T;
      pxRect(ctx, px0, py + 5, pw, 2, 'rgba(15, 23, 42, 0.22)');
      pxRect(ctx, px0, py, pw, 5, '#3b3228');
      pxRect(ctx, px0, py + 1, pw, 3, '#f4ecdc');
      pxRect(ctx, px0, py, pw, 1, '#f5c84c');
      for (let bx = px0 + 3; bx < px0 + pw - 2; bx += 5) {
        pxRect(ctx, bx, py + 2, 2, 2, '#b8ab96');
      }
    };
    drawBoxwoodHedgeH(60, 75, 55 * T + 5);
    drawMiniBalustradeH(60, 75, 55 * T + 12);

    // 8. White-and-gold sanctuary flower beds & carved ivory planter box beside SE prayer bench
    for (const [fx, fy] of [
      [61, 55], [64, 55], [74, 55],
      [75, 58], [75, 61], [74, 70],
    ] as const) {
      const fpx = fx * T + 2;
      const fpy = fy * T + 3;
      if (fy === 70) {
        pxRect(ctx, fpx - 1, fpy + 2, 14, 9, '#3b3228');
        pxRect(ctx, fpx, fpy + 3, 12, 7, '#f4ecdc');
        pxRect(ctx, fpx, fpy + 3, 12, 1, '#d49b27');
      }
      drawPixelEllipse(ctx, fpx + 6, fpy + 5, 6, 4, '#234a1c');
      drawPixelEllipse(ctx, fpx + 6, fpy + 4, 5, 3, '#468f36');
      pxRect(ctx, fpx + 3, fpy + 2, 2, 2, '#ffffff');
      pxRect(ctx, fpx + 7, fpy + 4, 2, 2, '#fef08a');
      pxRect(ctx, fpx + 5, fpy + 1, 2, 2, '#f5c84c');
    }
  }

  // Carved wooden star-chart easel stand on NE Observatory grass corner (clear of GraceNovamon)
  {
    const ex = 69 * T + 4;
    const ey = 36 * T + 2;
    drawGroundShadow(ctx, ex + 6, ey + 11, 7, 2.5, 0.25);
    pxRect(ctx, ex + 2, ey + 5, 1, 8, '#3b2016');
    pxRect(ctx, ex + 8, ey + 5, 1, 8, '#3b2016');
    pxRect(ctx, ex, ey, 11, 8, '#4a2614');
    pxRect(ctx, ex + 1, ey + 1, 9, 6, '#131c4b');
    pxRect(ctx, ex + 3, ey + 2, 1, 1, '#fff3b0');
    pxRect(ctx, ex + 6, ey + 4, 2, 1, '#f5c84c');
    pxRect(ctx, ex + 7, ey + 2, 1, 1, '#c084fc');
  }

  // ── 10. Bidirectional Aether Wind-Rune Jump Pads, Satellite Secret Chests & Chapel Viewing Cushion ──
  const drawAetherJumpPad = (tx: number, ty: number) => {
    const cx = tx * T + 8;
    const cy = ty * T + 9;
    drawPixelEllipse(ctx, cx, cy, 7, 5, '#1e293b');
    drawPixelEllipse(ctx, cx, cy, 6, 4, '#f5c84c');
    drawPixelEllipse(ctx, cx, cy, 5, 3, '#0369a1');
    drawPixelEllipse(ctx, cx, cy, 3, 2, '#38bdf8');
    pxRect(ctx, cx - 1, cy - 1, 2, 2, '#e0f2fe');
  };
  for (const [jx, jy] of [
    [2, 57],
    [26, 72],
    [27, 73],
    [51, 73],
    [53, 73],
    [71, 36],
    [70, 8],
    [71, 8],
    [70, 7],
    [16, 15],
    [13, 15],
    [6, 8],
    [6, 7],
  ] as const) {
    drawAetherJumpPad(jx, jy);
  }

  const drawSatelliteChest = (tx: number, ty: number, variant: 'gold' | 'amethyst' | 'summit') => {
    const x = tx * T + 2;
    const y = ty * T + 3;
    drawGroundShadow(ctx, x + 6, y + 10, 7, 3, 0.30);
    pxRect(ctx, x, y, 12, 10, '#29150b');
    pxRect(ctx, x + 1, y + 1, 10, 4, variant === 'amethyst' ? '#4c1d95' : variant === 'summit' ? '#be185d' : '#92400e');
    pxRect(ctx, x + 1, y + 5, 10, 4, variant === 'amethyst' ? '#3b0764' : variant === 'summit' ? '#831843' : '#78350f');
    pxRect(ctx, x + 1, y + 4, 10, 1, '#f5c84c');
    pxRect(ctx, x + 3, y + 1, 1, 8, '#d49b27');
    pxRect(ctx, x + 8, y + 1, 1, 8, '#d49b27');
    pxRect(ctx, x + 5, y + 3, 2, 3, '#f5c84c');
    pxRect(ctx, x + 5, y + 4, 2, 1, variant === 'amethyst' ? '#e879f9' : variant === 'summit' ? '#fde047' : '#38bdf8');
  };
  drawSatelliteChest(28, 72, 'gold');
  drawSatelliteChest(72, 7, 'amethyst');
  drawSatelliteChest(8, 7, 'summit');

  // Subtle carved marble viewing pad inlay at Sky Chapel South Balcony (67, 70)
  {
    const vx = 67 * T + 2;
    const vy = 70 * T + 3;
    pxRect(ctx, vx, vy, 12, 9, '#b8ab96');
    pxRect(ctx, vx + 1, vy + 1, 10, 7, '#f4ecdc');
    pxRect(ctx, vx + 2, vy + 2, 8, 5, '#1d387d');
    pxRect(ctx, vx + 3, vy + 3, 6, 3, '#f5c84c');
    pxRect(ctx, vx + 5, vy + 4, 2, 1, '#bae6fd');
  }

  // Three subtle Resonance Node brass rune mount inlays (Windmill Dial 12,29 · Workshop Core 9,45 · Chapel Bell 64,66)
  for (const [rx, ry, rimCol, gemCol] of [
    [12, 29, '#f59e0b', '#fbbf24'],
    [9, 45, '#0891b2', '#22d3ee'],
    [64, 66, '#1d4ed8', '#93c5fd'],
  ] as const) {
    const px = rx * T + 3;
    const py = ry * T + 6;
    pxRect(ctx, px, py, 10, 8, '#1e293b');
    pxRect(ctx, px + 1, py + 1, 8, 6, '#f4ecdc');
    pxRect(ctx, px + 2, py + 2, 6, 4, rimCol);
    pxRect(ctx, px + 4, py + 3, 2, 2, gemCol);
  }
}
