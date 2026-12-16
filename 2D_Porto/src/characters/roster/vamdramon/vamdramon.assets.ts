/**
 * Single place to configure where Vamdramon's 3 image files are served from.
 * Override via `loadVamdramon('/custom/path')` when embedding in another app.
 */
export const VAMDRAMON_DEFAULT_ASSET_BASE = '/assets/characters/vamdramon';

export const VAMDRAMON_ASSET_FILES = {
  idle: 'idle.webp',
  walk: 'walk-cycle.webp',
  battle: 'battle.webp',
} as const;

export function resolveVamdramonAssets(baseUrl = VAMDRAMON_DEFAULT_ASSET_BASE) {
  const clean = baseUrl.replace(/\/+$/, '');
  return {
    idle: `${clean}/${VAMDRAMON_ASSET_FILES.idle}`,
    walk: `${clean}/${VAMDRAMON_ASSET_FILES.walk}`,
    battle: `${clean}/${VAMDRAMON_ASSET_FILES.battle}`,
  };
}
