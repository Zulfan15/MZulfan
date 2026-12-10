import { gameStore, type BagItemKey } from './store';
import { sfx } from './sfx';
import type { RouteTrainer } from './pokemonRpgData';

export const SPEAR_PILLAR_STATE_KEY = 'town:spear_pillar_v1';
export const SPEAR_CREATION_TRAINER_ID = 'quest-spear-pillar-creation';
export const SPEAR_CYNTHIA_TRAINER_ID = 'quest-spear-pillar-cynthia';
export const SPEAR_ORIGIN_TRAINER_ID = 'quest-spear-pillar-origin';
export const SPEAR_DAILY_ALIGN_LIMIT = 4;

export type SpearAlignTierId = 'time_ring' | 'space_rift' | 'origin_seal';
export type SpearDailyTaskId = 'blessing' | 'align' | 'trial';
export type SpearCosmicBuffId = 'temporal_haste' | 'spatial_wisdom' | 'astral_fortune';

export interface SpearPillarState {
  creationCleared: boolean;
  originCleared: boolean;
  duoOfferDate: string;
  duoGiftDate: string;
  celestialBond: number;
  celestialBondClaimed: number[];
  basinDate: string;
  sanctumWins: number;
  alignmentsTotal: number;
  alignmentsToday: number;
  alignmentsDate: string;
  alignBonusDate: string;
  alignStreak: number;
  bestAlignStreak: number;
  parClearsTotal: number;
  cosmicBuffDate: string;
  lastCosmicBuffId: string;
  expeditionsVisited: string[];
  riftScanDate: string;
  riftsEncounteredTotal: number;
  pendingRiftSpeciesId: string;
  pendingRiftFromOrigin: boolean;
  transmutesTotal: number;
  dailyStampDate: string;
  dailyStampClaimed: boolean;
  dailyTasksToday: {
    blessing: boolean;
    align: boolean;
    trial: boolean;
  };
}

export interface SpearAlignTierSpec {
  id: SpearAlignTierId;
  name: string;
  initialRings: readonly [number, number, number];
  parMoves: number;
  rewardMoney: number;
  rewardBp: number;
  bonusItem?: { bagKey: BagItemKey; name: string; qty: number; firstPerDay?: boolean };
  desc: string;
}

export const SPEAR_ALIGN_TIERS: readonly SpearAlignTierSpec[] = [
  {
    id: 'time_ring',
    name: 'Time Ring (Par 2)',
    initialRings: [2, 3, 3],
    parMoves: 2,
    rewardMoney: 110,
    rewardBp: 2,
    desc: 'Align all 3 Orbs to 0° in 2 moves (+₽110 & +2 BP; Par opens Summit Rift!).',
  },
  {
    id: 'space_rift',
    name: 'Space-Time Nexus (Par 3)',
    initialRings: [2, 2, 2],
    parMoves: 3,
    rewardMoney: 170,
    rewardBp: 4,
    desc: 'Harmonic 3-step celestial alignment (+₽170 & +4 BP; Par opens Summit Rift!).',
  },
  {
    id: 'origin_seal',
    name: 'Hall of Origin Seal (Par 4)',
    initialRings: [1, 1, 2],
    parMoves: 4,
    rewardMoney: 260,
    rewardBp: 6,
    bonusItem: { bagKey: 'star_piece', name: 'Star Piece', qty: 1, firstPerDay: true },
    desc: 'Master 4-step Tri-Orb Seal (+₽260, +6 BP, daily Star Piece & Epic Rift!).',
  },
];

export interface SpearCosmicBuffSpec {
  id: SpearCosmicBuffId;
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

export const SPEAR_COSMIC_BUFFS: readonly SpearCosmicBuffSpec[] = [
  {
    id: 'temporal_haste',
    title: 'Dialga · Temporal Haste',
    badgeLabel: '+15m Swift Travel',
    buffKey: 'speedBoostUntil',
    buffLabel: 'Temporal Haste Active (15m)',
    iconKey: 'quickball',
    rewardMoney: 120,
    bonusItem: { bagKey: 'quickball', name: 'Quick Ball', qty: 1 },
    friendshipBoost: 4,
    desc: 'Channel Dialga’s Adamant pulse for +15m movement haste, +₽120, +1 Quick Ball & Lead Bond +4.',
  },
  {
    id: 'spatial_wisdom',
    title: 'Palkia · Spatial Wisdom',
    badgeLabel: '+15m +35% Battle XP',
    buffKey: 'xpBoostUntil',
    buffLabel: 'Spatial Wisdom Active (15m)',
    iconKey: 'sitrus_berry',
    rewardMoney: 120,
    bonusItem: { bagKey: 'sitrus_berry', name: 'Sitrus Berry', qty: 1 },
    friendshipBoost: 4,
    desc: 'Channel Palkia’s Lustrous expanse for +15m +35% Battle XP, +₽120, +1 Sitrus Berry & Lead Bond +4.',
  },
  {
    id: 'astral_fortune',
    title: 'Origin · Astral Starlight',
    badgeLabel: '+15m Shiny Odds Boost',
    buffKey: 'shinyBoostUntil',
    buffLabel: 'Astral Fortune Active (15m)',
    iconKey: 'duskball',
    rewardMoney: 120,
    bonusItem: { bagKey: 'duskball', name: 'Dusk Ball', qty: 1 },
    friendshipBoost: 4,
    desc: 'Attune Spear Pillar starlight for +15m boosted Shiny encounters, +₽120, +1 Dusk Ball & Lead Bond +4.',
  },
];

export interface SpearMythChapterSpec {
  id: string;
  title: string;
  kicker: string;
  iconKey: string;
  quote: string;
  body: string;
}

export const SPEAR_MYTH_CHAPTERS: readonly SpearMythChapterSpec[] = [
  {
    id: 'creation',
    title: 'The Creation Vortex',
    kicker: 'CANALAVE ARCHIVE I · TIME & SPACE',
    iconKey: 'dawn_stone',
    quote: '"From the Original One spun two beings: Time began to flow and Space began to expand."',
    body: 'Dialga governs the relentless rhythm of time via the Adamant Orb, while Palkia shapes the dimensions of space with the Lustrous Orb atop Mt. Coronet.',
  },
  {
    id: 'distortion',
    title: 'Shadow of Distortion',
    kicker: 'PLATINUM ARCHIVE II · GIRATINA',
    iconKey: 'duskball',
    quote: '"In the reverse world behind reality, Giratina watches quietly so neither Time nor Space tears apart."',
    body: 'When all three Spear Pillar rings lock in Par harmony or during an Origin Seal, torn Distortion Rifts reveal Giratina, Darkrai, and Sinnoh guardians.',
  },
  {
    id: 'origin',
    title: 'Hall of Origin & Azure Flute',
    kicker: 'SPEAR PILLAR TABLET III · AZURE FLUTE',
    iconKey: 'star_piece',
    quote: '"Play the Azure Flute beneath the Spear Pillar sky to summon glass stairs toward the Original One."',
    body: 'Champion Cynthia visits these ruins to verify ancient murals linking Celestic Town’s Cave Painting with the Tri-Orb altar standing before Dialga and Palkia.',
  },
  {
    id: 'celestic',
    title: 'Lake Guardians & Celestic Ruins',
    kicker: 'CELESTIC ARCHIVE IV · UXIE · MESPRIT · AZELF',
    iconKey: 'town_map',
    quote: '"Knowledge, Emotion, and Willpower bind the Creation Dragons whenever chaos awakens on the summit."',
    body: 'Carved into the Star Tablet’s western slab, the three spirit lakes anchor Mt. Coronet’s magnetic crust down to the Crystal Geode Mine and Alpine Hot Spring.',
  },
];

export interface SpearExpeditionDestSpec {
  id: string;
  name: string;
  coordsLabel: string;
  x: number;
  y: number;
  btnClass: string;
}

export const SPEAR_EXPEDITION_DESTS: readonly SpearExpeditionDestSpec[] = [
  { id: 'coronet_torii', name: 'Spear Torii Gate', coordsLabel: '(87, 17)', x: 87, y: 17, btnClass: 'pkm-btn--violet' },
  { id: 'spear_altar', name: 'Spear Pillar Altar', coordsLabel: '(87, 12)', x: 87, y: 12, btnClass: 'pkm-btn--blue' },
  { id: 'geode_mine', name: 'Crystal Geode Mine', coordsLabel: '(82, 29)', x: 82, y: 29, btnClass: 'pkm-btn--gold' },
  { id: 'hot_spring', name: 'Alpine Hot Spring', coordsLabel: '(89, 24)', x: 89, y: 24, btnClass: 'pkm-btn--teal' },
];

export interface SpearSummitEncounterSpec {
  id: string;
  name: string;
  type: string;
  secondaryType?: string;
  rarity: 'rare' | 'epic';
  colors: [string, string];
  blurb: string;
}

export const SPEAR_SUMMIT_ENCOUNTERS: readonly SpearSummitEncounterSpec[] = [
  {
    id: 'lucario',
    name: 'Summit Lucario',
    type: 'Fighting',
    secondaryType: 'Steel',
    rarity: 'rare',
    colors: ['#2563eb', '#1e293b'],
    blurb: 'Senses pure Aura ripples echoing off the marble columns of Mt. Coronet.',
  },
  {
    id: 'empoleon',
    name: 'Glacier Empoleon',
    type: 'Water',
    secondaryType: 'Steel',
    rarity: 'rare',
    colors: ['#0284c7', '#fde047'],
    blurb: 'Patrols the alpine basins beneath Spear Pillar with a golden trident crest.',
  },
  {
    id: 'garchomp',
    name: 'Coronet Garchomp',
    type: 'Dragon',
    secondaryType: 'Ground',
    rarity: 'rare',
    colors: ['#312e81', '#ef4444'],
    blurb: 'Soars at supersonic speed along the snowy ridges of Mt. Coronet Summit.',
  },
  {
    id: 'regigigas',
    name: 'Snowpoint Regigigas',
    type: 'Normal',
    rarity: 'epic',
    colors: ['#f8fafc', '#eab308'],
    blurb: 'Awoken by cosmic Tri-Orb vibrations resonating from the north Sinnoh temple.',
  },
  {
    id: 'darkrai',
    name: 'Newmoon Darkrai',
    type: 'Dark',
    rarity: 'epic',
    colors: ['#18181b', '#ef4444'],
    blurb: 'Slips through twilight shadows when the Origin Seal parts the night sky.',
  },
  {
    id: 'giratina',
    name: 'Distortion Giratina',
    type: 'Ghost',
    secondaryType: 'Dragon',
    rarity: 'epic',
    colors: ['#334155', '#facc15'],
    blurb: 'Ruler of the Distortion World drawn through a golden Spear Pillar space-time tear!',
  },
];

export interface SpearTransmuteSpec {
  id: string;
  name: string;
  desc: string;
  inputs: ReadonlyArray<{ bagKey: BagItemKey; name: string; iconKey: string; qty: number }>;
  outputs: ReadonlyArray<{ bagKey: BagItemKey; name: string; iconKey: string; qty: number }>;
}

export const SPEAR_TRANSMUTES: readonly SpearTransmuteSpec[] = [
  {
    id: 'tx_pearl_balls',
    name: 'Quick Ball ×2 + Dusk Ball',
    desc: 'Refine 2 Lustrous Pearls at the Tri-Orb forge into Sinnoh Summit capture balls.',
    inputs: [{ bagKey: 'pearl', name: 'Lustrous Pearl', iconKey: 'pearl', qty: 2 }],
    outputs: [
      { bagKey: 'quickball', name: 'Quick Ball', iconKey: 'quickball', qty: 2 },
      { bagKey: 'duskball', name: 'Dusk Ball', iconKey: 'duskball', qty: 1 },
    ],
  },
  {
    id: 'tx_scale_dawn',
    name: 'Dawn Stone',
    desc: 'Crystallize 2 Heart Scales beneath Spear Pillar starlight into a Dawn Stone.',
    inputs: [{ bagKey: 'heart_scale', name: 'Heart Scale', iconKey: 'heart_scale', qty: 2 }],
    outputs: [{ bagKey: 'dawn_stone', name: 'Dawn Stone', iconKey: 'dawn_stone', qty: 1 }],
  },
  {
    id: 'tx_star_meteor',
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
    id: 'tx_sitrus_elixir',
    name: 'Full Restore + Dry Poffin',
    desc: 'Distill 3 Sitrus Berries in Astral Starlight water into Champion recovery gear.',
    inputs: [{ bagKey: 'sitrus_berry', name: 'Sitrus Berry', iconKey: 'sitrus_berry', qty: 3 }],
    outputs: [
      { bagKey: 'full_restore', name: 'Full Restore', iconKey: 'full_restore', qty: 1 },
      { bagKey: 'poffin_dry', name: 'Dry Mt. Poffin', iconKey: 'poffin_dry', qty: 1 },
    ],
  },
];

export interface SpearPillarShopItem {
  id: string;
  bagKey: BagItemKey;
  qty: number;
  name: string;
  iconKey: string;
  currency: 'money' | 'bp';
  baseCost: number;
  desc: string;
}

export const SPEAR_PILLAR_SHOP: readonly SpearPillarShopItem[] = [
  {
    id: 'spear_ultraball',
    bagKey: 'ultraball',
    qty: 3,
    name: 'Ultra Ball ×3',
    iconKey: 'ultraball',
    currency: 'money',
    baseCost: 600,
    desc: 'High-grade Sinnoh poké balls built for Summit encounters.',
  },
  {
    id: 'spear_duskball',
    bagKey: 'duskball',
    qty: 3,
    name: 'Dusk Ball ×3',
    iconKey: 'duskball',
    currency: 'money',
    baseCost: 450,
    desc: 'Effective in twilight skies & Mt. Coronet caverns.',
  },
  {
    id: 'spear_quickball',
    bagKey: 'quickball',
    qty: 3,
    name: 'Quick Ball ×3',
    iconKey: 'quickball',
    currency: 'money',
    baseCost: 500,
    desc: 'High Turn-1 capture multiplier vs Dialga & Palkia!',
  },
  {
    id: 'spear_full_restore',
    bagKey: 'full_restore',
    qty: 2,
    name: 'Full Restore ×2',
    iconKey: 'full_restore',
    currency: 'money',
    baseCost: 500,
    desc: 'Restores 100% HP and cures all status conditions.',
  },
  {
    id: 'spear_revive',
    bagKey: 'revive',
    qty: 2,
    name: 'Revive ×2',
    iconKey: 'revive',
    currency: 'money',
    baseCost: 480,
    desc: 'Revives a fainted Pokémon back to half HP.',
  },
  {
    id: 'spear_dawn_stone',
    bagKey: 'dawn_stone',
    qty: 1,
    name: 'Dawn Stone',
    iconKey: 'dawn_stone',
    currency: 'bp',
    baseCost: 14,
    desc: 'Sinnoh alpine stone sparkling with Celestic starlight.',
  },
  {
    id: 'spear_star_piece',
    bagKey: 'star_piece',
    qty: 1,
    name: 'Star Piece',
    iconKey: 'star_piece',
    currency: 'bp',
    baseCost: 12,
    desc: 'Meteor shard forged atop Mt. Coronet Summit.',
  },
  {
    id: 'spear_heart_scale',
    bagKey: 'heart_scale',
    qty: 1,
    name: 'Heart Scale',
    iconKey: 'heart_scale',
    currency: 'bp',
    baseCost: 8,
    desc: 'Prized scale used to remember hidden signature moves.',
  },
];

function getTodayStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const DEFAULT_SPEAR_STATE: SpearPillarState = {
  creationCleared: false,
  originCleared: false,
  duoOfferDate: '',
  duoGiftDate: '',
  celestialBond: 0,
  celestialBondClaimed: [],
  basinDate: '',
  sanctumWins: 0,
  alignmentsTotal: 0,
  alignmentsToday: 0,
  alignmentsDate: '',
  alignBonusDate: '',
  alignStreak: 0,
  bestAlignStreak: 0,
  parClearsTotal: 0,
  cosmicBuffDate: '',
  lastCosmicBuffId: '',
  expeditionsVisited: [],
  riftScanDate: '',
  riftsEncounteredTotal: 0,
  pendingRiftSpeciesId: '',
  pendingRiftFromOrigin: false,
  transmutesTotal: 0,
  dailyStampDate: '',
  dailyStampClaimed: false,
  dailyTasksToday: {
    blessing: false,
    align: false,
    trial: false,
  },
};

function freshDefaultSpearState(): SpearPillarState {
  return {
    ...DEFAULT_SPEAR_STATE,
    celestialBondClaimed: [],
    expeditionsVisited: [],
    dailyTasksToday: { blessing: false, align: false, trial: false },
  };
}

function normalizeDailyRollovers(st: SpearPillarState): SpearPillarState {
  const today = getTodayStamp();
  if (st.alignmentsDate !== today) {
    st.alignmentsDate = today;
    st.alignmentsToday = 0;
  }
  if (st.dailyStampDate !== today) {
    st.dailyStampDate = today;
    st.dailyStampClaimed = false;
    st.dailyTasksToday = { blessing: false, align: false, trial: false };
  }
  return st;
}

export function loadSpearPillarState(): SpearPillarState {
  if (typeof window === 'undefined') {
    return normalizeDailyRollovers(freshDefaultSpearState());
  }
  try {
    const raw = window.localStorage.getItem(SPEAR_PILLAR_STATE_KEY);
    if (!raw) return normalizeDailyRollovers(freshDefaultSpearState());
    const parsed = JSON.parse(raw) as Partial<SpearPillarState>;
    const hydrated: SpearPillarState = {
      ...DEFAULT_SPEAR_STATE,
      ...parsed,
      creationCleared: Boolean(parsed.creationCleared),
      originCleared: Boolean(parsed.originCleared),
      celestialBond: typeof parsed.celestialBond === 'number' ? Math.max(0, Math.min(5, parsed.celestialBond)) : 0,
      celestialBondClaimed: Array.isArray(parsed.celestialBondClaimed) ? parsed.celestialBondClaimed : [],
      sanctumWins: typeof parsed.sanctumWins === 'number' ? parsed.sanctumWins : 0,
      alignmentsTotal: typeof parsed.alignmentsTotal === 'number' ? parsed.alignmentsTotal : 0,
      alignmentsToday: typeof parsed.alignmentsToday === 'number' ? parsed.alignmentsToday : 0,
      alignStreak: typeof parsed.alignStreak === 'number' ? parsed.alignStreak : 0,
      bestAlignStreak: typeof parsed.bestAlignStreak === 'number' ? parsed.bestAlignStreak : 0,
      parClearsTotal: typeof parsed.parClearsTotal === 'number' ? parsed.parClearsTotal : 0,
      expeditionsVisited: Array.isArray(parsed.expeditionsVisited) ? parsed.expeditionsVisited : [],
      riftsEncounteredTotal: typeof parsed.riftsEncounteredTotal === 'number' ? parsed.riftsEncounteredTotal : 0,
      pendingRiftSpeciesId: typeof parsed.pendingRiftSpeciesId === 'string' ? parsed.pendingRiftSpeciesId : '',
      pendingRiftFromOrigin: Boolean(parsed.pendingRiftFromOrigin),
      transmutesTotal: typeof parsed.transmutesTotal === 'number' ? parsed.transmutesTotal : 0,
      dailyStampClaimed: Boolean(parsed.dailyStampClaimed),
      dailyTasksToday: {
        blessing: Boolean(parsed.dailyTasksToday?.blessing),
        align: Boolean(parsed.dailyTasksToday?.align),
        trial: Boolean(parsed.dailyTasksToday?.trial),
      },
    };
    return normalizeDailyRollovers(hydrated);
  } catch {
    return normalizeDailyRollovers(freshDefaultSpearState());
  }
}

export function saveSpearPillarState(next: SpearPillarState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SPEAR_PILLAR_STATE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent('town:spear-pillar-updated', { detail: next }));
}

export function markSpearPillarDailyTask(taskId: SpearDailyTaskId): SpearPillarState {
  const st = loadSpearPillarState();
  if (!st.dailyTasksToday[taskId]) {
    st.dailyTasksToday[taskId] = true;
    saveSpearPillarState(st);
  }
  return st;
}

export function applyOrbDialStep(
  rings: readonly [number, number, number],
  dialIdx: 0 | 1 | 2
): [number, number, number] {
  const next: [number, number, number] = [rings[0] % 4, rings[1] % 4, rings[2] % 4];
  const paired = ((dialIdx + 1) % 3) as 0 | 1 | 2;
  next[dialIdx] = (next[dialIdx] + 1) % 4;
  next[paired] = (next[paired] + 1) % 4;
  return next;
}

export function isOrbAligned(rings: readonly [number, number, number]): boolean {
  return rings[0] % 4 === 0 && rings[1] % 4 === 0 && rings[2] % 4 === 0;
}

function rollSummitRiftSpecies(
  fromOrigin: boolean,
  rng: () => number = Math.random
): SpearSummitEncounterSpec {
  const pool = fromOrigin
    ? SPEAR_SUMMIT_ENCOUNTERS.filter((s) => s.rarity === 'epic')
    : SPEAR_SUMMIT_ENCOUNTERS;
  const idx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
  return pool[idx] || SPEAR_SUMMIT_ENCOUNTERS[0];
}

export function resetOrbAlignmentStreak(): SpearPillarState {
  const st = loadSpearPillarState();
  if (st.alignStreak !== 0) {
    st.alignStreak = 0;
    saveSpearPillarState(st);
  }
  return st;
}

export function recordOrbAlignmentWin(
  tierId: SpearAlignTierId,
  movesUsed?: number
): {
  paidBounty: boolean;
  beatPar: boolean;
  streak: number;
  moneyEarned: number;
  bpEarned: number;
  bonusItemText: string;
  summonedRiftId: string;
  message: string;
  state: SpearPillarState;
} {
  const spec = SPEAR_ALIGN_TIERS.find((t) => t.id === tierId) || SPEAR_ALIGN_TIERS[0];
  const st = loadSpearPillarState();
  const today = getTodayStamp();

  const beatPar =
    typeof movesUsed === 'number' && movesUsed > 0 && movesUsed <= spec.parMoves;

  st.alignmentsTotal += 1;
  st.alignStreak += 1;
  if (st.alignStreak > st.bestAlignStreak) {
    st.bestAlignStreak = st.alignStreak;
  }
  if (beatPar) {
    st.parClearsTotal += 1;
  }
  st.dailyTasksToday.align = true;

  const paidBounty = st.alignmentsToday < SPEAR_DAILY_ALIGN_LIMIT;
  st.alignmentsToday += 1;

  const moneyEarned = paidBounty ? spec.rewardMoney + (beatPar ? 50 : 0) : 0;
  const bpEarned = paidBounty ? spec.rewardBp + (beatPar ? 1 : 0) : 0;
  if (paidBounty) {
    gameStore.addMoney(moneyEarned);
    gameStore.addBp(bpEarned);
  }

  let bonusItemText = '';
  if (spec.bonusItem && st.alignBonusDate !== today) {
    st.alignBonusDate = today;
    gameStore.addBagItem(spec.bonusItem.bagKey, spec.bonusItem.qty);
    bonusItemText = ` +${spec.bonusItem.qty}× ${spec.bonusItem.name}!`;
  }

  let summonedRiftId = st.pendingRiftSpeciesId;
  let riftNote = '';
  if ((tierId === 'origin_seal' || beatPar) && !st.pendingRiftSpeciesId) {
    const picked = rollSummitRiftSpecies(tierId === 'origin_seal');
    st.pendingRiftSpeciesId = picked.id;
    st.pendingRiftFromOrigin = tierId === 'origin_seal';
    summonedRiftId = picked.id;
    riftNote = ` A Distortion Rift opened — Wild ${picked.name} emerged!`;
  }

  saveSpearPillarState(st);
  sfx.catchSuccess();

  const parTag = beatPar ? ' [PAR ★]' : '';
  const streakTag = st.alignStreak >= 2 ? ` [STREAK ×${st.alignStreak}]` : '';

  return {
    paidBounty,
    beatPar,
    streak: st.alignStreak,
    moneyEarned,
    bpEarned,
    bonusItemText,
    summonedRiftId,
    message: paidBounty
      ? `${spec.name.toUpperCase()} ALIGNED!${parTag}${streakTag} +₽${moneyEarned} & +${bpEarned} BP!${bonusItemText}${riftNote} (${st.alignmentsToday}/${SPEAR_DAILY_ALIGN_LIMIT} daily bounties).`
      : `${spec.name.toUpperCase()} aligned!${parTag}${streakTag}${bonusItemText}${riftNote} (Daily 4/4 bounty reached — total alignments: ${st.alignmentsTotal}).`,
    state: st,
  };
}

export function offerToCreationDuo(): {
  alreadyOffered: boolean;
  bondMilestoneText?: string;
  message: string;
  state: SpearPillarState;
} {
  const st = loadSpearPillarState();
  const today = getTodayStamp();
  st.dailyTasksToday.blessing = true;
  gameStore.healAllParty();

  if (st.duoOfferDate === today) {
    saveSpearPillarState(st);
    sfx.heal();
    return {
      alreadyOffered: true,
      message: `Dialga & Palkia resonate calmly. Full Party HP healed! (Duo Bond ${st.celestialBond}/5 · daily ₽160 claimed today.)`,
      state: st,
    };
  }

  st.duoOfferDate = today;
  st.celestialBond = Math.min(5, st.celestialBond + 1);
  let bondMilestoneText: string | undefined;

  if (st.celestialBond >= 3 && !st.celestialBondClaimed.includes(3)) {
    st.celestialBondClaimed.push(3);
    gameStore.addBagItem('dawn_stone', 1);
    bondMilestoneText = 'Bond Lv.3 Gift: +1× Dawn Stone!';
  } else if (st.celestialBond >= 5 && !st.celestialBondClaimed.includes(5)) {
    st.celestialBondClaimed.push(5);
    gameStore.addBagItem('star_piece', 1);
    bondMilestoneText = 'Max Bond Lv.5 Gift: +1× Star Piece!';
  }

  saveSpearPillarState(st);
  gameStore.boostLeadFriendship(6);
  gameStore.addMoney(160);
  sfx.catchSuccess();

  return {
    alreadyOffered: false,
    bondMilestoneText,
    message: `STARLIGHT OFFERING ACCEPTED! 100% Party Heal, Lead Bond +6, Creation Duo Bond ${st.celestialBond}/5 & +₽160!${bondMilestoneText ? ` ${bondMilestoneText}` : ''}`,
    state: st,
  };
}

export function claimCreationDuoShardGift(rng: () => number = Math.random): {
  ok: boolean;
  message: string;
  state: SpearPillarState;
} {
  const st = loadSpearPillarState();
  const today = getTodayStamp();

  if (st.celestialBond < 1) {
    sfx.bump();
    return {
      ok: false,
      message: 'Offer Starlight to Dialga & Palkia first (reach Bond Lv.1+) to unlock the Creation Duo Shard Gift!',
      state: st,
    };
  }
  if (st.duoGiftDate === today) {
    sfx.blip();
    return {
      ok: false,
      message: 'Today’s Creation Duo Shard Gift was already gathered! Return tomorrow for more Sinnoh relics.',
      state: st,
    };
  }

  st.duoGiftDate = today;
  st.dailyTasksToday.blessing = true;

  let giftLabel = '';
  if (st.celestialBond >= 4 && rng() < 0.45) {
    gameStore.addBagItem('dawn_stone', 1);
    giftLabel = '+1× Dawn Stone';
  } else if (st.celestialBond >= 3) {
    gameStore.addBagItem('star_piece', 1);
    giftLabel = '+1× Star Piece';
  } else {
    const roll = rng();
    if (roll < 0.4) {
      gameStore.addBagItem('quickball', 2);
      giftLabel = '+2× Quick Balls';
    } else if (roll < 0.75) {
      gameStore.addBagItem('duskball', 2);
      giftLabel = '+2× Dusk Balls';
    } else {
      gameStore.addBagItem('heart_scale', 1);
      giftLabel = '+1× Heart Scale';
    }
  }

  saveSpearPillarState(st);
  sfx.catchSuccess();
  return {
    ok: true,
    message: `CREATION SHARD GIFT! Dialga & Palkia bestowed ${giftLabel}! (Bond Lv.${st.celestialBond}/5)`,
    state: st,
  };
}

export function attuneCosmicResonance(buffId: SpearCosmicBuffId): {
  ok: boolean;
  spec: SpearCosmicBuffSpec;
  message: string;
  state: SpearPillarState;
} {
  const spec = SPEAR_COSMIC_BUFFS.find((b) => b.id === buffId) || SPEAR_COSMIC_BUFFS[0];
  const st = loadSpearPillarState();
  const today = getTodayStamp();

  if (st.cosmicBuffDate === today) {
    sfx.blip();
    return {
      ok: false,
      spec,
      message: `Today’s Celestic Resonance (${st.lastCosmicBuffId || spec.title}) was already attuned! Return tomorrow.`,
      state: st,
    };
  }

  st.cosmicBuffDate = today;
  st.lastCosmicBuffId = spec.id;
  st.dailyTasksToday.blessing = true;
  saveSpearPillarState(st);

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

export function scanSummitDistortionRift(rng: () => number = Math.random): {
  ok: boolean;
  encounter?: SpearSummitEncounterSpec;
  message: string;
  state: SpearPillarState;
} {
  const st = loadSpearPillarState();
  const today = getTodayStamp();

  if (st.pendingRiftSpeciesId) {
    const existing =
      SPEAR_SUMMIT_ENCOUNTERS.find((s) => s.id === st.pendingRiftSpeciesId) ||
      SPEAR_SUMMIT_ENCOUNTERS[0];
    sfx.select();
    return {
      ok: true,
      encounter: existing,
      message: `A Distortion Rift is already open! Wild ${existing.name} waits atop Spear Pillar — click ENTER RIFT & BATTLE!`,
      state: st,
    };
  }

  if (st.riftScanDate === today) {
    sfx.blip();
    return {
      ok: false,
      message: 'Today’s free Summit Rift Scan was used — clear any Tri-Orb tier within Par or complete the Hall of Origin Seal to open another rift!',
      state: st,
    };
  }

  const picked = rollSummitRiftSpecies(false, rng);
  st.riftScanDate = today;
  st.pendingRiftSpeciesId = picked.id;
  st.pendingRiftFromOrigin = false;
  saveSpearPillarState(st);
  sfx.encounter();

  return {
    ok: true,
    encounter: picked,
    message: `SUMMIT RIFT OPENED! Wild ${picked.name} emerged above Mt. Coronet — click ENTER RIFT & BATTLE!`,
    state: st,
  };
}

export function buildSummitRiftEncounterDetail(
  speciesId: string,
  leadLevel = 24,
  fromOrigin = false
) {
  const spec =
    SPEAR_SUMMIT_ENCOUNTERS.find((s) => s.id === speciesId) ||
    SPEAR_SUMMIT_ENCOUNTERS[0];
  const forcedLevel = Math.max(
    18,
    Math.min(46, Math.round(leadLevel * (fromOrigin ? 1.04 : 0.96)))
  );
  return {
    habitat: 'static' as const,
    superRod: fromOrigin || spec.rarity === 'epic',
    zoneName: fromOrigin ? 'Distortion World Rift' : 'Mt. Coronet Spear Pillar',
    zoneIcon: fromOrigin ? '🌀' : '✨',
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

export function consumePendingRiftEncounter(): SpearPillarState {
  const st = loadSpearPillarState();
  st.pendingRiftSpeciesId = '';
  st.pendingRiftFromOrigin = false;
  st.riftsEncounteredTotal += 1;
  st.dailyTasksToday.trial = true;
  saveSpearPillarState(st);
  return st;
}

export function transmuteSpearRelic(recipeId: string): {
  ok: boolean;
  message: string;
  state: SpearPillarState;
} {
  const recipe = SPEAR_TRANSMUTES.find((r) => r.id === recipeId);
  const st = loadSpearPillarState();
  if (!recipe) {
    return { ok: false, message: 'Celestic transmutation recipe not found.', state: st };
  }

  const bag = gameStore.getState().bag;
  for (const inp of recipe.inputs) {
    if ((bag[inp.bagKey] || 0) < inp.qty) {
      sfx.bump();
      return {
        ok: false,
        message: `Need ${inp.qty}× ${inp.name} (have ${bag[inp.bagKey] || 0}) to transmute ${recipe.name}!`,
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

  st.transmutesTotal += 1;
  st.dailyTasksToday.blessing = true;
  saveSpearPillarState(st);
  sfx.catchSuccess();

  return {
    ok: true,
    message: `CELESTIC TRANSMUTATION! Created ${recipe.name} — added to Bag!`,
    state: st,
  };
}

export function recordSpearExpeditionVisit(destId: string): SpearPillarState {
  const st = loadSpearPillarState();
  if (!st.expeditionsVisited.includes(destId)) {
    st.expeditionsVisited = [...st.expeditionsVisited, destId];
    saveSpearPillarState(st);
  }
  return st;
}

export function useAstralFountain(): {
  dailyFriendship: boolean;
  message: string;
  state: SpearPillarState;
} {
  const st = loadSpearPillarState();
  const today = getTodayStamp();
  st.dailyTasksToday.blessing = true;
  gameStore.healAllParty();

  let dailyFriendship = false;
  if (st.basinDate !== today) {
    st.basinDate = today;
    dailyFriendship = true;
    const partyLen = gameStore.getState().party.length;
    for (let i = 0; i < partyLen; i++) {
      gameStore.boostPartyFriendship(i, 4);
    }
  }
  saveSpearPillarState(st);
  sfx.heal();

  return {
    dailyFriendship,
    message: dailyFriendship
      ? 'ASTRAL STARLIGHT BASIN! Full 100% Party HP restored & +4 All-Party Friendship!'
      : 'ASTRAL STARLIGHT BASIN! Full 100% Party HP restored.',
    state: st,
  };
}

export function computeSpearDiscountPct(tier: 'pilgrim' | 'scholar' | 'warden' | 'champion'): number {
  if (tier === 'champion') return 15;
  if (tier === 'warden') return 10;
  if (tier === 'scholar') return 5;
  return 0;
}

export function getSpearPillarRank(input: {
  creationCleared: boolean;
  celestialBond: number;
  sanctumWins: number;
  alignmentsTotal: number;
}): {
  title: string;
  tier: 'pilgrim' | 'scholar' | 'warden' | 'champion';
  points: number;
  nextPoints: number;
  discountPct: number;
  badgeColor: string;
} {
  const points =
    (input.creationCleared ? 4 : 0) +
    input.celestialBond +
    input.sanctumWins * 2 +
    Math.min(8, input.alignmentsTotal);

  if (points >= 14) {
    return {
      title: 'Origin Champion',
      tier: 'champion',
      points,
      nextPoints: 14,
      discountPct: computeSpearDiscountPct('champion'),
      badgeColor: '#3730a3',
    };
  }
  if (points >= 8) {
    return {
      title: 'Astral Warden',
      tier: 'warden',
      points,
      nextPoints: 14,
      discountPct: computeSpearDiscountPct('warden'),
      badgeColor: '#0284c7',
    };
  }
  if (points >= 3) {
    return {
      title: 'Ruin Scholar',
      tier: 'scholar',
      points,
      nextPoints: 8,
      discountPct: computeSpearDiscountPct('scholar'),
      badgeColor: '#7c3aed',
    };
  }
  return {
    title: 'Summit Pilgrim',
    tier: 'pilgrim',
    points,
    nextPoints: 3,
    discountPct: computeSpearDiscountPct('pilgrim'),
    badgeColor: '#64748b',
  };
}

export function buySpearPillarItem(itemId: string, discountPct: number): { ok: boolean; message: string } {
  const item = SPEAR_PILLAR_SHOP.find((it) => it.id === itemId);
  if (!item) return { ok: false, message: 'Celestic treasury item not found.' };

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

export function claimSpearPillarDailyStamp(): { ok: boolean; alreadyClaimed: boolean; message: string } {
  const st = loadSpearPillarState();
  if (st.dailyStampClaimed) {
    sfx.blip();
    return {
      ok: false,
      alreadyClaimed: true,
      message: "Today's Spear Pillar 3/3 Stamp Card bonus (+₽300 & +5 BP) was already claimed! Return tomorrow.",
    };
  }
  const doneCount =
    (st.dailyTasksToday.blessing ? 1 : 0) +
    (st.dailyTasksToday.align ? 1 : 0) +
    (st.dailyTasksToday.trial ? 1 : 0);
  if (doneCount < 3) {
    sfx.bump();
    return {
      ok: false,
      alreadyClaimed: false,
      message: `Spear Pillar Stamp Card (${doneCount}/3): receive an Astral Blessing, align the Tri-Orbs, and finish a Summit Trial today!`,
    };
  }

  st.dailyStampClaimed = true;
  saveSpearPillarState(st);
  gameStore.addMoney(300);
  gameStore.addBp(5);
  sfx.catchSuccess();
  return {
    ok: true,
    alreadyClaimed: false,
    message: '3/3 SPEAR PILLAR STAMP COMPLETE! Awarded +₽300 & +5 BP!',
  };
}

export function recordSpearPillarWin(kind: 'creation' | 'cynthia' | 'origin'): {
  firstCreationClear: boolean;
  message: string;
  state: SpearPillarState;
} {
  const st = loadSpearPillarState();
  const firstCreationClear = !st.creationCleared;
  st.creationCleared = true;
  if (kind === 'origin') {
    st.originCleared = true;
  }
  st.sanctumWins += 1;
  st.dailyTasksToday.trial = true;

  if (firstCreationClear) {
    gameStore.addBagItem('dawn_stone', 1);
    gameStore.addBagItem('star_piece', 1);
    gameStore.addBp(10);
  } else if (kind === 'origin') {
    gameStore.addBp(18);
  } else if (kind === 'cynthia') {
    gameStore.addBp(14);
  } else {
    gameStore.addBp(10);
  }

  saveSpearPillarState(st);
  return {
    firstCreationClear,
    message: firstCreationClear
      ? 'CREATION DUO CONQUERED! Received +1 Dawn Stone, +1 Star Piece, & +10 BP — Static Wild Dialga & Palkia + Champion Cynthia 3v3 & Hall of Origin unlocked!'
      : kind === 'origin'
        ? 'HALL OF ORIGIN 3V3 CONQUERED! Awarded +₽680, +18 BP & Heart Scale — Distortion Giratina acknowledges you!'
        : kind === 'cynthia'
          ? 'CHAMPION CYNTHIA 3V3 DEFEATED! Awarded +₽560 & +14 BP!'
          : 'Creation Duo Rematch cleared! Awarded +₽460 & +10 BP!',
    state: st,
  };
}

export function buildSpearCreationTrainer(leadLevel = 24): RouteTrainer {
  const lvl = Math.max(20, Math.min(44, Math.round(leadLevel)));
  return {
    id: SPEAR_CREATION_TRAINER_ID,
    name: 'Dialga & Palkia',
    title: 'Creation Duo 2v2',
    x: 9,
    y: 3,
    facing: 'down',
    sightRange: 0,
    shirtColor: '#1e1b4b',
    hairColor: '#38bdf8',
    capColor: '#facc15',
    npcSpriteId: 'dialga',
    introLine: 'TIME AND SPACE CONVERGE! "Show the rulers of Sinnoh your true strength aboard Spear Pillar!"',
    defeatLine: 'The Adamant & Lustrous Orbs chime together above Mt. Coronet!',
    rewardMoney: 460,
    rewardXp: 180,
    arenaTheme: 'cosmic',
    rewardBond: 5,
    skipDefeatedMark: true,
    allowRetreat: true,
    retreatLine: 'Time and Space settle back into the marble sanctuary.',
    defeatHealLine: 'Starlight from the Astral Basin restores your team.',
    vaultRewardTag: '+₽460 & +10 BP + Dawn Stone & Star Piece',
    team: [
      {
        name: 'Temporal Dialga',
        critterId: 'dialga',
        type: 'Steel',
        level: lvl,
        hp: 118 + lvl * 4,
        color: '#38bdf8',
        moves: ['roar_of_time', 'dragon_pulse', 'iron_head', 'earth_power'],
      },
      {
        name: 'Spatial Palkia',
        critterId: 'palkia',
        type: 'Water',
        level: Math.min(46, lvl + 1),
        hp: 120 + (lvl + 1) * 4,
        color: '#e879f9',
        moves: ['spacial_rend', 'dragon_pulse', 'ice_beam', 'earth_power'],
      },
    ],
  };
}

export function buildSpearCynthiaTrainer(leadLevel = 26): RouteTrainer {
  const lvl = Math.max(22, Math.min(46, Math.round(leadLevel)));
  return {
    id: SPEAR_CYNTHIA_TRAINER_ID,
    name: 'Champion Cynthia',
    title: 'Sinnoh Summit 3v3',
    x: 5,
    y: 3,
    facing: 'down',
    sightRange: 0,
    shirtColor: '#0f172a',
    hairColor: '#fde047',
    capColor: '#1e293b',
    npcSpriteId: 'dialga',
    introLine: 'CHAMPION CYNTHIA STEPS FORWARD! "When every life meets another life, something will be born. Let our Pokémon speak atop Spear Pillar!"',
    defeatLine: 'Extraordinary battle! That synergy shines brighter than Spear Pillar itself!',
    rewardMoney: 560,
    rewardXp: 220,
    arenaTheme: 'cosmic',
    rewardBond: 6,
    bonusHeartScale: true,
    skipDefeatedMark: true,
    allowRetreat: true,
    retreatLine: 'Cynthia smiles thoughtfully beside the Celestic Ruin Tablet.',
    defeatHealLine: 'Warm mountain starlight restores your party.',
    vaultRewardTag: '+₽560 & +14 BP + Heart Scale',
    team: [
      {
        name: "Cynthia's Lucario",
        critterId: 'lucario',
        type: 'Fighting',
        level: lvl,
        hp: 106 + lvl * 4,
        color: '#2563eb',
        moves: ['aura_sphere', 'iron_head', 'shadow_ball', 'dragon_pulse'],
      },
      {
        name: "Cynthia's Garchomp",
        critterId: 'garchomp',
        type: 'Dragon',
        level: Math.min(46, lvl + 1),
        hp: 120 + (lvl + 1) * 4,
        color: '#4338ca',
        moves: ['dragon_pulse', 'earthquake', 'crunch', 'draco_meteor'],
      },
      {
        name: 'Spear Pillar Dialga',
        critterId: 'dialga',
        type: 'Steel',
        level: Math.min(48, lvl + 2),
        hp: 132 + (lvl + 2) * 5,
        color: '#38bdf8',
        moves: ['roar_of_time', 'dragon_pulse', 'earth_power', 'iron_head'],
      },
    ],
  };
}

export function buildSpearOriginTrainer(leadLevel = 28): RouteTrainer {
  const lvl = Math.max(24, Math.min(48, Math.round(leadLevel)));
  return {
    id: SPEAR_ORIGIN_TRAINER_ID,
    name: 'Creation Trio',
    title: 'Hall of Origin 3v3',
    x: 7,
    y: 3,
    facing: 'down',
    sightRange: 0,
    shirtColor: '#312e81',
    hairColor: '#facc15',
    capColor: '#1e1b4b',
    npcSpriteId: 'giratina',
    introLine: 'THE AZURE FLUTE RESOUNDS! "Dialga, Palkia, and Giratina converge at the Hall of Origin Summit!"',
    defeatLine: 'Time, Space, and Antimatter bow together beneath the golden stairs of Mt. Coronet!',
    rewardMoney: 680,
    rewardXp: 260,
    arenaTheme: 'cosmic',
    rewardBond: 7,
    bonusHeartScale: true,
    skipDefeatedMark: true,
    allowRetreat: true,
    retreatLine: 'The Distortion Rift seals quietly behind the Tri-Orb Pedestal.',
    defeatHealLine: 'Cosmic radiance from the Hall of Origin restores your party.',
    vaultRewardTag: '+₽680 & +18 BP + Heart Scale',
    team: [
      {
        name: 'Temporal Dialga',
        critterId: 'dialga',
        type: 'Steel',
        level: lvl,
        hp: 124 + lvl * 4,
        color: '#38bdf8',
        moves: ['roar_of_time', 'dragon_pulse', 'iron_head', 'earth_power'],
      },
      {
        name: 'Spatial Palkia',
        critterId: 'palkia',
        type: 'Water',
        level: Math.min(49, lvl + 1),
        hp: 126 + (lvl + 1) * 4,
        color: '#e879f9',
        moves: ['spacial_rend', 'dragon_pulse', 'ice_beam', 'earth_power'],
      },
      {
        name: 'Distortion Giratina',
        critterId: 'giratina',
        type: 'Ghost',
        level: Math.min(50, lvl + 2),
        hp: 136 + (lvl + 2) * 5,
        color: '#facc15',
        moves: ['shadow_force', 'dragon_pulse', 'shadow_ball', 'earth_power'],
      },
    ],
  };
}
