import { gameStore, type GameState } from '../store';
import { sfx } from '../sfx';
import { renderPokemonItemIcon } from '../pokemonItemIcons';
import { renderPokemonMiniSprite } from '../pokemonSpriteHelper';
import {
  buildIlexShrineGuardianTrainer,
  claimEastCoronetToriiBlessing,
  ILEX_TORII_TRAINER_ID,
  loadWorldSideQuests,
} from '../worldSideQuests';
import {
  buildShrineMasterTrainer,
  buildShrineSpiritEncounterDetail,
  buyShrineShopItem,
  callForestSpirit,
  claimCelebiTimeDewGift,
  claimShrineDailyStamp,
  consumePendingShrineSpirit,
  drawDailyOmikuji,
  evaluateChimeMelody,
  exchangeShrineOffering,
  generateChimeMelody,
  getShrineKeeperRank,
  loadShrineState,
  markShrineDailyTask,
  offerToShrineCelebi,
  recordChimeRitualMiss,
  recordChimeRitualWin,
  recordShrineBattleWin,
  recordShrinePilgrimageVisit,
  SHRINE_AMULET_SHOP,
  SHRINE_CHIME_BELLS,
  SHRINE_CHIME_TIERS,
  SHRINE_DAILY_CHIME_LIMIT,
  SHRINE_FOREST_SPIRITS,
  SHRINE_MASTER_TRAINER_ID,
  SHRINE_OFFERINGS,
  SHRINE_OMIKUJI_SLIPS,
  SHRINE_PILGRIMAGE_DESTS,
  useShrineSpiritBasin,
  type ShrineBellId,
  type ShrineChimeTierId,
} from '../shrineSystems';
import {
  renderCelebiPortrait,
  renderSayoPortrait,
  setHighlightedShrineStation,
  syncShrineVisualState,
  triggerShrineBlessing,
} from '../../engine/shrineScene';
import { createShrineChimeCanvas } from './shrineChimeCanvas';

type ShrineTab = 'shrine' | 'chimes' | 'omikuji' | 'amulets' | 'chronicle';
type ShrineTrialTier = 'trial' | 'master';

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

function warpToTownShrine(x: number, y: number, destId?: string) {
  if (destId) recordShrinePilgrimageVisit(destId);
  sfx.door();
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.setItem('town:respawn', `${x},${y},down`);
    sessionStorage.setItem('town:fly_anim', '1');
  }
  window.location.href = '/';
}

let sharedChimeCtx: AudioContext | null = null;
function playBellTone(freqHz: number) {
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) {
      sfx.blip();
      return;
    }
    if (!sharedChimeCtx) sharedChimeCtx = new Ctor();
    const ctx = sharedChimeCtx;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freqHz, now);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.29);
  } catch {
    sfx.blip();
  }
}

export function initShrinePage(): (() => void) | null {
  const root = document.getElementById('shrine-root');
  if (!root) return null;

  hydrateItemIcons(root);

  const tabBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-sh-tab]'));
  const panes = Array.from(root.querySelectorAll<HTMLElement>('[data-sh-pane]'));

  const chipGsBtn = document.getElementById('sh-chip-gs');
  const chipRankBtn = document.getElementById('sh-chip-rank');
  const gsChipEl = document.getElementById('sh-gs-chip');
  const rankChipEl = document.getElementById('sh-rank-chip');
  const chimeChipEl = document.getElementById('sh-chime-chip');
  const bpChipEl = document.getElementById('sh-bp-chip');
  const walletChipEl = document.getElementById('sh-wallet-chip');

  const lcdGsEl = document.getElementById('sh-lcd-gs');
  const lcdCelebiEl = document.getElementById('sh-lcd-celebi');
  const lcdOmikujiEl = document.getElementById('sh-lcd-omikuji');
  const lcdWinsEl = document.getElementById('sh-lcd-wins');

  const partyRowEl = document.getElementById('sh-party-row');
  const healBtn = document.getElementById('sh-heal-btn') as HTMLButtonElement | null;
  const vsSayoPortraitEl = document.getElementById('sh-vs-sayo-portrait') as HTMLCanvasElement | null;
  const trialSwitchEl = document.getElementById('sh-tier-switch');
  const trialTierBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-sh-trial]'));
  const bossTitleEl = document.getElementById('sh-boss-title');
  const bossRosterEl = document.getElementById('sh-boss-roster');
  const questDescEl = document.getElementById('sh-quest-desc');
  const battleBtn = document.getElementById('sh-battle-btn') as HTMLButtonElement | null;
  const summonBtn = document.getElementById('sh-summon-btn') as HTMLButtonElement | null;

  const celebiPortraitEl = document.getElementById('sh-celebi-portrait') as HTMLCanvasElement | null;
  const celebiHeartsEl = document.getElementById('sh-celebi-hearts');
  const celebiNextEl = document.getElementById('sh-celebi-next');
  const celebiStatusEl = document.getElementById('sh-celebi-status');
  const celebiBtn = document.getElementById('sh-celebi-btn') as HTMLButtonElement | null;
  const celebiGiftBtn = document.getElementById('sh-celebi-gift-btn') as HTMLButtonElement | null;

  // Chime Ritual Elements
  const chimeTodayEl = document.getElementById('sh-chime-today');
  const chimeTotalEl = document.getElementById('sh-chime-total');
  const chimeStreakEl = document.getElementById('sh-chime-streak');
  const chimeStepEl = document.getElementById('sh-chime-step');
  const tierBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-sh-tier]'));
  const tierDescEl = document.getElementById('sh-tier-desc');
  const chimeCanvasEl = document.getElementById('sh-chime-canvas') as HTMLCanvasElement | null;
  const bellBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-sh-bell]'));
  const chimePromptEl = document.getElementById('sh-chime-prompt');
  const listenBtn = document.getElementById('sh-listen-btn') as HTMLButtonElement | null;
  const spiritCountEl = document.getElementById('sh-spirit-count');
  const spiritBodyEl = document.getElementById('sh-spirit-body');

  // Omikuji, Amulets & Oracle License
  const omikujiBuffBadgeEl = document.getElementById('sh-omikuji-buff-badge');
  const omikujiBadgeEl = document.getElementById('sh-omikuji-badge');
  const omikujiSlipEl = document.getElementById('sh-omikuji-slip');
  const drawOmikujiBtn = document.getElementById('sh-draw-omikuji-btn') as HTMLButtonElement | null;
  const coronetBlessingBtn = document.getElementById('sh-coronet-blessing-btn') as HTMLButtonElement | null;
  const pilgrimBadgeEl = document.getElementById('sh-pilgrim-badge');
  const pilgrimageGridEl = document.getElementById('sh-pilgrimage-grid');

  const discountPillEl = document.getElementById('sh-discount-pill');
  const shopListEl = document.getElementById('sh-shop-list');
  const offeredPillEl = document.getElementById('sh-offered-pill');
  const offeringListEl = document.getElementById('sh-offering-list');

  const licensePortraitEl = document.getElementById('sh-license-portrait') as HTMLCanvasElement | null;
  const rankTitleEl = document.getElementById('sh-rank-title');
  const rankDiscountNoteEl = document.getElementById('sh-rank-discount-note');
  const rankPtsEl = document.getElementById('sh-rank-pts');
  const rankFillEl = document.getElementById('sh-rank-fill');
  const statChimesEl = document.getElementById('sh-stat-chimes');
  const statStreakEl = document.getElementById('sh-stat-streak');
  const statWinsEl = document.getElementById('sh-stat-wins');
  const statBondEl = document.getElementById('sh-stat-bond');
  const statOfferedEl = document.getElementById('sh-stat-offered');
  const statSpiritsEl = document.getElementById('sh-stat-spirits');
  const dailyStampsEl = document.getElementById('sh-daily-stamps');
  const claimStampBtn = document.getElementById('sh-claim-stamp-btn') as HTMLButtonElement | null;
  const milestonesEl = document.getElementById('sh-milestones-grid');

  const dlgSpeakerEl = document.getElementById('sh-dialogue-speaker');
  const dlgTextEl = document.getElementById('sh-dialogue-text');
  const dlgPortraitEl = document.getElementById('sh-speaker-portrait') as HTMLCanvasElement | null;

  let activeTab: ShrineTab = 'shrine';
  let trialTier: ShrineTrialTier = 'master';
  let currentDiscountPct = 0;
  let activeTier: ShrineChimeTierId = 'novice_breeze';
  let chimePhase: 'idle' | 'playing' | 'input' = 'idle';
  let targetMelody: ShrineBellId[] = [];
  let playerMelody: ShrineBellId[] = [];
  let activeTimers: number[] = [];
  let lastSpeakerKind: 'sayo' | 'celebi' = 'sayo';

  const chimeStage = chimeCanvasEl ? createShrineChimeCanvas(chimeCanvasEl) : null;

  const renderPortraits = () => {
    if (vsSayoPortraitEl) renderSayoPortrait(vsSayoPortraitEl, 0);
    if (licensePortraitEl) renderSayoPortrait(licensePortraitEl, 1);
    if (celebiPortraitEl) renderCelebiPortrait(celebiPortraitEl, 0);
    if (dlgPortraitEl) {
      if (lastSpeakerKind === 'celebi') renderCelebiPortrait(dlgPortraitEl, 1);
      else renderSayoPortrait(dlgPortraitEl, 0);
    }
  };

  const clearChimeTimers = () => {
    for (const tid of activeTimers) {
      window.clearTimeout(tid);
    }
    activeTimers = [];
    bellBtns.forEach((b) => b.classList.remove('is-lit'));
    chimeStage?.updateState({ litBell: null });
  };

  const resetChimeGame = () => {
    clearChimeTimers();
    chimePhase = 'idle';
    targetMelody = [];
    playerMelody = [];
    bellBtns.forEach((b) => {
      b.disabled = true;
    });
    if (listenBtn) listenBtn.disabled = false;
    if (chimeStepEl) chimeStepEl.textContent = 'READY';
    const spec = SHRINE_CHIME_TIERS.find((t) => t.id === activeTier) || SHRINE_CHIME_TIERS[0];
    chimeStage?.updateState({
      tierId: activeTier,
      phase: 'idle',
      litBell: null,
      progressCount: 0,
      targetLength: spec.length,
    });
  };

  const setDialogue = (speaker: string, text: string) => {
    lastSpeakerKind = speaker.toLowerCase().includes('celebi') ? 'celebi' : 'sayo';
    if (dlgSpeakerEl) dlgSpeakerEl.textContent = `${speaker.toUpperCase()}: `;
    if (dlgTextEl) dlgTextEl.textContent = text;
    if (dlgPortraitEl) {
      if (lastSpeakerKind === 'celebi') renderCelebiPortrait(dlgPortraitEl, 1);
      else renderSayoPortrait(dlgPortraitEl, 0);
    }
  };

  const tabDefaultStation: Record<ShrineTab, string> = {
    shrine: 'gs-altar',
    chimes: 'gs-altar',
    omikuji: 'omikuji-stand',
    amulets: 'shrine-amulet-shop',
    chronicle: 'shrine-scroll',
  };

  const switchTab = (next: ShrineTab, focusPropId?: string) => {
    if (next !== 'chimes' && chimePhase !== 'idle') {
      resetChimeGame();
    }
    activeTab = next;
    tabBtns.forEach((btn) => {
      const match = btn.getAttribute('data-sh-tab') === next;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });
    panes.forEach((pane) => {
      const match = pane.getAttribute('data-sh-pane') === next;
      pane.hidden = !match;
    });
    chimeStage?.setActive(next === 'chimes');
    setHighlightedShrineStation(focusPropId || tabDefaultStation[next]);
  };

  const renderState = (gs: GameState = gameStore.getState()) => {
    const quests = loadWorldSideQuests();
    const shState = loadShrineState();
    const now = new Date();
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const celebiDoneToday = shState.celebiCareDate === todayKey;
    const celebiGiftClaimed = shState.celebiGiftDate === todayKey;
    const omikujiDoneToday = shState.omikujiDate === todayKey;
    const coronetDoneToday = quests.eastToriiBlessingDate === todayKey;

    syncShrineVisualState({
      gsChimeLit: quests.ilexToriiCompleted,
      celebiFed: celebiDoneToday,
      omikujiDrawn: omikujiDoneToday,
    });

    const tierSpec = SHRINE_CHIME_TIERS.find((t) => t.id === activeTier) || SHRINE_CHIME_TIERS[0];
    chimeStage?.updateState({
      tierId: activeTier,
      phase: chimePhase,
      progressCount: playerMelody.length,
      targetLength: targetMelody.length || tierSpec.length,
      streak: shState.chimeStreak,
      gsLit: quests.ilexToriiCompleted,
    });

    const rank = getShrineKeeperRank({
      ilexToriiCompleted: quests.ilexToriiCompleted,
      celebiBond: shState.celebiBond,
      shrineWins: shState.shrineWins,
      chimesClearedTotal: shState.chimesClearedTotal,
    });
    currentDiscountPct = rank.discountPct;

    if (gsChipEl) gsChipEl.textContent = quests.ilexToriiCompleted ? 'LIT ★' : 'SEALED';
    if (rankChipEl) {
      rankChipEl.textContent =
        rank.discountPct > 0 ? `${rank.title.toUpperCase()} (-${rank.discountPct}%)` : rank.title.toUpperCase();
    }
    if (chimeChipEl) chimeChipEl.textContent = String(shState.chimesClearedTotal);
    if (bpChipEl) bpChipEl.textContent = String(gs.bp || 0);
    if (walletChipEl) walletChipEl.textContent = `₽${gs.pokedollars}`;

    if (lcdGsEl) lcdGsEl.textContent = quests.ilexToriiCompleted ? 'ACTIVE' : 'SEALED';
    if (lcdCelebiEl) lcdCelebiEl.textContent = `${shState.celebiBond}/5`;
    if (lcdOmikujiEl) lcdOmikujiEl.textContent = omikujiDoneToday ? 'DRAWN' : 'READY';
    if (lcdWinsEl) lcdWinsEl.textContent = String(shState.shrineWins);

    // Party Lead Selector with authentic DS HP Capsules
    if (partyRowEl) {
      if (gs.party.length === 0) {
        partyRowEl.innerHTML = '<span class="sh-mono-note">No Pokémon in Party yet.</span>';
      } else {
        partyRowEl.innerHTML = gs.party
          .map((mon, idx) => {
            const isLead = idx === 0;
            const maxHp = Math.max(1, mon.maxHp || 1);
            const curHp = Math.max(0, Math.min(maxHp, mon.hp ?? maxHp));
            const pct = Math.round((curHp / maxHp) * 100);
            const hpClass = pct <= 20 ? 'is-low' : pct <= 50 ? 'is-mid' : '';
            return `
              <button type="button" class="pkm-party-card ${isLead ? 'is-lead' : ''} ${curHp <= 0 ? 'is-fainted' : ''}" data-sh-lead="${idx}" title="Set ${escHtml(mon.name)} as Party Lead">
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
            speciesId: cv.dataset.miniSid || 'celebi',
            type: cv.dataset.miniType,
            color: cv.dataset.miniCol,
            isShiny: cv.dataset.miniShiny === '1',
          });
        });
      }
    }

    // 2-Tier Shrine Trial Roster
    if (trialSwitchEl) {
      trialSwitchEl.hidden = !quests.ilexToriiCompleted;
    }
    const useMasterTier = quests.ilexToriiCompleted && trialTier === 'master';
    trialTierBtns.forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-sh-trial') === (useMasterTier ? 'master' : 'trial'));
    });

    const leadLv = Math.max(18, gs.party[0]?.level || 24);
    const activeTrainer = useMasterTier
      ? buildShrineMasterTrainer(leadLv)
      : buildIlexShrineGuardianTrainer(leadLv);

    if (bossTitleEl) {
      bossTitleEl.textContent = useMasterTier
        ? 'VS TIMELESS SANCTUARY · 3V3 GUARDIAN TRIAL'
        : quests.ilexToriiCompleted
          ? 'VS REMATCH · ILEX TORII 2V2 DUO'
          : 'VS ECRUTEAK KEEPER · ILEX TORII 2V2 TRIAL';
    }
    if (bossRosterEl) {
      bossRosterEl.innerHTML = activeTrainer.team
        .map((mon) => {
          const secondPill =
            mon.critterId === 'gardevoir'
              ? '<span class="pkm-type pkm-type--fairy">FAIRY</span>'
              : mon.critterId === 'latias' || mon.critterId === 'celebi'
                ? '<span class="pkm-type pkm-type--psychic">PSYCHIC</span>'
                : '';
          const mainTypeClass = mon.type.toLowerCase();
          const moveHtml = (mon.moves || [])
            .slice(0, 3)
            .map((m) => `<span class="sh-move-tag">${escHtml(m.replace(/_/g, ' ').toUpperCase())}</span>`)
            .join('');
          return `
            <div class="sh-scout-card">
              <canvas width="32" height="32" data-scout-sid="${escHtml(mon.critterId || 'celebi')}" data-scout-type="${escHtml(mon.type)}" style="width:28px;height:28px;image-rendering:pixelated;flex-shrink:0;"></canvas>
              <div class="sh-scout-meta">
                <span class="sh-scout-name">${escHtml(mon.name)} <span style="font-family:var(--font-mono,monospace);color:#475569;">Lv.${mon.level}</span></span>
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
          speciesId: cv.dataset.scoutSid || 'celebi',
          type: cv.dataset.scoutType || 'Grass',
        });
      });
    }

    if (questDescEl) {
      questDescEl.innerHTML = quests.ilexToriiCompleted
        ? '<strong>GS Time-Chime Awakened!</strong> Toggle 2v2 or 3v3 Sanctuary Rematches (+₽520 &amp; +12 BP) or ring the chime anytime to summon Wild Celebi!'
        : 'Defeat Guardian Celebi’s 2v2 duo to awaken Key Item <strong>GS Time-Chime</strong> (+2 Luxury Balls, +2 Sitrus Berries &amp; +10 BP) and unlock Wild Celebi summoning!';
    }
    if (battleBtn) {
      battleBtn.textContent = useMasterTier ? 'MASTER REMATCH 3V3 (+12 BP)' : 'CHALLENGE ILEX TRIAL 2V2';
    }
    if (summonBtn) {
      summonBtn.disabled = !quests.ilexToriiCompleted;
      summonBtn.textContent = quests.ilexToriiCompleted
        ? 'RING GS CHIME -> SUMMON WILD CELEBI'
        : 'SUMMON WILD CELEBI (WIN TRIAL FIRST)';
    }

    // Celebi 5-Heart Bond + Daily Timeless Dew Gift
    if (celebiHeartsEl) {
      celebiHeartsEl.textContent = `${'♥'.repeat(shState.celebiBond)}${'○'.repeat(5 - shState.celebiBond)}`;
    }
    if (celebiNextEl) {
      celebiNextEl.textContent =
        shState.celebiBond < 3
          ? 'LV.3: LUXURY ×2'
          : shState.celebiBond < 5
            ? 'LV.5: DAWN STONE'
            : 'MAX BOND ★';
      celebiNextEl.classList.toggle('is-owned', shState.celebiBond >= 5);
    }
    if (celebiStatusEl) {
      celebiStatusEl.textContent = !celebiDoneToday
        ? 'Offer Celebi a forest berry treat for +₽150, Lead Bond +6, Celebi ♥ +1 & Full Heal!'
        : !celebiGiftClaimed
          ? 'Celebi is shimmering with forest light! Claim its daily Timeless Dew Gift or pet anytime for 100% Heal!'
          : 'Celebi is glowing peacefully today! Pet anytime to heal Party 100%.';
    }
    if (celebiBtn) {
      celebiBtn.textContent = celebiDoneToday ? 'PET CELEBI (+HEAL)' : 'OFFER TREAT (+₽150)';
    }
    if (celebiGiftBtn) {
      celebiGiftBtn.disabled = !celebiDoneToday || celebiGiftClaimed;
      celebiGiftBtn.textContent = !celebiDoneToday
        ? 'DEW GIFT (TREAT FIRST)'
        : celebiGiftClaimed
          ? 'DEW GIFT CLAIMED ✓'
          : 'CLAIM TIMELESS DEW ★';
    }

    // Chime Ritual Tab + Wild Forest Spirit Strip
    if (chimeTodayEl) {
      chimeTodayEl.textContent = `${Math.min(SHRINE_DAILY_CHIME_LIMIT, shState.chimesClearedToday)}/${SHRINE_DAILY_CHIME_LIMIT}`;
    }
    if (chimeTotalEl) chimeTotalEl.textContent = String(shState.chimesClearedTotal);
    if (chimeStreakEl) chimeStreakEl.textContent = `${shState.chimeStreak}×`;
    if (tierDescEl) tierDescEl.textContent = `${tierSpec.name} · ${tierSpec.desc}`;
    tierBtns.forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-sh-tier') === activeTier);
    });

    if (spiritCountEl) {
      spiritCountEl.textContent = `${shState.spiritsEncounteredTotal} SPIRITS MET`;
      spiritCountEl.classList.toggle('is-owned', shState.spiritsEncounteredTotal > 0);
    }
    if (spiritBodyEl) {
      const pendingSpirit = shState.pendingSpiritSpeciesId
        ? SHRINE_FOREST_SPIRITS.find((s) => s.id === shState.pendingSpiritSpeciesId) || SHRINE_FOREST_SPIRITS[0]
        : null;
      if (pendingSpirit) {
        spiritBodyEl.innerHTML = `
          <div class="sh-spirit-encounter">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
              <canvas width="36" height="36" data-spirit-sid="${escHtml(pendingSpirit.id)}" data-spirit-type="${escHtml(pendingSpirit.type)}" style="width:32px;height:32px;image-rendering:pixelated;flex-shrink:0;"></canvas>
              <div style="min-width:0;">
                <div style="font-size:0.74rem;font-weight:900;color:#14532d;">${escHtml(pendingSpirit.name)} Answered the Chime!</div>
                <div class="sh-mono-note" style="font-size:0.6rem;color:#475569;">${escHtml(pendingSpirit.blurb)}</div>
              </div>
            </div>
            <button type="button" id="sh-spirit-battle-btn" class="pkm-btn pkm-btn--sm pkm-btn--green">
              ⚔ BATTLE &amp; CATCH ${escHtml(pendingSpirit.name.toUpperCase())}!
            </button>
          </div>
        `;
        spiritBodyEl.querySelectorAll<HTMLCanvasElement>('[data-spirit-sid]').forEach((cv) => {
          renderPokemonMiniSprite(cv, {
            speciesId: cv.dataset.spiritSid || 'pikachu',
            type: cv.dataset.spiritType || 'Electric',
          });
        });
      } else {
        const callUsed = shState.forestCallDate === todayKey;
        spiritBodyEl.innerHTML = `
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
            <span class="sh-mono-note">Ring the Wind-Chimes once daily—or clear <strong>4-Chime / 5-Chime</strong> rituals—to summon Pikachu, Dratini, Lucario, Gardevoir, or Latias!</span>
            <button type="button" id="sh-spirit-call-btn" class="pkm-btn pkm-btn--sm pkm-btn--gold" ${callUsed ? 'disabled' : ''}>
              ${callUsed ? 'DAILY CALL USED (CLEAR 4+ CHIMES!)' : 'CALL FOREST SPIRIT (1/DAY)'}
            </button>
          </div>
        `;
      }
    }

    // Omikuji Buffs & 4-Shrine Pilgrimage Tab
    if (omikujiBuffBadgeEl) {
      const nowMs = Date.now();
      const shinyRem = Math.max(0, (gs.activeBuffs?.shinyBoostUntil || 0) - nowMs);
      const xpRem = Math.max(0, (gs.activeBuffs?.xpBoostUntil || 0) - nowMs);
      const spdRem = Math.max(0, (gs.activeBuffs?.speedBoostUntil || 0) - nowMs);
      if (shinyRem > 0) {
        omikujiBuffBadgeEl.textContent = `SHINY: ${Math.ceil(shinyRem / 60000)}M LEFT`;
        omikujiBuffBadgeEl.classList.add('is-owned');
      } else if (xpRem > 0) {
        omikujiBuffBadgeEl.textContent = `XP BOOST: ${Math.ceil(xpRem / 60000)}M LEFT`;
        omikujiBuffBadgeEl.classList.add('is-owned');
      } else if (spdRem > 0) {
        omikujiBuffBadgeEl.textContent = `SPEED: ${Math.ceil(spdRem / 60000)}M LEFT`;
        omikujiBuffBadgeEl.classList.add('is-owned');
      } else {
        omikujiBuffBadgeEl.textContent = omikujiDoneToday ? 'BUFF SPENT' : '15M BUFF READY ★';
        omikujiBuffBadgeEl.classList.toggle('is-owned', !omikujiDoneToday);
      }
    }
    if (omikujiBadgeEl) {
      omikujiBadgeEl.textContent = omikujiDoneToday ? 'DRAWN TODAY ✓' : 'READY TO DRAW';
      omikujiBadgeEl.classList.toggle('is-owned', omikujiDoneToday);
    }
    if (drawOmikujiBtn) {
      drawOmikujiBtn.disabled = omikujiDoneToday;
      drawOmikujiBtn.textContent = omikujiDoneToday ? 'OMIKUJI DRAWN TODAY ✓' : 'DRAW DAILY OMIKUJI';
    }
    if (coronetBlessingBtn) {
      coronetBlessingBtn.textContent = coronetDoneToday
        ? 'CORONET CHARM CLAIMED (+HEAL)'
        : 'CORONET TORII DAILY CHARM ★';
    }
    if (omikujiSlipEl) {
      if (omikujiDoneToday && shState.lastOmikujiId) {
        const slip =
          SHRINE_OMIKUJI_SLIPS.find((s) => s.id === shState.lastOmikujiId) || SHRINE_OMIKUJI_SLIPS[0];
        omikujiSlipEl.innerHTML = `
          <div style="font-family:var(--font-mono,monospace);font-size:0.74rem;font-weight:900;color:#92400e;">${escHtml(slip.rankTitle)}</div>
          <p class="sh-mono-note" style="margin:4px 0 0;color:#334155;">${escHtml(slip.blessing)}</p>
          <div style="margin-top:4px;font-family:var(--font-mono,monospace);font-size:0.64rem;font-weight:800;color:#15803d;">
            GIFT: ${escHtml(slip.buffLabel)} · +₽${slip.rewardMoney} · +${slip.bonusItem.qty}× ${escHtml(slip.bonusItem.name)} · +${slip.friendshipBoost} FRIENDSHIP
          </div>
        `;
      }
    }

    if (pilgrimBadgeEl) {
      pilgrimBadgeEl.textContent = `${shState.pilgrimageVisited.length}/4 VISITED`;
      pilgrimBadgeEl.classList.toggle('is-owned', shState.pilgrimageVisited.length >= 4);
    }
    if (pilgrimageGridEl) {
      pilgrimageGridEl.innerHTML = SHRINE_PILGRIMAGE_DESTS.map((dest) => {
        const visited = shState.pilgrimageVisited.includes(dest.id);
        return `
          <div class="sh-pilgrim-card ${visited ? 'is-visited' : ''}">
            <div style="min-width:0;">
              <div style="font-size:0.72rem;font-weight:900;color:#14532d;">${escHtml(dest.name)}</div>
              <div class="sh-mono-note" style="font-size:0.59rem;color:#475569;">${escHtml(dest.coordsLabel)}${visited ? ' · ✓ VISITED' : ''}</div>
            </div>
            <button type="button" class="pkm-btn pkm-btn--sm ${escHtml(dest.btnClass)}" data-sh-warp-x="${dest.x}" data-sh-warp-y="${dest.y}" data-sh-dest="${escHtml(dest.id)}">
              WARP
            </button>
          </div>
        `;
      }).join('');
    }

    // Amulet Supply Shop Tab (.pkm-shop-row)
    if (discountPillEl) {
      discountPillEl.textContent = `${rank.discountPct}% SHRINE DISCOUNT`;
      discountPillEl.classList.toggle('is-owned', rank.discountPct > 0);
    }
    if (shopListEl) {
      const mult = Math.max(0.75, 1 - rank.discountPct / 100);
      shopListEl.innerHTML = SHRINE_AMULET_SHOP.map((item) => {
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
                <strong style="font-family:var(--font-mono,monospace);font-size:0.72rem;color:#14532d;">${escHtml(costLabel)}</strong>
              </div>
              <button type="button" class="pkm-btn pkm-btn--sm ${item.currency === 'money' ? 'pkm-btn--gold' : 'pkm-btn--green'}" data-sh-buy="${escHtml(item.id)}" ${canAfford ? '' : 'disabled'}>
                BUY
              </button>
            </div>
          </article>
        `;
      }).join('');
      hydrateItemIcons(shopListEl);
    }

    // Ecruteak Sacred Offering Exchange (.pkm-shop-row)
    if (offeredPillEl) {
      offeredPillEl.textContent = `${shState.offeringsMadeTotal} OFFERED`;
      offeredPillEl.classList.toggle('is-owned', shState.offeringsMadeTotal > 0);
    }
    if (offeringListEl) {
      offeringListEl.innerHTML = SHRINE_OFFERINGS.map((rec) => {
        const canOffer = rec.inputs.every((inp) => (gs.bag[inp.bagKey] || 0) >= inp.qty);
        const reqBadges = rec.inputs
          .map((inp) => {
            const have = gs.bag[inp.bagKey] || 0;
            return `<span class="pkm-stock-pill ${have >= inp.qty ? 'is-owned' : ''}">${escHtml(inp.name)} ${have}/${inp.qty}</span>`;
          })
          .join('');
        const outIcon = rec.outputs[0]?.iconKey || 'sitrus_berry';
        return `
          <article class="pkm-shop-row">
            <div class="pkm-shop-row__left">
              <div class="pkm-item-icon-box" style="background:#f0fdf4;">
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
              <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--green" data-sh-offer="${escHtml(rec.id)}" ${canOffer ? '' : 'disabled'}>
                OFFER
              </button>
            </div>
          </article>
        `;
      }).join('');
      hydrateItemIcons(offeringListEl);
    }

    // Oracle License & Chronicle Tab
    if (rankTitleEl) {
      rankTitleEl.textContent = rank.title.toUpperCase();
      rankTitleEl.style.background = rank.badgeColor;
    }
    if (rankDiscountNoteEl) {
      rankDiscountNoteEl.textContent = `${rank.discountPct}% AMULET DISCOUNT`;
    }
    if (rankPtsEl) {
      rankPtsEl.textContent = `${rank.points} / ${rank.nextPoints} PTS`;
    }
    if (rankFillEl) {
      const pct = Math.min(100, Math.round((rank.points / Math.max(1, rank.nextPoints)) * 100));
      rankFillEl.style.width = `${pct}%`;
    }
    if (statChimesEl) statChimesEl.textContent = String(shState.chimesClearedTotal);
    if (statStreakEl) statStreakEl.textContent = `${shState.bestChimeStreak}×`;
    if (statWinsEl) statWinsEl.textContent = String(shState.shrineWins);
    if (statBondEl) statBondEl.textContent = `${shState.celebiBond}/5`;
    if (statOfferedEl) statOfferedEl.textContent = String(shState.offeringsMadeTotal);
    if (statSpiritsEl) statSpiritsEl.textContent = String(shState.spiritsEncounteredTotal);

    if (dailyStampsEl) {
      const stamps = [
        { label: 'Blessing/Omikuji', done: shState.dailyTasksToday.blessing },
        { label: 'Wind-Chime Ritual', done: shState.dailyTasksToday.chime },
        { label: 'Trial/Wild Celebi', done: shState.dailyTasksToday.trial },
      ];
      dailyStampsEl.innerHTML = stamps
        .map(
          (s) =>
            `<span class="sh-stamp-pill ${s.done ? 'is-done' : ''}">${s.done ? '✓' : '○'} ${escHtml(s.label)}</span>`
        )
        .join('');
    }
    if (claimStampBtn) {
      const doneCount =
        (shState.dailyTasksToday.blessing ? 1 : 0) +
        (shState.dailyTasksToday.chime ? 1 : 0) +
        (shState.dailyTasksToday.trial ? 1 : 0);
      claimStampBtn.textContent = shState.dailyStampClaimed
        ? 'STAMP CLAIMED TODAY ✓'
        : `CLAIM ${doneCount}/3 STAMP (+₽300, +5 BP)`;
      claimStampBtn.disabled = shState.dailyStampClaimed;
    }
    if (milestonesEl) {
      const items = [
        { label: 'GS Time-Chime Lit', done: quests.ilexToriiCompleted },
        { label: 'Sanctuary Trial Won', done: shState.shrineWins >= 1 },
        { label: 'Celebi Bond Lv.3+', done: shState.celebiBond >= 3 },
        { label: 'Celebi Max Bond Lv.5', done: shState.celebiBond >= 5 },
        { label: 'First Wind-Chime Clear', done: shState.chimesClearedTotal >= 1 },
        { label: '3+ Chime Streak', done: shState.bestChimeStreak >= 3 },
        { label: 'Offering Exchanged', done: shState.offeringsMadeTotal >= 1 },
        { label: 'Forest Spirit Met', done: shState.spiritsEncounteredTotal >= 1 },
      ];
      milestonesEl.innerHTML = items
        .map(
          (m) => `
            <div class="sh-milestone ${m.done ? 'is-done' : ''}">
              <span>${m.done ? '★' : '○'}</span>
              <span>${escHtml(m.label)}</span>
            </div>
          `
        )
        .join('');
    }
  };

  // Tabs, Trial Switch & Header Chips
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = (btn.getAttribute('data-sh-tab') || 'shrine') as ShrineTab;
      sfx.blip();
      switchTab(t);
    });
  });

  trialTierBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTier = (btn.getAttribute('data-sh-trial') || 'master') as ShrineTrialTier;
      trialTier = nextTier;
      sfx.blip();
      renderState();
    });
  });

  chipGsBtn?.addEventListener('click', () => {
    sfx.blip();
    switchTab('shrine', 'gs-altar');
  });
  chipRankBtn?.addEventListener('click', () => {
    sfx.blip();
    switchTab('chronicle', 'shrine-scroll');
  });

  // Wind-Chime Sequence Mini-Game
  tierBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tid = btn.getAttribute('data-sh-tier') as ShrineChimeTierId;
      if (tid) {
        sfx.blip();
        activeTier = tid;
        resetChimeGame();
        if (chimePromptEl) chimePromptEl.textContent = 'Press LISTEN TO CHIMES [SPACE] to begin this ritual!';
        renderState();
      }
    });
  });

  const startChimeSequence = () => {
    const spec = SHRINE_CHIME_TIERS.find((t) => t.id === activeTier) || SHRINE_CHIME_TIERS[0];
    clearChimeTimers();
    chimePhase = 'playing';
    targetMelody = generateChimeMelody(spec.length);
    playerMelody = [];
    if (listenBtn) listenBtn.disabled = true;
    bellBtns.forEach((b) => {
      b.disabled = true;
    });
    if (chimeStepEl) chimeStepEl.textContent = `LISTEN (${spec.length})`;
    if (chimePromptEl) chimePromptEl.textContent = 'Listen closely to the cedar wind-chimes...';
    chimeStage?.updateState({
      tierId: activeTier,
      phase: 'playing',
      progressCount: 0,
      targetLength: spec.length,
    });
    setHighlightedShrineStation('gs-altar');

    targetMelody.forEach((bellId, idx) => {
      const startMs = 280 + idx * 540;
      const bellSpec = SHRINE_CHIME_BELLS.find((b) => b.id === bellId);
      const pad = bellBtns.find((el) => el.getAttribute('data-sh-bell') === bellId);

      activeTimers.push(
        window.setTimeout(() => {
          if (pad) pad.classList.add('is-lit');
          chimeStage?.updateState({ litBell: bellId });
          chimeStage?.ringBell(bellId);
          if (bellSpec) playBellTone(bellSpec.freqHz);
        }, startMs)
      );
      activeTimers.push(
        window.setTimeout(() => {
          if (pad) pad.classList.remove('is-lit');
          chimeStage?.updateState({ litBell: null });
        }, startMs + 340)
      );
    });

    const inputStartMs = 320 + targetMelody.length * 540;
    activeTimers.push(
      window.setTimeout(() => {
        chimePhase = 'input';
        bellBtns.forEach((b) => {
          b.disabled = false;
        });
        if (chimeStepEl) chimeStepEl.textContent = `0/${targetMelody.length}`;
        if (chimePromptEl) chimePromptEl.textContent = 'Your turn! Press [1]-[4] or tap the Bells in order!';
        chimeStage?.updateState({ phase: 'input', litBell: null });
      }, inputStartMs)
    );
  };

  listenBtn?.addEventListener('click', startChimeSequence);

  const handleBellInput = (bellId: ShrineBellId) => {
    if (chimePhase !== 'input') return;
    const bellSpec = SHRINE_CHIME_BELLS.find((b) => b.id === bellId);
    const btn = bellBtns.find((el) => el.getAttribute('data-sh-bell') === bellId);
    if (bellSpec) playBellTone(bellSpec.freqHz);
    btn?.classList.add('is-lit');
    chimeStage?.updateState({ litBell: bellId });
    chimeStage?.ringBell(bellId);
    activeTimers.push(
      window.setTimeout(() => {
        btn?.classList.remove('is-lit');
        chimeStage?.updateState({ litBell: null });
      }, 220)
    );

    playerMelody.push(bellId);
    const evalRes = evaluateChimeMelody(playerMelody, targetMelody);

    if (!evalRes.correctPrefix) {
      sfx.bump();
      recordChimeRitualMiss();
      chimeStage?.triggerHarmonyBurst('DISSONANCE!', '#f87171');
      if (chimePromptEl) chimePromptEl.textContent = 'Off-key chime! Streak reset — press LISTEN [SPACE] to try again.';
      setDialogue('Maiden Sayo', 'The harmony slipped a note—listen closely and echo the bells in order!');
      resetChimeGame();
      renderState();
      return;
    }

    if (chimeStepEl) chimeStepEl.textContent = `${playerMelody.length}/${targetMelody.length}`;
    chimeStage?.updateState({ progressCount: playerMelody.length });

    if (evalRes.matched) {
      const res = recordChimeRitualWin(activeTier);
      resetChimeGame();
      chimeStage?.triggerHarmonyBurst(res.streak >= 2 ? `HARMONY ×${res.streak}!` : 'HARMONY!', '#86efac');
      if (chimePromptEl) chimePromptEl.textContent = res.message;
      setDialogue('Maiden Sayo', res.message);
      triggerShrineBlessing('HARMONY!', '#86efac', 'chime', 'gs-altar');
      renderState();
    }
  };

  bellBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const bellId = btn.getAttribute('data-sh-bell') as ShrineBellId;
      if (bellId) handleBellInput(bellId);
    });
  });

  const bellKeyMap: Record<string, ShrineBellId> = {
    '1': 'leaf',
    '2': 'breeze',
    '3': 'moon',
    '4': 'gold',
  };
  const onKeyDown = (ev: KeyboardEvent) => {
    if (activeTab !== 'chimes') return;
    if (ev.code === 'Space' || ev.key === ' ') {
      if (chimePhase === 'idle') {
        ev.preventDefault();
        startChimeSequence();
      }
      return;
    }
    const mapped = bellKeyMap[ev.key];
    if (mapped && chimePhase === 'input') {
      ev.preventDefault();
      handleBellInput(mapped);
    }
  };
  window.addEventListener('keydown', onKeyDown);

  const onRootClick = (ev: Event) => {
    const target = ev.target as HTMLElement | null;

    const leadBtn = target?.closest<HTMLButtonElement>('[data-sh-lead]');
    if (leadBtn) {
      const idx = Number(leadBtn.getAttribute('data-sh-lead'));
      if (!Number.isNaN(idx)) {
        sfx.select();
        gameStore.setLeadPartyMember(idx);
        const leadName = gameStore.getState().party[0]?.name || 'Lead Pokémon';
        setDialogue('Maiden Sayo', `${leadName} stepped forward as Party Lead!`);
      }
      return;
    }

    if (target?.closest('#sh-spirit-call-btn')) {
      const res = callForestSpirit();
      setHighlightedShrineStation('gs-altar');
      if (res.ok && res.spirit) {
        triggerShrineBlessing(`${res.spirit.name.toUpperCase()}!`, '#86efac', 'chime', 'gs-altar');
      }
      setDialogue('Maiden Sayo', res.message);
      renderState();
      return;
    }

    if (target?.closest('#sh-spirit-battle-btn')) {
      const sh = loadShrineState();
      const gs = gameStore.getState();
      const spId = sh.pendingSpiritSpeciesId || 'pikachu';
      const detail = buildShrineSpiritEncounterDetail(
        spId,
        Math.max(18, gs.party[0]?.level || 22),
        sh.pendingSpiritFromSymphony
      );
      consumePendingShrineSpirit();
      sfx.confirm();
      setHighlightedShrineStation('gs-altar');
      window.dispatchEvent(new CustomEvent('town:wild-encounter', { detail }));
      renderState();
      return;
    }

    const warpBtn = target?.closest<HTMLButtonElement>('[data-sh-warp-x]');
    if (warpBtn) {
      const x = Number(warpBtn.getAttribute('data-sh-warp-x') || '68');
      const y = Number(warpBtn.getAttribute('data-sh-warp-y') || '94');
      const destId = warpBtn.getAttribute('data-sh-dest') || undefined;
      warpToTownShrine(x, y, destId);
      return;
    }

    const buyBtn = target?.closest<HTMLButtonElement>('[data-sh-buy]');
    if (buyBtn) {
      const itemId = buyBtn.getAttribute('data-sh-buy');
      if (itemId) {
        const res = buyShrineShopItem(itemId, currentDiscountPct);
        setHighlightedShrineStation('shrine-amulet-shop');
        if (res.ok) triggerShrineBlessing('BLESSED AMULET!', '#fde047', 'gs', 'shrine-amulet-shop');
        setDialogue('Maiden Sayo', res.message);
        renderState();
      }
      return;
    }

    const offerBtn = target?.closest<HTMLButtonElement>('[data-sh-offer]');
    if (offerBtn) {
      const recipeId = offerBtn.getAttribute('data-sh-offer');
      if (recipeId) {
        const res = exchangeShrineOffering(recipeId);
        setHighlightedShrineStation('shrine-amulet-shop');
        if (res.ok) triggerShrineBlessing('OFFERING BLESSED!', '#86efac', 'gs', 'shrine-amulet-shop');
        setDialogue('Maiden Sayo', res.message);
        renderState();
      }
      return;
    }

    const walkBtn = target?.closest<HTMLButtonElement>('[data-sh-walk]');
    if (walkBtn) {
      const propId = walkBtn.getAttribute('data-sh-walk');
      if (propId === 'exit') {
        window.location.href = '/';
        return;
      }
      if (propId) {
        sfx.blip();
        setHighlightedShrineStation(propId);
        const labelBtn = document.querySelector<HTMLButtonElement>(`.town-label[data-id="${propId}"]`);
        labelBtn?.click();
      }
    }
  };
  root.addEventListener('click', onRootClick);

  healBtn?.addEventListener('click', () => {
    const res = useShrineSpiritBasin();
    setHighlightedShrineStation('purification-basin');
    triggerShrineBlessing('PURIFIED!', '#5eead4', 'water', 'purification-basin');
    setDialogue('Maiden Sayo', res.message);
    renderState();
  });

  battleBtn?.addEventListener('click', () => {
    const gs = gameStore.getState();
    const quests = loadWorldSideQuests();
    const leadLv = Math.max(18, gs.party[0]?.level || 24);
    const useMaster = quests.ilexToriiCompleted && trialTier === 'master';
    const trainer = useMaster
      ? buildShrineMasterTrainer(leadLv)
      : buildIlexShrineGuardianTrainer(leadLv);
    sfx.select();
    setHighlightedShrineStation('guardian-gardevoir');
    triggerShrineBlessing('ILEX TRIAL!', '#86efac', 'battle', 'guardian-gardevoir');
    window.dispatchEvent(new CustomEvent('town:trainer-battle', { detail: { trainer } }));
  });

  summonBtn?.addEventListener('click', () => {
    const quests = loadWorldSideQuests();
    if (!quests.ilexToriiCompleted) return;
    markShrineDailyTask('trial');
    sfx.catchSuccess();
    setHighlightedShrineStation('gs-altar');
    triggerShrineBlessing('CELEBI APPEARS!', '#86efac', 'gs', 'gs-altar');
    setDialogue('Celebi', 'The GS Time-Chime rings across epochs—Wild Celebi emerges before the shrine!');
    window.dispatchEvent(
      new CustomEvent('town:wild-encounter', {
        detail: {
          habitat: 'static',
          forcedSpecies: 'celebi',
          zoneName: 'Sacred Ilex Time-Shrine',
          zoneIcon: '🍃',
        },
      })
    );
    renderState();
  });

  celebiBtn?.addEventListener('click', () => {
    const res = offerToShrineCelebi();
    setHighlightedShrineStation('shrine-celebi');
    triggerShrineBlessing('CELEBI ♥', '#fb7185', 'heart', 'shrine-celebi');
    setDialogue('Celebi', res.message);
    renderState();
  });

  celebiGiftBtn?.addEventListener('click', () => {
    const res = claimCelebiTimeDewGift();
    setHighlightedShrineStation('shrine-celebi');
    if (res.ok) {
      triggerShrineBlessing('TIMELESS DEW ★', '#fde047', 'heart', 'shrine-celebi');
    }
    setDialogue('Celebi', res.message);
    renderState();
  });

  drawOmikujiBtn?.addEventListener('click', () => {
    const res = drawDailyOmikuji();
    setHighlightedShrineStation('omikuji-stand');
    triggerShrineBlessing(res.slip.id.toUpperCase(), '#fde047', 'omikuji', 'omikuji-stand');
    setDialogue('Maiden Sayo', res.message);
    renderState();
  });

  coronetBlessingBtn?.addEventListener('click', () => {
    const res = claimEastCoronetToriiBlessing();
    markShrineDailyTask('blessing');
    setHighlightedShrineStation('omikuji-stand');
    triggerShrineBlessing('CORONET CHARM!', '#4ade80', 'gs', 'omikuji-stand');
    setDialogue('Maiden Sayo', res.message);
    renderState();
  });

  claimStampBtn?.addEventListener('click', () => {
    const res = claimShrineDailyStamp();
    setHighlightedShrineStation('shrine-scroll');
    if (res.ok) {
      triggerShrineBlessing('3/3 STAMP BONUS!', '#fde047', 'gs', 'shrine-scroll');
    }
    setDialogue('Maiden Sayo', res.message);
    renderState();
  });

  const onSideQuestUpdate = () => renderState();
  const onFocusSection = (ev: Event) => {
    const detail = (
      ev as CustomEvent<{ tab?: ShrineTab; station?: string; propId?: string; speaker?: string; message?: string }>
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
    if (detail.trainerId === ILEX_TORII_TRAINER_ID) {
      recordShrineBattleWin(false);
      sfx.catchSuccess();
      triggerShrineBlessing('GS TIME-CHIME LIT!', '#fde047', 'battle', 'gs-altar');
      setDialogue(
        'Celebi',
        'Time flows in harmony! Key Item GS Time-Chime awakened (+2 Luxury Balls, +2 Sitrus Berries, +10 BP) — Wild Celebi Summon unlocked!'
      );
      renderState();
    } else if (detail.trainerId === SHRINE_MASTER_TRAINER_ID) {
      recordShrineBattleWin(true);
      sfx.catchSuccess();
      triggerShrineBlessing('+12 BP ORACLE!', '#fde047', 'battle', 'guardian-gardevoir');
      setDialogue('Celebi', 'Timeless Sanctuary 3v3 Cleared! Earned +₽520 & +12 BP!');
      renderState();
    }
  };

  const unsubStore = gameStore.subscribe((st) => renderState(st));
  window.addEventListener('town:side-quest-updated', onSideQuestUpdate);
  window.addEventListener('town:shrine-updated', onSideQuestUpdate);
  window.addEventListener('town:shrine-action', onFocusSection);
  window.addEventListener('town:trainer-battle-ended', onBattleEnded);

  renderPortraits();
  switchTab('shrine');
  renderState();

  return () => {
    clearChimeTimers();
    chimeStage?.destroy();
    window.removeEventListener('keydown', onKeyDown);
    root.removeEventListener('click', onRootClick);
    unsubStore();
    window.removeEventListener('town:side-quest-updated', onSideQuestUpdate);
    window.removeEventListener('town:shrine-updated', onSideQuestUpdate);
    window.removeEventListener('town:shrine-action', onFocusSection);
    window.removeEventListener('town:trainer-battle-ended', onBattleEnded);
  };
}
