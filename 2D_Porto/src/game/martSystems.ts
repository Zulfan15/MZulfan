import {
  EVOLUTION_RULES,
  MART_DEPARTMENT_CATALOG,
  MOVES_DB,
  type PokemonMove,
} from './pokemonRpgData';
import type { BagItemKey, GameState, PartyPokemon } from './store';

export interface MartBundleItemEntry {
  key: BagItemKey;
  qty: number;
  label: string;
  freeBonus?: boolean;
}

export interface MartBundleSpec {
  id: string;
  name: string;
  tagline: string;
  badgeText: string;
  bundleDiscountPct: number;
  items: MartBundleItemEntry[];
}

export interface MartStockAlert {
  id: string;
  tone: 'warn' | 'info';
  text: string;
  targetTab: 'buy' | 'bag';
  targetCategory?: 'balls' | 'medicine' | 'drinks' | 'tms' | 'gear' | 'bundles';
  targetItemKey?: string;
}

export interface TmPartySynergy {
  move: PokemonMove | null;
  stabRecipients: string[];
  alreadyKnows: string[];
}

export interface StoneEvolutionMatch {
  pokemonName: string;
  evolvedName: string;
  inParty: boolean;
}

export interface MartLottoResult {
  dateStr: string;
  winningNumber: string;
  bestTicket: string;
  matchedDigits: number;
  tierLabel: string;
  ticketCount: number;
  prizes: Array<{ key: BagItemKey; qty: number; label: string }>;
}

export interface MartReceiptEntry {
  at: number;
  kind: 'buy' | 'sell' | 'bundle' | 'cart' | 'lotto' | 'sip';
  title: string;
  amountDelta: number;
}

export const MART_BUNDLES: MartBundleSpec[] = [
  {
    id: 'ball_10_plus_1',
    name: '10+1 Poké Ball Pack',
    tagline: 'Classic 10× Poké Ball bundle with 1× FREE commemorative Premier Ball.',
    badgeText: '+1 FREE PREMIER',
    bundleDiscountPct: 0,
    items: [
      { key: 'pokeball', qty: 10, label: 'Poké Ball' },
      { key: 'premierball', qty: 1, label: 'Premier Ball', freeBonus: true },
    ],
  },
  {
    id: 'route_hunter',
    name: 'Route Hunter Kit',
    tagline: 'Balanced exploration loadout with Dusk & Great Balls, Max Repels & Cool Water.',
    badgeText: '-12% BUNDLE',
    bundleDiscountPct: 12,
    items: [
      { key: 'greatball', qty: 5, label: 'Great Ball' },
      { key: 'duskball', qty: 3, label: 'Dusk Ball' },
      { key: 'repel', qty: 2, label: 'Max Repel' },
      { key: 'fresh_water', qty: 2, label: 'Fresh Water' },
    ],
  },
  {
    id: 'raid_medic',
    name: 'Boss Raid Medical Kit',
    tagline: 'Full Arena & Raid sustain: Hyper Potions, Full Restore, Revives & Bond Lemonade.',
    badgeText: '-12% BUNDLE',
    bundleDiscountPct: 12,
    items: [
      { key: 'hyper_potion', qty: 3, label: 'Hyper Potion' },
      { key: 'full_restore', qty: 1, label: 'Full Restore' },
      { key: 'revive', qty: 2, label: 'Revive' },
      { key: 'lemonade', qty: 2, label: 'Lemonade' },
    ],
  },
  {
    id: 'shiny_chaser',
    name: 'Shiny Hunter Kit',
    tagline: 'High-rate Ultra, Turn-1 Quick & Friendship Luxury Balls with Repel streak guard.',
    badgeText: '-12% BUNDLE',
    bundleDiscountPct: 12,
    items: [
      { key: 'quickball', qty: 5, label: 'Quick Ball' },
      { key: 'ultraball', qty: 5, label: 'Ultra Ball' },
      { key: 'luxuryball', qty: 2, label: 'Luxury Ball' },
      { key: 'repel', qty: 3, label: 'Max Repel' },
    ],
  },
];

export const HOT_LOOT_POOL: readonly BagItemKey[] = [
  'nugget',
  'pearl',
  'star_piece',
  'oran_berry',
  'sitrus_berry',
] as const;

const RECEIPT_LOG_KEY = 'pokemart_receipt_log_v1';
const DAILY_LOTTO_KEY = 'pokemart_daily_lotto_v1';

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function toFourDigits(input: string): string {
  return String(hashString(input) % 10000).padStart(4, '0');
}

/** Calculates raw total, bundle + VIP final price, and total savings. */
export function computeBundlePrice(
  bundle: MartBundleSpec,
  vipPct: number
): { rawTotal: number; finalPrice: number; savings: number } {
  let rawTotal = 0;
  for (const entry of bundle.items) {
    if (entry.freeBonus) continue;
    const item = MART_DEPARTMENT_CATALOG.find((c) => c.key === entry.key);
    if (item) {
      rawTotal += item.price * entry.qty;
    }
  }
  const safeVip = Math.max(0, Math.min(50, vipPct));
  const afterBundle = rawTotal * (1 - bundle.bundleDiscountPct / 100);
  const finalPrice = Math.max(50, Math.round(afterBundle * (1 - safeVip / 100)));
  return {
    rawTotal,
    finalPrice,
    savings: Math.max(0, rawTotal - finalPrice),
  };
}

/** Deterministic daily high-demand treasure key that Meowth buys at +25%. */
export function getDailyHotLootKey(dateStr = new Date().toISOString().slice(0, 10)): BagItemKey {
  const idx = hashString(`hot_loot:${dateStr}`) % HOT_LOOT_POOL.length;
  return HOT_LOOT_POOL[idx];
}

export function getHotLootPrice(
  key: string,
  basePrice: number,
  dateStr = new Date().toISOString().slice(0, 10)
): { price: number; isHot: boolean } {
  const isHot = key === getDailyHotLootKey(dateStr);
  return {
    price: isHot ? Math.round(basePrice * 1.25) : basePrice,
    isHot,
  };
}

/** Evaluates Party health & Bag stock to suggest high-value restock actions. */
export function analyzeMartStockNeeds(state: GameState): MartStockAlert[] {
  const alerts: MartStockAlert[] = [];
  const bag = state.bag;

  const faintedCount = state.party.filter((p) => p.hp <= 0).length;
  const injuredCount = state.party.filter((p) => p.hp > 0 && p.hp < p.maxHp).length;
  const reviveStock = bag.revive || 0;
  const healStock =
    (bag.potion || 0) +
    (bag.super_potion || 0) +
    (bag.hyper_potion || 0) +
    (bag.full_restore || 0) +
    (bag.fresh_water || 0) +
    (bag.soda_pop || 0) +
    (bag.lemonade || 0) +
    (bag.oran_berry || 0) +
    (bag.sitrus_berry || 0);

  if (faintedCount > 0 && reviveStock === 0) {
    alerts.push({
      id: 'need-revive',
      tone: 'warn',
      text: `${faintedCount} fainted party Pokémon and 0 Revives in Bag!`,
      targetTab: 'buy',
      targetCategory: 'medicine',
      targetItemKey: 'revive',
    });
  } else if (injuredCount > 0) {
    alerts.push(
      healStock > 0
        ? {
            id: 'use-heal-bag',
            tone: 'info',
            text: `${injuredCount} injured Pokémon — heal now from your Bag!`,
            targetTab: 'bag',
          }
        : {
            id: 'need-drinks',
            tone: 'warn',
            text: `${injuredCount} injured Pokémon & empty medicine stock — grab Fresh Water (₽100)!`,
            targetTab: 'buy',
            targetCategory: 'drinks',
            targetItemKey: 'fresh_water',
          }
    );
  }

  const totalBalls =
    (bag.pokeball || 0) +
    (bag.greatball || 0) +
    (bag.ultraball || 0) +
    (bag.duskball || 0) +
    (bag.netball || 0) +
    (bag.quickball || 0) +
    (bag.luxuryball || 0) +
    (bag.premierball || 0);
  if (totalBalls < 5) {
    alerts.push({
      id: 'low-balls',
      tone: 'warn',
      text: `Low Poké Ball reserve (${totalBalls} total) — grab the 10+1 Promo Bundle!`,
      targetTab: 'buy',
      targetCategory: 'bundles',
      targetItemKey: 'ball_10_plus_1',
    });
  }

  if ((bag.repel || 0) === 0 && (state.repelSteps || 0) === 0 && alerts.length < 2) {
    alerts.push({
      id: 'low-repel',
      tone: 'info',
      text: 'No Max Repels in Bag for uninterrupted wild exploration.',
      targetTab: 'buy',
      targetCategory: 'medicine',
      targetItemKey: 'repel',
    });
  }

  return alerts.slice(0, 3);
}

/** Identifies which Party Pokémon get STAB from a TM or already know the move. */
export function getTmPartySynergy(tmMoveId: string, party: PartyPokemon[]): TmPartySynergy {
  const move = MOVES_DB[tmMoveId] || null;
  if (!move) {
    return { move: null, stabRecipients: [], alreadyKnows: [] };
  }
  const moveTypeLower = move.type.toLowerCase();
  const stabRecipients: string[] = [];
  const alreadyKnows: string[] = [];

  for (const mon of party) {
    const label = mon.nickname || mon.name;
    if ((mon.moves || []).includes(tmMoveId)) {
      alreadyKnows.push(label);
    }
    const monTypes = (mon.type || '')
      .toLowerCase()
      .split('/')
      .map((t) => t.trim());
    if (move.power > 0 && monTypes.includes(moveTypeLower)) {
      stabRecipients.push(label);
    }
  }

  return { move, stabRecipients, alreadyKnows };
}

/** Matches owned Party & PC Box Pokémon eligible to evolve with a specific stone. */
export function getStoneEvolutionMatches(
  stoneKey: string,
  party: PartyPokemon[],
  pcBox: PartyPokemon[]
): StoneEvolutionMatch[] {
  const rules = EVOLUTION_RULES.filter((r) => r.reqStone === stoneKey);
  if (rules.length === 0) return [];

  const matches: StoneEvolutionMatch[] = [];
  const seen = new Set<string>();

  const scanList = (list: PartyPokemon[], inParty: boolean) => {
    for (const mon of list) {
      if (mon.evolved) continue;
      for (const rule of rules) {
        if (rule.speciesId !== mon.speciesId) continue;
        const dedupeKey = `${mon.speciesId}->${rule.evolvedName}:${inParty ? 'P' : 'B'}`;
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);
        matches.push({
          pokemonName: mon.nickname || mon.name,
          evolvedName: rule.evolvedName,
          inParty,
        });
      }
    }
  };

  scanList(party, true);
  scanList(pcBox, false);
  return matches;
}

/** Rolls today's Pokémon-ID Lottery against Trainer ID and all owned Pokémon UIDs. */
export function rollDailyMartLotto(
  dateStr: string,
  trainerName: string,
  party: PartyPokemon[],
  pcBox: PartyPokemon[]
): MartLottoResult {
  const winningNumber = toFourDigits(`lotto_draw:${dateStr}`);
  const tickets: string[] = [toFourDigits(`trainer:${trainerName || 'TRAINER'}`)];

  for (const mon of [...party, ...pcBox]) {
    if (mon?.uid) {
      tickets.push(toFourDigits(`mon:${mon.uid}`));
    }
  }

  let bestTicket = tickets[0];
  let matchedDigits = 0;

  for (const ticket of tickets) {
    let matches = 0;
    for (let pos = 3; pos >= 0; pos--) {
      if (ticket[pos] === winningNumber[pos]) {
        matches += 1;
      } else {
        break;
      }
    }
    if (matches > matchedDigits) {
      matchedDigits = matches;
      bestTicket = ticket;
    }
  }

  let tierLabel = 'Consolation Draw';
  let prizes: Array<{ key: BagItemKey; qty: number; label: string }> = [
    { key: 'fresh_water', qty: 2, label: '2× Fresh Water' },
  ];

  if (matchedDigits >= 4) {
    tierLabel = '1ST PRIZE · MASTER JACKPOT!';
    prizes = [
      { key: 'masterball', qty: 1, label: '1× Master Ball' },
      { key: 'star_piece', qty: 1, label: '1× Star Piece' },
    ];
  } else if (matchedDigits === 3) {
    tierLabel = '2ND PRIZE · ULTRA PACK';
    prizes = [
      { key: 'ultraball', qty: 2, label: '2× Ultra Ball' },
      { key: 'full_restore', qty: 1, label: '1× Full Restore' },
    ];
  } else if (matchedDigits === 2) {
    tierLabel = '3RD PRIZE · CLINIC KIT';
    prizes = [
      { key: 'hyper_potion', qty: 1, label: '1× Hyper Potion' },
      { key: 'heart_scale', qty: 1, label: '1× Heart Scale' },
    ];
  } else if (matchedDigits === 1) {
    tierLabel = '4TH PRIZE · PREMIER BONUS';
    prizes = [{ key: 'premierball', qty: 1, label: '1× Premier Ball' }];
  }

  return {
    dateStr,
    winningNumber,
    bestTicket,
    matchedDigits,
    tierLabel,
    ticketCount: tickets.length,
    prizes,
  };
}

export function loadMartReceipts(): MartReceiptEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECEIPT_LOG_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 8) : [];
  } catch {
    return [];
  }
}

export function appendMartReceipt(entry: MartReceiptEntry): MartReceiptEntry[] {
  const next = [entry, ...loadMartReceipts()].slice(0, 8);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(RECEIPT_LOG_KEY, JSON.stringify(next));
    } catch {
      /* ignore quota error */
    }
  }
  return next;
}

export function loadDailyLottoClaim(dateStr: string): MartLottoResult | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DAILY_LOTTO_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MartLottoResult;
    return parsed?.dateStr === dateStr ? parsed : null;
  } catch {
    return null;
  }
}

export function saveDailyLottoClaim(result: MartLottoResult): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DAILY_LOTTO_KEY, JSON.stringify(result));
  } catch {
    /* ignore quota error */
  }
}
