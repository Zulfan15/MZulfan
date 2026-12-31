import { Tile, type TownMap } from './types';
import { TILE_SIZE, drawPikachu } from './sprites';
export { drawPikachu };
import { MAP_W, MAP_H, TOWN_OFFSET_X, DIGI_GATE_PORTAL } from './map';
import {
  getExplicitStairsDirFromTileKey,
  isCliffStairsTileKey,
  townConfig,
  type SpawnableTemplate,
  type TileTypeKey,
} from './townConfig';
import {
  renderCastleFlagstoneTile,
  renderDrawbridgeWoodTile,
  renderMedievalBuildingByType,
  renderMedievalPropByType,
  renderRoyalCarpetTile,
  renderTudorCobbleTile,
} from './kingdomAssets';
import {
  renderAutoCliffTile,
  renderBridgeTile,
  renderCliffStairsTile,
  renderFlowerMeadowTile,
  renderLedgeTile,
  renderNaturalDirtTrailTile,
  renderOrganicTallGrassTile,
  renderPlazaRuinsTile,
  renderSandBeachTile,
  renderShallowWaterTile,
  renderTerrainSmoothTransitions,
  renderWaterbankRims,
  renderWaterfallChuteTile,
  renderWorldBiomeDecorations,
} from './world/townBiomeRenderer';
import { renderTownPocketLandmarksStatic } from './world/townPocketLandmarks';
import {
  getPlateauGrassColor,
  getTownElevationAt,
  prepareTownCliffs,
  renderCliffCastShadows,
} from './world/townCliffRenderer';
import { getWestCoastWaterEdgeX } from './world/townGeography';
import {
  renderPokemonBattleCourt,
  renderPokemonCafeKiosk,
  renderPokemonCenterHQ,
  renderPokemonDevManor,
  renderPokemonGameCornerArcade,
  renderPokemonMartShop,
  renderPokemonNeighbourCottage,
  renderPokemonObservatoryAnnex,
  renderPokemonPlayerHomeManor,
  renderPokemonPlazaFountain,
  renderPokemonRangerTent,
  renderPokemonResearchLab,
  renderPokemonSeasideGazebo,
  renderPokemonTechTower,
} from './world/townPokemonBuildings';

let activeTownMapRef: TownMap | null = null;

/**
 * Procedural 2D Pixel-Art Town Map Generator.
 * Inspired by classic Pokémon Generation 4/5 (Sinnoh/Unova) towns:
 * - Mathematical urban alignment: clear zoning, straight streets, curbs, and symmetrical plazas.
 * - Buildings are neatly aligned along designated street frontages:
 *   1. North Grand Manor (Dev Center) - Centered at X: 16 with a grand symmetrical courtyard.
 *   2. North-East Technology Compound (Research Lab) - At X: 24 with satellite dish & lab glass.
 *   3. West Commercial & Residential Row (Aligned at X: 11):
 *      - Home Manor (Y: 22..28, Door at X: 15)
 *      - Pokémon Center (Y: 31..37, Door at X: 15)
 *      - Poké Mart / Depop (Y: 39..44, Door at X: 15)
 *   4. East Fountain Plaza & Arcade (X: 23..39, Y: 33..43) - Wide paved plaza, circular fountain, Charizard, and modern Arcade.
 *   5. South Outdoor Café Terrace (X: 23..33, Y: 45..53) - Symmetrical 2x2 patio with striped umbrellas for Socials.
 *   6. South-West Seaside Promenade & Garden - Overlooking the ocean with flowerbeds and park benches.
 */

export function createTownBackgroundCanvas(map: TownMap): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = MAP_W * TILE_SIZE;
  canvas.height = MAP_H * TILE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;
  activeTownMapRef = map;
  prepareTownCliffs(map);

  // 1. BASE TERRAIN GRID (Grass meadow, Ocean, Shallows, Golden Beach, Cliffs, Bridges, Ledges, Waterfalls)
  renderBaseTerrain(ctx, map);

  // 2. ROADS, PATHS, AND STONE PLAZAS (Stone aprons, Cobblestones, Fountain Plaza, Promenade, Contest Stage)
  renderRoadsAndPlazas(ctx, map);

  // Custom painted tiles (Floor brush overrides painted by user in editor)
  renderCustomTileOverrides(ctx);

  // 2a-0. 3D Recessed Earth/Stone Waterbank Rims along inland rivers, ponds & Mirror Lake
  renderWaterbankRims(ctx, map);

  // 2a. 3D Cliff Cast Shadows & Fallen Rubble onto lower ground & roads
  renderCliffCastShadows(ctx, map);

  // 2b. 3D Beveled Stone Curbs & Organic Grass Fringe (Run AFTER custom tile overrides so zero ghost/cut curbs occur!)
  renderPathCurbsAndGrassFringe(ctx, map);

  // 2c. Sub-tile Rounded Street Corners & 45° Diagonal Trail Fillets (eliminates 16x16 staircase jaggies!)
  renderTerrainSmoothTransitions(ctx, map);

  // 3. BOUNDARY FOREST (Lush boundary canopy trees drawn on top of Tile.TREE border surfaces)
  renderLushBoundaryForest(ctx, map);

  // 4. CONNECTED FENCES (Tile-connected, override-aware, crisp Pokémon wrought-iron fences)
  renderAllConnectedFences(ctx, map);

  // 5. FOLIAGE, HEDGES, AND PLANTERS (Non-overlapping perimeter hedges, Planters, Manicured trees)
  renderFoliageFencesAndPlanters(ctx);

  // 6. BUILDINGS (All buildings, kiosks, gazebo, canopies with crisp pixel-art architecture)
  renderAllBuildings(ctx);

  // 7. DECORATIVE PROPS, BIOME TREES & ACCESSORIES
  renderPropsAndStreetware(ctx, map);

  // 8. INTERACTIVE POCKET LANDMARKS (Yatai Stall, Alolan Surf Hut, Sakura Tea Pavilion, Apricorn Workshop, Poké-Balloon Pad, Twinleaf Wishing Well)
  renderTownPocketLandmarksStatic(ctx);

  return canvas;
}

// ==========================================
// 1. BASE TERRAIN & WATER RENDERING
// ==========================================
function renderBaseTerrain(ctx: CanvasRenderingContext2D, map: TownMap) {
  // A. Unified warm Pokémon meadow grass base (Zero black/dark seams!)
  ctx.fillStyle = '#67b346';
  ctx.fillRect(0, 0, MAP_W * TILE_SIZE, MAP_H * TILE_SIZE);

  // B. Tile-by-tile base terrain (Grass, Tall Grass, Ocean, Forest Floor)
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const tile = map.ground[y * MAP_W + x];
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;

      switch (tile) {
        case Tile.GRASS:
        case Tile.FENCE: {
          // Rich multi-layered HGSS meadow grass with clover cushions & dainty blossoms!
          const elev = getTownElevationAt(map, x, y);
          ctx.fillStyle = getPlateauGrassColor(elev, x, y);
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

          const gh = Math.abs(x * 19 + y * 37);
          if (gh % 4 === 0) {
            ctx.fillStyle = '#4f9934';
            ctx.fillRect(px + 3 + (gh % 6), py + 5 + ((gh >> 2) % 5), 2, 3);
            ctx.fillStyle = '#84d65c';
            ctx.fillRect(px + 5 + (gh % 6), py + 4 + ((gh >> 2) % 5), 1, 3);
          } else if (gh % 7 === 0) {
            // 3-leaf clover patch
            const cx = px + 4 + (gh % 7);
            const cy = py + 6 + (gh % 5);
            ctx.fillStyle = '#488f2e';
            ctx.fillRect(cx, cy + 1, 4, 2);
            ctx.fillRect(cx + 1, cy, 2, 3);
            ctx.fillStyle = '#7ed156';
            ctx.fillRect(cx + 1, cy, 1, 1);
          }
          if ((x * 11 + y * 17) % 13 === 0) {
            const fc = (x + y) % 4;
            ctx.fillStyle =
              fc === 0 ? '#fef08a' : fc === 1 ? '#fda4af' : fc === 2 ? '#ffffff' : '#93c5fd';
            ctx.fillRect(px + 5 + (gh % 5), py + 7 + (gh % 4), 2, 2);
            ctx.fillStyle = '#4d9632';
            ctx.fillRect(px + 5 + (gh % 5), py + 9 + (gh % 4), 1, 1);
          }
          break;
        }

        case Tile.TREE: {
          // Lush Woodland Forest Floor: warm, harmonized shaded grass blending into the meadow
          const isAlt = (x + y) % 2 === 0;
          ctx.fillStyle = isAlt ? '#5ca339' : '#529930';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

          // Organic canopy dapple shade & moss patches
          if ((x * 7 + y * 13) % 4 === 0) {
            ctx.fillStyle = '#417d24';
            ctx.fillRect(px + 2, py + 3, 5, 4);
          }
          if ((x * 11 + y * 7) % 5 === 0) {
            ctx.fillStyle = '#6fc047';
            ctx.fillRect(px + 8, py + 5, 2, 2);
          }
          break;
        }

        case Tile.TALL: {
          renderOrganicTallGrassTile(ctx, map, px, py, x, y);
          break;
        }

        case Tile.WATER: {
          // Ocean Coast, Mirror Lake & Crystal River Deep Water
          renderOceanTile(ctx, px, py, x, y);
          break;
        }

        case Tile.SHALLOW_WATER: {
          renderShallowWaterTile(ctx, map, px, py, x, y);
          break;
        }

        case Tile.SAND: {
          renderSandBeachTile(ctx, map, px, py, x, y);
          break;
        }

        case Tile.DIRT_PATH: {
          renderNaturalDirtTrailTile(ctx, map, px, py, x, y);
          break;
        }

        case Tile.FLOWER: {
          renderFlowerMeadowTile(ctx, px, py, x, y);
          break;
        }

        case Tile.PLAZA: {
          renderPlazaRuinsTile(ctx, px, py, x, y, map);
          break;
        }

        case Tile.CLIFF: {
          renderAutoCliffTile(ctx, map, px, py, x, y);
          break;
        }

        case Tile.CLIFF_STAIRS: {
          renderCliffStairsTile(ctx, px, py, x, y);
          break;
        }

        case Tile.BRIDGE: {
          renderBridgeTile(ctx, map, px, py, x, y);
          break;
        }

        case Tile.LEDGE: {
          renderLedgeTile(ctx, px, py, x, y);
          break;
        }

        case Tile.WATERFALL: {
          renderWaterfallChuteTile(ctx, px, py, x, y);
          break;
        }
      }
    }
  }
}

// ==========================================
// 2. ROADS, PATHS & STONE PLAZAS PIPELINE
// ==========================================
function renderRoadsAndPlazas(ctx: CanvasRenderingContext2D, map: TownMap) {
  // A. Paved Roads & Cobblestone Pavers
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const tile = map.ground[y * MAP_W + x];
      if (tile === Tile.PATH) {
        renderCobbleTile(ctx, x * TILE_SIZE, y * TILE_SIZE, x, y);
      }
    }
  }

  // B. Specialized District Ground Surfaces & Building Doorstep Stepping-Stone Mats
  renderTownPriorityPlazas(ctx);
  renderContestStageGround(ctx);
  renderBuildingDoorstepMats(ctx, map);
}

function renderTownPriorityPlazas(ctx: CanvasRenderingContext2D) {
  ctx.save();
  // 1. Solgaleo Radiant Sunburst Marble Belvedere (64..68, 20..23) centered beneath Solgaleo (66, 21)
  const sbX = 64 * TILE_SIZE;
  const sbY = 20 * TILE_SIZE;
  const sbW = 5 * TILE_SIZE;
  const sbH = 4 * TILE_SIZE;
  ctx.fillStyle = '#9a7b4f';
  ctx.fillRect(sbX, sbY, sbW, sbH);
  ctx.fillStyle = '#f5efe2';
  ctx.fillRect(sbX + 2, sbY + 2, sbW - 4, sbH - 4);
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(sbX + 4, sbY + 4, sbW - 8, sbH - 8);

  // 12-Ray Golden Sunsteel Medallion centered beneath Solgaleo (66.5, 22.0)
  const sunX = sbX + sbW / 2;
  const sunY = sbY + sbH / 2 + 2;
  ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 22, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.strokeStyle = i % 2 === 0 ? '#f59e0b' : '#fde047';
    ctx.lineWidth = i % 2 === 0 ? 2 : 1.2;
    ctx.beginPath();
    ctx.moveTo(sunX + Math.cos(a) * 9, sunY + Math.sin(a) * 9);
    ctx.lineTo(sunX + Math.cos(a) * 20, sunY + Math.sin(a) * 20);
    ctx.stroke();
  }
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Mossy rock-spring spout feeding Central Park Koi Lagoon at (41..42, 28) + Lagoon Lily Pads & Crimson Bridge Rails!
  for (const rx of [40.8 * TILE_SIZE, 42.6 * TILE_SIZE]) {
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(rx + 4, 28 * TILE_SIZE + 6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#65a30d';
    ctx.fillRect(rx + 2, 28 * TILE_SIZE + 2, 4, 2);
  }
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(41.5 * TILE_SIZE - 4, 28 * TILE_SIZE, 8, 12);
  // Park Koi Lagoon Lily Pads & Crimson Bridge Balustrades (39..42, 35)
  for (const [lx, ly] of [
    [41.2, 30.8],
    [43.1, 32.2],
    [38.3, 39.2],
    [41.2, 40.5],
  ]) {
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(lx * TILE_SIZE, ly * TILE_SIZE, 4.2, 0.3, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(lx * TILE_SIZE - 1, ly * TILE_SIZE - 2, 2.5, 2.5);
  }
  const brX = 39 * TILE_SIZE;
  const brY = 35 * TILE_SIZE;
  const brW = 4 * TILE_SIZE;
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(brX, brY, brW, 3);
  ctx.fillRect(brX, brY + 13, brW, 3);
  ctx.fillStyle = '#facc15';
  for (const postX of [brX, brX + 21, brX + 42, brX + brW - 3]) {
    ctx.fillRect(postX, brY - 1, 3, 4);
    ctx.fillRect(postX, brY + 12, 3, 4);
  }

  // 2. Wishing-Bell Floral Rotunda Mosaic (29..35, 51..56 around Fountain center 32, 54)
  const fountain = townConfig.getBuilding('fountain');
  if (!fountain || !fountain.hidden) {
    const fcx = ((fountain ? fountain.x : 30) + 2) * TILE_SIZE;
    const fcy = ((fountain ? fountain.y : 52) + 2) * TILE_SIZE;
    // Outer Circular Rose-Travertine & Gold Compass Rotunda Pavement (eliminates raw boxy grey square!)
    ctx.fillStyle = '#854d0e';
    ctx.beginPath();
    ctx.arc(fcx, fcy, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5ebe0';
    ctx.beginPath();
    ctx.arc(fcx, fcy, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(fcx, fcy, 40, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fce7f3';
    ctx.beginPath();
    ctx.arc(fcx, fcy, 36, 0, Math.PI * 2);
    ctx.fill();
    // 8 Radial Rose-Gold Mosaic Petals around the Fountain Basin
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const px = fcx + Math.cos(ang) * 37;
      const py = fcy + Math.sin(ang) * 37;
      ctx.fillStyle = i % 2 === 0 ? '#f43f5e' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Starlight Floral Promenade Runner linking East to Celestial Sundial Bridge (35..37, 53)
    ctx.fillStyle = '#eab308';
    ctx.fillRect(35 * TILE_SIZE - 4, 53 * TILE_SIZE + 2, 3 * TILE_SIZE + 4, 12);
    ctx.fillStyle = '#fdf2f8';
    ctx.fillRect(35 * TILE_SIZE - 4, 53 * TILE_SIZE + 4, 3 * TILE_SIZE + 4, 8);
  }

  // 3. Castelia Café Barista Terracotta & Honey-Cedar Sidewalk Terrace (52..59, 28..32)
  const kiosk = townConfig.getBuilding('kiosk');
  if (!kiosk || !kiosk.hidden) {
    const tx0 = 52 * TILE_SIZE + 2;
    const ty0 = 28 * TILE_SIZE + 6;
    const tw = 8 * TILE_SIZE - 4;
    const th = 4.6 * TILE_SIZE;
    ctx.fillStyle = '#78350f';
    ctx.fillRect(tx0, ty0, tw, th);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(tx0 + 1, ty0 + 1, tw - 2, th - 2);
    for (let ry = 0; ry < Math.floor(th - 6); ry += 8) {
      for (let rx = 0; rx < Math.floor(tw - 6); rx += 8) {
        ctx.fillStyle = ((rx + ry) / 8) % 2 === 0 ? '#fff7ed' : '#fed7aa';
        ctx.fillRect(tx0 + 3 + rx, ty0 + 3 + ry, 8, 8);
      }
    }
  }
  ctx.restore();
}

function renderBuildingDoorstepMats(ctx: CanvasRenderingContext2D, map: TownMap) {
  // Grounds every Town Core building with warm carved flagstones & floral planters at its doorway!
  const doorIds = ['lab', 'annex', 'office', 'arcade', 'reception', 'villa', 'home', 'shop'];
  const isStairsTile = (tx: number, ty: number) => {
    if (tx < 0 || ty < 0 || tx >= map.w || ty >= map.h) return false;
    const ov = townConfig.getTileOverride(tx, ty);
    if (ov) return isCliffStairsTileKey(ov);
    return map.ground[ty * map.w + tx] === Tile.CLIFF_STAIRS;
  };
  ctx.save();
  for (const id of doorIds) {
    const b = townConfig.getBuilding(id);
    if (!b || b.hidden) continue;
    const dx = b.doorX ?? b.x + Math.floor(b.w / 2);
    const dy = b.doorY ?? b.y + b.h - 1;
    // Never paint the doorstep apron over a staircase (it hid the Lab-side stair treads!)
    if (isStairsTile(dx - 1, dy + 1) || isStairsTile(dx, dy + 1) || isStairsTile(dx + 1, dy + 1)) {
      continue;
    }
    const matX = (dx - 1) * TILE_SIZE + 2;
    const matY = (dy + 1) * TILE_SIZE;
    // Stepping-stone welcome apron linking door to cobblestone street
    ctx.fillStyle = '#9c9283';
    ctx.fillRect(matX, matY, 44, 12);
    ctx.fillStyle = '#ebe5da';
    ctx.fillRect(matX + 1, matY + 1, 20, 9);
    ctx.fillRect(matX + 23, matY + 1, 20, 9);
    ctx.fillStyle = '#faf8f4';
    ctx.fillRect(matX + 2, matY + 1, 18, 2);
    ctx.fillRect(matX + 24, matY + 1, 18, 2);
  }
  ctx.restore();
}

// ───────────────────────── Cobblestones & Specialized Plazas ─────────────────────────
// ───────────────────────── Cobblestones & Specialized Plazas ─────────────────────────
function renderCobbleTile(ctx: CanvasRenderingContext2D, px: number, py: number, x: number, y: number) {
  const lx = x - TOWN_OFFSET_X;
  // 1. Shifted Outdoor Café Bistro Patio (French terracotta & porcelain checkerboard at local X: 34..42, Y: 48..55)
  if (lx >= 34 && lx <= 42 && y >= 48 && y <= 55) {
    renderCafePatioTile(ctx, px, py, x, y);
    return;
  }

  // 2. Dev Center Ceremonial Manor Courtyard (local X: 11..20, Y: 11..17)
  if (lx >= 11 && lx <= 20 && y >= 11 && y <= 17) {
    renderDevCourtyardTile(ctx, px, py, x, y);
    return;
  }

  // 3. Authentic HGSS/BW Warm Cream-Limestone Rounded Cobblestone Streets (Reference 2 style!)
  renderStreetCobbleTile(ctx, px, py, x, y);
}

function renderMeadowGrassTile(ctx: CanvasRenderingContext2D, px: number, py: number, x: number, y: number) {
  ctx.fillStyle = getPlateauGrassColor(1, x, y);
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  if ((x * 7 + y * 13) % 5 === 0) {
    ctx.fillStyle = '#4f9432';
    ctx.fillRect(px + 4, py + 5, 2, 3);
    ctx.fillStyle = '#78c755';
    ctx.fillRect(px + 6, py + 3, 1, 3);
  }
  if ((x * 11 + y * 17) % 19 === 0) {
    ctx.fillStyle = (x + y) % 3 === 0 ? '#ffea75' : (x + y) % 3 === 1 ? '#ff6b6b' : '#ffffff';
    ctx.fillRect(px + 5, py + 8, 2, 2);
  }
}

function renderDevCourtyardTile(ctx: CanvasRenderingContext2D, px: number, py: number, x: number, y: number) {
  const lx = x - TOWN_OFFSET_X;

  // Central royal ceremonial runner (local X: 15..16 = world X: 41..42, continuous from Manor doors Y=11 to Grand Stairs Y=17)
  const isCenterRunner = (lx === 15 || lx === 16) && y >= 11 && y <= 17;
  if (isCenterRunner) {
    ctx.fillStyle = (x + y) % 2 === 0 ? '#fdfbf6' : '#f6f0e2';
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

    // Lateral border stripes in imperial gold-bronze with warm champagne highlight
    if (lx === 15) {
      ctx.fillStyle = '#c29b38';
      ctx.fillRect(px, py, 2, TILE_SIZE);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(px + 2, py, 1, TILE_SIZE);
    }
    if (lx === 16) {
      ctx.fillStyle = '#c29b38';
      ctx.fillRect(px + 14, py, 2, TILE_SIZE);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(px + 13, py, 1, TILE_SIZE);
    }

    ctx.fillStyle = '#d5caa0';
    ctx.fillRect(px + 3, py + 7, 10, 1);
    ctx.fillRect(px + 3, py + 15, 10, 1);
    return;
  }

  // Palace stone plinth apron flanking the Manor entrance stairs (Y: 11)
  if (y < 12) {
    const isAlt = (x + y) % 2 === 0;
    ctx.fillStyle = isAlt ? '#ddd1bf' : '#cfc2ae';
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fillRect(px, py, TILE_SIZE, 1);
    ctx.fillRect(px, py, 1, TILE_SIZE);
    ctx.fillStyle = '#a39582';
    ctx.fillRect(px, py + 15, TILE_SIZE, 1);
    ctx.fillRect(px + 15, py, 1, TILE_SIZE);
    return;
  }

  // Clean outer sandstone frame along West (lx=11 / X=37), East (lx=20 / X=46), and South (Y=17 outside 4-tile stairs 40..43)
  const isBorder = lx === 11 || lx === 20 || (y === 17 && (lx < 14 || lx > 17));
  if (isBorder) {
    ctx.fillStyle = (x + y) % 2 === 0 ? '#c9b9a6' : '#bca995';
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(px, py, TILE_SIZE, 1);
    ctx.fillRect(px, py, 1, TILE_SIZE);
    ctx.fillStyle = '#9b8a78';
    ctx.fillRect(px, py + 15, TILE_SIZE, 1);
    ctx.fillRect(px + 15, py, 1, TILE_SIZE);
    return;
  }

  // Sunlit palace courtyard parterre flagstones
  const isAlt = (x + y) % 2 === 0;
  ctx.fillStyle = isAlt ? '#efe8da' : '#e6dece';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.fillRect(px + 1, py + 1, 14, 1);
  ctx.fillStyle = '#cbbca9';
  ctx.fillRect(px, py + 15, TILE_SIZE, 1);
  ctx.fillRect(px + 15, py, 1, TILE_SIZE);

  // Geometric sandstone inlay flanking the Royal Runner (world X: 40 & 43) or subtle parterre diamonds
  if (lx === 14 || lx === 17) {
    ctx.fillStyle = 'rgba(194, 155, 56, 0.24)';
    ctx.fillRect(px + 6, py + 6, 4, 4);
    ctx.fillStyle = '#faf5e8';
    ctx.fillRect(px + 7, py + 7, 2, 2);
  } else if ((x + y) % 3 === 0) {
    ctx.fillStyle = '#dcd0be';
    ctx.fillRect(px + 6, py + 6, 4, 4);
  }
}

function renderLabCampusTile(ctx: CanvasRenderingContext2D, px: number, py: number, x: number, y: number) {
  // Clean modern high-tech stone pavers with subtle grid joints (Research Lab Apron & Campus)
  const isAlt = (x + y) % 2 === 0;
  ctx.fillStyle = isAlt ? '#e5e7eb' : '#d1d5db';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  // Clean light mortar joints
  ctx.fillStyle = '#9ca3af';
  ctx.fillRect(px, py + TILE_SIZE - 1, TILE_SIZE, 1);
  ctx.fillRect(px + TILE_SIZE - 1, py, 1, TILE_SIZE);

  // Subtle highlight line on top and left
  ctx.fillStyle = '#f9fafb';
  ctx.fillRect(px, py, TILE_SIZE, 1);
  ctx.fillRect(px, py, 1, TILE_SIZE);

  // Clean center tech tile dot for campus look
  if ((x + y) % 3 === 0) {
    ctx.fillStyle = '#6b7280';
    ctx.fillRect(px + 7, py + 7, 2, 2);
  }
}

function renderCafePatioTile(ctx: CanvasRenderingContext2D, px: number, py: number, x: number, y: number) {
  // Framed Tuscan Terracotta, Cream-Porcelain & Sandstone Patio Courtyard (60..68, 48..55)
  const lx = x - TOWN_OFFSET_X;
  const isBorder = lx === 34 || lx === 42 || y === 48 || y === 55;
  if (isBorder) {
    ctx.fillStyle = (x + y) % 2 === 0 ? '#9a5b3c' : '#854a2e';
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = '#fde68a';
    if (y === 48) ctx.fillRect(px, py + 1, TILE_SIZE, 1);
    if (y === 55) ctx.fillRect(px, py + 14, TILE_SIZE, 1);
    if (lx === 34) ctx.fillRect(px + 1, py, 1, TILE_SIZE);
    if (lx === 42) ctx.fillRect(px + 14, py, 1, TILE_SIZE);
    return;
  }

  const isTileA = (x + y) % 2 === 0;
  ctx.fillStyle = isTileA ? '#e29572' : '#fbf5ea';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  ctx.fillStyle = isTileA ? 'rgba(255, 255, 255, 0.25)' : 'rgba(255, 255, 255, 0.6)';
  ctx.fillRect(px, py, TILE_SIZE, 1);
  ctx.fillRect(px, py, 1, TILE_SIZE);

  ctx.fillStyle = isTileA ? '#b06544' : '#c8bcae';
  ctx.fillRect(px, py + 15, TILE_SIZE, 1);
  ctx.fillRect(px + 15, py, 1, TILE_SIZE);
}

function renderStreetCobbleTile(ctx: CanvasRenderingContext2D, px: number, py: number, x: number, y: number) {
  // Reference 2 style: bright, warm cream-limestone irregular rounded cobbles!
  const h = Math.abs(x * 19 + y * 31);
  ctx.fillStyle = h % 3 === 0 ? '#ebe6dc' : h % 3 === 1 ? '#e5dfd4' : '#ded7ca';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  // Draw 4 rounded organic stone cobbles per 16x16 tile
  const stones: readonly [number, number, number, number][] =
    y % 2 === 0
      ? [
        [1, 1, 7, 6],
        [9, 1, 6, 6],
        [0, 9, 5, 6],
        [6, 9, 9, 6],
      ]
      : [
        [0, 1, 5, 6],
        [6, 1, 9, 6],
        [2, 9, 7, 6],
        [10, 9, 5, 6],
      ];

  for (let i = 0; i < stones.length; i++) {
    const [sx, sy, sw, sh] = stones[i];
    // Soft warm stone mortar outline around rounded corners
    ctx.fillStyle = '#c4bbb0';
    ctx.fillRect(px + sx, py + sy + sh, sw, 1);
    ctx.fillRect(px + sx + sw - 1, py + sy + 1, 1, sh - 1);
    // Bright sunlit limestone face
    ctx.fillStyle = (h + i) % 2 === 0 ? '#f4f0e8' : '#ece6db';
    ctx.fillRect(px + sx + 1, py + sy, sw - 2, sh);
    ctx.fillRect(px + sx, py + sy + 1, sw - 1, sh - 2);
    // Top specular stone highlight
    ctx.fillStyle = '#faf8f4';
    ctx.fillRect(px + sx + 1, py + sy, Math.max(2, sw - 3), 1);
  }
}

// ───────────────────────── 3D Curbs & Grass Fringe Blending ─────────────────────────
export function isTilePaved(map: TownMap, x: number, y: number): boolean {
  if (x < 0 || x >= map.w || y < 0 || y >= map.h) return false;
  // Contest stage footprint is always paved
  const contest = townConfig.getBuilding('contest');
  if (contest && !contest.hidden && x >= contest.x && x < contest.x + contest.w && y >= contest.y && y < contest.y + contest.h) {
    return true;
  }
  // Outdoor Café Bistro Patio is always paved (shifted by TOWN_OFFSET_X)
  if (x >= 34 + TOWN_OFFSET_X && x <= 42 + TOWN_OFFSET_X && y >= 48 && y <= 55) {
    return true;
  }
  // Custom tile overrides from editor
  const override = townConfig.getTileOverride(x, y);
  if (override === 'dev_paver' || override === 'lab_paver' || override === 'cobble' || override === 'walkable_override') {
    return true;
  }
  if (override !== null && override !== undefined) return false;
  return map.ground[y * map.w + x] === Tile.PATH;
}

export function isTileGrass(map: TownMap, x: number, y: number): boolean {
  if (x < 0 || x >= map.w || y < 0 || y >= map.h) return false;
  // Contest stage footprint is paved (never grass)
  const contest = townConfig.getBuilding('contest');
  if (contest && !contest.hidden && x >= contest.x && x < contest.x + contest.w && y >= contest.y && y < contest.y + contest.h) {
    return false;
  }
  // Outdoor Café Bistro Patio is paved (never grass)
  if (x >= 34 + TOWN_OFFSET_X && x <= 42 + TOWN_OFFSET_X && y >= 48 && y <= 55) {
    return false;
  }
  // Custom tile overrides from editor
  const override = townConfig.getTileOverride(x, y);
  if (override === 'grass' || override === 'tall_grass') return true;
  if (override !== null && override !== undefined) return false;
  const g = map.ground[y * map.w + x];
  return g === Tile.GRASS || g === Tile.FLOWER;
}

function renderPathCurbsAndGrassFringe(ctx: CanvasRenderingContext2D, map: TownMap) {
  const contest = townConfig.getBuilding('contest');
  ctx.save();
  for (let y = 0; y < map.h; y++) {
    for (let x = 0; x < map.w; x++) {
      // Never draw curbs or grass fringe blades on top of Contest Stage
      if (contest && !contest.hidden && x >= contest.x && x < contest.x + contest.w && y >= contest.y && y < contest.y + contest.h) {
        continue;
      }
      // Never draw curbs or grass fringe blades on top of Café Bistro Patio
      if (x >= 34 + TOWN_OFFSET_X && x <= 42 + TOWN_OFFSET_X && y >= 48 && y <= 55) {
        continue;
      }

      if (!isTilePaved(map, x, y)) continue;
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;

      const hasGrassTop = y > 0 && isTileGrass(map, x, y - 1);
      const hasGrassBottom = y < map.h - 1 && isTileGrass(map, x, y + 1);
      const hasGrassLeft = x > 0 && isTileGrass(map, x - 1, y);
      const hasGrassRight = x < map.w - 1 && isTileGrass(map, x + 1, y);

      const curbFace = '#b8aa97';
      const curbBevel = '#ede4d4';
      const curbShadow = '#827464';

      if (hasGrassTop) {
        ctx.fillStyle = curbShadow;
        ctx.fillRect(px, py, TILE_SIZE, 2);
        ctx.fillStyle = curbFace;
        ctx.fillRect(px, py + 1, TILE_SIZE, 2);
        ctx.fillStyle = curbBevel;
        ctx.fillRect(px, py + 2, TILE_SIZE, 1);

        // Natural grass fringe serration spilling over curb
        ctx.fillStyle = '#67b346';
        for (let i = 0; i < TILE_SIZE; i += 3) {
          const bladeH = ((x * 5 + i * 3) % 3) + 1;
          ctx.fillRect(px + i, py, 2, bladeH);
        }
      }

      if (hasGrassBottom) {
        ctx.fillStyle = curbBevel;
        ctx.fillRect(px, py + 13, TILE_SIZE, 1);
        ctx.fillStyle = curbFace;
        ctx.fillRect(px, py + 14, TILE_SIZE, 2);
        ctx.fillStyle = curbShadow;
        ctx.fillRect(px, py + 15, TILE_SIZE, 1);

        ctx.fillStyle = '#5da83e';
        for (let i = 1; i < TILE_SIZE; i += 3) {
          const bladeH = ((x * 7 + i * 5) % 3) + 1;
          ctx.fillRect(px + i, py + 16 - bladeH, 2, bladeH);
        }
      }

      if (hasGrassLeft) {
        ctx.fillStyle = curbShadow;
        ctx.fillRect(px, py, 2, TILE_SIZE);
        ctx.fillStyle = curbFace;
        ctx.fillRect(px + 1, py, 2, TILE_SIZE);
        ctx.fillStyle = curbBevel;
        ctx.fillRect(px + 2, py, 1, TILE_SIZE);

        ctx.fillStyle = '#67b346';
        for (let j = 0; j < TILE_SIZE; j += 3) {
          const bladeW = ((y * 5 + j * 3) % 3) + 1;
          ctx.fillRect(px, py + j, bladeW, 2);
        }
      }

      if (hasGrassRight) {
        ctx.fillStyle = curbBevel;
        ctx.fillRect(px + 13, py, 1, TILE_SIZE);
        ctx.fillStyle = curbFace;
        ctx.fillRect(px + 14, py, 2, TILE_SIZE);
        ctx.fillStyle = curbShadow;
        ctx.fillRect(px + 15, py, 1, TILE_SIZE);

        ctx.fillStyle = '#5da83e';
        for (let j = 1; j < TILE_SIZE; j += 3) {
          const bladeW = ((y * 7 + j * 5) % 3) + 1;
          ctx.fillRect(px + 16 - bladeW, py + j, bladeW, 2);
        }
      }
    }
  }
  ctx.restore();
}

// ───────────────────────── Ocean & Coastal Promenade ─────────────────────────
function renderOceanTile(ctx: CanvasRenderingContext2D, px: number, py: number, x: number, y: number) {
  // Inland rivers, lakes & town reflection ponds (`x >= 16`) use bright HGSS crystal turquoise!
  if (x >= 16) {
    const wave = Math.sin(x * 0.5 + y * 0.35);
    ctx.fillStyle = wave > 0.2 ? '#43bced' : wave < -0.2 ? '#31a3d6' : '#3ab0e2';
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

    // Subtle submerged river pebble or sunlit ripple
    const h = Math.abs(x * 17 + y * 29);
    if (h % 6 === 0) {
      ctx.fillStyle = 'rgba(26, 98, 138, 0.35)';
      ctx.fillRect(px + 5 + (h % 5), py + 7 + (h % 4), 4, 3);
    }
    if ((x * 3 + y * 7) % 4 === 0) {
      ctx.fillStyle = 'rgba(235, 252, 255, 0.5)';
      ctx.fillRect(px + 2, py + 4, 7, 1);
      ctx.fillRect(px + 7, py + 11, 5, 1);
    }
    return;
  }

  // Far-West Crescent Coral Bay: 3 Bathymetric HGSS Ocean Bands with 2px Checkerboard Dither + Wave Motif!
  const coastEdgeX = getWestCoastWaterEdgeX(y);
  const effectiveEdge = coastEdgeX >= 0 ? coastEdgeX : 10;
  const bandColors = [
    '#2f98db', // 0: Sunlit Coastal Reef
    '#1f6fb2', // 1: Mid-Channel Cerulean
    '#134c82', // 2: Deep Pelagic Sapphire
  ] as const;

  const baseSwell = Math.sin(y * 0.21 + x * 0.33) * 0.85 + Math.cos(y * 0.11 - x * 0.22) * 0.45;
  const centerDist = Math.max(0, effectiveEdge - x + baseSwell);

  // Fast interior fill when well inside one depth tier (outside +-0.65 dither band of thresholds 2.2 & 5.6)
  if (centerDist < 1.55) {
    ctx.fillStyle = bandColors[0];
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  } else if (centerDist > 2.85 && centerDist < 4.95) {
    ctx.fillStyle = bandColors[1];
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  } else if (centerDist > 6.25) {
    ctx.fillStyle = bandColors[2];
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  } else {
    // 2px checkerboard pixel dither across depth transitions (zero 16px staircase jumps)
    for (let sy = 0; sy < TILE_SIZE; sy += 2) {
      const wy = y + sy / TILE_SIZE;
      const edgeY = getWestCoastWaterEdgeX(Math.round(wy));
      const effY = edgeY >= 0 ? edgeY : 10;
      for (let sx = 0; sx < TILE_SIZE; sx += 2) {
        const wx = x + sx / TILE_SIZE;
        const swell = Math.sin(wy * 0.21 + wx * 0.33) * 0.85 + Math.cos(wy * 0.11 - wx * 0.22) * 0.45;
        const dist = Math.max(0, effY - wx + swell);
        const checker = (((px + sx) >> 1) + ((py + sy) >> 1)) & 1;

        let colorIdx: number;
        if (dist < 1.75) {
          colorIdx = 0;
        } else if (dist < 2.55) {
          colorIdx = checker === 0 ? 0 : 1;
        } else if (dist < 5.15) {
          colorIdx = 1;
        } else if (dist < 5.95) {
          colorIdx = checker === 0 ? 1 : 2;
        } else {
          colorIdx = 2;
        }
        ctx.fillStyle = bandColors[colorIdx];
        ctx.fillRect(px + sx, py + sy, 2, 2);
      }
    }
  }

  // Subtle submerged kelp/reef patch in shallow reef tier
  const h = Math.abs(x * 19 + y * 31);
  const band = centerDist < 2.2 ? 0 : centerDist < 5.6 ? 1 : 2;
  if (band === 0 && h % 9 === 0) {
    ctx.fillStyle = 'rgba(12, 64, 108, 0.24)';
    ctx.fillRect(px + 4 + (h % 5), py + 6 + (h % 4), 5, 3);
  }

  // Repeating HGSS 16x16 staggered wave-crest arch & shadow trough motif
  const troughCol = band === 2 ? 'rgba(7, 29, 58, 0.34)' : 'rgba(12, 62, 108, 0.22)';
  const crestCol = band === 2 ? 'rgba(125, 211, 252, 0.24)' : 'rgba(224, 247, 255, 0.40)';
  ctx.fillStyle = troughCol;
  ctx.fillRect(px + 2, py + 5, 6, 1);
  ctx.fillRect(px + 9, py + 13, 6, 1);
  ctx.fillStyle = crestCol;
  ctx.fillRect(px + 3, py + 4, 4, 1);
  ctx.fillRect(px + 2, py + 5, 1, 1);
  ctx.fillRect(px + 7, py + 5, 1, 1);
  ctx.fillRect(px + 10, py + 12, 4, 1);
  ctx.fillRect(px + 9, py + 13, 1, 1);
  ctx.fillRect(px + 14, py + 13, 1, 1);
}

export function drawMaritimeSeaRailing(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  orientation: 'N' | 'E' | 'S' | 'W' = 'N'
) {
  if (orientation === 'E' || orientation === 'W') {
    // Vertical maritime railing (like western promenade)
    // Parapet coping stone
    ctx.fillStyle = '#c5baaa';
    ctx.fillRect(px + 10, py, 2, 16);
    ctx.fillStyle = '#8c7f70';
    ctx.fillRect(px + 9, py, 1, 16);
    // Protective maritime railing
    ctx.fillStyle = '#2d3748';
    ctx.fillRect(px + 12, py, 2, 16); // Top rail
    ctx.fillRect(px + 11, py + 7, 4, 3); // Post
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 12, py + 7, 2, 1); // Post cap highlight
  } else {
    // Horizontal maritime railing (like northern seawall)
    // Parapet coping stone
    ctx.fillStyle = '#c5baaa';
    ctx.fillRect(px, py + 12, TILE_SIZE, 4);
    ctx.fillStyle = '#e8dfd2';
    ctx.fillRect(px, py + 12, TILE_SIZE, 1);
    ctx.fillStyle = '#8c7f70';
    ctx.fillRect(px, py + 15, TILE_SIZE, 1);
    // Protective maritime railing
    ctx.fillStyle = '#2d3748';
    ctx.fillRect(px, py + 10, TILE_SIZE, 2);
    ctx.fillRect(px + 7, py + 10, 2, 4);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 7, py + 9, 2, 1);
  }
}

// ==========================================
// 2. LUSH INTERLOCKING BOUNDARY & WOODLAND FORESTS (HGSS/BW Tight Honeycomb Canopy Sea!)
// ==========================================
function renderLushBoundaryForest(ctx: CanvasRenderingContext2D, map: TownMap) {
  const isEffectiveTree = (tx: number, ty: number): boolean => {
    if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return false;
    if (townConfig.getTileOverride(tx, ty)) return false;
    return map.ground[ty * MAP_W + tx] === Tile.TREE;
  };

  // Pre-shade dense interior Tile.TREE clusters so zero bright grass peeks between overlapping round crowns,
  // while skipping lone/edge 1-tile trees so no stray dark square sticks out beside single trees!
  ctx.fillStyle = '#183d13';
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      if (
        isEffectiveTree(x, y) &&
        (isEffectiveTree(x - 1, y) || isEffectiveTree(x + 1, y)) &&
        (isEffectiveTree(x, y - 1) || isEffectiveTree(x, y + 1))
      ) {
        ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
    }
  }

  // Tight HGSS/BW Honeycomb Packing: every 1 tile vertically (16px!) on staggered (x + y) % 2 === 0!
  // Interior trunks are 100% hidden under the billowing round canopy of the tree in front!
  for (let y = 0; y < MAP_H; y++) {
    for (let x = y & 1; x < MAP_W; x += 2) {
      if (y <= 1 && x >= 10 + TOWN_OFFSET_X && x <= 42 + TOWN_OFFSET_X) continue;
      if (y >= MAP_H - 4 && x >= DIGI_GATE_PORTAL.xMin - 1 && x <= DIGI_GATE_PORTAL.xMax) continue;

      if (!isEffectiveTree(x, y) && !isEffectiveTree(x + 1, y)) continue;

      // Only draw trunk if the space directly south of this tree is open non-forest ground!
      const southHasForest =
        isEffectiveTree(x, y + 1) ||
        isEffectiveTree(x - 1, y + 1) ||
        isEffectiveTree(x + 1, y + 1) ||
        isEffectiveTree(x, y + 2);
      const showTrunk = !southHasForest && y < MAP_H - 1;

      const jitterX = ((x * 7 + y * 13) % 5) - 2;
      const jitterY = ((x * 13 + y * 7) % 5) - 2;
      const drawX = x * TILE_SIZE - 11 + jitterX;
      const drawY = y * TILE_SIZE - 16 + jitterY;
      const hsh = Math.abs(x * 17 + y * 31);
      const isHighlandZone = x >= 69 && y <= 46;
      const isAutumnLakesideOrSouth = y >= 52 || x >= 92;

      // Biome-aware multi-species forest crowns (Alpine Spruce, Autumn Maple, Golden Oak, Wild Sakura & Lush Emerald)!
      let variant: number;
      if (isHighlandZone && hsh % 3 === 0) {
        variant = 5; // Deep Alpine Blue-Spruce Conifer!
      } else if (isAutumnLakesideOrSouth && hsh % 7 === 0) {
        variant = 6; // Russet-Orange Autumn Maple!
      } else if (showTrunk && hsh % 11 === 0) {
        variant = 4; // Wild Sakura Blossom Crown!
      } else if (hsh % 8 === 0) {
        variant = 3; // Sunlit Golden-Olive Maple!
      } else if (hsh % 10 === 0) {
        variant = 5; // Scattered Dark Evergreen Pine!
      } else {
        variant = (x * 11 + y * 5) % 3;
      }

      drawPokemonForestCanopyTree(ctx, drawX, drawY, showTrunk, variant);
    }
  }
}

// ==========================================
// 3. FOLIAGE, HEDGES, MANICURED TREES & FENCES
// ==========================================
export function isTileFence(map: TownMap, x: number, y: number): boolean {
  if (x < 0 || x >= map.w || y < 0 || y >= map.h) return false;
  const override = townConfig.getTileOverride(x, y);
  if (override === 'fence') return true;
  if (override !== null && override !== undefined) return false; // Overridden with grass, floor, etc. -> NOT a fence
  return map.ground[y * map.w + x] === Tile.FENCE;
}

export function renderAllConnectedFences(ctx: CanvasRenderingContext2D, map: TownMap) {
  for (let y = 0; y < map.h; y++) {
    for (let x = 0; x < map.w; x++) {
      if (!isTileFence(map, x, y)) continue;

      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;

      const hasL = isTileFence(map, x - 1, y);
      const hasR = isTileFence(map, x + 1, y);
      const hasU = isTileFence(map, x, y - 1);
      const hasD = isTileFence(map, x, y + 1);

      drawSingleConnectedFenceTile(ctx, px, py, hasL, hasR, hasU, hasD);
    }
  }
}

function drawSingleConnectedFenceTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  hasL: boolean,
  hasR: boolean,
  hasU: boolean,
  hasD: boolean
) {
  const isHoriz = hasL || hasR || (!hasU && !hasD);
  const isVert = hasU || hasD;

  // Case 1: Purely vertical segment
  if (isVert && !hasL && !hasR) {
    const y1 = hasU ? py : py + 2;
    const y2 = hasD ? py + 16 : py + 14;

    // Ground contact shadow
    if (!hasD) {
      ctx.fillStyle = 'rgba(20, 25, 20, 0.35)';
      ctx.fillRect(px + 4, py + 15, 8, 1);
    }

    // Vertical center post (3px wide: px+6..px+8)
    ctx.fillStyle = '#161722'; // shadow
    ctx.fillRect(px + 8, y1, 1, y2 - y1);
    ctx.fillStyle = '#2b2d42'; // body
    ctx.fillRect(px + 6, y1, 2, y2 - y1);
    ctx.fillStyle = '#454865'; // highlight
    ctx.fillRect(px + 6, y1, 1, y2 - y1);

    // Cross brackets at Y=4 and Y=11
    ctx.fillStyle = '#3d405b';
    ctx.fillRect(px + 4, py + 4, 8, 2);
    ctx.fillRect(px + 4, py + 11, 8, 2);
    ctx.fillStyle = '#161722';
    ctx.fillRect(px + 4, py + 5, 8, 1);
    ctx.fillRect(px + 4, py + 12, 8, 1);

    // Top post cap (if ending at top)
    if (!hasU) {
      ctx.fillStyle = '#454865';
      ctx.fillRect(px + 6, py, 3, 2);
      ctx.fillStyle = '#2b2d42';
      ctx.fillRect(px + 5, py + 1, 5, 2);
    }
    // Bottom footing (if ending at bottom)
    if (!hasD) {
      ctx.fillStyle = '#161722';
      ctx.fillRect(px + 5, py + 13, 5, 2);
    }
    return;
  }

  // Case 2: Horizontal or Junction
  if (isHoriz) {
    const rx1 = hasL ? px : px + 2;
    const rx2 = hasR ? px + 16 : px + 14;
    const rw = rx2 - rx1;

    // Top rail
    ctx.fillStyle = '#5a5e80';
    ctx.fillRect(rx1, py + 5, rw, 1);
    ctx.fillStyle = '#3d405b';
    ctx.fillRect(rx1, py + 6, rw, 1);

    // Bottom rail
    ctx.fillStyle = '#5a5e80';
    ctx.fillRect(rx1, py + 11, rw, 1);
    ctx.fillStyle = '#3d405b';
    ctx.fillRect(rx1, py + 12, rw, 1);

    if (isVert) {
      // Junction / Corner / T-Intersection: Sturdy central junction pillar
      const jy1 = hasU ? py : py + 1;
      const jy2 = hasD ? py + 16 : py + 15;

      ctx.fillStyle = '#161722';
      ctx.fillRect(px + 8, jy1, 2, jy2 - jy1);
      ctx.fillStyle = '#2b2d42';
      ctx.fillRect(px + 6, jy1, 2, jy2 - jy1);
      ctx.fillStyle = '#454865';
      ctx.fillRect(px + 6, jy1, 1, jy2 - jy1);

      if (!hasU) {
        ctx.fillStyle = '#454865';
        ctx.fillRect(px + 6, py, 3, 2);
        ctx.fillStyle = '#2b2d42';
        ctx.fillRect(px + 5, py + 1, 5, 2);
      }
      if (!hasD) {
        ctx.fillStyle = '#161722';
        ctx.fillRect(px + 5, py + 14, 5, 2);
        ctx.fillStyle = 'rgba(20, 25, 20, 0.35)';
        ctx.fillRect(px + 4, py + 15, 7, 1);
      }
    } else {
      // Purely horizontal: Two standard pickets per tile (at px+4 and px+10)
      const pickets = [px + 4, px + 10];
      for (const p of pickets) {
        ctx.fillStyle = '#161722';
        ctx.fillRect(p + 1, py + 2, 1, 13);
        ctx.fillStyle = '#2b2d42';
        ctx.fillRect(p, py + 2, 2, 13);
        ctx.fillStyle = '#454865';
        ctx.fillRect(p, py + 2, 1, 12);
        // Spearhead top
        ctx.fillStyle = '#2b2d42';
        ctx.fillRect(p, py + 1, 2, 1);
      }

      // If left end-cap
      if (!hasL) {
        ctx.fillStyle = '#161722';
        ctx.fillRect(px + 2, py + 1, 1, 14);
        ctx.fillStyle = '#2b2d42';
        ctx.fillRect(px + 1, py + 1, 2, 14);
        ctx.fillStyle = '#454865';
        ctx.fillRect(px + 1, py + 1, 1, 13);
        ctx.fillStyle = '#2b2d42';
        ctx.fillRect(px + 1, py, 3, 2);
      }
      // If right end-cap
      if (!hasR) {
        ctx.fillStyle = '#161722';
        ctx.fillRect(px + 14, py + 1, 1, 14);
        ctx.fillStyle = '#2b2d42';
        ctx.fillRect(px + 13, py + 1, 2, 14);
        ctx.fillStyle = '#454865';
        ctx.fillRect(px + 13, py + 1, 1, 13);
        ctx.fillStyle = '#2b2d42';
        ctx.fillRect(px + 12, py, 3, 2);
      }
    }
  }
}

function renderFoliageFencesAndPlanters(ctx: CanvasRenderingContext2D) {
  renderFoliageAndFences(ctx);
  renderBerryGardenGround(ctx);
  renderBerryGardenFoliage(ctx);
}

function renderFoliageAndFences(ctx: CanvasRenderingContext2D) {
  // A. Symmetrical Manicured Boxwood Hedges (Connected seamlessly with full neighbor awareness):
  renderAllConnectedHedges(ctx);

  // B. Flower Beds & Planters (Managed dynamically from townConfig):
  renderConfiguredFlowerBeds(ctx);

  // C. Manicured Pixel-Art Town Trees (Inside Plazas, Courtyards & Avenues)
  renderManicuredTownTrees(ctx, true);

  // Flagstone garden path leading through the gate to Studio Villa door
  // Only draw if Studio Villa is actually located at its original site (36, 9) and path is not erased/overridden
  const villa = townConfig.getBuilding('villa');
  const isVillaAtOriginal = villa && !villa.hidden && villa.x === 36 && villa.y === 9;
  const isVillaPathOverridden =
    townConfig.getTileOverride(38, 13) !== undefined ||
    townConfig.getTileOverride(38, 14) !== undefined ||
    townConfig.getTileOverride(38, 15) !== undefined;

  if (isVillaAtOriginal && !isVillaPathOverridden) {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(38 * TILE_SIZE, 13 * TILE_SIZE + 10, 16, 24);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(38 * TILE_SIZE, 15 * TILE_SIZE + 15, 16, 1);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(38 * TILE_SIZE + 1, 13 * TILE_SIZE + 11, 14, 1);
  }
}

export function renderConfiguredFlowerBeds(ctx: CanvasRenderingContext2D) {
  const configuredFlowerbeds = townConfig.getBuildings().filter((b) => b.kind === 'flowerbed' && !b.hidden);
  for (const fb of configuredFlowerbeds) {
    if (fb.subType === 'sunflower_bed') {
      drawSunflowerBed(ctx, fb.x * TILE_SIZE, fb.y * TILE_SIZE, fb.w * TILE_SIZE, fb.h * TILE_SIZE);
    } else if (fb.subType === 'lavender_bed') {
      drawLavenderBed(ctx, fb.x * TILE_SIZE, fb.y * TILE_SIZE, fb.w * TILE_SIZE, fb.h * TILE_SIZE);
    } else if (fb.subType === 'rose_bed') {
      drawRoseBed(ctx, fb.x * TILE_SIZE, fb.y * TILE_SIZE, fb.w * TILE_SIZE, fb.h * TILE_SIZE);
    } else {
      drawFlowerBed(ctx, fb.x * TILE_SIZE, fb.y * TILE_SIZE, fb.w * TILE_SIZE, fb.h * TILE_SIZE);
    }
  }
}

export function renderManicuredTownTrees(ctx: CanvasRenderingContext2D, useDefaultFallbacks = true) {
  const configuredTrees = townConfig.getBuildings().filter((b) => b.kind === 'tree' && !b.hidden);
  if (configuredTrees.length > 0) {
    for (const t of configuredTrees) {
      const flipW = t.orientation === 'W';
      if (flipW) {
        const centerX = (t.x + t.w / 2) * TILE_SIZE;
        ctx.save();
        ctx.translate(centerX, 0);
        ctx.scale(-1, 1);
        ctx.translate(-centerX, 0);
      }
      if (t.subType === 'tree_sakura') {
        drawSakuraCherryTree(ctx, t.x * TILE_SIZE - 4, t.y * TILE_SIZE - 8);
      } else if (t.subType === 'tree_pine') {
        drawPineTree(ctx, t.x * TILE_SIZE, t.y * TILE_SIZE);
      } else if (t.subType === 'tree_autumn') {
        drawAutumnTree(ctx, t.x * TILE_SIZE, t.y * TILE_SIZE);
      } else if (t.subType === 'tree_berry') {
        drawBerryTree(ctx, t.x * TILE_SIZE, t.y * TILE_SIZE);
      } else if (t.subType === 'tree_palm') {
        drawPalmTree(ctx, t.x * TILE_SIZE, t.y * TILE_SIZE);
      } else if (t.subType === 'tree_willow') {
        drawWillowTree(ctx, t.x * TILE_SIZE, t.y * TILE_SIZE);
      } else if (t.subType === 'tree_bamboo') {
        drawBambooGrove(ctx, t.x * TILE_SIZE, t.y * TILE_SIZE);
      } else if (t.subType === 'tree_dead') {
        drawDeadwoodTree(ctx, t.x * TILE_SIZE, t.y * TILE_SIZE);
      } else if (t.subType === 'tree_golden') {
        drawGoldenCelestiaTree(ctx, t.x * TILE_SIZE, t.y * TILE_SIZE);
      } else {
        drawPokemonTownTree(ctx, t.x * TILE_SIZE - 4, t.y * TILE_SIZE - 8);
      }
      if (flipW) {
        ctx.restore();
      }
    }
  } else if (useDefaultFallbacks) {
    // Fallback default town trees aligned with canonical courtyard outer corners
    const courtyardTrees = [
      { x: 11 + TOWN_OFFSET_X, y: 12 },
      { x: 11 + TOWN_OFFSET_X, y: 15 },
      { x: 20 + TOWN_OFFSET_X, y: 12 },
      { x: 20 + TOWN_OFFSET_X, y: 15 },
    ];
    for (const t of courtyardTrees) {
      drawPokemonTownTree(ctx, t.x * TILE_SIZE - 4, t.y * TILE_SIZE - 8);
    }
    drawPokemonTownTree(ctx, 5 * TILE_SIZE - 4, 31 * TILE_SIZE - 8);
    drawPokemonTownTree(ctx, 40 * TILE_SIZE - 4, 4 * TILE_SIZE - 8);
    drawPokemonTownTree(ctx, 10 * TILE_SIZE - 4, 28 * TILE_SIZE - 8);
    drawPokemonTownTree(ctx, 10 * TILE_SIZE - 4, 38 * TILE_SIZE - 8);
  }
}

export function isTileHedge(x: number, y: number, mapW = MAP_W, mapH = MAP_H): boolean {
  if (x < 0 || x >= mapW || y < 0 || y >= mapH) return false;

  // 1. Explicit tile override from editor
  const override = townConfig.getTileOverride(x, y);
  if (override === 'hedge') return true;
  if (override !== null && override !== undefined) return false;

  // 2. Custom placed or configured bushes from townConfig
  for (const b of townConfig.getBuildings()) {
    if (b.hidden) continue;
    if (b.kind === 'bush') {
      if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) {
        return true;
      }
    }
  }

  return false;
}

export function renderAllConnectedHedges(ctx: CanvasRenderingContext2D, mapW = MAP_W, mapH = MAP_H) {
  for (let y = 0; y < mapH; y++) {
    for (let x = 0; x < mapW; x++) {
      if (!isTileHedge(x, y, mapW, mapH)) continue;

      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;

      const hasL = isTileHedge(x - 1, y, mapW, mapH);
      const hasR = isTileHedge(x + 1, y, mapW, mapH);
      const hasU = isTileHedge(x, y - 1, mapW, mapH);
      const hasD = isTileHedge(x, y + 1, mapW, mapH);

      drawSingleConnectedHedgeTile(ctx, px, py, hasL, hasR, hasU, hasD);
    }
  }
}

export function drawSingleConnectedHedgeTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  hasL: boolean,
  hasR: boolean,
  hasU: boolean,
  hasD: boolean
) {
  const x = px;
  const y = py;

  ctx.save();

  // 1. Ground contact drop shadow (soft diffused ambient occlusion - only when NO hedge below)
  if (!hasD) {
    ctx.fillStyle = 'rgba(10, 24, 12, 0.4)';
    const shadowStart = hasL ? x : x + 1;
    const shadowEnd = hasR ? x + 16 : x + 15;
    ctx.fillRect(shadowStart, y + 14, shadowEnd - shadowStart, 4);
    const shadowInnerStart = hasL ? x : x + 2;
    const shadowInnerEnd = hasR ? x + 16 : x + 14;
    ctx.fillRect(shadowInnerStart, y + 16, shadowInnerEnd - shadowInnerStart, 3);
  }

  // 2. Deep Underbelly Shading & Organic Base Silhouette (#0f2c14)
  ctx.fillStyle = '#0f2c14';
  const baseL = hasL ? x : x;
  const baseR = hasR ? x + 16 : x + 16;
  const baseT = hasU ? y : y + 2;
  const baseB = hasD ? y + 16 : y + 16;
  ctx.fillRect(baseL, baseT, baseR - baseL, baseB - baseT);

  // 3. Dense Boxwood Shrub Body (Rich Deep Forest Green #1b4a22)
  ctx.fillStyle = '#1b4a22';
  const bodyL = hasL ? x : x + 1;
  const bodyR = hasR ? x + 16 : x + 15;
  const bodyT = hasU ? y : y + 2;
  const bodyB = hasD ? y + 16 : y + 15;
  ctx.fillRect(bodyL, bodyT, bodyR - bodyL, bodyB - bodyT);

  // 4. Midtone Emerald Foliage Mass (#266831)
  ctx.fillStyle = '#266831';
  const midL = hasL ? x : x + 1;
  const midR = hasR ? x + 16 : x + 15;
  const midT = hasU ? y : y + 1;
  const midB = hasD ? y + 16 : y + 13;
  ctx.fillRect(midL, midT, midR - midL, midB - midT);

  // 5. Sunlit Canopy / Top Scalloped Lobes (when !hasU)
  if (!hasU) {
    // Two scalloped lobes per 16px tile: Left (0..8) and Right (8..16)
    // Left Lobe:
    const l1Left = hasL ? x : x + 1;
    const l1Right = x + 8;
    ctx.fillStyle = '#3a8a47';
    ctx.fillRect(l1Left, y, l1Right - l1Left - (hasL ? 0 : 1), 4);
    ctx.fillRect(l1Left, y + 1, l1Right - l1Left, 3);

    // Right Lobe:
    const l2Left = x + 8;
    const l2Right = hasR ? x + 16 : x + 15;
    ctx.fillRect(l2Left, y, l2Right - l2Left - (hasR ? 0 : 1), 4);
    ctx.fillRect(l2Left, y + 1, l2Right - l2Left, 3);

    // Bright sunlit top edge & leaves (#57b567)
    ctx.fillStyle = '#57b567';
    ctx.fillRect(l1Left, y, Math.max(1, l1Right - l1Left - (hasL ? 1 : 2)), 1);
    ctx.fillRect(l1Left + 1, y + 1, Math.max(1, l1Right - l1Left - (hasL ? 2 : 3)), 1);
    ctx.fillRect(l2Left, y, Math.max(1, l2Right - l2Left - (hasR ? 1 : 2)), 1);
    ctx.fillRect(l2Left + 1, y + 1, Math.max(1, l2Right - l2Left - (hasR ? 2 : 3)), 1);

    // Specular leaf glints (#8ce099)
    ctx.fillStyle = '#8ce099';
    ctx.fillRect(x + 3, y, 2, 1);
    ctx.fillRect(x + 11, y, 2, 1);

    // Dapple leaf texture in crown (#4da55b)
    ctx.fillStyle = '#4da55b';
    ctx.fillRect(x + 2, y + 3, 2, 2);
    ctx.fillRect(x + 10, y + 3, 2, 2);

    // Deep leaf shadow (#163b1a)
    ctx.fillStyle = '#163b1a';
    ctx.fillRect(x + 4, y + 5, 2, 2);
    ctx.fillRect(x + 12, y + 5, 2, 2);
  } else {
    // When hasU: Vertical continuity foliage inside tile body
    ctx.fillStyle = '#3a8a47';
    ctx.fillRect(x + 2, y, 12, 16);

    ctx.fillStyle = '#4da55b';
    ctx.fillRect(x + 3, y + 2, 3, 2);
    ctx.fillRect(x + 9, y + 6, 3, 2);
    ctx.fillRect(x + 4, y + 10, 3, 2);

    ctx.fillStyle = '#163b1a';
    ctx.fillRect(x + 7, y + 3, 2, 2);
    ctx.fillRect(x + 3, y + 7, 2, 2);
    ctx.fillRect(x + 10, y + 11, 2, 2);
  }

  // 6. Left edge shading & sun highlights (when !hasL)
  if (!hasL) {
    ctx.fillStyle = '#3a8a47';
    ctx.fillRect(x + 1, y + (hasU ? 0 : 2), 2, hasD ? 16 : 13);
    ctx.fillStyle = '#57b567';
    ctx.fillRect(x + 1, y + (hasU ? 1 : 3), 1, 4);
    ctx.fillRect(x + 1, y + (hasU ? 8 : 9), 1, 3);
    ctx.fillStyle = '#8ce099';
    ctx.fillRect(x + 2, y + (hasU ? 2 : 4), 1, 2);
  }

  // 7. Right edge ambient occlusion (when !hasR)
  if (!hasR) {
    ctx.fillStyle = '#163b1a';
    ctx.fillRect(x + 13, y + (hasU ? 0 : 2), 2, hasD ? 16 : 13);
    ctx.fillStyle = '#0f2c14';
    ctx.fillRect(x + 14, y + (hasU ? 0 : 2), 1, hasD ? 16 : 14);
  }

  // 8. Terminal finials / rounded topiary endcaps
  if (!hasL && hasR && !hasU && !hasD) {
    drawHedgeTerminalFinial(ctx, x, y, 16);
  } else if (hasL && !hasR && !hasU && !hasD) {
    drawHedgeTerminalFinial(ctx, x + 8, y, 16);
  } else if (!hasU && hasD && !hasL && !hasR) {
    drawHedgeTerminalFinial(ctx, x, y, 8);
  } else if (hasU && !hasD && !hasL && !hasR) {
    drawHedgeTerminalFinial(ctx, x, y + 8, 8);
  } else if (!hasL && !hasR && !hasU && !hasD) {
    drawHedgeTerminalFinial(ctx, x, y, 16);
    drawHedgeTerminalFinial(ctx, x + 8, y, 16);
  }

  ctx.restore();
}

function drawHedgeTerminalFinial(ctx: CanvasRenderingContext2D, fx: number, fy: number, fh: number) {
  ctx.fillStyle = '#3a8a47';
  ctx.fillRect(fx + 1, fy, 6, Math.min(fh, 6));
  ctx.fillStyle = '#57b567';
  ctx.fillRect(fx + 2, fy, 4, 2);
  ctx.fillStyle = '#8ce099';
  ctx.fillRect(fx + 2, fy, 2, 1);
}

/**
 * Authentic Pokémon Gen 4/5 Lush Forest Canopy Tree
 * Multi-lobed rounded canopy tree with rich warm emerald greens,
 * sturdy oak trunk, organic berry shrubs on edge trees, and soft ground contact shadow.
 * Size: 32px wide x 36px tall (occupies 2x2 tiles).
 */
export function drawPokemonForestCanopyTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  showTrunk: boolean,
  variant = 0
) {
  // Authentic HGSS/BW Plump Spherical 3-Dome Forest Crown (38px wide x 40px tall)!
  const pals = [
    { out: '#0e290c', deep: '#1c5216', mid: '#318224', lit: '#58b838', hl: '#8ae055', spec: '#baf57d' },
    { out: '#0d260c', deep: '#184a16', mid: '#2a7822', lit: '#4ead34', hl: '#7cd64b', spec: '#b0f075' },
    { out: '#112b0d', deep: '#215718', mid: '#3a8c28', lit: '#64c23e', hl: '#96e65c', spec: '#c6f788' },
    // Variant 3: Sunlit Golden-Olive Maple Crown
    { out: '#24290c', deep: '#455714', mid: '#6f8c1f', lit: '#9ec22f', hl: '#cbe650', spec: '#eef788' },
    // Variant 4: Wild Mountain Sakura-Blossom Edge Crown
    { out: '#4a1228', deep: '#8f244e', mid: '#c94076', lit: '#ee6fa0', hl: '#f9a8ca', spec: '#fdf2f8' },
    // Variant 5: Deep Highland Blue-Spruce / Evergreen Pine Crown
    { out: '#071f1c', deep: '#0f3f38', mid: '#186356', lit: '#278c78', hl: '#4fb89e', spec: '#99f6e4' },
    // Variant 6: Warm Lakeside Russet-Amber Autumn Maple Crown
    { out: '#2e1007', deep: '#7c2d12', mid: '#b45309', lit: '#ea580c', hl: '#fb923c', spec: '#fde047' },
  ];
  const p = pals[Math.abs(variant) % pals.length];

  ctx.save();
  if (showTrunk) {
    // Ground contact oval shadow on front edge of forest
    ctx.fillStyle = 'rgba(12, 34, 10, 0.38)';
    ctx.beginPath();
    ctx.ellipse(x + 19, y + 36, 15, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sturdy dark-outlined oak trunk (ONLY visible on front edge of forest!)
    ctx.fillStyle = '#1f1006';
    ctx.fillRect(x + 14, y + 25, 10, 12);
    ctx.fillStyle = '#5c3318';
    ctx.fillRect(x + 15, y + 25, 8, 11);
    ctx.fillStyle = '#874f28';
    ctx.fillRect(x + 15, y + 26, 3, 9);
  }

  // 1. Crisp Dark Forest-Ink Outer Silhouette around all 3 billowing spherical lobes!
  ctx.fillStyle = p.out;
  ctx.beginPath();
  ctx.arc(x + 11, y + 20, 10.5, 0, Math.PI * 2);
  ctx.arc(x + 27, y + 20, 10.5, 0, Math.PI * 2);
  ctx.arc(x + 19, y + 22, 12, 0, Math.PI * 2);
  ctx.arc(x + 19, y + 11, 11.5, 0, Math.PI * 2);
  ctx.fill();

  // 2. Deep Shaded Foliage Base (Bottom & Lower-Right)
  ctx.fillStyle = p.deep;
  ctx.beginPath();
  ctx.arc(x + 11, y + 19.5, 9.2, 0, Math.PI * 2);
  ctx.arc(x + 27, y + 19.5, 9.2, 0, Math.PI * 2);
  ctx.arc(x + 19, y + 21, 10.6, 0, Math.PI * 2);
  ctx.arc(x + 19, y + 11, 10.2, 0, Math.PI * 2);
  ctx.fill();

  // Internal lobe separation crease so each spherical puff has 3D depth!
  ctx.fillStyle = p.out;
  ctx.fillRect(x + 10, y + 15, 2, 2);
  ctx.fillRect(x + 26, y + 15, 2, 2);

  // 3. Rich Mid-Green Rounded Domes
  ctx.fillStyle = p.mid;
  ctx.beginPath();
  ctx.arc(x + 10.5, y + 18, 7.8, 0, Math.PI * 2);
  ctx.arc(x + 26.5, y + 18, 7.5, 0, Math.PI * 2);
  ctx.arc(x + 18.5, y + 19, 8.8, 0, Math.PI * 2);
  ctx.arc(x + 18.5, y + 10, 9.0, 0, Math.PI * 2);
  ctx.fill();

  // 4. Sunlit Upper-Left Foliage Clusters
  ctx.fillStyle = p.lit;
  ctx.beginPath();
  ctx.arc(x + 9.5, y + 16.5, 5.8, 0, Math.PI * 2);
  ctx.arc(x + 25.5, y + 16.8, 5.0, 0, Math.PI * 2);
  ctx.arc(x + 17.5, y + 8.8, 7.2, 0, Math.PI * 2);
  ctx.arc(x + 17.5, y + 17, 6.2, 0, Math.PI * 2);
  ctx.fill();

  // 5. Vibrant Lime-Green Crown Highlights (Signature HGSS/BW bright rounded tops!)
  ctx.fillStyle = p.hl;
  ctx.beginPath();
  ctx.arc(x + 16.5, y + 7.2, 4.8, 0, Math.PI * 2);
  ctx.arc(x + 8.8, y + 15.2, 3.6, 0, Math.PI * 2);
  ctx.arc(x + 24.8, y + 15.6, 3.0, 0, Math.PI * 2);
  ctx.fill();

  // 6. Crisp Pixel Leaf Specular Clusters
  ctx.fillStyle = p.spec;
  ctx.fillRect(x + 14, y + 4, 5, 2);
  ctx.fillRect(x + 13, y + 6, 3, 2);
  ctx.fillRect(x + 7, y + 13, 4, 2);
  ctx.fillRect(x + 23, y + 14, 3, 2);
  ctx.restore();
}

function drawPokemonTownTree(ctx: CanvasRenderingContext2D, x: number, y: number) {
  // Plump 34x36px HGSS Spherical Town & Route Deciduous Tree (matches forest canopies seamlessly!)
  drawPokemonForestCanopyTree(ctx, x - 4, y - 4, true, (x + y) % 3);
}

export function drawFlowerBed(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save();

  // 1. Ground contact drop shadow under the raised stone planter
  ctx.fillStyle = 'rgba(15, 20, 15, 0.4)';
  ctx.fillRect(x + 2, y + h, w - 2, 3);
  ctx.fillRect(x + w, y + 2, 3, h);

  // 2. Dressed Sandstone Retaining Wall Rim (outer stone curb)
  // Shadowed bottom/right stone face
  ctx.fillStyle = '#786852';
  ctx.fillRect(x, y, w, h);
  // Main sandstone body
  ctx.fillStyle = '#bfae96';
  ctx.fillRect(x, y, w - 1, h - 1);
  // Sunlit top and left stone coping
  ctx.fillStyle = '#f0e6d5';
  ctx.fillRect(x, y, w, 2);
  ctx.fillRect(x, y, 2, h);
  // Beveled inner rim shadow
  ctx.fillStyle = '#9c8b75';
  ctx.fillRect(x + 2, y + 2, w - 4, 1);
  ctx.fillRect(x + 2, y + 2, 1, h - 4);

  // Decorative Corner Pyramid Capstones
  const corners = [
    [x, y],
    [x + w - 4, y],
    [x, y + h - 4],
    [x + w - 4, y + h - 4],
  ];
  for (const [cx, cy] of corners) {
    ctx.fillStyle = '#e8decb';
    ctx.fillRect(cx, cy, 4, 4);
    ctx.fillStyle = '#fff9ef';
    ctx.fillRect(cx + 1, cy + 1, 2, 2);
    ctx.fillStyle = '#82715d';
    ctx.fillRect(cx + 3, cy, 1, 4);
    ctx.fillRect(cx, cy + 3, 4, 1);
  }

  // 3. Rich, Organic Loamy Humus Garden Soil Bed
  const soilX = x + 3;
  const soilY = y + 3;
  const soilW = w - 6;
  const soilH = h - 6;

  ctx.fillStyle = '#3a2315';
  ctx.fillRect(soilX, soilY, soilW, soilH);

  // Organic compost mulch texture & moisture gradients
  for (let sx = soilX; sx < soilX + soilW; sx += 4) {
    for (let sy = soilY; sy < soilY + soilH; sy += 4) {
      const hash = (sx * 13 + sy * 29) % 7;
      if (hash === 0) {
        ctx.fillStyle = '#27170c'; // Moist deep peat
        ctx.fillRect(sx, sy, 3, 2);
      } else if (hash === 1) {
        ctx.fillStyle = '#4d3320'; // Warm dried mulch
        ctx.fillRect(sx + 1, sy + 1, 2, 2);
      }
    }
  }

  // 4. Studio-Grade Layered Botanical Flower Clumps (Roses, Marigolds, Lavender, Daisies)
  const flowerTypes = [
    {
      // Velvet Crimson Rose
      leaf: '#1e4324',
      base: '#9f1239',
      petals: '#e11d48',
      highlight: '#fb7185',
      center: '#ffe4e6',
    },
    {
      // Golden French Marigold
      leaf: '#26532b',
      base: '#b45309',
      petals: '#f59e0b',
      highlight: '#fde047',
      center: '#78350f',
    },
    {
      // Royal Lavender / Salvia
      leaf: '#1f4825',
      base: '#6d28d9',
      petals: '#9333ea',
      highlight: '#c084fc',
      center: '#f3e8ff',
    },
    {
      // Pure White Daisy with Golden Stamen
      leaf: '#225228',
      base: '#cbd5e1',
      petals: '#ffffff',
      highlight: '#ffffff',
      center: '#f59e0b',
    },
    {
      // Azure Bluebell
      leaf: '#1b4422',
      base: '#0369a1',
      petals: '#0ea5e9',
      highlight: '#7dd3fc',
      center: '#e0f2fe',
    },
  ];

  // Distribute botanical flower bushes across the bed with organic jitter
  const stepX = 7;
  const stepY = 7;
  const maxFy = Math.max(soilY + 1, soilY + soilH - 5);
  for (let fx = soilX + 1; fx <= soilX + soilW - 5; fx += stepX) {
    for (let fy = soilY + 1; fy <= maxFy; fy += stepY) {
      const jx = fx + ((fx * 7 + fy * 11) % 3) - 1;
      const jy = soilH <= 8 ? soilY + Math.max(0, Math.floor((soilH - 5) / 2)) : fy + ((fx * 13 + fy * 5) % 3) - 1;

      const speciesIdx = Math.abs(Math.floor((Math.sin(jx * 0.3) + Math.cos(jy * 0.3) + 2) * 1.5)) % flowerTypes.length;
      const fl = flowerTypes[speciesIdx];

      // A. Lush Leaf Skirt Base
      ctx.fillStyle = fl.leaf;
      ctx.fillRect(jx, jy + 2, 6, 4);
      ctx.fillRect(jx + 1, jy + 1, 4, 6);
      ctx.fillStyle = '#398242';
      ctx.fillRect(jx + 2, jy + 3, 2, 2);

      // B. Flower Blossom Petals
      ctx.fillStyle = fl.base;
      ctx.fillRect(jx + 1, jy + 1, 4, 4);

      ctx.fillStyle = fl.petals;
      ctx.fillRect(jx + 2, jy, 2, 2);
      ctx.fillRect(jx, jy + 2, 2, 2);
      ctx.fillRect(jx + 4, jy + 2, 2, 2);
      ctx.fillRect(jx + 2, jy + 3, 2, 2);

      // C. Petal Sunlit Highlights
      ctx.fillStyle = fl.highlight;
      ctx.fillRect(jx + 2, jy + 1, 1, 2);
      ctx.fillRect(jx + 1, jy + 2, 2, 1);

      // D. Radiant Pistil / Pollen Center
      ctx.fillStyle = fl.center;
      ctx.fillRect(jx + 2, jy + 2, 2, 2);
    }
  }

  ctx.restore();
}

// ==========================================
// 3. BUILDINGS PIXEL ART
// ==========================================
function renderCustomTileOverrides(ctx: CanvasRenderingContext2D) {
  const garden = townConfig.getBuilding('garden') || townConfig.getBuilding('berry');
  const contest = townConfig.getBuilding('contest');
  for (const [coord, tileKey] of townConfig.getAllTileOverrides().entries()) {
    const [xs, ys] = coord.split(',');
    const x = parseInt(xs, 10);
    const y = parseInt(ys, 10);
    const px = x * TILE_SIZE;
    const py = y * TILE_SIZE;

    // Skip floor tile overrides that fall within the active Berry Garden footprint so its soil is never erased
    if (garden && !garden.hidden && x >= garden.x && x < garden.x + garden.w && y >= garden.y && y < garden.y + garden.h) {
      if (['grass', 'cobble', 'lab_paver', 'dev_paver'].includes(tileKey)) {
        continue;
      }
    }

    // Skip floor tile overrides that fall within the active Contest Stage footprint so its stage decking is never erased
    if (contest && !contest.hidden && x >= contest.x && x < contest.x + contest.w && y >= contest.y && y < contest.y + contest.h) {
      if (['grass', 'cobble', 'lab_paver', 'dev_paver'].includes(tileKey)) {
        continue;
      }
    }

    // Skip floor tile overrides that fall within the Outdoor Café Bistro Patio (shifted by TOWN_OFFSET_X)
    if (x >= 34 + TOWN_OFFSET_X && x <= 42 + TOWN_OFFSET_X && y >= 48 && y <= 55) {
      if (['grass', 'cobble', 'lab_paver', 'dev_paver'].includes(tileKey)) {
        continue;
      }
    }

    // Skip grass tile overrides that fall within the South Civic Plaza (shifted by TOWN_OFFSET_X)
    if (x >= 24 + TOWN_OFFSET_X && x <= 33 + TOWN_OFFSET_X && y >= 46 && y <= 55 && tileKey === 'grass') {
      continue;
    }

    renderTileOverrideByKey(ctx, px, py, x, y, tileKey);
  }
}

/**
 * Shared custom tile override renderer used by both Zulfan's Town and Digi-Sanctuary Island.
 */
export function renderTileOverrideByKey(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number,
  tileKey: TileTypeKey
) {
  if (tileKey === 'grass') {
    renderMeadowGrassTile(ctx, px, py, x, y);
  } else if (tileKey === 'cobble') {
    renderStreetCobbleTile(ctx, px, py, x, y);
  } else if (tileKey === 'lab_paver') {
    renderLabCampusTile(ctx, px, py, x, y);
  } else if (tileKey === 'dev_paver') {
    renderDevCourtyardTile(ctx, px, py, x, y);
  } else if (tileKey === 'water') {
    renderOceanTile(ctx, px, py, x, y);
  } else if (tileKey === 'shallow_water') {
    renderShallowWaterTile(ctx, activeTownMapRef, px, py, x, y);
  } else if (tileKey === 'sand') {
    renderSandBeachTile(ctx, activeTownMapRef, px, py, x, y);
  } else if (tileKey === 'cliff') {
    renderAutoCliffTile(ctx, activeTownMapRef, px, py, x, y);
  } else if (isCliffStairsTileKey(tileKey)) {
    renderCliffStairsTile(
      ctx,
      px,
      py,
      x,
      y,
      getExplicitStairsDirFromTileKey(tileKey) ?? undefined
    );
  } else if (tileKey === 'bridge_wood') {
    renderBridgeTile(ctx, activeTownMapRef, px, py, x, y);
  } else if (tileKey === 'ledge') {
    renderLedgeTile(ctx, px, py, x, y);
  } else if (tileKey === 'hedge') {
    // Handled cleanly by renderAllConnectedHedges with full neighbor connections
  } else if (tileKey === 'fence') {
    // Handled cleanly by renderAllConnectedFences with full neighbor connections
  } else if (tileKey === 'fence_water') {
    drawMaritimeSeaRailing(ctx, px, py, 'N');
  } else if (tileKey === 'tall_grass') {
    renderOrganicTallGrassTile(ctx, activeTownMapRef, px, py, x, y);
  } else if (tileKey === 'cyber_grid') {
    renderCyberGridTile(ctx, px, py, x, y);
  } else if (tileKey === 'lava_rock') {
    renderLavaRockTile(ctx, px, py, x, y);
  } else if (tileKey === 'cryo_ice') {
    renderCryoIceTile(ctx, px, py, x, y);
  } else if (tileKey === 'holy_marble') {
    renderHolyMarbleTile(ctx, px, py, x, y);
  } else if (tileKey === 'castle_flagstone') {
    renderCastleFlagstoneTile(ctx, px, py, x, y);
  } else if (tileKey === 'royal_carpet') {
    renderRoyalCarpetTile(ctx, px, py, x, y);
  } else if (tileKey === 'tudor_cobble') {
    renderTudorCobbleTile(ctx, px, py, x, y);
  } else if (tileKey === 'drawbridge_wood') {
    renderDrawbridgeWoodTile(ctx, px, py, x, y);
  }
}

function renderCyberGridTile(ctx: CanvasRenderingContext2D, px: number, py: number, x: number, y: number) {
  ctx.fillStyle = (x + y) % 2 === 0 ? '#0d192b' : '#102036';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = 'rgba(0, 240, 255, 0.16)';
  ctx.fillRect(px, py, TILE_SIZE, 1);
  ctx.fillRect(px, py, 1, TILE_SIZE);
  if ((x * 3 + y * 5) % 4 === 0) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.fillRect(px + 4, py + 6, 8, 1);
    ctx.fillRect(px + 10, py + 6, 1, 5);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(px + 10, py + 11, 2, 2);
  }
}

function renderLavaRockTile(ctx: CanvasRenderingContext2D, px: number, py: number, x: number, y: number) {
  ctx.fillStyle = (x + y) % 2 === 0 ? '#2b1918' : '#331d1b';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = '#472722';
  ctx.fillRect(px + 2, py + 2, 5, 4);
  ctx.fillRect(px + 9, py + 9, 5, 5);
  if ((x + y * 2) % 3 === 0) {
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(px + 5, py + 7, 6, 1);
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(px + 7, py + 7, 2, 1);
  }
}

function renderCryoIceTile(ctx: CanvasRenderingContext2D, px: number, py: number, x: number, y: number) {
  ctx.fillStyle = (x + y) % 2 === 0 ? '#bae6fd' : '#cdeeff';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(px + 2, py + 2, 4, 2);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(px, py + TILE_SIZE - 1, TILE_SIZE, 1);
  if ((x * 7 + y) % 5 === 0) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + 10, py + 5, 3, 1);
    ctx.fillRect(px + 11, py + 4, 1, 3);
  }
}

function renderHolyMarbleTile(ctx: CanvasRenderingContext2D, px: number, py: number, x: number, y: number) {
  ctx.fillStyle = (x + y) % 2 === 0 ? '#f4efe6' : '#ebe4d5';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = '#d6cab4';
  ctx.fillRect(px, py, TILE_SIZE, 1);
  ctx.fillRect(px, py, 1, TILE_SIZE);
  if ((x + y) % 4 === 0) {
    ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
    ctx.fillRect(px + 6, py + 6, 4, 4);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(px + 7, py + 7, 2, 2);
  }
}

function drawUnifiedBuildingDropShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.fillRect(x + 4, y + 5, w + 2, h + 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.fillRect(x + 2, y + h - 1, w + 3, 6);
  ctx.fillRect(x + w, y + 3, 5, h - 2);
  ctx.fillStyle = 'rgba(30, 41, 59, 0.34)';
  ctx.fillRect(x + 1, y + h, w, 2);
  ctx.restore();
}

function renderAllBuildings(ctx: CanvasRenderingContext2D) {
  const buildingRenderers: ReadonlyArray<[string, (c: CanvasRenderingContext2D, bx: number, by: number) => void]> = [
    ['dev', renderPokemonDevManor],
    ['lab', renderPokemonResearchLab],
    ['annex', renderPokemonObservatoryAnnex],
    ['home', renderPokemonPlayerHomeManor],
    ['reception', renderPokemonCenterHQ],
    ['shop', renderPokemonMartShop],
    ['villa', renderPokemonNeighbourCottage],
    ['arcade', renderPokemonGameCornerArcade],
    ['office', renderPokemonTechTower],
  ];
  for (const [id, renderFn] of buildingRenderers) {
    const b = townConfig.getBuilding(id);
    if (!b || b.hidden) continue;
    const bx = b.x * TILE_SIZE;
    const by = b.y * TILE_SIZE;
    drawUnifiedBuildingDropShadow(ctx, bx, by, b.w * TILE_SIZE, b.h * TILE_SIZE);
    renderFn(ctx, bx, by);
  }

  renderPokemonCafeKiosk(ctx, drawFlowerBed);
  renderPokemonSeasideGazebo(ctx);
  renderPokemonRangerTent(ctx);
  renderPokemonBattleCourt(ctx);
}

// ==========================================
// 4. PROPS, FOUNTAIN & STREETWARE
// ==========================================
function renderPropsAndStreetware(ctx: CanvasRenderingContext2D, map: TownMap) {
  // 0. Natural 100x100 Biome Trees, Sea-Stacks, Lily Pads, Torii, Ruins & Hidden PokéBalls
  renderWorldBiomeDecorations(ctx, map, {
    drawOakTree: drawPokemonTownTree,
    drawPineTree,
    drawSakuraTree: drawSakuraCherryTree,
    drawPalmTree,
    drawAutumnTree,
    drawGoldenTree: drawGoldenCelestiaTree,
    drawBoulder: drawRockBoulder,
    drawReeds: drawReedsClump,
    drawToriiGate,
    drawAncientPillar,
    drawBench: (c, px, py) => drawParkBench(c, px, py, 'N', 2, 1),
    drawPicnicSet,
    drawPokeballItem,
  });

  // A. Plaza Circular Water Fountain
  const fountain = townConfig.getBuilding('fountain');
  if (fountain && !fountain.hidden) {
    renderPokemonPlazaFountain(ctx, (fountain.x + 2) * TILE_SIZE, (fountain.y + 2) * TILE_SIZE);
  }

  // B. Grand Manor Courtyard Basin
  const basin = townConfig.getBuilding('basin');
  if (basin && !basin.hidden) {
    renderCourtyardBasin(ctx, (basin.x + 1) * TILE_SIZE, (basin.y + 1) * TILE_SIZE);
  }

  // C. Outdoor Café Terrace Tables & Umbrellas (X: 34..42, Y: 48..55)
  renderCafePatio(ctx);

  // D. Street Lamp Posts & Park Benches
  renderStreetLampsAndBenches(ctx, map);

  // E. Sea-Cliff Lookout Brass Telescope (facing West over the Ocean!) & Compass Stand Tile
  const telescope = townConfig.getBuilding('telescope');
  if (telescope && !telescope.hidden) {
    const standPx = (telescope.x + 1) * TILE_SIZE;
    const standPy = telescope.y * TILE_SIZE;
    ctx.save();
    ctx.fillStyle = '#475569';
    ctx.fillRect(standPx + 2, standPy + 2, 12, 12);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(standPx + 3, standPy + 3, 10, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(standPx + 5, standPy + 5, 6, 6);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(standPx + 7, standPy + 3, 2, 10);
    ctx.fillRect(standPx + 3, standPy + 7, 10, 2);
    ctx.restore();

    drawHarborTelescope(ctx, telescope.x * TILE_SIZE + 2, telescope.y * TILE_SIZE + 2);
    drawLookoutPlaque(ctx);
  }

  // F. Contest Stage Star Podium & Audience Benches
  renderContestProps(ctx);

  // G. Ranger Campfire & Log Benches
  const campfire = townConfig.getBuilding('campfire');
  if (campfire && !campfire.hidden) {
    renderRangerCampfireAndBenches(ctx);
  }

  // H. Hero Statue
  const statue = townConfig.getBuilding('statue');
  if (statue && !statue.hidden) {
    drawHeroStatue(ctx, statue.x * TILE_SIZE, statue.y * TILE_SIZE);
  }

  // H2. Digital World Gate Warp Pad at South Boulevard (X: 21..23, Y: 59..60 -> Town Sunlit Marble Archway)
  drawDigitalWarpPad(ctx, DIGI_GATE_PORTAL.xMin, DIGI_GATE_PORTAL.yMin, 'DIGI-GATE', 'pokemon');

  // I. Dynamically Spawned Extra Entities (Objects, Signs, NPCs)
  renderConfiguredExtraEntities(ctx);
}

/**
 * Draws the 3x2 Dimensional Warp Pad with flanking energy pillars and arched lintel.
 * Supports bright sunlit Pokémon marble ('pokemon') for Town South Gate and dark cyber ('cyber') for Digi-Sanctuary.
 */
export function drawDigitalWarpPad(
  ctx: CanvasRenderingContext2D,
  startTileX: number = DIGI_GATE_PORTAL.xMin,
  startTileY: number = DIGI_GATE_PORTAL.yMin,
  _label: string = 'DIGI-GATE',
  variant: 'cyber' | 'pokemon' = 'cyber'
) {
  const px = startTileX * TILE_SIZE;
  const py = startTileY * TILE_SIZE;
  const w = 3 * TILE_SIZE; // 48px
  const h = 2 * TILE_SIZE; // 32px
  const cx = px + w / 2;
  const cy = py + h / 2 + 2;

  ctx.save();

  if (variant === 'pokemon') {
    // Monumental 5-Tile Sunlit Sinnoh Alabaster-Marble & Sapphire-Gold Digi-Sanctuary Gateway (px-16..px+64)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.fillRect(px - 16, py + 4, w + 34, h + 1);
    ctx.fillStyle = 'rgba(51, 65, 85, 0.28)';
    ctx.fillRect(px - 12, py + 2, w + 26, h + 1);

    // Wide Stepped Marble Courtyard Plinth
    ctx.fillStyle = '#334155';
    ctx.fillRect(px - 10, py, w + 20, h);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(px - 9, py + 1, w + 18, h - 2);
    ctx.fillStyle = '#f8f5ec';
    ctx.fillRect(px - 7, py + 2, w + 14, h - 4);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(px + 2, py + 4, w - 4, h - 8);

    // Outer Stepped Marble Buttresses anchoring gateway to left/right
    for (const bx of [px - 17, px + w + 9]) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(bx, py - 4, 8, 30);
      ctx.fillStyle = '#f8f5ec';
      ctx.fillRect(bx + 1, py - 3, 6, 28);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(bx, py - 4, 8, 3);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(bx + 3, py + 1, 2, 18);
    }

    // Luminous Sky-Cerulean & Gold Dimensional Vortex Pool
    ctx.fillStyle = 'rgba(14, 165, 233, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 20, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 16.5, 8.8, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 13.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 10.5, 5.6, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 6, 3.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 2.5, cy - 1, 5, 2);

    // Tall Monumental Alabaster-Marble & Sapphire-Gold Stargate Pylons + Crystal Obelisk Finials
    for (const pillarX of [px - 10, px + w - 2]) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
      ctx.fillRect(pillarX + 3, py - 22, 12, 49);
      ctx.fillStyle = '#334155';
      ctx.fillRect(pillarX, py - 24, 12, 50);
      ctx.fillStyle = '#f8f5ec';
      ctx.fillRect(pillarX + 1, py - 23, 10, 47);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(pillarX + 1, py - 23, 3, 47);
      ctx.fillStyle = '#d6cebc';
      ctx.fillRect(pillarX + 9, py - 23, 2, 47);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(pillarX, py - 24, 12, 4);
      ctx.fillRect(pillarX, py + 22, 12, 4);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(pillarX + 1, py - 23, 10, 1.5);
      // Glowing cerulean Digi-Rune conduit
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(pillarX + 4, py - 17, 4, 35);
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(pillarX + 5, py - 15, 2, 31);
      // Crystal Obelisk Finial atop each pylon
      ctx.fillStyle = '#334155';
      ctx.fillRect(pillarX + 3, py - 32, 6, 8);
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(pillarX + 4, py - 31, 4, 6);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(pillarX + 5, py - 30, 2, 3);
    }

    // Grand Double-Stepped Triumphal Marble Arch Lintel & Cerulean Conduit
    ctx.fillStyle = '#334155';
    ctx.fillRect(px - 12, py - 29, w + 24, 12);
    ctx.fillStyle = '#f8f5ec';
    ctx.fillRect(px - 11, py - 28, w + 22, 10);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(px - 11, py - 28, w + 22, 2);
    ctx.fillRect(px - 11, py - 20, w + 22, 1.5);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(px - 2, py - 25, w + 4, 4);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(px, py - 24, w, 2);

    // Radiant Crown Digivice Crest Medallion (bold skyline silhouette!)
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(cx, py - 23, 9.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(cx, py - 23, 7.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(cx, py - 23, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(cx, py - 23, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 1, py - 24.5, 2, 2);

    ctx.restore();
    return;
  }

  // Stepped Titanium-Obsidian & Royal-Gold Dimensional Stargate Platform (Digi-Sanctuary cyber theme)
  ctx.fillStyle = 'rgba(2, 6, 23, 0.65)';
  ctx.fillRect(px - 2, py + 2, w + 4, h);

  ctx.fillStyle = '#090d16';
  ctx.fillRect(px, py, w, h);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(px + 1, py + 1, w - 2, h - 2);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 3, py + 3, w - 6, h - 6);

  // Glowing Quantum Portal Vortex Rings
  ctx.fillStyle = 'rgba(6, 182, 212, 0.28)';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 14, 8, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 9, 5.2, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#67e8f9';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 4.5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 1.5, cy - 1, 3, 2);

  // Overarching Cyber-Runic Dimensional Stargate Archway + Twin Digivice Pillars!
  for (const pillarX of [px - 4, px + w - 4]) {
    ctx.fillStyle = '#090d16';
    ctx.fillRect(pillarX, py - 8, 8, 36);
    ctx.fillStyle = '#334155';
    ctx.fillRect(pillarX + 1, py - 7, 6, 33);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(pillarX, py - 8, 8, 3);
    ctx.fillRect(pillarX, py + 23, 8, 3);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(pillarX + 3, py - 2, 2, 22);
  }

  // Top Quantum Arch Lintel & Golden Digivice Crest Emblem (crisp pixel art, zero raw monospace text!)
  ctx.fillStyle = '#090d16';
  ctx.fillRect(px - 5, py - 14, w + 10, 8);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px - 4, py - 13, w + 8, 6);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(px - 4, py - 13, w + 8, 1.5);
  ctx.fillStyle = '#22d3ee';
  ctx.fillRect(px + 2, py - 10, w - 4, 2);

  // Center Digivice Diamond Crest on Arch Crown
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.arc(cx, py - 10, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(cx, py - 10, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#06b6d4';
  ctx.beginPath();
  ctx.arc(cx, py - 10, 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Renders dynamically spawned extra entities (Objects, Signs, NPCs) from active townConfig.
 * Shared cleanly between Town and Digi-Sanctuary scenes.
 */
export function renderConfiguredExtraEntities(ctx: CanvasRenderingContext2D) {
  const extraEntities = townConfig.getBuildings().filter(
    (b) => (b.kind === 'object' || b.kind === 'sign' || b.kind === 'npc' || (b.kind === 'building' && townConfig.getActiveWorld() === 'town')) && !b.hidden
  );
  for (const obj of extraEntities) {
    if (['fountain', 'basin', 'kiosk', 'gazebo', 'camp', 'campfire', 'podium', 'telescope', 'vending', 'statue', 'garden', 'contest', 'home', 'dev', 'lab', 'reception', 'shop', 'arcade', 'office', 'villa'].includes(obj.id)) {
      continue;
    }
    const px = obj.x * TILE_SIZE;
    const py = obj.y * TILE_SIZE;

    // Special handling for spawned medieval buildings or props/NPCs
    if (obj.kind === 'building' && renderMedievalBuildingByType(ctx, obj.subType || obj.id, px, py, obj.w, obj.h)) {
      continue;
    }
    if (renderMedievalPropByType(ctx, obj.subType, px, py, obj.w, obj.h, obj.orientation || 'S')) {
      continue;
    }

    // Special handling for maritime railing
    if (obj.subType === 'fence_water') {
      drawMaritimeSeaRailing(ctx, px, py, obj.orientation || 'N');
      continue;
    }

    const isFlipped = obj.orientation === 'W';
    if (isFlipped) {
      ctx.save();
      const cx = px + (obj.w * TILE_SIZE) / 2;
      ctx.translate(cx, 0);
      ctx.scale(-1, 1);
      ctx.translate(-cx, 0);
    }

    if (obj.kind === 'sign' || obj.subType === 'sign') {
      drawSingleSignBoard(ctx, px, py);
    } else if (obj.kind === 'npc' || obj.subType === 'npc') {
      drawWanderingTrainerNpc(ctx, px, py);
    } else {
      switch (obj.subType) {
        case 'berry_pot': drawBerryPot(ctx, px + 2, py + 2, '#3b82f6', '#1d4ed8'); break;
        case 'statue': drawHeroStatue(ctx, px, py); break;
        case 'vending': drawArcadeVendingMachine(ctx, px, py); break;
        case 'telescope': drawNorthFacingTelescope(ctx, px + 4, py + 4); break;
        case 'campfire': drawSingleCampfire(ctx, px, py); break;
        case 'tent': drawSingleTent(ctx, px, py); break;

        // 1. Nature & Flora
        case 'rock_boulder': drawRockBoulder(ctx, px, py); break;
        case 'lily_pond': drawLilyPond(ctx, px, py); break;
        case 'bush_flower': drawFloweringHydrangeaBush(ctx, px, py); break;
        case 'mushroom_patch': drawMushroomPatch(ctx, px, py); break;
        case 'tree_stump': drawTreeStump(ctx, px, py); break;
        case 'fallen_log': drawFallenLog(ctx, px, py); break;
        case 'reeds_clump': drawReedsClump(ctx, px, py); break;
        case 'mossy_rock': drawMossyRockFormation(ctx, px, py); break;
        case 'crystal_cluster': drawCrystalCluster(ctx, px, py); break;
        case 'natural_spring': drawNaturalSpringPool(ctx, px, py); break;
        case 'cactus_saguaro': drawCactusSaguaro(ctx, px, py); break;

        // 2. Streetscape & Furniture
        case 'cafe_table': drawCafeBistroTable(ctx, px, py); break;
        case 'picnic_set': drawPicnicSet(ctx, px, py); break;
        case 'mailbox_red': drawRedMailbox(ctx, px, py); break;
        case 'trash_bin': drawTrashBins(ctx, px, py); break;

        // 3. Pokémon Overworld
        case 'pokeball_item': drawPokeballItem(ctx, px, py); break;
        case 'pokestop': drawPokestop(ctx, px, py); break;
        case 'snorlax': drawSnorlax(ctx, px, py); break;
        case 'pikachu': drawPikachu(ctx, px, py); break;
        case 'sub_doll': drawSubstituteDoll(ctx, px, py); break;
        case 'egg_incubator': drawEggIncubator(ctx, px, py); break;
        case 'pc_terminal': drawPCTerminal(ctx, px, py); break;
        case 'poke_house': drawPokeHouse(ctx, px, py); break;
        case 'ancient_pillar': drawAncientPillar(ctx, px, py); break;
        case 'volcanic_vent': drawVolcanicVent(ctx, px, py); break;
        case 'alloy_beacon': drawAlloyBeacon(ctx, px, py); break;
        case 'frost_shrine': drawFrostShrine(ctx, px, py); break;

        // 4. Tech & AI
        case 'server_rack': drawServerRack(ctx, px, py); break;
        case 'solar_panel': drawSolarPanel(ctx, px, py); break;
        case 'drone_pad': drawDronePad(ctx, px, py); break;
        case 'holo_projector': drawHoloProjector(ctx, px, py); break;
        case 'bike_rack': drawBikeRack(ctx, px, py); break;
        case 'sat_dish': drawSatelliteDish(ctx, px, py); break;
        case 'rover_bot': drawRoverBot(ctx, px, py); break;

        // 5. Civic & Landmarks
        case 'torii_gate': drawToriiGate(ctx, px, py); break;
        case 'jukebox': drawJukebox(ctx, px, py); break;
        case 'notice_board': drawNoticeBoard(ctx, px, py); break;
      }
    }

    if (isFlipped) {
      ctx.restore();
    }
  }
}

function drawHeroStatue(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Stone Pedestal
  ctx.fillStyle = '#8a7e6b';
  ctx.fillRect(px + 1, py + 8, 14, 8);
  ctx.strokeStyle = '#1c1726';
  ctx.strokeRect(px + 1, py + 8, 14, 8);

  // Bronze Trophy / Hero Statue
  ctx.fillStyle = '#c79248';
  ctx.fillRect(px + 4, py - 4, 8, 12);
  ctx.beginPath();
  ctx.arc(px + 8, py - 6, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1c1726';
  ctx.stroke();
}

function drawSingleCampfire(ctx: CanvasRenderingContext2D, px: number, py: number) {
  const fireX = px + 4;
  const fireY = py + 2;

  // Crisp dressed circular stone hearth pad (never leaves a muddy smudge on stone pavers!)
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.ellipse(fireX + 4, fireY + 4, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.ellipse(fireX + 4, fireY + 3.5, 8.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(fireX + 4, fireY + 4, 5.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Natural stone ring (8 stones)
  const stoneColors = ['#64748b', '#475569', '#94a3b8', '#334155'];
  for (let a = 0; a < 8; a++) {
    const angle = (a * Math.PI * 2) / 8;
    const sx = fireX + 4 + Math.cos(angle) * 7 - 2;
    const sy = fireY + 4 + Math.sin(angle) * 4 - 2;
    ctx.fillStyle = stoneColors[a % 4];
    ctx.fillRect(sx, sy, 4, 3);
  }

  // Crossed burning logs in center
  ctx.fillStyle = '#451a03';
  ctx.fillRect(fireX + 1, fireY + 3, 7, 2);
  ctx.fillRect(fireX + 3, fireY + 1, 2, 7);

  // Cozy campfire flame & embers
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(fireX + 2, fireY + 2, 5, 4);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(fireX + 3, fireY + 1, 3, 4);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(fireX + 4, fireY, 1, 3);
}

function drawSingleTent(ctx: CanvasRenderingContext2D, px: number, py: number) {
  const kw = 3.5 * TILE_SIZE;
  // Wooden support posts
  ctx.fillStyle = '#3a2010';
  ctx.fillRect(px + 2, py + 4, 2, 14);
  ctx.fillRect(px + kw - 4, py + 4, 2, 14);
  // Forest Ranger Green Canopy
  ctx.fillStyle = '#1b4332';
  ctx.fillRect(px, py, kw, 8);
  ctx.fillStyle = '#2d6a4f';
  ctx.fillRect(px + 1, py + 1, kw - 2, 4);
  // Khaki accent stripe
  ctx.fillStyle = '#d4c79e';
  ctx.fillRect(px + 4, py + 1, 4, 6);
  ctx.fillRect(px + 16, py + 1, 4, 6);
  ctx.fillRect(px + 28, py + 1, 4, 6);
  // Scalloped bottom fringe
  ctx.fillStyle = '#1b4332';
  for (let fx = 0; fx < kw; fx += 4) {
    ctx.fillRect(px + fx, py + 8, 3, 2);
  }
}

function renderCourtyardBasin(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  const radius = 14;
  ctx.save();

  // Soft courtyard contact shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.beginPath();
  ctx.arc(cx, cy + 2, radius + 2, 0, Math.PI * 2);
  ctx.fill();

  // Crisp Gen 4/5 sculpted alabaster-marble basin rim
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 1, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(cx, cy - 0.6, radius - 1.2, 0, Math.PI * 2);
  ctx.fill();

  // Golden inner coping hairline
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 2.6, 0, Math.PI * 2);
  ctx.fill();

  // Layered crystal basin water
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 3.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(cx - 0.8, cy - 0.8, radius - 5.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#bae6fd';
  ctx.beginPath();
  ctx.arc(cx - 2.2, cy - 2.2, radius - 9.2, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted white-marble & gilded centerpiece finial
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(cx, cy - 0.3, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function renderCafePatio(ctx: CanvasRenderingContext2D) {
  const ox = TOWN_OFFSET_X;
  const px0 = (34 + ox) * TILE_SIZE; // 60 * 16
  const py0 = 48 * TILE_SIZE;        // 48 * 16
  const pw = 9 * TILE_SIZE;          // 144px
  const ph = 8 * TILE_SIZE;          // 128px
  const midX = px0 + pw / 2;
  const midY = py0 + ph / 2;

  ctx.save();
  // 1. Carved Honey-Cedar & Blooming Purple Wisteria Pergola Trellis across North Arch (60..68, 48)!
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px0 + 2, py0 - 4, pw - 4, 7);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px0 + 3, py0 - 3, pw - 6, 4);
  for (let rx = px0 + 8; rx < px0 + pw - 8; rx += 10) {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(rx, py0 - 6, 3, 10);
  }
  // Cascading green vine & purple wisteria flower clusters along pergola beam!
  for (let vx = px0 + 10; vx < px0 + pw - 14; vx += 14) {
    ctx.fillStyle = '#15803d';
    ctx.fillRect(vx, py0 - 3, 10, 4);
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(vx + 2, py0 + 1, 4, 5);
    ctx.fillStyle = '#e9d5ff';
    ctx.fillRect(vx + 3, py0 + 1, 2, 2);
  }

  // Pergola timber corner posts + blooming terracotta corner urns
  for (const [cx, cy] of [
    [px0 + 3, py0 + 3],
    [px0 + pw - 11, py0 + 3],
    [px0 + 3, py0 + ph - 11],
    [px0 + pw - 11, py0 + ph - 11],
  ]) {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx, cy, 8, 8);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(cx + 1, cy - 2, 6, 6);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(cx + 2, cy - 1, 2, 2);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(cx + 4, cy + 1, 2, 2);
  }

  // 2. Warm Glowing Bistro String-Light Garlands converging on Central Tiered Floral Urn!
  const corners: ReadonlyArray<[number, number]> = [
    [px0 + 7, py0 + 4],
    [px0 + pw - 7, py0 + 4],
    [px0 + 7, py0 + ph - 6],
    [px0 + pw - 7, py0 + ph - 6],
  ];
  for (const [x1, y1] of corners) {
    ctx.strokeStyle = 'rgba(69, 26, 3, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(midX, midY - 6);
    ctx.stroke();
    for (let s = 1; s <= 3; s++) {
      const lx = x1 + ((midX - x1) * s) / 4;
      const ly = y1 + ((midY - 6 - y1) * s) / 4;
      ctx.fillStyle = 'rgba(254, 240, 138, 0.45)';
      ctx.beginPath();
      ctx.arc(lx, ly + 1, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(lx - 1, ly, 2, 2);
    }
  }

  // Central Sandstone & Rose-Blossom Bistro Medallion Planter (64.5, 52.0)
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.arc(midX, midY, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5ebe0';
  ctx.beginPath();
  ctx.arc(midX, midY, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.arc(midX, midY - 1, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(midX - 3, midY - 4, 3, 3);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(midX + 1, midY - 2, 3, 3);
  ctx.restore();

  // 3. 4 Thematic Artisan Contact Bistro Tables (LinkedIn Sapphire, CV Gold, GitHub Amethyst, Email Coral)
  drawCafeTable(ctx, (36.5 + ox) * TILE_SIZE, 49.5 * TILE_SIZE, '#1d4ed8', '#dbeafe'); // LinkedIn
  drawCafeTable(ctx, (40.5 + ox) * TILE_SIZE, 49.5 * TILE_SIZE, '#b45309', '#fef3c7'); // CV / Résumé
  drawCafeTable(ctx, (36.5 + ox) * TILE_SIZE, 53.5 * TILE_SIZE, '#6d28d9', '#f3e8ff'); // GitHub
  drawCafeTable(ctx, (40.5 + ox) * TILE_SIZE, 53.5 * TILE_SIZE, '#be123c', '#ffe4e6'); // Direct Email
}

function drawCafeTable(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  umbrellaMain = '#166534',
  umbrellaAlt = '#f8fafc'
) {
  ctx.fillStyle = 'rgba(20, 25, 20, 0.38)';
  ctx.beginPath();
  ctx.arc(tx, ty + 12, 14, 0, Math.PI * 2);
  ctx.fill();

  // 4 Carved Teak Chairs around table
  ctx.fillStyle = '#78350f';
  ctx.fillRect(tx - 12, ty - 2, 5, 5);
  ctx.fillRect(tx + 8, ty - 2, 5, 5);
  ctx.fillRect(tx - 2, ty - 12, 5, 5);
  ctx.fillRect(tx - 2, ty + 8, 5, 5);

  // Brass Pole & Cream Marble Table Top
  ctx.fillStyle = '#334155';
  ctx.fillRect(tx - 1, ty - 6, 2, 18);
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.arc(tx, ty + 2, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Artisanal Striped Parasol with Gold Finial
  const uRadius = 14;
  ctx.fillStyle = '#1b1f2b';
  ctx.beginPath();
  ctx.arc(tx, ty - 6, uRadius + 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = umbrellaMain;
  ctx.beginPath();
  ctx.arc(tx, ty - 6, uRadius, 0, Math.PI * 2);
  ctx.fill();

  const wedges = 8;
  for (let i = 0; i < wedges; i++) {
    if (i % 2 === 0) {
      ctx.fillStyle = umbrellaAlt;
      ctx.beginPath();
      ctx.moveTo(tx, ty - 6);
      ctx.arc(tx, ty - 6, uRadius, (i * Math.PI * 2) / wedges, ((i + 1) * Math.PI * 2) / wedges);
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(tx, ty - 6, 3, 0, Math.PI * 2);
  ctx.fill();
}

function renderStreetLampsAndBenches(ctx: CanvasRenderingContext2D, map?: TownMap) {
  // A. Sunset T-Head Marina Observation Telescope overlooking Crescent Coral Bay, Kyogre & Lugia!
  drawHarborTelescope(ctx, 5.4 * TILE_SIZE, 36.2 * TILE_SIZE);

  // B. Retro Pokémon Drink Vending Machine
  const vm = townConfig.getBuilding('vending');
  if (vm && !vm.hidden) {
    drawArcadeVendingMachine(ctx, vm.x * TILE_SIZE, vm.y * TILE_SIZE);
  }

  // C. Physical Ornate Twin-Globe Streetlamps (Town Core), Rustic Lanterns & Coral Coast Tiki Torches
  if (map && map.lamps) {
    const buildings = townConfig.getBuildings();
    const isCoralCoastTikiTorch = (lx: number, ly: number): boolean =>
      (lx === 17 && ly === 13) ||
      (lx === 20 && ly === 22) ||
      (lx === 23 && ly === 9) ||
      (lx === 27 && ly === 10) ||
      (lx === 25 && ly === 19) ||
      (lx === 29 && ly === 21) ||
      (lx === 22 && ly === 27) ||
      (lx === 22 && ly === 48) ||
      (lx === 20 && ly === 53);

    for (const lp of map.lamps) {
      if (lp.x < 1 || lp.y < 1 || lp.x >= map.w - 1 || lp.y >= map.h - 1) continue;

      const g = map.ground[lp.y * map.w + lp.x];
      if (
        g === Tile.WATER ||
        g === Tile.SHALLOW_WATER ||
        g === Tile.WATERFALL ||
        g === Tile.CLIFF ||
        g === Tile.CLIFF_STAIRS ||
        g === Tile.TREE
      ) {
        continue;
      }
      const overlapsEntity = buildings.some(
        (b) => !b.hidden && lp.x >= b.x && lp.x < b.x + b.w && lp.y >= b.y && lp.y < b.y + b.h
      );
      if (overlapsEntity) continue;

      if (isCoralCoastTikiTorch(lp.x, lp.y)) {
        drawCoastalTikiTorch(ctx, lp.x * TILE_SIZE, lp.y * TILE_SIZE);
        continue;
      }

      // Spear Pillar Summit & Dragon's Den Glacier Pavilion use custom stone/crystal temple lanterns instead of iron streetlamps!
      if (lp.x >= 82 && lp.x <= 92 && lp.y >= 6 && lp.y <= 18) continue;
      if (lp.x >= 87 && lp.x <= 93 && lp.y >= 25 && lp.y <= 31) continue;
      if (lp.x >= 72 && lp.x <= 78 && lp.y >= 14 && lp.y <= 20) continue;
      if (lp.x >= 80 && lp.x <= 88 && lp.y >= 56 && lp.y <= 65) continue;
      // Sacred Ilex Shrine, Lakeside Tea Gazebo, Day Care Ranch & Apricorn Orchard use traditional stone/cottage lanterns!
      if (lp.x >= 60 && lp.x <= 76 && lp.y >= 87 && lp.y <= 96) continue;
      if (lp.x >= 68 && lp.x <= 80 && lp.y >= 72 && lp.y <= 91) continue;
      if (lp.x >= 24 && lp.x <= 33 && lp.y >= 38 && lp.y <= 47) continue;
      if (lp.x >= 8 && lp.x <= 19 && lp.y >= 58 && lp.y <= 64) continue;
      if (lp.x >= 49 && lp.x <= 62 && lp.y >= 76 && lp.y <= 89) continue;
      if (lp.x >= 42 && lp.x <= 53 && lp.y >= 90 && lp.y <= 97) continue;
      if (lp.x >= 21 && lp.x <= 33 && lp.y >= 90 && lp.y <= 97) continue;
      if (lp.x <= 21 && lp.y <= 50) continue;
      if (lp.x >= 24 && lp.x <= 31 && lp.y >= 64 && lp.y <= 68) continue;
      if (lp.x >= 85 && lp.x <= 92 && lp.y >= 32 && lp.y <= 39) continue;
      // Custom stone lanterns, Harvest Cart lantern & Twinleaf Wishing Well provide their own physical fixtures!
      if (
        (lp.x === 64 && lp.y === 80) ||
        (lp.x === 85 && lp.y === 84) ||
        (lp.x === 93 && lp.y === 85) ||
        (lp.x === 92 && lp.y === 91) ||
        (lp.x === 34 && lp.y === 92) ||
        (lp.x === 41 && lp.y === 92) ||
        (lp.x === 26 && lp.y === 52)
      ) {
        continue;
      }
      drawSingleStreetLamp(ctx, lp.x * TILE_SIZE, lp.y * TILE_SIZE);
    }
  }

  renderConfiguredBenchesAndLamps(ctx, true);
}

/**
 * Shared bench & lamp renderer used by both Town (with default fallback layout) and Digi-Sanctuary.
 */
export function renderConfiguredBenchesAndLamps(ctx: CanvasRenderingContext2D, useDefaultFallbacks = true) {
  // C. Master-planned Park Benches (Dynamic & Configurable!)
  const configuredBenches = townConfig.getBuildings().filter((b) => b.kind === 'bench' && !b.hidden);
  if (configuredBenches.length > 0) {
    for (const bn of configuredBenches) {
      drawParkBench(ctx, bn.x * TILE_SIZE, bn.y * TILE_SIZE, bn.orientation || 'N', bn.w, bn.h);
    }
  } else if (useDefaultFallbacks) {
    drawParkBench(ctx, 12 * TILE_SIZE, 18 * TILE_SIZE); // Courtyard west garden bench
    drawParkBench(ctx, 9.5 * TILE_SIZE, 25 * TILE_SIZE); // Oceanview harbor promenade bench
    drawParkBench(ctx, 26 * TILE_SIZE, 28.5 * TILE_SIZE); // Plaza north-west bench (symmetric, 48px from center 29.0)
    drawParkBench(ctx, 32 * TILE_SIZE, 28.5 * TILE_SIZE); // Plaza north-east bench (symmetric, 48px from center 29.0)
    drawParkBench(ctx, 24 * TILE_SIZE, 43.5 * TILE_SIZE); // Arcade forecourt bench
    drawParkBench(ctx, 27 * TILE_SIZE, 53.5 * TILE_SIZE); // Poké-Café Barista forecourt bench
    drawParkBench(ctx, 38 * TILE_SIZE, 5 * TILE_SIZE); // Scenic Lookout vista bench
    drawParkBench(ctx, 6.5 * TILE_SIZE, 31 * TILE_SIZE); // Seaside Boardwalk north garden bench
    drawParkBench(ctx, 6.5 * TILE_SIZE, 36.5 * TILE_SIZE); // Seaside Boardwalk south garden bench
  }

  // D. Symmetrical Master-planned Street Lamps (Dynamic & Configurable!)
  const allBuildings = townConfig.getBuildings(true);
  if (allBuildings.length > 0 || !useDefaultFallbacks) {
    const configuredLamps = townConfig.getBuildings().filter((b) => b.kind === 'lamp' && !b.hidden);
    for (const lp of configuredLamps) {
      if (lp.subType === 'stone_lantern') {
        drawStoneLantern(ctx, lp.x * TILE_SIZE, lp.y * TILE_SIZE);
      } else if (lp.subType === 'lamp_cyber') {
        drawCyberLamp(ctx, lp.x * TILE_SIZE, lp.y * TILE_SIZE);
      } else {
        drawSingleStreetLamp(ctx, lp.x * TILE_SIZE, lp.y * TILE_SIZE);
      }
    }
  } else {
    // Default fallback lamp positions (Note: { x: 24, y: 20 } removed so no lamp invades Battle Arena!)
    const defaultLampPositions = [
      // Manor Courtyard
      { x: 12, y: 14 },
      { x: 20, y: 14 },
      { x: 12, y: 18 },
      { x: 20, y: 18 },

      // Central Boulevard Symmetrical Colonnade
      { x: 19, y: 20 },
      { x: 19, y: 26 },
      { x: 24, y: 26 },
      { x: 19, y: 34 },
      { x: 19, y: 42 },
      { x: 24, y: 42 },
      { x: 19, y: 50 },
      { x: 25, y: 50 },
      { x: 19, y: 56 },
      { x: 25, y: 56 },
      { x: 31, y: 49 },
      { x: 31, y: 54 },
      { x: 42, y: 49 },
      { x: 42, y: 54 },

      // West Promenade & Tech Tower Corporate Plaza
      { x: 10, y: 28 },
      { x: 11, y: 35 },
      { x: 9, y: 44 },
      { x: 14, y: 44 },
      { x: 9, y: 52 },
      { x: 15, y: 52 },

      // Grand Civic Plaza & Arcade Promenade
      { x: 25, y: 29 },
      { x: 25, y: 44 },

      // Unbroken East Promenade (X: 34..35, Y: 6..54)
      { x: 34, y: 8 },
      { x: 34, y: 16 },
      { x: 34, y: 26 },
      { x: 34, y: 35 },
      { x: 34, y: 44 },

      // West Seaside Boardwalk & Rest Plaza
      { x: 5, y: 28 },
      { x: 5, y: 35 },
      { x: 5, y: 42 },
      { x: 10, y: 34 },

      // South Promenade & Café Terrace
      { x: 38, y: 49 },
      { x: 38, y: 55 },
      { x: 25, y: 48 },
      { x: 33, y: 48 },
      { x: 25, y: 55 },
      { x: 33, y: 55 },
    ];
    for (const lp of defaultLampPositions) {
      drawSingleStreetLamp(ctx, lp.x * TILE_SIZE, lp.y * TILE_SIZE);
    }
  }
}

function drawCoastalTikiTorch(ctx: CanvasRenderingContext2D, lx: number, ly: number) {
  // Pure stepped-pixel bamboo beach Tiki Torch replacing city streetlamps along Coral Coast!
  ctx.save();
  // Ground shadow
  ctx.fillStyle = 'rgba(18, 28, 18, 0.34)';
  ctx.fillRect(lx + 4, ly + 14, 8, 2);
  ctx.fillRect(lx + 5, ly + 13, 6, 1);

  // Bamboo stake base & segmented shaft
  ctx.fillStyle = '#451a03';
  ctx.fillRect(lx + 6, ly + 1, 4, 14);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(lx + 7, ly + 2, 2, 12);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(lx + 7, ly + 2, 1, 12);
  // Bamboo internode rings + lashed twine
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(lx + 6, ly + 5, 4, 1);
  ctx.fillRect(lx + 6, ly + 10, 4, 1);

  // Flared woven bamboo fire-cup
  ctx.fillStyle = '#291003';
  ctx.fillRect(lx + 4, ly - 3, 8, 5);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(lx + 5, ly - 2, 6, 3);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(lx + 5, ly + 1, 6, 1);

  // Warm torch flame halo & stepped pixel flame
  ctx.fillStyle = 'rgba(251, 146, 60, 0.24)';
  ctx.fillRect(lx + 3, ly - 10, 10, 7);
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(lx + 5, ly - 7, 6, 4);
  ctx.fillRect(lx + 6, ly - 9, 4, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(lx + 6, ly - 6, 4, 3);
  ctx.fillRect(lx + 7, ly - 8, 2, 2);
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(lx + 7, ly - 5, 2, 2);
  ctx.restore();
}

function drawSingleStreetLamp(ctx: CanvasRenderingContext2D, lx: number, ly: number) {
  // Reference 2 Ornate Twin-Globe Wrought-Iron Floral Streetlamp!
  ctx.save();
  // Soft warm ambient pool & contact shadow at post base
  ctx.fillStyle = 'rgba(18, 28, 18, 0.36)';
  ctx.beginPath();
  ctx.ellipse(lx + 8, ly + 15, 5, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Molded cast-iron plinth & slender fluted column (26px tall, rising above tile!)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(lx + 5, ly + 13, 6, 3);
  ctx.fillRect(lx + 6, ly + 10, 4, 3);
  ctx.fillRect(lx + 7, ly - 9, 2, 20);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(lx + 7, ly - 8, 1, 18);

  // Scrolled Twin Iron Crossarms & Center Finial Spire
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(lx + 1, ly - 8, 14, 2);
  ctx.fillRect(lx + 2, ly - 6, 2, 2);
  ctx.fillRect(lx + 12, ly - 6, 2, 2);
  ctx.fillRect(lx + 7, ly - 12, 2, 4);

  // Tiny hanging flower basket accents under crossarms!
  ctx.fillStyle = '#15803d';
  ctx.fillRect(lx + 4, ly - 6, 2, 2);
  ctx.fillRect(lx + 10, ly - 6, 2, 2);
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(lx + 4, ly - 5, 1, 1);
  ctx.fillRect(lx + 11, ly - 5, 1, 1);

  // Twin Frosted-Ivory Glowing Glass Globes (Left & Right) + Soft Golden Halos
  for (const gx of [lx + 2, lx + 14]) {
    ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
    ctx.beginPath();
    ctx.arc(gx, ly - 10, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(gx, ly - 10, 3.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(gx, ly - 10, 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(gx - 1, ly - 11, 1.5, 1.5);
  }
  ctx.restore();
}

function drawParkBench(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  orientation: 'N' | 'E' | 'S' | 'W' = 'N',
  w = 2,
  h = 1
) {
  const isVertical = orientation === 'E' || orientation === 'W' || (w === 1 && h === 2);
  ctx.save();
  if (isVertical) {
    const px = bx + 2;
    const py = by + 2;
    ctx.fillStyle = 'rgba(15, 25, 15, 0.35)';
    ctx.fillRect(px + 1, py + 24, 12, 4);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px, py, 12, 26);
    ctx.fillStyle = '#d99b52';
    ctx.fillRect(px + 2, py + 2, 3, 22);
    ctx.fillStyle = '#f3d098';
    ctx.fillRect(px + 6, py + 2, 4, 22);
  } else {
    // Crisp 3D HGSS Slatted Cream-Oak & Wrought-Iron Park Bench (Reference 2 style!)
    const px = bx + 2;
    const py = by + 1;
    ctx.fillStyle = 'rgba(15, 25, 15, 0.35)';
    ctx.fillRect(px + 1, py + 12, 26, 4);

    // Dark iron frame & scrolled armrests
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px, py + 1, 28, 12);
    ctx.fillRect(px + 2, py + 12, 3, 3);
    ctx.fillRect(px + 23, py + 12, 3, 3);

    // Warm sunlit backrest slats
    ctx.fillStyle = '#f5dfb5';
    ctx.fillRect(px + 2, py + 2, 24, 2);
    ctx.fillStyle = '#e0b879';
    ctx.fillRect(px + 2, py + 5, 24, 2);

    // Seat slats with highlight bevel
    ctx.fillStyle = '#f7e6c4';
    ctx.fillRect(px + 1, py + 8, 26, 2);
    ctx.fillStyle = '#cfa05e';
    ctx.fillRect(px + 1, py + 10, 26, 2);
    // Iron armrests on left & right ends
    ctx.fillStyle = '#334155';
    ctx.fillRect(px, py + 5, 2, 7);
    ctx.fillRect(px + 26, py + 5, 2, 7);
  }
  ctx.restore();
}

function drawArcadeVendingMachine(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Shadow
  ctx.fillStyle = 'rgba(20, 25, 20, 0.4)';
  ctx.fillRect(px + 2, py + 26, 20, 4);

  // Machine body (Retro red Pokémon Vending Machine)
  ctx.fillStyle = '#dc2626'; // Poké red
  ctx.fillRect(px, py, 20, 28);
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 1;
  ctx.strokeRect(px, py, 20, 28);

  // Top header illuminated panel
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 2, py + 2, 16, 5);
  ctx.fillStyle = '#1e3a8a';
  ctx.font = 'bold 5px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DRINKS', px + 10, py + 6);

  // Drink display window with 3 glowing bottle slots (Water, Soda, Lemonade)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 2, py + 8, 16, 9);
  // Blue bottle (Fresh Water)
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 4, py + 9, 3, 5);
  // Green bottle (Soda Pop)
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(px + 8.5, py + 9, 3, 5);
  // Yellow bottle (Lemonade)
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 13, py + 9, 3, 5);

  // Coin insert & buttons
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(px + 2, py + 18, 16, 3);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(px + 14, py + 18, 2, 3); // coin slot

  // Dispenser tray flap
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 4, py + 22, 12, 4);
}

function drawHarborTelescope(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Shadow
  ctx.fillStyle = 'rgba(20, 25, 20, 0.35)';
  ctx.beginPath();
  ctx.ellipse(px + 4, py + 16, 6, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Heavy steel pedestal base
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 1, py + 13, 6, 4);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 2, py + 6, 4, 8);

  // Coin box
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 1, py + 8, 3, 4);

  // Polished brass swivel mount & telescope barrel (pointing west toward ocean)
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px, py + 3, 6, 4);
  // Telescope barrel angled west (pointing left)
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(px - 5, py + 1, 10, 4);
  // Lens hood
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px - 7, py, 3, 6);
  // Glass lens (facing sea)
  ctx.fillStyle = '#67e8f9';
  ctx.fillRect(px - 7, py + 1, 1, 4);
  // Eyepiece
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 5, py + 2, 2, 2);
}

// ==========================================
// 5. EAST QUARTER & LOOKOUT CREATIVE DISTRICTS
// ==========================================
function drawLookoutPlaque(ctx: CanvasRenderingContext2D) {
  const pxTile = 39 + TOWN_OFFSET_X;
  if (townConfig.getTileOverride(pxTile, 5) !== undefined) return;

  const telescope = townConfig.getBuilding('telescope');
  if (!telescope || telescope.hidden || telescope.x !== 37 + TOWN_OFFSET_X || telescope.y !== 3) {
    return;
  }

  ctx.fillStyle = '#475569';
  ctx.fillRect(pxTile * TILE_SIZE + 2, 5 * TILE_SIZE + 2, 12, 12);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(pxTile * TILE_SIZE + 7, 5 * TILE_SIZE + 4, 2, 8);
  ctx.fillRect(pxTile * TILE_SIZE + 4, 5 * TILE_SIZE + 7, 8, 2);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(pxTile * TILE_SIZE + 6, 5 * TILE_SIZE + 6, 4, 4);
}

function drawNorthFacingTelescope(ctx: CanvasRenderingContext2D, px: number, py: number) {
  // Shadow
  ctx.fillStyle = 'rgba(20, 25, 20, 0.35)';
  ctx.beginPath();
  ctx.ellipse(px + 4, py + 12, 5, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Steel tripod base
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 1, py + 8, 6, 3);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 2, py + 3, 4, 6);

  // Swivel mount
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 1, py + 1, 6, 3);

  // Telescope barrel pointing North/Upward
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(px + 2, py - 5, 4, 7);
  // Lens hood flared at top
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 1, py - 7, 6, 2);
  // Cyan glass lens pointing north towards horizon
  ctx.fillStyle = '#67e8f9';
  ctx.fillRect(px + 2, py - 7, 4, 1);
  // Eyepiece at bottom
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 3, py + 4, 2, 2);
}

function renderBerryGardenGround(ctx: CanvasRenderingContext2D) {
  const garden = townConfig.getBuilding('garden') || townConfig.getBuilding('berry');
  if (garden?.hidden) return;
  const bx = (garden ? garden.x : 51) * TILE_SIZE;
  const by = (garden ? garden.y : 35) * TILE_SIZE;
  const bw = (garden ? garden.w : 7) * TILE_SIZE;
  const bh = (garden ? garden.h : 9) * TILE_SIZE;
  ctx.save();

  // 1. Chamfered Cream-Limestone & Boxwood Hedge Botanical Enclosure (Breaks boxy silhouette!)
  ctx.fillStyle = '#65b543';
  ctx.fillRect(bx, by, bw, bh);

  // Chamfered sandstone border rim
  ctx.fillStyle = '#3f2e1e';
  ctx.beginPath();
  ctx.moveTo(bx + 10, by);
  ctx.lineTo(bx + bw - 10, by);
  ctx.lineTo(bx + bw, by + 10);
  ctx.lineTo(bx + bw, by + bh - 10);
  ctx.lineTo(bx + bw - 10, by + bh);
  ctx.lineTo(bx + 10, by + bh);
  ctx.lineTo(bx, by + bh - 10);
  ctx.lineTo(bx, by + 10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e7decb';
  ctx.beginPath();
  ctx.moveTo(bx + 11, by + 1.5);
  ctx.lineTo(bx + bw - 11, by + 1.5);
  ctx.lineTo(bx + bw - 1.5, by + 11);
  ctx.lineTo(bx + bw - 1.5, by + bh - 11);
  ctx.lineTo(bx + bw - 11, by + bh - 1.5);
  ctx.lineTo(bx + 11, by + bh - 1.5);
  ctx.lineTo(bx + 1.5, by + bh - 11);
  ctx.lineTo(bx + 1.5, by + 11);
  ctx.closePath();
  ctx.fill();

  // Lush Emerald Clover Orchard Turf inside enclosure (Replaces flat brown mud rectangle!)
  ctx.fillStyle = '#5fb03d';
  ctx.fillRect(bx + 5, by + 5, bw - 10, bh - 10);
  ctx.fillStyle = '#75c950';
  for (let ty = by + 10; ty < by + bh - 10; ty += 12) {
    for (let tx = bx + 10; tx < bx + bw - 10; tx += 14) {
      if ((tx + ty) % 3 === 0) ctx.fillRect(tx, ty, 3, 2);
    }
  }

  // 2. Cross-Shaped Warm Limestone Garden Promenade & Central Sun Medallion
  const midX = bx + Math.floor(bw / 2);
  const midY = by + 4 * TILE_SIZE + 8;
  ctx.fillStyle = '#a89f91';
  ctx.fillRect(bx + 2, midY - 8, bw - 4, 16);
  ctx.fillRect(midX - 9, by + 6, 18, bh - 8);
  ctx.fillStyle = '#ede6d8';
  ctx.fillRect(bx + 2, midY - 7, bw - 4, 14);
  ctx.fillRect(midX - 8, by + 6, 16, bh - 8);

  // Stepping stone joints
  ctx.fillStyle = '#cfc5b4';
  for (let sx = bx + 8; sx < bx + bw - 8; sx += 12) {
    ctx.fillRect(sx, midY - 7, 1, 14);
  }
  for (let sy = by + 12; sy < by + bh - 8; sy += 12) {
    ctx.fillRect(midX - 8, sy, 16, 1);
  }

  // Central Golden Floral Sun Medallion
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.arc(midX, midY, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(midX, midY, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(midX, midY, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // 3. Four Framed Honey-Cedar Raised Planter Beds (NW, NE, SW, SE Quadrants!)
  const drawRaisedSoilBed = (px: number, py: number, pw: number, ph: number) => {
    ctx.fillStyle = '#3b1d0a';
    ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = '#b4692c';
    ctx.fillRect(px + 1, py + 1, pw - 2, ph - 2);
    ctx.fillStyle = '#e09850';
    ctx.fillRect(px + 1, py + 1, pw - 2, 2);
    ctx.fillStyle = '#5c3315';
    ctx.fillRect(px + 3, py + 3, pw - 6, ph - 6);
    for (let fy = py + 7; fy < py + ph - 5; fy += 6) {
      ctx.fillStyle = '#3e210c';
      ctx.fillRect(px + 4, fy, pw - 8, 2);
      ctx.fillStyle = '#78441e';
      ctx.fillRect(px + 4, fy + 2, pw - 8, 1);
    }
  };

  drawRaisedSoilBed(bx + 8, by + 16, 36, 40);           // NW Oran Bed
  drawRaisedSoilBed(bx + bw - 44, by + 16, 36, 40);     // NE Pecha Bed
  drawRaisedSoilBed(bx + 8, midY + 12, 36, 44);         // SW Cheri Bed
  drawRaisedSoilBed(bx + bw - 44, midY + 12, 36, 44);   // SE Sitrus & Apiary Bed
  ctx.restore();
}

function renderBerryGardenFoliage(ctx: CanvasRenderingContext2D) {
  const garden = townConfig.getBuilding('garden') || townConfig.getBuilding('berry');
  if (garden?.hidden) return;
  const bx = (garden ? garden.x : 51) * TILE_SIZE;
  const by = (garden ? garden.y : 35) * TILE_SIZE;
  const bw = (garden ? garden.w : 7) * TILE_SIZE;
  const bh = (garden ? garden.h : 9) * TILE_SIZE;
  const midX = bx + Math.floor(bw / 2);
  const midY = by + 4 * TILE_SIZE + 8;
  ctx.save();

  // 1. Lush Boxwood & Blossom Borders along North/South Walls (leaving South Archway clear!)
  drawFlowerBed(ctx, bx + 8, by + 2, midX - bx - 18, 11);
  drawFlowerBed(ctx, midX + 10, by + 2, bw - (midX - bx) - 18, 11);
  drawFlowerBed(ctx, bx + 8, by + bh - 13, midX - bx - 18, 11);
  drawFlowerBed(ctx, midX + 10, by + bh - 13, bw - (midX - bx) - 18, 11);

  // 2. Dense, Colorful Multi-Bush Berry Rows in All 4 Raised Beds!
  // NW Bed: Cobalt Oran & Bluk Berry Bushes
  drawBerryPot(ctx, bx + 11, by + 21, '#3b82f6', '#1d4ed8');
  drawBerryPot(ctx, bx + 27, by + 21, '#38bdf8', '#0284c7');
  drawBerryPot(ctx, bx + 19, by + 37, '#3b82f6', '#1d4ed8');

  // NE Bed: Pink Pecha Berry Trellis & Blossoms
  ctx.fillStyle = '#78350f';
  ctx.fillRect(bx + bw - 41, by + 17, 30, 3);
  ctx.fillRect(bx + bw - 39, by + 14, 2, 8);
  ctx.fillRect(bx + bw - 17, by + 14, 2, 8);
  drawBerryPot(ctx, bx + bw - 41, by + 22, '#f472b6', '#be185d');
  drawBerryPot(ctx, bx + bw - 25, by + 22, '#fb7185', '#e11d48');
  drawBerryPot(ctx, bx + bw - 33, by + 38, '#ec4899', '#9d174d');

  // SW Bed: Ruby Cheri & Leppa Berry Orchard + Yellow Sprayduck Watering Can!
  drawBerryPot(ctx, bx + 11, midY + 16, '#ef4444', '#b91c1c');
  drawBerryPot(ctx, bx + 27, midY + 16, '#f97316', '#c2410c');
  drawBerryPot(ctx, bx + 11, midY + 35, '#ef4444', '#b91c1c');
  // Cute Golden Sprayduck Watering Can
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(bx + 29, midY + 39, 9, 7);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(bx + 30, midY + 40, 7, 5);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(bx + 37, midY + 41, 3, 2);

  // SE Bed: Golden Sitrus Berries + Combee Honey-Beehive Apiary + Copper Berry Blender!
  drawBerryPot(ctx, bx + bw - 41, midY + 16, '#eab308', '#ca8a04');
  drawBerryPot(ctx, bx + bw - 41, midY + 35, '#a3e635', '#4d7c0f');
  // Tiered Golden Honey-Beehive (Combee Apiary)
  const hx = bx + bw - 23;
  const hy = midY + 17;
  ctx.fillStyle = '#451a03';
  ctx.fillRect(hx + 3, hy + 10, 6, 5);
  ctx.beginPath();
  ctx.arc(hx + 6, hy + 7, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(hx + 1, hy + 6, 10, 3);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(hx + 2, hy + 3, 8, 3);
  ctx.fillRect(hx + 3, hy + 1, 6, 2);
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(hx + 5, hy + 7, 2, 2); // Hive entrance hole

  // Copper Berry-Blender Barrel below Apiary
  ctx.fillStyle = '#451a03';
  ctx.fillRect(hx, midY + 36, 11, 11);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(hx + 1, midY + 37, 9, 9);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(hx + 1, midY + 39, 9, 1.5);
  ctx.fillRect(hx + 1, midY + 43, 9, 1.5);

  // 3. Majestic Sakura Cherry Tree (if default/hidden fallback)
  const sakura = townConfig.getBuilding('tree_sakura');
  if (!sakura || sakura.hidden) {
    drawSakuraCherryTree(ctx, bx + 3 * TILE_SIZE - 4, by + 1.5 * TILE_SIZE);
  }

  // 4. Rose-Vine Wooden Garden Archway over South Entrance!
  ctx.fillStyle = '#451a03';
  ctx.fillRect(midX - 11, by + bh - 12, 3, 11);
  ctx.fillRect(midX + 8, by + bh - 12, 3, 11);
  ctx.fillRect(midX - 12, by + bh - 14, 24, 4);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(midX - 11, by + bh - 15, 22, 3);
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(midX - 8, by + bh - 15, 3, 2);
  ctx.fillRect(midX - 1, by + bh - 16, 3, 2);
  ctx.fillRect(midX + 6, by + bh - 15, 3, 2);
  ctx.restore();
}

function drawBerryPot(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  berryColor: string,
  berryDark: string
) {
  // Shadow
  ctx.fillStyle = 'rgba(20, 25, 20, 0.35)';
  ctx.beginPath();
  ctx.ellipse(px + 6, py + 12, 6, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Terracotta pot
  ctx.fillStyle = '#9a3412';
  ctx.fillRect(px + 2, py + 6, 8, 7);
  ctx.fillStyle = '#c2410c';
  ctx.fillRect(px + 1, py + 5, 10, 2); // Rim
  ctx.fillRect(px + 3, py + 7, 6, 5);
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(px + 3, py + 7, 2, 5); // Highlight
  ctx.fillStyle = '#2e1c10';
  ctx.fillRect(px + 2, py + 5, 8, 1); // Pot soil inside rim

  // Berry Shrub Foliage
  ctx.fillStyle = '#166534';
  ctx.fillRect(px, py, 12, 6);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(px + 1, py - 1, 10, 5);
  ctx.fillStyle = '#86efac';
  ctx.fillRect(px + 2, py - 2, 8, 2);

  // Berries clusters (3-4 pixel berries)
  ctx.fillStyle = berryDark;
  ctx.fillRect(px + 2, py + 1, 3, 3);
  ctx.fillRect(px + 7, py + 2, 3, 3);
  ctx.fillRect(px + 4, py - 1, 3, 3);

  ctx.fillStyle = berryColor;
  ctx.fillRect(px + 2, py + 1, 2, 2);
  ctx.fillRect(px + 7, py + 2, 2, 2);
  ctx.fillRect(px + 4, py - 1, 2, 2);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 2, py + 1, 1, 1);
  ctx.fillRect(px + 7, py + 2, 1, 1);
  ctx.fillRect(px + 4, py - 1, 1, 1);
}

export function drawSakuraCherryTree(ctx: CanvasRenderingContext2D, x: number, y: number) {
  // Ground Shadow (oval on ground)
  ctx.fillStyle = 'rgba(20, 50, 15, 0.28)';
  ctx.beginPath();
  ctx.ellipse(x + 12, y + 24, 11, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm trunk with root flare
  ctx.fillStyle = '#3a2010'; // Shadow bark
  ctx.fillRect(x + 9, y + 16, 6, 9);
  ctx.fillRect(x + 8, y + 22, 8, 3); // Root base
  ctx.fillStyle = '#5c381f'; // Mid bark
  ctx.fillRect(x + 9, y + 16, 4, 9);
  ctx.fillRect(x + 8, y + 22, 5, 2);
  ctx.fillStyle = '#784c2a'; // Sunlit bark ridge
  ctx.fillRect(x + 9, y + 17, 2, 8);

  // --- Sakura Blossom Canopy Multi-Lobed Sphere ---
  // 1. Deep Outline & Underbelly Shadow (Deep plum / berry)
  ctx.fillStyle = '#831843';
  ctx.fillRect(x + 4, y + 1, 16, 19);
  ctx.fillRect(x + 2, y + 4, 20, 14);
  ctx.fillRect(x + 1, y + 6, 22, 10);
  ctx.fillRect(x, y + 8, 24, 6);

  // 2. Primary Sakura Pink Body
  ctx.fillStyle = '#db2777';
  ctx.fillRect(x + 4, y + 2, 15, 17);
  ctx.fillRect(x + 2, y + 5, 19, 12);
  ctx.fillRect(x + 1, y + 7, 21, 8);

  // 3. Lower Shaded Clump (Bottom-Right Sphere)
  ctx.fillStyle = '#be185d';
  ctx.fillRect(x + 11, y + 11, 10, 7);
  ctx.fillRect(x + 13, y + 9, 8, 8);
  ctx.fillRect(x + 10, y + 14, 8, 4);

  // 4. Mid-Tone Blossom Pink Clumps (Center & Left)
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(x + 3, y + 4, 14, 12);
  ctx.fillRect(x + 5, y + 2, 12, 13);
  ctx.fillRect(x + 8, y + 5, 10, 8);
  ctx.fillRect(x + 2, y + 8, 8, 7);

  // 5. Sunlit Petals (Top-Left & Crown Lobes - light soft pink & white)
  ctx.fillStyle = '#fbcfe8';
  ctx.fillRect(x + 4, y + 3, 9, 8);
  ctx.fillStyle = '#fdf2f8';
  ctx.fillRect(x + 5, y + 2, 6, 3);
  ctx.fillRect(x + 8, y + 4, 3, 2);

  // 6. Falling cherry blossom petals floating gently around tree base
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(x + 2, y + 22, 2, 1);
  ctx.fillRect(x + 21, y + 20, 2, 1);
  ctx.fillRect(x + 18, y + 25, 2, 1);
  ctx.fillStyle = '#fbcfe8';
  ctx.fillRect(x - 2, y + 18, 1, 1);
  ctx.fillRect(x + 24, y + 16, 1, 1);
}

function renderContestStageGround(ctx: CanvasRenderingContext2D) {
  const contest = townConfig.getBuilding('contest');
  if (!contest || contest.hidden) return;
  const cx = contest.x * TILE_SIZE;
  const cy = contest.y * TILE_SIZE;
  const cw = contest.w * TILE_SIZE; // 112px (7 tiles)
  const ch = contest.h * TILE_SIZE; // 128px (8 tiles)
  const midX = cx + cw / 2;
  ctx.save();

  // 1. Chamfered Rose-Marble & Champagne Grand Contest Courtyard (51..57, 48..55)
  ctx.fillStyle = '#500724';
  ctx.fillRect(cx, cy, cw, ch);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(cx + 1, cy + 1, cw - 2, ch - 2);
  for (let ty = 0; ty < contest.h; ty++) {
    for (let tx = 0; tx < contest.w; tx++) {
      const px = cx + tx * TILE_SIZE;
      const py = cy + ty * TILE_SIZE;
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#fff5f7' : '#fce7f3';
      ctx.fillRect(px + 2, py + 2, TILE_SIZE - 3, TILE_SIZE - 3);
    }
  }

  // Grand Crimson-Velvet & Gold VIP Walk-Up Carpet from South Street (cy + 66 .. cy + ch)
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(midX - 18, cy + 64, 36, ch - 65);
  ctx.fillStyle = '#e11d48';
  ctx.fillRect(midX - 15, cy + 64, 30, ch - 65);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(midX - 16, cy + 64, 2, ch - 65);
  ctx.fillRect(midX + 14, cy + 64, 2, ch - 65);

  // 2. Curved Semi-Circular Rosewood & Gold Starlight Stage Deck (cy + 24 .. cy + 72)
  const stageTop = cy + 26;
  const stageH = 44;
  ctx.fillStyle = 'rgba(24, 10, 28, 0.36)';
  ctx.fillRect(cx + 4, stageTop + stageH, cw - 8, 4);
  ctx.beginPath();
  ctx.ellipse(midX, stageTop + stageH, 48, 9, 0, 0, Math.PI);
  ctx.fill();

  // Gold-rimmed stage platform + curved front apron!
  ctx.fillStyle = '#451a03';
  ctx.fillRect(cx + 3, stageTop, cw - 6, stageH);
  ctx.beginPath();
  ctx.ellipse(midX, stageTop + stageH - 2, 48, 8, 0, 0, Math.PI);
  ctx.fill();

  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(cx + 4, stageTop + 1, cw - 8, stageH - 2);
  ctx.beginPath();
  ctx.ellipse(midX, stageTop + stageH - 3, 46, 7, 0, 0, Math.PI);
  ctx.fill();

  ctx.fillStyle = '#881337';
  ctx.fillRect(cx + 6, stageTop + 3, cw - 12, stageH - 6);
  ctx.beginPath();
  ctx.ellipse(midX, stageTop + stageH - 4, 44, 5.5, 0, 0, Math.PI);
  ctx.fill();

  // Warm honey-cherry parquet stage inlay + Central Golden Contest Star!
  ctx.fillStyle = '#be185d';
  ctx.fillRect(cx + 10, stageTop + 6, cw - 20, stageH - 12);
  const starY = stageTop + 26;
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(midX, starY, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#db2777';
  ctx.beginPath();
  ctx.arc(midX, starY, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(midX - 7, starY - 1.5, 14, 3);
  ctx.fillRect(midX - 1.5, starY - 7, 3, 14);

  // 7 Jewel-Toned Rainbow Footlights along curved stage lip
  const lightColors = ['#f43f5e', '#06b6d4', '#fde047', '#a855f7', '#10b981', '#f97316', '#38bdf8'];
  for (let i = 0; i < 7; i++) {
    const lx = cx + 14 + i * 14;
    const ly = stageTop + stageH - 3 + Math.round(Math.sin(((i + 0.5) / 7) * Math.PI) * 3);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(lx - 2, ly - 1, 5, 4);
    ctx.fillStyle = lightColors[i];
    ctx.fillRect(lx - 1, ly, 3, 2);
  }
  ctx.restore();
}

function renderContestProps(ctx: CanvasRenderingContext2D) {
  const contest = townConfig.getBuilding('contest');
  if (!contest || contest.hidden) return;

  const cx = contest.x * TILE_SIZE;
  const cy = contest.y * TILE_SIZE;
  const cw = contest.w * TILE_SIZE;
  const midX = cx + cw / 2;
  ctx.save();

  // 1. Hearthome Grand Crystalline Rose-Quartz & Gilded Glass Contest Dome Canopy (cy - 8 .. cy + 32)!
  const domeBaseY = cy + 28;
  // Flanking Pearl-Marble & Gold Colonnade Wings
  ctx.fillStyle = '#3b0724';
  ctx.fillRect(cx + 2, cy + 8, cw - 4, 22);
  ctx.fillStyle = '#fdf2f8';
  ctx.fillRect(cx + 3, cy + 9, cw - 6, 20);
  ctx.fillStyle = '#db2777';
  ctx.fillRect(cx + 3, cy + 9, cw - 6, 5);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx + 2, cy + 14, cw - 4, 2);

  // Hemispherical Faceted Rose-Crystal Rotunda Dome (arc guarantees zero floating finial!)
  ctx.fillStyle = '#500724';
  ctx.beginPath();
  ctx.arc(midX, cy + 14, 28, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ec4899';
  ctx.beginPath();
  ctx.arc(midX, cy + 14, 26, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f9a8d4';
  ctx.beginPath();
  ctx.arc(midX - 3, cy + 14, 19, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Sparkling crystal glass ribs & golden finial crown on dome apex (cy + 14 - 28 = cy - 14)
  ctx.strokeStyle = '#fdf2f8';
  ctx.lineWidth = 1.2;
  for (const rx of [-12, 0, 12]) {
    ctx.beginPath();
    ctx.moveTo(midX + rx * 0.4, cy - 12);
    ctx.lineTo(midX + rx * 1.4, cy + 13);
    ctx.stroke();
  }
  ctx.fillStyle = '#b45309';
  ctx.fillRect(midX - 5, cy - 16, 10, 3);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(midX - 1.5, cy - 21, 3, 6);
  ctx.fillRect(midX - 4, cy - 19, 8, 2);

  // Iconic 3D Pokémon Contest Master-Ribbon Bow Emblem on Dome Front!
  const ribY = cy + 12;
  ctx.fillStyle = '#831843';
  ctx.fillRect(midX - 13, ribY - 5, 26, 10);
  // Left & Right Ribbon Loops + Fluttering Tails
  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(midX - 12, ribY - 4, 10, 8);
  ctx.fillRect(midX + 2, ribY - 4, 10, 8);
  ctx.fillRect(midX - 8, ribY + 4, 5, 6);
  ctx.fillRect(midX + 3, ribY + 4, 5, 6);
  // Golden Center Knot
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(midX, ribY, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(midX - 1, ribY - 1, 2, 2);

  // 5 Master-Rank Contest Category Pennant Banners (Cool, Beauty, Cute, Smart, Tough)
  const bannerCols = ['#ef4444', '#3b82f6', '#f472b6', '#22c55e', '#eab308'];
  for (let b = 0; b < 5; b++) {
    const bx = cx + 10 + (b < 2 ? b * 12 : 52 + (b - 2) * 12);
    if (b === 2) continue; // Center occupied by Master Ribbon!
    ctx.fillStyle = bannerCols[b];
    ctx.fillRect(bx, cy + 16, 7, 10);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(bx, cy + 16, 7, 2);
  }
  // Rightmost Tough & Smart banners symmetrical on right wing
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(cx + cw - 29, cy + 16, 7, 10);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(cx + cw - 17, cy + 16, 7, 10);

  // Twin Golden Spotlight Truss Towers on Left & Right Stage Corners!
  for (const spX of [cx + 3, cx + cw - 9]) {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(spX, cy + 2, 6, domeBaseY - cy);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(spX + 1, cy + 3, 4, domeBaseY - cy - 2);
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(spX + 3, cy + 2, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Center Gold Star Podium & Vintage Chrome Microphone
  const pod = townConfig.getBuilding('podium');
  const podX = pod ? pod.x * TILE_SIZE : midX - 8;
  const podY = pod ? pod.y * TILE_SIZE : cy + 2.2 * TILE_SIZE;

  ctx.fillStyle = 'rgba(20, 25, 20, 0.42)';
  ctx.fillRect(podX - 2, podY + 12, 20, 3);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(podX - 1, podY + 6, 18, 7);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(podX, podY + 7, 16, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(podX + 7, podY + 8, 2, 3);
  ctx.fillRect(podX + 6, podY + 9, 4, 1);

  const micX = podX + 8;
  const micY = podY + 3;
  ctx.fillStyle = '#64748b';
  ctx.fillRect(micX - 0.5, micY - 7, 1, 8);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(micX - 1.5, micY - 10, 3, 3);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(micX - 0.5, micY - 9, 1, 1);

  // 3. Plush Crimson-Velvet Theatre Audience Benches & Brass Stanchions (leaving center carpet open!)
  for (const bx of [cx + 6, cx + cw - 36]) {
    const by = cy + 5.6 * TILE_SIZE;
    ctx.fillStyle = 'rgba(24, 10, 28, 0.35)';
    ctx.fillRect(bx + 1, by + 12, 28, 3);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(bx, by + 1, 30, 12);
    ctx.fillStyle = '#be123c';
    ctx.fillRect(bx + 2, by + 2, 26, 4);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(bx + 2, by + 7, 26, 4);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(bx, by + 1, 2, 11);
    ctx.fillRect(bx + 28, by + 1, 2, 11);
  }
  ctx.restore();
}

function renderRangerCampfireAndBenches(ctx: CanvasRenderingContext2D) {
  const cf = townConfig.getBuilding('campfire');
  if (!cf || cf.hidden) return;
  const fireX = cf.x * TILE_SIZE + 4;
  const fireY = cf.y * TILE_SIZE + 2;

  // Crisp dressed circular stone hearth pad (never leaves muddy dirt smear on stone plazas!)
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.ellipse(fireX + 4, fireY + 4, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.ellipse(fireX + 4, fireY + 3.5, 8.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(fireX + 4, fireY + 4, 5.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Natural stone ring (8 stones)
  const stoneColors = ['#64748b', '#475569', '#94a3b8', '#334155'];
  for (let a = 0; a < 8; a++) {
    const angle = (a * Math.PI * 2) / 8;
    const sx = fireX + 4 + Math.cos(angle) * 7 - 2;
    const sy = fireY + 4 + Math.sin(angle) * 4 - 2;
    ctx.fillStyle = stoneColors[a % 4];
    ctx.fillRect(sx, sy, 4, 3);
  }

  // Crossed burning logs in center
  ctx.fillStyle = '#451a03';
  ctx.fillRect(fireX + 1, fireY + 3, 7, 2);
  ctx.fillRect(fireX + 3, fireY + 1, 2, 7);

  // Cozy campfire flame & embers
  ctx.fillStyle = '#ea580c'; // Red-orange base
  ctx.fillRect(fireX + 2, fireY + 2, 5, 4);
  ctx.fillStyle = '#f97316'; // Vivid orange core
  ctx.fillRect(fireX + 3, fireY + 1, 3, 4);
  ctx.fillStyle = '#fef08a'; // Golden-white hot tip
  ctx.fillRect(fireX + 4, fireY, 1, 3);

  // Split-Log Benches around campfire
  drawLogBench(ctx, fireX - 10, fireY + 9, 16, true);  // South bench
  drawLogBench(ctx, fireX + 14, fireY - 2, 14, false); // East bench
}

function drawLogBench(ctx: CanvasRenderingContext2D, px: number, py: number, len: number, horizontal: boolean) {
  ctx.fillStyle = 'rgba(20, 25, 20, 0.35)';
  if (horizontal) {
    ctx.fillRect(px, py + 4, len, 2);
    ctx.fillStyle = '#3a2010';
    ctx.fillRect(px, py, len, 4);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(px + 1, py + 1, len - 2, 2);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(px + 2, py + 1, len - 4, 1);
  } else {
    ctx.fillRect(px + 3, py, 2, len);
    ctx.fillStyle = '#3a2010';
    ctx.fillRect(px, py, 4, len);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(px + 1, py + 1, 2, len - 2);
  }
}

// ==========================================
// EXPANDED 30 CUSTOM PIXEL-ART OBJECT RENDERERS
// ==========================================

export function drawPineTree(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 24, 12, 0.4)';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 28, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3e2723';
  ctx.fillRect(px + 12, py + 18, 8, 12);
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(px + 14, py + 18, 4, 11);
  ctx.fillStyle = '#8d6e63';
  ctx.fillRect(px + 15, py + 20, 2, 7);

  // Bottom Tier
  ctx.fillStyle = '#0f3319';
  ctx.beginPath();
  ctx.moveTo(px + 16, py + 2);
  ctx.lineTo(px + 31, py + 22);
  ctx.lineTo(px + 1, py + 22);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1b5229';
  ctx.beginPath();
  ctx.moveTo(px + 16, py + 4);
  ctx.lineTo(px + 29, py + 21);
  ctx.lineTo(px + 3, py + 21);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2e7d3e';
  ctx.fillRect(px + 6, py + 16, 20, 3);
  ctx.fillStyle = '#52a865';
  ctx.fillRect(px + 10, py + 17, 12, 1);

  // Mid Tier
  ctx.fillStyle = '#143d1f';
  ctx.beginPath();
  ctx.moveTo(px + 16, py - 6);
  ctx.lineTo(px + 28, py + 12);
  ctx.lineTo(px + 4, py + 12);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#246b35';
  ctx.beginPath();
  ctx.moveTo(px + 16, py - 4);
  ctx.lineTo(px + 26, py + 11);
  ctx.lineTo(px + 6, py + 11);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#388e4c';
  ctx.fillRect(px + 9, py + 7, 14, 3);

  // Top Tier
  ctx.fillStyle = '#1b5229';
  ctx.beginPath();
  ctx.moveTo(px + 16, py - 15);
  ctx.lineTo(px + 24, py + 2);
  ctx.lineTo(px + 8, py + 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2e7d3e';
  ctx.beginPath();
  ctx.moveTo(px + 16, py - 13);
  ctx.lineTo(px + 22, py + 1);
  ctx.lineTo(px + 10, py + 1);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#81c784';
  ctx.fillRect(px + 15, py - 15, 2, 4);

  // Pinecone accents
  ctx.fillStyle = '#795548';
  ctx.fillRect(px + 7, py + 19, 3, 3);
  ctx.fillRect(px + 22, py + 19, 3, 3);
  ctx.fillRect(px + 11, py + 9, 2, 3);
  ctx.restore();
}

export function drawAutumnTree(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 24, 12, 0.4)';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 28, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#422006';
  ctx.fillRect(px + 12, py + 16, 8, 14);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 14, py + 16, 4, 13);
  ctx.fillStyle = '#a16207';
  ctx.fillRect(px + 15, py + 18, 2, 8);

  ctx.fillStyle = '#7c2d12';
  ctx.beginPath();
  ctx.arc(px + 16, py + 6, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#c2410c';
  ctx.beginPath();
  ctx.arc(px + 12, py + 4, 12, 0, Math.PI * 2);
  ctx.arc(px + 20, py + 4, 12, 0, Math.PI * 2);
  ctx.arc(px + 16, py - 2, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.arc(px + 11, py + 1, 9, 0, Math.PI * 2);
  ctx.arc(px + 21, py + 1, 9, 0, Math.PI * 2);
  ctx.arc(px + 16, py - 4, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(px + 10, py - 2, 6, 0, Math.PI * 2);
  ctx.arc(px + 21, py - 2, 6, 0, Math.PI * 2);
  ctx.arc(px + 16, py - 7, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 15, py - 9, 3, 2);
  ctx.fillRect(px + 9, py - 4, 2, 2);
  ctx.fillRect(px + 21, py - 4, 2, 2);

  ctx.fillStyle = '#ea580c';
  ctx.fillRect(px + 4, py + 27, 2, 2);
  ctx.fillRect(px + 27, py + 26, 2, 2);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 25, py + 29, 2, 1);
  ctx.fillRect(px + 7, py + 29, 2, 1);
  ctx.restore();
}

export function drawBerryTree(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 24, 12, 0.4)';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 28, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 12, py + 16, 8, 14);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 14, py + 16, 4, 13);

  ctx.fillStyle = '#14532d';
  ctx.beginPath();
  ctx.arc(px + 16, py + 6, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.arc(px + 11, py + 3, 11, 0, Math.PI * 2);
  ctx.arc(px + 21, py + 3, 11, 0, Math.PI * 2);
  ctx.arc(px + 16, py - 3, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.arc(px + 10, py, 6, 0, Math.PI * 2);
  ctx.arc(px + 21, py, 6, 0, Math.PI * 2);
  ctx.arc(px + 16, py - 6, 7, 0, Math.PI * 2);
  ctx.fill();

  const drawBerry = (bx: number, by: number, color: string, hi: string) => {
    ctx.fillStyle = '#15803d';
    ctx.fillRect(bx + 1, by - 1, 1, 1);
    ctx.fillStyle = color;
    ctx.fillRect(bx, by, 3, 3);
    ctx.fillStyle = hi;
    ctx.fillRect(bx + 1, by, 1, 1);
  };

  drawBerry(px + 6, py + 4, '#2563eb', '#93c5fd');
  drawBerry(px + 14, py + 11, '#2563eb', '#93c5fd');
  drawBerry(px + 23, py + 6, '#2563eb', '#93c5fd');

  drawBerry(px + 9, py - 2, '#eab308', '#fef08a');
  drawBerry(px + 19, py + 11, '#eab308', '#fef08a');
  drawBerry(px + 17, py - 4, '#eab308', '#fef08a');

  drawBerry(px + 13, py + 3, '#ec4899', '#fbcfe8');
  drawBerry(px + 22, py - 1, '#ec4899', '#fbcfe8');
  ctx.restore();
}

export function drawSunflowerBed(ctx: CanvasRenderingContext2D, px: number, py: number, w: number, h: number) {
  ctx.save();
  ctx.fillStyle = '#475569';
  ctx.fillRect(px, py, w, h);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 1, py + 1, w - 2, 2);
  ctx.fillRect(px + 1, py + 1, 2, h - 2);

  ctx.fillStyle = '#3b2314';
  ctx.fillRect(px + 2, py + 2, w - 4, h - 4);
  ctx.fillStyle = '#543824';
  ctx.fillRect(px + 3, py + 3, w - 6, h - 6);

  const sunflowers = [
    { x: px + 6, y: py + 8 },
    { x: px + 16, y: py + 7 },
    { x: px + 25, y: py + 8 },
    { x: px + 8, y: py + 20 },
    { x: px + 17, y: py + 21 },
    { x: px + 24, y: py + 19 },
  ];

  for (const sf of sunflowers) {
    ctx.fillStyle = '#15803d';
    ctx.fillRect(sf.x, sf.y + 2, 2, 6);
    ctx.fillRect(sf.x - 2, sf.y + 4, 2, 2);
    ctx.fillRect(sf.x + 2, sf.y + 5, 2, 2);

    ctx.fillStyle = '#facc15';
    ctx.fillRect(sf.x - 3, sf.y - 2, 8, 6);
    ctx.fillRect(sf.x - 2, sf.y - 3, 6, 8);

    ctx.fillStyle = '#fef08a';
    ctx.fillRect(sf.x - 2, sf.y - 2, 2, 1);
    ctx.fillRect(sf.x + 2, sf.y - 2, 2, 1);

    ctx.fillStyle = '#451a03';
    ctx.fillRect(sf.x - 1, sf.y - 1, 4, 4);
    ctx.fillStyle = '#713f12';
    ctx.fillRect(sf.x, sf.y, 2, 2);
  }
  ctx.restore();
}

export function drawRockBoulder(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.4)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 13, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 2, py + 3, 12, 11);
  ctx.fillRect(px + 3, py + 2, 10, 13);

  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 3, py + 3, 10, 11);

  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 4, py + 4, 8, 9);
  ctx.fillRect(px + 3, py + 5, 9, 7);

  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 4, py + 3, 6, 3);
  ctx.fillRect(px + 3, py + 4, 4, 3);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 5, py + 3, 3, 1);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 7, py + 5, 1, 4);
  ctx.fillRect(px + 8, py + 8, 2, 1);
  ctx.fillRect(px + 9, py + 9, 1, 2);
  ctx.restore();
}

export function drawLilyPond(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(px + 16, py + 16, 15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.arc(px + 16, py + 16, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0369a1';
  ctx.beginPath();
  ctx.arc(px + 16, py + 16, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.arc(px + 16, py + 16, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(125, 211, 252, 0.45)';
  ctx.fillRect(px + 8, py + 10, 6, 1);
  ctx.fillRect(px + 17, py + 12, 8, 1);
  ctx.fillRect(px + 11, py + 21, 9, 1);

  ctx.fillStyle = '#f97316';
  ctx.fillRect(px + 18, py + 17, 5, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 20, py + 16, 2, 1);
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(px + 23, py + 16, 2, 3);

  const drawLilyPad = (lx: number, ly: number) => {
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(lx, ly, 4, 0.3, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(lx - 2, ly - 2, 2, 2);
  };

  drawLilyPad(px + 11, py + 14);
  drawLilyPad(px + 14, py + 21);
  drawLilyPad(px + 21, py + 11);

  ctx.fillStyle = '#f472b6';
  ctx.fillRect(px + 10, py + 12, 3, 3);
  ctx.fillStyle = '#fdf2f8';
  ctx.fillRect(px + 11, py + 11, 2, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 11, py + 12, 1, 1);
  ctx.restore();
}

export function drawPalmTree(ctx: CanvasRenderingContext2D, px: number, py: number, variant = 0) {
  // Authentic HGSS/BW 38x38px Radial Star-Frond Tropical Coconut Palm with 3 coastal variants!
  const v = ((variant % 3) + 3) % 3;
  ctx.save();
  // Stepped pixel sand shadow
  ctx.fillStyle = 'rgba(12, 30, 14, 0.30)';
  ctx.fillRect(px + 4, py + 29, 24, 3);
  ctx.fillRect(px + 7, py + 28, 18, 5);
  ctx.fillRect(px + 10, py + 27, 12, 7);

  // Gently curving ringed coconut trunk (right-leaning, left-leaning, or tall slender)
  const segs: readonly [number, number, number][] =
    v === 1
      ? [
          [14, 26, 7],
          [13, 22, 6],
          [11.5, 18, 5.5],
          [11, 14, 5],
          [11.5, 10, 4.5],
        ]
      : v === 2
        ? [
            [14, 27, 6],
            [14.5, 23, 5.5],
            [14, 18, 5],
            [13, 13, 4.5],
            [13.5, 8, 4],
          ]
        : [
            [13, 26, 7],
            [13.5, 22, 6],
            [14, 18, 5.5],
            [15, 14, 5],
            [15.5, 10, 4.5],
          ];
  for (const [sx, sy, sw] of segs) {
    ctx.fillStyle = '#2e1606';
    ctx.fillRect(px + sx - 1, py + sy, sw + 2, 5);
    ctx.fillStyle = '#8c5327';
    ctx.fillRect(px + sx, py + sy + 1, sw, 3);
    ctx.fillStyle = '#c47e44';
    ctx.fillRect(px + sx, py + sy + 1, 2, 3);
  }

  const cx = v === 1 ? px + 14 : v === 2 ? px + 15.5 : px + 17;
  const cy = v === 2 ? py + 6 : py + 8;

  // Cluster of crisp stepped pixel coconuts under crown
  const cocoOffsets = v === 1 ? [[-3, 2], [2, 2]] : [[-3, 2], [2, 2], [-0.5, 4]];
  for (const [ox, oy] of cocoOffsets) {
    ctx.fillStyle = '#241105';
    ctx.fillRect(Math.round(cx + ox - 2), Math.round(cy + oy - 2), 5, 5);
    ctx.fillStyle = '#7c4319';
    ctx.fillRect(Math.round(cx + ox - 1), Math.round(cy + oy - 1), 3, 3);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(Math.round(cx + ox - 1), Math.round(cy + oy - 1), 1, 1);
  }

  // Sweeping Arched Star Fronds radiating from crown center
  const frondSpecs: readonly [number, number, number, number, boolean][] =
    v === 1
      ? [
          [-16, 6, -9, -1, false],
          [15, 5, 8, -2, false],
          [-12, 12, -6, 4, false],
          [13, 11, 7, 3, false],
          [-14, -3, -8, -7, true],
          [14, -3, 8, -7, true],
          [-5, -10, -2, -7, true],
          [6, -10, 3, -7, true],
        ]
      : v === 2
        ? [
            [-14, 3, -8, -3, false],
            [16, 4, 9, -2, false],
            [-11, 10, -6, 3, false],
            [13, 10, 7, 3, false],
            [-13, -5, -7, -9, true],
            [14, -5, 8, -9, true],
            [-4, -12, -2, -9, true],
            [6, -12, 3, -9, true],
          ]
        : [
            [-16, 4, -9, -3, false],
            [16, 4, 9, -3, false],
            [-14, 11, -7, 3, false],
            [14, 11, 7, 3, false],
            [-15, -4, -8, -8, true],
            [15, -4, 8, -8, true],
            [-6, -11, -3, -8, true],
            [6, -11, 3, -8, true],
          ];

  for (const [ex, ey, qx, qy, sunlit] of frondSpecs) {
    ctx.strokeStyle = '#0d2b10';
    ctx.lineWidth = 6.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + qx, cy + qy, cx + ex, cy + ey);
    ctx.stroke();

    ctx.strokeStyle = sunlit ? (v === 2 ? '#4ade80' : '#3ea638') : '#247826';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + qx, cy + qy, cx + ex, cy + ey);
    ctx.stroke();

    ctx.strokeStyle = sunlit ? (v === 2 ? '#bef264' : '#94eb60') : '#65cc47';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + qx, cy + qy, cx + ex * 0.9, cy + ey * 0.9);
    ctx.stroke();
  }

  // Stepped pixel palm crown rosette
  ctx.fillStyle = '#a8f272';
  ctx.fillRect(Math.round(cx - 2), Math.round(cy - 3), 4, 4);
  ctx.fillStyle = '#d9f99d';
  ctx.fillRect(Math.round(cx - 1), Math.round(cy - 2), 2, 2);
  ctx.restore();
}

export function drawWillowTree(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 24, 12, 0.38)';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 29, 13, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2e1d14';
  ctx.fillRect(px + 12, py + 17, 8, 13);
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(px + 13, py + 18, 6, 11);
  ctx.fillStyle = '#8d6e63';
  ctx.fillRect(px + 15, py + 19, 2, 8);

  // Crown base
  ctx.fillStyle = '#0f3319';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 11, 15, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#166534';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 10, 14, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cascading weeping vines & foliage highlights
  for (const [vx, vh] of [
    [3, 15], [6, 17], [9, 16], [12, 14], [19, 14], [22, 16], [25, 17], [28, 14],
  ]) {
    ctx.fillStyle = '#14532d';
    ctx.fillRect(px + vx, py + 9, 2, vh);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(px + vx, py + 8, 2, vh - 3);
    ctx.fillStyle = '#86efac';
    ctx.fillRect(px + vx, py + 7, 1, Math.max(3, vh - 8));
  }

  ctx.fillStyle = '#4ade80';
  ctx.fillRect(px + 9, py + 3, 14, 3);
  ctx.fillStyle = '#bbf7d0';
  ctx.fillRect(px + 12, py + 2, 7, 2);
  ctx.restore();
}

export function drawBambooGrove(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 24, 12, 0.34)';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 29, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  const stalks: readonly [number, number, number, string][] = [
    [6, 5, 24, '#15803d'],
    [11, 3, 27, '#16a34a'],
    [16, 4, 26, '#22c55e'],
    [21, 6, 23, '#15803d'],
    [25, 8, 21, '#16a34a'],
  ];
  for (const [sx, sy, sh, col] of stalks) {
    ctx.fillStyle = '#052e16';
    ctx.fillRect(px + sx - 1, py + sy, 4, sh);
    ctx.fillStyle = col;
    ctx.fillRect(px + sx, py + sy, 3, sh);
    ctx.fillStyle = '#86efac';
    ctx.fillRect(px + sx, py + sy, 1, sh);
    for (let ny = sy + 4; ny < sy + sh - 2; ny += 5) {
      ctx.fillStyle = '#14532d';
      ctx.fillRect(px + sx - 1, py + ny, 4, 1);
      ctx.fillStyle = '#dcfce7';
      ctx.fillRect(px + sx, py + ny - 1, 2, 1);
    }
  }

  for (const [lx, ly, lw] of [[3, 6, 6], [13, 2, 7], [20, 4, 7], [7, 13, 5], [22, 11, 6]]) {
    ctx.fillStyle = '#166534';
    ctx.fillRect(px + lx, py + ly, lw, 3);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(px + lx + 1, py + ly, Math.max(2, lw - 2), 1);
  }
  ctx.restore();
}

export function drawDeadwoodTree(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 29, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dark outline trunk & flared roots
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(px + 12, py + 11, 8, 19);
  ctx.fillRect(px + 9, py + 26, 14, 4);
  ctx.fillStyle = '#44403c';
  ctx.fillRect(px + 13, py + 12, 6, 17);
  ctx.fillStyle = '#78716c';
  ctx.fillRect(px + 14, py + 13, 2, 14);
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(px + 15, py + 20, 2, 3);

  // Gnarled bare branches
  const limbs: readonly [number, number, number, number][] = [
    [6, 6, 7, 2],
    [4, 4, 4, 3],
    [19, 6, 8, 2],
    [25, 3, 3, 4],
    [10, 12, 4, 2],
    [15, 3, 2, 9],
    [12, 2, 3, 4],
    [20, 11, 6, 2],
  ];
  for (const [bx, by, bw, bh] of limbs) {
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(px + bx - 1, py + by - 1, bw + 2, bh + 2);
    ctx.fillStyle = '#57534e';
    ctx.fillRect(px + bx, py + by, bw, bh);
    ctx.fillStyle = '#a8a29e';
    ctx.fillRect(px + bx, py + by, Math.max(1, bw - 1), 1);
  }
  ctx.restore();
}

export function drawGoldenCelestiaTree(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 29, 13, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ivory silver trunk
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 12, py + 18, 8, 12);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(px + 13, py + 18, 6, 11);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 14, py + 19, 2, 8);

  // Golden radiant canopy
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.arc(px + 16, py + 12, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(px + 9, py + 15, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(px + 23, py + 15, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.arc(px + 16, py + 12, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(px + 9, py + 15, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(px + 23, py + 15, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(px + 16, py + 10, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 12, py + 4, 7, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 10, py + 9, 2, 2);
  ctx.fillRect(px + 21, py + 7, 2, 2);
  ctx.fillRect(px + 15, py + 14, 1, 2);
  ctx.restore();
}

export function drawLavenderBed(ctx: CanvasRenderingContext2D, px: number, py: number, w: number, h: number) {
  ctx.save();
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px, py, w, h);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 1, py + 1, w - 2, 2);
  ctx.fillRect(px + 1, py + 1, 2, h - 2);

  ctx.fillStyle = '#3b2314';
  ctx.fillRect(px + 2, py + 2, w - 4, h - 4);
  ctx.fillStyle = '#14532d';
  ctx.fillRect(px + 3, py + 4, w - 6, h - 7);

  for (let sy = py + 5; sy <= py + h - 8; sy += 9) {
    for (let sx = px + 5; sx <= px + w - 7; sx += 6) {
      ctx.fillStyle = '#15803d';
      ctx.fillRect(sx + 1, sy + 3, 2, 4);
      ctx.fillStyle = '#7e22ce';
      ctx.fillRect(sx, sy + 1, 4, 4);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(sx + 1, sy, 2, 4);
      ctx.fillStyle = '#f3e8ff';
      ctx.fillRect(sx + 1, sy, 1, 2);
    }
  }
  ctx.restore();
}

export function drawRoseBed(ctx: CanvasRenderingContext2D, px: number, py: number, w: number, h: number) {
  ctx.save();
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px, py, w, h);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 1, py + 1, w - 2, 2);
  ctx.fillRect(px + 1, py + 1, 2, h - 2);

  ctx.fillStyle = '#14532d';
  ctx.fillRect(px + 2, py + 2, w - 4, h - 4);
  ctx.fillStyle = '#166534';
  ctx.fillRect(px + 3, py + 3, w - 6, h - 6);

  let idx = 0;
  for (let ry = py + 5; ry <= py + h - 7; ry += 7) {
    for (let rx = px + 5; rx <= px + w - 7; rx += 6) {
      const isRed = idx % 2 === 0;
      ctx.fillStyle = isRed ? '#991b1b' : '#cbd5e1';
      ctx.fillRect(rx, ry, 4, 4);
      ctx.fillStyle = isRed ? '#ef4444' : '#ffffff';
      ctx.fillRect(rx + 1, ry + 1, 3, 2);
      ctx.fillStyle = isRed ? '#fecaca' : '#fef08a';
      ctx.fillRect(rx + 1, ry + 1, 1, 1);
      idx++;
    }
  }
  ctx.restore();
}

export function drawFloweringHydrangeaBush(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 24, 12, 0.36)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 7, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f2c14';
  ctx.beginPath();
  ctx.arc(px + 8, py + 8, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#166534';
  ctx.beginPath();
  ctx.arc(px + 8, py + 8, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(px + 4, py + 4, 8, 5);

  const clusters: readonly [number, number, string, string][] = [
    [3, 5, '#2563eb', '#7dd3fc'],
    [7, 3, '#7c3aed', '#c4b5fd'],
    [9, 7, '#db2777', '#f9a8d4'],
  ];
  for (const [cx, cy, base, hi] of clusters) {
    ctx.fillStyle = base;
    ctx.fillRect(px + cx, py + cy, 4, 4);
    ctx.fillStyle = hi;
    ctx.fillRect(px + cx + 1, py + cy, 2, 2);
  }
  ctx.restore();
}

export function drawMushroomPatch(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 7, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Main red spotted mushroom
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 4, py + 8, 4, 5);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(px + 5, py + 8, 2, 5);
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(px + 2, py + 4, 8, 5);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(px + 3, py + 4, 6, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 4, py + 5, 1, 1);
  ctx.fillRect(px + 7, py + 6, 1, 1);

  // Cyan glowshrooms
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(px + 10, py + 10, 2, 4);
  ctx.fillStyle = '#06b6d4';
  ctx.fillRect(px + 9, py + 8, 5, 3);
  ctx.fillStyle = '#a5f3fc';
  ctx.fillRect(px + 10, py + 8, 3, 1);
  ctx.fillStyle = '#22d3ee';
  ctx.fillRect(px + 12, py + 11, 3, 2);
  ctx.restore();
}

export function drawTreeStump(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 7, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2e1d14';
  ctx.fillRect(px + 3, py + 6, 10, 8);
  ctx.fillRect(px + 2, py + 11, 12, 3);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 4, py + 7, 8, 6);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 5, py + 8, 3, 5);

  // Cut wood ring top
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(px + 4, py + 5, 8, 3);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 6, py + 6, 4, 1);

  // Moss + sprout
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(px + 10, py + 10, 3, 3);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(px + 11, py + 8, 2, 2);
  ctx.fillRect(px + 13, py + 7, 1, 2);
  ctx.restore();
}

export function drawFallenLog(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
  ctx.fillRect(px + 2, py + 12, 28, 3);

  ctx.fillStyle = '#2e1d14';
  ctx.fillRect(px + 1, py + 4, 29, 9);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 2, py + 5, 24, 7);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 3, py + 6, 22, 3);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 7, py + 9, 6, 1);
  ctx.fillRect(px + 16, py + 7, 5, 1);

  // Right cut end
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(px + 25, py + 5, 4, 7);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 26, py + 7, 2, 3);

  // Moss blanket & tiny bracket fungus
  ctx.fillStyle = '#15803d';
  ctx.fillRect(px + 5, py + 4, 11, 3);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(px + 6, py + 4, 7, 2);
  ctx.fillStyle = '#f87171';
  ctx.fillRect(px + 19, py + 4, 3, 2);
  ctx.restore();
}

export function drawReedsClump(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(3, 105, 161, 0.28)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 6, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  const blades: readonly [number, number, number, string][] = [
    [3, 5, 9, '#15803d'],
    [5, 3, 11, '#22c55e'],
    [8, 4, 10, '#166534'],
    [10, 2, 12, '#22c55e'],
    [12, 6, 8, '#15803d'],
  ];
  for (const [bx, by, bh, col] of blades) {
    ctx.fillStyle = col;
    ctx.fillRect(px + bx, py + by, 2, bh);
  }
  ctx.fillStyle = '#86efac';
  ctx.fillRect(px + 6, py + 5, 1, 5);
  ctx.fillRect(px + 10, py + 4, 1, 6);

  // Cattail brown heads
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 5, py + 4, 2, 4);
  ctx.fillRect(px + 10, py + 3, 2, 4);
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(px + 5, py + 3, 1, 1);
  ctx.fillRect(px + 10, py + 2, 1, 1);
  ctx.restore();
}

export function drawMossyRockFormation(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.4)';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 28, 14, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Main tall boulder
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 3, py + 7, 22, 21);
  ctx.fillRect(px + 6, py + 4, 16, 24);
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 4, py + 8, 20, 19);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 6, py + 6, 15, 15);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 7, py + 6, 9, 5);

  // Secondary right boulder
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 19, py + 15, 11, 13);
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 20, py + 16, 9, 11);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 21, py + 16, 5, 3);

  // Moss carpet drape
  ctx.fillStyle = '#15803d';
  ctx.fillRect(px + 6, py + 5, 12, 4);
  ctx.fillRect(px + 8, py + 9, 5, 3);
  ctx.fillRect(px + 21, py + 15, 6, 3);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(px + 7, py + 5, 8, 2);
  ctx.fillRect(px + 22, py + 15, 4, 1);
  ctx.restore();
}

export function drawCrystalCluster(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 6, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 3, py + 12, 10, 3);

  // Side crystals
  ctx.fillStyle = '#6d28d9';
  ctx.fillRect(px + 3, py + 6, 3, 7);
  ctx.fillStyle = '#a855f7';
  ctx.fillRect(px + 4, py + 7, 1, 5);

  ctx.fillStyle = '#0369a1';
  ctx.fillRect(px + 10, py + 7, 3, 6);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 11, py + 8, 1, 4);

  // Center tall spire
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(px + 6, py + 2, 4, 11);
  ctx.fillRect(px + 7, py + 1, 2, 12);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(px + 7, py + 2, 2, 9);
  ctx.fillStyle = '#f0f9ff';
  ctx.fillRect(px + 7, py + 2, 1, 4);
  ctx.restore();
}

export function drawNaturalSpringPool(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 17, 15, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 16, 14, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 17, 11, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#06b6d4';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 17, 9, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#67e8f9';
  ctx.fillRect(px + 10, py + 15, 8, 2);
  ctx.fillRect(px + 14, py + 20, 7, 1);

  // Rim stones & moss accents
  for (const [rx, ry, moss] of [
    [3, 12, true], [8, 4, false], [17, 3, true], [25, 8, false], [26, 20, false], [5, 22, true],
  ] as const) {
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px + rx, py + ry, 4, 3);
    if (moss) {
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(px + rx + 1, py + ry, 2, 1);
    }
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.fillRect(px + 12, py + 11, 1, 2);
  ctx.fillRect(px + 20, py + 10, 1, 2);
  ctx.restore();
}

export function drawCactusSaguaro(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 5, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#052e16';
  ctx.fillRect(px + 5, py + 2, 6, 13);
  ctx.fillRect(px + 2, py + 6, 4, 5);
  ctx.fillRect(px + 10, py + 5, 4, 5);

  ctx.fillStyle = '#15803d';
  ctx.fillRect(px + 6, py + 3, 4, 11);
  ctx.fillRect(px + 3, py + 7, 3, 3);
  ctx.fillRect(px + 10, py + 6, 3, 3);

  ctx.fillStyle = '#4ade80';
  ctx.fillRect(px + 7, py + 4, 1, 9);
  ctx.fillRect(px + 3, py + 7, 1, 2);
  ctx.fillRect(px + 11, py + 6, 1, 2);

  // Flower crown
  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(px + 6, py + 1, 4, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 7, py + 1, 2, 1);
  ctx.restore();
}

export function drawStoneLantern(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 30, 6, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 3, py + 27, 10, 4);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 4, py + 27, 8, 2);

  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 6, py + 19, 4, 8);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 7, py + 19, 2, 8);

  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 4, py + 17, 8, 2);

  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 4, py + 10, 8, 7);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 5, py + 11, 6, 5);
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 4, py + 10, 1, 7);
  ctx.fillRect(px + 11, py + 10, 1, 7);
  ctx.fillRect(px + 7, py + 10, 2, 7);

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(px + 8, py + 4);
  ctx.lineTo(px + 15, py + 9);
  ctx.lineTo(px + 1, py + 9);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.moveTo(px + 8, py + 5);
  ctx.lineTo(px + 14, py + 9);
  ctx.lineTo(px + 2, py + 9);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 6, py + 6, 4, 2);

  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 7, py + 2, 2, 2);
  ctx.restore();
}

export function drawCyberLamp(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 30, 6, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 5, py + 27, 6, 4);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 6, py + 28, 4, 1);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 6, py + 6, 4, 21);
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 6, py + 6, 1, 21);

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(px + 7, py + 8, 2, 17);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 7, py + 9, 2, 15);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(px + 8, py + 10, 1, 13);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 4, py + 4, 8, 3);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 5, py + 4, 6, 1);
  ctx.restore();
}

export function drawCafeBistroTable(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 26, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Left Chair
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 3, py + 19, 6, 6);
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(px + 4, py + 20, 4, 4);
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 3, py + 16, 2, 6);

  // Right Chair
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 23, py + 19, 6, 6);
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(px + 24, py + 20, 4, 4);
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 27, py + 16, 2, 6);

  // Table Pole
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 13, py + 24, 6, 3);
  ctx.fillRect(px + 15, py + 12, 2, 12);

  // Round Parasol
  ctx.fillStyle = '#7c2d12';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 8, 14, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  const colors = ['#ea580c', '#fef3c7', '#ea580c', '#fef3c7', '#ea580c', '#fef3c7', '#ea580c', '#fef3c7'];
  for (let i = 0; i < 8; i++) {
    const a1 = (i * Math.PI) / 4;
    const a2 = ((i + 1) * Math.PI) / 4;
    ctx.fillStyle = colors[i];
    ctx.beginPath();
    ctx.moveTo(px + 16, py + 8);
    ctx.arc(px + 16, py + 8, 13, a1, a2);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 15, py + 6, 2, 3);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 15, py + 5, 2, 2);
  ctx.restore();
}

export function drawPicnicSet(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.fillRect(px + 4, py + 8, 26, 22);

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#dc2626' : '#ffffff';
      ctx.fillRect(px + 4 + c * 6, py + 8 + r * 5, 6, 5);
    }
  }

  ctx.fillStyle = '#fee2e2';
  ctx.fillRect(px + 3, py + 8, 1, 20);
  ctx.fillRect(px + 28, py + 8, 1, 20);

  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 6, py + 12, 10, 8);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 7, py + 13, 8, 6);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 8, py + 14, 6, 1);
  ctx.fillRect(px + 8, py + 16, 6, 1);
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 9, py + 9, 4, 4);

  ctx.fillStyle = '#0d9488';
  ctx.fillRect(px + 18, py + 11, 4, 7);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 19, py + 9, 2, 2);

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(px + 21, py + 22, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(px + 18, py + 20, 4, 4);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(px + 19, py + 21, 3, 1);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(px + 19, py + 22, 2, 1);
  ctx.restore();
}

export function drawRedMailbox(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 5, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#991b1b';
  ctx.fillRect(px + 4, py + 4, 8, 10);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(px + 5, py + 4, 6, 9);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(px + 5, py + 4, 2, 8);

  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(px + 8, py + 4, 4, Math.PI, 0);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 5, py + 6, 6, 1);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 7, py + 8, 2, 2);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 6, py + 11, 4, 2);
  ctx.restore();
}

export function drawTrashBins(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 7, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Green Compost Bin
  ctx.fillStyle = '#14532d';
  ctx.fillRect(px + 2, py + 5, 5, 9);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(px + 3, py + 5, 3, 8);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(px + 1, py + 3, 7, 2);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(px + 4, py + 8, 1, 2);

  // Blue Recycle Bin
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(px + 9, py + 5, 5, 9);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(px + 10, py + 5, 3, 8);
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(px + 8, py + 3, 7, 2);
  ctx.fillStyle = '#93c5fd';
  ctx.fillRect(px + 11, py + 8, 1, 2);
  ctx.restore();
}

export function drawPokeballItem(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 13, 6, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.arc(px + 8, py + 8, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(px + 8, py + 8, 5, Math.PI, 0);
  ctx.fill();

  ctx.fillStyle = '#f87171';
  ctx.beginPath();
  ctx.arc(px + 6, py + 6, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(px + 8, py + 8, 5, 0, Math.PI);
  ctx.fill();

  ctx.fillStyle = '#09090b';
  ctx.fillRect(px + 3, py + 7, 10, 2);

  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.arc(px + 8, py + 8, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(px + 8, py + 8, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPokestop(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(14, 165, 233, 0.3)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 29, 8, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 5, py + 26, 6, 4);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 6, py + 27, 4, 1);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 7, py + 12, 2, 14);

  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(px + 8, py + 9, 7, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(px + 8, py + 9, 6, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.arc(px + 8, py + 9, 4, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(px + 8, py + 9, 4, 0, Math.PI);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 4, py + 8, 8, 1);
  ctx.beginPath();
  ctx.arc(px + 8, py + 8.5, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawSnorlax(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.4)';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 24, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f4c5c';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 17, 13, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f4c5c';
  ctx.beginPath();
  ctx.moveTo(px + 7, py + 8);
  ctx.lineTo(px + 5, py + 4);
  ctx.lineTo(px + 10, py + 7);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(px + 22, py + 7);
  ctx.lineTo(px + 27, py + 4);
  ctx.lineTo(px + 25, py + 8);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(px + 16, py + 11, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 18, 9, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(px + 16, py + 12, 5, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 13, py + 11, 2, 1);
  ctx.fillRect(px + 17, py + 11, 2, 1);

  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 5, py + 21, 4, 3);
  ctx.fillRect(px + 23, py + 21, 4, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 4, py + 22, 1, 2);
  ctx.fillRect(px + 27, py + 22, 1, 2);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 9px monospace';
  ctx.fillText('z', px + 23, py + 6);
  ctx.font = 'bold 11px monospace';
  ctx.fillText('Z', px + 26, py - 1);
  ctx.restore();
}

export function drawSubstituteDoll(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 6, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#15803d';
  ctx.fillRect(px + 3, py + 5, 10, 9);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(px + 4, py + 5, 8, 8);

  ctx.fillStyle = '#22c55e';
  ctx.fillRect(px + 2, py + 6, 3, 4);
  ctx.fillStyle = '#166534';
  ctx.fillRect(px + 11, py + 4, 2, 2);
  ctx.fillRect(px + 12, py + 7, 2, 2);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 4, py + 5, 3, 3);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 5, py + 6, 1, 1);

  ctx.fillStyle = '#86efac';
  ctx.fillRect(px + 6, py + 9, 3, 3);
  ctx.restore();
}

export function drawEggIncubator(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 29, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 3, py + 25, 10, 5);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 4, py + 26, 8, 3);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(px + 5, py + 27, 2, 1);

  ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
  ctx.fillRect(px + 4, py + 8, 8, 17);
  ctx.strokeStyle = '#94a3b8';
  ctx.strokeRect(px + 4, py + 8, 8, 17);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.fillRect(px + 5, py + 9, 1, 14);

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 16, 3, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ef4444';
  ctx.fillRect(px + 7, py + 15, 1, 1);
  ctx.fillStyle = '#3b82f6';
  ctx.fillRect(px + 8, py + 17, 1, 1);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 3, py + 5, 10, 3);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 6, py + 4, 4, 1);
  ctx.restore();
}

export function drawPCTerminal(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 29, 6, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 3, py + 20, 10, 9);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 4, py + 21, 8, 7);

  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 2, py + 18, 12, 2);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 4, py + 18, 8, 1);

  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 2, py + 6, 12, 12);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 3, py + 7, 10, 10);

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(px + 4, py + 8, 8, 8);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 5, py + 9, 6, 6);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(px + 6, py + 10, 2, 1);
  ctx.fillRect(px + 8, py + 12, 2, 1);
  ctx.restore();
}

export function drawPokeHouse(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
  ctx.fillRect(px + 2, py + 25, 28, 5);

  // Cream clapboard Pokémon cottage walls
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(px + 3, py + 13, 26, 15);
  ctx.fillStyle = '#fbf7ec';
  ctx.fillRect(px + 4, py + 14, 24, 11);
  ctx.fillStyle = '#78716c';
  ctx.fillRect(px + 4, py + 25, 24, 2);
  ctx.fillStyle = '#e5dec9';
  ctx.fillRect(px + 5, py + 18, 22, 1);
  ctx.fillRect(px + 5, py + 22, 22, 1);

  // Door + Sky-blue DS window
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 17, py + 17, 7, 10);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 22, py + 22, 1, 1);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(px + 6, py + 17, 8, 6);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(px + 7, py + 18, 6, 4);

  // Ribbed HGSS Vermilion Pitched Roof + Cream Fascia
  ctx.fillStyle = '#361006';
  ctx.beginPath();
  ctx.moveTo(px, py + 14);
  ctx.lineTo(px + 16, py + 1);
  ctx.lineTo(px + 32, py + 14);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e0522b';
  ctx.beginPath();
  ctx.moveTo(px + 2, py + 13);
  ctx.lineTo(px + 16, py + 2);
  ctx.lineTo(px + 30, py + 13);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f47449';
  ctx.fillRect(px + 11, py + 6, 3, 7);
  ctx.fillRect(px + 18, py + 6, 3, 7);
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(px + 1, py + 13, 30, 2);
  ctx.restore();
}

export function drawServerRack(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.4)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 29, 6, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 2, py + 4, 12, 26);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 3, py + 5, 10, 24);

  for (let i = 0; i < 5; i++) {
    const sy = py + 6 + i * 4;
    ctx.fillStyle = '#334155';
    ctx.fillRect(px + 4, sy, 8, 3);
    ctx.fillStyle = '#475569';
    ctx.fillRect(px + 4, sy, 8, 1);

    ctx.fillStyle = i % 2 === 0 ? '#10b981' : '#06b6d4';
    ctx.fillRect(px + 5, sy + 1, 1, 1);
    ctx.fillStyle = i === 1 ? '#f59e0b' : '#38bdf8';
    ctx.fillRect(px + 7, sy + 1, 1, 1);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(px + 9, sy + 1, 1, 1);
  }

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 4, py + 26, 8, 2);
  ctx.restore();
}

export function drawSolarPanel(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.fillRect(px + 4, py + 22, 24, 7);

  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 6, py + 12, 2, 12);
  ctx.fillRect(px + 24, py + 12, 2, 12);

  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 2, py + 6, 28, 18);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 3, py + 6, 26, 1);

  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(px + 4 + c * 8, py + 8 + r * 7, 7, 6);
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(px + 5 + c * 8, py + 9 + r * 7, 5, 4);
      ctx.fillStyle = '#60a5fa';
      ctx.fillRect(px + 7 + c * 8, py + 8 + r * 7, 1, 6);
    }
  }

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 22, py + 20, 5, 5);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(px + 23, py + 21, 1, 1);
  ctx.restore();
}

export function drawDronePad(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.fillRect(px + 2, py + 2, 28, 28);

  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 2, py + 2, 28, 28);
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 3, py + 3, 26, 26);

  ctx.fillStyle = '#eab308';
  ctx.fillRect(px + 2, py + 2, 4, 2);
  ctx.fillRect(px + 26, py + 2, 4, 2);
  ctx.fillRect(px + 2, py + 28, 4, 2);
  ctx.fillRect(px + 26, py + 28, 4, 2);

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(px + 16, py + 16, 9, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 12, py + 12, 2, 8);
  ctx.fillRect(px + 18, py + 12, 2, 8);
  ctx.fillRect(px + 13, py + 15, 6, 2);

  // AI Quadcopter Drone
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 10, py + 10, 12, 2);
  ctx.fillRect(px + 10, py + 20, 12, 2);
  ctx.fillRect(px + 15, py + 11, 2, 10);

  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 8, py + 9, 4, 4);
  ctx.fillRect(px + 20, py + 9, 4, 4);
  ctx.fillRect(px + 8, py + 19, 4, 4);
  ctx.fillRect(px + 20, py + 19, 4, 4);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 14, py + 14, 4, 4);
  ctx.fillStyle = '#06b6d4';
  ctx.fillRect(px + 15, py + 15, 2, 2);
  ctx.restore();
}

export function drawHoloProjector(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(14, 165, 233, 0.25)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 29, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 4, py + 24, 8, 6);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 5, py + 22, 6, 4);

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(px + 4, py + 20, 8, 2);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 5, py + 20, 6, 1);

  const hx = px + 8;
  const hy = py + 10;
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1;

  ctx.beginPath();
  ctx.moveTo(hx, hy - 5);
  ctx.lineTo(hx + 5, hy - 2);
  ctx.lineTo(hx, hy + 1);
  ctx.lineTo(hx - 5, hy - 2);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(hx - 5, hy - 2);
  ctx.lineTo(hx - 5, hy + 4);
  ctx.moveTo(hx + 5, hy - 2);
  ctx.lineTo(hx + 5, hy + 4);
  ctx.moveTo(hx, hy + 1);
  ctx.lineTo(hx, hy + 7);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(hx - 5, hy + 4);
  ctx.lineTo(hx, hy + 7);
  ctx.lineTo(hx + 5, hy + 4);
  ctx.stroke();

  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(hx - 1, hy, 2, 2);
  ctx.restore();
}

export function drawBikeRack(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.fillRect(px + 2, py + 12, 28, 3);

  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 2, py + 13, 28, 2);
  for (let b = 0; b < 4; b++) {
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 4 + b * 7, py + 5, 4, 8);
  }

  // Red Mach Bike
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 4, py + 8, 3, 5);
  ctx.fillRect(px + 11, py + 8, 3, 5);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(px + 6, py + 7, 5, 2);
  ctx.fillRect(px + 9, py + 4, 1, 3);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 8, py + 3, 3, 1);

  // Blue Acro Bike
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 18, py + 8, 3, 5);
  ctx.fillRect(px + 25, py + 8, 3, 5);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(px + 20, py + 7, 5, 2);
  ctx.fillRect(px + 23, py + 4, 1, 3);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 22, py + 3, 3, 1);
  ctx.restore();
}

export function drawSatelliteDish(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 26, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 15, py + 16, 2, 10);
  ctx.beginPath();
  ctx.moveTo(px + 16, py + 20);
  ctx.lineTo(px + 8, py + 27);
  ctx.lineTo(px + 24, py + 27);
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 11, 12, 8, -Math.PI / 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 11, 10, 7, -Math.PI / 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(px + 15, py + 12);
  ctx.lineTo(px + 21, py + 4);
  ctx.stroke();

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(px + 20, py + 3, 3, 3);
  ctx.restore();
}

export function drawRoverBot(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 6, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 2, py + 10, 2, 4);
  ctx.fillRect(px + 7, py + 11, 2, 4);
  ctx.fillRect(px + 12, py + 10, 2, 4);

  ctx.fillStyle = '#ca8a04';
  ctx.fillRect(px + 3, py + 6, 10, 5);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 4, py + 6, 8, 4);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 6, py + 3, 4, 3);
  ctx.fillStyle = '#06b6d4';
  ctx.fillRect(px + 7, py + 4, 2, 1);
  ctx.restore();
}

export function drawToriiGate(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 29, 6, 2, 0, 0, Math.PI * 2);
  ctx.ellipse(px + 40, py + 29, 6, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 5, py + 26, 6, 4);
  ctx.fillRect(px + 37, py + 26, 6, 4);

  ctx.fillStyle = '#991b1b';
  ctx.fillRect(px + 6, py + 5, 4, 22);
  ctx.fillRect(px + 38, py + 5, 4, 22);

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(px + 7, py + 5, 2, 22);

  ctx.fillStyle = '#991b1b';
  ctx.fillRect(px + 2, py + 10, 44, 3);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(px + 3, py + 10, 42, 1);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 22, py + 5, 4, 6);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 23, py + 6, 2, 4);

  ctx.fillStyle = '#991b1b';
  ctx.fillRect(px, py + 3, 48, 4);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(px + 1, py + 3, 46, 2);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px - 1, py + 1, 50, 2);
  ctx.restore();
}

export function drawJukebox(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(236, 72, 153, 0.25)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 29, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 2, py + 12, 12, 17);

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(px + 8, py + 12, 6, Math.PI, 0);
  ctx.fill();

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 2, py + 12, 12, 16);
  ctx.beginPath();
  ctx.arc(px + 8, py + 12, 5.5, Math.PI, 0);
  ctx.stroke();

  ctx.strokeStyle = '#ec4899';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(px + 8, py + 12, 4, Math.PI, 0);
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 4, py + 14, 8, 7);
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(px + 8, py + 17, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 4, py + 23, 8, 4);
  ctx.fillStyle = '#ec4899';
  ctx.fillRect(px + 5, py + 24, 6, 1);

  ctx.fillStyle = '#ec4899';
  ctx.font = 'bold 8px monospace';
  ctx.fillText('♪', px + 12, py + 6);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('♫', px + 1, py + 9);
  ctx.restore();
}

export function drawNoticeBoard(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.fillRect(px + 4, py + 13, 24, 2);

  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 4, py + 4, 3, 11);
  ctx.fillRect(px + 25, py + 4, 3, 11);

  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.moveTo(px + 16, py);
  ctx.lineTo(px + 30, py + 4);
  ctx.lineTo(px + 2, py + 4);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 5, py + 4, 22, 9);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 6, py + 5, 20, 7);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 7, py + 6, 5, 5);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(px + 9, py + 6, 1, 1);

  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 13, py + 6, 5, 5);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(px + 15, py + 6, 1, 1);

  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(px + 19, py + 6, 6, 5);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(px + 21, py + 6, 1, 1);
  ctx.restore();
}

export function drawAncientPillar(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
  ctx.fillRect(px + 2, py + 29, 12, 3);
  ctx.fillStyle = '#57534e';
  ctx.fillRect(px + 2, py + 25, 12, 5);
  ctx.fillStyle = '#78716c';
  ctx.fillRect(px + 4, py + 6, 8, 19);
  ctx.fillStyle = '#a8a29e';
  ctx.fillRect(px + 3, py + 4, 10, 3);
  // Glowing Area Zero amber rune strip
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 7, py + 9, 2, 13);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 7, py + 11, 2, 3);
  ctx.fillRect(px + 6, py + 16, 4, 2);
  ctx.restore();
}

export function drawVolcanicVent(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = '#292524';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 11, 7, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7c2d12';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 9.5, 5.5, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 9, 3.5, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 7, py + 8, 2, 1.5);
  ctx.restore();
}

export function drawAlloyBeacon(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.fillRect(px + 2, py + 29, 12, 3);
  // Steel bridge tower base
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 3, py + 24, 10, 6);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(px + 5, py + 6, 6, 18);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 6, py + 6, 2, 18);
  // Railgun crossarms & electric node
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 2, py + 10, 12, 3);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 6, py + 2, 4, 4);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(px + 7, py + 3, 2, 2);
  ctx.restore();
}

export function drawFrostShrine(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(12, 74, 110, 0.32)';
  ctx.beginPath();
  ctx.ellipse(px + 16, py + 28, 13, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Pedestal base
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(px + 4, py + 22, 24, 6);
  ctx.fillStyle = '#93c5fd';
  ctx.fillRect(px + 6, py + 20, 20, 3);
  // Twin ice spires & center boundary crystal
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(px + 16, py + 2);
  ctx.lineTo(px + 22, py + 14);
  ctx.lineTo(px + 16, py + 21);
  ctx.lineTo(px + 10, py + 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(px + 14, py + 7, 3, 9);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(px + 7, py + 12, 4, 8);
  ctx.fillRect(px + 21, py + 12, 4, 8);
  ctx.restore();
}

export function drawSingleSignBoard(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.fillRect(px + 6, py + 13, 4, 2);

  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 7, py + 7, 2, 7);

  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 2, py + 3, 12, 7);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 3, py + 4, 10, 5);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 4, py + 5, 6, 1);
  ctx.fillRect(px + 4, py + 7, 8, 1);
  ctx.restore();
}

export function drawWanderingTrainerNpc(ctx: CanvasRenderingContext2D, px: number, py: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.beginPath();
  ctx.ellipse(px + 8, py + 14, 5, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(px + 5, py + 11, 2, 3);
  ctx.fillRect(px + 9, py + 11, 2, 3);

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(px + 4, py + 6, 8, 5);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 7, py + 6, 2, 5);

  ctx.fillStyle = '#fed7aa';
  ctx.fillRect(px + 5, py + 3, 6, 4);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(px + 4, py + 1, 8, 3);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 3, py + 3, 4, 1);
  ctx.restore();
}

export type TemplateArtworkSpec = Pick<SpawnableTemplate, 'id' | 'kind' | 'subType' | 'w' | 'h'>;

const templateThumbCache = new Map<string, string | null>();

/**
 * Renders the exact in-world pixel artwork for a catalog template at `(px, py)`.
 * Returns `false` when the template is rendered by another subsystem (e.g. PMD/Digimon sprite loaders).
 */
export function drawTemplateArtwork(
  ctx: CanvasRenderingContext2D,
  tpl: TemplateArtworkSpec,
  px: number,
  py: number
): boolean {
  if (tpl.kind === 'tree') {
    switch (tpl.subType) {
      case 'tree_sakura':
        drawSakuraCherryTree(ctx, px - 4, py - 8);
        return true;
      case 'tree_pine':
        drawPineTree(ctx, px, py);
        return true;
      case 'tree_autumn':
        drawAutumnTree(ctx, px, py);
        return true;
      case 'tree_berry':
        drawBerryTree(ctx, px, py);
        return true;
      case 'tree_palm':
        drawPalmTree(ctx, px, py);
        return true;
      case 'tree_willow':
        drawWillowTree(ctx, px, py);
        return true;
      case 'tree_bamboo':
        drawBambooGrove(ctx, px, py);
        return true;
      case 'tree_dead':
        drawDeadwoodTree(ctx, px, py);
        return true;
      case 'tree_golden':
        drawGoldenCelestiaTree(ctx, px, py);
        return true;
      default:
        drawPokemonTownTree(ctx, px - 4, py - 8);
        return true;
    }
  }

  if (tpl.kind === 'bush') {
    drawSingleConnectedHedgeTile(ctx, px, py, false, false, false, false);
    return true;
  }

  if (tpl.kind === 'flowerbed') {
    const wPx = tpl.w * TILE_SIZE;
    const hPx = tpl.h * TILE_SIZE;
    if (tpl.subType === 'sunflower_bed') drawSunflowerBed(ctx, px, py, wPx, hPx);
    else if (tpl.subType === 'lavender_bed') drawLavenderBed(ctx, px, py, wPx, hPx);
    else if (tpl.subType === 'rose_bed') drawRoseBed(ctx, px, py, wPx, hPx);
    else drawFlowerBed(ctx, px, py, wPx, hPx);
    return true;
  }

  if (tpl.kind === 'lamp') {
    if (tpl.subType === 'stone_lantern') drawStoneLantern(ctx, px, py);
    else if (tpl.subType === 'lamp_cyber') drawCyberLamp(ctx, px, py);
    else drawSingleStreetLamp(ctx, px, py);
    return true;
  }

  if (tpl.kind === 'bench') {
    drawParkBench(ctx, px, py, 'N', tpl.w, tpl.h);
    return true;
  }

  if (tpl.kind === 'sign' || tpl.subType === 'sign') {
    drawSingleSignBoard(ctx, px, py);
    return true;
  }

  if (tpl.kind === 'building') {
    return renderMedievalBuildingByType(ctx, tpl.subType || tpl.id, px, py, tpl.w, tpl.h);
  }

  if (tpl.kind === 'object') {
    if (renderMedievalPropByType(ctx, tpl.subType, px, py, tpl.w, tpl.h, 'S')) {
      return true;
    }
    if (tpl.subType === 'fence_water') {
      drawMaritimeSeaRailing(ctx, px, py, 'N');
      return true;
    }
    switch (tpl.subType) {
      case 'berry_pot': drawBerryPot(ctx, px + 2, py + 2, '#3b82f6', '#1d4ed8'); return true;
      case 'statue': drawHeroStatue(ctx, px, py); return true;
      case 'vending': drawArcadeVendingMachine(ctx, px, py); return true;
      case 'telescope': drawNorthFacingTelescope(ctx, px + 4, py + 4); return true;
      case 'campfire': drawSingleCampfire(ctx, px, py); return true;
      case 'tent': drawSingleTent(ctx, px, py); return true;

      case 'rock_boulder': drawRockBoulder(ctx, px, py); return true;
      case 'lily_pond': drawLilyPond(ctx, px, py); return true;
      case 'bush_flower': drawFloweringHydrangeaBush(ctx, px, py); return true;
      case 'mushroom_patch': drawMushroomPatch(ctx, px, py); return true;
      case 'tree_stump': drawTreeStump(ctx, px, py); return true;
      case 'fallen_log': drawFallenLog(ctx, px, py); return true;
      case 'reeds_clump': drawReedsClump(ctx, px, py); return true;
      case 'mossy_rock': drawMossyRockFormation(ctx, px, py); return true;
      case 'crystal_cluster': drawCrystalCluster(ctx, px, py); return true;
      case 'natural_spring': drawNaturalSpringPool(ctx, px, py); return true;
      case 'cactus_saguaro': drawCactusSaguaro(ctx, px, py); return true;

      case 'cafe_table': drawCafeBistroTable(ctx, px, py); return true;
      case 'picnic_set': drawPicnicSet(ctx, px, py); return true;
      case 'mailbox_red': drawRedMailbox(ctx, px, py); return true;
      case 'trash_bin': drawTrashBins(ctx, px, py); return true;

      case 'pokeball_item': drawPokeballItem(ctx, px, py); return true;
      case 'pokestop': drawPokestop(ctx, px, py); return true;
      case 'snorlax': drawSnorlax(ctx, px, py); return true;
      case 'pikachu': drawPikachu(ctx, px, py); return true;
      case 'sub_doll': drawSubstituteDoll(ctx, px, py); return true;
      case 'egg_incubator': drawEggIncubator(ctx, px, py); return true;
      case 'pc_terminal': drawPCTerminal(ctx, px, py); return true;
      case 'poke_house': drawPokeHouse(ctx, px, py); return true;
      case 'ancient_pillar': drawAncientPillar(ctx, px, py); return true;
      case 'volcanic_vent': drawVolcanicVent(ctx, px, py); return true;
      case 'alloy_beacon': drawAlloyBeacon(ctx, px, py); return true;
      case 'frost_shrine': drawFrostShrine(ctx, px, py); return true;

      case 'server_rack': drawServerRack(ctx, px, py); return true;
      case 'solar_panel': drawSolarPanel(ctx, px, py); return true;
      case 'drone_pad': drawDronePad(ctx, px, py); return true;
      case 'holo_projector': drawHoloProjector(ctx, px, py); return true;
      case 'bike_rack': drawBikeRack(ctx, px, py); return true;
      case 'sat_dish': drawSatelliteDish(ctx, px, py); return true;
      case 'rover_bot': drawRoverBot(ctx, px, py); return true;

      case 'torii_gate': drawToriiGate(ctx, px, py); return true;
      case 'jukebox': drawJukebox(ctx, px, py); return true;
      case 'notice_board': drawNoticeBoard(ctx, px, py); return true;
    }
  }

  return false;
}

/**
 * Generates and caches a crisp trimmed data-URL thumbnail for any procedural catalog item.
 */
export function getTemplateThumbnailDataUrl(
  tpl: TemplateArtworkSpec,
  size = 36
): string | null {
  if (typeof document === 'undefined') return null;
  const cacheKey = `${tpl.id}:${size}`;
  if (templateThumbCache.has(cacheKey)) {
    return templateThumbCache.get(cacheKey) ?? null;
  }

  const padX = 12;
  const padY = 16;
  const scratchW = Math.max(48, tpl.w * TILE_SIZE + padX * 2);
  const scratchH = Math.max(48, tpl.h * TILE_SIZE + padY * 2);
  const scratch = document.createElement('canvas');
  scratch.width = scratchW;
  scratch.height = scratchH;
  const sctx = scratch.getContext('2d', { willReadFrequently: true });
  if (!sctx) {
    templateThumbCache.set(cacheKey, null);
    return null;
  }
  sctx.imageSmoothingEnabled = false;

  const drew = drawTemplateArtwork(sctx, tpl, padX, padY);
  if (!drew) {
    templateThumbCache.set(cacheKey, null);
    return null;
  }

  const pixels = sctx.getImageData(0, 0, scratchW, scratchH).data;
  let minX = scratchW;
  let minY = scratchH;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < scratchH; y++) {
    for (let x = 0; x < scratchW; x++) {
      if (pixels[(y * scratchW + x) * 4 + 3] > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    templateThumbCache.set(cacheKey, null);
    return null;
  }

  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  const maxInner = Math.max(8, size - 4);
  const scale = Math.min(maxInner / bw, maxInner / bh);
  const dw = Math.max(1, Math.round(bw * scale));
  const dh = Math.max(1, Math.round(bh * scale));

  const out = document.createElement('canvas');
  out.width = size;
  out.height = size;
  const octx = out.getContext('2d');
  if (!octx) {
    templateThumbCache.set(cacheKey, null);
    return null;
  }
  octx.imageSmoothingEnabled = false;
  octx.drawImage(
    scratch,
    minX,
    minY,
    bw,
    bh,
    Math.floor((size - dw) / 2),
    Math.floor((size - dh) / 2),
    dw,
    dh
  );

  try {
    const url = out.toDataURL();
    templateThumbCache.set(cacheKey, url);
    return url;
  } catch {
    templateThumbCache.set(cacheKey, null);
    return null;
  }
}
