import { DIGIMON_CATALOG, type DigimonCatalogEntry } from '../../engine/digimonCatalog';
import {
  hasCustomDigimonScaleOverride,
  resolveDigimonOverworldHeight,
} from '../../engine/digimonBodyScale';
import {
  boostDigiScanPercent,
  getDigiFavoriteIds,
  getDigiScanPercent,
  getDigiSquad,
  getDigimonDexProfile,
  pickCounterRival,
} from '../../engine/digimonDexData';
import {
  hasCustomRidePosition,
  type RideDirKey,
} from '../../engine/playerAppearanceConfig';
import { townConfig } from '../../engine/townConfig';
import type {
  DexDirMode,
  DexItem,
  DexSort,
  DexSpecialFilter,
  DexStageMode,
  DexTab,
  DexViewStyle,
  DexZoneFilter,
  DigiInspectDetail,
} from './types';

export interface DexChangeOpts {
  rebuildRoster?: boolean;
  entryChanged?: boolean;
}

export class DigiDexStore {
  readonly allItems: DexItem[];
  readonly itemById = new Map<string, DexItem>();

  activeId: string = DIGIMON_CATALOG[0].id;
  compareId: string = DIGIMON_CATALOG[1]?.id ?? DIGIMON_CATALOG[0].id;
  customDialogue = '';
  explicitCoords: { x: number; y: number } | null = null;

  stageMode: DexStageMode = 'battle';
  rightTab: DexTab = 'data';
  walkDir: RideDirKey = 'down';
  dirMode: DexDirMode = '4d';
  autoTurn = false;
  showHeroCompare = false;
  showCrt = true;
  stageZoom = 1.0;

  rosterCollapsed = false;
  rosterViewStyle: DexViewStyle = 'card';
  filterTier = 'all';
  filterAttr = 'all';
  filterZone: DexZoneFilter = 'all';
  filterSpecial: DexSpecialFilter = 'all';
  sortBy: DexSort = 'dex';
  searchQuery = '';

  openedAt = typeof performance !== 'undefined' ? performance.now() : 0;
  scanStartMs = 0;

  private listeners = new Set<(opts: DexChangeOpts) => void>();

  constructor() {
    this.allItems = DIGIMON_CATALOG.map((entry, idx) => {
      const profile = getDigimonDexProfile(entry, idx);
      const defaultHeight = entry.overworldTargetHeight || 32;
      return {
        entry,
        dexNo: profile.dexNo,
        index: idx,
        profile,
        defaultHeight,
        haystack: `${String(idx + 1).padStart(3, '0')} ${entry.name} ${entry.id} ${entry.signatureMove} ${entry.title} ${profile.familyCode}`.toLowerCase(),
      };
    });
    for (const item of this.allItems) {
      this.itemById.set(item.entry.id, item);
    }
    this.compareId = pickCounterRival(this.getActiveItem().entry, DIGIMON_CATALOG).id;
  }

  subscribe(fn: (opts: DexChangeOpts) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  emit(opts: DexChangeOpts = {}): void {
    for (const fn of this.listeners) {
      fn(opts);
    }
  }

  getItem(id: string): DexItem {
    return this.itemById.get(id) ?? this.allItems[0];
  }

  getActiveItem(): DexItem {
    return this.getItem(this.activeId);
  }

  getCompareItem(): DexItem {
    return this.getItem(this.compareId);
  }

  setActiveEntry(entry: DigimonCatalogEntry, detail?: DigiInspectDetail, autoPickRival = true): void {
    this.activeId = entry.id;
    this.customDialogue = detail?.customDialogue?.trim() || '';
    this.explicitCoords =
      detail?.x !== undefined && detail?.y !== undefined ? { x: detail.x, y: detail.y } : null;
    this.openedAt = typeof performance !== 'undefined' ? performance.now() : 0;
    this.scanStartMs = this.openedAt;

    boostDigiScanPercent(entry.id, 100);
    if (autoPickRival || this.compareId === entry.id) {
      this.compareId = pickCounterRival(entry, DIGIMON_CATALOG).id;
    }

    this.emit({ entryChanged: true, rebuildRoster: false });
  }

  getPlacedMap(): Map<string, { x: number; y: number }> {
    const m = new Map<string, { x: number; y: number }>();
    for (const b of townConfig.getBuildings()) {
      if (b.kind === 'digimon' && !b.hidden) {
        m.set(b.subType || b.id, { x: b.x, y: b.y });
      }
    }
    return m;
  }

  getFilteredItems(): DexItem[] {
    const placedMap = this.getPlacedMap();
    const favIds = getDigiFavoriteIds();
    const squadSet = new Set(getDigiSquad());
    const q = this.searchQuery.trim().toLowerCase();

    const filtered = this.allItems.filter((it) => {
      const id = it.entry.id;
      if (this.filterTier !== 'all' && String(it.entry.tier) !== this.filterTier) return false;
      if (this.filterAttr !== 'all' && it.entry.attribute !== this.filterAttr) return false;
      if (this.filterZone !== 'all' && it.entry.elementZone !== this.filterZone) return false;
      if (this.filterSpecial === 'onmap' && !placedMap.has(id)) return false;
      if (this.filterSpecial === 'fav' && !favIds.has(id)) return false;
      if (this.filterSpecial === 'squad' && !squadSet.has(id)) return false;
      if (this.filterSpecial === 'custom' && !hasCustomDigimonScaleOverride(id)) return false;
      if (this.filterSpecial === 'seat' && !hasCustomRidePosition(id)) return false;
      if (this.filterSpecial === 'mastered' && getDigiScanPercent(id) < 200) return false;
      if (this.filterSpecial === 'unscanned' && getDigiScanPercent(id) >= 100) return false;
      if (q && !it.haystack.includes(q)) return false;
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (this.sortBy === 'name') return a.entry.name.localeCompare(b.entry.name);
      if (this.sortBy === 'pwr') return b.profile.stats.pwr - a.profile.stats.pwr || a.index - b.index;
      if (this.sortBy === 'atk') return b.profile.stats.atk - a.profile.stats.atk || a.index - b.index;
      if (this.sortBy === 'spd') return b.profile.stats.spd - a.profile.stats.spd || a.index - b.index;
      if (this.sortBy === 'scan') {
        return getDigiScanPercent(b.entry.id) - getDigiScanPercent(a.entry.id) || a.index - b.index;
      }
      if (this.sortBy === 'size') {
        const ha = resolveDigimonOverworldHeight(a.entry.id, a.defaultHeight);
        const hb = resolveDigimonOverworldHeight(b.entry.id, b.defaultHeight);
        return hb - ha || a.index - b.index;
      }
      return a.index - b.index;
    });
  }
}

export function getDexCycleDirOrder(dirMode: DexDirMode): readonly RideDirKey[] {
  return dirMode === '8d'
    ? ['up', 'ne', 'right', 'se', 'down', 'sw', 'left', 'nw']
    : ['up', 'right', 'down', 'left'];
}

export function formatDexDirLabel(dir: RideDirKey): string {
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
