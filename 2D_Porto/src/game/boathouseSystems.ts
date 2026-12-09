import { gameStore, type BagItemKey } from './store';
import { sfx } from './sfx';
import type { RouteTrainer } from './pokemonRpgData';

export const BOATHOUSE_STATE_KEY = 'town:boathouse_v1';
export const BOATHOUSE_BRINEY_TRAINER_ID = 'quest-boathouse-captain-briney';

export type BoathouseRodId = 'bamboo' | 'salt' | 'super';
export type BoathouseDailyTaskId = 'care' | 'fish' | 'voyage';

export interface BoathouseState {
  peekoCareDate: string;
  peekoBond: number;
  peekoBondClaimed: number[];
  brineyWins: number;
  fishCaughtTotal: number;
  fishBestLengthCm: number;
  fishDexSpecies: string[];
  fishCaughtDate: string;
  fishCaughtToday: number;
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

export interface BoathouseFishSpecies {
  speciesId: string;
  name: string;
  type: string;
  minCm: number;
  maxCm: number;
  rarity: 'common' | 'uncommon' | 'rare';
  bonusMoney: number;
}

export const BOATHOUSE_FISH_SPECIES: readonly BoathouseFishSpecies[] = [
  { speciesId: 'omanyte', name: 'Omanyte', type: 'ROCK · WATER', minCm: 32, maxCm: 54, rarity: 'common', bonusMoney: 20 },
  { speciesId: 'kabuto', name: 'Kabuto', type: 'ROCK · WATER', minCm: 35, maxCm: 58, rarity: 'common', bonusMoney: 20 },
  { speciesId: 'dratini', name: 'Dratini', type: 'DRAGON', minCm: 110, maxCm: 195, rarity: 'uncommon', bonusMoney: 50 },
  { speciesId: 'samurott', name: 'Samurott', type: 'WATER', minCm: 135, maxCm: 185, rarity: 'uncommon', bonusMoney: 70 },
  { speciesId: 'empoleon', name: 'Empoleon', type: 'WATER · STEEL', minCm: 155, maxCm: 210, rarity: 'rare', bonusMoney: 110 },
  { speciesId: 'gyarados', name: 'Gyarados', type: 'WATER · FLYING', minCm: 540, maxCm: 720, rarity: 'rare', bonusMoney: 140 },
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

function getTodayStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const DEFAULT_BOATHOUSE_STATE: BoathouseState = {
  peekoCareDate: '',
  peekoBond: 0,
  peekoBondClaimed: [],
  brineyWins: 0,
  fishCaughtTotal: 0,
  fishBestLengthCm: 0,
  fishDexSpecies: [],
  fishCaughtDate: '',
  fishCaughtToday: 0,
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
      brineyWins: typeof parsed.brineyWins === 'number' ? parsed.brineyWins : 0,
      fishCaughtTotal: typeof parsed.fishCaughtTotal === 'number' ? parsed.fishCaughtTotal : 0,
      fishBestLengthCm: typeof parsed.fishBestLengthCm === 'number' ? parsed.fishBestLengthCm : 0,
      fishCaughtToday: typeof parsed.fishCaughtToday === 'number' ? parsed.fishCaughtToday : 0,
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

export interface FishingCastOutcome {
  hit: boolean;
  grade: 'perfect' | 'good' | 'miss';
  species?: BoathouseFishSpecies;
  lengthCm?: number;
  moneyEarned: number;
  bpEarned: number;
  isNewRecord: boolean;
  paidBounty: boolean;
  message: string;
}

export function evaluateFishingCast(
  rodId: BoathouseRodId,
  meterPos01: number,
  rng: () => number = Math.random
): FishingCastOutcome {
  const rod = BOATHOUSE_ROD_TIERS.find((r) => r.id === rodId) || BOATHOUSE_ROD_TIERS[0];
  const dist = Math.abs(Math.max(0, Math.min(1, meterPos01)) - 0.5);

  if (dist > rod.windowHalf) {
    sfx.bump();
    return {
      hit: false,
      grade: 'miss',
      moneyEarned: 0,
      bpEarned: 0,
      isNewRecord: false,
      paidBounty: false,
      message: 'Not even a nibble... Reel right when the bobber crosses the center Zone!',
    };
  }

  const grade: 'perfect' | 'good' = dist <= rod.perfectHalf ? 'perfect' : 'good';
  const r = rng();
  // Higher rod tier + perfect reel shifts species table toward rarer catches
  const tierBias = rodId === 'super' ? 0.32 : rodId === 'salt' ? 0.16 : 0;
  const perfectBias = grade === 'perfect' ? 0.18 : 0;
  const weightedRoll = Math.min(0.999, r * 0.65 + tierBias + perfectBias);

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
  st.dailyTasksToday.fish = true;
  const isNewRecord = lengthCm > st.fishBestLengthCm;
  if (isNewRecord) st.fishBestLengthCm = lengthCm;
  if (!st.fishDexSpecies.includes(species.speciesId)) {
    st.fishDexSpecies.push(species.speciesId);
  }

  const paidBounty = st.fishCaughtToday < 4;
  st.fishCaughtToday += 1;
  const moneyEarned = paidBounty ? rod.rewardMoney + species.bonusMoney + (grade === 'perfect' ? 40 : 0) : 0;
  const bpEarned = paidBounty ? rod.rewardBp : 0;

  if (paidBounty) {
    gameStore.addMoney(moneyEarned);
    gameStore.addBp(bpEarned);
  }
  saveBoathouseState(st);
  sfx.catchSuccess();

  return {
    hit: true,
    grade,
    species,
    lengthCm,
    moneyEarned,
    bpEarned,
    isNewRecord,
    paidBounty,
    message: paidBounty
      ? `${grade === 'perfect' ? 'PERFECT HOOK! ' : ''}Reeled in ${species.name} (${lengthCm} cm)${isNewRecord ? ' ★ NEW RECORD!' : ''}! +₽${moneyEarned} & +${bpEarned} BP (${st.fishCaughtToday}/4 daily bounties).`
      : `Reeled in ${species.name} (${lengthCm} cm)${isNewRecord ? ' ★ NEW RECORD!' : ''}! (Daily 4/4 bounty reached — total catches: ${st.fishCaughtTotal}).`,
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
  gameStore.sellBagItem(bagKey, item.premiumPrice);
  sfx.confirm();
  return {
    ok: true,
    message: `Appraised & sold 1× ${item.name} for +₽${item.premiumPrice} (+25% Captain's Wharf Premium)!`,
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
  sfx.catchSuccess();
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
