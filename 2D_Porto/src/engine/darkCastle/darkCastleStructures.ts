import {
  DARK_CASTLE_BUILDING_DOORS,
  DARK_CASTLE_PROPS,
  DARK_CASTLE_STRUCTURES,
} from '../darkCastleMap';
import { TILE_SIZE } from '../sprites';
import {
  drawAmethystCrystalCluster,
  drawAngledShingledRoof,
  drawAnvil,
  drawBrazier,
  drawChainAnchorPillar,
  drawChunkyTiltedAstrolabeArc,
  drawCoalCart,
  drawCrimsonRoseBush,
  drawDeadTree,
  drawFacetedPixelDome,
  drawGargoyleStatue,
  drawGroundShadow,
  drawPixelChain,
  drawPixelEllipse,
  drawPixelEllipseRing,
  drawPixelLine,
  drawRunicSpire,
  drawStainedLancetWindow,
  drawTombstone,
  pxRect,
} from './darkCastleArtHelpers';
import {
  DARK_CASTLE_BUILDING_SPRITE_SPECS,
  getDarkCastleBuildingSprite,
  type DarkCastleMonumentId,
} from './darkCastleBuildingSprites';

const T = TILE_SIZE;
const S = DARK_CASTLE_STRUCTURES;

/** Helper: blits an imported bespoke 3/4 transparent PNG sprite at exact integer anchor coords. */
function tryBlitCustomMonumentSprite(ctx: CanvasRenderingContext2D, id: DarkCastleMonumentId): boolean {
  const sprite = getDarkCastleBuildingSprite(id);
  if (!sprite) return false;
  const spec = DARK_CASTLE_BUILDING_SPRITE_SPECS[id];
  const scale = Math.min(1, spec.maxW / sprite.width, spec.maxH / sprite.height);
  const drawW = Math.round(sprite.width * scale);
  const drawH = Math.round(sprite.height * scale);
  const dx = Math.round(spec.anchorX - drawW / 2);
  const dy = Math.round(spec.bottomY - drawH);

  // Bespoke contoured ground drop shadow sized to the imported sprite footprint
  if (id === 'manor') {
    pxRect(ctx, dx + 6, spec.bottomY - 8, Math.round(drawW * 0.3), 10, 'rgba(3, 1, 8, 0.72)');
    pxRect(ctx, dx + Math.round(drawW * 0.68), spec.bottomY - 8, Math.round(drawW * 0.3), 10, 'rgba(3, 1, 8, 0.72)');
    drawPixelEllipse(ctx, spec.anchorX, spec.bottomY - 2, Math.round(drawW * 0.46), 12, 'rgba(4, 2, 10, 0.48)');
  } else if (id === 'vault') {
    drawPixelEllipse(ctx, spec.anchorX + 2, spec.bottomY - 2, Math.round(drawW * 0.45), 14, 'rgba(4, 2, 10, 0.62)');
  } else {
    drawPixelEllipse(ctx, spec.anchorX + 2, spec.bottomY - 2, Math.round(drawW * 0.47), 12, 'rgba(4, 2, 10, 0.6)');
  }

  const prevSmooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite.img, dx, dy, drawW, drawH);
  ctx.imageSmoothingEnabled = prevSmooth;
  return true;
}

/** Shared helper for tall ornate Baroque arched window with parted crimson velvet curtains. */
function drawBaroqueWindow(ctx: CanvasRenderingContext2D, wx: number, wy: number, ww: number, wh: number): void {
  pxRect(ctx, wx - 1, wy - 1, ww + 2, wh + 2, '#08040f');
  pxRect(ctx, wx, wy, ww, wh, '#92400e');
  pxRect(ctx, wx, wy, ww, 1, '#fde047');
  pxRect(ctx, wx + 1, wy + 2, ww - 2, wh - 3, '#3b0718');
  pxRect(ctx, wx + 3, wy + 3, ww - 6, wh - 5, '#e11d48');
  pxRect(ctx, wx + 4, wy + 4, Math.max(2, ww - 8), wh - 7, '#fb7185');
  pxRect(ctx, wx + 1, wy + 2, 2, wh - 4, '#6b0f2a');
  pxRect(ctx, wx + ww - 3, wy + 2, 2, wh - 4, '#6b0f2a');
  pxRect(ctx, wx + 1, wy + 2, 3, 2, '#9f1239');
  pxRect(ctx, wx + ww - 4, wy + 2, 3, 2, '#9f1239');
  pxRect(ctx, wx + Math.floor(ww / 2), wy + 2, 1, wh - 3, '#1a1122');
  pxRect(ctx, wx - 1, wy + wh, ww + 2, 2, '#08040f');
  pxRect(ctx, wx, wy + wh, ww, 1, '#d97706');
}

/** Reusable riveted steel threshold steps connecting Crimson Forge doorway to yard steel grating. */
function drawCrimsonForgeSteelSteps(ctx: CanvasRenderingContext2D, doorX: number, baseY: number): void {
  // Upper tread
  pxRect(ctx, doorX - 5, baseY, 42, 6, '#0a0c12');
  pxRect(ctx, doorX - 4, baseY + 1, 40, 4, '#333d4f');
  pxRect(ctx, doorX - 4, baseY + 1, 40, 1, '#94a3b8');
  pxRect(ctx, doorX + 2, baseY + 1, 28, 1, '#fb923c');
  pxRect(ctx, doorX - 3, baseY + 3, 1, 1, '#94a3b8');
  pxRect(ctx, doorX + 34, baseY + 3, 1, 1, '#94a3b8');
  // Lower wider tread + grounding shadow underneath
  pxRect(ctx, doorX - 8, baseY + 5, 48, 6, '#0a0c12');
  pxRect(ctx, doorX - 7, baseY + 6, 46, 4, '#272f3d');
  pxRect(ctx, doorX - 7, baseY + 6, 46, 1, '#64748b');
  pxRect(ctx, doorX + 4, baseY + 6, 24, 1, '#ea580c');
  pxRect(ctx, doorX - 6, baseY + 8, 1, 1, '#64748b');
  pxRect(ctx, doorX + 37, baseY + 8, 1, 1, '#64748b');
  pxRect(ctx, doorX - 8, baseY + 11, 48, 3, 'rgba(4, 2, 10, 0.65)');
  // Warm molten hearth glow washing naturally across both treads
  pxRect(ctx, doorX - 6, baseY, 44, 16, 'rgba(249, 115, 22, 0.22)');
  pxRect(ctx, doorX - 2, baseY, 36, 10, 'rgba(250, 204, 21, 0.18)');
  pxRect(ctx, doorX + 4, baseY, 24, 5, 'rgba(254, 249, 195, 0.18)');
}

// ── 1. North Abyssal Return Portal (base piers & threshold, 5x5 = 80x80) ──────
function drawPortalBase(ctx: CanvasRenderingContext2D): void {
  const x = S.portal.x * T;
  const y = S.portal.y * T;
  const w = S.portal.w * T;
  const h = S.portal.h * T;
  const cx = x + w / 2;

  pxRect(ctx, x - 2, y + h - 4, w + 8, 8, 'rgba(5, 2, 12, 0.5)');
  pxRect(ctx, x + 6, y + 48, w - 12, 32, '#130a24');
  pxRect(ctx, x + 10, y + 52, w - 20, 26, '#26173d');
  pxRect(ctx, x + 14, y + 56, w - 28, 20, '#3a2459');
  pxRect(ctx, x + 16, y + 60, w - 32, 4, '#7e22ce');
  pxRect(ctx, x + 20, y + 61, w - 40, 2, '#f43f5e');

  pxRect(ctx, x + 14, y + 12, w - 28, 48, '#0d041a');
  drawPixelEllipse(ctx, cx, y + 38, 22, 20, '#3b0764');
  drawPixelEllipse(ctx, cx, y + 38, 17, 16, '#7e22ce');
  drawPixelEllipse(ctx, cx, y + 38, 12, 11, '#c026d3');
  drawPixelEllipse(ctx, cx, y + 38, 7, 7, '#f43f5e');
  drawPixelEllipse(ctx, cx, y + 38, 3, 3, '#fef08a');

  for (const px0 of [x, x + w - 16]) {
    pxRect(ctx, px0, y + 22, 16, h - 22, '#08040f');
    pxRect(ctx, px0 + 2, y + 22, 12, h - 24, '#2e1f45');
    pxRect(ctx, px0 + 4, y + 22, 5, h - 26, '#4f3870');
    pxRect(ctx, px0 + 11, y + 22, 3, h - 26, '#1d122e');
    pxRect(ctx, px0 + 1, y + 36, 14, 3, '#64748b');
    pxRect(ctx, px0 + 1, y + 54, 14, 3, '#64748b');
    pxRect(ctx, px0 + 2, y + 36, 12, 1, '#94a3b8');
    pxRect(ctx, px0 + 2, y + 54, 12, 1, '#94a3b8');
    pxRect(ctx, px0 + 6, y + 42, 4, 9, '#7e22ce');
    pxRect(ctx, px0 + 7, y + 44, 2, 5, '#e879f9');
    pxRect(ctx, px0 - 2, y + h - 10, 20, 10, '#08040f');
    pxRect(ctx, px0 - 1, y + h - 9, 18, 7, '#3c2957');
    pxRect(ctx, px0 - 1, y + h - 9, 18, 2, '#735899');
  }
}

/** Upper horned lintel & keystone drawn in 2.5D overhead pass. */
export function drawDarkCastlePortalArchTop(ctx: CanvasRenderingContext2D): void {
  const x = S.portal.x * T;
  const y = S.portal.y * T;
  const w = S.portal.w * T;
  const cx = x + w / 2;

  for (const px0 of [x, x + w - 16]) {
    pxRect(ctx, px0, y + 4, 16, 20, '#08040f');
    pxRect(ctx, px0 + 2, y + 6, 12, 18, '#362552');
    pxRect(ctx, px0 + 4, y + 6, 5, 16, '#5c4282');
    pxRect(ctx, px0 + 1, y + 16, 14, 3, '#64748b');
  }

  const drawHorn = (hx: number, dir: number) => {
    pxRect(ctx, hx, y - 2, 12, 8, '#08040f');
    pxRect(ctx, hx + 1, y - 1, 10, 6, '#3b2459');
    pxRect(ctx, hx + (dir < 0 ? -3 : 4), y - 9, 10, 8, '#08040f');
    pxRect(ctx, hx + (dir < 0 ? -2 : 5), y - 8, 8, 6, '#6b21a8');
    pxRect(ctx, hx + (dir < 0 ? -6 : 9), y - 16, 7, 8, '#08040f');
    pxRect(ctx, hx + (dir < 0 ? -5 : 10), y - 15, 5, 6, '#a855f7');
    pxRect(ctx, hx + (dir < 0 ? -8 : 12), y - 22, 5, 7, '#08040f');
    pxRect(ctx, hx + (dir < 0 ? -7 : 13), y - 21, 3, 5, '#e9d5ff');
  };
  drawHorn(x + 2, -1);
  drawHorn(x + w - 14, 1);

  pxRect(ctx, x + 8, y + 4, w - 16, 16, '#08040f');
  pxRect(ctx, x + 10, y + 6, w - 20, 12, '#2e1065');
  pxRect(ctx, x + 12, y + 8, w - 24, 5, '#5b21b6');
  pxRect(ctx, x + 12, y + 8, w - 24, 2, '#9333ea');
  pxRect(ctx, x + 10, y + 16, w - 20, 2, '#e879f9');

  pxRect(ctx, cx - 10, y - 2, 20, 20, '#08040f');
  pxRect(ctx, cx - 8, y, 16, 16, '#4c1d95');
  pxRect(ctx, cx - 6, y + 2, 12, 10, '#9333ea');
  pxRect(ctx, cx - 4, y + 4, 8, 6, '#f43f5e');
  pxRect(ctx, cx - 2, y + 5, 4, 4, '#fef08a');
}

// ── 2. Shadow Cathedral → Monumental 3/4 Shattered Gothic Spire (x=40..232, baseY=258) ──
function drawShadowCathedral(ctx: CanvasRenderingContext2D): void {
  const cx = 136; // dead-center on door tile (8, 16)
  const baseY = 258;
  const plinthL = 40;
  const plinthW = 192;

  if (tryBlitCustomMonumentSprite(ctx, 'cathedral')) {
    pxRect(ctx, cx - 24, baseY, 48, 16, 'rgba(168, 85, 247, 0.14)');
    return;
  }

  // Layer 0: Back-shoulder gnarled dark boughs & glowing amethyst spires hugging cathedral
  drawDeadTree(ctx, 44, 198, 1.2, 2);
  drawDeadTree(ctx, 226, 196, 1.2, 3);
  drawAmethystCrystalCluster(ctx, 36, 186, 1.2);
  drawAmethystCrystalCluster(ctx, 220, 184, 1.2);

  // Layer 1: Monumental directional ground shadow + violet sanctuary wash
  pxRect(ctx, plinthL + 6, baseY, plinthW + 4, 11, 'rgba(4, 2, 10, 0.62)');
  pxRect(ctx, plinthL + plinthW, 192, 9, 74, 'rgba(4, 2, 10, 0.36)');
  drawPixelEllipse(ctx, cx + 2, baseY + 2, 98, 14, 'rgba(4, 2, 10, 0.38)');
  pxRect(ctx, cx - 26, baseY + 1, 52, 18, 'rgba(168, 85, 247, 0.15)');
  pxRect(ctx, cx - 15, baseY + 3, 30, 12, 'rgba(226, 232, 240, 0.12)');

  // Layer 2: Carved 3D Obsidian Retaining Terrace Plinth (`192 x 44 px`)
  pxRect(ctx, plinthL - 2, baseY - 38, plinthW + 4, 42, '#08040f');
  pxRect(ctx, plinthL, baseY - 36, plinthW, 38, '#261a38');
  pxRect(ctx, plinthL + 2, baseY - 34, plinthW - 4, 26, '#3f2e59');
  pxRect(ctx, plinthL + 2, baseY - 34, plinthW - 4, 3, '#7c679e');
  // Carved pointed-arch undercroft alcoves along retaining front face
  for (let ax = plinthL + 10; ax < plinthL + plinthW - 14; ax += 22) {
    if (ax > cx - 34 && ax < cx + 24) continue;
    pxRect(ctx, ax, baseY - 12, 12, 14, '#08040f');
    pxRect(ctx, ax + 2, baseY - 10, 8, 10, '#140b24');
    pxRect(ctx, ax + 4, baseY - 8, 4, 6, ax % 44 === 0 ? '#7e22ce' : '#4c1d95');
  }
  // Twin recessed gothic crypt iron-grate windows along retaining wing bases (`cx ± 64`)
  for (const dir of [-1, 1] as const) {
    const px = cx + dir * 64;
    pxRect(ctx, px - 22, baseY - 15, 44, 15, '#08040f');
    pxRect(ctx, px - 21, baseY - 14, 42, 2, '#524075'); // carved stone lintel
    pxRect(ctx, px - 21, baseY - 2, 42, 2, '#3f2e59');  // recessed stone sill
    pxRect(ctx, px - 19, baseY - 12, 38, 10, '#0d0618');
    // Subtle dim amethyst crypt glow behind iron grate
    pxRect(ctx, px - 17, baseY - 11, 34, 8, 'rgba(168, 85, 247, 0.24)');
    pxRect(ctx, px - 11, baseY - 10, 22, 6, 'rgba(192, 132, 252, 0.16)');
    // 4 crisp vertical wrought-iron grate bars + center horizontal tie-bar
    for (const bx of [px - 13, px - 5, px + 3, px + 11]) {
      pxRect(ctx, bx, baseY - 12, 2, 10, '#1e293b');
      pxRect(ctx, bx, baseY - 12, 1, 10, '#475569');
    }
    pxRect(ctx, px - 19, baseY - 7, 38, 1, '#334155');
  }

  // Layer 3 (Back Tier): Tall Central Transept Mass + Wide 3/4 Slate Roof + Shattered Spire
  const naveW = 112;
  const naveX = cx - naveW / 2;
  pxRect(ctx, naveX, 168, naveW, baseY - 178, '#08040f');
  pxRect(ctx, naveX + 2, 170, naveW - 4, baseY - 182, '#2b1e3d');
  pxRect(ctx, naveX + 2, 170, 22, baseY - 182, '#473461');
  pxRect(ctx, naveX + naveW - 22, 170, 20, baseY - 182, '#170e24');
  // Wide 3/4 angled shingled transept roof plane (28 px deep visible slope!)
  drawAngledShingledRoof(
    ctx,
    cx,
    176,
    150,
    104,
    28,
    { dark: '#1e1133', mid: '#3b1f5e', light: '#5b2a82', rim: '#c084fc', ridge: '#cbd5e1', rib: '#140924' },
    { mode: 'shingle', eaveShadowH: 4, seamSpacing: 8 }
  );

  // Colossal central shattered gothic spire drum & asymmetric fractured crown (`y = 63..148`)
  pxRect(ctx, cx - 22, 114, 44, 38, '#08040f');
  pxRect(ctx, cx - 20, 116, 40, 34, '#2c2040');
  pxRect(ctx, cx - 20, 116, 10, 34, '#5a457a');
  pxRect(ctx, cx - 20, 116, 2, 34, '#cbd5e1');
  pxRect(ctx, cx + 12, 116, 8, 34, '#140c21');
  pxRect(ctx, cx - 4, 122, 8, 20, '#08040f');
  pxRect(ctx, cx - 2, 124, 4, 16, '#9333ea');
  pxRect(ctx, cx - 1, 126, 2, 12, '#f5d0fe');
  pxRect(ctx, cx - 24, 112, 48, 4, '#08040f');
  pxRect(ctx, cx - 23, 113, 46, 2, '#cbd5e1');
  pxRect(ctx, cx - 21, 116, 42, 3, 'rgba(4, 2, 10, 0.72)');

  // Tapered main spire shaft rising to asymmetric fracture at y = 70..84
  for (let i = 0; i < 42; i++) {
    const sw = Math.max(6, Math.round(36 * (1 - i / 50)));
    const sx = cx - Math.floor(sw / 2);
    const sy = 112 - i;
    pxRect(ctx, sx - 1, sy, sw + 2, 1, '#08040f');
    pxRect(ctx, sx, sy, sw, 1, i % 5 === 0 ? '#6b21a8' : i % 2 === 0 ? '#2e164a' : '#1e1133');
    pxRect(ctx, sx, sy, Math.max(2, Math.floor(sw / 3)), 1, '#7c679e');
    pxRect(ctx, sx, sy, 1, 1, '#cbd5e1');
    if (i > 18) {
      pxRect(ctx, cx + (i % 5 < 2 ? 0 : 1), sy, 2, 1, i > 28 ? '#f5d0fe' : '#c084fc');
    }
  }
  // Jagged left prong climbs to y = 68; tilted silver cross finial peaks at y = 63
  for (let i = 0; i < 8; i++) {
    const lw = Math.max(2, 7 - Math.floor(i / 2));
    pxRect(ctx, cx - 7, 75 - i, lw + 2, 1, '#08040f');
    pxRect(ctx, cx - 6, 75 - i, lw, 1, i % 2 === 0 ? '#493866' : '#cbd5e1');
  }
  pxRect(ctx, cx - 4, 63, 2, 8, '#cbd5e1');
  pxRect(ctx, cx - 7, 66, 7, 2, '#94a3b8');
  // Floating shattered stone shards suspended near fracture
  pxRect(ctx, cx + 6, 72, 4, 4, '#08040f');
  pxRect(ctx, cx + 7, 73, 2, 2, '#9333ea');
  pxRect(ctx, cx + 11, 80, 3, 3, '#08040f');
  pxRect(ctx, cx + 12, 81, 1, 1, '#e2e8f0');
  pxRect(ctx, cx + 2, 76, 2, 2, '#f5d0fe');

  // Layer 4 (Mid Tier): Flanking 3/4 Side Chapel Wings + Curved Flying Buttresses
  for (const [side, wx] of [
    [-1, 44],
    [1, 192],
  ] as const) {
    const wW = 36;
    const wcx = wx + wW / 2;
    pxRect(ctx, wx, 188, wW, baseY - 196, '#08040f');
    pxRect(ctx, wx + 2, 190, wW - 4, baseY - 200, '#2c2040');
    pxRect(ctx, wx + 2, 190, 8, baseY - 200, '#493866');
    pxRect(ctx, wx + wW - 8, 190, 6, baseY - 200, '#140c21');
    drawStainedLancetWindow(ctx, wcx - 5, 202, 10, 22, 'amethyst');
    drawAngledShingledRoof(
      ctx,
      wcx,
      192,
      wW + 10,
      18,
      20,
      { dark: '#1e1133', mid: '#3b1f5e', light: '#5b2a82', rim: '#cbd5e1', ridge: '#e2e8f0', rib: '#140924' },
      { mode: 'shingle', eaveShadowH: 3, seamSpacing: 7 }
    );
    // Silver chapel pinnacle
    pxRect(ctx, wcx - 2, 162, 4, 12, '#08040f');
    pxRect(ctx, wcx - 1, 163, 2, 10, side < 0 ? '#cbd5e1' : '#7c679e');

    // Arched curved flying buttress spanning chapel roof -> central spire drum
    const ax0 = side < 0 ? wcx + 8 : wcx - 8;
    const ax1 = side < 0 ? cx - 40 : cx + 40;
    drawPixelLine(ctx, ax0, 174, ax1, 146, '#08040f', 7);
    drawPixelLine(ctx, ax0, 174, ax1, 146, '#493866', 4);
    drawPixelLine(ctx, ax0, 172, ax1, 144, '#e2e8f0', 1);
    drawPixelLine(ctx, ax0, 177, ax1, 149, '#08040f', 2);

    // Perched roof-shoulder gargoyle silhouette
    const gx = side < 0 ? cx - 50 : cx + 40;
    pxRect(ctx, gx, 166, 10, 7, '#08040f');
    pxRect(ctx, gx + 1, 167, 8, 5, '#5a457a');
    pxRect(ctx, gx + (side < 0 ? 1 : 5), 160, 4, 7, '#08040f');
    pxRect(ctx, gx + (side < 0 ? 2 : 5), 161, 2, 5, '#94a3b8');
    pxRect(ctx, gx + (side < 0 ? 4 : 3), 163, 1, 1, '#e879f9');
  }

  // Layer 5 (Front Projecting Porch): Overlapping 3/4 Gable Roof + Rose Window + 3-Layer Recessed Portal
  const porchW = 92;
  const porchX = cx - porchW / 2;
  pxRect(ctx, porchX, 186, porchW, baseY - 186, '#08040f');
  pxRect(ctx, porchX + 2, 188, porchW - 4, baseY - 190, '#32244a');
  pxRect(ctx, porchX + 2, 188, 16, baseY - 190, '#4f3b70');
  pxRect(ctx, porchX + 2, 188, 2, baseY - 190, '#94a3b8');
  pxRect(ctx, porchX + porchW - 14, 188, 12, baseY - 190, '#170f26');
  // Ashlar courses & subtle vertical masonry joints along lower porch wings
  for (let sy = 200; sy < baseY - 6; sy += 9) {
    pxRect(ctx, porchX + 2, sy, porchW - 4, 1, '#1a1129');
  }
  for (const [jx, jy] of [
    [porchX + 10, baseY - 24],
    [porchX + 16, baseY - 15],
    [porchX + porchW - 12, baseY - 24],
    [porchX + porchW - 18, baseY - 15],
  ]) {
    pxRect(ctx, jx, jy, 1, 8, '#140b24');
  }

  // Projecting front porch 3/4 roof plane overlapping nave!
  drawAngledShingledRoof(
    ctx,
    cx,
    190,
    porchW + 14,
    54,
    22,
    { dark: '#24143a', mid: '#4c1d70', light: '#6d28a6', rim: '#e2e8f0', ridge: '#cbd5e1', rib: '#140924' },
    { mode: 'shingle', eaveShadowH: 4, seamSpacing: 7 }
  );

  // Sculpted Grand Rose Window (`cx=136, cy=174, r=18`)
  drawPixelEllipse(ctx, cx + 1, 176, 20, 20, 'rgba(4, 2, 10, 0.72)');
  drawPixelEllipse(ctx, cx, 174, 19, 19, '#08040f');
  drawPixelEllipse(ctx, cx, 174, 17, 17, '#94a3b8');
  drawPixelEllipse(ctx, cx, 174, 16, 16, '#3b0764');
  drawPixelEllipse(ctx, cx, 174, 12, 12, '#7e22ce');
  drawPixelEllipse(ctx, cx, 174, 8, 8, '#a855f7');
  drawPixelEllipse(ctx, cx, 174, 4, 4, '#f0abfc');
  drawPixelEllipse(ctx, cx, 174, 2, 2, '#faf5ff');
  pxRect(ctx, cx - 15, 173, 30, 2, '#140924');
  pxRect(ctx, cx - 1, 159, 2, 30, '#140924');
  drawPixelLine(ctx, cx - 11, 163, cx + 11, 185, '#140924', 2);
  drawPixelLine(ctx, cx + 11, 163, cx - 11, 185, '#140924', 2);
  drawPixelEllipseRing(ctx, cx, 174, 17, 17, 1, '#e2e8f0');

  // Flanking narrow lancet slits inside porch wings
  drawStainedLancetWindow(ctx, porchX + 7, 204, 9, 26, 'amethyst');
  drawStainedLancetWindow(ctx, porchX + porchW - 16, 204, 9, 26, 'amethyst');

  // 3-Layer Recessed Pointed Gothic Arch Double Doorway centered on `cx = 136, baseY = 258`
  pxRect(ctx, cx - 23, 212, 46, 46, '#08040f');
  pxRect(ctx, cx - 20, 208, 40, 6, '#08040f');
  pxRect(ctx, cx - 15, 204, 30, 5, '#08040f');
  pxRect(ctx, cx - 21, 214, 42, 44, '#493866');
  pxRect(ctx, cx - 18, 210, 36, 6, '#7c679e');
  pxRect(ctx, cx - 13, 206, 26, 4, '#cbd5e1');
  pxRect(ctx, cx - 17, 214, 34, 44, '#08040f');
  pxRect(ctx, cx - 15, 216, 30, 42, '#241638');
  pxRect(ctx, cx - 12, 218, 24, 40, '#0a0514');
  pxRect(ctx, cx - 10, 222, 9, 36, '#24152e');
  pxRect(ctx, cx + 1, 222, 9, 36, '#1d1126');
  for (const hy of [231, 242, 251]) {
    pxRect(ctx, cx - 10, hy, 9, 2, '#64748b');
    pxRect(ctx, cx + 1, hy, 9, 2, '#475569');
  }
  pxRect(ctx, cx - 3, 238, 2, 3, '#e2e8f0');
  pxRect(ctx, cx + 1, 238, 2, 3, '#e2e8f0');
  pxRect(ctx, cx - 8, 215, 16, 6, '#7e22ce');
  pxRect(ctx, cx - 5, 216, 10, 4, '#f0abfc');
  pxRect(ctx, cx - 11, baseY - 2, 22, 2, '#c084fc');
}

// ── 3. Crimson Forge → Monumental 3/4 Magma Blast Foundry (550..760, baseY=274, door 592..624) ──
function drawCrimsonForge(ctx: CanvasRenderingContext2D): void {
  const doorX = DARK_CASTLE_BUILDING_DOORS.forge.x * T; // 592
  const doorCx = doorX + 16; // 608
  const baseY = 274;
  const plinthL = 550;
  const plinthW = 210;

  if (tryBlitCustomMonumentSprite(ctx, 'forge')) {
    drawCrimsonForgeSteelSteps(ctx, doorX, baseY);
    return;
  }

  // Layer 1: Monumental contoured ground drop shadow (grounded right-wing foundry edge)
  drawPixelEllipse(ctx, doorCx, baseY + 2, 58, 12, 'rgba(4, 2, 10, 0.62)');
  pxRect(ctx, 646, baseY, 117, 12, 'rgba(4, 2, 10, 0.64)');
  pxRect(ctx, 648, baseY + 1, 114, 7, 'rgba(2, 1, 6, 0.42)');
  pxRect(ctx, 646, baseY + 11, 116, 3, 'rgba(4, 2, 10, 0.28)');
  pxRect(ctx, 756, 170, 10, 112, 'rgba(4, 2, 10, 0.34)');
  drawPixelEllipse(ctx, 758, 218, 14, 5, 'rgba(4, 2, 10, 0.44)');

  // Layer 2: Heavy 3D Riveted Steel Retaining Plinth (`550..760`)
  pxRect(ctx, plinthL - 2, baseY - 30, plinthW + 4, 34, '#0a0c12');
  pxRect(ctx, plinthL, baseY - 28, plinthW, 30, '#272f3d');
  pxRect(ctx, plinthL + 2, baseY - 26, plinthW - 4, 4, '#64748b');
  for (let gx = plinthL + 10; gx < plinthL + plinthW - 16; gx += 22) {
    if (gx > doorX - 18 && gx < doorX + 42) continue;
    pxRect(ctx, gx, baseY - 12, 14, 12, '#0a0c12');
    pxRect(ctx, gx + 2, baseY - 10, 10, 8, '#7c2d12');
    pxRect(ctx, gx + 3, baseY - 8, 8, 4, '#ea580c');
    pxRect(ctx, gx + 6, baseY - 10, 2, 8, '#1e2430');
  }
  // West molten lava spillway trough & inlaid forging basin (`542..558`)
  pxRect(ctx, 540, 216, 16, 7, '#0a0c12');
  pxRect(ctx, 541, 217, 15, 5, '#526075');
  pxRect(ctx, 543, 222, 9, 44, '#0a0c12');
  pxRect(ctx, 544, 222, 7, 44, '#dc2626');
  pxRect(ctx, 545, 222, 5, 43, '#f97316');
  pxRect(ctx, 546, 222, 2, 42, '#fde047');
  pxRect(ctx, 538, 262, 19, 13, '#0a0c12');
  pxRect(ctx, 540, 264, 15, 9, '#7c2d12');
  pxRect(ctx, 541, 265, 13, 7, '#f97316');
  pxRect(ctx, 544, 266, 7, 3, '#fef08a');

  // Layer 3 (Back-Right Tier): Massive Boiler Hall + Wide 3/4 Metal Roof + Twin Smokestacks + Crane
  // Twin heavy riveted steel smokestacks (`cx = 683` & `715`, peaking at `y = 90`, ZERO pink!)
  for (const sx of [674, 706]) {
    pxRect(ctx, sx, 92, 18, 66, '#0a0c12');
    pxRect(ctx, sx + 2, 94, 14, 64, '#333d4f');
    pxRect(ctx, sx + 2, 94, 5, 64, '#526075');
    pxRect(ctx, sx + 2, 94, 1, 64, '#94a3b8');
    pxRect(ctx, sx + 12, 94, 4, 64, '#1e2430');
    for (const cy of [104, 120, 136]) {
      pxRect(ctx, sx - 1, cy, 20, 4, '#0a0c12');
      pxRect(ctx, sx, cy + 1, 18, 2, '#b45309');
      pxRect(ctx, sx, cy + 1, 12, 1, '#f97316');
      pxRect(ctx, sx + 1, cy + 4, 16, 2, '#0a0c12');
    }
    pxRect(ctx, sx - 2, 90, 22, 5, '#0a0c12');
    pxRect(ctx, sx, 91, 18, 3, '#1e2430');
    pxRect(ctx, sx + 3, 92, 12, 2, '#7c2d12');
  }
  // East roof hoist crane jib overhanging cleanly clear of smokestacks (`742..766`)
  pxRect(ctx, 742, 128, 4, 34, '#0a0c12');
  pxRect(ctx, 743, 129, 2, 32, '#526075');
  drawPixelLine(ctx, 744, 130, 766, 114, '#0a0c12', 4);
  drawPixelLine(ctx, 744, 130, 766, 114, '#526075', 2);
  drawPixelLine(ctx, 744, 129, 766, 113, '#94a3b8', 1);
  for (let cy = 117; cy < 150; cy += 4) {
    pxRect(ctx, 765, cy, 2, 3, '#94a3b8');
  }
  pxRect(ctx, 764, 150, 4, 4, '#0a0c12');
  pxRect(ctx, 765, 151, 2, 2, '#f97316');

  // Boiler hall body & wide 3/4 angled corrugated steel roof (28 px deep!)
  pxRect(ctx, 646, 164, 112, baseY - 164, '#0a0c12');
  pxRect(ctx, 648, 166, 108, baseY - 168, '#262f3d');
  pxRect(ctx, 648, 166, 14, baseY - 168, '#384559');
  pxRect(ctx, 742, 166, 14, baseY - 168, '#171c26');
  drawAngledShingledRoof(
    ctx,
    702,
    166,
    120,
    88,
    26,
    { dark: '#171d26', mid: '#2f394a', light: '#475569', rim: '#94a3b8', ridge: '#b45309', rib: '#64748b' },
    { mode: 'metal', eaveShadowH: 4, seamSpacing: 10 }
  );
  // Glowing orange boiler roof skylights
  for (const sx of [668, 704]) {
    pxRect(ctx, sx, 150, 18, 8, '#0a0c12');
    pxRect(ctx, sx + 2, 152, 14, 4, '#dc2626');
    pxRect(ctx, sx + 4, 153, 10, 2, '#facc15');
  }

  // Layer 4 (Right-Front Annex): Lower Sloped 3/4 Foundry Shed + Scorched Pipes + East Gear Bay
  pxRect(ctx, 658, 198, 102, baseY - 198, '#0a0c12');
  pxRect(ctx, 660, 200, 98, baseY - 202, '#1f2633');
  pxRect(ctx, 660, 200, 14, baseY - 202, '#333d4f');
  drawAngledShingledRoof(
    ctx,
    709,
    200,
    108,
    84,
    16,
    { dark: '#141922', mid: '#2a3342', light: '#3e4a5e', rim: '#94a3b8', ridge: '#ea580c', rib: '#526075' },
    { mode: 'metal', eaveShadowH: 4, seamSpacing: 10 }
  );
  // Glowing boiler furnace grates
  for (const wx of [670, 694]) {
    pxRect(ctx, wx, 210, 16, 22, '#0a0c12');
    pxRect(ctx, wx + 2, 212, 12, 18, '#7c2d12');
    pxRect(ctx, wx + 3, 214, 10, 14, '#ea580c');
    pxRect(ctx, wx + 4, 217, 8, 8, '#facc15');
    pxRect(ctx, wx + 7, 212, 2, 18, '#1e2430');
    pxRect(ctx, wx + 2, 220, 12, 2, '#1e2430');
  }
  // Recessed east gear housing bay (giant cogwheel protrudes 14 px outside east wall in live FX!)
  pxRect(ctx, 742, 182, 18, 42, '#0a0c12');
  pxRect(ctx, 744, 184, 16, 38, '#12161f');

  // Scorched-iron overhead magma pipe & front manifold with glowing orange sight-glasses
  const drawIronPipe = (x0: number, y0: number, pw: number, ph: number) => {
    pxRect(ctx, x0 - 1, y0 - 1, pw + 2, ph + 2, '#0a0c12');
    pxRect(ctx, x0, y0, pw, ph, '#333d4f');
    pxRect(ctx, x0, y0, pw, Math.max(1, Math.min(2, ph - 1)), '#526075');
    if (pw > ph) pxRect(ctx, x0, y0, pw, 1, '#94a3b8');
  };
  drawIronPipe(646, 158, 36, 7);
  drawIronPipe(662, 165, 6, 30);
  drawIronPipe(652, 238, 86, 8);
  drawIronPipe(662, 198, 7, 46);
  // Orange molten flow sight-glass windows (ZERO pink/purple!)
  for (const [gx, gy, gw, gh] of [
    [652, 160, 24, 3],
    [656, 240, 78, 4],
    [664, 202, 3, 34],
  ]) {
    pxRect(ctx, gx, gy, gw, gh, '#7c2d12');
    pxRect(ctx, gx + 1, gy + 1, Math.max(1, gw - 2), Math.max(1, gh - 2), '#f97316');
  }

  // Layer 5 (Left-Front Hero): 5-Facet Octagonal Blast Furnace + Stepped Faceted Steel Dome
  const fX = 554;
  const fW = 104;
  pxRect(ctx, fX, 146, fW, baseY - 146, '#0a0c12');
  // 5 shaded vertical octagonal facets giving strong cylindrical 3/4 volume
  pxRect(ctx, fX + 2, 148, 16, baseY - 150, '#445066');
  pxRect(ctx, fX + 4, 148, 2, baseY - 150, '#94a3b8');
  pxRect(ctx, fX + 18, 148, 18, baseY - 150, '#384357');
  pxRect(ctx, fX + 36, 148, 32, baseY - 150, '#2b3445');
  pxRect(ctx, fX + 68, 148, 18, baseY - 150, '#1e2430');
  pxRect(ctx, fX + 86, 148, 16, baseY - 150, '#141922');
  // Thick steel armor collars + 3 px eave shadows
  for (const by of [146, 192, 222]) {
    pxRect(ctx, fX - 2, by, fW + 4, 6, '#0a0c12');
    pxRect(ctx, fX, by + 1, fW, 4, '#526075');
    pxRect(ctx, fX, by + 1, fW, 1, '#94a3b8');
    pxRect(ctx, fX + 1, by + 6, fW - 2, 3, 'rgba(4, 2, 10, 0.72)');
  }
  // Stepped faceted 3/4 steel blast hood dome (replaces smooth mathematical semicircle!)
  drawFacetedPixelDome(
    ctx,
    doorCx,
    146,
    108,
    36,
    { dark: '#171d26', mid: '#2f394a', light: '#475569', rim: '#94a3b8', ridge: '#ea580c', rib: '#64748b' },
    { ribCount: 4, eaveShadowH: 4 }
  );
  pxRect(ctx, doorCx - 14, 104, 28, 7, '#0a0c12');
  pxRect(ctx, doorCx - 12, 105, 24, 5, '#526075');
  pxRect(ctx, doorCx - 8, 106, 16, 2, '#f97316');

  // Deeply recessed iron-barred molten magma furnace grate
  pxRect(ctx, fX + 16, 154, 72, 34, '#0a0c12');
  pxRect(ctx, fX + 18, 156, 68, 30, '#7c2d12');
  pxRect(ctx, fX + 22, 159, 60, 24, '#dc2626');
  pxRect(ctx, fX + 28, 162, 48, 18, '#f97316');
  pxRect(ctx, fX + 36, 165, 32, 12, '#facc15');
  pxRect(ctx, fX + 44, 168, 16, 6, '#fef9c3');
  for (const bx of [28, 42, 56, 70]) {
    pxRect(ctx, fX + bx, 154, 4, 34, '#0a0c12');
    pxRect(ctx, fX + bx + 1, 154, 2, 34, '#526075');
  }
  pxRect(ctx, fX + 16, 170, 72, 3, '#0a0c12');
  pxRect(ctx, fX + 16, 171, 72, 1, '#94a3b8');

  // Projecting Foreground Arched Blast-Door Vestibule (`doorX - 10..doorX + 42`) with sloped 3/4 hood roof
  pxRect(ctx, doorX - 10, 224, 52, 50, '#0a0c12');
  pxRect(ctx, doorX - 8, 226, 48, 48, '#384357');
  pxRect(ctx, doorX - 8, 226, 8, 48, '#526075');
  pxRect(ctx, doorX + 32, 226, 8, 48, '#1e2430');
  drawAngledShingledRoof(
    ctx,
    doorCx,
    226,
    60,
    42,
    12,
    { dark: '#141922', mid: '#333d4f', light: '#526075', rim: '#94a3b8', ridge: '#ea580c', rib: '#64748b' },
    { mode: 'metal', eaveShadowH: 4, seamSpacing: 8 }
  );
  // Half-open slatted blast shutter revealing blazing white-orange hearth
  pxRect(ctx, doorX - 1, 232, 34, 42, '#0a0c12');
  pxRect(ctx, doorX + 1, 254, 30, 20, '#7c2d12');
  pxRect(ctx, doorX + 3, 256, 26, 18, '#dc2626');
  pxRect(ctx, doorX + 6, 259, 20, 15, '#f97316');
  pxRect(ctx, doorX + 10, 264, 12, 10, '#facc15');
  pxRect(ctx, doorX + 13, 268, 6, 6, '#fef9c3');
  pxRect(ctx, doorX, 233, 32, 22, '#1e2430');
  for (let sy = 235; sy < 254; sy += 5) {
    pxRect(ctx, doorX + 1, sy, 30, 3, '#333d4f');
    pxRect(ctx, doorX + 1, sy, 30, 1, '#94a3b8');
  }
  pxRect(ctx, doorX, 255, 32, 2, '#f97316');

  // Two beveled riveted dark-steel threshold steps bridging doorway -> steel yard grating
  drawCrimsonForgeSteelSteps(ctx, doorX, baseY);
}

// ── 4. Central Obsidian Obelisk (23..25, 20..23) ───────────────────────────────
function drawObeliskBase(ctx: CanvasRenderingContext2D): void {
  const x = S.obelisk.x * T;
  const y = S.obelisk.y * T;
  const w = S.obelisk.w * T;
  const h = S.obelisk.h * T;
  const cx = x + w / 2;

  drawGroundShadow(ctx, cx + 2, y + h - 6, 26, 9, 0.55);
  pxRect(ctx, x + 2, y + 36, w - 4, 24, '#08040f');
  pxRect(ctx, x + 4, y + 38, w - 8, 20, '#2a1c3d');
  pxRect(ctx, x + 4, y + 38, w - 8, 3, '#6e5491');
  pxRect(ctx, x + 8, y + 26, w - 16, 16, '#08040f');
  pxRect(ctx, x + 10, y + 28, w - 20, 12, '#3d2859');
  pxRect(ctx, x + 10, y + 28, w - 20, 2, '#9170bf');
  pxRect(ctx, x + 10, y + 46, w - 20, 4, '#581c87');
  pxRect(ctx, x + 14, y + 47, w - 28, 2, '#e879f9');
  pxRect(ctx, cx - 10, y + 10, 20, 22, '#08040f');
  pxRect(ctx, cx - 8, y + 10, 8, 20, '#3b2459');
  pxRect(ctx, cx, y + 10, 8, 20, '#140b24');
  pxRect(ctx, cx - 1, y + 10, 2, 20, '#c026d3');
  pxRect(ctx, cx, y + 12, 1, 16, '#f5d0fe');
}

/** Upper razor-faceted crystal peak drawn in 2.5D overhead pass. */
export function drawDarkCastleObeliskSpireTip(ctx: CanvasRenderingContext2D): void {
  const x = S.obelisk.x * T;
  const y = S.obelisk.y * T;
  const cx = x + (S.obelisk.w * T) / 2;

  drawPixelEllipseRing(ctx, cx, y + 8, 18, 6, 2, '#a855f7');
  drawPixelEllipseRing(ctx, cx, y + 7, 16, 5, 1, '#f0abfc');

  pxRect(ctx, cx - 11, y - 24, 22, 36, '#08040f');
  pxRect(ctx, cx - 9, y - 22, 9, 32, '#4a2f70');
  pxRect(ctx, cx - 6, y - 22, 3, 30, '#7c5aa8');
  pxRect(ctx, cx, y - 22, 9, 32, '#180d29');

  for (let i = 0; i < 20; i++) {
    const t = i / 20;
    const sw = Math.max(2, Math.round(22 * (1 - t)));
    const sx = cx - Math.floor(sw / 2);
    const sy = y - 24 - i;
    pxRect(ctx, sx - 1, sy, sw + 2, 1, '#08040f');
    pxRect(ctx, sx, sy, Math.ceil(sw / 2), 1, '#5c3c8a');
    pxRect(ctx, sx + Math.ceil(sw / 2), sy, Math.floor(sw / 2), 1, '#1d1033');
    if (sw > 5) pxRect(ctx, sx + 1, sy, 2, 1, '#a855f7');
  }

  pxRect(ctx, cx - 1, y - 28, 2, 38, '#d946ef');
  pxRect(ctx, cx, y - 34, 1, 42, '#faf5ff');
}

// ── 5. Blood Manor → Monumental 3/4 U-Shaped Baroque Vampire Château (60..292, baseY=658) ──
function drawBloodManor(ctx: CanvasRenderingContext2D): void {
  const cx = 176; // dead-center on door (10..11, 41)
  const baseY = 658;
  const xL = 60;
  const xR = 292;
  const wingW = 64;

  if (tryBlitCustomMonumentSprite(ctx, 'manor')) {
    return;
  }

  // Layer 0: Back-shoulder gnarled dark boughs framing the château silhouette
  drawDeadTree(ctx, 52, 578, 1.2, 4);
  drawDeadTree(ctx, 296, 576, 1.2, 1);

  // Layer 1: Contoured 2-layer U-shaped ground shadows emphasizing forward-projecting wings
  pxRect(ctx, xL + 1, baseY - 1, wingW + 2, 4, 'rgba(3, 1, 8, 0.84)');
  pxRect(ctx, xR - wingW - 1, baseY - 1, wingW + 3, 4, 'rgba(3, 1, 8, 0.84)');
  pxRect(ctx, xL + 5, baseY + 2, wingW + 4, 9, 'rgba(4, 2, 10, 0.50)');
  pxRect(ctx, xR - wingW + 2, baseY + 2, wingW + 6, 9, 'rgba(4, 2, 10, 0.50)');
  pxRect(ctx, 124, baseY - 28, 104, 12, 'rgba(4, 2, 10, 0.70)');
  pxRect(ctx, xR, 528, 9, 134, 'rgba(4, 2, 10, 0.36)');
  // Inner courtyard shadow thrown by left projecting wing onto recessed U-courtyard
  pxRect(ctx, 124, baseY - 26, 8, 30, 'rgba(4, 2, 10, 0.54)');

  // Layer 2 (Back Center Pavilion): Wide 3/4 Burgundy Mansard Roof + Faceted Cupola Lantern
  const pX = 124;
  const pW = 104;
  const pBottom = baseY - 26;
  drawAngledShingledRoof(
    ctx,
    cx,
    532,
    114,
    76,
    26,
    { dark: '#2b0410', mid: '#6b0f2a', light: '#9f1239', rim: '#e11d48', ridge: '#fde047', rib: '#3b0718' },
    { mode: 'curved', eaveShadowH: 4, seamSpacing: 7 }
  );
  // Wrought-iron lace cresting along central mansard deck
  for (let ix = cx - 34; ix < cx + 34; ix += 6) {
    pxRect(ctx, ix, 502, 2, 5, '#475569');
    pxRect(ctx, ix, 501, 1, 1, '#94a3b8');
  }
  // Faceted octagonal ribbed Baroque cupola lantern (NO smooth semicircle, peaks at y=474!)
  drawFacetedPixelDome(
    ctx,
    cx,
    508,
    68,
    28,
    { dark: '#2b0410', mid: '#6b0f2a', light: '#9f1239', rim: '#e11d48', ridge: '#fde047', rib: '#d97706' },
    { ribCount: 4, eaveShadowH: 3 }
  );
  pxRect(ctx, cx - 3, 474, 6, 6, '#08040f');
  pxRect(ctx, cx - 2, 475, 4, 4, '#d97706');
  pxRect(ctx, cx - 1, 475, 2, 1, '#fde047');

  // Recessed central stone pavilion facade
  pxRect(ctx, pX, 532, pW, pBottom - 532, '#08040f');
  pxRect(ctx, pX + 2, 534, pW - 4, pBottom - 536, '#2a1f36');
  pxRect(ctx, pX + 2, 532, pW - 4, 4, 'rgba(4, 2, 10, 0.72)');
  for (let sy = 544; sy < pBottom - 4; sy += 10) {
    pxRect(ctx, pX + 2, sy, pW - 4, 1, '#1a1122');
  }
  // Carved Gothic stone pilasters with antique-gold capitals across 2nd-floor pavilion
  for (const pilX of [pX + 4, pX + 29, pX + pW - 33, pX + pW - 8]) {
    pxRect(ctx, pilX, 536, 4, 38, '#08040f');
    pxRect(ctx, pilX + 1, 537, 2, 37, '#4a3959');
    pxRect(ctx, pilX + 1, 537, 1, 37, '#7b668f');
    pxRect(ctx, pilX - 1, 535, 6, 3, '#d97706');
    pxRect(ctx, pilX, 535, 4, 1, '#fde047');
  }
  // Two slim royal burgundy swallowtail tapestry banners flanking central crest medallion
  for (const bx of [cx - 22, cx + 16]) {
    pxRect(ctx, bx - 1, 538, 8, 2, '#d97706');
    pxRect(ctx, bx, 539, 6, 17, '#08040f');
    pxRect(ctx, bx + 1, 540, 4, 14, '#6b0f2a');
    pxRect(ctx, bx + 1, 540, 4, 1, '#fde047');
    pxRect(ctx, bx + 2, 542, 2, 10, '#9f1239');
    pxRect(ctx, bx + 2, 554, 2, 2, '#2a1f36'); // swallowtail notch
  }
  // Gilded royal crest medallion
  drawPixelEllipse(ctx, cx, 544, 8, 8, '#08040f');
  drawPixelEllipse(ctx, cx, 544, 6, 6, '#b45309');
  drawPixelEllipse(ctx, cx, 544, 4, 4, '#6b0f2a');
  pxRect(ctx, cx - 2, 542, 4, 4, '#e11d48');
  pxRect(ctx, cx - 1, 543, 2, 2, '#fde047');

  // Enlarged pointed gold-framed 2nd-floor Baroque windows with warm chandelier glow
  drawBaroqueWindow(ctx, pX + 11, 544, 14, 28);
  drawBaroqueWindow(ctx, pX + pW - 25, 544, 14, 28);
  for (const gx of [pX + 16, pX + pW - 20]) {
    pxRect(ctx, gx, 549, 4, 6, '#fb923c');
    pxRect(ctx, gx + 1, 550, 2, 3, '#fde047');
  }
  // Central arched balcony doorway with warm chandelier transom glow above draped banner
  pxRect(ctx, cx - 10, 550, 20, 30, '#08040f');
  pxRect(ctx, cx - 8, 552, 16, 28, '#3b0718');
  pxRect(ctx, cx - 6, 553, 12, 9, '#f59e0b');
  pxRect(ctx, cx - 4, 554, 8, 6, '#fef08a');
  pxRect(ctx, cx - 6, 562, 12, 8, '#e11d48');
  pxRect(ctx, cx - 8, 574, 16, 18, '#6b0f2a');
  pxRect(ctx, cx - 6, 574, 12, 18, '#9f1239');
  pxRect(ctx, cx - 8, 574, 2, 18, '#d97706');
  pxRect(ctx, cx + 6, 574, 2, 18, '#d97706');

  pxRect(ctx, pX + 4, 584, pW - 8, 4, 'rgba(4, 2, 10, 0.72)');
  pxRect(ctx, pX + 2, 574, pW - 4, 10, '#08040f');
  pxRect(ctx, pX + 3, 575, pW - 6, 2, '#94a3b8');
  pxRect(ctx, pX + 3, 581, pW - 6, 2, '#d97706');
  for (let bx = pX + 6; bx < pX + pW - 6; bx += 6) {
    pxRect(ctx, bx, 577, 2, 4, '#64748b');
  }

  // Projecting arched velvet-door portico hood + warm veranda lanterns
  drawAngledShingledRoof(
    ctx,
    cx,
    596,
    46,
    28,
    9,
    { dark: '#2b0410', mid: '#6b0f2a', light: '#9f1239', rim: '#fde047', ridge: '#fde047', rib: '#3b0718' },
    { mode: 'curved', eaveShadowH: 3, seamSpacing: 6 }
  );
  pxRect(ctx, cx - 16, 594, 32, 38, '#08040f');
  pxRect(ctx, cx - 14, 596, 28, 36, '#d97706');
  pxRect(ctx, cx - 12, 598, 11, 34, '#520a20');
  pxRect(ctx, cx + 1, 598, 11, 34, '#3b0718');
  pxRect(ctx, cx - 10, 600, 7, 10, '#9f1239');
  pxRect(ctx, cx + 3, 600, 7, 10, '#9f1239');
  pxRect(ctx, cx - 3, 614, 2, 3, '#fde047');
  pxRect(ctx, cx + 1, 614, 2, 3, '#fde047');
  for (const scX of [cx - 28, cx + 23]) {
    pxRect(ctx, scX, 604, 5, 7, '#08040f');
    pxRect(ctx, scX + 1, 605, 3, 5, '#e11d48');
    pxRect(ctx, scX + 1, 606, 2, 2, '#fde047');
  }

  // Grand recessed U-courtyard + twin marble urns + split curved double staircase
  pxRect(ctx, 124, pBottom - 2, 104, 30, '#1f1529');
  for (const ux of [136, 212]) {
    pxRect(ctx, ux, pBottom + 4, 8, 9, '#08040f');
    pxRect(ctx, ux + 1, pBottom + 5, 6, 7, '#5c4b70');
    pxRect(ctx, ux + 2, pBottom + 2, 4, 3, '#be123c');
  }
  pxRect(ctx, cx - 18, pBottom - 4, 36, 8, '#3b2b4a');
  pxRect(ctx, cx - 18, pBottom - 4, 36, 2, '#8c77a1');
  pxRect(ctx, cx - 10, pBottom - 4, 20, 30, '#6b0f2a');
  pxRect(ctx, cx - 8, pBottom - 4, 16, 30, '#9f1239');
  pxRect(ctx, cx - 10, pBottom - 4, 2, 30, '#d97706');
  pxRect(ctx, cx + 8, pBottom - 4, 2, 30, '#d97706');
  for (let s = 0; s < 6; s++) {
    const sy = pBottom + s * 4;
    const spread = Math.round(Math.sin((s / 5) * Math.PI) * 11);
    pxRect(ctx, cx - 35 + spread, sy, 19, 4, '#08040f');
    pxRect(ctx, cx - 34 + spread, sy + 1, 17, 2, s % 2 === 0 ? '#5c4b70' : '#4a3959');
    pxRect(ctx, cx - 34 + spread, sy + 1, 17, 1, '#9d87b5');
    pxRect(ctx, cx + 16 - spread, sy, 19, 4, '#08040f');
    pxRect(ctx, cx + 17 - spread, sy + 1, 17, 2, s % 2 === 0 ? '#5c4b70' : '#4a3959');
    pxRect(ctx, cx + 17 - spread, sy + 1, 17, 1, '#9d87b5');
  }
  pxRect(ctx, cx - 16, baseY - 2, 32, 2, '#f43f5e');

  // Layer 3 (Front Projecting Wings): +28 px deeper forward with wide 3/4 mansard roofs & dormers!
  for (const [wx, side] of [
    [xL, -1],
    [xR - wingW, 1],
  ] as const) {
    // Deep shadowed 2.5D inner courtyard return wall (8 px thick!)
    const retX = side < 0 ? wx + wingW - 8 : wx;
    pxRect(ctx, retX, 536, 8, baseY - 536, '#110a1a');
    pxRect(ctx, side < 0 ? retX + 7 : retX, 536, 1, baseY - 536, '#5a4575');

    const fX = side < 0 ? wx : wx + 8;
    const fW = wingW - 8; // 56
    pxRect(ctx, fX, 536, fW, baseY - 536, '#08040f');
    pxRect(ctx, fX + 2, 538, fW - 4, baseY - 540, '#2e2238');
    pxRect(ctx, fX + 2, 538, 10, baseY - 540, '#4a3959');
    pxRect(ctx, fX + 2, 538, 1, baseY - 540, '#7b668f');
    pxRect(ctx, fX + fW - 11, 538, 9, baseY - 540, '#181021');

    // Wide 3/4 scalloped curved burgundy mansard roof (28 px visible slope!)
    const rcx = fX + Math.floor(fW / 2);
    drawAngledShingledRoof(
      ctx,
      rcx,
      540,
      fW + 12,
      36,
      28,
      { dark: '#2b0410', mid: '#6b0f2a', light: '#9f1239', rim: '#e11d48', ridge: '#fde047', rib: '#3b0718' },
      { mode: 'curved', eaveShadowH: 4, seamSpacing: 7 }
    );
    // Delicate wrought-iron crest lacework atop wing mansard deck
    for (let ix = rcx - 16; ix < rcx + 16; ix += 5) {
      pxRect(ctx, ix, 508, 2, 4, '#475569');
      pxRect(ctx, ix, 507, 1, 1, '#94a3b8');
    }
    // Protruding stone dormer window breaking the roof pitch
    pxRect(ctx, rcx - 7, 520, 14, 14, '#08040f');
    pxRect(ctx, rcx - 6, 521, 12, 12, '#4a3959');
    pxRect(ctx, rcx - 4, 523, 8, 8, '#e11d48');
    pxRect(ctx, rcx - 2, 524, 4, 5, '#fde047');

    // Molded cornices + 3 px eave shadows
    for (const ly of [580, 618]) {
      pxRect(ctx, fX - 2, ly, fW + 4, 4, '#08040f');
      pxRect(ctx, fX - 1, ly + 1, fW + 2, 2, '#7b668f');
      pxRect(ctx, fX - 1, ly + 1, fW + 2, 1, '#d97706');
      pxRect(ctx, fX + 1, ly + 4, fW - 2, 3, 'rgba(4, 2, 10, 0.72)');
    }
    drawBaroqueWindow(ctx, fX + 8, 550, 14, 22);
    drawBaroqueWindow(ctx, fX + 34, 550, 14, 22);
    drawBaroqueWindow(ctx, fX + 19, 590, 18, 22);
    drawBaroqueWindow(ctx, fX + 19, 628, 18, 24);

    // Climbing dark-thorn crimson rose vines up outer stone quoins
    const vx = side < 0 ? fX + 3 : fX + fW - 5;
    for (let vy = 562; vy < baseY - 10; vy += 7) {
      const wob = Math.round(Math.sin(vy * 0.25) * 2);
      pxRect(ctx, vx + wob, vy, 2, 7, '#14201f');
      pxRect(ctx, vx + wob + 1, vy + 1, 2, 2, '#2b4a40');
      if (vy % 14 < 7) {
        pxRect(ctx, vx + wob - 1, vy + 2, 3, 3, '#6b0f2a');
        pxRect(ctx, vx + wob, vy + 2, 1, 1, '#fb7185');
      }
    }
    // Corner veranda amber lantern
    const lX = side < 0 ? fX + fW - 7 : fX + 2;
    pxRect(ctx, lX, 626, 5, 7, '#08040f');
    pxRect(ctx, lX + 1, 627, 3, 5, '#e11d48');
    pxRect(ctx, lX + 1, 628, 2, 2, '#fde047');
  }
}

// ── 6. Chrono Vault → Monumental 3/4 Celestial Clockwork Observatory (524..740, baseY=642) ──
function drawChronoVault(ctx: CanvasRenderingContext2D): void {
  const cx = 632; // dead-center on door tile (39, 40)
  const baseY = 642;

  if (tryBlitCustomMonumentSprite(ctx, 'vault')) {
    return;
  }

  // Layer 1: Crisp octagonal contoured ground shadow + stronger turret plinth shadows (grounded to plaza)
  pxRect(ctx, cx - 72, baseY - 2, 148, 9, 'rgba(4, 2, 10, 0.58)');
  pxRect(ctx, cx - 64, baseY + 5, 132, 4, 'rgba(4, 2, 10, 0.34)');
  drawPixelEllipse(ctx, 546, baseY + 1, 24, 7, 'rgba(4, 2, 10, 0.58)');
  drawPixelEllipse(ctx, 718, baseY + 1, 24, 7, 'rgba(4, 2, 10, 0.58)');

  // Layer 2: Stepped Octagonal Obsidian-and-Bronze Terrace Podium (`534..730`, straight front edge at baseY)
  pxRect(ctx, cx - 96, baseY - 14, 192, 16, '#08040f');
  pxRect(ctx, cx - 88, baseY - 18, 176, 20, '#08040f');
  pxRect(ctx, cx - 94, baseY - 12, 188, 12, '#241a33');
  pxRect(ctx, cx - 86, baseY - 16, 172, 16, '#2d2040');
  // Carved front stone riser blocks + antique-bronze trim cap (no curved yellow loop!)
  pxRect(ctx, cx - 94, baseY - 13, 188, 2, '#b45309');
  pxRect(ctx, cx - 86, baseY - 16, 172, 2, '#eab308');
  pxRect(ctx, cx - 86, baseY - 16, 120, 1, '#fef08a');
  pxRect(ctx, cx - 94, baseY - 2, 188, 2, '#78350f');
  pxRect(ctx, cx - 84, baseY - 1, 168, 1, '#d97706');
  for (let px = cx - 84; px <= cx + 76; px += 16) {
    if (px > cx - 22 && px < cx + 14) continue;
    pxRect(ctx, px, baseY - 9, 10, 7, '#181024');
    pxRect(ctx, px + 2, baseY - 7, 6, 3, '#92400e');
  }

  // Layer 3: Back-Half of Chunky Beveled Tilted Golden Astrolabe Ring (behind dome!)
  drawChunkyTiltedAstrolabeArc(ctx, cx, 510, 74, 21, -0.24, Math.PI, Math.PI * 2, false);

  // Layer 4: Twin Flanking Bronze-and-Glass Observatory Turrets linked via arched sky-bridges
  for (const [tcx, side] of [
    [546, -1],
    [718, 1],
  ] as const) {
    // Short bronze arched sky-bridge linking turret -> main rotunda (like Celestia galleries!)
    const bx0 = side < 0 ? tcx + 12 : cx + 56;
    pxRect(ctx, bx0, 566, 18, 18, '#08040f');
    pxRect(ctx, bx0, 568, 18, 14, '#5c3918');
    pxRect(ctx, bx0 + 2, 571, 14, 8, '#0f172a');
    pxRect(ctx, bx0 + 2, 572, 14, 2, '#eab308');

    const tx = tcx - 16;
    pxRect(ctx, tx, 550, 32, baseY - 556, '#08040f');
    pxRect(ctx, tx + 2, 552, 28, baseY - 560, '#291c12');
    // Glowing cyan-gold glass cylinder
    pxRect(ctx, tx + 5, 558, 22, baseY - 586, '#0f172a');
    pxRect(ctx, tx + 6, 560, 20, baseY - 590, '#164e63');
    pxRect(ctx, tx + 7, 560, 3, baseY - 590, '#38bdf8');
    // Turret lower plinth
    pxRect(ctx, tx - 2, baseY - 22, 36, 16, '#08040f');
    pxRect(ctx, tx, baseY - 21, 32, 14, '#241a33');
    pxRect(ctx, tx, baseY - 21, 32, 2, '#d97706');
    // Wide 3/4 faceted bronze turret roof + golden finial
    drawAngledShingledRoof(
      ctx,
      tcx,
      552,
      40,
      10,
      20,
      { dark: '#291c12', mid: '#5c3918', light: '#92400e', rim: '#fde047', ridge: '#fef08a', rib: '#d97706' },
      { mode: 'metal', eaveShadowH: 4, seamSpacing: 7 }
    );
    pxRect(ctx, tcx - 1, 526, 2, 7, '#fde047');

    // Static brass frames inside each glass cylinder (live sand / pendulum in darkCastleLiveFx!)
    if (side < 0) {
      pxRect(ctx, tcx - 6, 568, 12, 2, '#fde047');
      pxRect(ctx, tcx - 6, 606, 12, 2, '#fde047');
      drawPixelLine(ctx, tcx - 5, 570, tcx + 5, 605, '#eab308', 1);
      drawPixelLine(ctx, tcx + 5, 570, tcx - 5, 605, '#eab308', 1);
    } else {
      pxRect(ctx, tcx - 6, 568, 12, 2, '#fde047');
      pxRect(ctx, tcx - 1, 569, 3, 3, '#d97706');
    }
  }

  // Layer 5: Half-Open Faceted Dark-Bronze Observatory Dome (ZERO smooth semicircle!)
  drawFacetedPixelDome(
    ctx,
    cx,
    538,
    130,
    42,
    { dark: '#291c12', mid: '#5c3918', light: '#92400e', rim: '#eab308', ridge: '#fde047', rib: '#b45309' },
    { openCenterW: 28, ribCount: 6, eaveShadowH: 4 }
  );
  // Twinkling stars inside open observatory slit + gilded astronomical spire peaking at y=478
  for (const [sx, sy] of [
    [cx - 7, 504],
    [cx + 6, 512],
    [cx - 4, 520],
    [cx + 8, 502],
  ]) {
    pxRect(ctx, sx, sy, 1, 1, '#fef08a');
  }
  pxRect(ctx, cx - 2, 486, 4, 24, '#08040f');
  pxRect(ctx, cx - 1, 478, 2, 30, '#eab308');
  pxRect(ctx, cx, 479, 1, 20, '#fef08a');
  pxRect(ctx, cx - 5, 488, 10, 2, '#d97706');

  // Layer 6: Mid 5-Facet Octagonal Obsidian-and-Gold Rotunda Drum (`cx - 68..cx + 68`)
  pxRect(ctx, cx - 68, 540, 136, baseY - 540, '#08040f');
  pxRect(ctx, cx - 66, 542, 22, baseY - 544, '#38294d');
  pxRect(ctx, cx - 44, 542, 22, baseY - 544, '#2d2040');
  pxRect(ctx, cx - 22, 542, 44, baseY - 544, '#241a33');
  pxRect(ctx, cx + 22, 542, 22, baseY - 544, '#1b1329');
  pxRect(ctx, cx + 44, 542, 22, baseY - 544, '#140d1e');
  for (const fx of [cx - 66, cx - 44, cx - 22, cx + 21, cx + 43, cx + 64]) {
    pxRect(ctx, fx, 542, 2, baseY - 544, fx < cx ? '#d97706' : '#92400e');
    if (fx < cx) pxRect(ctx, fx, 542, 1, baseY - 544, '#fef08a');
  }
  // Recessed clockwork gear vents on outer octagon facets
  for (const gx of [cx - 56, cx + 48]) {
    pxRect(ctx, gx, 560, 10, 18, '#08040f');
    pxRect(ctx, gx + 2, 562, 6, 14, '#78350f');
    pxRect(ctx, gx + 3, 564, 4, 10, '#eab308');
  }
  // Heavy bronze cornice overhang + 4 px eave shadow
  pxRect(ctx, cx - 72, 536, 144, 7, '#08040f');
  pxRect(ctx, cx - 70, 537, 140, 5, '#92400e');
  pxRect(ctx, cx - 70, 537, 140, 2, '#fde047');
  pxRect(ctx, cx - 68, 543, 136, 4, 'rgba(4, 2, 10, 0.74)');

  // Layer 7: Front Projecting Clock-Vault Vestibule overlapping rotunda (`cx - 42..cx + 42`)
  pxRect(ctx, cx - 42, 550, 84, baseY - 550, '#08040f');
  pxRect(ctx, cx - 40, 552, 80, baseY - 554, '#241a33');
  pxRect(ctx, cx - 40, 552, 12, baseY - 554, '#38294d');
  pxRect(ctx, cx - 44, 548, 88, 5, '#08040f');
  pxRect(ctx, cx - 43, 549, 86, 3, '#eab308');
  pxRect(ctx, cx - 42, 553, 84, 3, 'rgba(4, 2, 10, 0.72)');

  // Colossal gear-toothed celestial clockface (`cx=632, cy=584, r=30`)
  const clockCy = 584;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    pxRect(ctx, Math.round(cx + Math.cos(a) * 34) - 2, Math.round(clockCy + Math.sin(a) * 34) - 2, 4, 4, '#b45309');
  }
  drawPixelEllipse(ctx, cx, clockCy, 32, 32, '#08040f');
  drawPixelEllipse(ctx, cx, clockCy, 30, 30, '#92400e');
  drawPixelEllipse(ctx, cx, clockCy, 28, 28, '#eab308');
  drawPixelEllipse(ctx, cx, clockCy, 25, 25, '#08040f');
  drawPixelEllipse(ctx, cx, clockCy, 23, 23, '#140d1e');
  drawPixelEllipseRing(ctx, cx, clockCy, 20, 20, 1, '#b45309');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const isCard = i % 3 === 0;
    const px = Math.round(cx + Math.cos(a) * (isCard ? 16.5 : 17.5));
    const py = Math.round(clockCy + Math.sin(a) * (isCard ? 16.5 : 17.5));
    if (isCard) {
      pxRect(ctx, px - 1, py - 1, 3, 3, '#fef08a');
    } else {
      pxRect(ctx, px - 1, py - 1, 2, 2, '#facc15');
      pxRect(ctx, px - 1, py - 1, 1, 1, '#fef08a');
    }
  }

  // Integrated recessed circular golden vault portal opening straight to steps (38..40, 40)
  pxRect(ctx, cx - 17, 600, 34, baseY - 600, '#08040f');
  pxRect(ctx, cx - 15, 598, 30, 4, '#08040f');
  pxRect(ctx, cx - 15, 600, 30, baseY - 600, '#d97706');
  pxRect(ctx, cx - 13, 598, 26, 3, '#fef08a');
  pxRect(ctx, cx - 11, 603, 22, baseY - 603, '#0f0817');
  pxRect(ctx, cx - 9, 605, 18, baseY - 605, '#291c12');
  pxRect(ctx, cx - 6, 610, 12, baseY - 614, '#452b0d');
  pxRect(ctx, cx - 12, 612, 4, 3, '#eab308');
  pxRect(ctx, cx + 8, 612, 4, 3, '#eab308');
  pxRect(ctx, cx - 12, 625, 4, 3, '#eab308');
  pxRect(ctx, cx + 8, 625, 4, 3, '#eab308');
  pxRect(ctx, cx - 10, baseY - 3, 20, 3, '#facc15');
}

/** Draws all 6 monumental Dark Castle building bases onto the static background canvas. */
export function drawDarkCastleStructuresBase(ctx: CanvasRenderingContext2D): void {
  drawPortalBase(ctx);
  drawShadowCathedral(ctx);
  drawCrimsonForge(ctx);
  drawObeliskBase(ctx);
  drawBloodManor(ctx);
  drawChronoVault(ctx);
}

/**
 * Foreground 2.5D environmental framing drawn AFTER the 4 monument bases/sprites
 * so nature, lanterns, rose bushes & mooring anchor chains hug each building's shoulders.
 */
export function drawDarkCastleForegroundFraming(ctx: CanvasRenderingContext2D): void {
  // Shadow Cathedral: twin tall gothic iron lantern posts flanking front steps + corner crystals
  const catCx = 136;
  const catBaseY = 258;
  for (const [lx, scrollDir] of [
    [catCx - 32, 1],
    [catCx + 26, -1],
  ] as const) {
    drawGroundShadow(ctx, lx + 3, catBaseY + 15, 5, 2, 0.48);
    pxRect(ctx, lx + 1, catBaseY - 6, 4, 22, '#08040f');
    pxRect(ctx, lx + 2, catBaseY - 5, 2, 20, '#475569');
    pxRect(ctx, lx + 2, catBaseY - 5, 1, 20, '#94a3b8');
    pxRect(ctx, lx + (scrollDir > 0 ? 3 : -2), catBaseY - 7, 5, 2, '#cbd5e1');
    pxRect(ctx, lx, catBaseY - 10, 6, 7, '#08040f');
    pxRect(ctx, lx + 1, catBaseY - 9, 4, 5, '#7e22ce');
    pxRect(ctx, lx + 2, catBaseY - 8, 2, 3, '#f0abfc');
    pxRect(ctx, lx + 2, catBaseY - 7, 1, 1, '#ffffff');
    pxRect(ctx, lx + 1, catBaseY - 12, 4, 2, '#94a3b8');
  }
  drawAmethystCrystalCluster(ctx, 36, 250, 1.0);
  drawAmethystCrystalCluster(ctx, 228, 250, 1.0);

  // Blood Manor: lush foreground thorny crimson rose bushes hugging outer forward wing corners
  drawCrimsonRoseBush(ctx, 54, 650);
  drawCrimsonRoseBush(ctx, 290, 650);

  // Chrono Vault: 4 heavy forged-iron anchor chains & gold-rune mooring monoliths
  // Curved shoulder bands stop cleanly at the open starry dome slit (leaving sky unobstructed!)
  const cx = 632;
  drawPixelLine(ctx, cx - 48, 520, cx - 16, 514, '#5c3918', 2);
  drawPixelLine(ctx, cx + 48, 520, cx + 16, 514, '#5c3918', 2);
  drawPixelChain(ctx, 508, 546, cx - 48, 520, 5, false);
  drawPixelChain(ctx, 756, 546, cx + 48, 520, 5, false);
  drawPixelChain(ctx, 512, 620, 532, 594, 5, true);
  drawPixelChain(ctx, 752, 620, 732, 594, 5, true);
  for (const [px, py] of [
    [508, 554],
    [756, 554],
    [512, 628],
    [752, 628],
  ]) {
    drawGroundShadow(ctx, px, py + 7, 10, 4, 0.54);
    drawChainAnchorPillar(ctx, px, py);
  }
  for (const [bx, by] of [
    [cx - 48, 520],
    [cx + 48, 520],
    [532, 594],
    [732, 594],
  ]) {
    pxRect(ctx, bx - 4, by - 4, 8, 8, '#08040f');
    pxRect(ctx, bx - 3, by - 3, 6, 6, '#5c3918');
    pxRect(ctx, bx - 3, by - 3, 6, 2, '#eab308');
    pxRect(ctx, bx - 1, by - 1, 2, 2, '#fef08a');
  }
}

/** Draws all Y-sorted Dark Castle static props (braziers, spires, gargoyles, forge props, tombs). */
export function drawDarkCastleProps(ctx: CanvasRenderingContext2D): void {
  const sorted = [...DARK_CASTLE_PROPS].sort((a, b) => a.y - b.y || a.x - b.x);
  for (const p of sorted) {
    switch (p.kind) {
      case 'brazier':
        drawBrazier(ctx, p.x, p.y);
        break;
      case 'spire':
        drawRunicSpire(ctx, p.x, p.y);
        break;
      case 'tomb':
        drawTombstone(ctx, p.x, p.y);
        break;
      case 'anvil':
        drawAnvil(ctx, p.x, p.y);
        break;
      case 'coal_cart':
        drawCoalCart(ctx, p.x, p.y);
        break;
      case 'gargoyle':
        drawGargoyleStatue(ctx, p.x, p.y);
        break;
    }
  }
}
