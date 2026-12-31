import {
  downscaleFrame,
  frameToDataUrl,
  loadImage,
  sliceFrames,
  yieldToFrame,
} from './sheetSlicer';
import type { SheetCharacterMeta } from './sheetCharacterRuntime';
import {
  DIRECTIONS_8,
  type CharacterFrame,
  type CharacterLoadMode,
  type CharacterSpriteSet,
  type FrameRect,
} from './types';

export type Live3dBodySizeClass =
  | 'humanoid'
  | 'winged_knight'
  | 'heavy_beast'
  | 'giant_colossus';

export interface Live3dCharacterSpec {
  meta: SheetCharacterMeta;
  assetBase: string;
  files: {
    idle: string;
    move: string;
  };
  sheetWidth: number;
  sheetHeight: number;
  cellW: number;
  cellH: number;
  framesPerDir: number;
  iconRect: FrameRect;
  bodySizeClass: Live3dBodySizeClass;
  mountPosture?: 'saddle' | 'shoulder' | 'pillion';
  rideClass?: 'sky' | 'surf' | 'charge';
}

const spriteCache = new Map<string, CharacterSpriteSet>();
const inflightByKey = new Map<string, Promise<CharacterSpriteSet>>();

function live3dCell(spec: Live3dCharacterSpec, row: 0 | 1 | 2 | 3, col: number): FrameRect {
  return {
    x: col * spec.cellW,
    y: row * spec.cellH,
    w: spec.cellW,
    h: spec.cellH,
  };
}

/** Computes the 4xN row slice rects (`S`, `W`, `N`, `E`) for a dual-sheet Live 3D character. */
export function getLive3dRowRects(
  spec: Live3dCharacterSpec
): Record<'S' | 'W' | 'N' | 'E', FrameRect[]> {
  return {
    S: Array.from({ length: spec.framesPerDir }, (_, c) => live3dCell(spec, 0, c)),
    W: Array.from({ length: spec.framesPerDir }, (_, c) => live3dCell(spec, 1, c)),
    N: Array.from({ length: spec.framesPerDir }, (_, c) => live3dCell(spec, 2, c)),
    E: Array.from({ length: spec.framesPerDir }, (_, c) => live3dCell(spec, 3, c)),
  };
}

function resolveAssets(spec: Live3dCharacterSpec, baseUrlOverride?: string) {
  const clean = (baseUrlOverride ?? spec.assetBase).replace(/\/+$/, '');
  return {
    idle: `${clean}/${spec.files.idle}`,
    move: `${clean}/${spec.files.move}`,
  };
}

/**
 * Loads and slices any dual-sheet (4xN Idle + 4xN Move) transparent-alpha HD Live 3D character.
 * Uses `chroma: 'none'` and `maxWorkHeight: 0` so full HD anti-aliased detail is preserved
 * directly for crisp native-DPR canvas rendering without intermediate downscaling.
 */
export async function loadLive3dCharacter(
  spec: Live3dCharacterSpec,
  mode: CharacterLoadMode = 'full',
  baseUrlOverride?: string
): Promise<CharacterSpriteSet> {
  const cleanBase = (baseUrlOverride ?? spec.assetBase).replace(/\/+$/, '');
  const fullKey = `${spec.meta.id}::${cleanBase}::full`;
  const cachedFull = spriteCache.get(fullKey);
  if (cachedFull) return cachedFull;

  const cacheKey = `${spec.meta.id}::${cleanBase}::${mode}`;
  const cached = spriteCache.get(cacheKey);
  if (cached) return cached;

  const existing = inflightByKey.get(fullKey) ?? inflightByKey.get(cacheKey);
  if (existing) return existing;

  const task = (async () => {
    const urls = resolveAssets(spec, cleanBase);
    const rects = getLive3dRowRects(spec);
    const [idleImg, moveImg] = await Promise.all([loadImage(urls.idle), loadImage(urls.move)]);

    const idleSouth = sliceFrames(idleImg, rects.S, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    const idleWest = sliceFrames(idleImg, rects.W, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    await yieldToFrame();

    const idleNorth = sliceFrames(idleImg, rects.N, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    const idleEast = sliceFrames(idleImg, rects.E, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    await yieldToFrame();

    const moveSouth = sliceFrames(moveImg, rects.S, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    const moveWest = sliceFrames(moveImg, rects.W, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    await yieldToFrame();

    const moveNorth = sliceFrames(moveImg, rects.N, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    const moveEast = sliceFrames(moveImg, rects.E, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    await yieldToFrame();

    const idleAll = [...idleSouth, ...idleWest, ...idleNorth, ...idleEast];
    const moveAll = [...moveSouth, ...moveWest, ...moveNorth, ...moveEast];
    const overworld = [...idleAll, ...moveAll];

    const [rawIcon = null] = sliceFrames(idleImg, [spec.iconRect], {
      chroma: 'none',
      trim: 'tight',
      maxWorkHeight: 0,
    });
    const icon = rawIcon ? downscaleFrame(rawIcon, 72, true) : null;
    const iconDataUrl = frameToDataUrl(icon);

    if (mode === 'overworld') {
      const set: CharacterSpriteSet = {
        id: spec.meta.id,
        directionOrder: DIRECTIONS_8,
        groups: {
          idle: idleAll,
          idleLarge: [],
          walk: overworld,
          battle: [],
          battleLarge: [],
          hd: [],
          mini: [],
        },
        icon,
        iconDataUrl,
        loadedAt: performance.now(),
      };
      spriteCache.set(cacheKey, set);
      return set;
    }

    const idleLarge = idleSouth;
    const battleLarge: CharacterFrame[] = [
      moveSouth[0] ?? idleSouth[0],
      moveSouth[2] ?? idleSouth[0],
      moveSouth[4] ?? idleSouth[0],
      moveEast[1] ?? idleSouth[0],
      moveEast[3] ?? idleSouth[0],
      moveEast[5] ?? idleSouth[0],
      moveSouth[6] ?? idleSouth[0],
      idleSouth[4] ?? idleSouth[0],
    ];
    const battle = battleLarge;

    const set: CharacterSpriteSet = {
      id: spec.meta.id,
      directionOrder: DIRECTIONS_8,
      groups: {
        idle: idleAll,
        idleLarge,
        walk: overworld,
        battle,
        battleLarge,
        hd: idleLarge,
        mini: idleSouth,
      },
      icon,
      iconDataUrl,
      loadedAt: performance.now(),
    };
    spriteCache.set(cacheKey, set);
    return set;
  })().finally(() => {
    inflightByKey.delete(cacheKey);
  });

  inflightByKey.set(cacheKey, task);
  return task;
}

export function getLive3dCharacterSync(
  id: string,
  baseUrl?: string
): CharacterSpriteSet | null {
  if (baseUrl) {
    const clean = baseUrl.replace(/\/+$/, '');
    return (
      spriteCache.get(`${id}::${clean}::full`) ??
      spriteCache.get(`${id}::${clean}::overworld`) ??
      null
    );
  }
  const prefix = `${id}::`;
  for (const [k, v] of spriteCache.entries()) {
    if (k.startsWith(prefix) && k.endsWith('::full')) return v;
  }
  for (const [k, v] of spriteCache.entries()) {
    if (k.startsWith(prefix) && k.endsWith('::overworld')) return v;
  }
  return null;
}

export function clearLive3dCharacterCache(id?: string): void {
  if (!id) {
    spriteCache.clear();
    return;
  }
  const prefix = `${id}::`;
  for (const key of spriteCache.keys()) {
    if (key.startsWith(prefix)) spriteCache.delete(key);
  }
}
