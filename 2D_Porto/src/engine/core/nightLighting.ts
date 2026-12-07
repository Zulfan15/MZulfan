import type { TownEngine } from '../TownEngine';
import type { RenderViewBounds } from '../tiles';
import { TILE_SIZE } from '../sprites';
import { townConfig } from '../townConfig';
import { Tile, type Lamp } from '../types';
import { renderNightBuildingWindowsHelper } from './weatherAndNightFx';

export type MoonPhaseId = 'full' | 'crescent' | 'half' | 'new' | 'starlight';

export interface MoonPhaseProfile {
  id: MoonPhaseId;
  label: string;
  shortLabel: string;
  darknessAlpha: number;
  waterShimmerMult: number;
  meteorRateMult: number;
  shinyBonusMult: number;
  perkSummary: string;
}

export const MOON_PHASE_ORDER: readonly MoonPhaseId[] = [
  'full',
  'crescent',
  'half',
  'new',
  'starlight',
];

export const MOON_PHASES: Record<MoonPhaseId, MoonPhaseProfile> = {
  full: {
    id: 'full',
    label: 'Full Moon',
    shortLabel: 'FULL MOON',
    darknessAlpha: 0.54,
    waterShimmerMult: 1.35,
    meteorRateMult: 1.2,
    shinyBonusMult: 1.65,
    perkSummary: 'Bright silver moonlight · +65% Shiny · Dusk Ball 2.4×',
  },
  crescent: {
    id: 'crescent',
    label: 'Waxing Crescent',
    shortLabel: 'CRESCENT',
    darknessAlpha: 0.62,
    waterShimmerMult: 1.0,
    meteorRateMult: 1.0,
    shinyBonusMult: 1.5,
    perkSummary: 'Balanced starry night · +50% Shiny · Dusk Ball 2.4×',
  },
  half: {
    id: 'half',
    label: 'Half Moon',
    shortLabel: 'HALF MOON',
    darknessAlpha: 0.59,
    waterShimmerMult: 1.12,
    meteorRateMult: 1.1,
    shinyBonusMult: 1.5,
    perkSummary: 'Crisp indigo twilight · +50% Shiny · Dusk Ball 2.4×',
  },
  new: {
    id: 'new',
    label: 'New Moon',
    shortLabel: 'NEW MOON',
    darknessAlpha: 0.67,
    waterShimmerMult: 0.65,
    meteorRateMult: 1.35,
    shinyBonusMult: 1.6,
    perkSummary: 'Deepest night · Dark/Ghost boost · Dusk Ball 2.4×',
  },
  starlight: {
    id: 'starlight',
    label: 'Starlight Moon',
    shortLabel: 'STARLIGHT',
    darknessAlpha: 0.57,
    waterShimmerMult: 1.45,
    meteorRateMult: 2.2,
    shinyBonusMult: 1.75,
    perkSummary: '2× Shooting Stars · +75% Shiny · Dusk Ball 2.4×',
  },
};

export function isValidMoonPhase(value: string | null | undefined): value is MoonPhaseId {
  return Boolean(value && value in MOON_PHASES);
}

/**
 * Computes the synodic lunar phase from UTC date with deterministic mapping across all 5 Town Moon Phases.
 */
export function detectRealMoonPhase(date = new Date()): MoonPhaseId {
  const synodicCycle = 29.53058867;
  // Known new moon reference: 2000-01-06 18:14 UTC
  const refUtc = Date.UTC(2000, 0, 6, 18, 14, 0);
  const daysSince = (date.getTime() - refUtc) / 86400000;
  const ageDays = ((daysSince % synodicCycle) + synodicCycle) % synodicCycle;
  const phase = ageDays / synodicCycle;

  if (Math.abs(ageDays - 15) < 0.45 || Math.abs(ageDays - 29.1) < 0.45) {
    return 'starlight';
  }
  if (phase < 0.1 || phase >= 0.92) return 'new';
  if (phase < 0.32 || phase >= 0.72) return 'crescent';
  if (phase < 0.44 || phase >= 0.58) return 'half';
  return 'full';
}

export function getNextMoonPhase(current: MoonPhaseId): MoonPhaseId {
  const idx = MOON_PHASE_ORDER.indexOf(current);
  if (idx < 0) return MOON_PHASE_ORDER[0];
  return MOON_PHASE_ORDER[(idx + 1) % MOON_PHASE_ORDER.length];
}

export function getMoonPhaseProfile(phase: MoonPhaseId): MoonPhaseProfile {
  return MOON_PHASES[phase] || MOON_PHASES.crescent;
}

export interface NormalizedNightLamp {
  cutoutRadius: number;
  glazeRadius: number;
  cutoutAlpha: number;
  glazeAlpha: number;
  tintRgb: string;
  coreColor: string;
  flicker: boolean;
}

/**
 * Normalizes lamp radii and restrains additive glaze opacity so pixel art never gets buried in neon blobs.
 */
export function normalizeNightLamp(lamp: Lamp): NormalizedNightLamp {
  const cutoutRadius = Math.round(Math.max(22, Math.min(40, (lamp.radius || 44) * 0.72)));
  const glazeRadius = Math.round(cutoutRadius * 0.82);

  if (lamp.color === 'amber' || lamp.color === 'orange') {
    return {
      cutoutRadius,
      glazeRadius,
      cutoutAlpha: 0.88,
      glazeAlpha: 0.21,
      tintRgb: '255, 196, 110',
      coreColor: '#fde68a',
      flicker: true,
    };
  }
  if (lamp.color === 'gold') {
    return {
      cutoutRadius,
      glazeRadius,
      cutoutAlpha: 0.86,
      glazeAlpha: 0.19,
      tintRgb: '254, 224, 120',
      coreColor: '#fef08a',
      flicker: false,
    };
  }
  if (lamp.color === 'cyan') {
    return {
      cutoutRadius,
      glazeRadius,
      cutoutAlpha: 0.84,
      glazeAlpha: 0.18,
      tintRgb: '125, 211, 252',
      coreColor: '#e0f2fe',
      flicker: false,
    };
  }
  if (lamp.color === 'magenta' || lamp.color === 'purple') {
    return {
      cutoutRadius,
      glazeRadius,
      cutoutAlpha: 0.82,
      glazeAlpha: 0.17,
      tintRgb: '216, 180, 254',
      coreColor: '#f5d0fe',
      flicker: false,
    };
  }
  return {
    cutoutRadius,
    glazeRadius,
    cutoutAlpha: 0.86,
    glazeAlpha: 0.18,
    tintRgb: '255, 232, 152',
    coreColor: '#fef9c3',
    flicker: false,
  };
}

export interface FollowerNightLight {
  cutoutRadius: number;
  glazeRadius: number;
  cutoutAlpha: number;
  glazeAlpha: number;
  tintRgb: string;
  label: string;
}

const FIRE_SOLAR_RE =
  /(charizard|reshiram|solgaleo|groudon|hooh|ho-oh|blaziken|infernape|cinderace|charmander|torchic|cyndaquil|arcanine|volcarona|moltres|koraidon|flareon|chimchar|gougingfire)/;
const VOLT_PLASMA_RE =
  /(pikachu|zekrom|raichu|zapdos|luxray|ampharos|xurkitree|jolteon|miraidon|pichu|electivire|archaludon)/;
const STARLIGHT_AURA_RE =
  /(lunala|arceus|darkrai|gardevoir|mew|mewtwo|celebi|dialga|palkia|giratina|rayquaza|deoxys|necrozma|latias|latios|lugia|kyogre|sylveon|umbreon|espeon|togekiss|lucario|dragonite|garchomp|salamence|kyurem|eternatus)/;

/**
 * Returns type-tuned nocturnal aura light parameters for the active companion follower.
 */
export function getFollowerNightLight(
  followerId?: string | null,
  followerName?: string | null
): FollowerNightLight | null {
  const raw = `${followerId || ''} ${followerName || ''}`.trim().toLowerCase();
  if (!raw) return null;

  if (FIRE_SOLAR_RE.test(raw)) {
    return {
      cutoutRadius: 42,
      glazeRadius: 34,
      cutoutAlpha: 0.84,
      glazeAlpha: 0.2,
      tintRgb: '255, 184, 96',
      label: 'Ember Glow',
    };
  }
  if (VOLT_PLASMA_RE.test(raw)) {
    return {
      cutoutRadius: 40,
      glazeRadius: 32,
      cutoutAlpha: 0.84,
      glazeAlpha: 0.19,
      tintRgb: '254, 230, 120',
      label: 'Volt Spark',
    };
  }
  if (STARLIGHT_AURA_RE.test(raw)) {
    return {
      cutoutRadius: 38,
      glazeRadius: 30,
      cutoutAlpha: 0.8,
      glazeAlpha: 0.17,
      tintRgb: '186, 230, 253',
      label: 'Starlight Aura',
    };
  }
  return {
    cutoutRadius: 24,
    glazeRadius: 16,
    cutoutAlpha: 0.62,
    glazeAlpha: 0.08,
    tintRgb: '254, 243, 199',
    label: 'Companion Glow',
  };
}

export interface NightPortalAnchor {
  x: number;
  y: number;
  inner: string;
  mid: string;
}

export interface NightRenderContext {
  lamps: Lamp[];
  lightBounds: RenderViewBounds;
  playerPx: { x: number; y: number };
  followerPx: { x: number; y: number } | null;
  shakeX: number;
  shakeY: number;
  portals: NightPortalAnchor[];
}

let cachedLightCanvas: HTMLCanvasElement | null = null;

function getLightMaskCanvas(targetW: number, targetH: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (!cachedLightCanvas) {
    cachedLightCanvas = document.createElement('canvas');
  }
  if (cachedLightCanvas.width !== targetW || cachedLightCanvas.height !== targetH) {
    cachedLightCanvas.width = targetW;
    cachedLightCanvas.height = targetH;
  }
  return cachedLightCanvas;
}

function isInView(cx: number, cy: number, radius: number, bounds: RenderViewBounds): boolean {
  return (
    cx + radius >= bounds.minX &&
    cx - radius <= bounds.maxX &&
    cy + radius >= bounds.minY &&
    cy - radius <= bounds.maxY
  );
}

function carveSoftHole(
  lCtx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  alpha: number
): void {
  const grad = lCtx.createRadialGradient(cx, cy, 2, cx, cy, radius);
  grad.addColorStop(0, `rgba(0, 0, 0, ${alpha.toFixed(2)})`);
  grad.addColorStop(0.48, `rgba(0, 0, 0, ${(alpha * 0.52).toFixed(2)})`);
  grad.addColorStop(0.8, `rgba(0, 0, 0, ${(alpha * 0.14).toFixed(2)})`);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  lCtx.fillStyle = grad;
  lCtx.beginPath();
  lCtx.arc(cx, cy, radius, 0, Math.PI * 2);
  lCtx.fill();
}

function drawSoftGlaze(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rgb: string,
  alpha: number
): void {
  const grad = ctx.createRadialGradient(cx, cy, 1.5, cx, cy, radius);
  grad.addColorStop(0, `rgba(${rgb}, ${alpha.toFixed(2)})`);
  grad.addColorStop(0.55, `rgba(${rgb}, ${(alpha * 0.35).toFixed(2)})`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
}

function collectTownBuildingCutouts(): Array<{ x: number; y: number; r: number; alpha: number }> {
  const holes: Array<{ x: number; y: number; r: number; alpha: number }> = [];
  const buildings = townConfig.getBuildings();
  for (const b of buildings) {
    if (b.hidden) continue;
    const bType = b.subType || b.id;
    const bx = b.x * TILE_SIZE;
    const by = b.y * TILE_SIZE;
    const bw = b.w * TILE_SIZE;
    const bh = b.h * TILE_SIZE;

    if (
      bType === 'home' ||
      bType === 'house' ||
      bType === 'villa' ||
      bType === 'dev' ||
      bType === 'lab' ||
      bType === 'annex' ||
      bType === 'reception' ||
      bType === 'shop' ||
      bType === 'mart' ||
      bType === 'arcade' ||
      bType === 'office' ||
      bType === 'tower'
    ) {
      const doorCx =
        b.doorX !== undefined ? (b.doorX + 0.5) * TILE_SIZE : bx + bw / 2;
      const doorCy =
        b.doorY !== undefined ? (b.doorY + 0.5) * TILE_SIZE : by + bh - 8;
      holes.push({ x: doorCx, y: doorCy, r: 34, alpha: 0.72 });
      holes.push({ x: bx + bw / 2, y: by + Math.round(bh * 0.62), r: 30, alpha: 0.62 });
    } else if (bType === 'kiosk') {
      holes.push({ x: bx + bw / 2, y: by + bh / 2 + 4, r: 34, alpha: 0.72 });
    } else if (bType === 'garden') {
      holes.push({ x: bx + bw / 2, y: by + bh / 2, r: 34, alpha: 0.58 });
    } else if (bType === 'contest') {
      holes.push({ x: bx + bw / 2, y: by + bh / 2 - 4, r: 38, alpha: 0.72 });
    } else if (bType === 'arena') {
      holes.push({ x: bx + bw / 2, y: by + bh / 2, r: 46, alpha: 0.68 });
    }
  }

  // Glitter Lighthouse Lantern Room & Contact Patio String Lights
  holes.push({ x: 27.5 * TILE_SIZE, y: 28.25 * TILE_SIZE, r: 38, alpha: 0.8 });
  holes.push({ x: 64.5 * TILE_SIZE, y: 51.5 * TILE_SIZE, r: 44, alpha: 0.68 });
  return holes;
}

function renderMoonlitWaterShimmer(
  engine: TownEngine,
  ctx: CanvasRenderingContext2D,
  bounds: RenderViewBounds,
  shimmerMult: number
): void {
  const minTileX = Math.max(0, Math.floor(bounds.minX / TILE_SIZE));
  const maxTileX = Math.min(engine.map.w - 1, Math.ceil(bounds.maxX / TILE_SIZE));
  const minTileY = Math.max(0, Math.floor(bounds.minY / TILE_SIZE));
  const maxTileY = Math.min(engine.map.h - 1, Math.ceil(bounds.maxY / TILE_SIZE));

  ctx.save();
  for (let ty = minTileY - (minTileY % 2); ty <= maxTileY; ty += 2) {
    if (ty < 0) continue;
    for (let tx = minTileX - (minTileX % 2); tx <= maxTileX; tx += 2) {
      if (tx < 0) continue;
      if ((tx * 31 + ty * 17) % 7 !== 0) continue;
      const tile = engine.map.ground[ty * engine.map.w + tx];
      if (tile !== Tile.WATER && tile !== Tile.SHALLOW_WATER) continue;

      const phase = engine.tick * 0.045 + tx * 0.7 + ty * 1.1;
      const pulse = 0.5 + 0.5 * Math.sin(phase);
      if (pulse < 0.35) continue;

      const alpha = Math.min(0.46, (0.14 + pulse * 0.22) * shimmerMult);
      const px = tx * TILE_SIZE + 3 + Math.round(Math.sin(phase * 0.5) * 2);
      const py = ty * TILE_SIZE + 7;
      const len = pulse > 0.78 ? 6 : 4;

      ctx.fillStyle =
        (tx + ty) % 4 === 0
          ? `rgba(254, 240, 138, ${(alpha * 0.85).toFixed(2)})`
          : `rgba(224, 242, 254, ${alpha.toFixed(2)})`;
      ctx.fillRect(px, py, len, 1);
      if (pulse > 0.84) {
        ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.9).toFixed(2)})`;
        ctx.fillRect(px + 1, py - 1, 2, 1);
      }
    }
  }
  ctx.restore();
}

function renderGlitterLighthouseBeams(
  ctx: CanvasRenderingContext2D,
  tick: number,
  isCutoutMask: boolean
): void {
  const lx = 27.5 * TILE_SIZE;
  const ly = 28.25 * TILE_SIZE;
  const sweepAngle = tick * 0.018;
  const beamLen = 112;

  for (const dirMult of [0, Math.PI]) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(sweepAngle + dirMult);

    const grad = ctx.createLinearGradient(0, 0, beamLen, 0);
    if (isCutoutMask) {
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
      grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.42)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    } else {
      grad.addColorStop(0, 'rgba(254, 243, 199, 0.28)');
      grad.addColorStop(0.5, 'rgba(253, 224, 71, 0.16)');
      grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    }

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -2.5);
    ctx.lineTo(beamLen, -17);
    ctx.lineTo(beamLen, 17);
    ctx.lineTo(0, 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

/**
 * 5-pass Pokémon Gen 4/5 Subtractive Night Lighting Pipeline:
 *   Pass 1: Offscreen midnight-indigo darkness mask with `destination-out` cutouts.
 *   Pass 2: Composite lightmap mask onto main canvas at exact screen scale.
 *   Pass 3: Moonlit water shimmer on Town ocean/rivers/lakes.
 *   Pass 4: Crisp pixel-art glowing windows & landmarks.
 *   Pass 5: Restrained `'lighter'` warm glazes, crisp lamp cores, lighthouse beam & companion aura.
 */
export function renderNightAtmospherePass(
  engine: TownEngine,
  ctx: CanvasRenderingContext2D,
  opts: NightRenderContext
): void {
  const cw = engine.canvas.width;
  const ch = engine.canvas.height;
  if (cw <= 0 || ch <= 0) return;

  const moon = getMoonPhaseProfile(engine.moonPhase);
  const followerLight = opts.followerPx
    ? getFollowerNightLight(engine.activeFollower?.id, engine.activeFollower?.name)
    : null;
  const lanternX = opts.playerPx.x + 8;
  const lanternY = opts.playerPx.y + 8;

  // PASS 1: Subtractive Offscreen Lightmap
  const lw = Math.max(1, Math.ceil(cw * 0.5));
  const lh = Math.max(1, Math.ceil(ch * 0.5));
  const lightCanvas = getLightMaskCanvas(lw, lh);
  const lCtx = lightCanvas?.getContext('2d') || null;

  if (lightCanvas && lCtx) {
    const sx = lw / cw;
    const sy = lh / ch;

    lCtx.save();
    lCtx.setTransform(1, 0, 0, 1, 0, 0);
    lCtx.globalCompositeOperation = 'source-over';
    lCtx.clearRect(0, 0, lw, lh);

    lCtx.setTransform(sx, 0, 0, sy, 0, 0);
    lCtx.translate(cw / 2, ch / 2);
    lCtx.scale(engine.zoom, engine.zoom);
    lCtx.translate(-engine.cameraX + opts.shakeX, -engine.cameraY + opts.shakeY);

    const darknessAlpha =
      engine.currentScene === 'digimon'
        ? moon.darknessAlpha * 0.96
        : engine.currentScene === 'dark-castle'
          ? Math.min(0.74, moon.darknessAlpha * 1.06)
          : moon.darknessAlpha;
    const darknessRgb =
      engine.currentScene === 'digimon'
        ? '5, 11, 34'
        : engine.currentScene === 'dark-castle'
          ? '8, 6, 26'
          : '9, 17, 48';

    lCtx.fillStyle = `rgba(${darknessRgb}, ${darknessAlpha.toFixed(2)})`;
    lCtx.fillRect(0, 0, engine.map.w * TILE_SIZE, engine.map.h * TILE_SIZE);

    lCtx.globalCompositeOperation = 'destination-out';

    for (const l of opts.lamps) {
      const lx = l.x * TILE_SIZE + 8;
      const ly = l.y * TILE_SIZE + 6;
      const norm = normalizeNightLamp(l);
      if (!isInView(lx, ly, norm.cutoutRadius + 8, opts.lightBounds)) continue;
      const flickerScale = norm.flicker
        ? 1 + Math.sin(engine.tick * 0.13 + lx * 0.2) * 0.03
        : 1;
      carveSoftHole(lCtx, lx, ly, norm.cutoutRadius * flickerScale, norm.cutoutAlpha);
    }

    if (engine.currentScene === 'town') {
      const buildingCutouts = collectTownBuildingCutouts();
      for (const hole of buildingCutouts) {
        if (!isInView(hole.x, hole.y, hole.r, opts.lightBounds)) continue;
        carveSoftHole(lCtx, hole.x, hole.y, hole.r, hole.alpha);
      }
      if (isInView(27.5 * TILE_SIZE, 28.25 * TILE_SIZE, 128, opts.lightBounds)) {
        renderGlitterLighthouseBeams(lCtx, engine.tick, true);
      }
    }

    for (const p of opts.portals) {
      const pcx = (p.x + 1.5) * TILE_SIZE;
      const pcy = (p.y + 1) * TILE_SIZE;
      if (isInView(pcx, pcy, 44, opts.lightBounds)) {
        carveSoftHole(lCtx, pcx, pcy, 40, 0.85);
      }
    }

    if (engine.lanternEnabled) {
      carveSoftHole(lCtx, lanternX, lanternY, 56, 0.86);
    }

    if (opts.followerPx && followerLight) {
      carveSoftHole(
        lCtx,
        opts.followerPx.x + 8,
        opts.followerPx.y + 8,
        followerLight.cutoutRadius,
        followerLight.cutoutAlpha
      );
    }

    lCtx.restore();

    // PASS 2: Composite Offscreen Darkness Mask
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(lightCanvas, 0, 0, cw, ch);
    ctx.restore();
  } else {
    ctx.fillStyle = `rgba(9, 17, 48, ${moon.darknessAlpha.toFixed(2)})`;
    ctx.fillRect(0, 0, engine.map.w * TILE_SIZE, engine.map.h * TILE_SIZE);
  }

  // PASS 3: Moonlit Water Shimmer in Town
  if (engine.currentScene === 'town') {
    renderMoonlitWaterShimmer(engine, ctx, opts.lightBounds, moon.waterShimmerMult);
  }

  // PASS 4: Crisp Illuminated Building Windows & Landmarks
  if (engine.currentScene === 'town') {
    renderNightBuildingWindowsHelper(ctx, engine.tick);
  }

  // PASS 5: Restrained Additive Warm Glaze, Crisp Pixel Bulbs & Searchlight Shafts
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (const l of opts.lamps) {
    const lx = l.x * TILE_SIZE + 8;
    const ly = l.y * TILE_SIZE + 6;
    const norm = normalizeNightLamp(l);
    if (!isInView(lx, ly, norm.glazeRadius + 8, opts.lightBounds)) continue;

    const flickerMult = norm.flicker
      ? 0.94 + 0.06 * Math.sin(engine.tick * 0.14 + ly * 0.25)
      : 1;
    drawSoftGlaze(
      ctx,
      lx,
      ly,
      norm.glazeRadius * flickerMult,
      norm.tintRgb,
      norm.glazeAlpha * flickerMult
    );

    // Crisp 3×3 pixel glowing bulb highlight
    ctx.fillStyle = norm.coreColor;
    ctx.globalAlpha = 0.65;
    ctx.fillRect(Math.round(lx) - 1, Math.round(ly) - 3, 3, 3);
    ctx.globalAlpha = 1;
  }

  if (engine.lanternEnabled) {
    drawSoftGlaze(ctx, lanternX, lanternY + 2, 38, '255, 232, 152', 0.16);
    ctx.fillStyle = '#fef9c3';
    ctx.globalAlpha = 0.72;
    ctx.fillRect(Math.round(lanternX) + 5, Math.round(lanternY) - 1, 2, 2);
    ctx.globalAlpha = 1;
  }

  if (opts.followerPx && followerLight) {
    drawSoftGlaze(
      ctx,
      opts.followerPx.x + 8,
      opts.followerPx.y + 8,
      followerLight.glazeRadius,
      followerLight.tintRgb,
      followerLight.glazeAlpha * 0.85
    );
  }

  if (engine.currentScene === 'town' && isInView(27.5 * TILE_SIZE, 28.25 * TILE_SIZE, 128, opts.lightBounds)) {
    renderGlitterLighthouseBeams(ctx, engine.tick, false);
    const corePulse = 0.6 + 0.3 * Math.sin(engine.tick * 0.09);
    ctx.fillStyle = `rgba(254, 249, 195, ${corePulse.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(27.5 * TILE_SIZE, 28.25 * TILE_SIZE, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const p of opts.portals) {
    const pcx = (p.x + 1.5) * TILE_SIZE;
    const pcy = (p.y + 1) * TILE_SIZE;
    if (!isInView(pcx, pcy, 38, opts.lightBounds)) continue;
    const halo = ctx.createRadialGradient(pcx, pcy, 3, pcx, pcy, 34);
    halo.addColorStop(0, p.inner);
    halo.addColorStop(0.55, p.mid);
    halo.addColorStop(1, 'rgba(0, 240, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(pcx, pcy, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Clean single-pass Sunset / Golden-Hour overlay without double-compositing blobs.
 */
export function renderSunsetAtmospherePass(
  engine: TownEngine,
  ctx: CanvasRenderingContext2D,
  opts: NightRenderContext
): void {
  ctx.fillStyle =
    engine.currentScene === 'digimon'
      ? 'rgba(99, 102, 241, 0.14)'
      : 'rgba(255, 130, 48, 0.16)';
  ctx.fillRect(0, 0, engine.map.w * TILE_SIZE, engine.map.h * TILE_SIZE);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (const l of opts.lamps) {
    const lx = l.x * TILE_SIZE + 8;
    const ly = l.y * TILE_SIZE + 6;
    const norm = normalizeNightLamp(l);
    if (!isInView(lx, ly, norm.glazeRadius + 8, opts.lightBounds)) continue;
    drawSoftGlaze(ctx, lx, ly, norm.glazeRadius * 0.9, norm.tintRgb, norm.glazeAlpha * 0.72);
  }

  for (const p of opts.portals) {
    const pcx = (p.x + 1.5) * TILE_SIZE;
    const pcy = (p.y + 1) * TILE_SIZE;
    if (!isInView(pcx, pcy, 38, opts.lightBounds)) continue;
    const halo = ctx.createRadialGradient(pcx, pcy, 3, pcx, pcy, 32);
    halo.addColorStop(0, p.inner);
    halo.addColorStop(0.55, p.mid);
    halo.addColorStop(1, 'rgba(0, 240, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(pcx, pcy, 32, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
