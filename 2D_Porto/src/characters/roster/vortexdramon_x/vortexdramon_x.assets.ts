/**
 * Single place to configure where Vortexdramon (X-Antibody)'s 3 image files are served from.
 * Override via `loadVortexdramonX('/custom/path')` when embedding in another app.
 */
export const VORTEXDRAMON_X_DEFAULT_ASSET_BASE = '/assets/characters/vortexdramon_x';

export const VORTEXDRAMON_X_ASSET_FILES = {
  idle: 'idle.webp',
  walk: 'flying-cycle.webp',
  battle: 'battle.webp',
} as const;

export function resolveVortexdramonXAssets(baseUrl = VORTEXDRAMON_X_DEFAULT_ASSET_BASE) {
  const clean = baseUrl.replace(/\/+$/, '');
  return {
    idle: `${clean}/${VORTEXDRAMON_X_ASSET_FILES.idle}`,
    walk: `${clean}/${VORTEXDRAMON_X_ASSET_FILES.walk}`,
    battle: `${clean}/${VORTEXDRAMON_X_ASSET_FILES.battle}`,
  };
}
