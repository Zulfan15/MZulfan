import { Tile, type Dir, type Lamp, type Sign, type TownData, type TownMap } from './types';

export const SKY_CASTLE_COLS = 80;
export const SKY_CASTLE_ROWS = 80;

export const SKY_CASTLE_SPAWN = {
  x: 40,
  y: 69,
  dir: 'up' as Dir,
};

export const SKY_CASTLE_RETURN_GATE = {
  xMin: 38,
  xMax: 41,
  yMin: 73,
  yMax: 74,
} as const;

export const SKY_CASTLE_BUILDING_DOORS = {
  citadel: {
    xs: [39, 40],
    y: 18,
    route: '/sky-castle/citadel',
    spawn: { x: 40, y: 19, dir: 'down' as Dir },
  },
  windmill: {
    xs: [9, 10],
    y: 30,
    route: '/sky-castle/windmill',
    spawn: { x: 9, y: 31, dir: 'down' as Dir },
  },
  workshop: {
    xs: [7, 8],
    y: 46,
    route: '/sky-castle/workshop',
    spawn: { x: 7, y: 47, dir: 'down' as Dir },
  },
  inn: {
    xs: [17, 18],
    y: 56,
    route: '/sky-castle/inn',
    spawn: { x: 17, y: 57, dir: 'down' as Dir },
  },
  observatory: {
    xs: [64, 65],
    y: 35,
    route: '/sky-castle/observatory',
    spawn: { x: 65, y: 36, dir: 'down' as Dir },
  },
  chapel: {
    xs: [67, 68],
    y: 66,
    route: '/sky-castle/chapel',
    spawn: { x: 67, y: 67, dir: 'down' as Dir },
  },
} as const;

/**
 * Semantic zone grid shared by collision (skyCastleMap) and the 100% procedural
 * pixel-art renderer (skyCastle/skyCastleTerrain & skyCastleStructures) so art
 * and walkability remain locked 1:1 with zero drift.
 */
export const SkyZone = {
  SKY: 0,
  CLIFF: 1,
  GRASS: 2,
  MARBLE: 3,
  BRICK_BRIDGE: 4,
  DIRT_PATH: 5,
  WOOD_PIER: 6,
  CARPET: 7,
  BUILDING: 8,
  WATERFALL: 9,
  PROP: 10,
  GARDEN: 11,
  COBBLE: 12,
  LOOP_BRIDGE: 13,
  MARBLE_VIADUCT: 14,
  REFLECTION_POOL: 15,
  TERRACE_WALL: 16,
} as const;
export type SkyZoneId = (typeof SkyZone)[keyof typeof SkyZone];

export interface SkyRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Monument footprints (solid) — 3/4 roofs, spires, and domes rise above the footprint. */
export const SKY_CASTLE_STRUCTURES = {
  citadel: { x: 26, y: 4, w: 28, h: 14 },
  fountain: { x: 38, y: 38, w: 4, h: 4 },
  windmill: { x: 6, y: 24, w: 8, h: 6 },
  workshop: { x: 4, y: 40, w: 7, h: 6 },
  inn: { x: 14, y: 49, w: 8, h: 7 },
  observatory: { x: 59, y: 26, w: 12, h: 9 },
  chapel: { x: 60, y: 56, w: 16, h: 10 },
  returnGate: { x: 37, y: 71, w: 6, h: 4 },
} as const satisfies Record<string, SkyRect>;

export type SkyPropKind =
  | 'sakura'
  | 'oak_tree'
  | 'pine_tree'
  | 'gold_tree'
  | 'bush'
  | 'rock'
  | 'booth_blue'
  | 'booth_red'
  | 'lamp'
  | 'bench'
  | 'amethyst'
  | 'barrel'
  | 'banner_blue'
  | 'banner_gold'
  | 'spyglass'
  | 'sign'
  | 'wood_bench'
  | 'hedge_box'
  | 'skiff';

export interface SkyCastleProp {
  kind: SkyPropKind;
  x: number;
  y: number;
  w?: number;
  h?: number;
  solid?: boolean;
}

export const SKY_CASTLE_PROPS: ReadonlyArray<SkyCastleProp> = [
  // Crystal Plaza 4 symmetrical corner cherry-blossom sakura trees (2x2 trunks)
  { kind: 'sakura', x: 29, y: 34, w: 2, h: 2, solid: true },
  { kind: 'sakura', x: 49, y: 34, w: 2, h: 2, solid: true },
  { kind: 'sakura', x: 29, y: 45, w: 2, h: 2, solid: true },
  { kind: 'sakura', x: 49, y: 45, w: 2, h: 2, solid: true },
  // Crystal Plaza 4 striped cloud-market booths (2x2, symmetrical outside compass ring)
  { kind: 'booth_red', x: 32, y: 34, w: 2, h: 2, solid: true },
  { kind: 'booth_blue', x: 46, y: 34, w: 2, h: 2, solid: true },
  { kind: 'booth_blue', x: 32, y: 45, w: 2, h: 2, solid: true },
  { kind: 'booth_red', x: 46, y: 45, w: 2, h: 2, solid: true },
  // Crystal Plaza symmetrical north & south marble benches + stone lamps
  { kind: 'bench', x: 35, y: 32, w: 2, h: 1, solid: true },
  { kind: 'bench', x: 43, y: 32, w: 2, h: 1, solid: true },
  { kind: 'bench', x: 35, y: 46, w: 2, h: 1, solid: true },
  { kind: 'bench', x: 43, y: 46, w: 2, h: 1, solid: true },
  { kind: 'lamp', x: 37, y: 32, w: 1, h: 1, solid: true },
  { kind: 'lamp', x: 42, y: 32, w: 1, h: 1, solid: true },
  { kind: 'lamp', x: 37, y: 47, w: 1, h: 1, solid: true },
  { kind: 'lamp', x: 42, y: 47, w: 1, h: 1, solid: true },
  // North Citadel banners, royal lamps & lush flanking woodland inside perimeter ramparts
  { kind: 'banner_blue', x: 36, y: 19, w: 1, h: 1, solid: true },
  { kind: 'banner_blue', x: 43, y: 19, w: 1, h: 1, solid: true },
  { kind: 'banner_gold', x: 26, y: 21, w: 1, h: 1, solid: true },
  { kind: 'banner_gold', x: 53, y: 21, w: 1, h: 1, solid: true },
  { kind: 'oak_tree', x: 22, y: 8, w: 2, h: 2, solid: true },
  { kind: 'gold_tree', x: 24, y: 5, w: 2, h: 2, solid: true },
  { kind: 'pine_tree', x: 22, y: 13, w: 2, h: 2, solid: true },
  { kind: 'oak_tree', x: 22, y: 18, w: 2, h: 2, solid: true },
  { kind: 'oak_tree', x: 56, y: 8, w: 2, h: 2, solid: true },
  { kind: 'gold_tree', x: 54, y: 5, w: 2, h: 2, solid: true },
  { kind: 'pine_tree', x: 56, y: 13, w: 2, h: 2, solid: true },
  { kind: 'oak_tree', x: 56, y: 18, w: 2, h: 2, solid: true },
  { kind: 'bush', x: 24, y: 17, w: 1, h: 1, solid: true },
  { kind: 'bush', x: 28, y: 21, w: 1, h: 1, solid: true },
  { kind: 'bush', x: 35, y: 21, w: 1, h: 1, solid: true },
  { kind: 'bush', x: 44, y: 21, w: 1, h: 1, solid: true },
  { kind: 'bush', x: 51, y: 21, w: 1, h: 1, solid: true },
  { kind: 'bush', x: 55, y: 17, w: 1, h: 1, solid: true },
  // West Island props: Spyglass, barrels, herb sign, lamps & lush RPG grove/meadow ecosystem
  { kind: 'spyglass', x: 1, y: 35, w: 1, h: 1, solid: true },
  { kind: 'barrel', x: 7, y: 31, w: 1, h: 1, solid: true },
  { kind: 'barrel', x: 12, y: 31, w: 1, h: 1, solid: true },
  { kind: 'barrel', x: 11, y: 45, w: 1, h: 1, solid: true },
  { kind: 'barrel', x: 21, y: 56, w: 1, h: 1, solid: true },
  { kind: 'sign', x: 13, y: 38, w: 1, h: 1, solid: true },
  { kind: 'sign', x: 9, y: 54, w: 1, h: 1, solid: true },
  { kind: 'lamp', x: 15, y: 58, w: 1, h: 1, solid: true },
  { kind: 'lamp', x: 20, y: 58, w: 1, h: 1, solid: true },
  // West Island upper grove
  { kind: 'oak_tree', x: 14, y: 23, w: 2, h: 2, solid: true },
  { kind: 'pine_tree', x: 17, y: 24, w: 2, h: 2, solid: true },
  { kind: 'oak_tree', x: 19, y: 28, w: 2, h: 2, solid: true },
  { kind: 'pine_tree', x: 19, y: 33, w: 2, h: 2, solid: true },
  { kind: 'bush', x: 5, y: 27, w: 1, h: 1, solid: true },
  { kind: 'bush', x: 6, y: 32, w: 1, h: 1, solid: true },
  { kind: 'bush', x: 13, y: 35, w: 1, h: 1, solid: true },
  { kind: 'rock', x: 5, y: 31, w: 1, h: 1, solid: true },
  { kind: 'rock', x: 18, y: 36, w: 1, h: 1, solid: true },
  // West Island mid-meadow divider (between Workshop & Inn)
  { kind: 'oak_tree', x: 15, y: 42, w: 2, h: 2, solid: true },
  { kind: 'pine_tree', x: 19, y: 43, w: 2, h: 2, solid: true },
  { kind: 'oak_tree', x: 4, y: 49, w: 2, h: 2, solid: true },
  { kind: 'bush', x: 14, y: 46, w: 1, h: 1, solid: true },
  { kind: 'bush', x: 20, y: 47, w: 1, h: 1, solid: true },
  { kind: 'bush', x: 6, y: 51, w: 1, h: 1, solid: true },
  { kind: 'rock', x: 21, y: 46, w: 1, h: 1, solid: true },
  // West Island south waterfall meadow + SW dead-space garden & overlook bench
  { kind: 'barrel', x: 7, y: 59, w: 1, h: 1, solid: true },
  { kind: 'wood_bench', x: 7, y: 60, w: 1, h: 1, solid: true },
  { kind: 'rock', x: 7, y: 62, w: 1, h: 1, solid: true },
  { kind: 'oak_tree', x: 5, y: 60, w: 2, h: 2, solid: true },
  { kind: 'pine_tree', x: 6, y: 64, w: 2, h: 2, solid: true },
  { kind: 'oak_tree', x: 18, y: 64, w: 2, h: 2, solid: true },
  { kind: 'rock', x: 8, y: 65, w: 1, h: 1, solid: true },
  { kind: 'rock', x: 12, y: 66, w: 1, h: 1, solid: true },
  { kind: 'bush', x: 11, y: 61, w: 1, h: 1, solid: true },
  { kind: 'bush', x: 16, y: 66, w: 1, h: 1, solid: true },
  // NE Observatory Grand Starlight Sanctum: flanking amethyst outcrops, woodland rim & overlook telescope
  { kind: 'amethyst', x: 57, y: 30, w: 1, h: 1, solid: true },
  { kind: 'amethyst', x: 57, y: 34, w: 1, h: 1, solid: true },
  { kind: 'amethyst', x: 72, y: 28, w: 1, h: 1, solid: true },
  { kind: 'amethyst', x: 72, y: 34, w: 1, h: 1, solid: true },
  { kind: 'oak_tree', x: 71, y: 25, w: 2, h: 2, solid: true },
  { kind: 'oak_tree', x: 57, y: 35, w: 2, h: 2, solid: true },
  { kind: 'oak_tree', x: 58, y: 42, w: 2, h: 2, solid: true },
  { kind: 'pine_tree', x: 73, y: 30, w: 2, h: 2, solid: true },
  { kind: 'rock', x: 74, y: 34, w: 1, h: 1, solid: true },
  { kind: 'rock', x: 72, y: 36, w: 1, h: 1, solid: true },
  { kind: 'bush', x: 61, y: 42, w: 1, h: 1, solid: true },
  { kind: 'bush', x: 70, y: 44, w: 1, h: 1, solid: true },
  { kind: 'spyglass', x: 72, y: 37, w: 1, h: 1, solid: true },
  { kind: 'lamp', x: 63, y: 44, w: 1, h: 1, solid: true },
  { kind: 'lamp', x: 68, y: 44, w: 1, h: 1, solid: true },
  // SE Sky Chapel Colossal 9-Spire Cathedral: Upper Terrace grove & Lower Terrace Reflection Pool props
  { kind: 'pine_tree', x: 55, y: 55, w: 2, h: 2, solid: true },
  { kind: 'gold_tree', x: 55, y: 57, w: 2, h: 2, solid: true },
  { kind: 'gold_tree', x: 70, y: 51, w: 2, h: 2, solid: true },
  { kind: 'pine_tree', x: 72, y: 52, w: 2, h: 2, solid: true },
  { kind: 'gold_tree', x: 76, y: 56, w: 2, h: 2, solid: true },
  { kind: 'pine_tree', x: 76, y: 59, w: 2, h: 2, solid: true },
  { kind: 'gold_tree', x: 76, y: 62, w: 2, h: 2, solid: true },
  { kind: 'amethyst', x: 56, y: 67, w: 1, h: 1, solid: true },
  { kind: 'bush', x: 56, y: 68, w: 1, h: 1, solid: true },
  { kind: 'bush', x: 57, y: 69, w: 1, h: 1, solid: true },
  { kind: 'amethyst', x: 75, y: 67, w: 1, h: 1, solid: true },
  { kind: 'bush', x: 75, y: 68, w: 1, h: 1, solid: true },
  { kind: 'bush', x: 75, y: 69, w: 1, h: 1, solid: true },
  { kind: 'bench', x: 73, y: 67, w: 2, h: 1, solid: true },
  { kind: 'lamp', x: 65, y: 68, w: 1, h: 1, solid: true },
  { kind: 'lamp', x: 70, y: 68, w: 1, h: 1, solid: true },
];

export interface SkyCastleMicroSpot {
  id: string;
  name: string;
  icon: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  interactX: number;
  interactY: number;
  title: string;
  lines: string[];
  actionLabel?: string;
}

export type SkySatelliteIsletId =
  | 'beacon-isle'
  | 'se-sakura-isle'
  | 'crystal-isle'
  | 'arch-isle'
  | 'summit-isle';

export interface SkyCastleJumpPadSpec {
  id: string;
  x: number;
  y: number;
  destX: number;
  destY: number;
  destDir: Dir;
  isletId: SkySatelliteIsletId;
  title: string;
  description: string;
  isSatellite: boolean;
}

export const SKY_CASTLE_JUMP_PADS: ReadonlyArray<SkyCastleJumpPadSpec> = [
  {
    id: 'jump-to-beacon',
    x: 2,
    y: 57,
    destX: 26,
    destY: 72,
    destDir: 'right',
    isletId: 'beacon-isle',
    title: '🌪️ Aether Updraft Pad · West Scenic Overlook',
    description:
      'A shimmering cerulean gale spirals above the oak planks, tuned to carry explorers onto Beacon Lighthouse Isle — Station 1 of the 5-Islet Sky Circuit!',
    isSatellite: false,
  },
  {
    id: 'jump-from-beacon',
    x: 26,
    y: 72,
    destX: 2,
    destY: 57,
    destDir: 'right',
    isletId: 'beacon-isle',
    title: '🌪️ Return Updraft Pad · Beacon Isle',
    description:
      'Catch the western return jetstream back to the Lower Wooden Scenic Overlook on West Island.',
    isSatellite: true,
  },
  {
    id: 'jump-beacon-to-se',
    x: 27,
    y: 73,
    destX: 51,
    destY: 73,
    destDir: 'right',
    isletId: 'se-sakura-isle',
    title: '🌪️ Circuit Updraft II → SE Sakura Islet',
    description:
      'Ride the southern blossom slipstream east to the SE Sakura Sanctuary Isle (2/5)!',
    isSatellite: true,
  },
  {
    id: 'jump-se-to-beacon',
    x: 51,
    y: 73,
    destX: 27,
    destY: 73,
    destDir: 'left',
    isletId: 'beacon-isle',
    title: '🌪️ Return Slipstream → Beacon Isle',
    description: 'Glide back west to Beacon Lighthouse Isle.',
    isSatellite: true,
  },
  {
    id: 'jump-se-to-crystal',
    x: 53,
    y: 73,
    destX: 71,
    destY: 8,
    destDir: 'up',
    isletId: 'crystal-isle',
    title: '🌪️ Circuit Updraft III → NE Crystal Islet',
    description:
      'Soar upward along the eastern thermal clear past Radiant Sky Chapel to the NE Amethyst Crystal Islet (3/5)!',
    isSatellite: true,
  },
  {
    id: 'jump-to-crystal',
    x: 71,
    y: 36,
    destX: 70,
    destY: 8,
    destDir: 'right',
    isletId: 'crystal-isle',
    title: '🌪️ Starlight Updraft Pad · Observatory Cliff',
    description:
      'An enchanted astral thermal ascends toward the isolated Amethyst Crystal Sanctuary high in the northeast sky!',
    isSatellite: false,
  },
  {
    id: 'jump-from-crystal',
    x: 70,
    y: 8,
    destX: 71,
    destY: 36,
    destDir: 'left',
    isletId: 'crystal-isle',
    title: '🌪️ Return Updraft Pad · Crystal Islet',
    description:
      'Descend smoothly on the eastern astral breeze back to Golden Astral Observatory.',
    isSatellite: true,
  },
  {
    id: 'jump-crystal-to-se',
    x: 71,
    y: 8,
    destX: 53,
    destY: 73,
    destDir: 'left',
    isletId: 'se-sakura-isle',
    title: '🌪️ Reverse Slipstream → SE Sakura Islet',
    description: 'Drop south through the mist layers back to SE Sakura Islet.',
    isSatellite: true,
  },
  {
    id: 'jump-crystal-to-arch',
    x: 70,
    y: 7,
    destX: 16,
    destY: 15,
    destDir: 'left',
    isletId: 'arch-isle',
    title: '🌪️ Circuit Updraft IV → NW Arch Ruins Isle',
    description:
      'Ride the high-altitude stratosphere stream west across Sky Citadel toward the Ancient Marble Arch Ruins (4/5)!',
    isSatellite: true,
  },
  {
    id: 'jump-arch-to-crystal',
    x: 16,
    y: 15,
    destX: 70,
    destY: 7,
    destDir: 'right',
    isletId: 'crystal-isle',
    title: '🌪️ Return Stream → NE Crystal Islet',
    description: 'Catch the eastbound jetstream back to NE Crystal Islet.',
    isSatellite: true,
  },
  {
    id: 'jump-arch-to-summit',
    x: 13,
    y: 15,
    destX: 6,
    destY: 8,
    destDir: 'right',
    isletId: 'summit-isle',
    title: '🌪️ Final Updraft V → NW Grand Sakura Summit',
    description:
      'Ascend to the highest crown of the archipelago — the NW Grand Sakura Summit & Sky Spirit Sanctuary (5/5)!',
    isSatellite: true,
  },
  {
    id: 'jump-summit-to-arch',
    x: 6,
    y: 8,
    destX: 13,
    destY: 15,
    destDir: 'right',
    isletId: 'arch-isle',
    title: '🌪️ Return Draft → NW Arch Ruins Isle',
    description: 'Float gently back down to the Marble Arch Ruins Isle.',
    isSatellite: true,
  },
  {
    id: 'jump-summit-to-mainland',
    x: 6,
    y: 7,
    destX: 10,
    destY: 31,
    destDir: 'down',
    isletId: 'summit-isle',
    title: '🌪️ Express Sky-Return → Upper Windmill',
    description:
      'Dive straight through the golden cumulus clouds back down to the Upper Cloud Windmill plaza!',
    isSatellite: true,
  },
];

export interface SkySatelliteChestSpec {
  id: 'beacon-isle-chest' | 'crystal-isle-chest' | 'summit-grand-chest';
  isletId: SkySatelliteIsletId;
  x: number;
  y: number;
  interactX: number;
  interactY: number;
  title: string;
  lore: string;
}

export const SKY_CASTLE_SATELLITE_CHESTS: ReadonlyArray<SkySatelliteChestSpec> = [
  {
    id: 'beacon-isle-chest',
    isletId: 'beacon-isle',
    x: 28,
    y: 72,
    interactX: 28,
    interactY: 73,
    title: '🏆 Sky-Beacon Keeper’s Secret Chest',
    lore: 'Inside the salt-washed brass coffer rests a pristine lighthouse prism log: “For whoever rides the western cumulus gale beyond the viaduct.”',
  },
  {
    id: 'crystal-isle-chest',
    isletId: 'crystal-isle',
    x: 72,
    y: 7,
    interactX: 72,
    interactY: 8,
    title: '💎 Starlight Hermit’s Amethyst Cache',
    lore: 'Crystalline chime dust swirls from an ancient chest guarded by glowing NE amethysts overlooking Sky Citadel’s northern battlements.',
  },
  {
    id: 'summit-grand-chest',
    isletId: 'summit-isle',
    x: 8,
    y: 7,
    interactX: 8,
    interactY: 8,
    title: '🌸 Sovereign Summit Grand Coffer',
    lore: 'Resting under ancient pink cherry blossoms 13,000 feet above the sea, this gilded chest guards the Sky Spirit’s blessing & Summit Rally Stamp!',
  },
];

/** Proximity spots residing on off-mainland satellite islets (reachable via Aether Jump Pads). */
export const SKY_CASTLE_SATELLITE_SPOTS: ReadonlyArray<SkyCastleMicroSpot> = [
  {
    id: 'jump-from-beacon',
    name: 'Return Wind Pad',
    icon: '🌪️',
    x: 26,
    y: 72,
    interactX: 26,
    interactY: 72,
    title: '🌪️ Return Updraft · Beacon Isle',
    lines: ['Catch the western return gale back to the Lower Wooden Scenic Overlook.'],
  },
  {
    id: 'beacon-isle-chest',
    name: 'Beacon Secret Chest',
    icon: '🪙',
    x: 28,
    y: 72,
    interactX: 28,
    interactY: 73,
    title: '🏆 Sky-Beacon Keeper’s Secret Chest',
    lines: ['A brass-bound lighthouse chest humming with Aether wind energy.'],
  },
  {
    id: 'jump-beacon-to-se',
    name: 'Circuit Pad II → SE',
    icon: '🌪️',
    x: 27,
    y: 73,
    interactX: 27,
    interactY: 73,
    title: '🌪️ Sky-Hopping Circuit · Station 1 → 2',
    lines: ['Ride the southern slipstream east to SE Sakura Sanctuary Isle!'],
  },
  {
    id: 'jump-se-to-beacon',
    name: 'Return → Beacon Isle',
    icon: '🌪️',
    x: 51,
    y: 73,
    interactX: 51,
    interactY: 73,
    title: '🌪️ Return Slipstream · Station 2 → 1',
    lines: ['Ride back west toward Beacon Lighthouse Isle.'],
  },
  {
    id: 'jump-se-to-crystal',
    name: 'Circuit Pad III → NE',
    icon: '🌪️',
    x: 53,
    y: 73,
    interactX: 53,
    interactY: 73,
    title: '🌪️ Sky-Hopping Circuit · Station 2 → 3',
    lines: ['Soar north past Sky Chapel straight up to NE Crystal Islet!'],
  },
  {
    id: 'jump-from-crystal',
    name: 'Return Wind Pad',
    icon: '🌪️',
    x: 70,
    y: 8,
    interactX: 70,
    interactY: 8,
    title: '🌪️ Return Updraft · Crystal Islet',
    lines: ['Ride the starlight breeze back down to Golden Astral Observatory.'],
  },
  {
    id: 'crystal-isle-chest',
    name: 'Amethyst Cache',
    icon: '💎',
    x: 72,
    y: 7,
    interactX: 72,
    interactY: 8,
    title: '💎 Starlight Hermit’s Amethyst Cache',
    lines: ['An ornate starlight coffer gleaming beside the NE floating amethysts.'],
  },
  {
    id: 'jump-crystal-to-se',
    name: 'Return → SE Sakura',
    icon: '🌪️',
    x: 71,
    y: 8,
    interactX: 71,
    interactY: 8,
    title: '🌪️ Reverse Slipstream · Station 3 → 2',
    lines: ['Drop back down to the SE Sakura Sanctuary Isle.'],
  },
  {
    id: 'jump-crystal-to-arch',
    name: 'Circuit Pad IV → NW Arch',
    icon: '🌪️',
    x: 70,
    y: 7,
    interactX: 70,
    interactY: 7,
    title: '🌪️ Sky-Hopping Circuit · Station 3 → 4',
    lines: ['Glide across the high stratosphere north of Sky Citadel to NW Arch Ruins!'],
  },
  {
    id: 'arch-lore-monument',
    name: 'Marble Arch Stele',
    icon: '🏛️',
    x: 14,
    y: 14,
    w: 2,
    h: 1,
    interactX: 14,
    interactY: 15,
    title: '🏛️ Ancient Marble Arch of First Ascent',
    lines: [
      'A carved ivory tablet reads: “When Windmill Pitch, Workshop Relay, and Chapel Chime sound in order (1 → 2 → 3), the Crystal Fountain reveals its sunken Vault.”',
      'Beyond the western gap awaits the final Summit Sakura Crown.',
    ],
  },
  {
    id: 'jump-arch-to-crystal',
    name: 'Return → NE Crystal',
    icon: '🌪️',
    x: 16,
    y: 15,
    interactX: 16,
    interactY: 15,
    title: '🌪️ Return Stream · Station 4 → 3',
    lines: ['Return east across the clouds to NE Crystal Islet.'],
  },
  {
    id: 'jump-arch-to-summit',
    name: 'Circuit Pad V → Summit',
    icon: '🌪️',
    x: 13,
    y: 15,
    interactX: 13,
    interactY: 15,
    title: '🌪️ Final Updraft · Station 4 → 5',
    lines: ['Ascend to the highest NW Grand Sakura Summit Isle!'],
  },
  {
    id: 'jump-summit-to-arch',
    name: 'Return → NW Arch',
    icon: '🌪️',
    x: 6,
    y: 8,
    interactX: 6,
    interactY: 8,
    title: '🌪️ Return Draft · Station 5 → 4',
    lines: ['Descend back to the Ancient Marble Arch Ruins Isle.'],
  },
  {
    id: 'jump-summit-to-mainland',
    name: 'Return → Windmill',
    icon: '🌪️',
    x: 6,
    y: 7,
    interactX: 6,
    interactY: 7,
    title: '🌪️ Express Sky-Return → Upper Windmill',
    lines: ['Glide swiftly down to Upper Cloud Windmill on West Island.'],
  },
  {
    id: 'summit-grand-chest',
    name: 'Summit Grand Chest',
    icon: '🌸',
    x: 8,
    y: 7,
    interactX: 8,
    interactY: 8,
    title: '🌸 Sovereign Summit Grand Coffer',
    lines: ['The pinnacle treasure of the 5-Islet Sky-Hopping Circuit!'],
  },
];

/** Proximity-based micro-interactables across the 80x80 Sky Castle mainland archipelago. */
export const SKY_CASTLE_MICRO_SPOTS: ReadonlyArray<SkyCastleMicroSpot> = [
  {
    id: 'upper-pier-spyglass',
    name: 'Sky-Pier Spyglass',
    icon: '🔭',
    x: 1,
    y: 35,
    interactX: 2,
    interactY: 36,
    title: '🔭 Upper Sky-Pier Brass Spyglass',
    lines: [
      'Through the lens, sunlit cumulus billows stretch toward File Island and the distant Royal Kingdom.',
      'Jetstream wind speed: 42 knots — ideal for spinning the Upper Cloud Windmill blades.',
    ],
  },
  {
    id: 'sky-berry-garden',
    name: 'Sky-Berry Garden',
    icon: '🌿',
    x: 9,
    y: 54,
    interactX: 9,
    interactY: 53,
    title: '🌿 Cloudhaven Sky-Berry Patch',
    lines: [
      'Rows of dew-fed sky-berries and alpine mint cultivated for Cloudhaven Timber Inn.',
      'A wooden plaque reads: "Harvest gently — Latias brews fresh sky-berry tea every dawn."',
    ],
  },
  {
    id: 'sakura-wishing-bench',
    name: 'Sakura Wishing Bench',
    icon: '🌸',
    x: 35,
    y: 46,
    interactX: 35,
    interactY: 45,
    title: '🌸 Celestial Plaza Wishing Bench',
    lines: [
      'Warm white marble beneath drifting cherry blossoms overlooking the levitating Azure Crystal.',
      'Unite all 6 Celestial Plumes across the archipelago to awaken the fountain at full radiance!',
    ],
  },
  {
    id: 'east-waterfall-overlook',
    name: 'Cascade Overlook',
    icon: '💧',
    x: 72,
    y: 37,
    interactX: 71,
    interactY: 37,
    title: '💧 East Cliff Cloud-Waterfall Overlook',
    lines: [
      'Crystal-clear mountain runoff spills straight into the open sky, dissolving into rainbow mist below.',
      'Follow the eastern timber-stone loop bridge south to stroll directly into Radiant Sky Chapel.',
    ],
  },
  {
    id: 'west-fork-signpost',
    name: 'District Signpost',
    icon: '🪧',
    x: 13,
    y: 38,
    interactX: 13,
    interactY: 39,
    title: '🪧 West Archipelago Crossroads',
    lines: [
      '↑ North: Upper Cloud Windmill & Moored Sky-Skiff Dock',
      '← West: Lower Sky-Dock Workshop · ↓ South: Sky-Berry Garden, Scenic Overlook & Cloudhaven Inn · → East: Crystal Plaza',
    ],
  },
  {
    id: 'west-overlook-bench',
    name: 'Enjoy the View',
    icon: '🌅',
    x: 3,
    y: 56,
    interactX: 3,
    interactY: 57,
    title: '🌅 West Cloud-Sea Scenic Overlook',
    lines: [
      'A velvet-cushioned oak bench overlooking the floating Lighthouse Beacon Isle and western cumulus sea.',
      'Legend says Avalon rises 12,000 feet above File Island on six levitating Celestial Plumes.',
    ],
  },
  {
    id: 'chapel-south-balcony',
    name: 'Enjoy the View',
    icon: '☁️',
    x: 67,
    y: 70,
    interactX: 67,
    interactY: 70,
    title: '☁️ Radiant Sanctuary Overlook Balcony',
    lines: [
      'Between the twin cerulean waterfalls, prism rainbows shimmer endlessly through sunlit cloud spray.',
      'From this sacred gallery, Arceus’ hymns echo gently toward Crystal Plaza and Observatory Island.',
    ],
  },
  {
    id: 'jump-to-beacon',
    name: 'Aether Jump Pad',
    icon: '🌪️',
    x: 2,
    y: 57,
    interactX: 2,
    interactY: 57,
    title: '🌪️ Aether Updraft → Beacon Isle',
    lines: [
      'Swirling cyan updraft currents link this wooden overlook directly to the drifting Beacon Lighthouse Isle!',
    ],
  },
  {
    id: 'jump-to-crystal',
    name: 'Aether Jump Pad',
    icon: '🌪️',
    x: 71,
    y: 36,
    interactX: 71,
    interactY: 36,
    title: '🌪️ Starlight Updraft → Crystal Islet',
    lines: [
      'Ascending astral wind currents lift explorers from Observatory Cliff straight to the NE Crystal Sanctuary!',
    ],
  },
  {
    id: 'plaza-booth-curio',
    name: 'Sky Curio Stall',
    icon: '🏮',
    x: 32,
    y: 34,
    w: 2,
    h: 2,
    interactX: 32,
    interactY: 36,
    title: '🏮 Celestial Plaza · Sky Curio Stall',
    lines: [
      'Hand-crafted wind charms, starlight lanterns, and feather brooches tuned for high-altitude travelers.',
    ],
  },
  {
    id: 'plaza-booth-berry',
    name: 'Sky-Berry Tea',
    icon: '🫖',
    x: 46,
    y: 34,
    w: 2,
    h: 2,
    interactX: 46,
    interactY: 36,
    title: '🫖 Cloudhaven Tea & Sky-Berry Exchange',
    lines: [
      'Trade fresh Sky-Berries harvested beside Cloudhaven Inn for chilled Cloud-Berry Tea & Explorer Balls!',
    ],
  },
  {
    id: 'plaza-booth-rumor',
    name: 'Cloud Rumors',
    icon: '📜',
    x: 32,
    y: 45,
    w: 2,
    h: 2,
    interactX: 33,
    interactY: 44,
    title: '📜 Crystal Plaza · Cloud Rumor Gazette',
    lines: [
      'Pinned parchment notes sharing hidden island updrafts, Starlight architecture glow, and gourmet tea tips.',
    ],
  },
  {
    id: 'plaza-booth-quest',
    name: 'Sky-Scout Board',
    icon: '⭐',
    x: 46,
    y: 45,
    w: 2,
    h: 2,
    interactX: 46,
    interactY: 44,
    title: '⭐ Avalon Explorer Dispatch Board',
    lines: [
      'Track your archipelago discoveries: 7-Stamp Sky Rally, Starlight Shards, Cloud Fish, and the 3-District Resonance Vault!',
    ],
  },
  {
    id: 'resonance-windmill-dial',
    name: 'Pitch Dial (1/3)',
    icon: '🎛️',
    x: 12,
    y: 29,
    interactX: 12,
    interactY: 30,
    title: '🎛️ Harmonic Resonance Node I · Windmill Pitch Dial',
    lines: [
      'Brass jetstream tuning dials built into Upper Windmill’s eastern flank — Node I of the 3-District Aether Resonance Chain.',
    ],
  },
  {
    id: 'resonance-workshop-core',
    name: 'Relay Core (2/3)',
    icon: '⚡',
    x: 9,
    y: 45,
    interactX: 9,
    interactY: 46,
    title: '⚡ Harmonic Resonance Node II · Workshop Relay Core',
    lines: [
      'Copper Aether capacitors humming beside the hangar entrance — Node II of the 3-District Aether Resonance Chain.',
    ],
  },
  {
    id: 'resonance-chapel-bell',
    name: 'Chime Bell (3/3)',
    icon: '🔔',
    x: 64,
    y: 66,
    interactX: 64,
    interactY: 67,
    title: '🔔 Harmonic Resonance Node III · Sanctuary Chime Bell',
    lines: [
      'A sapphire-inlaid resonance chime mounted on Radiant Sky Chapel’s marble terrace — Node III of the 3-District Resonance Chain.',
    ],
  },
  {
    id: 'cloud-fishing-overlook',
    name: 'Cast Cloud Line',
    icon: '🎣',
    x: 1,
    y: 57,
    interactX: 1,
    interactY: 57,
    title: '🎣 Cumulus Cloud-Sea Angling Point',
    lines: [
      'Warm updrafts swirl off the edge of the Lower Scenic Overlook — perfect for casting a silk line into the cloud sea!',
    ],
  },
  {
    id: 'cloud-fishing-chapel',
    name: 'Basin Cloud-Fish',
    icon: '🎣',
    x: 61,
    y: 68,
    interactX: 61,
    interactY: 67,
    title: '🎣 Sacred Reflection Basin · Cloud-Fish Spot',
    lines: [
      'Starlight ripples shimmer inside Radiant Sky Chapel’s azure pool where rare high-altitude fish congregate.',
    ],
  },
  {
    id: 'observatory-panorama',
    name: 'Panorama Balcony',
    icon: '📸',
    x: 68,
    y: 36,
    interactX: 68,
    interactY: 36,
    title: '📸 Astral Panorama Overlook · Observatory',
    lines: [
      'Survey all 80×80 tiles of the Avalon Cloud Archipelago in a slow sweeping cinematic panorama tour.',
    ],
  },
  {
    id: 'citadel-panorama',
    name: 'Royal Panorama',
    icon: '📸',
    x: 40,
    y: 21,
    interactX: 40,
    interactY: 21,
    title: '📸 Sovereign Royal Forecourt Panorama',
    lines: [
      'Stand atop the burgundy carpet of Sky Citadel and launch a full sweeping panorama flight across all five sky islands.',
    ],
  },
  {
    id: 'visiting-sky-merchant',
    name: 'Sky-Merchant Skiff',
    icon: '⛵',
    x: 2,
    y: 37,
    interactX: 2,
    interactY: 37,
    title: '⛵ Wandering Emerald Sky-Merchant Dock',
    lines: [
      'High-altitude trade berth south of Upper Sky-Pier where the Emerald & Gold Airship moors with Starlight relics.',
    ],
  },
];

export interface SkyCastleLandmark {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  interactX: number;
  interactY: number;
  dialogue: string;
}

export const SKY_CASTLE_LANDMARKS: SkyCastleLandmark[] = [
  {
    id: 'sky_citadel',
    name: '👑 White Marble Sky Citadel',
    x: SKY_CASTLE_STRUCTURES.citadel.x,
    y: SKY_CASTLE_STRUCTURES.citadel.y,
    w: SKY_CASTLE_STRUCTURES.citadel.w,
    h: SKY_CASTLE_STRUCTURES.citadel.h,
    interactX: 40,
    interactY: 19,
    dialogue:
      'WHITE MARBLE SKY CITADEL (North Island): Sapphire-spired sovereign cloud fortress overlooking the cumulus sea, linked to Crystal Plaza via the arched north brick sky-bridge.',
  },
  {
    id: 'sky_crystal_plaza',
    name: '💎 Azure Crystal Fountain',
    x: SKY_CASTLE_STRUCTURES.fountain.x,
    y: SKY_CASTLE_STRUCTURES.fountain.y,
    w: SKY_CASTLE_STRUCTURES.fountain.w,
    h: SKY_CASTLE_STRUCTURES.fountain.h,
    interactX: 40,
    interactY: 42,
    dialogue:
      'CELESTIAL CRYSTAL PLAZA: Four cherry-blossom sakura trees and striped cloud-market booths encircle the levitating azure sky-crystal fountain.',
  },
  {
    id: 'sky_windmills',
    name: '🌬️ Upper Cloud Windmill',
    x: SKY_CASTLE_STRUCTURES.windmill.x,
    y: SKY_CASTLE_STRUCTURES.windmill.y,
    w: SKY_CASTLE_STRUCTURES.windmill.w,
    h: SKY_CASTLE_STRUCTURES.windmill.h,
    interactX: 9,
    interactY: 31,
    dialogue:
      'UPPER CLOUD WINDMILL (West Island): Stratospheric rotor mill harnessing western jetstream gusts beside the upper wooden sky-pier.',
  },
  {
    id: 'sky_workshop',
    name: '⚙️ Lower Sky-Dock Workshop',
    x: SKY_CASTLE_STRUCTURES.workshop.x,
    y: SKY_CASTLE_STRUCTURES.workshop.y,
    w: SKY_CASTLE_STRUCTURES.workshop.w,
    h: SKY_CASTLE_STRUCTURES.workshop.h,
    interactX: 7,
    interactY: 47,
    dialogue:
      'LOWER SKY-DOCK WORKSHOP (West Island): Imperial airship propulsion hangar & brass sky-dock overlooking the lower wooden sky-pier.',
  },
  {
    id: 'sky_tavern',
    name: '🏠 Cloudhaven Timber Inn',
    x: SKY_CASTLE_STRUCTURES.inn.x,
    y: SKY_CASTLE_STRUCTURES.inn.y,
    w: SKY_CASTLE_STRUCTURES.inn.w,
    h: SKY_CASTLE_STRUCTURES.inn.h,
    interactX: 17,
    interactY: 57,
    dialogue:
      'CLOUDHAVEN TIMBER INN (SW Island): Cozy half-timbered sky tavern with a sunlit cobbled forecourt — warm herbal broth and sky-berry pastries await travellers.',
  },
  {
    id: 'sky_observatory',
    name: '🔭 Golden Astral Observatory',
    x: SKY_CASTLE_STRUCTURES.observatory.x,
    y: SKY_CASTLE_STRUCTURES.observatory.y,
    w: SKY_CASTLE_STRUCTURES.observatory.w,
    h: SKY_CASTLE_STRUCTURES.observatory.h,
    interactX: 65,
    interactY: 36,
    dialogue:
      'GOLDEN ASTRAL OBSERVATORY (NE Island): Brushed-gold pixel dome ringed with amethyst crystals beside an eastern cloud-waterfall and loop bridge south to Sky Chapel.',
  },
  {
    id: 'sky_chapel',
    name: '⛪ Radiant Sky Chapel',
    x: SKY_CASTLE_STRUCTURES.chapel.x,
    y: SKY_CASTLE_STRUCTURES.chapel.y,
    w: SKY_CASTLE_STRUCTURES.chapel.w,
    h: SKY_CASTLE_STRUCTURES.chapel.h,
    interactX: 67,
    interactY: 67,
    dialogue:
      'RADIANT SKY CHAPEL (SE Island): White timber & sapphire-roofed sanctuary overlooking the twin southern cloud waterfalls and connected to Observatory via the East Loop Bridge.',
  },
];

/**
 * Deterministic 80x80 semantic zone grid shared by collision & procedural renderer.
 */
export function buildSkyCastleZoneGrid(): Uint8Array {
  const w = SKY_CASTLE_COLS;
  const h = SKY_CASTLE_ROWS;
  const grid = new Uint8Array(w * h);
  grid.fill(SkyZone.SKY);

  const paintRect = (x0: number, y0: number, x1: number, y1: number, zone: SkyZoneId) => {
    for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) {
      for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) {
        grid[y * w + x] = zone;
      }
    }
  };

  const paintOctagon = (x0: number, y0: number, x1: number, y1: number, cut: number, zone: SkyZoneId) => {
    for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) {
      for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) {
        const dx = Math.min(x - x0, x1 - x);
        const dy = Math.min(y - y0, y1 - y);
        if (dx + dy < cut) continue;
        grid[y * w + x] = zone;
      }
    }
  };

  // ── 1. North Island: White Marble Sky Citadel Plateau (x: 20..59, y: 3..23) ──
  paintOctagon(20, 3, 59, 23, 4, SkyZone.GRASS);
  // Restore full octagonal stone rampart battlement wall encircling the North Citadel Island perimeter
  for (let y = 3; y <= 23; y++) {
    for (let x = 20; x <= 59; x++) {
      if (grid[y * w + x] !== SkyZone.GRASS) continue;
      const onRim =
        x === 20 ||
        x === 59 ||
        y === 3 ||
        y === 23 ||
        grid[y * w + (x - 1)] === SkyZone.SKY ||
        grid[y * w + (x + 1)] === SkyZone.SKY ||
        grid[(y - 1) * w + x] === SkyZone.SKY ||
        grid[(y + 1) * w + x] === SkyZone.SKY;
      if (onRim && !(y === 23 && x >= 38 && x <= 41)) {
        grid[y * w + x] = SkyZone.CLIFF;
      }
    }
  }
  // Royal crimson carpet runner & front stone apron
  paintRect(38, 18, 41, 23, SkyZone.CARPET);
  paintRect(26, 18, 37, 19, SkyZone.COBBLE);
  paintRect(42, 18, 53, 19, SkyZone.COBBLE);

  // ── 2. Central Island: Celestial Crystal Plaza (x: 27..52, y: 31..48) ──
  paintOctagon(27, 31, 52, 48, 2, SkyZone.MARBLE);
  // Cardinal red ceremonial carpets converging on Azure Crystal Fountain (38..41, 38..41)
  paintRect(39, 31, 40, 37, SkyZone.CARPET);
  paintRect(39, 42, 40, 48, SkyZone.CARPET);
  paintRect(27, 39, 37, 40, SkyZone.CARPET);
  paintRect(42, 39, 52, 40, SkyZone.CARPET);

  // ── 3. West Archipelago Island (x: 3..22, y: 22..68) — clear sky separation from North Citadel ──
  paintOctagon(5, 22, 21, 38, 3, SkyZone.GRASS); // Upper Windmill meadow
  // Keep a crisp 2-tile blue sky channel separating West Island from North Citadel's hanging SW cliff
  for (let y = 22; y <= 26; y++) {
    for (let x = 17; x <= 21; x++) {
      if (21 - x + (y - 22) < 5) {
        grid[y * w + x] = SkyZone.SKY;
      }
    }
  }
  paintOctagon(3, 34, 22, 53, 3, SkyZone.GRASS); // Mid Workshop & Bridge green
  paintOctagon(4, 50, 22, 68, 4, SkyZone.GRASS); // SW Cloudhaven Inn & southern meadow
  // Smooth seam between mid & south octagons along Cloudhaven Inn's east flank (closes 1x3 cliff notch at x=22, y=51..53)
  paintRect(20, 49, 22, 56, SkyZone.GRASS);
  // Upper & Lower Floating Wooden Sky-Piers jutting out over west clouds
  paintRect(1, 35, 5, 37, SkyZone.WOOD_PIER);
  paintRect(1, 56, 5, 58, SkyZone.WOOD_PIER);
  // Winding warm dirt lanes linking Windmill, Piers, Workshop, & Inn
  paintRect(9, 30, 11, 40, SkyZone.DIRT_PATH); // Windmill -> Mid junction
  paintRect(6, 36, 11, 37, SkyZone.DIRT_PATH);  // Upper Sky-Pier feeder
  paintRect(11, 39, 22, 40, SkyZone.DIRT_PATH); // West Bridge approach
  paintRect(7, 46, 12, 50, SkyZone.DIRT_PATH);  // Workshop yard -> spine
  paintRect(11, 40, 12, 58, SkyZone.DIRT_PATH); // Clean vertical lane separating Workshop (x<=10) & Inn (x>=14)!
  paintRect(6, 57, 12, 58, SkyZone.DIRT_PATH);  // Lower Sky-Pier feeder
  // Cloudhaven Inn dedicated 3-tile cobbled forecourt (y: 56..59) clear of SW Brick Causeway (y: 60..62)
  paintRect(13, 56, 21, 59, SkyZone.COBBLE);
  paintRect(16, 60, 22, 62, SkyZone.COBBLE);
  // Decorative Sky-Berry Herb Garden (x: 7..10, y: 54..56, solid)
  paintRect(7, 54, 10, 56, SkyZone.GARDEN);
  // SW Natural Mountain Spring Pond (9..11, 64..66) feeding SW Waterfall channel (9..11, 67..75)
  paintRect(9, 64, 11, 66, SkyZone.REFLECTION_POOL);
  paintRect(9, 67, 11, 75, SkyZone.WATERFALL);

  // ── 4. NE Island: Golden Astral Observatory (x: 57..75, y: 24..45) ──
  paintOctagon(57, 24, 75, 45, 4, SkyZone.GRASS);
  paintRect(57, 38, 70, 41, SkyZone.COBBLE); // East Bridge landing -> Observatory plaza
  paintRect(63, 35, 67, 45, SkyZone.COBBLE); // Door forecourt -> East Loop Bridge entrance
  // Observatory Mountain Spring Basin (73..75, 35..37) + Marble Feeder Canal (71..72, 38..39) -> East Waterfall
  paintRect(73, 35, 75, 37, SkyZone.REFLECTION_POOL);
  paintRect(71, 38, 72, 39, SkyZone.REFLECTION_POOL);
  paintRect(73, 38, 75, 49, SkyZone.WATERFALL);

  // ── 5. SE Island: Expanded 23x23 2-Elevation Terrace & Colossal 9-Spire Sky Chapel (x: 55..77, y: 50..72) ──
  paintOctagon(55, 50, 77, 72, 4, SkyZone.GRASS);
  // Upper Terrace north landing & 3-tile west promenade (y: 50..65)
  paintRect(59, 50, 67, 50, SkyZone.COBBLE);
  paintRect(58, 51, 67, 51, SkyZone.COBBLE);
  paintRect(57, 52, 67, 52, SkyZone.COBBLE);
  paintRect(57, 52, 59, 65, SkyZone.COBBLE);
  // SE Viaduct mouth cleanly joining 57..59 Upper West Promenade
  paintRect(55, 60, 56, 62, SkyZone.COBBLE);
  // Continuous 2-Elevation Retaining Wall & Dual Staircases (y = 66)
  paintRect(55, 66, 56, 66, SkyZone.TERRACE_WALL);
  paintRect(57, 66, 59, 66, SkyZone.COBBLE);
  paintRect(60, 66, 65, 66, SkyZone.TERRACE_WALL);
  paintRect(66, 66, 69, 66, SkyZone.COBBLE);
  paintRect(70, 66, 77, 66, SkyZone.TERRACE_WALL);
  // Lower Terrace Sanctuary Courtyard (y: 67..70), South Overlook Balcony & SE prayer bench pad
  paintRect(57, 67, 74, 69, SkyZone.COBBLE);
  paintRect(65, 70, 68, 70, SkyZone.MARBLE);
  paintRect(71, 70, 72, 70, SkyZone.COBBLE);
  // Sacred Reflection Pool (7x3) -> Left Waterfall + Expanded East Sanctuary Spring & Basin (69..74) -> Right Waterfall
  paintRect(58, 68, 64, 70, SkyZone.REFLECTION_POOL);
  paintRect(61, 71, 63, 77, SkyZone.WATERFALL);
  paintRect(69, 69, 73, 70, SkyZone.REFLECTION_POOL);
  paintRect(73, 68, 74, 69, SkyZone.REFLECTION_POOL);
  paintRect(69, 71, 70, 77, SkyZone.WATERFALL);

  // ── 6. Arched Sky-Bridges & Royal Marble Viaducts ──
  // North Royal Viaduct (Citadel <-> Crystal Plaza) with continuous burgundy velvet runner
  paintRect(38, 24, 41, 30, SkyZone.MARBLE_VIADUCT);
  paintRect(39, 24, 40, 30, SkyZone.CARPET);
  // West Royal Plaza Viaduct (West Island <-> Crystal Plaza, extended +1 tile west)
  paintRect(22, 38, 27, 41, SkyZone.MARBLE_VIADUCT);
  paintRect(22, 39, 27, 40, SkyZone.CARPET);
  // East Royal Plaza Viaduct (Crystal Plaza <-> NE Observatory)
  paintRect(52, 38, 57, 41, SkyZone.MARBLE_VIADUCT);
  paintRect(52, 39, 57, 40, SkyZone.CARPET);
  // East Loop Bridge (NE Observatory <-> SE Sky Chapel, x: 64..67, y: 45..49) — rustic cedar timber
  paintRect(64, 45, 67, 49, SkyZone.LOOP_BRIDGE);
  // South Grand Royal Viaduct Spine (Crystal Plaza <-> Raised Return Gate <-> South Rim) with continuous velvet runner
  paintRect(38, 49, 41, 79, SkyZone.MARBLE_VIADUCT);
  // Central South 4-way Crossroad Terrace (y: 59..63)
  paintRect(37, 59, 42, 63, SkyZone.MARBLE_VIADUCT);
  paintRect(39, 49, 40, 79, SkyZone.CARPET);
  // SW Rustic Village Brick Causeway (y: 60..62, extended +1 tile west) — West Island regional contrast
  paintRect(22, 60, 37, 62, SkyZone.BRICK_BRIDGE);
  // SE Royal Marble Chapel Viaduct (y: 60..62)
  paintRect(42, 60, 55, 62, SkyZone.MARBLE_VIADUCT);

  // ── 7. Building Footprints (Solid) ──
  const solidStructures: SkyRect[] = [
    SKY_CASTLE_STRUCTURES.citadel,
    SKY_CASTLE_STRUCTURES.fountain,
    SKY_CASTLE_STRUCTURES.windmill,
    SKY_CASTLE_STRUCTURES.workshop,
    SKY_CASTLE_STRUCTURES.inn,
    SKY_CASTLE_STRUCTURES.observatory,
    SKY_CASTLE_STRUCTURES.chapel,
  ];
  for (const st of solidStructures) {
    paintRect(st.x, st.y, st.x + st.w - 1, st.y + st.h - 1, SkyZone.BUILDING);
  }
  // Return Gate left/right marble pillars solid, center portal (38..41, 71..74) open
  paintRect(37, 71, 37, 74, SkyZone.BUILDING);
  paintRect(42, 71, 42, 74, SkyZone.BUILDING);

  // ── 8. Solid Props ──
  for (const p of SKY_CASTLE_PROPS) {
    if (p.solid === false) continue;
    const pw = p.w ?? 1;
    const ph = p.h ?? 1;
    paintRect(p.x, p.y, p.x + pw - 1, p.y + ph - 1, SkyZone.PROP);
  }

  return grid;
}

/**
 * Generates collision, doors, lamps, and spawn metadata for the 80x80 procedural
 * pixel-art Sky Castle Archipelago.
 */
export function createSkyCastleMap(_data: TownData): TownMap {
  const w = SKY_CASTLE_COLS;
  const h = SKY_CASTLE_ROWS;
  const zoneGrid = buildSkyCastleZoneGrid();
  const ground = new Uint8Array(w * h);
  const collision = new Uint8Array(w * h);

  for (let i = 0; i < w * h; i++) {
    const z = zoneGrid[i];
    switch (z) {
      case SkyZone.GRASS:
        ground[i] = Tile.GRASS;
        collision[i] = 0;
        break;
      case SkyZone.MARBLE:
      case SkyZone.COBBLE:
        ground[i] = Tile.PLAZA;
        collision[i] = 0;
        break;
      case SkyZone.BRICK_BRIDGE:
      case SkyZone.MARBLE_VIADUCT:
      case SkyZone.LOOP_BRIDGE:
      case SkyZone.WOOD_PIER:
      case SkyZone.CARPET:
        ground[i] = Tile.PATH;
        collision[i] = 0;
        break;
      case SkyZone.DIRT_PATH:
        ground[i] = Tile.SAND;
        collision[i] = 0;
        break;
      case SkyZone.GARDEN:
        ground[i] = Tile.GRASS;
        collision[i] = 1;
        break;
      case SkyZone.PROP:
      case SkyZone.BUILDING:
      case SkyZone.TERRACE_WALL:
        ground[i] = Tile.PLAZA;
        collision[i] = 1;
        break;
      case SkyZone.CLIFF:
      case SkyZone.WATERFALL:
      case SkyZone.REFLECTION_POOL:
      case SkyZone.SKY:
      default:
        ground[i] = Tile.WATER;
        collision[i] = 1;
        break;
    }
  }

  // Register South Return Gate back to Digi-Sanctuary (94, 50) & 6 Interior Doors
  const doors = new Map<number, string>();
  for (let y = SKY_CASTLE_RETURN_GATE.yMin; y <= SKY_CASTLE_RETURN_GATE.yMax; y++) {
    for (let x = SKY_CASTLE_RETURN_GATE.xMin; x <= SKY_CASTLE_RETURN_GATE.xMax; x++) {
      const idx = y * w + x;
      collision[idx] = 0;
      ground[idx] = Tile.PATH;
      doors.set(idx, '/digimon?from=sky-castle');
    }
  }

  for (const door of Object.values(SKY_CASTLE_BUILDING_DOORS)) {
    for (const dx of door.xs) {
      const idx = door.y * w + dx;
      collision[idx] = 0;
      if (ground[idx] === Tile.WATER) ground[idx] = Tile.PATH;
      doors.set(idx, door.route);
    }
  }

  const signs: Sign[] = [];

  // Enable walkable turf & adjacent secret chest/arch pedestals on the 5 Circuit Satellite Islets
  // 1) Beacon Lighthouse Isle (x: 26..28, y: 72..73): jump pad (26,72), lighthouse (27,72 solid), chest (28,72 solid), fwd pad (27,73)
  for (let sy = 72; sy <= 73; sy++) {
    for (let sx = 26; sx <= 28; sx++) {
      const idx = sy * w + sx;
      ground[idx] = Tile.GRASS;
      collision[idx] = sy === 72 && (sx === 27 || sx === 28) ? 1 : 0;
    }
  }
  // 2) SE Sakura Isle (x: 51..53, y: 72..73): tree trunk (52,72 solid), back pad (51,73), fwd pad (53,73)
  for (let sy = 72; sy <= 73; sy++) {
    for (let sx = 51; sx <= 53; sx++) {
      const idx = sy * w + sx;
      ground[idx] = Tile.GRASS;
      collision[idx] = sy === 72 && sx === 52 ? 1 : 0;
    }
  }
  // 3) NE Amethyst Crystal Islet (x: 70..72, y: 7..8): return pad (70,8), fwd arch pad (70,7), rev se pad (71,8), crystal (71,7 solid), chest (72,7 solid)
  for (let sy = 7; sy <= 8; sy++) {
    for (let sx = 70; sx <= 72; sx++) {
      const idx = sy * w + sx;
      ground[idx] = Tile.GRASS;
      collision[idx] = sy === 7 && (sx === 71 || sx === 72) ? 1 : 0;
    }
  }
  // 4) NW Ancient Marble Arch Ruins Isle (x: 13..16, y: 14..15): arch piers (14..15, 14 solid), pads (16,15) & (13,15)
  for (let sy = 14; sy <= 15; sy++) {
    for (let sx = 13; sx <= 16; sx++) {
      const idx = sy * w + sx;
      ground[idx] = Tile.GRASS;
      collision[idx] = sy === 14 && (sx === 14 || sx === 15) ? 1 : 0;
    }
  }
  // 5) NW Grand Sakura Summit Isle (x: 6..8, y: 7..8): sakura tree (7,7 solid), grand chest (8,7 solid), pads (6,8) & (6,7)
  for (let sy = 7; sy <= 8; sy++) {
    for (let sx = 6; sx <= 8; sx++) {
      const idx = sy * w + sx;
      ground[idx] = Tile.GRASS;
      collision[idx] = sy === 7 && (sx === 7 || sx === 8) ? 1 : 0;
    }
  }

  // Warm celestial gold, azure crystal, amethyst & hearth lighting
  const lamps: Lamp[] = [
    { x: 40, y: 18, radius: 96, color: 'gold' },
    { x: 37, y: 32, radius: 56, color: 'gold' },
    { x: 42, y: 32, radius: 56, color: 'gold' },
    { x: 40, y: 40, radius: 112, color: 'cyan' },
    { x: 37, y: 47, radius: 56, color: 'gold' },
    { x: 42, y: 47, radius: 56, color: 'gold' },
    { x: 11, y: 29, radius: 64, color: 'gold' },
    { x: 13, y: 38, radius: 48, color: 'gold' },
    { x: 8, y: 45, radius: 62, color: 'amber' },
    { x: 18, y: 56, radius: 72, color: 'amber' },
    { x: 65, y: 34, radius: 84, color: 'magenta' },
    { x: 74, y: 36, radius: 64, color: 'cyan' },
    { x: 66, y: 47, radius: 58, color: 'gold' },
    { x: 68, y: 64, radius: 96, color: 'gold' },
    { x: 67, y: 70, radius: 54, color: 'cyan' },
    { x: 2, y: 57, radius: 52, color: 'amber' },
    { x: 37, y: 53, radius: 54, color: 'gold' },
    { x: 42, y: 53, radius: 54, color: 'gold' },
    { x: 37, y: 65, radius: 54, color: 'gold' },
    { x: 42, y: 65, radius: 54, color: 'gold' },
    { x: 27, y: 72, radius: 62, color: 'gold' },
    { x: 52, y: 72, radius: 58, color: 'amber' },
    { x: 71, y: 7, radius: 62, color: 'magenta' },
    { x: 15, y: 14, radius: 58, color: 'cyan' },
    { x: 7, y: 7, radius: 66, color: 'gold' },
    { x: 40, y: 71, radius: 74, color: 'cyan' },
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
      'sky-castle': { ...SKY_CASTLE_SPAWN },
      digimon: { ...SKY_CASTLE_SPAWN },
      town: { ...SKY_CASTLE_SPAWN },
    },
  };
}
