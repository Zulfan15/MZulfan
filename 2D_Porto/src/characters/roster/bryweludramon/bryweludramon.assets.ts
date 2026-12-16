/**
 * Single place to configure where Bryweludramon's 3 image files are served from.
 * Override via `loadBryweludramon('/custom/path')` when embedding in another app.
 */
export const BRYWELUDRAMON_DEFAULT_ASSET_BASE = '/assets/characters/bryweludramon';

export const BRYWELUDRAMON_ASSET_FILES = {
  idle: 'idle.webp',
  walk: 'walk-cycle.webp',
  battle: 'battle.webp',
} as const;

export function resolveBryweludramonAssets(baseUrl = BRYWELUDRAMON_DEFAULT_ASSET_BASE) {
  const clean = baseUrl.replace(/\/+$/, '');
  return {
    idle: `${clean}/${BRYWELUDRAMON_ASSET_FILES.idle}`,
    walk: `${clean}/${BRYWELUDRAMON_ASSET_FILES.walk}`,
    battle: `${clean}/${BRYWELUDRAMON_ASSET_FILES.battle}`,
  };
}
