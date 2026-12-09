import { gameStore, type GameState } from '../store';
import { sfx } from '../sfx';
import { renderPokemonItemIcon } from '../pokemonItemIcons';
import { renderPokemonMiniSprite } from '../pokemonSpriteHelper';
import { claimEastCoronetToriiBlessing, loadWorldSideQuests } from '../worldSideQuests';
import {
  applyOrbDialStep,
  buildSpearCreationTrainer,
  buildSpearCynthiaTrainer,
  buySpearPillarItem,
  claimSpearPillarDailyStamp,
  getSpearPillarRank,
  isOrbAligned,
  loadSpearPillarState,
  markSpearPillarDailyTask,
  offerToCreationDuo,
  recordOrbAlignmentWin,
  recordSpearPillarWin,
  SPEAR_ALIGN_TIERS,
  SPEAR_CREATION_TRAINER_ID,
  SPEAR_CYNTHIA_TRAINER_ID,
  SPEAR_DAILY_ALIGN_LIMIT,
  SPEAR_PILLAR_SHOP,
  useAstralFountain,
  type SpearAlignTierId,
} from '../spearPillarSystems';
import {
  setHighlightedSpearPillarStation,
  syncSpearPillarVisualState,
  triggerSpearPillarPulse,
} from '../../engine/spearPillarScene';

type SpearPillarTab = 'sanctum' | 'orbs' | 'myths' | 'treasury' | 'chronicle';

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

function warpToCoronetOverworld(x: number, y: number) {
  sfx.door();
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.setItem('town:respawn', `${x},${y},down`);
    sessionStorage.setItem('town:fly_anim', '1');
  }
  window.location.href = '/';
}

export function initSpearPillarPage(): (() => void) | null {
  const root = document.getElementById('spear-pillar-root');
  if (!root) return null;

  hydrateItemIcons(root);

  const tabBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-sp-tab]'));
  const panes = Array.from(root.querySelectorAll<HTMLElement>('[data-sp-pane]'));

  const chipSealBtn = document.getElementById('sp-chip-seal');
  const chipRankBtn = document.getElementById('sp-chip-rank');
  const sealChipEl = document.getElementById('sp-seal-chip');
  const rankChipEl = document.getElementById('sp-rank-chip');
  const alignChipEl = document.getElementById('sp-align-chip');
  const bpChipEl = document.getElementById('sp-bp-chip');
  const walletChipEl = document.getElementById('sp-wallet-chip');

  const lcdCreationEl = document.getElementById('sp-lcd-creation');
  const lcdDuoEl = document.getElementById('sp-lcd-duo');
  const lcdToriiEl = document.getElementById('sp-lcd-torii');
  const lcdWinsEl = document.getElementById('sp-lcd-wins');

  const partyRowEl = document.getElementById('sp-party-row');
  const healBtn = document.getElementById('sp-heal-btn') as HTMLButtonElement | null;
  const bossTitleEl = document.getElementById('sp-boss-title');
  const bossRosterEl = document.getElementById('sp-boss-roster');
  const questDescEl = document.getElementById('sp-quest-desc');
  const battleBtn = document.getElementById('sp-battle-btn') as HTMLButtonElement | null;
  const summonDialgaBtn = document.getElementById('sp-summon-dialga-btn') as HTMLButtonElement | null;
  const summonPalkiaBtn = document.getElementById('sp-summon-palkia-btn') as HTMLButtonElement | null;
  const duoHeartsEl = document.getElementById('sp-duo-hearts');
  const duoNextEl = document.getElementById('sp-duo-next');
  const duoStatusEl = document.getElementById('sp-duo-status');
  const duoBtn = document.getElementById('sp-duo-btn') as HTMLButtonElement | null;

  // Tri-Orbs Puzzle Elements
  const alignTodayEl = document.getElementById('sp-align-today');
  const alignTotalEl = document.getElementById('sp-align-total');
  const alignMovesEl = document.getElementById('sp-align-moves');
  const tierBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-sp-tier]'));
  const tierDescEl = document.getElementById('sp-tier-desc');
  const degEls = [
    document.getElementById('sp-deg-0'),
    document.getElementById('sp-deg-1'),
    document.getElementById('sp-deg-2'),
  ];
  const orbCardEls = [
    root.querySelector<HTMLElement>('[data-sp-orb="0"]'),
    root.querySelector<HTMLElement>('[data-sp-orb="1"]'),
    root.querySelector<HTMLElement>('[data-sp-orb="2"]'),
  ];
  const orbPromptEl = document.getElementById('sp-orb-prompt');
  const resetOrbsBtn = document.getElementById('sp-reset-orbs-btn') as HTMLButtonElement | null;

  // Myths, Treasury, Chronicle
  const toriiCharmBtn = document.getElementById('sp-torii-charm-btn') as HTMLButtonElement | null;
  const discountPillEl = document.getElementById('sp-discount-pill');
  const shopListEl = document.getElementById('sp-shop-list');
  const rankTitleEl = document.getElementById('sp-rank-title');
  const rankPtsEl = document.getElementById('sp-rank-pts');
  const rankFillEl = document.getElementById('sp-rank-fill');
  const dailyStampsEl = document.getElementById('sp-daily-stamps');
  const claimStampBtn = document.getElementById('sp-claim-stamp-btn') as HTMLButtonElement | null;
  const milestonesEl = document.getElementById('sp-milestones-grid');

  const dlgSpeakerEl = document.getElementById('sp-dialogue-speaker');
  const dlgTextEl = document.getElementById('sp-dialogue-text');

  let currentDiscountPct = 0;
  let activeTier: SpearAlignTierId = 'time_ring';
  let currentRings: [number, number, number] = [2, 3, 3];
  let orbMoves = 0;

  const resetOrbsBoard = (tierId: SpearAlignTierId = activeTier) => {
    const spec = SPEAR_ALIGN_TIERS.find((t) => t.id === tierId) || SPEAR_ALIGN_TIERS[0];
    activeTier = spec.id;
    currentRings = [spec.initialRings[0], spec.initialRings[1], spec.initialRings[2]];
    orbMoves = 0;
  };

  const setDialogue = (speaker: string, text: string) => {
    if (dlgSpeakerEl) dlgSpeakerEl.textContent = `${speaker}: `;
    if (dlgTextEl) dlgTextEl.textContent = text;
  };

  const tabDefaultStation: Record<SpearPillarTab, string> = {
    sanctum: 'champion-cynthia',
    orbs: 'tri-orb-altar',
    myths: 'celestial-tablet',
    treasury: 'relic-treasury',
    chronicle: 'sinnoh-chronicle',
  };

  const switchTab = (next: SpearPillarTab, focusPropId?: string) => {
    tabBtns.forEach((btn) => {
      const match = btn.getAttribute('data-sp-tab') === next;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });
    panes.forEach((pane) => {
      const match = pane.getAttribute('data-sp-pane') === next;
      pane.hidden = !match;
    });
    setHighlightedSpearPillarStation(focusPropId || tabDefaultStation[next]);
  };

  const renderState = (gs: GameState = gameStore.getState()) => {
    const quests = loadWorldSideQuests();
    const spState = loadSpearPillarState();
    const now = new Date();
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const duoDoneToday = spState.duoOfferDate === todayKey;
    const toriiClaimedToday = quests.eastToriiBlessingDate === todayKey;

    syncSpearPillarVisualState({
      creationCleared: spState.creationCleared,
      duoOffered: duoDoneToday,
    });

    const rank = getSpearPillarRank({
      creationCleared: spState.creationCleared,
      celestialBond: spState.celestialBond,
      sanctumWins: spState.sanctumWins,
      alignmentsTotal: spState.alignmentsTotal,
    });
    currentDiscountPct = rank.discountPct;

    if (sealChipEl) sealChipEl.textContent = spState.creationCleared ? 'AWAKENED ★' : 'DORMANT';
    if (rankChipEl) rankChipEl.textContent = rank.discountPct > 0 ? `${rank.title.toUpperCase()} (-${rank.discountPct}%)` : rank.title.toUpperCase();
    if (alignChipEl) alignChipEl.textContent = String(spState.alignmentsTotal);
    if (bpChipEl) bpChipEl.textContent = String(gs.bp || 0);
    if (walletChipEl) walletChipEl.textContent = `₽${gs.pokedollars}`;

    if (lcdCreationEl) lcdCreationEl.textContent = spState.creationCleared ? 'AWAKENED' : 'SEALED';
    if (lcdDuoEl) lcdDuoEl.textContent = `${spState.celestialBond}/5`;
    if (lcdToriiEl) lcdToriiEl.textContent = toriiClaimedToday ? 'CLAIMED' : 'READY';
    if (lcdWinsEl) lcdWinsEl.textContent = String(spState.sanctumWins);

    // Party Lead Selector
    if (partyRowEl) {
      if (gs.party.length === 0) {
        partyRowEl.innerHTML = '<span style="font-size:0.72rem;color:#64748b;">No Pokémon in Party yet.</span>';
      } else {
        partyRowEl.innerHTML = gs.party
          .map((mon, idx) => {
            const isLead = idx === 0;
            const hpPct = mon.maxHp > 0 ? Math.max(0, Math.min(100, Math.round((mon.hp / mon.maxHp) * 100))) : 100;
            return `
              <button type="button" class="pkm-pk-chip ${isLead ? 'is-active' : ''}" data-sp-lead="${idx}" title="Set ${escHtml(mon.name)} as Party Lead">
                <canvas width="24" height="24" data-mini-sid="${escHtml(mon.speciesId)}" data-mini-type="${escHtml(mon.type)}" data-mini-col="${escHtml(mon.color)}" data-mini-shiny="${mon.isShiny ? '1' : '0'}"></canvas>
                <span><strong>${escHtml(mon.name)}</strong> Lv.${mon.level} · ${hpPct}%</span>
              </button>
            `;
          })
          .join('');
        partyRowEl.querySelectorAll<HTMLCanvasElement>('[data-mini-sid]').forEach((cv) => {
          renderPokemonMiniSprite(cv, {
            speciesId: cv.dataset.miniSid || 'dialga',
            type: cv.dataset.miniType,
            color: cv.dataset.miniCol,
            isShiny: cv.dataset.miniShiny === '1',
          });
        });
      }
    }

    // Active Sanctum Roster
    const leadLv = Math.max(20, gs.party[0]?.level || 24);
    const activeTrainer = spState.creationCleared
      ? buildSpearCynthiaTrainer(leadLv)
      : buildSpearCreationTrainer(leadLv);

    if (bossTitleEl) {
      bossTitleEl.textContent = spState.creationCleared
        ? 'CHAMPION CYNTHIA & DIALGA · 3V3 SUMMIT REMATCH (+₽560 & +14 BP)'
        : 'CREATION DUO TRIAL · 2V2 DIALGA & PALKIA (+₽460 & DAWN STONE)';
    }
    if (bossRosterEl) {
      bossRosterEl.innerHTML = activeTrainer.team
        .map((mon) => {
          const secondPill =
            mon.critterId === 'dialga'
              ? '<span class="pkm-type pkm-type--dragon">DRAGON</span>'
              : mon.critterId === 'palkia'
                ? '<span class="pkm-type pkm-type--dragon">DRAGON</span>'
                : mon.critterId === 'lucario'
                  ? '<span class="pkm-type pkm-type--steel">STEEL</span>'
                  : mon.critterId === 'garchomp'
                    ? '<span class="pkm-type pkm-type--ground">GROUND</span>'
                    : '';
          const mainTypeClass = mon.type.toLowerCase();
          return `
            <div class="sp-scout-card">
              <canvas width="28" height="28" data-scout-sid="${escHtml(mon.critterId || 'dialga')}" data-scout-type="${escHtml(mon.type)}" style="width:26px;height:26px;image-rendering:pixelated;flex-shrink:0;"></canvas>
              <div class="sp-scout-meta">
                <span class="sp-scout-name">${escHtml(mon.name)} <span style="font-family:var(--font-mono,monospace);color:#475569;">Lv.${mon.level}</span></span>
                <div style="display:flex;gap:3px;flex-wrap:wrap;">
                  <span class="pkm-type pkm-type--${escHtml(mainTypeClass)}">${escHtml(mon.type.toUpperCase())}</span>
                  ${secondPill}
                </div>
              </div>
            </div>
          `;
        })
        .join('');
      bossRosterEl.querySelectorAll<HTMLCanvasElement>('[data-scout-sid]').forEach((cv) => {
        renderPokemonMiniSprite(cv, {
          speciesId: cv.dataset.scoutSid || 'dialga',
          type: cv.dataset.scoutType || 'Dragon',
        });
      });
    }

    if (questDescEl) {
      questDescEl.innerHTML = spState.creationCleared
        ? '<strong>Creation Seal Awakened!</strong> Summon Wild Dialga or Palkia directly atop Spear Pillar, or rematch Champion Cynthia’s 3v3 Summit Squad for +₽560 &amp; +14 BP!'
        : 'Defeat Temporal Dialga &amp; Spatial Palkia to claim +1 Dawn Stone, +1 Star Piece &amp; +10 BP, unlocking Champion Cynthia 3v3 and Static Wild Dialga/Palkia Summons!';
    }
    if (battleBtn) {
      battleBtn.textContent = spState.creationCleared
        ? 'REMATCH CYNTHIA 3V3 (+14 BP)'
        : 'CHALLENGE CREATION DUO 2V2';
    }
    if (summonDialgaBtn) {
      summonDialgaBtn.disabled = !spState.creationCleared;
      summonDialgaBtn.textContent = spState.creationCleared
        ? 'SUMMON WILD DIALGA'
        : 'SUMMON DIALGA (WIN TRIAL FIRST)';
    }
    if (summonPalkiaBtn) {
      summonPalkiaBtn.disabled = !spState.creationCleared;
      summonPalkiaBtn.textContent = spState.creationCleared
        ? 'SUMMON WILD PALKIA'
        : 'SUMMON PALKIA';
    }

    // Creation Duo 5-Heart Bond Bar
    if (duoHeartsEl) {
      duoHeartsEl.textContent = `${'♥'.repeat(spState.celestialBond)}${'○'.repeat(5 - spState.celestialBond)}`;
    }
    if (duoNextEl) {
      duoNextEl.textContent =
        spState.celestialBond < 3
          ? 'LV.3: DAWN STONE'
          : spState.celestialBond < 5
            ? 'LV.5: STAR PIECE'
            : 'MAX BOND ★';
      duoNextEl.classList.toggle('is-owned', spState.celestialBond >= 5);
    }
    if (duoStatusEl) {
      duoStatusEl.textContent = duoDoneToday
        ? 'Dialga & Palkia shine calmly today! Click anytime to heal Party 100%.'
        : 'Offer starlight daily for +₽160, Lead Bond +6, Duo ♥ +1 & Full Heal!';
    }
    if (duoBtn) {
      duoBtn.textContent = duoDoneToday ? 'HONOR DUO (+HEAL)' : 'OFFER STARLIGHT (+₽160)';
    }

    // Tri-Orbs Alignment Tab
    if (alignTodayEl) alignTodayEl.textContent = `${Math.min(SPEAR_DAILY_ALIGN_LIMIT, spState.alignmentsToday)}/${SPEAR_DAILY_ALIGN_LIMIT} BOUNTIES`;
    if (alignTotalEl) alignTotalEl.textContent = String(spState.alignmentsTotal);
    if (alignMovesEl) alignMovesEl.textContent = String(orbMoves);
    const tierSpec = SPEAR_ALIGN_TIERS.find((t) => t.id === activeTier) || SPEAR_ALIGN_TIERS[0];
    if (tierDescEl) tierDescEl.textContent = `${tierSpec.name} · ${tierSpec.desc}`;
    tierBtns.forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-sp-tier') === activeTier);
    });
    for (let i = 0; i < 3; i++) {
      const deg = (currentRings[i] % 4) * 90;
      const degEl = degEls[i];
      if (degEl) degEl.textContent = `${deg}°`;
      orbCardEls[i]?.classList.toggle('is-aligned', currentRings[i] % 4 === 0);
    }

    // Treasury Shop Tab
    if (discountPillEl) {
      discountPillEl.textContent = `${rank.discountPct}% CELESTIC DISCOUNT`;
      discountPillEl.classList.toggle('is-owned', rank.discountPct > 0);
    }
    if (shopListEl) {
      const mult = Math.max(0.75, 1 - rank.discountPct / 100);
      shopListEl.innerHTML = SPEAR_PILLAR_SHOP.map((item) => {
        const finalCost = Math.max(1, Math.round(item.baseCost * mult));
        const costLabel = item.currency === 'money' ? `₽${finalCost}` : `${finalCost} BP`;
        const canAfford =
          item.currency === 'money' ? gs.pokedollars >= finalCost : (gs.bp || 0) >= finalCost;
        return `
          <article class="pkm-shop-row">
            <div class="pkm-shop-row__left">
              <div class="pkm-item-icon-box" style="background:#fff;">
                <canvas width="24" height="24" data-item-icon="${escHtml(item.iconKey)}" style="width:20px;height:20px;image-rendering:pixelated;"></canvas>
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
              <button type="button" class="pkm-btn pkm-btn--sm ${item.currency === 'money' ? 'pkm-btn--gold' : 'pkm-btn--violet'}" data-sp-buy="${escHtml(item.id)}" ${canAfford ? '' : 'disabled'}>
                BUY
              </button>
            </div>
          </article>
        `;
      }).join('');
      hydrateItemIcons(shopListEl);
    }

    // Chronicle Tab
    if (rankTitleEl) {
      rankTitleEl.textContent = rank.title.toUpperCase();
      rankTitleEl.style.background = rank.badgeColor;
    }
    if (rankPtsEl) {
      rankPtsEl.textContent = `${rank.points} / ${rank.nextPoints} PTS · ALIGNS: ${spState.alignmentsTotal}`;
    }
    if (rankFillEl) {
      const pct = Math.min(100, Math.round((rank.points / Math.max(1, rank.nextPoints)) * 100));
      rankFillEl.style.width = `${pct}%`;
    }
    if (dailyStampsEl) {
      const stamps = [
        { label: 'Astral Blessing', done: spState.dailyTasksToday.blessing },
        { label: 'Tri-Orb Align', done: spState.dailyTasksToday.align },
        { label: 'Summit Trial', done: spState.dailyTasksToday.trial },
      ];
      dailyStampsEl.innerHTML = stamps
        .map(
          (s) =>
            `<span class="sp-stamp-pill ${s.done ? 'is-done' : ''}">${s.done ? '✓' : '○'} ${escHtml(s.label)}</span>`
        )
        .join('');
    }
    if (claimStampBtn) {
      const doneCount =
        (spState.dailyTasksToday.blessing ? 1 : 0) +
        (spState.dailyTasksToday.align ? 1 : 0) +
        (spState.dailyTasksToday.trial ? 1 : 0);
      claimStampBtn.textContent = spState.dailyStampClaimed
        ? 'STAMP CLAIMED TODAY ✓'
        : `CLAIM ${doneCount}/3 STAMP (+₽300, +5 BP)`;
      claimStampBtn.disabled = spState.dailyStampClaimed;
    }
    if (milestonesEl) {
      const items = [
        { label: 'Creation Duo 2v2 Cleared', done: spState.creationCleared },
        { label: 'Cynthia 3v3 Defeated', done: spState.sanctumWins >= 2 },
        { label: 'Duo Bond Lv.3+', done: spState.celestialBond >= 3 },
        { label: 'Duo Max Bond Lv.5', done: spState.celestialBond >= 5 },
        { label: 'First Tri-Orb Aligned', done: spState.alignmentsTotal >= 1 },
        { label: '4+ Tri-Orbs Aligned', done: spState.alignmentsTotal >= 4 },
        { label: 'Astral Basin Soaked', done: Boolean(spState.basinDate) },
        { label: 'Coronet Torii Blessed', done: Boolean(quests.eastToriiBlessingDate) },
      ];
      milestonesEl.innerHTML = items
        .map(
          (m) => `
            <div class="sp-milestone ${m.done ? 'is-done' : ''}">
              <span>${m.done ? '★' : '○'}</span>
              <span>${escHtml(m.label)}</span>
            </div>
          `
        )
        .join('');
    }
  };

  // Tabs & Header Chips
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = (btn.getAttribute('data-sp-tab') || 'sanctum') as SpearPillarTab;
      sfx.blip();
      switchTab(t);
    });
  });

  chipSealBtn?.addEventListener('click', () => {
    sfx.blip();
    switchTab('sanctum', 'champion-cynthia');
  });
  chipRankBtn?.addEventListener('click', () => {
    sfx.blip();
    switchTab('chronicle', 'sinnoh-chronicle');
  });

  // Tri-Orb Dial Controls
  tierBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tid = btn.getAttribute('data-sp-tier') as SpearAlignTierId;
      if (tid) {
        sfx.blip();
        resetOrbsBoard(tid);
        if (orbPromptEl) orbPromptEl.textContent = 'Rotate the linked Celestial Rings until all 3 read 0°!';
        renderState();
      }
    });
  });

  resetOrbsBtn?.addEventListener('click', () => {
    sfx.blip();
    resetOrbsBoard(activeTier);
    if (orbPromptEl) orbPromptEl.textContent = 'Celestial dials reset to starting coordinates!';
    renderState();
  });

  const onRootClick = (ev: Event) => {
    const target = ev.target as HTMLElement | null;

    const leadBtn = target?.closest<HTMLButtonElement>('[data-sp-lead]');
    if (leadBtn) {
      const idx = Number(leadBtn.getAttribute('data-sp-lead'));
      if (!Number.isNaN(idx)) {
        sfx.select();
        gameStore.setLeadPartyMember(idx);
        const leadName = gameStore.getState().party[0]?.name || 'Lead Pokémon';
        setDialogue('Champion Cynthia', `${leadName} stepped forward as Party Lead!`);
      }
      return;
    }

    const rotBtn = target?.closest<HTMLButtonElement>('[data-sp-rot]');
    if (rotBtn) {
      const dialIdx = Number(rotBtn.getAttribute('data-sp-rot')) as 0 | 1 | 2;
      if (dialIdx === 0 || dialIdx === 1 || dialIdx === 2) {
        sfx.blip();
        currentRings = applyOrbDialStep(currentRings, dialIdx);
        orbMoves += 1;
        if (isOrbAligned(currentRings)) {
          const res = recordOrbAlignmentWin(activeTier);
          if (orbPromptEl) orbPromptEl.textContent = res.message;
          setDialogue('Tri-Orb Pedestal', res.message);
          triggerSpearPillarPulse('TRI-ORB ALIGNED!', '#fde047', 'orb', 'tri-orb-altar');
          resetOrbsBoard(activeTier);
        }
        renderState();
      }
      return;
    }

    const warpBtn = target?.closest<HTMLButtonElement>('[data-sp-warp-x]');
    if (warpBtn) {
      const x = Number(warpBtn.getAttribute('data-sp-warp-x') || '87');
      const y = Number(warpBtn.getAttribute('data-sp-warp-y') || '17');
      warpToCoronetOverworld(x, y);
      return;
    }

    const buyBtn = target?.closest<HTMLButtonElement>('[data-sp-buy]');
    if (buyBtn) {
      const itemId = buyBtn.getAttribute('data-sp-buy');
      if (itemId) {
        const res = buySpearPillarItem(itemId, currentDiscountPct);
        setHighlightedSpearPillarStation('relic-treasury');
        if (res.ok) triggerSpearPillarPulse('RELIC STOCKED!', '#38bdf8', 'orb', 'relic-treasury');
        setDialogue('Celestic Treasury', res.message);
        renderState();
      }
      return;
    }

    const walkBtn = target?.closest<HTMLButtonElement>('[data-sp-walk]');
    if (walkBtn) {
      const propId = walkBtn.getAttribute('data-sp-walk');
      if (propId === 'exit') {
        window.location.href = '/';
        return;
      }
      if (propId) {
        sfx.blip();
        setHighlightedSpearPillarStation(propId);
        const labelBtn = document.querySelector<HTMLButtonElement>(`.town-label[data-id="${propId}"]`);
        labelBtn?.click();
      }
    }
  };
  root.addEventListener('click', onRootClick);

  healBtn?.addEventListener('click', () => {
    const res = useAstralFountain();
    setHighlightedSpearPillarStation('astral-fountain');
    triggerSpearPillarPulse('ASTRAL HEAL!', '#38bdf8', 'water', 'astral-fountain');
    setDialogue('Astral Starlight Basin', res.message);
    renderState();
  });

  battleBtn?.addEventListener('click', () => {
    const gs = gameStore.getState();
    const spState = loadSpearPillarState();
    const leadLv = Math.max(20, gs.party[0]?.level || 24);
    const trainer = spState.creationCleared
      ? buildSpearCynthiaTrainer(leadLv)
      : buildSpearCreationTrainer(leadLv);
    sfx.select();
    setHighlightedSpearPillarStation(spState.creationCleared ? 'champion-cynthia' : 'celestial-dialga');
    triggerSpearPillarPulse('SUMMIT TRIAL!', '#fde047', 'battle', spState.creationCleared ? 'champion-cynthia' : 'tri-orb-altar');
    window.dispatchEvent(new CustomEvent('town:trainer-battle', { detail: { trainer } }));
  });

  const summonCreationBoss = (species: 'dialga' | 'palkia') => {
    const spState = loadSpearPillarState();
    if (!spState.creationCleared) return;
    markSpearPillarDailyTask('trial');
    sfx.catchSuccess();
    const label = species === 'dialga' ? 'Dialga' : 'Palkia';
    const propId = species === 'dialga' ? 'celestial-dialga' : 'celestial-palkia';
    setHighlightedSpearPillarStation(propId);
    triggerSpearPillarPulse(`${label.toUpperCase()} DESCENDS!`, species === 'dialga' ? '#38bdf8' : '#e879f9', species === 'dialga' ? 'time' : 'space', propId);
    setDialogue('Spear Pillar Altar', `The Tri-Orb Crest parts the cosmos—Wild ${label} descends atop Mt. Coronet!`);
    window.dispatchEvent(
      new CustomEvent('town:wild-encounter', {
        detail: {
          habitat: 'static',
          forcedSpecies: species,
          zoneName: 'Mt. Coronet Spear Pillar',
          zoneIcon: species === 'dialga' ? '💎' : '🔮',
        },
      })
    );
    renderState();
  };

  summonDialgaBtn?.addEventListener('click', () => summonCreationBoss('dialga'));
  summonPalkiaBtn?.addEventListener('click', () => summonCreationBoss('palkia'));

  duoBtn?.addEventListener('click', () => {
    const res = offerToCreationDuo();
    setHighlightedSpearPillarStation('celestial-dialga');
    triggerSpearPillarPulse('STARLIGHT ♥', '#fb7185', 'heart', 'celestial-dialga');
    setDialogue('Dialga & Palkia', res.message);
    renderState();
  });

  toriiCharmBtn?.addEventListener('click', () => {
    const res = claimEastCoronetToriiBlessing();
    markSpearPillarDailyTask('blessing');
    setHighlightedSpearPillarStation('celestial-tablet');
    triggerSpearPillarPulse('CORONET BLESSING!', '#fde047', 'orb', 'celestial-tablet');
    setDialogue('East Coronet Vermilion Torii', res.message);
    renderState();
  });

  claimStampBtn?.addEventListener('click', () => {
    const res = claimSpearPillarDailyStamp();
    setHighlightedSpearPillarStation('sinnoh-chronicle');
    if (res.ok) {
      triggerSpearPillarPulse('3/3 STAMP BONUS!', '#fde047', 'orb', 'sinnoh-chronicle');
    }
    setDialogue('Hall of Origin Chronicle', res.message);
    renderState();
  });

  const onSideQuestUpdate = () => renderState();
  const onFocusSection = (ev: Event) => {
    const detail = (
      ev as CustomEvent<{ tab?: SpearPillarTab; station?: string; propId?: string; speaker?: string; message?: string }>
    ).detail;
    if (detail?.tab) {
      switchTab(detail.tab, detail.propId || detail.station);
    }
    if (detail?.speaker && detail?.message) {
      setDialogue(detail.speaker, detail.message);
    }
    renderState();
  };

  const onBattleEnded = (ev: Event) => {
    const detail = (ev as CustomEvent<{ trainerId?: string; outcome?: 'victory' | 'defeat' | 'cancelled' }>).detail;
    if (detail?.outcome !== 'victory') return;
    if (detail.trainerId === SPEAR_CREATION_TRAINER_ID) {
      const res = recordSpearPillarWin('creation');
      sfx.catchSuccess();
      triggerSpearPillarPulse('CREATION AWAKENED!', '#fde047', 'orb', 'tri-orb-altar');
      setDialogue('Dialga & Palkia', res.message);
      renderState();
    } else if (detail.trainerId === SPEAR_CYNTHIA_TRAINER_ID) {
      const res = recordSpearPillarWin('cynthia');
      sfx.catchSuccess();
      triggerSpearPillarPulse('+14 BP CHAMPION!', '#fde047', 'battle', 'champion-cynthia');
      setDialogue('Champion Cynthia', res.message);
      renderState();
    }
  };

  const unsubStore = gameStore.subscribe((st) => renderState(st));
  window.addEventListener('town:side-quest-updated', onSideQuestUpdate);
  window.addEventListener('town:spear-pillar-updated', onSideQuestUpdate);
  window.addEventListener('town:spear-pillar-action', onFocusSection);
  window.addEventListener('town:trainer-battle-ended', onBattleEnded);

  switchTab('sanctum');
  renderState();

  return () => {
    root.removeEventListener('click', onRootClick);
    unsubStore();
    window.removeEventListener('town:side-quest-updated', onSideQuestUpdate);
    window.removeEventListener('town:spear-pillar-updated', onSideQuestUpdate);
    window.removeEventListener('town:spear-pillar-action', onFocusSection);
    window.removeEventListener('town:trainer-battle-ended', onBattleEnded);
  };
}
