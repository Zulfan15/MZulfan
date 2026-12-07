import {
  ALL_POKE_TYPES,
  EVOLUTION_RULES,
  getTypeMultiplier,
  type EvolutionRule,
  type PokeType,
} from './pokemonRpgData';
import type { BagItemKey, PartyPokemon, RpgBag } from './store';

export const POKETCH_TYPES: PokeType[] = [...ALL_POKE_TYPES];

export interface TypeAnalysis {
  strongAgainst: PokeType[];
  weakTo: PokeType[];
  resists: PokeType[];
  immuneTo: PokeType[];
}

/** Computes offensive strengths and defensive weaknesses/resistances/immunities for any single or dual type. */
export function getTypeAnalysis(type: string, secondaryType?: string | null): TypeAnalysis {
  const strongAgainst: PokeType[] = [];
  const weakTo: PokeType[] = [];
  const resists: PokeType[] = [];
  const immuneTo: PokeType[] = [];

  for (const t of POKETCH_TYPES) {
    if (getTypeMultiplier(type, t) > 1.1) strongAgainst.push(t);
    const defMult = getTypeMultiplier(t, type, secondaryType);
    if (defMult === 0) immuneTo.push(t);
    else if (defMult > 1.1) weakTo.push(t);
    else if (defMult < 0.9) resists.push(t);
  }

  return { strongAgainst, weakTo, resists, immuneTo };
}

export interface PoketchFlySpot {
  id: string;
  name: string;
  badge: string;
  x: number;
  y: number;
  icon: string;
}

export const POKETCH_FLY_SPOTS: PoketchFlySpot[] = [
  { id: 'reception', name: 'Poké Center', badge: 'Heal & PC', x: 64, y: 17, icon: 'pokeball' },
  { id: 'mart', name: 'Poké Mart', badge: 'Supplies', x: 65, y: 33, icon: 'trainer_bag' },
  { id: 'fountain', name: 'Fountain Plaza', badge: 'Center', x: 32, y: 56, icon: 'town_map' },
  { id: 'arena', name: 'Battle Arena', badge: 'League', x: 64, y: 40, icon: 'arena_crest' },
  { id: 'garden', name: 'Berry Garden', badge: 'Berries', x: 54, y: 44, icon: 'oran_berry' },
  { id: 'neighbour', name: 'Day Care', badge: 'Eggs', x: 85, y: 94, icon: 'mystery_egg' },
  { id: 'spear', name: 'Spear Pillar', badge: 'Summit', x: 87, y: 12, icon: 'dawn_stone' },
  { id: 'digimon', name: 'Digi-Gate', badge: 'Portal', x: 48, y: 95, icon: 'pokenav' },
];

export type PoketchBagPocket = 'all' | 'balls' | 'medicine' | 'tms' | 'treats';

export interface PoketchBagItemMeta {
  key: BagItemKey;
  name: string;
  pocket: Exclude<PoketchBagPocket, 'all' | 'tms'>;
  usable?: 'heal' | 'full_restore' | 'revive' | 'repel' | 'poffin';
  healAmt?: number;
  poffinStat?: 'cool' | 'beauty' | 'cute' | 'smart' | 'tough';
  alwaysShow?: boolean;
  hint?: string;
}

/** Complete Bag metadata covering all 34 RpgBag items. */
export const POKETCH_BAG_META: PoketchBagItemMeta[] = [
  // Poké Balls
  { key: 'pokeball', name: 'Poké Ball', pocket: 'balls', alwaysShow: true, hint: 'Standard wild catch rate' },
  { key: 'greatball', name: 'Great Ball', pocket: 'balls', alwaysShow: true, hint: '1.5× wild catch rate' },
  { key: 'ultraball', name: 'Ultra Ball', pocket: 'balls', alwaysShow: true, hint: '2.0× wild catch rate' },
  { key: 'duskball', name: 'Dusk Ball', pocket: 'balls', alwaysShow: true, hint: 'High catch rate at night' },
  { key: 'premierball', name: 'Premier Ball', pocket: 'balls', hint: 'Bonus commemorative Ball' },
  { key: 'netball', name: 'Net Ball', pocket: 'balls', hint: 'Bonus Water & Bug catch rate' },
  { key: 'quickball', name: 'Quick Ball', pocket: 'balls', hint: 'Fast-throw early battle Ball' },
  { key: 'luxuryball', name: 'Luxury Ball', pocket: 'balls', hint: 'Caught Pokémon start at 120 Bond!' },
  { key: 'masterball', name: 'Master Ball', pocket: 'balls', hint: '100% guaranteed catch!' },

  // Medicine & Utility
  { key: 'potion', name: 'Potion', pocket: 'medicine', usable: 'heal', healAmt: 30, alwaysShow: true },
  { key: 'super_potion', name: 'Super Potion', pocket: 'medicine', usable: 'heal', healAmt: 70, alwaysShow: true },
  { key: 'hyper_potion', name: 'Hyper Potion', pocket: 'medicine', usable: 'heal', healAmt: 150 },
  { key: 'full_restore', name: 'Full Restore', pocket: 'medicine', usable: 'full_restore', hint: 'Restores 100% Max HP' },
  { key: 'revive', name: 'Revive', pocket: 'medicine', usable: 'revive', hint: 'Revives fainted ally to 50% HP' },
  { key: 'fresh_water', name: 'Fresh Water', pocket: 'medicine', usable: 'heal', healAmt: 50 },
  { key: 'soda_pop', name: 'Soda Pop', pocket: 'medicine', usable: 'heal', healAmt: 60 },
  { key: 'lemonade', name: 'Lemonade', pocket: 'medicine', usable: 'heal', healAmt: 80 },
  { key: 'oran_berry', name: 'Oran Berry', pocket: 'medicine', usable: 'heal', healAmt: 25, alwaysShow: true },
  { key: 'sitrus_berry', name: 'Sitrus Berry', pocket: 'medicine', usable: 'heal', healAmt: 60, alwaysShow: true },
  { key: 'repel', name: 'Max Repel', pocket: 'medicine', usable: 'repel', alwaysShow: true },

  // Treats, Stones, Fossils & Treasures
  { key: 'poffin_spicy', name: 'Spicy Poffin', pocket: 'treats', usable: 'poffin', poffinStat: 'cool', hint: '+12 Cool & Friendship' },
  { key: 'poffin_sweet', name: 'Sweet Poffin', pocket: 'treats', usable: 'poffin', poffinStat: 'cute', hint: '+12 Cute & Friendship' },
  { key: 'poffin_dry', name: 'Dry Poffin', pocket: 'treats', usable: 'poffin', poffinStat: 'beauty', hint: '+12 Beauty & Friendship' },
  { key: 'heart_scale', name: 'Heart Scale', pocket: 'treats', hint: 'Move Relearner (Poké Center)' },
  { key: 'helix_fossil', name: 'Helix Fossil', pocket: 'treats', hint: "Revive at Professor's Lab" },
  { key: 'dome_fossil', name: 'Dome Fossil', pocket: 'treats', hint: "Revive at Professor's Lab" },
  { key: 'old_amber', name: 'Old Amber', pocket: 'treats', hint: "Revive at Professor's Lab" },
  { key: 'fire_stone', name: 'Fire Stone', pocket: 'treats', hint: "Evolution Stone (Prof. Lab)" },
  { key: 'water_stone', name: 'Water Stone', pocket: 'treats', hint: "Evolution Stone (Prof. Lab)" },
  { key: 'thunder_stone', name: 'Thunder Stone', pocket: 'treats', hint: "Evolution Stone (Prof. Lab)" },
  { key: 'dawn_stone', name: 'Dawn Stone', pocket: 'treats', hint: "Evolution Stone (Prof. Lab)" },
  { key: 'pearl', name: 'Sea Pearl', pocket: 'treats', hint: 'Sell for ₽500 at Poké Mart' },
  { key: 'nugget', name: 'Gold Nugget', pocket: 'treats', hint: 'Sell for ₽1,000 at Poké Mart' },
  { key: 'star_piece', name: 'Star Piece', pocket: 'treats', hint: 'Sell for ₽1,200 at Poké Mart' },
];

export interface KeyCharmSpec {
  key: string;
  icon: string;
  name: string;
  effect: string;
  where: string;
}

export const POKETCH_KEY_CHARMS: KeyCharmSpec[] = [
  { key: 'exp_share', icon: 'exp_share', name: 'Exp. Share', effect: '50% XP to benched allies', where: 'Prof. Lab (5 Dex) / Tower' },
  { key: 'amulet_coin', icon: 'amulet_coin', name: 'Amulet Coin', effect: '+50% ₽ battle payouts', where: 'Poké Mart Gear Counter' },
  { key: 'soothe_bell', icon: 'soothe_bell', name: 'Soothe Bell', effect: '2× Friendship gains', where: 'Poké Mart Gear Counter' },
  { key: 'shiny_charm', icon: 'shiny_charm', name: 'Shiny Charm', effect: 'Boosts Shiny encounter & egg odds', where: 'Prof. Lab (12 Dex)' },
  { key: 'radio_card', icon: 'radio_card', name: 'Radio Card', effect: 'Daily Lucky Draw in Tower', where: 'Tech Tower Lounge' },
  { key: 'lab_diploma', icon: 'lab_diploma', name: 'Lab Diploma', effect: 'Full Pokédex Mastery Award', where: "Professor's Lab" },
];

export interface BestHealPick {
  key: BagItemKey;
  label: string;
  mode: 'heal' | 'full_restore' | 'revive';
  healAmt: number;
}

const HEAL_TIERS: Array<{ key: BagItemKey; label: string; healAmt: number; mode: 'heal' | 'full_restore' }> = [
  { key: 'oran_berry', label: 'Oran Berry', healAmt: 25, mode: 'heal' },
  { key: 'potion', label: 'Potion', healAmt: 30, mode: 'heal' },
  { key: 'fresh_water', label: 'Fresh Water', healAmt: 50, mode: 'heal' },
  { key: 'sitrus_berry', label: 'Sitrus Berry', healAmt: 60, mode: 'heal' },
  { key: 'soda_pop', label: 'Soda Pop', healAmt: 60, mode: 'heal' },
  { key: 'super_potion', label: 'Super Potion', healAmt: 70, mode: 'heal' },
  { key: 'lemonade', label: 'Lemonade', healAmt: 80, mode: 'heal' },
  { key: 'hyper_potion', label: 'Hyper Potion', healAmt: 150, mode: 'heal' },
  { key: 'full_restore', label: 'Full Restore', healAmt: 9999, mode: 'full_restore' },
];

/** Picks the most economical owned healing item or Revive for a Party Pokémon. */
export function pickBestHealItem(bag: RpgBag, p: PartyPokemon): BestHealPick | null {
  if (p.hp <= 0) {
    return (bag.revive || 0) > 0
      ? { key: 'revive', label: 'Revive', mode: 'revive', healAmt: Math.max(1, Math.round(p.maxHp * 0.5)) }
      : null;
  }
  const missing = p.maxHp - p.hp;
  if (missing <= 0) return null;

  let fallbackLargest: BestHealPick | null = null;
  for (const tier of HEAL_TIERS) {
    if ((bag[tier.key] || 0) <= 0) continue;
    const candidate: BestHealPick = { key: tier.key, label: tier.label, mode: tier.mode, healAmt: tier.healAmt };
    fallbackLargest = candidate;
    if (tier.healAmt >= missing) {
      return candidate;
    }
  }
  return fallbackLargest;
}

/** Returns the first EvolutionRule currently satisfied for a Party Pokémon, or null if none. */
export function findReadyEvolution(p: PartyPokemon, bag: RpgBag): EvolutionRule | null {
  if (p.evolved) return null;
  for (const rule of EVOLUTION_RULES) {
    if (rule.speciesId !== p.speciesId) continue;
    const hasStone = Boolean(rule.reqStone && (bag[rule.reqStone] || 0) > 0);
    const hasLevel = Boolean(rule.reqLevel && p.level >= rule.reqLevel);
    const hasBond = Boolean(rule.reqFriendship && p.friendship >= rule.reqFriendship);
    if (hasStone || hasLevel || hasBond) {
      return rule;
    }
  }
  return null;
}

/** Formats remaining buff time in MM:SS or returns null when expired/unset. */
export function formatCountdownMs(untilTs?: number, now = Date.now()): string | null {
  if (!untilTs || untilTs <= now) return null;
  const totalSec = Math.max(0, Math.ceil((untilTs - now) / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/** Safely reads local CritterDex steps & seen/caught telemetry. */
export function readCritterdexStats(): { steps: number; seen: number; caught: number } {
  if (typeof window === 'undefined') return { steps: 0, seen: 0, caught: 0 };
  try {
    const raw = localStorage.getItem('critterdex:v1');
    if (!raw) return { steps: 0, seen: 0, caught: 0 };
    const dex = JSON.parse(raw) as { steps?: number; seen?: Record<string, unknown>; caught?: Record<string, unknown> };
    return {
      steps: typeof dex.steps === 'number' ? dex.steps : 0,
      seen: dex.seen && typeof dex.seen === 'object' ? Object.keys(dex.seen).length : 0,
      caught: dex.caught && typeof dex.caught === 'object' ? Object.keys(dex.caught).length : 0,
    };
  } catch {
    return { steps: 0, seen: 0, caught: 0 };
  }
}

const KNOWN_EGG_ICONS = new Set(['riolu', 'togepi', 'eevee', 'pichu', 'dratini', 'gible']);

export function getEggIconKey(speciesId: string): string {
  const slug = (speciesId || '').toLowerCase();
  return KNOWN_EGG_ICONS.has(slug) ? `egg_${slug}` : 'mystery_egg';
}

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

export function getTmIconKey(moveId: string): string {
  const slug = (moveId || '').toLowerCase();
  return KNOWN_TM_ICONS.has(slug) ? `tm_${slug}` : 'tm_aura_sphere';
}
