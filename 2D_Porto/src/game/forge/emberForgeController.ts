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
  buildCalderaEncounterDetail,
  buildEmberForgeMasterTrainer,
  buyEmberForgeItem,
  careForForgeTorkoal,
  claimEmberForgeDailyStamp,
  claimTorkoalEmberParcel,
  consumePendingCalderaEncounter,
  craftEmberForgeRelic,
  EMBER_FORGE_CALDERA_SPECIES,
  EMBER_FORGE_CRAFTS,
  EMBER_FORGE_DAILY_TEMPER_LIMIT,
  EMBER_FORGE_FUELS,
  EMBER_FORGE_MASTER_TRAINER_ID,
  EMBER_FORGE_RECIPES,
  EMBER_FORGE_SHOP,
  getEmberForgeRank,
  loadEmberForgeState,
  recordAnvilTemperResult,
  recordEmberForgeBattleWin,
  stirCalderaVent,
  useForgeMineralOnsen,
  type EmberForgeFuelId,
  type EmberForgeRecipeId,
} from '../emberForgeSystems';
import {
  renderFlanneryPortrait,
  renderTorkoalPortrait,
  setHighlightedEmberForgeStation,
  syncEmberForgeVisualState,
  triggerEmberForgeSpark,
} from '../../engine/emberForgeScene';
import { createForgeAnvilCanvas } from './forgeAnvilCanvas';

type EmberForgeTab = 'forge' | 'anvil' | 'onsen' | 'supply' | 'logbook';
type ForgeTrialTier = 'trial' | 'master';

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
  const vsFlanneryPortraitEl = document.getElementById('fg-vs-flannery-portrait') as HTMLCanvasElement | null;
  const tierSwitchEl = document.getElementById('fg-tier-switch');
  const tierBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-fg-tier]'));
  const bossTitleEl = document.getElementById('fg-boss-title');
  const bossRosterEl = document.getElementById('fg-boss-roster');
  const questDescEl = document.getElementById('fg-quest-desc');
  const battleBtn = document.getElementById('fg-battle-btn') as HTMLButtonElement | null;
  const dailyGiftBtn = document.getElementById('fg-daily-gift-btn') as HTMLButtonElement | null;

  const torkoalPortraitEl = document.getElementById('fg-torkoal-portrait') as HTMLCanvasElement | null;
  const torkoalHeartsEl = document.getElementById('fg-torkoal-hearts');
  const torkoalNextEl = document.getElementById('fg-torkoal-next');
  const torkoalStatusEl = document.getElementById('fg-torkoal-status');
  const torkoalBtn = document.getElementById('fg-torkoal-btn') as HTMLButtonElement | null;
  const torkoalParcelBtn = document.getElementById('fg-torkoal-parcel-btn') as HTMLButtonElement | null;

  // Anvil Mini-Game Elements
  const temperTodayEl = document.getElementById('fg-temper-today');
  const temperTotalEl = document.getElementById('fg-temper-total');
  const temperBestEl = document.getElementById('fg-temper-best');
  const temperStreakEl = document.getElementById('fg-temper-streak');
  const recipeBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-fg-recipe]'));
  const fuelRowEl = document.getElementById('fg-fuel-row');
  const recipeDescEl = document.getElementById('fg-recipe-desc');
  const anvilCanvasEl = document.getElementById('fg-anvil-canvas') as HTMLCanvasElement | null;
  const anvilPromptEl = document.getElementById('fg-anvil-prompt');
  const heatBtn = document.getElementById('fg-heat-btn') as HTMLButtonElement | null;
  const strikeBtn = document.getElementById('fg-strike-btn') as HTMLButtonElement | null;
  const calderaCountEl = document.getElementById('fg-caldera-count');
  const calderaBodyEl = document.getElementById('fg-caldera-body');
  const recipeGridEl = document.getElementById('fg-recipe-grid');

  // Onsen, Supply & License Elements
  const onsenBuffBadgeEl = document.getElementById('fg-onsen-buff-badge');
  const onsenEggBadgeEl = document.getElementById('fg-onsen-egg-badge');
  const onsenSoakBtn = document.getElementById('fg-onsen-soak-btn') as HTMLButtonElement | null;
  const eggListEl = document.getElementById('fg-egg-list');
  const discountPillEl = document.getElementById('fg-discount-pill');
  const shopListEl = document.getElementById('fg-shop-list');
  const craftedPillEl = document.getElementById('fg-crafted-pill');
  const craftListEl = document.getElementById('fg-craft-list');

  const licensePortraitEl = document.getElementById('fg-license-portrait') as HTMLCanvasElement | null;
  const rankTitleEl = document.getElementById('fg-rank-title');
  const rankDiscountNoteEl = document.getElementById('fg-rank-discount-note');
  const rankPtsEl = document.getElementById('fg-rank-pts');
  const rankFillEl = document.getElementById('fg-rank-fill');
  const statForgedEl = document.getElementById('fg-stat-forged');
  const statPerfectEl = document.getElementById('fg-stat-perfect');
  const statHeatEl = document.getElementById('fg-stat-heat');
  const statStreakEl = document.getElementById('fg-stat-streak');
  const statWinsEl = document.getElementById('fg-stat-wins');
  const statCraftedEl = document.getElementById('fg-stat-crafted');
  const dailyStampsEl = document.getElementById('fg-daily-stamps');
  const claimStampBtn = document.getElementById('fg-claim-stamp-btn') as HTMLButtonElement | null;
  const milestonesEl = document.getElementById('fg-milestones-grid');

  const dlgSpeakerEl = document.getElementById('fg-dialogue-speaker');
  const dlgTextEl = document.getElementById('fg-dialogue-text');
  const dlgPortraitEl = document.getElementById('fg-speaker-portrait') as HTMLCanvasElement | null;

  let activeTab: EmberForgeTab = 'forge';
  let trialTier: ForgeTrialTier = 'master';
  let currentDiscountPct = 0;
  let activeRecipe: EmberForgeRecipeId = 'obsidian_mold';
  let activeFuel: EmberForgeFuelId = 'charcoal';
  let heatingActive = false;
  let needlePhase = 0;
  let needlePos01 = 0.5;
  let anvilRafId: number | null = null;
  let lastAnvilTs = 0;
  let lastSpeakerKind: 'flannery' | 'torkoal' = 'flannery';

  const anvilStage = anvilCanvasEl ? createForgeAnvilCanvas(anvilCanvasEl) : null;

  const renderPortraits = () => {
    if (vsFlanneryPortraitEl) renderFlanneryPortrait(vsFlanneryPortraitEl, 0);
    if (licensePortraitEl) renderFlanneryPortrait(licensePortraitEl, 1);
    if (torkoalPortraitEl) renderTorkoalPortrait(torkoalPortraitEl, 0);
    if (dlgPortraitEl) {
      if (lastSpeakerKind === 'torkoal') renderTorkoalPortrait(dlgPortraitEl, 1);
      else renderFlanneryPortrait(dlgPortraitEl, 0);
    }
  };

  const stopHeatingLoop = () => {
    heatingActive = false;
    if (anvilRafId !== null) {
      cancelAnimationFrame(anvilRafId);
      anvilRafId = null;
    }
    if (heatBtn) heatBtn.disabled = false;
    if (strikeBtn) strikeBtn.disabled = true;
    syncEmberForgeVisualState({ heatingActive: false });
    anvilStage?.updateState({ heatingActive: false });
  };

  const stepHeatingLoop = (ts: number) => {
    if (!heatingActive || activeTab !== 'anvil' || !root.isConnected) {
      stopHeatingLoop();
      return;
    }
    if (!lastAnvilTs) lastAnvilTs = ts;
    const dt = Math.min(0.05, (ts - lastAnvilTs) / 1000);
    lastAnvilTs = ts;

    const spec = EMBER_FORGE_RECIPES.find((r) => r.id === activeRecipe) || EMBER_FORGE_RECIPES[0];
    const fuelSpec = EMBER_FORGE_FUELS.find((f) => f.id === activeFuel) || EMBER_FORGE_FUELS[0];
    needlePhase += dt * 3.15 * spec.speedMult * fuelSpec.speedMult;
    needlePos01 = 0.5 + Math.sin(needlePhase) * 0.46;
    anvilStage?.updateState({
      recipeId: activeRecipe,
      fuelId: activeFuel,
      heatingActive: true,
      needlePos01,
    });
    anvilRafId = requestAnimationFrame(stepHeatingLoop);
  };

  const setDialogue = (speaker: string, text: string) => {
    lastSpeakerKind = speaker.toLowerCase().includes('torkoal') ? 'torkoal' : 'flannery';
    if (dlgSpeakerEl) dlgSpeakerEl.textContent = `${speaker.toUpperCase()}: `;
    if (dlgTextEl) dlgTextEl.textContent = text;
    if (dlgPortraitEl) {
      if (lastSpeakerKind === 'torkoal') renderTorkoalPortrait(dlgPortraitEl, 1);
      else renderFlanneryPortrait(dlgPortraitEl, 0);
    }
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
    anvilStage?.setActive(next === 'anvil');
    setHighlightedEmberForgeStation(focusPropId || tabDefaultStation[next]);
  };

  const renderState = (gs: GameState = gameStore.getState()) => {
    const quests = loadWorldSideQuests();
    const fgState = loadEmberForgeState();
    const now = new Date();
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const torkoalDoneToday = fgState.torkoalCareDate === todayKey;
    const torkoalParcelClaimed = fgState.torkoalParcelDate === todayKey;
    const dailyAnvilClaimed = quests.emberForgeDailyDate === todayKey;

    syncEmberForgeVisualState({
      crestLit: quests.emberForgeCompleted,
      torkoalFed: torkoalDoneToday,
    });

    // Fall back to Charcoal if boosted Fuel ran out in Bag
    const activeFuelSpec = EMBER_FORGE_FUELS.find((f) => f.id === activeFuel) || EMBER_FORGE_FUELS[0];
    if (activeFuelSpec.bagKey && (gs.bag[activeFuelSpec.bagKey] || 0) <= 0) {
      activeFuel = 'charcoal';
    }

    anvilStage?.updateState({
      recipeId: activeRecipe,
      fuelId: activeFuel,
      heatingActive,
      needlePos01,
      streak: fgState.temperStreak,
      crestLit: quests.emberForgeCompleted,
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
    if (rankChipEl) {
      rankChipEl.textContent =
        rank.discountPct > 0 ? `${rank.title.toUpperCase()} (-${rank.discountPct}%)` : rank.title.toUpperCase();
    }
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

    // Party Lead Selector with authentic DS HP Capsules
    if (partyRowEl) {
      if (gs.party.length === 0) {
        partyRowEl.innerHTML = '<span class="fg-mono-note">No Pokémon in Party yet.</span>';
      } else {
        partyRowEl.innerHTML = gs.party
          .map((mon, idx) => {
            const isLead = idx === 0;
            const maxHp = Math.max(1, mon.maxHp || 1);
            const curHp = Math.max(0, Math.min(maxHp, mon.hp ?? maxHp));
            const pct = Math.round((curHp / maxHp) * 100);
            const hpClass = pct <= 20 ? 'is-low' : pct <= 50 ? 'is-mid' : '';
            return `
              <button type="button" class="pkm-party-card ${isLead ? 'is-lead' : ''} ${curHp <= 0 ? 'is-fainted' : ''}" data-fg-lead="${idx}" title="Set ${escHtml(mon.name)} as Party Lead">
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
            speciesId: cv.dataset.miniSid || 'groudon',
            type: cv.dataset.miniType,
            color: cv.dataset.miniCol,
            isShiny: cv.dataset.miniShiny === '1',
          });
        });
      }
    }

    // 2-Tier Forge Trial Roster
    if (tierSwitchEl) {
      tierSwitchEl.hidden = !quests.emberForgeCompleted;
    }
    const useMasterTier = quests.emberForgeCompleted && trialTier === 'master';
    tierBtns.forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-fg-tier') === (useMasterTier ? 'master' : 'trial'));
    });

    const leadLv = Math.max(18, gs.party[0]?.level || 24);
    const activeTrainer = useMasterTier
      ? buildEmberForgeMasterTrainer(leadLv)
      : buildEmberForgeGuardianTrainer(leadLv);

    if (bossTitleEl) {
      bossTitleEl.textContent = useMasterTier
        ? 'VS MASTER SMITHING SPIRIT · 3V3 VOLCANIC TRIAL'
        : quests.emberForgeCompleted
          ? 'VS REMATCH · 2V2 VOLCANIC DUO'
          : 'VS LAVARIDGE GYM · OBSIDIAN FORGE 2V2 TRIAL';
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
          const moveHtml = (mon.moves || [])
            .slice(0, 3)
            .map((m) => `<span class="fg-move-tag">${escHtml(m.replace(/_/g, ' ').toUpperCase())}</span>`)
            .join('');
          return `
            <div class="fg-scout-card">
              <canvas width="32" height="32" data-scout-sid="${escHtml(mon.critterId || 'groudon')}" data-scout-type="${escHtml(mon.type)}" style="width:28px;height:28px;image-rendering:pixelated;flex-shrink:0;"></canvas>
              <div class="fg-scout-meta">
                <span class="fg-scout-name">${escHtml(mon.name)} <span style="font-family:var(--font-mono,monospace);color:#475569;">Lv.${mon.level}</span></span>
                <div style="display:flex;gap:3px;flex-wrap:wrap;">
                  <span class="pkm-type pkm-type--${escHtml(mainTypeClass)}">${escHtml(mon.type.toUpperCase())}</span>
                  ${secondPill}
                </div>
                <div style="display:flex;gap:2px;flex-wrap:wrap;margin-top:1px;">${moveHtml}</div>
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
        ? '<strong>Molten Crest Blazing!</strong> Switch between 2v2 Duo or 3v3 Master Rematch (+₽500 &amp; +12 BP) and forge a free daily Ultra Ball + Heart Scale at the Anvil!'
        : 'Defeat Smithing Spirit Groudon’s 2v2 Volcanic Duo to claim Key Item <strong>Molten Crest</strong>, +1 Dawn Stone, +1 Star Piece &amp; +10 BP!';
    }
    if (battleBtn) {
      battleBtn.textContent = useMasterTier ? 'MASTER REMATCH 3V3 (+12 BP)' : 'CHALLENGE FORGE TRIAL 2V2';
    }
    if (dailyGiftBtn) {
      dailyGiftBtn.disabled = !quests.emberForgeCompleted || dailyAnvilClaimed;
      dailyGiftBtn.textContent = !quests.emberForgeCompleted
        ? 'DAILY ANVIL GIFT (WIN TRIAL FIRST)'
        : dailyAnvilClaimed
          ? 'DAILY ANVIL GIFT CLAIMED ✓'
          : 'TEMPER DAILY GIFT (+ULTRA & SCALE)';
    }

    // Torkoal 5-Heart Bond + Daily Ember Parcel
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
      torkoalStatusEl.textContent = !torkoalDoneToday
        ? 'Feed Torkoal a Spicy Lava Cookie for +₽150, Lead Bond +6, Torkoal ♥ +1 & Full Heal!'
        : !torkoalParcelClaimed
          ? 'Torkoal stoked the coals! Claim its warm Coal Ember Parcel today or pet anytime for 100% Heal!'
          : 'Torkoal is purring with warm coal steam today! Pet anytime to heal Party 100%.';
    }
    if (torkoalBtn) {
      torkoalBtn.textContent = torkoalDoneToday ? 'PET TORKOAL (+HEAL)' : 'FEED LAVA COOKIE (+₽150)';
    }
    if (torkoalParcelBtn) {
      torkoalParcelBtn.disabled = !torkoalDoneToday || torkoalParcelClaimed;
      torkoalParcelBtn.textContent = !torkoalDoneToday
        ? 'EMBER PARCEL (FEED FIRST)'
        : torkoalParcelClaimed
          ? 'EMBER PARCEL CLAIMED ✓'
          : 'CLAIM COAL PARCEL ★';
    }

    // Anvil Tab
    if (temperTodayEl) {
      temperTodayEl.textContent = `${Math.min(EMBER_FORGE_DAILY_TEMPER_LIMIT, fgState.temperedToday)}/${EMBER_FORGE_DAILY_TEMPER_LIMIT}`;
    }
    if (temperTotalEl) temperTotalEl.textContent = String(fgState.itemsTemperedTotal);
    if (temperBestEl) temperBestEl.textContent = `${fgState.bestHeatScore}%`;
    if (temperStreakEl) temperStreakEl.textContent = `${fgState.temperStreak}×`;

    const recipeSpec = EMBER_FORGE_RECIPES.find((r) => r.id === activeRecipe) || EMBER_FORGE_RECIPES[0];
    if (recipeDescEl) recipeDescEl.textContent = `${recipeSpec.name} · ${recipeSpec.desc}`;
    recipeBtns.forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-fg-recipe') === activeRecipe);
    });

    if (fuelRowEl) {
      fuelRowEl.innerHTML = EMBER_FORGE_FUELS.map((fl) => {
        const qty = fl.bagKey ? gs.bag[fl.bagKey] || 0 : 99;
        const disabled = fl.bagKey !== null && qty <= 0;
        const isSel = activeFuel === fl.id;
        return `
          <button type="button" class="pkm-filter-btn ${isSel ? 'is-active' : ''}" data-fg-fuel="${escHtml(fl.id)}" ${disabled ? 'disabled' : ''} title="${escHtml(fl.desc)}">
            ${escHtml(fl.shortLabel)}${fl.bagKey ? ` (×${qty})` : ''}
          </button>
        `;
      }).join('');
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

    // Caldera Vent Wild Encounter Box
    if (calderaCountEl) {
      calderaCountEl.textContent = `${fgState.calderaEncountersTotal} ENCOUNTERS`;
      calderaCountEl.classList.toggle('is-owned', fgState.calderaEncountersTotal > 0);
    }
    if (calderaBodyEl) {
      const pendingSpec = fgState.pendingCalderaSpeciesId
        ? EMBER_FORGE_CALDERA_SPECIES.find((s) => s.id === fgState.pendingCalderaSpeciesId) ||
          EMBER_FORGE_CALDERA_SPECIES[0]
        : null;
      if (pendingSpec) {
        calderaBodyEl.innerHTML = `
          <div class="fg-caldera-encounter">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
              <canvas width="36" height="36" data-caldera-sid="${escHtml(pendingSpec.id)}" data-caldera-type="${escHtml(pendingSpec.type)}" style="width:32px;height:32px;image-rendering:pixelated;flex-shrink:0;"></canvas>
              <div style="min-width:0;">
                <div style="font-size:0.74rem;font-weight:900;color:#991b1b;">Wild ${escHtml(pendingSpec.name)} Surfaced!</div>
                <div class="fg-mono-note" style="font-size:0.6rem;color:#475569;">${escHtml(pendingSpec.blurb)}</div>
              </div>
            </div>
            <button type="button" id="fg-caldera-battle-btn" class="pkm-btn pkm-btn--sm pkm-btn--red">
              ⚔ BATTLE &amp; CATCH ${escHtml(pendingSpec.name.toUpperCase())}!
            </button>
          </div>
        `;
        calderaBodyEl.querySelectorAll<HTMLCanvasElement>('[data-caldera-sid]').forEach((cv) => {
          renderPokemonMiniSprite(cv, {
            speciesId: cv.dataset.calderaSid || 'charmeleon',
            type: cv.dataset.calderaType || 'Fire',
          });
        });
      } else {
        const stirUsed = fgState.calderaStirDate === todayKey;
        calderaBodyEl.innerHTML = `
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
            <span class="fg-mono-note">Stir the Caldera Vent once daily—or land a glowing <strong>MASTERWORK</strong> Anvil strike—to draw out Charmeleon, Gible, Charizard, or Gouging Fire!</span>
            <button type="button" id="fg-caldera-stir-btn" class="pkm-btn pkm-btn--sm pkm-btn--gold" ${stirUsed ? 'disabled' : ''}>
              ${stirUsed ? 'DAILY STIR USED (LAND PERFECT!)' : 'STIR CALDERA VENT (1/DAY)'}
            </button>
          </div>
        `;
      }
    }

    // Onsen & Mystery Egg Hatcher Tab
    if (onsenBuffBadgeEl) {
      const xpRemMs = Math.max(0, (gs.activeBuffs?.xpBoostUntil || 0) - Date.now());
      if (xpRemMs > 0) {
        const mins = Math.max(1, Math.ceil(xpRemMs / 60000));
        onsenBuffBadgeEl.textContent = `XP VIGOR: ${mins}M LEFT`;
        onsenBuffBadgeEl.classList.add('is-owned');
      } else {
        const buffUsed = fgState.onsenBuffDate === todayKey;
        onsenBuffBadgeEl.textContent = buffUsed ? 'XP VIGOR CLAIMED' : 'XP VIGOR READY ★';
        onsenBuffBadgeEl.classList.toggle('is-owned', !buffUsed);
      }
    }
    if (onsenEggBadgeEl) {
      onsenEggBadgeEl.textContent = `${gs.eggs.length} EGG${gs.eggs.length === 1 ? '' : 'S'} CARRIED`;
      onsenEggBadgeEl.classList.toggle('is-owned', gs.eggs.length > 0);
    }
    if (eggListEl) {
      if (gs.eggs.length === 0) {
        eggListEl.innerHTML =
          '<p class="fg-mono-note" style="color:#64748b;">No Mystery Eggs in your incubator right now. Visit Day Care (/neighbour) to receive a Pokémon Egg and warm it here (-25 steps per soak)!</p>';
      } else {
        eggListEl.innerHTML = gs.eggs
          .map((egg) => {
            const totalSteps = Math.max(egg.stepsLeft, egg.stepsTotal || 120);
            const donePct = Math.max(4, Math.min(100, Math.round(((totalSteps - egg.stepsLeft) / totalSteps) * 100)));
            const readyToHatch = egg.stepsLeft <= 1;
            return `
              <div class="fg-egg-card">
                <div style="min-width:0;flex:1;">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <span style="font-size:0.74rem;font-weight:900;color:#0f766e;">${escHtml(egg.name)} Egg</span>
                    <span class="pkm-type pkm-type--${escHtml(egg.type.toLowerCase())}" style="padding:1px 5px;font-size:0.52rem;">${escHtml(egg.type.toUpperCase())}</span>
                  </div>
                  <div class="fg-egg-track"><div class="fg-egg-fill" style="width:${donePct}%;"></div></div>
                </div>
                ${
                  readyToHatch
                    ? `<button type="button" class="pkm-btn pkm-btn--sm pkm-btn--gold" data-fg-hatch="${escHtml(egg.id)}">★ HATCH NOW!</button>`
                    : `<span class="pkm-stock-pill is-owned">${egg.stepsLeft} STEPS</span>`
                }
              </div>
            `;
          })
          .join('');
      }
    }

    // Supply Shop Tab (.pkm-shop-row)
    if (discountPillEl) {
      discountPillEl.textContent = `${rank.discountPct}% FORGE DISCOUNT`;
      discountPillEl.classList.toggle('is-owned', rank.discountPct > 0);
    }
    if (shopListEl) {
      const mult = Math.max(0.75, 1 - rank.discountPct / 100);
      shopListEl.innerHTML = EMBER_FORGE_SHOP.map((item) => {
        const finalCost = Math.max(1, Math.round(item.baseCost * mult));
        const costLabel = item.currency === 'money' ? `₽${finalCost}` : `${finalCost} BP`;
        const baseLabel = item.currency === 'money' ? `₽${item.baseCost}` : `${item.baseCost} BP`;
        const ownedQty = gs.bag[item.bagKey] || 0;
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
                  <span class="pkm-stock-pill">BAG ×${ownedQty}</span>
                  ${rank.discountPct > 0 ? `<span class="pkm-deal-tag">-${rank.discountPct}%</span>` : ''}
                </div>
                <p class="pkm-shop-row__desc">${escHtml(item.desc)}</p>
              </div>
            </div>
            <div class="pkm-shop-row__actions">
              <div style="text-align:right;">
                ${
                  rank.discountPct > 0
                    ? `<span style="font-size:0.58rem;text-decoration:line-through;color:#94a3b8;margin-right:4px;">${escHtml(baseLabel)}</span>`
                    : ''
                }
                <strong style="font-family:var(--font-mono,monospace);font-size:0.72rem;color:#991b1b;">${escHtml(costLabel)}</strong>
              </div>
              <button type="button" class="pkm-btn pkm-btn--sm ${item.currency === 'money' ? 'pkm-btn--gold' : 'pkm-btn--red'}" data-fg-buy="${escHtml(item.id)}" ${canAfford ? '' : 'disabled'}>
                BUY
              </button>
            </div>
          </article>
        `;
      }).join('');
      hydrateItemIcons(shopListEl);
    }

    // Master Smithing Relic Crafting Bench (.pkm-shop-row)
    if (craftedPillEl) {
      craftedPillEl.textContent = `${fgState.itemsCraftedTotal} FORGED`;
      craftedPillEl.classList.toggle('is-owned', fgState.itemsCraftedTotal > 0);
    }
    if (craftListEl) {
      craftListEl.innerHTML = EMBER_FORGE_CRAFTS.map((rec) => {
        const canCraft = rec.inputs.every((inp) => (gs.bag[inp.bagKey] || 0) >= inp.qty);
        const reqBadges = rec.inputs
          .map((inp) => {
            const have = gs.bag[inp.bagKey] || 0;
            return `<span class="pkm-stock-pill ${have >= inp.qty ? 'is-owned' : ''}">${escHtml(inp.name)} ${have}/${inp.qty}</span>`;
          })
          .join('');
        const outIcon = rec.outputs[0]?.iconKey || 'fire_stone';
        return `
          <article class="pkm-shop-row">
            <div class="pkm-shop-row__left">
              <div class="pkm-item-icon-box" style="background:#fff7ed;">
                <canvas width="24" height="24" data-item-icon="${escHtml(outIcon)}" style="width:20px;height:20px;image-rendering:pixelated;"></canvas>
              </div>
              <div class="pkm-shop-row__info">
                <div class="pkm-shop-row__head">
                  <span class="pkm-shop-row__name">${escHtml(rec.name)}</span>
                  ${reqBadges}
                </div>
                <p class="pkm-shop-row__desc">${escHtml(rec.desc)}</p>
              </div>
            </div>
            <div class="pkm-shop-row__actions">
              <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--red" data-fg-craft="${escHtml(rec.id)}" ${canCraft ? '' : 'disabled'}>
                FORGE
              </button>
            </div>
          </article>
        `;
      }).join('');
      hydrateItemIcons(craftListEl);
    }

    // License & Logbook Tab
    if (rankTitleEl) {
      rankTitleEl.textContent = rank.title.toUpperCase();
      rankTitleEl.style.background = rank.badgeColor;
    }
    if (rankDiscountNoteEl) {
      rankDiscountNoteEl.textContent = `${rank.discountPct}% MART DISCOUNT`;
    }
    if (rankPtsEl) {
      rankPtsEl.textContent = `${rank.points} / ${rank.nextPoints} PTS`;
    }
    if (rankFillEl) {
      const pct = Math.min(100, Math.round((rank.points / Math.max(1, rank.nextPoints)) * 100));
      rankFillEl.style.width = `${pct}%`;
    }
    if (statForgedEl) statForgedEl.textContent = String(fgState.itemsTemperedTotal);
    if (statPerfectEl) statPerfectEl.textContent = String(fgState.perfectTempersTotal);
    if (statHeatEl) statHeatEl.textContent = `${fgState.bestHeatScore}%`;
    if (statStreakEl) statStreakEl.textContent = `${fgState.bestStreak}×`;
    if (statWinsEl) statWinsEl.textContent = String(fgState.forgeWins);
    if (statCraftedEl) statCraftedEl.textContent = String(fgState.itemsCraftedTotal);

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
        { label: 'Groudon Trial Won', done: fgState.forgeWins >= 1 },
        { label: 'Torkoal Bond Lv.3+', done: fgState.torkoalBond >= 3 },
        { label: 'Torkoal Max Bond Lv.5', done: fgState.torkoalBond >= 5 },
        { label: 'First Anvil Temper', done: fgState.itemsTemperedTotal >= 1 },
        { label: 'Masterwork Strike', done: fgState.perfectTempersTotal >= 1 },
        { label: '3+ Temper Combo', done: fgState.bestStreak >= 3 },
        { label: 'Relic Crafted', done: fgState.itemsCraftedTotal >= 1 },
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

  // Wire Tabs, Tier Switch & Header Chips
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = (btn.getAttribute('data-fg-tab') || 'forge') as EmberForgeTab;
      sfx.blip();
      switchTab(t);
    });
  });

  tierBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTier = (btn.getAttribute('data-fg-tier') || 'master') as ForgeTrialTier;
      trialTier = nextTier;
      sfx.blip();
      renderState();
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
        if (anvilPromptEl) anvilPromptEl.textContent = 'Press START HEAT, then strike right inside the gold core!';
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
    const res = recordAnvilTemperResult(activeRecipe, snapPos, activeFuel);
    anvilStage?.triggerStrike(res.grade, res.label);
    if (anvilPromptEl) anvilPromptEl.textContent = res.message;
    setDialogue('Flannery', res.message);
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

    const fuelBtn = target?.closest<HTMLButtonElement>('[data-fg-fuel]');
    if (fuelBtn) {
      const fId = fuelBtn.getAttribute('data-fg-fuel') as EmberForgeFuelId;
      if (fId) {
        sfx.blip();
        stopHeatingLoop();
        activeFuel = fId;
        renderState();
      }
      return;
    }

    if (target?.closest('#fg-caldera-stir-btn')) {
      const res = stirCalderaVent();
      setHighlightedEmberForgeStation('ore-smelter');
      if (res.ok && res.species) {
        triggerEmberForgeSpark(`${res.species.name.toUpperCase()}!`, '#fde047', 'temper', 'ore-smelter');
      }
      setDialogue('Flannery', res.message);
      renderState();
      return;
    }

    if (target?.closest('#fg-caldera-battle-btn')) {
      const fg = loadEmberForgeState();
      const gs = gameStore.getState();
      const spId = fg.pendingCalderaSpeciesId || 'charmeleon';
      const detail = buildCalderaEncounterDetail(
        spId,
        Math.max(18, gs.party[0]?.level || 22),
        fg.pendingCalderaFromMasterwork
      );
      consumePendingCalderaEncounter();
      sfx.confirm();
      setHighlightedEmberForgeStation('ore-smelter');
      window.dispatchEvent(new CustomEvent('town:wild-encounter', { detail }));
      renderState();
      return;
    }

    const hatchBtn = target?.closest<HTMLButtonElement>('[data-fg-hatch]');
    if (hatchBtn) {
      const eggId = hatchBtn.getAttribute('data-fg-hatch');
      if (eggId) {
        const hatched = gameStore.hatchEggById(eggId);
        if (hatched) {
          sfx.catchSuccess();
          setHighlightedEmberForgeStation('mineral-onsen');
          triggerEmberForgeSpark(`HATCHED ${hatched.name.toUpperCase()}!`, '#fde047', 'onsen', 'mineral-onsen');
          setDialogue(
            'Flannery',
            `MYSTERY EGG HATCHED! ${hatched.isShiny ? '✨ SHINY ' : ''}${hatched.name} joined ${hatched.intoParty ? 'your Party' : 'PC Storage'}!`
          );
          renderState();
        }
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
        setDialogue('Flannery', res.message);
        renderState();
      }
      return;
    }

    const craftBtn = target?.closest<HTMLButtonElement>('[data-fg-craft]');
    if (craftBtn) {
      const craftId = craftBtn.getAttribute('data-fg-craft');
      if (craftId) {
        const res = craftEmberForgeRelic(craftId);
        setHighlightedEmberForgeStation('relic-shelf');
        if (res.ok) triggerEmberForgeSpark('RELIC FORGED!', '#fde047', 'anvil', 'relic-shelf');
        setDialogue('Flannery', res.message);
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
    setDialogue('Flannery', res.message);
    renderState();
  };

  healBtn?.addEventListener('click', runOnsenSoak);
  onsenSoakBtn?.addEventListener('click', runOnsenSoak);

  battleBtn?.addEventListener('click', () => {
    const gs = gameStore.getState();
    const quests = loadWorldSideQuests();
    const leadLv = Math.max(18, gs.party[0]?.level || 24);
    const useMaster = quests.emberForgeCompleted && trialTier === 'master';
    const trainer = useMaster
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
    setDialogue('Flannery', res.message);
    renderState();
  });

  torkoalBtn?.addEventListener('click', () => {
    const res = careForForgeTorkoal();
    setHighlightedEmberForgeStation('forge-torkoal');
    triggerEmberForgeSpark('TORKOAL HAPPY! ♥', '#fb923c', 'heart', 'forge-torkoal');
    setDialogue('Torkoal', res.message);
    renderState();
  });

  torkoalParcelBtn?.addEventListener('click', () => {
    const res = claimTorkoalEmberParcel();
    setHighlightedEmberForgeStation('forge-torkoal');
    if (res.ok) {
      triggerEmberForgeSpark('EMBER PARCEL ★', '#fde047', 'heart', 'forge-torkoal');
    }
    setDialogue('Torkoal', res.message);
    renderState();
  });

  claimStampBtn?.addEventListener('click', () => {
    const res = claimEmberForgeDailyStamp();
    setHighlightedEmberForgeStation('volcanic-ledger');
    if (res.ok) {
      triggerEmberForgeSpark('3/3 STAMP BONUS!', '#fde047', 'anvil', 'volcanic-ledger');
    }
    setDialogue('Flannery', res.message);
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
        'Flannery',
        'Volcanic Trial conquered! Molten Crest blazes aboard the Obsidian Anvil — Master 3v3 Rematch & Daily Anvil Gifts unlocked!'
      );
      renderState();
    } else if (detail.trainerId === EMBER_FORGE_MASTER_TRAINER_ID) {
      recordEmberForgeBattleWin(true);
      sfx.catchSuccess();
      triggerEmberForgeSpark('+12 BP VOLCANO MASTER!', '#fde047', 'battle', 'guardian-groudon');
      setDialogue('Flannery', 'Master 3v3 Forge Trial Cleared! Earned +₽500 & +12 BP!');
      renderState();
    }
  };

  const unsubStore = gameStore.subscribe((st) => renderState(st));
  window.addEventListener('town:side-quest-updated', onSideQuestUpdate);
  window.addEventListener('town:ember-forge-updated', onSideQuestUpdate);
  window.addEventListener('town:ember-forge-action', onFocusSection);
  window.addEventListener('town:trainer-battle-ended', onBattleEnded);

  renderPortraits();
  switchTab('forge');
  renderState();

  return () => {
    stopHeatingLoop();
    anvilStage?.destroy();
    window.removeEventListener('keydown', onKeyDown);
    root.removeEventListener('click', onRootClick);
    unsubStore();
    window.removeEventListener('town:side-quest-updated', onSideQuestUpdate);
    window.removeEventListener('town:ember-forge-updated', onSideQuestUpdate);
    window.removeEventListener('town:ember-forge-action', onFocusSection);
    window.removeEventListener('town:trainer-battle-ended', onBattleEnded);
  };
}
