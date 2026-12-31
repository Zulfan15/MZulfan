import { getDigimonIconSync, requestDigimonIcon } from '../../engine/digiSpriteLoader';
import {
  getSavedMountPresetEntries,
  isMountFavorite,
  toggleMountFavorite,
  type RideDirKey,
  type RidePositionConfig,
} from '../../engine/playerAppearanceConfig';
import { sfx } from '../../game/sfx';
import type { RideStudioStore } from './state';
import type { MountItem } from './types';

const LED_DIRS: readonly { key: RideDirKey; label: string }[] = [
  { key: 'up', label: 'N' },
  { key: 'down', label: 'S' },
  { key: 'left', label: 'L' },
  { key: 'right', label: 'R' },
];

export interface RosterController {
  render(forceRebuild?: boolean): void;
  syncInPlace(savedMap: Map<string, RidePositionConfig>): void;
  disconnect(): void;
  stepSelection(delta: number): void;
}

export function mountRosterPanel(
  dialog: HTMLDialogElement,
  store: RideStudioStore,
  onAfterDeleteOrAction: (opts: { rebuildRoster?: boolean }) => void
): RosterController {
  const grid = dialog.querySelector<HTMLElement>('#rs-roster-grid');
  const matchCountEl = dialog.querySelector<HTMLElement>('#rs-match-count');
  const searchInput = dialog.querySelector<HTMLInputElement>('#rs-search');
  const statusFilterSel = dialog.querySelector<HTMLSelectElement>('#rs-status-filter');
  const postureFilterSel = dialog.querySelector<HTMLSelectElement>('#rs-posture-filter');
  const sortSel = dialog.querySelector<HTMLSelectElement>('#rs-sort-select');
  const viewStyleBtn = dialog.querySelector<HTMLButtonElement>('#rs-view-style-btn');
  const collapseBtn = dialog.querySelector<HTMLButtonElement>('#rs-roster-collapse-btn');
  const bayAside = dialog.querySelector<HTMLElement>('#rs-mount-bay');
  const expandBtn = dialog.querySelector<HTMLButtonElement>('#rs-roster-expand-btn');
  const hoverPop = dialog.querySelector<HTMLElement>('#rs-hover-pop');

  const visibleThumbIds = new Set<string>();
  let observer: IntersectionObserver | null = null;
  let lastRenderKey = '';
  let lastSavedCount = -1;
  let searchTimer: number | null = null;
  let hoverTimer: number | null = null;
  let visibleItems: MountItem[] = [];

  const applyThumbImage = (thumb: HTMLElement, url: string, name: string) => {
    if (thumb.dataset.hydrated === '1' && thumb.dataset.iconSrc === url) return;
    thumb.innerHTML = '';
    const img = document.createElement('img');
    img.src = url;
    img.alt = name;
    img.decoding = 'async';
    img.className = 'w-7 h-7 object-contain';
    img.style.imageRendering = 'pixelated';
    thumb.appendChild(img);
    thumb.dataset.hydrated = '1';
    thumb.dataset.iconSrc = url;
  };

  const ensureObserver = () => {
    if (observer || !grid || typeof IntersectionObserver === 'undefined') return observer;
    observer = new IntersectionObserver(
      (entries) => {
        for (const ent of entries) {
          const card = ent.target as HTMLElement;
          const id = card.dataset.rsThumbId;
          if (!id) continue;
          if (!ent.isIntersecting) {
            visibleThumbIds.delete(id);
            continue;
          }
          visibleThumbIds.add(id);
          const thumb = card.querySelector<HTMLElement>('.rterm-card-thumb');
          if (!thumb || thumb.dataset.hydrated === '1') {
            observer?.unobserve(card);
            continue;
          }
          const readyUrl = getDigimonIconSync(id);
          if (readyUrl) {
            applyThumbImage(thumb, readyUrl, card.dataset.rsMountName || id);
            observer?.unobserve(card);
            continue;
          }
          requestDigimonIcon(
            id,
            (url) => {
              if (!dialog.open || !card.isConnected) return;
              const liveThumb = card.querySelector<HTMLElement>('.rterm-card-thumb');
              if (liveThumb && liveThumb.dataset.hydrated !== '1') {
                applyThumbImage(liveThumb, url, card.dataset.rsMountName || id);
              }
              observer?.unobserve(card);
            },
            () => dialog.open && card.isConnected && visibleThumbIds.has(id)
          );
        }
      },
      { root: grid, rootMargin: '48px' }
    );
    return observer;
  };

  const showHoverTooltip = (item: MountItem, card: HTMLElement, savedCfg?: RidePositionConfig) => {
    if (!hoverPop || !dialog.open) return;
    const rect = card.getBoundingClientRect();
    const dlgRect = dialog.getBoundingClientRect();
    const iconUrl = item.entry ? getDigimonIconSync(item.id) : null;
    const effPosture = store.getEffectivePosture(item.id, savedCfg).toUpperCase();
    const dirSummary = LED_DIRS.map(({ key, label }) => {
      const ov = savedCfg?.dirOverrides?.[key];
      return `${label}:${ov ? `${ov.offsetX},${ov.offsetY}` : 'auto'}`;
    }).join(' · ');

    hoverPop.innerHTML = `
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 rounded bg-[#0b1929] border border-[#38bdf8]/50 flex items-center justify-center shrink-0 overflow-hidden">
          ${iconUrl ? `<img src="${iconUrl}" alt="" class="w-7 h-7 object-contain" style="image-rendering:pixelated;" />` : `<span class="text-[9px] font-mono font-bold text-[#7dd3fc]">${item.id.slice(0, 2).toUpperCase()}</span>`}
        </div>
        <div class="min-w-0">
          <div class="font-mono text-[10.5px] font-black text-white truncate">${item.name}</div>
          <div class="font-mono text-[9px] text-[#7dd3fc]">${effPosture} · ${savedCfg ? (savedCfg.status === 'verified' ? 'VERIFIED ✓' : 'DRAFT') : 'DEFAULT RIG'}</div>
        </div>
      </div>
      <div class="mt-1.5 pt-1 border-t border-white/15 font-mono text-[8.5px] text-[#cbd5e1] leading-tight">${dirSummary}</div>
    `;
    const top = Math.max(46, Math.min(dlgRect.height - 96, rect.top - dlgRect.top));
    const left = Math.min(dlgRect.width - 240, rect.right - dlgRect.left + 8);
    hoverPop.style.top = `${Math.round(top)}px`;
    hoverPop.style.left = `${Math.round(left)}px`;
    hoverPop.classList.remove('hidden');
  };

  const hideHoverTooltip = () => {
    if (hoverTimer !== null) {
      window.clearTimeout(hoverTimer);
      hoverTimer = null;
    }
    hoverPop?.classList.add('hidden');
  };

  const updateCardChrome = (
    card: HTMLElement,
    item: MountItem,
    savedCfg: RidePositionConfig | undefined
  ) => {
    const isSelected = store.editMode === 'mount' && store.selectedMountId === item.id;
    card.classList.toggle('is-selected', isSelected);
    card.classList.toggle('is-compact', store.rosterViewStyle === 'compact');

    const fav = isMountFavorite(item.id);
    const favBtn = card.querySelector<HTMLButtonElement>('[data-rs-fav-btn]');
    if (favBtn) {
      favBtn.classList.toggle('is-active', fav);
      favBtn.setAttribute('aria-pressed', fav ? 'true' : 'false');
    }

    const postureEl = card.querySelector<HTMLElement>('[data-rs-card-posture]');
    if (postureEl) {
      postureEl.textContent = store.getEffectivePosture(item.id, savedCfg).toUpperCase();
    }

    // 4-dot N/S/L/R LED calibration strip
    for (const { key } of LED_DIRS) {
      const dot = card.querySelector<HTMLElement>(`[data-rs-led="${key}"]`);
      if (dot) {
        dot.classList.toggle('is-lit', Boolean(savedCfg?.dirOverrides?.[key]));
      }
    }

    const statusBadge = card.querySelector<HTMLElement>('[data-rs-card-status]');
    if (statusBadge) {
      if (!savedCfg) {
        statusBadge.textContent = 'AUTO';
        statusBadge.className = 'rterm-card-status is-auto';
      } else if (savedCfg.status === 'verified') {
        statusBadge.textContent = 'VERIFIED';
        statusBadge.className = 'rterm-card-status is-verified';
      } else {
        statusBadge.textContent = 'DRAFT';
        statusBadge.className = 'rterm-card-status is-draft';
      }
    }

    const warnBadge = card.querySelector<HTMLElement>('[data-rs-card-warn]');
    if (warnBadge) {
      const warnCount = store.getBlockingWarningCount(item.id, savedCfg);
      warnBadge.classList.toggle('hidden', warnCount === 0);
      if (warnCount > 0) warnBadge.textContent = `⚠${warnCount}`;
    }

    const useBtn = card.querySelector<HTMLButtonElement>('[data-rs-use-btn]');
    if (useBtn) {
      const showUse = Boolean(savedCfg && store.editMode === 'mount' && store.selectedMountId !== item.id);
      useBtn.classList.toggle('hidden', !showUse);
    }
  };

  const render = (forceRebuild = false) => {
    if (!grid) return;
    const savedEntries = getSavedMountPresetEntries();
    const savedMap = new Map(savedEntries.map((e) => [e.mountId, e.config]));
    const q = store.searchQuery.trim().toLowerCase();
    const key = [
      store.rosterTab,
      store.rosterStatusFilter,
      store.rosterPostureFilter,
      store.rosterSort,
      store.rosterViewStyle,
      q,
    ].join('|');

    if (
      !forceRebuild &&
      key === lastRenderKey &&
      (store.rosterTab !== 'saved' || savedEntries.length === lastSavedCount)
    ) {
      syncInPlace(savedMap);
      return;
    }

    lastRenderKey = key;
    lastSavedCount = savedEntries.length;

    visibleItems = store.getFilteredRosterItems(savedMap);
    if (matchCountEl) matchCountEl.textContent = `${visibleItems.length}`;

    observer?.disconnect();
    visibleThumbIds.clear();
    hideHoverTooltip();

    if (visibleItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'p-4 text-center font-mono text-[10px] font-bold text-[#64748b]';
      empty.textContent =
        store.rosterTab === 'saved'
          ? 'No calibrated presets yet. Pick a mount from DIGIMON (147) or POKÉMON (35)!'
          : 'No mounts match active search/filter.';
      grid.replaceChildren(empty);
      return;
    }

    const obs = ensureObserver();
    const frag = document.createDocumentFragment();

    for (const item of visibleItems) {
      const savedCfg = savedMap.get(item.id);
      const card = document.createElement('div');
      card.className = 'rterm-card';
      card.dataset.rsMountId = item.id;
      card.dataset.rsMountName = item.name;
      card.tabIndex = 0;
      if (item.entry) card.dataset.rsThumbId = item.id;

      card.addEventListener('click', () => {
        sfx.select();
        store.selectedMountId = item.id;
        store.editMode = 'mount';
        store.statusMessage = null;
        store.runtimeMetricsByDir = {};
        store.emit({ rebuildRoster: false });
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

      card.addEventListener('mouseenter', () => {
        if (hoverTimer !== null) window.clearTimeout(hoverTimer);
        hoverTimer = window.setTimeout(() => {
          const latestSaved = getSavedMountPresetEntries().find((e) => e.mountId === item.id)?.config;
          showHoverTooltip(item, card, latestSaved);
        }, 280);
      });
      card.addEventListener('mouseleave', hideHoverTooltip);

      const thumb = document.createElement('div');
      thumb.className = 'rterm-card-thumb';
      const readyUrl = item.entry ? getDigimonIconSync(item.id) : null;
      if (readyUrl) {
        applyThumbImage(thumb, readyUrl, item.name);
      } else {
        thumb.textContent = item.id.slice(0, 2).toUpperCase();
      }

      const body = document.createElement('div');
      body.className = 'min-w-0 flex-1';

      const topRow = document.createElement('div');
      topRow.className = 'flex items-center justify-between gap-1';

      const nameWrap = document.createElement('div');
      nameWrap.className = 'rterm-card-name';
      const dexSpan = document.createElement('span');
      dexSpan.className = 'rterm-card-dex';
      dexSpan.textContent = item.entry ? `#${String(item.dexNo).padStart(3, '0')}` : 'PMD';
      const titleSpan = document.createElement('span');
      titleSpan.className = 'truncate';
      titleSpan.textContent = item.name;
      nameWrap.append(dexSpan, titleSpan);

      const favBtn = document.createElement('button');
      favBtn.type = 'button';
      favBtn.setAttribute('data-rs-fav-btn', '');
      favBtn.className = 'rterm-fav-mini';
      favBtn.textContent = '★';
      favBtn.title = `Favorite ${item.name}`;
      favBtn.setAttribute('aria-label', `Favorite ${item.name}`);
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        sfx.select();
        toggleMountFavorite(item.id);
        onAfterDeleteOrAction({
          rebuildRoster: store.rosterStatusFilter === 'favorites',
        });
      });

      topRow.append(nameWrap, favBtn);

      const subRow = document.createElement('div');
      subRow.className = 'rterm-card-meta';
      const pSpan = document.createElement('span');
      pSpan.setAttribute('data-rs-card-posture', '');
      const restSpan = document.createElement('span');
      restSpan.textContent = ` · ${item.subtitle}`;
      subRow.append(pSpan, restSpan);

      const footRow = document.createElement('div');
      footRow.className = 'rterm-card-foot';

      const ledsWrap = document.createElement('div');
      ledsWrap.className = 'rterm-dir-leds';
      ledsWrap.title = 'Custom directions calibrated (N / S / L / R)';
      for (const { key: lk, label } of LED_DIRS) {
        const dot = document.createElement('span');
        dot.className = 'rterm-dir-led';
        dot.setAttribute('data-rs-led', lk);
        dot.textContent = label;
        ledsWrap.appendChild(dot);
      }

      const statusBadge = document.createElement('span');
      statusBadge.setAttribute('data-rs-card-status', '');

      const warnBadge = document.createElement('span');
      warnBadge.setAttribute('data-rs-card-warn', '');
      warnBadge.className = 'rterm-card-warn hidden';

      const actions = document.createElement('div');
      actions.className = 'flex items-center gap-1 ml-auto shrink-0';

      const useBtn = document.createElement('button');
      useBtn.type = 'button';
      useBtn.setAttribute('data-rs-use-btn', '');
      useBtn.className = 'rterm-card-btn bg-[#e0f2fe] text-[#0369a1] hidden';
      useBtn.textContent = 'USE';
      useBtn.title = 'Copy seat preset onto active mount';
      useBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dialog.dispatchEvent(
          new CustomEvent('rs:copy-preset-from', { detail: { sourceMountId: item.id } })
        );
      });

      const rideBtn = document.createElement('button');
      rideBtn.type = 'button';
      rideBtn.className = 'rterm-card-btn bg-[#ff6a00] text-white';
      rideBtn.textContent = 'RIDE';
      rideBtn.title = `Ride ${item.name} in world`;
      rideBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        sfx.confirm();
        window.dispatchEvent(
          new CustomEvent('digimon:mount-companion', { detail: { companionId: item.id } })
        );
        dialog.close();
      });

      actions.append(useBtn, rideBtn);
      footRow.append(ledsWrap, statusBadge, warnBadge, actions);

      body.append(topRow, subRow, footRow);
      card.append(thumb, body);

      updateCardChrome(card, item, savedCfg);
      frag.appendChild(card);

      if (item.entry && thumb.dataset.hydrated !== '1' && obs) {
        obs.observe(card);
      }
    }

    grid.replaceChildren(frag);
  };

  const syncInPlace = (savedMap: Map<string, RidePositionConfig>) => {
    if (!grid) return;
    grid.querySelectorAll<HTMLElement>('.rterm-card[data-rs-mount-id]').forEach((card) => {
      const id = card.dataset.rsMountId || '';
      const item = store.itemById.get(id);
      if (!item) return;
      updateCardChrome(card, item, savedMap.get(id));
    });
  };

  const stepSelection = (delta: number) => {
    const pool = visibleItems.length > 0 ? visibleItems : store.allItems;
    if (pool.length === 0) return;
    const idx = pool.findIndex((i) => i.id === store.selectedMountId);
    const nextIdx = idx < 0 ? 0 : (idx + delta + pool.length) % pool.length;
    store.selectedMountId = pool[nextIdx].id;
    store.editMode = 'mount';
    store.statusMessage = null;
    store.runtimeMetricsByDir = {};
    sfx.select();
    store.emit({ rebuildRoster: false });
    const card = grid?.querySelector<HTMLElement>(`[data-rs-mount-id="${store.selectedMountId}"]`);
    card?.scrollIntoView({ block: 'nearest' });
  };

  // Bind bay controls
  dialog.querySelectorAll<HTMLButtonElement>('[data-rs-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.getAttribute('data-rs-tab') as typeof store.rosterTab | null;
      if (!t) return;
      sfx.select();
      store.rosterTab = t;
      render(true);
      store.emit({});
    });
  });

  searchInput?.addEventListener('input', () => {
    store.searchQuery = searchInput.value;
    if (searchTimer !== null) window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => {
      searchTimer = null;
      if (dialog.open) render(true);
    }, 80);
  });

  statusFilterSel?.addEventListener('change', () => {
    store.rosterStatusFilter = statusFilterSel.value as typeof store.rosterStatusFilter;
    sfx.select();
    render(true);
  });

  postureFilterSel?.addEventListener('change', () => {
    store.rosterPostureFilter = postureFilterSel.value as typeof store.rosterPostureFilter;
    sfx.select();
    render(true);
  });

  sortSel?.addEventListener('change', () => {
    store.rosterSort = sortSel.value as typeof store.rosterSort;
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
    bayAside?.classList.toggle('is-collapsed', store.rosterCollapsed);
    expandBtn?.classList.toggle('hidden', !store.rosterCollapsed);
    dialog.querySelector<HTMLElement>('.rterm-workbench')?.classList.toggle('is-bay-collapsed', store.rosterCollapsed);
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
    disconnect: () => {
      observer?.disconnect();
      visibleThumbIds.clear();
      hideHoverTooltip();
    },
  };
}
