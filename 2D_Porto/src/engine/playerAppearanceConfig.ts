import canonicalMountPresets from '../data/mountRidePresets.json';

export const PLAYER_SCALE_MIN = 0.6;
export const PLAYER_SCALE_MAX = 1.8;
export const PLAYER_SCALE_DEFAULT = 1.0;
export const PLAYER_SCALE_STEP = 0.05;

export const RIDE_OFFSET_MIN = -48;
export const RIDE_OFFSET_MAX = 48;
export const RIDE_OFFSET_STEP = 2;

export const MOUNT_SCALE_MIN = 1.0;
export const MOUNT_SCALE_MAX = 1.6;
export const MOUNT_SCALE_DEFAULT = 1.2;

export const WALK_KEY_MIN = -24;
export const WALK_KEY_MAX = 24;

export type RideSeatPreset = 'auto' | 'left' | 'center' | 'right' | 'back';
export type RideLayerMode = 'auto' | 'front' | 'back';
export type RideCardinalDir = 'down' | 'up' | 'left' | 'right';
export type RideDiagonalDir = 'ne' | 'se' | 'sw' | 'nw';
export type RideDirKey = RideCardinalDir | RideDiagonalDir;
export type RidePostureOverride = 'saddle' | 'shoulder' | 'pillion' | 'aura-platform';
export type RideCalibrationStatus = 'draft' | 'verified';

export const CARDINAL_RIDE_DIRS: readonly RideCardinalDir[] = ['up', 'down', 'left', 'right'];
export const ALL_RIDE_DIRS: readonly RideDirKey[] = ['up', 'ne', 'right', 'se', 'down', 'sw', 'left', 'nw'];

export interface WalkKeyOffset {
  dx: number;
  dy: number;
}

export interface SeatShadowConfig {
  rx: number;
  ry: number;
  visible: boolean;
}

export interface RideDirAdjustment {
  offsetX: number;
  offsetY: number;
  layer?: RideLayerMode;
  riderScale?: number;
  flipRider?: boolean;
  walkKeys?: WalkKeyOffset[];
}

export interface RidePositionConfig {
  version?: 2;
  preset: RideSeatPreset;
  offsetX: number;
  offsetY: number;
  layer: RideLayerMode;
  mirrorSides?: boolean;
  riderScale?: number;
  postureOverride?: RidePostureOverride;
  mountScale?: number;
  seatShadow?: SeatShadowConfig;
  status?: RideCalibrationStatus;
  tags?: string[];
  updatedAt?: number;
  dirOverrides?: Partial<Record<RideDirKey, RideDirAdjustment>>;
}

export const DEFAULT_RIDE_POSITION: RidePositionConfig = {
  preset: 'auto',
  offsetX: 0,
  offsetY: 0,
  layer: 'auto',
  mirrorSides: true,
};

const STORAGE_KEY = 'zulfan_player_appearance_v1';

interface StoredPlayerAppearance {
  playerScale: number;
  globalRidePosition: RidePositionConfig;
  mountRidePositions: Record<string, RidePositionConfig>;
  favoriteMountIds?: string[];
}

interface PersistedStoragePayload extends Partial<StoredPlayerAppearance> {
  removedCanonicalMountIds?: string[];
}

const VALID_PRESETS = new Set<RideSeatPreset>(['auto', 'left', 'center', 'right', 'back']);
const VALID_LAYERS = new Set<RideLayerMode>(['auto', 'front', 'back']);
const VALID_POSTURES = new Set<RidePostureOverride>(['saddle', 'shoulder', 'pillion', 'aura-platform']);
const DIR_KEYS: readonly RideDirKey[] = ALL_RIDE_DIRS;

/** Maps any 8-way RideDirKey to its base 4-way cardinal direction. */
export function rideDirToCardinal(dir: RideDirKey): RideCardinalDir {
  if (dir === 'ne' || dir === 'se') return 'right';
  if (dir === 'nw' || dir === 'sw') return 'left';
  return dir;
}

/** Returns the horizontally mirrored direction (`left↔right`, `nw↔ne`, `sw↔se`), or null for N/S. */
export function getMirroredRideDir(dir: RideDirKey): RideDirKey | null {
  if (dir === 'left') return 'right';
  if (dir === 'right') return 'left';
  if (dir === 'nw') return 'ne';
  if (dir === 'ne') return 'nw';
  if (dir === 'sw') return 'se';
  if (dir === 'se') return 'sw';
  return null;
}

function clampScale(value: number): number {
  if (!Number.isFinite(value)) return PLAYER_SCALE_DEFAULT;
  const clamped = Math.max(PLAYER_SCALE_MIN, Math.min(PLAYER_SCALE_MAX, value));
  return Math.round(clamped * 100) / 100;
}

function clampMountScale(value: number): number {
  if (!Number.isFinite(value)) return MOUNT_SCALE_DEFAULT;
  const clamped = Math.max(MOUNT_SCALE_MIN, Math.min(MOUNT_SCALE_MAX, value));
  return Math.round(clamped * 100) / 100;
}

function clampWalkDelta(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(WALK_KEY_MIN, Math.min(WALK_KEY_MAX, Math.round(value)));
}

function sanitizeWalkKeys(raw?: unknown): WalkKeyOffset[] | undefined {
  if (!Array.isArray(raw) || raw.length === 0) return undefined;
  const out = raw.slice(0, 4).map((item) => {
    const obj = item && typeof item === 'object' ? (item as Partial<WalkKeyOffset>) : {};
    return {
      dx: clampWalkDelta(obj.dx ?? 0),
      dy: clampWalkDelta(obj.dy ?? 0),
    };
  });
  while (out.length < 4) out.push({ dx: 0, dy: 0 });
  if (out.every((k) => k.dx === 0 && k.dy === 0)) return undefined;
  return out;
}

function sanitizeSeatShadow(raw?: unknown): SeatShadowConfig | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Partial<SeatShadowConfig>;
  const rx = Number.isFinite(obj.rx) ? Math.max(2, Math.min(14, Math.round(Number(obj.rx) * 10) / 10)) : 5;
  const ry = Number.isFinite(obj.ry) ? Math.max(1, Math.min(8, Math.round(Number(obj.ry) * 10) / 10)) : 2.1;
  return {
    rx,
    ry,
    visible: obj.visible !== false,
  };
}

function clampOffset(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(RIDE_OFFSET_MIN, Math.min(RIDE_OFFSET_MAX, Math.round(value)));
}

function sanitizeDirOverrides(
  raw?: Partial<Record<RideDirKey, Partial<RideDirAdjustment> | null>> | null
): Partial<Record<RideDirKey, RideDirAdjustment>> | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const out: Partial<Record<RideDirKey, RideDirAdjustment>> = {};
  let hasAny = false;
  for (const key of DIR_KEYS) {
    const entry = raw[key];
    if (!entry || typeof entry !== 'object') continue;
    const layer =
      entry.layer && VALID_LAYERS.has(entry.layer) ? entry.layer : undefined;
    const walkKeys = sanitizeWalkKeys(entry.walkKeys);
    const hasDirScale = typeof entry.riderScale === 'number' && Number.isFinite(entry.riderScale);
    out[key] = {
      offsetX: clampOffset(entry.offsetX ?? 0),
      offsetY: clampOffset(entry.offsetY ?? 0),
      ...(layer ? { layer } : {}),
      ...(hasDirScale ? { riderScale: clampScale(entry.riderScale as number) } : {}),
      ...(entry.flipRider ? { flipRider: true } : {}),
      ...(walkKeys ? { walkKeys } : {}),
    };
    hasAny = true;
  }
  return hasAny ? out : undefined;
}

function sanitizeTags(raw?: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const cleaned = raw
    .map((t) => String(t || '').trim().toLowerCase().slice(0, 24))
    .filter(Boolean);
  return cleaned.length > 0 ? Array.from(new Set(cleaned)).slice(0, 8) : undefined;
}

function sanitizeRidePosition(
  raw?: Partial<RidePositionConfig> | null,
  allowMountExtras = true
): RidePositionConfig {
  const preset = raw?.preset && VALID_PRESETS.has(raw.preset) ? raw.preset : 'auto';
  const layer = raw?.layer && VALID_LAYERS.has(raw.layer) ? raw.layer : 'auto';
  const dirOverrides = sanitizeDirOverrides(raw?.dirOverrides);
  const hasScale =
    allowMountExtras && typeof raw?.riderScale === 'number' && Number.isFinite(raw.riderScale);
  const hasMountScale =
    allowMountExtras && typeof raw?.mountScale === 'number' && Number.isFinite(raw.mountScale);
  const postureOverride =
    allowMountExtras && raw?.postureOverride && VALID_POSTURES.has(raw.postureOverride)
      ? raw.postureOverride
      : undefined;
  const seatShadow = allowMountExtras ? sanitizeSeatShadow(raw?.seatShadow) : undefined;
  const status =
    allowMountExtras && (raw?.status === 'verified' || raw?.status === 'draft')
      ? raw.status
      : undefined;
  const tags = allowMountExtras ? sanitizeTags(raw?.tags) : undefined;
  const updatedAt =
    allowMountExtras && typeof raw?.updatedAt === 'number' && Number.isFinite(raw.updatedAt)
      ? raw.updatedAt
      : undefined;

  return {
    ...(allowMountExtras ? { version: 2 as const } : {}),
    preset,
    offsetX: clampOffset(raw?.offsetX ?? 0),
    offsetY: clampOffset(raw?.offsetY ?? 0),
    layer,
    mirrorSides: raw?.mirrorSides !== false,
    ...(hasScale ? { riderScale: clampScale(raw!.riderScale as number) } : {}),
    ...(postureOverride ? { postureOverride } : {}),
    ...(hasMountScale ? { mountScale: clampMountScale(raw!.mountScale as number) } : {}),
    ...(seatShadow ? { seatShadow } : {}),
    ...(status ? { status } : {}),
    ...(tags ? { tags } : {}),
    ...(updatedAt ? { updatedAt } : {}),
    ...(dirOverrides ? { dirOverrides } : {}),
  };
}

function sameWalkKeys(a?: WalkKeyOffset[], b?: WalkKeyOffset[]): boolean {
  const wa = sanitizeWalkKeys(a);
  const wb = sanitizeWalkKeys(b);
  if (!wa && !wb) return true;
  if (!wa || !wb || wa.length !== wb.length) return false;
  for (let i = 0; i < wa.length; i++) {
    if (wa[i].dx !== wb[i].dx || wa[i].dy !== wb[i].dy) return false;
  }
  return true;
}

function sameDirOverrides(
  a?: Partial<Record<RideDirKey, RideDirAdjustment>>,
  b?: Partial<Record<RideDirKey, RideDirAdjustment>>
): boolean {
  for (const key of DIR_KEYS) {
    const da = a?.[key];
    const db = b?.[key];
    if (!da && !db) continue;
    if (!da || !db) return false;
    if (
      da.offsetX !== db.offsetX ||
      da.offsetY !== db.offsetY ||
      (da.layer ?? 'auto') !== (db.layer ?? 'auto') ||
      da.riderScale !== db.riderScale ||
      Boolean(da.flipRider) !== Boolean(db.flipRider) ||
      !sameWalkKeys(da.walkKeys, db.walkKeys)
    ) {
      return false;
    }
  }
  return true;
}

function sameSeatShadow(a?: SeatShadowConfig, b?: SeatShadowConfig): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return a.rx === b.rx && a.ry === b.ry && a.visible === b.visible;
}

function sameRidePosition(a: RidePositionConfig, b: RidePositionConfig): boolean {
  return (
    a.preset === b.preset &&
    a.offsetX === b.offsetX &&
    a.offsetY === b.offsetY &&
    a.layer === b.layer &&
    (a.mirrorSides !== false) === (b.mirrorSides !== false) &&
    a.riderScale === b.riderScale &&
    a.postureOverride === b.postureOverride &&
    a.mountScale === b.mountScale &&
    sameSeatShadow(a.seatShadow, b.seatShadow) &&
    (a.status ?? 'draft') === (b.status ?? 'draft') &&
    sameDirOverrides(a.dirOverrides, b.dirOverrides)
  );
}

function cloneRidePosition(src: RidePositionConfig): RidePositionConfig {
  const dirOverrides = sanitizeDirOverrides(src.dirOverrides);
  const tags = src.tags ? [...src.tags] : undefined;
  return {
    ...(src.version === 2 ? { version: 2 as const } : {}),
    preset: src.preset,
    offsetX: src.offsetX,
    offsetY: src.offsetY,
    layer: src.layer,
    mirrorSides: src.mirrorSides !== false,
    ...(src.riderScale !== undefined ? { riderScale: src.riderScale } : {}),
    ...(src.postureOverride ? { postureOverride: src.postureOverride } : {}),
    ...(src.mountScale !== undefined ? { mountScale: src.mountScale } : {}),
    ...(src.seatShadow ? { seatShadow: { ...src.seatShadow } } : {}),
    ...(src.status ? { status: src.status } : {}),
    ...(tags ? { tags } : {}),
    ...(src.updatedAt !== undefined ? { updatedAt: src.updatedAt } : {}),
    ...(dirOverrides ? { dirOverrides } : {}),
  };
}

function buildCanonicalSnapshot(): StoredPlayerAppearance {
  const raw = canonicalMountPresets as {
    playerScale?: number;
    globalRidePosition?: Partial<RidePositionConfig>;
    mounts?: Record<string, Partial<RidePositionConfig>>;
  } | null;

  const mounts: Record<string, RidePositionConfig> = {};
  if (raw?.mounts && typeof raw.mounts === 'object') {
    for (const [key, val] of Object.entries(raw.mounts)) {
      const id = key.trim().toLowerCase();
      if (id && val && typeof val === 'object') {
        mounts[id] = sanitizeRidePosition(val, true);
      }
    }
  }

  return {
    playerScale: clampScale(raw?.playerScale ?? PLAYER_SCALE_DEFAULT),
    globalRidePosition: sanitizeRidePosition(raw?.globalRidePosition, false),
    mountRidePositions: mounts,
    favoriteMountIds: [],
  };
}

let canonicalSnapshot: StoredPlayerAppearance = buildCanonicalSnapshot();
let cachedState: StoredPlayerAppearance | null = null;
const removedCanonicalMountIds = new Set<string>();

function cloneState(src: StoredPlayerAppearance): StoredPlayerAppearance {
  const mounts: Record<string, RidePositionConfig> = {};
  for (const key of Object.keys(src.mountRidePositions).sort()) {
    mounts[key] = cloneRidePosition(src.mountRidePositions[key]);
  }
  return {
    playerScale: src.playerScale,
    globalRidePosition: cloneRidePosition(src.globalRidePosition),
    mountRidePositions: mounts,
    favoriteMountIds: src.favoriteMountIds ? [...src.favoriteMountIds] : [],
  };
}

function loadState(): StoredPlayerAppearance {
  if (cachedState) return cachedState;
  const state = cloneState(canonicalSnapshot);
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedStoragePayload | null;
        if (parsed && typeof parsed === 'object') {
          if (Array.isArray(parsed.removedCanonicalMountIds)) {
            for (const rid of parsed.removedCanonicalMountIds) {
              const id = String(rid || '').trim().toLowerCase();
              if (id) {
                removedCanonicalMountIds.add(id);
                delete state.mountRidePositions[id];
              }
            }
          }
          if (parsed.playerScale !== undefined) {
            state.playerScale = clampScale(parsed.playerScale);
          }
          if (parsed.globalRidePosition) {
            state.globalRidePosition = sanitizeRidePosition(parsed.globalRidePosition, false);
          }
          if (parsed.mountRidePositions && typeof parsed.mountRidePositions === 'object') {
            for (const [key, val] of Object.entries(parsed.mountRidePositions)) {
              const id = key.trim().toLowerCase();
              if (id && val && typeof val === 'object') {
                removedCanonicalMountIds.delete(id);
                state.mountRidePositions[id] = sanitizeRidePosition(val, true);
              }
            }
          }
          if (Array.isArray(parsed.favoriteMountIds)) {
            state.favoriteMountIds = Array.from(
              new Set(
                parsed.favoriteMountIds
                  .map((fid) => String(fid || '').trim().toLowerCase())
                  .filter(Boolean)
              )
            );
          }
        }
      }
    } catch {
      // Ignore malformed storage entries
    }
  }
  cachedState = state;
  return state;
}

function persistStorage(state: StoredPlayerAppearance): void {
  if (typeof window !== 'undefined') {
    try {
      const payload: PersistedStoragePayload = {
        playerScale: state.playerScale,
        globalRidePosition: state.globalRidePosition,
        mountRidePositions: state.mountRidePositions,
        favoriteMountIds: state.favoriteMountIds ?? [],
        removedCanonicalMountIds: Array.from(removedCanonicalMountIds),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }
}

function saveAndEmit(state: StoredPlayerAppearance): void {
  cachedState = state;
  persistStorage(state);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('player:appearance-changed', {
        detail: {
          playerScale: state.playerScale,
          globalRidePosition: state.globalRidePosition,
        },
      })
    );
  }
}

/** Returns the active Hero overworld/walking scale factor (0.60 - 1.80, default 1.00). */
export function getPlayerScale(): number {
  return loadState().playerScale;
}

/** Updates and persists the Hero overworld scale factor and notifies active canvases. */
export function setPlayerScale(scale: number): number {
  const state = loadState();
  const next = clampScale(scale);
  state.playerScale = next;
  saveAndEmit(state);
  return next;
}

/** Resets Hero overworld scale back to 1.00. */
export function resetPlayerScale(): number {
  return setPlayerScale(PLAYER_SCALE_DEFAULT);
}

/** Returns the effective rider scale for a mount (uses per-mount `riderScale` if set, else global Hero scale). */
export function getEffectiveRiderScale(mountId?: string | null): number {
  const state = loadState();
  const id = mountId?.trim().toLowerCase();
  if (id && state.mountRidePositions[id]?.riderScale !== undefined) {
    return state.mountRidePositions[id].riderScale as number;
  }
  return state.playerScale;
}

/** Sets and persists a mount-specific rider scale without altering the Hero's walking scale. */
export function setMountRiderScale(scale: number, mountId: string): RidePositionConfig {
  return updateRidePosition({ riderScale: clampScale(scale) }, mountId);
}

/** Clears mount-specific rider scale override so it falls back to the Hero's walking scale. */
export function resetMountRiderScale(mountId: string): RidePositionConfig {
  const state = loadState();
  const id = mountId.trim().toLowerCase();
  const base = state.mountRidePositions[id] ?? state.globalRidePosition;
  const next = sanitizeRidePosition(base, false);
  return persistRideConfig(state, next, id);
}

/** Resolves the effective ride position override for the given mount ID (or global fallback). */
export function getEffectiveRidePosition(mountId?: string | null): RidePositionConfig {
  const state = loadState();
  const id = mountId?.trim().toLowerCase();
  if (id && state.mountRidePositions[id]) {
    return cloneRidePosition(state.mountRidePositions[id]);
  }
  return cloneRidePosition(state.globalRidePosition);
}

/** Returns true if a mount has a dedicated saved preset entry. */
export function hasCustomRidePosition(mountId?: string | null): boolean {
  const state = loadState();
  const id = mountId?.trim().toLowerCase();
  return Boolean(id && state.mountRidePositions[id]);
}

/** Resolves screen-space X/Y pixel offset, layer, per-dir scale, flip & walk keys for any 8-way direction. */
export function getResolvedDirAdjustment(
  config: RidePositionConfig,
  dir: RideDirKey
): {
  offsetX: number;
  offsetY: number;
  layer: RideLayerMode;
  riderScale?: number;
  flipRider: boolean;
  walkKeys?: WalkKeyOffset[];
  isCustom: boolean;
} {
  const override = config.dirOverrides?.[dir];
  if (override) {
    return {
      offsetX: override.offsetX,
      offsetY: override.offsetY,
      layer: override.layer ?? config.layer,
      riderScale: override.riderScale,
      flipRider: Boolean(override.flipRider),
      walkKeys: override.walkKeys ? override.walkKeys.map((k) => ({ ...k })) : undefined,
      isCustom: true,
    };
  }
  const cardinal = rideDirToCardinal(dir);
  if (cardinal !== dir && config.dirOverrides?.[cardinal]) {
    const c = config.dirOverrides[cardinal]!;
    return {
      offsetX: c.offsetX,
      offsetY: c.offsetY,
      layer: c.layer ?? config.layer,
      riderScale: c.riderScale,
      flipRider: Boolean(c.flipRider),
      walkKeys: c.walkKeys ? c.walkKeys.map((k) => ({ ...k })) : undefined,
      isCustom: false,
    };
  }
  return {
    offsetX: cardinal === 'up' || cardinal === 'left' ? -config.offsetX : config.offsetX,
    offsetY: config.offsetY,
    layer: config.layer,
    riderScale: undefined,
    flipRider: false,
    walkKeys: undefined,
    isCustom: false,
  };
}

/** Returns true if a mount is starred as a favorite. */
export function isMountFavorite(mountId: string): boolean {
  const id = mountId.trim().toLowerCase();
  return Boolean(id && loadState().favoriteMountIds?.includes(id));
}

/** Toggles favorite status for a mount without polluting saved preset configs. */
export function toggleMountFavorite(mountId: string): boolean {
  const state = loadState();
  const id = mountId.trim().toLowerCase();
  if (!id) return false;
  const list = new Set(state.favoriteMountIds ?? []);
  let active = false;
  if (list.has(id)) {
    list.delete(id);
    active = false;
  } else {
    list.add(id);
    active = true;
  }
  state.favoriteMountIds = Array.from(list).sort();
  saveAndEmit(state);
  return active;
}

/** Returns all starred favorite mount IDs. */
export function getFavoriteMountIds(): ReadonlySet<string> {
  return new Set(loadState().favoriteMountIds ?? []);
}

function persistRideConfig(
  state: StoredPlayerAppearance,
  next: RidePositionConfig,
  id?: string,
  forcePinMount = false
): RidePositionConfig {
  if (id) {
    const hasCustomExtras =
      next.riderScale !== undefined ||
      next.postureOverride !== undefined ||
      next.mountScale !== undefined ||
      next.seatShadow !== undefined ||
      next.status === 'verified' ||
      Boolean(next.tags?.length);
    if (!forcePinMount && !hasCustomExtras && sameRidePosition(next, state.globalRidePosition)) {
      delete state.mountRidePositions[id];
      if (canonicalSnapshot.mountRidePositions[id]) {
        removedCanonicalMountIds.add(id);
      }
    } else {
      removedCanonicalMountIds.delete(id);
      next.version = 2;
      next.updatedAt = Date.now();
      state.mountRidePositions[id] = next;
    }
  } else {
    state.globalRidePosition = sanitizeRidePosition(next, false);
  }
  saveAndEmit(state);
  return cloneRidePosition(next);
}

/** Updates ride position settings either for a specific mount or globally, then emits live sync. */
export function updateRidePosition(
  patch: Partial<RidePositionConfig>,
  mountId?: string | null
): RidePositionConfig {
  const state = loadState();
  const id = mountId?.trim().toLowerCase();
  const base = id ? state.mountRidePositions[id] ?? state.globalRidePosition : state.globalRidePosition;
  const presetChanged = patch.preset !== undefined && patch.preset !== base.preset;
  const next = sanitizeRidePosition(
    {
      ...base,
      ...(presetChanged ? { offsetX: 0, offsetY: 0, dirOverrides: undefined } : {}),
      ...patch,
    },
    Boolean(id)
  );

  return persistRideConfig(state, next, id);
}

/** Updates X/Y offset, layer, per-dir scale, flip, or walk keyframes for one facing direction (with automatic L↔R mirroring). */
export function updateRideDirAdjustment(
  dir: RideDirKey,
  patch: Partial<RideDirAdjustment>,
  mountId?: string | null
): RidePositionConfig {
  const state = loadState();
  const id = mountId?.trim().toLowerCase();
  const base = id ? state.mountRidePositions[id] ?? state.globalRidePosition : state.globalRidePosition;
  const resolved = getResolvedDirAdjustment(base, dir);

  const nextLayer =
    patch.layer !== undefined
      ? VALID_LAYERS.has(patch.layer)
        ? patch.layer
        : resolved.layer
      : resolved.layer;

  const nextWalkKeys =
    patch.walkKeys !== undefined
      ? sanitizeWalkKeys(patch.walkKeys)
      : resolved.walkKeys;

  const nextScale =
    patch.riderScale !== undefined
      ? Number.isFinite(patch.riderScale)
        ? clampScale(patch.riderScale)
        : undefined
      : resolved.riderScale;

  const nextFlip =
    patch.flipRider !== undefined ? Boolean(patch.flipRider) : resolved.flipRider;

  const updated: RideDirAdjustment = {
    offsetX: clampOffset(patch.offsetX ?? resolved.offsetX),
    offsetY: clampOffset(patch.offsetY ?? resolved.offsetY),
    layer: nextLayer,
    ...(nextScale !== undefined ? { riderScale: nextScale } : {}),
    ...(nextFlip ? { flipRider: true } : {}),
    ...(nextWalkKeys ? { walkKeys: nextWalkKeys } : {}),
  };

  const nextOverrides: Partial<Record<RideDirKey, RideDirAdjustment>> = {
    ...(base.dirOverrides ?? {}),
    [dir]: updated,
  };

  const mirrorDir = base.mirrorSides !== false ? getMirroredRideDir(dir) : null;
  if (mirrorDir) {
    nextOverrides[mirrorDir] = {
      offsetX: -updated.offsetX,
      offsetY: updated.offsetY,
      layer: updated.layer,
      ...(updated.riderScale !== undefined ? { riderScale: updated.riderScale } : {}),
      ...(updated.flipRider ? { flipRider: true } : {}),
      ...(updated.walkKeys
        ? { walkKeys: updated.walkKeys.map((k) => ({ dx: -k.dx, dy: k.dy })) }
        : {}),
    };
  }

  const next = sanitizeRidePosition(
    {
      ...base,
      dirOverrides: nextOverrides,
    },
    Boolean(id)
  );

  return persistRideConfig(state, next, id);
}

/** Increments screen-space X/Y ride pixel offset for a specific facing direction. */
export function nudgeRideDirPosition(
  dir: RideDirKey,
  dx: number,
  dy: number,
  mountId?: string | null
): RidePositionConfig {
  const cur = getResolvedDirAdjustment(getEffectiveRidePosition(mountId), dir);
  return updateRideDirAdjustment(
    dir,
    {
      offsetX: clampOffset(cur.offsetX + dx),
      offsetY: clampOffset(cur.offsetY + dy),
    },
    mountId
  );
}

/** Resets either a custom directional override (if set for `dir`) or the entire mount/global ride config. */
export function resetRideDirPosition(
  dir: RideDirKey,
  mountId?: string | null
): { config: RidePositionConfig; resetScope: 'dir' | 'mount' } {
  const state = loadState();
  const id = mountId?.trim().toLowerCase();
  const base = id ? state.mountRidePositions[id] ?? state.globalRidePosition : state.globalRidePosition;
  const opp = getMirroredRideDir(dir);
  const hasDirOverride = Boolean(
    base.dirOverrides?.[dir] || (base.mirrorSides !== false && opp && base.dirOverrides?.[opp])
  );

  if (hasDirOverride && base.dirOverrides) {
    const nextOverrides: Partial<Record<RideDirKey, RideDirAdjustment>> = { ...base.dirOverrides };
    delete nextOverrides[dir];
    if (base.mirrorSides !== false && opp) {
      delete nextOverrides[opp];
    }
    const cleaned = sanitizeDirOverrides(nextOverrides);
    const next = sanitizeRidePosition(
      {
        ...base,
        dirOverrides: cleaned,
      },
      Boolean(id)
    );
    return {
      config: persistRideConfig(state, next, id),
      resetScope: 'dir',
    };
  }

  return {
    config: resetRidePosition(mountId),
    resetScope: 'mount',
  };
}

/** Increments X/Y ride pixel offset for the active mount (or global fallback). */
export function nudgeRidePosition(
  dx: number,
  dy: number,
  mountId?: string | null
): RidePositionConfig {
  const cur = getEffectiveRidePosition(mountId);
  return updateRidePosition(
    {
      offsetX: clampOffset(cur.offsetX + dx),
      offsetY: clampOffset(cur.offsetY + dy),
    },
    mountId
  );
}

/** Clears the ride position override for the given mount or resets global ride defaults. */
export function resetRidePosition(mountId?: string | null): RidePositionConfig {
  const state = loadState();
  const id = mountId?.trim().toLowerCase();
  if (id) {
    delete state.mountRidePositions[id];
    if (canonicalSnapshot.mountRidePositions[id]) {
      removedCanonicalMountIds.add(id);
    }
    saveAndEmit(state);
    return cloneRidePosition(state.globalRidePosition);
  }
  state.globalRidePosition = { ...DEFAULT_RIDE_POSITION };
  saveAndEmit(state);
  return { ...DEFAULT_RIDE_POSITION };
}

/** Explicitly captures and pins the active mount's seat, direction offsets, and rider scale as a named preset. */
export function saveMountPresetSnapshot(mountId: string): RidePositionConfig {
  const state = loadState();
  const id = mountId.trim().toLowerCase();
  const current = state.mountRidePositions[id] ?? state.globalRidePosition;
  const pinned = sanitizeRidePosition(
    {
      ...current,
      riderScale: getEffectiveRiderScale(id),
    },
    true
  );
  return persistRideConfig(state, pinned, id, true);
}

/** Clones an existing saved preset from `sourceMountId` onto `targetMountId`. */
export function applySavedMountPresetTo(
  sourceMountId: string,
  targetMountId: string
): RidePositionConfig | null {
  const state = loadState();
  const srcId = sourceMountId.trim().toLowerCase();
  const tgtId = targetMountId.trim().toLowerCase();
  const source = state.mountRidePositions[srcId];
  if (!source || !tgtId) return null;
  const cloned = cloneRidePosition(source);
  return persistRideConfig(state, cloned, tgtId, true);
}

/** Returns all saved per-mount presets sorted alphabetically by mount ID. */
export function getSavedMountPresetEntries(): Array<{ mountId: string; config: RidePositionConfig }> {
  const state = loadState();
  return Object.keys(state.mountRidePositions)
    .sort()
    .map((mountId) => ({
      mountId,
      config: cloneRidePosition(state.mountRidePositions[mountId]),
    }));
}

/** Exports the full canonical-compatible v2 presets payload for project JSON persistence or clipboard export. */
export function exportMountPresetsPayload(): {
  version: number;
  playerScale: number;
  globalRidePosition: RidePositionConfig;
  mounts: Record<string, RidePositionConfig>;
} {
  const state = cloneState(loadState());
  return {
    version: 2,
    playerScale: state.playerScale,
    globalRidePosition: state.globalRidePosition,
    mounts: state.mountRidePositions,
  };
}

/** Returns the canonical baseline preset for a mount from `mountRidePresets.json`, if present. */
export function getCanonicalMountPresetSnapshot(mountId: string): RidePositionConfig | null {
  const id = mountId.trim().toLowerCase();
  const snap = canonicalSnapshot.mountRidePositions[id];
  return snap ? cloneRidePosition(snap) : null;
}

export interface MountPresetDiff {
  mountId: string;
  kind: 'added' | 'modified' | 'removed';
  before: RidePositionConfig | null;
  after: RidePositionConfig | null;
}

/** Lists all mounts added, modified, or deleted relative to `src/data/mountRidePresets.json`. */
export function getChangedMountDiffs(): MountPresetDiff[] {
  const cur = loadState();
  const keys = Array.from(
    new Set([...Object.keys(canonicalSnapshot.mountRidePositions), ...Object.keys(cur.mountRidePositions)])
  ).sort();
  const diffs: MountPresetDiff[] = [];
  for (const mountId of keys) {
    const before = canonicalSnapshot.mountRidePositions[mountId] ?? null;
    const after = cur.mountRidePositions[mountId] ?? null;
    if (!before && after) {
      diffs.push({ mountId, kind: 'added', before: null, after: cloneRidePosition(after) });
    } else if (before && !after) {
      diffs.push({ mountId, kind: 'removed', before: cloneRidePosition(before), after: null });
    } else if (before && after && !sameRidePosition(before, after)) {
      diffs.push({
        mountId,
        kind: 'modified',
        before: cloneRidePosition(before),
        after: cloneRidePosition(after),
      });
    }
  }
  return diffs;
}

/** Reverts a single mount preset back to its saved canonical snapshot. */
export function revertMountToCanonical(mountId: string): void {
  const id = mountId.trim().toLowerCase();
  if (!id) return;
  const before = canonicalSnapshot.mountRidePositions[id] ?? null;
  restoreMountPresetSnapshot(id, before ? cloneRidePosition(before) : null);
}

/** Returns true when in-memory/localStorage presets differ from `src/data/mountRidePresets.json`. */
export function hasUnsavedMountPresetChanges(): boolean {
  const cur = loadState();
  if (cur.playerScale !== canonicalSnapshot.playerScale) return true;
  if (!sameRidePosition(cur.globalRidePosition, canonicalSnapshot.globalRidePosition)) return true;
  const curKeys = Object.keys(cur.mountRidePositions).sort();
  const canKeys = Object.keys(canonicalSnapshot.mountRidePositions).sort();
  if (curKeys.length !== canKeys.length) return true;
  for (let i = 0; i < curKeys.length; i++) {
    const k = curKeys[i];
    if (k !== canKeys[i]) return true;
    if (!sameRidePosition(cur.mountRidePositions[k], canonicalSnapshot.mountRidePositions[k])) {
      return true;
    }
  }
  return false;
}

/** Syncs the canonical baseline after `POST /api/dev/save-mount-presets` succeeds. */
export function markMountPresetsSaved(): void {
  canonicalSnapshot = cloneState(loadState());
  removedCanonicalMountIds.clear();
  saveAndEmit(loadState());
}

/** Restores an earlier mount preset snapshot (or removes it when `snapshot === null`) for Undo. */
export function restoreMountPresetSnapshot(
  mountId: string,
  snapshot: RidePositionConfig | null
): void {
  const id = mountId.trim().toLowerCase();
  if (!id) return;
  if (!snapshot) {
    resetRidePosition(id);
    return;
  }
  const state = loadState();
  const sanitized = sanitizeRidePosition(snapshot, true);
  persistRideConfig(state, sanitized, id, true);
}

/** Imports and sanitizes a JSON presets payload into the active appearance store. */
export function importMountPresetsPayload(rawJson: string): {
  ok: boolean;
  count: number;
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawJson) as {
      playerScale?: unknown;
      globalRidePosition?: Partial<RidePositionConfig>;
      mounts?: Record<string, Partial<RidePositionConfig>>;
    } | null;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, count: 0, error: 'Invalid JSON object.' };
    }

    const state = loadState();
    if (typeof parsed.playerScale === 'number' && Number.isFinite(parsed.playerScale)) {
      state.playerScale = clampScale(parsed.playerScale);
    }
    if (parsed.globalRidePosition && typeof parsed.globalRidePosition === 'object') {
      state.globalRidePosition = sanitizeRidePosition(parsed.globalRidePosition, false);
    }

    let importedCount = 0;
    if (parsed.mounts && typeof parsed.mounts === 'object') {
      for (const [rawKey, val] of Object.entries(parsed.mounts)) {
        const cleanId = String(rawKey || '').trim().toLowerCase();
        if (!/^[a-z0-9_-]{1,64}$/.test(cleanId) || !val || typeof val !== 'object') continue;
        removedCanonicalMountIds.delete(cleanId);
        state.mountRidePositions[cleanId] = sanitizeRidePosition(val, true);
        importedCount++;
      }
    }

    saveAndEmit(state);
    return { ok: true, count: importedCount };
  } catch (err) {
    return { ok: false, count: 0, error: err instanceof Error ? err.message : 'Invalid JSON syntax.' };
  }
}
