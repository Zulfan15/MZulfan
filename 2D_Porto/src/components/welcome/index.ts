import { DIGIMON_CATALOG } from '../../engine/digimonCatalog';
import { getDigiScanSummary } from '../../engine/digimonDexData';
import { isCitadelSealUnlocked, type DigiCitadelSealId } from '../../engine/digi/digiCitadelSeals';
import { getYggdrasilConvergenceSummary } from '../../engine/digi/yggdrasilState';
import { sfx } from '../../game/sfx';
import { gameStore, STAMP_MISSIONS } from '../../game/store';
import { navigateWithMapTransition } from '../../lib/mapTransition';
import { computeHandbookProgress } from '../../lib/welcomeHandbookData';

type HandbookTab = 'start' | 'worlds' | 'controls' | 'missions';

const STORAGE_KEY = 'zulfan_town_welcomed';

function readCombinedDexCaughtCount(storeCaughtCount: number): number {
  try {
    const raw = localStorage.getItem('critterdex:v1');
    if (!raw) return storeCaughtCount;
    const parsed = JSON.parse(raw) as { caught?: Record<string, unknown> };
    const localCount = parsed?.caught ? Object.keys(parsed.caught).length : 0;
    return Math.max(storeCaughtCount, localCount);
  } catch {
    return storeCaughtCount;
  }
}

export function initWelcomeHandbook(): void {
  const modal = document.getElementById('welcome-modal') as HTMLDialogElement | null;
  if (!modal || modal.dataset.welcomeV2Init === 'true') return;
  modal.dataset.welcomeV2Init = 'true';

  const tabButtons = Array.from(modal.querySelectorAll<HTMLButtonElement>('[data-whb-tab]'));
  const tabPanes = Array.from(modal.querySelectorAll<HTMLElement>('[data-whb-pane]'));
  const screenEl = modal.querySelector<HTMLElement>('.whb-screen');
  const hideStartupCb = modal.querySelector<HTMLInputElement>('#whb-hide-startup');

  const persistWelcomePreference = () => {
    if (hideStartupCb && !hideStartupCb.checked) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, 'true');
    }
  };

  const closeModalAndMarkSeen = (forceSave = true) => {
    if (forceSave && (!hideStartupCb || hideStartupCb.checked)) {
      localStorage.setItem(STORAGE_KEY, 'true');
    } else {
      persistWelcomePreference();
    }
    if (modal.open) modal.close();
  };

  const switchTab = (next: HandbookTab, playSound = true) => {
    tabButtons.forEach((btn) => {
      const active = btn.dataset.whbTab === next;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    tabPanes.forEach((pane) => {
      pane.hidden = pane.dataset.whbPane !== next;
    });
    if (screenEl) screenEl.scrollTop = 0;
    if (playSound) sfx.select();
  };

  const syncLiveProgress = () => {
    const state = gameStore.getState();
    const dexCaught = readCombinedDexCaughtCount(state.caught.length);
    const digiScan = getDigiScanSummary(DIGIMON_CATALOG.length);
    const ygg = getYggdrasilConvergenceSummary();

    const progress = computeHandbookProgress({
      stampsCount: state.stamps.length,
      badgesCount: state.badges.length,
      dexCaught,
      digiScanned: digiScan.scannedCount,
      citadelSeals: ygg.sealsUnlocked,
      digiTotal: DIGIMON_CATALOG.length,
    });

    const setText = (id: string, text: string) => {
      const el = modal.querySelector<HTMLElement>(`#${id}`);
      if (el) el.textContent = text;
    };

    // Header chips
    setText('whb-chip-stamps', `${state.stamps.length}/${STAMP_MISSIONS.length}`);
    setText('whb-chip-badges', `${state.badges.length}/8`);
    setText('whb-chip-seals', `${ygg.sealsUnlocked}/4`);

    // Start tab Stamp Rally bar
    setText('whb-start-stamp-count', `${state.stamps.length}/${STAMP_MISSIONS.length} (${progress.stampsPct}%)`);
    const fillEl = modal.querySelector<HTMLElement>('#whb-start-stamp-fill');
    if (fillEl) fillEl.style.width = `${progress.stampsPct}%`;
    const vipEl = modal.querySelector<HTMLElement>('#whb-start-vip-tag');
    if (vipEl) {
      vipEl.textContent = progress.vipUnlocked ? 'VIP GOLD BORDER ★ UNLOCKED' : 'REWARD: VIP GOLD BORDER';
      vipEl.classList.toggle('is-unlocked', progress.vipUnlocked);
    }

    // Worlds tab Citadel Seal pips
    modal.querySelectorAll<HTMLElement>('[data-whb-seal-pip]').forEach((pip) => {
      const sealId = pip.dataset.whbSealPip as DigiCitadelSealId | undefined;
      if (!sealId) return;
      pip.classList.toggle('is-lit', isCitadelSealUnlocked(sealId));
    });

    // Missions tab LCD summary
    setText('whb-lcd-stamps', `${state.stamps.length}/${STAMP_MISSIONS.length}`);
    setText('whb-lcd-badges', `${state.badges.length}/8`);
    setText('whb-lcd-dex', `${dexCaught}/12`);
    setText('whb-lcd-digi', `${digiScan.scannedCount}/${DIGIMON_CATALOG.length}`);
    setText('whb-lcd-overall', `${progress.overallPct}%`);

    // Missions tab Stamp checklist rows
    const stampSet = new Set(state.stamps);
    modal.querySelectorAll<HTMLElement>('[data-whb-stamp-row]').forEach((row) => {
      const id = row.dataset.whbStampRow;
      if (!id) return;
      const done = stampSet.has(id);
      row.classList.toggle('is-done', done);
      const badge = row.querySelector<HTMLElement>('[data-whb-stamp-badge]');
      if (badge) badge.textContent = done ? '✓ DONE' : 'OPEN';
    });

    if (hideStartupCb) {
      hideStartupCb.checked = true;
    }
  };

  // Tab bindings & Arrow key navigation
  tabButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const t = (btn.dataset.whbTab as HandbookTab) || 'start';
      switchTab(t, true);
    });
    btn.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const delta = e.key === 'ArrowRight' ? 1 : -1;
      const nextBtn = tabButtons[(idx + delta + tabButtons.length) % tabButtons.length];
      const nextTab = (nextBtn?.dataset.whbTab as HandbookTab) || 'start';
      switchTab(nextTab, true);
      nextBtn?.focus();
    });
  });

  modal.querySelectorAll<HTMLButtonElement>('[data-whb-goto]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTab = (btn.dataset.whbGoto as HandbookTab) || 'start';
      switchTab(nextTab, true);
    });
  });

  // Number shortcuts 1-4 inside Handbook
  modal.addEventListener('keydown', (e) => {
    if (
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement ||
      e.target instanceof HTMLSelectElement
    ) {
      return;
    }
    const byKey: Record<string, HandbookTab> = {
      '1': 'start',
      '2': 'worlds',
      '3': 'controls',
      '4': 'missions',
    };
    const t = byKey[e.key];
    if (t) {
      e.preventDefault();
      switchTab(t, true);
    }
  });

  // Route navigation buttons
  modal.querySelectorAll<HTMLElement>('[data-whb-route]').forEach((el) => {
    el.addEventListener('click', () => {
      const route = el.dataset.whbRoute;
      if (!route) return;
      sfx.door();
      closeModalAndMarkSeen();
      navigateWithMapTransition(route);
    });
  });

  // Tool & modal launcher buttons
  const openModalTarget = (target: string) => {
    sfx.select();
    closeModalAndMarkSeen();
    document.dispatchEvent(new CustomEvent('town:open-modal', { detail: { target } }));
  };

  modal.querySelectorAll<HTMLElement>('[data-whb-tool]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tool = btn.dataset.whbTool;
      if (tool === 'passport' || tool === 'jobfit' || tool === 'map' || tool === 'dex') {
        openModalTarget(tool);
      } else if (tool === 'search') {
        sfx.select();
        closeModalAndMarkSeen();
        window.dispatchEvent(new CustomEvent('town:open-command-palette'));
      } else if (tool === 'book') {
        sfx.select();
        closeModalAndMarkSeen();
        window.dispatchEvent(new CustomEvent('town:open-battle-book', { detail: { tab: 'chart' } }));
      } else if (tool === 'ride-studio') {
        sfx.select();
        closeModalAndMarkSeen();
        window.dispatchEvent(new CustomEvent('ride-studio:open', { detail: {} }));
      }
    });
  });

  const start60sTour = () => {
    sfx.confirm();
    closeModalAndMarkSeen();
    const isTown =
      window.location.pathname === '/' ||
      window.location.pathname === '' ||
      window.location.pathname === '/town/' ||
      window.location.pathname === '/town';
    if (isTown) {
      window.dispatchEvent(new CustomEvent('town:start-tour'));
    } else {
      sessionStorage.setItem('town:start_tour', '1');
      navigateWithMapTransition('/');
    }
  };

  // Preserved button IDs & actions
  modal.querySelector('#welcome-open-passport-btn')?.addEventListener('click', () => openModalTarget('passport'));
  modal.querySelector('#welcome-open-jobfit-btn')?.addEventListener('click', () => openModalTarget('jobfit'));
  modal.querySelector('#welcome-start-tour-btn')?.addEventListener('click', start60sTour);
  modal.querySelector('#whb-footer-tour-btn')?.addEventListener('click', start60sTour);

  // Mission action buttons (navigate to route or open Map/Tour)
  modal.querySelectorAll<HTMLButtonElement>('[data-whb-mission-go]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const route = btn.dataset.whbMissionRoute;
      const missionId = btn.dataset.whbMissionGo;
      if (route) {
        sfx.door();
        closeModalAndMarkSeen();
        navigateWithMapTransition(route);
        return;
      }
      if (missionId === 'battle' || missionId === 'critter') {
        openModalTarget('map');
      } else {
        start60sTour();
      }
    });
  });

  // Dismiss buttons & backdrop
  modal.querySelector('#welcome-explore-btn')?.addEventListener('click', () => {
    sfx.confirm();
    closeModalAndMarkSeen();
  });
  modal.querySelector('#whb-close-btn')?.addEventListener('click', () => {
    sfx.select();
    closeModalAndMarkSeen();
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModalAndMarkSeen();
    }
  });
  modal.addEventListener('cancel', () => {
    persistWelcomePreference();
  });

  // First-time visitor auto-popup
  const hasSeen = localStorage.getItem(STORAGE_KEY);
  const openHandbook = () => {
    syncLiveProgress();
    switchTab('start', false);
    if (!modal.open) modal.showModal();
  };

  const scheduleWelcome = () => {
    if (localStorage.getItem(STORAGE_KEY)) return;
    setTimeout(() => {
      if (!modal.open && document.documentElement.dataset.title !== 'on') {
        openHandbook();
      }
    }, 250);
  };

  if (!hasSeen) {
    if (document.documentElement.dataset.title === 'on') {
      window.addEventListener('town:title-closed', scheduleWelcome, { once: true });
    } else {
      scheduleWelcome();
    }
  }

  // Manual trigger (HUD '?' button, key 'I', etc.)
  document.addEventListener('town:open-modal', (e: Event) => {
    const detail = (e as CustomEvent).detail;
    if (detail?.target === 'welcome' || detail?.target === 'help') {
      syncLiveProgress();
      if (!modal.open) modal.showModal();
    }
  });

  gameStore.subscribe(() => {
    if (modal.open) syncLiveProgress();
  });
}
