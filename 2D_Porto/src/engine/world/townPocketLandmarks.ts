import { WEST_SEA_DIVE_SPOTS } from './townGeography';
import { getCachedSideQuests, isLighthouseBeaconLit } from '../../game/worldSideQuests';
import { gameStore } from '../../game/store';

const TILE_SIZE = 16;

export type PocketLandmarkId =
  | 'stall-market'
  | 'surf-hut'
  | 'wishing-bell'
  | 'apricorn-craft'
  | 'balloon-deck'
  | 'harvest-cart'
  | 'ranger-lounge'
  | 'star-telescope'
  | 'twinleaf-well'
  | 'se-daycare-ranch'
  | 'se-lakeside-tea'
  | 'se-apricorn-apiary'
  | 'se-crystal-conservatory'
  | 'se-meteor-core'
  | 'se-homestead-garden'
  | 'se-ilex-shrine'
  | 'sw-pokeathlon'
  | 'sw-gachapon'
  | 'sw-prize-booth'
  | 'sw-newmoon'
  | 'sw-magma-crater'
  | 'sw-lavaridge-onsen'
  | 'sw-star-compass'
  | 'cw-sundial'
  | 'cw-cliff-grotto'
  | 'cw-trident'
  | 'cw-route-gate'
  | 'glitter-lighthouse'
  | 'boathouse-cottage'
  | 'whirl-sanctum'
  | 'coral-islet'
  | 'bellchime-pagoda'
  | 'tidal-grotto'
  | 'tiki-oasis'
  | 'coast-boulder';

export interface PocketLandmarkDef {
  id: PocketLandmarkId;
  name: string;
  icon: string;
  badge: string;
  x: number;
  y: number;
  w: number;
  h: number;
  walkToX: number;
  walkToY: number;
  /** Extra upward click hitbox tiles (e.g., floating hot-air balloon above its mooring deck) */
  extraHitTopTiles?: number;
  /** True for existing world-geography landmarks upgraded with click-to-walk, FX & RPG interactions */
  usesExistingGeography?: boolean;
  /** Optional tile coordinates inside the click box reserved for Hidden Poké Balls */
  excludeClickTiles?: ReadonlyArray<readonly [number, number]>;
}

export const POCKET_LANDMARKS: readonly PocketLandmarkDef[] = [
  // ─── 6 Brand-New Handcrafted Pocket Landmarks (baked static art + solid collision + 60fps FX) ───
  {
    id: 'stall-market',
    name: 'Starlight Takoyaki & Malasada Yatai',
    icon: '🍢',
    badge: 'Riverside Street Food',
    x: 38,
    y: 61,
    w: 3,
    h: 2,
    walkToX: 39,
    walkToY: 63,
  },
  {
    id: 'surf-hut',
    name: 'Alolan Surfboard & Beach Tiki Hut',
    icon: '🏄',
    badge: 'Coastal Surf Shack',
    x: 18,
    y: 13,
    w: 3,
    h: 2,
    walkToX: 19,
    walkToY: 15,
  },
  {
    id: 'wishing-bell',
    name: 'Lakeside Sakura Tea Pavilion',
    icon: '🎐',
    badge: 'Mirror Lake Overlook',
    x: 64,
    y: 56,
    w: 3,
    h: 2,
    walkToX: 65,
    walkToY: 58,
  },
  {
    id: 'apricorn-craft',
    name: "Kurt's Apricorn Ball Workshop",
    icon: '🌰',
    badge: 'Artisan Ball Smith',
    x: 42,
    y: 76,
    w: 3,
    h: 2,
    walkToX: 43,
    walkToY: 78,
  },
  {
    id: 'balloon-deck',
    name: 'Meadow Poké-Balloon Launchpad',
    icon: '🎈',
    badge: 'Scenic Sky-Flight',
    x: 35,
    y: 89,
    w: 3,
    h: 2,
    walkToX: 36,
    walkToY: 91,
    extraHitTopTiles: 2,
  },
  {
    id: 'harvest-cart',
    name: 'Twinleaf Crossroads Harvest Cart & Signpost',
    icon: '🎃',
    badge: 'Village Crossroads',
    x: 63,
    y: 80,
    w: 3,
    h: 2,
    walkToX: 64,
    walkToY: 82,
  },
  {
    id: 'ranger-lounge',
    name: 'Viridian Ranger Campfire Bench & Gear Crate',
    icon: '🏕️',
    badge: 'Ranger Outpost Hearth',
    x: 35,
    y: 77,
    w: 2,
    h: 2,
    walkToX: 35,
    walkToY: 79,
  },
  {
    id: 'star-telescope',
    name: 'Starlight Brass Observatory Telescope',
    icon: '🔭',
    badge: 'Cliffside Stargazing',
    x: 26,
    y: 52,
    w: 2,
    h: 2,
    walkToX: 28,
    walkToY: 53,
  },

  // ─── 8 Upgraded Southeast Twinleaf Landmarks (existing world geography + click-to-walk + 60fps FX + RPG rewards) ───
  {
    id: 'twinleaf-well',
    name: 'Twinleaf Village Wishing Well',
    icon: '🪙',
    badge: 'Hamlet Lucky Well',
    x: 85,
    y: 84,
    w: 2,
    h: 2,
    walkToX: 85,
    walkToY: 86,
    usesExistingGeography: true,
  },
  {
    id: 'se-daycare-ranch',
    name: 'Solaceon Pokémon Day Care Ranch',
    icon: '🏡',
    badge: 'Pasture & Egg Nest',
    x: 69,
    y: 79,
    w: 10,
    h: 5,
    walkToX: 73,
    walkToY: 82,
    usesExistingGeography: true,
    excludeClickTiles: [[77, 83]],
  },
  {
    id: 'se-lakeside-tea',
    name: 'Lakeside Matcha Tea Gazebo & Wharf',
    icon: '🍵',
    badge: 'Mirror Lake Wharf',
    x: 69,
    y: 73,
    w: 7,
    h: 2,
    walkToX: 73,
    walkToY: 75,
    usesExistingGeography: true,
  },
  {
    id: 'se-apricorn-apiary',
    name: "Kurt's Apricorn & Combee Honeybee Orchard",
    icon: '🐝',
    badge: 'Sweet Honey Grove',
    x: 75,
    y: 88,
    w: 5,
    h: 1,
    walkToX: 77,
    walkToY: 89,
    usesExistingGeography: true,
  },
  {
    id: 'se-crystal-conservatory',
    name: 'Royal Crystal Botanical Conservatory',
    icon: '🌿',
    badge: 'Orangerie & Fountain',
    x: 51,
    y: 77,
    w: 9,
    h: 4,
    walkToX: 54,
    walkToY: 80,
    usesExistingGeography: true,
    excludeClickTiles: [[61, 81]],
  },
  {
    id: 'se-meteor-core',
    name: 'Eternatus Meteorite Crater & Power Core',
    icon: '☄️',
    badge: 'Dynamax Star-Core',
    x: 51,
    y: 85,
    w: 7,
    h: 4,
    walkToX: 54,
    walkToY: 89,
    usesExistingGeography: true,
    excludeClickTiles: [[57, 86]],
  },
  {
    id: 'se-homestead-garden',
    name: 'Twinleaf Homestead Sunflower Garden',
    icon: '🌻',
    badge: 'Home Manor Patch',
    x: 90,
    y: 84,
    w: 3,
    h: 2,
    walkToX: 89,
    walkToY: 85,
    usesExistingGeography: true,
  },
  {
    id: 'se-ilex-shrine',
    name: 'Sacred Ilex Time-Shrine',
    icon: '⛩️',
    badge: 'Spirit Forest Shrine',
    x: 66,
    y: 91,
    w: 5,
    h: 3,
    walkToX: 68,
    walkToY: 94,
    usesExistingGeography: true,
    excludeClickTiles: [[70, 92]],
  },

  // ─── 7 Upgraded Southwest Landmarks (Pokéathlon, Arcade Gachapon/Booth, Newmoon, Ember Ridge & Star-Compass) ───
  {
    id: 'sw-pokeathlon',
    name: 'Pokéathlon Agility Course & Aprijuice Stand',
    icon: '🏅',
    badge: 'Living Sports Pitch',
    x: 25,
    y: 81,
    w: 10,
    h: 7,
    walkToX: 29,
    walkToY: 85,
    usesExistingGeography: true,
    excludeClickTiles: [[25, 86]],
  },
  {
    id: 'sw-gachapon',
    name: 'Goldenrod Neon Twin Gachapon',
    icon: '🎰',
    badge: 'Daily Free Capsule',
    x: 21,
    y: 92,
    w: 1,
    h: 2,
    walkToX: 22,
    walkToY: 93,
    usesExistingGeography: true,
  },
  {
    id: 'sw-prize-booth',
    name: 'Game Corner Prize Exchange Booth',
    icon: '🎁',
    badge: 'Arcade Prizes',
    x: 31,
    y: 91,
    w: 2,
    h: 2,
    walkToX: 31,
    walkToY: 93,
    usesExistingGeography: true,
  },
  {
    id: 'sw-newmoon',
    name: 'Newmoon Crescent Sanctuary Shrine',
    icon: '🌙',
    badge: 'Dream Island Shrine',
    x: 11,
    y: 70,
    w: 3,
    h: 3,
    walkToX: 12,
    walkToY: 73,
    usesExistingGeography: true,
  },
  {
    id: 'sw-magma-crater',
    name: "Groudon's Ember Magma Crater",
    icon: '🌋',
    badge: 'Summit Caldera',
    x: 8,
    y: 80,
    w: 3,
    h: 3,
    walkToX: 11,
    walkToY: 82,
    usesExistingGeography: true,
  },
  {
    id: 'sw-lavaridge-onsen',
    name: 'Lavaridge Geothermal Hot Springs',
    icon: '♨️',
    badge: 'Mineral Onsen Pool',
    x: 13,
    y: 87,
    w: 4,
    h: 2,
    walkToX: 14,
    walkToY: 86,
    usesExistingGeography: true,
  },
  {
    id: 'sw-star-compass',
    name: 'Central Star-Compass Crossroads',
    icon: '🧭',
    badge: 'Town Hub Compass',
    x: 46,
    y: 81,
    w: 4,
    h: 4,
    walkToX: 48,
    walkToY: 83,
    usesExistingGeography: true,
  },

  // ─── 4 Upgraded Central-West Landmarks (Celestial Sundial, Sapphire Cliff Grotto, Poseidon Trident & Route Gatehouse) ───
  {
    id: 'cw-sundial',
    name: 'Anistar Celestial Sundial',
    icon: '🔮',
    badge: 'Cosmic Meridian',
    x: 40,
    y: 52,
    w: 3,
    h: 2,
    walkToX: 41,
    walkToY: 54,
    usesExistingGeography: true,
  },
  {
    id: 'cw-cliff-grotto',
    name: 'Sapphire Cliff Grotto Cave',
    icon: '💎',
    badge: 'Secret Sea Cave',
    x: 25,
    y: 54,
    w: 3,
    h: 2,
    walkToX: 26,
    walkToY: 56,
    usesExistingGeography: true,
  },
  {
    id: 'cw-trident',
    name: 'Poseidon Trident Aqueduct & Mosaic',
    icon: '🔱',
    badge: 'Aqueduct Sanctuary',
    x: 26,
    y: 41,
    w: 5,
    h: 4,
    walkToX: 28,
    walkToY: 43,
    usesExistingGeography: true,
  },
  {
    id: 'cw-route-gate',
    name: 'South Boulevard Route Gatehouse',
    icon: '🚧',
    badge: 'Route Checkpoint',
    x: 45,
    y: 57,
    w: 5,
    h: 1,
    walkToX: 47,
    walkToY: 58,
    usesExistingGeography: true,
  },
  {
    id: 'glitter-lighthouse',
    name: 'Shining Glitter Lighthouse',
    icon: '🏮',
    badge: 'Beacon Side Quest',
    x: 26,
    y: 30,
    w: 3,
    h: 2,
    walkToX: 27,
    walkToY: 32,
    usesExistingGeography: true,
  },
  {
    id: 'boathouse-cottage',
    name: "Captain Briney's Beach House",
    icon: '⚓',
    badge: 'Surf Launch & Sea Chart',
    x: 16,
    y: 40,
    w: 4,
    h: 4,
    walkToX: 17,
    walkToY: 44,
    usesExistingGeography: true,
  },
  {
    id: 'whirl-sanctum',
    name: 'Whirl Islands Silver Sanctum',
    icon: '🌀',
    badge: 'Offshore Sea Altar',
    x: 4,
    y: 19,
    w: 2,
    h: 2,
    walkToX: 5,
    walkToY: 21,
    usesExistingGeography: true,
  },
  {
    id: 'coral-islet',
    name: 'Coral Treasure Islet Relic',
    icon: '🐚',
    badge: 'Offshore Pearl Atoll',
    x: 5,
    y: 47,
    w: 1,
    h: 1,
    walkToX: 4,
    walkToY: 48,
    usesExistingGeography: true,
    excludeClickTiles: [[5, 48]],
  },
  {
    id: 'bellchime-pagoda',
    name: 'Bellchime Bamboo Pagoda',
    icon: '🎐',
    badge: 'Wind-Chime Shrine',
    x: 24,
    y: 7,
    w: 3,
    h: 2,
    walkToX: 25,
    walkToY: 9,
    usesExistingGeography: true,
  },
  {
    id: 'tidal-grotto',
    name: 'Tidal Sea-Glass Arch',
    icon: '💎',
    badge: 'Treasure Hunter',
    x: 26,
    y: 17,
    w: 3,
    h: 2,
    walkToX: 27,
    walkToY: 19,
    usesExistingGeography: true,
  },
  {
    id: 'tiki-oasis',
    name: 'Coconut Cape Tiki Smoothie Bar',
    icon: '🥥',
    badge: 'Island Smoothie Bar',
    x: 17,
    y: 21,
    w: 3,
    h: 2,
    walkToX: 18,
    walkToY: 23,
    usesExistingGeography: true,
  },
  {
    id: 'coast-boulder',
    name: 'Cracked Coastal Boulder',
    icon: '🪨',
    badge: 'HM Rock Smash',
    x: 15,
    y: 14,
    w: 2,
    h: 2,
    walkToX: 17,
    walkToY: 14,
    usesExistingGeography: true,
  },
] as const;

export function getPocketLandmarkById(id: string): PocketLandmarkDef | undefined {
  return POCKET_LANDMARKS.find((lm) => lm.id === id);
}

/** Mark solid 2.5D footprints of newly added pocket landmarks in the overworld collision grid. */
export function applyPocketLandmarksCollision(
  collision: Uint8Array,
  mapW: number,
  mapH: number
): void {
  for (const lm of POCKET_LANDMARKS) {
    if (lm.usesExistingGeography) continue;
    for (let dy = 0; dy < lm.h; dy++) {
      for (let dx = 0; dx < lm.w; dx++) {
        const tx = lm.x + dx;
        const ty = lm.y + dy;
        if (tx >= 0 && tx < mapW && ty >= 0 && ty < mapH) {
          collision[ty * mapW + tx] = 1;
        }
      }
    }
  }
}

/** Hit-test click/hover tile against any pocket or upgraded Southeast landmark. */
export function findPocketLandmarkAtTile(tx: number, ty: number): PocketLandmarkDef | undefined {
  return POCKET_LANDMARKS.find((lm) => {
    const topY = lm.y - (lm.extraHitTopTiles ?? 0);
    if (tx < lm.x || tx >= lm.x + lm.w || ty < topY || ty >= lm.y + lm.h) return false;
    if (lm.excludeClickTiles?.some(([ex, ey]) => ex === tx && ey === ty)) return false;
    return true;
  });
}

/** Check whether the player is facing or standing right at a pocket/SE landmark interaction tile. */
export function findPocketLandmarkNear(
  px: number,
  py: number,
  fx: number,
  fy: number
): PocketLandmarkDef | undefined {
  return POCKET_LANDMARKS.find((lm) => {
    if (px === lm.walkToX && py === lm.walkToY) return true;
    // For wide existing-geography zones (like Day Care Ranch paddock), only trigger when facing solid core or at walkTo
    if (lm.usesExistingGeography) {
      if (lm.id === 'twinleaf-well' || lm.id === 'se-homestead-garden' || lm.id === 'se-apricorn-apiary') {
        return fx >= lm.x && fx < lm.x + lm.w && fy >= lm.y && fy < lm.y + lm.h;
      }
      if (lm.id === 'se-daycare-ranch') {
        return (fx >= 71 && fx <= 74 && fy === 80) || (fx === 69 && fy === 81) || (fx === 73 && fy === 82);
      }
      if (lm.id === 'se-lakeside-tea') {
        return (fx >= 69 && fx <= 71 && fy === 74) || (fx >= 73 && fx <= 75 && fy === 72);
      }
      if (lm.id === 'se-crystal-conservatory') {
        return (fx >= 51 && fx <= 56 && fy >= 77 && fy <= 79) || (fx >= 58 && fx <= 59 && fy >= 79 && fy <= 80);
      }
      if (lm.id === 'se-meteor-core') {
        return fx >= 53 && fx <= 55 && fy >= 85 && fy <= 87;
      }
      if (lm.id === 'se-ilex-shrine') {
        return fx >= 67 && fx <= 69 && fy >= 91 && fy <= 93;
      }
      if (lm.id === 'sw-pokeathlon') {
        return ((fx === 28 || fx === 29 || fx === 32 || fx === 33) && fy === 81) || (px >= 29 && px <= 30 && py >= 84 && py <= 85);
      }
      if (lm.id === 'sw-gachapon') {
        return fx === 21 && (fy === 92 || fy === 93);
      }
      if (lm.id === 'sw-prize-booth') {
        return fx >= 31 && fx <= 32 && (fy === 91 || fy === 92);
      }
      if (lm.id === 'sw-newmoon') {
        return fx >= 11 && fx <= 13 && fy >= 70 && fy <= 72;
      }
      if (lm.id === 'sw-magma-crater') {
        return fx >= 8 && fx <= 10 && fy >= 80 && fy <= 82;
      }
      if (lm.id === 'sw-lavaridge-onsen') {
        return fx >= 13 && fx <= 16 && fy >= 87 && fy <= 88;
      }
      if (lm.id === 'sw-star-compass') {
        return px === 48 && py === 83;
      }
      if (lm.id === 'cw-sundial') {
        return fx >= 40 && fx <= 42 && fy >= 52 && fy <= 53;
      }
      if (lm.id === 'cw-cliff-grotto') {
        return fx >= 25 && fx <= 27 && fy >= 54 && fy <= 55;
      }
      if (lm.id === 'cw-trident') {
        return (fx >= 26 && fx <= 30 && fy >= 41 && fy <= 44) || (px === 28 && py === 43);
      }
      if (lm.id === 'cw-route-gate') {
        return fx >= 45 && fx <= 49 && fy === 57;
      }
      if (lm.id === 'glitter-lighthouse') {
        return (fx >= 26 && fx <= 28 && fy >= 30 && fy <= 31) || (px === 27 && py === 32);
      }
      if (lm.id === 'boathouse-cottage') {
        return (fx >= 16 && fx <= 19 && fy >= 40 && fy <= 43) || (px === 17 && py === 44);
      }
      if (lm.id === 'whirl-sanctum') {
        return (fx >= 4 && fx <= 5 && fy >= 19 && fy <= 20) || (px === 5 && py === 21);
      }
      if (lm.id === 'coral-islet') {
        return (fx === 5 && fy === 47) || (px === 4 && py === 48);
      }
      if (lm.id === 'bellchime-pagoda') {
        return (fx >= 24 && fx <= 26 && fy >= 7 && fy <= 8) || (px === 25 && py === 9);
      }
      if (lm.id === 'tidal-grotto') {
        return (fx >= 26 && fx <= 28 && fy >= 17 && fy <= 18) || (px === 27 && py === 19);
      }
      if (lm.id === 'tiki-oasis') {
        return (fx >= 17 && fx <= 19 && fy >= 21 && fy <= 22) || (px === 18 && py === 23);
      }
      if (lm.id === 'coast-boulder') {
        return (fx >= 15 && fx <= 16 && fy >= 14 && fy <= 15) || (px === 17 && py === 14);
      }
      return false;
    }
    return fx >= lm.x && fx < lm.x + lm.w && fy >= lm.y && fy < lm.y + lm.h;
  });
}

/** Check whether the player is adjacent to the footprint or already at its walkTo tile. */
export function isPlayerAdjacentToPocketLandmark(
  px: number,
  py: number,
  lm: PocketLandmarkDef
): boolean {
  if (px === lm.walkToX && py === lm.walkToY) return true;
  if (lm.usesExistingGeography) {
    return Math.abs(px - lm.walkToX) + Math.abs(py - lm.walkToY) <= 1;
  }
  const nearX = Math.max(lm.x, Math.min(px, lm.x + lm.w - 1));
  const nearY = Math.max(lm.y, Math.min(py, lm.y + lm.h - 1));
  return Math.abs(px - nearX) + Math.abs(py - nearY) <= 1;
}

// ==========================================
// STATIC 2.5D PIXEL-ART RENDERER (Baked onto Town Background Canvas)
// ==========================================
export function renderTownPocketLandmarksStatic(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  drawStarlightYataiStall(ctx, 38 * TILE_SIZE, 61 * TILE_SIZE);
  drawAlolanSurfHut(ctx, 18 * TILE_SIZE, 13 * TILE_SIZE);
  drawSakuraTeaPavilion(ctx, 64 * TILE_SIZE, 56 * TILE_SIZE);
  drawApricornWorkshop(ctx, 42 * TILE_SIZE, 76 * TILE_SIZE);
  drawBalloonLaunchpadBase(ctx, 35 * TILE_SIZE, 89 * TILE_SIZE);
  drawTwinleafHarvestCart(ctx, 63 * TILE_SIZE, 80 * TILE_SIZE);
  drawRangerCampLounge(ctx, 35 * TILE_SIZE, 77 * TILE_SIZE);
  drawStarlightTelescopeDeck(ctx, 26 * TILE_SIZE, 52 * TILE_SIZE);
  ctx.restore();
}

/** 1. Starlight Takoyaki & Malasada Yatai Stall (38, 61) — 48×32 footprint */
function drawStarlightYataiStall(ctx: CanvasRenderingContext2D, px: number, py: number): void {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
  ctx.fillRect(px + 2, py + 26, 44, 7);
  ctx.fillStyle = '#e7d5b6';
  ctx.fillRect(px + 3, py + 24, 42, 7);
  ctx.fillStyle = '#c8b28d';
  ctx.fillRect(px + 3, py + 30, 42, 1);

  ctx.fillStyle = '#291509';
  ctx.fillRect(px + 4, py + 22, 5, 7);
  ctx.fillRect(px + 39, py + 22, 5, 7);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 5, py + 23, 3, 5);
  ctx.fillRect(px + 40, py + 23, 3, 5);

  ctx.fillStyle = '#291509';
  ctx.fillRect(px + 6, py + 11, 36, 17);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 7, py + 12, 34, 15);
  ctx.fillStyle = '#78350f';
  for (let sx = 10; sx < 40; sx += 4) {
    ctx.fillRect(px + sx, py + 16, 1, 10);
  }

  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 5, py + 14, 38, 3);
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(px + 6, py + 14, 36, 1);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 10, py + 10, 13, 5);
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 11, py + 11, 11, 3);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 12, py + 11, 2, 2);
  ctx.fillRect(px + 15, py + 11, 2, 2);
  ctx.fillRect(px + 18, py + 11, 2, 2);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(px + 12, py + 11, 1, 1);
  ctx.fillRect(px + 18, py + 11, 1, 1);

  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 26, py + 10, 12, 5);
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(px + 27, py + 11, 3, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 31, py + 11, 3, 2);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(px + 35, py + 11, 2, 2);

  ctx.fillStyle = '#991b1b';
  ctx.fillRect(px + 7, py + 6, 34, 4);
  ctx.fillStyle = '#dc2626';
  for (let nx = 8; nx <= 34; nx += 7) {
    ctx.fillRect(px + nx, py + 6, 5, 4);
    ctx.fillStyle = '#fef2f2';
    ctx.fillRect(px + nx + 2, py + 7, 1, 2);
    ctx.fillStyle = '#dc2626';
  }

  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 6, py + 5, 2, 10);
  ctx.fillRect(px + 40, py + 5, 2, 10);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 3, py - 4, 42, 11);
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#fffbeb';
    ctx.fillRect(px + 4 + i * 5, py - 3, 5, 8);
    ctx.fillStyle = i % 2 === 0 ? '#b91c1c' : '#fde68a';
    ctx.fillRect(px + 4 + i * 5, py + 4, 5, 2);
  }
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 5, py - 3, 38, 1);

  for (const lx of [px + 2, px + 42]) {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(lx + 1, py + 5, 2, 1);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(lx, py + 6, 4, 5);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(lx + 1, py + 7, 2, 3);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(lx + 1, py + 11, 2, 1);
  }

  for (const sx of [px + 11, px + 22, px + 33]) {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(sx + 1, py + 26, 3, 4);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(sx, py + 25, 5, 3);
    ctx.fillStyle = '#f87171';
    ctx.fillRect(sx + 1, py + 25, 3, 1);
  }
}

/** 2. Pokémon Alola Coastal Surf Shack (18, 13) — 48×32 footprint (distinct from Tiki Bar & visibly enterable) */
function drawAlolanSurfHut(ctx: CanvasRenderingContext2D, px: number, py: number): void {
  // Soft sandy contact shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.fillRect(px + 2, py + 26, 44, 6);

  // Wooden coastal deck porch base & steps leading into open doorway
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 6, py + 25, 36, 6);
  ctx.fillStyle = '#a16207';
  ctx.fillRect(px + 7, py + 26, 34, 4);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 18, py + 27, 12, 4);

  // Sun-bleached coastal timber walls
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 6, py + 11, 36, 16);
  ctx.fillStyle = '#d6c4a5';
  ctx.fillRect(px + 7, py + 12, 34, 14);
  ctx.fillStyle = '#b89f78';
  for (let pyRow = py + 15; pyRow <= py + 23; pyRow += 4) {
    ctx.fillRect(px + 7, pyRow, 34, 1);
  }

  // Real centered open doorway (px + 18..29, py + 15..26) + blue welcome mat
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 18, py + 15, 12, 12);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 19, py + 16, 10, 10);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(px + 19, py + 25, 10, 2);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(px + 21, py + 25, 6, 1);

  // 3 Iconic Pixel Surfboards planted upright in beach sand along left shack flank
  const boards = [
    { x: px + 1, body: '#0284c7', stripe: '#e0f2fe', fin: '#38bdf8' }, // Mantine Blue Wave
    { x: px + 6, body: '#facc15', stripe: '#ffffff', fin: '#78350f' }, // Pikachu Lightning
    { x: px + 11, body: '#fb7185', stripe: '#fef08a', fin: '#f43f5e' }, // Corsola Coral
  ];
  for (const b of boards) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(b.x, py + 14, 5, 15);
    ctx.fillRect(b.x + 1, py + 12, 3, 2);
    ctx.fillStyle = b.body;
    ctx.fillRect(b.x + 1, py + 14, 3, 14);
    ctx.fillRect(b.x + 2, py + 13, 1, 1);
    ctx.fillStyle = b.stripe;
    ctx.fillRect(b.x + 2, py + 15, 1, 10);
    ctx.fillStyle = b.fin;
    ctx.fillRect(b.x + 1, py + 19, 3, 2);
  }

  // Sunlit seaside window left/right + red-and-white life preserver buoy on right post
  ctx.fillStyle = '#075985';
  ctx.fillRect(px + 32, py + 16, 6, 5);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(px + 33, py + 17, 4, 3);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 41, py + 16, 6, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 42, py + 17, 4, 4);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(px + 42, py + 17, 2, 2);
  ctx.fillRect(px + 44, py + 19, 2, 2);

  // Pitched Turquoise-Trimmed Palm-Thatch Shingle Roof + Wave Crest Signboard
  ctx.fillStyle = '#075985';
  ctx.fillRect(px + 3, py + 8, 42, 6);
  ctx.fillRect(px + 7, py + 3, 34, 6);
  ctx.fillRect(px + 13, py - 1, 22, 5);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 4, py + 9, 40, 3);
  ctx.fillRect(px + 8, py + 4, 32, 4);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(px + 14, py, 20, 4);
  // Ocean-blue eaves trim
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(px + 3, py + 12, 42, 2);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 4, py + 12, 40, 1);

  // Wave Crest wooden signboard above doorway
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 15, py + 6, 18, 7);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(px + 16, py + 7, 16, 5);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(px + 17, py + 9, 14, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 19, py + 8, 4, 2);
  ctx.fillRect(px + 25, py + 8, 4, 2);
}

/** 3. Lakeside Sakura Tea Pavilion & Golden Wishing Bell (64, 56) — 48×32 footprint */
function drawSakuraTeaPavilion(ctx: CanvasRenderingContext2D, px: number, py: number): void {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.fillRect(px + 2, py + 26, 44, 6);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 3, py + 18, 42, 12);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 4, py + 19, 40, 10);
  ctx.fillStyle = '#65a30d';
  ctx.fillRect(px + 11, py + 20, 26, 7);
  ctx.fillStyle = '#a3e635';
  ctx.fillRect(px + 12, py + 21, 24, 5);
  ctx.fillStyle = '#365314';
  ctx.fillRect(px + 11, py + 20, 26, 1);
  ctx.fillRect(px + 11, py + 26, 26, 1);

  ctx.fillStyle = '#991b1b';
  ctx.fillRect(px + 3, py + 17, 13, 3);
  ctx.fillRect(px + 32, py + 17, 13, 3);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(px + 4, py + 17, 11, 1);
  ctx.fillRect(px + 33, py + 17, 11, 1);

  ctx.fillStyle = '#291509';
  ctx.fillRect(px + 18, py + 20, 12, 6);
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(px + 19, py + 21, 10, 4);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(px + 22, py + 21, 4, 3);
  ctx.fillStyle = '#dcfce7';
  ctx.fillRect(px + 20, py + 22, 1, 2);
  ctx.fillRect(px + 27, py + 22, 1, 2);

  for (const cx of [px + 6, px + 39]) {
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(cx, py + 4, 3, 18);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(cx + 1, py + 5, 1, 16);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(cx, py + 19, 3, 2);
  }

  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(px + 8, py + 6, 32, 2);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 23, py + 8, 2, 2);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 20, py + 10, 8, 6);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 21, py + 10, 6, 5);
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(px + 22, py + 11, 2, 3);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(px + 23, py + 16, 2, 3);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 1, py - 3, 46, 10);
  ctx.fillRect(px + 6, py - 6, 36, 4);
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 2, py - 2, 44, 8);
  ctx.fillStyle = '#475569';
  ctx.fillRect(px + 7, py - 5, 34, 4);
  ctx.fillStyle = '#64748b';
  for (let rx = 5; rx < 43; rx += 4) {
    ctx.fillRect(px + rx, py - 2, 1, 7);
  }
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 8, py - 6, 32, 2);
  ctx.fillRect(px + 1, py + 4, 3, 2);
  ctx.fillRect(px + 44, py + 4, 3, 2);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 22, py - 8, 4, 3);

  for (const bx of [px + 1, px + 41]) {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(bx + 1, py + 24, 4, 5);
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(bx, py + 19, 6, 6);
    ctx.fillStyle = '#fbcfe8';
    ctx.fillRect(bx + 1, py + 20, 3, 3);
  }
}

/** 4. Kurt's Apricorn Poké-Ball Workshop (42, 76) — 48×32 footprint */
function drawApricornWorkshop(ctx: CanvasRenderingContext2D, px: number, py: number): void {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
  ctx.fillRect(px + 2, py + 26, 44, 6);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px + 3, py + 21, 42, 10);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(px + 4, py + 22, 40, 8);

  ctx.fillStyle = '#3b1c0a';
  ctx.fillRect(px + 5, py + 6, 3, 18);
  ctx.fillRect(px + 40, py + 6, 3, 18);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 6, py + 7, 1, 16);
  ctx.fillRect(px + 41, py + 7, 1, 16);

  ctx.fillStyle = '#291509';
  ctx.fillRect(px + 8, py + 14, 32, 11);
  ctx.fillStyle = '#a16207';
  ctx.fillRect(px + 9, py + 15, 30, 4);
  ctx.fillStyle = '#ca8a04';
  ctx.fillRect(px + 10, py + 15, 28, 1);
  ctx.fillStyle = '#713f12';
  ctx.fillRect(px + 9, py + 19, 30, 5);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 19, py + 10, 10, 6);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(px + 20, py + 11, 3, 4);
  ctx.fillRect(px + 25, py + 11, 3, 4);
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(px + 23, py + 11, 2, 2);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(px + 23, py + 13, 2, 2);

  const balls = ['#ef4444', '#22c55e', '#64748b', '#3b82f6'];
  for (let i = 0; i < balls.length; i++) {
    const bx = px + 11 + i * 7;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(bx, py + 19, 4, 4);
    ctx.fillStyle = balls[i];
    ctx.fillRect(bx + 1, py + 19, 2, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx + 1, py + 21, 2, 1);
  }

  const crates = [
    { x: px + 2, y: py + 22, fruit: '#ef4444', hi: '#fca5a5' },
    { x: px + 39, y: py + 22, fruit: '#3b82f6', hi: '#93c5fd' },
    { x: px + 32, y: py + 10, fruit: '#eab308', hi: '#fef08a' },
  ];
  for (const c of crates) {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(c.x, c.y, 7, 7);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(c.x + 1, c.y + 1, 5, 5);
    ctx.fillStyle = c.fruit;
    ctx.fillRect(c.x + 1, c.y + 1, 2, 2);
    ctx.fillRect(c.x + 4, c.y + 1, 2, 2);
    ctx.fillRect(c.x + 2, c.y + 3, 3, 2);
    ctx.fillStyle = c.hi;
    ctx.fillRect(c.x + 2, c.y + 1, 1, 1);
    ctx.fillRect(c.x + 4, c.y + 3, 1, 1);
  }

  ctx.fillStyle = '#052e16';
  ctx.fillRect(px + 2, py - 4, 44, 11);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(px + 3, py - 3, 42, 9);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(px + 4, py - 3, 40, 3);
  ctx.fillStyle = '#14532d';
  ctx.fillRect(px + 3, py + 1, 42, 1);
  ctx.fillRect(px + 3, py + 4, 42, 1);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 21, py - 2, 6, 6);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(px + 22, py - 1, 4, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 22, py + 1, 4, 2);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px + 22, py + 1, 4, 1);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 23, py + 1, 2, 1);
}

/** 5. Meadow Poké-Balloon Launchpad & Picnic Base (35, 89) — 48×32 footprint */
function drawBalloonLaunchpadBase(ctx: CanvasRenderingContext2D, px: number, py: number): void {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
  ctx.fillRect(px + 30, py + 17, 16, 13);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? '#ef4444' : '#fffbeb';
      ctx.fillRect(px + 30 + col * 3, py + 16 + row * 3, 3, 3);
    }
  }
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 34, py + 18, 7, 6);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 35, py + 19, 5, 4);
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(px + 36, py + 19, 3, 1);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.fillRect(px + 3, py + 25, 26, 6);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 3, py + 12, 26, 17);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 4, py + 13, 24, 15);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 5, py + 14, 22, 13);
  ctx.fillStyle = '#92400e';
  for (let dy = 17; dy < 27; dy += 3) {
    ctx.fillRect(px + 5, py + dy, 22, 1);
  }
  ctx.fillStyle = 'rgba(255, 251, 235, 0.72)';
  ctx.fillRect(px + 15, py + 15, 2, 11);
  ctx.fillRect(px + 8, py + 20, 16, 2);

  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 5, py + 14, 2, 2);
  ctx.fillRect(px + 25, py + 14, 2, 2);
  ctx.fillRect(px + 5, py + 25, 2, 2);
  ctx.fillRect(px + 25, py + 25, 2, 2);

  ctx.fillStyle = '#291509';
  ctx.fillRect(px + 10, py + 14, 12, 10);
  ctx.fillStyle = '#a16207';
  ctx.fillRect(px + 11, py + 15, 10, 8);
  ctx.fillStyle = '#ca8a04';
  ctx.fillRect(px + 11, py + 15, 10, 2);
  ctx.fillStyle = '#713f12';
  ctx.fillRect(px + 13, py + 18, 2, 4);
  ctx.fillRect(px + 17, py + 18, 2, 4);
  ctx.fillStyle = '#e7d5b6';
  ctx.fillRect(px + 9, py + 19, 2, 3);
  ctx.fillRect(px + 21, py + 19, 2, 3);
}

/** 6. Twinleaf Crossroads Harvest Cart & 4-Way Wooden Signpost (63, 80) — 48×32 footprint */
function drawTwinleafHarvestCart(ctx: CanvasRenderingContext2D, px: number, py: number): void {
  // Subtle rounded cobblestone & clover apron breaking up the open tan dirt crossroads
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.fillRect(px + 3, py + 25, 42, 6);
  ctx.fillStyle = '#84cc16';
  ctx.fillRect(px + 2, py + 22, 8, 7);
  ctx.fillRect(px + 37, py + 23, 9, 6);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 4, py + 24, 2, 2);
  ctx.fillRect(px + 41, py + 25, 2, 2);
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(px + 7, py + 26, 2, 2);

  // Wooden cart towing shafts pointing west
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 2, py + 18, 8, 2);
  ctx.fillRect(px + 2, py + 22, 8, 2);

  // Heavy wooden farm cart bed brimming with golden hay, ripe pumpkins & fresh berries (left/center)
  ctx.fillStyle = '#291509';
  ctx.fillRect(px + 8, py + 10, 26, 16);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 9, py + 14, 24, 11);
  // Side wooden slat lines
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 9, py + 18, 24, 1);
  ctx.fillRect(px + 9, py + 22, 24, 1);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 13, py + 14, 2, 11);
  ctx.fillRect(px + 21, py + 14, 2, 11);
  ctx.fillRect(px + 28, py + 14, 2, 11);

  // Golden hay mound overflowing top of cart
  ctx.fillStyle = '#ca8a04';
  ctx.fillRect(px + 9, py + 8, 24, 7);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 10, py + 7, 22, 5);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 12, py + 7, 16, 2);

  // Ripe Twinleaf Pumpkins + Sitrus & Oran Berries nestled on the hay!
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(px + 11, py + 8, 6, 5);
  ctx.fillStyle = '#fb923c';
  ctx.fillRect(px + 12, py + 9, 4, 3);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(px + 13, py + 7, 2, 1);

  // Oran (blue) & Tamato (red) Berry basket on right half of cart
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 20, py + 9, 11, 5);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 21, py + 8, 3, 3);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(px + 25, py + 8, 3, 3);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 28, py + 9, 2, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 22, py + 8, 1, 1);
  ctx.fillRect(px + 26, py + 8, 1, 1);

  // Two spoked iron-rimmed wagon wheels
  for (const wx of [px + 11, px + 26]) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(wx, py + 21, 7, 7);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(wx + 1, py + 22, 5, 5);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(wx + 3, py + 24, 1, 1);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(wx + 3, py + 22, 1, 2);
    ctx.fillRect(wx + 3, py + 25, 1, 2);
  }

  // Rustic 4-Way Twinleaf Village Crossroads Signpost + Hanging Lantern (right side)
  ctx.fillStyle = '#291509';
  ctx.fillRect(px + 38, py + 2, 4, 25);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 39, py + 3, 2, 23);
  // Top directional board pointing East (Ranch / Home)
  ctx.fillStyle = '#291509';
  ctx.fillRect(px + 37, py + 3, 10, 5);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 38, py + 4, 8, 3);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(px + 39, py + 5, 5, 1);
  // Lower directional board pointing West (Conservatory / Crater)
  ctx.fillStyle = '#291509';
  ctx.fillRect(px + 32, py + 9, 10, 5);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 33, py + 10, 8, 3);
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(px + 34, py + 11, 5, 1);
  // Warm iron hook & hanging brass farm lantern on signpost
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 42, py + 10, 3, 1);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(px + 43, py + 11, 3, 4);
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(px + 44, py + 12, 1, 2);
}

/** 7. Viridian Ranger Campfire Split-Log Bench, Gear Crate & Copper Camp Kettle (35, 77) — 32×32 footprint */
function drawRangerCampLounge(ctx: CanvasRenderingContext2D, px: number, py: number): void {
  // Soft terrace shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.fillRect(px + 2, py + 24, 28, 6);

  // Split-cedar campfire log bench along south edge facing the campfire
  ctx.fillStyle = '#291509';
  ctx.fillRect(px + 2, py + 16, 26, 9);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(px + 3, py + 17, 24, 7);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 4, py + 17, 22, 3);
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(px + 5, py + 18, 19, 1);
  // Log end grain circles
  ctx.fillStyle = '#fcd34d';
  ctx.fillRect(px + 3, py + 19, 2, 3);
  ctx.fillRect(px + 25, py + 19, 2, 3);

  // Stacked spare firewood pile tucked behind bench (top-left)
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 2, py + 6, 12, 8);
  for (const [lx, ly] of [[3, 7], [7, 7], [10, 7], [5, 10], [9, 10]]) {
    ctx.fillStyle = '#92400e';
    ctx.fillRect(px + lx, py + ly, 3, 3);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(px + lx + 1, py + ly + 1, 1, 1);
  }

  // Heavy Ranger Timber Supply Crate with Copper Camp Kettle & Rolled Emerald Bedroll (top-right)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 15, py + 4, 15, 12);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 16, py + 5, 13, 10);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 17, py + 6, 11, 8);
  // Diagonal crate brace
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 17, py + 9, 11, 1);

  // Gleaming copper camp kettle resting atop crate
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 17, py + 2, 6, 5);
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(px + 18, py + 3, 4, 3);
  ctx.fillStyle = '#fed7aa';
  ctx.fillRect(px + 19, py + 3, 2, 1);

  // Rolled emerald Ranger sleeping mat & crimson field pack leaning against crate
  ctx.fillStyle = '#064e3b';
  ctx.fillRect(px + 24, py + 2, 5, 5);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(px + 25, py + 3, 3, 3);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(px + 24, py + 11, 5, 5);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 25, py + 12, 3, 1);
}

/** 8. Starlight Brass Observatory Telescope & Star-Chart Deck (26, 52) — 32×32 footprint */
function drawStarlightTelescopeDeck(ctx: CanvasRenderingContext2D, px: number, py: number): void {
  // Soft shadow & octagonal cedar observation deck inlaid with sapphire star tile
  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.fillRect(px + 2, py + 24, 28, 7);
  ctx.fillStyle = '#3b1c0a';
  ctx.fillRect(px + 2, py + 13, 28, 16);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(px + 3, py + 14, 26, 14);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(px + 4, py + 15, 24, 12);
  // Inlaid midnight-indigo celestial compass mosaic
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(px + 8, py + 17, 16, 8);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px + 15, py + 18, 2, 6);
  ctx.fillRect(px + 11, py + 20, 10, 2);

  // Brass railing posts on west bluff edge
  for (const ry of [py + 14, py + 24]) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 3, ry, 3, 4);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(px + 4, ry, 1, 2);
  }

  // Polished Brass Refractor Telescope mounted on mahogany tripod (left-center)
  ctx.fillStyle = '#451a03';
  ctx.fillRect(px + 10, py + 12, 2, 9);
  ctx.fillRect(px + 14, py + 12, 2, 9);
  ctx.fillRect(px + 12, py + 13, 2, 7);
  // Tilted brass optical tube aimed northwest toward Turquoise Bay & stars
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 5, py + 2, 13, 6);
  ctx.fillRect(px + 3, py + 1, 5, 5);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(px + 6, py + 3, 11, 4);
  ctx.fillRect(px + 4, py + 2, 4, 3);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(px + 7, py + 3, 9, 1);
  // Glowing sapphire objective lens
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(px + 4, py + 2, 2, 3);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(px + 4, py + 2, 1, 1);

  // Illuminated Star-Chart Lectern beside telescope (right side)
  ctx.fillStyle = '#291509';
  ctx.fillRect(px + 20, py + 10, 9, 11);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + 23, py + 15, 3, 6);
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(px + 21, py + 11, 7, 5);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(px + 22, py + 12, 1, 1);
  ctx.fillRect(px + 25, py + 13, 1, 1);
  ctx.fillRect(px + 24, py + 14, 1, 1);
  ctx.fillRect(px + 26, py + 12, 1, 1);
}

// ==========================================
// 60FPS LIVING ANIMATIONS (Viewport-Culled)
// ==========================================
export function renderTownPocketLandmarksFx(
  ctx: CanvasRenderingContext2D,
  tick: number,
  minPx: number,
  maxPx: number,
  minPy: number,
  maxPy: number
): void {
  const inView = (cx: number, cy: number, pad = 72) =>
    cx + pad >= minPx && cx - pad <= maxPx && cy + pad >= minPy && cy - pad <= maxPy;

  // 1. Starlight Yatai Stall (38, 61): Rising grill steam + warm glowing chochin lantern halos
  {
    const px = 38 * TILE_SIZE;
    const py = 61 * TILE_SIZE;
    if (inView(px + 24, py + 16)) {
      const lanternPulse = 0.24 + Math.sin(tick * 0.08) * 0.08;
      for (const lx of [px + 4, px + 44]) {
        ctx.fillStyle = `rgba(251, 191, 36, ${lanternPulse.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(lx, py + 8, 7.5 + Math.sin(tick * 0.08) * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 3; i++) {
        const phase = (tick * 0.028 + i * 0.33) % 1;
        const sx = px + 13 + i * 3 + Math.sin(tick * 0.07 + i * 2) * 1.6;
        const sy = py + 10 - phase * 14;
        const alpha = (1 - phase) * 0.52;
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(sx), Math.round(sy), 2.5, 2.5);
      }
    }
  }

  // 2. Alolan Surf Hut (18, 13): Fluttering ocean-wave pennant on roof + sunny sea-spray glint
  {
    const px = 18 * TILE_SIZE;
    const py = 13 * TILE_SIZE;
    if (inView(px + 24, py + 16)) {
      const wave = Math.sin(tick * 0.14) * 1.6;
      const poleX = px + 41;
      const poleTopY = py - 12;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(poleX, poleTopY, 1.5, 9);
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.moveTo(poleX + 1.5, poleTopY);
      ctx.lineTo(poleX + 10, poleTopY + 2 + wave);
      ctx.lineTo(poleX + 1.5, poleTopY + 5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(poleX + 3, poleTopY + 2, 2, 1.5);

      if (Math.sin(tick * 0.1) > 0.45) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.fillRect(px + 11, py + 11, 2, 2);
        ctx.fillRect(px + 25, py + 13, 1.5, 1.5);
      }
    }
  }

  // 3. Lakeside Sakura Tea Pavilion (64, 56): Drifting sakura petals + golden bell chime shimmer + matcha steam
  {
    const px = 64 * TILE_SIZE;
    const py = 56 * TILE_SIZE;
    if (inView(px + 24, py + 16)) {
      const chime = 0.2 + Math.sin(tick * 0.07) * 0.12;
      ctx.fillStyle = `rgba(250, 204, 21, ${chime.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px + 24, py + 13, 6.5, 0, Math.PI * 2);
      ctx.fill();

      const mPhase = (tick * 0.025) % 1;
      ctx.fillStyle = `rgba(220, 252, 231, ${((1 - mPhase) * 0.55).toFixed(2)})`;
      ctx.fillRect(Math.round(px + 23 + Math.sin(tick * 0.08) * 1.2), Math.round(py + 20 - mPhase * 8), 2, 2);

      for (let i = 0; i < 4; i++) {
        const p = (tick * 0.014 + i * 0.25) % 1;
        const bx = px + 4 + ((i * 13 + p * 36) % 42);
        const by = py - 2 + p * 32 + Math.sin(tick * 0.09 + i * 1.7) * 2;
        ctx.fillStyle = i % 2 === 0 ? '#f9a8d4' : '#fbcfe8';
        ctx.fillRect(Math.round(bx), Math.round(by), 2, 1.5);
      }
    }
  }

  // 4. Kurt's Apricorn Workshop (42, 76): Spinning lathe shimmer & golden crafting sparks
  {
    const px = 42 * TILE_SIZE;
    const py = 76 * TILE_SIZE;
    if (inView(px + 24, py + 16)) {
      const sparkCycle = (tick * 0.09) % 1;
      for (let s = 0; s < 3; s++) {
        const t = (sparkCycle + s * 0.33) % 1;
        const angle = -Math.PI * 0.78 + s * 0.55;
        const sx = px + 24 + Math.cos(angle) * t * 9;
        const sy = py + 12 + Math.sin(angle) * t * 7 + t * t * 5;
        const alpha = (1 - t) * 0.9;
        ctx.fillStyle = s === 1 ? `rgba(254, 240, 138, ${alpha.toFixed(2)})` : `rgba(251, 146, 60, ${alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(sx), Math.round(sy), 1.8, 1.8);
      }
    }
  }

  // 5. Meadow Poké-Balloon Launchpad (35, 89): 60fps Gently Bobbing Poké Ball Hot-Air Balloon + Burner Flame!
  {
    const px = 35 * TILE_SIZE;
    const py = 89 * TILE_SIZE;
    if (inView(px + 18, py - 4, 80)) {
      const bobY = Math.sin(tick * 0.055) * 2.6;
      const swayX = Math.cos(tick * 0.032) * 1.1;
      const cx = px + 16 + swayX;
      const cy = py - 11 + bobY;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
      ctx.beginPath();
      ctx.ellipse(px + 16, py + 23, 10 - bobY * 0.3, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy + 12);
      ctx.lineTo(px + 11, py + 15);
      ctx.moveTo(cx + 5, cy + 12);
      ctx.lineTo(px + 21, py + 15);
      ctx.moveTo(cx - 2, cy + 13);
      ctx.lineTo(px + 14, py + 15);
      ctx.moveTo(cx + 2, cy + 13);
      ctx.lineTo(px + 18, py + 15);
      ctx.stroke();

      const flameH = 4 + Math.sin(tick * 0.35) * 1.8;
      ctx.fillStyle = 'rgba(251, 146, 60, 0.45)';
      ctx.beginPath();
      ctx.arc(cx, cy + 13, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.fillRect(Math.round(cx - 2), Math.round(cy + 14 - flameH), 4, Math.round(flameH));
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(Math.round(cx - 1), Math.round(cy + 14 - flameH * 0.7), 2, Math.round(flameH * 0.7));

      const r = 13.5;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(cx, cy, r + 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(Math.round(cx - 6), Math.round(cy + 9), 12, 4);

      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fca5a5';
      ctx.beginPath();
      ctx.arc(cx - 4.5, cy - 5.5, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(Math.round(cx - 5), Math.round(cy + 9), 10, 3);

      ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 0.48, r, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(Math.round(cx - r), Math.round(cy - 1.5), Math.round(r * 2), 3.2);
      ctx.beginPath();
      ctx.arc(cx, cy, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(cx, cy, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(Math.round(cx - 1), Math.round(cy - 1), 2, 2);
    }
  }

  // 6. Twinleaf Crossroads Harvest Cart (63, 80): Warm swinging lantern glow + fluttering harvest butterflies
  {
    const px = 63 * TILE_SIZE;
    const py = 80 * TILE_SIZE;
    if (inView(px + 24, py + 16)) {
      const glow = 0.24 + Math.sin(tick * 0.085) * 0.1;
      ctx.fillStyle = `rgba(251, 191, 36, ${glow.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px + 44.5, py + 13, 6.8, 0, Math.PI * 2);
      ctx.fill();

      // Two autumn butterflies dancing over the pumpkin & berry basket
      for (let i = 0; i < 2; i++) {
        const ang = tick * 0.05 + i * Math.PI;
        const bx = px + 21 + Math.cos(ang) * 10;
        const by = py + 5 + Math.sin(ang * 1.8) * 3.5;
        const flap = Math.sin(tick * 0.34 + i * 2) > 0;
        ctx.fillStyle = i === 0 ? '#fde047' : '#fb923c';
        if (flap) {
          ctx.fillRect(Math.round(bx - 2), Math.round(by), 2, 2);
          ctx.fillRect(Math.round(bx + 1), Math.round(by), 2, 2);
        } else {
          ctx.fillRect(Math.round(bx), Math.round(by - 1), 1.5, 2.5);
        }
      }
    }
  }

  // 7. Authentic Twinleaf Courtyard Wishing Well (85, 84): Sparkling water glints + orbiting lucky fireflies
  {
    const px = 85 * TILE_SIZE;
    const py = 84 * TILE_SIZE;
    if (inView(px + 16, py + 16)) {
      if (Math.sin(tick * 0.12) > -0.1) {
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(px + 12 + Math.round(Math.sin(tick * 0.05) * 3), py + 15, 3, 1.5);
      }
      for (let i = 0; i < 2; i++) {
        const ang = tick * 0.042 + i * Math.PI;
        const fx = px + 16 + Math.cos(ang) * 12;
        const fy = py + 11 + Math.sin(ang * 1.5) * 6;
        const glow = 0.45 + Math.sin(tick * 0.16 + i * 2) * 0.35;
        ctx.fillStyle = `rgba(253, 224, 71, ${glow.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fefce8';
        ctx.fillRect(Math.round(fx - 0.5), Math.round(fy - 0.5), 1.5, 1.5);
      }
    }
  }

  // 8. Solaceon Pokémon Day Care Ranch Living Paddock (68..79, 79..84):
  //    3 Animated 60fps Baby/Ranch Pokémon (Togepi, Pichu, Mareep) + Hearth Chimney Smoke + Trough Ripples!
  {
    const ranchCx = 73.5 * TILE_SIZE;
    const ranchCy = 81.5 * TILE_SIZE;
    if (inView(ranchCx, ranchCy, 112)) {
      // A. Cozy hearth chimney smoke rising from Day Care Cottage roof (74.3, 78.6)
      for (let s = 0; s < 3; s++) {
        const phase = (tick * 0.018 + s * 0.33) % 1;
        const sx = 74 * TILE_SIZE + 5 + Math.sin(tick * 0.05 + s * 2) * 2.5 + phase * 3;
        const sy = 79 * TILE_SIZE - 5 - phase * 16;
        const alpha = (1 - phase) * 0.42;
        ctx.fillStyle = `rgba(241, 245, 249, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2 + phase * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // B. Drinking trough gentle shimmer at (69.5, 83.4)
      if (Math.sin(tick * 0.11) > 0.1) {
        ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
        ctx.fillRect(69 * TILE_SIZE + 5 + Math.round(Math.sin(tick * 0.06) * 2), 83 * TILE_SIZE + 7, 3, 1.5);
      }

      // C. Happy hopping TOGEPI near the Mystery Egg nest on the west pasture (70.7, 82.1)
      {
        const hop = Math.abs(Math.sin(tick * 0.11)) * 3.2;
        const tx = 70.7 * TILE_SIZE + Math.sin(tick * 0.025) * 4;
        const ty = 82.1 * TILE_SIZE - hop;
        // Ground shadow
        ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
        ctx.beginPath();
        ctx.ellipse(tx, 82.1 * TILE_SIZE + 3, 4 - hop * 0.25, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
        // Cream spiky head + eggshell body with red/blue triangles
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(Math.round(tx - 3), Math.round(ty - 4), 6, 7);
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(Math.round(tx - 2), Math.round(ty - 3), 4, 3);
        ctx.fillRect(Math.round(tx - 3), Math.round(ty - 4), 2, 1);
        ctx.fillRect(Math.round(tx + 1), Math.round(ty - 4), 2, 1);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(tx - 2), Math.round(ty), 4, 3);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(Math.round(tx - 2), Math.round(ty + 1), 1.5, 1.5);
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(Math.round(tx + 1), Math.round(ty + 1), 1.5, 1.5);
      }

      // D. Playful scampering PICHU darting in a cheerful loop on the northeast pasture (76.2, 81.3)
      {
        const loop = tick * 0.045;
        const px0 = 76.2 * TILE_SIZE + Math.cos(loop) * 7;
        const py0 = 81.4 * TILE_SIZE + Math.sin(loop * 2) * 3.5;
        const bounce = Math.abs(Math.sin(tick * 0.18)) * 2;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
        ctx.beginPath();
        ctx.ellipse(px0, py0 + 3, 3.8, 1.6, 0, 0, Math.PI * 2);
        ctx.fill();
        // Dark-tipped diamond ears + pale yellow body + rosy cheeks
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(Math.round(px0 - 4), Math.round(py0 - 6 - bounce), 2, 3);
        ctx.fillRect(Math.round(px0 + 2), Math.round(py0 - 6 - bounce), 2, 3);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(Math.round(px0 - 3), Math.round(py0 - 3 - bounce), 6, 6);
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(Math.round(px0 - 3), Math.round(py0 - 1 - bounce), 1.5, 1.5);
        ctx.fillRect(Math.round(px0 + 1.5), Math.round(py0 - 1 - bounce), 1.5, 1.5);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(Math.round(px0 - 1.5), Math.round(py0 - 2 - bounce), 1, 1);
        ctx.fillRect(Math.round(px0 + 0.5), Math.round(py0 - 2 - bounce), 1, 1);
        // Occasional playful electric cheek sparkle
        if (Math.sin(tick * 0.25) > 0.78) {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(Math.round(px0 + 4), Math.round(py0 - 2 - bounce), 2, 1.5);
        }
      }

      // E. Fluffy grazing MAREEP with glowing golden tail orb on southeast pasture (75.6, 82.8 — clear of 77,83 Poké Ball!)
      {
        const sway = Math.sin(tick * 0.03) * 4.5;
        const mx = 75.6 * TILE_SIZE + sway;
        const my = 82.8 * TILE_SIZE;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
        ctx.beginPath();
        ctx.ellipse(mx, my + 3.5, 5.5, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
        // Blue-navy face & legs
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(Math.round(mx - 4), Math.round(my - 1), 3, 4);
        ctx.fillRect(Math.round(mx - 3), Math.round(my + 2), 1.5, 2);
        ctx.fillRect(Math.round(mx + 2), Math.round(my + 2), 1.5, 2);
        // Fluffy cream wool body
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.arc(mx + 0.5, my - 0.5, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(Math.round(mx - 2), Math.round(my - 4), 4, 2);
        // Glowing golden-orange tail orb pulsing softly!
        const orbGlow = 0.55 + Math.sin(tick * 0.12) * 0.35;
        ctx.fillStyle = `rgba(251, 146, 60, ${orbGlow.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(mx + 5.5, my - 1, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(Math.round(mx + 4.5), Math.round(my - 2), 2, 2);
      }
    }
  }

  // 9. Lakeside Matcha Tea Gazebo (69, 73): Rising warm tea steam & lantern glow over Mirror Lake
  {
    const px = 69 * TILE_SIZE;
    const py = 73 * TILE_SIZE;
    if (inView(px + 24, py + 16)) {
      const mPhase = (tick * 0.024) % 1;
      ctx.fillStyle = `rgba(220, 252, 231, ${((1 - mPhase) * 0.52).toFixed(2)})`;
      ctx.fillRect(Math.round(px + 23 + Math.sin(tick * 0.08) * 1.4), Math.round(py + 21 - mPhase * 9), 2, 2);
      const glow = 0.18 + Math.sin(tick * 0.07) * 0.08;
      ctx.fillStyle = `rgba(251, 191, 36, ${glow.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px + 24, py + 11, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 10. Twinleaf Homestead Sunflower & Pumpkin Garden (90, 84): Sunlit pollen glints & golden garden butterfly
  {
    const px = 90 * TILE_SIZE;
    const py = 84 * TILE_SIZE;
    if (inView(px + 24, py + 16)) {
      const ang = tick * 0.048;
      const bx = px + 24 + Math.cos(ang) * 12;
      const by = py + 11 + Math.sin(ang * 1.7) * 5;
      const flap = Math.sin(tick * 0.36) > -0.1;
      ctx.fillStyle = '#facc15';
      if (flap) {
        ctx.fillRect(Math.round(bx - 2), Math.round(by), 2, 2.5);
        ctx.fillRect(Math.round(bx + 1), Math.round(by), 2, 2.5);
      } else {
        ctx.fillRect(Math.round(bx), Math.round(by), 1.5, 2.5);
      }
      if (Math.sin(tick * 0.13) > 0.55) {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.85)';
        ctx.fillRect(px + 10, py + 7, 2, 2);
        ctx.fillRect(px + 34, py + 9, 2, 2);
      }
    }
  }

  // 11. Pokéathlon Living Sports Arena (25..34, 81..87):
  //     Scorbunny lapping the red clay track + Pikachu & Eevee passing a Poké-Soccer Ball + fluttering pennants!
  {
    const cx = 30.0 * TILE_SIZE;
    const cy = 85.0 * TILE_SIZE;
    if (inView(cx, cy, 120)) {
      // A. Fluttering championship pennant flags above Archery Targets (28, 81) & Aprijuice Stand (32, 81)
      const wave = Math.sin(tick * 0.14) * 1.5;
      for (const [fx, col] of [
        [28 * TILE_SIZE + 2, '#ef4444'],
        [30 * TILE_SIZE - 2, '#3b82f6'],
        [32 * TILE_SIZE + 2, '#facc15'],
        [34 * TILE_SIZE - 2, '#22c55e'],
      ] as const) {
        const fy = 81 * TILE_SIZE - 5;
        ctx.fillStyle = '#475569';
        ctx.fillRect(fx, fy, 1.5, 8);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(fx + 1.5, fy);
        ctx.lineTo(fx + 8.5, fy + 2 + wave);
        ctx.lineTo(fx + 1.5, fy + 4.5);
        ctx.closePath();
        ctx.fill();
      }

      // B. Energetic SCORBUNNY sprinting laps around the oval red-clay track!
      {
        const ang = tick * 0.042;
        const sx = cx + Math.cos(ang) * 62;
        const sy = cy + Math.sin(ang) * 32;
        const stride = Math.abs(Math.sin(tick * 0.28)) * 2.4;
        // Trail puff of fiery clay dust behind runner
        const dustX = cx + Math.cos(ang - 0.12) * 62;
        const dustY = cy + Math.sin(ang - 0.12) * 32;
        ctx.fillStyle = 'rgba(251, 146, 60, 0.55)';
        ctx.beginPath();
        ctx.arc(dustX, dustY + 2, 2.4, 0, Math.PI * 2);
        ctx.fill();
        // Ground shadow
        ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 3.5, 4, 1.6, 0, 0, Math.PI * 2);
        ctx.fill();
        // Tall rabbit ears + white body + orange ear tips & feet
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(sx - 2), Math.round(sy - 7 - stride), 1.5, 4);
        ctx.fillRect(Math.round(sx + 1), Math.round(sy - 7 - stride), 1.5, 4);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(Math.round(sx - 2), Math.round(sy - 7 - stride), 1.5, 1.5);
        ctx.fillRect(Math.round(sx + 1), Math.round(sy - 7 - stride), 1.5, 1.5);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(Math.round(sx - 2.5), Math.round(sy - 3 - stride), 5, 5);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(Math.round(sx - 2.5), Math.round(sy + 1 - stride * 0.4), 2, 1.8);
        ctx.fillRect(Math.round(sx + 0.5), Math.round(sy + 1 - stride * 0.4), 2, 1.8);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(Math.round(sx - 1), Math.round(sy - 2 - stride), 2, 1);
      }

      // C. PIKACHU (left infield 27.6, 84.8) & EEVEE (right infield 32.4, 84.8) passing a bouncing Poké-Soccer Ball!
      const p1x = 27.6 * TILE_SIZE;
      const p2x = 32.4 * TILE_SIZE;
      const py0 = 84.9 * TILE_SIZE;
      const pHop = Math.abs(Math.sin(tick * 0.14)) * 2.2;
      const eHop = Math.abs(Math.sin(tick * 0.14 + Math.PI)) * 2.2;

      // Pikachu
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath();
      ctx.ellipse(p1x, py0 + 3, 4, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(Math.round(p1x - 3), Math.round(py0 - 6 - pHop), 1.5, 2);
      ctx.fillRect(Math.round(p1x + 1.5), Math.round(py0 - 6 - pHop), 1.5, 2);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(Math.round(p1x - 3), Math.round(py0 - 4 - pHop), 6, 6);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(Math.round(p1x + 1.5), Math.round(py0 - 1 - pHop), 1.5, 1.5);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(Math.round(p1x + 0.5), Math.round(py0 - 3 - pHop), 1, 1);

      // Eevee
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath();
      ctx.ellipse(p2x, py0 + 3, 4.2, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#92400e';
      ctx.fillRect(Math.round(p2x - 3), Math.round(py0 - 6 - eHop), 1.5, 3);
      ctx.fillRect(Math.round(p2x + 1.5), Math.round(py0 - 6 - eHop), 1.5, 3);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(Math.round(p2x - 3), Math.round(py0 - 3 - eHop), 6, 5);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(Math.round(p2x - 2.5), Math.round(py0 - 1 - eHop), 5, 2.5);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(Math.round(p2x - 1.5), Math.round(py0 - 2.5 - eHop), 1, 1);

      // Bouncing Poké-Soccer Ball arc passing between Pikachu and Eevee!
      const passT = (Math.sin(tick * 0.07) + 1) * 0.5; // 0..1..0
      const ballX = p1x + 5 + passT * (p2x - p1x - 10);
      const ballArc = Math.sin(passT * Math.PI) * 10;
      const ballY = py0 - 1 - ballArc;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
      ctx.beginPath();
      ctx.ellipse(ballX, py0 + 2.5, 2.8 - ballArc * 0.1, 1.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ballX, ballY, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(ballX, ballY, 2.1, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ballX, ballY, 2.1, 0, Math.PI);
      ctx.fill();
    }
  }

  // 12. Viridian Ranger Campfire Sparks & Copper Kettle Steam (32..36, 77)
  {
    const fx = 32.5 * TILE_SIZE;
    const fy = 77.5 * TILE_SIZE;
    if (inView(fx + 24, fy)) {
      // Warm campfire ember sparks drifting skyward
      for (let i = 0; i < 3; i++) {
        const t = (tick * 0.032 + i * 0.33) % 1;
        const ex = fx + Math.sin(tick * 0.09 + i * 2.1) * 4;
        const ey = fy - 2 - t * 18;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${((1 - t) * 0.9).toFixed(2)})`
          : `rgba(251, 146, 60, ${((1 - t) * 0.85).toFixed(2)})`;
        ctx.fillRect(Math.round(ex), Math.round(ey), 1.8, 1.8);
      }
      // Copper camp kettle steam wisps above crate at (35, 77)
      const kPhase = (tick * 0.026) % 1;
      ctx.fillStyle = `rgba(255, 255, 255, ${((1 - kPhase) * 0.55).toFixed(2)})`;
      ctx.fillRect(
        Math.round(35 * TILE_SIZE + 20 + Math.sin(tick * 0.08) * 1.4),
        Math.round(77 * TILE_SIZE + 1 - kPhase * 10),
        2,
        2
      );
    }
  }

  // 13. Neon Game Corner Twin Gachapon (21, 92) & Prize Booth (31, 91) Marquee Sparkles
  {
    const cx = 26 * TILE_SIZE;
    const cy = 92 * TILE_SIZE;
    if (inView(cx, cy, 112)) {
      const neonColors = ['#f43f5e', '#38bdf8', '#facc15', '#c084fc'];
      const phase = Math.floor(tick / 10);
      // Gachapon globe sparkle
      ctx.fillStyle = neonColors[phase % 4];
      ctx.fillRect(21 * TILE_SIZE + 4, 92 * TILE_SIZE + 4, 2.5, 2.5);
      ctx.fillStyle = neonColors[(phase + 2) % 4];
      ctx.fillRect(21 * TILE_SIZE + 10, 92 * TILE_SIZE + 14, 2.5, 2.5);
      // Prize Booth top neon chase bulbs
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = neonColors[(phase + i) % 4];
        ctx.fillRect(31 * TILE_SIZE + 4 + i * 7, 91 * TILE_SIZE + 3, 2, 2);
      }
    }
  }

  // 14. Newmoon Crescent Sanctuary Shrine (12, 71): Orbiting Indigo-Gold Dream Wisps
  {
    const cx = 12.5 * TILE_SIZE;
    const cy = 71.3 * TILE_SIZE;
    if (inView(cx, cy, 64)) {
      const pulse = 0.22 + Math.sin(tick * 0.06) * 0.1;
      ctx.fillStyle = `rgba(192, 132, 252, ${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 2; i++) {
        const ang = tick * 0.045 + i * Math.PI;
        const wx = cx + Math.cos(ang) * 12;
        const wy = cy + Math.sin(ang * 1.4) * 7;
        ctx.fillStyle = i === 0 ? '#fde047' : '#e879f9';
        ctx.fillRect(Math.round(wx - 1), Math.round(wy - 1), 2, 2);
      }
    }
  }

  // 15. Ember Ridge Lavaridge Geothermal Hot Springs (13..16, 87..88): Soothing Rising Mineral Bubbles!
  {
    const cx = 15 * TILE_SIZE;
    const cy = 88 * TILE_SIZE;
    if (inView(cx, cy, 64)) {
      for (let b = 0; b < 4; b++) {
        const life = (tick * 0.025 + b * 0.25) % 1;
        const bx = 13.5 * TILE_SIZE + b * 11 + Math.sin(tick * 0.07 + b) * 2;
        const by = 88.2 * TILE_SIZE - life * 8;
        ctx.strokeStyle = `rgba(224, 242, 254, ${((1 - life) * 0.8).toFixed(2)})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(bx, by, 1.5 + life * 2.4, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  // 16. Starlight Brass Observatory Telescope (26, 52): Twinkling Lens Flare & Orbiting Star-Chart Motes
  {
    const px = 26 * TILE_SIZE;
    const py = 52 * TILE_SIZE;
    if (inView(px + 16, py + 16)) {
      if (Math.sin(tick * 0.14) > 0.35) {
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(px + 3, py + 2, 4, 1);
        ctx.fillRect(px + 4.5, py + 0.5, 1, 4);
      }
      for (let i = 0; i < 2; i++) {
        const ang = tick * 0.045 + i * Math.PI;
        const sx = px + 16 + Math.cos(ang) * 11;
        const sy = py + 10 + Math.sin(ang * 1.3) * 6;
        const alpha = 0.45 + Math.sin(tick * 0.12 + i * 2) * 0.35;
        ctx.fillStyle = i === 0 ? `rgba(253, 224, 71, ${alpha.toFixed(2)})` : `rgba(125, 211, 252, ${alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
      }
    }
  }

  // 17. Sapphire Cliff Grotto Cave (25, 54): Blinking Glowing Sapphire Eyes & Cool Cavern Mist
  {
    const px = 25 * TILE_SIZE;
    const py = 54 * TILE_SIZE;
    if (inView(px + 24, py + 16)) {
      // Mysterious blinking sapphire gemstone/Sableye eyes deep inside cave arch
      const blink = Math.sin(tick * 0.055) > -0.72;
      if (blink) {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(px + 20, py + 15, 2, 2);
        ctx.fillRect(px + 25, py + 15, 2, 2);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(px + 20.5, py + 15.5, 1, 1);
        ctx.fillRect(px + 25.5, py + 15.5, 1, 1);
      }
      // Subtle cool cyan mist drifting out of cave mouth
      for (let m = 0; m < 2; m++) {
        const t = (tick * 0.02 + m * 0.5) % 1;
        const mx = px + 18 + m * 9 + Math.sin(tick * 0.06 + m) * 2;
        const my = py + 24 - t * 6;
        ctx.fillStyle = `rgba(186, 230, 253, ${((1 - t) * 0.32).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 3 + t * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 18. Fountain Plaza Playful Marill & Azurill Splashing Along the Golden Rim (30..33, 52..55)
  {
    const fCx = 32 * TILE_SIZE;
    const fCy = 54 * TILE_SIZE;
    if (inView(fCx, fCy, 80)) {
      // Marill hopping merrily on SW rim (30.1, 55.6)
      const mHop = Math.abs(Math.sin(tick * 0.13)) * 2.6;
      const mx = 30.1 * TILE_SIZE + Math.sin(tick * 0.025) * 3;
      const my = 55.6 * TILE_SIZE - mHop;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
      ctx.beginPath();
      ctx.ellipse(mx, 55.6 * TILE_SIZE + 3, 4, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(mx, my, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f43f5e'; // inner round ears
      ctx.fillRect(Math.round(mx - 4), Math.round(my - 4), 2, 2);
      ctx.fillRect(Math.round(mx + 2), Math.round(my - 4), 2, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(mx - 2), Math.round(my + 1), 4, 2);
      ctx.fillStyle = '#38bdf8'; // glowing blue water-ball tail
      ctx.fillRect(Math.round(mx + 4), Math.round(my - 1), 2.5, 2.5);

      // Azurill bouncing playfully on NE rim (33.9, 52.3)
      const aHop = Math.abs(Math.sin(tick * 0.15 + 1.8)) * 2.8;
      const ax = 33.9 * TILE_SIZE + Math.cos(tick * 0.03) * 2.5;
      const ay = 52.3 * TILE_SIZE - aHop;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
      ctx.beginPath();
      ctx.ellipse(ax, 52.3 * TILE_SIZE + 2.5, 3.2, 1.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(ax, ay, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(ax + 3.2, ay + 1.5, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 19. South Boulevard Route Gatehouse (45..49, 57..58): Pulsing Poké Ball Emblem & Arch LED Ticker
  {
    const gx = 47.5 * TILE_SIZE;
    const gy = 57.5 * TILE_SIZE;
    if (inView(gx, gy, 72)) {
      const pulse = 0.22 + Math.sin(tick * 0.08) * 0.12;
      ctx.fillStyle = `rgba(250, 204, 21, ${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(gx, gy - 4, 8, 0, Math.PI * 2);
      ctx.fill();
      const chase = Math.floor(tick / 12) % 3;
      const cols = ['#38bdf8', '#facc15', '#34d399'];
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = cols[(chase + i) % 3];
        ctx.fillRect(46 * TILE_SIZE + 4 + i * 18, 57 * TILE_SIZE + 3, 2, 2);
      }
    }
  }

  // 20. Shining Glitter Lighthouse Rotating Searchlight Beam (27.5, 30.2)
  {
    const lx = 27.5 * TILE_SIZE;
    const ly = 30.2 * TILE_SIZE;
    if (inView(lx, ly, 160)) {
      const lit = isLighthouseBeaconLit();
      const sweep = Math.PI + Math.sin(tick * (lit ? 0.028 : 0.015)) * (lit ? 0.85 : 0.42);
      const beamLen = lit ? 96 : 52;
      const spread = lit ? 0.28 : 0.16;
      const grad = ctx.createRadialGradient(lx, ly, 2, lx, ly, beamLen);
      grad.addColorStop(0, lit ? 'rgba(254, 240, 138, 0.72)' : 'rgba(253, 224, 71, 0.26)');
      grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.save();
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.arc(lx, ly, beamLen, sweep - spread, sweep + spread);
      ctx.closePath();
      ctx.fill();
      if (lit) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(lx, ly, 3 + Math.sin(tick * 0.12) * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // 21. Whirl Islands Sanctum (4..5, 19..20) HGSS Sea-Cavern Archway & Stepped Swirling Whirlpool Foam
  {
    const wx = Math.round(5 * TILE_SIZE);
    const wy = Math.round(20 * TILE_SIZE);
    if (inView(wx, wy, 96)) {
      const quests = getCachedSideQuests();
      const cleared = quests.whirlSanctumCleared;

      // Animated stepped-pixel swirling ocean whirlpool foam arcs orbiting coastal rock base
      const phase = tick * 0.06;
      const foamCol = cleared ? 'rgba(125, 211, 252, 0.72)' : 'rgba(186, 230, 253, 0.85)';
      const ringCol = cleared ? 'rgba(56, 189, 248, 0.45)' : 'rgba(56, 189, 248, 0.65)';
      ctx.fillStyle = ringCol;
      for (let i = 0; i < 16; i++) {
        const ang = phase + (i / 16) * Math.PI * 1.4;
        const fx = Math.round(wx + Math.cos(ang) * 20);
        const fy = Math.round(wy + 7 + Math.sin(ang) * 11);
        ctx.fillRect(fx - 1, fy, 3, 2);
        if (i % 3 === 0) {
          ctx.fillStyle = foamCol;
          ctx.fillRect(fx, fy, 2, 1);
          ctx.fillStyle = ringCol;
        }
      }

      // Drop shadow beneath sea-cavern rock mound
      ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
      ctx.fillRect(wx - 14, wy + 8, 28, 4);

      // Sculpted 16-bit HGSS Sea-Cavern Archway (layered sapphire-slate rock & sea highlights)
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(wx - 15, wy - 12, 30, 22);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(wx - 14, wy - 11, 28, 20);
      ctx.fillStyle = '#334155';
      ctx.fillRect(wx - 13, wy - 10, 26, 17);
      // Stepped sea-rock ridge bevel & snow-spray highlights
      ctx.fillStyle = '#64748b';
      ctx.fillRect(wx - 11, wy - 12, 22, 3);
      ctx.fillRect(wx - 12, wy - 9, 5, 6);
      ctx.fillRect(wx + 7, wy - 9, 5, 6);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(wx - 9, wy - 12, 18, 1);
      ctx.fillRect(wx - 11, wy - 9, 3, 2);
      ctx.fillRect(wx + 8, wy - 9, 3, 2);

      // Recessed dark cavern doorway mouth + shimmering silver-cyan cave mist
      ctx.fillStyle = '#090d1f';
      ctx.fillRect(wx - 7, wy - 4, 14, 14);
      ctx.fillStyle = '#0c4a6e';
      ctx.fillRect(wx - 6, wy - 3, 12, 4);
      const mistShift = Math.round(Math.sin(tick * 0.08) * 1.5);
      ctx.fillStyle = cleared ? '#38bdf8' : '#7dd3fc';
      ctx.fillRect(wx - 4 + mistShift, wy + 5, 8, 2);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(wx - 2 - mistShift, wy + 7, 4, 1);

      // Twin glowing Silver Wing sea-lanterns flanking entrance
      const lanternGlow = Math.floor(tick / 14) % 2 === 0;
      for (const lx of [wx - 11, wx + 8]) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(lx, wy - 1, 3, 5);
        ctx.fillStyle = cleared ? '#fde047' : lanternGlow ? '#bae6fd' : '#38bdf8';
        ctx.fillRect(lx + 1, wy, 1, 3);
      }

      // Silver Wing Arch Crest Glyph (icy cyan -> radiant sapphire-gold once cleared)
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(wx - 5, wy - 10, 10, 5);
      ctx.fillStyle = cleared ? '#38bdf8' : '#7dd3fc';
      ctx.fillRect(wx - 4, wy - 9, 8, 3);
      ctx.fillStyle = cleared ? '#fde047' : '#ffffff';
      ctx.fillRect(wx - 2, wy - 9, 4, 2);
    }
  }

  // 22. Offshore Coral Treasure Islet Pearl Relic Plinth (5, 47)
  {
    const cx = 5.5 * TILE_SIZE;
    const cy = 47.5 * TILE_SIZE;
    if (inView(cx, cy, 48)) {
      ctx.fillStyle = '#be123c';
      ctx.fillRect(Math.round(cx - 5), Math.round(cy - 4), 10, 8);
      ctx.fillStyle = '#fda4af';
      ctx.fillRect(Math.round(cx - 4), Math.round(cy - 3), 8, 4);
      ctx.fillStyle = '#fef9c3';
      const pearlGlow = Math.sin(tick * 0.1) > 0 ? 3 : 2;
      ctx.fillRect(Math.round(cx - 1), Math.round(cy - 4), pearlGlow, 2);
    }
  }

  // 23. West Sea 3 Abyssal Dive Trenches (RSE/ORAS stepped-pixel deep-water trench + swaying kelp + bubbles)
  {
    const hasSonar = typeof window !== 'undefined' && gameStore.hasKeyItem('aqua_sonar');
    for (const spot of WEST_SEA_DIVE_SPOTS) {
      const sx = Math.round((spot.x + 0.5) * TILE_SIZE);
      const sy = Math.round((spot.y + 0.5) * TILE_SIZE);
      if (!inView(sx, sy, 64)) continue;
      const pulse = (tick * 0.03 + spot.y * 0.2) % 1;
      const sway = Math.round(Math.sin(tick * 0.08 + spot.x) * 1.5);

      ctx.save();
      // Stepped-pixel 3x3 deep-indigo abyssal dive water patch (no black ellipse hole)
      ctx.fillStyle = 'rgba(11, 44, 89, 0.52)';
      ctx.fillRect(sx - 16, sy - 8, 32, 16);
      ctx.fillRect(sx - 12, sy - 11, 24, 22);
      ctx.fillStyle = 'rgba(8, 32, 66, 0.72)';
      ctx.fillRect(sx - 12, sy - 6, 24, 12);
      ctx.fillRect(sx - 8, sy - 8, 16, 16);

      // Subtle swaying submerged kelp fronds inside dive trench
      ctx.fillStyle = 'rgba(15, 118, 110, 0.65)';
      ctx.fillRect(sx - 7 + sway, sy - 4, 2, 7);
      ctx.fillRect(sx + 5 - sway, sy - 3, 2, 6);

      // Stepped-pixel concentric surface wave ripple ticks
      const rippleAlpha = hasSonar ? 1 - pulse : (1 - pulse) * 0.72;
      const rw = Math.round(7 + pulse * 10);
      const rh = Math.round(4 + pulse * 5);
      ctx.fillStyle = hasSonar
        ? `rgba(103, 232, 249, ${rippleAlpha.toFixed(2)})`
        : `rgba(186, 230, 253, ${rippleAlpha.toFixed(2)})`;
      ctx.fillRect(sx - rw + 3, sy - rh, rw * 2 - 6, 1);
      ctx.fillRect(sx - rw + 3, sy + rh, rw * 2 - 6, 1);
      ctx.fillRect(sx - rw, sy - rh + 2, 1, rh * 2 - 4);
      ctx.fillRect(sx + rw - 1, sy - rh + 2, 1, rh * 2 - 4);

      // Crisp rising pearl dive bubbles
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(sx - 3, Math.round(sy - pulse * 8), 2, 2);
      ctx.fillRect(sx + 3, Math.round(sy + 2 - ((pulse + 0.45) % 1) * 8), 2, 2);
      ctx.restore();
    }
  }
}
