/**
 * Unified Authentic Pokémon Battle Calculation Engine
 *
 * Single Source of Truth for:
 *  - Canonical 18-type single/dual-type multipliers (0×, 0.25×, 0.5×, 1×, 2×, 4×)
 *  - True 0× Immunity enforcement (strict 0 damage, never floored)
 *  - Dual-STAB (Same-Type Attack Bonus on primary OR secondary type)
 *  - Critical Hits, EV bonuses, Guard/Focus/Overdrive, Terrain & Held Relics
 *  - Smart Foe AI move selection that respects type immunities & matchups
 */

import {
  getDualTypeMultiplier,
  getEffectivenessMeta,
  normalizePokeType,
  parseDefenderTypes,
  type EffectivenessMeta,
  type EffectivenessTier,
} from './pokemonTypeChart';

export interface PokemonDamageInput {
  movePower: number;
  moveType: string;
  attackerLevel: number;
  attackerType: string;
  attackerSecondaryType?: string | null;
  defenderType: string;
  defenderSecondaryType?: string | null;
  attackerStatus?: BattleStatusId | null;
  moveCategory?: 'physical' | 'special' | 'status';
  evAtk?: number;
  evCrit?: number;
  atkBoost?: number;
  defenseMult?: number;
  weatherOrTerrainMult?: number;
  relicBonusMult?: number;
  isOverdrive?: boolean;
  stabMult?: number;
  critBonusChance?: number;
  critDamageMult?: number;
  powerWeight?: number;
  levelWeight?: number;
  minDamageFloor?: number;
  rngRoll?: number;
  critRoll?: number;
}

export interface PokemonDamageResult {
  damage: number;
  typeMultiplier: number;
  tier: EffectivenessTier;
  isImmune: boolean;
  isSuperEffective: boolean;
  isNotVeryEffective: boolean;
  isStab: boolean;
  stabMultiplier: number;
  isCrit: boolean;
  effMeta: EffectivenessMeta;
}

/** Returns true if moveType matches attacker's primary or secondary Pokémon type. */
export function hasDualStab(
  moveType: string,
  atkType: string,
  atkSecondaryType?: string | null
): boolean {
  const mv = normalizePokeType(moveType);
  if (!mv) return false;
  const atkTypes = parseDefenderTypes(atkType, atkSecondaryType);
  return atkTypes.includes(mv);
}

/**
 * Calculates canonical Pokémon battle damage across single- and dual-type combatants.
 * Guarantees strictly 0 damage when `typeMultiplier === 0` (Immunity).
 */
export function calculatePokemonBattleDamage(
  input: PokemonDamageInput
): PokemonDamageResult {
  const typeMultiplier = getDualTypeMultiplier(
    input.moveType,
    input.defenderType,
    input.defenderSecondaryType
  );
  const effMeta = getEffectivenessMeta(typeMultiplier);
  const isStab =
    input.movePower > 0 &&
    hasDualStab(input.moveType, input.attackerType, input.attackerSecondaryType);
  const stabMultiplier = isStab ? (input.stabMult ?? 1.25) : 1;

  if (input.movePower <= 0 || typeMultiplier === 0) {
    return {
      damage: 0,
      typeMultiplier,
      tier: effMeta.tier,
      isImmune: typeMultiplier === 0 && input.movePower > 0,
      isSuperEffective: typeMultiplier >= 2,
      isNotVeryEffective: typeMultiplier > 0 && typeMultiplier < 0.9,
      isStab,
      stabMultiplier,
      isCrit: false,
      effMeta,
    };
  }

  const critChance = input.isOverdrive
    ? 1
    : 0.08 + (input.evCrit || 0) * 0.01 + (input.critBonusChance || 0);
  const critRoll = typeof input.critRoll === 'number' ? input.critRoll : Math.random();
  const isCrit = Boolean(input.isOverdrive || critRoll < critChance);
  const critMult = isCrit ? (input.critDamageMult ?? 1.5) : 1;

  const evAtkMult = 1 + (input.evAtk || 0) * 0.015;
  const atkBoost = Math.max(0.1, input.atkBoost ?? 1);
  const defenseMult = Math.max(0.1, input.defenseMult ?? 1);
  const weatherMult = Math.max(0.1, input.weatherOrTerrainMult ?? 1);
  const relicMult = Math.max(0.1, input.relicBonusMult ?? 1);
  const burnMult =
    input.attackerStatus === 'BRN' && input.moveCategory === 'physical' ? 0.75 : 1;
  const overdriveMult = input.isOverdrive ? 1.85 : 1;

  const rngRoll = typeof input.rngRoll === 'number' ? input.rngRoll : Math.random();
  const variance = 0.9 + rngRoll * 0.2;

  const powerWeight = input.powerWeight ?? 0.54;
  const levelWeight = input.levelWeight ?? 1.45;
  const minFloor = input.minDamageFloor ?? 5;

  const base =
    (input.movePower * powerWeight + input.attackerLevel * levelWeight) *
    typeMultiplier *
    stabMultiplier *
    evAtkMult *
    atkBoost *
    defenseMult *
    weatherMult *
    relicMult *
    burnMult *
    overdriveMult *
    critMult *
    variance;

  return {
    damage: Math.max(minFloor, Math.round(base)),
    typeMultiplier,
    tier: effMeta.tier,
    isImmune: false,
    isSuperEffective: typeMultiplier >= 2,
    isNotVeryEffective: typeMultiplier < 0.9,
    isStab,
    stabMultiplier,
    isCrit,
    effMeta,
  };
}

/**
 * Picks an enemy move intelligently: avoids `0×` immune moves whenever any non-immune
 * damaging option exists, and favors Super Effective strikes ~68% of the time.
 */
export function pickSmartFoeMove<T extends { type: string; power: number }>(
  moves: readonly T[],
  defType: string,
  defSecondaryType?: string | null,
  rng: () => number = Math.random
): T {
  if (moves.length <= 1) return moves[0];

  const scored = moves.map((mv) => ({
    mv,
    mult: mv.power > 0 ? getDualTypeMultiplier(mv.type, defType, defSecondaryType) : 1,
  }));

  const hitting = scored.filter((s) => s.mv.power > 0 && s.mult > 0);
  const pool = hitting.length > 0 ? hitting : scored;

  pool.sort((a, b) => b.mult * Math.max(10, b.mv.power) - a.mult * Math.max(10, a.mv.power));

  if (rng() < 0.68) {
    return pool[0].mv;
  }
  return pool[Math.floor(rng() * pool.length)].mv;
}

/** Formats move effectiveness telemetry consistently for battle command menus. */
export function getMoveEffectivenessHint(
  movePower: number,
  moveType: string,
  defType: string,
  defSecondaryType?: string | null
): EffectivenessMeta & { isDamaging: boolean } {
  if (movePower <= 0) {
    return {
      ...getEffectivenessMeta(1),
      shortTag: 'STATUS',
      badgeEn: 'STATUS / HEAL',
      badgeId: 'STATUS / PULIH',
      isDamaging: false,
    };
  }
  const mult = getDualTypeMultiplier(moveType, defType, defSecondaryType);
  return {
    ...getEffectivenessMeta(mult),
    isDamaging: true,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// Status Conditions, Stat Stages, Speed/Priority, PP, Weather & Catch Odds
// ═══════════════════════════════════════════════════════════════════════════

export type BattleStatusId = 'PAR' | 'BRN' | 'PSN' | 'SLP' | 'FRZ';

export interface BattleStatusMeta {
  id: BattleStatusId;
  shortTag: string;
  label: string;
  color: string;
  textColor: string;
  immuneTypes: string[];
  catchMult: number;
}

export const BATTLE_STATUS_META: Record<BattleStatusId, BattleStatusMeta> = {
  PAR: {
    id: 'PAR',
    shortTag: 'PAR',
    label: 'Paralyzed',
    color: '#eab308',
    textColor: '#181425',
    immuneTypes: ['Electric'],
    catchMult: 1.25,
  },
  BRN: {
    id: 'BRN',
    shortTag: 'BRN',
    label: 'Burned',
    color: '#ef4444',
    textColor: '#ffffff',
    immuneTypes: ['Fire'],
    catchMult: 1.25,
  },
  PSN: {
    id: 'PSN',
    shortTag: 'PSN',
    label: 'Poisoned',
    color: '#9333ea',
    textColor: '#ffffff',
    immuneTypes: ['Poison', 'Steel'],
    catchMult: 1.25,
  },
  SLP: {
    id: 'SLP',
    shortTag: 'SLP',
    label: 'Asleep',
    color: '#64748b',
    textColor: '#ffffff',
    immuneTypes: [],
    catchMult: 1.5,
  },
  FRZ: {
    id: 'FRZ',
    shortTag: 'FRZ',
    label: 'Frozen',
    color: '#38bdf8',
    textColor: '#0f172a',
    immuneTypes: ['Ice'],
    catchMult: 1.5,
  },
};

export function rollMoveSecondaryStatus(
  move: { id: string; type: string; power: number; effect?: string },
  targetTypes: { type: string; secondaryType?: string | null },
  currentStatus?: BattleStatusId | null,
  rng: () => number = Math.random
): BattleStatusId | null {
  if (currentStatus || move.power <= 0) return null;
  if (getDualTypeMultiplier(move.type, targetTypes.type, targetTypes.secondaryType) === 0) {
    return null;
  }

  let candidate: BattleStatusId | null = null;
  let chance = 0;

  if (move.id === 'force_palm' || move.id === 'dragon_breath') {
    candidate = 'PAR';
    chance = 0.2;
  } else if (move.type === 'Electric') {
    candidate = 'PAR';
    chance = 0.18;
  } else if (move.type === 'Fire') {
    candidate = 'BRN';
    chance = 0.18;
  } else if (move.type === 'Poison') {
    candidate = 'PSN';
    chance = 0.24;
  } else if (move.type === 'Ice') {
    candidate = 'FRZ';
    chance = 0.12;
  } else if (move.effect === 'calm') {
    candidate = 'SLP';
    chance = 0.22;
  }

  if (!candidate) return null;
  const defTypes = parseDefenderTypes(targetTypes.type, targetTypes.secondaryType);
  const immuneSet = BATTLE_STATUS_META[candidate].immuneTypes;
  if (defTypes.some((t) => immuneSet.includes(t))) {
    return null;
  }

  return rng() < chance ? candidate : null;
}

export interface BattleStatStages {
  atk: number;
  def: number;
  spd: number;
}

export function createDefaultStages(): BattleStatStages {
  return { atk: 0, def: 0, spd: 0 };
}

export function clampStatStage(val: number): number {
  return Math.max(-3, Math.min(3, Math.round(val)));
}

export function getStatStageMultiplier(stage: number): number {
  const s = clampStatStage(stage);
  return s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
}

export function getMoveStatEffect(
  moveId: string
): { target: 'self' | 'foe'; stat: 'atk' | 'def' | 'spd'; delta: number; chance: number } | null {
  switch (moveId) {
    case 'metal_claw':
      return { target: 'self', stat: 'atk', delta: 1, chance: 0.25 };
    case 'mist_ball':
      return { target: 'foe', stat: 'atk', delta: -1, chance: 0.35 };
    case 'crunch':
    case 'shadow_ball':
    case 'psychic':
    case 'moonblast':
    case 'earth_power':
    case 'flash_cannon':
      return { target: 'foe', stat: 'def', delta: -1, chance: 0.22 };
    case 'dragon_dance':
    case 'swords_dance':
      return { target: 'self', stat: 'atk', delta: 1, chance: 1.0 };
    case 'ancient_power':
      return { target: 'self', stat: 'atk', delta: 1, chance: 0.25 };
    case 'icy_wind':
    case 'bulldoze':
    case 'rock_tomb':
      return { target: 'foe', stat: 'spd', delta: -1, chance: 0.5 };
    default:
      return null;
  }
}

export const PRIORITY_MOVES = new Set<string>([
  'quick_attack',
  'extreme_speed',
  'aqua_jet',
  'bullet_punch',
  'shadow_sneak',
  'ice_shard',
  'sucker_punch',
  'mach_punch',
  'vacuum_wave',
]);

export function getMovePriority(moveId: string): number {
  return PRIORITY_MOVES.has(moveId) ? 1 : 0;
}

export const FAST_SPECIES_BONUS: Record<string, number> = {
  deoxys: 150,
  mewtwo: 130,
  darkrai: 125,
  arceus: 120,
  rayquaza: 115,
  latios: 112,
  latias: 110,
  garchomp: 108,
  pikachu: 100,
  charizard: 100,
  palkia: 100,
  lunala: 97,
  solgaleo: 97,
  lucario: 96,
  giratina: 90,
  dialga: 90,
  reshiram: 90,
  zekrom: 90,
  kyogre: 90,
  groudon: 90,
};

function getTypeBaseSpeed(type: string): number {
  const norm = normalizePokeType(type) || 'Normal';
  if (norm === 'Electric' || norm === 'Flying' || norm === 'Psychic' || norm === 'Dragon') return 96;
  if (norm === 'Fire' || norm === 'Dark' || norm === 'Water' || norm === 'Fighting') return 88;
  if (norm === 'Grass' || norm === 'Normal' || norm === 'Ghost' || norm === 'Fairy') return 82;
  return 72;
}

export function computeEffectiveSpeed(params: {
  level: number;
  speciesId?: string;
  type: string;
  secondaryType?: string | null;
  status?: BattleStatusId | null;
  spdStage?: number;
}): number {
  const cleanSpecies = (params.speciesId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  let baseSpeed = FAST_SPECIES_BONUS[cleanSpecies];
  if (typeof baseSpeed !== 'number') {
    for (const key of Object.keys(FAST_SPECIES_BONUS)) {
      if (cleanSpecies.includes(key)) {
        baseSpeed = FAST_SPECIES_BONUS[key];
        break;
      }
    }
  }
  if (typeof baseSpeed !== 'number') {
    baseSpeed = getTypeBaseSpeed(params.type);
  }
  const raw = (baseSpeed + params.level * 2.1) * getStatStageMultiplier(params.spdStage || 0);
  const parMult = params.status === 'PAR' ? 0.5 : 1;
  return Math.max(1, Math.round(raw * parMult));
}

export function resolveTurnOrder(
  player: { speed: number; priority: number },
  foe: { speed: number; priority: number },
  rng: () => number = Math.random
): 'player' | 'foe' {
  if (player.priority !== foe.priority) {
    return player.priority > foe.priority ? 'player' : 'foe';
  }
  if (player.speed !== foe.speed) {
    return player.speed > foe.speed ? 'player' : 'foe';
  }
  return rng() < 0.5 ? 'player' : 'foe';
}

export function getMoveMaxPp(move: { power: number; category?: string; effect?: string }): number {
  if (move.power <= 0) return 10;
  if (move.power >= 48) return 5;
  if (move.power >= 40) return 10;
  if (move.power >= 32) return 15;
  return 20;
}

export type BattleWeatherId = 'clear' | 'sun' | 'rain' | 'sandstorm' | 'starlight';

export interface BattleWeatherMeta {
  id: BattleWeatherId;
  label: string;
  shortTag: string;
  hint: string;
  color: string;
}

export const BATTLE_WEATHER_META: Record<BattleWeatherId, BattleWeatherMeta> = {
  clear: {
    id: 'clear',
    label: 'Clear Skies',
    shortTag: 'CLEAR',
    hint: 'Neutral weather conditions.',
    color: '#94a3b8',
  },
  sun: {
    id: 'sun',
    label: 'Harsh Sunlight',
    shortTag: 'SUNNY',
    hint: 'Fire moves 1.3× power, Water moves 0.7× power.',
    color: '#f97316',
  },
  rain: {
    id: 'rain',
    label: 'Heavy Rain',
    shortTag: 'RAIN',
    hint: 'Water moves 1.3× power, Fire moves 0.7× power.',
    color: '#38bdf8',
  },
  sandstorm: {
    id: 'sandstorm',
    label: 'Sandstorm',
    shortTag: 'SAND',
    hint: 'Deals end-of-turn chip to non-Rock/Ground/Steel Pokémon.',
    color: '#d97706',
  },
  starlight: {
    id: 'starlight',
    label: 'Starlight Aura',
    shortTag: 'STARLIGHT',
    hint: 'Psychic, Ghost, Fairy & Dark moves gain 1.15× power.',
    color: '#a855f7',
  },
};

export function getWeatherDamageMultiplier(weather: BattleWeatherId, moveType: string): number {
  const norm = normalizePokeType(moveType);
  if (weather === 'sun') {
    if (norm === 'Fire') return 1.3;
    if (norm === 'Water') return 0.7;
  } else if (weather === 'rain') {
    if (norm === 'Water') return 1.3;
    if (norm === 'Fire') return 0.7;
  } else if (weather === 'starlight') {
    if (norm === 'Psychic' || norm === 'Ghost' || norm === 'Fairy' || norm === 'Dark') {
      return 1.15;
    }
  }
  return 1;
}

export function applyEndOfTurnEffects(params: {
  maxHp: number;
  status?: BattleStatusId | null;
  weather: BattleWeatherId;
  types: string[];
}): { statusDmg: number; weatherDmg: number; statusLabel?: string; weatherLabel?: string } {
  let statusDmg = 0;
  let statusLabel: string | undefined;
  if (params.status === 'BRN') {
    statusDmg = Math.max(1, Math.round(params.maxHp / 12));
    statusLabel = 'hurt by its burn';
  } else if (params.status === 'PSN') {
    statusDmg = Math.max(1, Math.round(params.maxHp / 10));
    statusLabel = 'hurt by poison';
  }

  let weatherDmg = 0;
  let weatherLabel: string | undefined;
  if (params.weather === 'sandstorm') {
    const immune = params.types.some((t) => {
      const n = normalizePokeType(t);
      return n === 'Rock' || n === 'Ground' || n === 'Steel';
    });
    if (!immune) {
      weatherDmg = Math.max(1, Math.round(params.maxHp / 16));
      weatherLabel = 'buffeted by the sandstorm';
    }
  }

  return { statusDmg, weatherDmg, statusLabel, weatherLabel };
}

export function computeEnhancedCatchOdds(params: {
  baseOdds: number;
  hp: number;
  maxHp: number;
  ballMult: number;
  status?: BattleStatusId | null;
}): number {
  const hpWeakBonus = ((params.maxHp - params.hp) / Math.max(1, params.maxHp)) * 0.42;
  const statusMult = params.status ? BATTLE_STATUS_META[params.status].catchMult : 1;
  return Math.min(0.98, (params.baseOdds + hpWeakBonus) * params.ballMult * statusMult);
}

export function evaluatePartySwitchMatchup(
  member: { type: string; secondaryType?: string | null; moves: string[] },
  foeType: string,
  foeSecondaryType: string | null | undefined,
  movesDb: Record<string, { type: string; power: number }>
): { badge: 'counter' | 'resist' | 'weak' | 'neutral'; bestMult: number; threatMult: number } {
  let bestMult = 0;
  let hasAttack = false;
  for (const mId of member.moves) {
    const mv = movesDb[mId];
    if (!mv || mv.power <= 0) continue;
    hasAttack = true;
    const m = getDualTypeMultiplier(mv.type, foeType, foeSecondaryType);
    if (m > bestMult) bestMult = m;
  }
  if (!hasAttack) bestMult = 1;

  let threatMult = getDualTypeMultiplier(foeType, member.type, member.secondaryType);
  if (foeSecondaryType) {
    const secThreat = getDualTypeMultiplier(foeSecondaryType, member.type, member.secondaryType);
    if (secThreat > threatMult) threatMult = secThreat;
  }

  let badge: 'counter' | 'resist' | 'weak' | 'neutral' = 'neutral';
  if (bestMult >= 2 && threatMult <= 1) badge = 'counter';
  else if (threatMult >= 2) badge = 'weak';
  else if (threatMult <= 0.5) badge = 'resist';

  return { badge, bestMult, threatMult };
}
