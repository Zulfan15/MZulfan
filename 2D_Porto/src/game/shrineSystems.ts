import { gameStore, type BagItemKey } from './store';
import { sfx } from './sfx';
import type { RouteTrainer } from './pokemonRpgData';

export const SHRINE_STATE_KEY = 'town:shrine_v1';
export const SHRINE_MASTER_TRAINER_ID = 'quest-ilex-shrine-master';
export const SHRINE_DAILY_CHIME_LIMIT = 4;

export type ShrineBellId = 'leaf' | 'breeze' | 'moon' | 'gold';
export type ShrineChimeTierId = 'novice_breeze' | 'forest_gale' | 'timeless_echo';
export type ShrineDailyTaskId = 'blessing' | 'chime' | 'trial';

export interface ShrineState {
  celebiCareDate: string;
  celebiGiftDate: string;
  celebiBond: number;
  celebiBondClaimed: number[];
  omikujiDate: string;
  lastOmikujiId: string;
  basinDate: string;
  shrineWins: number;
  chimesClearedTotal: number;
  chimesClearedToday: number;
  chimesDate: string;
  chimeBonusDate: string;
  chimeStreak: number;
  bestChimeStreak: number;
  offeringsMadeTotal: number;
  forestCallDate: string;
  spiritsEncounteredTotal: number;
  pendingSpiritSpeciesId: string;
  pendingSpiritFromSymphony: boolean;
  pilgrimageVisited: string[];
  dailyStampDate: string;
  dailyStampClaimed: boolean;
  dailyTasksToday: {
    blessing: boolean;
    chime: boolean;
    trial: boolean;
  };
}

export interface ShrineBellSpec {
  id: ShrineBellId;
  label: string;
  note: string;
  color: string;
  freqHz: number;
}

export const SHRINE_CHIME_BELLS: readonly ShrineBellSpec[] = [
  { id: 'leaf', label: 'Leaf Bell', note: 'C5 · Cedar', color: '#16a34a', freqHz: 523.25 },
  { id: 'breeze', label: 'Breeze Bell', note: 'D5 · Wind', color: '#0ea5e9', freqHz: 587.33 },
  { id: 'moon', label: 'Moon Bell', note: 'E5 · Mist', color: '#8b5cf6', freqHz: 659.25 },
  { id: 'gold', label: 'GS Bell', note: 'G5 · Gold', color: '#d97706', freqHz: 783.99 },
];

export interface ShrineChimeTierSpec {
  id: ShrineChimeTierId;
  name: string;
  length: number;
  rewardMoney: number;
  rewardBp: number;
  bonusItem?: { bagKey: BagItemKey; name: string; qty: number; firstPerDay?: boolean };
  desc: string;
}

export const SHRINE_CHIME_TIERS: readonly ShrineChimeTierSpec[] = [
  {
    id: 'novice_breeze',
    name: '3-Chime Breeze',
    length: 3,
    rewardMoney: 100,
    rewardBp: 2,
    desc: 'Listen & echo 3 sacred wind-chimes (+₽100 & +2 BP).',
  },
  {
    id: 'forest_gale',
    name: '4-Chime Forest Gale',
    length: 4,
    rewardMoney: 160,
    rewardBp: 4,
    bonusItem: { bagKey: 'sitrus_berry', name: 'Sitrus Berry', qty: 1, firstPerDay: true },
    desc: '4-note woodland ritual (+₽160, +4 BP & daily Sitrus Berry + summons Spirit!).',
  },
  {
    id: 'timeless_echo',
    name: '5-Chime Timeless Echo',
    length: 5,
    rewardMoney: 260,
    rewardBp: 6,
    bonusItem: { bagKey: 'luxuryball', name: 'Luxury Ball', qty: 1, firstPerDay: true },
    desc: '5-note GS Time-Chime symphony (+₽260, +6 BP, Luxury Ball & rare Spirit!).',
  },
];

export interface ShrineOmikujiSlip {
  id: 'daikichi' | 'chukichi' | 'kichi';
  rankTitle: string;
  blessing: string;
  buffLabel: string;
  buffKey: 'shinyBoostUntil' | 'xpBoostUntil' | 'speedBoostUntil';
  rewardMoney: number;
  bonusItem: { bagKey: BagItemKey; name: string; qty: number };
  friendshipBoost: number;
}

export const SHRINE_OMIKUJI_SLIPS: readonly ShrineOmikujiSlip[] = [
  {
    id: 'daikichi',
    rankTitle: 'DAI-KICHI · GREAT BLESSING',
    blessing: 'Golden sunlight parts the Ilex canopy—rare Pokémon & shiny encounters draw near!',
    buffLabel: '+15m Shiny Shrine Blessing',
    buffKey: 'shinyBoostUntil',
    rewardMoney: 260,
    bonusItem: { bagKey: 'heart_scale', name: 'Heart Scale', qty: 1 },
    friendshipBoost: 5,
  },
  {
    id: 'chukichi',
    rankTitle: 'CHU-KICHI · VERDANT LUCK',
    blessing: 'Warm cedar winds strengthen bond & battle XP across every route in Town.',
    buffLabel: '+15m Sacred XP Boost',
    buffKey: 'xpBoostUntil',
    rewardMoney: 180,
    bonusItem: { bagKey: 'sitrus_berry', name: 'Sitrus Berry', qty: 2 },
    friendshipBoost: 4,
  },
  {
    id: 'kichi',
    rankTitle: 'KICHI · GENTLE BREEZE',
    blessing: 'Peaceful chimes speed your steps from Whirl Isles to Mt. Coronet.',
    buffLabel: '+15m Forest Gale Speed',
    buffKey: 'speedBoostUntil',
    rewardMoney: 140,
    bonusItem: { bagKey: 'quickball', name: 'Quick Ball', qty: 1 },
    friendshipBoost: 3,
  },
];

export interface ShrineOfferingRecipe {
  id: string;
  name: string;
  desc: string;
  inputs: ReadonlyArray<{ bagKey: BagItemKey; name: string; iconKey: string; qty: number }>;
  outputs: ReadonlyArray<{ bagKey: BagItemKey; name: string; iconKey: string; qty: number }>;
}

export const SHRINE_OFFERINGS: readonly ShrineOfferingRecipe[] = [
  {
    id: 'offer_sitrus',
    name: 'Sitrus Berry ×2',
    desc: 'Bless 3 Oran Berries in Temizuya spring water to ripen 2 Sitrus Berries.',
    inputs: [{ bagKey: 'oran_berry', name: 'Oran Berry', iconKey: 'oran_berry', qty: 3 }],
    outputs: [{ bagKey: 'sitrus_berry', name: 'Sitrus Berry', iconKey: 'sitrus_berry', qty: 2 }],
  },
  {
    id: 'offer_sakura_set',
    name: 'Sakura Poffin + Premier Ball',
    desc: 'Offer 2 Sitrus Berries at the Torii gate for a Sweet Sakura Poffin & Premier Ball.',
    inputs: [{ bagKey: 'sitrus_berry', name: 'Sitrus Berry', iconKey: 'sitrus_berry', qty: 2 }],
    outputs: [
      { bagKey: 'poffin_sweet', name: 'Sweet Sakura Poffin', iconKey: 'poffin_sweet', qty: 1 },
      { bagKey: 'premierball', name: 'Premier Ball', iconKey: 'premierball', qty: 1 },
    ],
  },
  {
    id: 'offer_luxury_pack',
    name: 'Luxury Ball ×2',
    desc: 'Pair 1 Lustrous Pearl + 1 Heart Scale for 2 gold-rimmed Johto Luxury Balls.',
    inputs: [
      { bagKey: 'pearl', name: 'Lustrous Pearl', iconKey: 'pearl', qty: 1 },
      { bagKey: 'heart_scale', name: 'Heart Scale', iconKey: 'heart_scale', qty: 1 },
    ],
    outputs: [{ bagKey: 'luxuryball', name: 'Luxury Ball', iconKey: 'luxuryball', qty: 2 }],
  },
  {
    id: 'offer_dawn_relic',
    name: 'Dawn Stone + Quick Ball ×2',
    desc: 'Offer 1 Star Piece to the GS Altar for a luminous Dawn Stone & 2 Quick Balls.',
    inputs: [{ bagKey: 'star_piece', name: 'Star Piece', iconKey: 'star_piece', qty: 1 }],
    outputs: [
      { bagKey: 'dawn_stone', name: 'Dawn Stone', iconKey: 'dawn_stone', qty: 1 },
      { bagKey: 'quickball', name: 'Quick Ball', iconKey: 'quickball', qty: 2 },
    ],
  },
];

export interface ShrineSpiritSpec {
  id: string;
  name: string;
  type: string;
  secondaryType?: string;
  rarity: 'rare' | 'epic';
  colors: [string, string];
  blurb: string;
}

export const SHRINE_FOREST_SPIRITS: readonly ShrineSpiritSpec[] = [
  {
    id: 'pikachu',
    name: 'Ilex Pikachu',
    type: 'Electric',
    rarity: 'rare',
    colors: ['#facc15', '#ea580c'],
    blurb: 'Drawn to resonant cedar chimes echoing beneath the sacred Torii eaves.',
  },
  {
    id: 'dratini',
    name: 'Spring Dratini',
    type: 'Dragon',
    rarity: 'rare',
    colors: ['#38bdf8', '#e0f2fe'],
    blurb: 'Appears near the mossy Temizuya spring when purified cedar chimes ring clear.',
  },
  {
    id: 'lucario',
    name: 'Aura Lucario',
    type: 'Fighting',
    secondaryType: 'Steel',
    rarity: 'rare',
    colors: ['#2563eb', '#1e293b'],
    blurb: 'Meditates silently by the Ilex moss stones, answering disciplined chime rhythms.',
  },
  {
    id: 'gardevoir',
    name: 'Shrine Gardevoir',
    type: 'Psychic',
    secondaryType: 'Fairy',
    rarity: 'epic',
    colors: ['#22c55e', '#f8fafc'],
    blurb: 'Sworn protector of Maiden Sayo’s bell sanctuary.',
  },
  {
    id: 'latias',
    name: 'Eon Latias',
    type: 'Dragon',
    secondaryType: 'Psychic',
    rarity: 'epic',
    colors: ['#ef4444', '#f8fafc'],
    blurb: 'A graceful Eon wanderer drawn out of the twilight sky by a 5-Chime GS Symphony!',
  },
];

export interface ShrinePilgrimageDest {
  id: string;
  name: string;
  coordsLabel: string;
  x: number;
  y: number;
  btnClass: string;
}

export const SHRINE_PILGRIMAGE_DESTS: readonly ShrinePilgrimageDest[] = [
  { id: 'ilex', name: 'Ilex Torii', coordsLabel: '(68, 94)', x: 68, y: 94, btnClass: 'pkm-btn--green' },
  { id: 'coronet', name: 'Coronet Torii', coordsLabel: '(87, 16)', x: 87, y: 16, btnClass: 'pkm-btn--red' },
  { id: 'sakura', name: 'Sakura Isle', coordsLabel: '(83, 61)', x: 83, y: 61, btnClass: 'pkm-btn--teal' },
  { id: 'spear', name: 'Spear Pillar', coordsLabel: '(87, 12)', x: 87, y: 12, btnClass: 'pkm-btn--gold' },
];

export interface ShrineShopItem {
  id: string;
  bagKey: BagItemKey;
  qty: number;
  name: string;
  iconKey: string;
  currency: 'money' | 'bp';
  baseCost: number;
  desc: string;
}

export const SHRINE_AMULET_SHOP: readonly ShrineShopItem[] = [
  {
    id: 'shrine_luxuryball',
    bagKey: 'luxuryball',
    qty: 3,
    name: 'Luxury Ball ×3',
    iconKey: 'luxuryball',
    currency: 'money',
    baseCost: 540,
    desc: 'Gold-trim Johto Poké Ball that raises Friendship faster.',
  },
  {
    id: 'shrine_quickball',
    bagKey: 'quickball',
    qty: 3,
    name: 'Quick Ball ×3',
    iconKey: 'quickball',
    currency: 'money',
    baseCost: 500,
    desc: 'High Turn-1 catch boost when encountering Roaming Celebi!',
  },
  {
    id: 'shrine_premierball',
    bagKey: 'premierball',
    qty: 3,
    name: 'Premier Ball ×3',
    iconKey: 'premierball',
    currency: 'money',
    baseCost: 360,
    desc: 'Commemorative white ceremonial ball blessed at Ilex Torii.',
  },
  {
    id: 'shrine_sitrus',
    bagKey: 'sitrus_berry',
    qty: 3,
    name: 'Sitrus Berry ×3',
    iconKey: 'sitrus_berry',
    currency: 'money',
    baseCost: 260,
    desc: 'Crisp orchard berry packed with healing vitality.',
  },
  {
    id: 'shrine_poffin_sweet',
    bagKey: 'poffin_sweet',
    qty: 2,
    name: 'Sweet Sakura Poffin ×2',
    iconKey: 'poffin_sweet',
    currency: 'money',
    baseCost: 220,
    desc: 'Delicate sweet offering adored by Celebi & Gardevoir.',
  },
  {
    id: 'shrine_full_restore',
    bagKey: 'full_restore',
    qty: 2,
    name: 'Full Restore ×2',
    iconKey: 'full_restore',
    currency: 'money',
    baseCost: 500,
    desc: 'Completely heals HP & purifies all status ailments.',
  },
  {
    id: 'shrine_dawn_stone',
    bagKey: 'dawn_stone',
    qty: 1,
    name: 'Dawn Stone',
    iconKey: 'dawn_stone',
    currency: 'bp',
    baseCost: 14,
    desc: 'Luminous emerald-cyan stone resonating with Ralts evolutions.',
  },
  {
    id: 'shrine_heart_scale',
    bagKey: 'heart_scale',
    qty: 1,
    name: 'Heart Scale',
    iconKey: 'heart_scale',
    currency: 'bp',
    baseCost: 8,
    desc: 'Iridescent scale prized by Ecruteak kimono dancers.',
  },
];

function getTodayStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const DEFAULT_SHRINE_STATE: ShrineState = {
  celebiCareDate: '',
  celebiGiftDate: '',
  celebiBond: 0,
  celebiBondClaimed: [],
  omikujiDate: '',
  lastOmikujiId: '',
  basinDate: '',
  shrineWins: 0,
  chimesClearedTotal: 0,
  chimesClearedToday: 0,
  chimesDate: '',
  chimeBonusDate: '',
  chimeStreak: 0,
  bestChimeStreak: 0,
  offeringsMadeTotal: 0,
  forestCallDate: '',
  spiritsEncounteredTotal: 0,
  pendingSpiritSpeciesId: '',
  pendingSpiritFromSymphony: false,
  pilgrimageVisited: [],
  dailyStampDate: '',
  dailyStampClaimed: false,
  dailyTasksToday: {
    blessing: false,
    chime: false,
    trial: false,
  },
};

function freshDefaultShrineState(): ShrineState {
  return {
    ...DEFAULT_SHRINE_STATE,
    celebiBondClaimed: [],
    pilgrimageVisited: [],
    dailyTasksToday: { blessing: false, chime: false, trial: false },
  };
}

function normalizeDailyRollovers(st: ShrineState): ShrineState {
  const today = getTodayStamp();
  if (st.chimesDate !== today) {
    st.chimesDate = today;
    st.chimesClearedToday = 0;
  }
  if (st.dailyStampDate !== today) {
    st.dailyStampDate = today;
    st.dailyStampClaimed = false;
    st.dailyTasksToday = { blessing: false, chime: false, trial: false };
  }
  return st;
}

export function loadShrineState(): ShrineState {
  if (typeof window === 'undefined') {
    return normalizeDailyRollovers(freshDefaultShrineState());
  }
  try {
    const raw = window.localStorage.getItem(SHRINE_STATE_KEY);
    if (!raw) return normalizeDailyRollovers(freshDefaultShrineState());
    const parsed = JSON.parse(raw) as Partial<ShrineState>;
    const hydrated: ShrineState = {
      ...DEFAULT_SHRINE_STATE,
      ...parsed,
      celebiGiftDate: typeof parsed.celebiGiftDate === 'string' ? parsed.celebiGiftDate : '',
      celebiBond: typeof parsed.celebiBond === 'number' ? Math.max(0, Math.min(5, parsed.celebiBond)) : 0,
      celebiBondClaimed: Array.isArray(parsed.celebiBondClaimed) ? parsed.celebiBondClaimed : [],
      shrineWins: typeof parsed.shrineWins === 'number' ? parsed.shrineWins : 0,
      chimesClearedTotal: typeof parsed.chimesClearedTotal === 'number' ? parsed.chimesClearedTotal : 0,
      chimesClearedToday: typeof parsed.chimesClearedToday === 'number' ? parsed.chimesClearedToday : 0,
      chimeStreak: typeof parsed.chimeStreak === 'number' ? Math.max(0, parsed.chimeStreak) : 0,
      bestChimeStreak: typeof parsed.bestChimeStreak === 'number' ? Math.max(0, parsed.bestChimeStreak) : 0,
      offeringsMadeTotal: typeof parsed.offeringsMadeTotal === 'number' ? Math.max(0, parsed.offeringsMadeTotal) : 0,
      forestCallDate: typeof parsed.forestCallDate === 'string' ? parsed.forestCallDate : '',
      spiritsEncounteredTotal: typeof parsed.spiritsEncounteredTotal === 'number' ? Math.max(0, parsed.spiritsEncounteredTotal) : 0,
      pendingSpiritSpeciesId: typeof parsed.pendingSpiritSpeciesId === 'string' ? parsed.pendingSpiritSpeciesId : '',
      pendingSpiritFromSymphony: Boolean(parsed.pendingSpiritFromSymphony),
      pilgrimageVisited: Array.isArray(parsed.pilgrimageVisited) ? parsed.pilgrimageVisited : [],
      dailyStampClaimed: Boolean(parsed.dailyStampClaimed),
      dailyTasksToday: {
        blessing: Boolean(parsed.dailyTasksToday?.blessing),
        chime: Boolean(parsed.dailyTasksToday?.chime),
        trial: Boolean(parsed.dailyTasksToday?.trial),
      },
    };
    return normalizeDailyRollovers(hydrated);
  } catch {
    return normalizeDailyRollovers(freshDefaultShrineState());
  }
}

export function saveShrineState(next: ShrineState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SHRINE_STATE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent('town:shrine-updated', { detail: next }));
}

export function markShrineDailyTask(taskId: ShrineDailyTaskId): ShrineState {
  const st = loadShrineState();
  if (!st.dailyTasksToday[taskId]) {
    st.dailyTasksToday[taskId] = true;
    saveShrineState(st);
  }
  return st;
}

export function generateChimeMelody(length: number, rng: () => number = Math.random): ShrineBellId[] {
  const count = Math.max(1, Math.min(8, Math.round(length)));
  const out: ShrineBellId[] = [];
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(Math.max(0, Math.min(0.9999, rng())) * SHRINE_CHIME_BELLS.length);
    out.push(SHRINE_CHIME_BELLS[idx].id);
  }
  return out;
}

export function evaluateChimeMelody(
  played: readonly ShrineBellId[],
  target: readonly ShrineBellId[]
): { matched: boolean; correctPrefix: boolean; correctCount: number } {
  let correctCount = 0;
  for (let i = 0; i < played.length && i < target.length; i++) {
    if (played[i] === target[i]) {
      correctCount += 1;
    } else {
      return { matched: false, correctPrefix: false, correctCount };
    }
  }
  const matched = played.length === target.length && correctCount === target.length;
  return { matched, correctPrefix: true, correctCount };
}

export function recordChimeRitualMiss(): ShrineState {
  const st = loadShrineState();
  st.chimeStreak = 0;
  saveShrineState(st);
  return st;
}

function rollForestSpirit(preferEpic: boolean, rng: () => number = Math.random): ShrineSpiritSpec {
  const r = rng();
  if (preferEpic) {
    if (r < 0.45) return SHRINE_FOREST_SPIRITS[4]; // Latias
    if (r < 0.8) return SHRINE_FOREST_SPIRITS[3]; // Gardevoir
    return SHRINE_FOREST_SPIRITS[2]; // Lucario
  }
  if (r < 0.32) return SHRINE_FOREST_SPIRITS[0]; // Pikachu
  if (r < 0.62) return SHRINE_FOREST_SPIRITS[1]; // Dratini
  if (r < 0.86) return SHRINE_FOREST_SPIRITS[2]; // Lucario
  return r < 0.95 ? SHRINE_FOREST_SPIRITS[3] : SHRINE_FOREST_SPIRITS[4];
}

export function recordChimeRitualWin(tierId: ShrineChimeTierId): {
  paidBounty: boolean;
  moneyEarned: number;
  bpEarned: number;
  streak: number;
  spiritTriggeredName?: string;
  bonusItemText: string;
  message: string;
  state: ShrineState;
} {
  const spec = SHRINE_CHIME_TIERS.find((t) => t.id === tierId) || SHRINE_CHIME_TIERS[0];
  const st = loadShrineState();
  const today = getTodayStamp();

  st.chimeStreak += 1;
  if (st.chimeStreak > st.bestChimeStreak) {
    st.bestChimeStreak = st.chimeStreak;
  }
  st.chimesClearedTotal += 1;
  st.dailyTasksToday.chime = true;

  const paidBounty = st.chimesClearedToday < SHRINE_DAILY_CHIME_LIMIT;
  st.chimesClearedToday += 1;

  const streakMult = 1 + Math.min(4, Math.max(0, st.chimeStreak - 1)) * 0.15;
  const moneyEarned = paidBounty ? Math.round(spec.rewardMoney * streakMult) : 0;
  const bpEarned = paidBounty ? spec.rewardBp : 0;
  if (paidBounty) {
    gameStore.addMoney(moneyEarned);
    gameStore.addBp(bpEarned);
  }

  let bonusItemText = '';
  if (spec.bonusItem && st.chimeBonusDate !== today) {
    st.chimeBonusDate = today;
    gameStore.addBagItem(spec.bonusItem.bagKey, spec.bonusItem.qty);
    bonusItemText = ` +${spec.bonusItem.qty}× ${spec.bonusItem.name}!`;
  }

  let spiritTriggeredName: string | undefined;
  if ((tierId === 'forest_gale' || tierId === 'timeless_echo') && !st.pendingSpiritSpeciesId) {
    const picked = rollForestSpirit(tierId === 'timeless_echo');
    st.pendingSpiritSpeciesId = picked.id;
    st.pendingSpiritFromSymphony = tierId === 'timeless_echo';
    spiritTriggeredName = picked.name;
  }

  saveShrineState(st);
  sfx.catchSuccess();

  const streakTag = st.chimeStreak >= 2 ? ` [STREAK ×${st.chimeStreak}]` : '';
  const spiritNote = spiritTriggeredName
    ? ` Wild ${spiritTriggeredName} answered the chime at the Torii Gate!`
    : '';

  return {
    paidBounty,
    moneyEarned,
    bpEarned,
    streak: st.chimeStreak,
    spiritTriggeredName,
    bonusItemText,
    message: paidBounty
      ? `${spec.name.toUpperCase()} RESONATES!${streakTag} +₽${moneyEarned} & +${bpEarned} BP!${bonusItemText}${spiritNote} (${st.chimesClearedToday}/${SHRINE_DAILY_CHIME_LIMIT} daily bounties).`
      : `${spec.name.toUpperCase()} resonated harmoniously!${streakTag}${bonusItemText}${spiritNote} (Daily 4/4 bounty reached — total chimes: ${st.chimesClearedTotal}).`,
    state: st,
  };
}

export function callForestSpirit(rng: () => number = Math.random): {
  ok: boolean;
  spirit?: ShrineSpiritSpec;
  message: string;
  state: ShrineState;
} {
  const st = loadShrineState();
  const today = getTodayStamp();
  if (st.pendingSpiritSpeciesId) {
    const existing =
      SHRINE_FOREST_SPIRITS.find((s) => s.id === st.pendingSpiritSpeciesId) ||
      SHRINE_FOREST_SPIRITS[0];
    sfx.select();
    return {
      ok: true,
      spirit: existing,
      message: `Wild ${existing.name} is already listening by the Torii Gate! Click BATTLE & CATCH to engage!`,
      state: st,
    };
  }
  if (st.forestCallDate === today) {
    sfx.blip();
    return {
      ok: false,
      message: 'Today’s Forest Call was used — complete a 4-Chime Forest Gale or 5-Chime Symphony to draw another Woodland Spirit!',
      state: st,
    };
  }

  const picked = rollForestSpirit(false, rng);
  st.forestCallDate = today;
  st.pendingSpiritSpeciesId = picked.id;
  st.pendingSpiritFromSymphony = false;
  saveShrineState(st);
  sfx.encounter();

  return {
    ok: true,
    spirit: picked,
    message: `SACRED WIND-CHIME CALL! Wild ${picked.name} stepped out from the Ilex mist — click BATTLE & CATCH!`,
    state: st,
  };
}

export function buildShrineSpiritEncounterDetail(
  speciesId: string,
  leadLevel = 22,
  fromSymphony = false
) {
  const spec =
    SHRINE_FOREST_SPIRITS.find((s) => s.id === speciesId) || SHRINE_FOREST_SPIRITS[0];
  const forcedLevel = Math.max(16, Math.min(44, Math.round(leadLevel * (fromSymphony ? 1 : 0.92))));
  return {
    habitat: 'static' as const,
    superRod: fromSymphony || spec.id === 'latias',
    zoneName: 'Sacred Ilex Torii Glade',
    zoneIcon: '🍃',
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

export function consumePendingShrineSpirit(): ShrineState {
  const st = loadShrineState();
  st.pendingSpiritSpeciesId = '';
  st.pendingSpiritFromSymphony = false;
  st.spiritsEncounteredTotal += 1;
  saveShrineState(st);
  return st;
}

export function drawDailyOmikuji(rng: () => number = Math.random): {
  alreadyDrawn: boolean;
  slip: ShrineOmikujiSlip;
  message: string;
  state: ShrineState;
} {
  const st = loadShrineState();
  const today = getTodayStamp();
  st.dailyTasksToday.blessing = true;

  if (st.omikujiDate === today && st.lastOmikujiId) {
    const existing =
      SHRINE_OMIKUJI_SLIPS.find((s) => s.id === st.lastOmikujiId) || SHRINE_OMIKUJI_SLIPS[0];
    saveShrineState(st);
    sfx.blip();
    return {
      alreadyDrawn: true,
      slip: existing,
      message: `Today's Omikuji (${existing.rankTitle}) is already tied to the cedar stand! Return tomorrow.`,
      state: st,
    };
  }

  const r = Math.max(0, Math.min(0.9999, rng()));
  const slip =
    r < 0.34 ? SHRINE_OMIKUJI_SLIPS[0] : r < 0.68 ? SHRINE_OMIKUJI_SLIPS[1] : SHRINE_OMIKUJI_SLIPS[2];

  st.omikujiDate = today;
  st.lastOmikujiId = slip.id;
  saveShrineState(st);

  gameStore.addMoney(slip.rewardMoney);
  gameStore.addBagItem(slip.bonusItem.bagKey, slip.bonusItem.qty);
  gameStore.extendBuff(slip.buffKey, 15 * 60 * 1000);
  const partyLen = gameStore.getState().party.length;
  for (let i = 0; i < partyLen; i++) {
    gameStore.boostPartyFriendship(i, slip.friendshipBoost);
  }
  sfx.catchSuccess();

  return {
    alreadyDrawn: false,
    slip,
    message: `${slip.rankTitle}! ${slip.buffLabel} activated, +₽${slip.rewardMoney}, +${slip.bonusItem.qty}× ${slip.bonusItem.name}, & +${slip.friendshipBoost} All-Party Friendship!`,
    state: st,
  };
}

export function offerToShrineCelebi(): {
  alreadyCared: boolean;
  bondMilestoneText?: string;
  message: string;
  state: ShrineState;
} {
  const st = loadShrineState();
  const today = getTodayStamp();
  st.dailyTasksToday.blessing = true;
  gameStore.healAllParty();

  if (st.celebiCareDate === today) {
    saveShrineState(st);
    sfx.heal();
    return {
      alreadyCared: true,
      message: `Celebi chimes merrily around the GS Ball! Full Party HP healed! (Celebi Bond ${st.celebiBond}/5 · daily ₽150 claimed today.)`,
      state: st,
    };
  }

  st.celebiCareDate = today;
  st.celebiBond = Math.min(5, st.celebiBond + 1);
  let bondMilestoneText: string | undefined;

  if (st.celebiBond >= 3 && !st.celebiBondClaimed.includes(3)) {
    st.celebiBondClaimed.push(3);
    gameStore.addBagItem('luxuryball', 2);
    bondMilestoneText = 'Bond Lv.3 Gift: +2× Luxury Ball!';
  } else if (st.celebiBond >= 5 && !st.celebiBondClaimed.includes(5)) {
    st.celebiBondClaimed.push(5);
    gameStore.addBagItem('dawn_stone', 1);
    bondMilestoneText = 'Max Bond Lv.5 Gift: +1× Dawn Stone!';
  }

  saveShrineState(st);
  gameStore.boostLeadFriendship(6);
  gameStore.addMoney(150);
  sfx.catchSuccess();

  return {
    alreadyCared: false,
    bondMilestoneText,
    message: `CELEBI BLESSED YOUR PARTY! Offered forest berry treat: 100% Party Heal, Lead Bond +6, Celebi Bond ${st.celebiBond}/5, & +₽150! Check Celebi's Timeless Dew Gift too.${bondMilestoneText ? ` ${bondMilestoneText}` : ''}`,
    state: st,
  };
}

export function claimCelebiTimeDewGift(rng: () => number = Math.random): {
  ok: boolean;
  rewardName?: string;
  message: string;
  state: ShrineState;
} {
  const st = loadShrineState();
  const today = getTodayStamp();
  if (st.celebiCareDate !== today) {
    sfx.bump();
    return {
      ok: false,
      message: 'Offer Celebi a forest berry treat first today to gather its Timeless Dew Gift!',
      state: st,
    };
  }
  if (st.celebiGiftDate === today) {
    sfx.blip();
    return {
      ok: false,
      message: "Celebi's daily Timeless Dew Gift was already collected today. Return tomorrow!",
      state: st,
    };
  }

  const roll = rng();
  let bagKey: BagItemKey = 'luxuryball';
  let rewardName = '1× Luxury Ball';
  let bonusMoney = 90;
  if (roll >= 0.68) {
    bagKey = 'heart_scale';
    rewardName = '1× Heart Scale';
    bonusMoney = 130;
  } else if (roll >= 0.34) {
    bagKey = 'poffin_sweet';
    rewardName = '1× Sweet Sakura Poffin';
    bonusMoney = 110;
  }

  st.celebiGiftDate = today;
  gameStore.addBagItem(bagKey, 1);
  gameStore.addMoney(bonusMoney);
  saveShrineState(st);
  sfx.catchSuccess();

  return {
    ok: true,
    rewardName,
    message: `CELEBI TIMELESS DEW! Received ${rewardName} & +₽${bonusMoney} shimmer dust!`,
    state: st,
  };
}

export function exchangeShrineOffering(recipeId: string): {
  ok: boolean;
  message: string;
  state: ShrineState;
} {
  const recipe = SHRINE_OFFERINGS.find((o) => o.id === recipeId);
  const st = loadShrineState();
  if (!recipe) {
    return { ok: false, message: 'Shrine offering recipe not found.', state: st };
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

  st.offeringsMadeTotal += 1;
  st.dailyTasksToday.blessing = true;
  saveShrineState(st);
  sfx.catchSuccess();

  const outText = recipe.outputs.map((o) => `${o.qty}× ${o.name}`).join(' + ');
  return {
    ok: true,
    message: `SACRED OFFERING ACCEPTED! Received ${outText} — added to Bag!`,
    state: st,
  };
}

export function recordShrinePilgrimageVisit(destId: string): ShrineState {
  const st = loadShrineState();
  if (!st.pilgrimageVisited.includes(destId)) {
    st.pilgrimageVisited = [...st.pilgrimageVisited, destId];
    saveShrineState(st);
  }
  return st;
}

export function useShrineSpiritBasin(): {
  dailyFriendship: boolean;
  message: string;
  state: ShrineState;
} {
  const st = loadShrineState();
  const today = getTodayStamp();
  st.dailyTasksToday.blessing = true;
  gameStore.healAllParty();

  let dailyFriendship = false;
  if (st.basinDate !== today) {
    st.basinDate = today;
    dailyFriendship = true;
    gameStore.boostLeadFriendship(8);
  }
  saveShrineState(st);
  sfx.heal();

  return {
    dailyFriendship,
    message: dailyFriendship
      ? 'TEMIZUYA SPIRIT SPRING! Pure Ilex spring water restored 100% Party HP & boosted Lead Friendship +8!'
      : 'TEMIZUYA SPIRIT SPRING! Full 100% Party HP purified and restored.',
    state: st,
  };
}

export function computeShrineDiscountPct(tier: 'pilgrim' | 'acolyte' | 'warden' | 'oracle'): number {
  if (tier === 'oracle') return 15;
  if (tier === 'warden') return 10;
  if (tier === 'acolyte') return 5;
  return 0;
}

export function getShrineKeeperRank(input: {
  ilexToriiCompleted: boolean;
  celebiBond: number;
  shrineWins: number;
  chimesClearedTotal: number;
}): {
  title: string;
  tier: 'pilgrim' | 'acolyte' | 'warden' | 'oracle';
  points: number;
  nextPoints: number;
  discountPct: number;
  badgeColor: string;
} {
  const points =
    (input.ilexToriiCompleted ? 4 : 0) +
    input.celebiBond +
    input.shrineWins * 2 +
    Math.min(8, input.chimesClearedTotal);

  if (points >= 14) {
    return {
      title: 'Timeless Oracle',
      tier: 'oracle',
      points,
      nextPoints: 14,
      discountPct: computeShrineDiscountPct('oracle'),
      badgeColor: '#15803d',
    };
  }
  if (points >= 8) {
    return {
      title: 'Torii Warden',
      tier: 'warden',
      points,
      nextPoints: 14,
      discountPct: computeShrineDiscountPct('warden'),
      badgeColor: '#0f766e',
    };
  }
  if (points >= 3) {
    return {
      title: 'Shrine Acolyte',
      tier: 'acolyte',
      points,
      nextPoints: 8,
      discountPct: computeShrineDiscountPct('acolyte'),
      badgeColor: '#65a30d',
    };
  }
  return {
    title: 'Forest Pilgrim',
    tier: 'pilgrim',
    points,
    nextPoints: 3,
    discountPct: computeShrineDiscountPct('pilgrim'),
    badgeColor: '#64748b',
  };
}

export function buyShrineShopItem(itemId: string, discountPct: number): { ok: boolean; message: string } {
  const item = SHRINE_AMULET_SHOP.find((it) => it.id === itemId);
  if (!item) return { ok: false, message: 'Shrine amulet or item not found.' };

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

export function claimShrineDailyStamp(): { ok: boolean; alreadyClaimed: boolean; message: string } {
  const st = loadShrineState();
  if (st.dailyStampClaimed) {
    sfx.blip();
    return {
      ok: false,
      alreadyClaimed: true,
      message: "Today's Sacred Ilex 3/3 Stamp Card bonus (+₽300 & +5 BP) was already claimed! Return tomorrow.",
    };
  }
  const doneCount =
    (st.dailyTasksToday.blessing ? 1 : 0) +
    (st.dailyTasksToday.chime ? 1 : 0) +
    (st.dailyTasksToday.trial ? 1 : 0);
  if (doneCount < 3) {
    sfx.bump();
    return {
      ok: false,
      alreadyClaimed: false,
      message: `Shrine Stamp Card (${doneCount}/3): receive a Blessing/Omikuji, complete a Wind-Chime Ritual, and finish a Shrine Trial today!`,
    };
  }

  st.dailyStampClaimed = true;
  saveShrineState(st);
  gameStore.addMoney(300);
  gameStore.addBp(5);
  sfx.catchSuccess();
  return {
    ok: true,
    alreadyClaimed: false,
    message: '3/3 SACRED ILEX STAMP COMPLETE! Awarded +₽300 & +5 BP!',
  };
}

export function recordShrineBattleWin(isMaster: boolean): ShrineState {
  const st = loadShrineState();
  st.shrineWins += 1;
  st.dailyTasksToday.trial = true;
  if (isMaster) {
    gameStore.addBp(12);
  }
  saveShrineState(st);
  return st;
}

export function buildShrineMasterTrainer(leadLevel = 24): RouteTrainer {
  const lvl = Math.max(20, Math.min(44, Math.round(leadLevel)));
  return {
    id: SHRINE_MASTER_TRAINER_ID,
    name: 'Guardian Celebi',
    title: 'Timeless Sanctuary 3v3',
    x: 9,
    y: 3,
    facing: 'down',
    sightRange: 0,
    shirtColor: '#14532d',
    hairColor: '#86efac',
    capColor: '#16a34a',
    npcSpriteId: 'celebi',
    introLine: 'THE GS BALL GLOWS WITH EMERALD LIGHT! "Gardevoir, Latias, and I await your bond in a 3v3 Timeless Trial!"',
    defeatLine: 'Time flows gently around you and your Pokémon! Pure harmony!',
    rewardMoney: 520,
    rewardXp: 200,
    arenaTheme: 'meadow',
    rewardBond: 6,
    bonusHeartScale: true,
    skipDefeatedMark: true,
    allowRetreat: true,
    retreatLine: 'Celebi glides softly beneath the cedar torii gate.',
    defeatHealLine: 'Temizuya forest spring water restores your Pokémon.',
    vaultRewardTag: '+₽520 & +12 BP + Heart Scale',
    team: [
      {
        name: 'Shrine Gardevoir',
        critterId: 'gardevoir',
        type: 'Psychic',
        level: lvl,
        hp: 102 + lvl * 4,
        color: '#22c55e',
        moves: ['psychic', 'moonblast', 'magical_leaf', 'calm_mind'],
      },
      {
        name: 'Mystic Latias',
        critterId: 'latias',
        type: 'Dragon',
        level: Math.min(44, lvl + 1),
        hp: 114 + (lvl + 1) * 4,
        color: '#ef4444',
        moves: ['mist_ball', 'dragon_pulse', 'psychic', 'calm_mind'],
      },
      {
        name: 'Timeless Celebi',
        critterId: 'celebi',
        type: 'Grass',
        level: Math.min(46, lvl + 2),
        hp: 124 + (lvl + 2) * 5,
        color: '#4ade80',
        moves: ['magical_leaf', 'giga_drain', 'psychic', 'calm_mind'],
      },
    ],
  };
}
