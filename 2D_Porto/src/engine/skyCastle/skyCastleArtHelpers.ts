import { TILE_SIZE } from '../sprites';

export const T = TILE_SIZE;

export function hash2(x: number, y: number): number {
  let n = (x * 374761393 + y * 668265263) | 0;
  n = (n ^ (n >>> 13)) * 1274126177;
  return (n ^ (n >>> 16)) >>> 0;
}

export function pxRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);
  if (rw <= 0 || rh <= 0) return;
  ctx.fillStyle = color;
  ctx.fillRect(rx, ry, rw, rh);
}

/** Crisp 1px Bresenham pixel line — zero anti-aliased vector strokes. */
export function drawPixelLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
  thickness = 1
): void {
  let ix0 = Math.round(x0);
  let iy0 = Math.round(y0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const dx = Math.abs(ix1 - ix0);
  const dy = Math.abs(iy1 - iy0);
  const sx = ix0 < ix1 ? 1 : -1;
  const sy = iy0 < iy1 ? 1 : -1;
  let err = dx - dy;
  const half = Math.floor(thickness / 2);
  ctx.fillStyle = color;
  while (true) {
    ctx.fillRect(ix0 - half, iy0 - half, thickness, thickness);
    if (ix0 === ix1 && iy0 === iy1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      ix0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      iy0 += sy;
    }
  }
}

/** Pure 1px integer scanline pixel-stepped filled ellipse (zero smooth vector curves). */
export function drawPixelEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string
): void {
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const irx = Math.max(1, Math.round(rx));
  const iry = Math.max(1, Math.round(ry));
  ctx.fillStyle = color;
  for (let dy = -iry; dy <= iry; dy++) {
    const t = dy / iry;
    if (t * t > 1) continue;
    const span = Math.floor(irx * Math.sqrt(1 - t * t) + 0.35);
    if (span >= 0) {
      ctx.fillRect(icx - span, icy + dy, span * 2 + 1, 1);
    }
  }
}

export function drawPixelEllipseOutlined(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill: string,
  outline: string
): void {
  drawPixelEllipse(ctx, cx, cy, rx + 1, ry + 1, outline);
  drawPixelEllipse(ctx, cx, cy, rx, ry, fill);
}

export function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  alpha = 0.28
): void {
  drawPixelEllipse(ctx, cx, cy, rx, ry, `rgba(15, 23, 42, ${alpha})`);
}

/** Crisp directional SE (bottom-right) cast drop shadow matching Zulfan's Town grounding. */
export function drawCastShadowRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  offX = 6,
  offY = 5,
  alpha = 0.25
): void {
  pxRect(ctx, x + offX, y + offY, w, h, `rgba(15, 23, 42, ${alpha})`);
}

/** Pure pixel-stepped concentric radial glow (zero gradients, 1:1 headless QA parity). */
export function drawPixelRadialGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  r: number,
  g: number,
  b: number,
  maxAlpha = 0.14,
  rings = 4
): void {
  const count = Math.max(2, rings);
  for (let i = count; i >= 1; i--) {
    const t = i / count;
    const alpha = +(maxAlpha * (1 - (t - 1 / count) * 0.72) / count * 1.45).toFixed(3);
    drawPixelEllipse(ctx, cx, cy, Math.max(1, rx * t), Math.max(1, ry * t), `rgba(${r}, ${g}, ${b}, ${alpha})`);
  }
}

/** Glowing downward-pointing Aether levitation crystal cluster embedded in cliff undersides. */
export function drawAetherCliffCrystal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  scale = 1,
  variant: 'azure' | 'amethyst' = 'azure'
): void {
  const s = scale;
  const pal =
    variant === 'azure'
      ? { out: '#10214a', deep: '#0369a1', mid: '#38bdf8', lit: '#bae6fd', tip: '#ffffff', rgb: [56, 189, 248] as const }
      : { out: '#27104a', deep: '#6d28d9', mid: '#a855f7', lit: '#e9d5ff', tip: '#fdf4ff', rgb: [168, 85, 247] as const };

  drawPixelRadialGlow(ctx, cx, topY + 12 * s, 22 * s, 16 * s, pal.rgb[0], pal.rgb[1], pal.rgb[2], 0.22, 4);

  const shards: ReadonlyArray<[number, number, number, number]> = [
    [-6 * s, -1 * s, 4 * s, 11 * s],
    [5 * s, 0, 4 * s, 10 * s],
    [0, 0, 6 * s, 17 * s],
  ];
  for (const [ox, oy, w, h] of shards) {
    const sh = Math.max(6, Math.round(h));
    const sw = Math.max(3, Math.round(w));
    const sx = Math.round(cx + ox);
    const sy = Math.round(topY + oy);
    for (let dy = 0; dy < sh; dy++) {
      const t = dy / sh;
      const hw = Math.max(0, Math.round((sw / 2) * (t < 0.25 ? 0.65 + t * 1.4 : 1 - (t - 0.25) / 0.78)));
      pxRect(ctx, sx - hw - 1, sy + dy, hw * 2 + 2, 1, pal.out);
      if (hw > 0) {
        pxRect(ctx, sx - hw, sy + dy, hw * 2, 1, dy > sh * 0.6 ? pal.deep : pal.mid);
        pxRect(ctx, sx - hw, sy + dy, Math.max(1, hw), 1, dy > sh * 0.65 ? pal.mid : pal.lit);
        if (dy > sh * 0.72) {
          pxRect(ctx, sx, sy + dy, 1, 1, pal.tip);
        }
      }
    }
  }
}

/** Ornate warm-ivory & gilded-gold viaduct bridgehead lantern with soft amber halo. */
export function drawGoldBridgeLantern(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number
): void {
  drawPixelRadialGlow(ctx, cx, baseY - 14, 15, 11, 250, 204, 21, 0.16, 3);
  drawGroundShadow(ctx, cx + 2, baseY + 1, 4, 2, 0.28);
  // Carved ivory & gold pedestal
  pxRect(ctx, cx - 3, baseY - 3, 6, 4, '#3b3228');
  pxRect(ctx, cx - 2, baseY - 2, 4, 2, '#ddd2be');
  pxRect(ctx, cx - 1, baseY - 11, 2, 9, '#f4ecdc');
  pxRect(ctx, cx - 2, baseY - 11, 4, 2, '#d49b27');
  // Glowing golden crystal lantern head
  pxRect(ctx, cx - 3, baseY - 16, 6, 5, '#4a2b06');
  pxRect(ctx, cx - 2, baseY - 15, 4, 3, '#f5c84c');
  pxRect(ctx, cx - 1, baseY - 15, 2, 2, '#fff9c4');
  // Spire cap
  pxRect(ctx, cx - 4, baseY - 17, 8, 2, '#9a6510');
  pxRect(ctx, cx - 2, baseY - 19, 4, 2, '#f5c84c');
}

/** Carved warm-ivory & gold ceremonial urn with blooming blossoms. */
export function drawGildedUrn(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number
): void {
  drawGroundShadow(ctx, cx + 2, baseY + 1, 6, 2.5, 0.28);
  // Pedestal base
  pxRect(ctx, cx - 4, baseY - 3, 8, 3, '#3b3228');
  pxRect(ctx, cx - 3, baseY - 2, 6, 2, '#d49b27');
  // Fluted ivory urn body & gold rim
  pxRect(ctx, cx - 5, baseY - 10, 10, 7, '#3b3228');
  pxRect(ctx, cx - 4, baseY - 9, 8, 5, '#ddd2be');
  pxRect(ctx, cx - 4, baseY - 9, 4, 5, '#f4ecdc');
  pxRect(ctx, cx - 5, baseY - 11, 10, 2, '#9a6510');
  pxRect(ctx, cx - 4, baseY - 11, 8, 1, '#f5c84c');
  // Overflowing royal blossom bouquet (deep rose, sapphire, cream, leaves)
  drawPixelEllipse(ctx, cx, baseY - 14, 5, 3, '#234a1c');
  drawPixelEllipse(ctx, cx, baseY - 15, 4, 3, '#468f36');
  pxRect(ctx, cx - 3, baseY - 17, 2, 2, '#f472b6');
  pxRect(ctx, cx + 1, baseY - 16, 2, 2, '#fde047');
  pxRect(ctx, cx - 1, baseY - 18, 2, 2, '#fff1f2');
}

/**
 * Pixel-stepped 3/4 hemispherical dome with dark outline, 3-level cel shading,
 * sunlit northwest highlight, and vertical meridian ribs (no anti-aliased arcs).
 */
export function drawPixelDome(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  rx: number,
  h: number,
  pal: {
    outline: string;
    dark: string;
    mid: string;
    light: string;
    highlight: string;
    rib: string;
  }
): void {
  const icx = Math.round(cx);
  const iby = Math.round(baseY);
  const irx = Math.max(4, Math.round(rx));
  const ih = Math.max(4, Math.round(h));

  // Outer 1px silhouette outline + base collar
  for (let dy = 0; dy <= ih + 1; dy++) {
    const ny = dy / (ih + 1);
    const half = Math.floor((irx + 1) * Math.sqrt(Math.max(0, 1 - ny * ny)) + 0.35);
    pxRect(ctx, icx - half, iby - dy, half * 2 + 1, 1, pal.outline);
  }

  // Interior shaded horizontal scanlines
  for (let dy = 1; dy <= ih; dy++) {
    const ny = dy / ih;
    const half = Math.floor(irx * Math.sqrt(Math.max(0, 1 - ny * ny)) + 0.25);
    if (half < 1) continue;
    const y = iby - dy;
    // Base mid fill
    pxRect(ctx, icx - half, y, half * 2 + 1, 1, pal.mid);
    // Right-side crescent shadow
    const shW = Math.max(2, Math.floor(half * 0.52));
    pxRect(ctx, icx + half - shW + 1, y, shW, 1, pal.dark);
    // Left-upper sunlit band
    const ltW = Math.max(2, Math.floor(half * 0.72));
    pxRect(ctx, icx - half, y, ltW, 1, pal.light);
    // Crisp specular glare upper-left
    if (dy > ih * 0.32 && dy < ih * 0.88 && half >= 6) {
      const gx = icx - Math.floor(half * 0.56);
      const gw = Math.max(2, Math.floor(half * 0.24));
      pxRect(ctx, gx, y, gw, 1, pal.highlight);
    }
    // Pixel-stepped curved meridian ribs
    for (const frac of [-0.52, -0.18, 0.18, 0.52]) {
      const ribX = Math.round(icx + half * frac);
      pxRect(ctx, ribX, y, 1, 1, pal.rib);
    }
  }
  // Bottom horizontal dome rim
  pxRect(ctx, icx - irx - 1, iby, irx * 2 + 3, 2, pal.outline);
  pxRect(ctx, icx - irx, iby - 1, irx * 2 + 1, 1, pal.dark);
}

/**
 * Pixel-stepped shingled conical roof for Citadel turrets & Windmill cap.
 */
export function drawPixelConicalRoof(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  halfW: number,
  h: number,
  pal: {
    outline: string;
    dark: string;
    mid: string;
    light: string;
    highlight: string;
    shingle: string;
  }
): void {
  const icx = Math.round(cx);
  const iby = Math.round(baseY);
  const ih = Math.max(6, Math.round(h));

  // Outline silhouette
  for (let dy = 0; dy <= ih + 1; dy++) {
    const t = dy / (ih + 1);
    const hw = Math.max(0, Math.round((halfW + 1) * (1 - t * 0.96)));
    pxRect(ctx, icx - hw, iby - dy, hw * 2 + 1, 1, pal.outline);
  }

  // Shaded rows with shingled pixel courses
  for (let dy = 1; dy <= ih; dy++) {
    const t = dy / ih;
    const hw = Math.max(0, Math.round(halfW * (1 - t * 0.96)));
    if (hw < 1) continue;
    const y = iby - dy;
    pxRect(ctx, icx - hw, y, hw * 2 + 1, 1, pal.mid);
    const shW = Math.max(1, Math.floor(hw * 0.55));
    pxRect(ctx, icx + hw - shW + 1, y, shW, 1, pal.dark);
    const ltW = Math.max(1, Math.floor(hw * 0.62));
    pxRect(ctx, icx - hw, y, ltW, 1, pal.light);
    if (hw >= 4) {
      pxRect(ctx, icx - Math.floor(hw * 0.58), y, Math.max(1, Math.floor(hw * 0.2)), 1, pal.highlight);
    }
    // Shingle courses every 4px
    if (dy % 4 === 0 && hw >= 3) {
      for (let sx = -hw + 1; sx < hw; sx += 3) {
        pxRect(ctx, icx + sx, y, 2, 1, pal.shingle);
      }
    }
  }
  // Eave lip shadow
  pxRect(ctx, icx - halfW - 1, iby, halfW * 2 + 3, 2, pal.outline);
  pxRect(ctx, icx - halfW, iby + 2, halfW * 2 + 1, 2, 'rgba(15, 23, 42, 0.34)');
}

/** Recessed 3-layer pixel-stepped Gothic/Romanesque arched doorway. */
export function drawPixelArchDoor(
  ctx: CanvasRenderingContext2D,
  cx: number,
  bottomY: number,
  halfW: number,
  h: number,
  frameCol: string,
  trimCol: string,
  innerCol: string,
  woodCol = '#5c3317'
): void {
  const icx = Math.round(cx);
  const iby = Math.round(bottomY);
  const archR = halfW;
  const rectH = Math.max(4, h - archR);

  // Outer stone surround
  pxRect(ctx, icx - halfW - 2, iby - rectH, (halfW + 2) * 2, rectH, frameCol);
  drawPixelEllipse(ctx, icx, iby - rectH, halfW + 2, archR + 2, frameCol);
  // Highlight inner bevel
  pxRect(ctx, icx - halfW - 1, iby - rectH, (halfW + 1) * 2, rectH, trimCol);
  drawPixelEllipse(ctx, icx, iby - rectH, halfW + 1, archR + 1, trimCol);
  // Deep doorway recess
  pxRect(ctx, icx - halfW, iby - rectH, halfW * 2, rectH, innerCol);
  drawPixelEllipse(ctx, icx, iby - rectH, halfW, archR, innerCol);
  // Double carved wood doors inside recess
  pxRect(ctx, icx - halfW + 1, iby - rectH + 1, halfW * 2 - 2, rectH - 1, woodCol);
  pxRect(ctx, icx, iby - rectH, 1, rectH, innerCol);
  // Brass door handles
  pxRect(ctx, icx - 2, iby - Math.floor(rectH * 0.45), 1, 2, '#fbbf24');
  pxRect(ctx, icx + 2, iby - Math.floor(rectH * 0.45), 1, 2, '#fbbf24');
}

/** Sunlit pixel-stepped cumulus cloud cluster (zero smooth vector blur). */
export function drawCumulusCloud(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1,
  softUnder = '#93c5fd'
): void {
  const s = scale;
  const puffs: ReadonlyArray<[number, number, number, number]> = [
    [-22 * s, 4 * s, 16 * s, 11 * s],
    [22 * s, 5 * s, 15 * s, 10 * s],
    [-9 * s, -4 * s, 18 * s, 14 * s],
    [10 * s, -2 * s, 17 * s, 13 * s],
    [0, 6 * s, 26 * s, 11 * s],
  ];
  for (const [ox, oy, rx, ry] of puffs) {
    drawPixelEllipse(ctx, cx + ox, cy + oy + 4 * s, rx, ry, softUnder);
  }
  for (const [ox, oy, rx, ry] of puffs) {
    drawPixelEllipse(ctx, cx + ox, cy + oy + 1.5 * s, rx, ry * 0.92, '#dbeafe');
  }
  for (const [ox, oy, rx, ry] of puffs) {
    drawPixelEllipse(ctx, cx + ox, cy + oy - 1 * s, rx * 0.92, ry * 0.82, '#ffffff');
  }
}

/**
 * Massive multi-lobed pixel-stepped cumulus cloud bank framing archipelago
 * corners, bottom horizon, and waterfall drop-offs (4-tone cel shading).
 */
export function drawCumulusBank(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  seed = 1
): void {
  const lobes = Math.max(4, Math.round(w / 46));
  const pts: Array<[number, number, number, number]> = [];
  for (let i = 0; i < lobes; i++) {
    const t = lobes === 1 ? 0.5 : i / (lobes - 1);
    const ox = Math.round((t - 0.5) * w * 0.78);
    const arch = Math.sin(t * Math.PI);
    const jitter = ((hash2(seed + i * 7, i * 13) % 15) - 7);
    const oy = Math.round((1 - arch) * h * 0.28 + jitter * 0.6);
    const rx = Math.round((w / lobes) * 0.82 + 12);
    const ry = Math.round(h * (0.42 + arch * 0.22));
    pts.push([ox, oy, rx, ry]);
  }
  for (const [ox, oy, rx, ry] of pts) {
    drawPixelEllipse(ctx, cx + ox, cy + oy + Math.round(h * 0.14), rx + 2, ry, '#7cb6f2');
  }
  for (const [ox, oy, rx, ry] of pts) {
    drawPixelEllipse(ctx, cx + ox, cy + oy + Math.round(h * 0.06), rx, ry * 0.95, '#b8deff');
  }
  for (const [ox, oy, rx, ry] of pts) {
    drawPixelEllipse(ctx, cx + ox - 1, cy + oy, rx * 0.93, ry * 0.86, '#eef8ff');
  }
  for (const [ox, oy, rx, ry] of pts) {
    drawPixelEllipse(ctx, cx + ox - 3, cy + oy - Math.round(ry * 0.22), rx * 0.74, ry * 0.62, '#ffffff');
  }
}

/** Lush asymmetrical inward-leaning 3/4 cherry-blossom sakura tree with warm marble shadow. */
export function drawSakuraTree(ctx: CanvasRenderingContext2D, tileX: number, tileY: number): void {
  const cx = tileX * T + T;
  const baseY = tileY * T + T * 2 - 2;
  const lean = tileX < 40 ? 1 : -1;

  // Directional SE cast shadow over warm ivory marble
  drawGroundShadow(ctx, cx + 9 + lean * 2, baseY + 3, 27, 11, 0.26);

  // Drifting fallen sakura petals scattered toward the fountain
  for (const [pxOff, pyOff] of [
    [-19, 3], [-10, 6], [13 * lean, 4], [21 * lean, 0], [5 * lean, 7], [-4, 8], [16, 2],
  ]) {
    pxRect(ctx, cx + pxOff, baseY + pyOff, 2, 1, '#db2777');
    pxRect(ctx, cx + pxOff + 1, baseY + pyOff + 1, 1, 1, '#fbcfe8');
  }

  // Exposed dark roots & curved gnarled bark trunk leaning gracefully inward
  pxRect(ctx, cx - 11, baseY - 4, 6, 4, '#381d14');
  pxRect(ctx, cx + 6, baseY - 3, 6, 3, '#381d14');
  pxRect(ctx, cx - 6, baseY - 11, 12, 11, '#381d14');
  pxRect(ctx, cx - 5, baseY - 11, 9, 10, '#5e3322');
  pxRect(ctx, cx - 4, baseY - 11, 4, 9, '#854b30');
  // Curved upper trunk & asymmetric reaching side boughs
  drawPixelLine(ctx, cx, baseY - 10, cx + lean * 4, baseY - 22, '#381d14', 9);
  drawPixelLine(ctx, cx - 1, baseY - 10, cx + lean * 3, baseY - 22, '#5e3322', 6);
  drawPixelLine(ctx, cx + lean * 2, baseY - 16, cx + lean * 17, baseY - 23, '#381d14', 5);
  drawPixelLine(ctx, cx + lean * 2, baseY - 16, cx + lean * 16, baseY - 23, '#72402b', 3);
  drawPixelLine(ctx, cx + lean * 1, baseY - 18, cx - lean * 14, baseY - 26, '#381d14', 4);
  drawPixelLine(ctx, cx + lean * 1, baseY - 18, cx - lean * 13, baseY - 26, '#72402b', 2);

  // Irregular 4-tier asymmetrical blossom canopy (visible bark pockets + 4-tone cel shading)
  const clusters: ReadonlyArray<[number, number, number, number]> = [
    [-lean * 14, -27, 13, 10], // wind-swept upper-outer bough
    [lean * 17, -21, 12, 9],   // gracefully drooping inward limb
    [lean * 8, -32, 15, 11],   // tall leaning crown tier
    [-lean * 5, -36, 13, 10],  // staggered back crest
    [lean * 1, -24, 14, 9],    // center mid-bough
    [-lean * 11, -18, 10, 8],  // tucked lower-outer puff
    [lean * 12, -16, 10, 7],   // lower inward cascade
    [lean * 4, -40, 11, 8],    // airy sunlit peak
  ];
  for (const [ox, oy, rx, ry] of clusters) {
    drawPixelEllipse(ctx, cx + ox, baseY + oy, rx + 1, ry + 1, '#4D1E3B');
  }
  for (const [ox, oy, rx, ry] of clusters) {
    drawPixelEllipse(ctx, cx + ox, baseY + oy + 1, rx, Math.max(4, ry - 1), '#7a1945');
  }
  for (const [ox, oy, rx, ry] of clusters) {
    drawPixelEllipse(ctx, cx + ox - 1, baseY + oy - 1, Math.max(5, Math.round(rx * 0.88)), Math.max(4, Math.round(ry * 0.82)), '#db2777');
  }
  for (const [ox, oy, rx, ry] of clusters) {
    drawPixelEllipse(ctx, cx + ox - 1, baseY + oy - 2, Math.max(4, Math.round(rx * 0.68)), Math.max(3, Math.round(ry * 0.58)), '#f9a8d4');
  }
  for (const [ox, oy] of [
    [-lean * 13, -30], [lean * 15, -24], [lean * 7, -35],
    [-lean * 5, -38], [lean * 3, -42], [lean * 1, -26],
  ]) {
    pxRect(ctx, cx + ox, baseY + oy, 3, 2, '#fff1f2');
  }
}

/** Asymmetric 8-cluster true pixel-art RPG oak canopy with razor-sharp 1px #133118 outline. */
export function drawOakTree(ctx: CanvasRenderingContext2D, tileX: number, tileY: number): void {
  const cx = tileX * T + T;
  const baseY = tileY * T + T * 2 - 2;
  const lean = tileX % 2 === 0 ? 1 : -1;
  drawGroundShadow(ctx, cx + 6, baseY + 2, 22, 9, 0.28);

  // Scattered fallen forest leaves around base roots
  for (const [lx, ly] of [[-13, 2], [11, 4], [-5, 5], [15, 1]]) {
    pxRect(ctx, cx + lx, baseY + ly, 2, 1, '#2e722e');
    pxRect(ctx, cx + lx + 1, baseY + ly + 1, 1, 1, '#88d45b');
  }

  // Gnarled oak trunk with exposed roots & forked limb joints
  pxRect(ctx, cx - 10, baseY - 3, 5, 3, '#29150b');
  pxRect(ctx, cx + 5, baseY - 3, 5, 3, '#29150b');
  pxRect(ctx, cx - 5, baseY - 14, 10, 14, '#29150b');
  pxRect(ctx, cx - 4, baseY - 14, 8, 13, '#5c3317');
  pxRect(ctx, cx - 3, baseY - 14, 3, 12, '#854b30');
  drawPixelLine(ctx, cx, baseY - 13, cx + lean * 11, baseY - 21, '#29150b', 4);
  drawPixelLine(ctx, cx, baseY - 13, cx - lean * 10, baseY - 22, '#29150b', 4);

  const lobes: ReadonlyArray<[number, number, number, number]> = [
    [-lean * 13, -23, 11, 8],
    [lean * 14, -20, 11, 8],
    [lean * 6, -30, 14, 10],
    [-lean * 7, -33, 12, 9],
    [lean * 1, -22, 13, 9],
    [-lean * 11, -16, 10, 7],
    [lean * 11, -15, 10, 7],
    [lean * 2, -37, 10, 7],
  ];
  for (const [ox, oy, rx, ry] of lobes) {
    drawPixelEllipse(ctx, cx + ox, baseY + oy, rx + 1, ry + 1, '#133118');
  }
  for (const [ox, oy, rx, ry] of lobes) {
    drawPixelEllipse(ctx, cx + ox, baseY + oy + 1, rx, Math.max(4, ry - 1), '#1d4d23');
  }
  for (const [ox, oy, rx, ry] of lobes) {
    drawPixelEllipse(ctx, cx + ox - 1, baseY + oy - 1, Math.max(5, Math.round(rx * 0.88)), Math.max(4, Math.round(ry * 0.82)), '#2e722e');
  }
  for (const [ox, oy, rx, ry] of lobes) {
    drawPixelEllipse(ctx, cx + ox - 1, baseY + oy - 2, Math.max(4, Math.round(rx * 0.68)), Math.max(3, Math.round(ry * 0.58)), '#50a13a');
  }
  for (const [ox, oy, rx, ry] of lobes) {
    drawPixelEllipse(ctx, cx + ox - 2, baseY + oy - 4, Math.max(3, Math.round(rx * 0.42)), Math.max(2, Math.round(ry * 0.36)), '#88d45b');
  }
  for (const [ox, oy] of [[-lean * 12, -26], [lean * 12, -23], [lean * 5, -34], [-lean * 7, -36], [lean * 1, -40]]) {
    pxRect(ctx, cx + ox, baseY + oy, 3, 2, '#a8e271');
  }
}

/** Asymmetric 8-cluster true pixel-art golden sanctuary tree with 1px #3b1c07 bronze-umber outline. */
export function drawGoldenSanctuaryTree(
  ctx: CanvasRenderingContext2D,
  tileX: number,
  tileY: number
): void {
  const cx = tileX * T + T;
  const baseY = tileY * T + T * 2 - 2;
  const lean = tileX % 2 === 0 ? 1 : -1;
  drawGroundShadow(ctx, cx + 6, baseY + 2, 22, 9, 0.28);

  // Subtle fallen golden blossoms on grass around trunk
  for (const [lx, ly] of [[-12, 2], [9, 4], [-5, 5], [14, 1]]) {
    pxRect(ctx, cx + lx, baseY + ly, 2, 1, '#b87314');
    pxRect(ctx, cx + lx + 1, baseY + ly + 1, 1, 1, '#fff3b0');
  }

  pxRect(ctx, cx - 9, baseY - 3, 5, 3, '#29150b');
  pxRect(ctx, cx + 5, baseY - 3, 5, 3, '#29150b');
  pxRect(ctx, cx - 5, baseY - 14, 10, 14, '#29150b');
  pxRect(ctx, cx - 4, baseY - 14, 8, 13, '#5c3310');
  pxRect(ctx, cx - 3, baseY - 14, 3, 12, '#854b30');
  drawPixelLine(ctx, cx, baseY - 13, cx + lean * 11, baseY - 21, '#29150b', 4);
  drawPixelLine(ctx, cx, baseY - 13, cx - lean * 10, baseY - 22, '#29150b', 4);

  const lobes: ReadonlyArray<[number, number, number, number]> = [
    [-lean * 13, -23, 11, 8],
    [lean * 14, -20, 11, 8],
    [lean * 6, -30, 14, 10],
    [-lean * 7, -33, 12, 9],
    [lean * 1, -22, 13, 9],
    [-lean * 11, -16, 10, 7],
    [lean * 11, -15, 10, 7],
    [lean * 2, -37, 10, 7],
  ];
  for (const [ox, oy, rx, ry] of lobes) {
    drawPixelEllipse(ctx, cx + ox, baseY + oy, rx + 1, ry + 1, '#3b1c07');
  }
  for (const [ox, oy, rx, ry] of lobes) {
    drawPixelEllipse(ctx, cx + ox, baseY + oy + 1, rx, Math.max(4, ry - 1), '#7c440a');
  }
  for (const [ox, oy, rx, ry] of lobes) {
    drawPixelEllipse(ctx, cx + ox - 1, baseY + oy - 1, Math.max(5, Math.round(rx * 0.88)), Math.max(4, Math.round(ry * 0.82)), '#b87314');
  }
  for (const [ox, oy, rx, ry] of lobes) {
    drawPixelEllipse(ctx, cx + ox - 1, baseY + oy - 2, Math.max(4, Math.round(rx * 0.68)), Math.max(3, Math.round(ry * 0.58)), '#e5a922');
  }
  for (const [ox, oy, rx, ry] of lobes) {
    drawPixelEllipse(ctx, cx + ox - 2, baseY + oy - 4, Math.max(3, Math.round(rx * 0.42)), Math.max(2, Math.round(ry * 0.36)), '#fde047');
  }
  for (const [ox, oy] of [[-lean * 12, -26], [lean * 12, -23], [lean * 5, -34], [-lean * 7, -36], [lean * 1, -40]]) {
    pxRect(ctx, cx + ox, baseY + oy, 3, 2, '#fff3b0');
  }
}

/** Layered conical alpine evergreen pine tree for Sky Castle cliff rims. */
export function drawPineTree(ctx: CanvasRenderingContext2D, tileX: number, tileY: number): void {
  const cx = tileX * T + T;
  const baseY = tileY * T + T * 2 - 2;
  drawGroundShadow(ctx, cx + 5, baseY + 2, 16, 7, 0.28);

  pxRect(ctx, cx - 3, baseY - 10, 6, 10, '#29150b');
  pxRect(ctx, cx - 2, baseY - 10, 4, 9, '#5c3317');

  const tiers: ReadonlyArray<[number, number, number]> = [
    [baseY - 9, 18, 15],
    [baseY - 21, 15, 14],
    [baseY - 32, 11, 13],
    [baseY - 41, 7, 10],
  ];
  for (const [ty, hw, th] of tiers) {
    for (let dy = 0; dy <= th; dy++) {
      const w = Math.max(1, Math.round(hw * (1 - dy / (th + 1))));
      const ry = ty - dy;
      pxRect(ctx, cx - w - 1, ry, w * 2 + 2, 1, '#123426');
      pxRect(ctx, cx - w, ry, w * 2, 1, '#1f593f');
      pxRect(ctx, cx - w, ry, Math.max(1, Math.round(w * 1.15)), 1, '#348058');
      if (dy > th * 0.25 && w >= 3) {
        pxRect(ctx, cx - Math.floor(w * 0.65), ry, Math.max(2, Math.floor(w * 0.4)), 1, '#64b379');
      }
    }
  }
}

/** Lush 1x1 scalloped flowering shrub with subtle SE ground shadow. */
export function drawFloweringBush(
  ctx: CanvasRenderingContext2D,
  tileX: number,
  tileY: number,
  seed = 0
): void {
  const cx = tileX * T + 8;
  const by = tileY * T + 13;
  drawGroundShadow(ctx, cx + 3, by + 1, 8, 3, 0.25);
  drawPixelEllipse(ctx, cx, by - 4, 8, 6, '#1a4520');
  drawPixelEllipse(ctx, cx - 3, by - 5, 5, 5, '#1a4520');
  drawPixelEllipse(ctx, cx + 3, by - 5, 5, 5, '#1a4520');
  drawPixelEllipse(ctx, cx, by - 4, 7, 5, '#337a32');
  drawPixelEllipse(ctx, cx - 2, by - 6, 5, 4, '#64b046');
  drawPixelEllipse(ctx, cx + 3, by - 5, 4, 3, '#468f36');
  const petals = ['#fbcfe8', '#fef08a', '#bae6fd', '#ffffff'];
  pxRect(ctx, cx - 3, by - 6, 2, 2, petals[seed % petals.length]);
  pxRect(ctx, cx + 2, by - 4, 2, 2, petals[(seed + 1) % petals.length]);
  pxRect(ctx, cx - 1, by - 3, 1, 1, '#ffffff');
}

/** Craggy 1x1 mossy limestone boulder with SE ground shadow. */
export function drawMossyBoulder(
  ctx: CanvasRenderingContext2D,
  tileX: number,
  tileY: number,
  seed = 0
): void {
  const cx = tileX * T + 8;
  const by = tileY * T + 13;
  drawGroundShadow(ctx, cx + 3, by + 1, 8, 3, 0.27);
  const wShift = seed % 2;
  drawPixelEllipse(ctx, cx, by - 4, 7 + wShift, 5, '#241409');
  drawPixelEllipse(ctx, cx, by - 4, 6 + wShift, 4, '#64748b');
  drawPixelEllipse(ctx, cx - 1, by - 5, 5, 3, '#94a3b8');
  pxRect(ctx, cx - 4, by - 7, 4, 2, '#cbd5e1');
  pxRect(ctx, cx - 4, by - 8, 6, 2, '#4a8f38');
  pxRect(ctx, cx - 3, by - 8, 4, 1, '#78c452');
  pxRect(ctx, cx + 1, by - 7, 2, 2, '#4a8f38');
}

/** Royal silk-domed 2x2 sovereign market pavilion (Crystal Plaza). */
export function drawMarketBooth(
  ctx: CanvasRenderingContext2D,
  tileX: number,
  tileY: number,
  variant: 'red' | 'blue'
): void {
  const x = tileX * T;
  const y = tileY * T;
  const cx = x + 16;
  const domeDark = variant === 'red' ? '#5b1224' : '#0f1738';
  const domeMain = variant === 'red' ? '#9c213d' : '#1d387d';
  const domeLit = variant === 'red' ? '#be123c' : '#2563eb';
  const drapeCol = variant === 'red' ? '#7e1931' : '#172b69';
  const cream = '#f6efe1';

  // Directional SE ground shadow
  drawCastShadowRect(ctx, x + 1, y + 18, 30, 14, 6, 5, 0.28);

  // Warm-ivory & gilded stepped marble dais plinth (2x2 footprint)
  pxRect(ctx, x, y + 26, 32, 6, '#3b3228');
  pxRect(ctx, x + 1, y + 26, 30, 4, '#ddd2be');
  pxRect(ctx, x + 1, y + 25, 30, 2, '#f4ecdc');
  pxRect(ctx, x + 1, y + 25, 30, 1, '#f5c84c');

  // Mahogany counter draped with royal velvet skirt & golden fringe trim
  pxRect(ctx, x + 2, y + 16, 28, 11, '#29150b');
  pxRect(ctx, x + 3, y + 17, 26, 9, '#63341b');
  pxRect(ctx, x + 4, y + 17, 24, 3, '#b06d38');
  pxRect(ctx, x + 4, y + 20, 24, 5, drapeCol);
  pxRect(ctx, x + 4, y + 20, 24, 1, '#f5c84c');
  pxRect(ctx, x + 5, y + 24, 22, 1, '#d49b27');
  // Sharp royal market wares (azure elixir flask, gilded silk scroll, faceted amethyst)
  pxRect(ctx, x + 6, y + 16, 4, 3, '#0f1738');
  pxRect(ctx, x + 7, y + 16, 2, 2, '#38bdf8');
  pxRect(ctx, x + 13, y + 16, 6, 3, '#4a2b06');
  pxRect(ctx, x + 14, y + 17, 4, 1, '#fef08a');
  pxRect(ctx, x + 22, y + 16, 4, 3, '#3b0764');
  pxRect(ctx, x + 23, y + 16, 2, 2, '#c084fc');

  // Fluted warm-ivory & gold corner columns (4px wide)
  for (const colX of [x + 3, x + 25]) {
    pxRect(ctx, colX, y + 6, 4, 19, '#3b3228');
    pxRect(ctx, colX + 1, y + 6, 2, 19, '#ddd2be');
    pxRect(ctx, colX + 1, y + 6, 1, 19, '#fffdf5');
    pxRect(ctx, colX - 1, y + 5, 6, 2, '#9a6510');
    pxRect(ctx, colX, y + 5, 4, 1, '#f5c84c');
  }
  // Twin warm-amber hanging corner lanterns under scalloped eaves
  for (const lx of [x + 7, x + 22]) {
    pxRect(ctx, lx + 1, y + 9, 1, 2, '#4a2b06');
    pxRect(ctx, lx, y + 11, 3, 4, '#4a2b06');
    pxRect(ctx, lx + 1, y + 12, 1, 2, '#fef08a');
  }
  // Eave shadow under scalloped valance
  pxRect(ctx, x + 2, y + 8, 28, 3, 'rgba(15, 23, 42, 0.34)');

  // Scalloped velvet-cream-gold valance skirt with gilded double cornice trim
  pxRect(ctx, x, y + 3, 32, 7, '#3b3228');
  pxRect(ctx, x, y + 3, 32, 2, '#d49b27');
  pxRect(ctx, x + 1, y + 3, 30, 1, '#fff3b0');
  for (let i = 0; i < 8; i++) {
    const sx = x + i * 4;
    pxRect(ctx, sx, y + 5, 4, 4, i % 2 === 0 ? domeMain : cream);
    pxRect(ctx, sx + 1, y + 8, 2, 1, '#f5c84c');
  }

  // Enriched billowing pixel-stepped silk dome canopy with golden seam ribs
  const domeBase = y + 3;
  const domeH = 16;
  for (let dy = 0; dy <= domeH; dy++) {
    const t = dy / domeH;
    const hw = Math.max(1, Math.round(16 * Math.sqrt(Math.max(0, 1 - t * t))));
    const ry = domeBase - dy;
    pxRect(ctx, cx - hw - 1, ry, hw * 2 + 2, 1, domeDark);
    for (let sx = -hw; sx <= hw; sx++) {
      const bandF = ((sx + hw) / Math.max(1, hw * 2)) * 5;
      const band = Math.floor(bandF);
      const nearSeam = Math.abs(bandF - Math.round(bandF)) < 0.08 && Math.abs(sx) < hw - 1;
      const col = nearSeam
        ? '#f5c84c'
        : band % 2 === 0
          ? sx < 0
            ? domeLit
            : domeMain
          : sx < 0
            ? '#fffdf5'
            : cream;
      pxRect(ctx, cx + sx, ry, 1, 1, col);
    }
  }
  // Tiered burnished gold finial orb & fluttering royal swallowtail pennant
  pxRect(ctx, cx - 3, domeBase - domeH - 2, 6, 3, '#4a2b06');
  pxRect(ctx, cx - 2, domeBase - domeH - 1, 4, 2, '#f5c84c');
  pxRect(ctx, cx - 1, domeBase - domeH - 4, 3, 2, '#fff3b0');
  pxRect(ctx, cx, domeBase - domeH - 10, 1, 6, '#4a2b06');
  pxRect(ctx, cx + 1, domeBase - domeH - 10, 6, 3, domeLit);
  pxRect(ctx, cx + 2, domeBase - domeH - 9, 4, 1, '#f5c84c');
}

/** Faceted amethyst crystal cluster (Observatory & Sky Chapel). */
export function drawAmethystCluster(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  scale = 1
): void {
  const s = scale;
  drawGroundShadow(ctx, cx + 3, baseY + 2, 8 * s, 3.5 * s, 0.30);

  const shards: ReadonlyArray<[number, number, number, number]> = [
    [-5 * s, 0, 4 * s, 10 * s],
    [4 * s, 1, 4 * s, 9 * s],
    [0, 1, 5 * s, 15 * s],
  ];
  for (const [ox, oy, w, h] of shards) {
    const sx = Math.round(cx + ox - w / 2);
    const sy = Math.round(baseY + oy - h);
    const sw = Math.max(3, Math.round(w));
    const sh = Math.max(6, Math.round(h));
    // Outline
    pxRect(ctx, sx - 1, sy + 1, sw + 2, sh, '#2e1065');
    pxRect(ctx, sx, sy, sw, 2, '#2e1065');
    // Body
    pxRect(ctx, sx, sy + 2, sw, sh - 2, '#9333ea');
    pxRect(ctx, sx + Math.floor(sw / 2), sy + 2, Math.ceil(sw / 2), sh - 2, '#6b21a8');
    // Crisp sunlit lavender highlight
    pxRect(ctx, sx, sy + 2, Math.max(1, Math.floor(sw * 0.45)), sh - 4, '#d8b4fe');
    pxRect(ctx, sx + 1, sy + 1, Math.max(1, sw - 2), 2, '#f3e8ff');
  }
}

export function drawMarbleBench(ctx: CanvasRenderingContext2D, tileX: number, tileY: number): void {
  const x = tileX * T;
  const y = tileY * T;
  drawCastShadowRect(ctx, x + 2, y + 6, 28, 8, 4, 3, 0.26);
  pxRect(ctx, x + 2, y + 4, 28, 9, '#3b3228');
  pxRect(ctx, x + 3, y + 5, 26, 4, '#f4ecdc');
  pxRect(ctx, x + 3, y + 9, 26, 2, '#d6c8b0');
  // Gilded end trim brackets & warm ivory legs
  pxRect(ctx, x + 3, y + 5, 2, 6, '#d49b27');
  pxRect(ctx, x + 27, y + 5, 2, 6, '#d49b27');
  pxRect(ctx, x + 5, y + 11, 3, 3, '#9a6510');
  pxRect(ctx, x + 24, y + 11, 3, 3, '#9a6510');
  pxRect(ctx, x + 5, y + 5, 22, 1, '#fffdf5');
}

export function drawStoneLamp(ctx: CanvasRenderingContext2D, tileX: number, tileY: number): void {
  const cx = tileX * T + 8;
  const by = tileY * T + 14;
  drawPixelRadialGlow(ctx, cx, by - 15, 20, 14, 250, 204, 21, 0.14, 3);
  drawGroundShadow(ctx, cx + 3, by + 2, 6, 2.5, 0.30);
  pxRect(ctx, cx - 3, by - 3, 6, 4, '#3b3228');
  pxRect(ctx, cx - 2, by - 12, 4, 10, '#ddd2be');
  pxRect(ctx, cx - 2, by - 12, 2, 10, '#f4ecdc');
  pxRect(ctx, cx - 3, by - 12, 6, 1, '#d49b27');
  // Lantern housing
  pxRect(ctx, cx - 4, by - 18, 8, 7, '#4a2b06');
  pxRect(ctx, cx - 3, by - 17, 6, 5, '#f5c84c');
  pxRect(ctx, cx - 2, by - 16, 4, 3, '#fff9c4');
  // Gilded sapphire cap
  pxRect(ctx, cx - 5, by - 20, 10, 2, '#172b69');
  pxRect(ctx, cx - 2, by - 22, 4, 2, '#f5c84c');
}

/** Tall ornate carved marble sanctuary lantern with golden flame & radial glow (Sacred Courtyard). */
export function drawTallSanctuaryLantern(
  ctx: CanvasRenderingContext2D,
  tileX: number,
  tileY: number
): void {
  const cx = tileX * T + 8;
  const by = tileY * T + 14;
  drawPixelRadialGlow(ctx, cx, by - 24, 26, 18, 250, 204, 21, 0.24, 4);
  drawGroundShadow(ctx, cx + 4, by + 2, 8, 3, 0.30);
  // Carved octagonal warm-ivory & gold pedestal base
  pxRect(ctx, cx - 6, by - 4, 12, 5, '#3b3228');
  pxRect(ctx, cx - 5, by - 3, 10, 3, '#ddd2be');
  pxRect(ctx, cx - 5, by - 3, 4, 3, '#f4ecdc');
  pxRect(ctx, cx - 4, by - 6, 8, 2, '#d49b27');
  // Tall fluted warm-ivory marble column (~20 px)
  pxRect(ctx, cx - 3, by - 22, 6, 16, '#3b3228');
  pxRect(ctx, cx - 2, by - 22, 4, 16, '#f4ecdc');
  pxRect(ctx, cx, by - 22, 2, 16, '#c4b69e');
  pxRect(ctx, cx - 4, by - 22, 8, 2, '#f5c84c');
  // Gilded scrolled crown & blazing golden sanctuary flame
  pxRect(ctx, cx - 5, by - 28, 10, 6, '#4a2b06');
  pxRect(ctx, cx - 4, by - 27, 8, 4, '#f5c84c');
  pxRect(ctx, cx - 2, by - 28, 4, 5, '#fff9c4');
  pxRect(ctx, cx - 1, by - 30, 2, 3, '#ffffff');
  // Deep royal-sapphire spire cap
  pxRect(ctx, cx - 5, by - 31, 10, 2, '#172b69');
  pxRect(ctx, cx - 2, by - 33, 4, 2, '#f5c84c');
}

/** Amethyst crystal cluster seated cleanly atop a carved warm-ivory marble plinth (for cobblestone plazas). */
export function drawPedestalAmethyst(
  ctx: CanvasRenderingContext2D,
  tileX: number,
  tileY: number
): void {
  const cx = tileX * T + 8;
  const by = tileY * T + 14;
  drawGroundShadow(ctx, cx + 3, by + 2, 8, 3, 0.28);
  pxRect(ctx, cx - 6, by - 4, 12, 5, '#3b3228');
  pxRect(ctx, cx - 5, by - 3, 10, 3, '#f4ecdc');
  pxRect(ctx, cx - 6, by - 5, 12, 1, '#f5c84c');
  drawAmethystCluster(ctx, cx, by - 4, 0.98);
}

export function drawSkyBanner(
  ctx: CanvasRenderingContext2D,
  tileX: number,
  tileY: number,
  color: 'blue' | 'gold'
): void {
  const cx = tileX * T + 8;
  const by = tileY * T + 14;
  drawGroundShadow(ctx, cx, by + 1, 4, 2, 0.25);
  pxRect(ctx, cx - 2, by - 2, 4, 3, '#475569');
  pxRect(ctx, cx - 1, by - 22, 2, 21, '#e2e8f0');
  pxRect(ctx, cx - 2, by - 24, 4, 2, '#fbbf24');
  // Fluttering pennant
  const main = color === 'blue' ? '#2563eb' : '#d97706';
  const hi = color === 'blue' ? '#60a5fa' : '#fde047';
  pxRect(ctx, cx + 1, by - 22, 10, 7, '#172554');
  pxRect(ctx, cx + 1, by - 21, 9, 5, main);
  pxRect(ctx, cx + 2, by - 20, 6, 2, hi);
  pxRect(ctx, cx + 10, by - 20, 3, 3, main);
}

export function drawBarrel(ctx: CanvasRenderingContext2D, tileX: number, tileY: number): void {
  const x = tileX * T + 3;
  const y = tileY * T + 3;
  drawGroundShadow(ctx, x + 7, y + 12, 7, 3.5, 0.30);
  pxRect(ctx, x, y, 10, 12, '#29150b');
  pxRect(ctx, x + 1, y + 1, 8, 10, '#92400e');
  pxRect(ctx, x + 2, y + 1, 3, 9, '#b45309');
  pxRect(ctx, x + 1, y + 3, 8, 2, '#475569');
  pxRect(ctx, x + 1, y + 8, 8, 2, '#475569');
  pxRect(ctx, x + 2, y + 1, 6, 2, '#d97706');
}

export function drawSpyglass(ctx: CanvasRenderingContext2D, tileX: number, tileY: number): void {
  const cx = tileX * T + 8;
  const by = tileY * T + 13;
  drawGroundShadow(ctx, cx, by + 1, 5, 2, 0.25);
  pxRect(ctx, cx - 3, by - 2, 6, 3, '#475569');
  pxRect(ctx, cx - 1, by - 10, 2, 9, '#92400e');
  // Angled brass telescope tube
  drawPixelLine(ctx, cx - 5, by - 12, cx + 6, by - 15, '#78350f', 4);
  drawPixelLine(ctx, cx - 5, by - 12, cx + 6, by - 15, '#fbbf24', 2);
  pxRect(ctx, cx - 6, by - 13, 2, 3, '#38bdf8');
}

export function drawWoodenSign(ctx: CanvasRenderingContext2D, tileX: number, tileY: number): void {
  const x = tileX * T + 2;
  const y = tileY * T + 2;
  drawGroundShadow(ctx, x + 6, y + 12, 5, 2, 0.25);
  pxRect(ctx, x + 5, y + 7, 2, 6, '#5c3317');
  pxRect(ctx, x, y, 12, 8, '#3b2016');
  pxRect(ctx, x + 1, y + 1, 10, 6, '#b4713c');
  pxRect(ctx, x + 2, y + 2, 8, 1, '#fef3c7');
  pxRect(ctx, x + 2, y + 4, 6, 1, '#fde68a');
}

/** Crisp 1px multi-arrow directional wooden signpost for West Archipelago Crossroads (13, 38). */
export function drawCrossroadsSignpost(ctx: CanvasRenderingContext2D, tileX: number, tileY: number): void {
  const cx = tileX * T + 8;
  const by = tileY * T + 14;
  drawGroundShadow(ctx, cx + 1, by + 1, 6, 2.5, 0.28);
  // Dark oak vertical post & stone collar + tiny brass finial
  pxRect(ctx, cx - 2, by - 14, 4, 15, '#29150b');
  pxRect(ctx, cx - 1, by - 13, 2, 13, '#8a5022');
  pxRect(ctx, cx - 1, by - 13, 1, 12, '#c88a4b');
  pxRect(ctx, cx - 2, by - 15, 4, 2, '#f5c84c');
  // Upper arm pointing left/west & north cue
  pxRect(ctx, cx - 8, by - 12, 11, 5, '#29150b');
  pxRect(ctx, cx - 7, by - 11, 9, 3, '#b4713c');
  pxRect(ctx, cx - 9, by - 10, 2, 2, '#fde047');
  pxRect(ctx, cx - 5, by - 10, 6, 1, '#fef3c7');
  // Lower arm pointing right/east & south cue
  pxRect(ctx, cx - 2, by - 7, 10, 5, '#29150b');
  pxRect(ctx, cx - 1, by - 6, 8, 3, '#a1622e');
  pxRect(ctx, cx + 6, by - 6, 2, 2, '#38bdf8');
  pxRect(ctx, cx, by - 5, 5, 1, '#fde68a');
}

export function drawWoodenBench(ctx: CanvasRenderingContext2D, tileX: number, tileY: number): void {
  const x = tileX * T + 1;
  const y = tileY * T + 4;
  drawCastShadowRect(ctx, x + 1, y + 5, 13, 6, 2, 2, 0.24);
  pxRect(ctx, x, y, 14, 9, '#29150b');
  pxRect(ctx, x + 1, y + 1, 12, 3, '#a1622e');
  pxRect(ctx, x + 1, y + 1, 12, 1, '#d99b66');
  pxRect(ctx, x + 1, y + 5, 12, 3, '#854b23');
  pxRect(ctx, x + 2, y + 9, 2, 2, '#451a03');
  pxRect(ctx, x + 10, y + 9, 2, 2, '#451a03');
}

export function drawFlowerPatch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  seed: number
): void {
  const cols = ['#f472b6', '#fef08a', '#ffffff', '#60a5fa'];
  const c1 = cols[seed % cols.length];
  const c2 = cols[(seed + 2) % cols.length];
  pxRect(ctx, x, y + 1, 2, 2, '#15803d');
  pxRect(ctx, x, y, 2, 2, c1);
  pxRect(ctx, x + 5, y + 3, 2, 2, '#15803d');
  pxRect(ctx, x + 5, y + 2, 2, 2, c2);
  pxRect(ctx, x + 2, y + 5, 2, 1, '#ffffff');
}
