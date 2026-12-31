import { DIGIMON_CATALOG } from '../../engine/digimonCatalog';
import { getDigimonSizeClassLabel } from '../../engine/digimonBodyScale';
import {
  boostDigiScanPercent,
  getDigiScanPercent,
  getDigiScanSummary,
  getDigiSquad,
  isDigiFavorite,
  toggleDigiFavorite,
  toggleDigiInSquad,
} from '../../engine/digimonDexData';
import {
  getDigimonIconSync,
  getDigimonSpritesSync,
  requestDigimonSprites,
} from '../../engine/digiSpriteLoader';
import { rideDirToCardinal, type RideDirKey } from '../../engine/playerAppearanceConfig';
import { townConfig } from '../../engine/townConfig';
import { sfx } from '../../game/sfx';
import { getStoredActiveFollower } from '../../game/storage';
import { mountDexInspector } from './inspector';
import { mountDexRosterPanel } from './rosterPanel';
import { mountDexStageCanvas } from './stageCanvas';
import { DigiDexStore, formatDexDirLabel } from './state';
import type { DexTab, DigiInspectDetail } from './types';

const ZONE_LABELS: Record<string, string> = {
  flame: 'OBSIDIAN CALDERA',
  cyber: 'CYBER CITADEL',
  aqua: 'FROSTSPIRE BAY',
  holy: 'CELESTIA SANCTUM',
  plaza: 'CENTRAL PLAZA',
};

const ATTR_SVG_PATHS: Record<string, string> = {
  Vaccine:
    '<polygon points="6,1 11,4 11,8 6,11 1,8 1,4" fill="#ffffff"/><polygon points="6,3 8.5,6 6,9 3.5,6" fill="#0284c7"/>',
  Virus:
    '<polygon points="6,1 11,10 1,10" fill="#ffffff"/><rect x="5" y="4" width="2" height="3" fill="#be123c"/><rect x="5" y="8" width="2" height="1" fill="#be123c"/>',
  Data:
    '<rect x="2" y="2" width="3" height="3" fill="#ffffff"/><rect x="7" y="2" width="3" height="3" fill="#ffffff"/><rect x="2" y="7" width="3" height="3" fill="#ffffff"/><rect x="7" y="7" width="3" height="3" fill="#ffffff"/>',
  Free:
    '<polygon points="6,1 11,6 6,11 1,6" fill="#ffffff"/><rect x="5" y="5" width="2" height="2" fill="#d97706"/>',
};

export function initDigiDexModal(): void {
  const dialog = document.getElementById('digidex-modal') as HTMLDialogElement | null;
  if (!dialog || dialog.dataset.digiV2Init === 'true') return;
  dialog.dataset.digiV2Init = 'true';

  const store = new DigiDexStore();
  const stage = mountDexStageCanvas(dialog, store);
  const roster = mountDexRosterPanel(dialog, store);

  const closeModal = () => {
    stage.stop();
    roster.disconnect();
    dialog.querySelector('#digidex-help-overlay')?.classList.add('hidden');
    if (dialog.open) dialog.close();
    document.dispatchEvent(new CustomEvent('town:resume'));
    sfx.select();
  };

  const inspector = mountDexInspector(dialog, store, stage, closeModal);
  let requestedHeaderId: string | null = null;

  const syncHeaderAndDeckChrome = () => {
    const item = store.getActiveItem();
    const entry = item.entry;
    const profile = item.profile;
    const placedMap = store.getPlacedMap();
    const isOnMap = Boolean(store.explicitCoords || placedMap.has(entry.id));

    // LEDs
    dialog.querySelector('.dterm-led--link')?.classList.toggle('is-lit', isOnMap);
    dialog.querySelector('.dterm-led--data')?.classList.toggle('is-blinking', stage.isAttackActive());

    // Chips & Title
    const dexNoEl = dialog.querySelector('#digidex-dex-no');
    if (dexNoEl) dexNoEl.textContent = profile.dexNo;
    const titleEl = dialog.querySelector('#digidex-title');
    if (titleEl) titleEl.textContent = entry.name.toUpperCase();
    const subtitleEl = dialog.querySelector('#digidex-subtitle');
    if (subtitleEl) subtitleEl.textContent = entry.title;
    const stageBadge = dialog.querySelector('#digidex-stage-badge');
    if (stageBadge) stageBadge.textContent = entry.stage.toUpperCase();
    const attrBadge = dialog.querySelector('#digidex-attr-badge');
    if (attrBadge) attrBadge.setAttribute('data-attr', entry.attribute);
    const attrText = dialog.querySelector('#digidex-attr-text');
    if (attrText) attrText.textContent = entry.attribute.toUpperCase();
    const attrSvg = attrBadge?.querySelector('svg');
    if (attrSvg) attrSvg.innerHTML = ATTR_SVG_PATHS[entry.attribute] || ATTR_SVG_PATHS.Vaccine;
    const famBadge = dialog.querySelector('#digidex-family-badge');
    if (famBadge) famBadge.textContent = `[${profile.familyCode}]`;
    const sizeBadge = dialog.querySelector('#digidex-size-badge');
    if (sizeBadge) sizeBadge.textContent = getDigimonSizeClassLabel(entry.id).toUpperCase();

    // Header Icon (zero flicker + priority 'high') & ensure full tier upgrade
    const iconBox = dialog.querySelector<HTMLElement>('#digidex-icon-box');
    const cachedSprites = getDigimonSpritesSync(entry.id);
    const needsFullSprites = !cachedSprites || cachedSprites.tier !== 'full';

    if (iconBox) {
      const iconUrl = getDigimonIconSync(entry.id);
      if (iconUrl) {
        if (iconBox.dataset.iconSrc !== iconUrl) {
          iconBox.innerHTML = `<img src="${iconUrl}" alt="${entry.name}" class="w-9 h-9 object-contain" style="image-rendering:pixelated;" />`;
          iconBox.dataset.iconSrc = iconUrl;
        }
      } else {
        delete iconBox.dataset.iconSrc;
        iconBox.textContent = entry.id.slice(0, 2).toUpperCase();
      }
    }

    if (needsFullSprites && requestedHeaderId !== entry.id) {
      requestedHeaderId = entry.id;
      requestDigimonSprites(
        entry.id,
        () => {
          if (dialog.open && store.activeId === entry.id) store.emit({});
        },
        'full',
        'high'
      );
    }

    // Favorite & VS header switches
    dialog.querySelector('#btn-digidex-fav')?.classList.toggle('is-active', isDigiFavorite(entry.id));
    dialog.querySelector('#btn-digidex-vs-quick')?.classList.toggle('is-active', store.stageMode === 'compare');

    // Scan summary
    const summary = getDigiScanSummary(DIGIMON_CATALOG.length);
    const sumEl = dialog.querySelector('#dterm-scan-summary');
    if (sumEl) {
      sumEl.textContent = `SCAN ${summary.scannedCount}/${summary.total} · MAX ${summary.masteredCount}`;
    }

    // Stage Bezel
    const zonePill = dialog.querySelector('#digidex-zone-pill');
    if (zonePill) zonePill.textContent = ZONE_LABELS[entry.elementZone] || 'CENTRAL PLAZA';

    const scanPct = getDigiScanPercent(entry.id);
    const animPill = dialog.querySelector('#digidex-anim-pill');
    if (animPill && !stage.isAttackActive()) {
      animPill.textContent =
        store.stageMode === 'walk'
          ? `WALK · ${formatDexDirLabel(store.walkDir)}`
          : store.stageMode === 'compare'
            ? 'VS DUEL 1:1'
            : `SCAN ${scanPct}%`;
      animPill.className = 'dterm-lcd-tag dterm-lcd-tag--scan';
    }

    dialog.querySelectorAll<HTMLButtonElement>('[data-stage-mode]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-stage-mode') === store.stageMode);
    });
    dialog.querySelector('#btn-digidex-hero-cmp')?.classList.toggle('is-active', store.showHeroCompare);
    dialog.querySelector('#btn-digidex-turn')?.classList.toggle('is-active', store.autoTurn);
    dialog.querySelector('#btn-digidex-crt')?.classList.toggle('is-active', store.showCrt);

    const walkDirsBar = dialog.querySelector('#digidex-walk-dirs');
    walkDirsBar?.classList.toggle('hidden', store.stageMode !== 'walk');

    const dirmodeBtn = dialog.querySelector('#btn-digidex-dirmode');
    if (dirmodeBtn) {
      dirmodeBtn.textContent = store.dirMode === '8d' ? '8D' : '4D';
      dirmodeBtn.classList.toggle('is-active', store.dirMode === '8d');
    }

    dialog.querySelectorAll<HTMLButtonElement>('[data-walk-dir]').forEach((b) => {
      const d = b.getAttribute('data-walk-dir') as RideDirKey | null;
      if (!d) return;
      const isDiag = d === 'ne' || d === 'se' || d === 'sw' || d === 'nw';
      b.classList.toggle('hidden', isDiag && store.dirMode !== '8d');
      b.classList.toggle('is-active', d === store.walkDir);
    });

    // Bottom hardware deck buttons
    const atkBtn = dialog.querySelector('#btn-digidex-attack');
    if (atkBtn) atkBtn.textContent = store.stageMode === 'compare' ? 'CLASH' : 'ATTACK';

    const compBtn = dialog.querySelector('#btn-digidex-companion');
    if (compBtn) {
      const activeComp = getStoredActiveFollower();
      const isPartner = activeComp === entry.id;
      compBtn.textContent = isPartner ? 'REST' : 'PARTNER';
      compBtn.className = isPartner
        ? 'dterm-hw-btn dterm-hw-btn--green'
        : 'dterm-hw-btn dterm-hw-btn--blue';
    }

    const sqdBtn = dialog.querySelector('#btn-digidex-squad-quick');
    if (sqdBtn) {
      const inSquad = getDigiSquad().includes(entry.id);
      sqdBtn.textContent = inSquad ? 'SQD ✓' : 'SQUAD+';
      sqdBtn.classList.toggle('is-active', inSquad);
    }

    // Bay filter active states
    dialog.querySelectorAll<HTMLButtonElement>('[data-tier-filter]').forEach((b) => {
      b.classList.toggle('is-active', (b.getAttribute('data-tier-filter') || 'all') === store.filterTier);
    });
    dialog.querySelectorAll<HTMLButtonElement>('[data-attr-filter]').forEach((b) => {
      b.classList.toggle('is-active', (b.getAttribute('data-attr-filter') || 'all') === store.filterAttr);
    });
  };

  store.subscribe((opts) => {
    if (opts.entryChanged) {
      stage.resetEffects();
      requestedHeaderId = null;
    }
    syncHeaderAndDeckChrome();
    inspector.sync();
    roster.render(Boolean(opts.rebuildRoster));
  });

  // --- Window Dragging + Double-click Re-Center ---
  const resetModalPosition = () => {
    dialog.classList.remove('is-custom-pos');
    dialog.style.left = '';
    dialog.style.top = '';
  };

  const headerEl = dialog.querySelector<HTMLElement>('.dterm-header');
  let winDrag: {
    pointerId: number;
    startX: number;
    startY: number;
    origLeft: number;
    origTop: number;
    maxLeft: number;
    maxTop: number;
  } | null = null;

  headerEl?.addEventListener('dblclick', (e) => {
    if ((e.target as HTMLElement | null)?.closest('button')) return;
    resetModalPosition();
    sfx.select();
  });

  headerEl?.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement | null)?.closest('button')) return;
    const rect = dialog.getBoundingClientRect();
    dialog.classList.add('is-custom-pos');
    dialog.style.left = `${Math.round(rect.left)}px`;
    dialog.style.top = `${Math.round(rect.top)}px`;
    winDrag = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origLeft: rect.left,
      origTop: rect.top,
      maxLeft: Math.max(8, window.innerWidth - rect.width - 8),
      maxTop: Math.max(8, window.innerHeight - rect.height - 8),
    };
    headerEl.classList.add('is-dragging');
    headerEl.setPointerCapture?.(e.pointerId);
  });

  window.addEventListener('pointermove', (e) => {
    if (!winDrag || e.pointerId !== winDrag.pointerId) return;
    const nx = Math.max(8, Math.min(winDrag.maxLeft, winDrag.origLeft + (e.clientX - winDrag.startX)));
    const ny = Math.max(8, Math.min(winDrag.maxTop, winDrag.origTop + (e.clientY - winDrag.startY)));
    dialog.style.left = `${Math.round(nx)}px`;
    dialog.style.top = `${Math.round(ny)}px`;
  });

  const stopWinDrag = (e: PointerEvent) => {
    if (!winDrag || e.pointerId !== winDrag.pointerId) return;
    winDrag = null;
    headerEl?.classList.remove('is-dragging');
  };
  window.addEventListener('pointerup', stopWinDrag);
  window.addEventListener('pointercancel', stopWinDrag);

  // --- Header, Stage Compass & Hardware Deck Bindings ---
  dialog.querySelector('#digidex-close')?.addEventListener('click', closeModal);
  dialog.querySelector('#btn-digidex-prev')?.addEventListener('click', () => roster.stepSelection(-1));
  dialog.querySelector('#btn-digidex-next')?.addEventListener('click', () => roster.stepSelection(1));
  dialog.querySelector('#btn-digidex-rnd')?.addEventListener('click', () => {
    const pick = DIGIMON_CATALOG[Math.floor(Math.random() * DIGIMON_CATALOG.length)];
    if (pick) {
      sfx.select();
      store.setActiveEntry(pick);
    }
  });
  dialog.querySelector('#btn-digidex-fav')?.addEventListener('click', () => {
    sfx.select();
    toggleDigiFavorite(store.activeId);
    store.emit({ rebuildRoster: store.filterSpecial === 'fav' });
  });
  dialog.querySelector('#btn-digidex-vs-quick')?.addEventListener('click', () => {
    sfx.select();
    if (store.stageMode === 'compare') {
      store.stageMode = 'battle';
      if (store.rightTab === 'compare') store.rightTab = 'stats';
    } else {
      store.stageMode = 'compare';
      store.rightTab = 'compare';
    }
    store.emit({});
  });

  const helpOverlay = dialog.querySelector<HTMLElement>('#digidex-help-overlay');
  dialog.querySelector('#btn-digidex-help')?.addEventListener('click', () => {
    sfx.select();
    helpOverlay?.classList.toggle('hidden');
  });
  dialog.querySelector('#digidex-help-close')?.addEventListener('click', () => {
    sfx.select();
    helpOverlay?.classList.add('hidden');
  });

  dialog.querySelector('#btn-digidex-dirmode')?.addEventListener('click', () => {
    sfx.select();
    store.dirMode = store.dirMode === '4d' ? '8d' : '4d';
    if (store.dirMode === '4d') {
      store.walkDir = rideDirToCardinal(store.walkDir);
    }
    store.emit({});
  });

  dialog.querySelectorAll<HTMLButtonElement>('[data-walk-dir]').forEach((b) => {
    b.addEventListener('click', () => {
      const d = b.getAttribute('data-walk-dir') as RideDirKey | null;
      if (!d) return;
      sfx.select();
      store.autoTurn = false;
      store.walkDir = d;
      store.emit({});
    });
  });

  dialog.querySelector('#btn-digidex-attack')?.addEventListener('click', () => stage.triggerAttack());
  dialog.querySelector('#btn-digidex-companion')?.addEventListener('click', () => {
    const activeComp = getStoredActiveFollower();
    const nextId = activeComp === store.activeId ? null : store.activeId;
    if (nextId) boostDigiScanPercent(nextId, 200);
    sfx.confirm();
    window.dispatchEvent(new CustomEvent('digimon:set-companion', { detail: { companionId: nextId } }));
    store.emit({ rebuildRoster: false });
  });
  dialog.querySelector('#btn-digidex-squad-quick')?.addEventListener('click', () => {
    sfx.confirm();
    toggleDigiInSquad(store.activeId);
    store.emit({ rebuildRoster: store.filterSpecial === 'squad' });
  });
  dialog.querySelector('#btn-digidex-ride')?.addEventListener('click', () => {
    boostDigiScanPercent(store.activeId, 200);
    window.dispatchEvent(
      new CustomEvent('digimon:mount-companion', { detail: { companionId: store.activeId } })
    );
    closeModal();
  });
  dialog.querySelector('#btn-digidex-studio')?.addEventListener('click', inspector.openRideStudio);

  // Dialog Cancel, Close, Keyboard Shortcuts
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) closeModal();
  });
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    if (helpOverlay && !helpOverlay.classList.contains('hidden')) {
      helpOverlay.classList.add('hidden');
      return;
    }
    closeModal();
  });
  dialog.addEventListener('close', () => {
    stage.stop();
    roster.disconnect();
    helpOverlay?.classList.add('hidden');
    document.dispatchEvent(new CustomEvent('town:resume'));
  });

  dialog.addEventListener('keydown', (e) => {
    if (
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement ||
      e.target instanceof HTMLSelectElement
    ) {
      return;
    }
    if (e.key === '?' || (e.shiftKey && e.key === '/')) {
      e.preventDefault();
      helpOverlay?.classList.toggle('hidden');
      return;
    }
    if (e.code === 'Space' || e.key.toLowerCase() === 'x') {
      e.preventDefault();
      stage.triggerAttack();
      return;
    }
    if (e.key === 'ArrowLeft' || e.key === '[') {
      e.preventDefault();
      roster.stepSelection(-1);
      return;
    }
    if (e.key === 'ArrowRight' || e.key === ']') {
      e.preventDefault();
      roster.stepSelection(1);
      return;
    }
    const tabByKey: Record<string, DexTab> = { '1': 'data', '2': 'stats', '3': 'compare', '4': 'tune' };
    if (tabByKey[e.key]) {
      e.preventDefault();
      store.rightTab = tabByKey[e.key];
      if (store.rightTab === 'compare') store.stageMode = 'compare';
      else if (store.stageMode === 'compare') store.stageMode = 'battle';
      sfx.select();
      store.emit({});
      return;
    }
    const k = e.key.toLowerCase();
    if (k === 'c') {
      e.preventDefault();
      store.stageMode = store.stageMode === 'compare' ? 'battle' : 'compare';
      if (store.stageMode === 'compare') store.rightTab = 'compare';
      sfx.select();
      store.emit({});
    } else if (k === 'w') {
      e.preventDefault();
      store.stageMode = store.stageMode === 'walk' ? 'battle' : 'walk';
      sfx.select();
      store.emit({});
    } else if (k === 'h') {
      e.preventDefault();
      store.showHeroCompare = !store.showHeroCompare;
      sfx.select();
      store.emit({});
    } else if (k === 't') {
      e.preventDefault();
      store.autoTurn = !store.autoTurn;
      if (store.autoTurn) store.stageMode = 'walk';
      sfx.select();
      store.emit({});
    } else if (k === 'r') {
      e.preventDefault();
      const pick = DIGIMON_CATALOG[Math.floor(Math.random() * DIGIMON_CATALOG.length)];
      if (pick) {
        sfx.select();
        store.setActiveEntry(pick);
      }
    } else if (k === 'f') {
      e.preventDefault();
      sfx.select();
      toggleDigiFavorite(store.activeId);
      store.emit({ rebuildRoster: store.filterSpecial === 'fav' });
    }
  });

  // Open event contract
  window.addEventListener('digimon:open-modal', ((e: CustomEvent<DigiInspectDetail>) => {
    const detail = e.detail;
    let entry = detail?.subType ? store.itemById.get(detail.subType)?.entry : undefined;
    if (!entry) {
      const firstPlaced = townConfig.getBuildings().find((b) => b.kind === 'digimon' && !b.hidden);
      if (firstPlaced) {
        entry = store.itemById.get(firstPlaced.subType || firstPlaced.id)?.entry;
      }
    }
    if (!entry) entry = DIGIMON_CATALOG[0];

    resetModalPosition();
    store.setActiveEntry(entry, detail, true);
    if (!dialog.open) {
      dialog.showModal();
    }
    roster.render(true);
    roster.hydrateVisible();
    document.dispatchEvent(new CustomEvent('town:pause'));
    sfx.select();
    stage.start();
  }) as EventListener);
}
