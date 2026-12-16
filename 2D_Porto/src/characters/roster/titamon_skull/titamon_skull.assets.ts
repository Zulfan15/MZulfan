/**
 * Single place to configure where Titamon + SkullBaluchimon's 3 image files are served from.
 * Override via `loadTitamonSkull('/custom/path')` when embedding in another app.
 */
export const TITAMON_SKULL_DEFAULT_ASSET_BASE = '/assets/characters/titamon_skull';

export const TITAMON_SKULL_ASSET_FILES = {
  idle: 'idle.webp',
  walk: 'walk-cycle.webp',
  battle: 'battle.webp',
} as const;

export function resolveTitamonSkullAssets(baseUrl = TITAMON_SKULL_DEFAULT_ASSET_BASE) {
  const clean = baseUrl.replace(/\/+$/, '');
  return {
    idle: `${clean}/${TITAMON_SKULL_ASSET_FILES.idle}`,
    walk: `${clean}/${TITAMON_SKULL_ASSET_FILES.walk}`,
    battle: `${clean}/${TITAMON_SKULL_ASSET_FILES.battle}`,
  };
}
