import { gameStore, type BagItemKey } from './store';
import { sfx } from './sfx';
import type { RouteTrainer } from './pokemonRpgData';
import { markWestSeaDiscovery } from './worldSideQuests';

export const WHIRL_ISLES_STATE_KEY = 'town:whirl_isles_v1';
export const WHIRL_KIMONO_TRAINER_ID = 'quest-whirl-isles-kimono';
export const WHIRL_ABYSS_TRAINER_ID = 'quest-whirl-isles-abyss';
export const WHIRL_DAILY_TIDE_LIMIT = 4;

export type WhirlTideTierId = 'calm_tide' | 'silver_gale' | 'abyss_maelstrom';
export type WhirlDailyTaskId = 'blessing' | 'tide' | 'trial';
export type WhirlCurrentBuffId = 'silver_tailwind' | 'tidal_insight' | 'luminous_pearl';

export interface WhirlIslesState {
  abyssCleared: boolean;
  lugiaOfferDate: string;
  lugiaGiftDate: string;
  lugiaBond: number;
  lugiaBondClaimed: number[];
  springDate: string;
  sanctumWins: number;
  tidesCalmedTotal: number;
  tidesCalmedToday: number;
  tidesDate: string;
  tideBonusDate: string;
  tideStreak: number;
  bestTideStreak: number;
  perfectTidesTotal: number;
  currentBuffDate: string;
  lastCurrentBuffId: string;
  expeditionsVisited: string[];
  echoScanDate: string;
  echoesEncounteredTotal: number;
  pendingEchoSpeciesId: string;
  pendingEchoFromMaelstrom: boolean;
  exchangesTotal: number;
  dailyStampDate: string;
  dailyStampClaimed: boolean;
  dailyTasksToday: {
    blessing: boolean;
    tide: boolean;
    trial: boolean;
  };
}

export interface WhirlTideTierSpec {
  id: WhirlTideTierId;
  name: string;
  chimesRequired: number;
  speed: number;
  zoneHalfWidth: number;
  perfectHalfWidth: number;
  rewardMoney: number;
  rewardBp: number;
  bonusItem?: { bagKey: BagItemKey; name: string; qty: number; firstPerDay?: boolean };
  desc: string;
}

export const WHIRL_TIDE_TIERS: readonly WhirlTideTierSpec[] = [
  {
    id: 'calm_tide',
    name: 'Calm Tide · 3 Chimes',
    chimesRequired: 3,
    speed: 0.011,
    zoneHalfWidth: 0.16,
    perfectHalfWidth: 0.055,
    rewardMoney: 110,
    rewardBp: 2,
    desc: 'Calm 3 Silver Tidal surges inside the blue resonance band (+₽110 & +2 BP; 2+ Gold strikes call a Cavern Echo!).',
  },
  {
    id: 'silver_gale',
    name: 'Silver Gale · 3 Chimes',
    chimesRequired: 3,
    speed: 0.016,
    zoneHalfWidth: 0.12,
    perfectHalfWidth: 0.045,
    rewardMoney: 170,
    rewardBp: 4,
    bonusItem: { bagKey: 'netball', name: 'Net Ball', qty: 1, firstPerDay: true },
    desc: 'Faster Johto sea-gale tempo (+₽170, +4 BP, daily Net Ball & Cavern Echo on 2+ Gold strikes!).',
  },
  {
    id: 'abyss_maelstrom',
    name: 'Abyssal Maelstrom · 3 Chimes',
    chimesRequired: 3,
    speed: 0.022,
    zoneHalfWidth: 0.09,
    perfectHalfWidth: 0.036,
    rewardMoney: 260,
    rewardBp: 6,
    bonusItem: { bagKey: 'star_piece', name: 'Star Piece', qty: 1, firstPerDay: true },
    desc: 'Master-speed Whirl Bell calibration (+₽260, +6 BP, daily Star Piece & guaranteed Epic Cavern Echo!).',
  },
];

export interface WhirlCurrentBuffSpec {
  id: WhirlCurrentBuffId;
  title: string;
  badgeLabel: string;
  buffKey: 'speedBoostUntil' | 'xpBoostUntil' | 'shinyBoostUntil';
  buffLabel: string;
  iconKey: string;
  rewardMoney: number;
  bonusItem: { bagKey: BagItemKey; name: string; qty: number };
  friendshipBoost: number;
  desc: string;
}

export const WHIRL_CURRENT_BUFFS: readonly WhirlCurrentBuffSpec[] = [
  {
    id: 'silver_tailwind',
    title: 'Lugia · Silver Tailwind',
    badgeLabel: '+15m Swift Surf & Walk',
    buffKey: 'speedBoostUntil',
    buffLabel: 'Silver Tailwind Active (15m)',
    iconKey: 'quickball',
    rewardMoney: 120,
    bonusItem: { bagKey: 'quickball', name: 'Quick Ball', qty: 1 },
    friendshipBoost: 4,
    desc: 'Ride Lugia’s silver sea gale for +15m movement haste, +₽120, +1 Quick Ball & Lead Bond +4.',
  },
  {
    id: 'tidal_insight',
    title: 'Kimono · Tidal Insight',
    badgeLabel: '+15m +35% Battle XP',
    buffKey: 'xpBoostUntil',
    buffLabel: 'Tidal Insight Active (15m)',
    iconKey: 'sitrus_berry',
    rewardMoney: 120,
    bonusItem: { bagKey: 'sitrus_berry', name: 'Sitrus Berry', qty: 1 },
    friendshipBoost: 4,
    desc: 'Channel deep-sea tidal discipline for +15m +35% Battle XP, +₽120, +1 Sitrus Berry & Lead Bond +4.',
  },
  {
    id: 'luminous_pearl',
    title: 'Kyogre · Luminous Pearl',
    badgeLabel: '+15m Shiny Odds Boost',
    buffKey: 'shinyBoostUntil',
    buffLabel: 'Luminous Pearl Active (15m)',
    iconKey: 'netball',
    rewardMoney: 120,
    bonusItem: { bagKey: 'netball', name: 'Net Ball', qty: 1 },
    friendshipBoost: 4,
    desc: 'Illuminate underwater shoals for +15m boosted Shiny encounters, +₽120, +1 Net Ball & Lead Bond +4.',
  },
];

export interface WhirlLoreChapterSpec {
  id: string;
  title: string;
  kicker: string;
  iconKey: string;
  quote: string;
  body: string;
}

export const WHIRL_LORE_CHAPTERS: readonly WhirlLoreChapterSpec[] = [
  {
    id: 'silver_wing',
    title: 'Song of the Silver Wing',
    kicker: 'SOULSILVER ARCHIVE I · SILVER WING',
    iconKey: 'pearl',
    quote: '"Only a Trainer whose heart resonates with a pure Silver Wing may calm the four whirlpools of Johto."',
    body: 'Hidden deep beneath the four swirling vortices of West Sea, Lugia sleeps inside a rushing silver waterfall cavern so its tremendous wingbeats will not shatter the islands above.',
  },
  {
    id: 'brass_tower',
    title: 'Twin Towers of Ecruteak',
    kicker: 'JOHTO ARCHIVE II · BRASS & BELL TOWERS',
    iconKey: 'soothe_bell',
    quote: '"Before lightning burned the Brass Tower, two guardian Pokémon perched atop Ecruteak as symbols of peace."',
    body: 'Ho-Oh ascended into rainbow skies while Lugia fled westward to the Whirl Islands sea caves, where Ecruteak Kimono Elders still guard the Tidal Bell altar.',
  },
  {
    id: 'sea_trench',
    title: 'Abyssal Trench & Kyogre',
    kicker: 'DEEP-SEA ARCHIVE III · ABYSSAL TRENCH',
    iconKey: 'water_stone',
    quote: '"Where underwater magma vents meet icy ocean currents, Primal Kyogre’s sapphire aura drifts into Whirl Cavern."',
    body: 'Clearing the Tidal Bell calibration with 2+ Gold strikes or conquering Abyssal Maelstrom echoes across the West Sea Dive Trenches and draws rare ocean Pokémon ashore.',
  },
  {
    id: 'kimono_dance',
    title: 'Rite of the Kimono Sisters',
    kicker: 'ECRUTEAK ARCHIVE IV · TIDAL BELL DANCE',
    iconKey: 'town_map',
    quote: '"Five notes and one silver chime summon the guardian when Trainer and Pokémon stand in harmony."',
    body: 'Elder Kura records every West Sea Voyager rank at the Chronicle desk, granting -5% to -15% discounts across the Sea-Cave Supply Counter.',
  },
];

export interface WhirlExpeditionDestSpec {
  id: string;
  name: string;
  coordsLabel: string;
  x: number;
  y: number;
  btnClass: string;
}

export const WHIRL_EXPEDITION_DESTS: readonly WhirlExpeditionDestSpec[] = [
  { id: 'whirl_atoll', name: 'Whirl Isles Atoll', coordsLabel: '(5, 21)', x: 5, y: 21, btnClass: 'pkm-btn--blue' },
  { id: 'coral_islet', name: 'Coral Treasure Islet', coordsLabel: '(4, 48)', x: 4, y: 48, btnClass: 'pkm-btn--teal' },
  { id: 'sapphire_trench', name: 'Sapphire Dive Trench', coordsLabel: '(5, 28)', x: 5, y: 28, btnClass: 'pkm-btn--violet' },
  { id: 'beach_wharf', name: 'Beach House Wharf', coordsLabel: '(17, 44)', x: 17, y: 44, btnClass: 'pkm-btn--gold' },
];

export interface WhirlCavernEncounterSpec {
  id: string;
  name: string;
  type: string;
  secondaryType?: string;
  rarity: 'rare' | 'epic';
  colors: [string, string];
  blurb: string;
}

export const WHIRL_CAVERN_ENCOUNTERS: readonly WhirlCavernEncounterSpec[] = [
  {
    id: 'gyarados',
    name: 'Maelstrom Gyarados',
    type: 'Water',
    secondaryType: 'Flying',
    rarity: 'rare',
    colors: ['#2563eb', '#f8fafc'],
    blurb: 'Surges beneath crashing underground waterfalls whenever whirlpool currents intensify.',
  },
  {
    id: 'samurott',
    name: 'Seamaster Samurott',
    type: 'Water',
    rarity: 'rare',
    colors: ['#0369a1', '#fde047'],
    blurb: 'Trains with swift seamitar blades beside the wet limestone pillars of Whirl Cavern.',
  },
  {
    id: 'empoleon',
    name: 'Silver Empoleon',
    type: 'Water',
    secondaryType: 'Steel',
    rarity: 'rare',
    colors: ['#0284c7', '#e2e8f0'],
    blurb: 'Slices cleanly through silver cave mist with steel-edged wings.',
  },
  {
    id: 'urshifu',
    name: 'Rapid-Strike Urshifu',
    type: 'Fighting',
    secondaryType: 'Water',
    rarity: 'epic',
    colors: ['#1e293b', '#38bdf8'],
    blurb: 'Drawn to the fierce rhythm of crashing Tidal Bell wave harmonics.',
  },
  {
    id: 'latios',
    name: 'Sapphire Latios',
    type: 'Dragon',
    secondaryType: 'Psychic',
    rarity: 'epic',
    colors: ['#0284c7', '#f8fafc'],
    blurb: 'Skims over the turquoise whirlpools faster than sound when the Silver Bell tolls.',
  },
  {
    id: 'kyogre',
    name: 'Abyssal Kyogre',
    type: 'Water',
    rarity: 'epic',
    colors: ['#0284c7', '#ef4444'],
    blurb: 'Ancient Sea-Sovereign answering Abyssal Maelstrom resonance in the lower basin!',
  },
];

export interface WhirlExchangeSpec {
  id: string;
  name: string;
  desc: string;
  inputs: ReadonlyArray<{ bagKey: BagItemKey; name: string; iconKey: string; qty: number }>;
  outputs: ReadonlyArray<{ bagKey: BagItemKey; name: string; iconKey: string; qty: number }>;
}

export const WHIRL_PEARL_EXCHANGES: readonly WhirlExchangeSpec[] = [
  {
    id: 'ex_pearl_balls',
    name: 'Net Ball ×2 + Luxury Ball',
    desc: 'Refine 2 Lustrous Pearls at the Silver Altar into deep-sea capture balls.',
    inputs: [{ bagKey: 'pearl', name: 'Lustrous Pearl', iconKey: 'pearl', qty: 2 }],
    outputs: [
      { bagKey: 'netball', name: 'Net Ball', iconKey: 'netball', qty: 2 },
      { bagKey: 'luxuryball', name: 'Luxury Ball', iconKey: 'luxuryball', qty: 1 },
    ],
  },
  {
    id: 'ex_scale_water',
    name: 'Water Stone',
    desc: 'Infuse 2 Heart Scales in the Silver Tide-Spring into a radiant Water Stone.',
    inputs: [{ bagKey: 'heart_scale', name: 'Heart Scale', iconKey: 'heart_scale', qty: 2 }],
    outputs: [{ bagKey: 'water_stone', name: 'Water Stone', iconKey: 'water_stone', qty: 1 }],
  },
  {
    id: 'ex_star_salvage',
    name: 'Star Piece + Ultra Ball ×2',
    desc: 'Fuse 1 Gold Nugget + 1 Lustrous Pearl into a gleaming Star Piece & Ultra Balls.',
    inputs: [
      { bagKey: 'nugget', name: 'Gold Nugget', iconKey: 'nugget', qty: 1 },
      { bagKey: 'pearl', name: 'Lustrous Pearl', iconKey: 'pearl', qty: 1 },
    ],
    outputs: [
      { bagKey: 'star_piece', name: 'Star Piece', iconKey: 'star_piece', qty: 1 },
      { bagKey: 'ultraball', name: 'Ultra Ball', iconKey: 'ultraball', qty: 2 },
    ],
  },
  {
    id: 'ex_sitrus_tonic',
    name: 'Full Restore + Dry Poffin',
    desc: 'Brew 3 Sitrus Berries in pure Silver Tide water into Sea-Voyager rations.',
    inputs: [{ bagKey: 'sitrus_berry', name: 'Sitrus Berry', iconKey: 'sitrus_berry', qty: 3 }],
    outputs: [
      { bagKey: 'full_restore', name: 'Full Restore', iconKey: 'full_restore', qty: 1 },
      { bagKey: 'poffin_dry', name: 'Dry Sea Poffin', iconKey: 'poffin_dry', qty: 1 },
    ],
  },
];

export interface WhirlIslesShopItem {
  id: string;
  bagKey: BagItemKey;
  qty: number;
  name: string;
  iconKey: string;
  currency: 'money' | 'bp';
  baseCost: number;
  desc: string;
}

export const WHIRL_ISLES_SHOP: readonly WhirlIslesShopItem[] = [
  {
    id: 'whirl_netball',
    bagKey: 'netball',
    qty: 3,
    name: 'Net Ball ×3',
    iconKey: 'netball',
    currency: 'money',
    baseCost: 420,
    desc: 'Water-specialist Poké Balls crafted for Whirl Cavern & Deep-Sea catches.',
  },
  {
    id: 'whirl_quickball',
    bagKey: 'quickball',
    qty: 3,
    name: 'Quick Ball ×3',
    iconKey: 'quickball',
    currency: 'money',
    baseCost: 500,
    desc: 'High Turn-1 catch rate vs Lugia, Kyogre & Eon Latios!',
  },
  {
    id: 'whirl_duskball',
    bagKey: 'duskball',
    qty: 3,
    name: 'Dusk Ball ×3',
    iconKey: 'duskball',
    currency: 'money',
    baseCost: 450,
    desc: 'Extra effective inside shadowy Whirl Islands sea-caverns!',
  },
  {
    id: 'whirl_ultraball',
    bagKey: 'ultraball',
    qty: 3,
    name: 'Ultra Ball ×3',
    iconKey: 'ultraball',
    currency: 'money',
    baseCost: 600,
    desc: 'Reliable high-performance Poké Balls for sea sovereign battles.',
  },
  {
    id: 'whirl_full_restore',
    bagKey: 'full_restore',
    qty: 2,
    name: 'Full Restore ×2',
    iconKey: 'full_restore',
    currency: 'money',
    baseCost: 500,
    desc: 'Fully heals HP and clears all status ailments.',
  },
  {
    id: 'whirl_water_stone',
    bagKey: 'water_stone',
    qty: 1,
    name: 'Water Stone',
    iconKey: 'water_stone',
    currency: 'bp',
    baseCost: 12,
    desc: 'Luminous cerulean stone formed beneath Whirl Isles waterfalls.',
  },
  {
    id: 'whirl_pearl',
    bagKey: 'pearl',
    qty: 1,
    name: 'Lustrous Pearl',
    iconKey: 'pearl',
    currency: 'bp',
    baseCost: 10,
    desc: 'Treasured deep-sea pearl prized for Tidal Altar exchanges.',
  },
  {
    id: 'whirl_star_piece',
    bagKey: 'star_piece',
    qty: 1,
    name: 'Star Piece',
    iconKey: 'star_piece',
    currency: 'bp',
    baseCost: 14,
    desc: 'Gleaming ocean-trench shard radiating Silver Wing light.',
  },
];

function getTodayStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const DEFAULT_WHIRL_STATE: WhirlIslesState = {
  abyssCleared: false,
  lugiaOfferDate: '',
  lugiaGiftDate: '',
  lugiaBond: 0,
  lugiaBondClaimed: [],
  springDate: '',
  sanctumWins: 0,
  tidesCalmedTotal: 0,
  tidesCalmedToday: 0,
  tidesDate: '',
  tideBonusDate: '',
  tideStreak: 0,
  bestTideStreak: 0,
  perfectTidesTotal: 0,
  currentBuffDate: '',
  lastCurrentBuffId: '',
  expeditionsVisited: [],
  echoScanDate: '',
  echoesEncounteredTotal: 0,
  pendingEchoSpeciesId: '',
  pendingEchoFromMaelstrom: false,
  exchangesTotal: 0,
  dailyStampDate: '',
  dailyStampClaimed: false,
  dailyTasksToday: {
    blessing: false,
    tide: false,
    trial: false,
  },
};

function freshDefaultWhirlState(): WhirlIslesState {
  return {
    ...DEFAULT_WHIRL_STATE,
    lugiaBondClaimed: [],
    expeditionsVisited: [],
    dailyTasksToday: { blessing: false, tide: false, trial: false },
  };
}

function normalizeDailyRollovers(st: WhirlIslesState): WhirlIslesState {
  const today = getTodayStamp();
  if (st.tidesDate !== today) {
    st.tidesDate = today;
    st.tidesCalmedToday = 0;
  }
  if (st.dailyStampDate !== today) {
    st.dailyStampDate = today;
    st.dailyStampClaimed = false;
    st.dailyTasksToday = { blessing: false, tide: false, trial: false };
  }
  return st;
}

export function loadWhirlIslesState(): WhirlIslesState {
  if (typeof window === 'undefined') {
    return normalizeDailyRollovers(freshDefaultWhirlState());
  }
  try {
    const raw = window.localStorage.getItem(WHIRL_ISLES_STATE_KEY);
    if (!raw) return normalizeDailyRollovers(freshDefaultWhirlState());
    const parsed = JSON.parse(raw) as Partial<WhirlIslesState>;
    const hydrated: WhirlIslesState = {
      ...DEFAULT_WHIRL_STATE,
      ...parsed,
      abyssCleared: Boolean(parsed.abyssCleared),
      lugiaBond: typeof parsed.lugiaBond === 'number' ? Math.max(0, Math.min(5, parsed.lugiaBond)) : 0,
      lugiaBondClaimed: Array.isArray(parsed.lugiaBondClaimed) ? parsed.lugiaBondClaimed : [],
      sanctumWins: typeof parsed.sanctumWins === 'number' ? parsed.sanctumWins : 0,
      tidesCalmedTotal: typeof parsed.tidesCalmedTotal === 'number' ? parsed.tidesCalmedTotal : 0,
      tidesCalmedToday: typeof parsed.tidesCalmedToday === 'number' ? parsed.tidesCalmedToday : 0,
      tideStreak: typeof parsed.tideStreak === 'number' ? parsed.tideStreak : 0,
      bestTideStreak: typeof parsed.bestTideStreak === 'number' ? parsed.bestTideStreak : 0,
      perfectTidesTotal: typeof parsed.perfectTidesTotal === 'number' ? parsed.perfectTidesTotal : 0,
      expeditionsVisited: Array.isArray(parsed.expeditionsVisited) ? parsed.expeditionsVisited : [],
      echoesEncounteredTotal: typeof parsed.echoesEncounteredTotal === 'number' ? parsed.echoesEncounteredTotal : 0,
      pendingEchoSpeciesId: typeof parsed.pendingEchoSpeciesId === 'string' ? parsed.pendingEchoSpeciesId : '',
      pendingEchoFromMaelstrom: Boolean(parsed.pendingEchoFromMaelstrom),
      exchangesTotal: typeof parsed.exchangesTotal === 'number' ? parsed.exchangesTotal : 0,
      dailyStampClaimed: Boolean(parsed.dailyStampClaimed),
      dailyTasksToday: {
        blessing: Boolean(parsed.dailyTasksToday?.blessing),
        tide: Boolean(parsed.dailyTasksToday?.tide),
        trial: Boolean(parsed.dailyTasksToday?.trial),
      },
    };
    return normalizeDailyRollovers(hydrated);
  } catch {
    return normalizeDailyRollovers(freshDefaultWhirlState());
  }
}

export function saveWhirlIslesState(next: WhirlIslesState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WHIRL_ISLES_STATE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent('town:whirl-isles-updated', { detail: next }));
}

export function markWhirlDailyTask(taskId: WhirlDailyTaskId): WhirlIslesState {
  const st = loadWhirlIslesState();
  if (!st.dailyTasksToday[taskId]) {
    st.dailyTasksToday[taskId] = true;
    saveWhirlIslesState(st);
  }
  return st;
}

export function evaluateTidalStrike(
  wavePos01: number,
  tierId: WhirlTideTierId
): { hit: boolean; perfect: boolean; delta: number } {
  const spec = WHIRL_TIDE_TIERS.find((t) => t.id === tierId) || WHIRL_TIDE_TIERS[0];
  const delta = Math.abs(wavePos01 - 0.5);
  const perfect = delta <= spec.perfectHalfWidth;
  const hit = delta <= spec.zoneHalfWidth;
  return { hit, perfect, delta };
}

function rollCavernEchoSpecies(
  fromMaelstrom: boolean,
  rng: () => number = Math.random
): WhirlCavernEncounterSpec {
  const pool = fromMaelstrom
    ? WHIRL_CAVERN_ENCOUNTERS.filter((e) => e.rarity === 'epic')
    : WHIRL_CAVERN_ENCOUNTERS;
  const idx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
  return pool[idx] || WHIRL_CAVERN_ENCOUNTERS[0];
}

export function resetTidalStreak(): WhirlIslesState {
  const st = loadWhirlIslesState();
  if (st.tideStreak !== 0) {
    st.tideStreak = 0;
    saveWhirlIslesState(st);
  }
  return st;
}

export function recordTidalCalmWin(
  tierId: WhirlTideTierId,
  perfectCount = 0
): {
  paidBounty: boolean;
  perfectMastery: boolean;
  streak: number;
  moneyEarned: number;
  bpEarned: number;
  bonusItemText: string;
  summonedEchoId: string;
  message: string;
  state: WhirlIslesState;
} {
  const spec = WHIRL_TIDE_TIERS.find((t) => t.id === tierId) || WHIRL_TIDE_TIERS[0];
  const st = loadWhirlIslesState();
  const today = getTodayStamp();
  markWestSeaDiscovery('whirl');

  const perfectMastery = perfectCount >= 2;
  st.tidesCalmedTotal += 1;
  st.tideStreak += 1;
  if (st.tideStreak > st.bestTideStreak) {
    st.bestTideStreak = st.tideStreak;
  }
  if (perfectMastery) {
    st.perfectTidesTotal += 1;
  }
  st.dailyTasksToday.tide = true;

  const paidBounty = st.tidesCalmedToday < WHIRL_DAILY_TIDE_LIMIT;
  st.tidesCalmedToday += 1;

  const moneyEarned = paidBounty ? spec.rewardMoney + (perfectMastery ? 50 : 0) : 0;
  const bpEarned = paidBounty ? spec.rewardBp + (perfectMastery ? 1 : 0) : 0;
  if (paidBounty) {
    gameStore.addMoney(moneyEarned);
    gameStore.addBp(bpEarned);
  }

  let bonusItemText = '';
  if (spec.bonusItem && st.tideBonusDate !== today) {
    st.tideBonusDate = today;
    gameStore.addBagItem(spec.bonusItem.bagKey, spec.bonusItem.qty);
    bonusItemText = ` +${spec.bonusItem.qty}× ${spec.bonusItem.name}!`;
  }

  let summonedEchoId = st.pendingEchoSpeciesId;
  let echoNote = '';
  if ((tierId === 'abyss_maelstrom' || perfectMastery) && !st.pendingEchoSpeciesId) {
    const picked = rollCavernEchoSpecies(tierId === 'abyss_maelstrom');
    st.pendingEchoSpeciesId = picked.id;
    st.pendingEchoFromMaelstrom = tierId === 'abyss_maelstrom';
    summonedEchoId = picked.id;
    echoNote = ` A Cavern Echo surfaced — Wild ${picked.name} appeared!`;
  }

  saveWhirlIslesState(st);
  sfx.catchSuccess();

  const perfTag = perfectMastery ? ' [GOLD HARMONY ★]' : '';
  const streakTag = st.tideStreak >= 2 ? ` [STREAK ×${st.tideStreak}]` : '';

  return {
    paidBounty,
    perfectMastery,
    streak: st.tideStreak,
    moneyEarned,
    bpEarned,
    bonusItemText,
    summonedEchoId,
    message: paidBounty
      ? `${spec.name.toUpperCase()} CALMED!${perfTag}${streakTag} +₽${moneyEarned} & +${bpEarned} BP!${bonusItemText}${echoNote} (${st.tidesCalmedToday}/${WHIRL_DAILY_TIDE_LIMIT} daily bounties).`
      : `${spec.name.toUpperCase()} calmed!${perfTag}${streakTag}${bonusItemText}${echoNote} (Daily 4/4 bounty reached — total calmed: ${st.tidesCalmedTotal}).`,
    state: st,
  };
}

export function offerToWhirlLugia(): {
  alreadyOffered: boolean;
  bondMilestoneText?: string;
  message: string;
  state: WhirlIslesState;
} {
  const st = loadWhirlIslesState();
  const today = getTodayStamp();
  st.dailyTasksToday.blessing = true;
  gameStore.healAllParty();
  markWestSeaDiscovery('whirl');

  if (st.lugiaOfferDate === today) {
    saveWhirlIslesState(st);
    sfx.heal();
    return {
      alreadyOffered: true,
      message: `Lugia folds its Silver Wings gently. Full Party HP healed! (Lugia Bond ${st.lugiaBond}/5 · daily ₽160 claimed today.)`,
      state: st,
    };
  }

  st.lugiaOfferDate = today;
  st.lugiaBond = Math.min(5, st.lugiaBond + 1);
  let bondMilestoneText: string | undefined;

  if (st.lugiaBond >= 3 && !st.lugiaBondClaimed.includes(3)) {
    st.lugiaBondClaimed.push(3);
    gameStore.addBagItem('water_stone', 1);
    bondMilestoneText = 'Bond Lv.3 Gift: +1× Water Stone!';
  } else if (st.lugiaBond >= 5 && !st.lugiaBondClaimed.includes(5)) {
    st.lugiaBondClaimed.push(5);
    gameStore.addBagItem('star_piece', 1);
    bondMilestoneText = 'Max Bond Lv.5 Gift: +1× Star Piece!';
  }

  saveWhirlIslesState(st);
  gameStore.boostLeadFriendship(6);
  gameStore.addMoney(160);
  sfx.catchSuccess();

  return {
    alreadyOffered: false,
    bondMilestoneText,
    message: `SILVER FEATHER OFFERING ACCEPTED! 100% Party Heal, Lead Bond +6, Lugia Bond ${st.lugiaBond}/5 & +₽160!${bondMilestoneText ? ` ${bondMilestoneText}` : ''}`,
    state: st,
  };
}

export function claimLugiaTidePearlGift(rng: () => number = Math.random): {
  ok: boolean;
  message: string;
  state: WhirlIslesState;
} {
  const st = loadWhirlIslesState();
  const today = getTodayStamp();

  if (st.lugiaBond < 1) {
    sfx.bump();
    return {
      ok: false,
      message: 'Offer a Silver Feather to Lugia first (reach Bond Lv.1+) to unlock daily Tide Pearl Gifts!',
      state: st,
    };
  }
  if (st.lugiaGiftDate === today) {
    sfx.blip();
    return {
      ok: false,
      message: 'Today’s Lugia Tide Pearl Gift was already collected! Return tomorrow for more ocean relics.',
      state: st,
    };
  }

  st.lugiaGiftDate = today;
  st.dailyTasksToday.blessing = true;

  let giftLabel = '';
  if (st.lugiaBond >= 4 && rng() < 0.45) {
    gameStore.addBagItem('water_stone', 1);
    giftLabel = '+1× Water Stone';
  } else if (st.lugiaBond >= 3) {
    gameStore.addBagItem('star_piece', 1);
    giftLabel = '+1× Star Piece';
  } else {
    const roll = rng();
    if (roll < 0.45) {
      gameStore.addBagItem('netball', 2);
      giftLabel = '+2× Net Balls';
    } else if (roll < 0.78) {
      gameStore.addBagItem('pearl', 1);
      giftLabel = '+1× Lustrous Pearl';
    } else {
      gameStore.addBagItem('heart_scale', 1);
      giftLabel = '+1× Heart Scale';
    }
  }

  saveWhirlIslesState(st);
  sfx.catchSuccess();
  return {
    ok: true,
    message: `TIDE PEARL GIFT! Guardian Lugia surfaced with ${giftLabel}! (Bond Lv.${st.lugiaBond}/5)`,
    state: st,
  };
}

export function attuneOceanCurrent(buffId: WhirlCurrentBuffId): {
  ok: boolean;
  spec: WhirlCurrentBuffSpec;
  message: string;
  state: WhirlIslesState;
} {
  const spec = WHIRL_CURRENT_BUFFS.find((b) => b.id === buffId) || WHIRL_CURRENT_BUFFS[0];
  const st = loadWhirlIslesState();
  const today = getTodayStamp();

  if (st.currentBuffDate === today) {
    sfx.blip();
    return {
      ok: false,
      spec,
      message: `Today’s Ocean Current Resonance (${st.lastCurrentBuffId || spec.title}) is already attuned! Return tomorrow.`,
      state: st,
    };
  }

  st.currentBuffDate = today;
  st.lastCurrentBuffId = spec.id;
  st.dailyTasksToday.blessing = true;
  saveWhirlIslesState(st);

  gameStore.extendBuff(spec.buffKey, 15 * 60 * 1000);
  gameStore.addMoney(spec.rewardMoney);
  gameStore.addBagItem(spec.bonusItem.bagKey, spec.bonusItem.qty);
  gameStore.boostLeadFriendship(spec.friendshipBoost);
  sfx.catchSuccess();

  return {
    ok: true,
    spec,
    message: `${spec.title.toUpperCase()}! Activated ${spec.buffLabel}, +₽${spec.rewardMoney}, +${spec.bonusItem.qty}× ${spec.bonusItem.name} & Lead Bond +${spec.friendshipBoost}!`,
    state: st,
  };
}

export function scanWhirlCavernEcho(rng: () => number = Math.random): {
  ok: boolean;
  encounter?: WhirlCavernEncounterSpec;
  message: string;
  state: WhirlIslesState;
} {
  const st = loadWhirlIslesState();
  const today = getTodayStamp();

  if (st.pendingEchoSpeciesId) {
    const existing =
      WHIRL_CAVERN_ENCOUNTERS.find((e) => e.id === st.pendingEchoSpeciesId) ||
      WHIRL_CAVERN_ENCOUNTERS[0];
    sfx.select();
    return {
      ok: true,
      encounter: existing,
      message: `A Cavern Echo already lingers! Wild ${existing.name} waits in the basin — click BATTLE ECHO!`,
      state: st,
    };
  }

  if (st.echoScanDate === today) {
    sfx.blip();
    return {
      ok: false,
      message: 'Today’s free Cavern Echo Scan was used — clear any Tidal Bell wave with 2+ Gold strikes or beat Abyssal Maelstrom to draw another!',
      state: st,
    };
  }

  const picked = rollCavernEchoSpecies(false, rng);
  st.echoScanDate = today;
  st.pendingEchoSpeciesId = picked.id;
  st.pendingEchoFromMaelstrom = false;
  saveWhirlIslesState(st);
  sfx.encounter();

  return {
    ok: true,
    encounter: picked,
    message: `CAVERN ECHO DETECTED! Wild ${picked.name} surfaced inside Whirl Isles — click BATTLE ECHO!`,
    state: st,
  };
}

export function buildWhirlCavernEncounterDetail(
  speciesId: string,
  leadLevel = 24,
  fromMaelstrom = false
) {
  const spec =
    WHIRL_CAVERN_ENCOUNTERS.find((e) => e.id === speciesId) ||
    WHIRL_CAVERN_ENCOUNTERS[0];
  const forcedLevel = Math.max(
    18,
    Math.min(46, Math.round(leadLevel * (fromMaelstrom ? 1.04 : 0.96)))
  );
  return {
    habitat: 'static' as const,
    superRod: fromMaelstrom || spec.rarity === 'epic',
    zoneName: fromMaelstrom ? 'Whirl Abyssal Maelstrom' : 'Whirl Islands Cavern',
    zoneIcon: '🌀',
    forcedLevel,
    forcedSpecies: {
      id: spec.id,
      name: spec.name,
      type: spec.type,
      rarity: spec.rarity,
      colors: spec.colors,
      blurb: spec.blurb,
    },
  };
}

export function consumePendingWhirlEncounter(): WhirlIslesState {
  const st = loadWhirlIslesState();
  st.pendingEchoSpeciesId = '';
  st.pendingEchoFromMaelstrom = false;
  st.echoesEncounteredTotal += 1;
  st.dailyTasksToday.trial = true;
  saveWhirlIslesState(st);
  return st;
}

export function exchangeWhirlRelic(recipeId: string): {
  ok: boolean;
  message: string;
  state: WhirlIslesState;
} {
  const recipe = WHIRL_PEARL_EXCHANGES.find((r) => r.id === recipeId);
  const st = loadWhirlIslesState();
  if (!recipe) {
    return { ok: false, message: 'Tidal Altar exchange recipe not found.', state: st };
  }

  const bag = gameStore.getState().bag;
  for (const inp of recipe.inputs) {
    if ((bag[inp.bagKey] || 0) < inp.qty) {
      sfx.bump();
      return {
        ok: false,
        message: `Need ${inp.qty}× ${inp.name} (have ${bag[inp.bagKey] || 0}) for ${recipe.name}!`,
        state: st,
      };
    }
  }

  for (const inp of recipe.inputs) {
    for (let i = 0; i < inp.qty; i++) {
      gameStore.useBagItem(inp.bagKey);
    }
  }
  for (const out of recipe.outputs) {
    gameStore.addBagItem(out.bagKey, out.qty);
  }

  st.exchangesTotal += 1;
  st.dailyTasksToday.blessing = true;
  saveWhirlIslesState(st);
  sfx.catchSuccess();

  return {
    ok: true,
    message: `TIDAL ALTAR EXCHANGE! Created ${recipe.name} — added to Bag!`,
    state: st,
  };
}

export function recordWhirlExpeditionVisit(destId: string): WhirlIslesState {
  const st = loadWhirlIslesState();
  if (!st.expeditionsVisited.includes(destId)) {
    st.expeditionsVisited = [...st.expeditionsVisited, destId];
    saveWhirlIslesState(st);
  }
  return st;
}

export function useTidalSpringPool(): {
  dailyFriendship: boolean;
  message: string;
  state: WhirlIslesState;
} {
  const st = loadWhirlIslesState();
  const today = getTodayStamp();
  st.dailyTasksToday.blessing = true;
  gameStore.healAllParty();

  let dailyFriendship = false;
  if (st.springDate !== today) {
    st.springDate = today;
    dailyFriendship = true;
    const partyLen = gameStore.getState().party.length;
    for (let i = 0; i < partyLen; i++) {
      gameStore.boostPartyFriendship(i, 4);
    }
  }
  saveWhirlIslesState(st);
  sfx.heal();

  return {
    dailyFriendship,
    message: dailyFriendship
      ? 'SILVER TIDE-SPRING POOL! Full 100% Party HP restored & +4 All-Party Friendship!'
      : 'SILVER TIDE-SPRING POOL! Full 100% Party HP restored.',
    state: st,
  };
}

export function computeWhirlDiscountPct(tier: 'pilgrim' | 'mariner' | 'warden' | 'sovereign'): number {
  if (tier === 'sovereign') return 15;
  if (tier === 'warden') return 10;
  if (tier === 'mariner') return 5;
  return 0;
}

export function getWhirlVoyagerRank(input: {
  whirlCleared: boolean;
  lugiaBond: number;
  sanctumWins: number;
  tidesCalmedTotal: number;
}): {
  title: string;
  tier: 'pilgrim' | 'mariner' | 'warden' | 'sovereign';
  points: number;
  nextPoints: number;
  discountPct: number;
  badgeColor: string;
} {
  const points =
    (input.whirlCleared ? 4 : 0) +
    input.lugiaBond +
    input.sanctumWins * 2 +
    Math.min(8, input.tidesCalmedTotal);

  if (points >= 14) {
    return {
      title: 'Sea Sovereign',
      tier: 'sovereign',
      points,
      nextPoints: 14,
      discountPct: computeWhirlDiscountPct('sovereign'),
      badgeColor: '#0369a1',
    };
  }
  if (points >= 8) {
    return {
      title: 'Tidal Warden',
      tier: 'warden',
      points,
      nextPoints: 14,
      discountPct: computeWhirlDiscountPct('warden'),
      badgeColor: '#0284c7',
    };
  }
  if (points >= 3) {
    return {
      title: 'Silver Mariner',
      tier: 'mariner',
      points,
      nextPoints: 8,
      discountPct: computeWhirlDiscountPct('mariner'),
      badgeColor: '#1d4ed8',
    };
  }
  return {
    title: 'Tide Pilgrim',
    tier: 'pilgrim',
    points,
    nextPoints: 3,
    discountPct: computeWhirlDiscountPct('pilgrim'),
    badgeColor: '#64748b',
  };
}

export function buyWhirlIslesItem(itemId: string, discountPct: number): { ok: boolean; message: string } {
  const item = WHIRL_ISLES_SHOP.find((it) => it.id === itemId);
  if (!item) return { ok: false, message: 'Sea-Cave counter item not found.' };

  const mult = Math.max(0.75, 1 - Math.max(0, discountPct) / 100);
  const finalCost = Math.max(1, Math.round(item.baseCost * mult));

  if (item.currency === 'money') {
    if (!gameStore.spendMoney(finalCost)) {
      sfx.bump();
      return { ok: false, message: `Not enough Pokédollars! Need ₽${finalCost}.` };
    }
  } else {
    if (!gameStore.spendBp(finalCost)) {
      sfx.bump();
      return { ok: false, message: `Not enough BP! Need ${finalCost} BP.` };
    }
  }

  gameStore.addBagItem(item.bagKey, item.qty);
  sfx.catchSuccess();
  return {
    ok: true,
    message: `Acquired ${item.name} for ${item.currency === 'money' ? `₽${finalCost}` : `${finalCost} BP`}! Added to Bag.`,
  };
}

export function claimWhirlDailyStamp(): { ok: boolean; alreadyClaimed: boolean; message: string } {
  const st = loadWhirlIslesState();
  if (st.dailyStampClaimed) {
    sfx.blip();
    return {
      ok: false,
      alreadyClaimed: true,
      message: "Today's Whirl Isles 3/3 Stamp Card bonus (+₽300 & +5 BP) was already claimed! Return tomorrow.",
    };
  }
  const doneCount =
    (st.dailyTasksToday.blessing ? 1 : 0) +
    (st.dailyTasksToday.tide ? 1 : 0) +
    (st.dailyTasksToday.trial ? 1 : 0);
  if (doneCount < 3) {
    sfx.bump();
    return {
      ok: false,
      alreadyClaimed: false,
      message: `Whirl Stamp Card (${doneCount}/3): receive an Ocean Blessing, calm a Tidal Wave, and finish a Sanctum Trial today!`,
    };
  }

  st.dailyStampClaimed = true;
  saveWhirlIslesState(st);
  gameStore.addMoney(300);
  gameStore.addBp(5);
  sfx.catchSuccess();
  return {
    ok: true,
    alreadyClaimed: false,
    message: '3/3 WHIRL ISLES STAMP COMPLETE! Awarded +₽300 & +5 BP!',
  };
}

export function recordWhirlIslesWin(kind: 'whirl' | 'kimono' | 'abyss'): {
  message: string;
  state: WhirlIslesState;
} {
  const st = loadWhirlIslesState();
  st.sanctumWins += 1;
  st.dailyTasksToday.trial = true;
  if (kind === 'abyss') {
    st.abyssCleared = true;
    gameStore.addBp(18);
  } else if (kind === 'kimono') {
    gameStore.addBp(14);
  }
  saveWhirlIslesState(st);

  return {
    message:
      kind === 'abyss'
        ? 'ABYSSAL SOVEREIGN 3V3 CONQUERED! Awarded +₽680, +18 BP & Heart Scale — Wild Kyogre Summon unlocked!'
        : kind === 'kimono'
          ? 'KIMONO ELDER KURA 3V3 DEFEATED! Awarded +₽580 & +14 BP!'
          : 'Whirl Sanctum Trial won! The Silver Wing Altar glows serenely.',
    state: st,
  };
}

export function buildWhirlKimonoTrainer(leadLevel = 26): RouteTrainer {
  const lvl = Math.max(22, Math.min(46, Math.round(leadLevel)));
  return {
    id: WHIRL_KIMONO_TRAINER_ID,
    name: 'Kimono Elder Kura',
    title: 'Ecruteak Silver 3v3',
    x: 5,
    y: 3,
    facing: 'down',
    sightRange: 0,
    shirtColor: '#0c4a6e',
    hairColor: '#e2e8f0',
    capColor: '#38bdf8',
    npcSpriteId: 'lugia',
    introLine: 'KIMONO ELDER KURA RINGS THE TIDAL BELL! "Only waves in harmony with your party can stir Lugia’s Silver Wing!"',
    defeatLine: 'Magnificent composure! The whirlpools shimmer with crystal clarity!',
    rewardMoney: 580,
    rewardXp: 230,
    arenaTheme: 'water',
    rewardBond: 6,
    bonusHeartScale: true,
    skipDefeatedMark: true,
    allowRetreat: true,
    retreatLine: 'Kura bows quietly beside the Deep-Sea Abyss Chart.',
    defeatHealLine: 'Warm mineral water from the Tide-Spring restores your party.',
    vaultRewardTag: '+₽580 & +14 BP + Heart Scale',
    team: [
      {
        name: "Kura's Samurott",
        critterId: 'samurott',
        type: 'Water',
        level: lvl,
        hp: 108 + lvl * 4,
        color: '#0284c7',
        moves: ['razor_shell', 'hydro_cannon', 'surf', 'ice_beam'],
      },
      {
        name: "Kura's Empoleon",
        critterId: 'empoleon',
        type: 'Water',
        level: Math.min(46, lvl + 1),
        hp: 116 + (lvl + 1) * 4,
        color: '#1d4ed8',
        moves: ['surf', 'iron_head', 'ice_beam', 'hydro_pump'],
      },
      {
        name: 'Silver Wing Lugia',
        critterId: 'lugia',
        type: 'Psychic',
        level: Math.min(48, lvl + 2),
        hp: 130 + (lvl + 2) * 5,
        color: '#7dd3fc',
        moves: ['aeroblast', 'psychic', 'surf', 'ice_beam'],
      },
    ],
  };
}

export function buildWhirlAbyssTrainer(leadLevel = 28): RouteTrainer {
  const lvl = Math.max(24, Math.min(48, Math.round(leadLevel)));
  return {
    id: WHIRL_ABYSS_TRAINER_ID,
    name: 'Abyssal Sovereigns',
    title: 'Whirl Trench 3v3',
    x: 9,
    y: 7,
    facing: 'down',
    sightRange: 0,
    shirtColor: '#075985',
    hairColor: '#7dd3fc',
    capColor: '#0284c7',
    npcSpriteId: 'kyogre',
    introLine: 'THE ABYSSAL TRENCH SURGES! "Lugia and Kyogre converge atop the Silver Tide Cavern!"',
    defeatLine: 'Every whirlpool settles into still sapphire glass before your team!',
    rewardMoney: 680,
    rewardXp: 260,
    arenaTheme: 'water',
    rewardBond: 7,
    bonusHeartScale: true,
    skipDefeatedMark: true,
    allowRetreat: true,
    retreatLine: 'The deep-sea swell subsides gently beneath the cavern floor.',
    defeatHealLine: 'Luminous Silver Spring water restores your party.',
    vaultRewardTag: '+₽680 & +18 BP + Heart Scale',
    team: [
      {
        name: 'Tidal Gyarados',
        critterId: 'gyarados',
        type: 'Water',
        level: lvl,
        hp: 118 + lvl * 4,
        color: '#2563eb',
        moves: ['hydro_pump', 'crunch', 'ice_beam', 'dragon_pulse'],
      },
      {
        name: 'Guardian Lugia',
        critterId: 'lugia',
        type: 'Psychic',
        level: Math.min(49, lvl + 1),
        hp: 128 + (lvl + 1) * 4,
        color: '#bae6fd',
        moves: ['aeroblast', 'psychic', 'surf', 'ice_beam'],
      },
      {
        name: 'Abyssal Kyogre',
        critterId: 'kyogre',
        type: 'Water',
        level: Math.min(50, lvl + 2),
        hp: 138 + (lvl + 2) * 5,
        color: '#0284c7',
        moves: ['origin_pulse', 'hydro_pump', 'ice_beam', 'thunderbolt'],
      },
    ],
  };
}
