/**
 * Bilingual (English / Indonesian, default English) content, localized UI dictionary,
 * Dual-Type Boss presets, Battle Mechanics guide, Roster Counter Finder,
 * Live Damage Range Estimator, and Interactive Battle Quiz Engine for BattleBookModal.
 */

import {
  ALL_POKE_TYPES,
  TYPE_IMMUNITIES_GUIDE,
  getDefensiveProfile,
  getDualTypeMultiplier,
  getEffectivenessMeta,
  getSingleTypeMultiplier,
  resolveSpeciesTyping,
  type PokeType,
} from './pokemonTypeChart';
import { calculatePokemonBattleDamage, hasDualStab } from './battleEngine';
import { getTerrainTypeModifier, type ArenaTerrainId } from './arenaSystems';

export type BattleBookLang = 'id' | 'en';
export type BattleBookTabId =
  | 'chart'
  | 'immunities'
  | 'mechanics'
  | 'party'
  | 'moves'
  | 'bosses'
  | 'quiz';

export interface DualText {
  id: string;
  en: string;
}

export interface DualTypePreset {
  id: string;
  speciesId: string;
  name: string;
  role: DualText;
  type: PokeType;
  secondaryType?: PokeType;
  icon: string;
  note: DualText;
}

export interface BattleMechanicCard {
  id: string;
  icon: string;
  accent: string;
  badge: DualText;
  title: DualText;
  formula: string;
  summary: DualText;
  tips: DualText[];
}

export interface BookTabMeta {
  id: BattleBookTabId;
  icon: string;
  label: DualText;
}

export const BOOK_TABS: BookTabMeta[] = [
  { id: 'chart', icon: '◆', label: { en: 'Type Sim', id: 'Simulasi' } },
  { id: 'immunities', icon: '✦', label: { en: '0× & 4×', id: '0× & 4×' } },
  { id: 'mechanics', icon: '▸', label: { en: 'Mechanics', id: 'Rumus' } },
  { id: 'party', icon: '★', label: { en: 'Team Scan', id: 'Tim Saya' } },
  { id: 'moves', icon: '◆', label: { en: 'Moves', id: 'Jurus' } },
  { id: 'bosses', icon: '★', label: { en: 'Bosses', id: 'Boss' } },
  { id: 'quiz', icon: '▸', label: { en: 'Quiz', id: 'Kuis' } },
];

export const BOOK_UI_TEXT = {
  en: {
    modalTitle: 'POKÉDEX BATTLE GUIDE',
    modalSubtitle: '18-TYPE MATRIX · DUAL-TYPE 4× · 0× IMMUNITIES · COLOSSEUM DOSSIER',
    midBattleTag: 'LIVE BATTLE',
    closeBtn: 'Close',
    atkLabel: 'ATTACKING TYPE',
    def1Label: 'DEFENDER 1',
    def2Label: 'DEFENDER 2 (DUAL)',
    monoNone: '— MONO-TYPE —',
    presetsTitle: 'BOSS & SIGNATURE TARGETS',
    swapTypesBtn: '⇄ SWAP',
    syncLeadBtn: '★ SYNC LEAD',
    simResultLabel: 'MATCHUP READOUT',
    damageEstTitle: 'DAMAGE ESTIMATOR',
    estPowerLabel: 'PWR',
    estLevelLabel: 'LV',
    estTerrainLabel: 'TERRAIN',
    estStabToggle: 'STAB 1.25×',
    estCritToggle: 'CRIT 1.5×',
    estGuardToggle: 'GUARD -55%',
    estRangeUnit: 'HP EST.',
    estImmuneNote: '0× IMMUNE — DEALS ZERO DAMAGE',
    countersTitle: 'BEST ROSTER COUNTERS',
    countersPartyLabel: 'PARTY',
    countersBoxLabel: 'PC BOX',
    countersEmpty: 'No Pokémon in Party — visit Prof. Zulfan’s Lab!',
    countersNoHit: 'NO DAMAGING MOVE',
    threatTakenLabel: 'MAX FOE HIT:',
    defBreakdownTitle: 'DEFENSIVE PROFILE',
    offBreakdownTitle: 'OFFENSIVE REACH',
    bucket4x: '4× QUAD WEAK',
    bucket2x: '2× SUPER WEAK',
    bucket05x: '0.5× RESIST',
    bucket025x: '0.25× DOUBLE RESIST',
    bucket0x: '0× IMMUNE',
    bucketEmpty: 'NONE',
    matrixTitle: '18 × 18 TYPE MATRIX (CLICK CELL TO SIMULATE)',
    matrixRowCol: 'ATK \\ DEF',
    immunitiesIntro:
      'Canonical Pokémon battles enforce 8 strict 0× IMMUNITIES — never 0.5× or 1 HP. If either Dual-Type is immune, the entire strike deals 0 damage.',
    simulateBtn: '▸ SIM',
    quadIntro:
      'When both defender types share a weakness (2× × 2×), damage stacks into a devastating 4× QUAD HIT!',
    typeGlossaryTitle: '18-TYPE BATTLE IDENTITY GLOSSARY',
    mechanicsIntro:
      'Every battle mode (Wild, Trainer, Silph Spire, Dojo, Colosseum & Tower) shares one unified Pokémon combat engine:',
    pipelineTitle: 'DAMAGE CALCULATION PIPELINE',
    partyIntro:
      'Live diagnostic of your active 6-slot Party: shared weaknesses, 0× immunities, PC Box defensive swaps & Dojo Tutor coverage.',
    partyEmpty: 'Party is empty. Choose a starter at Prof. Zulfan’s Lab or catch a wild Pokémon!',
    partyInspectBtn: '▸ INSPECT',
    partyCoverageTitle: 'OFFENSIVE COVERAGE',
    partySharedWeakTitle: 'SHARED TEAM WEAKNESSES',
    partyTeamImmunitiesTitle: 'TEAM 0× IMMUNITIES',
    partyNoSharedWeak: 'Balanced squad! Zero shared weaknesses across 2+ party members.',
    boxRescueTitle: 'PC BOX RESCUE SWAPS',
    boxRescueNone: 'No PC Box partner resists the top shared weakness yet.',
    tutorRecTitle: 'RECOMMENDED DOJO TUTOR MOVES (/dev)',
    movesIntro:
      'Filter, sort, and inspect all moves by Element, Category (PHY / SPC / STA), Power, Accuracy, and 2× targets.',
    movesSearchPlaceholder: 'Search move name, type, or effect...',
    allTypes: 'ALL (18)',
    catAll: 'ALL',
    sortDefault: 'Default',
    sortPower: 'Highest Power',
    sortAcc: 'Accuracy %',
    sortName: 'Name A–Z',
    showingMovesCount: 'SHOWING',
    knownByLabel: 'KNOWN BY:',
    hits2xLabel: '2× HITS:',
    immuneToLabel: '0× BLOCKED:',
    bossesIntro:
      'Colosseum League Champions, 6 Legendary Raid Bosses, Arena Terrains & Armory Relics. Press ▸ COUNTER on any boss to test your roster!',
    leagueRosterTitle: 'COLOSSEUM LEAGUE GAUNTLET (3 ROUNDS)',
    raidBossPoolTitle: 'LEGENDARY BOSS RAIDS (6 TITANS)',
    terrainsTitle: 'ARENA TERRAINS & WEATHER',
    relicsTitle: 'ARMORY HELD RELICS (BP GEAR)',
    counterSimBtn: '▸ COUNTER',
    bossSlainBadge: 'SLAIN',
    bossUnlockedBadge: 'OPEN',
    bossLockedBadge: 'LOCKED',
    relicOwnedBadge: 'OWNED',
    enrageNote: 'ENRAGE ≤45% HP (+18% ATK)',
    quizIntro:
      'Trainer’s School Type & Immunity Drill. Reach a 5-answer streak 1×/day for a +₽50 Study Bonus!',
    quizRankLabel: 'RANK',
    quizStreakLabel: 'STREAK',
    quizBestLabel: 'BEST',
    quizAccLabel: 'SCORE',
    quizNextBtn: 'NEXT ▸',
    quizSimCheckBtn: '▸ OPEN IN SIM',
    quizDailyBonusAwarded: '5-STREAK STUDY BONUS: +₽50 CLAIMED!',
    shortcutHint: 'KEYS: [1-7] TABS · [L] EN/ID · [/] SEARCH MOVES · [ESC] CLOSE',
  },
  id: {
    modalTitle: 'POKÉDEX PANDUAN BATTLE',
    modalSubtitle: 'MATRIKS 18 TIPE · DUAL-TYPE 4× · KEBAL 0× · DOSSIER COLOSSEUM',
    midBattleTag: 'BATTLE AKTIF',
    closeBtn: 'Tutup',
    atkLabel: 'TIPE PENYERANG',
    def1Label: 'BERTAHAN 1',
    def2Label: 'BERTAHAN 2 (DUAL)',
    monoNone: '— MONO-TYPE —',
    presetsTitle: 'TARGET BOSS & UNGGULAN',
    swapTypesBtn: '⇄ TUKAR',
    syncLeadBtn: '★ SINKRON LEAD',
    simResultLabel: 'HASIL EFEKTIVITAS',
    damageEstTitle: 'ESTIMATOR DAMAGE',
    estPowerLabel: 'PWR',
    estLevelLabel: 'LV',
    estTerrainLabel: 'MEDAN',
    estStabToggle: 'STAB 1.25×',
    estCritToggle: 'CRIT 1.5×',
    estGuardToggle: 'GUARD -55%',
    estRangeUnit: 'EST. HP',
    estImmuneNote: 'KEBAL 0× — DAMAGE NOL TOTAL',
    countersTitle: 'COUNTER TERBAIK DARI TIM',
    countersPartyLabel: 'PARTY',
    countersBoxLabel: 'PC BOX',
    countersEmpty: 'Tim kosong — ambil starter di Lab Prof. Zulfan!',
    countersNoHit: 'TANPA JURUS SERANG',
    threatTakenLabel: 'BALASAN MAKS:',
    defBreakdownTitle: 'PROFIL PERTAHANAN',
    offBreakdownTitle: 'JANGKAUAN SERANG',
    bucket4x: '4× SANGAT LEMAH',
    bucket2x: '2× SUPER LEMAH',
    bucket05x: '0.5× TAHAN',
    bucket025x: '0.25× SANGAT TAHAN',
    bucket0x: '0× KEBAL',
    bucketEmpty: 'TIDAK ADA',
    matrixTitle: 'MATRIKS 18 × 18 TIPE (KLIK SEL UNTUK SIMULASI)',
    matrixRowCol: 'ATK \\ DEF',
    immunitiesIntro:
      'Aturan Pokémon resmi memiliki 8 KEBAL 0× mutlak — bukan 0.5× atau 1 HP! Jika salah satu Dual-Type kebal, total serangan bernilai 0.',
    simulateBtn: '▸ SIM',
    quadIntro:
      'Jika kedua tipe target lemah terhadap 1 elemen (2× × 2×), multiplier menjadi 4× SANGAT TELAK!',
    typeGlossaryTitle: 'KAMUS SINGKAT 18 TIPE',
    mechanicsIntro:
      'Seluruh mode battle (Wild, Trainer, Silph Spire, Dojo, Colosseum & Tower) berjalan di atas satu mesin rumus terpadu:',
    pipelineTitle: 'ALUR KALKULASI DAMAGE',
    partyIntro:
      'Diagnostik tim aktif (6 slot): kelemahan bersama, kekebalan 0×, saran tukar PC Box & Move Tutor Dojo.',
    partyEmpty: 'Tim masih kosong. Ambil starter di Lab Prof. Zulfan atau tangkap Pokémon liar!',
    partyInspectBtn: '▸ CEK',
    partyCoverageTitle: 'JANGKAUAN SERANG TIM',
    partySharedWeakTitle: 'KELEMAHAN BERSAMA TIM',
    partyTeamImmunitiesTitle: 'KEKEBALAN 0× TIM',
    partyNoSharedWeak: 'Tim seimbang! Tidak ada 2+ anggota yang lemah terhadap elemen yang sama.',
    boxRescueTitle: 'CADANGAN PENYELAMAT PC BOX',
    boxRescueNone: 'Belum ada Pokémon di PC Box yang menahan kelemahan teratas tim.',
    tutorRecTitle: 'REKOMENDASI MOVE TUTOR DOJO (/dev)',
    movesIntro:
      'Cari, urutkan, dan filter semua jurus berdasarkan Elemen, Kategori (PHY / SPC / STA), Power, Akurasi & target 2×.',
    movesSearchPlaceholder: 'Cari nama jurus, tipe, atau efek...',
    allTypes: 'SEMUA (18)',
    catAll: 'SEMUA',
    sortDefault: 'Urutan Baku',
    sortPower: 'Power Tertinggi',
    sortAcc: 'Akurasi %',
    sortName: 'Nama A–Z',
    showingMovesCount: 'TAMPIL',
    knownByLabel: 'DIMILIKI:',
    hits2xLabel: '2× EFEKTIF:',
    immuneToLabel: '0× KEBAL:',
    bossesIntro:
      'Dossier Colosseum League, 6 Legendary Raid Boss, Arena Terrain & Armory Relics. Tekan ▸ COUNTER untuk menguji timmu!',
    leagueRosterTitle: 'LIGA COLOSSEUM (3 RONDE)',
    raidBossPoolTitle: 'LEGENDARY BOSS RAIDS (6 TITAN)',
    terrainsTitle: 'MEDAN & CUACA ARENA',
    relicsTitle: 'ARMORY HELD RELICS (ITEM BP)',
    counterSimBtn: '▸ COUNTER',
    bossSlainBadge: 'KALAH',
    bossUnlockedBadge: 'TERBUKA',
    bossLockedBadge: 'TERKUNCI',
    relicOwnedBadge: 'DIMILIKI',
    enrageNote: 'ENRAGE ≤45% HP (+18% ATK)',
    quizIntro:
      'Latihan Tipe & Kekebalan Trainer’s School. Raih 5 jawaban benar beruntun 1×/hari untuk bonus +₽50!',
    quizRankLabel: 'PERINGKAT',
    quizStreakLabel: 'STREAK',
    quizBestLabel: 'REKOR',
    quizAccLabel: 'SKOR',
    quizNextBtn: 'LANJUT ▸',
    quizSimCheckBtn: '▸ BUKA DI SIM',
    quizDailyBonusAwarded: 'BONUS 5-STREAK DIKLAIM: +₽50!',
    shortcutHint: 'TOMBOL: [1-7] BAB · [L] EN/ID · [/] CARI JURUS · [ESC] TUTUP',
  },
} as const;

export const DUAL_TYPE_PRESETS: DualTypePreset[] = [
  {
    id: 'groudon-primal',
    speciesId: 'groudon',
    name: 'Primal Groudon',
    role: { id: 'Colosseum Raid Boss', en: 'Colosseum Raid Boss' },
    type: 'Ground',
    secondaryType: 'Fire',
    icon: '◆',
    note: {
      id: 'Kebal Listrik (0×), namun sangat rentan 4× terhadap Water!',
      en: 'Immune to Electric (0×), but suffers a massive 4× weakness to Water!',
    },
  },
  {
    id: 'garchomp',
    speciesId: 'garchomp',
    name: 'Garchomp',
    role: { id: 'League Ace / Boss', en: 'League Ace / Boss' },
    type: 'Dragon',
    secondaryType: 'Ground',
    icon: '◆',
    note: {
      id: 'Kebal Listrik (0×), tetapi Jurus Ice menghantam 4× ULTRA!',
      en: 'Immune to Electric (0×), yet Ice moves smash it for 4× ULTRA damage!',
    },
  },
  {
    id: 'charizard',
    speciesId: 'charizard',
    name: 'Charizard',
    role: { id: 'Starter & Sky Ace', en: 'Starter & Sky Ace' },
    type: 'Fire',
    secondaryType: 'Flying',
    icon: '◆',
    note: {
      id: 'Kebal jurus Ground (0×), tetapi lemah 4× terhadap Rock!',
      en: 'Immune to Ground moves (0×), but 4× weak to Rock!',
    },
  },
  {
    id: 'rayquaza',
    speciesId: 'rayquaza',
    name: 'Sky Rayquaza',
    role: { id: 'Colosseum Raid Boss', en: 'Colosseum Raid Boss' },
    type: 'Dragon',
    secondaryType: 'Flying',
    icon: '◆',
    note: {
      id: 'Kebal Ground (0×), lemah 4× oleh Ice Beam / Blizzard!',
      en: 'Immune to Ground (0×), 4× weak to Ice Beam / Blizzard!',
    },
  },
  {
    id: 'tyranitar',
    speciesId: 'tyranitar',
    name: 'Tyranitar',
    role: { id: 'Colosseum Vanguard', en: 'Colosseum Vanguard' },
    type: 'Rock',
    secondaryType: 'Dark',
    icon: '◆',
    note: {
      id: 'Kebal Psychic (0×), tetapi lemah 4× terhadap Fighting (Aura Sphere)!',
      en: 'Immune to Psychic (0×), yet 4× weak to Fighting (Aura Sphere)!',
    },
  },
  {
    id: 'magnezone',
    speciesId: 'magnezone',
    name: 'Magnezone',
    role: { id: 'Silph Spire 4F Boss', en: 'Silph Spire 4F Boss' },
    type: 'Electric',
    secondaryType: 'Steel',
    icon: '◆',
    note: {
      id: 'Kebal Poison (0×), tahan 11 tipe (termasuk 0.25× Steel/Flying), tapi 4× lemah Ground!',
      en: 'Immune to Poison (0×), resists 11 types (0.25× Steel/Flying), but 4× weak to Ground!',
    },
  },
  {
    id: 'giratina',
    speciesId: 'giratina',
    name: 'Origin Giratina',
    role: { id: 'Distortion Raid Boss', en: 'Distortion Raid Boss' },
    type: 'Ghost',
    secondaryType: 'Dragon',
    icon: '◆',
    note: {
      id: 'Kebal Normal & Fighting (0×)! Gunakan Ghost, Dark, Ice, Dragon, atau Fairy.',
      en: 'Immune to Normal & Fighting (0×)! Strike with Ghost, Dark, Ice, Dragon, or Fairy.',
    },
  },
  {
    id: 'lunala',
    speciesId: 'lunala',
    name: 'Lunala',
    role: { id: 'Alola Moon Legend', en: 'Alola Moon Legend' },
    type: 'Psychic',
    secondaryType: 'Ghost',
    icon: '◆',
    note: {
      id: 'Kebal Normal & Fighting (0×), tetapi lemah 4× terhadap Ghost & Dark!',
      en: 'Immune to Normal & Fighting (0×), but 4× weak to Ghost & Dark!',
    },
  },
];

export const BATTLE_MECHANICS_GUIDE: BattleMechanicCard[] = [
  {
    id: 'type-mult',
    icon: '🔥',
    accent: '#ef4444',
    badge: { id: 'INTI PERTARUNGAN', en: 'CORE RULE' },
    title: { id: 'Skala Efektivitas Tipe Kanonik', en: 'Canonical Type Effectiveness Scale' },
    formula: 'Multiplier = M(Move → Def1) × M(Move → Def2)',
    summary: {
      id: 'Setiap serangan mengecek elemen jurus terhadap elemen target (Gen 6+ resmi): 4× (Quad Weak), 2× (Super Efektif), 1× (Netral), 0.5× (Kurang Efektif), 0.25× (Sangat Tahan), atau 0× (Kebal Total).',
      en: 'Every attack checks the move type against the defender’s typing (Gen 6+ canonical): 4× (Quad), 2× (Super), 1× (Neutral), 0.5× (Not Very Effective), 0.25× (Double Resist), or 0× (Total Immunity).',
    },
    tips: [
      {
        id: 'Fire → Grass = 2×, Water → Fire = 2×, namun Fire → Water = 0.5×.',
        en: 'Fire → Grass = 2×, Water → Fire = 2×, while Fire → Water = 0.5×.',
      },
      {
        id: 'Jika salah satu tipe Dual-Type menghasilkan 0×, seluruh serangan langsung batal (0 damage) meskipun tipe satunya 2×!',
        en: 'If either side of a Dual-Type gives 0×, the entire hit deals 0 damage even if the other type is 2×!',
      },
    ],
  },
  {
    id: 'dual-stab',
    icon: '⚡',
    accent: '#eab308',
    badge: { id: 'BONUS ELEMEN', en: 'SAME-TYPE BONUS' },
    title: { id: 'Dual-STAB (Same-Type Attack Bonus)', en: 'Dual-STAB Bonus Damage' },
    formula: 'STAB = 1.25× if Move.type ∈ {Attacker.type1, Attacker.type2}',
    summary: {
      id: 'Jika Pokémon memakai jurus yang elemennya cocok dengan tipe Utama maupun tipe Sekundernya, serangan otomatis mendapat pengali STAB 1.25×!',
      en: 'When a Pokémon uses a move matching either its Primary or Secondary type, it gains an automatic 1.25× STAB damage bonus!',
    },
    tips: [
      {
        id: 'Contoh: Charizard (Fire/Flying) mendapat STAB untuk Flamethrower (Fire) dan Air Slash / Aeroblast (Flying)!',
        en: 'Example: Charizard (Fire/Flying) gets STAB on both Flamethrower (Fire) and Air Slash / Aeroblast (Flying)!',
      },
      {
        id: 'Di menu FIGHT, jurus dengan bonus ini bertanda tag STAB.',
        en: 'Moves with this bonus display a STAB tag inside the FIGHT menu.',
      },
    ],
  },
  {
    id: 'crit-ev',
    icon: '💥',
    accent: '#f97316',
    badge: { id: 'STATS & DOJO', en: 'STATS & DOJO' },
    title: { id: 'Critical Hit (1.5×) & Latihan EV Dojo', en: 'Critical Hits (1.5×) & Dojo EVs' },
    formula: 'Crit% = 8% + (EV_Crit × 1%) · ATK_Mult = 1 + (EV_ATK × 1.5%)',
    summary: {
      id: 'Serangan Critical Hit melipatgandakan damage sebesar 1.5× (atau 1.65× dengan Scope Lens). Naikkan ATK EV, HP EV, dan CRIT EV permanen di Cascade Dojo (/dev).',
      en: 'Critical Hits boost final damage by 1.5× (or 1.65× with Scope Lens). Permanently train HP, ATK, and CRIT EVs at Cascade Dojo (/dev).',
    },
    tips: [
      {
        id: 'EV Total maksimal adalah 115 poin per Pokémon (bisa di-reset di Dojo kapan saja).',
        en: 'Max EV cap is 115 points per Pokémon (freely resettable in the Dojo).',
      },
    ],
  },
  {
    id: 'colosseum-tactics',
    icon: '🏟️',
    accent: '#8b5cf6',
    badge: { id: 'COLOSSEUM & RAID', en: 'COLOSSEUM & RAID' },
    title: { id: 'Guard, Focus Boost & Z-Overdrive', en: 'Guard, Focus Boost & Z-Overdrive' },
    formula: 'Guard = -55% DMG · Focus = +30% Next Hit · Overdrive 100% = 1.85× CRIT',
    summary: {
      id: 'Di Battle Colosseum & Raid Boss, tombol GUARD memotong damage musuh -55%, mengisi Focus Boost serangan berikutnya, dan mengisi bar Z-Overdrive lebih cepat!',
      en: 'Inside the Battle Colosseum & Raid Bosses, GUARD cuts incoming damage by -55%, charges Focus Boost for your next strike, and fills your Z-Overdrive meter!',
    },
    tips: [
      {
        id: 'Saat Z-Overdrive menyentuh 100%, serangan Z-Overdrive Burst otomatis memilih jurus paling efektif (termasuk 4×/2×), dijamin Kritikal (1.85×), dan tak pernah meleset!',
        en: 'At 100% Overdrive, Z-Overdrive Burst auto-picks your highest-multiplier move, cannot miss, and strikes with a 1.85× crit!',
      },
      {
        id: 'Arena Terrains: Scorching Sun (+25% Fire/Grass, 0.80× Water), Monsoon Tempest (+25% Water/Electric, 0.80× Fire), Astral Terrain (+25% Psychic/Fairy/Ghost +10% Overdrive).',
        en: 'Arena Terrains: Scorching Sun (+25% Fire/Grass, 0.80× Water), Monsoon Tempest (+25% Water/Electric, 0.80× Fire), Astral Terrain (+25% Psychic/Fairy/Ghost +10% Overdrive).',
      },
    ],
  },
  {
    id: 'rotom-forms',
    icon: '🔌',
    accent: '#06b6d4',
    badge: { id: 'SILPH SPIRE', en: 'SILPH SPIRE' },
    title: { id: '5 Form Rotom & Type Coverage', en: 'Rotom Forms & Type Coverage' },
    formula: 'Wash (Electric/Water) · Heat (Electric/Fire) · Frost (Electric/Ice) · Fan (Electric/Flying) · Mow (Electric/Grass)',
    summary: {
      id: 'Jika kamu memiliki Rotom, ubah bentuknya di Rotom Bay (/tower) agar ia mempelajari jurus elemen baru untuk menembus boss yang sulit.',
      en: 'Own a Rotom? Reconfigure it at Silph Spire Rotom Bay (/tower) to unlock new elemental coverage and counters.',
    },
    tips: [
      {
        id: 'Rotom Frost sangat ampuh untuk menghancurkan boss Dragon/Ground seperti Garchomp dengan 4× Ice!',
        en: 'Rotom Frost’s Ice move shatters Dragon/Ground foes like Garchomp for 4× damage!',
      },
    ],
  },
  {
    id: 'status-ai',
    icon: '🧠',
    accent: '#10b981',
    badge: { id: 'AI & EFEK', en: 'AI & EFFECTS' },
    title: { id: 'Kecerdasan Musuh & Efek Jurus', en: 'Smart Enemy AI & Move Effects' },
    formula: 'Foe AI prioritizes 4×/2× hits & avoids 0× Immune moves',
    summary: {
      id: 'Lawan di Route, Tower, dan Boss Raid kini membaca tipemu! Mereka cenderung menghindari jurus 0× Kebal jika memiliki jurus lain yang efektif. Jurus HEAL menyembuhkan HP, sedangkan jurus CALM bisa menghentikan giliran boss.',
      en: 'Route Trainers, Tower Challengers, and Raid Bosses now read your typing and avoid 0× immune moves when possible. HEAL moves restore HP, and CALM moves can rattle foes out of their turn.',
    },
    tips: [
      {
        id: 'Ganti lead Pokémon di tengah pertarungan lewat menu POKÉMON saat melihat lawan yang tidak cocok.',
        en: 'Swap your active lead via the POKÉMON menu whenever the matchup is unfavorable.',
      },
    ],
  },
];

export function describeEffectivenessReason(
  atk: PokeType,
  def1: PokeType,
  def2: PokeType | undefined,
  mult: number,
  m1: number,
  m2: number | null,
  lang: BattleBookLang
): string {
  if (mult === 0) {
    const culprit = m1 === 0 ? def1 : def2 || def1;
    return lang === 'id'
      ? `Tipe ${culprit} sepenuhnya KEBAL (0×) terhadap serangan ${atk}. Serangan menghasilkan 0 damage!`
      : `${culprit}-type defenders are completely IMMUNE (0×) to ${atk} attacks. Deals 0 damage!`;
  }
  if (def2 && m2 !== null) {
    if (mult >= 4) {
      return lang === 'id'
        ? `Serangan ${atk} 2× efektif ke ${def1} DAN 2× efektif ke ${def2} (2× × 2× = 4× ULTRA)!`
        : `${atk} hits both ${def1} (2×) and ${def2} (2×) super-effectively (2× × 2× = 4× QUAD)!`;
    }
    if (mult <= 0.25) {
      return lang === 'id'
        ? `${def1} (0.5×) dan ${def2} (0.5×) sama-sama menahan ${atk} (0.5× × 0.5× = 0.25×).`
        : `Both ${def1} (0.5×) and ${def2} (0.5×) resist ${atk} (0.5× × 0.5× = 0.25×).`;
    }
    return lang === 'id'
      ? `Gabungan tipe ${def1} (${m1}×) × ${def2} (${m2}×) menghasilkan pengali akhir ${mult}×.`
      : `Combined ${def1} (${m1}×) × ${def2} (${m2}×) yields a ${mult}× final multiplier.`;
  }
  if (mult >= 2) {
    return lang === 'id'
      ? `${atk} sangat efektif (2×) melawan Pokémon bertipe ${def1}!`
      : `${atk} is super effective (2×) against ${def1}-type Pokémon!`;
  }
  if (mult < 1) {
    return lang === 'id'
      ? `Pokémon bertipe ${def1} menahan serangan ${atk} sehingga damage berkurang menjadi 0.5×.`
      : `${def1}-type Pokémon resist ${atk} moves, cutting damage to 0.5×.`;
  }
  return lang === 'id'
    ? `Serangan ${atk} mengenai ${def1} secara netral (1× damage standar).`
    : `${atk} hits ${def1} neutrally for standard 1× damage.`;
}

export interface CounterRosterMember {
  name: string;
  nickname?: string;
  speciesId: string;
  type: string;
  secondaryType?: string;
  level: number;
  icon?: string;
  moves: string[];
}

export interface RosterCounterResult {
  source: 'party' | 'pcBox';
  name: string;
  icon: string;
  level: number;
  type1: PokeType;
  type2?: PokeType;
  bestMoveName: string;
  bestMoveType: PokeType | null;
  bestMovePower: number;
  bestMult: number;
  isStab: boolean;
  score: number;
  defensiveRiskMult: number;
}

/**
 * Ranks active Party and PC Box Pokémon by how strongly their known moves counter
 * `(defType1, defType2)`, breaking ties by STAB & incoming STAB threat from the defender.
 */
export function findBestPartyCounters(
  party: ReadonlyArray<CounterRosterMember>,
  pcBox: ReadonlyArray<CounterRosterMember>,
  defType1: string,
  defType2: string | null | undefined,
  movesDb: Record<string, { id?: string; name: string; type: PokeType; power: number }>
): { partyCounters: RosterCounterResult[]; boxCounters: RosterCounterResult[] } {
  const rankPool = (
    list: ReadonlyArray<CounterRosterMember>,
    source: 'party' | 'pcBox'
  ): RosterCounterResult[] => {
    const results: RosterCounterResult[] = list.map((m) => {
      const myTyping = resolveSpeciesTyping(m.speciesId, m.type, m.secondaryType, m.name);
      let bestMoveName = '—';
      let bestMoveType: PokeType | null = null;
      let bestMovePower = 0;
      let bestMult = 1;
      let bestIsStab = false;
      let bestScore = -1;

      for (const mId of m.moves || []) {
        const mv = movesDb[mId];
        if (!mv || mv.power <= 0) continue;
        const mult = getDualTypeMultiplier(mv.type, defType1, defType2);
        const stab = hasDualStab(mv.type, myTyping.type, myTyping.secondaryType);
        const sc = mv.power * mult * (stab ? 1.25 : 1);
        if (sc > bestScore) {
          bestScore = sc;
          bestMoveName = mv.name;
          bestMoveType = mv.type;
          bestMovePower = mv.power;
          bestMult = mult;
          bestIsStab = stab;
        }
      }

      const risk1 = getDualTypeMultiplier(defType1, myTyping.type, myTyping.secondaryType);
      const risk2 = defType2 ? getDualTypeMultiplier(defType2, myTyping.type, myTyping.secondaryType) : 0;
      const defensiveRiskMult = Math.max(risk1, risk2);

      return {
        source,
        name: m.nickname || m.name,
        icon: m.icon || '🐾',
        level: m.level || 5,
        type1: myTyping.type,
        ...(myTyping.secondaryType ? { type2: myTyping.secondaryType } : {}),
        bestMoveName,
        bestMoveType,
        bestMovePower,
        bestMult: bestScore >= 0 ? bestMult : 0,
        isStab: bestIsStab,
        score: Math.max(0, bestScore),
        defensiveRiskMult,
      };
    });

    results.sort((a, b) => {
      if (b.bestMult !== a.bestMult) return b.bestMult - a.bestMult;
      if (b.score !== a.score) return b.score - a.score;
      return a.defensiveRiskMult - b.defensiveRiskMult;
    });
    return results;
  };

  return {
    partyCounters: rankPool(party || [], 'party'),
    boxCounters: rankPool(pcBox || [], 'pcBox'),
  };
}

export interface BookDamageEstimateInput {
  movePower: number;
  moveType: PokeType;
  attackerLevel: number;
  isStab: boolean;
  defType1: PokeType;
  defType2?: PokeType | null;
  terrain: ArenaTerrainId;
  isCrit: boolean;
  isGuard: boolean;
  evAtk?: number;
}

export interface BookDamageEstimateResult {
  minDmg: number;
  maxDmg: number;
  typeMultiplier: number;
  tier: ReturnType<typeof getEffectivenessMeta>['tier'];
  isImmune: boolean;
  terrainMult: number;
  stabMultiplier: number;
}

/**
 * Estimates exact min/max Battle Engine damage variance across STAB, Crit, Guard, and Terrain.
 */
export function estimateBookDamageRange(
  input: BookDamageEstimateInput
): BookDamageEstimateResult {
  const terrainMult = getTerrainTypeModifier(input.moveType, input.terrain);
  const attackerType = input.isStab
    ? input.moveType
    : input.moveType === 'Normal'
      ? 'Fire'
      : 'Normal';
  const common = {
    movePower: input.movePower,
    moveType: input.moveType,
    attackerLevel: Math.max(1, Math.round(input.attackerLevel)),
    attackerType,
    defenderType: input.defType1,
    defenderSecondaryType: input.defType2 || null,
    evAtk: input.evAtk || 0,
    weatherOrTerrainMult: terrainMult,
    defenseMult: input.isGuard ? 0.45 : 1,
    critRoll: input.isCrit ? 0 : 1,
    critBonusChance: input.isCrit ? 1 : -1,
  };

  const minRes = calculatePokemonBattleDamage({ ...common, rngRoll: 0 });
  const maxRes = calculatePokemonBattleDamage({ ...common, rngRoll: 1 });

  return {
    minDmg: minRes.damage,
    maxDmg: maxRes.damage,
    typeMultiplier: maxRes.typeMultiplier,
    tier: maxRes.tier,
    isImmune: maxRes.isImmune,
    terrainMult,
    stabMultiplier: maxRes.stabMultiplier,
  };
}

export interface BattleQuizChoice {
  label: DualText;
  value: string;
}

export interface BattleQuizQuestion {
  id: string;
  prompt: DualText;
  choices: BattleQuizChoice[];
  correctIndex: number;
  explanation: DualText;
  simTarget: {
    atkType: PokeType;
    defType1: PokeType;
    defType2?: PokeType;
  };
}

const QUIZ_ATK_POOL: readonly PokeType[] = [
  'Water',
  'Ice',
  'Electric',
  'Ground',
  'Fighting',
  'Rock',
  'Ghost',
  'Dark',
  'Fire',
  'Psychic',
  'Normal',
  'Dragon',
];

const QUIZ_MULT_LABELS: Record<number, DualText> = {
  4: { en: '4× ULTRA SUPER EFFECTIVE!', id: '4× SANGAT TELAK (ULTRA)!' },
  2: { en: '2× SUPER EFFECTIVE', id: '2× SUPER EFEKTIF' },
  1: { en: '1× NEUTRAL DAMAGE', id: '1× DAMAGE NORMAL' },
  0.5: { en: '0.5× NOT VERY EFFECTIVE', id: '0.5× KURANG EFEKTIF' },
  0.25: { en: '0.25× DOUBLE RESIST', id: '0.25× SANGAT TAHAN' },
  0: { en: '0× IMMUNE (ZERO DAMAGE)', id: '0× KEBAL TOTAL' },
};

/**
 * Generates an interactive 4-choice battle type/immunity quiz question.
 * Passing an explicit numeric `seed` produces a deterministic question (ideal for unit tests).
 */
export function generateBattleQuizQuestion(seed?: number): BattleQuizQuestion {
  const s =
    typeof seed === 'number' && Number.isFinite(seed)
      ? Math.abs(Math.floor(seed))
      : Math.floor(Math.random() * 10000);
  const mode = s % 3;

  if (mode === 0) {
    // Mode 0: What multiplier does AtkType deal against Preset (Type1/Type2)?
    const preset = DUAL_TYPE_PRESETS[(s + Math.floor(s / 3)) % DUAL_TYPE_PRESETS.length];
    const atk = QUIZ_ATK_POOL[(s * 5 + 3) % QUIZ_ATK_POOL.length];
    const mult = getDualTypeMultiplier(atk, preset.type, preset.secondaryType || null);
    const m1 = getSingleTypeMultiplier(atk, preset.type);
    const m2 = preset.secondaryType ? getSingleTypeMultiplier(atk, preset.secondaryType) : null;

    const distractorCandidates = [4, 2, 1, 0.5, 0.25, 0].filter((m) => m !== mult);
    const chosenMults = [mult];
    for (let i = 0; i < distractorCandidates.length && chosenMults.length < 4; i++) {
      const idx = (s + i * 2) % distractorCandidates.length;
      const pick = distractorCandidates.splice(idx, 1)[0];
      if (pick !== undefined) chosenMults.push(pick);
    }
    const rot = s % chosenMults.length;
    const ordered = [...chosenMults.slice(rot), ...chosenMults.slice(0, rot)];
    const correctIndex = ordered.indexOf(mult);

    const typingStr = preset.secondaryType ? `${preset.type}/${preset.secondaryType}` : preset.type;
    return {
      id: `q-mult-${preset.id}-${atk}-${s}`,
      prompt: {
        en: `What multiplier does a ${atk} move deal against ${preset.name} (${typingStr})?`,
        id: `Berapa multiplier jurus ${atk} saat menyerang ${preset.name} (${typingStr})?`,
      },
      choices: ordered.map((m) => ({
        label: QUIZ_MULT_LABELS[m] || { en: `${m}×`, id: `${m}×` },
        value: String(m),
      })),
      correctIndex,
      explanation: {
        en: describeEffectivenessReason(atk, preset.type, preset.secondaryType, mult, m1, m2, 'en'),
        id: describeEffectivenessReason(atk, preset.type, preset.secondaryType, mult, m1, m2, 'id'),
      },
      simTarget: { atkType: atk, defType1: preset.type, defType2: preset.secondaryType },
    };
  }

  if (mode === 1) {
    // Mode 1: Which attacking type hits Preset for the HIGHEST multiplier?
    const preset = DUAL_TYPE_PRESETS[(s * 3 + 1) % DUAL_TYPE_PRESETS.length];
    const prof = getDefensiveProfile(preset.type, preset.secondaryType || null);
    const hasQuad = prof.weak4x.length > 0;
    const bestPool = hasQuad ? prof.weak4x : prof.weak2x;
    const answerType = bestPool[s % bestPool.length] || 'Normal';
    const bestMult = hasQuad ? 4 : 2;
    const lowerPool = ALL_POKE_TYPES.filter(
      (tp) => getDualTypeMultiplier(tp, preset.type, preset.secondaryType || null) < bestMult
    );
    const chosen: PokeType[] = [answerType];
    for (let i = 0; chosen.length < 4 && lowerPool.length > 0; i++) {
      const idx = (s + i * 3) % lowerPool.length;
      const picked = lowerPool.splice(idx, 1)[0];
      if (picked && !chosen.includes(picked)) chosen.push(picked);
    }
    const rot = s % chosen.length;
    const ordered = [...chosen.slice(rot), ...chosen.slice(0, rot)];
    const correctIndex = ordered.indexOf(answerType);
    const typingStr = preset.secondaryType ? `${preset.type}/${preset.secondaryType}` : preset.type;

    return {
      id: `q-counter-${preset.id}-${answerType}-${s}`,
      prompt: {
        en: `Which attacking move type hits ${preset.name} (${typingStr}) the HARDEST?`,
        id: `Tipe serangan manakah yang paling TELAK melawan ${preset.name} (${typingStr})?`,
      },
      choices: ordered.map((tp) => {
        const m = getDualTypeMultiplier(tp, preset.type, preset.secondaryType || null);
        return {
          label: { en: `${tp} Attack`, id: `Serangan ${tp}` },
          value: `${tp}:${m}`,
        };
      }),
      correctIndex,
      explanation: {
        en: `${answerType} deals ${bestMult}× (${hasQuad ? 'QUAD' : 'SUPER'}) damage to ${preset.name}!`,
        id: `${answerType} menghasilkan damage ${bestMult}× (${hasQuad ? 'QUAD' : 'SUPER'}) pada ${preset.name}!`,
      },
      simTarget: { atkType: answerType, defType1: preset.type, defType2: preset.secondaryType },
    };
  }

  // Mode 2: Which defending type is COMPLETELY IMMUNE (0×) to AtkType?
  const entry = TYPE_IMMUNITIES_GUIDE[s % TYPE_IMMUNITIES_GUIDE.length];
  const nonImmunePool = ALL_POKE_TYPES.filter(
    (tp) => getSingleTypeMultiplier(entry.atkType, tp) > 0
  );
  const chosen: PokeType[] = [entry.defType];
  for (let i = 0; chosen.length < 4 && nonImmunePool.length > 0; i++) {
    const idx = (s * 7 + i * 3) % nonImmunePool.length;
    const picked = nonImmunePool.splice(idx, 1)[0];
    if (picked && !chosen.includes(picked)) chosen.push(picked);
  }
  const rot = s % chosen.length;
  const ordered = [...chosen.slice(rot), ...chosen.slice(0, rot)];
  const correctIndex = ordered.indexOf(entry.defType);

  return {
    id: `q-immune-${entry.atkType}-${entry.defType}-${s}`,
    prompt: {
      en: `Which defending type is COMPLETELY IMMUNE (0× damage) to ${entry.atkType} moves?`,
      id: `Tipe bertahan manakah yang KEBAL TOTAL (0× damage) terhadap jurus ${entry.atkType}?`,
    },
    choices: ordered.map((tp) => ({
      label: { en: `${tp} Type`, id: `Tipe ${tp}` },
      value: tp,
    })),
    correctIndex,
    explanation: {
      en: `${entry.reasonEn} (${entry.battleTipEn})`,
      id: `${entry.reasonId} (${entry.battleTipId})`,
    },
    simTarget: { atkType: entry.atkType, defType1: entry.defType },
  };
}

export function getQuizMasteryRank(bestStreak: number): { icon: string; title: DualText } {
  if (bestStreak >= 10) {
    return { icon: '★', title: { en: 'Pokémon Professor', id: 'Profesor Pokémon' } };
  }
  if (bestStreak >= 6) {
    return { icon: '◆', title: { en: 'Frontier Brain', id: 'Frontier Brain' } };
  }
  if (bestStreak >= 3) {
    return { icon: '▸', title: { en: 'Ace Tactician', id: 'Taktisi Andal' } };
  }
  return { icon: '●', title: { en: 'Novice Trainer', id: 'Trainer Pemula' } };
}
