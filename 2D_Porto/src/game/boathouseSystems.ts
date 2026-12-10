import { gameStore, type BagItemKey } from './store';
import { sfx } from './sfx';
import type { RouteTrainer } from './pokemonRpgData';

export const BOATHOUSE_STATE_KEY = 'town:boathouse_v1';
export const BOATHOUSE_BRINEY_TRAINER_ID = 'quest-boathouse-captain-briney';
export const BOATHOUSE_DECKHAND_TRAINER_ID = 'quest-boathouse-briney-deckhand';

export type BoathouseRodId = 'bamboo' | 'salt' | 'super';
export type BoathouseBaitId = 'none' | 'oran_berry' | 'sitrus_berry';
export type BoathouseDailyTaskId = 'care' | 'fish' | 'voyage';

export interface BoathouseState {
  peekoCareDate: string;
  peekoScoutDate: string;
  peekoBond: number;
  peekoBondClaimed: number[];
  brineyWins: number;
  fishCaughtTotal: number;
  fishBestLengthCm: number;
  fishChain: number;
  bestFishChain: number;
  speciesBestCm: Record<string, number>;
  fishDexSpecies: string[];
  fishCaughtDate: string;
  fishCaughtToday: number;
  bottleDate: string;
  dailyStampDate: string;
  dailyStampClaimed: boolean;
  dailyTasksToday: {
    care: boolean;
    fish: boolean;
    voyage: boolean;
  };
}

export interface BoathouseRodSpec {
  id: BoathouseRodId;
  name: string;
  windowHalf: number;
  perfectHalf: number;
  rewardMoney: number;
  rewardBp: number;
  speedMult: number;
  desc: string;
}

export const BOATHOUSE_ROD_TIERS: readonly BoathouseRodSpec[] = [
  {
    id: 'bamboo',
    name: 'Old Bamboo Rod',
    windowHalf: 0.24,
    perfectHalf: 0.08,
    rewardMoney: 80,
    rewardBp: 2,
    speedMult: 0.9,
    desc: 'Wide green catch zone (+₽80 & +2 BP per haul).',
  },
  {
    id: 'salt',
    name: 'Good Salt Rod',
    windowHalf: 0.17,
    perfectHalf: 0.06,
    rewardMoney: 140,
    rewardBp: 3,
    speedMult: 1.25,
    desc: 'Balanced medium window (+₽140 & +3 BP per haul).',
  },
  {
    id: 'super',
    name: 'Master Super Rod',
    windowHalf: 0.11,
    perfectHalf: 0.04,
    rewardMoney: 220,
    rewardBp: 5,
    speedMult: 1.65,
    desc: 'Tight pro sweet-spot (+₽220, +5 BP & trophy Gyarados/Empoleon!).',
  },
];

export interface BoathouseBaitSpec {
  id: BoathouseBaitId;
  name: string;
  bagKey?: BagItemKey;
  iconKey: string;
  windowBonus: number;
  rarePullBonus: number;
  desc: string;
}

export const BOATHOUSE_BAIT_SPECS: readonly BoathouseBaitSpec[] = [
  {
    id: 'none',
    name: 'Free Drift Lure',
    iconKey: 'good_rod',
    windowBonus: 0,
    rarePullBonus: 0,
    desc: 'Standard brine-soaked lure. Unlimited casts.',
  },
  {
    id: 'oran_berry',
    name: 'Oran Berry Bait',
    bagKey: 'oran_berry',
    iconKey: 'oran_berry',
    windowBonus: 0.055,
    rarePullBonus: 0.08,
    desc: 'Consumes 1 Oran Berry: wider catch zone (+12%) & steadier bites.',
  },
  {
    id: 'sitrus_berry',
    name: 'Sitrus Berry Bait',
    bagKey: 'sitrus_berry',
    iconKey: 'sitrus_berry',
    windowBonus: 0.035,
    rarePullBonus: 0.22,
    desc: 'Consumes 1 Sitrus Berry: rare species +22% & extra Shiny luck!',
  },
];

export interface BoathouseFishSpecies {
  speciesId: string;
  name: string;
  type: string;
  primaryType: 'Water' | 'Dragon' | 'Rock';
  colors: [string, string];
  minCm: number;
  maxCm: number;
  rarity: 'common' | 'uncommon' | 'rare';
  bonusMoney: number;
}

export const BOATHOUSE_FISH_SPECIES: readonly BoathouseFishSpecies[] = [
  {
    speciesId: 'omanyte',
    name: 'Omanyte',
    type: 'ROCK · WATER',
    primaryType: 'Rock',
    colors: ['#38bdf8', '#d6b87b'],
    minCm: 32,
    maxCm: 54,
    rarity: 'common',
    bonusMoney: 20,
  },
  {
    speciesId: 'kabuto',
    name: 'Kabuto',
    type: 'ROCK · WATER',
    primaryType: 'Rock',
    colors: ['#b45309', '#451a03'],
    minCm: 35,
    maxCm: 58,
    rarity: 'common',
    bonusMoney: 20,
  },
  {
    speciesId: 'dratini',
    name: 'Dratini',
    type: 'DRAGON',
    primaryType: 'Dragon',
    colors: ['#60a5fa', '#e0f2fe'],
    minCm: 110,
    maxCm: 195,
    rarity: 'uncommon',
    bonusMoney: 50,
  },
  {
    speciesId: 'samurott',
    name: 'Samurott',
    type: 'WATER',
    primaryType: 'Water',
    colors: ['#2563eb', '#f8fafc'],
    minCm: 135,
    maxCm: 185,
    rarity: 'uncommon',
    bonusMoney: 70,
  },
  {
    speciesId: 'empoleon',
    name: 'Empoleon',
    type: 'WATER · STEEL',
    primaryType: 'Water',
    colors: ['#0f766e', '#fde047'],
    minCm: 155,
    maxCm: 210,
    rarity: 'rare',
    bonusMoney: 110,
  },
  {
    speciesId: 'gyarados',
    name: 'Gyarados',
    type: 'WATER · FLYING',
    primaryType: 'Water',
    colors: ['#0284c7', '#fef08a'],
    minCm: 540,
    maxCm: 720,
    rarity: 'rare',
    bonusMoney: 140,
  },
];

export interface BoathouseSellItem {
  bagKey: BagItemKey;
  name: string;
  iconKey: string;
  premiumPrice: number;
  desc: string;
}

export const BOATHOUSE_SELL_PREMIUM: readonly BoathouseSellItem[] = [
  {
    bagKey: 'pearl',
    name: 'Lustrous Pearl',
    iconKey: 'pearl',
    premiumPrice: 320,
    desc: '+25% Captain Appraisal vs Poké Mart.',
  },
  {
    bagKey: 'heart_scale',
    name: 'Heart Scale',
    iconKey: 'heart_scale',
    premiumPrice: 280,
    desc: 'Collector demand along Hoenn shipping lanes.',
  },
  {
    bagKey: 'star_piece',
    name: 'Star Piece',
    iconKey: 'star_piece',
    premiumPrice: 520,
    desc: 'Abyssal crystal star valued by West Sea traders.',
  },
  {
    bagKey: 'nugget',
    name: 'Gold Nugget',
    iconKey: 'nugget',
    premiumPrice: 620,
    desc: 'Pure salvaged bullion from Galleon Rift.',
  },
];

export interface BoathouseRelicBarterSpec {
  id: string;
  costKey: BagItemKey;
  costQty: number;
  costName: string;
  costIconKey: string;
  rewardKey: BagItemKey;
  rewardQty: number;
  rewardName: string;
  rewardIconKey: string;
  desc: string;
}

export const BOATHOUSE_RELIC_BARTER: readonly BoathouseRelicBarterSpec[] = [
  {
    id: 'barter_net_pack',
    costKey: 'pearl',
    costQty: 2,
    costName: '2× Pearl',
    costIconKey: 'pearl',
    rewardKey: 'netball',
    rewardQty: 3,
    rewardName: 'Net Ball ×3',
    rewardIconKey: 'netball',
    desc: 'Swap 2 Pearls for a 3-pack of Sea Net Balls.',
  },
  {
    id: 'barter_water_stone',
    costKey: 'star_piece',
    costQty: 1,
    costName: '1× Star Piece',
    costIconKey: 'star_piece',
    rewardKey: 'water_stone',
    rewardQty: 1,
    rewardName: 'Water Stone',
    rewardIconKey: 'water_stone',
    desc: 'Exchange 1 Star Piece for a genuine Water Stone.',
  },
  {
    id: 'barter_full_restore',
    costKey: 'heart_scale',
    costQty: 2,
    costName: '2× Heart Scale',
    costIconKey: 'heart_scale',
    rewardKey: 'full_restore',
    rewardQty: 2,
    rewardName: 'Full Restore ×2',
    rewardIconKey: 'full_restore',
    desc: 'Trade 2 Heart Scales for S.S. Tidal medical Full Restores.',
  },
];

export interface BoathouseShopItem {
  id: string;
  bagKey: BagItemKey;
  qty: number;
  name: string;
  iconKey: string;
  currency: 'money' | 'bp';
  baseCost: number;
  desc: string;
}

export const BOATHOUSE_DIVE_SHOP: readonly BoathouseShopItem[] = [
  {
    id: 'boat_oran_bait',
    bagKey: 'oran_berry',
    qty: 2,
    name: 'Oran Berry ×2',
    iconKey: 'oran_berry',
    currency: 'money',
    baseCost: 90,
    desc: 'Fresh pier angling bait (+12% reel zone) or quick +20 HP snacks.',
  },
  {
    id: 'boat_netball',
    bagKey: 'netball',
    qty: 3,
    name: 'Net Ball ×3',
    iconKey: 'netball',
    currency: 'money',
    baseCost: 450,
    desc: '3× capture rate against aquatic Pokémon in West Sea.',
  },
  {
    id: 'boat_quickball',
    bagKey: 'quickball',
    qty: 3,
    name: 'Quick Ball ×3',
    iconKey: 'quickball',
    currency: 'money',
    baseCost: 520,
    desc: 'Best on Turn 1 when surfacing wild sea encounters!',
  },
  {
    id: 'boat_ultraball',
    bagKey: 'ultraball',
    qty: 3,
    name: 'Ultra Ball ×3',
    iconKey: 'ultraball',
    currency: 'money',
    baseCost: 600,
    desc: 'Reliable heavy-duty catchers for Lugia & Kyogre.',
  },
  {
    id: 'boat_hyper_potion',
    bagKey: 'hyper_potion',
    qty: 2,
    name: 'Hyper Potion ×2',
    iconKey: 'hyper_potion',
    currency: 'money',
    baseCost: 420,
    desc: 'Restores 150 HP mid-voyage during trainer battles.',
  },
  {
    id: 'boat_water_stone',
    bagKey: 'water_stone',
    qty: 1,
    name: 'Water Stone',
    iconKey: 'water_stone',
    currency: 'bp',
    baseCost: 12,
    desc: 'Deep-blue evolution stone for aquatic partners.',
  },
  {
    id: 'boat_dawn_stone',
    bagKey: 'dawn_stone',
    qty: 1,
    name: 'Dawn Stone',
    iconKey: 'dawn_stone',
    currency: 'bp',
    baseCost: 14,
    desc: 'Sparkling dawn gem mined near Whirl Islands.',
  },
];

export interface WestSeaTideInfo {
  id: 'high' | 'calm' | 'abyssal';
  label: string;
  badge: string;
  desc: string;
  windowBonus: number;
  rarePullBonus: number;
  salvageBonusPct: number;
}

const WEST_SEA_TIDES: readonly WestSeaTideInfo[] = [
  {
    id: 'high',
    label: 'HIGH TIDE SWELL',
    badge: 'RARE PULL +15%',
    desc: 'Strong Hoenn currents draw Empoleon & Gyarados toward Briney’s pier.',
    windowBonus: 0,
    rarePullBonus: 0.15,
    salvageBonusPct: 0,
  },
  {
    id: 'calm',
    label: 'CALM LAGOON EBB',
    badge: 'WIDE ZONE +12%',
    desc: 'Glassy coastal water widens your angling strike window across all rods.',
    windowBonus: 0.035,
    rarePullBonus: 0.04,
    salvageBonusPct: 0,
  },
  {
    id: 'abyssal',
    label: 'ABYSSAL DRIFT',
    badge: 'SALVAGE +10%',
    desc: 'Deep trench upwellings boost Briney’s salvage payout by an extra +10%!',
    windowBonus: 0.015,
    rarePullBonus: 0.08,
    salvageBonusPct: 10,
  },
];

export function getCurrentWestSeaTide(now: Date = new Date()): WestSeaTideInfo {
  const slot = Math.floor(now.getHours() / 4) % WEST_SEA_TIDES.length;
  return WEST_SEA_TIDES[slot] || WEST_SEA_TIDES[0];
}

function getTodayStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getFeaturedSalvageKey(dateStamp: string = getTodayStamp()): BagItemKey {
  let hash = 0;
  for (let i = 0; i < dateStamp.length; i++) {
    hash = (hash * 31 + dateStamp.charCodeAt(i)) >>> 0;
  }
  const picked = BOATHOUSE_SELL_PREMIUM[hash % BOATHOUSE_SELL_PREMIUM.length];
  return picked.bagKey;
}

export function getCaptainSalvagePrice(
  bagKey: BagItemKey,
  dateStamp: string = getTodayStamp(),
  now: Date = new Date()
): { price: number; isFeatured: boolean; pctBonus: number } {
  const item = BOATHOUSE_SELL_PREMIUM.find((s) => s.bagKey === bagKey);
  if (!item) return { price: 0, isFeatured: false, pctBonus: 0 };
  const featured = getFeaturedSalvageKey(dateStamp) === bagKey;
  const tide = getCurrentWestSeaTide(now);
  const baseMartPrice = item.premiumPrice / 1.25;
  const pctBonus = (featured ? 40 : 25) + tide.salvageBonusPct;
  const price = Math.round(baseMartPrice * (1 + pctBonus / 100));
  return { price, isFeatured: featured, pctBonus };
}

export function computeChainShinyMult(chain: number): 1 | 2 | 3 | 4 {
  if (chain >= 6) return 4;
  if (chain >= 4) return 3;
  if (chain >= 2) return 2;
  return 1;
}

const DEFAULT_BOATHOUSE_STATE: BoathouseState = {
  peekoCareDate: '',
  peekoScoutDate: '',
  peekoBond: 0,
  peekoBondClaimed: [],
  brineyWins: 0,
  fishCaughtTotal: 0,
  fishBestLengthCm: 0,
  fishChain: 0,
  bestFishChain: 0,
  speciesBestCm: {},
  fishDexSpecies: [],
  fishCaughtDate: '',
  fishCaughtToday: 0,
  bottleDate: '',
  dailyStampDate: '',
  dailyStampClaimed: false,
  dailyTasksToday: {
    care: false,
    fish: false,
    voyage: false,
  },
};

function freshDefaultBoathouseState(): BoathouseState {
  return {
    ...DEFAULT_BOATHOUSE_STATE,
    peekoBondClaimed: [],
    speciesBestCm: {},
    fishDexSpecies: [],
    dailyTasksToday: { care: false, fish: false, voyage: false },
  };
}

function normalizeDailyRollovers(st: BoathouseState): BoathouseState {
  const today = getTodayStamp();
  if (st.fishCaughtDate !== today) {
    st.fishCaughtDate = today;
    st.fishCaughtToday = 0;
  }
  if (st.dailyStampDate !== today) {
    st.dailyStampDate = today;
    st.dailyStampClaimed = false;
    st.dailyTasksToday = { care: false, fish: false, voyage: false };
  }
  return st;
}

export function loadBoathouseState(): BoathouseState {
  if (typeof window === 'undefined') {
    return normalizeDailyRollovers(freshDefaultBoathouseState());
  }
  try {
    const raw = window.localStorage.getItem(BOATHOUSE_STATE_KEY);
    if (!raw) return normalizeDailyRollovers(freshDefaultBoathouseState());
    const parsed = JSON.parse(raw) as Partial<BoathouseState>;
    const hydrated: BoathouseState = {
      ...DEFAULT_BOATHOUSE_STATE,
      ...parsed,
      peekoBond: typeof parsed.peekoBond === 'number' ? Math.max(0, Math.min(5, parsed.peekoBond)) : 0,
      peekoBondClaimed: Array.isArray(parsed.peekoBondClaimed) ? parsed.peekoBondClaimed : [],
      fishDexSpecies: Array.isArray(parsed.fishDexSpecies) ? parsed.fishDexSpecies : [],
      speciesBestCm:
        parsed.speciesBestCm && typeof parsed.speciesBestCm === 'object' ? { ...parsed.speciesBestCm } : {},
      brineyWins: typeof parsed.brineyWins === 'number' ? parsed.brineyWins : 0,
      fishCaughtTotal: typeof parsed.fishCaughtTotal === 'number' ? parsed.fishCaughtTotal : 0,
      fishBestLengthCm: typeof parsed.fishBestLengthCm === 'number' ? parsed.fishBestLengthCm : 0,
      fishChain: typeof parsed.fishChain === 'number' ? Math.max(0, parsed.fishChain) : 0,
      bestFishChain: typeof parsed.bestFishChain === 'number' ? Math.max(0, parsed.bestFishChain) : 0,
      fishCaughtToday: typeof parsed.fishCaughtToday === 'number' ? parsed.fishCaughtToday : 0,
      peekoScoutDate: typeof parsed.peekoScoutDate === 'string' ? parsed.peekoScoutDate : '',
      bottleDate: typeof parsed.bottleDate === 'string' ? parsed.bottleDate : '',
      dailyStampClaimed: Boolean(parsed.dailyStampClaimed),
      dailyTasksToday: {
        care: Boolean(parsed.dailyTasksToday?.care),
        fish: Boolean(parsed.dailyTasksToday?.fish),
        voyage: Boolean(parsed.dailyTasksToday?.voyage),
      },
    };
    return normalizeDailyRollovers(hydrated);
  } catch {
    return normalizeDailyRollovers(freshDefaultBoathouseState());
  }
}

export function saveBoathouseState(next: BoathouseState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BOATHOUSE_STATE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota
  }
  window.dispatchEvent(new CustomEvent('town:boathouse-updated', { detail: next }));
}

export function markBoathouseDailyTask(taskId: BoathouseDailyTaskId): BoathouseState {
  const st = loadBoathouseState();
  if (!st.dailyTasksToday[taskId]) {
    st.dailyTasksToday[taskId] = true;
    saveBoathouseState(st);
  }
  return st;
}

export function resetFishingChain(): BoathouseState {
  const st = loadBoathouseState();
  if (st.fishChain !== 0) {
    st.fishChain = 0;
    saveBoathouseState(st);
  }
  return st;
}

export function consumeBoathouseBait(baitId: BoathouseBaitId): boolean {
  if (baitId === 'none') return true;
  const spec = BOATHOUSE_BAIT_SPECS.find((b) => b.id === baitId);
  if (!spec || !spec.bagKey) return false;
  return gameStore.useBagItem(spec.bagKey);
}

export function treatBoathousePeeko(): {
  alreadyCared: boolean;
  bondMilestoneText?: string;
  message: string;
  state: BoathouseState;
} {
  const st = loadBoathouseState();
  const today = getTodayStamp();
  st.dailyTasksToday.care = true;
  gameStore.healAllParty();

  if (st.peekoCareDate === today) {
    saveBoathouseState(st);
    sfx.heal();
    return {
      alreadyCared: true,
      message: `Peeko flutters happily ("Pee-yah!"). Full Party HP healed! (Peeko Bond ${st.peekoBond}/5 · daily ₽140 already claimed today.)`,
      state: st,
    };
  }

  st.peekoCareDate = today;
  st.peekoBond = Math.min(5, st.peekoBond + 1);
  let bondMilestoneText: string | undefined;

  if (st.peekoBond >= 3 && !st.peekoBondClaimed.includes(3)) {
    st.peekoBondClaimed.push(3);
    gameStore.addBagItem('pearl', 1);
    bondMilestoneText = 'Bond Lv.3 Gift: +1 Lustrous Pearl!';
  } else if (st.peekoBond >= 5 && !st.peekoBondClaimed.includes(5)) {
    st.peekoBondClaimed.push(5);
    gameStore.addBagItem('water_stone', 1);
    bondMilestoneText = 'Max Bond Lv.5 Gift: +1 Water Stone!';
  }

  saveBoathouseState(st);
  gameStore.boostLeadFriendship(6);
  gameStore.addMoney(140);
  sfx.catchSuccess();

  return {
    alreadyCared: false,
    bondMilestoneText,
    message: `PEEKO DELIGHTED! Sweet Sea-Salt Poké Puff healed 100% Party HP, Lead Bond +6, Peeko Bond ${st.peekoBond}/5, & +₽140!${bondMilestoneText ? ` ${bondMilestoneText}` : ''}`,
    state: st,
  };
}

export function dispatchPeekoSeaScout(rng: () => number = Math.random): {
  ok: boolean;
  message: string;
  rewardName?: string;
  state: BoathouseState;
} {
  const st = loadBoathouseState();
  const today = getTodayStamp();

  if (st.peekoCareDate !== today) {
    sfx.bump();
    return {
      ok: false,
      message: 'Feed Peeko first today before sending Peeko out on a West Sea Scout Parcel run!',
      state: st,
    };
  }
  if (st.peekoScoutDate === today) {
    sfx.blip();
    return {
      ok: false,
      message: 'Peeko already delivered today’s Sea-Scout Parcel! Come back tomorrow for another reef drop.',
      state: st,
    };
  }

  const parcels: Array<{ bagKey: BagItemKey; name: string }> = [
    { bagKey: 'netball', name: '1× Net Ball' },
    { bagKey: 'pearl', name: '1× Lustrous Pearl' },
    { bagKey: 'heart_scale', name: '1× Heart Scale' },
  ];
  const roll = Math.min(parcels.length - 1, Math.floor(rng() * parcels.length));
  const picked = parcels[roll];
  st.peekoScoutDate = today;
  st.peekoBond = Math.min(5, st.peekoBond + 1);
  saveBoathouseState(st);

  gameStore.addBagItem(picked.bagKey, 1);
  gameStore.addMoney(80);
  sfx.catchSuccess();

  return {
    ok: true,
    rewardName: picked.name,
    message: `PEEKO SEA-SCOUT PARCEL! Peeko returned from the outer reefs with ${picked.name} & +₽80 drift bounty!`,
    state: st,
  };
}

export function openDailySeaBottle(rng: () => number = Math.random): {
  ok: boolean;
  alreadyOpened: boolean;
  message: string;
  clueTitle?: string;
  rewardName?: string;
} {
  const st = loadBoathouseState();
  const today = getTodayStamp();
  if (st.bottleDate === today) {
    sfx.blip();
    return {
      ok: false,
      alreadyOpened: true,
      message: "Today's driftwood bottle was already uncorked. Watch the West Sea tide tomorrow for a new bottle!",
    };
  }

  const bottles: Array<{ title: string; note: string; bagKey: BagItemKey; qty: number; rewardName: string }> = [
    {
      title: 'Captain Briney’s Log #104',
      note: 'Light Glitter Lighthouse first — its Aqua Sonar illuminates all 3 Abyssal Dive Trenches in the West Sea!',
      bagKey: 'netball',
      qty: 1,
      rewardName: '1× Net Ball',
    },
    {
      title: 'Whirl Isles Current Memo',
      note: 'Silver eddies swirl around (5, 21). Sail Northwest via Surf to reach the guarded Whirl Islands Sanctum!',
      bagKey: 'pearl',
      qty: 1,
      rewardName: '1× Lustrous Pearl',
    },
    {
      title: 'Oran Pier Bait Secret',
      note: 'Toss Oran or Sitrus Berries onto your hook and maintain a Chain Fishing streak to surge Shiny odds up to 4×!',
      bagKey: 'oran_berry',
      qty: 2,
      rewardName: '2× Oran Berry Bait',
    },
    {
      title: 'Coral Islet Diver Note',
      note: 'Rare Star Pieces and Heart Scales wash onto Coral Islet (4, 48). Check Hot Salvage for +40% daily rates!',
      bagKey: 'heart_scale',
      qty: 1,
      rewardName: '1× Heart Scale',
    },
  ];
  const picked = bottles[Math.min(bottles.length - 1, Math.floor(rng() * bottles.length))];
  st.bottleDate = today;
  st.dailyTasksToday.voyage = true;
  saveBoathouseState(st);

  gameStore.addBagItem(picked.bagKey, picked.qty);
  gameStore.addMoney(60);
  sfx.catchSuccess();

  return {
    ok: true,
    alreadyOpened: false,
    clueTitle: picked.title,
    rewardName: picked.rewardName,
    message: `BOTTLE UNKORKED [${picked.title}]: "${picked.note}" Found ${picked.rewardName} & +₽60!`,
  };
}

export interface FishingCastOutcome {
  hit: boolean;
  grade: 'perfect' | 'good' | 'miss';
  species?: BoathouseFishSpecies;
  lengthCm?: number;
  isShiny: boolean;
  chainCount: number;
  shinyMult: 1 | 2 | 3 | 4;
  moneyEarned: number;
  bpEarned: number;
  isNewRecord: boolean;
  paidBounty: boolean;
  message: string;
}

export function evaluateFishingCast(
  rodId: BoathouseRodId,
  meterPos01: number,
  rng: () => number = Math.random,
  opts?: {
    baitId?: BoathouseBaitId;
    tideWindowBonus?: number;
    rarePullBonus?: number;
    shinyMult?: number;
  }
): FishingCastOutcome {
  const rod = BOATHOUSE_ROD_TIERS.find((r) => r.id === rodId) || BOATHOUSE_ROD_TIERS[0];
  const bait = BOATHOUSE_BAIT_SPECS.find((b) => b.id === (opts?.baitId || 'none')) || BOATHOUSE_BAIT_SPECS[0];
  const effectiveWindowHalf = rod.windowHalf + bait.windowBonus + (opts?.tideWindowBonus || 0);
  const dist = Math.abs(Math.max(0, Math.min(1, meterPos01)) - 0.5);

  if (dist > effectiveWindowHalf) {
    const resetSt = resetFishingChain();
    sfx.bump();
    return {
      hit: false,
      grade: 'miss',
      isShiny: false,
      chainCount: resetSt.fishChain,
      shinyMult: 1,
      moneyEarned: 0,
      bpEarned: 0,
      isNewRecord: false,
      paidBounty: false,
      message: 'The line snapped empty — Chain Fishing reset! Strike right as "! OH! A BITE!" flashes in the center.',
    };
  }

  const grade: 'perfect' | 'good' = dist <= rod.perfectHalf ? 'perfect' : 'good';
  const r = rng();
  const tierBias = rodId === 'super' ? 0.32 : rodId === 'salt' ? 0.16 : 0;
  const perfectBias = grade === 'perfect' ? 0.18 : 0;
  const extraPullBias = bait.rarePullBonus + (opts?.rarePullBonus || 0);
  const weightedRoll = Math.min(0.999, r * 0.65 + tierBias + perfectBias + extraPullBias);

  const idx =
    weightedRoll >= 0.88
      ? 5
      : weightedRoll >= 0.72
        ? 4
        : weightedRoll >= 0.54
          ? 3
          : weightedRoll >= 0.36
            ? 2
            : weightedRoll >= 0.18
              ? 1
              : 0;
  const species = BOATHOUSE_FISH_SPECIES[idx];
  const sizeRatio = grade === 'perfect' ? 0.55 + rng() * 0.45 : rng() * 0.75;
  const lengthCm = Math.round(species.minCm + (species.maxCm - species.minCm) * sizeRatio);

  const st = loadBoathouseState();
  st.fishCaughtTotal += 1;
  st.fishChain += 1;
  if (st.fishChain > st.bestFishChain) {
    st.bestFishChain = st.fishChain;
  }
  st.dailyTasksToday.fish = true;

  const prevSpeciesBest = st.speciesBestCm[species.speciesId] || 0;
  const isNewRecord = lengthCm > st.fishBestLengthCm || lengthCm > prevSpeciesBest;
  if (lengthCm > st.fishBestLengthCm) st.fishBestLengthCm = lengthCm;
  if (lengthCm > prevSpeciesBest) st.speciesBestCm[species.speciesId] = lengthCm;
  if (!st.fishDexSpecies.includes(species.speciesId)) {
    st.fishDexSpecies.push(species.speciesId);
  }

  const shinyMult = computeChainShinyMult(st.fishChain);
  const effectiveShinyMult = Math.max(shinyMult, opts?.shinyMult || 1) as 1 | 2 | 3 | 4;
  const shinyRate = Math.min(0.4, 0.06 * effectiveShinyMult + (bait.id === 'sitrus_berry' ? 0.06 : 0));
  const isShiny = rng() < shinyRate;

  const chainMult = 1 + Math.min(0.5, Math.max(0, st.fishChain - 1) * 0.1);
  const paidBounty = st.fishCaughtToday < 4;
  st.fishCaughtToday += 1;
  const baseEarned = rod.rewardMoney + species.bonusMoney + (grade === 'perfect' ? 40 : 0);
  const moneyEarned = paidBounty ? Math.round(baseEarned * chainMult) : 0;
  const bpEarned = paidBounty ? rod.rewardBp : 0;

  if (paidBounty) {
    gameStore.addMoney(moneyEarned);
    gameStore.addBp(bpEarned);
  }
  saveBoathouseState(st);
  sfx.catchSuccess();

  const shinyTag = isShiny ? ' ✨ SHINY SIGHTING!' : '';
  return {
    hit: true,
    grade,
    species,
    lengthCm,
    isShiny,
    chainCount: st.fishChain,
    shinyMult: effectiveShinyMult,
    moneyEarned,
    bpEarned,
    isNewRecord,
    paidBounty,
    message: paidBounty
      ? `${grade === 'perfect' ? 'PERFECT HOOK! ' : ''}Reeled in ${species.name} (${lengthCm} cm)${isNewRecord ? ' ★ RECORD!' : ''}${shinyTag} Chain ×${st.fishChain} (+₽${moneyEarned} & +${bpEarned} BP). Battle & Catch it!`
      : `Reeled in ${species.name} (${lengthCm} cm)${isNewRecord ? ' ★ RECORD!' : ''}${shinyTag} Chain ×${st.fishChain}! (Daily 4/4 bounty claimed — tap Battle & Catch to add to your Party!)`,
  };
}

export function buildHookedFishEncounterDetail(
  species: BoathouseFishSpecies,
  opts: { rodId: BoathouseRodId; leadLevel: number; chain: number }
) {
  const forcedLevel = Math.max(12, Math.min(44, Math.round(opts.leadLevel * 0.85)));
  return {
    habitat: 'water' as const,
    superRod: opts.rodId === 'super' || opts.chain >= 2,
    zoneName: "Briney's Wharf Pier",
    zoneIcon: '🎣',
    forcedLevel,
    forcedSpecies: {
      id: species.speciesId,
      name: species.name,
      type: species.primaryType,
      rarity: species.rarity,
      colors: species.colors,
      blurb: `Hooked right off Captain Briney's sunlit Wharf Pier! (${species.type})`,
    },
  };
}

export function sellSalvageAtCaptainPremium(bagKey: BagItemKey): { ok: boolean; message: string } {
  const item = BOATHOUSE_SELL_PREMIUM.find((s) => s.bagKey === bagKey);
  if (!item) return { ok: false, message: 'Not an appraisable treasure.' };
  const gs = gameStore.getState();
  const count = gs.bag[bagKey] || 0;
  if (count <= 0) {
    sfx.bump();
    return { ok: false, message: `You have 0× ${item.name} in your Bag! Dive West Sea Trenches to salvage some.` };
  }
  const pricing = getCaptainSalvagePrice(bagKey);
  gameStore.sellBagItem(bagKey, pricing.price);
  sfx.cashRegister();
  return {
    ok: true,
    message: `Appraised & sold 1× ${item.name} for +₽${pricing.price} (+${pricing.pctBonus}%${pricing.isFeatured ? ' HOT BOUNTY' : ''} Captain Rate)!`,
  };
}

export function sellAllSalvageAtCaptainPremium(bagKey: BagItemKey): { ok: boolean; message: string } {
  const item = BOATHOUSE_SELL_PREMIUM.find((s) => s.bagKey === bagKey);
  if (!item) return { ok: false, message: 'Not an appraisable treasure.' };
  const gs = gameStore.getState();
  const count = gs.bag[bagKey] || 0;
  if (count <= 0) {
    sfx.bump();
    return { ok: false, message: `You have 0× ${item.name} to bulk appraise.` };
  }
  const pricing = getCaptainSalvagePrice(bagKey);
  const res = gameStore.sellBagItemsBulk([{ key: bagKey, qty: count, unitPrice: pricing.price }]);
  sfx.cashRegister();
  return {
    ok: true,
    message: `BULK APPRAISAL: Sold all ${res.totalSold}× ${item.name} for +₽${res.totalEarned} (+${pricing.pctBonus}% Rate)!`,
  };
}

export function getTotalSalvageAppraisalSummary(
  bag: Partial<Record<BagItemKey, number>> = gameStore.getState().bag,
  dateStamp: string = getTodayStamp(),
  now: Date = new Date()
): {
  totalItems: number;
  totalValue: number;
  tideBonusPct: number;
  featuredKey: BagItemKey;
  featuredName: string;
} {
  const featuredKey = getFeaturedSalvageKey(dateStamp);
  const featuredItem = BOATHOUSE_SELL_PREMIUM.find((s) => s.bagKey === featuredKey) || BOATHOUSE_SELL_PREMIUM[0];
  const tideBonusPct = getCurrentWestSeaTide(now).salvageBonusPct;
  let totalItems = 0;
  let totalValue = 0;
  for (const item of BOATHOUSE_SELL_PREMIUM) {
    const qty = Math.max(0, bag[item.bagKey] || 0);
    if (qty <= 0) continue;
    const pricing = getCaptainSalvagePrice(item.bagKey, dateStamp, now);
    totalItems += qty;
    totalValue += qty * pricing.price;
  }
  return {
    totalItems,
    totalValue,
    tideBonusPct,
    featuredKey,
    featuredName: featuredItem.name,
  };
}

export function sellAllSalvageTreasures(): {
  ok: boolean;
  totalSold: number;
  totalEarned: number;
  message: string;
} {
  const gs = gameStore.getState();
  const entries: Array<{ key: BagItemKey; qty: number; unitPrice: number }> = [];
  for (const item of BOATHOUSE_SELL_PREMIUM) {
    const qty = Math.max(0, gs.bag[item.bagKey] || 0);
    if (qty <= 0) continue;
    const pricing = getCaptainSalvagePrice(item.bagKey);
    entries.push({ key: item.bagKey, qty, unitPrice: pricing.price });
  }
  if (entries.length === 0) {
    sfx.bump();
    return {
      ok: false,
      totalSold: 0,
      totalEarned: 0,
      message: 'No salvage treasures in Bag yet! Dive West Sea Trenches or Coral Islet to haul Pearls & Star Pieces.',
    };
  }
  const res = gameStore.sellBagItemsBulk(entries);
  sfx.cashRegister();
  return {
    ok: true,
    totalSold: res.totalSold,
    totalEarned: res.totalEarned,
    message: `HARBOR JACKPOT! Appraised & sold all ${res.totalSold} salvage treasures for +₽${res.totalEarned.toLocaleString()}!`,
  };
}

export function barterBoathouseRelic(barterId: string): { ok: boolean; message: string } {
  const spec = BOATHOUSE_RELIC_BARTER.find((b) => b.id === barterId);
  if (!spec) return { ok: false, message: 'Relic trade not found.' };
  const gs = gameStore.getState();
  const owned = gs.bag[spec.costKey] || 0;
  if (owned < spec.costQty) {
    sfx.bump();
    return {
      ok: false,
      message: `Need ${spec.costName} to barter for ${spec.rewardName} (you have ${owned}).`,
    };
  }
  for (let i = 0; i < spec.costQty; i++) {
    gameStore.useBagItem(spec.costKey);
  }
  gameStore.addBagItem(spec.rewardKey, spec.rewardQty);
  sfx.catchSuccess();
  return {
    ok: true,
    message: `RELIC BARTER: Traded ${spec.costName} for ${spec.rewardName}! Packed into your Bag.`,
  };
}

export function computeBoathouseDiscountPct(tier: 'swab' | 'sailor' | 'navigator' | 'captain'): number {
  if (tier === 'captain') return 15;
  if (tier === 'navigator') return 10;
  if (tier === 'sailor') return 5;
  return 0;
}

export function buyBoathouseSupplyItem(itemId: string, discountPct: number): { ok: boolean; message: string } {
  const item = BOATHOUSE_DIVE_SHOP.find((it) => it.id === itemId);
  if (!item) return { ok: false, message: 'Dive gear item not found.' };

  const mult = Math.max(0.75, 1 - Math.max(0, discountPct) / 100);
  const finalCost = Math.max(1, Math.round(item.baseCost * mult));

  if (item.currency === 'money') {
    if (!gameStore.spendMoney(finalCost)) {
      sfx.bump();
      return { ok: false, message: `Not enough Pokédollars! Need ₽${finalCost}.` };
    }
  } else {
    if (!gameStore.spendBp(finalCost)) {
      sfx.bump();
      return { ok: false, message: `Not enough BP! Need ${finalCost} BP.` };
    }
  }

  gameStore.addBagItem(item.bagKey, item.qty);
  sfx.martChime();
  return {
    ok: true,
    message: `Bought ${item.name} for ${item.currency === 'money' ? `₽${finalCost}` : `${finalCost} BP`}! Added to Bag.`,
  };
}

export function claimBoathouseDailyStampBonus(): { ok: boolean; alreadyClaimed: boolean; message: string } {
  const st = loadBoathouseState();
  if (st.dailyStampClaimed) {
    sfx.blip();
    return {
      ok: false,
      alreadyClaimed: true,
      message: "Today's Mariner Stamp Card bonus (+₽300 & +5 BP) was already claimed! Return tomorrow.",
    };
  }
  const doneCount =
    (st.dailyTasksToday.care ? 1 : 0) +
    (st.dailyTasksToday.fish ? 1 : 0) +
    (st.dailyTasksToday.voyage ? 1 : 0);
  if (doneCount < 3) {
    sfx.bump();
    return {
      ok: false,
      alreadyClaimed: false,
      message: `Mariner Stamp Card (${doneCount}/3): complete Peeko/Tea Care, Catch 1 Fish, and Spar/Sail today!`,
    };
  }
  st.dailyStampClaimed = true;
  saveBoathouseState(st);
  gameStore.addMoney(300);
  gameStore.addBp(5);
  sfx.catchSuccess();
  return {
    ok: true,
    alreadyClaimed: false,
    message: '3/3 MARINER STAMP CARD COMPLETE! Awarded +₽300 & +5 BP!',
  };
}

export function recordBrineyBoathouseWin(): BoathouseState {
  const st = loadBoathouseState();
  st.brineyWins += 1;
  st.peekoBond = Math.min(5, st.peekoBond + 1);
  st.dailyTasksToday.voyage = true;
  saveBoathouseState(st);
  return st;
}

export function getBoathouseMarinerRank(input: {
  boathouseCompleted: boolean;
  chartCount: number;
  brineyWins: number;
  fishCaughtTotal: number;
  fishDexCount: number;
}): {
  title: string;
  tier: 'swab' | 'sailor' | 'navigator' | 'captain';
  points: number;
  nextPoints: number;
  discountPct: number;
  badgeColor: string;
} {
  const points =
    (input.boathouseCompleted ? 3 : 0) +
    input.chartCount +
    Math.min(4, input.brineyWins * 2) +
    Math.min(3, Math.floor(input.fishCaughtTotal / 2)) +
    Math.min(2, Math.floor(input.fishDexCount / 3));

  if (points >= 10) {
    return {
      title: 'Hoenn Master Captain',
      tier: 'captain',
      points,
      nextPoints: 10,
      discountPct: computeBoathouseDiscountPct('captain'),
      badgeColor: '#0f766e',
    };
  }
  if (points >= 6) {
    return {
      title: 'West Sea Navigator',
      tier: 'navigator',
      points,
      nextPoints: 10,
      discountPct: computeBoathouseDiscountPct('navigator'),
      badgeColor: '#0284c7',
    };
  }
  if (points >= 3) {
    return {
      title: 'Deck Sailor',
      tier: 'sailor',
      points,
      nextPoints: 6,
      discountPct: computeBoathouseDiscountPct('sailor'),
      badgeColor: '#16a34a',
    };
  }
  return {
    title: 'Cabin Swab',
    tier: 'swab',
    points,
    nextPoints: 3,
    discountPct: computeBoathouseDiscountPct('swab'),
    badgeColor: '#64748b',
  };
}

export function buildBrineyDeckhandTrainer(leadLevel = 20): RouteTrainer {
  const lvl = Math.max(15, Math.min(38, Math.round(leadLevel)));
  return {
    id: BOATHOUSE_DECKHAND_TRAINER_ID,
    name: 'Captain Briney',
    title: 'Deckhand Warm-Up',
    x: 5,
    y: 3,
    facing: 'down',
    sightRange: 0,
    shirtColor: '#1e3a8a',
    hairColor: '#f8fafc',
    capColor: '#ffffff',
    npcSpriteId: 'npc_char_16',
    introLine: 'Ha! Before we hoist the mainsail, let’s test your sea legs in a brisk 2v2 Deckhand Spar!',
    defeatLine: 'Fair winds! Step up to my 3v3 Admiral Crew whenever you want the big bounty!',
    rewardMoney: 260,
    rewardXp: 110,
    arenaTheme: 'colosseum',
    rewardBond: 3,
    skipDefeatedMark: true,
    allowRetreat: true,
    retreatLine: 'Weigh anchor anytime on the Charter deck.',
    defeatHealLine: 'Warm sea-salt oolong tea restores your Pokémon.',
    vaultRewardTag: '+₽260 & +5 BP',
    team: [
      {
        name: 'First Mate Samurott',
        critterId: 'samurott',
        type: 'Water',
        level: lvl,
        hp: 88 + lvl * 4,
        color: '#2563eb',
        moves: ['surf', 'x_scissor'],
      },
      {
        name: 'Tidebreaker Gyarados',
        critterId: 'gyarados',
        type: 'Water',
        level: Math.min(40, lvl + 1),
        hp: 98 + (lvl + 1) * 4,
        color: '#0284c7',
        moves: ['surf', 'crunch', 'ice_beam'],
      },
    ],
  };
}

export function buildCaptainBrineyTrainer(leadLevel = 22): RouteTrainer {
  const lvl = Math.max(18, Math.min(42, Math.round(leadLevel)));
  return {
    id: BOATHOUSE_BRINEY_TRAINER_ID,
    name: 'Captain Briney',
    title: 'Hoenn Old Sea Salt',
    x: 5,
    y: 3,
    facing: 'down',
    sightRange: 0,
    shirtColor: '#1e3a8a',
    hairColor: '#f8fafc',
    capColor: '#ffffff',
    npcSpriteId: 'npc_char_16',
    introLine: 'Ahoy, matey! Peeko and I sailed every reef west of Hoenn! Show me your sea legs in a 3v3 Boathouse Spar!',
    defeatLine: 'Well met! You steer a battle as steady as the S.S. Tidal itself!',
    rewardMoney: 480,
    rewardXp: 180,
    arenaTheme: 'colosseum',
    rewardBond: 5,
    skipDefeatedMark: true,
    allowRetreat: true,
    retreatLine: 'Step up to the helm whenever you are ready to spar on deck.',
    defeatHealLine: 'Warm sea-salt oolong tea restores your Pokémon.',
    vaultRewardTag: '+₽480 & +10 BP',
    team: [
      {
        name: 'First Mate Samurott',
        critterId: 'samurott',
        type: 'Water',
        level: lvl,
        hp: 96 + lvl * 4,
        color: '#2563eb',
        moves: ['surf', 'x_scissor', 'ice_beam'],
      },
      {
        name: 'Tidebreaker Gyarados',
        critterId: 'gyarados',
        type: 'Water',
        level: Math.min(42, lvl + 1),
        hp: 108 + (lvl + 1) * 4,
        color: '#0284c7',
        moves: ['surf', 'crunch', 'ice_beam'],
      },
      {
        name: 'Admiral Empoleon',
        critterId: 'empoleon',
        type: 'Water',
        level: Math.min(44, lvl + 2),
        hp: 116 + (lvl + 2) * 4,
        color: '#0f766e',
        moves: ['surf', 'iron_head', 'ice_beam'],
      },
    ],
  };
}
