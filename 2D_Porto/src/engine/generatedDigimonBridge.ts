import rawManifest from '../characters/manifest/digimonManifest.json';
import {
  buildThreeSheetBattleShowcase,
} from '../characters/shared/portfolioBattleFrames';
import {
  loadSheetCharacter,
  type SheetCharacterSpec,
} from '../characters/shared/sheetCharacterRuntime';
import type { DigimonCatalogEntry, OverworldPoseMap } from './digimonCatalog';
import type {
  CustomDigimonSpriteLoader,
  DigimonLoadTier,
  SlicedDigimonSprites,
} from './digiSpriteLoader';

/**
 * Generated 3-sheet 8-directional Digimon specifications produced by
 * `npm run assets:convert`. Manual standalone modules under `src/characters/roster/<id>/`
 * remain independent and take precedence if duplicated.
 */
export const GENERATED_DIGIMON_SPECS: readonly SheetCharacterSpec[] =
  rawManifest as unknown as SheetCharacterSpec[];

export const STANDARD_3SHEET_POSE_MAP: OverworldPoseMap = {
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

export const GENERATED_DIGIMON_ENTRIES: DigimonCatalogEntry[] = GENERATED_DIGIMON_SPECS.map(
  (spec) => ({
    ...spec.meta,
    spriteSheetUrl: `${spec.assetBase}/${spec.files.idle}`,
    overworldPoseMap: STANDARD_3SHEET_POSE_MAP,
  })
);

function createManifestLoader(spec: SheetCharacterSpec): CustomDigimonSpriteLoader {
  return async (tier: DigimonLoadTier = 'full'): Promise<SlicedDigimonSprites | null> => {
    try {
      const set = await loadSheetCharacter(spec, tier);
      const idle = set.groups.idle ?? [];
      const idleLarge = set.groups.idleLarge ?? [];
      const walk = set.groups.walk ?? [];
      const battle = set.groups.battle ?? [];
      const battleLarge = set.groups.battleLarge ?? battle;
      const hd = set.groups.hd ?? [];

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
        id: spec.meta.id,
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
  };
}

export const GENERATED_DIGIMON_LOADERS: Array<[string, CustomDigimonSpriteLoader]> =
  GENERATED_DIGIMON_SPECS.map((spec) => [spec.meta.id, createManifestLoader(spec)]);

export const GENERATED_SADDLE_IDS: ReadonlySet<string> = new Set(
  GENERATED_DIGIMON_SPECS.filter((s) => s.mountPosture === 'saddle').map((s) =>
    s.meta.id.toLowerCase()
  )
);

export const GENERATED_PILLION_IDS: ReadonlySet<string> = new Set(
  GENERATED_DIGIMON_SPECS.filter((s) => s.mountPosture === 'pillion').map((s) =>
    s.meta.id.toLowerCase()
  )
);

export const GENERATED_SKY_RIDE_IDS: ReadonlySet<string> = new Set(
  GENERATED_DIGIMON_SPECS.filter((s) => s.rideClass === 'sky').map((s) => s.meta.id.toLowerCase())
);

export const GENERATED_SURF_RIDE_IDS: ReadonlySet<string> = new Set(
  GENERATED_DIGIMON_SPECS.filter((s) => s.rideClass === 'surf').map((s) => s.meta.id.toLowerCase())
);
