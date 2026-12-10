import { gameStore, type BagItemKey, type GameState } from '../store';
import { sfx } from '../sfx';
import { renderPokemonItemIcon } from '../pokemonItemIcons';
import { renderPokemonMiniSprite } from '../pokemonSpriteHelper';
import {
  completeBoathouseQuest,
  getDailyDiveUsesToday,
  getWestSeaChartProgress,
  loadWorldSideQuests,
} from '../worldSideQuests';
import { WEST_SEA_DIVE_SPOTS } from '../../engine/world/townGeography';
import {
  BOATHOUSE_BAIT_SPECS,
  BOATHOUSE_BRINEY_TRAINER_ID,
  BOATHOUSE_DECKHAND_TRAINER_ID,
  BOATHOUSE_DIVE_SHOP,
  BOATHOUSE_FISH_SPECIES,
  BOATHOUSE_RELIC_BARTER,
  BOATHOUSE_ROD_TIERS,
  BOATHOUSE_SELL_PREMIUM,
  barterBoathouseRelic,
  buildBrineyDeckhandTrainer,
  buildCaptainBrineyTrainer,
  buildHookedFishEncounterDetail,
  buyBoathouseSupplyItem,
  claimBoathouseDailyStampBonus,
  computeChainShinyMult,
  consumeBoathouseBait,
  dispatchPeekoSeaScout,
  evaluateFishingCast,
  getBoathouseMarinerRank,
  getCaptainSalvagePrice,
  getCurrentWestSeaTide,
  getTotalSalvageAppraisalSummary,
  loadBoathouseState,
  markBoathouseDailyTask,
  openDailySeaBottle,
  recordBrineyBoathouseWin,
  sellAllSalvageAtCaptainPremium,
  sellAllSalvageTreasures,
  sellSalvageAtCaptainPremium,
  treatBoathousePeeko,
  type BoathouseBaitId,
  type BoathouseFishSpecies,
  type BoathouseRodId,
} from '../boathouseSystems';
import {
  renderBrineyPortrait,
  renderPeekoPortrait,
  setHighlightedBoathouseStation,
  syncBoathouseVisualState,
  triggerBoathouseAnimation,
} from '../../engine/boathouseScene';
import { renderBoathousePierFrame } from './boathousePierCanvas';

type BoathouseTab = 'charter' | 'fishing' | 'voyage' | 'salvage' | 'logbook';
type BrineyTier = 'deckhand' | 'admiral';

interface ChartRouteSpec {
  key: 'open' | 'whirl' | 'coral' | 't1' | 't2' | 't3';
  title: string;
  tag: string;
  desc: string;
  x: number;
  y: number;
  iconKey: string;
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
  markBoathouseDailyTask('voyage');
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

export function initBoathousePage(): (() => void) | null {
  const root = document.getElementById('boathouse-root');
  if (!root) return null;

  hydrateItemIcons(root);

  const tabBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-bh-tab]'));
  const panes = Array.from(root.querySelectorAll<HTMLElement>('[data-bh-pane]'));

  const chipChartBtn = document.getElementById('bh-chip-chart');
  const chipRankBtn = document.getElementById('bh-chip-rank');
  const chartChipEl = document.getElementById('bh-chart-chip');
  const rankChipEl = document.getElementById('bh-rank-chip');
  const chainChipEl = document.getElementById('bh-chain-chip');
  const bpChipEl = document.getElementById('bh-bp-chip');
  const walletChipEl = document.getElementById('bh-wallet-chip');

  const lcdChartEl = document.getElementById('bh-lcd-chart');
  const lcdMaskEl = document.getElementById('bh-lcd-mask');
  const lcdPeekoEl = document.getElementById('bh-lcd-peeko');
  const lcdWinsEl = document.getElementById('bh-lcd-wins');

  const partyRowEl = document.getElementById('bh-party-row');
  const healBtn = document.getElementById('bh-heal-btn') as HTMLButtonElement | null;
  const vsPortraitEl = document.getElementById('bh-vs-briney-portrait') as HTMLCanvasElement | null;
  const tierBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-bh-tier]'));
  const brineyRosterEl = document.getElementById('bh-briney-roster');
  const questDescEl = document.getElementById('bh-quest-desc');
  const battleBtn = document.getElementById('bh-battle-btn') as HTMLButtonElement | null;
  const maskBtn = document.getElementById('bh-mask-btn') as HTMLButtonElement | null;

  const peekoPortraitEl = document.getElementById('bh-peeko-portrait') as HTMLCanvasElement | null;
  const peekoBtn = document.getElementById('bh-peeko-btn') as HTMLButtonElement | null;
  const peekoScoutBtn = document.getElementById('bh-peeko-scout-btn') as HTMLButtonElement | null;
  const peekoHeartsEl = document.getElementById('bh-peeko-hearts');
  const peekoNextEl = document.getElementById('bh-peeko-next');
  const peekoStatusEl = document.getElementById('bh-peeko-status');

  // Fishing elements
  const fishTodayEl = document.getElementById('bh-fish-today');
  const fishChainEl = document.getElementById('bh-fish-chain');
  const shinyMultEl = document.getElementById('bh-shiny-mult');
  const fishTotalEl = document.getElementById('bh-fish-total');
  const fishRecordEl = document.getElementById('bh-fish-record');
  const qtyOranEl = document.getElementById('bh-qty-oran');
  const qtySitrusEl = document.getElementById('bh-qty-sitrus');
  const rodBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-bh-rod]'));
  const baitBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-bh-bait]'));
  const rodDescEl = document.getElementById('bh-rod-desc');
  const pierCanvasEl = document.getElementById('bh-pier-canvas') as HTMLCanvasElement | null;
  const zoneGoodEl = document.getElementById('bh-zone-good');
  const zonePerfectEl = document.getElementById('bh-zone-perfect');
  const bobberEl = document.getElementById('bh-bobber');
  const fishPromptEl = document.getElementById('bh-fish-prompt');
  const castBtn = document.getElementById('bh-cast-btn') as HTMLButtonElement | null;
  const reelBtn = document.getElementById('bh-reel-btn') as HTMLButtonElement | null;
  const hookedBannerEl = document.getElementById('bh-hooked-banner');
  const hookedSpriteEl = document.getElementById('bh-hooked-sprite') as HTMLCanvasElement | null;
  const hookedTitleEl = document.getElementById('bh-hooked-title');
  const hookedSubEl = document.getElementById('bh-hooked-sub');
  const catchEncounterBtn = document.getElementById('bh-catch-encounter-btn') as HTMLButtonElement | null;
  const dexCountPillEl = document.getElementById('bh-dex-count-pill');
  const fishDexEl = document.getElementById('bh-fish-dex');

  // Voyage elements
  const tideLabelEl = document.getElementById('bh-tide-label');
  const tideDescEl = document.getElementById('bh-tide-desc');
  const tideBadgeEl = document.getElementById('bh-tide-badge');
  const bottlePinBtn = document.getElementById('bh-bottle-pin') as HTMLButtonElement | null;
  const bottlePinLblEl = document.getElementById('bh-bottle-pin-lbl');
  const voyageBriefingEl = document.getElementById('bh-voyage-briefing');
  const voyageListEl = document.getElementById('bh-voyage-list');

  // Salvage & Shop
  const salvageTotalNoteEl = document.getElementById('bh-salvage-total-note');
  const hotSalvagePillEl = document.getElementById('bh-hot-salvage-pill');
  const tideSalvagePillEl = document.getElementById('bh-tide-salvage-pill');
  const sellAllLootBtn = document.getElementById('bh-sell-all-loot-btn') as HTMLButtonElement | null;
  const sellListEl = document.getElementById('bh-sell-list');
  const barterListEl = document.getElementById('bh-barter-list');
  const discountPillEl = document.getElementById('bh-discount-pill');
  const shopListEl = document.getElementById('bh-shop-list');

  // License & Milestones
  const rankTitleEl = document.getElementById('bh-rank-title');
  const rankPtsEl = document.getElementById('bh-rank-pts');
  const rankFillEl = document.getElementById('bh-rank-fill');
  const tcNameEl = document.getElementById('bh-tc-name');
  const tcFishEl = document.getElementById('bh-tc-fish');
  const tcDexEl = document.getElementById('bh-tc-dex');
  const tcWinsEl = document.getElementById('bh-tc-wins');
  const tcChartEl = document.getElementById('bh-tc-chart');
  const licensePortraitEl = document.getElementById('bh-license-portrait') as HTMLCanvasElement | null;
  const dailyStampsEl = document.getElementById('bh-daily-stamps');
  const claimStampBtn = document.getElementById('bh-claim-stamp-btn') as HTMLButtonElement | null;
  const milestonesEl = document.getElementById('bh-milestones-grid');

  // Dialogue Box + Live Speaker Portrait
  const dlgSpeakerEl = document.getElementById('bh-dialogue-speaker');
  const dlgTextEl = document.getElementById('bh-dialogue-text');
  const dlgPortraitEl = document.getElementById('bh-speaker-portrait') as HTMLCanvasElement | null;

  let currentTab: BoathouseTab = 'charter';
  let activeTier: BrineyTier = 'admiral';
  let currentDiscountPct = 0;
  let activeRod: BoathouseRodId = 'bamboo';
  let activeBait: BoathouseBaitId = 'none';
  let selectedPinKey: ChartRouteSpec['key'] = 'open';
  let fishingActive = false;
  let bobberPhase = 0;
  let bobberPos01 = 0.5;
  let pierRafId: number | null = null;
  let pierTick = 0;
  let lastPierTs = 0;
  let splashUntil = 0;
  let lastHookedSpecies: BoathouseFishSpecies | null = null;
  let lastHookedChain = 0;
  let lastHookedShiny = false;
  let lastSpeakerKind: 'briney' | 'peeko' = 'briney';

  const renderPortraits = () => {
    if (vsPortraitEl) renderBrineyPortrait(vsPortraitEl, 0);
    if (licensePortraitEl) renderBrineyPortrait(licensePortraitEl, 1);
    if (peekoPortraitEl) renderPeekoPortrait(peekoPortraitEl, 0);
    if (dlgPortraitEl) {
      if (lastSpeakerKind === 'peeko') renderPeekoPortrait(dlgPortraitEl, 1);
      else renderBrineyPortrait(dlgPortraitEl, 0);
    }
  };

  const getCurrentEffectiveWindowHalf = (): number => {
    const rod = BOATHOUSE_ROD_TIERS.find((r) => r.id === activeRod) || BOATHOUSE_ROD_TIERS[0];
    const bait = BOATHOUSE_BAIT_SPECS.find((b) => b.id === activeBait) || BOATHOUSE_BAIT_SPECS[0];
    const tide = getCurrentWestSeaTide();
    return rod.windowHalf + bait.windowBonus + tide.windowBonus;
  };

  const stopPierLoop = () => {
    if (pierRafId !== null) {
      cancelAnimationFrame(pierRafId);
      pierRafId = null;
    }
  };

  const stopFishingCast = () => {
    fishingActive = false;
    if (castBtn) castBtn.disabled = false;
    if (reelBtn) reelBtn.disabled = true;
    syncBoathouseVisualState({ castingFish: false });
  };

  const stepPierLoop = (ts: number) => {
    if (currentTab !== 'fishing' || !root.isConnected) {
      pierRafId = null;
      return;
    }
    if (!lastPierTs) lastPierTs = ts;
    const dt = Math.min(0.05, (ts - lastPierTs) / 1000);
    lastPierTs = ts;
    pierTick += 1;

    const rod = BOATHOUSE_ROD_TIERS.find((r) => r.id === activeRod) || BOATHOUSE_ROD_TIERS[0];
    if (fishingActive) {
      bobberPhase += dt * 3.1 * rod.speedMult;
      bobberPos01 = 0.5 + Math.sin(bobberPhase) * 0.46;
      if (bobberEl) {
        bobberEl.style.left = `${(bobberPos01 * 100).toFixed(1)}%`;
      }
    }

    const effectiveWin = getCurrentEffectiveWindowHalf();
    const inStrikeZone = fishingActive && Math.abs(bobberPos01 - 0.5) <= effectiveWin;

    if (pierCanvasEl) {
      const bh = loadBoathouseState();
      renderBoathousePierFrame(pierCanvasEl, {
        tick: pierTick,
        rodId: activeRod,
        fishingActive,
        bobberPos01: fishingActive ? bobberPos01 : 0.5,
        inStrikeZone,
        splashUntil,
        lastCatchName: lastHookedSpecies?.name || '',
        lastCatchShiny: lastHookedShiny,
        chainCount: bh.fishChain,
      });
    }
    pierRafId = requestAnimationFrame(stepPierLoop);
  };

  const ensurePierLoop = () => {
    if (currentTab === 'fishing' && pierRafId === null) {
      lastPierTs = 0;
      pierRafId = requestAnimationFrame(stepPierLoop);
    }
  };

  const setDialogue = (speaker: string, text: string) => {
    lastSpeakerKind = speaker.toLowerCase().includes('peeko') ? 'peeko' : 'briney';
    if (dlgSpeakerEl) dlgSpeakerEl.textContent = `${speaker.toUpperCase()}: `;
    if (dlgTextEl) dlgTextEl.textContent = text;
    if (dlgPortraitEl) {
      if (lastSpeakerKind === 'peeko') renderPeekoPortrait(dlgPortraitEl, 1);
      else renderBrineyPortrait(dlgPortraitEl, 0);
    }
  };

  const tabDefaultStation: Record<BoathouseTab, string> = {
    charter: 'captain-briney',
    fishing: 'fishing-rack',
    voyage: 'sea-chart-table',
    salvage: 'salvage-bench',
    logbook: 'sailor-empoleon',
  };

  const switchTab = (next: BoathouseTab, focusPropId?: string) => {
    currentTab = next;
    if (next !== 'fishing') {
      stopFishingCast();
      stopPierLoop();
    }
    tabBtns.forEach((btn) => {
      const match = btn.getAttribute('data-bh-tab') === next;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });
    panes.forEach((pane) => {
      const match = pane.getAttribute('data-bh-pane') === next;
      pane.hidden = !match;
    });
    setHighlightedBoathouseStation(focusPropId || tabDefaultStation[next]);
    if (next === 'fishing') {
      ensurePierLoop();
    }
  };

  const buildChartRoutes = (gs: GameState, quests: ReturnType<typeof loadWorldSideQuests>): ChartRouteSpec[] => {
    const hasMask = quests.boathouseCompleted;
    const maxDives = hasMask ? 2 : 1;
    const t1 = WEST_SEA_DIVE_SPOTS[0];
    const t2 = WEST_SEA_DIVE_SPOTS[1];
    const t3 = WEST_SEA_DIVE_SPOTS[2];
    const d1 = Math.max(0, maxDives - getDailyDiveUsesToday(t1.id));
    const d2 = Math.max(0, maxDives - getDailyDiveUsesToday(t2.id));
    const d3 = Math.max(0, maxDives - getDailyDiveUsesToday(t3.id));
    const hasLead = gs.party.length > 0;
    return [
      {
        key: 'open',
        title: 'Open West Sea Pier Launch (11, 41)',
        tag: hasLead ? 'SURF READY' : 'LAUNCH',
        desc: 'Wade off Briney’s Timber Pier directly aboard Samurott toward open waters.',
        x: 11,
        y: 41,
        iconKey: 'super_rod',
      },
      {
        key: 'whirl',
        title: 'Whirl Islands Sanctum (5, 21)',
        tag: quests.boathouseCharted.whirl ? 'CHARTED ✓' : 'UNCHARTED',
        desc: 'Guarded by swirling sapphire rapids; Legend Guardian Lugia awaits inside.',
        x: 5,
        y: 21,
        iconKey: 'town_map',
      },
      {
        key: 'coral',
        title: 'Coral Treasure Islet (4, 48)',
        tag: quests.boathouseCharted.coralIslet ? 'CHARTED ✓' : 'UNCHARTED',
        desc: 'Daily pearl & star-piece beachcombing reef south-west of the Wharf.',
        x: 4,
        y: 48,
        iconKey: 'pearl',
      },
      {
        key: 't1',
        title: `${t1.name} (${t1.x}, ${t1.y})`,
        tag: `${d1}/${maxDives} DIVES`,
        desc: t1.lore,
        x: t1.x,
        y: t1.y,
        iconKey: 'netball',
      },
      {
        key: 't2',
        title: `${t2.name} (${t2.x}, ${t2.y})`,
        tag: `${d2}/${maxDives} DIVES`,
        desc: t2.lore,
        x: t2.x,
        y: t2.y,
        iconKey: 'netball',
      },
      {
        key: 't3',
        title: `${t3.name} (${t3.x}, ${t3.y})`,
        tag: `${d3}/${maxDives} DIVES`,
        desc: t3.lore,
        x: t3.x,
        y: t3.y,
        iconKey: 'star_piece',
      },
    ];
  };

  const renderState = (gs: GameState = gameStore.getState()) => {
    const quests = loadWorldSideQuests();
    const chart = getWestSeaChartProgress();
    const bhState = loadBoathouseState();
    const tide = getCurrentWestSeaTide();
    const today = new Date();
    const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const peekoDoneToday = bhState.peekoCareDate === todayKey;
    const peekoScoutDoneToday = bhState.peekoScoutDate === todayKey;
    const bottleDoneToday = bhState.bottleDate === todayKey;
    const shinyMult = computeChainShinyMult(bhState.fishChain);

    syncBoathouseVisualState({
      chartCount: chart.count,
      peekoCared: peekoDoneToday,
    });

    const rank = getBoathouseMarinerRank({
      boathouseCompleted: quests.boathouseCompleted,
      chartCount: chart.count,
      brineyWins: bhState.brineyWins,
      fishCaughtTotal: bhState.fishCaughtTotal,
      fishDexCount: bhState.fishDexSpecies.length,
    });
    currentDiscountPct = rank.discountPct;

    if (chartChipEl) chartChipEl.textContent = `${chart.count}/3`;
    if (rankChipEl) rankChipEl.textContent = rank.discountPct > 0 ? `${rank.title.toUpperCase()} (-${rank.discountPct}%)` : rank.title.toUpperCase();
    if (chainChipEl) chainChipEl.textContent = `×${bhState.fishChain}`;
    if (bpChipEl) bpChipEl.textContent = String(gs.bp || 0);
    if (walletChipEl) walletChipEl.textContent = `₽${gs.pokedollars}`;

    if (lcdChartEl) lcdChartEl.textContent = `${chart.count}/3`;
    if (lcdMaskEl) lcdMaskEl.textContent = quests.boathouseCompleted ? '2× DIVES' : 'OPEN';
    if (lcdPeekoEl) lcdPeekoEl.textContent = `${bhState.peekoBond}/5`;
    if (lcdWinsEl) lcdWinsEl.textContent = String(bhState.brineyWins);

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
              <button type="button" class="pkm-party-card ${isLead ? 'is-lead' : ''} ${curHp <= 0 ? 'is-fainted' : ''}" data-bh-lead="${idx}" title="Set ${escHtml(mon.name)} as Party Lead">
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
            speciesId: cv.dataset.miniSid || 'samurott',
            type: cv.dataset.miniType,
            color: cv.dataset.miniCol,
            isShiny: cv.dataset.miniShiny === '1',
          });
        });
      }
    }

    // 2. Captain Briney 2-Tier Battle Ladder + Roster Preview
    tierBtns.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-bh-tier') === activeTier));
    const leadLv = Math.max(16, gs.party[0]?.level || 20);
    const brineyTrainer =
      activeTier === 'deckhand' ? buildBrineyDeckhandTrainer(leadLv) : buildCaptainBrineyTrainer(leadLv);
    if (battleBtn) {
      battleBtn.textContent =
        activeTier === 'deckhand'
          ? 'CHALLENGE DECKHAND 2V2 (+₽260 · +5 BP)'
          : 'CHALLENGE ADMIRAL 3V3 (+₽480 · +10 BP)';
    }
    if (brineyRosterEl) {
      brineyRosterEl.innerHTML = brineyTrainer.team
        .map((mon) => {
          const secondPill =
            mon.critterId === 'empoleon'
              ? '<span class="pkm-type pkm-type--steel">STEEL</span>'
              : mon.critterId === 'gyarados'
                ? '<span class="pkm-type pkm-type--flying">FLYING</span>'
                : '';
          return `
            <div class="bh-scout-card">
              <canvas width="28" height="28" data-scout-sid="${escHtml(mon.critterId || 'samurott')}" style="width:28px;height:28px;image-rendering:pixelated;flex-shrink:0;"></canvas>
              <div class="bh-scout-meta">
                <span class="bh-scout-name">${escHtml(mon.name)} · Lv.${mon.level}</span>
                <div style="display:flex;gap:3px;flex-wrap:wrap;">
                  <span class="pkm-type pkm-type--water">WATER</span>
                  ${secondPill}
                </div>
              </div>
            </div>
          `;
        })
        .join('');
      brineyRosterEl.querySelectorAll<HTMLCanvasElement>('[data-scout-sid]').forEach((cv) => {
        renderPokemonMiniSprite(cv, {
          speciesId: cv.dataset.scoutSid || 'samurott',
          type: 'Water',
        });
      });
    }

    if (questDescEl) {
      questDescEl.textContent = quests.boathouseCompleted
        ? 'AQUA DIVE MASK OWNED! All 3 West Sea Dive Trenches grant 2× daily dives.'
        : `WEST SEA CHART (${chart.count}/3): WHIRL [${chart.state.boathouseCharted.whirl ? '✓' : 'OPEN'}] · CORAL [${chart.state.boathouseCharted.coralIslet ? '✓' : 'OPEN'}] · TRENCH [${chart.state.boathouseCharted.diveTrench ? '✓' : 'OPEN'}]`;
    }
    if (maskBtn) {
      maskBtn.textContent = quests.boathouseCompleted
        ? 'AQUA DIVE MASK OWNED ✓'
        : chart.complete
          ? 'CLAIM AQUA DIVE MASK (+₽500)'
          : `CHART PROGRESS (${chart.count}/3)`;
      maskBtn.disabled = quests.boathouseCompleted;
    }

    // 3. Peeko Bond + Daily Sea-Scout Parcel
    if (peekoHeartsEl) {
      peekoHeartsEl.textContent = `${'♥'.repeat(bhState.peekoBond)}${'○'.repeat(5 - bhState.peekoBond)}`;
    }
    if (peekoNextEl) {
      peekoNextEl.textContent =
        bhState.peekoBond < 3 ? 'LV.3: PEARL' : bhState.peekoBond < 5 ? 'LV.5: WATER STONE' : 'MAX BOND ★';
      peekoNextEl.classList.toggle('is-owned', bhState.peekoBond >= 5);
    }
    if (peekoStatusEl) {
      peekoStatusEl.textContent = !peekoDoneToday
        ? 'Feed Peeko daily for +₽140, Lead Bond +6, & Full Party Heal!'
        : peekoScoutDoneToday
          ? 'Peeko fed & Sea-Scout Parcel claimed today! Tap Feed anytime for 100% Heal.'
          : 'Peeko is energized! Tap SEA-SCOUT PARCEL to fetch a free West Sea drop!';
    }
    if (peekoBtn) peekoBtn.textContent = peekoDoneToday ? 'TREAT & HEAL (DONE)' : 'FEED PUFF (+₽140)';
    if (peekoScoutBtn) {
      peekoScoutBtn.textContent = peekoScoutDoneToday ? 'PARCEL SENT ✓' : 'SEA-SCOUT PARCEL';
      peekoScoutBtn.disabled = peekoScoutDoneToday || !peekoDoneToday;
    }

    // 4. Angling: Bait counts, Chain Fishing, Zones & 6-Species Record Book
    if (fishTodayEl) fishTodayEl.textContent = `${Math.min(4, bhState.fishCaughtToday)}/4`;
    if (fishChainEl) fishChainEl.textContent = `×${bhState.fishChain}`;
    if (shinyMultEl) shinyMultEl.textContent = `${shinyMult}×`;
    if (fishTotalEl) fishTotalEl.textContent = String(bhState.fishCaughtTotal);
    if (fishRecordEl) fishRecordEl.textContent = `${bhState.fishBestLengthCm} cm`;
    if (qtyOranEl) qtyOranEl.textContent = String(gs.bag.oran_berry || 0);
    if (qtySitrusEl) qtySitrusEl.textContent = String(gs.bag.sitrus_berry || 0);

    const rodSpec = BOATHOUSE_ROD_TIERS.find((r) => r.id === activeRod) || BOATHOUSE_ROD_TIERS[0];
    const baitSpec = BOATHOUSE_BAIT_SPECS.find((b) => b.id === activeBait) || BOATHOUSE_BAIT_SPECS[0];
    const effWin = getCurrentEffectiveWindowHalf();
    rodBtns.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-bh-rod') === activeRod));
    baitBtns.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-bh-bait') === activeBait));

    if (rodDescEl) {
      rodDescEl.textContent = `${rodSpec.name} + ${baitSpec.name} (${tide.badge}) · ${rodSpec.desc}`;
    }
    if (zoneGoodEl) {
      zoneGoodEl.style.left = `${((0.5 - effWin) * 100).toFixed(1)}%`;
      zoneGoodEl.style.width = `${(effWin * 2 * 100).toFixed(1)}%`;
    }
    if (zonePerfectEl) {
      zonePerfectEl.style.left = `${((0.5 - rodSpec.perfectHalf) * 100).toFixed(1)}%`;
      zonePerfectEl.style.width = `${(rodSpec.perfectHalf * 2 * 100).toFixed(1)}%`;
    }
    if (dexCountPillEl) {
      dexCountPillEl.textContent = `${bhState.fishDexSpecies.length} / ${BOATHOUSE_FISH_SPECIES.length} SPECIES`;
    }

    if (fishDexEl) {
      fishDexEl.innerHTML = BOATHOUSE_FISH_SPECIES.map((sp) => {
        const caught = bhState.fishDexSpecies.includes(sp.speciesId);
        const bestCm = bhState.speciesBestCm[sp.speciesId] || 0;
        const rarColor = sp.rarity === 'rare' ? '#b91c1c' : sp.rarity === 'uncommon' ? '#0284c7' : '#0f766e';
        return `
          <div class="bh-fish-card ${caught ? 'is-caught' : ''}">
            <canvas width="28" height="28" data-fish-sid="${escHtml(sp.speciesId)}" style="width:28px;height:28px;image-rendering:pixelated;flex-shrink:0;"></canvas>
            <div style="min-width:0;flex:1;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;">
                <span style="font-family:var(--font-mono,monospace);font-size:0.68rem;font-weight:900;color:#0f172a;">${escHtml(sp.name)}</span>
                <span style="font-family:var(--font-mono,monospace);font-size:0.55rem;font-weight:900;color:${rarColor};">${sp.rarity.toUpperCase()}</span>
              </div>
              <div style="font-family:var(--font-mono,monospace);font-size:0.58rem;color:#334155;">
                ${caught ? `BEST: ${bestCm || sp.minCm} cm ★` : `${sp.minCm}–${sp.maxCm} cm`}
              </div>
            </div>
          </div>
        `;
      }).join('');
      fishDexEl.querySelectorAll<HTMLCanvasElement>('[data-fish-sid]').forEach((cv) => {
        renderPokemonMiniSprite(cv, { speciesId: cv.dataset.fishSid || 'omanyte', type: 'Water' });
      });
    }

    // 5. Voyage: Tide Forecast, Interactive Nautical Chart & Destination Briefing
    if (tideLabelEl) tideLabelEl.textContent = tide.label;
    if (tideDescEl) tideDescEl.textContent = tide.desc;
    if (tideBadgeEl) tideBadgeEl.textContent = tide.badge;
    if (bottlePinBtn) bottlePinBtn.classList.toggle('is-charted', bottleDoneToday);
    if (bottlePinLblEl) bottlePinLblEl.textContent = bottleDoneToday ? 'READ ✓' : 'BOTTLE!';

    const routes = buildChartRoutes(gs, quests);
    root.querySelectorAll<HTMLButtonElement>('[data-bh-pin]').forEach((pin) => {
      const k = pin.getAttribute('data-bh-pin') as ChartRouteSpec['key'];
      pin.classList.toggle('is-selected', k === selectedPinKey);
      const isCharted =
        (k === 'whirl' && quests.boathouseCharted.whirl) ||
        (k === 'coral' && quests.boathouseCharted.coralIslet) ||
        ((k === 't1' || k === 't2' || k === 't3') && quests.boathouseCharted.diveTrench);
      pin.classList.toggle('is-charted', isCharted);
    });

    const selectedRoute = routes.find((r) => r.key === selectedPinKey) || routes[0];
    if (voyageBriefingEl) {
      voyageBriefingEl.innerHTML = `
        <div class="bh-win-head">
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="pkm-item-icon-box" style="width:28px;height:28px;background:#fff;">
              <canvas width="24" height="24" data-item-icon="${selectedRoute.iconKey}" style="width:20px;height:20px;image-rendering:pixelated;"></canvas>
            </span>
            <div>
              <div class="bh-win-title">${escHtml(selectedRoute.title)}</div>
              <div class="bh-mono-note">${escHtml(selectedRoute.desc)}</div>
            </div>
          </div>
          <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--teal" data-bh-sail-x="${selectedRoute.x}" data-bh-sail-y="${selectedRoute.y}" data-bh-surf="1">
            SAIL &amp; SURF →
          </button>
        </div>
      `;
      hydrateItemIcons(voyageBriefingEl);
    }

    if (voyageListEl) {
      voyageListEl.innerHTML = routes
        .map(
          (dest) => `
          <div class="pkm-shop-row">
            <div class="pkm-shop-row__left">
              <span class="pkm-item-icon-box">
                <canvas width="24" height="24" data-item-icon="${dest.iconKey}"></canvas>
              </span>
              <div class="pkm-shop-row__info">
                <div class="pkm-shop-row__head">
                  <span class="pkm-shop-row__name">${escHtml(dest.title)}</span>
                  <span class="pkm-stock-pill">${escHtml(dest.tag)}</span>
                </div>
                <p class="pkm-shop-row__desc">${escHtml(dest.desc)}</p>
              </div>
            </div>
            <div class="pkm-shop-row__actions">
              <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--teal" data-bh-sail-x="${dest.x}" data-bh-sail-y="${dest.y}" data-bh-surf="1">
                SURF →
              </button>
            </div>
          </div>
        `
        )
        .join('');
      hydrateItemIcons(voyageListEl);
    }

    // 6. Salvage (+40% Featured + Bulk Summary + Transparent Rates), Relic Barter & Dive Mart
    const salvageSummary = getTotalSalvageAppraisalSummary(gs.bag);
    if (salvageTotalNoteEl) {
      salvageTotalNoteEl.textContent = `${salvageSummary.totalItems} dive relic${salvageSummary.totalItems === 1 ? '' : 's'} in Bag · Appraisal Total: ₽${salvageSummary.totalValue.toLocaleString()}`;
    }
    if (hotSalvagePillEl) {
      hotSalvagePillEl.textContent = `★ HOT +40%: ${salvageSummary.featuredName.toUpperCase()}`;
    }
    if (tideSalvagePillEl) {
      tideSalvagePillEl.hidden = salvageSummary.tideBonusPct <= 0;
      tideSalvagePillEl.textContent = `+${salvageSummary.tideBonusPct}% ABYSSAL TIDE`;
    }
    if (sellAllLootBtn) {
      sellAllLootBtn.disabled = salvageSummary.totalItems <= 0;
      sellAllLootBtn.textContent =
        salvageSummary.totalItems > 0
          ? `SELL ALL LOOT (+₽${salvageSummary.totalValue.toLocaleString()})`
          : 'SELL ALL LOOT (EMPTY)';
    }

    if (sellListEl) {
      sellListEl.innerHTML = BOATHOUSE_SELL_PREMIUM.map((item) => {
        const owned = gs.bag[item.bagKey] || 0;
        const pricing = getCaptainSalvagePrice(item.bagKey);
        const totalForStack = owned * pricing.price;
        const basePct = pricing.isFeatured ? 40 : 25;
        const tideTag =
          salvageSummary.tideBonusPct > 0
            ? `<span class="pkm-stock-pill" style="background:#e0f2fe;color:#0369a1;border-color:#38bdf8;">+${salvageSummary.tideBonusPct}% TIDE</span>`
            : '';
        const hotTag = pricing.isFeatured
          ? `<span class="pkm-deal-tag">★ HOT +40%</span>`
          : `<span class="pkm-stock-pill">+25% CAPTAIN</span>`;
        const tutorTag =
          item.bagKey === 'heart_scale'
            ? `<span class="pkm-stock-pill" style="background:#ffe4e6;color:#be123c;border-color:#fda4af;">MOVE TUTOR</span>`
            : '';
        return `
          <div class="pkm-shop-row">
            <div class="pkm-shop-row__left">
              <span class="pkm-item-icon-box">
                <canvas width="24" height="24" data-item-icon="${item.iconKey}"></canvas>
              </span>
              <div class="pkm-shop-row__info">
                <div class="pkm-shop-row__head">
                  <span class="pkm-shop-row__name">${escHtml(item.name)}</span>
                  <span class="pkm-stock-pill ${owned > 0 ? 'is-owned' : ''}">BAG ×${owned}</span>
                  ${hotTag}
                  ${tideTag}
                  ${tutorTag}
                </div>
                <p class="pkm-shop-row__desc">
                  <span class="bh-salvage-price">+₽${pricing.price.toLocaleString()}</span> each (+${basePct}%${salvageSummary.tideBonusPct > 0 ? ` +${salvageSummary.tideBonusPct}% Tide = +${pricing.pctBonus}%` : ' Captain Rate'}) · ${escHtml(item.desc)}
                </p>
              </div>
            </div>
            <div class="pkm-shop-row__actions">
              <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--gold" data-bh-sell="${item.bagKey}" ${owned <= 0 ? 'disabled' : ''}>
                ${owned > 0 ? `SELL 1 · +₽${pricing.price}` : 'SELL 1'}
              </button>
              <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--teal" data-bh-sell-all="${item.bagKey}" ${owned <= 1 ? 'disabled' : ''}>
                ${owned > 1 ? `ALL ×${owned} · +₽${totalForStack.toLocaleString()}` : 'ALL'}
              </button>
            </div>
          </div>
        `;
      }).join('');
      hydrateItemIcons(sellListEl);
    }

    if (barterListEl) {
      barterListEl.innerHTML = BOATHOUSE_RELIC_BARTER.map((tr) => {
        const owned = gs.bag[tr.costKey] || 0;
        const canBarter = owned >= tr.costQty;
        return `
          <div class="pkm-shop-row">
            <div class="pkm-shop-row__left">
              <div class="bh-barter-eq">
                <span class="pkm-item-icon-box" style="width:28px;height:28px;">
                  <canvas width="24" height="24" data-item-icon="${tr.costIconKey}" style="width:20px;height:20px;"></canvas>
                </span>
                <span class="bh-barter-arrow">➔</span>
                <span class="pkm-item-icon-box" style="width:28px;height:28px;background:#fef9c3;">
                  <canvas width="24" height="24" data-item-icon="${tr.rewardIconKey}" style="width:20px;height:20px;"></canvas>
                </span>
              </div>
              <div class="pkm-shop-row__info">
                <div class="pkm-shop-row__head">
                  <span class="pkm-shop-row__name">${escHtml(tr.costName)} → ${escHtml(tr.rewardName)}</span>
                  <span class="pkm-stock-pill ${canBarter ? 'is-owned' : ''}">HAVE ${owned}/${tr.costQty}</span>
                </div>
                <p class="pkm-shop-row__desc">${escHtml(tr.desc)}</p>
              </div>
            </div>
            <div class="pkm-shop-row__actions">
              <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--gold" data-bh-barter="${tr.id}" ${!canBarter ? 'disabled' : ''}>
                TRADE
              </button>
            </div>
          </div>
        `;
      }).join('');
      hydrateItemIcons(barterListEl);
    }

    if (discountPillEl) discountPillEl.textContent = `${currentDiscountPct}% MARINER DISCOUNT`;

    if (shopListEl) {
      const mult = Math.max(0.75, 1 - currentDiscountPct / 100);
      shopListEl.innerHTML = BOATHOUSE_DIVE_SHOP.map((item) => {
        const finalCost = Math.max(1, Math.round(item.baseCost * mult));
        const costText = item.currency === 'money' ? `₽${finalCost}` : `${finalCost} BP`;
        const origText = item.currency === 'money' ? `₽${item.baseCost}` : `${item.baseCost} BP`;
        const owned = gs.bag[item.bagKey] || 0;
        const canAfford = item.currency === 'money' ? gs.pokedollars >= finalCost : (gs.bp || 0) >= finalCost;
        return `
          <div class="pkm-shop-row">
            <div class="pkm-shop-row__left">
              <span class="pkm-item-icon-box">
                <canvas width="24" height="24" data-item-icon="${item.iconKey}"></canvas>
              </span>
              <div class="pkm-shop-row__info">
                <div class="pkm-shop-row__head">
                  <span class="pkm-shop-row__name">${escHtml(item.name)}</span>
                  <span class="pkm-stock-pill ${owned > 0 ? 'is-owned' : ''}">BAG ×${owned}</span>
                  ${currentDiscountPct > 0 ? `<span class="bh-price-strike">${origText}</span>` : ''}
                </div>
                <p class="pkm-shop-row__desc">${escHtml(item.desc)}</p>
              </div>
            </div>
            <div class="pkm-shop-row__actions">
              <button type="button" class="pkm-btn pkm-btn--sm ${canAfford ? 'pkm-btn--teal' : ''}" data-bh-buy="${item.id}" ${!canAfford ? 'disabled' : ''}>
                BUY ${costText}
              </button>
            </div>
          </div>
        `;
      }).join('');
      hydrateItemIcons(shopListEl);
    }

    // 7. Mariner License Card, Stamps & Milestones
    if (rankTitleEl) {
      rankTitleEl.textContent = rank.title.toUpperCase();
      rankTitleEl.style.background = rank.badgeColor;
    }
    if (rankPtsEl) rankPtsEl.textContent = `${rank.points} / ${rank.nextPoints} PTS`;
    if (rankFillEl) {
      const pct = rank.tier === 'captain' ? 100 : Math.min(100, Math.round((rank.points / rank.nextPoints) * 100));
      rankFillEl.style.width = `${pct}%`;
    }
    if (tcNameEl) tcNameEl.textContent = (gs.trainerName || 'ZULFAN').toUpperCase();
    if (tcFishEl) tcFishEl.textContent = `${bhState.fishCaughtTotal} (BEST CHAIN ×${bhState.bestFishChain})`;
    if (tcDexEl) tcDexEl.textContent = `${bhState.fishDexSpecies.length} / ${BOATHOUSE_FISH_SPECIES.length} SPECIES`;
    if (tcWinsEl) tcWinsEl.textContent = `${bhState.brineyWins} SPARS`;
    if (tcChartEl) tcChartEl.textContent = `${chart.count} / 3 ZONES`;

    if (dailyStampsEl) {
      const tasks = [
        { label: 'Peeko / Tea Care', done: bhState.dailyTasksToday.care },
        { label: 'Catch 1 Wharf Fish', done: bhState.dailyTasksToday.fish },
        { label: 'Sail / Spar / Bottle', done: bhState.dailyTasksToday.voyage },
      ];
      dailyStampsEl.innerHTML = tasks
        .map((t) => `<span class="bh-stamp-pill ${t.done ? 'is-done' : ''}">${t.done ? '✓' : '○'} ${t.label}</span>`)
        .join('');
    }
    if (claimStampBtn) {
      const doneCount =
        (bhState.dailyTasksToday.care ? 1 : 0) +
        (bhState.dailyTasksToday.fish ? 1 : 0) +
        (bhState.dailyTasksToday.voyage ? 1 : 0);
      claimStampBtn.textContent = bhState.dailyStampClaimed
        ? 'STAMP CLAIMED ✓'
        : `CLAIM ${doneCount}/3 (+₽300, +5 BP)`;
      claimStampBtn.disabled = bhState.dailyStampClaimed || doneCount < 3;
    }

    if (milestonesEl) {
      const milestones = [
        { label: 'West Sea Chart 3/3', done: chart.complete },
        { label: 'Aqua Dive Mask Earned', done: quests.boathouseCompleted },
        { label: 'Spar Capt. Briney', done: bhState.brineyWins >= 1 },
        { label: 'Peeko Max Bond 5/5', done: bhState.peekoBond >= 5 },
        { label: 'Wharf Angler 6/6', done: bhState.fishDexSpecies.length >= BOATHOUSE_FISH_SPECIES.length },
        { label: 'Chain Streak ×4', done: bhState.bestFishChain >= 4 },
      ];
      milestonesEl.innerHTML = milestones
        .map((m) => `<div class="bh-milestone ${m.done ? 'is-done' : ''}">${m.done ? '✓' : '○'} ${m.label}</div>`)
        .join('');
    }
  };

  // Rod & Bait Loadout Selectors
  rodBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const rod = btn.getAttribute('data-bh-rod') as BoathouseRodId | null;
      if (rod) {
        sfx.blip();
        stopFishingCast();
        activeRod = rod;
        if (fishPromptEl) fishPromptEl.textContent = 'Press CAST LINE [SPACE] and REEL IN! on "! OH! A BITE!"';
        renderState();
      }
    });
  });

  baitBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const bait = btn.getAttribute('data-bh-bait') as BoathouseBaitId | null;
      if (!bait) return;
      const spec = BOATHOUSE_BAIT_SPECS.find((b) => b.id === bait);
      if (spec?.bagKey && (gameStore.getState().bag[spec.bagKey] || 0) <= 0) {
        sfx.bump();
        setDialogue('Angler Tackle', `You have 0× ${spec.name}! Buy Oran Berries in Salvage Mart or harvest Berry Garden.`);
        return;
      }
      sfx.blip();
      activeBait = bait;
      renderState();
    });
  });

  const handleCast = () => {
    if (fishingActive) return;
    const spec = BOATHOUSE_BAIT_SPECS.find((b) => b.id === activeBait);
    if (spec?.bagKey && !consumeBoathouseBait(activeBait)) {
      activeBait = 'none';
      sfx.bump();
      setDialogue('Angler Tackle', `Out of ${spec.name}! Switched back to Free Drift Lure.`);
      renderState();
      return;
    }
    sfx.select();
    fishingActive = true;
    bobberPhase = 0;
    if (castBtn) castBtn.disabled = true;
    if (reelBtn) reelBtn.disabled = false;
    if (fishPromptEl) fishPromptEl.textContent = 'Bobber drifting... Hit REEL IN! [SPACE] right when "! OH! A BITE!" pops!';
    syncBoathouseVisualState({ castingFish: true });
    setHighlightedBoathouseStation('fishing-rack');
    ensurePierLoop();
  };

  const handleReel = () => {
    if (!fishingActive) return;
    const snapPos = bobberPos01;
    stopFishingCast();
    const tide = getCurrentWestSeaTide();
    const bhBefore = loadBoathouseState();
    const res = evaluateFishingCast(activeRod, snapPos, Math.random, {
      baitId: activeBait,
      tideWindowBonus: tide.windowBonus,
      rarePullBonus: tide.rarePullBonus,
      shinyMult: computeChainShinyMult(bhBefore.fishChain),
    });
    if (fishPromptEl) fishPromptEl.textContent = res.message;
    setDialogue('Captain Briney', res.message);

    if (res.hit && res.species) {
      lastHookedSpecies = res.species;
      lastHookedChain = res.chainCount;
      lastHookedShiny = res.isShiny;
      splashUntil = Date.now() + 2400;
      triggerBoathouseAnimation(
        `${res.isShiny ? '★ SHINY ' : ''}${res.species.name.toUpperCase()}!`,
        res.isShiny ? '#fde047' : '#38bdf8',
        'fish',
        'fishing-rack'
      );
      if (hookedBannerEl) hookedBannerEl.hidden = false;
      if (hookedSpriteEl) {
        renderPokemonMiniSprite(hookedSpriteEl, {
          speciesId: res.species.speciesId,
          type: res.species.primaryType,
          isShiny: res.isShiny,
        });
      }
      if (hookedTitleEl) {
        hookedTitleEl.textContent = `${res.isShiny ? '★ SHINY ' : ''}${res.species.name.toUpperCase()} (${res.lengthCm} cm) · CHAIN ×${res.chainCount}`;
      }
      if (hookedSubEl) {
        hookedSubEl.textContent = `Chain Shiny Odds ${res.shinyMult}×! Battle & Catch this ${res.species.name} now!`;
      }
      if (catchEncounterBtn) {
        catchEncounterBtn.textContent = `BATTLE & CATCH ${res.species.name.toUpperCase()}!`;
      }
    }
    renderState();
  };

  castBtn?.addEventListener('click', handleCast);
  reelBtn?.addEventListener('click', handleReel);

  catchEncounterBtn?.addEventListener('click', () => {
    if (!lastHookedSpecies) return;
    const gs = gameStore.getState();
    const leadLv = Math.max(14, gs.party[0]?.level || 20);
    sfx.encounter();
    if (hookedBannerEl) hookedBannerEl.hidden = true;
    const detail = buildHookedFishEncounterDetail(lastHookedSpecies, {
      rodId: activeRod,
      leadLevel: leadLv,
      chain: lastHookedChain,
    });
    window.dispatchEvent(new CustomEvent('town:wild-encounter', { detail }));
  });

  // Spacebar shortcut inside Angling Tab
  const onKeyDown = (e: KeyboardEvent) => {
    if (currentTab !== 'fishing' || e.code !== 'Space') return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
    if (document.querySelector('[aria-modal="true"]:not(.hidden)')) return;
    e.preventDefault();
    if (fishingActive) handleReel();
    else handleCast();
  };
  window.addEventListener('keydown', onKeyDown);

  // Tab & Header Nav
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-bh-tab') as BoathouseTab | null;
      if (next) {
        sfx.blip();
        switchTab(next);
      }
    });
  });
  chipChartBtn?.addEventListener('click', () => {
    sfx.blip();
    switchTab('voyage', 'sea-chart-table');
  });
  chipRankBtn?.addEventListener('click', () => {
    sfx.blip();
    switchTab('logbook', 'sailor-empoleon');
  });

  // Tier switchers for Briney 2v2 / 3v3
  tierBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.getAttribute('data-bh-tier') as BrineyTier | null;
      if (t) {
        sfx.blip();
        activeTier = t;
        renderState();
      }
    });
  });

  // Delegated clicks inside root
  const onRootClick = (ev: Event) => {
    const target = ev.target as HTMLElement | null;

    const leadBtn = target?.closest<HTMLButtonElement>('[data-bh-lead]');
    if (leadBtn) {
      const idx = Number(leadBtn.getAttribute('data-bh-lead'));
      if (!Number.isNaN(idx)) {
        sfx.select();
        gameStore.setLeadPartyMember(idx);
        const leadName = gameStore.getState().party[0]?.name || 'Lead Pokémon';
        setDialogue('Captain Briney', `${leadName} stepped forward as Party Lead!`);
      }
      return;
    }

    const pinBtn = target?.closest<HTMLButtonElement>('[data-bh-pin]');
    if (pinBtn) {
      const pinKey = pinBtn.getAttribute('data-bh-pin') as ChartRouteSpec['key'] | null;
      if (pinKey) {
        sfx.blip();
        selectedPinKey = pinKey;
        renderState();
      }
      return;
    }

    const sailBtn = target?.closest<HTMLButtonElement>('[data-bh-sail-x]');
    if (sailBtn) {
      const x = Number(sailBtn.getAttribute('data-bh-sail-x') || '11');
      const y = Number(sailBtn.getAttribute('data-bh-sail-y') || '41');
      const autoSurf = sailBtn.getAttribute('data-bh-surf') === '1';
      navigateToWestSea(x, y, autoSurf);
      return;
    }

    const sellBtn = target?.closest<HTMLButtonElement>('[data-bh-sell]');
    if (sellBtn) {
      const bagKey = sellBtn.getAttribute('data-bh-sell') as BagItemKey;
      if (bagKey) {
        const res = sellSalvageAtCaptainPremium(bagKey);
        setHighlightedBoathouseStation('salvage-bench');
        if (res.ok) triggerBoathouseAnimation('SALVAGE SOLD!', '#fde047', 'salvage', 'salvage-bench');
        setDialogue('Captain Briney', res.message);
        renderState();
      }
      return;
    }

    const sellAllBtn = target?.closest<HTMLButtonElement>('[data-bh-sell-all]');
    if (sellAllBtn) {
      const bagKey = sellAllBtn.getAttribute('data-bh-sell-all') as BagItemKey;
      if (bagKey) {
        const res = sellAllSalvageAtCaptainPremium(bagKey);
        setHighlightedBoathouseStation('salvage-bench');
        if (res.ok) triggerBoathouseAnimation('BULK APPRAISED!', '#fde047', 'salvage', 'salvage-bench');
        setDialogue('Captain Briney', res.message);
        renderState();
      }
      return;
    }

    const barterBtn = target?.closest<HTMLButtonElement>('[data-bh-barter]');
    if (barterBtn) {
      const barterId = barterBtn.getAttribute('data-bh-barter');
      if (barterId) {
        const res = barterBoathouseRelic(barterId);
        setHighlightedBoathouseStation('salvage-bench');
        if (res.ok) triggerBoathouseAnimation('RELIC TRADED!', '#fde047', 'salvage', 'salvage-bench');
        setDialogue('Captain Briney', res.message);
        renderState();
      }
      return;
    }

    const buyBtn = target?.closest<HTMLButtonElement>('[data-bh-buy]');
    if (buyBtn) {
      const itemId = buyBtn.getAttribute('data-bh-buy');
      if (itemId) {
        const res = buyBoathouseSupplyItem(itemId, currentDiscountPct);
        setHighlightedBoathouseStation('salvage-bench');
        if (res.ok) triggerBoathouseAnimation('GEAR STOCKED!', '#4ade80', 'salvage', 'salvage-bench');
        setDialogue('Captain Briney', res.message);
        renderState();
      }
      return;
    }

    const walkBtn = target?.closest<HTMLButtonElement>('[data-bh-walk]');
    if (walkBtn) {
      const propId = walkBtn.getAttribute('data-bh-walk');
      if (propId === 'exit') {
        window.location.href = '/';
        return;
      }
      if (propId) {
        sfx.blip();
        setHighlightedBoathouseStation(propId);
        const labelBtn = document.querySelector<HTMLButtonElement>(`.town-label[data-id="${propId}"]`);
        labelBtn?.click();
      }
    }
  };
  root.addEventListener('click', onRootClick);

  healBtn?.addEventListener('click', () => {
    sfx.heal();
    gameStore.healAllParty();
    markBoathouseDailyTask('care');
    setHighlightedBoathouseStation('coastal-hearth');
    triggerBoathouseAnimation('100% TEA HEAL!', '#4ade80', 'tea', 'coastal-hearth');
    setDialogue('Captain Briney', 'Warm sea-salt oolong tea restored 100% Party HP & checked Daily Care!');
    renderState();
  });

  maskBtn?.addEventListener('click', () => {
    const res = completeBoathouseQuest();
    setHighlightedBoathouseStation('captain-briney');
    if (res.ok) triggerBoathouseAnimation('AQUA DIVE MASK!', '#fde047', 'sail', 'captain-briney');
    setDialogue('Captain Briney', res.message);
    renderState();
  });

  battleBtn?.addEventListener('click', () => {
    const gs = gameStore.getState();
    const leadLv = Math.max(16, gs.party[0]?.level || 20);
    const trainer =
      activeTier === 'deckhand' ? buildBrineyDeckhandTrainer(leadLv) : buildCaptainBrineyTrainer(leadLv);
    sfx.select();
    setHighlightedBoathouseStation('captain-briney');
    triggerBoathouseAnimation(
      activeTier === 'deckhand' ? 'DECKHAND 2V2!' : 'ADMIRAL 3V3!',
      '#5eead4',
      'battle',
      'captain-briney'
    );
    window.dispatchEvent(new CustomEvent('town:trainer-battle', { detail: { trainer } }));
  });

  peekoBtn?.addEventListener('click', () => {
    const res = treatBoathousePeeko();
    setHighlightedBoathouseStation('peeko-wingull');
    triggerBoathouseAnimation('PEE-YAH! ♥', '#fb7185', 'heart', 'peeko-wingull');
    setDialogue('Peeko', res.message);
    renderState();
  });

  peekoScoutBtn?.addEventListener('click', () => {
    const res = dispatchPeekoSeaScout();
    setHighlightedBoathouseStation('peeko-wingull');
    if (res.ok) triggerBoathouseAnimation('SEA PARCEL!', '#fde047', 'heart', 'peeko-wingull');
    setDialogue('Peeko', res.message);
    renderState();
  });

  bottlePinBtn?.addEventListener('click', () => {
    const res = openDailySeaBottle();
    setHighlightedBoathouseStation('sea-chart-table');
    if (res.ok) triggerBoathouseAnimation('SEA BOTTLE!', '#fde047', 'sail', 'sea-chart-table');
    setDialogue('Captain Briney', res.message);
    renderState();
  });

  claimStampBtn?.addEventListener('click', () => {
    const res = claimBoathouseDailyStampBonus();
    setHighlightedBoathouseStation('sailor-empoleon');
    if (res.ok) triggerBoathouseAnimation('3/3 STAMP BONUS!', '#fde047', 'sail', 'sailor-empoleon');
    setDialogue('Captain Briney', res.message);
    renderState();
  });

  sellAllLootBtn?.addEventListener('click', () => {
    const res = sellAllSalvageTreasures();
    setHighlightedBoathouseStation('salvage-bench');
    if (res.ok) triggerBoathouseAnimation('ALL LOOT SOLD!', '#fde047', 'salvage', 'salvage-bench');
    setDialogue('Captain Briney', res.message);
    renderState();
  });

  const onSideQuestUpdate = () => renderState();
  const onFocusSection = (ev: Event) => {
    const detail = (ev as CustomEvent<{ tab?: BoathouseTab; speaker?: string; message?: string }>).detail;
    if (detail?.tab) switchTab(detail.tab);
    if (detail?.speaker && detail?.message) {
      setDialogue(detail.speaker, detail.message);
    }
    renderState();
  };

  const onBattleEnded = (ev: Event) => {
    const detail = (ev as CustomEvent<{ trainerId?: string; outcome?: 'victory' | 'defeat' | 'cancelled' }>).detail;
    if (detail?.outcome !== 'victory') return;
    if (detail.trainerId === BOATHOUSE_BRINEY_TRAINER_ID) {
      recordBrineyBoathouseWin();
      gameStore.addBp(10);
      sfx.catchSuccess();
      triggerBoathouseAnimation('+10 BP ADMIRAL!', '#fde047', 'battle', 'captain-briney');
      setDialogue('Captain Briney', '3v3 Admiral Spar Cleared! Earned +₽480, +10 BP & Peeko Bond +1!');
      renderState();
    } else if (detail.trainerId === BOATHOUSE_DECKHAND_TRAINER_ID) {
      recordBrineyBoathouseWin();
      gameStore.addBp(5);
      sfx.catchSuccess();
      triggerBoathouseAnimation('+5 BP DECKHAND!', '#5eead4', 'battle', 'captain-briney');
      setDialogue('Captain Briney', '2v2 Deckhand Spar Cleared! Earned +₽260, +5 BP & Peeko Bond +1!');
      renderState();
    }
  };

  const unsubStore = gameStore.subscribe((st) => renderState(st));
  window.addEventListener('town:side-quest-updated', onSideQuestUpdate);
  window.addEventListener('town:boathouse-updated', onSideQuestUpdate);
  window.addEventListener('boathouse:focus-section', onFocusSection);
  window.addEventListener('town:trainer-battle-ended', onBattleEnded);

  renderPortraits();
  switchTab('charter');
  renderState();

  return () => {
    stopFishingCast();
    stopPierLoop();
    window.removeEventListener('keydown', onKeyDown);
    root.removeEventListener('click', onRootClick);
    unsubStore();
    window.removeEventListener('town:side-quest-updated', onSideQuestUpdate);
    window.removeEventListener('town:boathouse-updated', onSideQuestUpdate);
    window.removeEventListener('boathouse:focus-section', onFocusSection);
    window.removeEventListener('town:trainer-battle-ended', onBattleEnded);
  };
}
