import {
  drawKingdomPropsAndForest,
  drawKingdomStructures,
  renderKingdomOverheads,
} from './kingdom/kingdomStructures';
import { renderKingdomLiveFx } from './kingdom/kingdomLiveFx';
import { drawKingdomTerrain } from './kingdom/kingdomTerrain';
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

export { renderKingdomLiveFx, renderKingdomOverheads };

/**
 * Renders the 100x100 (1600x1600 px) 100% procedural 1px pixel-art
 * 3-tier medieval Royal Kingdom canvas (zero static map image),
 * plus Town Editor 6.0 overrides & dynamic entities.
 */
export function createKingdomBackgroundCanvas(
  map: TownMap,
  _onImageReady?: () => void
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = map.w * TILE_SIZE;
  canvas.height = map.h * TILE_SIZE;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 1. 3-tier terrain, organic cobbles, moats, canals, forest brooks & cliffs
  drawKingdomTerrain(ctx, map);

  // 2. 8 monumental 3/4 medieval buildings & Excalibur Shrine
  drawKingdomStructures(ctx);

  // 3. Outer clustered woodland ring, market stalls, braziers & garden props
  drawKingdomPropsAndForest(ctx);

  // 4. Optional Town Editor 6.0 tile overrides & dynamic entities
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
