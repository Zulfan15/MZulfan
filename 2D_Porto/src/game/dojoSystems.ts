import { ALL_POKE_TYPES, MOVES_DB, getTypeMultiplier, type PokeType } from './pokemonRpgData';
import { calculatePokemonBattleDamage } from './battleEngine';
import type { BagItemKey } from './store';

export type EvStat = 'hp' | 'atk' | 'crit';
export type DojoBeltId = 'WHITE' | 'GREEN' | 'BLUE' | 'BLACK' | 'MASTER';
export type SparDifficulty = 'standard' | 'master';

export const DOJO_EV_CAPS: Record<EvStat, number> = { hp: 60, atk: 30, crit: 25 };
export const DOJO_EV_DELTAS: Record<EvStat, number> = { hp: 8, atk: 5, crit: 4 };
export const EV_DRILL_COST = 220;
export const TM_FORGE_COST = 900;

export const DOJO_ULTIMATE_MOVES = [
  'aura_sphere',
  'dragon_pulse',
  'earthquake',
  'hyper_beam',
  'giga_drain',
  'iron_head',
] as const;

export const DOJO_TACTICAL_MOVES = [
  'calm_mind',
  'moonblast',
  'ice_beam',
  'shadow_ball',
  'rock_slide',
  'x_scissor',
] as const;

const KNOWN_TM_ICONS = new Set([
  'thunderbolt',
  'flamethrower',
  'surf',
  'ice_beam',
  'shadow_ball',
  'dragon_pulse',
  'earthquake',
  'psychic',
  'aura_sphere',
  'hyper_beam',
  'giga_drain',
  'iron_head',
]);

/** Maps any Dojo or Tactical move ID/type to one of the 12 rendered TM disc sprites. */
export function resolveDojoTmIcon(moveId: string, moveType: string): string {
  if (KNOWN_TM_ICONS.has(moveId)) return `tm_${moveId}`;
  switch ((moveType || '').toLowerCase()) {
    case 'electric':
      return 'tm_thunderbolt';
    case 'fire':
      return 'tm_flamethrower';
    case 'ice':
    case 'water':
      return 'tm_surf';
    case 'grass':
    case 'bug':
      return 'tm_giga_drain';
    case 'dragon':
      return 'tm_dragon_pulse';
    case 'fighting':
      return 'tm_aura_sphere';
    case 'psychic':
    case 'fairy':
    case 'flying':
      return 'tm_psychic';
    case 'steel':
      return 'tm_iron_head';
    case 'rock':
    case 'ground':
      return 'tm_earthquake';
    case 'ghost':
    case 'dark':
    case 'poison':
      return 'tm_shadow_ball';
    default:
      return 'tm_hyper_beam';
  }
}

export interface DojoBeltMilestone {
  id: Exclude<DojoBeltId, 'WHITE'>;
  title: string;
  reqDesc: string;
  money: number;
  bp: number;
  bagGrants: Array<{ key: BagItemKey; qty: number }>;
  rewardText: string;
  isUnlocked: (drills: number, hasCascadeBadge: boolean) => boolean;
}

export const DOJO_BELT_MILESTONES: DojoBeltMilestone[] = [
  {
    id: 'GREEN',
    title: 'Green Belt Initiation',
    reqDesc: 'Complete 3 EV Drills / Sparring Sessions',
    money: 300,
    bp: 0,
    bagGrants: [{ key: 'super_potion', qty: 2 }],
    rewardText: '+₽300 + 2× Super Potion',
    isUnlocked: (drills) => drills >= 3,
  },
  {
    id: 'BLUE',
    title: 'Blue Belt Tactician',
    reqDesc: 'Complete 7 EV Drills / Sparring Sessions',
    money: 500,
    bp: 5,
    bagGrants: [{ key: 'heart_scale', qty: 1 }],
    rewardText: '+₽500 + 1× Heart Scale + 5 BP',
    isUnlocked: (drills) => drills >= 7,
  },
  {
    id: 'BLACK',
    title: 'Black Belt Sensei',
    reqDesc: 'Earn Cascade Badge OR 14 EV Drills',
    money: 800,
    bp: 10,
    bagGrants: [{ key: 'ultraball', qty: 2 }],
    rewardText: '+₽800 + 2× Ultra Ball + 10 BP',
    isUnlocked: (drills, hasCascadeBadge) => hasCascadeBadge || drills >= 14,
  },
  {
    id: 'MASTER',
    title: 'Cascade Grandmaster',
    reqDesc: 'Cascade Badge + 20 EV Drills / Sparring',
    money: 1500,
    bp: 20,
    bagGrants: [
      { key: 'dawn_stone', qty: 1 },
      { key: 'full_restore', qty: 1 },
    ],
    rewardText: '+₽1,500 + 1× Dawn Stone + 1× Full Restore + 20 BP',
    isUnlocked: (drills, hasCascadeBadge) => hasCascadeBadge && drills >= 20,
  },
];

export function computeDojoBelt(
  drills: number,
  hasCascadeBadge: boolean
): { label: DojoBeltId; nextHint: string } {
  if (hasCascadeBadge && drills >= 20) {
    return { label: 'MASTER', nextHint: 'Peak Cascade Grandmaster rank achieved!' };
  }
  if (hasCascadeBadge || drills >= 14) {
    return {
      label: 'BLACK',
      nextHint: `Complete ${Math.max(0, 20 - drills)} more EV drills${hasCascadeBadge ? '' : ' & win Cascade Badge'} for MASTER Belt!`,
    };
  }
  if (drills >= 7) {
    return {
      label: 'BLUE',
      nextHint: `${14 - drills} more drills (or win Cascade Badge) to earn BLACK Belt!`,
    };
  }
  if (drills >= 3) {
    return { label: 'GREEN', nextHint: `${7 - drills} more drills to earn BLUE Belt!` };
  }
  return {
    label: 'WHITE',
    nextHint: `${3 - drills} more EV drills or Sparring sessions to earn GREEN Belt!`,
  };
}

export function getClaimableBeltMilestones(
  drills: number,
  hasCascadeBadge: boolean,
  claimed: string[]
): DojoBeltMilestone[] {
  const done = new Set(claimed || []);
  return DOJO_BELT_MILESTONES.filter(
    (m) => m.isUnlocked(drills, hasCascadeBadge) && !done.has(m.id)
  );
}

/** Evaluates single- or dual-type effectiveness (`/` delimited or secondaryType). */
export function computeDojoTypeMultiplier(
  atkType: string,
  defType: string,
  defSecondaryType?: string | null
): number {
  return getTypeMultiplier(atkType, defType, defSecondaryType);
}

export function getDojoWeaknesses(defType: string, defSecondaryType?: string | null): PokeType[] {
  return ALL_POKE_TYPES.filter((t) => computeDojoTypeMultiplier(t, defType, defSecondaryType) > 1.1);
}

/** Counts unique PokeTypes hit Super Effectively (>1.1x) across a Pokémon's current moveset. */
export function computeMoveCoverage(moveIds: string[]): {
  hitTypes: PokeType[];
  totalTypes: number;
} {
  const covered = new Set<PokeType>();
  for (const id of moveIds) {
    const mv = MOVES_DB[id];
    if (!mv || mv.power <= 0) continue;
    for (const def of ALL_POKE_TYPES) {
      if (getTypeMultiplier(mv.type, def) > 1.1) {
        covered.add(def);
      }
    }
  }
  return {
    hitTypes: ALL_POKE_TYPES.filter((t) => covered.has(t)),
    totalTypes: ALL_POKE_TYPES.length,
  };
}

/** Plans up to `maxSessions` affordable, cap-safe EV drills without over-spending. */
export function computeBatchDrillPlan(
  currentVal: number,
  cap: number,
  delta: number,
  unitCost: number,
  wallet: number,
  maxSessions = 3
): { sessions: number; totalCost: number; totalGain: number } {
  const remainingCap = Math.max(0, cap - currentVal);
  if (remainingCap <= 0 || wallet < unitCost || delta <= 0) {
    return { sessions: 0, totalCost: 0, totalGain: 0 };
  }
  const neededSessions = Math.ceil(remainingCap / delta);
  const affordableSessions = Math.floor(wallet / unitCost);
  const sessions = Math.max(0, Math.min(maxSessions, neededSessions, affordableSessions));
  const totalGain = Math.min(remainingCap, sessions * delta);
  return {
    sessions,
    totalCost: sessions * unitCost,
    totalGain,
  };
}

export interface SimDummySpec {
  id: string;
  name: string;
  type: PokeType;
  secondaryType?: PokeType;
  level: number;
  maxHp: number;
}

export const SIM_DUMMIES: SimDummySpec[] = [
  { id: 'magneton', name: 'Magneton (Gym 1)', type: 'Electric', secondaryType: 'Steel', level: 12, maxHp: 90 },
  { id: 'metang', name: 'Metang (Gym 2)', type: 'Steel', secondaryType: 'Psychic', level: 15, maxHp: 112 },
  { id: 'snorlax', name: 'Master Snorlax (Gym Boss)', type: 'Normal', level: 18, maxHp: 148 },
  { id: 'xurkitree', name: 'Boss Xurkitree (Spire 5F)', type: 'Electric', level: 24, maxHp: 182 },
  { id: 'eternatus', name: 'Eternatus Core (Dojo Boss)', type: 'Poison', secondaryType: 'Dragon', level: 26, maxHp: 215 },
  { id: 'mewtwo', name: 'Champion Mewtwo (Colosseum)', type: 'Psychic', level: 28, maxHp: 240 },
];

export interface DojoStrikeSimResult {
  isStatus: boolean;
  multiplier: number;
  isStab: boolean;
  normalDmg: number;
  critDmg: number;
  critChancePct: number;
  maxedNormalDmg: number;
  maxedCritDmg: number;
  turnsToKo: number;
  maxedTurnsToKo: number;
}

export function simulateDojoStrike(
  attacker: {
    level: number;
    type: string;
    secondaryType?: string | null;
    evAtk: number;
    evCrit: number;
    atkStage?: number;
  },
  move: { type: string; power: number; effect?: string },
  target: { type: string; secondaryType?: string | null; maxHp: number }
): DojoStrikeSimResult {
  const isStatus = move.power <= 0;
  const stageMult = 1 + Math.max(0, attacker.atkStage || 0) * 0.25;
  const critChancePct = Math.min(100, 8 + Math.max(0, attacker.evCrit || 0));

  if (isStatus) {
    return {
      isStatus: true,
      multiplier: 1,
      isStab: false,
      normalDmg: 0,
      critDmg: 0,
      critChancePct,
      maxedNormalDmg: 0,
      maxedCritDmg: 0,
      turnsToKo: 0,
      maxedTurnsToKo: 0,
    };
  }

  const baseNorm = calculatePokemonBattleDamage({
    movePower: move.power,
    moveType: move.type,
    attackerLevel: attacker.level,
    attackerType: attacker.type,
    attackerSecondaryType: attacker.secondaryType,
    defenderType: target.type,
    defenderSecondaryType: target.secondaryType,
    evAtk: attacker.evAtk,
    atkBoost: stageMult,
    stabMult: 1.25,
    powerWeight: 0.54,
    levelWeight: 1.48,
    minDamageFloor: 8,
    rngRoll: 0.5,
    critRoll: 1,
  });

  if (baseNorm.isImmune) {
    return {
      isStatus: false,
      multiplier: 0,
      isStab: baseNorm.isStab,
      normalDmg: 0,
      critDmg: 0,
      critChancePct,
      maxedNormalDmg: 0,
      maxedCritDmg: 0,
      turnsToKo: 0,
      maxedTurnsToKo: 0,
    };
  }

  const baseCrit = calculatePokemonBattleDamage({
    movePower: move.power,
    moveType: move.type,
    attackerLevel: attacker.level,
    attackerType: attacker.type,
    attackerSecondaryType: attacker.secondaryType,
    defenderType: target.type,
    defenderSecondaryType: target.secondaryType,
    evAtk: attacker.evAtk,
    atkBoost: stageMult,
    stabMult: 1.25,
    critDamageMult: 1.5,
    powerWeight: 0.54,
    levelWeight: 1.48,
    minDamageFloor: 8,
    rngRoll: 0.5,
    critRoll: 0,
  });

  const maxNorm = calculatePokemonBattleDamage({
    movePower: move.power,
    moveType: move.type,
    attackerLevel: attacker.level,
    attackerType: attacker.type,
    attackerSecondaryType: attacker.secondaryType,
    defenderType: target.type,
    defenderSecondaryType: target.secondaryType,
    evAtk: DOJO_EV_CAPS.atk,
    atkBoost: stageMult,
    stabMult: 1.25,
    powerWeight: 0.54,
    levelWeight: 1.48,
    minDamageFloor: 8,
    rngRoll: 0.5,
    critRoll: 1,
  });

  const maxCrit = calculatePokemonBattleDamage({
    movePower: move.power,
    moveType: move.type,
    attackerLevel: attacker.level,
    attackerType: attacker.type,
    attackerSecondaryType: attacker.secondaryType,
    defenderType: target.type,
    defenderSecondaryType: target.secondaryType,
    evAtk: DOJO_EV_CAPS.atk,
    atkBoost: stageMult,
    stabMult: 1.25,
    critDamageMult: 1.5,
    powerWeight: 0.54,
    levelWeight: 1.48,
    minDamageFloor: 8,
    rngRoll: 0.5,
    critRoll: 0,
  });

  return {
    isStatus: false,
    multiplier: baseNorm.typeMultiplier,
    isStab: baseNorm.isStab,
    normalDmg: baseNorm.damage,
    critDmg: baseCrit.damage,
    critChancePct,
    maxedNormalDmg: maxNorm.damage,
    maxedCritDmg: maxCrit.damage,
    turnsToKo: Math.max(1, Math.ceil(target.maxHp / baseNorm.damage)),
    maxedTurnsToKo: Math.max(1, Math.ceil(target.maxHp / maxNorm.damage)),
  };
}

export function computeSparringReward(
  stat: EvStat,
  hits: Array<'gold' | 'good' | 'miss'>,
  difficulty: SparDifficulty
): { golds: number; goods: number; score: number; evGain: number; bonusMoney: number } {
  const golds = hits.filter((h) => h === 'gold').length;
  const goods = hits.filter((h) => h === 'good').length;
  const score = golds * 2 + goods;
  if (score <= 0) {
    return { golds, goods, score: 0, evGain: 0, bonusMoney: 0 };
  }

  let evGain =
    stat === 'hp'
      ? score >= 5 ? 6 : score >= 3 ? 4 : 2
      : stat === 'atk'
        ? score >= 5 ? 4 : score >= 3 ? 2 : 1
        : score >= 5 ? 3 : score >= 3 ? 2 : 1;

  let bonusMoney = 0;
  if (difficulty === 'master' && golds === 3 && hits.length === 3) {
    evGain += 2;
    bonusMoney = 120;
  }

  return { golds, goods, score, evGain, bonusMoney };
}

const SPAR_STREAK_KEY = 'pokedevo_spar_perfect_streak_v1';

export function isDojoFluteUsedToday(dateStr: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(`dojorest:${dateStr}`) === '1';
  } catch {
    return false;
  }
}

export function markDojoFluteUsedToday(dateStr: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`dojorest:${dateStr}`, '1');
  } catch {
    /* ignore */
  }
}

export function loadBestSparPerfectStreak(): number {
  if (typeof window === 'undefined') return 0;
  try {
    return Math.max(0, Number(window.localStorage.getItem(SPAR_STREAK_KEY) || '0') || 0);
  } catch {
    return 0;
  }
}

export function saveBestSparPerfectStreak(streak: number): number {
  const clean = Math.max(0, Math.floor(streak));
  if (typeof window !== 'undefined') {
    try {
      const prev = loadBestSparPerfectStreak();
      const next = Math.max(prev, clean);
      window.localStorage.setItem(SPAR_STREAK_KEY, String(next));
      return next;
    } catch {
      /* ignore */
    }
  }
  return clean;
}
