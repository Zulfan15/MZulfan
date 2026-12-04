/**
 * HistoryManager 2.0
 * Generic, framework-free Undo/Redo timeline with:
 *  - Descriptive labeled entries & UI focus coordinates
 *  - Temporal action coalescing (e.g. rapid arrow-key nudges, live sliders)
 *  - Isolated per-world history stacks (preserved when switching scenes)
 *  - Direct timeline jump support (revert/restore multiple steps atomically)
 *  - Optional quota-safe sessionStorage persistence across page reloads
 */

export interface HistoryFocusTarget {
  x: number;
  y: number;
}

export interface HistoryTxMeta {
  label: string;
  icon?: string;
  selectionBefore?: string[];
  selectionAfter?: string[];
  focus?: HistoryFocusTarget;
  coalesceKey?: string;
  coalesceWindowMs?: number;
}

export interface HistoryEntry<TSnapshot> {
  id: string;
  label: string;
  icon: string;
  timestamp: number;
  timeStr: string;
  world: string;
  before: TSnapshot;
  after: TSnapshot;
  selectionBefore: string[];
  selectionAfter: string[];
  focus?: HistoryFocusTarget;
  coalesceKey?: string;
}

export interface WorldHistoryState<TSnapshot> {
  undoStack: HistoryEntry<TSnapshot>[];
  redoStack: HistoryEntry<TSnapshot>[];
}

export interface HistoryApplyResult<TSnapshot> {
  snapshot: TSnapshot;
  selection: string[];
  entry: HistoryEntry<TSnapshot>;
  stepsMoved: number;
}

export interface HistoryTimelineSummary<TSnapshot> {
  world: string;
  undoEntries: readonly HistoryEntry<TSnapshot>[];
  redoEntries: readonly HistoryEntry<TSnapshot>[];
  undoCount: number;
  redoCount: number;
}

export interface HistoryManagerOptions<TSnapshot> {
  maxEntries?: number;
  maxPersistedUndo?: number;
  maxPersistedRedo?: number;
  defaultCoalesceWindowMs?: number;
  storageKeyPrefix?: string;
  cloneSnapshot?: (snap: TSnapshot) => TSnapshot;
  areEqual?: (a: TSnapshot, b: TSnapshot) => boolean;
}

function defaultTimeLabel(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '--:--:--';
  }
}

function defaultClone<T>(val: T): T {
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(val);
    } catch {
      // Fallback to JSON clone
    }
  }
  return JSON.parse(JSON.stringify(val)) as T;
}

export class HistoryManager<TSnapshot> {
  private worlds = new Map<string, WorldHistoryState<TSnapshot>>();
  private activeWorld = 'town';
  private seq = 0;

  private readonly maxEntries: number;
  private readonly maxPersistedUndo: number;
  private readonly maxPersistedRedo: number;
  private readonly defaultCoalesceWindowMs: number;
  private readonly storageKeyPrefix: string;
  private readonly cloneSnapshot: (snap: TSnapshot) => TSnapshot;
  private readonly areEqual?: (a: TSnapshot, b: TSnapshot) => boolean;

  constructor(options: HistoryManagerOptions<TSnapshot> = {}) {
    this.maxEntries = Math.max(1, options.maxEntries ?? 150);
    this.maxPersistedUndo = Math.max(5, options.maxPersistedUndo ?? 40);
    this.maxPersistedRedo = Math.max(0, options.maxPersistedRedo ?? 10);
    this.defaultCoalesceWindowMs = Math.max(100, options.defaultCoalesceWindowMs ?? 600);
    this.storageKeyPrefix = options.storageKeyPrefix ?? 'town:editor_history_v2:';
    this.cloneSnapshot = options.cloneSnapshot ?? defaultClone;
    this.areEqual = options.areEqual;
  }

  public getActiveWorld(): string {
    return this.activeWorld;
  }

  public setActiveWorld(world: string): void {
    this.activeWorld = world;
    this.ensureWorld(world);
  }

  private ensureWorld(world: string): WorldHistoryState<TSnapshot> {
    let state = this.worlds.get(world);
    if (!state) {
      state = this.hydrateWorld(world) ?? { undoStack: [], redoStack: [] };
      this.worlds.set(world, state);
    }
    return state;
  }

  private storageKey(world: string): string {
    return `${this.storageKeyPrefix}${world}`;
  }

  private hydrateWorld(world: string): WorldHistoryState<TSnapshot> | null {
    if (typeof window === 'undefined' || typeof sessionStorage === 'undefined') {
      return null;
    }
    try {
      const raw = sessionStorage.getItem(this.storageKey(world));
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<WorldHistoryState<TSnapshot>>;
      const undoStack = Array.isArray(parsed.undoStack) ? parsed.undoStack : [];
      const redoStack = Array.isArray(parsed.redoStack) ? parsed.redoStack : [];
      return {
        undoStack: undoStack.slice(-this.maxEntries),
        redoStack: redoStack.slice(-this.maxEntries),
      };
    } catch {
      return null;
    }
  }

  private persistWorld(world: string, state: WorldHistoryState<TSnapshot>): void {
    if (typeof window === 'undefined' || typeof sessionStorage === 'undefined') {
      return;
    }
    const key = this.storageKey(world);
    let undoLimit = this.maxPersistedUndo;
    let redoLimit = this.maxPersistedRedo;

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const payload: WorldHistoryState<TSnapshot> = {
          undoStack: state.undoStack.slice(-undoLimit),
          redoStack: state.redoStack.slice(-redoLimit),
        };
        sessionStorage.setItem(key, JSON.stringify(payload));
        return;
      } catch {
        // Trim oldest persisted entries on QuotaExceededError
        undoLimit = Math.max(4, Math.floor(undoLimit / 2));
        redoLimit = Math.max(0, Math.floor(redoLimit / 2));
      }
    }
    try {
      sessionStorage.removeItem(key);
    } catch {
      // Ignore storage failures
    }
  }

  public record(
    before: TSnapshot,
    after: TSnapshot,
    meta: HistoryTxMeta,
    world = this.activeWorld
  ): HistoryEntry<TSnapshot> | null {
    if (this.areEqual && this.areEqual(before, after)) {
      return null;
    }

    const state = this.ensureWorld(world);
    const now = Date.now();
    const selBefore = [...(meta.selectionBefore ?? [])];
    const selAfter = [...(meta.selectionAfter ?? selBefore)];
    const clonedAfter = this.cloneSnapshot(after);
    const icon = meta.icon || '✏️';

    if (meta.coalesceKey && state.redoStack.length === 0 && state.undoStack.length > 0) {
      const top = state.undoStack[state.undoStack.length - 1];
      const windowMs = meta.coalesceWindowMs ?? this.defaultCoalesceWindowMs;
      if (top.coalesceKey === meta.coalesceKey && now - top.timestamp <= windowMs) {
        top.after = clonedAfter;
        top.selectionAfter = selAfter;
        top.timestamp = now;
        top.timeStr = defaultTimeLabel(now);
        top.label = meta.label || top.label;
        top.icon = icon;
        if (meta.focus) top.focus = { ...meta.focus };
        this.persistWorld(world, state);
        return top;
      }
    }

    const entry: HistoryEntry<TSnapshot> = {
      id: `hx_${now.toString(36)}_${++this.seq}`,
      label: meta.label,
      icon,
      timestamp: now,
      timeStr: defaultTimeLabel(now),
      world,
      before: this.cloneSnapshot(before),
      after: clonedAfter,
      selectionBefore: selBefore,
      selectionAfter: selAfter,
      ...(meta.focus ? { focus: { ...meta.focus } } : {}),
      ...(meta.coalesceKey ? { coalesceKey: meta.coalesceKey } : {}),
    };

    state.undoStack.push(entry);
    if (state.undoStack.length > this.maxEntries) {
      state.undoStack.shift();
    }
    state.redoStack = [];
    this.persistWorld(world, state);
    return entry;
  }

  public canUndo(world = this.activeWorld): boolean {
    return this.ensureWorld(world).undoStack.length > 0;
  }

  public canRedo(world = this.activeWorld): boolean {
    return this.ensureWorld(world).redoStack.length > 0;
  }

  public peekUndo(world = this.activeWorld): HistoryEntry<TSnapshot> | null {
    const stack = this.ensureWorld(world).undoStack;
    return stack.length > 0 ? stack[stack.length - 1] : null;
  }

  public peekRedo(world = this.activeWorld): HistoryEntry<TSnapshot> | null {
    const stack = this.ensureWorld(world).redoStack;
    return stack.length > 0 ? stack[stack.length - 1] : null;
  }

  public getTimeline(world = this.activeWorld): HistoryTimelineSummary<TSnapshot> {
    const state = this.ensureWorld(world);
    return {
      world,
      undoEntries: state.undoStack,
      redoEntries: state.redoStack,
      undoCount: state.undoStack.length,
      redoCount: state.redoStack.length,
    };
  }

  public undo(world = this.activeWorld): HistoryApplyResult<TSnapshot> | null {
    const state = this.ensureWorld(world);
    if (state.undoStack.length === 0) return null;
    const entry = state.undoStack.pop()!;
    state.redoStack.push(entry);
    this.persistWorld(world, state);
    return {
      snapshot: this.cloneSnapshot(entry.before),
      selection: [...entry.selectionBefore],
      entry,
      stepsMoved: 1,
    };
  }

  public redo(world = this.activeWorld): HistoryApplyResult<TSnapshot> | null {
    const state = this.ensureWorld(world);
    if (state.redoStack.length === 0) return null;
    const entry = state.redoStack.pop()!;
    state.undoStack.push(entry);
    this.persistWorld(world, state);
    return {
      snapshot: this.cloneSnapshot(entry.after),
      selection: [...entry.selectionAfter],
      entry,
      stepsMoved: 1,
    };
  }

  /**
   * Jump backward so `targetUndoIndex` becomes the active applied step.
   * Pass `-1` to revert all past steps back to initial session state.
   */
  public jumpToPastIndex(
    targetUndoIndex: number,
    world = this.activeWorld
  ): HistoryApplyResult<TSnapshot> | null {
    const state = this.ensureWorld(world);
    if (state.undoStack.length === 0) return null;
    const clamped = Math.max(-1, Math.min(state.undoStack.length - 1, Math.floor(targetUndoIndex)));
    const steps = state.undoStack.length - 1 - clamped;
    if (steps <= 0) return null;

    let popped: HistoryEntry<TSnapshot> | undefined;
    for (let i = 0; i < steps; i++) {
      popped = state.undoStack.pop()!;
      state.redoStack.push(popped);
    }
    this.persistWorld(world, state);
    if (!popped) return null;
    return {
      snapshot: this.cloneSnapshot(popped.before),
      selection: [...popped.selectionBefore],
      entry: popped,
      stepsMoved: steps,
    };
  }

  /**
   * Jump forward so `targetRedoIndex` inside `redoStack` (where `length - 1` is next redo
   * and `0` is furthest future step) becomes the active applied step.
   */
  public jumpToFutureIndex(
    targetRedoIndex: number,
    world = this.activeWorld
  ): HistoryApplyResult<TSnapshot> | null {
    const state = this.ensureWorld(world);
    if (state.redoStack.length === 0) return null;
    const clamped = Math.max(0, Math.min(state.redoStack.length - 1, Math.floor(targetRedoIndex)));
    const steps = state.redoStack.length - clamped;
    if (steps <= 0) return null;

    let popped: HistoryEntry<TSnapshot> | undefined;
    for (let i = 0; i < steps; i++) {
      popped = state.redoStack.pop()!;
      state.undoStack.push(popped);
    }
    this.persistWorld(world, state);
    if (!popped) return null;
    return {
      snapshot: this.cloneSnapshot(popped.after),
      selection: [...popped.selectionAfter],
      entry: popped,
      stepsMoved: steps,
    };
  }

  public clearWorld(world = this.activeWorld): void {
    const state: WorldHistoryState<TSnapshot> = { undoStack: [], redoStack: [] };
    this.worlds.set(world, state);
    this.persistWorld(world, state);
  }
}
