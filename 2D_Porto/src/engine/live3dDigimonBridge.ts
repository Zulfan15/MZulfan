import rawLive3dManifest from '../characters/manifest/live3dDigimonManifest.json';
import {
  loadLive3dCharacter,
  type Live3dCharacterSpec,
} from '../characters/shared/live3dCharacterRuntime';
import type { DigimonCatalogEntry, OverworldPoseMap } from './digimonCatalog';
import type {
  CustomDigimonSpriteLoader,
  DigimonLoadTier,
  SlicedDigimonSprites,
} from './digiSpriteLoader';

const seq = (start: number, count: number): number[] =>
  Array.from({ length: count }, (_, i) => start + i);

/**
 * Manifest-driven dual-sheet (4x8 HD Idle + 4x8 HD Move) Live 3D Digimon specifications.
 */
export const LIVE3D_DIGIMON_SPECS: readonly Live3dCharacterSpec[] =
  rawLive3dManifest as unknown as Live3dCharacterSpec[];

/**
 * Standard 2x (4x8) HD smooth 3D animation layout inside `loadLive3dCharacter().walk`:
 * Idle (`idle.webp`): S [0..7], W [8..15], N [16..23], E [24..31]
 * Move (`move.webp`): S [32..39], W [40..47], N [48..55], E [56..63]
 */
export const STANDARD_LIVE3D_DUAL_POSE_MAP: OverworldPoseMap = {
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

export const LIVE3D_DIGIMON_ENTRIES: DigimonCatalogEntry[] = LIVE3D_DIGIMON_SPECS.map((spec) => ({
  ...spec.meta,
  spriteSheetUrl: `${spec.assetBase}/${spec.files.idle}`,
  renderStyle: 'smooth',
  overworldPoseMap: STANDARD_LIVE3D_DUAL_POSE_MAP,
}));

function createLive3dLoader(spec: Live3dCharacterSpec): CustomDigimonSpriteLoader {
  return async (tier: DigimonLoadTier = 'full'): Promise<SlicedDigimonSprites | null> => {
    try {
      const set = await loadLive3dCharacter(spec, tier);
      const overworld = set.groups.walk ?? [];
      const largeIdle = set.groups.idleLarge ?? [];
      const largeAttack = set.groups.battleLarge ?? [];

      return {
        id: spec.meta.id,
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
  };
}

export const LIVE3D_DIGIMON_LOADERS: Array<[string, CustomDigimonSpriteLoader]> =
  LIVE3D_DIGIMON_SPECS.map((spec) => [spec.meta.id, createLive3dLoader(spec)]);

export const LIVE3D_SADDLE_IDS: ReadonlySet<string> = new Set(
  LIVE3D_DIGIMON_SPECS.filter((s) => s.mountPosture === 'saddle').map((s) =>
    s.meta.id.toLowerCase()
  )
);

export const LIVE3D_PILLION_IDS: ReadonlySet<string> = new Set(
  LIVE3D_DIGIMON_SPECS.filter((s) => s.mountPosture === 'pillion').map((s) =>
    s.meta.id.toLowerCase()
  )
);

export const LIVE3D_SKY_RIDE_IDS: ReadonlySet<string> = new Set(
  LIVE3D_DIGIMON_SPECS.filter((s) => s.rideClass === 'sky').map((s) => s.meta.id.toLowerCase())
);

export const LIVE3D_SURF_RIDE_IDS: ReadonlySet<string> = new Set(
  LIVE3D_DIGIMON_SPECS.filter((s) => s.rideClass === 'surf').map((s) => s.meta.id.toLowerCase())
);
