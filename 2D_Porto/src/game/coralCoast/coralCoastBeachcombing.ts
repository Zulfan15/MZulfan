import { gameStore, type BagItemKey, type GameState } from '../store';
import { CORAL_COAST_TRAINER_IDS } from '../pokemonRpgData';
import { getTodayDateKey, loadCoralCoastState } from './coralCoastSystems';
import { loadCoralOceanState, type CoastalSpeciesSpec } from './coralCoastOcean';
import { loadSurfShackState } from './surfShackSystems';

export interface BeachcombingSpot {
  id: string;
  name: string;
  x: number;
  y: number;
}

export const BEACHCOMBING_CANDIDATES: readonly BeachcombingSpot[] = [
  { id: 'bc_cove_nw', name: 'North Cove Shell Drift', x: 15, y: 6 },
  { id: 'bc_cove_ne', name: 'Palm Shade Sandbar', x: 19, y: 7 },
  { id: 'bc_shack_nw', name: 'Pearl Cove Shallows', x: 16, y: 10 },
  { id: 'bc_surf_shore', name: 'Surf Shack Driftline', x: 14, y: 13 },
  { id: 'bc_boulder_cove', name: 'Crag Cove Sandspit', x: 13, y: 16 },
  { id: 'bc_cape_north', name: 'Coconut Cape Dune', x: 14, y: 21 },
  { id: 'bc_tiki_west', name: 'Tiki Court Driftwood', x: 14, y: 23 },
  { id: 'bc_cape_south', name: 'South Tide-Pool Bank', x: 15, y: 27 },
] as const;

export const TIDE_POOL_TILES: readonly { x: number; y: number }[] = [
  { x: 13, y: 25 },
  { x: 14, y: 25 },
  { x: 13, y: 26 },
  { x: 14, y: 26 },
] as const;

export const TIDE_POOL_STAND_TILE = { x: 15, y: 25 } as const;

export const TIDE_POOL_SPECIES: readonly CoastalSpeciesSpec[] = [
  {
    id: 'corsola',
    name: 'Corsola',
    type: 'Water',
    rarity: 'uncommon',
    colors: ['#fb7185', '#fef9c3'],
    blurb: 'Pink reef coral Pokémon that basks in warm sun-kissed Coral Coast tide pools at low tide.',
  },
  {
    id: 'shellder',
    name: 'Shellder',
    type: 'Water',
    rarity: 'common',
    colors: ['#7e22ce', '#cbd5e1'],
    blurb: 'Clamps tightly inside damp coastal sandbars while waiting for the next incoming swell.',
  },
  {
    id: 'krabby',
    name: 'Krabby',
    type: 'Water',
    rarity: 'common',
    colors: ['#ea580c', '#fef3c7'],
    blurb: 'Scuttles sideways across exposed low-tide coral basins blowing frothy coastal bubbles.',
  },
] as const;

export interface CoralBeachcombState {
  claimedDate: string;
  claimedIds: string[];
  totalFinds: number;
  tideOverride: 'auto' | 'low' | 'high';
  tidePoolLootDate: string;
}

const STORAGE_KEY = 'zulfan_coral_beachcomb_v1';

function defaultState(): CoralBeachcombState {
  return {
    claimedDate: getTodayDateKey(),
    claimedIds: [],
    totalFinds: 0,
    tideOverride: 'auto',
    tidePoolLootDate: '',
  };
}

export function loadBeachcombState(): CoralBeachcombState {
  if (typeof window === 'undefined') return defaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const p = JSON.parse(raw) as Partial<CoralBeachcombState>;
    const today = getTodayDateKey();
    const sameDay = p.claimedDate === today;
    return {
      claimedDate: today,
      claimedIds: sameDay && Array.isArray(p.claimedIds) ? p.claimedIds.map(String) : [],
      totalFinds: typeof p.totalFinds === 'number' ? Math.max(0, p.totalFinds) : 0,
      tideOverride: p.tideOverride === 'low' || p.tideOverride === 'high' ? p.tideOverride : 'auto',
      tidePoolLootDate: typeof p.tidePoolLootDate === 'string' ? p.tidePoolLootDate : '',
    };
  } catch {
    return defaultState();
  }
}

export function saveBeachcombState(st: CoralBeachcombState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
  } catch {
    // ignore storage errors
  }
}

export function getDailyBeachcombingSpots(dateKey = getTodayDateKey()): BeachcombingSpot[] {
  let seed = 43;
  for (let i = 0; i < dateKey.length; i++) {
    seed = (Math.imul(seed, 33) + dateKey.charCodeAt(i)) >>> 0;
  }
  const pool = [...BEACHCOMBING_CANDIDATES];
  let cursor = seed;
  for (let i = pool.length - 1; i > 0; i--) {
    cursor = (Math.imul(cursor, 1664525) + 1013904223) >>> 0;
    const j = ((cursor >>> 8) % (i + 1) + (i + 1)) % (i + 1);
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, 5);
}

export function isBeachcombClaimedToday(spotId: string, dateKey = getTodayDateKey()): boolean {
  const st = loadBeachcombState();
  if (st.claimedDate !== dateKey) return false;
  return st.claimedIds.includes(spotId);
}

const BEACHCOMB_LOOT_TABLE: ReadonlyArray<{
  key: BagItemKey;
  name: string;
  qty: number;
  weight: number;
}> = [
  { key: 'shoal_salt', name: 'Shoal Salt', qty: 1, weight: 25 },
  { key: 'shoal_shell', name: 'Shoal Shell', qty: 1, weight: 25 },
  { key: 'red_shard', name: 'Red Shard', qty: 1, weight: 10 },
  { key: 'blue_shard', name: 'Blue Shard', qty: 1, weight: 10 },
  { key: 'yellow_shard', name: 'Yellow Shard', qty: 1, weight: 8 },
  { key: 'green_shard', name: 'Green Shard', qty: 1, weight: 8 },
  { key: 'pearl', name: 'Lustrous Pearl', qty: 1, weight: 8 },
  { key: 'heart_scale', name: 'Heart Scale', qty: 1, weight: 6 },
];

export function claimBeachcombingSpot(
  spotId: string,
  dateKey = getTodayDateKey()
): {
  ok: boolean;
  itemName?: string;
  itemKey?: BagItemKey;
  qty: number;
  remainingToday: number;
  message: string;
} {
  const daily = getDailyBeachcombingSpots(dateKey);
  const spot = daily.find((s) => s.id === spotId);
  if (!spot) {
    return { ok: false, qty: 0, remainingToday: 0, message: 'Nothing washed ashore at this spot right now.' };
  }

  const st = loadBeachcombState();
  if (st.claimedIds.includes(spotId)) {
    const remaining = Math.max(0, 5 - st.claimedIds.length);
    return { ok: false, qty: 0, remainingToday: remaining, message: 'You already combed this spot today!' };
  }

  const totalW = BEACHCOMB_LOOT_TABLE.reduce((acc, row) => acc + row.weight, 0);
  let r = Math.random() * totalW;
  let picked = BEACHCOMB_LOOT_TABLE[0];
  for (const row of BEACHCOMB_LOOT_TABLE) {
    r -= row.weight;
    if (r <= 0) {
      picked = row;
      break;
    }
  }

  st.claimedDate = dateKey;
  st.claimedIds.push(spotId);
  st.totalFinds += 1;
  saveBeachcombState(st);

  gameStore.addBagItem(picked.key, picked.qty);
  const remainingToday = Math.max(0, 5 - st.claimedIds.length);

  return {
    ok: true,
    itemName: picked.name,
    itemKey: picked.key,
    qty: picked.qty,
    remainingToday,
    message: `Beachcombed ${spot.name} and uncovered ${picked.qty}× ${picked.name}! (${remainingToday}/5 sparkling shells remaining today)`,
  };
}

export function setCoralTideOverride(override: 'auto' | 'low' | 'high'): CoralBeachcombState {
  const st = loadBeachcombState();
  st.tideOverride = override;
  saveBeachcombState(st);
  return st;
}

export function getCoralCoastTideState(date = new Date()): {
  phase: 'low' | 'high';
  isLowTide: boolean;
  label: string;
  nextChangeMinutes: number;
  override: 'auto' | 'low' | 'high';
} {
  const st = loadBeachcombState();
  const autoLow = Math.floor(date.getHours() / 3) % 2 === 0;
  const phase: 'low' | 'high' =
    st.tideOverride === 'low' ? 'low' : st.tideOverride === 'high' ? 'high' : autoLow ? 'low' : 'high';
  const blockMins = (date.getHours() % 3) * 60 + date.getMinutes();
  const nextChangeMinutes = Math.max(1, 180 - blockMins);
  return {
    phase,
    isLowTide: phase === 'low',
    label: phase === 'low' ? 'LOW TIDE (Tide Pool Open)' : 'HIGH TIDE (Waves High)',
    nextChangeMinutes,
    override: st.tideOverride,
  };
}

export function exploreLowTidePool(leadLevel = 16): {
  bonusLootMessage: string | null;
  detail: {
    habitat: 'water';
    superRod: boolean;
    zoneName: string;
    zoneIcon: string;
    forcedLevel: number;
    forcedSpecies: {
      id: string;
      name: string;
      type: 'Water';
      rarity: 'common' | 'uncommon' | 'rare' | 'epic';
      colors: [string, string];
      blurb: string;
    };
  };
} {
  const st = loadBeachcombState();
  const today = getTodayDateKey();
  let bonusLootMessage: string | null = null;
  if (st.tidePoolLootDate !== today) {
    st.tidePoolLootDate = today;
    saveBeachcombState(st);
    gameStore.addBagItem('shoal_salt', 1);
    gameStore.addBagItem('shoal_shell', 1);
    bonusLootMessage = 'Bonus Low-Tide Find: 1× Shoal Salt & 1× Shoal Shell added to your Bag!';
  }

  const picked = TIDE_POOL_SPECIES[Math.floor(Math.random() * TIDE_POOL_SPECIES.length)];
  const lv = Math.max(10, Math.min(34, Math.round(leadLevel * 0.92 + Math.random() * 2)));

  return {
    bonusLootMessage,
    detail: {
      habitat: 'water',
      superRod: picked.rarity !== 'common',
      zoneName: 'Coral Coast Low-Tide Pool',
      zoneIcon: '🐚',
      forcedLevel: lv,
      forcedSpecies: {
        id: picked.id,
        name: picked.name,
        type: picked.type,
        rarity: picked.rarity,
        colors: picked.colors,
        blurb: picked.blurb,
      },
    },
  };
}

export function getCoralCoastRangerProgress(state: GameState): {
  stamps: Array<{ id: string; label: string; done: boolean }>;
  count: number;
  total: number;
  complete: boolean;
} {
  const bc = loadBeachcombState();
  const coast = loadCoralCoastState();
  const ocean = loadCoralOceanState();
  const shack = loadSurfShackState();

  const stamps = [
    { id: 'beachcomb', label: 'Beachcomb Sand Shell', done: bc.totalFinds >= 1 },
    {
      id: 'landmark',
      label: 'Landmark Activity (Pagoda / Arch / Boulder / Tiki)',
      done:
        coast.bellchimeSolvedTotal >= 1 ||
        coast.shardsTradedTotal >= 1 ||
        coast.boulderSmashedTotal >= 1 ||
        coast.smoothiesOrderedTotal >= 1,
    },
    {
      id: 'ocean',
      label: 'West Sea Activity (Fish / Ferry / Grotto)',
      done:
        ocean.fishReeledTotal >= 1 ||
        ocean.ferryTripsTotal >= 1 ||
        ocean.whirlpoolGrottoClears >= 1,
    },
    {
      id: 'shack',
      label: 'Surf Shack Activity (Mantine / Volley / Kai)',
      done:
        shack.mantineRunsTotal >= 1 ||
        shack.volleyWinsTotal >= 1 ||
        shack.surfTrialWins >= 1 ||
        shack.shellBellsCrafted >= 1,
    },
    {
      id: 'trainer',
      label: 'Defeat a Coral Coast Beach Trainer',
      done: CORAL_COAST_TRAINER_IDS.some((id) => state.defeatedTrainers.includes(id)),
    },
  ];
  const count = stamps.filter((s) => s.done).length;
  return { stamps, count, total: 5, complete: count === 5 };
}
