import { CharacterAnimator } from '../../shared/CharacterAnimator';
import {
  createEmptyFrame,
  downscaleFrame,
  flipFrame,
  frameToDataUrl,
  loadImage,
  sliceFrames,
  yieldToFrame,
} from '../../shared/sheetSlicer';
import {
  CARDINAL_DIRECTIONS,
  DIRECTIONS_8,
  type CharacterFrame,
  type CharacterLoadMode,
  type CharacterSpriteSet,
} from '../../shared/types';
import {
  FENRILOOGAMON_TM_ACTIONS,
  FENRILOOGAMON_TM_IDLE_CLIP,
  FENRILOOGAMON_TM_WALK_CLIP,
  type FenriloogamonTmActionId,
} from './fenriloogamon_tm.animations';
import {
  FENRILOOGAMON_TM_DEFAULT_ASSET_BASE,
  resolveFenriloogamonTmAssets,
} from './fenriloogamon_tm.assets';
import {
  walkCell,
  FENRILOOGAMON_TM_BATTLE_RECTS,
  FENRILOOGAMON_TM_ICON_RECT,
  FENRILOOGAMON_TM_IDLE_RECTS_BY_DIR,
  FENRILOOGAMON_TM_WALK_STEPS_BY_DIR,
} from './fenriloogamon_tm.frames';
import { FENRILOOGAMON_TM_META } from './fenriloogamon_tm.meta';

const spriteCache = new Map<string, CharacterSpriteSet>();
const inflightByBase = new Map<string, Promise<CharacterSpriteSet>>();

/** Pads non-empty frames to a shared bottom-centered canvas so scale stays uniform across poses. */
function padToUniformBottomCenter(frames: CharacterFrame[]): CharacterFrame[] {
  const nonEmpty = frames.filter((f) => f.width > 1 || f.height > 1);
  if (nonEmpty.length <= 1) return frames;
  const maxW = Math.max(1, ...nonEmpty.map((f) => f.width));
  const maxH = Math.max(1, ...nonEmpty.map((f) => f.height));
  return frames.map((f) => {
    if (f.width <= 1 && f.height <= 1) return f;
    if (f.width === maxW && f.height === maxH) return f;
    const canvas = document.createElement('canvas');
    canvas.width = maxW;
    canvas.height = maxH;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(f.canvas, Math.floor((maxW - f.width) / 2), maxH - f.height);
    }
    return { canvas, width: maxW, height: maxH };
  });
}

/**
 * Loads and cleanly slices all 3 Fenriloogamon: Takemikazuchi sprite sheets
 * (`idle.webp`, `walk-cycle.webp`, `battle.webp`) into a cached `CharacterSpriteSet`.
 * Uses `border-green` across all 3 sheets + icon so bright yellow-lime lightning VFX
 * and the emerald Takemikazuchi sword hilt stay 100% intact.
 */
export async function loadFenriloogamonTm(
  baseUrl = FENRILOOGAMON_TM_DEFAULT_ASSET_BASE,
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
    const urls = resolveFenriloogamonTmAssets(baseUrl);
    const [idleImg, walkImg] = await Promise.all([loadImage(urls.idle), loadImage(urls.walk)]);
    const battlePromise = mode === 'full' ? loadImage(urls.battle) : null;

    // 1. Slice 8-dir (or 4 cardinal in overworld mode) idle poses from `idle.webp`
    const rawIdleDirs: CharacterFrame[] = [];
    for (const dir of DIRECTIONS_8) {
      if (mode === 'overworld' && !CARDINAL_DIRECTIONS.has(dir)) {
        rawIdleDirs.push(createEmptyFrame());
        continue;
      }
      const [sliced] = sliceFrames(idleImg, [FENRILOOGAMON_TM_IDLE_RECTS_BY_DIR[dir]], {
        chroma: 'border-green',
        trim: 'tight',
      });
      rawIdleDirs.push(sliced ?? createEmptyFrame());
      await yieldToFrame();
    }
    const rawIdle = padToUniformBottomCenter(rawIdleDirs);
    const idle = rawIdle.map((f) =>
      f.width <= 1 && f.height <= 1 ? f : downscaleFrame(f, 96, true)
    );

    // 2. Slice 4-step directional stride cycles from `walk-cycle.webp`
    const walk: CharacterFrame[] = [];
    for (const dir of DIRECTIONS_8) {
      const steps = FENRILOOGAMON_TM_WALK_STEPS_BY_DIR[dir];
      if (mode === 'overworld' && !CARDINAL_DIRECTIONS.has(dir)) {
        for (let i = 0; i < steps.length; i++) walk.push(createEmptyFrame());
        continue;
      }
      const rects = steps.map((s) => walkCell(s.row, s.col));
      const frames = sliceFrames(walkImg, rects, {
        chroma: 'border-green',
        trim: 'uniform',
      })
        .map((f) => downscaleFrame(f, 96, true))
        .map((frame, i) => (steps[i].flipX ? flipFrame(frame) : frame));
      walk.push(...frames);
      await yieldToFrame();
    }

    if (mode === 'overworld') {
      const set: CharacterSpriteSet = {
        id: FENRILOOGAMON_TM_META.id,
        directionOrder: DIRECTIONS_8,
        groups: { idle, idleLarge: [], walk, battle: [], battleLarge: [], hd: [], mini: [] },
        icon: null,
        iconDataUrl: null,
        loadedAt: performance.now(),
      };
      spriteCache.set(cacheKey, set);
      return set;
    }

    // 3. Full mode: HD idle portraits, 8 combat battle frames (keep detached sparks/bolts), and South bust icon
    const battleImg = await battlePromise!;
    const idleLarge = rawIdle.map((f) => downscaleFrame(f, 220, true));

    const slicedBattle = FENRILOOGAMON_TM_BATTLE_RECTS.map((rect) => {
      const [frame] = sliceFrames(battleImg, [rect], {
        chroma: 'border-green',
        trim: 'tight',
      });
      return frame ?? createEmptyFrame();
    });
    const rawBattle = padToUniformBottomCenter(slicedBattle);
    const battle = rawBattle.map((f) => downscaleFrame(f, 112, true));
    const battleLarge = rawBattle.map((f) => downscaleFrame(f, 220, true));
    await yieldToFrame();

    const [rawIcon = null] = sliceFrames(idleImg, [FENRILOOGAMON_TM_ICON_RECT], {
      chroma: 'border-green',
      trim: 'tight',
    });
    const icon = rawIcon ? downscaleFrame(rawIcon, 64, true) : null;
    const mini = idle.slice();

    const set: CharacterSpriteSet = {
      id: FENRILOOGAMON_TM_META.id,
      directionOrder: DIRECTIONS_8,
      groups: {
        idle,
        idleLarge,
        walk,
        battle,
        battleLarge,
        hd: idleLarge,
        mini,
      },
      icon,
      iconDataUrl: frameToDataUrl(icon),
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

/** Synchronous cache lookup (returns `null` until `loadFenriloogamonTm` resolves). */
export function getFenriloogamonTmSync(
  baseUrl = FENRILOOGAMON_TM_DEFAULT_ASSET_BASE
): CharacterSpriteSet | null {
  return spriteCache.get(`${baseUrl}::full`) ?? spriteCache.get(`${baseUrl}::overworld`) ?? null;
}

/** Clears cached Fenriloogamon: Takemikazuchi sprite canvases. */
export function clearFenriloogamonTmCache(): void {
  spriteCache.clear();
}

/** Creates an engine-agnostic 8-direction animator for Fenriloogamon: Takemikazuchi. */
export function createFenriloogamonTmAnimator(
  sprites: CharacterSpriteSet
): CharacterAnimator<FenriloogamonTmActionId> {
  return new CharacterAnimator(
    sprites,
    FENRILOOGAMON_TM_IDLE_CLIP,
    FENRILOOGAMON_TM_WALK_CLIP,
    FENRILOOGAMON_TM_ACTIONS
  );
}
