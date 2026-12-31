import { getUnlockedCitadelSeals, isCitadelSealUnlocked, type DigiCitadelSealId } from './digiCitadelSeals';
import { loadCelestiaState } from './digiInteriorShared';
import { loadFrostspireState } from './frostspireState';
import { loadObsidianState } from './obsidianState';
import { loadSkywindState } from './skywindState';
import type { BagItemKey } from '../../game/store';

export const YGGDRASIL_DAILY_HARVEST_LIMIT = 3;
export const YGGDRASIL_DAILY_SPAR_LIMIT = 3;

const YGGDRASIL_STORAGE_KEY = 'digi:yggdrasil-hub-v1';

export interface YggdrasilCitadelLink {
  id: DigiCitadelSealId;
  pylonId: 'city_pylon_nw' | 'city_pylon_ne' | 'city_pylon_sw' | 'city_pylon_se';
  name: string;
  short: string;
  emoji: string;
  route: string;
  warpX: number;
  warpY: number;
  color: string;
  guardians: string;
  iconKey: string;
}

export const YGGDRASIL_CITADEL_LINKS: ReadonlyArray<YggdrasilCitadelLink> = [
  {
    id: 'inferno-citadel',
    pylonId: 'city_pylon_nw',
    name: 'Obsidian Dragon Citadel',
    short: 'OBS',
    emoji: '🌋',
    route: '/digimon/obsidian',
    warpX: 22,
    warpY: 37,
    color: '#f97316',
    guardians: 'Bryweludramon · Fanglongmon RM · Ragnaloardmon',
    iconKey: 'red_shard',
  },
  {
    id: 'zephyr-citadel',
    pylonId: 'city_pylon_ne',
    name: 'Skywind Aether Citadel',
    short: 'SKY',
    emoji: '🍃',
    route: '/digimon/skywind',
    warpX: 78,
    warpY: 36,
    color: '#14b8a6',
    guardians: 'Jesmon X · Jupitermon WM · Vortexdramon X',
    iconKey: 'dawn_stone',
  },
  {
    id: 'frost-citadel',
    pylonId: 'city_pylon_sw',
    name: 'Frostspire Aurora Citadel',
    short: 'FRZ',
    emoji: '❄️',
    route: '/digimon/frostspire',
    warpX: 23,
    warpY: 84,
    color: '#38bdf8',
    guardians: 'Fenriloogamon TM · Gaspiritamon · GraceNovamon',
    iconKey: 'blue_shard',
  },
  {
    id: 'celestia-citadel',
    pylonId: 'city_pylon_se',
    name: 'Celestia Imperial Citadel',
    short: 'CEL',
    emoji: '🏯',
    route: '/digimon/celestia',
    warpX: 76,
    warpY: 83,
    color: '#f472b6',
    guardians: 'Sakuyamon X · Shogun Alphamon · Amaterasumon',
    iconKey: 'star_piece',
  },
];

export const YGGDRASIL_ORCHARD_CROPS: ReadonlyArray<{ bagKey: BagItemKey; name: string; emoji: string }> = [
  { bagKey: 'sitrus_berry', name: 'Sitrus Berry', emoji: '🍊' },
  { bagKey: 'oran_berry', name: 'Oran Berry', emoji: '🫐' },
  { bagKey: 'pecha_berry', name: 'Pecha Berry', emoji: '🍑' },
  { bagKey: 'fresh_water', name: 'Yggdrasil Root Nectar', emoji: '💧' },
];

export interface YggdrasilHubState {
  lastBlessingDate: string | null;
  blessingsClaimedTotal: number;
  dailyHarvestCount: number;
  dailyHarvestDate: string | null;
  harvestsTotal: number;
  dailySparCount: number;
  dailySparDate: string | null;
  sparsTotal: number;
  lastWellspringFlaskDate: string | null;
  rootPulsesTriggered: number;
}

export interface YggdrasilConvergenceSummary {
  sealsUnlocked: number;
  convergenceActive: boolean;
  totalBossWins: number;
  totalCharmsForged: number;
  totalShards: number;
}

function todayKey(): string {
  try {
    return new Date().toISOString().slice(0, 10);
  } catch {
    return 'today';
  }
}

function defaultYggdrasilState(today = todayKey()): YggdrasilHubState {
  return {
    lastBlessingDate: null,
    blessingsClaimedTotal: 0,
    dailyHarvestCount: 0,
    dailyHarvestDate: today,
    harvestsTotal: 0,
    dailySparCount: 0,
    dailySparDate: today,
    sparsTotal: 0,
    lastWellspringFlaskDate: null,
    rootPulsesTriggered: 0,
  };
}

function notifyYggdrasilUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('digi:yggdrasil-updated'));
  }
}

export function loadYggdrasilState(): YggdrasilHubState {
  const today = todayKey();
  const base = defaultYggdrasilState(today);
  if (typeof window === 'undefined' || !window.localStorage) {
    return base;
  }
  try {
    const raw = window.localStorage.getItem(YGGDRASIL_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<YggdrasilHubState>;
    const sameHarvestDay = parsed.dailyHarvestDate === today;
    const sameSparDay = parsed.dailySparDate === today;
    return {
      lastBlessingDate: typeof parsed.lastBlessingDate === 'string' ? parsed.lastBlessingDate : null,
      blessingsClaimedTotal: typeof parsed.blessingsClaimedTotal === 'number' ? parsed.blessingsClaimedTotal : 0,
      dailyHarvestCount:
        sameHarvestDay && typeof parsed.dailyHarvestCount === 'number' ? parsed.dailyHarvestCount : 0,
      dailyHarvestDate: today,
      harvestsTotal: typeof parsed.harvestsTotal === 'number' ? parsed.harvestsTotal : 0,
      dailySparCount: sameSparDay && typeof parsed.dailySparCount === 'number' ? parsed.dailySparCount : 0,
      dailySparDate: today,
      sparsTotal: typeof parsed.sparsTotal === 'number' ? parsed.sparsTotal : 0,
      lastWellspringFlaskDate:
        typeof parsed.lastWellspringFlaskDate === 'string' ? parsed.lastWellspringFlaskDate : null,
      rootPulsesTriggered: typeof parsed.rootPulsesTriggered === 'number' ? parsed.rootPulsesTriggered : 0,
    };
  } catch {
    return base;
  }
}

export function saveYggdrasilState(state: YggdrasilHubState): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(YGGDRASIL_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }
  notifyYggdrasilUpdated();
}

export function getYggdrasilConvergenceSummary(): YggdrasilConvergenceSummary {
  const unlocked = getUnlockedCitadelSeals();
  const cel = loadCelestiaState();
  const frz = loadFrostspireState();
  const obs = loadObsidianState();
  const sky = loadSkywindState();

  const totalBossWins = cel.bossWinsTotal + frz.bossWinsTotal + obs.bossWinsTotal + sky.bossWinsTotal;
  const totalCharmsForged =
    Object.values(cel.ownedCharms).filter(Boolean).length +
    Object.values(frz.ownedCharms).filter(Boolean).length +
    Object.values(obs.ownedCharms).filter(Boolean).length +
    Object.values(sky.ownedCharms).filter(Boolean).length;
  const totalShards = cel.solarShards + frz.frostShards + obs.emberShards + sky.aetherShards;
  const sealsUnlocked = unlocked.size;

  return {
    sealsUnlocked,
    convergenceActive: sealsUnlocked >= 4,
    totalBossWins,
    totalCharmsForged,
    totalShards,
  };
}

export function isYggdrasilLinkUnlocked(id: DigiCitadelSealId): boolean {
  return isCitadelSealUnlocked(id);
}

export function claimYggdrasilBlessing(): {
  claimed: boolean;
  convergenceBonus: boolean;
  state: YggdrasilHubState;
} {
  const today = todayKey();
  const state = loadYggdrasilState();
  const convergenceBonus = getUnlockedCitadelSeals().size >= 4;
  if (state.lastBlessingDate === today) {
    return { claimed: false, convergenceBonus, state };
  }
  state.lastBlessingDate = today;
  state.blessingsClaimedTotal += 1;
  state.rootPulsesTriggered += 1;
  saveYggdrasilState(state);
  return { claimed: true, convergenceBonus, state };
}

export function harvestYggdrasilOrchard(): {
  ok: boolean;
  crop: (typeof YGGDRASIL_ORCHARD_CROPS)[number];
  remaining: number;
  state: YggdrasilHubState;
} {
  const today = todayKey();
  const state = loadYggdrasilState();
  if (state.dailyHarvestDate !== today) {
    state.dailyHarvestDate = today;
    state.dailyHarvestCount = 0;
  }
  const crop =
    YGGDRASIL_ORCHARD_CROPS[state.harvestsTotal % YGGDRASIL_ORCHARD_CROPS.length] || YGGDRASIL_ORCHARD_CROPS[0];
  if (state.dailyHarvestCount >= YGGDRASIL_DAILY_HARVEST_LIMIT) {
    return { ok: false, crop, remaining: 0, state };
  }
  state.dailyHarvestCount += 1;
  state.harvestsTotal += 1;
  saveYggdrasilState(state);
  return {
    ok: true,
    crop,
    remaining: Math.max(0, YGGDRASIL_DAILY_HARVEST_LIMIT - state.dailyHarvestCount),
    state,
  };
}

export function completeYggdrasilSparDrill(): {
  ok: boolean;
  remaining: number;
  state: YggdrasilHubState;
} {
  const today = todayKey();
  const state = loadYggdrasilState();
  if (state.dailySparDate !== today) {
    state.dailySparDate = today;
    state.dailySparCount = 0;
  }
  if (state.dailySparCount >= YGGDRASIL_DAILY_SPAR_LIMIT) {
    return { ok: false, remaining: 0, state };
  }
  state.dailySparCount += 1;
  state.sparsTotal += 1;
  saveYggdrasilState(state);
  return {
    ok: true,
    remaining: Math.max(0, YGGDRASIL_DAILY_SPAR_LIMIT - state.dailySparCount),
    state,
  };
}

export function claimWellspringFlask(): { claimed: boolean; state: YggdrasilHubState } {
  const today = todayKey();
  const state = loadYggdrasilState();
  if (state.lastWellspringFlaskDate === today) {
    return { claimed: false, state };
  }
  state.lastWellspringFlaskDate = today;
  saveYggdrasilState(state);
  return { claimed: true, state };
}

export function recordYggdrasilPulse(): YggdrasilHubState {
  const state = loadYggdrasilState();
  state.rootPulsesTriggered += 1;
  saveYggdrasilState(state);
  return state;
}
