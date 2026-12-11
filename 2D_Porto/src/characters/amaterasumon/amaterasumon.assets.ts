/**
 * Single place to configure where Amaterasumon's 3 image files are served from.
 * Override via `loadAmaterasumon('/custom/path')` when embedding in another app.
 */
export const AMATERASUMON_DEFAULT_ASSET_BASE = '/assets/characters/amaterasumon';

export const AMATERASUMON_ASSET_FILES = {
  idle: 'idle.webp',
  walk: 'walk-cycle.webp',
  battle: 'battle.webp',
} as const;

export function resolveAmaterasumonAssets(baseUrl = AMATERASUMON_DEFAULT_ASSET_BASE) {
  const clean = baseUrl.replace(/\/+$/, '');
  return {
    idle: `${clean}/${AMATERASUMON_ASSET_FILES.idle}`,
    walk: `${clean}/${AMATERASUMON_ASSET_FILES.walk}`,
    battle: `${clean}/${AMATERASUMON_ASSET_FILES.battle}`,
  };
}
