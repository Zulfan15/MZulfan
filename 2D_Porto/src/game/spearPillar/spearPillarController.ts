import { gameStore, type GameState } from '../store';
import { sfx } from '../sfx';
import { renderPokemonItemIcon } from '../pokemonItemIcons';
import { renderPokemonMiniSprite } from '../pokemonSpriteHelper';
import { claimEastCoronetToriiBlessing, loadWorldSideQuests } from '../worldSideQuests';
import {
  applyOrbDialStep,
  attuneCosmicResonance,
  buildSpearCreationTrainer,
  buildSpearCynthiaTrainer,
  buildSpearOriginTrainer,
  buildSummitRiftEncounterDetail,
  buySpearPillarItem,
  claimCreationDuoShardGift,
  claimSpearPillarDailyStamp,
  consumePendingRiftEncounter,
  getSpearPillarRank,
  isOrbAligned,
  loadSpearPillarState,
  markSpearPillarDailyTask,
  offerToCreationDuo,
  recordOrbAlignmentWin,
  recordSpearExpeditionVisit,
  recordSpearPillarWin,
  resetOrbAlignmentStreak,
  scanSummitDistortionRift,
  SPEAR_ALIGN_TIERS,
  SPEAR_COSMIC_BUFFS,
  SPEAR_CREATION_TRAINER_ID,
  SPEAR_CYNTHIA_TRAINER_ID,
  SPEAR_DAILY_ALIGN_LIMIT,
  SPEAR_EXPEDITION_DESTS,
  SPEAR_MYTH_CHAPTERS,
  SPEAR_ORIGIN_TRAINER_ID,
  SPEAR_PILLAR_SHOP,
  SPEAR_SUMMIT_ENCOUNTERS,
  SPEAR_TRANSMUTES,
  transmuteSpearRelic,
  useAstralFountain,
  type SpearAlignTierId,
  type SpearCosmicBuffId,
} from '../spearPillarSystems';
import {
  renderCynthiaPortrait,
  renderDialgaPortrait,
  renderPalkiaPortrait,
  setHighlightedSpearPillarStation,
  syncSpearPillarVisualState,
  triggerSpearPillarPulse,
} from '../../engine/spearPillarScene';
import { createSpearOrbCanvas } from './spearOrbCanvas';

type SpearPillarTab = 'sanctum' | 'orbs' | 'myths' | 'treasury' | 'chronicle';
type SpearTrialTier = 'creation' | 'cynthia' | 'origin';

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

function warpToCoronetOverworld(x: number, y: number, destId?: string) {
  if (destId) recordSpearExpeditionVisit(destId);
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
  const lcdCosmicEl = document.getElementById('sp-lcd-cosmic');
  const lcdWinsEl = document.getElementById('sp-lcd-wins');

  const partyRowEl = document.getElementById('sp-party-row');
  const healBtn = document.getElementById('sp-heal-btn') as HTMLButtonElement | null;
  const vsPortraitEl = document.getElementById('sp-vs-cynthia-portrait') as HTMLCanvasElement | null;
  const trialSwitchEl = document.getElementById('sp-tier-switch');
  const trialTierBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-sp-trial]'));
  const bossTitleEl = document.getElementById('sp-boss-title');
  const bossNameEl = document.getElementById('sp-boss-name');
  const bossRosterEl = document.getElementById('sp-boss-roster');
  const questDescEl = document.getElementById('sp-quest-desc');
  const battleBtn = document.getElementById('sp-battle-btn') as HTMLButtonElement | null;
  const summonDialgaBtn = document.getElementById('sp-summon-dialga-btn') as HTMLButtonElement | null;
  const summonPalkiaBtn = document.getElementById('sp-summon-palkia-btn') as HTMLButtonElement | null;
  const summonGiratinaBtn = document.getElementById('sp-summon-giratina-btn') as HTMLButtonElement | null;

  const duoPortraitEl = document.getElementById('sp-duo-portrait') as HTMLCanvasElement | null;
  const duoHeartsEl = document.getElementById('sp-duo-hearts');
  const duoNextEl = document.getElementById('sp-duo-next');
  const duoStatusEl = document.getElementById('sp-duo-status');
  const duoBtn = document.getElementById('sp-duo-btn') as HTMLButtonElement | null;
  const duoGiftBtn = document.getElementById('sp-duo-gift-btn') as HTMLButtonElement | null;

  // Tri-Orbs Orrery & Distortion Rift Elements
  const alignTodayEl = document.getElementById('sp-align-today');
  const alignTotalEl = document.getElementById('sp-align-total');
  const alignStreakEl = document.getElementById('sp-align-streak');
  const alignMovesEl = document.getElementById('sp-align-moves');
  const tierBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-sp-tier]'));
  const tierDescEl = document.getElementById('sp-tier-desc');
  const orbCanvasEl = document.getElementById('sp-orb-canvas') as HTMLCanvasElement | null;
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
  const riftCountEl = document.getElementById('sp-rift-count');
  const riftBodyEl = document.getElementById('sp-rift-body');

  // Myths, Cosmic Buffs, Expeditions, Treasury, Chronicle
  const buffActiveBadgeEl = document.getElementById('sp-buff-active-badge');
  const buffBadgeEl = document.getElementById('sp-buff-badge');
  const cosmicBuffsGridEl = document.getElementById('sp-cosmic-buffs-grid');
  const toriiCharmBtn = document.getElementById('sp-torii-charm-btn') as HTMLButtonElement | null;
  const mythTabsEl = document.getElementById('sp-myth-tabs');
  const mythCardEl = document.getElementById('sp-myth-card');
  const expeditionBadgeEl = document.getElementById('sp-expedition-badge');
  const expeditionGridEl = document.getElementById('sp-expedition-grid');

  const discountPillEl = document.getElementById('sp-discount-pill');
  const shopListEl = document.getElementById('sp-shop-list');
  const transmutePillEl = document.getElementById('sp-transmute-pill');
  const transmuteListEl = document.getElementById('sp-transmute-list');

  const licensePortraitEl = document.getElementById('sp-license-portrait') as HTMLCanvasElement | null;
  const rankTitleEl = document.getElementById('sp-rank-title');
  const rankDiscountNoteEl = document.getElementById('sp-rank-discount-note');
  const rankPtsEl = document.getElementById('sp-rank-pts');
  const rankFillEl = document.getElementById('sp-rank-fill');
  const statAlignsEl = document.getElementById('sp-stat-aligns');
  const statStreakEl = document.getElementById('sp-stat-streak');
  const statParsEl = document.getElementById('sp-stat-pars');
  const statWinsEl = document.getElementById('sp-stat-wins');
  const statBondEl = document.getElementById('sp-stat-bond');
  const statRiftsEl = document.getElementById('sp-stat-rifts');
  const dailyStampsEl = document.getElementById('sp-daily-stamps');
  const claimStampBtn = document.getElementById('sp-claim-stamp-btn') as HTMLButtonElement | null;
  const milestonesEl = document.getElementById('sp-milestones-grid');

  const dlgPortraitEl = document.getElementById('sp-speaker-portrait') as HTMLCanvasElement | null;
  const dlgSpeakerEl = document.getElementById('sp-dialogue-speaker');
  const dlgTextEl = document.getElementById('sp-dialogue-text');

  const orbStage = orbCanvasEl ? createSpearOrbCanvas(orbCanvasEl) : null;

  let activeTab: SpearPillarTab = 'sanctum';
  let activeTrialTier: SpearTrialTier = 'cynthia';
  let activeMythId = SPEAR_MYTH_CHAPTERS[0].id;
  let currentDiscountPct = 0;
  let activeTier: SpearAlignTierId = 'time_ring';
  let currentRings: [number, number, number] = [2, 3, 3];
  let orbMoves = 0;

  if (duoPortraitEl) renderDialgaPortrait(duoPortraitEl, 0);
  if (licensePortraitEl) renderCynthiaPortrait(licensePortraitEl, 1);
  if (dlgPortraitEl) renderCynthiaPortrait(dlgPortraitEl, 0);

  const resetOrbsBoard = (tierId: SpearAlignTierId = activeTier) => {
    const spec = SPEAR_ALIGN_TIERS.find((t) => t.id === tierId) || SPEAR_ALIGN_TIERS[0];
    activeTier = spec.id;
    currentRings = [spec.initialRings[0], spec.initialRings[1], spec.initialRings[2]];
    orbMoves = 0;
  };

  const setDialogue = (speaker: string, text: string) => {
    const low = speaker.toLowerCase();
    if (dlgSpeakerEl) dlgSpeakerEl.textContent = `${speaker.toUpperCase()}: `;
    if (dlgTextEl) dlgTextEl.textContent = text;
    if (dlgPortraitEl) {
      if (low.includes('palkia')) renderPalkiaPortrait(dlgPortraitEl, 1);
      else if (low.includes('dialga')) renderDialgaPortrait(dlgPortraitEl, 1);
      else renderCynthiaPortrait(dlgPortraitEl, 0);
    }
  };

  const tabDefaultStation: Record<SpearPillarTab, string> = {
    sanctum: 'champion-cynthia',
    orbs: 'tri-orb-altar',
    myths: 'celestial-tablet',
    treasury: 'relic-treasury',
    chronicle: 'sinnoh-chronicle',
  };

  const switchTab = (next: SpearPillarTab, focusPropId?: string) => {
    activeTab = next;
    tabBtns.forEach((btn) => {
      const match = btn.getAttribute('data-sp-tab') === next;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });
    panes.forEach((pane) => {
      const match = pane.getAttribute('data-sp-pane') === next;
      pane.hidden = !match;
    });
    orbStage?.setActive(next === 'orbs');
    setHighlightedSpearPillarStation(focusPropId || tabDefaultStation[next]);
  };

  const renderState = (gs: GameState = gameStore.getState()) => {
    const quests = loadWorldSideQuests();
    const spState = loadSpearPillarState();
    const now = new Date();
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const duoDoneToday = spState.duoOfferDate === todayKey;
    const duoGiftClaimed = spState.duoGiftDate === todayKey;
    const cosmicDoneToday = spState.cosmicBuffDate === todayKey;
    const toriiClaimedToday = quests.eastToriiBlessingDate === todayKey;
    const nowMs = Date.now();
    const hasSpeedBuff = (gs.activeBuffs.speedBoostUntil || 0) > nowMs;
    const hasXpBuff = (gs.activeBuffs.xpBoostUntil || 0) > nowMs;
    const hasShinyBuff = (gs.activeBuffs.shinyBoostUntil || 0) > nowMs;
    const cosmicBuffActive = hasSpeedBuff || hasXpBuff || hasShinyBuff;

    syncSpearPillarVisualState({
      creationCleared: spState.creationCleared,
      duoOffered: duoDoneToday,
      riftActive: Boolean(spState.pendingRiftSpeciesId),
      cosmicBuffActive,
    });

    const tierSpec = SPEAR_ALIGN_TIERS.find((t) => t.id === activeTier) || SPEAR_ALIGN_TIERS[0];
    orbStage?.updateState({
      tierId: activeTier,
      rings: currentRings,
      moves: orbMoves,
      parMoves: tierSpec.parMoves,
      streak: spState.alignStreak,
      creationCleared: spState.creationCleared,
    });

    const rank = getSpearPillarRank({
      creationCleared: spState.creationCleared,
      celestialBond: spState.celestialBond,
      sanctumWins: spState.sanctumWins,
      alignmentsTotal: spState.alignmentsTotal,
    });
    currentDiscountPct = rank.discountPct;

    if (sealChipEl) {
      sealChipEl.textContent = spState.originCleared
        ? 'ORIGIN ★'
        : spState.creationCleared
          ? 'AWAKENED ★'
          : 'DORMANT';
    }
    if (rankChipEl) {
      rankChipEl.textContent =
        rank.discountPct > 0 ? `${rank.title.toUpperCase()} (-${rank.discountPct}%)` : rank.title.toUpperCase();
    }
    if (alignChipEl) alignChipEl.textContent = String(spState.alignmentsTotal);
    if (bpChipEl) bpChipEl.textContent = String(gs.bp || 0);
    if (walletChipEl) walletChipEl.textContent = `₽${gs.pokedollars}`;

    if (lcdCreationEl) {
      lcdCreationEl.textContent = spState.originCleared
        ? 'ORIGIN ★'
        : spState.creationCleared
          ? 'AWAKENED'
          : 'SEALED';
    }
    if (lcdDuoEl) lcdDuoEl.textContent = `${spState.celestialBond}/5`;
    if (lcdCosmicEl) lcdCosmicEl.textContent = cosmicDoneToday ? 'ATTUNED' : 'READY';
    if (lcdWinsEl) lcdWinsEl.textContent = String(spState.sanctumWins);

    // 1. Party Lead Selector with authentic DS HP Capsules
    if (partyRowEl) {
      if (gs.party.length === 0) {
        partyRowEl.innerHTML = '<span class="sp-mono-note">No Pokémon in Party yet.</span>';
      } else {
        partyRowEl.innerHTML = gs.party
          .map((mon, idx) => {
            const isLead = idx === 0;
            const maxHp = Math.max(1, mon.maxHp || 1);
            const curHp = Math.max(0, Math.min(maxHp, mon.hp ?? maxHp));
            const pct = Math.round((curHp / maxHp) * 100);
            const hpClass = pct <= 20 ? 'is-low' : pct <= 50 ? 'is-mid' : '';
            return `
              <button type="button" class="pkm-party-card ${isLead ? 'is-lead' : ''} ${curHp <= 0 ? 'is-fainted' : ''}" data-sp-lead="${idx}" title="Set ${escHtml(mon.name)} as Party Lead">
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
            speciesId: cv.dataset.miniSid || 'dialga',
            type: cv.dataset.miniType,
            color: cv.dataset.miniCol,
            isShiny: cv.dataset.miniShiny === '1',
          });
        });
      }
    }

    // 2. 3-Tier Spear Pillar VS Trainer Banner & Scout Roster
    if (trialSwitchEl) {
      trialSwitchEl.hidden = !spState.creationCleared;
    }
    const effectiveTrial: SpearTrialTier = spState.creationCleared ? activeTrialTier : 'creation';
    trialTierBtns.forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-sp-trial') === effectiveTrial);
    });

    if (vsPortraitEl) {
      if (effectiveTrial === 'creation') renderDialgaPortrait(vsPortraitEl, 1);
      else if (effectiveTrial === 'origin') renderPalkiaPortrait(vsPortraitEl, 1);
      else renderCynthiaPortrait(vsPortraitEl, 0);
    }

    const leadLv = Math.max(20, gs.party[0]?.level || 24);
    const activeTrainer =
      effectiveTrial === 'origin'
        ? buildSpearOriginTrainer(leadLv + 2)
        : effectiveTrial === 'cynthia'
          ? buildSpearCynthiaTrainer(leadLv)
          : buildSpearCreationTrainer(leadLv);

    if (bossTitleEl) {
      bossTitleEl.textContent =
        effectiveTrial === 'origin'
          ? 'VS HALL OF ORIGIN · DIALGA · PALKIA · GIRATINA'
          : effectiveTrial === 'cynthia'
            ? 'VS SINNOH CHAMPION · SUMMIT 3V3 REMATCH'
            : 'VS CREATION DUO · MT. CORONET 2V2 TRIAL';
    }
    if (bossNameEl) {
      bossNameEl.textContent =
        effectiveTrial === 'origin'
          ? 'CREATION TRIO · ORIGIN 3V3'
          : effectiveTrial === 'cynthia'
            ? 'CHAMPION CYNTHIA 3V3'
            : 'DIALGA & PALKIA 2V2';
    }

    if (bossRosterEl) {
      bossRosterEl.innerHTML = activeTrainer.team
        .map((mon) => {
          const secondPill =
            mon.critterId === 'dialga' || mon.critterId === 'palkia' || mon.critterId === 'giratina'
              ? '<span class="pkm-type pkm-type--dragon">DRAGON</span>'
              : mon.critterId === 'lucario'
                ? '<span class="pkm-type pkm-type--steel">STEEL</span>'
                : mon.critterId === 'garchomp'
                  ? '<span class="pkm-type pkm-type--ground">GROUND</span>'
                  : '';
          const mainTypeClass = mon.type.toLowerCase();
          const moveHtml = (mon.moves || [])
            .slice(0, 3)
            .map((m) => `<span class="sp-move-tag">${escHtml(m.replace(/_/g, ' ').toUpperCase())}</span>`)
            .join('');
          return `
            <div class="sp-scout-card">
              <canvas width="32" height="32" data-scout-sid="${escHtml(mon.critterId || 'dialga')}" data-scout-type="${escHtml(mon.type)}" style="width:28px;height:28px;image-rendering:pixelated;flex-shrink:0;"></canvas>
              <div class="sp-scout-meta">
                <span class="sp-scout-name">${escHtml(mon.name)} <span style="font-family:var(--font-mono,monospace);color:#475569;">Lv.${mon.level}</span></span>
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
          speciesId: cv.dataset.scoutSid || 'dialga',
          type: cv.dataset.scoutType || 'Dragon',
        });
      });
    }

    if (questDescEl) {
      questDescEl.innerHTML =
        effectiveTrial === 'origin'
          ? '<strong>Hall of Origin 3v3:</strong> Face Dialga, Palkia &amp; Giratina together for +₽680, +18 BP &amp; Heart Scale — clears unlock Wild Giratina Summons!'
          : spState.creationCleared
            ? '<strong>Creation Seal Awakened!</strong> Challenge Cynthia 3v3 (+14 BP) or the Hall of Origin Trio (+18 BP), or summon Wild Dialga/Palkia!'
            : 'Defeat Temporal Dialga &amp; Spatial Palkia for +1 Dawn Stone, +1 Star Piece &amp; +10 BP — unlocking Champion Cynthia 3v3, Hall of Origin 3v3 &amp; Wild Summons!';
    }
    if (battleBtn) {
      battleBtn.textContent =
        effectiveTrial === 'origin'
          ? 'CHALLENGE HALL OF ORIGIN 3V3 (+18 BP)'
          : effectiveTrial === 'cynthia'
            ? 'REMATCH CYNTHIA 3V3 (+14 BP)'
            : spState.creationCleared
              ? 'REMATCH CREATION DUO 2V2 (+10 BP)'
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
      summonPalkiaBtn.textContent = spState.creationCleared ? 'SUMMON WILD PALKIA' : 'SUMMON PALKIA';
    }
    if (summonGiratinaBtn) {
      summonGiratinaBtn.disabled = !spState.originCleared;
      summonGiratinaBtn.textContent = spState.originCleared
        ? 'SUMMON WILD GIRATINA'
        : 'SUMMON GIRATINA (WIN ORIGIN ★)';
    }

    // 3. Creation Duo 5-Heart Bond Bar & Shard Gift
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
        : 'Offer starlight daily for +₽160, Lead Bond +6, Duo ♥ +1 & unlock Shard Gifts!';
    }
    if (duoBtn) {
      duoBtn.textContent = duoDoneToday ? 'HONOR DUO (+HEAL)' : 'OFFER STARLIGHT (+₽160)';
    }
    if (duoGiftBtn) {
      duoGiftBtn.disabled = spState.celestialBond < 1 || duoGiftClaimed;
      duoGiftBtn.textContent =
        spState.celestialBond < 1
          ? 'GIFT (OFFER FIRST)'
          : duoGiftClaimed
            ? 'SHARD GIFT CLAIMED ✓'
            : 'CREATION SHARD GIFT';
    }

    // 4. Tri-Orb Astral Orrery Tab & Distortion Rift Scanner
    if (alignTodayEl) {
      alignTodayEl.textContent = `${Math.min(SPEAR_DAILY_ALIGN_LIMIT, spState.alignmentsToday)}/${SPEAR_DAILY_ALIGN_LIMIT}`;
    }
    if (alignTotalEl) alignTotalEl.textContent = String(spState.alignmentsTotal);
    if (alignStreakEl) alignStreakEl.textContent = `${spState.alignStreak}×`;
    if (alignMovesEl) alignMovesEl.textContent = `${orbMoves}/${tierSpec.parMoves}`;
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

    if (riftCountEl) {
      riftCountEl.textContent = `${spState.riftsEncounteredTotal} RIFTS CLEARED`;
      riftCountEl.classList.toggle('is-owned', spState.riftsEncounteredTotal > 0);
    }
    if (riftBodyEl) {
      const pendingSpec = spState.pendingRiftSpeciesId
        ? SPEAR_SUMMIT_ENCOUNTERS.find((s) => s.id === spState.pendingRiftSpeciesId)
        : undefined;
      if (pendingSpec) {
        const secondBadge = pendingSpec.secondaryType
          ? `<span class="pkm-type pkm-type--${escHtml(pendingSpec.secondaryType.toLowerCase())}">${escHtml(pendingSpec.secondaryType.toUpperCase())}</span>`
          : '';
        riftBodyEl.innerHTML = `
          <div class="sp-rift-encounter">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
              <canvas width="36" height="36" data-rift-sid="${escHtml(pendingSpec.id)}" data-rift-type="${escHtml(pendingSpec.type)}" style="width:32px;height:32px;image-rendering:pixelated;flex-shrink:0;"></canvas>
              <div style="min-width:0;">
                <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                  <strong style="font-size:0.75rem;color:#312e81;">${escHtml(pendingSpec.name)}</strong>
                  <span class="pkm-type pkm-type--${escHtml(pendingSpec.type.toLowerCase())}">${escHtml(pendingSpec.type.toUpperCase())}</span>
                  ${secondBadge}
                  <span class="pkm-stock-pill is-owned">${pendingSpec.rarity.toUpperCase()}</span>
                </div>
                <p class="sp-mono-note" style="margin:2px 0 0;color:#475569;">${escHtml(pendingSpec.blurb)}</p>
              </div>
            </div>
            <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--violet" data-sp-battle-rift="1">
              ENTER RIFT &amp; BATTLE
            </button>
          </div>
        `;
        const cv = riftBodyEl.querySelector<HTMLCanvasElement>('[data-rift-sid]');
        if (cv) {
          renderPokemonMiniSprite(cv, {
            speciesId: pendingSpec.id,
            type: pendingSpec.type,
          });
        }
      } else {
        const scanUsedToday = spState.riftScanDate === todayKey;
        riftBodyEl.innerHTML = `
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
            <span class="sp-mono-note" style="flex:1;min-width:190px;color:#334155;">
              ${scanUsedToday
                ? 'Daily Summit Rift Scan used! Solve any Tri-Orb seal within Par or beat Hall of Origin Seal to open a new Distortion Rift!'
                : 'Scan the sky above Mt. Coronet to summon Lucario, Empoleon, Garchomp, Regigigas, Darkrai, or Giratina!'}
            </span>
            <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--blue" data-sp-scan-rift="1" ${scanUsedToday ? 'disabled' : ''}>
              ${scanUsedToday ? 'SCAN USED TODAY' : 'SCAN SUMMIT RIFT'}
            </button>
          </div>
        `;
      }
    }

    // 5. Myths Tab: Cosmic Resonance Buffs, 4-Chapter Archive, 4/4 Expeditions
    if (buffActiveBadgeEl) {
      const labels: string[] = [];
      if (hasSpeedBuff) labels.push('HASTE');
      if (hasXpBuff) labels.push('+35% XP');
      if (hasShinyBuff) labels.push('SHINY★');
      buffActiveBadgeEl.textContent = labels.length > 0 ? labels.join(' · ') : 'NO ACTIVE BUFF';
      buffActiveBadgeEl.classList.toggle('is-owned', labels.length > 0);
    }
    if (buffBadgeEl) {
      buffBadgeEl.textContent = cosmicDoneToday ? 'ATTUNED TODAY ✓' : 'READY TO ATTUNE';
      buffBadgeEl.classList.toggle('is-owned', cosmicDoneToday);
    }
    if (cosmicBuffsGridEl) {
      cosmicBuffsGridEl.innerHTML = SPEAR_COSMIC_BUFFS.map((b) => {
        const isCurrent = cosmicDoneToday && spState.lastCosmicBuffId === b.id;
        return `
          <div class="sp-cosmic-card ${isCurrent ? 'is-active' : ''}">
            <div>
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px;">
                <span class="pkm-item-icon-box" style="width:24px;height:24px;background:#eef2ff;flex-shrink:0;">
                  <canvas width="24" height="24" data-item-icon="${escHtml(b.iconKey)}" style="width:18px;height:18px;image-rendering:pixelated;"></canvas>
                </span>
                <strong style="font-size:0.68rem;color:#312e81;">${escHtml(b.title)}</strong>
              </div>
              <div class="pkm-stock-pill ${isCurrent ? 'is-owned' : ''}" style="margin-bottom:4px;">${escHtml(b.badgeLabel)}</div>
              <p class="sp-mono-note" style="margin:0;color:#475569;">${escHtml(b.desc)}</p>
            </div>
            <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--violet" data-sp-attune="${escHtml(b.id)}" ${cosmicDoneToday ? 'disabled' : ''}>
              ${isCurrent ? 'ACTIVE TODAY ✓' : 'ATTUNE PULSE (+₽120)'}
            </button>
          </div>
        `;
      }).join('');
      hydrateItemIcons(cosmicBuffsGridEl);
    }
    if (toriiCharmBtn) {
      toriiCharmBtn.textContent = toriiClaimedToday
        ? 'CORONET TORII CHARM CLAIMED ✓'
        : 'CLAIM CORONET TORII CHARM';
      toriiCharmBtn.disabled = toriiClaimedToday;
    }

    if (mythTabsEl) {
      mythTabsEl.innerHTML = SPEAR_MYTH_CHAPTERS.map((ch, idx) => {
        const active = ch.id === activeMythId;
        return `
          <button type="button" class="pkm-filter-btn ${active ? 'is-active' : ''}" data-sp-myth="${escHtml(ch.id)}">
            CH.${idx + 1}
          </button>
        `;
      }).join('');
    }
    if (mythCardEl) {
      const ch = SPEAR_MYTH_CHAPTERS.find((m) => m.id === activeMythId) || SPEAR_MYTH_CHAPTERS[0];
      mythCardEl.innerHTML = `
        <span class="pkm-item-icon-box" style="width:32px;height:32px;background:#fff;flex-shrink:0;" aria-hidden="true">
          <canvas width="24" height="24" data-item-icon="${escHtml(ch.iconKey)}" style="width:22px;height:22px;image-rendering:pixelated;"></canvas>
        </span>
        <div style="min-width:0;flex:1;">
          <div style="font-family:var(--font-mono,monospace);font-size:0.58rem;font-weight:900;color:#4338ca;letter-spacing:0.05em;">
            ${escHtml(ch.kicker)}
          </div>
          <div style="font-size:0.78rem;font-weight:900;color:#1e1b4b;margin:1px 0 3px;">
            ${escHtml(ch.title)}
          </div>
          <p class="sp-mono-note" style="margin:0 0 4px;color:#312e81;"><em>${escHtml(ch.quote)}</em></p>
          <p class="sp-mono-note" style="margin:0;color:#475569;">${escHtml(ch.body)}</p>
        </div>
      `;
      hydrateItemIcons(mythCardEl);
    }

    if (expeditionBadgeEl) {
      const visCount = SPEAR_EXPEDITION_DESTS.filter((d) => spState.expeditionsVisited.includes(d.id)).length;
      expeditionBadgeEl.textContent = `${visCount}/${SPEAR_EXPEDITION_DESTS.length} EXPLORED`;
      expeditionBadgeEl.classList.toggle('is-owned', visCount >= SPEAR_EXPEDITION_DESTS.length);
    }
    if (expeditionGridEl) {
      expeditionGridEl.innerHTML = SPEAR_EXPEDITION_DESTS.map((d) => {
        const visited = spState.expeditionsVisited.includes(d.id);
        return `
          <div class="sp-expedition-card ${visited ? 'is-visited' : ''}">
            <div style="min-width:0;">
              <div style="font-size:0.7rem;font-weight:800;color:#1e1b4b;">${escHtml(d.name)}</div>
              <div class="sp-mono-note" style="color:#64748b;">${escHtml(d.coordsLabel)} · ${visited ? 'VISITED ✓' : 'UNVISITED'}</div>
            </div>
            <button type="button" class="pkm-btn pkm-btn--sm ${escHtml(d.btnClass)}" data-sp-expedition="${escHtml(d.id)}">
              WARP
            </button>
          </div>
        `;
      }).join('');
    }

    // 6. Treasury Shop & Relic Transmutation Altar (.pkm-shop-row)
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
              <button type="button" class="pkm-btn pkm-btn--sm ${item.currency === 'money' ? 'pkm-btn--gold' : 'pkm-btn--violet'}" data-sp-buy="${escHtml(item.id)}" ${canAfford ? '' : 'disabled'}>
                BUY
              </button>
            </div>
          </article>
        `;
      }).join('');
      hydrateItemIcons(shopListEl);
    }

    if (transmutePillEl) {
      transmutePillEl.textContent = `${spState.transmutesTotal} TRANSMUTED`;
      transmutePillEl.classList.toggle('is-owned', spState.transmutesTotal > 0);
    }
    if (transmuteListEl) {
      transmuteListEl.innerHTML = SPEAR_TRANSMUTES.map((rec) => {
        const hasAll = rec.inputs.every((inp) => (gs.bag[inp.bagKey] || 0) >= inp.qty);
        const inpBadges = rec.inputs
          .map((inp) => {
            const have = gs.bag[inp.bagKey] || 0;
            return `<span class="pkm-stock-pill ${have >= inp.qty ? 'is-owned' : ''}">${escHtml(inp.name)} ${have}/${inp.qty}</span>`;
          })
          .join('');
        const iconKey = rec.outputs[0]?.iconKey || 'star_piece';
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
              <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--blue" data-sp-transmute="${escHtml(rec.id)}" ${hasAll ? '' : 'disabled'}>
                TRANSMUTE
              </button>
            </div>
          </article>
        `;
      }).join('');
      hydrateItemIcons(transmuteListEl);
    }

    // 7. Chronicle License Card, Stamps & 10 Milestones
    if (rankTitleEl) {
      rankTitleEl.textContent = rank.title.toUpperCase();
      rankTitleEl.style.background = rank.badgeColor;
    }
    if (rankDiscountNoteEl) {
      rankDiscountNoteEl.textContent = `${rank.discountPct}% TREASURY DISCOUNT`;
    }
    if (rankPtsEl) {
      rankPtsEl.textContent = `${rank.points} / ${rank.nextPoints} PTS`;
    }
    if (rankFillEl) {
      const pct = Math.min(100, Math.round((rank.points / Math.max(1, rank.nextPoints)) * 100));
      rankFillEl.style.width = `${pct}%`;
    }
    if (statAlignsEl) statAlignsEl.textContent = String(spState.alignmentsTotal);
    if (statStreakEl) statStreakEl.textContent = `${spState.bestAlignStreak}×`;
    if (statParsEl) statParsEl.textContent = String(spState.parClearsTotal);
    if (statWinsEl) statWinsEl.textContent = String(spState.sanctumWins);
    if (statBondEl) statBondEl.textContent = `${spState.celestialBond}/5`;
    if (statRiftsEl) statRiftsEl.textContent = `${spState.riftsEncounteredTotal} / ${spState.transmutesTotal}`;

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
      const allExpeditions = SPEAR_EXPEDITION_DESTS.every((d) =>
        spState.expeditionsVisited.includes(d.id)
      );
      const items = [
        { label: 'Creation Duo 2v2 Cleared', done: spState.creationCleared },
        { label: 'Cynthia 3v3 Defeated', done: spState.sanctumWins >= 2 },
        { label: 'Hall of Origin 3v3 ★', done: spState.originCleared },
        { label: 'Duo Bond Lv.3+', done: spState.celestialBond >= 3 },
        { label: 'Duo Max Bond Lv.5', done: spState.celestialBond >= 5 },
        { label: 'First Tri-Orb Aligned', done: spState.alignmentsTotal >= 1 },
        { label: 'Tri-Orb Par Mastery', done: spState.parClearsTotal >= 1 },
        { label: 'Distortion Rift Cleared', done: spState.riftsEncounteredTotal >= 1 },
        { label: 'Relic Transmuted', done: spState.transmutesTotal >= 1 },
        { label: '4/4 Coronet Expeditions', done: allExpeditions },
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

  trialTierBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTier = btn.getAttribute('data-sp-trial') as SpearTrialTier;
      if (nextTier === 'creation' || nextTier === 'cynthia' || nextTier === 'origin') {
        activeTrialTier = nextTier;
        sfx.blip();
        renderState();
      }
    });
  });

  // Tri-Orb Dial Controls & Shared Rotation Helper
  const handleOrbDialPress = (dialIdx: 0 | 1 | 2) => {
    sfx.blip();
    orbStage?.pulseDial(dialIdx);
    currentRings = applyOrbDialStep(currentRings, dialIdx);
    orbMoves += 1;
    if (isOrbAligned(currentRings)) {
      const res = recordOrbAlignmentWin(activeTier, orbMoves);
      if (orbPromptEl) orbPromptEl.textContent = res.message;
      orbStage?.triggerAlignedBurst(
        res.beatPar ? 'PAR ALIGNMENT ★' : 'TRI-ORB ALIGNED!',
        res.beatPar ? '#fde047' : '#38bdf8'
      );
      setDialogue('Tri-Orb Pedestal', res.message);
      triggerSpearPillarPulse(
        res.beatPar ? 'PAR ALIGNED ★' : 'TRI-ORB ALIGNED!',
        '#fde047',
        'orb',
        'tri-orb-altar'
      );
      resetOrbsBoard(activeTier);
    }
    renderState();
  };

  tierBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tid = btn.getAttribute('data-sp-tier') as SpearAlignTierId;
      if (tid) {
        sfx.blip();
        resetOrbsBoard(tid);
        if (orbPromptEl) {
          orbPromptEl.textContent = 'Rotate the linked Celestial Rings until all 3 read 0°!';
        }
        renderState();
      }
    });
  });

  const handleResetOrbs = () => {
    sfx.blip();
    if (orbMoves > 0) {
      resetOrbAlignmentStreak();
    }
    resetOrbsBoard(activeTier);
    if (orbPromptEl) orbPromptEl.textContent = 'Celestial dials reset to starting coordinates!';
    renderState();
  };
  resetOrbsBtn?.addEventListener('click', handleResetOrbs);

  const onKeyDown = (ev: KeyboardEvent) => {
    if (activeTab !== 'orbs') return;
    const el = ev.target as HTMLElement | null;
    if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT')) {
      return;
    }
    if (ev.key === '1' || ev.key === '2' || ev.key === '3') {
      ev.preventDefault();
      handleOrbDialPress((Number(ev.key) - 1) as 0 | 1 | 2);
    } else if (ev.key.toLowerCase() === 'r') {
      ev.preventDefault();
      handleResetOrbs();
    }
  };
  window.addEventListener('keydown', onKeyDown);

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
        handleOrbDialPress(dialIdx);
      }
      return;
    }

    const scanBtn = target?.closest<HTMLButtonElement>('[data-sp-scan-rift]');
    if (scanBtn) {
      const res = scanSummitDistortionRift();
      setHighlightedSpearPillarStation('tri-orb-altar');
      if (res.ok && res.encounter) {
        triggerSpearPillarPulse(`${res.encounter.name.toUpperCase()}!`, '#e879f9', 'space', 'tri-orb-altar');
      }
      setDialogue('Spear Pillar Orrery', res.message);
      renderState();
      return;
    }

    const riftBattleBtn = target?.closest<HTMLButtonElement>('[data-sp-battle-rift]');
    if (riftBattleBtn) {
      const spState = loadSpearPillarState();
      const leadLv = Math.max(20, gameStore.getState().party[0]?.level || 24);
      const detail = buildSummitRiftEncounterDetail(
        spState.pendingRiftSpeciesId || 'lucario',
        leadLv,
        spState.pendingRiftFromOrigin
      );
      consumePendingRiftEncounter();
      sfx.encounter();
      triggerSpearPillarPulse('RIFT ENCOUNTER!', '#e879f9', 'space', 'tri-orb-altar');
      setDialogue(
        'Distortion Rift',
        `Wild ${detail.forcedSpecies.name} Lv.${detail.forcedLevel} leaped from the Mt. Coronet rift!`
      );
      window.dispatchEvent(new CustomEvent('town:wild-encounter', { detail }));
      renderState();
      return;
    }

    const attuneBtn = target?.closest<HTMLButtonElement>('[data-sp-attune]');
    if (attuneBtn) {
      const buffId = attuneBtn.getAttribute('data-sp-attune') as SpearCosmicBuffId;
      if (buffId) {
        const res = attuneCosmicResonance(buffId);
        setHighlightedSpearPillarStation('celestial-tablet');
        if (res.ok) {
          triggerSpearPillarPulse('COSMIC BUFF!', '#38bdf8', 'time', 'celestial-tablet');
        }
        setDialogue('Celestic Star Tablet', res.message);
        renderState();
      }
      return;
    }

    const mythBtn = target?.closest<HTMLButtonElement>('[data-sp-myth]');
    if (mythBtn) {
      const mid = mythBtn.getAttribute('data-sp-myth');
      if (mid) {
        sfx.blip();
        activeMythId = mid;
        renderState();
      }
      return;
    }

    const expBtn = target?.closest<HTMLButtonElement>('[data-sp-expedition]');
    if (expBtn) {
      const did = expBtn.getAttribute('data-sp-expedition');
      const dest = SPEAR_EXPEDITION_DESTS.find((d) => d.id === did);
      if (dest) {
        warpToCoronetOverworld(dest.x, dest.y, dest.id);
      }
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

    const txBtn = target?.closest<HTMLButtonElement>('[data-sp-transmute]');
    if (txBtn) {
      const rid = txBtn.getAttribute('data-sp-transmute');
      if (rid) {
        const res = transmuteSpearRelic(rid);
        setHighlightedSpearPillarStation('relic-treasury');
        if (res.ok) triggerSpearPillarPulse('TRANSMUTED!', '#fde047', 'orb', 'relic-treasury');
        setDialogue('Relic Transmutation Altar', res.message);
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
    const effectiveTrial: SpearTrialTier = spState.creationCleared ? activeTrialTier : 'creation';
    const trainer =
      effectiveTrial === 'origin'
        ? buildSpearOriginTrainer(leadLv + 2)
        : effectiveTrial === 'cynthia'
          ? buildSpearCynthiaTrainer(leadLv)
          : buildSpearCreationTrainer(leadLv);
    sfx.select();
    const focusStation =
      effectiveTrial === 'origin'
        ? 'tri-orb-altar'
        : effectiveTrial === 'cynthia'
          ? 'champion-cynthia'
          : 'celestial-dialga';
    setHighlightedSpearPillarStation(focusStation);
    triggerSpearPillarPulse('SUMMIT TRIAL!', '#fde047', 'battle', focusStation);
    window.dispatchEvent(new CustomEvent('town:trainer-battle', { detail: { trainer } }));
  });

  const summonCreationBoss = (species: 'dialga' | 'palkia' | 'giratina') => {
    const spState = loadSpearPillarState();
    if (species === 'giratina') {
      if (!spState.originCleared) return;
    } else if (!spState.creationCleared) {
      return;
    }
    markSpearPillarDailyTask('trial');
    sfx.catchSuccess();
    const label = species === 'dialga' ? 'Dialga' : species === 'palkia' ? 'Palkia' : 'Giratina';
    const propId =
      species === 'dialga'
        ? 'celestial-dialga'
        : species === 'palkia'
          ? 'celestial-palkia'
          : 'tri-orb-altar';
    setHighlightedSpearPillarStation(propId);
    triggerSpearPillarPulse(
      `${label.toUpperCase()} DESCENDS!`,
      species === 'dialga' ? '#38bdf8' : species === 'palkia' ? '#e879f9' : '#fde047',
      species === 'dialga' ? 'time' : species === 'palkia' ? 'space' : 'orb',
      propId
    );
    setDialogue(
      species === 'giratina' ? 'Champion Cynthia' : label,
      `The Tri-Orb Crest parts the cosmos—Wild ${label} descends atop Mt. Coronet!`
    );
    window.dispatchEvent(
      new CustomEvent('town:wild-encounter', {
        detail: {
          habitat: 'static',
          forcedSpecies: species,
          zoneName: species === 'giratina' ? 'Distortion World Rift' : 'Mt. Coronet Spear Pillar',
          zoneIcon: species === 'dialga' ? '💎' : species === 'palkia' ? '🔮' : '🌀',
        },
      })
    );
    renderState();
  };

  summonDialgaBtn?.addEventListener('click', () => summonCreationBoss('dialga'));
  summonPalkiaBtn?.addEventListener('click', () => summonCreationBoss('palkia'));
  summonGiratinaBtn?.addEventListener('click', () => summonCreationBoss('giratina'));

  duoBtn?.addEventListener('click', () => {
    const res = offerToCreationDuo();
    setHighlightedSpearPillarStation('celestial-dialga');
    triggerSpearPillarPulse('STARLIGHT ♥', '#fb7185', 'heart', 'celestial-dialga');
    setDialogue('Dialga', res.message);
    renderState();
  });

  duoGiftBtn?.addEventListener('click', () => {
    const res = claimCreationDuoShardGift();
    setHighlightedSpearPillarStation('celestial-palkia');
    if (res.ok) {
      triggerSpearPillarPulse('SHARD GIFT!', '#e879f9', 'space', 'celestial-palkia');
    }
    setDialogue('Palkia', res.message);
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
      setDialogue('Dialga', res.message);
      renderState();
    } else if (detail.trainerId === SPEAR_CYNTHIA_TRAINER_ID) {
      const res = recordSpearPillarWin('cynthia');
      sfx.catchSuccess();
      triggerSpearPillarPulse('+14 BP CHAMPION!', '#fde047', 'battle', 'champion-cynthia');
      setDialogue('Champion Cynthia', res.message);
      renderState();
    } else if (detail.trainerId === SPEAR_ORIGIN_TRAINER_ID) {
      const res = recordSpearPillarWin('origin');
      sfx.catchSuccess();
      triggerSpearPillarPulse('ORIGIN CONQUERED!', '#e879f9', 'space', 'tri-orb-altar');
      setDialogue('Palkia', res.message);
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
    orbStage?.destroy();
    window.removeEventListener('keydown', onKeyDown);
    root.removeEventListener('click', onRootClick);
    unsubStore();
    window.removeEventListener('town:side-quest-updated', onSideQuestUpdate);
    window.removeEventListener('town:spear-pillar-updated', onSideQuestUpdate);
    window.removeEventListener('town:spear-pillar-action', onFocusSection);
    window.removeEventListener('town:trainer-battle-ended', onBattleEnded);
  };
}
