import {
  DARK_CASTLE_BRIDGES,
  DARK_CASTLE_COLS,
  DARK_CASTLE_PROPS,
  DARK_CASTLE_ROWS,
  DARK_CASTLE_STRUCTURES,
  DarkZone,
  getDarkCastleZones,
} from '../darkCastleMap';
import type { AbyssalSealsState } from '../darkInteriorShared';
import { TILE_SIZE } from '../sprites';
import {
  drawChunkyTiltedAstrolabeArc,
  drawPixelEllipse,
  drawPixelLine,
  drawSpinningCog,
  hash2,
  pxRect,
} from './darkCastleArtHelpers';
import { getDarkCastleBuildingSprite } from './darkCastleBuildingSprites';
import {
  drawDarkCastleObeliskSpireTip,
  drawDarkCastlePortalArchTop,
} from './darkCastleStructures';

const T = TILE_SIZE;
const S = DARK_CASTLE_STRUCTURES;

export interface DarkCastleViewBounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface DarkCastleOverheadsFocus {
  px: number;
  py: number;
  boxHalfW?: number;
  boxH?: number;
  fx?: number;
  fy?: number;
}

interface NormalizedSeals {
  echoes: boolean;
  ember: boolean;
  valor: boolean;
  eternity: boolean;
  count: number;
  all: boolean;
}

function normalizeSeals(input?: AbyssalSealsState | boolean): NormalizedSeals {
  if (typeof input === 'boolean') {
    return { echoes: input, ember: input, valor: input, eternity: input, count: input ? 4 : 0, all: input };
  }
  const echoes = Boolean(input?.echoes);
  const ember = Boolean(input?.ember);
  const valor = Boolean(input?.valor);
  const eternity = Boolean(input?.eternity);
  const count = (echoes ? 1 : 0) + (ember ? 1 : 0) + (valor ? 1 : 0) + (eternity ? 1 : 0);
  return { echoes, ember, valor, eternity, count, all: count === 4 };
}

// Precompute sparse FX positions once so every animation frame runs at 60 fps
const LAVA_FX_POINTS: ReadonlyArray<{ x: number; y: number; phase: number }> = (() => {
  const pts: Array<{ x: number; y: number; phase: number }> = [];
  const zones = getDarkCastleZones();
  for (let y = 0; y < DARK_CASTLE_ROWS; y++) {
    for (let x = 0; x < DARK_CASTLE_COLS; x++) {
      if (zones[y * DARK_CASTLE_COLS + x] !== DarkZone.LAVA) continue;
      if ((x * 7 + y * 13) % 3 === 0) {
        pts.push({
          x: x * T + 4 + Math.floor(hash2(x, y, 11) * 8),
          y: y * T + 4 + Math.floor(hash2(x, y, 19) * 8),
          phase: hash2(x, y, 29) * Math.PI * 2,
        });
      }
    }
  }
  return pts;
})();

const EMBER_SOURCES: ReadonlyArray<{ x: number; y: number; phase: number }> = (() => {
  const pts: Array<{ x: number; y: number; phase: number }> = [];
  const zones = getDarkCastleZones();
  for (let y = 0; y < DARK_CASTLE_ROWS; y++) {
    for (let x = 0; x < DARK_CASTLE_COLS; x++) {
      if (zones[y * DARK_CASTLE_COLS + x] !== DarkZone.LAVA) continue;
      if ((x * 11 + y * 5) % 9 === 0) {
        pts.push({
          x: x * T + 8,
          y: y * T + 8,
          phase: hash2(x, y, 313) * 60,
        });
      }
    }
  }
  return pts;
})();

const BRAZIER_POINTS: ReadonlyArray<{ x: number; y: number; phase: number }> =
  DARK_CASTLE_PROPS.filter((p) => p.kind === 'brazier').map((p, i) => ({
    x: p.x * T + 8,
    y: p.y * T + 3,
    phase: i * 1.7,
  }));

const VOID_SPARKS: ReadonlyArray<{ x: number; y: number; phase: number; speed: number; isGlyph: boolean }> = (() => {
  const pts: Array<{ x: number; y: number; phase: number; speed: number; isGlyph: boolean }> = [];
  const zones = getDarkCastleZones();
  for (let y = 1; y < DARK_CASTLE_ROWS - 1; y++) {
    for (let x = 1; x < DARK_CASTLE_COLS - 1; x++) {
      if (zones[y * DARK_CASTLE_COLS + x] !== DarkZone.VOID) continue;
      const r = hash2(x, y, 505);
      if (r > 0.94) {
        pts.push({
          x: x * T + 6,
          y: y * T + 8,
          phase: r * Math.PI * 2,
          speed: 0.04 + hash2(x, y, 81) * 0.04,
          isGlyph: r > 0.975,
        });
      }
    }
  }
  return pts;
})();

const GRAVEYARD_WISPS: ReadonlyArray<{ x: number; y: number; phase: number }> = [
  { x: 5.5 * T, y: 47.0 * T, phase: 0.0 },
  { x: 11.5 * T, y: 47.2 * T, phase: 1.9 },
  { x: 15.0 * T, y: 46.8 * T, phase: 3.4 },
  { x: 18.2 * T, y: 47.3 * T, phase: 5.1 },
];

function inView(wx: number, wy: number, view: DarkCastleViewBounds, pad = 48): boolean {
  return wx >= view.x0 - pad && wx <= view.x1 + pad && wy >= view.y0 - pad && wy <= view.y1 + pad;
}

/**
 * Animated living layer rendered beneath player/entities on /dark-castle:
 * Progressive 4-Seal conduit & landmark awakening (0/4 -> 1/4 -> 2/4 -> 3/4 -> 4/4),
 * animated lava falls & rising embers, graveyard will-o'-wisps, occasional void lightning,
 * spinning Forge & Chrono Vault cogs, flickering braziers, portal vortex & Obelisk halo.
 */
export function renderDarkCastleLiveFx(
  ctx: CanvasRenderingContext2D,
  tick: number,
  view: DarkCastleViewBounds,
  sealsInput?: AbyssalSealsState | boolean
): void {
  const seals = normalizeSeals(sealsInput);
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // 1. Drifting Abyssal Void Sparks & Rare Distant Void Lightning Flash
  for (const sp of VOID_SPARKS) {
    if (!inView(sp.x, sp.y, view, 24)) continue;
    const pulse = Math.sin(tick * sp.speed + sp.phase);
    if (pulse < 0.1) continue;
    const driftY = Math.round(Math.sin(tick * 0.02 + sp.phase) * 3);
    ctx.globalAlpha = 0.28 + pulse * 0.45;
    pxRect(
      ctx,
      sp.x,
      sp.y + driftY,
      sp.isGlyph ? 3 : 2,
      sp.isGlyph ? 1 : 2,
      sp.isGlyph ? '#c084fc' : '#f472b6'
    );
  }
  ctx.globalAlpha = 1;
  // Occasional faint purple void-lightning arc along far NW or NE void corner
  const boltCycle = tick % 180;
  if (boltCycle >= 0 && boltCycle <= 3) {
    const bx = boltCycle % 2 === 0 ? 11 * T : 38 * T;
    ctx.globalAlpha = 0.55;
    drawPixelLine(ctx, bx, 0, bx + 6, 18, '#e879f9', 1);
    drawPixelLine(ctx, bx + 6, 18, bx - 4, 34, '#c084fc', 1);
    drawPixelLine(ctx, bx - 4, 34, bx + 3, 48, '#faf5ff', 1);
    ctx.globalAlpha = 1;
  }
  // Four sparse slow-drifting abyssal nebula wisps gliding across open void corridors
  const mistWisps: ReadonlyArray<{ x: number; y: number; rx: number; ry: number; spd: number }> = [
    { x: 6 * T, y: 28 * T, rx: 38, ry: 8, spd: 0.14 },
    { x: 41 * T, y: 28 * T, rx: 40, ry: 8, spd: -0.12 },
    { x: 10 * T, y: 2.5 * T, rx: 34, ry: 7, spd: 0.1 },
    { x: 38 * T, y: 2.5 * T, rx: 36, ry: 7, spd: -0.11 },
  ];
  for (let i = 0; i < mistWisps.length; i++) {
    const mw = mistWisps[i];
    const dx = Math.round(Math.sin(tick * 0.012 + i * 1.9) * 20);
    if (!inView(mw.x + dx, mw.y, view, 64)) continue;
    ctx.globalAlpha = 0.08 + Math.sin(tick * 0.025 + i) * 0.03;
    drawPixelEllipse(ctx, mw.x + dx, mw.y, mw.rx, mw.ry, '#6b21a8');
  }
  ctx.globalAlpha = 1;

  // 2. Animated Molten Lava Bubbles, Lava Fall Streaks & Rising Volcanic Embers
  for (const lv of LAVA_FX_POINTS) {
    if (!inView(lv.x, lv.y, view, 24)) continue;
    const cyc = (tick * 0.045 + lv.phase) % (Math.PI * 2);
    const s = Math.sin(cyc);
    if (s > 0.35) {
      const sz = s > 0.78 ? 4 : 2;
      pxRect(ctx, lv.x - Math.floor(sz / 2), lv.y - Math.floor(sz / 2), sz, sz, '#facc15');
      if (sz === 4) pxRect(ctx, lv.x - 1, lv.y - 1, 2, 2, '#fef9c3');
    } else if (s < -0.55) {
      pxRect(ctx, lv.x - 2, lv.y - 1, 4, 2, '#ea580c');
    }
  }
  // 3 animated falling magma streams + bottom steam puffs
  const lavaFalls: ReadonlyArray<{ x: number; y: number; w: number; h: number }> = [
    { x: 18 * T + 3, y: 29 * T + 4, w: 10, h: 26 },
    { x: 30 * T + 3, y: 29 * T + 4, w: 10, h: 26 },
    { x: 28 * T + 4, y: 48 * T + 12, w: 22, h: 20 },
  ];
  for (const lf of lavaFalls) {
    if (!inView(lf.x, lf.y, view, 40)) continue;
    for (let i = 0; i < 3; i++) {
      const sy = lf.y + ((Math.floor(tick * 0.9) + i * 9) % (lf.h - 4));
      const sx = lf.x + 2 + ((i * 5) % Math.max(2, lf.w - 4));
      pxRect(ctx, sx, sy, 2, 4, i % 2 === 0 ? '#fef08a' : '#fb923c');
    }
    const st = (tick * 0.4 + lf.x) % 18;
    ctx.globalAlpha = 0.25 * (1 - st / 18);
    pxRect(ctx, lf.x + Math.floor(lf.w / 2) - 4, lf.y + lf.h - 4 - Math.round(st * 0.6), 8, 4, '#fed7aa');
    ctx.globalAlpha = 1;
  }
  // Rising volcanic embers drifting upward from caldera & south fissure
  for (const em of EMBER_SOURCES) {
    if (!inView(em.x, em.y, view, 32)) continue;
    const life = (tick * 0.55 + em.phase) % 42;
    const ey = Math.round(em.y - life * 0.85);
    const ex = Math.round(em.x + Math.sin(life * 0.16 + em.phase) * 5);
    ctx.globalAlpha = Math.max(0, 0.8 * (1 - life / 42));
    pxRect(ctx, ex, ey, life < 18 ? 2 : 1, life < 18 ? 2 : 1, life < 14 ? '#fef08a' : '#f97316');
  }
  ctx.globalAlpha = 1;

  // 2b. Floating Violet Will-o'-Wisps over SW Whispering Graveyard
  for (const wp of GRAVEYARD_WISPS) {
    if (!inView(wp.x, wp.y, view, 32)) continue;
    const wx = Math.round(wp.x + Math.sin(tick * 0.03 + wp.phase) * 7);
    const wy = Math.round(wp.y + Math.cos(tick * 0.05 + wp.phase) * 4);
    ctx.globalAlpha = 0.22;
    drawPixelEllipse(ctx, wx, wy, 6, 5, '#a855f7');
    ctx.globalAlpha = 0.9;
    pxRect(ctx, wx - 1, wy - 1, 3, 3, '#e879f9');
    pxRect(ctx, wx, wy, 1, 1, '#faf5ff');
  }
  ctx.globalAlpha = 1;

  // 3. Flickering Pixel Flames & Warm Glow Halos on All Braziers
  for (const br of BRAZIER_POINTS) {
    if (!inView(br.x, br.y, view, 44)) continue;
    const flicker = Math.sin(tick * 0.25 + br.phase);
    const frame = Math.floor(tick * 0.18 + br.phase) % 3;
    ctx.globalAlpha = 0.09 + flicker * 0.02;
    drawPixelEllipse(ctx, br.x, br.y + 5, 25, 17, '#f97316');
    ctx.globalAlpha = 0.14 + flicker * 0.03;
    drawPixelEllipse(ctx, br.x, br.y + 3, 13, 9, '#fbbf24');
    ctx.globalAlpha = 1;
    const tall = frame === 1 ? 6 : frame === 2 ? 5 : 4;
    const shift = frame === 0 ? -1 : frame === 2 ? 1 : 0;
    pxRect(ctx, br.x - 3, br.y - 2, 6, 4, '#ea580c');
    pxRect(ctx, br.x - 2 + shift, br.y - tall, 4, tall, '#f97316');
    pxRect(ctx, br.x - 1 + shift, br.y - tall + 1, 2, Math.max(2, tall - 2), '#fde047');
    pxRect(ctx, br.x + shift, br.y - 2, 1, 2, '#fefce8');
  }

  // 4. North Abyssal Return Portal Swirling Vortex
  const pCx = (S.portal.x + S.portal.w / 2) * T;
  const pCy = S.portal.y * T + 38;
  if (inView(pCx, pCy, view, 80)) {
    const pPulse = Math.sin(tick * 0.08);
    ctx.globalAlpha = 0.1 + pPulse * 0.03;
    drawPixelEllipse(ctx, pCx, pCy, 38, 34, '#c026d3');
    ctx.globalAlpha = 0.16 + pPulse * 0.05;
    drawPixelEllipse(ctx, pCx, pCy, 26, 24, '#e11d48');
    ctx.globalAlpha = 1;
    for (let i = 0; i < 6; i++) {
      const ang = tick * 0.06 + (i * Math.PI) / 3;
      const rx = Math.round(pCx + Math.cos(ang) * (12 + (i % 2) * 5));
      const ry = Math.round(pCy + Math.sin(ang) * (10 + (i % 2) * 4));
      pxRect(ctx, rx - 2, ry - 2, 4, 4, i % 2 === 0 ? '#f43f5e' : '#e879f9');
      pxRect(ctx, rx - 1, ry - 1, 2, 2, '#fef08a');
    }
  }

  // 5. Shadow Cathedral: Shattered Spire Beam, Rose Window & Stair Lanterns
  const catCx = 136;
  const catCy = 174;
  if (inView(catCx, catCy, view, 110)) {
    const pulse = Math.sin(tick * 0.06) * 0.04;
    // Soft upward amethyst beam rising from the shattered spire fracture (y=62..96)
    const beamH = seals.echoes ? 34 : 24;
    ctx.globalAlpha = (seals.echoes ? 0.24 : 0.14) + pulse * 0.6;
    pxRect(ctx, catCx - 3, 96 - beamH, 6, beamH, '#a855f7');
    ctx.globalAlpha = (seals.echoes ? 0.34 : 0.20) + pulse * 0.8;
    pxRect(ctx, catCx - 1, 96 - beamH, 2, beamH, '#f5d0fe');
    if (seals.echoes) {
      ctx.globalAlpha = 0.08 + pulse * 0.5;
      drawPixelEllipse(ctx, catCx, catCy, 36, 36, '#a855f7');
      ctx.globalAlpha = 0.15 + pulse;
      drawPixelEllipse(ctx, catCx, catCy, 23, 23, '#e879f9');
      ctx.globalAlpha = 1;
      pxRect(ctx, catCx - 1, catCy - 1, 3, 3, '#faf5ff');
    } else {
      ctx.globalAlpha = 0.1 + pulse;
      drawPixelEllipse(ctx, catCx, catCy, 24, 24, '#c084fc');
      ctx.globalAlpha = 1;
    }
    const lanY = 250;
    for (const lx of [catCx - 29, catCx + 29]) {
      ctx.globalAlpha = 0.16 + Math.sin(tick * 0.19 + lx) * 0.05;
      drawPixelEllipse(ctx, lx, lanY, 10, 9, '#c084fc');
      // Soft rising spectral violet-silver flame wisps (replaces static diagonal lines)
      for (let i = 0; i < 3; i++) {
        const life = (tick * 0.42 + i * 9 + (lx % 7)) % 26;
        const wy = Math.round(lanY - 2 - life * 0.72);
        const wx = Math.round(lx + Math.sin(life * 0.25 + i * 2.1 + lx) * 2.5);
        ctx.globalAlpha = Math.max(0, 0.72 * (1 - life / 26));
        pxRect(ctx, wx, wy, life < 10 ? 2 : 1, life < 10 ? 2 : 1, i === 0 ? '#f5d0fe' : i === 1 ? '#c084fc' : '#e0f2fe');
      }
    }
    ctx.globalAlpha = 1;
  }

  // 6. Crimson Forge: Protruding East Cogwheel, Furnace Core Glow, Sight-Glasses, Slag Drip & Smoke
  const hasForgeSprite = Boolean(getDarkCastleBuildingSprite('forge'));
  if (inView(656, 200, view, 150)) {
    const forgeSpin = tick * (seals.ember ? 0.09 : 0.028);
    if (!hasForgeSprite) {
      const cogDark = seals.ember ? '#7c2d12' : '#333d4f';
      const cogRim = seals.ember ? '#fb923c' : '#94a3b8';
      drawSpinningCog(ctx, 716, 220, 8, 8, -forgeSpin * 1.25, cogDark, cogRim);
      drawSpinningCog(ctx, 758, 202, 13, 10, forgeSpin, cogDark, cogRim);
    }

    const rPulse = Math.sin(tick * 0.12) * 0.05;
    ctx.globalAlpha = (seals.ember ? 0.12 : 0.07) + rPulse * 0.5;
    drawPixelEllipse(ctx, 608, 172, seals.ember ? 44 : 36, seals.ember ? 28 : 22, '#ea580c');
    ctx.globalAlpha = (seals.ember ? 0.16 : 0.1) + rPulse;
    drawPixelEllipse(ctx, 608, 172, seals.ember ? 26 : 20, seals.ember ? 16 : 12, '#facc15');
    // Warm hearth glow breathing at half-open lower-left doorway & west spillway trough
    ctx.globalAlpha = (seals.ember ? 0.18 : 0.11) + rPulse * 0.6;
    drawPixelEllipse(ctx, 608, 266, 28, 14, '#f97316');
    ctx.globalAlpha = (seals.ember ? 0.2 : 0.13) + rPulse * 0.7;
    drawPixelEllipse(ctx, 548, 246, 15, 24, '#ea580c');
    drawPixelEllipse(ctx, 546, 264, 14, 8, '#fde047');
    ctx.globalAlpha = 1;

    if (!hasForgeSprite) {
      const pktCol = seals.ember ? '#fef9c3' : '#fde047';
      const spd = seals.ember ? 2.1 : 1.3;
      pxRect(ctx, 653 + ((tick * spd) % 20), 160, 4, 3, pktCol);
      pxRect(ctx, 657 + ((tick * spd) % 72), 240, 6, 4, pktCol);
      pxRect(ctx, 664, 203 + ((tick * spd) % 30), 3, 5, '#fef08a');
      const dripY = 224 + (Math.floor(tick * 0.85) % 32);
      pxRect(ctx, 546, dripY, 3, 5, '#fef08a');
    }
    if (seals.ember && tick % 12 < 5) {
      pxRect(ctx, 764, 202 + ((tick * 3) % 10) - 5, 2, 2, '#fef08a');
    }

    // Layered dark soot smoke plumes + rising orange-gold embers above twin smokestacks (`683, 90` & `715, 90`)
    for (const sx of [683, 715]) {
      for (let i = 0; i < 6; i++) {
        const life = (tick * 0.34 + i * 9) % 54;
        const driftX = Math.round(Math.sin(life * 0.13 + sx) * 6 + life * 0.2);
        const py = 86 - Math.round(life * 0.88);
        const sz = 5 + Math.floor(life / 9);
        const fade = Math.max(0.06, 1 - life / 54);
        ctx.globalAlpha = 0.44 * fade;
        pxRect(ctx, sx + driftX - Math.floor(sz / 2), py, sz, Math.max(3, sz - 1), '#1f2937');
        ctx.globalAlpha = 0.32 * fade;
        pxRect(ctx, sx + driftX - Math.floor(sz / 2) + 1, py, Math.max(2, sz - 2), Math.max(2, sz - 3), '#475569');
      }
      // Occasional glowing chimney embers lifting inside the soot column
      for (let e = 0; e < 2; e++) {
        const eLife = (tick * 0.72 + e * 23 + (sx === 715 ? 9 : 0)) % 46;
        if (eLife < 38) {
          const ex = sx + Math.round(Math.sin(eLife * 0.25 + sx) * 4 + eLife * 0.12);
          const ey = 85 - Math.round(eLife * 0.92);
          ctx.globalAlpha = Math.max(0.15, 0.9 * (1 - eLife / 46));
          pxRect(ctx, ex, ey, 2, 2, e % 2 === 0 ? '#fb923c' : '#fde047');
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  // 6b. Blood Manor: Warm Candlelight Lanterns & Balcony Window Glow (boosted by Seal of Valor)
  {
    const mnCx = 176;
    if (inView(mnCx, 590, view, 140)) {
      const flicker = Math.sin(tick * 0.16) * 0.04;
      for (const lx of [mnCx - 26, mnCx + 26]) {
        ctx.globalAlpha = (seals.valor ? 0.22 : 0.13) + flicker;
        drawPixelEllipse(ctx, lx, 608, 11, 9, '#f43f5e');
        drawPixelEllipse(ctx, lx, 608, 6, 5, '#fde047');
      }
      if (seals.valor) {
        ctx.globalAlpha = 0.14 + Math.sin(tick * 0.1) * 0.06;
        drawPixelEllipse(ctx, mnCx, 496, 28, 18, '#eab308');
        drawPixelEllipse(ctx, mnCx, 546, 16, 14, '#e11d48');
        drawPixelEllipse(ctx, mnCx - 34, 565, 11, 14, '#fb7185');
        drawPixelEllipse(ctx, mnCx + 34, 565, 11, 14, '#fb7185');
      }
      ctx.globalAlpha = 1;
    }
  }

  // 7. Chrono Vault: Chunky Front Tilted Astrolabe Ring, Orbiting Star Nodes, Hourglass, Pendulum & Clock Hands
  const hasVaultSprite = Boolean(getDarkCastleBuildingSprite('vault'));
  const vCx = 632;
  const vClockCy = 584;
  if (inView(vCx, 560, view, 140)) {
    if (!hasVaultSprite) {
      drawChunkyTiltedAstrolabeArc(ctx, vCx, 510, 74, 21, -0.24, 0, Math.PI, seals.eternity);
    }

    // 4 orbiting celestial star nodes gliding smoothly along the tilted astrolabe ellipse
    const orbSpd = seals.eternity ? 0.042 : 0.012;
    const cosT = Math.cos(-0.24);
    const sinT = Math.sin(-0.24);
    for (let i = 0; i < 4; i++) {
      const a = tick * orbSpd + (i * Math.PI) / 2;
      const lx = Math.cos(a) * 74;
      const ly = Math.sin(a) * 21;
      const nx = Math.round(vCx + lx * cosT - ly * sinT);
      const ny = Math.round(510 + lx * sinT + ly * cosT);
      const isFront = Math.sin(a) >= 0;
      ctx.globalAlpha = isFront ? 1 : 0.55;
      pxRect(ctx, nx - 2, ny - 2, 5, 5, '#08040f');
      pxRect(ctx, nx - 1, ny - 1, 3, 3, seals.eternity ? '#fde047' : '#d97706');
      pxRect(ctx, nx, ny, 1, 1, '#ffffff');
    }
    ctx.globalAlpha = 1;

    if (!hasVaultSprite) {
      // Soft golden magical glow inside both flanking glass towers
      const towerAura = 0.14 + Math.sin(tick * 0.08) * 0.04;
      ctx.globalAlpha = towerAura;
      drawPixelEllipse(ctx, 546, 588, 9, 18, '#fbbf24');
      ctx.globalAlpha = towerAura * 0.85;
      drawPixelEllipse(ctx, 718, 588, 9, 18, '#fde047');
      ctx.globalAlpha = 1;

      // Left glass tower (cx=546): glowing golden hourglass sand trickle
      const sandLevel = Math.floor((tick * 0.12) % 10);
      pxRect(ctx, 544, 572 + sandLevel, 5, Math.max(1, 10 - sandLevel), '#facc15');
      pxRect(ctx, 546, 582 + (tick % 18), 1, 3, '#fef08a');
      pxRect(ctx, 543, 604 - sandLevel, 7, Math.max(1, sandLevel + 1), '#eab308');

      // Right glass tower (cx=718): swinging golden pendulum + trailing glow halo
      const swing = Math.sin(tick * (seals.eternity ? 0.11 : 0.06)) * 0.3;
      const bobX = 718 + Math.sin(swing) * 28;
      const bobY = 570 + Math.cos(swing) * 28;
      ctx.globalAlpha = 0.24;
      drawPixelEllipse(ctx, Math.round(bobX), Math.round(bobY), 6, 6, '#facc15');
      ctx.globalAlpha = 1;
      drawPixelLine(ctx, 718, 570, bobX, bobY, '#eab308', 1);
      drawPixelEllipse(ctx, Math.round(bobX), Math.round(bobY), 3, 3, '#fde047');
      pxRect(ctx, Math.round(bobX), Math.round(bobY) - 1, 1, 1, '#ffffff');
    }

    if (seals.eternity) {
      ctx.globalAlpha = 0.08 + Math.sin(tick * 0.08) * 0.03;
      drawPixelEllipse(ctx, vCx, vClockCy, 42, 42, '#d97706');
      ctx.globalAlpha = 0.13 + Math.sin(tick * 0.08) * 0.04;
      drawPixelEllipse(ctx, vCx, vClockCy, 28, 28, '#fde047');
      ctx.globalAlpha = 1;
    }
    if (!hasVaultSprite) {
      const minAng = tick * (seals.eternity ? 0.032 : 0.015) - Math.PI / 2;
      const hrAng = tick * (seals.eternity ? 0.005 : 0.002) - Math.PI / 3;
      drawPixelLine(ctx, vCx, vClockCy, vCx + Math.cos(minAng) * 13, vClockCy + Math.sin(minAng) * 13, '#fde047', 1);
      drawPixelLine(ctx, vCx, vClockCy, vCx + Math.cos(hrAng) * 8, vClockCy + Math.sin(hrAng) * 8, '#f97316', 2);
      pxRect(ctx, vCx - 1, vClockCy - 1, 3, 3, '#fef08a');
    }
  }

  // 8. Traveling Energy Glints & Balanced Elemental Rail Trims (Lit Per Individual Seal!)
  const travel = (tick * 1.1) % 100;
  for (const b of DARK_CASTLE_BRIDGES) {
    if (b.y >= 38) {
      // Chrono Vault bridge golden trim (subtle dormant hint at 0/4, blazing pulse when Eternity unlocked)
      const bx = b.x * T;
      const by = b.y * T;
      const bw = b.w * T;
      const bh = b.h * T;
      if (seals.eternity) {
        ctx.globalAlpha = 0.48;
        pxRect(ctx, bx, by + 4, bw, 2, '#fde047');
        pxRect(ctx, bx, by + bh - 6, bw, 2, '#fde047');
        ctx.globalAlpha = 0.62;
        const px = bx + ((tick * 1.4) % bw);
        pxRect(ctx, px, by + Math.floor(bh / 2) - 3, 10, 6, '#fde047');
        pxRect(ctx, px + 2, by + Math.floor(bh / 2) - 1, 6, 2, '#ffffff');
        ctx.globalAlpha = 1;
      } else {
        ctx.globalAlpha = 0.24;
        pxRect(ctx, bx, by + 4, bw, 2, '#eab308');
        pxRect(ctx, bx, by + bh - 6, bw, 2, '#eab308');
        ctx.globalAlpha = 1;
      }
      continue;
    }
    const isWest = b.dir === 'h' && b.x < 20;
    const isEast = b.dir === 'h' && b.x > 25;
    const isSouth = b.dir === 'v' && b.y > 24;
    const activeColor =
      isWest && seals.echoes
        ? '#c084fc'
        : isEast && seals.ember
          ? '#fb923c'
          : isSouth && seals.valor
            ? '#f87171'
            : null;
    const dormantColor = isWest
      ? '#c084fc'
      : isEast
        ? '#fb923c'
        : isSouth
          ? '#f87171'
          : null;
    if (b.dir === 'v') {
      const bx = b.x * T;
      const by = b.y * T;
      const bw = b.w * T;
      const bh = b.h * T;
      if (activeColor) {
        ctx.globalAlpha = 0.5;
        pxRect(ctx, bx + 5, by, 2, bh, activeColor);
        pxRect(ctx, bx + bw - 7, by, 2, bh, activeColor);
        ctx.globalAlpha = 0.58;
        pxRect(ctx, bx + 11, by, bw - 22, bh, activeColor);
        ctx.globalAlpha = 1;
      } else if (dormantColor) {
        ctx.globalAlpha = 0.24;
        pxRect(ctx, bx + 5, by, 2, bh, dormantColor);
        pxRect(ctx, bx + bw - 7, by, 2, bh, dormantColor);
        ctx.globalAlpha = 1;
      }
      const cx = (b.x + b.w / 2) * T - 2;
      const py = by + (travel / 100) * bh;
      pxRect(ctx, cx, py, 4, 7, activeColor ?? 'rgba(250, 245, 255, 0.72)');
      if (activeColor) {
        pxRect(ctx, cx - 3, by + (((tick * 1.7 + 45) % 100) / 100) * bh, 10, 4, '#ffffff');
      }
    } else {
      const bx = b.x * T;
      const by = b.y * T;
      const bw = b.w * T;
      const bh = b.h * T;
      if (activeColor) {
        ctx.globalAlpha = 0.5;
        pxRect(ctx, bx, by + 4, bw, 2, activeColor);
        pxRect(ctx, bx, by + bh - 6, bw, 2, activeColor);
        ctx.globalAlpha = 0.58;
        pxRect(ctx, bx, by + 8, bw, bh - 16, activeColor);
        ctx.globalAlpha = 1;
      } else if (dormantColor) {
        ctx.globalAlpha = 0.24;
        pxRect(ctx, bx, by + 4, bw, 2, dormantColor);
        pxRect(ctx, bx, by + bh - 6, bw, 2, dormantColor);
        ctx.globalAlpha = 1;
      }
      const px = bx + (travel / 100) * bw;
      const cy = (b.y + b.h / 2) * T - 2;
      pxRect(ctx, px, cy, 7, 4, activeColor ?? 'rgba(250, 245, 255, 0.72)');
      if (activeColor) {
        pxRect(ctx, bx + (((tick * 1.7 + 45) % 100) / 100) * bw, cy - 3, 4, 10, '#ffffff');
      }
    }
  }

  // 9. Central Obsidian Obelisk Progressive 4-Seal Nodes, Beams & Awakening Halo
  const obCx = (S.obelisk.x + S.obelisk.w / 2) * T;
  const obCy = (S.obelisk.y + S.obelisk.h / 2) * T;
  if (inView(obCx, obCy, view, 110)) {
    // 4 Corner Seal Nodes positioned on the caldera ritual circle diagonals
    const nodes: ReadonlyArray<{ ok: boolean; x: number; y: number; col: string }> = [
      { ok: seals.echoes, x: obCx - 33, y: obCy - 19, col: '#c084fc' },   // NW Echoes
      { ok: seals.ember, x: obCx + 33, y: obCy - 19, col: '#fb923c' },    // NE Ember
      { ok: seals.valor, x: obCx - 33, y: obCy + 19, col: '#ef4444' },    // SW Valor
      { ok: seals.eternity, x: obCx + 33, y: obCy + 19, col: '#fde047' }, // SE Eternity
    ];
    for (let i = 0; i < nodes.length; i++) {
      const nd = nodes[i];
      if (!nd.ok) {
        // Dormant faint elemental crystal glimmer seated inside the carved stone pedestal
        ctx.globalAlpha = 0.45 + Math.sin(tick * 0.05 + i) * 0.1;
        pxRect(ctx, nd.x - 1, nd.y - 1, 2, 2, nd.col);
        ctx.globalAlpha = 1;
        continue;
      }
      // Awakened Seal: flickering upright elemental flame + conduit beam to central Obelisk
      const flameH = 6 + (Math.floor(tick * 0.22 + i) % 3);
      ctx.globalAlpha = 0.32 + Math.sin(tick * 0.1 + i) * 0.14;
      drawPixelEllipse(ctx, nd.x, nd.y - 1, 9, 7, nd.col);
      ctx.globalAlpha = 0.85;
      drawPixelLine(ctx, nd.x, nd.y, obCx, obCy, nd.col, 2);
      ctx.globalAlpha = 1;
      pxRect(ctx, nd.x - 2, nd.y - flameH + 2, 4, flameH, nd.col);
      pxRect(ctx, nd.x - 1, nd.y - flameH + 3, 2, Math.max(2, flameH - 2), '#ffffff');
    }

    const pulse = 0.2 + 0.14 * Math.sin(tick * 0.08);
    if (seals.all) {
      // 4/4 Sovereign of the Abyss: soft layered golden-violet eclipse halo + 4 orbiting star runes
      ctx.globalAlpha = 0.1 + pulse * 0.12;
      drawPixelEllipse(ctx, obCx, obCy, 50, 31, '#fbbf24');
      ctx.globalAlpha = 0.14 + pulse * 0.15;
      drawPixelEllipse(ctx, obCx, obCy, 36, 22, '#e879f9');
      ctx.globalAlpha = 1;
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2 + tick * 0.04;
        const sx = Math.round(obCx + Math.cos(ang) * 38);
        const sy = Math.round(obCy + Math.sin(ang) * 21);
        const col = i === 0 ? '#c084fc' : i === 1 ? '#fb923c' : i === 2 ? '#ef4444' : '#fde047';
        pxRect(ctx, sx - 3, sy - 3, 6, 6, col);
        pxRect(ctx, sx - 1, sy - 1, 2, 2, '#ffffff');
      }
    } else if (seals.count > 0) {
      ctx.globalAlpha = 0.18 + seals.count * 0.06 + pulse * 0.2;
      drawPixelEllipse(ctx, obCx, obCy, 28 + seals.count * 4, 16 + seals.count * 2, '#c084fc');
      ctx.globalAlpha = 1;
    } else {
      ctx.globalAlpha = 0.16 + pulse * 0.28;
      drawPixelEllipse(ctx, obCx, obCy, 26, 15, '#9333ea');
      ctx.globalAlpha = 1;
    }
  }

  ctx.restore();
}

/**
 * Permanent Abyssal twilight edge-vignette for day mode on /dark-castle:
 * Focuses darkness ONLY on the outer void edges so central islands, walkways,
 * and dark Digimon sprites stay crisp and easily readable 24/7.
 */
export function renderDarkCastleEdgeVignette(
  ctx: CanvasRenderingContext2D,
  mapW: number,
  mapH: number
): void {
  const pw = mapW * T;
  const ph = mapH * T;
  ctx.save();
  // Subtle atmospheric indigo tint strictly around outer perimeter bands
  ctx.fillStyle = 'rgba(6, 3, 18, 0.34)';
  ctx.fillRect(0, 0, pw, 22);
  ctx.fillRect(0, ph - 22, pw, 22);
  ctx.fillRect(0, 22, 22, ph - 44);
  ctx.fillRect(pw - 22, 22, 22, ph - 44);

  ctx.fillStyle = 'rgba(8, 4, 24, 0.18)';
  ctx.fillRect(22, 22, pw - 44, 26);
  ctx.fillRect(22, ph - 48, pw - 44, 26);
  ctx.fillRect(22, 48, 26, ph - 96);
  ctx.fillRect(pw - 48, 48, 26, ph - 96);

  // Soft deep-shadow corner brackets framing the floating abyss
  ctx.fillStyle = 'rgba(5, 2, 14, 0.26)';
  ctx.fillRect(0, 0, 96, 56);
  ctx.fillRect(pw - 96, 0, 96, 56);
  ctx.fillRect(0, ph - 56, 96, 56);
  ctx.fillRect(pw - 96, ph - 56, 96, 56);
  ctx.restore();
}

/**
 * 2.5D walk-behind overhead pass rendered AFTER the player & follower sprites:
 * North Abyssal Portal upper horned lintel & Central Obsidian Obelisk faceted peak.
 */
export function renderDarkCastleOverheads(
  ctx: CanvasRenderingContext2D,
  _tick: number,
  view: DarkCastleViewBounds,
  focus?: DarkCastleOverheadsFocus
): void {
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  const isBehind = (x0: number, y0: number, x1: number, y1: number): boolean => {
    if (!focus) return false;
    const hw = focus.boxHalfW ?? 12;
    const bh = focus.boxH ?? 30;
    const hit = (px: number, py: number) =>
      px + hw >= x0 && px - hw <= x1 && py >= y0 && py - bh <= y1;
    if (hit(focus.px, focus.py)) return true;
    if (focus.fx !== undefined && focus.fy !== undefined && hit(focus.fx, focus.fy)) return true;
    return false;
  };

  const px0 = S.portal.x * T;
  const py0 = S.portal.y * T;
  if (inView(px0 + 40, py0 + 16, view, 80)) {
    ctx.globalAlpha = isBehind(px0, py0 - 24, px0 + S.portal.w * T, py0 + 36) ? 0.44 : 1;
    drawDarkCastlePortalArchTop(ctx);
  }

  const ox0 = S.obelisk.x * T;
  const oy0 = S.obelisk.y * T;
  if (inView(ox0 + 24, oy0, view, 80)) {
    ctx.globalAlpha = isBehind(ox0, oy0 - 44, ox0 + S.obelisk.w * T, oy0 + 16) ? 0.44 : 1;
    drawDarkCastleObeliskSpireTip(ctx);
  }

  ctx.restore();
}
