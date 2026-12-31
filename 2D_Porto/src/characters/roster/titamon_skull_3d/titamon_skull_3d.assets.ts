/**
 * Single place to configure where Titamon + SkullBaluchimon (3D Live)'s packed alpha sprite sheets are served from.
 */
export const TITAMON_SKULL_3D_DEFAULT_ASSET_BASE = '/assets/characters/titamon_skull_3d';

export const TITAMON_SKULL_3D_ASSET_FILES = {
  idle: 'idle.webp',
  move: 'move.webp',
} as const;

export function resolveTitamonSkull3dAssets(baseUrl = TITAMON_SKULL_3D_DEFAULT_ASSET_BASE) {
  const clean = baseUrl.replace(/\/+$/, '');
  return {
    idle: `${clean}/${TITAMON_SKULL_3D_ASSET_FILES.idle}`,
    move: `${clean}/${TITAMON_SKULL_3D_ASSET_FILES.move}`,
  };
}
