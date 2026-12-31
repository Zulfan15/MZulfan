import {
  getDigiFavoriteIds,
  getDigiScanPercent,
  getDigiSquad,
  toggleDigiFavorite,
} from '../../engine/digimonDexData';
import { getDigimonIconSync, requestDigimonIcon } from '../../engine/digiSpriteLoader';
import { hasCustomRidePosition } from '../../engine/playerAppearanceConfig';
import { sfx } from '../../game/sfx';
import { getStoredActiveFollower } from '../../game/storage';
import type { DigiDexStore } from './state';
import type { DexItem, DexSort, DexSpecialFilter, DexZoneFilter } from './types';

export interface DexRosterController {
  render(forceRebuild?: boolean): void;
  syncInPlace(): void;
  stepSelection(delta: number): void;
  disconnect(): void;
  hydrateVisible(): void;
}

const ATTR_DOT_COLORS: Record<string, string> = {
  Vaccine: '#0284c7',
  Virus: '#be123c',
  Data: '#15803d',
  Free: '#d97706',
};

export function mountDexRosterPanel(
  dialog: HTMLDialogElement,
  store: DigiDexStore
): DexRosterController {
  const grid = dialog.querySelector<HTMLElement>('#digidex-roster');
  const matchCountEl = dialog.querySelector<HTMLElement>('#dterm-match-count');
  const searchInput = dialog.querySelector<HTMLInputElement>('#digidex-search');
  const zoneSel = dialog.querySelector<HTMLSelectElement>('#digidex-zone-filter');
  const specialSel = dialog.querySelector<HTMLSelectElement>('#digidex-special-filter');
  const sortSel = dialog.querySelector<HTMLSelectElement>('#digidex-sort-select');
  const viewStyleBtn = dialog.querySelector<HTMLButtonElement>('#digidex-view-style-btn');
  const collapseBtn = dialog.querySelector<HTMLButtonElement>('#digidex-roster-collapse-btn');
  const expandBtn = dialog.querySelector<HTMLButtonElement>('#digidex-roster-expand-btn');
  const bayEl = dialog.querySelector<HTMLElement>('#digidex-bay');

  const visibleIds = new Set<string>();
  let observer: IntersectionObserver | null = null;
  let visibleItems: DexItem[] = store.allItems;
  let lastRenderKey = '';
  let searchTimer: number | null = null;

  const applyThumbImage = (thumb: HTMLElement, url: string, name: string) => {
    if (thumb.dataset.hydrated === '1' && thumb.dataset.iconSrc === url) return;
    thumb.innerHTML = '';
    const img = document.createElement('img');
    img.src = url;
    img.alt = name;
    img.decoding = 'async';
    img.className = 'w-6 h-6 object-contain';
    img.style.imageRendering = 'pixelated';
    thumb.appendChild(img);
    thumb.dataset.hydrated = '1';
    thumb.dataset.iconSrc = url;
  };

  const requestCardIcon = (card: HTMLElement, id: string) => {
    const thumb = card.querySelector<HTMLElement>('.dterm-card-thumb');
    if (!thumb || thumb.dataset.hydrated === '1') {
      observer?.unobserve(card);
      return;
    }
    const ready = getDigimonIconSync(id);
    if (ready) {
      applyThumbImage(thumb, ready, card.dataset.digiName || id);
      observer?.unobserve(card);
      return;
    }
    if (!dialog.open) return;
    requestDigimonIcon(
      id,
      (url) => {
        if (!dialog.open || !card.isConnected) return;
        const t = card.querySelector<HTMLElement>('.dterm-card-thumb');
        if (t && t.dataset.hydrated !== '1') {
          applyThumbImage(t, url, card.dataset.digiName || id);
        }
        observer?.unobserve(card);
      },
      () => dialog.open && card.isConnected && visibleIds.has(id)
    );
  };

  const ensureObserver = () => {
    if (observer || !grid || typeof IntersectionObserver === 'undefined') return observer;
    observer = new IntersectionObserver(
      (entries) => {
        for (const ent of entries) {
          const card = ent.target as HTMLElement;
          const id = card.dataset.digiId;
          if (!id) continue;
          if (!ent.isIntersecting) {
            visibleIds.delete(id);
            continue;
          }
          visibleIds.add(id);
          requestCardIcon(card, id);
        }
      },
      { root: grid, rootMargin: '48px' }
    );
    return observer;
  };

  const updateCardChrome = (
    card: HTMLElement,
    item: DexItem,
    placedMap: Map<string, { x: number; y: number }>,
    favIds: Set<string>,
    squadSet: Set<string>,
    activeCompanion: string | null
  ) => {
    const id = item.entry.id;
    const isCurrent = store.activeId === id;
    const isCompare = store.compareId === id;
    const isPartner = activeCompanion === id;
    card.classList.toggle('is-current', isCurrent);
    card.classList.toggle('is-partner', isPartner && !isCurrent);
    card.classList.toggle('is-compact', store.rosterViewStyle === 'compact');

    const favBtn = card.querySelector<HTMLButtonElement>('[data-dex-card-fav]');
    if (favBtn) {
      favBtn.classList.toggle('is-active', favIds.has(id));
    }

    const vsBtn = card.querySelector<HTMLButtonElement>('[data-dex-card-vs]');
    if (vsBtn) {
      vsBtn.classList.toggle('is-active', isCompare);
      vsBtn.disabled = isCurrent;
    }

    const scanPct = getDigiScanPercent(id);
    const scanFill = card.querySelector<HTMLElement>('[data-dex-card-scan]');
    if (scanFill) {
      scanFill.style.width = `${Math.round((scanPct / 200) * 100)}%`;
    }

    const mapDot = card.querySelector<HTMLElement>('[data-dex-card-map]');
    mapDot?.classList.toggle('hidden', !placedMap.has(id));

    const seatTag = card.querySelector<HTMLElement>('[data-dex-card-seat]');
    seatTag?.classList.toggle('hidden', !hasCustomRidePosition(id));

    const squadTag = card.querySelector<HTMLElement>('[data-dex-card-squad]');
    squadTag?.classList.toggle('hidden', !squadSet.has(id));
  };

  const render = (forceRebuild = false) => {
    if (!grid) return;
    const key = [
      store.filterTier,
      store.filterAttr,
      store.filterZone,
      store.filterSpecial,
      store.sortBy,
      store.rosterViewStyle,
      store.searchQuery.trim().toLowerCase(),
    ].join('|');

    if (!forceRebuild && key === lastRenderKey) {
      syncInPlace();
      return;
    }
    lastRenderKey = key;

    visibleItems = store.getFilteredItems();
    if (matchCountEl) matchCountEl.textContent = `${visibleItems.length}`;

    observer?.disconnect();
    visibleIds.clear();

    if (visibleItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'p-4 text-center font-mono text-[10px] font-bold text-[#64748b]';
      empty.textContent = 'No Digimon match active search or filter.';
      grid.replaceChildren(empty);
      return;
    }

    const placedMap = store.getPlacedMap();
    const favIds = getDigiFavoriteIds();
    const squadSet = new Set(getDigiSquad());
    const activeCompanion = getStoredActiveFollower();

    const obs = ensureObserver();
    const frag = document.createDocumentFragment();

    for (const item of visibleItems) {
      const id = item.entry.id;
      const card = document.createElement('div');
      card.className = 'dterm-card';
      card.dataset.digiId = id;
      card.dataset.digiName = item.entry.name;
      card.tabIndex = 0;

      card.addEventListener('click', () => {
        sfx.select();
        store.setActiveEntry(item.entry, undefined, false);
      });

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.click();
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          (card.nextElementSibling as HTMLElement | null)?.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          (card.previousElementSibling as HTMLElement | null)?.focus();
        }
      });

      const thumb = document.createElement('div');
      thumb.className = 'dterm-card-thumb';
      const readyUrl = getDigimonIconSync(id);
      if (readyUrl) {
        applyThumbImage(thumb, readyUrl, item.entry.name);
      } else {
        thumb.textContent = id.slice(0, 2).toUpperCase();
      }

      const body = document.createElement('div');
      body.className = 'min-w-0 flex-1';

      const topRow = document.createElement('div');
      topRow.className = 'flex items-center justify-between gap-1';

      const nameWrap = document.createElement('div');
      nameWrap.className = 'dterm-card-name';
      const attrPip = document.createElement('span');
      attrPip.className = 'dterm-attr-pip';
      attrPip.style.background = ATTR_DOT_COLORS[item.entry.attribute] ?? '#64748b';
      attrPip.title = item.entry.attribute;
      const numEl = document.createElement('span');
      numEl.className = 'dterm-card-num';
      numEl.textContent = item.dexNo;
      const titleEl = document.createElement('span');
      titleEl.className = 'truncate';
      titleEl.textContent = item.entry.name;
      nameWrap.append(attrPip, numEl, titleEl);

      const favBtn = document.createElement('button');
      favBtn.type = 'button';
      favBtn.setAttribute('data-dex-card-fav', '');
      favBtn.className = 'dterm-card-fav';
      favBtn.textContent = '★';
      favBtn.title = `Favorite ${item.entry.name}`;
      favBtn.setAttribute('aria-label', `Favorite ${item.entry.name}`);
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        sfx.select();
        toggleDigiFavorite(id);
        store.emit({ rebuildRoster: store.filterSpecial === 'fav' });
      });
      topRow.append(nameWrap, favBtn);

      const metaRow = document.createElement('div');
      metaRow.className = 'dterm-card-meta';
      metaRow.textContent = `${item.entry.stage} · [${item.profile.familyCode}] · PWR ${item.profile.stats.pwr}`;

      const footRow = document.createElement('div');
      footRow.className = 'dterm-card-foot';

      const scanMini = document.createElement('div');
      scanMini.className = 'dterm-card-scan-track';
      scanMini.title = 'Digi-Scan progress';
      const scanFill = document.createElement('div');
      scanFill.className = 'dterm-card-scan-fill';
      scanFill.setAttribute('data-dex-card-scan', '');
      scanMini.appendChild(scanFill);

      const mapDot = document.createElement('span');
      mapDot.className = 'dterm-mini-tag is-map hidden';
      mapDot.setAttribute('data-dex-card-map', '');
      mapDot.textContent = 'MAP';

      const seatTag = document.createElement('span');
      seatTag.className = 'dterm-mini-tag is-seat hidden';
      seatTag.setAttribute('data-dex-card-seat', '');
      seatTag.textContent = 'SEAT';

      const squadTag = document.createElement('span');
      squadTag.className = 'dterm-mini-tag is-squad hidden';
      squadTag.setAttribute('data-dex-card-squad', '');
      squadTag.textContent = 'SQD';

      const vsBtn = document.createElement('button');
      vsBtn.type = 'button';
      vsBtn.className = 'dterm-card-vs-btn';
      vsBtn.setAttribute('data-dex-card-vs', '');
      vsBtn.textContent = 'VS';
      vsBtn.title = `Set ${item.entry.name} as Compare Rival`;
      vsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (store.activeId === id) return;
        sfx.select();
        store.compareId = id;
        store.stageMode = 'compare';
        store.rightTab = 'compare';
        store.emit({});
      });

      footRow.append(scanMini, mapDot, seatTag, squadTag, vsBtn);
      body.append(topRow, metaRow, footRow);
      card.append(thumb, body);

      updateCardChrome(card, item, placedMap, favIds, squadSet, activeCompanion);
      frag.appendChild(card);

      if (thumb.dataset.hydrated !== '1' && obs) {
        obs.observe(card);
      }
    }

    grid.replaceChildren(frag);
  };

  const syncInPlace = () => {
    if (!grid) return;
    const placedMap = store.getPlacedMap();
    const favIds = getDigiFavoriteIds();
    const squadSet = new Set(getDigiSquad());
    const activeCompanion = getStoredActiveFollower();

    grid.querySelectorAll<HTMLElement>('.dterm-card[data-digi-id]').forEach((card) => {
      const id = card.dataset.digiId || '';
      const item = store.itemById.get(id);
      if (!item) return;
      updateCardChrome(card, item, placedMap, favIds, squadSet, activeCompanion);
    });
  };

  const stepSelection = (delta: number) => {
    const pool = visibleItems.length > 0 ? visibleItems : store.allItems;
    if (pool.length === 0) return;
    const idx = pool.findIndex((i) => i.entry.id === store.activeId);
    const nextIdx = idx < 0 ? 0 : (idx + delta + pool.length) % pool.length;
    sfx.select();
    store.setActiveEntry(pool[nextIdx].entry);
    const card = grid?.querySelector<HTMLElement>(`.dterm-card[data-digi-id="${pool[nextIdx].entry.id}"]`);
    card?.scrollIntoView({ block: 'nearest' });
  };

  const hydrateVisible = () => {
    if (!grid) return;
    visibleIds.forEach((id) => {
      const card = grid.querySelector<HTMLElement>(`.dterm-card[data-digi-id="${id}"]`);
      if (card) requestCardIcon(card, id);
    });
  };

  // Bind Bay filter controls
  searchInput?.addEventListener('input', () => {
    store.searchQuery = searchInput.value;
    if (searchTimer !== null) window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => {
      searchTimer = null;
      if (dialog.open) render(true);
    }, 80);
  });

  dialog.querySelectorAll<HTMLButtonElement>('[data-tier-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.filterTier = btn.getAttribute('data-tier-filter') || 'all';
      sfx.select();
      store.emit({ rebuildRoster: true });
    });
  });

  dialog.querySelectorAll<HTMLButtonElement>('[data-attr-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.filterAttr = btn.getAttribute('data-attr-filter') || 'all';
      sfx.select();
      store.emit({ rebuildRoster: true });
    });
  });

  zoneSel?.addEventListener('change', () => {
    store.filterZone = zoneSel.value as DexZoneFilter;
    sfx.select();
    render(true);
  });

  specialSel?.addEventListener('change', () => {
    store.filterSpecial = specialSel.value as DexSpecialFilter;
    sfx.select();
    render(true);
  });

  sortSel?.addEventListener('change', () => {
    store.sortBy = sortSel.value as DexSort;
    sfx.select();
    render(true);
  });

  viewStyleBtn?.addEventListener('click', () => {
    sfx.select();
    store.rosterViewStyle = store.rosterViewStyle === 'card' ? 'compact' : 'card';
    viewStyleBtn.textContent = store.rosterViewStyle === 'compact' ? 'CARD' : 'COMPACT';
    render(true);
  });

  const applyCollapsedUi = () => {
    bayEl?.classList.toggle('is-collapsed', store.rosterCollapsed);
    expandBtn?.classList.toggle('hidden', !store.rosterCollapsed);
    dialog.querySelector<HTMLElement>('.dterm-workbench')?.classList.toggle('is-bay-collapsed', store.rosterCollapsed);
  };

  collapseBtn?.addEventListener('click', () => {
    sfx.select();
    store.rosterCollapsed = true;
    applyCollapsedUi();
  });

  expandBtn?.addEventListener('click', () => {
    sfx.select();
    store.rosterCollapsed = false;
    applyCollapsedUi();
  });

  return {
    render,
    syncInPlace,
    stepSelection,
    hydrateVisible,
    disconnect: () => {
      observer?.disconnect();
      visibleIds.clear();
    },
  };
}
