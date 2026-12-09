import { gameStore, type BagItemKey } from './store';
import { sfx } from './sfx';
import type { RouteTrainer } from './pokemonRpgData';

export const EMBER_FORGE_STATE_KEY = 'town:ember_forge_v1';
export const EMBER_FORGE_MASTER_TRAINER_ID = 'quest-ember-forge-master';
export const EMBER_FORGE_DAILY_TEMPER_LIMIT = 4;

export type EmberForgeRecipeId = 'obsidian_mold' | 'volcanic_alloy' | 'molten_crest';
export type EmberForgeDailyTaskId = 'onsen' | 'temper' | 'trial';

export interface EmberForgeState {
  torkoalCareDate: string;
  torkoalBond: number;
  torkoalBondClaimed: number[];
  forgeWins: number;
  itemsTemperedTotal: number;
  perfectTempersTotal: number;
  bestHeatScore: number;
  temperedToday: number;
  temperedDate: string;
  perfectCrestGiftDate: string;
  onsenEggDate: string;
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
    desc: 'Fiery Lavaridge treat that boosts Pokémon friendship.',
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
  torkoalBond: 0,
  torkoalBondClaimed: [],
  forgeWins: 0,
  itemsTemperedTotal: 0,
  perfectTempersTotal: 0,
  bestHeatScore: 0,
  temperedToday: 0,
  temperedDate: '',
  perfectCrestGiftDate: '',
  onsenEggDate: '',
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
      torkoalBond: typeof parsed.torkoalBond === 'number' ? Math.max(0, Math.min(5, parsed.torkoalBond)) : 0,
      torkoalBondClaimed: Array.isArray(parsed.torkoalBondClaimed) ? parsed.torkoalBondClaimed : [],
      forgeWins: typeof parsed.forgeWins === 'number' ? parsed.forgeWins : 0,
      itemsTemperedTotal: typeof parsed.itemsTemperedTotal === 'number' ? parsed.itemsTemperedTotal : 0,
      perfectTempersTotal: typeof parsed.perfectTempersTotal === 'number' ? parsed.perfectTempersTotal : 0,
      bestHeatScore: typeof parsed.bestHeatScore === 'number' ? parsed.bestHeatScore : 0,
      temperedToday: typeof parsed.temperedToday === 'number' ? parsed.temperedToday : 0,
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
    message: `TORKOAL STOKED! Spicy Lava Cookie healed 100% Party HP, Lead Bond +6, Torkoal Bond ${st.torkoalBond}/5 & +₽150!${bondMilestoneText ? ` ${bondMilestoneText}` : ''}`,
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

export function evaluateAnvilStrike(recipeId: EmberForgeRecipeId, meterPos01: number): AnvilStrikeOutcome {
  const recipe = EMBER_FORGE_RECIPES.find((r) => r.id === recipeId) || EMBER_FORGE_RECIPES[0];
  const clamped = Math.max(0, Math.min(1, meterPos01));
  const dist = Math.abs(clamped - 0.5);
  const heatScore = Math.max(0, Math.min(100, Math.round((1 - dist * 2) * 100)));

  if (dist > recipe.sweetHalf) {
    return {
      hit: false,
      grade: 'miss',
      heatScore,
      label: 'OFF-CENTER CLANG!',
      bonusMoney: 0,
      bonusBp: 0,
    };
  }

  if (dist <= recipe.perfectHalf) {
    return {
      hit: true,
      grade: 'perfect',
      heatScore,
      label: 'MASTERWORK TEMPER!',
      bonusMoney: recipe.rewardMoney + 40,
      bonusBp: recipe.rewardBp,
      bonusItem: recipe.perfectItem,
    };
  }

  return {
    hit: true,
    grade: 'great',
    heatScore,
    label: 'SOLID TEMPER!',
    bonusMoney: recipe.rewardMoney,
    bonusBp: recipe.rewardBp,
  };
}

export function recordAnvilTemperResult(
  recipeId: EmberForgeRecipeId,
  meterPos01: number
): AnvilStrikeOutcome & { paidBounty: boolean; message: string; state: EmberForgeState } {
  const outcome = evaluateAnvilStrike(recipeId, meterPos01);
  const recipe = EMBER_FORGE_RECIPES.find((r) => r.id === recipeId) || EMBER_FORGE_RECIPES[0];
  const st = loadEmberForgeState();
  const today = getTodayStamp();

  if (!outcome.hit) {
    sfx.bump();
    return {
      ...outcome,
      paidBounty: false,
      message: `Misfire (${outcome.heatScore}°)! Strike right as the hammer crosses the glowing center zone.`,
      state: st,
    };
  }

  st.itemsTemperedTotal += 1;
  st.dailyTasksToday.temper = true;
  if (outcome.grade === 'perfect') {
    st.perfectTempersTotal += 1;
  }
  if (outcome.heatScore > st.bestHeatScore) {
    st.bestHeatScore = outcome.heatScore;
  }

  const paidBounty = st.temperedToday < EMBER_FORGE_DAILY_TEMPER_LIMIT;
  st.temperedToday += 1;

  if (paidBounty) {
    gameStore.addMoney(outcome.bonusMoney);
    gameStore.addBp(outcome.bonusBp);
  }

  let bonusItemText = '';
  if (outcome.bonusItem) {
    const canGiveItem =
      !outcome.bonusItem.firstPerDay || st.perfectCrestGiftDate !== today;
    if (canGiveItem) {
      if (outcome.bonusItem.firstPerDay) {
        st.perfectCrestGiftDate = today;
      }
      gameStore.addBagItem(outcome.bonusItem.bagKey, outcome.bonusItem.qty);
      bonusItemText = ` +${outcome.bonusItem.qty}× ${outcome.bonusItem.name}!`;
    }
  }

  saveEmberForgeState(st);
  if (outcome.grade === 'perfect') {
    sfx.catchSuccess();
  } else {
    sfx.select();
  }

  return {
    ...outcome,
    paidBounty,
    message: paidBounty
      ? `${outcome.label} Forged ${recipe.name} (${outcome.heatScore}% Heat) — +₽${outcome.bonusMoney} & +${outcome.bonusBp} BP!${bonusItemText} (${st.temperedToday}/${EMBER_FORGE_DAILY_TEMPER_LIMIT} daily bounties).`
      : `${outcome.label} Forged ${recipe.name} (${outcome.heatScore}% Heat)!${bonusItemText} (Daily 4/4 bounty reached — total forged: ${st.itemsTemperedTotal}).`,
    state: st,
  };
}

export function useForgeMineralOnsen(): {
  warmedEggs: number;
  dailyFriendshipBonus: boolean;
  message: string;
  state: EmberForgeState;
} {
  const st = loadEmberForgeState();
  const today = getTodayStamp();
  gameStore.healAllParty();
  st.dailyTasksToday.onsen = true;

  let warmedEggs = 0;
  let dailyFriendshipBonus = false;

  if (st.onsenEggDate !== today) {
    st.onsenEggDate = today;
    dailyFriendshipBonus = true;
    const partyLen = gameStore.getState().party.length;
    for (let i = 0; i < partyLen; i++) {
      gameStore.boostPartyFriendship(i, 3);
    }
    warmedEggs = gameStore.warmEggs(25);
  } else {
    warmedEggs = gameStore.warmEggs(25);
  }

  saveEmberForgeState(st);
  sfx.heal();

  const eggPart =
    warmedEggs > 0
      ? ` ${warmedEggs} Mystery Egg(s) warmed (-25 steps)!`
      : ' Carry Day Care Eggs here to warm hatch steps by -25!';
  const bondPart = dailyFriendshipBonus ? ' +3 All-Party Friendship!' : '';

  return {
    warmedEggs,
    dailyFriendshipBonus,
    message: `HINOKI MINERAL ONSEN! Full 100% Party HP restored.${bondPart}${eggPart}`,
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
