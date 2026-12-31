/**
 * Procedural Gen 4/5 Living Pokémon World Geography Generator V3 (True HGSS/BW High-Density Edition)
 *  - Tightly hugging Honeycomb Canopy Forests (`Tile.TREE`) eliminating empty bald lawns
 *  - Elevated Town Acropolis elevation support + Reference-2 Town/Park Lotus Ponds
 *  - Multi-Tiered Sculpted Mountain Massifs in NE & SW (replacing hollow cliff boxes!)
 *  - Winding S-Curve Southern Boulevard & Organic Rounded Dirt Trails
 *  - Dense Tropical Beach Palm Groves, Roadside Trees, Bollards, Crag Boulders & Outposts
 */
import { Tile, type Lamp, type Sign } from '../types';

export interface WorldDecoration {
  kind:
  | 'tree_oak'
  | 'tree_pine'
  | 'tree_sakura'
  | 'tree_palm'
  | 'tree_autumn'
  | 'tree_golden'
  | 'boulder'
  | 'boulder_large'
  | 'fallen_log'
  | 'wood_post'
  | 'dirt_patch'
  | 'sea_stack'
  | 'lily_pad'
  | 'reeds'
  | 'torii'
  | 'ruin_pillar'
  | 'bench'
  | 'picnic'
  | 'cave_mouth'
  | 'magma_caldera'
  | 'sacred_shrine'
  | 'celestial_sundial'
  | 'floaroma_windmill'
  | 'river_watermill'
  | 'tidal_shrine_arch'
  | 'newmoon_sanctuary'
  | 'coastal_lighthouse'
  | 'crystal_greenhouse'
  | 'meteor_power_core'
  | 'bellchime_pagoda'
  | 'sunken_galleon'
  | 'boulevard_median'
  | 'route_gatehouse'
  | 'crystal_arch_bridge'
  | 'boulevard_compass'
  | 'village_well'
  | 'homestead_garden'
  | 'beach_umbrella'
  | 'sandcastle'
  | 'spear_pillar_floor'
  | 'spear_pillar_altar'
  | 'spear_column'
  | 'marble_portico_pediment'
  | 'marble_portico_arch'
  | 'marble_portico_sanctum'
  | 'marble_parthenon_temple'
  | 'marble_nymphaeum_belvedere'
  | 'spear_brazier'
  | 'glacier_sanctum_floor'
  | 'dragon_glacier_pavilion'
  | 'glacier_lantern'
  | 'glacier_spring_spout'
  | 'ember_glade_deck'
  | 'ember_cliff_cascade'
  | 'ember_forge_shrine'
  | 'ember_hearth_anvil'
  | 'crystal_mine_yard'
  | 'crystal_mine_portal'
  | 'crystal_minecart'
  | 'fossil_workbench'
  | 'eon_sakura_courtyard'
  | 'eon_souldew_sanctuary'
  | 'sakura_stone_lantern'
  | 'daycare_ranch_yard'
  | 'daycare_cottage'
  | 'daycare_egg_nest'
  | 'daycare_trough'
  | 'daycare_windpump'
  | 'lakeside_tea_gazebo'
  | 'apricorn_tree'
  | 'honey_apiary'
  | 'trident_sanctuary_deck'
  | 'trident_aqueduct_palace'
  | 'trident_cliff_cascade'
  | 'trident_brazier'
  | 'alola_atoll_deck'
  | 'alola_stilt_pavilion'
  | 'tiki_flame_totem'
  | 'giant_pearl_clam'
  | 'coral_reef_cluster'
  | 'orangerie_parterre_deck'
  | 'botanical_fountain'
  | 'botanical_lantern'
  | 'meteor_crater_deck'
  | 'cosmic_obelisk'
  | 'digi_sanctum_deck'
  | 'digi_code_pylon'
  | 'arcade_neon_plaza'
  | 'arcade_prize_booth'
  | 'arcade_gachapon'
  | 'arcade_neon_lamp'
  | 'ranger_camp_terrace'
  | 'pokeathlon_park_deck'
  | 'pokeathlon_targets'
  | 'pokeathlon_stand'
  | 'mirror_tea_belvedere'
  | 'beach_surf_oasis'
  | 'tiki_juice_hut'
  | 'sunset_marina_plaza'
  | 'marina_ticket_kiosk'
  | 'boathouse_wharf_deck'
  | 'fisherman_net_rack'
  | 'surfboard_rack'
  | 'riverside_angler_deck'
  | 'angler_berry_basket'
  | 'alpine_onsen_glade'
  | 'alpine_onsen_bench'
  | 'glow_shroom'
  | 'outpost_boathouse'
  | 'outpost_pavilion'
  | 'outpost_cabin';
  x: number;
  y: number;
}

export interface HiddenPokeballItem {
  id: string;
  name: string;
  x: number;
  y: number;
  ballsReward: number;
  lore: string;
}

export const WATERFALL_CHUTES = [
  { x: 79, y: 19, w: 4, h: 2 }, // Upper Highland Cascade (Tier 2 -> Tier 1)
  { x: 82, y: 41, w: 4, h: 2 }, // Main Lower Mountain Cascade (Tier 1 -> Plunge Lagoon)
  { x: 89, y: 41, w: 2, h: 2 }, // East Grotto Subterranean Cascade
  { x: 32, y: 18, w: 2, h: 2 }, // West Acropolis Lotus-Moat Cascade -> Tidal Grotto (27, 19)!
] as const;

export const HIDDEN_POKEBALL_ITEMS: HiddenPokeballItem[] = [
  {
    id: 'loot_coral_islet',
    name: 'Mystic Coral Cache',
    x: 5,
    y: 48,
    ballsReward: 5,
    lore: 'You found 5× sparkling Dive/Poké Balls washed ashore on West Coral Islet!',
  },
  {
    id: 'loot_highland_summit',
    name: 'Sky Waterfall Relic',
    x: 91,
    y: 9,
    ballsReward: 5,
    lore: 'You found 5× ancient Ultra/Poké Balls near the Mt. Coronet Summit spring!',
  },
  {
    id: 'loot_sakura_island',
    name: 'Mirror Lake Soul-Dew Sakura Cache',
    x: 85,
    y: 63,
    ballsReward: 5,
    lore: 'You found 5× Cherish/Poké Balls beneath the Sakura trees at Mirror Lake Soul-Dew Pavilion!',
  },
  {
    id: 'loot_viridian_ledge',
    name: 'Ember Caldera Relic',
    x: 7,
    y: 88,
    ballsReward: 5,
    lore: 'You found 5× rare Dusk/Poké Balls along the cliffside terrace of Ember Ridge Hot Springs!',
  },
  {
    id: 'loot_ilex_shrine',
    name: 'Sacred Ilex Time-Relic',
    x: 70,
    y: 92,
    ballsReward: 5,
    lore: 'You found 5× sacred Friend/Master Poké Balls blessed by the forest aura at Ilex Time-Shrine!',
  },
  {
    id: 'loot_celestial_sundial',
    name: 'Astral Sundial Star-Cache',
    x: 43,
    y: 54,
    ballsReward: 5,
    lore: 'You found 5× cosmic Moon/Luxury Poké Balls glinting in the Celestial Sundial courtyard!',
  },
  {
    id: 'loot_floaroma_windmill',
    name: 'Floaroma Honey Cache',
    x: 59,
    y: 59,
    ballsReward: 5,
    lore: 'You found 5× sweet nectar-scented Nest/Heal Poké Balls in the Floaroma Windmill garden!',
  },
  {
    id: 'loot_river_watermill',
    name: 'Crystal Watermill Wharf Cache',
    x: 60,
    y: 71,
    ballsReward: 5,
    lore: "You found 5× angler's Lure/Net Poké Balls at the tip of the Crystal Watermill wharf!",
  },
  {
    id: 'loot_tidal_grotto',
    name: 'Tidal Sea-Glass Relic',
    x: 29,
    y: 19,
    ballsReward: 5,
    lore: 'You found 5× pearlescent Dive/Pearl Poké Balls on the West Bay Waterfall Terrace!',
  },
  {
    id: 'loot_newmoon_island',
    name: 'Newmoon Lunar-Wing Cache',
    x: 8,
    y: 72,
    ballsReward: 5,
    lore: 'You found 5× Dusk/Moon Poké Balls bathed in crescent moonlight at the Newmoon Island dock!',
  },
  {
    id: 'loot_glitter_lighthouse',
    name: 'Glitter Lighthouse Beacon Cache',
    x: 29,
    y: 31,
    ballsReward: 5,
    lore: "You found 5× golden Ultra/Quick Poké Balls illuminated by Ampharos's beacon on the West Bluff Terrace!",
  },
  {
    id: 'loot_crystal_greenhouse',
    name: 'Royal Orangerie Gracidea Cache',
    x: 61,
    y: 81,
    ballsReward: 5,
    lore: 'You found a Gracidea Bouquet & 5× rare orchid-scented Friend/Heal Poké Balls in the Royal Orangerie Fountain Parterre (61, 81)!',
  },
  {
    id: 'loot_meteor_crater',
    name: 'Dynamax Meteorite Star-Cache',
    x: 57,
    y: 86,
    ballsReward: 5,
    lore: "You found 5× cosmic-charged Beast/Ultra Poké Balls inside Eternatus's Meteorite Crater!",
  },
  {
    id: 'loot_bellchime_grove',
    name: 'Bellchime Bamboo Relic',
    x: 27,
    y: 8,
    ballsReward: 5,
    lore: 'You found 5× golden chiming Luxury/Fast Poké Balls inside Bellchime Bamboo Grove!',
  },
  {
    id: 'loot_shipwreck_cove',
    name: "Captain's Sunken Galleon Chest",
    x: 18,
    y: 53,
    ballsReward: 5,
    lore: 'You found 5× ancient Dive/Timer Poké Balls inside the Coral Cove Sunken Galleon chest!',
  },
  {
    id: 'loot_lakeside_pier',
    name: 'Twinleaf Lakeside Dock Cache',
    x: 83,
    y: 69,
    ballsReward: 5,
    lore: 'You found 5× crisp Lure/Friend Poké Balls at the tip of the private Mirror Lake pier north of Home!',
  },
  {
    id: 'loot_dragon_glacier',
    name: "Dragon's Den Glacier Relic",
    x: 93,
    y: 28,
    ballsReward: 5,
    lore: "You found Never-Melt Ice & 5× shimmering Premier/Ultra Poké Balls beside the Dragon's Den Glacier Pavilion (93, 28)!",
  },
  {
    id: 'loot_crystal_mine',
    name: 'Sinnoh Grand Underground Geode Cache',
    x: 73,
    y: 16,
    ballsReward: 5,
    lore: 'You found a Star Piece, Helix Fossil Shard, & 5× Dusk/Heavy Poké Balls in Mt. Coronet Crystal Mine (73, 16)!',
  },
  {
    id: 'loot_daycare_ranch',
    name: 'Solaceon Day Care Oval-Charm Cache',
    x: 77,
    y: 83,
    ballsReward: 5,
    lore: 'You found an Oval Charm & 5× cozy Friend/Heal Poké Balls inside the Pokémon Day Care Paddock (77, 83)!',
  },
  {
    id: 'loot_trident_aqueduct',
    name: 'Poseidon Trident Mystic-Water Cache',
    x: 26,
    y: 46,
    ballsReward: 5,
    lore: 'You found Mystic Water & 5× gleaming Dive/Luxury Poké Balls on the Marble Terrace of Poseidon Trident Aqueduct (26, 46)!',
  },
  {
    id: 'loot_alola_atoll',
    name: 'Alolan Seafolk Big-Pearl Cache',
    x: 17,
    y: 63,
    ballsReward: 5,
    lore: 'You found a Big Pearl, Heart Scale, & 5× Dive/Lure Poké Balls at the Bamboo Pier of the Alolan Stilt Longhouse (17, 63)!',
  },
  {
    id: 'loot_pokeathlon_park',
    name: 'Pokéathlon Aprijuice & Sport Cache',
    x: 25,
    y: 86,
    ballsReward: 5,
    lore: 'You found a Power Anklet, Aprijuice Flask, & 5× Sport/Fast Poké Balls along the Pokéathlon Ranger Park track (25, 86)!',
  },
  {
    id: 'loot_beach_oasis',
    name: 'Cerulean Surf & Fresh-Water Cache',
    x: 16,
    y: 22,
    ballsReward: 5,
    lore: 'You found a Mystic Shell, Lemonade, & 5× chilled Lure/Dive Poké Balls beside the West Beach Tiki Smoothie Hut (16, 22)!',
  },
  {
    id: 'loot_alpine_onsen',
    name: 'Coronet Geothermal Lava-Cookie Cache',
    x: 91,
    y: 37,
    ballsReward: 5,
    lore: 'You found a warm Lava Cookie & 5× Heal/Luxury Poké Balls on the Mt. Coronet Hot Springs Terrace (91, 37)!',
  },
  {
    id: 'loot_obsidian_glade',
    name: 'Starlight Ember-Crystal Cache',
    x: 12,
    y: 92,
    ballsReward: 5,
    lore: 'You found a warm Star Piece & 5× shimmering Dusk/Heavy Poké Balls in a crystal alcove beside the Southwest Forest Forge Pavilion (12, 92)!',
  },
];

export interface OffshoreFloatingBoat {
  id: 'boat_peeko_yacht' | 'boat_angler_skiff';
  kind: 'sailboat' | 'fishing_skiff';
  name: string;
  cx: number;
  cy: number;
  hullX: number;
  hullY: number;
  hullW: number;
  hullH: number;
  lore: string;
}

export const OFFSHORE_FLOATING_BOATS: readonly OffshoreFloatingBoat[] = [
  {
    id: 'boat_peeko_yacht',
    kind: 'sailboat',
    name: 'SS Peeko Breeze — Coastal Sailboat ⛵',
    cx: 7,
    cy: 5,
    hullX: 6,
    hullY: 4,
    hullW: 3,
    hullH: 2,
    lore: "Mr. Briney's classic white-and-blue wooden sailboat anchored calmly and swaying with the swells of the North Bay (7, 5).",
  },
  {
    id: 'boat_angler_skiff',
    kind: 'fishing_skiff',
    name: "Old Rod Angler's Skiff — Wooden Fishing Boat 🛶🎣",
    cx: 3,
    cy: 14,
    hullX: 2,
    hullY: 13,
    hullW: 3,
    hullH: 2,
    lore: 'A traditional mahogany rowboat drifting peacefully with a bamboo rod and Poké Ball bobber riding the western sea current (3, 14).',
  },
];

export function findOffshoreBoatAtTile(x: number, y: number): OffshoreFloatingBoat | undefined {
  return OFFSHORE_FLOATING_BOATS.find(
    (b) => x >= b.hullX && x < b.hullX + b.hullW && y >= b.hullY && y < b.hullY + b.hullH
  );
}

export interface WestSeaDiveSpot {
  id: 'dive_north_kelp' | 'dive_whirl_basin' | 'dive_galleon_rift';
  name: string;
  x: number;
  y: number;
  lore: string;
}

export const WEST_SEA_DIVE_SPOTS: readonly WestSeaDiveSpot[] = [
  {
    id: 'dive_north_kelp',
    name: 'North Kelp Abyss Trench',
    x: 4,
    y: 10,
    lore: 'Bioluminescent sea-kelp sways over a cobalt trench south of SS Peeko Breeze.',
  },
  {
    id: 'dive_whirl_basin',
    name: 'Whirlpool Sapphire Trench',
    x: 3,
    y: 31,
    lore: 'Swirling sapphire currents conceal sunken treasure just north of the Olivine T-Pier.',
  },
  {
    id: 'dive_galleon_rift',
    name: 'Sunken Galleon Deep Rift',
    x: 3,
    y: 56,
    lore: 'An ancient merchant wreck lies beneath glittering bubbles southwest of Coral Islet.',
  },
] as const;

export function findWestSeaDiveSpotAtTile(x: number, y: number): WestSeaDiveSpot | undefined {
  return WEST_SEA_DIVE_SPOTS.find((s) => Math.abs(x - s.x) <= 1 && Math.abs(y - s.y) <= 1);
}

export const SUMMIT_VISTA_POINT = {
  id: 'highland_vista',
  x: 87,
  y: 12,
  altY: 9,
  title: 'Spear Pillar — Sky Temple & Space-Time Altar 🏛️✨🐉',
  text: "At the heart of Spear Pillar (87, 12), a cosmic seal unites the Adamant Orb (Dialga), Lustrous Orb (Palkia), and Jade Dragon Crest (Rayquaza) high above Zulfan's Town's clouds.",
};

export const FOUND_POKEBALLS_STORAGE_KEY = 'town:found_pokeballs_v1';

export function computeTownElevation(w: number, h: number, ground: Uint8Array): Int8Array {
  const elev = new Int8Array(w * h).fill(1);
  const isBarrier = (t: number) =>
    t === Tile.CLIFF || t === Tile.WATERFALL || t === Tile.CLIFF_STAIRS;

  const flood = (sx: number, sy: number, val: number) => {
    if (sx < 0 || sy < 0 || sx >= w || sy >= h) return;
    const start = sy * w + sx;
    if (isBarrier(ground[start])) return;
    const seen = new Uint8Array(w * h);
    const stack = [start];
    const filled: number[] = [];
    seen[start] = 1;
    while (stack.length > 0) {
      const i = stack.pop()!;
      filled.push(i);
      if (filled.length > 2500) return;
      const x = i % w;
      const y = (i / w) | 0;
      const nbs = [
        x > 0 ? i - 1 : -1,
        x < w - 1 ? i + 1 : -1,
        y > 0 ? i - w : -1,
        y < h - 1 ? i + w : -1,
      ];
      for (const ni of nbs) {
        if (ni < 0 || seen[ni] || isBarrier(ground[ni])) continue;
        seen[ni] = 1;
        stack.push(ni);
      }
    }
    for (const i of filled) elev[i] = val;
  };

  // Northern Acropolis Terrace (Dev Center & Research Lab plateau: X: 32..56, Y: 1..17)
  for (let y = 1; y <= 17 && y < h; y++) {
    for (let x = 32; x <= 56 && x < w; x++) {
      if (!isBarrier(ground[y * w + x])) elev[y * w + x] = 2;
    }
  }
  flood(76, 30, 2); // Highland Tier 1 plateau (west)
  flood(87, 25, 2); // Highland Tier 1 plateau (east)
  flood(87, 12, 3); // Highland Summit Tier 2 sanctuary
  flood(16, 86, 2); // Ember Ridge Tier 1 Geothermal Hot-Spring Terrace
  flood(11, 82, 3); // Ember Ridge Tier 2 Volcanic Caldera & Groudon Summit Altar

  // Coastal Bluff Terrace: Town promenade side (east of bluff, Y: 30..53)
  for (let y = 30; y <= 53 && y < h; y++) {
    const bx = y < 35 ? 23 : y < 43 ? 24 : y < 51 ? 23 : 24;
    const maxEx = y <= 35 ? 30 : y >= 38 && y <= 48 ? 33 : 28;
    for (let x = bx + 2; x <= maxEx && x < w; x++) {
      if (!isBarrier(ground[y * w + x])) elev[y * w + x] = 2;
    }
  }

  return elev;
}

export function getFoundHiddenPokeballs(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(FOUND_POKEBALLS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((x): x is string => typeof x === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

export function markHiddenPokeballFound(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    const cur = getFoundHiddenPokeballs();
    cur.add(id);
    window.localStorage.setItem(FOUND_POKEBALLS_STORAGE_KEY, JSON.stringify([...cur]));
  } catch {
    // ignore storage quota errors
  }
}

export function getWestCoastWaterEdgeX(y: number): number {
  if (y > 65) return -1;
  if (y >= 60) {
    return Math.max(2, Math.round(10 - (y - 59) * 1.6));
  }
  if (y <= 7) {
    // Keep deep ocean berth open around SS Peeko Sailboat (6..8, 4..5)
    return 9 + (y >= 5 ? 1 : 0);
  }
  if (y >= 34 && y <= 39) {
    // Sheltered Olivine Marina Harbor Bay framing Kyogre (10..11, 34..35), Lugia (8..9, 38..39) & T-Head Pier (5..7, 35..38)!
    return y <= 35 ? 11 : 10;
  }
  // Multi-cove natural shoreline: North Pearl Cove (y=8..16), Coconut Cape Headland (y=19..30), & Boathouse Bay (y=40..50)!
  const coveWave =
    Math.sin(y * 0.27) * 2.4 +
    Math.cos(y * 0.13) * 1.6 +
    Math.sin(y * 0.53) * 0.8;
  return Math.max(8, Math.min(13, Math.round(10.4 + coveWave)));
}

export function getSouthRiverCenterY(x: number): number {
  return Math.round(71.2 + Math.sin((x - 10) * 0.11) * 2.5 + Math.cos(x * 0.05) * 0.9);
}

export function isInsideTownCore(x: number, y: number): boolean {
  return x >= 29 && x <= 68 && y >= 0 && y <= 57;
}

export interface GeneratedWorldFeatures {
  decorations: WorldDecoration[];
  extraSigns: Sign[];
  extraLamps: Lamp[];
}

export function applyLivingWorldGeography(
  w: number,
  h: number,
  ground: Uint8Array,
  collision: Uint8Array
): GeneratedWorldFeatures {
  const idx = (x: number, y: number) => y * w + x;
  const inBounds = (x: number, y: number) => x >= 0 && x < w && y >= 0 && y < h;

  const setTile = (x: number, y: number, tile: number, solid: boolean, allowCore = false) => {
    if (!inBounds(x, y)) return;
    if (!allowCore && isInsideTownCore(x, y)) return;
    ground[idx(x, y)] = tile;
    collision[idx(x, y)] = solid ? 1 : 0;
  };

  const fillRect = (
    x0: number,
    y0: number,
    rw: number,
    rh: number,
    tile: number,
    solid: boolean,
    allowCore = false
  ) => {
    for (let y = y0; y < y0 + rh; y++) {
      for (let x = x0; x < x0 + rw; x++) {
        setTile(x, y, tile, solid, allowCore);
      }
    }
  };

  const carveWindingTrail = (
    pts: ReadonlyArray<[number, number]>,
    radius: number,
    tile: number
  ) => {
    for (let s = 0; s < pts.length - 1; s++) {
      const [x0, y0] = pts[s];
      const [x1, y1] = pts[s + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.8));
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const cx = x0 + (x1 - x0) * t;
        const cy = y0 + (y1 - y0) * t;
        const rCeil = Math.ceil(radius);
        for (let dy = -rCeil; dy <= rCeil; dy++) {
          for (let dx = -rCeil; dx <= rCeil; dx++) {
            if (Math.hypot(dx, dy) <= radius) {
              const tx = Math.round(cx + dx);
              const ty = Math.round(cy + dy);
              if (!inBounds(tx, ty) || isInsideTownCore(tx, ty)) continue;
              const cur = ground[idx(tx, ty)];
              if (
                cur === Tile.WATER ||
                cur === Tile.SHALLOW_WATER ||
                cur === Tile.WATERFALL ||
                cur === Tile.CLIFF ||
                cur === Tile.CLIFF_STAIRS ||
                cur === Tile.BRIDGE
              ) {
                continue;
              }
              setTile(tx, ty, tile, false);
            }
          }
        }
      }
    }
  };

  // =========================================================================
  // 1. WEST ZONE: SCALLOPED CORAL BAYS, T-HEAD MARINA PIER, SURF OASIS & BOATHOUSE WHARF
  // =========================================================================
  for (let y = 0; y <= 65; y++) {
    const waterEdge = getWestCoastWaterEdgeX(y);
    const shoalW = 2 + (Math.sin(y * 0.37) > 0.15 ? 1 : 0) + (y >= 19 && y <= 28 ? 1 : 0);
    const shallowEdge = waterEdge + shoalW;
    const sandEdge =
      shallowEdge + 4 + Math.round(Math.sin(y * 0.29) * 1.8 + Math.cos(y * 0.17) * 1.1);

    for (let x = 0; x <= Math.min(28, sandEdge); x++) {
      if (x <= waterEdge) {
        setTile(x, y, Tile.WATER, true);
      } else if (x <= shallowEdge) {
        setTile(x, y, Tile.SHALLOW_WATER, true);
      } else if (y >= 2 && y <= 62) {
        setTile(x, y, Tile.SAND, false);
      }
    }
  }
  // Ensure Samurott's coastal promontory (14..15, 33..34) is dry golden sand overlooking Kyogre & Marina!
  fillRect(14, 33, 3, 2, Tile.SAND, false);
  // Natural Coral Tide-Pool on Coconut Cape Headland (13..14, 25..26)
  fillRect(13, 25, 2, 2, Tile.SHALLOW_WATER, true);

  // Offshore Coral Treasure Islet (X: 2..8, Y: 45..52) + Coral Relic Pedestal at (5, 47)
  for (let y = 45; y <= 52; y++) {
    for (let x = 2; x <= 8; x++) {
      const dist = Math.hypot((x - 5) / 2.8, (y - 48.5) / 3.2);
      if (dist <= 0.82) {
        setTile(x, y, Tile.SAND, false);
      } else if (dist <= 1.18) {
        setTile(x, y, Tile.SHALLOW_WATER, true);
      }
    }
  }
  setTile(5, 47, Tile.PLAZA, true); // Solid 1x1 Coral Relic Pedestal overlooking (5, 48) & (4, 48)

  // Whirl Islands Sanctum (X: 2..7, Y: 18..24) with Silver Wing Sea-Altar at (4..5, 19..20)
  for (let y = 18; y <= 24; y++) {
    for (let x = 2; x <= 7; x++) {
      const dist = Math.hypot((x - 4.5) / 2.6, (y - 21) / 2.9);
      if (dist <= 0.78) {
        setTile(x, y, Tile.SAND, false);
      } else if (dist <= 1.15) {
        setTile(x, y, Tile.SHALLOW_WATER, true);
      }
    }
  }
  fillRect(3, 20, 4, 3, Tile.PLAZA, false); // Walkable atoll sanctuary terrace (specifically 4..5, 21)
  fillRect(4, 19, 2, 2, Tile.PLAZA, true);  // Solid 2x2 Silver Wing Sea-Altar pedestal

  // Jagged Stepped Coastal Cliff Bluff framing West side of Town Core (X: 22..28, Y: 29..55)
  for (let x = 23; x <= 28; x++) {
    setTile(x, 29, Tile.CLIFF, true);
  }
  for (let y = 30; y <= 53; y++) {
    const cliffX = y < 34 ? 23 : y < 39 ? 24 : y < 46 ? 23 : y < 48 ? 24 : 23;
    setTile(cliffX, y, Tile.CLIFF, true);
    setTile(cliffX + 1, y, Tile.CLIFF, true);
  }
  fillRect(24, 54, 5, 2, Tile.CLIFF, true);

  fillRect(23, 36, 3, 2, Tile.CLIFF_STAIRS, false);
  fillRect(24, 46, 2, 2, Tile.CLIFF_STAIRS, false); // Grand East-West Artery West Bluff Stairs
  fillRect(20, 46, 4, 2, Tile.DIRT_PATH, false);    // Smooth sand/beach connector from Beach House Wharf (20,45) -> Bluff Stairs
  fillRect(26, 46, 9, 2, Tile.PATH, false, true);    // Stone terrace linking Stairs (25,46) -> Central Plaza Parthenon (34,46)
  fillRect(23, 49, 3, 2, Tile.CLIFF_STAIRS, false);
  fillRect(26, 36, 3, 2, Tile.PATH, false);
  fillRect(26, 49, 3, 2, Tile.PATH, false);

  // A. Olivine / Slateport T-Head Ocean Marina Pier (5..16, 35..38) + Shore Marina Plaza (16..18, 35..38)!
  fillRect(7, 36, 10, 2, Tile.BRIDGE, false); // Main pier spine (7..16, 36..37)
  fillRect(5, 35, 3, 4, Tile.BRIDGE, false);  // Western T-Head Observation Deck (5..7, 35..38 — clear of Kyogre 10,34 & Lugia 8,38!)
  fillRect(16, 35, 3, 4, Tile.PLAZA, false);  // Shore Harbor Timber-Stone Apron (16..18, 35..38)
  fillRect(17, 34, 2, 1, Tile.PLAZA, true);   // Solid 2x1 Harbor Master Ticket & Bait Kiosk (17..18, 34)!

  // B. Cerulean / Alola Beach Surf & Tiki Smoothie Oasis on Coconut Cape (16..20, 21..27)!
  fillRect(15, 21, 7, 7, Tile.SAND, false);
  fillRect(16, 23, 5, 5, Tile.PLAZA, false);  // Walkable 5x5 Woven Bamboo-Mat & Beach Volleyball Oasis (centered on 18, 25)!
  fillRect(17, 21, 3, 2, Tile.PLAZA, true);   // Solid 3x2 Thatched Tiki Coconut-Smoothie Hut!

  // C. Captain Briney's Boathouse Harbor Deck & Fisherman's Jetty (12..20, 40..45)!
  fillRect(15, 40, 6, 6, Tile.PLAZA, false);  // Walkable Driftwood & Cobble Wharf wrapping Outpost Boathouse (16..19, 40..43)
  fillRect(12, 41, 3, 2, Tile.BRIDGE, false); // 3x2 Fisherman's Timber Jetty jutting over turquoise bay!
  fillRect(15, 44, 2, 1, Tile.PLAZA, true);   // Solid 2x1 Drying Sea-Nets & Lobster Pots!
  fillRect(18, 44, 2, 1, Tile.PLAZA, true);   // Solid 2x1 Alolan Surfboard Rack & Harbor Barrels!

  // Winding S-Curve Coastal Sandy Trails
  carveWindingTrail(
    [
      [28, 27],
      [24, 26],
      [21.5, 21],
      [22.5, 13],
    ],
    1.25,
    Tile.DIRT_PATH
  );
  carveWindingTrail(
    [
      [24, 26],
      [20.5, 31],
      [19, 36.5],
      [16, 36.5],
    ],
    1.3,
    Tile.DIRT_PATH
  );
  fillRect(16, 36, 7, 2, Tile.DIRT_PATH, false);
  carveWindingTrail(
    [
      [21, 37],
      [21.2, 43.5],
      [20.5, 46.5],
      [21, 49.5],
      [22.5, 49.5],
    ],
    1.15,
    Tile.DIRT_PATH
  );

  // =========================================================================
  // 2. NORTH-EAST ZONE: SCULPTED MULTI-TIER MOUNTAIN MASSIF & STEPPED RIVER
  // =========================================================================
  for (let x = 72; x <= 95; x++) {
    const topY = x >= 80 && x <= 90 ? 3 : x >= 76 && x <= 93 ? 4 : 5;
    setTile(x, topY, Tile.CLIFF, true);
    if (topY === 3 && (x === 80 || x === 90)) setTile(x, 4, Tile.CLIFF, true);
    if (topY === 4 && (x === 76 || x === 93)) setTile(x, 5, Tile.CLIFF, true);
  }
  for (let y = 5; y <= 42; y++) {
    // Organic jagged mountain flank stepping every 3..5 tiles!
    const westFaceX =
      y < 9 ? 73 : y < 14 ? 72 : y < 19 ? 71 : y < 24 ? 72 : y < 30 ? 71 : y < 36 ? 72 : 73;
    setTile(westFaceX, y, Tile.CLIFF, true);
    setTile(westFaceX + 1, y, Tile.CLIFF, true);
    if (y === 9 || y === 14 || y === 19 || y === 24 || y === 30 || y === 36) {
      setTile(westFaceX + 2, y, Tile.CLIFF, true);
    }

    const eastFaceX = y < 11 ? 94 : y < 20 ? 95 : y < 28 ? 94 : y < 35 ? 95 : 94;
    setTile(eastFaceX, y, Tile.CLIFF, true);
    setTile(eastFaceX + 1, y, Tile.CLIFF, true);
    if (y === 12 || y === 22 || y === 33) {
      setTile(eastFaceX - 1, y, Tile.CLIFF, true);
    }
  }
  // Monumental 2-to-3 tile South Cliff Face with stepped crag buttresses breaking straight lines
  for (let x = 73; x <= 95; x++) {
    if ((x >= 73 && x <= 75) || (x >= 80 && x <= 81) || (x >= 86 && x <= 88) || (x >= 91 && x <= 95)) {
      setTile(x, 40, Tile.CLIFF, true);
    }
    if (x === 80 || x === 88 || x === 92) {
      setTile(x, 39, Tile.CLIFF, true);
    }
    setTile(x, 41, Tile.CLIFF, true);
    setTile(x, 42, Tile.CLIFF, true);
  }

  // Mt. Coronet Crystal Geode Mine & Fossil Excavation Outpost centered on walkable (75, 17)!
  fillRect(73, 14, 5, 2, Tile.CLIFF, true);  // Seamless 5x2 rock cliff wall backing the Mine Portal (74..76, 14..15)
  fillRect(73, 16, 5, 3, Tile.PLAZA, false); // Walkable 5x3 Quarry Rail Yard centered on (75, 17)!

  // Tier 2 Summit Sanctuary Crowned Mesa (X: 78..93, Y: 6..20)
  for (let y = 7; y <= 19; y++) {
    const lx = y <= 8 ? 79 : 78;
    const rx = y <= 7 ? 92 : 93;
    setTile(lx, y, Tile.CLIFF, true);
    setTile(rx, y, Tile.CLIFF, true);
  }
  for (let x = 79; x <= 92; x++) {
    const ny = x >= 82 && x <= 90 ? 6 : 7;
    setTile(x, ny, Tile.CLIFF, true);
    if (ny === 6 && (x === 82 || x === 90)) setTile(x, 7, Tile.CLIFF, true);
  }
  for (let x = 78; x <= 93; x++) {
    setTile(x, 19, Tile.CLIFF, true);
    if (x > 78 && x < 93) setTile(x, 20, Tile.CLIFF, true);
  }

  // Spear-Pillar Celestial Temple Platform (X: 84..90, Y: 8..16), Altar Dais (85..89, 7..8) & Stairs Approach!
  fillRect(84, 8, 7, 9, Tile.PLAZA, false);
  fillRect(85, 7, 5, 2, Tile.PLAZA, true); // Solid 5x2 Tri-Orb Sky Altar Pavilion at north apex!
  fillRect(85, 17, 3, 2, Tile.PLAZA, false); // Ceremonial stone approach from summit stairs
  fillRect(85, 19, 3, 2, Tile.CLIFF_STAIRS, false);

  // Natural Curved Alpine Spring on West Summit
  fillRect(80, 9, 3, 2, Tile.SHALLOW_WATER, true);
  fillRect(79, 11, 4, 8, Tile.WATER, true);
  setTile(79, 11, Tile.SHALLOW_WATER, true);
  setTile(82, 11, Tile.SHALLOW_WATER, true);
  fillRect(79, 19, 4, 2, Tile.WATERFALL, true);

  // Organic Meandering Mountain Creek across Tier 1 (smooth continuous curve!)
  for (let y = 21; y <= 40; y++) {
    const shift = Math.round(((y - 21) / 19) * 3 + Math.sin(y * 0.35) * 0.7);
    const sx = Math.max(79, Math.min(82, 79 + shift));
    setTile(sx, y, Tile.SHALLOW_WATER, true);
    setTile(sx + 1, y, Tile.WATER, true);
    setTile(sx + 2, y, Tile.WATER, true);
    setTile(sx + 3, y, Tile.SHALLOW_WATER, true);
  }
  fillRect(82, 41, 4, 2, Tile.WATERFALL, true);

  // Dragon's Den & Glacier Spring Pavilion Sanctuary centered on walkable (90, 28)!
  fillRect(88, 25, 5, 2, Tile.PLAZA, true);  // Solid 5x2 Two-Tier Azure-Jade Dragon Shrine Lodge
  fillRect(88, 27, 5, 4, Tile.PLAZA, false); // Walkable 5x4 Frosted Slate Dragon-Crest Courtyard (centered on 90, 28)
  fillRect(89, 31, 2, 1, Tile.PLAZA, false); // Stepping-stone approach to spring headwater
  fillRect(89, 32, 2, 1, Tile.PLAZA, true);  // Solid 2x1 Carved Dragon-Head Glacier Spring Spout feeding (89..90, 33)!

  // East Grotto Geothermal Alpine Onsen Glade (86..91, 33..38) & Subterranean Waterfall!
  fillRect(86, 31, 6, 8, Tile.GRASS, false);
  fillRect(87, 31, 1, 2, Tile.DIRT_PATH, false);   // Scenic mountain path south from Dragon's Den Courtyard (88, 30)
  fillRect(86, 33, 6, 5, Tile.PLAZA, false);       // Walkable 6x5 Frosted-Slate & Hinoki Alpine Onsen Deck (86..91, 33..37)!
  fillRect(88, 34, 2, 2, Tile.SHALLOW_WATER, true); // Steaming 2x2 Turquoise Mineral Hot-Spring Basin fed by Dragon Spout!
  setTile(89, 33, Tile.SHALLOW_WATER, true);       // Spring channel from spout (89..90, 32) into Onsen Basin!
  fillRect(88, 36, 2, 1, Tile.PLAZA, true);        // Solid 2x1 Hinoki-Cedar Footbath Towel Bench!
  fillRect(89, 38, 2, 3, Tile.WATER, true);        // Onsen overflow stream cascading to East Waterfall!
  fillRect(89, 41, 2, 2, Tile.WATERFALL, true);
  for (const [fx, fy] of [
    [86, 32], [91, 32], [86, 38], [87, 38], [91, 38],
    [74, 31], [74, 36], [78, 34], [79, 38],
  ]) {
    setTile(fx, fy, Tile.FLOWER, false);
  }

  // Tier 1 Stairs, Bridge, Winding Mountain Trails & East Avenue linking E-W Boulevard (69,46) -> Spear Torii Waterfall Foot
  fillRect(69, 25, 2, 2, Tile.DIRT_PATH, false);
  fillRect(71, 25, 2, 2, Tile.CLIFF_STAIRS, false);
  fillRect(76, 41, 3, 2, Tile.CLIFF_STAIRS, false);
  fillRect(79, 25, 5, 2, Tile.BRIDGE, false);

  carveWindingTrail([[68.5, 46], [73, 45.6], [76.5, 44.5], [77.5, 42.8]], 1.2, Tile.DIRT_PATH);

  carveWindingTrail([[73, 25.5], [76.5, 25.5], [78.5, 25.5]], 1.1, Tile.DIRT_PATH);
  carveWindingTrail([[76.5, 25.2], [76.5, 21.5], [75.5, 18.5]], 1.1, Tile.DIRT_PATH); // Quarry trail past Tyranitar up to Crystal Mine (75, 17)!
  carveWindingTrail([[76, 26], [75, 33], [77, 39.5]], 1.15, Tile.DIRT_PATH);
  carveWindingTrail([[84, 25.5], [86, 24], [86, 21]], 1.2, Tile.DIRT_PATH);
  carveWindingTrail([[86, 24], [90, 23], [90, 21.5]], 1.1, Tile.DIRT_PATH);
  carveWindingTrail([[85.5, 25], [86.8, 27.8], [88, 28.2]], 1.1, Tile.DIRT_PATH); // Scenic branch to Dragon's Den Pavilion (90, 28)!

  // =========================================================================
  // 3. SOUTH-EAST ZONE: MULTI-LOBE MIRROR LAKE & SAKURA ISLAND
  // =========================================================================
  const lakeLobes = [
    { cx: 85.5, cy: 46.8, rx: 7.4, ry: 4.8 },
    { cx: 77.5, cy: 60.5, rx: 7.6, ry: 8.4 },
    { cx: 87.2, cy: 62.5, rx: 6.8, ry: 9.0 },
    { cx: 80.5, cy: 68.5, rx: 6.4, ry: 5.0 },
  ];

  for (let y = 43; y <= 75; y++) {
    for (let x = 68; x <= 95; x++) {
      let minD = 99;
      for (const lb of lakeLobes) {
        const d = Math.hypot((x - lb.cx) / lb.rx, (y - lb.cy) / lb.ry);
        if (d < minD) minD = d;
      }
      if (minD <= 0.82) {
        setTile(x, y, Tile.WATER, true);
      } else if (minD <= 1.0) {
        setTile(x, y, Tile.SHALLOW_WATER, true);
      } else if (minD <= 1.12 && ground[idx(x, y)] === Tile.GRASS) {
        setTile(x, y, Tile.SAND, false);
      }
    }
  }
  fillRect(81, 43, 6, 3, Tile.WATER, true);
  fillRect(88, 43, 4, 3, Tile.SHALLOW_WATER, true);
  fillRect(89, 43, 2, 3, Tile.WATER, true);
  // Sculpted Waterfall Plunge Shoals & Pebble Bars at Foot of NE Mountain (79..92, 43..46)
  setTile(80, 43, Tile.SHALLOW_WATER, true);
  setTile(80, 44, Tile.SHALLOW_WATER, true);
  setTile(87, 43, Tile.SHALLOW_WATER, true);
  setTile(87, 44, Tile.SHALLOW_WATER, true);
  setTile(79, 44, Tile.SAND, false);

  // Organic Sakura Sanctum & Alto Mare Soul-Dew Island (X: 80..88, Y: 56..65, centered on 83, 61!)
  for (let y = 56; y <= 65; y++) {
    for (let x = 80; x <= 88; x++) {
      const d1 = Math.hypot((x - 83.6) / 4.3, (y - 60.5) / 4.4);
      const d2 = Math.hypot((x - 85.2) / 3.2, (y - 62.0) / 3.2);
      const d = Math.min(d1, d2);
      if (d <= 0.96) {
        setTile(x, y, Tile.GRASS, false);
      } else if (d <= 1.18) {
        setTile(x, y, Tile.SHALLOW_WATER, true);
      }
    }
  }
  fillRect(81, 59, 5, 4, Tile.PLAZA, false); // Walkable Pearl-Rose Courtyard centered on (83, 61)
  fillRect(83, 63, 2, 1, Tile.PLAZA, false); // South courtyard alcove
  fillRect(82, 57, 3, 2, Tile.PLAZA, true);  // Solid 3x2 Alto Mare Soul-Dew Marble Rotunda & Elder Sakura!
  fillRect(70, 60, 11, 2, Tile.BRIDGE, false);

  // =========================================================================
  // 4. WINDING SOUTHERN CRYSTAL RIVER, NATURAL PEBBLE SANDBARS & S-CURVE BOULEVARD
  // =========================================================================
  for (let x = 8; x <= 77; x++) {
    const cy = getSouthRiverCenterY(x);
    const northCove = x >= 31 && x <= 35 ? 1 : 0;
    const southCove = x >= 38 && x <= 42 ? 1 : 0;
    const wide = Math.sin(x * 0.23) > 0.25 ? 1 : 0;
    for (let ny = cy - 2 - wide - northCove; ny <= cy - 2 - wide; ny++) {
      setTile(x, ny, Tile.SHALLOW_WATER, true);
    }
    for (let ry = cy - 1 - wide; ry <= cy + 1; ry++) {
      setTile(x, ry, Tile.WATER, true);
    }
    setTile(x, cy + 2 + southCove, Tile.SHALLOW_WATER, true);
    if (southCove > 0) {
      setTile(x, cy + 2, Tile.WATER, true);
    }
    // Natural Golden River Point-Bars on inside bends (breaks straight canal look!)
    if ((x >= 26 && x <= 29) || (x >= 41 && x <= 43)) {
      setTile(x, cy + 3, Tile.SAND, false);
    }
    if (x >= 36 && x <= 39) {
      setTile(x, cy - 3 - wide, Tile.SAND, false);
    }
  }

  // Cozy Riverside Angler & Snorlax Berry Picnic Deck at (26..29, 65..67) beside Snorlax (24, 65)!
  fillRect(26, 65, 4, 3, Tile.PLAZA, false);
  fillRect(27, 65, 2, 1, Tile.PLAZA, true); // Solid 2x1 Giant Woven Berry Basket & Bamboo Fishing Rods!

  // Winding S-Curve Central Stone Boulevard (replaces dead-straight 46..49 ruler!)
  carveWindingTrail(
    [
      [47.5, 57],
      [46.5, 62],
      [47.5, 67],
    ],
    1.55,
    Tile.PATH
  );
  carveWindingTrail(
    [
      [47.5, 75],
      [48.5, 80],
      [47.0, 85],
      [47.5, 90],
    ],
    1.55,
    Tile.PATH
  );

  // 3 Iconic River Bridges
  const westBrY = getSouthRiverCenterY(22);
  fillRect(21, westBrY - 4, 3, 8, Tile.BRIDGE, false);

  const centBrY = getSouthRiverCenterY(47);
  fillRect(46, centBrY - 4, 4, 8, Tile.BRIDGE, false);

  // =========================================================================
  // 4b. CENTRAL BOULEVARD RHYTHM: MID-TOWN FLORAL ROND-POINT, ROUTE 201 GATEHOUSE & COMPASS CROSSROADS!
  // =========================================================================
  // 1. Mid-Town Oval Boulevard Rond-Point (X: 45..50, Y: 39..42) with 2x2 Central Floral Median (47..48, 40..41)
  fillRect(45, 39, 6, 4, Tile.PATH, false, true);
  setTile(45, 39, Tile.FLOWER, false, true);
  setTile(50, 39, Tile.FLOWER, false, true);
  setTile(45, 42, Tile.FLOWER, false, true);
  setTile(50, 42, Tile.FLOWER, false, true);
  fillRect(47, 40, 2, 2, Tile.PLAZA, true, true); // Solid 2x2 Floral & Antique Lamp Island (2 lanes left & right!)

  // 2. Town South Boundary Gatehouse Threshold (X: 45..50, Y: 57..58) — 4 center lanes stay 100% walkable!
  fillRect(46, 57, 4, 2, Tile.PATH, false, true);
  fillRect(45, 57, 1, 2, Tile.PLAZA, true, true); // West Gatehouse Tower Pillar
  fillRect(50, 57, 1, 2, Tile.PLAZA, true, true); // East Gatehouse Tower Pillar

  // 3. Route 201 Southern Crossroads Star-Compass Plaza (X: 46..49, Y: 81..84 — 100% walkable!)
  fillRect(46, 81, 4, 4, Tile.PLAZA, false);
  setTile(45, 80, Tile.FLOWER, false);
  setTile(50, 80, Tile.FLOWER, false);

  const eastBrY = getSouthRiverCenterY(64);
  fillRect(63, eastBrY - 4, 3, 8, Tile.BRIDGE, false);

  // Winding Organic Dirt Trails (S-curves instead of straight vertical/horizontal bars!)
  carveWindingTrail(
    [
      [21, 50],
      [23, 56],
      [20.5, 61.5],
      [22, westBrY - 4],
    ],
    1.3,
    Tile.DIRT_PATH
  );
  carveWindingTrail(
    [
      [32.5, 58],
      [30.5, 62.5],
      [25.5, 63.5],
      [21.5, 62.5],
    ],
    1.25,
    Tile.DIRT_PATH
  );
  carveWindingTrail(
    [
      [30.5, 62.5],
      [38.5, 64.5],
      [46, 63.5],
    ],
    1.25,
    Tile.DIRT_PATH
  );
  carveWindingTrail(
    [
      [22, westBrY + 4],
      [22.5, 78.5],
      [22.5, 83.0],
      [25.0, 83.5],
    ],
    1.15,
    Tile.DIRT_PATH
  );
  carveWindingTrail(
    [
      [34.5, 83.5],
      [40.5, 83.0],
      [46.5, 82.5],
    ],
    1.15,
    Tile.DIRT_PATH
  );
  carveWindingTrail(
    [
      [22.5, 79.0],
      [21.2, 82.5],
      [19.5, 82.5],
    ],
    1.15,
    Tile.DIRT_PATH
  );

  // East Lakeside & Botanical Winding Trails + Mirror Lake Sakura Tea Belvedere (69..75, 49..55)!
  carveWindingTrail([[65, 45], [70.5, 45.2], [77, 44]], 1.2, Tile.DIRT_PATH);
  // Tapered limestone stepping-stone transition bridging E-W boulevard (x = 68) into Spear Torii sandy bend
  for (const [dx, dy] of [
    [69, 45],
    [70, 46],
    [72, 45],
    [74, 45],
  ]) {
    setTile(dx, dy, Tile.DIRT_PATH, false);
  }
  for (const [sx, sy] of [
    [69, 46],
    [70, 45],
    [71, 46],
    [73, 45],
  ]) {
    setTile(sx, sy, Tile.PATH, false);
  }
  carveWindingTrail([[61, 55.5], [66, 56.5], [69.5, 58.5]], 1.2, Tile.DIRT_PATH);
  carveWindingTrail([[66, 56.5], [63.5, 62.5], [64, eastBrY - 4]], 1.25, Tile.DIRT_PATH);
  carveWindingTrail(
    [
      [64, eastBrY + 4],
      [64.8, 79.5],
      [64.2, 82.6],
      [56.0, 82.6],
      [49.5, 82.5],
    ],
    1.05,
    Tile.DIRT_PATH
  );
  // Slender Lakeside Promenade linking East River Bridge -> Tea Gazebo -> Private Pier -> Home Manor
  carveWindingTrail(
    [
      [64.5, 76.5],
      [70.5, 76.2],
      [76.5, 76.5],
      [82.5, 76.2],
      [84.5, 79.5],
      [87.5, 81.2],
      [92, 81.2],
    ],
    0.95,
    Tile.DIRT_PATH
  );
  // Slender SE Hamlet Lane connecting Home (91, 77), Village Well (85, 84) & Neighbour's House (86, 91)!
  carveWindingTrail(
    [
      [84.5, 79.8],
      [81.5, 84.5],
      [81.2, 90.5],
      [82.5, 94.2],
      [87.5, 94.2],
    ],
    0.95,
    Tile.DIRT_PATH
  );
  // Cozy 2-tile South Ranch & Ilex Torii Lane
  carveWindingTrail(
    [
      [65.0, 79.2],
      [66.2, 85.5],
      [73.0, 85.5],
      [81.5, 85.5],
    ],
    0.92,
    Tile.DIRT_PATH
  );
  fillRect(89, 80, 5, 2, Tile.PATH, false); // Home Manor front porch stone apron
  fillRect(84, 93, 4, 2, Tile.PATH, false); // Neighbour's House front stone apron

  // =========================================================================
  // 4c. TWINLEAF / PALLET LAKESIDE HAMLET POLISH AROUND HOME & NEIGHBOUR (Poin 5)!
  //     Private Mirror Lake Pier, Stone Village Well Green, Sunflower Kitchen Patch & Side Yard!
  // =========================================================================
  // 1. Private Lakeside Timber Fishing Pier jutting into South Mirror Lake (X: 83..84, Y: 69..73)
  fillRect(83, 69, 2, 5, Tile.BRIDGE, false);
  fillRect(82, 74, 4, 2, Tile.PLAZA, false);
  carveWindingTrail([[83.5, 74.5], [83.8, 77.2], [85.8, 80.8]], 0.9, Tile.DIRT_PATH);

  // 2. Village Well Courtyard Green between Home & Neighbour (X: 84..88, Y: 83..87)
  carveWindingTrail([[81.8, 85.5], [84, 86]], 0.9, Tile.DIRT_PATH);
  carveWindingTrail([[86, 81.8], [86, 83.2]], 0.9, Tile.DIRT_PATH);
  carveWindingTrail([[85.5, 87.6], [85.5, 88.6]], 0.9, Tile.DIRT_PATH);
  fillRect(84, 84, 4, 4, Tile.PLAZA, false);
  fillRect(85, 84, 2, 2, Tile.PLAZA, true); // Solid 2x2 Covered Stone Village Well!

  // 3. Home Manor Sunny Sunflower & Pumpkin Homestead Patch (X: 90..93, Y: 84..86) + Neighbour Side Garden!
  fillRect(89, 83, 5, 5, Tile.GRASS, false);
  fillRect(90, 84, 3, 2, Tile.DIRT_PATH, true); // Solid 3x2 Raised Sunflower & Pumpkin Kitchen Garden!
  fillRect(89, 90, 5, 4, Tile.GRASS, false);
  for (const [fx, fy] of [
    [81, 74], [85, 73], [88, 83], [89, 86], [93, 86],
    [89, 90], [90, 90], [91, 90], [82, 90], [82, 92], [92, 93],
  ]) {
    setTile(fx, fy, Tile.FLOWER, false);
  }

  // =========================================================================
  // 4d. PASTORAL VILLAGE EXPANSION: POKÉMON DAY CARE RANCH (73, 82),
  //     LAKESIDE TEA GAZEBO & ROWBOAT WHARF (74, 75), & APRICORN APIARY (77, 89)!
  // =========================================================================
  // A. South Mirror Lake Cove, Cedar Rowboat Wharf (73..75, 73..74) & Hexagonal Tea Gazebo (69..71, 73..74)
  fillRect(67, 73, 14, 3, Tile.GRASS, false);
  fillRect(72, 71, 5, 1, Tile.WATER, true);         // Deep cove water for moored rowboat
  fillRect(72, 72, 5, 1, Tile.SHALLOW_WATER, true); // Crystal shallows lapping against wharf
  fillRect(73, 73, 3, 2, Tile.BRIDGE, false);       // Walkable 3x2 Lakeside Rowboat Mooring Wharf!
  fillRect(69, 75, 8, 1, Tile.PLAZA, false);        // Walkable Lakeside Flagstone Tea Promenade (69..76, 75)
  fillRect(69, 73, 3, 2, Tile.PLAZA, true);         // Solid 3x2 Lakeside Matcha Tea Gazebo!
  setTile(68, 75, Tile.FLOWER, false);
  setTile(77, 75, Tile.FLOWER, false);

  // B. Pokémon Day Care Cottage & Sunny Clover Paddock (X: 68..79, Y: 79..84, centered on 73, 82!)
  fillRect(68, 79, 12, 6, Tile.GRASS, false);
  fillRect(72, 81, 3, 4, Tile.PLAZA, false);        // Walkable Ranch Forecourt & South Gate (72..74, 81..84)
  fillRect(71, 79, 4, 2, Tile.PLAZA, true);         // Solid 4x2 Pokémon Day Care Cottage (door faces 72..73, 81)!
  for (const [fx, fy] of [
    [70, 80], [71, 82], [75, 80], [76, 82], [78, 82], [67, 81], [67, 83], [80, 81],
  ]) {
    setTile(fx, fy, Tile.FLOWER, false);
  }

  // C. Kurt's Apricorn & Combee Honeybee Orchard between Ilex Shrine & Neighbour (X: 75..80, Y: 87..91)
  fillRect(75, 87, 6, 5, Tile.GRASS, false);
  fillRect(76, 89, 3, 1, Tile.PLAZA, false);        // Walkable Orchard Flagstones centered on (77, 89)!
  setTile(78, 88, Tile.PLAZA, false);               // North-East walk-in stone from Y=86 lane
  setTile(78, 87, Tile.DIRT_PATH, false);
  setTile(78, 86, Tile.DIRT_PATH, false);
  fillRect(76, 90, 3, 2, Tile.DIRT_PATH, false);    // South orchard walk linking to Ilex-Neighbour lane!
  for (const [fx, fy] of [
    [76, 87], [77, 87], [79, 87], [75, 89], [75, 90], [79, 90], [80, 89],
  ]) {
    setTile(fx, fy, Tile.FLOWER, false);
  }

  // SW Neon Game Corner Plaza (21..33, 90..97) & Pokéathlon Adventure Park Trails!
  fillRect(21, 90, 2, 8, Tile.PLAZA, false);
  fillRect(31, 90, 3, 8, Tile.PLAZA, false);
  fillRect(21, 95, 13, 3, Tile.PLAZA, false);
  fillRect(31, 91, 2, 2, Tile.PLAZA, true); // Solid 2x2 Game Corner Prize Exchange Booth!
  fillRect(21, 92, 1, 2, Tile.PLAZA, true); // Solid 1x2 Twin Gachapon Capsule Machines!
  carveWindingTrail(
    [
      [22.0, 83.5],
      [21.8, 87.5],
      [21.8, 90.5],
    ],
    1.05,
    Tile.DIRT_PATH
  );
  carveWindingTrail(
    [
      [33.5, 95.2],
      [38.5, 94.5],
      [43.5, 93.5],
    ],
    1.15,
    Tile.DIRT_PATH
  );

  // =========================================================================
  // 5. CYBER-RUNIC DIGI-WORLD DIMENSIONAL GATE PLAZA & CENTRAL STONE BOULEVARD
  // =========================================================================
  fillRect(43, 90, 10, 7, Tile.PLAZA, false);
  fillRect(46, 79, 4, 18, Tile.PATH, false); // Keep Central Stone Boulevard 100% crisp cobble through Compass!
  fillRect(46, 81, 4, 4, Tile.PLAZA, false); // Clean 4x4 Star-Compass Crossroads Stone Base!
  fillRect(47, 90, 3, 7, Tile.PLAZA, false); // Central Dimensional Processional Runner to Digi-Gate!

  // =========================================================================
  // 5b. EMBER RIDGE CALDERA, GROUDON SUMMIT ALTAR & GEOTHERMAL HOT SPRINGS (X: 5..19, Y: 79..91)
  //     Replaces the old dead-end cliff block around (12, 84) with a climbable 2-tier
  //     Sinnoh/Hoenn volcanic landmark featuring stairs, magma crater, cavern & hot spring!
  // =========================================================================
  // Clear entire massif footprint to fresh meadow grass first
  fillRect(5, 79, 14, 13, Tile.GRASS, false);

  // A. Tier 1 Outer Cliff Ring (encloses X: 6..17, Y: 80..89 at elev = 2)
  fillRect(6, 79, 12, 1, Tile.CLIFF, true);   // North Rim (Y: 79)
  fillRect(5, 80, 1, 12, Tile.CLIFF, true);   // West Rim (X: 5)
  setTile(6, 80, Tile.CLIFF, true);           // Stepped NW crag corner
  fillRect(18, 80, 1, 12, Tile.CLIFF, true);  // East Rim (X: 18)
  setTile(17, 80, Tile.CLIFF, true);          // Stepped NE crag corner
  fillRect(5, 90, 14, 2, Tile.CLIFF, true);   // Monumental 2-Tile South Rock Face (Y: 90..91)

  // Tier 1 Widened 3-Tile Entrance Staircase on East Flank (X: 18..19, Y: 82..84)
  fillRect(18, 82, 2, 3, Tile.CLIFF_STAIRS, false);
  fillRect(20, 82, 2, 3, Tile.DIRT_PATH, false);

  // B. Tier 2 Inner Summit Sanctuary (encloses X: 8..14, Y: 80..83 at elev = 3)
  fillRect(7, 80, 1, 6, Tile.CLIFF, true);    // Inner West Rim (X: 7)
  fillRect(15, 80, 1, 6, Tile.CLIFF, true);   // Inner East Rim (X: 15)
  fillRect(7, 84, 9, 2, Tile.CLIFF, true);    // Inner 2-Tile South Rock Face (Y: 84..85)
  fillRect(11, 84, 2, 2, Tile.CLIFF_STAIRS, false); // Central Summit Staircase right on (11..12, 84..85)!

  // Summit Basalt Altar Plaza & Solid 3x3 Bubbling Magma Crater (X: 8..10, Y: 80..82)
  fillRect(8, 80, 7, 4, Tile.PLAZA, false);
  fillRect(8, 80, 3, 3, Tile.PLAZA, true);    // Solid collision on molten magma crater!

  // C. Tier 1 Geothermal Promenade, Lavaridge Hot Spring Pool & Wildflowers
  fillRect(16, 81, 2, 6, Tile.DIRT_PATH, false);
  fillRect(9, 86, 9, 1, Tile.DIRT_PATH, false);
  fillRect(8, 87, 4, 1, Tile.DIRT_PATH, false);
  // Steaming Turquoise Geothermal Hot Spring (X: 13..16, Y: 87..88)
  fillRect(13, 87, 4, 2, Tile.SHALLOW_WATER, true);
  fillRect(14, 87, 2, 2, Tile.WATER, true);
  // Wildflowers around the hot spring & western overlook
  setTile(6, 87, Tile.FLOWER, false);
  setTile(6, 88, Tile.FLOWER, false);
  setTile(8, 89, Tile.FLOWER, false);
  setTile(17, 88, Tile.FLOWER, false);

  // =========================================================================
  // 5b-bis. STARLIGHT EMBER-CRYSTAL GLADE, GEOTHERMAL CASCADE & FORGE SANCTUARY AT (10, 95)
  //         Nestled directly south of Ember Ridge Cliff & linked seamlessly to Arcade Neon Plaza!
  // =========================================================================
  fillRect(3, 92, 18, 6, Tile.GRASS, false);

  // Sculpted Geothermal Cascade Plunge Lagoon on West Edge (X: 5..7, Y: 92..93) fed by Cliff Cascade (6..7, 90..91)!
  setTile(5, 92, Tile.WATER, true);
  setTile(6, 92, Tile.WATER, true);
  setTile(7, 92, Tile.SHALLOW_WATER, true);
  setTile(5, 93, Tile.WATER, true);
  setTile(6, 93, Tile.SHALLOW_WATER, true);
  setTile(7, 93, Tile.SHALLOW_WATER, true);

  // Widened 3-Tile Cobblestone & Warm Earth Promenade connecting Arcade Neon Plaza (21, 93..95) + North Foothill Path -> Ember Forge Glade!
  fillRect(16, 93, 6, 3, Tile.PATH, false);
  carveWindingTrail(
    [
      [19.5, 94.2],
      [20.2, 90.5],
      [21.5, 88.5],
    ],
    0.95,
    Tile.DIRT_PATH
  );

  // Wildflowers framing the sunlit sanctuary clearing & buffered south margin (Y = 97 clear of props!)
  for (const [fx, fy] of [
    [8, 92], [13, 92], [15, 92], [17, 96], [6, 97], [11, 97], [15, 97],
  ]) {
    setTile(fx, fy, Tile.FLOWER, false);
  }

  // Clean meadow transitions (removed legacy floating one-way jump-ledge bars across open grass!)

  // =========================================================================
  // 5d. CELESTIAL SUNDIAL & STARLIGHT REFLECTION SANCTUARY AT (41, 53)
  //     Aligned along the Cosmic Meridian (Arceus 41,13 -> Solgaleo 41,25 -> Lunala 41,49)!
  // =========================================================================
  fillRect(37, 50, 8, 7, Tile.GRASS, false, true);

  // Crystal Starlight Reflection Moat framing the Sundial Plaza (X: 38..44, Y: 51..56)
  for (const wy of [51, 52, 54, 55]) {
    const t = wy === 51 || wy === 55 ? Tile.SHALLOW_WATER : Tile.WATER;
    setTile(38, wy, t, true, true);
    setTile(44, wy, t, true, true);
  }
  setTile(39, 56, Tile.SHALLOW_WATER, true, true);
  setTile(40, 56, Tile.WATER, true, true);
  setTile(42, 56, Tile.WATER, true, true);
  setTile(43, 56, Tile.SHALLOW_WATER, true, true);

  // 5x5 Astral Marble Sundial Island centered on (41, 53)!
  fillRect(39, 51, 5, 5, Tile.PLAZA, false, true);
  fillRect(40, 52, 3, 2, Tile.PLAZA, true, true); // Solid 3x2 Celestial Sundial Pedestal right on (41, 53)!

  // 4-Way Bridges & Promenades linking Fountain (W), Lunala Crosswalk (N), Main Blvd (E) & South Route (S)
  fillRect(40, 47, 3, 4, Tile.PATH, false, true);   // North Astral Promenade beneath Lunala (41, 49)
  setTile(38, 53, Tile.BRIDGE, false, true);        // West Footbridge
  fillRect(35, 53, 3, 1, Tile.PATH, false, true);   // West Link to Fountain Rotunda
  setTile(44, 53, Tile.BRIDGE, false, true);        // East Footbridge
  fillRect(45, 53, 2, 1, Tile.PATH, false, true);   // East Link to Main Town Boulevard
  setTile(41, 56, Tile.BRIDGE, false, true);        // South Footbridge
  fillRect(41, 57, 1, 5, Tile.DIRT_PATH, false, true); // South Garden Vista Trail to Route 201

  for (const [fx, fy] of [
    [37, 51], [37, 55], [45, 51], [45, 54],
  ]) {
    setTile(fx, fy, Tile.FLOWER, false, true);
  }

  // =========================================================================
  // 5e. FLOAROMA WINDMILL & HONEY-BLOSSOM MEADOW AT (56, 60)
  //     Pastoral Sinnoh/HGSS Windmill Sanctuary between Contest Stage, Main Blvd & Mirror Lake!
  // =========================================================================
  fillRect(50, 57, 13, 7, Tile.GRASS, false);

  // 4-Way Garden Trails & Flagstone Windmill Forecourt centered on (56, 60)
  fillRect(54, 60, 5, 2, Tile.PLAZA, false);
  fillRect(55, 62, 3, 1, Tile.PLAZA, false);
  fillRect(55, 58, 3, 2, Tile.PLAZA, true); // Solid 3x2 Floaroma Windmill Tower Base (doorway faces 56, 60)!
  fillRect(53, 56, 2, 5, Tile.DIRT_PATH, false); // NW Garden Walk from Contest Street
  fillRect(58, 56, 2, 5, Tile.DIRT_PATH, false); // NE Garden Walk from Contest Street
  fillRect(55, 62, 2, 4, Tile.DIRT_PATH, false); // South Gateway Walk through Ledge to Tall Grass
  carveWindingTrail([[47.5, 60.5], [51, 60.8], [54, 60.8]], 1.15, Tile.DIRT_PATH);
  carveWindingTrail([[58.5, 60.8], [61.5, 60.2], [64.5, 58.8]], 1.15, Tile.DIRT_PATH);

  // Crystal Mill-Pond & Rainbow Floaroma Flower Stripes
  fillRect(61, 61, 2, 2, Tile.SHALLOW_WATER, true);
  setTile(62, 62, Tile.WATER, true);
  for (const [fx, fy] of [
    [50, 58], [51, 58], [52, 58], [50, 59], [51, 59], [52, 59],
    [50, 62], [51, 62], [52, 62], [51, 63], [52, 63],
    [60, 58], [61, 58], [60, 59], [61, 59],
    [60, 62], [60, 63], [61, 63],
  ]) {
    setTile(fx, fy, Tile.FLOWER, false);
  }

  // =========================================================================
  // 5f. CRYSTAL RIVER WATERMILL & ANGLER'S LANTERN WHARF AT (56, 74)
  //     Scenic HGSS/Unova Riverside Waterwheel Lodge & Over-Water Fishing Pier!
  // =========================================================================
  fillRect(51, 72, 12, 6, Tile.GRASS, false);

  // Millrace River Inlet feeding the Waterwheel along Y = 71
  fillRect(53, 71, 6, 1, Tile.WATER, true);
  setTile(52, 71, Tile.SHALLOW_WATER, true);
  setTile(54, 72, Tile.SHALLOW_WATER, true);

  // Flagstone Courtyard centered right on (56, 74) & Solid 3x2 Watermill Lodge Base at (55..57, 72..73)
  fillRect(54, 74, 5, 3, Tile.PLAZA, false);
  fillRect(55, 72, 3, 2, Tile.PLAZA, true); // Doorway opens directly onto walkable (56, 74)!

  // Over-Water Timber Angler's Wharf jutting into Crystal River (X: 59..61, Y: 71..73)
  fillRect(59, 71, 3, 3, Tile.BRIDGE, false);
  fillRect(59, 74, 2, 2, Tile.PLAZA, false);

  // 3-Way Riverbank Trails (West to Crystal Arch Bridge, East to Timber Bridge, South through Ledge)
  carveWindingTrail([[48.5, 74.5], [51.5, 74.5], [54, 74.5]], 1.15, Tile.DIRT_PATH);
  carveWindingTrail([[58.5, 74.5], [61.5, 74.5], [64, 74.5]], 1.15, Tile.DIRT_PATH);
  fillRect(55, 76, 2, 6, Tile.DIRT_PATH, false);

  for (const [fx, fy] of [
    [52, 73], [53, 73], [52, 76], [53, 77], [60, 76], [61, 76],
  ]) {
    setTile(fx, fy, Tile.FLOWER, false);
  }

  // =========================================================================
  // 5g. TIDAL SEA-GLASS ARCH & ACROPOLIS WATERFALL GROTTO AT (27, 19)
  //     Connects Dev Center West Lotus Moat via a Cliff Cascade into a Sea-Glass Sanctuary!
  // =========================================================================
  fillRect(24, 16, 6, 9, Tile.GRASS, false, true);  // West of X=30..31 cliff!
  fillRect(30, 20, 5, 5, Tile.GRASS, false, true);  // South of Y=18..19 cliff!

  // Extend Dev Center West Lotus Moat 1 tile south (32..34, 17) & cascade down Cliff (32..33, 18..19)!
  setTile(32, 17, Tile.WATER, true, true);
  setTile(33, 17, Tile.WATER, true, true);
  setTile(34, 17, Tile.SHALLOW_WATER, true, true);
  fillRect(32, 18, 2, 2, Tile.WATERFALL, true, true);

  // Crystal Plunge Lagoon at Foot of Acropolis Cliff (X: 30..34, Y: 20..22)
  fillRect(30, 20, 5, 3, Tile.SHALLOW_WATER, true, true);
  fillRect(31, 20, 3, 2, Tile.WATER, true, true);

  // 5x3 Star-Coral Sanctuary Courtyard centered on walkable (27, 19) + 3x2 Tidal Arch at (26..28, 17..18)!
  fillRect(25, 19, 5, 3, Tile.PLAZA, false, true);
  fillRect(26, 17, 3, 2, Tile.PLAZA, true, true); // Archway frames (27, 19) directly in front!

  // Scenic Trails linking West Coastal Trail (22, 19.5) & South Town Promenade (29.5, 26.5) past Koraidon!
  carveWindingTrail([[22, 19.5], [24.8, 19.5]], 1.15, Tile.DIRT_PATH);
  carveWindingTrail([[27, 21.8], [27.5, 24.5], [29.5, 26.5]], 1.2, Tile.DIRT_PATH);

  for (const [fx, fy] of [
    [24, 21], [25, 22], [30, 23], [31, 23],
  ]) {
    setTile(fx, fy, Tile.FLOWER, false, true);
  }

  // =========================================================================
  // 5h. NEWMOON CRESCENT ISLAND & DARKRAI SANCTUARY AT (12, 72) (X: 5..20, Y: 66..78)
  //     Replaces the blunt vertical river cut-off at X=8 with a mystical Crescent Lagoon,
  //     Moonstone Island for Darkrai (13, 74), North/South Bridges & West Lunar Pier!
  // =========================================================================
  fillRect(6, 66, 14, 13, Tile.GRASS, false);

  // Rounded Crescent Lagoon Basin blending seamlessly into the Crystal River at X=18..20!
  for (let y = 68; y <= 76; y++) {
    for (let x = 6; x <= 19; x++) {
      const d = Math.hypot((x - 12.6) / 6.6, (y - 72.2) / 4.3);
      if (d <= 0.84 || (x >= 17 && y >= 72 && y <= 75)) {
        setTile(x, y, Tile.WATER, true);
      } else if (d <= 1.04 || (x >= 17 && (y === 71 || y === 76))) {
        setTile(x, y, Tile.SHALLOW_WATER, true);
      }
    }
  }

  // Rounded Oval Newmoon Sanctum Island (X: 10..15, Y: 70..75) centered on walkable (12, 72)!
  fillRect(11, 70, 4, 6, Tile.PLAZA, false);
  fillRect(10, 71, 6, 4, Tile.PLAZA, false);
  setTile(10, 70, Tile.SHALLOW_WATER, true);
  setTile(15, 70, Tile.PLAZA, false); // Connects cleanly to North-East Bridge (14..15, 68..69)!
  setTile(10, 75, Tile.SHALLOW_WATER, true);
  setTile(15, 75, Tile.SHALLOW_WATER, true);

  // Solid 3x2 Newmoon Sanctuary Pavilion Base at (11..13, 70..71) — doorway/altar faces (12, 72)!
  fillRect(11, 70, 3, 2, Tile.PLAZA, true);

  // North-East Bridge (14..15, 68..69), South-West Bridge (11..12, 76) & West Lunar Pier (8..9, 72..73)
  fillRect(14, 68, 2, 2, Tile.BRIDGE, false);
  fillRect(11, 76, 2, 1, Tile.BRIDGE, false);
  fillRect(8, 72, 2, 2, Tile.BRIDGE, false);

  // Scenic North & South Lagoon Trails connecting to West River Bridge (X=21) & Ember Ridge!
  carveWindingTrail([[21, 67.2], [17.5, 66.8], [14.5, 67.2]], 1.15, Tile.DIRT_PATH);
  carveWindingTrail([[11.5, 77.5], [16.5, 77.8], [21.5, 78.0]], 1.15, Tile.DIRT_PATH);

  // Luminous Lunar Wildflowers along North & South Lagoon Shores
  for (const [fx, fy] of [
    [9, 67], [10, 67], [11, 67], [16, 66], [17, 66],
    [7, 76], [8, 77], [9, 77], [14, 77], [15, 77], [18, 77],
  ]) {
    setTile(fx, fy, Tile.FLOWER, false);
  }

  // =========================================================================
  // 5i. SHINING GLITTER LIGHTHOUSE & MARITIME COMPASS BELVEDERE AT (27, 32)
  //     Perched atop the Western Sea-Cliff Promontory (X: 25..30, Y: 30..35, elev = 2)
  //     overlooking Sunset Pier, Offshore Coral Islet, Kyogre & Lugia!
  // =========================================================================
  // Clear only east of the jagged cliff wall (X=25..30 on Y=30..33, X=26..30 on Y=34..35)
  fillRect(25, 30, 6, 4, Tile.GRASS, false, true);
  fillRect(26, 34, 5, 2, Tile.GRASS, false, true);

  // Dressed Flagstone Lighthouse Belvedere Courtyard centered on walkable (27, 32)!
  fillRect(26, 32, 4, 4, Tile.PLAZA, false, true); // Walkable terrace (26..29, 32..35) -> joins Y=36 PATH!
  setTile(29, 31, Tile.PLAZA, false, true);
  fillRect(26, 30, 3, 2, Tile.PLAZA, true, true);  // Solid 3x2 Olivine/Glitter Lighthouse Base (door faces 27, 32)!
  carveCobbleEastLink: {
    // Connect Lighthouse East Apron smoothly toward Seaside Gazebo & West Town Lane
    setTile(30, 32, Tile.PATH, false, true);
    setTile(31, 32, Tile.PATH, false, true);
    setTile(32, 32, Tile.PATH, false, true);
    setTile(33, 32, Tile.PATH, false, true);
    setTile(34, 32, Tile.PATH, false, true);
    break carveCobbleEastLink;
  }

  for (const [fx, fy] of [
    [29, 30], [30, 30], [30, 31], [30, 34], [30, 35],
  ]) {
    setTile(fx, fy, Tile.FLOWER, false, true);
  }

  // =========================================================================
  // 5i-2. POSEIDON TRIDENT AQUEDUCT PALACE, INFINITY CASCADE & CLIFF SPILLWAY AT (28, 43)
  //       & RANGER CAMP CLEARING AT (30..36, 74..79)
  // =========================================================================
  // A. Imperial Trident Aqueduct (26..30, 38..39), Sunken Infinity Pools, Central Mosaic Island (26..30, 42..44),
  //    Empoleon Throne Dais (31..32, 39..40), & West Sea-Cliff Waterfall Plunge Lagoon (21..22, 42..43)!
  fillRect(26, 38, 8, 10, Tile.GRASS, false, true);
  fillRect(25, 39, 1, 7, Tile.GRASS, false, true);  // Keep cliff at (24..25, 38) & (24..25, 46..47) intact!

  // 1. Solid 5x2 Greco-Sinnoh Marble & Sapphire Aqueduct Palace at (26..30, 38..39)
  fillRect(26, 38, 5, 2, Tile.PLAZA, true, true);
  // Royal Marble Throne Dais for Empoleon at (31..32, 39..41)
  fillRect(31, 39, 2, 3, Tile.PLAZA, false, true);

  // 2. Sunken Sapphire Infinity Basin (North Pool Y=40..41 & South Pool Y=45)
  fillRect(26, 40, 5, 2, Tile.WATER, true, true);
  setTile(26, 40, Tile.SHALLOW_WATER, true, true);
  setTile(30, 40, Tile.SHALLOW_WATER, true, true);
  fillRect(28, 40, 1, 2, Tile.PLAZA, false, true);  // Walkable North Marble Bridge to Trident Portal!

  fillRect(26, 45, 5, 1, Tile.WATER, true, true);
  setTile(26, 45, Tile.SHALLOW_WATER, true, true);
  setTile(30, 45, Tile.SHALLOW_WATER, true, true);
  setTile(28, 45, Tile.PLAZA, false, true);         // Walkable South Marble Bridge!

  // 3. Central 5x3 Walkable Imperial Trident Mosaic Island (26..30, 42..44, centered on 28, 43!)
  //    + East Promenade Link (31..34, 42..44) + South Promenade & Steps (26..30, 46 & 28..29, 47..48)!
  fillRect(26, 42, 5, 3, Tile.PLAZA, false, true);
  fillRect(31, 42, 4, 3, Tile.PATH, false, true);
  fillRect(31, 45, 2, 1, Tile.PLAZA, false, true);
  fillRect(26, 46, 5, 1, Tile.PLAZA, false, true);
  fillRect(28, 47, 2, 2, Tile.PATH, false, true);

  // 4. West Cliff Waterfall Weir Channel (25, 42..43), Plunge Tide-Pool (22, 41..44) & Coastal Boardwalk (21, 41..44)!
  fillRect(25, 42, 1, 2, Tile.WATER, true, true);
  setTile(22, 41, Tile.SHALLOW_WATER, true);
  setTile(22, 42, Tile.WATER, true);
  setTile(22, 43, Tile.WATER, true);
  setTile(22, 44, Tile.SHALLOW_WATER, true);
  fillRect(21, 41, 1, 4, Tile.BRIDGE, false); // Scenic cedar footbridge past Boathouse (16..19, 40..43) & Waterfall!

  // Framing Coastal Wildflowers around the Sanctuary
  for (const [fx, fy] of [
    [25, 39], [25, 40], [25, 45], [33, 39], [33, 40], [26, 47], [30, 47],
  ]) {
    setTile(fx, fy, Tile.FLOWER, false, true);
  }

  // B. Viridian Route Ranger Outpost Terrace (25..36, 77..79), Pokéathlon Adventure Park (25..34, 81..87),
  //    & Mirror Lake Sakura Tea Belvedere around Outpost Pavilion (69..76, 48..55)!
  fillRect(24, 74, 14, 15, Tile.GRASS, false);
  fillRect(25, 77, 12, 3, Tile.PLAZA, false);      // Walkable 12x3 Cedar-Stone Ranger Camp Terrace!
  fillRect(30, 80, 2, 2, Tile.DIRT_PATH, false);   // North gateway linking Campfire Terrace -> Pokéathlon Track!
  fillRect(25, 82, 10, 6, Tile.PLAZA, false);      // Walkable 10x6 Pokéathlon Clay Track & Turf Infield (centered on 29, 84)!
  fillRect(28, 81, 2, 1, Tile.PLAZA, true);        // Solid 2x1 Substitute Doll Archery / Agility Targets!
  fillRect(32, 81, 2, 1, Tile.PLAZA, true);        // Solid 2x1 Pokéathlon Trophy & Aprijuice Stand!
  fillRect(31, 88, 2, 2, Tile.DIRT_PATH, false);   // South Park Walk straight into Arcade Neon Promenade (31..33, 90)!
  fillRect(35, 83, 4, 2, Tile.DIRT_PATH, false);   // Seamless East Park Gate link to Star-Compass Trail!
  fillRect(40, 85, 4, 3, Tile.PLAZA, false);       // Titan Rune Pedestal Clearing framing Regigigas (41, 85)!
  setTile(40, 84, Tile.DIRT_PATH, false);
  for (const [fx, fy] of [
    [30, 76], [36, 75], [36, 78], [26, 81], [27, 81], [34, 81],
    [24, 82], [24, 87], [35, 82], [35, 86], [39, 86], [44, 86],
  ]) {
    setTile(fx, fy, Tile.FLOWER, false);
  }

  // C. Mirror Lake Sakura Tea Belvedere & Over-Water Viewing Balcony (68..77, 48..55 around Outpost Pavilion 70, 50)!
  fillRect(69, 48, 6, 8, Tile.GRASS, false);
  fillRect(68, 51, 2, 2, Tile.PATH, false, true);  // Seamless stone promenade from Contact Patio (60..68, 48..55)!
  fillRect(69, 49, 5, 6, Tile.PLAZA, false);       // Walkable Kyoto Limestone & Raked-Sand Tea Courtyard (69..73, 49..54)!
  fillRect(74, 50, 4, 5, Tile.SHALLOW_WATER, true); // Crystal Mirror Lake cove lapping right beneath the pavilion!
  fillRect(76, 51, 2, 3, Tile.WATER, true);
  fillRect(74, 51, 2, 4, Tile.BRIDGE, false);      // Over-water 2x4 Cedar Tea Viewing Balcony jutting into Mirror Lake!
  fillRect(70, 55, 2, 2, Tile.DIRT_PATH, false);   // South lakeside garden walk
  for (const [fx, fy] of [
    [69, 48], [73, 48], [72, 55], [73, 55],
  ]) {
    setTile(fx, fy, Tile.FLOWER, false);
  }

  // =========================================================================
  // 5j. ROYAL CRYSTAL ORANGERIE & SUNKEN BOTANICAL LOTUS PARTERRE AT (53, 80) (X: 50..62, Y: 76..81)
  //     Unites the Conservatory & former Ledge Lawn into a grand Victorian Glass Palace & Rose Fountain!
  // =========================================================================
  fillRect(50, 76, 6, 1, Tile.GRASS, false);  // Clean emerald lawn backing the Crystal Dome!
  fillRect(50, 77, 13, 5, Tile.GRASS, false);
  fillRect(50, 79, 12, 3, Tile.PLAZA, false); // Walkable 12x3 Rose-Marble & Terracotta Parterre (50..61, 79..81)!
  fillRect(56, 77, 1, 2, Tile.DIRT_PATH, false); // Garden walk north to Crystal River Watermill (56, 76)!
  fillRect(62, 80, 2, 1, Tile.DIRT_PATH, false); // East parterre gate walk to Riverside Trail (64, 80)!
  fillRect(51, 77, 5, 2, Tile.PLAZA, true);   // Solid 5x2 Grand Royal Crystal Orangerie (doors face 53, 79..80)!
  fillRect(58, 79, 2, 2, Tile.PLAZA, true);   // Solid 2x2 Tiered Marble & Jade Botanical Lotus Fountain!
  for (const [fx, fy] of [
    [51, 76], [55, 76], [50, 77], [50, 78],
    [57, 78], [58, 78], [59, 78], [60, 78], [61, 78],
    [62, 79], [62, 81],
  ]) {
    setTile(fx, fy, Tile.FLOWER, false);
  }

  // =========================================================================
  // 5k. ETERNATUS METEORITE CRATER & DYNAMAX STAR-STONE AMPHITHEATER AT (54, 87)
  //     Obsidian-Basalt Star-Stone Deck & Quad Cosmic Plasma Obelisks north of Eternatus (50, 91)!
  // =========================================================================
  fillRect(50, 84, 9, 6, Tile.GRASS, false);
  fillRect(51, 85, 7, 4, Tile.PLAZA, false);  // Clean 7x4 Star-Stone Amphitheater deck centered on (54, 87)!
  fillRect(53, 85, 3, 2, Tile.PLAZA, true);   // Solid 3x2 Glowing Meteorite Crater & Telemetry Core!
  setTile(50, 87, Tile.PATH, false);          // Dressed stone west step to Central Stone Boulevard (49, 87)
  setTile(54, 84, Tile.DIRT_PATH, false);     // Clean north garden link from Y=82..83 Trail to Amphitheater
  fillRect(51, 89, 5, 1, Tile.DIRT_PATH, false); // Cosmic Corridor south to Eternatus & Digi-Gate!

  // =========================================================================
  // 5l. BELLCHIME GOLDEN BAMBOO GROVE & WIND-BELL PAGODA AT (25, 9)
  //     Secluded Ecruteak/Kyoto Bamboo Glade between Northern Golden Beach & Acropolis Cliff!
  // =========================================================================
  fillRect(22, 6, 8, 8, Tile.GRASS, false);
  fillRect(23, 9, 5, 3, Tile.PLAZA, false);  // Walkable Mossy Stone Courtyard centered on (25, 9)!
  setTile(27, 8, Tile.PLAZA, false);
  fillRect(24, 7, 3, 2, Tile.PLAZA, true);   // Solid 3x2 Bellchime Pagoda & Bamboo Shishi-Odoshi!
  // Tranquil Zen Spring Pool at Foot of Acropolis Cliff (X: 28..29, Y: 8..10)
  fillRect(28, 8, 2, 3, Tile.SHALLOW_WATER, true);
  setTile(29, 9, Tile.WATER, true);
  // Trails to NW Coastal Path (South) & Northern Beach Dunes (West)
  carveWindingTrail([[22.5, 13], [24.5, 11.2]], 1.15, Tile.DIRT_PATH);
  carveWindingTrail([[20.5, 9.5], [23, 9.5]], 1.1, Tile.DIRT_PATH);
  for (const [fx, fy] of [
    [22, 8], [22, 11], [28, 11], [27, 12],
  ]) {
    setTile(fx, fy, Tile.FLOWER, false);
  }

  // =========================================================================
  // 5m. SUNKEN GALLEON SHIPWRECK COVE & CORAL BOARDWALK AT (18, 54)
  //     Turquoise Coral Inlet, Weathered Explorer Shipwreck & Driftwood Salvage Pier!
  // =========================================================================
  fillRect(14, 51, 7, 7, Tile.SAND, false);
  // Turquoise Coral Inlet flowing inland from Ocean Surf (X: 13..17, Y: 52..55)
  fillRect(13, 52, 5, 4, Tile.SHALLOW_WATER, true);
  fillRect(13, 53, 4, 2, Tile.WATER, true);
  fillRect(15, 52, 3, 2, Tile.WATER, true);  // Solid 3x2 Sunken Galleon Hull & Broken Mast!
  // Driftwood Salvage Boardwalk centered right on walkable (18, 54)!
  fillRect(18, 54, 3, 2, Tile.BRIDGE, false);
  carveWindingTrail([[20.5, 54.5], [22.5, 54.5]], 1.15, Tile.DIRT_PATH);

  // =========================================================================
  // 5n. ALOLAN TAPU CORAL ATOLL, OVER-WATER STILT LONGHOUSE & GIANT PEARL CLAM AT (15, 62)
  //     Sculpted with clean ocean-lagoon mouth (zero floating sand bars!), continuous golden
  //     east beach, curved SW palm sandspit, and recessed turquoise coral cove!
  // =========================================================================
  // 1. Clean North Lagoon Mouth (Y = 57..58): open ocean/shallows on West, smooth golden beach on East!
  for (let x = 9; x <= 20; x++) {
    if (x <= 11) {
      setTile(x, 58, Tile.WATER, true);
    } else if (x <= 16) {
      setTile(x, 58, Tile.SHALLOW_WATER, true);
    } else {
      setTile(x, 57, Tile.SAND, false);
      setTile(x, 58, Tile.SAND, false);
    }
  }

  // 2. Main Turquoise Coral Lagoon (Y = 59..63): unbroken deep ocean-to-lagoon core + shoreward shallow reef rim!
  for (let y = 59; y <= 63; y++) {
    for (let x = 7; x <= 20; x++) {
      if (x >= 18) {
        setTile(x, y, Tile.SAND, false);
      } else if (x === 17) {
        setTile(x, y, Tile.SHALLOW_WATER, true);
      } else if (y <= 60) {
        setTile(x, y, Tile.WATER, true);
      } else if (y === 61) {
        setTile(x, y, x <= 11 ? Tile.WATER : Tile.SHALLOW_WATER, true);
      } else if (y === 62) {
        setTile(x, y, x <= 6 ? Tile.WATER : Tile.SHALLOW_WATER, true);
      } else {
        setTile(x, y, x <= 8 ? Tile.SAND : Tile.SHALLOW_WATER, x > 8);
      }
    }
  }

  // 3. Organic Curved SW Palm Sandspit (X = 0..9, Y = 62..65 — seals trapped water trenches at X=2..4!)
  //    & Recessed South Lagoon Shallows (X = 10..16, Y = 64)
  for (let x = 2; x <= 6; x++) {
    setTile(x, 62, x <= 3 ? Tile.WATER : Tile.SHALLOW_WATER, true);
  }
  setTile(2, 63, Tile.TREE, true);
  setTile(3, 63, Tile.GRASS, false);
  for (let x = 4; x <= 8; x++) setTile(x, 63, Tile.SAND, false);
  setTile(9, 63, Tile.SHALLOW_WATER, true);
  // Clean forest/grass/crescent-sand transition along Y = 64..65 (zero trapped water at X=2..4!)
  for (let x = 2; x <= 9; x++) {
    setTile(x, 65, x <= 2 ? Tile.TREE : Tile.GRASS, x <= 2);
  }
  setTile(2, 64, Tile.TREE, true);
  setTile(3, 64, Tile.GRASS, false);
  setTile(4, 64, Tile.GRASS, false);
  for (let x = 5; x <= 7; x++) setTile(x, 64, Tile.SAND, false);
  setTile(8, 64, Tile.GRASS, false);
  setTile(9, 64, Tile.GRASS, false);
  for (let x = 10; x <= 16; x++) {
    setTile(x, 64, Tile.SHALLOW_WATER, true);
  }
  setTile(17, 64, Tile.SAND, false);
  setTile(18, 64, Tile.SAND, false);
  setTile(19, 64, Tile.GRASS, false);

  // 4. Solid 4x2 Over-Water Alolan Seafolk Stilt Longhouse in Turquoise Lagoon (13..16, 59..60)!
  fillRect(13, 59, 4, 2, Tile.WATER, true);

  // 5. Walkable 5x3 Over-Water Sun-Turtle Deck centered on (15, 62)! (13..17, 61..63)
  fillRect(13, 61, 5, 3, Tile.BRIDGE, false);
  // West Coral-Reef Footbridge (11..12, 62) leading right up to Giant Iridescent Clam at (10, 62)!
  fillRect(11, 62, 2, 1, Tile.BRIDGE, false);
  setTile(10, 62, Tile.SHALLOW_WATER, true);

  // East Sandy Shore Entrance linking Deck (17, 62) -> Tiki Gateway (18, 62) -> West Coastal Trail (20, 62)!
  fillRect(18, 62, 3, 1, Tile.DIRT_PATH, false);
  setTile(19, 63, Tile.FLOWER, false);
  setTile(9, 64, Tile.FLOWER, false);

  // =========================================================================
  // 5c. SACRED ILEX TIME-SHRINE & CELESTIAL FAIRY LAGOON AT (68, 93) (X: 58..78, Y: 87..96)
  //     Enchanted HGSS Ilex/Abundant Shrine Sanctuary nestled between Digi-Gate & Neighbour's House!
  // =========================================================================
  fillRect(58, 88, 20, 9, Tile.GRASS, false);

  // Crescent Crystal-Turquoise Forest Spring Pond (X: 62..74, Y: 90..96)
  for (let y = 90; y <= 96; y++) {
    for (let x = 62; x <= 74; x++) {
      const d = Math.hypot((x - 68.0) / 6.2, (y - 93.0) / 3.3);
      if (d <= 0.84) {
        setTile(x, y, Tile.WATER, true);
      } else if (d <= 1.03) {
        setTile(x, y, Tile.SHALLOW_WATER, true);
      }
    }
  }

  // Central Sacred Mossy Shrine Island right on (68, 93)! (X: 66..70, Y: 91..95)
  fillRect(66, 91, 5, 5, Tile.GRASS, false);
  fillRect(66, 93, 5, 2, Tile.PLAZA, false);
  fillRect(67, 92, 3, 4, Tile.PLAZA, false);
  fillRect(67, 91, 3, 2, Tile.PLAZA, true); // Solid 3x2 stone pedestal for Sacred Ilex Shrine!

  // Twin Timber Footbridges crossing West & East arms of the Crescent Spring
  fillRect(62, 93, 4, 2, Tile.BRIDGE, false); // West Bridge -> Island (66, 93..94)
  fillRect(71, 93, 4, 2, Tile.BRIDGE, false); // East Bridge -> Island (70, 93..94)

  // Scenic Winding Trails linking North Route (68, 86), West Digi-Gate (52, 93) & East Neighbour's House (81, 93)!
  fillRect(67, 86, 3, 4, Tile.DIRT_PATH, false); // North Torii Gateway Approach
  carveWindingTrail([[68, 89.2], [62, 89.5], [60.5, 91.5], [61, 93.5]], 1.15, Tile.DIRT_PATH);
  carveWindingTrail([[68, 89.2], [74, 89.5], [75.5, 91.5], [75, 93.5]], 1.15, Tile.DIRT_PATH);
  carveWindingTrail([[52.5, 93.5], [57, 93.8], [61.5, 93.5]], 1.2, Tile.DIRT_PATH);
  carveWindingTrail([[75, 93.5], [78, 93.5], [81, 93.2]], 1.2, Tile.DIRT_PATH);

  // Luminous Gracidea Wildflower Banks framing the Glade
  for (const [fx, fy] of [
    [60, 90], [61, 89], [75, 89], [76, 90],
    [59, 95], [60, 96], [76, 96], [77, 95],
    [66, 95], [70, 95],
  ]) {
    setTile(fx, fy, Tile.FLOWER, false);
  }

  // =========================================================================
  // 6. SATELLITE OUTPOST BUILDINGS
  // =========================================================================
  const outpostfootprints = [
    { x: 16, y: 40, w: 4, h: 4 },
    { x: 70, y: 50, w: 4, h: 4 },
    { x: 25, y: 74, w: 5, h: 4 },
  ];
  for (const op of outpostfootprints) {
    for (let yy = op.y; yy < op.y + op.h; yy++) {
      for (let xx = op.x; xx < op.x + op.w; xx++) {
        if (inBounds(xx, yy) && !isInsideTownCore(xx, yy)) {
          ground[idx(xx, yy)] = Tile.DIRT_PATH;
          collision[idx(xx, yy)] = 1;
        }
      }
    }
  }

  // =========================================================================
  // 7. HIGH-DENSITY HGSS/BW HONEYCOMB FOREST MASSES (`Tile.TREE`)
  //    Tightly hugs trails (`pad = 1`!) so zero giant empty lawns remain!
  // =========================================================================
  const protectedMask = new Uint8Array(w * h);
  const markProtected = (cx: number, cy: number, rad: number) => {
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (inBounds(nx, ny)) protectedMask[idx(nx, ny)] = 1;
      }
    }
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const g = ground[idx(x, y)];
      if (isInsideTownCore(x, y)) {
        protectedMask[idx(x, y)] = 1;
        continue;
      }
      if (
        g === Tile.PATH ||
        g === Tile.DIRT_PATH ||
        g === Tile.BRIDGE ||
        g === Tile.CLIFF ||
        g === Tile.CLIFF_STAIRS ||
        g === Tile.WATER ||
        g === Tile.SHALLOW_WATER ||
        g === Tile.WATERFALL ||
        g === Tile.SAND ||
        g === Tile.PLAZA ||
        g === Tile.LEDGE
      ) {
        const pad = g === Tile.CLIFF_STAIRS || g === Tile.BRIDGE ? 2 : 1;
        markProtected(x, y, pad);
      }
    }
  }

  for (const item of HIDDEN_POKEBALL_ITEMS) markProtected(item.x, item.y, 2);
  markProtected(19, 44, 2); // Boathouse yard
  markProtected(70, 55, 2); // Pavilion yard
  markProtected(27, 78, 2); // Ranger Cabin yard
  for (let y = 73; y <= 97; y++) {
    for (let x = 20; x <= 55; x++) protectedMask[idx(x, y)] = 1;
  }
  for (let y = 48; y <= 56; y++) {
    for (let x = 68; x <= 77; x++) protectedMask[idx(x, y)] = 1;
  }
  for (let y = 14; y <= 46; y++) {
    for (let x = 5; x <= 23; x++) protectedMask[idx(x, y)] = 1;
  }
  for (let y = 63; y <= 69; y++) {
    for (let x = 23; x <= 35; x++) protectedMask[idx(x, y)] = 1;
  }
  for (let y = 30; y <= 40; y++) {
    for (let x = 85; x <= 93; x++) protectedMask[idx(x, y)] = 1;
  }
  markProtected(26, 56, 2); // Coastal Cave entrance
  markProtected(90, 21, 2); // Waterfall Grotto entrance
  // Protect curated Pokémon clearings in outer biomes!
  const outerPokemonSpots: ReadonlyArray<[number, number]> = [
    [14, 33], [24, 23], [86, 10], [84, 13], [89, 13], [91, 22], [85, 29],
    [74, 23], [77, 30], [73, 45], [81, 62], [84, 60], [78, 46], [60, 66],
    [50, 67], [24, 65], [12, 80], [13, 74], [44, 91], [50, 91], [41, 85],
  ];
  for (const [px, py] of outerPokemonSpots) markProtected(px, py, 2);
  // Protect Ember Ridge massif, Newmoon Crescent Lagoon (Y: 65..91, X: 5..21)
  // & Starlight Ember-Crystal Glade + Twin-Lantern Promenade (Y: 92..97, X: 3..21)!
  for (let y = 65; y <= 91; y++) {
    for (let x = 5; x <= 21; x++) protectedMask[idx(x, y)] = 1;
  }
  for (let y = 92; y <= 97; y++) {
    for (let x = 3; x <= 21; x++) protectedMask[idx(x, y)] = 1;
  }
  // Protect East Artery -> Spear Torii stepping-stone transition bend (X: 68..77, Y: 44..47)
  for (let y = 44; y <= 47; y++) {
    for (let x = 68; x <= 77; x++) protectedMask[idx(x, y)] = 1;
  }
  for (let y = 86; y <= 99; y++) {
    for (let x = 40; x <= 55; x++) protectedMask[idx(x, y)] = 1;
  }
  // Protect clearings around relocated Home (87..96, 74..80), Village Green, Lakeside Pier & Neighbour (83..88, 89..93)!
  for (let y = 69; y <= 96; y++) {
    for (let x = 80; x <= 95; x++) protectedMask[idx(x, y)] = 1;
  }
  for (let y = 73; y <= 83; y++) {
    for (let x = 85; x <= 97; x++) protectedMask[idx(x, y)] = 1;
  }
  // Protect Sacred Ilex Shrine Glade, Day Care Ranch & Lakeside Tea Gazebo (X: 57..80, Y: 72..96)
  for (let y = 72; y <= 96; y++) {
    for (let x = 57; x <= 80; x++) {
      if (y >= 87 || x >= 66) protectedMask[idx(x, y)] = 1;
    }
  }
  for (let y = 87; y <= 97; y++) {
    for (let x = 20; x <= 34; x++) protectedMask[idx(x, y)] = 1;
  }
  // Protect Floaroma Windmill Meadow (X: 49..63, Y: 56..65) & South Sundial Vista Walk (X: 39..43, Y: 56..61)
  for (let y = 56; y <= 65; y++) {
    for (let x = 49; x <= 63; x++) protectedMask[idx(x, y)] = 1;
  }
  for (let y = 56; y <= 61; y++) {
    for (let x = 39; x <= 43; x++) protectedMask[idx(x, y)] = 1;
  }
  // Protect Crystal River Watermill Wharf (X: 50..63, Y: 70..80) & Tidal Waterfall Grotto (X: 22..35, Y: 15..26)
  for (let y = 70; y <= 80; y++) {
    for (let x = 50; x <= 63; x++) protectedMask[idx(x, y)] = 1;
  }
  for (let y = 15; y <= 26; y++) {
    for (let x = 22; x <= 35; x++) protectedMask[idx(x, y)] = 1;
  }
  // Protect Bellchime Bamboo Grove (25,9), Shipwreck Cove (18,54), Greenhouse (52,79) & Meteor Crater (54,87)
  for (let y = 6; y <= 14; y++) {
    for (let x = 21; x <= 29; x++) protectedMask[idx(x, y)] = 1;
  }
  for (let y = 51; y <= 65; y++) {
    for (let x = 6; x <= 22; x++) protectedMask[idx(x, y)] = 1;
  }
  for (let y = 76; y <= 90; y++) {
    for (let x = 49; x <= 63; x++) protectedMask[idx(x, y)] = 1;
  }
  // Protect Dragon's Den Glacier Pavilion Sanctuary & Courtyard around (90, 28) + Crystal Mine around (75, 17)!
  for (let y = 24; y <= 33; y++) {
    for (let x = 86; x <= 94; x++) protectedMask[idx(x, y)] = 1;
  }
  for (let y = 14; y <= 23; y++) {
    for (let x = 72; x <= 78; x++) protectedMask[idx(x, y)] = 1;
  }
  // Protect Western River Estuary (0..10, 69..76) & West River Bridge banks (17..26, 67..77) + East-West Spear Torii Approach (68..79, 43..47)
  for (let y = 69; y <= 76; y++) {
    for (let x = 0; x <= 26; x++) protectedMask[idx(x, y)] = 1;
  }
  for (let y = 43; y <= 47; y++) {
    for (let x = 68; x <= 79; x++) protectedMask[idx(x, y)] = 1;
  }
  // Protect Alto Mare Soul-Dew Sakura Island (X: 80..88, Y: 56..65)!
  for (let y = 56; y <= 65; y++) {
    for (let x = 80; x <= 88; x++) protectedMask[idx(x, y)] = 1;
  }

  // Dense, Organic Multi-Cluster HGSS Forest Groves filling ALL negative space!
  const forestBlobs = [
    // NW Coastal Woods (hugs Dev Center West & Bellchime Bamboo Glade tightly!)
    { cx: 24, cy: 3.2, rx: 5.5, ry: 2.3 },
    { cx: 28, cy: 13.8, rx: 1.8, ry: 1.6 },
    { cx: 18, cy: 21, rx: 3.2, ry: 4.0 },
    // NE Mountain Foothills & Tier 1 Alpine Woods!
    { cx: 70, cy: 7, rx: 3.6, ry: 6.0 },
    { cx: 70, cy: 17, rx: 3.2, ry: 5.0 },
    { cx: 75, cy: 9, rx: 2.5, ry: 3.2 },
    { cx: 97, cy: 14, rx: 4.0, ry: 14.0 },
    { cx: 97, cy: 38, rx: 4.0, ry: 13.0 },
    // East & SE Mirror Lake / Botanical Forest Sea (framing Lakeside Home & Neighbour Hamlet!)
    { cx: 65, cy: 49, rx: 3.5, ry: 2.8 },
    { cx: 96, cy: 58, rx: 4.8, ry: 13.0 },
    { cx: 94, cy: 86, rx: 4.2, ry: 3.2 },
    { cx: 94, cy: 93, rx: 4.5, ry: 4.2 },
    { cx: 57, cy: 91, rx: 2.8, ry: 2.0 },
    { cx: 57, cy: 96, rx: 3.2, ry: 2.2 },
    { cx: 78, cy: 90, rx: 2.4, ry: 2.0 },
    { cx: 77, cy: 96, rx: 3.0, ry: 2.2 },
    { cx: 76, cy: 75, rx: 4.2, ry: 2.8 },
    // South & SW Viridian Forest Corridors (north of River Estuary, framing Ember Ridge & SW Arcade Plaza!)
    { cx: 3.5, cy: 63.5, rx: 3.2, ry: 2.8 },
    { cx: 3, cy: 85, rx: 2.5, ry: 8.5 },
    { cx: 1.4, cy: 94.5, rx: 1.2, ry: 3.0 },
    { cx: 36, cy: 91, rx: 3.6, ry: 2.6 },
    { cx: 27, cy: 59, rx: 3.5, ry: 2.5 },
    { cx: 36.5, cy: 58.2, rx: 2.3, ry: 1.8 },
    { cx: 37, cy: 68, rx: 4.8, ry: 2.8 },
    { cx: 36, cy: 74, rx: 5.0, ry: 3.0 },
    { cx: 35, cy: 89, rx: 3.2, ry: 2.0 },
  ];

  for (const fb of forestBlobs) {
    const x0 = Math.max(0, Math.floor(fb.cx - fb.rx - 1));
    const x1 = Math.min(w - 1, Math.ceil(fb.cx + fb.rx + 1));
    const y0 = Math.max(0, Math.floor(fb.cy - fb.ry - 1));
    const y1 = Math.min(h - 1, Math.ceil(fb.cy + fb.ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (protectedMask[idx(x, y)]) continue;
        const wobble = Math.sin(x * 0.5 + y * 0.35) * 0.14;
        if (Math.hypot((x - fb.cx) / fb.rx, (y - fb.cy) / fb.ry) <= 1.0 + wobble) {
          setTile(x, y, Tile.TREE, true);
        }
      }
    }
  }

  // Thick Undulating Outer Perimeter Canopy Wall (2..6 tiles deep!)
  for (let x = 14; x < w; x++) {
    const depth = 2 + Math.round((Math.sin(x * 0.18) + 1) * 1.2);
    for (let y = 0; y < depth; y++) {
      if (!isInsideTownCore(x, y) && (y < 2 || !protectedMask[idx(x, y)])) {
        setTile(x, y, Tile.TREE, true);
      }
    }
  }
  for (let y = 62; y < h; y++) {
    if (y >= 69 && y <= 76) continue; // Keep Western River Estuary mouth open to sea!
    const depth = y >= 91 && y <= 97 ? 2 : 2 + Math.round((Math.cos(y * 0.21) + 1) * 1.4);
    for (let x = 0; x < depth; x++) {
      if (x < 2 || !protectedMask[idx(x, y)]) setTile(x, y, Tile.TREE, true);
    }
  }
  // Open natural 4-to-6 tile Western River Estuary Mouth connecting Newmoon Lagoon cleanly into the West Ocean!
  for (let x = 0; x <= 7; x++) {
    setTile(x, 69, x >= 2 && x <= 6 ? Tile.SAND : Tile.SHALLOW_WATER, x < 2 || x > 6);
    setTile(x, 70, Tile.SHALLOW_WATER, true);
    for (let y = 71; y <= 74; y++) {
      setTile(x, y, Tile.WATER, true);
    }
    setTile(x, 75, Tile.SHALLOW_WATER, true);
    setTile(x, 76, x >= 2 && x <= 6 ? Tile.SAND : Tile.SHALLOW_WATER, x < 2 || x > 6);
  }
  // Widen West River Channel slightly under & beside West Bridge (17..25) for natural ocean outflow
  for (let x = 18; x <= 25; x++) {
    const cy = getSouthRiverCenterY(x);
    if (ground[idx(x, cy - 3)] === Tile.GRASS || ground[idx(x, cy - 3)] === Tile.TREE) {
      setTile(x, cy - 3, Tile.SHALLOW_WATER, true);
    }
    if (ground[idx(x, cy + 3)] === Tile.GRASS || ground[idx(x, cy + 3)] === Tile.TREE) {
      setTile(x, cy + 3, Tile.SHALLOW_WATER, true);
    }
  }
  for (let y = 0; y < h; y++) {
    const wave = (Math.sin(y * 0.27) + 1) * 1.1 + (Math.cos(y * 0.13) + 1) * 0.6;
    const depth = 2 + Math.round(wave);
    for (let x = w - depth; x < w; x++) {
      if (x >= w - 2 || !protectedMask[idx(x, y)]) setTile(x, y, Tile.TREE, true);
    }
  }
  for (let x = 0; x < w; x++) {
    const nearSouthLandmark =
      (x >= 3 && x <= 19) ||
      (x >= 21 && x <= 34) ||
      (x >= 43 && x <= 53) ||
      (x >= 60 && x <= 76) ||
      (x >= 81 && x <= 90);
    const wave = Math.round((Math.cos(x * 0.24) + 1) * 0.9 + (Math.sin(x * 0.41) > 0.35 ? 1 : 0));
    const depth = nearSouthLandmark ? 2 : 2 + wave;
    for (let y = h - depth; y < h; y++) {
      if (y >= h - 2 || (!protectedMask[idx(x, y)] && collision[idx(x, y)] === 0)) {
        setTile(x, y, Tile.TREE, true);
      }
    }
  }

  // =========================================================================
  // 8. ORGANIC TALL GRASS & WILDFLOWER GLADES
  // =========================================================================
  const tallGrassBlobs = [
    { cx: 23, cy: 16, rx: 2.6, ry: 2.0 },
    { cx: 33.5, cy: 66.0, rx: 2.2, ry: 1.4 },
    { cx: 39, cy: 80, rx: 3.4, ry: 1.6 },
    { cx: 56, cy: 67, rx: 3.2, ry: 1.7 },
    { cx: 62.5, cy: 84.5, rx: 2.2, ry: 1.6 },
    { cx: 74.5, cy: 33.8, rx: 2.1, ry: 1.6 },
    { cx: 76, cy: 49, rx: 2.2, ry: 1.6 },
    { cx: 70, cy: 38, rx: 2.4, ry: 1.7 },
    { cx: 15, cy: 94, rx: 2.2, ry: 1.6 },
    { cx: 12, cy: 66, rx: 2.1, ry: 1.5 },
  ];
  for (const blob of tallGrassBlobs) {
    for (let y = Math.floor(blob.cy - blob.ry - 1); y <= Math.ceil(blob.cy + blob.ry + 1); y++) {
      for (let x = Math.floor(blob.cx - blob.rx - 1); x <= Math.ceil(blob.cx + blob.rx + 1); x++) {
        if (!inBounds(x, y) || isInsideTownCore(x, y)) continue;
        if (ground[idx(x, y)] !== Tile.GRASS) continue;
        if (Math.hypot((x - blob.cx) / blob.rx, (y - blob.cy) / blob.ry) <= 1.0) {
          setTile(x, y, Tile.TALL, false);
        }
      }
    }
  }

  const flowerPatches = [
    { cx: 22, cy: 9, rx: 2.6, ry: 2.0 },
    { cx: 76, cy: 21, rx: 2.4, ry: 2.0 },
    { cx: 87, cy: 33, rx: 2.2, ry: 2.0 },
    { cx: 68, cy: 65, rx: 2.5, ry: 2.0 },
    { cx: 86, cy: 85, rx: 2.8, ry: 2.0 },
    { cx: 35, cy: 93, rx: 2.4, ry: 1.6 },
    { cx: 63, cy: 89, rx: 3.2, ry: 2.0 },
  ];
  for (const fp of flowerPatches) {
    for (let y = Math.floor(fp.cy - fp.ry); y <= Math.ceil(fp.cy + fp.ry); y++) {
      for (let x = Math.floor(fp.cx - fp.rx); x <= Math.ceil(fp.cx + fp.rx); x++) {
        if (!inBounds(x, y) || isInsideTownCore(x, y)) continue;
        if (ground[idx(x, y)] !== Tile.GRASS) continue;
        if (Math.hypot((x - fp.cx) / fp.rx, (y - fp.cy) / fp.ry) <= 1.0) {
          setTile(x, y, Tile.FLOWER, false);
        }
      }
    }
  }

  // =========================================================================
  // 9. RICH HGSS/BW DECORATIONS, CLUSTERED PALMS, TOWN LOTUS PADS & BOLLARDS
  // =========================================================================
  const decorations: WorldDecoration[] = [
    { kind: 'outpost_boathouse', x: 16, y: 40 },
    { kind: 'outpost_pavilion', x: 70, y: 50 },
    { kind: 'outpost_cabin', x: 25, y: 74 },
    { kind: 'cave_mouth', x: 25, y: 54 },
    { kind: 'cave_mouth', x: 89, y: 19 },
    // Ember Ridge Volcanic Caldera, Magma Origin Cavern & Onsen Accents (around 12, 84!)
    { kind: 'magma_caldera', x: 8, y: 80 },
    { kind: 'cave_mouth', x: 8, y: 84 },
    { kind: 'ruin_pillar', x: 8, y: 83 },
    { kind: 'ruin_pillar', x: 14, y: 83 },
    { kind: 'bench', x: 9, y: 88 },
    { kind: 'boulder', x: 13, y: 89 },
    { kind: 'boulder', x: 17, y: 87 },

    // Natural Ground Dirt Patches
    { kind: 'dirt_patch', x: 23, y: 18 },
    { kind: 'dirt_patch', x: 17, y: 32 },
    { kind: 'dirt_patch', x: 74, y: 20 },
    { kind: 'dirt_patch', x: 86, y: 31 },

    // Summit Spear-Pillar Celestial Temple, Corinthian Colonnade & Sacred Fire Braziers
    { kind: 'spear_pillar_floor', x: 84, y: 8 },
    { kind: 'spear_pillar_altar', x: 85, y: 7 },
    { kind: 'spear_column', x: 84, y: 9 },
    { kind: 'spear_column', x: 90, y: 9 },
    { kind: 'spear_column', x: 84, y: 15 },
    { kind: 'spear_column', x: 90, y: 15 },
    // Grand Ceremonial White Marble North-South Colonnade & Classical Portico Gateways (min Δy >= 3 tiles!)
    // 1. Upper Dev Center Acropolis Courtyard wide colonnade aligned with Grand Portico (x=39 / x=44, Δy=3; door 40..43 & y=11..12 fully clear!)
    { kind: 'spear_column', x: 39, y: 13 },
    { kind: 'spear_column', x: 44, y: 13 },
    { kind: 'spear_column', x: 39, y: 16 },
    { kind: 'spear_column', x: 44, y: 16 },
    // 2. Grand Courtyard Promenade straight twin lines (x=39 / x=44 aligned with stairs 40..43 & spring 41..42):
    //    - y=20: Classical Triangular Pediment Portico crowning Grand Acropolis Stairs (6 tiles: 39..44)
    //    - y=25..28: Classical Roman Azure-Domed Nymphaeum Belvedere enclosing (42, 26) & Headwater Spring (6x4: 39..44, 25..28)
    { kind: 'marble_portico_pediment', x: 39, y: 20 },
    { kind: 'marble_nymphaeum_belvedere', x: 39, y: 25 },
    // 3. South Park Grand Classical White Marble Parthenon Temple Pavilion (7x4 walk-through at 38..44, 45..48)
    //    Replaces the 4 pillars around (42, 46) with a full 3-stepped stylobate, 8 fluted Corinthian columns,
    //    metope-triglyph rosette frieze, & walk-under classical triangular pediment roof!
    { kind: 'marble_parthenon_temple', x: 38, y: 45 },
    { kind: 'spear_brazier', x: 84, y: 17 },
    { kind: 'spear_brazier', x: 90, y: 17 },
    { kind: 'torii', x: 87, y: 16 },
    { kind: 'tree_golden', x: 83, y: 7 },
    // Dragon's Den & Glacier Spring Pavilion Sanctuary at (90, 28)
    { kind: 'glacier_sanctum_floor', x: 88, y: 27 },
    { kind: 'dragon_glacier_pavilion', x: 88, y: 25 },
    { kind: 'glacier_lantern', x: 88, y: 27 },
    { kind: 'glacier_lantern', x: 92, y: 27 },
    { kind: 'glacier_spring_spout', x: 89, y: 32 },
    { kind: 'tree_pine', x: 93, y: 30 },
    { kind: 'tree_pine', x: 74, y: 28 },
    { kind: 'tree_pine', x: 78, y: 35 },
    { kind: 'tree_pine', x: 92, y: 11 },
    // Mt. Coronet Crystal Geode Mine & Ancient Fossil Outpost at (75, 17)
    { kind: 'crystal_mine_yard', x: 73, y: 16 },
    { kind: 'crystal_mine_portal', x: 74, y: 14 },
    { kind: 'crystal_minecart', x: 73, y: 17 },
    { kind: 'fossil_workbench', x: 77, y: 17 },
    // Alto Mare Soul-Dew Rotunda & Sakura Sanctum Island around (83, 61)!
    { kind: 'eon_sakura_courtyard', x: 81, y: 59 },
    { kind: 'eon_souldew_sanctuary', x: 82, y: 57 },
    { kind: 'sakura_stone_lantern', x: 81, y: 59 },
    { kind: 'sakura_stone_lantern', x: 86, y: 59 },
    { kind: 'tree_sakura', x: 86, y: 57 },
    { kind: 'tree_sakura', x: 86, y: 62 },
    { kind: 'lily_pad', x: 80, y: 58 },
    { kind: 'lily_pad', x: 87, y: 59 },
    { kind: 'lily_pad', x: 82, y: 65 },
    { kind: 'tree_pine', x: 92, y: 34 },
    { kind: 'boulder_large', x: 92, y: 39 },
    { kind: 'sea_stack', x: 80, y: 29 },
    { kind: 'sea_stack', x: 83, y: 37 },
    // Mountain Waterfall Plunge Rapids Rocks & Alpine Onsen Glade (86..91, 33..37)!
    { kind: 'alpine_onsen_glade', x: 86, y: 33 },
    { kind: 'alpine_onsen_bench', x: 88, y: 36 },
    { kind: 'glacier_lantern', x: 86, y: 33 },
    { kind: 'glacier_lantern', x: 91, y: 33 },
    { kind: 'sea_stack', x: 81, y: 44 },
    { kind: 'sea_stack', x: 86, y: 44 },
    { kind: 'sea_stack', x: 91, y: 45 },
    { kind: 'lily_pad', x: 80, y: 45 },
    { kind: 'lily_pad', x: 87, y: 46 },
    { kind: 'tree_pine', x: 73, y: 31 },
    { kind: 'tree_pine', x: 79, y: 32 },
    { kind: 'boulder', x: 78, y: 37 },
    { kind: 'boulder', x: 77, y: 18 },
    { kind: 'boulder', x: 79, y: 40 },
    { kind: 'boulder_large', x: 94, y: 20 },
    { kind: 'tree_pine', x: 94, y: 28 },

    // Clustered Multi-Tree Tropical Beach Coconut Palms, Surf Oasis, Marina & Boathouse Wharf!
    { kind: 'sea_stack', x: 4, y: 8 },
    { kind: 'sea_stack', x: 6, y: 19 },
    { kind: 'sea_stack', x: 3, y: 30 },
    { kind: 'sea_stack', x: 8, y: 43 },
    { kind: 'sea_stack', x: 5, y: 56 },
    { kind: 'boulder_large', x: 15, y: 14 },
    // Palm Cluster 1: North Pearl Cove (Y=4..10)
    { kind: 'tree_palm', x: 15, y: 4 },
    { kind: 'tree_palm', x: 17, y: 5 },
    { kind: 'tree_palm', x: 16, y: 8 },
    // Palm Cluster 2: Mid-North Dune Point (Y=16..19)
    { kind: 'tree_palm', x: 16, y: 16 },
    { kind: 'tree_palm', x: 18, y: 17 },
    // Palm Cluster 3: Framing Beach Surf & Tiki Smoothie Oasis (16..20, 21..27)
    { kind: 'beach_surf_oasis', x: 16, y: 23 },
    { kind: 'tiki_juice_hut', x: 17, y: 21 },
    { kind: 'tree_palm', x: 15, y: 20 },
    { kind: 'tree_palm', x: 20, y: 20 },
    { kind: 'tree_palm', x: 15, y: 28 },
    { kind: 'tree_palm', x: 17, y: 29 },
    { kind: 'coral_reef_cluster', x: 13, y: 25 },
    { kind: 'coral_reef_cluster', x: 12, y: 15 },
    // Olivine T-Head Marina Shore Plaza (16..18, 35..38) & Ticket Kiosk (17..18, 34)
    { kind: 'sunset_marina_plaza', x: 16, y: 35 },
    { kind: 'marina_ticket_kiosk', x: 17, y: 34 },
    // Captain Briney's Boathouse Harbor Deck (15..20, 40..45) + Palm Cluster 4 (Y=46..50)
    { kind: 'boathouse_wharf_deck', x: 15, y: 40 },
    { kind: 'fisherman_net_rack', x: 15, y: 44 },
    { kind: 'surfboard_rack', x: 18, y: 44 },
    { kind: 'tree_palm', x: 15, y: 46 },
    { kind: 'tree_palm', x: 17, y: 48 },
    { kind: 'tree_palm', x: 15, y: 49 },
    { kind: 'tree_palm', x: 13, y: 56 },
    { kind: 'tree_palm', x: 18, y: 58 },
    { kind: 'tree_palm', x: 6, y: 63 },
    { kind: 'tree_palm', x: 4, y: 46 }, // Coral Islet!
    // Riverside Angler & Snorlax Berry Picnic Deck at (26..29, 65..67) + River Lilies & Boulders!
    { kind: 'riverside_angler_deck', x: 26, y: 65 },
    { kind: 'angler_berry_basket', x: 27, y: 65 },
    { kind: 'lily_pad', x: 32, y: 69 },
    { kind: 'lily_pad', x: 34, y: 69 },
    { kind: 'lily_pad', x: 40, y: 73 },
    { kind: 'boulder', x: 26, y: 73 },
    { kind: 'boulder', x: 42, y: 74 },
    // Reference 2 Style Town & Park Accent Palms / Oaks / Sakuras!
    { kind: 'tree_palm', x: 37, y: 29 },
    { kind: 'tree_sakura', x: 45, y: 41 },
    { kind: 'tree_oak', x: 49, y: 20 },
    { kind: 'tree_sakura', x: 49, y: 35 },
    { kind: 'tree_oak', x: 49, y: 48 },
    { kind: 'tree_golden', x: 37, y: 49 },
    { kind: 'tree_sakura', x: 44, y: 49 },
    { kind: 'bench', x: 17, y: 38 },
    { kind: 'picnic', x: 19, y: 25 },
    // Tropical Beach Parasols, Sun-Loungers & Turreted Sandcastles along Golden Coast (Poin 6)!
    { kind: 'beach_umbrella', x: 18, y: 8 },
    { kind: 'sandcastle', x: 17, y: 11 },
    { kind: 'beach_umbrella', x: 16, y: 26 },
    { kind: 'beach_umbrella', x: 19, y: 31 },
    { kind: 'sandcastle', x: 19, y: 27 },
    { kind: 'beach_umbrella', x: 17, y: 49 },

    // Wooden Post-and-Rail Fences along Cliffs, Cottages, Town Park Pond & Bridges (Ref 1 & Ref 2!)
    { kind: 'wood_post', x: 18, y: 28 },
    { kind: 'wood_post', x: 19, y: 28 },
    { kind: 'wood_post', x: 20, y: 28 },
    { kind: 'wood_post', x: 21, y: 28 },
    { kind: 'wood_post', x: 22, y: 28 },
    { kind: 'wood_post', x: 15, y: 39 },
    { kind: 'wood_post', x: 16, y: 39 },
    { kind: 'wood_post', x: 38, y: 42 },
    { kind: 'wood_post', x: 39, y: 42 },
    { kind: 'wood_post', x: 43, y: 42 },
    { kind: 'wood_post', x: 44, y: 42 },
    { kind: 'wood_post', x: 35, y: 17 },
    { kind: 'wood_post', x: 36, y: 17 },
    { kind: 'wood_post', x: 48, y: 17 },
    { kind: 'wood_post', x: 49, y: 17 },
    { kind: 'wood_post', x: 69, y: 58 },
    { kind: 'wood_post', x: 69, y: 59 },
    { kind: 'wood_post', x: 69, y: 62 },
    { kind: 'wood_post', x: 69, y: 63 },
    { kind: 'wood_post', x: 44, y: 66 },
    { kind: 'wood_post', x: 45, y: 66 },
    { kind: 'wood_post', x: 50, y: 66 },
    { kind: 'wood_post', x: 51, y: 66 },

    // Lotus Lily Pads in Dev Center Moats, Town Park Pond, Mirror Lake & River!
    { kind: 'lily_pad', x: 33, y: 8 },
    { kind: 'lily_pad', x: 34, y: 13 },
    { kind: 'lily_pad', x: 48, y: 7 },
    { kind: 'lily_pad', x: 48, y: 12 },
    { kind: 'lily_pad', x: 42, y: 32 },
    { kind: 'lily_pad', x: 39, y: 39 },
    { kind: 'lily_pad', x: 75, y: 55 },
    { kind: 'lily_pad', x: 88, y: 56 },
    { kind: 'lily_pad', x: 76, y: 66 },
    { kind: 'lily_pad', x: 89, y: 65 },
    { kind: 'lily_pad', x: 35, y: 71 },
    { kind: 'lily_pad', x: 53, y: 71 },

    // Mirror Lake, River Boulders, Reeds & Fallen Logs
    { kind: 'tree_sakura', x: 80, y: 58 },
    { kind: 'tree_sakura', x: 84, y: 58 },
    { kind: 'tree_sakura', x: 74, y: 47 },
    { kind: 'tree_sakura', x: 91, y: 51 },
    { kind: 'tree_autumn', x: 68, y: 67 },
    { kind: 'tree_autumn', x: 90, y: 69 },
    { kind: 'tree_autumn', x: 80, y: 74 },
    { kind: 'sea_stack', x: 7, y: 71 },
    { kind: 'sea_stack', x: 30, y: 71 },
    { kind: 'sea_stack', x: 39, y: 72 },
    { kind: 'sea_stack', x: 56, y: 70 },
    { kind: 'sea_stack', x: 70, y: 69 },
    { kind: 'reeds', x: 35, y: 15 },
    { kind: 'reeds', x: 44, y: 33 },
    { kind: 'reeds', x: 38, y: 37 },
    { kind: 'reeds', x: 77, y: 50 },
    { kind: 'reeds', x: 91, y: 63 },
    { kind: 'reeds', x: 75, y: 70 },
    { kind: 'reeds', x: 71, y: 72 },
    { kind: 'reeds', x: 77, y: 72 },
    { kind: 'reeds', x: 28, y: 70 },
    { kind: 'reeds', x: 62, y: 71 },
    { kind: 'fallen_log', x: 61, y: 86 },
    { kind: 'picnic', x: 66, y: 58 },
    { kind: 'bench', x: 67, y: 56 },

    // Celestial Sundial & Starlight Reflection Sanctuary at (41, 53)!
    { kind: 'celestial_sundial', x: 40, y: 52 },
    { kind: 'lily_pad', x: 38, y: 52 },
    { kind: 'lily_pad', x: 44, y: 54 },
    { kind: 'glow_shroom', x: 37, y: 52 },
    { kind: 'glow_shroom', x: 45, y: 52 },

    // Floaroma Windmill & Honey-Blossom Meadow at (56, 60)!
    { kind: 'floaroma_windmill', x: 55, y: 58 },
    { kind: 'tree_golden', x: 62, y: 57 },
    { kind: 'tree_sakura', x: 50, y: 56 },
    { kind: 'lily_pad', x: 61, y: 61 },
    { kind: 'bench', x: 58, y: 62 },
    { kind: 'wood_post', x: 51, y: 57 },
    { kind: 'wood_post', x: 52, y: 57 },
    { kind: 'wood_post', x: 60, y: 57 },
    { kind: 'wood_post', x: 61, y: 57 },

    // Crystal River Watermill & Angler's Wharf at (56, 74)!
    { kind: 'river_watermill', x: 55, y: 72 },
    { kind: 'bench', x: 57, y: 76 },
    { kind: 'wood_post', x: 52, y: 72 },
    { kind: 'wood_post', x: 53, y: 72 },
    { kind: 'tree_autumn', x: 61, y: 75 },

    // Tidal Sea-Glass Arch & Waterfall Grotto at (27, 19)!
    { kind: 'tidal_shrine_arch', x: 26, y: 17 },
    { kind: 'tree_palm', x: 24, y: 17 },
    { kind: 'tree_sakura', x: 29, y: 16 },
    { kind: 'lily_pad', x: 31, y: 21 },
    { kind: 'glow_shroom', x: 25, y: 18 },
    { kind: 'bench', x: 28, y: 22 },

    // Newmoon Crescent Island & Darkrai Sanctuary at (12, 72)!
    { kind: 'newmoon_sanctuary', x: 11, y: 70 },
    { kind: 'tree_golden', x: 8, y: 65 },
    { kind: 'tree_sakura', x: 6, y: 75 },
    { kind: 'tree_sakura', x: 18, y: 65 },
    { kind: 'lily_pad', x: 9, y: 70 },
    { kind: 'lily_pad', x: 9, y: 74 },
    { kind: 'lily_pad', x: 17, y: 70 },
    { kind: 'lily_pad', x: 17, y: 75 },
    { kind: 'glow_shroom', x: 10, y: 71 },
    { kind: 'glow_shroom', x: 15, y: 74 },
    { kind: 'glow_shroom', x: 12, y: 67 },
    { kind: 'glow_shroom', x: 9, y: 77 },
    { kind: 'reeds', x: 7, y: 69 },
    { kind: 'reeds', x: 16, y: 76 },
    { kind: 'wood_post', x: 13, y: 67 },
    { kind: 'wood_post', x: 16, y: 67 },
    { kind: 'bench', x: 10, y: 74 },

    // Shining Glitter Lighthouse & Maritime Belvedere at (27, 32) + Poseidon Trident Aqueduct & Cliff Cascade at (28, 43)!
    { kind: 'coastal_lighthouse', x: 26, y: 30 },
    { kind: 'wood_post', x: 25, y: 30 },
    { kind: 'wood_post', x: 25, y: 31 },
    { kind: 'wood_post', x: 25, y: 32 },
    { kind: 'bench', x: 28, y: 34 },
    { kind: 'trident_sanctuary_deck', x: 25, y: 39 },
    { kind: 'trident_aqueduct_palace', x: 26, y: 38 },
    { kind: 'trident_cliff_cascade', x: 23, y: 42 },
    { kind: 'trident_brazier', x: 25, y: 41 },
    { kind: 'trident_brazier', x: 25, y: 44 },
    { kind: 'trident_brazier', x: 33, y: 41 },
    { kind: 'trident_brazier', x: 33, y: 45 },
    { kind: 'lily_pad', x: 26, y: 41 },
    { kind: 'lily_pad', x: 30, y: 41 },
    { kind: 'lily_pad', x: 22, y: 41 },
    { kind: 'bench', x: 31, y: 45 },

    // 1. Royal Crystal Botanical Orangerie & Sunken Lotus Parterre at (53, 80)!
    { kind: 'orangerie_parterre_deck', x: 50, y: 79 },
    { kind: 'crystal_greenhouse', x: 51, y: 77 },
    { kind: 'botanical_fountain', x: 58, y: 79 },
    { kind: 'botanical_lantern', x: 50, y: 79 },
    { kind: 'botanical_lantern', x: 57, y: 79 },
    { kind: 'botanical_lantern', x: 61, y: 79 },
    { kind: 'bench', x: 55, y: 81 },

    // 2. Eternatus Meteorite Crater & Dynamax Star-Stone Amphitheater at (54, 87)!
    { kind: 'meteor_crater_deck', x: 51, y: 85 },
    { kind: 'meteor_power_core', x: 53, y: 85 },
    { kind: 'cosmic_obelisk', x: 51, y: 85 },
    { kind: 'cosmic_obelisk', x: 57, y: 85 },
    { kind: 'cosmic_obelisk', x: 52, y: 88 },
    { kind: 'cosmic_obelisk', x: 56, y: 88 },
    { kind: 'glow_shroom', x: 50, y: 86 },
    { kind: 'glow_shroom', x: 58, y: 86 },

    // 3. Bellchime Golden Bamboo Grove & Wind-Bell Pagoda at (25, 9)!
    { kind: 'bellchime_pagoda', x: 24, y: 7 },
    { kind: 'tree_golden', x: 22, y: 6 },
    { kind: 'tree_golden', x: 28, y: 6 },
    { kind: 'lily_pad', x: 28, y: 9 },
    { kind: 'bench', x: 26, y: 11 },

    // 4. Sunken Galleon Shipwreck Cove & Coral Boardwalk at (18, 54)!
    { kind: 'sunken_galleon', x: 15, y: 52 },
    { kind: 'sea_stack', x: 13, y: 55 },
    { kind: 'bench', x: 18, y: 56 },
    { kind: 'wood_post', x: 17, y: 56 },

    // 4b. Alolan Tapu Coral Atoll, Over-Water Stilt Longhouse & Giant Pearl Clam at (15, 62)!
    { kind: 'alola_atoll_deck', x: 13, y: 61 },
    { kind: 'alola_stilt_pavilion', x: 13, y: 59 },
    { kind: 'giant_pearl_clam', x: 10, y: 62 },
    { kind: 'tiki_flame_totem', x: 8, y: 63 },
    { kind: 'tiki_flame_totem', x: 18, y: 61 },
    { kind: 'tiki_flame_totem', x: 18, y: 63 },
    { kind: 'coral_reef_cluster', x: 10, y: 63 },
    { kind: 'coral_reef_cluster', x: 11, y: 64 },
    { kind: 'coral_reef_cluster', x: 15, y: 64 },

    // 5. Central Boulevard Architectural Landmarks (Poin 4)!
    { kind: 'boulevard_median', x: 47, y: 40 },
    { kind: 'route_gatehouse', x: 45, y: 57 },
    { kind: 'crystal_arch_bridge', x: 46, y: centBrY - 4 },
    { kind: 'boulevard_compass', x: 46, y: 81 },

    // 6. Twinleaf Lakeside Hamlet Props around Home & Neighbour (Poin 5)!
    { kind: 'village_well', x: 85, y: 84 },
    { kind: 'homestead_garden', x: 90, y: 84 },
    { kind: 'bench', x: 88, y: 85 },
    { kind: 'picnic', x: 81, y: 75 },
    { kind: 'picnic', x: 90, y: 92 },
    { kind: 'tree_golden', x: 92, y: 87 },
    { kind: 'sakura_stone_lantern', x: 93, y: 85 },
    { kind: 'sakura_stone_lantern', x: 92, y: 91 },
    { kind: 'lily_pad', x: 81, y: 70 },
    { kind: 'lily_pad', x: 86, y: 70 },

    // Cyber-Runic Digi-World Dimensional Gate Plaza (43..52, 90..96)!
    { kind: 'digi_sanctum_deck', x: 43, y: 90 },
    { kind: 'digi_code_pylon', x: 43, y: 90 },
    { kind: 'digi_code_pylon', x: 52, y: 90 },
    { kind: 'digi_code_pylon', x: 43, y: 95 },
    { kind: 'digi_code_pylon', x: 52, y: 95 },
    { kind: 'tree_golden', x: 40, y: 89 },
    { kind: 'tree_golden', x: 58, y: 89 },

    // Goldenrod/Celadon Neon Game Plaza around Arcade (21..33, 90..96) & Pokéathlon Ranger Park (24..36, 74..88)!
    { kind: 'arcade_neon_plaza', x: 21, y: 90 },
    { kind: 'arcade_prize_booth', x: 31, y: 91 },
    { kind: 'arcade_gachapon', x: 21, y: 92 },
    { kind: 'arcade_neon_lamp', x: 22, y: 95 },
    { kind: 'arcade_neon_lamp', x: 31, y: 95 },
    { kind: 'ranger_camp_terrace', x: 25, y: 77 },
    { kind: 'pokeathlon_park_deck', x: 25, y: 82 },
    { kind: 'pokeathlon_targets', x: 28, y: 81 },
    { kind: 'pokeathlon_stand', x: 32, y: 81 },
    { kind: 'bench', x: 26, y: 88 },
    { kind: 'sakura_stone_lantern', x: 34, y: 92 },
    { kind: 'bench', x: 38, y: 92 },
    { kind: 'sakura_stone_lantern', x: 41, y: 92 },
    { kind: 'tree_autumn', x: 22, y: 85 },
    { kind: 'tree_pine', x: 36, y: 85 },
    { kind: 'ruin_pillar', x: 40, y: 87 },
    { kind: 'ruin_pillar', x: 43, y: 87 },

    // Starlight Ember-Crystal Glade, Geothermal Cascade & Forge Sanctuary centered at (10, 95)!
    { kind: 'ember_glade_deck', x: 8, y: 93 },
    { kind: 'ember_cliff_cascade', x: 6, y: 90 },
    { kind: 'ember_forge_shrine', x: 9, y: 92 },
    { kind: 'ember_hearth_anvil', x: 13, y: 93 },
    { kind: 'sakura_stone_lantern', x: 18, y: 92 },
    { kind: 'sakura_stone_lantern', x: 18, y: 96 },
    { kind: 'bench', x: 13, y: 96 },
    { kind: 'lily_pad', x: 6, y: 93 },
    { kind: 'reeds', x: 7, y: 92 },
    { kind: 'glow_shroom', x: 15, y: 92 },
    { kind: 'tree_golden', x: 19, y: 91 },

    // Mirror Lake Sakura Tea Belvedere around Outpost Pavilion (69..75, 49..55)!
    { kind: 'mirror_tea_belvedere', x: 69, y: 49 },
    { kind: 'sakura_stone_lantern', x: 69, y: 48 },
    { kind: 'sakura_stone_lantern', x: 69, y: 55 },
    { kind: 'bench', x: 74, y: 51 },
    { kind: 'tree_sakura', x: 71, y: 48 },
    { kind: 'lily_pad', x: 76, y: 51 },
    { kind: 'lily_pad', x: 75, y: 54 },

    // Sacred Ilex Time-Shrine & Celestial Fairy Lagoon at (68, 93)!
    { kind: 'sacred_shrine', x: 67, y: 91 },
    { kind: 'sakura_stone_lantern', x: 66, y: 91 },
    { kind: 'sakura_stone_lantern', x: 70, y: 91 },
    { kind: 'sakura_stone_lantern', x: 66, y: 88 },
    { kind: 'sakura_stone_lantern', x: 70, y: 88 },
    { kind: 'torii', x: 68, y: 88 },
    { kind: 'tree_golden', x: 59, y: 88 },
    { kind: 'tree_sakura', x: 59, y: 95 },
    { kind: 'tree_sakura', x: 75, y: 95 },
    { kind: 'lily_pad', x: 64, y: 91 },
    { kind: 'lily_pad', x: 72, y: 91 },
    { kind: 'lily_pad', x: 64, y: 95 },
    { kind: 'lily_pad', x: 72, y: 95 },
    { kind: 'glow_shroom', x: 66, y: 95 },
    { kind: 'glow_shroom', x: 70, y: 95 },
    { kind: 'glow_shroom', x: 61, y: 92 },
    { kind: 'glow_shroom', x: 75, y: 92 },
    { kind: 'wood_post', x: 61, y: 95 },
    { kind: 'wood_post', x: 75, y: 95 },
    { kind: 'bench', x: 64, y: 88 },

    // 7. Pastoral Twinleaf Expansion: Lakeside Tea Gazebo, Day Care Ranch & Apricorn Honeybee Orchard!
    // A. Lakeside Tea Gazebo & Mooring Wharf (69..76, 73..75)
    { kind: 'lakeside_tea_gazebo', x: 69, y: 73 },
    { kind: 'sakura_stone_lantern', x: 72, y: 74 },
    { kind: 'sakura_stone_lantern', x: 76, y: 74 },
    { kind: 'bench', x: 75, y: 75 },
    { kind: 'tree_sakura', x: 67, y: 73 },
    { kind: 'tree_sakura', x: 78, y: 73 },
    { kind: 'lily_pad', x: 72, y: 71 },
    { kind: 'lily_pad', x: 76, y: 71 },

    // B. Pokémon Day Care Cottage & Sunny Clover Paddock (68..79, 79..84)
    { kind: 'daycare_ranch_yard', x: 68, y: 79 },
    { kind: 'daycare_cottage', x: 71, y: 79 },
    { kind: 'daycare_egg_nest', x: 69, y: 81 },
    { kind: 'daycare_trough', x: 69, y: 83 },
    { kind: 'daycare_windpump', x: 78, y: 80 },
    { kind: 'wood_post', x: 68, y: 79 },
    { kind: 'wood_post', x: 69, y: 79 },
    { kind: 'wood_post', x: 70, y: 79 },
    { kind: 'wood_post', x: 75, y: 79 },
    { kind: 'wood_post', x: 76, y: 79 },
    { kind: 'wood_post', x: 77, y: 79 },
    { kind: 'wood_post', x: 78, y: 79 },
    { kind: 'wood_post', x: 79, y: 79 },
    { kind: 'wood_post', x: 68, y: 80 },
    { kind: 'wood_post', x: 68, y: 81 },
    { kind: 'wood_post', x: 68, y: 82 },
    { kind: 'wood_post', x: 68, y: 83 },
    { kind: 'wood_post', x: 68, y: 84 },
    { kind: 'wood_post', x: 69, y: 84 },
    { kind: 'wood_post', x: 70, y: 84 },
    { kind: 'wood_post', x: 75, y: 84 },
    { kind: 'wood_post', x: 76, y: 84 },
    { kind: 'wood_post', x: 77, y: 84 },
    { kind: 'wood_post', x: 78, y: 84 },
    { kind: 'wood_post', x: 79, y: 80 },
    { kind: 'wood_post', x: 79, y: 81 },
    { kind: 'wood_post', x: 79, y: 82 },
    { kind: 'wood_post', x: 79, y: 83 },
    { kind: 'wood_post', x: 79, y: 84 },

    // C. Kurt's Apricorn & Combee Honeybee Orchard (75..80, 87..90)
    { kind: 'apricorn_tree', x: 75, y: 88 },
    { kind: 'honey_apiary', x: 76, y: 88 },
    { kind: 'apricorn_tree', x: 79, y: 88 },
    { kind: 'wood_post', x: 75, y: 87 },
    { kind: 'wood_post', x: 80, y: 87 },
    { kind: 'wood_post', x: 80, y: 88 },
  ];

  // Roadside Accent Trees breaking up remaining open patches
  const candidateTreeSpots: Array<{ x: number; y: number; kind: WorldDecoration['kind'] }> = [
    { x: 29, y: 59, kind: 'tree_oak' },
    { x: 34, y: 61, kind: 'tree_oak' },
    { kind: 'tree_sakura', x: 43, y: 61 },
    { kind: 'tree_oak', x: 37, y: 79 },
    { x: 24, y: 83, kind: 'tree_pine' },
  ];

  const occupiedLoot = new Set(HIDDEN_POKEBALL_ITEMS.map((i) => `${i.x},${i.y}`));
  for (const spot of candidateTreeSpots) {
    if (isInsideTownCore(spot.x, spot.y) || isInsideTownCore(spot.x + 1, spot.y + 1)) continue;
    let clear = true;
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 2; dx++) {
        const tx = spot.x + dx;
        const ty = spot.y + dy;
        if (
          !inBounds(tx, ty) ||
          ground[idx(tx, ty)] !== Tile.GRASS ||
          collision[idx(tx, ty)] !== 0 ||
          occupiedLoot.has(`${tx},${ty}`)
        ) {
          clear = false;
        }
      }
    }
    if (clear) {
      decorations.push(spot);
      collision[idx(spot.x, spot.y + 1)] = 1;
      collision[idx(spot.x + 1, spot.y + 1)] = 1;
    }
  }

  for (const dec of decorations) {
    if (
      dec.kind === 'boulder' ||
      dec.kind === 'ruin_pillar' ||
      dec.kind === 'spear_column' ||
      dec.kind === 'spear_brazier' ||
      dec.kind === 'glacier_lantern' ||
      dec.kind === 'crystal_minecart' ||
      dec.kind === 'fossil_workbench' ||
      dec.kind === 'sakura_stone_lantern' ||
      dec.kind === 'daycare_egg_nest' ||
      dec.kind === 'daycare_windpump' ||
      dec.kind === 'apricorn_tree' ||
      dec.kind === 'trident_brazier' ||
      dec.kind === 'tiki_flame_totem' ||
      dec.kind === 'giant_pearl_clam' ||
      dec.kind === 'botanical_lantern' ||
      dec.kind === 'cosmic_obelisk' ||
      dec.kind === 'digi_code_pylon' ||
      dec.kind === 'arcade_neon_lamp' ||
      dec.kind === 'wood_post' ||
      dec.kind === 'beach_umbrella'
    ) {
      if (inBounds(dec.x, dec.y)) collision[idx(dec.x, dec.y)] = 1;
    } else if (
      dec.kind === 'daycare_trough' ||
      dec.kind === 'honey_apiary' ||
      dec.kind === 'pokeathlon_targets' ||
      dec.kind === 'pokeathlon_stand' ||
      dec.kind === 'marina_ticket_kiosk' ||
      dec.kind === 'fisherman_net_rack' ||
      dec.kind === 'surfboard_rack' ||
      dec.kind === 'angler_berry_basket' ||
      dec.kind === 'alpine_onsen_bench' ||
      dec.kind === 'ember_hearth_anvil'
    ) {
      if (inBounds(dec.x, dec.y)) collision[idx(dec.x, dec.y)] = 1;
      if (inBounds(dec.x + 1, dec.y)) collision[idx(dec.x + 1, dec.y)] = 1;
    } else if (dec.kind === 'arcade_gachapon') {
      if (inBounds(dec.x, dec.y)) collision[idx(dec.x, dec.y)] = 1;
      if (inBounds(dec.x, dec.y + 1)) collision[idx(dec.x, dec.y + 1)] = 1;
    } else if (
      dec.kind === 'boulder_large' ||
      dec.kind === 'village_well' ||
      dec.kind === 'arcade_prize_booth'
    ) {
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          if (inBounds(dec.x + dx, dec.y + dy)) collision[idx(dec.x + dx, dec.y + dy)] = 1;
        }
      }
    } else if (dec.kind === 'ember_forge_shrine') {
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 3; dx++) {
          if (inBounds(dec.x + dx, dec.y + dy)) collision[idx(dec.x + dx, dec.y + dy)] = 1;
        }
      }
    } else if (dec.kind === 'homestead_garden') {
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 3; dx++) {
          if (inBounds(dec.x + dx, dec.y + dy)) collision[idx(dec.x + dx, dec.y + dy)] = 1;
        }
      }
    } else if (dec.kind === 'fallen_log') {
      if (inBounds(dec.x, dec.y)) collision[idx(dec.x, dec.y)] = 1;
      if (inBounds(dec.x + 1, dec.y)) collision[idx(dec.x + 1, dec.y)] = 1;
    } else if (dec.kind === 'torii') {
      if (inBounds(dec.x - 1, dec.y)) collision[idx(dec.x - 1, dec.y)] = 1;
      if (inBounds(dec.x + 1, dec.y)) collision[idx(dec.x + 1, dec.y)] = 1;
    } else if (dec.kind === 'marble_portico_pediment' || dec.kind === 'marble_portico_arch') {
      // 6-tile walkable classical marble portico: outer columns solid, 4 center lanes open
      if (inBounds(dec.x, dec.y)) collision[idx(dec.x, dec.y)] = 1;
      if (inBounds(dec.x + 5, dec.y)) collision[idx(dec.x + 5, dec.y)] = 1;
    } else if (dec.kind === 'marble_portico_sanctum') {
      // 5-tile walkable classical marble sanctuary arch: outer columns solid, 3 center lanes open
      if (inBounds(dec.x, dec.y)) collision[idx(dec.x, dec.y)] = 1;
      if (inBounds(dec.x + 4, dec.y)) collision[idx(dec.x + 4, dec.y)] = 1;
    } else if (dec.kind === 'marble_parthenon_temple') {
      // 7x4 walk-through Parthenon Pavilion: 8 outer/front/back column bases solid;
      // full 2-tile-tall E-W nave (y+1..y+2) & 3-tile-wide N-S central portal (x+2..x+4) stay 100% walkable!
      for (const ox of [0, 1, 5, 6]) {
        if (inBounds(dec.x + ox, dec.y)) collision[idx(dec.x + ox, dec.y)] = 1;
        if (inBounds(dec.x + ox, dec.y + 3)) collision[idx(dec.x + ox, dec.y + 3)] = 1;
      }
    } else if (dec.kind === 'marble_nymphaeum_belvedere') {
      // 6x4 walk-through Classical Roman Azure-Domed Nymphaeum Belvedere:
      // 4 outer corner column bases solid; entire 4-tile central courtyard (x+1..x+4, y..y+2) & side passages stay 100% walkable!
      for (const ox of [0, 5]) {
        if (inBounds(dec.x + ox, dec.y)) collision[idx(dec.x + ox, dec.y)] = 1;
        if (inBounds(dec.x + ox, dec.y + 3)) collision[idx(dec.x + ox, dec.y + 3)] = 1;
      }
    } else if (
      dec.kind === 'tree_oak' ||
      dec.kind === 'tree_palm' ||
      dec.kind === 'tree_pine' ||
      dec.kind === 'tree_sakura' ||
      dec.kind === 'tree_autumn' ||
      dec.kind === 'tree_golden'
    ) {
      if (inBounds(dec.x, dec.y + 1)) {
        collision[idx(dec.x, dec.y + 1)] = 1;
      }
    }
  }

  for (const item of HIDDEN_POKEBALL_ITEMS) {
    if (inBounds(item.x, item.y)) {
      collision[idx(item.x, item.y)] = 1;
    }
  }

  const extraSigns: Sign[] = [
    {
      id: 'sign_coral_pier',
      name: 'Olivine Sunset Marina & T-Head Pier',
      x: 19,
      y: 35,
      style: 'post',
      lines: [
        'OLIVINE SUNSET MARINA & T-HEAD OBSERVATION PIER ⚓🌅',
        'Walk to the tip of the T-Head pier (6, 36) to watch Kyogre & Lugia up close through the Brass Telescope!',
        "South: Captain Briney's Fishing Pier & Poseidon Aqueduct Falls.",
      ],
    },
    {
      id: 'sign_beach_oasis',
      name: 'Coconut Cape Tiki Smoothie & Surf Oasis',
      x: 21,
      y: 24,
      style: 'board',
      lines: [
        'COCONUT CAPE TIKI SMOOTHIE & SURF OASIS 🥥🏄‍♂️🌺',
        'Fresh coconut juice hut, beach bamboo mats, and beach volleyball court on West Palm Cape!',
        'Order a Moomoo-Berry Smoothie at the Tiki counter (18, 23) to restore stamina & boost sprint speed.',
      ],
    },
    {
      id: 'sign_alpine_onsen',
      name: 'Mt. Coronet Geothermal Footbath Onsen',
      x: 86,
      y: 37,
      style: 'board',
      lines: [
        'MT. CORONET GEOTHERMAL FOOTBATH ONSEN ♨️🏔️🌲',
        "Warm mineral hot-spring pools fed directly from the Ice Dragon Spout, flowing into Mirror Lake Falls!",
        'Take a seat on the Hinoki bench (88, 36) and press Space to warm your feet after hiking.',
      ],
    },
    {
      id: 'sign_boathouse',
      name: "Fisherman's Seaside Cottage",
      x: 20,
      y: 43,
      style: 'mailbox',
      lines: [
        "CAPTAIN BRINEY'S SEASIDE BOATHOUSE ⚓🐚",
        '"At dawn over Coral Bay, Kyogre and Lugia are often spotted slicing across the azure waves just off the pier!"',
      ],
    },
    {
      id: 'sign_coastal_cave',
      name: 'Seafoam Cliff Cavern',
      x: 26,
      y: 55,
      style: 'board',
      lines: [
        'SEAFOAM CLIFF CAVERN 🕳️🌊',
        'Echoes of crashing surf rumble from the ancient sea-stone tunnels behind this coastal cliff.',
      ],
    },
    {
      id: 'sign_highland_trail',
      name: 'Mt. Coronet Highland Trail',
      x: 70,
      y: 24,
      style: 'board',
      lines: [
        'MT. CORONET HIGHLAND SANCTUARY ⛰️💧',
        'Climb the limestone steps toward the Mountain River Bridge, Crystal Waterfall Grotto, and Spear Pillar Summit!',
      ],
    },
    {
      id: 'sign_waterfall_grotto',
      name: 'Glacier Waterfall Grotto',
      x: 90,
      y: 20,
      style: 'board',
      lines: [
        'GLACIER WATERFALL GROTTO 🕳️❄️',
        'Drifts of eternal glacial mist spill out from the stone cavern mouth behind this subterranean spring.',
      ],
    },
    {
      id: 'sign_mirror_lake',
      name: 'Lakeside Sakura Pavilion',
      x: 69,
      y: 54,
      style: 'post',
      lines: [
        'SAKURA TEA PAVILION & MIRROR LAKE 🌸🍵',
        'A serene resting pavilion overlooking the Mountain Waterfall and Sakura Island Bridge where Latias & Latios pause.',
      ],
    },
    {
      id: 'sign_ranger_cabin',
      name: 'Viridian Ranger Station',
      x: 27,
      y: 77,
      style: 'mailbox',
      lines: [
        'VIRIDIAN ROUTE RANGER CABIN 🌲🏡',
        "Southern forest ranger outpost of Zulfan's Town. Mind the one-way jump ledges and explore the western cliffside coves!",
      ],
    },
    {
      id: 'sign_south_bridge',
      name: 'Route 201 & Crystal Bridge',
      x: 45,
      y: 65,
      style: 'board',
      lines: [
        'CRYSTAL ARCH BRIDGE — SOUTH ROUTE 🌉',
        'South: Ancient Digi-World Sanctuary Portal (48, 96).',
        'Tip: Hop down grassy Ledges (↓) for a classic Pokémon shortcut!',
      ],
    },
    {
      id: 'sign_ember_caldera',
      name: 'Ember Ridge & Hot Springs',
      x: 12,
      y: 87,
      style: 'board',
      lines: [
        'EMBER RIDGE CALDERA & GEOTHERMAL HOT SPRINGS 🌋♨️',
        'Upper Crest: Ancient Magma Caldera & Red Orb Altar where Groudon rests.',
        'Lower Terrace: Mineral Hot Springs & Ancient Magma Cave Passages.',
      ],
    },
    {
      id: 'sign_ilex_shrine',
      name: 'Sacred Ilex Time-Shrine',
      x: 66,
      y: 92,
      style: 'board',
      lines: [
        'SACRED ILEX TIME-SHRINE & SPIRIT LAGOON ⛩️🌿✨',
        'An ancient hinoki timber shrine amidst forest springs where the Guardian Spirit of Time lingers.',
        '"Whoever walks with a clear heart shall be blessed with serenity & boundless inspiration."',
      ],
    },
    {
      id: 'sign_celestial_sundial',
      name: 'Celestial Sundial Sanctuary',
      x: 39,
      y: 54,
      style: 'board',
      lines: [
        'CELESTIAL SUNDIAL & STARLIGHT SANCTUARY 🌙✨🔮',
        'A cosmic quartz ring aligned along the sacred meridian uniting Arceus (North), Solgaleo, and Lunala.',
        '"When sunlight and moonlight converge over the starpool, the path forward shines bright."',
      ],
    },
    {
      id: 'sign_floaroma_windmill',
      name: 'Floaroma Honey Windmill',
      x: 54,
      y: 61,
      style: 'board',
      lines: [
        'FLOAROMA WINDMILL & HONEY-BLOSSOM MEADOW 🌻🌬️🍯',
        'Eco-friendly wind turbines generating clean power alongside fragrant wildflower honey beds in south town.',
        '"Sea breezes spin the sails endlessly, carrying blossom nectar all the way to Mirror Lake."',
      ],
    },
    {
      id: 'sign_river_watermill',
      name: 'Crystal River Watermill',
      x: 54,
      y: 75,
      style: 'board',
      lines: [
        "CRYSTAL RIVER WATERMILL & ANGLER'S WHARF 🌊⚙️🎣",
        'A cedar-wood watermill powered by the clear currents of Crystal River, complete with a golden Koi fishing pier.',
        '"Listen to the splash of the waterwheel and cool river breeze where trainers gather to unwind."',
      ],
    },
    {
      id: 'sign_tidal_grotto',
      name: 'Tidal Sea-Glass Grotto',
      x: 25,
      y: 20,
      style: 'board',
      lines: [
        'TIDAL SEA-GLASS ARCH & ACROPOLIS FALLS 🌊💎🏛️',
        "Clear waterfalls from Dev Center's lotus pool tumble down the stone cliffs into the pearl lagoon of West Bay.",
        '"An ancient prism arch where ocean surf and mountain springs resonate in harmony."',
      ],
    },
    {
      id: 'sign_newmoon_lagoon',
      name: 'Newmoon Crescent Island',
      x: 10,
      y: 73,
      style: 'board',
      lines: [
        'NEWMOON CRESCENT ISLAND & DREAM SANCTUARY 🌑🌙✨',
        'Crescent moonstone isle at the western bend of Crystal River where Darkrai guards the balance of dreams.',
        '"Beneath the silver crescent and amethyst lanterns, nightmares soften into starlit calm."',
      ],
    },
    {
      id: 'sign_glitter_lighthouse',
      name: 'Shining Glitter Lighthouse',
      x: 25,
      y: 33,
      style: 'board',
      lines: [
        'SHINING GLITTER LIGHTHOUSE & SEA BELVEDERE 🗼🌊✨',
        'A golden beacon perched on the western coastal cliffs guiding sailors past Coral Bay & Treasure Isle.',
        '"From this lantern balcony, the mighty silhouettes of Kyogre and Lugia can be seen crossing the horizon!"',
      ],
    },
    {
      id: 'sign_crystal_greenhouse',
      name: 'Royal Crystal Botanical Orangerie',
      x: 50,
      y: 81,
      style: 'board',
      lines: [
        'ROYAL CRYSTAL ORANGERIE & LOTUS FOUNTAIN PARTERRE 🌺🏛️⛲',
        'A Victorian-Lumiose wrought-iron glass conservatory cultivating Gracidea orchids, Roselia, and healing spores.',
        'Stand on the Sun-Rose Medallion (53, 80) or in front of the Lotus Fountain to recharge your energy!',
      ],
    },
    {
      id: 'sign_meteor_crater',
      name: 'Eternatus Meteorite Crater',
      x: 51,
      y: 88,
      style: 'board',
      lines: [
        'COSMIC METEORITE CRATER & DYNAMAX CORE ☄️⚡🔮',
        'An ancient meteorite impact crater pulsing with star plasma energy in resonance with Eternatus to the south.',
        '"Telemetry pylons log an unbroken heartbeat of cosmic particles echoing for millennia."',
      ],
    },
    {
      id: 'sign_bellchime_grove',
      name: 'Bellchime Golden Bamboo Grove',
      x: 23,
      y: 11,
      style: 'board',
      lines: [
        'BELLCHIME BAMBOO GROVE & WIND-BELL PAGODA 🎋🎐✨',
        'A golden wind-bell pagoda and tranquil bamboo fountain nestled between the north coast and Acropolis cliffs.',
        '"Every sea gust rings the crystal chimes with a calm, restorative chime."',
      ],
    },
    {
      id: 'sign_shipwreck_cove',
      name: 'Sunken Galleon Shipwreck Cove',
      x: 20,
      y: 56,
      style: 'board',
      lines: [
        'SUNKEN GALLEON COVE & CORAL TIDE-POOL 🏴‍☠️⚓🐚',
        'The wreck of an ancient oak explorer galleon resting in the turquoise coral cove, now a glowing reef habitat.',
        '"The captain’s cracked treasure chest still glints with gold coins through the rising tide!"',
      ],
    },
    {
      id: 'sign_sakura_eon',
      name: 'Alto Mare Soul-Dew Sakura Sanctuary',
      x: 83,
      y: 63,
      style: 'board',
      lines: [
        'ALTO MARE SOUL-DEW & SAKURA SANCTUM ISLAND 🌸💎✈️',
        'A sacred marble rotunda in the middle of Mirror Lake where the Soul Dew jewel resonates with Latias & Latios.',
        'Stand on the Eon Wing Medallion (83, 61) and press Space to feel the island’s luminous harmony!',
      ],
    },
    {
      id: 'sign_crystal_mine',
      name: 'Mt. Coronet Crystal & Fossil Mine',
      x: 77,
      y: 19,
      style: 'board',
      lines: [
        'MT. CORONET CRYSTAL GEODE MINE & FOSSIL OUTPOST ⛏️💎🦴',
        'Subterranean Sinnoh Grand Underground gem tunnels guarded vigilantly by Tyranitar.',
        'Inspect the gem ore carts, fossil excavation tables, or step onto the track turntable (75, 17) to study crystals!',
      ],
    },
    {
      id: 'sign_dragon_sanctuary',
      name: "Dragon's Den Glacier Pavilion",
      x: 87,
      y: 28,
      style: 'board',
      lines: [
        "DRAGON'S DEN & GLACIER SPRING PAVILION 🐉❄️🏯",
        'A cedar temple pavilion with jade-ice eaves where dragon guardians (Kyurem & Salamence) purify highland glacier springs.',
        'The dragon-head stone spout to the south pours crystal water straight toward Mirror Lake Waterfall!',
      ],
    },
    {
      id: 'sign_spear_pillar',
      name: 'Spear Pillar Sky Sanctuary',
      x: 83,
      y: 18,
      style: 'board',
      lines: [
        'SPEAR PILLAR SKY TEMPLE 🏛️✨🐉',
        'Sacred altar where the Adamant Orb (Dialga), Lustrous Orb (Palkia), and Jade Dragon Crest (Rayquaza) balance space, time, and sky.',
        'Step onto the Cosmic Seal at the temple center (87, 12) and press Space to feel the sky resonance!',
      ],
    },
    {
      id: 'sign_twinleaf_hamlet',
      name: 'Twinleaf Lakeside Hamlet',
      x: 83,
      y: 83,
      style: 'post',
      lines: [
        'TWINLEAF LAKESIDE HAMLET 🏡🌻🌊',
        'North: Home Manor & Mirror Lake Private Pier.',
        'West: Pokémon Day Care Ranch, Lakeside Tea Gazebo & Apricorn Orchard.',
        'South: Village Stone Well, Sunflower Patch & Neighbour House.',
      ],
    },
    {
      id: 'sign_daycare_ranch',
      name: 'Solaceon Pokémon Day Care Ranch',
      x: 71,
      y: 84,
      style: 'board',
      lines: [
        'SOLACEON POKÉMON DAY CARE RANCH 🏡🥚🐾',
        'A cozy Pokémon nursery cottage with Clover Paddocks, Wooden Windmill, and Mystery Egg Nest!',
        'Stand on the Egg-Heart Medallion (73, 82) or check the straw nest to feel new life stirring.',
      ],
    },
    {
      id: 'sign_apricorn_orchard',
      name: "Kurt's Apricorn & Honeybee Orchard",
      x: 79,
      y: 89,
      style: 'post',
      lines: [
        "KURT'S APRICORN & COMBEE HONEYAPIARY 🍑🐝🍯",
        'Choice Apricorn orchards harvested for crafting traditional Friend & Lure Balls alongside village honey hives.',
      ],
    },
    {
      id: 'sign_trident_sanctuary',
      name: 'Poseidon Trident Aqueduct & Cascade',
      x: 27,
      y: 47,
      style: 'board',
      lines: [
        'POSEIDON TRIDENT AQUEDUCT & EMPOLEON CASCADE 🔱🌊🏛️',
        'A sapphire-domed marble aqueduct channeling mountain spring water across the Infinity Pool and cascading down the west cliffs into the bay!',
        'Stand on the Golden Trident Mosaic (28, 43) and press Space to trigger the fountain geysers & shift the sky!',
      ],
    },
    {
      id: 'sign_alola_atoll',
      name: 'Alolan Tapu Coral Atoll & Stilt Longhouse',
      x: 19,
      y: 61,
      style: 'board',
      lines: [
        'ALOLAN TAPU CORAL ATOLL & PEARL SANCTUARY 🌺🗿🐚',
        'A golden-thatched ocean stilt longhouse inspired by Seafolk Village, watched over by Tiki Torch Totems & Polynesian outriggers!',
        'Walk to the western pier tip to admire the Giant Rainbow Pearl Clam or press Space on the center deck (15, 62)!',
      ],
    },
    {
      id: 'sign_pokeathlon_park',
      name: 'Pokéathlon Adventure & Agility Course',
      x: 24,
      y: 85,
      style: 'board',
      lines: [
        'POKÉATHLON AGILITY TRACK & RANGER OUTPOST 🏅🏃‍♂️🎯',
        'Official HGSS clay agility track equipped with Substitute Training Dummies, Aprijuice Trophy Table & Ranger Campfire Terrace!',
        'Stand on the Pokéathlon Wing-Fire Medallion (29, 84) and press Space to fire up your training spirit!',
      ],
    },
    {
      id: 'sign_tea_belvedere',
      name: 'Mirror Lake Sakura Tea Belvedere',
      x: 72,
      y: 55,
      style: 'post',
      lines: [
        'MIRROR LAKE SAKURA TEA BELVEDERE 🍵🌸🌊',
        'Cedarwood tea pavilion and waterfront deck on the western shore of Mirror Lake connected straight from the Contact Patio.',
      ],
    },
    {
      id: 'sign_obsidian_glade',
      name: 'Starlight Ember-Crystal Glade',
      x: 16,
      y: 93,
      style: 'board',
      lines: [
        'STARLIGHT EMBER-CRYSTAL GLADE & GEOTHERMAL CASCADE 🔥✨♨️',
        'Volcanic crystal smithy pavilion and mineral hot-spring waterfall nestled beneath Ember Ridge’s southern cliffs.',
        'Step on the Ember-Star Medallion (10, 95) for a speed blessing, or unwind on the Hinoki Onsen Bench (6, 96)!',
      ],
    },
  ];

  for (const s of extraSigns) {
    if (inBounds(s.x, s.y)) collision[idx(s.x, s.y)] = 1;
  }

  const extraLamps: Lamp[] = [
    { x: 16, y: 35, radius: 36, color: 'warm' },
    // Pier-bollard lanterns (shifted inland off the Lugia west ocean tiles!)
    { x: 9, y: 36, radius: 34, color: 'warm' },
    { x: 13, y: 36, radius: 34, color: 'warm' },
    { x: 18, y: 22, radius: 36, color: 'amber' },
    { x: 17, y: 13, radius: 36, color: 'amber' },
    { x: 20, y: 22, radius: 36, color: 'amber' },
    { x: 13, y: 41, radius: 34, color: 'warm' },
    { x: 27, y: 66, radius: 34, color: 'warm' },
    // Spear Pillar Summit Shrine (North-East Sacred Sanctuary)
    { x: 86, y: 33, radius: 36, color: 'cyan' },
    { x: 91, y: 33, radius: 36, color: 'cyan' },
    { x: 20, y: 44, radius: 34, color: 'warm' },
    { x: 22, y: 27, radius: 34, color: 'warm' },
    { x: 22, y: 48, radius: 34, color: 'warm' },
    { x: 70, y: 24, radius: 34, color: 'warm' },
    { x: 78, y: 24, radius: 34, color: 'warm' },
    { x: 88, y: 24, radius: 36, color: 'warm' },
    { x: 84, y: 17, radius: 40, color: 'gold' },
    { x: 90, y: 17, radius: 40, color: 'gold' },
    { x: 87, y: 8, radius: 44, color: 'cyan' },
    { x: 88, y: 27, radius: 36, color: 'cyan' },
    { x: 92, y: 27, radius: 36, color: 'warm' },
    { x: 90, y: 26, radius: 36, color: 'amber' },
    { x: 75, y: 16, radius: 36, color: 'amber' },
    { x: 73, y: 17, radius: 34, color: 'gold' },
    { x: 69, y: 55, radius: 34, color: 'warm' },
    { x: 81, y: 59, radius: 36, color: 'gold' },
    { x: 86, y: 59, radius: 36, color: 'warm' },
    { x: 83, y: 58, radius: 38, color: 'gold' },
    { x: 25, y: 78, radius: 36, color: 'amber' },
    { x: 45, y: 66, radius: 34, color: 'warm' },
    { x: 50, y: 66, radius: 34, color: 'warm' },
    { x: 45, y: 76, radius: 34, color: 'warm' },
    { x: 50, y: 76, radius: 34, color: 'warm' },
    { x: 44, y: 58, radius: 36, color: 'gold' },
    { x: 51, y: 58, radius: 36, color: 'gold' },
    { x: 20, y: 66, radius: 34, color: 'warm' },
    { x: 66, y: 66, radius: 34, color: 'warm' },
    // South Digi-Gate Sanctuary Portal pylons
    { x: 43, y: 90, radius: 38, color: 'cyan' },
    { x: 52, y: 90, radius: 38, color: 'cyan' },
    { x: 43, y: 95, radius: 40, color: 'gold' },
    { x: 52, y: 95, radius: 40, color: 'gold' },
    { x: 69, y: 48, radius: 34, color: 'warm' },
    { x: 69, y: 55, radius: 34, color: 'warm' },
    // 4 Pokéathlon Stadium Corner Floodlights + Starlight Promenade Lanterns
    { x: 24, y: 82, radius: 36, color: 'warm' },
    { x: 35, y: 82, radius: 36, color: 'warm' },
    { x: 24, y: 87, radius: 36, color: 'warm' },
    { x: 35, y: 87, radius: 36, color: 'warm' },
    { x: 34, y: 92, radius: 34, color: 'warm' },
    { x: 41, y: 92, radius: 34, color: 'warm' },
    { x: 26, y: 52, radius: 34, color: 'gold' },
    // Lamps for relocated Home (91,77), Neighbour (86,91) & Arcade (27,92)
    { x: 88, y: 82, radius: 36, color: 'warm' },
    { x: 94, y: 82, radius: 36, color: 'warm' },
    { x: 82, y: 94, radius: 34, color: 'warm' },
    { x: 89, y: 94, radius: 34, color: 'warm' },
    // Lamps for Celestial Sundial (41,53) & Floaroma Windmill (56,60)
    { x: 39, y: 51, radius: 36, color: 'magenta' },
    { x: 43, y: 51, radius: 36, color: 'cyan' },
    { x: 53, y: 60, radius: 36, color: 'warm' },
    { x: 59, y: 60, radius: 36, color: 'warm' },
    // Lamps for Crystal River Watermill (56,74) & Tidal Waterfall Grotto (27,19)
    { x: 61, y: 73, radius: 34, color: 'warm' },
    { x: 53, y: 75, radius: 34, color: 'warm' },
    { x: 25, y: 19, radius: 36, color: 'cyan' },
    { x: 29, y: 21, radius: 36, color: 'cyan' },
    // Lamps for Newmoon Crescent Island (12,72)
    { x: 10, y: 72, radius: 38, color: 'magenta' },
    { x: 15, y: 72, radius: 38, color: 'cyan' },
    { x: 13, y: 77, radius: 34, color: 'gold' },
    // Beacon & Promenade Lamps for Shining Glitter Lighthouse (27,32)
    { x: 26, y: 33, radius: 38, color: 'gold' },
    { x: 29, y: 33, radius: 38, color: 'amber' },
    // Lamps for Royal Orangerie (53,80), Meteor Crater (54,87), Bellchime Pagoda (25,9) & Shipwreck Cove (18,54)
    { x: 50, y: 79, radius: 36, color: 'gold' },
    { x: 57, y: 79, radius: 36, color: 'gold' },
    { x: 61, y: 79, radius: 36, color: 'gold' },
    { x: 53, y: 78, radius: 36, color: 'warm' },
    { x: 51, y: 85, radius: 36, color: 'magenta' },
    { x: 57, y: 85, radius: 36, color: 'cyan' },
    { x: 52, y: 88, radius: 36, color: 'magenta' },
    { x: 56, y: 88, radius: 36, color: 'cyan' },
    { x: 23, y: 9, radius: 36, color: 'gold' },
    { x: 27, y: 10, radius: 36, color: 'gold' },
    { x: 20, y: 53, radius: 34, color: 'warm' },
    // Game Corner Arcade marquee lamps
    { x: 22, y: 95, radius: 36, color: 'magenta' },
    { x: 31, y: 95, radius: 36, color: 'cyan' },
    // Ember Ridge Summit & Hot Spring Lanterns
    { x: 11, y: 83, radius: 38, color: 'amber' },
    { x: 17, y: 86, radius: 34, color: 'warm' },
    // Sacred Ilex Time-Shrine Spirit Lanterns (around 68, 93)
    { x: 66, y: 91, radius: 36, color: 'gold' },
    { x: 70, y: 91, radius: 36, color: 'gold' },
    { x: 66, y: 88, radius: 34, color: 'warm' },
    { x: 70, y: 88, radius: 34, color: 'warm' },
    { x: 61, y: 93, radius: 34, color: 'warm' },
    { x: 75, y: 93, radius: 34, color: 'warm' },
    // Lakeside Tea Gazebo, Pokémon Day Care Ranch, Apricorn Apiary, Harvest Crossroads & Twinleaf Garden Lanterns
    { x: 70, y: 74, radius: 34, color: 'warm' },
    { x: 72, y: 74, radius: 32, color: 'warm' },
    { x: 76, y: 74, radius: 32, color: 'warm' },
    { x: 73, y: 80, radius: 36, color: 'warm' },
    { x: 69, y: 81, radius: 32, color: 'gold' },
    { x: 77, y: 88, radius: 34, color: 'gold' },
    { x: 64, y: 80, radius: 34, color: 'warm' },
    { x: 85, y: 84, radius: 36, color: 'gold' },
    { x: 93, y: 85, radius: 34, color: 'warm' },
    { x: 92, y: 91, radius: 34, color: 'warm' },
    // Poseidon Trident Aqueduct Dome & Aqua-Flame Braziers at (28, 43)
    { x: 28, y: 39, radius: 42, color: 'cyan' },
    { x: 25, y: 41, radius: 36, color: 'cyan' },
    { x: 25, y: 44, radius: 36, color: 'cyan' },
    { x: 33, y: 41, radius: 36, color: 'gold' },
    { x: 33, y: 45, radius: 36, color: 'gold' },
    // Alolan Tapu Tiki Flame-Totems at (15, 62)
    { x: 18, y: 61, radius: 36, color: 'amber' },
    { x: 18, y: 63, radius: 36, color: 'amber' },
    { x: 8, y: 63, radius: 34, color: 'warm' },
    { x: 14, y: 60, radius: 36, color: 'gold' },
    { x: 10, y: 62, radius: 34, color: 'amber' },
    // Starlight Ember-Crystal Glade, Geothermal Cascade & Forge Sanctuary at (10, 95)
    { x: 10, y: 93, radius: 44, color: 'amber' },
    { x: 10, y: 95, radius: 38, color: 'gold' },
    { x: 13, y: 93, radius: 36, color: 'cyan' },
    { x: 6, y: 92, radius: 36, color: 'cyan' },
    { x: 18, y: 93, radius: 34, color: 'warm' },
    { x: 18, y: 96, radius: 34, color: 'warm' },
    { x: 8, y: 96, radius: 34, color: 'warm' },
  ];

  return { decorations, extraSigns, extraLamps };
}
