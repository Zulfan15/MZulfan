import { gameStore, type BagItemKey } from '../store';

export type BellchimeNote = 'wind' | 'tide' | 'gold' | 'zen';

export const BELLCHIME_SEQUENCE: readonly BellchimeNote[] = ['wind', 'tide', 'gold', 'zen'];

export interface BellchimeNoteMeta {
  id: BellchimeNote;
  label: string;
  icon: string;
  toneHint: string;
}

export const BELLCHIME_NOTES: readonly BellchimeNoteMeta[] = [
  { id: 'wind', label: 'Wind Chime', icon: '🌬️', toneHint: 'High crystal breeze note (1st)' },
  { id: 'tide', label: 'Tide Chime', icon: '🌊', toneHint: 'Cool sapphire swell tone (2nd)' },
  { id: 'gold', label: 'Gold Bell', icon: '🔔', toneHint: 'Warm pagoda belfry toll (3rd)' },
  { id: 'zen', label: 'Zen Bamboo', icon: '🎋', toneHint: 'Calm bamboo shishi-odoshi knock (4th)' },
] as const;

export interface SeaGlassTradeSpec {
  id: string;
  shardKey: 'red_shard' | 'blue_shard' | 'yellow_shard' | 'green_shard';
  shardName: string;
  stoneKey: 'fire_stone' | 'water_stone' | 'thunder_stone' | 'leaf_stone';
  stoneName: string;
  icon: string;
}

export const SEA_GLASS_TRADES: readonly SeaGlassTradeSpec[] = [
  {
    id: 'red_to_fire',
    shardKey: 'red_shard',
    shardName: 'Red Shard',
    stoneKey: 'fire_stone',
    stoneName: 'Fire Stone',
    icon: '🔴',
  },
  {
    id: 'blue_to_water',
    shardKey: 'blue_shard',
    shardName: 'Blue Shard',
    stoneKey: 'water_stone',
    stoneName: 'Water Stone',
    icon: '🔵',
  },
  {
    id: 'yellow_to_thunder',
    shardKey: 'yellow_shard',
    shardName: 'Yellow Shard',
    stoneKey: 'thunder_stone',
    stoneName: 'Thunder Stone',
    icon: '🟡',
  },
  {
    id: 'green_to_leaf',
    shardKey: 'green_shard',
    shardName: 'Green Shard',
    stoneKey: 'leaf_stone',
    stoneName: 'Leaf Stone',
    icon: '🟢',
  },
] as const;

export interface TikiSmoothieSpec {
  id: string;
  name: string;
  icon: string;
  cost: number;
  freeOnceDaily?: boolean;
  desc: string;
}

export const TIKI_SMOOTHIE_MENU: readonly TikiSmoothieSpec[] = [
  {
    id: 'pecha_breeze',
    name: 'Pecha-Pineapple Breeze',
    icon: '🥥',
    cost: 80,
    freeOnceDaily: true,
    desc: 'Full Stamina + +50% Sprint Speed (35s). Free 1×/day!',
  },
  {
    id: 'oran_heal',
    name: 'Oran-Coconut Cooler',
    icon: '🍊',
    cost: 120,
    desc: 'Restores 100% Party HP + Full Travel Stamina.',
  },
  {
    id: 'sitrus_lure',
    name: 'Sitrus Wave Elixir',
    icon: '🍋',
    cost: 180,
    desc: '5-min Rare/Shiny Encounter Aura + 25s Sprint Speed.',
  },
  {
    id: 'moomoo_deluxe',
    name: 'Alolan Moomoo Berry Float',
    icon: '🥛',
    cost: 220,
    desc: 'Full Party Heal + +6 Friendship for every Pokémon in Party.',
  },
] as const;

export interface CoralCoastState {
  bellchimeProgress: BellchimeNote[];
  bellchimeSolvedDate: string;
  bellchimeSolvedTotal: number;
  chimechoSummonedDate: string;
  seaGlassScanDate: string;
  shardsTradedTotal: number;
  boulderSmashedDate: string;
  boulderSmashedTotal: number;
  smoothiesOrderedTotal: number;
  freeSmoothieDate: string;
}

const STORAGE_KEY = 'zulfan_coral_coast_v1';

export function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function defaultState(): CoralCoastState {
  return {
    bellchimeProgress: [],
    bellchimeSolvedDate: '',
    bellchimeSolvedTotal: 0,
    chimechoSummonedDate: '',
    seaGlassScanDate: '',
    shardsTradedTotal: 0,
    boulderSmashedDate: '',
    boulderSmashedTotal: 0,
    smoothiesOrderedTotal: 0,
    freeSmoothieDate: '',
  };
}

export function loadCoralCoastState(): CoralCoastState {
  if (typeof window === 'undefined') return defaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<CoralCoastState>;
    const validNotes = new Set<BellchimeNote>(BELLCHIME_SEQUENCE);
    const progress = Array.isArray(parsed.bellchimeProgress)
      ? parsed.bellchimeProgress.filter((n): n is BellchimeNote => validNotes.has(n))
      : [];
    return {
      bellchimeProgress: progress.slice(0, BELLCHIME_SEQUENCE.length),
      bellchimeSolvedDate: typeof parsed.bellchimeSolvedDate === 'string' ? parsed.bellchimeSolvedDate : '',
      bellchimeSolvedTotal: typeof parsed.bellchimeSolvedTotal === 'number' ? parsed.bellchimeSolvedTotal : 0,
      chimechoSummonedDate: typeof parsed.chimechoSummonedDate === 'string' ? parsed.chimechoSummonedDate : '',
      seaGlassScanDate: typeof parsed.seaGlassScanDate === 'string' ? parsed.seaGlassScanDate : '',
      shardsTradedTotal: typeof parsed.shardsTradedTotal === 'number' ? parsed.shardsTradedTotal : 0,
      boulderSmashedDate: typeof parsed.boulderSmashedDate === 'string' ? parsed.boulderSmashedDate : '',
      boulderSmashedTotal: typeof parsed.boulderSmashedTotal === 'number' ? parsed.boulderSmashedTotal : 0,
      smoothiesOrderedTotal: typeof parsed.smoothiesOrderedTotal === 'number' ? parsed.smoothiesOrderedTotal : 0,
      freeSmoothieDate: typeof parsed.freeSmoothieDate === 'string' ? parsed.freeSmoothieDate : '',
    };
  } catch {
    return defaultState();
  }
}

export function saveCoralCoastState(state: CoralCoastState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function isBellchimeSolvedToday(): boolean {
  return loadCoralCoastState().bellchimeSolvedDate === getTodayDateKey();
}

export function pressBellchimeNote(note: BellchimeNote): {
  ok: boolean;
  solved: boolean;
  reset: boolean;
  progress: BellchimeNote[];
  dailyBonusClaimed: boolean;
  message: string;
} {
  const st = loadCoralCoastState();
  const expected = BELLCHIME_SEQUENCE[st.bellchimeProgress.length];

  if (note !== expected) {
    st.bellchimeProgress = [];
    saveCoralCoastState(st);
    return {
      ok: false,
      solved: false,
      reset: true,
      progress: [],
      dailyBonusClaimed: false,
      message:
        'A discordant note echoes through the bamboo! Follow the inscription order: Wind -> Tide -> Gold -> Zen.',
    };
  }

  const nextProgress: BellchimeNote[] = [...st.bellchimeProgress, note];
  if (nextProgress.length < BELLCHIME_SEQUENCE.length) {
    st.bellchimeProgress = nextProgress;
    saveCoralCoastState(st);
    return {
      ok: true,
      solved: false,
      reset: false,
      progress: nextProgress,
      dailyBonusClaimed: false,
      message: `Pure resonance (${nextProgress.length}/${BELLCHIME_SEQUENCE.length})! Sound the next shrine chime...`,
    };
  }

  // Completed full 4-note melody!
  const today = getTodayDateKey();
  const dailyBonusClaimed = st.bellchimeSolvedDate !== today;
  st.bellchimeProgress = [];
  st.bellchimeSolvedTotal += 1;
  st.bellchimeSolvedDate = today;
  saveCoralCoastState(st);

  if (dailyBonusClaimed) {
    const partyLen = gameStore.getState().party.length;
    for (let i = 0; i < partyLen; i++) {
      gameStore.boostPartyFriendship(i, 8);
    }
    gameStore.addBagItem('yellow_shard', 1);
  }

  return {
    ok: true,
    solved: true,
    reset: false,
    progress: [],
    dailyBonusClaimed,
    message: dailyBonusClaimed
      ? 'HARMONY RESTORED! The Golden Belfry sings across the cove — All Party Friendship +8 & found 1× Yellow Shard! Wild Chimecho now answers the shrine!'
      : 'Pure harmony echoes again from the Bellchime Belfry! Wild Chimecho answers your call.',
  };
}

export function buildChimechoEncounterDetail(leadLevel = 20, isNight = false) {
  const st = loadCoralCoastState();
  st.chimechoSummonedDate = getTodayDateKey();
  saveCoralCoastState(st);

  const forcedLevel = Math.max(
    16,
    Math.min(44, Math.round(leadLevel * (isNight ? 1.05 : 0.95)))
  );
  return {
    habitat: 'static' as const,
    superRod: isNight,
    zoneName: isNight ? 'Bellchime Pagoda (Night Resonance)' : 'Bellchime Bamboo Pagoda',
    zoneIcon: '🎐',
    forcedLevel,
    forcedMoves: ['psychic', 'calm_mind', 'moonblast', 'quick_attack'],
    forcedSpecies: {
      id: 'chimecho',
      name: isNight ? 'Moonlit Chimecho' : 'Shrine Chimecho',
      type: 'Psychic',
      rarity: 'epic' as const,
      colors: ['#7dd3fc', '#ef4444'] as [string, string],
      blurb: isNight
        ? 'Drawn down by midnight sea breezes and resonant pagoda chimes!'
        : 'Wind Chime Pokémon drifting gently down from the golden pagoda rafters.',
    },
  };
}

export function claimDailySeaGlassShard(): {
  ok: boolean;
  shardKey?: SeaGlassTradeSpec['shardKey'];
  shardName?: string;
  message: string;
} {
  const st = loadCoralCoastState();
  const today = getTodayDateKey();
  if (st.seaGlassScanDate === today) {
    return {
      ok: false,
      message: 'You already gathered today’s prism shard from the Sea-Glass Lagoon! Check back tomorrow or smash the coastal boulder.',
    };
  }

  const pick = SEA_GLASS_TRADES[Math.floor(Math.random() * SEA_GLASS_TRADES.length)];
  gameStore.addBagItem(pick.shardKey, 1);
  st.seaGlassScanDate = today;
  saveCoralCoastState(st);

  return {
    ok: true,
    shardKey: pick.shardKey,
    shardName: pick.shardName,
    message: `Prismatic surf revealed a gleaming ${pick.shardName}! Trade shards with the Treasure Hunter anytime.`,
  };
}

export function tradeSeaGlassShard(tradeId: string): {
  ok: boolean;
  message: string;
} {
  const trade = SEA_GLASS_TRADES.find((t) => t.id === tradeId);
  if (!trade) {
    return { ok: false, message: 'Unknown Sea-Glass shard trade.' };
  }
  const bag = gameStore.getState().bag;
  const have = bag[trade.shardKey] || 0;
  if (have < 1) {
    return {
      ok: false,
      message: `Need 1× ${trade.shardName} (have ${have}) to trade for a ${trade.stoneName}.`,
    };
  }

  gameStore.useBagItem(trade.shardKey);
  gameStore.addBagItem(trade.stoneKey, 1);
  const st = loadCoralCoastState();
  st.shardsTradedTotal += 1;
  saveCoralCoastState(st);

  return {
    ok: true,
    message: `TREASURE HUNTER BARTER! Exchanged 1× ${trade.shardName} for 1× ${trade.stoneName}!`,
  };
}

export function isCoastBoulderSmashedToday(): boolean {
  return loadCoralCoastState().boulderSmashedDate === getTodayDateKey();
}

export function smashCoastBoulder(partnerName = 'Your partner'): {
  ok: boolean;
  alreadySmashed: boolean;
  rewardsSummary: string;
  message: string;
} {
  const st = loadCoralCoastState();
  const today = getTodayDateKey();
  if (st.boulderSmashedDate === today) {
    return {
      ok: false,
      alreadySmashed: true,
      rewardsSummary: '',
      message: 'The cracked coastal boulder has already been searched today — its hidden minerals replenish tomorrow!',
    };
  }

  const shardPick = SEA_GLASS_TRADES[Math.floor(Math.random() * SEA_GLASS_TRADES.length)];
  const coastalExtras: ReadonlyArray<{ key: BagItemKey; label: string }> = [
    { key: 'heart_scale', label: 'Heart Scale' },
    { key: 'shoal_salt', label: 'Shoal Salt' },
    { key: 'shoal_shell', label: 'Shoal Shell' },
    { key: 'star_piece', label: 'Star Piece' },
  ];
  const extra = coastalExtras[Math.floor(Math.random() * coastalExtras.length)];

  gameStore.addBagItem(shardPick.shardKey, 1);
  gameStore.addBagItem(extra.key, 1);
  gameStore.addMoney(180);

  st.boulderSmashedDate = today;
  st.boulderSmashedTotal += 1;
  saveCoralCoastState(st);

  const rewardsSummary = `1× ${shardPick.shardName}, 1× ${extra.label}, and +₱180`;
  return {
    ok: true,
    alreadySmashed: false,
    rewardsSummary,
    message: `CRASH! ${partnerName} shattered the cracked boulder with Rock Smash and uncovered ${rewardsSummary}!`,
  };
}

export function isDailyFreeSmoothieAvailable(): boolean {
  return loadCoralCoastState().freeSmoothieDate !== getTodayDateKey();
}

export function orderTikiSmoothie(smoothieId: string): {
  ok: boolean;
  speedSeconds: number;
  refillStamina: boolean;
  message: string;
} {
  const spec = TIKI_SMOOTHIE_MENU.find((m) => m.id === smoothieId);
  if (!spec) {
    return { ok: false, speedSeconds: 0, refillStamina: false, message: 'Unknown smoothie recipe.' };
  }

  const st = loadCoralCoastState();
  const today = getTodayDateKey();
  const isFreeToday = Boolean(spec.freeOnceDaily) && st.freeSmoothieDate !== today;
  const effectiveCost = isFreeToday ? 0 : spec.cost;

  if (effectiveCost > 0 && !gameStore.spendMoney(effectiveCost)) {
    return {
      ok: false,
      speedSeconds: 0,
      refillStamina: false,
      message: `Need ₱${effectiveCost} for ${spec.name}! Try today’s free Pecha-Pineapple Breeze or explore Coral Coast caches.`,
    };
  }

  if (isFreeToday) {
    st.freeSmoothieDate = today;
  }
  st.smoothiesOrderedTotal += 1;
  saveCoralCoastState(st);

  let speedSeconds = 0;
  if (spec.id === 'pecha_breeze') {
    speedSeconds = 35;
    gameStore.setBuff({ speedBoostUntil: Date.now() + 35_000 });
    return {
      ok: true,
      speedSeconds,
      refillStamina: true,
      message: `${isFreeToday ? 'Daily Complimentary Breeze!' : 'Ice-Cold Refreshment!'} Stamina restored 100% & +50% Sprint Speed active for 35s.`,
    };
  }

  if (spec.id === 'oran_heal') {
    gameStore.healAllParty();
    return {
      ok: true,
      speedSeconds: 0,
      refillStamina: true,
      message: 'Oran-Coconut Cooler served! Entire Pokémon Party HP & Travel Stamina restored to 100%.',
    };
  }

  if (spec.id === 'sitrus_lure') {
    speedSeconds = 25;
    gameStore.setBuff({
      shinyBoostUntil: Date.now() + 5 * 60_000,
      speedBoostUntil: Date.now() + 25_000,
    });
    return {
      ok: true,
      speedSeconds,
      refillStamina: true,
      message: 'Sitrus Wave Elixir kicks in! 5-minute Rare/Shiny Encounter Aura + 25s Sprint Speed active.',
    };
  }

  // moomoo_deluxe
  gameStore.healAllParty();
  const partyLen = gameStore.getState().party.length;
  for (let i = 0; i < partyLen; i++) {
    gameStore.boostPartyFriendship(i, 6);
  }
  return {
    ok: true,
    speedSeconds: 0,
    refillStamina: true,
    message: 'Alolan Moomoo Berry Float shared! Full Party Heal & +6 Friendship for every Pokémon in your Party!',
  };
}
