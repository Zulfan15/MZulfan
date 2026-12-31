export type XMenuTabId = 'play' | 'gear' | 'sys';

export const XMENU_TABS: ReadonlyArray<{
  id: XMenuTabId;
  label: string;
  hint: string;
}> = [
  { id: 'play', label: 'MENU', hint: 'Core Pokémon & Portfolio Actions' },
  { id: 'gear', label: 'GEAR', hint: 'Key Items, Field Tools & Camera' },
  { id: 'sys', label: 'SYS', hint: 'Sky, Weather, Audio & Dev Tools' },
];

const CLEAN_PLACE_NAMES: Record<string, string> = {
  town: 'TOWN SQUARE',
  about: 'HOME & STUDIO',
  home: 'HOME & STUDIO',
  dev: 'CASCADE DOJO',
  lab: "PROFESSOR'S LAB",
  arcade: 'GAME CORNER',
  twin: 'DIGITAL TWIN',
  reception: 'POKÉ CENTER',
  mart: 'POKÉ MART',
  shop: 'POKÉ MART',
  tower: 'SILPH SPIRE',
  cafe: 'POKÉMON CAFÉ',
  arena: 'BATTLE COLOSSEUM',
  garden: 'BERRY GARDEN',
  contest: 'CONTEST HALL',
  neighbour: 'DAY CARE RANCH',
  lighthouse: 'GLITTER LIGHTHOUSE',
  boathouse: 'BEACH HOUSE WHARF',
  forge: 'OBSIDIAN EMBER FORGE',
  shrine: 'SACRED ILEX SHRINE',
  'spear-pillar': 'SPEAR PILLAR SANCTUM',
  'whirl-isles': 'WHIRL ISLANDS CAVERN',
  'surf-shack': 'ALOLA SURF SHACK',
  digimon: 'DIGI-SANCTUARY',
  'digi-celestia': 'CELESTIA CITADEL',
  'digi-frostspire': 'FROSTSPIRE CITADEL',
  'digi-obsidian': 'OBSIDIAN CITADEL',
  'digi-skywind': 'SKYWIND CITADEL',
  kingdom: 'ROYAL KINGDOM',
  harbour: 'HARBOUR TOWN',
  'sky-castle': 'SKY CASTLE',
  'dark-castle': 'DARK CASTLE',
};

/**
 * Returns an authentic uppercase Pokémon DS location title without OS emojis.
 */
export function getCleanPlaceLabel(place: string): string {
  const key = (place || 'town').trim().toLowerCase();
  if (CLEAN_PLACE_NAMES[key]) return CLEAN_PLACE_NAMES[key];
  if (key.startsWith('kingdom')) return 'ROYAL KINGDOM';
  if (key.startsWith('harbour')) return 'HARBOUR TOWN';
  if (key.startsWith('sky')) return 'SKY CASTLE';
  if (key.startsWith('dark')) return 'DARK CASTLE';
  return 'TOWN SQUARE';
}

/**
 * Navigates cleanly inside a 2-column DS X-Menu tile grid with row/column wrap-around.
 */
export function computeXMenuGridNextIndex(
  currentIndex: number,
  count: number,
  cols: number,
  dir: 'up' | 'down' | 'left' | 'right'
): number {
  if (count <= 0) return -1;
  const safeCols = Math.max(1, cols);
  const idx = Math.max(0, Math.min(count - 1, currentIndex));

  if (dir === 'left') {
    return (idx - 1 + count) % count;
  }
  if (dir === 'right') {
    return (idx + 1) % count;
  }
  if (dir === 'down') {
    const next = idx + safeCols;
    if (next < count) return next;
    return idx % safeCols < count ? idx % safeCols : 0;
  }

  // 'up'
  const prev = idx - safeCols;
  if (prev >= 0) return prev;
  const col = idx % safeCols;
  const lastRowOffset = Math.floor((count - 1) / safeCols) * safeCols;
  const wrapped = lastRowOffset + col;
  return wrapped < count ? wrapped : count - 1;
}

export interface XMenuSaveReport {
  trainerName: string;
  locationLabel: string;
  badges: number;
  badgesTotal: number;
  dexCaught: number;
  dexTotal: number;
  pokedollars: number;
  partnerName: string;
  savedAt: string;
}

export function buildXMenuSaveReport(input: {
  trainerName: string;
  place: string;
  badgesCount: number;
  dexCaught: number;
  pokedollars: number;
  partnerName?: string | null;
  now?: Date;
}): XMenuSaveReport {
  const now = input.now || new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return {
    trainerName: (input.trainerName || 'TRAINER').trim().toUpperCase().slice(0, 14) || 'TRAINER',
    locationLabel: getCleanPlaceLabel(input.place),
    badges: Math.max(0, Math.min(8, Math.round(input.badgesCount || 0))),
    badgesTotal: 8,
    dexCaught: Math.max(0, Math.min(12, Math.round(input.dexCaught || 0))),
    dexTotal: 12,
    pokedollars: Math.max(0, Math.round(input.pokedollars || 0)),
    partnerName: (input.partnerName || '').trim() || 'None',
    savedAt: `${hh}:${mm}:${ss}`,
  };
}

export function formatXMenuTelemetry(input: {
  trainerName: string;
  pokedollars: number;
  badgesCount: number;
  dexCaught: number;
  atmosphere: 'day' | 'sunset' | 'night';
}): {
  trainer: string;
  money: string;
  badges: string;
  dex: string;
  sky: 'DAY' | 'DUSK' | 'NIGHT';
} {
  return {
    trainer: (input.trainerName || 'TRAINER').trim().toUpperCase().slice(0, 12) || 'TRAINER',
    money: `₽${Math.max(0, Math.round(input.pokedollars || 0))}`,
    badges: `BDG ${Math.max(0, Math.round(input.badgesCount || 0))}/8`,
    dex: `DEX ${Math.max(0, Math.round(input.dexCaught || 0))}/12`,
    sky: input.atmosphere === 'night' ? 'NIGHT' : input.atmosphere === 'sunset' ? 'DUSK' : 'DAY',
  };
}
