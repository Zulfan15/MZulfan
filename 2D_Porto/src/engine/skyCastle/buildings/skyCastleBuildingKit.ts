import {
  drawPixelEllipse,
  drawPixelLine,
  drawPixelRadialGlow,
  pxRect,
} from '../skyCastleArtHelpers';
import {
  getSkyCastleBuildingSprite,
  SKY_CASTLE_BUILDING_SPRITE_SPECS,
  type SkyCastleMonumentId,
} from '../skyCastleBuildingSprites';

export interface ShingledRoofPalette {
  outline: string;
  dark: string;
  mid: string;
  light: string;
  highlight: string;
  shingle: string;
}

export interface DomePalette {
  outline: string;
  dark: string;
  mid: string;
  light: string;
  highlight: string;
  rib: string;
}

export function tryBlitCustomMonumentSprite(
  ctx: CanvasRenderingContext2D,
  id: SkyCastleMonumentId
): boolean {
  const sprite = getSkyCastleBuildingSprite(id);
  if (!sprite) return false;
  const spec = SKY_CASTLE_BUILDING_SPRITE_SPECS[id];
  const scale = Math.min(spec.maxW / sprite.width, spec.maxH / sprite.height);
  const drawW = Math.round(sprite.width * scale);
  const drawH = Math.round(sprite.height * scale);
  const drawX = Math.round(spec.anchorX - drawW / 2);
  const drawY = Math.round(spec.bottomY - drawH);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite.img, drawX, drawY, drawW, drawH);
  ctx.restore();
  return true;
}

// ── Plume-Aligned Architectural Palettes ──
export const SAPPHIRE_ROOF: ShingledRoofPalette = {
  outline: '#0f1738',
  dark: '#172b69',
  mid: '#22408f',
  light: '#3b67ba',
  highlight: '#93c0f5',
  shingle: '#111d4a',
};

export const GOLD_DOME: DomePalette = {
  outline: '#4a2b06',
  dark: '#9a6510',
  mid: '#d49b27',
  light: '#f5c84c',
  highlight: '#fff3b0',
  rib: '#6d4409',
};

export const CEDAR_ROOF: ShingledRoofPalette = {
  outline: '#29150b',
  dark: '#63341b',
  mid: '#874c2b',
  light: '#b06d38',
  highlight: '#e2a66d',
  shingle: '#462412',
};

/** Thrust / Workshop patina green-teal copper roof (ready for Fase D). */
export const PATINA_COPPER_ROOF: ShingledRoofPalette = {
  outline: '#0f2d2e',
  dark: '#155e63',
  mid: '#1f8a8a',
  light: '#3eb5ad',
  highlight: '#99e9e2',
  shingle: '#0d3b3e',
};

/** Hearth / Inn warm mossy terracotta tile roof (ready for Fase D). */
export const TERRACOTTA_ROOF: ShingledRoofPalette = {
  outline: '#3b1810',
  dark: '#7c2d12',
  mid: '#b44322',
  light: '#d9643a',
  highlight: '#f29d72',
  shingle: '#521d0e',
};

export const GOLD_ONION_ROOF: ShingledRoofPalette = {
  outline: '#4a2b06',
  dark: '#a16207',
  mid: '#d49b27',
  light: '#f5c84c',
  highlight: '#fff3b0',
  shingle: '#854d0e',
};

/** Starlight / Observatory night-indigo dome palette (ready for Fase C). */
export const STARLIGHT_DOME: DomePalette = {
  outline: '#090d24',
  dark: '#131c4b',
  mid: '#1f2d73',
  light: '#354aa3',
  highlight: '#7c93e8',
  rib: '#0c1236',
};

/** Radiance / Chapel pale pearl-celeste roof palette (ready for Fase C). */
export const PEARL_CELESTE_ROOF: ShingledRoofPalette = {
  outline: '#1e3a5f',
  dark: '#476c9b',
  mid: '#78a2cc',
  light: '#b3d4f0',
  highlight: '#edf6ff',
  shingle: '#2f4f75',
};

/** World-pixel FX anchors consumed by Fase 4 live animation layer. */
export const SKY_BUILDING_FX_ANCHORS = {
  citadelCrown: { x: 640, y: 64 },
  fountainCrystal: { x: 640, y: 602 },
  windmillHub: { x: 160, y: 380 },
  workshopEnvelope: { x: 120, y: 626 },
  workshopPropeller: { x: 191, y: 696 },
  innChimney: { x: 314, y: 752 },
  observatoryArmillary: { x: 1128, y: 500 },
  chapelBell: { x: 1088, y: 896 },
  chapelHalo: { x: 1088, y: 964 },
} as const;

export function drawTurretFlag(
  ctx: CanvasRenderingContext2D,
  cx: number,
  tipY: number,
  col = '#f5c84c'
): void {
  pxRect(ctx, cx, tipY - 12, 1, 13, '#0f1738');
  pxRect(ctx, cx - 1, tipY - 13, 3, 2, '#f5c84c');
  pxRect(ctx, cx + 1, tipY - 11, 9, 5, '#0f1738');
  pxRect(ctx, cx + 1, tipY - 10, 8, 3, col);
  pxRect(ctx, cx + 9, tipY - 9, 3, 2, col);
  pxRect(ctx, cx + 2, tipY - 10, 5, 1, '#fff3b0');
}

export function drawCrenelations(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number
): void {
  pxRect(ctx, x, y, w, 4, '#3b3228');
  pxRect(ctx, x + 1, y + 1, w - 2, 3, '#ddd2be');
  pxRect(ctx, x + 1, y + 3, w - 2, 1, '#d49b27');
  for (let mx = x + 2; mx < x + w - 5; mx += 10) {
    pxRect(ctx, mx, y - 4, 6, 5, '#3b3228');
    pxRect(ctx, mx + 1, y - 3, 4, 4, '#f4ecdc');
    pxRect(ctx, mx + 1, y - 3, 4, 1, '#f5c84c');
  }
}

/** Warm Ivory-Cream Marble Ashlar Wall with gilded base/course refinement. */
/** Warm parchment-ivory plaster wall with pixel-stepped directional shading. */
export function shadePlaster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  shadedSide = false
): void {
  pxRect(ctx, x, y, w, h, shadedSide ? '#d8c5a3' : '#f4ecdc');
  const shadowW = Math.max(4, Math.floor(w * 0.25));
  pxRect(ctx, x + w - shadowW, y, shadowW, h, shadedSide ? '#b59d79' : '#d8c5a3');
  pxRect(ctx, x, y, Math.max(3, Math.floor(w * 0.28)), h, '#fff9ed');
  pxRect(ctx, x, y + h - 4, w, 4, '#b59d79');
}

export function drawStoneWallAshlar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  pxRect(ctx, x, y, w, h, '#3b3228');
  pxRect(ctx, x + 1, y + 1, w - 2, h - 2, '#e3d8c4');
  pxRect(ctx, x + 1, y + 1, Math.floor(w * 0.42), h - 2, '#f4ecdc');
  pxRect(
    ctx,
    x + w - Math.max(4, Math.floor(w * 0.22)),
    y + 1,
    Math.max(3, Math.floor(w * 0.22) - 1),
    h - 2,
    '#c4b69e'
  );
  for (let cy = y + 8; cy < y + h - 4; cy += 8) {
    pxRect(ctx, x + 2, cy, w - 4, 1, 'rgba(92, 78, 60, 0.30)');
  }
  pxRect(ctx, x + 1, y + h - 5, w - 2, 4, '#a6977e');
  pxRect(ctx, x + 1, y + h - 6, w - 2, 1, '#d49b27');
}

export function drawLancetWindow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  w: number,
  h: number,
  glass = '#38bdf8',
  gilded = false
): void {
  const hw = Math.floor(w / 2);
  pxRect(ctx, cx - hw - 1, topY, w + 2, h + 1, gilded ? '#4a2b06' : '#3b3228');
  if (gilded) pxRect(ctx, cx - hw - 1, topY - 1, w + 2, 2, '#f5c84c');
  pxRect(ctx, cx - hw, topY + 1, w, h - 1, '#0f1738');
  pxRect(ctx, cx - hw + 1, topY + 2, w - 2, h - 3, glass);
  pxRect(ctx, cx - hw + 1, topY + 2, Math.max(1, Math.floor(w / 3)), h - 5, '#fef9c3');
  pxRect(ctx, cx - hw - 1, topY + h, w + 2, 2, gilded ? '#d49b27' : '#a6977e');
}

/** Long vertical hanging royal sapphire-and-gold banner with swallowtail fringe. */
export function drawTowerBanner(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  h = 24
): void {
  pxRect(ctx, cx - 5, topY, 10, 2, '#f5c84c');
  pxRect(ctx, cx - 4, topY + 2, 8, h, '#0f1738');
  pxRect(ctx, cx - 3, topY + 2, 6, h - 2, '#1d387d');
  pxRect(ctx, cx - 2, topY + 3, 4, h - 5, '#2b55a8');
  pxRect(ctx, cx - 1, topY + 5, 2, h - 8, '#f5c84c');
  pxRect(ctx, cx - 2, topY + 9, 4, 2, '#fff3b0');
  pxRect(ctx, cx - 4, topY + h - 2, 3, 3, '#d49b27');
  pxRect(ctx, cx + 1, topY + h - 2, 3, 3, '#d49b27');
}

export function drawShingledPitchRoof(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  w: number,
  h: number,
  slopeRatio: number,
  pal: { outline: string; dark: string; mid: string; light: string; highlight: string },
  goldTrim = false
): void {
  pxRect(ctx, x, baseY - 1, w, 4, 'rgba(15, 23, 42, 0.36)');
  for (let row = 0; row < h; row++) {
    const inset = Math.floor(row * slopeRatio);
    const rw = w - inset * 2;
    if (rw < 6) break;
    const ry = baseY - row;
    pxRect(ctx, x + inset - 1, ry, rw + 2, 1, pal.outline);
    const col = row % 6 < 2 ? pal.dark : row % 6 < 4 ? pal.mid : pal.light;
    pxRect(ctx, x + inset, ry, rw, 1, col);
    pxRect(
      ctx,
      x + inset,
      ry,
      Math.max(4, Math.floor(rw * 0.36)),
      1,
      row % 6 < 2 ? pal.mid : pal.highlight
    );
    if (row % 5 === 0) {
      for (let sx = x + inset + 3; sx < x + inset + rw - 3; sx += 7) {
        pxRect(ctx, sx, ry, 2, 1, pal.outline);
      }
    }
  }
  if (goldTrim) {
    pxRect(ctx, x - 1, baseY - 2, w + 2, 2, '#9a6510');
    pxRect(ctx, x, baseY - 2, w, 1, '#f5c84c');
  }
}

/** Draws a tilted pixel-stepped brass astrolabe ring arc (front or back half). */
export function drawAstrolabeArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  tilt: number,
  frontHalf: boolean
): void {
  const steps = 110;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const isFront = Math.sin(a) >= 0;
    if (isFront !== frontHalf) continue;
    const lx = Math.cos(a) * rx;
    const ly = Math.sin(a) * ry;
    const x = Math.round(cx + lx * Math.cos(tilt) - ly * Math.sin(tilt));
    const y = Math.round(cy + lx * Math.sin(tilt) + ly * Math.cos(tilt));
    pxRect(ctx, x - 1, y - 1, 3, 3, frontHalf ? '#4a2b06' : '#3b240b');
    pxRect(ctx, x, y, 2, 2, frontHalf ? '#f5c84c' : '#9a6510');
    if (frontHalf && Math.cos(a) < 0.25) {
      pxRect(ctx, x, y - 1, 1, 1, '#fff3b0');
    }
  }
}

/**
 * True 3/4 top-down hip roof showing wide sloped front/side planes, shingled
 * courses, sunlit NW bevel, flat gilded ridge crest, and 3px eave shadow.
 */
export function draw34HipRoof(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  w: number,
  h: number,
  topFlatW: number,
  pal: ShingledRoofPalette,
  goldTrim = true
): void {
  const ix = Math.round(x);
  const iby = Math.round(baseY);
  const iw = Math.round(w);
  const ih = Math.max(8, Math.round(h));
  const targetInset = Math.max(4, Math.floor((iw - topFlatW) / 2));

  // Crisp 3px eave shadow directly beneath overhang lip
  pxRect(ctx, ix + 1, iby, iw - 2, 3, 'rgba(15, 23, 42, 0.36)');

  for (let row = 0; row < ih; row++) {
    const t = row / Math.max(1, ih - 1);
    const inset = Math.round(targetInset * t);
    const rw = iw - inset * 2;
    const ry = iby - row;
    if (rw <= 4) break;
    pxRect(ctx, ix + inset - 1, ry, rw + 2, 1, pal.outline);
    pxRect(ctx, ix + inset, ry, rw, 1, row < ih * 0.34 ? pal.dark : row < ih * 0.72 ? pal.mid : pal.light);
    // Sunlit left slope highlight & deep right bevel shadow
    const sideW = Math.max(3, Math.floor(inset * 0.85) + 4);
    pxRect(ctx, ix + inset, ry, Math.min(rw, sideW), 1, pal.light);
    if (row > ih * 0.45) {
      pxRect(ctx, ix + inset + 1, ry, Math.max(2, Math.floor(sideW * 0.55)), 1, pal.highlight);
    }
    const shW = Math.max(3, Math.floor(sideW * 0.85));
    pxRect(ctx, ix + inset + rw - shW, ry, shW, 1, pal.dark);
    // Horizontal shingle courses across roof plane
    if (row % 4 === 0 && row > 0 && row < ih - 2) {
      for (let sx = ix + inset + 2; sx < ix + inset + rw - 2; sx += 5) {
        pxRect(ctx, sx, ry, 2, 1, pal.shingle);
      }
    }
  }
  // Visible gilded top ridge cresting
  const rx = ix + targetInset;
  const rw = iw - targetInset * 2;
  const ry = iby - ih + 1;
  pxRect(ctx, rx - 1, ry - 2, rw + 2, 3, goldTrim ? '#4a2b06' : pal.outline);
  pxRect(ctx, rx, ry - 1, rw, 2, goldTrim ? '#f5c84c' : pal.highlight);
  if (goldTrim) {
    pxRect(ctx, rx + 2, ry - 2, rw - 4, 1, '#fff3b0');
    pxRect(ctx, ix - 1, iby - 2, iw + 2, 2, '#9a6510');
    pxRect(ctx, ix, iby - 2, iw, 1, '#f5c84c');
  }
}

/**
 * Open arched octagonal belvedere pavilion (4 slender ivory pillars framing a
 * shadowed sky-arcade + gilded balustrade + low ribbed pearl-and-gold cupola).
 */
export function drawOctagonalBelvedere(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  halfW: number,
  colH: number,
  domeH: number
): void {
  const icx = Math.round(cx);
  const iby = Math.round(baseY);
  const ihw = Math.round(halfW);

  // Projecting gilded stone platform cornice & underside shadow
  pxRect(ctx, icx - ihw, iby, ihw * 2, 4, 'rgba(15, 23, 42, 0.34)');
  pxRect(ctx, icx - ihw - 3, iby - 5, ihw * 2 + 6, 6, '#3b3228');
  pxRect(ctx, icx - ihw - 2, iby - 4, ihw * 2 + 4, 4, '#f4ecdc');
  pxRect(ctx, icx - ihw - 2, iby - 2, ihw * 2 + 4, 2, '#d49b27');

  // Deep sky-shadowed interior opening behind colonnade
  const openTop = iby - 5 - colH;
  pxRect(ctx, icx - ihw + 3, openTop + 2, ihw * 2 - 6, colH - 2, '#0f1738');
  pxRect(ctx, icx - ihw + 5, openTop + 5, ihw * 2 - 10, colH - 6, '#1e3a6e');
  // Subtle azure sky glimmer inside open belvedere arches
  pxRect(ctx, icx - ihw + 8, openTop + 8, ihw * 2 - 16, Math.max(4, colH - 16), '#60a5fa');

  // Low gilded balustrade sill across colonnade base
  pxRect(ctx, icx - ihw + 2, iby - 11, ihw * 2 - 4, 6, '#4a2b06');
  pxRect(ctx, icx - ihw + 3, iby - 10, ihw * 2 - 6, 4, '#f4ecdc');
  pxRect(ctx, icx - ihw + 3, iby - 11, ihw * 2 - 6, 1, '#f5c84c');

  // 4 slender fluted ivory pillars framing 3 open arches
  const xs = [
    icx - ihw + 2,
    icx - Math.round(ihw * 0.34),
    icx + Math.round(ihw * 0.34) - 4,
    icx + ihw - 6,
  ];
  for (const px of xs) {
    pxRect(ctx, px, openTop, 4, colH, '#3b3228');
    pxRect(ctx, px + 1, openTop, 2, colH, '#fffdf5');
    pxRect(ctx, px, openTop, 4, 2, '#f5c84c');
  }

  // Entablature ring + gilded overhang
  pxRect(ctx, icx - ihw - 3, openTop - 5, ihw * 2 + 6, 6, '#3b3228');
  pxRect(ctx, icx - ihw - 2, openTop - 4, ihw * 2 + 4, 4, '#f4ecdc');
  pxRect(ctx, icx - ihw - 2, openTop - 4, ihw * 2 + 4, 1, '#f5c84c');

  // Low ribbed pearl-ivory & sapphire-gold cupola dome (distinct from pointy cones!)
  const dby = openTop - 5;
  for (let dy = 0; dy <= domeH; dy++) {
    const t = dy / Math.max(1, domeH);
    const hw = Math.round((ihw + 1) * Math.sqrt(Math.max(0, 1 - t * t)));
    if (hw < 1) continue;
    const ry = dby - dy;
    pxRect(ctx, icx - hw - 1, ry, hw * 2 + 2, 1, '#1e3a5f');
    pxRect(ctx, icx - hw, ry, hw * 2, 1, dy < domeH * 0.35 ? '#78a2cc' : '#b3d4f0');
    pxRect(ctx, icx - hw, ry, Math.max(2, Math.floor(hw * 0.6)), 1, '#edf6ff');
    // Subtle gold meridian ribs
    for (const frac of [-0.5, 0, 0.5]) {
      pxRect(ctx, Math.round(icx + hw * frac), ry, 1, 1, '#f5c84c');
    }
  }
  // Ornate gilded lantern orb finial
  pxRect(ctx, icx - 2, dby - domeH - 4, 4, 5, '#9a6510');
  pxRect(ctx, icx - 1, dby - domeH - 7, 2, 4, '#f5c84c');
  pxRect(ctx, icx - 2, dby - domeH - 9, 4, 2, '#fff3b0');
}

/**
 * Sculpted graceful sweeping white-marble wing flaring cleanly from a portico
 * pediment with tapered feather tips and burnished gold upper crest.
 */
export function drawSculptedMarbleWing(
  ctx: CanvasRenderingContext2D,
  rootX: number,
  rootY: number,
  dir: -1 | 1,
  scale = 1
): void {
  const s = scale;
  const jx = Math.round(rootX);
  const jy = Math.round(rootY);
  const span = Math.round(28 * s);

  // Clean gold mounting rosette at portico shoulder
  drawPixelEllipse(ctx, jx, jy, Math.max(3, Math.round(4 * s)), Math.max(4, Math.round(6 * s)), '#4a2b06');
  drawPixelEllipse(ctx, jx, jy, Math.max(2, Math.round(3 * s)), Math.max(3, Math.round(4 * s)), '#f5c84c');

  // Sweeping upper wing arch (1..span) with 4 neat tapered horizontal feather blades
  for (let dx = 1; dx <= span; dx++) {
    const t = dx / span;
    const px = jx + dir * dx;
    const topY = Math.round(jy - 4 * s - Math.sin(t * Math.PI * 0.72) * 14 * s);
    const thickness = Math.max(2, Math.round((1 - t * 0.68) * 18 * s));
    pxRect(ctx, px, topY - 1, 1, thickness + 2, '#3b3228');
    pxRect(ctx, px, topY, 1, thickness, '#f4ecdc');
    // Subtle lower-feather bevel shading & feather notch divisions
    const shadeH = Math.max(1, Math.floor(thickness * 0.36));
    pxRect(ctx, px, topY + thickness - shadeH, 1, shadeH, '#c4b69e');
    if (dx % 7 === 0 && dx < span - 4) {
      pxRect(ctx, px, topY + 3, 1, Math.max(2, thickness - 4), '#a6977e');
    }
    // Burnished gilded upper leading edge
    pxRect(ctx, px, topY, 1, Math.max(1, Math.min(2, thickness)), t > 0.7 ? '#fff3b0' : '#f5c84c');
  }
}

/** Ornate stained-glass rose window with radial tracery & subtle glow. */
export function drawRoseWindow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  variant: 'sovereign' | 'radiance' = 'sovereign'
): void {
  const ir = Math.round(r);
  const glowRgb = variant === 'sovereign' ? [56, 189, 248] as const : [250, 204, 21] as const;
  drawPixelRadialGlow(ctx, cx, cy, ir + 10, ir + 8, glowRgb[0], glowRgb[1], glowRgb[2], 0.22, 3);
  drawPixelEllipse(ctx, cx, cy, ir + 2, ir + 2, '#4a2b06');
  drawPixelEllipse(ctx, cx, cy, ir + 1, ir + 1, '#f5c84c');
  drawPixelEllipse(ctx, cx, cy, ir - 1, ir - 1, '#0f1738');

  const petalCols =
    variant === 'sovereign'
      ? ['#38bdf8', '#22c55e', '#f5c84c', '#3b82f6']
      : ['#f5c84c', '#38bdf8', '#c084fc', '#f472b6'];

  const dist = Math.max(3, Math.round(ir * 0.56));
  const pr = Math.max(2, Math.round(ir * 0.24));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const px = Math.round(cx + Math.cos(a) * dist);
    const py = Math.round(cy + Math.sin(a) * dist);
    drawPixelEllipse(ctx, px, py, pr, pr, petalCols[i % petalCols.length]);
  }
  drawPixelEllipse(ctx, cx, cy, Math.max(2, Math.round(ir * 0.28)), Math.max(2, Math.round(ir * 0.28)), '#fff3b0');
}

/**
 * Carved jade-emerald & gilded-gold serpentine Sky-Dragon (Rayquaza) statue
 * coiled majestically atop a stepped warm-ivory pedestal.
 */
export function drawRayquazaDragonStatue(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  facing: -1 | 1
): void {
  const icx = Math.round(cx);
  const iby = Math.round(baseY);

  // Directional SE shadow
  drawPixelEllipse(ctx, icx + 4, iby + 2, 13, 5, 'rgba(15, 23, 42, 0.30)');
  // Stepped ivory-and-gold pedestal
  pxRect(ctx, icx - 11, iby - 5, 22, 6, '#3b3228');
  pxRect(ctx, icx - 10, iby - 4, 20, 4, '#ddd2be');
  pxRect(ctx, icx - 10, iby - 4, 9, 4, '#f4ecdc');
  pxRect(ctx, icx - 8, iby - 10, 16, 6, '#3b3228');
  pxRect(ctx, icx - 7, iby - 9, 14, 4, '#f4ecdc');
  pxRect(ctx, icx - 8, iby - 11, 16, 2, '#f5c84c');

  // Coiled jade serpentine dragon body
  drawPixelEllipse(ctx, icx, iby - 13, 8, 4, '#14532d');
  drawPixelEllipse(ctx, icx, iby - 13, 7, 3, '#16a34a');
  pxRect(ctx, icx - 2, iby - 15, 4, 2, '#f5c84c'); // gold coil ring
  // Rising torso curve
  drawPixelLine(ctx, icx - facing * 4, iby - 14, icx + facing * 2, iby - 24, '#0f3d21', 7);
  drawPixelLine(ctx, icx - facing * 4, iby - 14, icx + facing * 2, iby - 24, '#22c55e', 5);
  pxRect(ctx, icx - 1, iby - 20, 3, 2, '#f5c84c'); // mid gold band
  pxRect(ctx, icx - facing * 3, iby - 22, 2, 4, '#86efac'); // jade specular highlight

  // Noble dragon head + swept-back golden horns/fins
  const hx = icx + facing * 4;
  const hy = iby - 26;
  pxRect(ctx, hx - 4, hy - 3, 8, 6, '#0f3d21');
  pxRect(ctx, hx - 3, hy - 2, 6, 4, '#22c55e');
  pxRect(ctx, hx + (facing > 0 ? 1 : -5), hy - 1, 4, 2, '#86efac'); // snout
  pxRect(ctx, hx + (facing > 0 ? 1 : -2), hy - 1, 1, 1, '#fef08a'); // glowing eye
  // Swept golden cranial horns
  drawPixelLine(ctx, hx - facing * 2, hy - 3, hx - facing * 8, hy - 7, '#f5c84c', 2);
  drawPixelLine(ctx, hx - facing * 3, hy, hx - facing * 7, hy - 2, '#d49b27', 1);
  // Subtle cyan aura glint beside dragon crest
  pxRect(ctx, hx + facing * 5, hy - 5, 2, 2, '#bae6fd');
}

/** Pixel-stepped low bulbous onion dome (Windmill cap). */
export function drawOnionDome(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  halfW: number,
  h: number,
  pal: ShingledRoofPalette
): void {
  const icx = Math.round(cx);
  const iby = Math.round(baseY);
  const ih = Math.max(10, Math.round(h));
  // Eave shadow
  pxRect(ctx, icx - halfW, iby + 1, halfW * 2, 3, 'rgba(15, 23, 42, 0.34)');
  for (let dy = 0; dy <= ih; dy++) {
    const t = dy / ih;
    // Bulges gently at t=0.25 then pinches sharply into a graceful finial neck
    const curve =
      t < 0.25
        ? 0.92 + Math.sin((t / 0.25) * (Math.PI / 2)) * 0.16
        : 1.08 * Math.pow(Math.max(0, 1 - (t - 0.25) / 0.75), 1.35);
    const hw = Math.max(1, Math.round(halfW * curve));
    const ry = iby - dy;
    pxRect(ctx, icx - hw - 1, ry, hw * 2 + 2, 1, pal.outline);
    pxRect(ctx, icx - hw, ry, hw * 2, 1, dy % 4 === 0 ? pal.shingle : pal.mid);
    pxRect(ctx, icx - hw, ry, Math.max(2, Math.floor(hw * 0.62)), 1, pal.light);
    if (hw >= 4 && dy > 2 && dy < ih * 0.7) {
      pxRect(ctx, icx - Math.floor(hw * 0.56), ry, Math.max(2, Math.floor(hw * 0.22)), 1, pal.highlight);
    }
    const shW = Math.max(1, Math.floor(hw * 0.48));
    pxRect(ctx, icx + hw - shW, ry, shW, 1, pal.dark);
  }
  pxRect(ctx, icx - halfW - 1, iby, halfW * 2 + 2, 2, '#d49b27');
}

/** Sleek pixel-art Latios silhouette brass weathervane (Windmill peak). */
export function drawLatiosWeathervane(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number
): void {
  const icx = Math.round(cx);
  const iby = Math.round(baseY);
  // Brass pole & cardinal arms
  pxRect(ctx, icx - 1, iby - 16, 2, 17, '#4a2b06');
  pxRect(ctx, icx, iby - 16, 1, 16, '#f5c84c');
  pxRect(ctx, icx - 6, iby - 8, 13, 2, '#9a6510');
  pxRect(ctx, icx - 5, iby - 8, 11, 1, '#f5c84c');
  // Sleek soaring sky-blue Latios silhouette facing west->east
  pxRect(ctx, icx - 6, iby - 20, 13, 3, '#0f1738');
  pxRect(ctx, icx - 5, iby - 19, 11, 2, '#f8fafc');
  // Swept sky-blue wings & tail fins
  drawPixelLine(ctx, icx - 2, iby - 20, icx - 9, iby - 24, '#0284c7', 3);
  drawPixelLine(ctx, icx - 1, iby - 20, icx - 8, iby - 23, '#38bdf8', 2);
  drawPixelLine(ctx, icx + 1, iby - 18, icx + 6, iby - 15, '#38bdf8', 2);
  pxRect(ctx, icx + 4, iby - 20, 3, 2, '#38bdf8'); // sleek head
  pxRect(ctx, icx - 1, iby - 18, 2, 2, '#ef4444'); // iconic red chest triangle
}

/** Fluttering red-and-cream striped windsock on a slender wooden pole. */
export function drawWindsock(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number
): void {
  const icx = Math.round(cx);
  const iby = Math.round(baseY);
  pxRect(ctx, icx + 1, iby + 1, 4, 2, 'rgba(15, 23, 42, 0.25)');
  pxRect(ctx, icx - 1, iby - 24, 2, 25, '#3b2016');
  pxRect(ctx, icx, iby - 24, 1, 24, '#b06d38');
  // Billowing striped windsock cone
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const h = Math.max(2, Math.round(7 - t * 4));
    const yOff = Math.round(t * 2);
    const col = Math.floor(i / 4) % 2 === 0 ? '#dc2626' : '#f6efe1';
    pxRect(ctx, icx + 1 + i, iby - 24 + yOff - 1, 1, h + 2, '#29150b');
    pxRect(ctx, icx + 1 + i, iby - 24 + yOff, 1, h, col);
  }
}

/** Ornate golden Armillary Sphere mounted on an ivory-and-gold pedestal (Observatory). */
export function drawArmillarySphere(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number
): void {
  const icx = Math.round(cx);
  const iby = Math.round(baseY);
  const scy = iby - 22;

  drawPixelRadialGlow(ctx, icx, scy, 18, 16, 192, 132, 252, 0.24, 3);
  // Stepped pedestal
  pxRect(ctx, icx - 7, iby - 3, 14, 4, '#3b3228');
  pxRect(ctx, icx - 6, iby - 2, 12, 2, '#ddd2be');
  pxRect(ctx, icx - 2, iby - 12, 4, 10, '#f4ecdc');
  pxRect(ctx, icx - 3, iby - 12, 6, 2, '#d49b27');

  // Interlocking golden brass rings
  drawAstrolabeArc(ctx, icx, scy, 11, 11, 0, false);
  drawAstrolabeArc(ctx, icx, scy, 12, 5, -0.45, false);
  drawAstrolabeArc(ctx, icx, scy, 5, 12, 0.35, false);
  // Glowing starlight amethyst-white core
  drawPixelEllipse(ctx, icx, scy, 4, 4, '#7e22ce');
  drawPixelEllipse(ctx, icx, scy, 3, 3, '#c084fc');
  pxRect(ctx, icx - 1, scy - 1, 2, 2, '#ffffff');
  // Front gleaming ring arcs
  drawAstrolabeArc(ctx, icx, scy, 12, 5, -0.45, true);
  drawAstrolabeArc(ctx, icx, scy, 5, 12, 0.35, true);
  drawAstrolabeArc(ctx, icx, scy, 11, 11, 0, true);
}

/** Radiant golden Arceus Halo Wheel with 4 emerald-tipped cardinal prongs (Chapel). */
export function drawArceusHaloWheel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number
): void {
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const ir = Math.max(8, Math.round(r));

  drawPixelRadialGlow(ctx, icx, icy, ir + 12, ir + 10, 250, 204, 21, 0.28, 4);
  // Golden circular wheel ring (drawn via perimeter scan dots for crisp pixel shape)
  const steps = 64;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const x = Math.round(icx + Math.cos(a) * ir);
    const y = Math.round(icy + Math.sin(a) * (ir * 0.72));
    pxRect(ctx, x - 1, y - 1, 3, 3, '#4a2b06');
    pxRect(ctx, x, y, 2, 2, '#f5c84c');
    if (y < icy) pxRect(ctx, x, y, 1, 1, '#fff3b0');
  }
  // 4 iconic cardinal radial prongs tipped with radiant emerald gems
  const prongs: ReadonlyArray<[number, number]> = [
    [0, -Math.round(ir * 0.72) - 4],
    [0, Math.round(ir * 0.72) + 4],
    [-ir - 5, 0],
    [ir + 5, 0],
  ];
  for (const [ox, oy] of prongs) {
    drawPixelLine(ctx, icx + Math.round(ox * 0.55), icy + Math.round(oy * 0.55), icx + ox, icy + oy, '#f5c84c', 2);
    pxRect(ctx, icx + ox - 2, icy + oy - 2, 4, 4, '#14532d');
    pxRect(ctx, icx + ox - 1, icy + oy - 1, 2, 2, '#4ade80');
    pxRect(ctx, icx + ox - 1, icy + oy - 1, 1, 1, '#dcfce7');
  }
}
