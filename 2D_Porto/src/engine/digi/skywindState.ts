import { isCitadelSealUnlocked, unlockCitadelSeal, type DigiCitadelSealId } from './digiCitadelSeals';
import type { BagItemKey } from '../../game/store';

export type SkywindBossId = 'jesmon_x' | 'jupitermon_wm' | 'vortexdramon_x';
export type SkywindOracleBuffKey = 'atk' | 'hp' | 'burst' | 'elixir' | 'crit';
export type SkywindCharmId = 'vortex_plume' | 'jupiter_crest' | 'jesmon_aegis';
export type SkywindHarpTier = 1 | 2 | 3 | 4;
export type SkywindWindCurrent = 'tailwind' | 'updraft' | 'tempest' | 'calm';
export type SkywindExpeditionId = 'cloudspire_windmill' | 'islet_beacon' | 'stratosphere_drift';

export interface SkywindOracleDraw {
  date: string;
  id: string;
  title: string;
  buffLabel: string;
  buffKey: SkywindOracleBuffKey;
}

export interface SkywindVowInscription {
  id: string;
  text: string;
  date: string;
}

export interface SkywindDailyTasks {
  date: string;
  harp: boolean;
  oracle: boolean;
  boss: boolean;
  stampClaimed: boolean;
}

export interface SkywindSanctuaryState {
  harpHarmonized: boolean;
  bestHarpAccuracy: number;
  harpsClearedTotal: number;
  bestHarpStreak: number;
  dailyHarpCount: number;
  dailyHarpDate: string | null;
  bossDefeated: Record<SkywindBossId, boolean>;
  bossWinsTotal: number;
  gauntletClears: number;
  aetherShards: number;
  ownedCharms: Record<SkywindCharmId, boolean>;
  bondHearts: number;
  lastOfferingDate: string | null;
  aetherGiftClaimedDate: string | null;
  oracle: SkywindOracleDraw | null;
  vowInscriptions: SkywindVowInscription[];
  dailyTasks: SkywindDailyTasks;
  visitedCitadels: string[];
  masterworkCleared: boolean;
  bossBestTurns: Partial<Record<SkywindBossId, number>>;
  dailyExpeditionCount: number;
  dailyExpeditionDate: string | null;
  expeditionsCompletedTotal: number;
}

export interface SkywindArchonRank {
  title: string;
  tier: number;
  discountPct: number;
  points: number;
  nextAt: number | null;
  color: string;
}

export interface SkywindShopItem {
  id: string;
  bagKey: BagItemKey;
  iconKey: string;
  name: string;
  desc: string;
  price: number;
}

export interface SkywindRelicCharmSpec {
  id: SkywindCharmId;
  iconKey: string;
  name: string;
  costShards: number;
  effectLabel: string;
  desc: string;
}

export interface SkywindPilgrimageCitadel {
  id: DigiCitadelSealId;
  name: string;
  regionLabel: string;
  coordsLabel: string;
  spawnX: number;
  spawnY: number;
  iconKey: string;
}

export interface SkywindExpeditionSpec {
  id: SkywindExpeditionId;
  name: string;
  altitudeLabel: string;
  windLabel: string;
  iconKey: string;
  rewardMoney: number;
  rewardBp: number;
  rewardItem: BagItemKey;
  rewardItemLabel: string;
  shardChancePct: number;
  desc: string;
}

export interface SkywindWindCurrentSpec {
  id: SkywindWindCurrent;
  label: string;
  shortTag: string;
  color: string;
  effectSummary: string;
}

const SKYWIND_STORAGE_KEY = 'digi:skywind-sanctuary-v1';
export const SKYWIND_DAILY_HARP_LIMIT = 4;
export const SKYWIND_DAILY_EXPEDITION_LIMIT = 3;

export const SKYWIND_WIND_CURRENTS: Record<SkywindWindCurrent, SkywindWindCurrentSpec> = {
  tailwind: {
    id: 'tailwind',
    label: 'TAILWIND SURGE',
    shortTag: 'TAILWIND',
    color: '#0284c7',
    effectSummary: '+20% Champion ATK · +10% extra Burst per strike',
  },
  updraft: {
    id: 'updraft',
    label: 'AETHER UPDRAFT',
    shortTag: 'UPDRAFT',
    color: '#0d9488',
    effectSummary: '+40% Guard Reflect · +25% Elixir & Heal potency',
  },
  tempest: {
    id: 'tempest',
    label: 'TEMPEST SQUALL',
    shortTag: 'TEMPEST',
    color: '#d97706',
    effectSummary: '+25% Crit Rate · Gale Break stuns Charging Boss (1.85×)',
  },
  calm: {
    id: 'calm',
    label: 'CELESTIAL CALM',
    shortTag: 'CALM',
    color: '#4f46e5',
    effectSummary: '+10% ALL ATK/DEF · +15% Harp Resonance',
  },
};

export const SKYWIND_EXPEDITIONS: ReadonlyArray<SkywindExpeditionSpec> = [
  {
    id: 'cloudspire_windmill',
    name: 'CLOUDSPIRE WINDMILL',
    altitudeLabel: '1,800m · BRISK GALE',
    windLabel: 'TAILWIND',
    iconKey: 'quickball',
    rewardMoney: 120,
    rewardBp: 3,
    rewardItem: 'quickball',
    rewardItemLabel: 'Quick Ball',
    shardChancePct: 35,
    desc: 'Scout the eastern timber windmills for wind-borne supplies and highland spheres.',
  },
  {
    id: 'islet_beacon',
    name: 'NE ISLET BEACON (78,23)',
    altitudeLabel: '2,600m · TAILWIND',
    windLabel: 'UPDRAFT',
    iconKey: 'dawn_stone',
    rewardMoney: 150,
    rewardBp: 4,
    rewardItem: 'blue_shard',
    rewardItemLabel: 'Blue Shard',
    shardChancePct: 55,
    desc: 'Trace the Skywind rear warp current out toward the sapphire offshore beacon.',
  },
  {
    id: 'stratosphere_drift',
    name: 'STRATOSPHERE AURORA',
    altitudeLabel: '4,200m · JETSTREAM',
    windLabel: 'TEMPEST',
    iconKey: 'thunder_stone',
    rewardMoney: 190,
    rewardBp: 5,
    rewardItem: 'hyper_potion',
    rewardItemLabel: 'Hyper Potion',
    shardChancePct: 80,
    desc: 'Sail above the cumulus shelf; guarantees +1 Aether Shard once Skywind Seal awakens!',
  },
];

const SEEDED_VOW_INSCRIPTIONS: SkywindVowInscription[] = [
  {
    id: 'sky-seed-1',
    text: 'By Vortexdramon X’s tempest gale and Jesmon X’s blade, Zephyr Highlands stays unclouded.',
    date: 'Sanctuary Lore',
  },
  {
    id: 'sky-seed-2',
    text: 'Plucked Tempest Symphony at 94% Harp accuracy — the Royal Oculus shone cerulean gold!',
    date: 'Archon Note',
  },
];

export const SKYWIND_ORACLE_POOL: ReadonlyArray<Omit<SkywindOracleDraw, 'date'>> = [
  {
    id: 'tempest-vortex-gale',
    title: 'TEMPEST · VORTEX GALE',
    buffLabel: '+15% Guardian Strike ATK',
    buffKey: 'atk',
  },
  {
    id: 'aether-jesmon-ward',
    title: 'AETHER · JESMON WARD',
    buffLabel: '+25 Champion Max HP',
    buffKey: 'hp',
  },
  {
    id: 'stratos-cloud-surge',
    title: 'STRATOS · CLOUD SURGE',
    buffLabel: '+35% Starting Burst Gauge',
    buffKey: 'burst',
  },
  {
    id: 'zephyr-fountain-dew',
    title: 'ZEPHYR · FOUNTAIN DEW',
    buffLabel: '+1 Aether Elixir in Boss Trial',
    buffKey: 'elixir',
  },
  {
    id: 'olympos-thunder-edge',
    title: 'OLYMPOS · THUNDER EDGE',
    buffLabel: '+18% Critical Strike Rate',
    buffKey: 'crit',
  },
];

export const SKYWIND_RANKS: ReadonlyArray<Omit<SkywindArchonRank, 'points' | 'nextAt'>> = [
  { title: 'BREEZE PILGRIM', tier: 1, discountPct: 0, color: '#64748b' },
  { title: 'HARP CANTOR', tier: 2, discountPct: 5, color: '#0284c7' },
  { title: 'TEMPEST PALADIN', tier: 3, discountPct: 10, color: '#2563eb' },
  { title: 'AETHER VANGUARD', tier: 4, discountPct: 15, color: '#d97706' },
  { title: 'SKYWIND ARCHON', tier: 5, discountPct: 20, color: '#1e40af' },
];

export const SKYWIND_SHOP_ITEMS: ReadonlyArray<SkywindShopItem> = [
  {
    id: 'sky-hyperpotion',
    bagKey: 'hyper_potion',
    iconKey: 'hyper_potion',
    name: 'HYPER POTION',
    desc: 'Aether-clarified spring tonic restoring party vigor before high-altitude duels',
    price: 550,
  },
  {
    id: 'sky-revive',
    bagKey: 'revive',
    iconKey: 'revive',
    name: 'ZEPHYR ASH REVIVE',
    desc: 'Gale-blessed crystalline feather reviving fainted party companions',
    price: 280,
  },
  {
    id: 'sky-dawnstone',
    bagKey: 'dawn_stone',
    iconKey: 'dawn_stone',
    name: 'DAWN STONE',
    desc: 'Radiant celestial sky-gem resonating with noble knights & angelic Digimon',
    price: 600,
  },
  {
    id: 'sky-thunderstone',
    bagKey: 'thunder_stone',
    iconKey: 'thunder_stone',
    name: 'THUNDER STONE',
    desc: 'Charged Olympos storm jewel crackling with Jupitermon Wrath lightning',
    price: 600,
  },
  {
    id: 'sky-blueshard',
    bagKey: 'blue_shard',
    iconKey: 'blue_shard',
    name: 'BLUE SHARD',
    desc: 'Sapphire crystal fragment gathered from Skywind’s upper marble spires',
    price: 450,
  },
  {
    id: 'sky-quickball',
    bagKey: 'quickball',
    iconKey: 'quickball',
    name: 'QUICK BALL',
    desc: 'High-speed wind-streamed capture sphere forged for swift highland encounters',
    price: 360,
  },
];

export const SKYWIND_RELIC_CHARMS: ReadonlyArray<SkywindRelicCharmSpec> = [
  {
    id: 'vortex_plume',
    iconKey: 'star_piece',
    name: 'VORTEX GALE PLUME',
    costShards: 2,
    effectLabel: '+15% BOSS ARENA ATK',
    desc: 'Channels Vortexdramon X’s supersonic emerald wind-crest into every Champion strike.',
  },
  {
    id: 'jupiter_crest',
    iconKey: 'thunder_stone',
    name: 'JUPITER WRATH CREST',
    costShards: 2,
    effectLabel: '+15% CRIT & +1 ELIXIR',
    desc: 'Jupitermon WM’s twin lightning hammers amplifying critical strikes & Elixir reserves.',
  },
  {
    id: 'jesmon_aegis',
    iconKey: 'dawn_stone',
    name: 'OS GENERICS AEGIS',
    costShards: 3,
    effectLabel: '+35 HP & 75% GUARD REFLECT',
    desc: 'Jesmon X’s transcendant Royal Knight aura fortifying Champion defense & guard reflect.',
  },
];

export const SKYWIND_PILGRIMAGE_CITADELS: ReadonlyArray<SkywindPilgrimageCitadel> = [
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
    id: 'inferno-citadel',
    name: 'OBSIDIAN CITADEL',
    regionLabel: 'NW · MOUNT INFINITY',
    coordsLabel: '(22, 35)',
    spawnX: 22,
    spawnY: 35,
    iconKey: 'red_shard',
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

function defaultDailyTasks(today = todayKey()): SkywindDailyTasks {
  return {
    date: today,
    harp: false,
    oracle: false,
    boss: false,
    stampClaimed: false,
  };
}

function defaultSkywindState(): SkywindSanctuaryState {
  const today = todayKey();
  return {
    harpHarmonized: false,
    bestHarpAccuracy: 0,
    harpsClearedTotal: 0,
    bestHarpStreak: 0,
    dailyHarpCount: 0,
    dailyHarpDate: today,
    bossDefeated: {
      jesmon_x: false,
      jupitermon_wm: false,
      vortexdramon_x: false,
    },
    bossWinsTotal: 0,
    gauntletClears: 0,
    aetherShards: 0,
    ownedCharms: {
      vortex_plume: false,
      jupiter_crest: false,
      jesmon_aegis: false,
    },
    bondHearts: 0,
    lastOfferingDate: null,
    aetherGiftClaimedDate: null,
    oracle: null,
    vowInscriptions: [...SEEDED_VOW_INSCRIPTIONS],
    dailyTasks: defaultDailyTasks(today),
    visitedCitadels: ['zephyr-citadel'],
    masterworkCleared: false,
    bossBestTurns: {},
    dailyExpeditionCount: 0,
    dailyExpeditionDate: today,
    expeditionsCompletedTotal: 0,
  };
}

function notifySkywindUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('digi:skywind-updated'));
  }
}

export function loadSkywindState(): SkywindSanctuaryState {
  const base = defaultSkywindState();
  const today = todayKey();
  if (typeof window === 'undefined' || !window.localStorage) {
    return base;
  }
  try {
    const raw = window.localStorage.getItem(SKYWIND_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<SkywindSanctuaryState>;
    const vows = Array.isArray(parsed.vowInscriptions)
      ? parsed.vowInscriptions
          .filter(
            (w): w is SkywindVowInscription =>
              !!w && typeof w.id === 'string' && typeof w.text === 'string' && typeof w.date === 'string'
          )
          .slice(0, 8)
      : base.vowInscriptions;
    const visited = Array.isArray(parsed.visitedCitadels)
      ? Array.from(new Set(['zephyr-citadel', ...parsed.visitedCitadels.filter((v) => typeof v === 'string')]))
      : base.visitedCitadels;

    const dt = parsed.dailyTasks;
    const dailyTasks: SkywindDailyTasks =
      dt && dt.date === today
        ? {
            date: today,
            harp: Boolean(dt.harp),
            oracle: Boolean(dt.oracle),
            boss: Boolean(dt.boss),
            stampClaimed: Boolean(dt.stampClaimed),
          }
        : defaultDailyTasks(today);

    const sameHarpDay = parsed.dailyHarpDate === today;
    const sameExpDay = parsed.dailyExpeditionDate === today;
    const rawBestTurns = parsed.bossBestTurns;
    const bossBestTurns: Partial<Record<SkywindBossId, number>> = {};
    if (rawBestTurns && typeof rawBestTurns === 'object') {
      for (const id of ['jesmon_x', 'jupitermon_wm', 'vortexdramon_x'] as const) {
        const val = rawBestTurns[id];
        if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
          bossBestTurns[id] = Math.round(val);
        }
      }
    }

    return {
      harpHarmonized: Boolean(parsed.harpHarmonized),
      bestHarpAccuracy: typeof parsed.bestHarpAccuracy === 'number' ? parsed.bestHarpAccuracy : 0,
      harpsClearedTotal: typeof parsed.harpsClearedTotal === 'number' ? parsed.harpsClearedTotal : 0,
      bestHarpStreak: typeof parsed.bestHarpStreak === 'number' ? parsed.bestHarpStreak : 0,
      dailyHarpCount: sameHarpDay && typeof parsed.dailyHarpCount === 'number' ? parsed.dailyHarpCount : 0,
      dailyHarpDate: today,
      bossDefeated: {
        jesmon_x: Boolean(parsed.bossDefeated?.jesmon_x),
        jupitermon_wm: Boolean(parsed.bossDefeated?.jupitermon_wm),
        vortexdramon_x: Boolean(parsed.bossDefeated?.vortexdramon_x),
      },
      bossWinsTotal: typeof parsed.bossWinsTotal === 'number' ? parsed.bossWinsTotal : 0,
      gauntletClears: typeof parsed.gauntletClears === 'number' ? parsed.gauntletClears : 0,
      aetherShards: typeof parsed.aetherShards === 'number' ? parsed.aetherShards : 0,
      ownedCharms: {
        vortex_plume: Boolean(parsed.ownedCharms?.vortex_plume),
        jupiter_crest: Boolean(parsed.ownedCharms?.jupiter_crest),
        jesmon_aegis: Boolean(parsed.ownedCharms?.jesmon_aegis),
      },
      bondHearts: typeof parsed.bondHearts === 'number' ? Math.max(0, Math.min(5, parsed.bondHearts)) : 0,
      lastOfferingDate: typeof parsed.lastOfferingDate === 'string' ? parsed.lastOfferingDate : null,
      aetherGiftClaimedDate:
        typeof parsed.aetherGiftClaimedDate === 'string' ? parsed.aetherGiftClaimedDate : null,
      oracle: parsed.oracle && typeof parsed.oracle.id === 'string' ? parsed.oracle : null,
      vowInscriptions: vows.length > 0 ? vows : base.vowInscriptions,
      dailyTasks,
      visitedCitadels: visited,
      masterworkCleared: Boolean(parsed.masterworkCleared),
      bossBestTurns,
      dailyExpeditionCount:
        sameExpDay && typeof parsed.dailyExpeditionCount === 'number' ? parsed.dailyExpeditionCount : 0,
      dailyExpeditionDate: today,
      expeditionsCompletedTotal:
        typeof parsed.expeditionsCompletedTotal === 'number' ? parsed.expeditionsCompletedTotal : 0,
    };
  } catch {
    return base;
  }
}

export function saveSkywindState(state: SkywindSanctuaryState): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(SKYWIND_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }
  notifySkywindUpdated();
}

export function getSkywindArchonRank(state: SkywindSanctuaryState): SkywindArchonRank {
  const charmCount = Object.values(state.ownedCharms).filter(Boolean).length;
  const bossCount = Object.values(state.bossDefeated).filter(Boolean).length;
  const points =
    (state.harpHarmonized ? 2 : 0) +
    (state.masterworkCleared ? 1 : 0) +
    Math.min(4, state.harpsClearedTotal) +
    bossCount * 2 +
    state.gauntletClears * 2 +
    charmCount +
    state.bondHearts +
    (state.expeditionsCompletedTotal > 0 ? 1 : 0) +
    (state.vowInscriptions.length > SEEDED_VOW_INSCRIPTIONS.length ? 1 : 0);

  const thresholds = [0, 3, 7, 12, 18];
  let idx = 0;
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (points >= thresholds[i]) {
      idx = i;
      break;
    }
  }
  const spec = SKYWIND_RANKS[idx];
  return {
    ...spec,
    points,
    nextAt: idx < thresholds.length - 1 ? thresholds[idx + 1] : null,
  };
}

export function recordSkywindHarpWin(
  songTier: SkywindHarpTier,
  accuracyPct: number,
  streak: number
): { state: SkywindSanctuaryState; rewardedDaily: boolean; firstHymn: boolean; shardEarned: boolean; shardsAwarded: number } {
  const state = loadSkywindState();
  const today = todayKey();
  if (state.dailyHarpDate !== today) {
    state.dailyHarpCount = 0;
    state.dailyHarpDate = today;
  }
  const firstHymn = !state.harpHarmonized;
  state.harpHarmonized = true;
  if (songTier === 4) {
    state.masterworkCleared = true;
  }
  state.bestHarpAccuracy = Math.max(state.bestHarpAccuracy, Math.round(accuracyPct));
  state.harpsClearedTotal += 1;
  state.bestHarpStreak = Math.max(state.bestHarpStreak, streak);
  state.dailyTasks.harp = true;

  const rewardedDaily = state.dailyHarpCount < SKYWIND_DAILY_HARP_LIMIT;
  if (rewardedDaily) {
    state.dailyHarpCount += 1;
  }
  const shardsAwarded = songTier === 4 ? 2 : songTier >= 2 || firstHymn ? 1 : 0;
  const shardEarned = shardsAwarded > 0;
  if (shardEarned) {
    state.aetherShards += shardsAwarded;
  }
  saveSkywindState(state);
  return { state, rewardedDaily, firstHymn, shardEarned, shardsAwarded };
}

export function recordSkywindBossWin(
  bossId: SkywindBossId,
  isFullGauntletClear = false,
  turnsTaken?: number
): { state: SkywindSanctuaryState; newlyAwakenedSeal: boolean; shardsAwarded: number } {
  const state = loadSkywindState();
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

  let shardsAwarded = bossId === 'vortexdramon_x' ? 2 : 1;
  if (isFullGauntletClear) {
    state.gauntletClears += 1;
    shardsAwarded += 1;
  }
  state.aetherShards += shardsAwarded;
  saveSkywindState(state);

  const allThree =
    state.bossDefeated.jesmon_x &&
    state.bossDefeated.jupitermon_wm &&
    state.bossDefeated.vortexdramon_x;
  let newlyAwakenedSeal = false;
  if (bossId === 'vortexdramon_x' || allThree) {
    newlyAwakenedSeal = unlockCitadelSeal('zephyr-citadel');
  }
  return { state, newlyAwakenedSeal, shardsAwarded };
}

export function drawSkywindOracle(): {
  state: SkywindSanctuaryState;
  oracle: SkywindOracleDraw;
  alreadyDrawn: boolean;
} {
  const state = loadSkywindState();
  const today = todayKey();
  if (state.oracle && state.oracle.date === today) {
    return { state, oracle: state.oracle, alreadyDrawn: true };
  }
  const pick = SKYWIND_ORACLE_POOL[Math.floor(Math.random() * SKYWIND_ORACLE_POOL.length)];
  const oracle: SkywindOracleDraw = { ...pick, date: today };
  state.oracle = oracle;
  state.dailyTasks.oracle = true;
  saveSkywindState(state);
  return { state, oracle, alreadyDrawn: false };
}

export function addSkywindVowInscription(rawText: string): SkywindSanctuaryState {
  const cleaned = rawText.trim().slice(0, 80);
  const state = loadSkywindState();
  if (!cleaned) return state;
  const entry: SkywindVowInscription = {
    id: `vow-${Date.now().toString(36)}`,
    text: cleaned,
    date: todayKey(),
  };
  state.vowInscriptions = [entry, ...state.vowInscriptions].slice(0, 8);
  state.dailyTasks.oracle = true;
  saveSkywindState(state);
  return state;
}

export function offerSkywindPlume(): { state: SkywindSanctuaryState; offeredToday: boolean } {
  const state = loadSkywindState();
  const today = todayKey();
  if (state.lastOfferingDate === today) {
    return { state, offeredToday: false };
  }
  state.lastOfferingDate = today;
  state.bondHearts = Math.min(5, state.bondHearts + 1);
  state.dailyTasks.oracle = true;
  saveSkywindState(state);
  return { state, offeredToday: true };
}

export function claimVortexAetherGift(): { state: SkywindSanctuaryState; claimed: boolean } {
  const state = loadSkywindState();
  const today = todayKey();
  if (state.bondHearts < 3 || state.aetherGiftClaimedDate === today) {
    return { state, claimed: false };
  }
  state.aetherGiftClaimedDate = today;
  state.aetherShards += 1;
  saveSkywindState(state);
  return { state, claimed: true };
}

export function forgeSkywindCharm(charmId: SkywindCharmId): {
  ok: boolean;
  reason?: 'owned' | 'shards';
  state: SkywindSanctuaryState;
} {
  const spec = SKYWIND_RELIC_CHARMS.find((c) => c.id === charmId);
  const state = loadSkywindState();
  if (!spec) return { ok: false, state };
  if (state.ownedCharms[charmId]) return { ok: false, reason: 'owned', state };
  if (state.aetherShards < spec.costShards) return { ok: false, reason: 'shards', state };
  state.aetherShards -= spec.costShards;
  state.ownedCharms[charmId] = true;
  saveSkywindState(state);
  return { ok: true, state };
}

export function claimSkywindDailyStamp(): { state: SkywindSanctuaryState; claimed: boolean } {
  const state = loadSkywindState();
  const dt = state.dailyTasks;
  if (!dt.harp || !dt.oracle || !dt.boss || dt.stampClaimed) {
    return { state, claimed: false };
  }
  dt.stampClaimed = true;
  state.aetherShards += 2;
  saveSkywindState(state);
  return { state, claimed: true };
}

export function recordSkywindCitadelWarp(citadelId: string): SkywindSanctuaryState {
  const state = loadSkywindState();
  if (!state.visitedCitadels.includes(citadelId)) {
    state.visitedCitadels.push(citadelId);
    saveSkywindState(state);
  }
  return state;
}

export function dispatchSkywindExpedition(expeditionId: SkywindExpeditionId): {
  ok: boolean;
  reason?: 'limit' | 'invalid';
  state: SkywindSanctuaryState;
  spec?: SkywindExpeditionSpec;
  shardAwarded: number;
} {
  const spec = SKYWIND_EXPEDITIONS.find((e) => e.id === expeditionId);
  const state = loadSkywindState();
  if (!spec) return { ok: false, reason: 'invalid', state, shardAwarded: 0 };

  const today = todayKey();
  if (state.dailyExpeditionDate !== today) {
    state.dailyExpeditionCount = 0;
    state.dailyExpeditionDate = today;
  }
  if (state.dailyExpeditionCount >= SKYWIND_DAILY_EXPEDITION_LIMIT) {
    return { ok: false, reason: 'limit', state, spec, shardAwarded: 0 };
  }

  const firstExpedition = state.expeditionsCompletedTotal === 0;
  state.dailyExpeditionCount += 1;
  state.expeditionsCompletedTotal += 1;
  state.dailyTasks.oracle = true;

  const guaranteedSealShard = expeditionId === 'stratosphere_drift' && isCitadelSealUnlocked('zephyr-citadel');
  const gotShard = firstExpedition || guaranteedSealShard || Math.random() * 100 < spec.shardChancePct;
  const shardAwarded = gotShard ? 1 : 0;
  if (shardAwarded > 0) {
    state.aetherShards += shardAwarded;
  }

  saveSkywindState(state);
  return { ok: true, state, spec, shardAwarded };
}

export function getFileIslandConvergenceCount(): { unlocked: number; total: number; allAwakened: boolean } {
  const total = SKYWIND_PILGRIMAGE_CITADELS.length;
  const unlocked = SKYWIND_PILGRIMAGE_CITADELS.filter((c) => isCitadelSealUnlocked(c.id)).length;
  return { unlocked, total, allAwakened: unlocked >= total };
}
