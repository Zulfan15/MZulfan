import {
  DIGI_CELESTIA_CITADEL_WORLD_POS,
  DIGI_FROST_PALACE_WORLD_POS,
  DIGI_INFERNO_CITADEL_WORLD_POS,
  DIGI_YGGDRASIL_CANOPY_WORLD_POS,
  DIGI_ZEPHYR_CITADEL_WORLD_POS,
  drawPortalAvenueArchOverheads,
  evalYggdrasilTrunkSpineX,
  getCentralYggdrasilCanopyCanvas,
  getColossalCelestiaCitadelCanvas,
  getColossalFrostPalaceCanvas,
  getColossalInfernoCitadelCanvas,
  getColossalZephyrCitadelCanvas,
  isPointOccludedByCelestiaCitadel,
  isPointOccludedByFrostPalace,
  isPointOccludedByInfernoCitadel,
  isPointOccludedByYggdrasilCanopy,
  isPointOccludedByZephyrCitadel,
} from './digi/digiLandmarkArt';
import {
  classifyDigiLandAt,
  DIGI_COLS,
  DIGI_DARK_CASTLE_GATE,
  DIGI_HYDROLOGY,
  DIGI_KINGDOM_GATE,
  DIGI_MONUMENTS,
  DIGI_PLAZA_CONSOLE,
  DIGI_RETURN_GATE,
  DIGI_ROWS,
  DIGI_SECRET_WARP_CIRCLES,
  DIGI_SKY_CASTLE_GATE,
  DIGI_YGGDRASIL,
  DIGI_ZONES,
  type DigiMonumentSpec,
} from './digiMap';
import { isCitadelSealUnlocked } from './digi/digiCitadelSeals';
import { TILE_SIZE } from './sprites';

export interface DigiLiveViewBounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface DigiOverheadsFocus {
  px: number;
  py: number;
  boxHalfW?: number;
  boxH?: number;
  fx?: number;
  fy?: number;
}

interface HydrologyFxPoint {
  wx: number;
  wy: number;
  idx: number;
}

interface SurfFxPoint {
  wx: number;
  wy: number;
  dir: 'N' | 'S' | 'W' | 'E';
  phase: number;
}

const BRIDGE_CONDUIT_GLINTS: ReadonlyArray<{
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  col: string;
  speed: number;
  offset: number;
}> = [
  { x0: 40.5, y0: 40.5, x1: 50.5, y1: 50.5, col: '#fb923c', speed: 0.008, offset: 0.0 },
  { x0: 60.5, y0: 40.5, x1: 50.5, y1: 50.5, col: '#38bdf8', speed: 0.008, offset: 0.25 },
  { x0: 40.5, y0: 60.5, x1: 50.5, y1: 50.5, col: '#67e8f9', speed: 0.008, offset: 0.5 },
  { x0: 60.5, y0: 60.5, x1: 50.5, y1: 50.5, col: '#fde047', speed: 0.008, offset: 0.75 },
  { x0: 50.5, y0: 9.0, x1: 50.5, y1: 42.0, col: '#38bdf8', speed: 0.006, offset: 0.12 },
  { x0: 50.5, y0: 90.0, x1: 50.5, y1: 58.0, col: '#fde047', speed: 0.006, offset: 0.44 },
  { x0: 10.0, y0: 50.5, x1: 40.0, y1: 50.5, col: '#fb923c', speed: 0.006, offset: 0.22 },
  { x0: 90.0, y0: 50.5, x1: 60.0, y1: 50.5, col: '#7dd3fc', speed: 0.006, offset: 0.68 },
];

function precomputeHydrologyPoints(
  tiles: ReadonlySet<string>,
  stride: number
): HydrologyFxPoint[] {
  const pts: HydrologyFxPoint[] = [];
  let idx = 0;
  for (const key of tiles) {
    idx++;
    if (stride > 1 && idx % stride !== 0) continue;
    const [xs, ys] = key.split(',');
    pts.push({
      wx: Number(xs) * TILE_SIZE + 8,
      wy: Number(ys) * TILE_SIZE + 8,
      idx,
    });
  }
  return pts;
}

function precomputeOceanAndSurfPoints(): {
  surf: SurfFxPoint[];
  oceanGlints: HydrologyFxPoint[];
} {
  const surf: SurfFxPoint[] = [];
  const oceanGlints: HydrologyFxPoint[] = [];
  let coastCount = 0;
  let seaCount = 0;

  for (let y = 1; y < DIGI_ROWS - 1; y++) {
    for (let x = 1; x < DIGI_COLS - 1; x++) {
      if (classifyDigiLandAt(x, y)) continue;
      const landN = classifyDigiLandAt(x, y - 1) !== null;
      const landS = classifyDigiLandAt(x, y + 1) !== null;
      const landW = classifyDigiLandAt(x - 1, y) !== null;
      const landE = classifyDigiLandAt(x + 1, y) !== null;

      if (landN || landS || landW || landE) {
        coastCount++;
        if (coastCount % 3 === 0) {
          surf.push({
            wx: x * TILE_SIZE,
            wy: y * TILE_SIZE,
            dir: landN ? 'N' : landS ? 'S' : landW ? 'W' : 'E',
            phase: (x * 0.7 + y * 1.1) % (Math.PI * 2),
          });
        }
      } else {
        seaCount++;
        if (((x * 19 + y * 31) % 25) === 0) {
          oceanGlints.push({
            wx: x * TILE_SIZE + 4,
            wy: y * TILE_SIZE + 6,
            idx: seaCount,
          });
        }
      }
    }
  }
  return { surf, oceanGlints };
}

const MIRROR_LAKE_FX_POINTS: ReadonlyArray<HydrologyFxPoint> = precomputeHydrologyPoints(
  DIGI_HYDROLOGY.mirrorLakeTiles,
  5
);
const LOTUS_RIVER_FX_POINTS: ReadonlyArray<HydrologyFxPoint> = precomputeHydrologyPoints(
  DIGI_HYDROLOGY.lotusRiverTiles,
  4
);
const PLASMA_FX_POINTS: ReadonlyArray<HydrologyFxPoint> = precomputeHydrologyPoints(
  DIGI_HYDROLOGY.plasmaMoatTiles,
  5
);
const LAVA_FX_POINTS: ReadonlyArray<HydrologyFxPoint> = precomputeHydrologyPoints(
  DIGI_HYDROLOGY.lavaTiles,
  4
);
const LAVA_WATERFALL_POINTS: ReadonlyArray<HydrologyFxPoint> = precomputeHydrologyPoints(
  DIGI_HYDROLOGY.lavaWaterfalls,
  1
);
const FROZEN_POND_FX_POINTS: ReadonlyArray<HydrologyFxPoint> = precomputeHydrologyPoints(
  DIGI_HYDROLOGY.frozenLakeTiles,
  1
);
const FROST_WATERFALL_POINTS: ReadonlyArray<HydrologyFxPoint> = precomputeHydrologyPoints(
  DIGI_HYDROLOGY.frostWaterfalls,
  1
);
const FOREST_WATERFALL_POINTS: ReadonlyArray<HydrologyFxPoint> = precomputeHydrologyPoints(
  DIGI_HYDROLOGY.forestWaterfalls,
  1
);
const { surf: COAST_SURF_POINTS, oceanGlints: OCEAN_GLINT_POINTS } = precomputeOceanAndSurfPoints();

let yggdrasilPulseTicks = 0;
let yggdrasilPulseColor = '#fde047';

export function triggerYggdrasilRootPulse(color = '#fde047'): void {
  yggdrasilPulseTicks = 70;
  yggdrasilPulseColor = color;
}

function inView(px: number, py: number, pad: number, v: DigiLiveViewBounds): boolean {
  return px >= v.x0 - pad && px <= v.x1 + pad && py >= v.y0 - pad && py <= v.y1 + pad;
}

function renderRotatingWindmillSails(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  angle: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  const sailW = Math.max(6, Math.round(radius * 0.28));
  const sailLen = Math.max(12, Math.round(radius * 0.72));
  const innerOffset = Math.max(5, Math.round(radius * 0.24));

  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);
    // Golden-oak spar arm
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-1, 0, 3, radius);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, 1, 1, radius - 2);
    // Crisp white & seafoam lattice sail canvas
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(2, innerOffset - 1, sailW + 2, sailLen + 2);
    ctx.fillStyle = 'rgba(248, 250, 252, 0.94)';
    ctx.fillRect(3, innerOffset, sailW, sailLen);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(3, innerOffset, sailW, 2);
    ctx.fillRect(3, innerOffset + sailLen - 2, sailW, 2);
    ctx.fillStyle = '#94a3b8';
    for (let r = innerOffset + 4; r < innerOffset + sailLen - 2; r += 5) {
      ctx.fillRect(3, r, sailW, 1);
    }
    ctx.restore();
  }

  // Gilded central wind-boss cap
  ctx.fillStyle = '#134e4a';
  ctx.fillRect(-4, -4, 8, 8);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-3, -3, 6, 6);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(-1, -1, 2, 2);

  ctx.restore();
}

function renderRotatingBrassGear(
  ctx: CanvasRenderingContext2D,
  m: DigiMonumentSpec,
  tick: number
): void {
  const w = m.w * TILE_SIZE;
  const h = m.h * TILE_SIZE;
  const cx = m.x * TILE_SIZE + w / 2;
  const cy = m.y * TILE_SIZE + h / 2;
  const rOuter = Math.min(w, h) * 0.44;
  const rInner = rOuter * 0.72;
  const angle = tick * 0.024 * (m.w >= 4 ? 1 : -1.35);

  ctx.save();
  ctx.translate(cx, cy);

  // Recessed steel housing covers the static gear bake underneath cleanly
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(0, 0, rOuter + 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(angle);

  // Rotating brass cog teeth
  ctx.fillStyle = '#d97706';
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI * 2) / 10;
    const tx = Math.cos(a) * (rOuter - 1);
    const ty = Math.sin(a) * (rOuter - 1);
    ctx.fillRect(Math.round(tx - 3), Math.round(ty - 3), 6, 6);
  }

  // Rim & face
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.arc(0, 0, rOuter - 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(0, 0, rOuter - 5, 0, Math.PI * 2);
  ctx.fill();

  // Inner hub & rotating spokes
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(0, 0, rInner * 0.55, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#92400e';
  const spokeLen = Math.round((rInner - 3) * 2);
  const spokeHalf = Math.round(rInner - 3);
  ctx.fillRect(-spokeHalf, -2, spokeLen, 4);
  ctx.fillRect(-2, -spokeHalf, 4, spokeLen);

  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(-4, -4, 8, 8);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(-2, -2, 4, 4);

  ctx.restore();
}

function renderWaterfallCascade(
  ctx: CanvasRenderingContext2D,
  pts: ReadonlyArray<HydrologyFxPoint>,
  tick: number,
  view: DigiLiveViewBounds,
  streakCol: string,
  splashCol: string,
  speed: number
): void {
  for (const pt of pts) {
    if (!inView(pt.wx, pt.wy, 20, view)) continue;
    const tx = pt.wx - 8;
    const ty = pt.wy - 8;
    const dropA = Math.floor((tick * speed + pt.idx * 5) % 12);
    const dropB = Math.floor((tick * speed + pt.idx * 5 + 6) % 12);
    ctx.fillStyle = streakCol;
    ctx.fillRect(tx + 4, ty + dropA, 2, 4);
    ctx.fillRect(tx + 10, ty + dropB, 2, 4);
    // Churning foam crest at bottom plunge edge
    const foamShift = Math.floor(tick / 6 + pt.idx) % 2;
    ctx.fillStyle = splashCol;
    ctx.fillRect(tx + 2 + foamShift, ty + 13, 11, 2);
  }
}

function renderOceanAndHydrologyFx(
  ctx: CanvasRenderingContext2D,
  tick: number,
  view: DigiLiveViewBounds
): void {
  // Balanced, biome-tinted open-sea sparkles across all 4 quadrants
  for (const pt of OCEAN_GLINT_POINTS) {
    if (!inView(pt.wx, pt.wy, 16, view)) continue;
    const alpha = Math.min(0.24, 0.08 + 0.16 * Math.max(0, Math.sin(tick * 0.045 + pt.idx)));
    if (alpha < 0.12) continue;
    const isEast = pt.wx >= 800;
    const isSouth = pt.wy >= 800;
    const rgb = isEast
      ? isSouth
        ? '224, 252, 255'
        : '204, 251, 241'
      : isSouth
        ? '186, 230, 253'
        : '203, 213, 225';
    ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(2)})`;
    ctx.fillRect(pt.wx, pt.wy, 4, 1);
  }

  // Animated coastal lapping surf foam
  for (const s of COAST_SURF_POINTS) {
    if (!inView(s.wx, s.wy, 16, view)) continue;
    const wave = Math.sin(tick * 0.06 + s.phase);
    const shift = Math.round(wave * 1.5);
    const alpha = (0.35 + 0.35 * (wave * 0.5 + 0.5)).toFixed(2);
    ctx.fillStyle = `rgba(240, 249, 255, ${alpha})`;
    if (s.dir === 'N') {
      ctx.fillRect(s.wx + 2, s.wy + 4 + shift, 11, 1);
    } else if (s.dir === 'S') {
      ctx.fillRect(s.wx + 2, s.wy + 13 - shift, 11, 1);
    } else if (s.dir === 'W') {
      ctx.fillRect(s.wx + 2 + shift, s.wy + 3, 1, 10);
    } else {
      ctx.fillRect(s.wx + 13 - shift, s.wy + 3, 1, 10);
    }
  }

  // Mirror Lake & Native Forest river glints
  for (const pt of MIRROR_LAKE_FX_POINTS) {
    if (!inView(pt.wx, pt.wy, 18, view)) continue;
    const gleam = Math.sin(tick * 0.055 + pt.idx * 0.9);
    if (gleam < 0.2) continue;
    ctx.fillStyle = `rgba(240, 253, 255, ${(0.25 + gleam * 0.35).toFixed(2)})`;
    ctx.fillRect(pt.wx - 3, pt.wy, 6, 1);
  }

  for (const pt of LOTUS_RIVER_FX_POINTS) {
    if (!inView(pt.wx, pt.wy, 18, view)) continue;
    const drift = Math.round((tick * 0.15 + pt.idx) % 6) - 3;
    ctx.fillStyle = 'rgba(224, 252, 255, 0.52)';
    ctx.fillRect(pt.wx + drift, pt.wy - 1, 4, 1);
  }

  // Factorial Neon Cooling Trench & Obsidian Gorge Lava pulses
  for (const pt of PLASMA_FX_POINTS) {
    if (!inView(pt.wx, pt.wy, 20, view)) continue;
    const alpha = 0.25 + 0.45 * Math.abs(Math.sin(tick * 0.08 + pt.idx));
    ctx.fillStyle = `rgba(103, 232, 249, ${alpha.toFixed(2)})`;
    ctx.fillRect(pt.wx - 2, pt.wy - 1, 4, 2);
  }

  for (const pt of LAVA_FX_POINTS) {
    if (!inView(pt.wx, pt.wy, 20, view)) continue;
    const phase = (tick * 0.03 + pt.idx * 0.21) % 1;
    ctx.fillStyle = phase < 0.5 ? 'rgba(254, 240, 138, 0.85)' : 'rgba(249, 115, 22, 0.75)';
    ctx.fillRect(pt.wx - 1, Math.round(pt.wy - phase * 6), 2, 2);
  }

  // Cascading Lava-fall + Billowing White Steam Plumes off West Obsidian Cliff into the Sea
  renderWaterfallCascade(ctx, LAVA_WATERFALL_POINTS, tick, view, '#fef08a', '#fde047', 0.4);
  for (const pt of LAVA_WATERFALL_POINTS) {
    if (!inView(pt.wx, pt.wy, 36, view)) continue;
    const lavaGlow = 0.16 + 0.1 * Math.sin(tick * 0.06);
    ctx.fillStyle = `rgba(249, 115, 22, ${lavaGlow.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(pt.wx, pt.wy, 16, 0, Math.PI * 2);
    ctx.fill();
    for (let s = 0; s < 6; s++) {
      const sp = (tick * 0.02 + s * 0.17 + pt.idx * 0.13) % 1;
      const sx = pt.wx - 10 + Math.sin(tick * 0.05 + s * 1.9) * 7;
      const sy = pt.wy + 4 - sp * 24;
      const alpha = ((1 - sp) * 0.7).toFixed(2);
      ctx.fillStyle = `rgba(248, 250, 252, ${alpha})`;
      ctx.fillRect(Math.round(sx), Math.round(sy), 6, 4);
    }
  }
  renderWaterfallCascade(ctx, FROST_WATERFALL_POINTS, tick, view, '#ffffff', '#e0f2fe', 0.52);
  renderWaterfallCascade(ctx, FOREST_WATERFALL_POINTS, tick, view, '#f0f9ff', '#ffffff', 0.55);

  // Obsidian Dragon Citadel Twin Outer Bastion Lava Cascades (x = 190px, 514px; y = 442..512)
  for (const lx of [190, 514] as const) {
    if (!inView(lx, 476, 36, view)) continue;
    for (let d = 0; d < 4; d++) {
      const ly = 442 + Math.floor((tick * 0.45 + d * 17) % 64);
      ctx.fillStyle = d % 2 === 0 ? '#fef08a' : '#facc15';
      ctx.fillRect(lx - 1 + (d % 2), ly, 2, 4);
    }
    const gA = (0.14 + 0.08 * Math.sin(tick * 0.08)).toFixed(2);
    ctx.fillStyle = `rgba(249, 115, 22, ${gA})`;
    ctx.fillRect(lx - 6, 504, 12, 8);
  }

  // Two Coastal Cliff Sea-Waterfalls (NE Skywind 92.5,21.5 & SE Celestia 93.8,74.5) cascade streaks & spray mist
  for (const [fx, fy] of [
    [92.5, 21.5],
    [93.8, 74.5],
  ] as const) {
    const wx = Math.round(fx * TILE_SIZE);
    const wy = Math.round(fy * TILE_SIZE);
    if (!inView(wx, wy, 40, view)) continue;
    for (let d = 0; d < 3; d++) {
      const dropY = wy - 10 + Math.floor((tick * 0.55 + d * 7) % 20);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(wx - 3 + d * 3, dropY, 2, 4);
    }
    const mistP = (tick * 0.03) % 1;
    ctx.fillStyle = `rgba(240, 249, 255, ${(0.55 * (1 - mistP)).toFixed(2)})`;
    ctx.fillRect(Math.round(wx - 8 - mistP * 4), Math.round(wy + 10 - mistP * 6), 5, 3);
    ctx.fillRect(Math.round(wx + 4 + mistP * 4), Math.round(wy + 10 - mistP * 6), 5, 3);
  }

  // Gleaming mirror-crystal glints across SE Freezeland Frozen Pond
  for (const pt of FROZEN_POND_FX_POINTS) {
    if (!inView(pt.wx, pt.wy, 18, view)) continue;
    const gleam = Math.sin(tick * 0.065 + pt.idx * 1.1);
    if (gleam < 0.35) continue;
    ctx.fillStyle = `rgba(255, 255, 255, ${(0.35 + gleam * 0.45).toFixed(2)})`;
    ctx.fillRect(pt.wx - 3, pt.wy - 2, 5, 1);
  }
}

function renderMaritimeVesselsAndSealsFx(
  ctx: CanvasRenderingContext2D,
  tick: number,
  view: DigiLiveViewBounds
): void {
  // 1. NW Basalt Sea Crags Steam Wisps
  for (const [bx, by] of [
    [5, 20],
    [8, 12],
    [4, 29],
  ] as const) {
    const wx = bx * TILE_SIZE;
    const wy = by * TILE_SIZE;
    if (!inView(wx, wy, 24, view)) continue;
    const p = (tick * 0.018 + bx * 0.21) % 1;
    ctx.fillStyle = `rgba(241, 245, 249, ${(0.45 * (1 - p)).toFixed(2)})`;
    ctx.fillRect(Math.round(wx + Math.sin(tick * 0.04 + bx) * 3), Math.round(wy - p * 12), 5, 3);
  }

  // 2. NE Ocean Cloud Shadows drifting lazily over coastal waters & Sky Dock Tethered Sky-Airship
  const neDockX = 94.4 * TILE_SIZE;
  const neDockY = 27.5 * TILE_SIZE;
  if (inView(neDockX, neDockY, 380, view)) {
    for (let i = 0; i < 6; i++) {
      const cw = 42 + (i % 3) * 14;
      const cx = 56 * TILE_SIZE + ((tick * 0.28 + i * 118) % 620);
      const cy = 6 * TILE_SIZE + (i % 4) * 96 + (i >= 4 ? 44 : 0);
      if (inView(cx, cy, 56, view)) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.13)';
        ctx.beginPath();
        ctx.ellipse(Math.round(cx), Math.round(cy), cw / 2, 11, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle animated glow halos on the 4 corner lantern-bollards of NE Sky Dock
    const lanternPulse = 0.22 + Math.sin(tick * 0.08) * 0.08;
    for (const [bx, by] of [
      [91, 26],
      [94, 26],
      [91, 28],
      [94, 28],
    ] as const) {
      const lx = bx * TILE_SIZE + 8;
      const ly = by === 26 ? by * TILE_SIZE + 2 : by * TILE_SIZE + 12;
      ctx.fillStyle = `rgba(153, 246, 228, ${lanternPulse.toFixed(2)})`;
      ctx.fillRect(lx - 3, ly - 2, 6, 4);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.42)';
      ctx.fillRect(lx - 2, ly - 2, 4, 3);
    }

    // Tethered Pixel-Art Skywind Aether Dirigible (Bow West toward Dock Cleat, Stern East)
    const bob = Math.round(Math.sin(tick * 0.055) * 2.2);
    const shipX = Math.round(96.9 * TILE_SIZE);
    const shipY = Math.round(27.0 * TILE_SIZE + bob);
    const dockCleatX = 95 * TILE_SIZE + 3;
    const dockCleatY = 27 * TILE_SIZE + 8;
    const bowAttachX = shipX - 15;
    const bowAttachY = shipY + 6;

    // 1. Stepped integer-pixel ocean drop shadow & gentle water glints beneath airship
    const shY = shipY + 18 - bob;
    ctx.fillStyle = 'rgba(8, 28, 48, 0.24)';
    ctx.fillRect(shipX - 15, shY + 1, 30, 3);
    ctx.fillRect(shipX - 11, shY, 22, 5);
    ctx.fillRect(shipX - 7, shY - 1, 14, 7);
    if (Math.floor(tick / 12) % 2 === 0) {
      ctx.fillStyle = 'rgba(204, 251, 241, 0.45)';
      ctx.fillRect(shipX - 9, shY + 5, 5, 1);
      ctx.fillRect(shipX + 3, shY + 4, 4, 1);
    }

    // 2. Sagging pixel catenary mooring rope from dock brass cleat -> bow prow
    const ropeSpan = Math.max(1, bowAttachX - dockCleatX);
    for (let rx = 0; rx <= ropeSpan; rx++) {
      const t = rx / ropeSpan;
      const sag = Math.round(Math.sin(t * Math.PI) * 2.5);
      const px0 = dockCleatX + rx;
      const py0 = Math.round(dockCleatY + (bowAttachY - dockCleatY) * t + sag);
      ctx.fillStyle = '#334155';
      ctx.fillRect(px0, py0 + 1, 1, 1);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(px0, py0, 1, 1);
    }

    // 3. Tail stabilizer fins & fluttering pennant (East / Stern)
    // Dorsal stabilizer fin
    ctx.fillStyle = '#0b3332';
    ctx.fillRect(shipX + 7, shipY - 22, 8, 6);
    ctx.fillRect(shipX + 10, shipY - 23, 6, 6);
    ctx.fillRect(shipX + 15, shipY - 21, 2, 4);
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(shipX + 8, shipY - 21, 8, 4);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(shipX + 10, shipY - 20, 5, 2);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(shipX + 8, shipY - 21, 3, 1);
    // Ventral rudder fin
    ctx.fillStyle = '#0b3332';
    ctx.fillRect(shipX + 9, shipY - 3, 7, 5);
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(shipX + 10, shipY - 2, 5, 3);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(shipX + 11, shipY - 2, 3, 2);
    // Fluttering stern pennant
    const flagWave = Math.round(Math.sin(tick * 0.14));
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(shipX + 19, shipY - 12, 3, 2);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(shipX + 22, shipY - 12 + flagWave, 3, 2);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(shipX + 25, shipY - 12 + flagWave, 2, 1);

    // 4. Sculpted pixel-art dirigible balloon envelope (38x20px, bow West / stern East)
    const envTop = shipY - 20;
    const hullRows: ReadonlyArray<readonly [number, number]> = [
      [-9, 18],
      [-13, 26],
      [-15, 31],
      [-17, 34],
      [-18, 36],
      [-19, 38],
      [-19, 38],
      [-19, 39],
      [-20, 40],
      [-20, 40],
      [-20, 40],
      [-19, 39],
      [-19, 38],
      [-18, 36],
      [-17, 34],
      [-16, 32],
      [-14, 28],
      [-11, 22],
      [-7, 14],
    ];
    // Crisp dark teal outline silhouette
    ctx.fillStyle = '#0b3332';
    for (let r = 0; r < hullRows.length; r++) {
      const [ox, w] = hullRows[r];
      ctx.fillRect(shipX + ox, envTop + r, w, 1);
    }
    // Interior shaded ivory-alabaster balloon body
    for (let r = 1; r < hullRows.length - 1; r++) {
      const [ox, w] = hullRows[r];
      const shade =
        r <= 2
          ? '#ffffff'
          : r <= 6
            ? '#f8fafc'
            : r <= 11
              ? '#dceae7'
              : r <= 14
                ? '#a7c4be'
                : '#648580';
      ctx.fillStyle = shade;
      ctx.fillRect(shipX + ox + 1, envTop + r, w - 2, 1);
    }
    // Top specular ridge
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(shipX - 11, envTop + 2, 20, 1);
    // Golden dorsal crest trim & bow nose-cone cap (West)
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(shipX - 4, envTop + 1, 8, 1);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(shipX - 20, envTop + 8, 3, 4);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(shipX - 20, envTop + 9, 2, 2);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(shipX - 21, envTop + 9, 1, 2);

    // Equatorial jade-teal band & golden pinstripes
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(shipX - 18, envTop + 7, 36, 6);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(shipX - 17, envTop + 8, 34, 4);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(shipX - 17, envTop + 7, 34, 1);
    ctx.fillRect(shipX - 17, envTop + 12, 34, 1);

    // Longitudinal curved meridian ribs & brass clasps
    for (const rx of [-11, -4, 4, 11]) {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(shipX + rx, envTop + 2, 1, 5);
      ctx.fillStyle = '#0d9488';
      ctx.fillRect(shipX + rx, envTop + 8, 1, 4);
      ctx.fillStyle = '#759691';
      ctx.fillRect(shipX + rx, envTop + 13, 1, 4);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(shipX + rx, envTop + 7, 1, 1);
      ctx.fillRect(shipX + rx, envTop + 12, 1, 1);
    }

    // Central golden Skywind diamond wing-crest
    ctx.fillStyle = '#b45309';
    ctx.fillRect(shipX - 3, envTop + 7, 6, 6);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(shipX - 2, envTop + 8, 4, 4);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(shipX - 1, envTop + 9, 2, 2);

    // 5. Crisp pixel rigging suspension cables linking envelope belly -> gondola gunwales
    for (const [cxTop, cxBot] of [
      [-12, -10],
      [-5, -4],
      [4, 3],
      [11, 9],
    ] as const) {
      for (let ry = 0; ry < 5; ry++) {
        const px0 = Math.round(shipX + cxTop + ((cxBot - cxTop) * ry) / 4);
        ctx.fillStyle = ry % 2 === 0 ? '#64748b' : '#cbd5e1';
        ctx.fillRect(px0, shipY - 1 + ry, 1, 1);
      }
    }

    // 6. Carved cedar-and-brass Sky-Boat Gondola (Bow West / Raised Cabin Stern East)
    ctx.fillStyle = '#291205';
    ctx.fillRect(shipX - 15, shipY + 4, 2, 2);
    ctx.fillRect(shipX - 13, shipY + 3, 25, 8);
    ctx.fillRect(shipX - 10, shipY + 11, 19, 1);
    ctx.fillRect(shipX + 5, shipY + 1, 6, 3);
    // Warm cedar timber hull planks
    ctx.fillStyle = '#92400e';
    ctx.fillRect(shipX - 12, shipY + 4, 23, 6);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(shipX - 11, shipY + 5, 21, 3);
    ctx.fillRect(shipX + 6, shipY + 2, 4, 3);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(shipX - 10, shipY + 9, 19, 2);
    // Brass gunwale trim rail
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(shipX - 13, shipY + 4, 24, 1);
    ctx.fillRect(shipX + 5, shipY + 2, 6, 1);
    // 3 glowing cabin portholes
    for (const pxOff of [-8, -3, 2]) {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(shipX + pxOff, shipY + 6, 3, 3);
      ctx.fillStyle = pxOff === 2 ? '#67e8f9' : '#fef08a';
      ctx.fillRect(shipX + pxOff + 1, shipY + 7, 1, 1);
    }
    // Pulsing bow navigation lantern (West prow, cleanly above mooring cleat)
    ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
    ctx.fillRect(shipX - 17, shipY + 2, 3, 3);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(shipX - 16, shipY + 3, 2, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(shipX - 16, shipY + 3, 1, 1);

    // Animated 4-phase spinning brass stern propeller & subtle wind-wake trail (East)
    const propSizes = [9, 5, 3, 7];
    const propH = propSizes[Math.floor(tick / 3) % 4];
    ctx.fillStyle = '#b45309';
    ctx.fillRect(shipX + 12, shipY + 5, 2, 2);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(shipX + 13, shipY + 5, 1, 2);
    ctx.fillStyle = 'rgba(224, 247, 255, 0.36)';
    ctx.fillRect(shipX + 14, shipY + 2, 2, 8);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(shipX + 14, shipY + 6 - Math.floor(propH / 2), 1, propH);
    const wakeDrift = Math.floor(tick * 0.45) % 8;
    ctx.fillStyle = 'rgba(240, 253, 250, 0.55)';
    ctx.fillRect(shipX + 17 + wakeDrift, shipY + 5, 2, 1);
    ctx.fillRect(shipX + 20 + ((wakeDrift + 4) % 7), shipY + 7, 2, 1);
  }

  // 3. SE Beach Jetty Moored Wooden Wasen Ferry Boat, Floating Lantern Channel & Drifting Petals
  const sePierX = 91 * TILE_SIZE + 2;
  const sePierY = 84 * TILE_SIZE + 8;
  if (inView(sePierX, sePierY, 240, view)) {
    // Soft pulsing chochin lantern halos at the two Coral Bay Pier head posts (90, 83) & (90, 84)
    const pierGlow = 0.24 + 0.08 * Math.sin(tick * 0.08);
    for (const lyOff of [83 * TILE_SIZE + 2, 84 * TILE_SIZE + 12]) {
      ctx.fillStyle = `rgba(254, 240, 138, ${pierGlow.toFixed(2)})`;
      ctx.fillRect(90 * TILE_SIZE + 5, lyOff - 2, 6, 4);
    }

    const boatBob = Math.round(Math.sin(tick * 0.055) * 1.5);
    const bx = Math.round(92.7 * TILE_SIZE);
    const by = Math.round(84.25 * TILE_SIZE + boatBob);
    const sternAttachX = bx - 15;
    const sternAttachY = by + 1;

    // 1. Stepped ocean drop shadow, surf ripples & warm pulsing lantern water reflection
    const shY = by + 6 - boatBob;
    ctx.fillStyle = 'rgba(8, 30, 52, 0.26)';
    ctx.fillRect(bx - 14, shY, 29, 2);
    ctx.fillRect(bx - 10, shY + 2, 22, 1);
    ctx.fillStyle = 'rgba(240, 253, 255, 0.56)';
    ctx.fillRect(bx - 16, shY, 32, 1);
    ctx.fillStyle = 'rgba(103, 232, 249, 0.34)';
    ctx.fillRect(bx - 12, shY + 2, 25, 1);
    const reflectAlpha = (0.36 + 0.16 * Math.sin(tick * 0.09)).toFixed(2);
    ctx.fillStyle = `rgba(251, 191, 36, ${reflectAlpha})`;
    ctx.fillRect(bx + 13, shY + 1, 5, 1);
    ctx.fillStyle = `rgba(254, 240, 138, ${reflectAlpha})`;
    ctx.fillRect(bx + 14, shY + 3, 3, 1);

    // 2. Sagging pixel catenary mooring rope from pier landing cleat -> West stern ring
    const ropeSpan = Math.max(1, sternAttachX - sePierX);
    for (let rx = 0; rx <= ropeSpan; rx++) {
      const t = rx / ropeSpan;
      const sag = Math.round(Math.sin(t * Math.PI) * 2.0);
      const px0 = sePierX + rx;
      const py0 = Math.round(sePierY + (sternAttachY - sePierY) * t + sag);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px0, py0 + 1, 1, 1);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(px0, py0, 1, 1);
    }

    // 3. Swept curved Celestia cedar Wasen hull (upturned East miyoshi bow & subtly raised West stern)
    // Dark outline silhouette
    ctx.fillStyle = '#291003';
    ctx.fillRect(bx - 17, by - 4, 4, 4);
    ctx.fillRect(bx + 14, by - 7, 4, 5);
    ctx.fillRect(bx - 16, by - 3, 33, 6);
    ctx.fillRect(bx - 14, by + 3, 29, 2);
    ctx.fillRect(bx - 12, by + 5, 25, 1);
    // Layered cedar hull strakes
    ctx.fillStyle = '#78350f';
    ctx.fillRect(bx - 13, by + 2, 27, 2);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(bx - 15, by, 31, 3);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(bx - 15, by - 2, 30, 3);
    ctx.fillRect(bx - 16, by - 3, 3, 2);
    ctx.fillRect(bx + 15, by - 5, 2, 4);
    // Gilded brass prow stempost fitting (East bow)
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(bx + 15, by - 7, 2, 2);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(bx + 16, by - 7, 1, 1);

    // Imperium vermilion-and-gold gunwale band + woven straw-gold tatami deck & benches
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(bx - 15, by - 3, 30, 2);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(bx - 14, by - 2, 28, 1);
    ctx.fillStyle = '#d9c58c';
    ctx.fillRect(bx - 9, by, 18, 2);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(bx - 7, by, 2, 3);
    ctx.fillRect(bx + 5, by, 2, 3);
    // Resting cedar sculling oar (ro) angled at aft starboard
    ctx.fillStyle = '#451a03';
    ctx.fillRect(bx - 11, by + 1, 12, 1);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(bx - 12, by + 1, 3, 2);

    // 4. Traditional lacquered half-canopy festival awning (Yane) with sakura-noren valance
    ctx.fillStyle = '#451a03';
    ctx.fillRect(bx - 8, by - 7, 1, 5);
    ctx.fillRect(bx + 2, by - 7, 1, 5);
    ctx.fillStyle = '#291003';
    ctx.fillRect(bx - 10, by - 10, 14, 4);
    ctx.fillRect(bx - 8, by - 11, 10, 1);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(bx - 9, by - 9, 12, 2);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(bx - 7, by - 10, 8, 1);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(bx - 8, by - 11, 10, 1);
    for (let sx = -9; sx <= 2; sx += 2) {
      ctx.fillStyle = ((sx + 9) / 2) % 2 === 0 ? '#fef2f2' : '#f472b6';
      ctx.fillRect(bx + sx, by - 7, 2, 1);
    }

    // 5. Curved cedar bow lantern bracket & glowing paper chochin lantern (East prow)
    const lGlow = 0.62 + 0.30 * Math.sin(tick * 0.08);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(bx + 15, by - 13, 1, 7);
    ctx.fillRect(bx + 15, by - 13, 3, 1);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
    ctx.fillRect(bx + 15, by - 12, 5, 6);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(bx + 16, by - 12, 3, 1);
    ctx.fillRect(bx + 16, by - 8, 3, 1);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(bx + 16, by - 11, 4, 3);
    ctx.fillStyle = `rgba(254, 240, 138, ${lGlow.toFixed(2)})`;
    ctx.fillRect(bx + 17, by - 11, 2, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx + 17, by - 10, 1, 1);

    // Animated warm golden lantern glints on channel floats toward Sakura Islet
    for (let b = 0; b < 3; b++) {
      const fx = Math.round((91.2 + b * 0.8) * TILE_SIZE);
      const fy = Math.round((86.2 + b * 1.4) * TILE_SIZE + Math.sin(tick * 0.05 + b));
      ctx.fillStyle = (Math.floor(tick / 16) + b) % 2 === 0 ? '#fef08a' : '#f59e0b';
      ctx.fillRect(fx, fy - 3, 2, 2);
    }

    // Gentle drifting pink sakura petals across cove surf
    for (let i = 0; i < 6; i++) {
      const sx = 86 * TILE_SIZE + ((i * 41 + tick * 0.18) % 140);
      const sy = 80 * TILE_SIZE + ((i * 33 + Math.sin(tick * 0.03 + i) * 9) % 130);
      if (!inView(sx, sy, 12, view)) continue;
      ctx.fillStyle = i % 2 === 0 ? '#fbcfe8' : '#f472b6';
      ctx.fillRect(Math.round(sx), Math.round(sy), 2, 1);
    }
  }

  // 4. Hidden Rear Teleportation Seals & Corner-Islet Stepping-Stone Beacons
  for (const seal of DIGI_SECRET_WARP_CIRCLES) {
    const scx = seal.x * TILE_SIZE + 8;
    const scy = seal.y * TILE_SIZE + 8;
    const unlocked = isCitadelSealUnlocked(seal.citadelId);
    if (inView(scx, scy, 48, view)) {
      if (unlocked) {
        const ringAlpha = 0.45 + 0.35 * Math.sin(tick * 0.09);
        ctx.strokeStyle = seal.glow;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(scx, scy, 13 + Math.sin(tick * 0.08) * 1.5, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 4; i++) {
          const a = tick * 0.05 + (i * Math.PI) / 2;
          ctx.fillStyle = `rgba(255, 255, 255, ${ringAlpha.toFixed(2)})`;
          ctx.fillRect(Math.round(scx + Math.cos(a) * 10 - 1), Math.round(scy + Math.sin(a) * 10 - 1), 3, 3);
        }
      } else {
        const dim = 0.28 + 0.22 * Math.sin(tick * 0.04);
        ctx.strokeStyle = seal.color;
        ctx.lineWidth = 1.4;
        ctx.globalAlpha = dim;
        ctx.beginPath();
        ctx.arc(scx, scy, 13, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = seal.glow;
        ctx.fillRect(scx - 2, scy - 2, 4, 4);
        ctx.globalAlpha = 1;
      }
    }

    const capX = seal.isletX < 50 ? 11 : 88;
    const capY = seal.isletY < 50 ? 14 : 86;
    const stepIdx = (Math.floor(tick / 14) % 4) + 1;
    const t = stepIdx / 5;
    const bx = Math.round((capX + (seal.isletX - capX) * t) * TILE_SIZE + 8);
    const by = Math.round((capY + (seal.isletY - capY) * t) * TILE_SIZE + 8);
    if (inView(bx, by, 24, view)) {
      ctx.globalAlpha = unlocked ? 1 : 0.32;
      ctx.fillStyle = seal.glow;
      ctx.fillRect(bx - 2, by - 3, 4, 4);
      ctx.globalAlpha = 1;
    }
  }

  // 5. Upgraded Corner Sanctuary Islets Live FX
  // 5a. NW Magma-Dragon Islet embers (6, 7.5)
  {
    const nwCx = 6 * TILE_SIZE;
    const nwCy = 7.5 * TILE_SIZE;
    if (inView(nwCx, nwCy, 64, view)) {
      for (let i = 0; i < 4; i++) {
        const sp = (tick * 0.024 + i * 0.25) % 1;
        ctx.fillStyle = sp < 0.5 ? '#fef08a' : '#f97316';
        ctx.fillRect(
          Math.round(nwCx - 4 + ((i * 3) % 8) + Math.sin(tick * 0.06 + i) * 2),
          Math.round(nwCy - 12 - sp * 14),
          2,
          2
        );
      }
    }
  }
  // 5b. NE Aether Sky-Beacon Islet spinning miniature cross sails (93.5, 7.5)
  {
    const neCx = Math.round(93.5 * TILE_SIZE);
    const neCy = Math.round(7.5 * TILE_SIZE - 10);
    if (inView(neCx, neCy, 64, view)) {
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(neCx - 7, neCy - 6, 14, 15);
      ctx.fillStyle = '#fefce8';
      ctx.fillRect(neCx - 6, neCy - 5, 12, 13);
      renderRotatingWindmillSails(ctx, neCx, neCy, 11, tick * 0.036);
    }
  }
  // 5c. SW Glacial Star-Crystal Islet pulsing Aurora North-Star halo (6, 91.5)
  {
    const swCx = 6 * TILE_SIZE;
    const swCy = 91.5 * TILE_SIZE - 8;
    if (inView(swCx, swCy, 64, view)) {
      const a = 0.25 + 0.2 * Math.sin(tick * 0.07);
      ctx.strokeStyle = `rgba(103, 232, 249, ${a.toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(swCx, swCy, 12 + Math.sin(tick * 0.05) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // 5d. SE Sacred Sakura-Atoll Islet floating sakura petals & lantern glow (93.5, 91.5)
  {
    const seCx = 93.5 * TILE_SIZE;
    const seCy = 91.5 * TILE_SIZE;
    if (inView(seCx, seCy, 64, view)) {
      for (let i = 0; i < 4; i++) {
        const p = (tick * 0.018 + i * 0.25) % 1;
        ctx.fillStyle = i % 2 === 0 ? '#fbcfe8' : '#f472b6';
        ctx.fillRect(Math.round(seCx - 16 + i * 10 + Math.sin(tick * 0.04 + i) * 3), Math.round(seCy - 14 + p * 22), 2, 2);
      }
      if (Math.floor(tick / 10) % 2 === 0) {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(Math.round(seCx - 1), Math.round(seCy + 5), 2, 2);
      }
    }
  }

  // 6. North Sunken Data Ruins shimmer (39, 9) & (61, 9)
  for (const [rx, ry] of [
    [39, 9],
    [61, 9],
  ] as const) {
    const cx = rx * TILE_SIZE + 8;
    const cy = ry * TILE_SIZE + 10;
    if (!inView(cx, cy, 48, view)) continue;
    const p = (tick * 0.025 + rx) % 1;
    ctx.strokeStyle = `rgba(56, 189, 248, ${(0.45 * (1 - p)).toFixed(2)})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 10 + p * 10, 6 + p * 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 7. South Royal Strait Sea-Beacons blink & Southern Explorer Brigantine wake/pennant
  for (const [bx, by] of [
    [42, 67],
    [56, 67],
    [42, 84],
    [58, 84],
  ] as const) {
    const cx = bx * TILE_SIZE + 8;
    const cy = by * TILE_SIZE - 6;
    if (!inView(cx, cy, 32, view)) continue;
    const pulse = 0.25 + 0.25 * Math.sin(tick * 0.08 + bx * 0.4);
    ctx.fillStyle = `rgba(254, 240, 138, ${pulse.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  {
    const sx = 61.5 * TILE_SIZE;
    const sy = 94 * TILE_SIZE;
    if (inView(sx, sy, 48, view)) {
      const waveOff = Math.round(Math.sin(tick * 0.06) * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(sx + 1, sy - 24, 6 + (Math.floor(tick / 10) % 2), 3);
      ctx.fillStyle = 'rgba(240, 249, 255, 0.72)';
      ctx.fillRect(sx - 18 + waveOff, sy + 7, 14, 1);
      ctx.fillRect(sx + 4 - waveOff, sy + 7, 14, 1);
    }
  }
}

function renderCardinalPortalVorticesFx(
  ctx: CanvasRenderingContext2D,
  tick: number,
  view: DigiLiveViewBounds
): void {
  // 1. North Town Gate (Digital Warp Pad)
  {
    const cx = (DIGI_RETURN_GATE.centerX + 0.5) * TILE_SIZE;
    const cy = DIGI_RETURN_GATE.centerY * TILE_SIZE;
    if (inView(cx, cy, 72, view)) {
      const p = (tick * 0.03) % 1;
      ctx.strokeStyle = `rgba(56, 189, 248, ${(0.55 * (1 - p)).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 10 + p * 10, 6 + p * 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const sp = (tick * 0.022 + i * 0.25) % 1;
        ctx.fillStyle = i % 2 === 0 ? '#7dd3fc' : '#ffffff';
        ctx.fillRect(Math.round(cx - 9 + i * 6), Math.round(cy - 2 - sp * 14), 2, 2);
      }
    }
  }

  // 2. South Royal Kingdom Gate
  {
    const cx = (DIGI_KINGDOM_GATE.centerX + 0.5) * TILE_SIZE;
    const cy = (DIGI_KINGDOM_GATE.centerY + 1) * TILE_SIZE;
    if (inView(cx, cy, 72, view)) {
      const a = 0.25 + 0.16 * Math.sin(tick * 0.07);
      ctx.strokeStyle = `rgba(251, 191, 36, ${a.toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 13 + Math.sin(tick * 0.05) * 2, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const sp = (tick * 0.02 + i * 0.33) % 1;
        ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#fbbf24';
        ctx.fillRect(Math.round(cx - 6 + i * 6), Math.round(cy - 3 - sp * 15), 2, 2);
      }
    }
  }

  // 3. West Dark Castle Obsidian Vortex + Sconce Flames
  {
    const cx = (DIGI_DARK_CASTLE_GATE.centerX + 0.5) * TILE_SIZE;
    const cy = (DIGI_DARK_CASTLE_GATE.centerY + 0.5) * TILE_SIZE;
    if (inView(cx, cy, 80, view)) {
      const ang = tick * 0.065;
      ctx.strokeStyle = 'rgba(216, 180, 254, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy + 1, 11, ang, ang + Math.PI * 1.15);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.55)';
      ctx.beginPath();
      ctx.arc(cx, cy + 1, 7, -ang * 1.2, -ang * 1.2 + Math.PI);
      ctx.stroke();
      const flick = Math.floor(tick / 6) % 2;
      for (const sx of [cx - 20, cx + 19] as const) {
        ctx.fillStyle = flick === 0 ? '#e879f9' : '#fef08a';
        ctx.fillRect(Math.round(sx - 1), Math.round(cy - 12 - flick), 3, 2);
      }
    }
  }

  // 4. East Sky Castle Winged Halo Portal
  {
    const cx = (DIGI_SKY_CASTLE_GATE.centerX + 0.5) * TILE_SIZE;
    const cy = (DIGI_SKY_CASTLE_GATE.centerY + 0.5) * TILE_SIZE;
    if (inView(cx, cy, 80, view)) {
      const pulse = 0.28 + 0.16 * Math.sin(tick * 0.065);
      ctx.strokeStyle = `rgba(56, 189, 248, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, 13 + Math.sin(tick * 0.05) * 2, 0, Math.PI * 2);
      ctx.stroke();
      const glint = tick * 0.055;
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(Math.round(cx + Math.cos(glint) * 10 - 1), Math.round(cy + Math.sin(glint) * 10 - 1), 2, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(cx - Math.cos(glint) * 10 - 1), Math.round(cy - Math.sin(glint) * 10 - 1), 2, 2);
    }
  }
}

function renderMonumentFx(
  ctx: CanvasRenderingContext2D,
  tick: number,
  view: DigiLiveViewBounds
): void {
  for (const m of DIGI_MONUMENTS) {
    const cx = (m.x + m.w / 2) * TILE_SIZE;
    const cy = (m.y + m.h / 2) * TILE_SIZE;
    if (!inView(cx, cy, 120, view)) continue;

    if (m.kind === 'giant_gear') {
      renderRotatingBrassGear(ctx, m, tick);
    } else if (m.kind === 'volcano_caldera') {
      const glowAlpha = 0.16 + 0.14 * Math.sin(tick * 0.07);
      ctx.fillStyle = `rgba(253, 224, 71, ${glowAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(cx, m.y * TILE_SIZE + 20, 22, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 8; i++) {
        const phase = (tick * 0.02 + i * 0.13) % 1;
        const sx = cx - 18 + ((i * 11) % 36) + Math.sin(tick * 0.05 + i) * 3;
        const sy = m.y * TILE_SIZE + 16 - phase * 26;
        ctx.fillStyle = phase < 0.4 ? '#fef08a' : '#f97316';
        ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
      }
    } else if (m.kind === 'obsidian_forge') {
      const flick = Math.floor(tick / 7) % 2 === 0;
      const px = m.x * TILE_SIZE;
      const py = m.y * TILE_SIZE;
      const pw = m.w * TILE_SIZE;
      // Warm ambient forge glow pool
      ctx.fillStyle = `rgba(249, 115, 22, ${(0.14 + (flick ? 0.06 : 0)).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(cx, py + m.h * TILE_SIZE - 8, 24, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = flick ? '#fef08a' : '#f97316';
      ctx.fillRect(px + 18, py + m.h * TILE_SIZE - 12 - (flick ? 1 : 0), 8, 5);
      // Chimney ember wisps
      const wispPhase = (tick * 0.025) % 1;
      ctx.fillStyle = `rgba(251, 146, 60, ${(1 - wispPhase).toFixed(2)})`;
      ctx.fillRect(px + pw - 13, Math.round(py - 5 - wispPhase * 12), 2, 2);
    } else if (m.kind === 'mega_server_core') {
      const pulse = 0.25 + 0.25 * Math.sin(tick * 0.09);
      const px = m.x * TILE_SIZE;
      const py = m.y * TILE_SIZE;
      const pw = m.w * TILE_SIZE;
      ctx.strokeStyle = `rgba(56, 189, 248, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, py + 30, 12 + Math.sin(tick * 0.06) * 2, 0, Math.PI * 2);
      ctx.stroke();

      const blink = Math.floor(tick / 14) % 2 === 0;
      ctx.fillStyle = blink ? '#38bdf8' : '#fbbf24';
      ctx.fillRect(px + 16, py + 29, 12, 2);
      ctx.fillStyle = !blink ? '#22d3ee' : '#34d399';
      ctx.fillRect(px + pw - 28, py + 35, 12, 2);
      ctx.fillStyle = blink ? '#67e8f9' : '#ffffff';
      ctx.fillRect(Math.round(cx - 1), py - 7, 2, 3);
    } else if (m.kind === 'plaza_pylon') {
      const sealMap: Record<string, { sealId: 'inferno-citadel' | 'zephyr-citadel' | 'frost-citadel' | 'celestia-citadel'; col: string }> = {
        city_pylon_nw: { sealId: 'inferno-citadel', col: '#f97316' },
        city_pylon_ne: { sealId: 'zephyr-citadel', col: '#14b8a6' },
        city_pylon_sw: { sealId: 'frost-citadel', col: '#38bdf8' },
        city_pylon_se: { sealId: 'celestia-citadel', col: '#f472b6' },
      };
      const meta = sealMap[m.id];
      const lit = meta ? isCitadelSealUnlocked(meta.sealId) : false;
      const col = meta?.col || m.accent || '#fde047';
      const px0 = m.x * TILE_SIZE + 8;
      const py0 = m.y * TILE_SIZE + 1;
      const shimmer = Math.floor(tick / 10 + m.x + m.y) % 2 === 0;
      ctx.fillStyle = lit ? (shimmer ? '#ffffff' : col) : 'rgba(148, 163, 184, 0.45)';
      ctx.fillRect(px0 - 1, py0 - 4, 2, 2);
      if (lit) {
        const pulse = 0.35 + 0.25 * Math.sin(tick * 0.08 + m.x);
        ctx.strokeStyle = col;
        ctx.globalAlpha = pulse;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(px0, py0, 7 + Math.sin(tick * 0.06) * 1.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
        // Elemental resonance orb streaming toward Yggdrasil root collar (50.5, 49.5)
        const hubX = 50.5 * TILE_SIZE;
        const hubY = 49.5 * TILE_SIZE;
        const t = (tick * 0.025 + (m.x + m.y) * 0.13) % 1;
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(px0 + (hubX - px0) * t) - 1, Math.round(py0 + (hubY - py0) * t) - 1, 3, 3);
      }
    } else if (m.kind === 'training_ring') {
      const rx = m.x * TILE_SIZE + (m.w * TILE_SIZE) / 2;
      const ry = m.y * TILE_SIZE + (m.h * TILE_SIZE) / 2 - 1;
      const p = (tick * 0.03) % 1;
      ctx.strokeStyle = `rgba(103, 232, 249, ${(0.5 * (1 - p)).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(rx, ry, 6 + p * 12, 0, Math.PI * 2);
      ctx.stroke();
      const ang = tick * 0.05;
      ctx.fillStyle = '#fde047';
      ctx.fillRect(Math.round(rx + Math.cos(ang) * 11) - 1, Math.round(ry + Math.sin(ang) * 11) - 1, 2, 2);
    } else if (m.kind === 'digi_farm_plot') {
      const fx0 = m.x * TILE_SIZE;
      const fy0 = m.y * TILE_SIZE;
      const shimmer = Math.floor(tick / 12) % 2 === 0;
      ctx.fillStyle = shimmer ? '#e0f2fe' : '#7dd3fc';
      ctx.fillRect(fx0 + 23, fy0 + 10 + ((Math.floor(tick / 4) * 3) % 26), 2, 3);
      for (let i = 0; i < 3; i++) {
        const sp = (tick * 0.02 + i * 0.33) % 1;
        ctx.fillStyle = `rgba(253, 224, 71, ${(1 - sp).toFixed(2)})`;
        ctx.fillRect(Math.round(fx0 + 11 + i * 11), Math.round(fy0 + 28 - sp * 12), 2, 2);
      }
    } else if (m.kind === 'yggdrasil_sapling') {
      const crownCy = m.y * TILE_SIZE + 5;
      const all4Seals =
        isCitadelSealUnlocked('inferno-citadel') &&
        isCitadelSealUnlocked('zephyr-citadel') &&
        isCitadelSealUnlocked('frost-citadel') &&
        isCitadelSealUnlocked('celestia-citadel');
      const auraPulse = 0.08 + 0.06 * Math.sin(tick * 0.05 + m.x);

      // Soft breathing emerald-gold crown halo
      ctx.fillStyle = `rgba(134, 239, 172, ${auraPulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(cx, crownCy, 15, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Faint pulsing resonance ring around the sandstone base once all 4 Seals awaken
      if (all4Seals) {
        const ringAlpha = 0.22 + 0.16 * Math.sin(tick * 0.06 + m.x);
        ctx.strokeStyle = `rgba(103, 232, 249, ${ringAlpha.toFixed(2)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(cx, m.y * TILE_SIZE + 25, 16, 7.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 4 ascending golden-cyan spirit pollen motes with smooth sine drift & fade
      for (let i = 0; i < 4; i++) {
        const phase = (tick * 0.015 + i * 0.25 + m.x * 0.13) % 1;
        const my = Math.round(m.y * TILE_SIZE + 14 - phase * 22);
        const mx = Math.round(cx - 10 + i * 6.5 + Math.sin(tick * 0.045 + i * 1.7 + m.x) * 2.5);
        const alpha = Math.sin(phase * Math.PI) * 0.88;
        ctx.fillStyle =
          i % 3 === 0
            ? `rgba(254, 240, 138, ${alpha.toFixed(2)})`
            : i % 3 === 1
              ? `rgba(134, 239, 172, ${alpha.toFixed(2)})`
              : `rgba(103, 232, 249, ${alpha.toFixed(2)})`;
        ctx.fillRect(mx, my, i % 2 === 0 ? 2 : 1, 1);
      }

      // Gentle alternating 1x1 sparkle on the hanging spirit-dew tendril tips
      const dewPhase = Math.floor(tick / 14 + m.x) % 3;
      const dewX = dewPhase === 0 ? cx - 12 : dewPhase === 1 ? cx + 4 : cx + 12;
      const dewY = dewPhase === 1 ? m.y * TILE_SIZE + 13 : m.y * TILE_SIZE + 15;
      ctx.fillStyle = dewPhase === 1 ? '#e0f2fe' : '#fef9c3';
      ctx.fillRect(Math.round(dewX), Math.round(dewY), 1, 1);
    } else if (m.kind === 'sanctuary_lotus_pool') {
      const py = m.y * TILE_SIZE + 16;
      const p = (tick * 0.028 + m.x * 0.1) % 1;
      ctx.strokeStyle = `rgba(186, 230, 253, ${(0.48 * (1 - p)).toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, py, 3 + p * 7, 0, Math.PI * 2);
      ctx.stroke();
      const ang = tick * 0.045;
      ctx.fillStyle = '#fde047';
      ctx.fillRect(Math.round(cx + Math.cos(ang) * 5) - 1, Math.round(py + Math.sin(ang) * 5) - 1, 2, 2);
    } else if (m.kind === 'lava_vent' || m.kind === 'campfire_nook') {
      const flick = Math.floor(tick / 6 + m.x) % 2 === 0;
      ctx.fillStyle = flick ? '#fef08a' : '#f97316';
      ctx.fillRect(m.x * TILE_SIZE + 6, m.y * TILE_SIZE + (flick ? 3 : 4), 4, 3);
    } else if (m.kind === 'steel_turbine') {
      const steamPhase = (tick * 0.03 + m.x) % 1;
      ctx.fillStyle = `rgba(224, 242, 254, ${(0.55 * (1 - steamPhase)).toFixed(2)})`;
      ctx.fillRect(Math.round(cx - 3), Math.round(m.y * TILE_SIZE - steamPhase * 10), 6, 3);
    } else if (m.kind === 'radar_dish' || m.kind === 'hangar_beacon') {
      const sweep = 0.35 + 0.55 * Math.abs(Math.sin(tick * 0.07 + m.x));
      ctx.fillStyle = `rgba(56, 189, 248, ${sweep.toFixed(2)})`;
      ctx.fillRect(Math.round(cx - 2), m.y * TILE_SIZE + 2, 4, 2);
    } else if (m.kind === 'gantry_crane') {
      const warnOn = Math.floor(tick / 18 + m.x) % 2 === 0;
      ctx.fillStyle = warnOn ? '#fde047' : '#f97316';
      ctx.fillRect(m.x * TILE_SIZE + 3, m.y * TILE_SIZE + 2, 3, 2);
    } else if (m.kind === 'aurora_lighthouse') {
      const ly = m.y * TILE_SIZE + 10;
      const ang = tick * 0.032;
      const beamX = cx + Math.cos(ang) * 34;
      const beamY = ly + Math.sin(ang) * 20;
      const dxPerp = -Math.sin(ang) * 7;
      const dyPerp = Math.cos(ang) * 7;

      // Sweeping golden crystal searchlight beam
      ctx.fillStyle = 'rgba(254, 240, 138, 0.2)';
      ctx.beginPath();
      ctx.moveTo(cx, ly);
      ctx.lineTo(beamX - dxPerp, beamY - dyPerp);
      ctx.lineTo(beamX + dxPerp, beamY + dyPerp);
      ctx.closePath();
      ctx.fill();

      const wave = 0.18 + 0.16 * Math.sin(tick * 0.06);
      ctx.strokeStyle = `rgba(125, 211, 252, ${wave.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, ly, 12 + Math.sin(tick * 0.04) * 2.5, 0, Math.PI * 2);
      ctx.stroke();
    } else if (m.kind === 'frost_cabin') {
      // Cozy hearth smoke puffs drifting from the cabin chimney
      const chimX = m.x * TILE_SIZE + m.w * TILE_SIZE - 15;
      const chimY = m.y * TILE_SIZE;
      for (let i = 0; i < 3; i++) {
        const p = (tick * 0.015 + i * 0.33) % 1;
        const alpha = ((1 - p) * 0.48).toFixed(2);
        ctx.fillStyle = `rgba(241, 245, 249, ${alpha})`;
        ctx.fillRect(
          Math.round(chimX + Math.sin(tick * 0.04 + i) * 3),
          Math.round(chimY - p * 16),
          4,
          3
        );
      }
    } else if (m.kind === 'glacier_peak' || m.kind === 'crystal_grotto') {
      const sh = 0.25 + 0.35 * Math.sin(tick * 0.08 + m.x);
      ctx.fillStyle = `rgba(224, 242, 254, ${Math.max(0.1, sh).toFixed(2)})`;
      ctx.fillRect(
        Math.round(cx - 2),
        m.y * TILE_SIZE + 8 + ((Math.floor(tick / 6) * 3) % 18),
        2,
        4
      );
    } else if (m.kind === 'yggdrasil_tree' || m.kind === 'sylvan_guardian_tree') {
      const halo = 0.18 + 0.12 * Math.sin(tick * 0.05);
      ctx.strokeStyle = `rgba(253, 224, 71, ${halo.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 34, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 7; i++) {
        const phase = (tick * 0.015 + i * 0.16) % 1;
        const mx = cx - 28 + ((i * 17) % 56) + Math.sin(tick * 0.04 + i) * 5;
        const my = m.y * TILE_SIZE + 10 + phase * 48;
        ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fbcfe8';
        ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
      }
    } else if (m.kind === 'koi_pond') {
      // Swimming golden & crimson koi silhouettes + expanding crystal ripple & bamboo trickle
      const t1 = tick * 0.032 + m.x;
      const t2 = tick * 0.026 + m.x + 2.4;
      const k1x = Math.round(cx + Math.cos(t1) * 10);
      const k1y = Math.round(cy + Math.sin(t1) * 4);
      const k2x = Math.round(cx + Math.cos(-t2) * 8);
      const k2y = Math.round(cy + Math.sin(-t2) * 3.5);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(k1x - 1, k1y, 3, 2);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(k1x, k1y, 1, 1);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(k2x - 1, k2y, 3, 2);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(k2x, k2y, 1, 1);
      const rPhase = (tick * 0.028) % 1;
      ctx.strokeStyle = `rgba(186, 230, 253, ${(0.45 * (1 - rPhase)).toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx - 8, cy + 1, 2 + rPhase * 5, 1 + rPhase * 2.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (m.kind === 'celestial_pagoda') {
      const spireY = m.y * TILE_SIZE - 20;
      const halo = 0.2 + 0.14 * Math.sin(tick * 0.06);
      ctx.strokeStyle = `rgba(253, 224, 71, ${halo.toFixed(2)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx, spireY, 13 + Math.sin(tick * 0.04) * 2, 0, Math.PI * 2);
      ctx.stroke();
      // Levitating Digi-Crest core inside open pagoda sanctuary hall
      const bob = Math.round(Math.sin(tick * 0.07) * 1.5);
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(Math.round(cx - 2), m.y * TILE_SIZE + 40 + bob, 4, 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(cx - 1), m.y * TILE_SIZE + 41 + bob, 2, 2);
      // Drifting sakura petals & golden temple fireflies
      for (let i = 0; i < 10; i++) {
        const phase = (tick * 0.014 + i * 0.11) % 1;
        const px0 = cx - 34 + ((i * 19) % 68) + Math.sin(tick * 0.04 + i) * 6;
        const py0 = m.y * TILE_SIZE - 4 + phase * 62;
        ctx.fillStyle = i % 3 === 0 ? '#fde047' : '#fbcfe8';
        ctx.fillRect(Math.round(px0), Math.round(py0), 2, 2);
      }
    } else if (m.kind === 'spirit_bell_belfry') {
      const chimePhase = (tick % 110) / 110;
      if (chimePhase < 0.7) {
        const rad = 6 + chimePhase * 22;
        const alpha = Math.max(0, 0.32 * (1 - chimePhase / 0.7));
        ctx.strokeStyle = `rgba(253, 224, 71, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, m.y * TILE_SIZE + 14, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (m.kind === 'digi_egg_cradle') {
      const py = m.y * TILE_SIZE;
      // Gentle egg warmth shimmer & rising pastel nursery motes
      if (Math.floor(tick / 12) % 2 === 0) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(cx - 1), py + 22, 2, 2);
      }
      for (let i = 0; i < 5; i++) {
        const p = (tick * 0.016 + i * 0.21) % 1;
        const mx = cx - 20 + i * 10 + Math.sin(tick * 0.05 + i) * 3;
        const my = py + 24 - p * 22;
        ctx.fillStyle = i % 3 === 0 ? '#f472b6' : i % 3 === 1 ? '#7dd3fc' : '#fde047';
        ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
      }
    } else if (m.kind === 'bamboo_waterwheel') {
      const wheelCx = m.x * TILE_SIZE + 54;
      const wheelCy = m.y * TILE_SIZE + 28;
      const rot = tick * 0.04;
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(wheelCx, wheelCy, 9, 0, Math.PI * 2);
      ctx.stroke();
      for (let s = 0; s < 6; s++) {
        const a = rot + (s * Math.PI) / 3;
        ctx.fillStyle = s % 2 === 0 ? '#fde047' : '#d97706';
        ctx.fillRect(Math.round(wheelCx + Math.cos(a) * 8 - 1), Math.round(wheelCy + Math.sin(a) * 8 - 1), 3, 3);
      }
      // Aqueduct water splashes + gentle cozy tea-house steam wisps
      const drop = (tick * 0.04) % 1;
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(wheelCx - 2, Math.round(m.y * TILE_SIZE + 19 + drop * 16), 2, 3);
      for (let wIdx = 0; wIdx < 3; wIdx++) {
        const sp = (tick * 0.015 + wIdx * 0.33) % 1;
        ctx.fillStyle = `rgba(241, 245, 249, ${((1 - sp) * 0.5).toFixed(2)})`;
        ctx.fillRect(
          Math.round(m.x * TILE_SIZE + 12 + Math.sin(tick * 0.05 + wIdx) * 3),
          Math.round(m.y * TILE_SIZE - 10 - sp * 14),
          3,
          2
        );
      }
    } else if (m.kind === 'coral_shell_shrine') {
      const px = m.x * TILE_SIZE;
      const py = m.y * TILE_SIZE;
      const pw = m.w * TILE_SIZE;
      const flick = Math.floor(tick / 6) % 2;
      // Dual flickering tiki torches
      ctx.fillStyle = flick === 0 ? '#fef08a' : '#f97316';
      ctx.fillRect(px + 5, py + 15 - flick, 3, 4);
      ctx.fillRect(px + pw - 8, py + 15 - (1 - flick), 3, 4);
      // Shimmering Tidal Pearl glow inside conch vault
      const pearlGlow = 0.25 + 0.2 * Math.sin(tick * 0.08);
      ctx.strokeStyle = `rgba(103, 232, 249, ${pearlGlow.toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, py + 24, 7 + Math.sin(tick * 0.06) * 1.5, 0, Math.PI * 2);
      ctx.stroke();
    } else if (m.kind === 'stone_lantern') {
      const flick = Math.floor(tick / 8 + m.x + m.y) % 2 === 0;
      ctx.fillStyle = `rgba(251, 191, 36, ${(flick ? 0.2 : 0.12).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(m.x * TILE_SIZE + 8, m.y * TILE_SIZE + 4, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = flick ? '#fef08a' : '#fb923c';
      ctx.fillRect(m.x * TILE_SIZE + 6, m.y * TILE_SIZE + 2, 4, 2);
    } else if (m.kind === 'warm_frost_lantern') {
      const flick = Math.floor(tick / 8 + m.x + m.y) % 2 === 0;
      ctx.fillStyle = `rgba(251, 191, 36, ${(flick ? 0.24 : 0.14).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(m.x * TILE_SIZE + 8, m.y * TILE_SIZE - 2, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = flick ? '#fef08a' : '#f59e0b';
      ctx.fillRect(m.x * TILE_SIZE + 6, m.y * TILE_SIZE - 3, 4, 3);
    } else if (m.kind === 'frost_brazier') {
      const flick = Math.floor(tick / 6 + m.x + m.y) % 2;
      ctx.fillStyle = flick === 0 ? '#67e8f9' : '#fef08a';
      ctx.fillRect(m.x * TILE_SIZE + 6, m.y * TILE_SIZE - 3 - flick, 4, 4);
    } else if (m.kind === 'ice_obelisk') {
      const glint = Math.sin(tick * 0.08 + m.x) > 0.2;
      if (glint) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(m.x * TILE_SIZE + 15, m.y * TILE_SIZE - 4, 2, 2);
      }
    } else if (m.kind === 'magma_brazier') {
      const flick = Math.floor(tick / 6 + m.x + m.y) % 2;
      ctx.fillStyle = flick === 0 ? '#f97316' : '#fef08a';
      ctx.fillRect(m.x * TILE_SIZE + 6, m.y * TILE_SIZE - 3 - flick, 4, 4);
      const cinderPhase = (tick * 0.025 + m.x * 0.19) % 1;
      ctx.fillStyle = `rgba(251, 146, 60, ${(1 - cinderPhase).toFixed(2)})`;
      ctx.fillRect(m.x * TILE_SIZE + 7, Math.round(m.y * TILE_SIZE - 5 - cinderPhase * 10), 2, 2);
    } else if (m.kind === 'obsidian_obelisk') {
      const pulse = Math.sin(tick * 0.08 + m.x);
      if (pulse > 0.1) {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(m.x * TILE_SIZE + 15, m.y * TILE_SIZE + 6, 2, 2);
      }
    } else if (m.kind === 'zephyr_windmill') {
      renderRotatingWindmillSails(ctx, cx, m.y * TILE_SIZE + 22, 22, tick * 0.024 + m.x);
    } else if (m.kind === 'wind_chime_pavilion') {
      const chimePhase = (tick % 100) / 100;
      if (chimePhase < 0.7) {
        const rad = 6 + chimePhase * 18;
        const alpha = Math.max(0, 0.3 * (1 - chimePhase / 0.7));
        ctx.strokeStyle = `rgba(253, 224, 71, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, m.y * TILE_SIZE + 18, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (m.kind === 'wind_brazier') {
      const bob = Math.round(Math.sin(tick * 0.09 + m.x) * 1.5);
      ctx.fillStyle = bob >= 0 ? '#5eead4' : '#fef08a';
      ctx.fillRect(m.x * TILE_SIZE + 6, m.y * TILE_SIZE - 3 - bob, 4, 4);
    } else if (m.kind === 'zephyr_obelisk') {
      const glint = Math.sin(tick * 0.08 + m.x) > 0.15;
      if (glint) {
        ctx.fillStyle = '#5eead4';
        ctx.fillRect(m.x * TILE_SIZE + 15, m.y * TILE_SIZE + 5, 2, 3);
      }
    } else if (m.kind === 'sky_banner_pole') {
      const flap = Math.floor(tick / 10 + m.x + m.y) % 2;
      ctx.fillStyle = flap === 0 ? '#2dd4bf' : '#fde047';
      ctx.fillRect(m.x * TILE_SIZE + 15, m.y * TILE_SIZE - 4 + flap, 2, 3);
    } else if (m.kind === 'iron_chain_pillar') {
      const flick = Math.floor(tick / 5 + m.x + m.y) % 2;
      ctx.fillStyle = flick === 0 ? '#f97316' : '#fef08a';
      ctx.fillRect(m.x * TILE_SIZE + 6, m.y * TILE_SIZE - 4 - flick, 4, 4);
    } else if (m.kind === 'wind_fountain') {
      const cyF = m.y * TILE_SIZE + (m.h * TILE_SIZE) / 2 + 2;
      const p = (tick * 0.04) % 1;
      // Expanding fountain surface ripple rings & symmetric crystal water arcs
      ctx.strokeStyle = `rgba(224, 242, 254, ${(0.55 * (1 - p)).toFixed(2)})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(cx, cyF, 5 + p * 8, 0, Math.PI * 2);
      ctx.stroke();
      for (const dir of [-1, 1] as const) {
        const arcP = (tick * 0.05 + (dir > 0 ? 0.5 : 0)) % 1;
        const jx = cx + dir * (3 + arcP * 7);
        const jy = cyF - 14 + arcP * arcP * 12;
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(Math.round(jx), Math.round(jy), 2, 2);
      }
    } else if (m.kind === 'sakura_onsen') {
      const py = m.y * TILE_SIZE + (m.h * TILE_SIZE) / 2 + 4;
      const p = (tick * 0.03) % 1;
      // Warm steamy lantern glow + geothermal water ripple
      ctx.fillStyle = 'rgba(251, 191, 36, 0.14)';
      ctx.beginPath();
      ctx.ellipse(cx, py, 24, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(204, 251, 241, ${(0.5 * (1 - p)).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(cx - 2, py, 6 + p * 8, 3 + p * 4, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let s = 0; s < 4; s++) {
        const sp = (tick * 0.016 + s * 0.25) % 1;
        const sx = cx - 12 + s * 8 + Math.sin(tick * 0.05 + s) * 3;
        const sy = py - 2 - sp * 18;
        ctx.fillStyle = `rgba(255, 255, 255, ${((1 - sp) * 0.56).toFixed(2)})`;
        ctx.fillRect(Math.round(sx), Math.round(sy), 4, 3);
      }
    } else if (m.kind === 'chozuya_basin') {
      // Trickling crystal spring droplet from bamboo spout into basin
      const drop = (tick * 0.06) % 1;
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(m.x * TILE_SIZE + 11, Math.round(m.y * TILE_SIZE + 17 + drop * 4), 2, 2);
    } else if (m.kind === 'ema_board') {
      // Gentle golden sun-glint on swaying wishing plaques
      if (Math.floor(tick / 14) % 2 === 0) {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(m.x * TILE_SIZE + 14 + (Math.floor(tick / 28) % 3) * 4, m.y * TILE_SIZE + 8, 2, 2);
      }
    } else if (m.kind === 'glacial_hotspring') {
      const py = m.y * TILE_SIZE + (m.h * TILE_SIZE) / 2 + 3;
      const p = (tick * 0.03) % 1;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.beginPath();
      ctx.ellipse(cx, py, 24, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(224, 242, 254, ${(0.52 * (1 - p)).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(cx - 1, py, 7 + p * 9, 4 + p * 5, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let s = 0; s < 5; s++) {
        const sp = (tick * 0.017 + s * 0.2) % 1;
        const sx = cx - 14 + s * 7 + Math.sin(tick * 0.05 + s) * 3;
        const sy = py - 2 - sp * 20;
        ctx.fillStyle = `rgba(248, 250, 252, ${((1 - sp) * 0.62).toFixed(2)})`;
        ctx.fillRect(Math.round(sx), Math.round(sy), 4, 3);
      }
    } else if (m.kind === 'polar_igloo') {
      const flick = Math.floor(tick / 10) % 2;
      ctx.fillStyle = flick === 0 ? 'rgba(251, 146, 60, 0.28)' : 'rgba(254, 240, 138, 0.34)';
      ctx.beginPath();
      ctx.arc(cx, m.y * TILE_SIZE + 23, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = flick === 0 ? '#0284c7' : '#fde047';
      ctx.fillRect(m.x * TILE_SIZE + m.w * TILE_SIZE - 4, m.y * TILE_SIZE + 2 + flick, 3, 2);
    } else if (m.kind === 'aurora_sundial') {
      const cyS = m.y * TILE_SIZE + (m.h * TILE_SIZE) / 2 + 1;
      const pulse = 0.26 + 0.18 * Math.sin(tick * 0.07);
      ctx.strokeStyle = `rgba(103, 232, 249, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cyS - 2, 11 + Math.sin(tick * 0.05) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = Math.floor(tick / 12) % 2 === 0 ? '#e879f9' : '#ffffff';
      ctx.fillRect(Math.round(cx - 1), cyS - 14, 2, 2);
    } else if (m.kind === 'magma_caldera_pool') {
      const py = m.y * TILE_SIZE + (m.h * TILE_SIZE) / 2 + 2;
      const p = (tick * 0.032) % 1;
      const magmaGlow = 0.16 + 0.08 * Math.sin(tick * 0.06);
      ctx.fillStyle = `rgba(249, 115, 22, ${magmaGlow.toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(cx, py, 32, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(254, 240, 138, ${(0.55 * (1 - p)).toFixed(2)})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(cx - 1, py, 6 + p * 10, 3 + p * 5, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let s = 0; s < 5; s++) {
        const sp = (tick * 0.02 + s * 0.2) % 1;
        const sx = cx - 12 + s * 6 + Math.sin(tick * 0.05 + s) * 3;
        const sy = py - sp * 18;
        ctx.fillStyle = sp < 0.45 ? '#fef08a' : '#f97316';
        ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
      }
    } else if (m.kind === 'dragon_skull_altar') {
      const flick = Math.floor(tick / 8) % 2;
      const py = m.y * TILE_SIZE + 11;
      ctx.fillStyle = flick === 0 ? '#fef08a' : '#ef4444';
      ctx.fillRect(Math.round(cx - 4), py, 2, 2);
      ctx.fillRect(Math.round(cx + 3), py, 2, 2);
    } else if (m.kind === 'flame_trial_crucible') {
      const cyC = m.y * TILE_SIZE + (m.h * TILE_SIZE) / 2 + 1;
      const pulse = 0.24 + 0.16 * Math.sin(tick * 0.08);
      ctx.fillStyle = 'rgba(249, 115, 22, 0.15)';
      ctx.beginPath();
      ctx.ellipse(cx, cyC, 22, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(249, 115, 22, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cyC, 12 + Math.sin(tick * 0.05) * 1.5, 0, Math.PI * 2);
      ctx.stroke();
      const flick = Math.floor(tick / 5) % 2;
      ctx.fillStyle = flick === 0 ? '#fef08a' : '#f97316';
      ctx.fillRect(Math.round(cx - 2), cyC - 11 - flick, 4, 4);
    } else if (m.kind === 'sky_observatory') {
      const glint = Math.sin(tick * 0.09) > 0.25;
      if (glint) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(cx + 18), m.y * TILE_SIZE + 2, 3, 2);
      }
      ctx.fillStyle = Math.floor(tick / 16) % 2 === 0 ? '#67e8f9' : '#fde047';
      ctx.fillRect(Math.round(cx - 1), m.y * TILE_SIZE + 1, 3, 1);
    } else if (m.kind === 'aeolian_harp_arch') {
      const p = (tick * 0.03) % 1;
      ctx.strokeStyle = `rgba(253, 224, 71, ${(0.45 * (1 - p)).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, m.y * TILE_SIZE + 16, 6 + p * 12, 0, Math.PI * 2);
      ctx.stroke();
    } else if (m.kind === 'wind_compass_pad') {
      const cyP = m.y * TILE_SIZE + (m.h * TILE_SIZE) / 2 + 1;
      const pulse = 0.25 + 0.18 * Math.sin(tick * 0.07);
      ctx.strokeStyle = `rgba(45, 212, 191, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cyP - 2, 11 + Math.sin(tick * 0.05) * 2, 0, Math.PI * 2);
      ctx.stroke();
    } else if (
      m.kind === 'royal_causeway_pillar' ||
      m.kind === 'royal_crest_arch_post' ||
      m.kind === 'royal_guardian_statue'
    ) {
      const ly =
        m.kind === 'royal_crest_arch_post' || m.kind === 'royal_guardian_statue'
          ? m.y * TILE_SIZE - 6
          : m.y * TILE_SIZE - 1;
      const pulse = 0.22 + 0.14 * Math.sin(tick * 0.075 + m.y * 0.5);
      ctx.fillStyle = `rgba(253, 224, 71, ${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(cx, ly, 6, 0, Math.PI * 2);
      ctx.fill();
      if (Math.floor(tick / 8 + m.y) % 2 === 0) {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(Math.round(cx - 1), Math.round(ly - 1), 2, 2);
      }
    } else if (m.kind === 'data_pier_beacon') {
      const ly = m.y * TILE_SIZE;
      const pulse = 0.24 + 0.16 * Math.sin(tick * 0.085 + m.y * 0.6);
      ctx.fillStyle = `rgba(56, 189, 248, ${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(cx, ly, 6, 0, Math.PI * 2);
      ctx.fill();
      if (Math.floor(tick / 10 + m.x) % 2 === 0) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(cx - 1), Math.round(ly - 1), 2, 2);
      }
    } else if (m.kind === 'sanctuary_fountain') {
      const cyF = m.y * TILE_SIZE + 17;
      const p = (tick * 0.032) % 1;
      ctx.strokeStyle = `rgba(103, 232, 249, ${(0.55 * (1 - p)).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cyF, 5 + p * 8, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const sp = (tick * 0.024 + i * 0.33) % 1;
        ctx.fillStyle = i % 2 === 0 ? '#99f6e4' : '#fef08a';
        ctx.fillRect(Math.round(cx - 4 + i * 4), Math.round(cyF - 11 - sp * 10), 2, 2);
      }
    } else if (m.kind === 'quest_waystone_board') {
      const bx = m.x * TILE_SIZE;
      const by = m.y * TILE_SIZE;
      const pulse = 0.22 + 0.18 * Math.sin(tick * 0.08);
      ctx.fillStyle = `rgba(56, 189, 248, ${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(cx, by - 1, 7, 0, Math.PI * 2);
      ctx.fill();
      // Live 4-Citadel Seal gems on Waystone Shrine tablet
      const sealGems: ReadonlyArray<[number, number, 'inferno-citadel' | 'zephyr-citadel' | 'frost-citadel' | 'celestia-citadel', string]> = [
        [bx + 11, by + 13, 'inferno-citadel', '#f97316'],
        [bx + 18, by + 13, 'zephyr-citadel', '#14b8a6'],
        [bx + 11, by + 18, 'frost-citadel', '#38bdf8'],
        [bx + 18, by + 18, 'celestia-citadel', '#f472b6'],
      ];
      for (const [gx, gy, id, col] of sealGems) {
        if (isCitadelSealUnlocked(id)) {
          ctx.fillStyle = col;
          ctx.fillRect(gx, gy, 3, 2);
        }
      }
    }
  }
}

const biomeAmbienceWeights = {
  flame: 1.0,
  cyber: 1.0,
  aqua: 1.0,
  holy: 1.0,
};

function renderBiomeAmbienceFx(
  ctx: CanvasRenderingContext2D,
  tick: number,
  view: DigiLiveViewBounds,
  playerTile?: { x: number; y: number }
): void {
  const inHub = !!playerTile && playerTile.x >= 45 && playerTile.x <= 55 && playerTile.y >= 44 && playerTile.y <= 56;
  const targets = playerTile
    ? {
        flame: !inHub && playerTile.x < 50 && playerTile.y < 50 ? 1 : 0,
        cyber: !inHub && playerTile.x >= 50 && playerTile.y < 50 ? 1 : 0,
        aqua: !inHub && playerTile.x < 50 && playerTile.y >= 50 ? 1 : 0,
        holy: !inHub && playerTile.x >= 50 && playerTile.y >= 50 ? 1 : 0,
      }
    : { flame: 1, cyber: 1, aqua: 1, holy: 1 };

  for (const key of ['flame', 'cyber', 'aqua', 'holy'] as const) {
    const tgt = targets[key];
    if (Math.abs(biomeAmbienceWeights[key] - tgt) <= 0.02) {
      biomeAmbienceWeights[key] = tgt;
    } else {
      biomeAmbienceWeights[key] += (tgt - biomeAmbienceWeights[key]) * 0.08;
    }
  }

  // Gentle Yggdrasil Golden-Cyan Sanctuary Spores when exploring File City Hub
  if (inHub || !playerTile) {
    const hubCx = 50.5 * TILE_SIZE;
    const hubCy = 50.5 * TILE_SIZE;
    if (inView(hubCx, hubCy, 190, view)) {
      for (let i = 0; i < 16; i++) {
        const angle = tick * 0.012 + i * 0.42;
        const dist = 36 + ((i * 29) % 92);
        const sx = hubCx + Math.cos(angle) * dist + Math.sin(tick * 0.03 + i) * 6;
        const sy = hubCy + Math.sin(angle) * (dist * 0.78) - ((tick * 0.18 + i * 9) % 16);
        if (!inView(sx, sy, 8, view)) continue;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(103, 232, 249, 0.72)' : 'rgba(253, 224, 71, 0.74)';
        ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
      }
    }
  }

  // Arctic Snowfall & subtle Aurora shimmer in Freezeland Fjord (SW)
  if (biomeAmbienceWeights.aqua > 0.04) {
    const cryo = DIGI_ZONES.aquaCryo;
    const cryoCx = ((cryo.xMin + cryo.xMax) / 2) * TILE_SIZE;
    const cryoCy = ((cryo.yMin + cryo.yMax) / 2) * TILE_SIZE;
    if (inView(cryoCx, cryoCy, 320, view)) {
      const wSpan = (cryo.xMax - cryo.xMin) * TILE_SIZE;
      const hSpan = (cryo.yMax - cryo.yMin) * TILE_SIZE;
      const wMul = biomeAmbienceWeights.aqua;
      for (let i = 0; i < 28; i++) {
        const sx =
          cryo.xMin * TILE_SIZE +
          ((((i * 89 + Math.sin(tick * 0.03 + i) * 18) % wSpan) + wSpan) % wSpan);
        const sy = cryo.yMin * TILE_SIZE + ((i * 67 + tick * 0.45) % hSpan);
        if (!inView(sx, sy, 12, view)) continue;
        ctx.fillStyle =
          i % 3 === 0
            ? `rgba(186, 230, 253, ${(0.78 * wMul).toFixed(2)})`
            : `rgba(248, 250, 252, ${(0.75 * wMul).toFixed(2)})`;
        ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
      }
    }
  }

  // Golden sun-motes & fluttering cherry blossom petals in Native Forest (SE)
  if (biomeAmbienceWeights.holy > 0.04) {
    const holy = DIGI_ZONES.verdantHoly;
    const holyCx = ((holy.xMin + holy.xMax) / 2) * TILE_SIZE;
    const holyCy = ((holy.yMin + holy.yMax) / 2) * TILE_SIZE;
    if (inView(holyCx, holyCy, 320, view)) {
      const wSpan = (holy.xMax - holy.xMin) * TILE_SIZE;
      const hSpan = (holy.yMax - holy.yMin) * TILE_SIZE;
      const wMul = biomeAmbienceWeights.holy;
      for (let i = 0; i < 24; i++) {
        const mx =
          holy.xMin * TILE_SIZE +
          ((((i * 97 + Math.sin(tick * 0.02 + i) * 24) % wSpan) + wSpan) % wSpan);
        const my = holy.yMin * TILE_SIZE + ((i * 73 + tick * 0.25) % hSpan);
        if (!inView(mx, my, 12, view)) continue;
        const flap = Math.floor(tick / 8 + i) % 2;
        ctx.fillStyle =
          i % 3 === 0
            ? `rgba(254, 240, 138, ${(0.8 * wMul).toFixed(2)})`
            : i % 3 === 1
              ? `rgba(251, 207, 232, ${(0.85 * wMul).toFixed(2)})`
              : `rgba(134, 239, 172, ${(0.75 * wMul).toFixed(2)})`;
        ctx.fillRect(Math.round(mx), Math.round(my), 2 + flap, 2);
      }
    }
  }

  // Rising caldera cinder embers in Mount Infinity Highlands (NW)
  if (biomeAmbienceWeights.flame > 0.04) {
    const flame = DIGI_ZONES.flameDragon;
    const flameCx = ((flame.xMin + flame.xMax) / 2) * TILE_SIZE;
    const flameCy = ((flame.yMin + flame.yMax) / 2) * TILE_SIZE;
    if (inView(flameCx, flameCy, 300, view)) {
      const wSpan = (flame.xMax - flame.xMin) * TILE_SIZE;
      const hSpan = (flame.yMax - flame.yMin) * TILE_SIZE;
      const wMul = biomeAmbienceWeights.flame;
      for (let i = 0; i < 22; i++) {
        const ex =
          flame.xMin * TILE_SIZE +
          ((((i * 113 + Math.sin(tick * 0.025 + i) * 14) % wSpan) + wSpan) % wSpan);
        const ey =
          flame.yMin * TILE_SIZE +
          (((hSpan - ((tick * 0.38 + i * 79) % hSpan)) % hSpan + hSpan) % hSpan);
        if (!inView(ex, ey, 12, view)) continue;
        ctx.fillStyle =
          i % 2 === 0
            ? `rgba(251, 146, 60, ${(0.78 * wMul).toFixed(2)})`
            : `rgba(254, 240, 138, ${(0.72 * wMul).toFixed(2)})`;
        ctx.fillRect(Math.round(ex), Math.round(ey), 2, 2);
      }
    }
  }

  // Zephyr Highlands (NE) thin horizontal wind streaks & drifting dandelion seeds
  if (biomeAmbienceWeights.cyber > 0.04) {
    const zephyr = DIGI_ZONES.cyberSteel;
    const zephyrCx = ((zephyr.xMin + zephyr.xMax) / 2) * TILE_SIZE;
    const zephyrCy = ((zephyr.yMin + zephyr.yMax) / 2) * TILE_SIZE;
    if (inView(zephyrCx, zephyrCy, 320, view)) {
      const wSpan = (zephyr.xMax - zephyr.xMin) * TILE_SIZE;
      const hSpan = (zephyr.yMax - zephyr.yMin) * TILE_SIZE;
      const wMul = biomeAmbienceWeights.cyber;
      for (let i = 0; i < 20; i++) {
        const wx = zephyr.xMin * TILE_SIZE + ((i * 83 + tick * 1.15) % wSpan);
        const wy =
          zephyr.yMin * TILE_SIZE +
          ((((i * 61 + Math.sin(tick * 0.028 + i) * 14) % hSpan) + hSpan) % hSpan);
        if (!inView(wx, wy, 18, view)) continue;
        if (i % 3 === 0) {
          ctx.fillStyle = `rgba(240, 253, 250, ${(0.65 * wMul).toFixed(2)})`;
          ctx.fillRect(Math.round(wx), Math.round(wy), 12 + (i % 2) * 5, 1);
        } else {
          ctx.fillStyle =
            i % 2 === 0
              ? `rgba(255, 255, 255, ${(0.82 * wMul).toFixed(2)})`
              : `rgba(167, 243, 208, ${(0.82 * wMul).toFixed(2)})`;
          ctx.fillRect(Math.round(wx), Math.round(wy), 2, 2);
        }
      }
    }
  }
}

export function renderDigiWorldLiveFx(
  ctx: CanvasRenderingContext2D,
  tick: number,
  view: DigiLiveViewBounds,
  playerTile?: { x: number; y: number }
): void {
  ctx.save();

  // 1. Ocean surf, river glints, steamy lava-falls & crystal frozen pond
  renderOceanAndHydrologyFx(ctx, tick, view);

  // 2. Tethered Sky-Airship, moored wooden beach rowboat & hidden Warp Seal rings
  renderMaritimeVesselsAndSealsFx(ctx, tick, view);

  // 2b. Four Cardinal Portal Archway Vortices & Runic Halos
  renderCardinalPortalVorticesFx(ctx, tick, view);

  // 3. Gentle traveling bridge conduit glints feeding File City Sanctuary
  for (const pk of BRIDGE_CONDUIT_GLINTS) {
    const t = (tick * pk.speed + pk.offset) % 1;
    const wx = (pk.x0 + (pk.x1 - pk.x0) * t) * TILE_SIZE;
    const wy = (pk.y0 + (pk.y1 - pk.y0) * t) * TILE_SIZE;
    if (!inView(wx, wy, 20, view)) continue;
    ctx.fillStyle = pk.col;
    ctx.fillRect(Math.round(wx) - 2, Math.round(wy) - 2, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(wx) - 1, Math.round(wy) - 1, 2, 2);
  }

  // 4. Docked DigiDex Root Console hologram ring & Yggdrasil bark sap pulses
  const plazaCx = (DIGI_PLAZA_CONSOLE.x + DIGI_PLAZA_CONSOLE.w / 2) * TILE_SIZE;
  const plazaCy = (DIGI_PLAZA_CONSOLE.y + DIGI_PLAZA_CONSOLE.h / 2) * TILE_SIZE;
  if (inView(plazaCx, plazaCy, 140, view)) {
    const ringAlpha = 0.16 + 0.14 * Math.sin(tick * 0.06);
    ctx.strokeStyle = `rgba(56, 189, 248, ${ringAlpha.toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(plazaCx, plazaCy + 4, 24 + Math.sin(tick * 0.05) * 2, 0, Math.PI * 2);
    ctx.stroke();

    // Golden Yggdrasil root sanctuary ring & ascending helical sap pulses along braided lower collar
    const treeCx = (DIGI_YGGDRASIL.x + DIGI_YGGDRASIL.w / 2) * TILE_SIZE;
    const baseY = (DIGI_YGGDRASIL.y + DIGI_YGGDRASIL.h) * TILE_SIZE;
    const goldAura = 0.08 + 0.06 * Math.sin(tick * 0.045);
    ctx.strokeStyle = `rgba(250, 204, 21, ${goldAura.toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(treeCx, baseY - 10, 126 + Math.sin(tick * 0.03) * 3, 36, 0, 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 4; s++) {
      const sapPhase = (tick * 0.022 + s * 0.25) % 1;
      const sapY = Math.round(baseY - 22 - sapPhase * 42);
      const spineX = evalYggdrasilTrunkSpineX(sapY);
      const helixOffset = Math.sin(sapPhase * Math.PI * 3.1 + s * 1.57) * 16;
      ctx.fillStyle = s % 2 === 0 ? '#fef08a' : '#f59e0b';
      ctx.fillRect(Math.round(spineX + helixOffset), sapY, 2, 4);
    }

    // 4-Citadel Convergence Sacred Circle around Yggdrasil Plaza when all 4 Citadel Seals are awake
    const all4Seals =
      isCitadelSealUnlocked('inferno-citadel') &&
      isCitadelSealUnlocked('zephyr-citadel') &&
      isCitadelSealUnlocked('frost-citadel') &&
      isCitadelSealUnlocked('celestia-citadel');
    if (all4Seals) {
      const convCols = ['#f97316', '#14b8a6', '#38bdf8', '#f472b6'] as const;
      for (let i = 0; i < 4; i++) {
        const a = tick * 0.035 + (i * Math.PI) / 2;
        const ox = Math.round(treeCx + Math.cos(a) * 68);
        const oy = Math.round(baseY - 8 + Math.sin(a) * 32);
        ctx.fillStyle = convCols[i];
        ctx.fillRect(ox - 2, oy - 2, 4, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ox - 1, oy - 1, 2, 2);
      }
    }

    // Expanding Root Pulse Shockwave triggered from Yggdrasil Commune / Right Panel
    if (yggdrasilPulseTicks > 0) {
      yggdrasilPulseTicks -= 1;
      const p = 1 - yggdrasilPulseTicks / 70;
      const alpha = Math.max(0, 1 - p);
      ctx.strokeStyle = yggdrasilPulseColor;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(treeCx, baseY - 6, 28 + p * 145, 18 + p * 95, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(treeCx, baseY - 6, 16 + p * 110, 10 + p * 72, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  // 5. Landmark animations (Windmills, Fountains, Koi Pond, Braziers, Lanterns, Flagship FX)
  renderMonumentFx(ctx, tick, view);

  // 6. Quadrant-gated dynamic atmosphere particles
  renderBiomeAmbienceFx(ctx, tick, view, playerTile);

  // 7. Ambient Living World Wildlife (Soaring coastal gulls, Mirror Lake Koi & elemental fireflies)
  renderBiomeWildlifeFx(ctx, tick, view);

  ctx.restore();
}

function renderBiomeWildlifeFx(
  ctx: CanvasRenderingContext2D,
  tick: number,
  view: DigiLiveViewBounds
): void {
  // 1. Four gentle Mirror Lake koi fish swimming along central hub canal
  const lakeCx = 50 * TILE_SIZE;
  const lakeCy = 50 * TILE_SIZE;
  if (inView(lakeCx, lakeCy, 240, view)) {
    for (let i = 0; i < 4; i++) {
      const ang = tick * 0.014 * (i % 2 === 0 ? 1 : -1) + (i * Math.PI) / 2;
      const kx = Math.round(lakeCx + Math.cos(ang) * 184);
      const ky = Math.round(lakeCy + Math.sin(ang) * 164);
      if (!inView(kx, ky, 12, view)) continue;
      ctx.fillStyle = i % 2 === 0 ? '#f97316' : '#fef08a';
      ctx.fillRect(kx - 1, ky - 1, 3, 2);
    }
  }

  // 2. Four soaring white coastal seagulls over Celestia Bay & Skywind coast
  for (const [gxBase, gyBase, rX, rY, speed] of [
    [88 * TILE_SIZE, 83 * TILE_SIZE, 48, 22, 0.018],
    [91 * TILE_SIZE, 77 * TILE_SIZE, 36, 18, -0.022],
    [92 * TILE_SIZE, 24 * TILE_SIZE, 42, 20, 0.02],
    [62 * TILE_SIZE, 91 * TILE_SIZE, 46, 18, -0.017],
  ] as const) {
    if (!inView(gxBase, gyBase, 80, view)) continue;
    const gx = Math.round(gxBase + Math.cos(tick * speed) * rX);
    const gy = Math.round(gyBase + Math.sin(tick * speed) * rY);
    const wingUp = Math.floor(tick / 12) % 2 === 0;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.fillRect(gx - 1, gy + 7, 3, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(gx, gy, 2, 2);
    ctx.fillRect(gx - 3, gy + (wingUp ? -1 : 1), 3, 1);
    ctx.fillRect(gx + 2, gy + (wingUp ? -1 : 1), 3, 1);
  }

  // 3. Drifting Volcanic Fireflies (NW) & Glacial Aurora Wisps (SW)
  for (const [bx, by, col] of [
    [16 * TILE_SIZE, 39 * TILE_SIZE, '#fde047'],
    [29 * TILE_SIZE, 22 * TILE_SIZE, '#fb923c'],
    [15 * TILE_SIZE, 64 * TILE_SIZE, '#67e8f9'],
    [34 * TILE_SIZE, 78 * TILE_SIZE, '#e879f9'],
  ] as const) {
    if (!inView(bx, by, 40, view)) continue;
    const fx = Math.round(bx + Math.sin(tick * 0.032 + by) * 14);
    const fy = Math.round(by + Math.cos(tick * 0.026 + bx) * 9);
    ctx.fillStyle = col;
    ctx.fillRect(fx, fy, 2, 2);
  }
}

let yggdrasilCanopyAlpha = 1.0;
let celestiaCitadelAlpha = 1.0;
let frostPalaceAlpha = 1.0;
let infernoCitadelAlpha = 1.0;
let zephyrCitadelAlpha = 1.0;

/**
 * 2.5D Overhead Canopy & Colossal Citadel Pass rendered AFTER player, followers & Digimon
 * so trainers can walk smoothly behind both colossal World Tree Yggdrasil and Celestia Citadel,
 * fading each structure's opacity cleanly to 0.38 on occlusion.
 */
export function renderDigiWorldOverheads(
  ctx: CanvasRenderingContext2D,
  tick: number,
  view: DigiLiveViewBounds,
  focus?: DigiOverheadsFocus
): void {
  const occluded =
    !!focus &&
    (isPointOccludedByYggdrasilCanopy(focus.px, focus.py, focus.boxHalfW ?? 12, focus.boxH ?? 34) ||
      (focus.fx !== undefined &&
        focus.fy !== undefined &&
        isPointOccludedByYggdrasilCanopy(focus.fx, focus.fy, 16, 34)));

  const targetAlpha = occluded ? 0.38 : 1.0;
  if (Math.abs(yggdrasilCanopyAlpha - targetAlpha) <= 0.008) {
    yggdrasilCanopyAlpha = targetAlpha;
  } else {
    yggdrasilCanopyAlpha += (targetAlpha - yggdrasilCanopyAlpha) * 0.22;
  }

  const pos = DIGI_YGGDRASIL_CANOPY_WORLD_POS;
  if (
    pos.x + pos.w >= view.x0 &&
    pos.x <= view.x1 &&
    pos.y + pos.h >= view.y0 &&
    pos.y <= view.y1
  ) {
    ctx.save();
    ctx.globalAlpha = yggdrasilCanopyAlpha;
    const canopy = getCentralYggdrasilCanopyCanvas();
    ctx.drawImage(canopy, Math.round(pos.x), Math.round(pos.y));

    // 0. Subtle Sacred Diagonal Sunbeams (god-rays) slanting down-right across upper canopy gaps
    for (let g = 0; g < 3; g++) {
      const gx = pos.x + 170 + g * 124;
      const gy = pos.y + 88 + (g % 2) * 28;
      const beamAlpha = 0.048 + 0.024 * Math.sin(tick * 0.025 + g * 1.4);
      ctx.fillStyle = `rgba(254, 249, 195, ${beamAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + 26, gy);
      ctx.lineTo(gx + 108, gy + 186);
      ctx.lineTo(gx + 76, gy + 186);
      ctx.closePath();
      ctx.fill();
    }

    // 1. Braided S-Trunk Crystal-Cyan & Gold Digital Data Vein Pulses ascending up into crown
    for (let i = 0; i < 8; i++) {
      const phase = (tick * 0.009 + i * 0.125) % 1;
      const wy = 776 - phase * 296;
      const spineX = evalYggdrasilTrunkSpineX(wy);
      const mx = spineX + Math.sin(tick * 0.045 + i * 1.9 + phase * 6.5) * 14;
      ctx.fillStyle = i % 2 === 0 ? '#67e8f9' : '#fef08a';
      ctx.fillRect(Math.round(mx), Math.round(wy), 2, 3);
    }

    // 2. Drifting Emerald-Chartreuse Sanctuary Leaves swaying softly down from canopy billows
    const cx = pos.x + pos.w / 2;
    const crownSpanH = pos.h - 210;
    for (let i = 0; i < 18; i++) {
      const phase = (tick * 0.009 + i * 0.056) % 1;
      const mx = cx - 252 + ((i * 61) % 504) + Math.sin(tick * 0.032 + i * 1.3) * 12;
      const my = pos.y + 38 + phase * crownSpanH;
      ctx.fillStyle = i % 3 === 0 ? '#aee864' : i % 3 === 1 ? '#50a843' : '#7bd050';
      ctx.fillRect(Math.round(mx), Math.round(my), i % 2 === 0 ? 3 : 2, 2);
    }

    // 3. Rhythmic Sunlit Crown Dew Glints across top emerald sanctuary domes
    for (let i = 0; i < 14; i++) {
      const pulse = Math.sin(tick * 0.06 + i * 1.7);
      if (pulse <= 0.15) continue;
      const gx = cx - 210 + ((i * 89) % 420);
      const gy = pos.y + 34 + ((i * 53) % 148);
      ctx.fillStyle = i % 2 === 0 ? '#fff7c2' : '#dcf994';
      ctx.fillRect(Math.round(gx), Math.round(gy), pulse > 0.72 ? 2 : 1, pulse > 0.72 ? 2 : 1);
    }
    ctx.restore();
  }

  // Pass B: Colossal 5-Story Celestia Imperial Citadel (SE Sanctuary)
  const citadelOccluded =
    !!focus &&
    (isPointOccludedByCelestiaCitadel(focus.px, focus.py, focus.boxHalfW ?? 12, focus.boxH ?? 34) ||
      (focus.fx !== undefined &&
        focus.fy !== undefined &&
        isPointOccludedByCelestiaCitadel(focus.fx, focus.fy, 16, 34)));

  const targetCitadelAlpha = citadelOccluded ? 0.38 : 1.0;
  if (Math.abs(celestiaCitadelAlpha - targetCitadelAlpha) <= 0.008) {
    celestiaCitadelAlpha = targetCitadelAlpha;
  } else {
    celestiaCitadelAlpha += (targetCitadelAlpha - celestiaCitadelAlpha) * 0.22;
  }

  const cPos = DIGI_CELESTIA_CITADEL_WORLD_POS;
  if (
    cPos.x + cPos.w >= view.x0 &&
    cPos.x <= view.x1 &&
    cPos.y + cPos.h >= view.y0 &&
    cPos.y <= view.y1
  ) {
    ctx.save();
    ctx.globalAlpha = celestiaCitadelAlpha;
    const citadel = getColossalCelestiaCitadelCanvas();
    ctx.drawImage(citadel, Math.round(cPos.x), Math.round(cPos.y));

    const ccx = cPos.x + cPos.w / 2;
    // Sovereign Golden-Cyan Halo around Balanced Nine-Ring Hoju Finial (`cPos.y + 90`)
    const spirePulse = 0.22 + 0.16 * Math.sin(tick * 0.055);
    ctx.strokeStyle = `rgba(253, 224, 71, ${spirePulse.toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ccx, cPos.y + 90, 18 + Math.sin(tick * 0.04) * 2.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(103, 232, 249, ${(spirePulse * 0.85).toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(ccx, cPos.y + 90, 11, 0, Math.PI * 2);
    ctx.stroke();

    // Warm paper chochin lantern amber glow pulses along Celestia eaves
    const lanternGlow = 0.2 + 0.12 * Math.sin(tick * 0.08);
    ctx.fillStyle = `rgba(251, 146, 60, ${lanternGlow.toFixed(2)})`;
    for (const [lx, ly] of [
      [ccx - 84, cPos.y + 388],
      [ccx + 84, cPos.y + 388],
      [ccx - 64, cPos.y + 328],
      [ccx + 64, cPos.y + 328],
    ] as const) {
      ctx.beginPath();
      ctx.arc(lx, ly, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Levitating Radiant Sovereign Crystal Core inside towering Sapphire Portal
    const coreBob = Math.round(Math.sin(tick * 0.065) * 2.5);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(Math.round(ccx - 4), Math.round(cPos.y + 408 + coreBob), 8, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(ccx - 2), Math.round(cPos.y + 410 + coreBob), 4, 5);

    // Drifting Pink Sakura Petals & Warm Temple Gold Sparkles over Citadel Roofs
    for (let i = 0; i < 22; i++) {
      const phase = (tick * 0.011 + i * 0.047) % 1;
      const px = ccx - 210 + ((i * 53) % 420) + Math.sin(tick * 0.035 + i) * 10;
      const py = cPos.y + 106 + phase * 315;
      ctx.fillStyle = i % 3 === 0 ? '#fde047' : i % 3 === 1 ? '#f9a8d4' : '#ffffff';
      ctx.fillRect(Math.round(px), Math.round(py), i % 2 === 0 ? 3 : 2, 2);
    }
    ctx.restore();
  }

  // Pass C: Colossal Frostspire Aurora Citadel (SW Sanctuary)
  const frostOccluded =
    !!focus &&
    (isPointOccludedByFrostPalace(focus.px, focus.py, focus.boxHalfW ?? 12, focus.boxH ?? 34) ||
      (focus.fx !== undefined &&
        focus.fy !== undefined &&
        isPointOccludedByFrostPalace(focus.fx, focus.fy, 16, 34)));

  const targetFrostAlpha = frostOccluded ? 0.38 : 1.0;
  if (Math.abs(frostPalaceAlpha - targetFrostAlpha) <= 0.008) {
    frostPalaceAlpha = targetFrostAlpha;
  } else {
    frostPalaceAlpha += (targetFrostAlpha - frostPalaceAlpha) * 0.22;
  }

  const fPos = DIGI_FROST_PALACE_WORLD_POS;
  if (
    fPos.x + fPos.w >= view.x0 &&
    fPos.x <= view.x1 &&
    fPos.y + fPos.h >= view.y0 &&
    fPos.y <= view.y1
  ) {
    ctx.save();
    ctx.globalAlpha = frostPalaceAlpha;
    const frostPalace = getColossalFrostPalaceCanvas();
    ctx.drawImage(frostPalace, Math.round(fPos.x), Math.round(fPos.y));

    const fcx = fPos.x + fPos.w / 2;
    // Smooth undulating Emerald-Teal & Violet Aurora Borealis Shimmer behind upper crystal spires (zero stripes!)
    const aurAlpha = 0.08 + 0.05 * Math.sin(tick * 0.04);
    const aurPhase = Math.sin(tick * 0.025) * 14;
    for (const [ox, oy, rx, ry, rot, col] of [
      [fcx - 36 + aurPhase, fPos.y + 88, 118, 18, -0.14, `rgba(45, 212, 191, ${aurAlpha.toFixed(2)})`],
      [fcx + 42 - aurPhase * 0.8, fPos.y + 78, 108, 16, 0.16, `rgba(167, 139, 250, ${aurAlpha.toFixed(2)})`],
      [fcx + 8 + aurPhase * 0.5, fPos.y + 106, 94, 14, 0.04, `rgba(56, 189, 248, ${(aurAlpha * 0.85).toFixed(2)})`],
    ] as const) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(ox, oy, rx, ry, rot, 0, Math.PI * 2);
      ctx.fill();
    }

    // Diamond-Cyan & Emerald Aurora Snowflake Crown Beacon pulsing at Spire Peak (`fPos.y + 62`)
    const starPulse = 0.28 + 0.18 * Math.sin(tick * 0.06);
    ctx.strokeStyle = `rgba(103, 232, 249, ${starPulse.toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(fcx, fPos.y + 62, 19 + Math.sin(tick * 0.045) * 2.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(52, 211, 153, ${(starPulse * 0.85).toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(fcx, fPos.y + 62, 11, 0, Math.PI * 2);
    ctx.stroke();

    // Glowing Cyan & Ice-Violet Crystal Lantern Halos aligned to real portal & staircase lanterns
    const lanternPulse = 0.24 + 0.14 * Math.sin(tick * 0.075);
    for (const [sx, sy] of [
      [fcx - 29, fPos.y + 428],
      [fcx + 29, fPos.y + 428],
      [fcx - 47, fPos.y + 480],
      [fcx + 47, fPos.y + 480],
      [fcx - 47, fPos.y + 512],
      [fcx + 47, fPos.y + 512],
    ] as const) {
      ctx.fillStyle = `rgba(103, 232, 249, ${lanternPulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing Pointed Crystal Arch & Lower Portal Diamond Prism Shimmer
    const archPulse = 0.2 + 0.14 * Math.sin(tick * 0.055);
    ctx.fillStyle =
      Math.floor(tick / 45) % 2 === 0
        ? `rgba(56, 189, 248, ${archPulse.toFixed(2)})`
        : `rgba(167, 139, 250, ${archPulse.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(fcx, fPos.y + 328, 14, 0, Math.PI * 2);
    ctx.fill();

    const prismBob = Math.round(Math.sin(tick * 0.065) * 2.5);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(Math.round(fcx - 4), Math.round(fPos.y + 406 + prismBob), 8, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(fcx - 2), Math.round(fPos.y + 408 + prismBob), 4, 5);

    // 28 Diamond Frost Crystals & Aurora Sparkles drifting across the crystal spires
    for (let i = 0; i < 28; i++) {
      const phase = (tick * 0.012 + i * 0.036) % 1;
      const sx = fcx - 210 + ((i * 49) % 420) + Math.sin(tick * 0.036 + i) * 9;
      const sy = fPos.y + 48 + phase * 365;
      ctx.fillStyle = i % 3 === 0 ? '#67e8f9' : i % 3 === 1 ? '#c084fc' : '#ffffff';
      ctx.fillRect(Math.round(sx), Math.round(sy), i % 4 === 0 ? 3 : 2, 2);
    }
    ctx.restore();
  }

  // Pass D: Colossal Obsidian Dragon Citadel (NW Mount Infinity)
  const infernoOccluded =
    !!focus &&
    (isPointOccludedByInfernoCitadel(focus.px, focus.py, focus.boxHalfW ?? 12, focus.boxH ?? 34) ||
      (focus.fx !== undefined &&
        focus.fy !== undefined &&
        isPointOccludedByInfernoCitadel(focus.fx, focus.fy, 16, 34)));

  const targetInfernoAlpha = infernoOccluded ? 0.38 : 1.0;
  if (Math.abs(infernoCitadelAlpha - targetInfernoAlpha) <= 0.008) {
    infernoCitadelAlpha = targetInfernoAlpha;
  } else {
    infernoCitadelAlpha += (targetInfernoAlpha - infernoCitadelAlpha) * 0.22;
  }

  const iPos = DIGI_INFERNO_CITADEL_WORLD_POS;
  if (
    iPos.x + iPos.w >= view.x0 &&
    iPos.x <= view.x1 &&
    iPos.y + iPos.h >= view.y0 &&
    iPos.y <= view.y1
  ) {
    ctx.save();
    ctx.globalAlpha = infernoCitadelAlpha;
    const infernoCitadel = getColossalInfernoCitadelCanvas();
    ctx.drawImage(infernoCitadel, Math.round(iPos.x), Math.round(iPos.y));

    const icx = iPos.x + iPos.w / 2;
    // Soft undulating volcanic firelight aura behind spires + Blazing Inferno Moon corona (`iPos.y + 72`)
    const moonPulse = 0.24 + 0.16 * Math.sin(tick * 0.055);
    const aurShift = Math.sin(tick * 0.03) * 10;
    ctx.fillStyle = `rgba(249, 115, 22, ${(moonPulse * 0.45).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(icx + aurShift, iPos.y + 150, 88, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(250, 204, 21, ${moonPulse.toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(icx, iPos.y + 72, 21 + Math.sin(tick * 0.045) * 2.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(254, 240, 138, ${(moonPulse * 0.85).toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(icx, iPos.y + 72, 13, 0, Math.PI * 2);
    ctx.stroke();

    // 6 Roaring Fire-Brazier Halos & Dancing Flame Sparks (portal + upper/lower stair braziers)
    const torchPulse = 0.16 + 0.1 * Math.sin(tick * 0.085);
    const flameFlick = Math.floor(tick / 5) % 2;
    for (const [tx, ty] of [
      [icx - 31, iPos.y + 432],
      [icx + 31, iPos.y + 432],
      [icx - 44, iPos.y + 464],
      [icx + 44, iPos.y + 464],
      [icx - 54, iPos.y + 506],
      [icx + 54, iPos.y + 506],
    ] as const) {
      ctx.fillStyle = `rgba(249, 115, 22, ${torchPulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(tx, ty, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = flameFlick === 0 ? '#fde047' : '#f97316';
      ctx.fillRect(Math.round(tx - 1), Math.round(ty - 3 - flameFlick), 2, 4);
    }

    // Tiered Gothic Sanctuary & Incandescent Portal Heart Glow
    const wheelPulse = 0.2 + 0.14 * Math.sin(tick * 0.055);
    ctx.fillStyle =
      Math.floor(tick / 36) % 2 === 0
        ? `rgba(249, 115, 22, ${wheelPulse.toFixed(2)})`
        : `rgba(250, 204, 21, ${wheelPulse.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(icx, iPos.y + 214, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(icx, iPos.y + 282, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(icx, iPos.y + 402, 15, 0, Math.PI * 2);
    ctx.fill();

    const coreBob = Math.round(Math.sin(tick * 0.07) * 2);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(Math.round(icx - 3), Math.round(iPos.y + 398 + coreBob), 6, 8);
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(Math.round(icx - 1), Math.round(iPos.y + 399 + coreBob), 2, 5);

    // 32 Swirling Volcanic Embers & Golden Ash Sparks rising across the Cathedral
    for (let i = 0; i < 32; i++) {
      const phase = (tick * 0.013 + i * 0.031) % 1;
      const sx = icx - 162 + ((i * 41) % 324) + Math.sin(tick * 0.038 + i) * 9;
      const sy = iPos.y + 420 - phase * 360;
      ctx.fillStyle = i % 3 === 0 ? '#f97316' : i % 3 === 1 ? '#fde047' : '#ef4444';
      ctx.fillRect(Math.round(sx), Math.round(sy), i % 4 === 0 ? 3 : 2, 2);
    }
    ctx.restore();
  }

  // Pass E: Colossal Skywind Aether Citadel (NE Zephyr Highlands)
  const zephyrOccluded =
    !!focus &&
    (isPointOccludedByZephyrCitadel(focus.px, focus.py, focus.boxHalfW ?? 12, focus.boxH ?? 34) ||
      (focus.fx !== undefined &&
        focus.fy !== undefined &&
        isPointOccludedByZephyrCitadel(focus.fx, focus.fy, 16, 34)));

  const targetZephyrAlpha = zephyrOccluded ? 0.38 : 1.0;
  if (Math.abs(zephyrCitadelAlpha - targetZephyrAlpha) <= 0.008) {
    zephyrCitadelAlpha = targetZephyrAlpha;
  } else {
    zephyrCitadelAlpha += (targetZephyrAlpha - zephyrCitadelAlpha) * 0.22;
  }

  const zPos = DIGI_ZEPHYR_CITADEL_WORLD_POS;
  if (
    zPos.x + zPos.w >= view.x0 &&
    zPos.x <= view.x1 &&
    zPos.y + zPos.h >= view.y0 &&
    zPos.y <= view.y1
  ) {
    ctx.save();
    ctx.globalAlpha = zephyrCitadelAlpha;
    const zephyrCitadel = getColossalZephyrCitadelCanvas();
    ctx.drawImage(zephyrCitadel, Math.round(zPos.x), Math.round(zPos.y));

    const zcx = zPos.x + zPos.w / 2;
    // Soft undulating sunlit cerulean & gold radiance behind Royal Sapphire Dome (`zPos.y + 140`)
    const haloPulse = 0.24 + 0.16 * Math.sin(tick * 0.055);
    const aurShift = Math.sin(tick * 0.03) * 10;
    ctx.fillStyle = `rgba(56, 189, 248, ${(haloPulse * 0.45).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(zcx + aurShift, zPos.y + 140, 82, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pulsing Celestial Crown Wind-Star Halo (`zcx, zPos.y + 74`)
    ctx.strokeStyle = `rgba(56, 189, 248, ${haloPulse.toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(zcx, zPos.y + 74, 18 + Math.sin(tick * 0.045) * 2.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(253, 224, 71, ${(haloPulse * 0.85).toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(zcx, zPos.y + 74, 11, 0, Math.PI * 2);
    ctx.stroke();

    // Sapphire Star-Rose Medallion & Upper Sanctuary Diamond Shimmer
    const gemPulse = 0.2 + 0.14 * Math.sin(tick * 0.06);
    ctx.fillStyle =
      Math.floor(tick / 36) % 2 === 0
        ? `rgba(56, 189, 248, ${gemPulse.toFixed(2)})`
        : `rgba(253, 224, 71, ${gemPulse.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(zcx, zPos.y + 276, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(zcx, zPos.y + 324, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(zcx, zPos.y + 402, 16, 0, Math.PI * 2);
    ctx.fill();

    // Luminous Aether Fountain Pulse inside Portal & Sparkling Basin Spray (`zcx, zPos.y + 516`)
    const sprayBob = Math.round(Math.sin(tick * 0.07) * 2.5);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(Math.round(zcx - 3), Math.round(zPos.y + 400 + sprayBob), 6, 9);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(zcx - 1), Math.round(zPos.y + 402 + sprayBob), 2, 5);

    for (let s = 0; s < 5; s++) {
      const fPhase = (tick * 0.03 + s * 0.2) % 1;
      const fx = Math.round(zcx + (s - 2) * 5 + Math.sin(tick * 0.08 + s) * 2);
      const fy = Math.round(zPos.y + 528 - Math.sin(fPhase * Math.PI) * 14);
      ctx.fillStyle = s % 2 === 0 ? '#ffffff' : '#7dd3fc';
      ctx.fillRect(fx, fy, 2, 2);
    }

    // Sparkling Sunlit Ripples on Twin Celestial Mirror Pools (`zcx ± 100, zPos.y + 470`)
    for (const dir of [-1, 1] as const) {
      const rx = zcx + dir * 100 + Math.round(Math.sin(tick * 0.04 + dir) * 6);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(rx - 2, Math.round(zPos.y + 470), 4, 1);
    }

    // 28 Sunlit Skywind Breeze Streaks, Azure Mist & Golden Star Sparkles
    for (let i = 0; i < 28; i++) {
      const phase = (tick * 0.015 + i * 0.036) % 1;
      const sx = zcx - 156 + phase * 312;
      const sy = zPos.y + 70 + ((i * 39) % 345) + Math.sin(tick * 0.036 + i) * 7;
      if (i % 4 === 0) {
        ctx.fillStyle = 'rgba(224, 242, 254, 0.8)';
        ctx.fillRect(Math.round(sx), Math.round(sy), 7, 1);
      } else {
        ctx.fillStyle = i % 3 === 0 ? '#7dd3fc' : i % 3 === 1 ? '#ffffff' : '#fde047';
        ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
      }
    }
    ctx.restore();
  }

  // Pass F: 4 Sculpted 2.5D Walk-Under Triumphal Archways across all 4 Portal Avenues
  drawPortalAvenueArchOverheads(ctx, tick, view, focus);
}
