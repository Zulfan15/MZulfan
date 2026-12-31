import { sfx } from '../sfx';
import { gameStore, type GameState } from '../store';
import { renderPokemonItemIcon } from '../pokemonItemIcons';
import { isCitadelSealUnlocked, type DigiCitadelSealId } from '../../engine/digi/digiCitadelSeals';
import { setHighlightedSkywindStation } from '../../engine/digi/skywindScene';
import { triggerDigiWave } from '../../engine/digi/digiSceneBase';
import { getDigimonById } from '../../engine/digimonCatalog';
import { getDigimonSpritesSync, requestDigimonSprites } from '../../engine/digiSpriteLoader';
import {
  addSkywindVowInscription,
  claimSkywindDailyStamp,
  claimVortexAetherGift,
  dispatchSkywindExpedition,
  drawSkywindOracle,
  forgeSkywindCharm,
  getFileIslandConvergenceCount,
  getSkywindArchonRank,
  loadSkywindState,
  offerSkywindPlume,
  recordSkywindBossWin,
  recordSkywindCitadelWarp,
  recordSkywindHarpWin,
  SKYWIND_DAILY_EXPEDITION_LIMIT,
  SKYWIND_DAILY_HARP_LIMIT,
  SKYWIND_EXPEDITIONS,
  SKYWIND_PILGRIMAGE_CITADELS,
  SKYWIND_RELIC_CHARMS,
  SKYWIND_SHOP_ITEMS,
  SKYWIND_WIND_CURRENTS,
  type SkywindBossId,
  type SkywindCharmId,
  type SkywindHarpTier,
  type SkywindSanctuaryState,
  type SkywindWindCurrent,
} from '../../engine/digi/skywindState';
import { createSkywindBattleCanvas } from './skywindBattleCanvas';
import { createSkywindHarpCanvas, getHarpLaneAtCanvasY, HARP_SONGS } from './skywindHarpCanvas';

type SkywindTabId = 'sanctuary' | 'harp' | 'oracle' | 'relics' | 'license';
type ChallengeMode = SkywindBossId | 'gauntlet';

interface BossSpec {
  id: SkywindBossId;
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

const BOSS_SPECS: Record<SkywindBossId, BossSpec> = {
  jesmon_x: {
    id: 'jesmon_x',
    kicker: 'VS ROYAL KNIGHT · WAVE 1',
    name: 'JESMON X',
    hp: 200,
    atk: 28,
    move: 'Schwertgeist Slash',
    ult: 'OS Generics Bladefall',
    weaknesses: ['fire', 'dark', 'electric'],
    rewardMoney: 130,
    rewardBp: 4,
  },
  jupitermon_wm: {
    id: 'jupitermon_wm',
    kicker: 'VS OLYMPOS ARBITER · WAVE 2',
    name: 'JUPITERMON WM',
    hp: 240,
    atk: 33,
    move: 'Mabolt Hammer',
    ult: 'Keraunos Wrath Tempest',
    weaknesses: ['ground', 'ice', 'rock'],
    rewardMoney: 160,
    rewardBp: 5,
  },
  vortexdramon_x: {
    id: 'vortexdramon_x',
    kicker: 'VS SKY SOVEREIGN · FINAL TRIAL',
    name: 'VORTEXDRAMON X',
    hp: 285,
    atk: 38,
    move: 'Gale Cyclone Lance',
    ult: 'Aether Sovereign Tempest',
    weaknesses: ['electric', 'ice', 'rock'],
    rewardMoney: 240,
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
    tag: 'LV.75 ROYAL',
    elemTypes: ['fire', 'ice'],
  },
  gracenovamon: {
    name: 'GraceNovamon',
    hp: 240,
    atk: 46,
    move: 'Calydonitus Ray',
    tag: 'LV.77 ICE/SUN',
    elemTypes: ['ice'],
  },
  amaterasumon: {
    name: 'Amaterasumon',
    hp: 235,
    atk: 45,
    move: 'Dawn Radiance',
    tag: 'LV.76 FIRE/SUN',
    elemTypes: ['fire'],
  },
  ragnaloardmon: {
    name: 'RagnaLoardmon',
    hp: 245,
    atk: 46,
    move: 'Direct Smasher',
    tag: 'LV.77 ROCK/DRG',
    elemTypes: ['rock'],
  },
  sakuyamon_x: {
    name: 'Sakuyamon X',
    hp: 215,
    atk: 47,
    move: 'Izuna Fox Spirit',
    tag: 'LV.74 ELEC/FOX',
    elemTypes: ['electric'],
  },
  fenriloogamon_tm: {
    name: 'Fenriloogamon TM',
    hp: 225,
    atk: 48,
    move: 'Takemikazuchi Fang',
    tag: 'LV.76 DARK/THN',
    elemTypes: ['dark', 'electric'],
  },
  jesmon_x: {
    name: 'Jesmon X',
    hp: 235,
    atk: 48,
    move: 'Schwertgeist OS',
    tag: 'LV.78 ELEC/OS',
    elemTypes: ['electric'],
  },
  vortexdramon_x: {
    name: 'Vortexdramon X',
    hp: 250,
    atk: 50,
    move: 'Aether Sovereign Gale',
    tag: 'LV.80 ICE/GALE',
    elemTypes: ['ice'],
  },
};

const WIND_ORDER: ReadonlyArray<SkywindWindCurrent> = ['tailwind', 'updraft', 'tempest', 'calm'];

const GUARDIAN_TACTICAL_TIPS: Record<SkywindBossId, string> = {
  jesmon_x:
    'JESMON X TIP: Weak to FIRE, DARK & ELECTRIC! Bring Amaterasumon, Sakuyamon X, or Fenriloogamon TM, and hold Gale Break [2] for Turn 2 when OS Generics charges.',
  jupitermon_wm:
    'JUPITERMON WM TIP: Weak to GROUND, ICE & ROCK! GraceNovamon & RagnaLoardmon hit 1.25× Super Effective; use Aether Guard [3] + Updraft wind during Keraunos Wrath!',
  vortexdramon_x:
    'VORTEXDRAMON X TIP: Weak to ELECTRIC, ICE & ROCK! At 50% HP Vortex triggers Phase 2 Tempest Squall—time Gale Break [2] for a massive 1.85× stun counter!',
};

function isChampionUnlocked(id: string, state: SkywindSanctuaryState): boolean {
  if (id === 'jesmon_x') return state.bossDefeated.jesmon_x;
  if (id === 'vortexdramon_x') return isCitadelSealUnlocked('zephyr-citadel');
  return Boolean(CHAMPION_STATS[id]);
}

const STATION_SPEAKER_COPY: Record<
  string,
  { digiId: string; speaker: string; line: string; tab?: SkywindTabId }
> = {
  vortexdramon_x: {
    digiId: 'vortexdramon_x',
    speaker: 'VORTEXDRAMON X',
    line: 'Beneath the Celestial Sky-Dome Oculus, pluck the Aeolian Wind-Harp and conquer all 3 Colonnade Guardians to awaken the Skywind Seal!',
    tab: 'sanctuary',
  },
  'sky-oculus-altar': {
    digiId: 'vortexdramon_x',
    speaker: 'CELESTIAL OCULUS ALTAR',
    line: 'Sunburst sapphire medallion linking Zephyr Highlands’ Skywind Citadel directly to the offshore NE Corner Islet!',
    tab: 'sanctuary',
  },
  jesmon_x: {
    digiId: 'jesmon_x',
    speaker: 'JESMON X',
    line: 'Well met, Tamer! Pluck all 4 glowing Wind-Harp strings in harmony, or test your tactics against OS Generics in Wave 1!',
    tab: 'harp',
  },
  jupitermon_wm: {
    digiId: 'jupitermon_wm',
    speaker: 'JUPITERMON WM',
    line: 'Brace with Aether Guard and shatter charged storms with Gale Break! Only unyielding spirit withstands Keraunos Wrath.',
    tab: 'sanctuary',
  },
  'wind-rose-altar': {
    digiId: 'vortexdramon_x',
    speaker: 'WIND-ROSE FOUNTAIN ALTAR',
    line: 'Central white-marble compass fountain cradling a Tempest Diamond Prism. Spend Aether Shards from Trials & Harp recitals to craft Relic Charms!',
    tab: 'relics',
  },
  'aether-oracle-stele': {
    digiId: 'jesmon_x',
    speaker: 'WIND-VANE ORACLE',
    line: 'Draw your daily Cloud-Oracle blessing for the Boss Arena, or inscribe your Paladin vow onto the Ivory Stele.',
    tab: 'oracle',
  },
  'aether-fountain-spring': {
    digiId: 'jesmon_x',
    speaker: 'AETHER MIRROR SPRING',
    line: 'Crystal mountain waters cascade from the terrace fountains—restoring 100% Party HP and refilling Aether Elixirs!',
    tab: 'sanctuary',
  },
  'aeolian-wind-harp': {
    digiId: 'jesmon_x',
    speaker: 'AEOLIAN WIND-HARP',
    line: 'Pluck strings [1]-[4] as glowing wind-notes cross the Golden Resonance Ring to unlock +20% Tempest Resonance ATK!',
    tab: 'harp',
  },
  'skywind-chronicle': {
    digiId: 'jupitermon_wm',
    speaker: 'SKYWIND ARCHON CHRONICLE',
    line: 'Review your Archon Rank, unlock up to 20% Provisioner discounts, complete Daily 3/3 Stamps, and track all 4 Citadel Seals!',
    tab: 'license',
  },
};

let harpAudioCtx: AudioContext | null = null;
function getHarpAudio(): AudioContext | null {
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!harpAudioCtx) harpAudioCtx = new Ctor();
    if (harpAudioCtx.state === 'suspended') void harpAudioCtx.resume();
    return harpAudioCtx;
  } catch {
    return null;
  }
}

const HARP_NOTE_FREQS = [587.33, 783.99, 880.0, 1174.66] as const;

function playHarpPluckSfx(lane: 0 | 1 | 2 | 3, judgment: 'celestial' | 'harmony' | 'drift', fever = false): void {
  const ac = getHarpAudio();
  if (!ac) {
    sfx.blip();
    return;
  }
  try {
    const now = ac.currentTime;
    const freq = HARP_NOTE_FREQS[lane] * (judgment === 'drift' ? 0.94 : 1);
    const osc = ac.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    const over = ac.createOscillator();
    over.type = 'sine';
    over.frequency.setValueAtTime(fever ? freq * 1.5 : freq * 2, now);

    const g1 = ac.createGain();
    g1.gain.setValueAtTime(0.002, now);
    g1.gain.linearRampToValueAtTime(judgment === 'celestial' ? 0.13 : 0.09, now + 0.01);
    g1.gain.exponentialRampToValueAtTime(0.0008, now + 0.48);

    const g2 = ac.createGain();
    g2.gain.setValueAtTime(fever ? 0.055 : 0.04, now);
    g2.gain.exponentialRampToValueAtTime(0.0005, now + 0.3);

    osc.connect(g1);
    over.connect(g2);
    g1.connect(ac.destination);
    g2.connect(ac.destination);
    osc.start(now);
    over.start(now);
    osc.stop(now + 0.5);
    over.stop(now + 0.32);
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
  ctx.fillStyle = '#0f1f44';
  ctx.fillRect(4, 4, canvas.width - 8, canvas.height - 8);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((entry?.name || digiId).slice(0, 2).toUpperCase(), canvas.width / 2, canvas.height / 2);
}

export function initSkywindPage(): (() => void) | null {
  const root = document.getElementById('skywind-root');
  if (!root) return null;

  hydrateIcons(root);

  const tabBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-sky-tab]'));
  const panes = Array.from(root.querySelectorAll<HTMLElement>('[data-sky-pane]'));

  const battleCanvasEl = document.getElementById('sky-battle-canvas') as HTMLCanvasElement | null;
  const harpCanvasEl = document.getElementById('sky-harp-canvas') as HTMLCanvasElement | null;
  const battleCtrl = battleCanvasEl ? createSkywindBattleCanvas(battleCanvasEl) : null;
  const harpCtrl = harpCanvasEl ? createSkywindHarpCanvas(harpCanvasEl) : null;

  let activeTab: SkywindTabId = 'sanctuary';
  let selectedFighterId = 'omnimon';
  let selectedChallenge: ChallengeMode = 'vortexdramon_x';
  let activeSpeakerId = 'vortexdramon_x';

  const battle = {
    active: false,
    gauntlet: false,
    waves: ['vortexdramon_x'] as SkywindBossId[],
    waveIdx: 0,
    turn: 1,
    totalTurns: 0,
    pHp: 230,
    pMaxHp: 230,
    pBurst: 0,
    elixirs: 2,
    bHp: 285,
    bMaxHp: 285,
    bCharging: false,
    phase: 1 as 1 | 2,
    wind: 'tailwind' as SkywindWindCurrent,
    windShiftUsed: false,
    switchUsedThisWave: false,
    speedFast: false,
    busy: false,
  };

  let songTier: SkywindHarpTier = 1;
  let harpLiveAcc = 0;
  let harpLiveStreak = 0;
  let harpLiveProgress = '0/8';
  let harpSongRunning = false;
  const previewTimers: number[] = [];
  let bossActionTimer: number | null = null;

  const clearPreviewTimers = () => {
    while (previewTimers.length > 0) {
      const t = previewTimers.pop();
      if (typeof t === 'number') window.clearTimeout(t);
    }
  };

  const setDialogue = (speaker: string, line: string, digiId = activeSpeakerId) => {
    activeSpeakerId = digiId;
    const spEl = document.getElementById('sky-dialogue-speaker');
    const txEl = document.getElementById('sky-dialogue-text');
    const port = document.getElementById('sky-speaker-portrait') as HTMLCanvasElement | null;
    if (spEl) spEl.textContent = `${speaker}: `;
    if (txEl) txEl.textContent = line;
    drawDigimonPortrait(port, digiId);
  };

  const selectTab = (tab: SkywindTabId) => {
    activeTab = tab;
    for (const b of tabBtns) {
      const on = b.getAttribute('data-sky-tab') === tab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    }
    for (const p of panes) {
      p.hidden = p.getAttribute('data-sky-pane') !== tab;
    }
    battleCtrl?.setActive(tab === 'sanctuary');
    harpCtrl?.setActive(tab === 'harp');
  };

  const appendLog = (msg: string) => {
    const log = document.getElementById('sky-battle-log');
    if (!log) return;
    const row = document.createElement('div');
    row.textContent = msg;
    log.prepend(row);
    while (log.children.length > 8) {
      log.lastElementChild?.remove();
    }
  };

  const renderChallengeBanner = () => {
    const state = loadSkywindState();
    const focusBoss: SkywindBossId = battle.active
      ? battle.waves[battle.waveIdx]
      : selectedChallenge === 'gauntlet'
        ? 'vortexdramon_x'
        : selectedChallenge;
    const spec = BOSS_SPECS[focusBoss];

    const kickerEl = document.getElementById('sky-vs-kicker');
    const nameEl = document.getElementById('sky-vs-name');
    const weakEl = document.getElementById('sky-vs-weak');
    const portEl = document.getElementById('sky-vs-boss-portrait') as HTMLCanvasElement | null;

    if (kickerEl) {
      kickerEl.textContent =
        selectedChallenge === 'gauntlet' ? 'VS SKYWIND COLONNADE GUARDIANS · 3-WAVE GAUNTLET' : spec.kicker;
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
      jesmon_x: 'W1 JESMON X',
      jupitermon_wm: 'W2 JUPITER',
      vortexdramon_x: 'VORTEX X',
      gauntlet: '3-WAVE ★',
    };
    root.querySelectorAll<HTMLButtonElement>('[data-sky-challenge]').forEach((btn) => {
      const ch = btn.getAttribute('data-sky-challenge') as ChallengeMode | null;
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

    // Update Champion Capsules: lock state, 2× Super Effective weak badge, & active Lead highlight
    root.querySelectorAll<HTMLButtonElement>('[data-sky-fighter]').forEach((cap) => {
      const fid = cap.getAttribute('data-sky-fighter');
      if (!fid) return;
      const unlocked = isChampionUnlocked(fid, state);
      const fighterSpec = CHAMPION_STATS[fid];
      const superEff =
        unlocked &&
        Boolean(fighterSpec?.elemTypes.some((et) => spec.weaknesses.includes(et)));

      cap.classList.toggle('is-lead', fid === selectedFighterId);
      cap.classList.toggle('is-locked', !unlocked);
      const superBadge = cap.querySelector<HTMLElement>('.sky-super-badge');
      const lockBadge = cap.querySelector<HTMLElement>('.sky-lock-badge');
      if (superBadge) superBadge.hidden = !superEff;
      if (lockBadge) {
        lockBadge.hidden = unlocked;
        lockBadge.textContent = fid === 'jesmon_x' ? 'BEAT W1' : 'NEED SEAL';
      }
    });
  };

  const syncBattleBars = () => {
    const focusBoss: SkywindBossId = battle.active
      ? battle.waves[battle.waveIdx]
      : selectedChallenge === 'gauntlet'
        ? 'jesmon_x'
        : selectedChallenge;
    const bossSpec = BOSS_SPECS[focusBoss];
    const fighterSpec = CHAMPION_STATS[selectedFighterId] || CHAMPION_STATS.omnimon;
    const windSpec = SKYWIND_WIND_CURRENTS[battle.wind];

    battleCtrl?.setCombatants(selectedFighterId, bossSpec.id, isCitadelSealUnlocked('zephyr-citadel'));
    battleCtrl?.setBossCharging(battle.active && battle.bCharging);
    battleCtrl?.setWindCurrent(battle.wind);
    battleCtrl?.setBossPhase(battle.active ? battle.phase : 1);
    battleCtrl?.setBattleActive(battle.active);

    const windPill = document.getElementById('sky-wind-pill');
    const windDesc = document.getElementById('sky-wind-desc');
    const windShiftCountdown = document.getElementById('sky-wind-shift-countdown');
    const shiftWindBtn = document.getElementById('sky-shift-wind-btn') as HTMLButtonElement | null;
    const speedBtn = document.getElementById('sky-speed-toggle-btn');

    if (windPill) {
      windPill.textContent = `WIND · ${windSpec.label}`;
      windPill.style.background = windSpec.color;
    }
    if (windDesc) windDesc.textContent = windSpec.effectSummary;
    if (windShiftCountdown) {
      const turnsToShift = battle.active ? (battle.turn % 2 === 0 ? 1 : 2) : 2;
      windShiftCountdown.textContent = battle.active ? `SHIFT: ${turnsToShift}T` : 'SHIFT: AUTO';
    }
    if (shiftWindBtn) {
      shiftWindBtn.disabled = !battle.active || battle.busy || battle.windShiftUsed;
      shiftWindBtn.textContent = battle.windShiftUsed ? 'WIND SHIFTED' : 'SHIFT WIND [W]';
    }
    if (speedBtn) {
      speedBtn.textContent = battle.speedFast ? '2× SPD' : '1× SPD';
    }

    const sigMoveName = document.getElementById('sky-move-sig-name');
    if (sigMoveName) sigMoveName.textContent = fighterSpec.move.toUpperCase();

    const pMax = battle.active ? battle.pMaxHp : fighterSpec.hp;
    const pCur = battle.active ? battle.pHp : fighterSpec.hp;
    const bMax = battle.active ? battle.bMaxHp : bossSpec.hp;
    const bCur = battle.active ? battle.bHp : bossSpec.hp;

    const pPct = Math.max(0, Math.round((pCur / Math.max(1, pMax)) * 100));
    const bPct = Math.max(0, Math.round((bCur / Math.max(1, bMax)) * 100));

    const pName = document.getElementById('sky-p-name');
    const pHpText = document.getElementById('sky-p-hp-text');
    const pHpBar = document.getElementById('sky-p-hp-bar');
    const pBurstText = document.getElementById('sky-p-burst-text');
    const pBurstBar = document.getElementById('sky-p-burst-bar');

    const bName = document.getElementById('sky-b-name');
    const bHpText = document.getElementById('sky-b-hp-text');
    const bHpBar = document.getElementById('sky-b-hp-bar');
    const bStatusText = document.getElementById('sky-b-status-text');
    const bChargeBar = document.getElementById('sky-b-charge-bar');
    const turnPill = document.getElementById('sky-turn-pill');
    const elixirSpan = document.getElementById('sky-elixir-count');
    const startBtn = document.getElementById('sky-battle-start-btn');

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
      startBtn.textContent = battle.active ? 'RESTART PALACE TRIAL' : 'CHALLENGE PALACE TRIAL [ENTER]';
    }

    const canAct = battle.active && !battle.busy;
    const setDisabled = (id: string, off: boolean) => {
      const btn = document.getElementById(id) as HTMLButtonElement | null;
      if (btn) btn.disabled = off;
    };
    setDisabled('sky-act-strike', !canAct);
    setDisabled('sky-act-break', !canAct);
    setDisabled('sky-act-guard', !canAct);
    setDisabled('sky-act-burst', !canAct || battle.pBurst < 100);
    setDisabled('sky-act-elixir', !canAct || battle.elixirs <= 0 || battle.pHp >= battle.pMaxHp);
  };

  const renderVowBoard = () => {
    const list = document.getElementById('sky-vow-list');
    if (!list) return;
    const state = loadSkywindState();
    list.innerHTML = '';
    for (const w of state.vowInscriptions) {
      const card = document.createElement('div');
      card.className = 'sky-vow-plaque';
      const txt = document.createElement('div');
      txt.className = 'sky-vow-text';
      txt.textContent = w.text;
      const meta = document.createElement('div');
      meta.className = 'sky-vow-date';
      meta.textContent = w.date;
      card.appendChild(txt);
      card.appendChild(meta);
      list.appendChild(card);
    }
  };

  const renderShopAndRelics = (
    discountPct: number,
    aetherShards: number,
    ownedCharms: Record<SkywindCharmId, boolean>
  ) => {
    const shopList = document.getElementById('sky-shop-list');
    const walletMoney = gameStore.getState().pokedollars;
    const discountPill = document.getElementById('sky-discount-pill');
    if (discountPill) discountPill.textContent = `${discountPct}% ARCHON DISCOUNT`;

    if (shopList) {
      shopList.innerHTML = '';
      for (const item of SKYWIND_SHOP_ITEMS) {
        const finalPrice = Math.max(10, Math.round(item.price * (1 - discountPct / 100)));
        const row = document.createElement('div');
        row.className = 'sky-shop-row';

        const iconBox = document.createElement('span');
        iconBox.className = 'pkm-item-icon-box';
        const cv = document.createElement('canvas');
        cv.width = 24;
        cv.height = 24;
        cv.style.cssText = 'width:22px;height:22px;image-rendering:pixelated;';
        renderPokemonItemIcon(cv, item.iconKey);
        iconBox.appendChild(cv);

        const info = document.createElement('div');
        info.className = 'sky-shop-info';
        const nm = document.createElement('div');
        nm.className = 'sky-shop-name';
        nm.textContent = item.name;
        const ds = document.createElement('div');
        ds.className = 'sky-mono-note';
        ds.style.color = '#475569';
        ds.textContent = item.desc;
        info.appendChild(nm);
        info.appendChild(ds);

        const bagQty = gameStore.getState().bag[item.bagKey] ?? 0;

        const actions = document.createElement('div');
        actions.className = 'sky-shop-actions';

        const bagPill = document.createElement('span');
        bagPill.className = 'sky-bag-pill';
        bagPill.textContent = `BAG ×${bagQty}`;
        actions.appendChild(bagPill);

        if (discountPct > 0 && finalPrice < item.price) {
          const delEl = document.createElement('span');
          delEl.className = 'sky-price-del';
          delEl.textContent = `₽${item.price}`;
          actions.appendChild(delEl);
        }

        const buyBtn = document.createElement('button');
        buyBtn.type = 'button';
        buyBtn.className = 'pkm-btn pkm-btn--sm pkm-btn--blue';
        buyBtn.disabled = walletMoney < finalPrice;
        buyBtn.textContent = `₽${finalPrice}`;
        buyBtn.addEventListener('click', () => {
          if (!gameStore.spendMoney(finalPrice)) return;
          gameStore.addBagItem(item.bagKey, 1);
          sfx.confirm();
          setDialogue(
            'COLONNADE QUARTERMASTER',
            `Secured ${item.name} for ₽${finalPrice}! Packed into your Bag.`,
            'jesmon_x'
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

    const shardPill = document.getElementById('sky-shards-pill');
    if (shardPill) shardPill.textContent = `${aetherShards} AETHER SHARDS`;

    const forgeList = document.getElementById('sky-charm-forge-list');
    if (forgeList) {
      forgeList.innerHTML = '';
      for (const ch of SKYWIND_RELIC_CHARMS) {
        const owned = ownedCharms[ch.id];
        const row = document.createElement('div');
        row.className = `sky-shop-row ${owned ? 'is-owned' : ''}`;

        const iconBox = document.createElement('span');
        iconBox.className = 'pkm-item-icon-box';
        const cv = document.createElement('canvas');
        cv.width = 24;
        cv.height = 24;
        cv.style.cssText = 'width:22px;height:22px;image-rendering:pixelated;';
        renderPokemonItemIcon(cv, ch.iconKey);
        iconBox.appendChild(cv);

        const info = document.createElement('div');
        info.className = 'sky-shop-info';
        const nm = document.createElement('div');
        nm.className = 'sky-shop-name';
        nm.textContent = `${ch.name} · ${ch.effectLabel}`;
        const ds = document.createElement('div');
        ds.className = 'sky-mono-note';
        ds.style.color = '#475569';
        ds.textContent = ch.desc;
        info.appendChild(nm);
        info.appendChild(ds);

        if (owned) {
          const badge = document.createElement('span');
          badge.className = 'sky-forged-badge';
          badge.textContent = 'BLESSED · ACTIVE';
          row.appendChild(iconBox);
          row.appendChild(info);
          row.appendChild(badge);
        } else {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'pkm-btn pkm-btn--sm pkm-btn--gold';
          btn.disabled = aetherShards < ch.costShards;
          btn.textContent = `CRAFT (${ch.costShards} SHARDS)`;
          btn.addEventListener('click', () => {
            const res = forgeSkywindCharm(ch.id);
            if (!res.ok) return;
            sfx.catchSuccess();
            triggerDigiWave('digi-skywind', `${ch.name}!`, '#38bdf8');
            setDialogue(
              'VORTEXDRAMON X',
              `Infused ${ch.name}! Its permanent tempest blessing (${ch.effectLabel}) now empowers every Boss Trial!`,
              'vortexdramon_x'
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

  const renderExpeditions = (state: SkywindSanctuaryState) => {
    const grid = document.getElementById('sky-expedition-grid');
    const pill = document.getElementById('sky-expedition-count-pill');
    const atCap = state.dailyExpeditionCount >= SKYWIND_DAILY_EXPEDITION_LIMIT;
    if (pill) {
      pill.textContent = `${state.dailyExpeditionCount}/${SKYWIND_DAILY_EXPEDITION_LIMIT} DAILY DISPATCHES`;
    }
    if (!grid) return;
    grid.innerHTML = '';

    for (const exp of SKYWIND_EXPEDITIONS) {
      const card = document.createElement('div');
      card.className = 'sky-exp-card';

      const head = document.createElement('div');
      head.style.cssText = 'display:flex;align-items:center;gap:6px;';
      const iconBox = document.createElement('span');
      iconBox.className = 'pkm-item-icon-box';
      const cv = document.createElement('canvas');
      cv.width = 24;
      cv.height = 24;
      cv.style.cssText = 'width:20px;height:20px;image-rendering:pixelated;';
      renderPokemonItemIcon(cv, exp.iconKey);
      iconBox.appendChild(cv);

      const txt = document.createElement('div');
      txt.style.cssText = 'min-width:0;flex:1;';
      const nm = document.createElement('div');
      nm.style.cssText = 'font-family:var(--font-mono,monospace);font-size:0.64rem;font-weight:900;color:#0f1f44;';
      nm.textContent = exp.name;
      const al = document.createElement('div');
      al.style.cssText = 'font-family:var(--font-mono,monospace);font-size:0.53rem;font-weight:800;color:#0284c7;';
      al.textContent = `${exp.altitudeLabel} · ${exp.windLabel}`;
      txt.appendChild(nm);
      txt.appendChild(al);
      head.appendChild(iconBox);
      head.appendChild(txt);

      const ds = document.createElement('div');
      ds.className = 'sky-mono-note';
      ds.style.color = '#475569';
      ds.textContent = exp.desc;

      const foot = document.createElement('div');
      foot.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:auto;';
      const rew = document.createElement('span');
      rew.className = 'sky-bag-pill';
      rew.textContent = `+₽${exp.rewardMoney} · +${exp.rewardBp} BP · ${exp.rewardItemLabel}`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pkm-btn pkm-btn--sm pkm-btn--blue';
      btn.disabled = atCap;
      btn.textContent = atCap ? 'LIMIT 3/3' : 'DISPATCH';
      btn.addEventListener('click', () => {
        const res = dispatchSkywindExpedition(exp.id);
        if (!res.ok || !res.spec) return;
        gameStore.addMoney(res.spec.rewardMoney);
        gameStore.addBp(res.spec.rewardBp);
        gameStore.addBagItem(res.spec.rewardItem, 1);
        sfx.confirm();
        triggerDigiWave('digi-skywind', `${res.spec.name}!`, '#38bdf8');
        setDialogue(
          'JESMON X',
          `Airship patrol returned from ${res.spec.name}! Secured +₽${res.spec.rewardMoney}, +${res.spec.rewardBp} BP, +1 ${res.spec.rewardItemLabel}${res.shardAwarded > 0 ? `, & +${res.shardAwarded} Aether Shard!` : '.'}`,
          'jesmon_x'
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
    const grid = document.getElementById('sky-pilgrimage-grid');
    if (!grid) return;
    loadSkywindState();
    grid.innerHTML = '';

    const conv = getFileIslandConvergenceCount();
    const badge = document.getElementById('sky-pilgrim-badge');
    if (badge) badge.textContent = `${conv.unlocked}/${conv.total} SEALS AWAKENED`;

    const convBanner = document.getElementById('sky-convergence-banner');
    if (convBanner) {
      convBanner.classList.toggle('is-full', conv.allAwakened);
      convBanner.innerHTML = conv.allAwakened
        ? '<strong>★ 4-CITADEL GRAND CONVERGENCE ACTIVE:</strong> All 4 Island Seals shine in resonance — <strong>+25% ALL TRIAL HP &amp; ATK</strong> unlocked!'
        : `<strong>4-CITADEL CONVERGENCE (${conv.unlocked}/${conv.total}):</strong> Awaken all 4 Island Seals (OBS · SKY · FRZ · CEL) for <strong>+25% ALL TRIAL STATS</strong>!`;
    }

    for (const cit of SKYWIND_PILGRIMAGE_CITADELS) {
      const unlocked = isCitadelSealUnlocked(cit.id);
      const card = document.createElement('div');
      card.className = `sky-pilgrim-card ${unlocked ? 'is-unlocked' : ''}`;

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
      nm.style.cssText = 'font-family:var(--font-mono,monospace);font-size:0.64rem;font-weight:900;color:#0f1f44;';
      nm.textContent = cit.name;
      const sb = document.createElement('div');
      sb.style.cssText = 'font-family:var(--font-mono,monospace);font-size:0.55rem;color:#475569;';
      sb.textContent = `${cit.regionLabel} · ${unlocked ? 'SEAL AWAKE' : 'SEALED'}`;
      txt.appendChild(nm);
      txt.appendChild(sb);
      left.appendChild(txt);

      const warpBtn = document.createElement('button');
      warpBtn.type = 'button';
      warpBtn.className = 'pkm-btn pkm-btn--sm pkm-btn--blue';
      warpBtn.textContent = 'WARP';
      warpBtn.addEventListener('click', () => {
        recordSkywindCitadelWarp(cit.id);
        sfx.door();
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem('digimon:respawn', `${cit.spawnX},${cit.spawnY},down`);
        }
        window.location.href = '/digimon?from=skywind';
      });

      card.appendChild(left);
      card.appendChild(warpBtn);
      grid.appendChild(card);
    }
  };

  const syncAllUi = () => {
    const state = loadSkywindState();
    const gState: GameState = gameStore.getState();
    const sealAwakened = isCitadelSealUnlocked('zephyr-citadel');
    const rank = getSkywindArchonRank(state);
    const defeatedCount = Object.values(state.bossDefeated).filter(Boolean).length;
    const charmCount = Object.values(state.ownedCharms).filter(Boolean).length;
    const today = new Date().toISOString().slice(0, 10);

    root.querySelectorAll<HTMLElement>('[data-sky-pip]').forEach((pip) => {
      const id = pip.getAttribute('data-sky-pip') as DigiCitadelSealId | null;
      if (id) pip.classList.toggle('is-lit', isCitadelSealUnlocked(id));
    });
    const chipSeal = document.getElementById('sky-chip-seal-val');
    if (chipSeal) chipSeal.textContent = sealAwakened ? 'AWAKENED' : 'SEALED';
    const chipRank = document.getElementById('sky-chip-rank-val');
    if (chipRank) chipRank.textContent = rank.title;
    const chipShards = document.getElementById('sky-chip-shards-val');
    if (chipShards) chipShards.textContent = String(state.aetherShards);
    const chipBp = document.getElementById('sky-chip-bp-val');
    if (chipBp) chipBp.textContent = String(gState.bp);
    const chipWallet = document.getElementById('sky-chip-wallet-val');
    if (chipWallet) chipWallet.textContent = `₽${gState.pokedollars}`;

    // Tab 1 LCD & Synergies
    const lcdSeal = document.getElementById('sky-lcd-seal');
    if (lcdSeal) lcdSeal.textContent = sealAwakened ? 'AWAKENED' : 'DORMANT';
    const lcdBond = document.getElementById('sky-lcd-bond');
    if (lcdBond) lcdBond.textContent = `${state.bondHearts}/5`;
    const lcdOracle = document.getElementById('sky-lcd-oracle');
    if (lcdOracle) {
      lcdOracle.textContent = state.oracle?.date === today ? state.oracle.title.split('·')[0].trim() : 'READY';
    }
    const lcdWins = document.getElementById('sky-lcd-wins');
    if (lcdWins) lcdWins.textContent = `${defeatedCount}/3 (${state.bossWinsTotal})`;

    const buffNote = document.getElementById('sky-battle-buff-note');
    if (buffNote) {
      const buffs: string[] = [];
      if (state.harpHarmonized) buffs.push('+20% Tempest Harp ATK');
      if (state.masterworkCleared) buffs.push('Masterwork (+35% Start Burst)');
      if (state.oracle?.date === today) buffs.push(`Oracle: ${state.oracle.buffLabel}`);
      if (state.ownedCharms.vortex_plume) buffs.push('Vortex Plume (+15% ATK)');
      if (state.ownedCharms.jupiter_crest) buffs.push('Jupiter Crest (+15% CRIT/+1 Elixir)');
      if (state.ownedCharms.jesmon_aegis) buffs.push('OS Generics (+35 HP)');
      if (state.bondHearts > 0) buffs.push(`Bond +${state.bondHearts * 3}% ATK`);
      if (getFileIslandConvergenceCount().allAwakened) buffs.push('4-Seal Convergence (+25% HP/ATK)');
      buffNote.textContent =
        buffs.length > 0
          ? `ACTIVE SYNERGIES: ${buffs.join(' · ')}`
          : 'Harmonize the Aeolian Wind-Harp (+20% ATK), draw a Cloud-Oracle, or craft Relic Charms!';
    }

    // Vortexdramon X Bond Card
    drawDigimonPortrait(document.getElementById('sky-bond-portrait') as HTMLCanvasElement | null, 'vortexdramon_x');
    const heartsEl = document.getElementById('sky-bond-hearts');
    if (heartsEl) {
      heartsEl.textContent = '♥'.repeat(state.bondHearts) + '○'.repeat(5 - state.bondHearts);
    }
    const offerBtn = document.getElementById('sky-offer-btn') as HTMLButtonElement | null;
    if (offerBtn) {
      const offered = state.lastOfferingDate === today;
      offerBtn.disabled = offered;
      offerBtn.textContent = offered ? 'PLUME OFFERED TODAY' : 'OFFER WIND PLUME (+₽150, +3 BP)';
    }
    const giftBtn = document.getElementById('sky-gift-btn') as HTMLButtonElement | null;
    if (giftBtn) {
      const claimedToday = state.aetherGiftClaimedDate === today;
      giftBtn.disabled = state.bondHearts < 3 || claimedToday;
      giftBtn.textContent =
        state.bondHearts < 3
          ? 'TEMPEST GIFT (NEED LV.3 BOND)'
          : claimedToday
            ? 'TEMPEST GIFT CLAIMED TODAY'
            : 'CLAIM TEMPEST GIFT (+1 SHARD, +1 RESTORE)';
    }

    // Tab 2 Harp LCD & Tier 4 Masterwork Unlock
    const hrpToday = document.getElementById('sky-harp-today');
    if (hrpToday) hrpToday.textContent = `${state.dailyHarpCount}/${SKYWIND_DAILY_HARP_LIMIT}`;
    const hrpAccEl = document.getElementById('sky-harp-acc');
    if (hrpAccEl) hrpAccEl.textContent = `${harpLiveAcc}%`;
    const hrpStreakEl = document.getElementById('sky-harp-streak');
    if (hrpStreakEl) {
      hrpStreakEl.textContent = harpLiveStreak >= 5 ? `${harpLiveStreak}x FEVER!` : `${harpLiveStreak}x`;
      hrpStreakEl.style.color = harpLiveStreak >= 5 ? '#d97706' : '';
    }
    const hrpNotesEl = document.getElementById('sky-harp-notes');
    if (hrpNotesEl) hrpNotesEl.textContent = harpLiveProgress;
    const masterworkUnlocked = state.harpHarmonized || rank.tier >= 2;
    root.querySelectorAll<HTMLButtonElement>('[data-sky-song]').forEach((btn) => {
      const t = Number(btn.getAttribute('data-sky-song'));
      if (t === 4) {
        btn.disabled = !masterworkUnlocked;
        btn.title = masterworkUnlocked
          ? 'Masterwork Song: +2 Aether Shards & +35% Starting Burst!'
          : 'Clear any Harp song first to unlock Sovereign Overdrive!';
        btn.textContent = masterworkUnlocked
          ? 'SOVEREIGN OVERDRIVE (20 · +2 SHARDS)'
          : '🔒 OVERDRIVE (CLEAR SONG 1–3)';
      }
      btn.classList.toggle('is-active', t === songTier);
    });
    const startHarpBtn = document.getElementById('sky-harp-start-btn') as HTMLButtonElement | null;
    if (startHarpBtn) {
      const spec = HARP_SONGS[songTier];
      startHarpBtn.textContent = harpSongRunning
        ? `RESTART ${spec.title} [SPACE]`
        : `PLAY ${spec.title} [SPACE]`;
    }
    harpCtrl?.updateState({
      songTier,
      sealLit: sealAwakened,
    });

    // Tab 3 Oracle + Expeditions + Vow Stele + Pilgrimage
    const oracleSlip = document.getElementById('sky-oracle-slip');
    const oracleBadge = document.getElementById('sky-oracle-badge');
    const oracleStamp = document.getElementById('sky-oracle-stamp');
    const drawOracleBtn = document.getElementById('sky-draw-oracle-btn') as HTMLButtonElement | null;
    const oracleDrawnToday = state.oracle?.date === today;
    if (oracleBadge) oracleBadge.textContent = oracleDrawnToday ? 'ACTIVE TODAY' : 'READY TO DRAW';
    if (oracleStamp) oracleStamp.textContent = oracleDrawnToday ? 'ORACLE · BLESSED' : 'ORACLE · READY';
    if (drawOracleBtn) {
      drawOracleBtn.disabled = oracleDrawnToday;
      drawOracleBtn.textContent = oracleDrawnToday ? 'ORACLE DRAWN TODAY' : 'DRAW CLOUD-ORACLE (+₽80)';
    }
    if (oracleSlip && oracleDrawnToday && state.oracle) {
      oracleSlip.innerHTML = '';
      const h = document.createElement('div');
      h.style.cssText = 'font-family:var(--font-mono,monospace);font-size:0.74rem;font-weight:900;color:#1e40af;';
      h.textContent = state.oracle.title;
      const p = document.createElement('p');
      p.className = 'sky-mono-note';
      p.style.margin = '3px 0 0';
      p.textContent = `Active Arena Buff: ${state.oracle.buffLabel} (valid until midnight UTC).`;
      oracleSlip.appendChild(h);
      oracleSlip.appendChild(p);
    }
    renderExpeditions(state);
    renderVowBoard();
    renderPilgrimageGrid();

    // Tab 4 Shop & Relic Forge
    renderShopAndRelics(rank.discountPct, state.aetherShards, state.ownedCharms);

    // Tab 5 Archon License Card, Daily Stamps & Milestones
    drawDigimonPortrait(document.getElementById('sky-license-portrait') as HTMLCanvasElement | null, 'jesmon_x');
    const rankTitle = document.getElementById('sky-rank-title');
    if (rankTitle) {
      rankTitle.textContent = rank.title;
      rankTitle.style.background = rank.color;
    }
    const rankDiscount = document.getElementById('sky-rank-discount-note');
    if (rankDiscount) rankDiscount.textContent = `${rank.discountPct}% PROVISIONER DISCOUNT`;
    const rankPts = document.getElementById('sky-rank-pts');
    if (rankPts) rankPts.textContent = rank.nextAt ? `${rank.points} / ${rank.nextAt} PTS` : `${rank.points} MAX PTS`;
    const rankFill = document.getElementById('sky-rank-fill');
    if (rankFill) {
      const pct = rank.nextAt ? Math.min(100, Math.round((rank.points / rank.nextAt) * 100)) : 100;
      rankFill.style.width = `${pct}%`;
    }

    const setStat = (id: string, val: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setStat('sky-stat-harps', String(state.harpsClearedTotal));
    setStat('sky-stat-streak', `${state.bestHarpStreak}x`);
    setStat('sky-stat-wins', String(state.bossWinsTotal));
    setStat('sky-stat-bond', `${state.bondHearts}/5`);
    setStat('sky-stat-shards', String(state.aetherShards));
    setStat('sky-stat-charms', `${charmCount}/3`);

    const stampsRow = document.getElementById('sky-daily-stamps');
    if (stampsRow) {
      stampsRow.innerHTML = '';
      const tasks: Array<[string, boolean]> = [
        ['AEOLIAN WIND-HARP', state.dailyTasks.harp],
        ['CLOUD-ORACLE / PLUME', state.dailyTasks.oracle],
        ['BOSS TRIAL', state.dailyTasks.boss],
      ];
      for (const [label, done] of tasks) {
        const pill = document.createElement('span');
        pill.className = `sky-stamp-pill ${done ? 'is-done' : ''}`;
        pill.textContent = `${done ? '[OK]' : '[  ]'} ${label}`;
        stampsRow.appendChild(pill);
      }
    }
    const stampBtn = document.getElementById('sky-claim-stamp-btn') as HTMLButtonElement | null;
    if (stampBtn) {
      const doneCount = [state.dailyTasks.harp, state.dailyTasks.oracle, state.dailyTasks.boss].filter(Boolean).length;
      stampBtn.disabled = doneCount < 3 || state.dailyTasks.stampClaimed;
      stampBtn.textContent = state.dailyTasks.stampClaimed
        ? '3/3 STAMP CLAIMED TODAY'
        : `CLAIM ${doneCount}/3 STAMP (+₽300, +8 BP, +2 SHARDS)`;
    }

    const mileGrid = document.getElementById('sky-milestones-grid');
    if (mileGrid) {
      mileGrid.innerHTML = '';
      const miles: Array<[string, boolean]> = [
        ['HARMONIZE AEOLIAN HARP', state.harpHarmonized],
        ['CLEAR MASTERWORK HARP', state.masterworkCleared],
        ['DEFEAT JESMON X', state.bossDefeated.jesmon_x],
        ['DEFEAT JUPITERMON WM', state.bossDefeated.jupitermon_wm],
        ['AWAKEN SKYWIND SEAL', sealAwakened],
        ['CLEAR 3-WAVE GAUNTLET', state.gauntletClears > 0],
        ['COMPLETE SKY EXPEDITION', state.expeditionsCompletedTotal > 0],
        ['CRAFT ALL 3 CHARMS', charmCount >= 3],
      ];
      for (const [title, done] of miles) {
        const div = document.createElement('div');
        div.className = `sky-milestone ${done ? 'is-done' : ''}`;
        div.textContent = `${done ? '★' : '○'} ${title}`;
        mileGrid.appendChild(div);
      }
    }

    // Update Interactive Guardian Dossier status pills
    root.querySelectorAll<HTMLElement>('[data-sky-dossier-status]').forEach((pill) => {
      const gid = pill.getAttribute('data-sky-dossier-status') as SkywindBossId | null;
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
    const state = loadSkywindState();
    if (!isChampionUnlocked(selectedFighterId, state)) {
      selectedFighterId = 'omnimon';
    }
    const base = CHAMPION_STATS[selectedFighterId] || CHAMPION_STATS.omnimon;
    const today = new Date().toISOString().slice(0, 10);
    const activeOracle = state.oracle?.date === today ? state.oracle : null;
    const convBonus = getFileIslandConvergenceCount().allAwakened ? 1.25 : 1.0;
    const hpMul = (activeOracle?.buffKey === 'hp' ? 1.2 : 1.0) * convBonus;
    const aegisHp = state.ownedCharms.jesmon_aegis ? 35 : 0;

    battle.active = true;
    battle.gauntlet = mode === 'gauntlet';
    battle.waves = mode === 'gauntlet' ? ['jesmon_x', 'jupitermon_wm', 'vortexdramon_x'] : [mode];
    battle.waveIdx = 0;
    battle.turn = 1;
    battle.totalTurns = 0;
    battle.pMaxHp = Math.round(base.hp * hpMul) + aegisHp;
    battle.pHp = battle.pMaxHp;
    battle.pBurst = Math.min(
      100,
      (activeOracle?.buffKey === 'burst' ? 35 : 0) + (state.masterworkCleared ? 35 : 0)
    );
    battle.elixirs = 2 + (activeOracle?.buffKey === 'elixir' ? 1 : 0) + (state.ownedCharms.jupiter_crest ? 1 : 0);
    battle.bCharging = false;
    battle.phase = 1;
    battle.wind = 'tailwind';
    battle.windShiftUsed = false;
    battle.switchUsedThisWave = false;
    battle.busy = false;

    const boss = BOSS_SPECS[battle.waves[0]];
    battle.bMaxHp = boss.hp;
    battle.bHp = boss.hp;

    sfx.select();
    selectTab('sanctuary');
    triggerDigiWave('digi-skywind', `VS ${boss.name}!`, '#38bdf8');
    setDialogue(boss.name, `Step beneath the Celestial Oculus, ${base.name}! Show me your wind’s resolve!`, boss.id);
    appendLog(`Trial begun: ${base.name} vs ${boss.name} (${boss.hp} HP) under ${SKYWIND_WIND_CURRENTS[battle.wind].label}.`);
    syncAllUi();
  };

  const handleVictory = () => {
    const boss = BOSS_SPECS[battle.waves[battle.waveIdx]];
    const isFinal = battle.waveIdx >= battle.waves.length - 1;
    const { newlyAwakenedSeal, shardsAwarded } = recordSkywindBossWin(
      boss.id,
      battle.gauntlet && isFinal,
      battle.turn
    );

    const moneyGain = boss.rewardMoney + (battle.gauntlet && isFinal ? 160 : 0);
    const bpGain = boss.rewardBp + (battle.gauntlet && isFinal ? 6 : 0);
    gameStore.addMoney(moneyGain);
    gameStore.addBp(bpGain);
    sfx.catchSuccess();
    appendLog(`VICTORY in ${battle.turn}T! ${boss.name} defeated (+₽${moneyGain}, +${bpGain} BP, +${shardsAwarded} Aether Shards)!`);

    if (!isFinal) {
      battle.waveIdx += 1;
      battle.turn = 1;
      battle.bCharging = false;
      battle.phase = 1;
      battle.windShiftUsed = false;
      battle.switchUsedThisWave = false;
      const nextBoss = BOSS_SPECS[battle.waves[battle.waveIdx]];
      battle.bMaxHp = nextBoss.hp;
      battle.bHp = nextBoss.hp;
      battle.pHp = Math.min(battle.pMaxHp, battle.pHp + Math.round(battle.pMaxHp * 0.35));
      battleCtrl?.triggerHeal('player', '+35% WAVE HEAL');
      triggerDigiWave('digi-skywind', `WAVE ${battle.waveIdx + 1}: ${nextBoss.name}!`, '#fde047');
      setDialogue(
        nextBoss.name,
        `${boss.name} salutes your victory — now endure Wave ${battle.waveIdx + 1} of Skywind’s Trial!`,
        nextBoss.id
      );
      syncAllUi();
      return;
    }

    battle.active = false;
    battle.busy = false;
    triggerDigiWave(
      'digi-skywind',
      newlyAwakenedSeal ? 'SKYWIND SEAL AWAKENED!' : 'PALACE VICTORY!',
      '#38bdf8'
    );
    setDialogue(
      boss.name,
      newlyAwakenedSeal
        ? `Splendid! The Skywind Elemental Seal shines across the Celestial Oculus (+${shardsAwarded} Aether Shards). Inspect the Rear Warp Circle (78, 23) outside!`
        : `Radiant mastery, Tamer! Claim +₽${moneyGain}, +${bpGain} BP & +${shardsAwarded} Aether Shards for the Wind-Rose Altar.`,
      boss.id
    );
    syncAllUi();
  };

  const performCombatAction = (action: 'strike' | 'break' | 'guard' | 'burst' | 'elixir') => {
    if (!battle.active || battle.busy) return;
    battle.busy = true;
    syncBattleBars();

    const state = loadSkywindState();
    const today = new Date().toISOString().slice(0, 10);
    const activeOracle = state.oracle?.date === today ? state.oracle : null;
    const base = CHAMPION_STATS[selectedFighterId] || CHAMPION_STATS.omnimon;
    const boss = BOSS_SPECS[battle.waves[battle.waveIdx]];
    const convBonus = getFileIslandConvergenceCount().allAwakened ? 1.25 : 1.0;

    const vortexTailwindBonus = selectedFighterId === 'vortexdramon_x' && battle.wind === 'tailwind' ? 1.15 : 1.0;
    const windAtkBonus = battle.wind === 'tailwind' ? 1.2 : battle.wind === 'calm' ? 1.1 : 1.0;
    const superEffective = base.elemTypes.some((et) => boss.weaknesses.includes(et));
    const elemMul = superEffective ? 1.25 : 1.0;

    const atkMul =
      (state.harpHarmonized ? 1.2 : 1.0) *
      (activeOracle?.buffKey === 'atk' ? 1.15 : 1.0) *
      (state.ownedCharms.vortex_plume ? 1.15 : 1.0) *
      (1 + state.bondHearts * 0.03) *
      convBonus *
      windAtkBonus *
      vortexTailwindBonus *
      elemMul;

    const critChance =
      0.15 +
      (activeOracle?.buffKey === 'crit' ? 0.15 : 0) +
      (state.ownedCharms.jupiter_crest ? 0.15 : 0) +
      (battle.wind === 'tempest' ? 0.25 : 0);
    const isCrit = Math.random() < critChance;
    const critMul = isCrit ? 1.35 : 1.0;

    let guarding = false;
    if (action === 'elixir') {
      if (battle.elixirs > 0) {
        battle.elixirs -= 1;
        const elixirPct = battle.wind === 'updraft' ? 0.56 : 0.45;
        const heal = Math.round(battle.pMaxHp * elixirPct);
        battle.pHp = Math.min(battle.pMaxHp, battle.pHp + heal);
        sfx.heal();
        battleCtrl?.triggerHeal('player', `+${heal} HP`);
        appendLog(`Drank Aether Elixir! Restored +${heal} HP.`);
      }
    } else if (action === 'guard') {
      guarding = true;
      const jesmonReflect = selectedFighterId === 'jesmon_x' ? 0.2 : 0;
      const updraftBonus = battle.wind === 'updraft' ? 0.4 : 0;
      const counterScale = (state.ownedCharms.jesmon_aegis ? 0.75 : 0.45) + jesmonReflect + updraftBonus;
      const counter = Math.round(base.atk * counterScale * atkMul);
      battle.bHp = Math.max(0, battle.bHp - counter);
      battle.pBurst = Math.min(100, battle.pBurst + 35);
      sfx.select();
      battleCtrl?.triggerShield('player', `GUARD! -${counter}`);
      appendLog(`Aether Guard braced! Reflected ${counter} dmg (+35% Burst).`);
    } else {
      let scale = 1.0;
      let moveLabel = base.move;
      let burstGain = battle.wind === 'tailwind' ? 35 : 25;
      let brokeCharge = false;
      let vfx: 'strike' | 'break' | 'burst' = 'strike';
      let color = '#38bdf8';

      if (action === 'break') {
        moveLabel = 'Gale Break';
        vfx = 'break';
        color = '#fde047';
        if (battle.bCharging) {
          scale = battle.wind === 'tempest' ? 1.85 : 1.45;
          battle.bCharging = false;
          brokeCharge = true;
        } else {
          scale = 0.88;
        }
        burstGain = battle.wind === 'tailwind' ? 30 : 20;
      } else if (action === 'burst' && battle.pBurst >= 100) {
        moveLabel = 'CELESTIAL WIND BURST';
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
        `${base.name} used ${moveLabel} for ${dmg} dmg${superEffective ? ' (SUPER!)' : ''}${isCrit ? ' (CRIT!)' : ''}${brokeCharge ? ' (CANCELED ULT!)' : ''}!`
      );
    }

    // Trigger Phase 2 Overdrive at <= 50% Boss HP
    let triggeredPhase2 = false;
    if (battle.bHp > 0 && battle.phase === 1 && battle.bHp <= Math.floor(battle.bMaxHp * 0.5)) {
      battle.phase = 2;
      battle.wind = 'tempest';
      triggeredPhase2 = true;
      triggerDigiWave('digi-skywind', `${boss.name} OVERDRIVE!`, '#fde047');
      setDialogue(
        boss.name,
        `PHASE 2 OVERDRIVE! Behold the raging Tempest Squall of Zephyr Highlands!`,
        boss.id
      );
      appendLog(`${boss.name} entered PHASE 2 OVERDRIVE! Wind shifted to TEMPEST SQUALL!`);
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
      const calmDefMul = battle.wind === 'calm' ? 0.9 : 1.0;
      const effectiveBossAtk = Math.round(boss.atk * phaseAtkMul * calmDefMul);

      if (battle.bCharging) {
        const rawUlt = Math.round(effectiveBossAtk * 1.85);
        const dmg = guarding ? Math.max(4, Math.round(rawUlt * (state.ownedCharms.jesmon_aegis ? 0.2 : 0.3))) : rawUlt;
        battle.pHp = Math.max(0, battle.pHp - dmg);
        battle.bCharging = false;
        sfx.select();
        battleCtrl?.triggerAttack('boss', 'boss_ult', guarding ? `BLOCK -${dmg}` : `ULT -${dmg}!`, '#38bdf8');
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
            `Gathering tempest winds for ${boss.ult}! Use Gale Break [2] or Aether Guard [3]!`,
            boss.id
          );
        }
      }

      if (battle.pHp <= 0) {
        battle.active = false;
        battle.busy = false;
        setDialogue(
          'JESMON X',
          'Your Champion fell! Refresh at the Aether Mirror Spring 100% or challenge again once restored.',
          'jesmon_x'
        );
        appendLog(`${base.name} fainted! Rest at Aether Mirror Spring to retry.`);
        syncBattleBars();
        return;
      }

      battle.turn += 1;
      if (!triggeredPhase2 && battle.turn % 2 === 1) {
        const idx = WIND_ORDER.indexOf(battle.wind);
        battle.wind = WIND_ORDER[(idx + 1) % WIND_ORDER.length];
        appendLog(`Skywind Current shifted to ${SKYWIND_WIND_CURRENTS[battle.wind].label}!`);
      }
      battle.busy = false;
      syncBattleBars();
    }, delayMs);
  };

  harpCtrl?.setCallbacks({
    onProgress(snap) {
      harpSongRunning = snap.active;
      harpLiveAcc = snap.accuracyPct;
      harpLiveStreak = snap.streak;
      harpLiveProgress = `${snap.notesHit}/${snap.notesTotal}`;

      const aEl = document.getElementById('sky-harp-acc');
      if (aEl) aEl.textContent = `${harpLiveAcc}%`;
      const sEl = document.getElementById('sky-harp-streak');
      if (sEl) {
        sEl.textContent = snap.feverActive ? `${harpLiveStreak}x FEVER!` : `${harpLiveStreak}x`;
        sEl.style.color = snap.feverActive ? '#d97706' : '';
      }
      const nEl = document.getElementById('sky-harp-notes');
      if (nEl) nEl.textContent = harpLiveProgress;

      const prompt = document.getElementById('sky-harp-prompt');
      if (prompt && snap.active) {
        const spec = HARP_SONGS[snap.songTier];
        prompt.textContent = snap.feverActive
          ? `FEVER ×1.25 ACTIVE! Performing ${spec.title} (${snap.streak}x streak) — Accuracy: ${snap.accuracyPct}%`
          : `Performing ${spec.title} — Pluck [1]-[4] / [A S D F] as notes reach the Gold Ring! Accuracy: ${snap.accuracyPct}%`;
      }
    },
    onComplete(result) {
      harpSongRunning = false;
      harpLiveAcc = result.accuracyPct;
      const prompt = document.getElementById('sky-harp-prompt');
      const spec = HARP_SONGS[result.songTier];

      if (!result.cleared) {
        sfx.select();
        harpCtrl?.triggerHarpBurst(`ACC ${result.accuracyPct}% · NEED ${spec.passAccuracy}%`, '#f43f5e');
        if (prompt) {
          prompt.textContent = `Grade ${result.grade} (${result.accuracyPct}%) — need ${spec.passAccuracy}%+ to clear ${spec.title}! Press PLAY [SPACE].`;
        }
        syncAllUi();
        return;
      }

      const res = recordSkywindHarpWin(result.songTier, result.accuracyPct, result.bestStreak);
      if (res.rewardedDaily) {
        gameStore.addMoney(100);
        gameStore.addBp(2);
      }
      sfx.catchSuccess();
      harpCtrl?.triggerHarpBurst(
        res.shardEarned
          ? `GRADE ${result.grade} · +${res.shardsAwarded} AETHER SHARD${res.shardsAwarded > 1 ? 'S' : ''}!`
          : `GRADE ${result.grade} · HARMONIZED!`,
        '#fde047'
      );
      triggerDigiWave('digi-skywind', 'AEOLIAN HARP HARMONIZED!', '#38bdf8');
      if (prompt) {
        prompt.textContent = res.firstHymn
          ? `Grade ${result.grade} (${result.accuracyPct}%, ${result.bestStreak}x)! +20% Tempest Harp ATK unlocked, +₽100, +2 BP & +${res.shardsAwarded} Aether Shard!`
          : res.shardEarned
            ? `Grade ${result.grade} (${result.accuracyPct}%)! +${res.shardsAwarded} Aether Shard${res.shardsAwarded > 1 ? 's' : ''}${res.rewardedDaily ? ', +₽100 & +2 BP' : ''}!`
            : `Grade ${result.grade} (${result.accuracyPct}%)!${res.rewardedDaily ? ' +₽100 & +2 BP awarded!' : ' (Daily harp bounty cap reached!)'}`;
      }
      setDialogue(
        'JESMON X',
        `Sublime Aeolian harmony (Grade ${result.grade}, ${result.accuracyPct}%, ${result.bestStreak}x streak)! +20% Tempest Resonance ATK empowers your team.`,
        'jesmon_x'
      );
      syncAllUi();
    },
  });

  const startHarpSong = () => {
    clearPreviewTimers();
    harpSongRunning = true;
    harpLiveAcc = 0;
    harpLiveStreak = 0;
    const spec = HARP_SONGS[songTier];
    harpLiveProgress = `0/${spec.notes}`;
    sfx.select();
    const prompt = document.getElementById('sky-harp-prompt');
    if (prompt) {
      prompt.textContent = `Performing ${spec.title}! Press [1]-[4] / [A S D F] or click strings!`;
    }
    harpCtrl?.startSong(songTier);
    syncAllUi();
  };

  const previewHarpSong = () => {
    clearPreviewTimers();
    const spec = HARP_SONGS[songTier];
    const prompt = document.getElementById('sky-harp-prompt');
    if (prompt) {
      prompt.textContent = `Previewing ${spec.title} melody (${spec.pattern.slice(0, 8).map((l) => l + 1).join('-')})...`;
    }
    spec.pattern.slice(0, 8).forEach((lane, idx) => {
      const id = window.setTimeout(() => {
        harpCtrl?.flashLane(lane, `[${lane + 1}]`);
        playHarpPluckSfx(lane, 'celestial', false);
      }, idx * 240);
      previewTimers.push(id);
    });
  };

  const doPluckString = (lane: 0 | 1 | 2 | 3) => {
    const res = harpCtrl?.pluckString(lane);
    if (res) playHarpPluckSfx(lane, res.judgment, res.feverActive);
  };

  const shiftWindManually = () => {
    if (!battle.active || battle.busy || battle.windShiftUsed) return;
    battle.windShiftUsed = true;
    const idx = WIND_ORDER.indexOf(battle.wind);
    battle.wind = WIND_ORDER[(idx + 1) % WIND_ORDER.length];
    sfx.select();
    const spec = SKYWIND_WIND_CURRENTS[battle.wind];
    battleCtrl?.triggerHeal('player', spec.shortTag);
    appendLog(`Tactical Wind Shift -> ${spec.label} (${spec.effectSummary})!`);
    setDialogue('VORTEXDRAMON X', `Currents commanded to ${spec.label}! (${spec.effectSummary})`, 'vortexdramon_x');
    syncBattleBars();
  };

  const onTabClick = (ev: Event) => {
    const btn = (ev.currentTarget as HTMLButtonElement) || null;
    const tab = btn?.getAttribute('data-sky-tab') as SkywindTabId | null;
    if (tab) {
      sfx.select();
      selectTab(tab);
    }
  };
  tabBtns.forEach((b) => b.addEventListener('click', onTabClick));

  root.querySelectorAll<HTMLButtonElement>('[data-sky-fighter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-sky-fighter');
      if (!id || !CHAMPION_STATS[id]) return;
      const state = loadSkywindState();
      if (!isChampionUnlocked(id, state)) {
        sfx.select();
        setDialogue(
          'JESMON X',
          id === 'jesmon_x'
            ? 'Defeat Jesmon X (Wave 1) in Battle Trial to recruit Jesmon X as a Palace Champion!'
            : 'Awaken the Skywind Seal by defeating Vortexdramon X to recruit Vortexdramon X!',
          'jesmon_x'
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
        const activeOracle = state.oracle?.date === today ? state.oracle : null;
        const convBonus = getFileIslandConvergenceCount().allAwakened ? 1.25 : 1.0;
        const hpMul = (activeOracle?.buffKey === 'hp' ? 1.2 : 1.0) * convBonus;
        const aegisHp = state.ownedCharms.jesmon_aegis ? 35 : 0;
        const nextSpec = CHAMPION_STATS[id];

        selectedFighterId = id;
        battle.switchUsedThisWave = true;
        battle.pMaxHp = Math.round(nextSpec.hp * hpMul) + aegisHp;
        battle.pHp = Math.max(1, Math.round(battle.pMaxHp * hpRatio));
        sfx.confirm();
        battleCtrl?.triggerHeal('player', `TAG: ${nextSpec.name.toUpperCase()}!`);
        appendLog(`Switched active Champion to ${nextSpec.name} (free action)!`);
        setDialogue(nextSpec.name.toUpperCase(), `${nextSpec.name} tags into the Colonnade Trial!`, id);
      } else {
        selectedFighterId = id;
        sfx.select();
      }
      renderChallengeBanner();
      syncBattleBars();
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-sky-challenge]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ch = btn.getAttribute('data-sky-challenge') as ChallengeMode | null;
      if (!ch) return;
      selectedChallenge = ch;
      sfx.select();
      renderChallengeBanner();
      syncBattleBars();
    });
  });

  document.getElementById('sky-battle-start-btn')?.addEventListener('click', () => startBossBattle(selectedChallenge));
  document.getElementById('sky-shift-wind-btn')?.addEventListener('click', shiftWindManually);
  document.getElementById('sky-speed-toggle-btn')?.addEventListener('click', () => {
    battle.speedFast = !battle.speedFast;
    sfx.select();
    syncBattleBars();
  });
  document.getElementById('sky-battle-viewport')?.addEventListener('click', () => {
    if (!battle.active) startBossBattle(selectedChallenge);
  });

  document.getElementById('sky-act-strike')?.addEventListener('click', () => performCombatAction('strike'));
  document.getElementById('sky-act-break')?.addEventListener('click', () => performCombatAction('break'));
  document.getElementById('sky-act-guard')?.addEventListener('click', () => performCombatAction('guard'));
  document.getElementById('sky-act-burst')?.addEventListener('click', () => performCombatAction('burst'));
  document.getElementById('sky-act-elixir')?.addEventListener('click', () => performCombatAction('elixir'));

  document.getElementById('sky-heal-btn')?.addEventListener('click', () => {
    gameStore.healAllParty();
    sfx.heal();
    if (battle.active) {
      battle.pHp = battle.pMaxHp;
      battle.elixirs = Math.max(battle.elixirs, 2);
      battleCtrl?.triggerHeal('player', 'FULL HEAL!');
    }
    triggerDigiWave('digi-skywind', 'AETHER SPRING HEAL 100%!', '#38bdf8');
    setDialogue(
      'JESMON X',
      'Pure sky-mountain springs restored your entire Party HP to 100% and refilled Aether Elixirs!',
      'jesmon_x'
    );
    syncAllUi();
  });

  document.getElementById('sky-offer-btn')?.addEventListener('click', () => {
    const { offeredToday } = offerSkywindPlume();
    if (!offeredToday) return;
    gameStore.addMoney(150);
    gameStore.addBp(3);
    sfx.heal();
    triggerDigiWave('digi-skywind', 'WIND PLUME OFFERED!', '#7dd3fc');
    setDialogue(
      'VORTEXDRAMON X',
      'The Celestial Oculus gleams gold! Accepted +₽150, +3 BP & Sovereign Bond +1.',
      'vortexdramon_x'
    );
    syncAllUi();
  });

  document.getElementById('sky-gift-btn')?.addEventListener('click', () => {
    const { claimed } = claimVortexAetherGift();
    if (!claimed) return;
    gameStore.addBagItem('full_restore', 1);
    sfx.catchSuccess();
    triggerDigiWave('digi-skywind', 'TEMPEST GIFT RECEIVED!', '#fde047');
    setDialogue(
      'VORTEXDRAMON X',
      'Our Sovereign bond soars above the clouds! Accept +1 Aether Shard & +1 Full Restore for Zephyr Highlands.',
      'vortexdramon_x'
    );
    syncAllUi();
  });

  root.querySelectorAll<HTMLButtonElement>('[data-sky-song]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const parsed = Number(btn.getAttribute('data-sky-song') || '1');
      if (parsed === 4) {
        const st = loadSkywindState();
        const r = getSkywindArchonRank(st);
        if (!st.harpHarmonized && r.tier < 2) return;
      }
      songTier = parsed === 4 ? 4 : parsed === 3 ? 3 : parsed === 2 ? 2 : 1;
      harpLiveProgress = `0/${HARP_SONGS[songTier].notes}`;
      sfx.select();
      syncAllUi();
    });
  });

  document.getElementById('sky-harp-start-btn')?.addEventListener('click', startHarpSong);
  document.getElementById('sky-harp-preview-btn')?.addEventListener('click', previewHarpSong);
  harpCanvasEl?.addEventListener('click', (ev) => {
    const rect = harpCanvasEl.getBoundingClientRect();
    if (!rect.height) return;
    const canvasY = ((ev.clientY - rect.top) / rect.height) * harpCanvasEl.height;
    doPluckString(getHarpLaneAtCanvasY(canvasY));
  });
  root.querySelectorAll<HTMLButtonElement>('[data-sky-string]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lane = Number(btn.getAttribute('data-sky-string') || '0');
      if (lane >= 0 && lane <= 3) doPluckString(lane as 0 | 1 | 2 | 3);
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-sky-dossier-challenge]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const gid = btn.getAttribute('data-sky-dossier-challenge') as SkywindBossId | null;
      if (!gid) return;
      selectedChallenge = gid;
      startBossBattle(gid);
    });
  });
  root.querySelectorAll<HTMLButtonElement>('[data-sky-dossier-tip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const gid = btn.getAttribute('data-sky-dossier-tip') as SkywindBossId | null;
      if (!gid) return;
      sfx.select();
      setDialogue(BOSS_SPECS[gid].name, GUARDIAN_TACTICAL_TIPS[gid], gid);
    });
  });

  document.getElementById('sky-draw-oracle-btn')?.addEventListener('click', () => {
    const { oracle, alreadyDrawn } = drawSkywindOracle();
    if (!alreadyDrawn) {
      gameStore.addMoney(80);
      gameStore.addBp(2);
      gameStore.addBagItem('heart_scale', 1);
      sfx.heal();
      triggerDigiWave('digi-skywind', oracle.title, '#38bdf8');
      setDialogue(
        'JESMON X',
        `Cloud-Oracle revealed: ${oracle.title}! Active buff: ${oracle.buffLabel}, plus +₽80, +2 BP & +1 Heart Scale!`,
        'jesmon_x'
      );
    } else {
      sfx.select();
      setDialogue(
        'JESMON X',
        `Today's Cloud-Oracle (${oracle.title}) already blesses your party: ${oracle.buffLabel}.`,
        'jesmon_x'
      );
    }
    syncAllUi();
  });

  const vowForm = document.getElementById('sky-vow-form') as HTMLFormElement | null;
  vowForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('sky-vow-input') as HTMLInputElement | null;
    if (!input || !input.value.trim()) return;
    addSkywindVowInscription(input.value);
    input.value = '';
    sfx.confirm();
    triggerDigiWave('digi-skywind', 'PALADIN VOW INSCRIBED!', '#fde047');
    setDialogue('VORTEXDRAMON X', 'Your Paladin vow now gleams upon Skywind’s Ivory Stele.', 'vortexdramon_x');
    syncAllUi();
  });

  document.getElementById('sky-claim-stamp-btn')?.addEventListener('click', () => {
    const { claimed } = claimSkywindDailyStamp();
    if (!claimed) return;
    gameStore.addMoney(300);
    gameStore.addBp(8);
    sfx.catchSuccess();
    triggerDigiWave('digi-skywind', 'DAILY 3/3 STAMP COMPLETE!', '#fde047');
    setDialogue(
      'JUPITERMON WM',
      'Exemplary Skywind Archon duty! Claimed +₽300, +8 BP & +2 Aether Shards!',
      'jupitermon_wm'
    );
    syncAllUi();
  });

  const exitBtn = document.getElementById('sky-exit-btn') as HTMLAnchorElement | null;
  exitBtn?.addEventListener('click', () => {
    sessionStorage.setItem('digimon:respawn', '78,34,down');
  });

  root.querySelectorAll<HTMLButtonElement>('[data-sky-walk]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const propId = btn.getAttribute('data-sky-walk');
      if (!propId) return;
      document.querySelector<HTMLButtonElement>(`.town-label[data-id="${propId}"]`)?.click();
      setHighlightedSkywindStation(propId);
      const copy = STATION_SPEAKER_COPY[propId];
      if (copy) {
        setDialogue(copy.speaker, copy.line, copy.digiId);
        if (copy.tab) selectTab(copy.tab);
      }
    });
  });

  const onPropInteract = (e: Event) => {
    const ce = e as CustomEvent<{ id?: string; tabTarget?: SkywindTabId }>;
    const propId = ce.detail?.id;
    if (!propId) return;
    setHighlightedSkywindStation(propId);
    const copy = STATION_SPEAKER_COPY[propId];
    if (copy) {
      setDialogue(copy.speaker, copy.line, copy.digiId);
    }
    if (
      ce.detail?.tabTarget &&
      (['sanctuary', 'harp', 'oracle', 'relics', 'license'] as string[]).includes(ce.detail.tabTarget)
    ) {
      selectTab(ce.detail.tabTarget);
    }
  };

  const onSelectTabEvent = (e: Event) => {
    const ce = e as CustomEvent<{ tab?: SkywindTabId }>;
    if (
      ce.detail?.tab &&
      (['sanctuary', 'harp', 'oracle', 'relics', 'license'] as string[]).includes(ce.detail.tab)
    ) {
      selectTab(ce.detail.tab);
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!document.getElementById('skywind-root')) return;
    if (
      document.activeElement instanceof HTMLInputElement ||
      document.activeElement instanceof HTMLTextAreaElement ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey
    ) {
      return;
    }
    if (activeTab === 'harp') {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        startHarpSong();
        return;
      }
      const keyLower = e.key.toLowerCase();
      const asdfMap: Record<string, 0 | 1 | 2 | 3> = { '1': 0, a: 0, '2': 1, s: 1, '3': 2, d: 2, '4': 3, f: 3 };
      if (keyLower in asdfMap) {
        e.preventDefault();
        doPluckString(asdfMap[keyLower]);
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
        const keyLower = e.key.toLowerCase();
        if (e.key === '1') performCombatAction('strike');
        else if (e.key === '2') performCombatAction('break');
        else if (e.key === '3') performCombatAction('guard');
        else if (e.key === '4' && battle.pBurst >= 100) performCombatAction('burst');
        else if (keyLower === 'e' && battle.elixirs > 0 && battle.pHp < battle.pMaxHp) performCombatAction('elixir');
        else if (keyLower === 'w') shiftWindManually();
      }
    }
  };

  window.addEventListener('digi:skywind-updated', syncAllUi);
  window.addEventListener('digi:citadel-seals-updated', syncAllUi);
  window.addEventListener('town:digi-prop-interact', onPropInteract);
  window.addEventListener('town:digi-select-tab', onSelectTabEvent);
  window.addEventListener('keydown', onKeyDown);

  selectTab('sanctuary');
  root.querySelectorAll<HTMLCanvasElement>('[data-sky-fighter-portrait]').forEach((cv) => {
    const fid = cv.getAttribute('data-sky-fighter-portrait');
    if (fid) drawDigimonPortrait(cv, fid);
  });
  root.querySelectorAll<HTMLCanvasElement>('[data-sky-dossier-portrait]').forEach((cv) => {
    const gid = cv.getAttribute('data-sky-dossier-portrait');
    if (gid) drawDigimonPortrait(cv, gid);
  });
  setDialogue(
    'VORTEXDRAMON X',
    'Welcome inside Skywind Aether Citadel! Harmonize the Aeolian Wind-Harp, consult the Cloud-Oracle, and conquer all 3 Palace Guardians to awaken the Skywind Seal!',
    'vortexdramon_x'
  );
  syncAllUi();

  return () => {
    clearPreviewTimers();
    if (bossActionTimer !== null) {
      window.clearTimeout(bossActionTimer);
      bossActionTimer = null;
    }
    battleCtrl?.destroy();
    harpCtrl?.destroy();
    window.removeEventListener('digi:skywind-updated', syncAllUi);
    window.removeEventListener('digi:citadel-seals-updated', syncAllUi);
    window.removeEventListener('town:digi-prop-interact', onPropInteract);
    window.removeEventListener('town:digi-select-tab', onSelectTabEvent);
    window.removeEventListener('keydown', onKeyDown);
  };
}
