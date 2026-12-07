import { ALL_POKE_TYPES, getTypeMultiplier, type PokeType, type RouteTrainer } from './pokemonRpgData';
import type { BagItemKey } from './store';

export type RotomFormId = 'base' | 'heat' | 'wash' | 'frost' | 'mow';

export interface RotomFormSpec {
  id: RotomFormId;
  name: string;
  appliance: string;
  boostType: PokeType;
  altBoostType?: PokeType;
  accent: string;
  desc: string;
}

export const ROTOM_FORMS: RotomFormSpec[] = [
  {
    id: 'base',
    name: 'Plasma Rotom',
    appliance: 'Spire Core Relay',
    boostType: 'Electric',
    accent: '#f97316',
    desc: '+12% Electric Move Power in Silph Spire',
  },
  {
    id: 'heat',
    name: 'Rotom Heat',
    appliance: 'Convection Oven',
    boostType: 'Fire',
    accent: '#ef4444',
    desc: '+12% Fire Move Power against Steel & Grass foes',
  },
  {
    id: 'wash',
    name: 'Rotom Wash',
    appliance: 'Hydro Turbo Wash',
    boostType: 'Water',
    accent: '#38bdf8',
    desc: '+12% Water Move Power against Rock & Fire foes',
  },
  {
    id: 'frost',
    name: 'Rotom Frost',
    appliance: 'Cryo Deep-Freeze',
    boostType: 'Ice',
    altBoostType: 'Psychic',
    accent: '#67e8f9',
    desc: '+12% Ice & Psychic Move Power in Spire Battles',
  },
  {
    id: 'mow',
    name: 'Rotom Mow',
    appliance: 'Verdant Pulse',
    boostType: 'Grass',
    accent: '#22c55e',
    desc: '+12% Grass Move Power & Energy Siphon',
  },
];

/** Returns all PokeTypes boosted +12% by the active Rotom Appliance Relay. */
export function getRotomBoostTypes(formId: RotomFormId): PokeType[] {
  const spec = ROTOM_FORMS.find((f) => f.id === formId) || ROTOM_FORMS[0];
  return spec.altBoostType ? [spec.boostType, spec.altBoostType] : [spec.boostType];
}

/** Returns 1.12 damage multiplier when the active Rotom appliance tunes this move type. */
export function getRotomDamageBonus(formId: RotomFormId, moveType: string): number {
  const m = (moveType || '').toLowerCase();
  if (getRotomBoostTypes(formId).some((t) => t.toLowerCase() === m)) {
    return 1.12;
  }
  return 1.0;
}

export interface SilphBpItem {
  id: string;
  name: string;
  costBp: number;
  iconKey: BagItemKey;
  desc: string;
  grants: Array<{ key: BagItemKey; qty: number }>;
}

export const SILPH_BP_SHOP: SilphBpItem[] = [
  {
    id: 'silph_ultraball',
    name: '3× Ultra Ball Pack',
    costBp: 4,
    iconKey: 'ultraball',
    desc: 'High-grade capture capsules for Overworld Swarm hunts.',
    grants: [{ key: 'ultraball', qty: 3 }],
  },
  {
    id: 'silph_hyper',
    name: '2× Hyper Potion Pack',
    costBp: 4,
    iconKey: 'hyper_potion',
    desc: 'Heavy HP restoration for deep Spire & Overclock climbs.',
    grants: [{ key: 'hyper_potion', qty: 2 }],
  },
  {
    id: 'silph_scales',
    name: '2× Heart Scale Pack',
    costBp: 6,
    iconKey: 'heart_scale',
    desc: 'Relearn signature moves with the Move Tutor at Poké Center.',
    grants: [{ key: 'heart_scale', qty: 2 }],
  },
  {
    id: 'silph_revive_pack',
    name: '2× Full Restore + 1× Revive',
    costBp: 8,
    iconKey: 'revive',
    desc: 'Emergency recovery kit for surviving multi-wave Gauntlets.',
    grants: [
      { key: 'full_restore', qty: 2 },
      { key: 'revive', qty: 1 },
    ],
  },
  {
    id: 'silph_thunder_stone',
    name: '1× Thunder Stone',
    costBp: 8,
    iconKey: 'thunder_stone',
    desc: 'Evolve Pikachu, Eevee (Jolteon), or Magnezone-tier tech allies.',
    grants: [{ key: 'thunder_stone', qty: 1 }],
  },
  {
    id: 'silph_old_amber',
    name: '1× Old Amber Fossil',
    costBp: 12,
    iconKey: 'old_amber',
    desc: 'Prehistoric specimen ready for DNA revival at Professor’s Lab.',
    grants: [{ key: 'old_amber', qty: 1 }],
  },
  {
    id: 'silph_masterball',
    name: '1× Master Ball',
    costBp: 35,
    iconKey: 'masterball',
    desc: 'Silph Executive flagship capsule — never fails any wild catch!',
    grants: [{ key: 'masterball', qty: 1 }],
  },
];

export interface SilphSignalAmplifier {
  id: 'amp_xp' | 'amp_shiny';
  name: string;
  cost: number;
  durationMs: number;
  buffKey: 'xpBoostUntil' | 'shinyBoostUntil';
  iconKey: string;
  desc: string;
}

export const SILPH_SIGNAL_AMPLIFIERS: SilphSignalAmplifier[] = [
  {
    id: 'amp_xp',
    name: 'XP Telemetry Boost (5m · 1.5× XP)',
    cost: 300,
    durationMs: 5 * 60 * 1000,
    buffKey: 'xpBoostUntil',
    iconKey: 'exp_share',
    desc: 'Broadcasts battle telemetry boosting all earned XP by 1.5× across Town.',
  },
  {
    id: 'amp_shiny',
    name: 'Shiny Resonance Pulse (5m · 2× Shiny)',
    cost: 450,
    durationMs: 5 * 60 * 1000,
    buffKey: 'shinyBoostUntil',
    iconKey: 'shiny_charm',
    desc: 'Modulates Silph dish arrays to double Overworld Shiny encounter luck.',
  },
];

/** Evaluates single- or dual-type Spire attack effectiveness (slash-delimited or secondaryType). */
export function computeSpireTypeMultiplier(
  atkType: string,
  defType: string,
  defSecondaryType?: string | null
): number {
  return getTypeMultiplier(atkType, defType, defSecondaryType);
}

/** Returns all attacking PokeTypes that score > 1.1x against the defending type(s). */
export function getGuardianWeaknesses(
  defType: string,
  defSecondaryType?: string | null
): PokeType[] {
  return ALL_POKE_TYPES.filter((t) => computeSpireTypeMultiplier(t, defType, defSecondaryType) > 1.1);
}

export const SPIRE_FLOOR_TRAINER_PREFIX = 'trainer_spire_floor_';
export const SPIRE_OVERCLOCK_TRAINER_PREFIX = 'trainer_spire_overclock_w';

export interface OverclockMoveSpec {
  name: string;
  type: PokeType;
  power: number;
  healPct?: number;
}

export interface SpireFloorSpec {
  floor: number;
  label: string;
  speciesId: string;
  foeName: string;
  type: PokeType;
  secondaryType?: PokeType;
  color: string;
  level: number;
  maxHp: number;
  moves: OverclockMoveSpec[];
  moveIds: string[];
  rewardDesc: string;
  rematchMoney: number;
  rematchBp: number;
  xpReward?: number;
  canvasFloor: '1F' | '2F' | '3F' | '4F' | '5F';
}

export const SPIRE_FLOORS: SpireFloorSpec[] = [
  {
    floor: 1,
    label: '1F Lobby',
    speciesId: 'magnemite',
    foeName: 'Guard Magnemite',
    type: 'Electric',
    secondaryType: 'Steel',
    color: '#94a3b8',
    level: 10,
    maxHp: 74,
    moves: [
      { name: 'Thunderbolt', type: 'Electric', power: 24 },
      { name: 'Metal Claw', type: 'Steel', power: 20 },
    ],
    moveIds: ['thunderbolt', 'metal_claw'],
    rewardDesc: '3× Ultra Ball',
    rematchMoney: 180,
    rematchBp: 0,
    canvasFloor: '1F',
  },
  {
    floor: 2,
    label: '2F Relay',
    speciesId: 'rotom',
    foeName: 'Spark Rotom',
    type: 'Electric',
    secondaryType: 'Ghost',
    color: '#f97316',
    level: 14,
    maxHp: 98,
    moves: [
      { name: 'Shadow Ball', type: 'Ghost', power: 28 },
      { name: 'Thunderbolt', type: 'Electric', power: 26 },
      { name: 'Quick Attack', type: 'Normal', power: 20 },
    ],
    moveIds: ['shadow_ball', 'thunderbolt', 'quick_attack'],
    rewardDesc: '2× Hyper Potion',
    rematchMoney: 240,
    rematchBp: 0,
    canvasFloor: '2F',
  },
  {
    floor: 3,
    label: '3F Core',
    speciesId: 'porygon2',
    foeName: 'Cyber Porygon2',
    type: 'Normal',
    color: '#ef5b78',
    level: 17,
    maxHp: 120,
    moves: [
      { name: 'Psychic', type: 'Psychic', power: 32 },
      { name: 'Ice Beam', type: 'Ice', power: 30 },
      { name: 'Hyper Beam', type: 'Normal', power: 38 },
    ],
    moveIds: ['psychic', 'ice_beam', 'hyper_beam'],
    rewardDesc: 'Exp. Share',
    rematchMoney: 320,
    rematchBp: 2,
    canvasFloor: '3F',
  },
  {
    floor: 4,
    label: '4F Skydeck',
    speciesId: 'magnezone',
    foeName: 'Magnezone',
    type: 'Electric',
    secondaryType: 'Steel',
    color: '#64748b',
    level: 20,
    maxHp: 144,
    moves: [
      { name: 'Iron Head', type: 'Steel', power: 35 },
      { name: 'Thunderbolt', type: 'Electric', power: 34 },
      { name: 'Rock Slide', type: 'Rock', power: 30 },
    ],
    moveIds: ['iron_head', 'thunderbolt', 'rock_slide'],
    rewardDesc: 'Old Amber Fossil',
    rematchMoney: 420,
    rematchBp: 4,
    canvasFloor: '4F',
  },
  {
    floor: 5,
    label: '5F Apex',
    speciesId: 'xurkitree',
    foeName: 'Boss Xurkitree',
    type: 'Electric',
    color: '#facc15',
    level: 24,
    maxHp: 182,
    moves: [
      { name: 'Thunderbolt', type: 'Electric', power: 40 },
      { name: 'Giga Drain', type: 'Grass', power: 34 },
      { name: 'Hyper Beam', type: 'Normal', power: 44 },
    ],
    moveIds: ['thunderbolt', 'giga_drain', 'hyper_beam'],
    rewardDesc: 'Stratos Badge + ₽1,200 + 20 BP',
    rematchMoney: 550,
    rematchBp: 8,
    canvasFloor: '5F',
  },
];

export interface OverclockGuardian {
  floor: number;
  wave: number;
  label: string;
  speciesId: string;
  foeName: string;
  type: PokeType;
  secondaryType?: PokeType;
  color: string;
  level: number;
  maxHp: number;
  moves: OverclockMoveSpec[];
  moveIds: string[];
  rewardDesc: string;
  rematchMoney: number;
  rematchBp: number;
  xpReward: number;
  canvasFloor: '5F';
}

const OVERCLOCK_ROSTER: Array<{
  speciesId: string;
  name: string;
  type: PokeType;
  secondaryType?: PokeType;
  color: string;
  moves: OverclockMoveSpec[];
  moveIds: string[];
}> = [
  {
    speciesId: 'rotom',
    name: 'Overclock Rotom',
    type: 'Electric',
    secondaryType: 'Ghost',
    color: '#f97316',
    moves: [
      { name: 'Shadow Ball', type: 'Ghost', power: 36 },
      { name: 'Thunderbolt', type: 'Electric', power: 38 },
      { name: 'Psychic', type: 'Psychic', power: 34 },
    ],
    moveIds: ['shadow_ball', 'thunderbolt', 'psychic'],
  },
  {
    speciesId: 'porygon2',
    name: 'Omega Porygon2',
    type: 'Normal',
    color: '#ec4899',
    moves: [
      { name: 'Psychic', type: 'Psychic', power: 40 },
      { name: 'Ice Beam', type: 'Ice', power: 36 },
      { name: 'Hyper Beam', type: 'Normal', power: 44 },
    ],
    moveIds: ['psychic', 'ice_beam', 'hyper_beam'],
  },
  {
    speciesId: 'magnezone',
    name: 'Magneton Prime',
    type: 'Electric',
    secondaryType: 'Steel',
    color: '#64748b',
    moves: [
      { name: 'Iron Head', type: 'Steel', power: 42 },
      { name: 'Thunderbolt', type: 'Electric', power: 40 },
      { name: 'Rock Slide', type: 'Rock', power: 36 },
    ],
    moveIds: ['iron_head', 'thunderbolt', 'rock_slide'],
  },
  {
    speciesId: 'lucario',
    name: 'Aura Security Lucario',
    type: 'Fighting',
    secondaryType: 'Steel',
    color: '#2563eb',
    moves: [
      { name: 'Aura Sphere', type: 'Fighting', power: 42 },
      { name: 'Metal Claw', type: 'Steel', power: 36 },
      { name: 'Quick Attack', type: 'Normal', power: 30 },
    ],
    moveIds: ['aura_sphere', 'metal_claw', 'quick_attack'],
  },
  {
    speciesId: 'charizard',
    name: 'Solar Guard Charizard',
    type: 'Fire',
    secondaryType: 'Flying',
    color: '#ea580c',
    moves: [
      { name: 'Flamethrower', type: 'Fire', power: 44 },
      { name: 'Air Slash', type: 'Flying', power: 38 },
      { name: 'Dragon Breath', type: 'Dragon', power: 38 },
    ],
    moveIds: ['flamethrower', 'air_slash', 'dragon_breath'],
  },
  {
    speciesId: 'xurkitree',
    name: 'Apex Xurkitree v2',
    type: 'Electric',
    color: '#facc15',
    moves: [
      { name: 'Thunderbolt', type: 'Electric', power: 46 },
      { name: 'Giga Drain', type: 'Grass', power: 38 },
      { name: 'Hyper Beam', type: 'Normal', power: 48 },
    ],
    moveIds: ['thunderbolt', 'giga_drain', 'hyper_beam'],
  },
  {
    speciesId: 'dialga',
    name: 'Chrono Proxy Dialga',
    type: 'Steel',
    secondaryType: 'Dragon',
    color: '#38bdf8',
    moves: [
      { name: 'Roar of Time', type: 'Dragon', power: 44 },
      { name: 'Iron Head', type: 'Steel', power: 44 },
      { name: 'Earthquake', type: 'Ground', power: 42 },
    ],
    moveIds: ['roar_of_time', 'iron_head', 'earthquake'],
  },
  {
    speciesId: 'zekrom',
    name: 'Volt Ideal Zekrom',
    type: 'Dragon',
    secondaryType: 'Electric',
    color: '#1e293b',
    moves: [
      { name: 'Bolt Strike', type: 'Electric', power: 46 },
      { name: 'Dragon Pulse', type: 'Dragon', power: 46 },
      { name: 'Hyper Beam', type: 'Normal', power: 50 },
    ],
    moveIds: ['bolt_strike', 'dragon_pulse', 'hyper_beam'],
  },
];

/** Builds a scaling 6F+ Overclock Simulation guardian for endless post-badge climbs. */
export function buildOverclockWaveGuardian(wave: number): OverclockGuardian {
  const safeWave = Math.max(1, Math.floor(wave));
  const proto = OVERCLOCK_ROSTER[(safeWave - 1) % OVERCLOCK_ROSTER.length];
  const rematchMoney = 350 + safeWave * 120;
  const rematchBp = 4 + Math.min(12, Math.floor(safeWave * 1.5));
  return {
    floor: 6,
    wave: safeWave,
    label: `6F+ Overclock W${safeWave}`,
    speciesId: proto.speciesId,
    foeName: `${proto.name} (W${safeWave})`,
    type: proto.type,
    ...(proto.secondaryType ? { secondaryType: proto.secondaryType } : {}),
    color: proto.color,
    level: 24 + safeWave * 2,
    maxHp: 188 + safeWave * 26,
    moves: proto.moves.map((m) => ({
      ...m,
      power: m.power > 0 ? m.power + Math.min(16, Math.floor(safeWave * 2)) : 0,
    })),
    moveIds: [...proto.moveIds],
    rewardDesc: `+₽${rematchMoney} + ${rematchBp} BP`,
    rematchMoney,
    rematchBp,
    xpReward: 190 + safeWave * 30,
    canvasFloor: '5F',
  };
}

/** Builds a full-screen EncounterModal RouteTrainer for 1F–5F Silph Spire elevator battles. */
export function buildSpireFloorTrainer(
  floorSpec: SpireFloorSpec,
  opts: { firstClear: boolean; alreadyHadExpShare: boolean; rotomForm: RotomFormId }
): RouteTrainer {
  const isApex = floorSpec.floor === 5;
  let rewardMoney = floorSpec.rematchMoney;
  let vaultRewardTag: string | undefined =
    floorSpec.rematchBp > 0 ? `+${floorSpec.rematchBp} BP` : undefined;

  if (opts.firstClear) {
    if (floorSpec.floor === 1) {
      rewardMoney = 0;
      vaultRewardTag = '1F Vault: +3x Ultra Ball';
    } else if (floorSpec.floor === 2) {
      rewardMoney = 0;
      vaultRewardTag = '2F Vault: +2x Hyper Potion';
    } else if (floorSpec.floor === 3) {
      if (opts.alreadyHadExpShare) {
        rewardMoney = 500;
        vaultRewardTag = '3F Vault: +1x Thunder Stone & +2x Ultra Ball';
      } else {
        rewardMoney = 0;
        vaultRewardTag = '3F Vault: Key Item Exp. Share';
      }
    } else if (floorSpec.floor === 4) {
      rewardMoney = 0;
      vaultRewardTag = '4F Vault: +1x Old Amber Fossil';
    } else if (floorSpec.floor === 5) {
      rewardMoney = 1200;
      vaultRewardTag = 'Cloud Stratos Badge + 20 BP + 6F+ Overclock';
    }
  }

  return {
    id: `${SPIRE_FLOOR_TRAINER_PREFIX}${floorSpec.floor}`,
    name: isApex ? 'Silph Apex AI' : 'Silph Guard Zeph',
    title: `Silph Spire · ${floorSpec.label}`,
    x: 0,
    y: 0,
    facing: 'down',
    sightRange: 0,
    npcSpriteId: isApex ? 'npc_char_24' : 'npc_char_34',
    shirtColor: isApex ? '#1e293b' : '#1d4ed8',
    hairColor: isApex ? '#facc15' : '#0f172a',
    capColor: isApex ? '#7e22ce' : '#2563eb',
    arenaTheme: isApex ? 'cosmic' : 'colosseum',
    rewardMoney,
    rewardXp: 75 + floorSpec.floor * 25,
    skipDefeatedMark: true,
    allowRetreat: true,
    rotomBonusTypes: getRotomBoostTypes(opts.rotomForm),
    vaultRewardTag,
    introLine: `Elevator reached ${floorSpec.label}! Guardian ${floorSpec.foeName} (Lv.${floorSpec.level}) protects the Vault!`,
    defeatLine: opts.firstClear
      ? `${floorSpec.label} security cleared! Vault unlocks: ${floorSpec.rewardDesc}!`
      : `${floorSpec.label} rematch conquered! Silph Spire telemetry upgraded!`,
    defeatHealLine: 'Your squad was escorted safely to 1F Lobby! Silph Med-Bay restored 100% Party HP!',
    retreatLine: `Retreated cleanly from ${floorSpec.label} to the Silph Elevator!`,
    team: [
      {
        critterId: floorSpec.speciesId,
        name: floorSpec.foeName,
        type: floorSpec.type,
        level: floorSpec.level,
        hp: floorSpec.maxHp,
        color: floorSpec.color,
        moves: [...floorSpec.moveIds],
      },
    ],
  };
}

/** Builds a full-screen EncounterModal RouteTrainer for 6F+ Overclock endless waves. */
export function buildSpireOverclockTrainer(
  wave: number,
  rotomForm: RotomFormId
): { trainer: RouteTrainer; guardian: OverclockGuardian } {
  const guardian = buildOverclockWaveGuardian(wave);
  const trainer: RouteTrainer = {
    id: `${SPIRE_OVERCLOCK_TRAINER_PREFIX}${guardian.wave}`,
    name: 'Guard Zeph · Overclock',
    title: `6F+ Overclock · Wave ${guardian.wave}`,
    x: 0,
    y: 0,
    facing: 'down',
    sightRange: 0,
    npcSpriteId: 'npc_char_34',
    shirtColor: '#4c1d95',
    hairColor: '#0f172a',
    capColor: '#7e22ce',
    arenaTheme: 'cosmic',
    rewardMoney: guardian.rematchMoney,
    rewardXp: guardian.xpReward,
    skipDefeatedMark: true,
    allowRetreat: true,
    rotomBonusTypes: getRotomBoostTypes(rotomForm),
    vaultRewardTag: `+${guardian.rematchBp} BP`,
    introLine: `OVERCLOCK WAVE ${guardian.wave} INITIALIZED! Face ${guardian.foeName} (Lv.${guardian.level})!`,
    defeatLine: `Wave ${guardian.wave} cleared! Claim +₽${guardian.rematchMoney} & +${guardian.rematchBp} BP!`,
    defeatHealLine: 'Overclock simulation halted safely! Silph Med-Bay restored 100% Party HP!',
    retreatLine: `Exited Overclock Wave ${guardian.wave} cleanly! All banked BP & Pokédollars are safe.`,
    team: [
      {
        critterId: guardian.speciesId,
        name: guardian.foeName,
        type: guardian.type,
        level: guardian.level,
        hp: guardian.maxHp,
        color: guardian.color,
        moves: [...guardian.moveIds],
      },
    ],
  };
  return { trainer, guardian };
}

function hashFnv1a(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic daily featured Swarm channel index for a given YYYY-MM-DD date. */
export function getDailyFeaturedSwarmIndex(dateStr: string, total: number): number {
  if (total <= 0) return 0;
  return hashFnv1a(`swarm_featured:${dateStr}`) % total;
}

/** Generates a deterministic 5-digit Pokémon Trainer ID ticket ('00000'..'99999'). */
export function computePokemonTrainerId(seed: string): string {
  const n = hashFnv1a(`pkm_tid:${seed}`) % 100000;
  return String(n).padStart(5, '0');
}

/** Deterministic 5-digit Goldenrod Lucky Number broadcast for a date. */
export function getDailyLuckyNumber(dateStr: string): string {
  const n = hashFnv1a(`lucky_draw:${dateStr}`) % 100000;
  return String(n).padStart(5, '0');
}

/** Counts consecutive matching digits starting from the right (least significant digit). */
export function countTrailingDigitMatches(ticketId: string, winningNumber: string): number {
  const a = String(ticketId).padStart(5, '0');
  const b = String(winningNumber).padStart(5, '0');
  let matched = 0;
  for (let i = 1; i <= Math.min(a.length, b.length); i++) {
    if (a[a.length - i] === b[b.length - i]) {
      matched += 1;
    } else {
      break;
    }
  }
  return matched;
}

export interface LuckyDrawEvaluation {
  winningNumber: string;
  matchedDigits: number;
  bestPokemonName: string;
  bestTicketId: string;
  tier: 'jackpot' | 'second' | 'third' | 'consolation';
  prizeLabel: string;
  money: number;
  bp: number;
  bagGrants: Array<{ key: BagItemKey; qty: number }>;
}

/** Evaluates Party + PC Box Trainer ID tickets against today's winning Lucky Number. */
export function evaluateLuckyNumberDraw(
  roster: Array<{ id?: string; speciesId: string; name: string; nickname?: string }>,
  winningNumber: string
): LuckyDrawEvaluation {
  const cleanWin = String(winningNumber).padStart(5, '0');
  const tickets =
    roster.length > 0
      ? roster.map((p, idx) => ({
          name: p.nickname || p.name,
          tid: computePokemonTrainerId(p.id || `${p.speciesId}:${p.name}:${idx}`),
        }))
      : [{ name: 'Trainer Card', tid: '00725' }];

  let best = tickets[0];
  let bestMatches = countTrailingDigitMatches(best.tid, cleanWin);

  for (let i = 1; i < tickets.length; i++) {
    const m = countTrailingDigitMatches(tickets[i].tid, cleanWin);
    if (m > bestMatches) {
      bestMatches = m;
      best = tickets[i];
    }
  }

  if (bestMatches >= 3) {
    return {
      winningNumber: cleanWin,
      matchedDigits: bestMatches,
      bestPokemonName: best.name,
      bestTicketId: best.tid,
      tier: 'jackpot',
      prizeLabel: '1× Dawn Stone + 5 BP + ₽800',
      money: 800,
      bp: 5,
      bagGrants: [{ key: 'dawn_stone', qty: 1 }],
    };
  }
  if (bestMatches === 2) {
    return {
      winningNumber: cleanWin,
      matchedDigits: 2,
      bestPokemonName: best.name,
      bestTicketId: best.tid,
      tier: 'second',
      prizeLabel: '1× Heart Scale + 2× Ultra Ball + ₽400',
      money: 400,
      bp: 0,
      bagGrants: [
        { key: 'heart_scale', qty: 1 },
        { key: 'ultraball', qty: 2 },
      ],
    };
  }
  if (bestMatches === 1) {
    return {
      winningNumber: cleanWin,
      matchedDigits: 1,
      bestPokemonName: best.name,
      bestTicketId: best.tid,
      tier: 'third',
      prizeLabel: '1× Ultra Ball + ₽200',
      money: 200,
      bp: 0,
      bagGrants: [{ key: 'ultraball', qty: 1 }],
    };
  }
  return {
    winningNumber: cleanWin,
    matchedDigits: 0,
    bestPokemonName: best.name,
    bestTicketId: best.tid,
    tier: 'consolation',
    prizeLabel: '1× Fresh Water + ₽100',
    money: 100,
    bp: 0,
    bagGrants: [{ key: 'fresh_water', qty: 1 }],
  };
}

const ROTOM_FORM_KEY = 'poketower_rotom_form_v1';
const SWARM_BOUNTY_KEY = 'poketower_swarm_bounty_v1';
const LUCKY_DRAW_KEY = 'poketower_lucky_draw_v1';

export function loadRotomForm(): RotomFormId {
  if (typeof window === 'undefined') return 'base';
  try {
    const raw = window.localStorage.getItem(ROTOM_FORM_KEY) as RotomFormId | null;
    if (raw && ROTOM_FORMS.some((f) => f.id === raw)) return raw;
  } catch {
    /* ignore */
  }
  return 'base';
}

export function saveRotomForm(formId: RotomFormId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ROTOM_FORM_KEY, formId);
  } catch {
    /* ignore */
  }
}

export function isDailySwarmBountyClaimed(dateStr: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(`${SWARM_BOUNTY_KEY}:${dateStr}`) === '1';
  } catch {
    return false;
  }
}

export function markDailySwarmBountyClaimed(dateStr: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${SWARM_BOUNTY_KEY}:${dateStr}`, '1');
  } catch {
    /* ignore */
  }
}

export function loadDailyLuckyDrawResult(dateStr: string): LuckyDrawEvaluation | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${LUCKY_DRAW_KEY}:${dateStr}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LuckyDrawEvaluation;
    return parsed && parsed.winningNumber ? parsed : null;
  } catch {
    return null;
  }
}

export function saveDailyLuckyDrawResult(dateStr: string, result: LuckyDrawEvaluation): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${LUCKY_DRAW_KEY}:${dateStr}`, JSON.stringify(result));
  } catch {
    /* ignore */
  }
}

export type LoungeSkyView = 'sunset' | 'night' | 'aurora' | 'day';

export const LOUNGE_SKY_VIEWS: Array<{ id: LoungeSkyView; label: string; desc: string }> = [
  { id: 'sunset', label: 'SUNSET', desc: 'Golden-cobalt twilight skyline above Town' },
  { id: 'night', label: 'NIGHT', desc: 'Starlit midnight penthouse view with crescent moon' },
  { id: 'aurora', label: 'AURORA', desc: 'Emerald-cyan stratosphere aurora ribbons' },
  { id: 'day', label: 'DAY', desc: 'Crisp Hoenn azure clouds above Silph Spire' },
];

export interface LoungeStats {
  brewsServed: number;
  telescopeScans: number;
  sofaRests: number;
  eonWins: number;
  eonLosses: number;
  vipGiftsClaimed: number;
}

export interface LoungeVipRankInfo {
  title: string;
  score: number;
  nextTitle: string | null;
  nextThreshold: number | null;
  perkSummary: string;
}

const DEFAULT_LOUNGE_STATS: LoungeStats = {
  brewsServed: 0,
  telescopeScans: 0,
  sofaRests: 0,
  eonWins: 0,
  eonLosses: 0,
  vipGiftsClaimed: 0,
};

const LOUNGE_STATS_KEY = 'poketower_lounge_stats_v1';
const LOUNGE_SCOPE_AT_KEY = 'poketower_lounge_scope_at';
const LOUNGE_SOFA_AT_KEY = 'poketower_lounge_sofa_at';
const LOUNGE_VIP_GIFT_KEY = 'poketower_lounge_vip_gift';
const LOUNGE_SKY_VIEW_KEY = 'poketower_lounge_sky_view_v1';

export const TELESCOPE_SCAN_COOLDOWN_MS = 60_000;
export const SOFA_REST_COOLDOWN_MS = 45_000;
export const EON_LOUNGE_TRAINER_ID = 'trainer_latios_eon_lounge';
export const EON_LOUNGE_BP_REWARD = 12;

export function getLoungeVipRank(
  stats: LoungeStats,
  floorsCleared: number,
  hasStratosBadge: boolean,
  overclockBest: number
): LoungeVipRankInfo {
  const score =
    Math.max(0, floorsCleared) * 4 +
    (hasStratosBadge ? 8 : 0) +
    Math.min(10, Math.max(0, overclockBest) * 2) +
    stats.brewsServed +
    stats.telescopeScans * 2 +
    stats.sofaRests +
    stats.eonWins * 4 +
    stats.vipGiftsClaimed * 2;

  if (score >= 32) {
    return {
      title: 'EON PENTHOUSE VIP',
      score,
      nextTitle: null,
      nextThreshold: null,
      perkSummary: 'All Penthouse Suites · Full Eon Sparring & Heart Scale Gift Unlocked',
    };
  }
  if (score >= 18) {
    return {
      title: 'STRATOS EXECUTIVE',
      score,
      nextTitle: 'EON PENTHOUSE VIP',
      nextThreshold: 32,
      perkSummary: 'Executive Observatory, Barista Priority & Eon 2v2 Sanctuary',
    };
  }
  if (score >= 8) {
    return {
      title: 'SILPH ASSOCIATE',
      score,
      nextTitle: 'STRATOS EXECUTIVE',
      nextThreshold: 18,
      perkSummary: 'Barista Speed Brews, VIP Sofa Rest & Telescope Sky Capsules',
    };
  }
  return {
    title: 'SKY GUEST',
    score,
    nextTitle: 'SILPH ASSOCIATE',
    nextThreshold: 8,
    perkSummary: 'Welcome Pass · Enjoy Lounge Brews, Sky Telescope & Daily VIP Gift',
  };
}

/** Builds a scaling full-screen 2v2 Eon Sky Sparring battle vs Latias & Latios. */
export function buildLatiosEonSparTrainer(baseLevel: number, bonusHeartScale = false): RouteTrainer {
  const lv = Math.max(10, Math.floor(baseLevel || 10));
  return {
    id: EON_LOUNGE_TRAINER_ID,
    name: 'Eon Guardian Latios',
    title: '6F Sky Lounge · Eon 2v2',
    x: 11,
    y: 4,
    facing: 'down',
    sightRange: 0,
    npcSpriteId: 'npc_char_24',
    hairColor: '#1d4ed8',
    shirtColor: '#f8fafc',
    capColor: '#0284c7',
    arenaTheme: 'cosmic',
    rewardMoney: 900,
    rewardXp: 180,
    rewardBond: 15,
    bonusHeartScale,
    skipDefeatedMark: true,
    introLine: `The stratosphere winds rise! Face Latias (Lv.${lv}) & Latios (Lv.${lv + 1}) above the clouds!`,
    defeatLine: 'Magnificent Dragon-Psychic harmony! The Soul Dew resonates with your Party!',
    defeatHealLine: 'Latios & Barista Vera restored your entire Party with Sky Berry Matcha!',
    team: [
      {
        critterId: 'latias',
        name: 'Latias',
        type: 'Dragon',
        level: lv,
        hp: 50 + lv * 5,
        color: '#ec4899',
      },
      {
        critterId: 'latios',
        name: 'Latios',
        type: 'Dragon',
        level: lv + 1,
        hp: 56 + lv * 5,
        color: '#38bdf8',
      },
    ],
  };
}

export function evaluateLeadRotomSynergy(
  formId: RotomFormId,
  moveIds: string[],
  movesDb: Record<string, { name: string; type: string; power: number }>
): { matchedCount: number; totalAttackMoves: number; matchedNames: string[] } {
  const matchedNames: string[] = [];
  let totalAttackMoves = 0;
  for (const id of moveIds.slice(0, 4)) {
    const mv = movesDb[id];
    if (!mv || mv.power <= 0) continue;
    totalAttackMoves++;
    if (getRotomDamageBonus(formId, mv.type) > 1) {
      matchedNames.push(mv.name);
    }
  }
  return {
    matchedCount: matchedNames.length,
    totalAttackMoves,
    matchedNames,
  };
}

export interface TelescopeDiscovery {
  label: string;
  desc: string;
  money: number;
  bagGrants: Array<{ key: BagItemKey; qty: number }>;
}

const TELESCOPE_CAPSULE_TABLE: TelescopeDiscovery[] = [
  {
    label: '1× Ultra Ball',
    desc: 'Spotted a drift-pod Supply Capsule gliding above Mt. Coronet!',
    money: 0,
    bagGrants: [{ key: 'ultraball', qty: 1 }],
  },
  {
    label: '1× Quick Ball',
    desc: 'Intercepted a high-altitude Express Relay Capsule over Route 201!',
    money: 0,
    bagGrants: [{ key: 'quickball', qty: 1 }],
  },
  {
    label: '1× Sitrus Berry',
    desc: 'Tracked an airborne Tropius care crate above Berry Garden!',
    money: 0,
    bagGrants: [{ key: 'sitrus_berry', qty: 1 }],
  },
  {
    label: '1× Lemonade',
    desc: 'Relayed a chilled Goldenrod Department air-drop onto the terrace!',
    money: 0,
    bagGrants: [{ key: 'lemonade', qty: 1 }],
  },
  {
    label: '+₽180 Sky Bounty',
    desc: 'Logged clear stratosphere telemetry for the Silph Weather Bureau!',
    money: 180,
    bagGrants: [],
  },
];

export function rollTelescopeSkyCapsule(seed: number): TelescopeDiscovery {
  const safeIdx = Math.abs(Math.floor(seed)) % TELESCOPE_CAPSULE_TABLE.length;
  return TELESCOPE_CAPSULE_TABLE[safeIdx];
}

export function getDailyVipGiftSpec(
  hasStratosBadge: boolean
): { label: string; money: number; bagGrants: Array<{ key: BagItemKey; qty: number }> } {
  if (hasStratosBadge) {
    return {
      label: '1× Luxury Ball + 1× Lemonade + 1× Heart Scale + ₽250',
      money: 250,
      bagGrants: [
        { key: 'luxuryball', qty: 1 },
        { key: 'lemonade', qty: 1 },
        { key: 'heart_scale', qty: 1 },
      ],
    };
  }
  return {
    label: '1× Luxury Ball + 1× Lemonade + ₽250',
    money: 250,
    bagGrants: [
      { key: 'luxuryball', qty: 1 },
      { key: 'lemonade', qty: 1 },
    ],
  };
}

export function loadLoungeStats(): LoungeStats {
  if (typeof window === 'undefined') return { ...DEFAULT_LOUNGE_STATS };
  try {
    const raw = window.localStorage.getItem(LOUNGE_STATS_KEY);
    if (!raw) return { ...DEFAULT_LOUNGE_STATS };
    return { ...DEFAULT_LOUNGE_STATS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_LOUNGE_STATS };
  }
}

export function recordLoungeStat(
  patch: Partial<LoungeStats> | ((prev: LoungeStats) => Partial<LoungeStats>)
): LoungeStats {
  const prev = loadLoungeStats();
  const delta = typeof patch === 'function' ? patch(prev) : patch;
  const next: LoungeStats = { ...prev, ...delta };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LOUNGE_STATS_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new CustomEvent('tower:lounge-stats-updated', { detail: next }));
  }
  return next;
}

export function getTelescopeScanCooldownRemainingMs(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const last = Number(window.localStorage.getItem(LOUNGE_SCOPE_AT_KEY) || '0');
    if (!Number.isFinite(last) || last <= 0) return 0;
    return Math.max(0, last + TELESCOPE_SCAN_COOLDOWN_MS - Date.now());
  } catch {
    return 0;
  }
}

export function markTelescopeScanNow(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOUNGE_SCOPE_AT_KEY, String(Date.now()));
  } catch {
    /* ignore */
  }
}

export function getSofaRestCooldownRemainingMs(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const last = Number(window.localStorage.getItem(LOUNGE_SOFA_AT_KEY) || '0');
    if (!Number.isFinite(last) || last <= 0) return 0;
    return Math.max(0, last + SOFA_REST_COOLDOWN_MS - Date.now());
  } catch {
    return 0;
  }
}

export function markSofaRestNow(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOUNGE_SOFA_AT_KEY, String(Date.now()));
  } catch {
    /* ignore */
  }
}

export function isDailyVipGiftClaimed(dateStr: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(`${LOUNGE_VIP_GIFT_KEY}:${dateStr}`) === '1';
  } catch {
    return false;
  }
}

export function markDailyVipGiftClaimed(dateStr: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${LOUNGE_VIP_GIFT_KEY}:${dateStr}`, '1');
  } catch {
    /* ignore */
  }
}

export function loadLoungeSkyView(): LoungeSkyView {
  if (typeof window === 'undefined') return 'sunset';
  try {
    const raw = window.localStorage.getItem(LOUNGE_SKY_VIEW_KEY) as LoungeSkyView | null;
    if (raw && LOUNGE_SKY_VIEWS.some((v) => v.id === raw)) return raw;
  } catch {
    /* ignore */
  }
  return 'sunset';
}

export function saveLoungeSkyView(mode: LoungeSkyView): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOUNGE_SKY_VIEW_KEY, mode);
  } catch {
    /* ignore */
  }
}

export const TOWN_AUTOWALK_STORAGE_KEY = 'town:autowalk';

export interface SwarmHuntDestination {
  zoneId: string;
  x: number;
  y: number;
  label: string;
  defaultSpecies: string;
}

export const SWARM_HUNT_DESTINATIONS: Record<string, SwarmHuntDestination> = {
  'route-201': {
    zoneId: 'route-201',
    x: 33,
    y: 66,
    label: 'Route 201 (South Wilds)',
    defaultSpecies: 'pikachu',
  },
  'mirror-lake': {
    zoneId: 'mirror-lake',
    x: 76,
    y: 49,
    label: 'Mirror Lake & Sakura Isle',
    defaultSpecies: 'dratini',
  },
  'mt-coronet': {
    zoneId: 'mt-coronet',
    x: 70,
    y: 38,
    label: 'Mt. Coronet Highlands',
    defaultSpecies: 'gible',
  },
  'starlight-glade': {
    zoneId: 'starlight-glade',
    x: 15,
    y: 94,
    label: 'Starlight Ember Glade',
    defaultSpecies: 'charmeleon',
  },
  'ilex-twinleaf': {
    zoneId: 'ilex-twinleaf',
    x: 63,
    y: 85,
    label: 'Sacred Ilex & Twinleaf',
    defaultSpecies: 'eevee',
  },
  'newmoon-lagoon': {
    zoneId: 'newmoon-lagoon',
    x: 12,
    y: 66,
    label: 'Newmoon Crescent Lagoon',
    defaultSpecies: 'riolu',
  },
};

export function getSwarmHuntDestination(zoneId?: string | null): SwarmHuntDestination {
  if (zoneId && SWARM_HUNT_DESTINATIONS[zoneId]) {
    return SWARM_HUNT_DESTINATIONS[zoneId];
  }
  return SWARM_HUNT_DESTINATIONS['route-201'];
}

export interface TownAutoWalkRequest {
  x: number;
  y: number;
  zoneId: string;
  label: string;
  species?: string;
}

/** Queues an overworld auto-walk destination to run immediately after returning to Town Square. */
export function queueTownAutoWalk(req: TownAutoWalkRequest, exitRespawn?: string): void {
  if (typeof sessionStorage === 'undefined') return;
  try {
    if (exitRespawn) {
      sessionStorage.setItem('town:respawn', exitRespawn);
    }
    sessionStorage.setItem(TOWN_AUTOWALK_STORAGE_KEY, JSON.stringify(req));
  } catch {
    /* ignore */
  }
}

/** Consumes and validates any queued Town Square auto-walk destination. */
export function consumeTownAutoWalk(): TownAutoWalkRequest | null {
  if (typeof sessionStorage === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(TOWN_AUTOWALK_STORAGE_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(TOWN_AUTOWALK_STORAGE_KEY);
    const parsed = JSON.parse(raw) as Partial<TownAutoWalkRequest>;
    if (
      !parsed ||
      typeof parsed.x !== 'number' ||
      typeof parsed.y !== 'number' ||
      !Number.isFinite(parsed.x) ||
      !Number.isFinite(parsed.y)
    ) {
      return null;
    }
    return {
      x: Math.floor(parsed.x),
      y: Math.floor(parsed.y),
      zoneId: typeof parsed.zoneId === 'string' ? parsed.zoneId : 'route-201',
      label: typeof parsed.label === 'string' && parsed.label ? parsed.label : 'Wild Tall Grass',
      ...(typeof parsed.species === 'string' && parsed.species ? { species: parsed.species } : {}),
    };
  } catch {
    return null;
  }
}
