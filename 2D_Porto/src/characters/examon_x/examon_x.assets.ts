/**
 * Single place to configure where Examon X's 3 image files are served from.
 * Override via `loadExamonX('/custom/path')` when embedding in another app.
 */
export const EXAMON_X_DEFAULT_ASSET_BASE = '/assets/characters/examon_x';

export const EXAMON_X_ASSET_FILES = {
  idle: 'idle.webp',
  walk: 'walk-cycle.webp',
  battle: 'battle.webp',
} as const;

export function resolveExamonXAssets(baseUrl = EXAMON_X_DEFAULT_ASSET_BASE) {
  const clean = baseUrl.replace(/\/+$/, '');
  return {
    idle: `${clean}/${EXAMON_X_ASSET_FILES.idle}`,
    walk: `${clean}/${EXAMON_X_ASSET_FILES.walk}`,
    battle: `${clean}/${EXAMON_X_ASSET_FILES.battle}`,
  };
}
