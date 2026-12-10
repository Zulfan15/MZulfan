import { gameStore, type BagItemKey } from './store';
import { sfx } from './sfx';
import type { RouteTrainer } from './pokemonRpgData';

export const LIGHTHOUSE_STATE_KEY = 'town:lighthouse_v1';
export const LIGHTHOUSE_REMATCH_TRAINER_ID = 'quest-glitter-lighthouse-rematch';

export type LighthouseBeamMode = 'golden' | 'aurora' | 'foghorn';
export type SignalColorId = 'gold' | 'cyan' | 'crimson' | 'emerald';
export type SignalTierId = 'sloop' | 'ferry' | 'galleon';
export type LighthouseDailyTaskId = 'care' | 'survey' | 'trial';

export interface LighthouseState {
  beamMode: LighthouseBeamMode;
  amphyCareDate: string;
  amphyGiftDate: string;
  amphyBond: number;
  amphyBondClaimed: number[];
  scannedSectorsByDate: Record<string, string[]>;
  interceptedSectorsByDate: Record<string, string[]>;
  jasmineWins: number;
  totalScans: number;
  shipsGuided: number;
  signalBestStreak: number;
  signalGuidedDate: string;
  signalGuidedToday: number;
  dailyStampDate: string;
  dailyStampClaimed: boolean;
  dailyTasksToday: {
    care: boolean;
    survey: boolean;
    trial: boolean;
  };
}

export interface LighthouseBeamModeMeta {
  id: LighthouseBeamMode;
  label: string;
  shortLabel: string;
  buffTag: string;
  moneyMult: number;
  bpBonus: number;
  shinyBoost: boolean;
  desc: string;
  accentColor: string;
}

export const LIGHTHOUSE_BEAM_MODES: readonly LighthouseBeamModeMeta[] = [
  {
    id: 'golden',
    label: 'Golden Searchlight',
    shortLabel: 'GOLDEN',
    buffTag: 'PAYOUT +15% ₽',
    moneyMult: 1.15,
    bpBonus: 0,
    shinyBoost: false,
    desc: 'Solar sweep boosts Signal Escort & Horizon Spyglass ₽ rewards by +15%.',
    accentColor: '#eab308',
  },
  {
    id: 'aurora',
    label: 'Aurora Prism',
    shortLabel: 'AURORA',
    buffTag: '2× RARE & SHINY LENS',
    moneyMult: 1,
    bpBonus: 0,
    shinyBoost: true,
    desc: 'Cyan-emerald prism refraction boosts rare Spyglass & Sonar encounter focus.',
    accentColor: '#0284c7',
  },
  {
    id: 'foghorn',
    label: 'Crimson Fog-Flare',
    shortLabel: 'FOGHORN',
    buffTag: '+2 BONUS BP ESCORTS',
    moneyMult: 1,
    bpBonus: 2,
    shinyBoost: false,
    desc: 'Storm flare awards +2 extra BP on every successful Signal Lamp vessel escort.',
    accentColor: '#dc2626',
  },
];

export type LighthouseSectorId = 'north_reef' | 'whirl_basin' | 'galleon_rift';

export interface LighthouseHorizonSector {
  id: LighthouseSectorId;
  name: string;
  coordsLabel: string;
  iconKey: 'dowsing_radar' | 'pokenav' | 'super_rod';
  sighting: string;
  spotSpeciesId: string;
  spotSpeciesName: string;
  spotPrimaryType: 'Water' | 'Dragon' | 'Psychic';
  spotColors: [string, string];
}

export const LIGHTHOUSE_HORIZON_SECTORS: readonly LighthouseHorizonSector[] = [
  {
    id: 'north_reef',
    name: 'North Kelp Shoals',
    coordsLabel: '(4, 10)',
    iconKey: 'dowsing_radar',
    sighting: 'Shining sea-glass glint near North Kelp Shoals! Star Pieces and wild Samurott sighted cruising the kelp surface.',
    spotSpeciesId: 'samurott',
    spotSpeciesName: 'Samurott',
    spotPrimaryType: 'Water',
    spotColors: ['#2563eb', '#f8fafc'],
  },
  {
    id: 'whirl_basin',
    name: 'Whirl Islands Mist',
    coordsLabel: '(5, 21)',
    iconKey: 'pokenav',
    sighting: 'Twin tidal vortices parted for a moment around Whirl Sanctum! Silver feathers & Gyarados fins spotted on the horizon.',
    spotSpeciesId: 'gyarados',
    spotSpeciesName: 'Gyarados',
    spotPrimaryType: 'Water',
    spotColors: ['#0284c7', '#fef08a'],
  },
  {
    id: 'galleon_rift',
    name: 'Abyssal Galleon Trench',
    coordsLabel: '(3, 56)',
    iconKey: 'super_rod',
    sighting: 'Deep indigo trench sonar echoed off a sunken hull! Heart Scales, Net Balls & rare Empoleon sightings reported.',
    spotSpeciesId: 'empoleon',
    spotSpeciesName: 'Empoleon',
    spotPrimaryType: 'Water',
    spotColors: ['#0f766e', '#fde047'],
  },
];

export interface WestSeaForecastSpecies {
  speciesId: string;
  name: string;
  type: string;
  spot: string;
  tip: string;
}

export const WEST_SEA_ENCOUNTER_FORECAST: readonly WestSeaForecastSpecies[] = [
  {
    speciesId: 'gyarados',
    name: 'Gyarados',
    type: 'WATER · FLYING',
    spot: 'Open West Sea & Dive Trenches',
    tip: 'Use Super Rod or Dive with Aqua Sonar lit for higher spawns.',
  },
  {
    speciesId: 'samurott',
    name: 'Samurott',
    type: 'WATER',
    spot: 'North Kelp Shoals & Surf Routes',
    tip: 'Partner Coast Guard species; weak to Electric & Grass.',
  },
  {
    speciesId: 'empoleon',
    name: 'Empoleon',
    type: 'WATER · STEEL',
    spot: 'Whirl Basin & Driftwood Reefs',
    tip: 'Resists Ice/Water heavily — bring Electric or Fighting moves.',
  },
  {
    speciesId: 'lugia',
    name: 'Lugia',
    type: 'PSYCHIC · FLYING',
    spot: 'Whirl Islands Silver Sanctum (5, 21)',
    tip: 'Surf west from Beach House Wharf and challenge its Sanctum trial.',
  },
  {
    speciesId: 'kyogre',
    name: 'Kyogre',
    type: 'WATER',
    spot: 'Deep Abyssal Trenches (Sonar Lit)',
    tip: 'Light the Glitter Beacon to double deep-trench encounter focus.',
  },
];

export interface SignalLampColorSpec {
  id: SignalColorId;
  label: string;
  hex: string;
  darkHex: string;
}

export const SIGNAL_LAMP_COLORS: readonly SignalLampColorSpec[] = [
  { id: 'gold', label: 'GOLD', hex: '#facc15', darkHex: '#ca8a04' },
  { id: 'cyan', label: 'CYAN', hex: '#38bdf8', darkHex: '#0284c7' },
  { id: 'crimson', label: 'CRIMSON', hex: '#ef4444', darkHex: '#b91c1c' },
  { id: 'emerald', label: 'EMERALD', hex: '#4ade80', darkHex: '#15803d' },
];

export interface SignalLampTierSpec {
  id: SignalTierId;
  name: string;
  length: number;
  rewardMoney: number;
  rewardBp: number;
  bonusNetBall?: boolean;
  desc: string;
}

export const SIGNAL_LAMP_TIERS: readonly SignalLampTierSpec[] = [
  {
    id: 'sloop',
    name: 'Harbor Sloop',
    length: 3,
    rewardMoney: 120,
    rewardBp: 2,
    desc: '3-Flash coastal approach (+₽120 & +2 BP)',
  },
  {
    id: 'ferry',
    name: 'S.S. Aqua Ferry',
    length: 4,
    rewardMoney: 220,
    rewardBp: 4,
    desc: '4-Flash passenger liner (+₽220 & +4 BP)',
  },
  {
    id: 'galleon',
    name: 'Storm Galleon',
    length: 5,
    rewardMoney: 350,
    rewardBp: 6,
    bonusNetBall: true,
    desc: '5-Flash gale-force escort (+₽350, +6 BP & +1 Net Ball)',
  },
];

export interface LighthouseSupplyItem {
  id: string;
  bagKey: BagItemKey;
  qty: number;
  name: string;
  iconKey: string;
  currency: 'money' | 'bp';
  baseCost: number;
  desc: string;
}

export const LIGHTHOUSE_SUPPLY_SHOP: readonly LighthouseSupplyItem[] = [
  {
    id: 'supply_netball',
    bagKey: 'netball',
    qty: 3,
    name: 'Net Ball ×3',
    iconKey: 'netball',
    currency: 'money',
    baseCost: 450,
    desc: '3× catch boost on Water & Bug Pokémon across West Sea.',
  },
  {
    id: 'supply_ultraball',
    bagKey: 'ultraball',
    qty: 3,
    name: 'Ultra Ball ×3',
    iconKey: 'ultraball',
    currency: 'money',
    baseCost: 600,
    desc: 'High-grade Spheres built for Whiskered Gyarados & Lugia.',
  },
  {
    id: 'supply_full_restore',
    bagKey: 'full_restore',
    qty: 2,
    name: 'Full Restore ×2',
    iconKey: 'full_restore',
    currency: 'money',
    baseCost: 500,
    desc: 'Fully restores HP & cures all status conditions in battle.',
  },
  {
    id: 'supply_water_stone',
    bagKey: 'water_stone',
    qty: 1,
    name: 'Water Stone',
    iconKey: 'water_stone',
    currency: 'bp',
    baseCost: 12,
    desc: 'Evolution stone for Eevee (Vaporeon) & aquatic partners.',
  },
  {
    id: 'supply_thunder_stone',
    bagKey: 'thunder_stone',
    qty: 1,
    name: 'Thunder Stone',
    iconKey: 'thunder_stone',
    currency: 'bp',
    baseCost: 12,
    desc: 'Evolution stone for Pikachu & Eevee (Jolteon).',
  },
  {
    id: 'supply_heart_scale',
    bagKey: 'heart_scale',
    qty: 1,
    name: 'Heart Scale',
    iconKey: 'heart_scale',
    currency: 'bp',
    baseCost: 10,
    desc: 'Rare sea scale used to relearn forgotten signature moves.',
  },
];

function getTodayStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const DEFAULT_LIGHTHOUSE_STATE: LighthouseState = {
  beamMode: 'golden',
  amphyCareDate: '',
  amphyGiftDate: '',
  amphyBond: 0,
  amphyBondClaimed: [],
  scannedSectorsByDate: {},
  interceptedSectorsByDate: {},
  jasmineWins: 0,
  totalScans: 0,
  shipsGuided: 0,
  signalBestStreak: 0,
  signalGuidedDate: '',
  signalGuidedToday: 0,
  dailyStampDate: '',
  dailyStampClaimed: false,
  dailyTasksToday: {
    care: false,
    survey: false,
    trial: false,
  },
};

function freshDefaultLighthouseState(): LighthouseState {
  return {
    ...DEFAULT_LIGHTHOUSE_STATE,
    amphyBondClaimed: [],
    scannedSectorsByDate: {},
    interceptedSectorsByDate: {},
    dailyTasksToday: { care: false, survey: false, trial: false },
  };
}

function normalizeDailyRollovers(st: LighthouseState): LighthouseState {
  const today = getTodayStamp();
  if (st.signalGuidedDate !== today) {
    st.signalGuidedDate = today;
    st.signalGuidedToday = 0;
  }
  if (st.dailyStampDate !== today) {
    st.dailyStampDate = today;
    st.dailyStampClaimed = false;
    st.dailyTasksToday = { care: false, survey: false, trial: false };
  }
  return st;
}

export function loadLighthouseState(): LighthouseState {
  if (typeof window === 'undefined') {
    return normalizeDailyRollovers(freshDefaultLighthouseState());
  }
  try {
    const raw = window.localStorage.getItem(LIGHTHOUSE_STATE_KEY);
    if (!raw) return normalizeDailyRollovers(freshDefaultLighthouseState());
    const parsed = JSON.parse(raw) as Partial<LighthouseState>;
    const beamMode: LighthouseBeamMode =
      parsed.beamMode === 'aurora' || parsed.beamMode === 'foghorn' ? parsed.beamMode : 'golden';
    const hydrated: LighthouseState = {
      ...DEFAULT_LIGHTHOUSE_STATE,
      ...parsed,
      beamMode,
      amphyBond: typeof parsed.amphyBond === 'number' ? Math.max(0, Math.min(5, parsed.amphyBond)) : 0,
      amphyBondClaimed: Array.isArray(parsed.amphyBondClaimed) ? parsed.amphyBondClaimed : [],
      scannedSectorsByDate:
        parsed.scannedSectorsByDate && typeof parsed.scannedSectorsByDate === 'object'
          ? parsed.scannedSectorsByDate
          : {},
      interceptedSectorsByDate:
        parsed.interceptedSectorsByDate && typeof parsed.interceptedSectorsByDate === 'object'
          ? parsed.interceptedSectorsByDate
          : {},
      amphyGiftDate: typeof parsed.amphyGiftDate === 'string' ? parsed.amphyGiftDate : '',
      shipsGuided: typeof parsed.shipsGuided === 'number' ? parsed.shipsGuided : 0,
      signalBestStreak: typeof parsed.signalBestStreak === 'number' ? parsed.signalBestStreak : 0,
      signalGuidedToday: typeof parsed.signalGuidedToday === 'number' ? parsed.signalGuidedToday : 0,
      dailyStampClaimed: Boolean(parsed.dailyStampClaimed),
      dailyTasksToday: {
        care: Boolean(parsed.dailyTasksToday?.care),
        survey: Boolean(parsed.dailyTasksToday?.survey),
        trial: Boolean(parsed.dailyTasksToday?.trial),
      },
    };
    return normalizeDailyRollovers(hydrated);
  } catch {
    return normalizeDailyRollovers(freshDefaultLighthouseState());
  }
}

export function saveLighthouseState(next: LighthouseState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LIGHTHOUSE_STATE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent('town:lighthouse-updated', { detail: next }));
}

export function setLighthouseBeamMode(mode: LighthouseBeamMode): LighthouseState {
  const st = loadLighthouseState();
  st.beamMode = mode;
  saveLighthouseState(st);
  sfx.select();
  return st;
}

export function getTodayScannedSectors(st = loadLighthouseState()): string[] {
  const today = getTodayStamp();
  const arr = st.scannedSectorsByDate[today];
  return Array.isArray(arr) ? arr : [];
}

export function getTodayInterceptedSectors(st = loadLighthouseState()): string[] {
  const today = getTodayStamp();
  const arr = st.interceptedSectorsByDate[today];
  return Array.isArray(arr) ? arr : [];
}

export function markSpyglassSectorIntercepted(sectorId: LighthouseSectorId): LighthouseState {
  const st = loadLighthouseState();
  const today = getTodayStamp();
  const list = Array.isArray(st.interceptedSectorsByDate[today]) ? [...st.interceptedSectorsByDate[today]] : [];
  if (!list.includes(sectorId)) {
    list.push(sectorId);
    st.interceptedSectorsByDate[today] = list;
    st.dailyTasksToday.trial = true;
    saveLighthouseState(st);
  }
  return st;
}

export function buildSpyglassInterceptDetail(
  sectorId: LighthouseSectorId,
  leadLevel = 20
) {
  const sector = LIGHTHOUSE_HORIZON_SECTORS.find((s) => s.id === sectorId) || LIGHTHOUSE_HORIZON_SECTORS[0];
  const st = loadLighthouseState();
  const auroraActive = st.beamMode === 'aurora';
  const forcedLevel = Math.max(14, Math.min(44, Math.round(leadLevel * 0.9)));
  return {
    habitat: 'water' as const,
    superRod: auroraActive || sector.id === 'galleon_rift',
    zoneName: 'Glitter Lighthouse Spyglass',
    zoneIcon: '🔭',
    forcedLevel,
    forcedSpecies: {
      id: sector.spotSpeciesId,
      name: sector.spotSpeciesName,
      type: sector.spotPrimaryType,
      rarity: 'rare' as const,
      colors: sector.spotColors,
      blurb: `Spotted through Olivine's Brass Horizon Telescope at ${sector.name} ${sector.coordsLabel}!`,
    },
  };
}

export function claimAmphyLuminescenceGift(rng: () => number = Math.random): {
  ok: boolean;
  message: string;
  rewardName?: string;
  state: LighthouseState;
} {
  const st = loadLighthouseState();
  const today = getTodayStamp();
  if (st.amphyCareDate !== today) {
    sfx.bump();
    return {
      ok: false,
      message: 'Give Amphy Secret Medicine first today before claiming the Amphy Luminescence Gift!',
      state: st,
    };
  }
  if (st.amphyGiftDate === today) {
    sfx.blip();
    return {
      ok: false,
      message: "Amphy's daily Luminescence Gift was already collected today! Check back tomorrow.",
      state: st,
    };
  }
  const drops: Array<{ key: BagItemKey; name: string }> = [
    { key: 'netball', name: '1× Net Ball' },
    { key: 'hyper_potion', name: '1× Hyper Potion' },
    { key: 'star_piece', name: '1× Star Piece' },
  ];
  const picked = drops[Math.min(drops.length - 1, Math.floor(rng() * drops.length))];
  st.amphyGiftDate = today;
  st.amphyBond = Math.min(5, st.amphyBond + 1);
  saveLighthouseState(st);

  gameStore.addBagItem(picked.key, 1);
  gameStore.addMoney(75);
  gameStore.boostLeadFriendship(4);
  sfx.catchSuccess();

  return {
    ok: true,
    rewardName: picked.name,
    message: `AMPHY LUMINESCENCE GIFT! Warm static spark yielded ${picked.name}, +₽75 & Lead Bond +4!`,
    state: st,
  };
}

export function markLighthouseDailyTask(taskId: LighthouseDailyTaskId): LighthouseState {
  const st = loadLighthouseState();
  if (!st.dailyTasksToday[taskId]) {
    st.dailyTasksToday[taskId] = true;
    saveLighthouseState(st);
  }
  return st;
}

export function claimLighthouseDailyStampBonus(): { ok: boolean; alreadyClaimed: boolean; message: string } {
  const st = loadLighthouseState();
  if (st.dailyStampClaimed) {
    sfx.blip();
    return {
      ok: false,
      alreadyClaimed: true,
      message: "Today's Lighthouse Stamp Card bonus (+₽300 & +5 BP) was already claimed! Return tomorrow.",
    };
  }
  const doneCount =
    (st.dailyTasksToday.care ? 1 : 0) +
    (st.dailyTasksToday.survey ? 1 : 0) +
    (st.dailyTasksToday.trial ? 1 : 0);
  if (doneCount < 3) {
    sfx.bump();
    return {
      ok: false,
      alreadyClaimed: false,
      message: `Daily Keeper Stamp Card (${doneCount}/3): complete Amphy/Dynamo Care, Signal Lamp/Scan, and Jasmine/West Sea Sail today!`,
    };
  }
  st.dailyStampClaimed = true;
  saveLighthouseState(st);
  gameStore.addMoney(300);
  gameStore.addBp(5);
  sfx.catchSuccess();
  return {
    ok: true,
    alreadyClaimed: false,
    message: '3/3 KEEPER STAMP CARD COMPLETE! Awarded +₽300 & +5 BP!',
  };
}

export function careForLighthouseAmphy(): {
  alreadyCared: boolean;
  bondMilestoneText?: string;
  message: string;
  state: LighthouseState;
} {
  const st = loadLighthouseState();
  const today = getTodayStamp();
  st.dailyTasksToday.care = true;
  gameStore.healAllParty();

  if (st.amphyCareDate === today) {
    saveLighthouseState(st);
    sfx.heal();
    return {
      alreadyCared: true,
      message: `Amphy chirps warmly ("Phaaa-roh!"). Party HP 100% healed! (Bond ${st.amphyBond}/5 · daily ₽150 already claimed today.)`,
      state: st,
    };
  }

  st.amphyCareDate = today;
  st.amphyBond = Math.min(5, st.amphyBond + 1);
  let bondMilestoneText: string | undefined;

  if (st.amphyBond >= 3 && !st.amphyBondClaimed.includes(3)) {
    st.amphyBondClaimed.push(3);
    gameStore.addBagItem('star_piece', 1);
    bondMilestoneText = 'Bond Lv.3 Gift: +1 Star Piece!';
  } else if (st.amphyBond >= 5 && !st.amphyBondClaimed.includes(5)) {
    st.amphyBondClaimed.push(5);
    gameStore.addBagItem('thunder_stone', 1);
    bondMilestoneText = 'Max Bond Lv.5 Gift: +1 Thunder Stone!';
  }

  saveLighthouseState(st);
  gameStore.boostLeadFriendship(6);
  gameStore.addMoney(150);
  sfx.catchSuccess();

  return {
    alreadyCared: false,
    bondMilestoneText,
    message: `AMPHY BLESSING! Secret Medicine restored 100% Party HP, Lead Bond +6, Amphy Bond ${st.amphyBond}/5, & +₽150!${bondMilestoneText ? ` ${bondMilestoneText}` : ''}`,
    state: st,
  };
}

export function scanHorizonSector(sectorId: LighthouseSectorId): {
  ok: boolean;
  alreadyScanned: boolean;
  sighting: string;
  completedAllToday: boolean;
  scannedCount: number;
  message: string;
} {
  const sector = LIGHTHOUSE_HORIZON_SECTORS.find((s) => s.id === sectorId);
  if (!sector) {
    return {
      ok: false,
      alreadyScanned: false,
      sighting: '',
      completedAllToday: false,
      scannedCount: 0,
      message: 'Unknown West Sea sector.',
    };
  }

  const st = loadLighthouseState();
  const today = getTodayStamp();
  const todayList = Array.isArray(st.scannedSectorsByDate[today]) ? [...st.scannedSectorsByDate[today]] : [];
  if (todayList.includes(sectorId)) {
    sfx.blip();
    return {
      ok: true,
      alreadyScanned: true,
      sighting: sector.sighting,
      completedAllToday: todayList.length >= LIGHTHOUSE_HORIZON_SECTORS.length,
      scannedCount: todayList.length,
      message: `${sector.name} already logged today (${todayList.length}/3): ${sector.sighting}`,
    };
  }

  todayList.push(sectorId);
  st.scannedSectorsByDate[today] = todayList;
  st.totalScans += 1;
  st.dailyTasksToday.survey = true;
  const beamMeta = LIGHTHOUSE_BEAM_MODES.find((b) => b.id === st.beamMode) || LIGHTHOUSE_BEAM_MODES[0];
  const scanMoney = Math.round(60 * beamMeta.moneyMult);
  saveLighthouseState(st);
  gameStore.addMoney(scanMoney);

  const completedAllToday = todayList.length >= LIGHTHOUSE_HORIZON_SECTORS.length;
  if (completedAllToday) {
    gameStore.addBagItem('netball', 1);
    gameStore.addBp(2);
    sfx.catchSuccess();
    return {
      ok: true,
      alreadyScanned: false,
      sighting: sector.sighting,
      completedAllToday: true,
      scannedCount: todayList.length,
      message: `3/3 FULL HORIZON LOGGED! (+₽${scanMoney}, +1 Net Ball & +2 BP!) Wild ${sector.spotSpeciesName} spotted — tap INTERCEPT!`,
    };
  }

  sfx.confirm();
  return {
    ok: true,
    alreadyScanned: false,
    sighting: sector.sighting,
    completedAllToday: false,
    scannedCount: todayList.length,
    message: `${sector.name} logged (+₽${scanMoney}, ${todayList.length}/3)! Wild ${sector.spotSpeciesName} ready to INTERCEPT!`,
  };
}

export function generateSignalSequence(length: number, rng: () => number = Math.random): SignalColorId[] {
  const count = Math.max(1, Math.min(8, Math.floor(length)));
  const out: SignalColorId[] = [];
  for (let i = 0; i < count; i++) {
    const idx = Math.min(
      SIGNAL_LAMP_COLORS.length - 1,
      Math.max(0, Math.floor(rng() * SIGNAL_LAMP_COLORS.length))
    );
    out.push(SIGNAL_LAMP_COLORS[idx].id);
  }
  return out;
}

export function claimSignalLampReward(tierId: SignalTierId): {
  paidFullReward: boolean;
  guidedToday: number;
  message: string;
  state: LighthouseState;
} {
  const tier = SIGNAL_LAMP_TIERS.find((t) => t.id === tierId) || SIGNAL_LAMP_TIERS[0];
  const st = loadLighthouseState();
  const beamMeta = LIGHTHOUSE_BEAM_MODES.find((b) => b.id === st.beamMode) || LIGHTHOUSE_BEAM_MODES[0];
  st.shipsGuided += 1;
  st.signalBestStreak = Math.max(st.signalBestStreak, tier.length);
  st.dailyTasksToday.survey = true;

  const underDailyCap = st.signalGuidedToday < 3;
  st.signalGuidedToday += 1;

  if (underDailyCap) {
    const earnedMoney = Math.round(tier.rewardMoney * beamMeta.moneyMult);
    const earnedBp = tier.rewardBp + beamMeta.bpBonus;
    gameStore.addMoney(earnedMoney);
    gameStore.addBp(earnedBp);
    let extraNote = '';
    if (tier.bonusNetBall && st.signalGuidedToday === 1) {
      gameStore.addBagItem('netball', 1);
      extraNote = ' & +1 Net Ball';
    }
    saveLighthouseState(st);
    sfx.catchSuccess();
    return {
      paidFullReward: true,
      guidedToday: st.signalGuidedToday,
      message: `${tier.name.toUpperCase()} SAFELY GUIDED (${beamMeta.shortLabel} LENS)! Earned +₽${earnedMoney}, +${earnedBp} BP${extraNote}! (${st.signalGuidedToday}/3 daily)`,
      state: st,
    };
  }

  saveLighthouseState(st);
  sfx.confirm();
  return {
    paidFullReward: false,
    guidedToday: st.signalGuidedToday,
    message: `${tier.name.toUpperCase()} guided! Total ships guided: ${st.shipsGuided} (daily 3/3 bounty cap reached).`,
    state: st,
  };
}

export function recordJasmineLighthouseWin(): LighthouseState {
  const st = loadLighthouseState();
  st.jasmineWins += 1;
  st.amphyBond = Math.min(5, st.amphyBond + 1);
  st.dailyTasksToday.trial = true;
  saveLighthouseState(st);
  return st;
}

export function computeLighthouseDiscountPct(tier: 'deckhand' | 'watcher' | 'warden' | 'master'): number {
  if (tier === 'master') return 15;
  if (tier === 'warden') return 10;
  if (tier === 'watcher') return 5;
  return 0;
}

export function buyLighthouseSupplyItem(
  itemId: string,
  discountPct: number
): { ok: boolean; message: string } {
  const item = LIGHTHOUSE_SUPPLY_SHOP.find((it) => it.id === itemId);
  if (!item) return { ok: false, message: 'Supply item not found.' };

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
    message: `Purchased ${item.name} for ${item.currency === 'money' ? `₽${finalCost}` : `${finalCost} BP`}! Added to Bag.`,
  };
}

export function getLighthouseKeeperRank(input: {
  lighthouseLit: boolean;
  jasmineWins: number;
  chartCount: number;
  whirlCleared: boolean;
  totalScans: number;
  shipsGuided?: number;
}): {
  title: string;
  tier: 'deckhand' | 'watcher' | 'warden' | 'master';
  points: number;
  nextPoints: number;
  discountPct: number;
  badgeColor: string;
} {
  const guidedPts = Math.min(3, input.shipsGuided || 0);
  const points =
    (input.lighthouseLit ? 3 : 0) +
    Math.min(4, input.jasmineWins * 2) +
    input.chartCount +
    (input.whirlCleared ? 2 : 0) +
    Math.min(3, Math.floor(input.totalScans / 2)) +
    guidedPts;

  if (points >= 10) {
    return {
      title: 'Olivine Master Keeper',
      tier: 'master',
      points,
      nextPoints: 10,
      discountPct: computeLighthouseDiscountPct('master'),
      badgeColor: '#eab308',
    };
  }
  if (points >= 6) {
    return {
      title: 'Beacon Warden',
      tier: 'warden',
      points,
      nextPoints: 10,
      discountPct: computeLighthouseDiscountPct('warden'),
      badgeColor: '#0284c7',
    };
  }
  if (points >= 3) {
    return {
      title: 'Signal Watcher',
      tier: 'watcher',
      points,
      nextPoints: 6,
      discountPct: computeLighthouseDiscountPct('watcher'),
      badgeColor: '#16a34a',
    };
  }
  return {
    title: 'Deckhand',
    tier: 'deckhand',
    points,
    nextPoints: 3,
    discountPct: computeLighthouseDiscountPct('deckhand'),
    badgeColor: '#64748b',
  };
}

export function buildLighthouseRematchTrainer(leadLevel = 22): RouteTrainer {
  const lvl = Math.max(18, Math.min(42, Math.round(leadLevel)));
  return {
    id: LIGHTHOUSE_REMATCH_TRAINER_ID,
    name: 'Beacon Keeper Jasmine',
    title: 'Olivine Beacon Master',
    x: 5,
    y: 3,
    facing: 'down',
    sightRange: 0,
    shirtColor: '#f8fafc',
    hairColor: '#92400e',
    capColor: '#eab308',
    npcSpriteId: 'npc_char_20',
    introLine: 'Our Fresnel Beacon shines across the sea! Let me test your full bond in a 3v3 Glitter Lighthouse Master match!',
    defeatLine: 'Your radiant teamwork rivals Amphy itself! Take this Battle Point honor!',
    rewardMoney: 450,
    rewardXp: 180,
    arenaTheme: 'colosseum',
    rewardBond: 5,
    skipDefeatedMark: true,
    allowRetreat: true,
    retreatLine: 'Step up to the Fresnel pedestal whenever you want another Lighthouse spar.',
    defeatHealLine: 'Dynamo Volt Coils recharge your team.',
    vaultRewardTag: '+₽450 & +10 BP',
    team: [
      {
        name: 'Beacon Rotom',
        critterId: 'rotom',
        type: 'Electric',
        level: lvl,
        hp: 94 + lvl * 4,
        color: '#f59e0b',
        moves: ['thunderbolt', 'shadow_ball', 'electro_shot'],
      },
      {
        name: 'Tower Magnezone',
        critterId: 'magnezone',
        type: 'Electric',
        level: Math.min(42, lvl + 1),
        hp: 108 + (lvl + 1) * 4,
        color: '#64748b',
        moves: ['electro_shot', 'iron_head', 'thunderbolt'],
      },
      {
        name: 'Lighthouse Archaludon',
        critterId: 'archaludon',
        type: 'Steel',
        level: Math.min(44, lvl + 2),
        hp: 118 + (lvl + 2) * 4,
        color: '#94a3b8',
        moves: ['electro_shot', 'iron_head', 'dragon_pulse'],
      },
    ],
  };
}
