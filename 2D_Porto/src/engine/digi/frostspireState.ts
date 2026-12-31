import { isCitadelSealUnlocked, unlockCitadelSeal, type DigiCitadelSealId } from './digiCitadelSeals';
import type { BagItemKey } from '../../game/store';

export type FrostspireBossId = 'fenriloogamon_tm' | 'gaspiritamon' | 'gracenovamon';
export type FrostspireDivinationBuffKey = 'atk' | 'hp' | 'burst' | 'elixir' | 'crit';
export type FrostspireCharmId = 'aurora_prism' | 'fenrir_fang' | 'gaspirit_aegis';
export type FrostspireOrganTier = 3 | 4 | 5 | 6;
export type FrostspireAuroraPhase = 'aurora' | 'blizzard' | 'solstice' | 'permafrost';
export type FrostspireExpeditionId = 'frozen_fjord' | 'sw_islet_lighthouse' | 'polar_zenith_rift';

export interface FrostspireDivinationDraw {
  date: string;
  id: string;
  title: string;
  buffLabel: string;
  buffKey: FrostspireDivinationBuffKey;
}

export interface FrostspireRuneWish {
  id: string;
  text: string;
  date: string;
}

export interface FrostspireDailyTasks {
  date: string;
  organ: boolean;
  divination: boolean;
  boss: boolean;
  stampClaimed: boolean;
}

export interface FrostspireSanctuaryState {
  organHarmonized: boolean;
  masterworkOrganCleared: boolean;
  bestOrganScore: number;
  organsClearedTotal: number;
  bestOrganStreak: number;
  dailyOrganCount: number;
  dailyOrganDate: string | null;
  bossDefeated: Record<FrostspireBossId, boolean>;
  bossBestTurns: Partial<Record<FrostspireBossId, number>>;
  bossWinsTotal: number;
  gauntletClears: number;
  frostShards: number;
  ownedCharms: Record<FrostspireCharmId, boolean>;
  bondHearts: number;
  lastOfferingDate: string | null;
  auroraGiftClaimedDate: string | null;
  divination: FrostspireDivinationDraw | null;
  runeWishes: FrostspireRuneWish[];
  dailyTasks: FrostspireDailyTasks;
  visitedCitadels: string[];
  dailyExpeditionCount: number;
  dailyExpeditionDate: string | null;
  expeditionsCompletedTotal: number;
}

export interface FrostspireSentinelRank {
  title: string;
  tier: number;
  discountPct: number;
  points: number;
  nextAt: number | null;
  color: string;
}

export interface FrostspireShopItem {
  id: string;
  bagKey: BagItemKey;
  iconKey: string;
  name: string;
  desc: string;
  price: number;
}

export interface FrostspireRelicCharmSpec {
  id: FrostspireCharmId;
  iconKey: string;
  name: string;
  costShards: number;
  effectLabel: string;
  desc: string;
}

export interface FrostspirePilgrimageCitadel {
  id: DigiCitadelSealId;
  name: string;
  regionLabel: string;
  coordsLabel: string;
  spawnX: number;
  spawnY: number;
  iconKey: string;
}

const FROSTSPIRE_STORAGE_KEY = 'digi:frostspire-sanctuary-v1';
export const FROSTSPIRE_DAILY_ORGAN_LIMIT = 4;
export const FROSTSPIRE_DAILY_EXPEDITION_LIMIT = 3;

export interface FrostspireAuroraPhaseSpec {
  id: FrostspireAuroraPhase;
  label: string;
  shortLabel: string;
  effectNote: string;
  color: string;
  bgTint: string;
}

export const FROSTSPIRE_AURORA_PHASES: ReadonlyArray<FrostspireAuroraPhaseSpec> = [
  {
    id: 'aurora',
    label: 'AURORA BOREALIS',
    shortLabel: 'BOREALIS',
    effectNote: '+15% Burst Gain · +10% Crit',
    color: '#38bdf8',
    bgTint: '#0c4a6e',
  },
  {
    id: 'blizzard',
    label: 'POLAR BLIZZARD',
    shortLabel: 'BLIZZARD',
    effectNote: '+20% Boss ATK · +25% Break & Counter',
    color: '#7dd3fc',
    bgTint: '#1e3a8a',
  },
  {
    id: 'solstice',
    label: 'TWIN-STAR SOLSTICE',
    shortLabel: 'SOLSTICE',
    effectNote: '+20% Champion ATK · +15% Boss ATK',
    color: '#fde047',
    bgTint: '#581c87',
  },
  {
    id: 'permafrost',
    label: 'PERMAFROST CALM',
    shortLabel: 'PERMAFROST',
    effectNote: '-20% Incoming DMG · +25% Heal Power',
    color: '#2dd4bf',
    bgTint: '#0f766e',
  },
];

export interface FrostspireExpeditionSpec {
  id: FrostspireExpeditionId;
  name: string;
  regionTag: string;
  iconKey: string;
  bagKey: BagItemKey;
  itemLabel: string;
  rewardMoney: number;
  rewardBp: number;
  shardChance: number;
  guaranteedShardIfSeal?: boolean;
  desc: string;
}

export const FROSTSPIRE_EXPEDITIONS: ReadonlyArray<FrostspireExpeditionSpec> = [
  {
    id: 'frozen_fjord',
    name: 'FROZEN FJORD WATCH',
    regionTag: 'FREEZELAND COAST',
    iconKey: 'ultraball',
    bagKey: 'fresh_water',
    itemLabel: 'Glacier Spring Water',
    rewardMoney: 120,
    rewardBp: 3,
    shardChance: 0.35,
    desc: 'Scout Freezeland’s frost cliffs for thermal spring flasks & Frost Shards.',
  },
  {
    id: 'sw_islet_lighthouse',
    name: 'SW AURORA ISLET (23,93)',
    regionTag: 'OFFSHORE WARP ISLET',
    iconKey: 'blue_shard',
    bagKey: 'blue_shard',
    itemLabel: 'Blue Shard',
    rewardMoney: 150,
    rewardBp: 4,
    shardChance: 0.55,
    desc: 'Survey the hidden Polar Warp Islet behind Frostspire for shimmering shards.',
  },
  {
    id: 'polar_zenith_rift',
    name: 'POLAR ZENITH OBSERVATORY',
    regionTag: 'NW ASTRONOMY DOME',
    iconKey: 'water_stone',
    bagKey: 'water_stone',
    itemLabel: 'Water Stone',
    rewardMoney: 190,
    rewardBp: 5,
    shardChance: 0.8,
    guaranteedShardIfSeal: true,
    desc: 'Align the brass telescope to Freezeland’s zenith (guaranteed Frost Shard once Seal awakes!).',
  },
];

const SEEDED_RUNE_WISHES: FrostspireRuneWish[] = [
  {
    id: 'frz-seed-1',
    text: 'May the Polar Aurora shield Freezeland beneath GraceNovamon’s twin stars.',
    date: 'Cathedral Lore',
  },
  {
    id: 'frz-seed-2',
    text: 'Chimed all five Glacier Crystals — Fenriloogamon’s blade frost hums in harmony!',
    date: 'Sentinel Note',
  },
];

export const FROSTSPIRE_DIVINATION_POOL: ReadonlyArray<Omit<FrostspireDivinationDraw, 'date'>> = [
  {
    id: 'zenith-aurora',
    title: 'ZENITH · AURORA CORONA',
    buffLabel: '+15% Guardian Strike ATK',
    buffKey: 'atk',
  },
  {
    id: 'permafrost-aegis',
    title: 'AEGIS · PERMAFROST BASTION',
    buffLabel: '+20% Champion Max HP',
    buffKey: 'hp',
  },
  {
    id: 'solstice-surge',
    title: 'SOLSTICE · PRISM RESONANCE',
    buffLabel: '+35% Starting Burst Gauge',
    buffKey: 'burst',
  },
  {
    id: 'glacial-spring',
    title: 'WELLSPRING · CRYO ELIXIR',
    buffLabel: '+1 Glacier Elixir in Boss Arena',
    buffKey: 'elixir',
  },
  {
    id: 'polar-fang',
    title: 'WOLF STAR · POLAR CRITICAL',
    buffLabel: '+15% Critical Strike Rate',
    buffKey: 'crit',
  },
];

const FROSTSPIRE_RANKS: ReadonlyArray<{ title: string; tier: number; discountPct: number; color: string }> = [
  { title: 'POLAR PILGRIM', tier: 1, discountPct: 0, color: '#475569' },
  { title: 'FROST ACOLYTE', tier: 2, discountPct: 5, color: '#0369a1' },
  { title: 'GLACIER KNIGHT', tier: 3, discountPct: 10, color: '#1d4ed8' },
  { title: 'AURORA WARDEN', tier: 4, discountPct: 15, color: '#6d28d9' },
  { title: 'SOVEREIGN SENTINEL', tier: 5, discountPct: 25, color: '#b45309' },
];

export const FROSTSPIRE_SHOP_ITEMS: ReadonlyArray<FrostspireShopItem> = [
  {
    id: 'frz-freshwater',
    bagKey: 'fresh_water',
    iconKey: 'fresh_water',
    name: 'GLACIER SPRING WATER',
    desc: 'Crisp meltwater drawn from Freezeland’s thermal cavern springs',
    price: 90,
  },
  {
    id: 'frz-fullrestore',
    bagKey: 'full_restore',
    iconKey: 'full_restore',
    name: 'FULL RESTORE',
    desc: 'Supreme aurora elixir restoring 100% HP & curing frostbite status',
    price: 550,
  },
  {
    id: 'frz-revive',
    bagKey: 'revive',
    iconKey: 'revive',
    name: 'REVIVE',
    desc: 'Crystalline frost herb reviving fainted party companions',
    price: 280,
  },
  {
    id: 'frz-waterstone',
    bagKey: 'water_stone',
    iconKey: 'water_stone',
    name: 'WATER STONE',
    desc: 'Deep azure cathedral crystal coveted by cryo & sea companions',
    price: 600,
  },
  {
    id: 'frz-blueshard',
    bagKey: 'blue_shard',
    iconKey: 'blue_shard',
    name: 'BLUE SHARD',
    desc: 'Shimmering glacial prism fragment mined beneath Frostspire',
    price: 450,
  },
  {
    id: 'frz-ultraball',
    bagKey: 'ultraball',
    iconKey: 'ultraball',
    name: 'ULTRA BALL',
    desc: 'High-grade insulated capture sphere for snowy expeditions',
    price: 420,
  },
];

export const FROSTSPIRE_RELIC_CHARMS: ReadonlyArray<FrostspireRelicCharmSpec> = [
  {
    id: 'aurora_prism',
    iconKey: 'blue_shard',
    name: 'AURORA ROSE PRISM CHARM',
    costShards: 2,
    effectLabel: '+15% BOSS ARENA ATK',
    desc: 'Refracts GraceNovamon’s Rose Window light into every Champion strike.',
  },
  {
    id: 'fenrir_fang',
    iconKey: 'shell_bell',
    name: 'FENRIR FROST-FANG CHARM',
    costShards: 2,
    effectLabel: '+15% CRIT & +1 ELIXIR',
    desc: 'Fenriloogamon’s winter blade talisman boosting critical hits & Elixir stock.',
  },
  {
    id: 'gaspirit_aegis',
    iconKey: 'relic_focus_sash',
    name: 'GASPIRIT GLACIER AEGIS',
    costShards: 3,
    effectLabel: '+35 HP & 75% GUARD REFLECT',
    desc: 'Gaspiritamon’s runic fur-shield fortifying Champion bastion defense.',
  },
];

export const FROSTSPIRE_PILGRIMAGE_CITADELS: ReadonlyArray<FrostspirePilgrimageCitadel> = [
  {
    id: 'inferno-citadel',
    name: 'OBSIDIAN CITADEL',
    regionLabel: 'NW · MOUNT INFINITY',
    coordsLabel: '(22, 37)',
    spawnX: 22,
    spawnY: 37,
    iconKey: 'red_shard',
  },
  {
    id: 'zephyr-citadel',
    name: 'SKYWIND CITADEL',
    regionLabel: 'NE · ZEPHYR HIGHLANDS',
    coordsLabel: '(78, 36)',
    spawnX: 78,
    spawnY: 36,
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

function defaultDailyTasks(today = todayKey()): FrostspireDailyTasks {
  return {
    date: today,
    organ: false,
    divination: false,
    boss: false,
    stampClaimed: false,
  };
}

function defaultFrostspireState(): FrostspireSanctuaryState {
  const today = todayKey();
  return {
    organHarmonized: false,
    masterworkOrganCleared: false,
    bestOrganScore: 0,
    organsClearedTotal: 0,
    bestOrganStreak: 0,
    dailyOrganCount: 0,
    dailyOrganDate: today,
    bossDefeated: {
      fenriloogamon_tm: false,
      gaspiritamon: false,
      gracenovamon: false,
    },
    bossBestTurns: {},
    bossWinsTotal: 0,
    gauntletClears: 0,
    frostShards: 0,
    ownedCharms: {
      aurora_prism: false,
      fenrir_fang: false,
      gaspirit_aegis: false,
    },
    bondHearts: 0,
    lastOfferingDate: null,
    auroraGiftClaimedDate: null,
    divination: null,
    runeWishes: [...SEEDED_RUNE_WISHES],
    dailyTasks: defaultDailyTasks(today),
    visitedCitadels: ['frost-citadel'],
    dailyExpeditionCount: 0,
    dailyExpeditionDate: today,
    expeditionsCompletedTotal: 0,
  };
}

function notifyFrostspireUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('digi:frostspire-updated'));
  }
}

export function loadFrostspireState(): FrostspireSanctuaryState {
  const base = defaultFrostspireState();
  const today = todayKey();
  if (typeof window === 'undefined' || !window.localStorage) {
    return base;
  }
  try {
    const raw = window.localStorage.getItem(FROSTSPIRE_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<FrostspireSanctuaryState>;
    const wishes = Array.isArray(parsed.runeWishes)
      ? parsed.runeWishes
          .filter(
            (w): w is FrostspireRuneWish =>
              !!w && typeof w.id === 'string' && typeof w.text === 'string' && typeof w.date === 'string'
          )
          .slice(0, 8)
      : base.runeWishes;
    const visited = Array.isArray(parsed.visitedCitadels)
      ? Array.from(new Set(['frost-citadel', ...parsed.visitedCitadels.filter((v) => typeof v === 'string')]))
      : base.visitedCitadels;

    const dt = parsed.dailyTasks;
    const dailyTasks: FrostspireDailyTasks =
      dt && dt.date === today
        ? {
            date: today,
            organ: Boolean(dt.organ),
            divination: Boolean(dt.divination),
            boss: Boolean(dt.boss),
            stampClaimed: Boolean(dt.stampClaimed),
          }
        : defaultDailyTasks(today);

    const sameOrganDay = parsed.dailyOrganDate === today;
    const sameExpDay = parsed.dailyExpeditionDate === today;
    const bestTurns: Partial<Record<FrostspireBossId, number>> = {};
    for (const k of ['fenriloogamon_tm', 'gaspiritamon', 'gracenovamon'] as const) {
      const val = parsed.bossBestTurns?.[k];
      if (typeof val === 'number' && val > 0) bestTurns[k] = val;
    }

    return {
      organHarmonized: Boolean(parsed.organHarmonized),
      masterworkOrganCleared: Boolean(parsed.masterworkOrganCleared),
      bestOrganScore: typeof parsed.bestOrganScore === 'number' ? parsed.bestOrganScore : 0,
      organsClearedTotal: typeof parsed.organsClearedTotal === 'number' ? parsed.organsClearedTotal : 0,
      bestOrganStreak: typeof parsed.bestOrganStreak === 'number' ? parsed.bestOrganStreak : 0,
      dailyOrganCount: sameOrganDay && typeof parsed.dailyOrganCount === 'number' ? parsed.dailyOrganCount : 0,
      dailyOrganDate: today,
      bossDefeated: {
        fenriloogamon_tm: Boolean(parsed.bossDefeated?.fenriloogamon_tm),
        gaspiritamon: Boolean(parsed.bossDefeated?.gaspiritamon),
        gracenovamon: Boolean(parsed.bossDefeated?.gracenovamon),
      },
      bossBestTurns: bestTurns,
      bossWinsTotal: typeof parsed.bossWinsTotal === 'number' ? parsed.bossWinsTotal : 0,
      gauntletClears: typeof parsed.gauntletClears === 'number' ? parsed.gauntletClears : 0,
      frostShards: typeof parsed.frostShards === 'number' ? parsed.frostShards : 0,
      ownedCharms: {
        aurora_prism: Boolean(parsed.ownedCharms?.aurora_prism),
        fenrir_fang: Boolean(parsed.ownedCharms?.fenrir_fang),
        gaspirit_aegis: Boolean(parsed.ownedCharms?.gaspirit_aegis),
      },
      bondHearts: typeof parsed.bondHearts === 'number' ? Math.max(0, Math.min(5, parsed.bondHearts)) : 0,
      lastOfferingDate: typeof parsed.lastOfferingDate === 'string' ? parsed.lastOfferingDate : null,
      auroraGiftClaimedDate:
        typeof parsed.auroraGiftClaimedDate === 'string' ? parsed.auroraGiftClaimedDate : null,
      divination: parsed.divination && typeof parsed.divination.id === 'string' ? parsed.divination : null,
      runeWishes: wishes.length > 0 ? wishes : base.runeWishes,
      dailyTasks,
      visitedCitadels: visited,
      dailyExpeditionCount: sameExpDay && typeof parsed.dailyExpeditionCount === 'number' ? parsed.dailyExpeditionCount : 0,
      dailyExpeditionDate: today,
      expeditionsCompletedTotal: typeof parsed.expeditionsCompletedTotal === 'number' ? parsed.expeditionsCompletedTotal : 0,
    };
  } catch {
    return base;
  }
}

export function saveFrostspireState(state: FrostspireSanctuaryState): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(FROSTSPIRE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }
  notifyFrostspireUpdated();
}

export function getFrostspireConvergenceCount(): number {
  const seals: readonly DigiCitadelSealId[] = [
    'inferno-citadel',
    'zephyr-citadel',
    'frost-citadel',
    'celestia-citadel',
  ];
  return seals.filter((id) => isCitadelSealUnlocked(id)).length;
}

export function getFrostspireSentinelRank(state: FrostspireSanctuaryState): FrostspireSentinelRank {
  const charmCount = Object.values(state.ownedCharms).filter(Boolean).length;
  const bossCount = Object.values(state.bossDefeated).filter(Boolean).length;
  const points =
    (state.organHarmonized ? 2 : 0) +
    (state.masterworkOrganCleared ? 2 : 0) +
    Math.min(4, state.organsClearedTotal) +
    bossCount * 2 +
    state.gauntletClears * 2 +
    charmCount +
    state.bondHearts +
    Math.min(2, Math.floor(state.expeditionsCompletedTotal / 2)) +
    (state.runeWishes.length > SEEDED_RUNE_WISHES.length ? 1 : 0);

  const thresholds = [0, 3, 7, 12, 18];
  let idx = 0;
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (points >= thresholds[i]) {
      idx = i;
      break;
    }
  }
  const spec = FROSTSPIRE_RANKS[idx];
  return {
    ...spec,
    points,
    nextAt: idx < thresholds.length - 1 ? thresholds[idx + 1] : null,
  };
}

export function recordFrostspireOrganWin(
  tierNotes: number,
  streak: number
): {
  state: FrostspireSanctuaryState;
  rewardedDaily: boolean;
  firstHarmony: boolean;
  shardEarned: boolean;
  shardsAwarded: number;
  masterworkUnlocked: boolean;
} {
  const state = loadFrostspireState();
  const today = todayKey();
  if (state.dailyOrganDate !== today) {
    state.dailyOrganCount = 0;
    state.dailyOrganDate = today;
  }
  const firstHarmony = !state.organHarmonized;
  const masterworkUnlocked = tierNotes >= 6 && !state.masterworkOrganCleared;
  state.organHarmonized = true;
  if (tierNotes >= 6) {
    state.masterworkOrganCleared = true;
  }
  state.bestOrganScore = Math.max(state.bestOrganScore, tierNotes);
  state.organsClearedTotal += 1;
  state.bestOrganStreak = Math.max(state.bestOrganStreak, streak);
  state.dailyTasks.organ = true;

  const rewardedDaily = state.dailyOrganCount < FROSTSPIRE_DAILY_ORGAN_LIMIT;
  if (rewardedDaily) {
    state.dailyOrganCount += 1;
  }
  const shardsAwarded = tierNotes >= 6 ? 2 : tierNotes >= 4 || firstHarmony ? 1 : 0;
  const shardEarned = shardsAwarded > 0;
  if (shardEarned) {
    state.frostShards += shardsAwarded;
  }
  saveFrostspireState(state);
  return { state, rewardedDaily, firstHarmony, shardEarned, shardsAwarded, masterworkUnlocked };
}

export function recordFrostspireBossWin(
  bossId: FrostspireBossId,
  isFullGauntletClear = false,
  turnsTaken?: number
): { state: FrostspireSanctuaryState; newlyAwakenedSeal: boolean; shardsAwarded: number } {
  const state = loadFrostspireState();
  state.bossDefeated[bossId] = true;
  state.bossWinsTotal += 1;
  state.dailyTasks.boss = true;
  if (typeof turnsTaken === 'number' && turnsTaken > 0) {
    const prev = state.bossBestTurns[bossId];
    state.bossBestTurns[bossId] = prev ? Math.min(prev, turnsTaken) : turnsTaken;
  }

  let shardsAwarded = bossId === 'gracenovamon' ? 2 : 1;
  if (isFullGauntletClear) {
    state.gauntletClears += 1;
    shardsAwarded += 1;
  }
  state.frostShards += shardsAwarded;
  saveFrostspireState(state);

  const allThree =
    state.bossDefeated.fenriloogamon_tm &&
    state.bossDefeated.gaspiritamon &&
    state.bossDefeated.gracenovamon;
  let newlyAwakenedSeal = false;
  if (bossId === 'gracenovamon' || allThree) {
    newlyAwakenedSeal = unlockCitadelSeal('frost-citadel');
  }
  return { state, newlyAwakenedSeal, shardsAwarded };
}

export function dispatchFrostspireExpedition(id: FrostspireExpeditionId): {
  ok: boolean;
  reason?: 'limit' | 'invalid';
  state: FrostspireSanctuaryState;
  spec?: FrostspireExpeditionSpec;
  shardEarned: boolean;
} {
  const spec = FROSTSPIRE_EXPEDITIONS.find((e) => e.id === id);
  const state = loadFrostspireState();
  if (!spec) return { ok: false, reason: 'invalid', state, shardEarned: false };
  const today = todayKey();
  if (state.dailyExpeditionDate !== today) {
    state.dailyExpeditionCount = 0;
    state.dailyExpeditionDate = today;
  }
  if (state.dailyExpeditionCount >= FROSTSPIRE_DAILY_EXPEDITION_LIMIT) {
    return { ok: false, reason: 'limit', state, spec, shardEarned: false };
  }
  state.dailyExpeditionCount += 1;
  state.expeditionsCompletedTotal += 1;
  state.dailyTasks.divination = true;
  const shardEarned = Boolean(
    (spec.guaranteedShardIfSeal && isCitadelSealUnlocked('frost-citadel')) || Math.random() < spec.shardChance
  );
  if (shardEarned) {
    state.frostShards += 1;
  }
  saveFrostspireState(state);
  return { ok: true, state, spec, shardEarned };
}

export function drawFrostspireDivination(): {
  state: FrostspireSanctuaryState;
  fortune: FrostspireDivinationDraw;
  alreadyDrawn: boolean;
} {
  const state = loadFrostspireState();
  const today = todayKey();
  if (state.divination && state.divination.date === today) {
    return { state, fortune: state.divination, alreadyDrawn: true };
  }
  const pick = FROSTSPIRE_DIVINATION_POOL[Math.floor(Math.random() * FROSTSPIRE_DIVINATION_POOL.length)];
  const fortune: FrostspireDivinationDraw = { ...pick, date: today };
  state.divination = fortune;
  state.dailyTasks.divination = true;
  saveFrostspireState(state);
  return { state, fortune, alreadyDrawn: false };
}

export function addFrostspireRuneWish(rawText: string): FrostspireSanctuaryState {
  const cleaned = rawText.trim().slice(0, 80);
  const state = loadFrostspireState();
  if (!cleaned) return state;
  const entry: FrostspireRuneWish = {
    id: `rune-${Date.now().toString(36)}`,
    text: cleaned,
    date: todayKey(),
  };
  state.runeWishes = [entry, ...state.runeWishes].slice(0, 8);
  state.dailyTasks.divination = true;
  saveFrostspireState(state);
  return state;
}

export function offerFrostspireCrystal(): { state: FrostspireSanctuaryState; offeredToday: boolean } {
  const state = loadFrostspireState();
  const today = todayKey();
  if (state.lastOfferingDate === today) {
    return { state, offeredToday: false };
  }
  state.lastOfferingDate = today;
  state.bondHearts = Math.min(5, state.bondHearts + 1);
  state.dailyTasks.divination = true;
  saveFrostspireState(state);
  return { state, offeredToday: true };
}

export function claimGraceNovaAuroraGift(): { state: FrostspireSanctuaryState; claimed: boolean } {
  const state = loadFrostspireState();
  const today = todayKey();
  if (state.bondHearts < 3 || state.auroraGiftClaimedDate === today) {
    return { state, claimed: false };
  }
  state.auroraGiftClaimedDate = today;
  state.frostShards += 1;
  saveFrostspireState(state);
  return { state, claimed: true };
}

export function forgeFrostspireCharm(charmId: FrostspireCharmId): {
  ok: boolean;
  reason?: 'owned' | 'shards';
  state: FrostspireSanctuaryState;
} {
  const spec = FROSTSPIRE_RELIC_CHARMS.find((c) => c.id === charmId);
  const state = loadFrostspireState();
  if (!spec) return { ok: false, state };
  if (state.ownedCharms[charmId]) return { ok: false, reason: 'owned', state };
  if (state.frostShards < spec.costShards) return { ok: false, reason: 'shards', state };
  state.frostShards -= spec.costShards;
  state.ownedCharms[charmId] = true;
  saveFrostspireState(state);
  return { ok: true, state };
}

export function claimFrostspireDailyStamp(): { state: FrostspireSanctuaryState; claimed: boolean } {
  const state = loadFrostspireState();
  const dt = state.dailyTasks;
  if (!dt.organ || !dt.divination || !dt.boss || dt.stampClaimed) {
    return { state, claimed: false };
  }
  dt.stampClaimed = true;
  state.frostShards += 2;
  saveFrostspireState(state);
  return { state, claimed: true };
}

export function recordFrostspireCitadelWarp(citadelId: string): FrostspireSanctuaryState {
  const state = loadFrostspireState();
  if (!state.visitedCitadels.includes(citadelId)) {
    state.visitedCitadels.push(citadelId);
    saveFrostspireState(state);
  }
  return state;
}
