import type { Dir } from '../types';

export const PLAYER_LAST_POS_STORAGE_KEY = 'town:player_last_pos_v1';

export interface SavedPlayerPosition {
  x: number;
  y: number;
  dir: Dir;
  riding?: boolean;
  followerId?: string | null;
  updatedAt: number;
}

const VALID_DIRS: ReadonlySet<string> = new Set(['up', 'down', 'left', 'right']);

export function sanitizeSavedPlayerPosition(
  raw: unknown,
  maxCols: number,
  maxRows: number
): SavedPlayerPosition | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const x = typeof obj.x === 'number' && Number.isFinite(obj.x) ? Math.round(obj.x) : NaN;
  const y = typeof obj.y === 'number' && Number.isFinite(obj.y) ? Math.round(obj.y) : NaN;
  if (Number.isNaN(x) || Number.isNaN(y)) return null;
  if (maxCols <= 0 || maxRows <= 0) return null;
  if (x < 0 || x >= maxCols || y < 0 || y >= maxRows) return null;

  const dirRaw = typeof obj.dir === 'string' ? obj.dir : '';
  if (!VALID_DIRS.has(dirRaw)) return null;

  const out: SavedPlayerPosition = {
    x,
    y,
    dir: dirRaw as Dir,
    updatedAt:
      typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt) ? obj.updatedAt : Date.now(),
  };
  if (typeof obj.riding === 'boolean') out.riding = obj.riding;
  if (obj.followerId === null || typeof obj.followerId === 'string') {
    out.followerId = obj.followerId;
  }
  return out;
}

/**
 * Inside interior rooms, restore saved position only on browser refresh or direct URL open
 * (`prevActivePlace` empty, null, or equal to `currentPlace`). When walking in from Town
 * or another world, spawn cleanly at the entrance mat.
 */
export function shouldRestoreInteriorPosition(
  prevActivePlace: string | null | undefined,
  currentPlace: string
): boolean {
  const cleanPrev = (prevActivePlace || '').trim().toLowerCase();
  const cleanCurr = (currentPlace || '').trim().toLowerCase();
  if (!cleanPrev) return true;
  if (cleanPrev === cleanCurr) return true;
  // Treat route aliases like /about <-> home or /shop <-> mart as same place on refresh
  if ((cleanPrev === 'about' || cleanPrev === 'home') && (cleanCurr === 'about' || cleanCurr === 'home')) {
    return true;
  }
  if ((cleanPrev === 'shop' || cleanPrev === 'mart') && (cleanCurr === 'shop' || cleanCurr === 'mart')) {
    return true;
  }
  if ((cleanPrev === 'office' || cleanPrev === 'tower') && (cleanCurr === 'office' || cleanCurr === 'tower')) {
    return true;
  }
  return false;
}

function readAllSavedPositions(): Record<string, unknown> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PLAYER_LAST_POS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function loadSavedPlayerPosition(
  sceneKey: string,
  maxCols: number,
  maxRows: number
): SavedPlayerPosition | null {
  if (!sceneKey || typeof window === 'undefined') return null;
  const all = readAllSavedPositions();
  return sanitizeSavedPlayerPosition(all[sceneKey], maxCols, maxRows);
}

export function savePlayerPosition(
  sceneKey: string,
  pos: Omit<SavedPlayerPosition, 'updatedAt'>
): void {
  if (!sceneKey || typeof window === 'undefined') return;
  try {
    const all = readAllSavedPositions();
    all[sceneKey] = {
      x: Math.round(pos.x),
      y: Math.round(pos.y),
      dir: pos.dir,
      ...(typeof pos.riding === 'boolean' ? { riding: pos.riding } : {}),
      ...(pos.followerId !== undefined ? { followerId: pos.followerId } : {}),
      updatedAt: Date.now(),
    };
    window.localStorage.setItem(PLAYER_LAST_POS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore storage quota errors
  }
}

export function clearSavedPlayerPosition(sceneKey?: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (!sceneKey) {
      window.localStorage.removeItem(PLAYER_LAST_POS_STORAGE_KEY);
      return;
    }
    const all = readAllSavedPositions();
    delete all[sceneKey];
    window.localStorage.setItem(PLAYER_LAST_POS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore storage errors
  }
}
