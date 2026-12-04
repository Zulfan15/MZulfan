import type { TownMap } from '../types';

const TILE_SIZE = 16;

/**
 * Pure Classical White Alabaster Marble Fluted Corinthian/Ionic Column (1x1 base, rising 35px tall).
 * Features a double-stepped Attic pedestal base, crisp vertical fluting, and scrolled volute capital.
 * Keeps `broken = true` mossy ruin rendering for the weathered Spear Pillar summit columns.
 */
export function drawClassicalMarbleColumn(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  broken: boolean,
  extraHeightPx = 0,
  capitalAccent: 'gold' | 'sapphire' = 'gold'
) {
  ctx.save();

  // Ground contact shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.beginPath();
  ctx.ellipse(px + 8.5, py + 14.5, 7.5, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Double-stepped Attic marble pedestal base (plinth + upper torus molding)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 1, py + 10, 14, 5);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(px + 2, py + 12, 12, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 2, py + 11, 12, 1);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 2, py + 8, 12, 3);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 3, py + 9, 10, 2);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 3, py + 10, 10, 1);

  const topY = broken ? py - 6 : py - 15 - extraHeightPx;
  const shaftH = py + 8 - topY;

  // Fluted alabaster marble column shaft
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 3, topY, 10, shaftH);
  // Sunlit left white highlight, alabaster center, cool shaded right edge
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 4, topY + 1, 3, shaftH - 1);
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(px + 7, topY + 1, 3, shaftH - 1);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 10, topY + 1, 2, shaftH - 1);
  // Carved vertical flute grooves
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 6, topY + 2, 1, shaftH - 3);
  ctx.fillRect(px + 9, topY + 2, 1, shaftH - 3);

  if (broken) {
    // Jagged ancient fracture + green moss cushion for Spear Pillar summit ruins
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 3, topY - 2, 5, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + 4, topY - 1, 4, 2);
    ctx.fillStyle = '#2e8b3c';
    ctx.fillRect(px + 7, topY, 5, 3);
    ctx.fillStyle = '#74d65c';
    ctx.fillRect(px + 8, topY, 3, 1);
  } else {
    // Ornate Classical Corinthian / Ionic Volute Capital & Stepped White Marble Abacus
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 1, topY - 5, 14, 6);
    // Top abacus slab (bright white)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + 2, topY - 4, 12, 1.5);
    // Flared capital bell & subtle gold or royal sapphire-and-gold fillet
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(px + 2, topY - 2.5, 12, 2.5);
    if (capitalAccent === 'sapphire') {
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(px + 4, topY - 2, 8, 1.2);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(px + 4, topY - 0.8, 8, 0.8);
    } else {
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(px + 4, topY - 1, 8, 1);
    }
    // Carved left & right Ionic/Corinthian scroll volutes
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + 2, topY - 2.5, 2, 2);
    ctx.fillRect(px + 12, topY - 2.5, 2, 2);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(px + 2.5, topY - 2, 1, 1);
    ctx.fillRect(px + 12.5, topY - 2, 1, 1);
  }

  ctx.restore();
}

/**
 * Baked background half of a Classical White Marble Portico Gateway:
 * draws soft road cast shadow + left & right fluted columns while keeping center lanes open.
 */
export function drawMarblePorticoColumns(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  spanTiles: number
) {
  const totalW = spanTiles * TILE_SIZE;
  ctx.save();
  // Soft overhead arch shadow across the cobblestone walkway between the two columns
  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.fillRect(px + TILE_SIZE, py + 10, totalW - 2 * TILE_SIZE, 5);
  ctx.restore();

  drawClassicalMarbleColumn(ctx, px, py, false);
  drawClassicalMarbleColumn(ctx, px + (spanTiles - 1) * TILE_SIZE, py, false);
}

/**
 * Overhead Classical Triangular Pediment Entablature with Dentil Frieze & Central Circular Medallion Oculus.
 * Drawn above the player/NPCs so characters walk smoothly underneath the grand white marble gateway.
 */
function drawMarblePedimentOverhead(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  spanTiles: number
) {
  const w = spanTiles * TILE_SIZE;
  const midX = px + w / 2;
  const baseY = py - 20; // rests cleanly atop twin Corinthian capitals
  const friezeTop = baseY - 7; // py - 27
  const apexY = friezeTop - 14; // py - 41

  ctx.save();

  // 1. Horizontal Architrave & Dentil Frieze Beam
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px - 2, friezeTop - 1, w + 4, 9);
  // Lower architrave soffit band
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px - 1, baseY - 2, w + 2, 2);
  // Main alabaster frieze face
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px - 1, friezeTop, w + 2, 5);
  // Carved repeating dentil blocks beneath cornice
  ctx.fillStyle = '#94a3b8';
  for (let dx = px + 2; dx <= px + w - 4; dx += 4) {
    ctx.fillRect(dx, friezeTop + 1, 2, 2);
  }
  // Projecting horizontal cornice ledge
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px - 4, friezeTop - 2, w + 8, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px - 3, friezeTop - 1, w + 6, 1.5);

  // 2. Triangular Classical Pediment Gable (Parthenon proportion)
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(px - 5, friezeTop - 1);
  ctx.lineTo(midX, apexY - 1);
  ctx.lineTo(px + w + 5, friezeTop - 1);
  ctx.closePath();
  ctx.fill();

  // Outer sunlit marble raking cornice
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(px - 2, friezeTop - 2);
  ctx.lineTo(midX, apexY + 0.5);
  ctx.lineTo(px + w + 2, friezeTop - 2);
  ctx.closePath();
  ctx.fill();

  // Recessed shaded triangular tympanum interior
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.moveTo(px + 9, friezeTop - 3);
  ctx.lineTo(midX, apexY + 3.5);
  ctx.lineTo(px + w - 9, friezeTop - 3);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(px + 12, friezeTop - 3.5);
  ctx.lineTo(midX, apexY + 4.5);
  ctx.lineTo(px + w - 12, friezeTop - 3.5);
  ctx.closePath();
  ctx.fill();

  // 3. Central Carved Circular Medallion Oculus inside Tympanum
  const ocY = friezeTop - 6.5;
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(midX, ocY, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(midX, ocY, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(midX, ocY, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(midX, ocY, 1.3, 0, Math.PI * 2);
  ctx.fill();

  // 4. Sculpted Apex Acroterion Finial
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(midX - 2.5, apexY - 3, 5, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(midX - 1.5, apexY - 2, 3, 1.5);

  ctx.restore();
}

/**
 * Overhead Graceful Curved Roman White Marble Triumphal Archway with Molded Archivolt & Medallion Keystone.
 * Parameterized by `spanTiles` (6 tiles at (39,25) Promenade, 5 tiles at (39,49) Sundial Sanctuary).
 */
function drawMarbleArchOverhead(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  spanTiles: number
) {
  const w = spanTiles * TILE_SIZE;
  const midX = px + w / 2;
  const capY = py - 20; // top of Corinthian capitals
  const innerSpanL = px + 14;
  const innerSpanR = px + w - 14;
  // Exact quadratic Bezier apex control points: apex = 0.5 * (y0 + yc)
  const innerApexY = capY - (spanTiles >= 6 ? 9 : 8);
  const outerApexY = capY - (spanTiles >= 6 ? 18 : 16.5);
  const ycIn = 2 * innerApexY - (capY + 1);
  const ycOut = 2 * outerApexY - (capY - 6);
  const ycMid = (ycIn + ycOut) / 2;

  ctx.save();

  // 1. Curved White Marble Triumphal Arch Vault (outline -> alabaster body -> sunlit crown rim -> inner groove)
  // Dark outer silhouette
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(px + 1, capY - 7);
  ctx.lineTo(innerSpanL - 2, capY - 7);
  ctx.quadraticCurveTo(midX, ycOut - 2, innerSpanR + 2, capY - 7);
  ctx.lineTo(px + w - 1, capY - 7);
  ctx.lineTo(px + w - 1, capY + 1);
  ctx.lineTo(innerSpanR, capY + 1);
  ctx.quadraticCurveTo(midX, ycIn, innerSpanL, capY + 1);
  ctx.lineTo(px + 1, capY + 1);
  ctx.closePath();
  ctx.fill();

  // Main bright alabaster marble archivolt body
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(px + 2, capY - 6);
  ctx.lineTo(innerSpanL - 1, capY - 6);
  ctx.quadraticCurveTo(midX, ycOut, innerSpanR + 1, capY - 6);
  ctx.lineTo(px + w - 2, capY - 6);
  ctx.lineTo(px + w - 2, capY);
  ctx.lineTo(innerSpanR + 1, capY);
  ctx.quadraticCurveTo(midX, ycIn + 2, innerSpanL - 1, capY);
  ctx.lineTo(px + 2, capY);
  ctx.closePath();
  ctx.fill();

  // Sunlit pure-white upper cornice curve
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(innerSpanL - 1, capY - 5.5);
  ctx.quadraticCurveTo(midX, ycOut + 1, innerSpanR + 1, capY - 5.5);
  ctx.stroke();

  // Molded recessed archivolt groove line running centered along the arch curve
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(innerSpanL, capY - 3);
  ctx.quadraticCurveTo(midX, ycMid, innerSpanR, capY - 3);
  ctx.stroke();

  // Subtle shaded underside soffit along inner vault rim
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(innerSpanL, capY - 0.5);
  ctx.quadraticCurveTo(midX, ycIn + 3.5, innerSpanR, capY - 0.5);
  ctx.stroke();

  // 2. Stepped Twin Cornice Impost Blocks directly above left & right columns
  for (const bx of [px - 2, px + w - 16]) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(bx, capY - 7, 18, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx + 1, capY - 6, 16, 2);
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(bx + 1, capY - 4, 16, 2.5);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(bx + 1, capY - 1.5, 16, 1.5);
  }

  // 3. Carved Central Keystone & Circular Medallion Crest dead-center at Crown of Arch
  const crownY = (innerApexY + outerApexY) / 2;
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(midX, crownY, 4.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(midX, crownY, 3.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(midX, crownY, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(midX, crownY, 1.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Ground stylobate platform for the 7x4 Walk-Through Classical Greco-Roman Parthenon Temple Pavilion
 * at (38..44, 45..48) centered around (41..42, 46..47):
 * 3-stepped Pentelic marble crepidoma, polished checkered temple floor, & central golden laurel mosaic.
 */
export function drawMarbleParthenonStylobate(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number
) {
  const w = 7 * TILE_SIZE; // 112px
  const h = 4 * TILE_SIZE; // 64px
  const cx = px + w / 2;
  const cy = py + h / 2;

  ctx.save();

  // Ambient foundation drop shadow + subtle pale front reflection sheen
  ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
  ctx.fillRect(px - 5, py + 3, w + 10, h + 4);
  ctx.fillStyle = 'rgba(248, 250, 252, 0.22)';
  ctx.fillRect(px - 3, py + h + 4, w + 6, 4);

  // Step 1 (lowest widest marble crepidoma step)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px - 4, py + 1, w + 8, h + 4);
  ctx.fillStyle = '#cdc5b5'; // warm limestone-marble riser
  ctx.fillRect(px - 3, py + h + 1, w + 6, 3);
  ctx.fillStyle = '#ece6da'; // tread
  ctx.fillRect(px - 3, py + 2, w + 6, h - 1);

  // Step 2 (middle marble crepidoma step)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px - 2, py - 1, w + 4, h + 2);
  ctx.fillStyle = '#dad3c4';
  ctx.fillRect(px - 1, py + h - 2, w + 2, 2);
  ctx.fillStyle = '#f5f2ea';
  ctx.fillRect(px - 1, py, w + 2, h - 2);

  // Step 3 (upper stylobate temple deck)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px, py - 2, w, h);
  ctx.fillStyle = '#e5dfd2';
  ctx.fillRect(px + 1, py + h - 5, w - 2, 2);
  ctx.fillStyle = '#faf8f2';
  ctx.fillRect(px + 1, py - 1, w - 2, h - 4);

  // Polished checkered alabaster & cream marble interior floor slabs
  const slab = 8;
  for (let ry = 0; ry < h - 8; ry += slab) {
    for (let rx = 0; rx < w - 4; rx += slab) {
      const alt = ((rx + ry) / slab) % 2 === 0;
      ctx.fillStyle = alt ? '#ffffff' : '#f0ebe0';
      ctx.fillRect(px + 2 + rx, py + 1 + ry, slab, slab);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.fillRect(px + 2 + rx, py + 1 + ry + slab - 1, slab, 1);
      ctx.fillRect(px + 2 + rx + slab - 1, py + 1 + ry, 1, slab);
    }
  }

  // Sunlit top bevel highlight along the upper stylobate edge
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 1, py - 1, w - 2, 1.5);
  ctx.fillRect(px + 1, py + h - 6, w - 2, 1);

  // Carved Classical Greek-Key & Golden Laurel Sunburst Medallion on center temple floor
  ctx.fillStyle = '#d6cbb8';
  ctx.beginPath();
  ctx.arc(cx, cy - 1, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(cx, cy - 1, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#faf8f2';
  ctx.beginPath();
  ctx.arc(cx, cy - 1, 9, 0, Math.PI * 2);
  ctx.fill();
  // 8 radial classical compass rays inside medallion
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * 2.5, cy - 1 + Math.sin(ang) * 2.5);
    ctx.lineTo(cx + Math.cos(ang) * 8, cy - 1 + Math.sin(ang) * 8);
    ctx.stroke();
  }
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(cx, cy - 1, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Soft interior peristyle roof shade cast onto temple floor
  ctx.fillStyle = 'rgba(30, 41, 59, 0.10)';
  ctx.fillRect(px + 4, py + 2, w - 8, h - 18);

  // Subtle step-edge treads along the grand 3-tile central south & north entrances + west/east openings
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 2 * TILE_SIZE, py + h - 2, 3 * TILE_SIZE, 1);
  ctx.fillRect(px + 2 * TILE_SIZE, py + h + 1, 3 * TILE_SIZE, 1);
  ctx.fillRect(px + 2 * TILE_SIZE, py + h + 3, 3 * TILE_SIZE, 1);

  ctx.restore();
}

/**
 * Peripteral fluted white marble Corinthian columns for the 7x4 Parthenon Temple Pavilion:
 * - Rear colonnade piers (y = 45, x = 38,39,43,44): grounded Attic bases & fluted shafts rising cleanly
 *   into the shaded roof soffit (never poking above the sloped rear eaves!).
 * - Monumental south front facade row (y = 48, x = 38,39,43,44): 4 full-height fluted Corinthian columns
 *   standing squarely atop the 3rd stylobate step, framing the wide 3-tile central N-S portal (40..42).
 */
export function drawMarbleParthenonColumns(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number
) {
  const colOffsetsX = [0, 1, 5, 6]; // x = 38, 39, 43, 44 (center 40..42 open!)

  // Rear colonnade piers tucked cleanly beneath the overhead roof eaves (py + 6 .. py + 15)
  ctx.save();
  for (const ox of colOffsetsX) {
    const cx = px + ox * TILE_SIZE;
    // Ground shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.beginPath();
    ctx.ellipse(cx + 8.5, py + 14.5, 7.2, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    // Double-stepped Attic pedestal base
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(cx + 1, py + 10, 14, 5);
    ctx.fillStyle = '#d6cebe';
    ctx.fillRect(cx + 2, py + 12, 12, 2);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cx + 2, py + 11, 12, 1);
    // Shaded fluted lower shaft rising cleanly up into the overhanging temple roof soffit
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(cx + 3, py + 5, 10, 6);
    ctx.fillStyle = '#e6dfd1';
    ctx.fillRect(cx + 4, py + 5, 3, 6);
    ctx.fillStyle = '#d6cebe';
    ctx.fillRect(cx + 7, py + 5, 3, 6);
    ctx.fillStyle = '#b5ab98';
    ctx.fillRect(cx + 10, py + 5, 2, 6);
    ctx.fillStyle = '#8c8270';
    ctx.fillRect(cx + 6, py + 5, 1, 6);
    ctx.fillRect(cx + 9, py + 5, 1, 6);
  }
  ctx.restore();

  // Monumental south front facade row (y = 48), standing squarely atop the 3rd stylobate step
  // Raised +16px (1 full tile taller!) for grand classical Greek Parthenon proportions!
  const frontY = py + 3 * TILE_SIZE;
  for (const ox of colOffsetsX) {
    drawClassicalMarbleColumn(ctx, px + ox * TILE_SIZE, frontY - 3, false, TILE_SIZE);
  }
}

/**
 * Overhead 3D Parthenon Temple Roof, Triglyph-and-Metope Rosette Frieze, Dentil Cornice,
 * Classical Triangular Pediment with Relief Tympanum & Sculpted Acroteria Finials.
 * Rendered ABOVE player & NPCs so characters walk smoothly inside & beneath the temple!
 */
function drawMarbleParthenonOverhead(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number
) {
  const w = 7 * TILE_SIZE; // 112px
  const midX = px + w / 2; // px + 56
  const frontY = py + 3 * TILE_SIZE - 3; // matches front columns seated on step 3
  const capTop = frontY - 20 - TILE_SIZE; // raised +16px (1 tile taller!) resting atop tall Corinthian capitals (729)
  const archTop = capTop - 5; // architrave top (724)
  const friezeTop = archTop - 8; // triglyph-metope frieze top (716)
  const corniceTop = friezeTop - 4; // dentil cornice ledge top (712)
  const apexY = corniceTop - 22; // towering classical pediment apex (690)

  ctx.save();

  // 1. 3D Pitched Ribbed White-Marble Parthenon Roof receding slightly behind the front pediment
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(px - 3, corniceTop - 2);
  ctx.lineTo(px + 6, apexY - 3);
  ctx.lineTo(px + w - 6, apexY - 3);
  ctx.lineTo(px + w + 3, corniceTop - 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#eae4d7';
  ctx.beginPath();
  ctx.moveTo(px - 1, corniceTop - 2);
  ctx.lineTo(px + 7, apexY - 1.5);
  ctx.lineTo(px + w - 7, apexY - 1.5);
  ctx.lineTo(px + w + 1, corniceTop - 2);
  ctx.closePath();
  ctx.fill();

  // Carved marble roof pan-tile ribs running front-to-back along the pitched slopes
  ctx.fillStyle = '#d3cab8';
  for (let rx = px + 8; rx <= px + w - 10; rx += 8) {
    ctx.fillRect(rx, apexY + 1, 2, corniceTop - apexY - 4);
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 7, apexY - 1.5, w - 14, 2);

  // 2. Monumental Classical Architrave + Triglyph-and-Metope Rosette Frieze + Dentil Cornice
  // Soft cast overhang shadow right below the architrave across the open central entrance
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.fillRect(px + 30, capTop, w - 60, 4);

  // Outer frame of full entablature block
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px - 4, corniceTop, w + 8, capTop - corniceTop + 2);

  // Lower Architrave Beam (2 stepped ivory marble bands)
  ctx.fillStyle = '#d6cebe';
  ctx.fillRect(px - 3, capTop - 2, w + 6, 3);
  ctx.fillStyle = '#faf8f2';
  ctx.fillRect(px - 3, archTop, w + 6, 3);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px - 3, archTop - 1, w + 6, 1);

  // Classical Doric/Corinthian Triglyph & Rosette-Metope Frieze Band
  ctx.fillStyle = '#ece6d8';
  ctx.fillRect(px - 3, friezeTop, w + 6, archTop - friezeTop - 1);
  // Repeating vertical triglyphs (3 vertical stone grooves) + recessed metopes with circular laurel rosettes
  for (let fx = px - 2; fx <= px + w - 6; fx += 12) {
    // Triglyph block (width 5px)
    ctx.fillStyle = '#d6cebe';
    ctx.fillRect(fx, friezeTop, 5, archTop - friezeTop - 1);
    ctx.fillStyle = '#9e9481';
    ctx.fillRect(fx + 1, friezeTop + 1, 1, archTop - friezeTop - 3);
    ctx.fillRect(fx + 3, friezeTop + 1, 1, archTop - friezeTop - 3);
    // Metope circular carved rosette medallion in the 7px gap beside each triglyph
    if (fx + 9 <= px + w) {
      const mcx = fx + 8.5;
      const mcy = (friezeTop + archTop - 1) / 2;
      ctx.fillStyle = '#b5ab98';
      ctx.beginPath();
      ctx.arc(mcx, mcy, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(mcx, mcy, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d97706';
      ctx.fillRect(mcx - 0.5, mcy - 0.5, 1, 1);
    }
  }

  // Projecting Horizontal Dentil Cornice Ledge
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px - 6, corniceTop - 1, w + 12, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px - 5, corniceTop, w + 10, 2);
  ctx.fillStyle = '#ded7c7';
  ctx.fillRect(px - 5, corniceTop + 2, w + 10, 1.5);
  // Crisp repeating dentil blocks underneath cornice lip
  ctx.fillStyle = '#9e9481';
  for (let dx = px - 3; dx <= px + w + 1; dx += 4) {
    ctx.fillRect(dx, corniceTop + 2, 2, 1.5);
  }

  // 3. Towering Classical Triangular Parthenon Pediment Gable
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(px - 7, corniceTop);
  ctx.lineTo(midX, apexY - 1);
  ctx.lineTo(px + w + 7, corniceTop);
  ctx.closePath();
  ctx.fill();

  // Outer sunlit marble raking cornice
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(px - 4, corniceTop - 0.5);
  ctx.lineTo(midX, apexY + 0.5);
  ctx.lineTo(px + w + 4, corniceTop - 0.5);
  ctx.closePath();
  ctx.fill();

  // Inner stepped raking bevel
  ctx.fillStyle = '#e6dfd1';
  ctx.beginPath();
  ctx.moveTo(px + 2, corniceTop - 1.5);
  ctx.lineTo(midX, apexY + 2.5);
  ctx.lineTo(px + w - 2, corniceTop - 1.5);
  ctx.closePath();
  ctx.fill();

  // Recessed shadowed classical pediment tympanum
  ctx.fillStyle = '#c5bca9';
  ctx.beginPath();
  ctx.moveTo(px + 10, corniceTop - 2.5);
  ctx.lineTo(midX, apexY + 5);
  ctx.lineTo(px + w - 10, corniceTop - 2.5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#d8d1c2';
  ctx.beginPath();
  ctx.moveTo(px + 14, corniceTop - 3);
  ctx.lineTo(midX, apexY + 6.5);
  ctx.lineTo(px + w - 14, corniceTop - 3);
  ctx.closePath();
  ctx.fill();

  // Sculpted classical pediment relief motifs flanking the central laurel medallion
  const medY = corniceTop - 9.5;
  ctx.fillStyle = '#f5f2ea';
  // Left & right carved relief winged scrolls inside tympanum
  ctx.fillRect(midX - 24, corniceTop - 5.5, 13, 2);
  ctx.fillRect(midX - 18, corniceTop - 7.5, 7, 2);
  ctx.fillRect(midX + 11, corniceTop - 5.5, 13, 2);
  ctx.fillRect(midX + 11, corniceTop - 7.5, 7, 2);

  // Central Carved Circular Laurel & Gold Medallion Emblem
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(midX, medY, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(midX, medY, 4.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d6cbb8';
  ctx.beginPath();
  ctx.arc(midX, medY, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(midX, medY, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // 4. Sculpted Apex & Corner Acroteria Finials (classical Greco-Roman palmette crests!)
  // Grand Apex Acroterion
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(midX - 4, apexY - 5, 8, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(midX - 3, apexY - 4, 6, 3);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(midX - 1, apexY - 4, 2, 2);
  // Twin Corner Acroteria on left & right eaves
  for (const ax of [px - 6, px + w + 2]) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(ax, corniceTop - 4, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ax + 1, corniceTop - 3, 2, 2);
  }

  ctx.restore();
}

/**
 * Ground terrace for the 6x4 Classical Roman Azure-Domed Nymphaeum Belvedere at (39..44, 25..28)
 * enclosing (42, 26) right above the Koi Lagoon Headwater Spring (41..42, 28).
 * Distinct from the warm rectangular Parthenon: cool Carrara white marble + royal sapphire-azure
 * & gold circular aqueduct water-wave mosaic inlay!
 */
export function drawMarbleNymphaeumTerrace(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number
) {
  const w = 6 * TILE_SIZE; // 96px
  const topY = py + 8; // tucked cleanly behind solid entablature/arch (zero peeking square corners!)
  const botY = py + 3 * TILE_SIZE; // 448 (exact north rim of blue Headwater Spring at y = 28)
  const wingBotY = py + 4 * TILE_SIZE + 1; // 465 (cradles both front columns at y = 28!)
  const wingW = 20; // left/right stepped marble balcony plinths flanking the blue spring
  const cx = px + w / 2; // px + 48
  const cy = py + 28; // visually centered under the grand arch vault

  ctx.save();

  // 1. Soft foundation shadow under the entire U-shaped Nymphaeum Belvedere balcony
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.fillRect(px - 3, topY + 2, w + 6, botY - topY + 2);
  ctx.fillRect(px - 3, botY, wingW + 4, wingBotY - botY + 3);
  ctx.fillRect(px + w - wingW - 1, botY, wingW + 4, wingBotY - botY + 3);

  // 2. U-Shaped 2-Stepped Carrara Marble Balcony Base (outer plinth + upper deck)
  // Outer step silhouette
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(px - 2, topY);
  ctx.lineTo(px + w + 2, topY);
  ctx.lineTo(px + w + 2, wingBotY + 1);
  ctx.lineTo(px + w - wingW - 1, wingBotY + 1);
  ctx.lineTo(px + w - wingW - 1, botY + 1);
  ctx.lineTo(px + wingW + 1, botY + 1);
  ctx.lineTo(px + wingW + 1, wingBotY + 1);
  ctx.lineTo(px - 2, wingBotY + 1);
  ctx.closePath();
  ctx.fill();

  // Lower step shaded riser & tread
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px - 1, botY - 2, w + 2, 2);
  ctx.fillRect(px - 1, wingBotY - 2, wingW + 1, 2);
  ctx.fillRect(px + w - wingW, wingBotY - 2, wingW + 1, 2);

  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(px - 1, topY + 1);
  ctx.lineTo(px + w + 1, topY + 1);
  ctx.lineTo(px + w + 1, wingBotY - 2);
  ctx.lineTo(px + w - wingW, wingBotY - 2);
  ctx.lineTo(px + w - wingW, botY - 2);
  ctx.lineTo(px + wingW, botY - 2);
  ctx.lineTo(px + wingW, wingBotY - 2);
  ctx.lineTo(px - 1, wingBotY - 2);
  ctx.closePath();
  ctx.fill();

  // Upper honed Carrara marble terrace deck
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(px + 1, topY + 2);
  ctx.lineTo(px + w - 1, topY + 2);
  ctx.lineTo(px + w - 1, wingBotY - 4);
  ctx.lineTo(px + w - wingW + 2, wingBotY - 4);
  ctx.lineTo(px + w - wingW + 2, botY - 4);
  ctx.lineTo(px + wingW - 2, botY - 4);
  ctx.lineTo(px + wingW - 2, wingBotY - 4);
  ctx.lineTo(px + 1, wingBotY - 4);
  ctx.closePath();
  ctx.fill();

  // Subtle honed Carrara marble checkered slabs on main terrace
  const slab = 8;
  for (let ry = topY + 2; ry < botY - 4; ry += slab) {
    for (let rx = px + 2; rx < px + w - 2; rx += slab) {
      const sh = Math.min(slab, botY - 4 - ry);
      const sw = Math.min(slab, px + w - 2 - rx);
      const alt = ((Math.floor((rx - px) / slab) + Math.floor((ry - topY) / slab)) % 2) === 0;
      ctx.fillStyle = alt ? '#fafcff' : '#edf2f8';
      ctx.fillRect(rx, ry, sw, sh);
      ctx.fillStyle = 'rgba(100, 116, 139, 0.14)';
      ctx.fillRect(rx, ry + sh - 1, sw, 1);
      ctx.fillRect(rx + sw - 1, ry, 1, sh);
    }
  }

  // Refined royal sapphire & gold border inlay framing the main belvedere deck
  ctx.strokeStyle = '#0369a1';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(px + 5, topY + 4, w - 10, botY - topY - 10);
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 0.8;
  ctx.strokeRect(px + 7, topY + 6, w - 14, botY - topY - 14);

  // Subtle decorative sapphire diamond tiles on both wing plinths
  for (const wx of [px + 9, px + w - 9]) {
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(wx - 5, botY - 2, 10, 12);
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1;
    ctx.strokeRect(wx - 5, botY - 2, 10, 12);
  }

  // 3. Refined Octagonal Sapphire-Azure & Gold Roman Aqueduct Compass Mosaic at (41.5, 26.75)
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(cx, cy, 12.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0369a1';
  ctx.beginPath();
  ctx.arc(cx, cy, 10.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.arc(cx, cy, 9.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(cx, cy, 8.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, 6.8, 0, Math.PI * 2);
  ctx.fill();

  // Crisp 8-point nautical sapphire & gold compass star
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? 6.4 : 4.8;
    ctx.strokeStyle = i % 2 === 0 ? '#0284c7' : '#d97706';
    ctx.lineWidth = i % 2 === 0 ? 1.4 : 1;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
    ctx.stroke();
  }
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(cx, cy, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(cx - 0.5, cy - 0.5, 0.9, 0, Math.PI * 2);
  ctx.fill();

  // 4. Soft Vaulted Interior Shadow cast across upper half of terrace underneath the dome & arch
  ctx.fillStyle = 'rgba(15, 23, 42, 0.11)';
  ctx.fillRect(px + 2, topY + 2, w - 4, 13);

  // 5. Carved White Marble Overlook Coping & Central Golden Spring-Crest above the Blue Spring
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + wingW - 2, botY - 4, w - wingW * 2 + 4, 2);
  ctx.fillStyle = '#94a3b8';
  for (let sx = px + wingW + 2; sx <= px + w - wingW - 4; sx += 8) {
    ctx.fillRect(sx, botY - 4, 1, 2);
  }
  // Tiny carved marble & gold water-crest centerpiece framing the spring headwater
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(cx - 5, botY - 5, 10, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 4, botY - 4, 8, 3);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(cx - 2, botY - 3.5, 4, 2);

  ctx.restore();
}

/**
 * Columns for the 6x4 Classical Roman Nymphaeum Belvedere at (39, 25):
 * - Rear grounded piers at (39, 25) & (44, 25) tucked seamlessly beneath the entablature wings.
 * - Front monumental columns at (39, 28) & (44, 28) seated squarely atop the U-shaped marble
 *   wing plinths (+12px tall, Carrara white marble with royal sapphire-and-gold Corinthian capitals).
 */
export function drawMarbleNymphaeumColumns(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number
) {
  const rightX = px + 5 * TILE_SIZE; // x = 44

  // Monumental tall front Carrara & Sapphire-Gold Corinthian columns seated squarely on the wing plinths
  const frontY = py + 3 * TILE_SIZE - 2;
  drawClassicalMarbleColumn(ctx, px, frontY, false, 12, 'sapphire');
  drawClassicalMarbleColumn(ctx, rightX, frontY, false, 12, 'sapphire');
}

/**
 * Overhead Classical Roman Azure-Domed Nymphaeum Belvedere Crown (Polished V2):
 * - Unified solid sculpted white-marble Triumphal Arch & Spandrel Entablature with carved medallions
 * - Classical white marble roof balustrade railings & corner sculpted urn finials
 * - 3D Cylindrical Rotunda Clerestory Drum with 4 true rounded-arch sapphire stained-glass windows & pilasters
 * - Clipped 4-tone Sky-Azure & Alabaster White Ribbed Cupola Dome + Ornate Belvedere Lantern & Golden Finial
 */
function drawMarbleNymphaeumOverhead(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number
) {
  const w = 6 * TILE_SIZE; // 96px
  const midX = px + w / 2; // px + 48
  const frontY = py + 3 * TILE_SIZE - 2; // matches columns seated on U-shaped wing plinths (446)
  const capTop = frontY - 20 - 12; // 414 (rests cleanly atop tall +12px sapphire Corinthian capitals)
  const entTop = capTop - 20; // 394 (top of unified triumphal arch spandrel entablature)

  ctx.save();

  // 1. Unified Solid Classical Triumphal Arch & Spandrel Wall (px-2..px+98, entTop..capTop)
  //    Using clip/path cutout so the semicircular arch vault is crisp, deep, and never looks like a thin floating tube!
  const archL = px + 16;
  const archR = px + w - 16;
  const archApexY = capTop - 13; // 401 (high graceful Roman vault opening!)
  const ycVault = 2 * archApexY - (capTop + 1);

  // Dark silhouette outline of entire spandrel wall with semicircular arch cutout
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(px - 3, entTop - 1);
  ctx.lineTo(px + w + 3, entTop - 1);
  ctx.lineTo(px + w + 3, capTop + 1);
  ctx.lineTo(archR, capTop + 1);
  ctx.quadraticCurveTo(midX, ycVault - 1, archL, capTop + 1);
  ctx.lineTo(px - 3, capTop + 1);
  ctx.closePath();
  ctx.fill();

  // Pure honed Carrara white marble spandrel facade body
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(px - 2, entTop);
  ctx.lineTo(px + w + 2, entTop);
  ctx.lineTo(px + w + 2, capTop);
  ctx.lineTo(archR + 1, capTop);
  ctx.quadraticCurveTo(midX, ycVault + 1, archL - 1, capTop);
  ctx.lineTo(px - 2, capTop);
  ctx.closePath();
  ctx.fill();

  // Subtle cool vertical stone shading on outer spandrel edges for 3D depth
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(px - 2, entTop + 3, 4, capTop - entTop - 3);
  ctx.fillRect(px + w - 2, entTop + 3, 4, capTop - entTop - 3);

  // Double-molded arched archivolt molding hugging the vault curve
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(archL - 1, capTop - 1);
  ctx.quadraticCurveTo(midX, ycVault - 3.5, archR + 1, capTop - 1);
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(archL - 1, capTop - 1.5);
  ctx.quadraticCurveTo(midX, ycVault - 4.5, archR + 1, capTop - 1.5);
  ctx.stroke();

  // Inner vaulted underside soffit rim
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(archL, capTop);
  ctx.quadraticCurveTo(midX, ycVault + 1.5, archR, capTop);
  ctx.stroke();

  // Carved Classical Spandrel Medallions on Left & Right Spandrel Faces (Roman Triumphal Arch motif!)
  for (const mx of [px + 10, px + w - 10]) {
    const my = entTop + 10;
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(mx, my, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(mx, my, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(mx, my, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(mx, my, 0.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Carved Royal Sapphire Frieze Strip + Projecting White Dentil Cornice across full top of Entablature
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(px - 2, entTop + 2.5, w + 4, 2);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(px - 2, entTop + 4.5, w + 4, 1);

  // Projecting overhanging cornice ledge + crisp dentil teeth
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px - 5, entTop - 2, w + 10, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px - 4, entTop - 1, w + 8, 2);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px - 4, entTop + 1, w + 8, 1.5);
  ctx.fillStyle = '#64748b';
  for (let dx = px - 2; dx <= px + w; dx += 4) {
    ctx.fillRect(dx, entTop + 1, 2, 1.5);
  }

  // Carved Central Medallion Keystone at Crown of the Roman Arch
  const keystoneY = archApexY - 2;
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(midX, keystoneY, 4.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(midX, keystoneY, 3.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.arc(midX, keystoneY, 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(midX, keystoneY, 0.9, 0, Math.PI * 2);
  ctx.fill();

  // 2. Sculpted Classical Marble Roof Balustrades & Corner Urn Finials on Left & Right Wings (entTop-8..entTop-2)
  for (const side of [-1, 1] as const) {
    const bx0 = side === -1 ? px - 1 : px + w - 21;
    const bw = 22;
    const railTop = entTop - 7;
    // Recessed shadow behind turned marble balusters
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(bx0, railTop, bw, 6);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(bx0 + 1, railTop + 2, bw - 2, 3);
    // Crisp white turned balustrade spindles
    ctx.fillStyle = '#ffffff';
    for (let sx = bx0 + 3; sx <= bx0 + bw - 5; sx += 4) {
      ctx.fillRect(sx, railTop + 2, 2, 3);
    }
    // Top white marble coping rail
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx0 + 1, railTop + 1, bw - 2, 1.5);

    // Sculpted Classical Marble & Gold Corner Urn Finial anchored cleanly atop outer corner pier
    const ux = side === -1 ? px + 1 : px + w - 5;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(ux - 1, railTop - 4, 6, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ux, railTop - 3, 4, 3);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(ux + 1, railTop - 4, 2, 1.5);
  }

  // 3. 3D Cylindrical White Marble Rotunda Clerestory Drum (px+22..px+74, entTop-14..entTop-1)
  const drumW = 52;
  const drumX = midX - drumW / 2;
  const drumTop = entTop - 14; // 380
  const drumBot = entTop - 1; // 393

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(drumX - 1, drumTop - 1, drumW + 2, drumBot - drumTop + 2);

  // Smooth 3D cylindrical marble lighting gradient across the drum
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(drumX, drumTop, drumW, drumBot - drumTop);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(drumX + 7, drumTop, 17, drumBot - drumTop);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(drumX, drumTop, 5, drumBot - drumTop);
  ctx.fillRect(drumX + drumW - 10, drumTop, 10, drumBot - drumTop);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(drumX + drumW - 4, drumTop, 4, drumBot - drumTop);

  // 5 Miniature Engaged White Pilasters dividing 4 True Rounded-Arch Sapphire Clerestory Windows
  for (let i = 0; i <= 4; i++) {
    const pilX = drumX + 3 + i * 11;
    ctx.fillStyle = i >= 3 ? '#e2e8f0' : '#ffffff';
    ctx.fillRect(pilX, drumTop + 2, 2, drumBot - drumTop - 3);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(pilX + 2, drumTop + 2, 0.8, drumBot - drumTop - 3);
  }
  for (let i = 0; i < 4; i++) {
    const wx = drumX + 6.5 + i * 11;
    const wy = drumTop + 4;
    // Rounded arch window silhouette
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(wx + 3, wy + 2.5, 3.2, Math.PI, 0);
    ctx.lineTo(wx + 6.2, wy + 7.5);
    ctx.lineTo(wx - 0.2, wy + 7.5);
    ctx.closePath();
    ctx.fill();
    // Deep sapphire glass fill
    ctx.fillStyle = i >= 2 ? '#0369a1' : '#0284c7';
    ctx.beginPath();
    ctx.arc(wx + 3, wy + 2.7, 2.2, Math.PI, 0);
    ctx.lineTo(wx + 5.2, wy + 6.7);
    ctx.lineTo(wx + 0.8, wy + 6.7);
    ctx.closePath();
    ctx.fill();
    // Bright sky-blue window specular highlight
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(wx + 1.3, wy + 2.5, 1.5, 3.2);
  }

  // Drum golden base belt & projecting white dentil ring cornice
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(drumX, drumBot - 1.5, drumW, 1.5);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(drumX - 3, drumTop - 2, drumW + 6, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(drumX - 2, drumTop - 1, drumW + 4, 1.8);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(drumX - 2, drumTop + 0.8, drumW + 4, 1);

  // 4. Clipped 4-Tone Sky-Azure & White-Marble Ribbed Cupola Dome (364..379)
  const domeBaseY = drumTop - 1; // 379
  const domeRx = 27;
  const domeRy = 15; // apex at 364, golden spire tip at 355 (clean clearance below Lucario at 352!)

  // Outer crisp dome outline
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(midX, domeBaseY, domeRx + 1.2, domeRy + 1.2, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Clip strictly inside the semi-elliptical dome silhouette so shading NEVER bleeds outside!
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(midX, domeBaseY, domeRx, domeRy, 0, Math.PI, 0);
  ctx.closePath();
  ctx.clip();

  // Base cerulean-azure dome body
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(midX - domeRx, domeBaseY - domeRy, domeRx * 2, domeRy);

  // Sunlit bright sky-azure left hemisphere
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.ellipse(midX - 7, domeBaseY, 19, domeRy, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Crisp luminous specular highlight crescent on upper-left dome
  ctx.fillStyle = '#7dd3fc';
  ctx.beginPath();
  ctx.ellipse(midX - 10, domeBaseY - 2, 9, domeRy - 3, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Shaded deep-sapphire right shadow crescent (strictly clipped inside dome!)
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(midX + 10, domeBaseY - domeRy, 18, domeRy);
  ctx.fillStyle = '#0c4a6e';
  ctx.fillRect(midX + 20, domeBaseY - domeRy, 8, domeRy);

  // Subtle horizontal scalloped tile courses across the azure dome
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.20)';
  ctx.lineWidth = 0.8;
  for (const ty of [domeBaseY - 4.5, domeBaseY - 9, domeBaseY - 13]) {
    ctx.beginPath();
    ctx.moveTo(midX - domeRx, ty);
    ctx.lineTo(midX + domeRx, ty);
    ctx.stroke();
  }

  // 5 Crisp Double-Toned Carved White Marble Structural Dome Ribs converging to the crown
  for (const frac of [-0.74, -0.37, 0, 0.37, 0.74]) {
    // Subtle dark shadow edge on right side of each rib
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(midX + frac * domeRx + 0.6, domeBaseY);
    ctx.quadraticCurveTo(
      midX + frac * domeRx * 0.56 + 0.6,
      domeBaseY - domeRy * 0.72,
      midX + 0.6,
      domeBaseY - domeRy
    );
    ctx.stroke();

    // Gleaming pure-white marble rib
    ctx.strokeStyle = frac > 0.5 ? '#e2e8f0' : '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(midX + frac * domeRx, domeBaseY);
    ctx.quadraticCurveTo(
      midX + frac * domeRx * 0.56,
      domeBaseY - domeRy * 0.72,
      midX,
      domeBaseY - domeRy
    );
    ctx.stroke();
  }

  ctx.restore(); // end dome clip

  // 5. Ornate Classical Belvedere Cupola Lantern & Golden Finial (354..362 — clear of Lucario at 352!)
  const apexY = domeBaseY - domeRy; // 361
  // Lantern collar base
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(midX - 6, apexY - 4, 12, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(midX - 5, apexY - 3, 10, 3);
  // Miniature sapphire lantern slits
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(midX - 3.5, apexY - 2.5, 2, 2);
  ctx.fillRect(midX - 0.5, apexY - 2.5, 1.5, 2);
  ctx.fillRect(midX + 1.8, apexY - 2.5, 2, 2);
  // Gilded mini-cupola cap & golden spire finial
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(midX - 4, apexY - 7, 8, 3.5);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(midX - 3, apexY - 6, 6, 2.5);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(midX - 2, apexY - 6, 3, 1.2);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(midX - 1.2, apexY - 9, 2.4, 2.5);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(midX - 0.6, apexY - 8.5, 1.2, 1.5);

  ctx.restore();
}

/**
 * Weathered ancient rune stone pillar (matches townBackground.ts `drawAncientPillar`)
 * for universal 2.5D behind-pillar player occlusion.
 */
function drawAncientRuinPillarOverlay(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = '#57534e';
  ctx.fillRect(px + 2, py + 25, 12, 5);
  ctx.fillStyle = '#78716c';
  ctx.fillRect(px + 4, py + 6, 8, 19);
  ctx.fillStyle = '#a8a29e';
  ctx.fillRect(px + 3, py + 4, 10, 3);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 7, py + 9, 2, 13);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 7, py + 11, 2, 3);
  ctx.fillRect(px + 6, py + 16, 4, 2);
  ctx.restore();
}

/**
 * True 2.5D Y-Depth Pillar Occlusion Layer:
 * Redraws any pillar column whose base tile `colY` is in front of (`colY > minY - 0.15 && colY <= maxY - 0.15`)
 * the player / follower so walking past or behind ANY pillar puts the character authentically BEHIND the column!
 */
export function renderTownPillarOcclusion(
  ctx: CanvasRenderingContext2D,
  map: TownMap,
  minY: number,
  maxY: number
) {
  const decs = map.decorations;
  if (!decs || decs.length === 0) return;

  const PILLAR_FRONT_EPS = 0.15;
  const inBand = (colY: number) =>
    colY > minY - PILLAR_FRONT_EPS && colY <= maxY - PILLAR_FRONT_EPS;

  for (const d of decs) {
    if (d.kind === 'spear_column') {
      if (inBand(d.y)) {
        const broken = (d.x === 84 && d.y === 9) || (d.x === 90 && d.y === 15);
        drawClassicalMarbleColumn(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE, broken);
      }
    } else if (d.kind === 'marble_portico_pediment' || d.kind === 'marble_portico_arch') {
      if (inBand(d.y)) {
        drawClassicalMarbleColumn(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE, false);
        drawClassicalMarbleColumn(ctx, (d.x + 5) * TILE_SIZE, d.y * TILE_SIZE, false);
      }
    } else if (d.kind === 'marble_portico_sanctum') {
      if (inBand(d.y)) {
        drawClassicalMarbleColumn(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE, false);
        drawClassicalMarbleColumn(ctx, (d.x + 4) * TILE_SIZE, d.y * TILE_SIZE, false);
      }
    } else if (d.kind === 'marble_parthenon_temple') {
      const frontRowY = d.y + 3; // y = 48 (tall monumental front columns!)
      if (inBand(frontRowY)) {
        const frontPxY = frontRowY * TILE_SIZE - 3;
        for (const ox of [0, 1, 5, 6]) {
          drawClassicalMarbleColumn(ctx, (d.x + ox) * TILE_SIZE, frontPxY, false, TILE_SIZE);
        }
      }
    } else if (d.kind === 'marble_nymphaeum_belvedere') {
      const frontRowY = d.y + 3; // y = 28 (tall Carrara & sapphire-gold front columns!)
      if (inBand(frontRowY)) {
        const frontPxY = frontRowY * TILE_SIZE - 2;
        drawClassicalMarbleColumn(ctx, d.x * TILE_SIZE, frontPxY, false, 12, 'sapphire');
        drawClassicalMarbleColumn(ctx, (d.x + 5) * TILE_SIZE, frontPxY, false, 12, 'sapphire');
      }
    } else if (d.kind === 'ruin_pillar') {
      if (inBand(d.y)) {
        drawAncientRuinPillarOverlay(ctx, d.x * TILE_SIZE, (d.y - 1) * TILE_SIZE);
      }
    }
  }
}

/**
 * Renders the overhead entablatures, pediments, arches, Parthenon roof, and Nymphaeum dome AFTER
 * player, follower, NPCs, and occluded pillars so characters walk authentically underneath them in 2.5D!
 */
export function renderTownPorticoOverheads(ctx: CanvasRenderingContext2D, map: TownMap) {
  const decs = map.decorations;
  if (!decs || decs.length === 0) return;

  for (const d of decs) {
    if (d.kind === 'marble_portico_pediment') {
      drawMarblePedimentOverhead(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE, 6);
    } else if (d.kind === 'marble_portico_arch') {
      drawMarbleArchOverhead(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE, 6);
    } else if (d.kind === 'marble_portico_sanctum') {
      drawMarbleArchOverhead(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE, 5);
    } else if (d.kind === 'marble_parthenon_temple') {
      drawMarbleParthenonOverhead(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'marble_nymphaeum_belvedere') {
      drawMarbleNymphaeumOverhead(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    }
  }
}
