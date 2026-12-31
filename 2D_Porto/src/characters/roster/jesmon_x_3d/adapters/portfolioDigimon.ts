import type { DigimonCatalogEntry, OverworldPoseMap } from '../../../../engine/digimonCatalog';
import type { DigimonLoadTier, SlicedDigimonSprites } from '../../../../engine/digiSpriteLoader';
import { loadJesmonX3d } from '../jesmon_x_3d.loader';
import { JESMON_X_3D_META } from '../jesmon_x_3d.meta';

const seq = (start: number, count: number): number[] =>
  Array.from({ length: count }, (_, i) => start + i);

/**
 * 4x8 HD smooth 3D animation layout inside `adaptJesmonX3dForPortfolio().overworld`:
 * - [0..7]   : S (Front, 8-frame HD loop)
 * - [8..15]  : W (Left, 8-frame HD loop)
 * - [16..23] : N (Back, 8-frame HD loop)
 * - [24..31] : E (Right, 8-frame HD loop)
 */
export const JESMON_X_3D_PORTFOLIO_POSE_MAP: OverworldPoseMap = {
  front: seq(0, 8),
  west: seq(8, 8),
  side: seq(8, 8),
  back: seq(16, 8),
  east: seq(24, 8),
  idle: {
    front: seq(0, 8),
    west: seq(8, 8),
    back: seq(16, 8),
    east: seq(24, 8),
  },
  action: [1, 3, 25, 27, 28, 30, 5, 7],
  nativeFacing: 'left',
};

export const JESMON_X_3D_PORTFOLIO_ENTRY: DigimonCatalogEntry = {
  ...JESMON_X_3D_META,
  spriteSheetUrl: '/assets/characters/jesmon_x_3d/sheet.webp',
  renderStyle: 'smooth',
  overworldPoseMap: JESMON_X_3D_PORTFOLIO_POSE_MAP,
};

/** Loads `jesmon_x_3d` via the 4x8 HD alpha-sheet loader and adapts it to `SlicedDigimonSprites`. */
export async function adaptJesmonX3dForPortfolio(
  tier: DigimonLoadTier = 'full'
): Promise<SlicedDigimonSprites | null> {
  try {
    const set = await loadJesmonX3d(undefined, tier);
    const overworld = set.groups.walk ?? [];
    const largeIdle = set.groups.idleLarge ?? [];
    const largeAttack = set.groups.battleLarge ?? [];

    return {
      id: JESMON_X_3D_META.id,
      tier,
      sourceKind: 'hd',
      icon: set.icon,
      iconDataUrl: set.iconDataUrl,
      largeIdle: largeIdle.length > 0 ? largeIdle : overworld.slice(0, 8),
      largeAttack: largeAttack.length > 0 ? largeAttack : overworld.slice(24, 32),
      overworld,
      loadedAt: set.loadedAt,
    };
  } catch {
    return null;
  }
}
