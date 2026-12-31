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
  JESMON_X_3D_DEFAULT_ASSET_BASE,
  resolveJesmonX3dAssets,
} from './jesmon_x_3d.assets';
import {
  JESMON_X_3D_ICON_RECT,
  JESMON_X_3D_ROW_RECTS,
} from './jesmon_x_3d.frames';
import { JESMON_X_3D_META } from './jesmon_x_3d.meta';

const spriteCache = new Map<string, CharacterSpriteSet>();
const inflightByBase = new Map<string, Promise<CharacterSpriteSet>>();

/**
 * Loads and slices Jesmon X (3D Live)'s pre-cut transparent-alpha 4x8 HD sprite sheet (`sheet.webp`, 388x336 cells).
 * Uses `chroma: 'none'` and `maxWorkHeight: 0` so full 336px HD anti-aliased detail is preserved
 * directly for crisp native-DPR canvas rendering without any intermediate blur or downscaling.
 */
export async function loadJesmonX3d(
  baseUrl = JESMON_X_3D_DEFAULT_ASSET_BASE,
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
    const urls = resolveJesmonX3dAssets(baseUrl);
    const sheetImg = await loadImage(urls.sheet);

    // Keep full 336px HD frames (`maxWorkHeight: 0`) so overworld zoom & Retina DPR stay razor-sharp
    const southRaw = sliceFrames(sheetImg, JESMON_X_3D_ROW_RECTS.S, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    const westRaw = sliceFrames(sheetImg, JESMON_X_3D_ROW_RECTS.W, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    await yieldToFrame();

    const northRaw = sliceFrames(sheetImg, JESMON_X_3D_ROW_RECTS.N, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    const eastRaw = sliceFrames(sheetImg, JESMON_X_3D_ROW_RECTS.E, {
      chroma: 'none',
      trim: 'uniform',
      maxWorkHeight: 0,
    });
    await yieldToFrame();

    const overworld = [...southRaw, ...westRaw, ...northRaw, ...eastRaw];

    const [rawIcon = null] = sliceFrames(sheetImg, [JESMON_X_3D_ICON_RECT], {
      chroma: 'none',
      trim: 'tight',
      maxWorkHeight: 0,
    });
    const icon = rawIcon ? downscaleFrame(rawIcon, 72, true) : null;
    const iconDataUrl = frameToDataUrl(icon);

    if (mode === 'overworld') {
      const set: CharacterSpriteSet = {
        id: JESMON_X_3D_META.id,
        directionOrder: DIRECTIONS_8,
        groups: {
          idle: overworld,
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

    // Full mode: all 8 crisp 336px HD South frames for seamless DigiDex Battle Idle playback,
    // plus an 8-frame dynamic Tekken Seibai crimson-blade thrust showcase for Attack!
    const idleLarge = southRaw;
    const battleLarge: CharacterFrame[] = [
      southRaw[1] ?? southRaw[0],
      southRaw[3] ?? southRaw[0],
      eastRaw[1] ?? southRaw[0],
      eastRaw[3] ?? southRaw[0],
      eastRaw[4] ?? southRaw[0],
      eastRaw[6] ?? southRaw[0],
      southRaw[5] ?? southRaw[0],
      southRaw[7] ?? southRaw[0],
    ];
    const battle = battleLarge;

    const set: CharacterSpriteSet = {
      id: JESMON_X_3D_META.id,
      directionOrder: DIRECTIONS_8,
      groups: {
        idle: overworld,
        idleLarge,
        walk: overworld,
        battle,
        battleLarge,
        hd: idleLarge,
        mini: overworld.slice(0, 8),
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

export function getJesmonX3dSync(
  baseUrl = JESMON_X_3D_DEFAULT_ASSET_BASE
): CharacterSpriteSet | null {
  return spriteCache.get(`${baseUrl}::full`) ?? spriteCache.get(`${baseUrl}::overworld`) ?? null;
}

export function clearJesmonX3dCache(): void {
  spriteCache.clear();
}
