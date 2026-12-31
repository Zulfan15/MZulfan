import {
  renderDarkCastleEdgeVignette,
  renderDarkCastleLiveFx,
  renderDarkCastleOverheads,
} from './darkCastle/darkCastleLiveFx';
import {
  drawDarkCastleForegroundFraming,
  drawDarkCastleProps,
  drawDarkCastleStructuresBase,
} from './darkCastle/darkCastleStructures';
import { preloadDarkCastleBuildingSprites } from './darkCastle/darkCastleBuildingSprites';
import { drawDarkCastleTerrain } from './darkCastle/darkCastleTerrain';
import { TILE_SIZE } from './sprites';
import {
  renderAllConnectedHedges,
  renderConfiguredBenchesAndLamps,
  renderConfiguredExtraEntities,
  renderConfiguredFlowerBeds,
  renderManicuredTownTrees,
  renderTileOverrideByKey,
} from './townBackground';
import { townConfig, type TileTypeKey } from './townConfig';
import type { TownMap } from './types';

export {
  renderDarkCastleEdgeVignette,
  renderDarkCastleLiveFx,
  renderDarkCastleOverheads,
};

/**
 * Renders the 50x50 (800x800 px) 16-bit pixel-art Dark Castle map:
 * abyssal void chasm, molten caldera & fissure magma, 3D striated obsidian cliffs,
 * forged anchor chains, glowing amethyst crystal bridges, 6 monumental 3/4 top-down
 * landmarks (supporting optional custom transparent PNG sprites via manifest),
 * foreground environmental framing, props, and optional Town Editor 6.0 overlays.
 */
export function createDarkCastleBackgroundCanvas(
  map: TownMap,
  onImageReady?: () => void
): HTMLCanvasElement {
  preloadDarkCastleBuildingSprites(onImageReady);

  const canvas = document.createElement('canvas');
  canvas.width = map.w * TILE_SIZE;
  canvas.height = map.h * TILE_SIZE;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 1. Stratified void chasm, lava caldera/fissure, 3D cliffs, stone plazas, chains, bridges & dead trees
  drawDarkCastleTerrain(ctx, map);

  // 2. Six monumental Dark Castle structures (custom PNG when present, 3/4 procedural fallback otherwise)
  drawDarkCastleStructuresBase(ctx);

  // 2b. Foreground environmental framing hugging building shoulders (lanterns, crystals, roses, vault chains)
  drawDarkCastleForegroundFraming(ctx);

  // 3. Y-sorted props (braziers, runic spires, gargoyles, anvil, coal cart, tombstones)
  drawDarkCastleProps(ctx);

  // 4. Optional Town Editor 6.0 floor overrides & custom entities
  for (let y = 0; y < map.h; y++) {
    for (let x = 0; x < map.w; x++) {
      const override = townConfig.getTileOverride(x, y);
      if (!override || override === 'hedge' || override === 'fence' || override === 'fence_water') continue;
      if (override === 'solid_override' || override === 'walkable_override') continue;
      renderTileOverrideByKey(ctx, x * TILE_SIZE, y * TILE_SIZE, x, y, override as TileTypeKey);
    }
  }

  renderAllConnectedHedges(ctx, map.w, map.h);
  renderConfiguredFlowerBeds(ctx);
  renderManicuredTownTrees(ctx, false);
  renderConfiguredBenchesAndLamps(ctx, false);
  renderConfiguredExtraEntities(ctx);

  return canvas;
}
