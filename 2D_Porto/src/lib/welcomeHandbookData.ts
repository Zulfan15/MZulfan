export interface HandbookRealmSpec {
  id: string;
  title: string;
  route: string;
  badge: string;
  icon: string;
  accent: string;
  highlights: string;
  desc: string;
}

export interface HandbookControlItem {
  keys: string;
  label: string;
  note?: string;
}

export interface HandbookControlGroup {
  id: string;
  title: string;
  icon: string;
  items: ReadonlyArray<HandbookControlItem>;
}

export interface HandbookEssentialItem {
  id: string;
  icon: string;
  title: string;
  desc: string;
}

export interface HandbookProgressInput {
  stampsCount: number;
  badgesCount: number;
  dexCaught: number;
  digiScanned: number;
  citadelSeals: number;
  stampsTotal?: number;
  badgesTotal?: number;
  dexTotal?: number;
  digiTotal?: number;
  sealsTotal?: number;
}

export interface HandbookProgressResult {
  stampsPct: number;
  overallPct: number;
  vipUnlocked: boolean;
  summaryLabel: string;
}

export const HANDBOOK_REALMS: ReadonlyArray<HandbookRealmSpec> = [
  {
    id: 'town',
    title: "Zulfan's Town",
    route: '/',
    badge: 'HUB · CORE PORTFOLIO',
    icon: '🏡',
    accent: '#16a34a',
    highlights: 'Dev Center · Research Lab · AI Twin · Battle Arena · Day Care · Arcade · Silph Spire · West Sea',
    desc: "Main interactive RPG portfolio town: explore projects, chat with Zulfan's AI Twin, catch wild Pokémon, fish, earn 8 Gym Badges & 5 Stamps.",
  },
  {
    id: 'digimon',
    title: 'File Island · Digi-Sanctuary',
    route: '/digimon',
    badge: '100×100 CONTINENT',
    icon: '👾',
    accent: '#0284c7',
    highlights: 'World Tree Yggdrasil · 147 Digimon · DigiDex v2 · 4 Boss Citadels',
    desc: 'Playable Digital Continent featuring Obsidian, Skywind, Frostspire & Celestia Citadels, 3-Slot Squad Synergy, and 8-Dir Ride Studio.',
  },
  {
    id: 'kingdom',
    title: 'Royal Kingdom',
    route: '/kingdom',
    badge: 'MEDIEVAL REALM',
    icon: '🏰',
    accent: '#dc2626',
    highlights: 'Royal Castle · Jousting Arena · Mage Tower · Blacksmith · Barracks · Chapel · Tavern',
    desc: 'Grand medieval fortress realm accessible via the South Royal Causeway portal from File Island or the World Map.',
  },
  {
    id: 'harbour',
    title: 'Harbour City',
    route: '/harbour',
    badge: 'MARITIME PORT',
    icon: '⚓',
    accent: '#0d9488',
    highlights: 'Grand Galleon · Glitter Lighthouse · Waterfront Market · Inn · Warehouse',
    desc: 'Coastal port district with sea vessels, trade market stalls, lighthouse overlook, and maritime lore.',
  },
  {
    id: 'sky-castle',
    title: 'Sky Castle',
    route: '/sky-castle',
    badge: 'CLOUD CITADEL',
    icon: '☁️',
    accent: '#0ea5e9',
    highlights: 'Sky Citadel · Observatory · Windmill · Workshop · Sky Chapel · Inn',
    desc: 'Floating aerial stronghold above the clouds connected to Zephyr Highlands and reachable via World Map.',
  },
  {
    id: 'dark-castle',
    title: 'Dark Castle',
    route: '/dark-castle',
    badge: 'SHADOW KEEP',
    icon: '🌑',
    accent: '#7c3aed',
    highlights: 'Obsidian Cathedral · Shadow Forge · Manor · Vault',
    desc: "Gothic twilight stronghold linked through Mount Infinity's West Gorge and directly via World Map.",
  },
];

export const HANDBOOK_CONTROL_GROUPS: ReadonlyArray<HandbookControlGroup> = [
  {
    id: 'movement',
    title: 'Movement & Travel',
    icon: '🏃',
    items: [
      { keys: 'W A S D / ↑↓←→', label: 'Walk & Explore (Hold Shift to Sprint)' },
      { keys: 'Click / Tap', label: 'Auto-walk directly to any tile or NPC' },
      { keys: 'Enter / Space', label: 'Interact with NPCs, doors, signs & fishing' },
      { keys: 'B', label: 'Toggle Mach Bike for fast road travel' },
      { keys: 'R', label: 'Mount / dismount active Pokémon or Digimon' },
    ],
  },
  {
    id: 'rpg',
    title: 'RPG Tools & Companions',
    icon: '⚔️',
    items: [
      { keys: 'P', label: 'Open Partner Hub (follower & mount)' },
      { keys: 'X', label: 'Cast active Partner overworld skill' },
      { keys: 'Shift + R', label: 'Open Ride Calibrator v2 (8-Dir Studio)' },
      { keys: 'F', label: 'Cast / reel Fishing Rod near water (or Lantern)' },
      { keys: 'G', label: 'Trigger Dowsing Machine hidden-item radar' },
      { keys: 'U', label: 'Open Trainer Passport (Stamps, Badges & VIP)' },
    ],
  },
  {
    id: 'interface',
    title: 'Interface & Camera',
    icon: '🎛️',
    items: [
      { keys: 'M', label: 'Toggle Radar Minimap overlay' },
      { keys: 'Ctrl + K', label: 'Open Global Command Palette & Search' },
      { keys: 'I', label: 'Open / close this Field Handbook anytime' },
      { keys: 'L / C / 0', label: 'Toggle building labels / recenter camera' },
      { keys: '+ / -', label: 'Zoom camera in or out' },
      { keys: 'H / Alt + F', label: 'Minimize Top HUD / toggle Fullscreen' },
      { keys: 'E', label: 'Toggle Town Editor 6.0 (builder mode)' },
    ],
  },
];

export const HANDBOOK_ESSENTIALS: ReadonlyArray<HandbookEssentialItem> = [
  {
    id: 'walk',
    icon: '⌨️',
    title: 'Walk, Tap & Sprint',
    desc: 'Move with WASD/Arrows, hold Shift to sprint, or click/tap any tile.',
  },
  {
    id: 'portfolio',
    icon: '🏢',
    title: 'Buildings = Portfolio',
    desc: "Enter Dev Center, Research Lab, or chat with Zulfan's AI Twin.",
  },
  {
    id: 'mount',
    icon: '🏇',
    title: 'Companion Ride & Bike',
    desc: 'Press R to ride 35 Pokémon or 147 Digimon, B for Bike, Shift+R for Studio.',
  },
  {
    id: 'rpg',
    icon: '🌿',
    title: 'Catch, Fish & Battle',
    desc: 'Explore tall grass for wild Pokémon, press F to fish, or challenge 4 Citadels.',
  },
  {
    id: 'travel',
    icon: '🗺️',
    title: 'Instant Fast Travel',
    desc: 'Open World Map or Ctrl+K Command Palette to jump across 55 routes.',
  },
];

function clampCount(value: number, max: number): number {
  if (!Number.isFinite(value) || max <= 0) return 0;
  return Math.max(0, Math.min(max, Math.floor(value)));
}

/**
 * Computes normalized Stamp Rally & weighted portfolio completion metrics
 * shown inside the Welcome Field Handbook header, Start bar, and Missions tab.
 */
export function computeHandbookProgress(input: HandbookProgressInput): HandbookProgressResult {
  const stampsTotal = Math.max(1, input.stampsTotal ?? 5);
  const badgesTotal = Math.max(1, input.badgesTotal ?? 8);
  const dexTotal = Math.max(1, input.dexTotal ?? 12);
  const digiTotal = Math.max(1, input.digiTotal ?? 147);
  const sealsTotal = Math.max(1, input.sealsTotal ?? 4);

  const stamps = clampCount(input.stampsCount, stampsTotal);
  const badges = clampCount(input.badgesCount, badgesTotal);
  const dex = clampCount(input.dexCaught, dexTotal);
  const digi = clampCount(input.digiScanned, digiTotal);
  const seals = clampCount(input.citadelSeals, sealsTotal);

  const stampsPct = Math.round((stamps / stampsTotal) * 100);
  const overallPct = Math.round(
    (stamps / stampsTotal) * 30 +
      (badges / badgesTotal) * 25 +
      (dex / dexTotal) * 20 +
      (seals / sealsTotal) * 15 +
      (digi / digiTotal) * 10
  );
  const vipUnlocked = stamps >= stampsTotal;

  return {
    stampsPct,
    overallPct,
    vipUnlocked,
    summaryLabel: `${stamps}/${stampsTotal} Stamps · ${badges}/${badgesTotal} Badges · ${overallPct}% Complete`,
  };
}
