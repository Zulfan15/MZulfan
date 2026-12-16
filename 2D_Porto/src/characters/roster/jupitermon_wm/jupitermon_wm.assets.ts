/**
 * Single place to configure where Jupitermon (Wrath Mode)'s 3 image files are served from.
 * Override via `loadJupitermonWm('/custom/path')` when embedding in another app.
 */
export const JUPITERMON_WM_DEFAULT_ASSET_BASE = '/assets/characters/jupitermon_wm';

export const JUPITERMON_WM_ASSET_FILES = {
  idle: 'idle.webp',
  walk: 'walk-cycle.webp',
  battle: 'battle.webp',
} as const;

export function resolveJupitermonWmAssets(baseUrl = JUPITERMON_WM_DEFAULT_ASSET_BASE) {
  const clean = baseUrl.replace(/\/+$/, '');
  return {
    idle: `${clean}/${JUPITERMON_WM_ASSET_FILES.idle}`,
    walk: `${clean}/${JUPITERMON_WM_ASSET_FILES.walk}`,
    battle: `${clean}/${JUPITERMON_WM_ASSET_FILES.battle}`,
  };
}
