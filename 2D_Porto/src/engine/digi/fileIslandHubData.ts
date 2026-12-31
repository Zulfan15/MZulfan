import type { DigiCitadelSealId } from './digiCitadelSeals';

export interface FileIslandBiomeBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface FileIslandBiomeSpec {
  id: string;
  regionLabel: string;
  icon: string;
  title: string;
  coordsLabel: string;
  warpX: number;
  warpY: number;
  warpLabel: string;
  accent: string;
  citadelId?: DigiCitadelSealId;
  citadelRoute?: string;
  landmarks: string;
  bounds: FileIslandBiomeBounds;
  hasConsole?: boolean;
}

export interface FileIslandPortalSpec {
  id: string;
  label: string;
  icon: string;
  coords: string;
  href: string;
  respawn?: string;
  tone: 'slate' | 'crimson' | 'purple' | 'sky';
}

export interface YggdrasilHubWaypoint {
  id: string;
  label: string;
  icon: string;
  warpX: number;
  warpY: number;
  warpLabel: string;
  tone: 'green' | 'orange' | 'teal';
}

export const FILE_ISLAND_BIOMES: ReadonlyArray<FileIslandBiomeSpec> = [
  {
    id: 'digi-plaza',
    regionLabel: 'REGION I · CENTRAL HUB',
    icon: '🌳',
    title: 'World Tree Yggdrasil & File City',
    coordsLabel: 'X: 35–65 · Y: 37–63',
    warpX: 50,
    warpY: 50,
    warpLabel: 'File City · Yggdrasil Core',
    accent: '#0284c7',
    landmarks: 'Yggdrasil Root Core · Orchard · Sparring Dais · Wellspring · DigiDex Console',
    bounds: { minX: 35, maxX: 65, minY: 37, maxY: 63 },
    hasConsole: true,
  },
  {
    id: 'obsidian-volcano',
    regionLabel: 'REGION II · NORTHWEST',
    icon: '🌋',
    title: 'Mount Infinity · Obsidian Citadel',
    coordsLabel: 'X: 7–43 · Y: 10–47',
    warpX: 22,
    warpY: 37,
    warpLabel: 'Obsidian Dragon Citadel',
    accent: '#ea580c',
    citadelId: 'inferno-citadel',
    citadelRoute: '/digimon/obsidian',
    landmarks: 'Dragon-Scale Keep · Magma Caldera · Dragon-Skull Altar · Foundry',
    bounds: { minX: 7, maxX: 43, minY: 10, maxY: 47 },
  },
  {
    id: 'skywind-highlands',
    regionLabel: 'REGION III · NORTHEAST',
    icon: '🍃',
    title: 'Zephyr Highlands · Skywind Citadel',
    coordsLabel: 'X: 57–93 · Y: 10–47',
    warpX: 78,
    warpY: 36,
    warpLabel: 'Skywind Aether Citadel',
    accent: '#0d9488',
    citadelId: 'zephyr-citadel',
    citadelRoute: '/digimon/skywind',
    landmarks: 'Winged Sanctuary · Sky-Observatory · Wind-Harp · Sky Dock',
    bounds: { minX: 57, maxX: 93, minY: 10, maxY: 47 },
  },
  {
    id: 'frostspire-tundra',
    regionLabel: 'REGION IV · SOUTHWEST',
    icon: '❄️',
    title: 'Freezeland · Frostspire Citadel',
    coordsLabel: 'X: 7–43 · Y: 54–91',
    warpX: 23,
    warpY: 84,
    warpLabel: 'Frostspire Aurora Citadel',
    accent: '#0284c7',
    citadelId: 'frost-citadel',
    citadelRoute: '/digimon/frostspire',
    landmarks: 'Ice Cathedral · Geothermal Hot Spring · Crystal Grotto · Aurora Sundial',
    bounds: { minX: 7, maxX: 43, minY: 54, maxY: 91 },
  },
  {
    id: 'celestia-forest',
    regionLabel: 'REGION V · SOUTHEAST',
    icon: '🏯',
    title: 'Native Forest · Celestia Citadel',
    coordsLabel: 'X: 57–93 · Y: 54–91',
    warpX: 76,
    warpY: 83,
    warpLabel: 'Celestia Imperial Citadel',
    accent: '#db2777',
    citadelId: 'celestia-citadel',
    citadelRoute: '/digimon/celestia',
    landmarks: '5-Story Pagoda · Twin Torii · Sakura Onsen · Zen Garden · Koi Pier',
    bounds: { minX: 57, maxX: 93, minY: 54, maxY: 91 },
  },
  {
    id: 'maritime-rim',
    regionLabel: 'REGION VI · MARITIME LINKS',
    icon: '🌊',
    title: '4 Corner Islets & Sea Portals',
    coordsLabel: 'N (50,4) · S (50,94) · W (5,50) · E (94,50)',
    warpX: 50,
    warpY: 90,
    warpLabel: 'South Royal Causeway',
    accent: '#1d4ed8',
    landmarks: 'North Town Pier · South Royal Causeway · West Gorge · East Sky Dock',
    bounds: { minX: 0, maxX: 100, minY: 0, maxY: 100 },
  },
];

export const FILE_ISLAND_PORTALS: ReadonlyArray<FileIslandPortalSpec> = [
  {
    id: 'town',
    label: 'TOWN',
    icon: '🏡',
    coords: '(50, 4)',
    href: '/?from=digimon',
    respawn: '48,94,up',
    tone: 'slate',
  },
  {
    id: 'kingdom',
    label: 'ROYAL KINGDOM',
    icon: '🏰',
    coords: '(50, 94)',
    href: '/kingdom',
    tone: 'crimson',
  },
  {
    id: 'dark-castle',
    label: 'DARK CASTLE',
    icon: '🌑',
    coords: '(5, 50)',
    href: '/dark-castle',
    tone: 'purple',
  },
  {
    id: 'sky-castle',
    label: 'SKY CASTLE',
    icon: '☁️',
    coords: '(94, 50)',
    href: '/sky-castle',
    tone: 'sky',
  },
];

export const YGGDRASIL_HUB_WAYPOINTS: ReadonlyArray<YggdrasilHubWaypoint> = [
  {
    id: 'orchard',
    label: 'Sacred Digi-Orchard',
    icon: '🍎',
    warpX: 42,
    warpY: 46,
    warpLabel: 'Sacred Digi-Orchard',
    tone: 'green',
  },
  {
    id: 'sparring',
    label: 'Aether Sparring Dais',
    icon: '⚔️',
    warpX: 55,
    warpY: 43,
    warpLabel: 'Aether Holo-Sparring Dais',
    tone: 'orange',
  },
  {
    id: 'wellspring',
    label: 'Living-Sap Wellspring',
    icon: '⛲',
    warpX: 46,
    warpY: 54,
    warpLabel: 'Living-Sap Wellspring',
    tone: 'teal',
  },
];

function inBounds(x: number, y: number, b: FileIslandBiomeBounds): boolean {
  return x >= b.minX && x <= b.maxX && y >= b.minY && y <= b.maxY;
}

const QUADRANT_BIOME_IDS = new Set([
  'obsidian-volcano',
  'skywind-highlands',
  'frostspire-tundra',
  'celestia-forest',
]);

/**
 * Tallies visible placed Digimon across the 6 File Island biome boxes,
 * prioritizing Central Hub (`digi-plaza`) before quadrant boxes and maritime fallback.
 */
export function countPlacedDigimonByBiome(
  buildings: ReadonlyArray<{ kind?: string; hidden?: boolean; x: number; y: number }>
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const biome of FILE_ISLAND_BIOMES) {
    counts[biome.id] = 0;
  }

  const central = FILE_ISLAND_BIOMES.find((b) => b.id === 'digi-plaza');
  const quadrants = FILE_ISLAND_BIOMES.filter((b) => QUADRANT_BIOME_IDS.has(b.id));

  for (const b of buildings) {
    if (b.kind !== 'digimon' || b.hidden) continue;
    if (central && inBounds(b.x, b.y, central.bounds)) {
      counts[central.id] += 1;
      continue;
    }
    const qMatch = quadrants.find((q) => inBounds(b.x, b.y, q.bounds));
    if (qMatch) {
      counts[qMatch.id] += 1;
    } else {
      counts['maritime-rim'] += 1;
    }
  }

  return counts;
}
