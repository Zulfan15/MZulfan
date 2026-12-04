import { gameStore, type BagItemKey } from './store';
import { sfx } from './sfx';

export interface ArcadeStats {
  mancalaWins: number;
  mancalaLosses: number;
  mancalaDraws: number;
  voltorbClears: number;
  voltorbBestPot: number;
  clawPlays: number;
  clawJackpots: number;
}

export type ClawGrabTier = 'gold' | 'good' | 'miss';

export interface ArcadeRankInfo {
  title: string;
  nextTitle: string | null;
  score: number;
  nextThreshold: number | null;
  badgeColor: string;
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

const DEFAULT_STATS: ArcadeStats = {
  mancalaWins: 0,
  mancalaLosses: 0,
  mancalaDraws: 0,
  voltorbClears: 0,
  voltorbBestPot: 0,
  clawPlays: 0,
  clawJackpots: 0,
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
  const score =
    stats.mancalaWins * 5 +
    stats.mancalaDraws * 2 +
    stats.voltorbClears * 3 +
    stats.clawJackpots * 3 +
    stats.clawPlays +
    spareCount +
    (hasHeuristicBadge ? 6 : 0);

  if (score >= 28) {
    return { title: 'ARCADE ACE', nextTitle: null, score, nextThreshold: null, badgeColor: '#f59e0b' };
  }
  if (score >= 15) {
    return { title: 'HIGH ROLLER', nextTitle: 'ARCADE ACE', score, nextThreshold: 28, badgeColor: '#a855f7' };
  }
  if (score >= 6) {
    return { title: 'CARD SHARK', nextTitle: 'HIGH ROLLER', score, nextThreshold: 15, badgeColor: '#0ea5e9' };
  }
  return { title: 'ROOKIE', nextTitle: 'CARD SHARK', score, nextThreshold: 6, badgeColor: '#64748b' };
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

export function playClawMachine(forcedTier?: ClawGrabTier): {
  ok: boolean;
  tier: ClawGrabTier;
  isJackpot: boolean;
  title: string;
  message: string;
  fxText: string;
  fxColor: string;
} {
  const cost = CLAW_COST_COINS;
  if (!gameStore.spendCoins(cost)) {
    sfx.bump();
    return {
      ok: false,
      tier: 'miss',
      isJackpot: false,
      title: 'Claw Machine',
      message: `Not enough Game Coins (need ${cost} Coins per play). Flip Voltorb tiles or claim Daily Coins!`,
      fxText: 'NEED 20 COINS',
      fxColor: '#f87171',
    };
  }

  const tier: ClawGrabTier =
    forcedTier ?? (Math.random() < 0.25 ? 'gold' : Math.random() < 0.78 ? 'good' : 'miss');

  let isJackpot = false;
  const title = 'Claw Machine';
  let message = '';
  let fxText = 'PLUSH GRAB!';
  let fxColor = '#facc15';

  if (tier === 'gold') {
    isJackpot = true;
    if (Math.random() < 0.62) {
      gameStore.addCoins(55);
      message = 'GOLD JACKPOT! The crane hooked a Shiny Porygon Plush worth +55 Game Coins (+35 net)!';
      fxText = '+55 COINS JACKPOT!';
      fxColor = '#fde047';
    } else {
      gameStore.addBagItem('star_piece', 1);
      gameStore.addCoins(20);
      message = 'GOLD JACKPOT! Snagged a radiant Star Piece (sells for ₽1,200 at Mart) + 20 Coin refund!';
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
    } else if (subRoll < 0.90) {
      gameStore.addBagItem('sitrus_berry', 1);
      message = 'The claw snagged a Sweet Sitrus Berry Pouch (+1 Sitrus Berry to Bag)!';
      fxText = '+1 SITRUS BERRY!';
      fxColor = '#4ade80';
    } else {
      gameStore.addCoins(32);
      message = 'Nice grab! Redeemed an Eevee Plush Voucher for +32 Game Coins (+12 net)!';
      fxText = '+32 COINS PLUSH!';
      fxColor = '#38bdf8';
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
  return { ok: true, tier, isJackpot, title, message, fxText, fxColor };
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
