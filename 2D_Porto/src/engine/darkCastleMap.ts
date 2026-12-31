import { Tile, type Dir, type Lamp, type Sign, type TownData, type TownMap } from './types';

export const DARK_CASTLE_COLS = 50;
export const DARK_CASTLE_ROWS = 50;

export const DARK_CASTLE_SPAWN = {
  x: 24,
  y: 9,
  dir: 'down' as Dir,
};

export const DARK_CASTLE_BUILDING_DOORS = {
  cathedral: { x: 8, y: 16, route: '/dark-castle/cathedral', spawn: { x: 8, y: 17, dir: 'down' as Dir } },
  forge: { x: 37, y: 17, route: '/dark-castle/forge', spawn: { x: 37, y: 18, dir: 'down' as Dir } },
  manor: { x: 10, y: 41, route: '/dark-castle/manor', spawn: { x: 10, y: 42, dir: 'down' as Dir } },
  vault: { x: 39, y: 40, route: '/dark-castle/vault', spawn: { x: 39, y: 42, dir: 'down' as Dir } },
} as const;

export const DARK_CASTLE_RETURN_GATE = {
  xMin: 23,
  xMax: 25,
  yMin: 5,
  yMax: 6,
} as const;

/**
 * Semantic zone grid shared by collision (darkCastleMap) and the procedural
 * pixel-art renderer (darkCastle/darkCastleArt) so art and walkability always match.
 */
export const DarkZone = {
  VOID: 0,
  LAVA: 1,
  ROCK: 2,
  FLOOR: 3,
  BRIDGE: 4,
  CARPET: 5,
  BUILDING: 6,
  STAIRS: 7,
  PROP: 8,
} as const;
export type DarkZoneId = (typeof DarkZone)[keyof typeof DarkZone];

export interface DarkRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Building footprints (solid) — art may rise above the footprint (spires, chimneys). */
export const DARK_CASTLE_STRUCTURES = {
  portal: { x: 22, y: 2, w: 5, h: 5 },
  cathedral: { x: 4, y: 8, w: 9, h: 8 },
  forge: { x: 35, y: 8, w: 11, h: 9 },
  manor: { x: 5, y: 31, w: 12, h: 10 },
  vault: { x: 34, y: 31, w: 11, h: 9 },
  obelisk: { x: 23, y: 20, w: 3, h: 4 },
} as const satisfies Record<string, DarkRect>;

export type DarkPropKind = 'brazier' | 'spire' | 'tomb' | 'anvil' | 'coal_cart' | 'gargoyle';

/** Solid single-tile props standing on walkable floors / rock. */
export const DARK_CASTLE_PROPS: ReadonlyArray<{ kind: DarkPropKind; x: number; y: number }> = [
  // North Portal terrace
  { kind: 'spire', x: 21, y: 8 },
  { kind: 'spire', x: 27, y: 8 },
  { kind: 'brazier', x: 21, y: 10 },
  { kind: 'brazier', x: 27, y: 10 },
  // Central Obelisk caldera plaza
  { kind: 'brazier', x: 19, y: 19 },
  { kind: 'brazier', x: 29, y: 19 },
  { kind: 'brazier', x: 19, y: 25 },
  { kind: 'brazier', x: 29, y: 25 },
  // Cathedral courtyard
  { kind: 'brazier', x: 6, y: 19 },
  { kind: 'brazier', x: 10, y: 19 },
  { kind: 'gargoyle', x: 5, y: 22 },
  // Forge yard
  { kind: 'anvil', x: 42, y: 19 },
  { kind: 'coal_cart', x: 42, y: 22 },
  // South boulevard (upper flanked braziers; lower pair moved to Abyssal Overlook Balcony)
  { kind: 'brazier', x: 22, y: 35 },
  { kind: 'brazier', x: 26, y: 35 },
  { kind: 'brazier', x: 21, y: 47 },
  { kind: 'brazier', x: 27, y: 47 },
  // Blood Manor forecourt
  { kind: 'gargoyle', x: 8, y: 43 },
  { kind: 'gargoyle', x: 14, y: 43 },
  // Chrono Vault plaza (south of bridge landing y=41..43)
  { kind: 'brazier', x: 33, y: 45 },
  { kind: 'brazier', x: 44, y: 45 },
  // Whispering graveyard (SW rock field framing the open path along y = 47)
  { kind: 'tomb', x: 4, y: 47 },
  { kind: 'tomb', x: 6, y: 48 },
  { kind: 'tomb', x: 8, y: 48 },
  { kind: 'tomb', x: 13, y: 48 },
  { kind: 'tomb', x: 16, y: 48 },
  { kind: 'tomb', x: 18, y: 47 },
];

export interface DarkCastleMicroSpot {
  id: string;
  name: string;
  icon: string;
  x: number;
  y: number;
  interactX: number;
  interactY: number;
  title: string;
  lines: string[];
  actionLabel?: string;
}

/** Proximity-based micro-interactables (graveyard epitaphs & Forge yard anvil). */
export const DARK_CASTLE_MICRO_SPOTS: ReadonlyArray<DarkCastleMicroSpot> = [
  {
    id: 'graveyard-epitaph-west',
    name: 'Tomb of the Infinite Loop',
    icon: '🪦',
    x: 8,
    y: 48,
    interactX: 8,
    interactY: 47,
    title: '🪦 Tomb of the Infinite Loop — Graveyard Epitaph',
    lines: [
      '"Here lies a while(true) loop laid to rest before it could freeze the browser forever."',
      'Weathered chisel marks beneath the ivy read: Always write a base case, traveler.',
    ],
  },
  {
    id: 'graveyard-epitaph-east',
    name: 'Crypt of the Phantom Null',
    icon: '🪦',
    x: 13,
    y: 48,
    interactX: 13,
    interactY: 47,
    title: '🪦 Crypt of the Phantom Null — Graveyard Epitaph',
    lines: [
      '"Cannot read properties of undefined — vanquished at dawn by strict TypeScript."',
      'A tiny rose bush blooms beside the obsidian tablet in silent tribute.',
    ],
  },
  {
    id: 'forge-yard-anvil',
    name: 'Magitech Field Anvil',
    icon: '⚒️',
    x: 42,
    y: 19,
    interactX: 41,
    interactY: 19,
    title: '⚒️ Magitech Field Anvil — Crimson Foundry',
    lines: [
      'A glowing blade cools atop iron-banded oak beside the mine-cart rails leading to the reactor core.',
      'Strike the anvil to scatter fresh forge sparks across the steel deck!',
    ],
    actionLabel: '⚒️ Strike Field Anvil',
  },
];

/** Bridges (walkable decks) with orientation for rails & energy glints. */
export const DARK_CASTLE_BRIDGES: ReadonlyArray<DarkRect & { dir: 'v' | 'h' }> = [
  { x: 23, y: 11, w: 3, h: 7, dir: 'v' }, // North causeway -> Obelisk caldera
  { x: 13, y: 21, w: 5, h: 2, dir: 'h' }, // West -> Shadow Cathedral
  { x: 31, y: 21, w: 5, h: 2, dir: 'h' }, // East -> Crimson Forge
  { x: 23, y: 27, w: 3, h: 5, dir: 'v' }, // South -> Abyssal Boulevard
  { x: 27, y: 41, w: 5, h: 3, dir: 'h' }, // Boulevard -> Chrono Vault (clears Aresmon at 26..27,40..41)
];

let cachedZones: Uint8Array | null = null;

/** Builds (and memoizes) the 50x50 semantic Dark Castle zone grid. */
export function getDarkCastleZones(): Uint8Array {
  if (cachedZones) return cachedZones;
  const w = DARK_CASTLE_COLS;
  const h = DARK_CASTLE_ROWS;
  const z = new Uint8Array(w * h); // VOID
  const inB = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h;
  const set = (x: number, y: number, v: number) => {
    if (inB(x, y)) z[y * w + x] = v;
  };
  const get = (x: number, y: number) => (inB(x, y) ? z[y * w + x] : DarkZone.VOID);
  const rect = (x0: number, y0: number, x1: number, y1: number, v: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, v);
  };
  const inOct = (x: number, y: number, x0: number, y0: number, x1: number, y1: number, ch: number) =>
    x >= x0 && x <= x1 && y >= y0 && y <= y1 && Math.min(x - x0, x1 - x) + Math.min(y - y0, y1 - y) >= ch;
  const oct = (x0: number, y0: number, x1: number, y1: number, ch: number, v: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inOct(x, y, x0, y0, x1, y1, ch)) set(x, y, v);
  };
  const roundRect = (x0: number, y0: number, x1: number, y1: number, r: number, v: number) => {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
        const cy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
        if (Math.hypot(x - cx, y - cy) <= r + 0.35) set(x, y, v);
      }
    }
  };
  const blob = (cx: number, cy: number, r: number, v: number) => {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if (Math.hypot(x - cx, (y - cy) * 1.15) <= r) set(x, y, v);
  };

  // 1. Floating rock islands
  roundRect(19, 1, 29, 11, 3, DarkZone.ROCK); // North Portal Isle
  roundRect(2, 4, 15, 24, 3, DarkZone.ROCK); // NW Shadow Cathedral Isle
  roundRect(34, 5, 47, 24, 3, DarkZone.ROCK); // NE Crimson Forge Isle
  roundRect(2, 31, 47, 48, 3, DarkZone.ROCK); // Southern Abyssal Ward
  // Sculpt organic jagged north ridges behind Shadow Cathedral & Crimson Forge (solid outer rock only)
  rect(2, 4, 4, 6, DarkZone.VOID);
  rect(2, 7, 3, 7, DarkZone.VOID);
  set(5, 4, DarkZone.VOID);
  rect(13, 4, 15, 6, DarkZone.VOID);
  rect(14, 7, 15, 7, DarkZone.VOID);
  set(12, 4, DarkZone.VOID);
  rect(34, 5, 36, 6, DarkZone.VOID);
  set(34, 7, DarkZone.VOID);
  rect(46, 5, 47, 7, DarkZone.VOID);
  set(45, 5, DarkZone.VOID);
  // Drifting debris islets in the void
  for (const [cx, cy, r] of [
    [3, 1, 1.5],
    [45, 2, 1.6],
    [15, 2, 1.0],
    [33, 2, 1.0],
    [1, 27, 1.1],
    [48, 27, 1.1],
  ] as const) {
    blob(cx, cy, r, DarkZone.ROCK);
  }

  // 2. Carve the abyss ring around the central caldera, then raise the floating caldera isle
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inOct(x, y, 13, 14, 35, 30, 5)) set(x, y, DarkZone.VOID);
  oct(14, 15, 34, 29, 4, DarkZone.ROCK); // Outer basalt basin wall
  oct(15, 16, 33, 28, 4, DarkZone.LAVA); // Molten moat
  oct(17, 17, 31, 27, 3, DarkZone.ROCK); // Inner caldera rim
  oct(18, 18, 30, 26, 2, DarkZone.FLOOR); // Obelisk ritual plaza

  // 3. Meandering lava fissure splitting the southern ward (Boulevard | Chrono Vault)
  for (let y = 32; y < h; y++) {
    const shift = Math.sin(y * 0.45 + 1.2) > 0 ? 1 : 0;
    set(28 + shift, y, DarkZone.LAVA);
    set(29 + shift, y, DarkZone.LAVA);
  }

  // 4. Walkable floors
  // North Portal terrace + causeway
  oct(21, 7, 27, 10, 1, DarkZone.FLOOR);
  rect(23, 5, 25, 11, DarkZone.FLOOR);
  // Cathedral courtyard + grand steps
  oct(4, 17, 12, 23, 1, DarkZone.FLOOR);
  // Forge yard
  oct(36, 17, 44, 23, 1, DarkZone.FLOOR);
  // South Abyssal Boulevard + flared Abyssal Overlook Balcony (y=46..47, parapet on y=48)
  rect(22, 32, 26, 47, DarkZone.FLOOR);
  rect(21, 46, 27, 47, DarkZone.FLOOR);
  // Carve deep abyss directly south of the balcony edge so the parapet overlooks the void
  for (let x = 21; x <= 27; x++) {
    set(x, 48, DarkZone.ROCK);
    set(x, 49, DarkZone.VOID);
  }
  // Blood Manor forecourt + clear wide stone avenue connecting directly from South Boulevard -> crimson carpet
  rect(6, 42, 16, 45, DarkZone.FLOOR);
  rect(12, 43, 21, 45, DarkZone.FLOOR);
  rect(10, 41, 11, 45, DarkZone.CARPET);
  // Open walkable Whispering Graveyard inspection lane through the mini-gate (x=10..11, y=46)
  rect(6, 47, 16, 47, DarkZone.FLOOR);
  // Chrono Vault plaza
  rect(32, 41, 45, 45, DarkZone.FLOOR);

  // 5. Stairs / thresholds
  rect(7, 16, 9, 17, DarkZone.STAIRS); // Cathedral steps (door row 16)
  rect(37, 17, 38, 17, DarkZone.STAIRS); // Forge shutter threshold
  rect(38, 40, 40, 40, DarkZone.STAIRS); // Vault steps (door row 40)
  set(39, 41, DarkZone.STAIRS);
  rect(10, 46, 11, 46, DarkZone.STAIRS); // Open graveyard mini-gate threshold at end of crimson runner

  // 6. Building footprints
  for (const s of Object.values(DARK_CASTLE_STRUCTURES)) {
    rect(s.x, s.y, s.x + s.w - 1, s.y + s.h - 1, DarkZone.BUILDING);
  }
  // Portal threshold (warp tiles) between the obsidian piers stays walkable
  rect(DARK_CASTLE_RETURN_GATE.xMin, DARK_CASTLE_RETURN_GATE.yMin, DARK_CASTLE_RETURN_GATE.xMax, DARK_CASTLE_RETURN_GATE.yMax, DarkZone.FLOOR);

  // 7. Bridges over void / lava / rim rock
  for (const b of DARK_CASTLE_BRIDGES) {
    for (let y = b.y; y < b.y + b.h; y++) {
      for (let x = b.x; x < b.x + b.w; x++) {
        const cur = get(x, y);
        if (cur === DarkZone.VOID || cur === DarkZone.LAVA || cur === DarkZone.ROCK) set(x, y, DarkZone.BRIDGE);
      }
    }
  }

  // 8. Solid props
  for (const p of DARK_CASTLE_PROPS) set(p.x, p.y, DarkZone.PROP);

  cachedZones = z;
  return z;
}

export function isDarkWalkableZone(v: number): boolean {
  return v === DarkZone.FLOOR || v === DarkZone.BRIDGE || v === DarkZone.CARPET || v === DarkZone.STAIRS;
}

export interface DarkCastleLandmark {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  interactX: number;
  interactY: number;
  title: string;
  lines: string[];
}

const S = DARK_CASTLE_STRUCTURES;

export const DARK_CASTLE_LANDMARKS: DarkCastleLandmark[] = [
  {
    id: 'shadow-cathedral',
    name: '⛪ Shadow Cathedral',
    x: S.cathedral.x,
    y: S.cathedral.y - 3,
    w: S.cathedral.w,
    h: S.cathedral.h + 3,
    interactX: DARK_CASTLE_BUILDING_DOORS.cathedral.spawn.x,
    interactY: DARK_CASTLE_BUILDING_DOORS.cathedral.spawn.y,
    title: 'Shadow Cathedral — Shattered Gothic Spire',
    lines: [
      'SHADOW CATHEDRAL (NW Ward): A colossal shattered central spire pierced by arched flying buttresses and violet fissures.',
      'Beyond its recessed triple-arch doorway and great rose window echo the ancient chimes of the abbey.',
    ],
  },
  {
    id: 'crimson-forge',
    name: '🔥 Crimson Reactor Forge',
    x: S.forge.x,
    y: S.forge.y - 2,
    w: S.forge.w,
    h: S.forge.h + 2,
    interactX: DARK_CASTLE_BUILDING_DOORS.forge.spawn.x,
    interactY: DARK_CASTLE_BUILDING_DOORS.forge.spawn.y,
    title: 'Crimson Reactor Forge — Magma Blast Foundry',
    lines: [
      'CRIMSON BLAST FOUNDRY (NE Ward): A caged cylindrical magma furnace roars beside stepped steel smokestacks, a roof crane, and a protruding cogwheel.',
      'Superheated molten channels glow orange behind its scorched-iron manifolds and half-open blast shutter.',
    ],
  },
  {
    id: 'obsidian-obelisk',
    name: '🔮 Obsidian Obelisk Ring',
    x: S.obelisk.x,
    y: S.obelisk.y,
    w: S.obelisk.w,
    h: S.obelisk.h,
    interactX: 24,
    interactY: 24,
    title: 'Central Obsidian Obelisk — Heart of the Rift',
    lines: [
      'OBSIDIAN OBELISK: An arcane monolithic crystal bound in hovering runes of amethyst light.',
      'It anchors the four obsidian bridges suspended over the molten caldera moat.',
    ],
  },
  {
    id: 'blood-manor',
    name: '🏰 Demon Keep & Blood Manor',
    x: S.manor.x,
    y: S.manor.y,
    w: S.manor.w,
    h: S.manor.h,
    interactX: DARK_CASTLE_BUILDING_DOORS.manor.spawn.x,
    interactY: DARK_CASTLE_BUILDING_DOORS.manor.spawn.y,
    title: 'Blood Manor — Baroque Vampire Château',
    lines: [
      'BLOOD MANOR (SW Ward): Curved burgundy mansard wings embrace a recessed courtyard crowned by a gilded cupola and split grand staircase.',
      'Rose-draped pilasters and scrolled wrought-iron piers lead past the crimson runner into the Whispering Graveyard.',
    ],
  },
  {
    id: 'chrono-vault',
    name: '⏳ Chained Chrono Vault',
    x: S.vault.x,
    y: S.vault.y,
    w: S.vault.w,
    h: S.vault.h,
    interactX: DARK_CASTLE_BUILDING_DOORS.vault.spawn.x,
    interactY: DARK_CASTLE_BUILDING_DOORS.vault.spawn.y,
    title: 'Chrono Vault — Celestial Clockwork Sanctum',
    lines: [
      'CHRONO VAULT (SE Ward): An octagonal obsidian observatory crowned by a half-open bronze dome and tilted golden astrolabe ring.',
      'Twin glass towers hold a glowing hourglass and pendulum flanking the giant circular clockwork vault door.',
    ],
  },
];

/**
 * Generates collision, door warps, signs and ambient lighting for the fully
 * procedural 50x50 Dark Castle (no backing image — art is drawn from the zone grid).
 */
export function createDarkCastleMap(_data: TownData): TownMap {
  const w = DARK_CASTLE_COLS;
  const h = DARK_CASTLE_ROWS;
  const zones = getDarkCastleZones();
  const ground = new Uint8Array(w * h);
  const collision = new Uint8Array(w * h);

  for (let i = 0; i < w * h; i++) {
    const v = zones[i];
    switch (v) {
      case DarkZone.FLOOR:
      case DarkZone.CARPET:
        ground[i] = Tile.PLAZA;
        collision[i] = 0;
        break;
      case DarkZone.STAIRS:
        ground[i] = Tile.CLIFF_STAIRS;
        collision[i] = 0;
        break;
      case DarkZone.BRIDGE:
        ground[i] = Tile.BRIDGE;
        collision[i] = 0;
        break;
      case DarkZone.ROCK:
      case DarkZone.BUILDING:
      case DarkZone.PROP:
        ground[i] = Tile.PLAZA;
        collision[i] = 1;
        break;
      default:
        // VOID & LAVA: abyssal chasm (solid, treated as WATER for editor overrides)
        ground[i] = Tile.WATER;
        collision[i] = 1;
    }
  }

  // Explicitly guard Chrono Vault north pediment roof overhang (x = 32..46, y = 30..31)
  for (let ry = 30; ry <= 31; ry++) {
    for (let rx = 32; rx <= 46; rx++) {
      collision[ry * w + rx] = 1;
    }
  }

  // Return portal (North Abyssal Vortex -> /digimon?from=dark-castle)
  const doors = new Map<number, string>();
  for (let y = DARK_CASTLE_RETURN_GATE.yMin; y <= DARK_CASTLE_RETURN_GATE.yMax; y++) {
    for (let x = DARK_CASTLE_RETURN_GATE.xMin; x <= DARK_CASTLE_RETURN_GATE.xMax; x++) {
      doors.set(y * w + x, '/digimon?from=dark-castle');
    }
  }

  // 4 interior entrances (all threshold tiles mapped)
  for (const cx of [7, 8, 9]) {
    doors.set(DARK_CASTLE_BUILDING_DOORS.cathedral.y * w + cx, DARK_CASTLE_BUILDING_DOORS.cathedral.route);
  }
  for (const fx of [37, 38]) {
    doors.set(DARK_CASTLE_BUILDING_DOORS.forge.y * w + fx, DARK_CASTLE_BUILDING_DOORS.forge.route);
  }
  for (const mx of [10, 11]) {
    doors.set(DARK_CASTLE_BUILDING_DOORS.manor.y * w + mx, DARK_CASTLE_BUILDING_DOORS.manor.route);
  }
  for (const vx of [38, 39, 40]) {
    doors.set(DARK_CASTLE_BUILDING_DOORS.vault.y * w + vx, DARK_CASTLE_BUILDING_DOORS.vault.route);
  }
  doors.set(41 * w + 39, DARK_CASTLE_BUILDING_DOORS.vault.route);

  const signs: Sign[] = [
    ...DARK_CASTLE_LANDMARKS.map((lm) => ({
      id: lm.id,
      name: lm.name,
      x: lm.interactX,
      y: lm.interactY - 1,
      style: 'board' as const,
      lines: lm.lines,
    })),
    ...DARK_CASTLE_MICRO_SPOTS.map((sp) => ({
      id: sp.id,
      name: `${sp.icon} ${sp.name}`,
      x: sp.x,
      y: sp.y,
      style: 'post' as const,
      lines: sp.lines,
    })),
  ];

  const lamps: Lamp[] = [
    { x: 24, y: 4, radius: 82, color: 'magenta' },
    ...DARK_CASTLE_PROPS.filter((p) => p.kind === 'brazier').map((p) => ({
      x: p.x,
      y: p.y,
      radius: 46,
      color: 'amber',
    })),
    { x: 24, y: 21, radius: 90, color: 'magenta' },
    { x: 8, y: 12, radius: 60, color: 'magenta' },
    { x: 40, y: 12, radius: 70, color: 'amber' },
    { x: 10, y: 36, radius: 56, color: 'magenta' },
    { x: 39, y: 35, radius: 56, color: 'gold' },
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
      'dark-castle': { ...DARK_CASTLE_SPAWN },
      digimon: { ...DARK_CASTLE_SPAWN },
      town: { ...DARK_CASTLE_SPAWN },
    },
  };
}
