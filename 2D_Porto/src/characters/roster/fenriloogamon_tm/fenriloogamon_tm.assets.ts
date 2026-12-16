/**
 * Single place to configure where Fenriloogamon: Takemikazuchi's 3 image files are served from.
 * Override via `loadFenriloogamonTm('/custom/path')` when embedding in another app.
 */
export const FENRILOOGAMON_TM_DEFAULT_ASSET_BASE = '/assets/characters/fenriloogamon_tm';

export const FENRILOOGAMON_TM_ASSET_FILES = {
  idle: 'idle.webp',
  walk: 'walk-cycle.webp',
  battle: 'battle.webp',
} as const;

export function resolveFenriloogamonTmAssets(
  baseUrl = FENRILOOGAMON_TM_DEFAULT_ASSET_BASE
) {
  const clean = baseUrl.replace(/\/+$/, '');
  return {
    idle: `${clean}/${FENRILOOGAMON_TM_ASSET_FILES.idle}`,
    walk: `${clean}/${FENRILOOGAMON_TM_ASSET_FILES.walk}`,
    battle: `${clean}/${FENRILOOGAMON_TM_ASSET_FILES.battle}`,
  };
}
