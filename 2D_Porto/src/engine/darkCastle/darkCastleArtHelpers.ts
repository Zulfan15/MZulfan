/**
 * Strictly integer pixel-art helpers for the procedural 16-bit Dark Castle map.
 * All coordinates are floored to keep edges razor-sharp when imageSmoothingEnabled = false.
 */

export function pxRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  if (w <= 0 || h <= 0) return;
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
}

/** Deterministic integer hash returning [0, 1). */
export function hash2(x: number, y: number, seed = 1337): number {
  let n = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  n = (n ^ (n >>> 16)) >>> 0;
  return n / 4294967296;
}

export function drawPixelEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string
): void {
  if (rx <= 0 || ry <= 0) return;
  ctx.fillStyle = color;
  const ryi = Math.ceil(ry);
  const fx = Math.floor(cx);
  const fy = Math.floor(cy);
  for (let dy = -ryi; dy <= ryi; dy++) {
    const ny = dy / ry;
    if (ny * ny > 1) continue;
    const span = Math.floor(rx * Math.sqrt(Math.max(0, 1 - ny * ny)));
    if (span >= 0) {
      ctx.fillRect(fx - span, fy + dy, span * 2 + 1, 1);
    }
  }
}

export function drawPixelEllipseRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  thickness: number,
  color: string
): void {
  const steps = Math.max(24, Math.ceil((rx + ry) * 5));
  ctx.fillStyle = color;
  const t = Math.max(1, Math.floor(thickness));
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const px = Math.round(cx + Math.cos(a) * rx);
    const py = Math.round(cy + Math.sin(a) * ry);
    ctx.fillRect(px, py, t, t);
  }
}

/** Crisp integer pixel-stepped tilted ellipse ring (supports back/front partial arcs). */
export function drawTiltedPixelEllipseRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  tiltRad: number,
  thickness: number,
  color: string,
  startAngle = 0,
  endAngle = Math.PI * 2
): void {
  const span = Math.max(0.01, endAngle - startAngle);
  const steps = Math.max(24, Math.ceil((rx + ry) * 6 * (span / (Math.PI * 2))));
  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);
  const t = Math.max(1, Math.floor(thickness));
  ctx.fillStyle = color;
  for (let i = 0; i <= steps; i++) {
    const a = startAngle + (i / steps) * span;
    const lx = Math.cos(a) * rx;
    const ly = Math.sin(a) * ry;
    const px = Math.round(cx + lx * cosT - ly * sinT);
    const py = Math.round(cy + lx * sinT + ly * cosT);
    ctx.fillRect(px, py, t, t);
  }
}

export function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  alpha = 0.42
): void {
  drawPixelEllipse(ctx, cx, cy, rx, ry, `rgba(6, 3, 14, ${alpha})`);
}

/** Crisp pixel Bresenham line of square brush width `size`. */
export function drawPixelLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
  size = 1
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
  ctx.fillStyle = color;
  const s = Math.max(1, Math.floor(size));
  const half = Math.floor(s / 2);
  while (true) {
    ctx.fillRect(ix0 - half, iy0 - half, s, s);
    if (ix0 === ix1 && iy0 === iy1) break;
    const e2 = err * 2;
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

/** Forged dark-iron diagonal anchor chain with steel highlights and grounded shadow. */
export function drawPixelChain(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  linkSpacing = 5,
  thick = false
): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 2) return;
  const steps = Math.max(2, Math.floor(len / linkSpacing));
  const nx = -dy / len;
  const ny = dx / len;

  // Drop shadow underneath chain
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const sx = Math.round(x0 + dx * t + 2);
    const sy = Math.round(y0 + dy * t + 4);
    pxRect(ctx, sx - (thick ? 3 : 2), sy - 1, thick ? 6 : 4, 3, 'rgba(5, 2, 12, 0.48)');
  }

  // Iron links alternating broad and edge-on
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = Math.round(x0 + dx * t);
    const cy = Math.round(y0 + dy * t);
    if (i % 2 === 0) {
      const rw = thick ? 7 : 5;
      const rh = thick ? 5 : 4;
      pxRect(ctx, cx - Math.floor(rw / 2), cy - Math.floor(rh / 2), rw, rh, '#090512');
      pxRect(ctx, cx - Math.floor(rw / 2) + 1, cy - Math.floor(rh / 2) + 1, rw - 2, rh - 2, '#475569');
      // Hollow link eye
      pxRect(ctx, cx, cy, 1, 1, '#180d29');
      // Metallic top glint
      pxRect(ctx, cx - Math.floor(rw / 2) + 1, cy - Math.floor(rh / 2) + 1, rw - 3, 1, '#94a3b8');
    } else {
      const ox = Math.round(nx * 1.2);
      const oy = Math.round(ny * 1.2);
      pxRect(ctx, cx - 2, cy - 2, thick ? 5 : 4, thick ? 5 : 4, '#090512');
      pxRect(ctx, cx - 1, cy - 1, thick ? 3 : 2, thick ? 3 : 2, '#64748b');
      pxRect(ctx, cx + ox, cy + oy, 1, 1, '#cbd5e1');
    }
  }
}

/** Gnarled leafless dark-plum abyssal tree framing cliffs and graveyard. */
export function drawDeadTree(
  ctx: CanvasRenderingContext2D,
  footX: number,
  footY: number,
  scale = 1,
  variant = 0
): void {
  const s = scale >= 1.2 ? 1.25 : 1;
  const x = Math.round(footX);
  const y = Math.round(footY);
  const flip = variant % 2 === 0 ? 1 : -1;

  drawGroundShadow(ctx, x, y + 1, Math.round(9 * s), Math.round(3 * s), 0.45);

  const trunkH = Math.round((15 + (variant % 3) * 3) * s);
  const outline = '#08040f';
  const barkDark = '#1c1029';
  const barkMid = '#332047';
  const barkHi = '#553a70';

  // Flared roots
  pxRect(ctx, x - 5, y - 2, 11, 3, outline);
  pxRect(ctx, x - 4, y - 2, 9, 2, barkDark);
  pxRect(ctx, x - 6 * flip, y - 1, 3, 2, barkDark);
  pxRect(ctx, x + 3 * flip, y - 1, 3, 2, barkMid);

  // Gnarled trunk segments
  for (let i = 0; i < trunkH; i++) {
    const t = i / trunkH;
    const sway = Math.round(Math.sin(t * 3.1 + variant) * 1.5 * flip);
    const w = Math.max(3, Math.round((6 - t * 3) * s));
    const tx = x - Math.floor(w / 2) + sway;
    const ty = y - 2 - i;
    pxRect(ctx, tx - 1, ty, w + 2, 1, outline);
    pxRect(ctx, tx, ty, w, 1, barkDark);
    if (w >= 3) {
      pxRect(ctx, tx + 1, ty, Math.max(1, w - 2), 1, barkMid);
      if (flip > 0) pxRect(ctx, tx, ty, 1, 1, barkHi);
      else pxRect(ctx, tx + w - 1, ty, 1, 1, barkHi);
    }
  }

  // Twisted upper branches
  const topY = y - 2 - trunkH;
  const branch = (bx: number, by: number, dx: number, dy: number, sz: number) => {
    drawPixelLine(ctx, bx, by, bx + dx, by + dy, outline, sz + 1);
    drawPixelLine(ctx, bx, by, bx + dx, by + dy, barkMid, Math.max(1, sz - 1));
    drawPixelLine(ctx, bx, by - 1, bx + dx, by + dy - 1, barkHi, 1);
  };

  branch(x - 1, topY + 6, -9 * flip, -6, 2);
  branch(x - 9 * flip, topY, -4 * flip, -6, 1);
  branch(x - 5 * flip, topY + 3, -5 * flip, -8, 1);

  branch(x + 1, topY + 4, 8 * flip, -7, 2);
  branch(x + 9 * flip, topY - 3, 4 * flip, -5, 1);
  branch(x + 5 * flip, topY + 1, 2 * flip, -7, 1);

  branch(x, topY + 2, -2 * flip, -9, 2);
  branch(x - 2 * flip, topY - 7, 3 * flip, -4, 1);
  branch(x - 2 * flip, topY - 6, -5 * flip, -3, 1);
}

/** Gothic lancet stained-glass window with glowing amethyst/magenta/crimson panes. */
export function drawStainedLancetWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  palette: 'amethyst' | 'crimson' | 'magenta' = 'amethyst'
): void {
  const colors =
    palette === 'crimson'
      ? { glow: '#991b1b', mid: '#e11d48', core: '#fda4af', trim: '#1f0b17' }
      : palette === 'magenta'
        ? { glow: '#701a75', mid: '#d946ef', core: '#f5d0fe', trim: '#190924' }
        : { glow: '#4c1d95', mid: '#a855f7', core: '#e9d5ff', trim: '#140924' };

  const rx = Math.floor(x);
  const ry = Math.floor(y);
  const rw = Math.max(5, Math.floor(w));
  const rh = Math.max(10, Math.floor(h));
  const cx = rx + Math.floor(rw / 2);

  // Stone surround
  pxRect(ctx, rx - 1, ry + 2, rw + 2, rh - 1, '#08040f');
  pxRect(ctx, rx, ry + 2, rw, rh - 2, colors.trim);
  // Pointed apex
  pxRect(ctx, rx + 1, ry + 1, rw - 2, 2, colors.trim);
  pxRect(ctx, cx - 1, ry, 2 + (rw % 2), 2, '#08040f');

  // Glass glow interior
  pxRect(ctx, rx + 1, ry + 3, rw - 2, rh - 4, colors.glow);
  pxRect(ctx, rx + 2, ry + 4, Math.max(1, rw - 4), rh - 6, colors.mid);
  if (rw >= 6) {
    pxRect(ctx, cx - 1, ry + 4, 2, Math.max(3, rh - 8), colors.core);
  } else {
    pxRect(ctx, cx, ry + 5, 1, Math.max(3, rh - 9), colors.core);
  }
  // Iron lead mullions
  for (let my = ry + 6; my < ry + rh - 2; my += 4) {
    pxRect(ctx, rx + 1, my, rw - 2, 1, colors.trim);
  }
  if (rw >= 7) {
    pxRect(ctx, cx, ry + 3, 1, rh - 4, colors.trim);
  }
  // Stone sill bevel
  pxRect(ctx, rx - 1, ry + rh, rw + 2, 2, '#08040f');
  pxRect(ctx, rx - 1, ry + rh, rw + 2, 1, '#58446e');
}

/** Static stone pedestal + iron basin for brazier (live animated flames draw in darkCastleLiveFx). */
export function drawBrazier(ctx: CanvasRenderingContext2D, tileX: number, tileY: number): void {
  const x = tileX * 16;
  const y = tileY * 16;
  drawGroundShadow(ctx, x + 8, y + 14, 7, 3, 0.5);
  // Carved obsidian plinth
  pxRect(ctx, x + 3, y + 9, 10, 6, '#090512');
  pxRect(ctx, x + 4, y + 10, 8, 4, '#2d203d');
  pxRect(ctx, x + 4, y + 10, 7, 1, '#5d4778');
  pxRect(ctx, x + 5, y + 11, 2, 3, '#443259');
  // Iron fire bowl
  pxRect(ctx, x + 2, y + 3, 12, 6, '#090512');
  pxRect(ctx, x + 3, y + 4, 10, 4, '#1e293b');
  pxRect(ctx, x + 3, y + 4, 10, 1, '#64748b');
  // Rim horns
  pxRect(ctx, x + 2, y + 2, 2, 2, '#334155');
  pxRect(ctx, x + 12, y + 2, 2, 2, '#334155');
  // Glowing ember bed (animated tongues layer over this in live FX)
  pxRect(ctx, x + 4, y + 4, 8, 2, '#9a3412');
  pxRect(ctx, x + 5, y + 3, 6, 2, '#ea580c');
  pxRect(ctx, x + 6, y + 3, 4, 1, '#facc15');
}

/** Tall carved obsidian runic spire pillar. */
export function drawRunicSpire(ctx: CanvasRenderingContext2D, tileX: number, tileY: number): void {
  const x = tileX * 16;
  const y = tileY * 16;
  drawGroundShadow(ctx, x + 9, y + 14, 7, 3, 0.5);
  // Stepped plinth base
  pxRect(ctx, x + 2, y + 9, 12, 6, '#08040f');
  pxRect(ctx, x + 3, y + 10, 10, 4, '#2d1e42');
  pxRect(ctx, x + 3, y + 10, 9, 1, '#644a85');
  // Rising faceted shaft
  pxRect(ctx, x + 4, y - 10, 8, 20, '#08040f');
  pxRect(ctx, x + 5, y - 9, 6, 19, '#241638');
  pxRect(ctx, x + 5, y - 9, 2, 19, '#4c346e');
  pxRect(ctx, x + 9, y - 9, 2, 19, '#150c24');
  // Pointed apex
  pxRect(ctx, x + 5, y - 14, 6, 4, '#08040f');
  pxRect(ctx, x + 6, y - 13, 4, 3, '#3b2459');
  pxRect(ctx, x + 6, y - 17, 4, 4, '#08040f');
  pxRect(ctx, x + 7, y - 16, 2, 3, '#a855f7');
  // Carved glowing amethyst rune vein
  pxRect(ctx, x + 7, y - 6, 2, 3, '#d946ef');
  pxRect(ctx, x + 7, y - 1, 2, 4, '#a855f7');
  pxRect(ctx, x + 7, y + 5, 2, 2, '#f0abfc');
}

/** Weathered gothic tombstone in the SW Whispering Graveyard. */
export function drawTombstone(ctx: CanvasRenderingContext2D, tileX: number, tileY: number): void {
  const x = tileX * 16;
  const y = tileY * 16;
  const variant = Math.floor(hash2(tileX, tileY, 91) * 3);
  const lean = hash2(tileX, tileY, 27) > 0.6 ? 1 : 0;
  drawGroundShadow(ctx, x + 8, y + 14, 6, 2.5, 0.45);
  // Base dirt mound
  pxRect(ctx, x + 2, y + 11, 12, 4, '#1a0e29');
  pxRect(ctx, x + 3, y + 11, 10, 2, '#2e1a45');
  if (variant === 0) {
    // Arched headstone
    pxRect(ctx, x + 4 + lean, y + 2, 8, 10, '#090512');
    pxRect(ctx, x + 5 + lean, y + 1, 6, 2, '#090512');
    pxRect(ctx, x + 5 + lean, y + 3, 6, 8, '#473c5c');
    pxRect(ctx, x + 6 + lean, y + 2, 4, 2, '#62527d');
    pxRect(ctx, x + 5 + lean, y + 3, 2, 8, '#6f5f8c');
    pxRect(ctx, x + 7 + lean, y + 5, 2, 1, '#1e152b');
    pxRect(ctx, x + 6 + lean, y + 7, 4, 1, '#1e152b');
  } else if (variant === 1) {
    // Stone Celtic cross
    pxRect(ctx, x + 6, y - 2, 4, 14, '#090512');
    pxRect(ctx, x + 3, y + 2, 10, 4, '#090512');
    pxRect(ctx, x + 7, y - 1, 2, 12, '#5a4c73');
    pxRect(ctx, x + 4, y + 3, 8, 2, '#5a4c73');
    pxRect(ctx, x + 7, y - 1, 1, 10, '#8574a3');
    pxRect(ctx, x + 4, y + 3, 4, 1, '#8574a3');
  } else {
    // Cracked tilted slab
    pxRect(ctx, x + 3, y + 4, 9, 8, '#090512');
    pxRect(ctx, x + 4, y + 5, 7, 6, '#3d3352');
    pxRect(ctx, x + 4, y + 5, 7, 1, '#6f5f8c');
    pxRect(ctx, x + 8, y + 5, 1, 4, '#090512');
    pxRect(ctx, x + 9, y + 7, 1, 2, '#090512');
  }
}

/** Heavy iron blacksmith anvil with glowing cooling ember blade. */
export function drawAnvil(ctx: CanvasRenderingContext2D, tileX: number, tileY: number): void {
  const x = tileX * 16;
  const y = tileY * 16;
  drawGroundShadow(ctx, x + 8, y + 14, 7, 3, 0.5);
  // Stump block
  pxRect(ctx, x + 3, y + 8, 10, 6, '#090512');
  pxRect(ctx, x + 4, y + 9, 8, 4, '#3b2016');
  pxRect(ctx, x + 4, y + 11, 8, 1, '#475569');
  // Horned anvil
  pxRect(ctx, x + 1, y + 3, 14, 6, '#090512');
  pxRect(ctx, x + 2, y + 4, 12, 4, '#475569');
  pxRect(ctx, x + 2, y + 4, 11, 1, '#cbd5e1');
  pxRect(ctx, x + 1, y + 5, 2, 2, '#64748b');
  // Hot blade resting on top
  pxRect(ctx, x + 5, y + 2, 7, 2, '#ea580c');
  pxRect(ctx, x + 6, y + 2, 5, 1, '#fde047');
}

/** Iron mining coal cart loaded with glowing magma ore. */
export function drawCoalCart(ctx: CanvasRenderingContext2D, tileX: number, tileY: number): void {
  const x = tileX * 16;
  const y = tileY * 16;
  drawGroundShadow(ctx, x + 8, y + 14, 7, 3, 0.48);
  // Wheels
  pxRect(ctx, x + 2, y + 11, 4, 4, '#090512');
  pxRect(ctx, x + 10, y + 11, 4, 4, '#090512');
  pxRect(ctx, x + 3, y + 12, 2, 2, '#64748b');
  pxRect(ctx, x + 11, y + 12, 2, 2, '#64748b');
  // Riveted cart hull
  pxRect(ctx, x + 1, y + 4, 14, 8, '#090512');
  pxRect(ctx, x + 2, y + 5, 12, 6, '#334155');
  pxRect(ctx, x + 2, y + 5, 12, 1, '#64748b');
  pxRect(ctx, x + 2, y + 8, 12, 1, '#1e293b');
  // Coal & glowing ember chunks mounded on top
  pxRect(ctx, x + 3, y + 2, 10, 3, '#0f172a');
  pxRect(ctx, x + 5, y + 1, 6, 2, '#1e293b');
  pxRect(ctx, x + 4, y + 3, 2, 2, '#e11d48');
  pxRect(ctx, x + 8, y + 2, 2, 2, '#f97316');
  pxRect(ctx, x + 9, y + 2, 1, 1, '#fde047');
}

/** Perched stone gargoyle statue on a carved pedestal. */
export function drawGargoyleStatue(ctx: CanvasRenderingContext2D, tileX: number, tileY: number): void {
  const x = tileX * 16;
  const y = tileY * 16;
  drawGroundShadow(ctx, x + 8, y + 14, 7, 3, 0.5);
  // Pedestal
  pxRect(ctx, x + 3, y + 8, 10, 7, '#08040f');
  pxRect(ctx, x + 4, y + 9, 8, 5, '#3b2e4d');
  pxRect(ctx, x + 4, y + 9, 8, 1, '#756091');
  // Bat wings spread behind body
  pxRect(ctx, x + 0, y - 3, 5, 7, '#08040f');
  pxRect(ctx, x + 11, y - 3, 5, 7, '#08040f');
  pxRect(ctx, x + 1, y - 2, 4, 5, '#4c3e61');
  pxRect(ctx, x + 11, y - 2, 4, 5, '#4c3e61');
  pxRect(ctx, x + 1, y - 2, 3, 1, '#756091');
  pxRect(ctx, x + 12, y - 2, 3, 1, '#756091');
  // Crouched gargoyle body & horned head
  pxRect(ctx, x + 4, y + 1, 8, 8, '#08040f');
  pxRect(ctx, x + 5, y + 2, 6, 6, '#5c4b75');
  pxRect(ctx, x + 5, y - 4, 6, 6, '#08040f');
  pxRect(ctx, x + 6, y - 3, 4, 4, '#6e5c8a');
  // Horns
  pxRect(ctx, x + 4, y - 6, 2, 3, '#3b2e4d');
  pxRect(ctx, x + 10, y - 6, 2, 3, '#3b2e4d');
  // Tiny glowing magenta eyes
  pxRect(ctx, x + 6, y - 1, 1, 1, '#f43f5e');
  pxRect(ctx, x + 9, y - 1, 1, 1, '#f43f5e');
}

/** Wrought-iron gothic fence rail segment. */
export function drawIronFenceSegment(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number
): void {
  const rx = Math.floor(x);
  const ry = Math.floor(y);
  const rw = Math.floor(width);
  pxRect(ctx, rx, ry + 11, rw, 2, 'rgba(5, 2, 12, 0.45)');
  // Top & bottom iron rails
  pxRect(ctx, rx, ry + 3, rw, 2, '#08040f');
  pxRect(ctx, rx, ry + 4, rw, 1, '#475569');
  pxRect(ctx, rx, ry + 9, rw, 2, '#08040f');
  pxRect(ctx, rx, ry + 9, rw, 1, '#334155');
  for (let px = rx; px < rx + rw; px += 4) {
    const isPost = (px - rx) % 16 === 0;
    const h = isPost ? 13 : 11;
    const top = isPost ? ry : ry + 2;
    pxRect(ctx, px, top, 2, h, '#08040f');
    pxRect(ctx, px, top + 1, 1, h - 2, isPost ? '#94a3b8' : '#64748b');
    if (isPost) pxRect(ctx, px - 1, top - 1, 4, 2, '#475569');
  }
}

/** Carved obsidian bridgehead rune pylon seated beside crystal bridges (8x18 px). */
export function drawBridgeRunePylon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  footY: number,
  accentColor = '#c084fc'
): void {
  const ix = Math.round(cx);
  const fy = Math.round(footY);
  drawGroundShadow(ctx, ix + 1, fy + 1, 5, 2, 0.52);
  // Stepped base plinth
  pxRect(ctx, ix - 4, fy - 4, 8, 5, '#08040f');
  pxRect(ctx, ix - 3, fy - 3, 6, 3, '#3c2c57');
  pxRect(ctx, ix - 3, fy - 3, 6, 1, '#78609c');
  // Tapered carved obsidian shaft
  pxRect(ctx, ix - 3, fy - 14, 6, 11, '#08040f');
  pxRect(ctx, ix - 2, fy - 13, 4, 9, '#2b1c40');
  pxRect(ctx, ix - 2, fy - 13, 2, 9, '#523c73');
  // Crown cap
  pxRect(ctx, ix - 2, fy - 17, 4, 4, '#08040f');
  pxRect(ctx, ix - 1, fy - 16, 2, 2, '#69508c');
  // Glowing inset rune crystal
  pxRect(ctx, ix - 1, fy - 11, 2, 6, accentColor);
  pxRect(ctx, ix, fy - 10, 1, 4, '#faf5ff');
}

/** Hefty beveled obsidian-and-brass stone mooring monolith for Chrono Vault anchor chains (12x22 px). */
export function drawChainAnchorPillar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  footY: number
): void {
  const ix = Math.round(cx);
  const fy = Math.round(footY);
  // Grounding SE drop shadow
  pxRect(ctx, ix - 5, fy - 1, 14, 4, 'rgba(4, 2, 10, 0.58)');
  pxRect(ctx, ix + 5, fy - 14, 4, 15, 'rgba(4, 2, 10, 0.36)');
  // Heavy stepped base
  pxRect(ctx, ix - 6, fy - 5, 12, 6, '#08040f');
  pxRect(ctx, ix - 5, fy - 4, 10, 4, '#36274a');
  pxRect(ctx, ix - 5, fy - 4, 10, 1, '#755c99');
  // Monolith core shaft with subtle bronze corner bevels
  pxRect(ctx, ix - 5, fy - 18, 10, 14, '#08040f');
  pxRect(ctx, ix - 4, fy - 17, 8, 12, '#241836');
  pxRect(ctx, ix - 4, fy - 17, 3, 12, '#4a3866');
  pxRect(ctx, ix + 2, fy - 17, 2, 12, '#140c21');
  // Subtle bronze side bevels
  pxRect(ctx, ix - 5, fy - 16, 1, 10, '#78350f');
  pxRect(ctx, ix + 4, fy - 16, 1, 10, '#78350f');
  // Carved glowing vertical gold rune sigil
  pxRect(ctx, ix - 1, fy - 15, 2, 8, '#eab308');
  pxRect(ctx, ix - 2, fy - 12, 4, 2, '#eab308');
  pxRect(ctx, ix - 1, fy - 14, 1, 6, '#fef08a');
  pxRect(ctx, ix, fy - 11, 1, 1, '#ffffff');
  // Antique-gold collar & top cap
  pxRect(ctx, ix - 5, fy - 19, 10, 3, '#08040f');
  pxRect(ctx, ix - 4, fy - 18, 8, 2, '#d97706');
  pxRect(ctx, ix - 4, fy - 18, 6, 1, '#fde047');
  // Forged iron shackle ring
  pxRect(ctx, ix - 2, fy - 13, 4, 4, '#08040f');
  pxRect(ctx, ix - 1, fy - 12, 2, 2, '#94a3b8');
  pxRect(ctx, ix, fy - 11, 1, 1, '#181024');
}

/** Dark thorny shrub speckled with glowing crimson gothic roses. */
export function drawCrimsonRoseBush(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  const ix = Math.round(x);
  const iy = Math.round(y);
  drawGroundShadow(ctx, ix + 5, iy + 8, 6, 2, 0.45);
  pxRect(ctx, ix, iy + 2, 10, 6, '#08040f');
  pxRect(ctx, ix + 1, iy + 1, 8, 6, '#14201f');
  pxRect(ctx, ix + 2, iy + 2, 6, 4, '#1e352f');
  pxRect(ctx, ix + 3, iy + 1, 4, 2, '#2b4a40');
  // Crimson rose blossoms
  pxRect(ctx, ix + 2, iy + 2, 2, 2, '#881337');
  pxRect(ctx, ix + 2, iy + 2, 1, 1, '#fb7185');
  pxRect(ctx, ix + 6, iy + 3, 2, 2, '#be123c');
  pxRect(ctx, ix + 6, iy + 3, 1, 1, '#fda4af');
  pxRect(ctx, ix + 4, iy + 5, 2, 1, '#e11d48');
}

/** Jagged amethyst crystalline cluster emerging from basalt cliff rims. */
export function drawAmethystCrystalCluster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1
): void {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const s = scale >= 1.2 ? 1.25 : 1;
  drawGroundShadow(ctx, ix + 4, iy + 6, Math.round(5 * s), 2, 0.42);
  // Left small shard
  const lh = Math.round(7 * s);
  pxRect(ctx, ix - 2, iy + 4 - lh, 4, lh + 1, '#08040f');
  pxRect(ctx, ix - 1, iy + 5 - lh, 2, lh - 1, '#7e22ce');
  pxRect(ctx, ix - 1, iy + 5 - lh, 1, Math.max(2, lh - 3), '#e879f9');
  // Center tall shard
  const ch = Math.round(11 * s);
  pxRect(ctx, ix + 1, iy + 5 - ch, 5, ch + 1, '#08040f');
  pxRect(ctx, ix + 2, iy + 6 - ch, 3, ch - 1, '#9333ea');
  pxRect(ctx, ix + 2, iy + 6 - ch, 1, Math.max(3, ch - 3), '#f5d0fe');
  pxRect(ctx, ix + 3, iy + 5 - ch, 1, 2, '#faf5ff');
  // Right small shard
  const rh = Math.round(6 * s);
  pxRect(ctx, ix + 5, iy + 5 - rh, 4, rh, '#08040f');
  pxRect(ctx, ix + 6, iy + 6 - rh, 2, rh - 2, '#6b21a8');
  pxRect(ctx, ix + 6, iy + 6 - rh, 1, Math.max(2, rh - 4), '#d8b4fe');
}

/** Crisp pixel-stepped cogwheel for Forge wall turbine & Chrono Vault roof gears. */
export function drawSpinningCog(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  teeth: number,
  angle: number,
  color: string,
  rimColor: string
): void {
  const ix = Math.round(cx);
  const iy = Math.round(cy);
  const outerR = radius + 3;
  // Rotating teeth
  for (let i = 0; i < teeth; i++) {
    const a = angle + (i / teeth) * Math.PI * 2;
    const tx = Math.round(ix + Math.cos(a) * outerR);
    const ty = Math.round(iy + Math.sin(a) * outerR);
    pxRect(ctx, tx - 2, ty - 2, 4, 4, '#08040f');
    pxRect(ctx, tx - 1, ty - 1, 2, 2, rimColor);
  }
  // Cog disk & rim
  drawPixelEllipse(ctx, ix, iy, radius + 1, radius + 1, '#08040f');
  drawPixelEllipse(ctx, ix, iy, radius, radius, rimColor);
  drawPixelEllipse(ctx, ix, iy, Math.max(2, radius - 2), Math.max(2, radius - 2), color);
  // Rotating spokes
  for (let i = 0; i < 4; i++) {
    const a = angle + (i * Math.PI) / 2;
    drawPixelLine(
      ctx,
      ix + Math.cos(a) * 2,
      iy + Math.sin(a) * 2,
      ix + Math.cos(a) * (radius - 2),
      iy + Math.sin(a) * (radius - 2),
      rimColor,
      1
    );
  }
  // Hub axle
  drawPixelEllipse(ctx, ix, iy, 3, 3, '#08040f');
  drawPixelEllipse(ctx, ix, iy, 2, 2, rimColor);
  pxRect(ctx, ix, iy, 1, 1, '#fef08a');
}

export interface RoofPalette {
  outline?: string;
  dark: string;
  mid: string;
  light: string;
  rim: string;
  ridge?: string;
  rib?: string;
}

/**
 * True 3/4 top-down trapezoidal pitched/hipped roof plane with dense staggered
 * shingle or metal-rib texture, directional left-to-right shading, ridge beam,
 * 1px dark outline, and an automatic 3-4px eave drop shadow below `bottomY`.
 */
export function drawAngledShingledRoof(
  ctx: CanvasRenderingContext2D,
  cx: number,
  bottomY: number,
  bottomW: number,
  topW: number,
  h: number,
  palette: RoofPalette,
  options?: { mode?: 'shingle' | 'metal' | 'curved'; eaveShadowH?: number; seamSpacing?: number }
): void {
  const outline = palette.outline ?? '#08040f';
  const mode = options?.mode ?? 'shingle';
  const eaveShadowH = options?.eaveShadowH ?? 4;
  const seamSpacing = options?.seamSpacing ?? (mode === 'metal' ? 10 : 8);

  // Automatic 3-4px eave drop shadow directly beneath the roof overhang
  if (eaveShadowH > 0) {
    pxRect(ctx, cx - bottomW / 2 + 2, bottomY + 1, bottomW - 4, eaveShadowH, 'rgba(4, 2, 10, 0.72)');
  }

  for (let i = 0; i < h; i++) {
    const t = h > 1 ? i / (h - 1) : 1;
    const ease = mode === 'curved' ? Math.pow(t, 1.45) : t;
    const rw = Math.max(4, Math.round(bottomW + (topW - bottomW) * ease));
    const rx = Math.round(cx - rw / 2);
    const ry = Math.round(bottomY - i);

    pxRect(ctx, rx - 1, ry, rw + 2, 1, outline);
    pxRect(ctx, rx, ry, rw, 1, palette.mid);

    // Directional 3-tone shading across the 3/4 roof plane (left sunlit, right deep shade)
    const litW = Math.max(2, Math.floor(rw * 0.32));
    const shadeW = Math.max(2, Math.floor(rw * 0.28));
    pxRect(ctx, rx, ry, litW, 1, palette.light);
    pxRect(ctx, rx + rw - shadeW, ry, shadeW, 1, palette.dark);

    if (mode === 'metal') {
      // Crisp corrugated vertical steel panel seams + rivet glints
      for (let mx = rx + seamSpacing; mx < rx + rw - 2; mx += seamSpacing) {
        pxRect(ctx, mx, ry, 1, 1, outline);
        pxRect(ctx, mx + 1, ry, 1, 1, palette.rib ?? palette.rim);
      }
      if (i % 6 === 2) {
        pxRect(ctx, rx + 2, ry, rw - 4, 1, palette.dark);
        pxRect(ctx, rx + 2, ry - 1, Math.floor(rw * 0.5), 1, palette.light);
      }
    } else {
      // Dense staggered RPG tile/shingle courses
      const course = Math.floor(i / 4);
      const stagger = (course % 2) * Math.floor(seamSpacing / 2);
      if (i % 4 === 0) {
        pxRect(ctx, rx + 1, ry, rw - 2, 1, palette.dark);
      } else if (i % 4 === 3) {
        pxRect(ctx, rx + 1, ry, Math.max(2, rw - shadeW), 1, palette.light);
      }
      for (let sx = rx + 2 + stagger; sx < rx + rw - 2; sx += seamSpacing) {
        if (i % 4 === 0) pxRect(ctx, sx, ry, 3, 1, outline);
        else pxRect(ctx, sx, ry, 1, 1, palette.rib ?? palette.dark);
      }
    }

    // Bright 1px specular left hip edge
    pxRect(ctx, rx, ry, 1, 1, palette.rim);
    if (i === 0) {
      pxRect(ctx, rx - 1, ry + 1, rw + 2, 1, outline);
      pxRect(ctx, rx + 1, ry, Math.floor(rw * 0.72), 1, palette.rim);
    }
  }

  // Ornate top ridge beam cap
  const topRx = Math.round(cx - topW / 2);
  const topY = Math.round(bottomY - h);
  pxRect(ctx, topRx - 1, topY, topW + 2, 3, outline);
  pxRect(ctx, topRx, topY + 1, topW, 1, palette.ridge ?? palette.rim);
}

/**
 * Architectural multi-faceted stepped pixel-art dome/cupola (no smooth circles!).
 * Draws bold meridian seam ribs, 5-facet shading, cornice overhang, and eave shadow.
 */
export function drawFacetedPixelDome(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  baseW: number,
  h: number,
  palette: RoofPalette,
  options?: { openCenterW?: number; ribCount?: number; eaveShadowH?: number }
): void {
  const outline = palette.outline ?? '#08040f';
  const openW = options?.openCenterW ?? 0;
  const ribCount = options?.ribCount ?? 4;
  const eaveShadowH = options?.eaveShadowH ?? 3;

  // Heavy stepped base cornice + eave shadow underneath
  pxRect(ctx, cx - baseW / 2 - 2, baseY - 2, baseW + 4, 5, outline);
  pxRect(ctx, cx - baseW / 2 - 1, baseY - 1, baseW + 2, 3, palette.rib ?? palette.ridge ?? palette.light);
  pxRect(ctx, cx - baseW / 2 - 1, baseY - 1, Math.floor(baseW * 0.75), 1, palette.rim);
  if (eaveShadowH > 0) {
    pxRect(ctx, cx - baseW / 2 + 1, baseY + 3, baseW - 2, eaveShadowH, 'rgba(4, 2, 10, 0.74)');
  }

  // Quantized stepped bands (2px vertical tiers feel hand-pixeled instead of smooth vector arcs)
  const tiers = Math.max(6, Math.floor(h / 2));
  for (let ti = 0; ti < tiers; ti++) {
    const t = ti / tiers;
    // Octagonal-dome stepped profile (flatter facets near base, crisp taper near crown)
    const widthRatio = Math.max(0.18, Math.pow(1 - Math.pow(t, 1.85), 0.58));
    const rw = Math.max(8, Math.round(baseW * widthRatio));
    const rx = Math.round(cx - rw / 2);
    const ry = Math.round(baseY - 3 - ti * 2);

    pxRect(ctx, rx - 1, ry, rw + 2, 2, outline);
    pxRect(ctx, rx, ry, rw, 2, palette.mid);

    // 5 vertical shaded facets across dome width
    const f1 = Math.max(2, Math.floor(rw * 0.22));
    const f2 = Math.max(2, Math.floor(rw * 0.2));
    pxRect(ctx, rx, ry, f1, 2, palette.light);
    pxRect(ctx, rx + f1, ry, f2, 2, palette.mid);
    pxRect(ctx, rx + rw - f1, ry, f1, 2, palette.dark);
    // Horizontal rivet/shingle band line every 3 tiers
    if (ti % 3 === 0) {
      pxRect(ctx, rx + 1, ry + 1, rw - 2, 1, palette.dark);
    } else {
      pxRect(ctx, rx + 1, ry, Math.max(2, Math.floor(rw * 0.45)), 1, palette.rim);
    }

    // Bold raised meridian seam ribs
    for (let r = 1; r <= ribCount; r++) {
      const frac = r / (ribCount + 1) - 0.5;
      const ribX = Math.round(cx + frac * (rw - 4));
      pxRect(ctx, ribX, ry, 2, 2, outline);
      pxRect(ctx, ribX, ry, 1, 2, r <= ribCount / 2 ? palette.ridge ?? palette.rim : palette.rib ?? palette.dark);
    }

    // Optional split observatory shutter opening revealing starry midnight sky inside
    if (openW > 0 && ti >= 1 && ti <= tiers - 2) {
      const curOpen = Math.min(openW, Math.max(6, rw - 16));
      pxRect(ctx, cx - Math.floor(curOpen / 2), ry, curOpen, 2, '#0b0720');
      pxRect(ctx, cx - Math.floor(curOpen / 2) - 2, ry, 2, 2, palette.ridge ?? '#eab308');
      pxRect(ctx, cx + Math.floor(curOpen / 2), ry, 2, 2, palette.rib ?? '#92400e');
    }
  }
}

/**
 * Thick 3-tone beveled pixel-art golden astrolabe ring arc (replaces thin 1px ellipses).
 */
export function drawChunkyTiltedAstrolabeArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  tiltRad: number,
  startAngle: number,
  endAngle: number,
  lit = false
): void {
  const span = Math.max(0.01, endAngle - startAngle);
  const steps = Math.max(36, Math.ceil((rx + ry) * 6.5 * (span / (Math.PI * 2))));
  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);
  const pt = (a: number): [number, number] => {
    const lx = Math.cos(a) * rx;
    const ly = Math.sin(a) * ry;
    return [Math.round(cx + lx * cosT - ly * sinT), Math.round(cy + lx * sinT + ly * cosT)];
  };

  // Pass 1: thick dark pixel outline (5x5)
  ctx.fillStyle = '#08040f';
  for (let i = 0; i <= steps; i++) {
    const [px, py] = pt(startAngle + (i / steps) * span);
    ctx.fillRect(px - 2, py - 2, 5, 5);
  }
  // Pass 2: aged bronze mid-body (3x3)
  ctx.fillStyle = lit ? '#b45309' : '#78350f';
  for (let i = 0; i <= steps; i++) {
    const [px, py] = pt(startAngle + (i / steps) * span);
    ctx.fillRect(px - 1, py - 1, 3, 3);
  }
  // Pass 3: burnished gold inner core + specular rim + periodic engraved notches
  for (let i = 0; i <= steps; i++) {
    const [px, py] = pt(startAngle + (i / steps) * span);
    ctx.fillStyle = lit ? '#fde047' : '#d97706';
    ctx.fillRect(px - 1, py - 1, 2, 2);
    if (i % 2 === 0) {
      ctx.fillStyle = lit ? '#fef9c3' : '#fde047';
      ctx.fillRect(px, py - 1, 1, 1);
    }
    if (i % 10 === 0) {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(px - 1, py - 2, 2, 4);
    }
  }
}
