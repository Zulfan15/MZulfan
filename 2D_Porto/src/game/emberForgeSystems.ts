import { gameStore, type BagItemKey } from './store';
import { sfx } from './sfx';
import type { RouteTrainer } from './pokemonRpgData';

export const EMBER_FORGE_STATE_KEY = 'town:ember_forge_v1';
export const EMBER_FORGE_MASTER_TRAINER_ID = 'quest-ember-forge-master';
export const EMBER_FORGE_DAILY_TEMPER_LIMIT = 4;

export type EmberForgeRecipeId = 'obsidian_mold' | 'volcanic_alloy' | 'molten_crest';
export type EmberForgeFuelId = 'charcoal' | 'oran_oil' | 'spicy_poffin';
export type EmberForgeDailyTaskId = 'onsen' | 'temper' | 'trial';

export interface EmberForgeState {
  torkoalCareDate: string;
  torkoalParcelDate: string;
  torkoalBond: number;
  torkoalBondClaimed: number[];
  forgeWins: number;
  itemsTemperedTotal: number;
  perfectTempersTotal: number;
  bestHeatScore: number;
  temperStreak: number;
  bestStreak: number;
  itemsCraftedTotal: number;
  temperedToday: number;
  temperedDate: string;
  perfectCrestGiftDate: string;
  onsenEggDate: string;
  onsenBuffDate: string;
  calderaStirDate: string;
  calderaEncountersTotal: number;
  pendingCalderaSpeciesId: string;
  pendingCalderaFromMasterwork: boolean;
  dailyStampDate: string;
  dailyStampClaimed: boolean;
  dailyTasksToday: {
    onsen: boolean;
    temper: boolean;
    trial: boolean;
  };
}

export interface EmberForgeRecipeSpec {
  id: EmberForgeRecipeId;
  name: string;
  sweetHalf: number;
  perfectHalf: number;
  speedMult: number;
  rewardMoney: number;
  rewardBp: number;
  perfectItem?: { bagKey: BagItemKey; name: string; qty: number; firstPerDay?: boolean };
  desc: string;
}

export const EMBER_FORGE_RECIPES: readonly EmberForgeRecipeSpec[] = [
  {
    id: 'obsidian_mold',
    name: 'Obsidian Ball Mold',
    sweetHalf: 0.14,
    perfectHalf: 0.05,
    speedMult: 1.15,
    rewardMoney: 100,
    rewardBp: 2,
    perfectItem: { bagKey: 'duskball', name: 'Dusk Ball', qty: 1 },
    desc: 'Wide zone · +₽100 & +2 BP (+1× Dusk Ball on Perfect strike!).',
  },
  {
    id: 'volcanic_alloy',
    name: 'Volcanic Alloy Plate',
    sweetHalf: 0.1,
    perfectHalf: 0.04,
    speedMult: 1.55,
    rewardMoney: 160,
    rewardBp: 4,
    desc: 'Medium heat window · +₽160 & +4 BP per tempered alloy!',
  },
  {
    id: 'molten_crest',
    name: 'Molten Dragon Crest',
    sweetHalf: 0.07,
    perfectHalf: 0.025,
    speedMult: 2.05,
    rewardMoney: 260,
    rewardBp: 6,
    perfectItem: { bagKey: 'heart_scale', name: 'Heart Scale', qty: 1, firstPerDay: true },
    desc: 'Tight master core · +₽260, +6 BP & daily Heart Scale on Perfect!',
  },
];

export interface EmberForgeFuelSpec {
  id: EmberForgeFuelId;
  name: string;
  shortLabel: string;
  bagKey: BagItemKey | null;
  iconKey: string;
  speedMult: number;
  perfectBonus: number;
  bonusMoney: number;
  bonusBp: number;
  desc: string;
}

export const EMBER_FORGE_FUELS: readonly EmberForgeFuelSpec[] = [
  {
    id: 'charcoal',
    name: 'Standard Charcoal',
    shortLabel: 'Charcoal (Free)',
    bagKey: null,
    iconKey: 'fire_stone',
    speedMult: 1,
    perfectBonus: 0,
    bonusMoney: 0,
    bonusBp: 0,
    desc: 'Balanced smelter ember · standard speed & bounty payout.',
  },
  {
    id: 'oran_oil',
    name: 'Oran Quench Oil',
    shortLabel: 'Oran Oil',
    bagKey: 'oran_berry',
    iconKey: 'oran_berry',
    speedMult: 0.8,
    perfectBonus: 0.015,
    bonusMoney: 45,
    bonusBp: 0,
    desc: 'Consumes 1 Oran Berry · slows needle -20%, widens Perfect core & +₽45.',
  },
  {
    id: 'spicy_poffin',
    name: 'Lava Spicy Poffin',
    shortLabel: 'Spicy Poffin',
    bagKey: 'poffin_spicy',
    iconKey: 'poffin_spicy',
    speedMult: 0.92,
    perfectBonus: 0.025,
    bonusMoney: 90,
    bonusBp: 1,
    desc: 'Consumes 1 Lava Spicy Poffin · golden core boost, +₽90 & +1 BP.',
  },
];

export interface EmberForgeCraftRecipe {
  id: string;
  name: string;
  desc: string;
  inputs: ReadonlyArray<{ bagKey: BagItemKey; name: string; iconKey: string; qty: number }>;
  outputs: ReadonlyArray<{ bagKey: BagItemKey; name: string; iconKey: string; qty: number }>;
}

export const EMBER_FORGE_CRAFTS: readonly EmberForgeCraftRecipe[] = [
  {
    id: 'craft_fire_stone',
    name: 'Fire Stone',
    desc: 'Smelt 1 Gold Nugget + 1 Heart Scale into a radiant Fire Stone.',
    inputs: [
      { bagKey: 'nugget', name: 'Gold Nugget', iconKey: 'nugget', qty: 1 },
      { bagKey: 'heart_scale', name: 'Heart Scale', iconKey: 'heart_scale', qty: 1 },
    ],
    outputs: [{ bagKey: 'fire_stone', name: 'Fire Stone', iconKey: 'fire_stone', qty: 1 }],
  },
  {
    id: 'craft_dusk_pack',
    name: 'Dusk Ball ×3',
    desc: 'Anneal 2 Lustrous Pearls into 3 nocturnal Dusk Balls.',
    inputs: [{ bagKey: 'pearl', name: 'Lustrous Pearl', iconKey: 'pearl', qty: 2 }],
    outputs: [{ bagKey: 'duskball', name: 'Dusk Ball', iconKey: 'duskball', qty: 3 }],
  },
  {
    id: 'craft_med_kit',
    name: 'Volcanic Medic Kit',
    desc: 'Refine 1 Star Piece into 2 Full Restores & 1 Revive.',
    inputs: [{ bagKey: 'star_piece', name: 'Star Piece', iconKey: 'star_piece', qty: 1 }],
    outputs: [
      { bagKey: 'full_restore', name: 'Full Restore', iconKey: 'full_restore', qty: 2 },
      { bagKey: 'revive', name: 'Revive', iconKey: 'revive', qty: 1 },
    ],
  },
  {
    id: 'craft_dawn_stone',
    name: 'Dawn Stone',
    desc: 'Crystallize 2 Heart Scales inside the magma kiln into 1 Dawn Stone.',
    inputs: [{ bagKey: 'heart_scale', name: 'Heart Scale', iconKey: 'heart_scale', qty: 2 }],
    outputs: [{ bagKey: 'dawn_stone', name: 'Dawn Stone', iconKey: 'dawn_stone', qty: 1 }],
  },
];

export interface CalderaWildSpec {
  id: string;
  name: string;
  type: string;
  secondaryType?: string;
  rarity: 'rare' | 'epic';
  colors: [string, string];
  blurb: string;
}

export const EMBER_FORGE_CALDERA_SPECIES: readonly CalderaWildSpec[] = [
  {
    id: 'charmeleon',
    name: 'Charmeleon',
    type: 'Fire',
    rarity: 'rare',
    colors: ['#ea580c', '#fde047'],
    blurb: 'Drawn to the roaring Obsidian Smelter bellows beneath Ember Glade.',
  },
  {
    id: 'gible',
    name: 'Gible',
    type: 'Dragon',
    secondaryType: 'Ground',
    rarity: 'rare',
    colors: ['#2563eb', '#ef4444'],
    blurb: 'A geothermal cavern land-shark attracted by red-hot anvil sparks.',
  },
  {
    id: 'charizard',
    name: 'Charizard',
    type: 'Fire',
    secondaryType: 'Flying',
    rarity: 'rare',
    colors: ['#dc2626', '#f97316'],
    blurb: 'A proud flame drake soaring out of the Stark Mountain magma vent.',
  },
  {
    id: 'gougingfire',
    name: 'Gouging Fire',
    type: 'Fire',
    secondaryType: 'Dragon',
    rarity: 'epic',
    colors: ['#b91c1c', '#fde047'],
    blurb: 'An ancient paradoxical crest bearer awakened by Masterwork forging heat!',
  },
];

export interface EmberForgeShopItem {
  id: string;
  bagKey: BagItemKey;
  qty: number;
  name: string;
  iconKey: string;
  currency: 'money' | 'bp';
  baseCost: number;
  desc: string;
}

export const EMBER_FORGE_SHOP: readonly EmberForgeShopItem[] = [
  {
    id: 'forge_duskball',
    bagKey: 'duskball',
    qty: 3,
    name: 'Dusk Ball ×3',
    iconKey: 'duskball',
    currency: 'money',
    baseCost: 450,
    desc: 'Boosted capture power inside caverns & Night sky hours.',
  },
  {
    id: 'forge_ultraball',
    bagKey: 'ultraball',
    qty: 3,
    name: 'Ultra Ball ×3',
    iconKey: 'ultraball',
    currency: 'money',
    baseCost: 600,
    desc: 'High-performance obsidian-trim catchers for volcanic alphas.',
  },
  {
    id: 'forge_full_restore',
    bagKey: 'full_restore',
    qty: 2,
    name: 'Full Restore ×2',
    iconKey: 'full_restore',
    currency: 'money',
    baseCost: 500,
    desc: 'Restores 100% HP and cures burns or status mid-battle.',
  },
  {
    id: 'forge_revive',
    bagKey: 'revive',
    qty: 2,
    name: 'Revive ×2',
    iconKey: 'revive',
    currency: 'money',
    baseCost: 480,
    desc: 'Brings a fainted ally back with half HP.',
  },
  {
    id: 'forge_spicy_poffin',
    bagKey: 'poffin_spicy',
    qty: 2,
    name: 'Lava Spicy Poffin ×2',
    iconKey: 'poffin_spicy',
    currency: 'money',
    baseCost: 220,
    desc: 'Fiery Lavaridge treat that boosts Pokémon friendship or fuels the Anvil.',
  },
  {
    id: 'forge_fire_stone',
    bagKey: 'fire_stone',
    qty: 1,
    name: 'Fire Stone',
    iconKey: 'fire_stone',
    currency: 'bp',
    baseCost: 12,
    desc: 'Radiant volcanic evolution stone for Fire-type partners.',
  },
  {
    id: 'forge_dawn_stone',
    bagKey: 'dawn_stone',
    qty: 1,
    name: 'Dawn Stone',
    iconKey: 'dawn_stone',
    currency: 'bp',
    baseCost: 14,
    desc: 'Crystalline dawn gem tempered deep beneath Ember Ridge.',
  },
];

function getTodayStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const DEFAULT_EMBER_FORGE_STATE: EmberForgeState = {
  torkoalCareDate: '',
  torkoalParcelDate: '',
  torkoalBond: 0,
  torkoalBondClaimed: [],
  forgeWins: 0,
  itemsTemperedTotal: 0,
  perfectTempersTotal: 0,
  bestHeatScore: 0,
  temperStreak: 0,
  bestStreak: 0,
  itemsCraftedTotal: 0,
  temperedToday: 0,
  temperedDate: '',
  perfectCrestGiftDate: '',
  onsenEggDate: '',
  onsenBuffDate: '',
  calderaStirDate: '',
  calderaEncountersTotal: 0,
  pendingCalderaSpeciesId: '',
  pendingCalderaFromMasterwork: false,
  dailyStampDate: '',
  dailyStampClaimed: false,
  dailyTasksToday: {
    onsen: false,
    temper: false,
    trial: false,
  },
};

function freshDefaultEmberForgeState(): EmberForgeState {
  return {
    ...DEFAULT_EMBER_FORGE_STATE,
    torkoalBondClaimed: [],
    dailyTasksToday: { onsen: false, temper: false, trial: false },
  };
}

function normalizeDailyRollovers(st: EmberForgeState): EmberForgeState {
  const today = getTodayStamp();
  if (st.temperedDate !== today) {
    st.temperedDate = today;
    st.temperedToday = 0;
  }
  if (st.dailyStampDate !== today) {
    st.dailyStampDate = today;
    st.dailyStampClaimed = false;
    st.dailyTasksToday = { onsen: false, temper: false, trial: false };
  }
  return st;
}

export function loadEmberForgeState(): EmberForgeState {
  if (typeof window === 'undefined') {
    return normalizeDailyRollovers(freshDefaultEmberForgeState());
  }
  try {
    const raw = window.localStorage.getItem(EMBER_FORGE_STATE_KEY);
    if (!raw) return normalizeDailyRollovers(freshDefaultEmberForgeState());
    const parsed = JSON.parse(raw) as Partial<EmberForgeState>;
    const hydrated: EmberForgeState = {
      ...DEFAULT_EMBER_FORGE_STATE,
      ...parsed,
      torkoalParcelDate: typeof parsed.torkoalParcelDate === 'string' ? parsed.torkoalParcelDate : '',
      torkoalBond: typeof parsed.torkoalBond === 'number' ? Math.max(0, Math.min(5, parsed.torkoalBond)) : 0,
      torkoalBondClaimed: Array.isArray(parsed.torkoalBondClaimed) ? parsed.torkoalBondClaimed : [],
      forgeWins: typeof parsed.forgeWins === 'number' ? parsed.forgeWins : 0,
      itemsTemperedTotal: typeof parsed.itemsTemperedTotal === 'number' ? parsed.itemsTemperedTotal : 0,
      perfectTempersTotal: typeof parsed.perfectTempersTotal === 'number' ? parsed.perfectTempersTotal : 0,
      bestHeatScore: typeof parsed.bestHeatScore === 'number' ? parsed.bestHeatScore : 0,
      temperStreak: typeof parsed.temperStreak === 'number' ? Math.max(0, parsed.temperStreak) : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? Math.max(0, parsed.bestStreak) : 0,
      itemsCraftedTotal: typeof parsed.itemsCraftedTotal === 'number' ? Math.max(0, parsed.itemsCraftedTotal) : 0,
      temperedToday: typeof parsed.temperedToday === 'number' ? parsed.temperedToday : 0,
      onsenBuffDate: typeof parsed.onsenBuffDate === 'string' ? parsed.onsenBuffDate : '',
      calderaStirDate: typeof parsed.calderaStirDate === 'string' ? parsed.calderaStirDate : '',
      calderaEncountersTotal: typeof parsed.calderaEncountersTotal === 'number' ? Math.max(0, parsed.calderaEncountersTotal) : 0,
      pendingCalderaSpeciesId: typeof parsed.pendingCalderaSpeciesId === 'string' ? parsed.pendingCalderaSpeciesId : '',
      pendingCalderaFromMasterwork: Boolean(parsed.pendingCalderaFromMasterwork),
      dailyStampClaimed: Boolean(parsed.dailyStampClaimed),
      dailyTasksToday: {
        onsen: Boolean(parsed.dailyTasksToday?.onsen),
        temper: Boolean(parsed.dailyTasksToday?.temper),
        trial: Boolean(parsed.dailyTasksToday?.trial),
      },
    };
    return normalizeDailyRollovers(hydrated);
  } catch {
    return normalizeDailyRollovers(freshDefaultEmberForgeState());
  }
}

export function saveEmberForgeState(next: EmberForgeState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(EMBER_FORGE_STATE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent('town:ember-forge-updated', { detail: next }));
}

export function markEmberForgeDailyTask(taskId: EmberForgeDailyTaskId): EmberForgeState {
  const st = loadEmberForgeState();
  if (!st.dailyTasksToday[taskId]) {
    st.dailyTasksToday[taskId] = true;
    saveEmberForgeState(st);
  }
  return st;
}

export function careForForgeTorkoal(): {
  alreadyCared: boolean;
  bondMilestoneText?: string;
  message: string;
  state: EmberForgeState;
} {
  const st = loadEmberForgeState();
  const today = getTodayStamp();
  gameStore.healAllParty();

  if (st.torkoalCareDate === today) {
    saveEmberForgeState(st);
    sfx.heal();
    return {
      alreadyCared: true,
      message: `Torkoal puffs cheerful white steam! Full Party HP healed! (Torkoal Bond ${st.torkoalBond}/5 · daily Lava Cookie +₽150 claimed today.)`,
      state: st,
    };
  }

  st.torkoalCareDate = today;
  st.torkoalBond = Math.min(5, st.torkoalBond + 1);
  let bondMilestoneText: string | undefined;

  if (st.torkoalBond >= 3 && !st.torkoalBondClaimed.includes(3)) {
    st.torkoalBondClaimed.push(3);
    gameStore.addBagItem('fire_stone', 1);
    bondMilestoneText = 'Bond Lv.3 Gift: +1 Fire Stone!';
  } else if (st.torkoalBond >= 5 && !st.torkoalBondClaimed.includes(5)) {
    st.torkoalBondClaimed.push(5);
    gameStore.addBagItem('star_piece', 1);
    bondMilestoneText = 'Max Bond Lv.5 Gift: +1 Star Piece!';
  }

  saveEmberForgeState(st);
  gameStore.boostLeadFriendship(6);
  gameStore.addMoney(150);
  sfx.catchSuccess();

  return {
    alreadyCared: false,
    bondMilestoneText,
    message: `TORKOAL STOKED! Spicy Lava Cookie healed 100% Party HP, Lead Bond +6, Torkoal Bond ${st.torkoalBond}/5 & +₽150! Check Torkoal's Ember Parcel too.${bondMilestoneText ? ` ${bondMilestoneText}` : ''}`,
    state: st,
  };
}

export function claimTorkoalEmberParcel(rng: () => number = Math.random): {
  ok: boolean;
  message: string;
  rewardName?: string;
  state: EmberForgeState;
} {
  const st = loadEmberForgeState();
  const today = getTodayStamp();
  if (st.torkoalCareDate !== today) {
    sfx.bump();
    return {
      ok: false,
      message: 'Feed Torkoal a Lava Cookie first today to warm up its Coal Ember Parcel!',
      state: st,
    };
  }
  if (st.torkoalParcelDate === today) {
    sfx.blip();
    return {
      ok: false,
      message: "Torkoal's Coal Ember Parcel was already unearthed today. Return tomorrow!",
      state: st,
    };
  }

  const roll = rng();
  let bagKey: BagItemKey = 'duskball';
  let rewardName = '1× Dusk Ball';
  let bonusMoney = 80;
  if (roll >= 0.68) {
    bagKey = 'nugget';
    rewardName = '1× Gold Nugget';
    bonusMoney = 120;
  } else if (roll >= 0.34) {
    bagKey = 'poffin_spicy';
    rewardName = '1× Lava Spicy Poffin';
    bonusMoney = 100;
  }

  st.torkoalParcelDate = today;
  gameStore.addBagItem(bagKey, 1);
  gameStore.addMoney(bonusMoney);
  saveEmberForgeState(st);
  sfx.catchSuccess();

  return {
    ok: true,
    rewardName,
    message: `TORKOAL EMBER PARCEL! Torkoal coughed up ${rewardName} & +₽${bonusMoney} warm forge ash!`,
    state: st,
  };
}

export interface AnvilStrikeOutcome {
  hit: boolean;
  grade: 'perfect' | 'great' | 'miss';
  heatScore: number;
  label: string;
  bonusMoney: number;
  bonusBp: number;
  bonusItem?: { bagKey: BagItemKey; name: string; qty: number; firstPerDay?: boolean };
}

export function evaluateAnvilStrike(
  recipeId: EmberForgeRecipeId,
  meterPos01: number,
  fuelId: EmberForgeFuelId = 'charcoal'
): AnvilStrikeOutcome {
  const recipe = EMBER_FORGE_RECIPES.find((r) => r.id === recipeId) || EMBER_FORGE_RECIPES[0];
  const fuel = EMBER_FORGE_FUELS.find((f) => f.id === fuelId) || EMBER_FORGE_FUELS[0];
  const clamped = Math.max(0, Math.min(1, meterPos01));
  const dist = Math.abs(clamped - 0.5);
  const heatScore = Math.max(0, Math.min(100, Math.round((1 - dist * 2) * 100)));
  const effectiveSweetHalf = recipe.sweetHalf + fuel.perfectBonus * 0.5;
  const effectivePerfectHalf = recipe.perfectHalf + fuel.perfectBonus;

  if (dist > effectiveSweetHalf) {
    return {
      hit: false,
      grade: 'miss',
      heatScore,
      label: 'OFF-CENTER CLANG!',
      bonusMoney: 0,
      bonusBp: 0,
    };
  }

  if (dist <= effectivePerfectHalf) {
    return {
      hit: true,
      grade: 'perfect',
      heatScore,
      label: 'MASTERWORK TEMPER!',
      bonusMoney: recipe.rewardMoney + 40 + fuel.bonusMoney,
      bonusBp: recipe.rewardBp + fuel.bonusBp,
      bonusItem: recipe.perfectItem,
    };
  }

  return {
    hit: true,
    grade: 'great',
    heatScore,
    label: 'SOLID TEMPER!',
    bonusMoney: recipe.rewardMoney + fuel.bonusMoney,
    bonusBp: recipe.rewardBp + fuel.bonusBp,
  };
}

function rollCalderaSpecies(preferRare: boolean, rng: () => number = Math.random): CalderaWildSpec {
  const r = rng();
  if (preferRare) {
    if (r < 0.45) return EMBER_FORGE_CALDERA_SPECIES[3]; // Gouging Fire
    if (r < 0.78) return EMBER_FORGE_CALDERA_SPECIES[2]; // Charizard
    return r < 0.9 ? EMBER_FORGE_CALDERA_SPECIES[1] : EMBER_FORGE_CALDERA_SPECIES[0];
  }
  if (r < 0.35) return EMBER_FORGE_CALDERA_SPECIES[0]; // Charmeleon
  if (r < 0.68) return EMBER_FORGE_CALDERA_SPECIES[1]; // Gible
  if (r < 0.9) return EMBER_FORGE_CALDERA_SPECIES[2]; // Charizard
  return EMBER_FORGE_CALDERA_SPECIES[3]; // Gouging Fire
}

export function recordAnvilTemperResult(
  recipeId: EmberForgeRecipeId,
  meterPos01: number,
  fuelId: EmberForgeFuelId = 'charcoal'
): AnvilStrikeOutcome & {
  paidBounty: boolean;
  streak: number;
  eggsWarmed: number;
  fuelUsed: EmberForgeFuelId;
  calderaTriggeredSpeciesName?: string;
  message: string;
  state: EmberForgeState;
} {
  let effectiveFuel: EmberForgeFuelId = fuelId;
  const reqFuel = EMBER_FORGE_FUELS.find((f) => f.id === fuelId);
  if (reqFuel?.bagKey) {
    const consumed = gameStore.useBagItem(reqFuel.bagKey);
    if (!consumed) {
      effectiveFuel = 'charcoal';
    }
  }

  const outcome = evaluateAnvilStrike(recipeId, meterPos01, effectiveFuel);
  const recipe = EMBER_FORGE_RECIPES.find((r) => r.id === recipeId) || EMBER_FORGE_RECIPES[0];
  const st = loadEmberForgeState();
  const today = getTodayStamp();

  if (!outcome.hit) {
    st.temperStreak = 0;
    saveEmberForgeState(st);
    sfx.bump();
    return {
      ...outcome,
      paidBounty: false,
      streak: 0,
      eggsWarmed: 0,
      fuelUsed: effectiveFuel,
      message: `Misfire (${outcome.heatScore}°)! Combo reset — strike right inside the glowing gold core!`,
      state: st,
    };
  }

  st.temperStreak += 1;
  if (st.temperStreak > st.bestStreak) {
    st.bestStreak = st.temperStreak;
  }
  st.itemsTemperedTotal += 1;
  st.dailyTasksToday.temper = true;
  if (outcome.grade === 'perfect') {
    st.perfectTempersTotal += 1;
  }
  if (outcome.heatScore > st.bestHeatScore) {
    st.bestHeatScore = outcome.heatScore;
  }

  const streakMult = 1 + Math.min(4, Math.max(0, st.temperStreak - 1)) * 0.15;
  const finalMoney = Math.round(outcome.bonusMoney * streakMult);
  const paidBounty = st.temperedToday < EMBER_FORGE_DAILY_TEMPER_LIMIT;
  st.temperedToday += 1;

  if (paidBounty) {
    gameStore.addMoney(finalMoney);
    gameStore.addBp(outcome.bonusBp);
  }

  let bonusItemText = '';
  if (outcome.bonusItem) {
    const canGiveItem = !outcome.bonusItem.firstPerDay || st.perfectCrestGiftDate !== today;
    if (canGiveItem) {
      if (outcome.bonusItem.firstPerDay) {
        st.perfectCrestGiftDate = today;
      }
      gameStore.addBagItem(outcome.bonusItem.bagKey, outcome.bonusItem.qty);
      bonusItemText = ` +${outcome.bonusItem.qty}× ${outcome.bonusItem.name}!`;
    }
  }

  let eggsWarmed = 0;
  let calderaTriggeredSpeciesName: string | undefined;
  if (outcome.grade === 'perfect') {
    eggsWarmed = gameStore.warmEggs(10);
    if (!st.pendingCalderaSpeciesId) {
      const drawn = rollCalderaSpecies(true);
      st.pendingCalderaSpeciesId = drawn.id;
      st.pendingCalderaFromMasterwork = true;
      calderaTriggeredSpeciesName = drawn.name;
    }
  }

  saveEmberForgeState(st);
  if (outcome.grade === 'perfect') {
    sfx.catchSuccess();
  } else {
    sfx.select();
  }

  const streakTag = st.temperStreak >= 2 ? ` [COMBO ×${st.temperStreak}]` : '';
  const eggNote = eggsWarmed > 0 ? ` Radiant heat warmed ${eggsWarmed} Egg(s) (-10 steps)!` : '';
  const calderaNote = calderaTriggeredSpeciesName
    ? ` Wild ${calderaTriggeredSpeciesName} surfaced from the Caldera Vent!`
    : '';

  return {
    ...outcome,
    bonusMoney: finalMoney,
    paidBounty,
    streak: st.temperStreak,
    eggsWarmed,
    fuelUsed: effectiveFuel,
    calderaTriggeredSpeciesName,
    message: paidBounty
      ? `${outcome.label}${streakTag} Forged ${recipe.name} (${outcome.heatScore}% Heat) — +₽${finalMoney} & +${outcome.bonusBp} BP!${bonusItemText}${eggNote}${calderaNote} (${st.temperedToday}/${EMBER_FORGE_DAILY_TEMPER_LIMIT} bounties).`
      : `${outcome.label}${streakTag} Forged ${recipe.name} (${outcome.heatScore}% Heat)!${bonusItemText}${eggNote}${calderaNote} (Daily 4/4 bounty reached — total forged: ${st.itemsTemperedTotal}).`,
    state: st,
  };
}

export function stirCalderaVent(rng: () => number = Math.random): {
  ok: boolean;
  species?: CalderaWildSpec;
  message: string;
  state: EmberForgeState;
} {
  const st = loadEmberForgeState();
  const today = getTodayStamp();
  if (st.pendingCalderaSpeciesId) {
    const existing =
      EMBER_FORGE_CALDERA_SPECIES.find((s) => s.id === st.pendingCalderaSpeciesId) ||
      EMBER_FORGE_CALDERA_SPECIES[0];
    sfx.select();
    return {
      ok: true,
      species: existing,
      message: `Wild ${existing.name} is already roaring at the Caldera Vent! Click BATTLE & CATCH to engage!`,
      state: st,
    };
  }
  if (st.calderaStirDate === today) {
    sfx.blip();
    return {
      ok: false,
      message: 'Today’s daily Caldera Vent stir was used — land a Masterwork Perfect strike on the Anvil to draw another volcanic Pokémon!',
      state: st,
    };
  }

  const picked = rollCalderaSpecies(false, rng);
  st.calderaStirDate = today;
  st.pendingCalderaSpeciesId = picked.id;
  st.pendingCalderaFromMasterwork = false;
  saveEmberForgeState(st);
  sfx.encounter();

  return {
    ok: true,
    species: picked,
    message: `CALDERA SURGE! Wild ${picked.name} emerged from the volcanic vent — click BATTLE & CATCH!`,
    state: st,
  };
}

export function buildCalderaEncounterDetail(
  speciesId: string,
  leadLevel = 22,
  fromMasterwork = false
) {
  const spec =
    EMBER_FORGE_CALDERA_SPECIES.find((s) => s.id === speciesId) ||
    EMBER_FORGE_CALDERA_SPECIES[0];
  const forcedLevel = Math.max(16, Math.min(45, Math.round(leadLevel * (fromMasterwork ? 1 : 0.92))));
  return {
    habitat: 'static' as const,
    superRod: fromMasterwork || spec.id === 'gougingfire',
    zoneName: 'Obsidian Caldera Vent',
    zoneIcon: '🌋',
    forcedLevel,
    forcedSpecies: {
      id: spec.id,
      name: spec.name,
      type: spec.type,
      rarity: spec.rarity,
      colors: spec.colors,
      blurb: spec.blurb,
    },
  };
}

export function consumePendingCalderaEncounter(): EmberForgeState {
  const st = loadEmberForgeState();
  st.pendingCalderaSpeciesId = '';
  st.pendingCalderaFromMasterwork = false;
  st.calderaEncountersTotal += 1;
  saveEmberForgeState(st);
  return st;
}

export function craftEmberForgeRelic(craftId: string): {
  ok: boolean;
  message: string;
  state: EmberForgeState;
} {
  const recipe = EMBER_FORGE_CRAFTS.find((c) => c.id === craftId);
  const st = loadEmberForgeState();
  if (!recipe) {
    return { ok: false, message: 'Forging blueprint not found.', state: st };
  }

  const bag = gameStore.getState().bag;
  for (const req of recipe.inputs) {
    if ((bag[req.bagKey] || 0) < req.qty) {
      sfx.bump();
      return {
        ok: false,
        message: `Need ${req.qty}× ${req.name} (have ${bag[req.bagKey] || 0}) to forge ${recipe.name}!`,
        state: st,
      };
    }
  }

  for (const req of recipe.inputs) {
    for (let i = 0; i < req.qty; i++) {
      gameStore.useBagItem(req.bagKey);
    }
  }
  for (const out of recipe.outputs) {
    gameStore.addBagItem(out.bagKey, out.qty);
  }

  st.itemsCraftedTotal += 1;
  saveEmberForgeState(st);
  sfx.catchSuccess();

  const outLabel = recipe.outputs.map((o) => `${o.qty}× ${o.name}`).join(' + ');
  return {
    ok: true,
    message: `MASTER SMITHING COMPLETE! Forged ${outLabel} — added straight to your Bag!`,
    state: st,
  };
}

export function useForgeMineralOnsen(): {
  warmedEggs: number;
  dailyFriendshipBonus: boolean;
  buffGranted: boolean;
  message: string;
  state: EmberForgeState;
} {
  const st = loadEmberForgeState();
  const today = getTodayStamp();
  gameStore.healAllParty();
  st.dailyTasksToday.onsen = true;

  let warmedEggs = 0;
  let dailyFriendshipBonus = false;
  let buffGranted = false;

  if (st.onsenEggDate !== today) {
    st.onsenEggDate = today;
    dailyFriendshipBonus = true;
    const partyLen = gameStore.getState().party.length;
    for (let i = 0; i < partyLen; i++) {
      gameStore.boostPartyFriendship(i, 3);
    }
  }
  if (st.onsenBuffDate !== today) {
    st.onsenBuffDate = today;
    buffGranted = true;
    gameStore.extendBuff('xpBoostUntil', 10 * 60 * 1000);
  }
  warmedEggs = gameStore.warmEggs(25);

  saveEmberForgeState(st);
  sfx.heal();

  const eggPart =
    warmedEggs > 0
      ? ` ${warmedEggs} Mystery Egg(s) warmed (-25 steps)!`
      : ' Carry Day Care Eggs here to warm hatch steps by -25!';
  const bondPart = dailyFriendshipBonus ? ' +3 All-Party Friendship!' : '';
  const buffPart = buffGranted ? ' +10m Geothermal XP Vigor Buff!' : '';

  return {
    warmedEggs,
    dailyFriendshipBonus,
    buffGranted,
    message: `HINOKI MINERAL ONSEN! Full 100% Party HP restored.${bondPart}${buffPart}${eggPart}`,
    state: st,
  };
}

export function computeForgeDiscountPct(tier: 'apprentice' | 'stoker' | 'obsidian' | 'grandmaster'): number {
  if (tier === 'grandmaster') return 15;
  if (tier === 'obsidian') return 10;
  if (tier === 'stoker') return 5;
  return 0;
}

export function getEmberForgeRank(input: {
  emberForgeCompleted: boolean;
  torkoalBond: number;
  forgeWins: number;
  itemsTemperedTotal: number;
  perfectTempersTotal: number;
}): {
  title: string;
  tier: 'apprentice' | 'stoker' | 'obsidian' | 'grandmaster';
  points: number;
  nextPoints: number;
  discountPct: number;
  badgeColor: string;
} {
  const points =
    (input.emberForgeCompleted ? 4 : 0) +
    input.torkoalBond +
    input.forgeWins * 2 +
    Math.min(8, input.itemsTemperedTotal) +
    Math.min(5, input.perfectTempersTotal);

  if (points >= 15) {
    return {
      title: 'Lavaridge Grandmaster',
      tier: 'grandmaster',
      points,
      nextPoints: 15,
      discountPct: computeForgeDiscountPct('grandmaster'),
      badgeColor: '#991b1b',
    };
  }
  if (points >= 9) {
    return {
      title: 'Obsidian Smith',
      tier: 'obsidian',
      points,
      nextPoints: 15,
      discountPct: computeForgeDiscountPct('obsidian'),
      badgeColor: '#c2410c',
    };
  }
  if (points >= 4) {
    return {
      title: 'Coal Stoker',
      tier: 'stoker',
      points,
      nextPoints: 9,
      discountPct: computeForgeDiscountPct('stoker'),
      badgeColor: '#d97706',
    };
  }
  return {
    title: 'Ember Apprentice',
    tier: 'apprentice',
    points,
    nextPoints: 4,
    discountPct: computeForgeDiscountPct('apprentice'),
    badgeColor: '#64748b',
  };
}

export function buyEmberForgeItem(itemId: string, discountPct: number): { ok: boolean; message: string } {
  const item = EMBER_FORGE_SHOP.find((it) => it.id === itemId);
  if (!item) return { ok: false, message: 'Forge supply item not found.' };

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

export function claimEmberForgeDailyStamp(): { ok: boolean; alreadyClaimed: boolean; message: string } {
  const st = loadEmberForgeState();
  if (st.dailyStampClaimed) {
    sfx.blip();
    return {
      ok: false,
      alreadyClaimed: true,
      message: "Today's Forgemaster 3/3 Stamp Card bonus (+₽300 & +5 BP) was already claimed! Return tomorrow.",
    };
  }
  const doneCount =
    (st.dailyTasksToday.onsen ? 1 : 0) +
    (st.dailyTasksToday.temper ? 1 : 0) +
    (st.dailyTasksToday.trial ? 1 : 0);
  if (doneCount < 3) {
    sfx.bump();
    return {
      ok: false,
      alreadyClaimed: false,
      message: `Forgemaster Stamp Card (${doneCount}/3): soak in Onsen, temper on the Anvil, and win a Forge Trial today!`,
    };
  }

  st.dailyStampClaimed = true;
  saveEmberForgeState(st);
  gameStore.addMoney(300);
  gameStore.addBp(5);
  sfx.catchSuccess();
  return {
    ok: true,
    alreadyClaimed: false,
    message: '3/3 FORGEMASTER STAMP COMPLETE! Awarded +₽300 & +5 BP!',
  };
}

export function recordEmberForgeBattleWin(isMaster: boolean): EmberForgeState {
  const st = loadEmberForgeState();
  st.forgeWins += 1;
  st.dailyTasksToday.trial = true;
  if (isMaster) {
    gameStore.addBp(12);
  }
  saveEmberForgeState(st);
  return st;
}

export function buildEmberForgeMasterTrainer(leadLevel = 24): RouteTrainer {
  const lvl = Math.max(20, Math.min(44, Math.round(leadLevel)));
  return {
    id: EMBER_FORGE_MASTER_TRAINER_ID,
    name: 'Smithing Spirit Groudon',
    title: 'Master Obsidian Forge 3v3',
    x: 9,
    y: 7,
    facing: 'down',
    sightRange: 0,
    shirtColor: '#7f1d1d',
    hairColor: '#fbbf24',
    capColor: '#dc2626',
    npcSpriteId: 'groudon',
    introLine: 'THE CALDERA ROARS! "Show Flannery and me how bright your tempered team burns in a full 3v3 Volcanic Trial!"',
    defeatLine: 'Magnificent heat! Not even Lavaridge magma could melt your resolve!',
    rewardMoney: 500,
    rewardXp: 200,
    arenaTheme: 'volcanic',
    rewardBond: 5,
    bonusHeartScale: true,
    skipDefeatedMark: true,
    allowRetreat: true,
    retreatLine: 'Step back from the Obsidian Anvil whenever you need to prepare.',
    defeatHealLine: 'Warm Hinoki mineral springs soothe your party.',
    vaultRewardTag: '+₽500 & +12 BP + Heart Scale',
    team: [
      {
        name: 'Forge Charizard',
        critterId: 'charizard',
        type: 'Fire',
        level: lvl,
        hp: 106 + lvl * 4,
        color: '#ea580c',
        moves: ['flamethrower', 'air_slash', 'dragon_pulse', 'blue_flare'],
      },
      {
        name: 'Ember Gouging Fire',
        critterId: 'gougingfire',
        type: 'Fire',
        level: Math.min(44, lvl + 1),
        hp: 118 + (lvl + 1) * 4,
        color: '#dc2626',
        moves: ['blue_flare', 'dragon_pulse', 'crunch', 'earthquake'],
      },
      {
        name: 'Caldera Groudon',
        critterId: 'groudon',
        type: 'Ground',
        level: Math.min(46, lvl + 2),
        hp: 132 + (lvl + 2) * 5,
        color: '#b91c1c',
        moves: ['precipice_blades', 'earthquake', 'rock_slide', 'flamethrower'],
      },
    ],
  };
}
