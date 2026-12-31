/**
 * Procedural Pixel-Art Biome, Landform & Outpost Renderer V3 (True HGSS/BW High-Detail Edition).
 * Features:
 *  - Crystal HGSS Turquoise-Azure Inland Water + Submerged River Pebbles
 *  - Smooth Sub-Tile Curved Corners & Diagonal Fillets for Water, Sand, Dirt Trails & Cobblestone Streets
 *  - Recessed 3D Rocky/Earthy Waterbank Rims with Rounded Corner Arcs
 *  - Rich HGSS Architectural Outposts (Porched Red-Roof Beach House, Pagoda Tea Pavilion, Chimney Log Cabin, Cliff Grottos)
 *  - Wooden Post-and-Rail Fences, Bollards, 2x2 Crag Boulders, Fallen Logs & Dirt Patches
 */
import { TILE_SIZE } from '../sprites';
import { townConfig } from '../townConfig';
import { Tile, type TownMap } from '../types';
import {
  getFoundHiddenPokeballs,
  HIDDEN_POKEBALL_ITEMS,
} from './townGeography';
import {
  getPlateauGrassColor,
  getTownElevationAt,
  renderCliffStairsTileV2,
  renderCliffTileV2,
  renderLedgeTileV2,
  renderWaterfallTileV2,
} from './townCliffRenderer';
import {
  drawClassicalMarbleColumn,
  drawMarbleNymphaeumColumns,
  drawMarbleNymphaeumTerrace,
  drawMarbleParthenonColumns,
  drawMarbleParthenonStylobate,
  drawMarblePorticoColumns,
} from './townMarblePortico';

export interface BiomePropDrawHelpers {
  drawOakTree: (ctx: CanvasRenderingContext2D, px: number, py: number) => void;
  drawPineTree: (ctx: CanvasRenderingContext2D, px: number, py: number) => void;
  drawSakuraTree: (ctx: CanvasRenderingContext2D, px: number, py: number) => void;
  drawPalmTree: (ctx: CanvasRenderingContext2D, px: number, py: number, variant?: number) => void;
  drawAutumnTree: (ctx: CanvasRenderingContext2D, px: number, py: number) => void;
  drawGoldenTree: (ctx: CanvasRenderingContext2D, px: number, py: number) => void;
  drawBoulder: (ctx: CanvasRenderingContext2D, px: number, py: number) => void;
  drawReeds: (ctx: CanvasRenderingContext2D, px: number, py: number) => void;
  drawToriiGate: (ctx: CanvasRenderingContext2D, px: number, py: number) => void;
  drawAncientPillar: (ctx: CanvasRenderingContext2D, px: number, py: number) => void;
  drawBench: (ctx: CanvasRenderingContext2D, px: number, py: number) => void;
  drawPicnicSet: (ctx: CanvasRenderingContext2D, px: number, py: number) => void;
  drawPokeballItem: (ctx: CanvasRenderingContext2D, px: number, py: number) => void;
}

function isWaterLike(map: TownMap, x: number, y: number): boolean {
  if (x < 0 || x >= map.w || y < 0 || y >= map.h) return false;
  const ov = townConfig.getTileOverride(x, y);
  if (ov === 'water' || ov === 'shallow_water') return true;
  if (ov && ov !== 'bridge_wood') return false;
  const t = map.ground[y * map.w + x];
  return (
    t === Tile.WATER ||
    t === Tile.SHALLOW_WATER ||
    t === Tile.WATERFALL ||
    (t === Tile.BRIDGE && x < 45) ||
    (t === Tile.BRIDGE && x >= 62)
  );
}

function isDirtLike(map: TownMap, x: number, y: number): boolean {
  if (x < 0 || x >= map.w || y < 0 || y >= map.h) return false;
  const ov = townConfig.getTileOverride(x, y);
  if (ov === 'sand') return true;
  if (ov) return false;
  const t = map.ground[y * map.w + x];
  return t === Tile.DIRT_PATH || t === Tile.SAND;
}

function isRoadOrDirtLike(map: TownMap, x: number, y: number): boolean {
  if (x < 0 || x >= map.w || y < 0 || y >= map.h) return false;
  const ov = townConfig.getTileOverride(x, y);
  if (
    ov === 'sand' ||
    ov === 'cobble' ||
    ov === 'dev_paver' ||
    ov === 'lab_paver' ||
    ov === 'bridge_wood' ||
    ov === 'cliff_stairs' ||
    ov === 'cliff_stairs_n' ||
    ov === 'cliff_stairs_e' ||
    ov === 'cliff_stairs_s' ||
    ov === 'cliff_stairs_w'
  ) {
    return true;
  }
  if (ov) return false;
  const t = map.ground[y * map.w + x];
  return (
    t === Tile.DIRT_PATH ||
    t === Tile.SAND ||
    t === Tile.PATH ||
    t === Tile.PLAZA ||
    t === Tile.BRIDGE ||
    t === Tile.CLIFF_STAIRS
  );
}

function isPureCobbleLike(map: TownMap, x: number, y: number): boolean {
  if (x < 0 || x >= map.w || y < 0 || y >= map.h) return false;
  const ov = townConfig.getTileOverride(x, y);
  if (ov === 'cobble' || ov === 'dev_paver' || ov === 'lab_paver') return true;
  if (ov) return false;
  const t = map.ground[y * map.w + x];
  return t === Tile.PATH || t === Tile.PLAZA || t === Tile.CLIFF_STAIRS;
}

function isTallGrassLike(map: TownMap, x: number, y: number): boolean {
  if (x < 0 || x >= map.w || y < 0 || y >= map.h) return false;
  const ov = townConfig.getTileOverride(x, y);
  if (ov === 'tall_grass') return true;
  if (ov) return false;
  return map.ground[y * map.w + x] === Tile.TALL;
}

function isPlazaNeighborContinuous(map: TownMap, x: number, y: number): boolean {
  if (x < 0 || x >= map.w || y < 0 || y >= map.h) return false;
  if (isPureCobbleLike(map, x, y)) return true;
  const ov = townConfig.getTileOverride(x, y);
  if (ov === 'bridge_wood') return true;
  if (ov) return false;
  const t = map.ground[y * map.w + x];
  return t === Tile.BRIDGE;
}

function getAdjacentBackdropColor(map: TownMap, x: number, y: number, nx: number, ny: number): string {
  if (isWaterLike(map, nx, ny)) {
    const t = nx >= 0 && nx < map.w && ny >= 0 && ny < map.h ? map.ground[ny * map.w + nx] : Tile.WATER;
    return t === Tile.SHALLOW_WATER ? '#49b4e3' : '#2d82c6';
  }
  if (isDirtLike(map, nx, ny)) {
    const t = nx >= 0 && nx < map.w && ny >= 0 && ny < map.h ? map.ground[ny * map.w + nx] : Tile.DIRT_PATH;
    return t === Tile.SAND ? '#edd8a5' : '#dec493';
  }
  const elev = getTownElevationAt(map, x, y);
  return getPlateauGrassColor(elev, x, y);
}

function drawHgssWildGrassTuft(
  ctx: CanvasRenderingContext2D,
  cx: number,
  by: number,
  variant: number
) {
  // Grounded deep-forest root shadow
  ctx.fillStyle = '#184712';
  ctx.fillRect(cx - 3, by - 1, 6, 2);

  // Mid-shadow fanning stems (\ \|/ /)
  ctx.fillStyle = '#25681b';
  ctx.fillRect(cx - 3, by - 3, 2, 2);
  ctx.fillRect(cx - 1, by - 5, 2, 4);
  ctx.fillRect(cx + 1, by - 3, 2, 2);

  // Lush emerald curving leaf blades
  ctx.fillStyle = variant === 0 ? '#46a330' : '#3f992b';
  ctx.fillRect(cx - 4, by - 5, 2, 3);
  ctx.fillRect(cx - 1, by - 6, 2, 4);
  ctx.fillRect(cx + 2, by - 5, 2, 3);

  // Vibrant upper leaf highlights (splayed outward, never vertical bars)
  ctx.fillStyle = variant === 1 ? '#6fd149' : '#63c640';
  ctx.fillRect(cx - 4, by - 6, 2, 2);
  ctx.fillRect(cx - 1, by - 7, 2, 2);
  ctx.fillRect(cx + 2, by - 6, 2, 2);

  // Sun-kissed lime-gold blade tips
  ctx.fillStyle = '#a3ef6b';
  ctx.fillRect(cx - 4, by - 6, 1, 1);
  ctx.fillRect(cx, by - 7, 1, 1);
  ctx.fillRect(cx + 3, by - 6, 1, 1);
}

/**
 * Renders authentic Pokémon HGSS/Gen-4 neighbor-aware organic wild tall grass (`Tile.TALL`).
 * Eliminates rectangular box silhouettes and vertical "barcode" stripes via auto-rounded
 * undergrowth cushions and hexagonally staggered V-splayed leaf tufts.
 */
export function renderOrganicTallGrassTile(
  ctx: CanvasRenderingContext2D,
  map: TownMap | null,
  px: number,
  py: number,
  x: number,
  y: number
) {
  const elev = getTownElevationAt(map, x, y);
  const meadowBase = getPlateauGrassColor(elev, x, y);
  ctx.fillStyle = meadowBase;
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  const n = !map || isTallGrassLike(map, x, y - 1);
  const s = !map || isTallGrassLike(map, x, y + 1);
  const w = !map || isTallGrassLike(map, x - 1, y);
  const e = !map || isTallGrassLike(map, x + 1, y);
  const nw = !map || isTallGrassLike(map, x - 1, y - 1);
  const ne = !map || isTallGrassLike(map, x + 1, y - 1);
  const sw = !map || isTallGrassLike(map, x - 1, y + 1);
  const se = !map || isTallGrassLike(map, x + 1, y + 1);

  const wobble = (x * 7 + y * 13) & 1;
  const inN = n ? 0 : 2 + wobble;
  const inS = s ? 0 : 2;
  const inW = w ? 0 : 2 + ((x + y) & 1);
  const inE = e ? 0 : 2 + (((x * 3 + y) & 1));

  const bx = px + inW;
  const by = py + inN;
  const bw = Math.max(8, TILE_SIZE - inW - inE);
  const bh = Math.max(8, TILE_SIZE - inN - inS);

  // Continuous deep-emerald undergrowth cushion (seamless across connected interior edges)
  ctx.fillStyle = '#25631c';
  ctx.fillRect(bx, by, bw, bh);

  // Lush mid-canopy emerald bed inset only on exposed outer edges
  const padL = w ? 0 : 1;
  const padR = e ? 0 : 1;
  const padT = n ? 0 : 1;
  const padB = s ? 0 : 1;
  ctx.fillStyle = '#358227';
  ctx.fillRect(bx + padL, by + padT, bw - padL - padR, bh - padT - padB);

  // Round convex outer corners so patches read as organic wild thickets
  ctx.fillStyle = meadowBase;
  if (!n && !w) {
    ctx.fillRect(bx, by, 3, 1);
    ctx.fillRect(bx, by, 1, 3);
    ctx.fillRect(bx + 1, by + 1, 1, 1);
  }
  if (!n && !e) {
    ctx.fillRect(bx + bw - 3, by, 3, 1);
    ctx.fillRect(bx + bw - 1, by, 1, 3);
    ctx.fillRect(bx + bw - 2, by + 1, 1, 1);
  }
  if (!s && !w) {
    ctx.fillRect(bx, by + bh - 1, 3, 1);
    ctx.fillRect(bx, by + bh - 3, 1, 3);
    ctx.fillRect(bx + 1, by + bh - 2, 1, 1);
  }
  if (!s && !e) {
    ctx.fillRect(bx + bw - 3, by + bh - 1, 3, 1);
    ctx.fillRect(bx + bw - 1, by + bh - 3, 1, 3);
    ctx.fillRect(bx + bw - 2, by + bh - 2, 1, 1);
  }

  // Subtle concave inner-corner softening
  if (n && w && !nw) ctx.fillRect(px, py, 2, 2);
  if (n && e && !ne) ctx.fillRect(px + 14, py, 2, 2);
  if (s && w && !sw) ctx.fillRect(px, py + 14, 2, 2);
  if (s && e && !se) ctx.fillRect(px + 14, py + 14, 2, 2);

  // Dappled inner foliage texture (seamless across tile seams)
  ctx.fillStyle = '#2b7020';
  ctx.fillRect(bx + 2 + ((x * 3) % 4), by + 2 + ((y * 5) % 4), 4, 3);
  ctx.fillStyle = '#449932';
  ctx.fillRect(bx + 3 + ((x * 7 + y) % 5), by + 6 + ((x + y * 3) % 4), 4, 2);

  // Hexagonally staggered 3-tier HGSS fanning tufts (eliminates both vertical & horizontal seams)
  const minCx = px + (w ? 4 : 6);
  const maxCx = px + (e ? 12 : 10);
  const clampCx = (val: number) => Math.max(minCx, Math.min(maxCx, val));

  const parity = (x + y) & 1;
  const jx = ((x * 7 + y * 13) % 3) - 1;
  const jy = (x * 5 + y * 11) & 1;

  const yTop = py + (n ? 6 + jy : 8);
  const yMid = py + 10 + ((x + y * 3) & 1);
  const yBot = py + (s ? 15 : 13);

  const cTop = clampCx(px + (parity === 0 ? 5 : 11) + jx);
  const cMid = clampCx(px + (parity === 0 ? 12 : 4) - jx);
  const cBot = clampCx(px + (parity === 0 ? 6 : 10) + ((x * 3 + y) % 2));

  drawHgssWildGrassTuft(ctx, cTop, yTop, parity);
  drawHgssWildGrassTuft(ctx, cMid, yMid, parity ^ 1);
  drawHgssWildGrassTuft(ctx, cBot, yBot, (x * 3 + y) & 1);

  // Occasional wild buttercup or pink clover blossom nestled between tufts
  const floraHash = (x * 17 + y * 31) % 9;
  if (floraHash === 0 || floraHash === 4) {
    const fx = clampCx(px + (parity === 0 ? 9 : 7));
    const fy = py + 7 + ((x * 3 + y) % 4);
    ctx.fillStyle = floraHash === 0 ? '#fde047' : '#fbcfe8';
    ctx.fillRect(fx, fy, 2, 2);
    ctx.fillStyle = floraHash === 0 ? '#f59e0b' : '#f472b6';
    ctx.fillRect(fx + 1, fy + 1, 1, 1);
  }
}

/**
 * Renders an authentic Pokémon HGSS/BW warm sandy-ochre natural route trail (`Tile.DIRT_PATH`)
 * with rounded turf corners, scalloped grass edges, and subtle embedded pebbles.
 */
export function renderNaturalDirtTrailTile(
  ctx: CanvasRenderingContext2D,
  map: TownMap | null,
  px: number,
  py: number,
  x: number,
  y: number
) {
  const elev = getTownElevationAt(map, x, y);
  const grassCol = getPlateauGrassColor(elev, x, y);

  ctx.fillStyle = grassCol;
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  const n = !map || isRoadOrDirtLike(map, x, y - 1);
  const s = !map || isRoadOrDirtLike(map, x, y + 1);
  const w = !map || isRoadOrDirtLike(map, x - 1, y);
  const e = !map || isRoadOrDirtLike(map, x + 1, y);

  const x0 = w ? 0 : 1;
  const x1 = e ? TILE_SIZE : TILE_SIZE - 1;
  const y0 = n ? 0 : 1;
  const y1 = s ? TILE_SIZE : TILE_SIZE - 1;
  const rw = x1 - x0;
  const rh = y1 - y0;

  // Warm earth rim
  ctx.fillStyle = '#b3894c';
  ctx.fillRect(px + Math.max(0, x0 - 1), py + Math.max(0, y0 - 1), Math.min(TILE_SIZE, rw + 2), Math.min(TILE_SIZE, rh + 2));

  // Sunlit sandy-cream HGSS trail body (matches Ref 1 & Ref 2 warm sandy paths!)
  const h = Math.abs(x * 23 + y * 41);
  ctx.fillStyle = h % 3 === 0 ? '#f2da9e' : '#ecd192';
  ctx.fillRect(px + x0, py + y0, rw, rh);

  // Subtle organic sand ripples & pebbles
  ctx.fillStyle = '#faeac1';
  ctx.fillRect(px + 3 + (h % 7), py + 3 + ((h >> 2) % 7), 4, 2);
  ctx.fillStyle = '#d1ac6d';
  ctx.fillRect(px + 2 + ((h + 5) % 9), py + 9 + (h % 4), 3, 1);
  if (h % 4 === 0) {
    ctx.fillStyle = '#9e7a44';
    ctx.fillRect(px + 6 + (h % 5), py + 5 + (h % 6), 2, 2);
  }

  // Smooth 6px rounded grass corner cut-ins on convex corners!
  const drawGrassCorner = (cx: number, cy: number, flipX: boolean, flipY: boolean) => {
    const rows = [6, 4, 3, 2, 1, 1];
    ctx.fillStyle = '#9e7740';
    for (let r = 0; r < rows.length; r++) {
      const len = rows[r] + 1;
      const rx = flipX ? cx + TILE_SIZE - len : cx;
      const ry = flipY ? cy + TILE_SIZE - 1 - r : cy + r;
      ctx.fillRect(rx, ry, len, 1);
    }
    ctx.fillStyle = grassCol;
    for (let r = 0; r < rows.length; r++) {
      const len = rows[r];
      const rx = flipX ? cx + TILE_SIZE - len : cx;
      const ry = flipY ? cy + TILE_SIZE - 1 - r : cy + r;
      ctx.fillRect(rx, ry, len, 1);
    }
  };

  if (!n && !w) drawGrassCorner(px, py, false, false);
  if (!n && !e) drawGrassCorner(px, py, true, false);
  if (!s && !w) drawGrassCorner(px, py, false, true);
  if (!s && !e) drawGrassCorner(px, py, true, true);
}

/**
 * Post-road pass that eliminates 16x16 staircase jaggies across ALL diagonal bends of
 * Cobblestone Streets (`Tile.PATH`) and Natural Dirt Trails (`Tile.DIRT_PATH`)!
 *  - Rounds convex 90° cobblestone street corners with grass + curved stone curb
 *  - Fills diagonal concave grass elbows with smooth 45° curved fillets!
 */
export function renderTerrainSmoothTransitions(ctx: CanvasRenderingContext2D, map: TownMap) {
  ctx.save();
  const contest = townConfig.getBuilding('contest');
  const garden = townConfig.getBuilding('garden') || townConfig.getBuilding('berry');

  for (let y = 1; y < map.h - 1; y++) {
    for (let x = 1; x < map.w - 1; x++) {
      if (contest && !contest.hidden && x >= contest.x && x < contest.x + contest.w && y >= contest.y && y < contest.y + contest.h) continue;
      if (garden && !garden.hidden && x >= garden.x && x < garden.x + garden.w && y >= garden.y && y < garden.y + garden.h) continue;

      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const t = map.ground[y * map.w + x];
      const ov = townConfig.getTileOverride(x, y);
      const elev = getTownElevationAt(map, x, y);
      const grassCol = getPlateauGrassColor(elev, x, y);

      const isGrassHere =
        ov === 'grass' || (!ov && (t === Tile.GRASS || t === Tile.FLOWER));
      const isCobbleHere =
        ov === 'cobble' || (!ov && t === Tile.PATH);

      // A. Round outer 90° corners of Cobblestone Streets bordering grass (Reference 2 rounded streets!)
      if (isCobbleHere) {
        const gN = !isRoadOrDirtLike(map, x, y - 1) && !isWaterLike(map, x, y - 1) && map.ground[(y - 1) * map.w + x] !== Tile.CLIFF;
        const gS = !isRoadOrDirtLike(map, x, y + 1) && !isWaterLike(map, x, y + 1) && map.ground[(y + 1) * map.w + x] !== Tile.CLIFF;
        const gW = !isRoadOrDirtLike(map, x - 1, y) && !isWaterLike(map, x - 1, y) && map.ground[y * map.w + (x - 1)] !== Tile.CLIFF;
        const gE = !isRoadOrDirtLike(map, x + 1, y) && !isWaterLike(map, x + 1, y) && map.ground[y * map.w + (x + 1)] !== Tile.CLIFF;

        const roundCobbleCorner = (flipX: boolean, flipY: boolean) => {
          const rows = [5, 4, 2, 1, 1];
          // Stone curb arc
          ctx.fillStyle = '#9c9283';
          for (let r = 0; r < rows.length; r++) {
            const len = rows[r] + 2;
            const rx = flipX ? px + TILE_SIZE - len : px;
            const ry = flipY ? py + TILE_SIZE - 1 - r : py + r;
            ctx.fillRect(rx, ry, len, 1);
          }
          // Grass fill outside curb arc
          ctx.fillStyle = grassCol;
          for (let r = 0; r < rows.length; r++) {
            const len = rows[r];
            const rx = flipX ? px + TILE_SIZE - len : px;
            const ry = flipY ? py + TILE_SIZE - 1 - r : py + r;
            ctx.fillRect(rx, ry, len, 1);
          }
        };

        if (gN && gW) roundCobbleCorner(false, false);
        if (gN && gE) roundCobbleCorner(true, false);
        if (gS && gW) roundCobbleCorner(false, true);
        if (gS && gE) roundCobbleCorner(true, true);
      }

      // B. Diagonal 45° Fillet on Grass Elbows where two Dirt Trails or Cobblestone Streets meet diagonally!
      if (isGrassHere) {
        const dN = isDirtLike(map, x, y - 1);
        const dS = isDirtLike(map, x, y + 1);
        const dW = isDirtLike(map, x - 1, y);
        const dE = isDirtLike(map, x + 1, y);
        const isSandPair = (ax: number, ay: number, bx: number, by: number) =>
          map.ground[ay * map.w + ax] === Tile.SAND && map.ground[by * map.w + bx] === Tile.SAND;

        const cN = isPureCobbleLike(map, x, y - 1);
        const cS = isPureCobbleLike(map, x, y + 1);
        const cW = isPureCobbleLike(map, x - 1, y);
        const cE = isPureCobbleLike(map, x + 1, y);

        const drawDiagonalFillet = (flipX: boolean, flipY: boolean, bodyCol: string, rimCol: string) => {
          const rows = [7, 5, 4, 3, 2, 1, 1];
          ctx.fillStyle = rimCol;
          for (let r = 0; r < rows.length; r++) {
            const len = rows[r] + 1;
            const rx = flipX ? px + TILE_SIZE - len : px;
            const ry = flipY ? py + TILE_SIZE - 1 - r : py + r;
            ctx.fillRect(rx, ry, len, 1);
          }
          ctx.fillStyle = bodyCol;
          for (let r = 0; r < rows.length - 1; r++) {
            const len = Math.max(1, rows[r] - 1);
            const rx = flipX ? px + TILE_SIZE - len : px;
            const ry = flipY ? py + TILE_SIZE - 1 - r : py + r;
            ctx.fillRect(rx, ry, len, 1);
          }
        };

        if (dN && dW && isDirtLike(map, x - 1, y - 1)) {
          const sand = isSandPair(x, y - 1, x - 1, y);
          drawDiagonalFillet(false, false, sand ? '#f2da9a' : '#ecd192', sand ? '#9c743c' : '#b3894c');
        }
        if (dN && dE && isDirtLike(map, x + 1, y - 1)) {
          const sand = isSandPair(x, y - 1, x + 1, y);
          drawDiagonalFillet(true, false, sand ? '#f2da9a' : '#ecd192', sand ? '#9c743c' : '#b3894c');
        }
        if (dS && dW && isDirtLike(map, x - 1, y + 1)) {
          const sand = isSandPair(x, y + 1, x - 1, y);
          drawDiagonalFillet(false, true, sand ? '#f2da9a' : '#ecd192', sand ? '#9c743c' : '#b3894c');
        }
        if (dS && dE && isDirtLike(map, x + 1, y + 1)) {
          const sand = isSandPair(x, y + 1, x + 1, y);
          drawDiagonalFillet(true, true, sand ? '#f2da9a' : '#ecd192', sand ? '#9c743c' : '#b3894c');
        }

        if (cN && cW && isPureCobbleLike(map, x - 1, y - 1)) drawDiagonalFillet(false, false, '#e4dfd5', '#9c9283');
        if (cN && cE && isPureCobbleLike(map, x + 1, y - 1)) drawDiagonalFillet(true, false, '#e4dfd5', '#9c9283');
        if (cS && cW && isPureCobbleLike(map, x - 1, y + 1)) drawDiagonalFillet(false, true, '#e4dfd5', '#9c9283');
        if (cS && cE && isPureCobbleLike(map, x + 1, y + 1)) drawDiagonalFillet(true, true, '#e4dfd5', '#9c9283');
      }
    }
  }
  ctx.restore();
}

/**
 * Renders 3D recessed earthen/rocky waterbank rims AND curved rounded corners along all inland
 * rivers, ponds, and Mirror Lake (`x >= 16`) so water looks naturally curved & sunken like HGSS/BW!
 */
export function renderWaterbankRims(ctx: CanvasRenderingContext2D, map: TownMap) {
  ctx.save();
  for (let y = 0; y < map.h; y++) {
    for (let x = 0; x < map.w; x++) {
      const ov = townConfig.getTileOverride(x, y);
      const t = map.ground[y * map.w + x];
      const isInlandWater =
        ov === 'water' ||
        ov === 'shallow_water' ||
        (!ov && (t === Tile.WATER || t === Tile.SHALLOW_WATER));
      if (!isInlandWater) continue;

      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const elev = getTownElevationAt(map, x, y);
      const grassCol = getPlateauGrassColor(elev, x, y);

      const landAt = (nx: number, ny: number) => {
        if (nx < 0 || ny < 0 || nx >= map.w || ny >= map.h) return false;
        if (isWaterLike(map, nx, ny)) return false;
        const nov = townConfig.getTileOverride(nx, ny);
        if (nov === 'bridge_wood') return false;
        if (x < 21 && (nov === 'sand' || (!nov && map.ground[ny * map.w + nx] === Tile.SAND))) {
          return false; // Western coastal sandy beaches blend smoothly via wet sand + surf instead of earthen cliff rims!
        }
        const gt = map.ground[ny * map.w + nx];
        return gt !== Tile.BRIDGE && gt !== Tile.WATERFALL;
      };

      const landN = landAt(x, y - 1);
      const landS = landAt(x, y + 1);
      const landW = landAt(x - 1, y);
      const landE = landAt(x + 1, y);
      const isCivicStonePool =
        (x >= 35 && x <= 46 && y >= 27 && y <= 44) ||
        (x >= 31 && x <= 50 && y >= 3 && y <= 17) ||
        (x >= 37 && x <= 45 && y >= 50 && y <= 57);

      if (isCivicStonePool) {
        // Dressed alabaster-limestone urban coping rims for Civic Plaza reflecting canals & moats
        if (landN) {
          ctx.fillStyle = '#334155';
          ctx.fillRect(px, py, TILE_SIZE, 1);
          ctx.fillStyle = '#f4efe4';
          ctx.fillRect(px, py + 1, TILE_SIZE, 2);
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(px + 4, py + 1, 1, 2);
          ctx.fillRect(px + 12, py + 1, 1, 2);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(px, py + 3, TILE_SIZE, 2);
          ctx.fillStyle = 'rgba(224, 247, 255, 0.85)';
          ctx.fillRect(px + 1, py + 5, TILE_SIZE - 2, 1);
        }
        if (landS) {
          ctx.fillStyle = 'rgba(224, 247, 255, 0.72)';
          ctx.fillRect(px + 1, py + 12, TILE_SIZE - 2, 1);
          ctx.fillStyle = '#e2dcd0';
          ctx.fillRect(px, py + 13, TILE_SIZE, 2);
          ctx.fillStyle = '#334155';
          ctx.fillRect(px, py + 15, TILE_SIZE, 1);
        }
        if (landW) {
          ctx.fillStyle = '#334155';
          ctx.fillRect(px, py, 1, TILE_SIZE);
          ctx.fillStyle = '#ebe5d8';
          ctx.fillRect(px + 1, py, 2, TILE_SIZE);
          ctx.fillStyle = 'rgba(224, 247, 255, 0.75)';
          ctx.fillRect(px + 3, py + 1, 1, TILE_SIZE - 2);
        }
        if (landE) {
          ctx.fillStyle = 'rgba(224, 247, 255, 0.72)';
          ctx.fillRect(px + 12, py + 1, 1, TILE_SIZE - 2);
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(px + 13, py, 2, TILE_SIZE);
          ctx.fillStyle = '#334155';
          ctx.fillRect(px + 15, py, 1, TILE_SIZE);
        }

        const roundStoneCorner = (flipX: boolean, flipY: boolean) => {
          const rows = [7, 5, 4, 3, 2, 1, 1];
          ctx.fillStyle = 'rgba(224, 247, 255, 0.8)';
          for (let r = 0; r < rows.length; r++) {
            const len = rows[r] + 2;
            const rx = flipX ? px + TILE_SIZE - len : px;
            const ry = flipY ? py + TILE_SIZE - 1 - r : py + r;
            ctx.fillRect(rx, ry, len, 1);
          }
          ctx.fillStyle = '#94a3b8';
          for (let r = 0; r < rows.length; r++) {
            const len = rows[r] + 1;
            const rx = flipX ? px + TILE_SIZE - len : px;
            const ry = flipY ? py + TILE_SIZE - 1 - r : py + r;
            ctx.fillRect(rx, ry, len, 1);
          }
          ctx.fillStyle = '#f4efe4';
          for (let r = 0; r < rows.length - 1; r++) {
            const len = Math.max(1, rows[r] - 1);
            const rx = flipX ? px + TILE_SIZE - len : px;
            const ry = flipY ? py + TILE_SIZE - 1 - r : py + r;
            ctx.fillRect(rx, ry, len, 1);
          }
        };

        if (landN && landW) roundStoneCorner(false, false);
        if (landN && landE) roundStoneCorner(true, false);
        if (landS && landW) roundStoneCorner(false, true);
        if (landS && landE) roundStoneCorner(true, true);
        continue;
      }

      // North Bank (sunlit 5px rocky-earth ledge dropping into turquoise water!)
      if (landN) {
        ctx.fillStyle = '#332010';
        ctx.fillRect(px, py, TILE_SIZE, 1);
        ctx.fillStyle = '#b58856';
        ctx.fillRect(px, py + 1, TILE_SIZE, 2);
        ctx.fillStyle = '#7d5830';
        ctx.fillRect(px, py + 3, TILE_SIZE, 2);
        ctx.fillStyle = 'rgba(235, 252, 255, 0.85)';
        ctx.fillRect(px + 1, py + 5, TILE_SIZE - 2, 1);
        ctx.fillStyle = grassCol;
        for (let i = 1; i < TILE_SIZE - 1; i += 4) {
          ctx.fillRect(px + i, py, 3, 2);
        }
      }

      // South Bank
      if (landS) {
        ctx.fillStyle = 'rgba(235, 252, 255, 0.72)';
        ctx.fillRect(px + 1, py + 12, TILE_SIZE - 2, 1);
        ctx.fillStyle = '#8f673c';
        ctx.fillRect(px, py + 13, TILE_SIZE, 2);
        ctx.fillStyle = '#332010';
        ctx.fillRect(px, py + 15, TILE_SIZE, 1);
      }

      // West Bank
      if (landW) {
        ctx.fillStyle = '#332010';
        ctx.fillRect(px, py, 1, TILE_SIZE);
        ctx.fillStyle = '#ad8252';
        ctx.fillRect(px + 1, py, 2, TILE_SIZE);
        ctx.fillStyle = 'rgba(235, 252, 255, 0.75)';
        ctx.fillRect(px + 3, py + 1, 1, TILE_SIZE - 2);
      }

      // East Bank
      if (landE) {
        ctx.fillStyle = 'rgba(235, 252, 255, 0.72)';
        ctx.fillRect(px + 12, py + 1, 1, TILE_SIZE - 2);
        ctx.fillStyle = '#825d35';
        ctx.fillRect(px + 13, py, 2, TILE_SIZE);
        ctx.fillStyle = '#332010';
        ctx.fillRect(px + 15, py, 1, TILE_SIZE);
      }

      // Smooth Rounded Water Corners when 2 adjacent sides are land (kills blocky square ponds/rivers!)
      const roundWaterCorner = (flipX: boolean, flipY: boolean) => {
        const rows = [7, 5, 4, 3, 2, 1, 1];
        ctx.fillStyle = 'rgba(235, 252, 255, 0.8)';
        for (let r = 0; r < rows.length; r++) {
          const len = rows[r] + 2;
          const rx = flipX ? px + TILE_SIZE - len : px;
          const ry = flipY ? py + TILE_SIZE - 1 - r : py + r;
          ctx.fillRect(rx, ry, len, 1);
        }
        ctx.fillStyle = '#8f673c';
        for (let r = 0; r < rows.length; r++) {
          const len = rows[r] + 1;
          const rx = flipX ? px + TILE_SIZE - len : px;
          const ry = flipY ? py + TILE_SIZE - 1 - r : py + r;
          ctx.fillRect(rx, ry, len, 1);
        }
        ctx.fillStyle = grassCol;
        for (let r = 0; r < rows.length - 1; r++) {
          const len = Math.max(1, rows[r] - 1);
          const rx = flipX ? px + TILE_SIZE - len : px;
          const ry = flipY ? py + TILE_SIZE - 1 - r : py + r;
          ctx.fillRect(rx, ry, len, 1);
        }
      };

      if (landN && landW) roundWaterCorner(false, false);
      if (landN && landE) roundWaterCorner(true, false);
      if (landS && landW) roundWaterCorner(false, true);
      if (landS && landE) roundWaterCorner(true, true);
    }
  }

  // 2.5D Submerged Timber Bridge Pilings, Cast Water Shadows & Gentle Foam Collars
  renderWoodenBridgeWaterEffects(ctx, map);
  ctx.restore();
}

export function renderShallowWaterTile(
  ctx: CanvasRenderingContext2D,
  map: TownMap | null,
  px: number,
  py: number,
  x: number,
  y: number
) {
  // Crystal HGSS turquoise-cyan shallow water!
  const wave = Math.sin(x * 0.6 + y * 0.4);
  ctx.fillStyle = wave > 0 ? '#5cd0f5' : '#4ec4eb';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  // Submerged smooth river/reef pebbles visible through clear water (like Reference 1 river!)
  const h = Math.abs(x * 13 + y * 29);
  if (h % 4 === 0) {
    ctx.fillStyle = 'rgba(42, 122, 162, 0.45)';
    ctx.fillRect(px + 4 + (h % 6), py + 6 + ((h >> 2) % 5), 4, 3);
    ctx.fillStyle = 'rgba(186, 238, 255, 0.55)';
    ctx.fillRect(px + 4 + (h % 6), py + 6 + ((h >> 2) % 5), 2, 1);
  }

  if ((x * 5 + y * 11) % 3 === 0) {
    ctx.fillStyle = 'rgba(240, 253, 255, 0.62)';
    ctx.fillRect(px + 2, py + 4, 6, 1);
    ctx.fillRect(px + 8, py + 11, 5, 1);
  }

  if (map && x < 20) {
    ctx.fillStyle = 'rgba(245, 254, 255, 0.8)';
    const isSandAt = (nx: number, ny: number) =>
      nx >= 0 && ny >= 0 && nx < map.w && ny < map.h && map.ground[ny * map.w + nx] === Tile.SAND;
    if (isSandAt(x + 1, y)) {
      ctx.fillRect(px + 13, py + 1, 2, 6);
      ctx.fillRect(px + 14, py + 9, 2, 5);
    }
    if (isSandAt(x, y + 1)) {
      ctx.fillRect(px + 2, py + 14, 5, 2);
      ctx.fillRect(px + 9, py + 13, 5, 2);
    }
    if (isSandAt(x, y - 1)) {
      ctx.fillRect(px + 2, py, 5, 2);
      ctx.fillRect(px + 9, py + 1, 5, 2);
    }

    // Smooth curved outer reef corner where SHALLOW_WATER meets deep Tile.WATER!
    const isDeep = (nx: number, ny: number) =>
      nx >= 0 && ny >= 0 && nx < map.w && ny < map.h && map.ground[ny * map.w + nx] === Tile.WATER;
    const roundDeepCorner = (flipX: boolean, flipY: boolean) => {
      const rows = [5, 4, 2, 1, 1];
      ctx.fillStyle = '#3299dc';
      for (let r = 0; r < rows.length; r++) {
        const len = rows[r];
        ctx.fillRect(flipX ? px + TILE_SIZE - len : px, flipY ? py + TILE_SIZE - 1 - r : py + r, len, 1);
      }
    };
    if (isDeep(x - 1, y) && isDeep(x, y - 1)) roundDeepCorner(false, false);
    if (isDeep(x - 1, y) && isDeep(x, y + 1)) roundDeepCorner(false, true);
    if (isDeep(x + 1, y) && isDeep(x, y - 1)) roundDeepCorner(true, false);
    if (isDeep(x + 1, y) && isDeep(x, y + 1)) roundDeepCorner(true, true);
  }
}

export function renderSandBeachTile(
  ctx: CanvasRenderingContext2D,
  map: TownMap | null,
  px: number,
  py: number,
  x: number,
  y: number
) {
  const wave = Math.sin(x * 0.4 + y * 0.3);
  ctx.fillStyle = wave > 0 ? '#f6e0a4' : '#eed595';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  const h = Math.abs(x * 19 + y * 37);
  ctx.fillStyle = '#dfc078';
  ctx.fillRect(px + (h % 11) + 2, py + ((h >> 2) % 11) + 2, 2, 1);
  ctx.fillStyle = '#fcf3d4';
  ctx.fillRect(px + ((h + 5) % 12) + 1, py + ((h + 7) % 12) + 1, 3, 1);

  if (map) {
    const wW = x > 0 && isWaterLike(map, x - 1, y);
    const wE = x < map.w - 1 && isWaterLike(map, x + 1, y);
    const wN = y > 0 && isWaterLike(map, x, y - 1);
    const wS = y < map.h - 1 && isWaterLike(map, x, y + 1);

    ctx.fillStyle = '#d4ae68';
    if (wW) ctx.fillRect(px, py, 4, TILE_SIZE);
    if (wE) ctx.fillRect(px + 12, py, 4, TILE_SIZE);
    if (wN) ctx.fillRect(px, py, TILE_SIZE, 4);
    if (wS) ctx.fillRect(px, py + 12, TILE_SIZE, 4);

    // Smooth curved surf corner where beach curves diagonally into ocean!
    const roundBeachWaterCorner = (flipX: boolean, flipY: boolean) => {
      const rows = [6, 4, 3, 2, 1, 1];
      ctx.fillStyle = '#e8f9ff';
      for (let r = 0; r < rows.length; r++) {
        const len = rows[r] + 1;
        ctx.fillRect(flipX ? px + TILE_SIZE - len : px, flipY ? py + TILE_SIZE - 1 - r : py + r, len, 1);
      }
      ctx.fillStyle = '#4ec4eb';
      for (let r = 0; r < rows.length - 1; r++) {
        const len = Math.max(1, rows[r] - 1);
        ctx.fillRect(flipX ? px + TILE_SIZE - len : px, flipY ? py + TILE_SIZE - 1 - r : py + r, len, 1);
      }
    };
    if (wW && wN) roundBeachWaterCorner(false, false);
    if (wW && wS) roundBeachWaterCorner(false, true);
    if (wE && wN) roundBeachWaterCorner(true, false);
    if (wE && wS) roundBeachWaterCorner(true, true);

    // Full 4-Way Scalloped HGSS Turf Overhang & Curved Corners where Beach Sand meets Grass/Foliage!
    const isGr = (nx: number, ny: number) => {
      if (nx < 0 || ny < 0 || nx >= map.w || ny >= map.h) return false;
      const nov = townConfig.getTileOverride(nx, ny);
      if (nov === 'grass' || nov === 'tall_grass' || nov === 'hedge') return true;
      if (nov) return false;
      const gt = map.ground[ny * map.w + nx];
      return gt === Tile.GRASS || gt === Tile.FLOWER || gt === Tile.TALL || gt === Tile.TREE;
    };
    const elev = getTownElevationAt(map, x, y);
    const grCol = getPlateauGrassColor(elev, x, y);
    const grN = isGr(x, y - 1);
    const grS = isGr(x, y + 1);
    const grW = isGr(x - 1, y);
    const grE = isGr(x + 1, y);
    const shift = (x * 7 + y * 13) & 3;

    // 1. North Grass Border (overhanging turf lip + warm sandy-earth shadow)
    if (grN) {
      ctx.fillStyle = '#a67f46';
      ctx.fillRect(px, py + 2, TILE_SIZE, 2);
      ctx.fillStyle = '#3f8a27';
      ctx.fillRect(px, py, TILE_SIZE, 3);
      ctx.fillStyle = grCol;
      ctx.fillRect(px, py, TILE_SIZE, 2);
      for (let gx = shift; gx < TILE_SIZE - 1; gx += 4) {
        ctx.fillStyle = '#3f8a27';
        ctx.fillRect(px + gx, py + 3, 2, 1);
        ctx.fillStyle = grCol;
        ctx.fillRect(px + gx, py + 2, 2, 1);
      }
    }

    // 2. South Grass Border (scalloped coastal grass blades rising softly over sand!)
    if (grS) {
      ctx.fillStyle = '#b0894e';
      ctx.fillRect(px, py + 13, TILE_SIZE, 3);
      ctx.fillStyle = '#3f8a27';
      ctx.fillRect(px, py + 14, TILE_SIZE, 2);
      ctx.fillStyle = grCol;
      ctx.fillRect(px, py + 15, TILE_SIZE, 1);
      for (let gx = (shift + 1) & 3; gx < TILE_SIZE - 1; gx += 4) {
        ctx.fillStyle = '#3f8a27';
        ctx.fillRect(px + gx, py + 12, 2, 2);
        ctx.fillStyle = grCol;
        ctx.fillRect(px + gx, py + 13, 2, 2);
      }
    }

    // 3. West Grass Border
    if (grW) {
      ctx.fillStyle = '#a67f46';
      ctx.fillRect(px + 2, py, 2, TILE_SIZE);
      ctx.fillStyle = '#3f8a27';
      ctx.fillRect(px, py, 3, TILE_SIZE);
      ctx.fillStyle = grCol;
      ctx.fillRect(px, py, 2, TILE_SIZE);
      for (let gy = shift; gy < TILE_SIZE - 1; gy += 4) {
        ctx.fillRect(px + 2, py + gy, 1, 2);
      }
    }

    // 4. East Grass Border
    if (grE) {
      ctx.fillStyle = '#a67f46';
      ctx.fillRect(px + 12, py, 2, TILE_SIZE);
      ctx.fillStyle = '#3f8a27';
      ctx.fillRect(px + 13, py, 3, TILE_SIZE);
      ctx.fillStyle = grCol;
      ctx.fillRect(px + 14, py, 2, TILE_SIZE);
      for (let gy = (shift + 2) & 3; gy < TILE_SIZE - 1; gy += 4) {
        ctx.fillRect(px + 13, py + gy, 1, 2);
      }
    }

    // 5. Smooth 6px Curved Grass Corners on all 4 Convex Sand-to-Grass Corners!
    const roundSandGrassCorner = (flipX: boolean, flipY: boolean) => {
      const rows = [6, 4, 3, 2, 1, 1];
      ctx.fillStyle = '#a67f46';
      for (let r = 0; r < rows.length; r++) {
        const len = rows[r] + 2;
        const rx = flipX ? px + TILE_SIZE - len : px;
        const ry = flipY ? py + TILE_SIZE - 1 - r : py + r;
        ctx.fillRect(rx, ry, len, 1);
      }
      ctx.fillStyle = '#3f8a27';
      for (let r = 0; r < rows.length; r++) {
        const len = rows[r] + 1;
        const rx = flipX ? px + TILE_SIZE - len : px;
        const ry = flipY ? py + TILE_SIZE - 1 - r : py + r;
        ctx.fillRect(rx, ry, len, 1);
      }
      ctx.fillStyle = grCol;
      for (let r = 0; r < rows.length; r++) {
        const len = rows[r];
        const rx = flipX ? px + TILE_SIZE - len : px;
        const ry = flipY ? py + TILE_SIZE - 1 - r : py + r;
        ctx.fillRect(rx, ry, len, 1);
      }
    };
    if (grN && grW) roundSandGrassCorner(false, false);
    if (grN && grE) roundSandGrassCorner(true, false);
    if (grS && grW) roundSandGrassCorner(false, true);
    if (grS && grE) roundSandGrassCorner(true, true);
  }

  // Subtle wind-blown beach sand ripple & rare quiet coastal accents (~7% of tiles)
  if ((x * 3 + y * 5) % 9 === 0) {
    ctx.fillStyle = '#e0c27e';
    ctx.fillRect(px + 3, py + 11, 7, 1);
    ctx.fillStyle = '#fbf0cf';
    ctx.fillRect(px + 4, py + 10, 5, 1);
  }
  if (h % 29 === 0) {
    // Pale cream scallop shell
    ctx.fillStyle = '#d6b888';
    ctx.fillRect(px + 7, py + 9, 4, 3);
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(px + 8, py + 9, 2, 2);
  } else if (x >= 14 && h % 23 === 0) {
    // Small coastal dune grass tuft
    ctx.fillStyle = '#3f8a27';
    ctx.fillRect(px + 5, py + 7, 1, 3);
    ctx.fillRect(px + 7, py + 6, 1, 4);
    ctx.fillRect(px + 9, py + 8, 1, 2);
    ctx.fillStyle = '#84cc16';
    ctx.fillRect(px + 6, py + 7, 1, 2);
  } else if (map && x > 0 && isWaterLike(map, x - 1, y) && h % 31 === 0) {
    // Faint washed-up coastal kelp / pebble speck near wet shoreline
    ctx.fillStyle = '#4d7c0f';
    ctx.fillRect(px + 6, py + 10, 3, 1);
    ctx.fillRect(px + 7, py + 11, 2, 1);
  }
}

export function renderFlowerMeadowTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number
) {
  ctx.fillStyle = getPlateauGrassColor(1, x, y);
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  // Lush dark clover foliage cushions
  ctx.fillStyle = '#3c8524';
  ctx.fillRect(px + 1, py + 2, 6, 5);
  ctx.fillRect(px + 8, py + 3, 6, 5);
  ctx.fillRect(px + 4, py + 9, 8, 5);
  ctx.fillStyle = '#56ab38';
  ctx.fillRect(px + 2, py + 2, 4, 3);
  ctx.fillRect(px + 9, py + 3, 4, 3);
  ctx.fillRect(px + 5, py + 9, 6, 3);

  const palettes = [
    { petal: '#fb7185', hi: '#ffe4e6', center: '#fde047' }, // Gracidea Rose
    { petal: '#fde047', hi: '#fef9c3', center: '#ea580c' }, // Golden Buttercup
    { petal: '#60a5fa', hi: '#dbeafe', center: '#ffffff' }, // Sky Bluebell
    { petal: '#f8fafc', hi: '#ffffff', center: '#facc15' }, // Wild Chamomile
    { petal: '#c084fc', hi: '#f3e8ff', center: '#fef08a' }, // Lavender Sprig
  ];
  const spots: readonly [number, number][] = [
    [2, 2],
    [9, 2],
    [5, 7],
    [11, 9],
    [2, 10],
  ];
  for (let i = 0; i < spots.length; i++) {
    const h = Math.abs(x * 13 + y * 29 + i * 7);
    if (i >= 3 && h % 2 === 0) continue;
    const p = palettes[h % palettes.length];
    const [ox, oy] = spots[i];
    ctx.fillStyle = p.petal;
    ctx.fillRect(px + ox + 1, py + oy, 2, 4);
    ctx.fillRect(px + ox, py + oy + 1, 4, 2);
    ctx.fillStyle = p.hi;
    ctx.fillRect(px + ox + 1, py + oy, 1, 2);
    ctx.fillStyle = p.center;
    ctx.fillRect(px + ox + 1, py + oy + 1, 2, 2);
  }
}

export function renderPlazaRuinsTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number,
  map: TownMap | null = null
) {
  const n = !map || isPlazaNeighborContinuous(map, x, y - 1);
  const s = !map || isPlazaNeighborContinuous(map, x, y + 1);
  const w = !map || isPlazaNeighborContinuous(map, x - 1, y);
  const e = !map || isPlazaNeighborContinuous(map, x + 1, y);

  // Warm sunlit Sinnoh cream-limestone & travertine base
  const tone = (x * 3 + y * 5) % 3;
  ctx.fillStyle = tone === 0 ? '#f1e9d8' : tone === 1 ? '#ebe1cd' : '#ede4d2';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  // Running-bond ashlar mortar courses (warm sandstone mortar, never harsh grey boxes)
  const splitX = (y & 1) === 0 ? 8 : 12;
  ctx.fillStyle = 'rgba(176, 156, 126, 0.36)';
  ctx.fillRect(px, py + 7, TILE_SIZE, 1);
  ctx.fillRect(px, py + 15, TILE_SIZE, 1);
  ctx.fillRect(px + splitX, py, 1, 7);
  ctx.fillRect(px + ((splitX + 6) % 14) + 1, py + 8, 1, 7);

  // Crisp sunlit ivory stone top-bevels
  ctx.fillStyle = 'rgba(255, 252, 244, 0.78)';
  ctx.fillRect(px, py, TILE_SIZE, 1);
  ctx.fillRect(px, py + 8, TILE_SIZE, 1);
  ctx.fillRect(px + splitX + 1, py + 1, 1, 6);

  // Subtle warm amber-gold courtyard rosette inlay on interior tiles (replaces cold cyan dots)
  if (x % 2 === 0 && y % 2 === 0 && n && s && w && e) {
    ctx.fillStyle = 'rgba(217, 119, 6, 0.22)';
    ctx.fillRect(px + 6, py + 6, 4, 4);
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(px + 7, py + 7, 2, 2);
  } else if ((x * 7 + y * 11) % 9 === 0) {
    ctx.fillStyle = 'rgba(196, 178, 148, 0.35)';
    ctx.fillRect(px + 3, py + 3, 2, 2);
  }

  // Automatic 4-way 3D beveled sandstone border curbs along exposed courtyard edges
  if (!n) {
    ctx.fillStyle = '#8b775c';
    ctx.fillRect(px, py, TILE_SIZE, 1);
    ctx.fillStyle = '#fcf8ef';
    ctx.fillRect(px, py + 1, TILE_SIZE, 2);
    ctx.fillStyle = '#d5c5ab';
    ctx.fillRect(px, py + 3, TILE_SIZE, 1);
  }
  if (!s) {
    ctx.fillStyle = '#f8f2e4';
    ctx.fillRect(px, py + 13, TILE_SIZE, 1);
    ctx.fillStyle = '#bca88b';
    ctx.fillRect(px, py + 14, TILE_SIZE, 1);
    ctx.fillStyle = '#78654d';
    ctx.fillRect(px, py + 15, TILE_SIZE, 1);
  }
  if (!w) {
    ctx.fillStyle = '#8b775c';
    ctx.fillRect(px, py, 1, TILE_SIZE);
    ctx.fillStyle = '#fcf8ef';
    ctx.fillRect(px + 1, py + (n ? 0 : 1), 2, TILE_SIZE - (n ? 0 : 1) - (s ? 0 : 1));
  }
  if (!e) {
    ctx.fillStyle = '#f8f2e4';
    ctx.fillRect(px + 13, py + (n ? 0 : 1), 1, TILE_SIZE - (n ? 0 : 1) - (s ? 0 : 1));
    ctx.fillStyle = '#bca88b';
    ctx.fillRect(px + 14, py + (n ? 0 : 1), 1, TILE_SIZE - (n ? 0 : 1) - (s ? 0 : 1));
    ctx.fillStyle = '#78654d';
    ctx.fillRect(px + 15, py, 1, TILE_SIZE);
  }

  // Clean 2px chamfered outer corners blended into exact adjacent biome terrain
  if (map) {
    if (!n && !w) {
      ctx.fillStyle = getAdjacentBackdropColor(map, x, y, x - 1, y - 1);
      ctx.fillRect(px, py, 2, 1);
      ctx.fillRect(px, py, 1, 2);
      ctx.fillStyle = '#8b775c';
      ctx.fillRect(px + 1, py + 1, 1, 1);
    }
    if (!n && !e) {
      ctx.fillStyle = getAdjacentBackdropColor(map, x, y, x + 1, y - 1);
      ctx.fillRect(px + 14, py, 2, 1);
      ctx.fillRect(px + 15, py, 1, 2);
      ctx.fillStyle = '#8b775c';
      ctx.fillRect(px + 14, py + 1, 1, 1);
    }
    if (!s && !w) {
      ctx.fillStyle = getAdjacentBackdropColor(map, x, y, x - 1, y + 1);
      ctx.fillRect(px, py + 15, 2, 1);
      ctx.fillRect(px, py + 14, 1, 2);
      ctx.fillStyle = '#78654d';
      ctx.fillRect(px + 1, py + 14, 1, 1);
    }
    if (!s && !e) {
      ctx.fillStyle = getAdjacentBackdropColor(map, x, y, x + 1, y + 1);
      ctx.fillRect(px + 14, py + 15, 2, 1);
      ctx.fillRect(px + 15, py + 14, 1, 2);
      ctx.fillStyle = '#78654d';
      ctx.fillRect(px + 14, py + 14, 1, 1);
    }
  }
}

export function renderAutoCliffTile(
  ctx: CanvasRenderingContext2D,
  map: TownMap | null,
  px: number,
  py: number,
  x: number,
  y: number
) {
  renderCliffTileV2(ctx, map, px, py, x, y);
}

export function renderCliffStairsTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number,
  forcedDir?: 'N' | 'E' | 'S' | 'W'
) {
  renderCliffStairsTileV2(ctx, px, py, x, y, forcedDir);
}

function isCrystalStoneBridgeTile(x: number, y: number): boolean {
  return x >= 45 && x <= 50 && y >= 63 && y <= 74;
}

function isWoodenBridgeAt(map: TownMap | null, x: number, y: number): boolean {
  const ov = townConfig.getTileOverride(x, y);
  if (ov) return ov === 'bridge_wood';
  if (!map || x < 0 || y < 0 || x >= map.w || y >= map.h) return false;
  if (isCrystalStoneBridgeTile(x, y)) return false;
  return map.ground[y * map.w + x] === Tile.BRIDGE;
}

interface WoodenBridgeSpanInfo {
  lx: number;
  rx: number;
  ty: number;
  by: number;
  vertical: boolean;
}

function inspectWoodenBridgeSpan(
  map: TownMap | null,
  x: number,
  y: number
): WoodenBridgeSpanInfo {
  let lx = x;
  while (x - lx < 20 && isWoodenBridgeAt(map, lx - 1, y)) lx--;
  let rx = x;
  while (rx - x < 20 && isWoodenBridgeAt(map, rx + 1, y)) rx++;
  let ty = y;
  while (y - ty < 20 && isWoodenBridgeAt(map, x, ty - 1)) ty--;
  let by = y;
  while (by - y < 20 && isWoodenBridgeAt(map, x, by + 1)) by++;

  if (!map) {
    return { lx, rx, ty, by, vertical: by - ty > rx - lx };
  }

  let landNS = 0;
  let landWE = 0;
  let waterNS = 0;
  let waterWE = 0;

  const classifyNeighbor = (nx: number, ny: number): 'land' | 'water' | 'other' => {
    if (nx < 0 || ny < 0 || nx >= map.w || ny >= map.h) return 'other';
    if (isWoodenBridgeAt(map, nx, ny)) return 'other';
    return isWaterLike(map, nx, ny) ? 'water' : 'land';
  };

  for (let cx = lx; cx <= rx; cx++) {
    const nUp = classifyNeighbor(cx, ty - 1);
    if (nUp === 'land') landNS++;
    else if (nUp === 'water') waterNS++;

    const nDn = classifyNeighbor(cx, by + 1);
    if (nDn === 'land') landNS++;
    else if (nDn === 'water') waterNS++;
  }

  for (let cy = ty; cy <= by; cy++) {
    const nLt = classifyNeighbor(lx - 1, cy);
    if (nLt === 'land') landWE++;
    else if (nLt === 'water') waterWE++;

    const nRt = classifyNeighbor(rx + 1, cy);
    if (nRt === 'land') landWE++;
    else if (nRt === 'water') waterWE++;
  }

  const verticalScore = landNS * 2 + waterWE;
  const horizontalScore = landWE * 2 + waterNS;
  const vertical =
    verticalScore > horizontalScore
      ? true
      : horizontalScore > verticalScore
        ? false
        : by - ty > rx - lx;

  return { lx, rx, ty, by, vertical };
}

/**
 * Draws 2.5D submerged cedar pilings, soft under-deck water shadows, and gentle white
 * water-ripple collars into water tiles bordering wooden bridges & fishing piers.
 */
function renderWoodenBridgeWaterEffects(ctx: CanvasRenderingContext2D, map: TownMap) {
  for (let y = 0; y < map.h; y++) {
    for (let x = 0; x < map.w; x++) {
      if (!isWaterLike(map, x, y) || isWoodenBridgeAt(map, x, y)) continue;
      if (isCrystalStoneBridgeTile(x, y)) continue;

      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;

      // 1. Water tile immediately SOUTH of a wooden bridge / pier
      if (y > 0 && isWoodenBridgeAt(map, x, y - 1)) {
        const span = inspectWoodenBridgeSpan(map, x, y - 1);
        ctx.fillStyle = 'rgba(8, 34, 62, 0.34)';
        ctx.fillRect(px, py, TILE_SIZE, 4);
        ctx.fillStyle = 'rgba(8, 34, 62, 0.15)';
        ctx.fillRect(px, py + 4, TILE_SIZE, 3);

        if (!span.vertical) {
          const brL = isWoodenBridgeAt(map, x - 1, y - 1);
          const brR = isWoodenBridgeAt(map, x + 1, y - 1);
          const hasPost = !brL || !brR || (x - span.lx) % 2 === 0;
          if (hasPost) {
            const postX = !brL ? px + 1 : !brR ? px + 11 : px + 6;
            // Submerged cedar piling shaft
            ctx.fillStyle = '#291104';
            ctx.fillRect(postX, py, 4, 7);
            ctx.fillStyle = '#9c5620';
            ctx.fillRect(postX + 1, py, 2, 5);
            ctx.fillStyle = '#cf8040';
            ctx.fillRect(postX + 1, py, 1, 4);
            ctx.fillStyle = '#4a250d';
            ctx.fillRect(postX + 1, py + 5, 2, 2);
            // Gentle white water-foam collar around piling base
            ctx.fillStyle = 'rgba(230, 252, 255, 0.82)';
            ctx.fillRect(postX - 1, py + 7, 6, 1);
            ctx.fillStyle = 'rgba(230, 252, 255, 0.45)';
            ctx.fillRect(postX, py + 8, 4, 1);
          }
        } else {
          // South tip of a vertical pier terminating over water
          const brL = isWoodenBridgeAt(map, x - 1, y - 1);
          const brR = isWoodenBridgeAt(map, x + 1, y - 1);
          if (!brL) {
            ctx.fillStyle = '#291104';
            ctx.fillRect(px + 1, py, 4, 6);
            ctx.fillStyle = '#9c5620';
            ctx.fillRect(px + 2, py, 2, 5);
            ctx.fillStyle = 'rgba(230, 252, 255, 0.78)';
            ctx.fillRect(px, py + 6, 6, 1);
          }
          if (!brR) {
            ctx.fillStyle = '#291104';
            ctx.fillRect(px + 11, py, 4, 6);
            ctx.fillStyle = '#8c4b1a';
            ctx.fillRect(px + 12, py, 2, 5);
            ctx.fillStyle = 'rgba(230, 252, 255, 0.78)';
            ctx.fillRect(px + 10, py + 6, 6, 1);
          }
        }
      }

      // 2. Water tile immediately EAST of a vertical wooden bridge / pier
      if (x > 0 && isWoodenBridgeAt(map, x - 1, y)) {
        const span = inspectWoodenBridgeSpan(map, x - 1, y);
        if (span.vertical) {
          ctx.fillStyle = 'rgba(8, 34, 62, 0.28)';
          ctx.fillRect(px, py, 3, TILE_SIZE);
          ctx.fillStyle = 'rgba(8, 34, 62, 0.12)';
          ctx.fillRect(px + 3, py, 2, TILE_SIZE);

          const isEndRow =
            !isWoodenBridgeAt(map, x - 1, y - 1) || !isWoodenBridgeAt(map, x - 1, y + 1);
          if (isEndRow || (y - span.ty) % 2 === 0) {
            const pyP = py + 6;
            ctx.fillStyle = '#291104';
            ctx.fillRect(px, pyP, 3, 5);
            ctx.fillStyle = '#7d4116';
            ctx.fillRect(px, pyP + 1, 2, 3);
            ctx.fillStyle = 'rgba(230, 252, 255, 0.75)';
            ctx.fillRect(px, pyP + 5, 4, 1);
          }
        }
      }

      // 3. Water tile immediately WEST of a vertical wooden bridge / pier
      if (x + 1 < map.w && isWoodenBridgeAt(map, x + 1, y)) {
        const span = inspectWoodenBridgeSpan(map, x + 1, y);
        if (span.vertical) {
          ctx.fillStyle = 'rgba(8, 34, 62, 0.16)';
          ctx.fillRect(px + TILE_SIZE - 2, py, 2, TILE_SIZE);

          const isEndRow =
            !isWoodenBridgeAt(map, x + 1, y - 1) || !isWoodenBridgeAt(map, x + 1, y + 1);
          if (isEndRow || (y - span.ty) % 2 === 0) {
            const pyP = py + 6;
            ctx.fillStyle = '#291104';
            ctx.fillRect(px + TILE_SIZE - 3, pyP, 3, 5);
            ctx.fillStyle = '#b5682d';
            ctx.fillRect(px + TILE_SIZE - 2, pyP + 1, 2, 3);
            ctx.fillStyle = 'rgba(230, 252, 255, 0.75)';
            ctx.fillRect(px + TILE_SIZE - 4, pyP + 5, 4, 1);
          }
        }
      }
    }
  }
}

const CEDAR_PLANK_TONES = ['#c47b3d', '#b86f33', '#cc8344', '#be7537'];

export function renderBridgeTile(
  ctx: CanvasRenderingContext2D,
  map: TownMap | null,
  px: number,
  py: number,
  x: number,
  y: number
) {
  if (isCrystalStoneBridgeTile(x, y) && townConfig.getTileOverride(x, y) !== 'bridge_wood') {
    ctx.fillStyle = '#2d8fd0';
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

    const isLeftEdge = x === 46;
    const isRightEdge = x === 49;
    const isAlt = (x + y) % 2 === 0;
    // Dressed Cool Slate-Limestone Bridge Deck (distinct from warm town street!)
    ctx.fillStyle = isAlt ? '#d6deeb' : '#cad4e4';
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

    // Ashlar bridge masonry joints
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px, py + 7, TILE_SIZE, 1);
    ctx.fillRect(px, py + 15, TILE_SIZE, 1);

    // Royal Sapphire & Gold Ceremonial Center Bridge Runner across inner lanes (x = 47, 48)!
    if (x === 47) {
      ctx.fillStyle = '#d97706';
      ctx.fillRect(px + 9, py, 2, TILE_SIZE);
      ctx.fillStyle = y % 2 === 0 ? '#1d4ed8' : '#2563eb';
      ctx.fillRect(px + 11, py, 5, TILE_SIZE);
    } else if (x === 48) {
      ctx.fillStyle = y % 2 === 0 ? '#2563eb' : '#1d4ed8';
      ctx.fillRect(px, py, 5, TILE_SIZE);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(px + 5, py, 2, TILE_SIZE);
    }

    // Thick 3D Beveled Stone Parapet Balustrade on Left (x=46) & Right (x=49)!
    if (isLeftEdge) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(px, py, 5, TILE_SIZE);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px + 1, py, 3, TILE_SIZE);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px + 1, py, 1.5, TILE_SIZE);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(px + 1, py + 3, 3, 2);
      ctx.fillRect(px + 1, py + 11, 3, 2);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.fillRect(px + 5, py, 2, TILE_SIZE);
    } else if (isRightEdge) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.fillRect(px + 9, py, 2, TILE_SIZE);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(px + 11, py, 5, TILE_SIZE);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px + 12, py, 3, TILE_SIZE);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px + 12, py, 1.5, TILE_SIZE);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(px + 12, py + 3, 3, 2);
      ctx.fillRect(px + 12, py + 11, 3, 2);
    }
    return;
  }

  const brL = isWoodenBridgeAt(map, x - 1, y);
  const brR = isWoodenBridgeAt(map, x + 1, y);
  const brU = isWoodenBridgeAt(map, x, y - 1);
  const brD = isWoodenBridgeAt(map, x, y + 1);

  const waterL = map ? isWaterLike(map, x - 1, y) : true;
  const waterR = map ? isWaterLike(map, x + 1, y) : true;
  const waterU = map ? isWaterLike(map, x, y - 1) : true;
  const waterD = map ? isWaterLike(map, x, y + 1) : true;

  const span = inspectWoodenBridgeSpan(map, x, y);

  // Dark under-deck timber subfloor (prevents any neon-blue seam between planks or tiles!)
  ctx.fillStyle = '#3b1c09';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  if (span.vertical) {
    // ───────── NORTH–SOUTH WOODEN BRIDGE / FISHING PIER ─────────
    const x0 = brL ? 0 : 3;
    const x1 = brR ? TILE_SIZE : TILE_SIZE - 3;
    const deckW = x1 - x0;

    // 1. Seamless horizontal seasoned cedar planks (0px internal water crack!)
    for (let s = 0; s < 4; s++) {
      const pyS = py + s * 4;
      const tone = CEDAR_PLANK_TONES[(y * 3 + s + x * 2) & 3];
      ctx.fillStyle = tone;
      ctx.fillRect(px + x0, pyS, deckW, 3);
      // Sunlit north bevel of each plank
      ctx.fillStyle = '#df9a58';
      ctx.fillRect(px + x0, pyS, deckW, 1);
      // Subtle wood-grain streak
      const grainX = px + x0 + ((y * 5 + s * 3 + x) % Math.max(2, deckW - 4));
      ctx.fillStyle = '#9e5922';
      ctx.fillRect(grainX, pyS + 2, Math.min(4, px + x1 - grainX), 1);
      // Staggered carpenter plank butt-joint across multi-tile bridge width
      if (span.rx > span.lx) {
        const seamOff = ((y * 7 + s * 5 + x * 3) % 10) + 3;
        if (seamOff > x0 + 1 && seamOff < x1 - 2) {
          ctx.fillStyle = '#54290c';
          ctx.fillRect(px + seamOff, pyS, 1, 3);
          ctx.fillStyle = '#e5a463';
          ctx.fillRect(px + seamOff + 1, pyS, 1, 2);
        }
      }
      // Deep plank groove
      ctx.fillStyle = '#4a230a';
      ctx.fillRect(px + x0, pyS + 3, deckW, 1);

      // Wrought-iron deck bolt heads along outer stringers
      ctx.fillStyle = '#2b1204';
      if (!brL && deckW >= 4) ctx.fillRect(px + x0 + 1, pyS + 1, 1, 1);
      if (!brR && deckW >= 4) ctx.fillRect(px + x1 - 2, pyS + 1, 1, 1);
    }

    // 2. Shore Stone Abutment Sill vs Open-Water Pier End-Cap
    if (!brU) {
      if (!waterU) {
        ctx.fillStyle = '#3b2b1d';
        ctx.fillRect(px + x0, py, deckW, 3);
        ctx.fillStyle = '#e2dbd0';
        ctx.fillRect(px + x0, py, deckW, 1);
        ctx.fillStyle = '#b5aca0';
        ctx.fillRect(px + x0, py + 1, deckW, 1);
      } else {
        ctx.fillStyle = '#2b1204';
        ctx.fillRect(px + x0, py, deckW, 3);
        ctx.fillStyle = '#ebb06b';
        ctx.fillRect(px + x0, py + 1, deckW, 1);
      }
    }
    if (!brD) {
      if (!waterD) {
        ctx.fillStyle = '#3b2b1d';
        ctx.fillRect(px + x0, py + 13, deckW, 3);
        ctx.fillStyle = '#e2dbd0';
        ctx.fillRect(px + x0, py + 13, deckW, 1);
        ctx.fillStyle = '#a89f91';
        ctx.fillRect(px + x0, py + 14, deckW, 1);
      } else {
        ctx.fillStyle = '#2b1204';
        ctx.fillRect(px + x0, py + 12, deckW, 4);
        ctx.fillStyle = '#e6a660';
        ctx.fillRect(px + x0, py + 13, deckW, 1);
        ctx.fillStyle = '#7d4116';
        ctx.fillRect(px + x0, py + 14, deckW, 1);
      }
    }

    // 3. Sculpted 3D West & East Timber Guardrails + Mooring Posts
    const hasMidPost = (y - span.ty) % 2 === 0;
    if (!brL) {
      ctx.fillStyle = '#2b1204';
      ctx.fillRect(px, py, 4, TILE_SIZE);
      ctx.fillStyle = '#edb471';
      ctx.fillRect(px + 1, py, 1, TILE_SIZE);
      ctx.fillStyle = '#ab6128';
      ctx.fillRect(px + 2, py, 1, TILE_SIZE);
      ctx.fillStyle = 'rgba(20, 8, 2, 0.24)';
      ctx.fillRect(px + 4, py, 2, TILE_SIZE);

      const drawPostL = (pyP: number, lantern: boolean) => {
        ctx.fillStyle = '#2b1204';
        ctx.fillRect(px, pyP, 4, 4);
        ctx.fillStyle = '#f5c787';
        ctx.fillRect(px + 1, pyP + 1, 2, 2);
        if (lantern) {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(px + 1, pyP + 1, 1, 1);
        }
      };
      if (!brU) drawPostL(py, true);
      if (!brD) drawPostL(py + 12, true);
      if (hasMidPost && brU && brD) drawPostL(py + 6, (y - span.ty) % 4 === 0);
    }

    if (!brR) {
      ctx.fillStyle = 'rgba(20, 8, 2, 0.20)';
      ctx.fillRect(px + 10, py, 2, TILE_SIZE);
      ctx.fillStyle = '#2b1204';
      ctx.fillRect(px + 12, py, 4, TILE_SIZE);
      ctx.fillStyle = '#e3a35e';
      ctx.fillRect(px + 13, py, 1, TILE_SIZE);
      ctx.fillStyle = '#8c4b1a';
      ctx.fillRect(px + 14, py, 1, TILE_SIZE);

      const drawPostR = (pyP: number, lantern: boolean) => {
        ctx.fillStyle = '#2b1204';
        ctx.fillRect(px + 12, pyP, 4, 4);
        ctx.fillStyle = '#f5c787';
        ctx.fillRect(px + 13, pyP + 1, 2, 2);
        if (lantern) {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(px + 13, pyP + 1, 1, 1);
        }
      };
      if (!brU) drawPostR(py, true);
      if (!brD) drawPostR(py + 12, true);
      if (hasMidPost && brU && brD) drawPostR(py + 6, (y - span.ty) % 4 === 0);
    }
  } else {
    // ───────── EAST–WEST WOODEN BRIDGE / OCEAN PIER ─────────
    const y0 = brU ? 0 : 4;
    const y1 = brD ? TILE_SIZE : TILE_SIZE - 5;
    const deckH = Math.max(4, y1 - y0);

    // 1. Seamless vertical seasoned cedar planks (0px horizontal water crack!)
    for (let s = 0; s < 4; s++) {
      const pxS = px + s * 4;
      const tone = CEDAR_PLANK_TONES[(x * 3 + s + y * 2) & 3];
      ctx.fillStyle = tone;
      ctx.fillRect(pxS, py + y0, 3, deckH);
      // Sunlit west bevel of each plank
      ctx.fillStyle = '#df9a58';
      ctx.fillRect(pxS, py + y0, 1, deckH);
      // Subtle vertical wood-grain fiber
      const grainY = py + y0 + ((x * 5 + s * 3 + y) % Math.max(2, deckH - 4));
      ctx.fillStyle = '#9e5922';
      ctx.fillRect(pxS + 2, grainY, 1, Math.min(4, py + y1 - grainY));
      // Staggered carpenter plank butt-joint across multi-tile bridge height
      if (span.by > span.ty) {
        const seamOff = ((x * 7 + s * 5 + y * 3) % 9) + 3;
        if (seamOff > y0 + 1 && seamOff < y1 - 2) {
          ctx.fillStyle = '#54290c';
          ctx.fillRect(pxS, py + seamOff, 3, 1);
          ctx.fillStyle = '#e5a463';
          ctx.fillRect(pxS, py + seamOff + 1, 2, 1);
        }
      }
      // Deep plank groove
      ctx.fillStyle = '#4a230a';
      ctx.fillRect(pxS + 3, py + y0, 1, deckH);

      // Wrought-iron deck bolt heads along top/bottom stringers
      ctx.fillStyle = '#2b1204';
      if (!brU && deckH >= 4) ctx.fillRect(pxS + 1, py + y0 + 1, 1, 1);
      if (!brD && deckH >= 4) ctx.fillRect(pxS + 1, py + y1 - 2, 1, 1);
    }

    // 2. Shore Stone Abutment Sill vs Open-Water Pier End-Cap
    if (!brL) {
      if (!waterL) {
        ctx.fillStyle = '#3b2b1d';
        ctx.fillRect(px, py + y0, 3, deckH);
        ctx.fillStyle = '#e2dbd0';
        ctx.fillRect(px, py + y0, 1, deckH);
        ctx.fillStyle = '#b5aca0';
        ctx.fillRect(px + 1, py + y0, 1, deckH);
      } else {
        ctx.fillStyle = '#2b1204';
        ctx.fillRect(px, py + y0, 3, deckH);
        ctx.fillStyle = '#ebb06b';
        ctx.fillRect(px + 1, py + y0, 1, deckH);
      }
    }
    if (!brR) {
      if (!waterR) {
        ctx.fillStyle = '#3b2b1d';
        ctx.fillRect(px + 13, py + y0, 3, deckH);
        ctx.fillStyle = '#e2dbd0';
        ctx.fillRect(px + 13, py + y0, 1, deckH);
        ctx.fillStyle = '#a89f91';
        ctx.fillRect(px + 14, py + y0, 1, deckH);
      } else {
        ctx.fillStyle = '#2b1204';
        ctx.fillRect(px + 13, py + y0, 3, deckH);
        ctx.fillStyle = '#e6a660';
        ctx.fillRect(px + 14, py + y0, 1, deckH);
      }
    }

    // 3. Sculpted 3D North Guardrail + South Guardrail & 2.5D Side-Girder Fascia
    const hasMidPost = (x - span.lx) % 2 === 0;
    if (!brU) {
      ctx.fillStyle = '#2b1204';
      ctx.fillRect(px, py, TILE_SIZE, 4);
      ctx.fillStyle = '#f0b875';
      ctx.fillRect(px, py + 1, TILE_SIZE, 1);
      ctx.fillStyle = '#a85f27';
      ctx.fillRect(px, py + 2, TILE_SIZE, 1);
      ctx.fillStyle = 'rgba(20, 8, 2, 0.24)';
      ctx.fillRect(px, py + 4, TILE_SIZE, 2);

      const drawPostN = (pxP: number, lantern: boolean) => {
        ctx.fillStyle = '#2b1204';
        ctx.fillRect(pxP, py, 4, 4);
        ctx.fillStyle = '#f6cb8e';
        ctx.fillRect(pxP + 1, py + 1, 2, 2);
        if (lantern) {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(pxP + 1, py + 1, 2, 1);
        }
      };
      if (!brL) drawPostN(px, true);
      if (!brR) drawPostN(px + 12, true);
      if (hasMidPost && brL && brR) drawPostN(px + 6, (x - span.lx) % 4 === 0);
    }

    if (!brD) {
      ctx.fillStyle = 'rgba(20, 8, 2, 0.18)';
      ctx.fillRect(px, py + 10, TILE_SIZE, 1);
      // 5px 2.5D south handrail + heavy timber side-girder fascia
      ctx.fillStyle = '#240e03';
      ctx.fillRect(px, py + 11, TILE_SIZE, 5);
      ctx.fillStyle = '#ebb06b';
      ctx.fillRect(px, py + 12, TILE_SIZE, 1);
      ctx.fillStyle = '#874718';
      ctx.fillRect(px, py + 13, TILE_SIZE, 1);
      ctx.fillStyle = '#5e2f0d';
      ctx.fillRect(px, py + 14, TILE_SIZE, 1);
      // Wrought-iron girder bolts along fascia
      ctx.fillStyle = '#2b1204';
      ctx.fillRect(px + 3, py + 13, 1, 1);
      ctx.fillRect(px + 11, py + 13, 1, 1);

      const drawPostS = (pxP: number, lantern: boolean) => {
        ctx.fillStyle = '#240e03';
        ctx.fillRect(pxP, py + 11, 4, 5);
        ctx.fillStyle = '#f5c787';
        ctx.fillRect(pxP + 1, py + 12, 2, 2);
        ctx.fillStyle = '#753b12';
        ctx.fillRect(pxP + 1, py + 14, 2, 1);
        if (lantern) {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(pxP + 1, py + 12, 2, 1);
        }
      };
      if (!brL) drawPostS(px, true);
      if (!brR) drawPostS(px + 12, true);
      if (hasMidPost && brL && brR) drawPostS(px + 6, (x - span.lx) % 4 === 0);
    }
  }
}

export function renderLedgeTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number
) {
  renderLedgeTileV2(ctx, px, py, x, y);
}

export function renderWaterfallChuteTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number
) {
  renderWaterfallTileV2(ctx, px, py, x, y);
}

// ───────────────────── HGSS/BW Natural Props, Caves & Outposts ─────────────────────

function drawDirtPatch(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(156, 118, 66, 0.5)';
  ctx.beginPath();
  ctx.ellipse(px + 22, py + 14, 21, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#d9b578';
  ctx.beginPath();
  ctx.ellipse(px + 22, py + 14, 17, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#edd098';
  ctx.beginPath();
  ctx.ellipse(px + 20, py + 13, 11, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#8c6538';
  ctx.fillRect(px + 10, py + 12, 3, 2);
  ctx.fillRect(px + 30, py + 16, 2, 2);
  ctx.fillRect(px + 23, py + 9, 2, 1);
  ctx.restore();
}

function drawLargeCragBoulder(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Authentic HGSS Strength / Rock-Smash Faceted Cracked Boulder (pure stepped pixel art)
  ctx.save();
  ctx.fillStyle = 'rgba(18, 28, 14, 0.34)';
  ctx.fillRect(px + 4, py + 24, 24, 4);
  ctx.fillRect(px + 7, py + 23, 18, 6);

  // Stepped dark rock outline
  ctx.fillStyle = '#261509';
  ctx.fillRect(px + 6, py + 4, 20, 22);
  ctx.fillRect(px + 4, py + 7, 24, 17);
  ctx.fillRect(px + 3, py + 11, 26, 11);

  // Shaded slate-brown rock planes
  ctx.fillStyle = '#574435';
  ctx.fillRect(px + 5, py + 8, 22, 16);
  ctx.fillRect(px + 4, py + 12, 24, 10);
  ctx.fillStyle = '#7c634e';
  ctx.fillRect(px + 7, py + 6, 18, 15);
  ctx.fillRect(px + 5, py + 10, 19, 10);
  ctx.fillStyle = '#a88b70';
  ctx.fillRect(px + 8, py + 6, 14, 10);
  ctx.fillRect(px + 6, py + 9, 11, 7);
  ctx.fillStyle = '#d6bfa5';
  ctx.fillRect(px + 10, py + 6, 9, 4);
  ctx.fillRect(px + 8, py + 8, 5, 2);

  // Iconic HGSS Strength/Rock-Smash jagged fracture fissures across center
  ctx.fillStyle = '#2e1a0c';
  ctx.fillRect(px + 14, py + 8, 2, 4);
  ctx.fillRect(px + 16, py + 12, 2, 4);
  ctx.fillRect(px + 14, py + 16, 2, 3);
  ctx.fillRect(px + 16, py + 19, 2, 4);
  ctx.fillRect(px + 11, py + 13, 3, 2);
  ctx.fillRect(px + 18, py + 15, 4, 2);
  ctx.fillStyle = '#e7d5be';
  ctx.fillRect(px + 13, py + 9, 1, 3);
  ctx.fillRect(px + 15, py + 13, 1, 3);
  ctx.restore();
}

function drawWoodBollardPost(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  hasLeft = false,
  hasRight = false,
  hasUp = false,
  hasDown = false
) {
  ctx.save();
  ctx.fillStyle = 'rgba(18, 28, 12, 0.34)';
  ctx.fillRect(px + 3, py + 13, 10, 3);

  // Horizontal split-timber connecting rails when adjacent wood_post exists!
  if (hasLeft || hasRight) {
    const rx0 = hasLeft ? px : px + 6;
    const rx1 = hasRight ? px + TILE_SIZE : px + 10;
    const rw = rx1 - rx0;
    for (const ry of [py + 5, py + 9]) {
      ctx.fillStyle = '#3b210e';
      ctx.fillRect(rx0, ry, rw, 3);
      ctx.fillStyle = '#b87b48';
      ctx.fillRect(rx0, ry + 1, rw, 1);
    }
  }
  if (hasUp) {
    ctx.fillStyle = '#3b210e';
    ctx.fillRect(px + 6, py, 4, 5);
    ctx.fillStyle = '#b87b48';
    ctx.fillRect(px + 7, py, 2, 5);
  }
  if (hasDown) {
    ctx.fillStyle = '#3b210e';
    ctx.fillRect(px + 6, py + 11, 4, 5);
    ctx.fillStyle = '#b87b48';
    ctx.fillRect(px + 7, py + 11, 2, 5);
  }

  // Carved timber bollard post
  ctx.fillStyle = '#3b210e';
  ctx.fillRect(px + 4, py + 3, 8, 11);
  ctx.fillStyle = '#965f34';
  ctx.fillRect(px + 5, py + 4, 6, 9);
  ctx.fillStyle = '#c28350';
  ctx.fillRect(px + 5, py + 4, 2, 9);
  ctx.fillStyle = '#e6b57e';
  ctx.fillRect(px + 5, py + 2, 6, 3);
  ctx.fillStyle = '#faebd4';
  ctx.fillRect(px + 6, py + 2, 4, 1);
  ctx.restore();
}

function drawMossyFallenLog(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(16, 30, 12, 0.36)';
  ctx.fillRect(px + 2, py + 12, 28, 4);

  ctx.fillStyle = '#361e0d';
  ctx.fillRect(px + 1, py + 4, 30, 10);
  ctx.fillStyle = '#6e4221';
  ctx.fillRect(px + 2, py + 5, 28, 8);
  ctx.fillStyle = '#8f5930';
  ctx.fillRect(px + 2, py + 5, 26, 3);
  ctx.fillStyle = '#cfa072';
  ctx.fillRect(px + 26, py + 5, 4, 8);
  ctx.fillStyle = '#291508';
  ctx.fillRect(px + 27, py + 7, 2, 4);
  ctx.fillStyle = '#478f2c';
  ctx.fillRect(px + 6, py + 4, 7, 3);
  ctx.fillRect(px + 17, py + 5, 5, 2);
  ctx.fillStyle = '#7ed459';
  ctx.fillRect(px + 7, py + 4, 4, 1);
  ctx.restore();
}

function drawCliffCaveMouth(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = '#241409';
  ctx.fillRect(px + 4, py + 4, 40, 28);
  ctx.fillRect(px + 8, py + 1, 32, 4);

  ctx.fillStyle = '#754e2d';
  ctx.fillRect(px + 5, py + 5, 38, 26);
  ctx.fillRect(px + 9, py + 2, 30, 4);

  // Heavy timber & carved stone cave arch lintel (Reference 2 tunnel style!)
  ctx.fillStyle = '#be8e5c';
  ctx.fillRect(px + 10, py + 3, 28, 5);
  ctx.fillRect(px + 6, py + 7, 7, 24);
  ctx.fillRect(px + 35, py + 7, 7, 24);
  ctx.fillStyle = '#e3be8c';
  ctx.fillRect(px + 19, py + 2, 10, 4);

  ctx.fillStyle = '#070b12';
  ctx.fillRect(px + 13, py + 9, 22, 23);
  ctx.fillRect(px + 16, py + 7, 16, 3);

  ctx.fillStyle = '#141e30';
  ctx.fillRect(px + 14, py + 26, 20, 6);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 18, py + 15, 2, 2);
  ctx.restore();
}

function drawMagmaCaldera(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Authentic Pokémon HGSS/ORAS 3x3 (48x48px) Volcanic Basalt Crater & Bubbling Molten Magma Pool!
  ctx.save();
  // Ambient scorched ground shadow
  ctx.fillStyle = 'rgba(20, 10, 8, 0.45)';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 27, 23, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Jagged Dark-Outlined Volcanic Basalt Rim
  ctx.fillStyle = '#1a0f0d';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 24, 22, 19, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#452721';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 24, 20, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sunlit volcanic crag bevels around upper rim
  ctx.fillStyle = '#75463b';
  ctx.beginPath();
  ctx.ellipse(px + 23, py + 22, 18, 14.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a36652';
  ctx.fillRect(px + 14, py + 7, 18, 3);
  ctx.fillRect(px + 8, py + 12, 6, 3);
  ctx.fillRect(px + 33, py + 13, 6, 3);

  // Deep Recessed Molten Magma Basin
  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 25, 14.5, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 25, 12.5, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glowing molten orange magma currents & floating obsidian crust islands
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.ellipse(px + 23, py + 25, 9.5, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.ellipse(px + 22, py + 24, 5.5, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(px + 20, py + 23, 4, 2);
  ctx.fillRect(px + 28, py + 27, 2, 2);

  // Obsidian rock shards floating near crater edge
  ctx.fillStyle = '#291512';
  ctx.fillRect(px + 13, py + 21, 4, 3);
  ctx.fillRect(px + 30, py + 22, 4, 3);
  ctx.restore();
}

function drawSacredIlexShrine(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Authentic Pokémon HGSS Ilex Forest Time-Shrine (3x2 base = 48x32px, rising 14px above)!
  ctx.save();
  // Soft ambient forest shadow
  ctx.fillStyle = 'rgba(12, 32, 20, 0.42)';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 29, 23, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // 1. Moss-Draped Carved Stone Pedestal & Steps (y + 16 .. y + 31)
  ctx.fillStyle = '#1b2420';
  ctx.fillRect(px + 4, py + 17, 40, 14);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 5, py + 18, 38, 12);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 5, py + 18, 38, 3);
  // Moss cushions creeping over ancient stone corners
  ctx.fillStyle = '#2e8b3c';
  ctx.fillRect(px + 5, py + 18, 8, 4);
  ctx.fillRect(px + 35, py + 19, 8, 4);
  ctx.fillStyle = '#74d65c';
  ctx.fillRect(px + 6, py + 18, 5, 2);

  // Carved center shrine steps
  ctx.fillStyle = '#1b2420';
  ctx.fillRect(px + 16, py + 21, 16, 11);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(px + 17, py + 22, 14, 3);
  ctx.fillRect(px + 17, py + 26, 14, 3);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 17, py + 25, 14, 1);
  ctx.fillRect(px + 17, py + 29, 14, 2);

  // Twin Miniature Stone Tōrō Lanterns on Left & Right Pedestal Corners!
  for (const lx of [px + 6, px + 36]) {
    ctx.fillStyle = '#1b2420';
    ctx.fillRect(lx, py + 7, 6, 12);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(lx + 1, py + 8, 4, 3);
    ctx.fillRect(lx + 2, py + 14, 2, 4);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(lx + 1, py + 11, 4, 3);
  }

  // 2. Hinoki-Cypress Wooden Hokora Sanctuary Chamber (px + 14 .. px + 34, py + 3 .. py + 20)
  ctx.fillStyle = '#291508';
  ctx.fillRect(px + 14, py + 4, 20, 17);
  ctx.fillStyle = '#b4692c';
  ctx.fillRect(px + 15, py + 5, 18, 15);
  ctx.fillStyle = '#d98a43';
  ctx.fillRect(px + 16, py + 6, 3, 14);
  ctx.fillRect(px + 29, py + 6, 3, 14);

  // Inner Sacred Alcove housing the Radiant Emerald-Cyan Time Crystal!
  ctx.fillStyle = '#0f2922';
  ctx.fillRect(px + 19, py + 8, 10, 11);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(px + 22, py + 10, 4, 7);
  ctx.fillStyle = '#67e8f9';
  ctx.fillRect(px + 23, py + 11, 2, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 23, py + 11, 1, 2);

  // Sacred Shimenawa Rope & White Paper Shide Charms under Eave
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 15, py + 6, 18, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 18, py + 8, 2, 3);
  ctx.fillRect(px + 23, py + 8, 2, 2);
  ctx.fillRect(px + 28, py + 8, 2, 3);

  // 3. Sweeping Patina-Bark & Gold Upturned Hokora Roof (py - 10 .. py + 6)!
  ctx.fillStyle = '#0d2b22';
  ctx.beginPath();
  ctx.moveTo(px + 9, py + 6);
  ctx.lineTo(px + 24, py - 9);
  ctx.lineTo(px + 39, py + 6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#186b53';
  ctx.beginPath();
  ctx.moveTo(px + 11, py + 5);
  ctx.lineTo(px + 24, py - 7);
  ctx.lineTo(px + 37, py + 5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2eb88a';
  ctx.beginPath();
  ctx.moveTo(px + 16, py + 1);
  ctx.lineTo(px + 24, py - 7);
  ctx.lineTo(px + 32, py + 1);
  ctx.closePath();
  ctx.fill();

  // Golden roof ridge & sacred finial orb
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 10, py + 5, 28, 2);
  ctx.fillRect(px + 22, py - 11, 4, 4);
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(px + 23, py - 10, 2, 2);
  ctx.restore();
}

function drawCelestialSundial(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Pokémon X/Y Anistar & Sun/Moon Inspired Celestial Rose-Quartz Sundial & Starlight Astrolabe (3x2 = 48x32px base)!
  ctx.save();

  // 1. Soft Astral Ground Shadow
  ctx.fillStyle = 'rgba(20, 14, 42, 0.38)';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 28, 23, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Stepped White-Marble & Imperial-Gold Star Compass Plinth (y + 14 .. y + 30)
  ctx.fillStyle = '#1e1b2e';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 23, 21, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 22, 19.5, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 20.5, 17.5, 6.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Deep Midnight Zodiac Dial Ring with 8 Golden Hour Runes
  ctx.fillStyle = '#1e1b4b';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 20.5, 13.5, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 20.5, 11.5, 4.2, 0, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI * 2) / 8;
    const rx = Math.round(px + 24 + Math.cos(a) * 11);
    const ry = Math.round(py + 20.5 + Math.sin(a) * 3.8);
    ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#67e8f9';
    ctx.fillRect(rx, ry, 1.5, 1.5);
  }

  // Twin Miniature Astral Obelisk Pillars on West & East Flanks
  for (const [ox, glowCol] of [[px + 4, '#f472b6'], [px + 39, '#38bdf8']] as const) {
    ctx.fillStyle = '#1e1b2e';
    ctx.fillRect(ox, py + 8, 5, 13);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(ox + 1, py + 11, 3, 9);
    ctx.fillStyle = glowCol;
    ctx.fillRect(ox + 1, py + 6, 3, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ox + 2, py + 7, 1, 2);
  }

  // 3. Monumental Floating Rose-Quartz & Amethyst Crystalline Sundial Ring (py - 12 .. py + 19)!
  // Dark crisp Pokémon outline ring
  ctx.strokeStyle = '#241136';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 4, 13, 14, -0.18, 0, Math.PI * 2);
  ctx.stroke();

  // Deep magenta-amethyst crystal body
  ctx.strokeStyle = '#c026d3';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 4, 13, 14, -0.18, 0, Math.PI * 2);
  ctx.stroke();

  // Iridescent rose-pink crystal bevel highlight
  ctx.strokeStyle = '#f9a8d4';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(px + 23.5, py + 3.5, 13, 14, -0.18, Math.PI * 0.9, Math.PI * 1.95);
  ctx.stroke();

  // Crown Crystal Spire & Golden Gnomon Sun-Blade piercing the Ring
  ctx.fillStyle = '#241136';
  ctx.beginPath();
  ctx.moveTo(px + 24, py - 15);
  ctx.lineTo(px + 29, py - 7);
  ctx.lineTo(px + 19, py - 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f472b6';
  ctx.beginPath();
  ctx.moveTo(px + 24, py - 13.5);
  ctx.lineTo(px + 27.5, py - 8);
  ctx.lineTo(px + 20.5, py - 8);
  ctx.closePath();
  ctx.fill();

  // Golden Gnomon Needle & Radiant Cyan-Gold Core Star
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px + 24, py - 9);
  ctx.lineTo(px + 24, py + 20);
  ctx.stroke();

  ctx.fillStyle = '#67e8f9';
  ctx.beginPath();
  ctx.arc(px + 24, py + 4, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 22, py + 3, 5, 2);
  ctx.fillRect(px + 23, py + 2, 2, 5);

  ctx.restore();
}

function drawFloaromaWindmill(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Authentic Pokémon Sinnoh/HGSS Pastoral Brick-and-Limestone Windmill Tower (3x2 = 48x32px base, rising 36px above)!
  // Rotor hub sits at (px + 24, py - 12), where townLivingFx.ts renders 60fps rotating sailcloth blades!
  ctx.save();

  // 1. Soft Meadow Ground Shadow
  ctx.fillStyle = 'rgba(18, 32, 14, 0.38)';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 28, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Stepped Cobblestone Octagonal Foundation Plinth (py + 18 .. py + 29)
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(px + 6, py + 18, 36, 11);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 7, py + 22, 34, 6);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 7, py + 19, 34, 3);

  // 3. Tapering Warm Cream-Stucco & Terracotta-Brick Tower Body (py - 16 .. py + 22)
  ctx.fillStyle = '#1b1f2b';
  ctx.beginPath();
  ctx.moveTo(px + 8, py + 22);
  ctx.lineTo(px + 12, py - 16);
  ctx.lineTo(px + 36, py - 16);
  ctx.lineTo(px + 40, py + 22);
  ctx.closePath();
  ctx.fill();

  // Sunlit cream plaster body + right-side warm shadow
  ctx.fillStyle = '#fbf6ea';
  ctx.beginPath();
  ctx.moveTo(px + 9.5, py + 21);
  ctx.lineTo(px + 13.5, py - 15);
  ctx.lineTo(px + 34.5, py - 15);
  ctx.lineTo(px + 38.5, py + 21);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e6dcc8';
  ctx.beginPath();
  ctx.moveTo(px + 28, py + 21);
  ctx.lineTo(px + 30, py - 15);
  ctx.lineTo(px + 34.5, py - 15);
  ctx.lineTo(px + 38.5, py + 21);
  ctx.closePath();
  ctx.fill();

  // Horizontal Timber Collar Beams & Rustic Brick Quoins
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 11, py + 2, 26, 3);
  ctx.fillRect(px + 12, py - 9, 24, 2);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 11, py + 2, 26, 1);

  ctx.fillStyle = '#c2593f';
  ctx.fillRect(px + 10, py + 10, 4, 3);
  ctx.fillRect(px + 33, py + 7, 4, 3);
  ctx.fillRect(px + 12, py - 4, 4, 2);

  // 4. Domed Cerulean-Slate Windmill Cap Roof & Golden Weathervane (py - 32 .. py - 14)
  ctx.fillStyle = '#172554';
  ctx.beginPath();
  ctx.arc(px + 24, py - 15, 13.5, Math.PI, 0);
  ctx.lineTo(px + 39, py - 14);
  ctx.lineTo(px + 9, py - 14);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.arc(px + 24, py - 15, 12, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#60a5fa';
  ctx.beginPath();
  ctx.arc(px + 22, py - 16, 8, Math.PI * 1.08, Math.PI * 1.78);
  ctx.fill();

  // White eave trim & golden finial spire
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(px + 10, py - 16, 28, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 23, py - 32, 2, 5);
  ctx.fillRect(px + 21, py - 30, 6, 2);

  // 5. Glowing Round Loft Window & Arched Honey-Oak Front Doorway (facing 56, 60!)
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(px + 24, py - 2, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(px + 24, py - 2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 23.5, py - 5, 1, 6);
  ctx.fillRect(px + 21, py - 2.5, 6, 1);

  // Arched Oak Door + Stepped Welcome Stone
  ctx.fillStyle = '#291508';
  ctx.fillRect(px + 18, py + 9, 12, 16);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 19, py + 10, 10, 14);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 20, py + 11, 3, 12);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 26, py + 17, 2, 2);
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(px + 16, py + 25, 16, 4);

  // Cozy Honey Pots & Wooden Flower Tubs Flanking the Door
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 8, py + 21, 7, 7);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 9, py + 22, 5, 5);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 9, py + 20, 5, 2); // Golden Floaroma Honey Lid!

  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 33, py + 22, 7, 6);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(px + 33, py + 19, 7, 3);
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(px + 34, py + 18, 2, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 37, py + 18, 2, 2);

  // Iron Rotor Hub Boss (blades spin around px + 24, py - 12 in townLivingFx!)
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(px + 24, py - 12, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(px + 24, py - 12, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawRiverWatermill(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Authentic Pokémon HGSS/Unova Riverside Cedar-and-Cobble Watermill Lodge (3x2 = 48x32px base, rising 22px above)!
  // Waterwheel axle sits on the north-west river side where townLivingFx.ts animates churning paddles & foam!
  ctx.save();

  // 1. Soft Riverbank Ground Shadow
  ctx.fillStyle = 'rgba(14, 28, 18, 0.38)';
  ctx.fillRect(px + 2, py + 25, 44, 7);

  // 2. River-Side Wooden Waterwheel Housing & Stone Sluice Wall (Left/North edge: px - 6 .. px + 8, py - 4 .. py + 18)
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(px - 5, py + 2, 11, 18);
  ctx.fillStyle = '#475569';
  ctx.fillRect(px - 4, py + 3, 9, 16);

  // Stone Chimney on Right Roof Slope (matches smoke spot 57.6, 71.1!)
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(px + 34, py - 18, 9, 18);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 35, py - 17, 7, 16);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 33, py - 19, 11, 2);

  // 3. Half-Timbered Warm Stucco & River-Cobble Lodge Walls (px + 3 .. px + 45, py + 4 .. py + 28)
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(px + 3, py + 4, 42, 25);
  // Lower river-stone masonry course
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 4, py + 20, 40, 8);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 6, py + 22, 6, 3);
  ctx.fillRect(px + 35, py + 21, 6, 3);
  // Upper warm cream plaster & oak timber framing
  ctx.fillStyle = '#fef8eb';
  ctx.fillRect(px + 4, py + 5, 40, 15);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 4, py + 5, 3, 16);
  ctx.fillRect(px + 41, py + 5, 3, 16);
  ctx.fillRect(px + 4, py + 19, 40, 2);

  // 4. Steep Mossy-Teal & Cedar-Shake Gabled Mill Roof (py - 16 .. py + 7)
  ctx.fillStyle = '#0f2922';
  ctx.beginPath();
  ctx.moveTo(px, py + 7);
  ctx.lineTo(px + 10, py - 15);
  ctx.lineTo(px + 38, py - 15);
  ctx.lineTo(px + 48, py + 7);
  ctx.lineTo(px + 48, py + 9);
  ctx.lineTo(px, py + 9);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1f6f58';
  ctx.beginPath();
  ctx.moveTo(px + 2, py + 6);
  ctx.lineTo(px + 11, py - 13);
  ctx.lineTo(px + 37, py - 13);
  ctx.lineTo(px + 46, py + 6);
  ctx.closePath();
  ctx.fill();

  // Standing-seam roof shingle ribs + sunlit golden ridge beam
  ctx.fillStyle = '#2ea382';
  for (let rx = px + 8; rx <= px + 38; rx += 6) {
    ctx.fillRect(rx, py - 10, 2, 15);
  }
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(px + 10, py - 15, 28, 2);
  ctx.fillRect(px + 1, py + 6, 46, 2);

  // 5. Mill Doorway (facing 56, 74!), Warm Lit Windows, Flour Sacks & Fishing Rod Rack
  ctx.fillStyle = '#291508';
  ctx.fillRect(px + 18, py + 11, 12, 17);
  ctx.fillStyle = '#9a5220';
  ctx.fillRect(px + 19, py + 12, 10, 15);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 21, py + 14, 6, 5);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(px + 17, py + 27, 14, 3);

  for (const wx of [px + 8, px + 32]) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(wx, py + 10, 8, 8);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(wx + 1, py + 11, 6, 6);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(wx + 3.5, py + 11, 1, 6);
  }

  // Angler's bamboo fishing rod leaning by the right porch
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(px + 43, py + 27);
  ctx.lineTo(px + 49, py + 8);
  ctx.stroke();

  ctx.restore();
}

function drawTidalShrineArch(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Ancient Pokémon Lugia/Manaphy Sea-Temple Coral-Marble Arch & Levitating Tidal Pearl (3x2 = 48x32px base)!
  ctx.save();

  // 1. Soft Grotto Shadow
  ctx.fillStyle = 'rgba(10, 32, 46, 0.38)';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 28, 23, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Stepped Pearl-Limestone & Turquoise Mosaic Plinth (py + 18 .. py + 30)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 3, py + 18, 42, 12);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 4, py + 22, 40, 7);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 4, py + 19, 40, 4);
  // Central stepped altar carpet in ocean sapphire
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(px + 18, py + 19, 12, 11);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 20, py + 19, 8, 11);

  // 3. Twin Fluted Sea-Marble Columns & Curved Architrave Crown (py - 14 .. py + 21)
  for (const cx of [px + 7, px + 33]) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx, py - 4, 8, 25);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(cx + 1, py - 3, 6, 23);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx + 1, py - 3, 2, 23);
    // Turquoise sea-rune bands
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(cx + 1, py + 3, 6, 2);
    ctx.fillRect(cx + 1, py + 13, 6, 2);
  }

  // Sweeping Winged Sea-Crest Arch Lintel
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(px + 3, py - 2);
  ctx.lineTo(px + 14, py - 14);
  ctx.lineTo(px + 34, py - 14);
  ctx.lineTo(px + 45, py - 2);
  ctx.lineTo(px + 42, py + 1);
  ctx.lineTo(px + 6, py + 1);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f1f5f9';
  ctx.beginPath();
  ctx.moveTo(px + 6, py - 2);
  ctx.lineTo(px + 15, py - 12);
  ctx.lineTo(px + 33, py - 12);
  ctx.lineTo(px + 42, py - 2);
  ctx.lineTo(px + 40, py);
  ctx.lineTo(px + 8, py);
  ctx.closePath();
  ctx.fill();

  // Golden & Cyan Sea-Shell Crest Keystone
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 20, py - 15, 8, 5);
  ctx.fillStyle = '#22d3ee';
  ctx.fillRect(px + 22, py - 14, 4, 3);

  // 4. Levitating Iridescent Sea-Glass Prism Diamond inside Marble Arch (pure stepped pixel art)
  const prismCx = px + 24;
  const prismCy = py + 9;
  ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
  ctx.fillRect(prismCx - 7, prismCy - 6, 14, 12);
  ctx.fillRect(prismCx - 5, prismCy - 8, 10, 16);

  ctx.fillStyle = '#075985';
  ctx.fillRect(prismCx - 2, prismCy - 6, 4, 12);
  ctx.fillRect(prismCx - 4, prismCy - 4, 8, 8);
  ctx.fillRect(prismCx - 5, prismCy - 2, 10, 4);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(prismCx - 3, prismCy - 4, 6, 8);
  ctx.fillRect(prismCx - 4, prismCy - 2, 8, 4);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(prismCx - 2, prismCy - 4, 4, 6);
  ctx.fillRect(prismCx - 3, prismCy - 2, 5, 3);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(prismCx - 2, prismCy - 3, 2, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(prismCx - 1, prismCy - 3, 1, 2);

  // Flanking Pink & Aqua Sea-Coral Crystal Clusters at Column Bases
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(px + 4, py + 16, 3, 5);
  ctx.fillRect(px + 2, py + 18, 2, 3);
  ctx.fillStyle = '#2dd4bf';
  ctx.fillRect(px + 41, py + 16, 3, 5);
  ctx.fillRect(px + 44, py + 18, 2, 3);

  ctx.restore();
}

function drawNewmoonSanctuary(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Authentic Pokémon Sinnoh Newmoon Island Gothic-Lunar Shrine & Eclipse Crescent Spire (3x2 = 48x32px base)!
  ctx.save();

  // 1. Soft Midnight Lagoon Shadow
  ctx.fillStyle = 'rgba(12, 10, 30, 0.44)';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 28, 23, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Stepped Obsidian-Slate & Silver-Moonstone Dais (py + 16 .. py + 30)
  ctx.fillStyle = '#090d16';
  ctx.fillRect(px + 4, py + 17, 40, 13);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 5, py + 21, 38, 8);
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 5, py + 18, 38, 4);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 6, py + 18, 36, 1);

  // Central Royal-Crimson & Amethyst Sanctuary Steps (echoing Darkrai's red collar!)
  ctx.fillStyle = '#090d16';
  ctx.fillRect(px + 16, py + 19, 16, 11);
  ctx.fillStyle = '#9f1239';
  ctx.fillRect(px + 18, py + 19, 12, 10);
  ctx.fillStyle = '#e11d48';
  ctx.fillRect(px + 20, py + 19, 8, 10);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 17, py + 22, 14, 1);
  ctx.fillRect(px + 17, py + 26, 14, 1);

  // 3. Twin Obsidian-Silver Lantern Pillars & Sweeping Midnight Pagoda-Gable Arch (py - 12 .. py + 19)
  for (const lx of [px + 8, px + 34]) {
    ctx.fillStyle = '#090d16';
    ctx.fillRect(lx, py - 1, 6, 20);
    ctx.fillStyle = '#334155';
    ctx.fillRect(lx + 1, py, 4, 18);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(lx + 1, py, 1, 18);
    // Glowing Amethyst Dream-Lantern Window
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(lx + 1, py + 5, 4, 5);
    ctx.fillStyle = '#f3e8ff';
    ctx.fillRect(lx + 2, py + 6, 2, 3);
  }

  // Sweeping Upturned Midnight-Indigo Shrine Roof
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.moveTo(px + 2, py + 2);
  ctx.lineTo(px + 14, py - 10);
  ctx.lineTo(px + 34, py - 10);
  ctx.lineTo(px + 46, py + 2);
  ctx.lineTo(px + 43, py + 5);
  ctx.lineTo(px + 5, py + 5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1e1b4b';
  ctx.beginPath();
  ctx.moveTo(px + 5, py + 1);
  ctx.lineTo(px + 15, py - 8);
  ctx.lineTo(px + 33, py - 8);
  ctx.lineTo(px + 43, py + 1);
  ctx.closePath();
  ctx.fill();

  // Silver roof trim & sculpting
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(px + 6, py + 1, 36, 1.5);
  ctx.fillRect(px + 15, py - 9, 18, 2);

  // 4. Iconic Silver-Gold Crescent Moon Finial Crown & Central Dark-Void Eclipse Orb!
  // Glowing Silver Crescent Moon atop the roof ridge (py - 20 .. py - 9)
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(px + 24, py - 14, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e1b4b';
  ctx.beginPath();
  ctx.arc(px + 26.2, py - 15.2, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Central Eclipse Sanctuary Alcove & Levitating Void-Amethyst Orb
  ctx.fillStyle = '#0f0720';
  ctx.beginPath();
  ctx.arc(px + 24, py + 10, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c084fc';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(px + 24, py + 10, 5.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(px + 24, py + 10, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 23, py + 9, 1.5, 1.5);

  ctx.restore();
}

function drawCoastalLighthouse(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Towering Pokémon HGSS Olivine / Sunyshore Striped Coastal Beacon Tower + Keeper's Annex (x=26..28, y=30..31)
  ctx.save();

  // 0. Inlaid Brass & Sapphire Nautical Compass Rose Medallion on Front Terrace (27, 32)
  const mcx = px + 24;
  const mcy = py + 40;
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(mcx, mcy, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.arc(mcx, mcy, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#facc15';
  ctx.fillRect(mcx - 0.8, mcy - 6, 1.6, 12);
  ctx.fillRect(mcx - 6, mcy - 0.8, 12, 1.6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(mcx - 1, mcy - 1, 2, 2);

  // 1. Directional Bottom-Right Coastal Shadow Grounding Tower + Keeper Annex
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.fillRect(px + 9, py + 28, 43, 6);
  ctx.beginPath();
  ctx.ellipse(px + 25, py + 29, 23, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // 1b. Whitewashed Keeper's Cottage Annex tucked on east bastion shoulder (anchors tall beacon visually!)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 33, py + 11, 16, 18);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(px + 34, py + 17, 14, 11);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 44, py + 17, 4, 11);
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(px + 32, py + 11, 18, 6);
  ctx.fillStyle = '#3b82f6';
  ctx.fillRect(px + 33, py + 12, 14, 3);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(px + 37, py + 20, 4, 4);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 38, py + 21, 2, 2);

  // 2. Heavy Dressed Granite Octagonal Sea-Bastion Base (py + 15 .. py + 29)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 6, py + 15, 36, 14);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 7, py + 19, 34, 9);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 7, py + 16, 34, 4);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(px + 8, py + 16, 32, 1);

  // 3. Towering 5-Band Crimson-Red & Pearl-White Striped Cylindrical Tower (py - 33 .. py + 17)
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(px + 10, py + 17);
  ctx.lineTo(px + 14.5, py - 33);
  ctx.lineTo(px + 33.5, py - 33);
  ctx.lineTo(px + 38, py + 17);
  ctx.closePath();
  ctx.fill();

  const bands: Array<{ y0: number; y1: number; main: string; hi: string; sh: string }> = [
    { y0: py + 6, y1: py + 16, main: '#f8fafc', hi: '#ffffff', sh: '#cbd5e1' },
    { y0: py - 4, y1: py + 6, main: '#dc2626', hi: '#f87171', sh: '#991b1b' },
    { y0: py - 14, y1: py - 4, main: '#f8fafc', hi: '#ffffff', sh: '#cbd5e1' },
    { y0: py - 24, y1: py - 14, main: '#dc2626', hi: '#f87171', sh: '#991b1b' },
    { y0: py - 33, y1: py - 24, main: '#f8fafc', hi: '#ffffff', sh: '#cbd5e1' },
  ];

  for (const b of bands) {
    const t0 = (py + 17 - b.y0) / 50;
    const t1 = (py + 17 - b.y1) / 50;
    const lx0 = px + 11.2 + t0 * 3.8;
    const rx0 = px + 36.8 - t0 * 3.8;
    const lx1 = px + 11.2 + t1 * 3.8;
    const rx1 = px + 36.8 - t1 * 3.8;

    ctx.fillStyle = b.main;
    ctx.beginPath();
    ctx.moveTo(lx0, b.y0);
    ctx.lineTo(lx1, b.y1);
    ctx.lineTo(rx1, b.y1);
    ctx.lineTo(rx0, b.y0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = b.hi;
    ctx.fillRect(Math.round(lx0) + 2, b.y0, 4, b.y1 - b.y0);

    ctx.fillStyle = b.sh;
    ctx.fillRect(Math.round(rx0) - 5, b.y0, 5, b.y1 - b.y0);
  }

  // Three brass porthole windows rising along tower shaft
  for (const wy of [py + 1, py - 9, py - 19]) {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(px + 24, wy, 3.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.arc(px + 24, wy, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Wrought-Iron Observation Gallery & Crystal Fresnel Lantern Room (py - 46 .. py - 32)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 10, py - 35, 28, 4);
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 11, py - 34, 26, 2);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 11, py - 38, 26, 1);
  for (let rx = px + 12; rx <= px + 36; rx += 4) {
    ctx.fillRect(rx, py - 38, 1, 4);
  }

  // Glass Fresnel Lantern Chamber & Radiant Ampharos-Gold Beacon Core (center at px + 24, py - 40 = y: 27.5!)
  ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
  ctx.beginPath();
  ctx.arc(px + 24, py - 40, 13.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 14, py - 46, 20, 12);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(px + 15, py - 45, 18, 10);
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(px + 24, py - 40, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(px + 24, py - 40, 3.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 23, py - 41, 2, 2);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 19, py - 45, 1, 10);
  ctx.fillRect(px + 28, py - 45, 1, 10);

  // 5. Domed Crimson-Copper Cupola Roof & Golden Weathervane Spire (py - 58 .. py - 45)
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(px + 24, py - 45, 11.5, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.arc(px + 24, py - 45, 10, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(px + 22.5, py - 45.5, 6.5, Math.PI * 1.1, Math.PI * 1.8);
  ctx.fill();
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 23, py - 58, 2, 6);
  ctx.fillRect(px + 21, py - 56, 6, 1.5);

  // 6. Arched Maritime Doorway (facing 27, 32!), Red-White Life Ring & Brass Anchor
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 19, py + 15, 10, 14);
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(px + 20, py + 16, 8, 12);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 22, py + 18, 4, 4);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 17, py + 27, 14, 3);

  // Red & white maritime life-preserver on left bastion wall
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 11, py + 21, 5, 5);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(px + 11, py + 21, 2, 2);
  ctx.fillRect(px + 14, py + 24, 2, 2);

  // Brass maritime anchor on right bastion wall
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 34, py + 20, 2, 6);
  ctx.fillRect(px + 32, py + 25, 6, 2);

  ctx.restore();
}

function drawCrystalGreenhouse(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Grand 5x2 (80x32px) Victorian-Lumiose Royal Crystal Orangerie (`51..55, 77..78`)
  // with Twin Barrel-Vaulted Glass Wings & Connected Soaring Central Octagonal Rotunda Dome!
  const w = 5 * TILE_SIZE; // 80px
  ctx.save();

  // Soft garden contact shadow
  ctx.fillStyle = 'rgba(14, 34, 22, 0.34)';
  ctx.fillRect(px + 2, py + 27, w - 4, 6);

  // 1. Terracotta & Cream-Limestone Dwarf Kneewall Plinth (`py + 21 .. py + 29`)
  ctx.fillStyle = '#1b2420';
  ctx.fillRect(px + 2, py + 9, w - 4, 21);
  ctx.fillStyle = '#c26d48';
  ctx.fillRect(px + 3, py + 23, w - 6, 6);
  ctx.fillStyle = '#f8f5ec';
  ctx.fillRect(px + 3, py + 21, w - 6, 2);

  // 2. Translucent Emerald-Aqua Glass Conservatory Walls + Exotic Flora Inside!
  ctx.fillStyle = '#a7f3d0';
  ctx.fillRect(px + 4, py + 10, w - 8, 11);

  // Lush Gracidea Rose, Sunflora Gold & Lavender Blooms inside Left & Right Glass Wings
  for (const [fx, col, leaf] of [
    [px + 7, '#f43f5e', '#15803d'],
    [px + 16, '#facc15', '#16a34a'],
    [px + 54, '#c084fc', '#16a34a'],
    [px + 63, '#fb7185', '#15803d'],
  ] as const) {
    ctx.fillStyle = leaf;
    ctx.fillRect(fx, py + 13, 9, 8);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(fx + 1, py + 12, 6, 5);
    ctx.fillStyle = col;
    ctx.fillRect(fx + 2, py + 12, 4, 3);
  }

  // 3. Left & Right Vaulted Crystal Glass Roof Wings (`py + 1 .. py + 10`)
  ctx.fillStyle = '#1b2420';
  ctx.beginPath();
  ctx.moveTo(px + 1, py + 10);
  ctx.lineTo(px + 8, py + 1);
  ctx.lineTo(px + w - 8, py + 1);
  ctx.lineTo(px + w - 1, py + 10);
  ctx.closePath();
  ctx.fill();

  const wingGrad = ctx.createLinearGradient(px, py + 1, px, py + 10);
  wingGrad.addColorStop(0, '#bae6fd');
  wingGrad.addColorStop(0.5, '#67e8f9');
  wingGrad.addColorStop(1, '#34d399');
  ctx.fillStyle = wingGrad;
  ctx.beginPath();
  ctx.moveTo(px + 3, py + 9.5);
  ctx.lineTo(px + 9, py + 2.5);
  ctx.lineTo(px + w - 9, py + 2.5);
  ctx.lineTo(px + w - 3, py + 9.5);
  ctx.closePath();
  ctx.fill();

  // Crisp White Wrought-Iron Glass Mullion Ribs across both wings
  ctx.fillStyle = '#f8fafc';
  for (let rx = px + 10; rx <= px + w - 10; rx += 8) {
    ctx.fillRect(rx, py + 3, 1.2, 18);
  }
  ctx.fillRect(px + 3, py + 9, w - 6, 1.5);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 9, py + 1, w - 18, 1.5);

  // 4. Connected Soaring Central Crystal Rotunda Dome & Drum (`px + 23..57, py - 15 .. py + 9` — ZERO air gap!)
  ctx.fillStyle = '#1b2420';
  ctx.beginPath();
  ctx.arc(px + 40, py + 4, 17, Math.PI, 0);
  ctx.fill();

  const domeGrad = ctx.createLinearGradient(px + 24, py - 12, px + 56, py + 4);
  domeGrad.addColorStop(0, '#e0f2fe');
  domeGrad.addColorStop(0.5, '#38bdf8');
  domeGrad.addColorStop(1, '#10b981');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.arc(px + 40, py + 4, 15.4, Math.PI, 0);
  ctx.fill();

  // White iron dome ribs + Seated Cupola Lantern Crown directly on top of the Dome (`py - 17 .. py - 11`)!
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(px + 40, py + 4, 7.5, 15.2, 0, Math.PI, 0);
  ctx.stroke();

  ctx.fillStyle = '#1b2420';
  ctx.fillRect(px + 34, py - 15, 12, 5);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 35.5, py - 14, 9, 3);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 33, py - 16, 14, 1.8);
  ctx.fillRect(px + 39, py - 20, 2, 4.5);

  // 5. Grand Arched White-Iron & Emerald-Glass Entrance Pavilion (centered at `X = 53` -> `px + 32..48`)!
  ctx.fillStyle = '#1b2420';
  ctx.fillRect(px + 30, py + 6, 20, 24);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 31, py + 7, 18, 22);
  // Gilded botanical rose pediment over doorway
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 30, py + 6, 20, 2);
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(px + 38, py + 4, 4, 3);
  // Twin emerald glass French doors + marble steps onto (53, 79)!
  ctx.fillStyle = '#059669';
  ctx.fillRect(px + 33, py + 11, 6, 16);
  ctx.fillRect(px + 41, py + 11, 6, 16);
  ctx.fillStyle = '#a7f3d0';
  ctx.fillRect(px + 34, py + 12, 4, 8);
  ctx.fillRect(px + 42, py + 12, 4, 8);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(px + 29, py + 28, 22, 3);

  ctx.restore();
}

function drawMeteorPowerCore(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 2. Sunlit Sinnoh/Hoenn Carved Limestone Crater Basin, Levitating Amethyst Star-Stone Core & Marble Telemetry Pylons (3x2 = 48x32px base)!
  ctx.save();

  // Soft sunlit temple ground shadow
  ctx.fillStyle = 'rgba(51, 65, 85, 0.22)';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 21.5, 23.5, 12.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted Pale Limestone & Warm Sandstone Crater Rim (bright Pokémon Veilstone/Spear-Pillar stone!)
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 20, 22, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#dfd8c8';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 19.6, 20.4, 10.3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8f5ec';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 19, 18.2, 8.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle golden ceremonial stone rim inlay
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 19.4, 16.5, 7.8, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Luminous Pastel-Lavender, Rose-Quartz & Sky-Aqua Wishing-Star Basin inside Rim
  ctx.fillStyle = '#c4b5fd';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 19.8, 14.2, 6.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f472b6';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 19.8, 9.6, 4.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 19.8, 5.4, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 19.6, 2.6, 1.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Twin Bright Pearl-Marble & Gold Sinnoh Research/Temple Pylons on Left & Right Rim
  for (const tx of [px + 3, px + 40]) {
    ctx.fillStyle = '#475569';
    ctx.fillRect(tx, py + 4, 5, 16);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(tx + 1, py + 5, 3, 14);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(tx + 3, py + 5, 1, 14);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(tx, py + 17, 5, 2);
    ctx.fillRect(tx + 1, py + 7, 3, 1);
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(tx + 1, py + 1, 3, 4);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(tx + 1, py + 2, 2, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(tx + 2, py + 2, 1, 2);
  }

  // Levitating Faceted Amethyst & Rose-Quartz Wishing-Star Monolith (py - 8 .. py + 13)!
  ctx.fillStyle = '#5b21b6';
  ctx.beginPath();
  ctx.moveTo(px + 24, py - 8);
  ctx.lineTo(px + 33, py + 1);
  ctx.lineTo(px + 30, py + 13);
  ctx.lineTo(px + 18, py + 13);
  ctx.lineTo(px + 15, py + 1);
  ctx.closePath();
  ctx.fill();

  // Bright lavender-quartz crystal body
  ctx.fillStyle = '#a78bfa';
  ctx.beginPath();
  ctx.moveTo(px + 24, py - 6.5);
  ctx.lineTo(px + 31.5, py + 1.5);
  ctx.lineTo(px + 29, py + 11.5);
  ctx.lineTo(px + 19, py + 11.5);
  ctx.lineTo(px + 16.5, py + 1.5);
  ctx.closePath();
  ctx.fill();

  // Sunlit upper-left alabaster-lilac crystal facet highlight
  ctx.fillStyle = '#ddd6fe';
  ctx.beginPath();
  ctx.moveTo(px + 24, py - 6.5);
  ctx.lineTo(px + 25.5, py + 2);
  ctx.lineTo(px + 19, py + 11.5);
  ctx.lineTo(px + 16.5, py + 1.5);
  ctx.closePath();
  ctx.fill();

  // Glowing Rose-Coral Wishing-Star Fissures across the Crystal Meteorite
  ctx.strokeStyle = '#f43f5e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(px + 24, py - 4);
  ctx.lineTo(px + 22, py + 3);
  ctx.lineTo(px + 27, py + 9);
  ctx.moveTo(px + 19, py + 4);
  ctx.lineTo(px + 28, py + 2);
  ctx.stroke();

  // Sparkling Sky-Diamond Core Prism
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 22, py + 1, 4, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 23, py + 2, 2, 2);

  ctx.restore();
}

function drawBellchimePagoda(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 3. Ecruteak / Kyoto 2-Tier Vermilion & Gold Wind-Bell Pagoda + Bamboo Shishi-Odoshi Spout (3x2 = 48x32px base)!
  ctx.save();

  // Soft bamboo glade shadow
  ctx.fillStyle = 'rgba(15, 28, 14, 0.38)';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 28, 23, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Flanking Tall Emerald & Golden Bamboo Stalks behind/beside Pagoda!
  for (const [bx, col, hi] of [
    [px + 3, '#15803d', '#4ade80'],
    [px + 6, '#ca8a04', '#fde047'],
    [px + 40, '#ca8a04', '#fde047'],
    [px + 43, '#15803d', '#4ade80'],
  ] as const) {
    ctx.fillStyle = '#0f2918';
    ctx.fillRect(bx, py - 14, 3, 38);
    ctx.fillStyle = col;
    ctx.fillRect(bx + 0.5, py - 13, 2, 36);
    ctx.fillStyle = hi;
    for (let segY = py - 10; segY < py + 22; segY += 7) {
      ctx.fillRect(bx, segY, 3, 1);
    }
    // Bamboo leaf sprays at top
    ctx.fillStyle = hi;
    ctx.fillRect(bx - 3, py - 14, 4, 2);
    ctx.fillRect(bx + 2, py - 16, 4, 2);
  }

  // Carved Granite Pedestal & Steps (py + 19 .. py + 29)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 8, py + 19, 32, 10);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 9, py + 20, 30, 8);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 18, py + 22, 12, 7);

  // Lower Vermilion Sanctuary Timber Frame (py + 6 .. py + 20)
  ctx.fillStyle = '#290d0d';
  ctx.fillRect(px + 12, py + 6, 24, 15);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(px + 13, py + 7, 22, 13);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(px + 17, py + 9, 14, 11);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 23.5, py + 9, 1, 11);

  // Tier 1 Upturned Slate-Jade Pagoda Roof + Hanging Golden Wind-Bells!
  const drawTierRoof = (ry: number, halfW: number) => {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(px + 24 - halfW - 3, ry + 7);
    ctx.lineTo(px + 24 - halfW + 5, ry);
    ctx.lineTo(px + 24 + halfW - 5, ry);
    ctx.lineTo(px + 24 + halfW + 3, ry + 7);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(px + 24 - halfW - 1, ry + 6);
    ctx.lineTo(px + 24 - halfW + 6, ry + 1);
    ctx.lineTo(px + 24 + halfW - 6, ry + 1);
    ctx.lineTo(px + 24 + halfW + 1, ry + 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#facc15';
    ctx.fillRect(px + 24 - halfW + 5, ry, (halfW - 5) * 2, 2);
    // Golden corner Fūrin wind-bells + red/gold paper talisman strips
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 24 - halfW - 3, ry + 7, 4, 4);
    ctx.fillRect(px + 24 + halfW - 1, ry + 7, 4, 4);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(px + 24 - halfW - 2, ry + 7, 2, 3);
    ctx.fillRect(px + 24 + halfW, ry + 7, 2, 3);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(px + 24 - halfW - 1, ry + 10, 1, 3);
    ctx.fillRect(px + 24 + halfW + 1, ry + 10, 1, 3);
  };

  drawTierRoof(py + 1, 16);

  // Upper Bell Chamber housing the Great Golden Ho-Oh / Chimecho Bell (py - 10 .. py + 2)
  ctx.fillStyle = '#290d0d';
  ctx.fillRect(px + 15, py - 9, 18, 11);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(px + 16, py - 8, 16, 9);
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(px + 19, py - 7, 10, 8);
  // Great Stepped-Pixel Golden Bell inside open belfry
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 22, py - 6, 4, 1);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 21, py - 5, 6, 4);
  ctx.fillRect(px + 20, py - 2, 8, 2);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 22, py - 5, 2, 4);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 23, py, 2, 1);

  drawTierRoof(py - 15, 13);

  // Golden Sorin Pagoda Spire
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 23, py - 24, 2, 9);
  ctx.fillRect(px + 21.5, py - 21, 5, 1.5);
  ctx.fillRect(px + 22, py - 18, 4, 1.5);

  // Miniature Bamboo Tsukubai Water Basin on Right Corner
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 36, py + 23, 7, 5);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 37, py + 24, 5, 2);
  ctx.fillStyle = '#84cc16';
  ctx.fillRect(px + 34, py + 21, 5, 2);

  ctx.restore();
}

function drawSunkenGalleon(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 4. Hoenn/Alola Weathered Timber Galleon Shipwreck, Broken Sail Mast & Open Gold Treasure Chest (3x2 = 48x32px)!
  ctx.save();

  // Submerged hull shadow & white coral surf ring in turquoise inlet
  ctx.fillStyle = 'rgba(224, 247, 255, 0.72)';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 23, 23, 8, -0.08, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(8, 47, 73, 0.45)';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 22, 20, 6.5, -0.08, 0, Math.PI * 2);
  ctx.fill();

  // Tilted Mainmast, Yardarm Spar & Tattered Cream-Teal Explorer Sail (py - 22 .. py + 16)!
  ctx.save();
  ctx.translate(px + 23, py + 14);
  ctx.rotate(-0.14);

  // Mainmast pole + Crow's nest barrel
  ctx.fillStyle = '#291508';
  ctx.fillRect(-2, -34, 4, 34);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(-1, -33, 2, 32);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(-4, -29, 8, 5);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(-3, -28, 6, 3);

  // Cross yardarm & tattered canvas sail
  ctx.fillStyle = '#291508';
  ctx.fillRect(-14, -22, 28, 2.5);
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.moveTo(-12, -20);
  ctx.lineTo(12, -20);
  ctx.lineTo(10, -8);
  ctx.lineTo(3, -12);
  ctx.lineTo(-2, -7);
  ctx.lineTo(-11, -10);
  ctx.closePath();
  ctx.fill();
  // Teal explorer stripe on sail
  ctx.fillStyle = '#0d9488';
  ctx.fillRect(-9, -17, 18, 3);
  // Fluttering crimson pennant flag at masthead
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(1, -34);
  ctx.lineTo(10, -32);
  ctx.lineTo(1, -29);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Tilted Aged Mahogany-Oak Galleon Hull, Bowsprit & Gunports (py + 7 .. py + 24)
  ctx.fillStyle = '#1f1007';
  ctx.beginPath();
  ctx.moveTo(px + 1, py + 11);  // High curved prow & bowsprit on West
  ctx.lineTo(px + 14, py + 13);
  ctx.lineTo(px + 34, py + 12);
  ctx.lineTo(px + 44, py + 7);  // Raised stern quarterdeck on East (beside 18, 54 boardwalk!)
  ctx.lineTo(px + 41, py + 23);
  ctx.lineTo(px + 8, py + 23);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#7c431e';
  ctx.beginPath();
  ctx.moveTo(px + 4, py + 12);
  ctx.lineTo(px + 14, py + 14);
  ctx.lineTo(px + 34, py + 13);
  ctx.lineTo(px + 42.5, py + 8.5);
  ctx.lineTo(px + 39.5, py + 21.5);
  ctx.lineTo(px + 9.5, py + 21.5);
  ctx.closePath();
  ctx.fill();

  // Golden hull trim rail, brass cannon/portholes & emerald sea-moss!
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 10, py + 14, 30, 1.5);
  for (const gx of [px + 15, px + 23, px + 31]) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(gx, py + 17, 3, 3);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(gx, py + 16.5, 3, 1);
  }
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(px + 11, py + 20, 7, 2);
  ctx.fillRect(px + 28, py + 20, 6, 2);
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(px + 7, py + 19, 3, 3); // Pink sea coral on prow!

  // Half-Open Glowing Golden Doubloon Treasure Chest nestled at Stern `(px + 35, py + 19)`!
  ctx.fillStyle = '#291508';
  ctx.fillRect(px + 35, py + 18, 9, 7);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 36, py + 19, 7, 5);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 36, py + 20, 7, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 38, py + 20, 2, 1);

  ctx.restore();
}

function drawBoulevardMedianIsland(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Mid-Town 2x2 (32x32px) Ornate Floral & Twin-Arm Antique Lantern Rond-Point Island!
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 18, 16, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dressed oval cream-limestone curb
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 16, 15, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8f5ec';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 15.5, 13.5, 12.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lush manicured emerald boxwood cushion + rainbow Floaroma blossoms!
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 15.5, 10.5, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 14.5, 8.5, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  for (const [fx, fy, col] of [
    [px + 9, py + 12, '#fb7185'],
    [px + 21, py + 12, '#fde047'],
    [px + 10, py + 18, '#38bdf8'],
    [px + 20, py + 18, '#f472b6'],
    [px + 15, py + 20, '#fef08a'],
  ] as const) {
    ctx.fillStyle = col;
    ctx.fillRect(fx, fy, 2.5, 2.5);
  }

  // Parisian / Lumiose Twin-Globe Wrought-Iron Boulevard Lamp in Center!
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 14.5, py + 2, 3, 14);
  ctx.fillRect(px + 9, py + 4, 14, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 14, py + 14, 4, 2);
  for (const gx of [px + 8, px + 21]) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(gx, py, 4, 5);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(gx + 0.5, py + 0.5, 3, 3.5);
  }
  ctx.restore();
}

function drawRouteGatehouseArch(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Grand 6x2 (96x32px) Pokémon Sinnoh/Unova Town Boundary Gatehouse Arch spanning X: 45..50, Y: 57..58!
  // Twin stone towers stand on (45, 57..58) & (50, 57..58) while the 4 center road lanes (46..49) stay 100% walkable!
  const w = 6 * TILE_SIZE; // 96px
  ctx.save();

  // Subtle overhead arch shadow across the cobblestone road
  ctx.fillStyle = 'rgba(15, 23, 42, 0.20)';
  ctx.fillRect(px + 16, py + 11, w - 32, 9);

  // Left & Right Dressed Limestone Gatehouse Towers (16px wide each at px+0..15 & px+80..95)
  for (const tx of [px, px + w - 16]) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.fillRect(tx + 1, py + 28, 15, 4);

    ctx.fillStyle = '#1b2234';
    ctx.fillRect(tx + 1, py + 2, 14, 28);
    ctx.fillStyle = '#e5dec9';
    ctx.fillRect(tx + 2, py + 3, 12, 25);
    ctx.fillStyle = '#cfc5ae';
    ctx.fillRect(tx + 2, py + 22, 12, 6);
    // Royal blue & gold vertical banner hanging on tower facade!
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(tx + 5, py + 10, 6, 11);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(tx + 5, py + 10, 6, 1.5);
    ctx.fillRect(tx + 7, py + 13, 2, 5);
    // Warm glowing gatehouse lantern
    ctx.fillStyle = '#fde047';
    ctx.fillRect(tx + 6, py + 22, 4, 3);
  }

  // Overhead Arched Steel-and-Timber Crossbeam & Pitched Cobalt-Slate Roof Canopy (py - 12 .. py + 8)!
  ctx.fillStyle = '#1b2234';
  ctx.beginPath();
  ctx.moveTo(px - 2, py + 4);
  ctx.lineTo(px + 10, py - 10);
  ctx.lineTo(px + w - 10, py - 10);
  ctx.lineTo(px + w + 2, py + 4);
  ctx.lineTo(px + w + 2, py + 8);
  ctx.lineTo(px - 2, py + 8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.moveTo(px, py + 3);
  ctx.lineTo(px + 11, py - 8.5);
  ctx.lineTo(px + w - 11, py - 8.5);
  ctx.lineTo(px + w, py + 3);
  ctx.closePath();
  ctx.fill();

  // Standing-seam slate roof ribs + golden ridge & cream fascia!
  ctx.fillStyle = '#3b82f6';
  for (let rx = px + 10; rx <= px + w - 14; rx += 8) {
    ctx.fillRect(rx, py - 6, 3, 8);
  }
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 11, py - 9, w - 22, 2);
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(px, py + 4, w, 2.5);

  // Center Pediment Crest with Iconic Red-and-White Poké-Emblem!
  const midX = px + w / 2;
  ctx.fillStyle = '#1b2234';
  ctx.beginPath();
  ctx.arc(midX, py - 1, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(midX, py - 1, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(midX, py - 1, 5.5, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(midX, py - 1, 5.5, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#1b2234';
  ctx.fillRect(midX - 5.5, py - 1.5, 11, 1.2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(midX - 1.5, py - 2.5, 3, 3);
  ctx.restore();
}

function drawCrystalArchBridgeOverlay(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 4x8 (64x128px) Monumental Stone Arch Bridge Side Shadow, Masonry Arches & 4 Corner Crystal Pylons!
  const bw = 4 * TILE_SIZE; // 64px (X: 46..49)
  const bh = 8 * TILE_SIZE; // 128px (Y: centBrY - 4 .. centBrY + 3)
  ctx.save();

  // 1. Cast Underwater Bridge Shadow & Stone Arch Pier Buttresses in the River on Left (px-10) & Right (px+bw)!
  ctx.fillStyle = 'rgba(8, 47, 73, 0.34)';
  ctx.fillRect(px - 8, py + 24, 8, bh - 48);
  ctx.fillRect(px + bw, py + 24, 9, bh - 48);

  // Submerged stone bridge cutwater piers & white river-foam collar at mid-river!
  for (const pierX of [px - 6, px + bw]) {
    ctx.fillStyle = 'rgba(240, 253, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(pierX + 3, py + bh / 2, 6, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.fillRect(pierX, py + bh / 2 - 10, 6, 20);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(pierX + 1, py + bh / 2 - 8, 4, 16);
  }

  // 2. Four Carved Limestone Corner Bridgehead Pylons with Glowing Cyan-Gold Crystal Orbs!
  const pylons = [
    [px - 1, py - 2],
    [px + bw - 7, py - 2],
    [px - 1, py + bh - 12],
    [px + bw - 7, py + bh - 12],
  ];
  for (const [qx, qy] of pylons) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(qx, qy, 8, 13);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(qx + 1, qy + 2, 6, 10);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(qx + 1, qy + 2, 6, 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(qx + 2, qy - 2, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(qx + 3, qy - 1, 2, 2);
  }
  ctx.restore();
}

function drawBoulevardCompassMedallion(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 4x4 (64x64px) Walkable Inlaid Limestone & Royal Gold Star-Compass Crossroads Medallion at (46..49, 81..84)!
  const cx = px + 32;
  const cy = py + 32;
  ctx.save();

  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath();
  ctx.arc(cx, cy, 17, 0, Math.PI * 2);
  ctx.fill();

  // 8-Point Golden Compass Star
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 19);
  ctx.lineTo(cx + 4, cy - 4);
  ctx.lineTo(cx + 19, cy);
  ctx.lineTo(cx + 4, cy + 4);
  ctx.lineTo(cx, cy + 19);
  ctx.lineTo(cx - 4, cy + 4);
  ctx.lineTo(cx - 19, cy);
  ctx.lineTo(cx - 4, cy - 4);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 1.5, cy - 1.5, 3, 3);
  ctx.restore();
}

function drawVillageStoneWell(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 2x2 (32x32px) Classic Pokémon HGSS / Slowpoke-Style Covered Stone Village Well with Oak Roof & Bucket!
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 25, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Circular Fieldstone Well Curb + Crystal Blue Spring Water Inside!
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 21, 12, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 5, py + 15, 22, 7);
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 15, 11, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 15.5, 8, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(px + 13, py + 14, 5, 2);

  // Twin Oak Support Posts, Winch Drum, Rope & Wooden Bucket!
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 6, py + 3, 3, 14);
  ctx.fillRect(px + 23, py + 3, 3, 14);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 8, py + 8, 16, 2);
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(px + 15.5, py + 9, 1, 5);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 14, py + 12, 4, 4);

  // Pitched Russet-Cedar Shingle Well Roof Canopy!
  ctx.fillStyle = '#291205';
  ctx.beginPath();
  ctx.moveTo(px + 2, py + 6);
  ctx.lineTo(px + 16, py - 5);
  ctx.lineTo(px + 30, py + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c2410c';
  ctx.beginPath();
  ctx.moveTo(px + 4, py + 5);
  ctx.lineTo(px + 16, py - 3.5);
  ctx.lineTo(px + 28, py + 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fdba74';
  ctx.fillRect(px + 14, py - 3, 4, 2);
  ctx.restore();
}

function drawHomesteadKitchenGarden(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 3x2 (48x32px) Twinleaf Homestead Kitchen Patch: Sunflora Sunflowers, Ripe Pumpkins & Green Cabbages!
  ctx.save();
  ctx.fillStyle = '#3b1d0a';
  ctx.fillRect(px + 1, py + 2, 46, 28);
  ctx.fillStyle = '#b4692c';
  ctx.fillRect(px + 2, py + 3, 44, 26);
  ctx.fillStyle = '#5c3315';
  ctx.fillRect(px + 4, py + 5, 40, 22);

  // Tilled garden soil rows
  for (const ry of [py + 9, py + 16, py + 22]) {
    ctx.fillStyle = '#3e210c';
    ctx.fillRect(px + 5, ry, 38, 2);
  }

  // Back Row: 4 Tall Golden Sunflowers facing the Sun!
  for (const sx of [px + 9, px + 19, px + 29, px + 39]) {
    ctx.fillStyle = '#15803d';
    ctx.fillRect(sx - 1, py + 1, 2, 10);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(sx - 3, py + 5, 2, 2);
    ctx.fillRect(sx + 1, py + 4, 2, 2);
    // Yellow sunflower petals + rich brown seed disk
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(sx, py, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(sx, py, 2.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Front Left: Plump Orange Homestead Pumpkins!
  for (const [kx, ky] of [[px + 10, py + 19], [px + 20, py + 20]] as const) {
    ctx.fillStyle = '#9a3412';
    ctx.beginPath();
    ctx.ellipse(kx, ky, 4.5, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.ellipse(kx, ky - 0.5, 3.8, 3.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(kx - 0.5, ky - 4.5, 1.5, 2);
  }

  // Front Right: Crisp Leafy Green Cabbages!
  for (const [cx, cy] of [[px + 31, py + 19], [px + 39, py + 20]] as const) {
    ctx.fillStyle = '#166534';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(cx - 0.5, cy - 0.5, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#bbf7d0';
    ctx.fillRect(cx - 1, cy - 1.5, 2, 2);
  }
  ctx.restore();
}

function drawBeachUmbrellaSet(ctx: CanvasRenderingContext2D, px: number, py: number, tileY: number) {
  // HGSS/Alola Tropical Striped Beach Parasol + Striped Beach Towel / Lounger!
  const themes = [
    { main: '#ef4444', alt: '#ffffff', towel: '#38bdf8' },
    { main: '#0284c7', alt: '#fef08a', towel: '#fb7185' },
    { main: '#ec4899', alt: '#fffbeb', towel: '#34d399' },
  ];
  const th = themes[Math.abs(tileY) % themes.length];
  ctx.save();

  // Striped beach towel & wooden lounger mat beside parasol
  ctx.fillStyle = 'rgba(120, 82, 32, 0.28)';
  ctx.fillRect(px + 8, py + 7, 13, 8);
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(px + 7, py + 6, 13, 8);
  ctx.fillStyle = th.towel;
  ctx.fillRect(px + 9, py + 6, 3, 8);
  ctx.fillRect(px + 15, py + 6, 3, 8);

  // Parasol shadow on golden sand
  ctx.fillStyle = 'rgba(30, 41, 59, 0.30)';
  ctx.beginPath();
  ctx.ellipse(px + 7, py + 13, 9, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tilted wooden umbrella pole
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 6, py + 2, 2, 11);

  // Octagonal 8-wedge striped beach umbrella canopy!
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(px + 7, py + 1, 10.5, 7.5, -0.1, 0, Math.PI * 2);
  ctx.fill();

  for (let w = 0; w < 6; w++) {
    const a0 = (w * Math.PI * 2) / 6;
    const a1 = ((w + 1) * Math.PI * 2) / 6;
    ctx.fillStyle = w % 2 === 0 ? th.main : th.alt;
    ctx.beginPath();
    ctx.moveTo(px + 7, py + 0.5);
    ctx.arc(px + 7, py + 1, 9.2, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 6, py - 1, 2, 2);
  ctx.restore();
}

function drawBeachSandcastle(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Cute Turreted Golden Pixel Sandcastle + Tiny Crimson Shell Flag & Blue Pail!
  ctx.save();
  ctx.fillStyle = 'rgba(146, 102, 42, 0.32)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 13, 7.5, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sandcastle walls & crenellated towers
  ctx.fillStyle = '#b4823e';
  ctx.fillRect(px + 2, py + 6, 11, 7);
  ctx.fillStyle = '#eab66a';
  ctx.fillRect(px + 3, py + 7, 9, 5.5);
  ctx.fillRect(px + 2, py + 4, 3, 4);
  ctx.fillRect(px + 10, py + 4, 3, 4);
  ctx.fillStyle = '#fde69e';
  ctx.fillRect(px + 5, py + 2, 5, 6);
  // Tiny arched sand doorway
  ctx.fillStyle = '#78501e';
  ctx.fillRect(px + 6.5, py + 9, 2.5, 3.5);
  // Tiny red flag on center turret!
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 7, py - 2, 1, 4);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(px + 8, py - 2, 3, 2);
  // Little sky-blue beach bucket beside castle
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(px + 13, py + 10, 3, 3);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(px + 13, py + 9.5, 3, 1);
  ctx.restore();
}

/**
 * 7x9 (112x144px) Sacred Alabaster-Marble & Gold Spear-Pillar Temple Platform (`X: 84..90, Y: 8..16`)
 * + 3x2 South Processional Steps (`85..87, 17..18`), featuring engraved Space-Time ley-lines and
 * the Grand Creation Mandala centered right on `(87, 12)`!
 */
function drawSpearPillarFloorDeck(ctx: CanvasRenderingContext2D, px: number, py: number) {
  const w = 7 * TILE_SIZE; // 112px
  const h = 9 * TILE_SIZE; // 144px
  ctx.save();

  // 1. Stepped 3D Temple Plinth Border & Chiseled Slate Shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
  ctx.fillRect(px - 2, py + 2, w + 4, h + 2);
  ctx.fillStyle = '#334155';
  ctx.fillRect(px - 1, py - 1, w + 2, h + 2);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px, py, w, h);

  // Dressed Sacred Alabaster Marble Tiles (16x16 grid with warm gold &pearl variations)
  for (let ty = 0; ty < 9; ty++) {
    for (let tx = 0; tx < 7; tx++) {
      const sx = px + tx * TILE_SIZE;
      const sy = py + ty * TILE_SIZE;
      const isAlt = (tx + ty) % 2 === 0;
      ctx.fillStyle = isAlt ? '#f1efe8' : '#e6e2d6';
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = '#faf9f5';
      ctx.fillRect(sx, sy, TILE_SIZE - 1, 1);
      ctx.fillRect(sx, sy, 1, TILE_SIZE - 1);
      ctx.fillStyle = '#c4bdb0';
      ctx.fillRect(sx, sy + 15, TILE_SIZE, 1);
      ctx.fillRect(sx + 15, sy, 1, TILE_SIZE);

      // Subtle weathered temple moss & ancient stone cracks near outer borders
      if ((tx === 0 || tx === 6) && (tx * 7 + ty * 11) % 3 === 0) {
        ctx.fillStyle = '#4d9c38';
        ctx.fillRect(sx + (tx === 0 ? 1 : 12), sy + 11, 3, 2);
      }
    }
  }

  // Gold Sinnoh Greek-Key Perimeter Inlay Border
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 3.5, py + 3.5, w - 7, h - 7);
  ctx.strokeStyle = '#fbbf24';
  ctx.strokeRect(px + 4.5, py + 4.5, w - 9, h - 9);

  // 2. South Ceremonial Processional Carpet & Marble Apron (`85..87, 17..18`)
  const apX = px + TILE_SIZE;
  const apY = py + h;
  const apW = 3 * TILE_SIZE;
  const apH = 2 * TILE_SIZE;
  ctx.fillStyle = '#334155';
  ctx.fillRect(apX - 1, apY, apW + 2, apH + 1);
  ctx.fillStyle = '#eae6da';
  ctx.fillRect(apX, apY, apW, apH);
  for (let row = 0; row < 2; row++) {
    ctx.fillStyle = '#c4bdb0';
    ctx.fillRect(apX, apY + row * TILE_SIZE + 15, apW, 1);
  }

  // Royal Celestial Indigo & Gold Runner linking Stairs -> Torii -> Central Mandala (87, 12)!
  const runX = px + 3 * TILE_SIZE + 2; // centered on X = 87!
  ctx.fillStyle = '#b45309';
  ctx.fillRect(runX - 1, py + 18, 14, h + apH - 18);
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(runX + 1, py + 18, 10, h + apH - 18);
  ctx.fillStyle = '#38bdf8';
  for (let ry = py + 24; ry < py + h + apH - 4; ry += 8) {
    ctx.fillRect(runX + 5, ry, 2, 3);
  }

  // 3. Engraved Golden Ley-Lines connecting Rayquaza (top), Dialga (west), and Palkia (east) to (87, 12)!
  const cx = px + 3 * TILE_SIZE + 8; // Exact center of tile X = 87!
  const cy = py + 4 * TILE_SIZE + 8; // Exact center of tile Y = 12!

  ctx.strokeStyle = 'rgba(217, 119, 6, 0.75)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx, py + 2 * TILE_SIZE + 8); // Rayquaza apex
  ctx.lineTo(cx, cy);
  ctx.moveTo(px + 1 * TILE_SIZE + 8, py + 5 * TILE_SIZE + 8); // Dialga west node
  ctx.lineTo(cx, cy);
  ctx.moveTo(px + 5 * TILE_SIZE + 8, py + 5 * TILE_SIZE + 8); // Palkia east node
  ctx.lineTo(cx, cy);
  ctx.stroke();

  // Elemental Sub-Sigils under Dialga (Cyan) & Palkia (Magenta) & Rayquaza (Emerald)
  const drawSubSigil = (sx: number, sy: number, ring: string, core: string) => {
    ctx.fillStyle = ring;
    ctx.beginPath();
    ctx.arc(sx, sy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(sx, sy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  };
  drawSubSigil(cx, py + 2 * TILE_SIZE + 8, '#059669', '#34d399');
  drawSubSigil(px + TILE_SIZE + 8, py + 5 * TILE_SIZE + 8, '#0284c7', '#38bdf8');
  drawSubSigil(px + 5 * TILE_SIZE + 8, py + 5 * TILE_SIZE + 8, '#c026d3', '#f472b6');

  // 4. Grand Space-Time Creation Mandala Seal at exact coordinate (87, 12)!
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(cx, cy, 17, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(cx, cy, 15.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(cx, cy, 13.5, 0, Math.PI * 2);
  ctx.fill();

  // 8-point golden celestial compass star inside (87, 12)
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const rOuter = i % 2 === 0 ? 13 : 9.5;
    ctx.strokeStyle = i % 2 === 0 ? '#fde047' : '#38bdf8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * rOuter, cy + Math.sin(ang) * rOuter);
    ctx.stroke();
  }

  // Tri-colored Space-Time-Sky inner core
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath();
  ctx.arc(cx - 2.5, cy + 1.5, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ec4899';
  ctx.beginPath();
  ctx.arc(cx + 2.5, cy + 1.5, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(cx, cy - 2.5, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 1.5, cy - 1.5, 3, 3);

  ctx.restore();
}

/**
 * 5x2 (80x32px base, rising 20px above) Monumental Spear-Pillar Tri-Orb Sky Altar Pavilion
 * enshrining Dialga's Adamant Orb, Rayquaza's Jade Sky Crest, and Palkia's Lustrous Orb!
 */
function drawSpearPillarAltar(ctx: CanvasRenderingContext2D, px: number, py: number) {
  const w = 5 * TILE_SIZE; // 80px
  ctx.save();

  // Soft grounded temple shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
  ctx.beginPath();
  ctx.ellipse(px + 40, py + 29, 39, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // 1. Two-Tier Stepped White-Marble Sanctuary Dais (py + 10 .. py + 30)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 2, py + 11, w - 4, 20);
  ctx.fillStyle = '#e2ded3';
  ctx.fillRect(px + 3, py + 12, w - 6, 18);
  ctx.fillStyle = '#faf8f2';
  ctx.fillRect(px + 3, py + 12, w - 6, 3);
  ctx.fillStyle = '#b8b0a0';
  ctx.fillRect(px + 3, py + 27, w - 6, 3);
  // Gold frieze band along dais
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 4, py + 16, w - 8, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 6, py + 16, w - 12, 1);

  // Central Carved Marble Altar Stairs descending at X = 87 (`px + 28 .. px + 52`)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 27, py + 18, 26, 14);
  for (let s = 0; s < 4; s++) {
    const sy = py + 19 + s * 3;
    ctx.fillStyle = '#faf8f2';
    ctx.fillRect(px + 28, sy, 24, 1);
    ctx.fillStyle = '#dcd5c7';
    ctx.fillRect(px + 28, sy + 1, 24, 1);
    ctx.fillStyle = '#8c8476';
    ctx.fillRect(px + 28, sy + 2, 24, 1);
  }

  // 2. Four Fluted Rear Portico Columns + Fractured Classical Sinnoh Pediment (`py - 18 .. py + 13`)
  for (const colX of [px + 6, px + 22, px + 52, px + 68]) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(colX, py - 12, 6, 25);
    ctx.fillStyle = '#f5f2ea';
    ctx.fillRect(colX + 1, py - 11, 2, 23);
    ctx.fillStyle = '#cfc8b8';
    ctx.fillRect(colX + 3, py - 11, 2, 23);
    // Gold Corinthian capital & base
    ctx.fillStyle = '#eab308';
    ctx.fillRect(colX - 1, py - 13, 8, 2);
    ctx.fillRect(colX - 1, py + 11, 8, 2);
  }

  // Sculpted Marble Architrave & Heroically Weathered Sky Pediment Crown
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 4, py - 17, w - 8, 5);
  ctx.fillStyle = '#f8f6f0';
  ctx.fillRect(px + 5, py - 16, w - 10, 3);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 6, py - 14, w - 12, 1);

  // Triangular Temple Pediment Crest over Center
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(px + 16, py - 17);
  ctx.lineTo(px + 40, py - 27);
  ctx.lineTo(px + 64, py - 17);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f1ede2';
  ctx.beginPath();
  ctx.moveTo(px + 19, py - 17);
  ctx.lineTo(px + 40, py - 25.5);
  ctx.lineTo(px + 61, py - 17);
  ctx.closePath();
  ctx.fill();

  // Golden Arceus/Sky Sunburst Crest inside Pediment
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 37, py - 23, 6, 5);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 38, py - 22, 4, 3);

  // Emerald alpine moss on weathered left architrave corner
  ctx.fillStyle = '#2e8b3c';
  ctx.fillRect(px + 5, py - 16, 7, 3);
  ctx.fillStyle = '#74d65c';
  ctx.fillRect(px + 6, py - 16, 4, 1);

  // 3. Three Sacred Legendary Orb Pedestals:
  //    Left = Adamant Orb (Dialga), Center = Jade Sky Crest (Rayquaza), Right = Lustrous Orb (Palkia)
  const drawOrbShrine = (ox: number, oy: number, rimCol: string, midCol: string, coreCol: string) => {
    // Golden chalice cradle
    ctx.fillStyle = '#78350f';
    ctx.fillRect(ox - 4, oy + 3, 8, 5);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(ox - 3, oy + 3, 6, 2);
    ctx.fillRect(ox - 2, oy + 5, 4, 2);
    // Glowing Relic Orb
    ctx.fillStyle = rimCol;
    ctx.beginPath();
    ctx.arc(ox, oy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = midCol;
    ctx.beginPath();
    ctx.arc(ox, oy, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = coreCol;
    ctx.fillRect(ox - 2, oy - 2, 2, 2);
  };

  drawOrbShrine(px + 15, py + 5, '#0c4a6e', '#38bdf8', '#e0f2fe'); // Adamant Orb (West)
  drawOrbShrine(px + 40, py + 1, '#064e3b', '#10b981', '#fef08a'); // Jade Dragon Orb (Center Apex)
  drawOrbShrine(px + 65, py + 5, '#701a75', '#f472b6', '#fce7f3'); // Lustrous Orb (East)

  ctx.restore();
}

/**
 * 1x1 base (rising 35px tall) Classical White Marble Fluted Corinthian Column (intact vs weathered Spear Pillar ruin).
 */
function drawSpearPillarColumn(ctx: CanvasRenderingContext2D, px: number, py: number, broken: boolean) {
  drawClassicalMarbleColumn(ctx, px, py, broken);
}

/**
 * Ancient Carved Stone Temple Fire Brazier replacing modern city streetlamps on Spear Pillar!
 */
function drawSpearTempleBrazier(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Carved marble & bronze tripod pedestal
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 3, py + 7, 10, 7);
  ctx.fillStyle = '#d6d0c2';
  ctx.fillRect(px + 4, py + 8, 8, 5);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 2, py + 2, 12, 6);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 3, py + 3, 10, 4);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(px + 3, py + 3, 10, 1);

  // Sacred golden-amber temple flame base (animated 60fps crown drawn in townLivingFx!)
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.arc(px + 8, py + 1, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(px + 8, py + 1, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * 5x4 (80x64px) Walkable Frosted Slate & Silver Dragon-Crest Courtyard (`X: 88..92, Y: 27..30`,
 * centered directly on `(90, 28)`!) + `2x1` stepping-stone spring bridge (`89..90, 31`).
 */
function drawGlacierSanctumFloor(ctx: CanvasRenderingContext2D, px: number, py: number) {
  const w = 5 * TILE_SIZE; // 80px
  const h = 4 * TILE_SIZE; // 64px
  ctx.save();

  // Outer chiseled blue-slate border & frost shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
  ctx.fillRect(px - 1, py + 1, w + 2, h + 2);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px - 1, py - 1, w + 2, h + 2);

  for (let ty = 0; ty < 4; ty++) {
    for (let tx = 0; tx < 5; tx++) {
      const sx = px + tx * TILE_SIZE;
      const sy = py + ty * TILE_SIZE;
      const isAlt = (tx + ty) % 2 === 0;
      ctx.fillStyle = isAlt ? '#dce7f2' : '#cfdce9';
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = '#f0f7ff';
      ctx.fillRect(sx, sy, TILE_SIZE - 1, 1);
      ctx.fillRect(sx, sy, 1, TILE_SIZE - 1);
      ctx.fillStyle = '#9db2c8';
      ctx.fillRect(sx, sy + 15, TILE_SIZE, 1);
      ctx.fillRect(sx + 15, sy, 1, TILE_SIZE);
    }
  }

  // Cyan-Gold Perimeter Inlay Frame
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 2.5, py + 2.5, w - 5, h - 5);

  // South 2x1 Stepping-Stone Conduit Apron at (89..90, 31) leading to Spring Spout
  const spX = px + TILE_SIZE;
  const spY = py + h;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(spX - 1, spY, 2 * TILE_SIZE + 2, TILE_SIZE + 1);
  ctx.fillStyle = '#d4e2f0';
  ctx.fillRect(spX, spY, 2 * TILE_SIZE, TILE_SIZE);
  // Crystal-clear water runnel channeled down the center (`X = 89.5..90.5`)!
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(px + 34, py + 28, 12, h - 28 + TILE_SIZE);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 36, py + 28, 8, h - 28 + TILE_SIZE);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(px + 39, py + 30, 2, h - 30 + TILE_SIZE);
  // Walkable carved stone slab bridge across the runnel at Y = 29 & Y = 31
  for (const brY of [py + 36, spY + 4]) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(px + 32, brY, 16, 8);
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(px + 33, brY + 1, 14, 6);
  }

  // Central Silver-Sapphire Dragon & Snowflake Medallion right on (90, 28)!
  const cx = px + 2 * TILE_SIZE + 8; // Exact center of X = 90
  const cy = py + 1 * TILE_SIZE + 8; // Exact center of Y = 28

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(cx, cy, 15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.arc(cx, cy, 13.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0c4a6e';
  ctx.beginPath();
  ctx.arc(cx, cy, 11.5, 0, Math.PI * 2);
  ctx.fill();

  // 6-Point Hexagonal Ice-Crystal Star + Golden Dragon Eye Core
  for (let k = 0; k < 6; k++) {
    const ang = (k * Math.PI) / 3;
    ctx.strokeStyle = k % 2 === 0 ? '#bae6fd' : '#fbbf24';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * 11, cy + Math.sin(ang) * 11);
    ctx.stroke();
  }
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(cx - 1.5, cy - 1.5, 3, 3);

  ctx.restore();
}

/**
 * 5x2 (80x32px solid base, rising 20px above into Y = 24) Two-Tier HGSS Dragon's Den &
 * Snowpoint Glacier Shrine Lodge (`X: 88..92, Y: 25..26`, doorway facing `(90, 28)`!).
 */
function drawDragonGlacierPavilion(ctx: CanvasRenderingContext2D, px: number, py: number) {
  const w = 5 * TILE_SIZE; // 80px
  ctx.save();

  // Grounded pavilion shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
  ctx.beginPath();
  ctx.ellipse(px + 40, py + 29, 39, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 1. Dressed Frost-Stone Foundation Plinth & Cedar Veranda (`py + 18 .. py + 31`)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 3, py + 20, w - 6, 11);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 4, py + 21, w - 8, 9);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 4, py + 21, w - 8, 2);

  // Stone Hearth Chimney on NE Roof Shoulder (`px + 60, py - 14`)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 59, py - 14, 8, 16);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 60, py - 13, 6, 14);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 59, py - 14, 8, 2);

  // 2. First-Floor Seasoned Cedar-Timber & Crimson Pillar Shrine Hall (`py + 5 .. py + 22`)
  ctx.fillStyle = '#291508';
  ctx.fillRect(px + 6, py + 5, w - 12, 17);
  ctx.fillStyle = '#f5efe4';
  ctx.fillRect(px + 7, py + 6, w - 14, 15);
  // Crimson-lacquered temple structural pillars
  ctx.fillStyle = '#991b1b';
  for (const colX of [px + 7, px + 26, px + 50, px + 69]) {
    ctx.fillRect(colX, py + 6, 4, 15);
  }

  // Warm Glowing Amber Shoji Lattice Windows on Left & Right Bays!
  for (const winX of [px + 13, px + 56]) {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(winX, py + 9, 11, 9);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(winX + 1, py + 10, 9, 7);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(winX + 2, py + 11, 3, 5);
    ctx.fillRect(winX + 6, py + 11, 3, 5);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(winX + 5, py + 10, 1, 7);
    ctx.fillRect(winX + 1, py + 13, 9, 1);
  }

  // Central Double Dragon-Sanctum Doorway & Carved Entrance Steps (`X = 90`, `px + 31..49`)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 31, py + 8, 18, 14);
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(px + 32, py + 9, 16, 13);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 33, py + 10, 6, 11);
  ctx.fillRect(px + 41, py + 10, 6, 11);
  // Gold ring knockers & central seam
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 37, py + 15, 2, 2);
  ctx.fillRect(px + 41, py + 15, 2, 2);

  // Carved front entrance steps at `py + 22..31`
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 29, py + 22, 22, 10);
  for (let s = 0; s < 3; s++) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(px + 30, py + 23 + s * 3, 20, 2);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px + 30, py + 25 + s * 3, 20, 1);
  }

  // 3. Sweeping Lower Tier Azure-Glacier Pagoda Roof (`py - 3 .. py + 8`)
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(px + 1, py + 7);
  ctx.lineTo(px + 10, py - 2);
  ctx.lineTo(px + w - 10, py - 2);
  ctx.lineTo(px + w - 1, py + 7);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0369a1';
  ctx.beginPath();
  ctx.moveTo(px + 3, py + 6);
  ctx.lineTo(px + 11, py - 1);
  ctx.lineTo(px + w - 11, py - 1);
  ctx.lineTo(px + w - 3, py + 6);
  ctx.closePath();
  ctx.fill();

  // Frost-glazed cyan roof ribs & snow-white eave trim
  ctx.fillStyle = '#38bdf8';
  for (let rx = px + 8; rx <= px + w - 10; rx += 8) {
    ctx.fillRect(rx, py + 1, 2, 5);
  }
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(px + 3, py + 5, w - 6, 1.5);

  // 4. Second-Tier Upper Belfry Chamber & Sweeping Dragon-Crest Crown Roof (`py - 18 .. py - 1`)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 22, py - 9, 36, 9);
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(px + 23, py - 8, 34, 7);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 35, py - 7, 10, 5); // Glowing upper sanctuary lantern window

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(px + 15, py - 7);
  ctx.lineTo(px + 40, py - 18);
  ctx.lineTo(px + 65, py - 7);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.moveTo(px + 18, py - 8);
  ctx.lineTo(px + 40, py - 16.5);
  ctx.lineTo(px + 62, py - 8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(px + 18, py - 8, 44, 1.5);

  // Twin Golden Dragon-Horn Shachihoko Roof Finials & Center Spire!
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 16, py - 10, 3, 3);
  ctx.fillRect(px + 61, py - 10, 3, 3);
  ctx.fillRect(px + 38, py - 21, 4, 5);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 39, py - 22, 2, 3);

  // Hanging Golden Wind-Bell above Main Doorway (`px + 39, py + 6`)
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(px + 38, py + 6, 4, 3);
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(px + 39, py + 6, 2, 2);

  ctx.restore();
}

/**
 * 1x1 Faceted Permafrost Cryo-Crystal & Stone Shrine Lantern (`88, 27` & `92, 27`).
 */
function drawGlacierCrystalLantern(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 6.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Carved slate stone base
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 3, py + 9, 10, 6);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 4, py + 10, 8, 4);

  // Faceted hexagonal cyan-sapphire Permafrost Crystal spire!
  ctx.fillStyle = '#0c4a6e';
  ctx.beginPath();
  ctx.moveTo(px + 8, py - 4);
  ctx.lineTo(px + 13, py + 3);
  ctx.lineTo(px + 12, py + 10);
  ctx.lineTo(px + 4, py + 10);
  ctx.lineTo(px + 3, py + 3);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(px + 8, py - 2.5);
  ctx.lineTo(px + 11.5, py + 3);
  ctx.lineTo(px + 10.5, py + 9);
  ctx.lineTo(px + 5.5, py + 9);
  ctx.lineTo(px + 4.5, py + 3);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(px + 6, py, 2, 7);
  ctx.restore();
}

/**
 * 2x1 (32x16px) Carved Stone Dragon-Head Glacier Spring Spout at `(89..90, 32)` pouring
 * crystal alpine springwater directly into the East Grotto Headwaters `(89..90, 33)`!
 */
function drawGlacierSpringSpout(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 2, py + 1, 28, 15);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 3, py + 2, 26, 13);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 3, py + 2, 26, 3);

  // Carved Dragon-Muzzle Stone Gargoyle Spout in Center
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 10, py, 12, 9);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(px + 11, py + 1, 10, 6);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(px + 12, py + 2, 2, 2); // Left golden dragon eye
  ctx.fillRect(px + 18, py + 2, 2, 2); // Right golden dragon eye

  // Gushing turquoise-white glacier water jet pouring south into (89..90, 33)!
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(px + 12, py + 7, 8, 9);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 13, py + 7, 6, 9);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 15, py + 8, 2, 8);
  ctx.fillRect(px + 11, py + 14, 10, 2);
  ctx.restore();
}

/**
 * 5x3 (80x48px) Walkable Quarry Flagstone Deck & Narrow-Gauge Iron Minecart Track
 * (`X: 73..77, Y: 16..18`), featuring a Rotating Brass Rail Turntable centered right on `(75, 17)`!
 */
function drawCrystalMineYard(ctx: CanvasRenderingContext2D, px: number, py: number) {
  const w = 5 * TILE_SIZE; // 80px
  const h = 3 * TILE_SIZE; // 48px
  ctx.save();

  // Recessed stone quarry floor border
  ctx.fillStyle = 'rgba(24, 16, 10, 0.24)';
  ctx.fillRect(px - 1, py + 1, w + 2, h + 2);
  ctx.fillStyle = '#3f342b';
  ctx.fillRect(px - 1, py - 1, w + 2, h + 2);

  for (let ty = 0; ty < 3; ty++) {
    for (let tx = 0; tx < 5; tx++) {
      const sx = px + tx * TILE_SIZE;
      const sy = py + ty * TILE_SIZE;
      const isAlt = (tx + ty) % 2 === 0;
      ctx.fillStyle = isAlt ? '#d6cec2' : '#c8bfb2';
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = '#e8e2d8';
      ctx.fillRect(sx, sy, TILE_SIZE - 1, 1);
      ctx.fillStyle = '#a3998b';
      ctx.fillRect(sx, sy + 15, TILE_SIZE, 1);
      ctx.fillRect(sx + 15, sy, 1, TILE_SIZE);
    }
  }

  const cx = px + 2 * TILE_SIZE + 8; // Exact center of X = 75!
  const cy = py + 1 * TILE_SIZE + 8; // Exact center of Y = 17!

  // 1. Wooden Rail Ties + Dual Steel Minecart Rails:
  //    North-South shaft track (from Portal 75,15 -> Turntable 75,17 -> South stop 75,18)
  for (let ry = py + 1; ry <= py + h - 6; ry += 4) {
    ctx.fillStyle = '#5c3415';
    ctx.fillRect(cx - 6, ry, 12, 2);
  }
  ctx.fillStyle = '#475569';
  ctx.fillRect(cx - 4, py, 1.5, h - 4);
  ctx.fillRect(cx + 2.5, py, 1.5, h - 4);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(cx - 3.5, py, 0.8, h - 4);
  ctx.fillRect(cx + 3, py, 0.8, h - 4);

  //    West spur track (from Turntable 75,17 -> Gem Minecart at 73,17!)
  for (let rx = px + 4; rx <= cx - 8; rx += 4) {
    ctx.fillStyle = '#5c3415';
    ctx.fillRect(rx, cy - 6, 2, 12);
  }
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 3, cy - 4, cx - px - 3, 1.5);
  ctx.fillRect(px + 3, cy + 2.5, cx - px - 3, 1.5);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 3, cy - 3.5, cx - px - 3, 0.8);
  ctx.fillRect(px + 3, cy + 3, cx - px - 3, 0.8);

  // 2. Riveted Iron & Brass Minecart Turntable right at (75, 17)!
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(cx, cy, 9.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
  ctx.fill();

  // Cross-rails & glowing amethyst-cyan compass core on turntable
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(cx - 6, cy - 2.5, 12, 1);
  ctx.fillRect(cx - 6, cy + 1.5, 12, 1);
  ctx.fillRect(cx - 2.5, cy - 6, 1, 12);
  ctx.fillRect(cx + 1.5, cy - 6, 1, 12);
  ctx.fillStyle = '#a855f7';
  ctx.fillRect(cx - 1.5, cy - 1.5, 3, 3);

  ctx.restore();
}

/**
 * 3x2 (48x32px) Timber-Braced Sinnoh Grand Underground Crystal Geode Mine Portal
 * carved directly into the rock cliff at `(74..76, 14..15)`.
 */
function drawCrystalMinePortal(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();

  // 1. Carved Stone Archway & Deep Subterranean Tunnel Mouth
  ctx.fillStyle = '#1c1209';
  ctx.fillRect(px + 6, py + 5, 36, 27);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 7, py + 6, 34, 25);
  ctx.fillStyle = '#090d16';
  ctx.fillRect(px + 11, py + 10, 26, 22);

  // Receding rail tracks vanishing into the dark tunnel!
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 20, py + 22, 1.5, 10);
  ctx.fillRect(px + 26.5, py + 22, 1.5, 10);

  // Glowing Subterranean Crystal Geode Clusters inside the cave walls!
  // Left amethyst cluster
  ctx.fillStyle = '#9333ea';
  ctx.fillRect(px + 13, py + 18, 4, 6);
  ctx.fillStyle = '#e879f9';
  ctx.fillRect(px + 14, py + 19, 2, 3);
  // Right emerald-cyan prism cluster
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(px + 31, py + 16, 4, 7);
  ctx.fillStyle = '#67e8f9';
  ctx.fillRect(px + 32, py + 17, 2, 4);
  // Deep background golden glint
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 23, py + 15, 2, 2);

  // 2. Heavy Seasoned Oak Mine-Timber Support Beams & Iron Corner Brackets
  ctx.fillStyle = '#291306';
  ctx.fillRect(px + 8, py + 7, 6, 25);   // Left timber post
  ctx.fillRect(px + 34, py + 7, 6, 25);  // Right timber post
  ctx.fillRect(px + 5, py + 4, 38, 6);   // Top heavy cross-lintel beam

  ctx.fillStyle = '#9a5824';
  ctx.fillRect(px + 9, py + 8, 4, 23);
  ctx.fillRect(px + 35, py + 8, 4, 23);
  ctx.fillStyle = '#b86d30';
  ctx.fillRect(px + 6, py + 5, 36, 4);
  ctx.fillStyle = '#e09550';
  ctx.fillRect(px + 6, py + 5, 36, 1);

  // Diagonal timber knee-braces + wrought-iron bolt plates
  ctx.fillStyle = '#783f16';
  ctx.fillRect(px + 14, py + 10, 4, 3);
  ctx.fillRect(px + 30, py + 10, 4, 3);
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 8, py + 9, 6, 2);
  ctx.fillRect(px + 34, py + 9, 6, 2);

  // 3. Hanging Brass Miner's Storm Lantern over Portal Center (`px + 24, py + 11`)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 23, py + 9, 2, 3);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 21, py + 11, 6, 5);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 22, py + 12, 4, 3);

  // Crystal outcrop sprouting atop the timber header
  ctx.fillStyle = '#7e22ce';
  ctx.beginPath();
  ctx.moveTo(px + 11, py - 1);
  ctx.lineTo(px + 15, py + 5);
  ctx.lineTo(px + 8, py + 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d8b4fe';
  ctx.fillRect(px + 10, py + 1, 2, 3);

  ctx.restore();
}

/**
 * 1x1 Riveted Iron Ore Minecart overflowing with Amethyst, Prism-Cyan & Gold Crystals (`73, 17`).
 */
function drawCrystalMinecart(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 7.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Flanged cast-iron rail wheels
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 3, py + 11, 4, 4);
  ctx.fillRect(px + 10, py + 11, 4, 4);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 4, py + 12, 2, 2);
  ctx.fillRect(px + 11, py + 12, 2, 2);

  // Heap of glittering raw gems & gold nuggets inside tub!
  ctx.fillStyle = '#9333ea';
  ctx.fillRect(px + 3, py + 1, 5, 5);
  ctx.fillStyle = '#e879f9';
  ctx.fillRect(px + 4, py + 2, 2, 2);
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(px + 8, py, 5, 6);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(px + 9, py + 1, 2, 3);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(px + 6, py + 2, 4, 4);

  // Trapezoidal riveted dark-steel minecart body
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 1, py + 4, 14, 8);
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 2, py + 5, 12, 6);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 2, py + 5, 12, 1.5);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 7, py + 6, 2, 5); // Center steel rib strap
  ctx.restore();
}

/**
 * 1x1 Geologist's Fossil & Geode Excavation Workbench (`77, 17`) with Helix Fossil & Pickaxe!
 */
function drawFossilWorkbench(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 7.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sturdy cedar workbench table
  ctx.fillStyle = '#291306';
  ctx.fillRect(px + 1, py + 5, 14, 9);
  ctx.fillStyle = '#b4692c';
  ctx.fillRect(px + 2, py + 6, 12, 4);
  ctx.fillStyle = '#dca064';
  ctx.fillRect(px + 2, py + 6, 12, 1.5);
  ctx.fillStyle = '#5c2d12';
  ctx.fillRect(px + 2, py + 10, 2, 4);
  ctx.fillRect(px + 12, py + 10, 2, 4);

  // Spiral Helix Fossil specimen on left!
  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.arc(px + 5.5, py + 4, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e7d5b8';
  ctx.beginPath();
  ctx.arc(px + 5.5, py + 4, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 5, py + 3.5, 1.5, 1.5);

  // Split Emerald-Cyan Geode & Brass Loupe on right!
  ctx.fillStyle = '#065f46';
  ctx.fillRect(px + 10, py + 2, 4, 4);
  ctx.fillStyle = '#34d399';
  ctx.fillRect(px + 11, py + 3, 2, 2);

  // Leaning iron pickaxe beside right leg
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 13, py + 7, 1.5, 7);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 11, py + 7, 4, 1.5);
  ctx.restore();
}

/**
 * 5x4 (80x64px) Walkable Pearl-Alabaster & Rose-Quartz Sakura Courtyard (`X: 81..85, Y: 59..62`)
 * + Dual-Wing Crimson/Azure Eon Soul-Dew Medallion centered right on `(83, 61)`!
 */
function drawEonSakuraCourtyard(ctx: CanvasRenderingContext2D, px: number, py: number) {
  const w = 5 * TILE_SIZE; // 80px
  const h = 4 * TILE_SIZE; // 64px
  ctx.save();

  ctx.fillStyle = 'rgba(30, 41, 59, 0.22)';
  ctx.fillRect(px - 1, py + 1, w + 2, h + 2);
  ctx.fillStyle = '#475569';
  ctx.fillRect(px - 1, py - 1, w + 2, h + 2);

  for (let ty = 0; ty < 4; ty++) {
    for (let tx = 0; tx < 5; tx++) {
      const sx = px + tx * TILE_SIZE;
      const sy = py + ty * TILE_SIZE;
      const isAlt = (tx + ty) % 2 === 0;
      ctx.fillStyle = isAlt ? '#faf5f7' : '#f3e8ee';
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx, sy, TILE_SIZE - 1, 1);
      ctx.fillRect(sx, sy, 1, TILE_SIZE - 1);
      ctx.fillStyle = '#d8c2ce';
      ctx.fillRect(sx, sy + 15, TILE_SIZE, 1);
      ctx.fillRect(sx + 15, sy, 1, TILE_SIZE);

      // Delicate fallen pink cherry-blossom petals on courtyard flagstones
      if ((tx * 5 + ty * 7) % 3 === 0) {
        ctx.fillStyle = '#f472b6';
        ctx.fillRect(sx + 4 + ((tx * 3) % 7), sy + 5 + ((ty * 5) % 6), 2, 1.5);
      }
    }
  }

  // South 2x1 stone alcove at (83..84, 63)
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 2 * TILE_SIZE - 1, py + h, 2 * TILE_SIZE + 2, TILE_SIZE + 1);
  ctx.fillStyle = '#f5ecf1';
  ctx.fillRect(px + 2 * TILE_SIZE, py + h, 2 * TILE_SIZE, TILE_SIZE);

  // Rose-Gold Inner Mosaic Trim
  ctx.strokeStyle = '#ec4899';
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 2.5, py + 2.5, w - 5, h - 5);

  // Central Eon Duo (Latias Crimson + Latios Cobalt) Soul-Dew Medallion right at (83, 61)!
  const cx = px + 2 * TILE_SIZE + 8; // Exact center of X = 83!
  const cy = py + 2 * TILE_SIZE + 8; // Exact center of Y = 61!

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(cx, cy, 15, 0, Math.PI * 2);
  ctx.fill();

  // Left half Crimson-Rose (Latias), Right half Cobalt-Azure (Latios)!
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(cx, cy, 13.5, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.fill();

  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.arc(cx, cy, 13.5, -Math.PI / 2, Math.PI / 2);
  ctx.fill();

  ctx.fillStyle = '#fff1f2';
  ctx.beginPath();
  ctx.arc(cx, cy, 10.5, 0, Math.PI * 2);
  ctx.fill();

  // Stylized Eon Jet-Wings & Cyan-Pink Soul Dew Tear at Center!
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(cx - 8, cy - 2, 6, 4);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(cx + 2, cy - 2, 6, 4);

  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath();
  ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f9a8d4';
  ctx.beginPath();
  ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 1, cy - 1.5, 2, 2);

  ctx.restore();
}

/**
 * 3x2 (48x32px base, rising 22px above) Alto Mare Marble Soul-Dew Rotunda & Elder Weeping Sakura
 * Canopy (`X: 82..84, Y: 57..58`), enshrining the levitating Soul Dew crystal!
 */
function drawEonSoulDewSanctuary(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();

  // Grounded island shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 28, 25, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // 1. Lush Ancient Sakura Blossom Boughs framing the back & sides of the marble rotunda!
  const blossomClusters: Array<[number, number, number, string]> = [
    [px + 6, py - 4, 11, '#ec4899'],
    [px + 42, py - 3, 11, '#ec4899'],
    [px + 14, py - 12, 12, '#f472b6'],
    [px + 34, py - 12, 12, '#f472b6'],
    [px + 24, py - 16, 13, '#f9a8d4'],
    [px + 8, py + 2, 8, '#fbcfe8'],
    [px + 40, py + 2, 8, '#fbcfe8'],
  ];
  for (const [bx, by, br, col] of blossomClusters) {
    ctx.fillStyle = '#831843';
    ctx.beginPath();
    ctx.arc(bx, by, br + 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Stepped White-Marble Circular Rotunda Plinth & Lotus Water Basin (`py + 16 .. py + 30`)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 5, py + 17, 38, 13);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 6, py + 18, 36, 11);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(px + 6, py + 26, 36, 3);
  // Front marble steps descending toward (83, 59..61)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 16, py + 22, 16, 9);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 17, py + 23, 14, 2);
  ctx.fillRect(px + 17, py + 27, 14, 2);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 17, py + 25, 14, 2);

  // Sacred Turquoise-Rose Fountain Basin inside the Rotunda
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(px + 15, py + 16, 18, 5);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(px + 16, py + 17, 16, 3);

  // 3. Four Slender Venetian Marble Columns supporting the Open Rose-Gold Filigree Dome
  for (const colX of [px + 8, px + 15, px + 29, px + 36]) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(colX, py + 1, 4, 17);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(colX + 1, py + 2, 2, 15);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(colX, py + 1, 4, 1.5);
  }

  // Open Classical Alto-Mare Dome Crown (`py - 11 .. py + 2`)
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(px + 24, py + 2, 17, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fdf2f8';
  ctx.beginPath();
  ctx.arc(px + 24, py + 1.5, 15.5, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Rose-gold dome ribs + Crimson (Latias) & Cobalt (Latios) Wing Finial Crest on top!
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 7, py + 0.5, 34, 2);
  ctx.fillRect(px + 23, py - 15, 2, 16);
  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(px + 18, py - 16, 5, 3); // Left Crimson Latias wing
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(px + 25, py - 16, 5, 3); // Right Cobalt Latios wing
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 22.5, py - 18, 3, 3);

  // 4. The Legendary SOUL DEW Gem hovering in the center of the Rotunda (`px + 24, py + 10`)!
  ctx.fillStyle = '#0c4a6e';
  ctx.beginPath();
  ctx.moveTo(px + 24, py + 4);
  ctx.lineTo(px + 28.5, py + 10);
  ctx.lineTo(px + 24, py + 15);
  ctx.lineTo(px + 19.5, py + 10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(px + 24, py + 5.5);
  ctx.lineTo(px + 27, py + 10);
  ctx.lineTo(px + 24, py + 13.5);
  ctx.lineTo(px + 21, py + 10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f9a8d4';
  ctx.fillRect(px + 23, py + 8, 2.5, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 22.5, py + 7, 2, 2);

  ctx.restore();
}

/**
 * 1x1 Japanese Yukimi-Dōrō Pink-Blossom Stone Lake Lantern (`81, 59` & `86, 59`).
 */
function drawSakuraStoneLantern(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 6.5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pedestal & lantern chamber
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 4, py + 9, 8, 6);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(px + 5, py + 10, 6, 4);

  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 4, py + 4, 8, 6);
  ctx.fillStyle = '#fdf2f8';
  ctx.fillRect(px + 5, py + 5, 6, 4);
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(px + 6, py + 6, 4, 2.5); // Warm rose-spirit flame

  // Curved pagoda umbrella cap dusted with pink sakura petals!
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(px + 1, py + 5);
  ctx.lineTo(px + 8, py);
  ctx.lineTo(px + 15, py + 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 3, py + 3, 10, 1.5);
  ctx.fillStyle = '#f9a8d4';
  ctx.fillRect(px + 7, py - 1, 2, 2);
  ctx.restore();
}

/**
 * 12x6 (192x96px) Sunny Clover Paddock & Warm Cobblestone Forecourt for Pokémon Day Care Ranch (`68..79, 79..84`),
 * featuring a carved Heart & Poké-Egg Medallion right on walkable `(73, 82)`!
 */
function drawDaycareRanchYard(ctx: CanvasRenderingContext2D, px: number, py: number) {
  const w = 12 * TILE_SIZE; // 192px
  const h = 6 * TILE_SIZE;  // 96px
  ctx.save();

  // Soft sunlit clover-meadow turf inside fenced west & east paddocks (`X: 68..79, Y: 79..84`)
  ctx.fillStyle = '#62bf46';
  ctx.fillRect(px + 4, py + 4, w - 8, h - 8);

  // Subtle alternating pasture strips & tiny white clover dots
  ctx.fillStyle = '#6ecc4f';
  for (let sy = py + 8; sy < py + h - 8; sy += 16) {
    ctx.fillRect(px + 8, sy, w - 16, 7);
  }
  for (let i = 0; i < 28; i++) {
    const cx = px + 12 + ((i * 37) % (w - 24));
    const cy = py + 12 + ((i * 23) % (h - 24));
    ctx.fillStyle = i % 3 === 0 ? '#fef9c3' : '#dcfce7';
    ctx.fillRect(cx, cy, 2, 2);
  }

  // Central Walkable Honey-Flagstone Forecourt (`X: 72..74 -> tx 4..6, Y: 81..84 -> ty 2..5`)
  const courtX = px + 4 * TILE_SIZE;
  const courtY = py + 2 * TILE_SIZE;
  const courtW = 3 * TILE_SIZE;
  const courtH = 4 * TILE_SIZE;
  ctx.fillStyle = '#785838';
  ctx.fillRect(courtX - 1, courtY - 1, courtW + 2, courtH + 2);

  for (let ty = 0; ty < 4; ty++) {
    for (let tx = 0; tx < 3; tx++) {
      const sx = courtX + tx * TILE_SIZE;
      const sy = courtY + ty * TILE_SIZE;
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#f3e5c8' : '#e7d4b0';
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = '#fbf4e4';
      ctx.fillRect(sx, sy, TILE_SIZE - 1, 1);
      ctx.fillStyle = '#c2a67a';
      ctx.fillRect(sx, sy + 15, TILE_SIZE, 1);
      ctx.fillRect(sx + 15, sy, 1, TILE_SIZE);
    }
  }

  // Stepping stones branching West to Egg Nest (`71, 81`) & East to Windpump (`75..76, 81`)
  for (const [stX, stY] of [
    [px + 3 * TILE_SIZE + 3, py + 2 * TILE_SIZE + 4],
    [px + 7 * TILE_SIZE + 3, py + 2 * TILE_SIZE + 4],
    [px + 8 * TILE_SIZE + 3, py + 3 * TILE_SIZE + 4],
  ]) {
    ctx.fillStyle = '#8c6b48';
    ctx.fillRect(stX - 1, stY - 1, 12, 9);
    ctx.fillStyle = '#efe0c2';
    ctx.fillRect(stX, stY, 10, 7);
  }

  // Carved Rose-Gold Heart & Egg Ranch Medallion centered on walkable `(73, 82)` (`tx=5, ty=3`)!
  const mx = px + 5 * TILE_SIZE + 8;
  const my = py + 3 * TILE_SIZE + 8;
  ctx.fillStyle = '#7c2d12';
  ctx.beginPath();
  ctx.arc(mx, my, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(mx, my, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.arc(mx, my, 6.5, 0, Math.PI * 2);
  ctx.fill();

  // Warm coral-pink Heart & Emerald Egg motif at center
  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(mx - 4, my - 3, 3, 3);
  ctx.fillRect(mx + 1, my - 3, 3, 3);
  ctx.fillRect(mx - 3, my, 6, 2);
  ctx.fillRect(mx - 1.5, my + 2, 3, 2);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(mx - 1, my - 1, 2, 2);

  ctx.restore();
}

/**
 * 4x2 (64x32px) Authentic HGSS Solaceon / Route 34 Pokémon Day Care Cottage (`71..74, 79..80`)
 * with Warm Honey-Thatch Gable Roof, Chimney, Flowerboxes & Hanging Poké-Egg Signboard!
 */
function drawDaycareCottage(ctx: CanvasRenderingContext2D, px: number, py: number) {
  const w = 4 * TILE_SIZE; // 64px
  const h = 2 * TILE_SIZE; // 32px
  ctx.save();

  // Ground shadow
  ctx.fillStyle = 'rgba(15, 23, 18, 0.34)';
  ctx.fillRect(px + 1, py + h - 3, w - 2, 6);

  // Brick hearth chimney on NE roof (`74.2, 78.3` — matches CHIMNEY_SPOTS smoke!)
  ctx.fillStyle = '#291509';
  ctx.fillRect(px + w - 15, py - 15, 10, 16);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + w - 14, py - 14, 8, 14);
  ctx.fillStyle = '#fed7aa';
  ctx.fillRect(px + w - 16, py - 15, 12, 2);

  // Half-timbered cream plaster & cedar beam walls (`py + 10 .. py + 30`)
  ctx.fillStyle = '#291509';
  ctx.fillRect(px + 2, py + 9, w - 4, 22);
  ctx.fillStyle = '#78716c';
  ctx.fillRect(px + 3, py + 26, w - 6, 4);
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(px + 3, py + 10, w - 6, 16);

  // Vertical Tudor oak timber framing posts
  ctx.fillStyle = '#78350f';
  for (const bx of [px + 3, px + 21, px + 41, px + w - 5]) {
    ctx.fillRect(bx, py + 10, 2, 16);
  }
  ctx.fillStyle = 'rgba(24, 12, 4, 0.22)';
  ctx.fillRect(px + 3, py + 10, w - 6, 3);

  // Lush Golden-Russet Layered Thatch / Cedar Shingle Roof (`py - 12 .. py + 11`)
  ctx.fillStyle = '#3b1806';
  ctx.beginPath();
  ctx.moveTo(px - 3, py + 11);
  ctx.lineTo(px + 10, py - 11);
  ctx.lineTo(px + w - 10, py - 11);
  ctx.lineTo(px + w + 3, py + 11);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.moveTo(px - 1, py + 10);
  ctx.lineTo(px + 11, py - 9);
  ctx.lineTo(px + w - 11, py - 9);
  ctx.lineTo(px + w + 1, py + 10);
  ctx.closePath();
  ctx.fill();

  // Sunlit thatch shingle ridges + mint-green cottage fascia trim
  ctx.fillStyle = '#f59e0b';
  for (let rx = px + 8; rx <= px + w - 10; rx += 6) {
    ctx.fillRect(rx, py - 6, 3, 15);
  }
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(px + 11, py - 10, w - 22, 2);
  ctx.fillStyle = '#34d399';
  ctx.fillRect(px - 1, py + 9, w + 2, 2);

  // Center Gable Dormer with Painted Spotted Poké-Egg Emblem!
  ctx.fillStyle = '#3b1806';
  ctx.beginPath();
  ctx.moveTo(px + 22, py + 9);
  ctx.lineTo(px + 32, py - 3);
  ctx.lineTo(px + 42, py + 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.moveTo(px + 24, py + 9);
  ctx.lineTo(px + 32, py - 1);
  ctx.lineTo(px + 40, py + 9);
  ctx.closePath();
  ctx.fill();
  // Cute Egg emblem on gable
  ctx.fillStyle = '#fefce8';
  ctx.beginPath();
  ctx.ellipse(px + 32, py + 5, 3, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#10b981';
  ctx.fillRect(px + 31, py + 3, 2, 2);
  ctx.fillRect(px + 30, py + 6, 1.5, 1.5);
  ctx.fillRect(px + 33, py + 5.5, 1.5, 1.5);

  // Arched Cedar Cottage Door (`px + 26..38`) + Stone Step + Warm Lantern
  ctx.fillStyle = '#291509';
  ctx.fillRect(px + 26, py + 15, 12, 15);
  ctx.fillStyle = '#9a5220';
  ctx.fillRect(px + 27, py + 16, 10, 14);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 29, py + 18, 6, 4);
  ctx.fillStyle = '#e7e5e4';
  ctx.fillRect(px + 25, py + 29, 14, 3);
  // Warm porch lantern
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(px + 40, py + 15, 3, 4);

  // Sunlit Cottage Windows with Blooming Flowerboxes
  for (const wx of [px + 7, px + 46]) {
    ctx.fillStyle = '#291509';
    ctx.fillRect(wx - 1, py + 14, 11, 9);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(wx, py + 15, 9, 7);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(wx + 4, py + 15, 1, 7);
    ctx.fillRect(wx - 1, py + 23, 11, 2);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(wx + 1, py + 21, 3, 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(wx + 6, py + 21, 3, 2);
  }

  ctx.restore();
}

/**
 * 1x1 Braided Golden Straw Incubator Nest cradling a Spotted Pokémon Mystery Egg (`69, 81`).
 */
function drawDaycareEggNest(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(24, 16, 6, 0.28)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 13, 7, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Braided golden straw nest rim
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 11.5, 7, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eab308';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 11, 6, 3.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a16207';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 11, 4.2, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Classic Cream-and-Emerald Spotted Pokémon Mystery Egg!
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 7.2, 4.6, 5.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fefce8';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 7.2, 3.6, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Iconic green Pokémon Egg spots + specular highlight
  ctx.fillStyle = '#10b981';
  ctx.fillRect(px + 6, py + 4, 2, 2);
  ctx.fillRect(px + 9, py + 7, 2, 2);
  ctx.fillRect(px + 5.5, py + 8, 2, 1.8);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 6.5, py + 3.2, 1.5, 1.5);
  ctx.restore();
}

/**
 * 2x1 (32x16px) Cedar Ranch Water Trough, Golden Hay Bale & Oran Berry Feed Bucket (`69..70, 83`).
 */
function drawDaycareTrough(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 12, 4, 0.28)';
  ctx.fillRect(px + 1, py + 12, 30, 4);

  // Left: Cedar spring-water trough (`px + 1..19`)
  ctx.fillStyle = '#291509';
  ctx.fillRect(px + 1, py + 5, 18, 9);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 2, py + 6, 16, 7);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 3, py + 7, 14, 4);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(px + 4, py + 8, 7, 1.5);

  // Right: Bound golden hay bale + Oran berry bucket (`px + 20..31`)
  ctx.fillStyle = '#713f12';
  ctx.fillRect(px + 20, py + 4, 10, 9);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 21, py + 5, 8, 7);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 23, py + 5, 1, 7);
  ctx.fillRect(px + 26, py + 5, 1, 7);
  ctx.restore();
}

/**
 * 1x1 Rustic Wooden Ranch Wind-Pump Tower (`78, 80`) — spinning rotor rendered at 60fps in townLivingFx.ts!
 */
function drawDaycareWindpump(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 6.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tapered cedar lattice tower (`py - 14 .. py + 14`)
  ctx.strokeStyle = '#3b1806';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(px + 3, py + 14);
  ctx.lineTo(px + 7, py - 14);
  ctx.moveTo(px + 13, py + 14);
  ctx.lineTo(px + 9, py - 14);
  ctx.stroke();

  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(px + 3.5, py + 14);
  ctx.lineTo(px + 7.2, py - 14);
  ctx.moveTo(px + 12.5, py + 14);
  ctx.lineTo(px + 8.8, py - 14);
  ctx.stroke();

  // Cross-braces & red tail-vane
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 4, py + 6, 8, 1.5);
  ctx.fillRect(px + 5, py - 2, 6, 1.5);
  ctx.fillRect(px + 6, py - 9, 4, 1.5);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(px + 10, py - 16, 5, 3);
  ctx.restore();
}

/**
 * 3x2 (48x32px) Open-Air Lakeside Cedar & Jade-Shingle Tea Gazebo (`69..71, 73..74`)
 * overlooking Mirror Lake & Sakura Island, complete with Matcha Tea Table & Dango Tray!
 */
function drawLakesideTeaGazebo(ctx: CanvasRenderingContext2D, px: number, py: number) {
  const w = 3 * TILE_SIZE; // 48px
  const h = 2 * TILE_SIZE; // 32px
  ctx.save();

  // Shadow & raised cedar tatami deck
  ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
  ctx.fillRect(px + 2, py + h - 3, w - 4, 6);
  ctx.fillStyle = '#291509';
  ctx.fillRect(px + 3, py + 19, w - 6, 12);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 4, py + 27, w - 8, 3);
  ctx.fillStyle = '#c27a3e';
  ctx.fillRect(px + 4, py + 20, w - 8, 7);

  // Red felt tea cushions + low Chabudai table with Matcha cups & Hanami Dango!
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(px + 9, py + 22, 6, 4);
  ctx.fillRect(px + 33, py + 22, 6, 4);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 17, py + 20, 14, 6);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 18, py + 21, 12, 4);
  // Green matcha teacups + tri-color dango plate
  ctx.fillStyle = '#86efac';
  ctx.fillRect(px + 19, py + 22, 2, 2);
  ctx.fillRect(px + 27, py + 22, 2, 2);
  ctx.fillStyle = '#f9a8d4';
  ctx.fillRect(px + 23, py + 22, 2, 2);

  // 4 Open-Air Vermilion-Cedar Corner Pillars
  for (const colX of [px + 6, px + 16, px + 30, px + 40]) {
    ctx.fillStyle = '#3b1106';
    ctx.fillRect(colX, py + 6, 3, 16);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(colX + 0.5, py + 6, 2, 16);
  }

  // Hanging warm paper Chochin lantern in center arch
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(px + 22, py + 8, 4, 5);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 23, py + 9, 2, 3);

  // Sweeping Hexagonal Jade-Teal Pagoda Roof + Golden Finial (`py - 10 .. py + 8`)
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(px - 2, py + 8);
  ctx.lineTo(px + 10, py - 7);
  ctx.lineTo(px + w - 10, py - 7);
  ctx.lineTo(px + w + 2, py + 8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0f766e';
  ctx.beginPath();
  ctx.moveTo(px, py + 7);
  ctx.lineTo(px + 11, py - 5.5);
  ctx.lineTo(px + w - 11, py - 5.5);
  ctx.lineTo(px + w, py + 7);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2dd4bf';
  for (let rx = px + 8; rx <= px + w - 10; rx += 6) {
    ctx.fillRect(rx, py - 3, 2, 9);
  }
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(px + 22, py - 10, 4, 4);
  ctx.fillRect(px, py + 6.5, w, 1.5);
  ctx.restore();
}

/**
 * 1x1 Lush HGSS Kurt's Fruit-Bearing Apricorn Tree + Woven Harvest Basket (`75, 88` & `79, 88`).
 */
function drawApricornTree(ctx: CanvasRenderingContext2D, px: number, py: number, isBlueGold: boolean) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 18, 0.32)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 8, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sturdy trunk
  ctx.fillStyle = '#3b1806';
  ctx.fillRect(px + 5, py + 7, 6, 8);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 6, py + 7, 4, 7);

  // Lush triple-lobed dark/emerald canopy (`py - 9 .. py + 9`)
  ctx.fillStyle = '#14532d';
  ctx.beginPath();
  ctx.arc(px + 8, py - 1, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.arc(px + 8, py - 2, 8.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.arc(px + 6.5, py - 4, 5, 0, Math.PI * 2);
  ctx.fill();

  // Ripe gleaming Apricorns hanging on branches + small wicker basket at base!
  const c1 = isBlueGold ? '#38bdf8' : '#f43f5e';
  const c2 = isBlueGold ? '#facc15' : '#fb923c';
  for (const [ax, ay, col] of [
    [px + 3, py - 2, c1],
    [px + 11, py - 4, c2],
    [px + 7, py + 2, c1],
    [px + 12, py + 1, c1],
    [px + 4, py - 6, c2],
  ] as const) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(ax - 0.5, ay - 0.5, 4, 4);
    ctx.fillStyle = col;
    ctx.fillRect(ax, ay, 3, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ax, ay, 1, 1);
  }

  // Tiny woven fruit basket beside trunk
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 11, py + 10, 5, 4);
  ctx.fillStyle = c1;
  ctx.fillRect(px + 12, py + 9, 3, 2);
  ctx.restore();
}

/**
 * 2x1 (32x16px) Twin Painted Wooden Combee Honeybee Hives & Golden Honey-Jar Crate (`76..77, 88`).
 */
function drawHoneyApiary(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 12, 4, 0.28)';
  ctx.fillRect(px + 1, py + 12, 30, 4);

  for (const [hx, roofCol] of [
    [px + 2, '#f59e0b'],
    [px + 15, '#10b981'],
  ] as const) {
    // Wooden stand & stacked Langstroth beehive boxes
    ctx.fillStyle = '#291509';
    ctx.fillRect(hx, py + 2, 11, 12);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(hx + 1, py + 3, 9, 10);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(hx + 1, py + 7, 9, 1);
    // Hive entrance slot + golden honey drip!
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(hx + 3, py + 10, 5, 2);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(hx + 7, py + 4, 2, 3);

    // Pitched cottage hive roof
    ctx.fillStyle = '#291509';
    ctx.beginPath();
    ctx.moveTo(hx - 1, py + 3);
    ctx.lineTo(hx + 5.5, py - 2);
    ctx.lineTo(hx + 12, py + 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = roofCol;
    ctx.beginPath();
    ctx.moveTo(hx + 0.5, py + 2.5);
    ctx.lineTo(hx + 5.5, py - 1);
    ctx.lineTo(hx + 10.5, py + 2.5);
    ctx.closePath();
    ctx.fill();
  }

  // Golden glass honey jar between the two hives
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 12, py + 9, 4, 5);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 12.5, py + 10, 3, 3.5);
  ctx.restore();
}

/**
 * Ground-Layer Imperial Carrara-Marble & Lapis-Lazuli Sanctuary Deck (`x: 25, y: 39`, covering `25..32, 39..46`),
 * framing the Sunken Infinity Pools, Empoleon Royal Throne Dais (`31..32, 39..40`), Arched Marble Bridges,
 * and the 3x3 Golden Poseidon Trident Medallion centered right on `(28, 43)`!
 */
function drawTridentSanctuaryDeck(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();

  const drawMarbleTile = (tx: number, ty: number, accent = false) => {
    const sx = px + tx * TILE_SIZE;
    const sy = py + ty * TILE_SIZE;
    ctx.fillStyle = accent ? '#dbeafe' : (tx + ty) % 2 === 0 ? '#f8fafc' : '#eef2f6';
    ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx, sy, TILE_SIZE - 1, 1);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(sx, sy + 15, TILE_SIZE, 1);
    ctx.fillRect(sx + 15, sy, 1, TILE_SIZE);
  };

  // 1. Royal Empoleon Throne Dais (`X: 31..32 -> tx 6..7, Y: 39..41 -> ty 0..2`)
  for (let ty = 0; ty <= 2; ty++) {
    for (let tx = 6; tx <= 7; tx++) {
      drawMarbleTile(tx, ty, ty <= 1);
    }
  }
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(px + 6 * TILE_SIZE + 2, py + 2, 32 - 4, 32 - 4);
  ctx.strokeStyle = '#f59e0b';
  ctx.strokeRect(px + 6 * TILE_SIZE + 4, py + 4, 32 - 8, 32 - 8);

  // 2. North Bridge (`28, 40..41 -> tx 3, ty 1..2`) & South Bridge (`28, 45 -> tx 3, ty 6`) + South Walk (`ty 7`)
  drawMarbleTile(3, 1, true);
  drawMarbleTile(3, 2, true);
  drawMarbleTile(3, 6, true);
  for (let tx = 1; tx <= 5; tx++) drawMarbleTile(tx, 7, false);
  drawMarbleTile(6, 6, false);
  drawMarbleTile(7, 6, false);

  // Carved marble bridge side-parapets over the North & South Infinity Pools
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 3 * TILE_SIZE, py + 1 * TILE_SIZE, 2, 32);
  ctx.fillRect(px + 3 * TILE_SIZE + 14, py + 1 * TILE_SIZE, 2, 32);
  ctx.fillRect(px + 3 * TILE_SIZE, py + 6 * TILE_SIZE, 2, 16);
  ctx.fillRect(px + 3 * TILE_SIZE + 14, py + 6 * TILE_SIZE, 2, 16);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 3 * TILE_SIZE + 0.5, py + 1 * TILE_SIZE + 2, 1, 28);
  ctx.fillRect(px + 3 * TILE_SIZE + 14.5, py + 1 * TILE_SIZE + 2, 1, 28);

  // 3. Central 5x3 Imperial Trident Island (`X: 26..30 -> tx 1..5, Y: 42..44 -> ty 3..5`)
  const islX = px + 1 * TILE_SIZE;
  const islY = py + 3 * TILE_SIZE;
  const islW = 5 * TILE_SIZE; // 80px
  const islH = 3 * TILE_SIZE; // 48px
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(islX - 1, islY - 1, islW + 2, islH + 2);
  for (let ty = 3; ty <= 5; ty++) {
    for (let tx = 1; tx <= 5; tx++) {
      drawMarbleTile(tx, ty, tx >= 2 && tx <= 4);
    }
  }
  // Golden Greek-key / Sinnoh royal border inset around the 5x3 island
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(islX + 2.5, islY + 2.5, islW - 5, islH - 5);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 1;
  ctx.strokeRect(islX + 5, islY + 5, islW - 10, islH - 10);

  // 4 Corner Brass & Sapphire Hydro-Geyser Nozzles on the Island!
  for (const [nx, ny] of [
    [islX + 10, islY + 9],
    [islX + islW - 10, islY + 9],
    [islX + 10, islY + islH - 9],
    [islX + islW - 10, islY + islH - 9],
  ]) {
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(nx, ny, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(nx, ny, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(nx - 1, ny - 1, 2, 2);
  }

  // 5. Centerpiece Golden Poseidon / Empoleon Trident Compass Mosaic right on `(28, 43)` (`tx=3, ty=4`)!
  const cx = px + 3 * TILE_SIZE + 8;
  const cy = py + 4 * TILE_SIZE + 8;

  // Deep lapis-lazuli & cyan concentric ocean rings
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(cx, cy, 16.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d4ed8';
  ctx.beginPath();
  ctx.arc(cx, cy, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath();
  ctx.arc(cx, cy, 10.5, 0, Math.PI * 2);
  ctx.fill();

  // Inlaid 3-Pronged Golden Trident Emblem inside the Medallion!
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(cx - 1, cy - 9, 2, 18);  // Central shaft & prong
  ctx.fillRect(cx - 6, cy - 2, 12, 2);  // Cross-guard bar
  ctx.fillRect(cx - 6, cy - 7, 2, 6);   // Left prong
  ctx.fillRect(cx + 4, cy - 7, 2, 6);   // Right prong
  // Prong barbs + Sapphire Crown Gem at center
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(cx - 2, cy - 10, 4, 2);
  ctx.fillRect(cx - 7, cy - 8, 4, 2);
  ctx.fillRect(cx + 3, cy - 8, 4, 2);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(cx - 1.5, cy - 1.5, 3, 3);

  ctx.restore();
}

/**
 * 5x2 (80x32px) Greco-Sinnoh Imperial Marble & Sapphire-Glass Aqueduct Palace (`26..30, 38..39`)
 * crowned with a towering Golden Empoleon Trident Dome & Twin Cascading Marble Water-Spouts!
 */
function drawTridentAqueductPalace(ctx: CanvasRenderingContext2D, px: number, py: number) {
  const w = 5 * TILE_SIZE; // 80px
  const h = 2 * TILE_SIZE; // 32px
  ctx.save();

  // Contact shadow onto pools & bridge
  ctx.fillStyle = 'rgba(12, 34, 62, 0.34)';
  ctx.fillRect(px + 1, py + h - 2, w - 2, 6);

  // 1. Stepped White Carrara Marble Podium & Azure Frieze (`py + 6 .. py + 31`)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 1, py + 5, w - 2, 26);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 2, py + 26, w - 4, 4);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 3, py + 6, w - 6, 20);
  // Royal cobalt-blue entablature band + gold trim
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(px + 2, py + 6, w - 4, 4);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 2, py + 9.5, w - 4, 1.5);

  // 2. Twin Lateral Aqueduct Arches (`x=27 -> px+16..32` & `x=29 -> px+48..64`) + Gushing Water Spouts!
  for (const ax of [px + 14, px + 50]) {
    // Deep sapphire stained-glass rose arch
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(ax, py + 12, 16, 14);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(ax + 1, py + 13, 14, 12);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(ax + 3, py + 14, 10, 6);
    // Carved marble Leviathan spout lip & gushing vertical turquoise cascade into Y=40 pool!
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(ax + 3, py + 21, 10, 4);
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(ax + 4, py + 23, 8, 10);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(ax + 5.5, py + 23, 5, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ax + 7, py + 24, 2, 9);
  }

  // 3. Central Sanctuary Portal (`x=28 -> px+32..48`) enshrining a Glowing Aqua-Sapphire Core!
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 33, py + 11, 14, 19);
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(px + 34, py + 12, 12, 17);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 36, py + 14, 8, 13);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(px + 38, py + 16, 4, 8);

  // 6 Fluted Marble Ionic Columns with Golden Capitals across the Facade
  for (const colX of [px + 5, px + 11, px + 30, px + 47, px + 66, px + 72]) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(colX, py + 10, 3, 17);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(colX + 0.5, py + 11, 2, 15);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(colX - 0.5, py + 10, 4, 2);
    ctx.fillRect(colX - 0.5, py + 25, 4, 2);
  }

  // 4. Ribbed Sapphire-Glass Rotunda Dome + Pediment + Towering 3-Pronged Golden Trident Spire (`py - 19 .. py + 6`)!
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(px + 40, py + 5, 20, Math.PI, 0);
  ctx.fill();

  const domeGrad = ctx.createLinearGradient(px + 22, py - 14, px + 58, py + 5);
  domeGrad.addColorStop(0, '#7dd3fc');
  domeGrad.addColorStop(0.45, '#0284c7');
  domeGrad.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.arc(px + 40, py + 5, 18.2, Math.PI, 0);
  ctx.fill();

  // Golden meridian ribs on the sapphire dome
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.1;
  for (const rx of [6, 12]) {
    ctx.beginPath();
    ctx.ellipse(px + 40, py + 5, rx, 18, 0, Math.PI, 0);
    ctx.stroke();
  }

  // Classical white-and-gold triangular marble pediment framing center portal
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(px + 25, py + 7);
  ctx.lineTo(px + 40, py - 3);
  ctx.lineTo(px + 55, py + 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(px + 27, py + 6.5);
  ctx.lineTo(px + 40, py - 1.5);
  ctx.lineTo(px + 53, py + 6.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 38, py + 2, 4, 3);

  // Lateral marble roof balustrades & golden acroteria finials
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(px + 3, py + 3, 20, 3);
  ctx.fillRect(px + 57, py + 3, 20, 3);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 4, py, 3, 4);
  ctx.fillRect(px + 73, py, 3, 4);

  // Towering Sovereign Golden Poseidon Trident Finial crowning the Dome (`px + 40, py - 21 .. py - 12`)!
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 38.5, py - 21, 3, 9);
  ctx.fillRect(px + 34, py - 16, 12, 2.5);
  ctx.fillRect(px + 34, py - 20, 2.5, 5);
  ctx.fillRect(px + 43.5, py - 20, 2.5, 5);

  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 39, py - 21, 2, 8.5);
  ctx.fillRect(px + 35, py - 15.5, 10, 1.5);
  ctx.fillRect(px + 34.5, py - 19.5, 1.5, 4.5);
  ctx.fillRect(px + 44, py - 19.5, 1.5, 4.5);

  ctx.restore();
}

/**
 * 3x2 (48x32px) Carved Marble Cliff-Edge Weir Sluice (`x=25`) & 2.5D Lateral Sea-Cliff Waterfall (`x=23..24, y=42..43`)
 * pouring crystal infinity-pool water right down the Western Sea-Cliff into the Beach Plunge Lagoon (`21..22, 42..43`)!
 */
function drawTridentCliffCascade(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();

  // 1. Wet Slate-Blue Cliff Cheeks along North (`py .. py + 4`) & South (`py + 27 .. py + 32`) of the Chute (`x=23..24`)
  ctx.fillStyle = '#111923';
  ctx.fillRect(px, py + 1, 34, 30);
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 1, py + 2, 32, 4);
  ctx.fillRect(px + 1, py + 26, 32, 4);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 2, py + 3, 30, 2);
  ctx.fillRect(px + 2, py + 27, 30, 2);

  // 2. Stepped Diagonal Westward-Tumbling Waterfall Chute (`px .. px + 34, py + 5 .. py + 26`)!
  const chuteGrad = ctx.createLinearGradient(px + 34, py + 8, px, py + 24);
  chuteGrad.addColorStop(0, '#0284c7');
  chuteGrad.addColorStop(0.45, '#38bdf8');
  chuteGrad.addColorStop(0.85, '#7dd3fc');
  chuteGrad.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = chuteGrad;
  ctx.fillRect(px - 2, py + 5, 36, 21);

  // Mid-cliff rock step shelf creating a double cascade break at `px + 15`!
  ctx.fillStyle = 'rgba(14, 116, 144, 0.55)';
  ctx.fillRect(px + 14, py + 5, 3, 21);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.fillRect(px + 12, py + 6, 3, 19);
  ctx.fillRect(px - 3, py + 6, 5, 19); // White plunge foam collar hitting beach pool at X=22!

  // Horizontal white water-ribbon streaks
  ctx.fillStyle = 'rgba(240, 253, 255, 0.78)';
  for (const ry of [py + 7, py + 12, py + 17, py + 22]) {
    ctx.fillRect(px + 1, ry, 31, 2);
  }

  // 3. Carved White-Marble & Gold Weir Sluice Archway on Plateau Rim (`x=25 -> px + 32..47`)!
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 31, py, 16, 6);
  ctx.fillRect(px + 31, py + 26, 16, 6);
  ctx.fillRect(px + 33, py + 5, 5, 22); // Marble weir bridge arch spanning the water!

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 32, py + 1, 14, 4);
  ctx.fillRect(px + 32, py + 27, 14, 4);
  ctx.fillRect(px + 34, py + 5, 3, 22);

  // Golden Trident Keystone on the Weir Arch
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 33, py + 14, 5, 4);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 34, py + 15, 3, 2);

  ctx.restore();
}

/**
 * 1x1 Fluted Marble & Bronze Pedestal Brazier burning with a Mystic Aqua-Sapphire Flame (`25,41`, `25,44`, `33,41`, `33,45`).
 */
function drawTridentAquaBrazier(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 6.5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Marble plinth & column
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 3, py + 8, 10, 7);
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(px + 4, py + 9, 8, 5);

  // Gilded bronze fire-bowl
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 2, py + 4, 12, 5);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 3, py + 5, 10, 3);

  // Mystic Cyan-Sapphire & White Flame!
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.moveTo(px + 4, py + 5);
  ctx.lineTo(px + 8, py - 3);
  ctx.lineTo(px + 12, py + 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(px + 5.5, py + 5);
  ctx.lineTo(px + 8, py - 1);
  ctx.lineTo(px + 10.5, py + 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(px + 7, py + 1, 2, 3);
  ctx.restore();
}

/**
 * 5x3 (80x48px) Woven Bamboo, Sun-Bleached Teak & Manila-Rope Over-Water Stilt Deck (`13..17, 61..63`),
 * featuring an inlaid Polynesian Sun-Starburst & Honu (Sea-Turtle) Shell Medallion centered right on `(15, 62)`!
 */
function drawAlolaAtollDeck(ctx: CanvasRenderingContext2D, px: number, py: number) {
  const w = 5 * TILE_SIZE; // 80px
  const h = 3 * TILE_SIZE; // 48px
  ctx.save();

  // Outer seasoned teak frame & rope-lashed corner pilings
  ctx.fillStyle = '#2b1406';
  ctx.fillRect(px + 1, py + 1, w - 2, h - 2);
  ctx.fillStyle = '#b4692c';
  ctx.fillRect(px + 2, py + 2, w - 4, h - 4);

  // Warm alternating honey-bamboo slats across the 5x3 over-water plaza
  for (let sy = py + 4; sy < py + h - 4; sy += 4) {
    ctx.fillStyle = ((sy - py) / 4) % 2 === 0 ? '#e6a963' : '#d6954b';
    ctx.fillRect(px + 4, sy, w - 8, 3);
    ctx.fillStyle = '#7c3f14';
    ctx.fillRect(px + 4, sy + 3, w - 8, 1);
  }

  // Seamless Open Bamboo Walk-Through Thresholds on West Bridge (`13, 62`), East Shore (`17, 62`) & North Gangplank (`14..15, 61`)!
  for (let sy = py + 19; sy <= py + 27; sy += 4) {
    ctx.fillStyle = '#e6a963';
    ctx.fillRect(px, sy, 5, 3);
    ctx.fillRect(px + w - 5, sy, 5, 3);
    ctx.fillStyle = '#7c3f14';
    ctx.fillRect(px, sy + 3, 5, 1);
    ctx.fillRect(px + w - 5, sy + 3, 5, 1);
  }
  ctx.fillStyle = '#f5c27a';
  ctx.fillRect(px + 25, py, 14, 4);

  // Rope-lashed bamboo gate-posts framing West & East entrances
  for (const [gx, gy] of [
    [px + 1, py + 15],
    [px + 1, py + 29],
    [px + w - 5, py + 15],
    [px + w - 5, py + 29],
  ]) {
    ctx.fillStyle = '#2b1406';
    ctx.fillRect(gx, gy, 4, 4);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(gx + 1, gy + 1, 2, 2);
  }

  // Braided golden Manila-rope corner lashings + turquoise shell border studs
  for (const [cxP, cyP] of [
    [px + 2, py + 2],
    [px + w - 7, py + 2],
    [px + 2, py + h - 7],
    [px + w - 7, py + h - 7],
  ]) {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(cxP, cyP, 5, 5);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(cxP + 1, cyP + 1, 3, 3);
  }

  // Polynesian Sun-Starburst & Turquoise Honu (Sea-Turtle) Inlay centered on `(15, 62)` (`tx=2, ty=1`)!
  const cx = px + 2 * TILE_SIZE + 8;
  const cy = py + 1 * TILE_SIZE + 8;

  // Dark koa-wood outer ring + coral-orange tribal sun rays
  ctx.fillStyle = '#3b1806';
  ctx.beginPath();
  ctx.arc(cx, cy, 14.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.arc(cx, cy, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(cx, cy, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0d9488';
  ctx.beginPath();
  ctx.arc(cx, cy, 8.2, 0, Math.PI * 2);
  ctx.fill();

  // 8 Golden Sun-Compass Points
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx - 1, cy - 13, 2, 3);
  ctx.fillRect(cx - 1, cy + 10, 2, 3);
  ctx.fillRect(cx - 13, cy - 1, 3, 2);
  ctx.fillRect(cx + 10, cy - 1, 3, 2);

  // Stylized Golden-Turquoise Sea-Turtle (Honu) Motif in Center!
  ctx.fillStyle = '#fde047';
  ctx.fillRect(cx - 3, cy - 3, 6, 6);    // Carapace shell
  ctx.fillRect(cx - 1, cy - 6, 2, 2.5);  // Head
  ctx.fillRect(cx - 6, cy - 3, 2.5, 2);  // Front-left flipper
  ctx.fillRect(cx + 3.5, cy - 3, 2.5, 2);// Front-right flipper
  ctx.fillRect(cx - 5, cy + 2, 2, 2);    // Rear-left flipper
  ctx.fillRect(cx + 3, cy + 2, 2, 2);    // Rear-right flipper
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(cx - 1.5, cy - 1.5, 3, 3);

  ctx.restore();
}

/**
 * 4x2 (64x32px) Over-Water Alolan Seafolk / Pacifidlog Stilt Longhouse (`13..16, 59..60`)
 * with Submerged Cedar Stilts, Soaring Pandanus-Thatch Saddleback Roof, Tribal Tapu Crest,
 * Hibiscus Garlands, Glass Fishing Floats & Tropical Surfboard!
 */
function drawAlolaStiltPavilion(ctx: CanvasRenderingContext2D, px: number, py: number) {
  const w = 4 * TILE_SIZE; // 64px
  ctx.save();

  // 1. Water cast shadow & 5 Submerged Cedar Stilt Pilings with White Lapping Foam!
  ctx.fillStyle = 'rgba(8, 45, 72, 0.36)';
  ctx.fillRect(px + 3, py + 20, w - 6, 12);

  for (const sx of [px + 6, px + 18, px + 31, px + 44, px + 55]) {
    ctx.fillStyle = 'rgba(240, 253, 255, 0.82)';
    ctx.fillRect(sx - 1, py + 29, 5, 2);
    ctx.fillStyle = '#2b1204';
    ctx.fillRect(sx, py + 21, 3, 10);
    ctx.fillStyle = '#9a5220';
    ctx.fillRect(sx + 0.5, py + 21, 2, 9);
  }

  // 2. Raised Bamboo & Teak Stilt Platform (`py + 19 .. py + 24`) + Center Steps down to Deck (`15, 61`)
  ctx.fillStyle = '#2b1204';
  ctx.fillRect(px + 2, py + 18, w - 4, 6);
  ctx.fillStyle = '#d98a3c';
  ctx.fillRect(px + 3, py + 19, w - 6, 4);
  ctx.fillStyle = '#f5c27a';
  ctx.fillRect(px + 25, py + 22, 14, 9); // Bamboo gangplank stairs onto (14..15, 61)!
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 25, py + 25, 14, 1);
  ctx.fillRect(px + 25, py + 28, 14, 1);

  // 3. Open-Air Woven Pandanus Pavilion Chamber, Warm Tiki Hearth & Surfboard (`py + 6 .. py + 19`)
  ctx.fillStyle = '#3b1806';
  ctx.fillRect(px + 7, py + 6, w - 14, 13);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 8, py + 7, w - 16, 11);
  // Glowing warm tiki lantern doorway in center
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 25, py + 8, 14, 11);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 27, py + 10, 10, 7);
  ctx.fillStyle = '#fb923c';
  ctx.fillRect(px + 29, py + 12, 6, 5);

  // Hanging Turquoise & Emerald Glass Fishing-Float Globes + Pink Hibiscus Lei Garland!
  for (const [gx, col] of [
    [px + 13, '#2dd4bf'],
    [px + 48, '#38bdf8'],
  ] as const) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(gx, py + 8, 4, 4);
    ctx.fillStyle = col;
    ctx.fillRect(gx + 0.5, py + 8.5, 3, 3);
  }
  for (let hx = px + 11; hx <= px + 51; hx += 8) {
    ctx.fillStyle = hx % 16 < 8 ? '#fb7185' : '#facc15';
    ctx.fillRect(hx, py + 6, 3, 2);
  }

  // Striped Alolan Mantine-Surf Board leaning against East Veranda Post (`px + 54..59`)!
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 54, py + 7, 5, 13);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 55, py + 8, 3, 11);
  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(px + 55, py + 12, 3, 3);

  // 4. Soaring Polynesian High-Peaked Golden Pandanus-Thatch Roof + Tapu Sun-Crest (`py - 15 .. py + 8`)!
  ctx.fillStyle = '#291205';
  ctx.beginPath();
  ctx.moveTo(px - 3, py + 8);
  ctx.lineTo(px + 9, py - 12);
  ctx.lineTo(px + w - 9, py - 12);
  ctx.lineTo(px + w + 3, py + 8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.moveTo(px - 1, py + 7);
  ctx.lineTo(px + 10, py - 10.5);
  ctx.lineTo(px + w - 10, py - 10.5);
  ctx.lineTo(px + w + 1, py + 7);
  ctx.closePath();
  ctx.fill();

  // Layered golden-straw thatch fringes
  ctx.fillStyle = '#f59e0b';
  for (let rx = px + 6; rx <= px + w - 8; rx += 5) {
    ctx.fillRect(rx, py - 8, 3, 14);
  }
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(px + 8, py - 12, w - 16, 2.5);
  // Crossed carved wooden Maihi roof horns at left/right ridge peaks!
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(px + 7, py - 14, 3, 3);
  ctx.fillRect(px + w - 10, py - 14, 3, 3);

  // Bold Center Front A-Frame Tribal Gable with Tapu Sun-Wave Emblem!
  ctx.fillStyle = '#291205';
  ctx.beginPath();
  ctx.moveTo(px + 19, py + 7);
  ctx.lineTo(px + 32, py - 14);
  ctx.lineTo(px + 45, py + 7);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(px + 21, py + 6.5);
  ctx.lineTo(px + 32, py - 11.5);
  ctx.lineTo(px + 43, py + 6.5);
  ctx.closePath();
  ctx.fill();

  // Turquoise & Gold Tapu Mask Crest on Gable
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 29, py - 5, 6, 8);
  ctx.fillStyle = '#2dd4bf';
  ctx.fillRect(px + 30, py - 3, 4, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 31, py - 8, 2, 3);

  ctx.restore();
}

/**
 * 1x1 Hand-Carved Volcanic Basalt & Koa-Wood Alolan Tapu Tiki Torch Totem (`12,61`, `18,61`, `18,63`).
 */
function drawTikiFlameTotem(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 20, 0.32)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 6.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Carved dark koa/basalt Tiki body (`py + 1 .. py + 14`)
  ctx.fillStyle = '#1c1008';
  ctx.fillRect(px + 3, py + 1, 10, 14);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 4, py + 2, 8, 12);

  // Glowing Turquoise Tapu Eyes + Grinning White Totem Teeth + Hibiscus Lei!
  ctx.fillStyle = '#2dd4bf';
  ctx.fillRect(px + 4.5, py + 4, 2.5, 2);
  ctx.fillRect(px + 9, py + 4, 2.5, 2);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(px + 5, py + 8, 6, 2);
  ctx.fillStyle = '#1c1008';
  ctx.fillRect(px + 7, py + 8, 1, 2);
  ctx.fillRect(px + 9, py + 8, 1, 2);
  // Pink-gold flower lei around base
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(px + 4, py + 11, 3, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 9, py + 11, 3, 2);

  // Flaming Tiki Brazier Crown (`py - 5 .. py + 2`)
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 2, py, 12, 2.5);
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.moveTo(px + 4, py);
  ctx.lineTo(px + 8, py - 6);
  ctx.lineTo(px + 12, py);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(px + 5.5, py);
  ctx.lineTo(px + 8, py - 4);
  ctx.lineTo(px + 10.5, py);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * 1x1 Colossal Fluted Giant Tridacna Sea-Clam enshrining an Iridescent Pink-Gold Pearl (`10, 62`).
 */
function drawGiantPearlClam(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  // White coral-reef foam ring in shallow water
  ctx.fillStyle = 'rgba(240, 253, 255, 0.78)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 12, 8.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Upper open fluted violet-cobalt shell valve (`py + 1 .. py + 9`)
  ctx.fillStyle = '#1e1b4b';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 5.5, 7.5, 5.2, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#7c3aed';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 5.8, 6.4, 4.2, 0, Math.PI, 0);
  ctx.fill();
  // Nacreous pink inner shell lining
  ctx.fillStyle = '#fbcfe8';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 7, 5.5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lower fluted shell valve (`py + 8 .. py + 14`)
  ctx.fillStyle = '#1e1b4b';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 9.5, 7.5, 4.2, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#6d28d9';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 9.2, 6.3, 3.2, 0, 0, Math.PI);
  ctx.fill();

  // Scalloped white shell ribs
  ctx.fillStyle = '#ddd6fe';
  for (const rx of [px + 4, px + 7.5, px + 11]) {
    ctx.fillRect(rx, py + 2.5, 1, 3);
    ctx.fillRect(rx, py + 9.5, 1, 2.5);
  }

  // Giant Gleaming Iridescent Pearl cradled in the center!
  ctx.fillStyle = '#be185d';
  ctx.beginPath();
  ctx.arc(px + 8, py + 6.5, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fdf2f8';
  ctx.beginPath();
  ctx.arc(px + 8, py + 6.5, 3.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 6.5, py + 5, 1.5, 1.5);
  ctx.restore();
}

/**
 * 1x1 Living Rainbow Brain-Coral, Staghorn Reef & Sea-Star Cluster in Crystal Shallows (`9,61`, `9,63`, `12,64`, `16,64`).
 */
function drawCoralReefCluster(ctx: CanvasRenderingContext2D, px: number, py: number, variant: number) {
  ctx.save();
  // Submerged turquoise reef shadow & soft water ripple
  ctx.fillStyle = 'rgba(20, 95, 135, 0.38)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 10.5, 6.2, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rose-Pink Brain-Coral dome
  ctx.fillStyle = '#881337';
  ctx.beginPath();
  ctx.arc(px + 6, py + 8.5, 3.6, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = variant % 2 === 0 ? '#fb7185' : '#f472b6';
  ctx.beginPath();
  ctx.arc(px + 6, py + 8.5, 2.8, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#ffe4e6';
  ctx.fillRect(px + 5, py + 6.5, 2, 1);

  // Branching Staghorn Coral + Tiny Starfish
  ctx.fillStyle = variant % 2 === 0 ? '#eab308' : '#0d9488';
  ctx.fillRect(px + 10, py + 5, 2, 5);
  ctx.fillRect(px + 9, py + 6, 4, 1.5);
  ctx.fillStyle = variant % 2 === 0 ? '#fef08a' : '#5eead4';
  ctx.fillRect(px + 10, py + 5, 1.5, 2);

  // Translucent shallow-water waterline gleam across reef base
  ctx.fillStyle = 'rgba(224, 248, 255, 0.65)';
  ctx.fillRect(px + 3, py + 9.5, 9, 1);
  ctx.restore();
}

/**
 * 12x3 (192x48px) Warm Rose-Travertine & Terracotta Botanical Parterre Deck (`50..61, 79..81`)
 * uniting the Royal Crystal Orangerie (`51..55, 77..78`) & Lotus Fountain (`58..59, 79..80`),
 * with a Gracidea Rose-Sun Medallion centered right on `(53, 80)`!
 */
function drawOrangerieParterreDeck(ctx: CanvasRenderingContext2D, px: number, py: number) {
  const w = 12 * TILE_SIZE; // 192px
  const h = 3 * TILE_SIZE;  // 48px
  ctx.save();

  // Warm terracotta-travertine curb & inlaid ivory flagstones
  ctx.fillStyle = '#573b26';
  ctx.fillRect(px - 1, py - 1, w + 2, h + 2);

  for (let ty = 0; ty < 3; ty++) {
    for (let tx = 0; tx < 12; tx++) {
      const sx = px + tx * TILE_SIZE;
      const sy = py + ty * TILE_SIZE;
      const isRoseCourt = tx >= 7 && tx <= 10;
      ctx.fillStyle = (tx + ty) % 2 === 0
        ? (isRoseCourt ? '#fdf2f8' : '#faf5eb')
        : (isRoseCourt ? '#fce7f3' : '#f0e5d1');
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx, sy, TILE_SIZE - 1, 1);
      ctx.fillStyle = '#cbb89d';
      ctx.fillRect(sx, sy + 15, TILE_SIZE, 1);
      ctx.fillRect(sx + 15, sy, 1, TILE_SIZE);
    }
  }

  // Emerald & Terracotta French Garden Border Trim + Connecting Runner between (53, 80) & Fountain (58.5, 80)
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(px + 2.5, py + 2.5, w - 5, h - 5);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 3 * TILE_SIZE + 8, py + 1 * TILE_SIZE + 6, 5.5 * TILE_SIZE, 4);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(px + 3 * TILE_SIZE + 8, py + 1 * TILE_SIZE + 7, 5.5 * TILE_SIZE, 2);

  // Gracidea Rose & Sunflora Gold Botanical Medallion right on `(53, 80)` (`tx=3, ty=1`)!
  const cx = px + 3 * TILE_SIZE + 8;
  const cy = py + 1 * TILE_SIZE + 8;
  ctx.fillStyle = '#14532d';
  ctx.beginPath();
  ctx.arc(cx, cy, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.arc(cx, cy, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fdf2f8';
  ctx.beginPath();
  ctx.arc(cx, cy, 9.5, 0, Math.PI * 2);
  ctx.fill();

  // 8-petal Gracidea crimson-pink blossom + golden sun core
  for (let p = 0; p < 8; p++) {
    const a = (p * Math.PI) / 4;
    ctx.fillStyle = p % 2 === 0 ? '#f43f5e' : '#fb7185';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 5.2, cy + Math.sin(a) * 5.2, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(cx, cy, 3.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * 2x2 (32x32px) Tiered White-Marble & Emerald-Jade Botanical Lotus Fountain (`58..59, 79..80`).
 */
function drawBotanicalLotusFountain(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 35, 28, 0.28)';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 18, 15, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Outer carved white-marble & jade octofoil basin
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(px + 16, py + 16, 14.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(px + 16, py + 16, 13, 0, Math.PI * 2);
  ctx.fill();

  // Sparkling turquoise spring water + floating lily pads
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath();
  ctx.arc(px + 16, py + 16, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7dd3fc';
  ctx.beginPath();
  ctx.arc(px + 16, py + 16, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(px + 8, py + 18, 3, 2);
  ctx.fillRect(px + 21, py + 13, 3, 2);

  // Sculpted Emerald-Jade & Pink-Lotus Center Pedestal Spout!
  ctx.fillStyle = '#065f46';
  ctx.beginPath();
  ctx.arc(px + 16, py + 15, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f472b6';
  ctx.beginPath();
  ctx.arc(px + 16, py + 14, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 15, py + 7, 2, 7);
  ctx.fillRect(px + 13, py + 9, 6, 2);
  ctx.restore();
}

/**
 * 1x1 Ornate Gilded Wrought-Iron & Glowing Dewdrop-Glass Botanical Lantern (`50,79`, `56,79`, `61,80`).
 */
function drawBotanicalGlassLantern(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 28, 20, 0.28)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 5.5, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Emerald-bronze pedestal & scrolled leaf stem
  ctx.fillStyle = '#14532d';
  ctx.fillRect(px + 5, py + 11, 6, 4);
  ctx.fillRect(px + 7, py + 2, 2, 10);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 6, py + 11, 4, 2);

  // Dewdrop golden-aqua glass globe + leaf finial
  ctx.fillStyle = '#065f46';
  ctx.beginPath();
  ctx.arc(px + 8, py, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(px + 8, py, 3.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 7, py - 2, 1.5, 1.5);
  ctx.restore();
}

/**
 * 7x4 (112x64px) Sunlit Sinnoh Alabaster & Star-Quartz Amphitheater Courtyard (`51..57, 85..88`),
 * framing the Wishing-Star Meteorite Core with a bright inlaid Star-Compass Sigil at `(54, 87)`!
 */
function drawMeteorCraterDeck(ctx: CanvasRenderingContext2D, px: number, py: number) {
  const w = 7 * TILE_SIZE; // 112px
  const h = 4 * TILE_SIZE; // 64px
  ctx.save();

  // Soft sunlit temple plinth shadow + dressed limestone curb
  ctx.fillStyle = 'rgba(51, 65, 85, 0.20)';
  ctx.fillRect(px - 1, py + 1, w + 3, h + 2);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px - 1, py - 1, w + 2, h + 2);
  ctx.fillStyle = '#f8f5ec';
  ctx.fillRect(px, py, w, h);

  // Sunlit Ivory-Marble & Pale Star-Quartz Checker Flagstones (cohesive with Pokémon Sinnoh/HGSS tiles!)
  for (let ty = 0; ty < 4; ty++) {
    for (let tx = 0; tx < 7; tx++) {
      const sx = px + tx * TILE_SIZE;
      const sy = py + ty * TILE_SIZE;
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#f6f2ea' : '#ebe6f2';
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx, sy, TILE_SIZE - 1, 1);
      ctx.fillRect(sx, sy, 1, TILE_SIZE - 1);
      ctx.fillStyle = '#c8c0d4';
      ctx.fillRect(sx, sy + 15, TILE_SIZE, 1);
      ctx.fillRect(sx + 15, sy, 1, TILE_SIZE);
    }
  }

  // Ceremonial Sunlit-Gold & Sky-Cerulean Inlaid Border Frame
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(px + 2.5, py + 2.5, w - 5, h - 5);
  ctx.strokeStyle = 'rgba(14, 165, 233, 0.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 4.5, py + 4.5, w - 9, h - 9);

  // Delicate golden-sky ley-line inlays connecting `(54, 87)` to obelisks & north meteorite basin
  const cx = px + 3 * TILE_SIZE + 8;
  const cy = py + 2 * TILE_SIZE + 8;
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.48)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - 28, cy);
  ctx.lineTo(cx + 28, cy);
  ctx.moveTo(cx, cy - 16);
  ctx.lineTo(cx, cy + 16);
  ctx.stroke();

  // Bright Alabaster & Rose-Sky Wishing-Star Medallion at `(54, 87)` (`tx=3, ty=2`)!
  ctx.fillStyle = '#fffdf8';
  ctx.beginPath();
  ctx.arc(cx, cy, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.strokeStyle = '#f43f5e';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, 9.5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.arc(cx, cy, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath();
  ctx.arc(cx, cy, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 1, cy - 1, 2, 2);

  // Four tiny golden cardinal star accents around medallion
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(cx - 1, cy - 12, 2, 2);
  ctx.fillRect(cx - 1, cy + 10, 2, 2);
  ctx.fillRect(cx - 12, cy - 1, 2, 2);
  ctx.fillRect(cx + 10, cy - 1, 2, 2);

  ctx.restore();
}

/**
 * 1x1 Carved Ivory-Marble Plinth & Faceted Ruby/Sapphire Crystal Obelisk (`51,85`, `57,85`, `52,88`, `56,88`).
 */
function drawCosmicPlasmaObelisk(ctx: CanvasRenderingContext2D, px: number, py: number, isCyan: boolean) {
  ctx.save();
  ctx.fillStyle = 'rgba(51, 65, 85, 0.24)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 6.2, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bright Carved Alabaster-Marble & Gold-Banded Temple Pedestal
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 3, py + 9, 10, 6);
  ctx.fillStyle = '#f8f5ec';
  ctx.fillRect(px + 4, py + 10, 8, 2);
  ctx.fillStyle = '#e2dac8';
  ctx.fillRect(px + 4, py + 12, 8, 2);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 3, py + 9, 10, 1);

  // Faceted Ruby-Rose / Sky-Sapphire Pokémon Crystal Prism
  ctx.fillStyle = isCyan ? '#0284c7' : '#be123c';
  ctx.beginPath();
  ctx.moveTo(px + 8, py - 4);
  ctx.lineTo(px + 13, py + 4);
  ctx.lineTo(px + 11, py + 10);
  ctx.lineTo(px + 5, py + 10);
  ctx.lineTo(px + 3, py + 4);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = isCyan ? '#38bdf8' : '#fb7185';
  ctx.beginPath();
  ctx.moveTo(px + 8, py - 2);
  ctx.lineTo(px + 11.5, py + 4);
  ctx.lineTo(px + 10, py + 9);
  ctx.lineTo(px + 6, py + 9);
  ctx.lineTo(px + 4.5, py + 4);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = isCyan ? '#bae6fd' : '#ffe4e6';
  ctx.fillRect(px + 6, py + 1, 2, 7);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 7, py + 1, 2, 4);
  ctx.restore();
}

function drawGlowShroomCluster(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(16, 185, 129, 0.24)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 11, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  for (const [mx, my, cw] of [[3, 6, 5], [9, 4, 6], [7, 9, 4]]) {
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(px + mx + 1, py + my + 3, 2, 4);
    ctx.fillStyle = '#0d9488';
    ctx.fillRect(px + mx - 1, py + my, cw + 2, 4);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(px + mx, py + my, cw, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + mx + 1, py + my + 1, 2, 1);
  }
  ctx.restore();
}

function drawSeasideBoathouse(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Authentic HGSS/BW Red-Gabled Coastal Cottage with Timber Deck, Life-Ring & Stepped Threshold (Reference 1!)
  const w = 64;
  const h = 64;
  ctx.save();

  // Ground shadow + side wooden fishing deck
  ctx.fillStyle = 'rgba(15, 25, 22, 0.36)';
  ctx.fillRect(px + 2, py + h - 3, w + 10, 7);
  ctx.fillStyle = '#291508';
  ctx.fillRect(px + w - 4, py + 43, 15, 19);
  for (let dx = 0; dx < 12; dx += 4) {
    ctx.fillStyle = '#b4692c';
    ctx.fillRect(px + w - 3 + dx, py + 44, 3, 17);
  }

  // Stone foundation + warm cream clapboard walls with crisp dark Pokémon outline
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(px + 2, py + 28, w - 4, h - 29);
  ctx.fillStyle = '#78716c';
  ctx.fillRect(px + 3, py + h - 7, w - 6, 5);
  ctx.fillStyle = '#fbf7ec';
  ctx.fillRect(px + 3, py + 29, w - 6, h - 36);
  // Cast shadow directly beneath overhanging roof eaves!
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.fillRect(px + 3, py + 32, w - 6, 4);
  ctx.fillStyle = '#e5dec9';
  for (let sy = py + 37; sy < py + h - 8; sy += 5) {
    ctx.fillRect(px + 4, sy, w - 8, 1);
  }

  // Bold HGSS Terracotta-Vermilion Ribbed Hip/Gable Roof (exact Reference 1 coastal house!)
  ctx.fillStyle = '#361006';
  ctx.beginPath();
  ctx.moveTo(px - 3, py + 30);
  ctx.lineTo(px + 10, py + 4);
  ctx.lineTo(px + w - 10, py + 4);
  ctx.lineTo(px + w + 3, py + 30);
  ctx.lineTo(px + w + 3, py + 33);
  ctx.lineTo(px - 3, py + 33);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e0522b';
  ctx.beginPath();
  ctx.moveTo(px - 1, py + 29);
  ctx.lineTo(px + 11, py + 6);
  ctx.lineTo(px + w - 11, py + 6);
  ctx.lineTo(px + w + 1, py + 29);
  ctx.closePath();
  ctx.fill();

  // Standing-seam roof ribs + sunlit top ridge + cream fascia eaves
  ctx.fillStyle = '#f47449';
  for (let rx = px + 8; rx <= px + w - 10; rx += 7) {
    ctx.fillRect(rx, py + 9, 3, 19);
  }
  ctx.fillStyle = '#ffedd5';
  ctx.fillRect(px + 11, py + 5, w - 22, 2);
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(px - 2, py + 29, w + 4, 3);

  // Door + Stepped stone threshold + Sky-blue DS windows + Life preserver ring!
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(px + 25, py + 40, 14, 21);
  ctx.fillStyle = '#9a5220';
  ctx.fillRect(px + 26, py + 41, 12, 19);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(px + 28, py + 43, 8, 6);
  ctx.fillStyle = '#f4f0e6';
  ctx.fillRect(px + 24, py + h - 3, 16, 3);

  for (const wx of [px + 8, px + 44]) {
    ctx.fillStyle = '#1b1f2b';
    ctx.fillRect(wx - 1, py + 37, 13, 11);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(wx, py + 38, 11, 9);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(wx + 1, py + 39, 9, 7);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(wx + 5, py + 39, 1, 7);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(wx - 1, py + 48, 13, 3);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(wx + 1, py + 46, 3, 2);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(wx + 7, py + 46, 3, 2);
  }

  // Red & white maritime life-ring beside door
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 20, py + 49, 4, 4);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(px + 20, py + 49, 2, 2);
  ctx.fillRect(px + 22, py + 51, 2, 2);
  ctx.restore();
}

function drawLakesideSakuraPavilion(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Authentic HGSS Ecruteak / Bellchime Japanese Tea Pavilion!
  const w = 64;
  const h = 64;
  ctx.save();
  ctx.fillStyle = 'rgba(15, 25, 20, 0.36)';
  ctx.fillRect(px + 3, py + h - 4, w - 2, 7);

  // Dressed granite foundation & tatami veranda deck
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(px + 3, py + 44, w - 6, 17);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 4, py + 49, w - 8, 11);
  ctx.fillStyle = '#c27a3e';
  ctx.fillRect(px + 4, py + 45, w - 8, 4);

  // Warm shoji screen sliding panels & vermilion lacquered columns!
  ctx.fillStyle = '#fef8e7';
  ctx.fillRect(px + 9, py + 24, w - 18, 21);
  ctx.fillStyle = '#b48a5a';
  for (let gx = px + 15; gx < px + w - 12; gx += 6) {
    ctx.fillRect(gx, py + 25, 1, 19);
  }
  ctx.fillRect(px + 9, py + 34, w - 18, 1);

  for (const colX of [px + 7, px + 22, px + 38, px + 53]) {
    ctx.fillStyle = '#450a0a';
    ctx.fillRect(colX, py + 23, 4, 23);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(colX + 1, py + 23, 2, 23);
  }

  // Sweeping Curved Slate-Tile Pagoda Roof with upturned eaves & golden ridge crest!
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(px - 4, py + 25);
  ctx.lineTo(px + 12, py + 6);
  ctx.lineTo(px + w - 12, py + 6);
  ctx.lineTo(px + w + 4, py + 25);
  ctx.lineTo(px + w + 2, py + 28);
  ctx.lineTo(px - 2, py + 28);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(px, py + 24);
  ctx.lineTo(px + 14, py + 8);
  ctx.lineTo(px + w - 14, py + 8);
  ctx.lineTo(px + w, py + 24);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#475569';
  for (let rx = px + 8; rx <= px + w - 10; rx += 6) {
    ctx.fillRect(rx, py + 11, 2, 12);
  }
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 13, py + 5, w - 26, 3);

  // Glowing red-and-gold paper chochin lanterns + stepped stone stairs
  for (const lx of [px + 14, px + 46]) {
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(lx, py + 27, 4, 6);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(lx + 1, py + 28, 2, 4);
  }
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(px + 24, py + 54, 16, 7);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 24, py + 57, 16, 1);
  ctx.restore();
}

function drawRouteRangerCabin(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Authentic HGSS/BW Woodland Log Cabin with Ribbed Russet Roof, Chimney & Stepped Porch!
  const w = 80;
  const h = 64;
  ctx.save();
  ctx.fillStyle = 'rgba(15, 28, 12, 0.38)';
  ctx.fillRect(px + 3, py + h - 3, w - 2, 7);

  // Stone chimney at (px + w - 17, py + 2) — matches townLivingFx smoke!
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(px + w - 18, py + 1, 12, 26);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + w - 17, py + 3, 10, 22);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + w - 19, py + 1, 14, 2);

  // Notched honey-cedar log walls + eave shadow
  ctx.fillStyle = '#291205';
  ctx.fillRect(px + 4, py + 28, w - 8, h - 29);
  for (let ly = py + 30; ly < py + h - 4; ly += 5) {
    ctx.fillStyle = '#8f5319';
    ctx.fillRect(px + 6, ly, w - 12, 4);
    ctx.fillStyle = '#b8702a';
    ctx.fillRect(px + 6, ly, w - 12, 1);
    ctx.fillStyle = '#e6b068';
    ctx.fillRect(px + 2, ly + 1, 4, 3);
    ctx.fillRect(px + w - 6, ly + 1, 4, 3);
  }
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.fillRect(px + 5, py + 31, w - 10, 3);

  // Ribbed Russet-Terracotta Hip Roof (Reference 2 woodland house roof!)
  ctx.fillStyle = '#361006';
  ctx.beginPath();
  ctx.moveTo(px, py + 30);
  ctx.lineTo(px + 14, py + 5);
  ctx.lineTo(px + w - 14, py + 5);
  ctx.lineTo(px + w, py + 30);
  ctx.lineTo(px + w, py + 32);
  ctx.lineTo(px, py + 32);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#c2461f';
  ctx.beginPath();
  ctx.moveTo(px + 2, py + 29);
  ctx.lineTo(px + 15, py + 7);
  ctx.lineTo(px + w - 15, py + 7);
  ctx.lineTo(px + w - 2, py + 29);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e06338';
  for (let rx = px + 10; rx <= px + w - 12; rx += 7) {
    ctx.fillRect(rx, py + 10, 3, 18);
  }
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(px + 2, py + 29, w - 4, 2);

  // Cabin door + stepped porch stone + warm glowing windows
  ctx.fillStyle = '#291205';
  ctx.fillRect(px + 33, py + 39, 14, 21);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 34, py + 40, 12, 19);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 36, py + 43, 8, 6);
  ctx.fillStyle = '#e5ded0';
  ctx.fillRect(px + 31, py + h - 3, 18, 3);

  for (const wx of [px + 12, px + 55]) {
    ctx.fillStyle = '#291205';
    ctx.fillRect(wx - 1, py + 37, 14, 11);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(wx, py + 38, 12, 9);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(wx + 5, py + 38, 2, 9);
    ctx.fillRect(wx - 1, py + 48, 14, 3);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(wx + 1, py + 46, 3, 2);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(wx + 8, py + 46, 3, 2);
  }
  ctx.restore();
}

function drawSeaStackRock(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Faceted Pokémon Coastal Granite Sea-Boulder with Stepped White Ocean Foam Ring
  ctx.save();
  // Stepped pixel white surf foam collar around boulder base
  ctx.fillStyle = 'rgba(224, 247, 255, 0.78)';
  ctx.fillRect(px - 2, py + 11, 20, 4);
  ctx.fillRect(px, py + 9, 16, 7);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 1, py + 12, 14, 2);

  // Dark craggy boulder silhouette
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 2, py + 4, 12, 9);
  ctx.fillRect(px + 4, py + 2, 8, 12);
  ctx.fillRect(px + 1, py + 7, 14, 6);

  // Wet lower slate & sunlit upper granite facets
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 2, py + 8, 12, 5);
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 3, py + 5, 10, 6);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 4, py + 3, 8, 5);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 5, py + 3, 6, 3);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 6, py + 3, 3, 2);

  // Crisp crack & coastal sea-moss tuft
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 9, py + 6, 1, 4);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(px + 4, py + 4, 3, 2);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(px + 4, py + 4, 2, 1);
  ctx.restore();
}

function drawWaterLilyPadCluster(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = '#146c32';
  ctx.beginPath();
  ctx.arc(px + 6, py + 7, 4.8, 0.35, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#34bf58';
  ctx.fillRect(px + 4, py + 5, 4, 3);

  ctx.fillStyle = '#146c32';
  ctx.beginPath();
  ctx.arc(px + 12, py + 12, 3.6, 0.2, Math.PI * 1.9);
  ctx.fill();
  ctx.fillStyle = '#2eb050';
  ctx.fillRect(px + 10, py + 10, 3, 2);

  ctx.fillStyle = '#f472b6';
  ctx.fillRect(px + 5, py + 4, 3, 3);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 6, py + 5, 1, 1);
  ctx.restore();
}

// ============================================================================
// PRIORITY-1 LANDMARK UPGRADES: DIGI-WORLD CYBER-RUNIC PLAZA, ARCADE NEON PLAZA,
// POKÉATHLON RANGER PARK & MIRROR LAKE SAKURA TEA BELVEDERE
// ============================================================================

function drawDigiSanctumDeck(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 10x7 Sunlit Sinnoh Alabaster-Marble & Sky-Gold Dimensional Gate Plaza (43..52, 90..96 -> 160x112px)
  const w = 10 * TILE_SIZE;
  const h = 7 * TILE_SIZE;
  ctx.save();

  // Soft sunlit temple plinth shadow + dressed sandstone-slate border & golden trim
  ctx.fillStyle = 'rgba(51, 65, 85, 0.18)';
  ctx.fillRect(px - 1, py + 1, w + 3, h + 2);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px, py, w, h);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 1, py + 1, w - 2, h - 2);
  ctx.fillStyle = '#f8f5ec';
  ctx.fillRect(px + 2, py + 2, w - 4, h - 4);

  // Sunlit Alabaster & Warm Cream-Limestone Checker Paving (matching Central Marble Boulevard!)
  for (let ty = 0; ty < 7; ty++) {
    for (let tx = 0; tx < 10; tx++) {
      const sx = px + tx * TILE_SIZE;
      const sy = py + ty * TILE_SIZE;
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#f6f2e7' : '#ebe4d3';
      ctx.fillRect(sx + 2, sy + 2, TILE_SIZE - 3, TILE_SIZE - 3);
      ctx.fillStyle = '#fffdf8';
      ctx.fillRect(sx + 2, sy + 2, TILE_SIZE - 4, 1);
      ctx.fillRect(sx + 2, sy + 2, 1, TILE_SIZE - 4);
      ctx.fillStyle = '#cfc5b0';
      ctx.fillRect(sx + 2, sy + TILE_SIZE - 2, TILE_SIZE - 3, 1);
      ctx.fillRect(sx + TILE_SIZE - 2, sy + 2, 1, TILE_SIZE - 3);
    }
  }

  // Open West (43, 93..94), East (52, 93..94), North Blvd (46..49, 90) & Cosmic NE Step (50..51, 90) thresholds
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(px, py + 3 * TILE_SIZE + 2, 3, 2 * TILE_SIZE - 4);
  ctx.fillRect(px + w - 3, py + 3 * TILE_SIZE + 2, 3, 2 * TILE_SIZE - 4);
  ctx.fillRect(px + 3 * TILE_SIZE + 2, py, 4 * TILE_SIZE - 4, 3);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 7 * TILE_SIZE + 2, py, 2 * TILE_SIZE - 4, 2);

  // Twin Carved Alabaster Guardian Daises: Giratina Sanctuary Dais (44..45, 91..92) & Eternatus Star Dais (50..51, 91..92)
  const drawGuardianDais = (
    dx: number,
    dy: number,
    rim: string,
    innerRim: string,
    softFill: string
  ) => {
    const cx = dx + TILE_SIZE;
    const cy = dy + TILE_SIZE;
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath();
    ctx.arc(cx, cy, 14.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = softFill;
    ctx.beginPath();
    ctx.arc(cx, cy, 12.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = rim;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = innerRim;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 7.2, 0, Math.PI * 2);
    ctx.stroke();

    // Crisp cardinal golden temple accents
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(cx - 1, cy - 14, 2, 2);
    ctx.fillRect(cx - 1, cy + 12, 2, 2);
    ctx.fillRect(cx - 14, cy - 1, 2, 2);
    ctx.fillRect(cx + 12, cy - 1, 2, 2);
  };
  drawGuardianDais(px + TILE_SIZE, py + TILE_SIZE, '#e11d48', '#f59e0b', 'rgba(251, 113, 133, 0.20)');
  drawGuardianDais(px + 7 * TILE_SIZE, py + TILE_SIZE, '#ec4899', '#0ea5e9', 'rgba(56, 189, 248, 0.22)');

  // Central 3-Tile Luminous Sky-Marble Processional Runner (47..49, 90..96 -> px + 64 .. px + 112)
  const runX = px + 4 * TILE_SIZE;
  const runW = 3 * TILE_SIZE;
  for (let ty = 0; ty < 7; ty++) {
    for (let tx = 0; tx < 3; tx++) {
      const sx = runX + tx * TILE_SIZE;
      const sy = py + ty * TILE_SIZE;
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#eef7ff' : '#dff0fe';
      ctx.fillRect(sx, sy + (ty === 0 ? 2 : 0), TILE_SIZE, TILE_SIZE - (ty === 0 || ty === 6 ? 2 : 0));
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx + 1, sy + (ty === 0 ? 2 : 0), TILE_SIZE - 2, 1);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(sx, sy + TILE_SIZE - 1, TILE_SIZE, 1);
    }
  }
  ctx.fillStyle = '#d97706';
  ctx.fillRect(runX, py + 2, 2, h - 4);
  ctx.fillRect(runX + runW - 2, py + 2, 2, h - 4);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(runX + 1, py + 2, 1, h - 4);
  ctx.fillRect(runX + runW - 2, py + 2, 1, h - 4);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(runX + 3, py + 3, 1, h - 6);
  ctx.fillRect(runX + runW - 4, py + 3, 1, h - 6);

  // Subtle inlaid cerulean-gold temple guide ticks feeding south into DIGI-GATE (47..49, 95..96)
  const rMid = runX + runW / 2;
  ctx.fillStyle = 'rgba(14, 165, 233, 0.55)';
  for (let ry = py + 8; ry < py + h - 28; ry += 10) {
    ctx.fillRect(runX + 6, ry, 7, 1.5);
    ctx.fillRect(runX + runW - 13, ry, 7, 1.5);
  }

  // Central Celestial Marble Crest / Compass Mandala at (48.5, 92.6)
  const mcY = py + 2.6 * TILE_SIZE;
  ctx.fillStyle = '#fffdf8';
  ctx.beginPath();
  ctx.arc(rMid, mcY, 15.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.arc(rMid, mcY, 12.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(rMid, mcY, 12.8, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(rMid, mcY, 8.5, 0, Math.PI * 2);
  ctx.stroke();

  // Golden 4-Point Crest Star + Sky-Diamond Heart
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(rMid - 6, mcY - 1, 12, 2);
  ctx.fillRect(rMid - 1, mcY - 6, 2, 12);
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(rMid - 2.5, mcY - 2.5, 5, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(rMid - 1, mcY - 1, 2, 2);

  // Horizontal golden ley-line channels linking Guardian Daises to Central Mandala
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 2 * TILE_SIZE + 14, py + 2 * TILE_SIZE - 0.5, 18, 3);
  ctx.fillRect(runX + runW, py + 2 * TILE_SIZE - 0.5, 18, 3);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 2 * TILE_SIZE + 14, py + 2 * TILE_SIZE + 0.5, 18, 1);
  ctx.fillRect(runX + runW, py + 2 * TILE_SIZE + 0.5, 18, 1);

  // Paired marble & sapphire threshold guide pilasters framing North Runner Entrance (46.5,90 & 50.5,90)
  for (const pilX of [runX - 7, runX + runW + 1]) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.fillRect(pilX + 2, py + 3, 6, 8);
    ctx.fillStyle = '#334155';
    ctx.fillRect(pilX, py, 6, 9);
    ctx.fillStyle = '#f8f5ec';
    ctx.fillRect(pilX + 1, py + 1, 4, 7);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(pilX, py, 6, 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(pilX + 2, py + 3, 2, 4);
  }
  ctx.restore();
}

function drawDigiCodePylon(ctx: CanvasRenderingContext2D, px: number, py: number, isSouthGate: boolean) {
  ctx.save();
  ctx.fillStyle = 'rgba(51, 65, 85, 0.24)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stepped White-Marble & Sunlit-Gold Temple Pedestal (matching Spear Pillar & Sinnoh columns!)
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 2, py + 9, 12, 6);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 3, py + 10, 10, 1.5);
  ctx.fillStyle = '#f8f5ec';
  ctx.fillRect(px + 3, py + 11.5, 10, 2.5);
  ctx.fillStyle = '#d6cebc';
  ctx.fillRect(px + 3, py + 13, 10, 1);

  // Fluted Alabaster-Marble Column Shaft with Luminous Rune Inlays
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 4, py - 7, 8, 17);
  ctx.fillStyle = '#f6f2e8';
  ctx.fillRect(px + 5, py - 6, 6, 15);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 5, py - 6, 2, 15);
  ctx.fillStyle = '#d6cebc';
  ctx.fillRect(px + 10, py - 6, 1, 15);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 4, py - 7, 8, 2);

  const glow = isSouthGate ? '#f59e0b' : '#0ea5e9';
  const glowBright = isSouthGate ? '#fef08a' : '#7dd3fc';
  ctx.fillStyle = glow;
  ctx.fillRect(px + 7, py - 4, 2, 3);
  ctx.fillRect(px + 7, py + 1, 2, 3);
  ctx.fillRect(px + 7, py + 6, 2, 2);
  ctx.fillStyle = glowBright;
  ctx.fillRect(px + 7, py - 3, 1, 2);
  ctx.fillRect(px + 7, py + 2, 1, 2);

  // Floating Faceted Sunlit Crystal Diamond above Marble Pylon
  ctx.fillStyle = isSouthGate ? 'rgba(251, 191, 36, 0.30)' : 'rgba(56, 189, 248, 0.30)';
  ctx.beginPath();
  ctx.arc(px + 8, py - 11, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = isSouthGate ? '#b45309' : '#0369a1';
  ctx.beginPath();
  ctx.moveTo(px + 8, py - 16);
  ctx.lineTo(px + 12, py - 11);
  ctx.lineTo(px + 8, py - 7);
  ctx.lineTo(px + 4, py - 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = glow;
  ctx.fillRect(px + 7, py - 14, 2, 6);
  ctx.fillRect(px + 6, py - 12, 4, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 7, py - 13, 1, 2);
  ctx.restore();
}

function drawArcadeNeonPlaza(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // U-shaped Sunlit Goldenrod/Celadon Game Corner Promenade & Grand VIP Forecourt (21..33, 90..97)
  // Skips 23..30, 90..95 so renderPokemonGameCornerArcade (23..30, 89..95) stands cleanly intact!
  ctx.save();

  // Soft sunlit ground drop-shadow along outer southern & eastern edges
  ctx.fillStyle = 'rgba(51, 65, 85, 0.16)';
  ctx.fillRect(px, py + 8 * TILE_SIZE, 13 * TILE_SIZE + 2, 2);
  ctx.fillRect(px + 13 * TILE_SIZE, py + 1, 2, 8 * TILE_SIZE + 1);

  for (let dy = 0; dy < 8; dy++) {
    for (let dx = 0; dx < 13; dx++) {
      if (dx >= 2 && dx <= 9 && dy <= 5) continue;
      const sx = px + dx * TILE_SIZE;
      const sy = py + dy * TILE_SIZE;
      const isEdge =
        dx === 0 ||
        dx === 12 ||
        dy === 7 ||
        (dy === 0 && (dx <= 1 || dx >= 10));

      // Crisp limestone mortar frame + bright Warm Cream & Pastel-Lavender Marble Flagstones
      ctx.fillStyle = isEdge ? '#94a3b8' : '#d6cbe0';
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = (dx + dy) % 2 === 0 ? '#faf6ee' : '#f1eaf8';
      ctx.fillRect(sx + 1, sy + 1, TILE_SIZE - 2, TILE_SIZE - 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx + 1, sy + 1, TILE_SIZE - 2, 1);
      ctx.fillRect(sx + 1, sy + 1, 1, TILE_SIZE - 2);

      if (isEdge) {
        // Cheerful Pokémon Game Corner Festival Border Tiles (Coral-Rose, Sky-Aqua & Sunlit Gold)
        ctx.fillStyle = (dx + dy) % 2 === 0 ? '#f472b6' : '#38bdf8';
        if (dx === 0) ctx.fillRect(sx + 1, sy + 2, 2, TILE_SIZE - 4);
        if (dx === 12) ctx.fillRect(sx + TILE_SIZE - 3, sy + 2, 2, TILE_SIZE - 4);
        if (dy === 7) ctx.fillRect(sx + 2, sy + TILE_SIZE - 3, TILE_SIZE - 4, 2);
        if (dy === 0 && (dx <= 1 || dx >= 10)) ctx.fillRect(sx + 2, sy + 1, TILE_SIZE - 4, 2);
      } else if ((dx * 3 + dy * 5) % 4 === 0) {
        // Delicate inlaid golden star-coin accent in marble tiles
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(sx + 7, sy + 7, 2, 2);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(sx + 7, sy + 7, 1, 1);
      }
    }
  }

  // Grand Goldenrod Star-Burst VIP Red Carpet in front of Arcade Doors (x = 25..28, y = 96..97 -> dx = 4..7, dy = 6..7)
  const carpX = px + 4 * TILE_SIZE + 4;
  const carpY = py + 6 * TILE_SIZE;
  const carpW = 4 * TILE_SIZE - 8;
  const carpH = 2 * TILE_SIZE - 3;
  ctx.fillStyle = '#92400e';
  ctx.fillRect(carpX - 2, carpY, carpW + 4, carpH);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(carpX - 1, carpY, carpW + 2, carpH - 1);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(carpX + 1, carpY, carpW - 2, carpH - 3);
  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(carpX + 2, carpY + 1, carpW - 4, 2);

  // Golden Game-Star Medallion on VIP Carpet Center (26.5..27, 96.5)
  const stX = carpX + carpW / 2;
  const stY = carpY + 14;
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(stX, stY, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9333ea';
  ctx.beginPath();
  ctx.arc(stX, stY, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(stX - 4, stY - 1, 8, 2);
  ctx.fillRect(stX - 1, stY - 4, 2, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(stX - 1, stY - 1, 2, 2);
  ctx.restore();
}

function drawArcadePrizeBooth(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 2x2 Bright Goldenrod Game Corner Prize Exchange Booth (31..32, 91..92 -> 32x32px)
  ctx.save();
  ctx.fillStyle = 'rgba(51, 65, 85, 0.22)';
  ctx.fillRect(px + 1, py + 27, 30, 5);

  // Cream-Porcelain & Pastel-Lavender Booth Counter Cabinet
  ctx.fillStyle = '#5b21b6';
  ctx.fillRect(px + 1, py + 10, 30, 20);
  ctx.fillStyle = '#faf5ff';
  ctx.fillRect(px + 2, py + 11, 28, 18);
  ctx.fillStyle = '#c084fc';
  ctx.fillRect(px + 2, py + 22, 28, 7);
  ctx.fillStyle = '#a855f7';
  ctx.fillRect(px + 2, py + 27, 28, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 1, py + 19, 30, 3);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 2, py + 19, 28, 1);

  // Bright Sky-Glass Display Showcase with Porygon Plush (pink/cyan) & Master Ball!
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(px + 4, py + 11, 24, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 5, py + 11, 4, 2);
  // Pink-cyan Porygon prize plush
  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(px + 7, py + 13, 5, 5);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 9, py + 15, 4, 3);
  // Master Ball & Gold Coin stack
  ctx.fillStyle = '#9333ea';
  ctx.fillRect(px + 17, py + 13, 5, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 17, py + 16, 5, 2);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 24, py + 13, 2, 5);

  // Striped Rose-Pink & Sunny-Gold Carnival Awning Roof + Star Crest
  ctx.fillStyle = '#6b21a8';
  ctx.fillRect(px, py + 1, 32, 10);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#f43f5e' : '#fde047';
    ctx.fillRect(px + 1 + i * 5, py + 2, 5, 8);
  }
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(px + 16, py + 2, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9333ea';
  ctx.fillRect(px + 15, py + 1, 2, 2);
  ctx.restore();
}

function drawArcadeGachapon(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 1x2 Twin Bright Poké-Capsule Machines (21, 92..93 -> 16x32px)
  ctx.save();
  for (let m = 0; m < 2; m++) {
    const my = py + m * 15;
    ctx.fillStyle = 'rgba(51, 65, 85, 0.20)';
    ctx.fillRect(px + 2, my + 14, 12, 3);
    ctx.fillStyle = '#475569';
    ctx.fillRect(px + 2, my + 1, 12, 15);
    ctx.fillStyle = m === 0 ? '#f472b6' : '#38bdf8';
    ctx.fillRect(px + 3, my + 8, 10, 7);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + 3, my + 8, 2, 7);
    // Clear sky-glass globe with colorful capsules
    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect(px + 3, my + 2, 10, 6);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(px + 4, my + 5, 3, 2);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(px + 8, my + 4, 3, 3);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(px + 7, my + 10, 2, 2);
  }
  ctx.restore();
}

function drawArcadeNeonLamp(ctx: CanvasRenderingContext2D, px: number, py: number, isCyan: boolean) {
  ctx.save();
  const accent = isCyan ? '#38bdf8' : '#f472b6';
  ctx.fillStyle = 'rgba(51, 65, 85, 0.22)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14.5, 5.5, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isCyan ? 'rgba(56, 189, 248, 0.28)' : 'rgba(244, 114, 182, 0.28)';
  ctx.beginPath();
  ctx.arc(px + 8, py - 4, 6.5, 0, Math.PI * 2);
  ctx.fill();

  // Bright Ivory-White & Brass Carnival Lamp Post
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 4, py + 11, 8, 4);
  ctx.fillRect(px + 6, py - 2, 4, 14);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 5, py + 12, 6, 2);
  ctx.fillRect(px + 7, py - 1, 2, 12);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 5, py + 11, 6, 1);
  ctx.fillStyle = accent;
  ctx.fillRect(px + 7, py + 1, 2, 8);

  // Sunlit Starlight Crown Globe
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(px + 8, py - 4, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.arc(px + 8, py - 4, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 7, py - 5, 1.5, 1.5);
  ctx.restore();
}

function drawRangerCampTerrace(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 12x3 Cedar-Log & River-Stone Woodland Camp Terrace (25..36, 77..79 -> 192x48px)
  const w = 12 * TILE_SIZE;
  const h = 3 * TILE_SIZE;
  ctx.save();

  // Warm split-cedar log curb framing river flagstones
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px, py, w, h);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 1, py + 1, w - 2, h - 2);
  ctx.fillStyle = '#d6c7a9';
  ctx.fillRect(px + 3, py + 3, w - 6, h - 6);

  // Warm cobblestone & slate river pavers
  for (let ty = 0; ty < 3; ty++) {
    for (let tx = 0; tx < 12; tx++) {
      const sx = px + tx * TILE_SIZE;
      const sy = py + ty * TILE_SIZE;
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#dfd3ba' : '#d2c3a5';
      ctx.fillRect(sx + 3, sy + 3, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.fillStyle = '#b5a485';
      ctx.fillRect(sx + 3, sy + TILE_SIZE - 2, TILE_SIZE - 4, 1);
    }
  }

  // Open South Step to Pokéathlon Park (30..31, 79 -> tx = 5..6)
  ctx.fillStyle = '#ecd192';
  ctx.fillRect(px + 5 * TILE_SIZE + 2, py + h - 3, 2 * TILE_SIZE - 4, 3);

  // Carved Ranger Stylus / Compass Timber Medallion in front of Cabin (27.5, 78.5)
  const cx = px + 2.5 * TILE_SIZE;
  const cy = py + 1.5 * TILE_SIZE;
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(cx, cy, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(cx - 5, cy - 1, 10, 2);
  ctx.fillRect(cx - 1, cy - 5, 2, 10);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(cx - 2, cy - 2, 4, 4);
  ctx.restore();
}

function drawPokeathlonParkDeck(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 10x6 Authentic HGSS Pokéathlon Clay Oval Track & Emerald Turf Infield (25..34, 82..87 -> 160x96px)
  const w = 10 * TILE_SIZE;
  const h = 6 * TILE_SIZE;
  const midX = px + w / 2;
  const midY = py + h / 2;
  ctx.save();

  // Outer sandstone stadium curb
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px, py, w, h);
  ctx.fillStyle = '#f5ebe0';
  ctx.fillRect(px + 1, py + 1, w - 2, h - 2);

  // Terracotta-red running track surface
  ctx.fillStyle = '#c2410c';
  ctx.fillRect(px + 3, py + 3, w - 6, h - 6);
  ctx.fillStyle = '#dd5826';
  ctx.fillRect(px + 5, py + 5, w - 10, h - 10);

  // White chalk sprint lane divider line & hurdle marks
  ctx.strokeStyle = 'rgba(255, 251, 235, 0.85)';
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 10, py + 10, w - 20, h - 20);

  // Hurdle stripes on North & South straightaways
  ctx.fillStyle = '#ffffff';
  for (const hx of [px + 42, px + 80, px + 118]) {
    ctx.fillRect(hx, py + 4, 2, 12);
    ctx.fillRect(hx, py + h - 16, 2, 12);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(hx, py + 7, 2, 6);
    ctx.fillRect(hx, py + h - 13, 2, 6);
    ctx.fillStyle = '#ffffff';
  }

  // Lush Two-Tone Striped Emerald Infield Turf
  const inX = px + 18;
  const inY = py + 18;
  const inW = w - 36;
  const inH = h - 36;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(inX - 1, inY - 1, inW + 2, inH + 2);
  for (let s = 0; s < 6; s++) {
    const sw = Math.ceil(inW / 6);
    const sx = inX + s * Math.floor(inW / 6);
    ctx.fillStyle = s % 2 === 0 ? '#4ca638' : '#5cb844';
    ctx.fillRect(sx, inY, Math.min(sw, inX + inW - sx), inH);
  }

  // Central Golden Pokéathlon Winged-Flame Medallion at (29.5, 84.5)!
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.arc(midX, midY, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(midX, midY, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(midX, midY, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.fillRect(midX - 7, midY - 1, 14, 2);
  ctx.fillRect(midX - 2, midY - 5, 4, 8);
  ctx.restore();
}

function drawPokeathlonTargets(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 2x1 Substitute Doll & Archery Bullseye Training Targets (28..29, 81 -> 32x16px)
  ctx.save();
  // Left: Classic Archery Bullseye Stand
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 3, py + 9, 2, 6);
  ctx.fillRect(px + 11, py + 9, 2, 6);
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(px + 8, py + 6, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.arc(px + 8, py + 6, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(px + 8, py + 6, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 7, py + 5, 2, 2);

  // Right: Cute Green Pokémon Substitute Plush Dummy on Timber Pedestal!
  const dx = px + 18;
  ctx.fillStyle = '#78350f';
  ctx.fillRect(dx + 1, py + 11, 10, 4);
  ctx.fillStyle = '#14532d';
  ctx.fillRect(dx + 2, py + 2, 8, 10);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(dx + 3, py + 3, 6, 8);
  ctx.fillRect(dx + 2, py + 1, 2, 3); // Left ear
  ctx.fillRect(dx + 8, py + 1, 2, 3); // Right ear
  ctx.fillStyle = '#dcfce7';
  ctx.fillRect(dx + 4, py + 7, 4, 3); // Belly
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(dx + 4, py + 5, 1, 1);
  ctx.fillRect(dx + 7, py + 5, 1, 1);
  ctx.restore();
}

function drawPokeathlonStand(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 2x1 Pokéathlon Gold Trophy & Aprijuice Refreshment Table (32..33, 81 -> 32x16px)
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 15, 0.35)';
  ctx.fillRect(px + 2, py + 12, 28, 3);

  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 1, py + 5, 30, 9);
  ctx.fillStyle = '#eff6ff';
  ctx.fillRect(px + 2, py + 6, 28, 4);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(px + 2, py + 9, 28, 2);

  // Golden Pokéathlon Cup Trophy on left
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 6, py + 4, 6, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 5, py, 8, 4);
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(px + 7, py + 1, 2, 2);

  // Colorful Aprijuice Blender Shakers on right (Red, Green, Yellow)
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(px + 17, py + 2, 3, 4);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(px + 21, py + 2, 3, 4);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 25, py + 2, 3, 4);
  ctx.restore();
}

function drawMirrorTeaBelvedere(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 5x6 Kyoto Limestone, Raked-Zen-Sand & Hinoki-Wood Courtyard framing Outpost Pavilion (69..73, 49..54 -> 80x96px)
  const w = 5 * TILE_SIZE;
  const h = 6 * TILE_SIZE;
  ctx.save();

  ctx.fillStyle = '#3f2e21';
  ctx.fillRect(px, py, w, h);
  ctx.fillStyle = '#9a6b44';
  ctx.fillRect(px + 1, py + 1, w - 2, h - 2);

  // Raked warm ivory Zen gravel field with concentric wave lines
  ctx.fillStyle = '#f2ece1';
  ctx.fillRect(px + 3, py + 3, w - 6, h - 6);
  ctx.fillStyle = '#dfd6c5';
  for (let ry = py + 6; ry < py + h - 5; ry += 4) {
    ctx.fillRect(px + 5, ry, w - 10, 1);
  }

  // Warm slate stepping-stone walkway along West (x=69), North (y=49), & South (y=54) to Over-Water Balcony!
  for (let ty = 0; ty < 6; ty++) {
    for (let tx = 0; tx < 5; tx++) {
      if (tx === 0 || ty === 0 || ty === 5) {
        const sx = px + tx * TILE_SIZE + 3;
        const sy = py + ty * TILE_SIZE + 3;
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(sx, sy, 10, 10);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(sx + 1, sy + 1, 8, 8);
      }
    }
  }

  // Scattered fallen pink sakura petals on Zen stones
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(px + 9, py + 24, 2, 2);
  ctx.fillRect(px + 38, py + 84, 2, 2);
  ctx.fillRect(px + 66, py + 86, 2, 2);
  ctx.restore();
}

// ============================================================================
// PRIORITY-2 COASTAL, RIVER & ALPINE LANDMARK RENDERERS:
// BEACH SURF OASIS, T-HEAD SUNSET MARINA, BOATHOUSE WHARF, RIVERSIDE DECK & ALPINE ONSEN
// ============================================================================

function drawBeachSurfOasis(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 5x5 Woven Pandanus Beach Lounge & Rope-Lined Sand Volleyball Court (16..20, 23..27 -> 80x80px)
  const w = 5 * TILE_SIZE;
  const h = 5 * TILE_SIZE;
  ctx.save();

  // Bamboo log court border framing golden sand lounge & volleyball court
  ctx.fillStyle = '#5c3a18';
  ctx.fillRect(px, py, w, h);
  ctx.fillStyle = '#d4a359';
  ctx.fillRect(px + 1, py + 1, w - 2, h - 2);
  ctx.fillStyle = '#f6df9d';
  ctx.fillRect(px + 3, py + 3, w - 6, h - 6);

  // Woven Alolan Pandanus Mat on North Lounge Half (py + 4 .. py + 32)
  ctx.fillStyle = '#eab308';
  ctx.fillRect(px + 6, py + 5, w - 12, 26);
  ctx.fillStyle = '#fef08a';
  for (let my = py + 7; my < py + 29; my += 4) {
    ctx.fillRect(px + 8, my, w - 16, 2);
  }
  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(px + 6, py + 5, w - 12, 2);
  ctx.fillStyle = '#06b6d4';
  ctx.fillRect(px + 6, py + 29, w - 12, 2);

  // Pure stepped-pixel hibiscus crest at center of beach lounge mat
  const cx = Math.round(px + w / 2);
  const hy = py + 18;
  ctx.fillStyle = '#e11d48';
  ctx.fillRect(cx - 4, hy - 3, 8, 6);
  ctx.fillRect(cx - 3, hy - 4, 6, 8);
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(cx - 3, hy - 2, 6, 4);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(cx - 1, hy - 1, 2, 2);

  // Rope-lined Sand Volleyball Court on South Half (py + 36 .. py + 74)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fillRect(px + 8, py + 36, w - 16, 1);
  ctx.fillRect(px + 8, py + 72, w - 16, 1);
  ctx.fillRect(px + 8, py + 36, 1, 37);
  ctx.fillRect(px + w - 9, py + 36, 1, 37);

  // Twin Bamboo Net Posts + Taut Stepped Pixel-Mesh Volleyball Net (py + 50 .. py + 56)
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 6, py + 45, 3, 12);
  ctx.fillRect(px + w - 9, py + 45, 3, 12);
  ctx.fillStyle = '#a16207';
  ctx.fillRect(px + 7, py + 46, 1, 10);
  ctx.fillRect(px + w - 8, py + 46, 1, 10);
  // Top white net tape + checkerboard mesh
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 8, py + 46, w - 16, 2);
  ctx.fillStyle = 'rgba(51, 65, 85, 0.72)';
  for (let nx = px + 9; nx < px + w - 9; nx += 3) {
    ctx.fillRect(nx, py + 48, 1, 5);
  }
  ctx.fillRect(px + 8, py + 50, w - 16, 1);
  ctx.fillRect(px + 8, py + 52, w - 16, 1);
  ctx.restore();
}

function drawTikiJuiceHut(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 3x2 Tiered Thatched Alolan Moomoo-Berry Tiki Smoothie Bar + 3 Bamboo Barstools (17..19, 21..22 -> 48x32px)
  const w = 3 * TILE_SIZE;
  ctx.save();
  ctx.fillStyle = 'rgba(28, 18, 8, 0.36)';
  ctx.fillRect(px + 2, py + 27, w - 4, 5);

  // Slatted Bamboo Bar Counter & Open Drink Shelf
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 3, py + 14, w - 6, 15);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 4, py + 20, w - 8, 8);
  for (let bx = px + 6; bx < px + w - 5; bx += 4) {
    ctx.fillStyle = '#b4692c';
    ctx.fillRect(bx, py + 20, 2, 8);
  }
  // Open counter interior + Pinap / Pecha / Moomoo smoothie glasses & blender
  ctx.fillStyle = '#241106';
  ctx.fillRect(px + 6, py + 13, w - 12, 7);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 7, py + 14, 4, 5); // Blender base
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 14, py + 15, 4, 4); // Golden Pinap glass
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 16, py + 13, 1, 2); // Straw
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(px + 22, py + 15, 4, 4); // Pink Pecha glass
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 24, py + 13, 1, 2);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 30, py + 15, 4, 4); // Moomoo Milk glass
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 31, py + 16, 2, 2);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(px + 2, py + 19, w - 4, 2); // Polished bamboo bar top

  // 3 Bamboo Barstools along front apron
  for (const sx of [px + 10, px + 22, px + 34]) {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(sx + 1, py + 28, 3, 4);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(sx, py + 26, 5, 3);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(sx + 1, py + 26, 3, 1);
  }

  // 2-Tier Stepped Pixel Golden Palm-Thatch Roof + Carved Tiki Crest
  ctx.fillStyle = '#3b1d0a';
  ctx.fillRect(px + 1, py + 8, w - 2, 6);
  ctx.fillRect(px + 5, py + 3, w - 10, 6);
  ctx.fillRect(px + 11, py - 1, w - 22, 5);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 2, py + 9, w - 4, 4);
  ctx.fillRect(px + 6, py + 4, w - 12, 5);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 12, py, w - 24, 4);
  ctx.fillStyle = '#fbbf24';
  for (let tx = px + 3; tx < px + w - 4; tx += 4) {
    ctx.fillRect(tx, py + 12, 2, 3);
  }
  // Carved Wooden Tiki Mask Crest on Upper Thatch
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 19, py + 3, 10, 6);
  ctx.fillStyle = '#2dd4bf';
  ctx.fillRect(px + 21, py + 5, 2, 1);
  ctx.fillRect(px + 25, py + 5, 2, 1);
  // Warm hibiscus string bulbs under eaves
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(px + 8, py + 11, 2, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 38, py + 11, 2, 2);
  ctx.restore();
}

function drawSunsetMarinaPlaza(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 3x4 Shore Harbor Apron (16..18, 35..38) + T-Head Pier Maritime Accents at (5..7, 35..38)!
  const w = 3 * TILE_SIZE;
  const h = 4 * TILE_SIZE;
  ctx.save();

  // Shore Granite & Weathered Teak Marina Apron
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px, py, w, h);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 1, py + 1, w - 2, h - 2);
  for (let ty = 0; ty < 4; ty++) {
    for (let tx = 0; tx < 3; tx++) {
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#e2e8f0' : '#d6d3d1';
      ctx.fillRect(px + tx * TILE_SIZE + 2, py + ty * TILE_SIZE + 2, TILE_SIZE - 3, TILE_SIZE - 3);
    }
  }
  // Nautical Blue-and-Gold Anchor Medallion at Marina Entrance (17.5, 36.8)
  const ax = px + w / 2;
  const ay = py + 1.8 * TILE_SIZE;
  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath();
  ctx.arc(ax, ay, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(ax, ay, 8.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.fillRect(ax - 1, ay - 5, 2, 10);
  ctx.fillRect(ax - 5, ay + 2, 10, 2);

  // Western T-Head Observation Pier Accents at (5..7, 35..38 -> px - 11*TILE_SIZE)
  const headX = 5 * TILE_SIZE;
  const headY = 35 * TILE_SIZE;
  // Brass Corner Harbor Lanterns, Coiled Hemp Rope & Red-White Lifebuoy Ring!
  for (const [lx, ly] of [
    [headX + 3, headY + 3],
    [headX + 3, headY + 4 * TILE_SIZE - 9],
  ]) {
    ctx.fillStyle = 'rgba(254, 240, 138, 0.32)';
    ctx.beginPath();
    ctx.arc(lx + 3, ly + 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.fillRect(lx, ly, 6, 6);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(lx + 1, ly + 1, 4, 4);
  }
  // Red & White Harbor Lifebuoy Ring on Pierhead (6.5, 37.6)
  const bx = headX + 24;
  const by = headY + 42;
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(bx - 5, by - 1, 2, 2);
  ctx.fillRect(bx + 3, by - 1, 2, 2);
  ctx.fillStyle = '#9a5922';
  ctx.beginPath();
  ctx.arc(bx, by, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMarinaTicketKiosk(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 2x1 Olivine Maritime Ferry & Bait Kiosk (17..18, 34 -> 32x16px)
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.fillRect(px + 1, py + 13, 30, 3);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 1, py + 4, 30, 11);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 2, py + 5, 28, 9);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(px + 5, py + 6, 14, 5);
  // Striped Blue & White Maritime Awning Roof
  for (let s = 0; s < 6; s++) {
    ctx.fillStyle = s % 2 === 0 ? '#1d4ed8' : '#ffffff';
    ctx.fillRect(px + 1 + s * 5, py, 5, 5);
  }
  // Tiny Lifebuoy on kiosk right wall
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(px + 25, py + 9, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 24, py + 8, 2, 2);
  ctx.restore();
}

function drawBoathouseWharfDeck(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 6x6 Driftwood & Cobblestone Fisherman's Wharf wrapping Outpost Boathouse (15..20, 40..45 -> 96x96px)
  const w = 6 * TILE_SIZE;
  const h = 6 * TILE_SIZE;
  ctx.save();
  ctx.fillStyle = '#3b2514';
  ctx.fillRect(px, py, w, h);
  ctx.fillStyle = '#8c5835';
  ctx.fillRect(px + 1, py + 1, w - 2, h - 2);

  for (let ty = 0; ty < 6; ty++) {
    for (let tx = 0; tx < 6; tx++) {
      const sx = px + tx * TILE_SIZE;
      const sy = py + ty * TILE_SIZE;
      // Outer west & south apron in weathered harbor timber planks; east side in coastal cobble
      if (tx === 0 || ty >= 4) {
        ctx.fillStyle = (tx + ty) % 2 === 0 ? '#b87a44' : '#a86c38';
        ctx.fillRect(sx + 1, sy + 1, TILE_SIZE - 2, TILE_SIZE - 2);
        ctx.fillStyle = '#6e411d';
        ctx.fillRect(sx + 1, sy + 5, TILE_SIZE - 2, 1);
        ctx.fillRect(sx + 1, sy + 10, TILE_SIZE - 2, 1);
      } else {
        ctx.fillStyle = (tx + ty) % 2 === 0 ? '#dfd6c7' : '#d2c7b5';
        ctx.fillRect(sx + 1, sy + 1, TILE_SIZE - 2, TILE_SIZE - 2);
      }
    }
  }
  ctx.restore();
}

function drawFishermanNetRack(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 2x1 Drying Turquoise Fishing Nets & Wicker Crab Trap (15..16, 44 -> 32x16px)
  ctx.save();
  // Timber posts
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 2, py + 1, 3, 14);
  ctx.fillRect(px + 19, py + 1, 3, 14);
  ctx.fillRect(px + 2, py + 2, 20, 2);
  // Draped sea-blue fishing net + orange cork floats
  ctx.fillStyle = 'rgba(14, 116, 144, 0.78)';
  ctx.fillRect(px + 5, py + 4, 14, 9);
  ctx.fillStyle = '#67e8f9';
  for (let nx = px + 6; nx < px + 18; nx += 3) {
    ctx.fillRect(nx, py + 5, 1, 7);
  }
  ctx.fillStyle = '#f97316';
  ctx.fillRect(px + 6, py + 2, 2, 2);
  ctx.fillRect(px + 11, py + 2, 2, 2);
  ctx.fillRect(px + 16, py + 2, 2, 2);
  // Wicker crab pot on right
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 23, py + 7, 8, 7);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 24, py + 8, 6, 5);
  ctx.restore();
}

function drawSurfboardRack(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 2x1 Trio of Colorful Alolan Mantine Surfboards & Harbor Barrel (18..19, 44 -> 32x16px)
  ctx.save();
  ctx.fillStyle = 'rgba(20, 14, 8, 0.35)';
  ctx.fillRect(px + 2, py + 12, 28, 3);
  const boards: ReadonlyArray<[number, string, string]> = [
    [px + 3, '#f43f5e', '#fde047'],
    [px + 10, '#06b6d4', '#ffffff'],
    [px + 17, '#eab308', '#ef4444'],
  ];
  for (const [bx, main, stripe] of boards) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(bx, py - 2, 6, 16);
    ctx.fillStyle = main;
    ctx.fillRect(bx + 1, py - 1, 4, 14);
    ctx.fillStyle = stripe;
    ctx.fillRect(bx + 2, py + 2, 2, 8);
  }
  // Oak cargo barrel on right
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 24, py + 5, 7, 9);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 25, py + 6, 5, 7);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 24, py + 7, 7, 1);
  ctx.fillRect(px + 24, py + 11, 7, 1);
  ctx.restore();
}

function drawRiversideAnglerDeck(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 4x3 Seasoned Cedar & River-Stone Picnic Deck beside Snorlax (26..29, 65..67 -> 64x48px)
  const w = 4 * TILE_SIZE;
  const h = 3 * TILE_SIZE;
  ctx.save();
  ctx.fillStyle = '#3b210e';
  ctx.fillRect(px, py, w, h);
  ctx.fillStyle = '#c88a4b';
  ctx.fillRect(px + 1, py + 1, w - 2, h - 2);
  for (let ry = py + 4; ry < py + h - 3; ry += 5) {
    ctx.fillStyle = '#8c4f1f';
    ctx.fillRect(px + 2, ry, w - 4, 1);
  }
  // Red-white Gingham Picnic Blanket corner at SE (px + 30, py + 20)
  for (let by = 0; by < 4; by++) {
    for (let bx = 0; bx < 5; bx++) {
      ctx.fillStyle = (bx + by) % 2 === 0 ? '#ef4444' : '#ffffff';
      ctx.fillRect(px + 32 + bx * 5, py + 22 + by * 5, 5, 5);
    }
  }
  ctx.restore();
}

function drawAnglerBerryBasket(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 2x1 Overflowing Oran/Sitrus Berry Basket for Snorlax + Bamboo Fishing Rod (27..28, 65 -> 32x16px)
  ctx.save();
  // Woven wicker picnic hamper
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 2, py + 5, 16, 10);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 3, py + 6, 14, 8);
  // Piled colorful Oran (blue), Sitrus (gold), & Pecha (pink) berries!
  ctx.fillStyle = '#3b82f6';
  ctx.fillRect(px + 4, py + 3, 4, 4);
  ctx.fillRect(px + 12, py + 4, 4, 3);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 8, py + 2, 4, 4);
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(px + 6, py + 5, 3, 2);
  // Resting bamboo Good Rod extending toward river
  ctx.strokeStyle = '#a16207';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(px + 20, py + 4);
  ctx.lineTo(px + 30, py + 15);
  ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(px + 29, py + 14, 2, 2);
  ctx.restore();
}

function drawAlpineOnsenGlade(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 6x5 Frosted Slate & Hinoki-Wood Geothermal Onsen Deck (86..91, 33..37 -> 96x80px)
  // Leaves 2x2 mineral pool (88..89, 34..35 -> dx=2..3, dy=1..2) & channel (89, 33 -> dx=3, dy=0) open water!
  ctx.save();
  for (let dy = 0; dy < 5; dy++) {
    for (let dx = 0; dx < 6; dx++) {
      if ((dx === 2 || dx === 3) && (dy === 1 || dy === 2)) continue;
      if (dx === 3 && dy === 0) continue;
      const sx = px + dx * TILE_SIZE;
      const sy = py + dy * TILE_SIZE;
      ctx.fillStyle = '#334155';
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = (dx + dy) % 2 === 0 ? '#e2e8f0' : '#cbd5e1';
      ctx.fillRect(sx + 1, sy + 1, TILE_SIZE - 2, TILE_SIZE - 2);
    }
  }
  // Natural Volcanic River Rocks framing the 2x2 Steaming Turquoise Mineral Basin!
  const poolX = px + 2 * TILE_SIZE;
  const poolY = py + TILE_SIZE;
  const rockSpots: ReadonlyArray<[number, number, number]> = [
    [poolX - 3, poolY, 4.5],
    [poolX - 3, poolY + 14, 4],
    [poolX - 2, poolY + 28, 4.5],
    [poolX + 34, poolY + 2, 4.5],
    [poolX + 34, poolY + 16, 4],
    [poolX + 33, poolY + 29, 4.5],
    [poolX + 8, poolY - 2, 4],
  ];
  for (const [rx, ry, rr] of rockSpots) {
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(rx, ry, rr + 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.arc(rx - 0.5, ry - 0.5, rr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawAlpineOnsenBench(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 2x1 Warm Hinoki-Cedar Footbath Bench, Folded White Towels & Wooden Onsen Bucket (88..89, 36 -> 32x16px)
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
  ctx.fillRect(px + 2, py + 11, 28, 3);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 2, py + 4, 22, 8);
  ctx.fillStyle = '#f5cfa0';
  ctx.fillRect(px + 3, py + 5, 20, 5);
  // Folded snowy-white onsen towels on bench
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 5, py + 4, 6, 3);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 5, py + 6, 6, 1);
  // Round Hinoki wooden bath bucket on right
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.arc(px + 27, py + 8, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eab308';
  ctx.beginPath();
  ctx.arc(px + 27, py + 7.5, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEmberGladeDeck(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 9x4 Chamfered Basalt-Travertine & Cedar Starlight Terrace (8..16, 93..96 -> 144x64px), medallion centered on (10, 95)!
  const w = 9 * TILE_SIZE;
  const h = 4 * TILE_SIZE;
  ctx.save();

  // Soft grounded terrace shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.fillRect(px + 2, py + 2, w - 2, h);

  // Sculpted tile-by-tile stone & warm cedar court (chamfering outer-most corners for organic silhouette)
  for (let dy = 0; dy < 4; dy++) {
    for (let dx = 0; dx < 9; dx++) {
      if ((dx === 0 && dy === 0) || (dx === 8 && dy === 3)) continue;
      const sx = px + dx * TILE_SIZE;
      const sy = py + dy * TILE_SIZE;
      const isCedarHeart = dx >= 1 && dx <= 6 && dy >= 1 && dy <= 2;

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);

      if (isCedarHeart) {
        ctx.fillStyle = (dx + dy) % 2 === 0 ? '#9a4e1c' : '#b45d24';
        ctx.fillRect(sx + 1, sy + 1, TILE_SIZE - 2, TILE_SIZE - 2);
        // Warm horizontal cedar plank grain & top sunlit bevel
        ctx.fillStyle = '#d9823b';
        ctx.fillRect(sx + 1, sy + 1, TILE_SIZE - 2, 1.5);
        ctx.fillStyle = '#6c320e';
        ctx.fillRect(sx + 1, sy + 6, TILE_SIZE - 2, 1);
        ctx.fillRect(sx + 1, sy + 11, TILE_SIZE - 2, 1);
      } else {
        ctx.fillStyle = (dx + dy) % 2 === 0 ? '#64748b' : '#526277';
        ctx.fillRect(sx + 1, sy + 1, TILE_SIZE - 2, TILE_SIZE - 2);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(sx + 1, sy + 1, TILE_SIZE - 3, 1);
        ctx.fillStyle = '#334155';
        ctx.fillRect(sx + 1, sy + 14, TILE_SIZE - 2, 1);
      }

      // Delicate scattered golden-autumn maple leaves on flagstones
      if (!isCedarHeart && (dx * 5 + dy * 7) % 4 === 0) {
        ctx.fillStyle = (dx + dy) % 2 === 0 ? '#f59e0b' : '#fb923c';
        ctx.fillRect(sx + 5 + ((dx * 3) % 6), sy + 5 + ((dy * 5) % 5), 2.5, 2);
      }
    }
  }

  // Natural volcanic river rocks along West Lagoon Shore (x = 8, y = 93..95)
  const westRocks: ReadonlyArray<[number, number, number]> = [
    [px + 2, py + 12, 4.2],
    [px + 1, py + 24, 4.8],
    [px + 2, py + 38, 4.2],
  ];
  for (const [rx, ry, rr] of westRocks) {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(rx, ry, rr + 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.arc(rx - 0.5, ry - 0.5, rr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gold filigree inner border framing the cedar sanctum court
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(px + TILE_SIZE + 0.5, py + TILE_SIZE + 0.5, 6 * TILE_SIZE - 1, 2 * TILE_SIZE - 1);

  // Crimson-Velvet & Gold Processional Runner linking East Promenade -> (10, 95) -> Forge Steps!
  const mx = px + 2 * TILE_SIZE + TILE_SIZE / 2; // Center of X = 10
  const my = py + 2 * TILE_SIZE + TILE_SIZE / 2; // Center of Y = 95
  // East-West runner arm (from x=10 center out to x=16 east edge)
  ctx.fillStyle = '#78350f';
  ctx.fillRect(mx, my - 5, w - (mx - px), 10);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(mx, my - 4, w - (mx - px), 8);
  ctx.fillStyle = '#be123c';
  ctx.fillRect(mx, my - 2.5, w - (mx - px), 5);
  // North-South runner arm (from Forge Shrine steps down to Medallion center)
  ctx.fillStyle = '#78350f';
  ctx.fillRect(mx - 6, py + TILE_SIZE, 12, my - (py + TILE_SIZE));
  ctx.fillStyle = '#facc15';
  ctx.fillRect(mx - 5, py + TILE_SIZE, 10, my - (py + TILE_SIZE));
  ctx.fillStyle = '#be123c';
  ctx.fillRect(mx - 3.5, py + TILE_SIZE, 7, my - (py + TILE_SIZE));

  // Grand 14.5px 8-Point Golden Ember-Crystal Compass Medallion flush on (10, 95)!
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(mx, my, 14.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eab308';
  ctx.beginPath();
  ctx.arc(mx, my, 13, 0, Math.PI * 2);
  ctx.fill();
  // Left Crimson-Magma half & Right Cyan-Spring half
  ctx.fillStyle = '#e11d48';
  ctx.beginPath();
  ctx.arc(mx, my, 10.5, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.fill();
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.arc(mx, my, 10.5, -Math.PI / 2, Math.PI / 2);
  ctx.fill();
  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.arc(mx, my, 7.5, 0, Math.PI * 2);
  ctx.fill();

  // 8-Point Star Rays + Radiant Crystal Core
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(mx - 9.5, my - 1.2, 19, 2.4);
  ctx.fillRect(mx - 1.2, my - 9.5, 2.4, 19);
  for (const [dx, dy] of [[-5, -5], [3.5, -5], [-5, 3.5], [3.5, 3.5]]) {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(mx + dx, my + dy, 2, 2);
  }
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(mx - 1, my - 1, 2, 2);

  ctx.restore();
}

function drawEmberCliffCascade(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 2x2 Geothermal Mineral Waterfall Chute pouring down Ember Ridge South Cliff (6..7, 90..91 -> 32x32px)
  ctx.save();
  // Carved dark volcanic rock chute channel & wet basalt cheeks
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(px + 2, py + 1, 28, 31);
  ctx.fillStyle = '#44403c';
  ctx.fillRect(px + 3, py + 2, 5, 29);
  ctx.fillRect(px + 24, py + 2, 5, 29);
  // Moss cushions along warm damp rock rims
  ctx.fillStyle = '#15803d';
  ctx.fillRect(px + 3, py + 4, 4, 5);
  ctx.fillRect(px + 25, py + 6, 4, 6);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(px + 4, py + 4, 2, 3);

  // Multi-tone Turquoise Geothermal Cascade Stream
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(px + 8, py + 1, 16, 31);
  ctx.fillStyle = '#06b6d4';
  ctx.fillRect(px + 9, py + 1, 14, 31);
  ctx.fillStyle = '#67e8f9';
  ctx.fillRect(px + 11, py + 1, 4, 30);
  ctx.fillRect(px + 17, py + 2, 4, 29);
  ctx.fillStyle = '#ecfeff';
  ctx.fillRect(px + 12, py + 1, 2, 5);
  ctx.fillRect(px + 18, py + 1, 2, 6);

  // Frothy white plunge foam & flanking river boulders at lagoon base (y = 92)
  ctx.fillStyle = 'rgba(236, 254, 255, 0.9)';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 31.5, 11, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const bx of [px + 5, px + 27]) {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(bx, py + 30, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#57534e';
    ctx.beginPath();
    ctx.arc(bx - 0.5, py + 29.5, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawEmberForgeShrine(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 3x2 Ornate Volcanic-Woodland Forge Pavilion (9..11, 92..93 -> 48x32px, rising 15px onto cliff face!)
  const w = 3 * TILE_SIZE;
  ctx.save();

  // Elliptical ambient shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 29.5, 24, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rear Golden & Crimson Autumn Maple Boughs framing the Pagoda Roof
  const mapleBoughs: ReadonlyArray<[number, number, number, string]> = [
    [px + 5, py + 1, 8.5, '#ea580c'],
    [px + 43, py + 1, 8.5, '#d97706'],
    [px + 10, py - 5, 7.5, '#f59e0b'],
    [px + 38, py - 5, 7.5, '#fb923c'],
  ];
  for (const [bx, by, br, col] of mapleBoughs) {
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.arc(bx, by, br + 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // 1. Stepped Basalt Ashlar Foundation Plinth + 3 White-Stone Front Steps
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 3, py + 18, w - 6, 13);
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 4, py + 19, w - 8, 11);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 4, py + 19, w - 8, 2);
  // Moss accents on outer plinth corners
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(px + 4, py + 19, 6, 3);
  ctx.fillRect(px + w - 10, py + 20, 6, 3);

  // Center 3-step entrance staircase descending toward (10, 94..95)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 16, py + 22, 16, 10);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 17, py + 23, 14, 2);
  ctx.fillRect(px + 17, py + 27, 14, 2);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 17, py + 25, 14, 2);
  ctx.fillRect(px + 17, py + 29, 14, 2);

  // 2. Four Seasoned Cedar Pillars & Central Arched Volcanic Crystal Furnace
  for (const colX of [px + 6, px + 13, px + 31, px + 38]) {
    ctx.fillStyle = '#291306';
    ctx.fillRect(colX, py + 7, 4, 15);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(colX + 1, py + 8, 2, 13);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(colX, py + 8, 4, 1.5);
  }

  // Arched Obsidian & Firebrick Furnace Core at Center (px + 17 .. px + 31)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 17, py + 9, 14, 13);
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(px + 18, py + 10, 12, 11);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(px + 19, py + 12, 10, 8);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(px + 20, py + 13, 8, 6);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 21, py + 15, 6, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 23, py + 16, 2, 2);
  // Wrought-iron hearth grate bar
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 19, py + 18, 10, 1);

  // Riveted Copper-Brass Forge Chimney on East Roof Wing
  ctx.fillStyle = '#291306';
  ctx.fillRect(px + w - 13, py - 9, 7, 14);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + w - 12, py - 8, 5, 12);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + w - 13, py - 9, 7, 2);

  // 3. Two-Tier Upturned Rosewood & Gold-Leaf Pagoda Roof (py - 8 .. py + 9)
  // Lower wide eave tier with upturned corners
  ctx.fillStyle = '#2d0616';
  ctx.beginPath();
  ctx.moveTo(px - 2, py + 8);
  ctx.lineTo(px + 4, py + 2);
  ctx.lineTo(px + w - 4, py + 2);
  ctx.lineTo(px + w + 2, py + 8);
  ctx.lineTo(px + w, py + 10);
  ctx.lineTo(px, py + 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#881337';
  ctx.fillRect(px + 1, py + 4, w - 2, 5);
  ctx.fillStyle = '#be123c';
  for (let rx = px + 4; rx < px + w - 4; rx += 5) {
    ctx.fillRect(rx, py + 4, 3, 4);
  }
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px, py + 8.5, w, 1.5);

  // Upper crown roof tier + Golden Star-Flame Finial
  ctx.fillStyle = '#2d0616';
  ctx.beginPath();
  ctx.moveTo(px + 7, py + 2);
  ctx.lineTo(px + 14, py - 5);
  ctx.lineTo(px + w - 14, py - 5);
  ctx.lineTo(px + w - 7, py + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#9f1239';
  ctx.fillRect(px + 10, py - 3, w - 20, 4);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 8, py + 1, w - 16, 1.5);
  ctx.fillRect(px + 20, py - 7, 8, 2.5);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 23, py - 12, 2, 6);
  ctx.fillRect(px + 21, py - 10, 6, 2);

  // Twin Hanging Crimson-Gold Chōchin Paper Lanterns
  for (const lx of [px + 9, px + w - 13]) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(lx + 1.5, py + 10, 1, 2);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(lx, py + 12, 4, 5);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(lx + 0.5, py + 12.5, 3, 4);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(lx + 1, py + 13.5, 2, 2);
  }

  ctx.restore();
}

function drawEmberHearthAnvil(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // 2x1 Master Blacksmith Crystal Anvil & Raw Ember-Geode Rack (13..14, 93 -> 32x16px)
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
  ctx.fillRect(px + 1, py + 12, 30, 3.5);

  // Left Tile (13, 93): Iron-Banded Oak Stump + Horned Anvil + Glowing Star Blade
  ctx.fillStyle = '#291306';
  ctx.fillRect(px + 3, py + 7, 9, 7);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 4, py + 8, 7, 5);
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 3, py + 10, 9, 1);

  // Horned Steel Anvil
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 1, py + 3, 13, 5);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 2, py + 4, 11, 3);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 2, py + 4, 10, 1);
  // Glowing Cyan-Gold Star Blade being tempered on anvil top!
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 4, py + 2.5, 6, 1.5);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 5, py + 2.5, 3, 1);

  // Right Tile (14, 93): Cedar Crystal-Ore Crate & Steaming Copper Quenching Tub
  ctx.fillStyle = '#291306';
  ctx.fillRect(px + 16, py + 5, 9, 9);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 17, py + 6, 7, 7);
  // Raw Ruby, Amethyst & Cyan Ember Ridge Crystals inside crate
  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(px + 17, py + 2, 3, 4);
  ctx.fillStyle = '#a855f7';
  ctx.fillRect(px + 20, py + 1, 3, 5);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 22, py + 3, 2, 3);

  // Banded Copper Quenching Tub on far right
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 25, py + 7, 6, 7);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 26, py + 8, 4, 5);
  ctx.fillStyle = '#67e8f9';
  ctx.fillRect(px + 26, py + 8, 4, 2);
  ctx.restore();
}

export function renderWorldBiomeDecorations(
  ctx: CanvasRenderingContext2D,
  map: TownMap,
  helpers: BiomePropDrawHelpers
) {
  const decs = [...(map.decorations ?? [])];
  for (const d of decs) {
    if (d.kind === 'dirt_patch') {
      drawDirtPatch(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    }
  }

  for (const d of decs) {
    if (d.kind === 'boulevard_compass') {
      drawBoulevardCompassMedallion(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'crystal_arch_bridge') {
      drawCrystalArchBridgeOverlay(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'spear_pillar_floor') {
      drawSpearPillarFloorDeck(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'glacier_sanctum_floor') {
      drawGlacierSanctumFloor(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'crystal_mine_yard') {
      drawCrystalMineYard(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'eon_sakura_courtyard') {
      drawEonSakuraCourtyard(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'daycare_ranch_yard') {
      drawDaycareRanchYard(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'trident_sanctuary_deck') {
      drawTridentSanctuaryDeck(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'alola_atoll_deck') {
      drawAlolaAtollDeck(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'orangerie_parterre_deck') {
      drawOrangerieParterreDeck(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'meteor_crater_deck') {
      drawMeteorCraterDeck(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'digi_sanctum_deck') {
      drawDigiSanctumDeck(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'arcade_neon_plaza') {
      drawArcadeNeonPlaza(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'ranger_camp_terrace') {
      drawRangerCampTerrace(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'pokeathlon_park_deck') {
      drawPokeathlonParkDeck(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'mirror_tea_belvedere') {
      drawMirrorTeaBelvedere(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'beach_surf_oasis') {
      drawBeachSurfOasis(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'sunset_marina_plaza') {
      drawSunsetMarinaPlaza(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'boathouse_wharf_deck') {
      drawBoathouseWharfDeck(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'riverside_angler_deck') {
      drawRiversideAnglerDeck(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'alpine_onsen_glade') {
      drawAlpineOnsenGlade(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'ember_glade_deck') {
      drawEmberGladeDeck(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'marble_parthenon_temple') {
      drawMarbleParthenonStylobate(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    } else if (d.kind === 'marble_nymphaeum_belvedere') {
      drawMarbleNymphaeumTerrace(ctx, d.x * TILE_SIZE, d.y * TILE_SIZE);
    }
  }

  const woodPostSet = new Set<string>();
  for (const d of decs) {
    if (d.kind === 'wood_post') woodPostSet.add(`${d.x},${d.y}`);
  }

  decs.sort((a, b) => a.y - b.y || a.x - b.x);
  for (const d of decs) {
    if (
      d.kind === 'dirt_patch' ||
      d.kind === 'boulevard_compass' ||
      d.kind === 'crystal_arch_bridge' ||
      d.kind === 'spear_pillar_floor' ||
      d.kind === 'glacier_sanctum_floor' ||
      d.kind === 'crystal_mine_yard' ||
      d.kind === 'eon_sakura_courtyard' ||
      d.kind === 'daycare_ranch_yard' ||
      d.kind === 'trident_sanctuary_deck' ||
      d.kind === 'alola_atoll_deck' ||
      d.kind === 'orangerie_parterre_deck' ||
      d.kind === 'meteor_crater_deck' ||
      d.kind === 'digi_sanctum_deck' ||
      d.kind === 'arcade_neon_plaza' ||
      d.kind === 'ranger_camp_terrace' ||
      d.kind === 'pokeathlon_park_deck' ||
      d.kind === 'mirror_tea_belvedere' ||
      d.kind === 'beach_surf_oasis' ||
      d.kind === 'sunset_marina_plaza' ||
      d.kind === 'boathouse_wharf_deck' ||
      d.kind === 'riverside_angler_deck' ||
      d.kind === 'alpine_onsen_glade' ||
      d.kind === 'ember_glade_deck'
    ) {
      continue;
    }
    const px = d.x * TILE_SIZE;
    const py = d.y * TILE_SIZE;
    switch (d.kind) {
      case 'tree_oak':
        helpers.drawOakTree(ctx, px - 6, py - 10);
        break;
      case 'tree_pine':
        helpers.drawPineTree(ctx, px, py);
        break;
      case 'tree_sakura':
        helpers.drawSakuraTree(ctx, px - 4, py - 8);
        break;
      case 'tree_palm':
        helpers.drawPalmTree(ctx, px - 3, py - 6, (d.x * 7 + d.y * 13) % 3);
        break;
      case 'tree_autumn':
        helpers.drawAutumnTree(ctx, px, py);
        break;
      case 'tree_golden':
        helpers.drawGoldenTree(ctx, px, py);
        break;
      case 'boulder':
        helpers.drawBoulder(ctx, px, py);
        break;
      case 'boulder_large':
        drawLargeCragBoulder(ctx, px, py);
        break;
      case 'fallen_log':
        drawMossyFallenLog(ctx, px, py);
        break;
      case 'wood_post':
        drawWoodBollardPost(
          ctx,
          px,
          py,
          woodPostSet.has(`${d.x - 1},${d.y}`),
          woodPostSet.has(`${d.x + 1},${d.y}`),
          woodPostSet.has(`${d.x},${d.y - 1}`),
          woodPostSet.has(`${d.x},${d.y + 1}`)
        );
        break;
      case 'cave_mouth':
        drawCliffCaveMouth(ctx, px, py);
        break;
      case 'magma_caldera':
        drawMagmaCaldera(ctx, px, py);
        break;
      case 'sacred_shrine':
        drawSacredIlexShrine(ctx, px, py);
        break;
      case 'celestial_sundial':
        drawCelestialSundial(ctx, px, py);
        break;
      case 'floaroma_windmill':
        drawFloaromaWindmill(ctx, px, py);
        break;
      case 'river_watermill':
        drawRiverWatermill(ctx, px, py);
        break;
      case 'tidal_shrine_arch':
        drawTidalShrineArch(ctx, px, py);
        break;
      case 'newmoon_sanctuary':
        drawNewmoonSanctuary(ctx, px, py);
        break;
      case 'coastal_lighthouse':
        drawCoastalLighthouse(ctx, px, py);
        break;
      case 'crystal_greenhouse':
        drawCrystalGreenhouse(ctx, px, py);
        break;
      case 'meteor_power_core':
        drawMeteorPowerCore(ctx, px, py);
        break;
      case 'bellchime_pagoda':
        drawBellchimePagoda(ctx, px, py);
        break;
      case 'sunken_galleon':
        drawSunkenGalleon(ctx, px, py);
        break;
      case 'boulevard_median':
        drawBoulevardMedianIsland(ctx, px, py);
        break;
      case 'route_gatehouse':
        drawRouteGatehouseArch(ctx, px, py);
        break;
      case 'village_well':
        drawVillageStoneWell(ctx, px, py);
        break;
      case 'homestead_garden':
        drawHomesteadKitchenGarden(ctx, px, py);
        break;
      case 'beach_umbrella':
        drawBeachUmbrellaSet(ctx, px, py, d.y);
        break;
      case 'sandcastle':
        drawBeachSandcastle(ctx, px, py);
        break;
      case 'spear_pillar_altar':
        drawSpearPillarAltar(ctx, px, py);
        break;
      case 'spear_column':
        drawSpearPillarColumn(ctx, px, py, (d.x === 84 && d.y === 9) || (d.x === 90 && d.y === 15));
        break;
      case 'marble_portico_pediment':
      case 'marble_portico_arch':
        drawMarblePorticoColumns(ctx, px, py, 6);
        break;
      case 'marble_portico_sanctum':
        drawMarblePorticoColumns(ctx, px, py, 5);
        break;
      case 'marble_parthenon_temple':
        drawMarbleParthenonColumns(ctx, px, py);
        break;
      case 'marble_nymphaeum_belvedere':
        drawMarbleNymphaeumColumns(ctx, px, py);
        break;
      case 'spear_brazier':
        drawSpearTempleBrazier(ctx, px, py);
        break;
      case 'dragon_glacier_pavilion':
        drawDragonGlacierPavilion(ctx, px, py);
        break;
      case 'glacier_lantern':
        drawGlacierCrystalLantern(ctx, px, py);
        break;
      case 'glacier_spring_spout':
        drawGlacierSpringSpout(ctx, px, py);
        break;
      case 'crystal_mine_portal':
        drawCrystalMinePortal(ctx, px, py);
        break;
      case 'crystal_minecart':
        drawCrystalMinecart(ctx, px, py);
        break;
      case 'fossil_workbench':
        drawFossilWorkbench(ctx, px, py);
        break;
      case 'eon_souldew_sanctuary':
        drawEonSoulDewSanctuary(ctx, px, py);
        break;
      case 'sakura_stone_lantern':
        drawSakuraStoneLantern(ctx, px, py);
        break;
      case 'daycare_cottage':
        drawDaycareCottage(ctx, px, py);
        break;
      case 'daycare_egg_nest':
        drawDaycareEggNest(ctx, px, py);
        break;
      case 'daycare_trough':
        drawDaycareTrough(ctx, px, py);
        break;
      case 'daycare_windpump':
        drawDaycareWindpump(ctx, px, py);
        break;
      case 'lakeside_tea_gazebo':
        drawLakesideTeaGazebo(ctx, px, py);
        break;
      case 'apricorn_tree':
        drawApricornTree(ctx, px, py, d.x >= 78);
        break;
      case 'honey_apiary':
        drawHoneyApiary(ctx, px, py);
        break;
      case 'trident_aqueduct_palace':
        drawTridentAqueductPalace(ctx, px, py);
        break;
      case 'trident_cliff_cascade':
        drawTridentCliffCascade(ctx, px, py);
        break;
      case 'trident_brazier':
        drawTridentAquaBrazier(ctx, px, py);
        break;
      case 'alola_stilt_pavilion':
        drawAlolaStiltPavilion(ctx, px, py);
        break;
      case 'tiki_flame_totem':
        drawTikiFlameTotem(ctx, px, py);
        break;
      case 'giant_pearl_clam':
        drawGiantPearlClam(ctx, px, py);
        break;
      case 'coral_reef_cluster':
        drawCoralReefCluster(ctx, px, py, d.x + d.y);
        break;
      case 'botanical_fountain':
        drawBotanicalLotusFountain(ctx, px, py);
        break;
      case 'botanical_lantern':
        drawBotanicalGlassLantern(ctx, px, py);
        break;
      case 'cosmic_obelisk':
        drawCosmicPlasmaObelisk(ctx, px, py, d.x >= 55);
        break;
      case 'digi_code_pylon':
        drawDigiCodePylon(ctx, px, py, d.y >= 94);
        break;
      case 'arcade_prize_booth':
        drawArcadePrizeBooth(ctx, px, py);
        break;
      case 'arcade_gachapon':
        drawArcadeGachapon(ctx, px, py);
        break;
      case 'arcade_neon_lamp':
        drawArcadeNeonLamp(ctx, px, py, d.x >= 28);
        break;
      case 'pokeathlon_targets':
        drawPokeathlonTargets(ctx, px, py);
        break;
      case 'pokeathlon_stand':
        drawPokeathlonStand(ctx, px, py);
        break;
      case 'tiki_juice_hut':
        drawTikiJuiceHut(ctx, px, py);
        break;
      case 'marina_ticket_kiosk':
        drawMarinaTicketKiosk(ctx, px, py);
        break;
      case 'fisherman_net_rack':
        drawFishermanNetRack(ctx, px, py);
        break;
      case 'surfboard_rack':
        drawSurfboardRack(ctx, px, py);
        break;
      case 'angler_berry_basket':
        drawAnglerBerryBasket(ctx, px, py);
        break;
      case 'alpine_onsen_bench':
        drawAlpineOnsenBench(ctx, px, py);
        break;
      case 'ember_cliff_cascade':
        drawEmberCliffCascade(ctx, px, py);
        break;
      case 'ember_forge_shrine':
        drawEmberForgeShrine(ctx, px, py);
        break;
      case 'ember_hearth_anvil':
        drawEmberHearthAnvil(ctx, px, py);
        break;
      case 'glow_shroom':
        drawGlowShroomCluster(ctx, px, py);
        break;
      case 'outpost_boathouse':
        drawSeasideBoathouse(ctx, px, py);
        break;
      case 'outpost_pavilion':
        drawLakesideSakuraPavilion(ctx, px, py);
        break;
      case 'outpost_cabin':
        drawRouteRangerCabin(ctx, px, py);
        break;
      case 'sea_stack':
        drawSeaStackRock(ctx, px, py);
        break;
      case 'lily_pad':
        drawWaterLilyPadCluster(ctx, px, py);
        break;
      case 'reeds':
        helpers.drawReeds(ctx, px, py);
        break;
      case 'torii':
        helpers.drawToriiGate(ctx, (d.x - 1) * TILE_SIZE, (d.y - 1) * TILE_SIZE);
        break;
      case 'ruin_pillar':
        helpers.drawAncientPillar(ctx, px, (d.y - 1) * TILE_SIZE);
        break;
      case 'bench':
        helpers.drawBench(ctx, px, py);
        break;
      case 'picnic':
        helpers.drawPicnicSet(ctx, px, py);
        break;
    }
  }

  const found = getFoundHiddenPokeballs();
  for (const item of HIDDEN_POKEBALL_ITEMS) {
    if (found.has(item.id)) continue;
    helpers.drawPokeballItem(ctx, item.x * TILE_SIZE, item.y * TILE_SIZE);
  }
}
