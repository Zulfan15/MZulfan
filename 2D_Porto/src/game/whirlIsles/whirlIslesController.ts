import { gameStore, type GameState } from '../store';
import { sfx } from '../sfx';
import { renderPokemonItemIcon } from '../pokemonItemIcons';
import { renderPokemonMiniSprite } from '../pokemonSpriteHelper';
import {
  buildWhirlSanctumTrainer,
  loadWorldSideQuests,
  WHIRL_SANCTUM_TRAINER_ID,
} from '../worldSideQuests';
import {
  attuneOceanCurrent,
  buildWhirlAbyssTrainer,
  buildWhirlCavernEncounterDetail,
  buildWhirlKimonoTrainer,
  buyWhirlIslesItem,
  claimLugiaTidePearlGift,
  claimWhirlDailyStamp,
  consumePendingWhirlEncounter,
  evaluateTidalStrike,
  exchangeWhirlRelic,
  getWhirlVoyagerRank,
  loadWhirlIslesState,
  markWhirlDailyTask,
  offerToWhirlLugia,
  recordTidalCalmWin,
  recordWhirlExpeditionVisit,
  recordWhirlIslesWin,
  resetTidalStreak,
  scanWhirlCavernEcho,
  useTidalSpringPool,
  WHIRL_ABYSS_TRAINER_ID,
  WHIRL_CAVERN_ENCOUNTERS,
  WHIRL_CURRENT_BUFFS,
  WHIRL_DAILY_TIDE_LIMIT,
  WHIRL_EXPEDITION_DESTS,
  WHIRL_ISLES_SHOP,
  WHIRL_KIMONO_TRAINER_ID,
  WHIRL_LORE_CHAPTERS,
  WHIRL_PEARL_EXCHANGES,
  WHIRL_TIDE_TIERS,
  type WhirlCurrentBuffId,
  type WhirlTideTierId,
} from '../whirlIslesSystems';
import {
  renderKuraPortrait,
  renderKyogrePortrait,
  renderLugiaPortrait,
  setHighlightedWhirlIslesStation,
  syncWhirlIslesVisualState,
  triggerWhirlIslesPulse,
} from '../../engine/whirlIslesScene';
import { createWhirlTideCanvas } from './whirlTideCanvas';

type WhirlTab = 'sanctum' | 'tides' | 'currents' | 'relics' | 'chronicle';
type WhirlTrialTier = 'whirl' | 'kimono' | 'abyss';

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

function warpToWestSeaOverworld(x: number, y: number, destId?: string) {
  if (destId) recordWhirlExpeditionVisit(destId);
  sfx.door();
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.setItem('town:respawn', `${x},${y},down`);
    sessionStorage.setItem('town:fly_anim', '1');
  }
  window.location.href = '/';
}

export function initWhirlIslesPage(): (() => void) | null {
  const root = document.getElementById('whirl-isles-root');
  if (!root) return null;

  hydrateItemIcons(root);

  const tabBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-wi-tab]'));
  const panes = Array.from(root.querySelectorAll<HTMLElement>('[data-wi-pane]'));

  const chipSealBtn = document.getElementById('wi-chip-seal');
  const chipRankBtn = document.getElementById('wi-chip-rank');
  const sealChipEl = document.getElementById('wi-seal-chip');
  const rankChipEl = document.getElementById('wi-rank-chip');
  const tidesChipEl = document.getElementById('wi-tides-chip');
  const bpChipEl = document.getElementById('wi-bp-chip');
  const walletChipEl = document.getElementById('wi-wallet-chip');

  const lcdCrestEl = document.getElementById('wi-lcd-crest');
  const lcdLugiaEl = document.getElementById('wi-lcd-lugia');
  const lcdCurrentEl = document.getElementById('wi-lcd-current');
  const lcdWinsEl = document.getElementById('wi-lcd-wins');

  const partyRowEl = document.getElementById('wi-party-row');
  const healBtn = document.getElementById('wi-heal-btn') as HTMLButtonElement | null;
  const vsPortraitEl = document.getElementById('wi-vs-portrait') as HTMLCanvasElement | null;
  const trialSwitchEl = document.getElementById('wi-tier-switch');
  const trialTierBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-wi-trial]'));
  const bossTitleEl = document.getElementById('wi-boss-title');
  const bossNameEl = document.getElementById('wi-boss-name');
  const bossRosterEl = document.getElementById('wi-boss-roster');
  const questDescEl = document.getElementById('wi-quest-desc');
  const battleBtn = document.getElementById('wi-battle-btn') as HTMLButtonElement | null;
  const summonLugiaBtn = document.getElementById('wi-summon-lugia-btn') as HTMLButtonElement | null;
  const summonKyogreBtn = document.getElementById('wi-summon-kyogre-btn') as HTMLButtonElement | null;

  const lugiaPortraitEl = document.getElementById('wi-lugia-portrait') as HTMLCanvasElement | null;
  const lugiaHeartsEl = document.getElementById('wi-lugia-hearts');
  const lugiaNextEl = document.getElementById('wi-lugia-next');
  const lugiaStatusEl = document.getElementById('wi-lugia-status');
  const lugiaBtn = document.getElementById('wi-lugia-btn') as HTMLButtonElement | null;
  const lugiaGiftBtn = document.getElementById('wi-lugia-gift-btn') as HTMLButtonElement | null;

  // Tidal Bell Wave Elements
  const tideTodayEl = document.getElementById('wi-tide-today');
  const tideTotalEl = document.getElementById('wi-tide-total');
  const tideStreakEl = document.getElementById('wi-tide-streak');
  const tideStepEl = document.getElementById('wi-tide-step');
  const tierBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-wi-tier]'));
  const tierDescEl = document.getElementById('wi-tier-desc');
  const tideCanvasEl = document.getElementById('wi-tide-canvas') as HTMLCanvasElement | null;
  const tidePromptEl = document.getElementById('wi-tide-prompt');
  const strikeBtn = document.getElementById('wi-strike-btn') as HTMLButtonElement | null;
  const echoCountEl = document.getElementById('wi-echo-count');
  const echoBodyEl = document.getElementById('wi-echo-body');

  // Currents, Lore, Expeditions, Relics, Chronicle
  const buffActiveBadgeEl = document.getElementById('wi-buff-active-badge');
  const buffBadgeEl = document.getElementById('wi-buff-badge');
  const currentBuffsGridEl = document.getElementById('wi-current-buffs-grid');
  const loreTabsEl = document.getElementById('wi-lore-tabs');
  const loreCardEl = document.getElementById('wi-lore-card');
  const expeditionBadgeEl = document.getElementById('wi-expedition-badge');
  const expeditionGridEl = document.getElementById('wi-expedition-grid');

  const discountPillEl = document.getElementById('wi-discount-pill');
  const shopListEl = document.getElementById('wi-shop-list');
  const exchangePillEl = document.getElementById('wi-exchange-pill');
  const exchangeListEl = document.getElementById('wi-exchange-list');

  const licensePortraitEl = document.getElementById('wi-license-portrait') as HTMLCanvasElement | null;
  const rankTitleEl = document.getElementById('wi-rank-title');
  const rankDiscountNoteEl = document.getElementById('wi-rank-discount-note');
  const rankPtsEl = document.getElementById('wi-rank-pts');
  const rankFillEl = document.getElementById('wi-rank-fill');
  const statTidesEl = document.getElementById('wi-stat-tides');
  const statStreakEl = document.getElementById('wi-stat-streak');
  const statPerfectEl = document.getElementById('wi-stat-perfect');
  const statWinsEl = document.getElementById('wi-stat-wins');
  const statBondEl = document.getElementById('wi-stat-bond');
  const statEchoesEl = document.getElementById('wi-stat-echoes');
  const dailyStampsEl = document.getElementById('wi-daily-stamps');
  const claimStampBtn = document.getElementById('wi-claim-stamp-btn') as HTMLButtonElement | null;
  const milestonesEl = document.getElementById('wi-milestones-grid');

  const dlgPortraitEl = document.getElementById('wi-speaker-portrait') as HTMLCanvasElement | null;
  const dlgSpeakerEl = document.getElementById('wi-dialogue-speaker');
  const dlgTextEl = document.getElementById('wi-dialogue-text');

  const tideStage = tideCanvasEl ? createWhirlTideCanvas(tideCanvasEl) : null;

  let activeTab: WhirlTab = 'sanctum';
  let activeTrialTier: WhirlTrialTier = 'kimono';
  let activeLoreId = WHIRL_LORE_CHAPTERS[0].id;
  let currentDiscountPct = 0;
  let activeTier: WhirlTideTierId = 'calm_tide';
  let tideRunning = false;
  let chimeCount = 0;
  let perfectHits = 0;

  if (lugiaPortraitEl) renderLugiaPortrait(lugiaPortraitEl, 0);
  if (licensePortraitEl) renderKuraPortrait(licensePortraitEl, 1);
  if (dlgPortraitEl) renderKuraPortrait(dlgPortraitEl, 0);

  const resetTideRound = (tierId: WhirlTideTierId = activeTier) => {
    const spec = WHIRL_TIDE_TIERS.find((t) => t.id === tierId) || WHIRL_TIDE_TIERS[0];
    activeTier = spec.id;
    tideRunning = false;
    chimeCount = 0;
    perfectHits = 0;
  };

  const setDialogue = (speaker: string, text: string) => {
    const low = speaker.toLowerCase();
    if (dlgSpeakerEl) dlgSpeakerEl.textContent = `${speaker.toUpperCase()}: `;
    if (dlgTextEl) dlgTextEl.textContent = text;
    if (dlgPortraitEl) {
      if (low.includes('kyogre')) renderKyogrePortrait(dlgPortraitEl, 1);
      else if (low.includes('lugia')) renderLugiaPortrait(dlgPortraitEl, 1);
      else renderKuraPortrait(dlgPortraitEl, 0);
    }
  };

  const tabDefaultStation: Record<WhirlTab, string> = {
    sanctum: 'kimono-kura',
    tides: 'tidal-bell-altar',
    currents: 'abyss-dive-chart',
    relics: 'sea-relic-counter',
    chronicle: 'voyager-ledger',
  };

  const switchTab = (next: WhirlTab, focusPropId?: string) => {
    if (next !== 'tides' && tideRunning) {
      resetTideRound();
    }
    activeTab = next;
    tabBtns.forEach((btn) => {
      const match = btn.getAttribute('data-wi-tab') === next;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });
    panes.forEach((pane) => {
      const match = pane.getAttribute('data-wi-pane') === next;
      pane.hidden = !match;
    });
    tideStage?.setActive(next === 'tides');
    setHighlightedWhirlIslesStation(focusPropId || tabDefaultStation[next]);
  };

  const renderState = (gs: GameState = gameStore.getState()) => {
    const quests = loadWorldSideQuests();
    const wiState = loadWhirlIslesState();
    const now = new Date();
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const lugiaDoneToday = wiState.lugiaOfferDate === todayKey;
    const lugiaGiftClaimed = wiState.lugiaGiftDate === todayKey;
    const currentDoneToday = wiState.currentBuffDate === todayKey;
    const nowMs = Date.now();
    const hasSpeedBuff = (gs.activeBuffs.speedBoostUntil || 0) > nowMs;
    const hasXpBuff = (gs.activeBuffs.xpBoostUntil || 0) > nowMs;
    const hasShinyBuff = (gs.activeBuffs.shinyBoostUntil || 0) > nowMs;
    const currentBuffActive = hasSpeedBuff || hasXpBuff || hasShinyBuff;

    syncWhirlIslesVisualState({
      whirlCleared: quests.whirlSanctumCleared,
      lugiaOffered: lugiaDoneToday,
      echoActive: Boolean(wiState.pendingEchoSpeciesId),
      currentBuffActive,
    });

    const tierSpec = WHIRL_TIDE_TIERS.find((t) => t.id === activeTier) || WHIRL_TIDE_TIERS[0];
    tideStage?.updateState({
      tierId: activeTier,
      running: tideRunning,
      chimeCount,
      chimesRequired: tierSpec.chimesRequired,
      streak: wiState.tideStreak,
      whirlCleared: quests.whirlSanctumCleared,
    });

    const rank = getWhirlVoyagerRank({
      whirlCleared: quests.whirlSanctumCleared,
      lugiaBond: wiState.lugiaBond,
      sanctumWins: wiState.sanctumWins,
      tidesCalmedTotal: wiState.tidesCalmedTotal,
    });
    currentDiscountPct = rank.discountPct;

    if (sealChipEl) {
      sealChipEl.textContent = wiState.abyssCleared
        ? 'ABYSS ★'
        : quests.whirlSanctumCleared
          ? 'SILVER ★'
          : 'DORMANT';
    }
    if (rankChipEl) {
      rankChipEl.textContent =
        rank.discountPct > 0 ? `${rank.title.toUpperCase()} (-${rank.discountPct}%)` : rank.title.toUpperCase();
    }
    if (tidesChipEl) tidesChipEl.textContent = String(wiState.tidesCalmedTotal);
    if (bpChipEl) bpChipEl.textContent = String(gs.bp || 0);
    if (walletChipEl) walletChipEl.textContent = `₽${gs.pokedollars}`;

    if (lcdCrestEl) {
      lcdCrestEl.textContent = wiState.abyssCleared
        ? 'ABYSS ★'
        : quests.whirlSanctumCleared
          ? 'ACTIVE'
          : 'SEALED';
    }
    if (lcdLugiaEl) lcdLugiaEl.textContent = `${wiState.lugiaBond}/5`;
    if (lcdCurrentEl) lcdCurrentEl.textContent = currentDoneToday ? 'ATTUNED' : 'READY';
    if (lcdWinsEl) lcdWinsEl.textContent = String(wiState.sanctumWins);

    // 1. Party Lead Selector with authentic DS HP Capsules
    if (partyRowEl) {
      if (gs.party.length === 0) {
        partyRowEl.innerHTML = '<span class="wi-mono-note">No Pokémon in Party yet.</span>';
      } else {
        partyRowEl.innerHTML = gs.party
          .map((mon, idx) => {
            const isLead = idx === 0;
            const maxHp = Math.max(1, mon.maxHp || 1);
            const curHp = Math.max(0, Math.min(maxHp, mon.hp ?? maxHp));
            const pct = Math.round((curHp / maxHp) * 100);
            const hpClass = pct <= 20 ? 'is-low' : pct <= 50 ? 'is-mid' : '';
            return `
              <button type="button" class="pkm-party-card ${isLead ? 'is-lead' : ''} ${curHp <= 0 ? 'is-fainted' : ''}" data-wi-lead="${idx}" title="Set ${escHtml(mon.name)} as Party Lead">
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
            speciesId: cv.dataset.miniSid || 'lugia',
            type: cv.dataset.miniType,
            color: cv.dataset.miniCol,
            isShiny: cv.dataset.miniShiny === '1',
          });
        });
      }
    }

    // 2. 3-Tier SoulSilver VS Trainer Cut-In Banner & Scout Roster
    if (trialSwitchEl) {
      trialSwitchEl.hidden = !quests.whirlSanctumCleared;
    }
    const effectiveTrial: WhirlTrialTier = quests.whirlSanctumCleared ? activeTrialTier : 'whirl';
    trialTierBtns.forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-wi-trial') === effectiveTrial);
    });

    if (vsPortraitEl) {
      if (effectiveTrial === 'whirl') renderLugiaPortrait(vsPortraitEl, 1);
      else if (effectiveTrial === 'abyss') renderKyogrePortrait(vsPortraitEl, 1);
      else renderKuraPortrait(vsPortraitEl, 0);
    }

    const leadLv = Math.max(20, gs.party[0]?.level || 24);
    const activeTrainer =
      effectiveTrial === 'abyss'
        ? buildWhirlAbyssTrainer(leadLv + 2)
        : effectiveTrial === 'kimono'
          ? buildWhirlKimonoTrainer(leadLv)
          : buildWhirlSanctumTrainer(leadLv);

    if (bossTitleEl) {
      bossTitleEl.textContent =
        effectiveTrial === 'abyss'
          ? 'VS ABYSSAL SOVEREIGNS · GYARADOS · LUGIA · KYOGRE'
          : effectiveTrial === 'kimono'
            ? 'VS ECRUTEAK KIMONO · ELDER KURA 3V3'
            : 'VS SILVER SANCTUM · GUARDIAN LUGIA 2V2';
    }
    if (bossNameEl) {
      bossNameEl.textContent =
        effectiveTrial === 'abyss'
          ? 'WHIRL TRENCH 3V3 ★'
          : effectiveTrial === 'kimono'
            ? 'ELDER KURA & LUGIA 3V3'
            : 'GUARDIAN LUGIA 2V2';
    }

    if (bossRosterEl) {
      bossRosterEl.innerHTML = activeTrainer.team
        .map((mon) => {
          const secondPill =
            mon.critterId === 'lugia'
              ? '<span class="pkm-type pkm-type--flying">FLYING</span>'
              : mon.critterId === 'gyarados'
                ? '<span class="pkm-type pkm-type--flying">FLYING</span>'
                : mon.critterId === 'empoleon'
                  ? '<span class="pkm-type pkm-type--steel">STEEL</span>'
                  : '';
          const mainTypeClass = mon.type.toLowerCase();
          const moveHtml = (mon.moves || [])
            .slice(0, 3)
            .map((m) => `<span class="wi-move-tag">${escHtml(m.replace(/_/g, ' ').toUpperCase())}</span>`)
            .join('');
          return `
            <div class="wi-scout-card">
              <canvas width="32" height="32" data-scout-sid="${escHtml(mon.critterId || 'lugia')}" data-scout-type="${escHtml(mon.type)}" style="width:28px;height:28px;image-rendering:pixelated;flex-shrink:0;"></canvas>
              <div class="wi-scout-meta">
                <span class="wi-scout-name">${escHtml(mon.name)} <span style="font-family:var(--font-mono,monospace);color:#475569;">Lv.${mon.level}</span></span>
                <div style="display:flex;gap:3px;flex-wrap:wrap;">
                  <span class="pkm-type pkm-type--${escHtml(mainTypeClass)}">${escHtml(mon.type.toUpperCase())}</span>
                  ${secondPill}
                </div>
                <div style="display:flex;gap:3px;flex-wrap:wrap;margin-top:2px;">
                  ${moveHtml}
                </div>
              </div>
            </div>
          `;
        })
        .join('');
      bossRosterEl.querySelectorAll<HTMLCanvasElement>('[data-scout-sid]').forEach((cv) => {
        renderPokemonMiniSprite(cv, {
          speciesId: cv.dataset.scoutSid || 'lugia',
          type: cv.dataset.scoutType || 'Water',
        });
      });
    }

    if (questDescEl) {
      questDescEl.innerHTML =
        effectiveTrial === 'abyss'
          ? '<strong>Abyssal Sovereigns 3v3:</strong> Challenge Gyarados, Lugia &amp; Kyogre for +₽680, +18 BP &amp; Heart Scale — clearing unlocks Wild Kyogre Summon!'
          : quests.whirlSanctumCleared
            ? '<strong>Silver Tide Crest Awakened!</strong> Rematch Kimono Elder Kura (+14 BP), challenge Abyssal Sovereigns (+18 BP), or summon Wild Lugia directly!'
            : 'Defeat Guardian Lugia &amp; Gyarados for Key Item Silver Tide Crest, +1 Star Piece &amp; +12 BP — unlocking Kimono Elder Kura 3v3, Abyssal 3v3 &amp; Wild Lugia!';
    }
    if (battleBtn) {
      battleBtn.textContent =
        effectiveTrial === 'abyss'
          ? 'CHALLENGE ABYSSAL 3V3 (+18 BP)'
          : effectiveTrial === 'kimono'
            ? 'CHALLENGE ELDER KURA 3V3 (+14 BP)'
            : quests.whirlSanctumCleared
              ? 'REMATCH WHIRL 2V2'
              : 'CHALLENGE WHIRL SANCTUM 2V2';
    }
    if (summonLugiaBtn) {
      summonLugiaBtn.disabled = !quests.whirlSanctumCleared;
      summonLugiaBtn.textContent = quests.whirlSanctumCleared
        ? 'SUMMON WILD LUGIA'
        : 'SUMMON LUGIA (WIN TRIAL FIRST)';
    }
    if (summonKyogreBtn) {
      summonKyogreBtn.disabled = !wiState.abyssCleared;
      summonKyogreBtn.textContent = wiState.abyssCleared
        ? 'SUMMON WILD KYOGRE'
        : 'SUMMON KYOGRE (WIN ABYSS ★)';
    }

    // 3. Lugia 5-Heart Bond Bar & Tide Pearl Gift
    if (lugiaHeartsEl) {
      lugiaHeartsEl.textContent = `${'♥'.repeat(wiState.lugiaBond)}${'○'.repeat(5 - wiState.lugiaBond)}`;
    }
    if (lugiaNextEl) {
      lugiaNextEl.textContent =
        wiState.lugiaBond < 3
          ? 'LV.3: WATER STONE'
          : wiState.lugiaBond < 5
            ? 'LV.5: STAR PIECE'
            : 'MAX BOND ★';
      lugiaNextEl.classList.toggle('is-owned', wiState.lugiaBond >= 5);
    }
    if (lugiaStatusEl) {
      lugiaStatusEl.textContent = lugiaDoneToday
        ? 'Guardian Lugia glides peacefully today! Click anytime to heal Party 100%.'
        : 'Offer a Silver Feather daily for +₽160, Lead Bond +6, Lugia ♥ +1 & Tide Pearl Gifts!';
    }
    if (lugiaBtn) {
      lugiaBtn.textContent = lugiaDoneToday ? 'HONOR LUGIA (+HEAL)' : 'OFFER SILVER FEATHER (+₽160)';
    }
    if (lugiaGiftBtn) {
      lugiaGiftBtn.disabled = wiState.lugiaBond < 1 || lugiaGiftClaimed;
      lugiaGiftBtn.textContent =
        wiState.lugiaBond < 1
          ? 'GIFT (OFFER FIRST)'
          : lugiaGiftClaimed
            ? 'TIDE GIFT CLAIMED ✓'
            : 'TIDE PEARL GIFT';
    }

    // 4. Tidal Bell Wave Calibration & Cavern Echo Scanner
    if (tideTodayEl) {
      tideTodayEl.textContent = `${Math.min(WHIRL_DAILY_TIDE_LIMIT, wiState.tidesCalmedToday)}/${WHIRL_DAILY_TIDE_LIMIT}`;
    }
    if (tideTotalEl) tideTotalEl.textContent = String(wiState.tidesCalmedTotal);
    if (tideStreakEl) tideStreakEl.textContent = `${wiState.tideStreak}×`;
    if (tideStepEl) tideStepEl.textContent = `${chimeCount}/${tierSpec.chimesRequired}`;
    if (tierDescEl) tierDescEl.textContent = `${tierSpec.name} · ${tierSpec.desc}`;
    tierBtns.forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-wi-tier') === activeTier);
    });
    if (strikeBtn) {
      strikeBtn.textContent = tideRunning
        ? `RING TIDAL BELL (${chimeCount + 1}/${tierSpec.chimesRequired}) [SPACE]`
        : 'START WAVE [SPACE]';
    }

    if (echoCountEl) {
      echoCountEl.textContent = `${wiState.echoesEncounteredTotal} ECHOES MET`;
      echoCountEl.classList.toggle('is-owned', wiState.echoesEncounteredTotal > 0);
    }
    if (echoBodyEl) {
      const pendingSpec = wiState.pendingEchoSpeciesId
        ? WHIRL_CAVERN_ENCOUNTERS.find((e) => e.id === wiState.pendingEchoSpeciesId)
        : undefined;
      if (pendingSpec) {
        const secondBadge = pendingSpec.secondaryType
          ? `<span class="pkm-type pkm-type--${escHtml(pendingSpec.secondaryType.toLowerCase())}">${escHtml(pendingSpec.secondaryType.toUpperCase())}</span>`
          : '';
        echoBodyEl.innerHTML = `
          <div class="wi-echo-encounter">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
              <canvas width="36" height="36" data-echo-sid="${escHtml(pendingSpec.id)}" data-echo-type="${escHtml(pendingSpec.type)}" style="width:32px;height:32px;image-rendering:pixelated;flex-shrink:0;"></canvas>
              <div style="min-width:0;">
                <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                  <strong style="font-size:0.75rem;color:#0c4a6e;">${escHtml(pendingSpec.name)}</strong>
                  <span class="pkm-type pkm-type--${escHtml(pendingSpec.type.toLowerCase())}">${escHtml(pendingSpec.type.toUpperCase())}</span>
                  ${secondBadge}
                  <span class="pkm-stock-pill is-owned">${pendingSpec.rarity.toUpperCase()}</span>
                </div>
                <p class="wi-mono-note" style="margin:2px 0 0;color:#475569;">${escHtml(pendingSpec.blurb)}</p>
              </div>
            </div>
            <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--blue" data-wi-battle-echo="1">
              BATTLE ECHO
            </button>
          </div>
        `;
        const cv = echoBodyEl.querySelector<HTMLCanvasElement>('[data-echo-sid]');
        if (cv) {
          renderPokemonMiniSprite(cv, {
            speciesId: pendingSpec.id,
            type: pendingSpec.type,
          });
        }
      } else {
        const scanUsedToday = wiState.echoScanDate === todayKey;
        echoBodyEl.innerHTML = `
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
            <span class="wi-mono-note" style="flex:1;min-width:190px;color:#334155;">
              ${scanUsedToday
                ? 'Daily Echo Scan used! Score 2+ Gold strikes on Calm/Gale or clear Abyssal Maelstrom to draw another rare Sea Pokémon!'
                : 'Sonar-scan the lower Whirl Basin to summon Gyarados, Samurott, Empoleon, Urshifu, Latios, or Kyogre!'}
            </span>
            <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--blue" data-wi-scan-echo="1" ${scanUsedToday ? 'disabled' : ''}>
              ${scanUsedToday ? 'SCAN USED TODAY' : 'SCAN CAVERN ECHO'}
            </button>
          </div>
        `;
      }
    }

    // 5. Currents Tab: Ocean Current Buffs, 4-Chapter Lore, 4/4 Expeditions
    if (buffActiveBadgeEl) {
      const labels: string[] = [];
      if (hasSpeedBuff) labels.push('TAILWIND');
      if (hasXpBuff) labels.push('+35% XP');
      if (hasShinyBuff) labels.push('SHINY★');
      buffActiveBadgeEl.textContent = labels.length > 0 ? labels.join(' · ') : 'NO ACTIVE BUFF';
      buffActiveBadgeEl.classList.toggle('is-owned', labels.length > 0);
    }
    if (buffBadgeEl) {
      buffBadgeEl.textContent = currentDoneToday ? 'ATTUNED TODAY ✓' : 'READY TO ATTUNE';
      buffBadgeEl.classList.toggle('is-owned', currentDoneToday);
    }
    if (currentBuffsGridEl) {
      currentBuffsGridEl.innerHTML = WHIRL_CURRENT_BUFFS.map((b) => {
        const isCurrent = currentDoneToday && wiState.lastCurrentBuffId === b.id;
        return `
          <div class="wi-current-card ${isCurrent ? 'is-active' : ''}">
            <div>
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px;">
                <span class="pkm-item-icon-box" style="width:24px;height:24px;background:#e0f2fe;flex-shrink:0;">
                  <canvas width="24" height="24" data-item-icon="${escHtml(b.iconKey)}" style="width:18px;height:18px;image-rendering:pixelated;"></canvas>
                </span>
                <strong style="font-size:0.68rem;color:#0c4a6e;">${escHtml(b.title)}</strong>
              </div>
              <div class="pkm-stock-pill ${isCurrent ? 'is-owned' : ''}" style="margin-bottom:4px;">${escHtml(b.badgeLabel)}</div>
              <p class="wi-mono-note" style="margin:0;color:#475569;">${escHtml(b.desc)}</p>
            </div>
            <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--blue" data-wi-attune="${escHtml(b.id)}" ${currentDoneToday ? 'disabled' : ''}>
              ${isCurrent ? 'ACTIVE TODAY ✓' : 'RIDE CURRENT (+₽120)'}
            </button>
          </div>
        `;
      }).join('');
      hydrateItemIcons(currentBuffsGridEl);
    }

    if (loreTabsEl) {
      loreTabsEl.innerHTML = WHIRL_LORE_CHAPTERS.map((ch, idx) => {
        const active = ch.id === activeLoreId;
        return `
          <button type="button" class="pkm-filter-btn ${active ? 'is-active' : ''}" data-wi-lore="${escHtml(ch.id)}">
            CH.${idx + 1}
          </button>
        `;
      }).join('');
    }
    if (loreCardEl) {
      const ch = WHIRL_LORE_CHAPTERS.find((l) => l.id === activeLoreId) || WHIRL_LORE_CHAPTERS[0];
      loreCardEl.innerHTML = `
        <span class="pkm-item-icon-box" style="width:32px;height:32px;background:#fff;flex-shrink:0;" aria-hidden="true">
          <canvas width="24" height="24" data-item-icon="${escHtml(ch.iconKey)}" style="width:22px;height:22px;image-rendering:pixelated;"></canvas>
        </span>
        <div style="min-width:0;flex:1;">
          <div style="font-family:var(--font-mono,monospace);font-size:0.58rem;font-weight:900;color:#0369a1;letter-spacing:0.05em;">
            ${escHtml(ch.kicker)}
          </div>
          <div style="font-size:0.78rem;font-weight:900;color:#0c4a6e;margin:1px 0 3px;">
            ${escHtml(ch.title)}
          </div>
          <p class="wi-mono-note" style="margin:0 0 4px;color:#075985;"><em>${escHtml(ch.quote)}</em></p>
          <p class="wi-mono-note" style="margin:0;color:#475569;">${escHtml(ch.body)}</p>
        </div>
      `;
      hydrateItemIcons(loreCardEl);
    }

    if (expeditionBadgeEl) {
      const visCount = WHIRL_EXPEDITION_DESTS.filter((d) => wiState.expeditionsVisited.includes(d.id)).length;
      expeditionBadgeEl.textContent = `${visCount}/${WHIRL_EXPEDITION_DESTS.length} EXPLORED`;
      expeditionBadgeEl.classList.toggle('is-owned', visCount >= WHIRL_EXPEDITION_DESTS.length);
    }
    if (expeditionGridEl) {
      expeditionGridEl.innerHTML = WHIRL_EXPEDITION_DESTS.map((d) => {
        const visited = wiState.expeditionsVisited.includes(d.id);
        return `
          <div class="wi-expedition-card ${visited ? 'is-visited' : ''}">
            <div style="min-width:0;">
              <div style="font-size:0.7rem;font-weight:800;color:#0c4a6e;">${escHtml(d.name)}</div>
              <div class="wi-mono-note" style="color:#64748b;">${escHtml(d.coordsLabel)} · ${visited ? 'VISITED ✓' : 'UNVISITED'}</div>
            </div>
            <button type="button" class="pkm-btn pkm-btn--sm ${escHtml(d.btnClass)}" data-wi-expedition="${escHtml(d.id)}">
              SURF
            </button>
          </div>
        `;
      }).join('');
    }

    // 6. Relics Tab: Sea-Cave Counter & Tidal Pearl Exchange Altar (.pkm-shop-row)
    if (discountPillEl) {
      discountPillEl.textContent = `${rank.discountPct}% VOYAGER DISCOUNT`;
      discountPillEl.classList.toggle('is-owned', rank.discountPct > 0);
    }
    if (shopListEl) {
      const mult = Math.max(0.75, 1 - rank.discountPct / 100);
      shopListEl.innerHTML = WHIRL_ISLES_SHOP.map((item) => {
        const finalCost = Math.max(1, Math.round(item.baseCost * mult));
        const costLabel = item.currency === 'money' ? `₽${finalCost}` : `${finalCost} BP`;
        const canAfford =
          item.currency === 'money' ? gs.pokedollars >= finalCost : (gs.bp || 0) >= finalCost;
        const ownedQty = gs.bag[item.bagKey] || 0;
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
                  <span class="pkm-stock-pill">BAG: ${ownedQty}</span>
                </div>
                <p class="pkm-shop-row__desc">${escHtml(item.desc)}</p>
              </div>
            </div>
            <div class="pkm-shop-row__actions">
              <button type="button" class="pkm-btn pkm-btn--sm ${item.currency === 'money' ? 'pkm-btn--gold' : 'pkm-btn--blue'}" data-wi-buy="${escHtml(item.id)}" ${canAfford ? '' : 'disabled'}>
                BUY
              </button>
            </div>
          </article>
        `;
      }).join('');
      hydrateItemIcons(shopListEl);
    }

    if (exchangePillEl) {
      exchangePillEl.textContent = `${wiState.exchangesTotal} EXCHANGED`;
      exchangePillEl.classList.toggle('is-owned', wiState.exchangesTotal > 0);
    }
    if (exchangeListEl) {
      exchangeListEl.innerHTML = WHIRL_PEARL_EXCHANGES.map((rec) => {
        const hasAll = rec.inputs.every((inp) => (gs.bag[inp.bagKey] || 0) >= inp.qty);
        const inpBadges = rec.inputs
          .map((inp) => {
            const have = gs.bag[inp.bagKey] || 0;
            return `<span class="pkm-stock-pill ${have >= inp.qty ? 'is-owned' : ''}">${escHtml(inp.name)} ${have}/${inp.qty}</span>`;
          })
          .join('');
        const iconKey = rec.outputs[0]?.iconKey || 'water_stone';
        return `
          <article class="pkm-shop-row">
            <div class="pkm-shop-row__left">
              <div class="pkm-item-icon-box" style="background:#fff;">
                <canvas width="24" height="24" data-item-icon="${escHtml(iconKey)}" style="width:20px;height:20px;image-rendering:pixelated;"></canvas>
              </div>
              <div class="pkm-shop-row__info">
                <div class="pkm-shop-row__head">
                  <span class="pkm-shop-row__name">${escHtml(rec.name)}</span>
                  ${inpBadges}
                </div>
                <p class="pkm-shop-row__desc">${escHtml(rec.desc)}</p>
              </div>
            </div>
            <div class="pkm-shop-row__actions">
              <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--teal" data-wi-exchange="${escHtml(rec.id)}" ${hasAll ? '' : 'disabled'}>
                OFFER
              </button>
            </div>
          </article>
        `;
      }).join('');
      hydrateItemIcons(exchangeListEl);
    }

    // 7. Voyager Chronicle License Card, 3/3 Stamps & 10 Milestones
    if (rankTitleEl) {
      rankTitleEl.textContent = rank.title.toUpperCase();
      rankTitleEl.style.background = rank.badgeColor;
    }
    if (rankDiscountNoteEl) {
      rankDiscountNoteEl.textContent = `${rank.discountPct}% COUNTER DISCOUNT`;
    }
    if (rankPtsEl) {
      rankPtsEl.textContent = `${rank.points} / ${rank.nextPoints} PTS`;
    }
    if (rankFillEl) {
      const pct = Math.min(100, Math.round((rank.points / Math.max(1, rank.nextPoints)) * 100));
      rankFillEl.style.width = `${pct}%`;
    }
    if (statTidesEl) statTidesEl.textContent = String(wiState.tidesCalmedTotal);
    if (statStreakEl) statStreakEl.textContent = `${wiState.bestTideStreak}×`;
    if (statPerfectEl) statPerfectEl.textContent = String(wiState.perfectTidesTotal);
    if (statWinsEl) statWinsEl.textContent = String(wiState.sanctumWins);
    if (statBondEl) statBondEl.textContent = `${wiState.lugiaBond}/5`;
    if (statEchoesEl) statEchoesEl.textContent = `${wiState.echoesEncounteredTotal} / ${wiState.exchangesTotal}`;

    if (dailyStampsEl) {
      const stamps = [
        { label: 'Ocean Blessing', done: wiState.dailyTasksToday.blessing },
        { label: 'Tidal Bell', done: wiState.dailyTasksToday.tide },
        { label: 'Sanctum Trial', done: wiState.dailyTasksToday.trial },
      ];
      dailyStampsEl.innerHTML = stamps
        .map(
          (s) =>
            `<span class="wi-stamp-pill ${s.done ? 'is-done' : ''}">${s.done ? '✓' : '○'} ${escHtml(s.label)}</span>`
        )
        .join('');
    }
    if (claimStampBtn) {
      const doneCount =
        (wiState.dailyTasksToday.blessing ? 1 : 0) +
        (wiState.dailyTasksToday.tide ? 1 : 0) +
        (wiState.dailyTasksToday.trial ? 1 : 0);
      claimStampBtn.textContent = wiState.dailyStampClaimed
        ? 'STAMP CLAIMED TODAY ✓'
        : `CLAIM ${doneCount}/3 STAMP (+₽300, +5 BP)`;
      claimStampBtn.disabled = wiState.dailyStampClaimed;
    }
    if (milestonesEl) {
      const allExpeditions = WHIRL_EXPEDITION_DESTS.every((d) =>
        wiState.expeditionsVisited.includes(d.id)
      );
      const items = [
        { label: 'Whirl Sanctum 2v2 Cleared', done: quests.whirlSanctumCleared },
        { label: 'Elder Kura 3v3 Defeated', done: wiState.sanctumWins >= 2 },
        { label: 'Abyssal Sovereigns 3v3 ★', done: wiState.abyssCleared },
        { label: 'Lugia Bond Lv.3+', done: wiState.lugiaBond >= 3 },
        { label: 'Lugia Max Bond Lv.5', done: wiState.lugiaBond >= 5 },
        { label: 'First Tidal Wave Calmed', done: wiState.tidesCalmedTotal >= 1 },
        { label: 'Gold Harmony Tide Clear', done: wiState.perfectTidesTotal >= 1 },
        { label: 'Cavern Echo Encountered', done: wiState.echoesEncounteredTotal >= 1 },
        { label: 'Pearl Altar Exchanged', done: wiState.exchangesTotal >= 1 },
        { label: '4/4 West Sea Expeditions', done: allExpeditions },
      ];
      milestonesEl.innerHTML = items
        .map(
          (m) => `
            <div class="wi-milestone ${m.done ? 'is-done' : ''}">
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
      const t = (btn.getAttribute('data-wi-tab') || 'sanctum') as WhirlTab;
      sfx.blip();
      switchTab(t);
    });
  });

  chipSealBtn?.addEventListener('click', () => {
    sfx.blip();
    switchTab('sanctum', 'kimono-kura');
  });
  chipRankBtn?.addEventListener('click', () => {
    sfx.blip();
    switchTab('chronicle', 'voyager-ledger');
  });

  trialTierBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTier = btn.getAttribute('data-wi-trial') as WhirlTrialTier;
      if (nextTier === 'whirl' || nextTier === 'kimono' || nextTier === 'abyss') {
        activeTrialTier = nextTier;
        sfx.blip();
        renderState();
      }
    });
  });

  // Tidal Bell Wave Calibration Action
  const handleTideStrike = () => {
    const tierSpec = WHIRL_TIDE_TIERS.find((t) => t.id === activeTier) || WHIRL_TIDE_TIERS[0];
    if (!tideRunning) {
      sfx.blip();
      tideRunning = true;
      chimeCount = 0;
      perfectHits = 0;
      if (tidePromptEl) {
        tidePromptEl.textContent = 'Strike the Tidal Bell [SPACE] inside the blue/gold center zone!';
      }
      renderState();
      return;
    }

    const pos = tideStage ? tideStage.getWavePos() : 0.5;
    const evalRes = evaluateTidalStrike(pos, activeTier);
    if (!evalRes.hit) {
      sfx.bump();
      resetTidalStreak();
      resetTideRound(activeTier);
      tideStage?.triggerStrikeFx('WHIRLPOOL MISS!', '#fb7185', false);
      if (tidePromptEl) {
        tidePromptEl.textContent = 'Wave surged off-beat! Press START WAVE [SPACE] to recalibrate the Tidal Bell.';
      }
      setDialogue('Tidal Bell Altar', 'The silver wave drifted out of phase—press START WAVE to try again!');
      renderState();
      return;
    }

    chimeCount += 1;
    if (evalRes.perfect) perfectHits += 1;
    sfx.select();
    tideStage?.triggerStrikeFx(
      evalRes.perfect ? 'GOLD HARMONY ★' : 'SILVER CHIME!',
      evalRes.perfect ? '#fde047' : '#7dd3fc',
      evalRes.perfect
    );

    if (chimeCount >= tierSpec.chimesRequired) {
      const res = recordTidalCalmWin(activeTier, perfectHits);
      resetTideRound(activeTier);
      if (tidePromptEl) tidePromptEl.textContent = res.message;
      setDialogue('Tidal Bell Altar', res.message);
      triggerWhirlIslesPulse(
        res.perfectMastery ? 'GOLD HARMONY ★' : 'TIDAL BELL CALMED!',
        '#fde047',
        'bell',
        'tidal-bell-altar'
      );
    } else if (tidePromptEl) {
      tidePromptEl.textContent = `${evalRes.perfect ? 'Gold' : 'Silver'} strike (${chimeCount}/${tierSpec.chimesRequired})! Keep timing the wave!`;
    }
    renderState();
  };

  strikeBtn?.addEventListener('click', handleTideStrike);

  tierBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tid = btn.getAttribute('data-wi-tier') as WhirlTideTierId;
      if (tid) {
        sfx.blip();
        resetTideRound(tid);
        if (tidePromptEl) {
          tidePromptEl.textContent = 'Press START WAVE [SPACE], then chime all 3 surges inside the center band!';
        }
        renderState();
      }
    });
  });

  const onKeyDown = (ev: KeyboardEvent) => {
    if (activeTab !== 'tides') return;
    const el = ev.target as HTMLElement | null;
    if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT')) {
      return;
    }
    if (ev.code === 'Space' || ev.key === ' ' || ev.key === 'Enter') {
      ev.preventDefault();
      handleTideStrike();
    }
  };
  window.addEventListener('keydown', onKeyDown);

  const onRootClick = (ev: Event) => {
    const target = ev.target as HTMLElement | null;

    const leadBtn = target?.closest<HTMLButtonElement>('[data-wi-lead]');
    if (leadBtn) {
      const idx = Number(leadBtn.getAttribute('data-wi-lead'));
      if (!Number.isNaN(idx)) {
        sfx.select();
        gameStore.setLeadPartyMember(idx);
        const leadName = gameStore.getState().party[0]?.name || 'Lead Pokémon';
        setDialogue('Elder Kura', `${leadName} stepped forward as Party Lead!`);
      }
      return;
    }

    const scanBtn = target?.closest<HTMLButtonElement>('[data-wi-scan-echo]');
    if (scanBtn) {
      const res = scanWhirlCavernEcho();
      setHighlightedWhirlIslesStation('tidal-bell-altar');
      if (res.ok && res.encounter) {
        triggerWhirlIslesPulse(`${res.encounter.name.toUpperCase()}!`, '#38bdf8', 'tide', 'tidal-bell-altar');
      }
      setDialogue('Tidal Bell Altar', res.message);
      renderState();
      return;
    }

    const echoBattleBtn = target?.closest<HTMLButtonElement>('[data-wi-battle-echo]');
    if (echoBattleBtn) {
      const wiState = loadWhirlIslesState();
      const leadLv = Math.max(20, gameStore.getState().party[0]?.level || 24);
      const detail = buildWhirlCavernEncounterDetail(
        wiState.pendingEchoSpeciesId || 'gyarados',
        leadLv,
        wiState.pendingEchoFromMaelstrom
      );
      consumePendingWhirlEncounter();
      sfx.encounter();
      triggerWhirlIslesPulse('CAVERN ECHO!', '#38bdf8', 'abyss', 'guardian-kyogre');
      setDialogue(
        'Kyogre',
        `Wild ${detail.forcedSpecies.name} Lv.${detail.forcedLevel} surged up from the Whirl Cavern depths!`
      );
      window.dispatchEvent(new CustomEvent('town:wild-encounter', { detail }));
      renderState();
      return;
    }

    const attuneBtn = target?.closest<HTMLButtonElement>('[data-wi-attune]');
    if (attuneBtn) {
      const buffId = attuneBtn.getAttribute('data-wi-attune') as WhirlCurrentBuffId;
      if (buffId) {
        const res = attuneOceanCurrent(buffId);
        setHighlightedWhirlIslesStation('abyss-dive-chart');
        if (res.ok) {
          triggerWhirlIslesPulse('CURRENT ATTUNED!', '#38bdf8', 'tide', 'abyss-dive-chart');
        }
        setDialogue('Deep-Sea Abyss Chart', res.message);
        renderState();
      }
      return;
    }

    const loreBtn = target?.closest<HTMLButtonElement>('[data-wi-lore]');
    if (loreBtn) {
      const lid = loreBtn.getAttribute('data-wi-lore');
      if (lid) {
        sfx.blip();
        activeLoreId = lid;
        renderState();
      }
      return;
    }

    const expBtn = target?.closest<HTMLButtonElement>('[data-wi-expedition]');
    if (expBtn) {
      const did = expBtn.getAttribute('data-wi-expedition');
      const dest = WHIRL_EXPEDITION_DESTS.find((d) => d.id === did);
      if (dest) {
        warpToWestSeaOverworld(dest.x, dest.y, dest.id);
      }
      return;
    }

    const buyBtn = target?.closest<HTMLButtonElement>('[data-wi-buy]');
    if (buyBtn) {
      const itemId = buyBtn.getAttribute('data-wi-buy');
      if (itemId) {
        const res = buyWhirlIslesItem(itemId, currentDiscountPct);
        setHighlightedWhirlIslesStation('sea-relic-counter');
        if (res.ok) triggerWhirlIslesPulse('SUPPLY PACKED!', '#7dd3fc', 'tide', 'sea-relic-counter');
        setDialogue('Sea-Cave Counter', res.message);
        renderState();
      }
      return;
    }

    const exBtn = target?.closest<HTMLButtonElement>('[data-wi-exchange]');
    if (exBtn) {
      const rid = exBtn.getAttribute('data-wi-exchange');
      if (rid) {
        const res = exchangeWhirlRelic(rid);
        setHighlightedWhirlIslesStation('sea-relic-counter');
        if (res.ok) triggerWhirlIslesPulse('PEARL EXCHANGED!', '#fde047', 'bell', 'sea-relic-counter');
        setDialogue('Tidal Pearl Altar', res.message);
        renderState();
      }
      return;
    }

    const walkBtn = target?.closest<HTMLButtonElement>('[data-wi-walk]');
    if (walkBtn) {
      const propId = walkBtn.getAttribute('data-wi-walk');
      if (propId === 'exit') {
        window.location.href = '/';
        return;
      }
      if (propId) {
        sfx.blip();
        setHighlightedWhirlIslesStation(propId);
        const labelBtn = document.querySelector<HTMLButtonElement>(`.town-label[data-id="${propId}"]`);
        labelBtn?.click();
      }
    }
  };
  root.addEventListener('click', onRootClick);

  healBtn?.addEventListener('click', () => {
    const res = useTidalSpringPool();
    setHighlightedWhirlIslesStation('tidal-spring-pool');
    triggerWhirlIslesPulse('SPRING HEAL!', '#7dd3fc', 'spring', 'tidal-spring-pool');
    setDialogue('Silver Tide-Spring', res.message);
    renderState();
  });

  battleBtn?.addEventListener('click', () => {
    const gs = gameStore.getState();
    const quests = loadWorldSideQuests();
    const leadLv = Math.max(20, gs.party[0]?.level || 24);
    const effectiveTrial: WhirlTrialTier = quests.whirlSanctumCleared ? activeTrialTier : 'whirl';
    const trainer =
      effectiveTrial === 'abyss'
        ? buildWhirlAbyssTrainer(leadLv + 2)
        : effectiveTrial === 'kimono'
          ? buildWhirlKimonoTrainer(leadLv)
          : buildWhirlSanctumTrainer(leadLv);
    sfx.select();
    const focusStation =
      effectiveTrial === 'abyss'
        ? 'guardian-kyogre'
        : effectiveTrial === 'kimono'
          ? 'kimono-kura'
          : 'sanctum-lugia';
    setHighlightedWhirlIslesStation(focusStation);
    triggerWhirlIslesPulse('SANCTUM TRIAL!', '#fde047', 'battle', focusStation);
    window.dispatchEvent(new CustomEvent('town:trainer-battle', { detail: { trainer } }));
  });

  const summonSeaBoss = (species: 'lugia' | 'kyogre') => {
    const quests = loadWorldSideQuests();
    const wiState = loadWhirlIslesState();
    if (species === 'kyogre') {
      if (!wiState.abyssCleared) return;
    } else if (!quests.whirlSanctumCleared) {
      return;
    }
    markWhirlDailyTask('trial');
    sfx.catchSuccess();
    const label = species === 'lugia' ? 'Lugia' : 'Kyogre';
    const propId = species === 'lugia' ? 'sanctum-lugia' : 'guardian-kyogre';
    setHighlightedWhirlIslesStation(propId);
    triggerWhirlIslesPulse(
      `${label.toUpperCase()} SURGES!`,
      species === 'lugia' ? '#e0f2fe' : '#38bdf8',
      species === 'lugia' ? 'bell' : 'abyss',
      propId
    );
    setDialogue(label, `The Silver Wing Tidal Bell echoes—Wild ${label} descends inside Whirl Islands Cavern!`);
    window.dispatchEvent(
      new CustomEvent('town:wild-encounter', {
        detail: {
          habitat: 'static',
          forcedSpecies: species,
          zoneName: species === 'kyogre' ? 'Whirl Abyssal Trench' : 'Whirl Islands Cavern',
          zoneIcon: '🌀',
        },
      })
    );
    renderState();
  };

  summonLugiaBtn?.addEventListener('click', () => summonSeaBoss('lugia'));
  summonKyogreBtn?.addEventListener('click', () => summonSeaBoss('kyogre'));

  lugiaBtn?.addEventListener('click', () => {
    const res = offerToWhirlLugia();
    setHighlightedWhirlIslesStation('sanctum-lugia');
    triggerWhirlIslesPulse('SILVER WING ♥', '#fb7185', 'heart', 'sanctum-lugia');
    setDialogue('Lugia', res.message);
    renderState();
  });

  lugiaGiftBtn?.addEventListener('click', () => {
    const res = claimLugiaTidePearlGift();
    setHighlightedWhirlIslesStation('sanctum-lugia');
    if (res.ok) {
      triggerWhirlIslesPulse('TIDE GIFT!', '#7dd3fc', 'tide', 'sanctum-lugia');
    }
    setDialogue('Lugia', res.message);
    renderState();
  });

  claimStampBtn?.addEventListener('click', () => {
    const res = claimWhirlDailyStamp();
    setHighlightedWhirlIslesStation('voyager-ledger');
    if (res.ok) {
      triggerWhirlIslesPulse('3/3 STAMP BONUS!', '#fde047', 'bell', 'voyager-ledger');
    }
    setDialogue('Voyager Chronicle', res.message);
    renderState();
  });

  const onSideQuestUpdate = () => renderState();
  const onFocusSection = (ev: Event) => {
    const detail = (
      ev as CustomEvent<{ tab?: WhirlTab; station?: string; propId?: string; speaker?: string; message?: string }>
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
    if (detail.trainerId === WHIRL_SANCTUM_TRAINER_ID) {
      const res = recordWhirlIslesWin('whirl');
      sfx.catchSuccess();
      triggerWhirlIslesPulse('SILVER CREST ★', '#fde047', 'bell', 'tidal-bell-altar');
      setDialogue('Lugia', res.message);
      renderState();
    } else if (detail.trainerId === WHIRL_KIMONO_TRAINER_ID) {
      const res = recordWhirlIslesWin('kimono');
      sfx.catchSuccess();
      triggerWhirlIslesPulse('+14 BP KIMONO!', '#7dd3fc', 'battle', 'kimono-kura');
      setDialogue('Elder Kura', res.message);
      renderState();
    } else if (detail.trainerId === WHIRL_ABYSS_TRAINER_ID) {
      const res = recordWhirlIslesWin('abyss');
      sfx.catchSuccess();
      triggerWhirlIslesPulse('ABYSS CONQUERED!', '#38bdf8', 'abyss', 'guardian-kyogre');
      setDialogue('Kyogre', res.message);
      renderState();
    }
  };

  const unsubStore = gameStore.subscribe((st) => renderState(st));
  window.addEventListener('town:side-quest-updated', onSideQuestUpdate);
  window.addEventListener('town:whirl-isles-updated', onSideQuestUpdate);
  window.addEventListener('town:whirl-isles-action', onFocusSection);
  window.addEventListener('town:trainer-battle-ended', onBattleEnded);

  switchTab('sanctum');
  renderState();

  return () => {
    tideStage?.destroy();
    window.removeEventListener('keydown', onKeyDown);
    root.removeEventListener('click', onRootClick);
    unsubStore();
    window.removeEventListener('town:side-quest-updated', onSideQuestUpdate);
    window.removeEventListener('town:whirl-isles-updated', onSideQuestUpdate);
    window.removeEventListener('town:whirl-isles-action', onFocusSection);
    window.removeEventListener('town:trainer-battle-ended', onBattleEnded);
  };
}
