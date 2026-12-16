/**
 * Single place to configure where Vortexdramon's 3 image files are served from.
 * Override via `loadVortexdramon('/custom/path')` when embedding in another app.
 */
export const VORTEXDRAMON_DEFAULT_ASSET_BASE = '/assets/characters/vortexdramon';

export const VORTEXDRAMON_ASSET_FILES = {
  idle: 'idle.webp',
  walk: 'walk-cycle.webp',
  battle: 'battle.webp',
} as const;

export function resolveVortexdramonAssets(baseUrl = VORTEXDRAMON_DEFAULT_ASSET_BASE) {
  const clean = baseUrl.replace(/\/+$/, '');
  return {
    idle: `${clean}/${VORTEXDRAMON_ASSET_FILES.idle}`,
    walk: `${clean}/${VORTEXDRAMON_ASSET_FILES.walk}`,
    battle: `${clean}/${VORTEXDRAMON_ASSET_FILES.battle}`,
  };
}
