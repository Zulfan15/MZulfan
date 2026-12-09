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
  buyShrineShopItem,
  claimShrineDailyStamp,
  drawDailyOmikuji,
  evaluateChimeMelody,
  generateChimeMelody,
  getShrineKeeperRank,
  loadShrineState,
  markShrineDailyTask,
  offerToShrineCelebi,
  recordChimeRitualWin,
  recordShrineBattleWin,
  SHRINE_AMULET_SHOP,
  SHRINE_CHIME_BELLS,
  SHRINE_CHIME_TIERS,
  SHRINE_DAILY_CHIME_LIMIT,
  SHRINE_MASTER_TRAINER_ID,
  SHRINE_OMIKUJI_SLIPS,
  useShrineSpiritBasin,
  type ShrineBellId,
  type ShrineChimeTierId,
} from '../shrineSystems';
import {
  setHighlightedShrineStation,
  syncShrineVisualState,
  triggerShrineBlessing,
} from '../../engine/shrineScene';

type ShrineTab = 'shrine' | 'chimes' | 'omikuji' | 'amulets' | 'chronicle';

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

function warpToTownShrine(x: number, y: number) {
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
  const bossTitleEl = document.getElementById('sh-boss-title');
  const bossRosterEl = document.getElementById('sh-boss-roster');
  const questDescEl = document.getElementById('sh-quest-desc');
  const battleBtn = document.getElementById('sh-battle-btn') as HTMLButtonElement | null;
  const summonBtn = document.getElementById('sh-summon-btn') as HTMLButtonElement | null;
  const celebiHeartsEl = document.getElementById('sh-celebi-hearts');
  const celebiNextEl = document.getElementById('sh-celebi-next');
  const celebiStatusEl = document.getElementById('sh-celebi-status');
  const celebiBtn = document.getElementById('sh-celebi-btn') as HTMLButtonElement | null;

  // Chime Ritual
  const chimeTodayEl = document.getElementById('sh-chime-today');
  const chimeTotalEl = document.getElementById('sh-chime-total');
  const chimeStepEl = document.getElementById('sh-chime-step');
  const tierBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-sh-tier]'));
  const tierDescEl = document.getElementById('sh-tier-desc');
  const bellBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-sh-bell]'));
  const chimePromptEl = document.getElementById('sh-chime-prompt');
  const listenBtn = document.getElementById('sh-listen-btn') as HTMLButtonElement | null;

  // Omikuji, Amulets, Chronicle
  const omikujiBadgeEl = document.getElementById('sh-omikuji-badge');
  const omikujiSlipEl = document.getElementById('sh-omikuji-slip');
  const drawOmikujiBtn = document.getElementById('sh-draw-omikuji-btn') as HTMLButtonElement | null;
  const coronetBlessingBtn = document.getElementById('sh-coronet-blessing-btn') as HTMLButtonElement | null;
  const discountPillEl = document.getElementById('sh-discount-pill');
  const shopListEl = document.getElementById('sh-shop-list');
  const rankTitleEl = document.getElementById('sh-rank-title');
  const rankPtsEl = document.getElementById('sh-rank-pts');
  const rankFillEl = document.getElementById('sh-rank-fill');
  const dailyStampsEl = document.getElementById('sh-daily-stamps');
  const claimStampBtn = document.getElementById('sh-claim-stamp-btn') as HTMLButtonElement | null;
  const milestonesEl = document.getElementById('sh-milestones-grid');

  const dlgSpeakerEl = document.getElementById('sh-dialogue-speaker');
  const dlgTextEl = document.getElementById('sh-dialogue-text');

  let currentDiscountPct = 0;
  let activeTier: ShrineChimeTierId = 'novice_breeze';
  let chimePhase: 'idle' | 'playing' | 'input' = 'idle';
  let targetMelody: ShrineBellId[] = [];
  let playerMelody: ShrineBellId[] = [];
  let activeTimers: number[] = [];

  const clearChimeTimers = () => {
    for (const tid of activeTimers) {
      window.clearTimeout(tid);
    }
    activeTimers = [];
    bellBtns.forEach((b) => b.classList.remove('is-lit'));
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
  };

  const setDialogue = (speaker: string, text: string) => {
    if (dlgSpeakerEl) dlgSpeakerEl.textContent = `${speaker}: `;
    if (dlgTextEl) dlgTextEl.textContent = text;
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
    tabBtns.forEach((btn) => {
      const match = btn.getAttribute('data-sh-tab') === next;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });
    panes.forEach((pane) => {
      const match = pane.getAttribute('data-sh-pane') === next;
      pane.hidden = !match;
    });
    setHighlightedShrineStation(focusPropId || tabDefaultStation[next]);
  };

  const renderState = (gs: GameState = gameStore.getState()) => {
    const quests = loadWorldSideQuests();
    const shState = loadShrineState();
    const now = new Date();
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const celebiDoneToday = shState.celebiCareDate === todayKey;
    const omikujiDoneToday = shState.omikujiDate === todayKey;

    syncShrineVisualState({
      gsChimeLit: quests.ilexToriiCompleted,
      celebiFed: celebiDoneToday,
      omikujiDrawn: omikujiDoneToday,
    });

    const rank = getShrineKeeperRank({
      ilexToriiCompleted: quests.ilexToriiCompleted,
      celebiBond: shState.celebiBond,
      shrineWins: shState.shrineWins,
      chimesClearedTotal: shState.chimesClearedTotal,
    });
    currentDiscountPct = rank.discountPct;

    if (gsChipEl) gsChipEl.textContent = quests.ilexToriiCompleted ? 'LIT ★' : 'SEALED';
    if (rankChipEl) rankChipEl.textContent = rank.discountPct > 0 ? `${rank.title.toUpperCase()} (-${rank.discountPct}%)` : rank.title.toUpperCase();
    if (chimeChipEl) chimeChipEl.textContent = String(shState.chimesClearedTotal);
    if (bpChipEl) bpChipEl.textContent = String(gs.bp || 0);
    if (walletChipEl) walletChipEl.textContent = `₽${gs.pokedollars}`;

    if (lcdGsEl) lcdGsEl.textContent = quests.ilexToriiCompleted ? 'ACTIVE' : 'SEALED';
    if (lcdCelebiEl) lcdCelebiEl.textContent = `${shState.celebiBond}/5`;
    if (lcdOmikujiEl) lcdOmikujiEl.textContent = omikujiDoneToday ? 'DRAWN' : 'READY';
    if (lcdWinsEl) lcdWinsEl.textContent = String(shState.shrineWins);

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
              <button type="button" class="pkm-pk-chip ${isLead ? 'is-active' : ''}" data-sh-lead="${idx}" title="Set ${escHtml(mon.name)} as Party Lead">
                <canvas width="24" height="24" data-mini-sid="${escHtml(mon.speciesId)}" data-mini-type="${escHtml(mon.type)}" data-mini-col="${escHtml(mon.color)}" data-mini-shiny="${mon.isShiny ? '1' : '0'}"></canvas>
                <span><strong>${escHtml(mon.name)}</strong> Lv.${mon.level} · ${hpPct}%</span>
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

    // Active Shrine Boss Roster
    const leadLv = Math.max(18, gs.party[0]?.level || 24);
    const activeTrainer = quests.ilexToriiCompleted
      ? buildShrineMasterTrainer(leadLv)
      : buildIlexShrineGuardianTrainer(leadLv);

    if (bossTitleEl) {
      bossTitleEl.textContent = quests.ilexToriiCompleted
        ? 'TIMELESS SANCTUARY · 3V3 GUARDIAN TRIAL (+₽520 & +12 BP)'
        : 'ILEX TORII TIME TRIAL · 2V2 GUARDIANS (+₽400 & GS TIME-CHIME)';
    }
    if (bossRosterEl) {
      bossRosterEl.innerHTML = activeTrainer.team
        .map((mon) => {
          const secondPill =
            mon.critterId === 'gardevoir'
              ? '<span class="pkm-type pkm-type--fairy">FAIRY</span>'
              : mon.critterId === 'latias'
                ? '<span class="pkm-type pkm-type--psychic">PSYCHIC</span>'
                : mon.critterId === 'celebi'
                  ? '<span class="pkm-type pkm-type--psychic">PSYCHIC</span>'
                  : '';
          const mainTypeClass = mon.type.toLowerCase();
          return `
            <div class="sh-scout-card">
              <canvas width="28" height="28" data-scout-sid="${escHtml(mon.critterId || 'celebi')}" data-scout-type="${escHtml(mon.type)}" style="width:26px;height:26px;image-rendering:pixelated;flex-shrink:0;"></canvas>
              <div class="sh-scout-meta">
                <span class="sh-scout-name">${escHtml(mon.name)} <span style="font-family:var(--font-mono,monospace);color:#475569;">Lv.${mon.level}</span></span>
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
          speciesId: cv.dataset.scoutSid || 'celebi',
          type: cv.dataset.scoutType || 'Grass',
        });
      });
    }

    if (questDescEl) {
      questDescEl.innerHTML = quests.ilexToriiCompleted
        ? '<strong>GS Time-Chime Awakened!</strong> Ring the sacred chime anytime to summon Wild Celebi, or rematch the 3v3 Timeless Sanctuary Squad for +₽520 &amp; +12 BP!'
        : 'Defeat Guardian Celebi’s 2v2 duo to awaken Key Item <strong>GS Time-Chime</strong> (+2 Luxury Balls, +2 Sitrus Berries &amp; +10 BP) and unlock Wild Celebi summoning!';
    }
    if (battleBtn) {
      battleBtn.textContent = quests.ilexToriiCompleted
        ? 'MASTER REMATCH 3V3 (+12 BP)'
        : 'CHALLENGE ILEX TRIAL 2V2';
    }
    if (summonBtn) {
      summonBtn.disabled = !quests.ilexToriiCompleted;
      summonBtn.textContent = quests.ilexToriiCompleted
        ? 'RING GS CHIME -> SUMMON WILD CELEBI'
        : 'SUMMON WILD CELEBI (WIN TRIAL FIRST)';
    }

    // Celebi 5-Heart Bond Bar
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
      celebiStatusEl.textContent = celebiDoneToday
        ? 'Celebi is glowing peacefully today! Click anytime to heal Party 100%.'
        : 'Offer Celebi a forest berry treat for +₽150, Lead Bond +6, Celebi ♥ +1 & Full Heal!';
    }
    if (celebiBtn) {
      celebiBtn.textContent = celebiDoneToday ? 'PET CELEBI (+HEAL)' : 'OFFER TREAT (+₽150)';
    }

    // Chime Ritual Tab
    if (chimeTodayEl) chimeTodayEl.textContent = `${Math.min(SHRINE_DAILY_CHIME_LIMIT, shState.chimesClearedToday)}/${SHRINE_DAILY_CHIME_LIMIT} BOUNTIES`;
    if (chimeTotalEl) chimeTotalEl.textContent = String(shState.chimesClearedTotal);
    const tierSpec = SHRINE_CHIME_TIERS.find((t) => t.id === activeTier) || SHRINE_CHIME_TIERS[0];
    if (tierDescEl) tierDescEl.textContent = `${tierSpec.name} · ${tierSpec.desc}`;
    tierBtns.forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-sh-tier') === activeTier);
    });

    // Omikuji Tab
    if (omikujiBadgeEl) {
      omikujiBadgeEl.textContent = omikujiDoneToday ? 'DRAWN TODAY ✓' : 'READY TO DRAW';
      omikujiBadgeEl.classList.toggle('is-owned', omikujiDoneToday);
    }
    if (drawOmikujiBtn) {
      drawOmikujiBtn.disabled = omikujiDoneToday;
      drawOmikujiBtn.textContent = omikujiDoneToday ? 'OMIKUJI DRAWN TODAY ✓' : 'DRAW DAILY OMIKUJI';
    }
    if (omikujiSlipEl) {
      if (omikujiDoneToday && shState.lastOmikujiId) {
        const slip =
          SHRINE_OMIKUJI_SLIPS.find((s) => s.id === shState.lastOmikujiId) || SHRINE_OMIKUJI_SLIPS[0];
        omikujiSlipEl.innerHTML = `
          <div style="font-family:var(--font-mono,monospace);font-size:0.74rem;font-weight:900;color:#92400e;">${escHtml(slip.rankTitle)}</div>
          <p style="margin:4px 0 0;font-family:var(--font-sans,sans-serif);font-size:0.74rem;color:#334155;">${escHtml(slip.blessing)}</p>
          <div style="margin-top:4px;font-family:var(--font-mono,monospace);font-size:0.64rem;font-weight:800;color:#15803d;">
            GIFT: +₽${slip.rewardMoney} · +${slip.bonusItem.qty}× ${escHtml(slip.bonusItem.name)} · +${slip.friendshipBoost} FRIENDSHIP
          </div>
        `;
      }
    }

    // Amulet Supply Shop Tab
    if (discountPillEl) {
      discountPillEl.textContent = `${rank.discountPct}% SHRINE DISCOUNT`;
      discountPillEl.classList.toggle('is-owned', rank.discountPct > 0);
    }
    if (shopListEl) {
      const mult = Math.max(0.75, 1 - rank.discountPct / 100);
      shopListEl.innerHTML = SHRINE_AMULET_SHOP.map((item) => {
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
              <button type="button" class="pkm-btn pkm-btn--sm ${item.currency === 'money' ? 'pkm-btn--gold' : 'pkm-btn--green'}" data-sh-buy="${escHtml(item.id)}" ${canAfford ? '' : 'disabled'}>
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
      rankPtsEl.textContent = `${rank.points} / ${rank.nextPoints} PTS · CHIMES: ${shState.chimesClearedTotal}`;
    }
    if (rankFillEl) {
      const pct = Math.min(100, Math.round((rank.points / Math.max(1, rank.nextPoints)) * 100));
      rankFillEl.style.width = `${pct}%`;
    }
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
        { label: 'Sanctuary 3v3 Won', done: shState.shrineWins >= 1 },
        { label: 'Celebi Bond Lv.3+', done: shState.celebiBond >= 3 },
        { label: 'Celebi Max Bond Lv.5', done: shState.celebiBond >= 5 },
        { label: 'First Wind-Chime Clear', done: shState.chimesClearedTotal >= 1 },
        { label: '4+ Wind-Chimes Cleared', done: shState.chimesClearedTotal >= 4 },
        { label: 'Daily Omikuji Drawn', done: Boolean(shState.lastOmikujiId) },
        { label: 'Temizuya Spring Used', done: Boolean(shState.basinDate) },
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

  // Tabs & Header Chips
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = (btn.getAttribute('data-sh-tab') || 'shrine') as ShrineTab;
      sfx.blip();
      switchTab(t);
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
        resetChimeGame();
        activeTier = tid;
        if (chimePromptEl) chimePromptEl.textContent = 'Press LISTEN TO CHIMES to start this ritual!';
        renderState();
      }
    });
  });

  listenBtn?.addEventListener('click', () => {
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
    setHighlightedShrineStation('gs-altar');

    targetMelody.forEach((bellId, idx) => {
      const startMs = 280 + idx * 540;
      const bellSpec = SHRINE_CHIME_BELLS.find((b) => b.id === bellId);
      const pad = bellBtns.find((el) => el.getAttribute('data-sh-bell') === bellId);

      activeTimers.push(
        window.setTimeout(() => {
          if (pad) pad.classList.add('is-lit');
          if (bellSpec) playBellTone(bellSpec.freqHz);
        }, startMs)
      );
      activeTimers.push(
        window.setTimeout(() => {
          if (pad) pad.classList.remove('is-lit');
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
        if (chimePromptEl) chimePromptEl.textContent = 'Your turn! Click the Bells in the exact order!';
      }, inputStartMs)
    );
  });

  bellBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (chimePhase !== 'input') return;
      const bellId = btn.getAttribute('data-sh-bell') as ShrineBellId;
      if (!bellId) return;

      const bellSpec = SHRINE_CHIME_BELLS.find((b) => b.id === bellId);
      if (bellSpec) playBellTone(bellSpec.freqHz);
      btn.classList.add('is-lit');
      activeTimers.push(window.setTimeout(() => btn.classList.remove('is-lit'), 220));

      playerMelody.push(bellId);
      const evalRes = evaluateChimeMelody(playerMelody, targetMelody);

      if (!evalRes.correctPrefix) {
        sfx.bump();
        if (chimePromptEl) chimePromptEl.textContent = 'Off-key chime! Press LISTEN TO CHIMES to try again.';
        setDialogue('GS Ball Altar', 'The harmony slipped a note—listen closely and try again!');
        resetChimeGame();
        return;
      }

      if (chimeStepEl) chimeStepEl.textContent = `${playerMelody.length}/${targetMelody.length}`;

      if (evalRes.matched) {
        const res = recordChimeRitualWin(activeTier);
        resetChimeGame();
        if (chimePromptEl) chimePromptEl.textContent = res.message;
        setDialogue('GS Ball Altar', res.message);
        triggerShrineBlessing('HARMONY!', '#86efac', 'chime', 'gs-altar');
        renderState();
      }
    });
  });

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

    const warpBtn = target?.closest<HTMLButtonElement>('[data-sh-warp-x]');
    if (warpBtn) {
      const x = Number(warpBtn.getAttribute('data-sh-warp-x') || '68');
      const y = Number(warpBtn.getAttribute('data-sh-warp-y') || '94');
      warpToTownShrine(x, y);
      return;
    }

    const buyBtn = target?.closest<HTMLButtonElement>('[data-sh-buy]');
    if (buyBtn) {
      const itemId = buyBtn.getAttribute('data-sh-buy');
      if (itemId) {
        const res = buyShrineShopItem(itemId, currentDiscountPct);
        setHighlightedShrineStation('shrine-amulet-shop');
        if (res.ok) triggerShrineBlessing('BLESSED AMULET!', '#fde047', 'gs', 'shrine-amulet-shop');
        setDialogue('Amulet Counter', res.message);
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
    setDialogue('Temizuya Basin', res.message);
    renderState();
  });

  battleBtn?.addEventListener('click', () => {
    const gs = gameStore.getState();
    const quests = loadWorldSideQuests();
    const leadLv = Math.max(18, gs.party[0]?.level || 24);
    const trainer = quests.ilexToriiCompleted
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
    setDialogue('GS Ball Altar', 'The GS Time-Chime chimes across epochs—Wild Celebi emerges before the shrine!');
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

  drawOmikujiBtn?.addEventListener('click', () => {
    const res = drawDailyOmikuji();
    setHighlightedShrineStation('omikuji-stand');
    triggerShrineBlessing(res.slip.id.toUpperCase(), '#fde047', 'omikuji', 'omikuji-stand');
    setDialogue('Omikuji Stand', res.message);
    renderState();
  });

  coronetBlessingBtn?.addEventListener('click', () => {
    const res = claimEastCoronetToriiBlessing();
    markShrineDailyTask('blessing');
    setHighlightedShrineStation('omikuji-stand');
    triggerShrineBlessing('CORONET CHARM!', '#4ade80', 'gs', 'omikuji-stand');
    setDialogue('Coronet Vermilion Torii', res.message);
    renderState();
  });

  claimStampBtn?.addEventListener('click', () => {
    const res = claimShrineDailyStamp();
    setHighlightedShrineStation('shrine-scroll');
    if (res.ok) {
      triggerShrineBlessing('3/3 STAMP BONUS!', '#fde047', 'gs', 'shrine-scroll');
    }
    setDialogue('Johto Chronicle Desk', res.message);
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
        'Guardian Celebi',
        'Time flows in harmony! Key Item GS Time-Chime awakened (+2 Luxury Balls, +2 Sitrus Berries, +10 BP) — Wild Celebi Summon unlocked!'
      );
      renderState();
    } else if (detail.trainerId === SHRINE_MASTER_TRAINER_ID) {
      recordShrineBattleWin(true);
      sfx.catchSuccess();
      triggerShrineBlessing('+12 BP ORACLE!', '#fde047', 'battle', 'guardian-gardevoir');
      setDialogue('Guardian Celebi', 'Timeless Sanctuary 3v3 Cleared! Earned +₽520 & +12 BP!');
      renderState();
    }
  };

  const unsubStore = gameStore.subscribe((st) => renderState(st));
  window.addEventListener('town:side-quest-updated', onSideQuestUpdate);
  window.addEventListener('town:shrine-updated', onSideQuestUpdate);
  window.addEventListener('town:shrine-action', onFocusSection);
  window.addEventListener('town:trainer-battle-ended', onBattleEnded);

  switchTab('shrine');
  renderState();

  return () => {
    clearChimeTimers();
    root.removeEventListener('click', onRootClick);
    unsubStore();
    window.removeEventListener('town:side-quest-updated', onSideQuestUpdate);
    window.removeEventListener('town:shrine-updated', onSideQuestUpdate);
    window.removeEventListener('town:shrine-action', onFocusSection);
    window.removeEventListener('town:trainer-battle-ended', onBattleEnded);
  };
}
