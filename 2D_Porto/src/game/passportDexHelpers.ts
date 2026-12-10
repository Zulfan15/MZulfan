/**
 * Pure, Node-safe helpers and canonical Gen 4/5 metadata for the
 * Trainer Case, Stamp Rally, Velvet Badge Case, Pokédex, and 5-Star Trainer Card.
 *
 * Intentionally keeps zero DOM / Canvas / window references so it can be
 * verified directly by `scripts/verify-town.ts`.
 */

import type { BagItemKey, GymBadgeId } from './store';
import type { Critter } from '../lib/schema';

export type StampMissionId = 'dev' | 'twin' | 'battle' | 'critter' | 'arcade';

export const STAMP_ICON_KEYS: Record<StampMissionId, string> = {
  dev: 'trainer_pc',
  twin: 'pokenav',
  battle: 'arena_crest',
  critter: 'pokeball',
  arcade: 'game_coin',
};

export const GYM_BADGE_ICON_KEYS: Record<GymBadgeId, string> = {
  cascade: 'badge_cascade',
  vision: 'badge_vision',
  stratos: 'badge_stratos',
  tactical: 'badge_tactical',
  heuristic: 'badge_heuristic',
  sanctuary: 'badge_sanctuary',
  botanical: 'badge_botanical',
  empathy: 'empathy_badge',
};

export interface StampRallyMilestone {
  id: string;
  threshold: number;
  title: string;
  desc: string;
  rewardText: string;
  money: number;
  bagGrants: Array<{ key: BagItemKey; label: string; qty: number }>;
  buffKey?: 'xpBoostUntil' | 'shinyBoostUntil' | 'speedBoostUntil';
  buffMs?: number;
  iconKey: string;
}

export const STAMP_RALLY_MILESTONES: StampRallyMilestone[] = [
  {
    id: 'stamp-2',
    threshold: 2,
    title: 'Field Explorer Supply',
    desc: 'Collect 2 Town Stamps across Zulfan Town facilities.',
    rewardText: '+P300 & 5x Great Ball',
    money: 300,
    bagGrants: [{ key: 'greatball', label: 'Great Ball', qty: 5 }],
    iconKey: 'pokeball',
  },
  {
    id: 'stamp-3',
    threshold: 3,
    title: 'VIP Recruiter Gold Seal',
    desc: 'Unlocks the Honorary Gold Trainer Card frame & EXP Boost.',
    rewardText: '+P600, 3x Ultra Ball & 5m EXP Charm',
    money: 600,
    bagGrants: [{ key: 'ultraball', label: 'Ultra Ball', qty: 3 }],
    buffKey: 'xpBoostUntil',
    buffMs: 300_000,
    iconKey: 'frontier_crown',
  },
  {
    id: 'stamp-5',
    threshold: 5,
    title: 'Grand Rally Completer',
    desc: 'Clear all 5 Zulfan Town Stamp Stations for Master Honors.',
    rewardText: '+P2000, 2x Full Restore, Star Piece & 8m Shiny Charm',
    money: 2000,
    bagGrants: [
      { key: 'full_restore', label: 'Full Restore', qty: 2 },
      { key: 'star_piece', label: 'Star Piece', qty: 1 },
    ],
    buffKey: 'shinyBoostUntil',
    buffMs: 480_000,
    iconKey: 'badge_case',
  },
];

export interface CritterHabitatMeta {
  dexNumber: string;
  category: string;
  habitat: string;
  activeTime: 'DAY' | 'DUSK / NIGHT' | 'NIGHT' | 'ALL DAY';
  height: string;
  weight: string;
  flyCoords: { x: number; y: number; name: string };
  stats: { hp: number; atk: number; spd: number };
}

export const CRITTER_HABITAT_META: Record<string, CritterHabitatMeta> = {
  sparkbit: {
    dexNumber: '001',
    category: 'Signal Mouse Critter',
    habitat: 'Route 201 & Arcade Plaza',
    activeTime: 'ALL DAY',
    height: '0.4 m',
    weight: '5.8 kg',
    flyCoords: { x: 39, y: 80, name: 'Route 201 Tall Grass' },
    stats: { hp: 58, atk: 68, spd: 86 },
  },
  pythorn: {
    dexNumber: '002',
    category: 'Indent Serpent Critter',
    habitat: 'Route 201 & Twinleaf Hamlet',
    activeTime: 'DAY',
    height: '0.8 m',
    weight: '11.4 kg',
    flyCoords: { x: 73, y: 82, name: 'Twinleaf Meadow' },
    stats: { hp: 64, atk: 66, spd: 74 },
  },
  delphino: {
    dexNumber: '003',
    category: 'Compiler Fin Critter',
    habitat: 'Coral Coast Pier',
    activeTime: 'DAY',
    height: '1.1 m',
    weight: '29.5 kg',
    flyCoords: { x: 27, y: 32, name: 'Coral Coast Lighthouse' },
    stats: { hp: 72, atk: 64, spd: 78 },
  },
  leafleat: {
    dexNumber: '004',
    category: 'Waypoint Sprout Critter',
    habitat: 'Town Square & Ilex Grove',
    activeTime: 'DAY',
    height: '0.5 m',
    weight: '6.4 kg',
    flyCoords: { x: 32, y: 56, name: 'Fountain Plaza Lawn' },
    stats: { hp: 66, atk: 58, spd: 70 },
  },
  kafkoi: {
    dexNumber: '005',
    category: 'Stream Partition Koi',
    habitat: 'Coral Coast & Mirror Lake',
    activeTime: 'ALL DAY',
    height: '0.9 m',
    weight: '14.2 kg',
    flyCoords: { x: 56, y: 74, name: 'Crystal River Koi Pier' },
    stats: { hp: 78, atk: 62, spd: 72 },
  },
  redisaur: {
    dexNumber: '006',
    category: 'Ephemeral Spark Dino',
    habitat: 'Starlight Ember Glade',
    activeTime: 'ALL DAY',
    height: '0.9 m',
    weight: '21.0 kg',
    flyCoords: { x: 54, y: 87, name: 'Plasma Meteorite Crater' },
    stats: { hp: 68, atk: 84, spd: 88 },
  },
  torchling: {
    dexNumber: '007',
    category: 'Gradient Flame Chick',
    habitat: 'Ember Ridge Caldera',
    activeTime: 'DAY',
    height: '0.6 m',
    weight: '8.7 kg',
    flyCoords: { x: 56, y: 60, name: 'Floaroma Honey Meadow' },
    stats: { hp: 62, atk: 82, spd: 76 },
  },
  postgrub: {
    dexNumber: '008',
    category: 'Transaction Beetle',
    habitat: 'Sacred Ilex & Berry Garden',
    activeTime: 'ALL DAY',
    height: '0.5 m',
    weight: '12.6 kg',
    flyCoords: { x: 54, y: 44, name: 'Sacred Berry Garden' },
    stats: { hp: 82, atk: 70, spd: 48 },
  },
  yolowl: {
    dexNumber: '009',
    category: 'Single-Pass Vision Owl',
    habitat: 'Newmoon Lagoon & Mirror Lake',
    activeTime: 'DUSK / NIGHT',
    height: '1.2 m',
    weight: '18.5 kg',
    flyCoords: { x: 12, y: 72, name: 'Newmoon Crescent Island' },
    stats: { hp: 74, atk: 88, spd: 94 },
  },
  firewyrm: {
    dexNumber: '010',
    category: 'Packet Bastion Wyrm',
    habitat: 'Mt. Coronet Highlands',
    activeTime: 'ALL DAY',
    height: '1.8 m',
    weight: '96.0 kg',
    flyCoords: { x: 75, y: 17, name: 'Coronet Crystal Pass' },
    stats: { hp: 92, atk: 80, spd: 58 },
  },
  angklung: {
    dexNumber: '011',
    category: 'Resonant Bamboo Spirit',
    habitat: 'Mirror Lake & Twinleaf',
    activeTime: 'DAY',
    height: '1.3 m',
    weight: '16.8 kg',
    flyCoords: { x: 83, y: 61, name: 'Sakura Mirror Isle' },
    stats: { hp: 80, atk: 72, spd: 82 },
  },
  garudrake: {
    dexNumber: '012',
    category: 'Volcanic Sovereign Dragon',
    habitat: 'Mt. Coronet & Hall of Legends',
    activeTime: 'NIGHT',
    height: '2.6 m',
    weight: '184.0 kg',
    flyCoords: { x: 42, y: 27, name: 'Hall of Legends' },
    stats: { hp: 98, atk: 96, spd: 92 },
  },
};

export type TrainerCardTierId = 'slate' | 'cobalt' | 'silver' | 'gold' | 'champion';

export interface TrainerCardStarItem {
  id: string;
  label: string;
  done: boolean;
}

export interface TrainerCardRankResult {
  stars: number;
  tier: TrainerCardTierId;
  tierName: string;
  badgeLabel: string;
  isVipRecruiter: boolean;
  nextGoal: string;
  checklist: TrainerCardStarItem[];
  palette: {
    bgTop: string;
    bgBottom: string;
    border: string;
    stripe: string;
    titleColor: string;
    ink: string;
    chipBg: string;
  };
}

export interface TrainerRankInput {
  stampsCount: number;
  badgesCount: number;
  caughtCount: number;
  hallOfFameCount: number;
}

const CARD_TIER_PALETTES: Record<TrainerCardTierId, TrainerCardRankResult['palette']> = {
  slate: {
    bgTop: '#f8fafc',
    bgBottom: '#dbe4f0',
    border: '#334155',
    stripe: '#64748b',
    titleColor: '#0f172a',
    ink: '#1e293b',
    chipBg: '#e2e8f0',
  },
  cobalt: {
    bgTop: '#eff6ff',
    bgBottom: '#bfdbfe',
    border: '#1d4ed8',
    stripe: '#2563eb',
    titleColor: '#1e3a8a',
    ink: '#172554',
    chipBg: '#dbeafe',
  },
  silver: {
    bgTop: '#f4f4f5',
    bgBottom: '#d4d4d8',
    border: '#52525b',
    stripe: '#71717a',
    titleColor: '#18181b',
    ink: '#27272a',
    chipBg: '#e4e4e7',
  },
  gold: {
    bgTop: '#fefce8',
    bgBottom: '#fde047',
    border: '#b45309',
    stripe: '#d97706',
    titleColor: '#78350f',
    ink: '#451a03',
    chipBg: '#fef08a',
  },
  champion: {
    bgTop: '#1e1b4b',
    bgBottom: '#312e81',
    border: '#f59e0b',
    stripe: '#7c3aed',
    titleColor: '#fef08a',
    ink: '#f8fafc',
    chipBg: '#3730a3',
  },
};

export function computeTrainerCardRank(input: TrainerRankInput): TrainerCardRankResult {
  const checklist: TrainerCardStarItem[] = [
    { id: 'stamps', label: 'Stamp Rally (2+ Stations)', done: input.stampsCount >= 2 },
    { id: 'dex6', label: 'Pokédex Researcher (6+ Caught)', done: input.caughtCount >= 6 },
    { id: 'badges4', label: 'Gym Challenger (4+ Badges)', done: input.badgesCount >= 4 },
    {
      id: 'hof',
      label: 'Hall of Fame or Full 12/12 Dex',
      done: input.hallOfFameCount >= 1 || input.caughtCount >= 12,
    },
    {
      id: 'master',
      label: 'Frontier Master (8 Badges + 12 Dex + 4 Stamps)',
      done: input.badgesCount >= 8 && input.caughtCount >= 12 && input.stampsCount >= 4,
    },
  ];

  const stars = checklist.filter((item) => item.done).length;
  const isVipRecruiter = input.stampsCount >= 3;

  let tier: TrainerCardTierId = 'slate';
  if (stars >= 5) tier = 'champion';
  else if (stars >= 4 || isVipRecruiter) tier = 'gold';
  else if (stars >= 2) tier = 'silver';
  else if (stars >= 1) tier = 'cobalt';

  const tierNames: Record<TrainerCardTierId, string> = {
    slate: 'NORMAL CARD',
    cobalt: 'COBALT CARD',
    silver: 'SILVER CARD',
    gold: isVipRecruiter ? 'VIP GOLD CARD' : 'GOLD CARD',
    champion: 'CHAMPION BLACK CARD',
  };

  const badgeLabels: Record<TrainerCardTierId, string> = {
    slate: 'ROOKIE EXPLORER',
    cobalt: 'FIELD RESEARCHER',
    silver: 'TOWN RANGER',
    gold: isVipRecruiter ? 'VIP RECRUITER' : 'ACE TRAINER',
    champion: 'GRAND CHAMPION',
  };

  const nextUnfinished = checklist.find((item) => !item.done);
  const nextGoal = nextUnfinished
    ? `Next Star: ${nextUnfinished.label}`
    : 'All 5 Trainer Card Stars unlocked!';

  return {
    stars,
    tier,
    tierName: tierNames[tier],
    badgeLabel: badgeLabels[tier],
    isVipRecruiter,
    nextGoal,
    checklist,
    palette: CARD_TIER_PALETTES[tier],
  };
}

export type DexStatusFilter = 'all' | 'caught' | 'seen' | 'unseen' | 'shiny';
export type CritterDexStatus = 'unseen' | 'seen' | 'caught' | 'shiny';

export interface DexFilterInput {
  query?: string;
  status?: DexStatusFilter;
  type?: string;
  seenIds: Iterable<string>;
  caughtMap: Record<string, { shiny?: boolean }>;
}

export function getCritterDexStatus(
  id: string,
  seenSet: Set<string>,
  caughtMap: Record<string, { shiny?: boolean }>
): CritterDexStatus {
  const caught = caughtMap[id];
  if (caught) {
    return caught.shiny ? 'shiny' : 'caught';
  }
  return seenSet.has(id) ? 'seen' : 'unseen';
}

export function filterDexCritters(
  critters: Critter[],
  filters: DexFilterInput
): Critter[] {
  const seenSet = new Set(filters.seenIds);
  const q = (filters.query || '').trim().toLowerCase();
  const status = filters.status || 'all';
  const typeFilter = (filters.type || 'all').trim().toLowerCase();

  return critters.filter((critter) => {
    const entryStatus = getCritterDexStatus(critter.id, seenSet, filters.caughtMap);
    if (status === 'caught' && entryStatus !== 'caught' && entryStatus !== 'shiny') return false;
    if (status === 'seen' && entryStatus === 'unseen') return false;
    if (status === 'unseen' && entryStatus !== 'unseen') return false;
    if (status === 'shiny' && entryStatus !== 'shiny') return false;

    if (typeFilter && typeFilter !== 'all') {
      if (!critter.type.toLowerCase().includes(typeFilter)) return false;
    }

    if (q) {
      const meta = CRITTER_HABITAT_META[critter.id];
      const hay = `${critter.name} ${critter.id} ${critter.type} ${critter.blurb} ${meta?.dexNumber || ''} ${meta?.habitat || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });
}

export interface BadgeShineRank {
  stars: number;
  label: string;
  color: string;
}

export function clampBadgeShine(shine: number): number {
  if (!Number.isFinite(shine)) return 0;
  return Math.max(0, Math.min(100, Math.round(shine)));
}

export function getBadgeShineRank(shine: number): BadgeShineRank {
  const val = clampBadgeShine(shine);
  if (val >= 90) return { stars: 4, label: 'PRISTINE SHINE', color: '#f59e0b' };
  if (val >= 60) return { stars: 3, label: 'POLISHED', color: '#0284c7' };
  if (val >= 30) return { stars: 2, label: 'CLEAN', color: '#16a34a' };
  if (val >= 1) return { stars: 1, label: 'DULL', color: '#64748b' };
  return { stars: 0, label: 'TARNISHED', color: '#475569' };
}

export const DEX_TYPE_COLORS: Record<string, string> = {
  Normal: '#78716c',
  Fire: '#ef5236',
  Water: '#3b82f6',
  Electric: '#d99b08',
  Grass: '#3da34d',
  Ice: '#0ea5e9',
  Fighting: '#b91c1c',
  Poison: '#7e22ce',
  Ground: '#ca8a04',
  Flying: '#38bdf8',
  Psychic: '#db2777',
  Bug: '#65a30d',
  Rock: '#a16207',
  Ghost: '#6d28d9',
  Dragon: '#5b42f3',
  Dark: '#334155',
  Steel: '#64748b',
  Fairy: '#ec4899',
};

export function getDexTypeColor(type: string): string {
  const primary = type.split('/')[0]?.trim() || 'Normal';
  return DEX_TYPE_COLORS[primary] || '#64748b';
}

export const ROUTE_FLY_COORDS: Record<string, { x: number; y: number; name: string }> = {
  '/dev': { x: 42, y: 12, name: 'Cascade Dojo' },
  '/lab': { x: 53, y: 7, name: "Professor's Lab" },
  '/tower': { x: 65, y: 8, name: 'Silph Spire' },
  '/arcade': { x: 27, y: 96, name: 'Neon Game Corner' },
  '/arena': { x: 64, y: 40, name: 'Battle Colosseum' },
  '/digimon': { x: 48, y: 94, name: 'Digi-Sanctuary Gate' },
  '/garden': { x: 54, y: 44, name: 'Berry Garden' },
  '/reception': { x: 64, y: 17, name: 'Poké Center' },
  '/neighbour': { x: 85, y: 94, name: 'Day Care Cottage' },
  '/lighthouse': { x: 27, y: 32, name: 'Glitter Lighthouse' },
  '/boathouse': { x: 17, y: 44, name: "Captain Briney's Beach House" },
  '/forge': { x: 10, y: 95, name: 'Obsidian Ember Forge' },
  '/shrine': { x: 68, y: 94, name: 'Sacred Ilex Shrine' },
  '/spear-pillar': { x: 87, y: 17, name: 'Spear Pillar Sanctum' },
  '/whirl-isles': { x: 5, y: 21, name: 'Whirl Islands Cavern' },
  '/surf-shack': { x: 18, y: 27, name: 'Alola Surf Shack' },
  '/twin': { x: 41, y: 22, name: 'Digital Twin Plaza' },
  '/contest': { x: 54, y: 53, name: 'Grand Contest Hall' },
  '/cafe': { x: 55, y: 32, name: 'Pokémon Café' },
  '/mart': { x: 65, y: 33, name: 'Poké Mart' },
  '/about': { x: 91, y: 81, name: 'Home & Studio' },
};

export function getRouteFlyCoords(route?: string): { x: number; y: number; name: string } {
  if (route && ROUTE_FLY_COORDS[route]) {
    return ROUTE_FLY_COORDS[route];
  }
  return { x: 42, y: 27, name: 'Town Square' };
}

