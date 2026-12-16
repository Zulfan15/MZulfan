import { sfx } from '../sfx';
import { gameStore, type GameState } from '../store';
import { renderPokemonItemIcon } from '../pokemonItemIcons';
import { isCitadelSealUnlocked, type DigiCitadelSealId } from '../../engine/digi/digiCitadelSeals';
import { setHighlightedCelestiaStation } from '../../engine/digi/celestiaScene';
import { triggerDigiWave } from '../../engine/digi/digiSceneBase';
import { getDigimonById } from '../../engine/digimonCatalog';
import { getDigimonSpritesSync, requestDigimonSprites } from '../../engine/digiSpriteLoader';
import {
  addCelestiaEmaWish,
  CELESTIA_DAILY_BELL_LIMIT,
  CELESTIA_PILGRIMAGE_CITADELS,
  CELESTIA_RELIC_CHARMS,
  CELESTIA_SHOP_ITEMS,
  claimAmaterasuDawnGift,
  claimCelestiaDailyStamp,
  drawCelestiaOmikuji,
  forgeCelestiaCharm,
  getCelestiaOracleRank,
  loadCelestiaState,
  offerCelestiaIncense,
  recordCelestiaBellWin,
  recordCelestiaBossWin,
  recordCelestiaCitadelWarp,
  type CelestiaBossId,
  type CelestiaCharmId,
} from '../../engine/digi/digiInteriorShared';
import { createCelestiaBattleCanvas } from './celestiaBattleCanvas';
import { createCelestiaChimeCanvas } from './celestiaChimeCanvas';

type CelestiaTabId = 'sanctuary' | 'bells' | 'omikuji' | 'relics' | 'license';
type ChallengeMode = CelestiaBossId | 'gauntlet';

interface BossSpec {
  id: CelestiaBossId;
  kicker: string;
  name: string;
  hp: number;
  atk: number;
  move: string;
  ult: string;
  weaknesses: readonly string[];
  rewardMoney: number;
  rewardBp: number;
}

const BOSS_SPECS: Record<CelestiaBossId, BossSpec> = {
  sakuyamon_x: {
    id: 'sakuyamon_x',
    kicker: 'VS CELESTIA HIGH MIKO · WAVE 1',
    name: 'SAKUYAMON (X-ANTIBODY)',
    hp: 185,
    atk: 26,
    move: 'Kongoukai Mandala',
    ult: 'Izuna Golden Fox Storm',
    weaknesses: ['fire', 'dark', 'steel'],
    rewardMoney: 120,
    rewardBp: 4,
  },
  shogun_alphamon: {
    id: 'shogun_alphamon',
    kicker: 'VS IMPERIAL WARDEN · WAVE 2',
    name: 'SHOGUN ALPHAMON',
    hp: 225,
    atk: 31,
    move: 'Crimson Blade Slash',
    ult: 'Digitalize of Shogun',
    weaknesses: ['electric', 'fighting', 'ground'],
    rewardMoney: 150,
    rewardBp: 5,
  },
  amaterasumon: {
    id: 'amaterasumon',
    kicker: 'VS SOLAR SOVEREIGN · FINAL TRIAL',
    name: 'AMATERASUMON',
    hp: 265,
    atk: 36,
    move: 'Solar Radiance Flame',
    ult: 'Heavenly Mirror of Dawn',
    weaknesses: ['water', 'rock', 'dragon'],
    rewardMoney: 220,
    rewardBp: 8,
  },
};

const CHAMPION_STATS: Record<string, { name: string; hp: number; atk: number; move: string; tag: string }> = {
  omnimon: { name: 'Omnimon', hp: 230, atk: 44, move: 'Transcendent Sword', tag: 'LV.75 ROYAL' },
  wargreymon: { name: 'WarGreymon', hp: 215, atk: 46, move: 'Terra Force', tag: 'LV.72 FLAME' },
  gallantmon: { name: 'Gallantmon', hp: 225, atk: 43, move: 'Lightning Joust', tag: 'LV.73 LANCE' },
  jesmon_x: { name: 'Jesmon X', hp: 210, atk: 48, move: 'OS Generics', tag: 'LV.76 KNIGHT' },
  fenriloogamon_tm: { name: 'Fenriloogamon TM', hp: 235, atk: 45, move: 'Takemikazuchi', tag: 'LV.76 BEAST' },
  vortexdramon_x: { name: 'Vortexdramon X', hp: 220, atk: 46, move: 'Tempest Vortex', tag: 'LV.75 WIND' },
};

const STATION_SPEAKER_COPY: Record<
  string,
  { digiId: string; speaker: string; line: string; tab?: CelestiaTabId }
> = {
  amaterasumon: {
    digiId: 'amaterasumon',
    speaker: 'AMATERASUMON',
    line: 'Before the Yata Mirror, harmonize the 5 Suzu Bells and conquer all 3 Trials to awaken the Celestia Elemental Seal!',
    tab: 'sanctuary',
  },
  'yata-mirror-altar': {
    digiId: 'amaterasumon',
    speaker: 'YATA SOLAR MIRROR',
    line: 'Ancient mirror of Native Forest. When lit, it opens the hidden Sakura Islet Warp Circle behind Celestia Keep!',
    tab: 'sanctuary',
  },
  sakuyamon_x: {
    digiId: 'sakuyamon_x',
    speaker: 'SAKUYAMON X',
    line: 'Welcome, Tamer! Draw your daily Sakura Omikuji, harmonize our 5 pagoda bells, or spar with me in Wave 1!',
    tab: 'bells',
  },
  shogun_alphamon: {
    digiId: 'shogun_alphamon',
    speaker: 'SHOGUN ALPHAMON',
    line: 'Hold your Sacred Guard high and shatter enemy charge stances with Spirit Break! Discipline forged in steel never falters.',
    tab: 'sanctuary',
  },
  'magatama-pedestal': {
    digiId: 'amaterasumon',
    speaker: 'SACRED MAGATAMA',
    line: 'Five jade tiers hum with Digital World resonance. Gather Solar Shards from Boss Trials and Bells to forge Relic Charms!',
    tab: 'relics',
  },
  'ema-wish-wall': {
    digiId: 'sakuyamon_x',
    speaker: 'OMIKUJI & EMA WALL',
    line: 'Pull a daily fortune slip for a combat buff, or hang your own cedar Ema wish plaque on the Sanctuary Wall.',
    tab: 'omikuji',
  },
  'lotus-spring': {
    digiId: 'sakuyamon_x',
    speaker: 'KOI & LOTUS SPRING',
    line: 'Golden Data-Koi ripple across warm spring waters—restoring 100% Party HP and refilling Sakura Elixirs!',
    tab: 'sanctuary',
  },
  'suzu-bell-rack': {
    digiId: 'sakuyamon_x',
    speaker: '5-TIER SUZU BELLS',
    line: 'Listen carefully to the 5 pagoda roof bells and echo their melody to unlock permanent +20% Suzu Resonance ATK!',
    tab: 'bells',
  },
  'celestia-chronicle': {
    digiId: 'shogun_alphamon',
    speaker: 'SANCTUARY CHRONICLE',
    line: 'Track your Oracle Rank, unlock 25% Juyosho Supply discounts, complete Daily 3/3 Stamps, and inspect the 4 Citadel Seals!',
    tab: 'license',
  },
};

const BELL_FREQS = [261.63, 293.66, 329.63, 392.0, 523.25];

let bellAudioCtx: AudioContext | null = null;
function playSuzuChime(freq: number): void {
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) {
      sfx.blip();
      return;
    }
    if (!bellAudioCtx) bellAudioCtx = new Ctor();
    if (bellAudioCtx.state === 'suspended') void bellAudioCtx.resume();
    const now = bellAudioCtx.currentTime;
    const osc = bellAudioCtx.createOscillator();
    const gain = bellAudioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.36);
    osc.connect(gain);
    gain.connect(bellAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  } catch {
    sfx.blip();
  }
}

function hydrateIcons(root: ParentNode): void {
  root.querySelectorAll<HTMLCanvasElement>('[data-item-icon]').forEach((c) => {
    const key = c.getAttribute('data-item-icon');
    if (key) renderPokemonItemIcon(c, key);
  });
}

function drawDigimonPortrait(canvas: HTMLCanvasElement | null, digiId: string): void {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const sprites = getDigimonSpritesSync(digiId);
  const frame = sprites?.icon || sprites?.largeIdle?.[0] || sprites?.overworld?.[0];
  if (frame) {
    const scale = Math.min((canvas.width - 4) / frame.width, (canvas.height - 4) / frame.height);
    const dw = Math.max(12, Math.round(frame.width * scale));
    const dh = Math.max(12, Math.round(frame.height * scale));
    ctx.drawImage(
      frame.canvas,
      Math.round((canvas.width - dw) / 2),
      Math.round((canvas.height - dh) / 2),
      dw,
      dh
    );
    return;
  }

  requestDigimonSprites(digiId, () => drawDigimonPortrait(canvas, digiId), 'full');
  const entry = getDigimonById(digiId);
  ctx.fillStyle = '#064e3b';
  ctx.fillRect(4, 4, canvas.width - 8, canvas.height - 8);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((entry?.name || digiId).slice(0, 2).toUpperCase(), canvas.width / 2, canvas.height / 2);
}

export function initCelestiaPage(): (() => void) | null {
  const root = document.getElementById('celestia-root');
  if (!root) return null;

  hydrateIcons(root);

  const tabBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-cel-tab]'));
  const panes = Array.from(root.querySelectorAll<HTMLElement>('[data-cel-pane]'));

  const battleCanvasEl = document.getElementById('cel-battle-canvas') as HTMLCanvasElement | null;
  const chimeCanvasEl = document.getElementById('cel-chime-canvas') as HTMLCanvasElement | null;
  const battleCtrl = battleCanvasEl ? createCelestiaBattleCanvas(battleCanvasEl) : null;
  const chimeCtrl = chimeCanvasEl ? createCelestiaChimeCanvas(chimeCanvasEl) : null;

  let activeTab: CelestiaTabId = 'sanctuary';
  let selectedFighterId = 'omnimon';
  let selectedChallenge: ChallengeMode = 'amaterasumon';
  let activeSpeakerId = 'amaterasumon';

  const battle = {
    active: false,
    gauntlet: false,
    waves: ['amaterasumon'] as CelestiaBossId[],
    waveIdx: 0,
    turn: 1,
    pHp: 230,
    pMaxHp: 230,
    pBurst: 0,
    elixirs: 2,
    bHp: 265,
    bMaxHp: 265,
    bCharging: false,
    busy: false,
  };

  let chimeTierNotes = 3;
  let chimeStreak = 0;
  const bellTimers: number[] = [];
  const bellSeq = {
    active: false,
    playing: false,
    sequence: [] as number[],
    inputIdx: 0,
  };

  const clearBellTimers = () => {
    while (bellTimers.length) {
      window.clearTimeout(bellTimers.pop()!);
    }
  };

  const setDialogue = (speaker: string, line: string, digiId = activeSpeakerId) => {
    activeSpeakerId = digiId;
    const spEl = document.getElementById('cel-dialogue-speaker');
    const txEl = document.getElementById('cel-dialogue-text');
    const port = document.getElementById('cel-speaker-portrait') as HTMLCanvasElement | null;
    if (spEl) spEl.textContent = `${speaker}: `;
    if (txEl) txEl.textContent = line;
    drawDigimonPortrait(port, digiId);
  };

  const selectTab = (tab: CelestiaTabId) => {
    activeTab = tab;
    for (const b of tabBtns) {
      const on = b.getAttribute('data-cel-tab') === tab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    }
    for (const p of panes) {
      p.hidden = p.getAttribute('data-cel-pane') !== tab;
    }
    battleCtrl?.setActive(tab === 'sanctuary');
    chimeCtrl?.setActive(tab === 'bells');
  };

  const appendLog = (msg: string) => {
    const log = document.getElementById('cel-battle-log');
    if (!log) return;
    const row = document.createElement('div');
    row.textContent = msg;
    log.prepend(row);
    while (log.children.length > 8) {
      log.lastElementChild?.remove();
    }
  };

  const renderChallengeBanner = () => {
    const focusBoss: CelestiaBossId = battle.active
      ? battle.waves[battle.waveIdx]
      : selectedChallenge === 'gauntlet'
        ? 'amaterasumon'
        : selectedChallenge;
    const spec = BOSS_SPECS[focusBoss];

    const kickerEl = document.getElementById('cel-vs-kicker');
    const nameEl = document.getElementById('cel-vs-name');
    const weakEl = document.getElementById('cel-vs-weak');
    const portEl = document.getElementById('cel-vs-boss-portrait') as HTMLCanvasElement | null;

    if (kickerEl) {
      kickerEl.textContent =
        selectedChallenge === 'gauntlet' ? 'VS CELESTIA GUARDIANS · 3-WAVE IMPERIAL GAUNTLET' : spec.kicker;
    }
    if (nameEl) nameEl.textContent = spec.name;
    drawDigimonPortrait(portEl, spec.id);

    if (weakEl) {
      weakEl.innerHTML = '';
      const lbl = document.createElement('span');
      lbl.textContent = 'WEAK TO:';
      weakEl.appendChild(lbl);
      for (const t of spec.weaknesses) {
        const sp = document.createElement('span');
        sp.className = `pkm-type pkm-type--${t}`;
        sp.textContent = t.toUpperCase();
        weakEl.appendChild(sp);
      }
    }

    root.querySelectorAll<HTMLButtonElement>('[data-cel-challenge]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-cel-challenge') === selectedChallenge);
    });
  };

  const syncBattleBars = () => {
    const focusBoss: CelestiaBossId = battle.active
      ? battle.waves[battle.waveIdx]
      : selectedChallenge === 'gauntlet'
        ? 'sakuyamon_x'
        : selectedChallenge;
    const bossSpec = BOSS_SPECS[focusBoss];
    const fighterSpec = CHAMPION_STATS[selectedFighterId] || CHAMPION_STATS.omnimon;

    battleCtrl?.setCombatants(selectedFighterId, bossSpec.id, isCitadelSealUnlocked('celestia-citadel'));
    battleCtrl?.setBossCharging(battle.active && battle.bCharging);

    const sigMoveName = document.getElementById('cel-move-sig-name');
    if (sigMoveName) sigMoveName.textContent = fighterSpec.move.toUpperCase();

    const pMax = battle.active ? battle.pMaxHp : fighterSpec.hp;
    const pCur = battle.active ? battle.pHp : fighterSpec.hp;
    const bMax = battle.active ? battle.bMaxHp : bossSpec.hp;
    const bCur = battle.active ? battle.bHp : bossSpec.hp;

    const pPct = Math.max(0, Math.round((pCur / Math.max(1, pMax)) * 100));
    const bPct = Math.max(0, Math.round((bCur / Math.max(1, bMax)) * 100));

    const pName = document.getElementById('cel-p-name');
    const pHpText = document.getElementById('cel-p-hp-text');
    const pHpBar = document.getElementById('cel-p-hp-bar');
    const pBurstText = document.getElementById('cel-p-burst-text');
    const pBurstBar = document.getElementById('cel-p-burst-bar');

    const bName = document.getElementById('cel-b-name');
    const bHpText = document.getElementById('cel-b-hp-text');
    const bHpBar = document.getElementById('cel-b-hp-bar');
    const bStatusText = document.getElementById('cel-b-status-text');
    const bChargeBar = document.getElementById('cel-b-charge-bar');
    const turnPill = document.getElementById('cel-turn-pill');
    const elixirSpan = document.getElementById('cel-elixir-count');

    if (pName) pName.textContent = fighterSpec.name.toUpperCase();
    if (pHpText) pHpText.textContent = `${pCur}/${pMax}`;
    if (pHpBar) {
      pHpBar.style.width = `${pPct}%`;
      pHpBar.style.background = pPct > 45 ? '#22c55e' : pPct > 20 ? '#eab308' : '#ef4444';
    }
    if (pBurstText) pBurstText.textContent = `${battle.pBurst}%`;
    if (pBurstBar) pBurstBar.style.width = `${battle.pBurst}%`;

    if (bName) bName.textContent = bossSpec.name;
    if (bHpText) bHpText.textContent = `${bCur}/${bMax}`;
    if (bHpBar) bHpBar.style.width = `${bPct}%`;
    if (bStatusText) {
      bStatusText.textContent = battle.bCharging
        ? 'CHARGING ULT!'
        : battle.active
          ? `WAVE ${battle.waveIdx + 1}/${battle.waves.length}`
          : 'READY';
    }
    if (bChargeBar) bChargeBar.style.width = battle.bCharging ? '100%' : '20%';
    if (turnPill) turnPill.textContent = battle.active ? `TURN ${battle.turn}` : 'READY';
    if (elixirSpan) elixirSpan.textContent = String(battle.elixirs);

    const canAct = battle.active && !battle.busy;
    const setDisabled = (id: string, off: boolean) => {
      const btn = document.getElementById(id) as HTMLButtonElement | null;
      if (btn) btn.disabled = off;
    };
    setDisabled('cel-act-strike', !canAct);
    setDisabled('cel-act-break', !canAct);
    setDisabled('cel-act-guard', !canAct);
    setDisabled('cel-act-burst', !canAct || battle.pBurst < 100);
    setDisabled('cel-act-elixir', !canAct || battle.elixirs <= 0 || battle.pHp >= battle.pMaxHp);
  };

  const renderEmaBoard = () => {
    const list = document.getElementById('cel-ema-list');
    if (!list) return;
    const state = loadCelestiaState();
    list.innerHTML = '';
    for (const w of state.emaWishes) {
      const card = document.createElement('div');
      card.className = 'cel-ema-plaque';
      const txt = document.createElement('div');
      txt.className = 'cel-ema-text';
      txt.textContent = w.text;
      const meta = document.createElement('div');
      meta.className = 'cel-ema-date';
      meta.textContent = w.date;
      card.appendChild(txt);
      card.appendChild(meta);
      list.appendChild(card);
    }
  };

  const renderShopAndForge = (discountPct: number, solarShards: number, ownedCharms: Record<CelestiaCharmId, boolean>) => {
    const shopList = document.getElementById('cel-shop-list');
    const walletMoney = gameStore.getState().pokedollars;
    const discountPill = document.getElementById('cel-discount-pill');
    if (discountPill) discountPill.textContent = `${discountPct}% ORACLE DISCOUNT`;

    if (shopList) {
      shopList.innerHTML = '';
      for (const item of CELESTIA_SHOP_ITEMS) {
        const finalPrice = Math.max(10, Math.round(item.price * (1 - discountPct / 100)));
        const row = document.createElement('div');
        row.className = 'cel-shop-row';

        const iconBox = document.createElement('span');
        iconBox.className = 'pkm-item-icon-box';
        const cv = document.createElement('canvas');
        cv.width = 24;
        cv.height = 24;
        cv.style.cssText = 'width:22px;height:22px;image-rendering:pixelated;';
        renderPokemonItemIcon(cv, item.iconKey);
        iconBox.appendChild(cv);

        const info = document.createElement('div');
        info.className = 'cel-shop-info';
        const nm = document.createElement('div');
        nm.className = 'cel-shop-name';
        nm.textContent = item.name;
        const ds = document.createElement('div');
        ds.className = 'cel-mono-note';
        ds.style.color = '#475569';
        ds.textContent = item.desc;
        info.appendChild(nm);
        info.appendChild(ds);

        const bagQty = gameStore.getState().bag[item.bagKey] ?? 0;

        const actions = document.createElement('div');
        actions.className = 'cel-shop-actions';

        const bagPill = document.createElement('span');
        bagPill.className = 'cel-bag-pill';
        bagPill.textContent = `BAG ×${bagQty}`;
        actions.appendChild(bagPill);

        if (discountPct > 0 && finalPrice < item.price) {
          const delEl = document.createElement('span');
          delEl.className = 'cel-price-del';
          delEl.textContent = `₽${item.price}`;
          actions.appendChild(delEl);
        }

        const buyBtn = document.createElement('button');
        buyBtn.type = 'button';
        buyBtn.className = 'pkm-btn pkm-btn--sm pkm-btn--green';
        buyBtn.disabled = walletMoney < finalPrice;
        buyBtn.textContent = `₽${finalPrice}`;
        buyBtn.addEventListener('click', () => {
          if (!gameStore.spendMoney(finalPrice)) return;
          gameStore.addBagItem(item.bagKey, 1);
          sfx.confirm();
          setDialogue('JUYOSHO KEEPER', `Purchased ${item.name} for ₽${finalPrice}! Placed safely in your Bag.`, 'sakuyamon_x');
          syncAllUi();
        });
        actions.appendChild(buyBtn);

        row.appendChild(iconBox);
        row.appendChild(info);
        row.appendChild(actions);
        shopList.appendChild(row);
      }
    }

    const shardPill = document.getElementById('cel-shards-pill');
    if (shardPill) shardPill.textContent = `${solarShards} SOLAR SHARDS`;

    const forgeList = document.getElementById('cel-forge-list');
    if (forgeList) {
      forgeList.innerHTML = '';
      for (const ch of CELESTIA_RELIC_CHARMS) {
        const owned = ownedCharms[ch.id];
        const row = document.createElement('div');
        row.className = `cel-shop-row ${owned ? 'is-owned' : ''}`;

        const iconBox = document.createElement('span');
        iconBox.className = 'pkm-item-icon-box';
        const cv = document.createElement('canvas');
        cv.width = 24;
        cv.height = 24;
        cv.style.cssText = 'width:22px;height:22px;image-rendering:pixelated;';
        renderPokemonItemIcon(cv, ch.iconKey);
        iconBox.appendChild(cv);

        const info = document.createElement('div');
        info.className = 'cel-shop-info';
        const nm = document.createElement('div');
        nm.className = 'cel-shop-name';
        nm.textContent = `${ch.name} · ${ch.effectLabel}`;
        const ds = document.createElement('div');
        ds.className = 'cel-mono-note';
        ds.style.color = '#475569';
        ds.textContent = ch.desc;
        info.appendChild(nm);
        info.appendChild(ds);

        if (owned) {
          const badge = document.createElement('span');
          badge.className = 'cel-forged-badge';
          badge.textContent = 'FORGED · ACTIVE';
          row.appendChild(iconBox);
          row.appendChild(info);
          row.appendChild(badge);
        } else {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'pkm-btn pkm-btn--sm pkm-btn--red';
          btn.disabled = solarShards < ch.costShards;
          btn.textContent = `FORGE (${ch.costShards} SHARDS)`;
          btn.addEventListener('click', () => {
            const res = forgeCelestiaCharm(ch.id);
            if (!res.ok) return;
            sfx.catchSuccess();
            triggerDigiWave('digi-celestia', `${ch.name}!`, '#fde047');
            setDialogue('AMATERASUMON', `Forged ${ch.name}! Its permanent blessing (${ch.effectLabel}) now empowers every Boss Battle!`, 'amaterasumon');
            syncAllUi();
          });
          row.appendChild(iconBox);
          row.appendChild(info);
          row.appendChild(btn);
        }
        forgeList.appendChild(row);
      }
    }
  };

  const renderPilgrimageGrid = () => {
    const grid = document.getElementById('cel-pilgrimage-grid');
    if (!grid) return;
    const state = loadCelestiaState();
    grid.innerHTML = '';

    const badge = document.getElementById('cel-pilgrim-badge');
    const sealedCount = CELESTIA_PILGRIMAGE_CITADELS.filter((c) => isCitadelSealUnlocked(c.id)).length;
    if (badge) badge.textContent = `${sealedCount}/4 SEALS AWAKENED`;

    for (const cit of CELESTIA_PILGRIMAGE_CITADELS) {
      const unlocked = isCitadelSealUnlocked(cit.id);
      const card = document.createElement('div');
      card.className = `cel-pilgrim-card ${unlocked ? 'is-unlocked' : ''}`;

      const left = document.createElement('div');
      left.style.cssText = 'display:flex;align-items:center;gap:6px;min-width:0;';
      const cv = document.createElement('canvas');
      cv.width = 24;
      cv.height = 24;
      cv.style.cssText = 'width:18px;height:18px;image-rendering:pixelated;flex-shrink:0;';
      renderPokemonItemIcon(cv, cit.iconKey);
      left.appendChild(cv);

      const txt = document.createElement('div');
      txt.style.cssText = 'min-width:0;';
      const nm = document.createElement('div');
      nm.style.cssText = 'font-family:var(--font-mono,monospace);font-size:0.64rem;font-weight:900;color:#0f172a;';
      nm.textContent = cit.name;
      const sb = document.createElement('div');
      sb.style.cssText = 'font-family:var(--font-mono,monospace);font-size:0.55rem;color:#475569;';
      sb.textContent = `${cit.regionLabel} · ${unlocked ? 'SEAL AWAKE' : 'SEALED'}`;
      txt.appendChild(nm);
      txt.appendChild(sb);
      left.appendChild(txt);

      const warpBtn = document.createElement('button');
      warpBtn.type = 'button';
      warpBtn.className = 'pkm-btn pkm-btn--sm pkm-btn--green';
      warpBtn.textContent = 'WARP';
      warpBtn.addEventListener('click', () => {
        recordCelestiaCitadelWarp(cit.id);
        sfx.door();
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem('digimon:respawn', `${cit.spawnX},${cit.spawnY},down`);
        }
        window.location.href = '/digimon?from=celestia';
      });

      card.appendChild(left);
      card.appendChild(warpBtn);
      grid.appendChild(card);
    }
    void state;
  };

  const syncAllUi = () => {
    const state = loadCelestiaState();
    const gState: GameState = gameStore.getState();
    const sealAwakened = isCitadelSealUnlocked('celestia-citadel');
    const rank = getCelestiaOracleRank(state);
    const defeatedCount = Object.values(state.bossDefeated).filter(Boolean).length;
    const charmCount = Object.values(state.ownedCharms).filter(Boolean).length;
    const today = new Date().toISOString().slice(0, 10);

    // Header Chips + 4-Citadel Seal Mini-Pips
    root.querySelectorAll<HTMLElement>('[data-cel-pip]').forEach((pip) => {
      const id = pip.getAttribute('data-cel-pip') as DigiCitadelSealId | null;
      if (id) pip.classList.toggle('is-lit', isCitadelSealUnlocked(id));
    });
    const chipSeal = document.getElementById('cel-chip-seal-val');
    if (chipSeal) chipSeal.textContent = sealAwakened ? 'AWAKENED' : 'SEALED';
    const chipRank = document.getElementById('cel-chip-rank-val');
    if (chipRank) chipRank.textContent = rank.title;
    const chipShards = document.getElementById('cel-chip-shards-val');
    if (chipShards) chipShards.textContent = String(state.solarShards);
    const chipBp = document.getElementById('cel-chip-bp-val');
    if (chipBp) chipBp.textContent = String(gState.bp);
    const chipWallet = document.getElementById('cel-chip-wallet-val');
    if (chipWallet) chipWallet.textContent = `₽${gState.pokedollars}`;

    // Tab 1 LCD & Buffs
    const lcdSeal = document.getElementById('cel-lcd-seal');
    if (lcdSeal) lcdSeal.textContent = sealAwakened ? 'AWAKENED' : 'DORMANT';
    const lcdBond = document.getElementById('cel-lcd-bond');
    if (lcdBond) lcdBond.textContent = `${state.bondHearts}/5`;
    const lcdOmikuji = document.getElementById('cel-lcd-omikuji');
    if (lcdOmikuji) lcdOmikuji.textContent = state.omikuji?.date === today ? state.omikuji.title.split('·')[0].trim() : 'READY';
    const lcdWins = document.getElementById('cel-lcd-wins');
    if (lcdWins) lcdWins.textContent = `${defeatedCount}/3 (${state.bossWinsTotal})`;

    const buffNote = document.getElementById('cel-battle-buff-note');
    if (buffNote) {
      const buffs: string[] = [];
      if (state.bellsHarmonized) buffs.push('+20% Suzu Bell ATK');
      if (state.omikuji?.date === today) buffs.push(`Omikuji: ${state.omikuji.buffLabel}`);
      if (state.ownedCharms.yata_mirror) buffs.push('Yata Charm (+15% ATK)');
      if (state.ownedCharms.izuna_sakura) buffs.push('Izuna Ofuda (+15% CRIT/+1 Elixir)');
      if (state.ownedCharms.shogun_aegis) buffs.push('Shogun Aegis (+35 HP)');
      if (state.bondHearts > 0) buffs.push(`Bond +${state.bondHearts * 3}% ATK`);
      buffNote.textContent =
        buffs.length > 0
          ? `ACTIVE SYNERGIES: ${buffs.join(' · ')}`
          : 'Chime Suzu Bells (+20% ATK), draw Omikuji, or forge Relic Charms with Solar Shards!';
    }

    // Amaterasumon Bond Card
    drawDigimonPortrait(document.getElementById('cel-bond-portrait') as HTMLCanvasElement | null, 'amaterasumon');
    const heartsEl = document.getElementById('cel-bond-hearts');
    if (heartsEl) {
      heartsEl.textContent = '♥'.repeat(state.bondHearts) + '○'.repeat(5 - state.bondHearts);
    }
    const incenseBtn = document.getElementById('cel-incense-btn') as HTMLButtonElement | null;
    if (incenseBtn) {
      const offered = state.lastIncenseDate === today;
      incenseBtn.disabled = offered;
      incenseBtn.textContent = offered ? 'INCENSE OFFERED TODAY' : 'OFFER SOLAR INCENSE (+₽150, +3 BP)';
    }
    const giftBtn = document.getElementById('cel-gift-btn') as HTMLButtonElement | null;
    if (giftBtn) {
      const claimedToday = state.dawnGiftClaimedDate === today;
      giftBtn.disabled = state.bondHearts < 3 || claimedToday;
      giftBtn.textContent =
        state.bondHearts < 3
          ? `DAWN GIFT (NEED LV.3 BOND)`
          : claimedToday
            ? 'DAWN GIFT CLAIMED TODAY'
            : 'CLAIM DAWN GIFT (+1 SHARD, +1 SITRUS)';
    }

    // Tab 2 Bells LCD
    const bellToday = document.getElementById('cel-chime-today');
    if (bellToday) bellToday.textContent = `${state.dailyBellCount}/${CELESTIA_DAILY_BELL_LIMIT}`;
    const bellTotal = document.getElementById('cel-chime-total');
    if (bellTotal) bellTotal.textContent = String(state.bellsClearedTotal);
    const bellStreakEl = document.getElementById('cel-chime-streak');
    if (bellStreakEl) bellStreakEl.textContent = `${chimeStreak}x`;
    const bellStepEl = document.getElementById('cel-chime-step');
    if (bellStepEl) {
      bellStepEl.textContent = bellSeq.active ? `${bellSeq.inputIdx}/${bellSeq.sequence.length}` : 'READY';
    }
    chimeCtrl?.updateState({
      tierNotes: chimeTierNotes,
      phase: bellSeq.playing ? 'playing' : bellSeq.active ? 'input' : 'idle',
      progressCount: bellSeq.inputIdx,
      targetLength: bellSeq.sequence.length || chimeTierNotes,
      streak: chimeStreak,
      sealLit: sealAwakened,
    });

    // Tab 3 Omikuji + Ema + Pilgrimage
    const omiSlip = document.getElementById('cel-omikuji-slip');
    const omiBadge = document.getElementById('cel-omikuji-badge');
    const omiStamp = document.getElementById('cel-omikuji-stamp');
    if (omiBadge) {
      omiBadge.textContent = state.omikuji?.date === today ? 'ACTIVE TODAY' : 'READY TO DRAW';
    }
    if (omiStamp) {
      omiStamp.textContent = state.omikuji?.date === today ? '御神籤 · BLESSED' : '御神籤 · READY';
    }
    if (omiSlip && state.omikuji?.date === today) {
      omiSlip.innerHTML = '';
      const h = document.createElement('div');
      h.style.cssText = 'font-family:var(--font-mono,monospace);font-size:0.74rem;font-weight:900;color:#9d174d;';
      h.textContent = state.omikuji.title;
      const p = document.createElement('p');
      p.className = 'cel-mono-note';
      p.style.margin = '3px 0 0';
      p.textContent = `Active Arena Buff: ${state.omikuji.buffLabel} (valid until midnight UTC).`;
      omiSlip.appendChild(h);
      omiSlip.appendChild(p);
    }
    renderEmaBoard();
    renderPilgrimageGrid();

    // Tab 4 Shop & Relic Forge
    renderShopAndForge(rank.discountPct, state.solarShards, state.ownedCharms);

    // Tab 5 License Card, Daily Stamps & Milestones
    drawDigimonPortrait(document.getElementById('cel-license-portrait') as HTMLCanvasElement | null, 'sakuyamon_x');
    const rankTitle = document.getElementById('cel-rank-title');
    if (rankTitle) {
      rankTitle.textContent = rank.title;
      rankTitle.style.background = rank.color;
    }
    const rankDiscount = document.getElementById('cel-rank-discount-note');
    if (rankDiscount) rankDiscount.textContent = `${rank.discountPct}% JUYOSHO DISCOUNT`;
    const rankPts = document.getElementById('cel-rank-pts');
    if (rankPts) rankPts.textContent = rank.nextAt ? `${rank.points} / ${rank.nextAt} PTS` : `${rank.points} MAX PTS`;
    const rankFill = document.getElementById('cel-rank-fill');
    if (rankFill) {
      const pct = rank.nextAt ? Math.min(100, Math.round((rank.points / rank.nextAt) * 100)) : 100;
      rankFill.style.width = `${pct}%`;
    }

    const setStat = (id: string, val: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setStat('cel-stat-chimes', String(state.bellsClearedTotal));
    setStat('cel-stat-streak', `${state.bestBellStreak}x`);
    setStat('cel-stat-wins', String(state.bossWinsTotal));
    setStat('cel-stat-bond', `${state.bondHearts}/5`);
    setStat('cel-stat-shards', String(state.solarShards));
    setStat('cel-stat-charms', `${charmCount}/3`);

    // Daily 3/3 Stamps
    const stampsRow = document.getElementById('cel-daily-stamps');
    if (stampsRow) {
      stampsRow.innerHTML = '';
      const tasks: Array<[string, boolean]> = [
        ['SUZU BELLS', state.dailyTasks.bells],
        ['OMIKUJI / INCENSE', state.dailyTasks.blessing],
        ['BOSS TRIAL', state.dailyTasks.boss],
      ];
      for (const [label, done] of tasks) {
        const pill = document.createElement('span');
        pill.className = `cel-stamp-pill ${done ? 'is-done' : ''}`;
        pill.textContent = `${done ? '[OK]' : '[  ]'} ${label}`;
        stampsRow.appendChild(pill);
      }
    }
    const stampBtn = document.getElementById('cel-claim-stamp-btn') as HTMLButtonElement | null;
    if (stampBtn) {
      const doneCount = [state.dailyTasks.bells, state.dailyTasks.blessing, state.dailyTasks.boss].filter(Boolean).length;
      stampBtn.disabled = doneCount < 3 || state.dailyTasks.stampClaimed;
      stampBtn.textContent = state.dailyTasks.stampClaimed
        ? '3/3 STAMP CLAIMED TODAY'
        : `CLAIM ${doneCount}/3 STAMP (+₽300, +8 BP, +2 SHARDS)`;
    }

    // Milestones Grid
    const mileGrid = document.getElementById('cel-milestones-grid');
    if (mileGrid) {
      mileGrid.innerHTML = '';
      const miles: Array<[string, boolean]> = [
        ['HARMONIZE SUZU BELLS', state.bellsHarmonized],
        ['DEFEAT SAKUYAMON X', state.bossDefeated.sakuyamon_x],
        ['DEFEAT SHOGUN ALPHAMON', state.bossDefeated.shogun_alphamon],
        ['AWAKEN CELESTIA SEAL', sealAwakened],
        ['CLEAR 3-WAVE GAUNTLET', state.gauntletClears > 0],
        ['FORGE ALL 3 CHARMS', charmCount >= 3],
      ];
      for (const [title, done] of miles) {
        const div = document.createElement('div');
        div.className = `cel-milestone ${done ? 'is-done' : ''}`;
        div.textContent = `${done ? '★' : '○'} ${title}`;
        mileGrid.appendChild(div);
      }
    }

    renderChallengeBanner();
    syncBattleBars();
  };

  const startBossBattle = (mode: ChallengeMode) => {
    const state = loadCelestiaState();
    const base = CHAMPION_STATS[selectedFighterId] || CHAMPION_STATS.omnimon;
    const today = new Date().toISOString().slice(0, 10);
    const activeOmi = state.omikuji?.date === today ? state.omikuji : null;
    const hpMul = activeOmi?.buffKey === 'hp' ? 1.2 : 1.0;
    const aegisHp = state.ownedCharms.shogun_aegis ? 35 : 0;

    battle.active = true;
    battle.gauntlet = mode === 'gauntlet';
    battle.waves = mode === 'gauntlet' ? ['sakuyamon_x', 'shogun_alphamon', 'amaterasumon'] : [mode];
    battle.waveIdx = 0;
    battle.turn = 1;
    battle.pMaxHp = Math.round(base.hp * hpMul) + aegisHp;
    battle.pHp = battle.pMaxHp;
    battle.pBurst = activeOmi?.buffKey === 'burst' ? 20 : 0;
    battle.elixirs = 2 + (activeOmi?.buffKey === 'elixir' ? 1 : 0) + (state.ownedCharms.izuna_sakura ? 1 : 0);
    battle.bCharging = false;
    battle.busy = false;

    const boss = BOSS_SPECS[battle.waves[0]];
    battle.bMaxHp = boss.hp;
    battle.bHp = boss.hp;

    sfx.select();
    selectTab('sanctuary');
    triggerDigiWave('digi-celestia', `VS ${boss.name}!`, '#f43f5e');
    setDialogue(boss.name, `Show me your Champion bond, ${base.name}! En garde!`, boss.id);
    appendLog(`Challenge begun: ${base.name} vs ${boss.name} (${boss.hp} HP).`);
    syncAllUi();
  };

  const handleVictory = () => {
    const boss = BOSS_SPECS[battle.waves[battle.waveIdx]];
    const isFinal = battle.waveIdx >= battle.waves.length - 1;
    const { newlyAwakenedSeal, shardsAwarded } = recordCelestiaBossWin(boss.id, battle.gauntlet && isFinal);

    const moneyGain = boss.rewardMoney + (battle.gauntlet && isFinal ? 160 : 0);
    const bpGain = boss.rewardBp + (battle.gauntlet && isFinal ? 6 : 0);
    gameStore.addMoney(moneyGain);
    gameStore.addBp(bpGain);
    sfx.catchSuccess();
    appendLog(`VICTORY! ${boss.name} defeated (+₽${moneyGain}, +${bpGain} BP, +${shardsAwarded} Solar Shards)!`);

    if (!isFinal) {
      battle.waveIdx += 1;
      battle.turn = 1;
      battle.bCharging = false;
      const nextBoss = BOSS_SPECS[battle.waves[battle.waveIdx]];
      battle.bMaxHp = nextBoss.hp;
      battle.bHp = nextBoss.hp;
      battle.pHp = Math.min(battle.pMaxHp, battle.pHp + Math.round(battle.pMaxHp * 0.35));
      battleCtrl?.triggerHeal('player', '+35% WAVE HEAL');
      triggerDigiWave('digi-celestia', `WAVE ${battle.waveIdx + 1}: ${nextBoss.name}!`, '#fbbf24');
      setDialogue(nextBoss.name, `${boss.name} stepped aside—now face Wave ${battle.waveIdx + 1} of Celestia Imperial Trial!`, nextBoss.id);
      syncAllUi();
      return;
    }

    battle.active = false;
    battle.busy = false;
    triggerDigiWave(
      'digi-celestia',
      newlyAwakenedSeal ? 'CELESTIA SEAL AWAKENED!' : 'SANCTUARY VICTORY!',
      '#fde047'
    );
    setDialogue(
      boss.name,
      newlyAwakenedSeal
        ? `Magnificent! The Celestia Elemental Seal awakens across the Yata Mirror (+${shardsAwarded} Solar Shards). Check the Sakura Warp Circle (76, 70) outside!`
        : `Well fought, Tamer! Claim +₽${moneyGain}, +${bpGain} BP & +${shardsAwarded} Solar Shards for the Relic Forge.`,
      boss.id
    );
    syncAllUi();
  };

  const performCombatAction = (action: 'strike' | 'break' | 'guard' | 'burst' | 'elixir') => {
    if (!battle.active || battle.busy) return;
    battle.busy = true;
    syncBattleBars();

    const state = loadCelestiaState();
    const today = new Date().toISOString().slice(0, 10);
    const activeOmi = state.omikuji?.date === today ? state.omikuji : null;
    const base = CHAMPION_STATS[selectedFighterId] || CHAMPION_STATS.omnimon;
    const boss = BOSS_SPECS[battle.waves[battle.waveIdx]];

    const atkMul =
      (state.bellsHarmonized ? 1.2 : 1.0) *
      (activeOmi?.buffKey === 'atk' ? 1.15 : 1.0) *
      (state.ownedCharms.yata_mirror ? 1.15 : 1.0) *
      (1 + state.bondHearts * 0.03);
    const critChance =
      0.15 + (activeOmi?.buffKey === 'crit' ? 0.15 : 0) + (state.ownedCharms.izuna_sakura ? 0.15 : 0);
    const isCrit = Math.random() < critChance;
    const critMul = isCrit ? 1.35 : 1.0;

    let guarding = false;
    if (action === 'elixir') {
      if (battle.elixirs > 0) {
        battle.elixirs -= 1;
        const heal = Math.round(battle.pMaxHp * 0.45);
        battle.pHp = Math.min(battle.pMaxHp, battle.pHp + heal);
        sfx.heal();
        battleCtrl?.triggerHeal('player', `+${heal} HP`);
        appendLog(`Used Sakura Elixir! Restored +${heal} HP.`);
      }
    } else if (action === 'guard') {
      guarding = true;
      const counterScale = state.ownedCharms.shogun_aegis ? 0.75 : 0.45;
      const counter = Math.round(base.atk * counterScale * atkMul);
      battle.bHp = Math.max(0, battle.bHp - counter);
      battle.pBurst = Math.min(100, battle.pBurst + 35);
      sfx.select();
      battleCtrl?.triggerShield('player', `GUARD! -${counter}`);
      appendLog(`Sacred Guard braced! Countered ${counter} dmg (+35% Burst).`);
    } else {
      let scale = 1.0;
      let moveLabel = base.move;
      let burstGain = 25;
      let brokeCharge = false;
      let vfx: 'strike' | 'break' | 'burst' = 'strike';
      let color = '#38bdf8';

      if (action === 'break') {
        moveLabel = 'Spirit Break';
        vfx = 'break';
        color = '#fb923c';
        if (battle.bCharging) {
          scale = 1.45;
          battle.bCharging = false;
          brokeCharge = true;
        } else {
          scale = 0.88;
        }
        burstGain = 20;
      } else if (action === 'burst' && battle.pBurst >= 100) {
        moveLabel = 'SANCTUARY DIGI-BURST';
        vfx = 'burst';
        color = '#fde047';
        scale = 2.15;
        battle.pBurst = 0;
        burstGain = 0;
      }

      const dmg = Math.max(12, Math.round(base.atk * scale * atkMul * critMul));
      battle.bHp = Math.max(0, battle.bHp - dmg);
      battle.pBurst = Math.min(100, battle.pBurst + burstGain);
      sfx.confirm();
      battleCtrl?.triggerAttack(
        'player',
        vfx,
        brokeCharge ? `BREAK -${dmg}!` : isCrit ? `CRIT -${dmg}!` : `-${dmg}`,
        color
      );
      appendLog(
        `${base.name} used ${moveLabel} for ${dmg} dmg${isCrit ? ' (CRIT!)' : ''}${brokeCharge ? ' (CANCELED BOSS ULT!)' : ''}!`
      );
    }

    syncBattleBars();
    if (battle.bHp <= 0) {
      handleVictory();
      return;
    }

    window.setTimeout(() => {
      if (!battle.active) return;

      if (battle.bCharging) {
        const rawUlt = Math.round(boss.atk * 1.85);
        const dmg = guarding ? Math.max(4, Math.round(rawUlt * (state.ownedCharms.shogun_aegis ? 0.2 : 0.3))) : rawUlt;
        battle.pHp = Math.max(0, battle.pHp - dmg);
        battle.bCharging = false;
        sfx.select();
        battleCtrl?.triggerAttack('boss', 'boss_ult', guarding ? `BLOCK -${dmg}` : `ULT -${dmg}!`, '#f43f5e');
        appendLog(`${boss.name} unleashed ${boss.ult} for ${dmg} dmg${guarding ? ' (GUARDED!)' : ''}!`);
      } else {
        const dmg = guarding ? Math.max(4, Math.round(boss.atk * 0.4)) : boss.atk;
        battle.pHp = Math.max(0, battle.pHp - dmg);
        battleCtrl?.triggerAttack('boss', 'boss_hit', `-${dmg}`, '#fb923c');
        appendLog(`${boss.name} used ${boss.move} for ${dmg} dmg.`);

        if (battle.turn % 2 === 0 && battle.bHp > 0) {
          battle.bCharging = true;
          setDialogue(boss.name, `Prepare yourself—gathering radiant energy for ${boss.ult}! Use Spirit Break or Sacred Guard!`, boss.id);
        }
      }

      if (battle.pHp <= 0) {
        battle.active = false;
        battle.busy = false;
        setDialogue('SAKUYAMON X', 'Your Champion fell! Tap KOI SPRING HEAL 100% or challenge again once rested.', 'sakuyamon_x');
        appendLog(`${base.name} fainted! Rest at Koi Spring to retry.`);
        syncBattleBars();
        return;
      }

      battle.turn += 1;
      battle.busy = false;
      syncBattleBars();
    }, 420);
  };

  const playChimeSequence = () => {
    clearBellTimers();
    bellSeq.active = true;
    bellSeq.playing = true;
    bellSeq.inputIdx = 0;
    bellSeq.sequence = Array.from({ length: chimeTierNotes }, () => Math.floor(Math.random() * 5));

    const prompt = document.getElementById('cel-chime-prompt');
    if (prompt) prompt.textContent = `Listen closely to ${chimeTierNotes} pagoda Suzu chimes...`;
    syncAllUi();

    bellSeq.sequence.forEach((bIdx, step) => {
      const t = window.setTimeout(() => {
        playSuzuChime(BELL_FREQS[bIdx]);
        chimeCtrl?.ringBell(bIdx);
        chimeCtrl?.updateState({ litBell: bIdx });
        const pad = root.querySelector<HTMLButtonElement>(`[data-cel-bell="${bIdx}"]`);
        pad?.classList.add('is-lit');

        const clearT = window.setTimeout(() => {
          pad?.classList.remove('is-lit');
          chimeCtrl?.updateState({ litBell: null });
        }, 280);
        bellTimers.push(clearT);

        if (step === bellSeq.sequence.length - 1) {
          const readyT = window.setTimeout(() => {
            bellSeq.playing = false;
            if (prompt) prompt.textContent = `Your turn! Ring keys [1]-[5] to echo the ${chimeTierNotes}-chime melody.`;
            syncAllUi();
          }, 360);
          bellTimers.push(readyT);
        }
      }, 480 * (step + 1));
      bellTimers.push(t);
    });
  };

  // Wire Tab Switches
  const onTabClick = (ev: Event) => {
    const btn = (ev.currentTarget as HTMLButtonElement) || null;
    const tab = btn?.getAttribute('data-cel-tab') as CelestiaTabId | null;
    if (tab) {
      sfx.select();
      selectTab(tab);
    }
  };
  tabBtns.forEach((b) => b.addEventListener('click', onTabClick));

  // Wire Champion Picker
  root.querySelectorAll<HTMLButtonElement>('[data-cel-fighter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-cel-fighter');
      if (!id) return;
      selectedFighterId = id;
      sfx.select();
      root.querySelectorAll<HTMLButtonElement>('[data-cel-fighter]').forEach((b) => {
        b.classList.toggle('is-lead', b.getAttribute('data-cel-fighter') === id);
      });
      syncBattleBars();
    });
  });

  // Wire Boss Challenge Selector
  root.querySelectorAll<HTMLButtonElement>('[data-cel-challenge]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ch = btn.getAttribute('data-cel-challenge') as ChallengeMode | null;
      if (!ch) return;
      selectedChallenge = ch;
      sfx.select();
      renderChallengeBanner();
      syncBattleBars();
    });
  });

  const challengeBtn = document.getElementById('cel-battle-start-btn');
  challengeBtn?.addEventListener('click', () => startBossBattle(selectedChallenge));

  document.getElementById('cel-act-strike')?.addEventListener('click', () => performCombatAction('strike'));
  document.getElementById('cel-act-break')?.addEventListener('click', () => performCombatAction('break'));
  document.getElementById('cel-act-guard')?.addEventListener('click', () => performCombatAction('guard'));
  document.getElementById('cel-act-burst')?.addEventListener('click', () => performCombatAction('burst'));
  document.getElementById('cel-act-elixir')?.addEventListener('click', () => performCombatAction('elixir'));

  document.getElementById('cel-heal-btn')?.addEventListener('click', () => {
    gameStore.healAllParty();
    sfx.heal();
    if (battle.active) {
      battle.pHp = battle.pMaxHp;
      battle.elixirs = Math.max(battle.elixirs, 2);
      battleCtrl?.triggerHeal('player', 'FULL HEAL!');
    }
    triggerDigiWave('digi-celestia', 'KOI SPRING HEAL 100%!', '#38bdf8');
    setDialogue('SAKUYAMON X', 'Sacred Koi Spring waters restored your entire Party HP to 100% and refilled Sakura Elixirs!', 'sakuyamon_x');
    syncAllUi();
  });

  document.getElementById('cel-incense-btn')?.addEventListener('click', () => {
    const { offeredToday } = offerCelestiaIncense();
    if (!offeredToday) return;
    gameStore.addMoney(150);
    gameStore.addBp(3);
    sfx.heal();
    triggerDigiWave('digi-celestia', 'SOLAR INCENSE BLESSED!', '#fbbf24');
    setDialogue('AMATERASUMON', 'Your golden incense rises through all five pagoda roofs! Accepted +₽150, +3 BP & Guardian Bond +1.', 'amaterasumon');
    syncAllUi();
  });

  document.getElementById('cel-gift-btn')?.addEventListener('click', () => {
    const { claimed } = claimAmaterasuDawnGift();
    if (!claimed) return;
    gameStore.addBagItem('sitrus_berry', 1);
    sfx.catchSuccess();
    triggerDigiWave('digi-celestia', 'DAWN GIFT RECEIVED!', '#fde047');
    setDialogue('AMATERASUMON', 'Our solar bond shines! Take +1 Solar Shard & +1 Sitrus Berry for your journey.', 'amaterasumon');
    syncAllUi();
  });

  // Wire Bells Tab
  root.querySelectorAll<HTMLButtonElement>('[data-cel-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      chimeTierNotes = Number(btn.getAttribute('data-cel-tier') || '3');
      root.querySelectorAll<HTMLButtonElement>('[data-cel-tier]').forEach((b) => {
        b.classList.toggle('is-active', Number(b.getAttribute('data-cel-tier')) === chimeTierNotes);
      });
      sfx.select();
      syncAllUi();
    });
  });

  document.getElementById('cel-listen-btn')?.addEventListener('click', playChimeSequence);

  root.querySelectorAll<HTMLButtonElement>('[data-cel-bell]').forEach((pad) => {
    pad.addEventListener('click', () => {
      const idx = Number(pad.getAttribute('data-cel-bell'));
      playSuzuChime(BELL_FREQS[idx]);
      chimeCtrl?.ringBell(idx);
      pad.classList.add('is-lit');
      window.setTimeout(() => pad.classList.remove('is-lit'), 220);

      if (!bellSeq.active || bellSeq.playing) return;
      const prompt = document.getElementById('cel-chime-prompt');

      if (idx !== bellSeq.sequence[bellSeq.inputIdx]) {
        bellSeq.active = false;
        chimeStreak = 0;
        sfx.select();
        if (prompt) prompt.textContent = 'Discordant chime! Press LISTEN TO CHIMES [SPACE] to try again.';
        syncAllUi();
        return;
      }

      bellSeq.inputIdx += 1;
      syncAllUi();

      if (bellSeq.inputIdx >= bellSeq.sequence.length) {
        bellSeq.active = false;
        chimeStreak += 1;
        const res = recordCelestiaBellWin(chimeTierNotes, chimeStreak);
        if (res.rewardedDaily) {
          gameStore.addMoney(100);
          gameStore.addBp(2);
        }
        sfx.catchSuccess();
        chimeCtrl?.triggerHarmonyBurst(
          res.shardEarned ? '+1 SOLAR SHARD!' : 'PAGODA HARMONY!',
          '#fde047'
        );
        triggerDigiWave('digi-celestia', 'SUZU BELLS HARMONIZED!', '#5eead4');
        if (prompt) {
          prompt.textContent = res.firstHarmony
            ? '5-Tier Suzu Resonance unlocked (+20% Boss Arena ATK), +₽100, +2 BP & +1 Solar Shard!'
            : res.shardEarned
              ? `Harmony clear! +1 Solar Shard${res.rewardedDaily ? ', +₽100 & +2 BP' : ''}!`
              : `Harmony clear!${res.rewardedDaily ? ' +₽100 & +2 BP awarded!' : ' (Daily bounty max reached, Streak kept!)'}`;
        }
        setDialogue('SAKUYAMON X', 'Beautiful resonance across all five pagoda tiers! +20% Suzu Bell ATK empowers your Champion.', 'sakuyamon_x');
        syncAllUi();
      }
    });
  });

  // Wire Omikuji + Ema
  document.getElementById('cel-draw-omikuji-btn')?.addEventListener('click', () => {
    const { fortune, alreadyDrawn } = drawCelestiaOmikuji();
    if (!alreadyDrawn) {
      gameStore.addMoney(80);
      gameStore.addBp(2);
      gameStore.addBagItem('heart_scale', 1);
      sfx.heal();
      triggerDigiWave('digi-celestia', fortune.title, '#f472b6');
      setDialogue('SAKUYAMON X', `Drew ${fortune.title}! Active buff: ${fortune.buffLabel}, plus +₽80, +2 BP & +1 Heart Scale!`, 'sakuyamon_x');
    } else {
      sfx.select();
      setDialogue('SAKUYAMON X', `Today's Omikuji (${fortune.title}) is already blessing your team: ${fortune.buffLabel}.`, 'sakuyamon_x');
    }
    syncAllUi();
  });

  const emaForm = document.getElementById('cel-ema-form') as HTMLFormElement | null;
  emaForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('cel-ema-input') as HTMLInputElement | null;
    if (!input || !input.value.trim()) return;
    addCelestiaEmaWish(input.value);
    input.value = '';
    sfx.confirm();
    triggerDigiWave('digi-celestia', 'EMA PLAQUE HUNG!', '#fbbf24');
    setDialogue('AMATERASUMON', 'Your cedar Ema plaque now hangs beside the Yata Mirror shrine.', 'amaterasumon');
    syncAllUi();
  });

  // Wire Daily 3/3 Stamp Claim
  document.getElementById('cel-claim-stamp-btn')?.addEventListener('click', () => {
    const { claimed } = claimCelestiaDailyStamp();
    if (!claimed) return;
    gameStore.addMoney(300);
    gameStore.addBp(8);
    sfx.catchSuccess();
    triggerDigiWave('digi-celestia', 'DAILY 3/3 STAMP COMPLETE!', '#fde047');
    setDialogue('SHOGUN ALPHAMON', 'Outstanding Sanctuary discipline! Claimed +₽300, +8 BP & +2 Solar Shards!', 'shogun_alphamon');
    syncAllUi();
  });

  // Wire Exit & Station Walk-To Footer Buttons
  const exitBtn = document.getElementById('cel-exit-btn') as HTMLAnchorElement | null;
  exitBtn?.addEventListener('click', () => {
    sessionStorage.setItem('digimon:respawn', '76,81,down');
  });

  root.querySelectorAll<HTMLButtonElement>('[data-cel-walk]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const propId = btn.getAttribute('data-cel-walk');
      if (!propId) return;
      document.querySelector<HTMLButtonElement>(`.town-label[data-id="${propId}"]`)?.click();
      setHighlightedCelestiaStation(propId);
      const copy = STATION_SPEAKER_COPY[propId];
      if (copy) {
        setDialogue(copy.speaker, copy.line, copy.digiId);
        if (copy.tab) selectTab(copy.tab);
      }
    });
  });

  const onPropInteract = (e: Event) => {
    const ce = e as CustomEvent<{ id?: string; tabTarget?: CelestiaTabId }>;
    const propId = ce.detail?.id;
    if (!propId) return;
    setHighlightedCelestiaStation(propId);
    const copy = STATION_SPEAKER_COPY[propId];
    if (copy) {
      setDialogue(copy.speaker, copy.line, copy.digiId);
    }
    if (ce.detail?.tabTarget && (['sanctuary', 'bells', 'omikuji', 'relics', 'license'] as string[]).includes(ce.detail.tabTarget)) {
      selectTab(ce.detail.tabTarget);
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!document.getElementById('celestia-root')) return;
    if (
      document.activeElement instanceof HTMLInputElement ||
      document.activeElement instanceof HTMLTextAreaElement ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey
    ) {
      return;
    }
    if (activeTab === 'bells') {
      if (e.code === 'Space') {
        e.preventDefault();
        playChimeSequence();
        return;
      }
      if (e.key >= '1' && e.key <= '5') {
        const idx = Number(e.key) - 1;
        root.querySelector<HTMLButtonElement>(`[data-cel-bell="${idx}"]`)?.click();
        return;
      }
    }
    if (activeTab === 'sanctuary' && battle.active && !battle.busy) {
      if (e.key === '1') performCombatAction('strike');
      else if (e.key === '2') performCombatAction('break');
      else if (e.key === '3') performCombatAction('guard');
      else if (e.key === '4' && battle.pBurst >= 100) performCombatAction('burst');
    }
  };

  window.addEventListener('digi:celestia-updated', syncAllUi);
  window.addEventListener('digi:citadel-seals-updated', syncAllUi);
  window.addEventListener('town:digi-prop-interact', onPropInteract);
  window.addEventListener('keydown', onKeyDown);

  selectTab('sanctuary');
  root.querySelectorAll<HTMLCanvasElement>('[data-cel-fighter-portrait]').forEach((cv) => {
    const fid = cv.getAttribute('data-cel-fighter-portrait');
    if (fid) drawDigimonPortrait(cv, fid);
  });
  root.querySelectorAll<HTMLCanvasElement>('[data-cel-dossier-portrait]').forEach((cv) => {
    const gid = cv.getAttribute('data-cel-dossier-portrait');
    if (gid) drawDigimonPortrait(cv, gid);
  });
  setDialogue(
    'AMATERASUMON',
    'Welcome inside Celestia Imperial Sanctuary! Harmonize the 5 Suzu Bells, draw daily Omikuji, and defeat all 3 Guardians to awaken the Celestia Elemental Seal!',
    'amaterasumon'
  );
  syncAllUi();

  return () => {
    clearBellTimers();
    battleCtrl?.destroy();
    chimeCtrl?.destroy();
    window.removeEventListener('digi:celestia-updated', syncAllUi);
    window.removeEventListener('digi:citadel-seals-updated', syncAllUi);
    window.removeEventListener('town:digi-prop-interact', onPropInteract);
    window.removeEventListener('keydown', onKeyDown);
  };
}
