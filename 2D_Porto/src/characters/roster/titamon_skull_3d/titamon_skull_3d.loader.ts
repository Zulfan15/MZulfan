import {
  downscaleFrame,
  frameToDataUrl,
  loadImage,
  sliceFrames,
  yieldToFrame,
} from '../../shared/sheetSlicer';
import {
  DIRECTIONS_8,
  type CharacterFrame,
  type CharacterLoadMode,
  type CharacterSpriteSet,
} from '../../shared/types';
import {
  TITAMON_SKULL_3D_DEFAULT_ASSET_BASE,
  resolveTitamonSkull3dAssets,
} from './titamon_skull_3d.assets';
import {
  TITAMON_SKULL_3D_ICON_RECT,
  TITAMON_SKULL_3D_ROW_RECTS,
} from './titamon_skull_3d.frames';
import { TITAMON_SKULL_3D_META } from './titamon_skull_3d.meta';

const spriteCache = new Map<string, CharacterSpriteSet>();
const inflightByBase = new Map<string, Promise<CharacterSpriteSet>>();

/**
 * Loads and slices Titamon + SkullBaluchimon (3D Live)'s pre-cut transparent-alpha 4x8 HD Idle
 * and 4x8 HD Move sheets (`idle.webp`, `move.webp`).
 * Uses `chroma: 'none'` and `maxWorkHeight: 0` so full HD anti-aliased detail is preserved
 * directly for crisp native-DPR canvas rendering without any intermediate downscaling.
 */
export async function loadTitamonSkull3d(
  baseUrl = TITAMON_SKULL_3D_DEFAULT_ASSET_BASE,
  mode: CharacterLoadMode = 'full'
): Promise<CharacterSpriteSet> {
  const fullKey = `${baseUrl}::full`;
  const cachedFull = spriteCache.get(fullKey);
  if (cachedFull) return cachedFull;

  const cacheKey = `${baseUrl}::${mode}`;
  const cached = spriteCache.get(cacheKey);
  if (cached) return cached;

  const existing = inflightByBase.get(fullKey) ?? inflightByBase.get(cacheKey);
  if (existing) return existing;

  const task = (async () => {
    const urls = resolveTitamonSkull3dAssets(baseUrl);
    const [idleImg, moveImg] = await Promise.all([loadImage(urls.idle), loadImage(urls.move)]);

    const idleSouth = sliceFrames(idleImg, TITAMON_SKULL_3D_ROW_RECTS.S, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    const idleWest = sliceFrames(idleImg, TITAMON_SKULL_3D_ROW_RECTS.W, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    await yieldToFrame();

    const idleNorth = sliceFrames(idleImg, TITAMON_SKULL_3D_ROW_RECTS.N, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    const idleEast = sliceFrames(idleImg, TITAMON_SKULL_3D_ROW_RECTS.E, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    await yieldToFrame();

    const moveSouth = sliceFrames(moveImg, TITAMON_SKULL_3D_ROW_RECTS.S, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    const moveWest = sliceFrames(moveImg, TITAMON_SKULL_3D_ROW_RECTS.W, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    await yieldToFrame();

    const moveNorth = sliceFrames(moveImg, TITAMON_SKULL_3D_ROW_RECTS.N, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    const moveEast = sliceFrames(moveImg, TITAMON_SKULL_3D_ROW_RECTS.E, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    await yieldToFrame();

    const idleAll = [...idleSouth, ...idleWest, ...idleNorth, ...idleEast];
    const moveAll = [...moveSouth, ...moveWest, ...moveNorth, ...moveEast];
    const overworld = [...idleAll, ...moveAll];

    const [rawIcon = null] = sliceFrames(idleImg, [TITAMON_SKULL_3D_ICON_RECT], {
      chroma: 'none',
      trim: 'tight',
      maxWorkHeight: 0,
    });
    const icon = rawIcon ? downscaleFrame(rawIcon, 72, true) : null;
    const iconDataUrl = frameToDataUrl(icon);

    if (mode === 'overworld') {
      const set: CharacterSpriteSet = {
        id: TITAMON_SKULL_3D_META.id,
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

    // Full mode: all 8 crisp HD South Idle frames for seamless DigiDex Battle Idle playback,
    // plus an 8-frame sweeping SkullBaluchimon charge + Soul Chopper showcase for Attack!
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
      id: TITAMON_SKULL_3D_META.id,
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
    inflightByBase.delete(cacheKey);
  });

  inflightByBase.set(cacheKey, task);
  return task;
}

export function getTitamonSkull3dSync(
  baseUrl = TITAMON_SKULL_3D_DEFAULT_ASSET_BASE
): CharacterSpriteSet | null {
  return spriteCache.get(`${baseUrl}::full`) ?? spriteCache.get(`${baseUrl}::overworld`) ?? null;
}

export function clearTitamonSkull3dCache(): void {
  spriteCache.clear();
}
