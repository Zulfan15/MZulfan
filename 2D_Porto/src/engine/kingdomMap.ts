import { Tile, type Dir, type Lamp, type Sign, type TownData, type TownMap } from './types';

export const KINGDOM_COLS = 100;
export const KINGDOM_ROWS = 100;

export const KINGDOM_SPAWN = {
  x: 50,
  y: 12,
  dir: 'down' as Dir,
};

export const KINGDOM_RETURN_GATE = {
  xMin: 47,
  xMax: 52,
  yMin: 3,
  yMax: 5,
  centerX: 50,
  centerY: 4,
  terraceXMin: 46,
  terraceXMax: 53,
  terraceYMin: 2,
  terraceYMax: 7,
} as const;

export const KINGDOM_HARBOUR_GATE = {
  xMin: 47,
  xMax: 52,
  yMin: 97,
  yMax: 99,
  centerX: 50,
  centerY: 98,
  gatehouseXMin: 42,
  gatehouseXMax: 57,
  gatehouseYMin: 90,
  gatehouseYMax: 95,
  returnSpawn: { x: 50, y: 94, dir: 'up' as Dir },
} as const;

export const KINGDOM_BUILDING_DOORS = {
  castle: { xs: [48, 49, 50, 51], y: 31, route: '/kingdom/castle', spawn: { x: 50, y: 33, dir: 'down' as Dir } },
  blacksmith: { xs: [19, 20, 21], y: 27, route: '/kingdom/blacksmith', spawn: { x: 20, y: 29, dir: 'down' as Dir } },
  tavern: { xs: [79, 80], y: 28, route: '/kingdom/tavern', spawn: { x: 79, y: 30, dir: 'down' as Dir } },
  'mage-tower': { xs: [19, 20], y: 54, route: '/kingdom/mage-tower', spawn: { x: 20, y: 56, dir: 'down' as Dir } },
  barracks: { xs: [79, 80, 81], y: 49, route: '/kingdom/barracks', spawn: { x: 80, y: 51, dir: 'down' as Dir } },
  jousting: { xs: [23, 24, 25, 26], y: 74, route: '/kingdom/jousting', spawn: { x: 25, y: 76, dir: 'down' as Dir } },
  chapel: { xs: [73, 74, 75, 76], y: 82, route: '/kingdom/chapel', spawn: { x: 75, y: 84, dir: 'down' as Dir } },
} as const;

export const KINGDOM_STRUCTURES = {
  royal_castle: { x: 38, y: 15, w: 24, h: 17 },
  blacksmith_forge: { x: 14, y: 16, w: 13, h: 12 },
  medieval_tavern: { x: 73, y: 16, w: 14, h: 13 },
  excalibur_shrine: { x: 47, y: 49, w: 6, h: 5 },
  mage_tower: { x: 15, y: 39, w: 10, h: 16 },
  knights_barracks: { x: 73, y: 39, w: 15, h: 11 },
  jousting_arena: { x: 8, y: 66, w: 34, h: 23 },
  royal_chapel: { x: 64, y: 66, w: 22, h: 17 },
} as const;

export const KINGDOM_ZONES = {
  tier3Plateau: { xMin: 33, xMax: 66, yMin: 14, yMax: 38 },
  rearRingRoad: { xMin: 28, xMax: 71, yMin: 12, yMax: 13 },
  tier2Promenade: { xMin: 10, xMax: 89, yMin: 33, yMax: 36 },
  blacksmithWard: { xMin: 11, xMax: 29, yMin: 14, yMax: 33 },
  mageHill: { xMin: 10, xMax: 29, yMin: 37, yMax: 61 },
  excaliburPlaza: { xMin: 34, xMax: 65, yMin: 41, yMax: 63 },
  tavernWard: { xMin: 70, xMax: 89, yMin: 14, yMax: 34 },
  barracksWard: { xMin: 70, xMax: 89, yMin: 38, yMax: 61 },
  kingsAvenue: { xMin: 46, xMax: 53, yMin: 64, yMax: 89 },
  joustingWard: { xMin: 8, xMax: 41, yMin: 66, yMax: 88 },
  chapelWard: { xMin: 58, xMax: 91, yMin: 65, yMax: 88 },
  southGatehouse: { xMin: 42, xMax: 57, yMin: 90, yMax: 95 },
} as const;

export interface KingdomLandmark {
  id: string;
  name: string;
  subType: string;
  x: number;
  y: number;
  w: number;
  h: number;
  interactX: number;
  interactY: number;
  dialogue: string;
}

export const KINGDOM_LANDMARKS: KingdomLandmark[] = [
  {
    id: 'royal_castle',
    name: 'Grand Royal Citadel',
    subType: 'royal_castle',
    ...KINGDOM_STRUCTURES.royal_castle,
    interactX: 50,
    interactY: 33,
    dialogue:
      'GRAND ROYAL CITADEL OF AVALON: Towering Tier-3 limestone keep crowned with deep slate roofs and crimson-gold lion banners.',
  },
  {
    id: 'blacksmith_forge',
    name: 'Dragonflame Blacksmith',
    subType: 'blacksmith_forge',
    ...KINGDOM_STRUCTURES.blacksmith_forge,
    interactX: 20,
    interactY: 29,
    dialogue:
      'DRAGONFLAME BLACKSMITH & ARMORY: Sparks erupt beside the West Canal as master smiths temper blades and knight shields.',
  },
  {
    id: 'medieval_tavern',
    name: 'The Golden Griffin Inn',
    subType: 'medieval_tavern',
    ...KINGDOM_STRUCTURES.medieval_tavern,
    interactX: 79,
    interactY: 30,
    dialogue:
      'THE GOLDEN GRIFFIN TAVERN & INN: Warm oak framing, hearthsmoke, and amber mullioned windows overlooking the East Canal.',
  },
  {
    id: 'mage_tower',
    name: 'Astral Mage Sanctum',
    subType: 'mage_tower',
    ...KINGDOM_STRUCTURES.mage_tower,
    interactX: 20,
    interactY: 56,
    dialogue:
      'ASTRAL MAGE SANCTUM: Cylindrical slate-spired wizard observatory perched atop its craggy limestone hill overlooking West Ward.',
  },
  {
    id: 'knights_barracks',
    name: "Knights' Order Barracks",
    subType: 'knights_barracks',
    ...KINGDOM_STRUCTURES.knights_barracks,
    interactX: 80,
    interactY: 51,
    dialogue:
      "ROYAL KNIGHTS' ORDER BARRACKS: Crenellated granite garrison hall opening onto an expansive sand training yard.",
  },
  {
    id: 'excalibur_shrine',
    name: 'Excalibur Crystal Shrine',
    subType: 'excalibur_shrine',
    ...KINGDOM_STRUCTURES.excalibur_shrine,
    interactX: 50,
    interactY: 54,
    dialogue:
      'EXCALIBUR CRYSTAL SHRINE: Tiered octagonal limestone dais cradling the luminous sovereign blade at the heart of Avalon Plaza.',
  },
  {
    id: 'jousting_arena',
    name: 'Royal Jousting Arena',
    subType: 'jousting_arena',
    ...KINGDOM_STRUCTURES.jousting_arena,
    interactX: 25,
    interactY: 76,
    dialogue:
      'ROYAL JOUSTING ARENA & LISTS: Crimson-and-gold tournament pavilion framing the golden-sand tilting lists.',
  },
  {
    id: 'royal_chapel',
    name: 'Stained-Glass Abbey',
    subType: 'royal_chapel',
    ...KINGDOM_STRUCTURES.royal_chapel,
    interactX: 75,
    interactY: 84,
    dialogue:
      'SAINT AVALON ABBEY: Gothic limestone cathedral with flying buttresses, radiant Rose Window, and vaulted belltower.',
  },
];

export interface KingdomMicroSpot {
  id: string;
  label: string;
  icon: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  interactX: number;
  interactY: number;
  solid?: boolean;
  facing?: Dir;
}

export const KINGDOM_MICRO_SPOTS: ReadonlyArray<KingdomMicroSpot> = [
  {
    id: 'royal-notice-board',
    label: 'Royal Notice Board',
    icon: '📜',
    x: 45,
    y: 47,
    interactX: 45,
    interactY: 48,
    solid: true,
    facing: 'up',
  },
  {
    id: 'signpost-plaza-north',
    label: 'Imperial Plaza Signpost',
    icon: '🪧',
    x: 46,
    y: 40,
    interactX: 46,
    interactY: 41,
    solid: true,
    facing: 'up',
  },
  {
    id: 'signpost-kings-avenue',
    label: "King's Avenue Signpost",
    icon: '🧭',
    x: 45,
    y: 66,
    interactX: 46,
    interactY: 66,
    solid: true,
    facing: 'left',
  },
  {
    id: 'west-canal-fishing-pier',
    label: 'West Forge Pier',
    icon: '🎣',
    x: 8,
    y: 26,
    interactX: 8,
    interactY: 26,
    solid: false,
    facing: 'left',
  },
  {
    id: 'east-canal-fishing-pier',
    label: 'East Tavern Pier',
    icon: '🎣',
    x: 91,
    y: 31,
    interactX: 91,
    interactY: 31,
    solid: false,
    facing: 'right',
  },
  {
    id: 'west-glade-chest',
    label: 'Whispering Glade Chest',
    icon: '🗝️',
    x: 2,
    y: 44,
    interactX: 2,
    interactY: 45,
    solid: true,
    facing: 'up',
  },
  {
    id: 'east-glade-chest',
    label: 'Sunlit Oak Chest',
    icon: '🗝️',
    x: 97,
    y: 44,
    interactX: 97,
    interactY: 45,
    solid: true,
    facing: 'up',
  },
  {
    id: 'castle-rose-chest',
    label: 'Sovereign Rose Coffer',
    icon: '💎',
    x: 63,
    y: 16,
    interactX: 63,
    interactY: 17,
    solid: true,
    facing: 'up',
  },
  {
    id: 'chapel-cloister-chest',
    label: 'Abbey Relic Coffer',
    icon: '⛪',
    x: 62,
    y: 75,
    interactX: 62,
    interactY: 76,
    solid: true,
    facing: 'up',
  },
  {
    id: 'castle-rose-vista',
    label: 'Citadel Terrace Vista',
    icon: '🌅',
    x: 37,
    y: 32,
    interactX: 37,
    interactY: 33,
    solid: true,
    facing: 'up',
  },
  {
    id: 'west-canal-vista',
    label: 'Canal Overlook Bench',
    icon: '🪑',
    x: 9,
    y: 52,
    interactX: 10,
    interactY: 52,
    solid: true,
    facing: 'left',
  },
  {
    id: 'travelling-caravan-stand',
    label: 'Travelling Caravan',
    icon: '🚐',
    x: 55,
    y: 59,
    interactX: 54,
    interactY: 59,
    solid: true,
    facing: 'right',
  },
];

export const KingdomZone = {
  FOREST: 0,
  WATER_MOAT: 1,
  WATER_BROOK: 2,
  WALL_CURTAIN: 3,
  GATEHOUSE_TOWER: 4,
  CLIFF_T3: 5,
  CLIFF_T2: 6,
  CLIFF_HILL: 7,
  STAIRS_STONE: 8,
  GRASS_T3: 9,
  GRASS_T2: 10,
  GRASS_T1: 11,
  COBBLE: 12,
  PLAZA: 13,
  CARPET: 14,
  SAND: 15,
  BRIDGE: 16,
  BUILDING_SOLID: 17,
  STALL_SOLID: 18,
} as const;

export type KingdomZoneId = (typeof KingdomZone)[keyof typeof KingdomZone];

export interface KingdomProp {
  kind:
    | 'stall'
    | 'brazier'
    | 'banner'
    | 'target'
    | 'dummy'
    | 'well'
    | 'pine'
    | 'oak'
    | 'bench'
    | 'barrel'
    | 'flower'
    | 'tilt_rail';
  x: number;
  y: number;
  w: number;
  h: number;
  solid: boolean;
  variant?: number;
}

export const KINGDOM_MARKET_STALLS: ReadonlyArray<{ x: number; y: number; w: number; h: number; color: string; accent: string }> = [
  { x: 37, y: 44, w: 3, h: 3, color: '#991b1b', accent: '#f59e0b' },
  { x: 60, y: 44, w: 3, h: 3, color: '#1d4ed8', accent: '#fde047' },
  { x: 37, y: 57, w: 3, h: 3, color: '#047857', accent: '#f59e0b' },
  { x: 60, y: 57, w: 3, h: 3, color: '#7e22ce', accent: '#fde047' },
];

export const KINGDOM_PROPS: ReadonlyArray<KingdomProp> = [
  // King's Avenue flanking braziers & banners (X=45 and X=54 — strictly clear of X=46..53 road)
  { kind: 'brazier', x: 45, y: 68, w: 1, h: 1, solid: true },
  { kind: 'brazier', x: 54, y: 68, w: 1, h: 1, solid: true },
  { kind: 'banner', x: 45, y: 71, w: 1, h: 1, solid: true, variant: 0 },
  { kind: 'banner', x: 54, y: 71, w: 1, h: 1, solid: true, variant: 1 },
  { kind: 'brazier', x: 45, y: 74, w: 1, h: 1, solid: true },
  { kind: 'brazier', x: 54, y: 74, w: 1, h: 1, solid: true },
  { kind: 'banner', x: 45, y: 77, w: 1, h: 1, solid: true, variant: 1 },
  { kind: 'banner', x: 54, y: 77, w: 1, h: 1, solid: true, variant: 0 },
  { kind: 'brazier', x: 45, y: 80, w: 1, h: 1, solid: true },
  { kind: 'brazier', x: 54, y: 80, w: 1, h: 1, solid: true },
  { kind: 'banner', x: 45, y: 83, w: 1, h: 1, solid: true, variant: 0 },
  { kind: 'banner', x: 54, y: 83, w: 1, h: 1, solid: true, variant: 1 },
  { kind: 'brazier', x: 45, y: 85, w: 1, h: 1, solid: true },
  { kind: 'brazier', x: 54, y: 85, w: 1, h: 1, solid: true },

  // North Castle Forecourt braziers & banners
  { kind: 'brazier', x: 45, y: 32, w: 1, h: 1, solid: true },
  { kind: 'brazier', x: 54, y: 32, w: 1, h: 1, solid: true },
  { kind: 'banner', x: 36, y: 32, w: 1, h: 1, solid: true, variant: 0 },
  { kind: 'banner', x: 63, y: 32, w: 1, h: 1, solid: true, variant: 1 },

  // Excalibur Plaza perimeter lamps & benches (leaves E-W Y:50..52 roads clear!)
  { kind: 'brazier', x: 43, y: 46, w: 1, h: 1, solid: true },
  { kind: 'brazier', x: 56, y: 46, w: 1, h: 1, solid: true },
  { kind: 'brazier', x: 43, y: 56, w: 1, h: 1, solid: true },
  { kind: 'brazier', x: 56, y: 56, w: 1, h: 1, solid: true },
  { kind: 'bench', x: 41, y: 48, w: 2, h: 1, solid: true },
  { kind: 'bench', x: 57, y: 48, w: 2, h: 1, solid: true },
  { kind: 'bench', x: 41, y: 54, w: 2, h: 1, solid: true },
  { kind: 'bench', x: 57, y: 54, w: 2, h: 1, solid: true },

  // Blacksmith yard props (NW Ward)
  { kind: 'barrel', x: 13, y: 26, w: 1, h: 1, solid: true },
  { kind: 'barrel', x: 27, y: 26, w: 1, h: 1, solid: true },
  { kind: 'well', x: 12, y: 22, w: 2, h: 2, solid: true },
  { kind: 'oak', x: 11, y: 15, w: 2, h: 2, solid: true },

  // Tavern yard props (NE Ward)
  { kind: 'barrel', x: 72, y: 27, w: 1, h: 1, solid: true },
  { kind: 'barrel', x: 87, y: 27, w: 1, h: 1, solid: true },
  { kind: 'bench', x: 84, y: 31, w: 2, h: 1, solid: true },
  { kind: 'oak', x: 87, y: 15, w: 2, h: 2, solid: true },

  // Mage Tower Rocky Hill ornaments
  { kind: 'brazier', x: 14, y: 54, w: 1, h: 1, solid: true },
  { kind: 'brazier', x: 25, y: 54, w: 1, h: 1, solid: true },
  { kind: 'pine', x: 12, y: 40, w: 2, h: 2, solid: true },
  { kind: 'pine', x: 25, y: 40, w: 2, h: 2, solid: true },

  // Barracks Sand Training Yard (targets & dummies away from walk lanes)
  { kind: 'target', x: 85, y: 52, w: 2, h: 2, solid: true },
  { kind: 'target', x: 85, y: 55, w: 2, h: 2, solid: true },
  { kind: 'dummy', x: 76, y: 57, w: 1, h: 2, solid: true },
  { kind: 'dummy', x: 79, y: 57, w: 1, h: 2, solid: true },
  { kind: 'brazier', x: 72, y: 49, w: 1, h: 1, solid: true },
  { kind: 'brazier', x: 87, y: 49, w: 1, h: 1, solid: true },

  // Jousting Arena Center Tilting Rail (leaves X: 23..26 and X: 11..14, 35..38 open!)
  { kind: 'tilt_rail', x: 16, y: 80, w: 7, h: 1, solid: true },
  { kind: 'tilt_rail', x: 27, y: 80, w: 7, h: 1, solid: true },
  { kind: 'banner', x: 22, y: 85, w: 1, h: 1, solid: true, variant: 0 },
  { kind: 'banner', x: 27, y: 85, w: 1, h: 1, solid: true, variant: 1 },

  // Royal Chapel Cloister Gardens
  { kind: 'brazier', x: 72, y: 83, w: 1, h: 1, solid: true },
  { kind: 'brazier', x: 77, y: 83, w: 1, h: 1, solid: true },
  { kind: 'oak', x: 60, y: 69, w: 2, h: 2, solid: true },
  { kind: 'oak', x: 88, y: 69, w: 2, h: 2, solid: true },
  { kind: 'pine', x: 60, y: 82, w: 2, h: 2, solid: true },
  { kind: 'pine', x: 88, y: 82, w: 2, h: 2, solid: true },
  { kind: 'flower', x: 66, y: 84, w: 2, h: 1, solid: false },
  { kind: 'flower', x: 81, y: 84, w: 2, h: 1, solid: false },
];

export interface KingdomSemanticData {
  grid: Uint8Array;
  w: number;
  h: number;
}

export function buildKingdomSemanticGrid(): KingdomSemanticData {
  const w = KINGDOM_COLS;
  const h = KINGDOM_ROWS;
  const grid = new Uint8Array(w * h);

  const paintRect = (x0: number, y0: number, x1: number, y1: number, zone: KingdomZoneId) => {
    for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) {
      for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) {
        grid[y * w + x] = zone;
      }
    }
  };

  // 1. Default Tier 2 Emerald Turf inside curtain perimeter
  paintRect(0, 0, w - 1, h - 1, KingdomZone.GRASS_T2);

  // 2. Perimeter Deep Woodland Forest Ring
  paintRect(0, 0, 3, h - 1, KingdomZone.FOREST);
  paintRect(96, 0, 99, h - 1, KingdomZone.FOREST);
  paintRect(0, 0, w - 1, 6, KingdomZone.FOREST);
  paintRect(0, 94, w - 1, h - 1, KingdomZone.FOREST);

  // 3. Tier 1 Southern District Base Turf (Y: 65..93)
  paintRect(4, 65, 95, 93, KingdomZone.GRASS_T1);

  // 4. Outer Stone Curtain Walls (West, East, 3-tile North fortress wall & 3-tile South walls)
  paintRect(4, 4, 95, 6, KingdomZone.WALL_CURTAIN);
  paintRect(4, 7, 5, 93, KingdomZone.WALL_CURTAIN);
  paintRect(94, 7, 95, 93, KingdomZone.WALL_CURTAIN);
  paintRect(4, 91, 95, 93, KingdomZone.WALL_CURTAIN);

  // 5. Continuous North Moat -> West & East Canals -> South Brooks (unbroken hydrology)
  paintRect(6, 7, 93, 11, KingdomZone.WATER_MOAT);
  paintRect(6, 12, 8, 62, KingdomZone.WATER_MOAT);
  paintRect(91, 12, 93, 62, KingdomZone.WATER_MOAT);
  // Canals descend cleanly through Tier 2->1 retaining cliff & exit through South Wall culverts into forest brooks
  paintRect(6, 63, 7, 93, KingdomZone.WATER_MOAT);
  paintRect(92, 63, 93, 93, KingdomZone.WATER_MOAT);
  paintRect(5, 94, 8, 99, KingdomZone.WATER_BROOK);
  paintRect(91, 94, 94, 99, KingdomZone.WATER_BROOK);

  // 6. North Digi-World Stone Portal Gatehouse (X: 44..46 & 53..55, Y: 2..7) & North Drawbridge (X: 47..52, Y: 7..11)
  paintRect(46, 2, 53, 7, KingdomZone.PLAZA);
  paintRect(44, 2, 46, 7, KingdomZone.GATEHOUSE_TOWER);
  paintRect(53, 2, 55, 7, KingdomZone.GATEHOUSE_TOWER);
  paintRect(47, 7, 52, 11, KingdomZone.BRIDGE);

  // 7. Tier 3 Royal Citadel Plateau (X: 33..66, Y: 14..38)
  paintRect(33, 14, 66, 36, KingdomZone.GRASS_T3);
  paintRect(36, 32, 63, 36, KingdomZone.PLAZA);
  paintRect(48, 32, 51, 36, KingdomZone.CARPET);
  // Tier 3 retaining cliffs on North, West, East, and South edges
  paintRect(32, 14, 67, 14, KingdomZone.CLIFF_T3);
  paintRect(32, 14, 32, 36, KingdomZone.CLIFF_T3);
  paintRect(67, 14, 67, 36, KingdomZone.CLIFF_T3);
  paintRect(32, 37, 67, 38, KingdomZone.CLIFF_T3);
  // Side forecourt landings connecting Castle Rear Ring Avenues to Citadel Terrace (3-tile E-W stairs + Y=36 cliff pier)
  paintRect(32, 33, 34, 35, KingdomZone.STAIRS_STONE);
  paintRect(35, 33, 35, 35, KingdomZone.PLAZA);
  paintRect(65, 33, 67, 35, KingdomZone.STAIRS_STONE);
  paintRect(64, 33, 64, 35, KingdomZone.PLAZA);

  // 8. Castle Rear Ring Road (Y: 12..13), Garden Cobble Avenues & Compact 3-Tile Flanking Stairs (Y: 19..21)
  paintRect(28, 12, 71, 13, KingdomZone.COBBLE);
  paintRect(29, 14, 31, 36, KingdomZone.COBBLE);
  paintRect(68, 14, 70, 36, KingdomZone.COBBLE);
  paintRect(29, 19, 31, 21, KingdomZone.STAIRS_STONE);
  paintRect(68, 19, 70, 21, KingdomZone.STAIRS_STONE);

  // 9. Tier 3 Grand South Stairs (X: 47..52, Y: 37..38) & Excalibur Plaza (X: 34..65, Y: 41..62)
  paintRect(34, 41, 65, 62, KingdomZone.PLAZA);
  paintRect(36, 41, 43, 43, KingdomZone.GRASS_T2);
  paintRect(56, 41, 63, 43, KingdomZone.GRASS_T2);
  paintRect(36, 60, 43, 62, KingdomZone.GRASS_T2);
  paintRect(56, 60, 63, 62, KingdomZone.GRASS_T2);
  paintRect(47, 37, 52, 38, KingdomZone.STAIRS_STONE);
  paintRect(47, 39, 52, 40, KingdomZone.PLAZA);
  paintRect(48, 37, 51, 48, KingdomZone.CARPET);
  paintRect(48, 54, 51, 62, KingdomZone.CARPET);
  paintRect(34, 50, 46, 52, KingdomZone.COBBLE);
  paintRect(53, 50, 65, 52, KingdomZone.COBBLE);

  // 10. Tier 2 Promenade & Ward Roadways
  paintRect(10, 33, 28, 36, KingdomZone.COBBLE);
  paintRect(71, 33, 89, 36, KingdomZone.COBBLE);
  // North-south Tier 2 avenues beside Excalibur Plaza (X: 31..33 & X: 66..68, Y: 37..62)
  paintRect(31, 37, 33, 62, KingdomZone.COBBLE);
  paintRect(66, 37, 68, 62, KingdomZone.COBBLE);
  // Blacksmith & Tavern courtyard aprons + Canal Fishing Pier links (safe clear of stables & solid water checks)
  paintRect(17, 28, 24, 32, KingdomZone.COBBLE);
  paintRect(9, 25, 11, 26, KingdomZone.COBBLE);
  paintRect(8, 25, 8, 26, KingdomZone.BRIDGE);
  paintRect(76, 29, 83, 32, KingdomZone.COBBLE);
  paintRect(89, 31, 90, 32, KingdomZone.COBBLE);
  paintRect(91, 31, 91, 32, KingdomZone.BRIDGE);

  // Secret Postern Arched Bridges & Outer Forest Exploration Glades (West & East Walls at Y:47..48)
  paintRect(4, 47, 8, 48, KingdomZone.BRIDGE);
  paintRect(1, 43, 3, 52, KingdomZone.GRASS_T2);
  paintRect(2, 45, 3, 49, KingdomZone.COBBLE);

  paintRect(91, 47, 95, 48, KingdomZone.BRIDGE);
  paintRect(96, 43, 98, 52, KingdomZone.GRASS_T2);
  paintRect(96, 45, 97, 49, KingdomZone.COBBLE);

  // 11. Mage Tower Rocky Hill (X: 11..27, Y: 38..58) & Compact Hill Stairs
  paintRect(11, 38, 27, 58, KingdomZone.GRASS_T3);
  paintRect(16, 55, 24, 57, KingdomZone.PLAZA);
  paintRect(11, 38, 27, 38, KingdomZone.CLIFF_HILL);
  paintRect(11, 38, 11, 58, KingdomZone.CLIFF_HILL);
  paintRect(27, 38, 27, 58, KingdomZone.CLIFF_HILL);
  paintRect(11, 58, 27, 58, KingdomZone.CLIFF_HILL);
  // Compact East Hill Stairs -> Plaza & South Hill Stairs -> SW Promenade
  paintRect(26, 53, 28, 55, KingdomZone.STAIRS_STONE);
  paintRect(29, 53, 33, 56, KingdomZone.COBBLE);
  paintRect(18, 58, 21, 59, KingdomZone.STAIRS_STONE);
  paintRect(14, 60, 33, 62, KingdomZone.COBBLE);

  // 12. Barracks Sand Yard & Connections (X: 71..88, Y: 50..60)
  paintRect(71, 50, 88, 60, KingdomZone.SAND);
  paintRect(67, 50, 72, 56, KingdomZone.COBBLE);
  paintRect(67, 59, 82, 62, KingdomZone.COBBLE);

  // 13. Tier 2 -> Tier 1 Stone Retaining Cliff (Y: 63..64, broken by 3 compact staircases)
  paintRect(8, 63, 91, 64, KingdomZone.CLIFF_T2);
  paintRect(22, 62, 25, 65, KingdomZone.COBBLE);
  paintRect(22, 63, 25, 64, KingdomZone.STAIRS_STONE); // West Arena Stair
  paintRect(47, 62, 52, 65, KingdomZone.COBBLE);
  paintRect(47, 63, 52, 64, KingdomZone.STAIRS_STONE); // King's Avenue Stair
  paintRect(74, 62, 77, 65, KingdomZone.COBBLE);
  paintRect(74, 63, 77, 64, KingdomZone.STAIRS_STONE); // East Abbey Stair
  paintRect(48, 62, 51, 65, KingdomZone.CARPET);

  // 14. Tier 1 Southern Wards & King's Avenue
  paintRect(46, 65, 53, 99, KingdomZone.COBBLE);
  paintRect(48, 66, 51, 89, KingdomZone.CARPET);
  // South Cross-Boulevard (Y: 86..89)
  paintRect(9, 86, 90, 89, KingdomZone.COBBLE);
  paintRect(48, 86, 51, 89, KingdomZone.CARPET);

  // Jousting Arena Compound (X: 8..41, Y: 66..88)
  paintRect(9, 67, 40, 87, KingdomZone.WALL_CURTAIN);
  paintRect(11, 75, 38, 85, KingdomZone.SAND);
  // West Stairs landing & East/South Arena Entrances
  paintRect(21, 65, 27, 66, KingdomZone.COBBLE);
  paintRect(38, 79, 45, 81, KingdomZone.COBBLE);
  paintRect(23, 85, 26, 89, KingdomZone.COBBLE);

  // Royal Chapel Cloister Paths around X: 64..85, Y: 66..82
  paintRect(59, 65, 90, 65, KingdomZone.COBBLE);
  paintRect(59, 66, 63, 85, KingdomZone.GRASS_T1);
  paintRect(86, 66, 90, 85, KingdomZone.GRASS_T1);
  paintRect(73, 83, 76, 85, KingdomZone.COBBLE);
  paintRect(54, 78, 63, 81, KingdomZone.COBBLE);

  // Fortified South City Gatehouse Bastions (X: 42..46 & 53..57, Y: 90..95)
  paintRect(42, 90, 46, 95, KingdomZone.GATEHOUSE_TOWER);
  paintRect(53, 90, 57, 95, KingdomZone.GATEHOUSE_TOWER);
  paintRect(47, 90, 52, 99, KingdomZone.COBBLE);

  // 15. Stamp Solid Structure Footprints
  for (const s of [
    KINGDOM_STRUCTURES.royal_castle,
    KINGDOM_STRUCTURES.blacksmith_forge,
    KINGDOM_STRUCTURES.medieval_tavern,
    KINGDOM_STRUCTURES.mage_tower,
    KINGDOM_STRUCTURES.knights_barracks,
    KINGDOM_STRUCTURES.excalibur_shrine,
    KINGDOM_STRUCTURES.royal_chapel,
  ]) {
    paintRect(s.x, s.y, s.x + s.w - 1, s.y + s.h - 1, KingdomZone.BUILDING_SOLID);
  }
  // Jousting Arena Pavilion stands solid at N side of compound (X: 11..38, Y: 67..74)
  paintRect(11, 67, 38, 74, KingdomZone.BUILDING_SOLID);

  // Stamp Market Stalls
  for (const st of KINGDOM_MARKET_STALLS) {
    paintRect(st.x, st.y, st.x + st.w - 1, st.y + st.h - 1, KingdomZone.STALL_SOLID);
  }

  return { grid, w, h };
}

function zoneToGroundTile(z: KingdomZoneId): number {
  switch (z) {
    case KingdomZone.WATER_MOAT:
    case KingdomZone.WATER_BROOK:
      return Tile.WATER;
    case KingdomZone.COBBLE:
    case KingdomZone.STAIRS_STONE:
    case KingdomZone.BRIDGE:
      return Tile.PATH;
    case KingdomZone.PLAZA:
    case KingdomZone.CARPET:
      return Tile.PLAZA;
    case KingdomZone.SAND:
      return Tile.SAND;
    default:
      return Tile.GRASS;
  }
}

function isZoneSolid(z: KingdomZoneId): boolean {
  switch (z) {
    case KingdomZone.STAIRS_STONE:
    case KingdomZone.GRASS_T3:
    case KingdomZone.GRASS_T2:
    case KingdomZone.GRASS_T1:
    case KingdomZone.COBBLE:
    case KingdomZone.PLAZA:
    case KingdomZone.CARPET:
    case KingdomZone.SAND:
    case KingdomZone.BRIDGE:
      return false;
    default:
      return true;
  }
}

/**
 * Generates the 100x100 Royal Kingdom ground, collision, portal warps,
 * 7 enterable building doors, and warm medieval lighting from the semantic grid.
 */
export function createKingdomMap(_data: TownData): TownMap {
  const { grid, w, h } = buildKingdomSemanticGrid();
  const ground = new Uint8Array(w * h);
  const collision = new Uint8Array(w * h);

  for (let i = 0; i < w * h; i++) {
    const z = grid[i] as KingdomZoneId;
    ground[i] = zoneToGroundTile(z);
    collision[i] = isZoneSolid(z) ? 1 : 0;
  }

  // Stamp Solid Kingdom Props
  for (const prop of KINGDOM_PROPS) {
    if (!prop.solid) continue;
    for (let dy = 0; dy < prop.h; dy++) {
      for (let dx = 0; dx < prop.w; dx++) {
        const px = prop.x + dx;
        const py = prop.y + dy;
        if (px >= 0 && px < w && py >= 0 && py < h) {
          collision[py * w + px] = 1;
        }
      }
    }
  }

  // Stamp Solid Kingdom Overworld Exploration Props (Chests, Notice Board, Signposts, Vista Benches, Caravan)
  for (const spot of KINGDOM_MICRO_SPOTS) {
    if (!spot.solid) continue;
    if (spot.x === spot.interactX && spot.y === spot.interactY) continue;
    if (spot.x >= 0 && spot.x < w && spot.y >= 0 && spot.y < h) {
      collision[spot.y * w + spot.x] = 1;
    }
  }

  // World Portals & All 7 Enterable Citadel Doors
  const doors = new Map<number, string>();
  for (let y = KINGDOM_RETURN_GATE.yMin; y <= KINGDOM_RETURN_GATE.yMax; y++) {
    for (let x = KINGDOM_RETURN_GATE.xMin; x <= KINGDOM_RETURN_GATE.xMax; x++) {
      collision[y * w + x] = 0;
      doors.set(y * w + x, '/digimon?from=kingdom');
    }
  }
  for (let y = KINGDOM_HARBOUR_GATE.yMin; y <= KINGDOM_HARBOUR_GATE.yMax; y++) {
    for (let x = KINGDOM_HARBOUR_GATE.xMin; x <= KINGDOM_HARBOUR_GATE.xMax; x++) {
      collision[y * w + x] = 0;
      doors.set(y * w + x, '/harbour');
    }
  }
  for (const door of Object.values(KINGDOM_BUILDING_DOORS)) {
    for (const dx of door.xs) {
      const idx = door.y * w + dx;
      collision[idx] = 0;
      ground[idx] = Tile.PATH;
      doors.set(idx, door.route);
    }
  }

  const signs: Sign[] = [];
  const lamps: Lamp[] = [
    { x: 50, y: 5, radius: 74, color: 'cyan' },
    { x: 45, y: 32, radius: 56, color: 'gold' },
    { x: 54, y: 32, radius: 56, color: 'gold' },
    { x: 20, y: 27, radius: 58, color: 'amber' },
    { x: 79, y: 28, radius: 56, color: 'amber' },
    { x: 20, y: 45, radius: 68, color: 'magenta' },
    { x: 50, y: 51, radius: 78, color: 'cyan' },
    { x: 45, y: 68, radius: 52, color: 'amber' },
    { x: 54, y: 68, radius: 52, color: 'amber' },
    { x: 45, y: 80, radius: 52, color: 'amber' },
    { x: 54, y: 80, radius: 52, color: 'amber' },
    { x: 75, y: 83, radius: 58, color: 'gold' },
    { x: 50, y: 92, radius: 64, color: 'gold' },
  ];

  return {
    w,
    h,
    ground,
    collision,
    buildings: [],
    npcs: [],
    signs,
    lamps,
    props: [],
    doors,
    spawns: {
      kingdom: { ...KINGDOM_SPAWN },
      harbour: { ...KINGDOM_HARBOUR_GATE.returnSpawn },
      digimon: { ...KINGDOM_SPAWN },
      town: { ...KINGDOM_SPAWN },
    },
  };
}
