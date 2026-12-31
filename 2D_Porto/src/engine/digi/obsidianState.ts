import { isCitadelSealUnlocked, unlockCitadelSeal, type DigiCitadelSealId } from './digiCitadelSeals';
import type { BagItemKey } from '../../game/store';

export type ObsidianBossId = 'bryweludramon' | 'fanglongmon_rm' | 'ragnaloardmon';
export type ObsidianOmenBuffKey = 'atk' | 'hp' | 'burst' | 'elixir' | 'crit';
export type ObsidianCharmId = 'ragna_blade' | 'fanglong_horn' | 'brywelud_aegis';
export type ObsidianForgeContractLevel = 1 | 2 | 3 | 4;
export type ObsidianCrucibleHeat = 'stoked' | 'molten' | 'inferno' | 'quenched';
export type ObsidianMiningVeinId = 'basalt_vein' | 'caldera_rift' | 'digizoid_core';

export interface ObsidianOmenDraw {
  date: string;
  id: string;
  title: string;
  buffLabel: string;
  buffKey: ObsidianOmenBuffKey;
}

export interface ObsidianOathInscription {
  id: string;
  text: string;
  date: string;
}

export interface ObsidianDailyTasks {
  date: string;
  forge: boolean;
  crucible: boolean;
  boss: boolean;
  stampClaimed: boolean;
}

export interface ObsidianSanctuaryState {
  forgeTempered: boolean;
  bestForgeQuality: number;
  forgesClearedTotal: number;
  bestForgeStreak: number;
  dailyForgeCount: number;
  dailyForgeDate: string | null;
  bossDefeated: Record<ObsidianBossId, boolean>;
  bossWinsTotal: number;
  gauntletClears: number;
  emberShards: number;
  ownedCharms: Record<ObsidianCharmId, boolean>;
  bondHearts: number;
  lastOfferingDate: string | null;
  emberGiftClaimedDate: string | null;
  omen: ObsidianOmenDraw | null;
  oathInscriptions: ObsidianOathInscription[];
  dailyTasks: ObsidianDailyTasks;
  visitedCitadels: string[];
  masterworkForged: boolean;
  bossBestTurns: Partial<Record<ObsidianBossId, number>>;
  dailyMiningCount: number;
  dailyMiningDate: string | null;
  miningCompletedTotal: number;
}

export interface ObsidianWardenRank {
  title: string;
  tier: number;
  discountPct: number;
  points: number;
  nextAt: number | null;
  color: string;
}

export interface ObsidianShopItem {
  id: string;
  bagKey: BagItemKey;
  iconKey: string;
  name: string;
  desc: string;
  price: number;
}

export interface ObsidianRelicCharmSpec {
  id: ObsidianCharmId;
  iconKey: string;
  name: string;
  costShards: number;
  effectLabel: string;
  desc: string;
}

export interface ObsidianPilgrimageCitadel {
  id: DigiCitadelSealId;
  name: string;
  regionLabel: string;
  coordsLabel: string;
  spawnX: number;
  spawnY: number;
  iconKey: string;
}

export interface ObsidianCrucibleHeatSpec {
  id: ObsidianCrucibleHeat;
  label: string;
  shortTag: string;
  color: string;
  effectSummary: string;
}

export interface ObsidianMiningVeinSpec {
  id: ObsidianMiningVeinId;
  name: string;
  depthLabel: string;
  ventLabel: string;
  iconKey: string;
  rewardMoney: number;
  rewardBp: number;
  rewardItem: BagItemKey;
  rewardItemLabel: string;
  shardChancePct: number;
  desc: string;
}

const OBSIDIAN_STORAGE_KEY = 'digi:obsidian-sanctuary-v1';
export const OBSIDIAN_DAILY_FORGE_LIMIT = 4;
export const OBSIDIAN_DAILY_MINING_LIMIT = 3;

export const OBSIDIAN_CRUCIBLE_HEATS: Record<ObsidianCrucibleHeat, ObsidianCrucibleHeatSpec> = {
  stoked: {
    id: 'stoked',
    label: 'STOKED HEARTH',
    shortTag: 'STOKED',
    color: '#c2410c',
    effectSummary: '+10% ATK/DEF · +10% extra Burst per strike',
  },
  molten: {
    id: 'molten',
    label: 'MOLTEN CRUCIBLE',
    shortTag: 'MOLTEN',
    color: '#ea580c',
    effectSummary: '+25% Champion ATK · +15% Crit Rate',
  },
  inferno: {
    id: 'inferno',
    label: 'INFERNO SURGE',
    shortTag: 'INFERNO',
    color: '#dc2626',
    effectSummary: '+35% Crit Rate · Ember Break hits 1.90× vs Charging Boss',
  },
  quenched: {
    id: 'quenched',
    label: 'QUENCHED AEGIS',
    shortTag: 'QUENCHED',
    color: '#0284c7',
    effectSummary: '+45% Guard Reflect · +30% Magma Elixir heal',
  },
};

export const OBSIDIAN_MINING_VEINS: ReadonlyArray<ObsidianMiningVeinSpec> = [
  {
    id: 'basalt_vein',
    name: 'BASALT VEIN SHAFT',
    depthLabel: '800m · WARM VENT',
    ventLabel: 'STOKED',
    iconKey: 'duskball',
    rewardMoney: 120,
    rewardBp: 3,
    rewardItem: 'duskball',
    rewardItemLabel: 'Dusk Ball',
    shardChancePct: 35,
    desc: 'Delve into cooled basalt seams beneath the foundry for dark spheres and ember ore.',
  },
  {
    id: 'caldera_rift',
    name: 'NW CALDERA RIFT (22,24)',
    depthLabel: '1,900m · MOLTEN FLOW',
    ventLabel: 'MOLTEN',
    iconKey: 'red_shard',
    rewardMoney: 150,
    rewardBp: 4,
    rewardItem: 'red_shard',
    rewardItemLabel: 'Red Shard',
    shardChancePct: 55,
    desc: 'Skim the northwest magma fault beside the hidden warp gate for crimson mineral deposits.',
  },
  {
    id: 'digizoid_core',
    name: 'CHROME DIGIZOID CORE',
    depthLabel: '3,400m · SUPERCRITICAL',
    ventLabel: 'INFERNO',
    iconKey: 'fire_stone',
    rewardMoney: 190,
    rewardBp: 5,
    rewardItem: 'hyper_potion',
    rewardItemLabel: 'Volcanic Hyper Potion',
    shardChancePct: 80,
    desc: 'Excavate deepest Mount Infinity; guarantees +1 Ember Shard once Obsidian Seal awakens!',
  },
];

const SEEDED_OATH_INSCRIPTIONS: ObsidianOathInscription[] = [
  {
    id: 'obs-seed-1',
    text: 'By Durandamon’s edge and BryweLudramon’s shield, Mount Infinity shall never fall.',
    date: 'Foundry Lore',
  },
  {
    id: 'obs-seed-2',
    text: 'Tempered a Dragonblade at 92% Crucible quality — the Furnace Core roared gold!',
    date: 'Warden Note',
  },
];

export const OBSIDIAN_OMEN_POOL: ReadonlyArray<Omit<ObsidianOmenDraw, 'date'>> = [
  {
    id: 'inferno-durandamon',
    title: 'INFERNO · DURANDAMON EDGE',
    buffLabel: '+15% Guardian Strike ATK',
    buffKey: 'atk',
  },
  {
    id: 'basalt-brywelud',
    title: 'BASALT · BRYWELUD BASTION',
    buffLabel: '+25 Champion Max HP',
    buffKey: 'hp',
  },
  {
    id: 'caldera-surge',
    title: 'CALDERA · MAGMA SURGE',
    buffLabel: '+35% Starting Burst Gauge',
    buffKey: 'burst',
  },
  {
    id: 'emberfall-elixir',
    title: 'EMBERFALL · VOLCANIC ELIXIR',
    buffLabel: '+1 Magma Elixir in Boss Arena',
    buffKey: 'elixir',
  },
  {
    id: 'ruin-fang-crit',
    title: 'RUIN FANG · DRAGON CRITICAL',
    buffLabel: '+15% Critical Strike Rate',
    buffKey: 'crit',
  },
];

const OBSIDIAN_RANKS: ReadonlyArray<{ title: string; tier: number; discountPct: number; color: string }> = [
  { title: 'ASH PILGRIM', tier: 1, discountPct: 0, color: '#57534e' },
  { title: 'EMBER SMITH', tier: 2, discountPct: 5, color: '#c2410c' },
  { title: 'BASALT KNIGHT', tier: 3, discountPct: 10, color: '#b91c1c' },
  { title: 'DRAGON FORGEMASTER', tier: 4, discountPct: 15, color: '#7c2d12' },
  { title: 'LEGEND-ARMS SOVEREIGN', tier: 5, discountPct: 25, color: '#b45309' },
];

export const OBSIDIAN_SHOP_ITEMS: ReadonlyArray<ObsidianShopItem> = [
  {
    id: 'obs-hyperpotion',
    bagKey: 'hyper_potion',
    iconKey: 'hyper_potion',
    name: 'VOLCANIC HYPER POTION',
    desc: 'High-potency mineral draught brewed beside Mount Infinity’s magma vents',
    price: 180,
  },
  {
    id: 'obs-fullrestore',
    bagKey: 'full_restore',
    iconKey: 'full_restore',
    name: 'FULL RESTORE',
    desc: 'Supreme dragonfire elixir restoring 100% HP & burning away status ills',
    price: 550,
  },
  {
    id: 'obs-revive',
    bagKey: 'revive',
    iconKey: 'revive',
    name: 'PHOENIX ASH REVIVE',
    desc: 'Ember-infused restorative crystal reviving fainted party companions',
    price: 280,
  },
  {
    id: 'obs-firestone',
    bagKey: 'fire_stone',
    iconKey: 'fire_stone',
    name: 'FIRE STONE',
    desc: 'Radiant magma-core evolutionary stone mined from Obsidian Citadel’s depths',
    price: 600,
  },
  {
    id: 'obs-redshard',
    bagKey: 'red_shard',
    iconKey: 'red_shard',
    name: 'RED SHARD',
    desc: 'Crimson volcanic mineral coveted by Dragon-Armor smiths & collectors',
    price: 450,
  },
  {
    id: 'obs-duskball',
    bagKey: 'duskball',
    iconKey: 'duskball',
    name: 'DUSK BALL',
    desc: 'Heat-forged nocturnal capture sphere tuned for basalt caverns',
    price: 360,
  },
];

export const OBSIDIAN_RELIC_CHARMS: ReadonlyArray<ObsidianRelicCharmSpec> = [
  {
    id: 'ragna_blade',
    iconKey: 'relic_choice_band',
    name: 'DURANDAMON EDGE CHARM',
    costShards: 2,
    effectLabel: '+15% BOSS ARENA ATK',
    desc: 'Channels RagnaLoardmon’s holy greatsword spark into every Champion strike.',
  },
  {
    id: 'fanglong_horn',
    iconKey: 'fire_stone',
    name: 'FANGLONG RUIN HORN',
    costShards: 2,
    effectLabel: '+15% CRIT & +1 ELIXIR',
    desc: 'Fanglongmon RM’s abyssal wyrm horn boosting critical hits & Elixir reserves.',
  },
  {
    id: 'brywelud_aegis',
    iconKey: 'relic_expert_belt',
    name: 'BRYWELUD FLAME AEGIS',
    costShards: 3,
    effectLabel: '+35 HP & 75% GUARD REFLECT',
    desc: 'BryweLudramon’s Chrome Digizoid shield plate fortifying Champion defense.',
  },
];

export const OBSIDIAN_PILGRIMAGE_CITADELS: ReadonlyArray<ObsidianPilgrimageCitadel> = [
  {
    id: 'inferno-citadel',
    name: 'OBSIDIAN CITADEL',
    regionLabel: 'NW · MOUNT INFINITY',
    coordsLabel: '(22, 35)',
    spawnX: 22,
    spawnY: 35,
    iconKey: 'red_shard',
  },
  {
    id: 'zephyr-citadel',
    name: 'SKYWIND CITADEL',
    regionLabel: 'NE · ZEPHYR HIGHLANDS',
    coordsLabel: '(78, 34)',
    spawnX: 78,
    spawnY: 34,
    iconKey: 'dawn_stone',
  },
  {
    id: 'frost-citadel',
    name: 'FROSTSPIRE CITADEL',
    regionLabel: 'SW · FREEZELAND',
    coordsLabel: '(23, 82)',
    spawnX: 23,
    spawnY: 82,
    iconKey: 'blue_shard',
  },
  {
    id: 'celestia-citadel',
    name: 'CELESTIA CITADEL',
    regionLabel: 'SE · NATIVE FOREST',
    coordsLabel: '(76, 81)',
    spawnX: 76,
    spawnY: 81,
    iconKey: 'star_piece',
  },
];

function todayKey(): string {
  try {
    return new Date().toISOString().slice(0, 10);
  } catch {
    return 'today';
  }
}

function defaultDailyTasks(today = todayKey()): ObsidianDailyTasks {
  return {
    date: today,
    forge: false,
    crucible: false,
    boss: false,
    stampClaimed: false,
  };
}

function defaultObsidianState(): ObsidianSanctuaryState {
  const today = todayKey();
  return {
    forgeTempered: false,
    bestForgeQuality: 0,
    forgesClearedTotal: 0,
    bestForgeStreak: 0,
    dailyForgeCount: 0,
    dailyForgeDate: today,
    bossDefeated: {
      bryweludramon: false,
      fanglongmon_rm: false,
      ragnaloardmon: false,
    },
    bossWinsTotal: 0,
    gauntletClears: 0,
    emberShards: 0,
    ownedCharms: {
      ragna_blade: false,
      fanglong_horn: false,
      brywelud_aegis: false,
    },
    bondHearts: 0,
    lastOfferingDate: null,
    emberGiftClaimedDate: null,
    omen: null,
    oathInscriptions: [...SEEDED_OATH_INSCRIPTIONS],
    dailyTasks: defaultDailyTasks(today),
    visitedCitadels: ['inferno-citadel'],
    masterworkForged: false,
    bossBestTurns: {},
    dailyMiningCount: 0,
    dailyMiningDate: today,
    miningCompletedTotal: 0,
  };
}

function notifyObsidianUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('digi:obsidian-updated'));
  }
}

export function loadObsidianState(): ObsidianSanctuaryState {
  const base = defaultObsidianState();
  const today = todayKey();
  if (typeof window === 'undefined' || !window.localStorage) {
    return base;
  }
  try {
    const raw = window.localStorage.getItem(OBSIDIAN_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<ObsidianSanctuaryState>;
    const oaths = Array.isArray(parsed.oathInscriptions)
      ? parsed.oathInscriptions
          .filter(
            (w): w is ObsidianOathInscription =>
              !!w && typeof w.id === 'string' && typeof w.text === 'string' && typeof w.date === 'string'
          )
          .slice(0, 8)
      : base.oathInscriptions;
    const visited = Array.isArray(parsed.visitedCitadels)
      ? Array.from(new Set(['inferno-citadel', ...parsed.visitedCitadels.filter((v) => typeof v === 'string')]))
      : base.visitedCitadels;

    const dt = parsed.dailyTasks;
    const dailyTasks: ObsidianDailyTasks =
      dt && dt.date === today
        ? {
            date: today,
            forge: Boolean(dt.forge),
            crucible: Boolean(dt.crucible),
            boss: Boolean(dt.boss),
            stampClaimed: Boolean(dt.stampClaimed),
          }
        : defaultDailyTasks(today);

    const sameForgeDay = parsed.dailyForgeDate === today;
    const sameMiningDay = parsed.dailyMiningDate === today;
    const rawBestTurns = parsed.bossBestTurns;
    const bossBestTurns: Partial<Record<ObsidianBossId, number>> = {};
    if (rawBestTurns && typeof rawBestTurns === 'object') {
      for (const id of ['bryweludramon', 'fanglongmon_rm', 'ragnaloardmon'] as const) {
        const val = rawBestTurns[id];
        if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
          bossBestTurns[id] = Math.round(val);
        }
      }
    }

    return {
      forgeTempered: Boolean(parsed.forgeTempered),
      bestForgeQuality: typeof parsed.bestForgeQuality === 'number' ? parsed.bestForgeQuality : 0,
      forgesClearedTotal: typeof parsed.forgesClearedTotal === 'number' ? parsed.forgesClearedTotal : 0,
      bestForgeStreak: typeof parsed.bestForgeStreak === 'number' ? parsed.bestForgeStreak : 0,
      dailyForgeCount: sameForgeDay && typeof parsed.dailyForgeCount === 'number' ? parsed.dailyForgeCount : 0,
      dailyForgeDate: today,
      bossDefeated: {
        bryweludramon: Boolean(parsed.bossDefeated?.bryweludramon),
        fanglongmon_rm: Boolean(parsed.bossDefeated?.fanglongmon_rm),
        ragnaloardmon: Boolean(parsed.bossDefeated?.ragnaloardmon),
      },
      bossWinsTotal: typeof parsed.bossWinsTotal === 'number' ? parsed.bossWinsTotal : 0,
      gauntletClears: typeof parsed.gauntletClears === 'number' ? parsed.gauntletClears : 0,
      emberShards: typeof parsed.emberShards === 'number' ? parsed.emberShards : 0,
      ownedCharms: {
        ragna_blade: Boolean(parsed.ownedCharms?.ragna_blade),
        fanglong_horn: Boolean(parsed.ownedCharms?.fanglong_horn),
        brywelud_aegis: Boolean(parsed.ownedCharms?.brywelud_aegis),
      },
      bondHearts: typeof parsed.bondHearts === 'number' ? Math.max(0, Math.min(5, parsed.bondHearts)) : 0,
      lastOfferingDate: typeof parsed.lastOfferingDate === 'string' ? parsed.lastOfferingDate : null,
      emberGiftClaimedDate:
        typeof parsed.emberGiftClaimedDate === 'string' ? parsed.emberGiftClaimedDate : null,
      omen: parsed.omen && typeof parsed.omen.id === 'string' ? parsed.omen : null,
      oathInscriptions: oaths.length > 0 ? oaths : base.oathInscriptions,
      dailyTasks,
      visitedCitadels: visited,
      masterworkForged: Boolean(parsed.masterworkForged),
      bossBestTurns,
      dailyMiningCount: sameMiningDay && typeof parsed.dailyMiningCount === 'number' ? parsed.dailyMiningCount : 0,
      dailyMiningDate: today,
      miningCompletedTotal: typeof parsed.miningCompletedTotal === 'number' ? parsed.miningCompletedTotal : 0,
    };
  } catch {
    return base;
  }
}

export function saveObsidianState(state: ObsidianSanctuaryState): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(OBSIDIAN_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }
  notifyObsidianUpdated();
}

export function getObsidianWardenRank(state: ObsidianSanctuaryState): ObsidianWardenRank {
  const charmCount = Object.values(state.ownedCharms).filter(Boolean).length;
  const bossCount = Object.values(state.bossDefeated).filter(Boolean).length;
  const points =
    (state.forgeTempered ? 2 : 0) +
    (state.masterworkForged ? 1 : 0) +
    Math.min(4, state.forgesClearedTotal) +
    bossCount * 2 +
    state.gauntletClears * 2 +
    charmCount +
    state.bondHearts +
    (state.miningCompletedTotal > 0 ? 1 : 0) +
    (state.oathInscriptions.length > SEEDED_OATH_INSCRIPTIONS.length ? 1 : 0);

  const thresholds = [0, 3, 7, 12, 18];
  let idx = 0;
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (points >= thresholds[i]) {
      idx = i;
      break;
    }
  }
  const spec = OBSIDIAN_RANKS[idx];
  return {
    ...spec,
    points,
    nextAt: idx < thresholds.length - 1 ? thresholds[idx + 1] : null,
  };
}

export function recordObsidianForgeWin(
  contractLevel: ObsidianForgeContractLevel,
  qualityPct: number,
  streak: number
): {
  state: ObsidianSanctuaryState;
  rewardedDaily: boolean;
  firstTemper: boolean;
  shardEarned: boolean;
  shardsAwarded: number;
} {
  const state = loadObsidianState();
  const today = todayKey();
  if (state.dailyForgeDate !== today) {
    state.dailyForgeCount = 0;
    state.dailyForgeDate = today;
  }
  const firstTemper = !state.forgeTempered;
  state.forgeTempered = true;
  if (contractLevel === 4) {
    state.masterworkForged = true;
  }
  state.bestForgeQuality = Math.max(state.bestForgeQuality, Math.round(qualityPct));
  state.forgesClearedTotal += 1;
  state.bestForgeStreak = Math.max(state.bestForgeStreak, streak);
  state.dailyTasks.forge = true;

  const rewardedDaily = state.dailyForgeCount < OBSIDIAN_DAILY_FORGE_LIMIT;
  if (rewardedDaily) {
    state.dailyForgeCount += 1;
  }
  const shardsAwarded = contractLevel === 4 ? 2 : contractLevel >= 2 || firstTemper ? 1 : 0;
  const shardEarned = shardsAwarded > 0;
  if (shardEarned) {
    state.emberShards += shardsAwarded;
  }
  saveObsidianState(state);
  return { state, rewardedDaily, firstTemper, shardEarned, shardsAwarded };
}

export function recordObsidianBossWin(
  bossId: ObsidianBossId,
  isFullGauntletClear = false,
  turnsTaken?: number
): { state: ObsidianSanctuaryState; newlyAwakenedSeal: boolean; shardsAwarded: number } {
  const state = loadObsidianState();
  state.bossDefeated[bossId] = true;
  state.bossWinsTotal += 1;
  state.dailyTasks.boss = true;

  if (typeof turnsTaken === 'number' && Number.isFinite(turnsTaken) && turnsTaken > 0) {
    const rounded = Math.max(1, Math.round(turnsTaken));
    const prevBest = state.bossBestTurns[bossId];
    if (!prevBest || rounded < prevBest) {
      state.bossBestTurns[bossId] = rounded;
    }
  }

  let shardsAwarded = bossId === 'ragnaloardmon' ? 2 : 1;
  if (isFullGauntletClear) {
    state.gauntletClears += 1;
    shardsAwarded += 1;
  }
  state.emberShards += shardsAwarded;
  saveObsidianState(state);

  const allThree =
    state.bossDefeated.bryweludramon &&
    state.bossDefeated.fanglongmon_rm &&
    state.bossDefeated.ragnaloardmon;
  let newlyAwakenedSeal = false;
  if (bossId === 'ragnaloardmon' || allThree) {
    newlyAwakenedSeal = unlockCitadelSeal('inferno-citadel');
  }
  return { state, newlyAwakenedSeal, shardsAwarded };
}

export function drawObsidianOmen(): {
  state: ObsidianSanctuaryState;
  omen: ObsidianOmenDraw;
  alreadyDrawn: boolean;
} {
  const state = loadObsidianState();
  const today = todayKey();
  if (state.omen && state.omen.date === today) {
    return { state, omen: state.omen, alreadyDrawn: true };
  }
  const pick = OBSIDIAN_OMEN_POOL[Math.floor(Math.random() * OBSIDIAN_OMEN_POOL.length)];
  const omen: ObsidianOmenDraw = { ...pick, date: today };
  state.omen = omen;
  state.dailyTasks.crucible = true;
  saveObsidianState(state);
  return { state, omen, alreadyDrawn: false };
}

export function addObsidianOathInscription(rawText: string): ObsidianSanctuaryState {
  const cleaned = rawText.trim().slice(0, 80);
  const state = loadObsidianState();
  if (!cleaned) return state;
  const entry: ObsidianOathInscription = {
    id: `oath-${Date.now().toString(36)}`,
    text: cleaned,
    date: todayKey(),
  };
  state.oathInscriptions = [entry, ...state.oathInscriptions].slice(0, 8);
  state.dailyTasks.crucible = true;
  saveObsidianState(state);
  return state;
}

export function offerObsidianEmber(): { state: ObsidianSanctuaryState; offeredToday: boolean } {
  const state = loadObsidianState();
  const today = todayKey();
  if (state.lastOfferingDate === today) {
    return { state, offeredToday: false };
  }
  state.lastOfferingDate = today;
  state.bondHearts = Math.min(5, state.bondHearts + 1);
  state.dailyTasks.crucible = true;
  saveObsidianState(state);
  return { state, offeredToday: true };
}

export function claimRagnaEmberGift(): { state: ObsidianSanctuaryState; claimed: boolean } {
  const state = loadObsidianState();
  const today = todayKey();
  if (state.bondHearts < 3 || state.emberGiftClaimedDate === today) {
    return { state, claimed: false };
  }
  state.emberGiftClaimedDate = today;
  state.emberShards += 1;
  saveObsidianState(state);
  return { state, claimed: true };
}

export function forgeObsidianCharm(charmId: ObsidianCharmId): {
  ok: boolean;
  reason?: 'owned' | 'shards';
  state: ObsidianSanctuaryState;
} {
  const spec = OBSIDIAN_RELIC_CHARMS.find((c) => c.id === charmId);
  const state = loadObsidianState();
  if (!spec) return { ok: false, state };
  if (state.ownedCharms[charmId]) return { ok: false, reason: 'owned', state };
  if (state.emberShards < spec.costShards) return { ok: false, reason: 'shards', state };
  state.emberShards -= spec.costShards;
  state.ownedCharms[charmId] = true;
  saveObsidianState(state);
  return { ok: true, state };
}

export function claimObsidianDailyStamp(): { state: ObsidianSanctuaryState; claimed: boolean } {
  const state = loadObsidianState();
  const dt = state.dailyTasks;
  if (!dt.forge || !dt.crucible || !dt.boss || dt.stampClaimed) {
    return { state, claimed: false };
  }
  dt.stampClaimed = true;
  state.emberShards += 2;
  saveObsidianState(state);
  return { state, claimed: true };
}

export function recordObsidianCitadelWarp(citadelId: string): ObsidianSanctuaryState {
  const state = loadObsidianState();
  if (!state.visitedCitadels.includes(citadelId)) {
    state.visitedCitadels.push(citadelId);
    saveObsidianState(state);
  }
  return state;
}

export function mineObsidianVein(veinId: ObsidianMiningVeinId): {
  ok: boolean;
  reason?: 'limit' | 'invalid';
  state: ObsidianSanctuaryState;
  spec?: ObsidianMiningVeinSpec;
  shardAwarded: number;
} {
  const spec = OBSIDIAN_MINING_VEINS.find((v) => v.id === veinId);
  const state = loadObsidianState();
  if (!spec) return { ok: false, reason: 'invalid', state, shardAwarded: 0 };

  const today = todayKey();
  if (state.dailyMiningDate !== today) {
    state.dailyMiningCount = 0;
    state.dailyMiningDate = today;
  }
  if (state.dailyMiningCount >= OBSIDIAN_DAILY_MINING_LIMIT) {
    return { ok: false, reason: 'limit', state, spec, shardAwarded: 0 };
  }

  const firstMine = state.miningCompletedTotal === 0;
  state.dailyMiningCount += 1;
  state.miningCompletedTotal += 1;
  state.dailyTasks.crucible = true;

  const guaranteedCoreShard = veinId === 'digizoid_core' && isCitadelSealUnlocked('inferno-citadel');
  const gotShard = firstMine || guaranteedCoreShard || Math.random() * 100 < spec.shardChancePct;
  const shardAwarded = gotShard ? 1 : 0;
  if (shardAwarded > 0) {
    state.emberShards += shardAwarded;
  }

  saveObsidianState(state);
  return { ok: true, state, spec, shardAwarded };
}

export function getObsidianConvergenceCount(): { unlocked: number; total: number; allAwakened: boolean } {
  const total = OBSIDIAN_PILGRIMAGE_CITADELS.length;
  const unlocked = OBSIDIAN_PILGRIMAGE_CITADELS.filter((c) => isCitadelSealUnlocked(c.id)).length;
  return { unlocked, total, allAwakened: unlocked >= total };
}
