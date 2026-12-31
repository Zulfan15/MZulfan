import {
  drawSkyCastleAtmospherePass,
  drawSkyCastleForegroundFraming,
  drawSkyCastleProps,
  drawSkyCastleStructuresBase,
} from './skyCastle/skyCastleStructures';
import { preloadSkyCastleBuildingSprites } from './skyCastle/skyCastleBuildingSprites';
import { renderSkyCastleLiveFx } from './skyCastle/skyCastleLiveFx';
import { drawSkyCastleTerrain } from './skyCastle/skyCastleTerrain';

export { renderSkyCastleLiveFx };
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

/**
 * Renders the 80x80 (1280x1280 px) 100% procedural 16-bit pixel-art Sky Castle
 * floating archipelago canvas (zero static map image): sunlit cerulean cloud sea,
 * 7 floating mini-islets, 3D striated island cliff undersides, 4 cloud-waterfalls,
 * arched brick/marble sky-bridges + East Loop Bridge, Crystal Plaza star-compass,
 * 8 monumental pixel-stepped 3/4 structures (with optional PNG override manifest),
 * sakura trees, market booths, and Town Editor 6.0 overrides & entities.
 */
export function createSkyCastleBackgroundCanvas(
  map: TownMap,
  onImageReady?: () => void
): HTMLCanvasElement {
  preloadSkyCastleBuildingSprites(onImageReady);

  const canvas = document.createElement('canvas');
  canvas.width = map.w * TILE_SIZE;
  canvas.height = map.h * TILE_SIZE;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 1. Sunlit sky, cumulus sea, floating cliffs, bridges, East Loop Bridge, waterfalls & surfaces
  drawSkyCastleTerrain(ctx, map);

  // 2. Monumental 3/4 top-down pixel-stepped landmarks (optional custom PNG override supported)
  drawSkyCastleStructuresBase(ctx);

  // 2b. Foreground natural framing hugging building shoulders
  drawSkyCastleForegroundFraming(ctx);

  // 3. Y-sorted props (sakura trees, cloud-market booths, lamps, benches, amethyst clusters, spyglasses)
  drawSkyCastleProps(ctx);

  // 3b. Pixel-stepped atmospheric sunlight & dome/portal glows
  drawSkyCastleAtmospherePass(ctx, map.w * TILE_SIZE, map.h * TILE_SIZE);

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
