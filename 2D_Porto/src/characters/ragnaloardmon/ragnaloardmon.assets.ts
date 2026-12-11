/**
 * Single place to configure where Ragnaloardmon's 3 image files are served from.
 * Override via `loadRagnaloardmon('/custom/path')` when embedding in another app.
 */
export const RAGNALOARDMON_DEFAULT_ASSET_BASE = '/assets/characters/ragnaloardmon';

export const RAGNALOARDMON_ASSET_FILES = {
  idle: 'idle.webp',
  walk: 'walk-cycle.webp',
  battle: 'battle.webp',
} as const;

export function resolveRagnaloardmonAssets(baseUrl = RAGNALOARDMON_DEFAULT_ASSET_BASE) {
  const clean = baseUrl.replace(/\/+$/, '');
  return {
    idle: `${clean}/${RAGNALOARDMON_ASSET_FILES.idle}`,
    walk: `${clean}/${RAGNALOARDMON_ASSET_FILES.walk}`,
    battle: `${clean}/${RAGNALOARDMON_ASSET_FILES.battle}`,
  };
}
