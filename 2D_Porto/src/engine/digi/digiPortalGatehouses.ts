/**
 * 4 Unique Monumental 2.5D Walk-Under Triumphal Gatehouses for File Island (/digimon)
 * spanning the 4 straight cardinal portal avenues before each world portal:
 *  1. North (Zulfan's Town)  — Celestial Digital Observatory Triumphal Gate (Alabaster Marble & Ribbed Cerulean Glass Dome)
 *  2. South (Royal Kingdom)  — Sovereign Avalon Royal Barbican Gate (Warm Limestone, Twin Cobalt Turret Spires & Portcullis)
 *  3. West  (Dark Castle)    — Abyssal Obsidian Gothic Cathedral Gate (Charred Obsidian Spires, Curved Demon Horns & Eclipse Orb)
 *  4. East  (Sky Castle)     — Celestial Aether Winged Sky-Temple Gate (Ivory Alabaster, Upturned Jade Pagoda Eaves & 64px Pinion Wings)
 *
 * Split cleanly into two render passes:
 *  - `drawPortalAvenueGateBases(ctx)`: baked into `createDigiBackgroundCanvas` (ground aprons, inlaid floor medallions, road shadows & stepped plinth bases)
 *  - `drawPortalAvenueArchOverheads(ctx, tick, view, focus)`: rendered live in `renderDigiWorldOverheads` (tall columns/towers, vaulted arch spans, unique superstructures & live animated accents, with proximity auto-fade)
 */

/** Monument IDs in `DIGI_MONUMENTS` whose collision tiles anchor the 4 monumental gatehouses (visuals replaced cleanly by gate bases/towers). */
export const PORTAL_GATEHOUSE_REPLACED_PIER_IDS: ReadonlySet<string> = new Set([
  'pier_beacon_m1w',
  'pier_beacon_m1e',
  'pier_planter_n1w',
  'pier_planter_n1e',
  'causeway_pillar_s2w',
  'causeway_pillar_s2e',
  'west_pass_chain_w1',
  'west_pass_chain_w2',
  'east_pass_banner_e1',
  'east_pass_banner_e2',
]);

const portalArchAlphas = [1.0, 1.0, 1.0, 1.0];

function pxRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawPixelRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  color: string
): void {
  ctx.fillStyle = color;
  const r2Out = rOuter * rOuter;
  const r2In = rInner * rInner;
  const x0 = Math.floor(cx - rOuter);
  const x1 = Math.ceil(cx + rOuter);
  const y0 = Math.floor(cy - rOuter);
  const y1 = Math.ceil(cy + rOuter);
  for (let py = y0; py <= y1; py++) {
    const dy = py + 0.5 - cy;
    for (let px = x0; px <= x1; px++) {
      const dx = px + 0.5 - cx;
      const d2 = dx * dx + dy * dy;
      if (d2 <= r2Out && d2 >= r2In) {
        ctx.fillRect(px, py, 1, 1);
      }
    }
  }
}

function drawPixelDisk(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string
): void {
  drawPixelRing(ctx, cx, cy, r, -1, color);
}

function drawFlutedMarbleColumn(
  ctx: CanvasRenderingContext2D,
  x: number,
  yTop: number,
  h: number,
  outline = '#1e293b',
  light = '#ffffff',
  mid = '#e2e8f0',
  shade = '#94a3b8',
  trim = '#0284c7',
  gold = '#f59e0b'
): void {
  // Ornate Ionic Capital block (20px wide, centered on x+8)
  pxRect(ctx, x - 2, yTop, 20, 9, outline);
  pxRect(ctx, x - 1, yTop + 1, 18, 7, '#f8fafc');
  pxRect(ctx, x - 1, yTop + 1, 18, 2, light);
  pxRect(ctx, x, yTop + 4, 16, 2, trim);
  pxRect(ctx, x, yTop + 6, 16, 2, gold);
  pxRect(ctx, x - 1, yTop + 4, 1, 2, '#cbd5e1');
  pxRect(ctx, x + 16, yTop + 4, 1, 2, '#64748b');

  // Tall fluted column shaft (14px wide)
  const shaftY = yTop + 9;
  const shaftH = Math.max(8, h - 18);
  pxRect(ctx, x + 1, shaftY, 14, shaftH, outline);
  pxRect(ctx, x + 2, shaftY, 12, shaftH, mid);
  pxRect(ctx, x + 2, shaftY, 3, shaftH, light);
  pxRect(ctx, x + 5, shaftY, 1, shaftH, '#cbd5e1');
  pxRect(ctx, x + 6, shaftY, 3, shaftH, light);
  pxRect(ctx, x + 9, shaftY, 1, shaftH, shade);
  pxRect(ctx, x + 10, shaftY, 2, shaftH, '#cbd5e1');
  pxRect(ctx, x + 12, shaftY, 2, shaftH, shade);

  // Stepped classical plinth base (20px wide)
  const baseY = shaftY + shaftH;
  pxRect(ctx, x - 1, baseY, 18, 4, outline);
  pxRect(ctx, x, baseY + 1, 16, 2, '#f8fafc');
  pxRect(ctx, x - 2, baseY + 4, 20, 5, outline);
  pxRect(ctx, x - 1, baseY + 5, 18, 3, '#e2e8f0');
  pxRect(ctx, x - 1, baseY + 5, 18, 1, light);
  pxRect(ctx, x - 1, baseY + 7, 18, 1, shade);
}

function stepArchAlpha(idx: number, occluded: boolean): number {
  const target = occluded ? 0.54 : 1.0;
  if (Math.abs(portalArchAlphas[idx] - target) <= 0.01) {
    portalArchAlphas[idx] = target;
  } else {
    portalArchAlphas[idx] += (target - portalArchAlphas[idx]) * 0.22;
  }
  return portalArchAlphas[idx];
}

function isNearBox(
  focus: { px: number; py: number; fx?: number; fy?: number } | undefined,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): boolean {
  if (!focus) return false;
  const hitP = focus.px >= x0 && focus.px <= x1 && focus.py >= y0 && focus.py <= y1;
  const hitF =
    focus.fx !== undefined &&
    focus.fy !== undefined &&
    focus.fx >= x0 &&
    focus.fx <= x1 &&
    focus.fy >= y0 &&
    focus.fy <= y1;
  return hitP || hitF;
}

// ============================================================================
// PASS 1 — BAKED GROUND LAYER: Threshold Aprons, Floor Medallions & Plinth Bases
// ============================================================================

/**
 * Draws the ground-level marble/stone aprons, unique inlaid floor mosaic medallions,
 * overhead arch contact shadows, and lower plinth footings for all 4 portal gatehouses
 * inside `createDigiBackgroundCanvas` so players and Digimon walk cleanly across them.
 */
export function drawPortalAvenueGateBases(ctx: CanvasRenderingContext2D): void {
  drawNorthDigitalGateBase(ctx);
  drawSouthRoyalGateBase(ctx);
  drawWestAbyssalGateBase(ctx);
  drawEastSkywindGateBase(ctx);
}

/** 1. North Digital Observatory Gate — Alabaster Mosaic Apron & Sapphire Digivice Compass Floor Medallion (cx=808, y=134..194). */
function drawNorthDigitalGateBase(ctx: CanvasRenderingContext2D): void {
  const cx = 808;
  // Directional SE grounding contact shadow + crisp sunlit white-marble courtyard apron (x=748..868, y=134..194)
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.fillRect(754, 192, 120, 7);
  ctx.fillRect(866, 140, 7, 56);
  pxRect(ctx, 748, 134, 120, 60, '#334155');
  pxRect(ctx, 749, 135, 118, 58, '#f1f5f9');
  // Subtle marble checker tile seams (matches Image 2 grid)
  for (let gx = 768; gx < 848; gx += 16) {
    pxRect(ctx, gx, 135, 1, 58, '#cbd5e1');
  }
  for (let gy = 152; gy <= 184; gy += 16) {
    pxRect(ctx, 749, gy, 118, 1, '#cbd5e1');
  }
  // North & South cerulean-gold inlaid marble border strips
  pxRect(ctx, 766, 138, 84, 2, '#38bdf8');
  pxRect(ctx, 766, 189, 84, 2, '#f59e0b');
  pxRect(ctx, 766, 191, 84, 2, '#94a3b8');

  // Subtle translucent cast shadow beneath the overhead triumphal arch curve
  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.fillRect(766, 138, 84, 10);

  // Inlaid 8-Point Sapphire & Gold Digital Compass Rose Floor Medallion (centered at 808, 168)
  drawPixelDisk(ctx, cx, 168, 16, '#1e3a8a');
  drawPixelRing(ctx, cx, 168, 15, 11.8, '#0284c7');
  drawPixelRing(ctx, cx, 168, 12.6, 11.0, '#7dd3fc');
  drawPixelDisk(ctx, cx, 168, 11.0, '#f8fafc');
  // 4 cardinal azure beams + diagonal gold rays
  pxRect(ctx, cx - 10, 166, 20, 4, '#38bdf8');
  pxRect(ctx, cx - 2, 158, 4, 20, '#38bdf8');
  pxRect(ctx, cx - 10, 167, 20, 2, '#bae6fd');
  pxRect(ctx, cx - 1, 158, 2, 20, '#bae6fd');
  for (const [dx, dy] of [
    [-6, -6],
    [5, -6],
    [-6, 5],
    [5, 5],
  ] as const) {
    pxRect(ctx, cx + dx, 168 + dy, 2, 2, '#f59e0b');
  }
  // Golden center core
  pxRect(ctx, cx - 4, 164, 8, 8, '#b45309');
  pxRect(ctx, cx - 3, 165, 6, 6, '#fbbf24');
  pxRect(ctx, cx - 2, 166, 4, 4, '#fef08a');

  // Ground contact shadows & stepped marble plinth footing on (47,11) & (53,11)
  for (const bx of [749, 845] as const) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.fillRect(bx - 1, 190, 24, 6);
    pxRect(ctx, bx, 176, 22, 18, '#1e293b');
    pxRect(ctx, bx + 1, 177, 20, 16, '#e2e8f0');
    pxRect(ctx, bx + 2, 178, 18, 4, '#ffffff');
    pxRect(ctx, bx + 2, 189, 18, 3, '#cbd5e1');
  }
}

/** 2. South Royal Barbican Gate — Warm Limestone Apron & Crimson-Gold Sovereign Crest Floor Medallion (cx=808, y=1340..1390). */
function drawSouthRoyalGateBase(ctx: CanvasRenderingContext2D): void {
  const cx = 808;
  // Directional SE grounding contact shadow + warm dressed-limestone flagstone threshold (x=748..868, y=1340..1390)
  ctx.fillStyle = 'rgba(28, 25, 23, 0.30)';
  ctx.fillRect(754, 1388, 120, 7);
  ctx.fillRect(866, 1346, 7, 46);
  pxRect(ctx, 748, 1340, 120, 50, '#44403c');
  pxRect(ctx, 749, 1341, 118, 48, '#ede6d6');
  for (let gx = 768; gx < 848; gx += 16) {
    pxRect(ctx, gx, 1341, 1, 48, '#d6ccb8');
  }
  for (let gy = 1356; gy <= 1380; gy += 16) {
    pxRect(ctx, 749, gy, 118, 1, '#d6ccb8');
  }
  // Royal crimson carpet center runner continuity & gold-trimmed threshold steps
  pxRect(ctx, 792, 1341, 32, 48, '#991b1b');
  pxRect(ctx, 794, 1341, 28, 48, '#b91c1c');
  pxRect(ctx, 791, 1341, 2, 48, '#f59e0b');
  pxRect(ctx, 823, 1341, 2, 48, '#f59e0b');
  pxRect(ctx, 766, 1343, 84, 2, '#d97706');
  pxRect(ctx, 766, 1386, 84, 2, '#d97706');

  // Subtle vaulted portcullis shadow across the royal runner
  ctx.fillStyle = 'rgba(28, 25, 23, 0.20)';
  ctx.fillRect(766, 1344, 84, 9);

  // Inlaid Royal Shield & Golden Crossed-Lance Medallion (centered at 808, 1369)
  drawPixelDisk(ctx, cx, 1369, 15.5, '#44403c');
  drawPixelRing(ctx, cx, 1369, 14.5, 11.8, '#d97706');
  drawPixelRing(ctx, cx, 1369, 12.6, 11.2, '#fde047');
  drawPixelDisk(ctx, cx, 1369, 11.2, '#7f1d1d');
  // Golden heraldic diamond & 4 royal fleur spikes
  pxRect(ctx, cx - 7, 1368, 14, 2, '#fbbf24');
  pxRect(ctx, cx - 1, 1362, 2, 14, '#fbbf24');
  pxRect(ctx, cx - 5, 1364, 10, 10, '#b45309');
  pxRect(ctx, cx - 4, 1365, 8, 8, '#dc2626');
  pxRect(ctx, cx - 3, 1366, 6, 4, '#fde047');
  pxRect(ctx, cx - 1, 1367, 2, 2, '#ffffff');

  // Heavy limestone watchtower footing bases anchored cleanly on (47,85) & (53,85)
  for (const bx of [748, 844] as const) {
    ctx.fillStyle = 'rgba(28, 25, 23, 0.32)';
    ctx.fillRect(bx - 1, 1385, 26, 6);
    pxRect(ctx, bx, 1372, 24, 17, '#292524');
    pxRect(ctx, bx + 1, 1373, 22, 15, '#d6ccb8');
    pxRect(ctx, bx + 2, 1374, 20, 4, '#f5f0e1');
    pxRect(ctx, bx + 2, 1384, 20, 3, '#a8a29e');
  }
}

/** 3. West Abyssal Obsidian Gate — Charred Basalt Threshold & Approach Eclipse Sigil Medallion (cx=232, approach mx=267). */
function drawWestAbyssalGateBase(ctx: CanvasRenderingContext2D): void {
  const cx = 232;
  const cy = 808;
  // Directional SE grounding shadow + basalt stone threshold apron spanning x=200..292, y=768..848
  ctx.fillStyle = 'rgba(5, 2, 10, 0.38)';
  ctx.fillRect(206, 846, 92, 7);
  ctx.fillRect(290, 774, 7, 76);
  pxRect(ctx, 200, 768, 92, 80, '#09060d');
  pxRect(ctx, 202, 770, 88, 76, '#271e30');
  for (let gy = 784; gy < 846; gy += 16) {
    pxRect(ctx, 202, gy, 88, 1, '#181121');
  }
  // Glowing violet-crimson inlaid rune channels flowing right through the arch threshold
  pxRect(ctx, 203, 772, 2, 72, '#9333ea');
  pxRect(ctx, 287, 772, 2, 72, '#9333ea');
  pxRect(ctx, 205, 772, 1, 72, '#f43f5e');
  pxRect(ctx, 286, 772, 1, 72, '#f43f5e');
  pxRect(ctx, 204, cy - 3, 84, 6, '#1a1026');
  pxRect(ctx, 204, cy - 1, 84, 2, '#9333ea');

  // Deep vaulted shadow cast across the pass beneath the bridge
  ctx.fillStyle = 'rgba(5, 2, 10, 0.38)';
  ctx.fillRect(216, 770, 34, 76);

  // Inlaid Abyssal Eclipse Octagram Floor Sigil prominently placed on East approach (268, 808) — 100% unobstructed!
  const mx = 268;
  drawPixelDisk(ctx, mx, cy, 15.5, '#09060d');
  drawPixelRing(ctx, mx, cy, 14.5, 11.8, '#7e22ce');
  drawPixelRing(ctx, mx, cy, 12.6, 11.2, '#d8b4fe');
  drawPixelDisk(ctx, mx, cy, 11.2, '#1a1026');
  pxRect(ctx, mx - 10, cy - 1, 20, 2, '#a855f7');
  pxRect(ctx, mx - 1, cy - 10, 2, 20, '#a855f7');
  drawPixelRing(ctx, mx, cy, 7.2, 5.0, '#e11d48');
  drawPixelDisk(ctx, mx, cy, 4.0, '#f43f5e');
  pxRect(ctx, mx - 2, cy - 2, 4, 4, '#fda4af');

  // Ground contact shadows & buttress plinths on North (14,47) & South (14,53)
  for (const by of [750, 846] as const) {
    ctx.fillStyle = 'rgba(5, 2, 10, 0.42)';
    ctx.fillRect(cx - 17, by + 16, 34, 6);
    pxRect(ctx, cx - 16, by, 32, 19, '#09060d');
    pxRect(ctx, cx - 15, by + 1, 30, 17, '#2e2238');
    pxRect(ctx, cx - 14, by + 2, 28, 3, '#4c3b5e');
    pxRect(ctx, cx - 10, by + 14, 20, 2, '#9333ea');
  }
}

/** 4. East Celestial Aether Gate — Sunlit Alabaster Apron & Approach 8-Ray Wind-Rose Medallion (cx=1336, approach mx=1284). */
function drawEastSkywindGateBase(ctx: CanvasRenderingContext2D): void {
  const cx = 1336;
  const cy = 808;
  // Directional SE grounding shadow + bright alabaster & jade-gold apron (x=1262..1368, y=768..848)
  ctx.fillStyle = 'rgba(11, 51, 50, 0.28)';
  ctx.fillRect(1268, 846, 106, 7);
  ctx.fillRect(1366, 774, 7, 76);
  pxRect(ctx, 1262, 768, 106, 80, '#134e4a');
  pxRect(ctx, 1264, 770, 102, 76, '#f8fafc');
  for (let gy = 784; gy < 846; gy += 16) {
    pxRect(ctx, 1264, gy, 102, 1, '#cbd5e1');
  }
  // Turquoise & gold border strips + sunlit Aether ley-line runner flowing under the arch
  pxRect(ctx, 1265, 772, 2, 72, '#14b8a6');
  pxRect(ctx, 1363, 772, 2, 72, '#14b8a6');
  pxRect(ctx, 1267, 772, 1, 72, '#fbbf24');
  pxRect(ctx, 1362, 772, 1, 72, '#fbbf24');
  pxRect(ctx, 1266, cy - 3, 98, 6, '#ccfbf1');
  pxRect(ctx, 1266, cy - 1, 98, 2, '#fbbf24');

  // Cool teal skybridge shadow across the ivory flagstones beneath the bridge
  ctx.fillStyle = 'rgba(15, 76, 84, 0.16)';
  ctx.fillRect(1318, 770, 34, 76);

  // Inlaid 8-Ray Celestial Wind-Rose Floor Medallion prominently placed on West approach (1284, 808) — 100% clear of the 64px wingtip!
  const mx = 1284;
  drawPixelDisk(ctx, mx, cy, 15.5, '#0f766e');
  drawPixelRing(ctx, mx, cy, 14.5, 11.8, '#14b8a6');
  drawPixelRing(ctx, mx, cy, 12.6, 11.2, '#99f6e4');
  drawPixelDisk(ctx, mx, cy, 11.2, '#f0fdfa');
  pxRect(ctx, mx - 10, cy - 2, 20, 4, '#2dd4bf');
  pxRect(ctx, mx - 2, cy - 10, 4, 20, '#2dd4bf');
  pxRect(ctx, mx - 10, cy - 1, 20, 2, '#ccfbf1');
  pxRect(ctx, mx - 1, cy - 10, 2, 20, '#ccfbf1');
  for (const [dx, dy] of [
    [-6, -6],
    [5, -6],
    [-6, 5],
    [5, 5],
  ] as const) {
    pxRect(ctx, mx + dx, cy + dy, 2, 2, '#f59e0b');
  }
  drawPixelDisk(ctx, mx, cy, 4.5, '#d97706');
  drawPixelDisk(ctx, mx, cy, 3.2, '#fde047');
  pxRect(ctx, mx - 1, cy - 1, 2, 2, '#ffffff');

  // Ground contact shadows & ivory sky-temple plinths on North (83,47) & South (83,53)
  for (const by of [750, 846] as const) {
    ctx.fillStyle = 'rgba(15, 76, 84, 0.24)';
    ctx.fillRect(cx - 17, by + 16, 34, 6);
    pxRect(ctx, cx - 16, by, 32, 19, '#134e4a');
    pxRect(ctx, cx - 15, by + 1, 30, 17, '#f1f5f9');
    pxRect(ctx, cx - 14, by + 2, 28, 3, '#ffffff');
    pxRect(ctx, cx - 11, by + 14, 22, 2, '#14b8a6');
  }
}

// ============================================================================
// PASS 2 — LIVE OVERHEAD LAYER: Columns, Curved Vaults, Unique Crowns & Live FX
// ============================================================================

/**
 * Renders 4 Unique Monumental 2.5D Walk-Under Triumphal Gatehouses across all 4 cardinal
 * portal avenues inside `renderDigiWorldOverheads`, complete with smooth auto-fade when
 * the player or companion walks underneath.
 */
export function drawPortalAvenueArchOverheads(
  ctx: CanvasRenderingContext2D,
  tick: number,
  view: { x0: number; y0: number; x1: number; y1: number },
  focus?: { px: number; py: number; fx?: number; fy?: number }
): void {
  const pulse = Math.sin(tick * 0.08) * 0.5 + 0.5;
  const pulseOn = Math.floor(tick / 14) % 2 === 0;
  const waveShift = Math.round(Math.sin(tick * 0.14));

  // 1. NORTH — Celestial Digital Observatory Triumphal Gate (x=742..874, y=74..194)
  if (874 >= view.x0 && 742 <= view.x1 && 194 >= view.y0 && 74 <= view.y1) {
    const alpha = stepArchAlpha(0, isNearBox(focus, 760, 112, 856, 186));
    drawNorthDigitalGateOverhead(ctx, alpha, pulse, pulseOn);
  }

  // 2. SOUTH — Sovereign Avalon Royal Barbican & Twin-Turret Gate (x=742..874, y=1294..1392)
  if (874 >= view.x0 && 742 <= view.x1 && 1392 >= view.y0 && 1294 <= view.y1) {
    const alpha = stepArchAlpha(1, isNearBox(focus, 760, 1318, 856, 1388));
    drawSouthRoyalGateOverhead(ctx, alpha, pulse, pulseOn, waveShift);
  }

  // 3. WEST — Abyssal Obsidian Gothic Cathedral Gate (x=200..264, y=706..866)
  if (264 >= view.x0 && 200 <= view.x1 && 866 >= view.y0 && 706 <= view.y1) {
    const alpha = stepArchAlpha(2, isNearBox(focus, 208, 760, 256, 854));
    drawWestAbyssalGateOverhead(ctx, alpha, tick, pulse, pulseOn);
  }

  // 4. EAST — Celestial Aether Winged Sky-Temple Gate (x=1298..1374, y=706..866)
  if (1374 >= view.x0 && 1298 <= view.x1 && 866 >= view.y0 && 706 <= view.y1) {
    const alpha = stepArchAlpha(3, isNearBox(focus, 1310, 760, 1362, 854));
    drawEastSkywindGateOverhead(ctx, alpha, tick, pulse, pulseOn, waveShift);
  }
}

/**
 * 1. NORTH GATE — Celestial Digital Observatory Triumphal Gate (Alabaster Marble · Cerulean Glass Dome · Solar Gold)
 * Directly echoes the architectural craft of Image 2: tall fluted Ionic columns, curved triumphal arch,
 * spandrel medallions, dentil cornice, 4 arched blue clerestory windows, ribbed glass rotunda dome & golden cupola.
 */
function drawNorthDigitalGateOverhead(
  ctx: CanvasRenderingContext2D,
  alpha: number,
  pulse: number,
  pulseOn: boolean
): void {
  const cx = 808;
  ctx.save();
  ctx.globalAlpha = alpha;

  // 1a. Twin Tall Fluted Carrara Marble Ionic Columns anchored atop (47,11) & (53,11)
  drawFlutedMarbleColumn(ctx, 752, 142, 49);
  drawFlutedMarbleColumn(ctx, 848, 142, 49);

  // 1b. Curved Triumphal Arch Spandrel & Vaulted Span (x=748..868, y=124..144)
  const archCenterY = 179;
  const archOuterR = 54;
  const archInnerR = 51;
  for (let py = 124; py <= 144; py++) {
    const dy = archCenterY - py;
    const innerHalf = dy < archInnerR ? Math.floor(Math.sqrt(archInnerR * archInnerR - dy * dy)) : 0;
    const outerHalf = dy < archOuterR ? Math.floor(Math.sqrt(archOuterR * archOuterR - dy * dy)) : 0;
    const leftStop = Math.min(cx, cx - innerHalf);
    const rightStart = Math.max(cx, cx + innerHalf);

    pxRect(ctx, 748, py, 2, 1, '#1e293b');
    pxRect(ctx, 866, py, 2, 1, '#1e293b');
    if (leftStop > 750) {
      pxRect(ctx, 750, py, leftStop - 750, 1, py <= 127 ? '#ffffff' : '#f8fafc');
    }
    if (rightStart < 866) {
      pxRect(ctx, rightStart, py, 866 - rightStart, 1, py <= 127 ? '#ffffff' : '#f1f5f9');
    }
    if (outerHalf > 0 && outerHalf > innerHalf) {
      const rimW = Math.max(1, outerHalf - innerHalf);
      pxRect(ctx, cx - outerHalf, py, rimW, 1, '#cbd5e1');
      pxRect(ctx, cx + innerHalf, py, rimW, 1, '#94a3b8');
      pxRect(ctx, cx - innerHalf - 1, py, 1, 1, '#334155');
      pxRect(ctx, cx + innerHalf, py, 1, 1, '#334155');
    }
  }
  pxRect(ctx, 748, 143, 21, 2, '#1e293b');
  pxRect(ctx, 847, 143, 21, 2, '#1e293b');

  // Twin Round Sapphire-Gold Spandrel Medallions at left (763, 134) & right (853, 134)
  for (const mx of [763, 853] as const) {
    drawPixelDisk(ctx, mx, 134, 5.2, '#64748b');
    drawPixelDisk(ctx, mx, 134, 4.1, '#ffffff');
    drawPixelDisk(ctx, mx, 134, 2.7, '#0284c7');
    pxRect(ctx, mx - 1, 133, 2, 2, '#fbbf24');
  }

  // 1c. Horizontal Entablature Cornice, Dentil Teeth & Sky-Gold Frieze (x=744..872, y=116..125)
  pxRect(ctx, 744, 116, 128, 9, '#1e293b');
  pxRect(ctx, 746, 117, 124, 7, '#f8fafc');
  for (let dx = 747; dx <= 867; dx += 4) {
    pxRect(ctx, dx, 118, 2, 2, '#64748b');
  }
  pxRect(ctx, 746, 121, 124, 2, '#0284c7');
  pxRect(ctx, 746, 123, 124, 1, '#f59e0b');

  // Side Roof Balustrades & Golden Corner Acroteria Finials
  for (const [bx, fx] of [
    [750, 753],
    [840, 859],
  ] as const) {
    pxRect(ctx, bx, 109, 26, 8, '#1e293b');
    pxRect(ctx, bx + 1, 110, 24, 6, '#e2e8f0');
    pxRect(ctx, bx + 1, 110, 24, 2, '#ffffff');
    pxRect(ctx, bx + 2, 113, 22, 2, '#94a3b8');
    pxRect(ctx, fx, 104, 8, 6, '#1e293b');
    pxRect(ctx, fx + 1, 105, 6, 4, '#f8fafc');
    pxRect(ctx, fx + 2, 103, 4, 2, '#f59e0b');
    pxRect(ctx, fx + 3, 103, 2, 1, '#fef08a');
  }

  // 1d. Circular Marble Clerestory Drum with 4 Glowing Arched Sky-Blue Windows (x=774..842, y=102..117)
  pxRect(ctx, 774, 102, 68, 15, '#1e293b');
  pxRect(ctx, 776, 103, 64, 13, '#f1f5f9');
  pxRect(ctx, 776, 103, 18, 13, '#ffffff');
  pxRect(ctx, 824, 103, 16, 13, '#cbd5e1');
  pxRect(ctx, 776, 114, 64, 2, '#f59e0b');

  const winGlow = pulseOn ? '#7dd3fc' : '#38bdf8';
  for (const wx of [782, 796, 811, 825] as const) {
    pxRect(ctx, wx, 106, 8, 8, '#1e293b');
    pxRect(ctx, wx + 1, 105, 6, 1, '#1e293b');
    pxRect(ctx, wx + 1, 106, 6, 7, '#0369a1');
    pxRect(ctx, wx + 2, 107, 4, 5, '#0284c7');
    pxRect(ctx, wx + 2, 107, 2, 3, winGlow);
  }

  // 1e. Ribbed Cerulean-Glass Rotunda Dome (cx=808, base y=103, rx=35, ry=21 -> apex y=82)
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(cx, 103, 35, 22, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  const domeGrad = ctx.createLinearGradient(cx - 32, 84, cx + 32, 103);
  domeGrad.addColorStop(0, '#7dd3fc');
  domeGrad.addColorStop(0.38, '#38bdf8');
  domeGrad.addColorStop(0.72, '#0284c7');
  domeGrad.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.ellipse(cx, 103, 33, 20, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(224, 242, 254, 0.55)';
  ctx.beginPath();
  ctx.ellipse(cx - 12, 93, 11, 6, -0.35, Math.PI, 0);
  ctx.fill();

  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 1.6;
  for (const rx of [9, 21]) {
    ctx.beginPath();
    ctx.ellipse(cx, 103, rx, 20, 0, Math.PI, 0);
    ctx.stroke();
  }
  pxRect(ctx, cx - 1, 83, 2, 20, '#ffffff');
  pxRect(ctx, cx - 35, 101, 70, 3, '#1e293b');
  pxRect(ctx, cx - 33, 102, 66, 1, '#e0f2fe');

  // 1f. Apex Lantern Cupola & Glowing Golden Beacon Finial (y=74..83)
  pxRect(ctx, cx - 7, 77, 14, 6, '#1e293b');
  pxRect(ctx, cx - 6, 78, 12, 4, '#ffffff');
  pxRect(ctx, cx - 4, 79, 2, 2, '#0284c7');
  pxRect(ctx, cx - 1, 79, 2, 2, '#0284c7');
  pxRect(ctx, cx + 2, 79, 2, 2, '#0284c7');
  pxRect(ctx, cx - 4, 74, 8, 4, '#1e293b');
  pxRect(ctx, cx - 3, 75, 6, 2, '#f59e0b');
  pxRect(ctx, cx - 2, 74, 4, 2, pulseOn ? '#fef08a' : '#fbbf24');

  // 1g. Central Circular Sapphire-Gold Keystone Medallion overlapping cornice center (808, 121)
  drawPixelDisk(ctx, cx, 121, 6.2, '#1e293b');
  drawPixelDisk(ctx, cx, 121, 4.9, '#ffffff');
  drawPixelDisk(ctx, cx, 121, 3.3, '#0284c7');
  drawPixelDisk(ctx, cx, 121, 1.8, pulse > 0.5 ? '#fef08a' : '#fbbf24');

  ctx.restore();
}

/**
 * 2. SOUTH GATE — Sovereign Avalon Royal Barbican & Twin-Turret Gate (y=1298..1388)
 * Cleanly clears causeway_pillar_s1w/e at y=81 (py=1296..1312) while framing the South Royal Causeway
 * with limestone ashlar watchtowers, twin pointed cobalt turret cones, waving pennants, battlements & portcullis!
 */
function drawSouthRoyalGateOverhead(
  ctx: CanvasRenderingContext2D,
  alpha: number,
  pulse: number,
  pulseOn: boolean,
  waveShift: number
): void {
  const cx = 808;
  ctx.save();
  ctx.globalAlpha = alpha;

  // 2a. Twin Heavy Dressed-Limestone Watchtower Buttresses (left x=748..772, right x=844..868, y=1336..1388)
  for (const tx of [748, 844] as const) {
    pxRect(ctx, tx, 1336, 24, 52, '#292524');
    pxRect(ctx, tx + 2, 1338, 20, 48, '#e7e0cf');
    pxRect(ctx, tx + 2, 1338, 5, 48, '#f8f4ea');
    pxRect(ctx, tx + 18, 1338, 4, 48, '#bfb49d');
    for (let sy = 1344; sy <= 1378; sy += 8) {
      pxRect(ctx, tx + 2, sy, 20, 1, '#b8ac95');
    }
    // Iron-banded molded tower base plinth
    pxRect(ctx, tx - 1, 1379, 26, 9, '#292524');
    pxRect(ctx, tx + 1, 1380, 22, 7, '#d6ccb8');
    pxRect(ctx, tx + 1, 1380, 22, 2, '#f5f0e1');
    pxRect(ctx, tx + 1, 1385, 22, 2, '#8c8273');
    // Recessed Gothic arrow-slit window (upper tower)
    pxRect(ctx, tx + 10, 1341, 4, 9, '#1c1917');
    pxRect(ctx, tx + 11, 1342, 2, 7, '#38bdf8');
    // Hanging Crimson & Gold Royal Heraldic Tapestry Banner
    pxRect(ctx, tx + 6, 1353, 12, 22, '#450a0a');
    pxRect(ctx, tx + 7, 1354, 10, 19, '#b91c1c');
    pxRect(ctx, tx + 7, 1354, 10, 2, '#fbbf24');
    pxRect(ctx, tx + 9, 1358, 6, 9, '#dc2626');
    pxRect(ctx, tx + 10, 1360, 4, 4, '#fde047');
    pxRect(ctx, tx + 11, 1365, 2, 4, '#fbbf24');
    pxRect(ctx, tx + 10, 1372, 4, 3, '#e7e0cf');
  }

  // 2b. Segmental Stone Voussoir Arch Bridge & Raised Iron Portcullis (x=770..846, y=1332..1358)
  const archCenterY = 1396;
  const archOuterR = 54;
  const archInnerR = 49;
  for (let py = 1332; py <= 1358; py++) {
    const dy = archCenterY - py;
    const innerHalf = dy < archInnerR ? Math.floor(Math.sqrt(archInnerR * archInnerR - dy * dy)) : 0;
    const outerHalf = dy < archOuterR ? Math.floor(Math.sqrt(archOuterR * archOuterR - dy * dy)) : 0;
    const leftStop = Math.min(cx, cx - innerHalf);
    const rightStart = Math.max(cx, cx + innerHalf);

    if (leftStop > 770) {
      pxRect(ctx, 770, py, leftStop - 770, 1, py <= 1336 ? '#f5f0e1' : '#e7e0cf');
    }
    if (rightStart < 846) {
      pxRect(ctx, rightStart, py, 846 - rightStart, 1, py <= 1336 ? '#f5f0e1' : '#dfd7c5');
    }
    if (outerHalf > innerHalf) {
      const rimW = Math.max(1, outerHalf - innerHalf);
      const stoneAlt = Math.floor(py / 3) % 2 === 0;
      pxRect(ctx, cx - outerHalf, py, rimW, 1, stoneAlt ? '#faf7f0' : '#c7bca5');
      pxRect(ctx, cx + innerHalf, py, rimW, 1, stoneAlt ? '#d6ccb8' : '#a89d86');
      pxRect(ctx, cx - innerHalf - 1, py, 1, 1, '#292524');
      pxRect(ctx, cx + innerHalf, py, 1, 1, '#292524');
    }
  }

  // Raised Dark-Iron Portcullis Grille tucked cleanly INSIDE the curved voussoir arch throat (x=780..836)
  pxRect(ctx, 782, 1348, 52, 2, '#1c1917');
  pxRect(ctx, 779, 1352, 58, 2, '#1c1917');
  for (let gx = 782; gx <= 834; gx += 8) {
    const dist = Math.abs(gx - cx);
    const barTop = Math.max(1347, Math.round(1347 + (dist * dist) / 260));
    pxRect(ctx, gx, barTop, 2, 1356 - barTop, '#27272a');
    pxRect(ctx, gx, 1355, 2, 2, '#71717a');
  }

  // Twin Warm Glowing Wall Sconce Torches flanking inner arch shoulders
  for (const sx of [775, 837] as const) {
    pxRect(ctx, sx, 1349, 4, 6, '#292524');
    pxRect(ctx, sx + 1, 1346, 2, 4, '#f97316');
    pxRect(ctx, sx + 1, 1345 - (pulseOn ? 1 : 0), 2, 3, '#fef08a');
  }

  // 2c. Crenellated Castle Battlements & Crimson-Gold Molded Frieze (x=766..850, y=1322..1334)
  pxRect(ctx, 766, 1328, 84, 7, '#292524');
  pxRect(ctx, 768, 1329, 80, 5, '#b91c1c');
  pxRect(ctx, 768, 1329, 80, 1, '#fbbf24');
  pxRect(ctx, 768, 1333, 80, 1, '#fbbf24');
  for (let mx = 772; mx <= 838; mx += 12) {
    if (mx >= 790 && mx <= 816) continue;
    pxRect(ctx, mx, 1321, 8, 8, '#292524');
    pxRect(ctx, mx + 1, 1322, 6, 6, '#f5f0e1');
    pxRect(ctx, mx + 1, 1322, 6, 2, '#ffffff');
  }

  // 2d. Central Gilded Royal Pediment & Sovereign Crown Shield (cx=808, y=1304..1342)
  pxRect(ctx, cx - 19, 1317, 38, 17, '#292524');
  pxRect(ctx, cx - 17, 1318, 34, 15, '#f5f0e1');
  pxRect(ctx, cx - 15, 1312, 30, 7, '#292524');
  pxRect(ctx, cx - 13, 1313, 26, 6, '#e7e0cf');
  pxRect(ctx, cx - 17, 1317, 34, 2, '#d97706');
  pxRect(ctx, cx - 13, 1312, 26, 2, '#fbbf24');
  // Sculpted 3-Pronged Golden Sovereign Crown atop pediment (y=1304..1312)
  pxRect(ctx, cx - 9, 1306, 18, 7, '#451a03');
  pxRect(ctx, cx - 8, 1307, 16, 5, '#f59e0b');
  pxRect(ctx, cx - 8, 1304, 3, 4, '#fbbf24');
  pxRect(ctx, cx - 2, 1302, 4, 6, '#fde047');
  pxRect(ctx, cx + 5, 1304, 3, 4, '#fbbf24');
  pxRect(ctx, cx - 1, 1308, 2, 2, pulse > 0.5 ? '#ffffff' : '#ef4444');
  // Royal Heraldic Shield Keystone centered on arch lintel
  pxRect(ctx, cx - 9, 1322, 18, 17, '#451a03');
  pxRect(ctx, cx - 8, 1323, 16, 15, '#fbbf24');
  pxRect(ctx, cx - 6, 1325, 12, 11, '#991b1b');
  pxRect(ctx, cx - 5, 1326, 5, 5, '#1d4ed8');
  pxRect(ctx, cx, 1331, 5, 5, '#1d4ed8');
  pxRect(ctx, cx - 2, 1328, 4, 5, pulseOn ? '#fef08a' : '#f59e0b');

  // 2e. Twin Steep Royal-Cobalt Conical Turret Spires + Waving Crimson Pennants (y=1302..1336, clear of y=81!)
  for (const tcx of [760, 856] as const) {
    pxRect(ctx, tcx - 14, 1331, 28, 7, '#292524');
    pxRect(ctx, tcx - 13, 1332, 26, 5, '#f5f0e1');
    pxRect(ctx, tcx - 13, 1335, 26, 2, '#d97706');

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(tcx - 15, 1332);
    ctx.lineTo(tcx, 1305);
    ctx.lineTo(tcx + 15, 1332);
    ctx.closePath();
    ctx.fill();

    const roofGrad = ctx.createLinearGradient(tcx - 13, 1308, tcx + 13, 1331);
    roofGrad.addColorStop(0, '#60a5fa');
    roofGrad.addColorStop(0.42, '#2563eb');
    roofGrad.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = roofGrad;
    ctx.beginPath();
    ctx.moveTo(tcx - 13, 1331);
    ctx.lineTo(tcx, 1308);
    ctx.lineTo(tcx + 13, 1331);
    ctx.closePath();
    ctx.fill();

    pxRect(ctx, tcx - 1, 1309, 2, 22, '#93c5fd');
    pxRect(ctx, tcx - 13, 1329, 26, 2, '#fbbf24');
    pxRect(ctx, tcx - 2, 1318, 4, 5, '#0f172a');
    pxRect(ctx, tcx - 1, 1319, 2, 3, '#fde047');

    // Golden Spire Pole + Animated Fluttering Crimson Pennant Flag (y=1296..1309)
    pxRect(ctx, tcx - 1, 1296, 2, 12, '#fbbf24');
    pxRect(ctx, tcx - 2, 1295, 4, 2, '#fef08a');
    pxRect(ctx, tcx + 1, 1297, 7, 5, '#991b1b');
    pxRect(ctx, tcx + 1, 1298, 6, 3, '#ef4444');
    pxRect(ctx, tcx + 7, 1298 + waveShift, 5, 3, '#dc2626');
    pxRect(ctx, tcx + 2, 1299, 4, 1, '#fde047');
  }

  ctx.restore();
}

/**
 * 3. WEST GATE — Abyssal Obsidian Gothic Cathedral Gate (x=14, y=47..53 -> cx=232, cy=808)
 * Sleek 28px-wide 2.5D ribbed obsidian vault bridge with curved underpass eaves, twin Gothic spire towers,
 * soul-flame braziers, tattered banners & Demon-Horn Eclipse Crown — leaving the East approach sigil 100% visible!
 */
function drawWestAbyssalGateOverhead(
  ctx: CanvasRenderingContext2D,
  alpha: number,
  tick: number,
  pulse: number,
  pulseOn: boolean
): void {
  const cx = 232;
  const cy = 808;
  const flameH = Math.floor(tick / 6) % 2;
  ctx.save();
  ctx.globalAlpha = alpha;

  // 3a. North Gothic Buttress Spire Tower (centered at 232, y=710..768)
  drawAbyssalGothicTower(ctx, cx, 710, true, pulseOn, flameH);

  // 3b. Sleek 2.5D Vaulted Gothic Ribbed Obsidian Bridge Canopy (28px wide: x=218..246, y=760..846)
  pxRect(ctx, cx - 14, 760, 28, 86, '#09060d');
  pxRect(ctx, cx - 12, 762, 24, 82, '#1e1429');
  // 3D barrel-vault roof shading
  pxRect(ctx, cx - 10, 762, 20, 82, '#2d1e3e');
  pxRect(ctx, cx - 6, 762, 12, 82, '#3d2a54');
  pxRect(ctx, cx - 2, 762, 4, 82, '#6d538c');
  // Curved recessed gothic archway eaves hinting at the hollow pass underneath on East/West edges
  pxRect(ctx, cx + 12, 774, 3, 62, '#09060d');
  pxRect(ctx, cx + 13, 778, 2, 54, '#4c1d95');
  pxRect(ctx, cx - 15, 774, 3, 62, '#09060d');
  pxRect(ctx, cx - 15, 778, 2, 54, '#3b0764');

  // Forged Iron Transverse Flying Rib Arches
  for (const ry of [764, 778, 792, 818, 832, 844] as const) {
    pxRect(ctx, cx - 16, ry, 32, 4, '#09060d');
    pxRect(ctx, cx - 14, ry + 1, 28, 2, '#64748b');
    pxRect(ctx, cx - 8, ry + 1, 16, 2, '#a855f7');
    pxRect(ctx, cx - 2, ry + 1, 4, 2, '#e9d5ff');
  }

  // Luminous Amethyst-Violet Pointed Clerestory Gallery Arches along bridge spine
  for (const wy of [769, 823] as const) {
    pxRect(ctx, cx - 6, wy, 12, 8, '#09060d');
    pxRect(ctx, cx - 5, wy + 1, 10, 6, '#581c87');
    pxRect(ctx, cx - 3, wy + 2, 6, 4, '#a855f7');
    pxRect(ctx, cx - 1, wy + 3, 2, 2, pulseOn ? '#f5d0fe' : '#f43f5e');
  }

  // Hanging Tattered Abyssal Crimson-Violet War Banners on East Approach Shoulders
  for (const by of [766, 826] as const) {
    pxRect(ctx, cx + 14, by, 6, 15, '#09060d');
    pxRect(ctx, cx + 15, by + 1, 4, 13, '#7e22ce');
    pxRect(ctx, cx + 16, by + 2, 2, 9, '#e11d48');
    pxRect(ctx, cx + 16, by + 13, 2, 2, '#09060d');
  }

  // 3c. Central Towering Obsidian Belfry & Sweeping Curved Demon-Horn Eclipse Crown (cx=232, cy=804)
  pxRect(ctx, cx - 14, cy - 16, 28, 26, '#09060d');
  pxRect(ctx, cx - 12, cy - 14, 24, 22, '#2e1065');
  pxRect(ctx, cx - 10, cy - 12, 20, 18, '#4c1d95');
  pxRect(ctx, cx - 12, cy - 14, 24, 2, '#c084fc');
  pxRect(ctx, cx - 12, cy + 6, 24, 2, '#64748b');

  // Sweeping Tapered Obsidian & Bone-Violet Demon Horns curving outward then inward to sharp crimson tips
  for (const dir of [-1, 1] as const) {
    // Base horn flare
    pxRect(ctx, cx + (dir < 0 ? -18 : 12), cy - 12, 6, 8, '#09060d');
    pxRect(ctx, cx + (dir < 0 ? -17 : 13), cy - 11, 4, 6, '#94a3b8');
    // Mid outward curve
    pxRect(ctx, cx + (dir < 0 ? -22 : 16), cy - 19, 6, 9, '#09060d');
    pxRect(ctx, cx + (dir < 0 ? -21 : 17), cy - 18, 4, 7, '#c084fc');
    // Upper inward crescent sweep
    pxRect(ctx, cx + (dir < 0 ? -20 : 15), cy - 26, 5, 8, '#09060d');
    pxRect(ctx, cx + (dir < 0 ? -19 : 16), cy - 25, 3, 6, '#e9d5ff');
    // Razor crimson-violet crescent tips
    pxRect(ctx, cx + (dir < 0 ? -16 : 12), cy - 31, 4, 6, '#09060d');
    pxRect(ctx, cx + (dir < 0 ? -15 : 13), cy - 30, 2, 4, '#f43f5e');
  }

  // Levitating Pulsing Crimson-Amethyst Eclipse Orb cradled between the Demon Horns
  const orbY = cy - 4 + Math.round(Math.sin(tick * 0.1) * 1.2);
  drawPixelDisk(ctx, cx, orbY, 9.2, '#09060d');
  drawPixelRing(ctx, cx, orbY, 8.2, 6.0, '#a855f7');
  drawPixelDisk(ctx, cx, orbY, 6.0, '#be123c');
  drawPixelDisk(ctx, cx, orbY, 4.0, pulse > 0.5 ? '#fb7185' : '#f43f5e');
  pxRect(ctx, cx - 2, orbY - 2, 4, 3, pulseOn ? '#fef08a' : '#fda4af');
  pxRect(ctx, cx - 1, orbY - 1, 2, 1, '#ffffff');

  // 3d. South Gothic Buttress Spire Tower (foreground pier at 232, y=820..866)
  drawAbyssalGothicTower(ctx, cx, 818, false, pulseOn, flameH);

  ctx.restore();
}

function drawAbyssalGothicTower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  isNorth: boolean,
  pulseOn: boolean,
  flameH: number
): void {
  const towerH = isNorth ? 56 : 46;
  const bodyTop = yTop + 18;
  const bodyH = towerH - 18;

  ctx.fillStyle = '#09060d';
  ctx.beginPath();
  ctx.moveTo(cx - 15, bodyTop + 2);
  ctx.lineTo(cx, yTop);
  ctx.lineTo(cx + 15, bodyTop + 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2e1065';
  ctx.beginPath();
  ctx.moveTo(cx - 12, bodyTop + 1);
  ctx.lineTo(cx, yTop + 3);
  ctx.lineTo(cx + 12, bodyTop + 1);
  ctx.closePath();
  ctx.fill();

  pxRect(ctx, cx - 1, yTop + 4, 2, 15, '#c084fc');
  pxRect(ctx, cx - 1, yTop - 4, 2, 6, '#e2e8f0');
  pxRect(ctx, cx - 3, yTop - 1, 6, 2, '#f43f5e');

  pxRect(ctx, cx - 14, bodyTop, 28, bodyH, '#09060d');
  pxRect(ctx, cx - 12, bodyTop + 2, 24, bodyH - 4, '#241a2e');
  pxRect(ctx, cx - 12, bodyTop + 2, 5, bodyH - 4, '#3b2c4d');
  pxRect(ctx, cx + 8, bodyTop + 2, 4, bodyH - 4, '#140d1c');
  pxRect(ctx, cx - 15, bodyTop, 30, 4, '#09060d');
  pxRect(ctx, cx - 14, bodyTop + 1, 28, 2, '#7e22ce');

  pxRect(ctx, cx - 4, bodyTop + 7, 8, 12, '#09060d');
  pxRect(ctx, cx - 3, bodyTop + 8, 6, 10, '#7e22ce');
  pxRect(ctx, cx - 2, bodyTop + 9, 4, 8, pulseOn ? '#e879f9' : '#c084fc');
  pxRect(ctx, cx - 1, bodyTop + 10, 2, 4, '#ffffff');

  const by = bodyTop + bodyH - 11;
  pxRect(ctx, cx - 9, by + 3, 5, 4, '#1e293b');
  pxRect(ctx, cx + 4, by + 3, 5, 4, '#1e293b');
  for (const fx of [cx - 8, cx + 5] as const) {
    pxRect(ctx, fx, by - flameH, 3, 4 + flameH, '#e11d48');
    pxRect(ctx, fx + 1, by - 1 - flameH, 1, 3 + flameH, '#fef08a');
  }
}

/**
 * 4. EAST GATE — Celestial Aether Winged Sky-Temple Gate (x=83, y=47..53 -> cx=1336, cy=808)
 * Sleek 28px-wide 2.5D curved ivory-alabaster skybridge anchored between twin upturned jade-turquoise pagoda towers,
 * crowned with sweeping 64px white-and-gold Angelic Pinion Wings — leaving the West approach Wind-Rose 100% visible!
 */
function drawEastSkywindGateOverhead(
  ctx: CanvasRenderingContext2D,
  alpha: number,
  tick: number,
  pulse: number,
  pulseOn: boolean,
  waveShift: number
): void {
  const cx = 1336;
  const cy = 808;
  ctx.save();
  ctx.globalAlpha = alpha;

  // 4a. North Upturned Jade-Turquoise Pagoda Sky-Tower (centered at 1336, y=712..768)
  drawSkywindPagodaTower(ctx, cx, 712, true, pulseOn);

  // 4b. Sleek 2.5D Curved Ivory-Marble & Gold Sky-Gallery Bridge (28px wide: x=1322..1350, y=760..846)
  pxRect(ctx, cx - 14, 760, 28, 86, '#134e4a');
  pxRect(ctx, cx - 12, 762, 24, 82, '#e2e8f0');
  pxRect(ctx, cx - 10, 762, 20, 82, '#f8fafc');
  pxRect(ctx, cx - 6, 762, 12, 82, '#ccfbf1');
  pxRect(ctx, cx - 2, 762, 4, 82, '#fbbf24');
  // Recessed sky-arch portal trims on West & East edges
  pxRect(ctx, cx - 16, 774, 3, 62, '#134e4a');
  pxRect(ctx, cx - 15, 778, 2, 54, '#2dd4bf');
  pxRect(ctx, cx + 13, 774, 3, 62, '#134e4a');
  pxRect(ctx, cx + 13, 778, 2, 54, '#0d9488');

  // Sculpted Golden Cloud-Filigree Transverse Arch Ribs
  for (const ry of [764, 778, 792, 818, 832, 844] as const) {
    pxRect(ctx, cx - 16, ry, 32, 4, '#134e4a');
    pxRect(ctx, cx - 14, ry + 1, 28, 2, '#f59e0b');
    pxRect(ctx, cx - 8, ry + 1, 16, 2, '#fde047');
  }

  // Sky-Glass Arched Wind-Windows along gallery spine
  for (const wy of [769, 823] as const) {
    pxRect(ctx, cx - 6, wy, 12, 8, '#134e4a');
    pxRect(ctx, cx - 5, wy + 1, 10, 6, '#0d9488');
    pxRect(ctx, cx - 3, wy + 2, 6, 4, '#5eead4');
    pxRect(ctx, cx - 1, wy + 3, 2, 2, pulseOn ? '#ffffff' : '#fef08a');
  }

  // Flowing Animated Turquoise-Gold Silk Wind Ribbons streaming from West Approach Shoulders
  for (const by of [765, 825] as const) {
    pxRect(ctx, cx - 21, by, 6, 14, '#134e4a');
    pxRect(ctx, cx - 20, by + 1, 4, 12, '#14b8a6');
    pxRect(ctx, cx - 19, by + 2, 2, 8, '#fde047');
    pxRect(ctx, cx - 24 + waveShift, by + 9, 4, 6, '#2dd4bf');
    pxRect(ctx, cx - 23 + waveShift, by + 10, 2, 4, '#ccfbf1');
  }

  // 4c. Central Winged Aether Pavilion Crown & Sweeping 64px Sculpted Angelic Pinion Wings
  for (const dir of [-1, 1] as const) {
    pxRect(ctx, cx + (dir < 0 ? -34 : 10), cy - 15, 24, 9, '#134e4a');
    pxRect(ctx, cx + (dir < 0 ? -32 : 11), cy - 14, 21, 7, '#ffffff');
    pxRect(ctx, cx + (dir < 0 ? -32 : 11), cy - 14, 21, 2, '#fbbf24');
    pxRect(ctx, cx + (dir < 0 ? -30 : 12), cy - 10, 18, 2, '#99f6e4');

    pxRect(ctx, cx + (dir < 0 ? -29 : 10), cy - 7, 19, 7, '#134e4a');
    pxRect(ctx, cx + (dir < 0 ? -27 : 11), cy - 6, 16, 5, '#f8fafc');
    pxRect(ctx, cx + (dir < 0 ? -25 : 12), cy - 3, 13, 2, '#5eead4');

    pxRect(ctx, cx + (dir < 0 ? -22 : 10), cy - 1, 12, 6, '#134e4a');
    pxRect(ctx, cx + (dir < 0 ? -20 : 11), cy, 9, 4, '#e2e8f0');
  }

  // Central Tiered Jade-Turquoise & Gold Curved Pavilion Lantern Roof
  pxRect(ctx, cx - 13, cy - 19, 26, 28, '#134e4a');
  pxRect(ctx, cx - 11, cy - 17, 22, 24, '#f8fafc');
  pxRect(ctx, cx - 11, cy - 17, 22, 4, '#14b8a6');
  pxRect(ctx, cx - 11, cy - 14, 22, 2, '#fbbf24');
  pxRect(ctx, cx - 15, cy - 22, 30, 4, '#134e4a');
  pxRect(ctx, cx - 14, cy - 21, 28, 2, '#2dd4bf');
  pxRect(ctx, cx - 9, cy - 26, 18, 5, '#134e4a');
  pxRect(ctx, cx - 8, cy - 25, 16, 3, '#14b8a6');
  pxRect(ctx, cx - 4, cy - 31, 8, 6, '#78350f');
  pxRect(ctx, cx - 3, cy - 30, 6, 4, '#fbbf24');
  pxRect(ctx, cx - 1, cy - 33, 2, 4, '#fef08a');

  // Golden Sunburst Halo & Levitating Radiant Cyan-White Aether Crystal
  const crysY = cy - 4 + Math.round(Math.sin(tick * 0.1 + 1.4) * 1.2);
  drawPixelRing(ctx, cx, crysY, 9.0, 7.4, pulseOn ? '#fde047' : '#f59e0b');
  drawPixelDisk(ctx, cx, crysY, 7.0, '#0f766e');
  drawPixelDisk(ctx, cx, crysY, 5.4, '#14b8a6');
  drawPixelDisk(ctx, cx, crysY, 3.5, pulse > 0.5 ? '#ffffff' : '#99f6e4');
  pxRect(ctx, cx - 1, crysY - 4, 2, 8, '#ffffff');
  pxRect(ctx, cx - 4, crysY - 1, 8, 2, '#ffffff');

  // 4d. South Upturned Jade-Turquoise Pagoda Sky-Tower (foreground pier at 1336, y=818..864)
  drawSkywindPagodaTower(ctx, cx, 818, false, pulseOn);

  ctx.restore();
}

function drawSkywindPagodaTower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  isNorth: boolean,
  pulseOn: boolean
): void {
  const towerH = isNorth ? 56 : 46;
  const bodyTop = yTop + 18;
  const bodyH = towerH - 18;

  pxRect(ctx, cx - 2, yTop - 3, 4, 6, '#78350f');
  pxRect(ctx, cx - 1, yTop - 2, 2, 4, '#fef08a');
  pxRect(ctx, cx - 10, yTop + 3, 20, 6, '#134e4a');
  pxRect(ctx, cx - 9, yTop + 4, 18, 4, '#14b8a6');
  pxRect(ctx, cx - 8, yTop + 4, 16, 1, '#99f6e4');
  pxRect(ctx, cx - 17, yTop + 10, 34, 8, '#134e4a');
  pxRect(ctx, cx - 15, yTop + 11, 30, 6, '#0d9488');
  pxRect(ctx, cx - 13, yTop + 11, 26, 3, '#2dd4bf');
  pxRect(ctx, cx - 18, yTop + 9, 4, 4, '#fbbf24');
  pxRect(ctx, cx + 14, yTop + 9, 4, 4, '#fbbf24');
  pxRect(ctx, cx - 15, yTop + 16, 30, 2, '#fbbf24');

  pxRect(ctx, cx - 13, bodyTop, 26, bodyH, '#134e4a');
  pxRect(ctx, cx - 11, bodyTop + 2, 22, bodyH - 4, '#f8fafc');
  pxRect(ctx, cx - 11, bodyTop + 2, 5, bodyH - 4, '#ffffff');
  pxRect(ctx, cx + 7, bodyTop + 2, 4, bodyH - 4, '#cbd5e1');

  pxRect(ctx, cx - 4, bodyTop + 6, 8, 11, '#134e4a');
  pxRect(ctx, cx - 3, bodyTop + 7, 6, 9, '#0d9488');
  pxRect(ctx, cx - 2, bodyTop + 8, 4, 7, pulseOn ? '#ccfbf1' : '#5eead4');
  pxRect(ctx, cx - 1, bodyTop + 9, 2, 4, '#ffffff');

  pxRect(ctx, cx - 15, bodyTop + 1, 2, 6, '#f59e0b');
  pxRect(ctx, cx + 13, bodyTop + 1, 2, 6, '#f59e0b');
  pxRect(ctx, cx - 15, bodyTop + 6, 2, 2, '#99f6e4');
  pxRect(ctx, cx + 13, bodyTop + 6, 2, 2, '#99f6e4');
}
