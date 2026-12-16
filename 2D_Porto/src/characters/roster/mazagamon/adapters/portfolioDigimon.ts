import type { DigimonCatalogEntry, OverworldPoseMap } from '../../../../engine/digimonCatalog';
import type { DigimonLoadTier, SlicedDigimonSprites } from '../../../../engine/digiSpriteLoader';
import { loadMazagamon } from '../mazagamon.loader';
import { MAZAGAMON_META } from '../mazagamon.meta';

/**
 * Layout inside `adaptMazagamonForPortfolio().overworld`:
 * - [0..7]   : idle (`S(0), SW(1), W(2), NW(3), N(4), NE(5), E(6), SE(7)`) from `idle.webp`
 * - [8..39]  : walk (`S(8..11), SW(12..15), W(16..19), NW(20..23), N(24..27), NE(28..31), E(32..35), SE(36..39)`) from `walk-cycle.webp`
 * - [40..47] : Abyssal Volt & scimitar/spear combat frames (`0..7`) from `battle.webp`
 */
export const MAZAGAMON_PORTFOLIO_POSE_MAP: OverworldPoseMap = {
  front: [8, 9, 10, 11],
  west: [16, 17, 18, 19],
  side: [16, 17, 18, 19],
  back: [24, 25, 26, 27],
  east: [32, 33, 34, 35],
  idle: {
    front: [0],
    west: [2],
    back: [4],
    east: [6],
  },
  action: [44, 45, 42, 43],
  nativeFacing: 'right',
};

export const MAZAGAMON_PORTFOLIO_ENTRY: DigimonCatalogEntry = {
  ...MAZAGAMON_META,
  spriteSheetUrl: '/assets/characters/mazagamon/idle.webp',
  overworldPoseMap: MAZAGAMON_PORTFOLIO_POSE_MAP,
};

/** Loads `mazagamon` via the standalone character module and adapts it to `SlicedDigimonSprites`. */
export async function adaptMazagamonForPortfolio(
  tier: DigimonLoadTier = 'full'
): Promise<SlicedDigimonSprites | null> {
  try {
    const set = await loadMazagamon(undefined, tier);
    const idle = set.groups.idle ?? [];
    const idleLarge = set.groups.idleLarge ?? [];
    const walk = set.groups.walk ?? [];
    const battle = set.groups.battle ?? [];
    const battleLarge = set.groups.battleLarge ?? battle;
    const hd = set.groups.hd ?? [];

    // DigiDex Battle Idle showcases the South HD idle from `idle.webp`,
    // while Signature Attack plays Flame-Cyan Aura Charge [4] -> Abyssal Volt Overload Beam [5] from `battle.webp`.
    const largeIdle = idleLarge[0] ? [idleLarge[0]] : hd.slice(0, 1);
    const largeAttack =
      battleLarge.length >= 6
        ? [battleLarge[4], battleLarge[5], battleLarge[2], battleLarge[3]]
        : battleLarge.slice(0, 4);
    const overworld = [...idle, ...walk, ...battle];

    return {
      id: MAZAGAMON_META.id,
      tier,
      icon: set.icon,
      iconDataUrl: set.iconDataUrl,
      largeIdle: largeIdle.length > 0 ? largeIdle : overworld.slice(0, 1),
      largeAttack: largeAttack.length > 0 ? largeAttack : battle.slice(0, 2),
      overworld,
      loadedAt: set.loadedAt,
    };
  } catch {
    return null;
  }
}
