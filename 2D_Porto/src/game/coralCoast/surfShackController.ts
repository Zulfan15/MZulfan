import { gameStore, type GameState } from '../store';
import { sfx } from '../sfx';
import { renderPokemonItemIcon } from '../pokemonItemIcons';
import { renderPokemonMiniSprite } from '../pokemonSpriteHelper';
import { createMantineSurfStage, type MantineSurfStageHandle } from './mantineSurfCanvas';
import { createBeachVolleyStage, type BeachVolleyStageHandle } from './beachVolleyCanvas';
import {
  MANTINE_COURSES,
  SHELL_BELL_RECIPES,
  SURF_COAST_WARPS,
  SURF_KAHUNA_TRAINER_ID,
  SURF_SHACK_SHOP,
  buildSurfKahunaTrainer,
  buySurfShackItem,
  claimSurfTrialVictory,
  computeSurfDiscountedCost,
  craftSurfShackRecipe,
  getSurfRank,
  loadSurfShackState,
  recordMantineSurfRun,
  recordVolleyMatch,
  tendShackSamurott,
  useFreshRinseBasin,
} from './surfShackSystems';
import {
  renderMantineMascotPortrait,
  renderSurfKaiPortrait,
  setHighlightedSurfShackStation,
  syncSurfShackVisualState,
  triggerSurfShackPulse,
} from '../../engine/surfShackScene';

type SurfShackTab = 'surf' | 'volley' | 'gear' | 'battle' | 'log';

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

function warpToCoastalOverworld(x: number, y: number, autoSurf: boolean) {
  sfx.door();
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.setItem('town:respawn', `${x},${y},${x <= 15 ? 'left' : 'down'}`);
    sessionStorage.setItem('town:fly_anim', '1');
    if (autoSurf) {
      sessionStorage.setItem('town:auto_surf', '1');
    } else {
      sessionStorage.removeItem('town:auto_surf');
    }
  }
  window.location.href = '/';
}

export function initSurfShackPage(): (() => void) | null {
  const root = document.getElementById('surf-shack-root');
  if (!root) return null;

  hydrateItemIcons(root);

  const tabBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-ss-tab]'));
  const panes = Array.from(root.querySelectorAll<HTMLElement>('[data-ss-pane]'));

  const rankChipEl = root.querySelector<HTMLElement>('#ss-rank-chip');
  const bestChipEl = root.querySelector<HTMLElement>('#ss-best-chip');
  const bpChipEl = root.querySelector<HTMLElement>('#ss-bp-chip');
  const walletChipEl = root.querySelector<HTMLElement>('#ss-wallet-chip');

  const speakerEl = root.querySelector<HTMLElement>('#ss-dialogue-speaker');
  const dialogueTextEl = root.querySelector<HTMLElement>('#ss-dialogue-text');
  const speakerPortraitCanvas = root.querySelector<HTMLCanvasElement>('#ss-speaker-portrait');
  const vsKaiPortraitCanvas = root.querySelector<HTMLCanvasElement>('#ss-vs-kai-portrait');
  const logKaiPortraitCanvas = root.querySelector<HTMLCanvasElement>('#ss-log-portrait');

  // Mantine Surf controls
  const mantineCanvas = root.querySelector<HTMLCanvasElement>('#ss-mantine-canvas');
  const mantineCoursesEl = root.querySelector<HTMLElement>('#ss-course-list');
  const mantineStartBtn = root.querySelector<HTMLButtonElement>('#ss-mantine-start');
  const mantineActionBtn = root.querySelector<HTMLButtonElement>('#ss-mantine-action');
  const mantineScoreEl = root.querySelector<HTMLElement>('#ss-mantine-score');
  const mantineComboEl = root.querySelector<HTMLElement>('#ss-mantine-combo');
  const mantineTimeEl = root.querySelector<HTMLElement>('#ss-mantine-time');
  const mantineStatusEl = root.querySelector<HTMLElement>('#ss-mantine-status');

  // Volleyball controls
  const volleyCanvas = root.querySelector<HTMLCanvasElement>('#ss-volley-canvas');
  const volleyStartBtn = root.querySelector<HTMLButtonElement>('#ss-volley-start');
  const volleyHitBtn = root.querySelector<HTMLButtonElement>('#ss-volley-hit');
  const volleyScoreEl = root.querySelector<HTMLElement>('#ss-volley-score');
  const volleyRallyEl = root.querySelector<HTMLElement>('#ss-volley-rally');
  const volleyStatusEl = root.querySelector<HTMLElement>('#ss-volley-status');

  // Gear / Shop / Workbench
  const discountPillEl = root.querySelector<HTMLElement>('#ss-discount-pill');
  const shopListEl = root.querySelector<HTMLElement>('#ss-shop-list');
  const craftListEl = root.querySelector<HTMLElement>('#ss-craft-list');

  // Battle & Party Squad
  const partyRowEl = root.querySelector<HTMLElement>('#ss-party-row');
  const rinseBtn = root.querySelector<HTMLButtonElement>('#ss-rinse-btn');
  const battleBtn = root.querySelector<HTMLButtonElement>('#ss-battle-btn');
  const kaiRosterEl = root.querySelector<HTMLElement>('#ss-kai-roster');
  const battleWinsEl = root.querySelector<HTMLElement>('#ss-kai-wins');

  // Coast Log & Warps
  const logRankTitleEl = root.querySelector<HTMLElement>('#ss-log-rank-title');
  const logProgressFillEl = root.querySelector<HTMLElement>('#ss-log-progress-fill');
  const logPtsEl = root.querySelector<HTMLElement>('#ss-log-pts');
  const logStatsEl = root.querySelector<HTMLElement>('#ss-log-stats');
  const samurottStatusEl = root.querySelector<HTMLElement>('#ss-samurott-status');
  const samurottBtn = root.querySelector<HTMLButtonElement>('#ss-samurott-btn');
  const warpListEl = root.querySelector<HTMLElement>('#ss-warp-list');

  let activeTab: SurfShackTab = 'surf';
  let activeCourseId: string = MANTINE_COURSES[0].id;
  let mantineRunning = false;
  let volleyRunning = false;

  const setDialogue = (speaker: string, text: string, mascot = false) => {
    if (speakerEl) speakerEl.textContent = `${speaker.toUpperCase()}: `;
    if (dialogueTextEl) dialogueTextEl.textContent = text;
    if (speakerPortraitCanvas) {
      if (mascot) renderMantineMascotPortrait(speakerPortraitCanvas, 1);
      else renderSurfKaiPortrait(speakerPortraitCanvas, 1);
    }
  };

  const renderPortraits = () => {
    if (speakerPortraitCanvas) renderSurfKaiPortrait(speakerPortraitCanvas, 0);
    if (vsKaiPortraitCanvas) renderSurfKaiPortrait(vsKaiPortraitCanvas, 1);
    if (logKaiPortraitCanvas) renderMantineMascotPortrait(logKaiPortraitCanvas, 1);
  };

  let mantineStage: MantineSurfStageHandle | null = null;
  let volleyStage: BeachVolleyStageHandle | null = null;

  if (mantineCanvas) {
    mantineStage = createMantineSurfStage(mantineCanvas, {
      onHud: (hud) => {
        mantineRunning = hud.running;
        if (mantineScoreEl) mantineScoreEl.textContent = String(hud.score);
        if (mantineComboEl) mantineComboEl.textContent = `×${hud.combo}`;
        if (mantineTimeEl) mantineTimeEl.textContent = `${hud.timeLeft.toFixed(1)}s`;
        if (mantineStatusEl) mantineStatusEl.textContent = hud.status;
        if (mantineActionBtn) mantineActionBtn.disabled = !hud.running;
      },
      onFinish: (res) => {
        mantineRunning = false;
        const payout = recordMantineSurfRun(res.courseId, res.score, res.maxCombo);
        sfx.catchSuccess();
        setHighlightedSurfShackStation('mantine-wave-board');
        triggerSurfShackPulse(
          payout.isNewBest ? `NEW RECORD ${res.score}!` : `SURF +${payout.bpEarned} BP!`,
          '#38bdf8',
          'surf',
          'mantine-wave-board'
        );
        setDialogue(
          'Mantine Surf',
          `Clean run (${res.score} PTS · Max Combo ×${res.maxCombo} · ${res.tricks} tricks)! Earned +₽${payout.moneyEarned} & +${payout.bpEarned} BP${payout.isNewBest ? ' ★ NEW BEST!' : ''}!`,
          true
        );
        renderState();
      },
    });
  }

  if (volleyCanvas) {
    volleyStage = createBeachVolleyStage(volleyCanvas, {
      onHud: (hud) => {
        volleyRunning = hud.running;
        if (volleyScoreEl) volleyScoreEl.textContent = `${hud.playerScore} - ${hud.rivalScore}`;
        if (volleyRallyEl) volleyRallyEl.textContent = `×${hud.rally}`;
        if (volleyStatusEl) volleyStatusEl.textContent = hud.status;
        if (volleyHitBtn) volleyHitBtn.disabled = !hud.running;
      },
      onFinish: (res) => {
        volleyRunning = false;
        const payout = recordVolleyMatch(res.hits, res.perfects, res.won);
        if (res.won) sfx.catchSuccess();
        else sfx.confirm();
        setHighlightedSurfShackStation('volley-gear-rack');
        triggerSurfShackPulse(
          res.won ? `VOLLEY WIN +${payout.bpEarned} BP!` : `RALLY +${payout.bpEarned} BP`,
          res.won ? '#fde047' : '#38bdf8',
          'volley',
          'volley-gear-rack'
        );
        setDialogue(
          'Surf Kahuna Kai',
          `${res.won ? 'Beach Volleyball WIN!' : 'Tough rally!'} (${res.hits} returns, ${res.perfects} perfect spikes). Earned +₽${payout.moneyEarned}, +${payout.bpEarned} BP & Lead Friendship +5!`
        );
        renderState();
      },
    });
  }

  const switchTab = (next: SurfShackTab, focusPropId?: string) => {
    activeTab = next;
    tabBtns.forEach((b) => {
      const active = b.getAttribute('data-ss-tab') === next;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    panes.forEach((p) => {
      p.hidden = p.getAttribute('data-ss-pane') !== next;
    });
    const tabDefaultStation: Record<SurfShackTab, string> = {
      surf: 'mantine-wave-board',
      volley: 'volley-gear-rack',
      gear: 'shell-bell-counter',
      battle: 'surf-captain-kai',
      log: 'coast-chronicle',
    };
    setHighlightedSurfShackStation(focusPropId || tabDefaultStation[next]);
  };

  function renderState(stateOverride?: GameState) {
    const gs = stateOverride || gameStore.getState();
    const ss = loadSurfShackState();
    const rank = getSurfRank(ss);

    syncSurfShackVisualState({
      mantineRunsTotal: ss.mantineRunsTotal,
      volleyWinsTotal: ss.volleyWinsTotal,
      surfTrialWins: ss.surfTrialWins,
      samurottFedToday: ss.samurottTreatDate === new Date().toISOString().slice(0, 10),
    });

    if (rankChipEl) rankChipEl.textContent = rank.title;
    if (bestChipEl) bestChipEl.textContent = `${ss.mantineBestScore} PTS`;
    if (bpChipEl) bpChipEl.textContent = String(gs.bp || 0);
    if (walletChipEl) walletChipEl.textContent = `₽${gs.pokedollars}`;

    // Course selector
    if (mantineCoursesEl) {
      mantineCoursesEl.innerHTML = MANTINE_COURSES.map((c) => {
        const active = c.id === activeCourseId;
        return `
          <button type="button" class="ss-course-btn ${active ? 'is-active' : ''}" data-ss-course="${c.id}">
            <strong>${escHtml(c.name)}</strong>
            <span>×${c.rewardMult.toFixed(1)} PAYOUT</span>
          </button>
        `;
      }).join('');
    }

    // Surf Shop & Shell Bell Workbench
    if (discountPillEl) {
      discountPillEl.textContent = `${rank.discountPct}% ${rank.title} DISCOUNT`;
    }
    if (shopListEl) {
      shopListEl.innerHTML = SURF_SHACK_SHOP.map((item) => {
        const finalCost = computeSurfDiscountedCost(item.baseCost, rank.discountPct);
        const owned = gs.bag[item.bagKey] || 0;
        const canAfford = gs.pokedollars >= finalCost;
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
                  ${rank.discountPct > 0 ? `<span class="ss-price-strike">₽${item.baseCost}</span>` : ''}
                </div>
                <p class="pkm-shop-row__desc">${escHtml(item.desc)}</p>
              </div>
            </div>
            <div class="pkm-shop-row__actions">
              <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--gold" data-ss-buy="${item.id}" ${!canAfford ? 'disabled' : ''}>
                ₽${finalCost}
              </button>
            </div>
          </div>
        `;
      }).join('');
      hydrateItemIcons(shopListEl);
    }

    if (craftListEl) {
      craftListEl.innerHTML = SHELL_BELL_RECIPES.map((rec) => {
        const canCraft = rec.inputs.every((inp) => (gs.bag[inp.bagKey] || 0) >= inp.qty);
        const inputStatus = rec.inputs
          .map((inp) => `${inp.name}: ${gs.bag[inp.bagKey] || 0}/${inp.qty}`)
          .join(' · ');
        const firstIn = rec.inputs[0];
        const firstOut = rec.outputs[0];
        return `
          <div class="pkm-shop-row">
            <div class="pkm-shop-row__left">
              <div class="ss-craft-eq">
                <span class="pkm-item-icon-box" style="width:28px;height:28px;">
                  <canvas width="24" height="24" data-item-icon="${firstIn.iconKey}" style="width:20px;height:20px;"></canvas>
                </span>
                <span class="ss-craft-arrow">➔</span>
                <span class="pkm-item-icon-box" style="width:28px;height:28px;background:#fef9c3;">
                  <canvas width="24" height="24" data-item-icon="${firstOut.iconKey}" style="width:20px;height:20px;"></canvas>
                </span>
              </div>
              <div class="pkm-shop-row__info">
                <div class="pkm-shop-row__head">
                  <span class="pkm-shop-row__name">${escHtml(rec.name)}</span>
                  <span class="pkm-stock-pill ${canCraft ? 'is-owned' : ''}">${escHtml(inputStatus)}</span>
                </div>
                <p class="pkm-shop-row__desc">${escHtml(rec.desc)}</p>
              </div>
            </div>
            <div class="pkm-shop-row__actions">
              <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--blue" data-ss-craft="${rec.id}" ${!canCraft ? 'disabled' : ''}>
                CRAFT
              </button>
            </div>
          </div>
        `;
      }).join('');
      hydrateItemIcons(craftListEl);
    }

    // Party Squad Grid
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
              <button type="button" class="pkm-party-card ${isLead ? 'is-lead' : ''} ${curHp <= 0 ? 'is-fainted' : ''}" data-ss-lead="${idx}" title="Set ${escHtml(mon.name)} as Party Lead">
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

    // Kahuna Kai 3v3 roster
    const leadLv = Math.max(18, gs.party[0]?.level || 22);
    const kai = buildSurfKahunaTrainer(leadLv);
    if (battleWinsEl) battleWinsEl.textContent = `${ss.surfTrialWins} WINS`;
    if (kaiRosterEl) {
      kaiRosterEl.innerHTML = kai.team
        .map((mon) => {
          const secondPill =
            mon.critterId === 'mantine'
              ? '<span class="pkm-type pkm-type--flying">FLYING</span>'
              : '';
          return `
            <div class="ss-scout-card">
              <canvas width="28" height="28" data-kai-sid="${escHtml(mon.critterId || 'samurott')}" style="width:28px;height:28px;image-rendering:pixelated;flex-shrink:0;"></canvas>
              <div class="ss-scout-meta">
                <span class="ss-scout-name">${escHtml(mon.name)} · Lv.${mon.level}</span>
                <div style="display:flex;gap:3px;flex-wrap:wrap;">
                  <span class="pkm-type pkm-type--water">WATER</span>
                  ${secondPill}
                </div>
              </div>
            </div>
          `;
        })
        .join('');
      kaiRosterEl.querySelectorAll<HTMLCanvasElement>('[data-kai-sid]').forEach((cv) => {
        renderPokemonMiniSprite(cv, {
          speciesId: cv.dataset.kaiSid || 'samurott',
          type: 'Water',
        });
      });
    }

    // Coast Log & Warps
    if (logRankTitleEl) {
      logRankTitleEl.textContent = rank.title;
      logRankTitleEl.style.background = rank.color;
    }
    const pctFill = Math.min(100, Math.round((rank.pts / Math.max(1, rank.nextPts)) * 100));
    if (logProgressFillEl) logProgressFillEl.style.width = `${pctFill}%`;
    if (logPtsEl) logPtsEl.textContent = `${rank.pts} / ${rank.nextPts} PTS (${rank.discountPct}% OFF)`;

    if (logStatsEl) {
      logStatsEl.innerHTML = `
        <div class="ss-stat-cell"><span>MANTINE BEST</span><strong>${ss.mantineBestScore} PTS</strong></div>
        <div class="ss-stat-cell"><span>SURF RUNS</span><strong>${ss.mantineRunsTotal} RUNS</strong></div>
        <div class="ss-stat-cell"><span>VOLLEY WINS</span><strong>${ss.volleyWinsTotal} (RALLY ×${ss.volleyBestRally})</strong></div>
        <div class="ss-stat-cell"><span>KAHUNA 3V3</span><strong>${ss.surfTrialWins} WINS</strong></div>
        <div class="ss-stat-cell"><span>SHELL BELLS</span><strong>${ss.shellBellsCrafted} CRAFTED</strong></div>
        <div class="ss-stat-cell"><span>SAMUROTT ♥</span><strong>LV.${ss.samurottBond}/5</strong></div>
      `;
    }

    if (samurottStatusEl) {
      samurottStatusEl.textContent = `Samurott Bond Lv.${ss.samurottBond}/5 · Spar daily for Lead Friendship +8 & 1× Net Ball!`;
    }
    if (samurottBtn) {
      samurottBtn.textContent = `SPAR SAMUROTT (LV.${ss.samurottBond}/5)`;
    }

    if (warpListEl) {
      warpListEl.innerHTML = SURF_COAST_WARPS.map(
        (w) => `
          <div class="pkm-shop-row">
            <div class="pkm-shop-row__left">
              <span class="pkm-item-icon-box">
                <canvas width="24" height="24" data-item-icon="town_map"></canvas>
              </span>
              <div class="pkm-shop-row__info">
                <div class="pkm-shop-row__head">
                  <span class="pkm-shop-row__name">${escHtml(w.name)}</span>
                  <span class="pkm-stock-pill">${escHtml(w.coords)}</span>
                </div>
                <p class="pkm-shop-row__desc">Fast-travel across Coral Coast directly to ${escHtml(w.name)}.</p>
              </div>
            </div>
            <div class="pkm-shop-row__actions">
              <button type="button" class="pkm-btn pkm-btn--sm pkm-btn--blue" data-ss-warp-x="${w.x}" data-ss-warp-y="${w.y}" data-ss-warp-surf="${w.id === 'cove' || w.id === 'whirl_grotto' ? '1' : '0'}">
                GO
              </button>
            </div>
          </div>
        `
      ).join('');
      hydrateItemIcons(warpListEl);
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.getAttribute('data-ss-tab') as SurfShackTab | null;
      if (t) {
        sfx.select();
        switchTab(t);
      }
    });
  });

  mantineStartBtn?.addEventListener('click', () => {
    sfx.confirm();
    setHighlightedSurfShackStation('mantine-wave-board');
    triggerSurfShackPulse('RIDE THE WAVE!', '#38bdf8', 'surf', 'mantine-wave-board');
    mantineStage?.start(activeCourseId);
  });

  mantineActionBtn?.addEventListener('click', () => {
    sfx.blip();
    mantineStage?.triggerAction();
  });

  volleyStartBtn?.addEventListener('click', () => {
    sfx.confirm();
    setHighlightedSurfShackStation('volley-gear-rack');
    triggerSurfShackPulse('GAME ON!', '#fde047', 'volley', 'volley-gear-rack');
    volleyStage?.start();
  });

  volleyHitBtn?.addEventListener('click', () => {
    sfx.blip();
    volleyStage?.triggerStrike();
  });

  rinseBtn?.addEventListener('click', () => {
    sfx.heal();
    const res = useFreshRinseBasin();
    setHighlightedSurfShackStation('refresh-shower');
    triggerSurfShackPulse('100% FRESH RINSE!', '#4ade80', 'rinse', 'refresh-shower');
    setDialogue('Rinse Shower', res.message);
    renderState();
  });

  battleBtn?.addEventListener('click', () => {
    const gs = gameStore.getState();
    const leadLv = Math.max(18, gs.party[0]?.level || 22);
    const trainer = buildSurfKahunaTrainer(leadLv);
    sfx.confirm();
    setHighlightedSurfShackStation('surf-captain-kai');
    triggerSurfShackPulse('KAHUNA 3V3!', '#fde047', 'battle', 'surf-captain-kai');
    window.dispatchEvent(new CustomEvent('town:trainer-battle', { detail: { trainer } }));
  });

  samurottBtn?.addEventListener('click', () => {
    const res = tendShackSamurott();
    setHighlightedSurfShackStation('shack-samurott');
    triggerSurfShackPulse(res.ok ? 'SAMUROTT ♥' : 'READY TOMORROW', '#fb7185', 'heart', 'shack-samurott');
    setDialogue('Samurott', res.message);
    renderState();
  });

  const onKeyDown = (ev: KeyboardEvent) => {
    if (ev.code !== 'Space') return;
    const activeEl = document.activeElement?.tagName;
    if (activeEl === 'INPUT' || activeEl === 'TEXTAREA') return;
    if (activeTab === 'surf' && mantineRunning) {
      ev.preventDefault();
      mantineStage?.triggerAction();
    } else if (activeTab === 'volley' && volleyRunning) {
      ev.preventDefault();
      volleyStage?.triggerStrike();
    }
  };
  window.addEventListener('keydown', onKeyDown);

  const onRootClick = (ev: Event) => {
    const target = ev.target as HTMLElement | null;

    const courseBtn = target?.closest<HTMLButtonElement>('[data-ss-course]');
    if (courseBtn) {
      const cid = courseBtn.getAttribute('data-ss-course');
      if (cid) {
        sfx.blip();
        activeCourseId = cid;
        mantineStage?.setCourse(cid);
        renderState();
      }
      return;
    }

    const buyBtn = target?.closest<HTMLButtonElement>('[data-ss-buy]');
    if (buyBtn) {
      const id = buyBtn.getAttribute('data-ss-buy');
      if (id) {
        const res = buySurfShackItem(id);
        setHighlightedSurfShackStation('shell-bell-counter');
        if (res.ok) {
          sfx.confirm();
          triggerSurfShackPulse('GEAR BOUGHT!', '#4ade80', 'gear', 'shell-bell-counter');
        }
        setDialogue('Surf Kahuna Kai', res.message);
        renderState();
      }
      return;
    }

    const craftBtn = target?.closest<HTMLButtonElement>('[data-ss-craft]');
    if (craftBtn) {
      const id = craftBtn.getAttribute('data-ss-craft');
      if (id) {
        const res = craftSurfShackRecipe(id);
        setHighlightedSurfShackStation('shell-bell-counter');
        if (res.ok) {
          sfx.catchSuccess();
          triggerSurfShackPulse('CRAFTED!', '#fde047', 'gear', 'shell-bell-counter');
        }
        setDialogue('Workbench', res.message);
        renderState();
      }
      return;
    }

    const leadBtn = target?.closest<HTMLButtonElement>('[data-ss-lead]');
    if (leadBtn) {
      const idx = Number(leadBtn.getAttribute('data-ss-lead'));
      if (!Number.isNaN(idx)) {
        sfx.select();
        gameStore.setLeadPartyMember(idx);
        const leadName = gameStore.getState().party[0]?.name || 'Lead Pokémon';
        setDialogue('Surf Kahuna Kai', `${leadName} took point as Party Lead!`);
      }
      return;
    }

    const warpBtn = target?.closest<HTMLButtonElement>('[data-ss-warp-x]');
    if (warpBtn) {
      const wx = Number(warpBtn.getAttribute('data-ss-warp-x') || '18');
      const wy = Number(warpBtn.getAttribute('data-ss-warp-y') || '23');
      const autoSurf = warpBtn.getAttribute('data-ss-warp-surf') === '1';
      warpToCoastalOverworld(wx, wy, autoSurf);
      return;
    }

    const walkBtn = target?.closest<HTMLButtonElement>('[data-ss-walk]');
    if (walkBtn) {
      const propId = walkBtn.getAttribute('data-ss-walk');
      if (propId === 'exit') {
        window.location.href = '/';
        return;
      }
      if (propId) {
        sfx.blip();
        setHighlightedSurfShackStation(propId);
        const labelBtn = document.querySelector<HTMLButtonElement>(`.town-label[data-id="${propId}"]`);
        labelBtn?.click();
      }
    }
  };
  root.addEventListener('click', onRootClick);

  const onFocusSection = (ev: Event) => {
    const detail = (
      ev as CustomEvent<{ tab?: SurfShackTab; speaker?: string; message?: string; propId?: string }>
    ).detail;
    if (detail?.tab) switchTab(detail.tab, detail.propId);
    if (detail?.speaker && detail?.message) {
      setDialogue(detail.speaker, detail.message, detail.speaker.toLowerCase().includes('mantine'));
    }
    renderState();
  };

  const onBattleEnded = (ev: Event) => {
    const detail = (ev as CustomEvent<{ trainerId?: string; outcome?: 'victory' | 'defeat' | 'cancelled' }>).detail;
    if (detail?.outcome !== 'victory') return;
    if (detail.trainerId === SURF_KAHUNA_TRAINER_ID) {
      claimSurfTrialVictory();
      sfx.catchSuccess();
      setHighlightedSurfShackStation('surf-captain-kai');
      triggerSurfShackPulse('KAHUNA CLEARED!', '#fde047', 'battle', 'surf-captain-kai');
      setDialogue(
        'Surf Kahuna Kai',
        '3v3 Big Wave Trial CLEARED! Earned +₽520, +₽250 Bonus, +12 BP & 2× Shoal Shells!'
      );
      renderState();
    }
  };

  const unsubStore = gameStore.subscribe((st) => renderState(st));
  window.addEventListener('town:surf-shack-action', onFocusSection);
  window.addEventListener('town:trainer-battle-ended', onBattleEnded);

  const queryTab = new URLSearchParams(window.location.search).get('tab') as SurfShackTab | null;
  const initialTab: SurfShackTab =
    queryTab && ['surf', 'volley', 'gear', 'battle', 'log'].includes(queryTab) ? queryTab : 'surf';

  renderPortraits();
  switchTab(initialTab);
  renderState();

  return () => {
    mantineStage?.destroy();
    volleyStage?.destroy();
    window.removeEventListener('keydown', onKeyDown);
    root.removeEventListener('click', onRootClick);
    unsubStore();
    window.removeEventListener('town:surf-shack-action', onFocusSection);
    window.removeEventListener('town:trainer-battle-ended', onBattleEnded);
  };
}
