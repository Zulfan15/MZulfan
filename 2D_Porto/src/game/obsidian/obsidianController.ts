import { sfx } from '../sfx';
import { gameStore, type GameState } from '../store';
import { renderPokemonItemIcon } from '../pokemonItemIcons';
import { isCitadelSealUnlocked, type DigiCitadelSealId } from '../../engine/digi/digiCitadelSeals';
import { setHighlightedObsidianStation } from '../../engine/digi/obsidianScene';
import { triggerDigiWave } from '../../engine/digi/digiSceneBase';
import { getDigimonById } from '../../engine/digimonCatalog';
import { getDigimonSpritesSync, requestDigimonSprites } from '../../engine/digiSpriteLoader';
import {
  addObsidianOathInscription,
  claimObsidianDailyStamp,
  claimRagnaEmberGift,
  drawObsidianOmen,
  forgeObsidianCharm,
  getObsidianConvergenceCount,
  getObsidianWardenRank,
  loadObsidianState,
  mineObsidianVein,
  OBSIDIAN_CRUCIBLE_HEATS,
  OBSIDIAN_DAILY_FORGE_LIMIT,
  OBSIDIAN_DAILY_MINING_LIMIT,
  OBSIDIAN_MINING_VEINS,
  OBSIDIAN_PILGRIMAGE_CITADELS,
  OBSIDIAN_RELIC_CHARMS,
  OBSIDIAN_SHOP_ITEMS,
  offerObsidianEmber,
  recordObsidianBossWin,
  recordObsidianCitadelWarp,
  recordObsidianForgeWin,
  type ObsidianBossId,
  type ObsidianCharmId,
  type ObsidianCrucibleHeat,
  type ObsidianForgeContractLevel,
  type ObsidianSanctuaryState,
} from '../../engine/digi/obsidianState';
import { createObsidianBattleCanvas } from './obsidianBattleCanvas';
import { createObsidianForgeCanvas, FORGE_CONTRACTS } from './obsidianForgeCanvas';

type ObsidianTabId = 'sanctuary' | 'forge' | 'crucible' | 'relics' | 'license';
type ChallengeMode = ObsidianBossId | 'gauntlet';

interface BossSpec {
  id: ObsidianBossId;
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

const BOSS_SPECS: Record<ObsidianBossId, BossSpec> = {
  bryweludramon: {
    id: 'bryweludramon',
    kicker: 'VS SCARLET SHIELD DRAGON · WAVE 1',
    name: 'BRYWELUDRAMON',
    hp: 195,
    atk: 27,
    move: 'Red Flare Bastion',
    ult: 'Blast Shield Inferno',
    weaknesses: ['water', 'rock', 'ground'],
    rewardMoney: 125,
    rewardBp: 4,
  },
  fanglongmon_rm: {
    id: 'fanglongmon_rm',
    kicker: 'VS ABYSSAL RUIN WYRM · WAVE 2',
    name: 'FANGLONGMON RM',
    hp: 235,
    atk: 32,
    move: 'Taiji Ruin Claw',
    ult: 'Azure Soul Cataclysm',
    weaknesses: ['ice', 'fairy', 'dragon'],
    rewardMoney: 155,
    rewardBp: 5,
  },
  ragnaloardmon: {
    id: 'ragnaloardmon',
    kicker: 'VS LEGEND-ARMS SOVEREIGN · FINAL TRIAL',
    name: 'RAGNALOARDMON',
    hp: 280,
    atk: 37,
    move: 'Ignition Durandamon',
    ult: 'Direct Smasher Inferno',
    weaknesses: ['water', 'ground', 'ice'],
    rewardMoney: 235,
    rewardBp: 8,
  },
};

interface ChampionSpec {
  name: string;
  hp: number;
  atk: number;
  move: string;
  tag: string;
  elemTypes: readonly string[];
}

const CHAMPION_STATS: Record<string, ChampionSpec> = {
  omnimon: {
    name: 'Omnimon',
    hp: 230,
    atk: 44,
    move: 'Transcendent Sword',
    tag: 'LV.75 ICE/DRG',
    elemTypes: ['ice', 'dragon'],
  },
  gracenovamon: {
    name: 'GraceNovamon',
    hp: 240,
    atk: 46,
    move: 'Calydonitus Ray',
    tag: 'LV.77 ICE/WTR',
    elemTypes: ['ice', 'water'],
  },
  amaterasumon: {
    name: 'Amaterasumon',
    hp: 235,
    atk: 45,
    move: 'Dawn Radiance',
    tag: 'LV.76 WTR/SUN',
    elemTypes: ['fairy', 'water'],
  },
  gallantmon: {
    name: 'Gallantmon',
    hp: 225,
    atk: 43,
    move: 'Lightning Joust',
    tag: 'LV.73 DRG/RCK',
    elemTypes: ['dragon', 'rock'],
  },
  jesmon_x: {
    name: 'Jesmon X',
    hp: 210,
    atk: 48,
    move: 'OS Generics',
    tag: 'LV.76 RCK/GRD',
    elemTypes: ['rock', 'ground'],
  },
  vortexdramon_x: {
    name: 'Vortexdramon X',
    hp: 220,
    atk: 46,
    move: 'Tempest Vortex',
    tag: 'LV.75 DRG/ICE',
    elemTypes: ['dragon', 'ice'],
  },
  bryweludramon: {
    name: 'BryweLudramon',
    hp: 245,
    atk: 47,
    move: 'Red Flare Bastion',
    tag: 'LV.78 RCK/GRD',
    elemTypes: ['rock', 'ground'],
  },
  ragnaloardmon: {
    name: 'RagnaLoardmon',
    hp: 255,
    atk: 51,
    move: 'Ignition Durandamon',
    tag: 'LV.80 DRG/FIRE',
    elemTypes: ['dragon'],
  },
};

const HEAT_ORDER: ReadonlyArray<ObsidianCrucibleHeat> = ['stoked', 'molten', 'inferno', 'quenched'];

const GUARDIAN_TACTICAL_TIPS: Record<ObsidianBossId, string> = {
  bryweludramon:
    'BRYWELUDRAMON TIP: Weak to WATER, ROCK & GROUND! GraceNovamon, Amaterasumon, or Jesmon X deal 1.25× Super Effective, and Ember Break [2] shatters Blast Shield Inferno!',
  fanglongmon_rm:
    'FANGLONGMON RM TIP: Weak to ICE, FAIRY & DRAGON! Omnimon, GraceNovamon, or Amaterasumon pierce its armor; watch out on Turn 2 when Azure Soul Cataclysm charges!',
  ragnaloardmon:
    'RAGNALOARDMON TIP: Weak to WATER, GROUND & ICE! At ≤50% HP RagnaLoardmon ignites Phase 2 INFERNO SURGE—time Ember Break [2] for a crushing 1.90× Ult counter!',
};

function isChampionUnlocked(id: string, state: ObsidianSanctuaryState): boolean {
  if (id === 'bryweludramon') return state.bossDefeated.bryweludramon;
  if (id === 'ragnaloardmon') return isCitadelSealUnlocked('inferno-citadel');
  return Boolean(CHAMPION_STATS[id]);
}

const STATION_SPEAKER_COPY: Record<
  string,
  { digiId: string; speaker: string; line: string; tab?: ObsidianTabId }
> = {
  ragnaloardmon: {
    digiId: 'ragnaloardmon',
    speaker: 'RAGNALOARDMON',
    line: 'Beneath Mount Infinity’s Dragon-Furnace Core, temper steel on the Masterwork Anvil and conquer all 3 Keep Guardians to awaken the Obsidian Seal!',
    tab: 'sanctuary',
  },
  'furnace-core-altar': {
    digiId: 'ragnaloardmon',
    speaker: 'DRAGON-FURNACE ALTAR',
    line: 'Ancient volcanic furnace medallion linking Mount Infinity’s Obsidian Keep directly to the NW offshore Corner Islet!',
    tab: 'sanctuary',
  },
  bryweludramon: {
    digiId: 'bryweludramon',
    speaker: 'BRYWELUDRAMON',
    line: 'Well met, Tamer! Balance Bellows heat and Anvil timing on the Dragon Forge, or test your steel against my Scarlet Shields in Wave 1!',
    tab: 'forge',
  },
  fanglongmon_rm: {
    digiId: 'fanglongmon_rm',
    speaker: 'FANGLONGMON RM',
    line: 'Hold your Obsidian Guard steady and shatter charged Ults with Ember Break! Only forged resolve endures Abyssal Ruin.',
    tab: 'sanctuary',
  },
  'dragon-crucible-altar': {
    digiId: 'ragnaloardmon',
    speaker: 'OBSIDIAN DRAGON CRUCIBLE',
    line: 'An octagonal volcanic-iron hearth pulsing with molten ember energy. Spend Ember Shards from Boss Trials & Forging to craft Relic Charms!',
    tab: 'relics',
  },
  'ember-oath-stele': {
    digiId: 'bryweludramon',
    speaker: 'DRAGON-RUNE OATH STELE',
    line: 'Draw your daily Volcanic Dragon Omen for a Boss Arena buff, or carve your Legend-Arms oath onto the glowing Basalt Stele.',
    tab: 'crucible',
  },
  'magma-caldera-spring': {
    digiId: 'bryweludramon',
    speaker: 'MAGMA CALDERA SPRING',
    line: 'Mineral-rich volcanic vents warm every Champion—restoring 100% Party HP and refilling Magma Elixirs!',
    tab: 'sanctuary',
  },
  'dragon-anvil-forge': {
    digiId: 'bryweludramon',
    speaker: 'DRAGON-BLADE ANVIL FORGE',
    line: 'Keep Crucible Heat inside the 40%..80% gold band with Bellows [B] & Quench [Q], then Strike [SPACE] on gold to earn +20% Dragon-Forge ATK!',
    tab: 'forge',
  },
  'obsidian-chronicle': {
    digiId: 'fanglongmon_rm',
    speaker: 'OBSIDIAN WARDEN CHRONICLE',
    line: 'Review your Warden Rank, unlock up to 25% Foundry discounts, complete Daily 3/3 Stamps, and track all 4 Citadel Seals!',
    tab: 'license',
  },
};

let foundryAudioCtx: AudioContext | null = null;
function getFoundryAudio(): AudioContext | null {
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!foundryAudioCtx) foundryAudioCtx = new Ctor();
    if (foundryAudioCtx.state === 'suspended') void foundryAudioCtx.resume();
    return foundryAudioCtx;
  } catch {
    return null;
  }
}

function playAnvilStrikeSfx(kind: 'masterwork' | 'forged' | 'slag' | 'cold' | 'overheat'): void {
  const ac = getFoundryAudio();
  if (!ac) {
    sfx.blip();
    return;
  }
  try {
    const now = ac.currentTime;
    const baseFreq = kind === 'masterwork' ? 987.77 : kind === 'forged' ? 740 : kind === 'cold' ? 280 : 210;
    const ringOsc = ac.createOscillator();
    ringOsc.type = 'triangle';
    ringOsc.frequency.setValueAtTime(baseFreq, now);
    ringOsc.frequency.exponentialRampToValueAtTime(baseFreq * 1.12, now + 0.06);

    const overOsc = ac.createOscillator();
    overOsc.type = 'sine';
    overOsc.frequency.setValueAtTime(baseFreq * 2.41, now);

    const g1 = ac.createGain();
    g1.gain.setValueAtTime(0.002, now);
    g1.gain.linearRampToValueAtTime(kind === 'masterwork' ? 0.14 : 0.1, now + 0.008);
    g1.gain.exponentialRampToValueAtTime(0.0008, now + (kind === 'masterwork' ? 0.55 : 0.32));

    const g2 = ac.createGain();
    g2.gain.setValueAtTime(0.05, now);
    g2.gain.exponentialRampToValueAtTime(0.0005, now + 0.24);

    ringOsc.connect(g1);
    overOsc.connect(g2);
    g1.connect(ac.destination);
    g2.connect(ac.destination);
    ringOsc.start(now);
    overOsc.start(now);
    ringOsc.stop(now + 0.58);
    overOsc.stop(now + 0.26);
  } catch {
    sfx.blip();
  }
}

function playBellowsSfx(): void {
  const ac = getFoundryAudio();
  if (!ac) {
    sfx.select();
    return;
  }
  try {
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.linearRampToValueAtTime(175, now + 0.18);
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  } catch {
    sfx.select();
  }
}

function playQuenchSteamSfx(): void {
  const ac = getFoundryAudio();
  if (!ac) {
    sfx.heal();
    return;
  }
  try {
    const now = ac.currentTime;
    const len = Math.floor(ac.sampleRate * 0.22);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.45));
    const src = ac.createBufferSource();
    src.buffer = buf;
    const hp = ac.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2200, now);
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(ac.destination);
    src.start(now);
  } catch {
    sfx.heal();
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
  if (frame && frame.width > 1 && frame.height > 1) {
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
  ctx.fillStyle = '#1c1215';
  ctx.fillRect(4, 4, canvas.width - 8, canvas.height - 8);
  ctx.fillStyle = '#fb923c';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((entry?.name || digiId).slice(0, 2).toUpperCase(), canvas.width / 2, canvas.height / 2);
}

export function initObsidianPage(): (() => void) | null {
  const root = document.getElementById('obsidian-root');
  if (!root) return null;

  hydrateIcons(root);

  const tabBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-obs-tab]'));
  const panes = Array.from(root.querySelectorAll<HTMLElement>('[data-obs-pane]'));

  const battleCanvasEl = document.getElementById('obs-battle-canvas') as HTMLCanvasElement | null;
  const forgeCanvasEl = document.getElementById('obs-forge-canvas') as HTMLCanvasElement | null;
  const battleCtrl = battleCanvasEl ? createObsidianBattleCanvas(battleCanvasEl) : null;
  const forgeCtrl = forgeCanvasEl ? createObsidianForgeCanvas(forgeCanvasEl) : null;

  let activeTab: ObsidianTabId = 'sanctuary';
  let selectedFighterId = 'omnimon';
  let selectedChallenge: ChallengeMode = 'ragnaloardmon';
  let activeSpeakerId = 'ragnaloardmon';

  const battle = {
    active: false,
    gauntlet: false,
    waves: ['ragnaloardmon'] as ObsidianBossId[],
    waveIdx: 0,
    turn: 1,
    pHp: 230,
    pMaxHp: 230,
    pBurst: 0,
    elixirs: 2,
    bHp: 280,
    bMaxHp: 280,
    bCharging: false,
    phase: 1 as 1 | 2,
    heat: 'stoked' as ObsidianCrucibleHeat,
    heatShiftUsed: false,
    switchUsedThisWave: false,
    speedFast: false,
    busy: false,
  };

  let forgeContractLevel: ObsidianForgeContractLevel = 1;
  let forgeLiveQuality = 0;
  let forgeLiveStreak = 0;
  let forgeLiveHeat = 58;
  let forgeContractRunning = false;
  let bossActionTimer: number | null = null;

  const setDialogue = (speaker: string, line: string, digiId = activeSpeakerId) => {
    activeSpeakerId = digiId;
    const spEl = document.getElementById('obs-dialogue-speaker');
    const txEl = document.getElementById('obs-dialogue-text');
    const port = document.getElementById('obs-speaker-portrait') as HTMLCanvasElement | null;
    if (spEl) spEl.textContent = `${speaker}: `;
    if (txEl) txEl.textContent = line;
    drawDigimonPortrait(port, digiId);
  };

  const selectTab = (tab: ObsidianTabId) => {
    activeTab = tab;
    for (const b of tabBtns) {
      const on = b.getAttribute('data-obs-tab') === tab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    }
    for (const p of panes) {
      p.hidden = p.getAttribute('data-obs-pane') !== tab;
    }
    battleCtrl?.setActive(tab === 'sanctuary');
    forgeCtrl?.setActive(tab === 'forge');
  };

  const appendLog = (msg: string) => {
    const log = document.getElementById('obs-battle-log');
    if (!log) return;
    const row = document.createElement('div');
    row.textContent = msg;
    log.prepend(row);
    while (log.children.length > 8) {
      log.lastElementChild?.remove();
    }
  };

  const renderChallengeBanner = () => {
    const state = loadObsidianState();
    const focusBoss: ObsidianBossId = battle.active
      ? battle.waves[battle.waveIdx]
      : selectedChallenge === 'gauntlet'
        ? 'ragnaloardmon'
        : selectedChallenge;
    const spec = BOSS_SPECS[focusBoss];

    const kickerEl = document.getElementById('obs-vs-kicker');
    const nameEl = document.getElementById('obs-vs-name');
    const weakEl = document.getElementById('obs-vs-weak');
    const portEl = document.getElementById('obs-vs-boss-portrait') as HTMLCanvasElement | null;

    if (kickerEl) {
      kickerEl.textContent =
        selectedChallenge === 'gauntlet' ? 'VS OBSIDIAN KEEP GUARDIANS · 3-WAVE GAUNTLET' : spec.kicker;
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

    const tierLabels: Record<ChallengeMode, string> = {
      bryweludramon: 'W1 BRYWELUD',
      fanglongmon_rm: 'W2 FANGLONG',
      ragnaloardmon: 'RAGNALOARD',
      gauntlet: '3-WAVE ★',
    };
    root.querySelectorAll<HTMLButtonElement>('[data-obs-challenge]').forEach((btn) => {
      const ch = btn.getAttribute('data-obs-challenge') as ChallengeMode | null;
      if (!ch) return;
      btn.classList.toggle('is-active', ch === selectedChallenge);
      if (ch === 'gauntlet') {
        btn.textContent = state.gauntletClears > 0 ? `3-WAVE ★ (${state.gauntletClears})` : '3-WAVE ★';
      } else {
        const done = state.bossDefeated[ch];
        const bestT = state.bossBestTurns[ch];
        btn.textContent = done
          ? `${tierLabels[ch]} ★${bestT ? ` ${bestT}T` : ''}`
          : tierLabels[ch];
      }
    });

    root.querySelectorAll<HTMLButtonElement>('[data-obs-fighter]').forEach((cap) => {
      const fid = cap.getAttribute('data-obs-fighter');
      if (!fid) return;
      const unlocked = isChampionUnlocked(fid, state);
      const fighterSpec = CHAMPION_STATS[fid];
      const superEff =
        unlocked &&
        Boolean(fighterSpec?.elemTypes.some((et) => spec.weaknesses.includes(et)));

      cap.classList.toggle('is-lead', fid === selectedFighterId);
      cap.classList.toggle('is-locked', !unlocked);
      const superBadge = cap.querySelector<HTMLElement>('.obs-super-badge');
      const lockBadge = cap.querySelector<HTMLElement>('.obs-lock-badge');
      if (superBadge) superBadge.hidden = !superEff;
      if (lockBadge) {
        lockBadge.hidden = unlocked;
        lockBadge.textContent = fid === 'bryweludramon' ? 'BEAT W1' : 'NEED SEAL';
      }
    });
  };

  const syncBattleBars = () => {
    const focusBoss: ObsidianBossId = battle.active
      ? battle.waves[battle.waveIdx]
      : selectedChallenge === 'gauntlet'
        ? 'bryweludramon'
        : selectedChallenge;
    const bossSpec = BOSS_SPECS[focusBoss];
    const fighterSpec = CHAMPION_STATS[selectedFighterId] || CHAMPION_STATS.omnimon;
    const heatSpec = OBSIDIAN_CRUCIBLE_HEATS[battle.heat];

    battleCtrl?.setCombatants(selectedFighterId, bossSpec.id, isCitadelSealUnlocked('inferno-citadel'));
    battleCtrl?.setBossCharging(battle.active && battle.bCharging);
    battleCtrl?.setCrucibleHeat(battle.heat);
    battleCtrl?.setBossPhase(battle.active ? battle.phase : 1);
    battleCtrl?.setBattleActive(battle.active);

    const heatPill = document.getElementById('obs-heat-pill');
    const heatDesc = document.getElementById('obs-heat-desc');
    const heatCountdown = document.getElementById('obs-heat-shift-countdown');
    const shiftHeatBtn = document.getElementById('obs-shift-heat-btn') as HTMLButtonElement | null;
    const speedBtn = document.getElementById('obs-speed-toggle-btn');

    if (heatPill) {
      heatPill.textContent = `HEAT · ${heatSpec.label}`;
      heatPill.style.background = heatSpec.color;
    }
    if (heatDesc) heatDesc.textContent = heatSpec.effectSummary;
    if (heatCountdown) {
      const turnsLeft = battle.active ? (battle.turn % 2 === 0 ? 1 : 2) : 2;
      heatCountdown.textContent = battle.active ? `SHIFT: ${turnsLeft}T` : 'SHIFT: AUTO';
    }
    if (shiftHeatBtn) {
      shiftHeatBtn.disabled = !battle.active || battle.busy || battle.heatShiftUsed;
      shiftHeatBtn.textContent = battle.heatShiftUsed ? 'VENTED' : 'VENT HEAT [H]';
    }
    if (speedBtn) {
      speedBtn.textContent = battle.speedFast ? '2× SPD' : '1× SPD';
    }

    const sigMoveName = document.getElementById('obs-move-sig-name');
    if (sigMoveName) sigMoveName.textContent = fighterSpec.move.toUpperCase();

    const pMax = battle.active ? battle.pMaxHp : fighterSpec.hp;
    const pCur = battle.active ? battle.pHp : fighterSpec.hp;
    const bMax = battle.active ? battle.bMaxHp : bossSpec.hp;
    const bCur = battle.active ? battle.bHp : bossSpec.hp;

    const pPct = Math.max(0, Math.round((pCur / Math.max(1, pMax)) * 100));
    const bPct = Math.max(0, Math.round((bCur / Math.max(1, bMax)) * 100));

    const pName = document.getElementById('obs-p-name');
    const pHpText = document.getElementById('obs-p-hp-text');
    const pHpBar = document.getElementById('obs-p-hp-bar');
    const pBurstText = document.getElementById('obs-p-burst-text');
    const pBurstBar = document.getElementById('obs-p-burst-bar');

    const bName = document.getElementById('obs-b-name');
    const bHpText = document.getElementById('obs-b-hp-text');
    const bHpBar = document.getElementById('obs-b-hp-bar');
    const bStatusText = document.getElementById('obs-b-status-text');
    const bChargeBar = document.getElementById('obs-b-charge-bar');
    const turnPill = document.getElementById('obs-turn-pill');
    const elixirSpan = document.getElementById('obs-elixir-count');
    const startBtn = document.getElementById('obs-battle-start-btn');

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
        : battle.active && battle.phase === 2
          ? `P2 OVERDRIVE · W${battle.waveIdx + 1}/${battle.waves.length}`
          : battle.active
            ? `WAVE ${battle.waveIdx + 1}/${battle.waves.length}`
            : 'READY';
    }
    if (bChargeBar) bChargeBar.style.width = battle.bCharging ? '100%' : battle.phase === 2 ? '55%' : '20%';
    if (turnPill) turnPill.textContent = battle.active ? `TURN ${battle.turn}` : 'READY';
    if (elixirSpan) elixirSpan.textContent = String(battle.elixirs);
    if (startBtn) {
      startBtn.textContent = battle.active ? 'RESTART KEEP TRIAL' : 'CHALLENGE KEEP TRIAL [ENTER]';
    }

    const canAct = battle.active && !battle.busy;
    const setDisabled = (id: string, off: boolean) => {
      const btn = document.getElementById(id) as HTMLButtonElement | null;
      if (btn) btn.disabled = off;
    };
    setDisabled('obs-act-strike', !canAct);
    setDisabled('obs-act-break', !canAct);
    setDisabled('obs-act-guard', !canAct);
    setDisabled('obs-act-burst', !canAct || battle.pBurst < 100);
    setDisabled('obs-act-elixir', !canAct || battle.elixirs <= 0 || battle.pHp >= battle.pMaxHp);
  };

  // XSS-safe DOM rendering for Dragon-Rune Oath Stele inscriptions
  const renderOathBoard = () => {
    const list = document.getElementById('obs-oath-list');
    if (!list) return;
    const state = loadObsidianState();
    list.innerHTML = '';
    for (const w of state.oathInscriptions) {
      const card = document.createElement('div');
      card.className = 'obs-oath-plaque';
      const txt = document.createElement('div');
      txt.className = 'obs-oath-text';
      txt.textContent = w.text;
      const meta = document.createElement('div');
      meta.className = 'obs-oath-date';
      meta.textContent = w.date;
      card.appendChild(txt);
      card.appendChild(meta);
      list.appendChild(card);
    }
  };

  const renderShopAndForge = (
    discountPct: number,
    emberShards: number,
    ownedCharms: Record<ObsidianCharmId, boolean>
  ) => {
    const shopList = document.getElementById('obs-shop-list');
    const walletMoney = gameStore.getState().pokedollars;
    const discountPill = document.getElementById('obs-discount-pill');
    if (discountPill) discountPill.textContent = `${discountPct}% WARDEN DISCOUNT`;

    if (shopList) {
      shopList.innerHTML = '';
      for (const item of OBSIDIAN_SHOP_ITEMS) {
        const finalPrice = Math.max(10, Math.round(item.price * (1 - discountPct / 100)));
        const row = document.createElement('div');
        row.className = 'obs-shop-row';

        const iconBox = document.createElement('span');
        iconBox.className = 'pkm-item-icon-box';
        const cv = document.createElement('canvas');
        cv.width = 24;
        cv.height = 24;
        cv.style.cssText = 'width:22px;height:22px;image-rendering:pixelated;';
        renderPokemonItemIcon(cv, item.iconKey);
        iconBox.appendChild(cv);

        const info = document.createElement('div');
        info.className = 'obs-shop-info';
        const nm = document.createElement('div');
        nm.className = 'obs-shop-name';
        nm.textContent = item.name;
        const ds = document.createElement('div');
        ds.className = 'obs-mono-note';
        ds.style.color = '#57534e';
        ds.textContent = item.desc;
        info.appendChild(nm);
        info.appendChild(ds);

        const bagQty = gameStore.getState().bag[item.bagKey] ?? 0;

        const actions = document.createElement('div');
        actions.className = 'obs-shop-actions';

        const bagPill = document.createElement('span');
        bagPill.className = 'obs-bag-pill';
        bagPill.textContent = `BAG ×${bagQty}`;
        actions.appendChild(bagPill);

        if (discountPct > 0 && finalPrice < item.price) {
          const delEl = document.createElement('span');
          delEl.className = 'obs-price-del';
          delEl.textContent = `₽${item.price}`;
          actions.appendChild(delEl);
        }

        const buyBtn = document.createElement('button');
        buyBtn.type = 'button';
        buyBtn.className = 'pkm-btn pkm-btn--sm pkm-btn--red';
        buyBtn.disabled = walletMoney < finalPrice;
        buyBtn.textContent = `₽${finalPrice}`;
        buyBtn.addEventListener('click', () => {
          if (!gameStore.spendMoney(finalPrice)) return;
          gameStore.addBagItem(item.bagKey, 1);
          sfx.confirm();
          setDialogue(
            'VOLCANIC QUARTERMASTER',
            `Forged purchase of ${item.name} for ₽${finalPrice}! Packed into your Bag.`,
            'bryweludramon'
          );
          syncAllUi();
        });
        actions.appendChild(buyBtn);

        row.appendChild(iconBox);
        row.appendChild(info);
        row.appendChild(actions);
        shopList.appendChild(row);
      }
    }

    const shardPill = document.getElementById('obs-shards-pill');
    if (shardPill) shardPill.textContent = `${emberShards} EMBER SHARDS`;

    const forgeList = document.getElementById('obs-charm-forge-list');
    if (forgeList) {
      forgeList.innerHTML = '';
      for (const ch of OBSIDIAN_RELIC_CHARMS) {
        const owned = ownedCharms[ch.id];
        const row = document.createElement('div');
        row.className = `obs-shop-row ${owned ? 'is-owned' : ''}`;

        const iconBox = document.createElement('span');
        iconBox.className = 'pkm-item-icon-box';
        const cv = document.createElement('canvas');
        cv.width = 24;
        cv.height = 24;
        cv.style.cssText = 'width:22px;height:22px;image-rendering:pixelated;';
        renderPokemonItemIcon(cv, ch.iconKey);
        iconBox.appendChild(cv);

        const info = document.createElement('div');
        info.className = 'obs-shop-info';
        const nm = document.createElement('div');
        nm.className = 'obs-shop-name';
        nm.textContent = `${ch.name} · ${ch.effectLabel}`;
        const ds = document.createElement('div');
        ds.className = 'obs-mono-note';
        ds.style.color = '#57534e';
        ds.textContent = ch.desc;
        info.appendChild(nm);
        info.appendChild(ds);

        if (owned) {
          const badge = document.createElement('span');
          badge.className = 'obs-forged-badge';
          badge.textContent = 'FORGED · ACTIVE';
          row.appendChild(iconBox);
          row.appendChild(info);
          row.appendChild(badge);
        } else {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'pkm-btn pkm-btn--sm pkm-btn--gold';
          btn.disabled = emberShards < ch.costShards;
          btn.textContent = `FORGE (${ch.costShards} SHARDS)`;
          btn.addEventListener('click', () => {
            const res = forgeObsidianCharm(ch.id);
            if (!res.ok) return;
            sfx.catchSuccess();
            triggerDigiWave('digi-obsidian', `${ch.name}!`, '#f97316');
            setDialogue(
              'RAGNALOARDMON',
              `Tempered ${ch.name}! Its permanent volcanic blessing (${ch.effectLabel}) now empowers every Boss Trial!`,
              'ragnaloardmon'
            );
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

  const renderMiningVeins = (state: ObsidianSanctuaryState) => {
    const grid = document.getElementById('obs-mining-grid');
    const pill = document.getElementById('obs-mining-count-pill');
    const atCap = state.dailyMiningCount >= OBSIDIAN_DAILY_MINING_LIMIT;
    if (pill) {
      pill.textContent = `${state.dailyMiningCount}/${OBSIDIAN_DAILY_MINING_LIMIT} DAILY EXCAVATIONS`;
    }
    if (!grid) return;
    grid.innerHTML = '';

    for (const vein of OBSIDIAN_MINING_VEINS) {
      const card = document.createElement('div');
      card.className = 'obs-mining-card';

      const head = document.createElement('div');
      head.style.cssText = 'display:flex;align-items:center;gap:6px;';
      const iconBox = document.createElement('span');
      iconBox.className = 'pkm-item-icon-box';
      const cv = document.createElement('canvas');
      cv.width = 24;
      cv.height = 24;
      cv.style.cssText = 'width:20px;height:20px;image-rendering:pixelated;';
      renderPokemonItemIcon(cv, vein.iconKey);
      iconBox.appendChild(cv);

      const txt = document.createElement('div');
      txt.style.cssText = 'min-width:0;flex:1;';
      const nm = document.createElement('div');
      nm.style.cssText = 'font-family:var(--font-mono,monospace);font-size:0.64rem;font-weight:900;color:#1c1917;';
      nm.textContent = vein.name;
      const dp = document.createElement('div');
      dp.style.cssText = 'font-family:var(--font-mono,monospace);font-size:0.53rem;font-weight:800;color:#c2410c;';
      dp.textContent = `${vein.depthLabel} · ${vein.ventLabel}`;
      txt.appendChild(nm);
      txt.appendChild(dp);
      head.appendChild(iconBox);
      head.appendChild(txt);

      const ds = document.createElement('div');
      ds.className = 'obs-mono-note';
      ds.style.color = '#57534e';
      ds.textContent = vein.desc;

      const foot = document.createElement('div');
      foot.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:auto;';
      const rew = document.createElement('span');
      rew.className = 'obs-bag-pill';
      rew.textContent = `+₽${vein.rewardMoney} · +${vein.rewardBp} BP · ${vein.rewardItemLabel}`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pkm-btn pkm-btn--sm pkm-btn--red';
      btn.disabled = atCap;
      btn.textContent = atCap ? 'LIMIT 3/3' : 'MINE VEIN';
      btn.addEventListener('click', () => {
        const res = mineObsidianVein(vein.id);
        if (!res.ok || !res.spec) return;
        gameStore.addMoney(res.spec.rewardMoney);
        gameStore.addBp(res.spec.rewardBp);
        gameStore.addBagItem(res.spec.rewardItem, 1);
        sfx.confirm();
        triggerDigiWave('digi-obsidian', `${res.spec.name}!`, '#f97316');
        setDialogue(
          'BRYWELUDRAMON',
          `Foundry crew returned from ${res.spec.name}! Excavated +₽${res.spec.rewardMoney}, +${res.spec.rewardBp} BP, +1 ${res.spec.rewardItemLabel}${res.shardAwarded > 0 ? `, & +${res.shardAwarded} Ember Shard!` : '.'}`,
          'bryweludramon'
        );
        syncAllUi();
      });

      foot.appendChild(rew);
      foot.appendChild(btn);
      card.appendChild(head);
      card.appendChild(ds);
      card.appendChild(foot);
      grid.appendChild(card);
    }
  };

  const renderPilgrimageGrid = () => {
    const grid = document.getElementById('obs-pilgrimage-grid');
    if (!grid) return;
    loadObsidianState();
    grid.innerHTML = '';

    const conv = getObsidianConvergenceCount();
    const badge = document.getElementById('obs-pilgrim-badge');
    if (badge) badge.textContent = `${conv.unlocked}/${conv.total} SEALS AWAKENED`;

    const convBanner = document.getElementById('obs-convergence-banner');
    if (convBanner) {
      convBanner.classList.toggle('is-full', conv.allAwakened);
      convBanner.innerHTML = conv.allAwakened
        ? '<strong>★ 4-CITADEL GRAND CONVERGENCE ACTIVE:</strong> All 4 Island Seals roar in molten unison — <strong>+25% ALL TRIAL HP &amp; ATK</strong> unlocked!'
        : `<strong>4-CITADEL CONVERGENCE (${conv.unlocked}/${conv.total}):</strong> Awaken all 4 Island Seals (OBS · SKY · FRZ · CEL) for <strong>+25% ALL TRIAL STATS</strong>!`;
    }

    for (const cit of OBSIDIAN_PILGRIMAGE_CITADELS) {
      const unlocked = isCitadelSealUnlocked(cit.id);
      const card = document.createElement('div');
      card.className = `obs-pilgrim-card ${unlocked ? 'is-unlocked' : ''}`;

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
      nm.style.cssText = 'font-family:var(--font-mono,monospace);font-size:0.64rem;font-weight:900;color:#1c1917;';
      nm.textContent = cit.name;
      const sb = document.createElement('div');
      sb.style.cssText = 'font-family:var(--font-mono,monospace);font-size:0.55rem;color:#57534e;';
      sb.textContent = `${cit.regionLabel} · ${unlocked ? 'SEAL AWAKE' : 'SEALED'}`;
      txt.appendChild(nm);
      txt.appendChild(sb);
      left.appendChild(txt);

      const warpBtn = document.createElement('button');
      warpBtn.type = 'button';
      warpBtn.className = 'pkm-btn pkm-btn--sm pkm-btn--red';
      warpBtn.textContent = 'WARP';
      warpBtn.addEventListener('click', () => {
        recordObsidianCitadelWarp(cit.id);
        sfx.door();
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem('digimon:respawn', `${cit.spawnX},${cit.spawnY},down`);
        }
        window.location.href = '/digimon?from=obsidian';
      });

      card.appendChild(left);
      card.appendChild(warpBtn);
      grid.appendChild(card);
    }
  };

  const syncAllUi = () => {
    const state = loadObsidianState();
    const gState: GameState = gameStore.getState();
    const sealAwakened = isCitadelSealUnlocked('inferno-citadel');
    const rank = getObsidianWardenRank(state);
    const defeatedCount = Object.values(state.bossDefeated).filter(Boolean).length;
    const charmCount = Object.values(state.ownedCharms).filter(Boolean).length;
    const today = new Date().toISOString().slice(0, 10);

    root.querySelectorAll<HTMLElement>('[data-obs-pip]').forEach((pip) => {
      const id = pip.getAttribute('data-obs-pip') as DigiCitadelSealId | null;
      if (id) pip.classList.toggle('is-lit', isCitadelSealUnlocked(id));
    });
    const chipSeal = document.getElementById('obs-chip-seal-val');
    if (chipSeal) chipSeal.textContent = sealAwakened ? 'AWAKENED' : 'SEALED';
    const chipRank = document.getElementById('obs-chip-rank-val');
    if (chipRank) chipRank.textContent = rank.title;
    const chipShards = document.getElementById('obs-chip-shards-val');
    if (chipShards) chipShards.textContent = String(state.emberShards);
    const chipBp = document.getElementById('obs-chip-bp-val');
    if (chipBp) chipBp.textContent = String(gState.bp);
    const chipWallet = document.getElementById('obs-chip-wallet-val');
    if (chipWallet) chipWallet.textContent = `₽${gState.pokedollars}`;

    // Tab 1 LCD & Synergies
    const lcdSeal = document.getElementById('obs-lcd-seal');
    if (lcdSeal) lcdSeal.textContent = sealAwakened ? 'AWAKENED' : 'DORMANT';
    const lcdBond = document.getElementById('obs-lcd-bond');
    if (lcdBond) lcdBond.textContent = `${state.bondHearts}/5`;
    const lcdOmen = document.getElementById('obs-lcd-omen');
    if (lcdOmen) {
      lcdOmen.textContent = state.omen?.date === today ? state.omen.title.split('·')[0].trim() : 'READY';
    }
    const lcdWins = document.getElementById('obs-lcd-wins');
    if (lcdWins) lcdWins.textContent = `${defeatedCount}/3 (${state.bossWinsTotal})`;

    const buffNote = document.getElementById('obs-battle-buff-note');
    if (buffNote) {
      const buffs: string[] = [];
      if (state.forgeTempered) buffs.push('+20% Dragon-Forge ATK');
      if (state.masterworkForged) buffs.push('Relic Temper (+35% Start Burst)');
      if (state.omen?.date === today) buffs.push(`Omen: ${state.omen.buffLabel}`);
      if (state.ownedCharms.ragna_blade) buffs.push('Durandamon Edge (+15% ATK)');
      if (state.ownedCharms.fanglong_horn) buffs.push('Ruin Horn (+15% CRIT/+1 Elixir)');
      if (state.ownedCharms.brywelud_aegis) buffs.push('BryweLud Aegis (+35 HP)');
      if (state.bondHearts > 0) buffs.push(`Bond +${state.bondHearts * 3}% ATK`);
      if (getObsidianConvergenceCount().allAwakened) buffs.push('4-Seal Convergence (+25% HP/ATK)');
      buffNote.textContent =
        buffs.length > 0
          ? `ACTIVE SYNERGIES: ${buffs.join(' · ')}`
          : 'Temper a Dragon-Blade (+20% ATK), draw a Volcanic Omen, or forge Ember Relic Charms!';
    }

    // RagnaLoardmon Bond Card
    drawDigimonPortrait(document.getElementById('obs-bond-portrait') as HTMLCanvasElement | null, 'ragnaloardmon');
    const heartsEl = document.getElementById('obs-bond-hearts');
    if (heartsEl) {
      heartsEl.textContent = '♥'.repeat(state.bondHearts) + '○'.repeat(5 - state.bondHearts);
    }
    const offerBtn = document.getElementById('obs-offer-btn') as HTMLButtonElement | null;
    if (offerBtn) {
      const offered = state.lastOfferingDate === today;
      offerBtn.disabled = offered;
      offerBtn.textContent = offered ? 'EMBER OFFERED TODAY' : 'OFFER VOLCANIC EMBER (+₽150, +3 BP)';
    }
    const giftBtn = document.getElementById('obs-gift-btn') as HTMLButtonElement | null;
    if (giftBtn) {
      const claimedToday = state.emberGiftClaimedDate === today;
      giftBtn.disabled = state.bondHearts < 3 || claimedToday;
      giftBtn.textContent =
        state.bondHearts < 3
          ? 'LEGEND-ARMS GIFT (NEED LV.3 BOND)'
          : claimedToday
            ? 'LEGEND-ARMS GIFT CLAIMED TODAY'
            : 'CLAIM LEGEND-ARMS GIFT (+1 SHARD, +1 RESTORE)';
    }

    // Tab 2 Forge LCD & Tier 4 Durandamon Relic Unlock
    const frgToday = document.getElementById('obs-forge-today');
    if (frgToday) frgToday.textContent = `${state.dailyForgeCount}/${OBSIDIAN_DAILY_FORGE_LIMIT}`;
    const frgQualEl = document.getElementById('obs-forge-quality');
    if (frgQualEl) frgQualEl.textContent = `${forgeLiveQuality}%`;
    const frgStreakEl = document.getElementById('obs-forge-streak');
    if (frgStreakEl) {
      frgStreakEl.textContent = forgeLiveStreak >= 3 ? `${forgeLiveStreak}x FEVER!` : `${forgeLiveStreak}x`;
      frgStreakEl.style.color = forgeLiveStreak >= 3 ? '#f97316' : '';
    }
    const frgHeatEl = document.getElementById('obs-forge-heat');
    if (frgHeatEl) frgHeatEl.textContent = `${forgeLiveHeat}%`;
    const relicUnlocked = state.forgeTempered || rank.tier >= 2;
    root.querySelectorAll<HTMLButtonElement>('[data-obs-contract]').forEach((btn) => {
      const lvl = Number(btn.getAttribute('data-obs-contract'));
      if (lvl === 4) {
        btn.disabled = !relicUnlocked;
        btn.title = relicUnlocked
          ? 'Masterwork Contract: +2 Ember Shards & +35% Starting Burst!'
          : 'Temper any Forge Contract first to unlock Durandamon Relic!';
        btn.textContent = relicUnlocked
          ? 'DURANDAMON RELIC (11 · +2 SHARDS)'
          : '🔒 RELIC (TEMPER CONTRACT 1–3)';
      }
      btn.classList.toggle('is-active', lvl === forgeContractLevel);
    });
    const startContractBtn = document.getElementById('obs-forge-start-btn') as HTMLButtonElement | null;
    if (startContractBtn) {
      const spec = FORGE_CONTRACTS[forgeContractLevel];
      startContractBtn.textContent = forgeContractRunning
        ? `RE-HEAT CONTRACT (${spec.title})`
        : `START ${spec.title} CONTRACT [ENTER]`;
    }
    forgeCtrl?.updateState({
      contractLevel: forgeContractLevel,
      sealLit: sealAwakened,
    });

    // Tab 3 Omen + Deep-Core Mining + Oath Stele + Pilgrimage
    const omenSlip = document.getElementById('obs-omen-slip');
    const omenBadge = document.getElementById('obs-omen-badge');
    const omenStamp = document.getElementById('obs-omen-stamp');
    const drawOmenBtn = document.getElementById('obs-draw-omen-btn') as HTMLButtonElement | null;
    const omenDrawnToday = state.omen?.date === today;
    if (omenBadge) omenBadge.textContent = omenDrawnToday ? 'ACTIVE TODAY' : 'READY TO DRAW';
    if (omenStamp) omenStamp.textContent = omenDrawnToday ? 'CRUCIBLE · KINDLED' : 'CRUCIBLE · READY';
    if (drawOmenBtn) {
      drawOmenBtn.disabled = omenDrawnToday;
      drawOmenBtn.textContent = omenDrawnToday ? 'OMEN DRAWN TODAY' : 'DRAW VOLCANIC OMEN (+₽80)';
    }
    if (omenSlip && omenDrawnToday && state.omen) {
      omenSlip.innerHTML = '';
      const h = document.createElement('div');
      h.style.cssText = 'font-family:var(--font-mono,monospace);font-size:0.74rem;font-weight:900;color:#991b1b;';
      h.textContent = state.omen.title;
      const p = document.createElement('p');
      p.className = 'obs-mono-note';
      p.style.margin = '3px 0 0';
      p.textContent = `Active Arena Buff: ${state.omen.buffLabel} (valid until midnight UTC).`;
      omenSlip.appendChild(h);
      omenSlip.appendChild(p);
    }
    renderMiningVeins(state);
    renderOathBoard();
    renderPilgrimageGrid();

    // Tab 4 Shop & Relic Forge
    renderShopAndForge(rank.discountPct, state.emberShards, state.ownedCharms);

    // Tab 5 Warden License Card, Daily Stamps & Milestones
    drawDigimonPortrait(document.getElementById('obs-license-portrait') as HTMLCanvasElement | null, 'bryweludramon');
    const rankTitle = document.getElementById('obs-rank-title');
    if (rankTitle) {
      rankTitle.textContent = rank.title;
      rankTitle.style.background = rank.color;
    }
    const rankDiscount = document.getElementById('obs-rank-discount-note');
    if (rankDiscount) rankDiscount.textContent = `${rank.discountPct}% FOUNDRY DISCOUNT`;
    const rankPts = document.getElementById('obs-rank-pts');
    if (rankPts) rankPts.textContent = rank.nextAt ? `${rank.points} / ${rank.nextAt} PTS` : `${rank.points} MAX PTS`;
    const rankFill = document.getElementById('obs-rank-fill');
    if (rankFill) {
      const pct = rank.nextAt ? Math.min(100, Math.round((rank.points / rank.nextAt) * 100)) : 100;
      rankFill.style.width = `${pct}%`;
    }

    const setStat = (id: string, val: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setStat('obs-stat-forges', String(state.forgesClearedTotal));
    setStat('obs-stat-streak', `${state.bestForgeStreak}x`);
    setStat('obs-stat-wins', String(state.bossWinsTotal));
    setStat('obs-stat-bond', `${state.bondHearts}/5`);
    setStat('obs-stat-shards', String(state.emberShards));
    setStat('obs-stat-charms', `${charmCount}/3`);

    const stampsRow = document.getElementById('obs-daily-stamps');
    if (stampsRow) {
      stampsRow.innerHTML = '';
      const tasks: Array<[string, boolean]> = [
        ['DRAGON ANVIL FORGE', state.dailyTasks.forge],
        ['VOLCANIC OMEN / EMBER', state.dailyTasks.crucible],
        ['BOSS TRIAL', state.dailyTasks.boss],
      ];
      for (const [label, done] of tasks) {
        const pill = document.createElement('span');
        pill.className = `obs-stamp-pill ${done ? 'is-done' : ''}`;
        pill.textContent = `${done ? '[OK]' : '[  ]'} ${label}`;
        stampsRow.appendChild(pill);
      }
    }
    const stampBtn = document.getElementById('obs-claim-stamp-btn') as HTMLButtonElement | null;
    if (stampBtn) {
      const doneCount = [state.dailyTasks.forge, state.dailyTasks.crucible, state.dailyTasks.boss].filter(Boolean).length;
      stampBtn.disabled = doneCount < 3 || state.dailyTasks.stampClaimed;
      stampBtn.textContent = state.dailyTasks.stampClaimed
        ? '3/3 STAMP CLAIMED TODAY'
        : `CLAIM ${doneCount}/3 STAMP (+₽300, +8 BP, +2 SHARDS)`;
    }

    const mileGrid = document.getElementById('obs-milestones-grid');
    if (mileGrid) {
      mileGrid.innerHTML = '';
      const miles: Array<[string, boolean]> = [
        ['TEMPER DRAGON-BLADE FORGE', state.forgeTempered],
        ['FORGE DURANDAMON RELIC', state.masterworkForged],
        ['DEFEAT BRYWELUDRAMON', state.bossDefeated.bryweludramon],
        ['DEFEAT FANGLONGMON RM', state.bossDefeated.fanglongmon_rm],
        ['AWAKEN OBSIDIAN SEAL', sealAwakened],
        ['CLEAR 3-WAVE GAUNTLET', state.gauntletClears > 0],
        ['MINE DEEP-CORE ORE', state.miningCompletedTotal > 0],
        ['FORGE ALL 3 CHARMS', charmCount >= 3],
      ];
      for (const [title, done] of miles) {
        const div = document.createElement('div');
        div.className = `obs-milestone ${done ? 'is-done' : ''}`;
        div.textContent = `${done ? '★' : '○'} ${title}`;
        mileGrid.appendChild(div);
      }
    }

    root.querySelectorAll<HTMLElement>('[data-obs-dossier-status]').forEach((pill) => {
      const gid = pill.getAttribute('data-obs-dossier-status') as ObsidianBossId | null;
      if (!gid) return;
      const defeated = state.bossDefeated[gid];
      const bestT = state.bossBestTurns[gid];
      pill.classList.toggle('is-done', defeated);
      pill.textContent = defeated
        ? `CONQUERED ★${bestT ? ` (${bestT}T BEST)` : ''}`
        : 'UNDEFEATED';
    });

    renderChallengeBanner();
    syncBattleBars();
  };

  const startBossBattle = (mode: ChallengeMode) => {
    if (bossActionTimer !== null) {
      window.clearTimeout(bossActionTimer);
      bossActionTimer = null;
    }
    const state = loadObsidianState();
    if (!isChampionUnlocked(selectedFighterId, state)) {
      selectedFighterId = 'omnimon';
    }
    const base = CHAMPION_STATS[selectedFighterId] || CHAMPION_STATS.omnimon;
    const today = new Date().toISOString().slice(0, 10);
    const activeOmen = state.omen?.date === today ? state.omen : null;
    const convBonus = getObsidianConvergenceCount().allAwakened ? 1.25 : 1.0;
    const hpMul = (activeOmen?.buffKey === 'hp' ? 1.2 : 1.0) * convBonus;
    const aegisHp = state.ownedCharms.brywelud_aegis ? 35 : 0;

    battle.active = true;
    battle.gauntlet = mode === 'gauntlet';
    battle.waves = mode === 'gauntlet' ? ['bryweludramon', 'fanglongmon_rm', 'ragnaloardmon'] : [mode];
    battle.waveIdx = 0;
    battle.turn = 1;
    battle.pMaxHp = Math.round(base.hp * hpMul) + aegisHp;
    battle.pHp = battle.pMaxHp;
    battle.pBurst = Math.min(
      100,
      (activeOmen?.buffKey === 'burst' ? 35 : 0) + (state.masterworkForged ? 35 : 0)
    );
    battle.elixirs = 2 + (activeOmen?.buffKey === 'elixir' ? 1 : 0) + (state.ownedCharms.fanglong_horn ? 1 : 0);
    battle.bCharging = false;
    battle.phase = 1;
    battle.heat = 'stoked';
    battle.heatShiftUsed = false;
    battle.switchUsedThisWave = false;
    battle.busy = false;

    const boss = BOSS_SPECS[battle.waves[0]];
    battle.bMaxHp = boss.hp;
    battle.bHp = boss.hp;

    sfx.select();
    selectTab('sanctuary');
    triggerDigiWave('digi-obsidian', `VS ${boss.name}!`, '#f97316');
    setDialogue(boss.name, `Face the blazing hearth of Obsidian Keep, ${base.name}! En garde!`, boss.id);
    appendLog(`Trial begun: ${base.name} vs ${boss.name} (${boss.hp} HP) under ${OBSIDIAN_CRUCIBLE_HEATS[battle.heat].label}.`);
    syncAllUi();
  };

  const handleVictory = () => {
    const boss = BOSS_SPECS[battle.waves[battle.waveIdx]];
    const isFinal = battle.waveIdx >= battle.waves.length - 1;
    const { newlyAwakenedSeal, shardsAwarded } = recordObsidianBossWin(
      boss.id,
      battle.gauntlet && isFinal,
      battle.turn
    );

    const moneyGain = boss.rewardMoney + (battle.gauntlet && isFinal ? 160 : 0);
    const bpGain = boss.rewardBp + (battle.gauntlet && isFinal ? 6 : 0);
    gameStore.addMoney(moneyGain);
    gameStore.addBp(bpGain);
    sfx.catchSuccess();
    appendLog(`VICTORY in ${battle.turn}T! ${boss.name} defeated (+₽${moneyGain}, +${bpGain} BP, +${shardsAwarded} Ember Shards)!`);

    if (!isFinal) {
      battle.waveIdx += 1;
      battle.turn = 1;
      battle.bCharging = false;
      battle.phase = 1;
      battle.heatShiftUsed = false;
      battle.switchUsedThisWave = false;
      const nextBoss = BOSS_SPECS[battle.waves[battle.waveIdx]];
      battle.bMaxHp = nextBoss.hp;
      battle.bHp = nextBoss.hp;
      battle.pHp = Math.min(battle.pMaxHp, battle.pHp + Math.round(battle.pMaxHp * 0.35));
      battleCtrl?.triggerHeal('player', '+35% WAVE HEAL');
      triggerDigiWave('digi-obsidian', `WAVE ${battle.waveIdx + 1}: ${nextBoss.name}!`, '#fbbf24');
      setDialogue(
        nextBoss.name,
        `${boss.name} yielded — now withstand Wave ${battle.waveIdx + 1} of Mount Infinity’s Trial!`,
        nextBoss.id
      );
      syncAllUi();
      return;
    }

    battle.active = false;
    battle.busy = false;
    triggerDigiWave(
      'digi-obsidian',
      newlyAwakenedSeal ? 'OBSIDIAN SEAL AWAKENED!' : 'KEEP VICTORY!',
      '#f97316'
    );
    setDialogue(
      boss.name,
      newlyAwakenedSeal
        ? `Magnificent! The Obsidian Elemental Seal blazes across the Dragon-Furnace Core (+${shardsAwarded} Ember Shards). Inspect the Rear Warp Circle (22, 24) outside!`
        : `Formidable steel, Tamer! Claim +₽${moneyGain}, +${bpGain} BP & +${shardsAwarded} Ember Shards for the Crucible Forge.`,
      boss.id
    );
    syncAllUi();
  };

  const performCombatAction = (action: 'strike' | 'break' | 'guard' | 'burst' | 'elixir') => {
    if (!battle.active || battle.busy) return;
    battle.busy = true;
    syncBattleBars();

    const state = loadObsidianState();
    const today = new Date().toISOString().slice(0, 10);
    const activeOmen = state.omen?.date === today ? state.omen : null;
    const base = CHAMPION_STATS[selectedFighterId] || CHAMPION_STATS.omnimon;
    const boss = BOSS_SPECS[battle.waves[battle.waveIdx]];
    const convBonus = getObsidianConvergenceCount().allAwakened ? 1.25 : 1.0;

    const ragnaHeatBonus =
      selectedFighterId === 'ragnaloardmon' && (battle.heat === 'molten' || battle.heat === 'inferno') ? 1.15 : 1.0;
    const heatAtkBonus = battle.heat === 'molten' ? 1.25 : battle.heat === 'stoked' ? 1.1 : 1.0;
    const superEffective = base.elemTypes.some((et) => boss.weaknesses.includes(et));
    const elemMul = superEffective ? 1.25 : 1.0;

    const atkMul =
      (state.forgeTempered ? 1.2 : 1.0) *
      (activeOmen?.buffKey === 'atk' ? 1.15 : 1.0) *
      (state.ownedCharms.ragna_blade ? 1.15 : 1.0) *
      (1 + state.bondHearts * 0.03) *
      convBonus *
      heatAtkBonus *
      ragnaHeatBonus *
      elemMul;

    const critChance =
      0.15 +
      (activeOmen?.buffKey === 'crit' ? 0.15 : 0) +
      (state.ownedCharms.fanglong_horn ? 0.15 : 0) +
      (battle.heat === 'inferno' ? 0.35 : battle.heat === 'molten' ? 0.15 : 0);
    const isCrit = Math.random() < critChance;
    const critMul = isCrit ? 1.35 : 1.0;

    let guarding = false;
    if (action === 'elixir') {
      if (battle.elixirs > 0) {
        battle.elixirs -= 1;
        const elixirPct = battle.heat === 'quenched' ? 0.58 : 0.45;
        const heal = Math.round(battle.pMaxHp * elixirPct);
        battle.pHp = Math.min(battle.pMaxHp, battle.pHp + heal);
        sfx.heal();
        battleCtrl?.triggerHeal('player', `+${heal} HP`);
        appendLog(`Drank Magma Elixir! Restored +${heal} HP.`);
      }
    } else if (action === 'guard') {
      guarding = true;
      const bryweludReflect = selectedFighterId === 'bryweludramon' ? 0.2 : 0;
      const quenchedBonus = battle.heat === 'quenched' ? 0.45 : 0;
      const counterScale = (state.ownedCharms.brywelud_aegis ? 0.75 : 0.45) + bryweludReflect + quenchedBonus;
      const counter = Math.round(base.atk * counterScale * atkMul);
      battle.bHp = Math.max(0, battle.bHp - counter);
      battle.pBurst = Math.min(100, battle.pBurst + 35);
      sfx.select();
      battleCtrl?.triggerShield('player', `GUARD! -${counter}`);
      appendLog(`Obsidian Guard braced! Reflected ${counter} dmg (+35% Burst).`);
    } else {
      let scale = 1.0;
      let moveLabel = base.move;
      let burstGain = battle.heat === 'stoked' ? 35 : 25;
      let brokeCharge = false;
      let vfx: 'strike' | 'break' | 'burst' = 'strike';
      let color = '#f97316';

      if (action === 'break') {
        moveLabel = 'Ember Break';
        vfx = 'break';
        color = '#fbbf24';
        if (battle.bCharging) {
          scale = battle.heat === 'inferno' ? 1.9 : 1.45;
          battle.bCharging = false;
          brokeCharge = true;
        } else {
          scale = 0.88;
        }
        burstGain = battle.heat === 'stoked' ? 30 : 20;
      } else if (action === 'burst' && battle.pBurst >= 100) {
        moveLabel = 'LEGEND-ARMS DRAGON BURST';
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
      const tag = brokeCharge
        ? `BREAK -${dmg}!`
        : superEffective && isCrit
          ? `WEAK CRIT -${dmg}!`
          : superEffective
            ? `SUPER -${dmg}!`
            : isCrit
              ? `CRIT -${dmg}!`
              : `-${dmg}`;
      battleCtrl?.triggerAttack('player', vfx, tag, superEffective ? '#fde047' : color);
      appendLog(
        `${base.name} used ${moveLabel} for ${dmg} dmg${superEffective ? ' (SUPER!)' : ''}${isCrit ? ' (CRIT!)' : ''}${brokeCharge ? ' (CANCELED BOSS ULT!)' : ''}!`
      );
    }

    // Trigger Phase 2 Overdrive at <= 50% Boss HP
    let triggeredPhase2 = false;
    if (battle.bHp > 0 && battle.phase === 1 && battle.bHp <= Math.floor(battle.bMaxHp * 0.5)) {
      battle.phase = 2;
      battle.heat = 'inferno';
      triggeredPhase2 = true;
      triggerDigiWave('digi-obsidian', `${boss.name} OVERDRIVE!`, '#fde047');
      setDialogue(
        boss.name,
        `PHASE 2 OVERDRIVE! Mount Infinity’s Crucible erupts into INFERNO SURGE!`,
        boss.id
      );
      appendLog(`${boss.name} entered PHASE 2 OVERDRIVE! Crucible erupted to INFERNO SURGE!`);
    }

    syncBattleBars();
    if (battle.bHp <= 0) {
      handleVictory();
      return;
    }

    const delayMs = battle.speedFast ? 180 : 420;
    bossActionTimer = window.setTimeout(() => {
      bossActionTimer = null;
      if (!battle.active) return;

      const phaseAtkMul = battle.phase === 2 ? 1.12 : 1.0;
      const stokedDefMul = battle.heat === 'stoked' ? 0.9 : 1.0;
      const effectiveBossAtk = Math.round(boss.atk * phaseAtkMul * stokedDefMul);

      if (battle.bCharging) {
        const rawUlt = Math.round(effectiveBossAtk * 1.85);
        const dmg = guarding ? Math.max(4, Math.round(rawUlt * (state.ownedCharms.brywelud_aegis ? 0.2 : 0.3))) : rawUlt;
        battle.pHp = Math.max(0, battle.pHp - dmg);
        battle.bCharging = false;
        sfx.select();
        battleCtrl?.triggerAttack('boss', 'boss_ult', guarding ? `BLOCK -${dmg}` : `ULT -${dmg}!`, '#f97316');
        appendLog(`${boss.name} unleashed ${boss.ult} for ${dmg} dmg${guarding ? ' (GUARDED!)' : ''}!`);
      } else {
        const dmg = guarding ? Math.max(4, Math.round(effectiveBossAtk * 0.4)) : effectiveBossAtk;
        battle.pHp = Math.max(0, battle.pHp - dmg);
        battleCtrl?.triggerAttack('boss', 'boss_hit', `-${dmg}`, '#ef4444');
        appendLog(`${boss.name} used ${boss.move} for ${dmg} dmg.`);

        if (battle.turn % 2 === 0 && battle.bHp > 0) {
          battle.bCharging = true;
          setDialogue(
            boss.name,
            `Superheating dragonfire for ${boss.ult}! Use Ember Break [2] or Obsidian Guard [3]!`,
            boss.id
          );
        }
      }

      if (battle.pHp <= 0) {
        battle.active = false;
        battle.busy = false;
        setDialogue(
          'BRYWELUDRAMON',
          'Your Champion fell! Rest at the Magma Caldera Spring 100% or challenge again once restored.',
          'bryweludramon'
        );
        appendLog(`${base.name} fainted! Soak in Magma Caldera Spring to retry.`);
        syncBattleBars();
        return;
      }

      battle.turn += 1;
      if (!triggeredPhase2 && battle.turn % 2 === 1) {
        const idx = HEAT_ORDER.indexOf(battle.heat);
        battle.heat = HEAT_ORDER[(idx + 1) % HEAT_ORDER.length];
        appendLog(`Crucible Heat shifted to ${OBSIDIAN_CRUCIBLE_HEATS[battle.heat].label}!`);
      }
      battle.busy = false;
      syncBattleBars();
    }, delayMs);
  };

  forgeCtrl?.setCallbacks({
    onProgress(snap) {
      forgeContractRunning = snap.active;
      forgeLiveQuality = snap.qualityPct;
      forgeLiveStreak = snap.streak;
      forgeLiveHeat = snap.heatPct;

      const qEl = document.getElementById('obs-forge-quality');
      if (qEl) qEl.textContent = `${forgeLiveQuality}%`;
      const sEl = document.getElementById('obs-forge-streak');
      if (sEl) {
        sEl.textContent = snap.feverActive ? `${forgeLiveStreak}x FEVER!` : `${forgeLiveStreak}x`;
        sEl.style.color = snap.feverActive ? '#f97316' : '';
      }
      const hEl = document.getElementById('obs-forge-heat');
      if (hEl) hEl.textContent = `${forgeLiveHeat}%`;

      const prompt = document.getElementById('obs-forge-prompt');
      if (prompt && snap.active) {
        const heatTip =
          snap.heatPct < 40
            ? 'HEAT LOW — PUMP BELLOWS [B]!'
            : snap.heatPct > 80
              ? 'OVERHEATING — QUENCH [Q]!'
              : snap.feverActive
                ? `FEVER ×1.2 ACTIVE (${snap.streak}x)! STRIKE ON GOLD [SPACE]!`
                : 'OPTIMAL HEAT (40-80%) — STRIKE ON GOLD [SPACE]!';
        prompt.textContent = `${heatTip} · Strikes: ${snap.strikesDone}/${snap.strikesTotal} · Quality: ${snap.qualityPct}%`;
      }
    },
    onComplete(result) {
      forgeContractRunning = false;
      forgeLiveQuality = result.qualityPct;
      const prompt = document.getElementById('obs-forge-prompt');
      const spec = FORGE_CONTRACTS[result.contractLevel];

      if (!result.cleared) {
        sfx.select();
        forgeCtrl?.triggerForgeBurst(`QUAL ${result.qualityPct}% · NEED ${spec.passQuality}%`, '#f43f5e');
        if (prompt) {
          prompt.textContent = `Grade ${result.grade} (${result.qualityPct}% quality) — need ${spec.passQuality}%+ to temper ${spec.title}! Press START CONTRACT.`;
        }
        syncAllUi();
        return;
      }

      const res = recordObsidianForgeWin(result.contractLevel, result.qualityPct, result.bestStreak);
      if (res.rewardedDaily) {
        gameStore.addMoney(100);
        gameStore.addBp(2);
      }
      sfx.catchSuccess();
      forgeCtrl?.triggerForgeBurst(
        res.shardEarned
          ? `GRADE ${result.grade} · +${res.shardsAwarded} EMBER SHARD${res.shardsAwarded > 1 ? 'S' : ''}!`
          : `GRADE ${result.grade} · BLADE TEMPERED!`,
        '#fde047'
      );
      triggerDigiWave('digi-obsidian', 'DRAGON-BLADE TEMPERED!', '#f97316');
      if (prompt) {
        prompt.textContent = res.firstTemper
          ? `Grade ${result.grade} (${result.qualityPct}%, ${result.bestStreak}x)! +20% Dragon-Forge ATK unlocked, +₽100, +2 BP & +${res.shardsAwarded} Ember Shard!`
          : res.shardEarned
            ? `Grade ${result.grade} (${result.qualityPct}%)! +${res.shardsAwarded} Ember Shard${res.shardsAwarded > 1 ? 's' : ''}${res.rewardedDaily ? ', +₽100 & +2 BP' : ''}!`
            : `Grade ${result.grade} (${result.qualityPct}%)!${res.rewardedDaily ? ' +₽100 & +2 BP awarded!' : ' (Daily forge bounty cap reached!)'}`;
      }
      setDialogue(
        'BRYWELUDRAMON',
        `Masterful anvil craftsmanship (Grade ${result.grade}, ${result.qualityPct}% quality, ${result.bestStreak}x streak)! +20% Dragon-Forge ATK now empowers your team.`,
        'bryweludramon'
      );
      syncAllUi();
    },
  });

  const shiftHeatManually = () => {
    if (!battle.active || battle.busy || battle.heatShiftUsed) return;
    battle.heatShiftUsed = true;
    const idx = HEAT_ORDER.indexOf(battle.heat);
    battle.heat = HEAT_ORDER[(idx + 1) % HEAT_ORDER.length];
    sfx.select();
    const spec = OBSIDIAN_CRUCIBLE_HEATS[battle.heat];
    battleCtrl?.triggerHeal('player', spec.shortTag);
    appendLog(`Furnace Vent Shift -> ${spec.label} (${spec.effectSummary})!`);
    setDialogue('RAGNALOARDMON', `Crucible vented to ${spec.label}! (${spec.effectSummary})`, 'ragnaloardmon');
    syncBattleBars();
  };

  const startForgeContract = () => {
    forgeContractRunning = true;
    forgeLiveQuality = 0;
    forgeLiveStreak = 0;
    forgeLiveHeat = 60;
    sfx.select();
    const spec = FORGE_CONTRACTS[forgeContractLevel];
    const prompt = document.getElementById('obs-forge-prompt');
    if (prompt) {
      prompt.textContent = `Forging ${spec.title}! Keep Heat 40-80% via [B]/[Q] and Strike [SPACE] inside the gold zone!`;
    }
    forgeCtrl?.startContract(forgeContractLevel);
    syncAllUi();
  };

  const doStrikeAnvil = () => {
    const res = forgeCtrl?.strikeAnvil();
    if (res) playAnvilStrikeSfx(res.judgment);
  };

  const doPumpBellows = () => {
    playBellowsSfx();
    forgeCtrl?.pumpBellows();
  };

  const doQuenchBlade = () => {
    playQuenchSteamSfx();
    forgeCtrl?.quenchBlade();
  };

  const onTabClick = (ev: Event) => {
    const btn = (ev.currentTarget as HTMLButtonElement) || null;
    const tab = btn?.getAttribute('data-obs-tab') as ObsidianTabId | null;
    if (tab) {
      sfx.select();
      selectTab(tab);
    }
  };
  tabBtns.forEach((b) => b.addEventListener('click', onTabClick));

  root.querySelectorAll<HTMLButtonElement>('[data-obs-fighter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-obs-fighter');
      if (!id || !CHAMPION_STATS[id]) return;
      const state = loadObsidianState();
      if (!isChampionUnlocked(id, state)) {
        sfx.select();
        setDialogue(
          'BRYWELUDRAMON',
          id === 'bryweludramon'
            ? 'Defeat BryweLudramon (Wave 1) in Battle Trial to recruit BryweLudramon as a Keep Champion!'
            : 'Awaken the Obsidian Seal by defeating RagnaLoardmon to recruit RagnaLoardmon!',
          'bryweludramon'
        );
        return;
      }
      if (id === selectedFighterId) return;

      if (battle.active) {
        if (battle.busy || battle.switchUsedThisWave) {
          sfx.select();
          appendLog('Champion switch already used during this wave!');
          return;
        }
        const hpRatio = battle.pHp / Math.max(1, battle.pMaxHp);
        const today = new Date().toISOString().slice(0, 10);
        const activeOmen = state.omen?.date === today ? state.omen : null;
        const convBonus = getObsidianConvergenceCount().allAwakened ? 1.25 : 1.0;
        const hpMul = (activeOmen?.buffKey === 'hp' ? 1.2 : 1.0) * convBonus;
        const aegisHp = state.ownedCharms.brywelud_aegis ? 35 : 0;
        const nextSpec = CHAMPION_STATS[id];

        selectedFighterId = id;
        battle.switchUsedThisWave = true;
        battle.pMaxHp = Math.round(nextSpec.hp * hpMul) + aegisHp;
        battle.pHp = Math.max(1, Math.round(battle.pMaxHp * hpRatio));
        sfx.confirm();
        battleCtrl?.triggerHeal('player', `TAG: ${nextSpec.name.toUpperCase()}!`);
        appendLog(`Switched active Champion to ${nextSpec.name} (free action)!`);
        setDialogue(nextSpec.name.toUpperCase(), `${nextSpec.name} leaps into the Obsidian Keep Trial!`, id);
      } else {
        selectedFighterId = id;
        sfx.select();
      }
      renderChallengeBanner();
      syncBattleBars();
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-obs-challenge]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ch = btn.getAttribute('data-obs-challenge') as ChallengeMode | null;
      if (!ch) return;
      selectedChallenge = ch;
      sfx.select();
      renderChallengeBanner();
      syncBattleBars();
    });
  });

  document.getElementById('obs-battle-start-btn')?.addEventListener('click', () => startBossBattle(selectedChallenge));
  document.getElementById('obs-shift-heat-btn')?.addEventListener('click', shiftHeatManually);
  document.getElementById('obs-speed-toggle-btn')?.addEventListener('click', () => {
    battle.speedFast = !battle.speedFast;
    sfx.select();
    syncBattleBars();
  });
  document.getElementById('obs-battle-viewport')?.addEventListener('click', () => {
    if (!battle.active) startBossBattle(selectedChallenge);
  });

  document.getElementById('obs-act-strike')?.addEventListener('click', () => performCombatAction('strike'));
  document.getElementById('obs-act-break')?.addEventListener('click', () => performCombatAction('break'));
  document.getElementById('obs-act-guard')?.addEventListener('click', () => performCombatAction('guard'));
  document.getElementById('obs-act-burst')?.addEventListener('click', () => performCombatAction('burst'));
  document.getElementById('obs-act-elixir')?.addEventListener('click', () => performCombatAction('elixir'));

  document.getElementById('obs-heal-btn')?.addEventListener('click', () => {
    gameStore.healAllParty();
    sfx.heal();
    if (battle.active) {
      battle.pHp = battle.pMaxHp;
      battle.elixirs = Math.max(battle.elixirs, 2);
      battleCtrl?.triggerHeal('player', 'FULL HEAL!');
    }
    triggerDigiWave('digi-obsidian', 'MAGMA CALDERA HEAL 100%!', '#f97316');
    setDialogue(
      'BRYWELUDRAMON',
      'Geothermal Magma Caldera vents restored your entire Party HP to 100% and refilled Magma Elixirs!',
      'bryweludramon'
    );
    syncAllUi();
  });

  document.getElementById('obs-offer-btn')?.addEventListener('click', () => {
    const { offeredToday } = offerObsidianEmber();
    if (!offeredToday) return;
    gameStore.addMoney(150);
    gameStore.addBp(3);
    sfx.heal();
    triggerDigiWave('digi-obsidian', 'VOLCANIC EMBER OFFERED!', '#fb923c');
    setDialogue(
      'RAGNALOARDMON',
      'The Dragon-Furnace Core roars with golden fire! Accepted +₽150, +3 BP & Sovereign Bond +1.',
      'ragnaloardmon'
    );
    syncAllUi();
  });

  document.getElementById('obs-gift-btn')?.addEventListener('click', () => {
    const { claimed } = claimRagnaEmberGift();
    if (!claimed) return;
    gameStore.addBagItem('full_restore', 1);
    sfx.catchSuccess();
    triggerDigiWave('digi-obsidian', 'LEGEND-ARMS GIFT RECEIVED!', '#fde047');
    setDialogue(
      'RAGNALOARDMON',
      'Our Legend-Arms bond shines bright! Accept +1 Ember Shard & +1 Full Restore for Mount Infinity.',
      'ragnaloardmon'
    );
    syncAllUi();
  });

  root.querySelectorAll<HTMLButtonElement>('[data-obs-contract]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const parsed = Number(btn.getAttribute('data-obs-contract') || '1');
      if (parsed === 4) {
        const st = loadObsidianState();
        const r = getObsidianWardenRank(st);
        if (!st.forgeTempered && r.tier < 2) return;
      }
      forgeContractLevel = parsed === 4 ? 4 : parsed === 3 ? 3 : parsed === 2 ? 2 : 1;
      sfx.select();
      syncAllUi();
    });
  });

  forgeCanvasEl?.addEventListener('click', () => {
    if (forgeContractRunning) doStrikeAnvil();
    else startForgeContract();
  });
  document.getElementById('obs-forge-start-btn')?.addEventListener('click', startForgeContract);
  document.getElementById('obs-bellows-btn')?.addEventListener('click', doPumpBellows);
  document.getElementById('obs-strike-btn')?.addEventListener('click', doStrikeAnvil);
  document.getElementById('obs-quench-btn')?.addEventListener('click', doQuenchBlade);

  root.querySelectorAll<HTMLButtonElement>('[data-obs-dossier-challenge]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const gid = btn.getAttribute('data-obs-dossier-challenge') as ObsidianBossId | null;
      if (!gid) return;
      selectedChallenge = gid;
      startBossBattle(gid);
    });
  });
  root.querySelectorAll<HTMLButtonElement>('[data-obs-dossier-tip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const gid = btn.getAttribute('data-obs-dossier-tip') as ObsidianBossId | null;
      if (!gid) return;
      sfx.select();
      setDialogue(BOSS_SPECS[gid].name, GUARDIAN_TACTICAL_TIPS[gid], gid);
    });
  });

  document.getElementById('obs-draw-omen-btn')?.addEventListener('click', () => {
    const { omen, alreadyDrawn } = drawObsidianOmen();
    if (!alreadyDrawn) {
      gameStore.addMoney(80);
      gameStore.addBp(2);
      gameStore.addBagItem('heart_scale', 1);
      sfx.heal();
      triggerDigiWave('digi-obsidian', omen.title, '#f97316');
      setDialogue(
        'BRYWELUDRAMON',
        `Crucible Omen kindled: ${omen.title}! Active buff: ${omen.buffLabel}, plus +₽80, +2 BP & +1 Heart Scale!`,
        'bryweludramon'
      );
    } else {
      sfx.select();
      setDialogue(
        'BRYWELUDRAMON',
        `Today's Volcanic Omen (${omen.title}) already empowers your party: ${omen.buffLabel}.`,
        'bryweludramon'
      );
    }
    syncAllUi();
  });

  const oathForm = document.getElementById('obs-oath-form') as HTMLFormElement | null;
  oathForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('obs-oath-input') as HTMLInputElement | null;
    if (!input || !input.value.trim()) return;
    addObsidianOathInscription(input.value);
    input.value = '';
    sfx.confirm();
    triggerDigiWave('digi-obsidian', 'DRAGON OATH ENGRAVED!', '#fbbf24');
    setDialogue('RAGNALOARDMON', 'Your fiery oath now burns upon Mount Infinity’s Obsidian Stele.', 'ragnaloardmon');
    syncAllUi();
  });

  document.getElementById('obs-claim-stamp-btn')?.addEventListener('click', () => {
    const { claimed } = claimObsidianDailyStamp();
    if (!claimed) return;
    gameStore.addMoney(300);
    gameStore.addBp(8);
    sfx.catchSuccess();
    triggerDigiWave('digi-obsidian', 'DAILY 3/3 STAMP COMPLETE!', '#fde047');
    setDialogue(
      'FANGLONGMON RM',
      'Exemplary Obsidian Warden duty! Claimed +₽300, +8 BP & +2 Ember Shards!',
      'fanglongmon_rm'
    );
    syncAllUi();
  });

  const exitBtn = document.getElementById('obs-exit-btn') as HTMLAnchorElement | null;
  exitBtn?.addEventListener('click', () => {
    sessionStorage.setItem('digimon:respawn', '22,35,down');
  });

  root.querySelectorAll<HTMLButtonElement>('[data-obs-walk]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const propId = btn.getAttribute('data-obs-walk');
      if (!propId) return;
      document.querySelector<HTMLButtonElement>(`.town-label[data-id="${propId}"]`)?.click();
      setHighlightedObsidianStation(propId);
      const copy = STATION_SPEAKER_COPY[propId];
      if (copy) {
        setDialogue(copy.speaker, copy.line, copy.digiId);
        if (copy.tab) selectTab(copy.tab);
      }
    });
  });

  const onPropInteract = (e: Event) => {
    const ce = e as CustomEvent<{ id?: string; tabTarget?: ObsidianTabId }>;
    const propId = ce.detail?.id;
    if (!propId) return;
    setHighlightedObsidianStation(propId);
    const copy = STATION_SPEAKER_COPY[propId];
    if (copy) {
      setDialogue(copy.speaker, copy.line, copy.digiId);
    }
    if (
      ce.detail?.tabTarget &&
      (['sanctuary', 'forge', 'crucible', 'relics', 'license'] as string[]).includes(ce.detail.tabTarget)
    ) {
      selectTab(ce.detail.tabTarget);
    }
  };

  const onSelectTabEvent = (e: Event) => {
    const ce = e as CustomEvent<{ tab?: ObsidianTabId }>;
    if (
      ce.detail?.tab &&
      (['sanctuary', 'forge', 'crucible', 'relics', 'license'] as string[]).includes(ce.detail.tab)
    ) {
      selectTab(ce.detail.tab);
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!document.getElementById('obsidian-root')) return;
    if (
      document.activeElement instanceof HTMLInputElement ||
      document.activeElement instanceof HTMLTextAreaElement ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey
    ) {
      return;
    }
    if (activeTab === 'forge') {
      if (e.code === 'Space') {
        e.preventDefault();
        if (forgeContractRunning) doStrikeAnvil();
        else startForgeContract();
        return;
      }
      if (e.code === 'Enter') {
        e.preventDefault();
        startForgeContract();
        return;
      }
      const lower = e.key.toLowerCase();
      if (lower === 'b') {
        e.preventDefault();
        doPumpBellows();
        return;
      }
      if (lower === 'q') {
        e.preventDefault();
        doQuenchBlade();
        return;
      }
    }
    if (activeTab === 'sanctuary') {
      if (!battle.active && e.code === 'Enter') {
        e.preventDefault();
        startBossBattle(selectedChallenge);
        return;
      }
      if (battle.active && !battle.busy) {
        const lower = e.key.toLowerCase();
        if (e.key === '1') performCombatAction('strike');
        else if (e.key === '2') performCombatAction('break');
        else if (e.key === '3') performCombatAction('guard');
        else if (e.key === '4' && battle.pBurst >= 100) performCombatAction('burst');
        else if (lower === 'e' && battle.elixirs > 0 && battle.pHp < battle.pMaxHp) performCombatAction('elixir');
        else if (lower === 'h') shiftHeatManually();
      }
    }
  };

  window.addEventListener('digi:obsidian-updated', syncAllUi);
  window.addEventListener('digi:citadel-seals-updated', syncAllUi);
  window.addEventListener('town:digi-prop-interact', onPropInteract);
  window.addEventListener('town:digi-select-tab', onSelectTabEvent);
  window.addEventListener('keydown', onKeyDown);

  selectTab('sanctuary');
  root.querySelectorAll<HTMLCanvasElement>('[data-obs-fighter-portrait]').forEach((cv) => {
    const fid = cv.getAttribute('data-obs-fighter-portrait');
    if (fid) drawDigimonPortrait(cv, fid);
  });
  root.querySelectorAll<HTMLCanvasElement>('[data-obs-dossier-portrait]').forEach((cv) => {
    const gid = cv.getAttribute('data-obs-dossier-portrait');
    if (gid) drawDigimonPortrait(cv, gid);
  });
  setDialogue(
    'RAGNALOARDMON',
    'Welcome inside Obsidian Dragon Citadel! Temper your blade at the Anvil Forge, kindle a Volcanic Omen, and defeat all 3 Keep Guardians to awaken the Obsidian Seal!',
    'ragnaloardmon'
  );
  syncAllUi();

  return () => {
    if (bossActionTimer !== null) {
      window.clearTimeout(bossActionTimer);
      bossActionTimer = null;
    }
    battleCtrl?.destroy();
    forgeCtrl?.destroy();
    window.removeEventListener('digi:obsidian-updated', syncAllUi);
    window.removeEventListener('digi:citadel-seals-updated', syncAllUi);
    window.removeEventListener('town:digi-prop-interact', onPropInteract);
    window.removeEventListener('town:digi-select-tab', onSelectTabEvent);
    window.removeEventListener('keydown', onKeyDown);
  };
}
