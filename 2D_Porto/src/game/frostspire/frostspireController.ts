import { sfx } from '../sfx';
import { gameStore, type GameState } from '../store';
import { renderPokemonItemIcon } from '../pokemonItemIcons';
import { isCitadelSealUnlocked, type DigiCitadelSealId } from '../../engine/digi/digiCitadelSeals';
import { setHighlightedFrostspireStation } from '../../engine/digi/frostspireScene';
import { triggerDigiWave } from '../../engine/digi/digiSceneBase';
import { getDigimonById } from '../../engine/digimonCatalog';
import { getDigimonSpritesSync, requestDigimonSprites } from '../../engine/digiSpriteLoader';
import {
  addFrostspireRuneWish,
  claimFrostspireDailyStamp,
  claimGraceNovaAuroraGift,
  dispatchFrostspireExpedition,
  drawFrostspireDivination,
  forgeFrostspireCharm,
  FROSTSPIRE_AURORA_PHASES,
  FROSTSPIRE_DAILY_EXPEDITION_LIMIT,
  FROSTSPIRE_DAILY_ORGAN_LIMIT,
  FROSTSPIRE_EXPEDITIONS,
  FROSTSPIRE_PILGRIMAGE_CITADELS,
  FROSTSPIRE_RELIC_CHARMS,
  FROSTSPIRE_SHOP_ITEMS,
  getFrostspireConvergenceCount,
  getFrostspireSentinelRank,
  loadFrostspireState,
  offerFrostspireCrystal,
  recordFrostspireBossWin,
  recordFrostspireCitadelWarp,
  recordFrostspireOrganWin,
  type FrostspireAuroraPhase,
  type FrostspireBossId,
  type FrostspireCharmId,
  type FrostspireExpeditionId,
  type FrostspireOrganTier,
  type FrostspireSanctuaryState,
} from '../../engine/digi/frostspireState';
import { createFrostspireBattleCanvas } from './frostspireBattleCanvas';
import { createFrostspireChimeCanvas } from './frostspireChimeCanvas';

type FrostspireTabId = 'sanctuary' | 'organ' | 'aurora' | 'relics' | 'license';
type ChallengeMode = FrostspireBossId | 'gauntlet';

interface BossSpec {
  id: FrostspireBossId;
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

const BOSS_SPECS: Record<FrostspireBossId, BossSpec> = {
  fenriloogamon_tm: {
    id: 'fenriloogamon_tm',
    kicker: 'VS FREEZELAND FROST FANG · WAVE 1',
    name: 'FENRILOOGAMON TM',
    hp: 190,
    atk: 26,
    move: 'Glacier Fang Sever',
    ult: 'Takemikazuchi Cryo-Nova',
    weaknesses: ['fire', 'fighting', 'electric'],
    rewardMoney: 120,
    rewardBp: 4,
  },
  gaspiritamon: {
    id: 'gaspiritamon',
    kicker: 'VS POLAR BASTION WARDEN · WAVE 2',
    name: 'GASPIRITAMON',
    hp: 230,
    atk: 31,
    move: 'Runic Mjolnir Slam',
    ult: 'Permafrost Bastion Quake',
    weaknesses: ['fire', 'steel', 'dragon'],
    rewardMoney: 150,
    rewardBp: 5,
  },
  gracenovamon: {
    id: 'gracenovamon',
    kicker: 'VS AURORA SOVEREIGN · FINAL TRIAL',
    name: 'GRACENOVAMON',
    hp: 270,
    atk: 36,
    move: 'Calydonitus Freeze Ray',
    ult: 'Dissolution of Solstice',
    weaknesses: ['dark', 'fire', 'rock'],
    rewardMoney: 225,
    rewardBp: 8,
  },
};

const CHAMPION_STATS: Record<
  string,
  { name: string; hp: number; atk: number; move: string; tag: string; elements: readonly string[] }
> = {
  omnimon: {
    name: 'Omnimon',
    hp: 230,
    atk: 44,
    move: 'Transcendent Sword',
    tag: 'LV.75 ROYAL',
    elements: ['steel', 'fire', 'ice'],
  },
  wargreymon: {
    name: 'WarGreymon',
    hp: 215,
    atk: 46,
    move: 'Terra Force',
    tag: 'LV.72 FLAME',
    elements: ['fire', 'dragon'],
  },
  gallantmon: {
    name: 'Gallantmon',
    hp: 225,
    atk: 43,
    move: 'Lightning Joust',
    tag: 'LV.73 LANCE',
    elements: ['fighting', 'steel', 'dragon'],
  },
  jesmon_x: {
    name: 'Jesmon X',
    hp: 210,
    atk: 48,
    move: 'OS Generics',
    tag: 'LV.76 KNIGHT',
    elements: ['steel', 'fighting', 'electric'],
  },
  amaterasumon: {
    name: 'Amaterasumon',
    hp: 235,
    atk: 45,
    move: 'Dawn Radiance',
    tag: 'LV.76 SOLAR',
    elements: ['fire', 'electric', 'psychic'],
  },
  vortexdramon_x: {
    name: 'Vortexdramon X',
    hp: 220,
    atk: 46,
    move: 'Tempest Vortex',
    tag: 'LV.75 WIND',
    elements: ['dragon', 'flying', 'electric'],
  },
  fenriloogamon_tm: {
    name: 'Fenriloogamon TM',
    hp: 235,
    atk: 49,
    move: 'Glacier Fang Sever',
    tag: 'LV.77 FANG',
    elements: ['dark', 'electric', 'ice'],
  },
  gracenovamon: {
    name: 'GraceNovamon',
    hp: 255,
    atk: 51,
    move: 'Dissolution of Solstice',
    tag: 'LV.80 NOVA',
    elements: ['dark', 'fire', 'rock'],
  },
};

const GUARDIAN_TACTICAL_TIPS: Record<FrostspireBossId, string> = {
  fenriloogamon_tm:
    'TACTICAL TIP — FENRILOOGAMON TM: Weak to FIRE, FIGHTING & ELECTRIC (WarGreymon, Jesmon X, Vortexdramon X deal 2× WEAK bonus!). In Phase 2 (<=50% HP), it triggers Polar Blizzard (+25% Break/Counter) — break its charged Ult with [2] Cryo Break!',
  gaspiritamon:
    'TACTICAL TIP — GASPIRITAMON: Weak to FIRE, STEEL & DRAGON (Omnimon, Gallantmon, WarGreymon shine!). Heavy hammer Ults hit hard during Blizzard, so brace [3] Glacier Guard or shift to Permafrost Calm (-20% DMG) right before Ult turns!',
  gracenovamon:
    'TACTICAL TIP — GRACENOVAMON: Weak to DARK, FIRE & ROCK (WarGreymon & Amaterasumon excel!). At <=50% HP, Twin-Star Solstice ignites (+20% ATK for both sides). Stack +20% Organ ATK, +15% Rose Prism Charm & 100% Aurora Burst to finish cleanly!',
};

function getMatchedWeakness(fighterId: string, bossId: FrostspireBossId): string | null {
  const champ = CHAMPION_STATS[fighterId];
  const boss = BOSS_SPECS[bossId];
  if (!champ || !boss) return null;
  for (const el of champ.elements) {
    if (boss.weaknesses.includes(el)) return el;
  }
  return null;
}

function isFighterUnlocked(id: string, state: FrostspireSanctuaryState, sealAwakened: boolean): boolean {
  if (id === 'fenriloogamon_tm') return state.bossDefeated.fenriloogamon_tm;
  if (id === 'gracenovamon') return sealAwakened;
  return true;
}

const STATION_SPEAKER_COPY: Record<
  string,
  { digiId: string; speaker: string; line: string; tab?: FrostspireTabId }
> = {
  gracenovamon: {
    digiId: 'gracenovamon',
    speaker: 'GRACENOVAMON',
    line: 'Beneath the Rose Window, harmonize the 5 Aurora Organ Crystals and defeat all 3 Cathedral Guardians to awaken the Frostspire Seal!',
    tab: 'sanctuary',
  },
  'rose-window-altar': {
    digiId: 'gracenovamon',
    speaker: 'AURORA ROSE ALTAR',
    line: 'Ancient Gothic stained-glass altar linking Freezeland’s Frostspire Citadel directly to the frozen offshore Corner Islet!',
    tab: 'sanctuary',
  },
  fenriloogamon_tm: {
    digiId: 'fenriloogamon_tm',
    speaker: 'FENRILOOGAMON TM',
    line: 'Well met, Tamer! Harmonize the 5 Glacier Crystals, draw your daily Polar Star-Compass fortune, or spar with me in Wave 1!',
    tab: 'organ',
  },
  gaspiritamon: {
    digiId: 'gaspiritamon',
    speaker: 'GASPIRITAMON',
    line: 'Raise your Glacier Guard high and shatter charged Ult strikes with Cryo Break! No blizzard breaks an iron stance.',
    tab: 'sanctuary',
  },
  'aurora-compass-altar': {
    digiId: 'gracenovamon',
    speaker: 'AURORA STAR-COMPASS',
    line: 'A cosmic prism aligned to Freezeland’s zenith. Gather Frost Shards from Boss Trials and the Organ to forge Relic Charms!',
    tab: 'relics',
  },
  'aurora-rune-wall': {
    digiId: 'fenriloogamon_tm',
    speaker: 'AURORA RUNE WALL',
    line: 'Consult the Star-Compass for a daily combat buff, or carve your vow onto Frostspire’s glowing crystal rune wall.',
    tab: 'aurora',
  },
  'glacier-spring': {
    digiId: 'fenriloogamon_tm',
    speaker: 'GLACIER THERMAL SPRING',
    line: 'Geothermal azure pools ripple beneath frosted stone—restoring 100% Party HP and refilling Glacier Elixirs!',
    tab: 'sanctuary',
  },
  'aurora-organ-rack': {
    digiId: 'fenriloogamon_tm',
    speaker: '5-CRYSTAL AURORA ORGAN',
    line: 'Echo all 5 Cathedral Tuning Crystals in sequence to unlock permanent +20% Aurora Resonance ATK inside the Boss Arena!',
    tab: 'organ',
  },
  'frostspire-chronicle': {
    digiId: 'gaspiritamon',
    speaker: 'POLAR SENTINEL CHRONICLE',
    line: 'Track your Sentinel Rank, unlock 25% Provisioner discounts, finish Daily 3/3 Stamps, and inspect the 4 Citadel Seals!',
    tab: 'license',
  },
};

const PIPE_FREQS = [293.66, 349.23, 440.0, 523.25, 587.33];

let organAudioCtx: AudioContext | null = null;
function playOrganPipeNote(freq: number, isFever = false): void {
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) {
      sfx.blip();
      return;
    }
    if (!organAudioCtx) organAudioCtx = new Ctor();
    if (organAudioCtx.state === 'suspended') void organAudioCtx.resume();
    const now = organAudioCtx.currentTime;

    const filter = organAudioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isFever ? 1950 : 1450, now);

    const oscRoot = organAudioCtx.createOscillator();
    oscRoot.type = 'sawtooth';
    oscRoot.frequency.setValueAtTime(freq, now);

    const oscOctave = organAudioCtx.createOscillator();
    oscOctave.type = 'triangle';
    oscOctave.frequency.setValueAtTime(freq * 2, now);

    const octaveGain = organAudioCtx.createGain();
    octaveGain.gain.setValueAtTime(isFever ? 0.42 : 0.32, now);

    const master = organAudioCtx.createGain();
    master.gain.setValueAtTime(0.002, now);
    master.gain.linearRampToValueAtTime(0.085, now + 0.025);
    master.gain.exponentialRampToValueAtTime(0.0008, now + 0.44);

    oscRoot.connect(filter);
    oscOctave.connect(octaveGain);
    octaveGain.connect(filter);
    filter.connect(master);
    master.connect(organAudioCtx.destination);

    if (isFever) {
      const oscFifth = organAudioCtx.createOscillator();
      oscFifth.type = 'sine';
      oscFifth.frequency.setValueAtTime(freq * 1.498, now);
      const fifthGain = organAudioCtx.createGain();
      fifthGain.gain.setValueAtTime(0.24, now);
      oscFifth.connect(fifthGain);
      fifthGain.connect(filter);
      oscFifth.start(now);
      oscFifth.stop(now + 0.46);
    }

    oscRoot.start(now);
    oscOctave.start(now);
    oscRoot.stop(now + 0.46);
    oscOctave.stop(now + 0.46);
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
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(4, 4, canvas.width - 8, canvas.height - 8);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((entry?.name || digiId).slice(0, 2).toUpperCase(), canvas.width / 2, canvas.height / 2);
}

export function initFrostspirePage(): (() => void) | null {
  const root = document.getElementById('frostspire-root');
  if (!root) return null;

  hydrateIcons(root);

  const tabBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-frz-tab]'));
  const panes = Array.from(root.querySelectorAll<HTMLElement>('[data-frz-pane]'));

  const battleCanvasEl = document.getElementById('frz-battle-canvas') as HTMLCanvasElement | null;
  const chimeCanvasEl = document.getElementById('frz-chime-canvas') as HTMLCanvasElement | null;
  const battleCtrl = battleCanvasEl ? createFrostspireBattleCanvas(battleCanvasEl) : null;
  const chimeCtrl = chimeCanvasEl ? createFrostspireChimeCanvas(chimeCanvasEl) : null;

  let activeTab: FrostspireTabId = 'sanctuary';
  let selectedFighterId = 'omnimon';
  let selectedChallenge: ChallengeMode = 'gracenovamon';
  let activeSpeakerId = 'gracenovamon';

  let battleSpeedFast = false;

  const battle = {
    active: false,
    gauntlet: false,
    waves: ['gracenovamon'] as FrostspireBossId[],
    waveIdx: 0,
    turn: 1,
    pHp: 230,
    pMaxHp: 230,
    pBurst: 0,
    elixirs: 2,
    bHp: 270,
    bMaxHp: 270,
    bCharging: false,
    bPhase: 1 as 1 | 2,
    auroraPhase: 'aurora' as FrostspireAuroraPhase,
    phaseShiftCooldown: 0,
    swappedThisWave: false,
    busy: false,
  };

  let organTierNotes: FrostspireOrganTier = 3;
  let organLiveScore = 0;
  let organLiveCombo = 0;
  let organLiveAcc = '--%';
  let organLiveFever = false;
  let organHymnRunning = false;

  const setDialogue = (speaker: string, line: string, digiId = activeSpeakerId) => {
    activeSpeakerId = digiId;
    const spEl = document.getElementById('frz-dialogue-speaker');
    const txEl = document.getElementById('frz-dialogue-text');
    const port = document.getElementById('frz-speaker-portrait') as HTMLCanvasElement | null;
    if (spEl) spEl.textContent = `${speaker}: `;
    if (txEl) txEl.textContent = line;
    drawDigimonPortrait(port, digiId);
  };

  const selectTab = (tab: FrostspireTabId) => {
    activeTab = tab;
    for (const b of tabBtns) {
      const on = b.getAttribute('data-frz-tab') === tab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    }
    for (const p of panes) {
      p.hidden = p.getAttribute('data-frz-pane') !== tab;
    }
    battleCtrl?.setActive(tab === 'sanctuary');
    chimeCtrl?.setActive(tab === 'organ');
  };

  const appendLog = (msg: string) => {
    const log = document.getElementById('frz-battle-log');
    if (!log) return;
    const row = document.createElement('div');
    row.textContent = msg;
    log.prepend(row);
    while (log.children.length > 8) {
      log.lastElementChild?.remove();
    }
  };

  const renderChallengeBanner = () => {
    const focusBoss: FrostspireBossId = battle.active
      ? battle.waves[battle.waveIdx]
      : selectedChallenge === 'gauntlet'
        ? 'gracenovamon'
        : selectedChallenge;
    const spec = BOSS_SPECS[focusBoss];

    const kickerEl = document.getElementById('frz-vs-kicker');
    const nameEl = document.getElementById('frz-vs-name');
    const weakEl = document.getElementById('frz-vs-weak');
    const portEl = document.getElementById('frz-vs-boss-portrait') as HTMLCanvasElement | null;

    if (kickerEl) {
      kickerEl.textContent =
        selectedChallenge === 'gauntlet' ? 'VS FROSTSPIRE GUARDIANS · 3-WAVE POLAR GAUNTLET' : spec.kicker;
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

    const matchPill = document.getElementById('frz-weak-match-pill');
    const matchedEl = getMatchedWeakness(selectedFighterId, spec.id);
    if (matchPill) {
      matchPill.hidden = !matchedEl;
      if (matchedEl) matchPill.textContent = `2× WEAK: ${matchedEl.toUpperCase()}`;
    }

    const state = loadFrostspireState();
    root.querySelectorAll<HTMLButtonElement>('[data-frz-challenge]').forEach((btn) => {
      const ch = btn.getAttribute('data-frz-challenge');
      btn.classList.toggle('is-active', ch === selectedChallenge);
      const baseLabel =
        ch === 'fenriloogamon_tm'
          ? 'W1 FENRIR'
          : ch === 'gaspiritamon'
            ? 'W2 GASPIRIT'
            : ch === 'gracenovamon'
              ? 'GRACENOVA'
              : '3-WAVE ★';
      if (ch && ch !== 'gauntlet' && (ch === 'fenriloogamon_tm' || ch === 'gaspiritamon' || ch === 'gracenovamon')) {
        const best = state.bossBestTurns[ch];
        btn.textContent = best ? `${baseLabel} · ✓${best}T` : baseLabel;
      } else {
        btn.textContent = baseLabel;
      }
    });
  };

  const syncBattleBars = () => {
    const focusBoss: FrostspireBossId = battle.active
      ? battle.waves[battle.waveIdx]
      : selectedChallenge === 'gauntlet'
        ? 'fenriloogamon_tm'
        : selectedChallenge;
    const bossSpec = BOSS_SPECS[focusBoss];
    const fighterSpec = CHAMPION_STATS[selectedFighterId] || CHAMPION_STATS.omnimon;
    const state = loadFrostspireState();
    const convMul = getFrostspireConvergenceCount() >= 4 ? 1.25 : 1.0;
    const today = new Date().toISOString().slice(0, 10);
    const activeDiv = state.divination?.date === today ? state.divination : null;
    const previewMaxHp =
      Math.round(fighterSpec.hp * convMul * (activeDiv?.buffKey === 'hp' ? 1.2 : 1.0)) +
      (state.ownedCharms.gaspirit_aegis ? 35 : 0);

    battleCtrl?.setCombatants(selectedFighterId, bossSpec.id, isCitadelSealUnlocked('frost-citadel'));
    battleCtrl?.setAuroraPhase(battle.auroraPhase);
    battleCtrl?.setBossPhase(battle.bPhase);
    battleCtrl?.setBossCharging(battle.active && battle.bCharging);
    battleCtrl?.setBattleActive(battle.active);

    const vpEl = document.getElementById('frz-battle-viewport');
    if (vpEl) vpEl.classList.toggle('is-clickable', !battle.active);

    const phaseSpec = FROSTSPIRE_AURORA_PHASES.find((p) => p.id === battle.auroraPhase) || FROSTSPIRE_AURORA_PHASES[0];
    const phaseBadge = document.getElementById('frz-aurora-phase-badge');
    const phaseNote = document.getElementById('frz-aurora-phase-note');
    const shiftBtn = document.getElementById('frz-shift-phase-btn') as HTMLButtonElement | null;
    const speedBtn = document.getElementById('frz-speed-btn') as HTMLButtonElement | null;
    if (phaseBadge) {
      phaseBadge.textContent = phaseSpec.label;
      phaseBadge.style.borderColor = phaseSpec.color;
      phaseBadge.style.background = phaseSpec.bgTint;
    }
    if (phaseNote) phaseNote.textContent = phaseSpec.effectNote;
    if (shiftBtn) {
      shiftBtn.disabled = !battle.active || battle.busy || battle.phaseShiftCooldown > 0;
      shiftBtn.textContent =
        battle.phaseShiftCooldown > 0 ? `SHIFT (${battle.phaseShiftCooldown}T)` : 'SHIFT [Q]';
    }
    if (speedBtn) {
      speedBtn.textContent = battleSpeedFast ? '2× SPD' : '1× SPD';
      speedBtn.classList.toggle('is-active', battleSpeedFast);
    }

    const sigMoveName = document.getElementById('frz-move-sig-name');
    if (sigMoveName) sigMoveName.textContent = fighterSpec.move.toUpperCase();

    const pMax = battle.active ? battle.pMaxHp : previewMaxHp;
    const pCur = battle.active ? battle.pHp : previewMaxHp;
    const bMax = battle.active ? battle.bMaxHp : bossSpec.hp;
    const bCur = battle.active ? battle.bHp : bossSpec.hp;

    const pPct = Math.max(0, Math.round((pCur / Math.max(1, pMax)) * 100));
    const bPct = Math.max(0, Math.round((bCur / Math.max(1, bMax)) * 100));

    const pName = document.getElementById('frz-p-name');
    const pHpText = document.getElementById('frz-p-hp-text');
    const pHpBar = document.getElementById('frz-p-hp-bar');
    const pBurstText = document.getElementById('frz-p-burst-text');
    const pBurstBar = document.getElementById('frz-p-burst-bar');

    const bossPlate = document.getElementById('frz-boss-plate');
    const bName = document.getElementById('frz-b-name');
    const bHpText = document.getElementById('frz-b-hp-text');
    const bHpBar = document.getElementById('frz-b-hp-bar');
    const bStatusText = document.getElementById('frz-b-status-text');
    const bChargeBar = document.getElementById('frz-b-charge-bar');
    const turnPill = document.getElementById('frz-turn-pill');
    const elixirSpan = document.getElementById('frz-elixir-count');

    if (pName) pName.textContent = fighterSpec.name.toUpperCase();
    if (pHpText) pHpText.textContent = `${pCur}/${pMax}`;
    if (pHpBar) {
      pHpBar.style.width = `${pPct}%`;
      pHpBar.style.background = pPct > 45 ? '#22c55e' : pPct > 20 ? '#eab308' : '#ef4444';
    }
    if (pBurstText) pBurstText.textContent = `${battle.pBurst}%`;
    if (pBurstBar) pBurstBar.style.width = `${battle.pBurst}%`;

    if (bossPlate) bossPlate.classList.toggle('is-phase2', battle.active && battle.bPhase === 2);
    if (bName) bName.textContent = bossSpec.name;
    if (bHpText) bHpText.textContent = `${bCur}/${bMax}`;
    if (bHpBar) bHpBar.style.width = `${bPct}%`;
    if (bStatusText) {
      const wavePart = `WAVE ${battle.waveIdx + 1}/${battle.waves.length}`;
      bStatusText.textContent = !battle.active
        ? 'READY'
        : battle.bCharging
          ? battle.bPhase === 2
            ? 'P2 CHARGING ULT!'
            : 'CHARGING ULT!'
          : battle.bPhase === 2
            ? `P2 OVERDRIVE · ${wavePart}`
            : wavePart;
    }
    if (bChargeBar) bChargeBar.style.width = battle.bCharging ? '100%' : battle.bPhase === 2 ? '55%' : '20%';
    if (turnPill) turnPill.textContent = battle.active ? `TURN ${battle.turn}` : 'READY';
    if (elixirSpan) elixirSpan.textContent = String(battle.elixirs);

    const startBtn = document.getElementById('frz-battle-start-btn') as HTMLButtonElement | null;
    if (startBtn) {
      startBtn.textContent = battle.active ? 'RESTART CATHEDRAL TRIAL' : 'CHALLENGE CATHEDRAL TRIAL';
    }

    const canAct = battle.active && !battle.busy;
    const setDisabled = (id: string, off: boolean) => {
      const btn = document.getElementById(id) as HTMLButtonElement | null;
      if (btn) btn.disabled = off;
    };
    setDisabled('frz-act-strike', !canAct);
    setDisabled('frz-act-break', !canAct);
    setDisabled('frz-act-guard', !canAct);
    setDisabled('frz-act-burst', !canAct || battle.pBurst < 100);
    setDisabled('frz-act-elixir', !canAct || battle.elixirs <= 0 || battle.pHp >= battle.pMaxHp);
  };

  const renderRuneBoard = () => {
    const list = document.getElementById('frz-rune-list');
    if (!list) return;
    const state = loadFrostspireState();
    list.innerHTML = '';
    for (const w of state.runeWishes) {
      const card = document.createElement('div');
      card.className = 'frz-rune-plaque';
      const txt = document.createElement('div');
      txt.className = 'frz-rune-text';
      txt.textContent = w.text;
      const meta = document.createElement('div');
      meta.className = 'frz-rune-date';
      meta.textContent = w.date;
      card.appendChild(txt);
      card.appendChild(meta);
      list.appendChild(card);
    }
  };

  const renderShopAndForge = (
    discountPct: number,
    frostShards: number,
    ownedCharms: Record<FrostspireCharmId, boolean>
  ) => {
    const shopList = document.getElementById('frz-shop-list');
    const walletMoney = gameStore.getState().pokedollars;
    const discountPill = document.getElementById('frz-discount-pill');
    if (discountPill) discountPill.textContent = `${discountPct}% SENTINEL DISCOUNT`;

    if (shopList) {
      shopList.innerHTML = '';
      for (const item of FROSTSPIRE_SHOP_ITEMS) {
        const finalPrice = Math.max(10, Math.round(item.price * (1 - discountPct / 100)));
        const row = document.createElement('div');
        row.className = 'frz-shop-row';

        const iconBox = document.createElement('span');
        iconBox.className = 'pkm-item-icon-box';
        const cv = document.createElement('canvas');
        cv.width = 24;
        cv.height = 24;
        cv.style.cssText = 'width:22px;height:22px;image-rendering:pixelated;';
        renderPokemonItemIcon(cv, item.iconKey);
        iconBox.appendChild(cv);

        const info = document.createElement('div');
        info.className = 'frz-shop-info';
        const nm = document.createElement('div');
        nm.className = 'frz-shop-name';
        nm.textContent = item.name;
        const ds = document.createElement('div');
        ds.className = 'frz-mono-note';
        ds.style.color = '#475569';
        ds.textContent = item.desc;
        info.appendChild(nm);
        info.appendChild(ds);

        const bagQty = gameStore.getState().bag[item.bagKey] ?? 0;

        const actions = document.createElement('div');
        actions.className = 'frz-shop-actions';

        const bagPill = document.createElement('span');
        bagPill.className = 'frz-bag-pill';
        bagPill.textContent = `BAG ×${bagQty}`;
        actions.appendChild(bagPill);

        if (discountPct > 0 && finalPrice < item.price) {
          const delEl = document.createElement('span');
          delEl.className = 'frz-price-del';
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
            'GLACIER PROVISIONER',
            `Purchased ${item.name} for ₽${finalPrice}! Packed safely in your Bag.`,
            'gaspiritamon'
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

    const shardPill = document.getElementById('frz-shards-pill');
    if (shardPill) shardPill.textContent = `${frostShards} FROST SHARDS`;

    const forgeList = document.getElementById('frz-forge-list');
    if (forgeList) {
      forgeList.innerHTML = '';
      for (const ch of FROSTSPIRE_RELIC_CHARMS) {
        const owned = ownedCharms[ch.id];
        const row = document.createElement('div');
        row.className = `frz-shop-row ${owned ? 'is-owned' : ''}`;

        const iconBox = document.createElement('span');
        iconBox.className = 'pkm-item-icon-box';
        const cv = document.createElement('canvas');
        cv.width = 24;
        cv.height = 24;
        cv.style.cssText = 'width:22px;height:22px;image-rendering:pixelated;';
        renderPokemonItemIcon(cv, ch.iconKey);
        iconBox.appendChild(cv);

        const info = document.createElement('div');
        info.className = 'frz-shop-info';
        const nm = document.createElement('div');
        nm.className = 'frz-shop-name';
        nm.textContent = `${ch.name} · ${ch.effectLabel}`;
        const ds = document.createElement('div');
        ds.className = 'frz-mono-note';
        ds.style.color = '#475569';
        ds.textContent = ch.desc;
        info.appendChild(nm);
        info.appendChild(ds);

        if (owned) {
          const badge = document.createElement('span');
          badge.className = 'frz-forged-badge';
          badge.textContent = 'FORGED · ACTIVE';
          row.appendChild(iconBox);
          row.appendChild(info);
          row.appendChild(badge);
        } else {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'pkm-btn pkm-btn--sm pkm-btn--red';
          btn.disabled = frostShards < ch.costShards;
          btn.textContent = `FORGE (${ch.costShards} SHARDS)`;
          btn.addEventListener('click', () => {
            const res = forgeFrostspireCharm(ch.id);
            if (!res.ok) return;
            sfx.catchSuccess();
            triggerDigiWave('digi-frostspire', `${ch.name}!`, '#38bdf8');
            setDialogue(
              'GRACENOVAMON',
              `Forged ${ch.name}! Its permanent aurora blessing (${ch.effectLabel}) now strengthens every Boss Trial!`,
              'gracenovamon'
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

  const renderPilgrimageGrid = () => {
    const grid = document.getElementById('frz-pilgrimage-grid');
    if (!grid) return;
    loadFrostspireState();
    grid.innerHTML = '';

    const badge = document.getElementById('frz-pilgrim-badge');
    const sealedCount = FROSTSPIRE_PILGRIMAGE_CITADELS.filter((c) => isCitadelSealUnlocked(c.id)).length;
    if (badge) badge.textContent = `${sealedCount}/4 SEALS AWAKENED`;

    for (const cit of FROSTSPIRE_PILGRIMAGE_CITADELS) {
      const unlocked = isCitadelSealUnlocked(cit.id);
      const card = document.createElement('div');
      card.className = `frz-pilgrim-card ${unlocked ? 'is-unlocked' : ''}`;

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
      warpBtn.className = 'pkm-btn pkm-btn--sm pkm-btn--blue';
      warpBtn.textContent = 'WARP';
      warpBtn.addEventListener('click', () => {
        recordFrostspireCitadelWarp(cit.id);
        sfx.door();
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem('digimon:respawn', `${cit.spawnX},${cit.spawnY},down`);
        }
        window.location.href = '/digimon?from=frostspire';
      });

      card.appendChild(left);
      card.appendChild(warpBtn);
      grid.appendChild(card);
    }
  };

  const syncAllUi = () => {
    const state = loadFrostspireState();
    const gState: GameState = gameStore.getState();
    const sealAwakened = isCitadelSealUnlocked('frost-citadel');
    const convCount = getFrostspireConvergenceCount();
    const rank = getFrostspireSentinelRank(state);
    const defeatedCount = Object.values(state.bossDefeated).filter(Boolean).length;
    const charmCount = Object.values(state.ownedCharms).filter(Boolean).length;
    const today = new Date().toISOString().slice(0, 10);

    // Unlockable Champion Guard Roster
    root.querySelectorAll<HTMLButtonElement>('[data-frz-fighter]').forEach((btn) => {
      const fid = btn.getAttribute('data-frz-fighter') || '';
      const unlocked = isFighterUnlocked(fid, state, sealAwakened);
      btn.classList.toggle('is-locked', !unlocked);
      btn.classList.toggle('is-lead', fid === selectedFighterId);
    });

    // Header Chips + 4-Citadel Seal Pips
    root.querySelectorAll<HTMLElement>('[data-frz-pip]').forEach((pip) => {
      const id = pip.getAttribute('data-frz-pip') as DigiCitadelSealId | null;
      if (id) pip.classList.toggle('is-lit', isCitadelSealUnlocked(id));
    });
    const chipSeal = document.getElementById('frz-chip-seal-val');
    if (chipSeal) chipSeal.textContent = sealAwakened ? 'AWAKENED' : 'SEALED';
    const chipRank = document.getElementById('frz-chip-rank-val');
    if (chipRank) chipRank.textContent = rank.title;
    const chipShards = document.getElementById('frz-chip-shards-val');
    if (chipShards) chipShards.textContent = String(state.frostShards);
    const chipBp = document.getElementById('frz-chip-bp-val');
    if (chipBp) chipBp.textContent = String(gState.bp);
    const chipWallet = document.getElementById('frz-chip-wallet-val');
    if (chipWallet) chipWallet.textContent = `₽${gState.pokedollars}`;

    // Tab 1 LCD & Synergies
    const lcdSeal = document.getElementById('frz-lcd-seal');
    if (lcdSeal) lcdSeal.textContent = sealAwakened ? 'AWAKENED' : 'DORMANT';
    const lcdBond = document.getElementById('frz-lcd-bond');
    if (lcdBond) lcdBond.textContent = `${state.bondHearts}/5`;
    const lcdDiv = document.getElementById('frz-lcd-div');
    if (lcdDiv) {
      lcdDiv.textContent = state.divination?.date === today ? state.divination.title.split('·')[0].trim() : 'READY';
    }
    const lcdWins = document.getElementById('frz-lcd-wins');
    if (lcdWins) lcdWins.textContent = `${defeatedCount}/3 (${state.bossWinsTotal})`;

    const buffNote = document.getElementById('frz-battle-buff-note');
    if (buffNote) {
      const buffs: string[] = [];
      if (state.organHarmonized) buffs.push('+20% Aurora Organ ATK');
      if (state.masterworkOrganCleared) buffs.push('Masterwork (+35% Start Burst)');
      if (state.divination?.date === today) buffs.push(`Compass: ${state.divination.buffLabel}`);
      if (state.ownedCharms.aurora_prism) buffs.push('Rose Prism (+15% ATK)');
      if (state.ownedCharms.fenrir_fang) buffs.push('Fenrir Fang (+15% CRIT/+1 Elixir)');
      if (state.ownedCharms.gaspirit_aegis) buffs.push('Gaspirit Aegis (+35 HP)');
      if (state.bondHearts > 0) buffs.push(`Bond +${state.bondHearts * 3}% ATK`);
      if (convCount >= 4) buffs.push('Grand Convergence (+25% HP/ATK)');
      buffNote.textContent =
        buffs.length > 0
          ? `ACTIVE SYNERGIES: ${buffs.join(' · ')}`
          : 'Harmonize Aurora Organ (+20% ATK), draw Star-Compass Divination, or forge Frost Relic Charms!';
    }

    // GraceNovamon Bond Card
    drawDigimonPortrait(document.getElementById('frz-bond-portrait') as HTMLCanvasElement | null, 'gracenovamon');
    const heartsEl = document.getElementById('frz-bond-hearts');
    if (heartsEl) {
      heartsEl.textContent = '♥'.repeat(state.bondHearts) + '○'.repeat(5 - state.bondHearts);
    }
    const offerBtn = document.getElementById('frz-offer-btn') as HTMLButtonElement | null;
    if (offerBtn) {
      const offered = state.lastOfferingDate === today;
      offerBtn.disabled = offered;
      offerBtn.textContent = offered ? 'CRYSTAL OFFERED TODAY' : 'OFFER AURORA CRYSTAL (+₽150, +3 BP)';
    }
    const giftBtn = document.getElementById('frz-gift-btn') as HTMLButtonElement | null;
    if (giftBtn) {
      const claimedToday = state.auroraGiftClaimedDate === today;
      giftBtn.disabled = state.bondHearts < 3 || claimedToday;
      giftBtn.textContent =
        state.bondHearts < 3
          ? 'SOLSTICE GIFT (NEED LV.3 BOND)'
          : claimedToday
            ? 'SOLSTICE GIFT CLAIMED TODAY'
            : 'CLAIM SOLSTICE GIFT (+1 SHARD, +1 RESTORE)';
    }

    // Tab 2 Organ LCD & Tier 6 Masterwork Lock
    const orgToday = document.getElementById('frz-chime-today');
    if (orgToday) orgToday.textContent = `${state.dailyOrganCount}/${FROSTSPIRE_DAILY_ORGAN_LIMIT}`;
    const orgScoreEl = document.getElementById('frz-chime-score');
    if (orgScoreEl) orgScoreEl.textContent = String(organLiveScore);
    const orgStreakEl = document.getElementById('frz-chime-streak');
    if (orgStreakEl) orgStreakEl.textContent = `${organLiveCombo}x${organLiveFever ? ' ★' : ''}`;
    const orgAccEl = document.getElementById('frz-chime-acc');
    if (orgAccEl) orgAccEl.textContent = organLiveAcc;
    const tier6Btn = document.getElementById('frz-tier6-btn') as HTMLButtonElement | null;
    if (tier6Btn) {
      const tier6Unlocked = state.organHarmonized || rank.tier >= 2;
      tier6Btn.disabled = !tier6Unlocked;
      tier6Btn.textContent = tier6Unlocked ? 'GRACENOVA (30 · +2 SHARDS)' : 'GRACENOVA (LOCKED · HARMONIZE FIRST)';
    }
    chimeCtrl?.updateState({
      tierNotes: organTierNotes,
      sealLit: sealAwakened,
    });

    // Tab 3 Divination + Polar Expeditions + Convergence + Rune Wall + Pilgrimage
    const divSlip = document.getElementById('frz-divination-slip');
    const divBadge = document.getElementById('frz-divination-badge');
    const divStamp = document.getElementById('frz-divination-stamp');
    const divBtn = document.getElementById('frz-draw-div-btn') as HTMLButtonElement | null;
    const divDrawnToday = state.divination?.date === today;
    if (divBadge) divBadge.textContent = divDrawnToday ? 'ACTIVE TODAY' : 'READY TO DRAW';
    if (divStamp) divStamp.textContent = divDrawnToday ? 'STAR-COMPASS · BLESSED' : 'STAR-COMPASS · READY';
    if (divBtn) {
      divBtn.disabled = divDrawnToday;
      divBtn.textContent = divDrawnToday ? 'COMPASS ALIGNED TODAY' : 'CONSULT STAR-COMPASS (+₽80)';
    }
    if (divSlip && state.divination && divDrawnToday) {
      divSlip.innerHTML = '';
      const h = document.createElement('div');
      h.style.cssText = 'font-family:var(--font-mono,monospace);font-size:0.74rem;font-weight:900;color:#1d4ed8;';
      h.textContent = state.divination.title;
      const p = document.createElement('p');
      p.className = 'frz-mono-note';
      p.style.margin = '3px 0 0';
      p.textContent = `Active Arena Buff: ${state.divination.buffLabel} (valid until midnight UTC).`;
      divSlip.appendChild(h);
      divSlip.appendChild(p);
    }

    const expCountBadge = document.getElementById('frz-expedition-count');
    if (expCountBadge) expCountBadge.textContent = `${state.dailyExpeditionCount}/${FROSTSPIRE_DAILY_EXPEDITION_LIMIT} TODAY`;
    const expLimitReached = state.dailyExpeditionCount >= FROSTSPIRE_DAILY_EXPEDITION_LIMIT;
    root.querySelectorAll<HTMLButtonElement>('[data-frz-expedition]').forEach((btn) => {
      const expId = btn.getAttribute('data-frz-expedition') as FrostspireExpeditionId | null;
      const spec = FROSTSPIRE_EXPEDITIONS.find((e) => e.id === expId);
      btn.disabled = expLimitReached;
      if (expLimitReached) {
        btn.textContent = '3/3 DONE TODAY';
      } else if (spec?.guaranteedShardIfSeal && sealAwakened) {
        btn.textContent = 'DISPATCH (★SHARD)';
      } else {
        btn.textContent = 'DISPATCH';
      }
    });

    const convNote = document.getElementById('frz-convergence-note');
    if (convNote) {
      convNote.classList.toggle('is-active', convCount >= 4);
      convNote.textContent =
        convCount >= 4
          ? 'GRAND CONVERGENCE ACTIVE ★ +25% CHAMPION HP & ATK IN EVERY BOSS TRIAL!'
          : `${convCount}/4 SEALS · AWAKEN ALL 4 FOR GRAND CONVERGENCE (+25% HP & ATK IN TRIALS)`;
    }

    renderRuneBoard();
    renderPilgrimageGrid();

    // Tab 4 Shop & Relic Forge
    renderShopAndForge(rank.discountPct, state.frostShards, state.ownedCharms);

    // Tab 5 Sentinel License Card, Daily Stamps & Milestones
    drawDigimonPortrait(document.getElementById('frz-license-portrait') as HTMLCanvasElement | null, 'fenriloogamon_tm');
    const rankTitle = document.getElementById('frz-rank-title');
    if (rankTitle) {
      rankTitle.textContent = rank.title;
      rankTitle.style.background = rank.color;
    }
    const rankDiscount = document.getElementById('frz-rank-discount-note');
    if (rankDiscount) rankDiscount.textContent = `${rank.discountPct}% PROVISIONER DISCOUNT`;
    const rankPts = document.getElementById('frz-rank-pts');
    if (rankPts) rankPts.textContent = rank.nextAt ? `${rank.points} / ${rank.nextAt} PTS` : `${rank.points} MAX PTS`;
    const rankFill = document.getElementById('frz-rank-fill');
    if (rankFill) {
      const pct = rank.nextAt ? Math.min(100, Math.round((rank.points / rank.nextAt) * 100)) : 100;
      rankFill.style.width = `${pct}%`;
    }

    const setStat = (id: string, val: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setStat('frz-stat-organs', String(state.organsClearedTotal));
    setStat('frz-stat-streak', `${state.bestOrganStreak}x`);
    setStat('frz-stat-wins', String(state.bossWinsTotal));
    setStat('frz-stat-bond', `${state.bondHearts}/5`);
    setStat('frz-stat-shards', String(state.frostShards));
    setStat('frz-stat-charms', `${charmCount}/3`);
    setStat('frz-stat-expeditions', String(state.expeditionsCompletedTotal));
    setStat('frz-stat-masterwork', state.masterworkOrganCleared ? 'CLEARED ★' : 'SEALED');

    const stampsRow = document.getElementById('frz-daily-stamps');
    if (stampsRow) {
      stampsRow.innerHTML = '';
      const tasks: Array<[string, boolean]> = [
        ['AURORA ORGAN', state.dailyTasks.organ],
        ['STAR-COMPASS / CRYSTAL', state.dailyTasks.divination],
        ['BOSS TRIAL', state.dailyTasks.boss],
      ];
      for (const [label, done] of tasks) {
        const pill = document.createElement('span');
        pill.className = `frz-stamp-pill ${done ? 'is-done' : ''}`;
        pill.textContent = `${done ? '[OK]' : '[  ]'} ${label}`;
        stampsRow.appendChild(pill);
      }
    }
    const stampBtn = document.getElementById('frz-claim-stamp-btn') as HTMLButtonElement | null;
    if (stampBtn) {
      const doneCount = [state.dailyTasks.organ, state.dailyTasks.divination, state.dailyTasks.boss].filter(Boolean).length;
      stampBtn.disabled = doneCount < 3 || state.dailyTasks.stampClaimed;
      stampBtn.textContent = state.dailyTasks.stampClaimed
        ? '3/3 STAMP CLAIMED TODAY'
        : `CLAIM ${doneCount}/3 STAMP (+₽300, +8 BP, +2 SHARDS)`;
    }

    const mileGrid = document.getElementById('frz-milestones-grid');
    if (mileGrid) {
      mileGrid.innerHTML = '';
      const miles: Array<[string, boolean]> = [
        ['HARMONIZE AURORA ORGAN', state.organHarmonized],
        ['CLEAR MASTERWORK ORGAN', state.masterworkOrganCleared],
        ['DEFEAT FENRILOOGAMON TM', state.bossDefeated.fenriloogamon_tm],
        ['DEFEAT GASPIRITAMON', state.bossDefeated.gaspiritamon],
        ['AWAKEN FROSTSPIRE SEAL', sealAwakened],
        ['CLEAR 3-WAVE GAUNTLET', state.gauntletClears > 0],
        ['FORGE ALL 3 CHARMS', charmCount >= 3],
        ['DISPATCH 3 EXPEDITIONS', state.expeditionsCompletedTotal >= 3],
      ];
      for (const [title, done] of miles) {
        const div = document.createElement('div');
        div.className = `frz-milestone ${done ? 'is-done' : ''}`;
        div.textContent = `${done ? '★' : '○'} ${title}`;
        mileGrid.appendChild(div);
      }
    }

    // Guardian Dossier status badges
    root.querySelectorAll<HTMLElement>('[data-frz-dossier-status]').forEach((badge) => {
      const gid = badge.getAttribute('data-frz-dossier-status') as FrostspireBossId | null;
      if (!gid) return;
      const done = state.bossDefeated[gid];
      const best = state.bossBestTurns[gid];
      badge.classList.toggle('is-conquered', done);
      badge.textContent = done ? (best ? `CONQUERED ★ (${best}T)` : 'CONQUERED ★') : 'UNDEFEATED';
    });

    renderChallengeBanner();
    syncBattleBars();
  };

  const startBossBattle = (mode: ChallengeMode) => {
    const state = loadFrostspireState();
    const base = CHAMPION_STATS[selectedFighterId] || CHAMPION_STATS.omnimon;
    const today = new Date().toISOString().slice(0, 10);
    const activeDiv = state.divination?.date === today ? state.divination : null;
    const hpMul = activeDiv?.buffKey === 'hp' ? 1.2 : 1.0;
    const convMul = getFrostspireConvergenceCount() >= 4 ? 1.25 : 1.0;
    const aegisHp = state.ownedCharms.gaspirit_aegis ? 35 : 0;

    battle.active = true;
    battle.gauntlet = mode === 'gauntlet';
    battle.waves = mode === 'gauntlet' ? ['fenriloogamon_tm', 'gaspiritamon', 'gracenovamon'] : [mode];
    battle.waveIdx = 0;
    battle.turn = 1;
    battle.pMaxHp = Math.round(base.hp * hpMul * convMul) + aegisHp;
    battle.pHp = battle.pMaxHp;
    battle.pBurst = Math.min(
      100,
      (activeDiv?.buffKey === 'burst' ? 35 : 0) + (state.masterworkOrganCleared ? 35 : 0)
    );
    battle.elixirs = 2 + (activeDiv?.buffKey === 'elixir' ? 1 : 0) + (state.ownedCharms.fenrir_fang ? 1 : 0);
    battle.bCharging = false;
    battle.bPhase = 1;
    battle.auroraPhase = 'aurora';
    battle.phaseShiftCooldown = 0;
    battle.swappedThisWave = false;
    battle.busy = false;

    const boss = BOSS_SPECS[battle.waves[0]];
    battle.bMaxHp = boss.hp;
    battle.bHp = boss.hp;

    sfx.select();
    selectTab('sanctuary');
    triggerDigiWave('digi-frostspire', `VS ${boss.name}!`, '#38bdf8');
    setDialogue(boss.name, `Show me your Champion resolve beneath Frostspire, ${base.name}! En garde!`, boss.id);
    appendLog(`Trial begun: ${base.name} vs ${boss.name} (${boss.hp} HP · Sky: AURORA BOREALIS).`);
    syncAllUi();
  };

  const handleVictory = () => {
    const boss = BOSS_SPECS[battle.waves[battle.waveIdx]];
    const isFinal = battle.waveIdx >= battle.waves.length - 1;
    const { newlyAwakenedSeal, shardsAwarded } = recordFrostspireBossWin(
      boss.id,
      battle.gauntlet && isFinal,
      battle.turn
    );

    const moneyGain = boss.rewardMoney + (battle.gauntlet && isFinal ? 160 : 0);
    const bpGain = boss.rewardBp + (battle.gauntlet && isFinal ? 6 : 0);
    gameStore.addMoney(moneyGain);
    gameStore.addBp(bpGain);
    sfx.catchSuccess();
    appendLog(`VICTORY! ${boss.name} defeated in ${battle.turn}T (+₽${moneyGain}, +${bpGain} BP, +${shardsAwarded} Frost Shards)!`);

    if (!isFinal) {
      battle.waveIdx += 1;
      battle.turn = 1;
      battle.bCharging = false;
      battle.bPhase = 1;
      battle.swappedThisWave = false;
      battle.busy = false;
      const nextBoss = BOSS_SPECS[battle.waves[battle.waveIdx]];
      battle.bMaxHp = nextBoss.hp;
      battle.bHp = nextBoss.hp;
      const waveHealMul = battle.auroraPhase === 'permafrost' ? 0.44 : 0.35;
      battle.pHp = Math.min(battle.pMaxHp, battle.pHp + Math.round(battle.pMaxHp * waveHealMul));
      battleCtrl?.triggerHeal('player', '+WAVE HEAL');
      triggerDigiWave('digi-frostspire', `WAVE ${battle.waveIdx + 1}: ${nextBoss.name}!`, '#7dd3fc');
      setDialogue(
        nextBoss.name,
        `${boss.name} yielded—now endure Wave ${battle.waveIdx + 1} of Frostspire Aurora Trial!`,
        nextBoss.id
      );
      syncAllUi();
      return;
    }

    battle.active = false;
    battle.bPhase = 1;
    battle.busy = false;
    triggerDigiWave(
      'digi-frostspire',
      newlyAwakenedSeal ? 'FROSTSPIRE SEAL AWAKENED!' : 'CATHEDRAL VICTORY!',
      '#38bdf8'
    );
    setDialogue(
      boss.name,
      newlyAwakenedSeal
        ? `Splendid! The Frostspire Elemental Seal blazes across the Rose Window (+${shardsAwarded} Frost Shards) & GraceNovamon joined your Champion roster! Check Polar Warp (23, 71) outside!`
        : `Well fought, Tamer! Claim +₽${moneyGain}, +${bpGain} BP & +${shardsAwarded} Frost Shards for the Relic Forge.`,
      boss.id
    );
    syncAllUi();
  };

  const shiftAuroraPhase = (manual = true) => {
    if (!battle.active || battle.busy) return;
    if (manual && battle.phaseShiftCooldown > 0) return;
    const order: readonly FrostspireAuroraPhase[] = ['aurora', 'blizzard', 'solstice', 'permafrost'];
    const curIdx = order.indexOf(battle.auroraPhase);
    battle.auroraPhase = order[(curIdx + 1) % order.length];
    if (manual) {
      battle.phaseShiftCooldown = 2;
      sfx.select();
      const spec = FROSTSPIRE_AURORA_PHASES.find((p) => p.id === battle.auroraPhase);
      appendLog(`Polar Sky shifted to ${spec?.label || battle.auroraPhase.toUpperCase()} (${spec?.effectNote || ''}).`);
    }
    syncBattleBars();
  };

  const performCombatAction = (action: 'strike' | 'break' | 'guard' | 'burst' | 'elixir') => {
    if (!battle.active || battle.busy) return;
    battle.busy = true;
    syncBattleBars();

    const state = loadFrostspireState();
    const today = new Date().toISOString().slice(0, 10);
    const activeDiv = state.divination?.date === today ? state.divination : null;
    const base = CHAMPION_STATS[selectedFighterId] || CHAMPION_STATS.omnimon;
    const boss = BOSS_SPECS[battle.waves[battle.waveIdx]];
    const phase = battle.auroraPhase;
    const convMul = getFrostspireConvergenceCount() >= 4 ? 1.25 : 1.0;

    const atkMul =
      (state.organHarmonized ? 1.2 : 1.0) *
      (activeDiv?.buffKey === 'atk' ? 1.15 : 1.0) *
      (state.ownedCharms.aurora_prism ? 1.15 : 1.0) *
      (1 + state.bondHearts * 0.03) *
      convMul *
      (phase === 'solstice' ? 1.2 : 1.0);
    const critChance =
      0.15 +
      (activeDiv?.buffKey === 'crit' ? 0.15 : 0) +
      (state.ownedCharms.fenrir_fang ? 0.15 : 0) +
      (phase === 'aurora' ? 0.1 : 0);
    const isCrit = Math.random() < critChance;
    const critMul = isCrit ? 1.35 : 1.0;
    const weakMatch = getMatchedWeakness(selectedFighterId, boss.id);

    let guarding = false;
    if (action === 'elixir') {
      if (battle.elixirs > 0) {
        battle.elixirs -= 1;
        const healFrac = phase === 'permafrost' ? 0.56 : 0.45;
        const heal = Math.round(battle.pMaxHp * healFrac);
        battle.pHp = Math.min(battle.pMaxHp, battle.pHp + heal);
        sfx.heal();
        battleCtrl?.triggerHeal('player', `+${heal} HP`);
        appendLog(`Used Glacier Elixir! Restored +${heal} HP.`);
      }
    } else if (action === 'guard') {
      guarding = true;
      const counterScale =
        (state.ownedCharms.gaspirit_aegis ? 0.75 : 0.45) * (phase === 'blizzard' ? 1.25 : 1.0);
      const counter = Math.round(base.atk * counterScale * atkMul);
      battle.bHp = Math.max(0, battle.bHp - counter);
      const guardBurst = 35 + (phase === 'aurora' ? 5 : 0);
      battle.pBurst = Math.min(100, battle.pBurst + guardBurst);
      sfx.select();
      battleCtrl?.triggerShield('player', `GUARD! -${counter}`);
      appendLog(`Glacier Guard braced! Countered ${counter} dmg (+${guardBurst}% Burst).`);
    } else {
      let scale = 1.0;
      let moveLabel = base.move;
      let burstGain = 25 + (phase === 'aurora' ? 5 : 0);
      let brokeCharge = false;
      let vfx: 'strike' | 'break' | 'burst' = 'strike';
      let color = '#38bdf8';
      let superHit = false;

      if (action === 'break') {
        moveLabel = 'Cryo Break';
        vfx = 'break';
        color = '#a78bfa';
        if (battle.bCharging) {
          scale = 1.45;
          battle.bCharging = false;
          brokeCharge = true;
        } else {
          scale = 0.88;
        }
        if (phase === 'blizzard') scale *= 1.25;
        burstGain = 20 + (phase === 'aurora' ? 5 : 0);
      } else if (action === 'burst' && battle.pBurst >= 100) {
        moveLabel = 'AURORA SOLSTICE BURST';
        vfx = 'burst';
        color = '#fde047';
        scale = 2.15 * (weakMatch ? 1.25 : 1.0);
        superHit = Boolean(weakMatch);
        battle.pBurst = 0;
        burstGain = 0;
      } else if (weakMatch) {
        scale *= 1.25;
        superHit = true;
        color = '#fde047';
      }

      const dmg = Math.max(12, Math.round(base.atk * scale * atkMul * critMul));
      battle.bHp = Math.max(0, battle.bHp - dmg);
      battle.pBurst = Math.min(100, battle.pBurst + burstGain);
      sfx.confirm();
      const popText = brokeCharge
        ? `BREAK -${dmg}!`
        : superHit
          ? `SUPER -${dmg}!`
          : isCrit
            ? `CRIT -${dmg}!`
            : `-${dmg}`;
      battleCtrl?.triggerAttack('player', vfx, popText, color);
      appendLog(
        `${base.name} used ${moveLabel} for ${dmg} dmg${superHit ? ' (2× WEAK!)' : ''}${isCrit ? ' (CRIT!)' : ''}${brokeCharge ? ' (CANCELED BOSS ULT!)' : ''}!`
      );
    }

    // Boss Phase 2 Overdrive Trigger at <= 50% HP
    let triggeredPhase2Now = false;
    if (battle.bPhase === 1 && battle.bHp > 0 && battle.bHp <= Math.floor(battle.bMaxHp * 0.5)) {
      battle.bPhase = 2;
      triggeredPhase2Now = true;
      battle.auroraPhase = boss.id === 'gracenovamon' ? 'solstice' : 'blizzard';
      triggerDigiWave('digi-frostspire', `${boss.name} OVERDRIVE!`, '#a78bfa');
      setDialogue(
        boss.name,
        `Enough holding back! Witness Frostspire Phase 2 Overdrive beneath the ${battle.auroraPhase.toUpperCase()} sky!`,
        boss.id
      );
      appendLog(`ALERT: ${boss.name} entered PHASE 2 OVERDRIVE (+20% Boss ATK · Sky: ${battle.auroraPhase.toUpperCase()})!`);
    }

    syncBattleBars();
    if (battle.bHp <= 0) {
      handleVictory();
      return;
    }

    const responseDelay = battleSpeedFast ? 200 : 420;
    window.setTimeout(() => {
      if (!battle.active) return;

      const bossPhaseMul = battle.bPhase === 2 ? 1.2 : 1.0;
      const bossSkyMul =
        battle.auroraPhase === 'blizzard'
          ? 1.2
          : battle.auroraPhase === 'solstice'
            ? 1.15
            : battle.auroraPhase === 'permafrost'
              ? 0.8
              : 1.0;

      if (battle.bCharging) {
        const rawUlt = Math.round(boss.atk * 1.85 * bossPhaseMul * bossSkyMul);
        const dmg = guarding
          ? Math.max(4, Math.round(rawUlt * (state.ownedCharms.gaspirit_aegis ? 0.2 : 0.3)))
          : rawUlt;
        battle.pHp = Math.max(0, battle.pHp - dmg);
        battle.bCharging = false;
        sfx.select();
        battleCtrl?.triggerAttack('boss', 'boss_ult', guarding ? `BLOCK -${dmg}` : `ULT -${dmg}!`, '#38bdf8');
        appendLog(`${boss.name} unleashed ${boss.ult} for ${dmg} dmg${guarding ? ' (GUARDED!)' : ''}!`);
      } else {
        const rawHit = Math.round(boss.atk * bossPhaseMul * bossSkyMul);
        const dmg = guarding ? Math.max(4, Math.round(rawHit * 0.4)) : rawHit;
        battle.pHp = Math.max(0, battle.pHp - dmg);
        battleCtrl?.triggerAttack('boss', 'boss_hit', `-${dmg}`, '#a78bfa');
        appendLog(`${boss.name} used ${boss.move} for ${dmg} dmg.`);

        if (battle.turn % 2 === 0 && battle.bHp > 0) {
          battle.bCharging = true;
          if (!triggeredPhase2Now) {
            setDialogue(
              boss.name,
              `Gathering glacial energy for ${boss.ult}! Use Cryo Break or Glacier Guard!`,
              boss.id
            );
          }
        }
      }

      if (battle.pHp <= 0) {
        battle.active = false;
        battle.bPhase = 1;
        battle.busy = false;
        setDialogue(
          'FENRILOOGAMON TM',
          'Your Champion fell! Tap GLACIER SPRING HEAL 100% or challenge again once warmed up.',
          'fenriloogamon_tm'
        );
        appendLog(`${base.name} fainted! Rest at Glacier Thermal Spring to retry.`);
        syncBattleBars();
        return;
      }

      battle.turn += 1;
      if (battle.phaseShiftCooldown > 0) battle.phaseShiftCooldown -= 1;
      if (!triggeredPhase2Now && battle.turn % 2 === 1) {
        shiftAuroraPhase(false);
      }
      battle.busy = false;
      syncBattleBars();
    }, responseDelay);
  };

  chimeCtrl?.setCallbacks({
    onProgress(snap) {
      organHymnRunning = snap.active;
      organLiveScore = snap.score;
      organLiveCombo = snap.combo;
      organLiveFever = snap.isFever;
      organLiveAcc = snap.active || snap.hits + snap.misses > 0 ? `${snap.accuracyPct}%` : '--%';
      const orgScoreEl = document.getElementById('frz-chime-score');
      if (orgScoreEl) orgScoreEl.textContent = String(organLiveScore);
      const orgStreakEl = document.getElementById('frz-chime-streak');
      if (orgStreakEl) orgStreakEl.textContent = `${organLiveCombo}x${organLiveFever ? ' ★' : ''}`;
      const orgAccEl = document.getElementById('frz-chime-acc');
      if (orgAccEl) orgAccEl.textContent = organLiveAcc;
      const prompt = document.getElementById('frz-chime-prompt');
      if (prompt && snap.active) {
        prompt.textContent = snap.isFever
          ? `AURORA FEVER ×1.25 ACTIVE! Hits: ${snap.hits}/${snap.total} · Accuracy: ${snap.accuracyPct}%`
          : `Hit falling aurora notes on the golden bar! Hits: ${snap.hits}/${snap.total} · Accuracy: ${snap.accuracyPct}%`;
      }
    },
    onComplete(result) {
      organHymnRunning = false;
      organLiveFever = false;
      organLiveScore = result.score;
      organLiveAcc = `${result.accuracyPct}%`;
      const prompt = document.getElementById('frz-chime-prompt');

      if (!result.cleared) {
        sfx.select();
        chimeCtrl?.triggerHarmonyBurst(`ACCURACY ${result.accuracyPct}% · NEED 65%`, '#f43f5e');
        if (prompt) {
          prompt.textContent = `Grade ${result.grade} (${result.accuracyPct}% accuracy) — need 65%+ to harmonize the Pipe Organ! Press PLAY CATHEDRAL HYMN [SPACE].`;
        }
        syncAllUi();
        return;
      }

      const res = recordFrostspireOrganWin(result.tier, result.bestCombo);
      if (res.rewardedDaily) {
        gameStore.addMoney(100);
        gameStore.addBp(2);
      }
      sfx.catchSuccess();
      chimeCtrl?.triggerHarmonyBurst(
        res.shardsAwarded > 1
          ? `GRADE ${result.grade} · +${res.shardsAwarded} SHARDS!`
          : res.shardEarned
            ? `GRADE ${result.grade} · +1 FROST SHARD!`
            : `GRADE ${result.grade} · HYMN CLEAR!`,
        '#fde047'
      );
      triggerDigiWave('digi-frostspire', 'CATHEDRAL HYMN CLEARED!', '#38bdf8');
      if (prompt) {
        prompt.textContent = res.masterworkUnlocked
          ? `MASTERWORK CLEAR (${result.grade}, ${result.accuracyPct}%)! +35% Starting Burst Gauge unlocked & +${res.shardsAwarded} Frost Shards!`
          : res.firstHarmony
            ? `Grade ${result.grade} (${result.accuracyPct}%, ${result.bestCombo}x)! +20% Aurora Organ ATK unlocked, +₽100, +2 BP & +${res.shardsAwarded} Frost Shards!`
            : res.shardEarned
              ? `Grade ${result.grade} (${result.accuracyPct}%)! +${res.shardsAwarded} Frost Shards${res.rewardedDaily ? ', +₽100 & +2 BP' : ''}!`
              : `Grade ${result.grade} (${result.accuracyPct}%)!${res.rewardedDaily ? ' +₽100 & +2 BP awarded!' : ' (Daily bounty cap reached!)'}`;
      }
      setDialogue(
        'FENRILOOGAMON TM',
        `Majestic Pipe Organ performance (Grade ${result.grade}, ${result.accuracyPct}% acc, ${result.bestCombo}x combo)! Aurora Resonance ATK empowers your team.`,
        'fenriloogamon_tm'
      );
      syncAllUi();
    },
  });

  const startOrganHymn = () => {
    organHymnRunning = true;
    organLiveFever = false;
    organLiveScore = 0;
    organLiveCombo = 0;
    organLiveAcc = '100%';
    sfx.select();
    const prompt = document.getElementById('frz-chime-prompt');
    if (prompt) {
      prompt.textContent = 'Cathedral Hymn starting! Tap pipes or strike [1]-[5] / [A]-[G] as notes hit the golden bar!';
    }
    chimeCtrl?.startHymn(organTierNotes);
    syncAllUi();
  };

  const triggerOrganPipe = (idx: number) => {
    if (idx < 0 || idx > 4) return;
    const res = chimeCtrl?.pressLane(idx);
    playOrganPipeNote(PIPE_FREQS[idx], Boolean(res?.isFever));
    const pad = root.querySelector<HTMLButtonElement>(`[data-frz-crystal="${idx}"]`);
    if (pad) {
      pad.classList.add('is-lit');
      window.setTimeout(() => pad.classList.remove('is-lit'), 160);
    }
  };

  const onTabClick = (ev: Event) => {
    const btn = (ev.currentTarget as HTMLButtonElement) || null;
    const tab = btn?.getAttribute('data-frz-tab') as FrostspireTabId | null;
    if (tab) {
      sfx.select();
      selectTab(tab);
    }
  };
  tabBtns.forEach((b) => b.addEventListener('click', onTabClick));

  root.querySelectorAll<HTMLButtonElement>('[data-frz-fighter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-frz-fighter');
      if (!id) return;
      const state = loadFrostspireState();
      const sealAwakened = isCitadelSealUnlocked('frost-citadel');
      if (!isFighterUnlocked(id, state, sealAwakened)) {
        const req = btn.getAttribute('data-frz-unlock-req') || 'LOCKED';
        sfx.blip();
        setDialogue(
          'CATHEDRAL ROSTER',
          `That Guardian Fighter is locked (${req}). Clear the required Frostspire Trial objective to recruit them!`,
          'fenriloogamon_tm'
        );
        return;
      }

      if (battle.active) {
        if (battle.busy || id === selectedFighterId) return;
        if (battle.swappedThisWave) {
          sfx.blip();
          appendLog('Tag-Switch already used this wave!');
          return;
        }
        const prevRatio = battle.pHp / Math.max(1, battle.pMaxHp);
        const newSpec = CHAMPION_STATS[id] || CHAMPION_STATS.omnimon;
        const today = new Date().toISOString().slice(0, 10);
        const activeDiv = state.divination?.date === today ? state.divination : null;
        const hpMul = activeDiv?.buffKey === 'hp' ? 1.2 : 1.0;
        const convMul = getFrostspireConvergenceCount() >= 4 ? 1.25 : 1.0;
        const aegisHp = state.ownedCharms.gaspirit_aegis ? 35 : 0;
        battle.pMaxHp = Math.round(newSpec.hp * hpMul * convMul) + aegisHp;
        battle.pHp = Math.max(1, Math.round(battle.pMaxHp * prevRatio));
        battle.swappedThisWave = true;
        selectedFighterId = id;
        sfx.select();
        battleCtrl?.triggerHeal('player', `TAG: ${newSpec.name.toUpperCase()}`);
        appendLog(`Tag-Switched to ${newSpec.name} (${battle.pHp}/${battle.pMaxHp} HP)!`);
        syncAllUi();
        return;
      }

      selectedFighterId = id;
      sfx.select();
      syncAllUi();
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-frz-challenge]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ch = btn.getAttribute('data-frz-challenge') as ChallengeMode | null;
      if (!ch) return;
      selectedChallenge = ch;
      sfx.select();
      renderChallengeBanner();
      syncBattleBars();
    });
  });

  document.getElementById('frz-battle-start-btn')?.addEventListener('click', () => startBossBattle(selectedChallenge));
  battleCanvasEl?.addEventListener('click', () => {
    if (!battle.active) startBossBattle(selectedChallenge);
  });
  document.getElementById('frz-shift-phase-btn')?.addEventListener('click', () => shiftAuroraPhase(true));
  document.getElementById('frz-speed-btn')?.addEventListener('click', () => {
    battleSpeedFast = !battleSpeedFast;
    sfx.select();
    syncBattleBars();
  });

  document.getElementById('frz-act-strike')?.addEventListener('click', () => performCombatAction('strike'));
  document.getElementById('frz-act-break')?.addEventListener('click', () => performCombatAction('break'));
  document.getElementById('frz-act-guard')?.addEventListener('click', () => performCombatAction('guard'));
  document.getElementById('frz-act-burst')?.addEventListener('click', () => performCombatAction('burst'));
  document.getElementById('frz-act-elixir')?.addEventListener('click', () => performCombatAction('elixir'));

  document.getElementById('frz-heal-btn')?.addEventListener('click', () => {
    gameStore.healAllParty();
    sfx.heal();
    if (battle.active) {
      battle.pHp = battle.pMaxHp;
      battle.elixirs = Math.max(battle.elixirs, 2);
      battleCtrl?.triggerHeal('player', 'FULL HEAL!');
    }
    triggerDigiWave('digi-frostspire', 'GLACIER SPRING HEAL 100%!', '#38bdf8');
    setDialogue(
      'FENRILOOGAMON TM',
      'Geothermal Glacier Spring waters restored your entire Party HP to 100% and refilled Glacier Elixirs!',
      'fenriloogamon_tm'
    );
    syncAllUi();
  });

  document.getElementById('frz-offer-btn')?.addEventListener('click', () => {
    const { offeredToday } = offerFrostspireCrystal();
    if (!offeredToday) return;
    gameStore.addMoney(150);
    gameStore.addBp(3);
    sfx.heal();
    triggerDigiWave('digi-frostspire', 'AURORA CRYSTAL OFFERED!', '#7dd3fc');
    setDialogue(
      'GRACENOVAMON',
      'Your radiant crystal resonates beneath the Rose Window! Accepted +₽150, +3 BP & Sovereign Bond +1.',
      'gracenovamon'
    );
    syncAllUi();
  });

  document.getElementById('frz-gift-btn')?.addEventListener('click', () => {
    const { claimed } = claimGraceNovaAuroraGift();
    if (!claimed) return;
    gameStore.addBagItem('full_restore', 1);
    sfx.catchSuccess();
    triggerDigiWave('digi-frostspire', 'SOLSTICE GIFT RECEIVED!', '#a78bfa');
    setDialogue(
      'GRACENOVAMON',
      'Our aurora bond shines! Accept +1 Frost Shard & +1 Full Restore for your Freezeland expedition.',
      'gracenovamon'
    );
    syncAllUi();
  });

  root.querySelectorAll<HTMLButtonElement>('[data-frz-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const parsed = Number(btn.getAttribute('data-frz-tier') || '3');
      if (parsed === 6) {
        const st = loadFrostspireState();
        const rnk = getFrostspireSentinelRank(st);
        if (!st.organHarmonized && rnk.tier < 2) {
          sfx.blip();
          return;
        }
      }
      organTierNotes = parsed === 6 ? 6 : parsed === 5 ? 5 : parsed === 4 ? 4 : 3;
      root.querySelectorAll<HTMLButtonElement>('[data-frz-tier]').forEach((b) => {
        b.classList.toggle('is-active', Number(b.getAttribute('data-frz-tier')) === organTierNotes);
      });
      sfx.select();
      syncAllUi();
    });
  });

  document.getElementById('frz-listen-btn')?.addEventListener('click', startOrganHymn);

  root.querySelectorAll<HTMLButtonElement>('[data-frz-crystal]').forEach((pad) => {
    pad.addEventListener('click', () => {
      const idx = Number(pad.getAttribute('data-frz-crystal'));
      triggerOrganPipe(idx);
    });
  });

  chimeCanvasEl?.addEventListener('click', (e) => {
    if (!chimeCtrl) return;
    const rect = chimeCanvasEl.getBoundingClientRect();
    if (rect.width <= 0) return;
    const canvasX = ((e.clientX - rect.left) / rect.width) * chimeCanvasEl.width;
    const laneIdx = chimeCtrl.getLaneAtCanvasX(canvasX);
    if (laneIdx >= 0) triggerOrganPipe(laneIdx);
  });

  root.querySelectorAll<HTMLButtonElement>('[data-frz-expedition]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const expId = btn.getAttribute('data-frz-expedition') as FrostspireExpeditionId | null;
      if (!expId) return;
      const res = dispatchFrostspireExpedition(expId);
      if (!res.ok || !res.spec) {
        sfx.blip();
        setDialogue(
          'NW ASTRONOMY DESK',
          'All 3 daily Freezeland Polar Expeditions have been completed today! Check back tomorrow.',
          'fenriloogamon_tm'
        );
        return;
      }
      gameStore.addMoney(res.spec.rewardMoney);
      gameStore.addBp(res.spec.rewardBp);
      gameStore.addBagItem(res.spec.bagKey, 1);
      sfx.catchSuccess();
      triggerDigiWave(
        'digi-frostspire',
        res.shardEarned ? `${res.spec.name} · +1 SHARD!` : `${res.spec.name} COMPLETE!`,
        '#38bdf8'
      );
      setDialogue(
        'FENRILOOGAMON TM',
        `Polar Expedition to ${res.spec.name} succeeded! Earned +₽${res.spec.rewardMoney}, +${res.spec.rewardBp} BP, +1 ${res.spec.itemLabel}${res.shardEarned ? ' & +1 Frost Shard!' : '.'}`,
        'fenriloogamon_tm'
      );
      syncAllUi();
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-frz-dossier-challenge]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const gid = btn.getAttribute('data-frz-dossier-challenge') as FrostspireBossId | null;
      if (!gid) return;
      selectedChallenge = gid;
      startBossBattle(gid);
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-frz-dossier-tip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const gid = btn.getAttribute('data-frz-dossier-tip') as FrostspireBossId | null;
      if (!gid) return;
      sfx.select();
      setDialogue('SENTINEL TACTICAL LOG', GUARDIAN_TACTICAL_TIPS[gid], gid);
    });
  });

  document.getElementById('frz-draw-div-btn')?.addEventListener('click', () => {
    const { fortune, alreadyDrawn } = drawFrostspireDivination();
    if (!alreadyDrawn) {
      gameStore.addMoney(80);
      gameStore.addBp(2);
      gameStore.addBagItem('heart_scale', 1);
      sfx.heal();
      triggerDigiWave('digi-frostspire', fortune.title, '#7dd3fc');
      setDialogue(
        'FENRILOOGAMON TM',
        `Star-Compass aligned to ${fortune.title}! Active buff: ${fortune.buffLabel}, plus +₽80, +2 BP & +1 Heart Scale!`,
        'fenriloogamon_tm'
      );
    } else {
      sfx.select();
      setDialogue(
        'FENRILOOGAMON TM',
        `Today's Star-Compass reading (${fortune.title}) already blesses your team: ${fortune.buffLabel}.`,
        'fenriloogamon_tm'
      );
    }
    syncAllUi();
  });

  const runeForm = document.getElementById('frz-rune-form') as HTMLFormElement | null;
  runeForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('frz-rune-input') as HTMLInputElement | null;
    if (!input || !input.value.trim()) return;
    addFrostspireRuneWish(input.value);
    input.value = '';
    sfx.confirm();
    triggerDigiWave('digi-frostspire', 'ICE RUNE INSCRIBED!', '#38bdf8');
    setDialogue('GRACENOVAMON', 'Your luminous ice-rune vow now gleams beside the Aurora Rose Window.', 'gracenovamon');
    syncAllUi();
  });

  document.getElementById('frz-claim-stamp-btn')?.addEventListener('click', () => {
    const { claimed } = claimFrostspireDailyStamp();
    if (!claimed) return;
    gameStore.addMoney(300);
    gameStore.addBp(8);
    sfx.catchSuccess();
    triggerDigiWave('digi-frostspire', 'DAILY 3/3 STAMP COMPLETE!', '#bae6fd');
    setDialogue(
      'GASPIRITAMON',
      'Exemplary Frostspire Sentinel duty! Claimed +₽300, +8 BP & +2 Frost Shards!',
      'gaspiritamon'
    );
    syncAllUi();
  });

  const exitBtn = document.getElementById('frz-exit-btn') as HTMLAnchorElement | null;
  exitBtn?.addEventListener('click', () => {
    sessionStorage.setItem('digimon:respawn', '23,82,down');
  });

  root.querySelectorAll<HTMLButtonElement>('[data-frz-walk]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const propId = btn.getAttribute('data-frz-walk');
      if (!propId) return;
      document.querySelector<HTMLButtonElement>(`.town-label[data-id="${propId}"]`)?.click();
      setHighlightedFrostspireStation(propId);
      const copy = STATION_SPEAKER_COPY[propId];
      if (copy) {
        setDialogue(copy.speaker, copy.line, copy.digiId);
        if (copy.tab) selectTab(copy.tab);
      }
    });
  });

  const onPropInteract = (e: Event) => {
    const ce = e as CustomEvent<{ id?: string; tabTarget?: FrostspireTabId }>;
    const propId = ce.detail?.id;
    if (!propId) return;
    setHighlightedFrostspireStation(propId);
    const copy = STATION_SPEAKER_COPY[propId];
    if (copy) {
      setDialogue(copy.speaker, copy.line, copy.digiId);
    }
    if (
      ce.detail?.tabTarget &&
      (['sanctuary', 'organ', 'aurora', 'relics', 'license'] as string[]).includes(ce.detail.tabTarget)
    ) {
      selectTab(ce.detail.tabTarget);
    }
  };

  const onSelectTabEvent = (e: Event) => {
    const ce = e as CustomEvent<{ tab?: FrostspireTabId }>;
    if (
      ce.detail?.tab &&
      (['sanctuary', 'organ', 'aurora', 'relics', 'license'] as string[]).includes(ce.detail.tab)
    ) {
      selectTab(ce.detail.tab);
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!document.getElementById('frostspire-root')) return;
    if (
      document.activeElement instanceof HTMLInputElement ||
      document.activeElement instanceof HTMLTextAreaElement ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey
    ) {
      return;
    }
    if (activeTab === 'organ') {
      if (e.code === 'Space') {
        e.preventDefault();
        startOrganHymn();
        return;
      }
      const keyMap: Record<string, number> = {
        '1': 0,
        a: 0,
        '2': 1,
        s: 1,
        '3': 2,
        d: 2,
        '4': 3,
        f: 3,
        '5': 4,
        g: 4,
      };
      const mappedIdx = keyMap[e.key.toLowerCase()];
      if (mappedIdx !== undefined) {
        e.preventDefault();
        triggerOrganPipe(mappedIdx);
        return;
      }
    }
    if (activeTab === 'sanctuary' && battle.active && !battle.busy) {
      if (e.key === '1') performCombatAction('strike');
      else if (e.key === '2') performCombatAction('break');
      else if (e.key === '3') performCombatAction('guard');
      else if (e.key === '4' && battle.pBurst >= 100) performCombatAction('burst');
      else if (e.key === '5' && battle.elixirs > 0 && battle.pHp < battle.pMaxHp) performCombatAction('elixir');
      else if (e.key.toLowerCase() === 'q' && battle.phaseShiftCooldown === 0) shiftAuroraPhase(true);
    }
  };

  window.addEventListener('digi:frostspire-updated', syncAllUi);
  window.addEventListener('digi:citadel-seals-updated', syncAllUi);
  window.addEventListener('town:digi-prop-interact', onPropInteract);
  window.addEventListener('town:digi-select-tab', onSelectTabEvent);
  window.addEventListener('keydown', onKeyDown);

  selectTab('sanctuary');
  root.querySelectorAll<HTMLCanvasElement>('[data-frz-fighter-portrait]').forEach((cv) => {
    const fid = cv.getAttribute('data-frz-fighter-portrait');
    if (fid) drawDigimonPortrait(cv, fid);
  });
  root.querySelectorAll<HTMLCanvasElement>('[data-frz-dossier-portrait]').forEach((cv) => {
    const gid = cv.getAttribute('data-frz-dossier-portrait');
    if (gid) drawDigimonPortrait(cv, gid);
  });
  setDialogue(
    'GRACENOVAMON',
    'Welcome inside Frostspire Aurora Cathedral! Chime the 5 Crystal Organ, draw Polar Star-Compass Divination, and vanquish all 3 Guardians to awaken the Frostspire Seal!',
    'gracenovamon'
  );
  syncAllUi();

  void organHymnRunning;

  return () => {
    battleCtrl?.destroy();
    chimeCtrl?.destroy();
    window.removeEventListener('digi:frostspire-updated', syncAllUi);
    window.removeEventListener('digi:citadel-seals-updated', syncAllUi);
    window.removeEventListener('town:digi-prop-interact', onPropInteract);
    window.removeEventListener('town:digi-select-tab', onSelectTabEvent);
    window.removeEventListener('keydown', onKeyDown);
  };
}
