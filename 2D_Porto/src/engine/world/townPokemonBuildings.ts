/**
 * Authentic Pokémon Gen 4/5 (HGSS / Platinum / Black & White) 3/4-Perspective Building Renderers.
 *
 * Replaces flat geometric boxes and monospace canvas text with true Nintendo DS Pokémon architecture:
 *  - Roof-dominant 3/4 top-down perspective (50%–60% roof slope + thick overhanging fascia eaves + cast shadow)
 *  - Standing-seam ribbed roofs, overlapping terracotta/slate shingles, dormers, skylights & chimneys
 *  - Stepped multi-wing silhouettes & chamfered corners (inspired directly by Reference 1 & Reference 2)
 *  - Pixel-art Poké Ball / League / Mart / Game Corner / Lab crests (zero raw HTML text tags!)
 *  - Sky-blue reflective Pokémon DS paned windows, flowerboxes, awnings & stepped limestone thresholds
 */
import { TILE_SIZE } from '../sprites';
import { townConfig } from '../townConfig';

interface RoofPalette {
  outline: string;
  deep: string;
  body: string;
  lit: string;
  ridge: string;
  fascia: string;
  fasciaShadow: string;
}

/**
 * Draws a 3/4-perspective Pokémon DS hipped/mansard roof with standing-seam vertical ribs,
 * angled side hip slopes, thick overhanging eave fascia, and a crisp cast shadow onto the wall below.
 */
function drawPokemonRibbedHipRoof(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  insetX: number,
  pal: RoofPalette,
  ribStep = 8
) {
  ctx.save();
  // 1. Cast shadow under overhanging eaves onto front wall
  ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
  ctx.fillRect(x - 2, y + h, w + 4, 5);

  // 2. Crisp dark pixel contour around entire roof & fascia
  ctx.fillStyle = pal.outline;
  ctx.beginPath();
  ctx.moveTo(x - 5, y + h - 4);
  ctx.lineTo(x + insetX - 2, y);
  ctx.lineTo(x + w - insetX + 2, y);
  ctx.lineTo(x + w + 5, y + h - 4);
  ctx.lineTo(x + w + 5, y + h + 1);
  ctx.lineTo(x - 5, y + h + 1);
  ctx.closePath();
  ctx.fill();

  // 3. Shaded lower/right roof slope base
  ctx.fillStyle = pal.deep;
  ctx.beginPath();
  ctx.moveTo(x - 3, y + h - 4);
  ctx.lineTo(x + insetX, y + 2);
  ctx.lineTo(x + w - insetX, y + 2);
  ctx.lineTo(x + w + 3, y + h - 4);
  ctx.closePath();
  ctx.fill();

  // 4. Main sunlit front roof slope
  ctx.fillStyle = pal.body;
  ctx.beginPath();
  ctx.moveTo(x - 1, y + h - 5);
  ctx.lineTo(x + insetX + 2, y + 3);
  ctx.lineTo(x + w - insetX - 2, y + 3);
  ctx.lineTo(x + w + 1, y + h - 5);
  ctx.closePath();
  ctx.fill();

  // 5. Upper sunlit crown band
  ctx.fillStyle = pal.lit;
  ctx.beginPath();
  ctx.moveTo(x + Math.floor(insetX * 0.5), y + Math.floor(h * 0.45));
  ctx.lineTo(x + insetX + 2, y + 3);
  ctx.lineTo(x + w - insetX - 2, y + 3);
  ctx.lineTo(x + w - Math.floor(insetX * 0.5), y + Math.floor(h * 0.45));
  ctx.closePath();
  ctx.fill();

  // 6. Standing-seam vertical roof ribs (clipped cleanly inside slope!)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h - 5);
  ctx.lineTo(x + insetX + 2, y + 4);
  ctx.lineTo(x + w - insetX - 2, y + 4);
  ctx.lineTo(x + w, y + h - 5);
  ctx.closePath();
  ctx.clip();

  for (let rx = x + 4; rx < x + w - 2; rx += ribStep) {
    ctx.fillStyle = pal.deep;
    ctx.fillRect(rx, y + 4, 1, h - 8);
    ctx.fillStyle = pal.lit;
    ctx.fillRect(rx + 1, y + 4, 2, h - 9);
  }
  // Subtle horizontal tile tier lines
  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.fillRect(x, y + Math.floor(h * 0.36), w, 1);
  ctx.fillRect(x, y + Math.floor(h * 0.68), w, 1);
  ctx.restore();

  // 7. Sunlit top ridge beam
  ctx.fillStyle = pal.ridge;
  ctx.fillRect(x + insetX, y + 2, w - insetX * 2, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + insetX + 2, y + 2, Math.max(4, w - insetX * 2 - 4), 1);

  // 8. Angled side hip bargeboard highlights
  ctx.strokeStyle = pal.fascia;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 2, y + h - 4);
  ctx.lineTo(x + insetX, y + 3);
  ctx.stroke();

  ctx.strokeStyle = pal.fasciaShadow;
  ctx.beginPath();
  ctx.moveTo(x + w + 2, y + h - 4);
  ctx.lineTo(x + w - insetX, y + 3);
  ctx.stroke();

  // 9. Thick 3D overhanging front eave fascia band
  ctx.fillStyle = pal.fasciaShadow;
  ctx.fillRect(x - 4, y + h - 4, w + 8, 4);
  ctx.fillStyle = pal.fascia;
  ctx.fillRect(x - 4, y + h - 4, w + 8, 2);
  ctx.restore();
}

/**
 * Draws an authentic Pokémon DS paned window with sky-blue glass reflection, crisp dark frame,
 * white mullions, and optional shutters + wooden flowerbox.
 */
function drawPokemonWindow(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  ww: number,
  wh: number,
  opts?: {
    warmGlow?: boolean;
    shutterColor?: string;
    flowerBox?: boolean;
    arched?: boolean;
    sillColor?: string;
  }
) {
  ctx.save();
  // Optional side shutters
  if (opts?.shutterColor) {
    ctx.fillStyle = '#1b1f2b';
    ctx.fillRect(wx - 5, wy, 5, wh);
    ctx.fillRect(wx + ww, wy, 5, wh);
    ctx.fillStyle = opts.shutterColor;
    ctx.fillRect(wx - 4, wy + 1, 3, wh - 2);
    ctx.fillRect(wx + ww + 1, wy + 1, 3, wh - 2);
  }

  // Arched pediment cap if requested
  if (opts?.arched) {
    ctx.fillStyle = '#1b1f2b';
    ctx.fillRect(wx + 1, wy - 3, ww - 2, 3);
    ctx.fillStyle = opts.sillColor ?? '#e2dcd0';
    ctx.fillRect(wx + 2, wy - 2, ww - 4, 2);
  }

  // Dark pixel window frame
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(wx - 1, wy - 1, ww + 2, wh + 2);

  // Inner white trim frame
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(wx, wy, ww, wh);

  // Glass pane fill (Sky-blue DS reflection or cozy golden interior)
  ctx.fillStyle = opts?.warmGlow ? '#f59e0b' : '#2994d8';
  ctx.fillRect(wx + 1, wy + 1, ww - 2, wh - 2);
  ctx.fillStyle = opts?.warmGlow ? '#fef08a' : '#67ccf5';
  ctx.fillRect(wx + 1, wy + 1, ww - 3, wh - 3);

  // Diagonal crisp pixel glass shine
  ctx.fillStyle = opts?.warmGlow ? '#ffffff' : '#dff6ff';
  ctx.fillRect(wx + 2, wy + 2, 3, 2);
  ctx.fillRect(wx + 4, wy + 4, 2, 2);
  ctx.fillRect(wx + 2, wy + 5, 2, 2);

  // Cross mullions
  ctx.fillStyle = '#f8fafc';
  if (ww >= 12) {
    ctx.fillRect(wx + Math.floor(ww / 2), wy + 1, 1, wh - 2);
  }
  if (wh >= 12) {
    ctx.fillRect(wx + 1, wy + Math.floor(wh / 2), ww - 2, 1);
  }

  // Either blooming wooden flowerbox OR 3D stone sill
  if (opts?.flowerBox) {
    ctx.fillStyle = '#291508';
    ctx.fillRect(wx - 2, wy + wh, ww + 4, 5);
    ctx.fillStyle = '#8f4f22';
    ctx.fillRect(wx - 1, wy + wh + 1, ww + 2, 3);
    ctx.fillStyle = '#2e8b3c';
    ctx.fillRect(wx - 1, wy + wh - 1, ww + 2, 2);
    const cols = ['#f43f5e', '#facc15', '#fb7185', '#60a5fa'];
    for (let fx = 0; fx < ww - 2; fx += 4) {
      ctx.fillStyle = cols[(fx / 4) % cols.length];
      ctx.fillRect(wx + fx, wy + wh - 2, 3, 2);
    }
  } else {
    ctx.fillStyle = '#1b1f2b';
    ctx.fillRect(wx - 2, wy + wh + 1, ww + 4, 3);
    ctx.fillStyle = opts?.sillColor ?? '#e5dfd3';
    ctx.fillRect(wx - 1, wy + wh + 1, ww + 2, 2);
  }
  ctx.restore();
}

/**
 * Draws a crisp 3D pixel-art Poké Ball / Premier / Master emblem (no blurry text!).
 */
function drawPokeballCrest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  topCol = '#ef233c',
  topHi = '#ff8fa3'
) {
  ctx.save();
  ctx.fillStyle = '#1b1f2b';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Top hemisphere
  ctx.fillStyle = topCol;
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, 0);
  ctx.fill();

  // Specular glint on top-left
  ctx.fillStyle = topHi;
  ctx.fillRect(cx - Math.floor(r * 0.55), cy - Math.floor(r * 0.65), Math.max(2, Math.floor(r * 0.45)), 2);

  // Bottom white hemisphere
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI);
  ctx.fill();

  // Center belt & button
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(cx - r, cy - 1, r * 2, 2);
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(2.5, r * 0.36), 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(1.4, r * 0.2), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws stepped limestone entrance stairs grounding a building's doorway onto the street.
 */
function drawEntranceSteps(ctx: CanvasRenderingContext2D, x: number, bottomY: number, w: number, steps = 2) {
  ctx.save();
  for (let i = 0; i < steps; i++) {
    const expand = i * 2;
    const sy = bottomY - (steps - i) * 3;
    const sw = w + expand * 2;
    const sx = x - expand;
    ctx.fillStyle = '#1b1f2b';
    ctx.fillRect(sx - 1, sy - 1, sw + 2, 4);
    ctx.fillStyle = i % 2 === 0 ? '#f4f0e6' : '#e6dfd1';
    ctx.fillRect(sx, sy, sw, 2);
    ctx.fillStyle = '#b5ab99';
    ctx.fillRect(sx, sy + 2, sw, 1);
  }
  ctx.restore();
}

/**
 * Draws a cute HGSS/BW miniature Pokémon town house mailbox.
 */
function drawMiniHouseMailbox(ctx: CanvasRenderingContext2D, px: number, py: number, roofCol = '#dc2626') {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
  ctx.fillRect(px + 1, py + 13, 8, 2);
  // Wooden post
  ctx.fillStyle = '#291508';
  ctx.fillRect(px + 3, py + 7, 4, 7);
  ctx.fillStyle = '#9a5b25';
  ctx.fillRect(px + 4, py + 7, 2, 6);
  // Box body
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(px, py + 1, 10, 7);
  ctx.fillStyle = roofCol;
  ctx.fillRect(px + 1, py + 2, 8, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 2, py + 3, 6, 1);
  ctx.restore();
}

// ============================================================================
// 1. DEV CENTER — Reference 2's Grand 3-Wing Pokémon Chateau / League Villa!
//    Footprint: 12x11 tiles (192x176px), Door centered at (x + 96, y + 176)
// ============================================================================
export function renderPokemonDevManor(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 12 * TILE_SIZE; // 192px
  const h = 11 * TILE_SIZE; // 176px
  ctx.save();

  // Soft ground ambient shadow under stepped chateau wings
  ctx.fillStyle = 'rgba(15, 25, 38, 0.36)';
  ctx.fillRect(x + 2, y + h - 10, w - 4, 10);
  ctx.fillRect(x + 44, y + h - 3, w - 88, 6);

  const chateauRoofPal: RoofPalette = {
    outline: '#1a2236',
    deep: '#465985',
    body: '#647cb0',
    lit: '#8ba3d6',
    ridge: '#dce7fc',
    fascia: '#f8f6f0',
    fasciaShadow: '#b8b2a6',
  };

  // ── A. RECESSED SYMMETRIC LEFT & RIGHT WINGS (Stepped back like Reference 2!) ──
  const wingSpecs = [
    { wx: x + 2, ww: 50 },
    { wx: x + w - 52, ww: 50 },
  ];
  for (const { wx, ww } of wingSpecs) {
    const wallTop = y + 66;
    const wallH = h - 76;

    // Wing wall with crisp dark pixel outline
    ctx.fillStyle = '#1b1f2b';
    ctx.fillRect(wx - 1, wallTop, ww + 2, wallH + 1);
    // Stone plinth
    ctx.fillStyle = '#7c8594';
    ctx.fillRect(wx, wallTop + wallH - 10, ww, 10);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(wx, wallTop + wallH - 10, ww, 2);

    // Warm sunlit limestone ashlar body
    ctx.fillStyle = '#efe9dc';
    ctx.fillRect(wx, wallTop, ww, wallH - 10);
    ctx.fillStyle = '#dcd3c1';
    for (let my = wallTop + 10; my < wallTop + wallH - 12; my += 10) {
      ctx.fillRect(wx + 2, my, ww - 4, 1);
    }

    // Golden-amber classical frieze band right below roof eaves (exact Reference 2 detail!)
    ctx.fillStyle = '#b45309';
    ctx.fillRect(wx, wallTop + 2, ww, 6);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(wx, wallTop + 3, ww, 4);
    for (let dx = wx + 3; dx < wx + ww - 3; dx += 6) {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(dx, wallTop + 4, 2, 2);
    }

    // Wing 3D Silver-Blue Ribbed Hip Roof
    drawPokemonRibbedHipRoof(ctx, wx, y + 26, ww, 40, 10, chateauRoofPal, 7);

    // Upper & Lower Wing Pokémon Villa Windows
    drawPokemonWindow(ctx, wx + 9, wallTop + 15, 13, 16, { arched: true });
    drawPokemonWindow(ctx, wx + 28, wallTop + 15, 13, 16, { arched: true });
    drawPokemonWindow(ctx, wx + 9, wallTop + 42, 13, 18, { arched: false });
    drawPokemonWindow(ctx, wx + 28, wallTop + 42, 13, 18, { arched: false });

    // Manicured Green Boxwood Shrub Planters at Wing Base (exact Reference 2 front planters!)
    const px = wx + 5;
    const py = y + h - 20;
    const pw = ww - 10;
    ctx.fillStyle = '#1b1f2b';
    ctx.fillRect(px - 1, py - 1, pw + 2, 14);
    ctx.fillStyle = '#9a6b3b';
    ctx.fillRect(px, py + 7, pw, 5);
    ctx.fillStyle = '#c9935b';
    ctx.fillRect(px, py + 6, pw, 2);
    ctx.fillStyle = '#1b5e28';
    ctx.fillRect(px + 1, py, pw - 2, 7);
    ctx.fillStyle = '#43a846';
    for (let bx = px + 2; bx < px + pw - 4; bx += 7) {
      ctx.fillRect(bx, py - 1, 5, 5);
      ctx.fillStyle = '#82de68';
      ctx.fillRect(bx + 1, py - 1, 3, 2);
      ctx.fillStyle = '#43a846';
    }
  }

  // ── B. PROJECTING CENTRAL GRAND PAVILION (x + 44 .. x + 148) ──
  const cx0 = x + 44;
  const cw = 104;
  const cWallTop = y + 58;
  const cWallH = h - 62;

  // Side drop shadows cast by central pavilion onto recessed wings
  ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
  ctx.fillRect(cx0 - 4, cWallTop, 4, cWallH - 8);
  ctx.fillRect(cx0 + cw, cWallTop, 4, cWallH - 8);

  // Central Pavilion Wall Body
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(cx0 - 1, cWallTop, cw + 2, cWallH + 1);
  ctx.fillStyle = '#f7f3e8';
  ctx.fillRect(cx0, cWallTop, cw, cWallH - 8);
  ctx.fillStyle = '#7c8594';
  ctx.fillRect(cx0, cWallTop + cWallH - 8, cw, 8);

  // Fluted Marble Pilasters framing central facade
  for (const pilX of [cx0 + 4, cx0 + 24, cx0 + cw - 30, cx0 + cw - 10]) {
    ctx.fillStyle = '#dfd7c5';
    ctx.fillRect(pilX, cWallTop + 8, 6, cWallH - 16);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(pilX + 1, cWallTop + 8, 2, cWallH - 16);
  }

  // Golden-amber frieze band across central pavilion
  ctx.fillStyle = '#b45309';
  ctx.fillRect(cx0, cWallTop + 2, cw, 7);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx0, cWallTop + 3, cw, 5);
  for (let dx = cx0 + 4; dx < cx0 + cw - 4; dx += 6) {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(dx, cWallTop + 4, 2, 3);
  }

  // Central Pavilion Main 3D Silver-Blue Ribbed Roof
  drawPokemonRibbedHipRoof(ctx, cx0 - 2, y + 18, cw + 4, 41, 14, chateauRoofPal, 7);

  // Raised Upper Clerestory Monitor Roof & Clerestory Windows (exact Reference 2 crown!)
  const monX = x + 60;
  const monW = 72;
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(monX - 1, y + 18, monW + 2, 14);
  ctx.fillStyle = '#f7f3e8';
  ctx.fillRect(monX, y + 19, monW, 12);
  // 4 glowing sky-blue clerestory windows
  for (let i = 0; i < 4; i++) {
    drawPokemonWindow(ctx, monX + 7 + i * 15, y + 21, 10, 7);
  }
  drawPokemonRibbedHipRoof(ctx, monX - 2, y + 2, monW + 4, 17, 9, chateauRoofPal, 7);

  // 4 Gilded Corner Roof Finials (exact Reference 2 golden roof corners!)
  for (const fx of [cx0 - 3, cx0 + cw + 1, monX - 2, monX + monW]) {
    const fy = fx === monX - 2 || fx === monX + monW ? y + 1 : y + 16;
    ctx.fillStyle = '#78350f';
    ctx.fillRect(fx - 1, fy - 3, 4, 6);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(fx, fy - 2, 2, 4);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(fx, fy - 2, 1, 2);
  }

  // Central Pediment Gable & Golden Pokémon League Master Crest (replaces raw < DEV /> text!)
  const midX = x + w / 2;
  ctx.fillStyle = '#1b1f2b';
  ctx.beginPath();
  ctx.moveTo(midX - 26, y + 60);
  ctx.lineTo(midX, y + 38);
  ctx.lineTo(midX + 26, y + 60);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f7f3e8';
  ctx.beginPath();
  ctx.moveTo(midX - 23, y + 59);
  ctx.lineTo(midX, y + 40);
  ctx.lineTo(midX + 23, y + 59);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(midX - 22, y + 58);
  ctx.lineTo(midX, y + 41);
  ctx.lineTo(midX + 22, y + 58);
  ctx.stroke();

  // Golden Master Poké-Crest inside pediment
  drawPokeballCrest(ctx, midX, y + 52, 6.5, '#eab308', '#fef9c3');

  // Flanking Central Pavilion Windows
  drawPokemonWindow(ctx, cx0 + 9, cWallTop + 16, 13, 18, { arched: true });
  drawPokemonWindow(ctx, cx0 + cw - 22, cWallTop + 16, 13, 18, { arched: true });
  drawPokemonWindow(ctx, cx0 + 9, cWallTop + 46, 13, 20);
  drawPokemonWindow(ctx, cx0 + cw - 22, cWallTop + 46, 13, 20);

  // ── C. GRAND MARBLE STAIRCASE & RECESSED ROYAL DOUBLE DOORS (x + 72 .. x + 120) ──
  const doorW = 36;
  const doorH = 44;
  const doorX = midX - doorW / 2;
  const doorY = y + h - 56;

  // Molded stone archway surround
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(doorX - 5, doorY - 4, doorW + 10, doorH + 5);
  ctx.fillStyle = '#e5ded0';
  ctx.fillRect(doorX - 4, doorY - 3, doorW + 8, doorH + 3);

  // Deep recessed doorway vestibule
  ctx.fillStyle = '#1c1613';
  ctx.fillRect(doorX, doorY, doorW, doorH);

  // Glowing golden-cyan stained glass fanlight transom
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(doorX + 2, doorY + 2, doorW - 4, 9);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(doorX + 10, doorY + 3, doorW - 20, 7);
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(midX - 1, doorY + 2, 2, 9);
  ctx.fillRect(doorX + 1, doorY + 11, doorW - 2, 2);

  // Royal Carved Oak Double Doors
  ctx.fillStyle = '#6e3b1b';
  ctx.fillRect(doorX + 2, doorY + 13, 15, doorH - 13);
  ctx.fillRect(midX + 1, doorY + 13, 15, doorH - 13);
  ctx.fillStyle = '#8f5128';
  ctx.fillRect(doorX + 4, doorY + 16, 11, 11);
  ctx.fillRect(doorX + 4, doorY + 30, 11, 11);
  ctx.fillRect(midX + 3, doorY + 16, 11, 11);
  ctx.fillRect(midX + 3, doorY + 30, 11, 11);
  // Brass handles
  ctx.fillStyle = '#facc15';
  ctx.fillRect(midX - 4, doorY + 26, 2, 5);
  ctx.fillRect(midX + 2, doorY + 26, 2, 5);

  // Wide White-Marble Entrance Staircase with Stone Cheek Balustrades (exact Reference 2 steps!)
  drawEntranceSteps(ctx, doorX - 2, y + h, doorW + 4, 4);
  // Stone stair cheek piers with golden carriage lanterns
  for (const pierX of [doorX - 9, doorX + doorW + 3]) {
    ctx.fillStyle = '#1b1f2b';
    ctx.fillRect(pierX, y + h - 18, 6, 18);
    ctx.fillStyle = '#f4f0e6';
    ctx.fillRect(pierX + 1, y + h - 17, 4, 15);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(pierX + 1, y + h - 21, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(pierX + 2, y + h - 20, 2, 2);
  }

  ctx.restore();
}

// ============================================================================
// 2. RESEARCH LAB — Professor's Teal-Roof Pokémon Lab (Reference 1 Top-Left!)
//    Footprint: 7x6 tiles (112x96px), Door at (x + 48..64, y + 96)
// ============================================================================
export function renderPokemonResearchLab(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 7 * TILE_SIZE; // 112px
  const h = 6 * TILE_SIZE; // 96px
  ctx.save();

  ctx.fillStyle = 'rgba(15, 25, 32, 0.36)';
  ctx.fillRect(x + 2, y + h - 4, w, 7);

  // Chamfered warm cream & sandstone Professor's Lab wall
  const wallTop = y + 48;
  const wallH = h - 51;
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(x + 1, wallTop, w - 2, wallH + 1);
  ctx.fillStyle = '#f6f2e6';
  ctx.fillRect(x + 2, wallTop + 1, w - 4, wallH - 10);

  // Warm terracotta-sandstone brick lower wainscoting (like Reference 1 Lab!)
  ctx.fillStyle = '#b57b52';
  ctx.fillRect(x + 2, wallTop + wallH - 12, w - 4, 11);
  ctx.fillStyle = '#8c5835';
  ctx.fillRect(x + 2, wallTop + wallH - 13, w - 4, 2);
  for (let bx = x + 8; bx < x + w - 6; bx += 10) {
    ctx.fillRect(bx, wallTop + wallH - 11, 1, 9);
  }

  // Patina-Emerald / Seafoam-Teal 3D Standing-Seam Hip Roof
  const labRoofPal: RoofPalette = {
    outline: '#0d2b26',
    deep: '#115e50',
    body: '#18806d',
    lit: '#29a890',
    ridge: '#99f6e4',
    fascia: '#f8f5ec',
    fasciaShadow: '#b8b0a0',
  };
  drawPokemonRibbedHipRoof(ctx, x + 1, y + 10, w - 2, 39, 13, labRoofPal, 8);

  // Rooftop Glass Skylight Monitor & Spinning Copper Wind-Vane
  const skyX = x + 32;
  const skyW = 48;
  ctx.fillStyle = '#0d2b26';
  ctx.fillRect(skyX - 1, y + 4, skyW + 2, 12);
  ctx.fillStyle = '#18806d';
  ctx.fillRect(skyX, y + 5, skyW, 4);
  ctx.fillStyle = '#67e8f9';
  ctx.fillRect(skyX + 3, y + 9, skyW - 6, 6);
  ctx.fillStyle = '#e0f2fe';
  for (let gx = skyX + 5; gx < skyX + skyW - 6; gx += 10) {
    ctx.fillRect(gx, y + 10, 6, 2);
  }

  // Copper weather anemometer mast on left roof
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(x + 17, y - 3, 3, 14);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(x + 14, y - 1, 9, 2);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 17, y - 5, 3, 3);

  // Left & Right Multi-Pane Lab Windows
  drawPokemonWindow(ctx, x + 9, wallTop + 9, 24, 18, { arched: true, sillColor: '#dfd6c5' });
  drawPokemonWindow(ctx, x + w - 33, wallTop + 9, 24, 18, { arched: true, sillColor: '#dfd6c5' });

  // Central Gabled Lab Portico + Poké-Science Crest (no raw text!)
  const midX = x + w / 2;
  const doorW = 26;
  const doorH = 33;
  const doorX = midX - doorW / 2;
  const doorY = y + h - doorH - 3;

  // Small gable overhang above lab door
  ctx.fillStyle = '#0d2b26';
  ctx.beginPath();
  ctx.moveTo(doorX - 5, doorY + 2);
  ctx.lineTo(midX, doorY - 11);
  ctx.lineTo(doorX + doorW + 5, doorY + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#29a890';
  ctx.beginPath();
  ctx.moveTo(doorX - 3, doorY + 1);
  ctx.lineTo(midX, doorY - 9);
  ctx.lineTo(doorX + doorW + 3, doorY + 1);
  ctx.closePath();
  ctx.fill();

  // Poké Ball Science Crest on gable
  drawPokeballCrest(ctx, midX, doorY - 2, 4.5, '#10b981', '#a7f3d0');

  // Double Cyan-Glass & Teak Lab Doors + Stepped Threshold
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(doorX - 1, doorY + 2, doorW + 2, doorH - 2);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(doorX, doorY + 3, doorW, doorH - 3);
  ctx.fillStyle = '#67ccf5';
  ctx.fillRect(doorX + 2, doorY + 5, 9, doorH - 9);
  ctx.fillRect(midX + 2, doorY + 5, 9, doorH - 9);
  ctx.fillStyle = '#dff6ff';
  ctx.fillRect(doorX + 3, doorY + 6, 4, 6);
  ctx.fillRect(midX + 3, doorY + 6, 4, 6);

  drawEntranceSteps(ctx, doorX, y + h, doorW, 2);
  ctx.restore();
}

// ============================================================================
// 3. OBSERVATORY ANNEX — Cylindrical Copper-Teal Rotunda Tower (Reference 1!)
//    Footprint: 3x5 tiles (48x80px), Door at (x + 16..32, y + 80)
// ============================================================================
export function renderPokemonObservatoryAnnex(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 3 * TILE_SIZE; // 48px
  const h = 5 * TILE_SIZE; // 80px
  const midX = x + w / 2;
  ctx.save();

  ctx.fillStyle = 'rgba(15, 25, 32, 0.36)';
  ctx.beginPath();
  ctx.ellipse(midX + 1, y + h - 2, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 1. Cylindrical Stone Rotunda Drum (shaded left-to-right to look genuinely round!)
  const drumTop = y + 34;
  const drumH = h - 37;
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(x + 3, drumTop, w - 6, drumH + 1);
  // Lit left cylinder curve -> mid cream -> shaded right curve
  ctx.fillStyle = '#f8f4ea';
  ctx.fillRect(x + 4, drumTop + 1, 14, drumH - 8);
  ctx.fillStyle = '#e7dfd0';
  ctx.fillRect(x + 18, drumTop + 1, 14, drumH - 8);
  ctx.fillStyle = '#cbc0ad';
  ctx.fillRect(x + 32, drumTop + 1, 12, drumH - 8);

  // Warm brick base band matching Research Lab
  ctx.fillStyle = '#b57b52';
  ctx.fillRect(x + 4, drumTop + drumH - 9, w - 8, 8);
  ctx.fillStyle = '#f8f5ec';
  ctx.fillRect(x + 2, drumTop, w - 4, 3);

  // 2. Plump Hemispherical 3D Patina-Teal Observatory Dome
  ctx.fillStyle = '#0d2b26';
  ctx.beginPath();
  ctx.arc(midX, drumTop + 1, 22, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#146c5c';
  ctx.beginPath();
  ctx.arc(midX, drumTop + 1, 20, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#26a68e';
  ctx.beginPath();
  ctx.arc(midX - 3, drumTop, 15, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#99f6e4';
  ctx.fillRect(midX - 11, drumTop - 15, 7, 3);

  // Brass Telescope Shutter Slit & Sky Lens
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(midX - 4, drumTop - 19, 8, 18);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(midX - 3, drumTop - 18, 6, 16);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(midX - 2, drumTop - 16, 4, 12);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(midX - 1, drumTop - 14, 2, 4);

  // Arched Rotunda Doorway centered at x + 16..32
  const doorX = x + 15;
  const doorY = y + h - 27;
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(doorX - 1, doorY, 20, 24);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(doorX, doorY + 1, 18, 23);
  ctx.fillStyle = '#67ccf5';
  ctx.fillRect(doorX + 3, doorY + 4, 12, 11);
  ctx.fillStyle = '#dff6ff';
  ctx.fillRect(doorX + 4, doorY + 5, 4, 4);

  drawEntranceSteps(ctx, doorX - 1, y + h, 20, 2);
  ctx.restore();
}

// ============================================================================
// 4. POKÉ CENTER — Iconic HGSS / Gen 4-5 Vermilion Ribbed Dome Medical Hub!
//    Footprint: 7x6 tiles (112x96px), Door at (x + 48..64, y + 96)
// ============================================================================
export function renderPokemonCenterHQ(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 7 * TILE_SIZE; // 112px
  const h = 6 * TILE_SIZE; // 96px
  const midX = x + w / 2;
  ctx.save();

  // Soft ground shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
  ctx.fillRect(x + 4, y + h - 4, w - 4, 7);

  // 1. Chamfered Pearl-White Composite Wall Body (Rounded DS Poké Center corners!)
  const wallTop = y + 48;
  const wallH = h - 51;
  ctx.fillStyle = '#1b1f2b';
  ctx.beginPath();
  ctx.moveTo(x + 5, wallTop);
  ctx.lineTo(x + w - 5, wallTop);
  ctx.lineTo(x + w - 1, wallTop + 4);
  ctx.lineTo(x + w - 1, y + h - 3);
  ctx.lineTo(x + 1, y + h - 3);
  ctx.lineTo(x + 1, wallTop + 4);
  ctx.closePath();
  ctx.fill();

  // Sunlit pearl-white wall + soft blue-grey side chamfers for 3D cylindrical corner feel!
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + 2, wallTop + 2, w - 4, wallH - 3);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 7, wallTop + 1, w - 14, wallH - 7);

  // Slate foundation plinth + Signature HGSS Red/Blue Poké Center waist band!
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 2, y + h - 8, w - 4, 5);
  ctx.fillStyle = '#ef233c';
  ctx.fillRect(x + 2, wallTop + 5, w - 4, 3);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 2, y + h - 10, w - 4, 2);

  // 2. Iconic Vermilion-Crimson 3D Ribbed Mansard/Curved Dome Roof!
  const pcRoofPal: RoofPalette = {
    outline: '#2b090e',
    deep: '#9e1924',
    body: '#d92332',
    lit: '#f24452',
    ridge: '#ffd6da',
    fascia: '#f8fafc',
    fasciaShadow: '#cbd5e1',
  };
  drawPokemonRibbedHipRoof(ctx, x + 2, y + 8, w - 4, 41, 12, pcRoofPal, 8);

  // Blue glass skylight strip near top of Poké Center roof (classic Gen 4/5 detail!)
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(x + 26, y + 13, w - 52, 6);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 27, y + 14, w - 54, 4);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(x + 30, y + 14, w - 60, 2);

  // Central White Semi-Circular Roof Arch framing the 3D Poké Ball Sign!
  ctx.fillStyle = '#1b1f2b';
  ctx.beginPath();
  ctx.arc(midX, y + 48, 17, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(midX, y + 48, 15, Math.PI, 0);
  ctx.fill();

  drawPokeballCrest(ctx, midX, y + 39, 9.5, '#ef233c', '#ff9ebb');

  // 3. Panoramic Lobby Windows (Left & Right)
  drawPokemonWindow(ctx, x + 10, wallTop + 12, 22, 18, { warmGlow: true, sillColor: '#e2e8f0' });
  drawPokemonWindow(ctx, x + w - 32, wallTop + 12, 22, 18, { warmGlow: true, sillColor: '#e2e8f0' });

  // 4. Automatic Sky-Blue Sliding Doors + Stepped Welcome Mat
  const doorW = 28;
  const doorH = 33;
  const doorX = midX - doorW / 2;
  const doorY = y + h - doorH - 3;

  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(doorX - 2, doorY, doorW + 4, doorH);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(doorX - 1, doorY + 1, doorW + 2, 3);
  ctx.fillStyle = '#2994d8';
  ctx.fillRect(doorX, doorY + 4, doorW, doorH - 4);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(doorX + 2, doorY + 6, doorW / 2 - 3, doorH - 7);
  ctx.fillRect(midX + 1, doorY + 6, doorW / 2 - 3, doorH - 7);
  ctx.fillStyle = '#dff6ff';
  ctx.fillRect(doorX + 3, doorY + 7, 4, 8);
  ctx.fillRect(midX + 2, doorY + 7, 4, 8);
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(midX - 1, doorY + 4, 2, doorH - 4);

  // Red Poké Center doormat
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(doorX - 1, y + h - 3, doorW + 2, 4);
  ctx.fillStyle = '#ef233c';
  ctx.fillRect(doorX, y + h - 2, doorW, 2);
  ctx.restore();
}

// ============================================================================
// 5. POKÉ MART — Iconic HGSS / Gen 4-5 Cerulean Ribbed-Roof Shop!
//    Footprint: 6x6 tiles (96x96px), Door at (x + 48..64, y + 96) = tile (65, 32)
// ============================================================================
export function renderPokemonMartShop(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 6 * TILE_SIZE; // 96px
  const h = 6 * TILE_SIZE; // 96px
  ctx.save();

  ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
  ctx.fillRect(x + 3, y + h - 4, w - 2, 7);

  // 1. Chamfered Crisp White & Cerulean Composite Storefront
  const wallTop = y + 48;
  const wallH = h - 51;
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(x + 1, wallTop, w - 2, wallH + 1);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + 2, wallTop + 1, w - 4, wallH - 2);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 6, wallTop + 1, w - 12, wallH - 6);
  // Royal-blue waist accent stripe + slate plinth
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(x + 2, wallTop + 4, w - 4, 3);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 2, y + h - 7, w - 4, 4);

  // 2. Cerulean-Cobalt 3D Standing-Seam Ribbed Hip Roof (exact Reference 1 & 2!)
  const martRoofPal: RoofPalette = {
    outline: '#0f1d45',
    deep: '#1d4ed8',
    body: '#2563eb',
    lit: '#4f86f7',
    ridge: '#dbeafe',
    fascia: '#f8fafc',
    fasciaShadow: '#cbd5e1',
  };
  drawPokemonRibbedHipRoof(ctx, x + 2, y + 8, w - 4, 41, 11, martRoofPal, 8);

  // Iconic Projecting Blue-and-White Poké Mart Emblem Plaque on Roof Eave (no monospace text!)
  const badgeX = x + 12;
  const badgeY = y + 33;
  ctx.fillStyle = '#0f1d45';
  ctx.fillRect(badgeX - 1, badgeY - 1, 28, 16);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(badgeX, badgeY, 26, 14);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(badgeX + 2, badgeY + 2, 22, 10);
  drawPokeballCrest(ctx, badgeX + 8, badgeY + 7, 4, '#38bdf8', '#e0f2fe');
  // Crisp pixel bars representing MART logo next to Poké Ball
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(badgeX + 15, badgeY + 4, 7, 2);
  ctx.fillRect(badgeX + 15, badgeY + 8, 6, 2);

  // 3. Left Showcase Merchandise Window + Striped Boutique Awning
  const winX = x + 8;
  const winY = wallTop + 13;
  const winW = 34;
  const winH = 24;
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(winX - 1, winY - 1, winW + 2, winH + 2);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(winX, winY, winW, winH);
  // Display shelves with colorful Potions & Poké Balls
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(winX + 1, winY + 10, winW - 2, 2);
  ctx.fillRect(winX + 1, winY + 19, winW - 2, 2);
  ctx.fillStyle = '#a855f7';
  ctx.fillRect(winX + 4, winY + 4, 4, 6);
  ctx.fillStyle = '#ef233c';
  ctx.fillRect(winX + 12, winY + 5, 5, 5);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(winX + 20, winY + 4, 4, 6);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(winX + 27, winY + 5, 4, 5);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(winX + 6, winY + 13, 6, 6);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(winX + 18, winY + 13, 6, 6);

  // Blue & white scalloped awning above shop window
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#1d4ed8' : '#f8fafc';
    ctx.fillRect(winX - 1 + i * 6, wallTop + 7, 6, 6);
    ctx.fillRect(winX + i * 6, wallTop + 13, 4, 2);
  }

  // 4. Right-Center Automatic Blue Sliding Door aligned with doorX = 65 (x + 48..64)
  const doorX = x + 46;
  const doorW = 24;
  const doorH = 33;
  const doorY = y + h - doorH - 3;

  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(doorX - 1, doorY, doorW + 2, doorH);
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(doorX, doorY + 1, doorW, 3);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(doorX, doorY + 4, doorW, doorH - 4);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(doorX + 2, doorY + 6, 8, doorH - 8);
  ctx.fillRect(doorX + 14, doorY + 6, 8, doorH - 8);
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(doorX + 11, doorY + 4, 2, doorH - 4);

  // Blue Mart welcome mat
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(doorX - 1, y + h - 3, doorW + 2, 4);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(doorX, y + h - 2, doorW, 2);
  ctx.restore();
}

// ============================================================================
// 6. ARCADE HUB — Celadon / Goldenrod / Veilstone Pokémon Game Corner!
//    Footprint: 8x7 tiles (128x112px), Door centered at (x + 48..80, y + 112)
// ============================================================================
export function renderPokemonGameCornerArcade(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 8 * TILE_SIZE; // 128px
  const h = 7 * TILE_SIZE; // 112px
  const midX = x + w / 2;
  ctx.save();

  ctx.fillStyle = 'rgba(51, 65, 85, 0.24)';
  ctx.fillRect(x + 3, y + h - 4, w - 2, 7);

  // 1. Warm Cream-Marble & Royal-Lavender Pilaster Facade (harmonizes with sunlit Pokémon town!)
  const wallTop = y + 52;
  const wallH = h - 55;
  ctx.fillStyle = '#3b2458';
  ctx.fillRect(x + 1, wallTop, w - 2, wallH + 1);
  ctx.fillStyle = '#fbf8ff';
  ctx.fillRect(x + 2, wallTop + 1, w - 4, wallH - 7);
  ctx.fillStyle = '#9333ea';
  ctx.fillRect(x + 2, y + h - 9, w - 4, 6);
  ctx.fillStyle = '#d8b4fe';
  ctx.fillRect(x + 2, y + h - 9, w - 4, 1);

  // Decorative violet-and-gold corner pilasters
  for (const px of [x + 2, x + w - 10]) {
    ctx.fillStyle = '#7e22ce';
    ctx.fillRect(px, wallTop + 1, 8, wallH - 8);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(px + 2, wallTop + 2, 4, 3);
  }

  // Gold & magenta festival trim stripe
  ctx.fillStyle = '#eab308';
  ctx.fillRect(x + 2, wallTop + 4, w - 4, 3);
  ctx.fillStyle = '#ec4899';
  ctx.fillRect(x + 2, wallTop + 7, w - 4, 2);

  // 2. Vibrant Royal-Amethyst & Gold 3D Standing-Seam Mansard Roof!
  const arcadeRoofPal: RoofPalette = {
    outline: '#24073d',
    deep: '#581c87',
    body: '#7e22ce',
    lit: '#a855f7',
    ridge: '#f3e8ff',
    fascia: '#fde047',
    fasciaShadow: '#b45309',
  };
  drawPokemonRibbedHipRoof(ctx, x + 2, y + 10, w - 4, 43, 14, arcadeRoofPal, 8);

  // Festive Central Arched Game Corner Marquee Crest (Golden Star + Coin/Slot Emblem, zero text!)
  ctx.fillStyle = '#4c1d95';
  ctx.beginPath();
  ctx.arc(midX, y + 52, 22, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(midX, y + 52, 20, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#7e22ce';
  ctx.beginPath();
  ctx.arc(midX, y + 52, 17, Math.PI, 0);
  ctx.fill();

  // Glowing bulb chaser dots along marquee arch
  for (let a = 1; a <= 7; a++) {
    const ang = Math.PI + (a * Math.PI) / 8;
    const bx = Math.round(midX + Math.cos(ang) * 18.5);
    const by = Math.round(y + 52 + Math.sin(ang) * 18.5);
    ctx.fillStyle = a % 2 === 0 ? '#fffbeb' : '#fb7185';
    ctx.fillRect(bx - 1, by - 1, 2, 2);
  }

  // Pixel Star / Game Coin Emblem in center of arch
  ctx.fillStyle = '#fde047';
  ctx.fillRect(midX - 3, y + 38, 6, 10);
  ctx.fillRect(midX - 7, y + 41, 14, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(midX - 1, y + 40, 2, 4);
  // Flanking mini neon Poké-Joysticks on roof corners
  drawPokeballCrest(ctx, x + 22, y + 36, 4.5, '#ec4899', '#fbcfe8');
  drawPokeballCrest(ctx, x + w - 22, y + 36, 4.5, '#06b6d4', '#cffafe');

  // 3. Left & Right Game Corner Display Windows with Striped Awnings & CRT Cabinets
  for (const wx of [x + 13, x + w - 39]) {
    const wy = wallTop + 18;
    ctx.fillStyle = '#4c1d95';
    ctx.fillRect(wx - 1, wy - 1, 28, 24);
    ctx.fillStyle = '#e0e7ff';
    ctx.fillRect(wx, wy, 26, 22);
    ctx.fillStyle = '#f5f3ff';
    ctx.fillRect(wx + 1, wy + 1, 24, 9);
    // Two mini glowing pixel arcade cabinets inside window
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(wx + 3, wy + 6, 8, 15);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(wx + 4, wy + 8, 6, 5);

    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(wx + 15, wy + 6, 8, 15);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(wx + 16, wy + 8, 6, 5);

    // Subtle sunlit glass reflection streak
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(wx + 2, wy + 2, 6, 2);

    // Striped royal-violet & gold awning above window
    for (let s = 0; s < 5; s++) {
      ctx.fillStyle = s % 2 === 0 ? '#9333ea' : '#fde047';
      ctx.fillRect(wx - 1 + s * 6, wy - 7, 6, 6);
    }
  }

  // 4. Grand Velvet-Red & Brass Game Corner Double Doors
  const doorW = 34;
  const doorH = 38;
  const doorX = midX - doorW / 2;
  const doorY = y + h - doorH - 3;

  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(doorX - 2, doorY, doorW + 4, doorH);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(doorX - 1, doorY + 1, doorW + 2, doorH - 1);
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(doorX + 1, doorY + 3, 14, doorH - 4);
  ctx.fillRect(midX + 1, doorY + 3, 14, doorH - 4);
  ctx.fillStyle = '#67e8f9';
  ctx.fillRect(doorX + 3, doorY + 6, 10, 14);
  ctx.fillRect(midX + 3, doorY + 6, 10, 14);

  // Red & gold VIP carpet runner
  ctx.fillStyle = '#b45309';
  ctx.fillRect(doorX + 2, y + h - 4, doorW - 4, 5);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(doorX + 4, y + h - 4, doorW - 8, 5);
  ctx.restore();
}

// ============================================================================
// 7. TECH TOWER — Stepped Silph Co. / Devon Corp / Jubilife TV Pokémon HQ!
//    Footprint: 6x8 tiles (96x128px), Door at (x + 48..64, y + 128) = tile (65, 7)
// ============================================================================
export function renderPokemonTechTower(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 6 * TILE_SIZE; // 96px
  const h = 8 * TILE_SIZE; // 128px
  const midX = x + w / 2;
  ctx.save();

  ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
  ctx.fillRect(x + 3, y + h - 4, w - 2, 7);

  // 1. Main Stepped Pearl-Limestone & Steel-Azure Tower Shaft (y + 38 .. y + 125)
  const shaftTop = y + 38;
  const shaftH = h - 41;
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(x + 1, shaftTop, w - 2, shaftH + 1);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + 2, shaftTop + 1, w - 4, shaftH - 1);
  ctx.fillStyle = '#eff6ff';
  ctx.fillRect(x + 7, shaftTop + 1, w - 14, shaftH - 8);

  // Vertical architectural corner & center stone pilasters (like Reference 2 bottom-left HQ!)
  for (const px of [x + 2, x + 31, x + 61, x + w - 6]) {
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px, shaftTop + 2, 4, shaftH - 9);
  }
  // Slate-blue granite ground plinth
  ctx.fillStyle = '#475569';
  ctx.fillRect(x + 2, y + h - 8, w - 4, 5);

  // 3 Stories of Sparkling Sky-Blue Pokémon DS Ribbon Windows
  for (let floor = 0; floor < 3; floor++) {
    const fy = shaftTop + 8 + floor * 18;
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(x + 6, fy - 3, w - 12, 2);
    drawPokemonWindow(ctx, x + 9, fy, 19, 11, { sillColor: '#cbd5e1' });
    drawPokemonWindow(ctx, x + 38, fy, 20, 11, { sillColor: '#cbd5e1' });
    drawPokemonWindow(ctx, x + 68, fy, 19, 11, { sillColor: '#cbd5e1' });
  }

  // 2. Stepped Upper Penthouse Tier & 3D Cobalt Ribbed Roof (y + 8 .. y + 40)
  const towerRoofPal: RoofPalette = {
    outline: '#0f172a',
    deep: '#1e3a8a',
    body: '#2563eb',
    lit: '#60a5fa',
    ridge: '#e0f2fe',
    fascia: '#f8fafc',
    fasciaShadow: '#94a3b8',
  };
  drawPokemonRibbedHipRoof(ctx, x + 6, y + 12, w - 12, 27, 10, towerRoofPal, 7);

  // Penthouse Glass Rotunda Skylight + Pokégear Communications Mast
  ctx.fillStyle = '#1b1f2b';
  ctx.beginPath();
  ctx.arc(midX, y + 14, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#67e8f9';
  ctx.beginPath();
  ctx.arc(midX, y + 14, 9, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(midX - 5, y + 8, 4, 2);

  // Red & white PokéComms antenna spire
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(midX - 2, y - 6, 4, 11);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(midX - 1, y - 5, 2, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(midX - 1, y - 2, 2, 3);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(midX - 1, y + 1, 2, 3);

  // 3. Ground Floor Executive Portico Lobby (aligned cleanly with doorX = 65 -> x + 48..64)
  const doorX = x + 38;
  const doorW = 28;
  const doorH = 27;
  const doorY = y + h - doorH - 3;

  // Left ground-floor lobby window
  drawPokemonWindow(ctx, x + 10, doorY + 4, 20, 16, { warmGlow: true });

  // Portico canopy + Golden Silph/PokéTech Crest
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(doorX - 3, doorY - 4, doorW + 6, 5);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(doorX - 2, doorY - 3, doorW + 4, 3);
  drawPokeballCrest(ctx, doorX + doorW / 2, doorY - 4, 4.2, '#eab308', '#fef9c3');

  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(doorX - 1, doorY + 1, doorW + 2, doorH - 1);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(doorX, doorY + 2, doorW, doorH - 2);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(doorX + 2, doorY + 4, 10, doorH - 6);
  ctx.fillRect(doorX + 16, doorY + 4, 10, doorH - 6);
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(doorX + 13, doorY + 2, 2, doorH - 2);

  drawEntranceSteps(ctx, doorX, y + h, doorW, 2);
  ctx.restore();
}

// ============================================================================
// 8. NEIGHBOUR'S HOUSE (`villa`) — Classic HGSS/BW Vermilion-Roof Cottage!
//    Footprint: 6x5 tiles (96x80px), Door at (x + 32..48, y + 80) = tile (53, 24)
// ============================================================================
export function renderPokemonNeighbourCottage(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 6 * TILE_SIZE; // 96px
  const h = 5 * TILE_SIZE; // 80px
  ctx.save();

  ctx.fillStyle = 'rgba(15, 25, 18, 0.36)';
  ctx.fillRect(x + 3, y + h - 4, w - 2, 7);

  // Stone chimney rising from right roof slope
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(x + w - 21, y + 1, 13, 22);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + w - 20, y + 2, 11, 19);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + w - 21, y + 1, 13, 3);

  // Warm Cream Horizontal Clapboard Wall + Stone Plinth (exact Reference 1 house wall!)
  const wallTop = y + 40;
  const wallH = h - 43;
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(x + 2, wallTop, w - 4, wallH + 1);
  ctx.fillStyle = '#fbf7ec';
  ctx.fillRect(x + 3, wallTop + 1, w - 6, wallH - 7);
  ctx.fillStyle = '#78716c';
  ctx.fillRect(x + 3, y + h - 8, w - 6, 5);

  // Horizontal lap-siding shadow lines + honey-oak corner posts
  ctx.fillStyle = '#e5dec9';
  for (let sy = wallTop + 6; sy < y + h - 9; sy += 5) {
    ctx.fillRect(x + 6, sy, w - 12, 1);
  }
  ctx.fillStyle = '#854d0e';
  ctx.fillRect(x + 3, wallTop + 1, 4, wallH - 8);
  ctx.fillRect(x + w - 7, wallTop + 1, 4, wallH - 8);

  // Classic Reference 1 Vermilion-Terracotta Ribbed Pitched Roof!
  const cottageRoofPal: RoofPalette = {
    outline: '#361006',
    deep: '#b83b1a',
    body: '#e0522b',
    lit: '#f47449',
    ridge: '#ffedd5',
    fascia: '#fffbeb',
    fasciaShadow: '#d6cbb8',
  };
  drawPokemonRibbedHipRoof(ctx, x + 2, y + 4, w - 4, 37, 13, cottageRoofPal, 7);

  // Cute Gabled Attic Dormer Window on Roof Center
  const dX = x + 39;
  const dY = y + 14;
  ctx.fillStyle = '#361006';
  ctx.beginPath();
  ctx.moveTo(dX - 3, dY + 8);
  ctx.lineTo(dX + 9, dY - 2);
  ctx.lineTo(dX + 21, dY + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fbf7ec';
  ctx.fillRect(dX, dY + 7, 18, 12);
  drawPokemonWindow(ctx, dX + 3, dY + 8, 12, 9, { warmGlow: true });

  // Ground-Floor Windows with Blue Shutters & Blooming Flowerboxes
  drawPokemonWindow(ctx, x + 11, wallTop + 9, 14, 13, {
    shutterColor: '#2563eb',
    flowerBox: true,
  });
  drawPokemonWindow(ctx, x + 64, wallTop + 9, 16, 13, {
    shutterColor: '#2563eb',
    flowerBox: true,
  });

  // Recessed Warm Oak Cottage Door at x + 32..50 (aligned with doorX = 53!)
  const doorX = x + 33;
  const doorY = y + h - 30;
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(doorX - 1, doorY, 18, 27);
  ctx.fillStyle = '#9a4e1c';
  ctx.fillRect(doorX, doorY + 1, 16, 26);
  ctx.fillStyle = '#c26a2d';
  ctx.fillRect(doorX + 2, doorY + 3, 12, 22);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(doorX + 4, doorY + 5, 8, 7);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(doorX + 12, doorY + 15, 2, 3);

  drawEntranceSteps(ctx, doorX - 1, y + h, 18, 2);
  drawMiniHouseMailbox(ctx, x + 52, y + h - 16, '#ef233c');
  ctx.restore();
}

// ============================================================================
// 9. HOME MANOR (`home`) — Twin-Gable Protagonist's Two-Story Family Home!
//    Footprint: 10x7 tiles (160x112px), Door at (x + 64..84, y + 112) = tile (63, 24)
//    Chimney kept at (x + 16, y + 2) to match curling smoke in townLivingFx.ts!
// ============================================================================
export function renderPokemonPlayerHomeManor(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const w = 10 * TILE_SIZE; // 160px
  const h = 7 * TILE_SIZE; // 112px
  ctx.save();

  ctx.fillStyle = 'rgba(15, 25, 18, 0.38)';
  ctx.fillRect(x + 3, y + h - 4, w - 2, 7);

  // 1. Stone & Red-Brick Chimney on Left Slope (x + 16, y + 2 -> matches townLivingFx smoke!)
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(x + 15, y + 1, 14, 26);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 16, y + 9, 12, 17);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(x + 16, y + 2, 12, 8);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 14, y + 1, 16, 2);

  // 2. Warm Butter-Cream Stucco & Honey-Timber Two-Story Facade
  const wallTop = y + 48;
  const wallH = h - 51;
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(x + 2, wallTop, w - 4, wallH + 1);
  ctx.fillStyle = '#fef8e7';
  ctx.fillRect(x + 3, wallTop + 1, w - 6, wallH - 9);
  // Fieldstone base plinth
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 3, y + h - 10, w - 6, 7);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x + 3, y + h - 10, w - 6, 2);

  // Half-timber oak framing bands
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 3, wallTop + 1, 5, wallH - 9);
  ctx.fillRect(x + w - 8, wallTop + 1, 5, wallH - 9);
  ctx.fillRect(x + 3, wallTop + 21, w - 6, 4);

  // 3. Main Wide Slate-Navy Ribbed Roof + Twin Pitched Dormers!
  const homeRoofPal: RoofPalette = {
    outline: '#161b2e',
    deep: '#2b395c',
    body: '#3d5180',
    lit: '#5870a6',
    ridge: '#dbeafe',
    fascia: '#fffbeb',
    fasciaShadow: '#cbd5e1',
  };
  drawPokemonRibbedHipRoof(ctx, x + 2, y + 8, w - 4, 41, 15, homeRoofPal, 8);

  // Left & Right Pitched Roof Dormer Windows (Player's 2F Bedroom!)
  for (const dx of [x + 24, x + w - 46]) {
    ctx.fillStyle = '#161b2e';
    ctx.beginPath();
    ctx.moveTo(dx - 3, y + 26);
    ctx.lineTo(dx + 11, y + 14);
    ctx.lineTo(dx + 25, y + 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fef8e7';
    ctx.fillRect(dx, y + 25, 22, 16);
    drawPokemonWindow(ctx, dx + 4, y + 26, 14, 11, { warmGlow: true });
  }

  // Ground-Floor Windows with Crimson Shutters & Flowerboxes
  drawPokemonWindow(ctx, x + 16, wallTop + 29, 22, 16, {
    shutterColor: '#b91c1c',
    flowerBox: true,
  });
  drawPokemonWindow(ctx, x + w - 42, wallTop + 29, 22, 16, {
    shutterColor: '#b91c1c',
    flowerBox: true,
  });

  // 4. Projecting Gabled Front Porch Wing over Door (centered at x + 72 -> doorX = 63!)
  const porchX = x + 56;
  const porchW = 36;
  const porchMid = porchX + porchW / 2;

  // 2nd-floor balcony window & flowerbox above porch
  drawPokemonWindow(ctx, porchMid - 9, wallTop + 4, 18, 15, { warmGlow: true, flowerBox: true });

  // Pitched Terracotta-Red Porch Canopy Gable
  ctx.fillStyle = '#361006';
  ctx.beginPath();
  ctx.moveTo(porchX - 3, wallTop + 31);
  ctx.lineTo(porchMid, wallTop + 18);
  ctx.lineTo(porchX + porchW + 3, wallTop + 31);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(porchX - 1, wallTop + 30);
  ctx.lineTo(porchMid, wallTop + 20);
  ctx.lineTo(porchX + porchW + 1, wallTop + 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(porchX - 2, wallTop + 30, porchW + 4, 2);

  // Porch wooden support columns
  ctx.fillStyle = '#78350f';
  ctx.fillRect(porchX + 1, wallTop + 32, 4, h - (wallTop - y) - 35);
  ctx.fillRect(porchX + porchW - 5, wallTop + 32, 4, h - (wallTop - y) - 35);

  // Warm Arched Oak Front Door + Brass Lantern + Stepped Porch
  const doorX = porchMid - 10;
  const doorY = y + h - 32;
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(doorX - 1, doorY, 20, 29);
  ctx.fillStyle = '#854d0e';
  ctx.fillRect(doorX, doorY + 1, 18, 28);
  ctx.fillStyle = '#a16207';
  ctx.fillRect(doorX + 2, doorY + 3, 14, 24);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(doorX + 5, doorY + 5, 8, 8);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(doorX + 13, doorY + 17, 2, 3);

  drawEntranceSteps(ctx, porchX + 2, y + h, porchW - 4, 2);
  drawMiniHouseMailbox(ctx, porchX + porchW + 4, y + h - 16, '#2563eb');
  ctx.restore();
}

// ============================================================================
// 10. OPEN-AIR POKÉMON TOWN LANDMARKS (Battle Arena, Café Kiosk, Gazebo, Camp, Fountain)
// ============================================================================

export function renderPokemonBattleCourt(ctx: CanvasRenderingContext2D) {
  const arena = townConfig.getBuilding('arena');
  if (arena?.hidden) return;
  const ax = (arena ? arena.x : 59) * TILE_SIZE;
  const ay = (arena ? arena.y : 35) * TILE_SIZE;
  const aw = (arena ? arena.w : 10) * TILE_SIZE;
  const ah = (arena ? arena.h : 9) * TILE_SIZE;
  const midX = ax + Math.floor(aw / 2);
  const midY = ay + Math.floor(ah / 2);
  ctx.save();

  // 1. Chamfered Pokémon League Colosseum Stone Wall & Emerald Stadium Apron!
  ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
  ctx.fillRect(ax + 8, ay + ah - 1, aw - 14, 5);

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(ax + 12, ay);
  ctx.lineTo(ax + aw - 12, ay);
  ctx.lineTo(ax + aw, ay + 12);
  ctx.lineTo(ax + aw, ay + ah - 12);
  ctx.lineTo(ax + aw - 12, ay + ah);
  ctx.lineTo(ax + 12, ay + ah);
  ctx.lineTo(ax, ay + ah - 12);
  ctx.lineTo(ax, ay + 12);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(ax + 13, ay + 1.5);
  ctx.lineTo(ax + aw - 13, ay + 1.5);
  ctx.lineTo(ax + aw - 1.5, ay + 13);
  ctx.lineTo(ax + aw - 1.5, ay + ah - 13);
  ctx.lineTo(ax + aw - 13, ay + ah - 1.5);
  ctx.lineTo(ax + 13, ay + ah - 1.5);
  ctx.lineTo(ax + 1.5, ay + ah - 13);
  ctx.lineTo(ax + 1.5, ay + 13);
  ctx.closePath();
  ctx.fill();

  // Golden Colosseum Trim Band + Emerald Turf Sideline Apron
  ctx.fillStyle = '#d97706';
  ctx.fillRect(ax + 14, ay + 3, aw - 28, 2);
  ctx.fillRect(ax + 14, ay + ah - 5, aw - 28, 2);
  ctx.fillStyle = '#439930';
  ctx.fillRect(ax + 6, ay + 16, aw - 12, ah - 32);

  // 2. North & South Tiered Spectator Bleacher Grandstands + Striped Awnings!
  const drawGrandstand = (gx: number, gy: number, gw: number, awningMain: string, awningAlt: string) => {
    ctx.fillStyle = '#334155';
    ctx.fillRect(gx, gy, gw, 14);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(gx + 1, gy + 2, gw - 2, 4);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(gx + 1, gy + 8, gw - 2, 4);
    // Striped tournament canopy roof along top of grandstand
    for (let sx = 0; sx < gw - 4; sx += 8) {
      ctx.fillStyle = (sx / 8) % 2 === 0 ? awningMain : awningAlt;
      ctx.fillRect(gx + 2 + sx, gy, Math.min(8, gw - 4 - sx), 4);
    }
    // Colorful cheering spectator pixel dots on bleachers!
    const fanCols = ['#fde047', '#38bdf8', '#fb7185', '#4ade80', '#f97316'];
    for (let fx = gx + 6; fx < gx + gw - 6; fx += 11) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(fx, gy + 6, 3, 4);
      ctx.fillStyle = fanCols[fx % fanCols.length];
      ctx.fillRect(fx, gy + 5, 3, 2);
    }
  };

  drawGrandstand(ax + 18, ay + 3, aw - 36, '#1d4ed8', '#eff6ff'); // North Blue League Stand
  drawGrandstand(ax + 18, ay + ah - 17, midX - ax - 33, '#dc2626', '#fffbeb'); // SW Red Stand
  drawGrandstand(midX + 15, ay + ah - 17, aw - (midX - ax) - 33, '#dc2626', '#fffbeb'); // SE Red Stand

  // Grand Crimson-and-Gold Champion's Entrance Carpet at South Gate!
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(midX - 13, ay + ah - 18, 26, 18);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(midX - 10, ay + ah - 18, 20, 18);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(midX - 11, ay + ah - 18, 2, 18);
  ctx.fillRect(midX + 9, ay + ah - 18, 2, 18);

  // 3. Sunken Two-Tone Sandstone & Terracotta Regulation Battle Pitch!
  const pitchX = ax + 12;
  const pitchY = ay + 19;
  const pitchW = aw - 24;
  const pitchH = ah - 38;

  ctx.fillStyle = '#3b2514';
  ctx.fillRect(pitchX - 1, pitchY - 1, pitchW + 2, pitchH + 2);
  for (let stripe = 0; stripe < 8; stripe++) {
    const sx = pitchX + stripe * Math.floor(pitchW / 8);
    const sw = stripe === 7 ? pitchX + pitchW - sx : Math.ceil(pitchW / 8);
    ctx.fillStyle = stripe % 2 === 0 ? '#e6b17e' : '#d69c67';
    ctx.fillRect(sx, pitchY, sw, pitchH);
  }
  // Recessed stadium wall top shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
  ctx.fillRect(pitchX, pitchY, pitchW, 3);

  // Crisp White Chalk Court Lines (Horizontal East-West Stadium Orientation + North-South Cross!)
  ctx.strokeStyle = '#fffbeb';
  ctx.lineWidth = 2;
  ctx.strokeRect(pitchX + 5, pitchY + 5, pitchW - 10, pitchH - 10);
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(midX - 1, pitchY + 5, 2, pitchH - 10);

  // Gleaming Gold-Rimmed Poké Ball Center Medallion!
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.arc(midX, midY, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.arc(midX, midY, 15, 0, Math.PI * 2);
  ctx.fill();
  drawPokeballCrest(ctx, midX, midY, 11.5, '#dc2626', '#fca5a5');

  // West (Blue Challenger) & East (Red Champion) 3D Beveled Trainer Battle Boxes!
  const drawTrainerBox = (bx: number, by: number, dark: string, main: string, hi: string) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(bx - 1, by - 1, 14, 24);
    ctx.fillStyle = dark;
    ctx.fillRect(bx, by, 12, 22);
    ctx.fillStyle = main;
    ctx.fillRect(bx + 1, by + 1, 10, 18);
    ctx.fillStyle = hi;
    ctx.fillRect(bx + 2, by + 2, 8, 2);
  };
  drawTrainerBox(pitchX + 7, midY - 11, '#1e3a8a', '#3b82f6', '#93c5fd');
  drawTrainerBox(pitchX + pitchW - 19, midY - 11, '#7f1d1d', '#ef4444', '#fca5a5');

  // 4. Four Corner Stone Bastion Turrets with Floodlight Masts & League Pennant Flags!
  const bastions: Array<[number, number, string]> = [
    [ax + 2, ay + 2, '#3b82f6'],
    [ax + aw - 16, ay + 2, '#ef4444'],
    [ax + 2, ay + ah - 16, '#3b82f6'],
    [ax + aw - 16, ay + ah - 16, '#ef4444'],
  ];
  for (const [tx, ty, flagCol] of bastions) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(tx, ty, 14, 14);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(tx + 1, ty + 1, 12, 12);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(tx + 3, ty + 3, 8, 8);
    // Floodlight lamp head + fluttering pennant flag!
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(tx + 6, ty - 7, 2, 11);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tx + 4, ty - 9, 6, 3);
    ctx.fillStyle = flagCol;
    ctx.beginPath();
    ctx.moveTo(tx + 8, ty - 6);
    ctx.lineTo(tx + 15, ty - 4);
    ctx.lineTo(tx + 8, ty - 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function renderPokemonCafeKiosk(ctx: CanvasRenderingContext2D, drawFlowerBedFn: (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => void) {
  const kiosk = townConfig.getBuilding('kiosk');
  if (!kiosk || kiosk.hidden) return;
  const kx = kiosk.x * TILE_SIZE;
  const ky = kiosk.y * TILE_SIZE;
  const kw = 4.5 * TILE_SIZE; // 72px
  const kh = 3.5 * TILE_SIZE; // 56px
  ctx.save();

  ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
  ctx.fillRect(kx - 2, ky + kh - 3, kw + 6, 7);

  // Honey-Cedar Counter & Timber Base with crisp dark pixel outline
  ctx.fillStyle = '#291407';
  ctx.fillRect(kx, ky + 18, kw, kh - 18);
  ctx.fillStyle = '#9a5220';
  ctx.fillRect(kx + 1, ky + 19, kw - 2, kh - 20);
  for (let px = kx + 5; px < kx + kw - 4; px += 7) {
    ctx.fillStyle = '#783912';
    ctx.fillRect(px, ky + 34, 1, kh - 36);
  }

  // Open café interior backwall + espresso machine + pastry dome
  ctx.fillStyle = '#3b1f0e';
  ctx.fillRect(kx + 4, ky + 19, kw - 8, 13);
  // Espresso machine
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(kx + 9, ky + 21, 11, 10);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(kx + 11, ky + 23, 3, 2);
  // Berry tarts cloche
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(kx + kw - 22, ky + 23, 12, 8);
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(kx + kw - 20, ky + 26, 3, 3);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(kx + kw - 15, ky + 26, 3, 3);

  // Cream-marble service counter bar
  ctx.fillStyle = '#291407';
  ctx.fillRect(kx - 2, ky + 30, kw + 4, 6);
  ctx.fillStyle = '#f8f5ec';
  ctx.fillRect(kx - 1, ky + 31, kw + 2, 3);
  ctx.fillStyle = '#d6cbb8';
  ctx.fillRect(kx - 1, ky + 34, kw + 2, 1);

  // 3D Pitched Scalloped Mocha-Rose & Cream Pokémon Café Roof!
  const ax = kx - 4;
  const aw = kw + 8;
  ctx.fillStyle = '#291407';
  ctx.fillRect(ax - 1, ky - 1, aw + 2, 21);
  for (let sx = 0; sx < aw; sx += 8) {
    const isCream = (sx / 8) % 2 === 1;
    ctx.fillStyle = isCream ? '#fffbeb' : '#c2410c';
    ctx.fillRect(ax + sx, ky, 8, 17);
    ctx.fillStyle = isCream ? '#fde68a' : '#ea580c';
    ctx.fillRect(ax + sx, ky, 8, 4);
    // Scalloped fringe tab
    ctx.fillStyle = isCream ? '#fffbeb' : '#c2410c';
    ctx.fillRect(ax + sx + 1, ky + 17, 6, 4);
  }

  // Cute Rooftop Wooden Coffee-Cup / Poké-Puff Sign Crest
  const midX = kx + kw / 2;
  ctx.fillStyle = '#291407';
  ctx.beginPath();
  ctx.arc(midX, ky + 2, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(midX, ky + 2, 6.5, 0, Math.PI * 2);
  ctx.fill();
  // Tiny steaming pixel coffee cup inside crest
  ctx.fillStyle = '#78350f';
  ctx.fillRect(midX - 3, ky + 1, 6, 4);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(midX - 4, ky + 5, 8, 1);

  // Sidewalk Chalkboard A-Frame Espresso Menu Sign on left & Bistro Stool Bar in front!
  const sbX = kx - 11;
  const sbY = ky + kh - 18;
  ctx.fillStyle = '#291407';
  ctx.fillRect(sbX, sbY, 9, 13);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(sbX + 1, sbY + 1, 7, 9);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(sbX + 2, sbY + 2, 5, 1);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(sbX + 2, sbY + 5, 4, 1);
  ctx.fillRect(sbX + 2, sbY + 7, 5, 1);

  // 3 Red-Cushioned Barista Counter Stools along front apron
  for (const stX of [kx + 12, kx + 32, kx + 52]) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(stX + 2, ky + kh - 2, 2, 5);
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.arc(stX + 3, ky + kh - 3, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(stX + 3, ky + kh - 3.5, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cozy Mocha-Cream Bistro Parasol Table beside Flowerbox on sunny East Terrace!
  const tbX = kx + kw + 14;
  const tbY = ky + kh + 4;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
  ctx.beginPath();
  ctx.ellipse(tbX, tbY + 4, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#78350f';
  ctx.fillRect(tbX - 9, tbY, 4, 4);
  ctx.fillRect(tbX + 5, tbY, 4, 4);
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.arc(tbX, tbY, 6, 0, Math.PI * 2);
  ctx.fill();
  // Tiny espresso cup on bistro table
  ctx.fillStyle = '#b45309';
  ctx.fillRect(tbX - 1, tbY - 1, 3, 2);

  drawFlowerBedFn(ctx, kx + kw + 2, ky + kh - 26, 26, 22);
  ctx.restore();
}

export function renderPokemonSeasideGazebo(ctx: CanvasRenderingContext2D) {
  const gazebo = townConfig.getBuilding('gazebo');
  if (!gazebo || gazebo.hidden) return;
  const gx = gazebo.x * TILE_SIZE;
  const gy = gazebo.y * TILE_SIZE;
  const gw = 3 * TILE_SIZE; // 48px
  const gh = 3 * TILE_SIZE; // 48px
  const midX = gx + gw / 2;
  ctx.save();

  // Ground shadow
  ctx.fillStyle = 'rgba(15, 25, 25, 0.34)';
  ctx.beginPath();
  ctx.ellipse(midX, gy + gh - 3, 23, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stepped Octagonal Cream-Limestone Deck & Wooden Balustrade
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(gx + 3, gy + 30, gw - 6, 15);
  ctx.fillStyle = '#f4f0e6';
  ctx.fillRect(gx + 4, gy + 31, gw - 8, 11);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(gx + 4, gy + 42, gw - 8, 2);

  // Back & side white wooden railings
  ctx.fillStyle = '#64748b';
  ctx.fillRect(gx + 6, gy + 26, gw - 12, 2);
  // White turned gazebo columns
  for (const colX of [gx + 6, gx + 15, gx + gw - 18, gx + gw - 9]) {
    ctx.fillStyle = '#1b1f2b';
    ctx.fillRect(colX - 1, gy + 16, 5, 18);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(colX, gy + 16, 3, 17);
  }

  // Illustrated Off-Duty Notice Board inside gazebo
  ctx.fillStyle = '#451a03';
  ctx.fillRect(midX - 7, gy + 21, 14, 10);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(midX - 5, gy + 23, 10, 6);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(midX - 4, gy + 24, 3, 2);
  ctx.fillStyle = '#3b82f6';
  ctx.fillRect(midX + 1, gy + 24, 3, 3);

  // 3D Two-Tier Cerulean-Shingled Coastal Pavilion Roof + Golden Finial!
  ctx.fillStyle = '#0f1d45';
  ctx.beginPath();
  ctx.moveTo(gx, gy + 18);
  ctx.lineTo(midX, gy + 2);
  ctx.lineTo(gx + gw, gy + 18);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.moveTo(gx + 2, gy + 17);
  ctx.lineTo(midX, gy + 4);
  ctx.lineTo(gx + gw - 2, gy + 17);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#60a5fa';
  ctx.beginPath();
  ctx.moveTo(gx + 9, gy + 12);
  ctx.lineTo(midX, gy + 4);
  ctx.lineTo(gx + gw - 9, gy + 12);
  ctx.closePath();
  ctx.fill();

  // White overhanging fascia + Golden spire finial
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(gx + 1, gy + 17, gw - 2, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(midX - 1, gy - 1, 2, 4);
  ctx.restore();
}

export function renderPokemonRangerTent(ctx: CanvasRenderingContext2D) {
  const shelter = townConfig.getBuilding('camp');
  if (!shelter || shelter.hidden) return;
  const kx = shelter.x * TILE_SIZE;
  const ky = shelter.y * TILE_SIZE;
  const kw = 3.5 * TILE_SIZE; // 56px
  const midX = kx + kw / 2;
  ctx.save();

  ctx.fillStyle = 'rgba(15, 25, 15, 0.34)';
  ctx.fillRect(kx + 2, ky + 22, kw - 4, 6);

  // 3D Pitched Pokémon Ranger A-Frame Field Tent!
  ctx.fillStyle = '#0f291e';
  ctx.beginPath();
  ctx.moveTo(kx + 2, ky + 23);
  ctx.lineTo(midX, ky + 1);
  ctx.lineTo(kx + kw - 2, ky + 23);
  ctx.closePath();
  ctx.fill();

  // Emerald & warm khaki canvas stripes
  ctx.fillStyle = '#246b47';
  ctx.beginPath();
  ctx.moveTo(kx + 4, ky + 22);
  ctx.lineTo(midX, ky + 3);
  ctx.lineTo(kx + kw - 4, ky + 22);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#389666';
  ctx.beginPath();
  ctx.moveTo(kx + 6, ky + 21);
  ctx.lineTo(midX, ky + 3);
  ctx.lineTo(midX, ky + 21);
  ctx.closePath();
  ctx.fill();

  // Rolled-up tent entrance flap + cozy lantern & wooden supply crate inside
  ctx.fillStyle = '#1c130b';
  ctx.beginPath();
  ctx.moveTo(midX - 9, ky + 22);
  ctx.lineTo(midX, ky + 9);
  ctx.lineTo(midX + 9, ky + 22);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e7d7b5';
  ctx.fillRect(midX - 8, ky + 10, 5, 3);
  ctx.fillRect(midX + 3, ky + 10, 5, 3);
  // Glowing camp lantern inside tent
  ctx.fillStyle = '#fde047';
  ctx.fillRect(midX - 1, ky + 13, 3, 3);

  // Wooden Ranger field crate beside tent
  ctx.fillStyle = '#291407';
  ctx.fillRect(kx + kw - 12, ky + 17, 10, 9);
  ctx.fillStyle = '#b4692c';
  ctx.fillRect(kx + kw - 11, ky + 18, 8, 7);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(kx + kw - 11, ky + 21, 8, 1);
  ctx.restore();
}

export function renderPokemonPlazaFountain(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  // Grand Quatrefoil Rose-Marble & Golden Wishing-Bell Carillon Rotunda Fountain!
  const r = 29;
  ctx.save();
  // Ground contact shadow
  ctx.fillStyle = 'rgba(15, 25, 32, 0.38)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 5, r + 4, r, 0, 0, Math.PI * 2);
  ctx.fill();

  // 4 Scalloped Quatrefoil Marble Lobes (breaks plain circle into regal architecture!)
  const lobeOffsets: ReadonlyArray<[number, number]> = [
    [0, -14],
    [0, 14],
    [-14, 0],
    [14, 0],
  ];
  ctx.fillStyle = '#1b1f2b';
  for (const [lx, ly] of lobeOffsets) {
    ctx.beginPath();
    ctx.arc(cx + lx, cy + ly, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r + 1, 0, Math.PI * 2);
  ctx.fill();

  // Warm Rose-Ivory & Gold-Trimmed Marble Rim
  ctx.fillStyle = '#e7d8c9';
  for (const [lx, ly] of lobeOffsets) {
    ctx.beginPath();
    ctx.arc(cx + lx, cy + ly, 16.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fdf8f3';
  ctx.beginPath();
  ctx.arc(cx, cy, r - 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
  ctx.stroke();

  // Crystal Turquoise Basin Water + Floating Gracidea Lotus Petals
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.arc(cx, cy + 1, r - 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(cx - 1, cy, r - 9, 0, Math.PI * 2);
  ctx.fill();

  // 4 Floating Pink Lotus Blossoms on cardinal points
  for (const [px, py] of [
    [cx - 16, cy - 2],
    [cx + 14, cy - 2],
    [cx - 2, cy - 16],
    [cx - 2, cy + 13],
  ]) {
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(px, py + 1, 4, 3);
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(px + 1, py, 3, 2);
  }

  // Sparkling concentric water ripple
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, 13, 0, Math.PI * 2);
  ctx.stroke();

  // Sculpted Upper Rose-Marble Chalice Tier
  ctx.fillStyle = '#1b1f2b';
  ctx.beginPath();
  ctx.arc(cx, cy - 2, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fdf4ff';
  ctx.beginPath();
  ctx.arc(cx, cy - 2, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#67e8f9';
  ctx.beginPath();
  ctx.arc(cx, cy - 3, 6.5, 0, Math.PI * 2);
  ctx.fill();

  // Ornate Gilded Meloetta / Chimecho Wishing-Bell Carillon Arch rising above basin!
  ctx.fillStyle = '#78350f';
  ctx.fillRect(cx - 8, cy - 17, 3, 15);
  ctx.fillRect(cx + 5, cy - 17, 3, 15);
  ctx.beginPath();
  ctx.arc(cx, cy - 17, 8, Math.PI, 0);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#78350f';
  ctx.stroke();

  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx - 7, cy - 17, 2, 14);
  ctx.fillRect(cx + 5, cy - 17, 2, 14);
  ctx.beginPath();
  ctx.arc(cx, cy - 17, 7, Math.PI, 0);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#fde047';
  ctx.stroke();

  // Twin Hanging Golden Wishing Bells & Star Crown Finial
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(cx - 4, cy - 17, 3, 4);
  ctx.fillRect(cx + 1, cy - 17, 3, 4);
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(cx - 1, cy - 27, 2, 4);
  ctx.fillRect(cx - 3, cy - 26, 6, 2);
  ctx.restore();
}
