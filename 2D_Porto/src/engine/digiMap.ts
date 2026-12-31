import { Tile, type Dir, type Lamp, type Npc, type Sign, type TownData, type TownMap } from './types';

export const DIGI_COLS = 100;
export const DIGI_ROWS = 100;

export const DIGI_SPAWN = {
  x: 50,
  y: 7,
  dir: 'down' as Dir,
};

export const DIGI_RETURN_GATE = {
  xMin: 49,
  xMax: 51,
  yMin: 3,
  yMax: 4,
  centerX: 50,
  centerY: 4,
  terraceXMin: 46,
  terraceXMax: 54,
  terraceYMin: 3,
  terraceYMax: 8,
} as const;

export const DIGI_KINGDOM_GATE = {
  xMin: 49,
  xMax: 51,
  yMin: 94,
  yMax: 95,
  centerX: 50,
  centerY: 94,
  terraceXMin: 46,
  terraceXMax: 54,
  terraceYMin: 91,
  terraceYMax: 96,
  returnSpawn: { x: 50, y: 92, dir: 'up' as Dir },
} as const;

export const DIGI_DARK_CASTLE_GATE = {
  xMin: 4,
  xMax: 6,
  yMin: 49,
  yMax: 51,
  centerX: 5,
  centerY: 50,
  terraceXMin: 3,
  terraceXMax: 9,
  terraceYMin: 47,
  terraceYMax: 53,
  returnSpawn: { x: 9, y: 50, dir: 'right' as Dir },
} as const;

export const DIGI_SKY_CASTLE_GATE = {
  xMin: 93,
  xMax: 95,
  yMin: 49,
  yMax: 51,
  centerX: 94,
  centerY: 50,
  terraceXMin: 90,
  terraceXMax: 96,
  terraceYMin: 47,
  terraceYMax: 53,
  returnSpawn: { x: 90, y: 50, dir: 'left' as Dir },
} as const;

export const DIGI_YGGDRASIL = {
  id: 'yggdrasil-world-tree',
  x: 48,
  y: 47,
  w: 5,
  h: 4,
  interactX: 50,
  interactY: 52,
} as const;

export const DIGI_PLAZA_CONSOLE = {
  id: 'digidex-console',
  x: 49,
  y: 50,
  w: 3,
  h: 2,
  interactX: 50,
  interactY: 52,
} as const;

export const DIGI_CELESTIA_CITADEL = {
  id: 'celestia-citadel',
  x: 68,
  y: 74,
  w: 16,
  h: 6,
  interactX: 76,
  interactY: 81,
} as const;

export const DIGI_FROST_PALACE = {
  id: 'frost-citadel',
  x: 15,
  y: 75,
  w: 16,
  h: 6,
  interactX: 23,
  interactY: 82,
} as const;

export const DIGI_INFERNO_CITADEL = {
  id: 'inferno-citadel',
  x: 15,
  y: 28,
  w: 14,
  h: 6,
  interactX: 22,
  interactY: 35,
} as const;

export const DIGI_ZEPHYR_CITADEL = {
  id: 'zephyr-citadel',
  x: 71,
  y: 27,
  w: 14,
  h: 6,
  interactX: 78,
  interactY: 34,
} as const;

export const DIGI_SECRET_WARP_CIRCLES = [
  { id: 'seal-obsidian', citadelId: 'inferno-citadel', x: 12, y: 18, isletX: 5, isletY: 8, color: '#f97316', glow: '#fde047', name: '🔥 Obsidian Islet Warp Seal' },
  { id: 'seal-zephyr', citadelId: 'zephyr-citadel', x: 84, y: 16, isletX: 94, isletY: 8, color: '#14b8a6', glow: '#99f6e4', name: '🍃 Skywind Islet Warp Seal' },
  { id: 'seal-frost', citadelId: 'frost-citadel', x: 12, y: 84, isletX: 5, isletY: 91, color: '#38bdf8', glow: '#e0f2fe', name: '❄️ Frostspire Islet Warp Seal' },
  { id: 'seal-celestia', citadelId: 'celestia-citadel', x: 71, y: 61, isletX: 94, isletY: 91, color: '#f472b6', glow: '#fde047', name: '🌿 Celestia Islet Warp Seal' },
] as const;

export const DIGI_ZONES = {
  flameDragon: { id: 'flame-dragon', name: 'Mount Infinity · Obsidian Dragon Citadel', xMin: 7, xMax: 43, yMin: 10, yMax: 47 },
  cyberSteel: { id: 'cyber-steel', name: 'Zephyr Highlands · Skywind Aether Citadel', xMin: 57, xMax: 93, yMin: 10, yMax: 47 },
  aquaCryo: { id: 'aqua-cryo', name: 'Freezeland · Frostspire Aurora Citadel', xMin: 7, xMax: 43, yMin: 54, yMax: 91 },
  verdantHoly: { id: 'verdant-holy', name: 'Native Forest · Celestia Sanctuary & Cove', xMin: 57, xMax: 93, yMin: 54, yMax: 91 },
  plaza: { id: 'digi-plaza', name: 'File City Sanctuary & Mirror Lake', xMin: 35, xMax: 65, yMin: 37, yMax: 63 },
} as const;

export type DigiRegionId = 'flame' | 'cyber' | 'aqua' | 'holy' | 'city' | 'pier' | 'causeway';

export type DigiBridgeKind = 'stone' | 'basalt' | 'steel' | 'timber';

export interface DigiMonumentSpec {
  id: string;
  kind:
  | 'volcano_caldera'
  | 'obsidian_forge'
  | 'dragon_fang_arch'
  | 'basalt_crag'
  | 'lava_vent'
  | 'magma_brazier'
  | 'obsidian_obelisk'
  | 'iron_chain_pillar'
  | 'magma_caldera_pool'
  | 'dragon_skull_altar'
  | 'flame_trial_crucible'
  | 'ember_deadwood'
  | 'mega_server_core'
  | 'giant_gear'
  | 'hangar_beacon'
  | 'radar_dish'
  | 'gantry_crane'
  | 'cyber_gate_pylon'
  | 'steel_turbine'
  | 'zephyr_windmill'
  | 'wind_chime_pavilion'
  | 'zephyr_obelisk'
  | 'wind_brazier'
  | 'breeze_cypress'
  | 'sky_banner_pole'
  | 'wind_fountain'
  | 'sky_observatory'
  | 'aeolian_harp_arch'
  | 'wind_compass_pad'
  | 'wind_picnic_terrace'
  | 'aurora_lighthouse'
  | 'glacier_peak'
  | 'crystal_grotto'
  | 'frost_cabin'
  | 'snow_pine'
  | 'iceberg_cluster'
  | 'frozen_boulder'
  | 'frost_brazier'
  | 'ice_obelisk'
  | 'warm_frost_lantern'
  | 'glacial_hotspring'
  | 'polar_igloo'
  | 'aurora_sundial'
  | 'frost_snowman'
  | 'yggdrasil_tree'
  | 'sylvan_guardian_tree'
  | 'celestial_pagoda'
  | 'spirit_bell_belfry'
  | 'digi_egg_cradle'
  | 'bamboo_waterwheel'
  | 'coral_shell_shrine'
  | 'stone_lantern'
  | 'ancient_obelisk'
  | 'koi_pond'
  | 'sakura_onsen'
  | 'chozuya_basin'
  | 'ema_board'
  | 'zen_rock_garden'
  | 'honeycomb_oak'
  | 'honeycomb_sakura'
  | 'tropical_palm'
  | 'willow_grove'
  | 'bamboo_clump'
  | 'mossy_boulder'
  | 'lily_pond'
  | 'torii_arch'
  | 'flower_planter'
  | 'park_bench'
  | 'campfire_nook'
  | 'marble_column'
  | 'training_ring'
  | 'digi_farm_plot'
  | 'plaza_pylon'
  | 'arch_pillar'
  | 'royal_causeway_pillar'
  | 'royal_crest_arch_post'
  | 'data_pier_beacon'
  | 'sanctuary_fountain'
  | 'quest_waystone_board'
  | 'royal_guardian_statue'
  | 'yggdrasil_sapling'
  | 'yggdrasil_lantern_planter'
  | 'sanctuary_lotus_pool';
  x: number;
  y: number;
  w: number;
  h: number;
  accent?: string;
}

export interface DigiBiomeHydrology {
  mirrorLakeTiles: ReadonlySet<string>;
  lavaTiles: ReadonlySet<string>;
  lavaBridges: ReadonlySet<string>;
  lavaWaterfalls: ReadonlySet<string>;
  plasmaMoatTiles: ReadonlySet<string>;
  plasmaBridges: ReadonlySet<string>;
  frozenLakeTiles: ReadonlySet<string>;
  frozenDockTiles: ReadonlySet<string>;
  frostWaterfalls: ReadonlySet<string>;
  lotusRiverTiles: ReadonlySet<string>;
  forestWaterfalls: ReadonlySet<string>;
  gardenBridges: ReadonlySet<string>;
  stoneBridges: ReadonlySet<string>;
}

export interface DigiTerrainClassification {
  region: DigiRegionId;
  elevation: 0 | 1 | 2;
  bridgeKind?: DigiBridgeKind;
  isBeachSand: boolean;
  isPlazaCobble: boolean;
  isFarmPlot: boolean;
  isArenaRing: boolean;
}

export function tileKey(x: number, y: number): string {
  return `${x},${y}`;
}

function addTileRect(set: Set<string>, x0: number, y0: number, x1: number, y1: number) {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      set.add(tileKey(x, y));
    }
  }
}

function buildHydrology(): DigiBiomeHydrology {
  const mirrorLakeTiles = new Set<string>();
  const lavaTiles = new Set<string>();
  const lavaBridges = new Set<string>();
  const lavaWaterfalls = new Set<string>();
  const plasmaMoatTiles = new Set<string>();
  const plasmaBridges = new Set<string>();
  const frozenLakeTiles = new Set<string>();
  const frozenDockTiles = new Set<string>();
  const frostWaterfalls = new Set<string>();
  const lotusRiverTiles = new Set<string>();
  const forestWaterfalls = new Set<string>();
  const gardenBridges = new Set<string>();
  const stoneBridges = new Set<string>();

  // 1. Central File City Mirror Lake Canal (smooth organic turquoise ring circling Plaza)
  for (let y = 37; y <= 63; y++) {
    for (let x = 36; x <= 64; x++) {
      const dx = (x - 50) / 12.6;
      const dy = (y - 50) / 11.2;
      const d = Math.hypot(dx, dy);
      const wobble = 0.035 * Math.sin(x * 0.42 + y * 0.34);
      if (d >= 0.87 + wobble && d <= 1.06 + wobble) {
        mirrorLakeTiles.add(tileKey(x, y));
      }
    }
  }
  // 4 cardinal bridges (3 tiles wide) + 4 compact 3x3 foothill bridges across Mirror Lake
  addTileRect(stoneBridges, 49, 36, 51, 41); // North File City Stone Arch Bridge
  addTileRect(gardenBridges, 49, 59, 51, 64); // South Royal Timber-Stone Bridge
  addTileRect(lavaBridges, 34, 49, 39, 51); // West Obsidian-Basalt Bridge
  addTileRect(plasmaBridges, 61, 49, 66, 51); // East Chrome Skywalk

  addTileRect(lavaBridges, 39, 39, 41, 41);
  addTileRect(plasmaBridges, 59, 39, 61, 41);
  addTileRect(gardenBridges, 39, 59, 41, 61);
  addTileRect(gardenBridges, 59, 59, 61, 61);

  // Coastal strait bridges (North Data Pier & South Royal Drawbridge)
  addTileRect(stoneBridges, 48, 21, 52, 24);
  addTileRect(stoneBridges, 48, 73, 52, 76);

  // 2. Mount Infinity Volcanic Caldera Plateau (NW — open highland + western coastal lava-fall into sea)
  lavaTiles.add(tileKey(9, 26));
  lavaTiles.add(tileKey(8, 26));
  lavaTiles.add(tileKey(7, 26));
  lavaTiles.add(tileKey(8, 27));
  lavaWaterfalls.add(tileKey(6, 26));
  lavaWaterfalls.add(tileKey(7, 27));

  // 3. Zephyr Highlands Sunlit Wind Meadows (NE — open breezy alpine plateau, zero steel trenches)

  // 4. Freezeland Aurora Polar Snowfield (SW — open snowfield + reflective SE frozen pond clear of East Spire)
  addTileRect(frozenLakeTiles, 36, 77, 37, 77);
  addTileRect(frozenLakeTiles, 35, 78, 38, 79);
  addTileRect(frozenLakeTiles, 36, 80, 37, 80);

  // 5. Native Forest & Celestia Sanctuary (SE — dry ceremonial sanctuary plateau, zero inland water clutter)

  return {
    mirrorLakeTiles,
    lavaTiles,
    lavaBridges,
    lavaWaterfalls,
    plasmaMoatTiles,
    plasmaBridges,
    frozenLakeTiles,
    frozenDockTiles,
    frostWaterfalls,
    lotusRiverTiles,
    forestWaterfalls,
    gardenBridges,
    stoneBridges,
  };
}

export const DIGI_HYDROLOGY: DigiBiomeHydrology = buildHydrology();

export const DIGI_CLIFF_STAIRS: ReadonlyArray<{ x0: number; y0: number; x1: number; y1: number; dir: 'N' | 'W' | 'E' }> = [
  { x0: 20, y0: 37, x1: 23, y1: 37, dir: 'N' },
  { x0: 76, y0: 36, x1: 79, y1: 36, dir: 'N' },
  { x0: 21, y0: 84, x1: 24, y1: 84, dir: 'N' },
  { x0: 73, y0: 82, x1: 77, y1: 82, dir: 'N' },
];

export const DIGI_MONUMENTS: readonly DigiMonumentSpec[] = [
  // ── 1. File City Sanctuary Heart (50,50 neighborhood + Mirror Lake gardens, 100% dry zero-clipping symmetry) ─────
  { id: 'city_training_ring', kind: 'training_ring', x: 56, y: 43, w: 3, h: 3 },
  { id: 'city_farm_plot', kind: 'digi_farm_plot', x: 42, y: 43, w: 3, h: 3 },
  { id: 'city_pylon_nw', kind: 'plaza_pylon', x: 46, y: 45, w: 1, h: 1, accent: '#f97316' },
  { id: 'city_pylon_ne', kind: 'plaza_pylon', x: 54, y: 45, w: 1, h: 1, accent: '#14b8a6' },
  { id: 'city_pylon_sw', kind: 'plaza_pylon', x: 46, y: 55, w: 1, h: 1, accent: '#38bdf8' },
  { id: 'city_pylon_se', kind: 'plaza_pylon', x: 54, y: 55, w: 1, h: 1, accent: '#f472b6' },
  { id: 'city_sapling_sw', kind: 'yggdrasil_sapling', x: 43, y: 55, w: 2, h: 2 },
  { id: 'city_sapling_se', kind: 'yggdrasil_sapling', x: 56, y: 55, w: 2, h: 2 },
  { id: 'city_flower_w', kind: 'yggdrasil_lantern_planter', x: 42, y: 47, w: 2, h: 1 },
  { id: 'city_flower_e', kind: 'yggdrasil_lantern_planter', x: 57, y: 47, w: 2, h: 1 },
  { id: 'city_bench_s', kind: 'park_bench', x: 46, y: 57, w: 2, h: 1 },
  { id: 'city_bench_se', kind: 'park_bench', x: 53, y: 57, w: 2, h: 1 },
  { id: 'city_lily_sw', kind: 'sanctuary_lotus_pool', x: 42, y: 52, w: 2, h: 2 },
  { id: 'city_lily_se', kind: 'sanctuary_lotus_pool', x: 57, y: 52, w: 2, h: 2 },
  { id: 'city_healing_fountain', kind: 'sanctuary_fountain', x: 45, y: 52, w: 2, h: 2 },
  { id: 'city_quest_board', kind: 'quest_waystone_board', x: 54, y: 52, w: 2, h: 2 },

  // ── 2. Mount Infinity Volcanic Sanctuary (NW — framed around Obsidian Dragon Citadel) ──
  { id: 'flame_obsidian_forge', kind: 'obsidian_forge', x: 11, y: 36, w: 4, h: 3 },
  { id: 'flame_caldera_pool', kind: 'magma_caldera_pool', x: 30, y: 13, w: 4, h: 3 },
  { id: 'flame_dragon_skull', kind: 'dragon_skull_altar', x: 14, y: 13, w: 3, h: 2 },
  { id: 'flame_trial_crucible', kind: 'flame_trial_crucible', x: 16, y: 41, w: 3, h: 2 },
  { id: 'flame_fang_e', kind: 'dragon_fang_arch', x: 33, y: 20, w: 2, h: 2 },
  { id: 'flame_fang_w', kind: 'dragon_fang_arch', x: 10, y: 23, w: 2, h: 2 },
  { id: 'flame_obelisk_w', kind: 'obsidian_obelisk', x: 15, y: 35, w: 2, h: 2 },
  { id: 'flame_obelisk_e', kind: 'obsidian_obelisk', x: 27, y: 35, w: 2, h: 2 },
  { id: 'flame_brazier_nw', kind: 'magma_brazier', x: 17, y: 35, w: 1, h: 1 },
  { id: 'flame_brazier_ne', kind: 'magma_brazier', x: 26, y: 35, w: 1, h: 1 },
  { id: 'flame_brazier_sw', kind: 'magma_brazier', x: 17, y: 38, w: 1, h: 1 },
  { id: 'flame_brazier_se', kind: 'magma_brazier', x: 26, y: 38, w: 1, h: 1 },
  { id: 'flame_crag_1', kind: 'basalt_crag', x: 12, y: 15, w: 2, h: 2 },
  { id: 'flame_crag_2', kind: 'basalt_crag', x: 36, y: 21, w: 2, h: 2 },
  { id: 'flame_crag_3', kind: 'basalt_crag', x: 32, y: 42, w: 2, h: 2 },
  { id: 'flame_crag_4', kind: 'basalt_crag', x: 15, y: 39, w: 2, h: 2 },
  { id: 'flame_crag_5', kind: 'basalt_crag', x: 10, y: 29, w: 2, h: 2 },
  { id: 'flame_crag_6', kind: 'basalt_crag', x: 34, y: 16, w: 2, h: 2 },
  { id: 'flame_tree_1', kind: 'ember_deadwood', x: 12, y: 13, w: 2, h: 2 },
  { id: 'flame_tree_2', kind: 'ember_deadwood', x: 28, y: 13, w: 2, h: 2 },
  { id: 'flame_tree_3', kind: 'ember_deadwood', x: 35, y: 18, w: 2, h: 2 },
  { id: 'flame_tree_4', kind: 'ember_deadwood', x: 8, y: 22, w: 2, h: 2 },
  { id: 'flame_tree_5', kind: 'ember_deadwood', x: 13, y: 40, w: 2, h: 2 },
  { id: 'flame_tree_6', kind: 'ember_deadwood', x: 20, y: 44, w: 2, h: 2 },
  { id: 'flame_vent_1', kind: 'lava_vent', x: 12, y: 19, w: 1, h: 1 },
  { id: 'flame_vent_2', kind: 'lava_vent', x: 32, y: 21, w: 1, h: 1 },
  { id: 'flame_vent_3', kind: 'lava_vent', x: 10, y: 32, w: 1, h: 1 },
  { id: 'flame_vent_4', kind: 'lava_vent', x: 28, y: 43, w: 1, h: 1 },
  { id: 'flame_vent_5', kind: 'lava_vent', x: 9, y: 25, w: 1, h: 1 },
  { id: 'flame_chain_w1', kind: 'iron_chain_pillar', x: 19, y: 38, w: 1, h: 1 },
  { id: 'flame_chain_e1', kind: 'iron_chain_pillar', x: 24, y: 38, w: 1, h: 1 },
  { id: 'flame_chain_w2', kind: 'iron_chain_pillar', x: 19, y: 40, w: 1, h: 1 },
  { id: 'flame_chain_e2', kind: 'iron_chain_pillar', x: 24, y: 40, w: 1, h: 1 },

  // ── 3. Zephyr Highlands Wind Sanctuary (NE — framed around Skywind Aether Citadel) ──
  { id: 'zephyr_windmill_e', kind: 'zephyr_windmill', x: 88, y: 32, w: 4, h: 4 },
  { id: 'zephyr_windmill_nw', kind: 'zephyr_windmill', x: 65, y: 15, w: 4, h: 4 },
  { id: 'zephyr_observatory', kind: 'sky_observatory', x: 86, y: 15, w: 4, h: 3 },
  { id: 'zephyr_pavilion_ne', kind: 'wind_chime_pavilion', x: 88, y: 19, w: 3, h: 3 },
  { id: 'zephyr_harp_arch', kind: 'aeolian_harp_arch', x: 65, y: 20, w: 3, h: 2 },
  { id: 'zephyr_wind_compass', kind: 'wind_compass_pad', x: 76, y: 38, w: 3, h: 2 },
  { id: 'zephyr_picnic_terrace', kind: 'wind_picnic_terrace', x: 89, y: 36, w: 3, h: 2 },
  { id: 'zephyr_wind_fountain', kind: 'wind_fountain', x: 85, y: 37, w: 3, h: 3 },
  { id: 'zephyr_obelisk_w', kind: 'zephyr_obelisk', x: 71, y: 34, w: 2, h: 2 },
  { id: 'zephyr_obelisk_e', kind: 'zephyr_obelisk', x: 83, y: 34, w: 2, h: 2 },
  { id: 'zephyr_brazier_nw', kind: 'wind_brazier', x: 73, y: 34, w: 1, h: 1 },
  { id: 'zephyr_brazier_ne', kind: 'wind_brazier', x: 82, y: 34, w: 1, h: 1 },
  { id: 'zephyr_brazier_sw', kind: 'wind_brazier', x: 73, y: 37, w: 1, h: 1 },
  { id: 'zephyr_brazier_se', kind: 'wind_brazier', x: 82, y: 37, w: 1, h: 1 },
  { id: 'zephyr_cypress_1', kind: 'breeze_cypress', x: 70, y: 13, w: 2, h: 2 },
  { id: 'zephyr_cypress_2', kind: 'breeze_cypress', x: 82, y: 13, w: 2, h: 2 },
  { id: 'zephyr_cypress_3', kind: 'breeze_cypress', x: 89, y: 24, w: 2, h: 2 },
  { id: 'zephyr_cypress_4', kind: 'breeze_cypress', x: 88, y: 29, w: 2, h: 2 },
  { id: 'zephyr_cypress_5', kind: 'breeze_cypress', x: 68, y: 36, w: 2, h: 2 },
  { id: 'zephyr_cypress_6', kind: 'breeze_cypress', x: 70, y: 39, w: 2, h: 2 },
  { id: 'zephyr_cypress_7', kind: 'breeze_cypress', x: 64, y: 30, w: 2, h: 2 },
  { id: 'zephyr_cypress_8', kind: 'breeze_cypress', x: 62, y: 16, w: 2, h: 2 },
  { id: 'zephyr_cypress_9', kind: 'breeze_cypress', x: 84, y: 12, w: 2, h: 2 },
  { id: 'zephyr_cypress_10', kind: 'breeze_cypress', x: 90, y: 22, w: 2, h: 2 },
  { id: 'zephyr_banner_e1', kind: 'sky_banner_pole', x: 88, y: 47, w: 1, h: 1 },
  { id: 'zephyr_banner_e2', kind: 'sky_banner_pole', x: 88, y: 53, w: 1, h: 1 },
  { id: 'zephyr_banner_n1', kind: 'sky_banner_pole', x: 69, y: 23, w: 1, h: 1 },
  { id: 'zephyr_banner_n2', kind: 'sky_banner_pole', x: 86, y: 23, w: 1, h: 1 },
  { id: 'zephyr_banner_w1', kind: 'sky_banner_pole', x: 68, y: 32, w: 1, h: 1 },
  { id: 'zephyr_banner_w2', kind: 'sky_banner_pole', x: 68, y: 28, w: 1, h: 1 },
  { id: 'zephyr_banner_s1', kind: 'sky_banner_pole', x: 74, y: 38, w: 1, h: 1 },
  { id: 'zephyr_banner_s2', kind: 'sky_banner_pole', x: 80, y: 38, w: 1, h: 1 },
  { id: 'zephyr_banner_d1', kind: 'sky_banner_pole', x: 88, y: 25, w: 1, h: 1 },
  { id: 'zephyr_banner_d2', kind: 'sky_banner_pole', x: 90, y: 29, w: 1, h: 1 },

  // ── 4. Freezeland Aurora Sanctuary (SW — framed around Colossal Frostspire Citadel) ──
  { id: 'cryo_lighthouse', kind: 'aurora_lighthouse', x: 34, y: 63, w: 4, h: 4 },
  { id: 'cryo_frost_cabin', kind: 'frost_cabin', x: 35, y: 81, w: 4, h: 3 },
  { id: 'cryo_crystal_grotto', kind: 'crystal_grotto', x: 10, y: 62, w: 4, h: 3 },
  { id: 'cryo_hotspring', kind: 'glacial_hotspring', x: 15, y: 58, w: 4, h: 3 },
  { id: 'cryo_igloo', kind: 'polar_igloo', x: 30, y: 60, w: 3, h: 2 },
  { id: 'cryo_aurora_sundial', kind: 'aurora_sundial', x: 22, y: 86, w: 3, h: 2 },
  { id: 'cryo_obelisk_w', kind: 'ice_obelisk', x: 15, y: 82, w: 2, h: 2 },
  { id: 'cryo_obelisk_e', kind: 'ice_obelisk', x: 28, y: 82, w: 2, h: 2 },
  { id: 'cryo_brazier_nw', kind: 'frost_brazier', x: 18, y: 82, w: 1, h: 1 },
  { id: 'cryo_brazier_ne', kind: 'frost_brazier', x: 27, y: 82, w: 1, h: 1 },
  { id: 'cryo_brazier_sw', kind: 'frost_brazier', x: 18, y: 85, w: 1, h: 1 },
  { id: 'cryo_brazier_se', kind: 'frost_brazier', x: 27, y: 85, w: 1, h: 1 },
  { id: 'cryo_lamp_1', kind: 'warm_frost_lantern', x: 38, y: 63, w: 1, h: 1 },
  { id: 'cryo_lamp_2', kind: 'warm_frost_lantern', x: 33, y: 68, w: 1, h: 1 },
  { id: 'cryo_lamp_3', kind: 'warm_frost_lantern', x: 32, y: 74, w: 1, h: 1 },
  { id: 'cryo_lamp_4', kind: 'warm_frost_lantern', x: 32, y: 79, w: 1, h: 1 },
  { id: 'cryo_lamp_5', kind: 'warm_frost_lantern', x: 28, y: 85, w: 1, h: 1 },
  { id: 'cryo_lamp_6', kind: 'warm_frost_lantern', x: 17, y: 85, w: 1, h: 1 },
  { id: 'cryo_lamp_7', kind: 'warm_frost_lantern', x: 39, y: 77, w: 1, h: 1 },
  { id: 'cryo_lamp_8', kind: 'warm_frost_lantern', x: 15, y: 62, w: 1, h: 1 },
  { id: 'cryo_lamp_9', kind: 'warm_frost_lantern', x: 29, y: 62, w: 1, h: 1 },
  { id: 'cryo_lamp_10', kind: 'warm_frost_lantern', x: 20, y: 86, w: 1, h: 1 },
  { id: 'cryo_lamp_11', kind: 'warm_frost_lantern', x: 26, y: 86, w: 1, h: 1 },
  { id: 'cryo_campfire', kind: 'campfire_nook', x: 34, y: 84, w: 1, h: 1 },
  { id: 'cryo_snowman_1', kind: 'frost_snowman', x: 31, y: 85, w: 1, h: 1 },
  { id: 'cryo_snowman_2', kind: 'frost_snowman', x: 39, y: 76, w: 1, h: 1 },
  { id: 'cryo_pond_bench', kind: 'park_bench', x: 37, y: 76, w: 2, h: 1 },
  { id: 'cryo_pine_1', kind: 'snow_pine', x: 12, y: 58, w: 2, h: 2 },
  { id: 'cryo_pine_2', kind: 'snow_pine', x: 28, y: 59, w: 2, h: 2 },
  { id: 'cryo_pine_3', kind: 'snow_pine', x: 11, y: 71, w: 2, h: 2 },
  { id: 'cryo_pine_4', kind: 'snow_pine', x: 13, y: 85, w: 2, h: 2 },
  { id: 'cryo_pine_5', kind: 'snow_pine', x: 36, y: 84, w: 2, h: 2 },
  { id: 'cryo_pine_6', kind: 'snow_pine', x: 36, y: 73, w: 2, h: 2 },
  { id: 'cryo_pine_7', kind: 'snow_pine', x: 34, y: 59, w: 2, h: 2 },
  { id: 'cryo_pine_w1', kind: 'snow_pine', x: 8, y: 66, w: 2, h: 2 },
  { id: 'cryo_pine_w2', kind: 'snow_pine', x: 10, y: 67, w: 2, h: 2 },
  { id: 'cryo_pine_w3', kind: 'snow_pine', x: 8, y: 69, w: 2, h: 2 },
  { id: 'cryo_pine_s1', kind: 'snow_pine', x: 15, y: 86, w: 2, h: 2 },
  { id: 'cryo_pine_s2', kind: 'snow_pine', x: 20, y: 58, w: 2, h: 2 },
  { id: 'cryo_pine_s3', kind: 'snow_pine', x: 19, y: 87, w: 2, h: 2 },
  { id: 'cryo_pine_s4', kind: 'snow_pine', x: 32, y: 57, w: 2, h: 2 },
  { id: 'cryo_pine_s5', kind: 'snow_pine', x: 30, y: 86, w: 2, h: 2 },
  { id: 'cryo_boulder_1', kind: 'frozen_boulder', x: 13, y: 71, w: 1, h: 1 },
  { id: 'cryo_boulder_2', kind: 'frozen_boulder', x: 31, y: 72, w: 1, h: 1 },
  { id: 'cryo_iceberg_1', kind: 'iceberg_cluster', x: 10, y: 82, w: 2, h: 2 },
  { id: 'cryo_iceberg_2', kind: 'iceberg_cluster', x: 36, y: 69, w: 2, h: 2 },

  // ── 5. Native Forest & Celestia Sanctuary (SE — framed around Colossal Celestia Citadel) ──
  { id: 'holy_spirit_bell', kind: 'spirit_bell_belfry', x: 60, y: 78, w: 2, h: 2 },
  { id: 'holy_egg_nursery', kind: 'digi_egg_cradle', x: 85, y: 62, w: 4, h: 3 },
  { id: 'holy_onsen', kind: 'sakura_onsen', x: 81, y: 61, w: 4, h: 3 },
  { id: 'holy_bamboo_e', kind: 'bamboo_clump', x: 89, y: 69, w: 2, h: 2 },
  { id: 'holy_conch_shrine', kind: 'coral_shell_shrine', x: 81, y: 83, w: 4, h: 3 },
  { id: 'holy_koi_pond', kind: 'koi_pond', x: 63, y: 84, w: 3, h: 2 },
  { id: 'holy_zen_garden', kind: 'zen_rock_garden', x: 73, y: 86, w: 3, h: 2 },
  { id: 'holy_obelisk_w', kind: 'ancient_obelisk', x: 67, y: 81, w: 2, h: 2 },
  { id: 'holy_obelisk_e', kind: 'ancient_obelisk', x: 82, y: 81, w: 2, h: 2 },
  { id: 'holy_col_sw', kind: 'stone_lantern', x: 71, y: 81, w: 1, h: 1 },
  { id: 'holy_col_se', kind: 'stone_lantern', x: 80, y: 81, w: 1, h: 1 },
  { id: 'holy_lantern_sw', kind: 'stone_lantern', x: 71, y: 84, w: 1, h: 1 },
  { id: 'holy_lantern_se', kind: 'stone_lantern', x: 80, y: 84, w: 1, h: 1 },
  { id: 'holy_lantern_e1', kind: 'stone_lantern', x: 86, y: 67, w: 1, h: 1 },
  { id: 'holy_lantern_e2', kind: 'stone_lantern', x: 86, y: 74, w: 1, h: 1 },
  { id: 'holy_lantern_e3', kind: 'stone_lantern', x: 86, y: 79, w: 1, h: 1 },
  { id: 'holy_toro_1', kind: 'stone_lantern', x: 66, y: 68, w: 1, h: 1 },
  { id: 'holy_toro_2', kind: 'stone_lantern', x: 62, y: 73, w: 1, h: 1 },
  { id: 'holy_toro_3', kind: 'stone_lantern', x: 66, y: 75, w: 1, h: 1 },
  { id: 'holy_toro_4', kind: 'stone_lantern', x: 66, y: 79, w: 1, h: 1 },
  { id: 'holy_toro_5', kind: 'stone_lantern', x: 70, y: 65, w: 1, h: 1 },
  { id: 'holy_toro_6', kind: 'stone_lantern', x: 80, y: 65, w: 1, h: 1 },
  { id: 'holy_torii', kind: 'torii_arch', x: 63, y: 65, w: 2, h: 2 },
  { id: 'holy_torii_n', kind: 'torii_arch', x: 68, y: 62, w: 2, h: 2 },
  { id: 'holy_chozuya', kind: 'chozuya_basin', x: 66, y: 62, w: 2, h: 2 },
  { id: 'holy_ema_board', kind: 'ema_board', x: 60, y: 74, w: 2, h: 1 },
  { id: 'holy_bamboo_w', kind: 'bamboo_clump', x: 60, y: 70, w: 2, h: 2 },
  { id: 'holy_boulder_1', kind: 'mossy_boulder', x: 67, y: 60, w: 1, h: 1 },
  { id: 'holy_boulder_2', kind: 'mossy_boulder', x: 90, y: 75, w: 1, h: 1 },
  { id: 'holy_bench_s', kind: 'park_bench', x: 68, y: 86, w: 2, h: 1 },
  { id: 'holy_bench_e', kind: 'park_bench', x: 88, y: 75, w: 2, h: 1 },
  { id: 'holy_oak_1', kind: 'honeycomb_oak', x: 63, y: 60, w: 2, h: 2 },
  { id: 'holy_oak_2', kind: 'honeycomb_oak', x: 70, y: 58, w: 2, h: 2 },
  { id: 'holy_oak_3', kind: 'honeycomb_oak', x: 82, y: 58, w: 2, h: 2 },
  { id: 'holy_oak_4', kind: 'honeycomb_oak', x: 59, y: 72, w: 2, h: 2 },
  { id: 'holy_oak_5', kind: 'honeycomb_oak', x: 61, y: 82, w: 2, h: 2 },
  { id: 'holy_oak_6', kind: 'honeycomb_oak', x: 70, y: 88, w: 2, h: 2 },
  { id: 'holy_sakura_1', kind: 'honeycomb_sakura', x: 90, y: 71, w: 2, h: 2 },
  { id: 'holy_sakura_2', kind: 'honeycomb_sakura', x: 90, y: 77, w: 2, h: 2 },
  { id: 'holy_sakura_3', kind: 'honeycomb_sakura', x: 78, y: 88, w: 2, h: 2 },
  { id: 'holy_palm_1', kind: 'tropical_palm', x: 88, y: 80, w: 2, h: 2 },
  { id: 'holy_palm_2', kind: 'tropical_palm', x: 88, y: 86, w: 2, h: 2 },
  { id: 'holy_palm_3', kind: 'tropical_palm', x: 84, y: 87, w: 2, h: 2 },

  // ── 6. Cardinal Causeways, Bridges & Biome Crossroads ──
  // North Data Pier beacons (north of Yggdrasil canopy y <= 15)
  { id: 'pier_beacon_nw', kind: 'data_pier_beacon', x: 46, y: 5, w: 1, h: 1 },
  { id: 'pier_beacon_ne', kind: 'data_pier_beacon', x: 54, y: 5, w: 1, h: 1 },
  { id: 'pier_beacon_sw', kind: 'data_pier_beacon', x: 46, y: 8, w: 1, h: 1 },
  { id: 'pier_beacon_se', kind: 'data_pier_beacon', x: 54, y: 8, w: 1, h: 1 },
  { id: 'pier_beacon_m1w', kind: 'data_pier_beacon', x: 47, y: 11, w: 1, h: 1 },
  { id: 'pier_beacon_m1e', kind: 'data_pier_beacon', x: 53, y: 11, w: 1, h: 1 },
  { id: 'pier_beacon_m2w', kind: 'data_pier_beacon', x: 47, y: 15, w: 1, h: 1 },
  { id: 'pier_beacon_m2e', kind: 'data_pier_beacon', x: 53, y: 15, w: 1, h: 1 },

  // South Royal Causeway ceremonial colonnade, South Drawbridge & Kingdom Gate towers
  { id: 'causeway_pillar_n1w', kind: 'royal_causeway_pillar', x: 47, y: 65, w: 1, h: 1 },
  { id: 'causeway_pillar_n1e', kind: 'royal_causeway_pillar', x: 53, y: 65, w: 1, h: 1 },
  { id: 'causeway_pillar_n2w', kind: 'royal_causeway_pillar', x: 47, y: 69, w: 1, h: 1 },
  { id: 'causeway_pillar_n2e', kind: 'royal_causeway_pillar', x: 53, y: 69, w: 1, h: 1 },
  { id: 'causeway_bridge_nw', kind: 'royal_crest_arch_post', x: 47, y: 72, w: 1, h: 1 },
  { id: 'causeway_bridge_ne', kind: 'royal_crest_arch_post', x: 53, y: 72, w: 1, h: 1 },
  { id: 'causeway_bridge_sw', kind: 'royal_crest_arch_post', x: 47, y: 77, w: 1, h: 1 },
  { id: 'causeway_bridge_se', kind: 'royal_crest_arch_post', x: 53, y: 77, w: 1, h: 1 },
  { id: 'causeway_pillar_s1w', kind: 'royal_causeway_pillar', x: 47, y: 81, w: 1, h: 1 },
  { id: 'causeway_pillar_s1e', kind: 'royal_causeway_pillar', x: 53, y: 81, w: 1, h: 1 },
  { id: 'causeway_pillar_s2w', kind: 'royal_causeway_pillar', x: 47, y: 85, w: 1, h: 1 },
  { id: 'causeway_pillar_s2e', kind: 'royal_causeway_pillar', x: 53, y: 85, w: 1, h: 1 },
  { id: 'causeway_pillar_s3w', kind: 'royal_causeway_pillar', x: 47, y: 89, w: 1, h: 1 },
  { id: 'causeway_pillar_s3e', kind: 'royal_causeway_pillar', x: 53, y: 89, w: 1, h: 1 },
  { id: 'causeway_gate_sw', kind: 'royal_crest_arch_post', x: 46, y: 92, w: 1, h: 1 },
  { id: 'causeway_gate_se', kind: 'royal_crest_arch_post', x: 54, y: 92, w: 1, h: 1 },

  // West Obsidian Pass & NW/SW Biome Turnoff Gateposts
  { id: 'west_pass_brazier_n', kind: 'magma_brazier', x: 9, y: 47, w: 1, h: 1 },
  { id: 'west_pass_brazier_s', kind: 'magma_brazier', x: 9, y: 53, w: 1, h: 1 },
  { id: 'west_pass_chain_w1', kind: 'iron_chain_pillar', x: 14, y: 47, w: 1, h: 1 },
  { id: 'west_pass_chain_w2', kind: 'iron_chain_pillar', x: 14, y: 53, w: 1, h: 1 },
  { id: 'west_pass_obsidian_gate_w', kind: 'magma_brazier', x: 20, y: 47, w: 1, h: 1 },
  { id: 'west_pass_obsidian_gate_e', kind: 'magma_brazier', x: 26, y: 47, w: 1, h: 1 },
  { id: 'west_pass_frost_gate_w', kind: 'frost_brazier', x: 21, y: 53, w: 1, h: 1 },
  { id: 'west_pass_frost_gate_e', kind: 'frost_brazier', x: 27, y: 53, w: 1, h: 1 },
  { id: 'west_pass_chain_e1', kind: 'iron_chain_pillar', x: 31, y: 47, w: 1, h: 1 },
  { id: 'west_pass_chain_e2', kind: 'iron_chain_pillar', x: 31, y: 53, w: 1, h: 1 },

  // East Aether Pass & NE/SE Biome Turnoff Gateposts (preserves zephyr_banner_e1/e2 at 88,47 & 88,53)
  { id: 'east_pass_banner_w1', kind: 'sky_banner_pole', x: 68, y: 47, w: 1, h: 1 },
  { id: 'east_pass_banner_w2', kind: 'sky_banner_pole', x: 68, y: 53, w: 1, h: 1 },
  { id: 'east_pass_skywind_gate_w', kind: 'wind_brazier', x: 73, y: 47, w: 1, h: 1 },
  { id: 'east_pass_skywind_gate_e', kind: 'wind_brazier', x: 79, y: 47, w: 1, h: 1 },
  { id: 'east_pass_celestia_gate_w', kind: 'stone_lantern', x: 73, y: 53, w: 1, h: 1 },
  { id: 'east_pass_celestia_gate_e', kind: 'stone_lantern', x: 79, y: 53, w: 1, h: 1 },
  { id: 'east_pass_banner_e1', kind: 'sky_banner_pole', x: 83, y: 47, w: 1, h: 1 },
  { id: 'east_pass_banner_e2', kind: 'sky_banner_pole', x: 83, y: 53, w: 1, h: 1 },
  // South Royal Causeway scenic rest benches, overlook courts & 4 corner stepping-stone shorehead beacons
  { id: 'causeway_bench_w', kind: 'park_bench', x: 47, y: 79, w: 1, h: 1 },
  { id: 'causeway_bench_e', kind: 'park_bench', x: 53, y: 79, w: 1, h: 1 },
  { id: 'causeway_guardian_gate_w', kind: 'royal_guardian_statue', x: 46, y: 94, w: 1, h: 1 },
  { id: 'causeway_guardian_gate_e', kind: 'royal_guardian_statue', x: 54, y: 94, w: 1, h: 1 },
  { id: 'causeway_guardian_court_w', kind: 'royal_guardian_statue', x: 45, y: 85, w: 1, h: 1 },
  { id: 'causeway_guardian_court_e', kind: 'royal_guardian_statue', x: 55, y: 85, w: 1, h: 1 },
  { id: 'causeway_overlook_planter_w', kind: 'flower_planter', x: 45, y: 67, w: 1, h: 1 },
  { id: 'causeway_overlook_planter_e', kind: 'flower_planter', x: 55, y: 67, w: 1, h: 1 },
  { id: 'pier_planter_n1w', kind: 'flower_planter', x: 47, y: 9, w: 1, h: 1 },
  { id: 'pier_planter_n1e', kind: 'flower_planter', x: 53, y: 9, w: 1, h: 1 },
  { id: 'pier_planter_s1w', kind: 'flower_planter', x: 47, y: 13, w: 1, h: 1 },
  { id: 'pier_planter_s1e', kind: 'flower_planter', x: 53, y: 13, w: 1, h: 1 },
  { id: 'islet_marker_nw', kind: 'magma_brazier', x: 11, y: 15, w: 1, h: 1 },
  { id: 'islet_marker_ne', kind: 'wind_brazier', x: 86, y: 14, w: 1, h: 1 },
  { id: 'islet_marker_sw', kind: 'warm_frost_lantern', x: 11, y: 84, w: 1, h: 1 },
  { id: 'islet_marker_se', kind: 'stone_lantern', x: 85, y: 85, w: 1, h: 1 },
];

function smoothCoastNoise(x: number, y: number): number {
  return (
    Math.sin(x * 0.24 + y * 0.17) * 0.08 +
    Math.cos(x * 0.15 - y * 0.29) * 0.06 +
    Math.sin((x + y) * 0.38) * 0.035
  );
}

/**
 * Computes whether tile (x, y) belongs to the organic File Island Digital Continent
 * plus its biome region, elevation tier, curved beach coves, and walkway metadata.
 */
export function classifyDigiLandAt(x: number, y: number): DigiTerrainClassification | null {
  const n = smoothCoastNoise(x, y);

  const onNorthPierTerrace =
    x >= DIGI_RETURN_GATE.terraceXMin &&
    x <= DIGI_RETURN_GATE.terraceXMax &&
    y >= DIGI_RETURN_GATE.terraceYMin &&
    y <= DIGI_RETURN_GATE.terraceYMax;
  const onSouthGateTerrace =
    x >= DIGI_KINGDOM_GATE.terraceXMin &&
    x <= DIGI_KINGDOM_GATE.terraceXMax &&
    y >= DIGI_KINGDOM_GATE.terraceYMin &&
    y <= DIGI_KINGDOM_GATE.terraceYMax;
  const onWestDarkTerrace =
    x >= DIGI_DARK_CASTLE_GATE.terraceXMin &&
    x <= DIGI_DARK_CASTLE_GATE.terraceXMax &&
    y >= DIGI_DARK_CASTLE_GATE.terraceYMin &&
    y <= DIGI_DARK_CASTLE_GATE.terraceYMax;
  const onEastSkyTerrace =
    x >= DIGI_SKY_CASTLE_GATE.terraceXMin &&
    x <= DIGI_SKY_CASTLE_GATE.terraceXMax &&
    y >= DIGI_SKY_CASTLE_GATE.terraceYMin &&
    y <= DIGI_SKY_CASTLE_GATE.terraceYMax;

  const onNorthPierSpan = x >= 47 && x <= 53 && y >= 7 && y <= 39;
  const onSouthCausewaySpan = x >= 47 && x <= 53 && y >= 61 && y <= 92;
  const onNorthPierBalcony = Math.hypot((x - 50) / 5.2, (y - 11) / 2.6) <= 1.0;
  const onSouthOverlookNorth = Math.hypot((x - 50) / 5.4, (y - 67) / 2.8) <= 1.0;
  const onSouthTriumphalCourt = Math.hypot((x - 50) / 5.6, (y - 85) / 3.2) <= 1.0;
  const onWestObsidianPass = y >= 47 && y <= 53 && x >= 8 && x <= 40;
  const onEastAetherPass = y >= 47 && y <= 53 && x >= 60 && x <= 91;

  const onUpperCrossRoad = y >= 22 && y <= 26 && x >= 35 && x <= 65;
  const onLowerCrossRoad = y >= 73 && y <= 77 && x >= 35 && x <= 65;
  const onWestLateralRoad = x >= 22 && x <= 26 && y >= 37 && y <= 63;
  const onEastLateralRoad = x >= 74 && x <= 78 && y >= 37 && y <= 63;

  const onNwDiag = Math.abs(x - y) <= 2 && x >= 34 && x <= 43;
  const onSeDiag = Math.abs(x - y) <= 2 && x >= 57 && x <= 66;
  const onNeDiag = Math.abs(x + y - 100) <= 2 && x >= 57 && x <= 66;
  const onSwDiag = Math.abs(x + y - 100) <= 2 && x >= 34 && x <= 43;

  const dCenter = Math.hypot((x - 50) / 16.5, (y - 50) / 14.5) + n * 0.55;
  const dNw = Math.hypot((x - 24) / 18.2, (y - 26.5) / 16.5) + n;
  const dNe = Math.hypot((x - 76) / 18.2, (y - 26.5) / 16.5) + n;
  const dSw = Math.hypot((x - 23.0) / 19.5, (y - 71.5) / 18.2) + n;
  const dSe = Math.hypot((x - 76) / 18.4, (y - 73.5) / 16.8) + n;

  const swFjordCut = Math.hypot((x - 9.5) / 4.2, (y - 76.5) / 4.8) < 1.0;
  const seBayCut = Math.hypot((x - 91.5) / 4.8, (y - 83.5) / 4.4) < 1.0;
  const nwBayCut = Math.hypot((x - 7.5) / 3.2, (y - 18.0) / 3.4) < 1.0;
  const neDockCut = x >= 88 && y >= 11 && y <= 14;

  const isNorthBayStrait = x >= 47 && x <= 53 && y >= 21 && y <= 24;
  const isSouthBayStrait = x >= 47 && x <= 53 && y >= 73 && y <= 76;
  const onNeSkyDock = x >= 91 && x <= 94 && y >= 26 && y <= 28;
  const onSeBeachPier = x >= 86 && x <= 90 && y >= 83 && y <= 84;
  const isForcedPass =
    onNorthPierTerrace ||
    onSouthGateTerrace ||
    onWestDarkTerrace ||
    onEastSkyTerrace ||
    onNorthPierSpan ||
    onSouthCausewaySpan ||
    onNorthPierBalcony ||
    onSouthOverlookNorth ||
    onSouthTriumphalCourt ||
    onWestObsidianPass ||
    onEastAetherPass ||
    onUpperCrossRoad ||
    onLowerCrossRoad ||
    onWestLateralRoad ||
    onEastLateralRoad ||
    onNwDiag ||
    onNeDiag ||
    onSwDiag ||
    onSeDiag ||
    onNeSkyDock ||
    onSeBeachPier;

  const inNaturalLobe =
    dCenter <= 1.0 ||
    (dNw <= 1.0 && !nwBayCut) ||
    (dNe <= 1.0 && !neDockCut) ||
    (dSw <= 1.0 && !swFjordCut) ||
    (dSe <= 1.0 && !seBayCut);

  if (!inNaturalLobe && !isForcedPass) {
    return null;
  }

  let region: DigiRegionId = 'city';
  if (onNorthPierTerrace || onNorthPierBalcony || (onNorthPierSpan && y < 38 && !onUpperCrossRoad)) {
    region = 'pier';
  } else if (
    onSouthGateTerrace ||
    onSouthOverlookNorth ||
    onSouthTriumphalCourt ||
    (onSouthCausewaySpan && y > 62 && !onLowerCrossRoad)
  ) {
    region = 'causeway';
  } else if (onWestDarkTerrace) {
    region = 'flame';
  } else if (onEastSkyTerrace) {
    region = 'cyber';
  } else if (dCenter <= 0.94 && !onWestObsidianPass && !onEastAetherPass) {
    region = 'city';
  } else if (x < 46 && y < 48) {
    region = 'flame';
  } else if (x > 54 && y < 48) {
    region = 'cyber';
  } else if (x < 46 && y >= 52) {
    region = 'aqua';
  } else if (x > 54 && y >= 52) {
    region = 'holy';
  } else if (y >= 47 && y <= 53 && x < 38) {
    region = 'flame';
  } else if (y >= 47 && y <= 53 && x > 62) {
    region = 'cyber';
  } else if (x >= 46 && x <= 54 && y < 45) {
    region = 'pier';
  } else if (x >= 46 && x <= 54 && y > 55) {
    region = 'causeway';
  } else {
    region = 'city';
  }

  // Elevation Plateaus (Level 1 open highlands)
  const elevation: 0 | 1 | 2 = 1;

  const k = tileKey(x, y);
  let bridgeKind: DigiBridgeKind | undefined;
  if (isNorthBayStrait || isSouthBayStrait || DIGI_HYDROLOGY.stoneBridges.has(k)) {
    bridgeKind = 'stone';
  } else if (DIGI_HYDROLOGY.lavaBridges.has(k)) {
    bridgeKind = 'basalt';
  } else if (DIGI_HYDROLOGY.plasmaBridges.has(k) || onNeSkyDock) {
    bridgeKind = 'steel';
  } else if (DIGI_HYDROLOGY.gardenBridges.has(k) || DIGI_HYDROLOGY.frozenDockTiles.has(k) || onSeBeachPier) {
    bridgeKind = 'timber';
  }

  // Organic curved beaches (NO ruler-straight 90° edges!)
  const beachWobble = Math.sin(x * 0.45 - y * 0.35) * 0.09;
  const seBeachCurve = Math.hypot((x - 89.5) / 12.2, (y - 87.5) / 9.2) + beachWobble <= 1.0;
  const isBeachSand = region === 'holy' && x >= 76 && y >= 78 && seBeachCurve;

  const isPlazaCobble =
    Math.hypot((x - 50) / 9.4, (y - 50) / 8.4) <= 1.0 ||
    onNorthPierTerrace ||
    onSouthGateTerrace ||
    onWestDarkTerrace ||
    onEastSkyTerrace ||
    Math.hypot((x - 50) / 2.5, (y - 11) / 1.8) <= 1.0 ||
    Math.hypot((x - 50) / 2.6, (y - 67) / 1.8) <= 1.0 ||
    Math.hypot((x - 50) / 2.8, (y - 85) / 1.9) <= 1.0 ||
    (x >= 22 && x <= 24 && y >= 48 && y <= 51) ||
    (x >= 75 && x <= 77 && y >= 48 && y <= 52) ||
    (x >= 49 && x <= 51 && y >= 5 && y <= 93) ||
    (y >= 49 && y <= 51 && x >= 7 && x <= 92);

  const isFarmPlot = x >= 42 && x <= 44 && y >= 43 && y <= 45;
  const isArenaRing = x >= 56 && x <= 58 && y >= 43 && y <= 45;

  return {
    region,
    elevation,
    bridgeKind,
    isBeachSand,
    isPlazaCobble,
    isFarmPlot,
    isArenaRing,
  };
}

/**
 * Terraced cliffs across Mount Infinity, Zephyr Highlands, Freezeland & Native Forest.
 * Uses open-back or chamfered south escarpments + asymmetric flank terraces rather
 * than hollow 4-sided fortress boxes!
 */
function buildCliffTileMap(): ReadonlyMap<string, DigiRegionId> {
  const m = new Map<string, DigiRegionId>();
  // 1-tile south-facing elevated basalt, alabaster, glacier & mossy sandstone Citadel plateaus + stairs
  for (let x = 16; x <= 19; x++) m.set(tileKey(x, 37), 'flame');
  for (let x = 24; x <= 29; x++) m.set(tileKey(x, 37), 'flame');
  for (let x = 70; x <= 75; x++) m.set(tileKey(x, 36), 'cyber');
  for (let x = 80; x <= 84; x++) m.set(tileKey(x, 36), 'cyber');
  for (let x = 16; x <= 20; x++) m.set(tileKey(x, 84), 'aqua');
  for (let x = 25; x <= 28; x++) m.set(tileKey(x, 84), 'aqua');
  for (let x = 69; x <= 72; x++) m.set(tileKey(x, 82), 'holy');
  for (let x = 78; x <= 81; x++) m.set(tileKey(x, 82), 'holy');
  return m;
}

export const DIGI_CLIFF_TILES: ReadonlyMap<string, DigiRegionId> = buildCliffTileMap();

/**
 * Generates collision, doors, signs, lamps, organic forests, winding trails & tall grass patches
 * for Sunlit File Island (/digimon) — 100x100 tiles, zero hardcoded Digimon.
 */
export function createDigiMap(_data: TownData): TownMap {
  const w = DIGI_COLS;
  const h = DIGI_ROWS;
  const ground = new Uint8Array(w * h);
  const collision = new Uint8Array(w * h);

  ground.fill(Tile.WATER);
  collision.fill(1);

  const stairSet = new Set<string>();
  for (const st of DIGI_CLIFF_STAIRS) {
    addTileRect(stairSet, st.x0, st.y0, st.x1, st.y1);
  }

  // 1. Paint organic continent land & paths
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const cls = classifyDigiLandAt(x, y);
      if (!cls) continue;
      const idx = y * w + x;
      const k = tileKey(x, y);

      if (cls.bridgeKind) {
        ground[idx] = Tile.PATH;
        collision[idx] = 0;
      } else if (stairSet.has(k)) {
        ground[idx] = Tile.CLIFF_STAIRS;
        collision[idx] = 0;
      } else if (DIGI_CLIFF_TILES.has(k)) {
        ground[idx] = Tile.CLIFF;
        collision[idx] = 1;
      } else if (cls.isPlazaCobble) {
        ground[idx] = Tile.PATH;
        collision[idx] = 0;
      } else if (cls.isBeachSand || cls.region === 'flame' || cls.region === 'aqua') {
        ground[idx] = Tile.SAND;
        collision[idx] = 0;
      } else {
        ground[idx] = Tile.GRASS;
        collision[idx] = 0;
      }
    }
  }

  // Carve curved scenic strait coves framing North & South Stone Arch Bridges (ZERO box steps!)
  const carveRoundedStraitCove = (centerY: number, rx: number, ry: number) => {
    for (let y = Math.floor(centerY - ry - 1); y <= Math.ceil(centerY + ry + 1); y++) {
      for (let x = Math.floor(50 - rx - 1); x <= Math.ceil(50 + rx + 1); x++) {
        if (x >= 48 && x <= 52) continue;
        if (Math.hypot((x - 50) / rx, (y - centerY) / ry) <= 1.0) {
          const idx = y * w + x;
          ground[idx] = Tile.WATER;
          collision[idx] = 1;
        }
      }
    }
  };
  carveRoundedStraitCove(22.5, 7.2, 2.2);
  carveRoundedStraitCove(74.5, 7.2, 2.2);

  // 2. Apply Inland Hydrology then re-open all Bridges & Stairs
  const applyKeySet = (keys: ReadonlySet<string>, tile: number, blocked: 0 | 1) => {
    for (const k of keys) {
      const [xs, ys] = k.split(',');
      const x = Number(xs);
      const y = Number(ys);
      if (x >= 0 && x < w && y >= 0 && y < h && ground[y * w + x] !== Tile.WATER) {
        ground[y * w + x] = tile;
        collision[y * w + x] = blocked;
      }
    }
  };

  applyKeySet(DIGI_HYDROLOGY.mirrorLakeTiles, Tile.WATER, 1);
  applyKeySet(DIGI_HYDROLOGY.lavaTiles, Tile.SAND, 1);
  applyKeySet(DIGI_HYDROLOGY.lavaWaterfalls, Tile.WATERFALL, 1);
  applyKeySet(DIGI_HYDROLOGY.plasmaMoatTiles, Tile.PLAZA, 1);
  applyKeySet(DIGI_HYDROLOGY.frozenLakeTiles, Tile.WATER, 1);
  applyKeySet(DIGI_HYDROLOGY.frostWaterfalls, Tile.WATERFALL, 1);
  applyKeySet(DIGI_HYDROLOGY.lotusRiverTiles, Tile.WATER, 1);
  applyKeySet(DIGI_HYDROLOGY.forestWaterfalls, Tile.WATERFALL, 1);

  // Open walkable bridge spans (`Tile.PATH`) & stairways (`Tile.CLIFF_STAIRS`)
  for (const bridgeSet of [
    DIGI_HYDROLOGY.stoneBridges,
    DIGI_HYDROLOGY.lavaBridges,
    DIGI_HYDROLOGY.plasmaBridges,
    DIGI_HYDROLOGY.gardenBridges,
    DIGI_HYDROLOGY.frozenDockTiles,
  ]) {
    for (const k of bridgeSet) {
      const [xs, ys] = k.split(',');
      const x = Number(xs);
      const y = Number(ys);
      if (x >= 0 && x < w && y >= 0 && y < h) {
        ground[y * w + x] = Tile.PATH;
        collision[y * w + x] = 0;
      }
    }
  }

  for (const st of DIGI_CLIFF_STAIRS) {
    for (let y = st.y0; y <= st.y1; y++) {
      for (let x = st.x0; x <= st.x1; x++) {
        const idx = y * w + x;
        ground[idx] = Tile.CLIFF_STAIRS;
        collision[idx] = 0;
      }
    }
  }

  // Guarantee main cardinal promenade corridors remain crystal clear
  for (let y = 7; y <= 92; y++) {
    for (let x = 49; x <= 51; x++) {
      collision[y * w + x] = 0;
    }
  }
  for (let x = 8; x <= 91; x++) {
    for (let y = 49; y <= 51; y++) {
      collision[y * w + x] = 0;
    }
  }

  // 2b. Carve Winding Natural Dirt Footpaths (`Tile.DIRT_PATH`), Tall Grass (`Tile.TALL`), Flower Groves & Forest Borders
  const canDecorateWalkableFloor = (x: number, y: number): boolean => {
    if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) return false;
    const idx = y * w + x;
    if (collision[idx] !== 0) return false;
    const g = ground[idx];
    return g !== Tile.WATER && g !== Tile.WATERFALL && g !== Tile.CLIFF && g !== Tile.CLIFF_STAIRS && g !== Tile.PATH;
  };

  const carveDirtTrail = (pts: ReadonlyArray<[number, number]>, rad: number) => {
    for (let s = 0; s < pts.length - 1; s++) {
      const [x0, y0] = pts[s];
      const [x1, y1] = pts[s + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.5));
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const cx = x0 + (x1 - x0) * t;
        const cy = y0 + (y1 - y0) * t;
        const rc = Math.ceil(rad);
        for (let dy = -rc; dy <= rc; dy++) {
          for (let dx = -rc; dx <= rc; dx++) {
            if (Math.hypot(dx, dy) <= rad) {
              const tx = Math.round(cx + dx);
              const ty = Math.round(cy + dy);
              if (!canDecorateWalkableFloor(tx, ty)) continue;
              const cls = classifyDigiLandAt(tx, ty);
              if (!cls || cls.isBeachSand || cls.isFarmPlot || cls.isArenaRing) continue;
              ground[ty * w + tx] = Tile.DIRT_PATH;
            }
          }
        }
      }
    }
  };

  // Native Forest dry ceremonial boulevards looping cleanly outside west wing -> stairs -> SE pier
  carveDirtTrail([[61, 60], [63, 66], [63, 73], [63, 79], [65, 82], [71, 83], [79, 83], [85, 83]], 1.05);
  carveDirtTrail([[65, 65], [73, 65], [82, 65], [87, 66], [87, 72], [87, 78], [85, 82]], 0.95);
  carveDirtTrail([[65, 71], [76, 72], [87, 72]], 1.0);
  carveDirtTrail([[76, 84], [82, 85]], 0.95);
  carveDirtTrail([[79, 82], [84, 82], [85, 83], [85, 84]], 0.95);
  carveDirtTrail([[76, 52], [76, 55], [73, 58], [72, 62], [72, 65]], 0.95);

  // Freezeland ceremonial glacial flagstone avenues connecting Mirror Lake bridge -> east flank -> Frostspire forecourt -> Star-Compass & SW Warp Seal
  carveDirtTrail([[39, 60], [38, 64], [34, 68], [34, 74], [34, 79], [33, 82], [30, 84], [25, 84], [16, 85], [12, 84]], 1.05);
  carveDirtTrail([[38, 64], [35, 67], [32, 74]], 0.95);
  carveDirtTrail([[33, 65], [29, 61], [23, 60], [16, 62], [13, 67]], 0.95);
  carveDirtTrail([[24, 52], [24, 55], [22, 57], [23, 60]], 0.95);
  carveDirtTrail([[32, 72], [23, 73], [14, 72], [13, 67]], 1.0);
  carveDirtTrail([[14, 72], [13, 82], [19, 84]], 1.0);
  carveDirtTrail([[23, 83], [18, 84], [12, 84]], 0.95);
  carveDirtTrail([[23, 83], [23, 86]], 1.05);
  carveDirtTrail([[32, 76], [36, 76]], 0.9);

  // Mount Infinity ceremonial volcanic boulevards looping 360° around Obsidian Dragon Citadel & linking stairs -> Hub Bridge (39,40) & NW Warp Seal (12,18)
  carveDirtTrail([[39, 40], [34, 34], [31, 31], [31, 25], [22, 25]], 1.05);
  carveDirtTrail([[22, 37], [22, 40], [26, 41], [32, 40], [36, 40], [39, 40]], 1.15);
  carveDirtTrail([[39, 40], [35, 38], [30, 37], [25, 36], [22, 36]], 1.0);
  carveDirtTrail([[22, 25], [13, 26], [13, 32], [18, 36]], 1.0);
  carveDirtTrail([[22, 25], [17, 17], [13, 18], [12, 24]], 0.95);
  carveDirtTrail([[17, 17], [13, 18], [11, 16]], 0.95);
  carveDirtTrail([[22, 25], [27, 18], [32, 18], [34, 23]], 0.95);
  carveDirtTrail([[31, 34], [26, 36], [22, 37], [22, 48]], 1.05);
  carveDirtTrail([[18, 36], [15, 38], [17, 40]], 0.95);

  // Zephyr Highlands breezy alabaster avenues looping 360° around Skywind Aether Citadel, Sky Dock & NE Warp Seal (84,16)
  carveDirtTrail([[61, 40], [66, 34], [69, 31], [69, 25], [78, 25]], 1.05);
  carveDirtTrail([[69, 25], [66, 21], [67, 19]], 0.95);
  carveDirtTrail([[78, 25], [84, 19], [87, 18]], 0.95);
  carveDirtTrail([[84, 19], [84, 16]], 0.95);
  carveDirtTrail([[78, 25], [86, 26], [85, 33], [81, 35]], 1.0);
  carveDirtTrail([[85, 27], [90, 27]], 0.9);
  carveDirtTrail([[85, 33], [86, 36], [89, 36]], 0.95);
  carveDirtTrail([[69, 34], [74, 35], [77, 39], [76, 48]], 1.05);
  carveDirtTrail([[64, 24], [69, 25]], 1.0);

  const carveFloorPatch = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    tile: number
  ) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (Math.hypot((x - cx) / rx, (y - cy) / ry) > 1.0) continue;
        if (!canDecorateWalkableFloor(x, y)) continue;
        const cls = classifyDigiLandAt(x, y);
        if (!cls || cls.isBeachSand || cls.isFarmPlot || cls.isArenaRing) continue;
        if (ground[y * w + x] === Tile.DIRT_PATH) continue;
        ground[y * w + x] = tile;
      }
    }
  };

  // Native Forest wildflower glades & lush tall-grass meadows (100% walkable!)
  carveFloorPatch(71, 61, 2.0, 1.6, Tile.FLOWER); // Visible northern Warp Seal sakura clearing
  carveFloorPatch(76, 66, 4.4, 2.8, Tile.FLOWER); // Sakura-blossom halo north of Celestia Citadel
  carveFloorPatch(66, 85, 2.2, 1.6, Tile.FLOWER); // Cozy sanctuary bench flowerbed
  carveFloorPatch(61, 69, 2.0, 2.0, Tile.TALL);
  carveFloorPatch(86, 62, 2.4, 2.4, Tile.TALL);
  carveFloorPatch(87, 74, 2.2, 1.4, Tile.FLOWER); // Sakura Cedar Onsen garden blossoms
  carveFloorPatch(75, 85, 2.0, 1.2, Tile.FLOWER); // Karesansui Zen Rock Garden flowers
  carveFloorPatch(80, 86, 2.0, 1.4, Tile.FLOWER);
  carveFloorPatch(43, 57, 2.6, 1.8, Tile.FLOWER); // File City South Garden flowers
  carveFloorPatch(57, 57, 2.6, 1.8, Tile.FLOWER);
  carveFloorPatch(44, 41, 2.2, 1.6, Tile.TALL);
  carveFloorPatch(57, 47, 2.0, 1.4, Tile.FLOWER);
  carveFloorPatch(36, 60, 2.2, 1.6, Tile.TALL); // Open NE frosted tundra snow-grass clear of Cathedral
  carveFloorPatch(14, 79, 2.4, 1.8, Tile.TALL);
  carveFloorPatch(23, 86, 2.6, 1.6, Tile.PLAZA); // Circular sapphire-marble plaza under Aurora Sundial
  carveFloorPatch(12, 32, 1.8, 1.4, Tile.TALL); // Volcanic ash cinder scrub west flank
  carveFloorPatch(36, 25, 1.8, 1.4, Tile.TALL); // East ridge volcanic scrub clear of fang arch & pillars
  carveFloorPatch(78, 20, 4.0, 2.2, Tile.FLOWER); // Alpine windflower & dandelion halo north of Skywind Citadel
  carveFloorPatch(66, 22, 2.0, 1.4, Tile.FLOWER); // Aeolian Wind-Harp blossom bed
  carveFloorPatch(85, 18, 2.0, 1.4, Tile.FLOWER); // Sky Observatory garden flowers
  carveFloorPatch(86, 29, 2.0, 2.0, Tile.TALL); // Swaying emerald wind-reeds
  carveFloorPatch(69, 41, 2.0, 1.4, Tile.TALL);
  carveFloorPatch(77, 39, 2.5, 1.5, Tile.PLAZA); // Circular alabaster Wind-Rose Compass Plaza
  carveFloorPatch(86, 38, 2.5, 2.3, Tile.PLAZA); // Circular sky-marble Wind Fountain plaza
  // Walkable Royal Causeway, North Data Pier & East Aether Pass flower verges
  carveFloorPatch(47.5, 67, 0.9, 1.3, Tile.FLOWER);
  carveFloorPatch(52.5, 67, 0.9, 1.3, Tile.FLOWER);
  carveFloorPatch(46.2, 67, 1.3, 1.5, Tile.FLOWER);
  carveFloorPatch(53.8, 67, 1.3, 1.5, Tile.FLOWER);
  carveFloorPatch(47.5, 83, 0.9, 1.3, Tile.FLOWER);
  carveFloorPatch(52.5, 83, 0.9, 1.3, Tile.FLOWER);
  carveFloorPatch(46.2, 85, 1.3, 1.5, Tile.FLOWER);
  carveFloorPatch(53.8, 85, 1.3, 1.5, Tile.FLOWER);
  carveFloorPatch(47.5, 87, 0.9, 1.3, Tile.FLOWER);
  carveFloorPatch(52.5, 87, 0.9, 1.3, Tile.FLOWER);
  carveFloorPatch(47.5, 10, 0.9, 1.0, Tile.FLOWER);
  carveFloorPatch(52.5, 10, 0.9, 1.0, Tile.FLOWER);
  carveFloorPatch(46.5, 11.5, 1.1, 1.2, Tile.FLOWER);
  carveFloorPatch(53.5, 11.5, 1.1, 1.2, Tile.FLOWER);
  carveFloorPatch(47.5, 14, 0.9, 1.0, Tile.FLOWER);
  carveFloorPatch(52.5, 14, 0.9, 1.0, Tile.FLOWER);
  carveFloorPatch(66, 48, 1.2, 0.8, Tile.FLOWER);
  carveFloorPatch(66, 52, 1.2, 0.8, Tile.FLOWER);
  carveFloorPatch(71, 48, 1.2, 0.8, Tile.FLOWER);
  carveFloorPatch(71, 52, 1.2, 0.8, Tile.FLOWER);
  carveFloorPatch(81, 48, 1.2, 0.8, Tile.FLOWER);
  carveFloorPatch(81, 52, 1.2, 0.8, Tile.FLOWER);
  carveFloorPatch(86, 48, 1.2, 0.8, Tile.FLOWER);
  carveFloorPatch(86, 52, 1.2, 0.8, Tile.FLOWER);

  // 2c. Dense Perimeter Honeycomb Boundary Trees (`Tile.TREE`, keeps clear of every road/BFS/beach)
  const blockedForestClearZone = (x: number, y: number): boolean => {
    const cls = classifyDigiLandAt(x, y);
    if (!cls || cls.isBeachSand || cls.isFarmPlot || cls.isArenaRing || cls.isPlazaCobble) return true;
    const g = ground[y * w + x];
    if (g !== Tile.GRASS && g !== Tile.SAND) return true;
    // Keep 1-tile safety clearance around portals, roads, stairs & bridges
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const ng = ground[ny * w + nx];
        if (ng === Tile.PATH || ng === Tile.CLIFF_STAIRS || ng === Tile.WATERFALL) return true;
      }
    }
    return false;
  };

  const paintForestBelt = (x0: number, y0: number, x1: number, y1: number) => {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (blockedForestClearZone(x, y)) continue;
        ground[y * w + x] = Tile.TREE;
        collision[y * w + x] = 1;
      }
    }
  };

  // Lush outer perimeter woodland groves in Native Forest (dry central expanse left open for Citadel!)
  paintForestBelt(57, 83, 60, 88);
  paintForestBelt(87, 57, 91, 63);

  // 3. Mark Multi-Tile Landmarks & Props solid (only non-flat ground decorations if any skip collision; keep all monuments solid for crisp obstacle feel!)
  for (const m of DIGI_MONUMENTS) {
    for (let y = m.y; y < m.y + m.h; y++) {
      for (let x = m.x; x < m.x + m.w; x++) {
        if (x >= 0 && x < w && y >= 0 && y < h) {
          collision[y * w + x] = 1;
        }
      }
    }
  }

  // 4. Giant Central World Tree Yggdrasil (48..52, 47..50) + Docked DigiDex Root Console (49..51, 50..51)
  for (let y = DIGI_YGGDRASIL.y; y < DIGI_YGGDRASIL.y + DIGI_YGGDRASIL.h; y++) {
    for (let x = DIGI_YGGDRASIL.x; x < DIGI_YGGDRASIL.x + DIGI_YGGDRASIL.w; x++) {
      ground[y * w + x] = Tile.PLAZA;
      collision[y * w + x] = 1;
    }
  }
  for (let y = DIGI_PLAZA_CONSOLE.y; y < DIGI_PLAZA_CONSOLE.y + DIGI_PLAZA_CONSOLE.h; y++) {
    for (let x = DIGI_PLAZA_CONSOLE.x; x < DIGI_PLAZA_CONSOLE.x + DIGI_PLAZA_CONSOLE.w; x++) {
      ground[y * w + x] = Tile.PLAZA;
      collision[y * w + x] = 1;
    }
  }

  // 4b. Colossal 5-Story Celestia Imperial Citadel (68..83, 74..79) + Walkable South Stair Forecourt (72..79, 80..83)
  for (let y = 80; y <= 83; y++) {
    for (let x = 72; x <= 79; x++) {
      const idx = y * w + x;
      if (ground[idx] === Tile.CLIFF || ground[idx] === Tile.CLIFF_STAIRS) continue;
      if (y === 83 && ground[idx] === Tile.DIRT_PATH) continue;
      ground[idx] = Tile.PLAZA;
      collision[idx] = 0;
    }
  }
  for (let y = DIGI_CELESTIA_CITADEL.y; y < DIGI_CELESTIA_CITADEL.y + DIGI_CELESTIA_CITADEL.h; y++) {
    for (let x = DIGI_CELESTIA_CITADEL.x; x < DIGI_CELESTIA_CITADEL.x + DIGI_CELESTIA_CITADEL.w; x++) {
      ground[y * w + x] = Tile.PLAZA;
      collision[y * w + x] = 1;
    }
  }

  // 4c. Colossal Frostspire Aurora Citadel (15..30, 75..80) + Dark Sapphire-Slate Forecourt Courtyard (13..32, 73..84)
  for (let y = 73; y <= 84; y++) {
    for (let x = 13; x <= 32; x++) {
      const idx = y * w + x;
      if (
        ground[idx] === Tile.WATER ||
        ground[idx] === Tile.CLIFF ||
        ground[idx] === Tile.CLIFF_STAIRS ||
        DIGI_HYDROLOGY.frozenLakeTiles.has(tileKey(x, y))
      ) {
        continue;
      }
      if ((x >= 31 || y >= 84 || x <= 14) && ground[idx] === Tile.DIRT_PATH) continue;
      ground[idx] = Tile.PLAZA;
      if (y >= 81 && y <= 83 && x >= 19 && x <= 26) {
        collision[idx] = 0;
      }
    }
  }
  for (let y = DIGI_FROST_PALACE.y; y < DIGI_FROST_PALACE.y + DIGI_FROST_PALACE.h; y++) {
    for (let x = DIGI_FROST_PALACE.x; x < DIGI_FROST_PALACE.x + DIGI_FROST_PALACE.w; x++) {
      ground[y * w + x] = Tile.PLAZA;
      collision[y * w + x] = 1;
    }
  }

  // 4d. Colossal Obsidian Dragon Citadel (15..28, 28..33) + Walkable Volcanic Stair Forecourt (18..25, 34..37)
  for (let y = 34; y <= 37; y++) {
    for (let x = 18; x <= 25; x++) {
      const idx = y * w + x;
      if (ground[idx] === Tile.CLIFF || ground[idx] === Tile.CLIFF_STAIRS) continue;
      ground[idx] = Tile.PLAZA;
      collision[idx] = 0;
    }
  }
  for (let y = DIGI_INFERNO_CITADEL.y; y < DIGI_INFERNO_CITADEL.y + DIGI_INFERNO_CITADEL.h; y++) {
    for (let x = DIGI_INFERNO_CITADEL.x; x < DIGI_INFERNO_CITADEL.x + DIGI_INFERNO_CITADEL.w; x++) {
      ground[y * w + x] = Tile.PLAZA;
      collision[y * w + x] = 1;
    }
  }

  // 4e. Colossal Skywind Aether Citadel (71..84, 27..32) + Dark Slate-Teal Forecourt Courtyard (69..86, 25..36)
  for (let y = 25; y <= 36; y++) {
    for (let x = 69; x <= 86; x++) {
      const idx = y * w + x;
      if (ground[idx] === Tile.WATER || ground[idx] === Tile.CLIFF || ground[idx] === Tile.CLIFF_STAIRS) continue;
      if ((x <= 70 || x >= 85 || y >= 36) && ground[idx] === Tile.DIRT_PATH) continue;
      ground[idx] = Tile.PLAZA;
      if (y >= 33 && y <= 35 && x >= 74 && x <= 81) {
        collision[idx] = 0;
      }
    }
  }
  for (let y = DIGI_ZEPHYR_CITADEL.y; y < DIGI_ZEPHYR_CITADEL.y + DIGI_ZEPHYR_CITADEL.h; y++) {
    for (let x = DIGI_ZEPHYR_CITADEL.x; x < DIGI_ZEPHYR_CITADEL.x + DIGI_ZEPHYR_CITADEL.w; x++) {
      ground[y * w + x] = Tile.PLAZA;
      collision[y * w + x] = 1;
    }
  }

  // Re-assert Citadel elevated terrace retaining walls & stairs cleanly
  for (const k of DIGI_CLIFF_TILES.keys()) {
    const [xs, ys] = k.split(',');
    const idx = Number(ys) * w + Number(xs);
    ground[idx] = Tile.CLIFF;
    collision[idx] = 1;
  }
  for (const st of DIGI_CLIFF_STAIRS) {
    for (let y = st.y0; y <= st.y1; y++) {
      for (let x = st.x0; x <= st.x1; x++) {
        const idx = y * w + x;
        ground[idx] = Tile.CLIFF_STAIRS;
        collision[idx] = 0;
      }
    }
  }

  // 5. Warp Trigger Doors (4 Cardinal Portals)
  const doors = new Map<number, string>();
  const registerDoor = (
    g: { xMin: number; xMax: number; yMin: number; yMax: number },
    route: string
  ) => {
    for (let y = g.yMin; y <= g.yMax; y++) {
      for (let x = g.xMin; x <= g.xMax; x++) {
        const idx = y * w + x;
        ground[idx] = Tile.PLAZA;
        collision[idx] = 0;
        doors.set(idx, route);
      }
    }
  };
  registerDoor(DIGI_RETURN_GATE, '/?from=digimon');
  registerDoor(DIGI_KINGDOM_GATE, '/kingdom');
  registerDoor(DIGI_DARK_CASTLE_GATE, '/dark-castle');
  registerDoor(DIGI_SKY_CASTLE_GATE, '/sky-castle');

  // 6. Interactive Waystones, Sovereign World Tree Yggdrasil & DigiDex Root Console
  const signs: Sign[] = [
    {
      id: 'yggdrasil-world-tree',
      name: '🌳 Yggdrasil · World Tree',
      x: 50,
      y: 49,
      style: 'board',
      lines: [
        'YGGDRASIL — Colossal Sovereign World Tree towering over the heart of File Island.',
        'Its deep golden roots channel Digital World data across Mount Infinity, Zephyr Highlands, Freezeland, and Native Forest.',
      ],
    },
    {
      id: 'digidex-console',
      name: '📟 File City DigiDex Console',
      x: 50,
      y: 51,
      style: 'board',
      lines: [
        'FILE CITY DIGIDEX CONSOLE — Digital Continent (100×100).',
        'Docked inside Yggdrasil’s southern roots — explore all 6 habitats across File Island!',
        'Use Town Editor 6.0 (Press E) to place & customize Digimon freely across every habitat!',
      ],
    },
    {
      id: 'inferno-citadel',
      name: '🌋 Obsidian Dragon Citadel',
      x: 22,
      y: 33,
      style: 'board',
      lines: [
        'OBSIDIAN DRAGON CITADEL — Carved Dragon-Scale Keep crowning Mount Infinity.',
        'Forged basalt bastions, Imperial Dragon Crown Horns, Bubbling Magma Caldera north-east, Ancient Dragon-Skull Altar north-west, Volcanic Blacksmith Foundry & Obsidian Trial Crucible.',
      ],
    },
    {
      id: 'sign-zone-flame',
      name: '🌋 Mount Infinity Waystone',
      x: 34,
      y: 27,
      style: 'post',
      lines: [
        'MOUNT INFINITY · OBSIDIAN DRAGON CITADEL (NW HIGHLANDS)',
        'Explore the Bubbling Magma Caldera Crater & Dragon-Skull Altar north, visit the Volcanic Blacksmith Foundry & Trial Crucible south-west, or trek to Dark Castle Gate (5, 50).',
      ],
    },
    {
      id: 'zephyr-citadel',
      name: '🍃 Skywind Aether Citadel',
      x: 78,
      y: 32,
      style: 'board',
      lines: [
        'SKYWIND AETHER CITADEL — Feathered Alabaster Wind Sanctuary crowning Zephyr Highlands.',
        'Winged Aether Portal, Twin Gryphon Statues, Alabaster Sky-Observatory north-east, Aeolian Wind-Harp north-west, Wind-Rose Launch Compass, Crystal Wind Fountain & Sky Dock.',
      ],
    },
    {
      id: 'sign-zone-cyber',
      name: '🍃 Zephyr Highlands Waystone',
      x: 65,
      y: 27,
      style: 'post',
      lines: [
        'ZEPHYR HIGHLANDS · SKYWIND AETHER CITADEL (NE HIGHLANDS)',
        'Stroll past the Aeolian Wind-Harp & Sky-Observatory north, visit the Crystal Wind Fountain, Picnic Terrace & Airship Dock east, or head to Sky Castle Gate (94, 50).',
      ],
    },
    {
      id: 'frost-citadel',
      name: '❄️ Frostspire Aurora Citadel',
      x: 23,
      y: 80,
      style: 'board',
      lines: [
        'FROSTSPIRE AURORA CITADEL — Carved Gothic Glacier Cathedral crowning Freezeland Peninsula.',
        'Shingled ice spires, stained-glass rose window, twin Ice-Wolf guardian statues, Glacial Hot Spring north-west, Polar Igloo north-east, and the Aurora Star-Compass Sundial south.',
      ],
    },
    {
      id: 'sign-zone-aqua',
      name: '❄️ Freezeland Sanctuary Marker',
      x: 34,
      y: 72,
      style: 'post',
      lines: [
        'FREEZELAND · FROSTSPIRE AURORA CITADEL (SW PENINSULA)',
        'Follow the snowy circuit past Polar Lighthouse, Expedition Igloo & steaming Glacial Hot Spring, or stroll south past the Timber Cabin & Frozen Pond to Frostspire Cathedral.',
      ],
    },
    {
      id: 'celestia-citadel',
      name: '🏯 Celestia Imperial Citadel',
      x: 76,
      y: 79,
      style: 'board',
      lines: [
        'CELESTIA IMPERIAL SANCTUARY CITADEL — Grand 5-Story Sovereign Pagoda of Native Forest.',
        'Warm shikkui temple halls, twin Phoenix Wing pavilions, sacred Shimenawa threshold, Sakura Cedar Onsen east, Chōzuya Purification Basin, Ema Wish Board, and Karesansui Zen Rock Garden.',
      ],
    },
    {
      id: 'sign-zone-verdant',
      name: '🌿 Celestia Sanctuary Waystone',
      x: 64,
      y: 72,
      style: 'post',
      lines: [
        'NATIVE FOREST · CELESTIA SANCTUARY (SE HIGHLANDS)',
        'Stroll beneath twin Torii gates past the Chōzuya Purification Basin & Ema Wish Board toward the 5-Story Celestia Imperial Citadel, Sakura Cedar Onsen east, Zen Rock Garden south, and Coral Bay Pier.',
      ],
    },
  ];

  for (const s of signs) {
    collision[s.y * w + s.x] = 1;
  }

  // 7. Ambient Lamps for Sunset / Night Atmosphere
  const lamps: Lamp[] = [
    { x: 47, y: 7, radius: 64, color: 'cyan' },
    { x: 53, y: 7, radius: 64, color: 'cyan' },
    { x: 47, y: 22, radius: 56, color: 'amber' },
    { x: 53, y: 22, radius: 56, color: 'amber' },
    { x: 50, y: 50, radius: 84, color: 'gold' },
    { x: 46, y: 45, radius: 62, color: 'amber' },
    { x: 54, y: 45, radius: 62, color: 'cyan' },
    { x: 46, y: 55, radius: 62, color: 'cyan' },
    { x: 54, y: 55, radius: 62, color: 'gold' },
    { x: 43, y: 55, radius: 52, color: 'gold' },
    { x: 56, y: 55, radius: 52, color: 'gold' },
    { x: 22, y: 34, radius: 132, color: 'amber' },
    { x: 15, y: 30, radius: 84, color: 'amber' },
    { x: 29, y: 30, radius: 84, color: 'amber' },
    { x: 12, y: 18, radius: 96, color: 'gold' },
    { x: 13, y: 35, radius: 74, color: 'amber' },
    { x: 8, y: 26, radius: 72, color: 'amber' },
    { x: 22, y: 39, radius: 80, color: 'amber' },
    { x: 32, y: 14, radius: 86, color: 'amber' },
    { x: 15, y: 14, radius: 74, color: 'amber' },
    { x: 17, y: 42, radius: 72, color: 'amber' },
    { x: 78, y: 33, radius: 132, color: 'cyan' },
    { x: 71, y: 29, radius: 84, color: 'gold' },
    { x: 84, y: 29, radius: 84, color: 'gold' },
    { x: 84, y: 16, radius: 96, color: 'cyan' },
    { x: 87, y: 34, radius: 76, color: 'gold' },
    { x: 86, y: 38, radius: 84, color: 'gold' },
    { x: 93, y: 27, radius: 72, color: 'gold' },
    { x: 87, y: 16, radius: 78, color: 'cyan' },
    { x: 66, y: 21, radius: 70, color: 'gold' },
    { x: 77, y: 39, radius: 74, color: 'cyan' },
    { x: 36, y: 65, radius: 92, color: 'cyan' },
    { x: 37, y: 82, radius: 74, color: 'amber' },
    { x: 12, y: 63, radius: 72, color: 'cyan' },
    { x: 23, y: 81, radius: 132, color: 'cyan' },
    { x: 15, y: 77, radius: 84, color: 'cyan' },
    { x: 30, y: 77, radius: 84, color: 'gold' },
    { x: 12, y: 84, radius: 96, color: 'cyan' },
    { x: 38, y: 63, radius: 52, color: 'amber' },
    { x: 33, y: 68, radius: 52, color: 'amber' },
    { x: 32, y: 74, radius: 52, color: 'amber' },
    { x: 32, y: 79, radius: 52, color: 'amber' },
    { x: 28, y: 85, radius: 52, color: 'amber' },
    { x: 17, y: 85, radius: 52, color: 'amber' },
    { x: 17, y: 59, radius: 78, color: 'amber' },
    { x: 31, y: 61, radius: 66, color: 'amber' },
    { x: 23, y: 87, radius: 72, color: 'cyan' },
    { x: 38, y: 77, radius: 62, color: 'amber' },
    { x: 76, y: 80, radius: 132, color: 'gold' },
    { x: 68, y: 76, radius: 84, color: 'gold' },
    { x: 83, y: 76, radius: 84, color: 'gold' },
    { x: 71, y: 61, radius: 88, color: 'cyan' },
    { x: 87, y: 63, radius: 74, color: 'gold' },
    { x: 87, y: 74, radius: 66, color: 'gold' },
    { x: 83, y: 84, radius: 76, color: 'cyan' },
    { x: 89, y: 83, radius: 66, color: 'gold' },
    { x: 65, y: 76, radius: 72, color: 'gold' },
    { x: 83, y: 62, radius: 78, color: 'amber' },
    { x: 67, y: 65, radius: 58, color: 'gold' },
    { x: 74, y: 86, radius: 60, color: 'gold' },
    { x: 47, y: 74, radius: 56, color: 'gold' },
    { x: 53, y: 74, radius: 56, color: 'gold' },
    { x: 5, y: 50, radius: 66, color: 'magenta' },
    { x: 94, y: 50, radius: 66, color: 'cyan' },
    { x: 50, y: 92, radius: 66, color: 'gold' },
    // Causeways & Biome Crossroads Night Lighting
    { x: 50, y: 11, radius: 68, color: 'cyan' },
    { x: 47, y: 11, radius: 56, color: 'cyan' },
    { x: 53, y: 11, radius: 56, color: 'cyan' },
    { x: 47, y: 65, radius: 58, color: 'gold' },
    { x: 53, y: 65, radius: 58, color: 'gold' },
    { x: 47, y: 81, radius: 58, color: 'gold' },
    { x: 53, y: 81, radius: 58, color: 'gold' },
    { x: 50, y: 85, radius: 70, color: 'gold' },
    { x: 47, y: 89, radius: 58, color: 'gold' },
    { x: 53, y: 89, radius: 58, color: 'gold' },
    { x: 23, y: 47, radius: 62, color: 'amber' },
    { x: 24, y: 53, radius: 62, color: 'cyan' },
    { x: 14, y: 50, radius: 66, color: 'magenta' },
    { x: 31, y: 50, radius: 58, color: 'amber' },
    { x: 76, y: 47, radius: 62, color: 'cyan' },
    { x: 76, y: 53, radius: 62, color: 'gold' },
    { x: 68, y: 50, radius: 58, color: 'cyan' },
    { x: 83, y: 50, radius: 66, color: 'cyan' },
    { x: 45, y: 52, radius: 64, color: 'cyan' },
    { x: 54, y: 52, radius: 64, color: 'gold' },
  ];

  // 8. Living World Sanctuary Guardians, Craftsmen, Guides & Ferry Operators
  const npcs: Npc[] = [
    {
      id: 'digi_npc_archivist',
      name: 'Archivist Gennai',
      x: 48,
      y: 52,
      dir: 'down',
      badge: '🌳',
      lines: [
        'Welcome to File City Sanctuary under the boughs of World Tree Yggdrasil!',
        'Speak with me anytime for instant Fast Travel across all 4 Elemental Citadels.',
      ],
      palette: {
        skin: '#f6cfa6',
        hair: '#e2e8f0',
        shirt: '#0284c7',
        pants: '#1e293b',
        shoes: '#451a03',
        npcSpriteId: 'npc_char_1',
      },
    },
    {
      id: 'digi_npc_vulcan',
      name: 'Forge Master Vulcan',
      x: 15,
      y: 37,
      dir: 'down',
      badge: '🔨',
      lines: [
        'Mount Infinity’s magma burns pure! My anvil can temper an Ember Relic Charm to speed up your trek.',
      ],
      palette: {
        skin: '#e5b88b',
        hair: '#7f1d1d',
        shirt: '#ea580c',
        pants: '#1c100d',
        shoes: '#090606',
        npcSpriteId: 'npc_char_5',
      },
    },
    {
      id: 'digi_npc_zephyra',
      name: 'Sky Astronomer Zephyra',
      x: 84,
      y: 37,
      dir: 'down',
      badge: '🎈',
      lines: [
        'Clear tailwinds blow between Skywind Dock and Coral Bay Pier—ready to chart the stratosphere?',
      ],
      palette: {
        skin: '#f6cfa6',
        hair: '#99f6e4',
        shirt: '#0f766e',
        pants: '#f8fafc',
        shoes: '#134e4a',
        npcSpriteId: 'npc_char_9',
      },
    },
    {
      id: 'digi_npc_boreas',
      name: 'Polar Guide Boreas',
      x: 30,
      y: 83,
      dir: 'down',
      badge: '☕',
      lines: [
        'Bracing polar winds around Frostspire! Step up for a steaming mug of Arctic Cocoa whenever you need stamina.',
      ],
      palette: {
        skin: '#f6cfa6',
        hair: '#cbd5e1',
        shirt: '#0369a1',
        pants: '#0f172a',
        shoes: '#1e293b',
        npcSpriteId: 'npc_char_14',
      },
    },
    {
      id: 'digi_npc_sakura',
      name: 'Shrine Maiden Sakura',
      x: 65,
      y: 64,
      dir: 'down',
      badge: '⛩️',
      lines: [
        'Peaceful blossoms bless Celestia Sanctuary. Walk past the Twin Torii or ask me for a blessing!',
      ],
      palette: {
        skin: '#f6cfa6',
        hair: '#f472b6',
        shirt: '#f8fafc',
        pants: '#dc2626',
        shoes: '#78350f',
        npcSpriteId: 'npc_char_18',
      },
    },
    {
      id: 'digi_npc_angler',
      name: 'Coral Bay Angler Kai',
      x: 85,
      y: 82,
      dir: 'down',
      badge: '🎣',
      lines: [
        'Coral Bay Pier is teeming with shimmering Golden Data-Koi today—want to cast a line or sail North to Skywind?',
      ],
      palette: {
        skin: '#e5b88b',
        hair: '#0f172a',
        shirt: '#0284c7',
        pants: '#78350f',
        shoes: '#451a03',
        npcSpriteId: 'npc_char_22',
      },
    },
    {
      id: 'digi_npc_sentinel',
      name: 'Royal Causeway Sentinel',
      x: 48,
      y: 72,
      dir: 'right',
      badge: '🛡️',
      lines: [
        'Hail, Tamer! This grand Royal Drawbridge links File City Hub south to the Royal Kingdom of Avalon.',
      ],
      palette: {
        skin: '#f6cfa6',
        hair: '#fbbf24',
        shirt: '#b91c1c',
        pants: '#334155',
        shoes: '#1e293b',
        npcSpriteId: 'npc_char_27',
      },
    },
    {
      id: 'digi_npc_dark_guard',
      name: 'Obsidian Gatekeeper Nox',
      x: 10,
      y: 48,
      dir: 'down',
      badge: '🌑',
      lines: [
        'Beyond this Abyssal Demon-Gate lies the Dark Castle domain. Mind the twilight embers along West Obsidian Pass!',
      ],
      palette: {
        skin: '#f6cfa6',
        hair: '#a855f7',
        shirt: '#4c1d95',
        pants: '#1e1b2e',
        shoes: '#09060d',
        npcSpriteId: 'npc_char_31',
      },
    },
    {
      id: 'digi_npc_sky_herald',
      name: 'Sky Gate Herald Seraph',
      x: 89,
      y: 48,
      dir: 'down',
      badge: '☁️',
      lines: [
        'Welcome to the Sky Castle Winged Gate! Fair tailwinds can carry you swiftly across File Island.',
      ],
      palette: {
        skin: '#f6cfa6',
        hair: '#fde047',
        shirt: '#0284c7',
        pants: '#f8fafc',
        shoes: '#0369a1',
        npcSpriteId: 'npc_char_33',
      },
    },
  ];
  for (const npc of npcs) {
    collision[npc.y * w + npc.x] = 1;
  }

  return {
    w,
    h,
    ground,
    collision,
    buildings: [],
    npcs,
    signs,
    lamps,
    props: [],
    doors,
    spawns: {
      town: { ...DIGI_SPAWN },
      digimon: { ...DIGI_SPAWN },
      fromTown: { ...DIGI_SPAWN },
    },
  };
}
