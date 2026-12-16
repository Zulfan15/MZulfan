import { unlockCitadelSeal, type DigiCitadelSealId } from './digiCitadelSeals';
import type { BagItemKey } from '../../game/store';
import type { Dir } from '../types';

export const DIGI_INTERIOR_COLS = 15;
export const DIGI_INTERIOR_ROWS = 12;

export const DIGI_INTERIOR_SPAWN: { x: number; y: number; dir: Dir } = {
  x: 7,
  y: 10,
  dir: 'up',
};

export interface DigiInteriorProp {
  id: string;
  kind: 'npc' | 'prop' | 'exit';
  x: number;
  y: number;
  w: number;
  h: number;
  target:
    | { type: 'event'; name: string }
    | { type: 'place'; id: string }
    | { type: 'note'; text: string };
  label: string;
  style: string;
  labelLift?: number;
  hideLabel?: boolean;
  hint?: string;
  scrollTarget?: string;
  tabTarget?: string;
}

export function createDigiInteriorBaseCollision(
  w = DIGI_INTERIOR_COLS,
  h = DIGI_INTERIOR_ROWS,
  exitX = Math.floor(w / 2),
  northWallRows = 2
): Uint8Array {
  const coll = new Uint8Array(w * h);

  // North temple wall (rows 0 .. northWallRows - 1)
  for (let y = 0; y < northWallRows; y++) {
    for (let x = 0; x < w; x++) {
      coll[y * w + x] = 1;
    }
  }

  // West & East perimeter walls
  for (let y = 0; y < h; y++) {
    coll[y * w + 0] = 1;
    coll[y * w + (w - 1)] = 1;
  }

  // South threshold wall with central exit mat at (exitX, h - 1)
  for (let x = 0; x < w; x++) {
    coll[(h - 1) * w + x] = x === exitX ? 0 : 1;
  }

  return coll;
}

export type CelestiaBossId = 'sakuyamon_x' | 'shogun_alphamon' | 'amaterasumon';
export type CelestiaOmikujiBuffKey = 'atk' | 'hp' | 'burst' | 'elixir' | 'crit';
export type CelestiaCharmId = 'yata_mirror' | 'izuna_sakura' | 'shogun_aegis';

export interface CelestiaOmikujiDraw {
  date: string;
  id: string;
  title: string;
  buffLabel: string;
  buffKey: CelestiaOmikujiBuffKey;
}

export interface CelestiaEmaWish {
  id: string;
  text: string;
  date: string;
}

export interface CelestiaDailyTasks {
  date: string;
  bells: boolean;
  blessing: boolean;
  boss: boolean;
  stampClaimed: boolean;
}

export interface CelestiaSanctuaryState {
  bellsHarmonized: boolean;
  bestBellScore: number;
  bellsClearedTotal: number;
  bestBellStreak: number;
  dailyBellCount: number;
  dailyBellDate: string | null;
  spiritsSummoned: number;
  bossDefeated: Record<CelestiaBossId, boolean>;
  bossWinsTotal: number;
  gauntletClears: number;
  solarShards: number;
  ownedCharms: Record<CelestiaCharmId, boolean>;
  bondHearts: number;
  lastIncenseDate: string | null;
  dawnGiftClaimedDate: string | null;
  omikuji: CelestiaOmikujiDraw | null;
  emaWishes: CelestiaEmaWish[];
  dailyTasks: CelestiaDailyTasks;
  visitedCitadels: string[];
}

export interface CelestiaOracleRank {
  title: string;
  tier: number;
  discountPct: number;
  points: number;
  nextAt: number | null;
  color: string;
}

export interface CelestiaShopItem {
  id: string;
  bagKey: BagItemKey;
  iconKey: string;
  name: string;
  desc: string;
  price: number;
}

export interface CelestiaRelicCharmSpec {
  id: CelestiaCharmId;
  iconKey: string;
  name: string;
  costShards: number;
  effectLabel: string;
  desc: string;
}

export interface CelestiaPilgrimageCitadel {
  id: DigiCitadelSealId;
  name: string;
  regionLabel: string;
  coordsLabel: string;
  spawnX: number;
  spawnY: number;
  iconKey: string;
}

const CELESTIA_STORAGE_KEY = 'digi:celestia-sanctuary-v1';
export const CELESTIA_DAILY_BELL_LIMIT = 4;

const SEEDED_EMA_WISHES: CelestiaEmaWish[] = [
  { id: 'seed-1', text: 'May the golden roots of Yggdrasil keep File Island serene.', date: 'Sanctuary Lore' },
  { id: 'seed-2', text: 'Seeking Amaterasumon’s dawn light before challenging Dark Castle!', date: 'Tamer Note' },
];

export const CELESTIA_OMIKUJI_POOL: ReadonlyArray<Omit<CelestiaOmikujiDraw, 'date'>> = [
  {
    id: 'daikichi-dawn',
    title: 'DAIKICHI · SOLAR RADIANCE',
    buffLabel: '+15% Guardian Strike ATK',
    buffKey: 'atk',
  },
  {
    id: 'chukichi-blossom',
    title: 'CHUKICHI · BLOSSOM GALE',
    buffLabel: '+20% Starting Burst Gauge',
    buffKey: 'burst',
  },
  {
    id: 'kichi-shogun',
    title: 'KICHI · SHOGUN GUARD',
    buffLabel: '+15% Critical Hit Chance',
    buffKey: 'crit',
  },
  {
    id: 'sakura-blessing',
    title: 'SAKURA BLESSING',
    buffLabel: '+1 Extra Sakura Elixir Charge',
    buffKey: 'elixir',
  },
  {
    id: 'yata-focus',
    title: 'YATA MIRROR FOCUS',
    buffLabel: '+20% Champion Max HP',
    buffKey: 'hp',
  },
];

export const CELESTIA_RANKS: ReadonlyArray<Omit<CelestiaOracleRank, 'points' | 'nextAt'>> = [
  { title: 'FOREST PILGRIM', tier: 1, discountPct: 0, color: '#475569' },
  { title: 'SHRINE ACOLYTE', tier: 2, discountPct: 5, color: '#0f766e' },
  { title: 'SAKURA WARDEN', tier: 3, discountPct: 10, color: '#db2777' },
  { title: 'IMPERIAL CHAMPION', tier: 4, discountPct: 15, color: '#b91c1c' },
  { title: 'SOLAR SOVEREIGN', tier: 5, discountPct: 25, color: '#b45309' },
];

export const CELESTIA_SHOP_ITEMS: ReadonlyArray<CelestiaShopItem> = [
  {
    id: 'cel-luxuryball',
    bagKey: 'luxuryball',
    iconKey: 'luxuryball',
    name: 'LUXURY BALL',
    desc: 'Heirloom black-gold capture sphere (+Friendship on catch)',
    price: 300,
  },
  {
    id: 'cel-ultraball',
    bagKey: 'ultraball',
    iconKey: 'ultraball',
    name: 'ULTRA BALL',
    desc: 'High-rate capture sphere for strong Sanctuary encounters',
    price: 240,
  },
  {
    id: 'cel-sitrus',
    bagKey: 'sitrus_berry',
    iconKey: 'sitrus_berry',
    name: 'SITRUS BERRY',
    desc: 'Sacred golden berry restoring party HP in tough raids',
    price: 120,
  },
  {
    id: 'cel-revive',
    bagKey: 'revive',
    iconKey: 'revive',
    name: 'REVIVE',
    desc: 'Herbal Celestia tonic reviving fainted party partners',
    price: 280,
  },
  {
    id: 'cel-dawnstone',
    bagKey: 'dawn_stone',
    iconKey: 'dawn_stone',
    name: 'DAWN STONE',
    desc: 'Luminous morning jewel treasured in Native Forest',
    price: 650,
  },
  {
    id: 'cel-starpiece',
    bagKey: 'star_piece',
    iconKey: 'star_piece',
    name: 'STAR PIECE',
    desc: 'Radiant shard prized by collectors & Shrine Oracles',
    price: 750,
  },
];

export const CELESTIA_RELIC_CHARMS: ReadonlyArray<CelestiaRelicCharmSpec> = [
  {
    id: 'yata_mirror',
    iconKey: 'star_piece',
    name: 'YATA SOLAR MIRROR CHARM',
    costShards: 2,
    effectLabel: '+15% BOSS ARENA ATK',
    desc: 'Channels Yata Altar light into every Champion strike.',
  },
  {
    id: 'izuna_sakura',
    iconKey: 'soothe_bell',
    name: 'IZUNA SAKURA OFUDA',
    costShards: 2,
    effectLabel: '+15% CRIT & +1 ELIXIR',
    desc: 'Sakuyamon X’s talisman boosting critical hits and Elixir stock.',
  },
  {
    id: 'shogun_aegis',
    iconKey: 'red_shard',
    name: 'SHOGUN AEGIS CREST',
    costShards: 3,
    effectLabel: '+35 HP & 75% GUARD REFLECT',
    desc: 'Shogun Alphamon’s armor crest toughening Champion defense.',
  },
];

export const CELESTIA_PILGRIMAGE_CITADELS: ReadonlyArray<CelestiaPilgrimageCitadel> = [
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
    coordsLabel: '(23, 84)',
    spawnX: 23,
    spawnY: 84,
    iconKey: 'ultraball',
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

function defaultDailyTasks(today = todayKey()): CelestiaDailyTasks {
  return {
    date: today,
    bells: false,
    blessing: false,
    boss: false,
    stampClaimed: false,
  };
}

function defaultCelestiaState(): CelestiaSanctuaryState {
  const today = todayKey();
  return {
    bellsHarmonized: false,
    bestBellScore: 0,
    bellsClearedTotal: 0,
    bestBellStreak: 0,
    dailyBellCount: 0,
    dailyBellDate: today,
    spiritsSummoned: 0,
    bossDefeated: {
      sakuyamon_x: false,
      shogun_alphamon: false,
      amaterasumon: false,
    },
    bossWinsTotal: 0,
    gauntletClears: 0,
    solarShards: 0,
    ownedCharms: {
      yata_mirror: false,
      izuna_sakura: false,
      shogun_aegis: false,
    },
    bondHearts: 0,
    lastIncenseDate: null,
    dawnGiftClaimedDate: null,
    omikuji: null,
    emaWishes: [...SEEDED_EMA_WISHES],
    dailyTasks: defaultDailyTasks(today),
    visitedCitadels: ['celestia-citadel'],
  };
}

function notifyCelestiaUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('digi:celestia-updated'));
  }
}

export function loadCelestiaState(): CelestiaSanctuaryState {
  const base = defaultCelestiaState();
  const today = todayKey();
  if (typeof window === 'undefined' || !window.localStorage) {
    return base;
  }
  try {
    const raw = window.localStorage.getItem(CELESTIA_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<CelestiaSanctuaryState>;
    const wishes = Array.isArray(parsed.emaWishes)
      ? parsed.emaWishes
          .filter(
            (w): w is CelestiaEmaWish =>
              !!w && typeof w.id === 'string' && typeof w.text === 'string' && typeof w.date === 'string'
          )
          .slice(0, 8)
      : base.emaWishes;
    const visited = Array.isArray(parsed.visitedCitadels)
      ? Array.from(new Set(['celestia-citadel', ...parsed.visitedCitadels.filter((v) => typeof v === 'string')]))
      : base.visitedCitadels;

    const dt = parsed.dailyTasks;
    const dailyTasks: CelestiaDailyTasks =
      dt && dt.date === today
        ? {
            date: today,
            bells: Boolean(dt.bells),
            blessing: Boolean(dt.blessing),
            boss: Boolean(dt.boss),
            stampClaimed: Boolean(dt.stampClaimed),
          }
        : defaultDailyTasks(today);

    const sameBellDay = parsed.dailyBellDate === today;

    return {
      bellsHarmonized: Boolean(parsed.bellsHarmonized),
      bestBellScore: typeof parsed.bestBellScore === 'number' ? parsed.bestBellScore : 0,
      bellsClearedTotal: typeof parsed.bellsClearedTotal === 'number' ? parsed.bellsClearedTotal : 0,
      bestBellStreak: typeof parsed.bestBellStreak === 'number' ? parsed.bestBellStreak : 0,
      dailyBellCount: sameBellDay && typeof parsed.dailyBellCount === 'number' ? parsed.dailyBellCount : 0,
      dailyBellDate: today,
      spiritsSummoned: typeof parsed.spiritsSummoned === 'number' ? parsed.spiritsSummoned : 0,
      bossDefeated: {
        sakuyamon_x: Boolean(parsed.bossDefeated?.sakuyamon_x),
        shogun_alphamon: Boolean(parsed.bossDefeated?.shogun_alphamon),
        amaterasumon: Boolean(parsed.bossDefeated?.amaterasumon),
      },
      bossWinsTotal: typeof parsed.bossWinsTotal === 'number' ? parsed.bossWinsTotal : 0,
      gauntletClears: typeof parsed.gauntletClears === 'number' ? parsed.gauntletClears : 0,
      solarShards: typeof parsed.solarShards === 'number' ? parsed.solarShards : 0,
      ownedCharms: {
        yata_mirror: Boolean(parsed.ownedCharms?.yata_mirror),
        izuna_sakura: Boolean(parsed.ownedCharms?.izuna_sakura),
        shogun_aegis: Boolean(parsed.ownedCharms?.shogun_aegis),
      },
      bondHearts: typeof parsed.bondHearts === 'number' ? Math.max(0, Math.min(5, parsed.bondHearts)) : 0,
      lastIncenseDate: typeof parsed.lastIncenseDate === 'string' ? parsed.lastIncenseDate : null,
      dawnGiftClaimedDate: typeof parsed.dawnGiftClaimedDate === 'string' ? parsed.dawnGiftClaimedDate : null,
      omikuji: parsed.omikuji && typeof parsed.omikuji.id === 'string' ? parsed.omikuji : null,
      emaWishes: wishes.length > 0 ? wishes : base.emaWishes,
      dailyTasks,
      visitedCitadels: visited,
    };
  } catch {
    return base;
  }
}

export function saveCelestiaState(state: CelestiaSanctuaryState): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(CELESTIA_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }
  notifyCelestiaUpdated();
}

export function getCelestiaOracleRank(state: CelestiaSanctuaryState): CelestiaOracleRank {
  const charmCount = Object.values(state.ownedCharms).filter(Boolean).length;
  const bossCount = Object.values(state.bossDefeated).filter(Boolean).length;
  const points =
    (state.bellsHarmonized ? 2 : 0) +
    Math.min(4, state.bellsClearedTotal) +
    bossCount * 2 +
    state.gauntletClears * 2 +
    charmCount +
    state.bondHearts +
    (state.emaWishes.length > SEEDED_EMA_WISHES.length ? 1 : 0);

  const thresholds = [0, 3, 7, 12, 18];
  let idx = 0;
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (points >= thresholds[i]) {
      idx = i;
      break;
    }
  }
  const spec = CELESTIA_RANKS[idx];
  return {
    ...spec,
    points,
    nextAt: idx < thresholds.length - 1 ? thresholds[idx + 1] : null,
  };
}

export function markCelestiaBellsHarmonized(score = 3): CelestiaSanctuaryState {
  const state = loadCelestiaState();
  state.bellsHarmonized = true;
  state.bestBellScore = Math.max(state.bestBellScore, score);
  state.dailyTasks.bells = true;
  saveCelestiaState(state);
  return state;
}

export function recordCelestiaBellWin(
  tierNotes: number,
  streak: number
): { state: CelestiaSanctuaryState; rewardedDaily: boolean; firstHarmony: boolean; shardEarned: boolean } {
  const state = loadCelestiaState();
  const today = todayKey();
  if (state.dailyBellDate !== today) {
    state.dailyBellCount = 0;
    state.dailyBellDate = today;
  }
  const firstHarmony = !state.bellsHarmonized;
  state.bellsHarmonized = true;
  state.bestBellScore = Math.max(state.bestBellScore, tierNotes);
  state.bellsClearedTotal += 1;
  state.bestBellStreak = Math.max(state.bestBellStreak, streak);
  state.dailyTasks.bells = true;

  const rewardedDaily = state.dailyBellCount < CELESTIA_DAILY_BELL_LIMIT;
  if (rewardedDaily) {
    state.dailyBellCount += 1;
  }
  const shardEarned = tierNotes >= 4 || firstHarmony;
  if (shardEarned) {
    state.solarShards += 1;
    state.spiritsSummoned += 1;
  }
  saveCelestiaState(state);
  return { state, rewardedDaily, firstHarmony, shardEarned };
}

export function recordCelestiaBossWin(
  bossId: CelestiaBossId,
  isFullGauntletClear = false
): { state: CelestiaSanctuaryState; newlyAwakenedSeal: boolean; shardsAwarded: number } {
  const state = loadCelestiaState();
  state.bossDefeated[bossId] = true;
  state.bossWinsTotal += 1;
  state.dailyTasks.boss = true;

  let shardsAwarded = bossId === 'amaterasumon' ? 2 : 1;
  if (isFullGauntletClear) {
    state.gauntletClears += 1;
    shardsAwarded += 1;
  }
  state.solarShards += shardsAwarded;
  saveCelestiaState(state);

  const allThree =
    state.bossDefeated.sakuyamon_x &&
    state.bossDefeated.shogun_alphamon &&
    state.bossDefeated.amaterasumon;
  let newlyAwakenedSeal = false;
  if (bossId === 'amaterasumon' || allThree) {
    newlyAwakenedSeal = unlockCitadelSeal('celestia-citadel');
  }
  return { state, newlyAwakenedSeal, shardsAwarded };
}

export function drawCelestiaOmikuji(): {
  state: CelestiaSanctuaryState;
  fortune: CelestiaOmikujiDraw;
  alreadyDrawn: boolean;
} {
  const state = loadCelestiaState();
  const today = todayKey();
  if (state.omikuji && state.omikuji.date === today) {
    return { state, fortune: state.omikuji, alreadyDrawn: true };
  }
  const pick = CELESTIA_OMIKUJI_POOL[Math.floor(Math.random() * CELESTIA_OMIKUJI_POOL.length)];
  const fortune: CelestiaOmikujiDraw = { ...pick, date: today };
  state.omikuji = fortune;
  state.dailyTasks.blessing = true;
  saveCelestiaState(state);
  return { state, fortune, alreadyDrawn: false };
}

export function addCelestiaEmaWish(rawText: string): CelestiaSanctuaryState {
  const cleaned = rawText.trim().slice(0, 80);
  const state = loadCelestiaState();
  if (!cleaned) return state;
  const entry: CelestiaEmaWish = {
    id: `ema-${Date.now().toString(36)}`,
    text: cleaned,
    date: todayKey(),
  };
  state.emaWishes = [entry, ...state.emaWishes].slice(0, 8);
  state.dailyTasks.blessing = true;
  saveCelestiaState(state);
  return state;
}

export function offerCelestiaIncense(): { state: CelestiaSanctuaryState; offeredToday: boolean } {
  const state = loadCelestiaState();
  const today = todayKey();
  if (state.lastIncenseDate === today) {
    return { state, offeredToday: false };
  }
  state.lastIncenseDate = today;
  state.bondHearts = Math.min(5, state.bondHearts + 1);
  state.dailyTasks.blessing = true;
  saveCelestiaState(state);
  return { state, offeredToday: true };
}

export function claimAmaterasuDawnGift(): { state: CelestiaSanctuaryState; claimed: boolean } {
  const state = loadCelestiaState();
  const today = todayKey();
  if (state.bondHearts < 3 || state.dawnGiftClaimedDate === today) {
    return { state, claimed: false };
  }
  state.dawnGiftClaimedDate = today;
  state.solarShards += 1;
  saveCelestiaState(state);
  return { state, claimed: true };
}

export function forgeCelestiaCharm(charmId: CelestiaCharmId): {
  ok: boolean;
  reason?: 'owned' | 'shards';
  state: CelestiaSanctuaryState;
} {
  const spec = CELESTIA_RELIC_CHARMS.find((c) => c.id === charmId);
  const state = loadCelestiaState();
  if (!spec) return { ok: false, state };
  if (state.ownedCharms[charmId]) return { ok: false, reason: 'owned', state };
  if (state.solarShards < spec.costShards) return { ok: false, reason: 'shards', state };
  state.solarShards -= spec.costShards;
  state.ownedCharms[charmId] = true;
  saveCelestiaState(state);
  return { ok: true, state };
}

export function claimCelestiaDailyStamp(): { state: CelestiaSanctuaryState; claimed: boolean } {
  const state = loadCelestiaState();
  const dt = state.dailyTasks;
  if (!dt.bells || !dt.blessing || !dt.boss || dt.stampClaimed) {
    return { state, claimed: false };
  }
  dt.stampClaimed = true;
  state.solarShards += 2;
  saveCelestiaState(state);
  return { state, claimed: true };
}

export function recordCelestiaCitadelWarp(citadelId: string): CelestiaSanctuaryState {
  const state = loadCelestiaState();
  if (!state.visitedCitadels.includes(citadelId)) {
    state.visitedCitadels.push(citadelId);
    saveCelestiaState(state);
  }
  return state;
}
