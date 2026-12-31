import { getDigimonById } from '../../engine/digimonCatalog';
import {
  getDigimonIconSync,
  requestDigimonSprites,
  supportsTrue8Dir,
} from '../../engine/digiSpriteLoader';
import {
  getEffectiveRidePosition,
  getResolvedDirAdjustment,
  getSavedMountPresetEntries,
  hasUnsavedMountPresetChanges,
  rideDirToCardinal,
  updateRidePosition,
  type RideDirKey,
} from '../../engine/playerAppearanceConfig';
import { DIGIMON_CATALOG } from '../../engine/digimonCatalog';
import { COMPANIONS } from '../../engine/pokemonCompanions';
import { sfx } from '../../game/sfx';
import { mountInspector } from './inspector';
import { mountOverlays } from './overlays';
import { mountPreviewCanvas } from './previewCanvas';
import { mountRosterPanel } from './rosterPanel';
import {
  BG_MODES,
  RideStudioStore,
  ZOOM_OPTIONS,
  formatDirBadge,
  getCycleDirOrder,
} from './state';
import type { InspectorSectionId } from './types';

export function initRideStudioModal(): void {
  const dialog = document.getElementById('ride-studio-modal') as HTMLDialogElement | null;
  if (!dialog || dialog.dataset.rsV2Init === 'true') return;
  dialog.dataset.rsV2Init = 'true';

  const store = new RideStudioStore();
  const overlays = mountOverlays(dialog, store);
  const preview = mountPreviewCanvas(dialog, store);
  const roster = mountRosterPanel(dialog, store, (opts) => store.emit(opts));
  const inspector = mountInspector(dialog, store, overlays);

  let chordFActiveUntil = 0;
  let lastSavedCountForAppEvt = getSavedMountPresetEntries().length;

  const syncHeaderAndStageChrome = () => {
    const mountId = store.selectedMountId;
    const item = store.getItem(mountId);
    const digiEntry = getDigimonById(mountId);
    const ridePos = getEffectiveRidePosition(mountId);
    const adj = getResolvedDirAdjustment(ridePos, store.activeDir);
    const effPosture = store.getEffectivePosture(mountId, ridePos);
    const dirty = hasUnsavedMountPresetChanges() || store.digiScaleDirty;
    const stats = store.getCalibrationStats();

    // Header LEDs
    const calibLed = dialog.querySelector<HTMLElement>('.rterm-led--calib');
    calibLed?.classList.toggle('is-blinking', dirty);

    // Header Badges
    const dexBadge = dialog.querySelector<HTMLElement>('#rs-dex-badge');
    if (dexBadge) {
      dexBadge.textContent =
        store.editMode === 'hero'
          ? 'HERO'
          : item.entry
            ? `#${String(item.dexNo).padStart(3, '0')}`
            : 'PMD';
    }

    const targetBadge = dialog.querySelector<HTMLElement>('#rs-target-badge');
    if (targetBadge) {
      targetBadge.textContent =
        store.editMode === 'hero' ? 'HERO WALKING' : item.name.toUpperCase();
    }

    const posturePill = dialog.querySelector<HTMLButtonElement>('#rs-posture-badge');
    if (posturePill) {
      posturePill.textContent = effPosture.toUpperCase();
    }

    const dirtyPill = dialog.querySelector<HTMLElement>('#rs-dirty-pill');
    if (dirtyPill) {
      dirtyPill.textContent = dirty ? 'UNSAVED*' : 'SYNCED';
      dirtyPill.className = `rterm-chip rterm-chip--sync ${dirty ? 'is-dirty' : ''}`;
    }

    const progEl = dialog.querySelector<HTMLElement>('#rs-progress-readout');
    if (progEl) {
      progEl.textContent = `CALIBRATED ${stats.calibrated}/${stats.total} · VERIFIED ${stats.verified}`;
    }

    // Icon well (priority 'high' + zero flicker)
    const iconWell = dialog.querySelector<HTMLElement>('#rs-icon-well');
    if (iconWell) {
      const wantTier = store.dirMode === '8d' || store.viewMode === 'octa' ? 'full' : 'overworld';
      const iconUrl = digiEntry ? getDigimonIconSync(digiEntry.id) : null;
      if (iconUrl) {
        if (iconWell.dataset.iconSrc !== iconUrl) {
          iconWell.innerHTML = `<img src="${iconUrl}" alt="${item.name}" class="w-8 h-8 object-contain" style="image-rendering:pixelated;" />`;
          iconWell.dataset.iconSrc = iconUrl;
        }
      } else {
        delete iconWell.dataset.iconSrc;
        iconWell.textContent = mountId.slice(0, 2).toUpperCase();
        if (digiEntry && store.requestedHeaderMountId !== `${digiEntry.id}:${wantTier}`) {
          store.requestedHeaderMountId = `${digiEntry.id}:${wantTier}`;
          requestDigimonSprites(
            digiEntry.id,
            () => {
              if (dialog.open && store.selectedMountId === digiEntry.id) store.emit({});
            },
            wantTier,
            'high'
          );
        }
      }
    }

    const saveBtn = dialog.querySelector<HTMLButtonElement>('#rs-save-btn');
    if (saveBtn) saveBtn.textContent = dirty ? 'SAVE ALL*' : 'SAVE ALL';

    const digidexBtn = dialog.querySelector<HTMLButtonElement>('#rs-digidex-btn');
    if (digidexBtn) digidexBtn.hidden = !digiEntry;

    // Bezel buttons
    dialog.querySelectorAll<HTMLButtonElement>('[data-rs-view]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-rs-view') === store.viewMode);
    });

    const zoomBtn = dialog.querySelector<HTMLButtonElement>('#rs-zoom-btn');
    if (zoomBtn) {
      zoomBtn.textContent = `${ZOOM_OPTIONS[store.singleZoomIdx]}X`;
      zoomBtn.hidden = store.viewMode !== 'single';
    }

    const animBtn = dialog.querySelector<HTMLButtonElement>('#rs-anim-toggle');
    if (animBtn) {
      animBtn.textContent = store.animMode === 'walk' || store.fixedWalkFrame !== null ? 'WALK' : 'IDLE';
      animBtn.classList.toggle('is-active', store.animMode === 'walk' || store.fixedWalkFrame !== null);
    }

    const turnBtn = dialog.querySelector<HTMLButtonElement>('#rs-turn-toggle');
    turnBtn?.classList.toggle('is-active', store.autoTurn);

    const guideBtn = dialog.querySelector<HTMLButtonElement>('#rs-guide-toggle');
    guideBtn?.classList.toggle('is-active', store.showGuide);

    const ghostBtn = dialog.querySelector<HTMLButtonElement>('#rs-ghost-toggle');
    ghostBtn?.classList.toggle('is-active', store.showGhost);

    const crtBtn = dialog.querySelector<HTMLButtonElement>('#rs-crt-toggle');
    crtBtn?.classList.toggle('is-active', store.showCrt);

    const bgBtn = dialog.querySelector<HTMLButtonElement>('#rs-bg-btn');
    if (bgBtn) bgBtn.textContent = BG_MODES[store.bgIdx].toUpperCase();

    const modeBtn = dialog.querySelector<HTMLButtonElement>('#rs-mode-toggle');
    if (modeBtn) {
      modeBtn.textContent = store.editMode === 'hero' ? 'HERO WALK' : 'MOUNT';
      modeBtn.classList.toggle('is-hero', store.editMode === 'hero');
    }

    // Dir turntable
    const dirModeBtn = dialog.querySelector<HTMLButtonElement>('#rs-dirmode-btn');
    if (dirModeBtn) {
      const native8 = digiEntry ? supportsTrue8Dir(digiEntry) : false;
      dirModeBtn.textContent = store.dirMode === '8d' ? (native8 ? '8D✓' : '8D~') : '4D';
      dirModeBtn.classList.toggle('is-active', store.dirMode === '8d');
      dirModeBtn.title = native8
        ? '8-Direction native HD sprites supported'
        : '8-Direction mode (uses cardinal sprites for classic sheets)';
    }

    dialog.querySelectorAll<HTMLButtonElement>('[data-rs-dir]').forEach((b) => {
      const d = b.getAttribute('data-rs-dir') as RideDirKey | null;
      if (!d) return;
      const isDiag = d === 'ne' || d === 'se' || d === 'sw' || d === 'nw';
      b.classList.toggle('hidden', isDiag && store.dirMode !== '8d');
      b.classList.toggle('is-active', d === store.activeDir);
      b.classList.toggle('has-custom', Boolean(ridePos.dirOverrides?.[d]));
    });

    const mirrorBtn = dialog.querySelector<HTMLButtonElement>('#rs-mirror-btn');
    mirrorBtn?.classList.toggle('is-active', ridePos.mirrorSides !== false);

    const undoBtn = dialog.querySelector<HTMLButtonElement>('#rs-undo-btn');
    if (undoBtn) undoBtn.disabled = !store.canUndo();
    const redoBtn = dialog.querySelector<HTMLButtonElement>('#rs-redo-btn');
    if (redoBtn) redoBtn.disabled = !store.canRedo();

    const rideNowBtn = dialog.querySelector<HTMLButtonElement>('#rs-ride-now-btn');
    if (rideNowBtn) {
      rideNowBtn.textContent =
        store.viewMode === 'sandbox' ? 'EXIT SANDBOX' : `RIDE ${item.name.toUpperCase()}`;
    }

    // Dimension pill + Status bar
    const dirLabel = formatDirBadge(store.activeDir);
    const fx = adj.offsetX > 0 ? `+${adj.offsetX}` : String(adj.offsetX);
    const fy = adj.offsetY > 0 ? `+${adj.offsetY}` : String(adj.offsetY);
    const dimPill = dialog.querySelector<HTMLElement>('#rs-dim-readout');
    if (dimPill) {
      dimPill.textContent =
        store.editMode === 'hero'
          ? `HERO · ${dirLabel}`
          : `${dirLabel} · ${fx},${fy} · ${adj.layer.toUpperCase()}`;
    }

    const statusBar = dialog.querySelector<HTMLElement>('#rs-status-msg');
    if (statusBar) {
      if (store.statusMessage) {
        statusBar.textContent = store.statusMessage.text;
        statusBar.className =
          store.statusMessage.tone === 'ok'
            ? 'rterm-status-bar is-ok'
            : store.statusMessage.tone === 'warn'
              ? 'rterm-status-bar is-warn'
              : 'rterm-status-bar';
      } else {
        statusBar.textContent =
          store.viewMode === 'sandbox'
            ? 'Test Ride Sandbox · WASD/Arrows move · Adjust sliders live · Esc exit'
            : 'Drag rider / Click stage · Alt=1px · 1-4/5-8 Dir · A Auto-Fit · ? Help';
        statusBar.className = 'rterm-status-bar';
      }
    }

    // Tabs count
    const savedCount = getSavedMountPresetEntries().length;
    dialog.querySelectorAll<HTMLButtonElement>('[data-rs-tab]').forEach((b) => {
      const t = b.getAttribute('data-rs-tab');
      if (t === 'saved') b.textContent = `★ SAVED (${savedCount})`;
      if (t === 'digimon') b.textContent = `DIGIMON (${DIGIMON_CATALOG.length})`;
      if (t === 'pokemon') b.textContent = `POKÉMON (${COMPANIONS.length})`;
      b.classList.toggle('is-active', t === store.rosterTab);
    });
  };

  store.subscribe((opts) => {
    syncHeaderAndStageChrome();
    inspector.sync();
    roster.render(Boolean(opts.rebuildRoster));
  });

  // --- Window Drag & Double-click Centering ---
  const resetModalPosition = () => {
    dialog.classList.remove('is-custom-pos');
    dialog.style.left = '';
    dialog.style.top = '';
  };

  const headerEl = dialog.querySelector<HTMLElement>('.rterm-header');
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

  // --- Header & Turntable & Primary Actions ---
  const closeModal = () => {
    store.autoTurn = false;
    preview.stop();
    roster.disconnect();
    overlays.closeAll();
    if (dialog.open) dialog.close();
    document.dispatchEvent(new CustomEvent('town:resume'));
  };

  dialog.querySelector('#rs-close-btn')?.addEventListener('click', closeModal);
  dialog.querySelector('#rs-prev-btn')?.addEventListener('click', () => roster.stepSelection(-1));
  dialog.querySelector('#rs-next-btn')?.addEventListener('click', () => roster.stepSelection(1));
  dialog.querySelector('#rs-history-btn')?.addEventListener('click', () => {
    sfx.select();
    overlays.openHistoryPopover();
  });
  dialog.querySelector('#rs-help-btn')?.addEventListener('click', () => {
    sfx.select();
    overlays.openShortcuts();
  });
  dialog.querySelector('#rs-save-btn')?.addEventListener('click', (e) => {
    sfx.select();
    if ((e as MouseEvent).shiftKey) {
      void inspector.saveAllToProject();
    } else {
      overlays.openDiffModal(() => inspector.saveAllToProject());
    }
  });
  dialog.querySelector('#rs-digidex-btn')?.addEventListener('click', () => {
    const entry = getDigimonById(store.selectedMountId);
    if (!entry) return;
    closeModal();
    window.dispatchEvent(new CustomEvent('digimon:open-modal', { detail: { subType: entry.id } }));
  });
  dialog.querySelector('#rs-posture-badge')?.addEventListener('click', () => {
    store.openSection = 'posture';
    inspector.cyclePosture();
  });
  dialog.querySelector('#rs-stage-warn-btn')?.addEventListener('click', () => {
    sfx.select();
    store.openSection = 'check';
    store.emit({});
  });

  dialog.querySelector('#rs-dirmode-btn')?.addEventListener('click', () => {
    sfx.select();
    store.dirMode = store.dirMode === '4d' ? '8d' : '4d';
    if (store.dirMode === '4d' && ['ne', 'se', 'sw', 'nw'].includes(store.activeDir)) {
      store.activeDir = rideDirToCardinal(store.activeDir);
    }
    store.requestedHeaderMountId = null;
    store.emit({});
  });

  dialog.querySelectorAll<HTMLButtonElement>('[data-rs-dir]').forEach((b) => {
    b.addEventListener('click', () => {
      const d = b.getAttribute('data-rs-dir') as RideDirKey | null;
      if (!d) return;
      sfx.select();
      store.autoTurn = false;
      store.activeDir = d;
      window.dispatchEvent(
        new CustomEvent('player:set-facing', { detail: { dir: rideDirToCardinal(d) } })
      );
      store.emit({});
    });
  });

  dialog.querySelector('#rs-mirror-btn')?.addEventListener('click', () => {
    const pre = store.capturePreSnapshot(store.selectedMountId);
    const cur = getEffectiveRidePosition(store.selectedMountId);
    const nextMirror = !(cur.mirrorSides !== false);
    const post = updateRidePosition({ mirrorSides: nextMirror }, store.selectedMountId);
    store.recordHistory(
      `${store.getMountDisplayName(store.selectedMountId)} · L↔R ${nextMirror ? 'ON' : 'OFF'}`,
      store.selectedMountId,
      pre,
      post
    );
    sfx.select();
    store.setStatus(nextMirror ? 'Left ↔ Right side shifts linked.' : 'Left & Right unlinked.');
  });

  dialog.querySelector('#rs-undo-btn')?.addEventListener('click', () => {
    sfx.select();
    store.undo();
  });
  dialog.querySelector('#rs-redo-btn')?.addEventListener('click', () => {
    sfx.select();
    store.redo();
  });
  dialog.querySelector('#rs-autofit-btn')?.addEventListener('click', () => {
    inspector.runAutoFit();
  });

  dialog.querySelector('#rs-ride-now-btn')?.addEventListener('click', () => {
    if (store.viewMode === 'sandbox') {
      sfx.select();
      store.viewMode = 'single';
      preview.sandbox.clearKeys();
      store.emit({});
      return;
    }
    sfx.confirm();
    window.dispatchEvent(
      new CustomEvent('digimon:mount-companion', { detail: { companionId: store.selectedMountId } })
    );
    closeModal();
  });

  // --- Dialog Cancel, Close, Keyboard Shortcuts ---
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    if (overlays.isSubOverlayOpen()) {
      overlays.closeAll();
      return;
    }
    if (store.viewMode === 'sandbox') {
      store.viewMode = 'single';
      preview.sandbox.clearKeys();
      store.emit({});
      return;
    }
    closeModal();
  });

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) closeModal();
  });

  dialog.addEventListener('close', () => {
    store.autoTurn = false;
    preview.stop();
    roster.disconnect();
    overlays.closeAll();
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

    if (store.viewMode === 'sandbox') {
      if (e.key === 'Escape') {
        e.preventDefault();
        store.viewMode = 'single';
        preview.sandbox.clearKeys();
        store.emit({});
        return;
      }
      if (preview.sandbox.handleKeyDown(e.key)) {
        e.preventDefault();
        return;
      }
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) store.redo();
      else store.undo();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      overlays.openDiffModal(() => inspector.saveAllToProject());
      return;
    }

    if (e.key === '?' || (e.shiftKey && e.key === '/')) {
      e.preventDefault();
      if (overlays.isSubOverlayOpen()) overlays.closeAll();
      else overlays.openShortcuts();
      return;
    }

    if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      chordFActiveUntil = performance.now() + 1400;
      store.setStatus('Walk Frame chord: press 1–4 to lock F1..F4', 'info');
      return;
    }

    if (e.key >= '1' && e.key <= '4' && performance.now() <= chordFActiveUntil) {
      e.preventDefault();
      chordFActiveUntil = 0;
      const idx = Number(e.key) - 1;
      store.fixedWalkFrame = idx;
      store.animMode = 'walk';
      store.openSection = 'walk' as InspectorSectionId;
      sfx.select();
      store.setStatus(`Locked Walk Frame F${idx + 1}/4 for editing.`);
      return;
    }

    const dirKeyMap: Record<string, RideDirKey> = {
      '1': 'up',
      '2': 'down',
      '3': 'left',
      '4': 'right',
      '5': 'ne',
      '6': 'se',
      '7': 'sw',
      '8': 'nw',
    };
    if (dirKeyMap[e.key]) {
      e.preventDefault();
      const targetDir = dirKeyMap[e.key];
      if (['ne', 'se', 'sw', 'nw'].includes(targetDir)) store.dirMode = '8d';
      store.autoTurn = false;
      store.activeDir = targetDir;
      window.dispatchEvent(
        new CustomEvent('player:set-facing', { detail: { dir: rideDirToCardinal(targetDir) } })
      );
      sfx.select();
      store.emit({});
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const modes: Array<typeof store.viewMode> = ['single', 'quad', 'octa'];
      const curIdx = modes.indexOf(store.viewMode);
      store.viewMode = modes[(curIdx + 1) % modes.length];
      if (store.viewMode === 'octa') store.dirMode = '8d';
      sfx.select();
      store.emit({});
      return;
    }

    if (e.key === '[') {
      e.preventDefault();
      roster.stepSelection(-1);
      return;
    }
    if (e.key === ']') {
      e.preventDefault();
      roster.stepSelection(1);
      return;
    }
    if (e.code === 'Space') {
      e.preventDefault();
      store.fixedWalkFrame = null;
      store.animMode = store.animMode === 'idle' ? 'walk' : 'idle';
      sfx.select();
      store.emit({});
      return;
    }
    const lower = e.key.toLowerCase();
    if (lower === 'g') {
      e.preventDefault();
      store.showGuide = !store.showGuide;
      sfx.select();
      store.emit({});
      return;
    }
    if (lower === 't') {
      e.preventDefault();
      store.autoTurn = !store.autoTurn;
      sfx.select();
      store.emit({});
      return;
    }
    if (lower === 'p') {
      e.preventDefault();
      inspector.cyclePosture();
      return;
    }
    if (lower === 'a' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      inspector.runAutoFit();
      return;
    }
    if (lower === 'v' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      inspector.toggleVerified();
      return;
    }

    const arrowMap: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    const delta = arrowMap[e.key];
    if (delta && store.editMode === 'mount') {
      e.preventDefault();
      const step = e.altKey ? 1 : e.shiftKey ? 4 : 2;
      const dirArrowBtn = dialog.querySelector<HTMLButtonElement>(
        `[data-rs-nudge="${delta[0]},${delta[1]}"]`
      );
      if (dirArrowBtn) {
        dirArrowBtn.dispatchEvent(new MouseEvent('click', { altKey: e.altKey, bubbles: false }));
        void getCycleDirOrder;
        void step;
      }
    }
  });

  dialog.addEventListener('keyup', (e) => {
    if (store.viewMode === 'sandbox') {
      preview.sandbox.handleKeyUp(e.key);
    }
  });

  // --- Open Event + External Sync ---
  window.addEventListener('ride-studio:open', (e: Event) => {
    const ce = e as CustomEvent<{
      mountId?: string | null;
      dir?: RideDirKey;
      tab?: 'saved' | 'all';
    }>;
    const savedEntries = getSavedMountPresetEntries();
    const savedFirst = savedEntries[0]?.mountId;

    if (ce.detail?.mountId) {
      store.selectedMountId = ce.detail.mountId.toLowerCase();
      store.editMode = 'mount';
    } else if (savedFirst) {
      store.selectedMountId = savedFirst;
      store.editMode = 'mount';
    } else {
      store.selectedMountId = 'lancelomon';
    }

    if (ce.detail?.dir) {
      store.activeDir = ce.detail.dir;
    }
    if (ce.detail?.tab === 'all') {
      store.rosterTab = 'digimon';
    } else {
      store.rosterTab = savedEntries.length > 0 ? 'saved' : 'digimon';
    }

    store.statusMessage = null;
    store.requestedHeaderMountId = null;
    store.runtimeMetricsByDir = {};
    store.fixedWalkFrame = null;
    store.clearHistory();
    lastSavedCountForAppEvt = savedEntries.length;

    resetModalPosition();
    store.emit({ rebuildRoster: true });
    if (!dialog.open) {
      dialog.showModal();
    }
    document.dispatchEvent(new CustomEvent('town:pause'));
    preview.start();
  });

  window.addEventListener('player:appearance-changed', () => {
    if (!dialog.open) return;
    const curCount = getSavedMountPresetEntries().length;
    const changed = curCount !== lastSavedCountForAppEvt;
    lastSavedCountForAppEvt = curCount;
    store.emit({ rebuildRoster: changed });
  });
}
