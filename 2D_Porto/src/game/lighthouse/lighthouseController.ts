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
  buildSpyglassInterceptDetail,
  buyLighthouseSupplyItem,
  careForLighthouseAmphy,
  claimAmphyLuminescenceGift,
  claimLighthouseDailyStampBonus,
  claimSignalLampReward,
  generateSignalSequence,
  getLighthouseKeeperRank,
  getTodayInterceptedSectors,
  getTodayScannedSectors,
  loadLighthouseState,
  markLighthouseDailyTask,
  markSpyglassSectorIntercepted,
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
  renderAmphyPortrait,
  renderJasminePortrait,
  setHighlightedLighthouseStation,
  syncLighthouseVisualState,
  triggerLighthouseAnimation,
} from '../../engine/lighthouseScene';
import { renderLighthouseSignalFrame } from './lighthouseSignalCanvas';

type LighthouseTab = 'beacon' | 'signal' | 'sonar' | 'telescope' | 'supply';
type JasmineTier = 'trial' | 'master';
type SonarPinKey = 'wharf' | 'whirl' | 'coral' | 't1' | 't2' | 't3';

interface SonarDestCard {
  key: SonarPinKey;
  title: string;
  coords: string;
  iconKey: string;
  status: string;
  done: boolean;
  x: number;
  y: number;
  autoSurf: boolean;
  btnLabel: string;
  desc: string;
}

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
  const vsJasminePortraitEl = document.getElementById('lh-vs-jasmine-portrait') as HTMLCanvasElement | null;
  const tierSwitchEl = document.getElementById('lh-jasmine-tier-switch');
  const tierBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-lh-tier]'));
  const scoutHeadingEl = document.getElementById('lh-scout-heading');
  const jasmineRosterEl = document.getElementById('lh-jasmine-roster');
  const beaconDescEl = document.getElementById('lh-beacon-desc');
  const channelBtn = document.getElementById('lh-channel-btn') as HTMLButtonElement | null;
  const battleBtn = document.getElementById('lh-jasmine-btn') as HTMLButtonElement | null;
  const beamModeBarEl = document.getElementById('lh-beam-modes');

  const amphyPortraitEl = document.getElementById('lh-amphy-portrait') as HTMLCanvasElement | null;
  const amphyBtn = document.getElementById('lh-amphy-btn') as HTMLButtonElement | null;
  const amphyGiftBtn = document.getElementById('lh-amphy-gift-btn') as HTMLButtonElement | null;
  const amphyHeartsEl = document.getElementById('lh-amphy-hearts');
  const amphyNextEl = document.getElementById('lh-amphy-next');
  const amphyStatusEl = document.getElementById('lh-amphy-status');

  // Signal Lamp Harbor Canvas + Controls
  const signalCanvasEl = document.getElementById('lh-signal-canvas') as HTMLCanvasElement | null;
  const sigTotalEl = document.getElementById('lh-sig-total');
  const sigTodayEl = document.getElementById('lh-sig-today');
  const sigStreakEl = document.getElementById('lh-sig-streak');
  const sigBuffEl = document.getElementById('lh-sig-buff');
  const sigTierDescEl = document.getElementById('lh-sig-tier-desc');
  const sigLensEl = document.getElementById('lh-signal-lens');
  const sigPipsEl = document.getElementById('lh-signal-progress');
  const sigPromptEl = document.getElementById('lh-signal-prompt');
  const sigStartBtn = document.getElementById('lh-sig-start-btn') as HTMLButtonElement | null;
  const sigReplayBtn = document.getElementById('lh-sig-replay-btn') as HTMLButtonElement | null;
  const sigKeyBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-sig-color]'));
  const sigTierBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-sig-tier]'));

  // Sonar & Spyglass
  const sonarBannerEl = document.getElementById('lh-sonar-banner');
  const sonarBriefingEl = document.getElementById('lh-sonar-briefing');
  const sonarListEl = document.getElementById('lh-sonar-list');
  const spySpriteEl = document.getElementById('lh-spyglass-sprite') as HTMLCanvasElement | null;
  const spyTitleEl = document.getElementById('lh-spy-title');
  const spyDescEl = document.getElementById('lh-spy-desc');
  const spyInterceptBtn = document.getElementById('lh-spy-intercept-btn') as HTMLButtonElement | null;
  const sectorListEl = document.getElementById('lh-sector-list');
  const forecastListEl = document.getElementById('lh-forecast-list');

  // Keeper License & Supply
  const rankTitleEl = document.getElementById('lh-rank-title');
  const discountPillEl = document.getElementById('lh-discount-pill');
  const rankFillEl = document.getElementById('lh-rank-fill');
  const rankPtsEl = document.getElementById('lh-rank-pts');
  const tcNameEl = document.getElementById('lh-tc-name');
  const tcShipsEl = document.getElementById('lh-tc-ships');
  const tcScansEl = document.getElementById('lh-tc-scans');
  const tcWinsEl = document.getElementById('lh-tc-wins');
  const licensePortraitEl = document.getElementById('lh-license-portrait') as HTMLCanvasElement | null;
  const dailyStampsEl = document.getElementById('lh-daily-stamps');
  const claimStampBtn = document.getElementById('lh-claim-stamp-btn') as HTMLButtonElement | null;
  const supplyListEl = document.getElementById('lh-supply-list');
  const milestonesEl = document.getElementById('lh-milestones-grid');

  // Dialogue + Live Portrait
  const dlgSpeakerEl = document.getElementById('lh-dialogue-speaker');
  const dlgTextEl = document.getElementById('lh-dialogue-text');
  const dlgPortraitEl = document.getElementById('lh-speaker-portrait') as HTMLCanvasElement | null;

  let currentTab: LighthouseTab = 'beacon';
  let jasmineTier: JasmineTier = 'master';
  let currentDiscountPct = 0;
  let signalTier: SignalTierId = 'sloop';
  let signalSequence: SignalColorId[] = [];
  let signalInputIdx = 0;
  let signalPhase: 'idle' | 'showing' | 'input' = 'idle';
  let selectedSonarKey: SonarPinKey = 'wharf';
  let activeSpySectorId: LighthouseSectorId = 'north_reef';
  let harborRafId: number | null = null;
  let harborTick = 0;
  let harborFlashHex: string | null = null;
  let harborFlashUntil = 0;
  let harborCelebrateUntil = 0;
  let lastSpeakerKind: 'jasmine' | 'amphy' = 'jasmine';
  const activeTimers: number[] = [];

  const renderPortraits = () => {
    if (vsJasminePortraitEl) renderJasminePortrait(vsJasminePortraitEl, 0);
    if (licensePortraitEl) renderJasminePortrait(licensePortraitEl, 1);
    if (amphyPortraitEl) renderAmphyPortrait(amphyPortraitEl, 0);
    if (dlgPortraitEl) {
      if (lastSpeakerKind === 'amphy') renderAmphyPortrait(dlgPortraitEl, 1);
      else renderJasminePortrait(dlgPortraitEl, 0);
    }
  };

  const clearSignalTimers = () => {
    while (activeTimers.length > 0) {
      const id = activeTimers.pop();
      if (id !== undefined) window.clearTimeout(id);
    }
  };

  const stopHarborLoop = () => {
    if (harborRafId !== null) {
      cancelAnimationFrame(harborRafId);
      harborRafId = null;
    }
  };

  const stepHarborLoop = () => {
    if (currentTab !== 'signal' || !root.isConnected) {
      harborRafId = null;
      return;
    }
    harborTick += 1;
    const lh = loadLighthouseState();
    const total = Math.max(1, signalSequence.length || 1);
    const progress01 = signalPhase === 'input' || harborCelebrateUntil > Date.now() ? signalInputIdx / total : 0;
    const activeFlash = Date.now() < harborFlashUntil ? harborFlashHex : null;
    if (signalCanvasEl) {
      renderLighthouseSignalFrame(signalCanvasEl, {
        tick: harborTick,
        tier: signalTier,
        beamMode: lh.beamMode,
        phase: signalPhase,
        progress01,
        flashHex: activeFlash,
        celebrateUntil: harborCelebrateUntil,
      });
    }
    harborRafId = requestAnimationFrame(stepHarborLoop);
  };

  const ensureHarborLoop = () => {
    if (currentTab === 'signal' && harborRafId === null) {
      harborRafId = requestAnimationFrame(stepHarborLoop);
    }
  };

  const setDialogue = (speaker: string, text: string) => {
    lastSpeakerKind = speaker.toLowerCase().includes('amphy') ? 'amphy' : 'jasmine';
    if (dlgSpeakerEl) dlgSpeakerEl.textContent = `${speaker.toUpperCase()}: `;
    if (dlgTextEl) dlgTextEl.textContent = text;
    if (dlgPortraitEl) {
      if (lastSpeakerKind === 'amphy') renderAmphyPortrait(dlgPortraitEl, 1);
      else renderJasminePortrait(dlgPortraitEl, 0);
    }
  };

  const tabDefaultStation: Record<LighthouseTab, string> = {
    beacon: 'beacon-core',
    signal: 'beacon-core',
    sonar: 'aqua-sonar',
    telescope: 'ocean-telescope',
    supply: 'maritime-logbook',
  };

  const switchTab = (next: LighthouseTab, focusPropId?: string) => {
    currentTab = next;
    if (next !== 'signal') stopHarborLoop();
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
    if (next === 'signal') ensureHarborLoop();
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
    harborFlashHex = spec.hex;
    harborFlashUntil = Date.now() + durationMs;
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
        sigLensEl.style.backgroundColor = '#09152b';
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
        sigPromptEl.textContent = `Echo all ${seq.length} flashes in order ([1]-[4] or tap) to guide vessel!`;
      }
    }, 480 + seq.length * 540);
    activeTimers.push(readyTid);
  };

  const buildSonarCards = (
    quests: ReturnType<typeof loadWorldSideQuests>,
    chart: ReturnType<typeof getWestSeaChartProgress>
  ): SonarDestCard[] => {
    const hasMask = gameStore.hasKeyItem('dive_mask');
    const maxDives = hasMask ? 2 : 1;
    const t1 = WEST_SEA_DIVE_SPOTS[0];
    const t2 = WEST_SEA_DIVE_SPOTS[1];
    const t3 = WEST_SEA_DIVE_SPOTS[2];
    const d1 = Math.max(0, maxDives - getDailyDiveUsesToday(t1.id));
    const d2 = Math.max(0, maxDives - getDailyDiveUsesToday(t2.id));
    const d3 = Math.max(0, maxDives - getDailyDiveUsesToday(t3.id));

    return [
      {
        key: 'wharf',
        title: "Captain Briney's Beach House Wharf",
        coords: '(17, 44) · Coast Hub',
        iconKey: 'super_rod',
        status: quests.boathouseCompleted ? 'MASK UNLOCKED' : `CHART ${chart.count}/3`,
        done: quests.boathouseCompleted,
        x: 17,
        y: 44,
        autoSurf: false,
        btnLabel: 'WALK →',
        desc: 'Home to Chain Fishing, Relic Barter & West Sea Charter.',
      },
      {
        key: 'whirl',
        title: 'Whirl Islands Silver Sanctum',
        coords: '(5, 21) · Lugia Altar',
        iconKey: 'dawn_stone',
        status: quests.whirlSanctumCleared
          ? 'SILVER CREST'
          : chart.state.boathouseCharted.whirl
            ? 'CHARTED ✓'
            : 'OPEN',
        done: quests.whirlSanctumCleared || chart.state.boathouseCharted.whirl,
        x: 5,
        y: 21,
        autoSurf: true,
        btnLabel: 'SURF →',
        desc: 'Guarded by swirling sapphire rapids; Legend Guardian Lugia awaits inside.',
      },
      {
        key: 'coral',
        title: 'Coral Treasure Islet Dock',
        coords: '(4, 48) · Daily Salvage',
        iconKey: 'pearl',
        status: chart.state.boathouseCharted.coralIslet ? 'CHARTED ✓' : 'OPEN',
        done: chart.state.boathouseCharted.coralIslet,
        x: 4,
        y: 48,
        autoSurf: true,
        btnLabel: 'SURF →',
        desc: 'Daily sea-pearl & star-piece beachcombing reef southwest of Wharf.',
      },
      {
        key: 't1',
        title: t1.name,
        coords: `(${t1.x}, ${t1.y}) · Abyssal Trench`,
        iconKey: 'dowsing_radar',
        status: `${d1}/${maxDives} DIVES LEFT`,
        done: chart.state.boathouseCharted.diveTrench,
        x: t1.x,
        y: t1.y,
        autoSurf: true,
        btnLabel: 'DIVE SURF →',
        desc: t1.lore,
      },
      {
        key: 't2',
        title: t2.name,
        coords: `(${t2.x}, ${t2.y}) · Abyssal Trench`,
        iconKey: 'dowsing_radar',
        status: `${d2}/${maxDives} DIVES LEFT`,
        done: chart.state.boathouseCharted.diveTrench,
        x: t2.x,
        y: t2.y,
        autoSurf: true,
        btnLabel: 'DIVE SURF →',
        desc: t2.lore,
      },
      {
        key: 't3',
        title: t3.name,
        coords: `(${t3.x}, ${t3.y}) · Abyssal Trench`,
        iconKey: 'star_piece',
        status: `${d3}/${maxDives} DIVES LEFT`,
        done: chart.state.boathouseCharted.diveTrench,
        x: t3.x,
        y: t3.y,
        autoSurf: true,
        btnLabel: 'DIVE SURF →',
        desc: t3.lore,
      },
    ];
  };

  const renderState = (gs: GameState = gameStore.getState()) => {
    const quests = loadWorldSideQuests();
    const chart = getWestSeaChartProgress();
    const lhState = loadLighthouseState();
    const todayScanned = getTodayScannedSectors(lhState);
    const todayIntercepted = getTodayInterceptedSectors(lhState);
    const todayDate = new Date();
    const todayKey = `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, '0')}-${String(todayDate.getDate()).padStart(2, '0')}`;
    const amphyDoneToday = lhState.amphyCareDate === todayKey;
    const amphyGiftDoneToday = lhState.amphyGiftDate === todayKey;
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

    // 1. Party Capsules with Genuine Pokémon HP Bars
    if (partyRowEl) {
      if (gs.party.length === 0) {
        partyRowEl.innerHTML = '<div class="pkm-party-card pkm-party-card--empty">NO POKÉMON IN PARTY</div>';
      } else {
        partyRowEl.innerHTML = gs.party
          .map((mon, idx) => {
            const isLead = idx === 0;
            const maxHp = Math.max(1, mon.maxHp || 1);
            const curHp = Math.max(0, Math.min(maxHp, mon.hp ?? maxHp));
            const pct = Math.round((curHp / maxHp) * 100);
            const hpClass = pct <= 20 ? 'is-low' : pct <= 50 ? 'is-mid' : '';
            return `
              <button type="button" class="pkm-party-card ${isLead ? 'is-lead' : ''} ${curHp <= 0 ? 'is-fainted' : ''}" data-lh-lead="${idx}" title="Set ${escHtml(mon.name)} as Party Lead">
                <span class="pkm-sprite-frame">
                  <canvas class="pkm-sprite-canvas" width="40" height="40" data-mini-sid="${escHtml(mon.speciesId)}" data-mini-type="${escHtml(mon.type)}" data-mini-col="${escHtml(mon.color)}" data-mini-shiny="${mon.isShiny ? '1' : '0'}"></canvas>
                </span>
                <div class="pkm-party-meta">
                  <div class="pkm-party-top">
                    <span class="pkm-party-name">${escHtml(mon.name)}${isLead ? ' ★' : ''}</span>
                    <span class="pkm-party-lv">Lv.${mon.level}</span>
                  </div>
                  <div class="pkm-hp-capsule">
                    <span class="pkm-hp-tag">HP</span>
                    <div class="pkm-hp-track">
                      <div class="pkm-hp-fill ${hpClass}" style="width:${pct}%;"></div>
                    </div>
                  </div>
                  <div class="pkm-party-bottom">
                    <span>${curHp}/${maxHp} HP</span>
                    <span>${isLead ? 'LEAD' : `${pct}%`}</span>
                  </div>
                </div>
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

    // 2. Keeper Jasmine VS Trainer Card + 2-Tier Toggle + Fresnel Lens Buffs
    if (tierSwitchEl) tierSwitchEl.hidden = !isLit;
    const effectiveTier: JasmineTier = !isLit ? 'trial' : jasmineTier;
    tierBtns.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-lh-tier') === effectiveTier));

    const leadLv = Math.max(16, gs.party[0]?.level || 20);
    const scoutTrainer =
      effectiveTier === 'master' ? buildLighthouseRematchTrainer(leadLv) : buildLighthouseGuardianTrainer(leadLv);
    if (scoutHeadingEl) {
      scoutHeadingEl.textContent =
        effectiveTier === 'master'
          ? 'OLIVINE MASTER REMATCH 3V3 · +₽450 & +10 BP'
          : 'BEACON IGNITION TRIAL 2V2 · AQUA SONAR';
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
              <canvas width="28" height="28" data-scout-sid="${escHtml(mon.critterId || 'rotom')}" data-scout-type="${escHtml(typeStr)}" style="width:28px;height:28px;image-rendering:pixelated;flex-shrink:0;"></canvas>
              <div class="lh-scout-meta">
                <span class="lh-scout-name">${escHtml(mon.name)} · Lv.${mon.level}</span>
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
      beaconDescEl.textContent = isLit
        ? `FRESNEL LIT [${modeMeta.shortLabel} · ${modeMeta.buffTag}]: ${modeMeta.desc}`
        : canChannel
          ? 'LANTERN DIMMED: Channel Electric/Fire/Psychic/Dragon party spark or challenge Jasmine 2v2 to unlock Aqua Sonar!'
          : 'LANTERN DIMMED: Bring Electric/Fire/Psychic/Dragon Pokémon or defeat Jasmine 2v2 to unlock Aqua Sonar!';
    }
    if (channelBtn) {
      channelBtn.hidden = isLit;
      channelBtn.disabled = !canChannel;
    }
    if (battleBtn) {
      battleBtn.textContent =
        effectiveTier === 'master' ? 'CHALLENGE JASMINE 3V3 (+₽450 · +10 BP)' : 'CHALLENGE JASMINE 2V2';
      battleBtn.className = effectiveTier === 'master' ? 'pkm-btn pkm-btn--sm pkm-btn--gold' : 'pkm-btn pkm-btn--sm pkm-btn--red';
    }
    if (beamModeBarEl) {
      beamModeBarEl.hidden = !isLit;
      beamModeBarEl.querySelectorAll<HTMLButtonElement>('[data-beam-mode]').forEach((btn) => {
        const mode = btn.getAttribute('data-beam-mode') as LighthouseBeamMode;
        btn.classList.toggle('is-active', mode === lhState.beamMode);
      });
    }

    // 3. Amphy Bond + Daily Luminescence Gift
    if (amphyHeartsEl) {
      amphyHeartsEl.textContent = `${'♥'.repeat(lhState.amphyBond)}${'○'.repeat(5 - lhState.amphyBond)}`;
    }
    if (amphyNextEl) {
      amphyNextEl.textContent =
        lhState.amphyBond < 3 ? 'LV.3: STAR PIECE' : lhState.amphyBond < 5 ? 'LV.5: THUNDER STONE' : 'MAX BOND ★';
      amphyNextEl.classList.toggle('is-owned', lhState.amphyBond >= 5);
    }
    if (amphyStatusEl) {
      amphyStatusEl.textContent = !amphyDoneToday
        ? 'Give Secret Medicine daily for +₽150, Lead Bond +6, & Full Heal!'
        : amphyGiftDoneToday
          ? 'Amphy tended & Luminescence Gift collected today! Tap anytime to heal Party.'
          : 'Amphy is glowing! Tap AMPHY VOLT GIFT for a free maritime drop & +₽75!';
    }
    if (amphyBtn) amphyBtn.textContent = amphyDoneToday ? 'PAT AMPHY (+HEAL)' : 'GIVE MEDICINE (+₽150)';
    if (amphyGiftBtn) {
      amphyGiftBtn.textContent = amphyGiftDoneToday ? 'GIFT CLAIMED ✓' : 'AMPHY VOLT GIFT';
      amphyGiftBtn.disabled = !amphyDoneToday || amphyGiftDoneToday;
    }

    // 4. Signal Lamp Harbor Telemetry
    if (sigTotalEl) sigTotalEl.textContent = `${lhState.shipsGuided} SHIPS`;
    if (sigTodayEl) sigTodayEl.textContent = `${Math.min(3, lhState.signalGuidedToday)}/3`;
    if (sigStreakEl) sigStreakEl.textContent = `${lhState.signalBestStreak} FLASH`;
    if (sigBuffEl) sigBuffEl.textContent = modeMeta.buffTag;
    const activeTierMeta = SIGNAL_LAMP_TIERS.find((t) => t.id === signalTier) || SIGNAL_LAMP_TIERS[0];
    if (sigTierDescEl) {
      const scaledMoney = Math.round(activeTierMeta.rewardMoney * modeMeta.moneyMult);
      const scaledBp = activeTierMeta.rewardBp + modeMeta.bpBonus;
      sigTierDescEl.textContent = `${activeTierMeta.name} (${activeTierMeta.length} flashes) → +₽${scaledMoney} & +${scaledBp} BP`;
    }
    sigTierBtns.forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-sig-tier') === signalTier);
    });

    // 5. Aqua Sonar Radar + Selectable Target Briefing + Route Rows
    if (sonarBannerEl) {
      const hasMask = gameStore.hasKeyItem('dive_mask');
      const hasSonar = gameStore.hasKeyItem('aqua_sonar');
      sonarBannerEl.innerHTML = `
        <span>CHARTED: <strong>${chart.count}/3</strong></span>
        <span>AQUA SONAR: <strong>${hasSonar ? 'ONLINE' : 'STANDBY'}</strong></span>
        <span>DIVE MASK: <strong>${hasMask ? '2×/DAY' : '1×/DAY'}</strong></span>
      `;
    }

    const sonarCards = buildSonarCards(quests, chart);
    root.querySelectorAll<HTMLButtonElement>('[data-lh-pin]').forEach((pin) => {
      pin.classList.toggle('is-selected', pin.getAttribute('data-lh-pin') === selectedSonarKey);
    });
    const activePin = sonarCards.find((c) => c.key === selectedSonarKey) || sonarCards[0];
    if (sonarBriefingEl) {
      sonarBriefingEl.innerHTML = `
        <div class="lh-win-head">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
            <span class="pkm-item-icon-box" style="width:28px;height:28px;background:#fff;">
              <canvas width="24" height="24" data-item-icon="${escHtml(activePin.iconKey)}" style="width:20px;height:20px;image-rendering:pixelated;"></canvas>
            </span>
            <div style="min-width:0;">
              <div class="lh-win-title">${escHtml(activePin.title)}</div>
              <div class="lh-mono-note">${escHtml(activePin.coords)} · ${escHtml(activePin.desc)}</div>
            </div>
          </div>
          <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--blue" data-lh-sail-x="${activePin.x}" data-lh-sail-y="${activePin.y}" data-lh-surf="${activePin.autoSurf ? '1' : '0'}">
            ${escHtml(activePin.btnLabel)}
          </button>
        </div>
      `;
      hydrateItemIcons(sonarBriefingEl);
    }

    if (sonarListEl) {
      sonarListEl.innerHTML = sonarCards
        .map(
          (c) => `
            <article class="pkm-shop-row">
              <div class="pkm-shop-row__left">
                <div class="pkm-item-icon-box" style="background:#eff6ff;">
                  <canvas width="24" height="24" data-item-icon="${escHtml(c.iconKey)}"></canvas>
                </div>
                <div class="pkm-shop-row__info">
                  <div class="pkm-shop-row__head">
                    <span class="pkm-shop-row__name">${escHtml(c.title)}</span>
                    <span class="pkm-stock-pill ${c.done ? 'is-owned' : ''}">${escHtml(c.status)}</span>
                  </div>
                  <p class="pkm-shop-row__desc">${escHtml(c.coords)} · ${escHtml(c.desc)}</p>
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

    // 6. Horizon Brass Spyglass Viewport + Wild Intercept + Forecast
    const spySector =
      LIGHTHOUSE_HORIZON_SECTORS.find((s) => s.id === activeSpySectorId) || LIGHTHOUSE_HORIZON_SECTORS[0];
    const spyScanned = todayScanned.includes(spySector.id);
    const spyIntercepted = todayIntercepted.includes(spySector.id);
    if (spySpriteEl) {
      renderPokemonMiniSprite(spySpriteEl, {
        speciesId: spySector.spotSpeciesId,
        type: spySector.spotPrimaryType,
      });
    }
    if (spyTitleEl) {
      spyTitleEl.textContent = `${spySector.name.toUpperCase()} ${spySector.coordsLabel} · ${spySector.spotSpeciesName.toUpperCase()}`;
    }
    if (spyDescEl) {
      spyDescEl.textContent = spyScanned
        ? `Spotted wild ${spySector.spotSpeciesName}! Tap INTERCEPT to launch a water Battle & Catch encounter!`
        : `${spySector.sighting}`;
    }
    if (spyInterceptBtn) {
      spyInterceptBtn.disabled = !spyScanned;
      spyInterceptBtn.textContent = !spyScanned
        ? 'SCAN SECTOR FIRST'
        : spyIntercepted
          ? `REMATCH ${spySector.spotSpeciesName.toUpperCase()}`
          : `⚔ INTERCEPT ${spySector.spotSpeciesName.toUpperCase()}!`;
    }

    if (sectorListEl) {
      sectorListEl.innerHTML = LIGHTHOUSE_HORIZON_SECTORS.map((sec) => {
        const scanned = todayScanned.includes(sec.id);
        return `
          <article class="pkm-shop-row ${sec.id === activeSpySectorId ? 'is-selected' : ''}">
            <div class="pkm-shop-row__left">
              <div class="pkm-item-icon-box" style="background:#fef9c3;">
                <canvas width="24" height="24" data-item-icon="${sec.iconKey}"></canvas>
              </div>
              <div class="pkm-shop-row__info">
                <div class="pkm-shop-row__head">
                  <span class="pkm-shop-row__name">${escHtml(sec.name)} ${escHtml(sec.coordsLabel)}</span>
                  <span class="pkm-stock-pill ${scanned ? 'is-owned' : ''}">${scanned ? `SPOTTED: ${sec.spotSpeciesName.toUpperCase()}` : 'DAILY +₽60'}</span>
                </div>
                <p class="pkm-shop-row__desc">${escHtml(sec.sighting)}</p>
              </div>
            </div>
            <div class="pkm-shop-row__actions">
              <button type="button" class="pkm-btn pkm-btn--sm ${scanned ? 'pkm-btn--green' : 'pkm-btn--gold'}" data-lh-scan="${sec.id}">
                ${scanned ? 'VIEW ✓' : 'SCAN'}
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
                <canvas width="24" height="24" data-forecast-sid="${escHtml(sp.speciesId)}"></canvas>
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

    // 7. Olivine Keeper License Card, Stamps, Discounted Supply Counter & Milestones
    if (rankTitleEl) {
      rankTitleEl.textContent = rank.title.toUpperCase();
      rankTitleEl.style.background = rank.badgeColor;
    }
    if (discountPillEl) {
      discountPillEl.textContent = `${rank.discountPct}% SUPPLY PERK`;
    }
    if (rankPtsEl) {
      rankPtsEl.textContent = `${rank.points} / ${rank.nextPoints} PTS`;
    }
    if (rankFillEl) {
      const pct = rank.tier === 'master' ? 100 : Math.min(100, Math.round((rank.points / Math.max(1, rank.nextPoints)) * 100));
      rankFillEl.style.width = `${pct}%`;
    }
    if (tcNameEl) tcNameEl.textContent = (gs.trainerName || 'ZULFAN').toUpperCase();
    if (tcShipsEl) tcShipsEl.textContent = `${lhState.shipsGuided} VESSELS`;
    if (tcScansEl) tcScansEl.textContent = `${lhState.totalScans} SCANS (${todayScanned.length}/3 TODAY)`;
    if (tcWinsEl) tcWinsEl.textContent = `${lhState.jasmineWins} WINS`;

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
        ? 'STAMP CLAIMED ✓'
        : `CLAIM ${doneCount}/3 (+₽300, +5 BP)`;
      claimStampBtn.disabled = lhState.dailyStampClaimed || doneCount < 3;
    }

    if (supplyListEl) {
      const mult = Math.max(0.75, 1 - rank.discountPct / 100);
      supplyListEl.innerHTML = LIGHTHOUSE_SUPPLY_SHOP.map((item) => {
        const finalCost = Math.max(1, Math.round(item.baseCost * mult));
        const costLabel = item.currency === 'money' ? `₽${finalCost}` : `${finalCost} BP`;
        const origLabel = item.currency === 'money' ? `₽${item.baseCost}` : `${item.baseCost} BP`;
        const owned = gs.bag[item.bagKey] || 0;
        const canAfford =
          item.currency === 'money' ? gs.pokedollars >= finalCost : (gs.bp || 0) >= finalCost;
        return `
          <article class="pkm-shop-row">
            <div class="pkm-shop-row__left">
              <div class="pkm-item-icon-box">
                <canvas width="24" height="24" data-item-icon="${item.iconKey}"></canvas>
              </div>
              <div class="pkm-shop-row__info">
                <div class="pkm-shop-row__head">
                  <span class="pkm-shop-row__name">${escHtml(item.name)}</span>
                  <span class="pkm-stock-pill ${owned > 0 ? 'is-owned' : ''}">BAG ×${owned}</span>
                  ${rank.discountPct > 0 ? `<span class="lh-price-strike">${escHtml(origLabel)}</span>` : ''}
                </div>
                <p class="pkm-shop-row__desc">${escHtml(item.desc)}</p>
              </div>
            </div>
            <div class="pkm-shop-row__actions">
              <button type="button" class="pkm-btn pkm-btn--sm ${canAfford ? (item.currency === 'money' ? 'pkm-btn--gold' : 'pkm-btn--blue') : ''}" data-lh-buy="${item.id}" ${canAfford ? '' : 'disabled'}>
                BUY ${escHtml(costLabel)}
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
        { label: 'Jasmine Master Win', done: lhState.jasmineWins >= 1 },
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

  tierBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.getAttribute('data-lh-tier') as JasmineTier | null;
      if (t) {
        sfx.blip();
        jasmineTier = t;
        renderState();
      }
    });
  });

  // Signal Lamp Keys, Tier Buttons & Keyboard Shortcuts (1-4 & Space)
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
        if (sigPromptEl) sigPromptEl.textContent = 'Press START SIGNAL [SPACE] to begin relaying to this vessel!';
        renderSignalPips();
        renderState();
      }
    });
  });

  const handleSignalStart = () => {
    if (signalPhase === 'showing') return;
    const tierMeta = SIGNAL_LAMP_TIERS.find((t) => t.id === signalTier) || SIGNAL_LAMP_TIERS[0];
    signalSequence = generateSignalSequence(tierMeta.length);
    setHighlightedLighthouseStation('beacon-core');
    playSignalPattern(signalSequence);
  };

  const handleSignalReplay = () => {
    if (signalSequence.length > 0 && signalPhase !== 'showing') {
      playSignalPattern(signalSequence);
    }
  };

  const handleSignalKeyChoice = (chosen: SignalColorId) => {
    if (signalPhase !== 'input' || signalSequence.length === 0) return;
    pulseSignalLens(chosen, 260);
    const expected = signalSequence[signalInputIdx];
    if (chosen !== expected) {
      sfx.bump();
      signalPhase = 'idle';
      setSignalKeysEnabled(false);
      if (sigLensEl) sigLensEl.textContent = 'MISSED';
      if (sigPromptEl) {
        sigPromptEl.textContent = `Signal mismatch! Hit START SIGNAL [SPACE] or REPLAY PATTERN to retry.`;
      }
      setDialogue('Keeper Jasmine', 'Mismatch on the brass shutter! Hit Replay Pattern to guide the ship home.');
      return;
    }

    signalInputIdx += 1;
    renderSignalPips();
    if (signalInputIdx >= signalSequence.length) {
      signalPhase = 'idle';
      setSignalKeysEnabled(false);
      if (sigReplayBtn) sigReplayBtn.disabled = true;
      harborCelebrateUntil = Date.now() + 2600;
      const res = claimSignalLampReward(signalTier);
      if (sigLensEl) sigLensEl.textContent = 'GUIDED!';
      if (sigPromptEl) sigPromptEl.textContent = res.message;
      triggerLighthouseAnimation('SHIP GUIDED SAFELY!', '#fde047', 'beacon', 'beacon-core');
      setDialogue('Keeper Jasmine', res.message);
      renderState();
    }
  };

  sigStartBtn?.addEventListener('click', handleSignalStart);
  sigReplayBtn?.addEventListener('click', handleSignalReplay);
  sigKeyBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = btn.getAttribute('data-sig-color') as SignalColorId;
      if (chosen) handleSignalKeyChoice(chosen);
    });
  });

  const onKeyDown = (e: KeyboardEvent) => {
    if (currentTab !== 'signal') return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
    if (document.querySelector('[aria-modal="true"]:not(.hidden)')) return;

    if (e.code === 'Space') {
      e.preventDefault();
      if (signalSequence.length > 0 && signalPhase === 'idle') handleSignalReplay();
      else handleSignalStart();
      return;
    }
    const keyMap: Record<string, SignalColorId> = {
      Digit1: 'gold',
      Digit2: 'cyan',
      Digit3: 'crimson',
      Digit4: 'emerald',
    };
    const chosen = keyMap[e.code];
    if (chosen && signalPhase === 'input') {
      e.preventDefault();
      handleSignalKeyChoice(chosen);
    }
  };
  window.addEventListener('keydown', onKeyDown);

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
        setDialogue('Keeper Jasmine', `${leadName} stepped forward as Party Lead!`);
      }
      return;
    }

    const pinBtn = target?.closest<HTMLButtonElement>('[data-lh-pin]');
    if (pinBtn) {
      const pinKey = pinBtn.getAttribute('data-lh-pin') as SonarPinKey | null;
      if (pinKey) {
        sfx.blip();
        selectedSonarKey = pinKey;
        renderState();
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
      activeSpySectorId = sectorId;
      const res = scanHorizonSector(sectorId);
      setHighlightedLighthouseStation('ocean-telescope');
      triggerLighthouseAnimation(
        res.completedAllToday ? '3/3 HORIZON BONUS!' : 'SECTOR LOGGED!',
        '#38bdf8',
        'telescope',
        'ocean-telescope'
      );
      setDialogue('Keeper Jasmine', res.message);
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
        setDialogue('Keeper Jasmine', res.message);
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
      setDialogue('Keeper Jasmine', `${modeMeta?.label} [${modeMeta?.buffTag}]: ${modeMeta?.desc}`);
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

  spyInterceptBtn?.addEventListener('click', () => {
    const todayScanned = getTodayScannedSectors();
    if (!todayScanned.includes(activeSpySectorId)) {
      sfx.bump();
      setDialogue('Keeper Jasmine', 'Scan that horizon sector first to lock the wild Pokémon sighting!');
      return;
    }
    const gs = gameStore.getState();
    const leadLv = Math.max(16, gs.party[0]?.level || 20);
    markSpyglassSectorIntercepted(activeSpySectorId);
    sfx.encounter();
    const detail = buildSpyglassInterceptDetail(activeSpySectorId, leadLv);
    triggerLighthouseAnimation('TARGET LOCKED!', '#ef4444', 'telescope', 'ocean-telescope');
    window.dispatchEvent(new CustomEvent('town:wild-encounter', { detail }));
    renderState();
  });

  healBtn?.addEventListener('click', () => {
    sfx.heal();
    gameStore.healAllParty();
    markLighthouseDailyTask('care');
    setHighlightedLighthouseStation('volt-generator');
    triggerLighthouseAnimation('100% VOLT HEAL!', '#4ade80', 'volt', 'volt-generator');
    setDialogue('Keeper Jasmine', 'Dynamo Volt Coils restored Party HP to 100% & checked Daily Care!');
    renderState();
  });

  channelBtn?.addEventListener('click', () => {
    const res = completeLighthouseQuest(false);
    setHighlightedLighthouseStation('beacon-core');
    triggerLighthouseAnimation('BEACON IGNITED!', '#fde047', 'beacon', 'beacon-core');
    setDialogue('Keeper Jasmine', res.message);
    renderState();
  });

  battleBtn?.addEventListener('click', () => {
    const gs = gameStore.getState();
    const leadLv = Math.max(16, gs.party[0]?.level || 20);
    const isLit = loadWorldSideQuests().lighthouseLit;
    const effectiveTier: JasmineTier = !isLit ? 'trial' : jasmineTier;
    sfx.select();
    setHighlightedLighthouseStation('keeper-jasmine');
    triggerLighthouseAnimation(
      effectiveTier === 'master' ? 'MASTER 3V3!' : 'BEACON TRIAL 2V2!',
      '#facc15',
      'beacon',
      'keeper-jasmine'
    );
    window.dispatchEvent(
      new CustomEvent('town:trainer-battle', {
        detail: {
          trainer:
            effectiveTier === 'master'
              ? buildLighthouseRematchTrainer(leadLv)
              : buildLighthouseGuardianTrainer(leadLv),
        },
      })
    );
  });

  amphyBtn?.addEventListener('click', () => {
    const res = careForLighthouseAmphy();
    setHighlightedLighthouseStation('beacon-amphy');
    triggerLighthouseAnimation('PHAAA-ROH! ♥', '#fb7185', 'heart', 'beacon-amphy');
    setDialogue('Amphy', res.message);
    renderState();
  });

  amphyGiftBtn?.addEventListener('click', () => {
    const res = claimAmphyLuminescenceGift();
    setHighlightedLighthouseStation('beacon-amphy');
    if (res.ok) triggerLighthouseAnimation('VOLT GIFT!', '#fde047', 'heart', 'beacon-amphy');
    setDialogue('Amphy', res.message);
    renderState();
  });

  claimStampBtn?.addEventListener('click', () => {
    const res = claimLighthouseDailyStampBonus();
    setHighlightedLighthouseStation('maritime-logbook');
    if (res.ok) {
      triggerLighthouseAnimation('3/3 STAMP BONUS!', '#fde047', 'beacon', 'maritime-logbook');
    }
    setDialogue('Keeper Jasmine', res.message);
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

  renderPortraits();
  switchTab('beacon');
  renderState();

  return () => {
    clearSignalTimers();
    stopHarborLoop();
    window.removeEventListener('keydown', onKeyDown);
    root.removeEventListener('click', onRootClick);
    unsubStore();
    window.removeEventListener('town:side-quest-updated', onSideQuestUpdate);
    window.removeEventListener('town:lighthouse-updated', onSideQuestUpdate);
    window.removeEventListener('lighthouse:focus-section', onFocusSection);
    window.removeEventListener('town:trainer-battle-ended', onBattleEnded);
  };
}
