import { POKETCH_TYPES } from './poketchApps';
import {
  MOVES_DB,
  getMovesForType,
  getTypeMultiplier,
  type PokeType,
} from './pokemonRpgData';
import type { PartyPokemon } from './store';

export interface SharedWeaknessInfo {
  type: PokeType;
  weakCount: number;
  resistCount: number;
}

export interface PartyReadinessReport {
  partySize: number;
  injuredCount: number;
  faintedCount: number;
  avgHpPct: number;
  avgFriendship: number;
  coveredTypes: PokeType[];
  uncoveredTypes: PokeType[];
  coverageRatio: number;
  sharedWeaknesses: SharedWeaknessInfo[];
  score: number;
  grade: 'S' | 'A' | 'B' | 'C';
  summary: string;
  recommendations: string[];
}

export interface MovePowerAnalysis {
  name: string;
  type: string;
  basePower: number;
  effectivePower: number;
  isStab: boolean;
  isStatus: boolean;
  weakestSlotPower: number;
  deltaVsWeakest: number;
}

export interface WonderTradeCandidate {
  speciesId: string;
  name: string;
  icon: string;
  type: PokeType;
  color: string;
  originTrainer: string;
  originRegion: string;
}

export interface WonderTradeOffer extends WonderTradeCandidate {
  isShiny: boolean;
  levelDelta: number;
  moves: string[];
}

export interface TeamPresetSlot {
  slot: 'A' | 'B';
  label: string;
  uids: string[];
  names: string[];
  savedAt: number;
}

export interface WonderTradeLogEntry {
  at: number;
  sentName: string;
  receivedName: string;
  receivedType: string;
  originTrainer: string;
  isShiny: boolean;
}

const TEAM_PRESETS_KEY = 'pokecenter_team_presets_v1';
const WONDER_LOG_KEY = 'pokecenter_wonder_log_v1';

/** Curated GTS Wonder Trade partners mapped to verified sprite IDs in pokemonSpriteHelper.ts */
export const WONDER_TRADE_POOL: WonderTradeCandidate[] = [
  {
    speciesId: 'dragonite',
    name: 'Dragonite',
    icon: '🐉',
    type: 'Dragon',
    color: '#f59e0b',
    originTrainer: 'Champion Lance',
    originRegion: 'Blackthorn City',
  },
  {
    speciesId: 'metagross',
    name: 'Metagross',
    icon: '🤖',
    type: 'Steel',
    color: '#3b82f6',
    originTrainer: 'Steven Stone',
    originRegion: 'Mossdeep City',
  },
  {
    speciesId: 'milotic',
    name: 'Milotic',
    icon: '🌊',
    type: 'Water',
    color: '#38bdf8',
    originTrainer: 'Wallace',
    originRegion: 'Sootopolis City',
  },
  {
    speciesId: 'snorlax',
    name: 'Snorlax',
    icon: '😴',
    type: 'Normal',
    color: '#64748b',
    originTrainer: 'Trainer Red',
    originRegion: 'Mt. Silver',
  },
  {
    speciesId: 'togetic',
    name: 'Togetic',
    icon: '✨',
    type: 'Fairy',
    color: '#f472b6',
    originTrainer: 'Cynthia',
    originRegion: 'Celestic Town',
  },
  {
    speciesId: 'espeon',
    name: 'Espeon',
    icon: '🔮',
    type: 'Psychic',
    color: '#c084fc',
    originTrainer: 'Sabrina',
    originRegion: 'Saffron City',
  },
  {
    speciesId: 'jolteon',
    name: 'Jolteon',
    icon: '⚡',
    type: 'Electric',
    color: '#eab308',
    originTrainer: 'Volkner',
    originRegion: 'Sunyshore City',
  },
  {
    speciesId: 'vaporeon',
    name: 'Vaporeon',
    icon: '💧',
    type: 'Water',
    color: '#0ea5e9',
    originTrainer: 'Misty',
    originRegion: 'Cerulean City',
  },
  {
    speciesId: 'flareon',
    name: 'Flareon',
    icon: '🔥',
    type: 'Fire',
    color: '#f97316',
    originTrainer: 'Flint',
    originRegion: 'Sinnoh League',
  },
  {
    speciesId: 'magnezone',
    name: 'Magnezone',
    icon: '🧲',
    type: 'Steel',
    color: '#94a3b8',
    originTrainer: 'Clemont',
    originRegion: 'Mt. Coronet',
  },
  {
    speciesId: 'aerodactyl',
    name: 'Aerodactyl',
    icon: '🪨',
    type: 'Rock',
    color: '#a8a29e',
    originTrainer: 'Roark',
    originRegion: 'Oreburgh Mine',
  },
  {
    speciesId: 'porygon2',
    name: 'Porygon2',
    icon: '💠',
    type: 'Normal',
    color: '#ec4899',
    originTrainer: 'Bill',
    originRegion: 'Goldenrod PC',
  },
];

function computeDefenderMultiplier(
  attackType: PokeType,
  rawDefenderType: string,
  secondaryDefenderType?: string | null
): number {
  return getTypeMultiplier(attackType, rawDefenderType, secondaryDefenderType);
}

/**
 * Computes clinical team health, 18-type offensive coverage, shared defensive
 * weaknesses, and an overall S/A/B/C readiness grade for the Party Scan tab.
 */
export function analyzePartyReadiness(party: PartyPokemon[]): PartyReadinessReport {
  if (!party || party.length === 0) {
    return {
      partySize: 0,
      injuredCount: 0,
      faintedCount: 0,
      avgHpPct: 0,
      avgFriendship: 0,
      coveredTypes: [],
      uncoveredTypes: [...POKETCH_TYPES],
      coverageRatio: 0,
      sharedWeaknesses: [],
      score: 0,
      grade: 'C',
      summary: 'No active Pokémon detected in party.',
      recommendations: ['Choose a starter Pokémon in Pokétch DS or withdraw a partner from Bill\'s PC.'],
    };
  }

  let injuredCount = 0;
  let faintedCount = 0;
  let hpRatioSum = 0;
  let friendshipSum = 0;
  const offensiveMoveTypes = new Set<PokeType>();

  for (const mon of party) {
    const maxHp = Math.max(1, mon.maxHp || 1);
    const hp = Math.max(0, Math.min(maxHp, mon.hp));
    if (hp <= 0) faintedCount += 1;
    if (hp < maxHp) injuredCount += 1;
    hpRatioSum += hp / maxHp;
    friendshipSum += mon.friendship || 0;

    for (const moveName of mon.moves || []) {
      const move = MOVES_DB[moveName];
      if (move && move.power > 0) {
        offensiveMoveTypes.add(move.type);
      }
    }
  }

  const avgHpPct = Math.round((hpRatioSum / party.length) * 100);
  const avgFriendship = Math.round(friendshipSum / party.length);

  const coveredTypes: PokeType[] = [];
  const uncoveredTypes: PokeType[] = [];
  for (const defType of POKETCH_TYPES) {
    let covered = false;
    for (const atkType of offensiveMoveTypes) {
      if (getTypeMultiplier(atkType, defType) >= 1.5) {
        covered = true;
        break;
      }
    }
    if (covered) {
      coveredTypes.push(defType);
    } else {
      uncoveredTypes.push(defType);
    }
  }

  const sharedWeaknesses: SharedWeaknessInfo[] = [];
  for (const atkType of POKETCH_TYPES) {
    let weakCount = 0;
    let resistCount = 0;
    for (const mon of party) {
      const mult = computeDefenderMultiplier(atkType, mon.type, mon.secondaryType);
      if (mult >= 1.5) weakCount += 1;
      else if (mult <= 0.6) resistCount += 1;
    }
    if (weakCount >= 2 && weakCount > resistCount) {
      sharedWeaknesses.push({ type: atkType, weakCount, resistCount });
    }
  }
  sharedWeaknesses.sort((a, b) => b.weakCount - a.weakCount || a.type.localeCompare(b.type));

  const sizePts = Math.min(20, Math.round((party.length / 6) * 20));
  const hpPts = Math.round((avgHpPct / 100) * 30);
  const coveragePts = Math.round((coveredTypes.length / POKETCH_TYPES.length) * 30);
  const bondPts = Math.round((avgFriendship / 255) * 12);
  const weaknessPenalty = Math.min(10, sharedWeaknesses.filter((w) => w.weakCount >= 3).length * 4);
  const score = Math.max(0, Math.min(100, 8 + sizePts + hpPts + coveragePts + bondPts - weaknessPenalty));

  const grade: 'S' | 'A' | 'B' | 'C' =
    score >= 88 && faintedCount === 0
      ? 'S'
      : score >= 74
        ? 'A'
        : score >= 56
          ? 'B'
          : 'C';

  const recommendations: string[] = [];
  if (faintedCount > 0 || injuredCount > 0) {
    recommendations.push(
      `${injuredCount} Pokémon need HP restoration${faintedCount > 0 ? ` (${faintedCount} fainted)` : ''} — use the Heal Station!`,
    );
  }
  if (sharedWeaknesses.length > 0) {
    const top = sharedWeaknesses[0];
    recommendations.push(
      `${top.weakCount} party members are weak to ${top.type} — rotate a ${top.type}-resistant partner via Bill's PC.`,
    );
  }
  if (uncoveredTypes.length > 0) {
    recommendations.push(
      `Missing super-effective moves against ${uncoveredTypes.slice(0, 3).join(', ')} — teach TMs in the Moves tab.`,
    );
  }
  if (party.length < 6) {
    recommendations.push(`Only ${party.length}/6 slots active — fill remaining slots from Bill's PC or wild grass.`);
  }
  if (recommendations.length === 0) {
    recommendations.push('Squad vitals & 18-type offensive spread look Battle Tower ready!');
  }

  const summary =
    injuredCount > 0
      ? `Triage Alert: ${injuredCount}/${party.length} partners below max HP (${coveredTypes.length}/${POKETCH_TYPES.length} types covered).`
      : `All ${party.length} partners at full HP • ${coveredTypes.length}/${POKETCH_TYPES.length} offensive types covered.`;

  return {
    partySize: party.length,
    injuredCount,
    faintedCount,
    avgHpPct,
    avgFriendship,
    coveredTypes,
    uncoveredTypes,
    coverageRatio: Math.round((coveredTypes.length / POKETCH_TYPES.length) * 100),
    sharedWeaknesses,
    score,
    grade,
    summary,
    recommendations,
  };
}

/**
 * Calculates STAB-adjusted effective power of a candidate move and compares it
 * against the Pokémon's current weakest damaging move slot.
 */
export function getMovePowerDelta(pokemon: PartyPokemon, moveName: string): MovePowerAnalysis {
  const move = MOVES_DB[moveName];
  if (!move) {
    return {
      name: moveName,
      type: 'Normal',
      basePower: 0,
      effectivePower: 0,
      isStab: false,
      isStatus: true,
      weakestSlotPower: 0,
      deltaVsWeakest: 0,
    };
  }
  const monTypes = [
    ...pokemon.type
      .toLowerCase()
      .split('/')
      .map((t) => t.trim())
      .filter(Boolean),
    ...(pokemon.secondaryType ? [pokemon.secondaryType.toLowerCase().trim()] : []),
  ];
  const isStab = monTypes.includes(move.type.toLowerCase());
  const isStatus = move.power <= 0;
  const effectivePower = isStatus ? 0 : isStab ? Math.round(move.power * 1.25) : move.power;

  const existingPowers = (pokemon.moves || [])
    .map((existingName) => {
      const m = MOVES_DB[existingName];
      if (!m || m.power <= 0) return 0;
      return monTypes.includes(m.type.toLowerCase()) ? Math.round(m.power * 1.25) : m.power;
    })
    .filter((pwr) => pwr > 0);

  const weakestSlotPower = existingPowers.length > 0 ? Math.min(...existingPowers) : 0;
  const deltaVsWeakest = isStatus ? 0 : effectivePower - weakestSlotPower;

  return {
    name: moveName,
    type: move.type,
    basePower: move.power,
    effectivePower,
    isStab,
    isStatus,
    weakestSlotPower,
    deltaVsWeakest,
  };
}

/** Picks a Wonder Trade partner distinct from the offered species when possible. */
export function rollWonderTradeOffer(excludeSpeciesId?: string, shinyChance = 0.14): WonderTradeOffer {
  const candidates = WONDER_TRADE_POOL.filter((entry) => entry.speciesId !== excludeSpeciesId);
  const source = candidates.length > 0 ? candidates : WONDER_TRADE_POOL;
  const picked = source[Math.floor(Math.random() * source.length)];
  const deltas = [-1, 0, 1, 2];
  const levelDelta = deltas[Math.floor(Math.random() * deltas.length)];
  return {
    ...picked,
    isShiny: Math.random() < shinyChance,
    levelDelta,
    moves: getMovesForType(picked.type),
  };
}

export function loadTeamPresets(): Record<'A' | 'B', TeamPresetSlot | null> {
  if (typeof window === 'undefined') return { A: null, B: null };
  try {
    const raw = window.localStorage.getItem(TEAM_PRESETS_KEY);
    if (!raw) return { A: null, B: null };
    const parsed = JSON.parse(raw);
    return {
      A: parsed?.A && Array.isArray(parsed.A.uids) ? parsed.A : null,
      B: parsed?.B && Array.isArray(parsed.B.uids) ? parsed.B : null,
    };
  } catch {
    return { A: null, B: null };
  }
}

export function saveTeamPreset(slot: 'A' | 'B', party: PartyPokemon[], label?: string): TeamPresetSlot | null {
  if (!party || party.length === 0) return null;
  const entry: TeamPresetSlot = {
    slot,
    label: label || `Squad ${slot}`,
    uids: party.slice(0, 6).map((p) => p.uid),
    names: party.slice(0, 6).map((p) => p.nickname || p.name),
    savedAt: Date.now(),
  };
  if (typeof window !== 'undefined') {
    try {
      const current = loadTeamPresets();
      current[slot] = entry;
      window.localStorage.setItem(TEAM_PRESETS_KEY, JSON.stringify(current));
    } catch {
      /* ignore quota error */
    }
  }
  return entry;
}

export function loadWonderLog(): WonderTradeLogEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(WONDER_LOG_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
  } catch {
    return [];
  }
}

export function appendWonderLog(entry: WonderTradeLogEntry): WonderTradeLogEntry[] {
  const next = [entry, ...loadWonderLog()].slice(0, 5);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(WONDER_LOG_KEY, JSON.stringify(next));
    } catch {
      /* ignore quota error */
    }
  }
  return next;
}
