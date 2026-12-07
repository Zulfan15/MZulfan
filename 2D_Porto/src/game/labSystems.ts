import {
  CRITTER_HABITAT_HINTS,
  EVOLUTION_RULES,
  getTypeMultiplier,
  type EvolutionRule,
} from './pokemonRpgData';
import type { BagItemKey, GameState, PartyPokemon } from './store';

export const EV_CAPS = { hp: 60, atk: 30, crit: 25 } as const;

export interface GeneSerumSpec {
  id: 'hp_serum' | 'atk_serum' | 'crit_serum';
  name: string;
  stat: 'hp' | 'atk' | 'crit';
  delta: number;
  cost: number;
  iconKey: BagItemKey;
  desc: string;
}

export const GENE_SERUMS: GeneSerumSpec[] = [
  {
    id: 'hp_serum',
    name: 'HP-Up DNA Serum',
    stat: 'hp',
    delta: 6,
    cost: 550,
    iconKey: 'hyper_potion',
    desc: '+6 EV Max HP (cap +60) & +5 Bond',
  },
  {
    id: 'atk_serum',
    name: 'Protein ATK Serum',
    stat: 'atk',
    delta: 5,
    cost: 600,
    iconKey: 'fire_stone',
    desc: '+5 EV Attack (cap +30) & +5 Bond',
  },
  {
    id: 'crit_serum',
    name: 'Scope CRIT Serum',
    stat: 'crit',
    delta: 3,
    cost: 650,
    iconKey: 'dawn_stone',
    desc: '+3% EV Crit Rate (cap +25%) & +5 Bond',
  },
];

export interface EvolutionEvalResult {
  stoneKey: BagItemKey | undefined;
  hasStone: boolean;
  meetsLevel: boolean;
  meetsFriend: boolean;
  meetsNatural: boolean;
  canEvolve: boolean;
}

export interface FossilRevivalLogEntry {
  at: number;
  fossilName: string;
  pokemonName: string;
  speciesId: string;
  type: string;
  isShiny: boolean;
}

export interface VivariumSpecimen {
  speciesId: string;
  hint: { zone: string; tip: string };
  rewardMoney: number;
  bonusItemKey: BagItemKey;
  bonusItemLabel: string;
}

export interface LabQuizQuestion {
  id: string;
  question: string;
  options: [string, string, string];
  answerIndex: 0 | 1 | 2;
  explanation: string;
  rewardMoney: number;
  rewardItem: BagItemKey;
  rewardItemLabel: string;
}

export interface LabQuizSavedResult {
  dateStr: string;
  questionId: string;
  correct: boolean;
  pickedIndex: number;
}

export const LAB_QUIZ_BANK: LabQuizQuestion[] = [
  {
    id: 'q_shiny_charm',
    question: 'What is the Fossil revival Shiny chance after unlocking the 12/12 Shiny Charm?',
    options: ['15%', '24%', '50%'],
    answerIndex: 1,
    explanation: 'Shiny Charm doubles base Fossil revival odds from 12% to 24%!',
    rewardMoney: 300,
    rewardItem: 'ultraball',
    rewardItemLabel: '1× Ultra Ball',
  },
  {
    id: 'q_dex_10',
    question: 'Which Key/Ultimate Ball reward does Prof. Zulfan grant at 10/12 Critterdex?',
    options: ['Master Ball', 'Luxury Ball', 'Dusk Ball'],
    answerIndex: 0,
    explanation: 'Registering 10/12 species unlocks the guaranteed-catch Master Ball!',
    rewardMoney: 300,
    rewardItem: 'hyper_potion',
    rewardItemLabel: '1× Hyper Potion',
  },
  {
    id: 'q_eevee_espeon',
    question: 'Which stone or Friendship threshold evolves Eevee into Psychic-type Espeon?',
    options: ['Water Stone', 'Dawn Stone or Bond ≥ 140', 'Fire Stone'],
    answerIndex: 1,
    explanation: 'Eevee evolves into Espeon via Dawn Stone or reaching Friendship 140+!',
    rewardMoney: 300,
    rewardItem: 'dawn_stone',
    rewardItemLabel: '1× Dawn Stone',
  },
  {
    id: 'q_helix_fossil',
    question: 'Which ancient Pokémon is reconstructed from a Helix Fossil?',
    options: ['Kabuto', 'Aerodactyl', 'Omanyte'],
    answerIndex: 2,
    explanation: 'Helix Fossil restores ancient spiral Water-type Omanyte at Lv.15.',
    rewardMoney: 300,
    rewardItem: 'greatball',
    rewardItemLabel: '1× Great Ball',
  },
  {
    id: 'q_exp_share',
    question: 'At how many Critterdex species does Prof. Zulfan award the Exp. Share?',
    options: ['5/12 Species', '2/12 Species', '12/12 Species'],
    answerIndex: 0,
    explanation: 'The 5/12 Ecological Scout milestone grants Exp. Share to level your whole party!',
    rewardMoney: 300,
    rewardItem: 'heart_scale',
    rewardItemLabel: '1× Heart Scale',
  },
  {
    id: 'q_dusk_ball',
    question: 'Which Poké Ball excels inside dark caves/night for catching rare Psychic Yolowl?',
    options: ['Net Ball', 'Dusk Ball', 'Premier Ball'],
    answerIndex: 1,
    explanation: 'Dusk Ball provides up to 2.4×–3.2× catch bonus during Dusk or Night!',
    rewardMoney: 300,
    rewardItem: 'duskball',
    rewardItemLabel: '1× Dusk Ball',
  },
  {
    id: 'q_soothe_bell',
    question: 'What effect does holding the Soothe Bell Key Item have in Zulfan’s Town?',
    options: ['Doubles all Friendship gains', 'Doubles wild Pokédollar loot', 'Prevents wild encounters'],
    answerIndex: 0,
    explanation: 'Soothe Bell doubles Partner Friendship earned from battles, spa grooming & drinks!',
    rewardMoney: 300,
    rewardItem: 'sitrus_berry',
    rewardItemLabel: '1× Sitrus Berry',
  },
  {
    id: 'q_ev_hp_cap',
    question: 'What is the maximum EV bonus a single Pokémon can train for Max HP?',
    options: ['+30 HP', '+60 HP', '+100 HP'],
    answerIndex: 1,
    explanation: 'EV training caps sit at +60 HP, +30 Attack, and +25% Crit Rate.',
    rewardMoney: 300,
    rewardItem: 'full_restore',
    rewardItemLabel: '1× Full Restore',
  },
  {
    id: 'q_kabuto_evo',
    question: 'Which stone can evolve fossil-revived Kabuto ahead of Lv.20?',
    options: ['Dawn Stone', 'Thunder Stone', 'Fire Stone'],
    answerIndex: 0,
    explanation: 'Kabuto evolves into blade-wielding Kabutops at Lv.20 or with a Dawn Stone!',
    rewardMoney: 300,
    rewardItem: 'greatball',
    rewardItemLabel: '1× Great Ball',
  },
  {
    id: 'q_mega_charizard',
    question: 'Into which Dragon-type form does Charizard ascend in the Evolution Chamber?',
    options: ['Charizard Prime', 'Mega Charizard X', 'Solar Charizard'],
    answerIndex: 1,
    explanation: 'Charizard awakens as Dragon-type Mega Charizard X via Fire Stone or Lv.14!',
    rewardMoney: 300,
    rewardItem: 'fire_stone',
    rewardItemLabel: '1× Fire Stone',
  },
];

const FOSSIL_LOG_KEY = 'pokelab_fossil_log_v1';
const VIVARIUM_STUDY_KEY = 'pokelab_vivarium_study_v1';
const DAILY_QUIZ_KEY = 'pokelab_daily_quiz_v1';

function hashKey(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Computes single- or dual-type effectiveness against one or two defending types
 * (splitting slash-delimited dual types cleanly).
 */
export function computeDualTypeMultiplier(
  atkType: string,
  defType1: string,
  defType2?: string | null
): number {
  return getTypeMultiplier(atkType, defType1, defType2);
}

/** Counts how many unique species from the 12-species Regional Critterdex are caught. */
export function countRegionalCaught(caught: string[], regionalIds: string[]): number {
  const owned = new Set(caught);
  let count = 0;
  for (const id of regionalIds) {
    if (owned.has(id)) count += 1;
  }
  return count;
}

/** Recommends the best wild catching Poké Ball for a Critter's type & rarity. */
export function getRecommendedBallForHabitat(
  _critterId: string,
  critterType: string,
  rarity: string
): { ballKey: BagItemKey; label: string } {
  const rar = (rarity || '').toLowerCase();
  const tp = (critterType || '').toLowerCase();
  if (rar === 'legendary') {
    return { ballKey: 'ultraball', label: 'Ultra / Master Ball' };
  }
  if (tp === 'water' || tp === 'bug') {
    return { ballKey: 'netball', label: 'Net Ball (2.8×)' };
  }
  if (tp === 'psychic' || tp === 'ghost' || tp === 'dark') {
    return { ballKey: 'duskball', label: 'Dusk Ball (3.2× Night)' };
  }
  if (rar === 'rare') {
    return { ballKey: 'ultraball', label: 'Ultra Ball (2.0×)' };
  }
  return { ballKey: 'greatball', label: 'Great Ball (1.5×)' };
}

/** Pure evaluator for Evolution Chamber readiness (handles natural growth, bond & stones). */
export function evaluatePokemonEvolution(
  p: PartyPokemon,
  rule: EvolutionRule | null,
  bag: GameState['bag']
): EvolutionEvalResult {
  const stoneKey = (rule ? rule.reqStone : 'dawn_stone') as BagItemKey | undefined;
  const hasStone = stoneKey ? (bag[stoneKey] || 0) > 0 : false;
  const meetsLevel = rule
    ? typeof rule.reqLevel === 'number'
      ? p.level >= rule.reqLevel
      : false
    : p.level >= 14;
  const meetsFriend = rule
    ? typeof rule.reqFriendship === 'number'
      ? p.friendship >= rule.reqFriendship
      : false
    : false;
  const meetsNatural = meetsLevel || meetsFriend;
  const canEvolve = !p.evolved && (meetsNatural || hasStone);
  return { stoneKey, hasStone, meetsLevel, meetsFriend, meetsNatural, canEvolve };
}

/** Counts how many non-evolved Pokémon in a roster currently qualify to evolve. */
export function countReadyEvolutions(
  list: PartyPokemon[],
  bag: GameState['bag']
): number {
  let count = 0;
  for (const p of list) {
    if (p.evolved) continue;
    const rules = EVOLUTION_RULES.filter((r) => r.speciesId === p.speciesId);
    if (rules.length === 0) {
      if (evaluatePokemonEvolution(p, null, bag).canEvolve) count += 1;
    } else if (rules.some((r) => evaluatePokemonEvolution(p, r, bag).canEvolve)) {
      count += 1;
    }
  }
  return count;
}

/** Picks today's featured Vivarium Bio-Study specimen and reward. */
export function getDailyVivariumSpecimen(
  dateStr: string,
  regionalIds: string[]
): VivariumSpecimen {
  const pool = regionalIds.length > 0 ? regionalIds : Object.keys(CRITTER_HABITAT_HINTS);
  const idx = hashKey(`vivarium:${dateStr}`) % pool.length;
  const speciesId = pool[idx];
  const bonusPool: Array<{ key: BagItemKey; label: string }> = [
    { key: 'greatball', label: '1× Great Ball' },
    { key: 'oran_berry', label: '1× Oran Berry' },
    { key: 'sitrus_berry', label: '1× Sitrus Berry' },
    { key: 'heart_scale', label: '1× Heart Scale' },
  ];
  const bonus = bonusPool[hashKey(`vivarium_bonus:${dateStr}`) % bonusPool.length];
  return {
    speciesId,
    hint: CRITTER_HABITAT_HINTS[speciesId] || {
      zone: "Zulfan's Town Wilds",
      tip: 'Explore tall grass and coastal piers carefully!',
    },
    rewardMoney: 250,
    bonusItemKey: bonus.key,
    bonusItemLabel: bonus.label,
  };
}

/** Deterministic daily Prof. Zulfan Poké-Science trivia question. */
export function getDailyLabQuiz(dateStr: string): LabQuizQuestion {
  const idx = hashKey(`lab_quiz:${dateStr}`) % LAB_QUIZ_BANK.length;
  return LAB_QUIZ_BANK[idx];
}

export function loadFossilLog(): FossilRevivalLogEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FOSSIL_LOG_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function appendFossilLog(entry: FossilRevivalLogEntry): FossilRevivalLogEntry[] {
  const next = [entry, ...loadFossilLog()].slice(0, 6);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(FOSSIL_LOG_KEY, JSON.stringify(next));
    } catch {
      /* ignore quota error */
    }
  }
  return next;
}

export function isVivariumStudiedToday(dateStr: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(VIVARIUM_STUDY_KEY) === dateStr;
  } catch {
    return false;
  }
}

export function markVivariumStudiedToday(dateStr: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VIVARIUM_STUDY_KEY, dateStr);
  } catch {
    /* ignore quota error */
  }
}

export function loadDailyQuizResult(dateStr: string): LabQuizSavedResult | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DAILY_QUIZ_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LabQuizSavedResult;
    return parsed?.dateStr === dateStr ? parsed : null;
  } catch {
    return null;
  }
}

export function saveDailyQuizResult(res: LabQuizSavedResult): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DAILY_QUIZ_KEY, JSON.stringify(res));
  } catch {
    /* ignore quota error */
  }
}
