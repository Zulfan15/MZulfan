/**
 * Single place to configure where Gaspiritamon's 3 image files are served from.
 * Override via `loadGaspiritamon('/custom/path')` when embedding in another app.
 */
export const GASPIRITAMON_DEFAULT_ASSET_BASE = '/assets/characters/gaspiritamon';

export const GASPIRITAMON_ASSET_FILES = {
  idle: 'idle.webp',
  walk: 'walk-cycle.webp',
  battle: 'battle.webp',
} as const;

export function resolveGaspiritamonAssets(baseUrl = GASPIRITAMON_DEFAULT_ASSET_BASE) {
  const clean = baseUrl.replace(/\/+$/, '');
  return {
    idle: `${clean}/${GASPIRITAMON_ASSET_FILES.idle}`,
    walk: `${clean}/${GASPIRITAMON_ASSET_FILES.walk}`,
    battle: `${clean}/${GASPIRITAMON_ASSET_FILES.battle}`,
  };
}
