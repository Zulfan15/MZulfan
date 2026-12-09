import { gameStore, type BagItemKey, type PartyPokemon } from './store';
import { sfx } from './sfx';
import type { RouteTrainer } from './pokemonRpgData';

export interface WorldSideQuestState {
  lighthouseLit: boolean;
  boathouseCharted: {
    whirl: boolean;
    coralIslet: boolean;
    diveTrench: boolean;
  };
  boathouseCompleted: boolean;
  emberForgeCompleted: boolean;
  emberForgeDailyDate: string;
  ilexToriiCompleted: boolean;
  whirlSanctumCleared: boolean;
  eastToriiBlessingDate: string;
  coralIsletSalvageDate: string;
  diveCountsByDate: Record<string, Record<string, number>>;
}

export const WORLD_SIDE_QUESTS_KEY = 'town:side_quests_v1';
export const LIGHTHOUSE_TRAINER_ID = 'quest-glitter-lighthouse';
export const EMBER_FORGE_TRAINER_ID = 'quest-ember-obsidian-forge';
export const ILEX_TORII_TRAINER_ID = 'quest-ilex-torii-shrine';
export const WHIRL_SANCTUM_TRAINER_ID = 'quest-whirl-sanctum-guardian';

function getTodayStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const DEFAULT_SIDE_QUESTS: WorldSideQuestState = {
  lighthouseLit: false,
  boathouseCharted: {
    whirl: false,
    coralIslet: false,
    diveTrench: false,
  },
  boathouseCompleted: false,
  emberForgeCompleted: false,
  emberForgeDailyDate: '',
  ilexToriiCompleted: false,
  whirlSanctumCleared: false,
  eastToriiBlessingDate: '',
  coralIsletSalvageDate: '',
  diveCountsByDate: {},
};

let cachedSideQuests: WorldSideQuestState | null = null;

function freshDefaultSideQuests(): WorldSideQuestState {
  return {
    ...DEFAULT_SIDE_QUESTS,
    boathouseCharted: { ...DEFAULT_SIDE_QUESTS.boathouseCharted },
    diveCountsByDate: {},
  };
}

export function loadWorldSideQuests(): WorldSideQuestState {
  if (typeof window === 'undefined') {
    return freshDefaultSideQuests();
  }
  try {
    const raw = window.localStorage.getItem(WORLD_SIDE_QUESTS_KEY);
    if (!raw) {
      cachedSideQuests = freshDefaultSideQuests();
      return freshDefaultSideQuests();
    }
    const parsed = JSON.parse(raw) as Partial<WorldSideQuestState>;
    const hydrated: WorldSideQuestState = {
      ...DEFAULT_SIDE_QUESTS,
      ...parsed,
      boathouseCharted: {
        ...DEFAULT_SIDE_QUESTS.boathouseCharted,
        ...(parsed.boathouseCharted || {}),
      },
      diveCountsByDate: parsed.diveCountsByDate && typeof parsed.diveCountsByDate === 'object' ? parsed.diveCountsByDate : {},
    };
    cachedSideQuests = hydrated;
    return {
      ...hydrated,
      boathouseCharted: { ...hydrated.boathouseCharted },
      diveCountsByDate: { ...hydrated.diveCountsByDate },
    };
  } catch {
    cachedSideQuests = freshDefaultSideQuests();
    return freshDefaultSideQuests();
  }
}

export function getCachedSideQuests(): WorldSideQuestState {
  if (!cachedSideQuests) return loadWorldSideQuests();
  return cachedSideQuests;
}

export function saveWorldSideQuests(next: WorldSideQuestState): void {
  cachedSideQuests = {
    ...next,
    boathouseCharted: { ...next.boathouseCharted },
    diveCountsByDate: { ...next.diveCountsByDate },
  };
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WORLD_SIDE_QUESTS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent('town:side-quest-updated', { detail: next }));
}

export function isLighthouseBeaconLit(): boolean {
  return getCachedSideQuests().lighthouseLit;
}

export function markWestSeaDiscovery(spot: 'whirl' | 'coralIslet' | 'diveTrench'): WorldSideQuestState {
  const st = loadWorldSideQuests();
  if (!st.boathouseCharted[spot]) {
    st.boathouseCharted[spot] = true;
    saveWorldSideQuests(st);
  }
  return st;
}

export function getWestSeaChartProgress(): { count: number; total: 3; complete: boolean; state: WorldSideQuestState } {
  const st = loadWorldSideQuests();
  const count =
    (st.boathouseCharted.whirl ? 1 : 0) +
    (st.boathouseCharted.coralIslet ? 1 : 0) +
    (st.boathouseCharted.diveTrench ? 1 : 0);
  return { count, total: 3, complete: count === 3, state: st };
}

export function canChannelLighthouseDirectly(party: ReadonlyArray<Pick<PartyPokemon, 'type' | 'secondaryType'>>): boolean {
  return party.some((p) => {
    const types = [p.type, p.secondaryType].filter(Boolean).map((t) => String(t).toLowerCase());
    return types.some((t) => t === 'electric' || t === 'fire' || t === 'psychic' || t === 'dragon');
  });
}

export function buildLighthouseGuardianTrainer(leadLevel = 16): RouteTrainer {
  const lvl = Math.max(14, Math.min(34, Math.round(leadLevel)));
  return {
    id: LIGHTHOUSE_TRAINER_ID,
    name: 'Beacon Keeper Jasmine',
    title: 'Glitter Lighthouse Guard',
    x: 27,
    y: 31,
    facing: 'down',
    sightRange: 0,
    shirtColor: '#f8fafc',
    hairColor: '#92400e',
    capColor: '#eab308',
    npcSpriteId: 'npc_char_20',
    introLine: 'Hold on! Prove your bond with a glowing battle to spark the Glitter Lighthouse Beacon back to life!',
    defeatLine: 'Magnificent radiance! The golden sea beacon flares across the West Sea once more!',
    rewardMoney: 300,
    rewardXp: 140,
    arenaTheme: 'colosseum',
    rewardBond: 4,
    skipDefeatedMark: true,
    allowRetreat: true,
    retreatLine: 'Step back onto the belvedere when ready to ignite the Lighthouse Beacon.',
    defeatHealLine: 'Warm beacon glow restores your Pokémon.',
    vaultRewardTag: 'Key Item: Aqua Sonar + 2 Ultra Balls + 5 BP',
    team: [
      {
        name: 'Beacon Rotom',
        critterId: 'rotom',
        type: 'Electric',
        level: lvl,
        hp: 86 + lvl * 4,
        color: '#f59e0b',
        moves: ['thunderbolt', 'shadow_ball', 'electro_shot'],
      },
      {
        name: 'Tower Magnezone',
        critterId: 'magnezone',
        type: 'Electric',
        level: Math.min(36, lvl + 2),
        hp: 102 + (lvl + 2) * 4,
        color: '#64748b',
        moves: ['electro_shot', 'iron_head', 'thunderbolt'],
      },
    ],
  };
}

export function completeLighthouseQuest(fromBattle: boolean): {
  alreadyCompleted: boolean;
  message: string;
} {
  const st = loadWorldSideQuests();
  if (st.lighthouseLit) {
    return {
      alreadyCompleted: true,
      message: 'Glitter Lighthouse Beacon already blazes across the West Sea! Your Aqua Sonar highlights deep-sea Dive Trenches.',
    };
  }
  st.lighthouseLit = true;
  saveWorldSideQuests(st);
  gameStore.addKeyItem('aqua_sonar');
  gameStore.addBagItem('ultraball', 2);
  if (!fromBattle) {
    gameStore.addMoney(350);
  }
  gameStore.addBp(5);
  sfx.catchSuccess();
  return {
    alreadyCompleted: false,
    message: `BEACON IGNITED! The golden sea lantern sweeps the West Ocean! Received Key Item Aqua Sonar, +2 Ultra Balls${fromBattle ? '' : ', +₽350'}, and +5 BP.`,
  };
}

export function completeBoathouseQuest(): { ok: boolean; alreadyCompleted: boolean; message: string } {
  const { count, total, complete, state } = getWestSeaChartProgress();
  if (state.boathouseCompleted) {
    return {
      ok: true,
      alreadyCompleted: true,
      message: "Captain Briney tips his hat: 'Your West Sea Chart is complete and your Aqua Dive Mask unlocks double daily deep-sea dives!'",
    };
  }
  if (!complete) {
    sfx.bump();
    return {
      ok: false,
      alreadyCompleted: false,
      message: `Chart Progress (${count}/${total}): Surf west to explore Whirl Isles Sanctum, Coral Treasure Islet, and 1 Abyssal Dive Trench first!`,
    };
  }
  state.boathouseCompleted = true;
  saveWorldSideQuests(state);
  gameStore.addKeyItem('dive_mask');
  gameStore.addMoney(500);
  gameStore.addBagItem('netball', 3);
  gameStore.addBagItem('heart_scale', 1);
  gameStore.addBp(8);
  sfx.catchSuccess();
  return {
    ok: true,
    alreadyCompleted: false,
    message: "WEST SEA CHART COMPLETE! Captain Briney awarded Key Item Aqua Dive Mask (2× daily dives), +₽500, 3× Net Balls, +1 Heart Scale, and +8 BP!",
  };
}

export function buildEmberForgeGuardianTrainer(leadLevel = 22): RouteTrainer {
  const lvl = Math.max(18, Math.min(38, Math.round(leadLevel)));
  return {
    id: EMBER_FORGE_TRAINER_ID,
    name: 'Smithing Spirit Groudon',
    title: 'Obsidian Forge Trial',
    x: 10,
    y: 93,
    facing: 'down',
    sightRange: 0,
    shirtColor: '#7f1d1d',
    hairColor: '#fbbf24',
    capColor: '#dc2626',
    npcSpriteId: 'groudon',
    introLine: 'MAGMA ANVIL RESONATES! "Temper your team in the Obsidian Forge flame trial!"',
    defeatLine: 'The geothermal anvil rings true! You forged the Molten Crest & Dawn Stone!',
    rewardMoney: 420,
    rewardXp: 180,
    arenaTheme: 'volcanic',
    rewardBond: 4,
    bonusHeartScale: true,
    skipDefeatedMark: true,
    allowRetreat: true,
    retreatLine: 'Step off the Starlight Ember Medallion when ready to test the Forge.',
    defeatHealLine: 'Warm mineral springs restore your party.',
    vaultRewardTag: 'Key Item: Molten Crest + Dawn Stone + Star Piece + 10 BP',
    team: [
      {
        name: 'Forge Charizard',
        critterId: 'charizard',
        type: 'Fire',
        level: lvl,
        hp: 102 + lvl * 4,
        color: '#ea580c',
        moves: ['flamethrower', 'air_slash', 'dragon_pulse', 'blue_flare'],
      },
      {
        name: 'Ember Gouging Fire',
        critterId: 'gougingfire',
        type: 'Fire',
        level: Math.min(40, lvl + 2),
        hp: 116 + (lvl + 2) * 5,
        color: '#dc2626',
        moves: ['blue_flare', 'dragon_pulse', 'crunch', 'earthquake'],
      },
    ],
  };
}

export function completeEmberForgeQuest(): { alreadyCompleted: boolean; message: string } {
  const st = loadWorldSideQuests();
  if (st.emberForgeCompleted) {
    return {
      alreadyCompleted: true,
      message: 'Obsidian Forge Trial conquered again! Geothermal vigor radiates across Ember Glade.',
    };
  }
  st.emberForgeCompleted = true;
  saveWorldSideQuests(st);
  gameStore.addKeyItem('molten_crest');
  gameStore.addBagItem('dawn_stone', 1);
  gameStore.addBagItem('star_piece', 1);
  gameStore.addBp(10);
  sfx.catchSuccess();
  return {
    alreadyCompleted: false,
    message: 'FORGE TRIAL MASTERED! Received Key Item Molten Crest, +1 Dawn Stone, +1 Star Piece & +10 BP! Return daily to temper a free gift.',
  };
}

export function claimDailyEmberForgeGift(): { ok: boolean; message: string } {
  const st = loadWorldSideQuests();
  if (!st.emberForgeCompleted) {
    sfx.bump();
    return { ok: false, message: 'Complete the Obsidian Forge Trial first to unlock Daily Tempered Anvil gifts!' };
  }
  const today = getTodayStamp();
  if (st.emberForgeDailyDate === today) {
    return { ok: false, message: "Today's Obsidian Anvil forging gift is already claimed. Return tomorrow!" };
  }
  st.emberForgeDailyDate = today;
  saveWorldSideQuests(st);
  gameStore.addBagItem('ultraball', 1);
  gameStore.addBagItem('heart_scale', 1);
  sfx.select();
  return {
    ok: true,
    message: 'Daily Tempered Forge! Crafted +1 Ultra Ball and +1 glowing Heart Scale from obsidian crystals!',
  };
}

export function buildIlexShrineGuardianTrainer(leadLevel = 22): RouteTrainer {
  const lvl = Math.max(18, Math.min(38, Math.round(leadLevel)));
  return {
    id: ILEX_TORII_TRAINER_ID,
    name: 'Guardian Celebi',
    title: 'Ilex Torii Time Trial',
    x: 68,
    y: 92,
    facing: 'down',
    sightRange: 0,
    shirtColor: '#14532d',
    hairColor: '#86efac',
    capColor: '#16a34a',
    npcSpriteId: 'celebi',
    introLine: 'HINOKI TORII CHIMES! "Show the timeless harmony between trainer and Pokémon!"',
    defeatLine: 'Green leaves swirl through time! Take the GS Time-Chime blessing with you.',
    rewardMoney: 400,
    rewardXp: 170,
    arenaTheme: 'meadow',
    rewardBond: 5,
    skipDefeatedMark: true,
    allowRetreat: true,
    retreatLine: 'Celebi fades peacefully back into the sacred forest breeze.',
    defeatHealLine: 'Sacred forest light heals your team completely.',
    vaultRewardTag: 'Key Item: GS Time-Chime + 2 Luxury Balls + 10 BP',
    team: [
      {
        name: 'Shrine Gardevoir',
        critterId: 'gardevoir',
        type: 'Psychic',
        level: lvl,
        hp: 98 + lvl * 4,
        color: '#22c55e',
        moves: ['psychic', 'moonblast', 'magical_leaf'],
      },
      {
        name: 'Timeless Celebi',
        critterId: 'celebi',
        type: 'Grass',
        level: Math.min(40, lvl + 2),
        hp: 112 + (lvl + 2) * 5,
        color: '#4ade80',
        moves: ['magical_leaf', 'psychic', 'giga_drain', 'calm_mind'],
      },
    ],
  };
}

export function completeIlexToriiQuest(): { alreadyCompleted: boolean; message: string } {
  const st = loadWorldSideQuests();
  if (st.ilexToriiCompleted) {
    return {
      alreadyCompleted: true,
      message: 'Sacred Ilex Torii chimes in harmony! You can ring the shrine bell anytime to call Roaming Celebi.',
    };
  }
  st.ilexToriiCompleted = true;
  saveWorldSideQuests(st);
  gameStore.addKeyItem('gs_time_chime');
  gameStore.addBagItem('luxuryball', 2);
  gameStore.addBagItem('sitrus_berry', 2);
  gameStore.addBp(10);
  sfx.catchSuccess();
  return {
    alreadyCompleted: false,
    message: 'TORII TIME TRIAL CLEARED! Received Key Item GS Time-Chime, +2 Luxury Balls, +2 Sitrus Berries, and +10 BP!',
  };
}

export function claimEastCoronetToriiBlessing(): { ok: boolean; message: string } {
  const st = loadWorldSideQuests();
  const today = getTodayStamp();
  gameStore.healAllParty();
  if (st.eastToriiBlessingDate === today) {
    sfx.heal();
    return {
      ok: false,
      message: "East Coronet Vermilion Torii restored 100% Party HP! (Daily Sacred Leaf Charm already collected today.)",
    };
  }
  st.eastToriiBlessingDate = today;
  saveWorldSideQuests(st);
  gameStore.addBagItem('sitrus_berry', 1);
  gameStore.addBagItem('quickball', 1);
  sfx.heal();
  return {
    ok: true,
    message: 'VERMILION TORII BLESSING! Full Party HP healed + received +1 Sitrus Berry & +1 Quick Ball from the eastern mountain shrine!',
  };
}

export function buildWhirlSanctumTrainer(leadLevel = 24): RouteTrainer {
  const lvl = Math.max(20, Math.min(40, Math.round(leadLevel)));
  return {
    id: WHIRL_SANCTUM_TRAINER_ID,
    name: 'Whirl Guardian Lugia',
    title: 'Whirl Isles Sea Sanctum',
    x: 5,
    y: 20,
    facing: 'down',
    sightRange: 0,
    shirtColor: '#0c4a6e',
    hairColor: '#e0f2fe',
    capColor: '#38bdf8',
    npcSpriteId: 'lugia',
    introLine: 'SILVER OCEAN GALES ROAR! "Only a true sea voyager can claim the Silver Tide Crest!"',
    defeatLine: 'The whirlpools calm into crystal mirror waves. The Silver Tide Crest is yours!',
    rewardMoney: 500,
    rewardXp: 210,
    arenaTheme: 'water',
    rewardBond: 5,
    bonusHeartScale: true,
    skipDefeatedMark: true,
    allowRetreat: true,
    retreatLine: 'You surf safely back to the Whirl Sanctum shoals.',
    defeatHealLine: 'Calm tidal mists restore your party.',
    vaultRewardTag: 'Key Item: Silver Tide Crest + Star Piece + 12 BP',
    team: [
      {
        name: 'Tidal Gyarados',
        critterId: 'gyarados',
        type: 'Water',
        level: lvl,
        hp: 108 + lvl * 4,
        color: '#2563eb',
        moves: ['hydro_pump', 'crunch', 'ice_beam'],
      },
      {
        name: 'Guardian Lugia',
        critterId: 'lugia',
        type: 'Psychic',
        level: Math.min(42, lvl + 3),
        hp: 124 + (lvl + 3) * 5,
        color: '#60a5fa',
        moves: ['aeroblast', 'psychic', 'surf', 'ice_beam'],
      },
    ],
  };
}

export function completeWhirlSanctumQuest(): { alreadyCompleted: boolean; message: string } {
  const st = loadWorldSideQuests();
  st.boathouseCharted.whirl = true;
  if (st.whirlSanctumCleared) {
    saveWorldSideQuests(st);
    return {
      alreadyCompleted: true,
      message: 'Whirl Sanctum Trial won again! Your Silver Tide Crest gleams beside the Silver Wing Altar.',
    };
  }
  st.whirlSanctumCleared = true;
  saveWorldSideQuests(st);
  gameStore.addKeyItem('silver_tide_crest');
  gameStore.addBagItem('star_piece', 1);
  gameStore.addBp(12);
  sfx.catchSuccess();
  return {
    alreadyCompleted: false,
    message: 'WHIRL SANCTUM CLEARED! Claimed Key Item Silver Tide Crest, +1 Star Piece, +12 BP, and charted Whirl Isles!',
  };
}

export function claimCoralIsletDailySalvage(): { ok: boolean; message: string } {
  const st = loadWorldSideQuests();
  st.boathouseCharted.coralIslet = true;
  const today = getTodayStamp();
  if (st.coralIsletSalvageDate === today) {
    saveWorldSideQuests(st);
    return {
      ok: false,
      message: "Coral Treasure Islet charted! Today's sea-pearl salvage was already collected — surf back tomorrow!",
    };
  }
  st.coralIsletSalvageDate = today;
  saveWorldSideQuests(st);
  gameStore.addMoney(180);
  gameStore.addBagItem('netball', 1);
  gameStore.addBagItem('heart_scale', 1);
  sfx.select();
  return {
    ok: true,
    message: 'CORAL RELIC PEDESTAL! Charted Coral Treasure Islet and salvaged +₽180, +1 Net Ball, and +1 Heart Scale!',
  };
}

export function getDailyDiveUsesToday(trenchId: string): number {
  const st = loadWorldSideQuests();
  const today = getTodayStamp();
  return st.diveCountsByDate[today]?.[trenchId] || 0;
}

export interface AbyssalDiveResult {
  kind: 'treasure' | 'encounter' | 'empty';
  title: string;
  message: string;
  money?: number;
  bagItem?: BagItemKey;
  bagQty?: number;
  wildSpecies?: 'gyarados' | 'samurott' | 'empoleon' | 'kyogre' | 'lugia';
  wildLevel?: number;
}

export function rollAbyssalDiveSalvage(
  trenchId: string,
  hasDiveMask: boolean,
  hasAquaSonar: boolean,
  rollOverride?: number
): AbyssalDiveResult {
  const st = loadWorldSideQuests();
  const today = getTodayStamp();
  const maxUses = hasDiveMask ? 2 : 1;
  const used = st.diveCountsByDate[today]?.[trenchId] || 0;

  st.boathouseCharted.diveTrench = true;

  if (used >= maxUses) {
    saveWorldSideQuests(st);
    return {
      kind: 'empty',
      title: 'Abyssal Trench Settled',
      message: hasDiveMask
        ? `You already dived this trench ${maxUses}× today! Surf to another West Sea Trench or return tomorrow.`
        : `You already dived this trench today (1/1)! Complete Captain Briney's Boathouse Chart for the Aqua Dive Mask to dive 2×/day!`,
    };
  }

  st.diveCountsByDate[today] = {
    ...(st.diveCountsByDate[today] || {}),
    [trenchId]: used + 1,
  };
  saveWorldSideQuests(st);

  const r = typeof rollOverride === 'number' ? rollOverride : Math.random();
  const sonarShift = hasAquaSonar ? 0.08 : 0;

  if (r + sonarShift >= 0.72) {
    const rarePick = r >= 0.9 ? 'kyogre' : r >= 0.84 ? 'lugia' : r >= 0.78 ? 'empoleon' : 'samurott';
    const leadLv = typeof window !== 'undefined' ? Math.max(18, gameStore.getState().party[0]?.level || 22) : 22;
    return {
      kind: 'encounter',
      title: 'Deep-Sea Abyss Encounter!',
      wildSpecies: rarePick,
      wildLevel: Math.min(34, leadLv + (rarePick === 'kyogre' || rarePick === 'lugia' ? 3 : 1)),
      message: `Sunlight shafts pierce the trench floor — a wild ${rarePick.toUpperCase()} surges up from the abyss!`,
    };
  }

  if (r < 0.25) {
    gameStore.addBagItem('star_piece', 1);
    gameStore.addMoney(160);
    return {
      kind: 'treasure',
      title: 'Sunken Star Piece Salvaged!',
      bagItem: 'star_piece',
      bagQty: 1,
      money: 160,
      message: 'Pulled a gleaming Star Piece + ₽160 sunken gold coins from the seabed!',
    };
  }
  if (r < 0.45) {
    gameStore.addBagItem('water_stone', 1);
    gameStore.addBagItem('netball', 2);
    return {
      kind: 'treasure',
      title: 'Luminous Water Stone Salvaged!',
      bagItem: 'water_stone',
      bagQty: 1,
      message: 'Discovered +1 cerulean Water Stone & +2 Net Balls wedged beside a pearl clam!',
    };
  }
  if (r < 0.62) {
    gameStore.addBagItem('heart_scale', 1);
    gameStore.addBagItem('pearl', 1);
    return {
      kind: 'treasure',
      title: 'Pearl & Heart Scale Cache!',
      bagItem: 'heart_scale',
      bagQty: 1,
      message: 'Retrieved +1 sparkling Heart Scale & +1 Big Pearl from the deep-sea kelp bed!',
    };
  }
  gameStore.addBagItem('ultraball', 2);
  gameStore.addMoney(120);
  return {
    kind: 'treasure',
    title: 'Abyssal Diver Cache!',
    bagItem: 'ultraball',
    bagQty: 2,
    money: 120,
    message: 'Salvaged +2 watertight Ultra Balls and +₽120 ancient sea coins!',
  };
}
