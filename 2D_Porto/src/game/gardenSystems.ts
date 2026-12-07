import type { BagItemKey } from './store';

export type GardenTab = 'farm' | 'blender' | 'poffin' | 'dex' | 'guild';
export type BerryId =
  | 'oran'
  | 'pecha'
  | 'sitrus'
  | 'lum'
  | 'cheri'
  | 'leppa'
  | 'kelpsy'
  | 'liechi'
  | 'salac'
  | 'starf';
export type PoffinFlavor = 'poffin_spicy' | 'poffin_sweet' | 'poffin_dry';
export type ContestCat = 'cool' | 'beauty' | 'cute' | 'smart' | 'tough';
export type GardenClimate = 'balanced' | 'drizzle' | 'sunbeam';
export type GardenUpgradeId =
  | 'auto_sprinkler'
  | 'copper_rotor'
  | 'royal_hive'
  | 'golden_sprayduck';
export type GardenMulchMode = 'none' | 'rich' | 'surprise';

export interface BerryStrain {
  id: BerryId;
  name: string;
  iconKey: string;
  bagGrant: 'oran_berry' | 'sitrus_berry';
  flavor: string;
  poffinAffinity: PoffinFlavor;
  color: string;
  yieldMin: number;
  yieldMax: number;
  sellPrice: number;
  isHybrid: boolean;
  parents?: [BerryId, BerryId];
  dexNote: string;
}

export const BERRY_STRAINS: BerryStrain[] = [
  {
    id: 'oran',
    name: 'Oran',
    iconKey: 'oran_berry',
    bagGrant: 'oran_berry',
    flavor: 'Dry/Fresh',
    poffinAffinity: 'poffin_dry',
    color: '#2563eb',
    yieldMin: 2,
    yieldMax: 4,
    sellPrice: 15,
    isHybrid: false,
    dexNote: 'Classic blue orchard berry — restores +25 HP in Bag or wild battle.',
  },
  {
    id: 'pecha',
    name: 'Pecha',
    iconKey: 'pecha_berry',
    bagGrant: 'oran_berry',
    flavor: 'Sweet',
    poffinAffinity: 'poffin_sweet',
    color: '#ec4899',
    yieldMin: 2,
    yieldMax: 4,
    sellPrice: 20,
    isHybrid: false,
    dexNote: 'Delicate pink peach berry — ideal Sweet Poffin base for Cute & Beauty.',
  },
  {
    id: 'sitrus',
    name: 'Sitrus',
    iconKey: 'sitrus_berry',
    bagGrant: 'sitrus_berry',
    flavor: 'Sweet/Gold',
    poffinAffinity: 'poffin_sweet',
    color: '#eab308',
    yieldMin: 2,
    yieldMax: 3,
    sellPrice: 35,
    isHybrid: false,
    dexNote: 'Prize golden berry — restores +60 HP in battle and fetches top ₽ at Mart.',
  },
  {
    id: 'lum',
    name: 'Lum',
    iconKey: 'lum_berry',
    bagGrant: 'sitrus_berry',
    flavor: 'Miracle Dry',
    poffinAffinity: 'poffin_dry',
    color: '#16a34a',
    yieldMin: 1,
    yieldMax: 3,
    sellPrice: 50,
    isHybrid: false,
    dexNote: 'Rare emerald miracle berry — creates top-tier Dry Miracle Poffins.',
  },
  {
    id: 'cheri',
    name: 'Cheri',
    iconKey: 'cheri_berry',
    bagGrant: 'oran_berry',
    flavor: 'Spicy',
    poffinAffinity: 'poffin_spicy',
    color: '#dc2626',
    yieldMin: 2,
    yieldMax: 4,
    sellPrice: 20,
    isHybrid: false,
    dexNote: 'Bright crimson berry — fiery Spicy flavor for Cool & Tough Contests.',
  },
  {
    id: 'leppa',
    name: 'Leppa',
    iconKey: 'leppa_berry',
    bagGrant: 'oran_berry',
    flavor: 'Spicy/PP',
    poffinAffinity: 'poffin_spicy',
    color: '#ea580c',
    yieldMin: 2,
    yieldMax: 4,
    sellPrice: 20,
    isHybrid: false,
    dexNote: 'Energizing sunset apple berry — sharpens Spicy Champion Poffins.',
  },
  {
    id: 'kelpsy',
    name: 'Kelpsy',
    iconKey: 'kelpsy_berry',
    bagGrant: 'sitrus_berry',
    flavor: 'Wonder Dry',
    poffinAffinity: 'poffin_dry',
    color: '#06b6d4',
    yieldMin: 1,
    yieldMax: 2,
    sellPrice: 75,
    isHybrid: true,
    parents: ['oran', 'pecha'],
    dexNote: 'Hybrid turquoise cultivar bred from Oran + Pecha. Elevates Dry Poffins & fetches ₽75!',
  },
  {
    id: 'liechi',
    name: 'Liechi',
    iconKey: 'liechi_berry',
    bagGrant: 'sitrus_berry',
    flavor: 'Spicy Supreme',
    poffinAffinity: 'poffin_spicy',
    color: '#f43f5e',
    yieldMin: 1,
    yieldMax: 2,
    sellPrice: 95,
    isHybrid: true,
    parents: ['cheri', 'leppa'],
    dexNote: 'Prize ruby hybrid bred from Cheri + Leppa. Supercharges Spicy Blender Poffins!',
  },
  {
    id: 'salac',
    name: 'Salac',
    iconKey: 'salac_berry',
    bagGrant: 'sitrus_berry',
    flavor: 'Sweet Supreme',
    poffinAffinity: 'poffin_sweet',
    color: '#84cc16',
    yieldMin: 1,
    yieldMax: 2,
    sellPrice: 95,
    isHybrid: true,
    parents: ['sitrus', 'pecha'],
    dexNote: 'Zesty lime hybrid bred from Sitrus + Pecha. Supercharges Sweet Sakura Poffins!',
  },
  {
    id: 'starf',
    name: 'Starf',
    iconKey: 'starf_berry',
    bagGrant: 'sitrus_berry',
    flavor: 'Rainbow Star',
    poffinAffinity: 'poffin_dry',
    color: '#a855f7',
    yieldMin: 1,
    yieldMax: 2,
    sellPrice: 160,
    isHybrid: true,
    parents: ['lum', 'sitrus'],
    dexNote: 'Legendary star-fruit hybrid (Lum + Sitrus)! Cooks Rainbow Poffins or boosts ALL Contest Stats by +18!',
  },
];

export const HYBRID_BERRY_IDS: BerryId[] = ['kelpsy', 'liechi', 'salac', 'starf'];

export function getBerryStrain(id: string): BerryStrain {
  return BERRY_STRAINS.find((s) => s.id === id) || BERRY_STRAINS[0];
}

export interface BerryMutationRecipe {
  id: string;
  parents: [BerryId, BerryId];
  result: BerryId;
  label: string;
}

export const BERRY_MUTATIONS: BerryMutationRecipe[] = [
  { id: 'mut_kelpsy', parents: ['oran', 'pecha'], result: 'kelpsy', label: 'Oran + Pecha → Kelpsy' },
  { id: 'mut_liechi', parents: ['cheri', 'leppa'], result: 'liechi', label: 'Cheri + Leppa → Liechi' },
  { id: 'mut_salac', parents: ['sitrus', 'pecha'], result: 'salac', label: 'Sitrus + Pecha → Salac' },
  { id: 'mut_starf', parents: ['lum', 'sitrus'], result: 'starf', label: 'Lum + Sitrus → Starf' },
];

/** Returns partner plot index sharing the same 2-row cedar raised bed (0<->3, 1<->4, 2<->5). */
export function getPartnerPlotIndex(plotIdx: number): number {
  const norm = ((plotIdx % 6) + 6) % 6;
  return (norm + 3) % 6;
}

/** Order-insensitive cross-pollination recipe lookup between two adjacent plots in a bed. */
export function findBedMutationRecipe(a: BerryId, b: BerryId): BerryMutationRecipe | null {
  if (a === b) return null;
  for (const r of BERRY_MUTATIONS) {
    const [p1, p2] = r.parents;
    if ((a === p1 && b === p2) || (a === p2 && b === p1)) {
      return r;
    }
  }
  return null;
}

export function computeMutationChance(hasSurpriseMulch: boolean, climate: GardenClimate): number {
  const base = 0.35;
  const mulchBonus = hasSurpriseMulch ? 0.5 : 0;
  const climateBonus = climate === 'sunbeam' ? 0.15 : 0;
  return Math.min(0.95, Number((base + mulchBonus + climateBonus).toFixed(2)));
}

export interface BedMutationStatus {
  bedIdx: 0 | 1 | 2;
  bedLabel: string;
  recipe: BerryMutationRecipe | null;
  active: boolean;
}

export function getBedMutationStatuses(
  plots: Array<{ strainId: BerryId; stage: number }>
): BedMutationStatus[] {
  const names = ['NW Bed (#1+#4)', 'NE Bed (#2+#5)', 'SW Bed (#3+#6)'];
  return ([0, 1, 2] as const).map((bedIdx) => {
    const pA = plots[bedIdx];
    const pB = plots[bedIdx + 3];
    const recipe = pA && pB ? findBedMutationRecipe(pA.strainId, pB.strainId) : null;
    const active = Boolean(recipe && pA.stage >= 1 && pB.stage >= 1);
    return {
      bedIdx,
      bedLabel: names[bedIdx],
      recipe,
      active,
    };
  });
}

export interface GardenClimateSpec {
  id: GardenClimate;
  name: string;
  badge: string;
  growMult: number;
  evapPerSec: number;
  regenPerSec: number;
  mutationBonus: number;
  desc: string;
}

export const GARDEN_CLIMATES: Record<GardenClimate, GardenClimateSpec> = {
  balanced: {
    id: 'balanced',
    name: 'Sunlit Dew',
    badge: 'BALANCED',
    growMult: 1.0,
    evapPerSec: 1.4,
    regenPerSec: 0,
    mutationBonus: 0,
    desc: 'Classic glasshouse equilibrium: steady growth and gentle moisture retention.',
  },
  drizzle: {
    id: 'drizzle',
    name: 'Sakura Drizzle',
    badge: '+MOISTURE',
    growMult: 1.0,
    evapPerSec: 0,
    regenPerSec: 4.0,
    mutationBonus: 0,
    desc: 'Fine canopy mist keeps every bed hydrated (+4% moisture/sec, 0 evaporation).',
  },
  sunbeam: {
    id: 'sunbeam',
    name: 'Golden Sunbeam',
    badge: '1.4× GROW +15% MUT',
    growMult: 1.4,
    evapPerSec: 2.1,
    regenPerSec: 0,
    mutationBonus: 0.15,
    desc: 'Warm skylights speed growth by 1.4× and add +15% hybrid cross-pollination odds.',
  },
};

export interface GardenUpgradeSpec {
  id: GardenUpgradeId;
  name: string;
  cost: number;
  iconKey: string;
  badge: string;
  desc: string;
}

export const GARDEN_UPGRADES: GardenUpgradeSpec[] = [
  {
    id: 'auto_sprinkler',
    name: 'Auto-Irrigator Nozzle',
    cost: 600,
    iconKey: 'sprayduck',
    badge: 'AUTO WATER',
    desc: 'Automatically hydrates any growing plot below 55% moisture back up to 85%.',
  },
  {
    id: 'copper_rotor',
    name: 'Copper Turbo Rotor',
    cost: 750,
    iconKey: 'poffin_spicy',
    badge: 'BLENDER PRO',
    desc: 'Widens Blender Gold Perfect zone (±0.43 rad) and boosts every hit by +350 RPM.',
  },
  {
    id: 'royal_hive',
    name: 'Royal Combee Queen Box',
    cost: 900,
    iconKey: 'combee_honey',
    badge: '2× HONEY',
    desc: 'Cuts Apiary cooldown in half (45s → 22s) and harvests +2× Combee Honey per cycle.',
  },
  {
    id: 'golden_sprayduck',
    name: 'Golden Sprayduck Heirloom',
    cost: 1100,
    iconKey: 'botanical_crest',
    badge: '+1 YIELD · +1 BLOOM',
    desc: 'Permanently grants +1 Berry yield on every harvest & unlocks 4/4 daily Celebi Time Blooms.',
  },
];

export interface GardenMilestoneStats {
  harvestedTotal: number;
  blendsCount: number;
  bestRpm: number;
  hybridsDiscovered: number;
  cultivarsDiscovered: number;
}

export interface GardenMilestoneSpec {
  id: string;
  title: string;
  reqDesc: string;
  money: number;
  bp: number;
  bagGrants: Array<{ key: BagItemKey; qty: number }>;
  bonusMulch?: number;
  keyItem?: string;
  rewardText: string;
  isUnlocked: (stats: GardenMilestoneStats) => boolean;
}

export const GARDEN_MILESTONES: GardenMilestoneSpec[] = [
  {
    id: 'garden_15_harvest',
    title: 'Sprout Keeper Charter',
    reqDesc: 'Harvest 15 total Berries',
    money: 300,
    bp: 3,
    bagGrants: [{ key: 'oran_berry', qty: 2 }],
    bonusMulch: 3,
    rewardText: '+₽300 + 3 BP + 2× Oran + 3× Rich Mulch',
    isUnlocked: (s) => s.harvestedTotal >= 15,
  },
  {
    id: 'garden_master_blend',
    title: 'Copper Sommelier Seal',
    reqDesc: 'Complete 3 Blends or hit 3,600+ RPM',
    money: 500,
    bp: 5,
    bagGrants: [
      { key: 'heart_scale', qty: 1 },
      { key: 'poffin_spicy', qty: 1 },
      { key: 'poffin_sweet', qty: 1 },
      { key: 'poffin_dry', qty: 1 },
    ],
    rewardText: '+₽500 + 5 BP + Heart Scale + 3× Poffins',
    isUnlocked: (s) => s.blendsCount >= 3 || s.bestRpm >= 3600,
  },
  {
    id: 'garden_2_hybrids',
    title: 'Crossbreed Botanist Prize',
    reqDesc: 'Discover 2+ Rare Hybrid Berries',
    money: 800,
    bp: 8,
    bagGrants: [
      { key: 'luxuryball', qty: 2 },
      { key: 'dawn_stone', qty: 1 },
    ],
    rewardText: '+₽800 + 8 BP + 2× Luxury Ball + Dawn Stone',
    isUnlocked: (s) => s.hybridsDiscovered >= 2,
  },
  {
    id: 'garden_botanist_crown',
    title: 'Grand Conservatory Crest',
    reqDesc: 'Discover all 10 Berries or harvest 100+',
    money: 1500,
    bp: 15,
    bagGrants: [{ key: 'star_piece', qty: 1 }],
    keyItem: 'botanical_crest',
    rewardText: '+₽1,500 + 15 BP + Star Piece + Botanical Crest',
    isUnlocked: (s) => s.cultivarsDiscovered >= 10 || s.harvestedTotal >= 100,
  },
];

export function getClaimableGardenMilestones(
  stats: GardenMilestoneStats,
  claimed: string[]
): GardenMilestoneSpec[] {
  const done = new Set(claimed || []);
  return GARDEN_MILESTONES.filter((m) => m.isUnlocked(stats) && !done.has(m.id));
}

export interface BlenderRecipeInfo {
  key: PoffinFlavor;
  isRainbow: boolean;
  hasGourmetHybrid: boolean;
  title: string;
  desc: string;
}

export function computeBlenderRecipe(slots: BerryId[]): BlenderRecipeInfo {
  const counts: Record<PoffinFlavor, number> = {
    poffin_spicy: 0,
    poffin_sweet: 0,
    poffin_dry: 0,
  };
  let hasGourmetHybrid = false;
  for (const sId of slots) {
    const st = getBerryStrain(sId);
    counts[st.poffinAffinity] += 1;
    if (st.isHybrid) hasGourmetHybrid = true;
  }

  if (slots.includes('starf')) {
    return {
      key: 'poffin_dry',
      isRainbow: true,
      hasGourmetHybrid: true,
      title: 'STARF RAINBOW BLEND',
      desc: 'Cooks ALL 3 Poffin flavors at once + bonus BP! (Starf Hybrid Specialty)',
    };
  }
  if (slots.includes('lum') || slots.includes('kelpsy') || counts.poffin_dry >= 2) {
    return {
      key: 'poffin_dry',
      isRainbow: false,
      hasGourmetHybrid,
      title: hasGourmetHybrid ? 'GOURMET DRY POFFIN' : 'DRY MIRACLE POFFIN',
      desc: 'Raises Smart & Beauty (+50% on Psychic/Grass/Electric Pokémon)!',
    };
  }
  if (counts.poffin_sweet >= counts.poffin_spicy && counts.poffin_sweet > 0) {
    return {
      key: 'poffin_sweet',
      isRainbow: false,
      hasGourmetHybrid,
      title: hasGourmetHybrid ? 'GOURMET SWEET POFFIN' : 'SWEET SAKURA POFFIN',
      desc: 'Raises Cute & Beauty (+50% on Water/Fairy/Normal Pokémon)!',
    };
  }
  return {
    key: 'poffin_spicy',
    isRainbow: false,
    hasGourmetHybrid,
    title: hasGourmetHybrid ? 'GOURMET SPICY POFFIN' : 'SPICY CHAMPION POFFIN',
    desc: 'Raises Cool & Tough (+50% on Fire/Fighting/Dragon Pokémon)!',
  };
}

export interface BlenderEvaluation {
  tier: 'master' | 'super' | 'tasty';
  gradeText: string;
  bagGrants: Array<{ key: BagItemKey; qty: number }>;
  money: number;
  bp: number;
  rewardSummary: string;
}

export function evaluateBlenderResult(
  slots: BerryId[],
  hits: Array<'perfect' | 'good' | 'miss'>,
  _finalRpm: number
): BlenderEvaluation {
  const rec = computeBlenderRecipe(slots);
  const perfects = hits.filter((h) => h === 'perfect').length;
  const goods = hits.filter((h) => h === 'good').length;
  const gourmetExtra = rec.hasGourmetHybrid ? 1 : 0;

  if (rec.isRainbow && perfects === 4) {
    return {
      tier: 'master',
      gradeText: '4/4 STARF RAINBOW MASTER! ★',
      bagGrants: [
        { key: 'poffin_spicy', qty: 3 },
        { key: 'poffin_sweet', qty: 3 },
        { key: 'poffin_dry', qty: 3 },
        { key: 'heart_scale', qty: 1 },
      ],
      money: 250,
      bp: 3,
      rewardSummary: '+3× Spicy, Sweet & Dry Poffins, +1× Heart Scale, +3 BP & +₽250!',
    };
  }

  if (perfects === 4) {
    const others: PoffinFlavor[] = (['poffin_spicy', 'poffin_sweet', 'poffin_dry'] as const).filter(
      (k) => k !== rec.key
    );
    return {
      tier: 'master',
      gradeText: '4/4 MASTER BLEND! ★',
      bagGrants: [
        { key: rec.key, qty: 3 + gourmetExtra },
        { key: others[0], qty: 1 },
        { key: others[1], qty: 1 },
        { key: 'heart_scale', qty: 1 },
      ],
      money: 150 + gourmetExtra * 60,
      bp: gourmetExtra,
      rewardSummary: `+${3 + gourmetExtra} ${rec.title}, +1 each other flavor, +1× Heart Scale & +₽${150 + gourmetExtra * 60}!`,
    };
  }

  if (perfects >= 2 || perfects + goods === 4) {
    const extraGrant: Array<{ key: BagItemKey; qty: number }> = rec.isRainbow
      ? [
          { key: 'poffin_spicy', qty: 2 },
          { key: 'poffin_sweet', qty: 2 },
          { key: 'poffin_dry', qty: 2 },
        ]
      : [
          { key: rec.key, qty: 3 + gourmetExtra },
          { key: 'pokeball', qty: 1 },
        ];
    return {
      tier: 'super',
      gradeText: rec.isRainbow ? 'STARF RAINBOW BLEND!' : 'SUPER GOLD BLEND!',
      bagGrants: extraGrant,
      money: gourmetExtra * 50,
      bp: rec.isRainbow ? 1 : 0,
      rewardSummary: rec.isRainbow
        ? '+2× Spicy, Sweet & Dry Poffins + 1 BP!'
        : `+${3 + gourmetExtra} ${rec.title} & +1× Poké Ball${gourmetExtra ? ' (+₽50)' : ''}!`,
    };
  }

  return {
    tier: 'tasty',
    gradeText: 'TASTY POFFIN',
    bagGrants: rec.isRainbow
      ? [
          { key: 'poffin_spicy', qty: 1 },
          { key: 'poffin_sweet', qty: 1 },
          { key: 'poffin_dry', qty: 1 },
        ]
      : [{ key: rec.key, qty: 2 + gourmetExtra }],
    money: 0,
    bp: 0,
    rewardSummary: rec.isRainbow
      ? '+1× Spicy, Sweet & Dry Poffin cooked!'
      : `+${2 + gourmetExtra} ${rec.title} cooked!`,
  };
}

export function getPreferredFlavor(type: string): { key: PoffinFlavor; label: string; stats: string } {
  const t = (type || '').toLowerCase();
  if (['fire', 'fighting', 'dragon', 'rock', 'dark'].includes(t)) {
    return { key: 'poffin_spicy', label: 'SPICY', stats: 'Cool & Tough' };
  }
  if (['water', 'fairy', 'normal', 'bug'].includes(t)) {
    return { key: 'poffin_sweet', label: 'SWEET', stats: 'Cute & Beauty' };
  }
  return { key: 'poffin_dry', label: 'DRY', stats: 'Smart & Beauty' };
}

export function computeGardenPoffinBoost(
  flavor: PoffinFlavor,
  pokemonType: string
): {
  isFav: boolean;
  primaryCat: ContestCat;
  primaryGain: number;
  secondaryCat: ContestCat;
  secondaryGain: number;
  bondGain: number;
} {
  const pref = getPreferredFlavor(pokemonType);
  const isFav = pref.key === flavor;
  const primaryGain = isFav ? 27 : 18;
  const secondaryGain = isFav ? 21 : 14;
  const bondGain = isFav ? 12 : 6;

  if (flavor === 'poffin_spicy') {
    return { isFav, primaryCat: 'cool', primaryGain, secondaryCat: 'tough', secondaryGain, bondGain };
  }
  if (flavor === 'poffin_sweet') {
    return { isFav, primaryCat: 'cute', primaryGain, secondaryCat: 'beauty', secondaryGain, bondGain };
  }
  return { isFav, primaryCat: 'smart', primaryGain, secondaryCat: 'beauty', secondaryGain, bondGain };
}

export function getGardenRank(harvested: number): { label: string; nextAt: number; tier: number } {
  if (harvested >= 150) return { label: 'BERRY MASTER', nextAt: 150, tier: 5 };
  if (harvested >= 80) return { label: 'BOTANIST', nextAt: 150, tier: 4 };
  if (harvested >= 40) return { label: 'GARDENER', nextAt: 80, tier: 3 };
  if (harvested >= 15) return { label: 'SPROUT', nextAt: 40, tier: 2 };
  return { label: 'SEEDLING', nextAt: 15, tier: 1 };
}

const GARDEVOIR_BLESSING_KEY = 'zulfan_garden_gardevoir_blessing_v1';

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

export function isGardevoirBlessingClaimedToday(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(GARDEVOIR_BLESSING_KEY) === todayUtc();
  } catch {
    return false;
  }
}

export function markGardevoirBlessingClaimedToday(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(GARDEVOIR_BLESSING_KEY, todayUtc());
  } catch {
    // ignore storage errors
  }
}
