/**
 * Single place to configure where Kentaurosmon X's 3 image files are served from.
 * Override via `loadKentaurosmonX('/custom/path')` when embedding in another app.
 */
export const KENTAUROSMON_X_DEFAULT_ASSET_BASE = '/assets/characters/kentaurosmon_x';

export const KENTAUROSMON_X_ASSET_FILES = {
  idle: 'idle.webp',
  walk: 'walk-cycle.webp',
  battle: 'battle.webp',
} as const;

export function resolveKentaurosmonXAssets(baseUrl = KENTAUROSMON_X_DEFAULT_ASSET_BASE) {
  const clean = baseUrl.replace(/\/+$/, '');
  return {
    idle: `${clean}/${KENTAUROSMON_X_ASSET_FILES.idle}`,
    walk: `${clean}/${KENTAUROSMON_X_ASSET_FILES.walk}`,
    battle: `${clean}/${KENTAUROSMON_X_ASSET_FILES.battle}`,
  };
}
