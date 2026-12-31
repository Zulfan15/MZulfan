import { DIGIMON_CATALOG, getDigimonById } from '../../engine/digimonCatalog';
import {
  getDigimonSizeClassLabel,
  resolveDigimonOverworldHeight,
} from '../../engine/digimonBodyScale';
import {
  evaluateDigiSquadSynergy,
  formatDigimonDisplayName,
  getDigimonDexProfile,
  getDigiScanSummary,
  getDigiSquad,
  setDigiSquadSlot,
} from '../../engine/digimonDexData';
import { getDigimonIconSync, requestDigimonIcon, supportsTrue8Dir } from '../../engine/digiSpriteLoader';
import {
  getPlayerScale,
  getSavedMountPresetEntries,
  hasCustomRidePosition,
} from '../../engine/playerAppearanceConfig';
import { isCitadelSealUnlocked, type DigiCitadelSealId } from '../../engine/digi/digiCitadelSeals';
import { countPlacedDigimonByBiome } from '../../engine/digi/fileIslandHubData';
import {
  claimYggdrasilBlessing,
  getYggdrasilConvergenceSummary,
  loadYggdrasilState,
  recordYggdrasilPulse,
  YGGDRASIL_DAILY_HARVEST_LIMIT,
  YGGDRASIL_DAILY_SPAR_LIMIT,
} from '../../engine/digi/yggdrasilState';
import { townConfig } from '../../engine/townConfig';
import { COMPANIONS_MAP } from '../../engine/pokemonCompanions';
import { getStoredActiveFollower } from '../../game/storage';
import { gameStore } from '../../game/store';
import { sfx } from '../../game/sfx';
import { mountHubRosterBrowser } from './rosterBrowser';

type HubTab = 'command' | 'yggdrasil' | 'roster' | 'atlas';

const ATTR_PILL_MAP: Record<string, { code: string; cls: string }> = {
  Vaccine: { code: 'VAC', cls: 'is-vac' },
  Virus: { code: 'VIR', cls: 'is-vir' },
  Data: { code: 'DAT', cls: 'is-dat' },
  Free: { code: 'FRE', cls: 'is-fre' },
};

function getActivePartnerId(): string | null {
  return getStoredActiveFollower();
}

function hydratePortraitBox(box: HTMLElement, id: string, name: string, sizePx: number): void {
  const ready = getDigimonIconSync(id);
  const paint = (url: string) => {
    if (!box.isConnected || box.dataset.currentId !== id) return;
    box.innerHTML = '';
    const img = document.createElement('img');
    img.src = url;
    img.alt = name;
    img.decoding = 'async';
    img.style.width = `${sizePx}px`;
    img.style.height = `${sizePx}px`;
    img.style.objectFit = 'contain';
    img.style.imageRendering = 'pixelated';
    box.appendChild(img);
  };

  box.dataset.currentId = id;
  if (ready) {
    paint(ready);
    return;
  }
  box.textContent = name.slice(0, 2).toUpperCase();
  requestDigimonIcon(
    id,
    (url) => paint(url),
    () => box.isConnected && box.dataset.currentId === id
  );
}

export function initFileIslandHub(): void {
  const root = document.getElementById('digi-hub-root');
  if (!root || root.dataset.hubV2Init === 'true') return;
  root.dataset.hubV2Init = 'true';

  const roster = mountHubRosterBrowser(root);
  const tabButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-hub-tab]'));
  const tabPanes = Array.from(root.querySelectorAll<HTMLElement>('[data-hub-pane]'));
  const switchTab = (next: HubTab, playSound = true) => {
    tabButtons.forEach((btn) => {
      const on = btn.dataset.hubTab === next;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    tabPanes.forEach((pane) => {
      const on = pane.dataset.hubPane === next;
      pane.hidden = !on;
    });
    roster.setActive(next === 'roster');
    if (playSound) sfx.select();
  };

  tabButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const t = (btn.dataset.hubTab as HubTab) || 'command';
      switchTab(t, true);
    });
    btn.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const delta = e.key === 'ArrowRight' ? 1 : -1;
      const targetBtn = tabButtons[(idx + delta + tabButtons.length) % tabButtons.length];
      const nextTab = (targetBtn?.dataset.hubTab as HubTab) || 'command';
      switchTab(nextTab, true);
      targetBtn?.focus();
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-hub-goto-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = (btn.dataset.hubGotoTab as HubTab) || 'command';
      switchTab(t, true);
    });
  });

  const refreshHeaderAndTelemetry = () => {
    const summary = getYggdrasilConvergenceSummary();
    const scanSummary = getDigiScanSummary(DIGIMON_CATALOG.length);
    const savedRigs = getSavedMountPresetEntries();
    const buildings = townConfig.getBuildings();
    const placedCount = buildings.filter((b) => b.kind === 'digimon' && !b.hidden).length;

    root.querySelector('.dhub-led--scan')?.classList.toggle('is-lit', scanSummary.scannedCount > 0);
    root.querySelector('.dhub-led--seal')?.classList.toggle('is-lit', summary.sealsUnlocked > 0);

    const setChip = (id: string, val: string) => {
      const el = root.querySelector<HTMLElement>(`#${id}`);
      if (el) el.textContent = val;
    };
    setChip('hub-chip-seals', `${summary.sealsUnlocked}/4`);
    setChip('hub-chip-scan', `${scanSummary.scannedCount}/${DIGIMON_CATALOG.length}`);
    setChip('hub-chip-rigs', String(savedRigs.length));
    setChip('hub-chip-map', String(placedCount));

    // Atlas Biome counts
    const biomeCounts = countPlacedDigimonByBiome(buildings);
    root.querySelectorAll<HTMLElement>('[data-biome-count]').forEach((el) => {
      const bId = el.dataset.biomeCount;
      if (!bId) return;
      el.textContent = `${biomeCounts[bId] ?? 0} PLACED`;
    });
  };

  const refreshPartnerAndSquad = () => {
    const partnerId = getActivePartnerId();
    const partnerEntry = partnerId ? getDigimonById(partnerId) : undefined;
    const pkmCompanion = !partnerEntry && partnerId ? COMPANIONS_MAP[partnerId] : undefined;
    const squadIds = getDigiSquad();
    const synergy = evaluateDigiSquadSynergy(squadIds, DIGIMON_CATALOG);
    const heroPct = Math.round(getPlayerScale() * 100);

    const heroBadgeEl = root.querySelector<HTMLElement>('#hub-hero-scale');
    if (heroBadgeEl) heroBadgeEl.textContent = `${heroPct}%`;

    // Active Partner Bay
    const partnerBox = root.querySelector<HTMLElement>('#hub-partner-card');
    if (partnerBox) {
      if (partnerEntry) {
        const idx = DIGIMON_CATALOG.findIndex((d) => d.id === partnerEntry.id);
        const profile = getDigimonDexProfile(partnerEntry, idx >= 0 ? idx : 0);
        const attrInfo = ATTR_PILL_MAP[partnerEntry.attribute] || ATTR_PILL_MAP.Free;
        const heightPx = resolveDigimonOverworldHeight(partnerEntry.id, partnerEntry.overworldTargetHeight || 32);
        const sizeLabel = getDigimonSizeClassLabel(partnerEntry.id);
        const dirTag = supportsTrue8Dir(partnerEntry) ? '8-DIR' : '4-DIR';
        const seatTag = hasCustomRidePosition(partnerEntry.id) ? 'SEAT ✓' : 'AUTO SEAT';
        const disp = formatDigimonDisplayName(partnerEntry.name);
        const badge3d = disp.is3D ? '<span class="dhub-3d-badge" title="Live 3D Animated Sprite">3D</span>' : '';

        partnerBox.innerHTML = `
          <div class="dhub-partner-top">
            <div class="dhub-partner-well" id="hub-partner-portrait"></div>
            <div class="dhub-partner-info">
              <div class="dhub-partner-title-row">
                <span class="dhub-rrow-dex">${profile.dexNo}</span>
                <strong class="dhub-partner-name">${disp.label}</strong>
                <span class="dhub-attr-pill ${attrInfo.cls}">${attrInfo.code}</span>
                ${badge3d}
              </div>
              <div class="dhub-partner-sub">
                <span title="Overworld sprite height: ${heightPx}px">${sizeLabel}</span>
                <span>·</span>
                <span class="dhub-tag-chip">${dirTag}</span>
                <span class="dhub-tag-chip ${hasCustomRidePosition(partnerEntry.id) ? 'is-ok' : ''}">${seatTag}</span>
              </div>
            </div>
          </div>
          <div class="dhub-partner-actions">
            <button type="button" class="dhub-btn dhub-btn--outline-navy" data-partner-cmd="inspect">INSPECT</button>
            <button type="button" class="dhub-btn dhub-btn--green" data-partner-cmd="ride">RIDE</button>
            <button type="button" class="dhub-btn dhub-btn--outline-orange" data-partner-cmd="studio">TUNE SEAT</button>
            <button type="button" class="dhub-btn dhub-btn--outline-rose" data-partner-cmd="rest">REST</button>
          </div>
        `;
        const portrait = partnerBox.querySelector<HTMLElement>('#hub-partner-portrait');
        if (portrait) hydratePortraitBox(portrait, partnerEntry.id, disp.label, 38);
      } else if (pkmCompanion) {
        const seatTag = hasCustomRidePosition(pkmCompanion.id) ? 'SEAT ✓' : 'AUTO SEAT';
        partnerBox.innerHTML = `
          <div class="dhub-partner-top">
            <div class="dhub-partner-well"><img src="${pkmCompanion.imageSrc}" alt="${pkmCompanion.name}" class="w-9 h-9 object-contain" style="image-rendering:pixelated;" /></div>
            <div class="dhub-partner-info">
              <div class="dhub-partner-title-row">
                <strong class="dhub-partner-name">${pkmCompanion.icon} ${pkmCompanion.name}</strong>
                <span class="dhub-attr-pill is-dat">POKÉMON</span>
              </div>
              <div class="dhub-partner-sub">
                <span>${pkmCompanion.title}</span>
                <span>·</span>
                <span class="dhub-tag-chip ${hasCustomRidePosition(pkmCompanion.id) ? 'is-ok' : ''}">${seatTag}</span>
              </div>
            </div>
          </div>
          <div class="dhub-partner-actions">
            <button type="button" class="dhub-btn dhub-btn--outline-navy" data-partner-cmd="open-dex">DIGIDEX</button>
            <button type="button" class="dhub-btn dhub-btn--green" data-partner-cmd="ride">RIDE</button>
            <button type="button" class="dhub-btn dhub-btn--outline-orange" data-partner-cmd="studio">TUNE SEAT</button>
            <button type="button" class="dhub-btn dhub-btn--outline-rose" data-partner-cmd="rest">REST</button>
          </div>
        `;
      } else {
        partnerBox.innerHTML = `
          <div class="dhub-partner-empty">
            <div>
              <strong class="dhub-partner-empty-title">NO ACTIVE COMPANION</strong>
              <p class="dhub-partner-empty-desc">Select any Digimon in DigiDex v2 to walk beside you or mount across File Island.</p>
            </div>
            <div class="dhub-partner-empty-acts">
              <button type="button" class="dhub-btn dhub-btn--cyan" data-partner-cmd="open-dex">PICK IN DIGIDEX</button>
              <button type="button" class="dhub-btn dhub-btn--outline-orange" data-partner-cmd="open-studio">RIDE STUDIO</button>
            </div>
          </div>
        `;
      }
    }

    // 3-Slot D-Terminal Squad Dock
    const squadGrid = root.querySelector<HTMLElement>('#hub-squad-slots');
    if (squadGrid) {
      squadGrid.innerHTML = '';
      for (let i = 0; i < 3; i++) {
        const slotId = squadIds[i];
        const entry = slotId ? getDigimonById(slotId) : undefined;
        const card = document.createElement('div');
        card.className = entry ? 'dhub-squad-card is-filled' : 'dhub-squad-card is-empty';

        if (entry) {
          const catIdx = DIGIMON_CATALOG.findIndex((d) => d.id === entry.id);
          const profile = getDigimonDexProfile(entry, catIdx >= 0 ? catIdx : 0);
          const attrInfo = ATTR_PILL_MAP[entry.attribute] || ATTR_PILL_MAP.Free;
          const disp = formatDigimonDisplayName(entry.name);
          const badge3d = disp.is3D ? '<span class="dhub-3d-badge">3D</span>' : '';
          card.innerHTML = `
            <div class="dhub-squad-head">
              <span class="dhub-squad-slotno">SLOT 0${i + 1}</span>
              <button type="button" class="dhub-squad-clear" data-squad-clear="${i}" title="Remove from slot">×</button>
            </div>
            <div class="dhub-squad-body" data-squad-open="${entry.id}">
              <div class="dhub-squad-thumb"></div>
              <div class="dhub-squad-meta">
                <strong class="dhub-squad-name">${disp.label}</strong>
                <div class="dhub-squad-stats">
                  <span class="dhub-attr-pill ${attrInfo.cls}">${attrInfo.code}</span>
                  ${badge3d}
                  <span>PWR ${profile.stats.pwr}</span>
                </div>
              </div>
            </div>
          `;
          const thumb = card.querySelector<HTMLElement>('.dhub-squad-thumb');
          if (thumb) hydratePortraitBox(thumb, entry.id, disp.label, 26);
        } else {
          card.innerHTML = `
            <div class="dhub-squad-head">
              <span class="dhub-squad-slotno">SLOT 0${i + 1}</span>
            </div>
            <button type="button" class="dhub-squad-assign" data-squad-assign="1">
              <span>+ ASSIGN IN DIGIDEX</span>
            </button>
          `;
        }
        squadGrid.appendChild(card);
      }
    }

    const synBar = root.querySelector<HTMLElement>('#hub-squad-synergy');
    if (synBar) {
      const hasVac = synergy.attributes.includes('Vaccine');
      const hasVir = synergy.attributes.includes('Virus');
      const hasDat = synergy.attributes.includes('Data');
      const emptyCls = squadIds.length === 0 ? ' is-empty' : '';
      synBar.innerHTML = `
        <span class="dhub-syn-rank${emptyCls}">RANK <strong>${synergy.rank}</strong></span>
        <span class="dhub-syn-pwr">PWR ${synergy.totalPwr} · AVG APT ${synergy.avgApt}</span>
        <span class="dhub-syn-pips">
          <span class="dhub-tri-pip ${hasVac ? 'is-vac' : ''}">VAC</span>
          <span class="dhub-tri-pip ${hasVir ? 'is-vir' : ''}">VIR</span>
          <span class="dhub-tri-pip ${hasDat ? 'is-dat' : ''}">DAT</span>
        </span>
        ${synergy.hasFullTriangle ? '<span class="dhub-syn-tri">FULL TRIANGLE ★</span>' : ''}
      `;
    }
  };

  const refreshYggdrasilDeck = () => {
    const state = loadYggdrasilState();
    const summary = getYggdrasilConvergenceSummary();
    const today = new Date().toISOString().slice(0, 10);
    const blessDone = state.lastBlessingDate === today;

    root.querySelectorAll<HTMLElement>('[data-ygg-seal-pip]').forEach((pip) => {
      const id = pip.dataset.yggSealPip as DigiCitadelSealId | undefined;
      if (!id) return;
      pip.classList.toggle('is-lit', isCitadelSealUnlocked(id));
    });

    root.querySelectorAll<HTMLElement>('[data-ygg-card-status]').forEach((badge) => {
      const id = badge.dataset.yggCardStatus as DigiCitadelSealId | undefined;
      if (!id) return;
      const lit = isCitadelSealUnlocked(id);
      badge.textContent = lit ? 'AWAKENED ★' : 'SEALED';
      badge.classList.toggle('is-lit', lit);
    });

    const convBadge = root.querySelector<HTMLElement>('#ygg-convergence-badge');
    if (convBadge) {
      convBadge.textContent = summary.convergenceActive
        ? '4/4 GRAND CONVERGENCE ★ (+25%)'
        : `${summary.sealsUnlocked}/4 SEALS · CONVERGENCE +25%`;
      convBadge.classList.toggle('is-lit', summary.convergenceActive);
    }

    const setStat = (id: string, text: string) => {
      const el = root.querySelector<HTMLElement>(`#${id}`);
      if (el) el.textContent = text;
    };
    setStat('ygg-stat-seals', `${summary.sealsUnlocked} / 4`);
    setStat('ygg-stat-wins', String(summary.totalBossWins));
    setStat('ygg-stat-charms', `${summary.totalCharmsForged} / 12`);
    const blessedIcon = blessDone ? '✓' : '○';
    setStat(
      'ygg-stat-daily',
      `Bless ${blessedIcon} · Orchard ${state.dailyHarvestCount}/${YGGDRASIL_DAILY_HARVEST_LIMIT} · Spar ${state.dailySparCount}/${YGGDRASIL_DAILY_SPAR_LIMIT}`
    );

    const blessBtn = root.querySelector<HTMLButtonElement>('#btn-ygg-blessing');
    if (blessBtn) {
      blessBtn.disabled = blessDone;
      blessBtn.textContent = blessDone
        ? '✓ BLESSING CLAIMED TODAY'
        : '✨ DAILY BLESSING (+₽200 · +5 BP)';
    }

    const cmdBlessBtn = root.querySelector<HTMLButtonElement>('#hub-cmd-blessing-btn');
    if (cmdBlessBtn) {
      cmdBlessBtn.disabled = blessDone;
      cmdBlessBtn.textContent = blessDone ? '✓ BLESSED TODAY' : '✨ DAILY BLESSING';
    }
    const cmdBlessNote = root.querySelector<HTMLElement>('#hub-cmd-blessing-note');
    if (cmdBlessNote) {
      cmdBlessNote.textContent = `${summary.sealsUnlocked}/4 SEALS · ORCHARD ${state.dailyHarvestCount}/${YGGDRASIL_DAILY_HARVEST_LIMIT} · SPAR ${state.dailySparCount}/${YGGDRASIL_DAILY_SPAR_LIMIT}`;
    }
  };

  const refreshPatrolButton = (explicit?: boolean) => {
    const patrolBtn = root.querySelector<HTMLButtonElement>('#btn-hub-patrol');
    if (!patrolBtn) return;
    const enabled =
      typeof explicit === 'boolean'
        ? explicit
        : typeof localStorage === 'undefined' || localStorage.getItem('digimon:patrol_enabled') !== 'false';
    patrolBtn.classList.toggle('is-active', enabled);
    patrolBtn.setAttribute('aria-checked', enabled ? 'true' : 'false');
    const stateEl = patrolBtn.querySelector<HTMLElement>('#hub-patrol-state');
    if (stateEl) stateEl.textContent = enabled ? 'ON' : 'OFF';
  };

  const triggerDailyBlessing = () => {
    const res = claimYggdrasilBlessing();
    window.dispatchEvent(new CustomEvent('digimon:hub-warp', { detail: { pulse: true } }));
    if (!res.claimed) return;
    sfx.catchSuccess();
    gameStore.healAllParty();
    gameStore.addMoney(200);
    gameStore.addBp(5);
    gameStore.addBagItem('heart_scale', 1);
    if (res.convergenceBonus) {
      gameStore.addBagItem('star_piece', 1);
    }
    window.dispatchEvent(
      new CustomEvent('town:editor-toast', {
        detail: res.convergenceBonus
          ? '✨ Yggdrasil Grand Blessing! +₽200, +5 BP, +1 Heart Scale, +1 Star Piece & 100% Party Heal!'
          : '✨ Yggdrasil Daily Blessing! +₽200, +5 BP, +1 Heart Scale & 100% Party Heal!',
      })
    );
    refreshYggdrasilDeck();
    refreshHeaderAndTelemetry();
  };

  // Workbench toolbar buttons
  root.querySelectorAll<HTMLButtonElement>('[data-hub-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.hubAction;
      if (action === 'digidex') {
        sfx.select();
        window.dispatchEvent(new CustomEvent('digimon:open-modal', { detail: { mode: 'roster' } }));
      } else if (action === 'ride-studio') {
        sfx.select();
        const partnerId = getActivePartnerId();
        window.dispatchEvent(
          new CustomEvent('ride-studio:open', {
            detail: partnerId ? { mountId: partnerId } : {},
          })
        );
      } else if (action === 'patrol') {
        window.dispatchEvent(new CustomEvent('digimon:toggle-patrol', { detail: {} }));
      } else if (action === 'editor') {
        sfx.select();
        window.dispatchEvent(new CustomEvent('town:toggle-editor'));
      } else if (action === 'console') {
        sfx.select();
        const consoleBtn = document.querySelector<HTMLButtonElement>('.town-label[data-id="digidex-console"]');
        if (consoleBtn) {
          consoleBtn.click();
        } else {
          window.dispatchEvent(new CustomEvent('digimon:open-modal', { detail: { mode: 'roster' } }));
        }
      }
    });
  });

  // Partner card delegated clicks
  root.querySelector('#hub-partner-card')?.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-partner-cmd]');
    if (!btn) return;
    const cmd = btn.dataset.partnerCmd;
    const partnerId = getActivePartnerId();

    if (cmd === 'inspect' && partnerId) {
      sfx.select();
      window.dispatchEvent(new CustomEvent('digimon:open-modal', { detail: { subType: partnerId, mode: 'inspect' } }));
    } else if (cmd === 'ride' && partnerId) {
      sfx.confirm();
      window.dispatchEvent(new CustomEvent('digimon:mount-companion', { detail: { companionId: partnerId } }));
    } else if (cmd === 'studio' && partnerId) {
      sfx.select();
      window.dispatchEvent(new CustomEvent('ride-studio:open', { detail: { mountId: partnerId } }));
    } else if (cmd === 'rest') {
      sfx.select();
      window.dispatchEvent(new CustomEvent('digimon:set-companion', { detail: { companionId: null } }));
    } else if (cmd === 'open-dex') {
      sfx.select();
      window.dispatchEvent(new CustomEvent('digimon:open-modal', { detail: { mode: 'roster' } }));
    } else if (cmd === 'open-studio') {
      sfx.select();
      window.dispatchEvent(new CustomEvent('ride-studio:open', { detail: {} }));
    }
  });

  // Squad slots delegated clicks
  root.querySelector('#hub-squad-slots')?.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    const clearBtn = target.closest<HTMLButtonElement>('[data-squad-clear]');
    if (clearBtn) {
      e.stopPropagation();
      const idx = Number(clearBtn.dataset.squadClear) as 0 | 1 | 2;
      if (idx === 0 || idx === 1 || idx === 2) {
        sfx.select();
        setDigiSquadSlot(idx, null);
        refreshPartnerAndSquad();
        roster.refreshStatuses();
      }
      return;
    }

    const assignBtn = target.closest<HTMLButtonElement>('[data-squad-assign]');
    if (assignBtn) {
      sfx.select();
      window.dispatchEvent(new CustomEvent('digimon:open-modal', { detail: { mode: 'roster' } }));
      return;
    }

    const openEl = target.closest<HTMLElement>('[data-squad-open]');
    const id = openEl?.dataset.squadOpen;
    if (id) {
      sfx.select();
      window.dispatchEvent(new CustomEvent('digimon:open-modal', { detail: { subType: id, mode: 'inspect' } }));
    }
  });

  root.querySelector('#btn-ygg-blessing')?.addEventListener('click', triggerDailyBlessing);
  root.querySelector('#hub-cmd-blessing-btn')?.addEventListener('click', triggerDailyBlessing);

  root.querySelector('#btn-ygg-pulse')?.addEventListener('click', () => {
    sfx.confirm();
    recordYggdrasilPulse();
    window.dispatchEvent(new CustomEvent('digimon:hub-warp', { detail: { pulse: true } }));
    window.dispatchEvent(
      new CustomEvent('town:editor-toast', {
        detail: '🌊 Yggdrasil sent a Golden Cyber-Root Pulse across File City Sanctuary!',
      })
    );
    refreshYggdrasilDeck();
    refreshHeaderAndTelemetry();
  });

  root.querySelectorAll<HTMLButtonElement>('[data-ygg-warp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const raw = btn.dataset.yggWarp || '';
      const [xs, ys, ...rest] = raw.split(',');
      const x = Number(xs);
      const y = Number(ys);
      const label = rest.join(',');
      if (Number.isFinite(x) && Number.isFinite(y)) {
        sfx.door();
        window.dispatchEvent(
          new CustomEvent('digimon:hub-warp', { detail: { x, y, label, pulse: true } })
        );
      }
    });
  });

  const syncAll = () => {
    refreshHeaderAndTelemetry();
    refreshPartnerAndSquad();
    refreshYggdrasilDeck();
    roster.refreshStatuses();
  };

  window.addEventListener('digimon:companion-changed', () => {
    refreshPartnerAndSquad();
    refreshHeaderAndTelemetry();
  });
  window.addEventListener('town:follower-changed', () => {
    refreshPartnerAndSquad();
    refreshHeaderAndTelemetry();
  });
  window.addEventListener('digimon:patrol-changed', ((e: CustomEvent<{ enabled?: boolean }>) => {
    refreshPatrolButton(e.detail?.enabled);
  }) as EventListener);
  window.addEventListener('digimon:scale-changed', () => {
    refreshPartnerAndSquad();
    roster.refreshStatuses();
  });
  window.addEventListener('player:appearance-changed', syncAll);
  window.addEventListener('digidex:state-changed', syncAll);

  for (const evName of [
    'digi:yggdrasil-updated',
    'digi:citadel-seals-updated',
    'digi:celestia-updated',
    'digi:frostspire-updated',
    'digi:obsidian-updated',
    'digi:skywind-updated',
  ]) {
    window.addEventListener(evName, () => {
      refreshHeaderAndTelemetry();
      refreshYggdrasilDeck();
    });
  }

  townConfig.subscribe(() => {
    refreshHeaderAndTelemetry();
    roster.refreshStatuses();
  });

  refreshPatrolButton();
  syncAll();
  window.setTimeout(syncAll, 300);
}
