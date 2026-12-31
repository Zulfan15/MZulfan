import type { DigimonCatalogEntry, OverworldPoseMap } from '../../../../engine/digimonCatalog';
import type { DigimonLoadTier, SlicedDigimonSprites } from '../../../../engine/digiSpriteLoader';
import { loadTitamonSkull3d } from '../titamon_skull_3d.loader';
import { TITAMON_SKULL_3D_META } from '../titamon_skull_3d.meta';

const seq = (start: number, count: number): number[] =>
  Array.from({ length: count }, (_, i) => start + i);

/**
 * 2x (4x8) HD smooth 3D animation layout inside `adaptTitamonSkull3dForPortfolio().overworld`:
 * Idle (`idle.webp`):
 * - [0..7]   : S (Front, 8-frame HD Idle loop)
 * - [8..15]  : W (Left, 8-frame HD Idle loop)
 * - [16..23] : N (Back, 8-frame HD Idle loop)
 * - [24..31] : E (Right, 8-frame HD Idle loop)
 * Move (`move.webp`):
 * - [32..39] : S (Front, 8-frame HD Move loop)
 * - [40..47] : W (Left, 8-frame HD Move loop)
 * - [48..55] : N (Back, 8-frame HD Move loop)
 * - [56..63] : E (Right, 8-frame HD Move loop)
 */
export const TITAMON_SKULL_3D_PORTFOLIO_POSE_MAP: OverworldPoseMap = {
  front: seq(32, 8),
  west: seq(40, 8),
  side: seq(40, 8),
  back: seq(48, 8),
  east: seq(56, 8),
  idle: {
    front: seq(0, 8),
    west: seq(8, 8),
    back: seq(16, 8),
    east: seq(24, 8),
  },
  action: [32, 34, 36, 57, 59, 61, 38, 4],
  nativeFacing: 'left',
};

export const TITAMON_SKULL_3D_PORTFOLIO_ENTRY: DigimonCatalogEntry = {
  ...TITAMON_SKULL_3D_META,
  spriteSheetUrl: '/assets/characters/titamon_skull_3d/idle.webp',
  renderStyle: 'smooth',
  overworldPoseMap: TITAMON_SKULL_3D_PORTFOLIO_POSE_MAP,
};

/** Loads `titamon_skull_3d` via the dual 4x8 HD Idle+Move loader and adapts it to `SlicedDigimonSprites`. */
export async function adaptTitamonSkull3dForPortfolio(
  tier: DigimonLoadTier = 'full'
): Promise<SlicedDigimonSprites | null> {
  try {
    const set = await loadTitamonSkull3d(undefined, tier);
    const overworld = set.groups.walk ?? [];
    const largeIdle = set.groups.idleLarge ?? [];
    const largeAttack = set.groups.battleLarge ?? [];

    return {
      id: TITAMON_SKULL_3D_META.id,
      tier,
      sourceKind: 'hd',
      icon: set.icon,
      iconDataUrl: set.iconDataUrl,
      largeIdle: largeIdle.length > 0 ? largeIdle : overworld.slice(0, 8),
      largeAttack: largeAttack.length > 0 ? largeAttack : overworld.slice(32, 40),
      overworld,
      loadedAt: set.loadedAt,
    };
  } catch {
    return null;
  }
}
