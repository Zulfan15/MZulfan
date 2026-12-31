import { DIGIMON_CATALOG, type DigimonCatalogEntry } from '../../engine/digimonCatalog';
import { getDigimonSizeClassLabel, hasCustomDigimonScaleOverride } from '../../engine/digimonBodyScale';
import {
  formatDigimonDisplayName,
  getDigimonDexProfile,
  getDigiFavoriteIds,
  getDigiSquad,
  type DigimonDexProfile,
} from '../../engine/digimonDexData';
import { getDigimonIconSync, requestDigimonIcon, supportsTrue8Dir } from '../../engine/digiSpriteLoader';
import { hasCustomRidePosition } from '../../engine/playerAppearanceConfig';
import { townConfig } from '../../engine/townConfig';
import { sfx } from '../../game/sfx';

export interface HubRosterBrowserController {
  setActive(active: boolean): void;
  refreshStatuses(): void;
  disconnect(): void;
}

interface HubRosterItem {
  entry: DigimonCatalogEntry;
  profile: DigimonDexProfile;
  searchHay: string;
}

type HubStatusFilter = 'all' | 'onmap' | 'squad' | 'seat' | 'fav' | 'custom' | 'hd8dir';

const ATTR_PILL_MAP: Record<DigimonCatalogEntry['attribute'], { code: string; cls: string }> = {
  Vaccine: { code: 'VAC', cls: 'is-vac' },
  Virus: { code: 'VIR', cls: 'is-vir' },
  Data: { code: 'DAT', cls: 'is-dat' },
  Free: { code: 'FRE', cls: 'is-fre' },
};

function getPlacedIdSet(): Set<string> {
  const placed = new Set<string>();
  for (const b of townConfig.getBuildings()) {
    if (b.kind === 'digimon' && !b.hidden) {
      placed.add(b.subType || b.id);
    }
  }
  return placed;
}

export function mountHubRosterBrowser(root: HTMLElement): HubRosterBrowserController {
  const grid = root.querySelector<HTMLElement>('#hub-roster-grid');
  const searchInput = root.querySelector<HTMLInputElement>('#hub-roster-search');
  const statusSelect = root.querySelector<HTMLSelectElement>('#hub-roster-status');
  const countEl = root.querySelector<HTMLElement>('#hub-roster-count');
  const tierButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-hub-tier]'));
  const attrButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-hub-attr]'));

  const items: HubRosterItem[] = DIGIMON_CATALOG.map((entry, idx) => {
    const profile = getDigimonDexProfile(entry, idx);
    const searchHay = `${entry.name} ${entry.title} ${entry.attribute} ${profile.dexNo} ${entry.id}`.toLowerCase();
    return { entry, profile, searchHay };
  });

  const itemById = new Map<string, HubRosterItem>();
  for (const item of items) {
    itemById.set(item.entry.id, item);
  }

  let isTabActive = false;
  let filterTier = 'all';
  let filterAttr = 'all';
  let filterStatus: HubStatusFilter = 'all';
  let searchQuery = '';
  let searchTimer: number | null = null;
  let lastRenderKey = '';

  const visibleIds = new Set<string>();
  let observer: IntersectionObserver | null = null;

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

  const requestRowIcon = (row: HTMLElement, id: string) => {
    const thumb = row.querySelector<HTMLElement>('.dhub-rrow-thumb');
    if (!thumb || thumb.dataset.hydrated === '1') {
      observer?.unobserve(row);
      return;
    }
    const syncUrl = getDigimonIconSync(id);
    if (syncUrl) {
      applyThumbImage(thumb, syncUrl, row.dataset.digiName || id);
      observer?.unobserve(row);
      return;
    }
    if (!isTabActive) return;
    requestDigimonIcon(
      id,
      (url) => {
        if (!isTabActive || !row.isConnected) return;
        const t = row.querySelector<HTMLElement>('.dhub-rrow-thumb');
        if (t && t.dataset.hydrated !== '1') {
          applyThumbImage(t, url, row.dataset.digiName || id);
        }
        observer?.unobserve(row);
      },
      () => isTabActive && row.isConnected && visibleIds.has(id)
    );
  };

  const ensureObserver = () => {
    if (observer || !grid || typeof IntersectionObserver === 'undefined') return observer;
    observer = new IntersectionObserver(
      (entries) => {
        for (const ent of entries) {
          const row = ent.target as HTMLElement;
          const id = row.dataset.digiId;
          if (!id) continue;
          if (!ent.isIntersecting) {
            visibleIds.delete(id);
            continue;
          }
          visibleIds.add(id);
          requestRowIcon(row, id);
        }
      },
      { root: grid, rootMargin: '120px' }
    );
    return observer;
  };

  const disconnect = () => {
    observer?.disconnect();
    observer = null;
    visibleIds.clear();
  };

  const hydrateVisibleNow = () => {
    if (!isTabActive || !grid) return;
    const obs = ensureObserver();
    grid.querySelectorAll<HTMLElement>('.dhub-rrow').forEach((row) => {
      const id = row.dataset.digiId;
      if (!id) return;
      const thumb = row.querySelector<HTMLElement>('.dhub-rrow-thumb');
      if (thumb?.dataset.hydrated === '1') return;
      const syncUrl = getDigimonIconSync(id);
      if (syncUrl && thumb) {
        applyThumbImage(thumb, syncUrl, row.dataset.digiName || id);
        return;
      }
      obs?.observe(row);
    });
  };

  const syncRowBadges = (
    row: HTMLElement,
    id: string,
    placedSet: Set<string>,
    squadSet: Set<string>,
    favSet: Set<string>
  ) => {
    const flagsEl = row.querySelector<HTMLElement>('[data-hub-rflags]');
    if (!flagsEl) return;
    const badges: string[] = [];
    if (placedSet.has(id)) {
      badges.push('<span class="dhub-rbadge dhub-rbadge--map" title="Placed on File Island">MAP</span>');
    }
    if (squadSet.has(id)) {
      badges.push('<span class="dhub-rbadge dhub-rbadge--sq" title="In 3-Slot Squad">SQ</span>');
    }
    if (hasCustomRidePosition(id)) {
      badges.push('<span class="dhub-rbadge dhub-rbadge--rig" title="Custom Ride Seat Saved">RIG✓</span>');
    }
    if (favSet.has(id)) {
      badges.push('<span class="dhub-rbadge dhub-rbadge--fav" title="Favorite ★">★</span>');
    }
    flagsEl.innerHTML = badges.join('');
  };

  const renderGrid = (forceRebuild = false) => {
    if (!grid) return;
    const placedSet = getPlacedIdSet();
    const squadSet = new Set(getDigiSquad());
    const favSet = getDigiFavoriteIds();

    const filtered = items.filter(({ entry, searchHay }) => {
      if (filterTier !== 'all' && String(entry.tier) !== filterTier) return false;
      if (filterAttr !== 'all' && entry.attribute !== filterAttr) return false;
      if (searchQuery && !searchHay.includes(searchQuery)) return false;
      if (filterStatus === 'onmap' && !placedSet.has(entry.id)) return false;
      if (filterStatus === 'squad' && !squadSet.has(entry.id)) return false;
      if (filterStatus === 'seat' && !hasCustomRidePosition(entry.id)) return false;
      if (filterStatus === 'fav' && !favSet.has(entry.id)) return false;
      if (filterStatus === 'custom' && !hasCustomDigimonScaleOverride(entry.id)) return false;
      if (filterStatus === 'hd8dir' && !supportsTrue8Dir(entry)) return false;
      return true;
    });

    if (countEl) {
      countEl.textContent = `SHOWING ${filtered.length} / ${items.length}`;
    }

    const renderKey = `${filterTier}|${filterAttr}|${filterStatus}|${searchQuery}|${filtered.map((f) => f.entry.id).join(',')}`;
    if (!forceRebuild && renderKey === lastRenderKey && grid.children.length > 0) {
      grid.querySelectorAll<HTMLElement>('.dhub-rrow').forEach((row) => {
        const id = row.dataset.digiId;
        if (id) syncRowBadges(row, id, placedSet, squadSet, favSet);
      });
      return;
    }
    lastRenderKey = renderKey;

    disconnect();
    grid.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'dhub-roster-empty';
      empty.textContent = 'NO DIGIMON MATCH CURRENT FILTERS.';
      grid.appendChild(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    for (const { entry, profile } of filtered) {
      const row = document.createElement('div');
      row.className = 'dhub-rrow';
      row.dataset.digiId = entry.id;
      row.dataset.digiName = entry.name;
      row.setAttribute('role', 'button');
      row.tabIndex = 0;

      const attrInfo = ATTR_PILL_MAP[entry.attribute];
      const disp = formatDigimonDisplayName(entry.name);
      const badge3d = disp.is3D ? '<span class="dhub-3d-badge" title="Live 3D Animated Sprite">3D</span>' : '';
      const mono = disp.label.slice(0, 2).toUpperCase();
      const sizeLabel = getDigimonSizeClassLabel(entry.id);

      row.innerHTML = `
        <div class="dhub-rrow-thumb" aria-hidden="true">${mono}</div>
        <div class="dhub-rrow-meta">
          <div class="dhub-rrow-top">
            <span class="dhub-rrow-dex">${profile.dexNo}</span>
            <strong class="dhub-rrow-name">${disp.label}</strong>
            <span class="dhub-attr-pill ${attrInfo.cls}">${attrInfo.code}</span>
            ${badge3d}
          </div>
          <div class="dhub-rrow-sub">
            <span>T${entry.tier}</span>
            <span>·</span>
            <span>${sizeLabel}</span>
            <span>·</span>
            <span>PWR ${profile.stats.pwr}</span>
          </div>
        </div>
        <div class="dhub-rrow-right">
          <div class="dhub-rrow-flags" data-hub-rflags=""></div>
          <div class="dhub-rrow-acts">
            <button type="button" class="dhub-mini-btn dhub-mini-btn--ride" data-hub-row-ride="${entry.id}" title="Ride ${entry.name}">RIDE</button>
            <button type="button" class="dhub-mini-btn dhub-mini-btn--rig" data-hub-row-rig="${entry.id}" title="Calibrate seat in Ride Calibrator v2">RIG</button>
          </div>
        </div>
      `;

      const thumb = row.querySelector<HTMLElement>('.dhub-rrow-thumb');
      const syncUrl = getDigimonIconSync(entry.id);
      if (syncUrl && thumb) {
        applyThumbImage(thumb, syncUrl, entry.name);
      }
      syncRowBadges(row, entry.id, placedSet, squadSet, favSet);
      frag.appendChild(row);
    }

    grid.appendChild(frag);
    if (isTabActive) {
      hydrateVisibleNow();
    }
  };

  grid?.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    const rideBtn = target.closest<HTMLButtonElement>('[data-hub-row-ride]');
    if (rideBtn) {
      e.stopPropagation();
      const id = rideBtn.dataset.hubRowRide;
      if (id) {
        sfx.confirm();
        window.dispatchEvent(new CustomEvent('digimon:mount-companion', { detail: { companionId: id } }));
      }
      return;
    }

    const rigBtn = target.closest<HTMLButtonElement>('[data-hub-row-rig]');
    if (rigBtn) {
      e.stopPropagation();
      const id = rigBtn.dataset.hubRowRig;
      if (id) {
        sfx.select();
        window.dispatchEvent(new CustomEvent('ride-studio:open', { detail: { mountId: id } }));
      }
      return;
    }

    const row = target.closest<HTMLElement>('.dhub-rrow');
    const id = row?.dataset.digiId;
    if (id && itemById.has(id)) {
      sfx.select();
      window.dispatchEvent(new CustomEvent('digimon:open-modal', { detail: { subType: id, mode: 'inspect' } }));
    }
  });

  grid?.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const row = (e.target as HTMLElement | null)?.closest<HTMLElement>('.dhub-rrow');
    const id = row?.dataset.digiId;
    if (id && itemById.has(id)) {
      e.preventDefault();
      sfx.select();
      window.dispatchEvent(new CustomEvent('digimon:open-modal', { detail: { subType: id, mode: 'inspect' } }));
    }
  });

  searchInput?.addEventListener('input', () => {
    if (searchTimer !== null) window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => {
      searchQuery = (searchInput.value || '').trim().toLowerCase();
      renderGrid(true);
    }, 90);
  });

  statusSelect?.addEventListener('change', () => {
    filterStatus = (statusSelect.value as HubStatusFilter) || 'all';
    sfx.select();
    renderGrid(true);
  });

  tierButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterTier = btn.dataset.hubTier || 'all';
      tierButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      sfx.select();
      renderGrid(true);
    });
  });

  attrButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterAttr = btn.dataset.hubAttr || 'all';
      attrButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      sfx.select();
      renderGrid(true);
    });
  });

  // Render initial lightweight list (no icons fetched until tab becomes active)
  renderGrid(true);

  return {
    setActive(active: boolean) {
      isTabActive = active;
      if (active) {
        hydrateVisibleNow();
      } else {
        disconnect();
      }
    },
    refreshStatuses() {
      const needsReFilter =
        filterStatus === 'onmap' ||
        filterStatus === 'squad' ||
        filterStatus === 'seat' ||
        filterStatus === 'fav' ||
        filterStatus === 'custom';
      renderGrid(needsReFilter);
    },
    disconnect,
  };
}
