/**
 * Centralized configuration & persistence for town buildings & custom tile overrides.
 * Powers the interactive in-browser Town Editor.
 */
import canonicalLayout from '../data/townLayout.json';
import digimonCanonicalLayout from '../data/digimonLayout.json';
import kingdomCanonicalLayout from '../data/kingdomLayout.json';
import darkCastleCanonicalLayout from '../data/darkCastleLayout.json';
import harbourCanonicalLayout from '../data/harbourLayout.json';
import skyCastleCanonicalLayout from '../data/skyCastleLayout.json';
import { DIGIMON_CATALOG } from './digimonCatalog';
import { DIGI_COLS, DIGI_ROWS } from './digiMap';
import { DARK_CASTLE_COLS, DARK_CASTLE_ROWS } from './darkCastleMap';
import { SKY_CASTLE_COLS, SKY_CASTLE_ROWS } from './skyCastleMap';
import { CHARACTER_NPC_CATALOG, isCharacterNpcId } from './npcCharacterSprites';
import {
  HistoryManager,
  type HistoryApplyResult,
  type HistoryEntry,
  type HistoryFocusTarget,
  type HistoryTimelineSummary,
  type HistoryTxMeta,
} from './editor/historyManager';

export type {
  HistoryApplyResult,
  HistoryEntry,
  HistoryFocusTarget,
  HistoryTimelineSummary,
  HistoryTxMeta,
};
export type TownHistoryApplyResult = HistoryApplyResult<TownStateSnapshot>;
export type TownHistoryEntry = HistoryEntry<TownStateSnapshot>;
export type TownHistoryTimeline = HistoryTimelineSummary<TownStateSnapshot>;

export type WorldTarget = 'town' | 'digimon' | 'kingdom' | 'dark-castle' | 'harbour' | 'sky-castle';

export interface BuildingLayout {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind?: 'building' | 'object' | 'lamp' | 'tree' | 'bush' | 'bench' | 'flowerbed' | 'npc' | 'sign' | 'digimon';
  subType?: string;
  orientation?: 'N' | 'E' | 'S' | 'W';
  labelX?: number;
  labelY?: number;
  doorX?: number;
  doorY?: number;
  locked?: boolean;
  zIndex?: number;
  dialogue?: string;
  link?: string;
  hidden?: boolean;
  behavior?: 'stationary' | 'look_around' | 'patrol_small';
  scaleMultiplier?: number;
}

export interface PrefabBlueprint {
  id: string;
  name: string;
  createdAt: string;
  items: Omit<BuildingLayout, 'id'>[];
}

export interface NamedLayoutSnapshot {
  slot: string;
  label: string;
  savedAt: string;
  buildingCount: number;
  tileCount: number;
  snapshot: TownStateSnapshot;
}

export interface LayoutDiffSummary {
  added: number;
  removed: number;
  moved: number;
  tileDiff: number;
  totalChanges: number;
}

export type SavePersistenceState = 'synced_file' | 'browser_only' | 'unsaved';

export interface SaveStatusInfo {
  state: SavePersistenceState;
  targetFile: string;
  downloadFilename: string;
  needsDiskCommit: boolean;
  warnBeforeUnload: boolean;
  lastDiskSaveAt: string | null;
  diffCount: number;
}

export interface VisualDiffDetails {
  addedBuildings: BuildingLayout[];
  modifiedBuildings: { current: BuildingLayout; origX: number; origY: number }[];
  removedBuildings: BuildingLayout[];
  changedTiles: { x: number; y: number; kind: 'added' | 'modified' | 'removed' }[];
}

export type EditorCategoryKey =
  | 'Foliage & Nature'
  | 'Furniture & Lights'
  | 'Pokémon World'
  | 'Digimon World'
  | 'Character NPCs'
  | '🏰 Medieval Kingdom'
  | 'Tech & AI'
  | 'Town & Facilities';

export interface EditorCategoryMeta {
  id: string;
  label: EditorCategoryKey;
  shortLabel: string;
  icon: string;
  defaultKind: BuildingLayout['kind'];
}

export const EDITOR_CATEGORY_META: Record<string, EditorCategoryMeta> = {
  alam: { id: 'alam', label: 'Foliage & Nature', shortLabel: 'Nature', icon: '🌳', defaultKind: 'tree' },
  perabot: { id: 'perabot', label: 'Furniture & Lights', shortLabel: 'Furniture & Lights', icon: '🪑', defaultKind: 'bench' },
  pokemon: { id: 'pokemon', label: 'Pokémon World', shortLabel: 'Pokémon', icon: '⚡', defaultKind: 'npc' },
  digimon: { id: 'digimon', label: 'Digimon World', shortLabel: 'Digimon', icon: '👾', defaultKind: 'npc' },
  chars: { id: 'chars', label: 'Character NPCs', shortLabel: 'NPCs', icon: '🧑', defaultKind: 'npc' },
  kingdom: { id: 'kingdom', label: '🏰 Medieval Kingdom', shortLabel: 'Medieval', icon: '🏰', defaultKind: 'object' },
  tech: { id: 'tech', label: 'Tech & AI', shortLabel: 'Tech & AI', icon: '💻', defaultKind: 'object' },
  fasilitas: { id: 'fasilitas', label: 'Town & Facilities', shortLabel: 'Town & Facilities', icon: '⛲', defaultKind: 'object' },
};

export const SPAWNABLE_CATALOG_GROUPS: EditorCategoryKey[] = [
  'Foliage & Nature',
  'Furniture & Lights',
  'Pokémon World',
  'Digimon World',
  'Character NPCs',
  '🏰 Medieval Kingdom',
  'Tech & AI',
  'Town & Facilities',
];

export type CatalogUnlockTrack =
  | 'badges'
  | 'sky_plumes'
  | 'royal_crests'
  | 'maritime_seals'
  | 'abyssal_seals';

export interface CatalogUnlockRule {
  track: CatalogUnlockTrack;
  required: number;
  label: string;
  hint: string;
}

export interface CatalogProgressSnapshot {
  badges: number;
  sky_plumes: number;
  royal_crests: number;
  maritime_seals: number;
  abyssal_seals: number;
}

export interface TemplateUnlockStatus {
  unlocked: boolean;
  current: number;
  required: number;
  rule?: CatalogUnlockRule;
}

export interface SpawnableTemplate {
  id: string;
  name: string;
  icon: string;
  category: EditorCategoryKey;
  w: number;
  h: number;
  kind: 'building' | 'tree' | 'bush' | 'bench' | 'lamp' | 'flowerbed' | 'object' | 'npc' | 'sign' | 'digimon';
  subType?: string;
  desc: string;
  defaultDialogue?: string;
  biomes?: WorldTarget[];
  unlockRule?: CatalogUnlockRule;
}

export const WORLD_BIOME_LABELS: Record<WorldTarget, string> = {
  town: "Zulfan's Town",
  digimon: 'Digi-Sanctuary',
  kingdom: 'Royal Kingdom',
  harbour: 'Harbour Town',
  'sky-castle': 'Sky Castle',
  'dark-castle': 'Dark Castle',
};

const HARBOUR_SUBTYPES = new Set([
  'tree_palm', 'reeds_clump', 'fence_water', 'lily_pond', 'natural_spring',
  'cafe_table', 'bench', 'lamp', 'wooden_cart', 'market_stall', 'watchtower',
  'cactus_saguaro', 'kyogre', 'gyarados', 'lugia', 'empoleon', 'samurott', 'urshifu',
]);

const KINGDOM_SUBTYPES = new Set([
  'tree_willow', 'tree_golden', 'tree_autumn', 'tree_pine', 'rose_bed',
  'lavender_bed', 'mossy_rock', 'tree_stump', 'fallen_log', 'mushroom_patch',
  'natural_spring', 'stone_lantern', 'torii_gate', 'statue',
  'royal_castle', 'royal_chapel', 'blacksmith_forge', 'knights_barracks',
  'mage_tower', 'medieval_tavern', 'jousting_arena', 'watchtower',
  'excalibur_shrine', 'royal_banner', 'medieval_brazier', 'weapon_rack',
  'market_stall', 'wooden_cart', 'royal_knight',
]);

const SKY_CASTLE_SUBTYPES = new Set([
  'tree_golden', 'tree_sakura', 'tree_willow', 'lavender_bed', 'rose_bed',
  'crystal_cluster', 'natural_spring', 'stone_lantern', 'ancient_pillar',
  'frost_shrine', 'alloy_beacon', 'rayquaza', 'latios', 'latias', 'lugia',
  'arceus', 'reshiram', 'lunala', 'solgaleo', 'salamence',
]);

const DARK_CASTLE_SUBTYPES = new Set([
  'tree_dead', 'mushroom_patch', 'crystal_cluster', 'mossy_rock', 'fallen_log',
  'tree_stump', 'volcanic_vent', 'ancient_pillar', 'medieval_brazier',
  'watchtower', 'darkrai', 'giratina', 'zekrom', 'mewtwo', 'kyurem',
  'eternatus', 'necrozma',
]);

const DIGIMON_BIOME_SUBTYPES = new Set([
  'crystal_cluster', 'mushroom_patch', 'lamp_cyber', 'server_rack',
  'holo_projector', 'drone_pad', 'sat_dish', 'rover_bot', 'alloy_beacon',
  'volcanic_vent', 'frost_shrine',
]);

const TOWN_BIOME_SUBTYPES = new Set([
  'tree_town', 'tree_sakura', 'tree_berry', 'tree_pine', 'tree_autumn',
  'tree_bamboo', 'hedge', 'flowerbed', 'sunflower_bed', 'lavender_bed',
  'bush_flower', 'berry_pot', 'lily_pond', 'rock_boulder', 'lamp',
  'stone_lantern', 'lamp_cyber', 'bench', 'cafe_table', 'picnic_set',
  'mailbox_red', 'trash_bin', 'kiosk', 'garden', 'pokestop', 'pokeball_item',
  'bike_rack', 'notice_board', 'jukebox', 'vending', 'torii_gate',
  'campfire', 'tent', 'sign',
]);

/** Returns deduplicated recommended world biomes for a spawnable catalog template. */
export function getRecommendedBiomesForTemplate(tpl: SpawnableTemplate): readonly WorldTarget[] {
  if (tpl.biomes && tpl.biomes.length > 0) return tpl.biomes;
  const sub = tpl.subType || tpl.id;
  const out = new Set<WorldTarget>();

  if (HARBOUR_SUBTYPES.has(sub)) out.add('harbour');
  if (KINGDOM_SUBTYPES.has(sub) || tpl.category === '🏰 Medieval Kingdom') out.add('kingdom');
  if (SKY_CASTLE_SUBTYPES.has(sub)) out.add('sky-castle');
  if (DARK_CASTLE_SUBTYPES.has(sub)) out.add('dark-castle');
  if (tpl.category === 'Digimon World' || DIGIMON_BIOME_SUBTYPES.has(sub)) out.add('digimon');
  if (
    TOWN_BIOME_SUBTYPES.has(sub) ||
    tpl.category === 'Tech & AI' ||
    tpl.category === 'Pokémon World'
  ) {
    out.add('town');
  }

  return Array.from(out);
}

export const CATALOG_UNLOCK_RULES: Readonly<Record<string, CatalogUnlockRule>> = {
  tpl_jukebox: {
    track: 'badges',
    required: 1,
    label: '🏅 1 Tech Gym Badge',
    hint: "Visit 1 portfolio building in Zulfan's Town to earn your first Gym Badge.",
  },
  tpl_holo_projector: {
    track: 'badges',
    required: 2,
    label: '🏅 2 Tech Gym Badges',
    hint: "Collect 2 Tech Gym Badges by exploring buildings across Zulfan's Town.",
  },
  tpl_frost_shrine: {
    track: 'badges',
    required: 3,
    label: '🏅 3 Tech Gym Badges',
    hint: 'Collect 3 Tech Gym Badges to unlock the Boundary Frost Shrine.',
  },
  tpl_ancient_pillar: {
    track: 'royal_crests',
    required: 1,
    label: '👑 1 Royal Crest',
    hint: 'Find 1 Royal Crest inside Royal Kingdom buildings.',
  },
  tpl_natural_spring: {
    track: 'royal_crests',
    required: 2,
    label: '👑 2 Royal Crests',
    hint: 'Collect 2 Royal Crests in Royal Kingdom to unlock the Natural Stone Spring.',
  },
  tpl_tree_palm: {
    track: 'maritime_seals',
    required: 1,
    label: '⚓ 1 Maritime Seal',
    hint: 'Find 1 Maritime Seal inside Harbour Town buildings.',
  },
  tpl_crystal_cluster: {
    track: 'sky_plumes',
    required: 1,
    label: '🪶 1 Celestial Plume',
    hint: 'Find 1 Celestial Plume inside Sky Castle buildings.',
  },
  tpl_tree_golden: {
    track: 'sky_plumes',
    required: 2,
    label: '🪶 2 Celestial Plumes',
    hint: 'Collect 2 Celestial Plumes in Sky Castle to unlock the Golden Celestia Tree.',
  },
  tpl_mushroom_patch: {
    track: 'abyssal_seals',
    required: 1,
    label: '🌑 1 Abyssal Seal',
    hint: 'Find 1 Abyssal Seal inside Dark Castle buildings.',
  },
  tpl_tree_dead: {
    track: 'abyssal_seals',
    required: 2,
    label: '🌑 2 Abyssal Seals',
    hint: 'Collect 2 Abyssal Seals in Dark Castle to unlock the Mystical Deadwood Tree.',
  },
};

export function getTemplateUnlockRule(tpl: SpawnableTemplate): CatalogUnlockRule | undefined {
  return tpl.unlockRule ?? CATALOG_UNLOCK_RULES[tpl.id];
}

export function getTemplateUnlockStatus(
  tpl: SpawnableTemplate,
  progress: CatalogProgressSnapshot,
  sandboxBypass = false
): TemplateUnlockStatus {
  const rule = getTemplateUnlockRule(tpl);
  if (!rule) {
    return { unlocked: true, current: 0, required: 0 };
  }
  const current = progress[rule.track] ?? 0;
  return {
    unlocked: sandboxBypass || current >= rule.required,
    current,
    required: rule.required,
    rule,
  };
}

export function getCatalogUnlockSummary(progress: CatalogProgressSnapshot): {
  unlocked: number;
  total: number;
} {
  let unlocked = 0;
  let total = 0;
  for (const tpl of SPAWNABLE_TEMPLATES) {
    const rule = getTemplateUnlockRule(tpl);
    if (!rule) continue;
    total++;
    if ((progress[rule.track] ?? 0) >= rule.required) {
      unlocked++;
    }
  }
  return { unlocked, total };
}

export interface ThemeBundleItem {
  templateId: string;
  dx: number;
  dy: number;
}

export interface ThemeBundle {
  id: string;
  name: string;
  icon: string;
  w: number;
  h: number;
  desc: string;
  biomes: WorldTarget[];
  items: readonly ThemeBundleItem[];
}

export const CATALOG_THEME_BUNDLES: readonly ThemeBundle[] = [
  {
    id: 'bundle_zen_corner',
    name: 'Zen Garden Corner',
    icon: '🎋',
    w: 6,
    h: 5,
    desc: 'Bamboo grove, Magikarp lily pond, Tōrō stone lantern, sakura tree & mossy rock (6 items)',
    biomes: ['town', 'kingdom', 'sky-castle'],
    items: [
      { templateId: 'tpl_tree_bamboo', dx: 0, dy: 0 },
      { templateId: 'tpl_lily_pond', dx: 2, dy: 1 },
      { templateId: 'tpl_stone_lantern', dx: 5, dy: 0 },
      { templateId: 'tpl_tree_sakura', dx: 4, dy: 2 },
      { templateId: 'tpl_mossy_rock', dx: 0, dy: 3 },
      { templateId: 'tpl_reeds_clump', dx: 2, dy: 3 },
    ],
  },
  {
    id: 'bundle_tropical_oasis',
    name: 'Tropical Coast Oasis',
    icon: '🌴',
    w: 6,
    h: 5,
    desc: 'Pair of coastal palm trees, natural spring, water reeds, cactus & umbrella café table (6 items)',
    biomes: ['harbour', 'town'],
    items: [
      { templateId: 'tpl_tree_palm', dx: 0, dy: 0 },
      { templateId: 'tpl_natural_spring', dx: 2, dy: 1 },
      { templateId: 'tpl_tree_palm', dx: 4, dy: 0 },
      { templateId: 'tpl_reeds_clump', dx: 1, dy: 2 },
      { templateId: 'tpl_cactus_saguaro', dx: 5, dy: 2 },
      { templateId: 'tpl_cafe_table', dx: 2, dy: 3 },
    ],
  },
  {
    id: 'bundle_royal_rose_garden',
    name: 'Palace Rose Garden',
    icon: '🌹',
    w: 6,
    h: 5,
    desc: 'Twin Celestia golden trees flanking royal rose beds, lavender, bench & lanterns (7 items)',
    biomes: ['kingdom', 'sky-castle', 'town'],
    items: [
      { templateId: 'tpl_tree_golden', dx: 0, dy: 0 },
      { templateId: 'tpl_tree_golden', dx: 4, dy: 0 },
      { templateId: 'tpl_rose_bed', dx: 2, dy: 0 },
      { templateId: 'tpl_lavender_bed', dx: 2, dy: 2 },
      { templateId: 'tpl_bench', dx: 2, dy: 4 },
      { templateId: 'tpl_stone_lantern', dx: 0, dy: 3 },
      { templateId: 'tpl_stone_lantern', dx: 5, dy: 3 },
    ],
  },
  {
    id: 'bundle_misty_shroom_woods',
    name: 'Misty Mushroom Woods',
    icon: '🍄',
    w: 6,
    h: 5,
    desc: 'Deadwood trees, mossy boulders, fallen log, glowshrooms & crystal cluster (8 items)',
    biomes: ['dark-castle', 'kingdom', 'digimon'],
    items: [
      { templateId: 'tpl_tree_dead', dx: 0, dy: 0 },
      { templateId: 'tpl_mossy_rock', dx: 2, dy: 0 },
      { templateId: 'tpl_tree_dead', dx: 4, dy: 1 },
      { templateId: 'tpl_fallen_log', dx: 1, dy: 3 },
      { templateId: 'tpl_mushroom_patch', dx: 0, dy: 3 },
      { templateId: 'tpl_mushroom_patch', dx: 3, dy: 2 },
      { templateId: 'tpl_crystal_cluster', dx: 4, dy: 3 },
      { templateId: 'tpl_tree_stump', dx: 5, dy: 3 },
    ],
  },
  {
    id: 'bundle_pine_campsite',
    name: 'Pine Forest Campsite',
    icon: '🏕️',
    w: 6,
    h: 5,
    desc: 'Ranger tent & campfire surrounded by pine trees, autumn maple, fallen log & hydrangea (7 items)',
    biomes: ['town', 'kingdom'],
    items: [
      { templateId: 'tpl_tree_pine', dx: 0, dy: 0 },
      { templateId: 'tpl_tree_autumn', dx: 4, dy: 0 },
      { templateId: 'tpl_tent', dx: 2, dy: 0 },
      { templateId: 'tpl_campfire', dx: 2, dy: 2 },
      { templateId: 'tpl_fallen_log', dx: 1, dy: 4 },
      { templateId: 'tpl_tree_stump', dx: 4, dy: 3 },
      { templateId: 'tpl_bush_flower', dx: 0, dy: 3 },
    ],
  },
  {
    id: 'bundle_cyber_research_post',
    name: 'Cyber & Crystal Research Post',
    icon: '💻',
    w: 6,
    h: 4,
    desc: 'AI server rack, hologram projector, solar panel, courier rover & energy crystals (7 items)',
    biomes: ['digimon', 'town'],
    items: [
      { templateId: 'tpl_server_rack', dx: 0, dy: 0 },
      { templateId: 'tpl_holo_projector', dx: 2, dy: 0 },
      { templateId: 'tpl_lamp_cyber', dx: 5, dy: 0 },
      { templateId: 'tpl_crystal_cluster', dx: 0, dy: 2 },
      { templateId: 'tpl_crystal_cluster', dx: 5, dy: 2 },
      { templateId: 'tpl_rover_bot', dx: 3, dy: 2 },
      { templateId: 'tpl_solar_panel', dx: 1, dy: 2 },
    ],
  },
];

export const SPAWNABLE_TEMPLATES: SpawnableTemplate[] = [
  // 🌳 1. Foliage & Nature
  {
    id: 'tpl_tree_town',
    name: 'Town Shade Tree',
    icon: '🌳',
    category: 'Foliage & Nature',
    w: 2,
    h: 2,
    kind: 'tree',
    subType: 'tree_town',
    desc: 'Classic leafy Pokémon town shade tree (2x2)',
    defaultDialogue: 'A lush, shady town tree offering cool relief to passing travelers.',
  },
  {
    id: 'tpl_tree_sakura',
    name: 'Pink Sakura Tree',
    icon: '🌸',
    category: 'Foliage & Nature',
    w: 2,
    h: 2,
    kind: 'tree',
    subType: 'tree_sakura',
    desc: 'Graceful blossoming cherry blossom tree (2x2)',
    defaultDialogue: 'A blooming sakura tree showering soft pink petals in the cool breeze.',
  },
  {
    id: 'tpl_tree_pine',
    name: 'Sinnoh Pine Tree',
    icon: '🌲',
    category: 'Foliage & Nature',
    w: 2,
    h: 2,
    kind: 'tree',
    subType: 'tree_pine',
    desc: 'Dense highland evergreen pine classic to Sinnoh (2x2)',
    defaultDialogue: 'A sturdy Sinnoh pine tree. The crisp scent of pine resin and mountain air feels refreshing.',
  },
  {
    id: 'tpl_tree_autumn',
    name: 'Autumn Maple Tree',
    icon: '🍁',
    category: 'Foliage & Nature',
    w: 2,
    h: 2,
    kind: 'tree',
    subType: 'tree_autumn',
    desc: 'Warm canopy tree in golden-orange autumn hues (2x2)',
    defaultDialogue: 'An autumn maple tree glowing with vibrant amber and golden-orange leaves in the sunlight.',
  },
  {
    id: 'tpl_tree_berry',
    name: 'Lush Berry Tree',
    icon: '🍒',
    category: 'Foliage & Nature',
    w: 2,
    h: 2,
    kind: 'tree',
    subType: 'tree_berry',
    desc: 'Fruitful tree laden with Oran, Sitrus & Pecha Berries (2x2)',
    defaultDialogue: 'A ripe Berry tree bursting with sweet Oran and Sitrus Berries dangling from its boughs!',
  },
  {
    id: 'tpl_bush',
    name: 'Boxwood Hedge Bush',
    icon: '🌿',
    category: 'Foliage & Nature',
    w: 1,
    h: 1,
    kind: 'bush',
    subType: 'hedge',
    desc: 'Trimmed ornamental park border hedge (1x1)',
    defaultDialogue: 'A neatly trimmed boxwood hedge forming natural, scenic borders around town.',
  },
  {
    id: 'tpl_flowerbed_4x4',
    name: 'Grand Botanical Garden (4x4)',
    icon: '🌸',
    category: 'Foliage & Nature',
    w: 4,
    h: 4,
    kind: 'flowerbed',
    subType: 'flowerbed',
    desc: 'Large colorful botanical flowerbed plot (4x4)',
    defaultDialogue: 'A sweeping botanical garden blooming with crimson roses, marigolds, purple lavender, and white daisies.',
  },
  {
    id: 'tpl_flowerbed_rect',
    name: 'Long Flower Bed (4x2)',
    icon: '🌷',
    category: 'Foliage & Nature',
    w: 4,
    h: 2,
    kind: 'flowerbed',
    subType: 'flowerbed',
    desc: 'Horizontal roadside & terrace flower border (4x2)',
    defaultDialogue: 'A fragrant roadside flowerbed lining the stone walkway.',
  },
  {
    id: 'tpl_flowerbed',
    name: 'Floral Patch (2x2)',
    icon: '🌺',
    category: 'Foliage & Nature',
    w: 2,
    h: 2,
    kind: 'flowerbed',
    subType: 'flowerbed',
    desc: 'Neat colorful garden flower patch (2x2)',
    defaultDialogue: 'A neatly arranged colorful flower patch filling the street corner with fresh fragrance.',
  },
  {
    id: 'tpl_sunflower_bed',
    name: 'Sunflower Patch',
    icon: '🌻',
    category: 'Foliage & Nature',
    w: 2,
    h: 2,
    kind: 'flowerbed',
    subType: 'sunflower_bed',
    desc: 'Bright yellow sunflowers facing south toward the sun (2x2)',
    defaultDialogue: 'Bright sunflowers turning joyfully toward the light, radiating uplifting energy to passersby.',
  },
  {
    id: 'tpl_rock_boulder',
    name: 'Strength Boulder',
    icon: '🪨',
    category: 'Foliage & Nature',
    w: 1,
    h: 1,
    kind: 'object',
    subType: 'rock_boulder',
    desc: 'Classic heavy Pokémon overworld Strength boulder (1x1)',
    defaultDialogue: 'A massive, solid boulder. It looks like only a Pokémon knowing HM Strength could push it aside!',
  },
  {
    id: 'tpl_lily_pond',
    name: 'Lotus & Magikarp Pond',
    icon: '🪷',
    category: 'Foliage & Nature',
    w: 2,
    h: 2,
    kind: 'object',
    subType: 'lily_pond',
    desc: 'Mini stone pond with lotus pads & Magikarp silhouettes (2x2)',
    defaultDialogue: 'A tranquil lotus pond with crystal-clear water. Look closely and you will spot a Magikarp darting underneath!',
  },
  {
    id: 'tpl_berry_pot',
    name: 'Ceramic Berry Pot',
    icon: '🫐',
    category: 'Foliage & Nature',
    w: 1,
    h: 1,
    kind: 'object',
    subType: 'berry_pot',
    desc: 'Clay pot cultivating rare Berry seedlings (1x1)',
    defaultDialogue: 'A carefully tended terracotta planter sprouting rare, high-quality Berry seeds.',
  },
  {
    id: 'tpl_tree_palm',
    name: 'Coastal Palm Tree',
    icon: '🌴',
    category: 'Foliage & Nature',
    w: 2,
    h: 2,
    kind: 'tree',
    subType: 'tree_palm',
    desc: 'Tropical coastal palm with coconuts (2x2)',
    defaultDialogue: 'A coastal palm tree swaying in the sea breeze, topped with fresh coconuts beneath green fronds!',
  },
  {
    id: 'tpl_tree_willow',
    name: 'Lakeside Willow Tree',
    icon: '🌿',
    category: 'Foliage & Nature',
    w: 2,
    h: 2,
    kind: 'tree',
    subType: 'tree_willow',
    desc: 'Waterside willow tree with graceful cascading leaves (2x2)',
    defaultDialogue: 'A shady willow tree trailing curtains of delicate leaves gently in the wind.',
  },
  {
    id: 'tpl_tree_bamboo',
    name: 'Zen Bamboo Grove',
    icon: '🎋',
    category: 'Foliage & Nature',
    w: 2,
    h: 2,
    kind: 'tree',
    subType: 'tree_bamboo',
    desc: 'Segmented green bamboo cluster suited to Eastern shrines (2x2)',
    defaultDialogue: 'A tall green bamboo cluster. The rustle of its leaves brings timeless Zen tranquility.',
  },
  {
    id: 'tpl_tree_dead',
    name: 'Mystical Deadwood Tree',
    icon: '🥀',
    category: 'Foliage & Nature',
    w: 2,
    h: 2,
    kind: 'tree',
    subType: 'tree_dead',
    desc: 'Bare gnarled ancient tree evoking Dark Castle atmosphere (2x2)',
    defaultDialogue: 'A weathered leafless tree standing resolute against the evening mist — right at home near the Dark Castle.',
  },
  {
    id: 'tpl_tree_golden',
    name: 'Golden Celestia Tree',
    icon: '✨',
    category: 'Foliage & Nature',
    w: 2,
    h: 2,
    kind: 'tree',
    subType: 'tree_golden',
    desc: 'Sacred golden-leafed Sky Castle tree glowing softly (2x2)',
    defaultDialogue: 'A radiant Celestia tree whose golden leaves shimmer like first light over the Sky Citadel.',
  },
  {
    id: 'tpl_lavender_bed',
    name: 'Lavender Flower Patch',
    icon: '💜',
    category: 'Foliage & Nature',
    w: 2,
    h: 2,
    kind: 'flowerbed',
    subType: 'lavender_bed',
    desc: 'Fragrant Kalos-style purple lavender bed (2x2)',
    defaultDialogue: 'A lush purple lavender bed in full bloom, drifting a calming scent across the entire courtyard.',
  },
  {
    id: 'tpl_rose_bed',
    name: 'Royal Rose Bed',
    icon: '🌹',
    category: 'Foliage & Nature',
    w: 2,
    h: 1,
    kind: 'flowerbed',
    subType: 'rose_bed',
    desc: 'Marble-bordered planter of red & white palace roses (2x1)',
    defaultDialogue: 'A royal rose bed cultivated with crimson and alabaster blooms fit for a palace garden.',
  },
  {
    id: 'tpl_bush_flower',
    name: 'Hydrangea Bloom Bush',
    icon: '🌺',
    category: 'Foliage & Nature',
    w: 1,
    h: 1,
    kind: 'object',
    subType: 'bush_flower',
    desc: 'Rounded bush bursting with sky-blue, violet & pink blossoms (1x1)',
    defaultDialogue: 'A rounded hydrangea bush overflowing with clusters of sky-blue, lavender, and rose petals.',
  },
  {
    id: 'tpl_mushroom_patch',
    name: 'Glowshroom Cluster',
    icon: '🍄',
    category: 'Foliage & Nature',
    w: 1,
    h: 1,
    kind: 'object',
    subType: 'mushroom_patch',
    desc: 'Forest patch of red-spotted toadstools & cyan glowshrooms (1x1)',
    defaultDialogue: 'A cluster of forest mushrooms where crimson caps sit beside softly glowing cyan spores.',
  },
  {
    id: 'tpl_tree_stump',
    name: 'Mossy Tree Stump',
    icon: '🪵',
    category: 'Foliage & Nature',
    w: 1,
    h: 1,
    kind: 'object',
    subType: 'tree_stump',
    desc: 'Aged timber stump with tree rings, moss & a fresh sprout (1x1)',
    defaultDialogue: 'An old tree stump showing crisp annual rings while a bright green sapling sprouts beside it.',
  },
  {
    id: 'tpl_fallen_log',
    name: 'Mossy Fallen Log',
    icon: '🪵',
    category: 'Foliage & Nature',
    w: 2,
    h: 1,
    kind: 'object',
    subType: 'fallen_log',
    desc: 'Emerald moss-draped log framing forest paths (2x1)',
    defaultDialogue: 'A weathered fallen log carpeted in plush green moss and tiny woodland mushrooms.',
  },
  {
    id: 'tpl_reeds_clump',
    name: 'Waterside Reeds & Cattails',
    icon: '🌾',
    category: 'Foliage & Nature',
    w: 1,
    h: 1,
    kind: 'object',
    subType: 'reeds_clump',
    desc: 'Waterside reeds and natural brown cattails (1x1)',
    defaultDialogue: 'Clumps of tall reeds and cattails swaying gently along the water’s edge.',
  },
  {
    id: 'tpl_mossy_rock',
    name: 'Giant Mossy Boulder',
    icon: '🪨',
    category: 'Foliage & Nature',
    w: 2,
    h: 2,
    kind: 'object',
    subType: 'mossy_rock',
    desc: 'Large granite rock formation veiled in emerald moss (2x2)',
    defaultDialogue: 'An ancient granite boulder blanketed in thick emerald moss and delicate ferns.',
  },
  {
    id: 'tpl_crystal_cluster',
    name: 'Natural Quartz Cluster',
    icon: '💎',
    category: 'Foliage & Nature',
    w: 1,
    h: 1,
    kind: 'object',
    subType: 'crystal_cluster',
    desc: 'Cyan-violet quartz crystal cluster shimmering with energy (1x1)',
    defaultDialogue: 'A natural crystal cluster refracting dazzling cyan and violet light beams.',
  },
  {
    id: 'tpl_natural_spring',
    name: 'Natural Stone Spring',
    icon: '♨️',
    category: 'Foliage & Nature',
    w: 2,
    h: 2,
    kind: 'object',
    subType: 'natural_spring',
    desc: 'Tiered stone hot-spring pool with warm, crystal water (2x2)',
    defaultDialogue: 'A crystal-clear rocky hot spring whose warm ripples restore weary explorers’ spirits!',
  },
  {
    id: 'tpl_cactus_saguaro',
    name: 'Flowering Saguaro Cactus',
    icon: '🌵',
    category: 'Foliage & Nature',
    w: 1,
    h: 1,
    kind: 'object',
    subType: 'cactus_saguaro',
    desc: 'Two-armed desert cactus topped with bright blossoms (1x1)',
    defaultDialogue: 'A resilient desert cactus blooming with cheerful yellow and pink crown flowers.',
  },

  // 🪑 2. Furniture & Streetscape Lights
  {
    id: 'tpl_lamp',
    name: 'Classic Street Lamp',
    icon: '💡',
    category: 'Furniture & Lights',
    w: 1,
    h: 2,
    kind: 'lamp',
    subType: 'lamp',
    desc: 'Warm wrought-iron evening street lantern (1x2)',
    defaultDialogue: 'A classic wrought-iron street lamp lighting the paths of trainers at night.',
  },
  {
    id: 'tpl_stone_lantern',
    name: 'Tōrō Stone Lantern',
    icon: '🏮',
    category: 'Furniture & Lights',
    w: 1,
    h: 2,
    kind: 'lamp',
    subType: 'stone_lantern',
    desc: 'Traditional Japanese shrine garden stone lantern (1x2)',
    defaultDialogue: 'A traditional Tōrō stone lantern casting a gentle, peaceful glow at dusk.',
  },
  {
    id: 'tpl_lamp_cyber',
    name: 'Cyber LED Garden Pillar',
    icon: '💠',
    category: 'Furniture & Lights',
    w: 1,
    h: 2,
    kind: 'lamp',
    subType: 'lamp_cyber',
    desc: 'Futuristic cyan neon light pillar for Lab & Tech zones (1x2)',
    defaultDialogue: 'An energy-efficient modern Cyber LED light pillar radiating futuristic cyan neon.',
  },
  {
    id: 'tpl_bench',
    name: 'Wooden Park Bench',
    icon: '🪑',
    category: 'Furniture & Lights',
    w: 2,
    h: 1,
    kind: 'bench',
    subType: 'bench',
    desc: 'Sturdy timber resting bench for town visitors (2x1)',
    defaultDialogue: 'A sturdy wooden park bench — a comfortable spot to sit back and rest.',
  },
  {
    id: 'tpl_cafe_table',
    name: 'Outdoor Café Parasol Table',
    icon: '⛱️',
    category: 'Furniture & Lights',
    w: 2,
    h: 2,
    kind: 'object',
    subType: 'cafe_table',
    desc: 'Round bistro table with striped parasol & chairs (2x2)',
    defaultDialogue: 'An open-air café table shaded by a striped parasol — ideal for coffee, coding & system design.',
  },
  {
    id: 'tpl_picnic_set',
    name: 'Picnic Blanket & Basket',
    icon: '🧺',
    category: 'Furniture & Lights',
    w: 2,
    h: 2,
    kind: 'object',
    subType: 'picnic_set',
    desc: 'Red-checkered picnic mat with wicker snack hamper (2x2)',
    defaultDialogue: 'A cozy picnic setup on the lawn stocked with fresh sandwiches and herbal tea.',
  },
  {
    id: 'tpl_mailbox_red',
    name: 'Red Retro Mailbox',
    icon: '📮',
    category: 'Furniture & Lights',
    w: 1,
    h: 1,
    kind: 'object',
    subType: 'mailbox_red',
    desc: 'Classic scarlet postbox for quick contact notes (1x1)',
    defaultDialogue: 'A classic town postbox. Looking for collaboration or project inquiries? Email Zulfan at zulfan.ang@gmail.com!',
  },
  {
    id: 'tpl_trash_bin',
    name: 'Recycling & Waste Bin',
    icon: '♻️',
    category: 'Furniture & Lights',
    w: 1,
    h: 1,
    kind: 'object',
    subType: 'trash_bin',
    desc: 'Sorted organic & recyclable municipal bin (1x1)',
    defaultDialogue: 'Dual sorting bins keeping Zulfan’s Town clean, green, and eco-friendly.',
  },
  {
    id: 'tpl_kiosk',
    name: 'Barista Café Kiosk',
    icon: '☕',
    category: 'Furniture & Lights',
    w: 5,
    h: 4,
    kind: 'object',
    subType: 'kiosk',
    desc: 'Outdoor espresso & Castelia Cones barista kiosk (5x4)',
    defaultDialogue: 'Specialty roasts & Castelia Cones crafted fresh for devs & trainers! "Today\'s blend: Dark Roasted TypeScript with notes of React & zero runtime bugs!"',
  },
  {
    id: 'tpl_garden',
    name: 'Berry Garden & Sakura Grove',
    icon: '🌸',
    category: 'Foliage & Nature',
    w: 7,
    h: 9,
    kind: 'object',
    subType: 'garden',
    desc: 'Organic berry orchard & blooming cherry trees (7x9)',
    defaultDialogue: 'Oran, Sitrus, and Cheri berries thrive beneath blossoming sakura trees — a tranquil haven to recharge!',
  },

  // ⚡ 3. Pokémon World & Overworld Champions
  {
    id: 'tpl_arceus',
    name: 'Arceus the Alpha Creator',
    icon: '🌟',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'arceus',
    desc: 'Mythical Alpha Pokémon, Architect of the Universe (2x2)',
    defaultDialogue: "ARCEUS: 'Dooo-oooonnn...!' ✨ Golden cosmic radiance shines from Arceus's Wheel, watching over creation with timeless wisdom.",
  },
  {
    id: 'tpl_reshiram',
    name: 'Reshiram of Truth',
    icon: '🤍',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'reshiram',
    desc: 'Vast White Legendary Fire/Dragon Pokémon (2x2)',
    defaultDialogue: "RESHIRAM: 'Vaaa-zhooom...!' 🤍🔥 Reshiram's turbine tail blazes with the white fire of pure truth above Zulfan's Town.",
  },
  {
    id: 'tpl_zekrom',
    name: 'Zekrom of Ideals',
    icon: '🖤',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'zekrom',
    desc: 'Deep Black Legendary Electric/Dragon Pokémon (2x2)',
    defaultDialogue: "ZEKROM: 'Bzzzz-Vrrrooom...!' 🖤⚡ Zekrom's generator tail spins wildly, crackling with high-voltage thunderbolts.",
  },
  {
    id: 'tpl_giratina',
    name: 'Giratina of Distortion',
    icon: '👻',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'giratina',
    desc: 'Renegade Ghost/Dragon Lord of the Distortion World (2x2)',
    defaultDialogue: "GIRATINA: 'Gyaaa-shhhooo...!' 👻🌌 Antimatter mist swirls from Giratina's shadowed wings as it preserves cosmic equilibrium.",
  },
  {
    id: 'tpl_palkia',
    name: 'Palkia of Space',
    icon: '🌌',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'palkia',
    desc: 'Spatial Water/Dragon Ruler of Dimensions (2x2)',
    defaultDialogue: "PALKIA: 'Gyaaa-ooohhn...!' 🌌💧 Space-warping ripples pulse from the pearls on Palkia's shoulders.",
  },
  {
  id: 'tpl_dialga',
    name: 'Dialga of Time',
    icon: '⏳',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'dialga',
    desc: 'Temporal Steel/Dragon Master of Time Flow (2x2)',
    defaultDialogue: "DIALGA: 'Gugyugubah...!' ⏳🔷 Temporal distortion pulses from Dialga's chest diamond, keeping past, present & future in sync.",
  },
  {
    id: 'tpl_charizard',
    name: 'Charizard the Flame Dragon',
    icon: '🔥',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'charizard',
    desc: 'Fierce Fire/Flying partner blazing with spirit (2x2)',
    defaultDialogue: "CHARIZARD: 'GRAAAWWWRRR...!' 🔥 Charizard's tail flame burns bright, wings poised to soar across the skies beside its Trainer.",
  },
  {
    id: 'tpl_tyranitar',
    name: 'Tyranitar the Armored Rock',
    icon: '🪨',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'tyranitar',
    desc: 'Rock/Dark Armor Pokémon clad in mountain-hard plate (2x2)',
    defaultDialogue: "TYRANITAR: 'Gwoooaaargh...!' 🪨 Fine desert grit swirls around Tyranitar's feet as it guards the peace of Zulfan's Town.",
  },
  {
    id: 'tpl_garchomp',
    name: 'Garchomp the Mach Dragon',
    icon: '🦈',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'garchomp',
    desc: 'Dragon/Ground Mach Pokémon faster than a jet fighter (2x2)',
    defaultDialogue: "GARCHOMP: 'Gyaaa-shhh...!' 🦈🌪️ Garchomp's razor wing-fins slice the air at supersonic patrol speed.",
  },
  {
    id: 'tpl_urshifu',
    name: 'Urshifu G-Max Rapid Strike',
    icon: '🥋',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'urshifu',
    desc: 'Gigantamax Water/Fighting Wushu Master of Rapid Flow (2x2)',
    defaultDialogue: "URSHIFU: 'Hssshaaarrr-kwooo...!' 🥋🌊 Raging azure currents thunder around Gigantamax Urshifu in focused martial stance.",
  },
  {
    id: 'tpl_rayquaza',
    name: 'Rayquaza the Sky High Dragon',
    icon: '🐉',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'rayquaza',
    desc: 'Dragon/Flying Ruler of the Ozone Layer (2x2)',
    defaultDialogue: "RAYQUAZA: 'Kyyyaaaarrrr-shooo...!' 🐉⚡ Emerald stratospheric currents spiral around Rayquaza as it balances the skies of Zulfan's Town.",
  },
  {
    id: 'tpl_groudon',
    name: 'Groudon the Continent Titan',
    icon: '🌋',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'groudon',
    desc: 'Ground-type Sovereign of Magma & Continents (2x2)',
    defaultDialogue: "GROUDON: 'Gwoooaaarrr-ghuuu...!' 🌋🔥 The earth trembles beneath Desolate Land's crimson aura as Groudon steadies the landmasses.",
  },
  {
    id: 'tpl_kyogre',
    name: 'Kyogre the Sea Basin Titan',
    icon: '🌊',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'kyogre',
    desc: 'Water-type Sovereign of Ocean Trenches & Primordial Seas (2x2)',
    defaultDialogue: "KYOGRE: 'Gyaaa-oooh-shuuu...!' 🌊💧 Towering swells and Primordial Sea mist rise calmly around Kyogre's oceanic silhouette.",
  },
  {
    id: 'tpl_latios',
    name: 'Latios the Eon Jet',
    icon: '✈️',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'latios',
    desc: 'Dragon/Psychic Eon Pokémon outpacing supersonic jets (2x2)',
    defaultDialogue: "LATIOS: 'Shwiii-shooo...!' ✈️🔷 Latios streaks overhead faster than sound, sweeping its jet wings across Zulfan's Town.",
  },
  {
    id: 'tpl_latias',
    name: 'Latias the Eon Mist Guardian',
    icon: '💖',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'latias',
    desc: 'Dragon/Psychic Eon Pokémon with light-refracting down (2x2)',
    defaultDialogue: "LATIAS: 'Kyuuu-wiiin...!' 💖✨ Latias glides gracefully through shimmering mist, sharing warmth across Zulfan's Town.",
  },
  {
    id: 'tpl_darkrai',
    name: 'Darkrai the Pitch-Black Shadow',
    icon: '🌑',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'darkrai',
    desc: 'Mythical Dark Pokémon guarding illusions & night dreams (2x2)',
    defaultDialogue: "DARKRAI: 'Zzzz-shhhwaaaddd...!' 🌑💤 Deep shadow mist coils beneath Darkrai's cloak at the quiet border between dreams and night.",
  },
  {
    id: 'tpl_necrozma_dusk_mane',
    name: 'Necrozma (Dusk Mane)',
    icon: '🦁',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'necrozma',
    desc: 'Psychic/Steel Prism Pokémon harnessing blinding solar force (2x2)',
    defaultDialogue: "NECROZMA: 'Ggg-rraaa-shhh-kzzzt...!' 🦁☀️ Obsidian crystal prisms resonate with blazing Sunsteel energy across Zulfan's Town.",
  },
  {
    id: 'tpl_lunala',
    name: 'Lunala the Moone Beast',
    icon: '🌙',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'lunala',
    desc: 'Psychic/Ghost Emissary of the Full Moon (2x2)',
    defaultDialogue: "LUNALA: 'Mahaaalo-laaa...!' 🌙✨ Crescent wings unfurl in Full Moon phase, scattering peaceful starlight over Zulfan's Town.",
  },
  {
    id: 'tpl_solgaleo',
    name: 'Solgaleo the Sunne Beast',
    icon: '☀️',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'solgaleo',
    desc: 'Psychic/Steel Emissary of the Radiant Sun (2x2)',
    defaultDialogue: "SOLGALEO: 'Laaa-lionnn-shooo...!' ☀️🦁 Solgaleo's golden mane ignites in Radiant Sun phase, pouring tireless solar energy into Zulfan's Town.",
  },
  {
    id: 'tpl_samurott',
    name: 'Samurott the Seamitar Master',
    icon: '⚔️',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'samurott',
    desc: 'Unova Formidable Pokémon wielding precision seamitar blades (2x2)',
    defaultDialogue: "SAMUROTT: 'Rrrwooon-kllliiinggg...!' ⚔️🌊 Samurott unsheathes twin shell seamitars in a flash, cutting waves cleanly in two.",
  },
  {
    id: 'tpl_empoleon',
    name: 'Empoleon the Ocean Emperor',
    icon: '🐧',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'empoleon',
    desc: 'Sinnoh Water/Steel Emperor crowned with a golden trident (2x2)',
    defaultDialogue: "EMPOLEON: 'Gwooon-piiinggg...!' 🐧👑 Steel-edged wings part the northern waves as Empoleon commands iron order.",
  },
  {
    id: 'tpl_regigigas',
    name: 'Regigigas the Continent Mover',
    icon: '🗿',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'regigigas',
    desc: 'Colossal Titan said to have towed the continents into place (2x2)',
    defaultDialogue: "REGIGIGAS: 'Zuuugii-giiigaaas...!' 🗿⚡ Ancient seven-rune eyes glow steadily as the Colossal Titan anchors Zulfan's Town.",
  },
  {
    id: 'tpl_koraidon',
    name: 'Koraidon the Winged King',
    icon: '🦖',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'koraidon',
    desc: 'Paldea Paradox Fighting/Dragon Apex Rider (2x2)',
    defaultDialogue: "KORAIDON: 'Gyaaaas-krrrooo...!' 🦖🔥 Golden plumes shimmer and Orichalcum Pulse flares as Koraidon readies a supersonic sprint.",
  },
  {
    id: 'tpl_eternatus',
    name: 'Eternatus the Dynamax Core',
    icon: '☄️',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'eternatus',
    desc: 'Poison/Dragon cosmic core powering Galar Dynamax energy (2x2)',
    defaultDialogue: "ETERNATUS: 'Krrr-shhhwaaazzz...!' ☄️⚡ Its plasma core beams boundless Dynamax particles across Zulfan's skyline.",
  },
  {
    id: 'tpl_gyarados',
    name: 'Gyarados the Atrocious Sea Wyrm',
    icon: '🐉',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'gyarados',
    desc: 'Water/Flying tempest serpent charging through crashing waves (2x2)',
    defaultDialogue: "GYARADOS: 'Gwoooaaargh... Roaaar!' 🌊🐉 Surging breakers roar as Gyarados coils vigilantly above Zulfan's coastal waters.",
  },
  {
    id: 'tpl_lucario',
    name: 'Lucario the Aura Guardian',
    icon: '🌀',
    category: 'Pokémon World',
    w: 1,
    h: 1,
    kind: 'npc',
    subType: 'lucario',
    desc: 'Fighting/Steel Aura Pokémon sensing intent & harmony (1x1)',
    defaultDialogue: "LUCARIO: 'Zulfan's aura resonates strongly here!' 🌀 Cerulean aura pulses calmly from Lucario's paws.",
  },
  {
    id: 'tpl_mewtwo',
    name: 'Mewtwo the Arena Challenger',
    icon: '🔮',
    category: 'Pokémon World',
    w: 1,
    h: 1,
    kind: 'npc',
    subType: 'mewtwo',
    desc: 'Psychic Legendary presiding over the Battle Arena (1x1)',
    defaultDialogue: "MEWTWO: 'I was not born to lose. This human mind... intriguing.' Prove your engineering sharpness at the Battle Arena!",
  },
  {
    id: 'tpl_pokeball_item',
    name: 'Poké Ball Item Capsule',
    icon: '🔴',
    category: 'Pokémon World',
    w: 1,
    h: 1,
    kind: 'object',
    subType: 'pokeball_item',
    desc: 'Classic Poké Ball item capsule resting on the ground (1x1)',
    defaultDialogue: 'A Poké Ball lies on the ground! Inside is a research note: "Use modular architecture for enterprise application scalability."',
  },
  {
    id: 'tpl_pokestop',
    name: 'PokéStop Spin Pillar',
    icon: '📍',
    category: 'Pokémon World',
    w: 1,
    h: 2,
    kind: 'object',
    subType: 'pokestop',
    desc: 'PokéStop beacon pillar with spinning photo disc (1x2)',
    defaultDialogue: "Zulfan's Town PokéStop! Spin the photo disc to collect adventure items and refresh your exploring spirit.",
  },
  {
    id: 'tpl_snorlax',
    name: 'Snorlax the Heavyweight Titan',
    icon: '😴',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'snorlax',
    desc: 'Chill Normal-type giant packing a seismic Body Slam (2x2)',
    defaultDialogue: "SNORLAX: 'Yaaawnnn... Gaaarrr!' 😴💤 Snorlax yawns wide while patting its full belly, anchoring calm stability across Zulfan's Town.",
  },
  {
    id: 'tpl_lugia',
    name: 'Lugia Guardian of the Seas',
    icon: '🌊',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'lugia',
    desc: 'Psychic/Flying Guardian of the Seas & Storm Tamer (2x2)',
    defaultDialogue: "LUGIA: 'Gyaaa-oooor-shuuu...!' 🌊🌪️ [Tech Guardian: Full-Stack Calm in Storms, Sea-Scale Traffic & Airflow] A beat of Lugia's silver wings calms raging storms under peak load.",
  },
  {
    id: 'tpl_archaludon',
    name: 'Archaludon Electro Shot Tower',
    icon: '⚡',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'archaludon',
    desc: 'Steel/Dragon Railgun Bridge discharging Electro Shot (2x2)',
    defaultDialogue: "ARCHALUDON: 'Zzzzt-CLANGGG...!' ⚡🌉 [Tech Guardian: Structural Steel Architecture & High-Voltage Data Pipelines] Charges its steel rails and fires high-voltage Electro Shots across the network.",
  },
  {
    id: 'tpl_gougingfire',
    name: 'Gouging Fire Magma Sovereign',
    icon: '🔥',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'gougingfire',
    desc: 'Paradox Fire/Dragon shielded by blazing Burning Bulwark (2x2)',
    defaultDialogue: "GOUGING FIRE: 'Grrraa-OOOORRR!' 🔥🌋 [Tech Guardian: Hardened Firewall Bastion & Volcanic Compute Cores] Burning Bulwark incinerates threats and protects system integrity.",
  },
  {
    id: 'tpl_greattusk',
    name: 'Great Tusk Iron-Tusk Titan',
    icon: '🐘',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'greattusk',
    desc: 'Paradox Ground/Fighting titan charging with Headlong Rush (2x2)',
    defaultDialogue: "GREAT TUSK: 'Brrrooo-THUDDD!' 🐘🪨 [Tech Guardian: Heavy Data Ingestion & Unstoppable Throughput] Ploughs through bottlenecks with primal tusks and Headlong Rush!",
  },
  {
    id: 'tpl_kyurem',
    name: 'Kyurem the Boundary Dragon',
    icon: '❄️',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'kyurem',
    desc: 'Dragon/Ice Sovereign of absolute zero & Glaciate (2x2)',
    defaultDialogue: "KYUREM: 'Krrrr-SHHHOOO...!' ❄️💎 [Tech Guardian: Sub-Zero Latency Optimization & Immutable State Snapshots] Freezes bottlenecks instantly with Glaciate crystals.",
  },
  {
    id: 'tpl_salamence',
    name: 'Salamence Crimson Sky Wing',
    icon: '🐲',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'npc',
    subType: 'salamence',
    desc: 'Dragon/Flying Pseudo-Legendary ruling the skies with Draco Meteor (2x2)',
    defaultDialogue: "SALAMENCE: 'Gyaaa-RAAAHHH!' 🐲☄️ [Tech Guardian: Cloud Flight Orchestration & High-Altitude Scalability] Scarlet wings slice the sky while raining down Draco Meteors!",
  },
  {
    id: 'tpl_pikachu',
    name: 'Cheerful Pikachu Mascot',
    icon: '⚡',
    category: 'Pokémon World',
    w: 1,
    h: 1,
    kind: 'object',
    subType: 'pikachu',
    desc: 'Friendly Pikachu mascot with a lively lightning tail (1x1)',
    defaultDialogue: 'Pikachu: "Pika-pika! Chaaarrr!" ⚡ Pikachu greets you with a joyful hop and tiny electric sparks on its red cheeks!',
  },
  {
    id: 'tpl_sub_doll',
    name: 'Substitute Training Doll',
    icon: '🦖',
    category: 'Pokémon World',
    w: 1,
    h: 1,
    kind: 'object',
    subType: 'sub_doll',
    desc: 'Green dinosaur Substitute decoy for battle drills (1x1)',
    defaultDialogue: 'A Substitute (Migawari) decoy doll ready to absorb a heavy hit and keep team focus razor-sharp!',
  },
  {
    id: 'tpl_egg_incubator',
    name: 'Pokémon Egg Incubator',
    icon: '🥚',
    category: 'Pokémon World',
    w: 1,
    h: 2,
    kind: 'object',
    subType: 'egg_incubator',
    desc: 'Glass bio-lab capsule warming a Pokémon Egg (1x2)',
    defaultDialogue: 'Bio-Tech Lab Incubator: A mystery Pokémon Egg stays warm inside. Its heartbeat reads steady and healthy!',
  },
  {
    id: 'tpl_pc_terminal',
    name: "Bill's PC Terminal",
    icon: '💻',
    category: 'Pokémon World',
    w: 1,
    h: 2,
    kind: 'object',
    subType: 'pc_terminal',
    desc: 'Outdoor Pokémon Cloud Storage terminal (1x2)',
    defaultDialogue: 'Bill\'s PC Terminal: "Someone\'s PC". Synced with cloud storage to manage your Pokémon roster and project artifacts.',
  },
  {
    id: 'tpl_poke_house',
    name: 'Cozy Pokémon Doghouse',
    icon: '🏠',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'object',
    subType: 'poke_house',
    desc: 'Snug red-tiled wooden shelter for companion critters (2x2)',
    defaultDialogue: 'A cozy red-roofed lodge for walking partners to rest up after a long day of exploring.',
  },
  {
    id: 'tpl_ancient_pillar',
    name: 'Paradox Ancient Pillar',
    icon: '🏛️',
    category: 'Pokémon World',
    w: 1,
    h: 2,
    kind: 'object',
    subType: 'ancient_pillar',
    desc: 'Area Zero monolith etched with golden solar runes (1x2)',
    defaultDialogue: 'Ancient Paradox Monolith (Habitat for Koraidon, Gouging Fire & Great Tusk): Golden runes pulse with Area Zero energy.',
  },
  {
    id: 'tpl_volcanic_vent',
    name: 'Volcanic Magma Vent',
    icon: '🌋',
    category: 'Pokémon World',
    w: 1,
    h: 1,
    kind: 'object',
    subType: 'volcanic_vent',
    desc: 'Glowing mini lava caldera for Fire & Paradox Pokémon (1x1)',
    defaultDialogue: 'Active Magma Vent: Volcanic steam keeps the core habitat warm for Gouging Fire and Charizard.',
  },
  {
    id: 'tpl_alloy_beacon',
    name: 'Alloy Skybridge Beacon',
    icon: '🗼',
    category: 'Pokémon World',
    w: 1,
    h: 2,
    kind: 'object',
    subType: 'alloy_beacon',
    desc: 'Steel electro-conductor pylon for Archaludon & Salamence (1x2)',
    defaultDialogue: "Electro Steel Pylon: Collects atmospheric charge for Archaludon's Electro Shot and Salamence's flight telemetry.",
  },
  {
    id: 'tpl_frost_shrine',
    name: 'Boundary Frost Shrine',
    icon: '🧊',
    category: 'Pokémon World',
    w: 2,
    h: 2,
    kind: 'object',
    subType: 'frost_shrine',
    desc: 'Absolute-zero crystal shrine for the Tao Trio & Kyurem (2x2)',
    defaultDialogue: 'Boundary Frost Shrine (Habitat for Kyurem & Tao Trio): Emits eternal glacial chill and Unova resonance.',
  },

  // 👾 3b. Digimon World (Auto-generated from DIGIMON_CATALOG Tier 1+)
  ...DIGIMON_CATALOG.map((d) => ({
    id: `tpl_digi_${d.id}`,
    name: d.title,
    icon: d.iconEmoji,
    category: 'Digimon World' as const,
    w: 2,
    h: 2,
    kind: 'digimon' as const,
    subType: d.id,
    desc: `${d.stage} • ${d.attribute} | Move: ${d.signatureMove} (2x2)`,
    defaultDialogue: `${d.name.toUpperCase()} (${d.stage} · ${d.attribute}): "${d.lore}" Signature Move: ${d.signatureMove}.`,
  })),

  // 💻 4. Tech, AI & Engineering Props
  {
    id: 'tpl_server_rack',
    name: 'Edge AI Server Cabinet',
    icon: '🖥️',
    category: 'Tech & AI',
    w: 1,
    h: 2,
    kind: 'object',
    subType: 'server_rack',
    desc: 'Weatherproof outdoor GPU server rack with active LEDs (1x2)',
    defaultDialogue: 'Edge AI Server Cabinet: Powered by TensorRT GPU acceleration for ultra-low-latency YOLOv11 inference (~1.8 ms/frame).',
  },
  {
    id: 'tpl_solar_panel',
    name: 'Smart Grid Solar Panel',
    icon: '☀️',
    category: 'Tech & AI',
    w: 2,
    h: 2,
    kind: 'object',
    subType: 'solar_panel',
    desc: 'Blue photovoltaic array supplying clean renewable power (2x2)',
    defaultDialogue: 'Smart Grid Solar Array: Generates sustainable clean power independently for all civic compute nodes.',
  },
  {
    id: 'tpl_drone_pad',
    name: 'AeroScan Drone Helipad',
    icon: '🚁',
    category: 'Tech & AI',
    w: 2,
    h: 2,
    kind: 'object',
    subType: 'drone_pad',
    desc: 'Mini H-pad with autonomous AeroScan quadcopter drone (2x2)',
    defaultDialogue: 'AeroScan Aerial AI Pad: Autonomous drone cleared for takeoff on aerial computer-vision reconnaissance.',
  },
  {
    id: 'tpl_holo_projector',
    name: '3D Hologram Projector',
    icon: '🌐',
    category: 'Tech & AI',
    w: 1,
    h: 2,
    kind: 'object',
    subType: 'holo_projector',
    desc: 'Interactive cyan cubic wireframe hologram emitter (1x2)',
    defaultDialogue: '3D Hologram Projector: Displays live multi-agent system architecture topology and real-time graph telemetry.',
  },
  {
    id: 'tpl_bike_rack',
    name: 'Acro & Mach Bike Rack',
    icon: '🚲',
    category: 'Tech & AI',
    w: 2,
    h: 1,
    kind: 'object',
    subType: 'bike_rack',
    desc: 'Wrought-iron bike rack stocked with Mach & Acro Bikes (2x1)',
    defaultDialogue: 'Town Bike Stand: Grab a Mach Bike for blistering straightaways or an Acro Bike for nimble cliffside tricks!',
  },
  {
    id: 'tpl_sat_dish',
    name: 'Telemetry Satellite Dish',
    icon: '📡',
    category: 'Tech & AI',
    w: 2,
    h: 2,
    kind: 'object',
    subType: 'sat_dish',
    desc: 'Ground-station telemetry parabolic dish tracking orbits (2x2)',
    defaultDialogue: 'Satellite Telemetry Dish: Downlinking real-time aerial imagery and GIS coordinates for regional mapping.',
  },
  {
    id: 'tpl_rover_bot',
    name: 'LiDAR Courier Rover',
    icon: '🤖',
    category: 'Tech & AI',
    w: 1,
    h: 1,
    kind: 'object',
    subType: 'rover_bot',
    desc: 'Six-wheeled autonomous rover using LiDAR & SLAM navigation (1x1)',
    defaultDialogue: 'Autonomous LiDAR Courier Bot: Runs SLAM localization & distance-sensor pathing to deliver packages town-wide.',
  },

  // ⛲ 5. Town Facilities & Landmarks
  {
    id: 'tpl_torii_gate',
    name: 'Shrine Torii Gate',
    icon: '⛩️',
    category: 'Town & Facilities',
    w: 3,
    h: 2,
    kind: 'object',
    subType: 'torii_gate',
    desc: 'Vermilion ceremonial gate welcoming park visitors (3x2)',
    defaultDialogue: 'Traditional Torii Gate marking the serene entrance toward Zulfan Town’s tranquil garden trails.',
  },
  {
    id: 'tpl_jukebox',
    name: 'Retro Music Jukebox',
    icon: '🎵',
    category: 'Town & Facilities',
    w: 1,
    h: 2,
    kind: 'object',
    subType: 'jukebox',
    desc: 'Vintage neon jukebox spinning nostalgic chiptunes (1x2)',
    defaultDialogue: 'Retro Jukebox: Playing 8-bit classics reminiscent of Jubilife and Canalave City. Pure serenity!',
  },
  {
    id: 'tpl_notice_board',
    name: 'Town Notice Board',
    icon: '🪧',
    category: 'Town & Facilities',
    w: 2,
    h: 1,
    kind: 'object',
    subType: 'notice_board',
    desc: 'Roofed wooden bulletin board with town announcements (2x1)',
    defaultDialogue: 'Zulfan Town Bulletin: "Welcome, explorer! Head north to the Dev Center for a complete project showcase."',
  },
  {
    id: 'tpl_vending',
    name: 'Drink Vending Machine',
    icon: '🥤',
    category: 'Town & Facilities',
    w: 1,
    h: 2,
    kind: 'object',
    subType: 'vending',
    desc: 'Automated chilled beverage dispenser (1x2)',
    defaultDialogue: 'Retro Vending Machine stocked with ice-cold Fresh Water, Soda Pop, and Lemonade!',
  },
  {
    id: 'tpl_statue',
    name: 'Pioneer Bronze Statue',
    icon: '🗿',
    category: 'Town & Facilities',
    w: 1,
    h: 1,
    kind: 'object',
    subType: 'statue',
    desc: 'Historic bronze monument sculpture (1x1)',
    defaultDialogue: 'A stately bronze pioneer statue honoring trailblazing engineers and researchers.',
  },
  {
    id: 'tpl_telescope',
    name: 'Sightseeing Telescope',
    icon: '🔭',
    category: 'Town & Facilities',
    w: 2,
    h: 2,
    kind: 'object',
    subType: 'telescope',
    desc: 'Mounted brass coastal overlook telescope (2x2)',
    defaultDialogue: 'Overlook Telescope: Gaze out across the vast ocean horizon and the distant Glitter Lighthouse!',
  },
  {
    id: 'tpl_campfire',
    name: 'Stone-Ring Campfire',
    icon: '🔥',
    category: 'Town & Facilities',
    w: 2,
    h: 2,
    kind: 'object',
    subType: 'campfire',
    desc: 'Warm crackling campfire encircled by river stones (2x2)',
    defaultDialogue: 'A cozy stone-ring campfire crackling cheerfully beneath the open sky.',
  },
  {
    id: 'tpl_tent',
    name: 'Ranger Expedition Tent',
    icon: '⛺',
    category: 'Town & Facilities',
    w: 3,
    h: 3,
    kind: 'object',
    subType: 'tent',
    desc: 'Canvas field base tent for Ranger expeditions (3x3)',
    defaultDialogue: 'Pokémon Ranger Field Tent stocked with topographic maps, brass compasses, and trail gear.',
  },
  {
    id: 'tpl_sign_board',
    name: 'Directional Signpost',
    icon: '🪧',
    category: 'Town & Facilities',
    w: 1,
    h: 1,
    kind: 'sign',
    subType: 'sign',
    desc: 'Wooden signpost with local directions (1x1)',
    defaultDialogue: 'Wayfinder Sign: North to Dev Center & AI Lab, West to Ocean Harbour, East to Battle Arena.',
  },
  {
    id: 'tpl_npc_trainer',
    name: 'Town Citizen Trainer',
    icon: '🚶',
    category: 'Character NPCs',
    w: 1,
    h: 1,
    kind: 'npc',
    subType: 'npc_char_1',
    desc: 'Friendly interactive villager / Trainer NPC using Digimon World DS sprite asset (1×1)',
    defaultDialogue: 'Citizen of Zulfan Town: "Hello Trainer! This world blends a love for classic Pokémon with hands-on AI engineering."',
    biomes: ['town', 'digimon', 'kingdom', 'harbour', 'sky-castle', 'dark-castle'],
  },
  {
    id: 'tpl_fence_water',
    name: 'Waterfront Safety Fence',
    icon: '⚓',
    category: 'Town & Facilities',
    w: 1,
    h: 1,
    kind: 'object',
    subType: 'fence_water',
    desc: 'Iron railing & stone seawall coping along piers/harbours (1x1)',
    defaultDialogue: 'A sturdy waterfront railing keeping pedestrians safe along crashing bay waves.',
  },
  // 🏰 7. Medieval Kingdom (7 Flagship Buildings + 8 Kingdom Props & NPCs)
  {
    id: 'tpl_royal_castle',
    name: 'Grand Royal Citadel',
    icon: '🏰',
    category: '🏰 Medieval Kingdom',
    w: 11,
    h: 9,
    kind: 'building',
    subType: 'royal_castle',
    desc: 'Grand stone citadel with twin spires & portcullis gate (11×9)',
    defaultDialogue: 'Grand Royal Citadel of Avalon: The royal keep flying golden lion banners.',
  },
  {
    id: 'tpl_blacksmith_forge',
    name: 'Dragonflame Blacksmith',
    icon: '⚒️',
    category: '🏰 Medieval Kingdom',
    w: 7,
    h: 6,
    kind: 'building',
    subType: 'blacksmith_forge',
    desc: 'Blazing furnace forge & stone chimney workshop (7×6)',
    defaultDialogue: 'Dragonflame Blacksmith: Royal master smiths hammering fine steel blades and knightly shields.',
  },
  {
    id: 'tpl_medieval_tavern',
    name: 'The Golden Griffin Inn',
    icon: '🍺',
    category: '🏰 Medieval Kingdom',
    w: 8,
    h: 6,
    kind: 'building',
    subType: 'medieval_tavern',
    desc: 'Half-timbered Tudor tavern with warm lantern windows (8×6)',
    defaultDialogue: 'The Golden Griffin Inn: A lively hearth and tavern welcoming travelers across the realm.',
  },
  {
    id: 'tpl_mage_tower',
    name: 'Astral Mage Sanctum',
    icon: '📜',
    category: '🏰 Medieval Kingdom',
    w: 6,
    h: 8,
    kind: 'building',
    subType: 'mage_tower',
    desc: 'Tall arcane tower topped with a violet dome & golden astrolabe (6×8)',
    defaultDialogue: 'Astral Mage Sanctum: High tower of arcane scrolls and celestial star charts.',
  },
  {
    id: 'tpl_knights_barracks',
    name: "Knights' Order Barracks",
    icon: '🛡️',
    category: '🏰 Medieval Kingdom',
    w: 7,
    h: 7,
    kind: 'building',
    subType: 'knights_barracks',
    desc: 'Knightly garrison hall flying silver-and-crimson shields (7×7)',
    defaultDialogue: "Knights' Order Barracks: Sworn garrison defending Avalon's battlements.",
  },
  {
    id: 'tpl_jousting_arena',
    name: 'Royal Jousting Arena',
    icon: '🏇',
    category: '🏰 Medieval Kingdom',
    w: 11,
    h: 9,
    kind: 'building',
    subType: 'jousting_arena',
    desc: 'Tournament tilting lists framed by crimson-and-gold pavilions (11×9)',
    defaultDialogue: 'Royal Jousting Arena: Tournament grounds for noble chivalry and mounted trials.',
  },
  {
    id: 'tpl_royal_chapel',
    name: 'Stained-Glass Abbey',
    icon: '🔔',
    category: '🏰 Medieval Kingdom',
    w: 10,
    h: 9,
    kind: 'building',
    subType: 'royal_chapel',
    desc: 'Gothic abbey with bell spires & radiant rose stained glass (10×9)',
    defaultDialogue: 'Saint Avalon Abbey: A soaring Gothic sanctuary of stained glass and bronze chimes.',
  },
  {
    id: 'tpl_market_stall',
    name: 'Medieval Market Stall',
    icon: '🏪',
    category: '🏰 Medieval Kingdom',
    w: 3,
    h: 2,
    kind: 'object',
    subType: 'market_stall',
    desc: 'Striped fabric-canopy merchant stall (3×2)',
    defaultDialogue: 'Guild bazaar stall vending armor trim, elixirs, and fresh oven bread.',
  },
  {
    id: 'tpl_watchtower',
    name: 'Battlement Watchtower',
    icon: '🗼',
    category: '🏰 Medieval Kingdom',
    w: 3,
    h: 4,
    kind: 'object',
    subType: 'watchtower',
    desc: 'Pointed-roof corner stone watchtower (3×4)',
    defaultDialogue: 'Stone parapet watchtower overlooking the castle moat.',
  },
  {
    id: 'tpl_excalibur_shrine',
    name: 'Excalibur Stone Pedestal',
    icon: '⚔️',
    category: '🏰 Medieval Kingdom',
    w: 2,
    h: 2,
    kind: 'object',
    subType: 'excalibur_shrine',
    desc: 'Sacred stone fountain pedestal holding the Sword Excalibur (2×2)',
    defaultDialogue: 'Sword in the Stone: Legendary Excalibur gleams at the heart of Excalibur Plaza.',
  },
  {
    id: 'tpl_royal_banner',
    name: 'Heraldic Banner Pole',
    icon: '🚩',
    category: '🏰 Medieval Kingdom',
    w: 1,
    h: 2,
    kind: 'object',
    subType: 'royal_banner',
    desc: 'Fluttering crimson-and-gold royal standard (1×2)',
    defaultDialogue: 'The golden-lion banner waving proudly for the Kingdom of Avalon.',
  },
  {
    id: 'tpl_medieval_brazier',
    name: 'Cast-Iron Fire Brazier',
    icon: '🔥',
    category: '🏰 Medieval Kingdom',
    w: 1,
    h: 1,
    kind: 'object',
    subType: 'medieval_brazier',
    desc: 'Glowing wrought-iron castle torch brazier (1×1)',
    defaultDialogue: 'An iron fire brazier lighting the castle courtyard through the night watch.',
  },
  {
    id: 'tpl_weapon_rack',
    name: 'Knight Weapon Rack',
    icon: '🗡️',
    category: '🏰 Medieval Kingdom',
    w: 2,
    h: 1,
    kind: 'object',
    subType: 'weapon_rack',
    desc: 'Steel broadswords, heraldic shields & knightly gear rack (2×1)',
    defaultDialogue: 'Knightly weapon rack displaying tempered longswords and shields of honor.',
  },
  {
    id: 'tpl_wooden_cart',
    name: 'Merchant Supply Cart',
    icon: '🛒',
    category: '🏰 Medieval Kingdom',
    w: 2,
    h: 2,
    kind: 'object',
    subType: 'wooden_cart',
    desc: 'Timber merchant wagon hauling hay bales & oak barrels (2×2)',
    defaultDialogue: 'A supply cart hauling provisions bound for the bazaar and tavern.',
  },
  {
    id: 'tpl_royal_knight',
    name: 'Royal Citadel Guard',
    icon: '💂',
    category: '🏰 Medieval Kingdom',
    w: 1,
    h: 1,
    kind: 'npc',
    subType: 'royal_knight',
    desc: 'Silver-and-crimson armored knight armed with a halberd (1×1)',
    defaultDialogue: "SIR KNIGHT: 'Well met, Traveler! The Realm of Avalon stands safe under our watch.'",
  },
  // 🧑 8. Digimon World DS Character NPC Roster (All 34 pixel-art NPC sprite sheets!)
  ...CHARACTER_NPC_CATALOG.map(
    (spec): SpawnableTemplate => ({
      id: `tpl_${spec.id}`,
      name: `${spec.name} (#${spec.index})`,
      icon: spec.icon,
      category: 'Character NPCs',
      w: 1,
      h: 1,
      kind: 'npc',
      subType: spec.id,
      desc: `${spec.roleTag} NPC Character sprite sheet #${spec.index} (1×1, 4-dir animated)`,
      defaultDialogue: spec.defaultDialogue,
      biomes: ['town', 'digimon', 'kingdom', 'harbour', 'sky-castle', 'dark-castle'],
    })
  ),
];

export interface TownStateSnapshot {
  buildings: BuildingLayout[];
  tiles: [string, TileTypeKey][];
}

export type StairClimbDir = 'N' | 'E' | 'S' | 'W';

export type TileTypeKey =
  | 'grass'
  | 'cobble'
  | 'lab_paver'
  | 'dev_paver'
  | 'cyber_grid'
  | 'lava_rock'
  | 'cryo_ice'
  | 'holy_marble'
  | 'castle_flagstone'
  | 'royal_carpet'
  | 'tudor_cobble'
  | 'drawbridge_wood'
  | 'water'
  | 'shallow_water'
  | 'sand'
  | 'cliff'
  | 'cliff_stairs'
  | 'cliff_stairs_n'
  | 'cliff_stairs_e'
  | 'cliff_stairs_s'
  | 'cliff_stairs_w'
  | 'bridge_wood'
  | 'ledge'
  | 'hedge'
  | 'fence'
  | 'fence_water'
  | 'tall_grass'
  | 'solid_override'
  | 'walkable_override';

export function isCliffStairsTileKey(tile: string | undefined | null): tile is
  | 'cliff_stairs'
  | 'cliff_stairs_n'
  | 'cliff_stairs_e'
  | 'cliff_stairs_s'
  | 'cliff_stairs_w' {
  return (
    tile === 'cliff_stairs' ||
    tile === 'cliff_stairs_n' ||
    tile === 'cliff_stairs_e' ||
    tile === 'cliff_stairs_s' ||
    tile === 'cliff_stairs_w'
  );
}

export function getExplicitStairsDirFromTileKey(
  tile: string | undefined | null
): StairClimbDir | null {
  if (tile === 'cliff_stairs_n') return 'N';
  if (tile === 'cliff_stairs_e') return 'E';
  if (tile === 'cliff_stairs_s') return 'S';
  if (tile === 'cliff_stairs_w') return 'W';
  return null;
}

export function stairsDirToTileKey(dir: StairClimbDir | 'auto'): TileTypeKey {
  if (dir === 'N') return 'cliff_stairs_n';
  if (dir === 'E') return 'cliff_stairs_e';
  if (dir === 'S') return 'cliff_stairs_s';
  if (dir === 'W') return 'cliff_stairs_w';
  return 'cliff_stairs';
}

export const TILE_BRUSH_TYPES: { id: TileTypeKey; name: string; icon: string; desc: string }[] = [
  { id: 'cobble', name: 'Cobblestone', icon: '🪨', desc: 'Cobblestone Street' },
  { id: 'sand', name: 'Beach Sand', icon: '🏖️', desc: 'Golden Coastal & Lake Sand' },
  { id: 'shallow_water', name: 'Shallows', icon: '💧', desc: 'Turquoise Coral Shallows' },
  { id: 'cliff', name: 'Stone Cliff', icon: '⛰️', desc: '2.5D Terraced Rock Cliff (Solid)' },
  { id: 'cliff_stairs', name: 'Cliff Stairs (Auto)', icon: '🪜', desc: 'Auto-Oriented Carved Limestone Cliff Stairs' },
  { id: 'cliff_stairs_n', name: 'Cliff Stairs ⬆️ (North)', icon: '⬆️', desc: 'Carved Limestone Stairs Climbing North' },
  { id: 'cliff_stairs_e', name: 'Cliff Stairs ➡️ (East)', icon: '➡️', desc: 'Carved Limestone Stairs Climbing East' },
  { id: 'cliff_stairs_s', name: 'Cliff Stairs ⬇️ (South)', icon: '⬇️', desc: 'Carved Limestone Stairs Climbing South' },
  { id: 'cliff_stairs_w', name: 'Cliff Stairs ⬅️ (West)', icon: '⬅️', desc: 'Carved Limestone Stairs Climbing West' },
  { id: 'bridge_wood', name: 'Wood Bridge', icon: '🌉', desc: 'Timber Footbridge & Sunset Pier' },
  { id: 'ledge', name: 'Jump Ledge', icon: '⤵️', desc: 'One-Way Pokémon Jump Ledge (Hop South)' },
  { id: 'castle_flagstone', name: 'Citadel Stone', icon: '🏰', desc: 'Medieval Citadel Flagstone Courtyard' },
  { id: 'royal_carpet', name: 'Royal Carpet', icon: '🟥', desc: 'Royal Crimson & Gold Carpet' },
  { id: 'tudor_cobble', name: 'Medieval Cobble', icon: '🧱', desc: 'Tudor Warm Medieval Street' },
  { id: 'drawbridge_wood', name: 'Drawbridge Plank', icon: '🪵', desc: 'Iron-Riveted Drawbridge Oak Planks' },
  { id: 'lab_paver', name: 'Lab Paver', icon: '🏢', desc: 'High-Tech Modern Pavers' },
  { id: 'dev_paver', name: 'Grand Floor', icon: '🏛️', desc: 'Palace Manor Pavers' },
  { id: 'cyber_grid', name: 'Cyber Grid', icon: '🧩', desc: 'Cyber & Steel Dome Circuit Grid' },
  { id: 'lava_rock', name: 'Volcanic Rock', icon: '🌋', desc: 'Flame & Dragon Canyon Magma Rock' },
  { id: 'cryo_ice', name: 'Ice Crystal', icon: '🧊', desc: 'Aqua & Cryo Bay Ice Crystal Tile' },
  { id: 'holy_marble', name: 'Sacred Marble', icon: '🏛️', desc: 'Verdant & Holy Sanctuary Sacred Marble' },
  { id: 'grass', name: 'Green Grass', icon: '🌿', desc: 'Lush Green Grass' },
  { id: 'tall_grass', name: 'Tall Grass', icon: '🌾', desc: 'Tall Grass (Critterdex encounters)' },
  { id: 'hedge', name: 'Boxwood Hedge', icon: '🌳', desc: 'Boxwood Hedge' },
  { id: 'fence', name: 'Iron Fence', icon: '🚧', desc: 'Wrought-Iron Fence' },
  { id: 'fence_water', name: 'Waterfront Fence', icon: '⚓', desc: 'Iron Fence & Coastal Stone Coping' },
  { id: 'water', name: 'Water / Sea', icon: '🌊', desc: 'Coastal Ocean / Water' },
  { id: 'solid_override', name: 'Collision Wall', icon: '🛑', desc: 'Custom Solid Barrier (Impassable)' },
  { id: 'walkable_override', name: 'Passable Floor', icon: '🟢', desc: 'Collision-Free Override (Passable)' },
];

export const DEFAULT_BUILDINGS: BuildingLayout[] = canonicalLayout.buildings as BuildingLayout[];

const STORAGE_KEY_TOWN = 'zulfan_town_custom_layout_100x100_v6';
const STORAGE_KEY_DIGIMON = 'zulfan_digimon_custom_layout_100x100_v8';
const STORAGE_KEY_KINGDOM = 'zulfan_kingdom_custom_layout_v2';
const STORAGE_KEY_DARK_CASTLE = 'zulfan_dark_castle_custom_layout_50x50_v3';
const STORAGE_KEY_HARBOUR = 'zulfan_harbour_custom_layout_v1';
const STORAGE_KEY_SKY_CASTLE = 'zulfan_sky_castle_custom_layout_v1';

const PURGED_LEGACY_IDS = new Set([
  'lamp_cafe_1',
  'lamp_cafe_2',
  'lamp_cafe_3',
  'lamp_cafe_4',
  'lamp_cafe_5',
  'lamp_cafe_6',
  'lamp_cafe_east_n',
  'lamp_cafe_east_s',
  'lamp_blvd_e2',
  'lamp_home',
  'lamp_civic_n',
  'lamp_prom_1',
  'lamp_prom_2',
  'lamp_prom_3',
  'lamp_prom_4',
  'lamp_prom_5',
  'lamp_bw_1',
  'lamp_bw_2',
  'lamp_bw_3',
  'lamp_gazebo',
  'lamp_cy_nw',
  'lamp_cy_ne',
  'lamp_cy_sw',
  'lamp_cy_se',
  'mastemon_mwnazxq0',
  'plusnamon_mwrx7e4k',
  'telescope',
  'sign_lookout',
]);

function areSnapshotsEqual(a: TownStateSnapshot, b: TownStateSnapshot): boolean {
  if (a.buildings.length !== b.buildings.length || a.tiles.length !== b.tiles.length) {
    return false;
  }
  const mapB = new Map<string, BuildingLayout>();
  for (const item of b.buildings) {
    mapB.set(item.id, item);
  }
  for (const itemA of a.buildings) {
    const itemB = mapB.get(itemA.id);
    if (!itemB) return false;
    if (
      itemA.x !== itemB.x ||
      itemA.y !== itemB.y ||
      itemA.w !== itemB.w ||
      itemA.h !== itemB.h ||
      itemA.name !== itemB.name ||
      itemA.kind !== itemB.kind ||
      itemA.subType !== itemB.subType ||
      itemA.orientation !== itemB.orientation ||
      itemA.labelX !== itemB.labelX ||
      itemA.labelY !== itemB.labelY ||
      itemA.doorX !== itemB.doorX ||
      itemA.doorY !== itemB.doorY ||
      Boolean(itemA.locked) !== Boolean(itemB.locked) ||
      (itemA.zIndex ?? 0) !== (itemB.zIndex ?? 0) ||
      itemA.dialogue !== itemB.dialogue ||
      (itemA.link ?? '') !== (itemB.link ?? '') ||
      Boolean(itemA.hidden) !== Boolean(itemB.hidden) ||
      (itemA.behavior ?? 'stationary') !== (itemB.behavior ?? 'stationary') ||
      (itemA.scaleMultiplier ?? 1) !== (itemB.scaleMultiplier ?? 1)
    ) {
      return false;
    }
  }
  const tilesB = new Map<string, TileTypeKey>(b.tiles);
  for (const [k, v] of a.tiles) {
    if (tilesB.get(k) !== v) return false;
  }
  return true;
}

class TownConfigManager {
  private activeWorld: WorldTarget = 'town';
  private buildings: Map<string, BuildingLayout> = new Map();
  private cachedAllBuildings: BuildingLayout[] | null = null;
  private cachedVisibleBuildings: BuildingLayout[] | null = null;
  private tileOverrides: Map<string, TileTypeKey> = new Map();
  private listeners: (() => void)[] = [];
  private history = new HistoryManager<TownStateSnapshot>({
    maxEntries: 150,
    maxPersistedUndo: 40,
    maxPersistedRedo: 10,
    areEqual: areSnapshotsEqual,
    cloneSnapshot: (snap) => ({
      buildings: snap.buildings.map((b) => ({ ...b })),
      tiles: snap.tiles.map(([k, v]) => [k, v] as [string, TileTypeKey]),
    }),
  });
  private selectionBridge: {
    get: () => string[];
    set: (ids: string[]) => void;
  } | null = null;
  private transactionDepth = 0;
  private pendingTx: {
    before: TownStateSnapshot;
    selectionBefore: string[];
    meta: HistoryTxMeta;
  } | null = null;
  private worldStateCache = new Map<WorldTarget, TownStateSnapshot>();
  private namedSnapshotsMemory = new Map<WorldTarget, NamedLayoutSnapshot[]>();
  private diskCommittedSnapshots = new Map<WorldTarget, TownStateSnapshot>();
  private lastDiskSaveTimes = new Map<WorldTarget, string>();
  private sessionDirtyWorlds = new Set<WorldTarget>();
  private browserSavedOnlyWorlds = new Set<WorldTarget>();
  private idSeq = 0;

  constructor() {
    this.populateDefaults();
    this.history.setActiveWorld(this.activeWorld);
  }

  public getActiveWorld(): WorldTarget {
    return this.activeWorld;
  }

  public getBounds(): { w: number; h: number } {
    if (this.activeWorld === 'digimon') return { w: DIGI_COLS, h: DIGI_ROWS };
    if (this.activeWorld === 'kingdom') return { w: 45, h: 60 };
    if (this.activeWorld === 'harbour') return { w: 45, h: 60 };
    if (this.activeWorld === 'sky-castle') return { w: SKY_CASTLE_COLS, h: SKY_CASTLE_ROWS };
    if (this.activeWorld === 'dark-castle') return { w: DARK_CASTLE_COLS, h: DARK_CASTLE_ROWS };
    return { w: 100, h: 100 };
  }

  private getStorageKey(): string {
    if (this.activeWorld === 'digimon') return STORAGE_KEY_DIGIMON;
    if (this.activeWorld === 'kingdom') return STORAGE_KEY_KINGDOM;
    if (this.activeWorld === 'harbour') return STORAGE_KEY_HARBOUR;
    if (this.activeWorld === 'sky-castle') return STORAGE_KEY_SKY_CASTLE;
    if (this.activeWorld === 'dark-castle') return STORAGE_KEY_DARK_CASTLE;
    return STORAGE_KEY_TOWN;
  }

  private getCanonicalSource(): { buildings: BuildingLayout[]; tiles: [string, TileTypeKey][] } {
    if (this.activeWorld === 'digimon') {
      return {
        buildings: (digimonCanonicalLayout.buildings || []) as BuildingLayout[],
        tiles: (digimonCanonicalLayout.tiles || []) as [string, TileTypeKey][],
      };
    }
    if (this.activeWorld === 'kingdom') {
      return {
        buildings: (kingdomCanonicalLayout.buildings || []) as BuildingLayout[],
        tiles: (kingdomCanonicalLayout.tiles || []) as [string, TileTypeKey][],
      };
    }
    if (this.activeWorld === 'harbour') {
      return {
        buildings: (harbourCanonicalLayout.buildings || []) as BuildingLayout[],
        tiles: (harbourCanonicalLayout.tiles || []) as [string, TileTypeKey][],
      };
    }
    if (this.activeWorld === 'sky-castle') {
      return {
        buildings: (skyCastleCanonicalLayout.buildings || []) as BuildingLayout[],
        tiles: (skyCastleCanonicalLayout.tiles || []) as [string, TileTypeKey][],
      };
    }
    if (this.activeWorld === 'dark-castle') {
      return {
        buildings: (darkCastleCanonicalLayout.buildings || []) as BuildingLayout[],
        tiles: (darkCastleCanonicalLayout.tiles || []) as [string, TileTypeKey][],
      };
    }
    return {
      buildings: (canonicalLayout.buildings || []) as BuildingLayout[],
      tiles: (canonicalLayout.tiles || []) as [string, TileTypeKey][],
    };
  }

  public setActiveWorld(world: WorldTarget) {
    if (this.activeWorld === world) return;
    if (this.pendingTx) {
      this.cancelTransaction();
    }
    this.worldStateCache.set(this.activeWorld, this.captureSnapshot());
    this.activeWorld = world;
    this.history.setActiveWorld(world);
    const cached = this.worldStateCache.get(world);
    if (cached) {
      this.restoreSnapshot(cached, false);
    } else {
      this.populateDefaults();
      this.loadFromStorage();
    }
    this.notify();
  }

  public registerSelectionBridge(bridge: {
    get: () => string[];
    set: (ids: string[]) => void;
  }): () => void {
    this.selectionBridge = bridge;
    return () => {
      if (this.selectionBridge === bridge) {
        this.selectionBridge = null;
      }
    };
  }

  private getSelectedIdsSnapshot(): string[] {
    if (!this.selectionBridge) return [];
    try {
      return [...this.selectionBridge.get()];
    } catch {
      return [];
    }
  }

  private applySelectionIds(ids: string[]) {
    if (!this.selectionBridge) return;
    const valid = ids.filter((id) => {
      const b = this.buildings.get(id);
      return Boolean(b && !b.hidden);
    });
    try {
      this.selectionBridge.set(valid);
    } catch {
      // Ignore bridge callback errors
    }
  }

  private nextUniqueId(prefix: string): string {
    let candidate = `${prefix}_${Date.now().toString(36)}_${(++this.idSeq).toString(36)}`;
    while (this.buildings.has(candidate)) {
      candidate = `${prefix}_${Date.now().toString(36)}_${(++this.idSeq).toString(36)}`;
    }
    return candidate;
  }

  private invalidateBuildingsCache() {
    this.cachedAllBuildings = null;
    this.cachedVisibleBuildings = null;
  }

  private finishMutate(shouldPersist = true) {
    this.invalidateBuildingsCache();
    if (this.transactionDepth > 0) return;
    this.markWorldSessionModified();
    if (shouldPersist && !this.pendingTx) {
      this.saveToStorage();
    }
    this.notify();
  }

  private markWorldSessionModified() {
    this.sessionDirtyWorlds.add(this.activeWorld);
    this.browserSavedOnlyWorlds.delete(this.activeWorld);
  }

  public runTransaction<T>(metaOrLabel: string | HistoryTxMeta, fn: () => T): T {
    const meta: HistoryTxMeta =
      typeof metaOrLabel === 'string' ? { label: metaOrLabel } : metaOrLabel;

    if (this.transactionDepth > 0 || this.pendingTx) {
      this.transactionDepth++;
      try {
        return fn();
      } finally {
        this.transactionDepth--;
        this.invalidateBuildingsCache();
      }
    }

    const before = this.captureSnapshot();
    const selectionBefore = meta.selectionBefore ?? this.getSelectedIdsSnapshot();
    this.transactionDepth++;
    let result!: T;
    try {
      result = fn();
    } catch (err) {
      this.restoreSnapshot(before, false);
      throw err;
    } finally {
      this.transactionDepth--;
      this.invalidateBuildingsCache();
    }

    const after = this.captureSnapshot();
    const selectionAfter = meta.selectionAfter ?? this.getSelectedIdsSnapshot();
    const recorded = this.history.record(
      before,
      after,
      {
        ...meta,
        selectionBefore,
        selectionAfter,
      },
      this.activeWorld
    );
    if (recorded) {
      this.markWorldSessionModified();
      this.saveToStorage();
      this.notify();
    }
    return result;
  }

  public beginTransaction(meta: HistoryTxMeta): void {
    if (this.pendingTx) {
      this.commitTransaction();
    }
    this.pendingTx = {
      before: this.captureSnapshot(),
      selectionBefore: meta.selectionBefore ?? this.getSelectedIdsSnapshot(),
      meta,
    };
  }

  public commitTransaction(overrideMeta?: Partial<HistoryTxMeta>): boolean {
    if (!this.pendingTx) return false;
    const { before, selectionBefore, meta } = this.pendingTx;
    this.pendingTx = null;
    const after = this.captureSnapshot();
    const selectionAfter = overrideMeta?.selectionAfter ?? this.getSelectedIdsSnapshot();
    const merged: HistoryTxMeta = {
      ...meta,
      ...overrideMeta,
      selectionBefore,
      selectionAfter,
    };
    const recorded = this.history.record(before, after, merged, this.activeWorld);
    if (!recorded) return false;
    this.markWorldSessionModified();
    this.saveToStorage();
    this.notify();
    return true;
  }

  public cancelTransaction(): boolean {
    if (!this.pendingTx) return false;
    const { before, selectionBefore } = this.pendingTx;
    this.pendingTx = null;
    this.restoreSnapshot(before, false);
    this.applySelectionIds(selectionBefore);
    this.notify();
    return true;
  }

  private runAutoMutation<T>(
    historyOpt: boolean | HistoryTxMeta | undefined,
    defaultMeta: () => HistoryTxMeta,
    fn: () => T
  ): T {
    if (historyOpt === false || this.pendingTx !== null || this.transactionDepth > 0) {
      return fn();
    }
    const meta = typeof historyOpt === 'object' ? historyOpt : defaultMeta();
    return this.runTransaction(meta, fn);
  }

  public populateDefaults() {
    this.invalidateBuildingsCache();
    this.buildings.clear();
    const { buildings: sourceBuildings, tiles: sourceTiles } = this.getCanonicalSource();
    for (const b of sourceBuildings) {
      this.buildings.set(b.id, { ...b });
    }
    this.tileOverrides.clear();
    if (Array.isArray(sourceTiles)) {
      for (const [k, v] of sourceTiles) {
        this.tileOverrides.set(k, v);
      }
    }
  }

  public subscribe(cb: () => void) {
    this.listeners.push(cb);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
    };
  }

  private notify() {
    this.invalidateBuildingsCache();
    for (const cb of this.listeners) {
      try { cb(); } catch (e) { console.error(e); }
    }
  }

  public getBuildings(includeHidden = false): BuildingLayout[] {
    if (includeHidden) {
      if (!this.cachedAllBuildings) {
        this.cachedAllBuildings = Array.from(this.buildings.values());
      }
      return this.cachedAllBuildings;
    }
    if (!this.cachedVisibleBuildings) {
      this.cachedVisibleBuildings = Array.from(this.buildings.values()).filter((b) => !b.hidden);
    }
    return this.cachedVisibleBuildings;
  }

  public getBuilding(id: string): BuildingLayout | undefined {
    return this.buildings.get(id);
  }

  private getBuildingFocus(b: BuildingLayout): HistoryFocusTarget {
    return { x: b.x + (b.w || 1) / 2, y: b.y + (b.h || 1) / 2 };
  }

  public deleteBuilding(id: string) {
    const b = this.buildings.get(id);
    if (!b || b.locked || b.hidden) return;
    this.runTransaction(
      {
        label: `Delete ${b.name}`,
        icon: '🗑️',
        focus: this.getBuildingFocus(b),
      },
      () => {
        b.hidden = true;
      }
    );
  }

  public getTrashedBuildings(): BuildingLayout[] {
    return Array.from(this.buildings.values()).filter((b) => Boolean(b.hidden));
  }

  public restoreBuilding(id: string): boolean {
    const b = this.buildings.get(id);
    if (!b || !b.hidden) return false;
    this.runTransaction(
      {
        label: `Restore ${b.name}`,
        icon: '♻️',
        selectionAfter: [id],
        focus: this.getBuildingFocus(b),
      },
      () => {
        b.hidden = false;
      }
    );
    return true;
  }

  public purgeBuilding(id: string) {
    const b = this.buildings.get(id);
    if (!b) return;
    this.runTransaction(
      {
        label: `Permanently Delete ${b.name}`,
        icon: '🗑️',
        focus: this.getBuildingFocus(b),
      },
      () => {
        this.buildings.delete(id);
      }
    );
  }

  public purgeAllHiddenBuildings(): number {
    const hiddenIds: string[] = [];
    for (const [id, b] of this.buildings.entries()) {
      if (b.hidden) hiddenIds.push(id);
    }
    if (hiddenIds.length === 0) return 0;
    return this.runTransaction(
      {
        label: `Purge ${hiddenIds.length} Hidden Objects`,
        icon: '🧹',
      },
      () => {
        for (const id of hiddenIds) {
          this.buildings.delete(id);
        }
        return hiddenIds.length;
      }
    );
  }

  public deleteBuildings(ids: string[]) {
    const valid = ids
      .map((id) => this.buildings.get(id))
      .filter((b): b is BuildingLayout => Boolean(b && !b.locked && !b.hidden));
    if (valid.length === 0) return;
    this.runTransaction(
      {
        label: valid.length === 1 ? `Delete ${valid[0].name}` : `Delete ${valid.length} Objects`,
        icon: '🗑️',
        focus: this.getBuildingFocus(valid[0]),
        selectionAfter: [],
      },
      () => {
        for (const b of valid) {
          b.hidden = true;
        }
      }
    );
  }

  public toggleBuildingLock(id: string, historyOpt: boolean | HistoryTxMeta = true): boolean {
    const b = this.buildings.get(id);
    if (!b) return false;
    const nextLocked = !b.locked;
    return this.runAutoMutation(
      historyOpt,
      () => ({
        label: `${nextLocked ? 'Lock' : 'Unlock'} ${b.name}`,
        icon: nextLocked ? '🔒' : '🔓',
        focus: this.getBuildingFocus(b),
      }),
      () => {
        b.locked = nextLocked;
        this.finishMutate(historyOpt !== false);
        return b.locked;
      }
    );
  }

  public setBuildingZIndex(
    id: string,
    delta: number,
    historyOpt: boolean | HistoryTxMeta = true
  ): number {
    const b = this.buildings.get(id);
    if (!b) return 0;
    return this.runAutoMutation(
      historyOpt,
      () => ({
        label: `Layer ${delta > 0 ? `+${delta}` : delta} ${b.name}`,
        icon: '🥞',
        focus: this.getBuildingFocus(b),
        coalesceKey: `z:${id}`,
        coalesceWindowMs: 550,
      }),
      () => {
        b.zIndex = (b.zIndex || 0) + delta;
        this.finishMutate(historyOpt !== false);
        return b.zIndex;
      }
    );
  }

  public setBuildingDoorPos(
    id: string,
    x: number,
    y: number,
    historyOpt: boolean | HistoryTxMeta = true
  ) {
    const b = this.buildings.get(id);
    if (!b) return;
    this.runAutoMutation(
      historyOpt,
      () => ({
        label: `Move Door ${b.name}`,
        icon: '🟡',
        focus: { x: Math.round(x), y: Math.round(y) },
      }),
      () => {
        b.doorX = Math.round(x);
        b.doorY = Math.round(y);
        this.finishMutate(historyOpt !== false);
      }
    );
  }

  public setBuildingLabelPos(
    id: string,
    x: number,
    y: number,
    historyOpt: boolean | HistoryTxMeta = true
  ) {
    const b = this.buildings.get(id);
    if (!b) return;
    this.runAutoMutation(
      historyOpt,
      () => ({
        label: `Move Label ${b.name}`,
        icon: '🟣',
        focus: { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) },
      }),
      () => {
        b.labelX = Number(x.toFixed(1));
        b.labelY = Number(y.toFixed(1));
        this.finishMutate(historyOpt !== false);
      }
    );
  }

  public duplicateBuilding(id: string): BuildingLayout | null {
    const b = this.buildings.get(id);
    if (!b) return null;
    return this.runTransaction(
      {
        label: `Duplicate ${b.name}`,
        icon: '📑',
        focus: this.getBuildingFocus(b),
      },
      () => {
        const prefix = b.subType || b.kind || 'obj';
        const count =
          Array.from(this.buildings.values()).filter((item) => item.id.startsWith(prefix)).length + 1;
        const newId = this.nextUniqueId(`${prefix}_copy`);
        const newName = `${b.name} (Copy ${count})`;
        const { w: mapW, h: mapH } = this.getBounds();
        const clampedX = Math.max(0, Math.min(mapW - b.w, b.x + 1));
        const clampedY = Math.max(0, Math.min(mapH - b.h, b.y + 1));
        const clone: BuildingLayout = {
          ...b,
          id: newId,
          name: newName,
          x: clampedX,
          y: clampedY,
          doorX: b.doorX !== undefined ? b.doorX + 1 : undefined,
          doorY: b.doorY !== undefined ? b.doorY + 1 : undefined,
          labelX: b.labelX !== undefined ? b.labelX + 1 : undefined,
          labelY: b.labelY !== undefined ? b.labelY + 1 : undefined,
          locked: false,
        };
        this.buildings.set(newId, clone);
        this.finishMutate();
        return clone;
      }
    );
  }

  public duplicateBuildings(ids: string[]): BuildingLayout[] {
    if (ids.length === 0) return [];
    const first = this.buildings.get(ids[0]);
    return this.runTransaction(
      {
        label:
          ids.length === 1 && first
            ? `Duplicate ${first.name}`
            : `Duplicate ${ids.length} Objects`,
        icon: '📑',
        ...(first ? { focus: this.getBuildingFocus(first) } : {}),
      },
      () => {
        const cloned: BuildingLayout[] = [];
        const { w: mapW, h: mapH } = this.getBounds();
        for (const id of ids) {
          const b = this.buildings.get(id);
          if (!b) continue;
          const prefix = b.subType || b.kind || 'obj';
          const count =
            Array.from(this.buildings.values()).filter((item) => item.id.startsWith(prefix)).length + 1;
          const newId = this.nextUniqueId(`${prefix}_copy`);
          const newName = `${b.name} (Copy ${count})`;
          const clampedX = Math.max(0, Math.min(mapW - b.w, b.x + 1));
          const clampedY = Math.max(0, Math.min(mapH - b.h, b.y + 1));
          const clone: BuildingLayout = {
            ...b,
            id: newId,
            name: newName,
            x: clampedX,
            y: clampedY,
            doorX: b.doorX !== undefined ? b.doorX + 1 : undefined,
            doorY: b.doorY !== undefined ? b.doorY + 1 : undefined,
            labelX: b.labelX !== undefined ? b.labelX + 1 : undefined,
            labelY: b.labelY !== undefined ? b.labelY + 1 : undefined,
            locked: false,
          };
          this.buildings.set(newId, clone);
          cloned.push(clone);
        }
        if (cloned.length > 0) {
          this.finishMutate();
        }
        return cloned;
      }
    );
  }

  /**
   * Inserts external object blueprints (e.g. from cross-world JSON clipboard)
   * atomically into the currently active world with clamped bounds & fresh IDs.
   */
  public insertExternalBuildingsBatch(
    placements: readonly { item: BuildingLayout; x: number; y: number }[],
    historyMeta?: Partial<HistoryTxMeta>
  ): BuildingLayout[] {
    if (placements.length === 0) return [];
    const first = placements[0];
    return this.runTransaction(
      {
        label:
          historyMeta?.label ||
          (placements.length === 1
            ? `Paste ${first.item.name}`
            : `Paste ${placements.length} Objects`),
        icon: historyMeta?.icon || '📋',
        focus: historyMeta?.focus ?? { x: first.x, y: first.y },
      },
      () => {
        const created: BuildingLayout[] = [];
        const { w: mapW, h: mapH } = this.getBounds();
        for (const entry of placements) {
          const src = entry.item;
          const bw = Math.max(1, Math.round(src.w || 1));
          const bh = Math.max(1, Math.round(src.h || 1));
          const clampedX = Math.max(0, Math.min(mapW - bw, Math.round(entry.x)));
          const clampedY = Math.max(0, Math.min(mapH - bh, Math.round(entry.y)));
          const dx = clampedX - src.x;
          const dy = clampedY - src.y;
          const prefix = src.subType || src.kind || 'obj';
          const newId = this.nextUniqueId(`${prefix}_paste`);
          const baseName = src.name.replace(/\s*\(Copy\s*\d*\)$/i, '').trim() || src.name;
          const count =
            Array.from(this.buildings.values()).filter((item) => item.id.startsWith(prefix)).length + 1;

          const pasted: BuildingLayout = {
            ...src,
            id: newId,
            name: `${baseName} #${count}`,
            x: clampedX,
            y: clampedY,
            w: bw,
            h: bh,
            doorX:
              src.doorX !== undefined
                ? Math.max(0, Math.min(mapW - 1, Math.round(src.doorX + dx)))
                : undefined,
            doorY:
              src.doorY !== undefined
                ? Math.max(0, Math.min(mapH - 1, Math.round(src.doorY + dy)))
                : undefined,
            labelX:
              src.labelX !== undefined
                ? Number((src.labelX + dx).toFixed(1))
                : undefined,
            labelY:
              src.labelY !== undefined
                ? Number((src.labelY + dy).toFixed(1))
                : undefined,
            locked: false,
            hidden: false,
          };
          this.buildings.set(newId, pasted);
          created.push(pasted);
        }
        if (created.length > 0) {
          this.finishMutate();
        }
        return created;
      }
    );
  }

  public rotateBuilding(id: string): 'N' | 'E' | 'S' | 'W' {
    return this.rotateBuildingDirection(id, 'right');
  }

  public rotateBuildingDirection(
    id: string,
    dir: 'left' | 'right',
    historyOpt: boolean | HistoryTxMeta = true
  ): 'N' | 'E' | 'S' | 'W' {
    const b = this.buildings.get(id);
    if (!b) return 'N';
    const current = b.orientation || 'N';
    const nextMap: Record<'N' | 'E' | 'S' | 'W', 'N' | 'E' | 'S' | 'W'> =
      dir === 'right'
        ? { N: 'E', E: 'S', S: 'W', W: 'N' }
        : { N: 'W', W: 'S', S: 'E', E: 'N' };
    const next = nextMap[current];
    return this.setBuildingOrientation(id, next, historyOpt);
  }

  public setBuildingOrientation(
    id: string,
    orient: 'N' | 'E' | 'S' | 'W',
    pushSnap: boolean | HistoryTxMeta = true
  ): 'N' | 'E' | 'S' | 'W' {
    const b = this.buildings.get(id);
    if (!b) return 'N';
    return this.runAutoMutation(
      pushSnap,
      () => ({
        label: `Rotate ${b.name} (${orient})`,
        icon: '🔄',
        focus: this.getBuildingFocus(b),
        coalesceKey: `orient:${id}`,
        coalesceWindowMs: 450,
      }),
      () => {
        const prevOrient = b.orientation || 'N';
        b.orientation = orient;

        // For benches, swap w and h when rotating between horizontal and vertical
        if (b.kind === 'bench') {
          const wasVertical = prevOrient === 'E' || prevOrient === 'W';
          const isVertical = orient === 'E' || orient === 'W';
          if (wasVertical !== isVertical) {
            const { w: mapW, h: mapH } = this.getBounds();
            const temp = b.w;
            b.w = b.h;
            b.h = temp;
            b.x = Math.max(0, Math.min(mapW - b.w, b.x));
            b.y = Math.max(0, Math.min(mapH - b.h, b.y));
          }
        }

        this.finishMutate(pushSnap !== false);
        return orient;
      }
    );
  }

  public spawnObject(
    templateId: string,
    x: number,
    y: number,
    orientationOverride?: 'N' | 'E' | 'S' | 'W'
  ): BuildingLayout | null {
    const tpl = SPAWNABLE_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return null;

    const { w: mapW, h: mapH } = this.getBounds();
    const clampedX = Math.max(0, Math.min(mapW - tpl.w, Math.round(x)));
    const clampedY = Math.max(0, Math.min(mapH - tpl.h, Math.round(y)));

    return this.runTransaction(
      {
        label: `Add ${tpl.name}`,
        icon: tpl.icon || '✨',
        focus: { x: clampedX + tpl.w / 2, y: clampedY + tpl.h / 2 },
      },
      () => {
        const prefix = tpl.subType || tpl.kind;
        const count =
          Array.from(this.buildings.values()).filter((b) => b.id.startsWith(prefix)).length + 1;
        const id = this.nextUniqueId(prefix);
        const name = `${tpl.name} #${count}`;

        const newObj: BuildingLayout = {
          id,
          name,
          x: clampedX,
          y: clampedY,
          w: tpl.w,
          h: tpl.h,
          kind: tpl.kind,
          subType: tpl.subType,
          orientation:
            orientationOverride ??
            (tpl.kind === 'npc' ||
            tpl.kind === 'digimon' ||
            tpl.kind === 'building' ||
            tpl.category === 'Pokémon World' ||
            tpl.category === 'Digimon World'
              ? 'S'
              : 'N'),
          ...(tpl.kind === 'building'
            ? { doorX: clampedX + Math.floor(tpl.w / 2), doorY: clampedY + tpl.h - 1 }
            : {}),
          ...(tpl.kind === 'npc' && (isCharacterNpcId(tpl.subType) || tpl.subType === 'npc')
            ? { behavior: 'patrol_small' as const }
            : {}),
          dialogue: tpl.defaultDialogue,
        };

        this.buildings.set(id, newObj);
        this.finishMutate();
        return newObj;
      }
    );
  }

  /** Spawns multiple catalog templates atomically (1 Undo snapshot + 1 storage write). */
  public spawnObjectsBatch(
    placements: readonly { templateId: string; x: number; y: number }[],
    recordSnapshot: boolean | HistoryTxMeta = true
  ): BuildingLayout[] {
    if (placements.length === 0) return [];

    const firstTpl = SPAWNABLE_TEMPLATES.find((t) => t.id === placements[0].templateId);
    return this.runAutoMutation(
      recordSnapshot,
      () => ({
        label:
          placements.length === 1 && firstTpl
            ? `Add ${firstTpl.name}`
            : `Add ${placements.length} Objects`,
        icon: firstTpl?.icon || '✨',
        focus: { x: placements[0].x, y: placements[0].y },
      }),
      () => {
        const { w: mapW, h: mapH } = this.getBounds();
        const created: BuildingLayout[] = [];

        placements.forEach((p) => {
          const tpl = SPAWNABLE_TEMPLATES.find((t) => t.id === p.templateId);
          if (!tpl) return;
          const prefix = tpl.subType || tpl.kind;
          const count =
            Array.from(this.buildings.values()).filter((b) => b.id.startsWith(prefix)).length + 1;
          const id = this.nextUniqueId(prefix);
          const clampedX = Math.max(0, Math.min(mapW - tpl.w, Math.round(p.x)));
          const clampedY = Math.max(0, Math.min(mapH - tpl.h, Math.round(p.y)));

          const newObj: BuildingLayout = {
            id,
            name: `${tpl.name} #${count}`,
            x: clampedX,
            y: clampedY,
            w: tpl.w,
            h: tpl.h,
            kind: tpl.kind,
            subType: tpl.subType,
            orientation:
              tpl.kind === 'npc' ||
              tpl.kind === 'digimon' ||
              tpl.kind === 'building' ||
              tpl.category === 'Pokémon World' ||
              tpl.category === 'Digimon World'
                ? 'S'
                : 'N',
            ...(tpl.kind === 'building'
              ? { doorX: clampedX + Math.floor(tpl.w / 2), doorY: clampedY + tpl.h - 1 }
              : {}),
            ...(tpl.kind === 'npc' && (isCharacterNpcId(tpl.subType) || tpl.subType === 'npc')
              ? { behavior: 'patrol_small' as const }
              : {}),
            dialogue: tpl.defaultDialogue,
          };
          this.buildings.set(id, newObj);
          created.push(newObj);
        });

        if (created.length > 0) {
          this.finishMutate(recordSnapshot !== false);
        }
        return created;
      }
    );
  }

  /** Places all items of a curated catalog Theme Bundle around `(anchorX, anchorY)`. */
  public spawnThemeBundle(bundleId: string, anchorX: number, anchorY: number): BuildingLayout[] {
    const bundle = CATALOG_THEME_BUNDLES.find((b) => b.id === bundleId);
    if (!bundle) return [];
    const placements = bundle.items.map((item) => ({
      templateId: item.templateId,
      x: anchorX + item.dx,
      y: anchorY + item.dy,
    }));
    return this.runTransaction(
      {
        label: `Bundle ${bundle.name}`,
        icon: bundle.icon || '🎁',
        focus: { x: anchorX + bundle.w / 2, y: anchorY + bundle.h / 2 },
      },
      () => this.spawnObjectsBatch(placements, false)
    );
  }

  public setBuildingDialogue(id: string, dialogue: string) {
    const b = this.buildings.get(id);
    if (!b) return;
    this.runTransaction(
      {
        label: `Edit Dialogue ${b.name}`,
        icon: '💬',
        focus: this.getBuildingFocus(b),
      },
      () => {
        b.dialogue = dialogue;
      }
    );
  }

  public setBuildingPos(
    id: string,
    x: number,
    y: number,
    historyOpt: boolean | HistoryTxMeta = true
  ) {
    const b = this.buildings.get(id);
    if (!b || b.locked) return;
    this.runAutoMutation(
      historyOpt,
      () => ({
        label: `Pindah ${b.name}`,
        icon: '🖐️',
        focus: { x: Math.round(x) + b.w / 2, y: Math.round(y) + b.h / 2 },
        coalesceKey: `pos:${id}`,
      }),
      () => {
        const nx = Math.round(x);
        const ny = Math.round(y);
        const dx = nx - b.x;
        const dy = ny - b.y;
        b.x = nx;
        b.y = ny;
        if (b.labelX !== undefined) b.labelX = Number((b.labelX + dx).toFixed(1));
        if (b.labelY !== undefined) b.labelY = Number((b.labelY + dy).toFixed(1));
        if (b.doorX !== undefined) {
          b.doorX += dx;
        } else if (b.kind === 'building') {
          b.doorX = b.x + Math.floor(b.w / 2);
        }
        if (b.doorY !== undefined) {
          b.doorY += dy;
        } else if (b.kind === 'building') {
          b.doorY = b.y + b.h - 1;
        }
        if (b.kind === 'building' && b.doorX !== undefined && b.doorY !== undefined) {
          if (b.doorX < b.x - 1 || b.doorX > b.x + b.w || b.doorY < b.y || b.doorY > b.y + b.h) {
            b.doorX = b.x + Math.floor(b.w / 2);
            b.doorY = b.y + b.h - 1;
          }
        }
        this.finishMutate(historyOpt !== false);
      }
    );
  }

  public moveBuildingsBatch(
    moves: {
      id: string;
      x: number;
      y: number;
      doorX?: number;
      doorY?: number;
      labelX?: number;
      labelY?: number;
    }[],
    historyOpt: boolean | HistoryTxMeta = true
  ) {
    if (moves.length === 0) return;
    const firstB = this.buildings.get(moves[0].id);
    this.runAutoMutation(
      historyOpt,
      () => ({
        label:
          moves.length === 1 && firstB
            ? `Move ${firstB.name}`
            : `Move ${moves.length} Objects`,
        icon: '🖐️',
        focus: { x: moves[0].x, y: moves[0].y },
      }),
      () => {
        const { w: mapW, h: mapH } = this.getBounds();
        for (const m of moves) {
          const b = this.buildings.get(m.id);
          if (!b || b.locked) continue;
          const nx = Math.max(0, Math.min(mapW - b.w, Math.round(m.x)));
          const ny = Math.max(0, Math.min(mapH - b.h, Math.round(m.y)));
          const dx = nx - b.x;
          const dy = ny - b.y;
          b.x = nx;
          b.y = ny;

          if (m.labelX !== undefined) {
            b.labelX = m.labelX;
          } else if (b.labelX !== undefined) {
            b.labelX = Number((b.labelX + dx).toFixed(1));
          }

          if (m.labelY !== undefined) {
            b.labelY = m.labelY;
          } else if (b.labelY !== undefined) {
            b.labelY = Number((b.labelY + dy).toFixed(1));
          }

          if (m.doorX !== undefined) {
            b.doorX = m.doorX;
          } else if (b.doorX !== undefined) {
            b.doorX += dx;
          } else if (b.kind === 'building') {
            b.doorX = b.x + Math.floor(b.w / 2);
          }

          if (m.doorY !== undefined) {
            b.doorY = m.doorY;
          } else if (b.doorY !== undefined) {
            b.doorY += dy;
          } else if (b.kind === 'building') {
            b.doorY = b.y + b.h - 1;
          }

          if (b.kind === 'building' && b.doorX !== undefined && b.doorY !== undefined) {
            if (b.doorX < b.x - 1 || b.doorX > b.x + b.w || b.doorY < b.y || b.doorY > b.y + b.h) {
              b.doorX = b.x + Math.floor(b.w / 2);
              b.doorY = b.y + b.h - 1;
            }
          }
        }
        this.finishMutate(historyOpt !== false);
      }
    );
  }

  public getTileOverride(x: number, y: number): TileTypeKey | undefined {
    return this.tileOverrides.get(`${x},${y}`);
  }

  public setTileOverride(
    x: number,
    y: number,
    tile: TileTypeKey,
    historyOpt: boolean | HistoryTxMeta = true
  ) {
    this.runAutoMutation(
      historyOpt,
      () => ({
        label: `Paint Tile ${tile} (${x},${y})`,
        icon: '🖌️',
        focus: { x, y },
      }),
      () => {
        this.tileOverrides.set(`${x},${y}`, tile);
        this.finishMutate(historyOpt !== false);
      }
    );
  }

  public setTileOverridesBatch(
    tiles: { x: number; y: number; tile: TileTypeKey }[],
    historyOpt: boolean | HistoryTxMeta = true
  ) {
    if (tiles.length === 0) return;
    this.runAutoMutation(
      historyOpt,
      () => ({
        label: `Paint ${tiles.length} Tiles (${tiles[0].tile})`,
        icon: '🖌️',
        focus: { x: tiles[0].x, y: tiles[0].y },
      }),
      () => {
        for (const t of tiles) {
          this.tileOverrides.set(`${t.x},${t.y}`, t.tile);
        }
        this.finishMutate(historyOpt !== false);
      }
    );
  }

  public removeTileOverride(
    x: number,
    y: number,
    historyOpt: boolean | HistoryTxMeta = true
  ) {
    if (!this.tileOverrides.has(`${x},${y}`)) return;
    this.runAutoMutation(
      historyOpt,
      () => ({
        label: `Erase Tile (${x},${y})`,
        icon: '🧹',
        focus: { x, y },
      }),
      () => {
        this.tileOverrides.delete(`${x},${y}`);
        this.finishMutate(historyOpt !== false);
      }
    );
  }

  public removeTileOverridesBatch(
    coords: { x: number; y: number }[],
    historyOpt: boolean | HistoryTxMeta = true
  ) {
    if (coords.length === 0) return;
    this.runAutoMutation(
      historyOpt,
      () => ({
        label: `Erase ${coords.length} Tiles`,
        icon: '🧹',
        focus: { x: coords[0].x, y: coords[0].y },
      }),
      () => {
        for (const c of coords) {
          this.tileOverrides.delete(`${c.x},${c.y}`);
        }
        this.finishMutate(historyOpt !== false);
      }
    );
  }

  public getAllTileOverrides(): Map<string, TileTypeKey> {
    return this.tileOverrides;
  }

  public clearAllTileOverrides() {
    if (this.tileOverrides.size === 0) return;
    const total = this.tileOverrides.size;
    this.runTransaction(
      {
        label: `Clear All Tiles (${total})`,
        icon: '🧹',
      },
      () => {
        this.tileOverrides.clear();
      }
    );
  }

  public captureSnapshot(): TownStateSnapshot {
    return {
      buildings: Array.from(this.buildings.values()).map((b) => ({ ...b })),
      tiles: Array.from(this.tileOverrides.entries()),
    };
  }

  public pushSnapshot(snap: TownStateSnapshot, meta?: Partial<HistoryTxMeta>) {
    const after = this.captureSnapshot();
    const sel = this.getSelectedIdsSnapshot();
    const entry = this.history.record(
      snap,
      after,
      {
        label: meta?.label || 'Edit Layout',
        icon: meta?.icon || '✏️',
        selectionBefore: meta?.selectionBefore ?? sel,
        selectionAfter: meta?.selectionAfter ?? sel,
        focus: meta?.focus,
        coalesceKey: meta?.coalesceKey,
        coalesceWindowMs: meta?.coalesceWindowMs,
      },
      this.activeWorld
    );
    if (entry) {
      this.notify();
    }
  }

  public restoreSnapshot(snap: TownStateSnapshot, persistAndNotify = true) {
    this.invalidateBuildingsCache();
    this.buildings.clear();
    for (const b of snap.buildings) {
      this.buildings.set(b.id, { ...b });
    }
    this.tileOverrides.clear();
    for (const [k, v] of snap.tiles) {
      this.tileOverrides.set(k, v);
    }
    if (persistAndNotify) {
      this.saveToStorage();
      this.notify();
    }
  }

  public canUndo(): boolean {
    return this.history.canUndo(this.activeWorld);
  }

  public canRedo(): boolean {
    return this.history.canRedo(this.activeWorld);
  }

  public peekUndoEntry(): TownHistoryEntry | null {
    return this.history.peekUndo(this.activeWorld);
  }

  public peekRedoEntry(): TownHistoryEntry | null {
    return this.history.peekRedo(this.activeWorld);
  }

  public getHistoryTimeline(): TownHistoryTimeline {
    return this.history.getTimeline(this.activeWorld);
  }

  public cycleBuildingBehavior(id: string): 'stationary' | 'look_around' | 'patrol_small' | null {
    const b = this.buildings.get(id);
    if (!b) return null;
    const order: ('stationary' | 'look_around' | 'patrol_small')[] = [
      'stationary',
      'look_around',
      'patrol_small',
    ];
    const cur = b.behavior || 'stationary';
    const next = order[(order.indexOf(cur) + 1) % order.length];
    this.runTransaction(
      {
        label: `Perilaku ${b.name} (${next})`,
        icon: '🐾',
        focus: this.getBuildingFocus(b),
      },
      () => {
        b.behavior = next;
      }
    );
    return next;
  }

  private applyHistoryResult(res: TownHistoryApplyResult | null): TownHistoryApplyResult | null {
    if (!res) return null;
    this.markWorldSessionModified();
    this.restoreSnapshot(res.snapshot, false);
    this.saveToStorage();
    this.applySelectionIds(res.selection);
    this.notify();
    return res;
  }

  public undoStep(): TownHistoryApplyResult | null {
    if (this.pendingTx) this.cancelTransaction();
    return this.applyHistoryResult(this.history.undo(this.activeWorld));
  }

  public redoStep(): TownHistoryApplyResult | null {
    if (this.pendingTx) this.cancelTransaction();
    return this.applyHistoryResult(this.history.redo(this.activeWorld));
  }

  public jumpToPastStep(targetUndoIndex: number): TownHistoryApplyResult | null {
    if (this.pendingTx) this.cancelTransaction();
    return this.applyHistoryResult(
      this.history.jumpToPastIndex(targetUndoIndex, this.activeWorld)
    );
  }

  public jumpToFutureStep(targetRedoIndex: number): TownHistoryApplyResult | null {
    if (this.pendingTx) this.cancelTransaction();
    return this.applyHistoryResult(
      this.history.jumpToFutureIndex(targetRedoIndex, this.activeWorld)
    );
  }

  public undo(): boolean {
    return Boolean(this.undoStep());
  }

  public redo(): boolean {
    return Boolean(this.redoStep());
  }

  public resetToDefaults(notify = true) {
    if (this.getDiffSummaryVsCanonical().totalChanges > 0) {
      this.saveNamedSnapshot('Auto', 'Auto-Backup before Reset');
    }
    this.runTransaction(
      {
        label: 'Reset Default Layout',
        icon: '🔄',
        selectionAfter: [],
      },
      () => {
        this.populateDefaults();
      }
    );
    if (typeof window !== 'undefined') {
      try { localStorage.removeItem(this.getStorageKey()); } catch {}
    }
    if (!notify) {
      // Transactions auto-notify on state change
    }
  }

  public getTargetJsonFilename(): string {
    if (this.activeWorld === 'digimon') return 'src/data/digimonLayout.json';
    if (this.activeWorld === 'kingdom') return 'src/data/kingdomLayout.json';
    if (this.activeWorld === 'harbour') return 'src/data/harbourLayout.json';
    if (this.activeWorld === 'sky-castle') return 'src/data/skyCastleLayout.json';
    if (this.activeWorld === 'dark-castle') return 'src/data/darkCastleLayout.json';
    return 'src/data/townLayout.json';
  }

  public getTargetDownloadBasename(): string {
    const parts = this.getTargetJsonFilename().split('/');
    return parts[parts.length - 1] || 'townLayout.json';
  }

  public exportLayoutJson(): string {
    const payload = {
      version: 2,
      updatedAt: new Date().toISOString(),
      buildings: Array.from(this.buildings.values()).filter((b) => !b.hidden),
      tiles: Array.from(this.tileOverrides.entries()),
    };
    return JSON.stringify(payload, null, 2);
  }

  public markExportedJson() {
    this.browserSavedOnlyWorlds.add(this.activeWorld);
    this.notify();
  }

  public getSaveStatus(): SaveStatusInfo {
    const targetFile = this.getTargetJsonFilename();
    const downloadFilename = this.getTargetDownloadBasename();
    const baseline = this.diskCommittedSnapshots.get(this.activeWorld);
    const diffSummary = baseline
      ? this.computeDiffAgainst(baseline.buildings, baseline.tiles)
      : this.getDiffSummaryVsCanonical();
    const needsDiskCommit = diffSummary.totalChanges > 0;
    const lastDiskSaveAt = this.lastDiskSaveTimes.get(this.activeWorld) ?? null;

    if (!needsDiskCommit) {
      return {
        state: 'synced_file',
        targetFile,
        downloadFilename,
        needsDiskCommit: false,
        warnBeforeUnload: false,
        lastDiskSaveAt,
        diffCount: 0,
      };
    }

    if (this.browserSavedOnlyWorlds.has(this.activeWorld)) {
      return {
        state: 'browser_only',
        targetFile,
        downloadFilename,
        needsDiskCommit: true,
        warnBeforeUnload: false,
        lastDiskSaveAt,
        diffCount: diffSummary.totalChanges,
      };
    }

    return {
      state: 'unsaved',
      targetFile,
      downloadFilename,
      needsDiskCommit: true,
      warnBeforeUnload: this.sessionDirtyWorlds.has(this.activeWorld),
      lastDiskSaveAt,
      diffCount: diffSummary.totalChanges,
    };
  }

  public async saveToDisk(): Promise<{ success: boolean; mode: 'disk' | 'browser_only'; message: string }> {
    const targetFile = this.getTargetJsonFilename();
    const data = {
      target: this.activeWorld,
      buildings: Array.from(this.buildings.values()).filter((b) => !b.hidden),
      tiles: Array.from(this.tileOverrides.entries()),
    };
    this.saveToStorage();
    try {
      const res = await fetch('/api/dev/save-town', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        this.diskCommittedSnapshots.set(this.activeWorld, {
          buildings: data.buildings.map((b) => ({ ...b })),
          tiles: data.tiles.map(([k, v]) => [k, v] as [string, TileTypeKey]),
        });
        this.lastDiskSaveTimes.set(
          this.activeWorld,
          new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        );
        this.sessionDirtyWorlds.delete(this.activeWorld);
        this.browserSavedOnlyWorlds.delete(this.activeWorld);
        this.notify();
        return { success: true, mode: 'disk', message: `✅ Saved permanently to ${targetFile}!` };
      }
      this.browserSavedOnlyWorlds.add(this.activeWorld);
      this.notify();
      return {
        success: false,
        mode: 'browser_only',
        message: `⚠️ Local server (${res.status}) declined write. Saved in browser — use Download JSON if needed.`,
      };
    } catch {
      this.browserSavedOnlyWorlds.add(this.activeWorld);
      this.notify();
      return {
        success: false,
        mode: 'browser_only',
        message: '🌐 Static/production mode: saved in browser. Use Download JSON to export the file.',
      };
    }
  }

  public saveToStorage() {
    if (typeof window === 'undefined') return;
    try {
      const data = {
        buildings: Array.from(this.buildings.values()),
        tiles: Array.from(this.tileOverrides.entries()),
      };
      localStorage.setItem(this.getStorageKey(), JSON.stringify(data));
    } catch (e) {
      console.warn('Failed to save town config to localStorage', e);
    }
  }

  public loadFromStorage() {
    if (typeof window === 'undefined') return;
    this.invalidateBuildingsCache();
    try {
      const raw = localStorage.getItem(this.getStorageKey());
      if (!raw) return;
      const parsed = JSON.parse(raw);

      if (
        this.activeWorld === 'digimon' ||
        this.activeWorld === 'kingdom' ||
        this.activeWorld === 'harbour' ||
        this.activeWorld === 'sky-castle' ||
        this.activeWorld === 'dark-castle'
      ) {
        let purgedLegacyFound = false;
        if (Array.isArray(parsed.buildings)) {
          for (const b of parsed.buildings) {
            if (!b.id) continue;
            if (PURGED_LEGACY_IDS.has(b.id)) {
              purgedLegacyFound = true;
              this.buildings.delete(b.id);
              continue;
            }
            this.buildings.set(b.id, b);
          }
        }
        if (Array.isArray(parsed.tiles)) {
          for (const [k, v] of parsed.tiles) {
            this.tileOverrides.set(k, v);
          }
        }
        if (purgedLegacyFound) {
          this.saveToStorage();
        }
        return;
      }

      let purgedLegacyFound = false;
      if (Array.isArray(parsed.buildings)) {
        for (const b of parsed.buildings) {
          if (!b.id) continue;
          if (PURGED_LEGACY_IDS.has(b.id)) {
            purgedLegacyFound = true;
            this.buildings.delete(b.id);
            continue;
          }
          const existing = this.buildings.get(b.id);
            if (existing) {
              if (b.id === 'arceus' && (Math.abs(b.x - 39.5) < 0.5 || Math.abs(b.x - 39) < 0.5)) {
                existing.x = 17;
                existing.y = 14;
                existing.labelX = 18;
                existing.labelY = 13.4;
              } else if (b.id === 'camp' && b.x === 31 && b.y === 33) {
                existing.x = 32;
                existing.y = 74;
                existing.w = 4;
                existing.h = 2;
                existing.labelX = 33.8;
                existing.labelY = 74.2;
                purgedLegacyFound = true;
              } else if (b.id === 'campfire' && b.x === 31 && b.y === 35) {
                existing.x = 32;
                existing.y = 77;
                existing.w = 2;
                existing.h = 2;
                purgedLegacyFound = true;
              } else if (b.id === 'sign_ranger' && b.x === 33 && b.y === 35) {
                existing.x = 35;
                existing.y = 76;
                purgedLegacyFound = true;
              } else if (b.id === 'empoleon_mwd7ivhi' && b.x === 30 && b.y === 40) {
                existing.x = 31;
                existing.y = 39;
                existing.orientation = 'S';
                purgedLegacyFound = true;
              } else if (b.id === 'tree_berry_mwirbc4r' && b.x === 29 && b.y === 46) {
                existing.x = 31;
                existing.y = 46;
                purgedLegacyFound = true;
              } else if (b.id === 'tree_cy_nw' && b.x === 38 && b.y === 13) {
                existing.x = 37;
                existing.y = 12;
                purgedLegacyFound = true;
              } else if (b.id === 'tree_cy_sw' && b.x === 38 && b.y === 16) {
                existing.x = 37;
                existing.y = 15;
                purgedLegacyFound = true;
              } else if (b.id === 'tree_cy_ne' && b.x === 46 && b.y === 13) {
                existing.x = 46;
                existing.y = 12;
                purgedLegacyFound = true;
              } else if (b.id === 'tree_cy_se' && b.x === 46 && b.y === 16) {
                existing.x = 46;
                existing.y = 15;
                purgedLegacyFound = true;
              } else {
                existing.x = b.x;
                existing.y = b.y;
              }
              if (b.id === 'ace') {
                existing.name = 'Mewtwo';
                existing.subType = 'mewtwo';
              }
              if (b.id === 'ranger' && (b.name === 'Blastoise' || b.name === 'Pokémon Ranger Alex' || !b.name)) {
                existing.name = 'Tyranitar';
                existing.subType = 'tyranitar';
                existing.dialogue = "TYRANITAR: 'Gwoooaaargh!' 🪨 Tyranitar's stone-steel armor stands unshaken, defending the borders of Zulfan's Town!";
              }
              if (b.id === 'shop' || b.id === 'depop') {
                existing.id = 'shop';
                existing.name = 'Poké Mart';
                if (!existing.link) existing.link = '/mart';
              }
              if (b.id === 'office') {
                existing.id = 'office';
                existing.name = 'Tech Tower';
                if (!existing.link) existing.link = '/tower';
              }
              if (
                b.labelX !== undefined &&
                !(b.id === 'arceus' && Math.abs(b.x - 39.5) < 0.5) &&
                !(b.id === 'camp' && b.x === 31 && b.y === 33)
              ) {
                // If labelX was set to the left corner b.x on a multi-tile building, discard legacy uncentered coordinate
                if ((existing.w || 1) > 1 && Math.abs(b.labelX - b.x) < 0.1) {
                  existing.labelX = undefined;
                  existing.labelY = undefined;
                } else {
                  existing.labelX = b.labelX;
                  existing.labelY = b.labelY;
                }
              }
              if (b.doorX !== undefined && !(b.id === 'telescope' && b.x === 29 && b.y === 43)) existing.doorX = b.doorX;
              if (b.doorY !== undefined && !(b.id === 'telescope' && b.x === 29 && b.y === 43)) existing.doorY = b.doorY;
              if (existing.kind === 'building' && existing.doorX !== undefined && existing.doorY !== undefined) {
                if (
                  existing.doorX < existing.x - 1 ||
                  existing.doorX > existing.x + existing.w ||
                  existing.doorY < existing.y ||
                  existing.doorY > existing.y + existing.h
                ) {
                  existing.doorX = existing.x + Math.floor(existing.w / 2);
                  existing.doorY = existing.y + existing.h - 1;
                }
              }
              if (b.link !== undefined) existing.link = b.link;
              if (b.locked !== undefined) existing.locked = !!b.locked;
              if (b.zIndex !== undefined) existing.zIndex = b.zIndex;
              const legacyIdRx =
                /\b(Sang|Penguasa|Utusan|Raksasa|Penjaga|Samudra|Naga|Pohon|Bangku|Kios|Ahli|Raja|Kaisar|Penggerak|Predator Darat|menjaga|berpendar|memancarkan|berputar|membentang|berkobar|berdesir|menguap|menghunus|tumbuh subur)\b/i;
              if (b.dialogue !== undefined) {
                if (legacyIdRx.test(String(b.dialogue))) {
                  // Discard legacy Indonesian dialogue cached in localStorage so canonical English text applies
                  purgedLegacyFound = true;
                } else {
                  existing.dialogue = b.dialogue;
                }
              }
              existing.hidden = !!b.hidden;
              if (b.kind) existing.kind = b.kind;
              if (b.subType) existing.subType = b.subType;
              if ((b.id === 'giratina' || b.id === 'zekrom') && b.orientation === 'W') {
                existing.orientation = 'S';
                purgedLegacyFound = true;
              } else if (b.orientation) {
                existing.orientation = b.orientation;
              }
              if (b.name) {
                if (legacyIdRx.test(String(b.name))) {
                  // Discard legacy Indonesian name cached in localStorage so canonical English name applies
                  purgedLegacyFound = true;
                } else {
                  existing.name = b.name;
                }
              }
              if (
                b.w !== undefined &&
                !(b.id === 'camp' && b.x === 31 && b.y === 33) &&
                !(b.id === 'campfire' && b.x === 31 && b.y === 35) &&
                !(b.id === 'telescope' && b.x === 29 && b.y === 43)
              ) {
                existing.w = b.w;
              }
              if (
                b.h !== undefined &&
                !(b.id === 'camp' && b.x === 31 && b.y === 33) &&
                !(b.id === 'campfire' && b.x === 31 && b.y === 35) &&
                !(b.id === 'telescope' && b.x === 29 && b.y === 43)
              ) {
                existing.h = b.h;
              }
              if (b.id === 'villa' || b.id === 'neighbour') {
                existing.id = 'villa';
                existing.name = "Neighbour's House";
                existing.link = '/neighbour';
                existing.doorX = existing.x + 2;
                existing.doorY = existing.y + (existing.h || 5) - 1;
              }
            } else {
              this.buildings.set(b.id, b);
            }
        }
      }
      if (Array.isArray(parsed.tiles)) {
        const contest = this.buildings.get('contest');
        for (const [k, v] of parsed.tiles) {
          const [xs, ys] = k.split(',');
          const x = parseInt(xs, 10);
          const y = parseInt(ys, 10);
          // Purge legacy concrete/rectangular pond tile overrides in Central Town Park (X: 30..46, Y: 28..45)
          if (x >= 30 && x <= 46 && y >= 28 && y <= 45) {
            if (v === 'cobble' || v === 'water' || v === 'shallow_water' || v === 'grass') {
              purgedLegacyFound = true;
              continue;
            }
          }
          // Purge legacy corrupted grass/paver in South Civic Plaza & Cafe patio (X: 24..42, Y: 46..55)
          if (x >= 24 && x <= 42 && y >= 46 && y <= 55) {
            if (v === 'grass' || (x >= 34 && x <= 42 && y >= 48 && y <= 55)) {
              purgedLegacyFound = true;
              continue;
            }
          }
          // Purge legacy corrupted grass in East Dex Meadow tall grass reserve (X: 25..42, Y: 58..61)
          if (x >= 25 && x <= 42 && y >= 58 && y <= 61 && v === 'grass') {
            purgedLegacyFound = true;
            continue;
          }
          // Purge legacy corrupted paver in Contest Stage footprint
          if (contest && !contest.hidden && x >= contest.x && x < contest.x + contest.w && y >= contest.y && y < contest.y + contest.h) {
            purgedLegacyFound = true;
            continue;
          }
          this.tileOverrides.set(k, v);
        }
      }
      if (purgedLegacyFound) {
        this.saveToStorage();
      }
    } catch (e) {
      console.warn('Failed to load town config from localStorage', e);
    }
  }

  public updateObjectProperties(
    id: string,
    patch: {
      name?: string;
      dialogue?: string;
      link?: string;
      scaleMultiplier?: number;
      behavior?: 'stationary' | 'look_around' | 'patrol_small';
      subType?: string;
      x?: number;
      y?: number;
      zIndex?: number;
      doorX?: number;
      doorY?: number;
      labelX?: number;
      labelY?: number;
    },
    recordHistory: boolean | HistoryTxMeta = true
  ): boolean {
    const b = this.buildings.get(id);
    if (!b) return false;

    const describePatch = (): HistoryTxMeta => {
      if (patch.name !== undefined) return { label: `Rename ${b.name}`, icon: '🏷️', focus: this.getBuildingFocus(b) };
      if (patch.scaleMultiplier !== undefined)
        return {
          label: `Scale ${b.name}`,
          icon: '🔍',
          focus: this.getBuildingFocus(b),
          coalesceKey: `scale:${id}`,
          coalesceWindowMs: 600,
        };
      if (patch.zIndex !== undefined)
        return {
          label: `Layer Z ${b.name}`,
          icon: '🥞',
          focus: this.getBuildingFocus(b),
          coalesceKey: `z:${id}`,
          coalesceWindowMs: 550,
        };
      if (patch.x !== undefined || patch.y !== undefined)
        return { label: `Move ${b.name}`, icon: '🖐️', focus: this.getBuildingFocus(b) };
      if (patch.behavior !== undefined)
        return { label: `Behavior ${b.name}`, icon: '🐾', focus: this.getBuildingFocus(b) };
      if (patch.subType !== undefined)
        return { label: `Character Sprite ${b.name}`, icon: '🧑', focus: this.getBuildingFocus(b) };
      if (patch.dialogue !== undefined)
        return { label: `Edit Dialogue ${b.name}`, icon: '💬', focus: this.getBuildingFocus(b) };
      if (patch.link !== undefined)
        return { label: `Edit Link ${b.name}`, icon: '🔗', focus: this.getBuildingFocus(b) };
      return { label: `Edit Properties ${b.name}`, icon: '🎛️', focus: this.getBuildingFocus(b) };
    };

    return this.runAutoMutation(recordHistory, describePatch, () => {
      const { w: maxW, h: maxH } = this.getBounds();
      if (patch.name !== undefined && patch.name.trim()) b.name = patch.name.trim();
      if (patch.dialogue !== undefined) b.dialogue = patch.dialogue;
      if (patch.link !== undefined) {
        if (patch.link.trim()) b.link = patch.link.trim();
        else delete b.link;
      }
      if (patch.scaleMultiplier !== undefined && Number.isFinite(patch.scaleMultiplier)) {
        b.scaleMultiplier = Math.max(0.6, Math.min(1.6, Number(patch.scaleMultiplier)));
      }
      if (patch.behavior !== undefined) {
        b.behavior = patch.behavior;
      }
      if (patch.subType !== undefined && patch.subType.trim()) {
        b.subType = patch.subType.trim();
      }
      if (patch.x !== undefined && Number.isFinite(patch.x)) {
        const nx = Math.max(0, Math.min(maxW - b.w, Math.round(patch.x)));
        const dx = nx - b.x;
        b.x = nx;
        if (b.doorX !== undefined && patch.doorX === undefined) b.doorX += dx;
        if (b.labelX !== undefined && patch.labelX === undefined) b.labelX = Number((b.labelX + dx).toFixed(1));
      }
      if (patch.y !== undefined && Number.isFinite(patch.y)) {
        const ny = Math.max(0, Math.min(maxH - b.h, Math.round(patch.y)));
        const dy = ny - b.y;
        b.y = ny;
        if (b.doorY !== undefined && patch.doorY === undefined) b.doorY += dy;
        if (b.labelY !== undefined && patch.labelY === undefined) b.labelY = Number((b.labelY + dy).toFixed(1));
      }
      if (patch.zIndex !== undefined && Number.isFinite(patch.zIndex)) {
        b.zIndex = Math.round(patch.zIndex);
      }
      if (patch.doorX !== undefined && Number.isFinite(patch.doorX)) {
        b.doorX = Math.max(0, Math.min(maxW - 1, Math.round(patch.doorX)));
      }
      if (patch.doorY !== undefined && Number.isFinite(patch.doorY)) {
        b.doorY = Math.max(0, Math.min(maxH - 1, Math.round(patch.doorY)));
      }
      if (patch.labelX !== undefined && Number.isFinite(patch.labelX)) {
        b.labelX = Number(patch.labelX.toFixed(1));
      }
      if (patch.labelY !== undefined && Number.isFinite(patch.labelY)) {
        b.labelY = Number(patch.labelY.toFixed(1));
      }
      this.finishMutate(recordHistory !== false);
      return true;
    });
  }

  private isBuildingModifiedAgainst(orig: BuildingLayout, cur: BuildingLayout): boolean {
    return (
      orig.x !== cur.x ||
      orig.y !== cur.y ||
      orig.w !== cur.w ||
      orig.h !== cur.h ||
      orig.name !== cur.name ||
      orig.orientation !== cur.orientation ||
      (orig.behavior ?? 'stationary') !== (cur.behavior ?? 'stationary') ||
      (orig.scaleMultiplier ?? 1) !== (cur.scaleMultiplier ?? 1) ||
      orig.dialogue !== cur.dialogue ||
      (orig.link ?? '') !== (cur.link ?? '') ||
      Boolean(orig.locked) !== Boolean(cur.locked) ||
      (orig.zIndex ?? 0) !== (cur.zIndex ?? 0) ||
      orig.doorX !== cur.doorX ||
      orig.doorY !== cur.doorY ||
      orig.labelX !== cur.labelX ||
      orig.labelY !== cur.labelY
    );
  }

  private computeDiffAgainst(
    canonBuildings: readonly BuildingLayout[],
    canonTiles: readonly [string, TileTypeKey][]
  ): LayoutDiffSummary {
    const canonBMap = new Map<string, BuildingLayout>();
    for (const cb of canonBuildings) {
      if (!cb.hidden) canonBMap.set(cb.id, cb);
    }

    const activeBuildings = this.getBuildings(false);
    let added = 0;
    let moved = 0;
    const seenIds = new Set<string>();

    for (const b of activeBuildings) {
      seenIds.add(b.id);
      const orig = canonBMap.get(b.id);
      if (!orig) {
        added++;
      } else if (this.isBuildingModifiedAgainst(orig, b)) {
        moved++;
      }
    }

    let removed = 0;
    for (const id of canonBMap.keys()) {
      if (!seenIds.has(id)) removed++;
    }

    const canonTileMap = new Map<string, TileTypeKey>(Array.isArray(canonTiles) ? canonTiles : []);
    let tileDiff = 0;
    for (const [k, v] of this.tileOverrides.entries()) {
      if (canonTileMap.get(k) !== v) tileDiff++;
    }
    for (const k of canonTileMap.keys()) {
      if (!this.tileOverrides.has(k)) tileDiff++;
    }

    return {
      added,
      removed,
      moved,
      tileDiff,
      totalChanges: added + removed + moved + tileDiff,
    };
  }

  public getDiffSummaryVsCanonical(): LayoutDiffSummary {
    const { buildings: canonBuildings, tiles: canonTiles } = this.getCanonicalSource();
    return this.computeDiffAgainst(canonBuildings, canonTiles);
  }

  public getVisualDiffDetails(): VisualDiffDetails {
    const { buildings: canonBuildings, tiles: canonTiles } = this.getCanonicalSource();
    const canonBMap = new Map<string, BuildingLayout>();
    for (const cb of canonBuildings) {
      if (!cb.hidden) canonBMap.set(cb.id, cb);
    }

    const activeBuildings = this.getBuildings(false);
    const addedBuildings: BuildingLayout[] = [];
    const modifiedBuildings: { current: BuildingLayout; origX: number; origY: number }[] = [];
    const removedBuildings: BuildingLayout[] = [];
    const seenIds = new Set<string>();

    for (const b of activeBuildings) {
      seenIds.add(b.id);
      const orig = canonBMap.get(b.id);
      if (!orig) {
        addedBuildings.push(b);
      } else if (this.isBuildingModifiedAgainst(orig, b)) {
        modifiedBuildings.push({ current: b, origX: orig.x, origY: orig.y });
      }
    }

    for (const [id, orig] of canonBMap.entries()) {
      if (!seenIds.has(id)) {
        removedBuildings.push(orig);
      }
    }

    const canonTileMap = new Map<string, TileTypeKey>(Array.isArray(canonTiles) ? canonTiles : []);
    const changedTiles: { x: number; y: number; kind: 'added' | 'modified' | 'removed' }[] = [];

    for (const [k, v] of this.tileOverrides.entries()) {
      const prev = canonTileMap.get(k);
      if (prev === undefined) {
        const [xs, ys] = k.split(',');
        changedTiles.push({ x: parseInt(xs, 10), y: parseInt(ys, 10), kind: 'added' });
      } else if (prev !== v) {
        const [xs, ys] = k.split(',');
        changedTiles.push({ x: parseInt(xs, 10), y: parseInt(ys, 10), kind: 'modified' });
      }
    }
    for (const k of canonTileMap.keys()) {
      if (!this.tileOverrides.has(k)) {
        const [xs, ys] = k.split(',');
        changedTiles.push({ x: parseInt(xs, 10), y: parseInt(ys, 10), kind: 'removed' });
      }
    }

    return { addedBuildings, modifiedBuildings, removedBuildings, changedTiles };
  }

  private getPrefabsStorageKey(): string {
    return 'town:editor_prefabs';
  }

  public getPrefabs(): PrefabBlueprint[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(this.getPrefabsStorageKey());
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  public savePrefab(name: string, ids: string[]): PrefabBlueprint | null {
    const selected = ids
      .map((id) => this.buildings.get(id))
      .filter((b): b is BuildingLayout => Boolean(b && !b.hidden));
    if (selected.length === 0) return null;

    const minX = Math.min(...selected.map((b) => b.x));
    const minY = Math.min(...selected.map((b) => b.y));
    const prefab: PrefabBlueprint = {
      id: `prefab_${Date.now().toString(36)}`,
      name: name.trim() || `Prefab (${selected.length} objects)`,
      createdAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      items: selected.map(({ id: _omit, ...rest }) => ({
        ...rest,
        x: rest.x - minX,
        y: rest.y - minY,
        labelX: rest.labelX !== undefined ? rest.labelX - minX : undefined,
        labelY: rest.labelY !== undefined ? rest.labelY - minY : undefined,
        doorX: rest.doorX !== undefined ? rest.doorX - minX : undefined,
        doorY: rest.doorY !== undefined ? rest.doorY - minY : undefined,
      })),
    };

    const existing = this.getPrefabs();
    existing.unshift(prefab);
    try {
      localStorage.setItem(this.getPrefabsStorageKey(), JSON.stringify(existing.slice(0, 20)));
    } catch {}
    return prefab;
  }

  public deletePrefab(prefabId: string) {
    const filtered = this.getPrefabs().filter((p) => p.id !== prefabId);
    try {
      localStorage.setItem(this.getPrefabsStorageKey(), JSON.stringify(filtered));
    } catch {}
  }

  public placePrefab(prefabId: string, anchorX: number, anchorY: number): BuildingLayout[] {
    const prefab = this.getPrefabs().find((p) => p.id === prefabId);
    if (!prefab || prefab.items.length === 0) return [];
    return this.runTransaction(
      {
        label: `Paste Prefab ${prefab.name}`,
        icon: '🧩',
        focus: { x: anchorX, y: anchorY },
      },
      () => {
        const placed: BuildingLayout[] = [];
        const { w: maxW, h: maxH } = this.getBounds();
        prefab.items.forEach((item) => {
          const id = this.nextUniqueId(item.subType || 'obj');
          const b: BuildingLayout = {
            ...item,
            id,
            x: Math.max(0, Math.min(maxW - (item.w || 1), anchorX + item.x)),
            y: Math.max(0, Math.min(maxH - (item.h || 1), anchorY + item.y)),
          };
          if (item.labelX !== undefined) b.labelX = b.x + (item.labelX - item.x);
          if (item.labelY !== undefined) b.labelY = b.y + (item.labelY - item.y);
          this.buildings.set(id, b);
          placed.push(b);
        });
        this.finishMutate();
        return placed;
      }
    );
  }

  private getSnapshotsStorageKey(): string {
    return `town:layout_snapshots:${this.activeWorld}`;
  }

  public getNamedSnapshots(): NamedLayoutSnapshot[] {
    const mem = this.namedSnapshotsMemory.get(this.activeWorld);
    if (typeof window === 'undefined') return mem ?? [];
    try {
      const raw = localStorage.getItem(this.getSnapshotsStorageKey());
      return raw ? JSON.parse(raw) : (mem ?? []);
    } catch {
      return mem ?? [];
    }
  }

  public saveNamedSnapshot(slot: string, label?: string): NamedLayoutSnapshot {
    const snap: NamedLayoutSnapshot = {
      slot,
      label: label?.trim() || `Slot ${slot}`,
      savedAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      buildingCount: this.getBuildings(false).length,
      tileCount: this.tileOverrides.size,
      snapshot: this.captureSnapshot(),
    };
    const list = this.getNamedSnapshots().filter((s) => s.slot !== slot);
    list.push(snap);
    list.sort((a, b) => {
      if (a.slot === 'Auto') return -1;
      if (b.slot === 'Auto') return 1;
      return a.slot.localeCompare(b.slot);
    });
    this.namedSnapshotsMemory.set(this.activeWorld, list);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(this.getSnapshotsStorageKey(), JSON.stringify(list));
      } catch {}
    }
    return snap;
  }

  public loadNamedSnapshot(slot: string): boolean {
    const found = this.getNamedSnapshots().find((s) => s.slot === slot);
    if (!found) return false;
    this.runTransaction(
      {
        label: `Load Snapshot Slot ${slot}`,
        icon: '🕒',
      },
      () => {
        this.restoreSnapshot(found.snapshot, false);
      }
    );
    return true;
  }

  public exportCode(): string {
    const bList = Array.from(this.buildings.values());
    const lines = [
      '// === TOWN LAYOUT DESIGN EXPORT (TOWN EDITOR 6.0) ===',
      '// Copy the building & POI coordinates below into map.ts / townBackground.ts:',
      'const BUILDINGS_LAYOUT = {',
    ];
    for (const b of bList) {
      const props: string[] = [
        `x: ${b.x}`,
        `y: ${b.y}`,
        `w: ${b.w}`,
        `h: ${b.h}`,
        `kind: '${b.kind || 'building'}'`,
      ];
      if (b.subType) props.push(`subType: '${b.subType}'`);
      if (b.orientation) props.push(`orientation: '${b.orientation}'`);
      if (b.doorX !== undefined) props.push(`doorX: ${b.doorX}`);
      if (b.doorY !== undefined) props.push(`doorY: ${b.doorY}`);
      if (b.labelX !== undefined) props.push(`labelX: ${b.labelX}`);
      if (b.labelY !== undefined) props.push(`labelY: ${b.labelY}`);
      if (b.locked) props.push(`locked: true`);
      if (b.zIndex) props.push(`zIndex: ${b.zIndex}`);
      if (b.dialogue) props.push(`dialogue: ${JSON.stringify(b.dialogue)}`);
      if (b.link) props.push(`link: '${b.link}'`);
      if (b.hidden) props.push(`hidden: true`);
      lines.push(`  ${b.id}: { ${props.join(', ')} }, // ${b.name}`);
    }
    lines.push('};');

    if (this.tileOverrides.size > 0) {
      lines.push('');
      lines.push(`// Custom Tile Overrides (${this.tileOverrides.size} tiles):`);
      lines.push('const CUSTOM_TILES = [');
      for (const [coord, tile] of this.tileOverrides.entries()) {
        const [x, y] = coord.split(',');
        lines.push(`  { x: ${x}, y: ${y}, tile: '${tile}' },`);
      }
      lines.push('];');
    }

    return lines.join('\n');
  }

  public getExitRespawnForPlace(place: string): string {
    const clean = (place || '').replace(/^\/+|\/+$/g, '').toLowerCase();
    if (!clean || clean === 'town') return '48,28,down';
    if (clean === 'digimon') return '48,94,up';
    if (clean === 'kingdom') return '50,92,up';
    if (clean === 'harbour') return '22,57,up';
    if (clean === 'sky-castle') return '90,50,left';
    if (clean === 'dark-castle') return '9,50,right';
    if (clean === 'dark-cathedral' || clean === 'dark-castle/cathedral' || clean === 'cathedral') return '8,17,down';
    if (clean === 'dark-forge' || clean === 'dark-castle/forge') return '37,18,down';
    if (clean === 'dark-manor' || clean === 'dark-castle/manor' || clean === 'manor') return '10,42,down';
    if (clean === 'dark-vault' || clean === 'dark-castle/vault' || clean === 'vault') return '39,42,down';

    if (clean === 'kingdom-castle' || clean === 'kingdom/castle') return '22,20,down';
    if (clean === 'kingdom-blacksmith' || clean === 'kingdom/blacksmith') return '8,20,down';
    if (clean === 'kingdom-tavern' || clean === 'kingdom/tavern') return '36,20,down';
    if (clean === 'kingdom-mage-tower' || clean === 'kingdom/mage-tower') return '8,36,down';
    if (clean === 'kingdom-barracks' || clean === 'kingdom/barracks') return '37,31,down';
    if (clean === 'kingdom-chapel' || clean === 'kingdom/chapel') return '34,50,down';
    if (clean === 'kingdom-jousting' || clean === 'kingdom/jousting') return '12,45,down';

    if (clean === 'harbour-lighthouse' || clean === 'harbour/lighthouse') return '11,13,down';
    if (clean === 'harbour-warehouse' || clean === 'harbour/warehouse') return '27,20,down';
    if (clean === 'harbour-inn' || clean === 'harbour/inn') return '10,30,down';
    if (clean === 'harbour-galleon' || clean === 'harbour/galleon') return '30,40,down';
    if (clean === 'harbour-market' || clean === 'harbour/market') return '7,34,down';

    if (clean === 'sky-citadel' || clean === 'sky-castle/citadel') return '22,15,down';
    if (clean === 'sky-windmill' || clean === 'sky-castle/windmill') return '8,25,down';
    if (clean === 'sky-workshop' || clean === 'sky-castle/workshop') return '6,40,down';
    if (clean === 'sky-inn' || clean === 'sky-castle/inn') return '15,46,down';
    if (clean === 'sky-observatory' || clean === 'sky-castle/observatory') return '38,27,down';
    if (clean === 'sky-chapel' || clean === 'sky-castle/chapel') return '37,47,down';

    const aliasToBuildingId: Record<string, string> = {
      dev: 'dev',
      lab: 'lab',
      about: 'home',
      home: 'home',
      reception: 'reception',
      mart: 'shop',
      shop: 'shop',
      arcade: 'arcade',
      tower: 'office',
      office: 'office',
      neighbour: 'villa',
      villa: 'villa',
      lighthouse: 'glitter-lighthouse',
      'glitter-lighthouse': 'glitter-lighthouse',
      boathouse: 'boathouse-cottage',
      'boathouse-cottage': 'boathouse-cottage',
      forge: 'ember-forge',
      'ember-forge': 'ember-forge',
      shrine: 'ilex-torii',
      'ilex-torii': 'ilex-torii',
      'ilex-shrine': 'ilex-torii',
      'spear-pillar': 'coronet-torii',
      'coronet-torii': 'coronet-torii',
      'whirl-isles': 'whirl-sanctum',
      'whirl-sanctum': 'whirl-sanctum',
      'surf-shack': 'surf-hut',
      'surf-hut': 'surf-hut',
      arena: 'arena',
      cafe: 'kiosk',
      kiosk: 'kiosk',
      garden: 'garden',
      berry: 'garden',
      contest: 'contest',
      podium: 'contest',
      twin: 'twin',
    };

    const fallbacks: Record<string, string> = {
      dev: '42,12,down',
      lab: '53,7,down',
      home: '91,81,down',
      reception: '64,17,down',
      shop: '65,33,down',
      arcade: '27,96,down',
      office: '65,8,down',
      villa: '85,94,down',
      arena: '64,40,down',
      kiosk: '55,32,down',
      garden: '54,44,down',
      contest: '54,56,down',
      twin: '38,23,down',
      'glitter-lighthouse': '27,32,down',
      'boathouse-cottage': '17,44,down',
      'ember-forge': '10,95,down',
      'ilex-torii': '68,94,down',
      'coronet-torii': '87,17,down',
      'whirl-sanctum': '5,21,down',
      'surf-hut': '18,27,down',
    };

    const buildingId = aliasToBuildingId[clean] || clean;
    if (this.activeWorld === 'town') {
      const targetRoute = clean === 'home' ? '/about' : `/${clean}`;
      const b =
        this.getBuilding(buildingId) ||
        this.getBuildings(true).find((item) => item.link === targetRoute || item.link === `/${clean}`);
      if (b && !b.hidden) {
        const dx = b.doorX !== undefined ? Math.round(b.doorX) : Math.round(b.x + Math.floor((b.w || 1) / 2));
        const dy = b.doorY !== undefined ? Math.round(b.doorY) + 1 : Math.round(b.y + (b.h || 1));
        return `${dx},${dy},down`;
      }
    }

    return fallbacks[buildingId] || '48,28,down';
  }
}

export const townConfig = new TownConfigManager();


