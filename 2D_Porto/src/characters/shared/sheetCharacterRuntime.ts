import { CharacterAnimator } from './CharacterAnimator';
import {
  createEmptyFrame,
  downscaleFrame,
  frameToDataUrl,
  loadImage,
  sliceFrames,
  yieldToFrame,
} from './sheetSlicer';
import {
  CARDINAL_DIRECTIONS,
  DIRECTIONS_8,
  type ActionClip,
  type CharacterFrame,
  type CharacterLoadMode,
  type CharacterSpriteSet,
  type ChromaMode,
  type Direction8,
  type DirectionalClip,
  type FrameRect,
} from './types';

export interface SheetCharacterMeta {
  id: string;
  name: string;
  title: string;
  tier: 1 | 2 | 3 | 4;
  iconEmoji: string;
  stage: 'Ultimate' | 'Mega' | 'Ultra';
  attribute: 'Vaccine' | 'Data' | 'Virus' | 'Free';
  elementZone: 'flame' | 'cyber' | 'aqua' | 'holy' | 'plaza';
  signatureMove: string;
  lore: string;
  credit: string;
  overworldTargetHeight: number;
}

export interface SheetCharacterSpec {
  meta: SheetCharacterMeta;
  assetBase: string;
  files: {
    idle: string;
    walk: string;
    battle: string;
  };
  dimensions: {
    idle: { w: number; h: number };
    walk: { w: number; h: number };
    battle: { w: number; h: number };
  };
  chroma: {
    idle: ChromaMode;
    walk: ChromaMode;
    battle: ChromaMode;
    icon: ChromaMode;
  };
  idleRects: Record<Direction8, FrameRect>;
  iconRect: FrameRect;
  /** 4 rows (0=S, 1=W, 2=N, 3=E) x 4 step columns */
  walkCells: FrameRect[][];
  /** 8 combat frames from `battle.webp` */
  battleRects: FrameRect[];
  isolateBattleFrames?: number[];
  walkFps?: number;
  mountPosture?: 'saddle' | 'shoulder' | 'pillion';
  rideClass?: 'sky' | 'surf' | 'charge';
}

const spriteCache = new Map<string, CharacterSpriteSet>();
const inflightRequests = new Map<string, Promise<CharacterSpriteSet>>();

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

function resolveAssets(spec: SheetCharacterSpec, baseUrlOverride?: string) {
  const clean = (baseUrlOverride ?? spec.assetBase).replace(/\/+$/, '');
  return {
    idle: `${clean}/${spec.files.idle}`,
    walk: `${clean}/${spec.files.walk}`,
    battle: `${clean}/${spec.files.battle}`,
  };
}

/** Row index in `walkCells` (0=S, 1=W, 2=N, 3=E) for each of the 8 compass directions. */
const WALK_ROW_BY_DIR: Record<Direction8, number> = {
  S: 0,
  SW: 1,
  W: 1,
  NW: 1,
  N: 2,
  NE: 3,
  E: 3,
  SE: 3,
};

/**
 * Loads and slices any 3-sheet 8-directional character defined by a `SheetCharacterSpec`.
 */
export async function loadSheetCharacter(
  spec: SheetCharacterSpec,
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

  const existing = inflightRequests.get(fullKey) ?? inflightRequests.get(cacheKey);
  if (existing) return existing;

  const task = (async () => {
    const urls = resolveAssets(spec, cleanBase);
    const [idleImg, walkImg] = await Promise.all([loadImage(urls.idle), loadImage(urls.walk)]);
    const battlePromise = mode === 'full' ? loadImage(urls.battle) : null;

    // 1. Slice 8-dir (or 4 cardinal in overworld mode) idle poses
    const rawIdleDirs: CharacterFrame[] = [];
    for (const dir of DIRECTIONS_8) {
      if (mode === 'overworld' && !CARDINAL_DIRECTIONS.has(dir)) {
        rawIdleDirs.push(createEmptyFrame());
        continue;
      }
      const workH = mode === 'overworld' ? 160 : 240;
      const rect = spec.idleRects[dir];
      const [sliced] = sliceFrames(idleImg, [rect], {
        chroma: spec.chroma.idle,
        trim: 'tight',
        maxWorkHeight: workH,
      });
      rawIdleDirs.push(sliced ?? createEmptyFrame());
      await yieldToFrame();
    }
    const rawIdle = padToUniformBottomCenter(rawIdleDirs);
    const idle = rawIdle.map((f) =>
      f.width <= 1 && f.height <= 1 ? f : downscaleFrame(f, 160, false)
    );

    // 2. Slice 4-step directional walk cycles (uniform per direction so stride doesn't jitter)
    const walk: CharacterFrame[] = [];
    for (const dir of DIRECTIONS_8) {
      const rowIdx = WALK_ROW_BY_DIR[dir];
      const rects = spec.walkCells[rowIdx] ?? spec.walkCells[0];
      if (mode === 'overworld' && !CARDINAL_DIRECTIONS.has(dir)) {
        for (let i = 0; i < rects.length; i++) walk.push(createEmptyFrame());
        continue;
      }
      const frames = sliceFrames(walkImg, rects, {
        chroma: spec.chroma.walk,
        trim: 'uniform',
        maxWorkHeight: mode === 'overworld' ? 160 : 240,
      }).map((f) => downscaleFrame(f, 160, false));
      walk.push(...frames);
      await yieldToFrame();
    }

    if (mode === 'overworld') {
      const set: CharacterSpriteSet = {
        id: spec.meta.id,
        directionOrder: DIRECTIONS_8,
        groups: { idle, idleLarge: [], walk, battle: [], battleLarge: [], hd: [], mini: [] },
        icon: null,
        iconDataUrl: null,
        loadedAt: performance.now(),
      };
      spriteCache.set(cacheKey, set);
      return set;
    }

    // 3. Full mode: HD portraits, 8 combat frames, and South mugshot icon
    const battleImg = await battlePromise!;
    const idleLarge = rawIdle.map((f) => downscaleFrame(f, 220, true));
    const isolateSet = new Set(spec.isolateBattleFrames ?? []);

    const slicedBattle = spec.battleRects.map((rect, idx) => {
      const [frame] = sliceFrames(battleImg, [rect], {
        chroma: spec.chroma.battle,
        trim: 'tight',
        isolateMainBody: isolateSet.has(idx),
        maxWorkHeight: 240,
      });
      return frame ?? createEmptyFrame();
    });
    const rawBattle = padToUniformBottomCenter(slicedBattle);
    const battle = rawBattle.map((f) => downscaleFrame(f, 112, true));
    const battleLarge = rawBattle.map((f) => downscaleFrame(f, 220, true));
    await yieldToFrame();

    const [rawIcon = null] = sliceFrames(idleImg, [spec.iconRect], {
      chroma: spec.chroma.icon,
      trim: 'tight',
      maxWorkHeight: 240,
    });
    const icon = rawIcon ? downscaleFrame(rawIcon, 64, true) : null;
    const mini = idle.slice();

    const set: CharacterSpriteSet = {
      id: spec.meta.id,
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
    inflightRequests.delete(cacheKey);
  });

  inflightRequests.set(cacheKey, task);
  return task;
}

/** Synchronous cache lookup (returns `null` until `loadSheetCharacter` resolves). */
export function getSheetCharacterSync(id: string, baseUrl?: string): CharacterSpriteSet | null {
  if (baseUrl) {
    const clean = baseUrl.replace(/\/+$/, '');
    return (
      spriteCache.get(`${id}::${clean}::full`) ??
      spriteCache.get(`${id}::${clean}::overworld`) ??
      null
    );
  }
  const fullPrefix = `${id}::`;
  for (const [k, v] of spriteCache.entries()) {
    if (k.startsWith(fullPrefix) && k.endsWith('::full')) return v;
  }
  for (const [k, v] of spriteCache.entries()) {
    if (k.startsWith(fullPrefix) && k.endsWith('::overworld')) return v;
  }
  return null;
}

/** Clears cached sprite canvases (for a single character ID or all manifest characters). */
export function clearSheetCharacterCache(id?: string): void {
  if (!id) {
    spriteCache.clear();
    return;
  }
  const prefix = `${id}::`;
  for (const key of spriteCache.keys()) {
    if (key.startsWith(prefix)) spriteCache.delete(key);
  }
}

export type SheetCharacterActionId = 'overdrive' | 'slash' | 'burst';

/** Creates an engine-agnostic 8-direction animator from a `SheetCharacterSpec` and loaded sprites. */
export function createSheetCharacterAnimator(
  spec: SheetCharacterSpec,
  sprites: CharacterSpriteSet
): CharacterAnimator<SheetCharacterActionId> {
  const idleClip: DirectionalClip = {
    group: 'idle',
    framesPerDirection: 1,
    fps: 4,
  };
  const walkClip: DirectionalClip = {
    group: 'walk',
    framesPerDirection: Math.max(1, spec.walkCells[0]?.length ?? 4),
    fps: spec.walkFps ?? 7,
  };
  const actions: Record<SheetCharacterActionId, ActionClip> = {
    overdrive: { group: 'battle', frames: [4, 5, 7], fps: 7, loop: false },
    slash: { group: 'battle', frames: [0, 2, 3, 6], fps: 8, loop: false },
    burst: { group: 'battle', frames: [0, 1, 5, 7], fps: 8, loop: false },
  };
  return new CharacterAnimator(sprites, idleClip, walkClip, actions);
}
