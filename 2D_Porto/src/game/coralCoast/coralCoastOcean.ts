import { gameStore } from '../store';
import { getTodayDateKey } from './coralCoastSystems';

export type RodTier = 'old_rod' | 'good_rod' | 'super_rod';

export interface CoastalSpeciesSpec {
  id: string;
  name: string;
  type: 'Water';
  rarity: 'common' | 'uncommon' | 'rare' | 'epic';
  colors: [string, string];
  blurb: string;
}

export const CORAL_SURF_SPECIES: readonly CoastalSpeciesSpec[] = [
  {
    id: 'tentacool',
    name: 'Tentacool',
    type: 'Water',
    rarity: 'common',
    colors: ['#0284c7', '#ef4444'],
    blurb: 'Drifting ocean jellyfish whose twin ruby orbs refract West Bay sunlight.',
  },
  {
    id: 'wingull',
    name: 'Wingull',
    type: 'Water',
    rarity: 'common',
    colors: ['#38bdf8', '#f8fafc'],
    blurb: 'Rides Coral Coast sea updrafts beside SS Peeko Breeze and seaside cliffs.',
  },
  {
    id: 'staryu',
    name: 'Staryu',
    type: 'Water',
    rarity: 'uncommon',
    colors: ['#d97706', '#ef4444'],
    blurb: 'Polished star-shaped sea Pokémon whose crimson core pulses at twilight.',
  },
  {
    id: 'chinchou',
    name: 'Chinchou',
    type: 'Water',
    rarity: 'uncommon',
    colors: ['#1d4ed8', '#fde047'],
    blurb: 'Illuminates abyssal trenches at night with twin glowing electric antennae.',
  },
  {
    id: 'mantine',
    name: 'Mantine',
    type: 'Water',
    rarity: 'rare',
    colors: ['#1e3a8a', '#bae6fd'],
    blurb: 'Graceful oceanic kite ray that leaps cleanly over sunlit coastal swells.',
  },
  {
    id: 'wailmer',
    name: 'Wailmer',
    type: 'Water',
    rarity: 'uncommon',
    colors: ['#0284c7', '#fef3c7'],
    blurb: 'Bouncy ball-whale seen spouting jets along Coral Coast when rainstorms churn the bay.',
  },
  {
    id: 'lapras',
    name: 'Lapras',
    type: 'Water',
    rarity: 'epic',
    colors: ['#38bdf8', '#94a3b8'],
    blurb: 'Gentle sea-song guardian spotted surging through northern coves on Fridays.',
  },
] as const;

const FISHING_BONUS_SPECIES: Record<'kafkoi' | 'delphino' | 'gyarados', CoastalSpeciesSpec> = {
  kafkoi: {
    id: 'kafkoi',
    name: 'Kafkoi',
    type: 'Water',
    rarity: 'common',
    colors: ['#f97316', '#fde047'],
    blurb: 'Vibrant reef carp snapping eagerly at Old Rod bait near turquoise shallows.',
  },
  delphino: {
    id: 'delphino',
    name: 'Delphino',
    type: 'Water',
    rarity: 'uncommon',
    colors: ['#0ea5e9', '#e0f2fe'],
    blurb: 'Playful coastal dolphin leaping alongside Good Rod bobbers off the cape.',
  },
  gyarados: {
    id: 'gyarados',
    name: 'Gyarados',
    type: 'Water',
    rarity: 'epic',
    colors: ['#2563eb', '#fef08a'],
    blurb: 'Atrocious sea serpent stirred from the deep bay by an unbroken Super Rod chain!',
  },
};

export interface BubblingFishingSpot {
  id: string;
  name: string;
  x: number;
  y: number;
}

export const BUBBLING_FISHING_CANDIDATES: readonly BubblingFishingSpot[] = [
  { id: 'spot_north_cove', name: 'North Pearl Cove Shoals', x: 11, y: 8 },
  { id: 'spot_surf_channel', name: 'Surf Shack Reef Channel', x: 11, y: 13 },
  { id: 'spot_whirl_eddy', name: 'Whirlpool North Eddy', x: 10, y: 17 },
  { id: 'spot_coconut_point', name: 'Coconut Cape Surge', x: 12, y: 23 },
  { id: 'spot_lighthouse_shoal', name: 'Lighthouse Bluff Tide-Pool', x: 11, y: 29 },
  { id: 'spot_marina_apron', name: 'Olivine T-Pier Swell', x: 8, y: 35 },
  { id: 'spot_boathouse_jetty', name: 'Briney Jetty Breakwater', x: 11, y: 41 },
  { id: 'spot_coral_shoal', name: 'Coral Reef Drop-Off', x: 12, y: 48 },
] as const;

export interface FerryRouteSpec {
  id: 'whirl' | 'coral' | 'boathouse' | 'cove';
  name: string;
  subtitle: string;
  icon: string;
  x: number;
  y: number;
  offshoreWater: boolean;
}

export const PEEKOS_FERRY_ROUTES: readonly FerryRouteSpec[] = [
  {
    id: 'whirl',
    name: 'Whirl Islands Sanctum',
    subtitle: 'Sail straight to Silver Sanctum atoll terrace (5, 21)',
    icon: '🌀',
    x: 5,
    y: 21,
    offshoreWater: false,
  },
  {
    id: 'coral',
    name: 'Coral Treasure Islet',
    subtitle: 'Land on Coral Bay Pearl Islet (4, 48)',
    icon: '🐚',
    x: 4,
    y: 48,
    offshoreWater: false,
  },
  {
    id: 'boathouse',
    name: "Captain Briney's Wharf",
    subtitle: 'Dock at the coastal harbor cottage (17, 44)',
    icon: '⚓',
    x: 17,
    y: 44,
    offshoreWater: false,
  },
  {
    id: 'cove',
    name: 'North Pearl Cove Beach',
    subtitle: 'Anchor right beside Surf Shack & pearl cove (14, 10)',
    icon: '🏖️',
    x: 14,
    y: 10,
    offshoreWater: false,
  },
] as const;

export interface CoralOceanState {
  fishingChain: number;
  bestFishingChain: number;
  fishReeledTotal: number;
  anglerQuestClaimed: boolean;
  ferryTripsTotal: number;
  whirlpoolGrottoDate: string;
  whirlpoolGrottoClears: number;
  laprasGrottoDate: string;
}

const STORAGE_KEY = 'zulfan_coral_ocean_v1';

function defaultState(): CoralOceanState {
  return {
    fishingChain: 0,
    bestFishingChain: 0,
    fishReeledTotal: 0,
    anglerQuestClaimed: false,
    ferryTripsTotal: 0,
    whirlpoolGrottoDate: '',
    whirlpoolGrottoClears: 0,
    laprasGrottoDate: '',
  };
}

export function loadCoralOceanState(): CoralOceanState {
  if (typeof window === 'undefined') return defaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<CoralOceanState>;
    return {
      fishingChain: typeof parsed.fishingChain === 'number' ? Math.max(0, parsed.fishingChain) : 0,
      bestFishingChain: typeof parsed.bestFishingChain === 'number' ? Math.max(0, parsed.bestFishingChain) : 0,
      fishReeledTotal: typeof parsed.fishReeledTotal === 'number' ? Math.max(0, parsed.fishReeledTotal) : 0,
      anglerQuestClaimed: Boolean(parsed.anglerQuestClaimed),
      ferryTripsTotal: typeof parsed.ferryTripsTotal === 'number' ? Math.max(0, parsed.ferryTripsTotal) : 0,
      whirlpoolGrottoDate: typeof parsed.whirlpoolGrottoDate === 'string' ? parsed.whirlpoolGrottoDate : '',
      whirlpoolGrottoClears:
        typeof parsed.whirlpoolGrottoClears === 'number' ? Math.max(0, parsed.whirlpoolGrottoClears) : 0,
      laprasGrottoDate: typeof parsed.laprasGrottoDate === 'string' ? parsed.laprasGrottoDate : '',
    };
  } catch {
    return defaultState();
  }
}

export function saveCoralOceanState(state: CoralOceanState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function isFridayLaprasDay(date = new Date()): boolean {
  return date.getDay() === 5;
}

function pickWeightedSpecies(pool: Array<{ spec: CoastalSpeciesSpec; weight: number }>): CoastalSpeciesSpec {
  const total = pool.reduce((acc, item) => acc + item.weight, 0);
  let r = Math.random() * total;
  for (const item of pool) {
    r -= item.weight;
    if (r <= 0) return item.spec;
  }
  return pool[0].spec;
}

function findSurfSpec(id: string): CoastalSpeciesSpec {
  return CORAL_SURF_SPECIES.find((s) => s.id === id) || CORAL_SURF_SPECIES[0];
}

export function rollCoralCoastSurfEncounter(opts: {
  atmosphere: string;
  weather: string;
  leadLevel?: number;
  date?: Date;
  nearWhirlpoolCave?: boolean;
}) {
  const isNight = opts.atmosphere === 'night';
  const isRain = opts.weather === 'rain';
  const isFriday = isFridayLaprasDay(opts.date);
  const hasSonar = typeof window !== 'undefined' && gameStore.hasKeyItem('aqua_sonar');
  const leadLv = Math.max(8, opts.leadLevel ?? 16);

  const pool: Array<{ spec: CoastalSpeciesSpec; weight: number }> = [
    { spec: findSurfSpec('tentacool'), weight: isNight ? 20 : 30 },
    { spec: findSurfSpec('wingull'), weight: isNight ? 10 : 28 },
    { spec: findSurfSpec('staryu'), weight: isNight ? 24 : 16 },
    { spec: findSurfSpec('chinchou'), weight: isNight ? 32 : 8 },
    { spec: findSurfSpec('mantine'), weight: isRain ? 28 : 14 },
    { spec: findSurfSpec('wailmer'), weight: isRain ? 26 : 8 },
  ];

  const laprasWeight = isFriday ? 18 : opts.nearWhirlpoolCave || hasSonar ? 7 : 2;
  pool.push({ spec: findSurfSpec('lapras'), weight: laprasWeight });

  const picked = pickWeightedSpecies(pool);
  const forcedLevel = Math.max(
    10,
    Math.min(36, Math.round(leadLv * (picked.id === 'lapras' ? 1.05 : 0.92) + (Math.random() * 3 - 1)))
  );

  return {
    habitat: 'water' as const,
    superRod: picked.rarity === 'rare' || picked.rarity === 'epic',
    zoneName:
      picked.id === 'lapras' && isFriday
        ? 'Coral Coast · Friday Sea-Song Tide'
        : 'Coral Coast Open Sea',
    zoneIcon: '🌊',
    forcedLevel,
    forcedSpecies: {
      id: picked.id,
      name: picked.name,
      type: picked.type,
      rarity: picked.rarity,
      colors: picked.colors,
      blurb: picked.blurb,
    },
  };
}

export function getDailyBubblingFishingSpots(dateKey = getTodayDateKey()): BubblingFishingSpot[] {
  let seed = 17;
  for (let i = 0; i < dateKey.length; i++) {
    seed = (Math.imul(seed, 31) + dateKey.charCodeAt(i)) >>> 0;
  }
  const pool = [...BUBBLING_FISHING_CANDIDATES];
  let cursor = seed;
  for (let i = pool.length - 1; i > 0; i--) {
    cursor = (Math.imul(cursor, 1664525) + 1013904223) >>> 0;
    const j = ((cursor >>> 8) % (i + 1) + (i + 1)) % (i + 1);
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, 3);
}

export function findBubblingFishingSpotNear(
  tx: number,
  ty: number,
  dateKey = getTodayDateKey()
): BubblingFishingSpot | undefined {
  return getDailyBubblingFishingSpots(dateKey).find((s) => Math.hypot(s.x - tx, s.y - ty) <= 1.5);
}

export function getPlayerRodTier(): RodTier {
  if (typeof window !== 'undefined') {
    if (gameStore.hasKeyItem('super_rod')) return 'super_rod';
    if (gameStore.hasKeyItem('good_rod')) return 'good_rod';
  }
  return 'old_rod';
}

export function incrementFishingChain(isBubblingSpot: boolean): {
  chain: number;
  bestChain: number;
  fishReeledTotal: number;
  shinyBuffActivated: boolean;
} {
  const st = loadCoralOceanState();
  st.fishingChain += 1;
  st.fishReeledTotal += 1;
  if (st.fishingChain > st.bestFishingChain) {
    st.bestFishingChain = st.fishingChain;
  }
  saveCoralOceanState(st);

  const shinyBuffActivated = st.fishingChain >= 3 || (isBubblingSpot && st.fishingChain >= 2);
  if (shinyBuffActivated && typeof window !== 'undefined') {
    gameStore.setBuff({ shinyBoostUntil: Date.now() + 3 * 60_000 });
  }
  return {
    chain: st.fishingChain,
    bestChain: st.bestFishingChain,
    fishReeledTotal: st.fishReeledTotal,
    shinyBuffActivated,
  };
}

export function resetFishingChain(): void {
  const st = loadCoralOceanState();
  if (st.fishingChain === 0) return;
  st.fishingChain = 0;
  saveCoralOceanState(st);
}

export function rollCoralCoastFishingEncounter(opts: {
  rodTier: RodTier;
  chain: number;
  isBubbling: boolean;
  atmosphere: string;
  leadLevel?: number;
}) {
  const isNight = opts.atmosphere === 'night';
  const leadLv = Math.max(8, opts.leadLevel ?? 16);
  const boostedRarity = opts.chain >= 3 || opts.isBubbling;

  const pool: Array<{ spec: CoastalSpeciesSpec; weight: number }> = [
    { spec: findSurfSpec('tentacool'), weight: 22 },
    { spec: findSurfSpec('wingull'), weight: 16 },
    { spec: FISHING_BONUS_SPECIES.kafkoi, weight: 24 },
  ];

  if (opts.rodTier === 'good_rod' || opts.rodTier === 'super_rod' || boostedRarity) {
    pool.push({ spec: findSurfSpec('staryu'), weight: isNight ? 20 : 14 });
    pool.push({ spec: findSurfSpec('chinchou'), weight: isNight ? 26 : 10 });
    pool.push({ spec: FISHING_BONUS_SPECIES.delphino, weight: 16 });
  }

  if (opts.rodTier === 'super_rod' || boostedRarity) {
    pool.push({ spec: findSurfSpec('mantine'), weight: 14 });
    pool.push({ spec: findSurfSpec('lapras'), weight: opts.isBubbling ? 10 : 5 });
    pool.push({ spec: FISHING_BONUS_SPECIES.gyarados, weight: opts.rodTier === 'super_rod' ? 12 : 6 });
  }

  const picked = pickWeightedSpecies(pool);
  const superRod = opts.rodTier === 'super_rod' || boostedRarity;
  const levelBoost = opts.rodTier === 'super_rod' ? 1.04 : opts.rodTier === 'good_rod' ? 0.94 : 0.84;
  const forcedLevel = Math.max(10, Math.min(38, Math.round(leadLv * levelBoost + Math.random() * 2)));

  return {
    habitat: 'water' as const,
    superRod,
    zoneName: opts.isBubbling
      ? `Coral Coast · Bubbling Spot (Chain ×${Math.max(1, opts.chain)})`
      : `Coral Coast Fishing (Chain ×${Math.max(1, opts.chain)})`,
    zoneIcon: '🎣',
    forcedLevel,
    forcedSpecies: {
      id: picked.id,
      name: picked.name,
      type: picked.type,
      rarity: picked.rarity,
      colors: picked.colors,
      blurb: picked.blurb,
    },
  };
}

export function claimAnglerSkiffReward(): {
  ok: boolean;
  alreadyClaimed: boolean;
  message: string;
} {
  const st = loadCoralOceanState();
  if (st.anglerQuestClaimed) {
    return {
      ok: false,
      alreadyClaimed: true,
      message: 'Old Angler: "That Super Rod serves you well! Aim for a 3+ Bubbling Chain to draw Gyarados and Lapras!"',
    };
  }
  if (st.fishReeledTotal < 3 && st.bestFishingChain < 2) {
    return {
      ok: false,
      alreadyClaimed: false,
      message: `Old Angler: "Reel in 3 bites anywhere off the coast OR build a 2× Chain! Progress: ${st.fishReeledTotal}/3 catches, best chain ${st.bestFishingChain}/2."`,
    };
  }

  gameStore.addKeyItem('super_rod');
  gameStore.addBagItem('netball', 3);
  gameStore.addMoney(400);
  st.anglerQuestClaimed = true;
  saveCoralOceanState(st);

  return {
    ok: true,
    alreadyClaimed: false,
    message:
      'ANGLER QUEST COMPLETE! Received the master SUPER ROD, 3× Net Balls, and +₱400! Cast into Bubbling Spots to hook Lapras and Gyarados!',
  };
}

export function recordFerryTrip(): number {
  const st = loadCoralOceanState();
  st.ferryTripsTotal += 1;
  saveCoralOceanState(st);
  return st.ferryTripsTotal;
}

export function isWhirlpoolGrottoClaimedToday(): boolean {
  return loadCoralOceanState().whirlpoolGrottoDate === getTodayDateKey();
}

export function exploreWhirlpoolGrotto(): {
  ok: boolean;
  alreadyClaimed: boolean;
  message: string;
} {
  const st = loadCoralOceanState();
  const today = getTodayDateKey();
  if (st.whirlpoolGrottoDate === today) {
    return {
      ok: false,
      alreadyClaimed: true,
      message:
        'You already calmed the northern Whirlpool Cavern today and gathered its washed-in relic cache. Return tomorrow or challenge the Grotto Lapras!',
    };
  }

  gameStore.addBagItem('blue_shard', 1);
  gameStore.addBagItem('shoal_shell', 1);
  gameStore.addBagItem('netball', 1);
  gameStore.addMoney(200);
  st.whirlpoolGrottoDate = today;
  st.whirlpoolGrottoClears += 1;
  saveCoralOceanState(st);

  return {
    ok: true,
    alreadyClaimed: false,
    message:
      'WHIRLPOOL GROTTO EXPLORED! Inside the hollow sea-rock alcove you uncovered 1× Blue Shard, 1× Shoal Shell, 1× Net Ball, and +₱200!',
  };
}

export function buildGrottoLaprasEncounter(leadLevel = 20, date = new Date()) {
  const st = loadCoralOceanState();
  st.laprasGrottoDate = getTodayDateKey();
  saveCoralOceanState(st);

  const isFriday = isFridayLaprasDay(date);
  const laprasSpec = findSurfSpec('lapras');
  const forcedLevel = Math.max(18, Math.min(42, Math.round(leadLevel * (isFriday ? 1.08 : 0.98))));
  return {
    habitat: 'water' as const,
    superRod: true,
    zoneName: isFriday
      ? 'Whirlpool Grotto (Friday Sea-Song Guardian)'
      : 'Whirlpool Sea-Rock Secret Grotto',
    zoneIcon: '🌀',
    forcedLevel,
    forcedSpecies: {
      id: 'lapras',
      name: isFriday ? 'Friday Song Lapras' : 'Grotto Lapras',
      type: laprasSpec.type,
      rarity: 'epic' as const,
      colors: laprasSpec.colors,
      blurb: isFriday
        ? "Friday's gentle sea guardian singing inside the sheltered northern sea-rock grotto!"
        : laprasSpec.blurb,
    },
  };
}
