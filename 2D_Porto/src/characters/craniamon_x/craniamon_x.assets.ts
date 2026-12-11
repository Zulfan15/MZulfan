/**
 * Single place to configure where Craniamon X's 3 image files are served from.
 * Override via `loadCraniamonX('/custom/path')` when embedding in another app.
 */
export const CRANIAMON_X_DEFAULT_ASSET_BASE = '/assets/characters/craniamon_x';

export const CRANIAMON_X_ASSET_FILES = {
  idle: 'idle.webp',
  walk: 'walk-cycle.webp',
  battle: 'battle.webp',
} as const;

export function resolveCraniamonXAssets(baseUrl = CRANIAMON_X_DEFAULT_ASSET_BASE) {
  const clean = baseUrl.replace(/\/+$/, '');
  return {
    idle: `${clean}/${CRANIAMON_X_ASSET_FILES.idle}`,
    walk: `${clean}/${CRANIAMON_X_ASSET_FILES.walk}`,
    battle: `${clean}/${CRANIAMON_X_ASSET_FILES.battle}`,
  };
}
