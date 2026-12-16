/**
 * Single place to configure where Fanglongmon RM's 3 image files are served from.
 * Override via `loadFanglongmonRm('/custom/path')` when embedding in another app.
 */
export const FANGLONGMON_RM_DEFAULT_ASSET_BASE = '/assets/characters/fanglongmon_rm';

export const FANGLONGMON_RM_ASSET_FILES = {
  idle: 'idle.webp',
  walk: 'walk-cycle.webp',
  battle: 'battle.webp',
} as const;

export function resolveFanglongmonRmAssets(baseUrl = FANGLONGMON_RM_DEFAULT_ASSET_BASE) {
  const clean = baseUrl.replace(/\/+$/, '');
  return {
    idle: `${clean}/${FANGLONGMON_RM_ASSET_FILES.idle}`,
    walk: `${clean}/${FANGLONGMON_RM_ASSET_FILES.walk}`,
    battle: `${clean}/${FANGLONGMON_RM_ASSET_FILES.battle}`,
  };
}
