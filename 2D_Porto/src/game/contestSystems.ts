import type { BagItemKey } from './store';

export type ContestCat = 'cool' | 'beauty' | 'cute' | 'smart' | 'tough';
export type ContestRankId = 'normal' | 'super' | 'master';
export type ContestJudgeId = 'fantina' | 'wallace' | 'cynthia';

export interface ContestCategoryMeta {
  id: ContestCat;
  label: string;
  iconKey: string;
  ribbon: string;
  color: string;
  favoredTypes: string[];
}

export const CONTEST_CAT_META: Record<ContestCat, ContestCategoryMeta> = {
  cool: {
    id: 'cool',
    label: 'Cool',
    iconKey: 'ribbon_cool',
    ribbon: 'Cool Master Ribbon',
    color: '#e85838',
    favoredTypes: ['Fire', 'Electric', 'Fighting', 'Dragon'],
  },
  beauty: {
    id: 'beauty',
    label: 'Beauty',
    iconKey: 'ribbon_beauty',
    ribbon: 'Beauty Master Ribbon',
    color: '#3b8be8',
    favoredTypes: ['Water', 'Fairy', 'Psychic', 'Ghost'],
  },
  cute: {
    id: 'cute',
    label: 'Cute',
    iconKey: 'ribbon_cute',
    ribbon: 'Cute Master Ribbon',
    color: '#ec4899',
    favoredTypes: ['Fairy', 'Normal', 'Electric', 'Water'],
  },
  smart: {
    id: 'smart',
    label: 'Smart',
    iconKey: 'ribbon_smart',
    ribbon: 'Smart Master Ribbon',
    color: '#22c55e',
    favoredTypes: ['Psychic', 'Grass', 'Ghost', 'Bug', 'Dark'],
  },
  tough: {
    id: 'tough',
    label: 'Tough',
    iconKey: 'ribbon_tough',
    ribbon: 'Tough Master Ribbon',
    color: '#f59e0b',
    favoredTypes: ['Steel', 'Rock', 'Fighting', 'Dragon', 'Fire'],
  },
};

export const OFFICIAL_MASTER_RIBBONS: string[] = [
  CONTEST_CAT_META.cool.ribbon,
  CONTEST_CAT_META.beauty.ribbon,
  CONTEST_CAT_META.cute.ribbon,
  CONTEST_CAT_META.smart.ribbon,
  CONTEST_CAT_META.tough.ribbon,
];

const MASTER_RIBBON_SET = new Set<string>(OFFICIAL_MASTER_RIBBONS);

/** Counts only official 5-category Master Ribbons (ignoring Poke Center / event ribbons). */
export function countMasterRibbons(
  roster: Array<{ ribbons?: string[] }>
): { count: number; earnedSet: Set<string> } {
  const earnedSet = new Set<string>();
  for (const pk of roster) {
    for (const r of pk.ribbons || []) {
      if (MASTER_RIBBON_SET.has(r)) {
        earnedSet.add(r);
      }
    }
  }
  return { count: earnedSet.size, earnedSet };
}

export interface ContestRankSpec {
  id: ContestRankId;
  label: string;
  rivalMin: number;
  rivalMax: number;
  rivalRoundMin: number;
  rivalRoundMax: number;
  rewardMoney: number;
  rewardBp: number;
  xpWin: number;
  xpLose: number;
}

export const CONTEST_RANKS: Record<ContestRankId, ContestRankSpec> = {
  normal: {
    id: 'normal',
    label: 'Normal',
    rivalMin: 12,
    rivalMax: 21,
    rivalRoundMin: 11,
    rivalRoundMax: 20,
    rewardMoney: 450,
    rewardBp: 3,
    xpWin: 75,
    xpLose: 30,
  },
  super: {
    id: 'super',
    label: 'Super',
    rivalMin: 17,
    rivalMax: 27,
    rivalRoundMin: 14,
    rivalRoundMax: 25,
    rewardMoney: 650,
    rewardBp: 6,
    xpWin: 100,
    xpLose: 40,
  },
  master: {
    id: 'master',
    label: 'Master',
    rivalMin: 22,
    rivalMax: 33,
    rivalRoundMin: 17,
    rivalRoundMax: 29,
    rewardMoney: 950,
    rewardBp: 12,
    xpWin: 140,
    xpLose: 55,
  },
};

export interface ContestJudgeSpec {
  id: ContestJudgeId;
  name: string;
  title: string;
  specialty: ContestCat;
  desc: string;
}

export const CONTEST_JUDGES: ContestJudgeSpec[] = [
  {
    id: 'fantina',
    name: 'MC Fantina',
    title: 'Hearthome Star Judge',
    specialty: 'cute',
    desc: 'Rewards expressive appeals (+5 Spotlight when uncrowded).',
  },
  {
    id: 'wallace',
    name: 'Master Wallace',
    title: 'Beauty Maestro Judge',
    specialty: 'beauty',
    desc: 'Favors graceful elegance (+5 Spotlight when uncrowded).',
  },
  {
    id: 'cynthia',
    name: 'Champion Cynthia',
    title: 'Sinnoh Legend Judge',
    specialty: 'cool',
    desc: 'Appraises fearless poise (+5 Spotlight when uncrowded).',
  },
];

export interface ContestAccessorySpec {
  id: string;
  name: string;
  focusCat: ContestCat | 'all';
  cost: number;
  iconKey: string;
  matchBonus: number;
  otherBonus: number;
  desc: string;
}

export const CONTEST_ACCESSORIES: ContestAccessorySpec[] = [
  {
    id: 'scarf_red',
    name: 'Red Scarf',
    focusCat: 'cool',
    cost: 350,
    iconKey: 'ribbon_cool',
    matchBonus: 14,
    otherBonus: 4,
    desc: '+14 Cool Visual Score (+4 in other categories)',
  },
  {
    id: 'scarf_blue',
    name: 'Blue Scarf',
    focusCat: 'beauty',
    cost: 350,
    iconKey: 'ribbon_beauty',
    matchBonus: 14,
    otherBonus: 4,
    desc: '+14 Beauty Visual Score (+4 in other categories)',
  },
  {
    id: 'scarf_pink',
    name: 'Pink Scarf',
    focusCat: 'cute',
    cost: 350,
    iconKey: 'ribbon_cute',
    matchBonus: 14,
    otherBonus: 4,
    desc: '+14 Cute Visual Score (+4 in other categories)',
  },
  {
    id: 'scarf_green',
    name: 'Green Scarf',
    focusCat: 'smart',
    cost: 350,
    iconKey: 'ribbon_smart',
    matchBonus: 14,
    otherBonus: 4,
    desc: '+14 Smart Visual Score (+4 in other categories)',
  },
  {
    id: 'scarf_gold',
    name: 'Yellow Scarf',
    focusCat: 'tough',
    cost: 350,
    iconKey: 'ribbon_tough',
    matchBonus: 14,
    otherBonus: 4,
    desc: '+14 Tough Visual Score (+4 in other categories)',
  },
  {
    id: 'starlight_tiara',
    name: 'Starlight Tiara',
    focusCat: 'all',
    cost: 850,
    iconKey: 'contest_mic',
    matchBonus: 12,
    otherBonus: 12,
    desc: '+12 Visual Score across ALL 5 Contest categories',
  },
];

export function computeAccessoryVisualBonus(accId: string | null, cat: ContestCat): number {
  if (!accId) return 0;
  const spec = CONTEST_ACCESSORIES.find((a) => a.id === accId);
  if (!spec) return 0;
  if (spec.focusCat === 'all' || spec.focusCat === cat) return spec.matchBonus;
  return spec.otherBonus;
}

export interface ContestPoffinSpec {
  key: BagItemKey;
  name: string;
  desc: string;
}

export const CONTEST_POFFINS: ContestPoffinSpec[] = [
  {
    key: 'poffin_spicy',
    name: 'Spicy Poffin',
    desc: '+14 Cool & +6 Tough (+50% for Fire / Dragon / Fighting / Electric)',
  },
  {
    key: 'poffin_sweet',
    name: 'Sweet Poffin',
    desc: '+14 Beauty & +6 Cute (+50% for Water / Fairy / Normal)',
  },
  {
    key: 'poffin_dry',
    name: 'Dry Poffin',
    desc: '+14 Smart & +6 Tough (+50% for Grass / Psychic / Ghost / Dark / Steel)',
  },
  {
    key: 'oran_berry',
    name: 'Oran Berry Treat',
    desc: '+5 to your currently selected Contest Condition + Bond',
  },
  {
    key: 'sitrus_berry',
    name: 'Sitrus Berry Treat',
    desc: '+9 to your currently selected Contest Condition + Bond',
  },
];

export function computePoffinGain(
  itemKey: BagItemKey,
  pokemonType: string,
  targetCat: ContestCat
): {
  primaryCat: ContestCat;
  primaryDelta: number;
  secondaryCat?: ContestCat;
  secondaryDelta?: number;
  isFavorite: boolean;
} {
  const tp = (pokemonType || '').toLowerCase();
  const hasAny = (list: string[]) => list.some((t) => tp.includes(t));

  if (itemKey === 'poffin_spicy') {
    const isFav = hasAny(['fire', 'dragon', 'fighting', 'electric']);
    return {
      primaryCat: 'cool',
      primaryDelta: isFav ? 21 : 14,
      secondaryCat: 'tough',
      secondaryDelta: isFav ? 9 : 6,
      isFavorite: isFav,
    };
  }
  if (itemKey === 'poffin_sweet') {
    const isFav = hasAny(['water', 'fairy', 'normal']);
    return {
      primaryCat: 'beauty',
      primaryDelta: isFav ? 21 : 14,
      secondaryCat: 'cute',
      secondaryDelta: isFav ? 9 : 6,
      isFavorite: isFav,
    };
  }
  if (itemKey === 'poffin_dry') {
    const isFav = hasAny(['grass', 'psychic', 'ghost', 'dark', 'steel']);
    return {
      primaryCat: 'smart',
      primaryDelta: isFav ? 21 : 14,
      secondaryCat: 'tough',
      secondaryDelta: isFav ? 9 : 6,
      isFavorite: isFav,
    };
  }
  if (itemKey === 'sitrus_berry') {
    return { primaryCat: targetCat, primaryDelta: 9, isFavorite: false };
  }
  return { primaryCat: targetCat, primaryDelta: 5, isFavorite: false };
}

export function getMoveCategoryAffinity(moveType: string, cat: ContestCat): boolean {
  const meta = CONTEST_CAT_META[cat];
  const lower = (moveType || '').toLowerCase();
  return meta.favoredTypes.some((t) => lower.includes(t.toLowerCase()));
}

export interface AppealEvaluation {
  totalAppeal: number;
  baseAppeal: number;
  isMatch: boolean;
  isRepeat: boolean;
  isCombo: boolean;
  isSetup: boolean;
  isStartle: boolean;
  voltageGain: number;
}

export function evaluateAppealMove(
  mv: { id: string; name: string; type: string; power: number; category: string; effect?: string },
  cat: ContestCat,
  lastMoveId: string | null,
  lastMoveWasSetup: boolean
): AppealEvaluation {
  const power = mv.power || 0;
  const baseAppeal = power <= 0 ? 16 : Math.max(12, Math.round(power * 0.55));
  const isMatch = getMoveCategoryAffinity(mv.type, cat);
  const isRepeat = Boolean(lastMoveId && lastMoveId === mv.id);
  const isCombo = Boolean(lastMoveWasSetup && power > 0);
  const isSetup = power <= 0 || mv.effect === 'boost' || mv.effect === 'calm';
  const isStartle = mv.category === 'physical' && power >= 32;

  let total = baseAppeal;
  if (isMatch) total += 4;
  if (isCombo) total += 12;
  if (isRepeat) total -= 5;
  total = Math.max(4, total);

  const rawVoltage = (mv.category === 'special' ? 2 : 1) + (isMatch ? 1 : 0);
  const voltageGain = Math.min(3, rawVoltage);

  return {
    totalAppeal: total,
    baseAppeal,
    isMatch,
    isRepeat,
    isCombo,
    isSetup,
    isStartle,
    voltageGain,
  };
}

export interface ContestVipMilestone {
  id: string;
  title: string;
  reqDesc: string;
  money: number;
  bp: number;
  bagGrants: Array<{ key: BagItemKey; qty: number }>;
  keyItem?: string;
  rewardText: string;
  isUnlocked: (ribbonCount: number, wins: number) => boolean;
}

export const CONTEST_VIP_MILESTONES: ContestVipMilestone[] = [
  {
    id: 'vip_1_ribbon',
    title: 'Ribbon Debut VIP',
    reqDesc: 'Collect 1 Master Ribbon',
    money: 300,
    bp: 3,
    bagGrants: [
      { key: 'poffin_spicy', qty: 1 },
      { key: 'poffin_sweet', qty: 1 },
    ],
    rewardText: '+₽300 + 3 BP + 2× Poffins',
    isUnlocked: (ribbonCount) => ribbonCount >= 1,
  },
  {
    id: 'vip_3_ribbons',
    title: 'Starlet Syndicate Member',
    reqDesc: 'Collect 3 Master Ribbons',
    money: 600,
    bp: 6,
    bagGrants: [
      { key: 'sitrus_berry', qty: 2 },
      { key: 'heart_scale', qty: 1 },
    ],
    rewardText: '+₽600 + 6 BP + 2× Sitrus Berry + 1× Heart Scale',
    isUnlocked: (ribbonCount) => ribbonCount >= 3,
  },
  {
    id: 'vip_5_ribbons',
    title: 'Grand Dome Star Crest',
    reqDesc: 'Collect all 5 Master Ribbons',
    money: 1500,
    bp: 15,
    bagGrants: [{ key: 'dawn_stone', qty: 1 }],
    keyItem: 'contest_star_crest',
    rewardText: '+₽1,500 + 15 BP + Dawn Stone + Contest Star Crest',
    isUnlocked: (ribbonCount) => ribbonCount >= 5,
  },
  {
    id: 'vip_10_wins',
    title: 'Hearthome Hall Legend',
    reqDesc: 'Win 10 Super Contests',
    money: 1000,
    bp: 12,
    bagGrants: [{ key: 'luxuryball', qty: 2 }],
    rewardText: '+₽1,000 + 12 BP + 2× Luxury Ball',
    isUnlocked: (_r, wins) => wins >= 10,
  },
];

export function getClaimableContestMilestones(
  ribbonCount: number,
  wins: number,
  claimed: string[]
): ContestVipMilestone[] {
  const done = new Set(claimed || []);
  return CONTEST_VIP_MILESTONES.filter(
    (m) => m.isUnlocked(ribbonCount, wins) && !done.has(m.id)
  );
}

export interface RhythmEncoreResult {
  perfects: number;
  goods: number;
  score: number;
  grade: 'S' | 'A' | 'B' | 'C';
  condGain: number;
  money: number;
  bp: number;
}

export function evaluateRhythmEncore(
  hits: Array<'perfect' | 'good' | 'miss'>
): RhythmEncoreResult {
  const perfects = hits.filter((h) => h === 'perfect').length;
  const goods = hits.filter((h) => h === 'good').length;
  const score = perfects * 2 + goods;
  const grade: 'S' | 'A' | 'B' | 'C' =
    score >= 7 ? 'S' : score >= 5 ? 'A' : score >= 2 ? 'B' : 'C';
  const condGain = grade === 'S' ? 12 : grade === 'A' ? 8 : grade === 'B' ? 5 : 2;
  const money = grade === 'S' ? 350 : grade === 'A' ? 220 : grade === 'B' ? 120 : 60;
  const bp = grade === 'S' ? 4 : grade === 'A' ? 2 : grade === 'B' ? 1 : 0;
  return { perfects, goods, score, grade, condGain, money, bp };
}

const EQUIPPED_ACC_KEY = 'pokecontest_equipped_acc_v1';
const RHYTHM_DAILY_KEY = 'pokecontest_rhythm_daily_v1';
const BEST_SCORE_KEY = 'pokecontest_best_score_v1';

export function loadEquippedAccessory(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(EQUIPPED_ACC_KEY);
  } catch {
    return null;
  }
}

export function saveEquippedAccessory(accId: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (accId) window.localStorage.setItem(EQUIPPED_ACC_KEY, accId);
    else window.localStorage.removeItem(EQUIPPED_ACC_KEY);
  } catch {
    /* ignore */
  }
}

export function isDailyRhythmClaimed(dateStr: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(`${RHYTHM_DAILY_KEY}:${dateStr}`) === '1';
  } catch {
    return false;
  }
}

export function markDailyRhythmClaimed(dateStr: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${RHYTHM_DAILY_KEY}:${dateStr}`, '1');
  } catch {
    /* ignore */
  }
}

export function loadContestBestScore(): number {
  if (typeof window === 'undefined') return 0;
  try {
    return Math.max(0, Number(window.localStorage.getItem(BEST_SCORE_KEY) || '0') || 0);
  } catch {
    return 0;
  }
}

export function saveContestBestScore(score: number): number {
  const clean = Math.max(0, Math.round(score));
  if (typeof window !== 'undefined') {
    try {
      const next = Math.max(loadContestBestScore(), clean);
      window.localStorage.setItem(BEST_SCORE_KEY, String(next));
      return next;
    } catch {
      /* ignore */
    }
  }
  return clean;
}
