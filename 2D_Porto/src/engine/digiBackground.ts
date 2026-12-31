import {
  drawCentralYggdrasilBase,
  drawColossalCelestiaCitadelBase,
  drawColossalFrostPalaceBase,
  drawColossalInfernoCitadelBase,
  drawColossalZephyrCitadelBase,
  drawDarkCastlePortalArch,
  drawDigiLandmarks,
  drawDigiSecretWarpCircles,
  drawFileCityConsole,
  drawSkyCastleCloudPortal,
  drawWaystoneSign,
  drawYggdrasilGroundShadow,
} from './digi/digiLandmarkArt';
import { drawDigiOceanAndCoast } from './digi/digiOceanAndCoast';
import { drawPortalAvenueGateBases } from './digi/digiPortalGatehouses';
import { drawDigiTerrainAndWater } from './digi/digiTerrainArt';
import { renderDigiWorldLiveFx, renderDigiWorldOverheads } from './digiLiveFx';
import {
  DIGI_CELESTIA_CITADEL,
  DIGI_COLS,
  DIGI_DARK_CASTLE_GATE,
  DIGI_FROST_PALACE,
  DIGI_INFERNO_CITADEL,
  DIGI_KINGDOM_GATE,
  DIGI_PLAZA_CONSOLE,
  DIGI_RETURN_GATE,
  DIGI_ROWS,
  DIGI_SKY_CASTLE_GATE,
  DIGI_ZEPHYR_CITADEL,
} from './digiMap';
import { drawRoyalArchwayPortal } from './kingdomAssets';
import { TILE_SIZE } from './sprites';
import {
  drawDigitalWarpPad,
  renderAllConnectedFences,
  renderAllConnectedHedges,
  renderConfiguredBenchesAndLamps,
  renderConfiguredExtraEntities,
  renderConfiguredFlowerBeds,
  renderManicuredTownTrees,
  renderTileOverrideByKey,
} from './townBackground';
import { townConfig, type TileTypeKey } from './townConfig';
import type { TownMap } from './types';

export { renderDigiWorldLiveFx, renderDigiWorldOverheads };

/**
 * Renders the 100x100 (1600x1600 px) Organic File Island Digital Continent (/digimon)
 * with sunlit bathymetric ocean, 3D stepped cliffs, Mirror Lake, Mt. Infinity volcano,
 * Zephyr Highlands wind meadows, Freezeland fjord, Native Forest Yggdrasil highland,
 * and Town Editor 6.0 customization layers.
 */
export function createDigiBackgroundCanvas(map: TownMap): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = map.w * TILE_SIZE;
  canvas.height = map.h * TILE_SIZE;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 1. Vibrant Sunlit Bathymetric Digital Ocean, Shallows, Coastline Foam & Sea Stacks
  drawDigiOceanAndCoast(ctx, map);

  // 2. Organic Biome Surfaces, Roads, Mirror Lake, Frozen Ice-Lake, Lava Gorge, Waterfalls, Bridges & 3D Cliffs
  drawDigiTerrainAndWater(ctx, map);
  drawYggdrasilGroundShadow(ctx);
  drawDigiSecretWarpCircles(ctx);
  drawPortalAvenueGateBases(ctx);

  // 3. Perimeter Honeycomb Forests & Hand-Crafted Multi-Tile Pixel-Art Landmarks (Y-sorted)
  drawDigiLandmarks(ctx, map);

  // 4. Four Cardinal Gateway Portals (with scoped directional SE foundation shadows)
  ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
  ctx.fillRect(DIGI_RETURN_GATE.xMin * TILE_SIZE + 4, (DIGI_RETURN_GATE.yMax + 1) * TILE_SIZE - 2, 3 * TILE_SIZE + 3, 5);
  ctx.fillRect(DIGI_KINGDOM_GATE.xMin * TILE_SIZE + 4, (DIGI_KINGDOM_GATE.yMax + 1) * TILE_SIZE - 2, 3 * TILE_SIZE + 3, 5);
  drawDigitalWarpPad(ctx, DIGI_RETURN_GATE.xMin, DIGI_RETURN_GATE.yMin, 'TOWN GATE');
  drawRoyalArchwayPortal(ctx, DIGI_KINGDOM_GATE.xMin, DIGI_KINGDOM_GATE.yMin, 'KINGDOM');
  drawDarkCastlePortalArch(ctx, DIGI_DARK_CASTLE_GATE.xMin, DIGI_DARK_CASTLE_GATE.yMin);
  drawSkyCastleCloudPortal(ctx, DIGI_SKY_CASTLE_GATE.xMin, DIGI_SKY_CASTLE_GATE.yMin);

  // 5. Colossal Central Yggdrasil, Celestia (SE), Frostspire (SW), Obsidian (NW), Skywind (NE), Console & Waystones
  drawCentralYggdrasilBase(ctx);
  drawColossalCelestiaCitadelBase(ctx);
  drawColossalFrostPalaceBase(ctx);
  drawColossalInfernoCitadelBase(ctx);
  drawColossalZephyrCitadelBase(ctx);
  drawFileCityConsole(ctx);
  for (const s of map.signs) {
    if (
      s.id === DIGI_PLAZA_CONSOLE.id ||
      s.id === 'yggdrasil-world-tree' ||
      s.id === DIGI_CELESTIA_CITADEL.id ||
      s.id === DIGI_FROST_PALACE.id ||
      s.id === DIGI_INFERNO_CITADEL.id ||
      s.id === DIGI_ZEPHYR_CITADEL.id
    ) {
      continue;
    }
    drawWaystoneSign(ctx, s.x * TILE_SIZE, s.y * TILE_SIZE, s.id);
  }

  // 6. Dynamic Town Editor 6.0 Custom Tile Overrides
  for (const [key, tileKey] of townConfig.getAllTileOverrides().entries()) {
    const [tx, ty] = key.split(',').map(Number);
    if (isNaN(tx) || isNaN(ty) || tx < 0 || tx >= map.w || ty < 0 || ty >= map.h) continue;
    renderTileOverrideByKey(ctx, tx * TILE_SIZE, ty * TILE_SIZE, tx, ty, tileKey as TileTypeKey);
  }

  // 7. Connected Hedges, Fences, Flowers, Custom Trees, Extra Entities & Lamps
  renderAllConnectedHedges(ctx, DIGI_COLS, DIGI_ROWS);
  renderAllConnectedFences(ctx, map);
  renderConfiguredFlowerBeds(ctx);
  renderManicuredTownTrees(ctx, false);
  renderConfiguredExtraEntities(ctx);
  renderConfiguredBenchesAndLamps(ctx, false);

  return canvas;
}
