import type { DigimonCatalogEntry, OverworldPoseMap } from '../../../../engine/digimonCatalog';
import type { DigimonLoadTier, SlicedDigimonSprites } from '../../../../engine/digiSpriteLoader';
import { buildThreeSheetBattleShowcase } from '../../../shared/portfolioBattleFrames';
import { loadGaspiritamon } from '../gaspiritamon.loader';
import { GASPIRITAMON_META } from '../gaspiritamon.meta';

/**
 * Layout inside `adaptGaspiritamonForPortfolio().overworld`:
 * - [0..7]   : idle (`S(0), SW(1), W(2), NW(3), N(4), NE(5), E(6), SE(7)`) from `idle.webp`
 * - [8..39]  : walk (`S(8..11), SW(12..15), W(16..19), NW(20..23), N(24..27), NE(28..31), E(32..35), SE(36..39)`) from `walk-cycle.webp`
 * - [40..47] : battle combat & Fenrir Maelstrom frames (`0..7`) from `battle.webp`
 */
export const GASPIRITAMON_PORTFOLIO_POSE_MAP: OverworldPoseMap = {
  back: [24, 25, 26, 27],
  front: [8, 9, 10, 11],
  side: [16, 17, 18, 19],
  west: [16, 17, 18, 19],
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

export const GASPIRITAMON_PORTFOLIO_ENTRY: DigimonCatalogEntry = {
  ...GASPIRITAMON_META,
  spriteSheetUrl: '/assets/characters/gaspiritamon/idle.webp',
  overworldPoseMap: GASPIRITAMON_PORTFOLIO_POSE_MAP,
};

/** Loads `gaspiritamon` via the standalone character module and adapts it to `SlicedDigimonSprites`. */
export async function adaptGaspiritamonForPortfolio(
  tier: DigimonLoadTier = 'full'
): Promise<SlicedDigimonSprites | null> {
  try {
    const set = await loadGaspiritamon(undefined, tier);
    const idle = set.groups.idle ?? [];
    const idleLarge = set.groups.idleLarge ?? [];
    const walk = set.groups.walk ?? [];
    const battle = set.groups.battle ?? [];
    const battleLarge = set.groups.battleLarge ?? battle;
    const hd = set.groups.hd ?? [];

    // DigiDex Battle Idle showcases the crisp South HD idle from `idle.webp`,
    // while Signature Attack unleashes Glacial Aura Charge -> roaring Fenrir Maelstrom from `battle.webp`.
    const overworld = [...idle, ...walk, ...battle];
    const { largeIdle, largeAttack } = buildThreeSheetBattleShowcase({
      idleLarge,
      walk,
      battle,
      battleLarge,
      hd,
      overworld,
    });

    return {
      id: GASPIRITAMON_META.id,
      tier,
      icon: set.icon,
      iconDataUrl: set.iconDataUrl,
      largeIdle,
      largeAttack,
      overworld,
      loadedAt: set.loadedAt,
    };
  } catch {
    return null;
  }
}
