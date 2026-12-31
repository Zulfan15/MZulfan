import {
  DIGIMON_CATALOG,
  getDigimonById,
  type DigimonCatalogEntry,
} from '../../engine/digimonCatalog';
import {
  COMPANIONS,
  COMPANIONS_MAP,
} from '../../engine/pokemonCompanions';
import { resolveMountRig, type MountPosture } from '../../engine/mountRigConfig';
import {
  getEffectiveRidePosition,
  getFavoriteMountIds,
  getSavedMountPresetEntries,
  restoreMountPresetSnapshot,
  type RideDirKey,
  type RidePositionConfig,
} from '../../engine/playerAppearanceConfig';
import { townConfig } from '../../engine/townConfig';
import { validateMountConfig, countBlockingIssues } from './validation';
import type {
  DirMode,
  EditMode,
  HistoryEntry,
  InspectorSectionId,
  MountItem,
  RosterPostureFilter,
  RosterSort,
  RosterStatusFilter,
  RosterTab,
  RosterViewStyle,
  RuntimeMountMetrics,
  ValidationIssue,
  ViewMode,
} from './types';

export const ZOOM_OPTIONS = [2, 3, 4] as const;
export const STEP_OPTIONS = [1, 2, 4] as const;
export const BG_MODES = ['lab', 'grass', 'bridge', 'lava'] as const;

const STAGE_ORDER: Record<string, number> = {
  Rookie: 1,
  Champion: 2,
  Ultimate: 3,
  Mega: 4,
  Ultra: 5,
};

const MAX_HISTORY = 50;

export interface StudioChangeOpts {
  rebuildRoster?: boolean;
  reason?: string;
}

export class RideStudioStore {
  readonly allDigimonItems: MountItem[];
  readonly allPokemonItems: MountItem[];
  readonly allItems: MountItem[];
  readonly itemById = new Map<string, MountItem>();

  selectedMountId = 'lancelomon';
  activeDir: RideDirKey = 'down';
  dirMode: DirMode = '4d';
  viewMode: ViewMode = 'single';
  singleZoomIdx = 1; // 3x default
  animMode: 'idle' | 'walk' = 'idle';
  fixedWalkFrame: number | null = null; // 0..3 when locked on F1..F4
  autoTurn = false;
  showGuide = true;
  showGhost = true;
  showCrt = false;
  bgIdx = 0;
  editMode: EditMode = 'mount';
  stepIdx = 1; // 2px default
  scaleScope: 'mount' | 'dir' = 'mount';
  openSection: InspectorSectionId = 'seat';

  rosterTab: RosterTab = 'saved';
  rosterStatusFilter: RosterStatusFilter = 'all';
  rosterPostureFilter: RosterPostureFilter = 'all';
  rosterSort: RosterSort = 'dex';
  rosterViewStyle: RosterViewStyle = 'card';
  searchQuery = '';
  rosterCollapsed = false;

  digiScaleDirty = false;
  statusMessage: { text: string; tone: 'info' | 'ok' | 'warn' } | null = null;
  requestedHeaderMountId: string | null = null;

  recentMountIds: string[] = [];
  history: HistoryEntry[] = [];
  historyCursor = -1; // points to latest applied entry in `history`
  private nextHistoryId = 1;

  runtimeMetricsByDir: Partial<Record<RideDirKey, RuntimeMountMetrics>> = {};

  private listeners = new Set<(opts: StudioChangeOpts) => void>();

  constructor() {
    this.allDigimonItems = DIGIMON_CATALOG.map((entry, idx) => {
      const posture = resolveMountRig(entry.id, entry).posture;
      return {
        id: entry.id,
        name: entry.name,
        dexNo: idx + 1,
        stageOrder: STAGE_ORDER[entry.stage] ?? 3,
        entry,
        subtitle: `${entry.stage} · ${entry.attribute}`,
        defaultPosture: posture,
        haystack: `${idx + 1} ${entry.name} ${entry.id} ${entry.stage} ${entry.attribute}`.toLowerCase(),
      };
    });

    this.allPokemonItems = COMPANIONS.map((c, idx) => {
      const posture = resolveMountRig(c.id).posture;
      return {
        id: c.id,
        name: c.name,
        dexNo: 200 + idx + 1,
        stageOrder: 2,
        subtitle: c.title,
        defaultPosture: posture,
        haystack: `${c.name} ${c.id} ${c.title} pokemon`.toLowerCase(),
      };
    });

    this.allItems = [...this.allDigimonItems, ...this.allPokemonItems];
    for (const it of this.allItems) {
      this.itemById.set(it.id, it);
    }
  }

  subscribe(fn: (opts: StudioChangeOpts) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  emit(opts: StudioChangeOpts = {}): void {
    for (const fn of this.listeners) {
      fn(opts);
    }
  }

  setStatus(text: string, tone: 'info' | 'ok' | 'warn' = 'info'): void {
    this.statusMessage = { text, tone };
    this.emit({});
  }

  markRecent(mountId: string): void {
    const id = mountId.toLowerCase();
    this.recentMountIds = [id, ...this.recentMountIds.filter((x) => x !== id)].slice(0, 24);
  }

  getItem(mountId: string): MountItem {
    const id = mountId.toLowerCase();
    const existing = this.itemById.get(id);
    if (existing) return existing;
    const digi = getDigimonById(id);
    const comp = COMPANIONS_MAP[id];
    const posture = resolveMountRig(id, digi).posture;
    const created: MountItem = {
      id,
      name: digi?.name ?? comp?.name ?? id,
      dexNo: 999,
      stageOrder: digi ? STAGE_ORDER[digi.stage] ?? 3 : 2,
      entry: digi,
      subtitle: digi ? `${digi.stage} · ${digi.attribute}` : comp?.title ?? 'Mount',
      defaultPosture: posture,
      haystack: `${id} ${digi?.name ?? ''} ${comp?.name ?? ''}`.toLowerCase(),
    };
    this.itemById.set(id, created);
    return created;
  }

  getMountDisplayName(mountId: string): string {
    return this.getItem(mountId).name;
  }

  getEffectivePosture(mountId: string, config?: RidePositionConfig): MountPosture {
    const cfg = config ?? getEffectiveRidePosition(mountId);
    return cfg.postureOverride ?? this.getItem(mountId).defaultPosture;
  }

  getPlacedMountIds(): Set<string> {
    return new Set(
      townConfig
        .getBuildings()
        .filter((b) => b.kind === 'digimon' && !b.hidden)
        .map((b) => (b.subType || b.id).toLowerCase())
    );
  }

  getCalibrationStats(): { total: number; calibrated: number; verified: number } {
    const saved = getSavedMountPresetEntries();
    let verified = 0;
    for (const s of saved) {
      if (s.config.status === 'verified') verified++;
    }
    return {
      total: this.allItems.length,
      calibrated: saved.length,
      verified,
    };
  }

  getIssuesForMount(
    mountId: string,
    config?: RidePositionConfig,
    isSaved = true
  ): ValidationIssue[] {
    const id = mountId.toLowerCase();
    const item = this.getItem(id);
    const cfg = config ?? getEffectiveRidePosition(id);
    const metrics = id === this.selectedMountId.toLowerCase() ? this.runtimeMetricsByDir : undefined;
    return validateMountConfig(
      id,
      cfg,
      item.entry,
      metrics,
      this.dirMode === '8d'
        ? ['up', 'ne', 'right', 'se', 'down', 'sw', 'left', 'nw']
        : ['up', 'down', 'left', 'right'],
      isSaved
    );
  }

  getBlockingWarningCount(mountId: string, config?: RidePositionConfig): number {
    return countBlockingIssues(this.getIssuesForMount(mountId, config, Boolean(config)));
  }

  capturePreSnapshot(mountId: string): RidePositionConfig | null {
    const id = mountId.toLowerCase();
    const saved = getSavedMountPresetEntries().find((e) => e.mountId === id);
    return saved ? saved.config : null;
  }

  recordHistory(
    label: string,
    mountId: string,
    prev: RidePositionConfig | null,
    next: RidePositionConfig | null,
    dir?: RideDirKey
  ): void {
    const id = mountId.toLowerCase();
    // Truncate any redo branch ahead of cursor
    if (this.historyCursor < this.history.length - 1) {
      this.history.length = this.historyCursor + 1;
    }
    this.history.push({
      id: this.nextHistoryId++,
      label,
      mountId: id,
      dir,
      prev,
      next,
      timestamp: Date.now(),
    });
    if (this.history.length > MAX_HISTORY) {
      this.history.shift();
    }
    this.historyCursor = this.history.length - 1;
    this.markRecent(id);
  }

  canUndo(): boolean {
    return this.historyCursor >= 0;
  }

  canRedo(): boolean {
    return this.historyCursor < this.history.length - 1;
  }

  undo(): boolean {
    if (!this.canUndo()) return false;
    const entry = this.history[this.historyCursor--];
    this.selectedMountId = entry.mountId;
    if (entry.dir) this.activeDir = entry.dir;
    restoreMountPresetSnapshot(entry.mountId, entry.prev);
    this.setStatus(`Undo: ${entry.label}`, 'info');
    this.emit({ rebuildRoster: true });
    return true;
  }

  redo(): boolean {
    if (!this.canRedo()) return false;
    const entry = this.history[++this.historyCursor];
    this.selectedMountId = entry.mountId;
    if (entry.dir) this.activeDir = entry.dir;
    restoreMountPresetSnapshot(entry.mountId, entry.next);
    this.setStatus(`Redo: ${entry.label}`, 'info');
    this.emit({ rebuildRoster: true });
    return true;
  }

  jumpToHistory(index: number): boolean {
    if (index < -1 || index >= this.history.length) return false;
    while (this.historyCursor > index) {
      const e = this.history[this.historyCursor--];
      restoreMountPresetSnapshot(e.mountId, e.prev);
      this.selectedMountId = e.mountId;
    }
    while (this.historyCursor < index) {
      const e = this.history[++this.historyCursor];
      restoreMountPresetSnapshot(e.mountId, e.next);
      this.selectedMountId = e.mountId;
    }
    const target = this.history[index];
    this.setStatus(
      target ? `Jumped to: ${target.label}` : 'Reverted to session start',
      'info'
    );
    this.emit({ rebuildRoster: true });
    return true;
  }

  clearHistory(): void {
    this.history.length = 0;
    this.historyCursor = -1;
  }

  getFilteredRosterItems(savedMap: Map<string, RidePositionConfig>): MountItem[] {
    const placedSet = this.getPlacedMountIds();
    const favs = getFavoriteMountIds();
    let pool: MountItem[];
    if (this.rosterTab === 'saved') {
      pool = Array.from(savedMap.keys()).map((id) => this.getItem(id));
    } else if (this.rosterTab === 'pokemon') {
      pool = this.allPokemonItems;
    } else {
      pool = this.allDigimonItems;
    }

    const q = this.searchQuery.trim().toLowerCase();
    const recentOrder = new Map(this.recentMountIds.map((id, i) => [id, i]));

    let items = pool.filter((it) => {
      const savedCfg = savedMap.get(it.id);
      const effPosture = this.getEffectivePosture(it.id, savedCfg);
      if (this.rosterPostureFilter !== 'all' && effPosture !== this.rosterPostureFilter) {
        return false;
      }
      if (this.rosterStatusFilter === 'onmap' && !placedSet.has(it.id)) return false;
      if (this.rosterStatusFilter === 'uncalibrated' && savedCfg) return false;
      if (this.rosterStatusFilter === 'custom' && !savedCfg) return false;
      if (this.rosterStatusFilter === 'verified' && savedCfg?.status !== 'verified') return false;
      if (this.rosterStatusFilter === 'recent' && !recentOrder.has(it.id)) return false;
      if (this.rosterStatusFilter === 'favorites' && !favs.has(it.id)) return false;
      if (
        this.rosterStatusFilter === 'warnings' &&
        this.getBlockingWarningCount(it.id, savedCfg) === 0
      ) {
        return false;
      }
      if (q && !it.haystack.includes(q)) return false;
      return true;
    });

    items = [...items].sort((a, b) => {
      if (this.rosterSort === 'name') return a.name.localeCompare(b.name);
      if (this.rosterSort === 'stage') {
        return b.stageOrder - a.stageOrder || a.dexNo - b.dexNo;
      }
      if (this.rosterSort === 'edited') {
        const ta = savedMap.get(a.id)?.updatedAt ?? 0;
        const tb = savedMap.get(b.id)?.updatedAt ?? 0;
        if (tb !== ta) return tb - ta;
        return a.dexNo - b.dexNo;
      }
      if (this.rosterSort === 'status') {
        const rank = (id: string) => {
          const cfg = savedMap.get(id);
          if (!cfg) return 0;
          return cfg.status === 'verified' ? 2 : 1;
        };
        return rank(b.id) - rank(a.id) || a.dexNo - b.dexNo;
      }
      return a.dexNo - b.dexNo;
    });

    return items;
  }

  getFilteredMountIdsForBulk(savedMap: Map<string, RidePositionConfig>): string[] {
    return this.getFilteredRosterItems(savedMap).map((it) => it.id);
  }
}

export function getCycleDirOrder(dirMode: DirMode): readonly RideDirKey[] {
  return dirMode === '8d'
    ? ['up', 'ne', 'right', 'se', 'down', 'sw', 'left', 'nw']
    : ['up', 'right', 'down', 'left'];
}

export function formatDirBadge(dir: RideDirKey): string {
  const map: Record<RideDirKey, string> = {
    up: 'N',
    ne: 'NE',
    right: 'R',
    se: 'SE',
    down: 'S',
    sw: 'SW',
    left: 'L',
    nw: 'NW',
  };
  return map[dir];
}

export function clearEmptyDigimonCatalogHelper(_e: DigimonCatalogEntry): void {
  // no-op placeholder if needed
}
