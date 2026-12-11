/**
 * Single place to configure where GraceNovamon's 3 image files are served from.
 * Override via `loadGraceNovamon('/custom/path')` when embedding in another app.
 */
export const GRACENOVAMON_DEFAULT_ASSET_BASE = '/assets/characters/gracenovamon';

export const GRACENOVAMON_ASSET_FILES = {
  idle: 'idle.webp',
  walk: 'walk-cycle.webp',
  battle: 'battle.webp',
} as const;

export function resolveGraceNovamonAssets(baseUrl = GRACENOVAMON_DEFAULT_ASSET_BASE) {
  const clean = baseUrl.replace(/\/+$/, '');
  return {
    idle: `${clean}/${GRACENOVAMON_ASSET_FILES.idle}`,
    walk: `${clean}/${GRACENOVAMON_ASSET_FILES.walk}`,
    battle: `${clean}/${GRACENOVAMON_ASSET_FILES.battle}`,
  };
}
