import manifestJson from '../../data/darkCastleBuildingSpritesManifest.json';

export type DarkCastleMonumentId = 'cathedral' | 'forge' | 'manor' | 'vault';

export interface DarkCastleBuildingSpriteSpec {
  anchorX: number;
  bottomY: number;
  maxW: number;
  maxH: number;
}

export interface DarkCastleBuildingManifestEntry {
  src: string;
  width: number;
  height: number;
}

export interface LoadedDarkCastleBuildingSprite {
  img: CanvasImageSource;
  width: number;
  height: number;
}

type DarkCastleManifest = Record<DarkCastleMonumentId, DarkCastleBuildingManifestEntry | null>;

const manifest = manifestJson as DarkCastleManifest;

/**
 * Target bounding boxes & bottom-center door anchors for optional bespoke
 * 3/4 top-down transparent PNG sprites dropped into raw_assets/Dark Castle/.
 */
export const DARK_CASTLE_BUILDING_SPRITE_SPECS: Record<DarkCastleMonumentId, DarkCastleBuildingSpriteSpec> = {
  cathedral: { anchorX: 136, bottomY: 262, maxW: 212, maxH: 204 },
  forge: { anchorX: 656, bottomY: 278, maxW: 222, maxH: 198 },
  manor: { anchorX: 176, bottomY: 662, maxW: 238, maxH: 194 },
  vault: { anchorX: 632, bottomY: 646, maxW: 228, maxH: 186 },
};

const imageCache = new Map<DarkCastleMonumentId, HTMLImageElement>();
const loadedCache = new Map<DarkCastleMonumentId, LoadedDarkCastleBuildingSprite>();
const overrideCache = new Map<DarkCastleMonumentId, LoadedDarkCastleBuildingSprite>();
const pendingListeners = new Set<() => void>();
const loadingIds = new Set<DarkCastleMonumentId>();

/**
 * Injects a pre-decoded sprite surface for headless Node QA rendering or tests.
 */
export function setDarkCastleBuildingSpriteOverride(
  id: DarkCastleMonumentId,
  sprite: LoadedDarkCastleBuildingSprite | null
): void {
  if (sprite) overrideCache.set(id, sprite);
  else overrideCache.delete(id);
}

/**
 * Returns a ready custom PNG sprite for the given Dark Castle monument, or null
 * when none is configured in the manifest (falls back cleanly to 3/4 procedural art).
 */
export function getDarkCastleBuildingSprite(
  id: DarkCastleMonumentId
): LoadedDarkCastleBuildingSprite | null {
  const ov = overrideCache.get(id);
  if (ov) return ov;
  return loadedCache.get(id) ?? null;
}

/**
 * Preloads only non-null manifest entries so zero 404 requests occur when no
 * custom PNG sprites have been imported yet.
 */
export function preloadDarkCastleBuildingSprites(onAnyLoaded?: () => void): void {
  if (onAnyLoaded) pendingListeners.add(onAnyLoaded);
  if (typeof Image === 'undefined') return;

  const ids: DarkCastleMonumentId[] = ['cathedral', 'forge', 'manor', 'vault'];
  for (const id of ids) {
    const entry = manifest[id];
    if (!entry?.src || loadedCache.has(id) || loadingIds.has(id)) continue;
    loadingIds.add(id);

    const img = new Image();
    imageCache.set(id, img);
    img.onload = () => {
      loadingIds.delete(id);
      loadedCache.set(id, {
        img,
        width: img.naturalWidth || entry.width,
        height: img.naturalHeight || entry.height,
      });
      const callbacks = Array.from(pendingListeners);
      pendingListeners.clear();
      for (const cb of callbacks) cb();
    };
    img.onerror = () => {
      loadingIds.delete(id);
    };
    img.src = entry.src;
  }
}
