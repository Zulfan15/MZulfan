import { getTypeMultiplier, type PokeType } from './pokemonRpgData';
import { calculatePokemonBattleDamage } from './battleEngine';
import type { BagItemKey } from './store';

export type ArenaTab = 'battle' | 'raids' | 'armory' | 'shop' | 'victors';
export type ArenaMode = 'league' | 'tower' | 'boss';
export type ArenaTerrainId = 'standard' | 'sun' | 'rain' | 'psychic';
export type ArenaRelicId =
  | 'leftovers'
  | 'choice_band'
  | 'focus_sash'
  | 'expert_belt'
  | 'scope_lens'
  | 'shell_bell';

export interface FoeMoveSpec {
  name: string;
  type: PokeType;
  power: number;
  vfxMoveId?: string;
}

export interface ArenaFoe {
  id: string;
  speciesId: string;
  name: string;
  type: PokeType;
  secondaryType?: PokeType;
  color: string;
  level: number;
  maxHp: number;
  moves: FoeMoveSpec[];
  bpReward?: number;
  moneyReward?: number;
  xpReward?: number;
  bonusHeartScale?: boolean;
  weakHint?: string;
  requiresUnlock?: boolean;
}

export const ARENA_LEAGUE_ROSTER: ArenaFoe[] = [
  {
    id: 'league-tyranitar',
    speciesId: 'tyranitar',
    name: 'Gladiator Tyranitar',
    type: 'Rock',
    secondaryType: 'Dark',
    color: '#4d7c0f',
    level: 17,
    maxHp: 122,
    moves: [
      { name: 'Rock Slide', type: 'Rock', power: 24, vfxMoveId: 'rock_slide' },
      { name: 'Crunch', type: 'Dark', power: 22, vfxMoveId: 'crunch' },
    ],
    weakHint: '4× Fighting · 2× Water / Grass / Ground / Bug / Steel / Fairy (Immune to Psychic)',
  },
  {
    id: 'league-garchomp',
    speciesId: 'garchomp',
    name: 'Mach Garchomp',
    type: 'Dragon',
    secondaryType: 'Ground',
    color: '#2563eb',
    level: 21,
    maxHp: 148,
    moves: [
      { name: 'Dragon Pulse', type: 'Dragon', power: 27, vfxMoveId: 'dragon_pulse' },
      { name: 'Earthquake', type: 'Ground', power: 28, vfxMoveId: 'earthquake' },
    ],
    weakHint: '4× Ice · 2× Dragon / Fairy (Immune to Electric)',
  },
  {
    id: 'league-mewtwo',
    speciesId: 'mewtwo',
    name: 'Champion Mewtwo',
    type: 'Psychic',
    color: '#9333ea',
    level: 25,
    maxHp: 185,
    moves: [
      { name: 'Psystrike', type: 'Psychic', power: 31, vfxMoveId: 'psystrike' },
      { name: 'Aura Sphere', type: 'Fighting', power: 26, vfxMoveId: 'aura_sphere' },
    ],
    weakHint: '2× Bug / Ghost / Dark',
  },
];

export const ARENA_TOWER_POOL: Array<Omit<ArenaFoe, 'id' | 'level' | 'maxHp'>> = [
  {
    speciesId: 'salamence',
    name: 'Ace Salamence',
    type: 'Dragon',
    secondaryType: 'Flying',
    color: '#dc2626',
    moves: [
      { name: 'Dragon Breath', type: 'Dragon', power: 25, vfxMoveId: 'dragon_breath' },
      { name: 'Flamethrower', type: 'Fire', power: 24, vfxMoveId: 'flamethrower' },
    ],
  },
  {
    speciesId: 'archaludon',
    name: 'Aegis Archaludon',
    type: 'Steel',
    secondaryType: 'Dragon',
    color: '#475569',
    moves: [
      { name: 'Iron Head', type: 'Steel', power: 26, vfxMoveId: 'iron_head' },
      { name: 'Dragon Pulse', type: 'Dragon', power: 24, vfxMoveId: 'dragon_pulse' },
    ],
  },
  {
    speciesId: 'kyurem',
    name: 'Frost Kyurem',
    type: 'Dragon',
    secondaryType: 'Ice',
    color: '#38bdf8',
    moves: [
      { name: 'Ice Beam', type: 'Ice', power: 26, vfxMoveId: 'ice_beam' },
      { name: 'Dragon Pulse', type: 'Dragon', power: 25, vfxMoveId: 'dragon_pulse' },
    ],
  },
  {
    speciesId: 'darkrai',
    name: 'Shadow Darkrai',
    type: 'Dark',
    color: '#334155',
    moves: [
      { name: 'Shadow Ball', type: 'Ghost', power: 27, vfxMoveId: 'shadow_ball' },
      { name: 'Psychic', type: 'Psychic', power: 24, vfxMoveId: 'psychic' },
    ],
  },
  {
    speciesId: 'zekrom',
    name: 'Storm Zekrom',
    type: 'Dragon',
    secondaryType: 'Electric',
    color: '#eab308',
    moves: [
      { name: 'Thunderbolt', type: 'Electric', power: 27, vfxMoveId: 'thunderbolt' },
      { name: 'Dragon Claw', type: 'Dragon', power: 25, vfxMoveId: 'dragon_pulse' },
    ],
  },
];

export function spawnArenaTowerFoe(streakNum: number): ArenaFoe {
  const tpl = ARENA_TOWER_POOL[streakNum % ARENA_TOWER_POOL.length];
  const lv = 14 + streakNum * 3;
  return {
    id: `tower-${streakNum}-${tpl.speciesId}`,
    speciesId: tpl.speciesId,
    name: tpl.name,
    type: tpl.type,
    ...(tpl.secondaryType ? { secondaryType: tpl.secondaryType } : {}),
    color: tpl.color,
    level: lv,
    maxHp: 88 + lv * 5,
    moves: tpl.moves,
  };
}

export const ARENA_BOSS_POOL: ArenaFoe[] = [
  {
    id: 'groudon',
    speciesId: 'groudon',
    name: 'Primal Groudon',
    type: 'Ground',
    secondaryType: 'Fire',
    color: '#dc2626',
    level: 28,
    maxHp: 215,
    moves: [
      { name: 'Precipice Blades', type: 'Ground', power: 33, vfxMoveId: 'precipice_blades' },
      { name: 'Solar Flamethrower', type: 'Fire', power: 30, vfxMoveId: 'flamethrower' },
    ],
    bpReward: 30,
    moneyReward: 1200,
    xpReward: 240,
    weakHint: '4× Water · 2× Ground (Immune to Electric 0×)',
  },
  {
    id: 'kyogre',
    speciesId: 'kyogre',
    name: 'Primal Kyogre',
    type: 'Water',
    color: '#0284c7',
    level: 30,
    maxHp: 235,
    moves: [
      { name: 'Origin Pulse', type: 'Water', power: 34, vfxMoveId: 'origin_pulse' },
      { name: 'Thunder', type: 'Electric', power: 29, vfxMoveId: 'thunderbolt' },
    ],
    bpReward: 34,
    moneyReward: 1350,
    xpReward: 260,
    weakHint: '2× Grass / Electric',
  },
  {
    id: 'darkrai',
    speciesId: 'darkrai',
    name: 'Nightmare Darkrai',
    type: 'Dark',
    color: '#334155',
    level: 32,
    maxHp: 245,
    moves: [
      { name: 'Dark Void Pulse', type: 'Dark', power: 34, vfxMoveId: 'dark_void' },
      { name: 'Dream Eater', type: 'Psychic', power: 29, vfxMoveId: 'psychic' },
    ],
    bpReward: 36,
    moneyReward: 1450,
    xpReward: 280,
    weakHint: '2× Fighting / Bug / Fairy (Immune to Psychic 0×)',
  },
  {
    id: 'rayquaza',
    speciesId: 'rayquaza',
    name: 'Sky Rayquaza',
    type: 'Dragon',
    secondaryType: 'Flying',
    color: '#16a34a',
    level: 34,
    maxHp: 265,
    moves: [
      { name: 'Dragon Ascent', type: 'Flying', power: 36, vfxMoveId: 'dragon_ascent' },
      { name: 'Hyper Beam', type: 'Normal', power: 34, vfxMoveId: 'hyper_beam' },
    ],
    bpReward: 42,
    moneyReward: 1600,
    xpReward: 310,
    weakHint: '4× Ice · 2× Rock / Dragon / Fairy (Immune to Ground 0×)',
  },
  {
    id: 'giratina',
    speciesId: 'giratina',
    name: 'Origin Giratina',
    type: 'Ghost',
    secondaryType: 'Dragon',
    color: '#7c2d12',
    level: 37,
    maxHp: 290,
    moves: [
      { name: 'Shadow Force', type: 'Ghost', power: 38, vfxMoveId: 'shadow_force' },
      { name: 'Dragon Pulse', type: 'Dragon', power: 33, vfxMoveId: 'dragon_pulse' },
    ],
    bpReward: 48,
    moneyReward: 1850,
    xpReward: 350,
    weakHint: '2× Ice / Ghost / Dragon / Dark / Fairy (Immune to Normal & Fighting 0×)',
  },
  {
    id: 'arceus',
    speciesId: 'arceus',
    name: 'Apex Arceus',
    type: 'Psychic',
    color: '#eab308',
    level: 42,
    maxHp: 340,
    moves: [
      { name: 'Cosmic Judgment', type: 'Psychic', power: 40, vfxMoveId: 'judgment' },
      { name: 'Origin Hyper Beam', type: 'Normal', power: 38, vfxMoveId: 'hyper_beam' },
    ],
    bpReward: 60,
    moneyReward: 2400,
    xpReward: 440,
    bonusHeartScale: true,
    weakHint: 'Unlocked with Tactical Badge or 3 Boss Seals · 2× Bug / Ghost / Dark',
    requiresUnlock: true,
  },
];

export function isApexArceusUnlocked(
  hasTacticalBadge: boolean,
  defeatedBossIds: string[]
): boolean {
  if (hasTacticalBadge) return true;
  const guardianIds = ['groudon', 'kyogre', 'darkrai', 'rayquaza', 'giratina'];
  const slainGuardians = guardianIds.filter((id) => defeatedBossIds.includes(id)).length;
  return slainGuardians >= 3;
}

export interface ArenaTerrainSpec {
  id: ArenaTerrainId;
  name: string;
  badge: string;
  accent: string;
  desc: string;
}

export const ARENA_TERRAINS: Record<ArenaTerrainId, ArenaTerrainSpec> = {
  standard: {
    id: 'standard',
    name: 'Gladiator Sand',
    badge: 'NEUTRAL 1.0×',
    accent: '#d97706',
    desc: 'Balanced travertine pit — pure STAB, EV Runes & held Relic tactics.',
  },
  sun: {
    id: 'sun',
    name: 'Scorching Sun',
    badge: '+25% FIRE/GRASS',
    accent: '#ef4444',
    desc: 'Blazing arena sun: Fire & Grass deal 1.25× damage; Water moves deal 0.80×.',
  },
  rain: {
    id: 'rain',
    name: 'Monsoon Tempest',
    badge: '+25% WATER/ELEC',
    accent: '#0284c7',
    desc: 'Storm clouds over the pit: Water & Electric deal 1.25× damage; Fire deals 0.80×.',
  },
  psychic: {
    id: 'psychic',
    name: 'Astral Terrain',
    badge: '+25% PSY/FAIRY/GHOST',
    accent: '#9333ea',
    desc: 'Mystic runes surge: Psychic, Fairy & Ghost deal 1.25× damage + 10% Overdrive charge!',
  },
};

export function getTerrainTypeModifier(moveType: string, terrain: ArenaTerrainId): number {
  const t = (moveType || '').toLowerCase();
  if (terrain === 'sun') {
    if (t === 'fire' || t === 'grass') return 1.25;
    if (t === 'water') return 0.8;
  } else if (terrain === 'rain') {
    if (t === 'water' || t === 'electric') return 1.25;
    if (t === 'fire') return 0.8;
  } else if (terrain === 'psychic') {
    if (t === 'psychic' || t === 'fairy' || t === 'ghost') return 1.25;
  }
  return 1.0;
}

export interface ArenaRelicSpec {
  id: ArenaRelicId;
  name: string;
  costBp: number;
  iconKey: string;
  badge: string;
  desc: string;
}

export const ARENA_RELICS: ArenaRelicSpec[] = [
  {
    id: 'leftovers',
    name: 'Leftovers Crown',
    costBp: 25,
    iconKey: 'relic_leftovers',
    badge: '+8% HP / TURN',
    desc: 'Restores 8% of your Lead Pokémon’s Max HP at the end of each turn.',
  },
  {
    id: 'choice_band',
    name: 'Frontier Choice Band',
    costBp: 30,
    iconKey: 'relic_choice_band',
    badge: '×1.24 ATK POWER',
    desc: 'Empower all offensive moves by +24% damage in League, Tower & Raid battles.',
  },
  {
    id: 'focus_sash',
    name: 'Arena Focus Sash',
    costBp: 30,
    iconKey: 'relic_focus_sash',
    badge: 'ENDURE 1 LETHAL',
    desc: 'Once per bout, endure a fatal blow from >=50% HP leaving 1 HP standing!',
  },
  {
    id: 'expert_belt',
    name: 'Tactician Expert Belt',
    costBp: 35,
    iconKey: 'relic_expert_belt',
    badge: '×1.25 SUPER EFF',
    desc: 'Amplifies Super Effective strikes by an extra +25% bonus damage.',
  },
  {
    id: 'scope_lens',
    name: 'Eagle Scope Lens',
    costBp: 35,
    iconKey: 'relic_scope_lens',
    badge: '+18% CRIT · ×1.65',
    desc: 'Adds +18% Critical Hit rate and upgrades Critical multiplier from 1.45× to 1.65×.',
  },
  {
    id: 'shell_bell',
    name: 'Sacred Shell Bell',
    costBp: 40,
    iconKey: 'relic_shell_bell',
    badge: '18% LIFESTEAL',
    desc: 'Leeches 18% of all offensive damage dealt back as Lead Pokémon HP.',
  },
];

export function getArenaRelic(id: string | null): ArenaRelicSpec | null {
  if (!id) return null;
  return ARENA_RELICS.find((r) => r.id === id) || null;
}

export function computePlayerAttackDamage(params: {
  movePower: number;
  moveType: string;
  attackerLevel: number;
  attackerType: string;
  attackerSecondaryType?: string | null;
  defenderType: string;
  defenderSecondaryType?: string | null;
  evAtk: number;
  evCrit: number;
  terrain: ArenaTerrainId;
  relicId: ArenaRelicId | null;
  focusBoost: number;
  isOverdrive: boolean;
  rngRoll?: number;
  critRoll?: number;
}): {
  dmg: number;
  mult: number;
  stab: number;
  terrainMult: number;
  isCrit: boolean;
  isImmune: boolean;
  shellBellHeal: number;
  overdriveGain: number;
} {
  const preMult = getTypeMultiplier(params.moveType, params.defenderType, params.defenderSecondaryType);
  const terrainMult = getTerrainTypeModifier(params.moveType, params.terrain);

  let relicMult = 1;
  if (params.relicId === 'choice_band') relicMult = 1.24;
  else if (params.relicId === 'expert_belt' && preMult >= 1.5) relicMult = 1.25;

  const focusMult = 1 + Math.max(0, Math.min(0.5, params.focusBoost || 0));
  const res = calculatePokemonBattleDamage({
    movePower: params.movePower,
    moveType: params.moveType,
    attackerLevel: params.attackerLevel,
    attackerType: params.attackerType,
    attackerSecondaryType: params.attackerSecondaryType,
    defenderType: params.defenderType,
    defenderSecondaryType: params.defenderSecondaryType,
    evAtk: params.evAtk,
    evCrit: params.evCrit,
    atkBoost: focusMult,
    weatherOrTerrainMult: terrainMult,
    relicBonusMult: relicMult,
    isOverdrive: params.isOverdrive,
    stabMult: 1.25,
    critBonusChance: params.relicId === 'scope_lens' ? 0.18 : 0,
    critDamageMult: params.relicId === 'scope_lens' ? 1.65 : 1.5,
    powerWeight: 0.58,
    levelWeight: 1.65,
    minDamageFloor: 8,
    rngRoll: params.rngRoll,
    critRoll: params.critRoll,
  });

  if (res.isImmune) {
    return {
      dmg: 0,
      mult: 0,
      stab: res.stabMultiplier,
      terrainMult,
      isCrit: false,
      isImmune: true,
      shellBellHeal: 0,
      overdriveGain: params.isOverdrive ? 0 : 12,
    };
  }

  const shellBellHeal = params.relicId === 'shell_bell' ? Math.max(6, Math.round(res.damage * 0.18)) : 0;
  const overdriveGain = params.isOverdrive
    ? 0
    : Math.min(45, (res.typeMultiplier >= 1.5 ? 30 : 22) + (params.terrain === 'psychic' ? 10 : 0) + (res.isCrit ? 6 : 0));

  return {
    dmg: res.damage,
    mult: res.typeMultiplier,
    stab: res.stabMultiplier,
    terrainMult,
    isCrit: res.isCrit,
    isImmune: false,
    shellBellHeal,
    overdriveGain,
  };
}

export function computeFoeAttackDamage(params: {
  movePower: number;
  moveType: string;
  foeLevel: number;
  foeType: string;
  foeSecondaryType?: string | null;
  defenderType: string;
  defenderSecondaryType?: string | null;
  foeEnraged: boolean;
  terrain: ArenaTerrainId;
  playerGuarding: boolean;
  rngRoll?: number;
}): { dmg: number; mult: number; terrainMult: number; isImmune: boolean } {
  const terrainMult = getTerrainTypeModifier(params.moveType, params.terrain);
  const res = calculatePokemonBattleDamage({
    movePower: params.movePower,
    moveType: params.moveType,
    attackerLevel: params.foeLevel,
    attackerType: params.foeType,
    attackerSecondaryType: params.foeSecondaryType,
    defenderType: params.defenderType,
    defenderSecondaryType: params.defenderSecondaryType,
    atkBoost: params.foeEnraged ? 1.18 : 1,
    defenseMult: params.playerGuarding ? 0.45 : 1,
    weatherOrTerrainMult: terrainMult,
    stabMult: 1.15,
    critBonusChance: -0.08,
    powerWeight: 0.52,
    levelWeight: 0.92,
    minDamageFloor: 6,
    rngRoll: params.rngRoll,
  });
  return { dmg: res.damage, mult: res.typeMultiplier, terrainMult, isImmune: res.isImmune };
}

export function computePureDuelReward(
  baseBp: number,
  baseMoney: number,
  honorDuel: boolean
): { bp: number; money: number } {
  if (!honorDuel) return { bp: Math.round(baseBp), money: Math.round(baseMoney) };
  return {
    bp: Math.max(1, Math.round(baseBp * 1.35)),
    money: Math.max(0, Math.round(baseMoney * 1.25)),
  };
}

export interface ArenaSymbolStats {
  hasTacticalBadge: boolean;
  leagueClears: number;
  bestStreak: number;
  bossesSlain: number;
  winsTotal: number;
}

export interface ArenaSymbolSpec {
  id: string;
  title: string;
  reqDesc: string;
  money: number;
  bp: number;
  bagGrants: Array<{ key: BagItemKey; qty: number }>;
  keyItem?: string;
  rewardText: string;
  isUnlocked: (s: ArenaSymbolStats) => boolean;
}

export const ARENA_SYMBOLS: ArenaSymbolSpec[] = [
  {
    id: 'symbol_tactics',
    title: 'Silver Tactics Symbol',
    reqDesc: 'Clear League Gauntlet (Earn Tactical Badge)',
    money: 600,
    bp: 15,
    bagGrants: [{ key: 'heart_scale', qty: 1 }],
    rewardText: '+₽600 + 15 BP + 1× Heart Scale',
    isUnlocked: (s) => s.hasTacticalBadge || s.leagueClears >= 1,
  },
  {
    id: 'symbol_tower',
    title: 'Silver Ability Symbol',
    reqDesc: 'Reach a 5-Win Battle Tower Streak',
    money: 1000,
    bp: 25,
    bagGrants: [{ key: 'full_restore', qty: 2 }],
    rewardText: '+₽1,000 + 25 BP + 2× Full Restore',
    isUnlocked: (s) => s.bestStreak >= 5,
  },
  {
    id: 'symbol_titans',
    title: 'Gold Titan Slayer Seal',
    reqDesc: 'Conquer 4 Legendary Raid Bosses',
    money: 1500,
    bp: 35,
    bagGrants: [
      { key: 'dawn_stone', qty: 1 },
      { key: 'star_piece', qty: 1 },
    ],
    rewardText: '+₽1,500 + 35 BP + Dawn Stone + Star Piece',
    isUnlocked: (s) => s.bossesSlain >= 4,
  },
  {
    id: 'symbol_frontier',
    title: 'Gold Frontier Crown Print',
    reqDesc: 'Win 15 Colosseum Bouts or Slay all 6 Bosses',
    money: 2500,
    bp: 50,
    bagGrants: [{ key: 'masterball', qty: 1 }],
    keyItem: 'frontier_crown',
    rewardText: '+₽2,500 + 50 BP + Master Ball + Frontier Crown',
    isUnlocked: (s) => s.winsTotal >= 15 || s.bossesSlain >= 6,
  },
];

export function getClaimableArenaSymbols(
  stats: ArenaSymbolStats,
  claimed: string[]
): ArenaSymbolSpec[] {
  const done = new Set(claimed || []);
  return ARENA_SYMBOLS.filter((sym) => sym.isUnlocked(stats) && !done.has(sym.id));
}

export interface DailyBountySpec {
  id: 'daily_2_wins' | 'daily_raid_clear' | 'daily_honor_win';
  title: string;
  desc: string;
  target: number;
  bp: number;
  money: number;
}

const DAILY_BOUNTY_ROTATION: DailyBountySpec[] = [
  {
    id: 'daily_2_wins',
    title: 'Colosseum Contender',
    desc: 'Win any 2 Colosseum battles today (League, Tower, or Boss Raid).',
    target: 2,
    bp: 20,
    money: 500,
  },
  {
    id: 'daily_raid_clear',
    title: 'Titan Hunter Contract',
    desc: 'Defeat 1 Legendary Boss Raid inside the Colosseum Pit today.',
    target: 1,
    bp: 20,
    money: 500,
  },
  {
    id: 'daily_honor_win',
    title: 'Purist Duelist Contract',
    desc: 'Win 1 battle with Honor Duel (No-Item Mode) active today.',
    target: 1,
    bp: 20,
    money: 500,
  },
];

export function getDailyFrontierBounty(dateStr?: string): DailyBountySpec {
  const ds = dateStr || new Date().toISOString().slice(0, 10);
  let sum = 0;
  for (let i = 0; i < ds.length; i++) sum += ds.charCodeAt(i);
  return DAILY_BOUNTY_ROTATION[sum % DAILY_BOUNTY_ROTATION.length];
}

export function getFrontierRank(s: {
  badges: string[];
  arenaWinsTotal?: number;
  defeatedRaidBosses?: string[];
  arenaStreakBest?: number;
  arenaLeagueClears?: number;
}): { short: string; full: string } {
  const hasBadge = s.badges.includes('tactical');
  const wins = s.arenaWinsTotal || 0;
  const bosses = s.defeatedRaidBosses?.length || 0;
  if (hasBadge && (wins >= 15 || bosses >= 6)) return { short: 'FRONTIER', full: 'FRONTIER BRAIN' };
  if (hasBadge || (s.arenaLeagueClears || 0) >= 1) return { short: 'CHAMPION', full: 'COLOSSEUM CHAMPION' };
  if (wins >= 8 || (s.arenaStreakBest || 0) >= 5) return { short: 'CENTURION', full: 'PRAETORIAN CENTURION' };
  if (wins >= 3 || (s.arenaStreakBest || 0) >= 2) return { short: 'GLADIATOR', full: 'ARENA GLADIATOR' };
  return { short: 'NOVICE', full: 'FRONTIER NOVICE' };
}

const EQUIPPED_RELIC_KEY = 'arena_equipped_relic_v1';
const TERRAIN_KEY = 'arena_terrain_v1';
const DAILY_BOUNTY_KEY = 'arena_daily_bounty_v1';

export function loadEquippedArenaRelic(): ArenaRelicId | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = localStorage.getItem(EQUIPPED_RELIC_KEY);
    return ARENA_RELICS.some((r) => r.id === val) ? (val as ArenaRelicId) : null;
  } catch {
    return null;
  }
}

export function saveEquippedArenaRelic(id: ArenaRelicId | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (id) localStorage.setItem(EQUIPPED_RELIC_KEY, id);
    else localStorage.removeItem(EQUIPPED_RELIC_KEY);
  } catch {
    // ignore storage errors
  }
}

export function loadArenaTerrain(): ArenaTerrainId {
  if (typeof window === 'undefined') return 'standard';
  try {
    const val = localStorage.getItem(TERRAIN_KEY);
    return val === 'sun' || val === 'rain' || val === 'psychic' ? val : 'standard';
  } catch {
    return 'standard';
  }
}

export function saveArenaTerrain(t: ArenaTerrainId): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(TERRAIN_KEY, t);
  } catch {
    // ignore storage errors
  }
}

export interface DailyBountyState {
  date: string;
  progress: number;
  claimed: boolean;
}

export function loadDailyBountyState(): DailyBountyState {
  const today = new Date().toISOString().slice(0, 10);
  const base: DailyBountyState = { date: today, progress: 0, claimed: false };
  if (typeof window === 'undefined') return base;
  try {
    const raw = localStorage.getItem(DAILY_BOUNTY_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (parsed.date !== today) return base;
    return {
      date: today,
      progress: Number(parsed.progress || 0),
      claimed: Boolean(parsed.claimed),
    };
  } catch {
    return base;
  }
}

export function saveDailyBountyState(st: DailyBountyState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(DAILY_BOUNTY_KEY, JSON.stringify(st));
  } catch {
    // ignore storage errors
  }
}

export function recordDailyBountyWin(
  mode: ArenaMode,
  honorDuel: boolean
): { completedNow: boolean; spec: DailyBountySpec; state: DailyBountyState } {
  const state = loadDailyBountyState();
  const spec = getDailyFrontierBounty(state.date);
  if (state.claimed) return { completedNow: false, spec, state };

  let inc = 0;
  if (spec.id === 'daily_2_wins') inc = 1;
  else if (spec.id === 'daily_raid_clear' && mode === 'boss') inc = 1;
  else if (spec.id === 'daily_honor_win' && honorDuel) inc = 1;

  if (inc <= 0 || state.progress >= spec.target) {
    return { completedNow: false, spec, state };
  }
  const prev = state.progress;
  state.progress = Math.min(spec.target, prev + inc);
  saveDailyBountyState(state);
  return {
    completedNow: prev < spec.target && state.progress >= spec.target,
    spec,
    state,
  };
}
