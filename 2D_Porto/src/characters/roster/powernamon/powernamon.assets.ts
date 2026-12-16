/**
 * Single place to configure where Powernamon's 3 image files are served from.
 * Override via `loadPowernamon('/custom/path')` when embedding in another app.
 */
export const POWERNAMON_DEFAULT_ASSET_BASE = '/assets/characters/powernamon';

export const POWERNAMON_ASSET_FILES = {
  idle: 'idle.webp',
  walk: 'walk-cycle.webp',
  battle: 'battle.webp',
} as const;

export function resolvePowernamonAssets(baseUrl = POWERNAMON_DEFAULT_ASSET_BASE) {
  const clean = baseUrl.replace(/\/+$/, '');
  return {
    idle: `${clean}/${POWERNAMON_ASSET_FILES.idle}`,
    walk: `${clean}/${POWERNAMON_ASSET_FILES.walk}`,
    battle: `${clean}/${POWERNAMON_ASSET_FILES.battle}`,
  };
}
