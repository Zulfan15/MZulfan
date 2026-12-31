import {
  drawPixelEllipse,
  pxRect,
} from '../skyCastleArtHelpers';
import {
  CEDAR_ROOF,
  drawLancetWindow,
  drawLatiosWeathervane,
  drawOnionDome,
  drawShingledPitchRoof,
  drawWindsock,
  GOLD_ONION_ROOF,
  shadePlaster,
  tryBlitCustomMonumentSprite,
} from './skyCastleBuildingKit';

/**
 * Sovereign Gale Turbine Mill (x: 7..14, y: 24..29).
 * Upgrades Upper Windmill into a multi-tiered imperial mill complex:
 *  - Tight SE cast shadow + arched sandstone undercroft plinth & rounded entrance stairs
 *  - Flanking West 2-story Guild Granary annex & East Circular Stair Pavilion
 *  - 3-tier octagonal tower with solid-backed honey-oak/gold gallery balcony (no grass leaks)
 *  - Ribbed warm-cedar cupola + gold onion dome crowning finial + Latios sky-weathervane
 *  - Monumental 8-vane AeroScan cyan-brass turbo-fan + crimson-cream-gold lattice sails
 */
export function drawUpperWindmill(ctx: CanvasRenderingContext2D) {
  if (tryBlitCustomMonumentSprite(ctx, 'windmill')) return;

  const cx = 160;
  const baseY = 480;

  // 1. Tight contact cast shadow along plinth base & east silo flank (no loose gray boxes over stone landing)
  pxRect(ctx, cx - 63, baseY, 126, 2, 'rgba(15, 23, 42, 0.28)');
  pxRect(ctx, cx - 61, baseY + 2, 122, 1, 'rgba(15, 23, 42, 0.16)');
  pxRect(ctx, cx - 16, baseY + 2, 32, 2, 'rgba(15, 23, 42, 0.20)');
  pxRect(ctx, cx + 62, 435, 3, 46, 'rgba(15, 23, 42, 0.22)');

  // 2. Sandstone & Gilded Brass Undercroft Plinth (spans full 8-tile compound x: 112..240)
  pxRect(ctx, cx - 64, baseY - 12, 128, 12, '#3b2819');
  pxRect(ctx, cx - 63, baseY - 11, 126, 10, '#8d7354');
  pxRect(ctx, cx - 63, baseY - 11, 126, 2, '#f5c84c');
  pxRect(ctx, cx - 63, baseY - 9, 126, 2, '#c8b08e');
  // Subtle masonry seams & recessed drainage arches
  for (let mx = cx - 56; mx <= cx + 48; mx += 16) {
    pxRect(ctx, mx, baseY - 6, 8, 5, '#59422e');
    pxRect(ctx, mx + 1, baseY - 5, 6, 4, '#241911');
  }

  // 3. West Flanking 2-Story Guild Granary Annex (cx - 62 .. cx - 26)
  {
    const ax = cx - 62;
    const aw = 36;
    const abase = baseY - 11;
    pxRect(ctx, ax, abase - 32, aw, 32, '#3b2514');
    shadePlaster(ctx, ax + 2, abase - 30, aw - 3, 29, false);
    // Timber framing + mid horizontal string-course
    pxRect(ctx, ax + 2, abase - 16, aw - 3, 3, '#6b3e1e');
    pxRect(ctx, ax + 2, abase - 16, aw - 3, 1, '#f5c84c');
    pxRect(ctx, ax + 2, abase - 30, 3, 29, '#5c3317');
    pxRect(ctx, ax + aw - 5, abase - 30, 3, 29, '#5c3317');
    // Granary dormer louver & warm window
    pxRect(ctx, ax + 11, abase - 26, 14, 7, '#291a10');
    for (let ly = abase - 25; ly <= abase - 20; ly += 2) {
      pxRect(ctx, ax + 13, ly, 10, 1, '#d69e2e');
    }
    drawLancetWindow(ctx, ax + 18, abase - 12, 8, 9, '#f59e0b', true);
    drawShingledPitchRoof(ctx, ax - 2, abase - 30, aw + 4, 15, 0.36, CEDAR_ROOF, true);
  }

  // 4. East Flanking Circular Turret / Milling Silo Pavilion (cx + 26 .. cx + 62)
  {
    const sx = cx + 26;
    const sw = 36;
    const sbase = baseY - 11;
    pxRect(ctx, sx, sbase - 36, sw, 36, '#3b2514');
    shadePlaster(ctx, sx + 1, sbase - 34, sw - 3, 33, true);
    pxRect(ctx, sx + 1, sbase - 18, sw - 3, 3, '#6b3e1e');
    pxRect(ctx, sx + 1, sbase - 18, sw - 3, 1, '#f5c84c');
    // Vertical octagonal silo chamfers
    pxRect(ctx, sx + 8, sbase - 34, 2, 33, '#8b6f50');
    pxRect(ctx, sx + sw - 10, sbase - 34, 2, 33, '#5c432c');
    // Twin vertical windows
    drawLancetWindow(ctx, sx + 18, sbase - 30, 7, 9, '#38bdf8', true);
    drawLancetWindow(ctx, sx + 18, sbase - 13, 7, 9, '#f59e0b', true);
    drawShingledPitchRoof(ctx, sx - 2, sbase - 34, sw + 4, 16, 0.44, CEDAR_ROOF, true);
    pxRect(ctx, sx + 16, sbase - 52, 4, 3, '#f5c84c');
    pxRect(ctx, sx + 17, sbase - 56, 2, 4, '#fff3b0');
  }

  // 5. Tier 1 Central Octagonal Mill Base (warm cream stucco + dark-oak half-timbering)
  const w1 = 60;
  const h1 = 44;
  const x1 = cx - w1 / 2;
  const y1 = baseY - 11 - h1;
  pxRect(ctx, x1, y1, w1, h1, '#3b2514');
  shadePlaster(ctx, x1 + 2, y1 + 2, w1 - 4, h1 - 2, false);
  // Diagonal chamfer shading & vertical timber ribs
  pxRect(ctx, x1 + 2, y1 + 2, 6, h1 - 2, '#d8c5a3');
  pxRect(ctx, x1 + w1 - 8, y1 + 2, 6, h1 - 2, '#9a8466');
  pxRect(ctx, x1 + 2, y1 + 14, w1 - 4, 3, '#5c3317');
  pxRect(ctx, x1 + 2, y1 + 14, w1 - 4, 1, '#f5c84c');
  pxRect(ctx, x1 + 12, y1 + 2, 3, h1 - 2, '#5c3317');
  pxRect(ctx, x1 + w1 - 15, y1 + 2, 3, h1 - 2, '#5c3317');

  // Ground-floor arched stained-glass flanking windows (warm amber glow) + 2nd-tier Wind-Rose Compass Window
  drawLancetWindow(ctx, x1 + 7, baseY - 19, 5, 8, '#f59e0b', true);
  drawLancetWindow(ctx, x1 + w1 - 8, baseY - 19, 5, 8, '#f59e0b', true);

  // Circular Wind-Rose Compass Window filling center upper plaster panel (cx = 160, y = 427..439)
  const roseY = y1 + 8;
  drawPixelEllipse(ctx, cx, roseY, 6, 5, '#3b2514');
  drawPixelEllipse(ctx, cx, roseY, 5, 4, '#f5c84c');
  drawPixelEllipse(ctx, cx, roseY, 4, 3, '#0f172a');
  pxRect(ctx, cx, roseY - 3, 1, 7, '#fef08a');
  pxRect(ctx, cx - 3, roseY, 7, 1, '#fef08a');
  pxRect(ctx, cx - 1, roseY - 1, 3, 3, '#38bdf8');
  pxRect(ctx, cx, roseY, 1, 1, '#ffffff');
  // Short anchored oak diagonal timber corner braces inside upper bays
  for (let i = 0; i < 4; i++) {
    pxRect(ctx, x1 + 15 + i, y1 + 10 + i, 2, 2, '#5c3317');
    pxRect(ctx, x1 + w1 - 17 - i, y1 + 10 + i, 2, 2, '#5c3317');
  }
  // Grand Arched Guild Entrance Portal + Carved Steps & Twin Lanterns
  pxRect(ctx, cx - 12, baseY - 31, 24, 21, '#241409');
  pxRect(ctx, cx - 10, baseY - 29, 20, 19, '#f5c84c');
  pxRect(ctx, cx - 8, baseY - 27, 16, 17, '#5c2d14');
  pxRect(ctx, cx - 7, baseY - 25, 14, 15, '#783c1c');
  pxRect(ctx, cx - 1, baseY - 25, 2, 15, '#3b2016');
  pxRect(ctx, cx - 8, baseY - 28, 16, 2, '#fff3b0');
  // Brass lanterns beside doorway
  for (const lx of [cx - 16, cx + 14]) {
    pxRect(ctx, lx, baseY - 24, 2, 12, '#3b2514');
    pxRect(ctx, lx - 1, baseY - 27, 4, 4, '#f5c84c');
    pxRect(ctx, lx, baseY - 26, 2, 2, '#fef08a');
  }
  // Curved sandstone-gold entrance steps down onto cobblestone apron
  for (let st = 0; st < 3; st++) {
    const sw = 24 + st * 4;
    pxRect(ctx, cx - sw / 2, baseY - 9 + st * 3, sw, 3, st % 2 === 0 ? '#ede4d2' : '#d8cbb4');
    pxRect(ctx, cx - sw / 2, baseY - 9 + st * 3, sw, 1, '#fffaf0');
  }

  // 6. Tier 2 Honey-Oak & Gold Gallery Balcony (SOLID-BACKED — zero grass leaks)
  const balY = y1 - 8;
  pxRect(ctx, cx - 34, balY, 68, 9, '#3b2514');
  pxRect(ctx, cx - 33, balY + 1, 66, 7, '#5c3317');
  pxRect(ctx, cx - 34, balY, 68, 2, '#f5c84c');
  pxRect(ctx, cx - 33, balY + 7, 66, 2, '#291a10');
  for (let bx = cx - 30; bx <= cx + 28; bx += 5) {
    pxRect(ctx, bx, balY + 2, 2, 5, '#fef08a');
    pxRect(ctx, bx + 2, balY + 2, 1, 5, '#b45309');
  }

  // 7. Tier 2 Tapered Mill Drum (cx - 24 .. cx + 24)
  const w2 = 48;
  const h2 = 34;
  const x2 = cx - w2 / 2;
  const y2 = balY - h2;
  pxRect(ctx, x2, y2, w2, h2, '#3b2514');
  shadePlaster(ctx, x2 + 2, y2 + 2, w2 - 4, h2 - 2, false);
  pxRect(ctx, x2 + 2, y2 + 2, 5, h2 - 2, '#d8c5a3');
  pxRect(ctx, x2 + w2 - 7, y2 + 2, 5, h2 - 2, '#9a8466');
  pxRect(ctx, x2 + 2, y2 + 12, w2 - 4, 2, '#f5c84c');
  // Upper lantern windows behind the sails
  drawLancetWindow(ctx, cx - 12, y2 + 17, 6, 9, '#38bdf8', true);
  drawLancetWindow(ctx, cx + 12, y2 + 17, 6, 9, '#38bdf8', true);

  // 8. Tier 3 Steep Ribbed Cedar Cap + Gold Onion Cupola + Latios Sky-Weathervane
  drawShingledPitchRoof(ctx, cx - 28, y2 + 1, 56, 24, 0.34, CEDAR_ROOF, true);
  // Gilded Observation Lantern Deck atop Cedar Cap
  const cupY = y2 - 23;
  pxRect(ctx, cx - 11, cupY - 8, 22, 9, '#3b2514');
  pxRect(ctx, cx - 10, cupY - 7, 20, 7, '#0f172a');
  for (let px = cx - 8; px <= cx + 6; px += 4) {
    pxRect(ctx, px, cupY - 6, 2, 5, '#38bdf8');
  }
  pxRect(ctx, cx - 12, cupY - 9, 24, 2, '#f5c84c');
  drawOnionDome(ctx, cx, cupY - 9, 10, 12, GOLD_ONION_ROOF);
  drawLatiosWeathervane(ctx, cx, cupY - 21);

  // 9. Rear Timber Hub Socket Ring at (160, 380) — rotating 4-blade red-white lattice wheel renders cleanly in skyCastleLiveFx.ts
  const hubX = cx;
  const hubY = 380;
  drawPixelEllipse(ctx, hubX, hubY, 9, 9, '#241409');
  drawPixelEllipse(ctx, hubX, hubY, 7, 7, '#5c3317');
  drawPixelEllipse(ctx, hubX, hubY, 5, 5, '#b45309');

  // 10. Relocated Outer Sovereign Windsocks & Grounded Tied Flour Sacks + Oak Grain Kegs
  drawWindsock(ctx, 93, 488);
  drawWindsock(ctx, 227, 488);
  // Tied burlap flour sacks + banded oak grain kegs flanking plinth corners
  for (const [sx, side] of [[cx - 53, -1], [cx + 42, 1]] as const) {
    // Oak grain keg (outer)
    const kx = side < 0 ? sx : sx + 7;
    pxRect(ctx, kx, baseY - 8, 7, 9, '#291a10');
    pxRect(ctx, kx + 1, baseY - 7, 5, 7, '#784421');
    pxRect(ctx, kx + 2, baseY - 7, 2, 7, '#9c5a2e');
    pxRect(ctx, kx + 1, baseY - 6, 5, 1, '#d49b27');
    pxRect(ctx, kx + 1, baseY - 3, 5, 1, '#d49b27');
    pxRect(ctx, kx, baseY + 1, 7, 1, 'rgba(15, 23, 42, 0.28)');
    // Tied burlap flour sack cluster (inner)
    const fx = side < 0 ? sx + 8 : sx - 2;
    pxRect(ctx, fx, baseY - 6, 8, 7, '#3b2514');
    pxRect(ctx, fx + 1, baseY - 5, 6, 5, '#e7d8b9');
    pxRect(ctx, fx + 1, baseY - 5, 3, 4, '#f5ebd6');
    pxRect(ctx, fx + 2, baseY - 7, 4, 2, '#b45309');
    pxRect(ctx, fx + 3, baseY - 6, 2, 1, '#f5c84c');
    pxRect(ctx, fx, baseY + 1, 8, 1, 'rgba(15, 23, 42, 0.28)');
  }
}
