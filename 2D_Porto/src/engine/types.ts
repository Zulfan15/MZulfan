/** Shared engine types — zero dependencies. */

export type Dir = 'up' | 'down' | 'left' | 'right';

export interface Vec {
  x: number;
  y: number;
}

export const DIRS: Record<Dir, Vec> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

/** Ground tile ids (stored in a Uint8Array). */
export const Tile = {
  GRASS: 0,
  PATH: 1,
  TALL: 2,
  WATER: 3,
  TREE: 4,
  FLOWER: 5,
  FENCE: 6,
  SAND: 7,
  PLAZA: 8,
  CLIFF: 9,
  CLIFF_STAIRS: 10,
  BRIDGE: 11,
  LEDGE: 12,
  SHALLOW_WATER: 13,
  WATERFALL: 14,
  DIRT_PATH: 15,
} as const;
export type TileId = (typeof Tile)[keyof typeof Tile];

export const BLOCKING: ReadonlySet<number> = new Set([
  Tile.WATER,
  Tile.SHALLOW_WATER,
  Tile.WATERFALL,
  Tile.TREE,
  Tile.FENCE,
  Tile.CLIFF,
  Tile.LEDGE,
]);

export type Action =
  | { kind: 'navigate'; route: string; prompt?: string }
  | { kind: 'refill' }
  | { kind: 'open'; target: 'map' | 'dex' }
  | { kind: 'event'; name: string };

/** Anything the player can talk to / read. */
export interface Interactable {
  id: string;
  name: string;
  lines: string[];
  action?: Action;
}

export interface CharacterPalette {
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  shoes: string;
  cap?: string;
  accent?: string;
  /** render semi-transparent with a scanline flicker (hologram). */
  holo?: boolean;
  /** render as Ash Ketchum with Pikachu on shoulder */
  isAsh?: boolean;
  /** Optional Digimon World DS Character NPC sprite asset ID (e.g. 'npc_char_1'..'npc_char_34') */
  npcSpriteId?: string;
}

export interface Npc extends Interactable, Vec {
  dir: Dir;
  palette: CharacterPalette;
  badge?: string;
  bubble?: string;
}

export interface Sign extends Interactable, Vec {
  style: 'board' | 'post' | 'mailbox';
}

export interface Lamp extends Vec {
  radius?: number;
  color?: string;
}

export interface Prop extends Interactable, Vec {
  badge?: string;
  type: 'statue' | 'bench' | 'fountain';
}

export interface Building {
  id: string;
  name: string;
  badge: string;
  route: string;
  x: number;
  y: number;
  w: number;
  h: number;
  doors: Vec[];
  roof: string;
  roofDark: string;
  wall: string;
  sign: string;
  style?: 'mansion' | 'standard' | 'lab' | 'shop';
}

export interface Spawn extends Vec {
  dir: Dir;
}

export interface TownMap {
  w: number;
  h: number;
  ground: Uint8Array;
  /** 0 walkable, 1 blocked. Includes buildings, NPCs and signs. */
  collision: Uint8Array;
  buildings: Building[];
  npcs: Npc[];
  signs: Sign[];
  lamps: Lamp[];
  props: Prop[];
  /** door tile index → route */
  doors: Map<number, string>;
  spawns: Record<string, Spawn>;
  decorations?: Array<{ kind: string; x: number; y: number }>;
}

/** Data injected from profile.yaml at build time. */
export interface TownData {
  name: string;
  shortName: string;
  tagline: string;
  now: string;
  openTo: string;
  email: string;
  featured: string[];
  toolbelt: string[];
  places: { id: string; route: string; name: string; icon: string; blurb: string }[];
}
