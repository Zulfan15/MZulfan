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
  FANGLONGMON_RM_ACTIONS,
  FANGLONGMON_RM_IDLE_CLIP,
  FANGLONGMON_RM_WALK_CLIP,
  type FanglongmonRmActionId,
} from './fanglongmon_rm.animations';
import {
  FANGLONGMON_RM_DEFAULT_ASSET_BASE,
  resolveFanglongmonRmAssets,
} from './fanglongmon_rm.assets';
import {
  walkCell,
  FANGLONGMON_RM_BATTLE_RECTS,
  FANGLONGMON_RM_ICON_RECT,
  FANGLONGMON_RM_IDLE_RECTS_BY_DIR,
  FANGLONGMON_RM_WALK_STEPS_BY_DIR,
} from './fanglongmon_rm.frames';
import { FANGLONGMON_RM_META } from './fanglongmon_rm.meta';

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
 * Loads and cleanly slices all 3 Fanglongmon RM sprite sheets (`idle.webp`, `walk-cycle.webp`, `battle.webp`)
 * into a cached `CharacterSpriteSet`.
 * Uses `border-green` across all 3 sheets + icon and deliberately omits `isolateMainBody`
 * so the 4 detached hovering Blue Soul Orbs, Battle[4]'s azure-violet aura, and breath beams stay intact.
 */
export async function loadFanglongmonRm(
  baseUrl = FANGLONGMON_RM_DEFAULT_ASSET_BASE,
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
    const urls = resolveFanglongmonRmAssets(baseUrl);
    const [idleImg, walkImg] = await Promise.all([loadImage(urls.idle), loadImage(urls.walk)]);
    const battlePromise = mode === 'full' ? loadImage(urls.battle) : null;

    // 1. Slice 8-dir (or 4 cardinal in overworld mode) idle poses from `idle.webp`
    const rawIdleDirs: CharacterFrame[] = [];
    for (const dir of DIRECTIONS_8) {
      if (mode === 'overworld' && !CARDINAL_DIRECTIONS.has(dir)) {
        rawIdleDirs.push(createEmptyFrame());
        continue;
      }
      const [sliced] = sliceFrames(idleImg, [FANGLONGMON_RM_IDLE_RECTS_BY_DIR[dir]], {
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

    // 2. Slice 4-step directional walk cycles from `walk-cycle.webp`
    const walk: CharacterFrame[] = [];
    for (const dir of DIRECTIONS_8) {
      const steps = FANGLONGMON_RM_WALK_STEPS_BY_DIR[dir];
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
        id: FANGLONGMON_RM_META.id,
        directionOrder: DIRECTIONS_8,
        groups: { idle, idleLarge: [], walk, battle: [], battleLarge: [], hd: [], mini: [] },
        icon: null,
        iconDataUrl: null,
        loadedAt: performance.now(),
      };
      spriteCache.set(cacheKey, set);
      return set;
    }

    // 3. Full mode: HD idle portraits, 8 combat battle frames, and South bust icon
    const battleImg = await battlePromise!;
    const idleLarge = rawIdle.map((f) => downscaleFrame(f, 220, true));

    const rawBattle = padToUniformBottomCenter(
      sliceFrames(battleImg, FANGLONGMON_RM_BATTLE_RECTS, {
        chroma: 'border-green',
        trim: 'tight',
      })
    );
    const battle = rawBattle.map((f) => downscaleFrame(f, 112, true));
    const battleLarge = rawBattle.map((f) => downscaleFrame(f, 220, true));
    await yieldToFrame();

    const [rawIcon = null] = sliceFrames(idleImg, [FANGLONGMON_RM_ICON_RECT], {
      chroma: 'border-green',
      trim: 'tight',
    });
    const icon = rawIcon ? downscaleFrame(rawIcon, 64, true) : null;
    const mini = idle.slice();

    const set: CharacterSpriteSet = {
      id: FANGLONGMON_RM_META.id,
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

export function getFanglongmonRmSync(
  baseUrl = FANGLONGMON_RM_DEFAULT_ASSET_BASE
): CharacterSpriteSet | null {
  return spriteCache.get(`${baseUrl}::full`) ?? spriteCache.get(`${baseUrl}::overworld`) ?? null;
}

export function clearFanglongmonRmCache(): void {
  spriteCache.clear();
}

export function createFanglongmonRmAnimator(
  sprites: CharacterSpriteSet
): CharacterAnimator<FanglongmonRmActionId> {
  return new CharacterAnimator(
    sprites,
    FANGLONGMON_RM_IDLE_CLIP,
    FANGLONGMON_RM_WALK_CLIP,
    FANGLONGMON_RM_ACTIONS
  );
}
