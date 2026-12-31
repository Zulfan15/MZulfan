/**
 * Pokémon Sinnoh/Unova style coastal town map (Expanded 100x100 Master Edition):
 * - 100x100 tile layout with Town Core preserved intact at X offset +26
 * - Ocean coast with granite seawall on the far West (x: 0..8, y: 0..26)
 * - Expansive buildable meadows & scenic boulevards on the West, East, and South
 * - South Digital Portal at (47..49, 95..96) connecting to Digi-Sanctuary
 */
import { Tile, type Building, type Lamp, type Npc, type Prop, type Sign, type TownData, type TownMap } from './types';
import { applyLivingWorldGeography } from './world/townGeography';
import { applyPocketLandmarksCollision } from './world/townPocketLandmarks';

export const MAP_W = 100;
export const MAP_H = 100;
export const TOWN_OFFSET_X = 26;

export const DIGI_GATE_PORTAL = {
  xMin: 21 + TOWN_OFFSET_X, // 47
  xMax: 23 + TOWN_OFFSET_X, // 49
  yMin: 95,
  yMax: 96,
  triggerY: 96,
  route: '/digimon',
  returnSpawn: { x: 22 + TOWN_OFFSET_X, y: 94, dir: 'up' as const },
};

export function createTownMap(_data: TownData): TownMap {
  const w = MAP_W;
  const h = MAP_H;
  const OX = TOWN_OFFSET_X;
  const ground = new Uint8Array(w * h).fill(Tile.GRASS);
  const collision = new Uint8Array(w * h).fill(0); // 0 = walkable across all open town & meadow land
  const idx = (x: number, y: number) => y * w + x;

  const rectGround = (x: number, y: number, rw: number, rh: number, t: number) => {
    for (let j = y; j < y + rh; j++) {
      for (let i = x; i < x + rw; i++) {
        if (i >= 0 && i < w && j >= 0 && j < h) {
          ground[idx(i, j)] = t;
        }
      }
    }
  };

  const makeWalkable = (x: number, y: number, rw: number, rh: number) => {
    for (let j = y; j < y + rh; j++) {
      for (let i = x; i < x + rw; i++) {
        if (i >= 0 && i < w && j >= 0 && j < h) {
          collision[idx(i, j)] = 0;
          ground[idx(i, j)] = Tile.PATH;
        }
      }
    }
  };

  // =========================================================================
  // 3. REFERENCE-2 ORGANIC GARDEN & CLIFF-TERRACED TOWN CORE (X: 29..68, Y: 0..57)
  //    Replaces the giant grey concrete slab with winding limestone streets,
  //    elevated northern cliff acropolis, twin Dev-Center lotus moats & lush trees!
  // =========================================================================
  const carveCobbleCurve = (pts: ReadonlyArray<[number, number]>, rad: number) => {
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
              if (tx >= 0 && tx < w && ty >= 0 && ty < h) {
                ground[idx(tx, ty)] = Tile.PATH;
                collision[idx(tx, ty)] = 0;
              }
            }
          }
        }
      }
    }
  };

  // A. Upper Northern Acropolis Courtyard, Lab Walk & Garden Terrace (Y: 1..17)
  makeWalkable(37, 11, 10, 7); // Dev Center Ceremonial Courtyard (37..46, 11..17)
  makeWalkable(50, 6, 7, 4);   // Research Lab Forecourt (50..56, 6..9)
  carveCobbleCurve([[53, 8.5], [52.5, 13], [53, 17]], 1.25);   // Scenic Lab -> South Stairs Walk
  carveCobbleCurve([[53, 16.5], [58, 16.5]], 1.15);            // Upper Acropolis -> Poké Center Stairs
  makeWalkable(57, 7, 10, 3);  // Observatory & Tech Tower Walk (57..66, 7..9)
  makeWalkable(59, 16, 8, 2);  // Poké Center Walk (59..66, 16..17)
  carveCobbleCurve([[60, 8.5], [60, 17], [60.5, 22], [62, 25.5]], 1.25); // East Campus Garden Walk

  // Reference 2's Signature Curved Lotus Reflection Moats flanking Dev Center!
  for (let yy = 5; yy <= 16; yy++) {
    for (let xx = 32; xx <= 36; xx++) {
      if (xx === 36 && yy >= 11) continue;
      if ((xx === 32 && (yy <= 6 || yy >= 15)) || (xx === 36 && yy <= 5)) continue;
      const edge = xx === 32 || xx === 36 || yy === 5 || yy === 16;
      ground[idx(xx, yy)] = edge ? Tile.SHALLOW_WATER : Tile.WATER;
      collision[idx(xx, yy)] = 1;
    }
  }
  for (let yy = 4; yy <= 15; yy++) {
    for (let xx = 48; xx <= 49; xx++) {
      if (yy === 4 && xx === 49) continue;
      ground[idx(xx, yy)] = yy <= 5 || yy >= 14 ? Tile.SHALLOW_WATER : Tile.WATER;
      collision[idx(xx, yy)] = 1;
    }
  }

  // Sculpted 2-Tile Sinnoh Rock Cliff Terrace dividing Upper Acropolis (Y: 0..17) & Mid-Town (Y: 20..57)!
  for (let xx = 31; xx <= 57; xx++) {
    ground[idx(xx, 18)] = Tile.CLIFF;
    collision[idx(xx, 18)] = 1;
    ground[idx(xx, 19)] = Tile.CLIFF;
    collision[idx(xx, 19)] = 1;
  }
  for (let yy = 4; yy <= 17; yy++) {
    ground[idx(30, yy)] = Tile.CLIFF;
    collision[idx(30, yy)] = 1;
    ground[idx(31, yy)] = Tile.CLIFF;
    collision[idx(31, yy)] = 1;
  }
  for (let yy = 10; yy <= 17; yy++) {
    ground[idx(57, yy)] = Tile.CLIFF;
    collision[idx(57, yy)] = 1;
    ground[idx(58, yy)] = Tile.CLIFF;
    collision[idx(58, yy)] = 1;
  }

  // Grand Framed Stone Staircases piercing the Town Acropolis Cliff (Reference 2 style!)
  const makeStairs = (sx: number, sy: number, sw: number, sh: number) => {
    for (let j = sy; j < sy + sh; j++) {
      for (let i = sx; i < sx + sw; i++) {
        ground[idx(i, j)] = Tile.CLIFF_STAIRS;
        collision[idx(i, j)] = 0;
      }
    }
  };
  makeStairs(40, 18, 4, 2); // Grand Manor Central Staircase (40..43, 18..19)
  makeStairs(52, 18, 3, 2); // Arcade South Staircase (52..54, 18..19)
  makeStairs(57, 7, 2, 3);  // Lab -> Observatory/Tower Stairs (57..58, 7..9)
  makeStairs(57, 16, 2, 2); // Arcade -> Poké Center Stairs (57..58, 16..17)

  // B. Winding Limestone Cobblestone Streets Through Green Town Gardens (Y: 20..57)
  makeWalkable(39, 20, 6, 4); // Manor Foot Plaza (39..44, 20..23)
  makeWalkable(39, 24, 6, 4); // Grand Courtyard Promenade (39..44, 24..27) aligned with 4-tile stairs & spring!
  makeWalkable(52, 28, 8, 5); // Castelia Espresso Café Sidewalk Terrace (52..59, 28..32)!

  // East Village Winding Street (Neighbour, Home, Café Bar, Poké Mart, Arena, Bistro)
  carveCobbleCurve(
    [
      [43, 22],
      [48, 25.5],
      [54, 25.5],
      [64, 25.5],
    ],
    1.35
  );
  carveCobbleCurve(
    [
      [47.5, 25.5],
      [47.5, 33],
      [47, 42],
      [47.5, 50],
      [47.5, 57],
    ],
    1.45
  );
  carveCobbleCurve(
    [
      [48, 33],
      [55, 33],
      [68, 33.2],
    ],
    1.4
  );
  carveCobbleCurve(
    [
      [47.5, 46],
      [58, 46],
      [68.5, 46],
    ],
    1.45
  );
  carveCobbleCurve(
    [
      [48, 55.5],
      [55, 55.5],
      [61, 55],
    ],
    1.25
  );
  makeWalkable(58, 45, 2, 11); // Connector along Bistro Patio
  makeWalkable(60, 48, 9, 8);  // Outdoor Café Bistro Patio (60..68, 48..55)

  // West Seaside & Park Winding Lane (Off-Duty Gazebo, Campfire, Lookout, Bluff Stairs, Fountain)
  carveCobbleCurve(
    [
      [40, 22],
      [36.5, 26],
      [35.5, 32],
      [35.5, 39],
      [35, 46],
      [34, 53],
      [32.5, 57],
    ],
    1.35
  );
  carveCobbleCurve([[35.5, 27], [28, 27]], 1.1);   // Link to NW Coastal Trail
  carveCobbleCurve([[35.5, 36.5], [26, 36.5]], 1.15); // Link to West Bluff North Stairs
  carveCobbleCurve([[35, 43], [30.5, 43]], 1.25);     // Grand East Promenade to Poseidon Trident Cascade (28, 43)
  carveCobbleCurve([[34.5, 49.5], [26, 49.5]], 1.15); // Link to West Bluff South Stairs
  // Continuous Grand East-West Civic Boulevard (y = 46..47) through Parthenon Nave -> Main Rond-Point -> East Village
  makeWalkable(34, 46, 14, 2);
  makeWalkable(29, 51, 7, 6); // Wishing-Bell Floral Fountain Rotunda (29..35, 51..56)
  for (const [fx, fy] of [
    [29, 51], [35, 51], [29, 56], [35, 56],
  ]) {
    ground[idx(fx, fy)] = Tile.FLOWER;
    collision[idx(fx, fy)] = 0;
  }

  // C. Multi-Cove Organic S-Curve Central Town Park Koi Lagoon, Headwater Spring & Crimson Bridge!
  ground[idx(41, 28)] = Tile.SHALLOW_WATER;
  collision[idx(41, 28)] = 1;
  ground[idx(42, 28)] = Tile.SHALLOW_WATER;
  collision[idx(42, 28)] = 1;
  for (let yy = 29; yy <= 43; yy++) {
    for (let xx = 36; xx <= 45; xx++) {
      const dNorth = Math.hypot((xx - 42.0) / 3.3, (yy - 31.3) / 2.7);
      const dWestCove = Math.hypot((xx - 38.6) / 2.2, (yy - 32.8) / 1.9);
      const dChannel = Math.hypot((xx - 40.7) / 2.55, (yy - 35.2) / 2.55);
      const dSouth = Math.hypot((xx - 39.4) / 3.2, (yy - 39.4) / 2.9);
      const dEastCove = Math.hypot((xx - 42.9) / 2.1, (yy - 38.6) / 1.9);
      const d = Math.min(dNorth, dWestCove, dChannel, dSouth, dEastCove);
      if (d <= 0.70) {
        ground[idx(xx, yy)] = Tile.WATER;
        collision[idx(xx, yy)] = 1;
      } else if (d <= 0.98) {
        ground[idx(xx, yy)] = Tile.SHALLOW_WATER;
        collision[idx(xx, yy)] = 1;
      }
    }
  }
  // Arched Timber Garden Footbridge crossing the Lagoon Waist (X: 39..42, Y: 35) + Stone Bridgeheads!
  for (let bx = 39; bx <= 42; bx++) {
    ground[idx(bx, 35)] = Tile.BRIDGE;
    collision[idx(bx, 35)] = 0;
  }
  for (let px = 36; px <= 38; px++) {
    ground[idx(px, 35)] = Tile.PATH;
    collision[idx(px, 35)] = 0;
  }
  for (let px = 43; px <= 46; px++) {
    ground[idx(px, 35)] = Tile.PATH;
    collision[idx(px, 35)] = 0;
  }
  for (const [fx, fy] of [
    [38, 25], [38, 26], [45, 25], [45, 26],
    [37, 30], [37, 31], [45, 30], [45, 37], [44, 41], [37, 42], [38, 43],
  ]) {
    ground[idx(fx, fy)] = Tile.FLOWER;
    collision[idx(fx, fy)] = 0;
  }

  // D. Lush Town Core Woodland Pockets & Wildflowers in Unpaved Garden Corners!
  const townTreeClusters: ReadonlyArray<[number, number]> = [
    [29, 2], [29, 4], [29, 6], [29, 8], [29, 10], [29, 12],
    [34, 1], [34, 3], [48, 1], [48, 2],
    [55, 11], [55, 13], [52, 21], [55, 21],
    [57, 20], [57, 22], [68, 26], [68, 34],
  ];
  for (const [tx, ty] of townTreeClusters) {
    if (ground[idx(tx, ty)] === Tile.GRASS) {
      ground[idx(tx, ty)] = Tile.TREE;
      collision[idx(tx, ty)] = 1;
    }
  }
  // Solgaleo Radiant Sunburst Marble Belvedere pad at (64..68, 20..23) + west boulevard approach (62..63, 21..22)
  for (let sy = 20; sy <= 23; sy++) {
    for (let sx = 64; sx <= 68; sx++) {
      ground[idx(sx, sy)] = Tile.PLAZA;
      collision[idx(sx, sy)] = 0;
    }
  }
  for (let sy = 21; sy <= 22; sy++) {
    for (let sx = 62; sx <= 63; sx++) {
      ground[idx(sx, sy)] = Tile.PATH;
      collision[idx(sx, sy)] = 0;
    }
  }
  for (const [fx, fy] of [
    [64, 19], [68, 19], [64, 24], [68, 24],
  ]) {
    if (ground[idx(fx, fy)] === Tile.GRASS) {
      ground[idx(fx, fy)] = Tile.FLOWER;
      collision[idx(fx, fy)] = 0;
    }
  }
  for (let yy = 20; yy <= 56; yy++) {
    for (let xx = 29; xx <= 68; xx++) {
      if (ground[idx(xx, yy)] === Tile.GRASS && (xx * 7 + yy * 11) % 9 === 0) {
        ground[idx(xx, yy)] = Tile.FLOWER;
      }
    }
  }

  // Outer 100x100 Perimeter Forest & Northern Civic Fence
  rectGround(9, 0, w - 9, 2, Tile.TREE);          // North forest ridge (X: 9..99, Y: 0..1)
  rectGround(9 + OX, 0, 35, 1, Tile.FENCE);       // Northern civic fence behind Town Core (X: 35..69, Y: 0)
  rectGround(0, 27, 2, h - 27, Tile.TREE);        // West boundary forest ridge (X: 0..1, Y: 27..99)
  rectGround(w - 2, 0, 2, h, Tile.TREE);          // East boundary forest ridge (X: 98..99, Y: 0..99)
  rectGround(0, h - 2, w, 2, Tile.TREE);          // South boundary forest ridge (X: 0..99, Y: 98..99)

  for (let x = 9; x < w; x++) {
    collision[idx(x, 0)] = 1;
    collision[idx(x, 1)] = 1;
  }
  // Open sunny breathing lawn around Silph Spire's north-west & north-east shoulders while keeping row y=0 sealed
  for (const [sx, sy] of [
    [59, 1], [60, 1], [61, 1], [68, 1], [69, 1],
  ] as const) {
    ground[idx(sx, sy)] = sx === 60 || sx === 68 ? Tile.FLOWER : Tile.GRASS;
    collision[idx(sx, sy)] = 0;
  }
  for (let y = 27; y < h; y++) {
    collision[idx(0, y)] = 1;
    collision[idx(1, y)] = 1;
  }
  for (let y = 0; y < h; y++) {
    collision[idx(w - 2, y)] = 1;
    collision[idx(w - 1, y)] = 1;
  }
  for (let x = 0; x < w; x++) {
    collision[idx(x, h - 2)] = 1;
    collision[idx(x, h - 1)] = 1;
  }

  // 3b. Sculpt Natural 100x100 Living Pokémon World Biomes around Town Core
  const worldFeatures = applyLivingWorldGeography(w, h, ground, collision);

  // 4. Interactive Buildings (fallback defaults aligned with shifted Town Core)
  const buildings: Building[] = [
    {
      id: 'dev',
      name: 'Dev Center',
      badge: 'Dev Center',
      route: '/dev',
      x: 10 + OX,
      y: 1,
      w: 12,
      h: 11,
      doors: [{ x: 15 + OX, y: 11 }, { x: 16 + OX, y: 11 }],
      roof: '#4a5568',
      roofDark: '#2d3748',
      wall: '#d8cbba',
      sign: 'DEV CENTER',
      style: 'mansion',
    },
    {
      id: 'lab',
      name: 'Research Lab',
      badge: 'Research Lab',
      route: '/lab',
      x: 24 + OX,
      y: 3,
      w: 7,
      h: 6,
      doors: [{ x: 27 + OX, y: 8 }],
      roof: '#1b4332',
      roofDark: '#2d6a4f',
      wall: '#f8f9fa',
      sign: 'LAB',
      style: 'lab',
    },
    {
      id: 'home',
      name: 'Home',
      badge: 'Home',
      route: '/about',
      x: 87,
      y: 74,
      w: 10,
      h: 7,
      doors: [{ x: 91, y: 80 }],
      roof: '#2b2d42',
      roofDark: '#1d1e2c',
      wall: '#f3eee3',
      sign: 'HOME',
      style: 'mansion',
    },
    {
      id: 'reception',
      name: 'Poké Center',
      badge: 'Poké Center',
      route: '/reception',
      x: 35 + OX,
      y: 11,
      w: 7,
      h: 6,
      doors: [{ x: 38 + OX, y: 16 }],
      roof: '#d90429',
      roofDark: '#9b2226',
      wall: '#f8f9fa',
      sign: 'RECEPTION',
      style: 'standard',
    },
    {
      id: 'shop',
      name: 'Poké Mart',
      badge: 'Mart',
      route: '/mart',
      x: 36 + OX,
      y: 27,
      w: 6,
      h: 6,
      doors: [{ x: 39 + OX, y: 32 }],
      roof: '#1d3557',
      roofDark: '#0d1b2a',
      wall: '#f8fafc',
      sign: 'MART',
      style: 'shop',
    },
    {
      id: 'arcade',
      name: 'Arcade',
      badge: 'Arcade',
      route: '/arcade',
      x: 23,
      y: 89,
      w: 8,
      h: 7,
      doors: [{ x: 26, y: 95 }, { x: 27, y: 95 }],
      roof: '#1e293b',
      roofDark: '#0f172a',
      wall: '#334155',
      sign: 'ARCADE',
      style: 'standard',
    },
    {
      id: 'villa',
      name: "Neighbour's House",
      badge: 'Neighbour',
      route: '/neighbour',
      x: 83,
      y: 89,
      w: 6,
      h: 5,
      doors: [{ x: 85, y: 93 }, { x: 86, y: 93 }],
      roof: '#9a3412',
      roofDark: '#7c2d12',
      wall: '#fef3c7',
      sign: 'NEIGHBOUR',
      style: 'standard',
    },
    {
      id: 'office',
      name: 'Tech Tower',
      badge: 'Tech Tower',
      route: '/tower',
      x: 36 + OX,
      y: 0,
      w: 6,
      h: 8,
      doors: [{ x: 39 + OX, y: 7 }],
      roof: '#334155',
      roofDark: '#1e293b',
      wall: '#64748b',
      sign: 'TECH TOWER',
      style: 'standard',
    },
  ];

  // 5. Props
  const props: Prop[] = [
    {
      id: 'fountain',
      name: 'Town Fountain',
      badge: 'Fountain',
      x: 4 + OX,
      y: 52,
      type: 'fountain',
      lines: [
        'TOWN FOUNTAIN',
        'Pure crystal-clear water sparkles under the sunlight.',
        'A coin was tossed in: "May models converge quickly and latency stay under 2ms!"',
      ],
    },
    {
      id: 'statue',
      name: 'Courtyard Basin',
      badge: 'Courtyard Basin',
      x: 16 + OX,
      y: 16,
      type: 'statue',
      lines: [
        'MANOR FOUNTAIN BASIN',
        'Clear mountain spring water feeding the courtyard of the Dev Center.',
      ],
    },
    {
      id: 'lookout',
      name: 'Poseidon Trident Aqueduct & Cascade',
      badge: 'Trident Sanctuary',
      x: 28,
      y: 43,
      type: 'statue',
      lines: [
        'POSEIDON TRIDENT AQUEDUCT & EMPOLEON CASCADE 🔱🌊🏛️',
        'A marble aqueduct sanctuary crowned with sapphire domes and the Golden Trident, pouring spring water down the western cliffs into the coastal lagoon!',
        'Guarded directly by Emperor Empoleon atop its Eastern Marble Throne.',
      ],
    },
    {
      id: 'arena',
      name: 'Battle Arena',
      badge: 'Battle Arena',
      x: 38 + OX,
      y: 39,
      type: 'statue',
      lines: [
        'POKÉMON BATTLE ARENA',
        'Regulation sand court where AI models and algorithms test their mettle.',
        '"May accuracy soar and loss reach the global minimum!"',
      ],
    },
    {
      id: 'berry',
      name: 'Berry Garden',
      badge: 'Berry Garden',
      x: 28 + OX,
      y: 39,
      type: 'bench',
      lines: [
        'ORGANIC BERRY ORCHARD & SAKURA GROVE',
        'Oran, Sitrus, and Cheri berries thrive here under pink cherry blossoms.',
        'A tranquil oasis that restores stamina and clears the mind.',
      ],
    },
    {
      id: 'contest',
      name: 'Contest Stage',
      badge: 'Contest Stage',
      x: 28 + OX,
      y: 51,
      type: 'statue',
      lines: [
        'POKÉMON CONTEST HALL STAGE',
        'A sparkling spotlight stage celebrating creativity, elegance, and design.',
        'Spectators cheer from the amphitheater seating!',
      ],
    },
    {
      id: 'hobby',
      name: 'Off-Duty Gazebo',
      badge: 'Seaside Plaza',
      x: 8 + OX,
      y: 31,
      type: 'bench',
      lines: [
        "ZULFAN'S OFF-DUTY LOG",
        'When not training neural nets or architecting frontends:',
        '• Lo-fi beat production & indie synth tracks',
        '• Vintage handheld console modding & retro pixel art',
        '• Specialty pour-over coffee brewing & coastal cycling routes!',
      ],
    },
  ];

  // 6. NPCs
  const npcs: Npc[] = [
    {
      id: 'twin',
      name: 'Digital Twin',
      badge: 'Digital Twin',
      x: 41,
      y: 21,
      dir: 'down',
      palette: {
        skin: '#fedbb7',
        hair: '#1c1726',
        shirt: '#2fae8f',
        pants: '#1d2b53',
        shoes: '#1c1726',
        holo: true,
      },
      lines: [
        `Bzzt… The Aura is with us! I'm Zulfan's AI Digital Twin (Lucario)!`,
        'Ask me anything about his projects, edge AI research, or CV.',
      ],
      action: { kind: 'navigate', route: '/twin', prompt: 'Talk to the Digital Twin?' },
    },
    {
      id: 'charizard',
      name: 'Charizard',
      badge: 'Charizard',
      x: 48,
      y: 25,
      dir: 'left',
      palette: {
        skin: '#f08030',
        hair: '#209888',
        shirt: '#f8e8a0',
        pants: '#b04010',
        shoes: '#181820',
        cap: '#ff7a59',
      },
      lines: [`GRAAWR! Charizard flares its wings warmly in the plaza!`],
      action: { kind: 'event', name: 'charizard' },
    },
    {
      id: 'ranger',
      name: 'Tyranitar',
      badge: 'Armor Pokémon',
      x: 74,
      y: 23,
      dir: 'down',
      palette: {
        skin: '#84cc16',
        hair: '#15803d',
        shirt: '#3f6212',
        pants: '#1e293b',
        shoes: '#0f172a',
        cap: '#4d7c0f',
      },
      lines: [
        'TYRANITAR: "Gwoooaaargh!" 🪨',
        'Tyranitar is a Rock/Dark Armor Pokémon clad in steel-hard plate.',
        "With Sand Stream and rock-solid defense, Tyranitar guards the slopes of Mt. Coronet and keeps Zulfan's Town in balance.",
      ],
    },
    {
      id: 'ace',
      name: 'Mewtwo',
      badge: 'Battle Arena',
      x: 63,
      y: 44,
      dir: 'down',
      palette: {
        skin: '#f3e8ff',
        hair: '#9333ea',
        shirt: '#ffffff',
        pants: '#7e22ce',
        shoes: '#3b0764',
        cap: '#a855f7',
      },
      lines: [
        'MEWTWO: "I was not born to lose. This human intellect... intriguing."',
        'Mewtwo stands in the battle arena challenging anyone brave enough to test their logic and engineering insight.',
        'Clear the Tech Challenge Quiz to prove your skill and claim the Arena Frontier Badge!',
      ],
      action: { kind: 'event', name: 'arena-quiz' },
    },
    {
      id: 'arceus',
      name: 'Arceus',
      badge: 'Alpha Pokémon',
      x: 41,
      y: 13,
      dir: 'down',
      palette: {
        skin: '#ffffff',
        hair: '#facc15',
        shirt: '#ffffff',
        pants: '#1e293b',
        shoes: '#facc15',
      },
      lines: [
        'ARCEUS: "Dooo-oooonnn...!" ✨',
        'The Alpha Pokémon stands gracefully on the Dev Center plaza.',
        'In Sinnoh myth, Arceus emerged before the universe began and shaped space and time with a thousand arms.',
        "Its presence in Zulfan's Town blesses builders with peace and boundless technological creativity.",
      ],
    },
    {
      id: 'reshiram',
      name: 'Reshiram',
      badge: 'Vast White',
      x: 50,
      y: 8,
      dir: 'down',
      palette: {
        skin: '#ffffff',
        hair: '#f97316',
        shirt: '#ffffff',
        pants: '#fed7aa',
        shoes: '#ea580c',
      },
      lines: [
        'RESHIRAM: "Vaaa-zhooom...!" 🤍🔥',
        'The Vast White Pokémon watches over the Research Lab courtyard.',
        "Reshiram's turbine tail blazes with the white flame of pure truth (Fusion Flare), warming the coastal breeze of Zulfan's Town.",
      ],
      action: { kind: 'event', name: 'reshiram' },
    },
    {
      id: 'zekrom',
      name: 'Zekrom',
      badge: 'Deep Black',
      x: 60,
      y: 8,
      dir: 'down',
      palette: {
        skin: '#1e293b',
        hair: '#38bdf8',
        shirt: '#0f172a',
        pants: '#0284c7',
        shoes: '#0369a1',
      },
      lines: [
        'ZEKROM: "Bzzzz-Vrrrooom...!" 🖤⚡',
        'The Deep Black Pokémon stands steadfast beside Tech Tower.',
        'Its generator tail spins fiercely, unleashing colossal arcs of high-voltage lightning (Fusion Bolt).',
      ],
      action: { kind: 'event', name: 'zekrom' },
    },
    {
      id: 'giratina',
      name: 'Giratina',
      badge: 'Renegade',
      x: 44,
      y: 91,
      dir: 'right',
      palette: {
        skin: '#71717a',
        hair: '#dc2626',
        shirt: '#18181b',
        pants: '#451a03',
        shoes: '#ca8a04',
      },
      lines: [
        'GIRATINA: "Gyaaa-shhhooo...!" 👻🌌',
        'The Renegade Pokémon guards the ancient dimensional gate to the Digi-World.',
      ],
      action: { kind: 'event', name: 'giratina' },
    },
    {
      id: 'palkia',
      name: 'Palkia',
      badge: 'Spatial',
      x: 89,
      y: 13,
      dir: 'left',
      palette: {
        skin: '#f5d0fe',
        hair: '#e879f9',
        shirt: '#ffffff',
        pants: '#c026d3',
        shoes: '#701a75',
      },
      lines: [
        'PALKIA: "Gyaaa-ooohhn...!" 🌌💧',
        'The Spatial Pokémon radiates space-warping waves (Spacial Rend) from the eastern summit altar.',
      ],
      action: { kind: 'event', name: 'palkia' },
    },
    {
      id: 'dialga',
      name: 'Dialga',
      badge: 'Temporal',
      x: 84,
      y: 13,
      dir: 'right',
      palette: {
        skin: '#38bdf8',
        hair: '#0284c7',
        shirt: '#0f172a',
        pants: '#1e293b',
        shoes: '#0369a1',
      },
      lines: [
        'DIALGA: "Gugyugubah...!" ⏳🔷',
        'The Temporal Pokémon governs the pulse of time from atop the Spear Pillar shrine.',
      ],
      action: { kind: 'event', name: 'dialga' },
    },
  ];

  // 7. Social Signs at Café & Landmarks
  const signs: Sign[] = [
    {
      id: 'ranger-sign',
      name: 'Ranger Notice',
      x: 35,
      y: 76,
      style: 'board',
      lines: [
        'RANGER ADVENTURE LOG 🌲🔥',
        'Dex Tip: Tall grass along the southern woodland routes contains 12 rare critters.',
        'Rest by the campfire, stock Poké Balls, and build your ultimate collection!',
      ],
      action: { kind: 'open', target: 'dex' },
    },
    {
      id: 'hobby-sign',
      name: 'Off-Duty Board',
      x: 8 + OX,
      y: 31,
      style: 'board',
      lines: [
        "ZULFAN'S OFF-DUTY LOG",
        'When not training neural nets or architecting frontends:',
        '• Lo-fi beat production & indie synth tracks',
        '• Vintage handheld console modding & retro pixel art',
        '• Specialty pour-over coffee brewing & coastal cycling routes!',
      ],
    },
    {
      id: 'kiosk',
      name: 'Poké-Café Bar',
      x: 29 + OX,
      y: 31,
      style: 'post',
      lines: [
        'POKÉ-CAFÉ BARISTA STAND ☕',
        'Specialty roasts & Castelia Cones crafted fresh for devs & trainers!',
        '"Today\'s blend: Dark Roasted TypeScript with notes of React & zero runtime bugs!"',
      ],
      action: {
        kind: 'event',
        name: 'cafe-coffee',
      },
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      x: 36 + OX,
      y: 49,
      style: 'post',
      lines: ['LINKEDIN TABLE', 'Connect with Muhammad Zulfan on LinkedIn.'],
      action: {
        kind: 'navigate',
        route: 'https://www.linkedin.com/in/muhammad-zulfan-anggadhiputra',
        prompt: 'Open LinkedIn profile?',
      },
    },
    {
      id: 'resume',
      name: 'Résumé',
      x: 40 + OX,
      y: 49,
      style: 'post',
      lines: ['CURRICULUM VITAE TABLE', 'Verified latest CV in PDF format.'],
      action: {
        kind: 'navigate',
        route: '/cv/CV_Zulfan.pdf',
        prompt: 'Download verified CV?',
      },
    },
    {
      id: 'github',
      name: 'GitHub',
      x: 36 + OX,
      y: 53,
      style: 'post',
      lines: ['GITHUB REPOSITORY TABLE', 'Explore open-source code and AI projects at github.com/Zulfan15.'],
      action: {
        kind: 'navigate',
        route: 'https://github.com/Zulfan15',
        prompt: 'Visit GitHub profile?',
      },
    },
    {
      id: 'email',
      name: 'Email',
      x: 40 + OX,
      y: 53,
      style: 'post',
      lines: ['DIRECT DISPATCH TABLE', 'Email: zulfanangga2908@gmail.com', 'Open to software engineering and AI roles.'],
      action: {
        kind: 'navigate',
        route: 'mailto:zulfanangga2908@gmail.com',
        prompt: 'Send email to Zulfan?',
      },
    },
    ...worldFeatures.extraSigns,
  ];

  // 8. Street Lamps
  const lamps: Lamp[] = [
    { x: 12 + OX, y: 14, radius: 46 },
    { x: 20 + OX, y: 14, radius: 46 },
    { x: 12 + OX, y: 18, radius: 46 },
    { x: 20 + OX, y: 18, radius: 46 },
    { x: 27 + OX, y: 11, radius: 50 },
    { x: 10 + OX, y: 28, radius: 48 },
    { x: 11 + OX, y: 35, radius: 48 },
    { x: 9 + OX, y: 44, radius: 48 },
    { x: 9 + OX, y: 52, radius: 48 },
    { x: 25 + OX, y: 31, radius: 48 },
    { x: 32 + OX, y: 31, radius: 48 },
    { x: 28 + OX, y: 43, radius: 48 },
    { x: 19 + OX, y: 50, radius: 48 },
    { x: 25 + OX, y: 50, radius: 48 },
    { x: 19 + OX, y: 55, radius: 50 },
    { x: 25 + OX, y: 55, radius: 50 },
    { x: 19 + OX, y: 72, radius: 50 },
    { x: 25 + OX, y: 72, radius: 50 },
    { x: 19 + OX, y: 92, radius: 50 },
    { x: 25 + OX, y: 92, radius: 50 },
    { x: 31 + OX, y: 49, radius: 48 },
    { x: 31 + OX, y: 54, radius: 48 },
    { x: 42 + OX, y: 49, radius: 48 },
    { x: 42 + OX, y: 54, radius: 48 },
    { x: 34 + OX, y: 8, radius: 48 },
    { x: 34 + OX, y: 16, radius: 48 },
    { x: 34 + OX, y: 26, radius: 48 },
    { x: 34 + OX, y: 35, radius: 48 },
    { x: 34 + OX, y: 44, radius: 48 },
    { x: 5 + OX, y: 28, radius: 48 },
    { x: 5 + OX, y: 35, radius: 48 },
    ...worldFeatures.extraLamps,
  ];

  // 9. Doors Map & Collision Updates
  const doors = new Map<number, string>();
  for (const b of buildings) {
    for (const d of b.doors) {
      collision[idx(d.x, d.y)] = 0;
      doors.set(idx(d.x, d.y), b.route);
    }
  }

  // Digital Warp Gate corridor & pad at south end of Central Boulevard (X: 47..49, Y: 94..96)
  for (let y = DIGI_GATE_PORTAL.yMin - 1; y <= DIGI_GATE_PORTAL.yMax; y++) {
    for (let x = DIGI_GATE_PORTAL.xMin; x <= DIGI_GATE_PORTAL.xMax; x++) {
      collision[idx(x, y)] = 0;
      ground[idx(x, y)] = Tile.PATH;
    }
  }
  for (let x = DIGI_GATE_PORTAL.xMin; x <= DIGI_GATE_PORTAL.xMax; x++) {
    doors.set(idx(x, DIGI_GATE_PORTAL.triggerY), DIGI_GATE_PORTAL.route);
  }

  // Interactive Pocket Landmarks (Yatai Stall, Alolan Surf Hut, Sakura Tea Pavilion, Apricorn Workshop, Poké-Balloon Pad, Wishing Well)
  applyPocketLandmarksCollision(collision, w, h);

  const defaultSpawn = { x: 22 + OX, y: 28, dir: 'down' as const };

  return {
    w,
    h,
    ground,
    collision,
    buildings,
    npcs,
    signs,
    lamps,
    props,
    doors,
    decorations: worldFeatures.decorations,
    spawns: {
      town: defaultSpawn,
      digimon: { ...DIGI_GATE_PORTAL.returnSpawn },
      about: defaultSpawn,
      home: defaultSpawn,
      dev: defaultSpawn,
      lab: defaultSpawn,
      arcade: defaultSpawn,
      reception: defaultSpawn,
      mart: defaultSpawn,
      shop: defaultSpawn,
      tower: defaultSpawn,
      office: defaultSpawn,
      twin: defaultSpawn,
    },
  };
}
