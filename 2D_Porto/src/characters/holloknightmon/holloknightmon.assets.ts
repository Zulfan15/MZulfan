/**
 * Single place to configure where Holloknightmon's 3 image files are served from.
 * Override via `loadHolloknightmon('/custom/path')` when embedding in another app.
 */
export const HOLLOKNIGHTMON_DEFAULT_ASSET_BASE = '/assets/characters/holloknightmon';

export const HOLLOKNIGHTMON_ASSET_FILES = {
  idle: 'idle.webp',
  walk: 'walk-cycle.webp',
  battle: 'battle.webp',
} as const;

export function resolveHolloknightmonAssets(baseUrl = HOLLOKNIGHTMON_DEFAULT_ASSET_BASE) {
  const clean = baseUrl.replace(/\/+$/, '');
  return {
    idle: `${clean}/${HOLLOKNIGHTMON_ASSET_FILES.idle}`,
    walk: `${clean}/${HOLLOKNIGHTMON_ASSET_FILES.walk}`,
    battle: `${clean}/${HOLLOKNIGHTMON_ASSET_FILES.battle}`,
  };
}
