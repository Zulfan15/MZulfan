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
  BOATHOUSE_BRINEY_TRAINER_ID,
  BOATHOUSE_DIVE_SHOP,
  BOATHOUSE_FISH_SPECIES,
  BOATHOUSE_ROD_TIERS,
  BOATHOUSE_SELL_PREMIUM,
  buildCaptainBrineyTrainer,
  buyBoathouseSupplyItem,
  claimBoathouseDailyStampBonus,
  evaluateFishingCast,
  getBoathouseMarinerRank,
  loadBoathouseState,
  markBoathouseDailyTask,
  recordBrineyBoathouseWin,
  sellSalvageAtCaptainPremium,
  treatBoathousePeeko,
  type BoathouseRodId,
} from '../boathouseSystems';
import {
  setHighlightedBoathouseStation,
  syncBoathouseVisualState,
  triggerBoathouseAnimation,
} from '../../engine/boathouseScene';

type BoathouseTab = 'charter' | 'fishing' | 'voyage' | 'salvage' | 'logbook';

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
  const fishChipEl = document.getElementById('bh-fish-chip');
  const bpChipEl = document.getElementById('bh-bp-chip');
  const walletChipEl = document.getElementById('bh-wallet-chip');

  const lcdChartEl = document.getElementById('bh-lcd-chart');
  const lcdMaskEl = document.getElementById('bh-lcd-mask');
  const lcdPeekoEl = document.getElementById('bh-lcd-peeko');
  const lcdWinsEl = document.getElementById('bh-lcd-wins');

  const partyRowEl = document.getElementById('bh-party-row');
  const healBtn = document.getElementById('bh-heal-btn') as HTMLButtonElement | null;
  const brineyRosterEl = document.getElementById('bh-briney-roster');
  const questDescEl = document.getElementById('bh-quest-desc');
  const battleBtn = document.getElementById('bh-battle-btn') as HTMLButtonElement | null;
  const maskBtn = document.getElementById('bh-mask-btn') as HTMLButtonElement | null;
  const peekoBtn = document.getElementById('bh-peeko-btn') as HTMLButtonElement | null;
  const peekoHeartsEl = document.getElementById('bh-peeko-hearts');
  const peekoNextEl = document.getElementById('bh-peeko-next');
  const peekoStatusEl = document.getElementById('bh-peeko-status');

  // Fishing elements
  const fishTodayEl = document.getElementById('bh-fish-today');
  const fishTotalEl = document.getElementById('bh-fish-total');
  const fishRecordEl = document.getElementById('bh-fish-record');
  const rodBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-bh-rod]'));
  const rodDescEl = document.getElementById('bh-rod-desc');
  const zoneGoodEl = document.getElementById('bh-zone-good');
  const zonePerfectEl = document.getElementById('bh-zone-perfect');
  const bobberEl = document.getElementById('bh-bobber');
  const fishPromptEl = document.getElementById('bh-fish-prompt');
  const castBtn = document.getElementById('bh-cast-btn') as HTMLButtonElement | null;
  const reelBtn = document.getElementById('bh-reel-btn') as HTMLButtonElement | null;
  const fishDexEl = document.getElementById('bh-fish-dex');

  // Voyage, Salvage, Logbook
  const voyageListEl = document.getElementById('bh-voyage-list');
  const sellListEl = document.getElementById('bh-sell-list');
  const discountPillEl = document.getElementById('bh-discount-pill');
  const shopListEl = document.getElementById('bh-shop-list');
  const rankTitleEl = document.getElementById('bh-rank-title');
  const rankPtsEl = document.getElementById('bh-rank-pts');
  const rankFillEl = document.getElementById('bh-rank-fill');
  const dailyStampsEl = document.getElementById('bh-daily-stamps');
  const claimStampBtn = document.getElementById('bh-claim-stamp-btn') as HTMLButtonElement | null;
  const milestonesEl = document.getElementById('bh-milestones-grid');

  const dlgSpeakerEl = document.getElementById('bh-dialogue-speaker');
  const dlgTextEl = document.getElementById('bh-dialogue-text');

  let currentDiscountPct = 0;
  let activeRod: BoathouseRodId = 'bamboo';
  let fishingActive = false;
  let bobberPhase = 0;
  let bobberPos01 = 0.5;
  let fishingRafId: number | null = null;
  let lastFishingTs = 0;

  const stopFishingLoop = () => {
    fishingActive = false;
    if (fishingRafId !== null) {
      cancelAnimationFrame(fishingRafId);
      fishingRafId = null;
    }
    if (castBtn) castBtn.disabled = false;
    if (reelBtn) reelBtn.disabled = true;
    syncBoathouseVisualState({ castingFish: false });
  };

  const stepFishingLoop = (ts: number) => {
    if (!fishingActive) return;
    if (!lastFishingTs) lastFishingTs = ts;
    const dt = Math.min(0.05, (ts - lastFishingTs) / 1000);
    lastFishingTs = ts;

    const rod = BOATHOUSE_ROD_TIERS.find((r) => r.id === activeRod) || BOATHOUSE_ROD_TIERS[0];
    bobberPhase += dt * 3.1 * rod.speedMult;
    bobberPos01 = 0.5 + Math.sin(bobberPhase) * 0.46;
    if (bobberEl) {
      bobberEl.style.left = `${(bobberPos01 * 100).toFixed(1)}%`;
    }
    fishingRafId = requestAnimationFrame(stepFishingLoop);
  };

  const setDialogue = (speaker: string, text: string) => {
    if (dlgSpeakerEl) dlgSpeakerEl.textContent = `${speaker}: `;
    if (dlgTextEl) dlgTextEl.textContent = text;
  };

  const tabDefaultStation: Record<BoathouseTab, string> = {
    charter: 'captain-briney',
    fishing: 'fishing-rack',
    voyage: 'sea-chart-table',
    salvage: 'salvage-bench',
    logbook: 'sailor-empoleon',
  };

  const switchTab = (next: BoathouseTab, focusPropId?: string) => {
    if (next !== 'fishing' && fishingActive) {
      stopFishingLoop();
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
  };

  const renderState = (gs: GameState = gameStore.getState()) => {
    const quests = loadWorldSideQuests();
    const chart = getWestSeaChartProgress();
    const bhState = loadBoathouseState();
    const today = new Date();
    const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const peekoDoneToday = bhState.peekoCareDate === todayKey;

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
    if (fishChipEl) fishChipEl.textContent = `${bhState.fishDexSpecies.length}/${BOATHOUSE_FISH_SPECIES.length}`;
    if (bpChipEl) bpChipEl.textContent = String(gs.bp || 0);
    if (walletChipEl) walletChipEl.textContent = `₽${gs.pokedollars}`;

    if (lcdChartEl) lcdChartEl.textContent = `${chart.count}/3`;
    if (lcdMaskEl) lcdMaskEl.textContent = quests.boathouseCompleted ? '2X DIVES' : 'OPEN';
    if (lcdPeekoEl) lcdPeekoEl.textContent = `${bhState.peekoBond}/5`;
    if (lcdWinsEl) lcdWinsEl.textContent = String(bhState.brineyWins);

    // Party Lead Selector (.pkm-pk-chip)
    if (partyRowEl) {
      if (gs.party.length === 0) {
        partyRowEl.innerHTML = '<span style="font-size:0.72rem;color:#64748b;">No Pokémon in Party yet.</span>';
      } else {
        partyRowEl.innerHTML = gs.party
          .map((mon, idx) => {
            const isLead = idx === 0;
            const hpPct = mon.maxHp > 0 ? Math.max(0, Math.min(100, Math.round((mon.hp / mon.maxHp) * 100))) : 100;
            return `
              <button type="button" class="pkm-pk-chip ${isLead ? 'is-active' : ''}" data-bh-lead="${idx}" title="Set ${escHtml(mon.name)} as Party Lead">
                <canvas width="24" height="24" data-mini-sid="${escHtml(mon.speciesId)}" data-mini-type="${escHtml(mon.type)}" data-mini-col="${escHtml(mon.color)}" data-mini-shiny="${mon.isShiny ? '1' : '0'}"></canvas>
                <span><strong>${escHtml(mon.name)}</strong> Lv.${mon.level} · ${hpPct}%</span>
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

    // Captain Briney Scout Squad
    const leadLv = Math.max(16, gs.party[0]?.level || 20);
    const brineyTrainer = buildCaptainBrineyTrainer(leadLv);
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
              <canvas width="28" height="28" data-scout-sid="${escHtml(mon.critterId || 'samurott')}" style="width:26px;height:26px;image-rendering:pixelated;flex-shrink:0;"></canvas>
              <div class="bh-scout-meta">
                <span class="bh-scout-name">${escHtml(mon.name)} <span style="font-family:var(--font-mono,monospace);color:#475569;">Lv.${mon.level}</span></span>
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
      questDescEl.innerHTML = quests.boathouseCompleted
        ? '<strong>Aqua Dive Mask Earned!</strong> All 3 West Sea Dive Trenches allow <strong>2× daily dives</strong>. Rematch Captain Briney anytime for +₽480 &amp; +10 BP!'
        : `<strong>West Sea Chart (${chart.count}/3):</strong> Whirl Isles [${chart.state.boathouseCharted.whirl ? '✓' : 'OPEN'}], Coral Islet [${chart.state.boathouseCharted.coralIslet ? '✓' : 'OPEN'}], Dive Trench [${chart.state.boathouseCharted.diveTrench ? '✓' : 'OPEN'}].`;
    }
    if (maskBtn) {
      maskBtn.textContent = quests.boathouseCompleted
        ? 'AQUA DIVE MASK OWNED ✓'
        : chart.complete
          ? 'CLAIM AQUA DIVE MASK (+₽500)'
          : `CHART PROGRESS (${chart.count}/3)`;
      maskBtn.disabled = quests.boathouseCompleted;
    }

    // Peeko 5-Heart Bond Bar
    if (peekoHeartsEl) {
      peekoHeartsEl.textContent = `${'♥'.repeat(bhState.peekoBond)}${'○'.repeat(5 - bhState.peekoBond)}`;
    }
    if (peekoNextEl) {
      peekoNextEl.textContent =
        bhState.peekoBond < 3
          ? 'LV.3: PEARL'
          : bhState.peekoBond < 5
            ? 'LV.5: WATER STONE'
            : 'MAX BOND ★';
      peekoNextEl.classList.toggle('is-owned', bhState.peekoBond >= 5);
    }
    if (peekoStatusEl) {
      peekoStatusEl.textContent = peekoDoneToday
        ? 'Peeko is full & chirpy today! Click anytime to heal Party 100%.'
        : 'Feed Peeko a Sea-Salt Puff for +₽140, Lead Bond +6, Peeko ♥ +1 & Full Heal!';
    }
    if (peekoBtn) {
      peekoBtn.textContent = peekoDoneToday ? 'PAT PEEKO (+HEAL)' : 'FEED PEEKO PUFF (+₽140)';
    }

    // Fishing Tab
    if (fishTodayEl) fishTodayEl.textContent = `${Math.min(4, bhState.fishCaughtToday)}/4 BOUNTIES`;
    if (fishTotalEl) fishTotalEl.textContent = String(bhState.fishCaughtTotal);
    if (fishRecordEl) fishRecordEl.textContent = `${bhState.fishBestLengthCm} cm`;

    const rodSpec = BOATHOUSE_ROD_TIERS.find((r) => r.id === activeRod) || BOATHOUSE_ROD_TIERS[0];
    if (rodDescEl) rodDescEl.textContent = `${rodSpec.name} · ${rodSpec.desc}`;
    rodBtns.forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-bh-rod') === activeRod);
    });
    if (zoneGoodEl) {
      const leftPct = (0.5 - rodSpec.windowHalf) * 100;
      const widthPct = rodSpec.windowHalf * 200;
      zoneGoodEl.style.left = `${leftPct}%`;
      zoneGoodEl.style.width = `${widthPct}%`;
    }
    if (zonePerfectEl) {
      const leftPct = (0.5 - rodSpec.perfectHalf) * 100;
      const widthPct = rodSpec.perfectHalf * 200;
      zonePerfectEl.style.left = `${leftPct}%`;
      zonePerfectEl.style.width = `${widthPct}%`;
    }

    if (fishDexEl) {
      fishDexEl.innerHTML = BOATHOUSE_FISH_SPECIES.map((sp) => {
        const caught = bhState.fishDexSpecies.includes(sp.speciesId);
        return `
          <div class="bh-fish-card ${caught ? 'is-caught' : ''}">
            <canvas width="24" height="24" data-fish-sid="${escHtml(sp.speciesId)}" style="width:24px;height:24px;image-rendering:pixelated;flex-shrink:0;"></canvas>
            <div style="min-width:0;">
              <div style="font-size:0.71rem;font-weight:800;color:#0f172a;">${escHtml(sp.name)}</div>
              <div style="font-family:var(--font-mono,monospace);font-size:0.59rem;color:${caught ? '#0f766e' : '#64748b'};">
                ${caught ? `LOGGED · +₽${sp.bonusMoney}` : sp.rarity.toUpperCase()}
              </div>
            </div>
          </div>
        `;
      }).join('');
      fishDexEl.querySelectorAll<HTMLCanvasElement>('[data-fish-sid]').forEach((cv) => {
        renderPokemonMiniSprite(cv, { speciesId: cv.dataset.fishSid || 'omanyte', type: 'Water' });
      });
    }

    // Voyage Tab
    if (voyageListEl) {
      const hasMask = gameStore.hasKeyItem('dive_mask');
      const maxDives = hasMask ? 2 : 1;
      const destinations = [
        {
          title: 'Open West Sea Waters',
          coords: '(11, 41) · Samurott Surf Launch',
          iconKey: 'super_rod',
          status: 'FREE CHARTER',
          done: true,
          x: 11,
          y: 41,
          autoSurf: true,
          btnLabel: 'SURF →',
        },
        {
          title: 'Whirl Islands Silver Sanctum',
          coords: '(5, 21) · Lugia Altar',
          iconKey: 'dawn_stone',
          status: quests.whirlSanctumCleared
            ? 'CLEARED'
            : chart.state.boathouseCharted.whirl
              ? 'CHARTED'
              : 'UNEXPLORED',
          done: chart.state.boathouseCharted.whirl,
          x: 5,
          y: 21,
          autoSurf: true,
          btnLabel: 'SURF →',
        },
        {
          title: 'Coral Treasure Islet Dock',
          coords: '(4, 48) · Daily Salvage',
          iconKey: 'pearl',
          status: chart.state.boathouseCharted.coralIslet ? 'CHARTED' : 'UNEXPLORED',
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

      voyageListEl.innerHTML = destinations
        .map(
          (d) => `
            <article class="pkm-shop-row">
              <div class="pkm-shop-row__left">
                <div class="pkm-item-icon-box" style="background:#f0fdfa;">
                  <canvas width="24" height="24" data-item-icon="${escHtml(d.iconKey)}" style="width:20px;height:20px;image-rendering:pixelated;"></canvas>
                </div>
                <div class="pkm-shop-row__info">
                  <div class="pkm-shop-row__head">
                    <span class="pkm-shop-row__name">${escHtml(d.title)}</span>
                    <span class="pkm-stock-pill ${d.done ? 'is-owned' : ''}">${escHtml(d.status)}</span>
                  </div>
                  <p class="pkm-shop-row__desc">${escHtml(d.coords)}</p>
                </div>
              </div>
              <div class="pkm-shop-row__actions">
                <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--teal" data-bh-sail-x="${d.x}" data-bh-sail-y="${d.y}" data-bh-surf="${d.autoSurf ? '1' : '0'}">
                  ${escHtml(d.btnLabel)}
                </button>
              </div>
            </article>
          `
        )
        .join('');
      hydrateItemIcons(voyageListEl);
    }

    // Salvage Sell + Dive Supply Shop
    if (sellListEl) {
      sellListEl.innerHTML = BOATHOUSE_SELL_PREMIUM.map((item) => {
        const qty = gs.bag[item.bagKey] || 0;
        return `
          <article class="pkm-shop-row">
            <div class="pkm-shop-row__left">
              <div class="pkm-item-icon-box" style="background:#fffbeb;">
                <canvas width="24" height="24" data-item-icon="${item.iconKey}" style="width:20px;height:20px;image-rendering:pixelated;"></canvas>
              </div>
              <div class="pkm-shop-row__info">
                <div class="pkm-shop-row__head">
                  <span class="pkm-shop-row__name">${escHtml(item.name)}</span>
                  <span class="pkm-stock-pill ${qty > 0 ? 'is-owned' : ''}">BAG: ${qty} · +₽${item.premiumPrice}</span>
                </div>
                <p class="pkm-shop-row__desc">${escHtml(item.desc)}</p>
              </div>
            </div>
            <div class="pkm-shop-row__actions">
              <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--gold" data-bh-sell="${item.bagKey}" ${qty <= 0 ? 'disabled' : ''}>
                SELL 1
              </button>
            </div>
          </article>
        `;
      }).join('');
      hydrateItemIcons(sellListEl);
    }

    if (discountPillEl) {
      discountPillEl.textContent = `${rank.discountPct}% MARINER DISCOUNT`;
      discountPillEl.classList.toggle('is-owned', rank.discountPct > 0);
    }
    if (shopListEl) {
      const mult = Math.max(0.75, 1 - rank.discountPct / 100);
      shopListEl.innerHTML = BOATHOUSE_DIVE_SHOP.map((item) => {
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
              <button type="button" class="pkm-btn pkm-btn--sm ${item.currency === 'money' ? 'pkm-btn--gold' : 'pkm-btn--blue'}" data-bh-buy="${item.id}" ${canAfford ? '' : 'disabled'}>
                BUY
              </button>
            </div>
          </article>
        `;
      }).join('');
      hydrateItemIcons(shopListEl);
    }

    // Logbook Tab
    if (rankTitleEl) {
      rankTitleEl.textContent = rank.title.toUpperCase();
      rankTitleEl.style.background = rank.badgeColor;
    }
    if (rankPtsEl) {
      rankPtsEl.textContent = `${rank.points} / ${rank.nextPoints} PTS · FISH: ${bhState.fishCaughtTotal}`;
    }
    if (rankFillEl) {
      const pct = Math.min(100, Math.round((rank.points / Math.max(1, rank.nextPoints)) * 100));
      rankFillEl.style.width = `${pct}%`;
    }
    if (dailyStampsEl) {
      const stamps = [
        { label: 'Peeko/Tea Care', done: bhState.dailyTasksToday.care },
        { label: 'Catch 1 Fish', done: bhState.dailyTasksToday.fish },
        { label: 'Briney/Sail', done: bhState.dailyTasksToday.voyage },
      ];
      dailyStampsEl.innerHTML = stamps
        .map(
          (s) =>
            `<span class="bh-stamp-pill ${s.done ? 'is-done' : ''}">${s.done ? '✓' : '○'} ${escHtml(s.label)}</span>`
        )
        .join('');
    }
    if (claimStampBtn) {
      const doneCount =
        (bhState.dailyTasksToday.care ? 1 : 0) +
        (bhState.dailyTasksToday.fish ? 1 : 0) +
        (bhState.dailyTasksToday.voyage ? 1 : 0);
      claimStampBtn.textContent = bhState.dailyStampClaimed
        ? 'STAMP CLAIMED TODAY ✓'
        : `CLAIM ${doneCount}/3 STAMP (+₽300, +5 BP)`;
      claimStampBtn.disabled = bhState.dailyStampClaimed;
    }
    if (milestonesEl) {
      const items = [
        { label: 'Aqua Dive Mask Earned', done: quests.boathouseCompleted },
        { label: 'Briney 3v3 Spar Won', done: bhState.brineyWins >= 1 },
        { label: 'Peeko Bond Lv.3+', done: bhState.peekoBond >= 3 },
        { label: 'Whirl Isles Charted', done: chart.state.boathouseCharted.whirl },
        { label: 'Coral Islet Charted', done: chart.state.boathouseCharted.coralIslet },
        { label: 'Dive Trench Charted', done: chart.state.boathouseCharted.diveTrench },
        { label: '3+ Fish Species', done: bhState.fishDexSpecies.length >= 3 },
        { label: 'All 6 Fish Caught', done: bhState.fishDexSpecies.length >= BOATHOUSE_FISH_SPECIES.length },
      ];
      milestonesEl.innerHTML = items
        .map(
          (m) => `
            <div class="bh-milestone ${m.done ? 'is-done' : ''}">
              <span>${m.done ? '★' : '○'}</span>
              <span>${escHtml(m.label)}</span>
            </div>
          `
        )
        .join('');
    }
  };

  // Wire Tabs & Header Chips
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = (btn.getAttribute('data-bh-tab') || 'charter') as BoathouseTab;
      sfx.blip();
      switchTab(t);
    });
  });

  chipChartBtn?.addEventListener('click', () => {
    sfx.blip();
    switchTab('voyage');
  });
  chipRankBtn?.addEventListener('click', () => {
    sfx.blip();
    switchTab('logbook');
  });

  // Fishing Controls
  rodBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const rod = btn.getAttribute('data-bh-rod') as BoathouseRodId;
      if (rod) {
        sfx.blip();
        stopFishingLoop();
        activeRod = rod;
        if (fishPromptEl) fishPromptEl.textContent = 'Press CAST LINE and hit REEL IN inside the gold center!';
        renderState();
      }
    });
  });

  castBtn?.addEventListener('click', () => {
    sfx.select();
    fishingActive = true;
    lastFishingTs = 0;
    bobberPhase = 0;
    if (castBtn) castBtn.disabled = true;
    if (reelBtn) reelBtn.disabled = false;
    if (fishPromptEl) fishPromptEl.textContent = 'Bobber is drifting — click REEL IN! right on the center zone!';
    syncBoathouseVisualState({ castingFish: true });
    setHighlightedBoathouseStation('fishing-rack');
    fishingRafId = requestAnimationFrame(stepFishingLoop);
  });

  reelBtn?.addEventListener('click', () => {
    if (!fishingActive) return;
    const snapPos = bobberPos01;
    stopFishingLoop();
    const res = evaluateFishingCast(activeRod, snapPos);
    if (fishPromptEl) fishPromptEl.textContent = res.message;
    setDialogue('Pier Tackle Rack', res.message);
    if (res.hit && res.species) {
      triggerBoathouseAnimation(`${res.species.name.toUpperCase()} HOOKED!`, '#38bdf8', 'fish', 'fishing-rack');
    }
    renderState();
  });

  const onRootClick = (ev: Event) => {
    const target = ev.target as HTMLElement | null;

    const leadBtn = target?.closest<HTMLButtonElement>('[data-bh-lead]');
    if (leadBtn) {
      const idx = Number(leadBtn.getAttribute('data-bh-lead'));
      if (!Number.isNaN(idx)) {
        sfx.select();
        gameStore.setLeadPartyMember(idx);
        const leadName = gameStore.getState().party[0]?.name || 'Lead Pokémon';
        setDialogue('Boathouse Deck', `${leadName} stepped forward as Party Lead!`);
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
        if (res.ok) triggerBoathouseAnimation('+25% SOLD!', '#fde047', 'salvage', 'salvage-bench');
        setDialogue('Salvage Appraisal', res.message);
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
        setDialogue('Wharf Supply Counter', res.message);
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
    setDialogue('Sailor Tea Nook', 'Warm sea-salt tea restored 100% Party HP & checked Daily Care!');
    renderState();
  });

  maskBtn?.addEventListener('click', () => {
    const res = completeBoathouseQuest();
    setHighlightedBoathouseStation('captain-briney');
    if (res.ok) {
      triggerBoathouseAnimation('AQUA DIVE MASK!', '#fde047', 'sail', 'captain-briney');
    }
    setDialogue('Captain Briney', res.message);
    renderState();
  });

  battleBtn?.addEventListener('click', () => {
    const gs = gameStore.getState();
    const leadLv = Math.max(16, gs.party[0]?.level || 20);
    sfx.select();
    setHighlightedBoathouseStation('captain-briney');
    triggerBoathouseAnimation('BRINEY 3V3 SPAR!', '#5eead4', 'battle', 'captain-briney');
    window.dispatchEvent(
      new CustomEvent('town:trainer-battle', {
        detail: { trainer: buildCaptainBrineyTrainer(leadLv) },
      })
    );
  });

  peekoBtn?.addEventListener('click', () => {
    const res = treatBoathousePeeko();
    setHighlightedBoathouseStation('peeko-wingull');
    triggerBoathouseAnimation('PEE-YAH! ♥', '#fb7185', 'heart', 'peeko-wingull');
    setDialogue('Peeko · Wingull', res.message);
    renderState();
  });

  claimStampBtn?.addEventListener('click', () => {
    const res = claimBoathouseDailyStampBonus();
    setHighlightedBoathouseStation('sailor-empoleon');
    if (res.ok) {
      triggerBoathouseAnimation('3/3 STAMP BONUS!', '#fde047', 'sail', 'sailor-empoleon');
    }
    setDialogue('Mariner Logbook', res.message);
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
      triggerBoathouseAnimation('+10 BP SEA MASTER!', '#fde047', 'battle', 'captain-briney');
      setDialogue('Captain Briney', '3v3 Boathouse Spar Cleared! Earned +₽480, +10 BP & Peeko Bond +1!');
      renderState();
    }
  };

  const unsubStore = gameStore.subscribe((st) => renderState(st));
  window.addEventListener('town:side-quest-updated', onSideQuestUpdate);
  window.addEventListener('town:boathouse-updated', onSideQuestUpdate);
  window.addEventListener('boathouse:focus-section', onFocusSection);
  window.addEventListener('town:trainer-battle-ended', onBattleEnded);

  switchTab('charter');
  renderState();

  return () => {
    stopFishingLoop();
    root.removeEventListener('click', onRootClick);
    unsubStore();
    window.removeEventListener('town:side-quest-updated', onSideQuestUpdate);
    window.removeEventListener('town:boathouse-updated', onSideQuestUpdate);
    window.removeEventListener('boathouse:focus-section', onFocusSection);
    window.removeEventListener('town:trainer-battle-ended', onBattleEnded);
  };
}
