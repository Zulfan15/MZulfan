import { gameStore, type GameState } from '../store';
import { renderPokemonItemIcon } from '../pokemonItemIcons';
import { renderPokemonMiniSprite } from '../pokemonSpriteHelper';
import { sfx } from '../sfx';
import {
  ARCADE_PLUSH_CATALOG,
  ARCADE_SPARE_CABINET_IDS,
  ARCADE_VENDING_DRINKS,
  DEOXYS_COSMIC_BP_REWARD,
  DEOXYS_COSMIC_COIN_REWARD,
  DEOXYS_COSMIC_TRAINER_ID,
  buildDeoxysCosmicBattleTrainer,
  buyArcadeVendingItem,
  canClaimDailyArcadeCoins,
  claimDailyArcadeBonus,
  claimDailyArcadeCoins,
  computeDiscountedPrizeCost,
  getArcadeRank,
  getClaimedSpareCabinets,
  isSecretPosterFound,
  loadArcadeStats,
  loadCollectedPlushes,
  loadDailyArcadeMissions,
  markDailyArcadeMission,
  recordArcadeStat,
} from '../arcadeRewards';
import { initSlotsController } from './slotsController';
import { initClawCraneController } from './clawCraneController';
import { initVoltorbFlipController } from './voltorbFlipController';

const escHtml = (str: string) =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

type ArcadeTabId = 'voltorb' | 'slots' | 'claw' | 'prizes' | 'mancala';

const TAB_TO_PROP: Record<ArcadeTabId, string> = {
  voltorb: 'voltorb-flip',
  slots: 'slot-machine',
  claw: 'claw',
  prizes: 'prize-kiosk',
  mancala: 'robot',
};

export function initGameCornerExtras(): (() => void) | null {
  const root = document.getElementById('gamecorner-root');
  if (!root || root.dataset.extrasBound === '1') return null;
  root.dataset.extrasBound = '1';

  const coinsValEl = document.getElementById('arcade-coins-val');
  const bpValEl = document.getElementById('arcade-bp-val');
  const walletValEl = document.getElementById('arcade-wallet-val');
  const badgeValEl = document.getElementById('arcade-badge-val');
  const rankChipEl = document.getElementById('arcade-rank-chip');
  const rankValEl = document.getElementById('arcade-rank-val');
  const prizeVipCopyEl = document.getElementById('arcade-prize-vip-copy');
  const shinyOddsPillEl = document.getElementById('arcade-shiny-odds-pill');
  const dailyCoinsBtn = document.getElementById('arcade-daily-coins-btn') as HTMLButtonElement | null;
  const buy50Btn = document.getElementById('arcade-buy-coins-btn') as HTMLButtonElement | null;
  const buy500Btn = document.getElementById('arcade-buy-500-btn') as HTMLButtonElement | null;
  const dialogTextEl = document.getElementById('arcade-dialog-text');
  const prizeBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('.arcade-prize-btn'));
  const prizeRows = Array.from(root.querySelectorAll<HTMLElement>('[data-prize-cat]'));
  const prizeFilterBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-prize-filter]'));
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-arcade-tab]'));
  const panes = Array.from(root.querySelectorAll<HTMLElement>('[data-arcade-pane]'));
  const clawTabRecordEl = document.getElementById('claw-tab-record');

  const say = (speaker: string, msg: string) => {
    if (dialogTextEl) {
      dialogTextEl.innerHTML = `<strong>${escHtml(speaker)}:</strong> ${escHtml(msg)}`;
    }
  };

  const paintAllCanvases = () => {
    root.querySelectorAll<HTMLCanvasElement>('canvas[data-item-icon]').forEach((cv) => {
      cv.width = 24;
      cv.height = 24;
      renderPokemonItemIcon(cv, cv.getAttribute('data-item-icon') || 'game_coin');
    });
    root.querySelectorAll<HTMLCanvasElement>('canvas[data-pkm-species]').forEach((cv) => {
      renderPokemonMiniSprite(cv, {
        speciesId: cv.getAttribute('data-pkm-species') || '',
        name: cv.getAttribute('data-pkm-name') || '',
        type: cv.getAttribute('data-pkm-type') || 'Normal',
        color: cv.getAttribute('data-pkm-color') || '#b91c1c',
      });
    });
  };
  paintAllCanvases();

  let activeTab: ArcadeTabId = 'voltorb';
  let currentDiscountPct = 0;

  const voltorbCtrl = initVoltorbFlipController({ root, say });
  const slotsCtrl = initSlotsController({ root, say });
  const clawCtrl = initClawCraneController({ say, escHtml });

  const onArcadeKeyDown = (e: KeyboardEvent) => {
    const battleOpen = document.querySelector('[data-battle]:not([hidden])');
    if (battleOpen) return;
    if (activeTab === 'claw' && clawCtrl.isActive() && (e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault();
      clawCtrl.dropNow();
    } else if (activeTab === 'slots' && e.key === ' ') {
      e.preventDefault();
      slotsCtrl.handleSpaceKey();
    }
  };
  window.addEventListener('keydown', onArcadeKeyDown);

  const switchTab = (tabId: ArcadeTabId) => {
    activeTab = tabId;
    if (tabId !== 'claw' && clawCtrl.isActive()) {
      clawCtrl.stopLoop();
      clawCtrl.updateButtons(gameStore.getState().coins);
    }
    if (tabId !== 'slots' && slotsCtrl.isSpinning()) {
      slotsCtrl.settleIfSpinning();
    }
    tabs.forEach((t) => {
      const on = t.getAttribute('data-arcade-tab') === tabId;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });
    panes.forEach((p) => {
      p.hidden = p.getAttribute('data-arcade-pane') !== tabId;
    });
    if (tabId === 'slots') slotsCtrl.draw();
    if (tabId === 'claw') clawCtrl.draw();
    window.dispatchEvent(new CustomEvent('arcade:highlight-station', { detail: { propId: TAB_TO_PROP[tabId] } }));
  };

  tabs.forEach((t) => {
    t.addEventListener('click', () => {
      const id = t.getAttribute('data-arcade-tab') as ArcadeTabId | null;
      if (!id) return;
      sfx.blip();
      switchTab(id);
    });
  });

  const onFocusSection = (e: Event) => {
    const ce = e as CustomEvent<{ tab?: ArcadeTabId }>;
    window.dispatchEvent(new CustomEvent('town:set-panel-open', { detail: { open: true } }));
    if (ce.detail?.tab) switchTab(ce.detail.tab);
  };
  window.addEventListener('arcade:focus-section', onFocusSection);

  root.querySelectorAll<HTMLButtonElement>('[data-quick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const propId = btn.getAttribute('data-quick');
      if (!propId) return;
      sfx.select();
      window.dispatchEvent(new CustomEvent('arcade:highlight-station', { detail: { propId } }));
      window.dispatchEvent(new CustomEvent('town:locate', { detail: { propId } }));
    });
  });

    // ── Coin Case Teller (+50, +500 & Daily Free +25 Bonus) ──
    const updateDailyBtn = () => {
      if (!dailyCoinsBtn) return;
      const avail = canClaimDailyArcadeCoins();
      dailyCoinsBtn.disabled = !avail;
      dailyCoinsBtn.textContent = avail ? 'Daily +25 Free' : 'Daily Claimed';
    };

    dailyCoinsBtn?.addEventListener('click', () => {
      const res = claimDailyArcadeCoins();
      say('Coin Teller', res.message);
      updateDailyBtn();
    });

    const buyCoinPack = (coins: number, yen: number) => {
      if (!gameStore.spendMoney(yen)) {
        sfx.bump();
        say('Coin Teller', `Not enough Pokédollars for ${coins} Coins (need ₽${yen}).`);
        return;
      }
      gameStore.addCoins(coins);
      sfx.cashRegister();
      window.dispatchEvent(
        new CustomEvent('town:arcade-fx', {
          detail: { text: `+${coins} COINS`, color: '#facc15', kind: 'coin', propId: 'prize-kiosk' },
        })
      );
      say('Coin Teller', `Exchanged ₽${yen} for +${coins} Game Coins!`);
    };
    buy50Btn?.addEventListener('click', () => buyCoinPack(50, 250));
    buy500Btn?.addEventListener('click', () => buyCoinPack(500, 2500));

    // ── Prize Exchange Counter (16 Items + Filters + VIP Discount + Shiny Roll) ──
    const PRIZE_SPECS: Record<
      string,
      | { kind: 'pokemon'; speciesId: string; name: string; type: string; level: number; color: string; moves: string[] }
      | { kind: 'tm'; moveId: string; label: string }
      | { kind: 'bag'; itemKey: 'dawn_stone' | 'heart_scale' | 'star_piece' | 'nugget' | 'masterball'; label: string; tip: string }
    > = {
      eevee: {
        kind: 'pokemon',
        speciesId: 'eevee',
        name: 'Eevee',
        type: 'Normal',
        level: 12,
        color: '#d97706',
        moves: ['quick_attack', 'tackle', 'calm_mind', 'crunch'],
      },
      porygon: {
        kind: 'pokemon',
        speciesId: 'porygon',
        name: 'Porygon',
        type: 'Psychic',
        level: 15,
        color: '#06b6d4',
        moves: ['psychic', 'thunderbolt', 'ice_beam', 'calm_mind'],
      },
      riolu: {
        kind: 'pokemon',
        speciesId: 'riolu',
        name: 'Riolu',
        type: 'Fighting',
        level: 16,
        color: '#2563eb',
        moves: ['aura_sphere', 'force_palm', 'quick_attack', 'metal_claw'],
      },
      dratini: {
        kind: 'pokemon',
        speciesId: 'dratini',
        name: 'Dratini',
        type: 'Dragon',
        level: 18,
        color: '#6366f1',
        moves: ['dragon_pulse', 'surf', 'dragon_breath', 'quick_attack'],
      },
      gible: {
        kind: 'pokemon',
        speciesId: 'gible',
        name: 'Gible',
        type: 'Dragon',
        level: 18,
        color: '#1d4ed8',
        moves: ['dragon_pulse', 'earthquake', 'dragon_breath', 'crunch'],
      },
      tm_ice_beam: { kind: 'tm', moveId: 'ice_beam', label: 'TM13 Ice Beam' },
      tm_thunderbolt: { kind: 'tm', moveId: 'thunderbolt', label: 'TM24 Thunderbolt' },
      tm_flamethrower: { kind: 'tm', moveId: 'flamethrower', label: 'TM35 Flamethrower' },
      tm_shadow_ball: { kind: 'tm', moveId: 'shadow_ball', label: 'TM30 Shadow Ball' },
      tm_psychic: { kind: 'tm', moveId: 'psychic', label: 'TM29 Psychic' },
      tm_earthquake: { kind: 'tm', moveId: 'earthquake', label: 'TM26 Earthquake' },
      dawn_stone: { kind: 'bag', itemKey: 'dawn_stone', label: 'Dawn Stone', tip: "Use at Professor's Lab!" },
      heart_scale: { kind: 'bag', itemKey: 'heart_scale', label: 'Heart Scale', tip: 'Spend at Poké Center Move Relearner!' },
      star_piece: { kind: 'bag', itemKey: 'star_piece', label: 'Star Piece', tip: 'Sell for ₽1,200 at Poké Mart!' },
      nugget: { kind: 'bag', itemKey: 'nugget', label: 'Gold Nugget', tip: 'Sell for ₽1,000 at Poké Mart!' },
      masterball: { kind: 'bag', itemKey: 'masterball', label: 'Master Ball', tip: 'Guaranteed catch on any wild encounter!' },
    };

    prizeFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-prize-filter') || 'all';
        sfx.blip();
        prizeFilterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        prizeRows.forEach((row) => {
          row.style.display = filter === 'all' || row.getAttribute('data-prize-cat') === filter ? '' : 'none';
        });
      });
    });

    prizeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-prize-id') || '';
        const baseCost = Number(btn.getAttribute('data-prize-cost') || '0');
        const cost = computeDiscountedPrizeCost(baseCost, currentDiscountPct);
        const spec = PRIZE_SPECS[id];
        if (!spec) return;
        if (spec.kind === 'tm' && gameStore.hasTm(spec.moveId)) return;

        if (!gameStore.spendCoins(cost)) {
          sfx.bump();
          say('Prize Counter', `You need ${cost} Game Coins to redeem that prize.`);
          return;
        }

        sfx.catchSuccess();
        if (spec.kind === 'pokemon') {
          const shinyChance = gameStore.hasKeyItem('shiny_charm') ? 0.16 : 0.08;
          const isShiny = Math.random() < shinyChance;
          const inParty = gameStore.addCaughtToParty({ ...spec, isShiny });
          window.dispatchEvent(
            new CustomEvent('town:arcade-fx', {
              detail: {
                text: isShiny ? `SHINY ${spec.name.toUpperCase()}!` : `${spec.name.toUpperCase()} REDEEMED!`,
                color: isShiny ? '#fde047' : '#59f0d0',
                kind: 'prize',
                propId: 'prize-kiosk',
              },
            })
          );
          say(
            'Prize Counter',
            isShiny
              ? `WHOA! SHINY ${spec.name} (Lv.${spec.level}) appeared and joined your ${inParty ? 'Active Party' : "Bill's PC Box"}!`
              : `Thank you! ${spec.name} (Lv.${spec.level}) was sent to your ${inParty ? 'Active Party' : "Bill's PC Box"}!`
          );
        } else if (spec.kind === 'tm') {
          gameStore.unlockTm(spec.moveId);
          window.dispatchEvent(
            new CustomEvent('town:arcade-fx', {
              detail: { text: `${spec.label.toUpperCase()}!`, color: '#38bdf8', kind: 'prize', propId: 'prize-kiosk' },
            })
          );
          say('Prize Counter', `Unlocked ${spec.label}! Teach it for free at the Poké Center Move Relearner.`);
        } else {
          gameStore.addBagItem(spec.itemKey, 1);
          window.dispatchEvent(
            new CustomEvent('town:arcade-fx', {
              detail: { text: `+1 ${spec.label.toUpperCase()}`, color: '#fde047', kind: 'prize', propId: 'prize-kiosk' },
            })
          );
          say('Prize Counter', `1x ${spec.label} placed in your Bag! ${spec.tip}`);
        }
      });
    });

    // ── Deoxys Cosmic 2v2 Full-Screen Battle ──
    const deoxysBattleBtn = document.getElementById('arcade-deoxys-battle-btn') as HTMLButtonElement | null;
    deoxysBattleBtn?.addEventListener('click', () => {
      const s = gameStore.getState();
      const leadLvl = s.party[0]?.level || 22;
      sfx.select();
      window.dispatchEvent(
        new CustomEvent('town:trainer-battle', {
          detail: { trainer: buildDeoxysCosmicBattleTrainer(leadLvl) },
        })
      );
    });

    const onTrainerBattleEnded = (e: Event) => {
      const ce = e as CustomEvent<{ trainerId?: string; outcome?: 'victory' | 'defeat' | 'cancelled' }>;
      if (ce.detail?.trainerId !== DEOXYS_COSMIC_TRAINER_ID) return;
      if (ce.detail.outcome === 'victory') {
        gameStore.addCoins(DEOXYS_COSMIC_COIN_REWARD);
        gameStore.addBp(DEOXYS_COSMIC_BP_REWARD);
        gameStore.addStamp('arcade');
        gameStore.unlockBadge('heuristic');
        markDailyArcadeMission('deoxys');
        recordArcadeStat((p) => ({
          deoxysBattlesWon: (p.deoxysBattlesWon || 0) + 1,
        }));
        sfx.catchSuccess();
        window.dispatchEvent(
          new CustomEvent('town:arcade-fx', {
            detail: {
              text: `COSMIC VICTORY +${DEOXYS_COSMIC_COIN_REWARD}C +${DEOXYS_COSMIC_BP_REWARD} BP!`,
              color: '#7df9ff',
              kind: 'deoxys',
              propId: 'robot',
            },
          })
        );
        say(
          'Deoxys 2v2',
          `Defeated Deoxys & Cyber Porygon2! Claimed +${DEOXYS_COSMIC_COIN_REWARD} Game Coins, +${DEOXYS_COSMIC_BP_REWARD} BP & Heuristic Badge!`
        );
      } else {
        say('Deoxys 2v2', 'Deoxys retreats with a cosmic nod — heal up at the Vending Machine or Poké Center for a rematch!');
      }
    };
    window.addEventListener('town:trainer-battle-ended', onTrainerBattleEnded);

    // ── Daily 3-Mission Stamp Card ──
    const missionListEl = document.getElementById('arcade-daily-mission-list');
    const claimMissionBtn = document.getElementById('arcade-daily-mission-claim') as HTMLButtonElement | null;

    const renderMissions = () => {
      const m = loadDailyArcadeMissions();
      const entries = [
        { key: 'voltorb' as const, label: 'Cash Out or Clear a Voltorb Flip Board' },
        { key: 'slots_or_claw' as const, label: 'Spin 777 Slots or Drop the Plush Claw Crane' },
        { key: 'deoxys' as const, label: 'Challenge Deoxys in Mancala or 2v2 Battle' },
      ];
      if (missionListEl) {
        missionListEl.innerHTML = entries
          .map(
            (e) => `
          <div class="pkm-gc-mission-item ${m.completed[e.key] ? 'is-done' : ''}">
            <span>${escHtml(e.label)}</span>
            <strong>${m.completed[e.key] ? 'DONE' : 'OPEN'}</strong>
          </div>`
          )
          .join('');
      }
      const allDone = m.completed.voltorb && m.completed.slots_or_claw && m.completed.deoxys;
      if (claimMissionBtn) {
        claimMissionBtn.disabled = !allDone || m.bonusClaimed;
        claimMissionBtn.textContent = m.bonusClaimed ? 'CLAIMED' : allDone ? 'CLAIM +100 COINS' : 'COMPLETE 3 MISSIONS';
      }
    };

    claimMissionBtn?.addEventListener('click', () => {
      const res = claimDailyArcadeBonus();
      say('Stamp Card', res.message);
      renderMissions();
    });

    // ── Floor Vending Machine ──
    const vendModeDrinkBtn = document.getElementById('arcade-vend-mode-drink') as HTMLButtonElement | null;
    const vendModeBagBtn = document.getElementById('arcade-vend-mode-bag') as HTMLButtonElement | null;
    const vendTargetRow = document.getElementById('arcade-vend-target-row');
    const vendTargetSel = document.getElementById('arcade-vend-target') as HTMLSelectElement | null;
    const vendWaterBtn = document.getElementById('arcade-vend-water') as HTMLButtonElement | null;
    const vendSodaBtn = document.getElementById('arcade-vend-soda') as HTMLButtonElement | null;
    const vendLemonBtn = document.getElementById('arcade-vend-lemonade') as HTMLButtonElement | null;

    let vendMode: 'drink' | 'bag' = 'drink';

    const syncVendingUi = (s: GameState) => {
      const hasParty = s.party.length > 0;
      if (vendModeDrinkBtn) vendModeDrinkBtn.classList.toggle('pkm-btn--blue', vendMode === 'drink');
      if (vendModeBagBtn) vendModeBagBtn.classList.toggle('pkm-btn--gold', vendMode === 'bag');
      if (vendTargetRow) vendTargetRow.style.display = vendMode === 'drink' ? 'flex' : 'none';

      let selectedIdx = 0;
      if (vendTargetSel) {
        const prevIdx = Number(vendTargetSel.value || '0');
        vendTargetSel.innerHTML = hasParty
          ? s.party
              .map(
                (p, i) =>
                  `<option value="${i}">${escHtml(p.nickname || p.name)} Lv.${p.level} (${p.hp}/${p.maxHp} HP)</option>`
              )
              .join('')
          : '<option value="0">No Active Party — switch to Store in Bag</option>';
        selectedIdx = hasParty ? Math.max(0, Math.min(prevIdx, s.party.length - 1)) : 0;
        vendTargetSel.value = String(selectedIdx);
        vendTargetSel.disabled = !hasParty;
      }

      const targetFull = hasParty ? s.party[selectedIdx].hp >= s.party[selectedIdx].maxHp : true;
      const bindBtn = (btn: HTMLButtonElement | null, kind: 'water' | 'soda' | 'lemonade') => {
        if (!btn) return;
        const spec = ARCADE_VENDING_DRINKS[kind];
        const canAfford = s.pokedollars >= spec.price;
        btn.disabled = !canAfford || (vendMode === 'drink' && (!hasParty || targetFull));
      };
      bindBtn(vendWaterBtn, 'water');
      bindBtn(vendSodaBtn, 'soda');
      bindBtn(vendLemonBtn, 'lemonade');
    };

    vendModeDrinkBtn?.addEventListener('click', () => {
      vendMode = 'drink';
      sfx.blip();
      syncVendingUi(gameStore.getState());
    });
    vendModeBagBtn?.addEventListener('click', () => {
      vendMode = 'bag';
      sfx.blip();
      syncVendingUi(gameStore.getState());
    });
    vendTargetSel?.addEventListener('change', () => syncVendingUi(gameStore.getState()));

    const handleVendClick = (kind: 'water' | 'soda' | 'lemonade') => {
      const idx = Number(vendTargetSel?.value || '0');
      const res = buyArcadeVendingItem(kind, vendMode, idx);
      say('Vending Machine', res.message);
      syncVendingUi(gameStore.getState());
    };
    vendWaterBtn?.addEventListener('click', () => handleVendClick('water'));
    vendSodaBtn?.addEventListener('click', () => handleVendClick('soda'));
    vendLemonBtn?.addEventListener('click', () => handleVendClick('lemonade'));

    // ── Live Stats, VIP Rank & Store Sync ──
    const renderStats = () => {
      const st = loadArcadeStats();
      const gs = gameStore.getState();
      const hasBadge = gs.badges.includes('heuristic');
      const rank = getArcadeRank(st, hasBadge);
      currentDiscountPct = rank.discountPct;
      const sparesFound = getClaimedSpareCabinets().length;
      const plushFound = loadCollectedPlushes().length;
      const posterFound = isSecretPosterFound();

      const wldEl = document.getElementById('stat-mancala-wld');
      const vfEl = document.getElementById('stat-vf-clears');
      const clawEl = document.getElementById('stat-claw-plays');
      const spareEl = document.getElementById('stat-spare-coins');
      const rankProgEl = document.getElementById('stat-rank-progress');

      if (wldEl) wldEl.textContent = `${st.mancalaWins}W-${st.mancalaLosses}L-${st.mancalaDraws}D · ${st.deoxysBattlesWon || 0} 2v2`;
      if (vfEl) vfEl.textContent = `${st.voltorbClears} VF · ${st.slotsJackpots || 0} Jackpots`;
      if (clawEl) clawEl.textContent = `${st.clawJackpots}/${st.clawPlays} · ${plushFound}/${ARCADE_PLUSH_CATALOG.length} Dolls`;
      if (clawTabRecordEl) clawTabRecordEl.textContent = `JACKPOTS: ${st.clawJackpots}/${st.clawPlays}`;
      if (spareEl) spareEl.textContent = `${sparesFound}/${ARCADE_SPARE_CABINET_IDS.length} Cabs · Poster ${posterFound ? 'Found' : 'Open'}`;
      if (rankValEl) rankValEl.textContent = rank.discountPct > 0 ? `${rank.title} (-${rank.discountPct}%)` : rank.title;
      if (rankProgEl) {
        rankProgEl.textContent = rank.nextThreshold
          ? `RANK: ${rank.title} (${rank.score}/${rank.nextThreshold} PTS · -${rank.discountPct}% PRIZES)`
          : `RANK: ${rank.title} MAX (${rank.score} PTS · -${rank.discountPct}% PRIZES)`;
      }
      if (prizeVipCopyEl) {
        prizeVipCopyEl.innerHTML =
          rank.discountPct > 0
            ? `<strong>VIP ${escHtml(rank.title)}:</strong> Enjoy <strong>-${rank.discountPct}% OFF</strong> every Coin prize! All Pokémon roll a Shiny chance.`
            : '<strong>PRIZE COUNTER:</strong> Raise VIP Rank for -5% to -15% Prize Discounts! Every Pokémon rolls a Shiny chance.';
      }
      clawCtrl.renderShelf();
      renderMissions();
    };

    rankChipEl?.addEventListener('click', () => {
      const st = loadArcadeStats();
      const hasBadge = gameStore.getState().badges.includes('heuristic');
      const rank = getArcadeRank(st, hasBadge);
      sfx.blip();
      say(
        'VIP Desk',
        rank.nextTitle && rank.nextThreshold
          ? `Rank: ${rank.title} (-${rank.discountPct}% Prizes, ${rank.score}/${rank.nextThreshold} pts toward ${rank.nextTitle}). Earn points via Voltorb, 777 Slots, Claw Dolls, Deoxys & Secrets!`
          : `Rank: ${rank.title} (${rank.score} pts)! Max VIP tier reached with -${rank.discountPct}% Prize Counter discount!`
      );
    });

    window.addEventListener('town:arcade-stats-updated', renderStats);

    const syncStoreUi = (s: GameState) => {
      const hasBadge = s.badges.includes('heuristic');
      if (coinsValEl) coinsValEl.textContent = String(s.coins);
      voltorbCtrl.updateCoinsLcd(s.coins);
      if (bpValEl) bpValEl.textContent = String(s.bp);
      if (walletValEl) walletValEl.textContent = `₽${s.pokedollars}`;
      if (badgeValEl) badgeValEl.textContent = hasBadge ? 'EARNED' : 'OPEN';
      if (shinyOddsPillEl) {
        const hasCharm = s.keyItems.includes('shiny_charm');
        shinyOddsPillEl.textContent = hasCharm ? 'SHINY ODDS: 16% (CHARM)' : 'SHINY ODDS: 8%';
      }

      if (buy50Btn) buy50Btn.disabled = s.pokedollars < 250;
      if (buy500Btn) buy500Btn.disabled = s.pokedollars < 2500;
      updateDailyBtn();
      renderStats();
      clawCtrl.updateButtons(s.coins);
      slotsCtrl.syncControls();
      syncVendingUi(s);

      window.dispatchEvent(
        new CustomEvent('arcade:sync-visual', {
          detail: { hasHeuristicBadge: hasBadge, voltorbLevel: voltorbCtrl.getLevel(), slotsFever: slotsCtrl.isFever() },
        })
      );

      prizeBtns.forEach((btn) => {
        const id = btn.getAttribute('data-prize-id') || '';
        const baseCost = Number(btn.getAttribute('data-prize-cost') || '0');
        const cost = computeDiscountedPrizeCost(baseCost, currentDiscountPct);
        const spec = PRIZE_SPECS[id];
        const ownedTm = spec?.kind === 'tm' && s.ownedTms.includes(spec.moveId);
        btn.disabled = ownedTm || s.coins < cost;
        btn.textContent = ownedTm
          ? 'OWNED'
          : currentDiscountPct > 0
            ? `${cost}C (-${currentDiscountPct}%)`
            : `${cost} COINS`;

        const pill = root.querySelector(`[data-prize-stock="${id}"]`);
        if (pill && spec) {
          if (spec.kind === 'pokemon') {
            const count = [...s.party, ...s.pcBox].filter((p) => p.speciesId === spec.speciesId).length;
            pill.textContent = `OWNED: ${count}`;
            pill.classList.toggle('is-owned', count > 0);
          } else if (spec.kind === 'tm') {
            pill.textContent = ownedTm ? 'UNLOCKED' : 'NOT OWNED';
            pill.classList.toggle('is-owned', ownedTm);
          } else {
            const qty = s.bag[spec.itemKey] || 0;
            pill.textContent = `BAG: x${qty}`;
            pill.classList.toggle('is-owned', qty > 0);
          }
        }
      });
    };

  const unsubStore = gameStore.subscribe(syncStoreUi);
  voltorbCtrl.buildBoard();
  slotsCtrl.draw();
  clawCtrl.draw();
  window.dispatchEvent(new CustomEvent('arcade:highlight-station', { detail: { propId: TAB_TO_PROP[activeTab] } }));

  return () => {
    clawCtrl.stopLoop();
    slotsCtrl.stopLoop();
    voltorbCtrl.clearResetConfirm();
    unsubStore();
    window.removeEventListener('keydown', onArcadeKeyDown);
    window.removeEventListener('arcade:focus-section', onFocusSection);
    window.removeEventListener('town:arcade-stats-updated', renderStats);
    window.removeEventListener('town:trainer-battle-ended', onTrainerBattleEnded);
    window.dispatchEvent(new CustomEvent('arcade:highlight-station', { detail: { propId: null } }));
    delete root.dataset.extrasBound;
  };
}
