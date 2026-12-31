/**
 * Single place to configure where Jesmon X (3D Live)'s packed alpha sprite sheet is served from.
 */
export const JESMON_X_3D_DEFAULT_ASSET_BASE = '/assets/characters/jesmon_x_3d';

export const JESMON_X_3D_ASSET_FILES = {
  sheet: 'sheet.webp',
} as const;

export function resolveJesmonX3dAssets(baseUrl = JESMON_X_3D_DEFAULT_ASSET_BASE) {
  const clean = baseUrl.replace(/\/+$/, '');
  return {
    sheet: `${clean}/${JESMON_X_3D_ASSET_FILES.sheet}`,
  };
}
