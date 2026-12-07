import { gameStore, type BagItemKey } from './store';
import { sfx } from './sfx';
import type { RouteTrainer } from './pokemonRpgData';

export interface ArcadeStats {
  mancalaWins: number;
  mancalaLosses: number;
  mancalaDraws: number;
  voltorbClears: number;
  voltorbBestPot: number;
  clawPlays: number;
  clawJackpots: number;
  slotsSpins: number;
  slotsJackpots: number;
  deoxysBattlesWon: number;
}

export type ClawGrabTier = 'gold' | 'good' | 'miss';

export interface ArcadeRankInfo {
  title: string;
  nextTitle: string | null;
  score: number;
  nextThreshold: number | null;
  badgeColor: string;
  discountPct: number;
}

export const ARCADE_SPARE_CABINET_IDS = [
  'Stone Muncher',
  'Kalah Kart',
  'Pit Fighter',
  'Alpha-Beta Blasters',
] as const;

export const CLAW_COST_COINS = 20;
export const DAILY_COIN_BONUS = 25;

export const ARCADE_VENDING_DRINKS: Record<
  'water' | 'soda' | 'lemonade',
  { name: string; price: number; heal: number; bagKey: BagItemKey; color: string; iconKey: string }
> = {
  water: {
    name: 'Fresh Water',
    price: 50,
    heal: 20,
    bagKey: 'fresh_water',
    color: '#38bdf8',
    iconKey: 'fresh_water',
  },
  soda: {
    name: 'Soda Pop',
    price: 100,
    heal: 50,
    bagKey: 'soda_pop',
    color: '#f43f5e',
    iconKey: 'soda_pop',
  },
  lemonade: {
    name: 'Lemonade',
    price: 160,
    heal: 80,
    bagKey: 'lemonade',
    color: '#facc15',
    iconKey: 'lemonade',
  },
};

const STATS_KEY = 'gamecorner_stats_v1';
const SPARE_COINS_KEY = 'gamecorner_spare_coins_v1';
const VFLIP_LEVEL_KEY = 'gamecorner_vflip_level_v1';
const DAILY_COINS_KEY = 'gamecorner_daily_coins_v1';
const PLUSHES_KEY = 'gamecorner_plushes_v1';
const SECRET_POSTER_KEY = 'gamecorner_secret_poster_v1';
const DAILY_MISSIONS_KEY = 'gamecorner_daily_missions_v1';

export const VIP_CLAW_COST_COINS = 50;
export const SECRET_POSTER_REWARD_COINS = 40;
export const DAILY_CARD_BONUS_COINS = 100;
export const SLOT_COST_PER_LINE = 3;
export const SLOT_BET_OPTIONS = [1, 2, 3] as const;
export type SlotBetLines = (typeof SLOT_BET_OPTIONS)[number];
export const DEOXYS_COSMIC_TRAINER_ID = 'arcade-deoxys-cosmic-2v2';
export const DEOXYS_COSMIC_COIN_REWARD = 120;
export const DEOXYS_COSMIC_BP_REWARD = 10;

const DEFAULT_STATS: ArcadeStats = {
  mancalaWins: 0,
  mancalaLosses: 0,
  mancalaDraws: 0,
  voltorbClears: 0,
  voltorbBestPot: 0,
  clawPlays: 0,
  clawJackpots: 0,
  slotsSpins: 0,
  slotsJackpots: 0,
  deoxysBattlesWon: 0,
};

function getTodayDateStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function dispatchArcadeFx(
  text: string,
  color: string,
  kind: 'win' | 'claw' | 'coin' | 'deoxys' | 'vending' | 'prize',
  propId?: string
) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('town:arcade-fx', {
      detail: { text, color, kind, propId },
    })
  );
}

export function loadArcadeStats(): ArcadeStats {
  if (typeof window === 'undefined') return { ...DEFAULT_STATS };
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    return { ...DEFAULT_STATS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function recordArcadeStat(
  patch: Partial<ArcadeStats> | ((prev: ArcadeStats) => Partial<ArcadeStats>)
): ArcadeStats {
  const prev = loadArcadeStats();
  const delta = typeof patch === 'function' ? patch(prev) : patch;
  const next: ArcadeStats = { ...prev, ...delta };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota
    }
    window.dispatchEvent(new CustomEvent('town:arcade-stats-updated', { detail: next }));
  }
  return next;
}

export function loadVoltorbLevel(): number {
  if (typeof window === 'undefined') return 1;
  try {
    const raw = Number(localStorage.getItem(VFLIP_LEVEL_KEY) || '1');
    if (!Number.isFinite(raw)) return 1;
    return Math.max(1, Math.min(8, Math.floor(raw)));
  } catch {
    return 1;
  }
}

export function saveVoltorbLevel(level: number): number {
  const clamped = Math.max(1, Math.min(8, Math.floor(level)));
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(VFLIP_LEVEL_KEY, String(clamped));
    } catch {
      // ignore storage quota
    }
    window.dispatchEvent(
      new CustomEvent('arcade:sync-visual', {
        detail: { voltorbLevel: clamped },
      })
    );
  }
  return clamped;
}

export function getClaimedSpareCabinets(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SPARE_COINS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function getArcadeRank(stats: ArcadeStats, hasHeuristicBadge: boolean): ArcadeRankInfo {
  const spareCount = getClaimedSpareCabinets().length;
  const plushCount = loadCollectedPlushes().length;
  const posterPts = isSecretPosterFound() ? 2 : 0;
  const score =
    stats.mancalaWins * 5 +
    stats.mancalaDraws * 2 +
    stats.voltorbClears * 3 +
    stats.clawJackpots * 3 +
    stats.clawPlays +
    (stats.slotsJackpots || 0) * 3 +
    (stats.deoxysBattlesWon || 0) * 4 +
    plushCount * 2 +
    spareCount +
    posterPts +
    (hasHeuristicBadge ? 6 : 0);

  if (score >= 28) {
    return { title: 'ARCADE ACE', nextTitle: null, score, nextThreshold: null, badgeColor: '#f59e0b', discountPct: 15 };
  }
  if (score >= 15) {
    return {
      title: 'HIGH ROLLER',
      nextTitle: 'ARCADE ACE',
      score,
      nextThreshold: 28,
      badgeColor: '#a855f7',
      discountPct: 10,
    };
  }
  if (score >= 6) {
    return {
      title: 'CARD SHARK',
      nextTitle: 'HIGH ROLLER',
      score,
      nextThreshold: 15,
      badgeColor: '#0ea5e9',
      discountPct: 5,
    };
  }
  return { title: 'ROOKIE', nextTitle: 'CARD SHARK', score, nextThreshold: 6, badgeColor: '#64748b', discountPct: 0 };
}

export function computeDiscountedPrizeCost(baseCost: number, discountPct: number): number {
  const pct = Math.max(0, Math.min(50, discountPct));
  return Math.max(10, Math.round((baseCost * (100 - pct)) / 100));
}

export function canClaimDailyArcadeCoins(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(DAILY_COINS_KEY) !== getTodayDateStamp();
  } catch {
    return false;
  }
}

export function claimDailyArcadeCoins(): { ok: boolean; message: string; coins: number } {
  if (!canClaimDailyArcadeCoins()) {
    sfx.blip();
    return {
      ok: false,
      coins: 0,
      message: 'Daily Coin Case bonus already claimed today! Come back tomorrow or flip Voltorb tiles.',
    };
  }
  try {
    localStorage.setItem(DAILY_COINS_KEY, getTodayDateStamp());
  } catch {
    // ignore storage errors
  }
  gameStore.addCoins(DAILY_COIN_BONUS);
  gameStore.addStamp('arcade');
  sfx.cashRegister();
  dispatchArcadeFx(`+${DAILY_COIN_BONUS} DAILY COINS!`, '#fde047', 'coin', 'prize-kiosk');
  return {
    ok: true,
    coins: DAILY_COIN_BONUS,
    message: `Daily VIP Bonus! Received +${DAILY_COIN_BONUS} free Game Coins in your Coin Case!`,
  };
}

export function playClawMachine(
  forcedTier?: ClawGrabTier,
  mode: 'standard' | 'vip' = 'standard'
): {
  ok: boolean;
  tier: ClawGrabTier;
  isJackpot: boolean;
  title: string;
  message: string;
  fxText: string;
  fxColor: string;
  unlockedPlush?: ArcadePlushItem;
  plushIsNew?: boolean;
} {
  const isVip = mode === 'vip';
  const cost = isVip ? VIP_CLAW_COST_COINS : CLAW_COST_COINS;
  if (!gameStore.spendCoins(cost)) {
    sfx.bump();
    return {
      ok: false,
      tier: 'miss',
      isJackpot: false,
      title: isVip ? 'VIP Golden Crane' : 'Claw Machine',
      message: `Not enough Game Coins (need ${cost} Coins per play). Flip Voltorb tiles, spin 777 Slots, or claim Daily Coins!`,
      fxText: `NEED ${cost} COINS`,
      fxColor: '#f87171',
    };
  }

  const tier: ClawGrabTier =
    forcedTier ??
    (isVip
      ? Math.random() < 0.48
        ? 'gold'
        : 'good'
      : Math.random() < 0.25
        ? 'gold'
        : Math.random() < 0.78
          ? 'good'
          : 'miss');

  let isJackpot = false;
  const title = isVip ? 'VIP Golden Crane' : 'Claw Machine';
  let message = '';
  let fxText = 'PLUSH GRAB!';
  let fxColor = '#facc15';
  let unlockedPlush: ArcadePlushItem | undefined;
  let plushIsNew = false;

  const grantPlush = () => {
    const res = unlockArcadePlush(undefined, isVip ? 'VIP' : undefined);
    unlockedPlush = res.unlocked;
    plushIsNew = res.isNew;
    return res.isNew
      ? ` Shelf unlocked: NEW ${res.unlocked.name} (${res.totalCollected}/${ARCADE_PLUSH_CATALOG.length})!`
      : ` Duplicate ${res.unlocked.name} converted to +10 Coins!`;
  };

  if (tier === 'gold') {
    isJackpot = true;
    const coinJackpot = isVip ? 120 : 55;
    if (isVip || Math.random() < 0.62) {
      gameStore.addCoins(coinJackpot);
      const plushNote = grantPlush();
      message = `${isVip ? 'VIP GOLD JACKPOT!' : 'GOLD JACKPOT!'} Hooked a Shiny Prize Capsule (+${coinJackpot} Game Coins, +${coinJackpot - cost} net)!${plushNote}`;
      fxText = `+${coinJackpot} COINS JACKPOT!`;
      fxColor = '#fde047';
    } else {
      gameStore.addBagItem('star_piece', 1);
      gameStore.addCoins(20);
      const plushNote = grantPlush();
      message = `GOLD JACKPOT! Snagged a radiant Star Piece (sells for ₽1,200 at Mart) + 20 Coin refund!${plushNote}`;
      fxText = '+1 STAR PIECE!';
      fxColor = '#fde047';
    }
  } else if (tier === 'good') {
    const subRoll = Math.random();
    if (subRoll < 0.28) {
      gameStore.addBagItem('heart_scale', 1);
      message = 'Nice grab! You pulled a sparkling Heart Scale (+1 to Bag for the Move Relearner)!';
      fxText = '+1 HEART SCALE!';
      fxColor = '#f472b6';
    } else if (subRoll < 0.52) {
      gameStore.addBagItem('luxuryball', 1);
      message = 'Sleek catch! Retrieved a collector Luxury Ball (+1 to Bag)!';
      fxText = '+1 LUXURY BALL!';
      fxColor = '#fbbf24';
    } else if (subRoll < 0.76) {
      gameStore.addBagItem('premierball', 1);
      message = 'Clean drop! Retrieved a collector Premier Ball (+1 to Bag)!';
      fxText = '+1 PREMIER BALL!';
      fxColor = '#f8fafc';
    } else if (subRoll < 0.9) {
      gameStore.addBagItem('sitrus_berry', 1);
      message = 'The claw snagged a Sweet Sitrus Berry Pouch (+1 Sitrus Berry to Bag)!';
      fxText = '+1 SITRUS BERRY!';
      fxColor = '#4ade80';
    } else {
      const voucher = isVip ? 70 : 32;
      gameStore.addCoins(voucher);
      message = `Nice grab! Redeemed a Plush Voucher for +${voucher} Game Coins (+${voucher - cost} net)!`;
      fxText = `+${voucher} COINS PLUSH!`;
      fxColor = '#38bdf8';
    }
    if (Math.random() < (isVip ? 0.65 : 0.35)) {
      message += grantPlush();
    }
  } else {
    gameStore.addCoins(8);
    const hasParty = gameStore.getState().party.length > 0;
    if (hasParty) {
      const xpRes = gameStore.awardXpToLead(25);
      message = `Close slip! Recovered +8 Coins & Lead ${xpRes.name} gained +25 XP cheering at the glass!`;
      fxText = '+8 COINS & +25 XP';
    } else {
      message = 'Close slip! Recovered +8 consolation Coins. Adopt a Pokémon in Party to also earn cheering XP!';
      fxText = '+8 COINS BACK';
    }
    fxColor = '#38bdf8';
  }

  gameStore.addStamp('arcade');
  markDailyArcadeMission('slots_or_claw');
  recordArcadeStat((prev) => ({
    clawPlays: prev.clawPlays + 1,
    clawJackpots: prev.clawJackpots + (isJackpot ? 1 : 0),
  }));

  if (tier === 'miss') {
    sfx.select();
  } else {
    sfx.catchSuccess();
  }
  dispatchArcadeFx(fxText, fxColor, 'claw', 'claw');
  return { ok: true, tier, isJackpot, title, message, fxText, fxColor, unlockedPlush, plushIsNew };
}

export function buyArcadeVendingItem(
  kind: 'water' | 'soda' | 'lemonade' | 'coins',
  mode: 'drink' | 'bag' = 'drink',
  partyIndex = 0
): { ok: boolean; message: string; fxText: string } {
  if (kind === 'coins') {
    if (!gameStore.spendMoney(250)) {
      sfx.bump();
      return { ok: false, message: 'Not enough Pokédollars (need ₽250 for 50 Game Coins).', fxText: 'NEED ₽250' };
    }
    gameStore.addCoins(50);
    sfx.cashRegister();
    dispatchArcadeFx('+50 GAME COINS!', '#facc15', 'coin', 'vending');
    return { ok: true, message: 'Exchanged ₽250 for +50 Game Coins in your Coin Case!', fxText: '+50 COINS' };
  }

  const drink = ARCADE_VENDING_DRINKS[kind];
  const s = gameStore.getState();

  if (mode === 'bag') {
    if (!gameStore.spendMoney(drink.price)) {
      sfx.bump();
      return {
        ok: false,
        message: `Not enough Pokédollars for ${drink.name} (costs ₽${drink.price}).`,
        fxText: `NEED ₽${drink.price}`,
      };
    }
    gameStore.addBagItem(drink.bagKey, 1);
    sfx.cashRegister();
    dispatchArcadeFx(`+1 ${drink.name.toUpperCase()}`, drink.color, 'vending', 'vending');
    return {
      ok: true,
      message: `Clunk! 1× ${drink.name} stored cleanly in your Bag (heals +${drink.heal} HP anytime).`,
      fxText: `+1 ${drink.name.toUpperCase()}`,
    };
  }

  // Drink Now mode — validate active party & target HP BEFORE deducting money!
  if (s.party.length === 0) {
    sfx.blip();
    return {
      ok: false,
      message: `No Pokémon in your Active Party to drink ${drink.name}! Choose "Store in Bag" or pick a Starter at Professor's Lab.`,
      fxText: 'NO PARTY',
    };
  }

  const targetIdx = Math.max(0, Math.min(partyIndex, s.party.length - 1));
  const target = s.party[targetIdx];
  if (target.hp >= target.maxHp) {
    sfx.blip();
    return {
      ok: false,
      message: `${target.nickname || target.name} is already at full HP (${target.hp}/${target.maxHp}). Switch to "Store in Bag" to stock up!`,
      fxText: 'FULL HP',
    };
  }

  if (!gameStore.spendMoney(drink.price)) {
    sfx.bump();
    return {
      ok: false,
      message: `Not enough Pokédollars for ${drink.name} (costs ₽${drink.price}).`,
      fxText: `NEED ₽${drink.price}`,
    };
  }

  gameStore.healPartyMember(targetIdx, drink.heal);
  sfx.heal();
  dispatchArcadeFx(`${drink.name.toUpperCase()} +${drink.heal} HP`, drink.color, 'vending', 'vending');
  return {
    ok: true,
    message: `Dispensed cold ${drink.name}! Restored +${drink.heal} HP to ${target.nickname || target.name}.`,
    fxText: `+${drink.heal} HP`,
  };
}

export function tryCollectCabinetSpareCoin(cabinetId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const claimed = getClaimedSpareCabinets();
    if (claimed.includes(cabinetId)) return false;
    claimed.push(cabinetId);
    localStorage.setItem(SPARE_COINS_KEY, JSON.stringify(claimed));
    gameStore.addCoins(5);
    gameStore.addStamp('arcade');
    sfx.select();
    dispatchArcadeFx('+5 SPARE COINS!', '#facc15', 'coin', cabinetId);
    window.dispatchEvent(new CustomEvent('town:arcade-stats-updated', { detail: loadArcadeStats() }));
    return true;
  } catch {
    return false;
  }
}

export type SlotSymbolId = 'seven' | 'pikachu' | 'moon' | 'cherry' | 'replay' | 'voltorb';

export interface SlotSymbolSpec {
  id: SlotSymbolId;
  label: string;
  short: string;
  color: string;
  bg: string;
  weight: number;
  payout3: number;
  payout2: number;
}

export const SLOT_SYMBOLS: SlotSymbolSpec[] = [
  { id: 'seven', label: 'Lucky 777', short: '7', color: '#dc2626', bg: '#fef08a', weight: 15, payout3: 120, payout2: 18 },
  { id: 'pikachu', label: 'Pikachu', short: 'PIKA', color: '#854d0e', bg: '#fde047', weight: 18, payout3: 60, payout2: 10 },
  { id: 'moon', label: 'Moon Stone', short: 'MOON', color: '#3730a3', bg: '#e0e7ff', weight: 18, payout3: 40, payout2: 8 },
  { id: 'cherry', label: 'Cheri Berry', short: 'CHERI', color: '#9f1239', bg: '#ffe4e6', weight: 22, payout3: 24, payout2: 6 },
  { id: 'replay', label: 'Replay Ball', short: 'REPLAY', color: '#075985', bg: '#e0f2fe', weight: 16, payout3: 15, payout2: 4 },
  { id: 'voltorb', label: 'Voltorb', short: 'VOLT', color: '#7f1d1d', bg: '#fee2e2', weight: 11, payout3: 10, payout2: 0 },
];

export function spinSlotSymbol(): SlotSymbolId {
  const total = SLOT_SYMBOLS.reduce((sum, s) => sum + s.weight, 0);
  let r = Math.random() * total;
  for (const sym of SLOT_SYMBOLS) {
    r -= sym.weight;
    if (r <= 0) return sym.id;
  }
  return 'cherry';
}

export interface SlotEvaluationResult {
  reels: [SlotSymbolId, SlotSymbolId, SlotSymbolId];
  betLines: SlotBetLines;
  feverActive: boolean;
  feverMultiplier: 1 | 2;
  isTriple: boolean;
  isPair: boolean;
  isSevenJackpot: boolean;
  isReplay: boolean;
  payout: number;
  nextFeverSpins: number;
  headline: string;
  tierColor: string;
}

export function evaluateSlotSpin(
  reels: [SlotSymbolId, SlotSymbolId, SlotSymbolId],
  betLines: SlotBetLines,
  bonusFeverSpins = 0
): SlotEvaluationResult {
  const [r0, r1, r2] = reels;
  const feverActive = bonusFeverSpins > 0;
  const feverMultiplier: 1 | 2 = feverActive ? 2 : 1;
  const lineMult = Math.max(1, Math.min(3, betLines)) as SlotBetLines;
  const isTriple = r0 === r1 && r1 === r2;
  let matchId: SlotSymbolId | null = null;
  if (isTriple) {
    matchId = r0;
  } else if (r0 === r1 || r0 === r2) {
    matchId = r0;
  } else if (r1 === r2) {
    matchId = r1;
  }
  const isPair = !isTriple && matchId !== null;
  const isSevenJackpot = isTriple && r0 === 'seven';
  const isReplay = matchId === 'replay';

  const sym = matchId ? SLOT_SYMBOLS.find((s) => s.id === matchId) ?? SLOT_SYMBOLS[3] : null;
  const basePayout = sym ? (isTriple ? sym.payout3 : sym.payout2) : 0;
  const payout = basePayout * lineMult * feverMultiplier;

  let nextFeverSpins = feverActive ? Math.max(0, bonusFeverSpins - 1) : 0;
  if (isSevenJackpot) {
    nextFeverSpins = 5;
  } else if (isTriple && r0 === 'pikachu') {
    nextFeverSpins = Math.max(nextFeverSpins, 3);
  }

  let headline = 'No line match. Spin again!';
  let tierColor = '#64748b';
  if (isSevenJackpot) {
    headline = `777 BIG BONUS FEVER! +${payout} Coins & 5× Fever Spins (2×)!`;
    tierColor = '#dc2626';
  } else if (isTriple && sym) {
    headline = `TRIPLE ${sym.short}! +${payout} Coins${nextFeverSpins > bonusFeverSpins ? ' + Fever Bonus!' : '!'}`;
    tierColor = '#d97706';
  } else if (isReplay && payout > 0) {
    headline = `REPLAY PAIR! Refunded +${payout} Coins${feverActive ? ' (2× Fever)' : ''}!`;
    tierColor = '#0284c7';
  } else if (isPair && sym && payout > 0) {
    headline = `${sym.short} PAIR! Won +${payout} Coins${feverActive ? ' (2× Fever)' : ''}!`;
    tierColor = '#16a34a';
  }

  return {
    reels,
    betLines: lineMult,
    feverActive,
    feverMultiplier,
    isTriple,
    isPair,
    isSevenJackpot,
    isReplay,
    payout,
    nextFeverSpins,
    headline,
    tierColor,
  };
}

export function commitSlotSpinResult(evalRes: SlotEvaluationResult): void {
  if (evalRes.payout > 0) {
    gameStore.addCoins(evalRes.payout);
  }
  gameStore.addStamp('arcade');
  markDailyArcadeMission('slots_or_claw');
  recordArcadeStat((prev) => ({
    slotsSpins: (prev.slotsSpins || 0) + 1,
    slotsJackpots: (prev.slotsJackpots || 0) + (evalRes.isTriple ? 1 : 0),
  }));
  if (evalRes.isSevenJackpot || evalRes.isTriple) {
    sfx.catchSuccess();
    dispatchArcadeFx(`+${evalRes.payout} COINS!`, '#fde047', 'coin', 'slot-machine');
  } else if (evalRes.payout > 0) {
    sfx.select();
    dispatchArcadeFx(`+${evalRes.payout} COINS`, '#38bdf8', 'coin', 'slot-machine');
  }
}

export interface ArcadePlushItem {
  id: string;
  name: string;
  speciesId: string;
  color: string;
  rarity: 'COMMON' | 'RARE' | 'MYTHIC';
  desc: string;
}

export const ARCADE_PLUSH_CATALOG: ArcadePlushItem[] = [
  {
    id: 'pika_plush',
    name: 'Pikachu Doll',
    speciesId: 'pikachu',
    color: '#eab308',
    rarity: 'COMMON',
    desc: 'Classic plush doll displayed by the Goldenrod Crane.',
  },
  {
    id: 'eevee_plush',
    name: 'Eevee Doll',
    speciesId: 'eevee',
    color: '#b45309',
    rarity: 'COMMON',
    desc: 'Fluffy Secret Base mascot doll.',
  },
  {
    id: 'togepi_plush',
    name: 'Togepi Doll',
    speciesId: 'togepi',
    color: '#fbbf24',
    rarity: 'RARE',
    desc: 'Lucky eggshell plush prized by Celadon visitors.',
  },
  {
    id: 'porygon_plush',
    name: 'Porygon2 Doll',
    speciesId: 'porygon2',
    color: '#ec4899',
    rarity: 'RARE',
    desc: 'Polygonal Game Corner mascot engineered in Silph Labs.',
  },
  {
    id: 'riolu_plush',
    name: 'Riolu Doll',
    speciesId: 'riolu',
    color: '#2563eb',
    rarity: 'RARE',
    desc: 'Fighting-aura training plush from Veilstone Corner.',
  },
  {
    id: 'deoxys_plush',
    name: 'Deoxys Doll',
    speciesId: 'deoxys',
    color: '#dc2626',
    rarity: 'MYTHIC',
    desc: 'Ultra-rare cosmic plush unlocked from the VIP Golden Crane.',
  },
];

export function loadCollectedPlushes(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(PLUSHES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function unlockArcadePlush(
  plushId?: string,
  preferTier?: 'VIP' | 'STANDARD'
): { unlocked: ArcadePlushItem; isNew: boolean; totalCollected: number } {
  const collected = loadCollectedPlushes();
  let chosen: ArcadePlushItem | undefined;
  if (plushId) {
    chosen = ARCADE_PLUSH_CATALOG.find((p) => p.id === plushId);
  }
  if (!chosen) {
    const missing = ARCADE_PLUSH_CATALOG.filter((p) => !collected.includes(p.id));
    const pool =
      missing.length > 0
        ? missing
        : preferTier === 'VIP'
          ? ARCADE_PLUSH_CATALOG.filter((p) => p.rarity !== 'COMMON')
          : ARCADE_PLUSH_CATALOG;
    chosen = pool[Math.floor(Math.random() * pool.length)] ?? ARCADE_PLUSH_CATALOG[0];
  }
  const isNew = !collected.includes(chosen.id);
  if (isNew) {
    const next = [...collected, chosen.id];
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(PLUSHES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      window.dispatchEvent(new CustomEvent('town:arcade-stats-updated', { detail: loadArcadeStats() }));
    }
    return { unlocked: chosen, isNew: true, totalCollected: next.length };
  }
  gameStore.addCoins(10);
  return { unlocked: chosen, isNew: false, totalCollected: collected.length };
}

export function isSecretPosterFound(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(SECRET_POSTER_KEY) === '1';
  } catch {
    return false;
  }
}

export function claimSecretPosterCoins(): { ok: boolean; coins: number; message: string } {
  if (isSecretPosterFound()) {
    return {
      ok: false,
      coins: 0,
      message: 'You already inspected behind the Lucky Poster and claimed the +40 hidden Game Coins.',
    };
  }
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(SECRET_POSTER_KEY, '1');
    } catch {
      // ignore
    }
  }
  gameStore.addCoins(SECRET_POSTER_REWARD_COINS);
  gameStore.addStamp('arcade');
  sfx.catchSuccess();
  dispatchArcadeFx(`+${SECRET_POSTER_REWARD_COINS} SECRET COINS!`, '#fde047', 'coin', 'secret-poster');
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('town:arcade-stats-updated', { detail: loadArcadeStats() }));
  }
  return {
    ok: true,
    coins: SECRET_POSTER_REWARD_COINS,
    message: `Aha! There's a hidden switch behind the poster... You found a Rocket Coin Stash worth +${SECRET_POSTER_REWARD_COINS} Game Coins!`,
  };
}

export type DailyArcadeMissionId = 'voltorb' | 'slots_or_claw' | 'deoxys';

export interface DailyArcadeMissionState {
  date: string;
  completed: Record<DailyArcadeMissionId, boolean>;
  bonusClaimed: boolean;
}

const DEFAULT_DAILY_MISSIONS = (date: string): DailyArcadeMissionState => ({
  date,
  completed: { voltorb: false, slots_or_claw: false, deoxys: false },
  bonusClaimed: false,
});

export function loadDailyArcadeMissions(): DailyArcadeMissionState {
  const today = getTodayDateStamp();
  if (typeof window === 'undefined') return DEFAULT_DAILY_MISSIONS(today);
  try {
    const raw = localStorage.getItem(DAILY_MISSIONS_KEY);
    if (!raw) return DEFAULT_DAILY_MISSIONS(today);
    const parsed = JSON.parse(raw) as Partial<DailyArcadeMissionState>;
    if (parsed.date !== today) return DEFAULT_DAILY_MISSIONS(today);
    return {
      date: today,
      completed: {
        voltorb: !!parsed.completed?.voltorb,
        slots_or_claw: !!parsed.completed?.slots_or_claw,
        deoxys: !!parsed.completed?.deoxys,
      },
      bonusClaimed: !!parsed.bonusClaimed,
    };
  } catch {
    return DEFAULT_DAILY_MISSIONS(today);
  }
}

export function markDailyArcadeMission(mission: DailyArcadeMissionId): DailyArcadeMissionState {
  const state = loadDailyArcadeMissions();
  if (!state.completed[mission]) {
    state.completed[mission] = true;
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(DAILY_MISSIONS_KEY, JSON.stringify(state));
      } catch {
        // ignore
      }
      window.dispatchEvent(new CustomEvent('town:arcade-stats-updated', { detail: loadArcadeStats() }));
    }
  }
  return state;
}

export function claimDailyArcadeBonus(): { ok: boolean; coins: number; message: string } {
  const state = loadDailyArcadeMissions();
  const allDone = state.completed.voltorb && state.completed.slots_or_claw && state.completed.deoxys;
  if (!allDone) {
    sfx.bump();
    return {
      ok: false,
      coins: 0,
      message: 'Complete all 3 Daily Game Corner Missions (Voltorb, Slots/Claw, Deoxys) to unlock +100 Bonus Coins!',
    };
  }
  if (state.bonusClaimed) {
    return {
      ok: false,
      coins: 0,
      message: 'Today’s Stamp Card +100 Coin Bonus has already been claimed. Come back tomorrow!',
    };
  }
  state.bonusClaimed = true;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(DAILY_MISSIONS_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }
  gameStore.addCoins(DAILY_CARD_BONUS_COINS);
  gameStore.addStamp('arcade');
  sfx.cashRegister();
  dispatchArcadeFx(`+${DAILY_CARD_BONUS_COINS} MISSION BONUS!`, '#fde047', 'coin', 'prize-kiosk');
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('town:arcade-stats-updated', { detail: loadArcadeStats() }));
  }
  return {
    ok: true,
    coins: DAILY_CARD_BONUS_COINS,
    message: `Daily Stamp Card complete! Claimed +${DAILY_CARD_BONUS_COINS} Bonus Game Coins!`,
  };
}

export function buildDeoxysCosmicBattleTrainer(leadLevel = 22): RouteTrainer {
  const lvl = Math.max(18, Math.min(36, Math.round(leadLevel)));
  const p2Lvl = Math.max(16, lvl - 1);
  const deoxysLvl = Math.min(40, lvl + 2);
  return {
    id: DEOXYS_COSMIC_TRAINER_ID,
    name: 'Mythical Deoxys',
    title: 'Cosmic Corner Champion',
    x: 9,
    y: 5,
    facing: 'down',
    sightRange: 0,
    shirtColor: '#4c1d95',
    hairColor: '#f43f5e',
    capColor: '#38bdf8',
    npcSpriteId: 'deoxys',
    introLine:
      'DEOXYS resonates across the Game Corner! "Prove both tactical nerve and battle bond against my Cosmic 2v2 duo!"',
    defeatLine:
      'DEOXYS bows in psychic harmony! Your tactical focus earned Cosmic Coins, BP & Heuristic recognition!',
    rewardMoney: 350,
    rewardXp: 160,
    arenaTheme: 'cosmic',
    rewardBond: 4,
    bonusHeartScale: true,
    skipDefeatedMark: true,
    allowRetreat: true,
    retreatLine: 'Deoxys steps back to the Kalah & Slot Hall.',
    defeatHealLine: 'Deoxys restores your team with cosmic aura.',
    vaultRewardTag: `+${DEOXYS_COSMIC_COIN_REWARD} Coins & +${DEOXYS_COSMIC_BP_REWARD} BP`,
    team: [
      {
        name: 'Cyber Porygon2',
        critterId: 'porygon2',
        type: 'Normal',
        level: p2Lvl,
        hp: 95 + p2Lvl * 4,
        color: '#ec4899',
        moves: ['hyper_beam', 'ice_beam', 'psychic'],
      },
      {
        name: 'Mythical Deoxys',
        critterId: 'deoxys',
        type: 'Psychic',
        level: deoxysLvl,
        hp: 112 + deoxysLvl * 5,
        color: '#f43f5e',
        moves: ['psystrike', 'psychic', 'hyper_beam', 'ice_beam'],
      },
    ],
  };
}
