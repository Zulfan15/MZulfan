/**
 * Canonical Gen 6+ (18-Type) Pokémon Type Effectiveness Chart,
 * Dual-Type Calculator, Species Dual-Type Registry & Party Matchup Analyzer.
 *
 * Pure module with zero DOM or circular imports — shared across:
 *  - Wild / Trainer / Colosseum / Dojo / Silph Spire / Day Care battle engines
 *  - Interactive Battle Field Guide Book (BattleBookModal)
 *  - Pokétch Type Calculator, Professor's Lab & Poké Center Party Scanner
 */

export type PokeType =
  | 'Normal'
  | 'Fire'
  | 'Water'
  | 'Grass'
  | 'Electric'
  | 'Ice'
  | 'Fighting'
  | 'Poison'
  | 'Ground'
  | 'Flying'
  | 'Psychic'
  | 'Bug'
  | 'Rock'
  | 'Ghost'
  | 'Dragon'
  | 'Dark'
  | 'Steel'
  | 'Fairy';

export const ALL_POKE_TYPES: readonly PokeType[] = [
  'Normal',
  'Fire',
  'Water',
  'Grass',
  'Electric',
  'Ice',
  'Fighting',
  'Poison',
  'Ground',
  'Flying',
  'Psychic',
  'Bug',
  'Rock',
  'Ghost',
  'Dragon',
  'Dark',
  'Steel',
  'Fairy',
] as const;

export interface PokeTypeMeta {
  id: PokeType;
  slug: string;
  color: string;
  darkText?: boolean;
  icon: string;
  nameId: string;
  nameEn: string;
  blurbId: string;
  blurbEn: string;
}

export const POKE_TYPE_META: Record<PokeType, PokeTypeMeta> = {
  Normal: {
    id: 'Normal',
    slug: 'normal',
    color: '#908c78',
    icon: '⭐',
    nameId: 'Normal',
    nameEn: 'Normal',
    blurbId: 'Netral di banyak duel, hanya lemah terhadap Fighting dan serangannya kebal (0×) terhadap Ghost.',
    blurbEn: 'Solid all-rounder; weak only to Fighting and completely unable to touch Ghost (0×).',
  },
  Fire: {
    id: 'Fire',
    slug: 'fire',
    color: '#e85838',
    icon: '🔥',
    nameId: 'Api',
    nameEn: 'Fire',
    blurbId: 'Membakar Grass, Ice, Bug & Steel (2×), tetapi padam oleh Water, Ground & Rock.',
    blurbEn: 'Burns Grass, Ice, Bug & Steel (2×), while vulnerable to Water, Ground & Rock.',
  },
  Water: {
    id: 'Water',
    slug: 'water',
    color: '#3b8be8',
    icon: '💧',
    nameId: 'Air',
    nameEn: 'Water',
    blurbId: 'Memadamkan Fire serta mengikis Ground & Rock (2×); hanya lemah dari Grass & Electric.',
    blurbEn: 'Extinguishes Fire and erodes Ground & Rock (2×); weak only to Grass & Electric.',
  },
  Grass: {
    id: 'Grass',
    slug: 'grass',
    color: '#48b048',
    icon: '🌿',
    nameId: 'Rumput',
    nameEn: 'Grass',
    blurbId: 'Menyerap Water, Ground & Rock (2×), namun rentan terhadap Fire, Ice, Poison, Flying & Bug.',
    blurbEn: 'Drains Water, Ground & Rock (2×), though checked by Fire, Ice, Poison, Flying & Bug.',
  },
  Electric: {
    id: 'Electric',
    slug: 'electric',
    color: '#e0ad18',
    darkText: true,
    icon: '⚡',
    nameId: 'Listrik',
    nameEn: 'Electric',
    blurbId: 'Menyetrum Water & Flying (2×) dengan cepat, namun Ground kebal total (0×) karena grounding!',
    blurbEn: 'Shocks Water & Flying (2×), but deals 0× immunity damage into Ground targets!',
  },
  Ice: {
    id: 'Ice',
    slug: 'ice',
    color: '#58c8e0',
    darkText: true,
    icon: '❄️',
    nameId: 'Es',
    nameEn: 'Ice',
    blurbId: 'Penghancur Dragon, Flying, Grass & Ground (4× melawan Garchomp/Rayquaza!), tapi rapuh di pertahanan.',
    blurbEn: 'Premier Dragon, Flying, Grass & Ground breaker (4× vs Garchomp & Rayquaza!), though fragile defensively.',
  },
  Fighting: {
    id: 'Fighting',
    slug: 'fighting',
    color: '#b83830',
    icon: '🥊',
    nameId: 'Petarung',
    nameEn: 'Fighting',
    blurbId: 'Menghantam Normal, Ice, Rock, Dark & Steel (2×), namun tinjunya menembus Ghost (0× Kebal).',
    blurbEn: 'Shatters Normal, Ice, Rock, Dark & Steel (2×), but cannot hit Ghost types (0×).',
  },
  Poison: {
    id: 'Poison',
    slug: 'poison',
    color: '#984098',
    icon: '☠️',
    nameId: 'Racun',
    nameEn: 'Poison',
    blurbId: 'Efektif menembus Grass & Fairy (2×), namun logam Steel kebal total (0×) terhadap toksin.',
    blurbEn: 'Top counter for Grass & Fairy (2×), completely blocked (0×) by Steel armor.',
  },
  Ground: {
    id: 'Ground',
    slug: 'ground',
    color: '#c8a048',
    icon: '🏜️',
    nameId: 'Tanah',
    nameEn: 'Ground',
    blurbId: 'Satu-satunya kelemahan murni Electric (2×) serta kuat atas Fire, Steel, Rock & Poison; tidak kena Flying (0×).',
    blurbEn: 'Crushes Electric, Fire, Steel, Rock & Poison (2×), while Flying targets evade it (0×).',
  },
  Flying: {
    id: 'Flying',
    slug: 'flying',
    color: '#7898e8',
    icon: '🪽',
    nameId: 'Terbang',
    nameEn: 'Flying',
    blurbId: 'Kebal terhadap serangan Ground (0×) dan unggul melawan Grass, Fighting & Bug; lemah Electric, Ice & Rock.',
    blurbEn: 'Immune to Ground moves (0×) and strong vs Grass, Fighting & Bug; weak to Electric, Ice & Rock.',
  },
  Psychic: {
    id: 'Psychic',
    slug: 'psychic',
    color: '#e04888',
    icon: '🔮',
    nameId: 'Psikis',
    nameEn: 'Psychic',
    blurbId: 'Menembus Fighting & Poison (2×), namun Dark kebal total (0×) dari serangan telepati.',
    blurbEn: 'Overwhelms Fighting & Poison (2×), while Dark minds are completely immune (0×).',
  },
  Bug: {
    id: 'Bug',
    slug: 'bug',
    color: '#88a828',
    icon: '🪲',
    nameId: 'Serangga',
    nameEn: 'Bug',
    blurbId: 'Tajam melawan Grass, Psychic & Dark (2×), namun banyak tipe lain dapat menahannya.',
    blurbEn: 'Slices through Grass, Psychic & Dark (2×), though resisted by seven types.',
  },
  Rock: {
    id: 'Rock',
    slug: 'rock',
    color: '#a88838',
    icon: '🪨',
    nameId: 'Batu',
    nameEn: 'Rock',
    blurbId: 'Menghancurkan Fire, Ice, Flying & Bug (2× — mematikan 4× untuk Charizard!); banyak kelemahan umum.',
    blurbEn: 'Crushes Fire, Ice, Flying & Bug (4× vs Charizard!), balanced by several common weaknesses.',
  },
  Ghost: {
    id: 'Ghost',
    slug: 'ghost',
    color: '#684898',
    icon: '👻',
    nameId: 'Hantu',
    nameEn: 'Ghost',
    blurbId: 'Kebal dari Normal & Fighting (0×), unggul lawan Psychic & sesama Ghost; tidak mempan ke Normal (0×).',
    blurbEn: 'Immune to Normal & Fighting (0×) and strong vs Psychic/Ghost; cannot hit Normal (0×).',
  },
  Dragon: {
    id: 'Dragon',
    slug: 'dragon',
    color: '#6048d8',
    icon: '🐉',
    nameId: 'Naga',
    nameEn: 'Dragon',
    blurbId: 'Tahan terhadap 4 elemen dasar (Fire/Water/Grass/Electric), namun Fairy kebal total (0×) jurus Naga!',
    blurbEn: 'Resists all four core elements, yet Fairy is completely immune (0×) to Dragon moves!',
  },
  Dark: {
    id: 'Dark',
    slug: 'dark',
    color: '#484048',
    icon: '🌑',
    nameId: 'Kegelapan',
    nameEn: 'Dark',
    blurbId: 'Kebal total dari Psychic (0×) dan menumbangkan Psychic/Ghost; lemah melawan Fighting, Bug & Fairy.',
    blurbEn: 'Completely immune to Psychic (0×) and punishes Psychic/Ghost; weak to Fighting, Bug & Fairy.',
  },
  Steel: {
    id: 'Steel',
    slug: 'steel',
    color: '#788898',
    icon: '🛡️',
    nameId: 'Baja',
    nameEn: 'Steel',
    blurbId: 'Tipe bertahan terbaik (10 resistensi + kebal Poison 0×) dan menghajar Fairy, Ice & Rock (2×).',
    blurbEn: 'Premier defensive wall (10 resistances + Poison 0× immunity) that crushes Fairy, Ice & Rock.',
  },
  Fairy: {
    id: 'Fairy',
    slug: 'fairy',
    color: '#e878a8',
    icon: '🧚',
    nameId: 'Peri',
    nameEn: 'Fairy',
    blurbId: 'Kebal total terhadap jurus Dragon (0×) dan unggul vs Dragon, Fighting & Dark; lemah Poison & Steel.',
    blurbEn: 'Completely immune to Dragon (0×) and hits Dragon, Fighting & Dark super effectively.',
  },
};

export interface TypeChartRow {
  superEffective: readonly PokeType[];
  notEffective: readonly PokeType[];
  immune: readonly PokeType[];
}

/**
 * Official Pokémon Gen 6+ 18×18 Type Effectiveness Matrix (Attacker -> Defender).
 */
export const TYPE_EFFECTIVENESS_MATRIX: Record<PokeType, TypeChartRow> = {
  Normal: {
    superEffective: [],
    notEffective: ['Rock', 'Steel'],
    immune: ['Ghost'],
  },
  Fire: {
    superEffective: ['Grass', 'Ice', 'Bug', 'Steel'],
    notEffective: ['Fire', 'Water', 'Rock', 'Dragon'],
    immune: [],
  },
  Water: {
    superEffective: ['Fire', 'Ground', 'Rock'],
    notEffective: ['Water', 'Grass', 'Dragon'],
    immune: [],
  },
  Grass: {
    superEffective: ['Water', 'Ground', 'Rock'],
    notEffective: ['Fire', 'Grass', 'Poison', 'Flying', 'Bug', 'Dragon', 'Steel'],
    immune: [],
  },
  Electric: {
    superEffective: ['Water', 'Flying'],
    notEffective: ['Electric', 'Grass', 'Dragon'],
    immune: ['Ground'],
  },
  Ice: {
    superEffective: ['Grass', 'Ground', 'Flying', 'Dragon'],
    notEffective: ['Fire', 'Water', 'Ice', 'Steel'],
    immune: [],
  },
  Fighting: {
    superEffective: ['Normal', 'Ice', 'Rock', 'Dark', 'Steel'],
    notEffective: ['Poison', 'Flying', 'Psychic', 'Bug', 'Fairy'],
    immune: ['Ghost'],
  },
  Poison: {
    superEffective: ['Grass', 'Fairy'],
    notEffective: ['Poison', 'Ground', 'Rock', 'Ghost'],
    immune: ['Steel'],
  },
  Ground: {
    superEffective: ['Fire', 'Electric', 'Poison', 'Rock', 'Steel'],
    notEffective: ['Grass', 'Bug'],
    immune: ['Flying'],
  },
  Flying: {
    superEffective: ['Grass', 'Fighting', 'Bug'],
    notEffective: ['Electric', 'Rock', 'Steel'],
    immune: [],
  },
  Psychic: {
    superEffective: ['Fighting', 'Poison'],
    notEffective: ['Psychic', 'Steel'],
    immune: ['Dark'],
  },
  Bug: {
    superEffective: ['Grass', 'Psychic', 'Dark'],
    notEffective: ['Fire', 'Fighting', 'Poison', 'Flying', 'Ghost', 'Steel', 'Fairy'],
    immune: [],
  },
  Rock: {
    superEffective: ['Fire', 'Ice', 'Flying', 'Bug'],
    notEffective: ['Fighting', 'Ground', 'Steel'],
    immune: [],
  },
  Ghost: {
    superEffective: ['Psychic', 'Ghost'],
    notEffective: ['Dark'],
    immune: ['Normal'],
  },
  Dragon: {
    superEffective: ['Dragon'],
    notEffective: ['Steel'],
    immune: ['Fairy'],
  },
  Dark: {
    superEffective: ['Psychic', 'Ghost'],
    notEffective: ['Fighting', 'Dark', 'Fairy'],
    immune: [],
  },
  Steel: {
    superEffective: ['Ice', 'Rock', 'Fairy'],
    notEffective: ['Fire', 'Water', 'Electric', 'Steel'],
    immune: [],
  },
  Fairy: {
    superEffective: ['Fighting', 'Dragon', 'Dark'],
    notEffective: ['Fire', 'Poison', 'Steel'],
    immune: [],
  },
};

const TYPE_LOOKUP = new Map<string, PokeType>(
  ALL_POKE_TYPES.map((t) => [t.toLowerCase(), t])
);

export function normalizePokeType(raw?: string | null): PokeType | null {
  if (!raw) return null;
  const clean = raw.trim().toLowerCase();
  if (!clean) return null;
  return TYPE_LOOKUP.get(clean) || null;
}

/** Splits slash-separated typings or combines (type1, type2) into 1–2 unique canonical PokeTypes. */
export function parseDefenderTypes(
  defType1?: string | null,
  defType2?: string | null
): PokeType[] {
  const out: PokeType[] = [];
  const pushFromStr = (str?: string | null) => {
    if (!str) return;
    for (const part of str.split('/')) {
      const norm = normalizePokeType(part);
      if (norm && !out.includes(norm)) {
        out.push(norm);
      }
    }
  };
  pushFromStr(defType1);
  pushFromStr(defType2);
  if (out.length === 0) out.push('Normal');
  return out.slice(0, 2);
}

/** Returns canonical single-type multiplier: 0, 0.5, 1, or 2. */
export function getSingleTypeMultiplier(moveType: string, defType: string): number {
  const atk = normalizePokeType(moveType);
  const def = normalizePokeType(defType);
  if (!atk || !def) return 1;
  const row = TYPE_EFFECTIVENESS_MATRIX[atk];
  if (row.immune.includes(def)) return 0;
  if (row.superEffective.includes(def)) return 2;
  if (row.notEffective.includes(def)) return 0.5;
  return 1;
}

/**
 * Computes canonical single- or dual-type Pokémon multiplier:
 * 0 | 0.25 | 0.5 | 1 | 2 | 4
 * Supports both `getDualTypeMultiplier('Fire', 'Water')`,
 * `getDualTypeMultiplier('Rock', 'Fire', 'Flying')`, and
 * `getDualTypeMultiplier('Ice', 'Dragon / Ground')`.
 */
export function getDualTypeMultiplier(
  moveType: string,
  defType1: string,
  defType2?: string | null
): number {
  const defenders = parseDefenderTypes(defType1, defType2);
  let mult = 1;
  for (const def of defenders) {
    mult *= getSingleTypeMultiplier(moveType, def);
  }
  return Math.round(mult * 100) / 100;
}

export type EffectivenessTier =
  | 'immune'
  | 'quad_resist'
  | 'resist'
  | 'neutral'
  | 'super'
  | 'quad_super';

export interface EffectivenessMeta {
  tier: EffectivenessTier;
  multiplier: number;
  shortTag: string;
  badgeEn: string;
  badgeId: string;
  battleLineEn: string;
  battleLineId: string;
  color: string;
  bgColor: string;
}

export function getEffectivenessMeta(multiplier: number): EffectivenessMeta {
  if (multiplier === 0) {
    return {
      tier: 'immune',
      multiplier: 0,
      shortTag: '0× IMMUNE',
      badgeEn: '0× IMMUNE',
      badgeId: '0× KEBAL',
      battleLineEn: "It doesn't affect the target!",
      battleLineId: 'Tidak mempan sama sekali (Kebal 0×)!',
      color: '#ffffff',
      bgColor: '#1e293b',
    };
  }
  if (multiplier <= 0.26) {
    return {
      tier: 'quad_resist',
      multiplier: 0.25,
      shortTag: '0.25× TINY',
      badgeEn: '0.25× DOUBLE RESIST',
      badgeId: '0.25× SANGAT TAHAN',
      battleLineEn: 'It barely scratched the target... (0.25×)',
      battleLineId: 'Sangat tidak efektif... (0.25×)',
      color: '#991b1b',
      bgColor: '#fee2e2',
    };
  }
  if (multiplier < 0.9) {
    return {
      tier: 'resist',
      multiplier: 0.5,
      shortTag: '0.5× LOW',
      badgeEn: '0.5× NOT VERY EFFECTIVE',
      badgeId: '0.5× KURANG EFEKTIF',
      battleLineEn: "It's not very effective...",
      battleLineId: 'Kurang efektif... (0.5×)',
      color: '#b45309',
      bgColor: '#fef3c7',
    };
  }
  if (multiplier >= 3.9) {
    return {
      tier: 'quad_super',
      multiplier: 4,
      shortTag: '4× ULTRA!',
      badgeEn: '4× ULTRA EFFECTIVE!',
      badgeId: '4× SANGAT TELAK!',
      battleLineEn: "It's ULTRA effective! (4×)",
      battleLineId: 'Serangan SANGAT TELAK! (4×)',
      color: '#b91c1c',
      bgColor: '#fde047',
    };
  }
  if (multiplier > 1.1) {
    return {
      tier: 'super',
      multiplier: 2,
      shortTag: '2× SUPER',
      badgeEn: '2× SUPER EFFECTIVE!',
      badgeId: '2× SUPER EFEKTIF!',
      battleLineEn: "It's super effective!",
      battleLineId: 'Super efektif! (2×)',
      color: '#15803d',
      bgColor: '#dcfce7',
    };
  }
  return {
    tier: 'neutral',
    multiplier: 1,
    shortTag: '1×',
    badgeEn: '1× NORMAL DAMAGE',
    badgeId: '1× DAMAGE NORMAL',
    battleLineEn: '',
    battleLineId: '',
    color: '#334155',
    bgColor: '#f1f5f9',
  };
}

export interface DefensiveTypeProfile {
  types: PokeType[];
  weak4x: PokeType[];
  weak2x: PokeType[];
  neutral: PokeType[];
  resist05x: PokeType[];
  resist025x: PokeType[];
  immune0x: PokeType[];
}

export function getDefensiveProfile(
  defType1: string,
  defType2?: string | null
): DefensiveTypeProfile {
  const types = parseDefenderTypes(defType1, defType2);
  const weak4x: PokeType[] = [];
  const weak2x: PokeType[] = [];
  const neutral: PokeType[] = [];
  const resist05x: PokeType[] = [];
  const resist025x: PokeType[] = [];
  const immune0x: PokeType[] = [];

  for (const atk of ALL_POKE_TYPES) {
    const mult = getDualTypeMultiplier(atk, types[0], types[1] || null);
    if (mult === 0) immune0x.push(atk);
    else if (mult >= 3.9) weak4x.push(atk);
    else if (mult > 1.1) weak2x.push(atk);
    else if (mult <= 0.26) resist025x.push(atk);
    else if (mult < 0.9) resist05x.push(atk);
    else neutral.push(atk);
  }

  return { types, weak4x, weak2x, neutral, resist05x, resist025x, immune0x };
}

export interface OffensiveTypeProfile {
  type: PokeType;
  superEffective: PokeType[];
  neutral: PokeType[];
  notEffective: PokeType[];
  immune: PokeType[];
}

export function getOffensiveProfile(atkType: string): OffensiveTypeProfile {
  const atk = normalizePokeType(atkType) || 'Normal';
  const row = TYPE_EFFECTIVENESS_MATRIX[atk];
  const superEffective = [...row.superEffective];
  const notEffective = [...row.notEffective];
  const immune = [...row.immune];
  const neutral = ALL_POKE_TYPES.filter(
    (d) => !superEffective.includes(d) && !notEffective.includes(d) && !immune.includes(d)
  );
  return { type: atk, superEffective, neutral, notEffective, immune };
}

export interface ImmunityGuideEntry {
  atkType: PokeType;
  defType: PokeType;
  reasonId: string;
  reasonEn: string;
  battleTipId: string;
  battleTipEn: string;
}

/** All 8 official Pokémon type immunities (0× damage). */
export const TYPE_IMMUNITIES_GUIDE: readonly ImmunityGuideEntry[] = [
  {
    atkType: 'Normal',
    defType: 'Ghost',
    reasonId: 'Serangan fisik biasa menembus tubuh roh Ghost tanpa menyentuhnya.',
    reasonEn: 'Ordinary physical attacks pass straight through spectral Ghost bodies.',
    battleTipId: 'Ganti Tackle / Hyper Beam dengan jurus Dark atau Ghost saat melawan Ghost.',
    battleTipEn: 'Switch away from Tackle / Hyper Beam to Dark or Ghost moves vs Ghost foes.',
  },
  {
    atkType: 'Fighting',
    defType: 'Ghost',
    reasonId: 'Pukulan dan tendangan bela diri tidak bisa menyentuh wujud arwah Ghost.',
    reasonEn: 'Martial strikes cannot make solid contact with ghostly spirits.',
    battleTipId: 'Lucario perlu Shadow Ball, Crunch, atau Metal Claw jika berhadapan dengan Giratina.',
    battleTipEn: 'Fighting leads need Dark/Ghost/Steel coverage against Giratina or Gengar.',
  },
  {
    atkType: 'Ghost',
    defType: 'Normal',
    reasonId: 'Energi spektral Ghost tidak dapat merasuki Pokémon Normal yang membumi.',
    reasonEn: 'Spectral energy passes harmlessly past grounded Normal-type Pokémon.',
    battleTipId: 'Snorlax & Arceus kebal Shadow Ball — gunakan jurus Fighting untuk menembus Normal.',
    battleTipEn: 'Snorlax & Arceus wall Ghost moves completely — use Fighting moves vs Normal.',
  },
  {
    atkType: 'Electric',
    defType: 'Ground',
    reasonId: 'Tanah langsung menyalurkan dan menetralkan tegangan listrik (grounding).',
    reasonEn: 'Earth naturally grounds and disperses electrical current.',
    battleTipId: 'Thunderbolt tidak mempan pada Garchomp & Groudon (0×)! Pakai Ice Beam atau Surf.',
    battleTipEn: 'Thunderbolt deals 0 damage to Garchomp & Groudon! Switch to Ice or Water.',
  },
  {
    atkType: 'Ground',
    defType: 'Flying',
    reasonId: 'Pokémon yang terbang di udara tidak terpengaruh gempa bumi di permukaan tanah.',
    reasonEn: 'Airborne Pokémon avoid seismic tremors shaking the ground below.',
    battleTipId: 'Earthquake gagal mengenai Charizard, Rayquaza & Lugia — pakai Rock, Ice, atau Electric.',
    battleTipEn: 'Earthquake misses Charizard, Rayquaza & Lugia — strike with Rock, Ice, or Electric.',
  },
  {
    atkType: 'Psychic',
    defType: 'Dark',
    reasonId: 'Pikiran licik dan aura gelap Dark sepenuhnya memblokir gelombang telepati Psychic.',
    reasonEn: 'Dark-type minds completely shrug off telekinetic and psychic waves.',
    battleTipId: 'Mewtwo & Gardevoir butuh Aura Sphere atau Moonblast saat melawan Darkrai & Tyranitar.',
    battleTipEn: 'Psychic aces should pack Fighting, Fairy, or Bug coverage vs Dark foes.',
  },
  {
    atkType: 'Dragon',
    defType: 'Fairy',
    reasonId: 'Kekuatan mitis Fairy menangkal sepenuhnya semburan energi kuno Dragon.',
    reasonEn: 'Mystical Fairy aura nullifies ancient draconic energy completely.',
    battleTipId: 'Moonblast kebal dari Dragon Pulse dan langsung memukul Dragon 2× Super Effective!',
    battleTipEn: 'Gardevoir & Togetic wall Dragon moves for 0 damage while hitting back 2×!',
  },
  {
    atkType: 'Poison',
    defType: 'Steel',
    reasonId: 'Armor baja padat mencegah racun atau asam meresap ke dalam tubuh Steel.',
    reasonEn: 'Solid metallic plating prevents toxins and acid from corroding the body.',
    battleTipId: 'Lawan Eternatus yang memakai racun dengan Dialga atau Lucario (Steel)!',
    battleTipEn: 'Pivot into Steel partners like Dialga or Lucario to absorb Poison moves.',
  },
] as const;

export interface SpeciesTyping {
  type: PokeType;
  secondaryType?: PokeType;
}

/** Canonical Primary + Secondary Types for Zulfan's Town Pokémon, Legendaries, Bosses & Critters. */
export const SPECIES_TYPING_MAP: Record<string, SpeciesTyping> = {
  // Starters & Signature Lineups
  riolu: { type: 'Fighting' },
  lucario: { type: 'Fighting', secondaryType: 'Steel' },
  charmeleon: { type: 'Fire' },
  charizard: { type: 'Fire', secondaryType: 'Flying' },
  samurott: { type: 'Water' },

  // Legendaries & Overworld Encounters
  arceus: { type: 'Normal' },
  dialga: { type: 'Steel', secondaryType: 'Dragon' },
  palkia: { type: 'Water', secondaryType: 'Dragon' },
  giratina: { type: 'Ghost', secondaryType: 'Dragon' },
  reshiram: { type: 'Dragon', secondaryType: 'Fire' },
  zekrom: { type: 'Dragon', secondaryType: 'Electric' },
  rayquaza: { type: 'Dragon', secondaryType: 'Flying' },
  groudon: { type: 'Ground' },
  kyogre: { type: 'Water' },
  lugia: { type: 'Psychic', secondaryType: 'Flying' },
  mewtwo: { type: 'Psychic' },
  darkrai: { type: 'Dark' },
  necrozma: { type: 'Psychic', secondaryType: 'Steel' },
  lunala: { type: 'Psychic', secondaryType: 'Ghost' },
  solgaleo: { type: 'Psychic', secondaryType: 'Steel' },
  latios: { type: 'Dragon', secondaryType: 'Psychic' },
  latias: { type: 'Dragon', secondaryType: 'Psychic' },
  kyurem: { type: 'Dragon', secondaryType: 'Ice' },
  eternatus: { type: 'Poison', secondaryType: 'Dragon' },
  koraidon: { type: 'Fighting', secondaryType: 'Dragon' },
  regigigas: { type: 'Normal' },
  urshifu: { type: 'Fighting', secondaryType: 'Water' },
  celebi: { type: 'Psychic', secondaryType: 'Grass' },

  // Fossils, Pseudo-Legendaries, Dojo & Day Care Species
  omanyte: { type: 'Rock', secondaryType: 'Water' },
  omastar: { type: 'Rock', secondaryType: 'Water' },
  kabuto: { type: 'Rock', secondaryType: 'Water' },
  kabutops: { type: 'Rock', secondaryType: 'Water' },
  aerodactyl: { type: 'Rock', secondaryType: 'Flying' },
  gible: { type: 'Dragon', secondaryType: 'Ground' },
  garchomp: { type: 'Dragon', secondaryType: 'Ground' },
  tyranitar: { type: 'Rock', secondaryType: 'Dark' },
  empoleon: { type: 'Water', secondaryType: 'Steel' },
  gyarados: { type: 'Water', secondaryType: 'Flying' },
  snorlax: { type: 'Normal' },
  archaludon: { type: 'Steel', secondaryType: 'Dragon' },
  salamence: { type: 'Dragon', secondaryType: 'Flying' },
  greattusk: { type: 'Ground', secondaryType: 'Fighting' },
  gougingfire: { type: 'Fire', secondaryType: 'Dragon' },
  pichu: { type: 'Electric' },
  pikachu: { type: 'Electric' },
  raichu: { type: 'Electric' },
  eevee: { type: 'Normal' },
  vaporeon: { type: 'Water' },
  jolteon: { type: 'Electric' },
  flareon: { type: 'Fire' },
  espeon: { type: 'Psychic' },
  magnemite: { type: 'Electric', secondaryType: 'Steel' },
  magneton: { type: 'Electric', secondaryType: 'Steel' },
  magnezone: { type: 'Electric', secondaryType: 'Steel' },
  togepi: { type: 'Fairy' },
  togetic: { type: 'Fairy', secondaryType: 'Flying' },
  dratini: { type: 'Dragon' },
  dragonite: { type: 'Dragon', secondaryType: 'Flying' },
  porygon: { type: 'Normal' },
  porygon2: { type: 'Normal' },
  metang: { type: 'Steel', secondaryType: 'Psychic' },
  metagross: { type: 'Steel', secondaryType: 'Psychic' },
  gardevoir: { type: 'Psychic', secondaryType: 'Fairy' },
  chimecho: { type: 'Psychic' },
  tentacool: { type: 'Water', secondaryType: 'Poison' },
  wingull: { type: 'Water', secondaryType: 'Flying' },
  mantine: { type: 'Water', secondaryType: 'Flying' },
  chinchou: { type: 'Water', secondaryType: 'Electric' },
  staryu: { type: 'Water' },
  lapras: { type: 'Water', secondaryType: 'Ice' },
  corsola: { type: 'Water', secondaryType: 'Rock' },
  shellder: { type: 'Water' },
  krabby: { type: 'Water' },
  wailmer: { type: 'Water' },
  rotom: { type: 'Electric', secondaryType: 'Ghost' },
  xurkitree: { type: 'Electric' },
  deoxys: { type: 'Psychic' },

  // 12 Regional Critterdex Species
  sparkbit: { type: 'Electric' },
  pythorn: { type: 'Grass' },
  delphino: { type: 'Water' },
  leafleat: { type: 'Grass' },
  kafkoi: { type: 'Water' },
  redisaur: { type: 'Fire' },
  torchling: { type: 'Fire' },
  postgrub: { type: 'Bug' },
  yolowl: { type: 'Psychic', secondaryType: 'Flying' },
  firewyrm: { type: 'Steel', secondaryType: 'Fire' },
  angklung: { type: 'Normal' },
  garudrake: { type: 'Dragon', secondaryType: 'Flying' },
};

const FORM_NAME_TYPING_OVERRIDES: Record<string, SpeciesTyping> = {
  'mega charizard x': { type: 'Fire', secondaryType: 'Dragon' },
  'hisuian samurott': { type: 'Water', secondaryType: 'Dark' },
  'mega gyarados': { type: 'Water', secondaryType: 'Dark' },
  'mega gardevoir': { type: 'Psychic', secondaryType: 'Fairy' },
  'mega lucario': { type: 'Fighting', secondaryType: 'Steel' },
  'mega aerodactyl': { type: 'Rock', secondaryType: 'Flying' },
  'mega garchomp': { type: 'Dragon', secondaryType: 'Ground' },
  'mega tyranitar': { type: 'Rock', secondaryType: 'Dark' },
  'mega salamence': { type: 'Dragon', secondaryType: 'Flying' },
  'primal groudon': { type: 'Ground', secondaryType: 'Fire' },
  'apex arceus': { type: 'Psychic' },
};

/**
 * Resolves canonical single or dual typing for any Pokémon / form / Critter / legacy save entry.
 * Always keeps primary & secondary distinct, and preserves explicit variant typings (e.g. Apex Arceus).
 */
export function resolveSpeciesTyping(
  speciesId?: string | null,
  fallbackType?: string | null,
  fallbackSecondaryType?: string | null,
  formName?: string | null
): SpeciesTyping {
  const cleanName = (formName || '').toLowerCase().trim();
  if (cleanName && FORM_NAME_TYPING_OVERRIDES[cleanName]) {
    return { ...FORM_NAME_TYPING_OVERRIDES[cleanName] };
  }

  const parsedFallback = parseDefenderTypes(fallbackType, fallbackSecondaryType);
  const cleanSpecies = (speciesId || '')
    .toLowerCase()
    .trim()
    .replace(/^(swarm-|roaming-|wt_)/, '')
    .replace('-roaming', '');

  const mapped = SPECIES_TYPING_MAP[cleanSpecies];
  if (mapped) {
    // Allow explicit variant primary overrides like Apex Arceus (Psychic) if no secondary was mapped
    if (fallbackType && !fallbackSecondaryType) {
      const fbNorm = normalizePokeType(fallbackType);
      if (cleanSpecies === 'arceus' && fbNorm && fbNorm !== 'Normal') {
        return { type: fbNorm };
      }
    }
    return { ...mapped };
  }

  return {
    type: parsedFallback[0] || 'Normal',
    ...(parsedFallback[1] && parsedFallback[1] !== parsedFallback[0]
      ? { secondaryType: parsedFallback[1] }
      : {}),
  };
}

export interface PartyMatchupMember {
  name: string;
  speciesId: string;
  type: string;
  secondaryType?: string;
  moves: string[];
}

export interface PartyWeaknessSummary {
  atkType: PokeType;
  weakCount: number;
  quadWeakCount: number;
  resistCount: number;
  immuneCount: number;
}

export interface PartyMatchupReport {
  partySize: number;
  coveredTypes: PokeType[];
  uncoveredTypes: PokeType[];
  weaknesses: PartyWeaknessSummary[];
  immunitiesCovered: PokeType[];
  recommendedCoverageTypes: PokeType[];
  balanceScore: number;
}

/**
 * Analyzes an entire party's offensive move coverage & defensive single/dual-type profiles
 * across all 18 Pokémon types.
 */
export function analyzePartyMatchups(
  party: ReadonlyArray<PartyMatchupMember>,
  movesDb: Record<string, { type: PokeType; power: number }>
): PartyMatchupReport {
  if (!party || party.length === 0) {
    return {
      partySize: 0,
      coveredTypes: [],
      uncoveredTypes: [...ALL_POKE_TYPES],
      weaknesses: [],
      immunitiesCovered: [],
      recommendedCoverageTypes: ['Water', 'Ice', 'Ground', 'Fairy'],
      balanceScore: 0,
    };
  }

  const offensiveMoveTypes = new Set<PokeType>();
  const resolvedTeam = party.map((m) => {
    for (const mid of m.moves || []) {
      const mv = movesDb[mid];
      if (mv && mv.power > 0) offensiveMoveTypes.add(mv.type);
    }
    const typing = resolveSpeciesTyping(m.speciesId, m.type, m.secondaryType, m.name);
    return { member: m, typing };
  });

  const coveredTypes: PokeType[] = [];
  const uncoveredTypes: PokeType[] = [];
  for (const def of ALL_POKE_TYPES) {
    let hitSuper = false;
    for (const atk of offensiveMoveTypes) {
      if (getSingleTypeMultiplier(atk, def) >= 2) {
        hitSuper = true;
        break;
      }
    }
    if (hitSuper) coveredTypes.push(def);
    else uncoveredTypes.push(def);
  }

  const weaknesses: PartyWeaknessSummary[] = [];
  const immunitiesCovered: PokeType[] = [];
  for (const atk of ALL_POKE_TYPES) {
    let weakCount = 0;
    let quadWeakCount = 0;
    let resistCount = 0;
    let immuneCount = 0;
    for (const { typing } of resolvedTeam) {
      const mult = getDualTypeMultiplier(atk, typing.type, typing.secondaryType);
      if (mult === 0) immuneCount += 1;
      else if (mult >= 3.9) {
        weakCount += 1;
        quadWeakCount += 1;
      } else if (mult > 1.1) {
        weakCount += 1;
      } else if (mult < 0.9) {
        resistCount += 1;
      }
    }
    if (immuneCount > 0) immunitiesCovered.push(atk);
    if (weakCount > 0) {
      weaknesses.push({ atkType: atk, weakCount, quadWeakCount, resistCount, immuneCount });
    }
  }

  weaknesses.sort((a, b) => {
    if (b.weakCount !== a.weakCount) return b.weakCount - a.weakCount;
    if (b.quadWeakCount !== a.quadWeakCount) return b.quadWeakCount - a.quadWeakCount;
    return a.resistCount - b.resistCount;
  });

  // Rank attacking types by how many uncovered defending types they hit 2×
  const recommendedCoverageTypes = ALL_POKE_TYPES.filter((t) => !offensiveMoveTypes.has(t))
    .map((atk) => ({
      atk,
      hits: uncoveredTypes.filter((u) => getSingleTypeMultiplier(atk, u) >= 2).length,
    }))
    .filter((entry) => entry.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 4)
    .map((e) => e.atk);

  const covScore = (coveredTypes.length / ALL_POKE_TYPES.length) * 65;
  const worstOverlap = weaknesses[0]?.weakCount || 0;
  const defPenalty = Math.max(0, worstOverlap - 1) * 7;
  const balanceScore = Math.max(
    10,
    Math.min(100, Math.round(covScore + 25 + Math.min(10, immunitiesCovered.length * 4) - defPenalty))
  );

  return {
    partySize: party.length,
    coveredTypes,
    uncoveredTypes,
    weaknesses,
    immunitiesCovered,
    recommendedCoverageTypes,
    balanceScore,
  };
}
