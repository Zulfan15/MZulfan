import { gameStore, type GameState } from '../store';
import { sfx } from '../sfx';
import { renderPokemonItemIcon } from '../pokemonItemIcons';
import { renderPokemonMiniSprite } from '../pokemonSpriteHelper';
import {
  buildEmberForgeGuardianTrainer,
  claimDailyEmberForgeGift,
  EMBER_FORGE_TRAINER_ID,
  loadWorldSideQuests,
} from '../worldSideQuests';
import {
  buildEmberForgeMasterTrainer,
  buyEmberForgeItem,
  careForForgeTorkoal,
  claimEmberForgeDailyStamp,
  EMBER_FORGE_DAILY_TEMPER_LIMIT,
  EMBER_FORGE_MASTER_TRAINER_ID,
  EMBER_FORGE_RECIPES,
  EMBER_FORGE_SHOP,
  getEmberForgeRank,
  loadEmberForgeState,
  recordAnvilTemperResult,
  recordEmberForgeBattleWin,
  useForgeMineralOnsen,
  type EmberForgeRecipeId,
} from '../emberForgeSystems';
import {
  setHighlightedEmberForgeStation,
  syncEmberForgeVisualState,
  triggerEmberForgeSpark,
} from '../../engine/emberForgeScene';

type EmberForgeTab = 'forge' | 'anvil' | 'onsen' | 'supply' | 'logbook';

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

function warpToOverworldEmber(x: number, y: number) {
  sfx.door();
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.setItem('town:respawn', `${x},${y},down`);
    sessionStorage.setItem('town:fly_anim', '1');
  }
  window.location.href = '/';
}

export function initEmberForgePage(): (() => void) | null {
  const root = document.getElementById('forge-root');
  if (!root) return null;

  hydrateItemIcons(root);

  const tabBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-fg-tab]'));
  const panes = Array.from(root.querySelectorAll<HTMLElement>('[data-fg-pane]'));

  const chipCrestBtn = document.getElementById('fg-chip-crest');
  const chipRankBtn = document.getElementById('fg-chip-rank');
  const crestChipEl = document.getElementById('fg-crest-chip');
  const rankChipEl = document.getElementById('fg-rank-chip');
  const temperedChipEl = document.getElementById('fg-tempered-chip');
  const bpChipEl = document.getElementById('fg-bp-chip');
  const walletChipEl = document.getElementById('fg-wallet-chip');

  const lcdCrestEl = document.getElementById('fg-lcd-crest');
  const lcdTorkoalEl = document.getElementById('fg-lcd-torkoal');
  const lcdDailyEl = document.getElementById('fg-lcd-daily');
  const lcdWinsEl = document.getElementById('fg-lcd-wins');

  const partyRowEl = document.getElementById('fg-party-row');
  const healBtn = document.getElementById('fg-heal-btn') as HTMLButtonElement | null;
  const bossTitleEl = document.getElementById('fg-boss-title');
  const bossRosterEl = document.getElementById('fg-boss-roster');
  const questDescEl = document.getElementById('fg-quest-desc');
  const battleBtn = document.getElementById('fg-battle-btn') as HTMLButtonElement | null;
  const dailyGiftBtn = document.getElementById('fg-daily-gift-btn') as HTMLButtonElement | null;
  const torkoalHeartsEl = document.getElementById('fg-torkoal-hearts');
  const torkoalNextEl = document.getElementById('fg-torkoal-next');
  const torkoalStatusEl = document.getElementById('fg-torkoal-status');
  const torkoalBtn = document.getElementById('fg-torkoal-btn') as HTMLButtonElement | null;

  // Anvil Mini-Game Elements
  const temperTodayEl = document.getElementById('fg-temper-today');
  const temperTotalEl = document.getElementById('fg-temper-total');
  const temperBestEl = document.getElementById('fg-temper-best');
  const recipeBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-fg-recipe]'));
  const recipeDescEl = document.getElementById('fg-recipe-desc');
  const zoneSweetEl = document.getElementById('fg-zone-sweet');
  const zonePerfectEl = document.getElementById('fg-zone-perfect');
  const needleEl = document.getElementById('fg-hammer-needle');
  const anvilPromptEl = document.getElementById('fg-anvil-prompt');
  const heatBtn = document.getElementById('fg-heat-btn') as HTMLButtonElement | null;
  const strikeBtn = document.getElementById('fg-strike-btn') as HTMLButtonElement | null;
  const recipeGridEl = document.getElementById('fg-recipe-grid');

  // Onsen, Supply & Logbook
  const onsenEggBadgeEl = document.getElementById('fg-onsen-egg-badge');
  const onsenSoakBtn = document.getElementById('fg-onsen-soak-btn') as HTMLButtonElement | null;
  const eggListEl = document.getElementById('fg-egg-list');
  const discountPillEl = document.getElementById('fg-discount-pill');
  const shopListEl = document.getElementById('fg-shop-list');
  const rankTitleEl = document.getElementById('fg-rank-title');
  const rankPtsEl = document.getElementById('fg-rank-pts');
  const rankFillEl = document.getElementById('fg-rank-fill');
  const dailyStampsEl = document.getElementById('fg-daily-stamps');
  const claimStampBtn = document.getElementById('fg-claim-stamp-btn') as HTMLButtonElement | null;
  const milestonesEl = document.getElementById('fg-milestones-grid');

  const dlgSpeakerEl = document.getElementById('fg-dialogue-speaker');
  const dlgTextEl = document.getElementById('fg-dialogue-text');

  let activeTab: EmberForgeTab = 'forge';
  let currentDiscountPct = 0;
  let activeRecipe: EmberForgeRecipeId = 'obsidian_mold';
  let heatingActive = false;
  let needlePhase = 0;
  let needlePos01 = 0.5;
  let anvilRafId: number | null = null;
  let lastAnvilTs = 0;

  const stopHeatingLoop = () => {
    heatingActive = false;
    if (anvilRafId !== null) {
      cancelAnimationFrame(anvilRafId);
      anvilRafId = null;
    }
    if (heatBtn) heatBtn.disabled = false;
    if (strikeBtn) strikeBtn.disabled = true;
    syncEmberForgeVisualState({ heatingActive: false });
  };

  const stepHeatingLoop = (ts: number) => {
    if (!heatingActive) return;
    if (!lastAnvilTs) lastAnvilTs = ts;
    const dt = Math.min(0.05, (ts - lastAnvilTs) / 1000);
    lastAnvilTs = ts;

    const spec = EMBER_FORGE_RECIPES.find((r) => r.id === activeRecipe) || EMBER_FORGE_RECIPES[0];
    needlePhase += dt * 3.15 * spec.speedMult;
    needlePos01 = 0.5 + Math.sin(needlePhase) * 0.46;
    if (needleEl) {
      needleEl.style.left = `${(needlePos01 * 100).toFixed(1)}%`;
    }
    anvilRafId = requestAnimationFrame(stepHeatingLoop);
  };

  const setDialogue = (speaker: string, text: string) => {
    if (dlgSpeakerEl) dlgSpeakerEl.textContent = `${speaker}: `;
    if (dlgTextEl) dlgTextEl.textContent = text;
  };

  const tabDefaultStation: Record<EmberForgeTab, string> = {
    forge: 'guardian-groudon',
    anvil: 'molten-anvil',
    onsen: 'mineral-onsen',
    supply: 'relic-shelf',
    logbook: 'volcanic-ledger',
  };

  const switchTab = (next: EmberForgeTab, focusPropId?: string) => {
    if (next !== 'anvil' && heatingActive) {
      stopHeatingLoop();
    }
    activeTab = next;
    tabBtns.forEach((btn) => {
      const match = btn.getAttribute('data-fg-tab') === next;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });
    panes.forEach((pane) => {
      const match = pane.getAttribute('data-fg-pane') === next;
      pane.hidden = !match;
    });
    setHighlightedEmberForgeStation(focusPropId || tabDefaultStation[next]);
  };

  const renderState = (gs: GameState = gameStore.getState()) => {
    const quests = loadWorldSideQuests();
    const fgState = loadEmberForgeState();
    const now = new Date();
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const torkoalDoneToday = fgState.torkoalCareDate === todayKey;
    const dailyAnvilClaimed = quests.emberForgeDailyDate === todayKey;

    syncEmberForgeVisualState({
      crestLit: quests.emberForgeCompleted,
      torkoalFed: torkoalDoneToday,
    });

    const rank = getEmberForgeRank({
      emberForgeCompleted: quests.emberForgeCompleted,
      torkoalBond: fgState.torkoalBond,
      forgeWins: fgState.forgeWins,
      itemsTemperedTotal: fgState.itemsTemperedTotal,
      perfectTempersTotal: fgState.perfectTempersTotal,
    });
    currentDiscountPct = rank.discountPct;

    if (crestChipEl) crestChipEl.textContent = quests.emberForgeCompleted ? 'LIT ★' : 'UNLIT';
    if (rankChipEl) rankChipEl.textContent = rank.discountPct > 0 ? `${rank.title.toUpperCase()} (-${rank.discountPct}%)` : rank.title.toUpperCase();
    if (temperedChipEl) temperedChipEl.textContent = String(fgState.itemsTemperedTotal);
    if (bpChipEl) bpChipEl.textContent = String(gs.bp || 0);
    if (walletChipEl) walletChipEl.textContent = `₽${gs.pokedollars}`;

    if (lcdCrestEl) lcdCrestEl.textContent = quests.emberForgeCompleted ? 'FORGED' : 'UNLIT';
    if (lcdTorkoalEl) lcdTorkoalEl.textContent = `${fgState.torkoalBond}/5`;
    if (lcdDailyEl) {
      lcdDailyEl.textContent = !quests.emberForgeCompleted
        ? 'LOCKED'
        : dailyAnvilClaimed
          ? 'CLAIMED'
          : 'READY';
    }
    if (lcdWinsEl) lcdWinsEl.textContent = String(fgState.forgeWins);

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
              <button type="button" class="pkm-pk-chip ${isLead ? 'is-active' : ''}" data-fg-lead="${idx}" title="Set ${escHtml(mon.name)} as Party Lead">
                <canvas width="24" height="24" data-mini-sid="${escHtml(mon.speciesId)}" data-mini-type="${escHtml(mon.type)}" data-mini-col="${escHtml(mon.color)}" data-mini-shiny="${mon.isShiny ? '1' : '0'}"></canvas>
                <span><strong>${escHtml(mon.name)}</strong> Lv.${mon.level} · ${hpPct}%</span>
              </button>
            `;
          })
          .join('');
        partyRowEl.querySelectorAll<HTMLCanvasElement>('[data-mini-sid]').forEach((cv) => {
          renderPokemonMiniSprite(cv, {
            speciesId: cv.dataset.miniSid || 'groudon',
            type: cv.dataset.miniType,
            color: cv.dataset.miniCol,
            isShiny: cv.dataset.miniShiny === '1',
          });
        });
      }
    }

    // Active Forge Trial Roster (2v2 first clear, 3v3 Master Rematch once Molten Crest earned)
    const leadLv = Math.max(18, gs.party[0]?.level || 24);
    const activeTrainer = quests.emberForgeCompleted
      ? buildEmberForgeMasterTrainer(leadLv)
      : buildEmberForgeGuardianTrainer(leadLv);

    if (bossTitleEl) {
      bossTitleEl.textContent = quests.emberForgeCompleted
        ? 'MASTER OBSIDIAN FORGE · 3V3 VOLCANIC TRIAL (+₽500 & +12 BP)'
        : 'OBSIDIAN FORGE TRIAL · 2V2 VOLCANIC DUO (+₽420 & MOLTEN CREST)';
    }
    if (bossRosterEl) {
      bossRosterEl.innerHTML = activeTrainer.team
        .map((mon) => {
          const secondPill =
            mon.critterId === 'charizard'
              ? '<span class="pkm-type pkm-type--flying">FLYING</span>'
              : mon.critterId === 'gougingfire'
                ? '<span class="pkm-type pkm-type--dragon">DRAGON</span>'
                : '';
          const mainTypeClass = mon.type.toLowerCase();
          return `
            <div class="fg-scout-card">
              <canvas width="28" height="28" data-scout-sid="${escHtml(mon.critterId || 'groudon')}" data-scout-type="${escHtml(mon.type)}" style="width:26px;height:26px;image-rendering:pixelated;flex-shrink:0;"></canvas>
              <div class="fg-scout-meta">
                <span class="fg-scout-name">${escHtml(mon.name)} <span style="font-family:var(--font-mono,monospace);color:#475569;">Lv.${mon.level}</span></span>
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
          speciesId: cv.dataset.scoutSid || 'groudon',
          type: cv.dataset.scoutType || 'Fire',
        });
      });
    }

    if (questDescEl) {
      questDescEl.innerHTML = quests.emberForgeCompleted
        ? '<strong>Molten Crest Blazing!</strong> Rematch the 3v3 Master Volcanic Squad (+₽500 &amp; +12 BP) and forge a free daily Ultra Ball + Heart Scale at the Anvil.'
        : 'Defeat Smithing Spirit Groudon’s 2v2 Volcanic Duo to claim Key Item <strong>Molten Crest</strong>, +1 Dawn Stone, +1 Star Piece &amp; +10 BP!';
    }
    if (battleBtn) {
      battleBtn.textContent = quests.emberForgeCompleted
        ? 'MASTER REMATCH 3V3 (+12 BP)'
        : 'CHALLENGE FORGE TRIAL 2V2';
    }
    if (dailyGiftBtn) {
      dailyGiftBtn.disabled = !quests.emberForgeCompleted || dailyAnvilClaimed;
      dailyGiftBtn.textContent = !quests.emberForgeCompleted
        ? 'DAILY ANVIL GIFT (WIN TRIAL FIRST)'
        : dailyAnvilClaimed
          ? 'DAILY ANVIL GIFT CLAIMED ✓'
          : 'TEMPER DAILY GIFT (+ULTRA & SCALE)';
    }

    // Torkoal 5-Heart Bond Bar
    if (torkoalHeartsEl) {
      torkoalHeartsEl.textContent = `${'♥'.repeat(fgState.torkoalBond)}${'○'.repeat(5 - fgState.torkoalBond)}`;
    }
    if (torkoalNextEl) {
      torkoalNextEl.textContent =
        fgState.torkoalBond < 3
          ? 'LV.3: FIRE STONE'
          : fgState.torkoalBond < 5
            ? 'LV.5: STAR PIECE'
            : 'MAX BOND ★';
      torkoalNextEl.classList.toggle('is-owned', fgState.torkoalBond >= 5);
    }
    if (torkoalStatusEl) {
      torkoalStatusEl.textContent = torkoalDoneToday
        ? 'Torkoal is purring with warm coal steam today! Click anytime to heal Party 100%.'
        : 'Feed Torkoal a Spicy Lava Cookie for +₽150, Lead Bond +6, Torkoal ♥ +1 & Full Heal!';
    }
    if (torkoalBtn) {
      torkoalBtn.textContent = torkoalDoneToday ? 'PET TORKOAL (+HEAL)' : 'FEED LAVA COOKIE (+₽150)';
    }

    // Anvil Mini-Game Tab
    if (temperTodayEl) temperTodayEl.textContent = `${Math.min(EMBER_FORGE_DAILY_TEMPER_LIMIT, fgState.temperedToday)}/${EMBER_FORGE_DAILY_TEMPER_LIMIT} BOUNTIES`;
    if (temperTotalEl) temperTotalEl.textContent = String(fgState.itemsTemperedTotal);
    if (temperBestEl) temperBestEl.textContent = `${fgState.bestHeatScore}%`;

    const recipeSpec = EMBER_FORGE_RECIPES.find((r) => r.id === activeRecipe) || EMBER_FORGE_RECIPES[0];
    if (recipeDescEl) recipeDescEl.textContent = `${recipeSpec.name} · ${recipeSpec.desc}`;
    recipeBtns.forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-fg-recipe') === activeRecipe);
    });
    if (zoneSweetEl) {
      zoneSweetEl.style.left = `${(0.5 - recipeSpec.sweetHalf) * 100}%`;
      zoneSweetEl.style.width = `${recipeSpec.sweetHalf * 200}%`;
    }
    if (zonePerfectEl) {
      zonePerfectEl.style.left = `${(0.5 - recipeSpec.perfectHalf) * 100}%`;
      zonePerfectEl.style.width = `${recipeSpec.perfectHalf * 200}%`;
    }
    if (recipeGridEl) {
      recipeGridEl.innerHTML = EMBER_FORGE_RECIPES.map(
        (rec) => `
          <div class="fg-recipe-card ${rec.id === activeRecipe ? 'is-selected' : ''}">
            <div style="font-size:0.72rem;font-weight:900;color:#7c2d12;">${escHtml(rec.name)}</div>
            <div style="font-family:var(--font-mono,monospace);font-size:0.61rem;color:#475569;margin-top:2px;">
              +₽${rec.rewardMoney} · +${rec.rewardBp} BP${rec.perfectItem ? ` · Perfect: +${rec.perfectItem.qty}× ${escHtml(rec.perfectItem.name)}` : ''}
            </div>
          </div>
        `
      ).join('');
    }

    // Onsen & Egg Warmer Tab
    if (onsenEggBadgeEl) {
      onsenEggBadgeEl.textContent = `${gs.eggs.length} EGG${gs.eggs.length === 1 ? '' : 'S'} CARRIED`;
      onsenEggBadgeEl.classList.toggle('is-owned', gs.eggs.length > 0);
    }
    if (eggListEl) {
      if (gs.eggs.length === 0) {
        eggListEl.innerHTML =
          '<p style="margin:0;font-family:var(--font-sans,sans-serif);font-size:0.73rem;color:#64748b;">No Mystery Eggs in your incubator right now. Visit Day Care to obtain a Pokémon Egg and warm it here (-25 steps per soak)!</p>';
      } else {
        eggListEl.innerHTML = gs.eggs
          .map(
            (egg) => `
              <div class="fg-egg-card">
                <div style="min-width:0;">
                  <div style="font-size:0.73rem;font-weight:900;color:#0f766e;">${escHtml(egg.name)} Egg</div>
                  <div style="font-family:var(--font-mono,monospace);font-size:0.62rem;color:#475569;">TYPE: ${escHtml(egg.type.toUpperCase())}</div>
                </div>
                <span class="pkm-stock-pill is-owned">${egg.stepsLeft} STEPS LEFT</span>
              </div>
            `
          )
          .join('');
      }
    }

    // Supply Shop Tab
    if (discountPillEl) {
      discountPillEl.textContent = `${rank.discountPct}% FORGE DISCOUNT`;
      discountPillEl.classList.toggle('is-owned', rank.discountPct > 0);
    }
    if (shopListEl) {
      const mult = Math.max(0.75, 1 - rank.discountPct / 100);
      shopListEl.innerHTML = EMBER_FORGE_SHOP.map((item) => {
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
              <button type="button" class="pkm-btn pkm-btn--sm ${item.currency === 'money' ? 'pkm-btn--gold' : 'pkm-btn--red'}" data-fg-buy="${escHtml(item.id)}" ${canAfford ? '' : 'disabled'}>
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
      rankPtsEl.textContent = `${rank.points} / ${rank.nextPoints} PTS · PERFECTS: ${fgState.perfectTempersTotal}`;
    }
    if (rankFillEl) {
      const pct = Math.min(100, Math.round((rank.points / Math.max(1, rank.nextPoints)) * 100));
      rankFillEl.style.width = `${pct}%`;
    }
    if (dailyStampsEl) {
      const stamps = [
        { label: 'Soak in Onsen', done: fgState.dailyTasksToday.onsen },
        { label: 'Temper on Anvil', done: fgState.dailyTasksToday.temper },
        { label: 'Win Forge Trial', done: fgState.dailyTasksToday.trial },
      ];
      dailyStampsEl.innerHTML = stamps
        .map(
          (s) =>
            `<span class="fg-stamp-pill ${s.done ? 'is-done' : ''}">${s.done ? '✓' : '○'} ${escHtml(s.label)}</span>`
        )
        .join('');
    }
    if (claimStampBtn) {
      const doneCount =
        (fgState.dailyTasksToday.onsen ? 1 : 0) +
        (fgState.dailyTasksToday.temper ? 1 : 0) +
        (fgState.dailyTasksToday.trial ? 1 : 0);
      claimStampBtn.textContent = fgState.dailyStampClaimed
        ? 'STAMP CLAIMED TODAY ✓'
        : `CLAIM ${doneCount}/3 STAMP (+₽300, +5 BP)`;
      claimStampBtn.disabled = fgState.dailyStampClaimed;
    }
    if (milestonesEl) {
      const items = [
        { label: 'Molten Crest Forged', done: quests.emberForgeCompleted },
        { label: 'Groudon Master 3v3 Won', done: fgState.forgeWins >= 1 },
        { label: 'Torkoal Bond Lv.3+', done: fgState.torkoalBond >= 3 },
        { label: 'Torkoal Max Bond Lv.5', done: fgState.torkoalBond >= 5 },
        { label: 'First Anvil Temper', done: fgState.itemsTemperedTotal >= 1 },
        { label: 'Masterwork Strike', done: fgState.perfectTempersTotal >= 1 },
        { label: '5+ Items Tempered', done: fgState.itemsTemperedTotal >= 5 },
        { label: 'Hinoki Onsen Soaked', done: fgState.dailyTasksToday.onsen },
      ];
      milestonesEl.innerHTML = items
        .map(
          (m) => `
            <div class="fg-milestone ${m.done ? 'is-done' : ''}">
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
      const t = (btn.getAttribute('data-fg-tab') || 'forge') as EmberForgeTab;
      sfx.blip();
      switchTab(t);
    });
  });

  chipCrestBtn?.addEventListener('click', () => {
    sfx.blip();
    switchTab('forge', 'guardian-groudon');
  });
  chipRankBtn?.addEventListener('click', () => {
    sfx.blip();
    switchTab('logbook', 'volcanic-ledger');
  });

  // Anvil Mini-Game Controls
  recipeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const rec = btn.getAttribute('data-fg-recipe') as EmberForgeRecipeId;
      if (rec) {
        sfx.blip();
        stopHeatingLoop();
        activeRecipe = rec;
        if (anvilPromptEl) anvilPromptEl.textContent = 'Press START HEAT, then strike right inside the gold center!';
        renderState();
      }
    });
  });

  const startHeating = () => {
    sfx.select();
    heatingActive = true;
    lastAnvilTs = 0;
    needlePhase = 0;
    if (heatBtn) heatBtn.disabled = true;
    if (strikeBtn) strikeBtn.disabled = false;
    if (anvilPromptEl) anvilPromptEl.textContent = 'Molten metal glowing — click STRIKE ANVIL! or press SPACE now!';
    syncEmberForgeVisualState({ heatingActive: true });
    setHighlightedEmberForgeStation('molten-anvil');
    anvilRafId = requestAnimationFrame(stepHeatingLoop);
  };

  const executeAnvilStrike = () => {
    if (!heatingActive) return;
    const snapPos = needlePos01;
    stopHeatingLoop();
    const res = recordAnvilTemperResult(activeRecipe, snapPos);
    if (anvilPromptEl) anvilPromptEl.textContent = res.message;
    setDialogue('Obsidian Anvil', res.message);
    if (res.hit) {
      triggerEmberForgeSpark(
        res.grade === 'perfect' ? 'MASTERWORK!' : 'TEMPERED!',
        res.grade === 'perfect' ? '#fde047' : '#fb923c',
        'anvil',
        'molten-anvil'
      );
    }
    renderState();
  };

  heatBtn?.addEventListener('click', startHeating);
  strikeBtn?.addEventListener('click', executeAnvilStrike);

  const onKeyDown = (ev: KeyboardEvent) => {
    if (activeTab !== 'anvil' || !heatingActive) return;
    if (ev.code === 'Space' || ev.key === ' ') {
      ev.preventDefault();
      executeAnvilStrike();
    }
  };
  window.addEventListener('keydown', onKeyDown);

  const onRootClick = (ev: Event) => {
    const target = ev.target as HTMLElement | null;

    const leadBtn = target?.closest<HTMLButtonElement>('[data-fg-lead]');
    if (leadBtn) {
      const idx = Number(leadBtn.getAttribute('data-fg-lead'));
      if (!Number.isNaN(idx)) {
        sfx.select();
        gameStore.setLeadPartyMember(idx);
        const leadName = gameStore.getState().party[0]?.name || 'Lead Pokémon';
        setDialogue('Flannery', `${leadName} stepped forward as Party Lead!`);
      }
      return;
    }

    const warpBtn = target?.closest<HTMLButtonElement>('[data-fg-warp-x]');
    if (warpBtn) {
      const x = Number(warpBtn.getAttribute('data-fg-warp-x') || '11');
      const y = Number(warpBtn.getAttribute('data-fg-warp-y') || '82');
      warpToOverworldEmber(x, y);
      return;
    }

    const buyBtn = target?.closest<HTMLButtonElement>('[data-fg-buy]');
    if (buyBtn) {
      const itemId = buyBtn.getAttribute('data-fg-buy');
      if (itemId) {
        const res = buyEmberForgeItem(itemId, currentDiscountPct);
        setHighlightedEmberForgeStation('relic-shelf');
        if (res.ok) triggerEmberForgeSpark('SUPPLY STOCKED!', '#4ade80', 'supply', 'relic-shelf');
        setDialogue('Relic Counter', res.message);
        renderState();
      }
      return;
    }

    const walkBtn = target?.closest<HTMLButtonElement>('[data-fg-walk]');
    if (walkBtn) {
      const propId = walkBtn.getAttribute('data-fg-walk');
      if (propId === 'exit') {
        window.location.href = '/';
        return;
      }
      if (propId) {
        sfx.blip();
        setHighlightedEmberForgeStation(propId);
        const labelBtn = document.querySelector<HTMLButtonElement>(`.town-label[data-id="${propId}"]`);
        labelBtn?.click();
      }
    }
  };
  root.addEventListener('click', onRootClick);

  const runOnsenSoak = () => {
    const res = useForgeMineralOnsen();
    setHighlightedEmberForgeStation('mineral-onsen');
    triggerEmberForgeSpark('100% ONSEN HEAL!', '#5eead4', 'onsen', 'mineral-onsen');
    setDialogue('Hinoki Onsen', res.message);
    renderState();
  };

  healBtn?.addEventListener('click', runOnsenSoak);
  onsenSoakBtn?.addEventListener('click', runOnsenSoak);

  battleBtn?.addEventListener('click', () => {
    const gs = gameStore.getState();
    const quests = loadWorldSideQuests();
    const leadLv = Math.max(18, gs.party[0]?.level || 24);
    const trainer = quests.emberForgeCompleted
      ? buildEmberForgeMasterTrainer(leadLv)
      : buildEmberForgeGuardianTrainer(leadLv);
    sfx.select();
    setHighlightedEmberForgeStation('guardian-groudon');
    triggerEmberForgeSpark('CALDERA TRIAL!', '#fde047', 'battle', 'guardian-groudon');
    window.dispatchEvent(
      new CustomEvent('town:trainer-battle', {
        detail: { trainer },
      })
    );
  });

  dailyGiftBtn?.addEventListener('click', () => {
    const res = claimDailyEmberForgeGift();
    setHighlightedEmberForgeStation('molten-anvil');
    if (res.ok) {
      triggerEmberForgeSpark('DAILY GIFT FORGED!', '#fde047', 'anvil', 'molten-anvil');
    }
    setDialogue('Obsidian Anvil', res.message);
    renderState();
  });

  torkoalBtn?.addEventListener('click', () => {
    const res = careForForgeTorkoal();
    setHighlightedEmberForgeStation('forge-torkoal');
    triggerEmberForgeSpark('TORKOAL HAPPY! ♥', '#fb923c', 'heart', 'forge-torkoal');
    setDialogue('Torkoal', res.message);
    renderState();
  });

  claimStampBtn?.addEventListener('click', () => {
    const res = claimEmberForgeDailyStamp();
    setHighlightedEmberForgeStation('volcanic-ledger');
    if (res.ok) {
      triggerEmberForgeSpark('3/3 STAMP BONUS!', '#fde047', 'anvil', 'volcanic-ledger');
    }
    setDialogue('Forgemaster Ledger', res.message);
    renderState();
  });

  const onSideQuestUpdate = () => renderState();
  const onFocusSection = (ev: Event) => {
    const detail = (
      ev as CustomEvent<{ tab?: EmberForgeTab; station?: string; propId?: string; speaker?: string; message?: string }>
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
    if (detail.trainerId === EMBER_FORGE_TRAINER_ID) {
      recordEmberForgeBattleWin(false);
      sfx.catchSuccess();
      triggerEmberForgeSpark('MOLTEN CREST LIT!', '#fde047', 'battle', 'guardian-groudon');
      setDialogue(
        'Smithing Spirit Groudon',
        'Volcanic Trial conquered! Molten Crest blazes aboard the Obsidian Anvil — Master 3v3 Rematch & Daily Anvil Gifts unlocked!'
      );
      renderState();
    } else if (detail.trainerId === EMBER_FORGE_MASTER_TRAINER_ID) {
      recordEmberForgeBattleWin(true);
      sfx.catchSuccess();
      triggerEmberForgeSpark('+12 BP VOLCANO MASTER!', '#fde047', 'battle', 'guardian-groudon');
      setDialogue('Smithing Spirit Groudon', 'Master 3v3 Forge Trial Cleared! Earned +₽500 & +12 BP!');
      renderState();
    }
  };

  const unsubStore = gameStore.subscribe((st) => renderState(st));
  window.addEventListener('town:side-quest-updated', onSideQuestUpdate);
  window.addEventListener('town:ember-forge-updated', onSideQuestUpdate);
  window.addEventListener('town:ember-forge-action', onFocusSection);
  window.addEventListener('town:trainer-battle-ended', onBattleEnded);

  switchTab('forge');
  renderState();

  return () => {
    stopHeatingLoop();
    window.removeEventListener('keydown', onKeyDown);
    root.removeEventListener('click', onRootClick);
    unsubStore();
    window.removeEventListener('town:side-quest-updated', onSideQuestUpdate);
    window.removeEventListener('town:ember-forge-updated', onSideQuestUpdate);
    window.removeEventListener('town:ember-forge-action', onFocusSection);
    window.removeEventListener('town:trainer-battle-ended', onBattleEnded);
  };
}
