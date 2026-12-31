import {
  DARK_CASTLE_BRIDGES,
  DARK_CASTLE_COLS,
  DARK_CASTLE_ROWS,
  DarkZone,
  getDarkCastleZones,
} from '../darkCastleMap';
import { TILE_SIZE } from '../sprites';
import type { TownMap } from '../types';
import {
  drawAmethystCrystalCluster,
  drawBridgeRunePylon,
  drawCrimsonRoseBush,
  drawDeadTree,
  drawGroundShadow,
  drawIronFenceSegment,
  drawPixelChain,
  drawPixelEllipse,
  drawPixelEllipseRing,
  hash2,
  pxRect,
} from './darkCastleArtHelpers';

const T = TILE_SIZE;

function isElevated(v: number): boolean {
  return v !== DarkZone.VOID && v !== DarkZone.LAVA;
}

/** Curated gnarled dead trees framing cliffs & graveyard (all sit on solid DarkZone.ROCK tiles on 50x50). */
const CLIFF_DEAD_TREES: ReadonlyArray<{ x: number; y: number; scale: number; v: number }> = [
  // NW North & West rim framing enlarged Shadow Cathedral & sculpted back ridge
  { x: 2, y: 11, scale: 1.0, v: 0 },
  { x: 5, y: 6, scale: 0.9, v: 3 },
  { x: 12, y: 6, scale: 0.9, v: 2 },
  { x: 14, y: 10, scale: 1.0, v: 1 },
  { x: 3, y: 15, scale: 1.0, v: 2 },
  { x: 3, y: 22, scale: 1.2, v: 3 },
  { x: 13, y: 18, scale: 1.0, v: 5 },
  // NE North & East rim framing enlarged Crimson Forge
  { x: 34, y: 8, scale: 1.0, v: 4 },
  { x: 47, y: 11, scale: 1.2, v: 5 },
  { x: 46, y: 17, scale: 1.0, v: 0 },
  { x: 45, y: 23, scale: 1.2, v: 2 },
  // North portal island flanks
  { x: 20, y: 4, scale: 1.0, v: 1 },
  { x: 28, y: 4, scale: 1.0, v: 3 },
  // SW Whispering Graveyard & cliff border
  { x: 3, y: 33, scale: 1.0, v: 2 },
  { x: 3, y: 41, scale: 1.2, v: 4 },
  { x: 20, y: 47, scale: 1.2, v: 0 },
  // SE Chrono Vault rim
  { x: 46, y: 33, scale: 1.0, v: 3 },
  { x: 46, y: 41, scale: 1.2, v: 1 },
  { x: 45, y: 47, scale: 1.0, v: 4 },
  { x: 33, y: 47, scale: 1.0, v: 2 },
];

/** Jagged amethyst crystals sprouting from volcanic cliff ledges and floating islets. */
const CLIFF_CRYSTALS: ReadonlyArray<{ x: number; y: number; scale: number }> = [
  { x: 3, y: 1, scale: 1.0 },
  { x: 45, y: 2, scale: 1.2 },
  { x: 15, y: 2, scale: 1.0 },
  { x: 33, y: 2, scale: 1.0 },
  { x: 1, y: 27, scale: 1.0 },
  { x: 48, y: 27, scale: 1.0 },
  { x: 14, y: 21, scale: 1.0 },
  { x: 34, y: 19, scale: 1.0 },
  { x: 16, y: 28, scale: 1.2 },
  { x: 32, y: 28, scale: 1.2 },
  { x: 4, y: 38, scale: 1.0 },
  { x: 45, y: 37, scale: 1.0 },
];

/** Crimson rose bushes framing Blood Manor forecourt & Whispering Graveyard. */
const MANOR_ROSES: ReadonlyArray<[number, number]> = [
  [6, 42],
  [7, 45],
  [14, 42],
  [16, 42],
  [17, 45],
  [8, 46],
  [13, 46],
  [5, 46],
  [17, 46],
];

/**
 * Draws a small stone family crypt mausoleum on the SW rock corner (x=3..4, y=44..45).
 */
function drawFamilyCrypt(ctx: CanvasRenderingContext2D): void {
  const x = 3 * T;
  const y = 44 * T;
  pxRect(ctx, x + 2, y + 29, 28, 6, 'rgba(4, 2, 10, 0.56)');
  pxRect(ctx, x + 2, y + 8, 24, 22, '#08040f');
  pxRect(ctx, x + 4, y + 10, 20, 18, '#3d304f');
  pxRect(ctx, x + 4, y + 10, 5, 18, '#54436b');
  pxRect(ctx, x + 19, y + 10, 5, 18, '#291f38');
  // Pointed triangular crypt gable roof
  for (let i = 0; i < 10; i++) {
    const rw = 28 - i * 2;
    pxRect(ctx, x + 14 - Math.floor(rw / 2), y + 9 - i, rw, 1, '#08040f');
    pxRect(ctx, x + 14 - Math.floor(rw / 2) + 1, y + 9 - i, rw - 2, 1, i % 2 === 0 ? '#5c4b75' : '#433557');
  }
  // Small cross finial
  pxRect(ctx, x + 13, y - 4, 2, 6, '#94a3b8');
  pxRect(ctx, x + 11, y - 2, 6, 2, '#94a3b8');
  // Dark arched iron crypt door
  pxRect(ctx, x + 9, y + 15, 10, 15, '#08040f');
  pxRect(ctx, x + 10, y + 16, 8, 14, '#1a1026');
  pxRect(ctx, x + 12, y + 18, 1, 10, '#475569');
  pxRect(ctx, x + 15, y + 18, 1, 10, '#475569');
  pxRect(ctx, x + 13, y + 20, 2, 2, '#e11d48');
}

/**
 * Draws the carved stone balustrade parapet & twin corner merlons along the
 * Abyssal Overlook Balcony edge (x=21..27, y=48).
 */
function drawAbyssalOverlookBalcony(ctx: CanvasRenderingContext2D): void {
  const bx = 21 * T;
  const by = 48 * T;
  const bw = 7 * T;

  // Deep cliff shadow dropping south under the cantilevered balcony
  pxRect(ctx, bx, by + 12, bw, 22, '#0b0514');
  for (let i = 0; i < 7; i++) {
    const px0 = bx + i * T;
    pxRect(ctx, px0 + 2, by + 14, 12, 14, i % 2 === 0 ? '#1b102c' : '#25173b');
    pxRect(ctx, px0 + 2, by + 14, 2, 12, '#432e61');
  }
  // Upper stone balustrade wall capping y = 48
  pxRect(ctx, bx - 2, by - 2, bw + 4, 16, '#08040f');
  pxRect(ctx, bx, by, bw, 12, '#3d2f54');
  // Sunlit top coping rail
  pxRect(ctx, bx - 1, by - 1, bw + 2, 4, '#08040f');
  pxRect(ctx, bx, by, bw, 2, '#8b73b0');
  pxRect(ctx, bx, by + 2, bw, 1, '#5d497d');
  // Carved pierced stone balusters & gothic arches
  for (let ox = bx + 6; ox < bx + bw - 6; ox += 12) {
    pxRect(ctx, ox, by + 4, 6, 7, '#1a1026');
    pxRect(ctx, ox + 1, by + 5, 4, 5, '#090512');
    // Tiny amethyst rune diamond on middle bay piers
    if (ox === bx + 42 || ox === bx + 54) {
      pxRect(ctx, ox + 2, by + 6, 2, 2, '#c084fc');
    }
  }
  // Corner carved obelisk merlons flanking balcony edge
  for (const cx of [bx + 3, bx + bw - 9]) {
    pxRect(ctx, cx - 2, by - 6, 10, 20, '#08040f');
    pxRect(ctx, cx - 1, by - 5, 8, 18, '#4e3b6b');
    pxRect(ctx, cx - 1, by - 5, 8, 3, '#9d84c2');
    pxRect(ctx, cx + 2, by + 1, 2, 6, '#e879f9');
  }
  // Center compass emblem protruding onto balcony overlook
  const midX = 24.5 * T;
  pxRect(ctx, midX - 8, by - 4, 16, 16, '#08040f');
  pxRect(ctx, midX - 6, by - 2, 12, 12, '#5a447a');
  pxRect(ctx, midX - 4, by, 8, 8, '#2e1065');
  pxRect(ctx, midX - 2, by + 2, 4, 4, '#f43f5e');
  pxRect(ctx, midX - 1, by + 3, 2, 2, '#fef08a');
}

/**
 * Renders the 100% procedural 16-bit pixel-art terrain layer for Dark Castle (50x50):
 * Abyssal void chasm, molten caldera & fissure magma, 3 lava falls, 3D striated basalt
 * cliffs with crystals, ward-specific floor textures, Abyssal Overlook Balcony, Blood Manor
 * stone avenue & crypt, Chrono Vault inlaid compass plaza, anchor chains, bridges,
 * rune pylons, iron fences, rose bushes & gnarled dead trees.
 */
export function drawDarkCastleTerrain(ctx: CanvasRenderingContext2D, _map: TownMap): void {
  const w = DARK_CASTLE_COLS;
  const h = DARK_CASTLE_ROWS;
  const zones = getDarkCastleZones();

  const at = (x: number, y: number): number => {
    if (x < 0 || y < 0 || x >= w || y >= h) return DarkZone.VOID;
    return zones[y * w + x];
  };

  // ── 1. Deep Stratified Abyssal Void Chasm ────────────────────────────────────
  pxRect(ctx, 0, 0, w * T, h * T, '#07040e');
  for (let y = 0; y < h; y++) {
    const band = Math.sin(y * 0.14) * 0.5 + 0.5;
    if (band > 0.65) pxRect(ctx, 0, y * T, w * T, T, '#0c0618');
    else if (band > 0.35) pxRect(ctx, 0, y * T, w * T, T, '#090512');
    for (let x = 0; x < w; x++) {
      if (at(x, y) !== DarkZone.VOID) continue;
      const r = hash2(x, y, 404);
      if (r > 0.92) {
        pxRect(ctx, x * T + Math.floor(hash2(x, y, 7) * 12), y * T + Math.floor(hash2(x, y, 13) * 12), 2, 2, '#2e1065');
      } else if (r > 0.87) {
        pxRect(ctx, x * T + Math.floor(hash2(x, y, 19) * 13), y * T + Math.floor(hash2(x, y, 23) * 13), 1, 1, '#581c87');
      } else if (r < 0.04) {
        pxRect(ctx, x * T + 2, y * T + 8, 11, 2, 'rgba(76, 29, 149, 0.22)');
      }
    }
  }
  // Subtle indigo-violet nebula mist ribbons strictly behind floating islands
  const nebulaBands: ReadonlyArray<{ cx: number; cy: number; rx: number; ry: number; col: string }> = [
    { cx: 9 * T, cy: 5 * T, rx: 120, ry: 34, col: 'rgba(59, 7, 100, 0.14)' },
    { cx: 40 * T, cy: 4.5 * T, rx: 130, ry: 36, col: 'rgba(59, 7, 100, 0.14)' },
    { cx: 7 * T, cy: 28 * T, rx: 108, ry: 28, col: 'rgba(88, 28, 135, 0.10)' },
    { cx: 42 * T, cy: 28 * T, rx: 112, ry: 28, col: 'rgba(88, 28, 135, 0.10)' },
    { cx: 24.5 * T, cy: 48.8 * T, rx: 92, ry: 18, col: 'rgba(59, 7, 100, 0.14)' },
  ];
  for (const nb of nebulaBands) {
    drawPixelEllipse(ctx, nb.cx, nb.cy, nb.rx, nb.ry, nb.col);
    drawPixelEllipse(ctx, nb.cx + 12, nb.cy + 4, Math.round(nb.rx * 0.65), Math.round(nb.ry * 0.55), 'rgba(107, 33, 168, 0.07)');
  }
  // Five faint distant sunken floating rock silhouettes deep inside the abyssal chasm
  const deepRocks: ReadonlyArray<{ cx: number; cy: number; rx: number; ry: number }> = [
    { cx: 10.5 * T, cy: 2.5 * T, rx: 18, ry: 7 },
    { cx: 38.5 * T, cy: 2.2 * T, rx: 20, ry: 8 },
    { cx: 6.0 * T, cy: 28.5 * T, rx: 22, ry: 8 },
    { cx: 43.0 * T, cy: 28.2 * T, rx: 20, ry: 8 },
    { cx: 24.5 * T, cy: 49.4 * T, rx: 26, ry: 6 },
  ];
  for (const dr of deepRocks) {
    drawPixelEllipse(ctx, dr.cx, dr.cy, dr.rx, dr.ry, '#110821');
    drawPixelEllipse(ctx, dr.cx, dr.cy - 2, Math.round(dr.rx * 0.85), Math.max(2, Math.round(dr.ry * 0.45)), '#1a0d30');
    pxRect(ctx, dr.cx - 6, dr.cy + dr.ry - 1, 12, 4, '#0c0518');
    pxRect(ctx, dr.cx - 3, dr.cy + dr.ry + 3, 6, 3, '#0a0414');
  }

  // ── 2. Molten Magma Caldera & Southern Fissure (DarkZone.LAVA) ────────────────
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (at(x, y) !== DarkZone.LAVA) continue;
      const px = x * T;
      const py = y * T;
      pxRect(ctx, px, py, T, T, '#2d0618');
      for (let sy = 0; sy < 4; sy++) {
        for (let sx = 0; sx < 4; sx++) {
          const wx = x * 4 + sx;
          const wy = y * 4 + sy;
          const wave =
            Math.sin(wx * 0.42 + wy * 0.26) * 0.45 +
            Math.cos(wx * 0.19 - wy * 0.51) * 0.4 +
            (hash2(wx, wy, 61) - 0.5) * 0.3;
          const cx = px + sx * 4;
          const cy = py + sy * 4;
          if (wave > 0.56) {
            pxRect(ctx, cx, cy, 4, 4, '#facc15');
            pxRect(ctx, cx + 1, cy + 1, 2, 2, '#fef08a');
          } else if (wave > 0.30) {
            pxRect(ctx, cx, cy, 4, 4, '#f97316');
          } else if (wave > 0.02) {
            pxRect(ctx, cx, cy, 4, 4, '#dc2626');
          } else if (wave > -0.25) {
            pxRect(ctx, cx, cy, 4, 4, '#7f1d1d');
          } else {
            pxRect(ctx, cx, cy, 4, 4, '#3b071e');
          }
        }
      }

      // Glowing shoreline rim where lava meets rock
      if (isElevated(at(x, y - 1))) {
        pxRect(ctx, px, py, T, 2, '#7f1d1d');
        pxRect(ctx, px, py + 2, T, 2, '#f97316');
        pxRect(ctx, px + 2, py + 2, T - 4, 1, '#fde047');
      }
      if (isElevated(at(x, y + 1))) {
        pxRect(ctx, px, py + T - 3, T, 3, '#dc2626');
        pxRect(ctx, px + 1, py + T - 2, T - 2, 1, '#fb923c');
      }
      if (isElevated(at(x - 1, y))) pxRect(ctx, px, py, 2, T, '#ea580c');
      if (isElevated(at(x + 1, y))) pxRect(ctx, px + T - 2, py, 2, T, '#ea580c');
    }
  }

  // ── 3. 3D Striated Obsidian Cliff Walls (with Tapered Undersides on 6 Debris Islets) ─
  const isDebrisIslet = (x: number, y: number): boolean =>
    (y <= 3 && (x <= 16 || x >= 32)) ||
    (y >= 25 && y <= 29 && (x <= 3 || x >= 46));

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const z = at(x, y);
      if (!isElevated(z)) continue;
      const px = x * T;
      const py = y * T;
      const south = at(x, y + 1);
      if (!isElevated(south)) {
        if (isDebrisIslet(x, y)) {
          // Tapered asymmetric floating basalt spike / stalactite underside
          const hasLeft = isElevated(at(x - 1, y));
          const hasRight = isElevated(at(x + 1, y));
          const maxDepth = hasLeft && hasRight ? 18 : hasLeft || hasRight ? 12 : 9;
          const asym = Math.floor(hash2(x, y, 503) * 5);
          const steps = [
            { dy: 0, inset: 0, w: T, h: 4, col: '#2a1845', hi: '#6e5294' },
            { dy: 4, inset: hasLeft ? 0 : 2, w: T - (hasLeft ? 0 : 2) - (hasRight ? 0 : 2), h: 4, col: '#1f1136', hi: '#4c3275' },
            { dy: 8, inset: hasLeft ? 1 : 4, w: Math.max(4, T - (hasLeft ? 2 : 5) - (hasRight ? 2 : 5)), h: Math.max(3, maxDepth - 10 + asym), col: '#140b24', hi: '#362152' },
          ];
          for (const st of steps) {
            pxRect(ctx, px + st.inset, py + T - 1 + st.dy, st.w, st.h, '#090512');
            pxRect(ctx, px + st.inset + 1, py + T - 1 + st.dy, Math.max(1, st.w - 2), Math.max(1, st.h - 1), st.col);
            pxRect(ctx, px + st.inset + 1, py + T - 1 + st.dy, Math.max(1, Math.min(3, st.w - 2)), Math.max(1, st.h - 1), st.hi);
          }
          // Tapered rocky point + detached floating pebble shard
          const tipX = px + (hasLeft && !hasRight ? 4 : !hasLeft && hasRight ? 9 : 6) + (asym % 3);
          const tipY = py + T + maxDepth - 2 + asym;
          pxRect(ctx, tipX, tipY - 4, 4, 4, '#140b24');
          pxRect(ctx, tipX + 1, tipY, 2, 3, '#2a1845');
          if (hash2(x, y, 719) > 0.35) {
            pxRect(ctx, tipX + (asym % 2 === 0 ? -3 : 4), tipY + 5, 2, 2, '#3a2459');
          }
          // Top crest lip
          pxRect(ctx, px, py + T - 2, T, 2, '#78579c');
        } else {
          const isLava = south === DarkZone.LAVA;
          const cliffH = isLava ? 18 : 26 + Math.floor(hash2(x, y, 211) * 6);
          pxRect(ctx, px, py + T - 2, T, cliffH, '#0d0618');
          for (let rib = 0; rib < 4; rib++) {
            const rx = px + rib * 4;
            const hOff = Math.floor(hash2(x * 4 + rib, y, 77) * 7);
            const shade = rib % 2 === 0 ? '#1e1033' : '#2a1845';
            pxRect(ctx, rx, py + T, 3, cliffH - 4 - hOff, shade);
            pxRect(ctx, rx, py + T, 1, cliffH - 6 - hOff, '#4c3275');
          }
          // Horizontal rock shelf striations
          pxRect(ctx, px, py + T + 5, T, 1, '#100820');
          pxRect(ctx, px, py + T + 11, T, 1, '#120821');
          // Upper crest lip highlight
          pxRect(ctx, px, py + T - 2, T, 2, '#78579c');
          pxRect(ctx, px, py + T, T, 1, '#3b2459');
          if (isLava) {
            // Warm molten magma bounce lighting rising up the lower basalt cliff ribs
            pxRect(ctx, px, py + T + cliffH - 11, T, 9, 'rgba(154, 52, 18, 0.30)');
            pxRect(ctx, px, py + T + cliffH - 7, T, 5, 'rgba(234, 88, 12, 0.22)');
            pxRect(ctx, px, py + T + cliffH - 5, T, 2, '#9a3412');
            pxRect(ctx, px + 1, py + T + cliffH - 3, T - 2, 1, '#f97316');
            pxRect(ctx, px + 2, py + T + cliffH - 2, T - 4, 2, 'rgba(250, 204, 21, 0.18)');
          } else {
            pxRect(ctx, px, py + T + cliffH - 3, T, 3, '#05020a');
            // Hanging tapered basalt stalactites & detached drifting pebble shards under void cliffs
            const stHash = hash2(x, y, 611);
            if (stHash > 0.35) {
              const stH = 5 + Math.floor(stHash * 7);
              const sx = px + 2 + Math.floor(hash2(x, y, 613) * 8);
              pxRect(ctx, sx, py + T + cliffH - 2, 5, Math.max(3, stH - 3), '#180d29');
              pxRect(ctx, sx + 1, py + T + cliffH - 2, 1, Math.max(2, stH - 4), '#4c3275');
              pxRect(ctx, sx + 1, py + T + cliffH + stH - 5, 3, 4, '#120821');
              pxRect(ctx, sx + 2, py + T + cliffH + stH - 1, 1, 2, '#2a1845');
              if (stHash > 0.72) {
                pxRect(ctx, sx + (stHash > 0.86 ? -3 : 5), py + T + cliffH + stH + 3, 2, 2, '#2f1e45');
              }
            }
          }
        }
      }
      // Craggy stepped east/west lips so islands feel sculpted, not blocky 16x16 staircases
      if (!isElevated(at(x - 1, y))) {
        const jag = 1 + Math.floor(hash2(x, y, 88) * 4);
        pxRect(ctx, px - jag, py + 1, jag + 1, T - 2, '#140a24');
        pxRect(ctx, px - jag, py + 2, 1, Math.max(4, T - 5), '#6b4d8f');
        pxRect(ctx, px - Math.max(1, jag - 2), py + 3, 1, T - 6, '#3a2459');
      }
      if (!isElevated(at(x + 1, y))) {
        const jag = 1 + Math.floor(hash2(x, y, 99) * 4);
        pxRect(ctx, px + T - 1, py + 1, jag + 1, T - 2, '#0a0414');
        pxRect(ctx, px + T - 1, py + 1, 1, T - 2, '#41285c');
        pxRect(ctx, px + T + Math.max(0, jag - 2), py + 4, 1, Math.max(3, T - 8), '#26173d');
      }
      // Subtle warm orange-red vertical bounce highlight on rock flanks directly facing lava fissure
      if (at(x - 1, y) === DarkZone.LAVA) {
        pxRect(ctx, px, py, 2, T, 'rgba(234, 88, 12, 0.28)');
      }
      if (at(x + 1, y) === DarkZone.LAVA) {
        pxRect(ctx, px + T - 2, py, 2, T, 'rgba(234, 88, 12, 0.28)');
      }
    }
  }

  // ── 3b. Three Lava Fall Chutes Spilling Into the Void ─────────────────────────
  const drawLavaFallChute = (fx: number, fy: number, fw: number, fh: number) => {
    pxRect(ctx, fx - 2, fy, fw + 4, fh, '#1a0a24');
    pxRect(ctx, fx, fy, fw, fh, '#7f1d1d');
    pxRect(ctx, fx + 2, fy, Math.max(2, fw - 4), fh - 2, '#dc2626');
    pxRect(ctx, fx + 4, fy, Math.max(2, fw - 8), fh - 4, '#f97316');
    pxRect(ctx, fx + 5, fy, Math.max(1, fw - 10), Math.max(4, fh - 8), '#fde047');
  };
  // South caldera twin spill chutes + south lava fissure outfall
  drawLavaFallChute(18 * T + 3, 29 * T + 4, 10, 26);
  drawLavaFallChute(30 * T + 3, 29 * T + 4, 10, 26);
  drawLavaFallChute(28 * T + 4, 48 * T + 12, 22, 20);

  // ── 4. Elevated Plateau Surfaces (Ward-Specific Readable Floor Identity!) ─────
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const z = at(x, y);
      const px = x * T;
      const py = y * T;
      if (z === DarkZone.VOID || z === DarkZone.LAVA || z === DarkZone.BRIDGE) continue;
      // Keep building footprints rendered cleanly with 4 distinct quadrant geologies
      if (z === DarkZone.ROCK || z === DarkZone.BUILDING) {
        const r = hash2(x, y, 11);
        const isNW = x <= 16 && y <= 25;
        const isNE = x >= 33 && y <= 25;
        const isSW = x <= 21 && y >= 30;
        const isSE = x >= 30 && y >= 30;

        let base = r > 0.65 ? '#341e4d' : r > 0.25 ? '#2a1740' : '#221236';
        let speckA = '#41255e';
        let speckB = '#180c29';
        let northLip = '#6d4e8f';

        if (isNW) {
          // NW (Shadow Cathedral): cool indigo-violet slate + frost-silver quartz veins
          base = r > 0.65 ? '#2f2152' : r > 0.25 ? '#251942' : '#1d1336';
          speckA = '#453470';
          speckB = '#140d26';
          northLip = '#8b7aa8';
        } else if (isNE) {
          // NE (Crimson Forge): scorched volcanic charcoal-basalt + slag steel chips
          base = r > 0.65 ? '#2b232a' : r > 0.25 ? '#221b22' : '#19141b';
          speckA = '#3b303a';
          speckB = '#120e14';
          northLip = '#6e5c63';
        } else if (isSW) {
          // SW (Blood Manor): deep wine-plum moorland rock + mossy tufts
          base = r > 0.65 ? '#311a38' : r > 0.25 ? '#26132e' : '#1d0e24';
          speckA = '#47254f';
          speckB = '#160a1c';
          northLip = '#7a4f78';
        } else if (isSE) {
          // SE (Chrono Vault): dark obsidian-bronze bedrock
          base = r > 0.65 ? '#281e36' : r > 0.25 ? '#1f172b' : '#171122';
          speckA = '#3c2e4f';
          speckB = '#120c1c';
          northLip = '#8a6c4b';
        }

        pxRect(ctx, px, py, T, T, base);
        for (let i = 0; i < 4; i++) {
          const gx = Math.floor(hash2(x * 7 + i, y, 31) * 13);
          const gy = Math.floor(hash2(x, y * 7 + i, 37) * 13);
          pxRect(ctx, px + gx, py + gy, 2, 2, i % 2 === 0 ? speckA : speckB);
        }

        if (isNW) {
          if (r > 0.85) {
            pxRect(ctx, px + 3, py + 5, 6, 1, '#8b7aa8');
            pxRect(ctx, px + 7, py + 6, 3, 1, '#a855f7');
          } else if (r < 0.12) {
            pxRect(ctx, px + 9, py + 10, 2, 2, '#9333ea');
            pxRect(ctx, px + 9, py + 10, 1, 1, '#e9d5ff');
          }
        } else if (isNE) {
          if (r > 0.86) {
            pxRect(ctx, px + 2, py + 7, 5, 1, '#9a3412');
            pxRect(ctx, px + 5, py + 8, 3, 1, '#ea580c');
          } else if (r < 0.16) {
            pxRect(ctx, px + 8, py + 8, 3, 2, '#52525b');
            pxRect(ctx, px + 8, py + 8, 2, 1, '#71717a');
          }
        } else if (isSW) {
          if (r > 0.62) {
            pxRect(ctx, px + 2, py + 11, 5, 3, '#142923');
            pxRect(ctx, px + 3, py + 11, 3, 1, '#25453b');
          }
          if (r > 0.84) {
            pxRect(ctx, px + 10, py + 5, 2, 1, '#be123c');
            pxRect(ctx, px + 11, py + 6, 1, 1, '#fb7185');
          }
        } else if (isSE) {
          if (r > 0.84) {
            pxRect(ctx, px + 3, py + 9, 5, 1, '#78350f');
            pxRect(ctx, px + 6, py + 8, 4, 1, '#b45309');
          }
          if (x <= 32) {
            pxRect(ctx, px, py, 2, T, 'rgba(234, 88, 12, 0.14)');
          }
        } else {
          if (r > 0.84) {
            pxRect(ctx, px + 3, py + 6, 5, 1, '#12081e');
            pxRect(ctx, px + 7, py + 7, 3, 1, '#12081e');
          } else if (r < 0.14) {
            pxRect(ctx, px + 9, py + 9, 3, 2, '#503770');
            pxRect(ctx, px + 9, py + 9, 2, 1, '#785aa1');
          }
        }

        if (!isElevated(at(x, y - 1))) {
          pxRect(ctx, px, py, T, 2, northLip);
          pxRect(ctx, px, py + 2, T, 1, '#1a0c2b');
        }
        if (at(x, y + 1) === DarkZone.LAVA) {
          pxRect(ctx, px, py + T - 2, T, 1, '#ea580c');
        }
        continue;
      }

      if (z === DarkZone.CARPET) {
        pxRect(ctx, px, py, T, T, '#5e0b22');
        pxRect(ctx, px + 1, py, T - 2, T, '#881337');
        pxRect(ctx, px + 2, py, T - 4, T, '#a61440');
        const leftIsCarpet = at(x - 1, y) === DarkZone.CARPET;
        const rightIsCarpet = at(x + 1, y) === DarkZone.CARPET;
        if (!leftIsCarpet) {
          pxRect(ctx, px, py, 2, T, '#2d0611');
          pxRect(ctx, px + 2, py, 2, T, '#d97706');
          pxRect(ctx, px + 3, py, 1, T, '#fde047');
        }
        if (!rightIsCarpet) {
          pxRect(ctx, px + T - 2, py, 2, T, '#2d0611');
          pxRect(ctx, px + T - 4, py, 2, T, '#d97706');
          pxRect(ctx, px + T - 4, py, 1, T, '#fde047');
        }
        pxRect(ctx, px + 6, py + 6, 4, 4, '#be123c');
        pxRect(ctx, px + 7, py + 7, 2, 2, '#fb7185');
        continue;
      }

      if (z === DarkZone.STAIRS) {
        pxRect(ctx, px, py, T, T, '#1a1226');
        for (let s = 0; s < 4; s++) {
          const sy = py + s * 4;
          pxRect(ctx, px, sy, T, 1, '#8c78ad');
          pxRect(ctx, px, sy + 1, T, 2, s % 2 === 0 ? '#5b4b75' : '#4f4066');
          pxRect(ctx, px, sy + 3, T, 1, '#120b1f');
        }
        if (at(x - 1, y) !== DarkZone.STAIRS) pxRect(ctx, px, py, 2, T, '#7d699c');
        if (at(x + 1, y) !== DarkZone.STAIRS) pxRect(ctx, px + T - 2, py, 2, T, '#2c203d');
        continue;
      }

      // Ward-specific floor palettes (lifted slightly so dark Digimon sprites read crisply!)
      const tileTone = hash2(x, y, 17);
      const isForgeWard = x >= 35 && y <= 24;
      const isVaultWard = x >= 32 && y >= 40;
      const isCathedralWard = x <= 14 && y <= 24;
      const isCaldera = x >= 18 && x <= 30 && y >= 18 && y <= 26;
      const isBoulevardCenter = x >= 23 && x <= 25 && y >= 32 && y <= 47;
      const isManorAvenue = x >= 12 && x <= 21 && y >= 43 && y <= 45;
      const isGraveyardPath = x >= 6 && x <= 16 && y === 47;

      if (isForgeWard) {
        // Riveted gunmetal steel deck plates & guiding industrial walkway from East Bridge -> Blast Door
        const isForgeWalkway =
          (y >= 21 && y <= 22 && x >= 36 && x <= 38) ||
          (x >= 37 && x <= 38 && y >= 18 && y <= 21);
        pxRect(ctx, px, py, T, T, '#15121c');
        pxRect(
          ctx,
          px + 1,
          py + 1,
          T - 2,
          T - 2,
          isForgeWalkway
            ? tileTone > 0.5 ? '#474157' : '#3f394f'
            : tileTone > 0.5 ? '#3e384d' : '#353042'
        );
        pxRect(ctx, px + 1, py + 1, T - 2, 1, isForgeWalkway ? '#7f7596' : '#68607d');
        // Corner rivets
        pxRect(ctx, px + 2, py + 2, 1, 1, '#94a3b8');
        pxRect(ctx, px + 13, py + 2, 1, 1, '#94a3b8');
        pxRect(ctx, px + 2, py + 13, 1, 1, '#1e1b29');
        pxRect(ctx, px + 13, py + 13, 1, 1, '#1e1b29');
        if (isForgeWalkway) {
          // Subtle warm amber-orange industrial guide border stripes along walkway outer edges
          if (y === 21 && x === 36) {
            pxRect(ctx, px, py + 1, T, 2, '#b45309');
            pxRect(ctx, px + 3, py + 1, 6, 1, '#f97316');
          }
          if (y === 22 && x >= 36 && x <= 38) {
            pxRect(ctx, px, py + T - 3, T, 2, '#b45309');
            pxRect(ctx, px + 3, py + T - 2, 6, 1, '#f97316');
          }
          if (x === 37 && y >= 18 && y <= 20) {
            pxRect(ctx, px + 1, py, 2, T, '#b45309');
            pxRect(ctx, px + 1, py + 4, 1, 6, '#f97316');
          }
          if (x === 38 && y >= 18 && y <= 22) {
            pxRect(ctx, px + T - 3, py, 2, T, '#b45309');
            pxRect(ctx, px + T - 2, py + 4, 1, 6, '#f97316');
          }
        } else if ((x + y) % 3 === 0) {
          // Subtle grated cooling vent on alternate non-walkway tiles
          pxRect(ctx, px + 4, py + 5, 8, 6, '#1f1824');
          pxRect(ctx, px + 5, py + 6, 6, 1, '#ea580c');
          pxRect(ctx, px + 5, py + 9, 6, 1, '#c2410c');
        }
      } else if (isVaultWard) {
        // Gold-veined obsidian marble plaza pavers
        pxRect(ctx, px, py, T, T, '#1a1224');
        pxRect(ctx, px + 1, py + 1, T - 2, T - 2, (x + y) % 2 === 0 ? '#423352' : '#372a45');
        pxRect(ctx, px + 1, py + 1, T - 2, 1, '#6e5c82');
        // Delicate diagonal gold marble vein
        if ((x * 3 + y * 5) % 4 === 0) {
          pxRect(ctx, px + 3, py + 10, 4, 1, '#b45309');
          pxRect(ctx, px + 6, py + 9, 5, 1, '#eab308');
          pxRect(ctx, px + 10, py + 8, 2, 1, '#fef08a');
        }
      } else if (isCaldera) {
        // Dressed dark-marble altar pavers around the Obelisk
        pxRect(ctx, px, py, T, T, '#160d24');
        pxRect(ctx, px + 1, py + 1, T - 2, T - 2, (x + y) % 2 === 0 ? '#46365e' : '#3d2f52');
        pxRect(ctx, px + 1, py + 1, T - 2, 1, '#755fa0');
        pxRect(ctx, px + 2, py + 14, T - 4, 1, '#261b36');
      } else if (isGraveyardPath) {
        // Weathered mossy cemetery flagstones connecting straight from open mini-gate
        pxRect(ctx, px, py, T, T, '#14111f');
        pxRect(ctx, px + 1, py + 1, T - 2, T - 2, tileTone > 0.5 ? '#3c334a' : '#322b3e');
        pxRect(ctx, px + 1, py + 1, T - 2, 1, '#635675');
        pxRect(ctx, px + 2, py + 11, 5, 3, '#1e352f');
        pxRect(ctx, px + 3, py + 11, 3, 1, '#2f5247');
        if (x === 10 || x === 11) {
          // Subtle faded stepping trail continuing southward from crimson runner
          pxRect(ctx, px + 4, py + 3, 8, 8, '#544666');
          pxRect(ctx, px + 5, py + 4, 6, 6, '#6e5c82');
        }
      } else if (isBoulevardCenter) {
        // Brighter central grand causeway strip so the main N-S axis pops immediately
        pxRect(ctx, px, py, T, T, '#1a1229');
        pxRect(ctx, px + 1, py + 1, T - 2, T - 2, tileTone > 0.5 ? '#52426e' : '#4a3b63');
        pxRect(ctx, px + 1, py + 1, T - 2, 1, '#8671ab');
        pxRect(ctx, px + 1, py + 8, T - 2, 1, '#312545');
      } else {
        // Cathedral gothic slate, Manor avenue, and general beveled flagstones
        const mortar = '#160d24';
        const stoneA = isCathedralWard
          ? tileTone > 0.5 ? '#433459' : '#3b2d4f'
          : isManorAvenue
            ? tileTone > 0.5 ? '#4e3e66' : '#443659'
            : tileTone > 0.6 ? '#44355c' : tileTone > 0.3 ? '#3e3054' : '#372a4a';
        const stoneB = isManorAvenue ? '#423457' : '#362a4a';
        pxRect(ctx, px, py, T, T, mortar);
        const ox = y % 2 === 0 ? 0 : 4;
        for (let by = 0; by < 2; by++) {
          const sy = py + by * 8;
          const splitX = by === 0 ? 8 + ox : ((12 - ox) % 12) + 4;
          pxRect(ctx, px + 1, sy + 1, Math.max(2, splitX - 2), 6, stoneA);
          pxRect(ctx, px + 1, sy + 1, Math.max(2, splitX - 2), 1, '#705a94');
          pxRect(ctx, px + splitX, sy + 1, Math.max(2, T - splitX - 1), 6, stoneB);
          pxRect(ctx, px + splitX, sy + 1, Math.max(2, T - splitX - 1), 1, '#634f82');
        }
        // Gothic silver-violet runner from Shadow Cathedral steps (x=7..9, y=18..22)
        // branching cleanly east along y=21..22, x=10..12 to meet West Crystal Bridgehead (x=13)
        if (isCathedralWard && x >= 7 && x <= 9 && y >= 18 && y <= 22) {
          const mergeEast = x === 9 && y >= 21 && y <= 22;
          pxRect(ctx, px + (x === 7 ? 2 : 0), py, T - (x === 7 || (x === 9 && !mergeEast) ? 2 : 0), T, '#3b1c5c');
          if (x === 8) pxRect(ctx, px + 6, py + 6, 4, 4, '#a855f7');
          if (x === 7) pxRect(ctx, px + 2, py, 2, T, '#c4b5fd');
          if (x === 9 && !mergeEast) pxRect(ctx, px + T - 4, py, 2, T, '#c4b5fd');
        } else if (isCathedralWard && x >= 10 && x <= 12 && y >= 21 && y <= 22) {
          pxRect(ctx, px, py, T, T, '#3b1c5c');
          if (y === 21) {
            pxRect(ctx, px, py + 2, T, 2, '#c4b5fd');
            pxRect(ctx, px + 6, py + T - 3, 4, 3, '#a855f7');
          } else {
            pxRect(ctx, px, py + T - 4, T, 2, '#c4b5fd');
            pxRect(ctx, px + 6, py, 4, 2, '#a855f7');
          }
        }
      }

      // Raised carved curbing where floor borders volcanic rock / chasm
      if (z === DarkZone.FLOOR) {
        if (at(x, y - 1) === DarkZone.ROCK || !isElevated(at(x, y - 1))) {
          pxRect(ctx, px, py, T, 2, isManorAvenue ? '#8a72ab' : '#786199');
          pxRect(ctx, px, py + 2, T, 1, '#1a1129');
        }
        if (at(x, y + 1) === DarkZone.ROCK || !isElevated(at(x, y + 1))) {
          pxRect(ctx, px, py + T - 2, T, 2, isManorAvenue ? '#7a6399' : '#261a3b');
        }
        if (at(x - 1, y) === DarkZone.ROCK || !isElevated(at(x - 1, y))) {
          pxRect(ctx, px, py, 2, T, '#705a91');
        }
        if (at(x + 1, y) === DarkZone.ROCK || !isElevated(at(x + 1, y))) {
          pxRect(ctx, px + T - 2, py, 2, T, '#2b1d42');
        }
      }
    }
  }

  // ── 4b. Ward Micro-Floor Features (Forge Rails, Vault Compass, Balcony) ──────
  // Forge iron mine-cart rail track linking coal_cart (42, 22) -> upper bay (39, 19)
  pxRect(ctx, 42 * T + 3, 19 * T + 8, 2, 3 * T + 2, '#64748b');
  pxRect(ctx, 42 * T + 11, 19 * T + 8, 2, 3 * T + 2, '#64748b');
  for (let ry = 19 * T + 10; ry < 22 * T + 10; ry += 6) {
    pxRect(ctx, 42 * T + 1, ry, 14, 2, '#3b2416');
  }

  // Chrono Vault golden inlaid hourglass/compass medallion in front of steps (39.5, 43)
  const vMx = 39.5 * T;
  const vMy = 43.2 * T;
  drawPixelEllipse(ctx, vMx, vMy, 22, 14, 'rgba(180, 83, 9, 0.25)');
  drawPixelEllipseRing(ctx, vMx, vMy, 20, 12, 1, '#eab308');
  drawPixelEllipseRing(ctx, vMx, vMy, 12, 7, 1, '#fde047');
  pxRect(ctx, vMx - 18, vMy, 36, 1, '#b45309');
  pxRect(ctx, vMx, vMy - 11, 1, 22, '#b45309');
  pxRect(ctx, vMx - 2, vMy - 2, 4, 4, '#fef08a');

  // Abyssal Overlook Balcony parapet along south edge (x=21..27, y=48)
  drawAbyssalOverlookBalcony(ctx);

  // Subtle thematic elemental ward rune circles inscribed beneath the 5 Dark Castle guardians
  const guardianRunes: ReadonlyArray<{ cx: number; cy: number; ring: string; tint: string }> = [
    { cx: 5.0 * T, cy: 21.3 * T, ring: '#a855f7', tint: 'rgba(147, 51, 234, 0.16)' }, // VenomMyotismon (NW)
    { cx: 40.0 * T, cy: 20.3 * T, ring: '#f97316', tint: 'rgba(234, 88, 12, 0.16)' }, // Machinedramon (NE)
    { cx: 24.0 * T, cy: 45.3 * T, ring: '#d946ef', tint: 'rgba(192, 38, 211, 0.16)' }, // Beelzemon (S Overlook)
    { cx: 7.0 * T, cy: 44.3 * T, ring: '#ef4444', tint: 'rgba(225, 29, 72, 0.16)' }, // Belphemon (SW)
    { cx: 43.0 * T, cy: 44.3 * T, ring: '#eab308', tint: 'rgba(217, 119, 6, 0.16)' }, // Chronomon DM (SE)
  ];
  for (const gr of guardianRunes) {
    drawPixelEllipse(ctx, gr.cx, gr.cy, 15, 9, gr.tint);
    drawPixelEllipseRing(ctx, gr.cx, gr.cy, 14, 8, 1, gr.ring);
    pxRect(ctx, Math.round(gr.cx) - 1, Math.round(gr.cy) - 8, 2, 2, gr.ring);
    pxRect(ctx, Math.round(gr.cx) - 1, Math.round(gr.cy) + 7, 2, 2, gr.ring);
    pxRect(ctx, Math.round(gr.cx) - 14, Math.round(gr.cy) - 1, 2, 2, gr.ring);
    pxRect(ctx, Math.round(gr.cx) + 13, Math.round(gr.cy) - 1, 2, 2, gr.ring);
  }

  // ── 5. Inscribed Amethyst Ritual Circle & 4 Rune Conduit Channels ─────────────
  const obCx = 24.5 * T;
  const obCy = 22.0 * T;
  // 4 carved rune conduits running N/S/W/E from the ritual circle directly to the 4 bridgeheads
  pxRect(ctx, obCx - 3, 18 * T, 6, 8 * T + 16, '#26143d');
  pxRect(ctx, obCx - 1, 18 * T, 2, 8 * T + 16, '#7e22ce');
  pxRect(ctx, 18 * T, obCy - 3, 13 * T, 6, '#26143d');
  pxRect(ctx, 18 * T, obCy - 1, 13 * T, 2, '#7e22ce');

  drawPixelEllipse(ctx, obCx, obCy, 54, 32, 'rgba(76, 29, 149, 0.28)');
  drawPixelEllipseRing(ctx, obCx, obCy, 50, 30, 2, '#7e22ce');
  drawPixelEllipseRing(ctx, obCx, obCy, 42, 24, 1, '#c084fc');
  drawPixelEllipseRing(ctx, obCx, obCy, 30, 17, 2, '#a855f7');
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rx = Math.round(obCx + Math.cos(a) * 46);
    const ry = Math.round(obCy + Math.sin(a) * 27);
    pxRect(ctx, rx - 3, ry - 3, 6, 6, '#2e1065');
    pxRect(ctx, rx - 1, ry - 1, 2, 2, i % 2 === 0 ? '#d8b4fe' : '#64748b');
  }
  // 4 permanent carved obsidian Seal pedestals matching the diagonal ritual nodes
  const sealPedestals: ReadonlyArray<{ x: number; y: number; dim: string }> = [
    { x: obCx - 33, y: obCy - 19, dim: '#7e22ce' }, // NW Echoes
    { x: obCx + 33, y: obCy - 19, dim: '#c2410c' }, // NE Ember
    { x: obCx - 33, y: obCy + 19, dim: '#be123c' }, // SW Valor
    { x: obCx + 33, y: obCy + 19, dim: '#b45309' }, // SE Eternity
  ];
  for (const sp of sealPedestals) {
    const ix = Math.round(sp.x);
    const iy = Math.round(sp.y);
    drawGroundShadow(ctx, ix, iy + 5, 6, 3, 0.54);
    pxRect(ctx, ix - 5, iy - 3, 10, 9, '#08040f');
    pxRect(ctx, ix - 4, iy - 2, 8, 7, '#34244a');
    pxRect(ctx, ix - 4, iy - 2, 8, 2, '#786199');
    // Recessed elemental gem cradle
    pxRect(ctx, ix - 2, iy - 1, 4, 3, '#140c21');
    pxRect(ctx, ix - 1, iy, 2, 2, sp.dim);
  }

  // ── 6. Four Colossal Forged Anchor Chains & Iron Mooring Bollards ─────────────
  const drawBollard = (bx: number, by: number) => {
    const ix = Math.round(bx);
    const iy = Math.round(by);
    pxRect(ctx, ix - 5, iy - 4, 10, 9, '#08040f');
    pxRect(ctx, ix - 4, iy - 3, 8, 7, '#334155');
    pxRect(ctx, ix - 4, iy - 3, 8, 2, '#94a3b8');
    pxRect(ctx, ix - 2, iy - 1, 4, 3, '#1e293b');
    pxRect(ctx, ix - 1, iy, 2, 1, '#e879f9');
  };
  drawPixelChain(ctx, 15.5 * T, 16.5 * T, 19.5 * T, 19.5 * T, 5, true);
  drawPixelChain(ctx, 33.5 * T, 16.5 * T, 29.5 * T, 19.5 * T, 5, true);
  drawPixelChain(ctx, 15.5 * T, 28.5 * T, 19.5 * T, 25.5 * T, 5, true);
  drawPixelChain(ctx, 33.5 * T, 28.5 * T, 29.5 * T, 25.5 * T, 5, true);
  for (const [bx, by] of [
    [15.5 * T, 16.5 * T],
    [33.5 * T, 16.5 * T],
    [15.5 * T, 28.5 * T],
    [33.5 * T, 28.5 * T],
    [19.5 * T, 19.5 * T],
    [29.5 * T, 19.5 * T],
    [19.5 * T, 25.5 * T],
    [29.5 * T, 25.5 * T],
  ]) {
    drawBollard(bx, by);
  }

  // Gold-fringed end-cap on the Blood Manor royal crimson runner (y = 45)
  pxRect(ctx, 10 * T, 46 * T - 3, 2 * T, 3, '#2d0611');
  pxRect(ctx, 10 * T + 2, 46 * T - 2, 2 * T - 4, 2, '#d97706');
  for (let fx = 10 * T + 3; fx < 12 * T - 3; fx += 4) {
    pxRect(ctx, fx, 46 * T - 2, 2, 2, '#fde047');
  }

  // ── 7. Five Bespoke Bridges (4 Crystal Light Bridges + 1 Gold-Trimmed Vault) ──
  for (const b of DARK_CASTLE_BRIDGES) {
    const isVaultBridge = b.y >= 38;
    const bx = b.x * T;
    const by = b.y * T;
    const bw = b.w * T;
    const bh = b.h * T;

    if (isVaultBridge) {
      pxRect(ctx, bx, by + bh, bw, 9, '#0d0618');
      pxRect(ctx, bx + 4, by + bh + 2, bw - 8, 5, '#2d1c3d');
      pxRect(ctx, bx + 8, by + bh + 7, bw - 16, 2, '#f97316');

      for (let ty = b.y; ty < b.y + b.h; ty++) {
        for (let tx = b.x; tx < b.x + b.w; tx++) {
          const px = tx * T;
          const py = ty * T;
          pxRect(ctx, px, py, T, T, '#1a1226');
          pxRect(ctx, px + 1, py + 1, T - 2, T - 2, (tx + ty) % 2 === 0 ? '#493863' : '#3d2f52');
          pxRect(ctx, px + 1, py + 1, T - 2, 1, '#79629c');
        }
      }
      pxRect(ctx, bx, by, bw, 4, '#090512');
      pxRect(ctx, bx, by + 1, bw, 2, '#d97706');
      pxRect(ctx, bx + 2, by + 1, bw - 4, 1, '#fde047');

      pxRect(ctx, bx, by + bh - 4, bw, 4, '#090512');
      pxRect(ctx, bx, by + bh - 3, bw, 2, '#b45309');
      pxRect(ctx, bx + 2, by + bh - 3, bw - 4, 1, '#fbbf24');

      for (const px0 of [bx - 2, bx + bw - 4]) {
        for (const py0 of [by - 1, by + bh - 5]) {
          pxRect(ctx, px0, py0, 6, 6, '#090512');
          pxRect(ctx, px0 + 1, py0 + 1, 4, 4, '#eab308');
          pxRect(ctx, px0 + 2, py0 + 1, 2, 2, '#fef08a');
        }
      }
      continue;
    }

    // Glowing Amethyst-Violet Crystal Light Bridges
    pxRect(ctx, bx - 3, by - 2, bw + 6, bh + 6, 'rgba(147, 51, 234, 0.24)');
    if (b.dir === 'h') {
      pxRect(ctx, bx, by + bh, bw, 6, '#140826');
      pxRect(ctx, bx, by + bh + 2, bw, 2, '#6b21a8');
    }

    pxRect(ctx, bx, by, bw, bh, '#2e1065');
    pxRect(ctx, bx + 2, by + 2, bw - 4, bh - 4, '#5b21b6');

    if (b.dir === 'v') {
      pxRect(ctx, bx + 6, by, bw - 12, bh, '#7e22ce');
      pxRect(ctx, bx + 10, by, bw - 20, bh, '#a855f7');
      pxRect(ctx, bx + 15, by, bw - 30, bh, '#d8b4fe');
      for (let py = by + 4; py < by + bh - 4; py += 10) {
        pxRect(ctx, bx + 5, py, bw - 10, 2, '#9333ea');
        pxRect(ctx, bx + 10, py + 1, bw - 20, 1, '#f3e8ff');
      }
      pxRect(ctx, bx, by, 5, bh, '#090512');
      pxRect(ctx, bx + 1, by, 3, bh, '#3b2b54');
      pxRect(ctx, bx + 4, by, 1, bh, '#e879f9');

      pxRect(ctx, bx + bw - 5, by, 5, bh, '#090512');
      pxRect(ctx, bx + bw - 4, by, 3, bh, '#2b1e3d');
      pxRect(ctx, bx + bw - 5, by, 1, bh, '#e879f9');
    } else {
      pxRect(ctx, bx, by + 5, bw, bh - 10, '#7e22ce');
      pxRect(ctx, bx, by + 8, bw, bh - 16, '#a855f7');
      pxRect(ctx, bx, by + 12, bw, bh - 24, '#d8b4fe');
      for (let px = bx + 4; px < bx + bw - 4; px += 10) {
        pxRect(ctx, px, by + 5, 2, bh - 10, '#9333ea');
        pxRect(ctx, px + 1, by + 9, 1, bh - 18, '#f3e8ff');
      }
      pxRect(ctx, bx, by, bw, 4, '#090512');
      pxRect(ctx, bx, by + 1, bw, 2, '#473463');
      pxRect(ctx, bx, by + 3, bw, 1, '#e879f9');

      pxRect(ctx, bx, by + bh - 4, bw, 4, '#090512');
      pxRect(ctx, bx, by + bh - 3, bw, 2, '#2d1f42');
      pxRect(ctx, bx, by + bh - 4, bw, 1, '#e879f9');
    }
  }

  // ── 7b. Carved Obsidian Rune Pylons Flanking All 4 Crystal Bridgeheads ────────
  // North Bridge (23..25, 11..17)
  drawBridgeRunePylon(ctx, 23 * T + 2, 11 * T + 5, '#c084fc');
  drawBridgeRunePylon(ctx, 26 * T - 2, 11 * T + 5, '#c084fc');
  drawBridgeRunePylon(ctx, 23 * T + 2, 18 * T - 2, '#c084fc');
  drawBridgeRunePylon(ctx, 26 * T - 2, 18 * T - 2, '#c084fc');
  // South Bridge (23..25, 27..31) — Valor crimson accent
  drawBridgeRunePylon(ctx, 23 * T + 2, 27 * T + 5, '#ef4444');
  drawBridgeRunePylon(ctx, 26 * T - 2, 27 * T + 5, '#ef4444');
  drawBridgeRunePylon(ctx, 23 * T + 2, 32 * T - 2, '#ef4444');
  drawBridgeRunePylon(ctx, 26 * T - 2, 32 * T - 2, '#ef4444');
  // West Bridge (13..17, 21..22) — Echoes amethyst accent
  drawBridgeRunePylon(ctx, 13 * T + 3, 21 * T + 4, '#a855f7');
  drawBridgeRunePylon(ctx, 13 * T + 3, 23 * T + 2, '#a855f7');
  drawBridgeRunePylon(ctx, 18 * T - 3, 21 * T + 4, '#a855f7');
  drawBridgeRunePylon(ctx, 18 * T - 3, 23 * T + 2, '#a855f7');
  // East Bridge (31..35, 21..22) — Ember orange accent
  drawBridgeRunePylon(ctx, 31 * T + 3, 21 * T + 4, '#f97316');
  drawBridgeRunePylon(ctx, 31 * T + 3, 23 * T + 2, '#f97316');
  drawBridgeRunePylon(ctx, 36 * T - 3, 21 * T + 4, '#f97316');
  drawBridgeRunePylon(ctx, 36 * T - 3, 23 * T + 2, '#f97316');

  // ── 8. Iron Fences, Open Graveyard Mini-Gate, Crypt & Rose Bushes ─────────────
  drawIronFenceSegment(ctx, 36 * T, 24 * T - 2, 9 * T);
  // Graveyard fence leaves a completely open walkway gap at x = 10..11, y = 46!
  drawIronFenceSegment(ctx, 4 * T, 46 * T - 2, 6 * T - 3);
  drawIronFenceSegment(ctx, 12 * T + 3, 46 * T - 2, 8 * T - 3);
  // Ornate curved Baroque wrought-iron gate piers flanking open (10..11, 46) graveyard lane
  const gx = 10 * T;
  const gy = 46 * T - 4;
  drawGroundShadow(ctx, gx - 2, gy + 15, 7, 2.5, 0.5);
  drawGroundShadow(ctx, gx + 34, gy + 15, 7, 2.5, 0.5);
  for (const [px0, dir] of [
    [gx - 6, -1],
    [gx + 30, 1],
  ] as const) {
    // Stepped stone pier base & 3-tone shaft
    pxRect(ctx, px0 - 1, gy + 10, 10, 6, '#08040f');
    pxRect(ctx, px0, gy + 11, 8, 4, '#3a2b4a');
    pxRect(ctx, px0, gy + 11, 8, 1, '#7c678f');
    pxRect(ctx, px0, gy - 9, 8, 20, '#08040f');
    pxRect(ctx, px0 + 1, gy - 8, 6, 18, '#2d203b');
    pxRect(ctx, px0 + 1, gy - 8, 2, 18, '#5e4973');
    pxRect(ctx, px0 + 5, gy - 8, 2, 18, '#1b1224');
    // Antique-gold collar & eave shadow under lantern cap
    pxRect(ctx, px0 - 1, gy - 11, 10, 4, '#08040f');
    pxRect(ctx, px0, gy - 10, 8, 2, '#d97706');
    pxRect(ctx, px0, gy - 10, 6, 1, '#fde047');
    pxRect(ctx, px0 + 1, gy - 7, 6, 2, '#08040f');
    // Glowing crimson-amber Baroque pier lantern
    pxRect(ctx, px0 + 1, gy - 17, 6, 6, '#08040f');
    pxRect(ctx, px0 + 2, gy - 16, 4, 4, '#e11d48');
    pxRect(ctx, px0 + 3, gy - 15, 2, 2, '#fde047');
    pxRect(ctx, px0 + 2, gy - 19, 4, 2, '#475569');
    pxRect(ctx, px0 + 3, gy - 20, 2, 1, '#fbbf24');
    // Curved gilded iron scroll volute sweeping outward (leaves center lane 100% open)
    const sx = dir < 0 ? px0 - 6 : px0 + 8;
    pxRect(ctx, sx, gy - 3, 6, 2, '#08040f');
    pxRect(ctx, sx, gy - 2, 6, 1, '#d97706');
    pxRect(ctx, sx + (dir < 0 ? 1 : 3), gy - 5, 2, 2, '#fde047');
    pxRect(ctx, sx + (dir < 0 ? 0 : 4), gy - 1, 2, 6, '#475569');
    pxRect(ctx, sx + (dir < 0 ? 1 : 4), gy + 4, 3, 2, '#d97706');
  }
  // Open wrought-iron scrolled gate leaves angled inward along pier edges
  pxRect(ctx, gx + 2, gy + 3, 3, 14, '#08040f');
  pxRect(ctx, gx + 3, gy + 4, 1, 12, '#94a3b8');
  pxRect(ctx, gx + 2, gy + 6, 2, 1, '#d97706');
  pxRect(ctx, gx + 27, gy + 3, 3, 14, '#08040f');
  pxRect(ctx, gx + 28, gy + 4, 1, 12, '#94a3b8');
  pxRect(ctx, gx + 28, gy + 6, 2, 1, '#d97706');

  drawFamilyCrypt(ctx);
  for (const [rx, ry] of MANOR_ROSES) {
    drawCrimsonRoseBush(ctx, rx * T + 3, ry * T + 5);
  }

  // ── 8b. Sculpted North Back-Ridge Ruins, Ore Heaps & Blood Manor Side Iron Garden ──
  // NW back ridge: organic amethyst crystals framing behind Shadow Cathedral spire
  drawAmethystCrystalCluster(ctx, 4 * T + 12, 7 * T + 2, 0.9);
  drawAmethystCrystalCluster(ctx, 11 * T + 10, 7 * T + 2, 0.9);

  // NE back ridge behind Crimson Forge kept clean so the smokestacks & boiler silhouette read crisply

  // Blood Manor right-side Wrought-Iron Garden (`x=19..21, y=34..41`, clear of wing & boulevard)
  drawIronFenceSegment(ctx, 19 * T, 34 * T, 3 * T - 2);
  drawIronFenceSegment(ctx, 19 * T, 41 * T, 3 * T - 2);
  // Carved Gothic Blood-Rose stone well/basin at (20.2 * T, 37.5 * T)
  const wellX = Math.round(20.2 * T);
  const wellY = Math.round(37.5 * T);
  drawGroundShadow(ctx, wellX, wellY + 8, 13, 5, 0.5);
  drawPixelEllipse(ctx, wellX, wellY + 2, 12, 8, '#08040f');
  drawPixelEllipse(ctx, wellX, wellY + 1, 10, 6, '#4a3959');
  drawPixelEllipse(ctx, wellX, wellY - 1, 8, 4, '#2b0410');
  drawPixelEllipse(ctx, wellX, wellY - 1, 6, 3, '#9f1239');
  pxRect(ctx, wellX - 3, wellY - 2, 4, 1, '#fb7185');
  pxRect(ctx, wellX - 10, wellY - 2, 2, 4, '#25453b'); // mossy well lip
  // Tall Gothic iron garden lantern at (19.4 * T, 39.2 * T)
  const glX = Math.round(19.4 * T);
  const glY = Math.round(39.2 * T);
  drawGroundShadow(ctx, glX + 2, glY + 8, 4, 2, 0.45);
  pxRect(ctx, glX + 1, glY - 10, 3, 18, '#08040f');
  pxRect(ctx, glX + 2, glY - 9, 1, 16, '#64748b');
  pxRect(ctx, glX, glY - 14, 5, 6, '#08040f');
  pxRect(ctx, glX + 1, glY - 13, 3, 4, '#e11d48');
  pxRect(ctx, glX + 2, glY - 12, 1, 2, '#fde047');
  // Weathered memorial stone tablet at (21, 38) + 3 thorny crimson rose bushes
  pxRect(ctx, 21 * T + 2, 38 * T + 2, 9, 12, '#08040f');
  pxRect(ctx, 21 * T + 3, 38 * T + 3, 7, 10, '#4a3959');
  pxRect(ctx, 21 * T + 3, 38 * T + 3, 2, 10, '#7c678f');
  pxRect(ctx, 21 * T + 5, 38 * T + 6, 3, 1, '#1a1122');
  drawCrimsonRoseBush(ctx, 19 * T + 2, 35 * T + 4);
  drawCrimsonRoseBush(ctx, 21 * T + 1, 36 * T + 2);
  drawCrimsonRoseBush(ctx, 20 * T + 2, 40 * T - 2);

  // ── 9. Amethyst Cliff Crystals & Gnarled Dead Trees ───────────────────────────
  for (const c of CLIFF_CRYSTALS) {
    drawAmethystCrystalCluster(ctx, c.x * T + 5, c.y * T + 7, c.scale);
  }
  const sortedTrees = [...CLIFF_DEAD_TREES].sort((a, b) => a.y - b.y || a.x - b.x);
  for (const t of sortedTrees) {
    drawDeadTree(ctx, t.x * T + 8, t.y * T + 12, t.scale, t.v);
  }
}
