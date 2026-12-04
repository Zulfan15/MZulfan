/**
 * Elevation-aware Gen 4/5 Pokémon Mountain Cliff Renderer (Sinnoh / HGSS / Unova Style).
 *
 * Classifies every cliff tile by its surrounding plateau vs. valley elevation:
 *  - M_FACE   : South-facing 2-to-3 tile tall craggy rock wall (bold overhanging turf crown,
 *               polygonal vertical crag columns, mid-wall horizontal rock shelves, scalloped
 *               boulder base toes, and cast shadow + rubble onto the ground below)
 *  - M_OUTER  : Outer rocky flank of a 2-wide side cliff (stepped vertical rock strata & dark rim)
 *  - M_INNER  : Plateau grass edge above a side cliff (carved stone rim + scalloped turf overhang)
 *  - M_SINGLE : 1-wide side wall (half craggy rock flank, half overhanging plateau turf)
 *  - M_RIM    : North back edge of a plateau seen from above (sunlit rock rim + dark drop edge)
 */
import { TILE_SIZE } from '../sprites';
import {
  getExplicitStairsDirFromTileKey,
  isCliffStairsTileKey,
  townConfig,
  type StairClimbDir,
} from '../townConfig';
import { Tile, type TownMap } from '../types';
import { computeTownElevation } from './townGeography';

const M_FACE = 1;
const M_OUTER = 2;
const M_INNER = 3;
const M_SINGLE = 4;
const M_RIM = 5;
const M_TOP = 6;
const FAR = 99;

interface RockPalette {
  outline: string;
  crevice: string;
  deep: string;
  dark: string;
  mid: string;
  midWarm: string;
  light: string;
  hl: string;
}

const PAL_LIT: RockPalette = {
  outline: '#241409',
  crevice: '#38200f',
  deep: '#4f3018',
  dark: '#6e4928',
  mid: '#8f6239',
  midWarm: '#9d6d41',
  light: '#be8e5c',
  hl: '#e3be8c',
};

const PAL_SHADE: RockPalette = {
  outline: '#1d1007',
  crevice: '#2d1a0c',
  deep: '#3f2612',
  dark: '#59391f',
  mid: '#754e2d',
  midWarm: '#805734',
  light: '#9c6e45',
  hl: '#bd9266',
};

const PAL_WET: RockPalette = {
  outline: '#111923',
  crevice: '#1c2836',
  deep: '#263648',
  dark: '#344960',
  mid: '#455f7a',
  midWarm: '#4d6a87',
  light: '#6485a3',
  hl: '#8cb0cc',
};

interface CliffPrep {
  map: TownMap;
  w: number;
  h: number;
  cliff: Uint8Array;
  stairs: Uint8Array;
  stairDir: Uint8Array; // 0=N, 1=E, 2=S, 3=W
  ledge: Uint8Array;
  baseElev: Int8Array;
  elev: Int8Array;
  mode: Uint8Array;
  dir: Int8Array;
  row: Uint8Array;
  faceHeight: Uint8Array;
  lowN: Uint8Array;
  lowS: Uint8Array;
  lowW: Uint8Array;
  lowE: Uint8Array;
}

const STAIR_DIR_CHARS: readonly StairClimbDir[] = ['N', 'E', 'S', 'W'];

function encodeStairDir(d: StairClimbDir): number {
  return d === 'E' ? 1 : d === 'S' ? 2 : d === 'W' ? 3 : 0;
}

let prep: CliffPrep | null = null;

function hh(a: number, b: number): number {
  let n = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return (n ^ (n >>> 16)) >>> 0;
}

/**Elevation-tinted organic meadow green (NO 1x1 chessboard grid!). */
export function getPlateauGrassColor(elevLevel: number, x: number, y: number): string {
  const wave = Math.sin(x * 0.37 + y * 0.23) + Math.cos(x * 0.19 - y * 0.41);
  if (elevLevel >= 3) return wave > 0.45 ? '#7ac952' : wave < -0.45 ? '#66b540' : '#70bf48';
  if (elevLevel === 2) return wave > 0.45 ? '#73c24c' : wave < -0.45 ? '#5fad3b' : '#69b844';
  return wave > 0.45 ? '#6dbd48' : wave < -0.45 ? '#59a639' : '#63b240';
}

export function getTownElevationAt(map: TownMap | null, x: number, y: number): number {
  const P = ensurePrep(map);
  if (!P || x < 0 || y < 0 || x >= P.w || y >= P.h) return 1;
  return P.baseElev[y * P.w + x];
}

/** Recomputes cliff classification for `map` + active `townConfig` overrides. */
export function prepareTownCliffs(map: TownMap): void {
  const { w, h } = map;
  const N = w * h;
  const cliff = new Uint8Array(N);
  const stairs = new Uint8Array(N);
  const ledge = new Uint8Array(N);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const ov = townConfig.getTileOverride(x, y);
      const g = map.ground[i];
      if (ov) {
        cliff[i] = ov === 'cliff' ? 1 : 0;
        stairs[i] = isCliffStairsTileKey(ov) ? 1 : 0;
        ledge[i] = ov === 'ledge' ? 1 : 0;
      } else {
        cliff[i] = g === Tile.CLIFF || g === Tile.WATERFALL ? 1 : 0;
        stairs[i] = g === Tile.CLIFF_STAIRS ? 1 : 0;
        ledge[i] = g === Tile.LEDGE ? 1 : 0;
      }
    }
  }

  const baseElev = computeTownElevation(w, h, map.ground);
  const elev = Int8Array.from(baseElev);

  // Cliff tiles inherit the raised plateau elevation; freestanding outcrops rise +1 above flat ground!
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!cliff[i]) continue;
      let hi = -99;
      let lo = 99;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const j = ny * w + nx;
          if (cliff[j] || stairs[j]) continue;
          if (baseElev[j] > hi) hi = baseElev[j];
          if (baseElev[j] < lo) lo = baseElev[j];
        }
      }
      if (hi < -50) {
        elev[i] = 2;
      } else if (hi === lo) {
        // Freestanding rock outcrop or custom editor cliff painted on flat terrain!
        elev[i] = hi + 1;
      } else {
        elev[i] = hi;
      }
    }
  }

  const scan = (x: number, y: number, dx: number, dy: number, self: number): number => {
    let d = 0;
    let cx = x + dx;
    let cy = y + dy;
    while (cx >= 0 && cy >= 0 && cx < w && cy < h) {
      const j = cy * w + cx;
      if (cliff[j]) {
        d++;
        if (d > 40) return FAR;
        cx += dx;
        cy += dy;
        continue;
      }
      if (stairs[j]) return FAR;
      return elev[j] < self ? d : FAR;
    }
    return FAR;
  };

  const mode = new Uint8Array(N);
  const dir = new Int8Array(N);
  const row = new Uint8Array(N);
  const faceHeight = new Uint8Array(N).fill(1);
  const lowN = new Uint8Array(N).fill(FAR);
  const lowS = new Uint8Array(N).fill(FAR);
  const lowW = new Uint8Array(N).fill(FAR);
  const lowE = new Uint8Array(N).fill(FAR);
  const cliffAt = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < w && y < h && cliff[y * w + x] === 1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!cliff[i]) continue;
      const self = elev[i];
      const lS = scan(x, y, 0, 1, self);
      const lN = scan(x, y, 0, -1, self);
      const lW = scan(x, y, -1, 0, self);
      const lE = scan(x, y, 1, 0, self);
      lowS[i] = lS;
      lowN[i] = lN;
      lowW[i] = lW;
      lowE[i] = lE;

      const sideDist = Math.min(lW, lE);
      const isTrueSouthFace =
        (lS === 0 && (sideDist > 0 || !cliffAt(x, y - 1))) ||
        (lS >= 1 && lS <= 3 && cliffAt(x, y + 1) && lS <= sideDist);

      if (isTrueSouthFace) {
        mode[i] = M_FACE;
        row[i] = lS;
      } else if (sideDist <= 2) {
        const dd = lW <= lE ? -1 : 1;
        dir[i] = dd;
        const innerHasCliff = cliffAt(x - dd, y) && scan(x - dd, y, dd, 0, elev[y * w + (x - dd)]) <= 2;
        if (sideDist === 0) {
          mode[i] = cliffAt(x - dd, y) ? M_OUTER : M_SINGLE;
        } else if (innerHasCliff) {
          mode[i] = M_OUTER;
        } else {
          mode[i] = M_INNER;
        }
      } else if (lN === 0) {
        mode[i] = M_RIM;
      } else if (lN <= 2) {
        mode[i] = M_TOP;
      } else {
        mode[i] = M_FACE;
        row[i] = 0;
      }
    }
  }

  // Compute total vertical stack height for every M_FACE column so mid-wall strata ledges align cleanly
  for (let x = 0; x < w; x++) {
    let y = 0;
    while (y < h) {
      if (mode[y * w + x] !== M_FACE) {
        y++;
        continue;
      }
      let yEnd = y;
      while (yEnd + 1 < h && mode[(yEnd + 1) * w + x] === M_FACE) yEnd++;
      const stackH = yEnd - y + 1;
      for (let yy = y; yy <= yEnd; yy++) {
        faceHeight[yy * w + x] = stackH;
      }
      y = yEnd + 1;
    }
  }

  // Classify 4-way climbing orientation (N / E / S / W) for every connected staircase cluster
  const stairDir = new Uint8Array(N);
  const visitedStairs = new Uint8Array(N);
  const sampleGroundElev = (sx: number, sy: number, dx: number, dy: number): number | null => {
    for (let step = 1; step <= 2; step++) {
      const nx = sx + dx * step;
      const ny = sy + dy * step;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const ni = ny * w + nx;
      if (cliff[ni] || stairs[ni]) continue;
      return baseElev[ni];
    }
    return null;
  };

  for (let sy = 0; sy < h; sy++) {
    for (let sx = 0; sx < w; sx++) {
      const startIdx = sy * w + sx;
      if (!stairs[startIdx] || visitedStairs[startIdx]) continue;

      const comp: number[] = [];
      const queue: number[] = [startIdx];
      visitedStairs[startIdx] = 1;
      let explicitDir: StairClimbDir | null = null;

      while (queue.length > 0) {
        const cur = queue.pop()!;
        comp.push(cur);
        const cx = cur % w;
        const cy = (cur / w) | 0;
        if (!explicitDir) {
          explicitDir = getExplicitStairsDirFromTileKey(townConfig.getTileOverride(cx, cy));
        }
        const nbs = [
          cx > 0 ? cur - 1 : -1,
          cx < w - 1 ? cur + 1 : -1,
          cy > 0 ? cur - w : -1,
          cy < h - 1 ? cur + w : -1,
        ];
        for (const nb of nbs) {
          if (nb >= 0 && stairs[nb] && !visitedStairs[nb]) {
            visitedStairs[nb] = 1;
            queue.push(nb);
          }
        }
      }

      let resolvedDir: StairClimbDir = 'N';
      if (explicitDir) {
        resolvedDir = explicitDir;
      } else {
        let cliffLR = 0;
        let cliffTB = 0;
        let sumN = 0, cntN = 0;
        let sumS = 0, cntS = 0;
        let sumW = 0, cntW = 0;
        let sumE = 0, cntE = 0;

        for (const idx of comp) {
          const cx = idx % w;
          const cy = (idx / w) | 0;
          if (!(cx > 0 && stairs[idx - 1])) {
            if (cliffAt(cx - 1, cy)) cliffLR++;
            const ev = sampleGroundElev(cx, cy, -1, 0);
            if (ev !== null) { sumW += ev; cntW++; }
          }
          if (!(cx < w - 1 && stairs[idx + 1])) {
            if (cliffAt(cx + 1, cy)) cliffLR++;
            const ev = sampleGroundElev(cx, cy, 1, 0);
            if (ev !== null) { sumE += ev; cntE++; }
          }
          if (!(cy > 0 && stairs[idx - w])) {
            if (cliffAt(cx, cy - 1)) cliffTB++;
            const ev = sampleGroundElev(cx, cy, 0, -1);
            if (ev !== null) { sumN += ev; cntN++; }
          }
          if (!(cy < h - 1 && stairs[idx + w])) {
            if (cliffAt(cx, cy + 1)) cliffTB++;
            const ev = sampleGroundElev(cx, cy, 0, 1);
            if (ev !== null) { sumS += ev; cntS++; }
          }
        }

        const avgN = cntN > 0 ? sumN / cntN : 1;
        const avgS = cntS > 0 ? sumS / cntS : 1;
        const avgW = cntW > 0 ? sumW / cntW : 1;
        const avgE = cntE > 0 ? sumE / cntE : 1;

        if (cliffTB > cliffLR) {
          resolvedDir = avgW > avgE ? 'W' : 'E';
        } else if (cliffLR > cliffTB) {
          resolvedDir = avgS > avgN ? 'S' : 'N';
        } else {
          const dEW = Math.abs(avgE - avgW);
          const dNS = Math.abs(avgN - avgS);
          if (dEW > dNS) {
            resolvedDir = avgW > avgE ? 'W' : 'E';
          } else if (dNS > dEW) {
            resolvedDir = avgS > avgN ? 'S' : 'N';
          } else {
            resolvedDir = 'N';
          }
        }
      }

      const defaultEncoded = encodeStairDir(resolvedDir);
      for (const idx of comp) {
        const cx = idx % w;
        const cy = (idx / w) | 0;
        const perTileExplicit = getExplicitStairsDirFromTileKey(townConfig.getTileOverride(cx, cy));
        stairDir[idx] = perTileExplicit ? encodeStairDir(perTileExplicit) : defaultEncoded;
      }
    }
  }

  prep = {
    map,
    w,
    h,
    cliff,
    stairs,
    stairDir,
    ledge,
    baseElev,
    elev,
    mode,
    dir,
    row,
    faceHeight,
    lowN,
    lowS,
    lowW,
    lowE,
  };
}

export function getCliffStairsDirection(
  map: TownMap | null,
  x: number,
  y: number
): StairClimbDir {
  const explicit = getExplicitStairsDirFromTileKey(townConfig.getTileOverride(x, y));
  if (explicit) return explicit;
  const P = ensurePrep(map);
  if (!P || x < 0 || y < 0 || x >= P.w || y >= P.h) return 'N';
  return STAIR_DIR_CHARS[P.stairDir[y * P.w + x]] ?? 'N';
}

function ensurePrep(map: TownMap | null): CliffPrep | null {
  if (map && (!prep || prep.map !== map)) prepareTownCliffs(map);
  return prep;
}

function cliffAtP(P: CliffPrep, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < P.w && y < P.h && P.cliff[y * P.w + x] === 1;
}

function stairsAtP(P: CliffPrep, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < P.w && y < P.h && P.stairs[y * P.w + x] === 1;
}

// ───────────────────────── Craggy Pokémon Rock Primitives ─────────────────────────

/**
 * Draws seamless world-aligned Sinnoh/Unova craggy rock facets (vertical polygonal columns +
 * stepped horizontal strata shelves, NOT flat brick masonry!).
 */
function drawCraggyRockRegion(
  ctx: CanvasRenderingContext2D,
  clipX: number,
  clipY: number,
  clipW: number,
  clipH: number,
  pal: RockPalette,
  verticalFlank: boolean
) {
  if (clipW <= 0 || clipH <= 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(clipX, clipY, clipW, clipH);
  ctx.clip();

  // Base mid-tone sienna rock
  ctx.fillStyle = pal.mid;
  ctx.fillRect(clipX, clipY, clipW, clipH);

  if (!verticalFlank) {
    // Tall craggy vertical rock columns (width 8px in world space, staggered heights 12px)
    const COL_W = 8;
    const BAND_H = 12;
    const b0 = Math.floor(clipY / BAND_H) - 1;
    const b1 = Math.floor((clipY + clipH) / BAND_H) + 1;

    for (let b = b0; b <= b1; b++) {
      const by = b * BAND_H;
      const xShift = (hh(b, 31) % 4) * 2;
      const c0 = Math.floor((clipX + xShift) / COL_W) - 1;
      const c1 = Math.floor((clipX + clipW + xShift) / COL_W) + 1;

      for (let c = c0; c <= c1; c++) {
        const hsh = hh(c, b);
        const cx = c * COL_W - xShift;
        const jitterY = (hsh % 3) - 1;
        const fy = by + jitterY;
        const fw = COL_W;
        const fh = BAND_H;

        // Column body tone variation
        ctx.fillStyle = hsh % 3 === 0 ? pal.midWarm : hsh % 3 === 1 ? pal.mid : pal.dark;
        ctx.fillRect(cx + 1, fy + 1, fw - 1, fh - 1);

        // Sunlit angled top-left facet (signature Pokémon 3D crag look!)
        ctx.fillStyle = pal.light;
        ctx.fillRect(cx + 1, fy + 1, fw - 2, 2);
        ctx.fillRect(cx + 1, fy + 3, 2, fh - 5);
        ctx.fillStyle = pal.hl;
        ctx.fillRect(cx + 2, fy + 1, Math.max(2, fw - 4), 1);
        ctx.fillRect(cx + 1, fy + 2, 1, 2);

        // Deep right & bottom rock shadow bevel
        ctx.fillStyle = pal.dark;
        ctx.fillRect(cx + fw - 2, fy + 2, 1, fh - 3);
        ctx.fillRect(cx + 2, fy + fh - 2, fw - 3, 1);

        // Craggy vertical fissure & stepped strata shelf
        ctx.fillStyle = pal.crevice;
        ctx.fillRect(cx, fy + 1, 1, fh - 2);
        ctx.fillRect(cx + 1, fy + fh - 1, fw - 1, 1);

        // Occasional diagonal rock crack or moss cushion
        if (hsh % 5 === 0) {
          ctx.fillStyle = pal.deep;
          ctx.fillRect(cx + 4, fy + 4, 1, 4);
          ctx.fillRect(cx + 5, fy + 7, 1, 3);
        } else if (hsh % 11 === 0) {
          ctx.fillStyle = '#4d8f2e';
          ctx.fillRect(cx + 2, fy + 1, 3, 2);
          ctx.fillStyle = '#78c952';
          ctx.fillRect(cx + 3, fy + 1, 2, 1);
        }
      }
    }
  } else {
    // 2.5D Side-Flank Crag Columns: chunky polygonal rock buttresses with sunlit upward
    // ledges and deep vertical crevices (matches M_FACE crag character instead of flat bars!)
    const BAND_H = 12;
    const b0 = Math.floor(clipY / BAND_H) - 1;
    const b1 = Math.floor((clipY + clipH) / BAND_H) + 1;
    for (let b = b0; b <= b1; b++) {
      const hsh = hh(b, Math.floor(clipX / 8) + 71);
      const fy = b * BAND_H + ((hsh % 3) - 1);
      const fh = BAND_H;

      // Crag block body tone
      ctx.fillStyle = hsh % 2 === 0 ? pal.midWarm : pal.mid;
      ctx.fillRect(clipX, fy + 1, clipW, fh - 2);

      // Bright upward-facing sunlit rock shelf (catches sky/top light just like horizontal cliffs!)
      ctx.fillStyle = PAL_LIT.light;
      ctx.fillRect(clipX, fy + 1, clipW, 2);
      ctx.fillStyle = PAL_LIT.hl;
      ctx.fillRect(clipX + 1, fy + 1, Math.max(1, clipW - 2), 1);

      // Stepped mid-block vertical facet & deep crevice split
      const splitOff = 3 + (hsh % Math.max(2, clipW - 5));
      ctx.fillStyle = pal.dark;
      ctx.fillRect(clipX + splitOff, fy + 2, Math.max(1, clipW - splitOff), fh - 3);
      ctx.fillStyle = pal.crevice;
      ctx.fillRect(clipX + splitOff, fy + 2, 1, fh - 3);

      // Deep horizontal overhang fissure under each crag block
      ctx.fillStyle = pal.deep;
      ctx.fillRect(clipX, fy + fh - 3, clipW, 2);
      ctx.fillStyle = pal.outline;
      ctx.fillRect(clipX, fy + fh - 1, clipW, 1);
    }
  }

  ctx.restore();
}

/** Thick Sinnoh-style overhanging plateau grass lip at the top of a front rock face. */
function drawTopLip(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number,
  x0: number,
  w: number,
  elevLevel: number
) {
  const g = getPlateauGrassColor(elevLevel, x, y);
  // Deep overhang shadow cast onto the rock wall directly below the turf crown
  ctx.fillStyle = 'rgba(20, 10, 3, 0.58)';
  ctx.fillRect(px + x0, py + 5, w, 3);

  // Plateau meadow turf body
  ctx.fillStyle = g;
  ctx.fillRect(px + x0, py, w, 5);

  // Sunlit bright rim along the cliff brow
  ctx.fillStyle = '#92e665';
  ctx.fillRect(px + x0, py + 3, w, 1);

  // Scalloped overhanging turf teeth + crisp dark outline under the lip!
  for (let i = 0; i < w; i += 4) {
    const drop = 1 + (hh(x * 16 + x0 + i, y) % 2);
    const segW = Math.min(4, w - i);
    ctx.fillStyle = '#529e34';
    ctx.fillRect(px + x0 + i, py + 4, segW, drop);
    ctx.fillStyle = '#244a17';
    ctx.fillRect(px + x0 + i, py + 4 + drop, segW, 1);
  }
}

/** Sculpted 3D rock & scalloped turf brow at the north back edge of a plateau seen from above. */
function drawRimTop(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number,
  x0: number,
  w: number,
  pal: RockPalette,
  elevLevel: number
) {
  // 1. Exposed northern crag shoulder (8px tall) dropping toward the northern valley
  drawCraggyRockRegion(ctx, px + x0, py, w, 8, pal, false);
  ctx.fillStyle = pal.outline;
  ctx.fillRect(px + x0, py, w, 1);
  ctx.fillStyle = PAL_LIT.hl;
  ctx.fillRect(px + x0, py + 1, w, 2);

  // 2. Plateau meadow grass creeping up from the south with scalloped 3D stone-turf curb!
  const g = getPlateauGrassColor(elevLevel, x, y);
  ctx.fillStyle = g;
  ctx.fillRect(px + x0, py + 8, w, TILE_SIZE - 8);

  for (let i = 0; i < w; i += 4) {
    const segW = Math.min(4, w - i);
    const rise = hh(x * 16 + x0 + i, y * 13) % 2;
    const ty = py + 7 - rise;
    ctx.fillStyle = '#1f4214';
    ctx.fillRect(px + x0 + i, ty - 1, segW, 1);
    ctx.fillStyle = '#4e9c32';
    ctx.fillRect(px + x0 + i, ty, segW, 1);
    ctx.fillStyle = '#92e665';
    ctx.fillRect(px + x0 + i, ty + 1, segW, 1);
    if (rise > 0) {
      ctx.fillStyle = g;
      ctx.fillRect(px + x0 + i, ty + 2, segW, 1);
    }
  }
}

// ───────────────────────── Tile Renderers ─────────────────────────

function renderFace(
  ctx: CanvasRenderingContext2D,
  P: CliffPrep,
  px: number,
  py: number,
  x: number,
  y: number
) {
  const i = y * P.w + x;
  const r = P.row[i];
  const stackH = P.faceHeight[i];
  const elevLevel = P.elev[i];

  // If r === 0 (bottom of cliff face), pre-fill bottom 3px with lower ground color so scalloped boulder toes sit naturally on the ground!
  if (r === 0 && y + 1 < P.h) {
    const belowTile = P.map.ground[(y + 1) * P.w + x];
    const belowElev = P.baseElev[(y + 1) * P.w + x];
    ctx.fillStyle =
      belowTile === Tile.WATER || belowTile === Tile.SHALLOW_WATER
        ? '#1e6498'
        : belowTile === Tile.SAND || belowTile === Tile.DIRT_PATH
          ? '#e6cb8a'
          : belowTile === Tile.PATH
            ? '#dfd5c5'
            : getPlateauGrassColor(belowElev, x, y + 1);
    ctx.fillRect(px, py + 12, TILE_SIZE, 4);
  }

  drawCraggyRockRegion(ctx, px, py, TILE_SIZE, r === 0 ? 14 : TILE_SIZE, PAL_LIT, false);

  // Mid-cliff horizontal strata terrace ledge between upper & lower rock tiers!
  if (r > 0 && stackH >= 2) {
    ctx.fillStyle = PAL_LIT.crevice;
    ctx.fillRect(px, py + 14, TILE_SIZE, 1);
    ctx.fillStyle = PAL_LIT.hl;
    ctx.fillRect(px + 1, py + 15, TILE_SIZE - 2, 1);
  }

  if (r === 0) {
    // Grounded ambient shading & craggy scalloped boulder toes at bottom of wall!
    ctx.fillStyle = 'rgba(24, 12, 4, 0.22)';
    ctx.fillRect(px, py + 9, TILE_SIZE, 5);

    for (let k = 0; k < TILE_SIZE; k += 4) {
      const toeDrop = hh(x * 16 + k, y * 7) % 3; // 0..2px scalloped rock toe
      const botY = py + 13 + toeDrop;
      ctx.fillStyle = PAL_LIT.dark;
      ctx.fillRect(px + k, py + 12, 4, toeDrop + 1);
      ctx.fillStyle = PAL_LIT.outline;
      ctx.fillRect(px + k, botY, 4, 1);
    }
  }

  // Overhanging plateau grass crown at the top row of the cliff face
  const nCliff = cliffAtP(P, x, y - 1);
  const nIdx = (y - 1) * P.w + x;
  const nMode = y > 0 ? P.mode[nIdx] : 0;
  const hasTopCrown = !nCliff || nMode === M_INNER || nMode === M_RIM || nMode === M_TOP;
  if (hasTopCrown) {
    drawTopLip(ctx, px, py, x, y, 0, TILE_SIZE, elevLevel);
    // Cascading HGSS cliff ivy vines & tiny alpine blossoms hanging over rock face!
    const vh = hh(x * 13, y * 29);
    if (vh % 4 === 0) {
      const vx = px + 3 + (vh % 8);
      const vLen = 5 + (vh % 5);
      ctx.fillStyle = '#1f4f16';
      ctx.fillRect(vx, py + 5, 3, vLen);
      ctx.fillStyle = '#4ca635';
      ctx.fillRect(vx, py + 5, 2, vLen - 1);
      ctx.fillStyle = '#8be05c';
      ctx.fillRect(vx, py + 5, 1, Math.max(2, vLen - 3));
      if (vh % 8 === 0) {
        ctx.fillStyle = '#fde047';
        ctx.fillRect(vx + 1, py + 7, 2, 2);
      }
    }
  } else if (nMode === M_SINGLE) {
    if (P.dir[nIdx] === -1) drawTopLip(ctx, px, py, x, y, 8, 8, elevLevel);
    else drawTopLip(ctx, px, py, x, y, 0, 8, elevLevel);
  }

  // Crisp outer left/right corner silhouettes when bordering lower ground
  if (P.lowW[i] === 0) {
    ctx.fillStyle = PAL_LIT.outline;
    ctx.fillRect(px, py, 1, TILE_SIZE);
    ctx.fillStyle = PAL_LIT.hl;
    ctx.fillRect(px + 1, py + 2, 2, TILE_SIZE - 4);
  }
  if (P.lowE[i] === 0) {
    ctx.fillStyle = 'rgba(18, 9, 2, 0.34)';
    ctx.fillRect(px + 11, py, 4, TILE_SIZE);
    ctx.fillStyle = PAL_LIT.outline;
    ctx.fillRect(px + 15, py, 1, TILE_SIZE);
  }
}

/** Samples the true ground color of a lower-ground neighbor tile (prevents green bleed onto roads/sand!). */
function getLowerNeighborGroundColor(P: CliffPrep, nx: number, ny: number): string {
  if (nx < 0 || ny < 0 || nx >= P.w || ny >= P.h) return getPlateauGrassColor(1, nx, ny);
  const ov = townConfig.getTileOverride(nx, ny);
  if (ov === 'cobble' || ov === 'lab_paver' || ov === 'dev_paver') return '#dbd5c9';
  if (ov === 'sand') return '#e6cb8a';
  if (ov === 'water' || ov === 'shallow_water') return '#2989cc';
  const gt = P.map.ground[ny * P.w + nx];
  if (!ov) {
    if (gt === Tile.PATH || gt === Tile.PLAZA || gt === Tile.CLIFF_STAIRS) return '#dbd5c9';
    if (gt === Tile.SAND || gt === Tile.DIRT_PATH) return '#e6cb8a';
    if (gt === Tile.WATER || gt === Tile.SHALLOW_WATER) return '#2989cc';
  }
  return getPlateauGrassColor(P.baseElev[ny * P.w + nx], nx, ny);
}

/**
 * Draws a diagonal-sloping 3/4 craggy rock flank (`tierDropPx` shifts the lower cliff tier
 * downward in Y relative to the upper tier so the eye immediately reads the downward drop!).
 */
function drawSlopedSideRock(
  ctx: CanvasRenderingContext2D,
  clipX: number,
  clipY: number,
  clipW: number,
  clipH: number,
  pal: RockPalette,
  dir: number,
  tierDropPx: number
) {
  if (clipW <= 0 || clipH <= 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(clipX, clipY, clipW, clipH);
  ctx.clip();

  ctx.fillStyle = pal.mid;
  ctx.fillRect(clipX, clipY, clipW, clipH);

  const BAND_H = 12;
  const b0 = Math.floor((clipY - tierDropPx) / BAND_H) - 1;
  const b1 = Math.floor((clipY + clipH - tierDropPx) / BAND_H) + 1;

  // Subdivide width into 2 stepped crag sub-columns that slope downward toward `dir` (+1 East, -1 West)
  const halfW = Math.max(3, Math.floor(clipW / 2));
  for (let sub = 0; sub < 2; sub++) {
    const subX = sub === 0 ? clipX : clipX + halfW;
    const subW = sub === 0 ? halfW : clipW - halfW;
    if (subW <= 0) continue;
    // Outer sub-column drops +2px lower in screen Y than inner sub-column (3/4 oblique slope!)
    const isOuterSub = (dir === 1 && sub === 1) || (dir === -1 && sub === 0);
    const yDrop = tierDropPx + (isOuterSub ? 2 : 0);

    for (let b = b0; b <= b1; b++) {
      const hsh = hh(b * 3 + sub, Math.floor(subX / 4) + 53);
      const fy = b * BAND_H + yDrop + (hsh % 2);

      // Rock column body
      ctx.fillStyle = isOuterSub
        ? dir === 1
          ? pal.dark
          : pal.midWarm
        : hsh % 2 === 0
          ? pal.midWarm
          : pal.mid;
      ctx.fillRect(subX, fy + 1, subW, BAND_H - 2);

      // Sunlit upward-facing crag shelf (bright top ledge — key Sinnoh/HGSS 3D cliff cue!)
      ctx.fillStyle = PAL_LIT.light;
      ctx.fillRect(subX, fy + 1, subW, 2);
      ctx.fillStyle = dir === -1 || !isOuterSub ? PAL_LIT.hl : PAL_LIT.light;
      ctx.fillRect(subX + (dir === 1 ? 0 : 1), fy + 1, Math.max(1, subW - 1), 1);

      // Vertical sunlit or shaded rock bevel along crag side
      if (dir === -1) {
        ctx.fillStyle = PAL_LIT.light;
        ctx.fillRect(subX, fy + 3, 1, BAND_H - 5);
      } else {
        ctx.fillStyle = pal.deep;
        ctx.fillRect(subX + subW - 1, fy + 3, 1, BAND_H - 4);
      }

      // Deep horizontal overhang crevice under each crag block
      ctx.fillStyle = pal.deep;
      ctx.fillRect(subX, fy + BAND_H - 2, subW, 1);
      ctx.fillStyle = pal.crevice;
      ctx.fillRect(subX, fy + BAND_H - 1, subW, 1);
    }

    // Craggy vertical fissure separating inner & outer sub-columns
    if (sub === 1) {
      ctx.fillStyle = pal.crevice;
      for (let py0 = clipY; py0 < clipY + clipH; py0 += 4) {
        const jx = subX + ((hh(py0, clipX) % 2) - (dir === 1 ? 0 : 1));
        ctx.fillRect(jx, py0, 1, 3);
      }
    }
  }

  ctx.restore();
}

function drawOuterSilhouette(
  ctx: CanvasRenderingContext2D,
  P: CliffPrep,
  px: number,
  py: number,
  x: number,
  y: number,
  dir: number,
  pal: RockPalette,
  bandH = TILE_SIZE
) {
  const groundCol = getLowerNeighborGroundColor(P, x + dir, y);
  for (let j = 0; j < bandH; j += 4) {
    const segH = Math.min(4, bandH - j);
    // Scalloped 3D boulder toes at the cliff foot (0..2px organic rock jutting!)
    const indent = hh(x * 7, y * 16 + j) % 3 === 0 ? 2 : hh(x * 3, y * 16 + j) % 2;
    if (indent > 0) {
      ctx.fillStyle = groundCol;
      ctx.fillRect(dir === -1 ? px : px + TILE_SIZE - indent, py + j, indent, segH);
    }
    const edgePx = dir === -1 ? px + indent : px + TILE_SIZE - 1 - indent;
    // Grounded dark rock outline along the base of the cliff
    ctx.fillStyle = pal.outline;
    ctx.fillRect(edgePx, py + j, 1, segH);

    // Sculpted 3D boulder toe volume inside the outline
    if (dir === -1) {
      ctx.fillStyle = PAL_LIT.hl;
      ctx.fillRect(edgePx + 1, py + j, 1, Math.max(1, segH - 1));
      ctx.fillStyle = PAL_LIT.light;
      ctx.fillRect(edgePx + 2, py + j + 1, 1, Math.max(1, segH - 2));
    } else {
      ctx.fillStyle = pal.deep;
      ctx.fillRect(edgePx - 2, py + j, 2, segH);
      ctx.fillStyle = pal.crevice;
      ctx.fillRect(edgePx - 1, py + j + segH - 1, 1, 1);
    }
  }
}

/**
 * Thick Sinnoh/HGSS overhanging 3D plateau turf crown along a vertical cliff brow,
 * casting a deep dark undercut shadow onto the rock wall below it (matching `drawTopLip`!).
 */
function drawSideRim(
  ctx: CanvasRenderingContext2D,
  py: number,
  x: number,
  y: number,
  edgeX: number,
  dir: number,
  _pal: RockPalette,
  elevLevel: number,
  bandH = TILE_SIZE
) {
  const g = getPlateauGrassColor(elevLevel, x, y);

  for (let j = 0; j < bandH; j += 4) {
    const segH = Math.min(4, bandH - j);
    const jut = hh(x * 11, y * 16 + j) % 2; // 0..1px scalloped grass overhang wave

    if (dir === 1) {
      // Plateau is on the LEFT, cliff drops to the RIGHT (+X)
      const lipTipX = edgeX + jut; // overhangs out onto the rock!

      // 1. Deep 3D undercut cast shadow onto the rock wall beneath the overhanging turf!
      ctx.fillStyle = 'rgba(18, 9, 2, 0.62)';
      ctx.fillRect(lipTipX + 1, py + j, 3, segH);
      ctx.fillStyle = 'rgba(18, 9, 2, 0.28)';
      ctx.fillRect(lipTipX + 4, py + j, 2, segH);

      // 2. Plateau meadow grass fill up to the brow
      ctx.fillStyle = g;
      ctx.fillRect(edgeX - 3, py + j, 2 + jut, segH);

      // 3. Bright sunlit lime-green cliff brow (matches horizontal `drawTopLip` #92e665!)
      ctx.fillStyle = '#92e665';
      ctx.fillRect(lipTipX - 2, py + j, 1, segH);

      // 4. Thick overhanging turf lip + crisp dark green-brown outline
      ctx.fillStyle = '#4e9c32';
      ctx.fillRect(lipTipX - 1, py + j, 1, segH);
      ctx.fillStyle = '#1f4214';
      ctx.fillRect(lipTipX, py + j, 1, segH);
    } else {
      // Plateau is on the RIGHT, cliff drops to the LEFT (-X)
      const lipTipX = edgeX - 1 - jut;

      // 1. Deep 3D undercut cast shadow onto the rock wall beneath the overhanging turf!
      ctx.fillStyle = 'rgba(18, 9, 2, 0.56)';
      ctx.fillRect(lipTipX - 3, py + j, 3, segH);
      ctx.fillStyle = 'rgba(18, 9, 2, 0.24)';
      ctx.fillRect(lipTipX - 5, py + j, 2, segH);

      // 2. Plateau meadow grass fill
      ctx.fillStyle = g;
      ctx.fillRect(lipTipX + 2, py + j, 3 + jut, segH);

      // 3. Sunlit bright lime-green cliff brow catching western light!
      ctx.fillStyle = '#98eb6a';
      ctx.fillRect(lipTipX + 2, py + j, 1, segH);

      // 4. Thick overhanging turf lip + crisp dark outline
      ctx.fillStyle = '#4e9c32';
      ctx.fillRect(lipTipX + 1, py + j, 1, segH);
      ctx.fillStyle = '#1f4214';
      ctx.fillRect(lipTipX, py + j, 1, segH);
    }
  }

  // Occasional cascading cliff ivy tuft & tiny alpine blossom (harmonizes with horizontal M_FACE!)
  if (bandH >= TILE_SIZE) {
    const vh = hh(x * 19, y * 31);
    if (vh % 5 === 0) {
      const vy = py + 3 + (vh % 7);
      const vx = dir === 1 ? edgeX + 1 : edgeX - 4;
      ctx.fillStyle = '#1f4f16';
      ctx.fillRect(vx, vy, 3, 5);
      ctx.fillStyle = '#52ad38';
      ctx.fillRect(vx + (dir === 1 ? 0 : 1), vy, 2, 4);
      if (vh % 10 === 0) {
        ctx.fillStyle = '#fde047';
        ctx.fillRect(vx + 1, vy + 1, 1, 2);
      }
    }
  }
}

/** Jagged mid-cliff rock terrace drop between `M_INNER` (upper tier) and `M_OUTER` (lower tier). */
function drawMidTerraceDropOnOuter(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number,
  dir: number,
  pal: RockPalette,
  bandH = TILE_SIZE
) {
  for (let j = 0; j < bandH; j += 4) {
    const segH = Math.min(4, bandH - j);
    const jut = hh(x * 13, y * 16 + j + 5) % 2;
    if (dir === 1) {
      // Upper rock tier (`x - 1`) overhangs onto left edge of `M_OUTER` (`px .. px + 4`)
      const lipX = px + jut;
      ctx.fillStyle = 'rgba(18, 9, 2, 0.50)';
      ctx.fillRect(lipX + 1, py + j, 3, segH);
      ctx.fillStyle = PAL_LIT.midWarm;
      if (jut > 0) ctx.fillRect(px, py + j, jut, segH);
      ctx.fillStyle = pal.outline;
      ctx.fillRect(lipX, py + j, 1, segH);
    } else {
      // Upper rock tier (`x + 1`) overhangs onto right edge of `M_OUTER` (`px + 11 .. px + 15`)
      const lipX = px + TILE_SIZE - 1 - jut;
      ctx.fillStyle = 'rgba(18, 9, 2, 0.46)';
      ctx.fillRect(lipX - 3, py + j, 3, segH);
      ctx.fillStyle = PAL_LIT.hl;
      if (jut > 0) ctx.fillRect(lipX + 1, py + j, jut, segH);
      ctx.fillStyle = pal.outline;
      ctx.fillRect(lipX, py + j, 1, segH);
    }
  }
}

function renderOuter(
  ctx: CanvasRenderingContext2D,
  P: CliffPrep,
  px: number,
  py: number,
  x: number,
  y: number
) {
  const i = y * P.w + x;
  const dir = P.dir[i];
  const pal = dir === -1 ? PAL_LIT : PAL_SHADE;
  // Lower cliff wall shifted +4px DOWN in Y relative to M_INNER -> unmistakable 3/4 downward slope!
  drawSlopedSideRock(ctx, px, py, TILE_SIZE, TILE_SIZE, pal, dir, 4);
  drawMidTerraceDropOnOuter(ctx, px, py, x, y, dir, pal);
  drawOuterSilhouette(ctx, P, px, py, x, y, dir, pal);

  if (P.lowN[i] === 0) {
    const rx0 = dir === -1 ? 1 : 0;
    const rw = TILE_SIZE - 1;
    ctx.fillStyle = pal.outline;
    ctx.fillRect(px + rx0, py, rw, 1);
    ctx.fillStyle = PAL_LIT.hl;
    ctx.fillRect(px + rx0, py + 1, rw, 2);
    ctx.fillStyle = pal.crevice;
    ctx.fillRect(px + rx0, py + 3, rw, 1);
  }
}

function isPlateauWaterNeighbor(P: CliffPrep, nx: number, ny: number): boolean {
  if (nx < 0 || ny < 0 || nx >= P.w || ny >= P.h) return false;
  const ov = townConfig.getTileOverride(nx, ny);
  if (ov) return ov === 'water' || ov === 'shallow_water';
  const gt = P.map.ground[ny * P.w + nx];
  return gt === Tile.WATER || gt === Tile.SHALLOW_WATER || gt === Tile.WATERFALL;
}

function renderInner(
  ctx: CanvasRenderingContext2D,
  P: CliffPrep,
  px: number,
  py: number,
  x: number,
  y: number
) {
  const i = y * P.w + x;
  const dir = P.dir[i];
  const pal = dir === -1 ? PAL_LIT : PAL_SHADE;

  if (isPlateauWaterNeighbor(P, x - dir, y)) {
    // Stone basin wall retaining an elevated spring/lake (no fake grass strip on water!)
    drawSlopedSideRock(ctx, px, py, TILE_SIZE, TILE_SIZE, PAL_LIT, dir, 0);
    const curbX = dir === -1 ? px + 13 : px;
    ctx.fillStyle = pal.outline;
    ctx.fillRect(dir === -1 ? px + 15 : px, py, 1, TILE_SIZE);
    ctx.fillStyle = PAL_LIT.hl;
    ctx.fillRect(curbX + 1, py, 2, TILE_SIZE);
    if (P.lowN[i] === 0) drawRimTop(ctx, px, py, x, y, 0, TILE_SIZE, pal, P.elev[i]);
    return;
  }

  ctx.fillStyle = getPlateauGrassColor(P.elev[i], x, y);
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  // Upper crag terrace (10px wide, tierDropPx = 0 so it sits +4px HIGHER than M_OUTER!)
  const rockX = dir === -1 ? px : px + 6;
  drawSlopedSideRock(ctx, rockX, py, 10, TILE_SIZE, PAL_LIT, dir, 0);
  drawSideRim(ctx, py, x, y, dir === -1 ? px + 10 : px + 6, dir, pal, P.elev[i]);
  if (P.lowN[i] === 0) {
    const rx0 = dir === -1 ? 1 : 0;
    const rw = TILE_SIZE - 1;
    ctx.fillStyle = pal.outline;
    ctx.fillRect(px + rx0, py, rw, 1);
    ctx.fillStyle = PAL_LIT.hl;
    ctx.fillRect(px + rx0, py + 1, rw, 2);
    ctx.fillStyle = pal.crevice;
    ctx.fillRect(px + rx0, py + 3, rw, 1);
  }
}

function renderSingle(
  ctx: CanvasRenderingContext2D,
  P: CliffPrep,
  px: number,
  py: number,
  x: number,
  y: number
) {
  const i = y * P.w + x;
  const dir = P.dir[i];
  const pal = dir === -1 ? PAL_LIT : PAL_SHADE;

  if (isPlateauWaterNeighbor(P, x - dir, y)) {
    // 1-tile stone retaining wall bordering an elevated alpine spring/waterfall pool!
    drawSlopedSideRock(ctx, px, py, TILE_SIZE, TILE_SIZE, pal, dir, 2);
    drawOuterSilhouette(ctx, P, px, py, x, y, dir, pal);
    ctx.fillStyle = pal.outline;
    ctx.fillRect(dir === -1 ? px + 15 : px, py, 1, TILE_SIZE);
    ctx.fillStyle = PAL_LIT.hl;
    ctx.fillRect(dir === -1 ? px + 13 : px + 1, py, 2, TILE_SIZE);
    if (P.lowN[i] === 0) drawRimTop(ctx, px, py, x, y, 0, TILE_SIZE, pal, P.elev[i]);
    return;
  }

  ctx.fillStyle = getPlateauGrassColor(P.elev[i], x, y);
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  const rockX = dir === -1 ? px : px + 6;
  drawSlopedSideRock(ctx, rockX, py, 10, TILE_SIZE, pal, dir, 2);
  drawOuterSilhouette(ctx, P, px, py, x, y, dir, pal);
  drawSideRim(ctx, py, x, y, dir === -1 ? px + 10 : px + 6, dir, pal, P.elev[i]);
  if (P.lowN[i] === 0) {
    const rx0 = dir === -1 ? 1 : 0;
    const rw = TILE_SIZE - 1;
    ctx.fillStyle = pal.outline;
    ctx.fillRect(px + rx0, py, rw, 1);
    ctx.fillStyle = PAL_LIT.hl;
    ctx.fillRect(px + rx0, py + 1, rw, 2);
    ctx.fillStyle = pal.crevice;
    ctx.fillRect(px + rx0, py + 3, rw, 1);
  }
}

function renderRim(
  ctx: CanvasRenderingContext2D,
  P: CliffPrep,
  px: number,
  py: number,
  x: number,
  y: number
) {
  const i = y * P.w + x;
  ctx.fillStyle = getPlateauGrassColor(P.elev[i], x, y);
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  drawRimTop(ctx, px, py, x, y, 0, TILE_SIZE, PAL_LIT, P.elev[i]);
  if (P.lowW[i] === 0) {
    ctx.fillStyle = PAL_LIT.outline;
    ctx.fillRect(px, py, 1, TILE_SIZE);
  }
  if (P.lowE[i] === 0) {
    ctx.fillStyle = PAL_SHADE.outline;
    ctx.fillRect(px + 15, py, 1, TILE_SIZE);
  }
}

function renderFallbackFace(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number
) {
  drawCraggyRockRegion(ctx, px, py, TILE_SIZE, TILE_SIZE, PAL_LIT, false);
  drawTopLip(ctx, px, py, x, y, 0, TILE_SIZE, 2);
  ctx.fillStyle = PAL_LIT.outline;
  ctx.fillRect(px, py + 15, TILE_SIZE, 1);
}

export function renderCliffTileV2(
  ctx: CanvasRenderingContext2D,
  map: TownMap | null,
  px: number,
  py: number,
  x: number,
  y: number
) {
  const P = ensurePrep(map);
  if (!P || x < 0 || y < 0 || x >= P.w || y >= P.h || !P.cliff[y * P.w + x]) {
    renderFallbackFace(ctx, px, py, x, y);
    return;
  }
  switch (P.mode[y * P.w + x]) {
    case M_OUTER:
      renderOuter(ctx, P, px, py, x, y);
      break;
    case M_INNER:
      renderInner(ctx, P, px, py, x, y);
      break;
    case M_SINGLE:
      renderSingle(ctx, P, px, py, x, y);
      break;
    case M_RIM:
      renderRim(ctx, P, px, py, x, y);
      break;
    case M_TOP:
      ctx.fillStyle = getPlateauGrassColor(P.elev[y * P.w + x], x, y);
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      break;
    default:
      renderFace(ctx, P, px, py, x, y);
  }
}

export function renderCliffStairsTileV2(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number,
  forcedDir?: StairClimbDir
) {
  const P = prep;
  const useTownPrep = Boolean(P && townConfig.getActiveWorld() === 'town');
  const isSt = (xx: number, yy: number) =>
    useTownPrep && P
      ? stairsAtP(P, xx, yy)
      : isCliffStairsTileKey(townConfig.getTileOverride(xx, yy));

  const dir: StairClimbDir =
    forcedDir ??
    getExplicitStairsDirFromTileKey(townConfig.getTileOverride(x, y)) ??
    (useTownPrep && P && x >= 0 && y >= 0 && x < P.w && y < P.h
      ? (STAIR_DIR_CHARS[P.stairDir[y * P.w + x]] ?? 'N')
      : 'N');

  const leftEdge = !isSt(x - 1, y);
  const rightEdge = !isSt(x + 1, y);
  const topEdge = !isSt(x, y - 1);
  const botEdge = !isSt(x, y + 1);

  ctx.fillStyle = '#8b8378';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  if (dir === 'N' || dir === 'S') {
    const ix0 = leftEdge ? 4 : 0;
    const ix1 = rightEdge ? 12 : TILE_SIZE;
    const iw = ix1 - ix0;

    // 4 carved horizontal limestone treads per tile (oriented North-climbing vs South-climbing)
    for (let s = 0; s < 4; s++) {
      const sy = py + s * 4;
      if (dir === 'N') {
        ctx.fillStyle = '#f4efe6';
        ctx.fillRect(px, sy, TILE_SIZE, 1);
        ctx.fillStyle = '#dcd6ca';
        ctx.fillRect(px, sy + 1, TILE_SIZE, 2);
        ctx.fillStyle = botEdge && s === 3 ? '#443f38' : '#696258';
        ctx.fillRect(px, sy + 3, TILE_SIZE, 1);
      } else {
        ctx.fillStyle = topEdge && s === 0 ? '#443f38' : '#696258';
        ctx.fillRect(px, sy, TILE_SIZE, 1);
        ctx.fillStyle = '#dcd6ca';
        ctx.fillRect(px, sy + 1, TILE_SIZE, 2);
        ctx.fillStyle = '#f4efe6';
        ctx.fillRect(px, sy + 3, TILE_SIZE, 1);
      }
      // Subtle staggered limestone block seam
      const seamX = ((y * 7 + s * 5 + x * 3) % 10) + 3;
      if (seamX >= ix0 && seamX < ix1 - 1) {
        ctx.fillStyle = '#cbc4b6';
        ctx.fillRect(px + seamX, sy + 1, 1, 2);
      }
    }

    // High-plateau carved stone landing sill
    if (iw > 0) {
      if (dir === 'N' && topEdge) {
        ctx.fillStyle = '#fafaf9';
        ctx.fillRect(px + ix0, py, iw, 2);
      } else if (dir === 'S' && botEdge) {
        ctx.fillStyle = '#fafaf9';
        ctx.fillRect(px + ix0, py + 14, iw, 2);
      }
    }

    // Raised 3D masonry side balustrades on West / East outer edges
    if (leftEdge) {
      ctx.fillStyle = '#292524';
      ctx.fillRect(px, py, 4, TILE_SIZE);
      ctx.fillStyle = '#a8a29e';
      ctx.fillRect(px + 1, py, 2, TILE_SIZE);
      ctx.fillStyle = '#f5f5f4';
      ctx.fillRect(px + 1, py, 1, TILE_SIZE);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
      ctx.fillRect(px + 4, py, 2, TILE_SIZE);
      if (topEdge) {
        ctx.fillStyle = '#fafaf9';
        ctx.fillRect(px + 1, py + 1, 2, 2);
      }
      if (botEdge) {
        ctx.fillStyle = '#e7e5e4';
        ctx.fillRect(px + 1, py + 12, 2, 2);
      }
    }
    if (rightEdge) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.fillRect(px + 10, py, 2, TILE_SIZE);
      ctx.fillStyle = '#292524';
      ctx.fillRect(px + 12, py, 4, TILE_SIZE);
      ctx.fillStyle = '#78716c';
      ctx.fillRect(px + 13, py, 2, TILE_SIZE);
      ctx.fillStyle = '#e7e5e4';
      ctx.fillRect(px + 13, py, 1, TILE_SIZE);
      if (topEdge) {
        ctx.fillStyle = '#fafaf9';
        ctx.fillRect(px + 13, py + 1, 2, 2);
      }
      if (botEdge) {
        ctx.fillStyle = '#e7e5e4';
        ctx.fillRect(px + 13, py + 12, 2, 2);
      }
    }
  } else {
    // East ('E') or West ('W') side-facing traversal (parallel-stepped 2.5D HGSS/BW stone stairs)
    renderSideStairsBody(ctx, P, useTownPrep, px, py, x, y, dir, isSt);
  }
}

/**
 * Paints the terrain slice immediately north of a side-facing staircase so the triangular
 * 0..maxRise pixel reveal above the stepped north balustrade blends seamlessly into the
 * adjacent cliff rock, cobblestone street, sandy trail, or meadow grass.
 */
function fillNorthBackdropForSideStairs(
  ctx: CanvasRenderingContext2D,
  P: CliffPrep | null,
  useTownPrep: boolean,
  px: number,
  py: number,
  x: number,
  northY: number,
  bandH: number
) {
  if (bandH <= 0) return;
  if (useTownPrep && P && northY >= 0 && northY < P.h && x >= 0 && x < P.w) {
    const ni = northY * P.w + x;
    if (P.cliff[ni]) {
      const m = P.mode[ni];
      const d = P.dir[ni];
      const pal = d === -1 ? PAL_LIT : PAL_SHADE;
      const elevLv = P.elev[ni];
      if (m === M_INNER) {
        ctx.fillStyle = getPlateauGrassColor(elevLv, x, northY);
        ctx.fillRect(px, py, TILE_SIZE, bandH);
        const rockX = d === -1 ? px : px + 6;
        drawSlopedSideRock(ctx, rockX, py, 10, bandH, PAL_LIT, d, 0);
        drawSideRim(ctx, py, x, northY, d === -1 ? px + 10 : px + 6, d, pal, elevLv, bandH);
        return;
      }
      if (m === M_SINGLE) {
        ctx.fillStyle = getPlateauGrassColor(elevLv, x, northY);
        ctx.fillRect(px, py, TILE_SIZE, bandH);
        const rockX = d === -1 ? px : px + 6;
        drawSlopedSideRock(ctx, rockX, py, 10, bandH, pal, d, 2);
        drawOuterSilhouette(ctx, P, px, py, x, northY, d, pal, bandH);
        drawSideRim(ctx, py, x, northY, d === -1 ? px + 10 : px + 6, d, pal, elevLv, bandH);
        return;
      }
      if (m === M_OUTER) {
        drawSlopedSideRock(ctx, px, py, TILE_SIZE, bandH, pal, d, 4);
        drawMidTerraceDropOnOuter(ctx, px, py, x, northY, d, pal, bandH);
        drawOuterSilhouette(ctx, P, px, py, x, northY, d, pal, bandH);
        return;
      }
      drawCraggyRockRegion(ctx, px, py, TILE_SIZE, bandH, pal, true);
      return;
    }
    const ov = townConfig.getTileOverride(x, northY);
    const g = P.map.ground[ni];
    const hasBuildingAbove = townConfig
      .getBuildings()
      .some(
        (b) =>
          !b.hidden &&
          b.kind === 'building' &&
          x >= b.x &&
          x < b.x + b.w &&
          northY >= b.y &&
          northY < b.y + b.h
      );
    if (
      hasBuildingAbove ||
      ov === 'cobble' ||
      ov === 'lab_paver' ||
      ov === 'dev_paver' ||
      (!ov && (g === Tile.PATH || g === Tile.PLAZA))
    ) {
      ctx.fillStyle = '#dbd5c9';
      ctx.fillRect(px, py, TILE_SIZE, bandH);
      return;
    }
    if (ov === 'sand' || (!ov && (g === Tile.SAND || g === Tile.DIRT_PATH))) {
      ctx.fillStyle = '#e4c580';
      ctx.fillRect(px, py, TILE_SIZE, bandH);
      return;
    }
    ctx.fillStyle = getPlateauGrassColor(P.baseElev[ni], x, northY);
    ctx.fillRect(px, py, TILE_SIZE, bandH);
    return;
  }
  ctx.fillStyle = getPlateauGrassColor(1, x, northY);
  ctx.fillRect(px, py, TILE_SIZE, bandH);
}

/**
 * True 3/4 oblique side-facing (East / West climbing) carved limestone staircase:
 *  - Broad 8px steps (2 monumental carved steps per 16px tile — never thin jail-bar stripes!)
 *  - Both the North balustrade AND the South balustrade step upward in exact parallel
 *    (screenY = worldY - z), keeping a constant corridor width while visibly ascending
 *  - Each riser renders a 3px sculpted 3D profile (shadow crease + vertical riser stone +
 *    sunlit cream nosing) plus staggered horizontal ashlar slab joints
 *  - Grounded south masonry spandrel / cheek-wall that grows taller toward the upper plateau.
 */
function renderSideStairsBody(
  ctx: CanvasRenderingContext2D,
  P: CliffPrep | null,
  useTownPrep: boolean,
  px: number,
  py: number,
  x: number,
  y: number,
  dir: 'E' | 'W',
  isSt: (xx: number, yy: number) => boolean
) {
  let lx = x;
  while (x - lx < 16 && isSt(lx - 1, y)) lx--;
  let rx = x;
  while (rx - x < 16 && isSt(rx + 1, y)) rx++;
  let ty = y;
  while (y - ty < 16 && isSt(x, ty - 1)) ty--;
  let by = y;
  while (by - y < 16 && isSt(x, by + 1)) by++;

  const tilesW = rx - lx + 1;
  const tilesH = by - ty + 1;
  const totalW = tilesW * TILE_SIZE;
  const totalH = tilesH * TILE_SIZE;
  const ox = px - (x - lx) * TILE_SIZE;
  const oy = py - (y - ty) * TILE_SIZE;

  const STEP_W = 8; // 2 broad carved stone steps per 16px tile
  const nSteps = Math.max(2, Math.floor(totalW / STEP_W));
  const climbE = dir === 'E';
  const maxRise = totalH >= 32 ? (nSteps === 6 ? 5 : 6) : 2;
  const balH = totalH >= 32 ? 4 : 3;
  const southCapH = totalH >= 32 ? 3 : 2;
  const baseCheekH = totalH >= 32 ? 3 : 2;

  const levelOf = (s: number) => (climbE ? s : nSteps - 1 - s);
  const zOf = (s: number) =>
    nSteps > 1 ? Math.round((levelOf(s) / (nSteps - 1)) * maxRise) : maxRise;

  ctx.save();
  ctx.beginPath();
  ctx.rect(px, py, TILE_SIZE, TILE_SIZE);
  ctx.clip();

  // 1. Seamless terrain backdrop in the 0..maxRise reveal strip above the stepped north rail
  if (y === ty && maxRise > 0) {
    fillNorthBackdropForSideStairs(ctx, P, useTownPrep, px, oy, x, ty - 1, maxRise + 1);
  }

  // 2. Render each broad 8px step column (parallel north rail + tread + south rail + cheek wall)
  for (let s = 0; s < nSteps; s++) {
    const sx = ox + s * STEP_W;
    if (sx + STEP_W <= px || sx >= px + TILE_SIZE) continue;

    const lv = levelOf(s);
    const z = zOf(s);
    const isTopStep = lv === nSteps - 1;
    const isBotStep = lv === 0;

    const northTop = oy + (maxRise - z);
    const treadTop = northTop + balH;
    const southTop = oy + totalH - baseCheekH - southCapH - z;
    const treadH = Math.max(4, southTop - treadTop);
    const cheekTop = southTop + southCapH;
    const cheekBot = oy + totalH;

    // 2a. Walkable carved warm limestone tread (matches front stairs #dcd6ca / #f4efe6 palette)
    ctx.fillStyle = isTopStep ? '#e6e0d5' : '#dcd6ca';
    ctx.fillRect(sx, treadTop, STEP_W, treadH);

    // Subtle horizontal ashlar slab joints (step up together with treadTop!)
    if (treadH >= 10) {
      const j1 = treadTop + Math.floor(treadH * 0.36) + (s % 2);
      const j2 = treadTop + Math.floor(treadH * 0.7) - (s % 2);
      const slabX = climbE ? (isBotStep ? sx + 2 : sx + 3) : sx;
      const slabW = isBotStep ? STEP_W - 2 : STEP_W - 3;
      ctx.fillStyle = '#c5beb0';
      ctx.fillRect(slabX, j1, slabW, 1);
      ctx.fillRect(slabX, j2, slabW, 1);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(slabX, j1 + 1, slabW, 1);
    }

    // 3D vertical step riser face + sunlit cream nosing (harmonized with front stairs #696258 / #f4efe6)
    if (!isBotStep) {
      if (climbE) {
        ctx.fillStyle = '#696258';
        ctx.fillRect(sx, treadTop, 1, treadH);
        ctx.fillStyle = '#9e9688';
        ctx.fillRect(sx + 1, treadTop, 1, treadH);
        ctx.fillStyle = '#f8f4ec';
        ctx.fillRect(sx + 2, treadTop, 1, treadH);
      } else {
        ctx.fillStyle = '#f8f4ec';
        ctx.fillRect(sx + STEP_W - 3, treadTop, 1, treadH);
        ctx.fillStyle = '#968e80';
        ctx.fillRect(sx + STEP_W - 2, treadTop, 1, treadH);
        ctx.fillStyle = '#696258';
        ctx.fillRect(sx + STEP_W - 1, treadTop, 1, treadH);
      }
    } else {
      // Ground-entry threshold nosing on the first step
      if (climbE) {
        ctx.fillStyle = '#5c554b';
        ctx.fillRect(sx, treadTop, 1, treadH);
        ctx.fillStyle = '#f5f0e6';
        ctx.fillRect(sx + 1, treadTop, 1, treadH);
      } else {
        ctx.fillStyle = '#f5f0e6';
        ctx.fillRect(sx + STEP_W - 2, treadTop, 1, treadH);
        ctx.fillStyle = '#5c554b';
        ctx.fillRect(sx + STEP_W - 1, treadTop, 1, treadH);
      }
    }

    // Plateau exit threshold highlight on the highest landing edge
    if (isTopStep) {
      ctx.fillStyle = '#fafaf9';
      ctx.fillRect(climbE ? sx + STEP_W - 2 : sx, treadTop, 2, treadH);
    }

    // Cast shadow from the north balustrade onto the top of the tread
    ctx.fillStyle = 'rgba(15, 23, 42, 0.20)';
    ctx.fillRect(sx, treadTop, STEP_W, 2);

    // 2b. Stepped North Balustrade (rises pixel-for-pixel with each step!)
    ctx.fillStyle = '#292524';
    ctx.fillRect(sx, northTop, STEP_W, 1);
    ctx.fillStyle = '#f5f5f4';
    ctx.fillRect(sx, northTop + 1, STEP_W, 1);
    ctx.fillStyle = '#a8a29e';
    ctx.fillRect(sx, northTop + 2, STEP_W, Math.max(1, balH - 3));
    ctx.fillStyle = '#3f3a34';
    ctx.fillRect(sx, treadTop - 1, STEP_W, 1);

    // 2c. Stepped South Balustrade Cap + 3D Ashlar Stone Cheek-Wall
    ctx.fillStyle = '#292524';
    ctx.fillRect(sx, southTop, STEP_W, 1);
    ctx.fillStyle = '#f5f3ed';
    ctx.fillRect(sx, southTop + 1, STEP_W, 1);
    if (southCapH >= 3) {
      ctx.fillStyle = '#bab2a4';
      ctx.fillRect(sx, southTop + 2, STEP_W, 1);
    }

    const cheekH = cheekBot - 1 - cheekTop;
    if (cheekH > 0) {
      ctx.fillStyle = '#857c70';
      ctx.fillRect(sx, cheekTop, STEP_W, cheekH);
      ctx.fillStyle = '#4a433b';
      ctx.fillRect(sx, cheekTop, STEP_W, 1);
      if (cheekH >= 4) {
        const courseY = cheekTop + Math.floor(cheekH * 0.55);
        ctx.fillStyle = '#635b50';
        ctx.fillRect(sx, courseY, STEP_W, 1);
        ctx.fillRect(sx + 4, cheekTop + 1, 1, courseY - cheekTop - 1);
      }
    }
    ctx.fillStyle = '#292524';
    ctx.fillRect(sx, cheekBot - 1, STEP_W, 1);

    // Crisp vertical step-outline segments on both balustrades wherever elevation steps up
    if (s > 0) {
      const zPrev = zOf(s - 1);
      if (z !== zPrev) {
        const nHi = oy + (maxRise - Math.max(z, zPrev));
        const nLo = oy + (maxRise - Math.min(z, zPrev)) + balH;
        ctx.fillStyle = '#292524';
        ctx.fillRect(sx - (z > zPrev ? 0 : 1), nHi, 1, nLo - nHi);

        const sHi = oy + totalH - baseCheekH - southCapH - Math.max(z, zPrev);
        const sLo = oy + totalH - baseCheekH - Math.min(z, zPrev);
        ctx.fillRect(sx - (z > zPrev ? 0 : 1), sHi, 1, sLo - sHi);
      }
    }
    if (s === 0) {
      ctx.fillStyle = '#292524';
      ctx.fillRect(sx, northTop, 1, balH);
      ctx.fillRect(sx, southTop, 1, cheekBot - southTop);
    }
    if (s === nSteps - 1) {
      ctx.fillStyle = '#292524';
      ctx.fillRect(sx + STEP_W - 1, northTop, 1, balH);
      ctx.fillRect(sx + STEP_W - 1, southTop, 1, cheekBot - southTop);
    }
  }

  ctx.restore();
}

export function renderWaterfallTileV2(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number
) {
  const P = prep;
  const wfAt = (xx: number, yy: number) =>
    !!P &&
    xx >= 0 &&
    yy >= 0 &&
    xx < P.w &&
    yy < P.h &&
    P.map.ground[yy * P.w + xx] === Tile.WATERFALL;
  const isCl = (xx: number, yy: number) => (P ? cliffAtP(P, xx, yy) : false);

  drawCraggyRockRegion(ctx, px, py, TILE_SIZE, TILE_SIZE, PAL_WET, false);

  const leftEdge = !wfAt(x - 1, y);
  const rightEdge = !wfAt(x + 1, y);
  const x0 = leftEdge ? 3 : 0;
  const x1 = rightEdge ? 13 : 16;

  // Wet dark slate buttress rim framing the waterfall chute
  if (leftEdge) {
    ctx.fillStyle = PAL_WET.outline;
    ctx.fillRect(px + 2, py, 1, TILE_SIZE);
    ctx.fillStyle = PAL_WET.hl;
    ctx.fillRect(px + 1, py + 2, 1, TILE_SIZE - 4);
  }
  if (rightEdge) {
    ctx.fillStyle = PAL_WET.outline;
    ctx.fillRect(px + 13, py, 1, TILE_SIZE);
  }

  // Rushing turquoise-azure water sheet with crisp vertical foam ribbons
  ctx.fillStyle = '#1479be';
  ctx.fillRect(px + x0, py, x1 - x0, TILE_SIZE);
  for (let sx = px + x0; sx < px + x1; sx++) {
    if (sx % 4 === 0) {
      ctx.fillStyle = '#4ec3f7';
      ctx.fillRect(sx, py, 2, TILE_SIZE);
    } else if (sx % 6 === 2) {
      ctx.fillStyle = '#e0f7ff';
      ctx.fillRect(sx, py, 1, TILE_SIZE);
    }
  }

  // Spillover lip crest at top of waterfall
  if (!wfAt(x, y - 1)) {
    ctx.fillStyle = '#e0f7ff';
    ctx.fillRect(px + x0, py, x1 - x0, 3);
    ctx.fillStyle = '#ffffff';
    for (let i = x0; i < x1; i += 3) ctx.fillRect(px + i, py + 2, 2, 2);
  }
  // Boiling plunge foam at bottom of waterfall
  if (!isCl(x, y + 1)) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + Math.max(0, x0 - 1), py + 12, Math.min(TILE_SIZE, x1 - x0 + 2), 4);
    ctx.fillStyle = '#bae6fd';
    for (let i = 1; i < TILE_SIZE - 1; i += 4) ctx.fillRect(px + i, py + 14, 2, 2);
  }
}

export function renderLedgeTileV2(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number
) {
  const P = prep;
  const isL = (xx: number, yy: number) =>
    !P || (xx >= 0 && yy >= 0 && xx < P.w && yy < P.h && P.ledge[yy * P.w + xx] === 1);
  const g = getPlateauGrassColor(1, x, y);
  ctx.fillStyle = g;
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  const L = !isL(x - 1, y);
  const R = !isL(x + 1, y);
  const x0 = L ? 2 : 0;
  const x1 = R ? 14 : 16;
  const wd = x1 - x0;

  // Ground drop shadow below ledge
  ctx.fillStyle = 'rgba(18, 38, 10, 0.28)';
  ctx.fillRect(px + x0, py + 13, wd, 3);

  // Sunlit grass brow + sculpted earth embankment (classic Pokémon jump ledge!)
  ctx.fillStyle = '#9be86c';
  ctx.fillRect(px + x0, py + 6, wd, 2);
  ctx.fillStyle = '#4c9632';
  ctx.fillRect(px + x0, py + 8, wd, 2);
  ctx.fillStyle = '#7d532d';
  ctx.fillRect(px + x0, py + 10, wd, 2);
  ctx.fillStyle = '#36200f';
  ctx.fillRect(px + x0, py + 12, wd, 1);

  for (let i = x0 + 1; i < x1 - 1; i += 4) {
    ctx.fillStyle = '#5eb03e';
    ctx.fillRect(px + i, py + 9, 2, 2);
  }

  // Rounded end-caps
  if (L) {
    ctx.fillStyle = '#36200f';
    ctx.fillRect(px + 1, py + 8, 1, 4);
  }
  if (R) {
    ctx.fillStyle = '#36200f';
    ctx.fillRect(px + 14, py + 8, 1, 4);
  }
}

/**
 * Second pass (after roads & custom tile overrides are painted): casts soft 3D cliff
 * shadows and occasional fallen talus pebbles onto lower ground below & east of cliffs.
 */
export function renderCliffCastShadows(ctx: CanvasRenderingContext2D, map: TownMap) {
  const P = ensurePrep(map);
  if (!P) return;
  for (let y = 0; y < P.h; y++) {
    for (let x = 0; x < P.w; x++) {
      const i = y * P.w + x;
      if (!P.cliff[i] || P.map.ground[i] === Tile.WATERFALL) continue;
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const m = P.mode[i];

      if (
        m === M_FACE &&
        P.row[i] === 0 &&
        y + 1 < P.h &&
        !P.cliff[i + P.w] &&
        !P.stairs[i + P.w]
      ) {
        const by = py + TILE_SIZE;
        ctx.fillStyle = 'rgba(16, 26, 12, 0.30)';
        ctx.fillRect(px, by, TILE_SIZE, 4);
        ctx.fillStyle = 'rgba(16, 26, 12, 0.14)';
        ctx.fillRect(px, by + 4, TILE_SIZE, 3);

        const hsh = hh(x * 3, y * 5);
        const below = P.map.ground[i + P.w];
        if (
          hsh % 4 === 0 &&
          (below === Tile.GRASS || below === Tile.SAND) &&
          !townConfig.getTileOverride(x, y + 1)
        ) {
          const rx = px + 3 + (hsh % 9);
          ctx.fillStyle = '#3a2210';
          ctx.fillRect(rx, by + 2, 4, 3);
          ctx.fillStyle = '#9c6e44';
          ctx.fillRect(rx + 1, by + 2, 2, 2);
          ctx.fillStyle = '#d9b282';
          ctx.fillRect(rx + 1, by + 2, 1, 1);
        }
      }

      const castsEast =
        ((m === M_OUTER || m === M_SINGLE) && P.dir[i] === 1) ||
        (m === M_FACE && P.lowE[i] === 0);
      if (castsEast && x + 1 < P.w && !P.cliff[i + 1] && !P.stairs[i + 1]) {
        ctx.fillStyle = 'rgba(16, 24, 14, 0.34)';
        ctx.fillRect(px + TILE_SIZE, py, 5, TILE_SIZE);
        ctx.fillStyle = 'rgba(16, 24, 14, 0.15)';
        ctx.fillRect(px + TILE_SIZE + 5, py, 3, TILE_SIZE);

        const hsh = hh(x * 7, y * 11);
        const eastTile = P.map.ground[i + 1];
        if (
          hsh % 5 === 0 &&
          (eastTile === Tile.GRASS || eastTile === Tile.SAND || eastTile === Tile.DIRT_PATH) &&
          !townConfig.getTileOverride(x + 1, y)
        ) {
          const ry = py + 3 + (hsh % 9);
          ctx.fillStyle = '#3a2210';
          ctx.fillRect(px + TILE_SIZE + 2, ry, 3, 3);
          ctx.fillStyle = '#9c6e44';
          ctx.fillRect(px + TILE_SIZE + 2, ry, 2, 2);
        }
      }

      const castsWest =
        ((m === M_OUTER || m === M_SINGLE) && P.dir[i] === -1) ||
        (m === M_FACE && P.lowW[i] === 0);
      if (castsWest && x > 0 && !P.cliff[i - 1] && !P.stairs[i - 1]) {
        ctx.fillStyle = 'rgba(16, 24, 14, 0.24)';
        ctx.fillRect(px - 3, py, 3, TILE_SIZE);
        ctx.fillStyle = 'rgba(16, 24, 14, 0.10)';
        ctx.fillRect(px - 5, py, 2, TILE_SIZE);
      }

      if (P.lowN[i] === 0 && y > 0 && !P.cliff[i - P.w] && !P.stairs[i - P.w]) {
        ctx.fillStyle = 'rgba(16, 24, 14, 0.22)';
        ctx.fillRect(px, py - 3, TILE_SIZE, 3);
      }
    }
  }
}
