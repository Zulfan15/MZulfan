import { gameStore, type BagItemKey, type GameState, type PartyPokemon } from './store';
import type { RouteTrainer } from './pokemonRpgData';
import { sfx } from './sfx';

export interface DayCareEggCatalogEntry {
  speciesId: string;
  name: string;
  icon: string;
  iconKey: string;
  type: string;
  color: string;
  steps: number;
  evolvesTo: string;
  eggMove: string;
  eggGroup: string;
  desc: string;
}

export const DAYCARE_EGG_CATALOG: DayCareEggCatalogEntry[] = [
  {
    speciesId: 'riolu',
    name: 'Riolu',
    icon: '*',
    iconKey: 'egg_riolu',
    type: 'Fighting',
    color: '#2563eb',
    steps: 40,
    evolvesTo: 'Lucario (Bond 140+)',
    eggMove: 'Aura Sphere',
    eggGroup: 'Undiscovered / Field',
    desc: 'Aura Egg — hatches into Fighting partner Riolu, ready to evolve into Lucario via high Bond at the Lab!',
  },
  {
    speciesId: 'togepi',
    name: 'Togepi',
    icon: '*',
    iconKey: 'egg_togepi',
    type: 'Fairy',
    color: '#ec4899',
    steps: 35,
    evolvesTo: 'Togetic (Bond 140+)',
    eggMove: 'Dazzling Gleam',
    eggGroup: 'Fairy / Flying',
    desc: 'Cheerful spotted Egg — hatches into lucky Fairy partner Togepi (evolves into Togetic via Bond)!',
  },
  {
    speciesId: 'eevee',
    name: 'Eevee',
    icon: '*',
    iconKey: 'egg_eevee',
    type: 'Normal',
    color: '#d97706',
    steps: 40,
    evolvesTo: 'Vaporeon / Jolteon / Flareon / Espeon',
    eggMove: 'Calm Mind',
    eggGroup: 'Field',
    desc: '4-Way Evolution Egg — evolves into Vaporeon, Jolteon, Flareon (Stones), or Espeon (Bond 140+) at Lab!',
  },
  {
    speciesId: 'pichu',
    name: 'Pichu',
    icon: '*',
    iconKey: 'egg_pichu',
    type: 'Electric',
    color: '#eab308',
    steps: 35,
    evolvesTo: 'Pikachu -> Raichu',
    eggMove: 'Thunderbolt',
    eggGroup: 'Field / Fairy',
    desc: 'Sparkling voltage Egg that loves quick Overworld walks and evolves via Bond into Pikachu!',
  },
  {
    speciesId: 'dratini',
    name: 'Dratini',
    icon: '*',
    iconKey: 'egg_dratini',
    type: 'Dragon',
    color: '#4f46e5',
    steps: 50,
    evolvesTo: 'Dragonite (Lv.30+)',
    eggMove: 'Dragon Pulse',
    eggGroup: 'Water 1 / Dragon',
    desc: 'Rare Azure Dragon Egg — takes 50 steps to hatch into Champion-grade Dragonite lineage!',
  },
  {
    speciesId: 'gible',
    name: 'Gible',
    icon: '*',
    iconKey: 'egg_gible',
    type: 'Dragon',
    color: '#334155',
    steps: 45,
    evolvesTo: 'Garchomp (Lv.28+)',
    eggMove: 'Earthquake',
    eggGroup: 'Monster / Dragon',
    desc: 'Land Shark Egg — hatches into fierce Dragon-type Gible that ascends into Apex Garchomp!',
  },
];

export const FRIENDSHIP_EVO_SPECIES = new Set(['eevee', 'riolu', 'togepi', 'pichu']);

export interface DayCareStats {
  eggsAdopted: number;
  eggsHatched: number;
  sparWins: number;
  sparLosses: number;
  masterWins: number;
  groomCount: number;
  teasShared: number;
}

export interface DayCareRankInfo {
  title: string;
  nextTitle: string | null;
  score: number;
  nextThreshold: number | null;
}

export type DayCareTreatKey = 'poffin_sweet' | 'poffin_spicy' | 'poffin_dry' | 'sitrus_berry' | 'oran_berry';

export const DAYCARE_TREATS: Array<{
  key: DayCareTreatKey;
  label: string;
  bondDelta: number;
  healHp: number;
  desc: string;
}> = [
  { key: 'poffin_sweet', label: 'Sweet Poffin', bondDelta: 18, healHp: 0, desc: '+18 Bond (×2 w/ Soothe Bell)' },
  { key: 'poffin_spicy', label: 'Spicy Poffin', bondDelta: 18, healHp: 0, desc: '+18 Bond (×2 w/ Soothe Bell)' },
  { key: 'poffin_dry', label: 'Dry Poffin', bondDelta: 18, healHp: 0, desc: '+18 Bond (×2 w/ Soothe Bell)' },
  { key: 'sitrus_berry', label: 'Sitrus Berry', bondDelta: 10, healHp: 35, desc: '+10 Bond & +35 HP' },
  { key: 'oran_berry', label: 'Oran Berry', bondDelta: 8, healHp: 20, desc: '+8 Bond & +20 HP' },
];

const STATS_KEY = 'daycare_stats_v1';
const EEVEE_PET_KEY = 'daycare_eevee_pet_at';
const WARM_KEY = 'daycare_warm_at';
const DAILY_GROOM_KEY = 'daycare_daily_groom_v1';
const BREED_EGG_KEY = 'daycare_breed_egg_at';
const DRILL_KEY = 'daycare_drill_at';

export const EEVEE_PET_COOLDOWN_MS = 60_000;
export const FIRESIDE_WARM_COOLDOWN_MS = 90_000;
export const BREED_EGG_COOLDOWN_MS = 120_000;
export const TRAINING_DRILL_COOLDOWN_MS = 60_000;

const DEFAULT_STATS: DayCareStats = {
  eggsAdopted: 0,
  eggsHatched: 0,
  sparWins: 0,
  sparLosses: 0,
  masterWins: 0,
  groomCount: 0,
  teasShared: 0,
};

function getTodayStamp(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function dispatchNeighbourFx(
  text: string,
  color: string,
  kind: 'heart' | 'egg' | 'warm' | 'spar' | 'trade' | 'rater',
  propId?: string
) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('town:neighbour-fx', {
      detail: { text, color, kind, propId },
    })
  );
}

export function loadDayCareStats(): DayCareStats {
  if (typeof window === 'undefined') return { ...DEFAULT_STATS };
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    return { ...DEFAULT_STATS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function recordDayCareStat(
  patch: Partial<DayCareStats> | ((prev: DayCareStats) => Partial<DayCareStats>)
): DayCareStats {
  const prev = loadDayCareStats();
  const delta = typeof patch === 'function' ? patch(prev) : patch;
  const next: DayCareStats = { ...prev, ...delta };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent('town:neighbour-stats-updated', { detail: next }));
  }
  return next;
}

export function getDayCareRank(stats: DayCareStats, mayaTradeDone: boolean): DayCareRankInfo {
  const score =
    stats.eggsAdopted * 2 +
    stats.eggsHatched * 5 +
    stats.sparWins * 3 +
    stats.masterWins * 5 +
    stats.groomCount * 2 +
    stats.teasShared +
    (mayaTradeDone ? 6 : 0);

  if (score >= 30) {
    return { title: 'DAY CARE MASTER', nextTitle: null, score, nextThreshold: null };
  }
  if (score >= 16) {
    return { title: 'BOND MENTOR', nextTitle: 'DAY CARE MASTER', score, nextThreshold: 30 };
  }
  if (score >= 6) {
    return { title: 'EGG KEEPER', nextTitle: 'BOND MENTOR', score, nextThreshold: 16 };
  }
  return { title: 'NEW NEIGHBOR', nextTitle: 'EGG KEEPER', score, nextThreshold: 6 };
}

export interface DayCarePerksInfo {
  stepDiscountPct: number;
  bonusShinyPct: number;
  freeWithdrawal: boolean;
  summary: string;
}

export function getDayCarePerks(rank: DayCareRankInfo): DayCarePerksInfo {
  if (rank.title === 'DAY CARE MASTER') {
    return {
      stepDiscountPct: 25,
      bonusShinyPct: 10,
      freeWithdrawal: true,
      summary: '-25% Egg Steps · +10% Shiny · Free Withdrawal',
    };
  }
  if (rank.title === 'BOND MENTOR') {
    return {
      stepDiscountPct: 15,
      bonusShinyPct: 6,
      freeWithdrawal: false,
      summary: '-15% Egg Steps · +6% Shiny Charm',
    };
  }
  if (rank.title === 'EGG KEEPER') {
    return {
      stepDiscountPct: 15,
      bonusShinyPct: 0,
      freeWithdrawal: false,
      summary: '-15% Egg Steps Discount',
    };
  }
  return {
    stepDiscountPct: 0,
    bonusShinyPct: 0,
    freeWithdrawal: false,
    summary: 'Adopt Eggs & Spar to unlock Step Discounts',
  };
}

export function getEggHatchStageMessage(
  stepsLeft: number,
  stepsTotal = 40
): { stage: 'ready' | 'soon' | 'moving' | 'quiet'; text: string } {
  if (stepsLeft <= 1) {
    return {
      stage: 'ready',
      text: 'Sounds can be heard inside! It will hatch right away!',
    };
  }
  const ratio = stepsLeft / Math.max(1, stepsTotal);
  if (stepsLeft <= 8 || ratio <= 0.28) {
    return {
      stage: 'soon',
      text: 'It moves occasionally. It appears close to hatching!',
    };
  }
  if (stepsLeft <= 22 || ratio <= 0.68) {
    return {
      stage: 'moving',
      text: 'What will hatch from this? It seems quite warm inside.',
    };
  }
  return {
    stage: 'quiet',
    text: 'It looks like this Egg will take a while to hatch.',
  };
}

export interface BreedingCompatibilityInfo {
  level: 'high' | 'medium' | 'low';
  label: string;
  quote: string;
  eggSpeciesId: string;
  stepDiscountPct: number;
}

export function evaluateBreedingCompatibility(
  monA: PartyPokemon,
  monB: PartyPokemon
): BreedingCompatibilityInfo {
  const typesA = new Set([monA.type, monA.secondaryType].filter((t): t is string => Boolean(t)).map((t) => t.toLowerCase()));
  const typesB = new Set([monB.type, monB.secondaryType].filter((t): t is string => Boolean(t)).map((t) => t.toLowerCase()));
  const shared = Array.from(typesA).filter((t) => typesB.has(t));

  const catalogBySpecies = DAYCARE_EGG_CATALOG.find(
    (c) => c.speciesId === monA.speciesId || c.speciesId === monB.speciesId
  );
  const catalogBySharedType = DAYCARE_EGG_CATALOG.find(
    (c) => shared.includes(c.type.toLowerCase())
  );
  const catalogByAnyType = DAYCARE_EGG_CATALOG.find(
    (c) => typesA.has(c.type.toLowerCase()) || typesB.has(c.type.toLowerCase())
  );

  const chosenSpecies =
    catalogBySpecies?.speciesId ||
    catalogBySharedType?.speciesId ||
    catalogByAnyType?.speciesId ||
    'eevee';

  if (shared.length > 0 || monA.speciesId === monB.speciesId) {
    return {
      level: 'high',
      label: 'HIGH SYNERGY',
      quote: '"The two seem to get along very well!"',
      eggSpeciesId: chosenSpecies,
      stepDiscountPct: 25,
    };
  }
  if (monA.friendship >= 120 || monB.friendship >= 120) {
    return {
      level: 'medium',
      label: 'WARM BOND',
      quote: '"The two seem to get along around the cottage hearth."',
      eggSpeciesId: chosenSpecies,
      stepDiscountPct: 15,
    };
  }
  return {
    level: 'low',
    label: 'GENTLE PAIR',
    quote: '"The two don\'t seem to like each other very much, yet stay curious."',
    eggSpeciesId: chosenSpecies,
    stepDiscountPct: 5,
  };
}

export function getEggShinyOddsPct(s: GameState, stats: DayCareStats = loadDayCareStats()): { pct: number; label: string } {
  const hasCharm = s.keyItems.includes('shiny_charm');
  const hasBoost = (s.activeBuffs.shinyBoostUntil || 0) > Date.now();
  const rank = getDayCareRank(stats, s.mayaTradeDone);
  const perks = getDayCarePerks(rank);
  const pct = Math.min(75, (hasCharm ? 35 : 22) + (hasBoost ? 10 : 0) + perks.bonusShinyPct);
  const tags: string[] = [];
  if (hasCharm) tags.push('CHARM');
  if (hasBoost) tags.push('BUFF');
  if (perks.bonusShinyPct > 0) tags.push(`+${perks.bonusShinyPct}% RANK`);
  const label = tags.length > 0 ? `${pct}% SHINY (${tags.join('+')})` : `${pct}% SHINY HATCH`;
  return { pct, label };
}

export function getBondEvaluation(p: PartyPokemon): { quote: string; evoReady: boolean } {
  const evoCandidate = FRIENDSHIP_EVO_SPECIES.has(p.speciesId);
  const evoReady = evoCandidate && p.friendship >= 140;
  let quote = '"You just started becoming friends. Share tea, battle, or feed Poffins to grow closer!"';
  if (p.friendship >= 200) {
    quote = '"Your bond is extraordinarily close! It truly trusts you with all its heart!"';
  } else if (p.friendship >= 140) {
    quote = evoCandidate
      ? '"It adores you and is READY for Friendship Evolution at Professor\'s Lab!"'
      : '"It has grown deeply fond of you and fights with inspiring devotion!"';
  } else if (p.friendship >= 80) {
    quote = '"Your bond is warming up nicely! Groom it daily or share Fireside Oolong Tea."';
  }
  return { quote, evoReady };
}

export function getEeveePetCooldownRemainingMs(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const last = Number(localStorage.getItem(EEVEE_PET_KEY) || '0');
    if (!Number.isFinite(last) || last <= 0) return 0;
    return Math.max(0, last + EEVEE_PET_COOLDOWN_MS - Date.now());
  } catch {
    return 0;
  }
}

export function petCottageEevee(): { ok: boolean; cooldownSec: number; newBond: number; message: string } {
  const s = gameStore.getState();
  if (s.party.length === 0) {
    sfx.blip();
    dispatchNeighbourFx('EEV-VEE! ♥', '#fbbf24', 'heart', 'eevee-companion');
    return {
      ok: false,
      cooldownSec: 0,
      newBond: 0,
      message: '"Eev-vee!" Eevee wags its fluffy tail happily! Pick a Starter Pokémon first so Eevee can boost your Lead\'s Bond.',
    };
  }

  const remMs = getEeveePetCooldownRemainingMs();
  if (remMs > 0) {
    const sec = Math.ceil(remMs / 1000);
    sfx.blip();
    return {
      ok: false,
      cooldownSec: sec,
      newBond: s.party[0].friendship,
      message: `"Eev-vee~" Eevee is happily napping on its velvet cushion! Pet again in ${sec}s (Lead Bond: ${s.party[0].friendship}/255).`,
    };
  }

  const newBond = gameStore.boostLeadFriendship(8);
  gameStore.addStamp('critter');
  try {
    localStorage.setItem(EEVEE_PET_KEY, String(Date.now()));
  } catch {
    // ignore storage errors
  }
  sfx.heal();
  dispatchNeighbourFx(`EEVEE BOND -> ${newBond}!`, '#fbbf24', 'heart', 'eevee-companion');
  return {
    ok: true,
    cooldownSec: 0,
    newBond,
    message: `"Eev-vee!" Eevee played cheerfully with ${s.party[0].nickname || s.party[0].name} (Bond boosted to ${newBond}/255)!`,
  };
}

export function getFiresideWarmCooldownRemainingMs(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const last = Number(localStorage.getItem(WARM_KEY) || '0');
    if (!Number.isFinite(last) || last <= 0) return 0;
    return Math.max(0, last + FIRESIDE_WARM_COOLDOWN_MS - Date.now());
  } catch {
    return 0;
  }
}

export function useFiresideTeaAndWarm(): {
  ok: boolean;
  healed: boolean;
  eggsWarmed: number;
  cooldownSec: number;
  message: string;
} {
  const s = gameStore.getState();
  const hasParty = s.party.length > 0;
  if (hasParty) {
    gameStore.healAllParty();
  }
  gameStore.addStamp('critter');
  gameStore.extendBuff('speedBoostUntil', 45_000);

  const remMs = getFiresideWarmCooldownRemainingMs();
  let eggsWarmed = 0;
  if (remMs === 0 && s.eggs.length > 0) {
    eggsWarmed = gameStore.warmEggs(12);
    if (eggsWarmed > 0) {
      try {
        localStorage.setItem(WARM_KEY, String(Date.now()));
      } catch {
        // ignore storage errors
      }
    }
  }

  const trainRes = gameStore.trainDayCareBoarded(25);
  recordDayCareStat((p) => ({ teasShared: p.teasShared + 1 }));
  sfx.heal();
  dispatchNeighbourFx(
    eggsWarmed > 0 ? `HEALED & ${eggsWarmed} EGG(S) WARMED!` : 'PARTY HEALED & +45s SPEED!',
    '#f97316',
    'warm',
    'fireplace-hearth'
  );

  const boardedNote =
    trainRes.trainedCount > 0
      ? ` Boarded Pokémon also gained +25 EXP (${trainRes.totalLevelsGained > 0 ? `+${trainRes.totalLevelsGained} Lv!` : 'growing steady'})!`
      : '';

  if (eggsWarmed > 0) {
    return {
      ok: true,
      healed: hasParty,
      eggsWarmed,
      cooldownSec: 0,
      message: `Shared hot Oolong Tea by the hearth! ${hasParty ? 'Party HP restored 100%, ' : ''}${eggsWarmed} Mystery Egg(s) warmed (-12 steps), & +45s Speed Boost!${boardedNote}`,
    };
  }
  const cdSec = Math.ceil(remMs / 1000);
  if (s.eggs.length > 0 && cdSec > 0) {
    return {
      ok: true,
      healed: hasParty,
      eggsWarmed: 0,
      cooldownSec: cdSec,
      message: `Sipping warm Oolong Tea! ${hasParty ? 'Party HP restored 100% & ' : ''}+45s Speed Boost active.${boardedNote} (Egg Hearth Warmer ready in ${cdSec}s.)`,
    };
  }
  return {
    ok: true,
    healed: hasParty,
    eggsWarmed: 0,
    cooldownSec: 0,
    message: `${hasParty ? 'Party HP restored to 100% & ' : ''}+45s Egg-Hatching Walk Speed active!${boardedNote}`,
  };
}

export function canClaimDailyGroom(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(DAILY_GROOM_KEY) !== getTodayStamp();
  } catch {
    return false;
  }
}

export function claimDailyCottageGroom(partyIndex: number): {
  ok: boolean;
  newBond: number;
  message: string;
} {
  const s = gameStore.getState();
  if (s.party.length === 0) {
    sfx.bump();
    return {
      ok: false,
      newBond: 0,
      message: 'No Pokémon in your Active Party to groom! Adopt a Starter or hatch an Egg first.',
    };
  }
  if (!canClaimDailyGroom()) {
    sfx.blip();
    return {
      ok: false,
      newBond: s.party[Math.min(partyIndex, s.party.length - 1)].friendship,
      message: "Maya's Daily Cozy Grooming was already used today! Feed a Poffin or Berry below, or come back tomorrow.",
    };
  }

  const idx = Math.max(0, Math.min(partyIndex, s.party.length - 1));
  const target = s.party[idx];
  const newBond = gameStore.boostPartyFriendship(idx, 24);
  gameStore.addStamp('critter');
  try {
    localStorage.setItem(DAILY_GROOM_KEY, getTodayStamp());
  } catch {
    // ignore storage errors
  }
  recordDayCareStat((p) => ({ groomCount: p.groomCount + 1 }));
  sfx.catchSuccess();
  dispatchNeighbourFx(`${(target.nickname || target.name).toUpperCase()} LOVED IT!`, '#ec4899', 'heart', 'neighbour-maya');
  return {
    ok: true,
    newBond,
    message: `Maya brushed ${target.nickname || target.name} with lavender oil! Friendship surged to ${newBond}/255!`,
  };
}

export function feedDayCareTreat(
  partyIndex: number,
  treatKey: DayCareTreatKey
): { ok: boolean; newBond: number; message: string } {
  const s = gameStore.getState();
  if (s.party.length === 0) {
    sfx.bump();
    return { ok: false, newBond: 0, message: 'No Active Party Pokémon to feed treats to yet!' };
  }
  const spec = DAYCARE_TREATS.find((t) => t.key === treatKey);
  if (!spec) return { ok: false, newBond: 0, message: 'Unknown treat.' };

  const qty = s.bag[treatKey as BagItemKey] || 0;
  if (qty <= 0) {
    sfx.bump();
    return {
      ok: false,
      newBond: s.party[Math.min(partyIndex, s.party.length - 1)].friendship,
      message: `No ${spec.label} left in your Bag! Craft Poffins or harvest Berries at the Berry Garden.`,
    };
  }

  const idx = Math.max(0, Math.min(partyIndex, s.party.length - 1));
  const target = s.party[idx];
  gameStore.useBagItem(treatKey as BagItemKey);
  const newBond = gameStore.boostPartyFriendship(idx, spec.bondDelta);
  if (spec.healHp > 0 && target.hp < target.maxHp) {
    gameStore.healPartyMember(idx, spec.healHp);
  }
  gameStore.addStamp('critter');
  recordDayCareStat((p) => ({ groomCount: p.groomCount + 1 }));
  sfx.heal();
  dispatchNeighbourFx(`YUM! BOND ${newBond}/255`, '#ec4899', 'heart', 'eevee-companion');
  return {
    ok: true,
    newBond,
    message: `${target.nickname || target.name} happily munched ${spec.label}! Bond rose to ${newBond}/255${spec.healHp > 0 ? ` (+${spec.healHp} HP)` : ''}.`,
  };
}

export function completeMayaVeeTrade(): { ok: boolean; inParty: boolean; message: string } {
  if (gameStore.getState().mayaTradeDone) {
    sfx.blip();
    return {
      ok: false,
      inParty: false,
      message: 'You already completed the one-time trade for Shiny Eevee "Vee"!',
    };
  }
  if (!gameStore.spendMoney(500)) {
    sfx.bump();
    return {
      ok: false,
      inParty: false,
      message: 'You need ₽500 for the Shiny Eevee Trade! Spar with Maya or earn Pokédollars around town first.',
    };
  }
  const inParty = gameStore.addCaughtToParty({
    speciesId: 'eevee',
    name: 'Vee (Eevee)',
    type: 'Normal',
    level: 14,
    isShiny: true,
    icon: '*',
    color: '#f59e0b',
    moves: ['psychic', 'calm_mind', 'quick_attack', 'crunch'],
    friendship: 120,
  });
  gameStore.markMayaTradeDone();
  gameStore.addStamp('critter');
  sfx.catchSuccess();
  dispatchNeighbourFx('SHINY VEE JOINED!', '#fde047', 'trade', 'coop-table');
  return {
    ok: true,
    inParty,
    message: `Trade complete! Take good care of Shiny Eevee "Vee" (Lv.14, Bond 120) — waiting in your ${inParty ? 'Active Party' : "Bill's PC Box"}!`,
  };
}

export function getBreedingCooldownRemainingMs(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const last = Number(localStorage.getItem(BREED_EGG_KEY) || '0');
    if (!Number.isFinite(last) || last <= 0) return 0;
    return Math.max(0, last + BREED_EGG_COOLDOWN_MS - Date.now());
  } catch {
    return 0;
  }
}

export function claimBreedingCoupleEgg(): { ok: boolean; speciesName?: string; message: string } {
  const s = gameStore.getState();
  if ((s.dayCareSlots || []).length < 2) {
    sfx.bump();
    return {
      ok: false,
      message: 'Leave 2 Pokémon in the Day Care Boarding Slots first to check for Couple Eggs!',
    };
  }
  if (s.eggs.length >= 3) {
    sfx.bump();
    return {
      ok: false,
      message: 'Egg Incubator is full (max 3/3)! Hatch or free a Nursery slot before collecting the Couple Egg.',
    };
  }
  const remMs = getBreedingCooldownRemainingMs();
  if (remMs > 0) {
    sfx.blip();
    return {
      ok: false,
      message: `Maya is still caring for the pair! Check again in ${Math.ceil(remMs / 1000)}s.`,
    };
  }

  const compat = evaluateBreedingCompatibility(s.dayCareSlots[0].mon, s.dayCareSlots[1].mon);
  const catalogEntry =
    DAYCARE_EGG_CATALOG.find((c) => c.speciesId === compat.eggSpeciesId) || DAYCARE_EGG_CATALOG[2];
  const discountedSteps = Math.max(12, Math.round(catalogEntry.steps * (1 - compat.stepDiscountPct / 100)));

  gameStore.addEgg({
    id: `breed_${catalogEntry.speciesId}_${Date.now()}`,
    speciesId: catalogEntry.speciesId,
    name: catalogEntry.name,
    icon: catalogEntry.icon,
    type: catalogEntry.type,
    stepsLeft: discountedSteps,
    stepsTotal: discountedSteps,
    color: catalogEntry.color,
  });

  try {
    localStorage.setItem(BREED_EGG_KEY, String(Date.now()));
  } catch {
    // ignore storage errors
  }

  gameStore.addStamp('critter');
  recordDayCareStat((p) => ({ eggsAdopted: p.eggsAdopted + 1 }));
  sfx.catchSuccess();
  dispatchNeighbourFx(`COUPLE ${catalogEntry.name.toUpperCase()} EGG!`, '#4ade80', 'egg', 'guestbook-board');
  return {
    ok: true,
    speciesName: catalogEntry.name,
    message: `Surprise! Your Day Care pair left a ${catalogEntry.name} Mystery Egg (${discountedSteps} steps, -${compat.stepDiscountPct}% synergy discount)!`,
  };
}

export function getTrainingDrillCooldownRemainingMs(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const last = Number(localStorage.getItem(DRILL_KEY) || '0');
    if (!Number.isFinite(last) || last <= 0) return 0;
    return Math.max(0, last + TRAINING_DRILL_COOLDOWN_MS - Date.now());
  } catch {
    return 0;
  }
}

export function runDayCareTrainingDrill(): { ok: boolean; message: string } {
  const s = gameStore.getState();
  if ((s.dayCareSlots || []).length === 0) {
    sfx.bump();
    return { ok: false, message: 'Deposit at least 1 Pokémon into Boarding first to run Ranch Training!' };
  }
  const remMs = getTrainingDrillCooldownRemainingMs();
  if (remMs > 0) {
    sfx.blip();
    return { ok: false, message: `Boarded Pokémon are resting after drills — ready again in ${Math.ceil(remMs / 1000)}s.` };
  }

  const res = gameStore.trainDayCareBoarded(55);
  const warmed = s.eggs.length > 0 ? gameStore.warmEggs(6) : 0;
  try {
    localStorage.setItem(DRILL_KEY, String(Date.now()));
  } catch {
    // ignore storage errors
  }
  sfx.confirm();
  dispatchNeighbourFx('DAY CARE DRILL +55 EXP!', '#38bdf8', 'spar', 'neighbour-maya');
  return {
    ok: true,
    message: `Gardevoir & Maya ran Ranch Drills! ${res.trainedCount} boarded Pokémon gained +55 EXP${res.totalLevelsGained > 0 ? ` (+${res.totalLevelsGained} Level Up!)` : ''}${warmed > 0 ? ` and ${warmed} Egg(s) warmed -6 steps` : ''}.`,
  };
}

export const MAYA_FRIENDLY_TRAINER_ID = 'trainer_maya_friendly';
export const MAYA_MASTER_TRAINER_ID = 'trainer_maya_master';

/** Builds a scaling full-screen RouteTrainer payload for Rival Maya's cottage sparring. */
export function buildMayaSparTrainer(
  baseLevel: number,
  isMaster: boolean,
  bonusHeartScale = false
): RouteTrainer {
  const lv = Math.max(5, Math.floor(baseLevel || 5));
  const common = {
    name: 'Rival Maya',
    x: 5,
    y: 3,
    facing: 'down' as const,
    sightRange: 0,
    npcSpriteId: 'npc_char_2',
    hairColor: '#e11d48',
    shirtColor: '#f43f5e',
    capColor: '#be185d',
    skipDefeatedMark: true,
    defeatHealLine: 'Rival Maya brewed warm Oolong tea to restore your entire Party!',
  };

  if (isMaster) {
    return {
      ...common,
      id: MAYA_MASTER_TRAINER_ID,
      title: 'Master Spar · 3v3',
      arenaTheme: 'colosseum',
      rewardMoney: 1100,
      rewardXp: 220,
      rewardBond: 15,
      bonusHeartScale,
      introLine: `Master Spar! Face my Empoleon, Lucario & Gardevoir (Lv.${lv + 1}-${lv + 2})!`,
      defeatLine: 'Master-class synergy! You conquered my full Day Care squad!',
      team: [
        {
          critterId: 'empoleon',
          name: 'Empoleon',
          type: 'Water',
          level: lv + 1,
          hp: 48 + lv * 5,
          color: '#0ea5e9',
        },
        {
          critterId: 'lucario',
          name: 'Lucario',
          type: 'Fighting',
          level: lv + 1,
          hp: 48 + lv * 5,
          color: '#2563eb',
        },
        {
          critterId: 'gardevoir',
          name: 'Gardevoir',
          type: 'Psychic',
          level: lv + 2,
          hp: 56 + lv * 5,
          color: '#4ade80',
        },
      ],
    };
  }

  return {
    ...common,
    id: MAYA_FRIENDLY_TRAINER_ID,
    title: 'Day Care Spar · 2v2',
    arenaTheme: 'meadow',
    rewardMoney: 600,
    rewardXp: 120,
    rewardBond: 8,
    bonusHeartScale: false,
    introLine: `My Lucario (Lv.${lv}) & Gardevoir (Lv.${lv + 1}) are warmed up — let's spar!`,
    defeatLine: 'Incredible teamwork! Your bond really shines in battle!',
    team: [
      {
        critterId: 'lucario',
        name: 'Lucario',
        type: 'Fighting',
        level: lv,
        hp: 40 + lv * 5,
        color: '#2563eb',
      },
      {
        critterId: 'gardevoir',
        name: 'Gardevoir',
        type: 'Psychic',
        level: lv + 1,
        hp: 46 + lv * 5,
        color: '#4ade80',
      },
    ],
  };
}
