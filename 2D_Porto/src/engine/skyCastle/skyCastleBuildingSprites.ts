import manifestJson from '../../data/skyCastleBuildingSpritesManifest.json';

export type SkyCastleMonumentId =
  | 'citadel'
  | 'windmill'
  | 'workshop'
  | 'inn'
  | 'observatory'
  | 'chapel';

export interface SkyCastleBuildingSpriteSpec {
  anchorX: number;
  bottomY: number;
  maxW: number;
  maxH: number;
}

export interface SkyCastleBuildingManifestEntry {
  src: string;
  width: number;
  height: number;
}

export interface LoadedSkyCastleBuildingSprite {
  img: CanvasImageSource;
  width: number;
  height: number;
}

type SkyCastleManifest = Record<SkyCastleMonumentId, SkyCastleBuildingManifestEntry | null>;

const manifest = manifestJson as SkyCastleManifest;

/**
 * Target bounding boxes & bottom-center door anchors (80x80 = 1280x1280 px) for
 * optional bespoke 3/4 top-down transparent PNG sprites dropped into
 * public/assets/Sky Castle/. Defaults to null -> 100% procedural 3/4 pixel-art.
 */
export const SKY_CASTLE_BUILDING_SPRITE_SPECS: Record<SkyCastleMonumentId, SkyCastleBuildingSpriteSpec> = {
  citadel: { anchorX: 640, bottomY: 294, maxW: 468, maxH: 268 },
  windmill: { anchorX: 160, bottomY: 486, maxW: 164, maxH: 172 },
  workshop: { anchorX: 120, bottomY: 740, maxW: 168, maxH: 148 },
  inn: { anchorX: 288, bottomY: 902, maxW: 168, maxH: 156 },
  observatory: { anchorX: 1040, bottomY: 566, maxW: 232, maxH: 224 },
  chapel: { anchorX: 1088, bottomY: 1060, maxW: 280, maxH: 256 },
};

const imageCache = new Map<SkyCastleMonumentId, HTMLImageElement>();
const loadedCache = new Map<SkyCastleMonumentId, LoadedSkyCastleBuildingSprite>();
const overrideCache = new Map<SkyCastleMonumentId, LoadedSkyCastleBuildingSprite>();
const pendingListeners = new Set<() => void>();
const loadingIds = new Set<SkyCastleMonumentId>();

export function setSkyCastleBuildingSpriteOverride(
  id: SkyCastleMonumentId,
  sprite: LoadedSkyCastleBuildingSprite | null
): void {
  if (sprite) overrideCache.set(id, sprite);
  else overrideCache.delete(id);
}

export function getSkyCastleBuildingSprite(
  id: SkyCastleMonumentId
): LoadedSkyCastleBuildingSprite | null {
  const ov = overrideCache.get(id);
  if (ov) return ov;
  return loadedCache.get(id) ?? null;
}

export function preloadSkyCastleBuildingSprites(onAnyLoaded?: () => void): void {
  if (onAnyLoaded) pendingListeners.add(onAnyLoaded);
  if (typeof Image === 'undefined') return;

  const ids: SkyCastleMonumentId[] = ['citadel', 'windmill', 'workshop', 'inn', 'observatory', 'chapel'];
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
