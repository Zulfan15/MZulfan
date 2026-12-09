import { gameStore, type GameState } from '../store';
import { sfx } from '../sfx';
import { renderPokemonItemIcon } from '../pokemonItemIcons';
import { renderPokemonMiniSprite } from '../pokemonSpriteHelper';
import {
  LIGHTHOUSE_TRAINER_ID,
  buildLighthouseGuardianTrainer,
  canChannelLighthouseDirectly,
  completeLighthouseQuest,
  getDailyDiveUsesToday,
  getWestSeaChartProgress,
  loadWorldSideQuests,
} from '../worldSideQuests';
import { WEST_SEA_DIVE_SPOTS } from '../../engine/world/townGeography';
import {
  LIGHTHOUSE_BEAM_MODES,
  LIGHTHOUSE_HORIZON_SECTORS,
  LIGHTHOUSE_REMATCH_TRAINER_ID,
  LIGHTHOUSE_SUPPLY_SHOP,
  SIGNAL_LAMP_COLORS,
  SIGNAL_LAMP_TIERS,
  WEST_SEA_ENCOUNTER_FORECAST,
  buildLighthouseRematchTrainer,
  buyLighthouseSupplyItem,
  careForLighthouseAmphy,
  claimLighthouseDailyStampBonus,
  claimSignalLampReward,
  generateSignalSequence,
  getLighthouseKeeperRank,
  getTodayScannedSectors,
  loadLighthouseState,
  markLighthouseDailyTask,
  recordJasmineLighthouseWin,
  scanHorizonSector,
  setLighthouseBeamMode,
  type LighthouseBeamMode,
  type LighthouseSectorId,
  type SignalColorId,
  type SignalTierId,
} from '../lighthouseSystems';
import {
  flashLighthouseSignalLamp,
  setHighlightedLighthouseStation,
  syncLighthouseVisualState,
  triggerLighthouseAnimation,
} from '../../engine/lighthouseScene';

type LighthouseTab = 'beacon' | 'signal' | 'sonar' | 'telescope' | 'supply';

function escHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function hydrateItemIcons(root: ParentNode) {
  root.querySelectorAll<HTMLCanvasElement>('[data-item-icon]').forEach((el) => {
    const key = el.getAttribute('data-item-icon');
    if (key) renderPokemonItemIcon(el, key);
  });
}

function navigateToWestSea(x: number, y: number, autoSurf: boolean) {
  markLighthouseDailyTask('trial');
  sfx.door();
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.setItem('town:respawn', `${x},${y},${x <= 11 ? 'left' : 'down'}`);
    sessionStorage.setItem('town:fly_anim', '1');
    if (autoSurf) {
      sessionStorage.setItem('town:auto_surf', '1');
    } else {
      sessionStorage.removeItem('town:auto_surf');
    }
  }
  window.location.href = '/';
}

export function initLighthousePage(): (() => void) | null {
  const root = document.getElementById('lighthouse-root');
  if (!root) return null;

  hydrateItemIcons(root);

  const tabBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-lh-tab]'));
  const panes = Array.from(root.querySelectorAll<HTMLElement>('[data-lh-pane]'));

  const chipBeaconBtn = document.getElementById('lh-chip-beacon');
  const chipRankBtn = document.getElementById('lh-chip-rank');
  const chipSonarBtn = document.getElementById('lh-chip-sonar');
  const beaconChipEl = document.getElementById('lh-beacon-chip');
  const rankChipEl = document.getElementById('lh-rank-chip');
  const sonarChipEl = document.getElementById('lh-sonar-chip');
  const bpChipEl = document.getElementById('lh-bp-chip');
  const walletChipEl = document.getElementById('lh-wallet-chip');

  const lcdLanternEl = document.getElementById('lh-lcd-lantern');
  const lcdModeEl = document.getElementById('lh-lcd-mode');
  const lcdAmphyEl = document.getElementById('lh-lcd-amphy');
  const lcdWinsEl = document.getElementById('lh-lcd-wins');

  const partyRowEl = document.getElementById('lh-party-row');
  const healBtn = document.getElementById('lh-heal-btn') as HTMLButtonElement | null;
  const scoutHeadingEl = document.getElementById('lh-scout-heading');
  const jasmineRosterEl = document.getElementById('lh-jasmine-roster');
  const beaconDescEl = document.getElementById('lh-beacon-desc');
  const channelBtn = document.getElementById('lh-channel-btn') as HTMLButtonElement | null;
  const battleBtn = document.getElementById('lh-jasmine-btn') as HTMLButtonElement | null;
  const beamModeBarEl = document.getElementById('lh-beam-modes');
  const amphyBtn = document.getElementById('lh-amphy-btn') as HTMLButtonElement | null;
  const amphyHeartsEl = document.getElementById('lh-amphy-hearts');
  const amphyNextEl = document.getElementById('lh-amphy-next');
  const amphyStatusEl = document.getElementById('lh-amphy-status');

  // Signal Lamp Mini-Game elements
  const sigTotalEl = document.getElementById('lh-sig-total');
  const sigTodayEl = document.getElementById('lh-sig-today');
  const sigStreakEl = document.getElementById('lh-sig-streak');
  const sigTierDescEl = document.getElementById('lh-sig-tier-desc');
  const sigLensEl = document.getElementById('lh-signal-lens');
  const sigPipsEl = document.getElementById('lh-signal-progress');
  const sigPromptEl = document.getElementById('lh-signal-prompt');
  const sigStartBtn = document.getElementById('lh-sig-start-btn') as HTMLButtonElement | null;
  const sigReplayBtn = document.getElementById('lh-sig-replay-btn') as HTMLButtonElement | null;
  const sigKeyBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-sig-color]'));
  const sigTierBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-sig-tier]'));

  // Sonar & Telescope
  const sonarBannerEl = document.getElementById('lh-sonar-banner');
  const sonarListEl = document.getElementById('lh-sonar-list');
  const sectorListEl = document.getElementById('lh-sector-list');
  const forecastListEl = document.getElementById('lh-forecast-list');

  // Supply & Logbook
  const rankTitleEl = document.getElementById('lh-rank-title');
  const discountPillEl = document.getElementById('lh-discount-pill');
  const rankFillEl = document.getElementById('lh-rank-fill');
  const rankPtsEl = document.getElementById('lh-rank-pts');
  const dailyStampsEl = document.getElementById('lh-daily-stamps');
  const claimStampBtn = document.getElementById('lh-claim-stamp-btn') as HTMLButtonElement | null;
  const supplyListEl = document.getElementById('lh-supply-list');
  const milestonesEl = document.getElementById('lh-milestones-grid');

  // Dialogue
  const dlgSpeakerEl = document.getElementById('lh-dialogue-speaker');
  const dlgTextEl = document.getElementById('lh-dialogue-text');

  let currentDiscountPct = 0;
  let signalTier: SignalTierId = 'sloop';
  let signalSequence: SignalColorId[] = [];
  let signalInputIdx = 0;
  let signalPhase: 'idle' | 'showing' | 'input' = 'idle';
  const activeTimers: number[] = [];

  const clearSignalTimers = () => {
    while (activeTimers.length > 0) {
      const id = activeTimers.pop();
      if (id !== undefined) window.clearTimeout(id);
    }
  };

  const setDialogue = (speaker: string, text: string) => {
    if (dlgSpeakerEl) dlgSpeakerEl.textContent = `${speaker}: `;
    if (dlgTextEl) dlgTextEl.textContent = text;
  };

  const tabDefaultStation: Record<LighthouseTab, string> = {
    beacon: 'beacon-core',
    signal: 'beacon-core',
    sonar: 'aqua-sonar',
    telescope: 'ocean-telescope',
    supply: 'maritime-logbook',
  };

  const switchTab = (next: LighthouseTab, focusPropId?: string) => {
    tabBtns.forEach((btn) => {
      const match = btn.getAttribute('data-lh-tab') === next;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });
    panes.forEach((pane) => {
      const match = pane.getAttribute('data-lh-pane') === next;
      pane.hidden = !match;
    });
    setHighlightedLighthouseStation(focusPropId || tabDefaultStation[next]);
  };

  const setSignalKeysEnabled = (enabled: boolean) => {
    sigKeyBtns.forEach((b) => {
      b.disabled = !enabled;
    });
  };

  const renderSignalPips = () => {
    if (!sigPipsEl) return;
    if (signalSequence.length === 0) {
      sigPipsEl.innerHTML = '';
      return;
    }
    sigPipsEl.innerHTML = signalSequence
      .map((_, i) => `<span class="lh-sig-pip ${i < signalInputIdx ? 'is-hit' : ''}"></span>`)
      .join('');
  };

  const pulseSignalLens = (colorId: SignalColorId, durationMs = 360) => {
    const spec = SIGNAL_LAMP_COLORS.find((c) => c.id === colorId) || SIGNAL_LAMP_COLORS[0];
    flashLighthouseSignalLamp(spec.hex, durationMs);
    const keyBtn = sigKeyBtns.find((b) => b.getAttribute('data-sig-color') === colorId);
    if (sigLensEl) {
      sigLensEl.style.backgroundColor = spec.hex;
      sigLensEl.style.borderColor = '#ffffff';
      sigLensEl.textContent = spec.label;
      sigLensEl.classList.add('is-lit');
    }
    keyBtn?.classList.add('is-flash');
    sfx.blip();

    const tid = window.setTimeout(() => {
      if (sigLensEl) {
        sigLensEl.style.backgroundColor = '#0f172a';
        sigLensEl.style.borderColor = '#f59e0b';
        sigLensEl.textContent = signalPhase === 'input' ? 'YOUR TURN' : 'BEACON';
        sigLensEl.classList.remove('is-lit');
      }
      keyBtn?.classList.remove('is-flash');
    }, durationMs);
    activeTimers.push(tid);
  };

  const playSignalPattern = (seq: SignalColorId[]) => {
    clearSignalTimers();
    signalPhase = 'showing';
    signalInputIdx = 0;
    renderSignalPips();
    setSignalKeysEnabled(false);
    if (sigStartBtn) sigStartBtn.disabled = true;
    if (sigReplayBtn) sigReplayBtn.disabled = true;
    if (sigPromptEl) sigPromptEl.textContent = 'Watch the Fresnel Lamp flashes carefully...';
    if (sigLensEl) sigLensEl.textContent = 'WATCH';

    seq.forEach((colorId, idx) => {
      const startTid = window.setTimeout(() => {
        pulseSignalLens(colorId, 340);
      }, 420 + idx * 540);
      activeTimers.push(startTid);
    });

    const readyTid = window.setTimeout(() => {
      signalPhase = 'input';
      setSignalKeysEnabled(true);
      if (sigStartBtn) sigStartBtn.disabled = false;
      if (sigReplayBtn) sigReplayBtn.disabled = false;
      if (sigLensEl) sigLensEl.textContent = 'YOUR TURN';
      if (sigPromptEl) {
        sigPromptEl.textContent = `Repeat all ${seq.length} color flashes in order to guide the vessel safely!`;
      }
    }, 480 + seq.length * 540);
    activeTimers.push(readyTid);
  };

  const renderState = (gs: GameState = gameStore.getState()) => {
    const quests = loadWorldSideQuests();
    const chart = getWestSeaChartProgress();
    const lhState = loadLighthouseState();
    const todayScanned = getTodayScannedSectors(lhState);
    const todayDate = new Date();
    const todayKey = `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, '0')}-${String(todayDate.getDate()).padStart(2, '0')}`;
    const amphyDoneToday = lhState.amphyCareDate === todayKey;
    const isLit = quests.lighthouseLit;

    syncLighthouseVisualState({
      lit: isLit,
      beamMode: lhState.beamMode,
      amphyCared: amphyDoneToday,
    });

    const rank = getLighthouseKeeperRank({
      lighthouseLit: isLit,
      jasmineWins: lhState.jasmineWins,
      chartCount: chart.count,
      whirlCleared: quests.whirlSanctumCleared,
      totalScans: lhState.totalScans,
      shipsGuided: lhState.shipsGuided,
    });
    currentDiscountPct = rank.discountPct;

    const modeMeta = LIGHTHOUSE_BEAM_MODES.find((m) => m.id === lhState.beamMode) || LIGHTHOUSE_BEAM_MODES[0];

    if (beaconChipEl) beaconChipEl.textContent = isLit ? 'LIT' : 'DIM';
    if (rankChipEl) rankChipEl.textContent = rank.discountPct > 0 ? `${rank.title.toUpperCase()} (-${rank.discountPct}%)` : rank.title.toUpperCase();
    if (sonarChipEl) sonarChipEl.textContent = `${chart.count}/3`;
    if (bpChipEl) bpChipEl.textContent = String(gs.bp || 0);
    if (walletChipEl) walletChipEl.textContent = `₽${gs.pokedollars}`;

    if (lcdLanternEl) lcdLanternEl.textContent = isLit ? 'ACTIVE' : 'DIMMED';
    if (lcdModeEl) lcdModeEl.textContent = modeMeta.shortLabel;
    if (lcdAmphyEl) lcdAmphyEl.textContent = `${lhState.amphyBond}/5`;
    if (lcdWinsEl) lcdWinsEl.textContent = String(lhState.jasmineWins);

    // Party Lead Selector (authentic shared .pkm-pk-chip)
    if (partyRowEl) {
      if (gs.party.length === 0) {
        partyRowEl.innerHTML = '<span style="font-size:0.72rem;color:#64748b;">No Pokémon in Party yet.</span>';
      } else {
        partyRowEl.innerHTML = gs.party
          .map((mon, idx) => {
            const isLead = idx === 0;
            const hpPct = mon.maxHp > 0 ? Math.max(0, Math.min(100, Math.round((mon.hp / mon.maxHp) * 100))) : 100;
            return `
              <button type="button" class="pkm-pk-chip ${isLead ? 'is-active' : ''}" data-lh-lead="${idx}" title="Set ${escHtml(mon.name)} as Party Lead">
                <canvas width="24" height="24" data-mini-sid="${escHtml(mon.speciesId)}" data-mini-type="${escHtml(mon.type)}" data-mini-col="${escHtml(mon.color)}" data-mini-shiny="${mon.isShiny ? '1' : '0'}"></canvas>
                <span><strong>${escHtml(mon.name)}</strong> Lv.${mon.level} · ${hpPct}%</span>
              </button>
            `;
          })
          .join('');
        partyRowEl.querySelectorAll<HTMLCanvasElement>('[data-mini-sid]').forEach((cv) => {
          renderPokemonMiniSprite(cv, {
            speciesId: cv.dataset.miniSid || 'pikachu',
            type: cv.dataset.miniType,
            color: cv.dataset.miniCol,
            isShiny: cv.dataset.miniShiny === '1',
          });
        });
      }
    }

    // Keeper Jasmine Scout Preview Roster
    const leadLv = Math.max(16, gs.party[0]?.level || 20);
    const scoutTrainer = isLit ? buildLighthouseRematchTrainer(leadLv) : buildLighthouseGuardianTrainer(leadLv);
    if (scoutHeadingEl) {
      scoutHeadingEl.textContent = isLit
        ? 'KEEPER JASMINE · MASTER 3V3 SQUAD (+₽450 & +10 BP)'
        : 'KEEPER JASMINE · BEACON TRIAL 2V2 (+AQUA SONAR)';
    }
    if (jasmineRosterEl) {
      jasmineRosterEl.innerHTML = scoutTrainer.team
        .map((mon) => {
          const typeStr = String(mon.type || 'Electric');
          const secondPill =
            mon.critterId === 'archaludon'
              ? '<span class="pkm-type pkm-type--dragon">DRAGON</span>'
              : mon.critterId === 'magnezone'
                ? '<span class="pkm-type pkm-type--steel">STEEL</span>'
                : mon.critterId === 'rotom'
                  ? '<span class="pkm-type pkm-type--ghost">GHOST</span>'
                  : '';
          return `
            <div class="lh-scout-card">
              <canvas width="28" height="28" data-scout-sid="${escHtml(mon.critterId || 'rotom')}" data-scout-type="${escHtml(typeStr)}" style="width:26px;height:26px;image-rendering:pixelated;flex-shrink:0;"></canvas>
              <div class="lh-scout-meta">
                <span class="lh-scout-name">${escHtml(mon.name)} <span style="font-family:var(--font-mono,monospace);color:#475569;">Lv.${mon.level}</span></span>
                <div style="display:flex;gap:3px;flex-wrap:wrap;">
                  <span class="pkm-type pkm-type--${typeStr.toLowerCase()}">${escHtml(typeStr.toUpperCase())}</span>
                  ${secondPill}
                </div>
              </div>
            </div>
          `;
        })
        .join('');
      jasmineRosterEl.querySelectorAll<HTMLCanvasElement>('[data-scout-sid]').forEach((cv) => {
        renderPokemonMiniSprite(cv, {
          speciesId: cv.dataset.scoutSid || 'rotom',
          type: cv.dataset.scoutType,
        });
      });
    }

    const canChannel = canChannelLighthouseDirectly(gs.party);
    if (beaconDescEl) {
      beaconDescEl.innerHTML = isLit
        ? `<strong>Fresnel Beacon Lit (${escHtml(modeMeta.label)})!</strong> Rotate searchlight color below or challenge Jasmine's 3v3 Master Squad.`
        : canChannel
          ? '<strong>Lantern Dimmed!</strong> Channel Electric/Fire/Psychic/Dragon energy or defeat <strong>Keeper Jasmine 2v2</strong> to unlock Aqua Sonar!'
          : '<strong>Lantern Dimmed!</strong> Bring Electric/Fire/Psychic/Dragon Pokémon or defeat <strong>Keeper Jasmine 2v2</strong> to unlock Aqua Sonar!';
    }
    if (channelBtn) {
      channelBtn.hidden = isLit;
      channelBtn.disabled = !canChannel;
    }
    if (battleBtn) {
      battleBtn.textContent = isLit ? 'MASTER REMATCH 3V3 (+10 BP)' : 'CHALLENGE JASMINE 2V2';
      battleBtn.className = isLit ? 'pkm-btn pkm-btn--sm pkm-btn--gold' : 'pkm-btn pkm-btn--sm pkm-btn--red';
    }
    if (beamModeBarEl) {
      beamModeBarEl.hidden = !isLit;
      beamModeBarEl.querySelectorAll<HTMLButtonElement>('[data-beam-mode]').forEach((btn) => {
        const mode = btn.getAttribute('data-beam-mode') as LighthouseBeamMode;
        btn.classList.toggle('is-active', mode === lhState.beamMode);
      });
    }

    // Amphy 5-Heart Bond Bar
    if (amphyHeartsEl) {
      amphyHeartsEl.textContent = `${'♥'.repeat(lhState.amphyBond)}${'○'.repeat(5 - lhState.amphyBond)}`;
    }
    if (amphyNextEl) {
      amphyNextEl.textContent =
        lhState.amphyBond < 3
          ? 'LV.3: STAR PIECE'
          : lhState.amphyBond < 5
            ? 'LV.5: THUNDER STONE'
            : 'MAX BOND ★';
      amphyNextEl.classList.toggle('is-owned', lhState.amphyBond >= 5);
    }
    if (amphyStatusEl) {
      amphyStatusEl.textContent = amphyDoneToday
        ? 'Amphy radiates golden warmth today! Click to heal Party 100% anytime.'
        : 'Give Secret Medicine today for +₽150, Lead Bond +6, Amphy ♥ +1 & Full Heal!';
    }
    if (amphyBtn) {
      amphyBtn.textContent = amphyDoneToday ? 'PAT AMPHY (+HEAL)' : 'GIVE MEDICINE (+₽150)';
    }

    // Signal Lamp Tab Telemetry
    if (sigTotalEl) sigTotalEl.textContent = `${lhState.shipsGuided} SHIPS`;
    if (sigTodayEl) sigTodayEl.textContent = `${Math.min(3, lhState.signalGuidedToday)}/3 PAYOUTS`;
    if (sigStreakEl) sigStreakEl.textContent = `${lhState.signalBestStreak} FLASHES`;
    const activeTierMeta = SIGNAL_LAMP_TIERS.find((t) => t.id === signalTier) || SIGNAL_LAMP_TIERS[0];
    if (sigTierDescEl) sigTierDescEl.textContent = `${activeTierMeta.name} · ${activeTierMeta.desc}`;
    sigTierBtns.forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-sig-tier') === signalTier);
    });

    // Sonar Tab: Sea Destinations (.pkm-shop-row)
    if (sonarBannerEl) {
      const hasMask = gameStore.hasKeyItem('dive_mask');
      const hasSonar = gameStore.hasKeyItem('aqua_sonar');
      sonarBannerEl.innerHTML = `
        <span>CHARTED: <strong>${chart.count}/3</strong></span>
        <span>AQUA SONAR: <strong>${hasSonar ? 'ONLINE' : 'STANDBY'}</strong></span>
        <span>DIVE MASK: <strong>${hasMask ? '2X/DAY' : '1X/DAY'}</strong></span>
      `;
    }

    if (sonarListEl) {
      const hasMask = gameStore.hasKeyItem('dive_mask');
      const maxDives = hasMask ? 2 : 1;
      const cards: Array<{
        title: string;
        coords: string;
        iconKey: string;
        status: string;
        done: boolean;
        x: number;
        y: number;
        autoSurf: boolean;
        btnLabel: string;
      }> = [
        {
          title: "Captain Briney's Beach House Wharf",
          coords: '(17, 44) · Coast Hub',
          iconKey: 'super_rod',
          status: quests.boathouseCompleted ? 'MASK UNLOCKED' : `CHART ${chart.count}/3`,
          done: quests.boathouseCompleted,
          x: 17,
          y: 44,
          autoSurf: false,
          btnLabel: 'WALK →',
        },
        {
          title: 'Whirl Islands Silver Sanctum',
          coords: '(5, 21) · Lugia Altar',
          iconKey: 'dawn_stone',
          status: quests.whirlSanctumCleared
            ? 'SILVER CREST'
            : chart.state.boathouseCharted.whirl
              ? 'CHARTED'
              : 'OPEN',
          done: quests.whirlSanctumCleared || chart.state.boathouseCharted.whirl,
          x: 5,
          y: 21,
          autoSurf: true,
          btnLabel: 'SURF →',
        },
        {
          title: 'Coral Treasure Islet Dock',
          coords: '(4, 48) · Daily Salvage',
          iconKey: 'pearl',
          status: chart.state.boathouseCharted.coralIslet ? 'CHARTED' : 'OPEN',
          done: chart.state.boathouseCharted.coralIslet,
          x: 4,
          y: 48,
          autoSurf: true,
          btnLabel: 'SURF →',
        },
        ...WEST_SEA_DIVE_SPOTS.map((spot) => {
          const used = getDailyDiveUsesToday(spot.id);
          const left = Math.max(0, maxDives - used);
          return {
            title: spot.name,
            coords: `(${spot.x}, ${spot.y}) · Abyssal Trench`,
            iconKey: 'dowsing_radar',
            status: `${left}/${maxDives} DIVES LEFT`,
            done: chart.state.boathouseCharted.diveTrench,
            x: spot.x,
            y: spot.y,
            autoSurf: true,
            btnLabel: 'DIVE SURF →',
          };
        }),
      ];

      sonarListEl.innerHTML = cards
        .map(
          (c) => `
            <article class="pkm-shop-row">
              <div class="pkm-shop-row__left">
                <div class="pkm-item-icon-box" style="background:#eff6ff;">
                  <canvas width="24" height="24" data-item-icon="${escHtml(c.iconKey)}" style="width:20px;height:20px;image-rendering:pixelated;"></canvas>
                </div>
                <div class="pkm-shop-row__info">
                  <div class="pkm-shop-row__head">
                    <span class="pkm-shop-row__name">${escHtml(c.title)}</span>
                    <span class="pkm-stock-pill ${c.done ? 'is-owned' : ''}">${escHtml(c.status)}</span>
                  </div>
                  <p class="pkm-shop-row__desc">${escHtml(c.coords)}</p>
                </div>
              </div>
              <div class="pkm-shop-row__actions">
                <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--blue" data-lh-sail-x="${c.x}" data-lh-sail-y="${c.y}" data-lh-surf="${c.autoSurf ? '1' : '0'}">
                  ${escHtml(c.btnLabel)}
                </button>
              </div>
            </article>
          `
        )
        .join('');
      hydrateItemIcons(sonarListEl);
    }

    // Telescope Tab: 3 Horizon Sectors + Wildlife Forecast (.pkm-shop-row)
    if (sectorListEl) {
      sectorListEl.innerHTML = LIGHTHOUSE_HORIZON_SECTORS.map((sec) => {
        const scanned = todayScanned.includes(sec.id);
        return `
          <article class="pkm-shop-row">
            <div class="pkm-shop-row__left">
              <div class="pkm-item-icon-box" style="background:#fef9c3;">
                <canvas width="24" height="24" data-item-icon="${sec.iconKey}" style="width:20px;height:20px;image-rendering:pixelated;"></canvas>
              </div>
              <div class="pkm-shop-row__info">
                <div class="pkm-shop-row__head">
                  <span class="pkm-shop-row__name">${escHtml(sec.name)} ${escHtml(sec.coordsLabel)}</span>
                  <span class="pkm-stock-pill ${scanned ? 'is-owned' : ''}">${scanned ? 'LOGGED' : 'DAILY +₽60'}</span>
                </div>
                <p class="pkm-shop-row__desc">${escHtml(sec.sighting)}</p>
              </div>
            </div>
            <div class="pkm-shop-row__actions">
              <button type="button" class="pkm-btn pkm-btn--sm ${scanned ? 'pkm-btn--green' : 'pkm-btn--gold'}" data-lh-scan="${sec.id}">
                ${scanned ? 'LOGGED ✓' : 'SCAN'}
              </button>
            </div>
          </article>
        `;
      }).join('');
      hydrateItemIcons(sectorListEl);
    }

    if (forecastListEl) {
      forecastListEl.innerHTML = WEST_SEA_ENCOUNTER_FORECAST.map((sp) => {
        const typeParts = sp.type.split('·').map((s) => s.trim());
        const pills = typeParts
          .map((t) => `<span class="pkm-type pkm-type--${t.toLowerCase()}">${escHtml(t)}</span>`)
          .join('');
        return `
          <article class="pkm-shop-row">
            <div class="pkm-shop-row__left">
              <div class="pkm-item-icon-box" style="background:#f0f9ff;">
                <canvas width="24" height="24" data-forecast-sid="${escHtml(sp.speciesId)}" style="width:22px;height:22px;image-rendering:pixelated;"></canvas>
              </div>
              <div class="pkm-shop-row__info">
                <div class="pkm-shop-row__head">
                  <span class="pkm-shop-row__name">${escHtml(sp.name)}</span>
                  <span style="display:inline-flex;gap:3px;">${pills}</span>
                </div>
                <p class="pkm-shop-row__desc"><strong>${escHtml(sp.spot)}:</strong> ${escHtml(sp.tip)}</p>
              </div>
            </div>
          </article>
        `;
      }).join('');
      forecastListEl.querySelectorAll<HTMLCanvasElement>('[data-forecast-sid]').forEach((cv) => {
        renderPokemonMiniSprite(cv, { speciesId: cv.dataset.forecastSid || 'gyarados', type: 'Water' });
      });
    }

    // Supply Tab: Keeper Rank, Daily Stamp Card, Shop Counter & Milestones
    if (rankTitleEl) {
      rankTitleEl.textContent = rank.title.toUpperCase();
      rankTitleEl.style.background = rank.badgeColor;
    }
    if (discountPillEl) {
      discountPillEl.textContent = `${rank.discountPct}% SHOP DISCOUNT`;
      discountPillEl.classList.toggle('is-owned', rank.discountPct > 0);
    }
    if (rankPtsEl) {
      rankPtsEl.textContent = `${rank.points} / ${rank.nextPoints} PTS · SHIPS: ${lhState.shipsGuided}`;
    }
    if (rankFillEl) {
      const pct = Math.min(100, Math.round((rank.points / Math.max(1, rank.nextPoints)) * 100));
      rankFillEl.style.width = `${pct}%`;
    }

    if (dailyStampsEl) {
      const stampItems = [
        { label: 'Amphy/Dynamo Care', done: lhState.dailyTasksToday.care },
        { label: 'Signal/Horizon Scan', done: lhState.dailyTasksToday.survey },
        { label: 'Jasmine/West Sea', done: lhState.dailyTasksToday.trial },
      ];
      dailyStampsEl.innerHTML = stampItems
        .map(
          (s) =>
            `<span class="lh-stamp-pill ${s.done ? 'is-done' : ''}">${s.done ? '✓' : '○'} ${escHtml(s.label)}</span>`
        )
        .join('');
    }
    if (claimStampBtn) {
      const doneCount =
        (lhState.dailyTasksToday.care ? 1 : 0) +
        (lhState.dailyTasksToday.survey ? 1 : 0) +
        (lhState.dailyTasksToday.trial ? 1 : 0);
      claimStampBtn.textContent = lhState.dailyStampClaimed
        ? 'STAMP CLAIMED TODAY ✓'
        : `CLAIM ${doneCount}/3 STAMP (+₽300, +5 BP)`;
      claimStampBtn.disabled = lhState.dailyStampClaimed;
    }

    if (supplyListEl) {
      const mult = Math.max(0.75, 1 - rank.discountPct / 100);
      supplyListEl.innerHTML = LIGHTHOUSE_SUPPLY_SHOP.map((item) => {
        const finalCost = Math.max(1, Math.round(item.baseCost * mult));
        const costLabel = item.currency === 'money' ? `₽${finalCost}` : `${finalCost} BP`;
        const canAfford =
          item.currency === 'money' ? gs.pokedollars >= finalCost : (gs.bp || 0) >= finalCost;
        return `
          <article class="pkm-shop-row">
            <div class="pkm-shop-row__left">
              <div class="pkm-item-icon-box" style="background:#fff;">
                <canvas width="24" height="24" data-item-icon="${item.iconKey}" style="width:20px;height:20px;image-rendering:pixelated;"></canvas>
              </div>
              <div class="pkm-shop-row__info">
                <div class="pkm-shop-row__head">
                  <span class="pkm-shop-row__name">${escHtml(item.name)}</span>
                  <span class="pkm-stock-pill">${escHtml(costLabel)}</span>
                </div>
                <p class="pkm-shop-row__desc">${escHtml(item.desc)}</p>
              </div>
            </div>
            <div class="pkm-shop-row__actions">
              <button type="button" class="pkm-btn pkm-btn--sm ${item.currency === 'money' ? 'pkm-btn--gold' : 'pkm-btn--blue'}" data-lh-buy="${item.id}" ${canAfford ? '' : 'disabled'}>
                BUY
              </button>
            </div>
          </article>
        `;
      }).join('');
      hydrateItemIcons(supplyListEl);
    }

    if (milestonesEl) {
      const items = [
        { label: 'Beacon Ignited', done: isLit },
        { label: 'Aqua Sonar Unlocked', done: gameStore.hasKeyItem('aqua_sonar') },
        { label: 'Jasmine Rematch Win', done: lhState.jasmineWins >= 1 },
        { label: 'Amphy Bond Lv.3+', done: lhState.amphyBond >= 3 },
        { label: 'Whirl Isles Charted', done: chart.state.boathouseCharted.whirl },
        { label: 'Coral & Dive Charted', done: chart.state.boathouseCharted.coralIslet && chart.state.boathouseCharted.diveTrench },
        { label: 'Guided a Ship (Signal)', done: lhState.shipsGuided >= 1 },
        { label: '3/3 Daily Scans Done', done: todayScanned.length >= LIGHTHOUSE_HORIZON_SECTORS.length },
      ];
      milestonesEl.innerHTML = items
        .map(
          (m) => `
            <div class="lh-milestone ${m.done ? 'is-done' : ''}">
              <span>${m.done ? '★' : '○'}</span>
              <span>${escHtml(m.label)}</span>
            </div>
          `
        )
        .join('');
    }
  };

  // Wire Tab Switches & Header Chips
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = (btn.getAttribute('data-lh-tab') || 'beacon') as LighthouseTab;
      sfx.blip();
      switchTab(t);
    });
  });

  chipBeaconBtn?.addEventListener('click', () => {
    sfx.blip();
    switchTab('beacon');
  });
  chipRankBtn?.addEventListener('click', () => {
    sfx.blip();
    switchTab('supply');
  });
  chipSonarBtn?.addEventListener('click', () => {
    sfx.blip();
    switchTab('sonar');
  });

  // Signal Lamp Keys & Tier Buttons
  sigTierBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.getAttribute('data-sig-tier') as SignalTierId;
      if (t) {
        sfx.blip();
        signalTier = t;
        signalPhase = 'idle';
        signalSequence = [];
        signalInputIdx = 0;
        clearSignalTimers();
        setSignalKeysEnabled(false);
        if (sigStartBtn) sigStartBtn.disabled = false;
        if (sigReplayBtn) sigReplayBtn.disabled = true;
        if (sigLensEl) sigLensEl.textContent = 'READY';
        if (sigPromptEl) sigPromptEl.textContent = 'Press START SIGNAL to begin relaying to this vessel!';
        renderSignalPips();
        renderState();
      }
    });
  });

  sigStartBtn?.addEventListener('click', () => {
    const tierMeta = SIGNAL_LAMP_TIERS.find((t) => t.id === signalTier) || SIGNAL_LAMP_TIERS[0];
    signalSequence = generateSignalSequence(tierMeta.length);
    setHighlightedLighthouseStation('beacon-core');
    playSignalPattern(signalSequence);
  });

  sigReplayBtn?.addEventListener('click', () => {
    if (signalSequence.length > 0 && signalPhase !== 'showing') {
      playSignalPattern(signalSequence);
    }
  });

  sigKeyBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (signalPhase !== 'input' || signalSequence.length === 0) return;
      const chosen = btn.getAttribute('data-sig-color') as SignalColorId;
      pulseSignalLens(chosen, 260);
      const expected = signalSequence[signalInputIdx];
      if (chosen !== expected) {
        sfx.bump();
        signalPhase = 'idle';
        setSignalKeysEnabled(false);
        if (sigLensEl) sigLensEl.textContent = 'MISSED';
        if (sigPromptEl) {
          sigPromptEl.textContent = `Signal mismatch! Vessel drifted into mist — hit START SIGNAL or REPLAY PATTERN to retry.`;
        }
        setDialogue('Signal Lamp', 'Mismatch on the brass shutter! Hit Replay Pattern to guide the ship home.');
        return;
      }

      signalInputIdx += 1;
      renderSignalPips();
      if (signalInputIdx >= signalSequence.length) {
        signalPhase = 'idle';
        setSignalKeysEnabled(false);
        if (sigReplayBtn) sigReplayBtn.disabled = true;
        const res = claimSignalLampReward(signalTier);
        if (sigLensEl) sigLensEl.textContent = 'GUIDED!';
        if (sigPromptEl) sigPromptEl.textContent = res.message;
        triggerLighthouseAnimation('SHIP GUIDED SAFELY!', '#fde047', 'beacon', 'beacon-core');
        setDialogue('Fresnel Signal Lamp', res.message);
        renderState();
      }
    });
  });

  // Delegated clicks inside #lighthouse-root
  const onRootClick = (ev: Event) => {
    const target = ev.target as HTMLElement | null;

    const leadBtn = target?.closest<HTMLButtonElement>('[data-lh-lead]');
    if (leadBtn) {
      const idx = Number(leadBtn.getAttribute('data-lh-lead'));
      if (!Number.isNaN(idx)) {
        sfx.select();
        gameStore.setLeadPartyMember(idx);
        const leadName = gameStore.getState().party[0]?.name || 'Lead Pokémon';
        setDialogue('Dynamo Deck', `${leadName} stepped forward as Party Lead!`);
      }
      return;
    }

    const sailBtn = target?.closest<HTMLButtonElement>('[data-lh-sail-x]');
    if (sailBtn) {
      const x = Number(sailBtn.getAttribute('data-lh-sail-x') || '11');
      const y = Number(sailBtn.getAttribute('data-lh-sail-y') || '41');
      const autoSurf = sailBtn.getAttribute('data-lh-surf') === '1';
      navigateToWestSea(x, y, autoSurf);
      return;
    }

    const scanBtn = target?.closest<HTMLButtonElement>('[data-lh-scan]');
    if (scanBtn) {
      const sectorId = scanBtn.getAttribute('data-lh-scan') as LighthouseSectorId;
      const res = scanHorizonSector(sectorId);
      setHighlightedLighthouseStation('ocean-telescope');
      triggerLighthouseAnimation(
        res.completedAllToday ? '3/3 HORIZON BONUS!' : 'SECTOR LOGGED!',
        '#38bdf8',
        'telescope',
        'ocean-telescope'
      );
      setDialogue('Horizon Telescope', res.message);
      renderState();
      return;
    }

    const buyBtn = target?.closest<HTMLButtonElement>('[data-lh-buy]');
    if (buyBtn) {
      const itemId = buyBtn.getAttribute('data-lh-buy');
      if (itemId) {
        const res = buyLighthouseSupplyItem(itemId, currentDiscountPct);
        setHighlightedLighthouseStation('maritime-logbook');
        if (res.ok) {
          triggerLighthouseAnimation('SUPPLY PURCHASED!', '#4ade80', 'beacon', 'maritime-logbook');
        }
        setDialogue('Maritime Supply', res.message);
        renderState();
      }
      return;
    }

    const beamBtn = target?.closest<HTMLButtonElement>('[data-beam-mode]');
    if (beamBtn) {
      const mode = beamBtn.getAttribute('data-beam-mode') as LighthouseBeamMode;
      setLighthouseBeamMode(mode);
      const modeMeta = LIGHTHOUSE_BEAM_MODES.find((m) => m.id === mode);
      setHighlightedLighthouseStation('beacon-core');
      triggerLighthouseAnimation(
        `${modeMeta?.shortLabel || 'BEAM'} MODE!`,
        modeMeta?.accentColor || '#fde047',
        'beacon',
        'beacon-core'
      );
      setDialogue('Fresnel Beacon Core', `${modeMeta?.label}: ${modeMeta?.desc}`);
      renderState();
      return;
    }

    const walkBtn = target?.closest<HTMLButtonElement>('[data-lh-walk]');
    if (walkBtn) {
      const propId = walkBtn.getAttribute('data-lh-walk');
      if (propId === 'exit') {
        window.location.href = '/';
        return;
      }
      if (propId) {
        sfx.blip();
        setHighlightedLighthouseStation(propId);
        const labelBtn = document.querySelector<HTMLButtonElement>(`.town-label[data-id="${propId}"]`);
        labelBtn?.click();
      }
    }
  };
  root.addEventListener('click', onRootClick);

  healBtn?.addEventListener('click', () => {
    sfx.heal();
    gameStore.healAllParty();
    markLighthouseDailyTask('care');
    setHighlightedLighthouseStation('volt-generator');
    triggerLighthouseAnimation('100% VOLT HEAL!', '#4ade80', 'volt', 'volt-generator');
    setDialogue('Dynamo Volt Coils', 'Party HP restored to 100% by the Lighthouse Dynamo!');
    renderState();
  });

  channelBtn?.addEventListener('click', () => {
    const res = completeLighthouseQuest(false);
    setHighlightedLighthouseStation('beacon-core');
    triggerLighthouseAnimation('BEACON IGNITED!', '#fde047', 'beacon', 'beacon-core');
    setDialogue('Fresnel Beacon Core', res.message);
    renderState();
  });

  battleBtn?.addEventListener('click', () => {
    const gs = gameStore.getState();
    const leadLv = Math.max(16, gs.party[0]?.level || 20);
    const isLit = loadWorldSideQuests().lighthouseLit;
    sfx.select();
    setHighlightedLighthouseStation('keeper-jasmine');
    triggerLighthouseAnimation(isLit ? 'MASTER REMATCH!' : 'BEACON TRIAL!', '#facc15', 'beacon', 'keeper-jasmine');
    window.dispatchEvent(
      new CustomEvent('town:trainer-battle', {
        detail: {
          trainer: isLit ? buildLighthouseRematchTrainer(leadLv) : buildLighthouseGuardianTrainer(leadLv),
        },
      })
    );
  });

  amphyBtn?.addEventListener('click', () => {
    const res = careForLighthouseAmphy();
    setHighlightedLighthouseStation('beacon-amphy');
    triggerLighthouseAnimation('PHAAA-ROH! ♥', '#fb7185', 'heart', 'beacon-amphy');
    setDialogue('Amphy · Beacon Ampharos', res.message);
    renderState();
  });

  claimStampBtn?.addEventListener('click', () => {
    const res = claimLighthouseDailyStampBonus();
    setHighlightedLighthouseStation('maritime-logbook');
    if (res.ok) {
      triggerLighthouseAnimation('3/3 STAMP BONUS!', '#fde047', 'beacon', 'maritime-logbook');
    }
    setDialogue('Keeper Logbook', res.message);
    renderState();
  });

  const onSideQuestUpdate = () => renderState();
  const onFocusSection = (ev: Event) => {
    const detail = (ev as CustomEvent<{
      tab?: LighthouseTab;
      speaker?: string;
      message?: string;
      startBattle?: 'quest' | 'rematch';
    }>).detail;
    if (detail?.tab) switchTab(detail.tab);
    if (detail?.speaker && detail?.message) {
      setDialogue(detail.speaker, detail.message);
    }
    if (detail?.startBattle) {
      battleBtn?.click();
    }
    renderState();
  };

  const onBattleEnded = (ev: Event) => {
    const detail = (ev as CustomEvent<{ trainerId?: string; outcome?: 'victory' | 'defeat' | 'cancelled' }>).detail;
    if (detail?.outcome !== 'victory') return;
    if (detail.trainerId === LIGHTHOUSE_TRAINER_ID) {
      const res = completeLighthouseQuest(true);
      recordJasmineLighthouseWin();
      triggerLighthouseAnimation('BEACON IGNITED!', '#fde047', 'beacon', 'beacon-core');
      setDialogue('Keeper Jasmine', res.message);
      renderState();
    } else if (detail.trainerId === LIGHTHOUSE_REMATCH_TRAINER_ID) {
      recordJasmineLighthouseWin();
      gameStore.addBp(10);
      sfx.catchSuccess();
      triggerLighthouseAnimation('+10 BP MASTER WIN!', '#fde047', 'beacon', 'keeper-jasmine');
      setDialogue('Keeper Jasmine', 'Master 3v3 Rematch Cleared! Earned +₽450, +10 BP & Amphy Bond +1!');
      renderState();
    }
  };

  const unsubStore = gameStore.subscribe((st) => renderState(st));
  window.addEventListener('town:side-quest-updated', onSideQuestUpdate);
  window.addEventListener('town:lighthouse-updated', onSideQuestUpdate);
  window.addEventListener('lighthouse:focus-section', onFocusSection);
  window.addEventListener('town:trainer-battle-ended', onBattleEnded);

  switchTab('beacon');
  renderState();

  return () => {
    clearSignalTimers();
    root.removeEventListener('click', onRootClick);
    unsubStore();
    window.removeEventListener('town:side-quest-updated', onSideQuestUpdate);
    window.removeEventListener('town:lighthouse-updated', onSideQuestUpdate);
    window.removeEventListener('lighthouse:focus-section', onFocusSection);
    window.removeEventListener('town:trainer-battle-ended', onBattleEnded);
  };
}
