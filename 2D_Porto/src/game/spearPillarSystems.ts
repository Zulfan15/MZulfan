import { gameStore, type BagItemKey } from './store';
import { sfx } from './sfx';
import type { RouteTrainer } from './pokemonRpgData';

export const SPEAR_PILLAR_STATE_KEY = 'town:spear_pillar_v1';
export const SPEAR_CREATION_TRAINER_ID = 'quest-spear-pillar-creation';
export const SPEAR_CYNTHIA_TRAINER_ID = 'quest-spear-pillar-cynthia';
export const SPEAR_DAILY_ALIGN_LIMIT = 4;

export type SpearAlignTierId = 'time_ring' | 'space_rift' | 'origin_seal';
export type SpearDailyTaskId = 'blessing' | 'align' | 'trial';

export interface SpearPillarState {
  creationCleared: boolean;
  duoOfferDate: string;
  celestialBond: number;
  celestialBondClaimed: number[];
  basinDate: string;
  sanctumWins: number;
  alignmentsTotal: number;
  alignmentsToday: number;
  alignmentsDate: string;
  alignBonusDate: string;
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
    desc: 'Align all 3 Orbs to 0° in 2 steps (+₽110 & +2 BP).',
  },
  {
    id: 'space_rift',
    name: 'Space-Time Nexus (Par 3)',
    initialRings: [2, 2, 2],
    parMoves: 3,
    rewardMoney: 170,
    rewardBp: 4,
    desc: 'Harmonic 3-step celestial alignment (+₽170 & +4 BP).',
  },
  {
    id: 'origin_seal',
    name: 'Hall of Origin Seal (Par 4)',
    initialRings: [1, 1, 2],
    parMoves: 4,
    rewardMoney: 260,
    rewardBp: 6,
    bonusItem: { bagKey: 'star_piece', name: 'Star Piece', qty: 1, firstPerDay: true },
    desc: 'Master 4-step Tri-Orb Seal (+₽260, +6 BP & daily Star Piece!).',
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
  duoOfferDate: '',
  celestialBond: 0,
  celestialBondClaimed: [],
  basinDate: '',
  sanctumWins: 0,
  alignmentsTotal: 0,
  alignmentsToday: 0,
  alignmentsDate: '',
  alignBonusDate: '',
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
      celestialBond: typeof parsed.celestialBond === 'number' ? Math.max(0, Math.min(5, parsed.celestialBond)) : 0,
      celestialBondClaimed: Array.isArray(parsed.celestialBondClaimed) ? parsed.celestialBondClaimed : [],
      sanctumWins: typeof parsed.sanctumWins === 'number' ? parsed.sanctumWins : 0,
      alignmentsTotal: typeof parsed.alignmentsTotal === 'number' ? parsed.alignmentsTotal : 0,
      alignmentsToday: typeof parsed.alignmentsToday === 'number' ? parsed.alignmentsToday : 0,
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

export function recordOrbAlignmentWin(tierId: SpearAlignTierId): {
  paidBounty: boolean;
  moneyEarned: number;
  bpEarned: number;
  bonusItemText: string;
  message: string;
  state: SpearPillarState;
} {
  const spec = SPEAR_ALIGN_TIERS.find((t) => t.id === tierId) || SPEAR_ALIGN_TIERS[0];
  const st = loadSpearPillarState();
  const today = getTodayStamp();

  st.alignmentsTotal += 1;
  st.dailyTasksToday.align = true;

  const paidBounty = st.alignmentsToday < SPEAR_DAILY_ALIGN_LIMIT;
  st.alignmentsToday += 1;

  const moneyEarned = paidBounty ? spec.rewardMoney : 0;
  const bpEarned = paidBounty ? spec.rewardBp : 0;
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

  saveSpearPillarState(st);
  sfx.catchSuccess();

  return {
    paidBounty,
    moneyEarned,
    bpEarned,
    bonusItemText,
    message: paidBounty
      ? `${spec.name.toUpperCase()} ALIGNED! +₽${moneyEarned} & +${bpEarned} BP!${bonusItemText} (${st.alignmentsToday}/${SPEAR_DAILY_ALIGN_LIMIT} daily bounties).`
      : `${spec.name.toUpperCase()} aligned!${bonusItemText} (Daily 4/4 bounty reached — total alignments: ${st.alignmentsTotal}).`,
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

export function recordSpearPillarWin(kind: 'creation' | 'cynthia'): {
  firstCreationClear: boolean;
  message: string;
  state: SpearPillarState;
} {
  const st = loadSpearPillarState();
  const firstCreationClear = !st.creationCleared;
  st.creationCleared = true;
  st.sanctumWins += 1;
  st.dailyTasksToday.trial = true;

  if (firstCreationClear) {
    gameStore.addBagItem('dawn_stone', 1);
    gameStore.addBagItem('star_piece', 1);
    gameStore.addBp(10);
  } else if (kind === 'cynthia') {
    gameStore.addBp(14);
  } else {
    gameStore.addBp(10);
  }

  saveSpearPillarState(st);
  return {
    firstCreationClear,
    message: firstCreationClear
      ? 'CREATION DUO CONQUERED! Received +1 Dawn Stone, +1 Star Piece, & +10 BP — Static Wild Dialga & Palkia + Champion Cynthia 3v3 unlocked!'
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
