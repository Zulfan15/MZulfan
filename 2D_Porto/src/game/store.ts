import { STORAGE_KEYS, setStoredActiveFollower } from './storage';
import { STARTER_CHOICES, getMovesForType } from './pokemonRpgData';

export interface StampMission {
  id: 'dev' | 'twin' | 'battle' | 'critter' | 'arcade';
  name: string;
  icon: string;
  desc: string;
  hint: string;
  targetRoute?: string;
  targetCoords?: { x: number; y: number };
}

export const STAMP_MISSIONS: StampMission[] = [
  {
    id: 'dev',
    name: 'Dev Center Explorer',
    icon: '🏢',
    desc: 'Visit the Dev Center & inspect featured projects',
    hint: 'Enter the Dev Center building (North of the Plaza)',
    targetRoute: '/dev',
    targetCoords: { x: 42, y: 12 },
  },
  {
    id: 'twin',
    name: 'Digital Twin AI',
    icon: '🤖',
    desc: "Chat with Zulfan's AI Digital Twin",
    hint: 'Talk to Digital Twin on the north corridor / near Research Lab',
    targetRoute: '/twin',
    targetCoords: { x: 38, y: 22 },
  },
  {
    id: 'battle',
    name: 'Battle Arena Challenger',
    icon: '🔥',
    desc: "Answer Mewtwo's tech quiz in the Battle Arena",
    hint: 'Enter the Battle Arena in the East and answer Mewtwo’s quiz',
    targetCoords: { x: 64, y: 39 },
  },
  {
    id: 'critter',
    name: 'Wild Critter Catcher',
    icon: '🌿',
    desc: 'Catch 1 Pokémon Critter in tall grass',
    hint: 'Explore wild tall grass patches on the south route or west coast',
    targetCoords: { x: 34, y: 92 },
  },
  {
    id: 'arcade',
    name: 'Arcade Deoxys Strategist',
    icon: '🕹️',
    desc: 'Play 1 turn of Mancala against Deoxys at the Arcade',
    hint: 'Challenge Deoxys at the Arcade Hub Mancala table',
    targetRoute: '/arcade',
    targetCoords: { x: 54, y: 17 },
  },
];

export type GymBadgeId =
  | 'cascade'
  | 'vision'
  | 'stratos'
  | 'tactical'
  | 'heuristic'
  | 'sanctuary'
  | 'botanical'
  | 'empathy';

export interface GymBadge {
  id: GymBadgeId;
  name: string;
  icon: string;
  route: string;
  desc: string;
  color: string;
}

export const GYM_BADGES: GymBadge[] = [
  {
    id: 'cascade',
    name: 'Cascade Core Badge',
    icon: '⚡',
    route: '/dev',
    desc: 'Inspect project architecture inside the Dev Center.',
    color: '#38bdf8',
  },
  {
    id: 'vision',
    name: 'Vision Neural Badge',
    icon: '👁️',
    route: '/lab',
    desc: 'Test Computer Vision / Thesis experiments in Research Lab.',
    color: '#a855f7',
  },
  {
    id: 'stratos',
    name: 'Cloud Stratos Badge',
    icon: '🗼',
    route: '/tower',
    desc: 'Explore career journey & certifications at Tech Tower.',
    color: '#60a5fa',
  },
  {
    id: 'tactical',
    name: 'Tactical Logic Badge',
    icon: '⚔️',
    route: '/arena',
    desc: 'Face architectural challenges inside the Battle Arena.',
    color: '#f43f5e',
  },
  {
    id: 'heuristic',
    name: 'Heuristic Mind Badge',
    icon: '🕹️',
    route: '/arcade',
    desc: 'Play against the Alpha-Beta AI at the Arcade.',
    color: '#f59e0b',
  },
  {
    id: 'sanctuary',
    name: 'Cyber Sanctuary Badge',
    icon: '🌐',
    route: '/digimon',
    desc: 'Visit Digi-Sanctuary & unlock the DigiDex.',
    color: '#06b6d4',
  },
  {
    id: 'botanical',
    name: 'Botanical Data Badge',
    icon: '🌿',
    route: '/garden',
    desc: 'Harvest algorithm & skill berries at Berry Garden.',
    color: '#22c55e',
  },
  {
    id: 'empathy',
    name: 'Empathy Twin Badge',
    icon: '🤖',
    route: '/twin',
    desc: 'Chat with the AI Digital Twin & Reception Desk.',
    color: '#ec4899',
  },
];

export interface PartyPokemon {
  uid: string;
  speciesId: string;
  name: string;
  nickname?: string;
  icon: string;
  type: string;
  level: number;
  xp: number;
  maxXp: number;
  hp: number;
  maxHp: number;
  friendship: number;
  isShiny?: boolean;
  evolved?: boolean;
  evolvedBonusHp?: number;
  moves: string[];
  color: string;
  contestStats?: { cool: number; beauty: number; cute: number; smart: number; tough: number };
  ribbons?: string[];
  evBonus?: { hp: number; atk: number; crit: number };
}

export interface PokemonEgg {
  id: string;
  speciesId: string;
  name: string;
  icon: string;
  type: string;
  stepsLeft: number;
  stepsTotal?: number;
  color: string;
}

export interface ActiveBuffs {
  xpBoostUntil?: number;
  shinyBoostUntil?: number;
  speedBoostUntil?: number;
  outbreakZoneId?: string;
  outbreakSpecies?: string;
}

export interface RpgBag {
  pokeball: number;
  greatball: number;
  ultraball: number;
  duskball: number;
  premierball: number;
  netball: number;
  quickball: number;
  luxuryball: number;
  masterball: number;
  potion: number;
  super_potion: number;
  hyper_potion: number;
  full_restore: number;
  revive: number;
  fresh_water: number;
  soda_pop: number;
  lemonade: number;
  oran_berry: number;
  sitrus_berry: number;
  repel: number;
  heart_scale: number;
  nugget: number;
  pearl: number;
  star_piece: number;
  fire_stone: number;
  water_stone: number;
  thunder_stone: number;
  dawn_stone: number;
  helix_fossil: number;
  dome_fossil: number;
  old_amber: number;
  poffin_spicy: number;
  poffin_sweet: number;
  poffin_dry: number;
}

export type BagItemKey = keyof RpgBag;

export interface HallOfFameEntry {
  at: number;
  trainerName: string;
  badgesCount: number;
  party: Array<{ name: string; icon: string; level: number; type: string; isShiny?: boolean }>;
}

export interface GameState {
  balls: number;
  caught: string[];
  trainerName: string;
  stamps: string[];
  badges: GymBadgeId[];
  hasChosenStarter: boolean;
  starterId: string | null;
  party: PartyPokemon[];
  pcBox: PartyPokemon[];
  pokedollars: number;
  coins: number;
  bp: number;
  bag: RpgBag;
  ownedTms: string[];
  keyItems: string[];
  badgeShine: Record<string, number>;
  defeatedTrainers: string[];
  claimedDexMilestones: number[];
  eggs: PokemonEgg[];
  activeBuffs: ActiveBuffs;
  trainerOutfit: string;
  momGiftClaimedAt: number;
  towerFloorCleared: number;
  arenaStreakBest: number;
  mayaTradeDone: boolean;
  repelSteps: number;
  autoClock: boolean;
  hallOfFame: HallOfFameEntry[];
  martSpentTotal: number;
  martGiftsClaimed: number;
  centerHealsCount: number;
  fossilsRevived: number;
  evolutionsDone: number;
  shinyFossilsFound: number;
  claimedLabQuests: string[];
  towerWinsCount: number;
  radioDrawsClaimed: number;
  dojoDrillsCount: number;
  cascadeGymWins: number;
  cafeOrdersCount: number;
  cafeLoyaltyStamps: number;
  cafeBrewsCrafted: number;
  arenaWinsTotal: number;
  arenaLeagueClears: number;
  defeatedRaidBosses: string[];
}

const STORAGE_KEY = 'zulfan_town_save';

function defaultBag(balls = 8): RpgBag {
  return {
    pokeball: balls,
    greatball: 2,
    ultraball: 1,
    duskball: 1,
    premierball: 0,
    netball: 0,
    quickball: 0,
    luxuryball: 0,
    masterball: 0,
    potion: 3,
    super_potion: 1,
    hyper_potion: 0,
    full_restore: 0,
    revive: 1,
    fresh_water: 1,
    soda_pop: 0,
    lemonade: 0,
    oran_berry: 2,
    sitrus_berry: 1,
    repel: 1,
    heart_scale: 1,
    nugget: 0,
    pearl: 1,
    star_piece: 0,
    fire_stone: 0,
    water_stone: 0,
    thunder_stone: 0,
    dawn_stone: 0,
    helix_fossil: 1,
    dome_fossil: 0,
    old_amber: 0,
    poffin_spicy: 0,
    poffin_sweet: 0,
    poffin_dry: 0,
  };
}

function defaultKeyItems(): string[] {
  return ['town_map', 'mach_bike', 'good_rod', 'dowsing_radar'];
}

function calcMaxHp(level: number): number {
  return 26 + level * 6;
}

function calcPokemonMaxHp(p: PartyPokemon): number {
  const evoBonus = typeof p.evolvedBonusHp === 'number' ? p.evolvedBonusHp : p.evolved ? 26 : 0;
  return calcMaxHp(p.level) + (p.evBonus?.hp || 0) + evoBonus;
}

function calcMaxXp(level: number): number {
  return 40 + level * 22;
}

export class GameStore {
  private state: GameState = {
    balls: 8,
    caught: [],
    trainerName: 'TRAINER',
    stamps: [],
    badges: [],
    hasChosenStarter: false,
    starterId: null,
    party: [],
    pcBox: [],
    pokedollars: 650,
    coins: 120,
    bp: 0,
    bag: defaultBag(8),
    ownedTms: [],
    keyItems: defaultKeyItems(),
    badgeShine: {},
    defeatedTrainers: [],
    claimedDexMilestones: [],
    eggs: [],
    activeBuffs: {},
    trainerOutfit: 'classic',
    momGiftClaimedAt: 0,
    towerFloorCleared: 0,
    arenaStreakBest: 0,
    mayaTradeDone: false,
    repelSteps: 0,
    autoClock: true,
    hallOfFame: [],
    martSpentTotal: 0,
    martGiftsClaimed: 0,
    centerHealsCount: 0,
    fossilsRevived: 0,
    evolutionsDone: 0,
    shinyFossilsFound: 0,
    claimedLabQuests: [],
    towerWinsCount: 0,
    radioDrawsClaimed: 0,
    dojoDrillsCount: 0,
    cascadeGymWins: 0,
    cafeOrdersCount: 0,
    cafeLoyaltyStamps: 0,
    cafeBrewsCrafted: 0,
    arenaWinsTotal: 0,
    arenaLeagueClears: 0,
    defeatedRaidBosses: [],
  };

  private listeners: Set<(state: GameState) => void> = new Set();

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          const balls = typeof parsed.balls === 'number' ? parsed.balls : 8;
          const mergedBag: RpgBag = {
            ...defaultBag(balls),
            ...(parsed.bag && typeof parsed.bag === 'object' ? parsed.bag : {}),
          };
          mergedBag.pokeball = Math.max(mergedBag.pokeball, balls);
          this.state = {
            balls: mergedBag.pokeball,
            caught: Array.isArray(parsed.caught) ? parsed.caught : [],
            trainerName: parsed.trainerName || 'TRAINER',
            stamps: Array.isArray(parsed.stamps) ? parsed.stamps : [],
            badges: Array.isArray(parsed.badges) ? parsed.badges : [],
            hasChosenStarter: Boolean(parsed.hasChosenStarter),
            starterId: typeof parsed.starterId === 'string' ? parsed.starterId : null,
            party: Array.isArray(parsed.party) ? parsed.party : [],
            pcBox: Array.isArray(parsed.pcBox) ? parsed.pcBox : [],
            pokedollars: typeof parsed.pokedollars === 'number' ? parsed.pokedollars : 650,
            coins: typeof parsed.coins === 'number' ? parsed.coins : 120,
            bp: typeof parsed.bp === 'number' ? parsed.bp : 0,
            bag: mergedBag,
            ownedTms: Array.isArray(parsed.ownedTms) ? parsed.ownedTms : [],
            keyItems: Array.isArray(parsed.keyItems) && parsed.keyItems.length > 0
              ? Array.from(new Set([...defaultKeyItems(), ...parsed.keyItems]))
              : defaultKeyItems(),
            badgeShine: parsed.badgeShine && typeof parsed.badgeShine === 'object' ? parsed.badgeShine : {},
            defeatedTrainers: Array.isArray(parsed.defeatedTrainers) ? parsed.defeatedTrainers : [],
            claimedDexMilestones: Array.isArray(parsed.claimedDexMilestones) ? parsed.claimedDexMilestones : [],
            eggs: Array.isArray(parsed.eggs) ? parsed.eggs : [],
            activeBuffs: parsed.activeBuffs && typeof parsed.activeBuffs === 'object' ? parsed.activeBuffs : {},
            trainerOutfit: typeof parsed.trainerOutfit === 'string' ? parsed.trainerOutfit : 'classic',
            momGiftClaimedAt: typeof parsed.momGiftClaimedAt === 'number' ? parsed.momGiftClaimedAt : 0,
            towerFloorCleared: typeof parsed.towerFloorCleared === 'number' ? parsed.towerFloorCleared : 0,
            arenaStreakBest: typeof parsed.arenaStreakBest === 'number' ? parsed.arenaStreakBest : 0,
            mayaTradeDone: Boolean(parsed.mayaTradeDone),
            repelSteps: typeof parsed.repelSteps === 'number' ? parsed.repelSteps : 0,
            autoClock: typeof parsed.autoClock === 'boolean' ? parsed.autoClock : true,
            hallOfFame: Array.isArray(parsed.hallOfFame) ? parsed.hallOfFame : [],
            martSpentTotal: typeof parsed.martSpentTotal === 'number' ? parsed.martSpentTotal : 0,
            martGiftsClaimed: typeof parsed.martGiftsClaimed === 'number' ? parsed.martGiftsClaimed : 0,
            centerHealsCount: typeof parsed.centerHealsCount === 'number' ? parsed.centerHealsCount : 0,
            fossilsRevived: typeof parsed.fossilsRevived === 'number' ? parsed.fossilsRevived : 0,
            evolutionsDone: typeof parsed.evolutionsDone === 'number' ? parsed.evolutionsDone : 0,
            shinyFossilsFound: typeof parsed.shinyFossilsFound === 'number' ? parsed.shinyFossilsFound : 0,
            claimedLabQuests: Array.isArray(parsed.claimedLabQuests) ? parsed.claimedLabQuests : [],
            towerWinsCount: typeof parsed.towerWinsCount === 'number' ? parsed.towerWinsCount : 0,
            radioDrawsClaimed: typeof parsed.radioDrawsClaimed === 'number' ? parsed.radioDrawsClaimed : 0,
            dojoDrillsCount: typeof parsed.dojoDrillsCount === 'number' ? parsed.dojoDrillsCount : 0,
            cascadeGymWins: typeof parsed.cascadeGymWins === 'number' ? parsed.cascadeGymWins : 0,
            cafeOrdersCount: typeof parsed.cafeOrdersCount === 'number' ? parsed.cafeOrdersCount : 0,
            cafeLoyaltyStamps: typeof parsed.cafeLoyaltyStamps === 'number' ? parsed.cafeLoyaltyStamps : 0,
            cafeBrewsCrafted: typeof parsed.cafeBrewsCrafted === 'number' ? parsed.cafeBrewsCrafted : 0,
            arenaWinsTotal: typeof parsed.arenaWinsTotal === 'number' ? parsed.arenaWinsTotal : 0,
            arenaLeagueClears: typeof parsed.arenaLeagueClears === 'number' ? parsed.arenaLeagueClears : 0,
            defeatedRaidBosses: Array.isArray(parsed.defeatedRaidBosses) ? parsed.defeatedRaidBosses : [],
          };
        }
      } catch {
        // fallback to default
      }
    }
  }

  public getState(): GameState {
    return {
      ...this.state,
      party: this.state.party.map((p) => ({
        ...p,
        moves: [...p.moves],
        ribbons: p.ribbons ? [...p.ribbons] : [],
        contestStats: p.contestStats ? { ...p.contestStats } : undefined,
        evBonus: p.evBonus ? { ...p.evBonus } : undefined,
      })),
      pcBox: this.state.pcBox.map((p) => ({
        ...p,
        moves: [...p.moves],
        ribbons: p.ribbons ? [...p.ribbons] : [],
      })),
      bag: { ...this.state.bag },
      ownedTms: [...this.state.ownedTms],
      keyItems: [...this.state.keyItems],
      badgeShine: { ...this.state.badgeShine },
      defeatedTrainers: [...this.state.defeatedTrainers],
      claimedDexMilestones: [...this.state.claimedDexMilestones],
      eggs: this.state.eggs.map((e) => ({ ...e })),
      activeBuffs: { ...this.state.activeBuffs },
      hallOfFame: [...this.state.hallOfFame],
      claimedLabQuests: [...this.state.claimedLabQuests],
      defeatedRaidBosses: [...this.state.defeatedRaidBosses],
    };
  }

  public save() {
    this.state.balls = this.state.bag.pokeball;
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    }
    this.notify();
  }

  public subscribe(fn: (state: GameState) => void) {
    this.listeners.add(fn);
    fn(this.getState());
    return () => this.listeners.delete(fn);
  }

  private notify() {
    const s = this.getState();
    this.listeners.forEach((fn) => fn(s));
  }

  public chooseStarter(starterId: 'lucario' | 'charizard' | 'samurott'): PartyPokemon {
    const spec = STARTER_CHOICES.find((s) => s.id === starterId) || STARTER_CHOICES[0];
    const level = 5;
    const maxHp = calcMaxHp(level);
    const starter: PartyPokemon = {
      uid: `starter_${spec.id}_${Date.now()}`,
      speciesId: spec.id,
      name: spec.name,
      icon: spec.icon,
      type: spec.type,
      level,
      xp: 0,
      maxXp: calcMaxXp(level),
      hp: maxHp,
      maxHp,
      friendship: 70,
      isShiny: false,
      moves: [...spec.moves],
      color: spec.color,
    };

    const isFirstStarter = !this.state.hasChosenStarter;
    this.state.hasChosenStarter = true;
    this.state.starterId = spec.id;

    // Safely archive any previous trained starter into Bill's PC instead of destroying progress
    const prevStarter = this.state.party.find((p) => p.uid.startsWith('starter_'));
    if (prevStarter && this.state.pcBox.length < 60 && (prevStarter.level > 5 || prevStarter.evolved)) {
      this.state.pcBox.push(prevStarter);
    }
    this.state.party = [starter, ...this.state.party.filter((p) => !p.uid.startsWith('starter_'))].slice(0, 6);

    // One-time Starter Supply Kit (prevents repeated free-item refill exploits)
    if (isFirstStarter) {
      this.state.bag.pokeball = Math.max(this.state.bag.pokeball, 10);
      this.state.bag.greatball = Math.max(this.state.bag.greatball, 3);
      this.state.bag.potion = Math.max(this.state.bag.potion, 3);
      this.state.balls = this.state.bag.pokeball;
    }

    if (typeof window !== 'undefined') {
      setStoredActiveFollower(spec.id);
      try {
        const raw = localStorage.getItem('critterdex:v1');
        const dex = raw ? JSON.parse(raw) : { seen: {}, caught: {}, steps: 0, balls: 10, quiz: [] };
        dex.met = true;
        dex.balls = Math.max(dex.balls || 0, this.state.bag.pokeball);
        localStorage.setItem('critterdex:v1', JSON.stringify(dex));
      } catch {
        // ignore storage errors
      }
      window.dispatchEvent(new CustomEvent('town:set-follower', { detail: { followerId: spec.id } }));
      window.dispatchEvent(new CustomEvent('town:starter-chosen', { detail: starter }));
    }

    this.save();
    return starter;
  }

  public ensureLeadPokemon(): PartyPokemon {
    if (this.state.party.length > 0) return this.state.party[0];
    const fallback = STARTER_CHOICES[0];
    const maxHp = calcMaxHp(5);
    return {
      uid: 'temp_lucario',
      speciesId: fallback.id,
      name: fallback.name,
      icon: fallback.icon,
      type: fallback.type,
      level: 5,
      xp: 0,
      maxXp: calcMaxXp(5),
      hp: maxHp,
      maxHp,
      friendship: 70,
      moves: [...fallback.moves],
      color: fallback.color,
    };
  }

  public addCaughtToParty(params: {
    speciesId: string;
    name: string;
    type: string;
    level: number;
    isShiny?: boolean;
    color?: string;
    icon?: string;
    moves?: string[];
    friendship?: number;
  }): boolean {
    const maxHp = calcMaxHp(params.level);
    const typeEmoji: Record<string, string> = {
      Grass: '🌿',
      Fire: '🔥',
      Water: '💧',
      Electric: '⚡',
      Psychic: '🔮',
      Fairy: '🧚',
      Dragon: '🐉',
      Steel: '🛡️',
      Bug: '🪲',
      Ghost: '👻',
      Dark: '🌑',
      Rock: '🪨',
      Fighting: '🥊',
      Normal: '⭐',
    };
    const member: PartyPokemon = {
      uid: `pk_${params.speciesId}_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      speciesId: params.speciesId,
      name: params.name,
      icon: params.icon || typeEmoji[params.type] || '🐾',
      type: params.type,
      level: params.level,
      xp: 0,
      maxXp: calcMaxXp(params.level),
      hp: maxHp,
      maxHp,
      friendship: typeof params.friendship === 'number' ? Math.min(255, params.friendship) : 50,
      isShiny: Boolean(params.isShiny),
      moves: params.moves ? [...params.moves] : getMovesForType(params.type),
      color: params.color || '#38bdf8',
      contestStats: { cool: 10, beauty: 10, cute: 10, smart: 10, tough: 10 },
      ribbons: [],
    };
    if (this.state.party.length < 6) {
      this.state.party.push(member);
      this.save();
      return true;
    }
    if (this.state.pcBox.length < 60) {
      this.state.pcBox.push(member);
      this.save();
    }
    return false;
  }

  public depositToBox(partyIndex: number): boolean {
    if (this.state.party.length <= 1) return false;
    if (partyIndex < 0 || partyIndex >= this.state.party.length) return false;
    if (this.state.pcBox.length >= 60) return false;
    const [removed] = this.state.party.splice(partyIndex, 1);
    this.state.pcBox.push(removed);
    this.save();
    return true;
  }

  public withdrawFromBox(boxIndex: number): boolean {
    if (this.state.party.length >= 6) return false;
    if (boxIndex < 0 || boxIndex >= this.state.pcBox.length) return false;
    const [picked] = this.state.pcBox.splice(boxIndex, 1);
    this.state.party.push(picked);
    this.save();
    return true;
  }

  public releaseFromBox(boxIndex: number): boolean {
    if (boxIndex < 0 || boxIndex >= this.state.pcBox.length) return false;
    this.state.pcBox.splice(boxIndex, 1);
    this.save();
    return true;
  }

  public swapPartyOrder(idxA: number, idxB: number): boolean {
    if (
      idxA < 0 ||
      idxB < 0 ||
      idxA >= this.state.party.length ||
      idxB >= this.state.party.length ||
      idxA === idxB
    ) {
      return false;
    }
    const tmp = this.state.party[idxA];
    this.state.party[idxA] = this.state.party[idxB];
    this.state.party[idxB] = tmp;
    this.save();
    return true;
  }

  public swapPartyWithBox(partyIndex: number, boxIndex: number): boolean {
    if (partyIndex < 0 || partyIndex >= this.state.party.length) return false;
    if (boxIndex < 0 || boxIndex >= this.state.pcBox.length) return false;
    const fromParty = this.state.party[partyIndex];
    const fromBox = this.state.pcBox[boxIndex];
    this.state.party[partyIndex] = fromBox;
    this.state.pcBox[boxIndex] = fromParty;
    this.save();
    return true;
  }

  public reorderPartyMoves(partyIndex: number, slotA: number, slotB: number): boolean {
    const p = this.state.party[partyIndex];
    if (!p || slotA < 0 || slotB < 0 || slotA >= p.moves.length || slotB >= p.moves.length || slotA === slotB) {
      return false;
    }
    const nextMoves = [...p.moves];
    const tmp = nextMoves[slotA];
    nextMoves[slotA] = nextMoves[slotB];
    nextMoves[slotB] = tmp;
    p.moves = nextMoves;
    this.save();
    return true;
  }

  public recordCenterHeal(): { count: number; ribbonAwarded: boolean } {
    this.state.centerHealsCount = (this.state.centerHealsCount || 0) + 1;
    let ribbonAwarded = false;
    if (this.state.centerHealsCount >= 5 && this.state.party[0]) {
      const lead = this.state.party[0];
      if (!lead.ribbons) lead.ribbons = [];
      if (!lead.ribbons.includes('Poké Center Care Ribbon')) {
        lead.ribbons.push('Poké Center Care Ribbon');
        ribbonAwarded = true;
      }
    }
    this.save();
    return { count: this.state.centerHealsCount, ribbonAwarded };
  }

  public warmEggs(stepReduction = 30): number {
    if (this.state.eggs.length === 0) return 0;
    let warmed = 0;
    for (const egg of this.state.eggs) {
      if (egg.stepsLeft > 1) {
        egg.stepsLeft = Math.max(1, egg.stepsLeft - Math.max(1, Math.round(stepReduction)));
        warmed += 1;
      }
    }
    if (warmed > 0) this.save();
    return warmed;
  }

  public boostAllPartyFriendship(delta = 10): number {
    if (this.state.party.length === 0) return 0;
    const mult = this.state.keyItems.includes('soothe_bell') ? 2 : 1;
    for (const p of this.state.party) {
      p.friendship = Math.min(255, p.friendship + delta * mult);
    }
    this.save();
    return this.state.party.length;
  }

  public teachMoveToParty(partyIndex: number, slotIndex: number, moveId: string): boolean {
    const p = this.state.party[partyIndex];
    if (!p || slotIndex < 0 || slotIndex > 3) return false;
    if (p.moves.includes(moveId)) return false;
    const nextMoves = [...p.moves];
    if (slotIndex < nextMoves.length) {
      nextMoves[slotIndex] = moveId;
    } else if (nextMoves.length < 4) {
      nextMoves.push(moveId);
    } else {
      return false;
    }
    p.moves = nextMoves.slice(0, 4);
    this.save();
    return true;
  }

  public unlockTm(moveId: string) {
    if (!this.state.ownedTms.includes(moveId)) {
      this.state.ownedTms.push(moveId);
      this.save();
    }
  }

  public hasTm(moveId: string): boolean {
    return this.state.ownedTms.includes(moveId);
  }

  public revivePartyMember(partyIndex: number): boolean {
    const p = this.state.party[partyIndex];
    if (!p || p.hp > 0) return false;
    p.hp = Math.max(1, Math.round(p.maxHp * 0.5));
    this.save();
    return true;
  }

  public hasRoomForPokemon(): boolean {
    return this.state.party.length < 6 || this.state.pcBox.length < 60;
  }

  public recordFossilRevived(isShiny: boolean) {
    this.state.fossilsRevived = (this.state.fossilsRevived || 0) + 1;
    if (isShiny) {
      this.state.shinyFossilsFound = (this.state.shinyFossilsFound || 0) + 1;
    }
    this.save();
  }

  public claimLabQuest(
    questId: string,
    money = 0,
    bagGrants: Array<{ key: string; qty: number }> = [],
    keyItem?: string
  ): boolean {
    if (this.state.claimedLabQuests.includes(questId)) return false;
    this.state.claimedLabQuests.push(questId);
    if (money > 0) this.state.pokedollars += money;
    for (const g of bagGrants) {
      const k = g.key as BagItemKey;
      if (k in this.state.bag) {
        this.state.bag[k] = (this.state.bag[k] || 0) + g.qty;
      }
    }
    if (keyItem && !this.state.keyItems.includes(keyItem)) {
      this.state.keyItems.push(keyItem);
    }
    this.save();
    return true;
  }

  public evolvePartyMember(
    partyIndex: number,
    evolvedName: string,
    evolvedType: string,
    evolvedIcon: string,
    bonusHp: number,
    newMoveId?: string,
    options?: { evolvedSpeciesId?: string; evolvedColor?: string; isIntermediate?: boolean }
  ): boolean {
    const p = this.state.party[partyIndex];
    if (!p || p.evolved) return false;
    p.name = evolvedName;
    p.type = evolvedType;
    p.icon = evolvedIcon;
    if (options?.evolvedSpeciesId) p.speciesId = options.evolvedSpeciesId;
    if (options?.evolvedColor) p.color = options.evolvedColor;
    p.evolved = !options?.isIntermediate;
    const prevEvoHp = typeof p.evolvedBonusHp === 'number' ? p.evolvedBonusHp : 0;
    const nextEvoHp = Math.min(48, prevEvoHp + Math.max(0, Math.round(bonusHp)));
    p.evolvedBonusHp = nextEvoHp;
    p.maxHp = calcPokemonMaxHp(p);
    p.hp = p.maxHp;
    p.friendship = Math.min(255, p.friendship + 25);
    if (newMoveId && !p.moves.includes(newMoveId)) {
      if (p.moves.length < 4) {
        p.moves = [...p.moves, newMoveId];
      } else {
        p.moves = [newMoveId, ...p.moves.slice(0, 3)];
      }
    }
    this.state.evolutionsDone = (this.state.evolutionsDone || 0) + 1;
    this.save();
    return true;
  }

  public sellBagItem(key: BagItemKey, sellPrice: number): boolean {
    if ((this.state.bag[key] || 0) <= 0) return false;
    this.state.bag[key] -= 1;
    if (key === 'pokeball') {
      this.state.balls = this.state.bag.pokeball;
      this.syncPokeballToDex(this.state.bag.pokeball);
    }
    this.state.pokedollars += Math.max(1, Math.round(sellPrice));
    this.save();
    return true;
  }

  public sellBagItemsBulk(
    entries: Array<{ key: BagItemKey; qty: number; unitPrice: number }>
  ): { totalEarned: number; totalSold: number } {
    let totalEarned = 0;
    let totalSold = 0;
    let touchedPokeball = false;
    for (const entry of entries) {
      const owned = this.state.bag[entry.key] || 0;
      const count = Math.max(0, Math.min(owned, Math.floor(entry.qty)));
      if (count <= 0) continue;
      this.state.bag[entry.key] = owned - count;
      if (entry.key === 'pokeball') touchedPokeball = true;
      totalEarned += count * Math.max(1, Math.round(entry.unitPrice));
      totalSold += count;
    }
    if (totalSold > 0) {
      if (touchedPokeball) {
        this.state.balls = this.state.bag.pokeball;
        this.syncPokeballToDex(this.state.bag.pokeball);
      }
      this.state.pokedollars += totalEarned;
      this.save();
    }
    return { totalEarned, totalSold };
  }

  public claimDexMilestone(
    threshold: number,
    money = 0,
    bagGrants: Array<{ key: string; qty: number }> = [],
    keyItem?: string
  ): boolean {
    if (this.state.claimedDexMilestones.includes(threshold)) return false;
    this.state.claimedDexMilestones.push(threshold);
    if (money > 0) this.state.pokedollars += money;
    for (const g of bagGrants) {
      const k = g.key as BagItemKey;
      if (k in this.state.bag) {
        this.state.bag[k] = (this.state.bag[k] || 0) + g.qty;
      }
    }
    if (keyItem && !this.state.keyItems.includes(keyItem)) {
      this.state.keyItems.push(keyItem);
    }
    this.save();
    return true;
  }

  public setTrainerOutfit(style: string) {
    this.state.trainerOutfit = style;
    this.save();
  }

  public claimMomGift(): { ok: boolean; rewardText: string } {
    const now = Date.now();
    const cooldownMs = 1000 * 60 * 5;
    if (now - this.state.momGiftClaimedAt < cooldownMs) {
      return { ok: false, rewardText: 'Mom just packed your supplies! Go explore town for a bit first, dear.' };
    }
    this.state.momGiftClaimedAt = now;
    this.state.bag.oran_berry += 2;
    this.state.bag.potion += 1;
    this.state.pokedollars += 150;
    this.save();
    return { ok: true, rewardText: 'Mom gave you 2× Oran Berries, 1× Potion, and ₽150 allowance!' };
  }

  public addCoins(amount: number) {
    this.state.coins = Math.max(0, this.state.coins + Math.round(amount));
    this.save();
  }

  public spendCoins(amount: number): boolean {
    const cost = Math.max(0, Math.round(amount));
    if (this.state.coins < cost) return false;
    this.state.coins -= cost;
    this.save();
    return true;
  }

  public addBp(amount: number) {
    this.state.bp = Math.max(0, this.state.bp + Math.round(amount));
    this.save();
  }

  public spendBp(amount: number): boolean {
    const cost = Math.max(0, Math.round(amount));
    if (this.state.bp < cost) return false;
    this.state.bp -= cost;
    this.save();
    return true;
  }

  public addEvBonus(partyIndex: number, stat: 'hp' | 'atk' | 'crit', delta: number): boolean {
    const p = this.state.party[partyIndex];
    if (!p) return false;
    if (!p.evBonus) p.evBonus = { hp: 0, atk: 0, crit: 0 };
    const cap = stat === 'hp' ? 60 : stat === 'atk' ? 30 : 25;
    if (p.evBonus[stat] >= cap) return false;
    const gain = Math.min(delta, cap - p.evBonus[stat]);
    p.evBonus[stat] += gain;
    if (stat === 'hp') {
      p.maxHp = calcPokemonMaxHp(p);
      p.hp = Math.min(p.maxHp, p.hp + gain);
    }
    const mult = this.state.keyItems.includes('soothe_bell') ? 2 : 1;
    p.friendship = Math.min(255, p.friendship + 5 * mult);
    this.state.dojoDrillsCount = (this.state.dojoDrillsCount || 0) + 1;
    this.save();
    return true;
  }

  public resetPartyEvs(partyIndex: number): boolean {
    const p = this.state.party[partyIndex];
    if (!p || !p.evBonus) return false;
    if (p.evBonus.hp === 0 && p.evBonus.atk === 0 && p.evBonus.crit === 0) return false;
    p.evBonus = { hp: 0, atk: 0, crit: 0 };
    p.maxHp = calcPokemonMaxHp(p);
    p.hp = Math.min(p.hp, p.maxHp);
    this.save();
    return true;
  }

  public recordCascadeGymWin(): number {
    this.state.cascadeGymWins = (this.state.cascadeGymWins || 0) + 1;
    this.save();
    return this.state.cascadeGymWins;
  }

  public levelUpWithCandy(partyIndex: number): { ok: boolean; name: string; newLevel: number } {
    const p = this.state.party[partyIndex];
    if (!p || p.level >= 99) return { ok: false, name: p?.name || 'Partner', newLevel: p?.level || 5 };
    p.level += 1;
    p.maxXp = calcMaxXp(p.level);
    const oldMax = p.maxHp;
    p.maxHp = calcPokemonMaxHp(p);
    p.hp = Math.min(p.maxHp, p.hp + Math.max(6, p.maxHp - oldMax));
    const mult = this.state.keyItems.includes('soothe_bell') ? 2 : 1;
    p.friendship = Math.min(255, p.friendship + 8 * mult);
    this.save();
    return { ok: true, name: p.nickname || p.name, newLevel: p.level };
  }

  public markTowerFloorCleared(floor: number) {
    if (floor > this.state.towerFloorCleared) {
      this.state.towerFloorCleared = floor;
      this.save();
    }
  }

  public recordTowerWin(): number {
    this.state.towerWinsCount = (this.state.towerWinsCount || 0) + 1;
    this.save();
    return this.state.towerWinsCount;
  }

  public recordRadioDraw(): number {
    this.state.radioDrawsClaimed = (this.state.radioDrawsClaimed || 0) + 1;
    this.save();
    return this.state.radioDrawsClaimed;
  }

  public recordArenaStreak(streak: number) {
    if (streak > this.state.arenaStreakBest) {
      this.state.arenaStreakBest = streak;
      this.save();
    }
  }

  public recordArenaWin(opts?: { leagueClear?: boolean; raidBossId?: string }): {
    wins: number;
    leagueClears: number;
    raidBosses: string[];
  } {
    this.state.arenaWinsTotal = (this.state.arenaWinsTotal || 0) + 1;
    if (opts?.leagueClear) {
      this.state.arenaLeagueClears = (this.state.arenaLeagueClears || 0) + 1;
    }
    if (opts?.raidBossId && !this.state.defeatedRaidBosses.includes(opts.raidBossId)) {
      this.state.defeatedRaidBosses.push(opts.raidBossId);
    }
    this.save();
    return {
      wins: this.state.arenaWinsTotal,
      leagueClears: this.state.arenaLeagueClears,
      raidBosses: [...this.state.defeatedRaidBosses],
    };
  }

  public markMayaTradeDone() {
    this.state.mayaTradeDone = true;
    this.save();
  }

  public getEggShinyChance(): number {
    const base = this.state.keyItems.includes('shiny_charm') ? 0.35 : 0.22;
    const boost = (this.state.activeBuffs.shinyBoostUntil || 0) > Date.now() ? 0.1 : 0;
    return Math.min(0.65, base + boost);
  }

  public tickEggSteps(): Array<{ name: string; icon: string; isShiny: boolean; intoParty: boolean }> {
    if (this.state.eggs.length === 0) return [];
    const hatched: Array<{ name: string; icon: string; isShiny: boolean; intoParty: boolean }> = [];
    const remaining: PokemonEgg[] = [];
    const shinyChance = this.getEggShinyChance();
    for (const egg of this.state.eggs) {
      egg.stepsLeft = Math.max(0, egg.stepsLeft - 1);
      if (egg.stepsLeft === 0) {
        const isShiny = Math.random() < shinyChance;
        const intoParty = this.addCaughtToParty({
          speciesId: egg.speciesId,
          name: egg.name,
          type: egg.type,
          level: 5,
          isShiny,
          color: egg.color,
          icon: egg.icon,
        });
        hatched.push({ name: egg.name, icon: egg.icon, isShiny, intoParty });
      } else {
        remaining.push(egg);
      }
    }
    this.state.eggs = remaining;
    if (hatched.length > 0) {
      this.save();
    } else if (this.state.eggs.some((e) => e.stepsLeft % 5 === 0)) {
      this.save();
    }
    return hatched;
  }

  public setBuff(patch: Partial<ActiveBuffs>) {
    this.state.activeBuffs = { ...this.state.activeBuffs, ...patch };
    this.save();
  }

  public extendBuff(
    key: 'xpBoostUntil' | 'shinyBoostUntil' | 'speedBoostUntil',
    durationMs: number,
    maxDurationMs = 30 * 60 * 1000
  ): number {
    const now = Date.now();
    const cur = this.state.activeBuffs[key] || 0;
    const base = cur > now ? cur : now;
    const next = Math.min(now + maxDurationMs, base + Math.max(0, durationMs));
    this.state.activeBuffs = { ...this.state.activeBuffs, [key]: next };
    this.save();
    return next;
  }

  public recordCafeOrder(addStamp = true): { orders: number; stamps: number } {
    this.state.cafeOrdersCount = (this.state.cafeOrdersCount || 0) + 1;
    if (addStamp) {
      this.state.cafeLoyaltyStamps = (this.state.cafeLoyaltyStamps || 0) + 1;
    }
    this.save();
    return { orders: this.state.cafeOrdersCount, stamps: this.state.cafeLoyaltyStamps };
  }

  public redeemCafeVoucher(): boolean {
    if ((this.state.cafeLoyaltyStamps || 0) < 5) return false;
    this.state.cafeLoyaltyStamps -= 5;
    this.state.cafeOrdersCount = (this.state.cafeOrdersCount || 0) + 1;
    this.save();
    return true;
  }

  public recordCafeBrew(): number {
    this.state.cafeBrewsCrafted = (this.state.cafeBrewsCrafted || 0) + 1;
    this.save();
    return this.state.cafeBrewsCrafted;
  }

  public addEgg(egg: PokemonEgg): boolean {
    if (this.state.eggs.length >= 3) return false;
    this.state.eggs.push({
      ...egg,
      stepsTotal: egg.stepsTotal ?? egg.stepsLeft,
    });
    this.save();
    return true;
  }

  public removeEgg(eggId: string): boolean {
    const idx = this.state.eggs.findIndex((e) => e.id === eggId);
    if (idx === -1) return false;
    this.state.eggs.splice(idx, 1);
    this.save();
    return true;
  }

  public hatchEggById(
    eggId: string
  ): { name: string; speciesId: string; icon: string; isShiny: boolean; intoParty: boolean } | null {
    const idx = this.state.eggs.findIndex((e) => e.id === eggId);
    if (idx === -1) return null;
    const egg = this.state.eggs[idx];
    if (egg.stepsLeft > 1) return null;
    this.state.eggs.splice(idx, 1);
    const isShiny = Math.random() < this.getEggShinyChance();
    const intoParty = this.addCaughtToParty({
      speciesId: egg.speciesId,
      name: egg.name,
      type: egg.type,
      level: 5,
      isShiny,
      color: egg.color,
      icon: egg.icon,
    });
    this.save();
    return { name: egg.name, speciesId: egg.speciesId, icon: egg.icon, isShiny, intoParty };
  }

  public renamePokemon(partyIndex: number, nickname: string) {
    const p = this.state.party[partyIndex];
    if (!p) return;
    p.nickname = nickname.trim().slice(0, 14) || undefined;
    this.save();
  }

  public boostContestStat(
    partyIndex: number,
    stat: 'cool' | 'beauty' | 'cute' | 'smart' | 'tough',
    delta: number,
    addFriendship = true
  ) {
    const p = this.state.party[partyIndex];
    if (!p) return;
    if (!p.contestStats) p.contestStats = { cool: 10, beauty: 10, cute: 10, smart: 10, tough: 10 };
    p.contestStats[stat] = Math.min(100, (p.contestStats[stat] || 10) + delta);
    if (addFriendship) {
      const mult = this.state.keyItems.includes('soothe_bell') ? 2 : 1;
      p.friendship = Math.min(255, p.friendship + 10 * mult);
    }
    this.save();
  }

  public boostAllContestStats(partyIndex: number, delta: number, addFriendship = true) {
    const p = this.state.party[partyIndex];
    if (!p) return;
    if (!p.contestStats) p.contestStats = { cool: 10, beauty: 10, cute: 10, smart: 10, tough: 10 };
    for (const k of ['cool', 'beauty', 'cute', 'smart', 'tough'] as const) {
      p.contestStats[k] = Math.min(100, (p.contestStats[k] || 10) + delta);
    }
    if (addFriendship) {
      const mult = this.state.keyItems.includes('soothe_bell') ? 2 : 1;
      p.friendship = Math.min(255, p.friendship + 10 * mult);
    }
    this.save();
  }

  public addRibbon(partyIndex: number, ribbonName: string) {
    const p = this.state.party[partyIndex];
    if (!p) return;
    if (!p.ribbons) p.ribbons = [];
    if (!p.ribbons.includes(ribbonName)) {
      p.ribbons.push(ribbonName);
      this.save();
    }
  }

  public setLeadPartyMember(index: number) {
    if (index <= 0 || index >= this.state.party.length) return;
    const [picked] = this.state.party.splice(index, 1);
    this.state.party.unshift(picked);
    this.save();
  }

  public healAllParty() {
    for (const p of this.state.party) {
      p.hp = p.maxHp;
    }
    this.save();
  }

  public healPartyMember(index: number, amount: number): boolean {
    const p = this.state.party[index];
    if (!p || p.hp >= p.maxHp) return false;
    p.hp = Math.min(p.maxHp, p.hp + amount);
    this.save();
    return true;
  }

  public damagePartyMember(index: number, dmg: number): number {
    const p = this.state.party[index];
    if (!p) return 0;
    p.hp = Math.max(0, p.hp - Math.max(0, Math.round(dmg)));
    this.save();
    return p.hp;
  }

  public awardXpToLead(xpGain: number): { leveledUp: boolean; newLevel: number; name: string } {
    if (this.state.party.length === 0) {
      return { leveledUp: false, newLevel: 5, name: 'Partner' };
    }
    const hasXpBuff = Boolean(this.state.activeBuffs.xpBoostUntil && this.state.activeBuffs.xpBoostUntil > Date.now());
    const finalXp = Math.max(1, Math.round(xpGain * (hasXpBuff ? 1.35 : 1)));
    const friendGain = this.state.keyItems.includes('soothe_bell') ? 10 : 5;

    const lead = this.state.party[0];
    lead.xp += finalXp;
    lead.friendship = Math.min(255, lead.friendship + friendGain);
    let leveledUp = false;
    while (lead.xp >= lead.maxXp && lead.level < 99) {
      lead.xp -= lead.maxXp;
      lead.level += 1;
      lead.maxXp = calcMaxXp(lead.level);
      const oldMax = lead.maxHp;
      lead.maxHp = calcPokemonMaxHp(lead);
      lead.hp = Math.min(lead.maxHp, lead.hp + Math.max(4, lead.maxHp - oldMax + 4));
      leveledUp = true;
    }

    // Exp. Share gives 50% XP to all benched party Pokémon
    if (this.state.keyItems.includes('exp_share')) {
      const shareXp = Math.max(1, Math.round(finalXp * 0.5));
      for (let i = 1; i < this.state.party.length; i++) {
        const sub = this.state.party[i];
        sub.xp += shareXp;
        while (sub.xp >= sub.maxXp && sub.level < 99) {
          sub.xp -= sub.maxXp;
          sub.level += 1;
          sub.maxXp = calcMaxXp(sub.level);
          const oldM = sub.maxHp;
          sub.maxHp = calcPokemonMaxHp(sub);
          sub.hp = Math.min(sub.maxHp, sub.hp + Math.max(4, sub.maxHp - oldM + 4));
        }
      }
    }

    this.save();
    return { leveledUp, newLevel: lead.level, name: lead.name };
  }

  public boostLeadFriendship(delta = 8): number {
    if (this.state.party.length === 0) return 0;
    const mult = this.state.keyItems.includes('soothe_bell') ? 2 : 1;
    this.state.party[0].friendship = Math.min(255, this.state.party[0].friendship + delta * mult);
    this.save();
    return this.state.party[0].friendship;
  }

  public addMoney(amount: number): number {
    const mult = this.state.keyItems.includes('amulet_coin') ? 1.5 : 1;
    this.state.pokedollars = Math.max(0, this.state.pokedollars + Math.round(amount * mult));
    this.save();
    return this.state.pokedollars;
  }

  public spendMoney(amount: number): boolean {
    const cost = Math.max(0, Math.round(amount));
    if (this.state.pokedollars < cost) return false;
    this.state.pokedollars -= cost;
    this.save();
    return true;
  }

  public getMartDiscountPct(): number {
    const b = this.state.badges.length;
    if (b >= 8) return 20;
    if (b >= 6) return 15;
    if (b >= 4) return 10;
    if (b >= 2) return 5;
    return 0;
  }

  public recordMartSpend(amount: number) {
    const add = Math.max(0, Math.round(amount));
    if (add <= 0) return;
    this.state.martSpentTotal = (this.state.martSpentTotal || 0) + add;
    this.save();
  }

  public getMartAvailableGifts(): number {
    const earned = Math.floor((this.state.martSpentTotal || 0) / 5000);
    return Math.max(0, earned - (this.state.martGiftsClaimed || 0));
  }

  public claimMartStampGift(): boolean {
    if (this.getMartAvailableGifts() <= 0) return false;
    this.state.martGiftsClaimed = (this.state.martGiftsClaimed || 0) + 1;
    this.state.bag.ultraball = (this.state.bag.ultraball || 0) + 2;
    this.state.bag.premierball = (this.state.bag.premierball || 0) + 1;
    this.state.bag.heart_scale = (this.state.bag.heart_scale || 0) + 1;
    this.state.bag.lemonade = (this.state.bag.lemonade || 0) + 1;
    this.save();
    return true;
  }

  public boostPartyFriendship(index: number, delta = 6): number {
    const p = this.state.party[index];
    if (!p) return 0;
    const mult = this.state.keyItems.includes('soothe_bell') ? 2 : 1;
    p.friendship = Math.min(255, p.friendship + delta * mult);
    this.save();
    return p.friendship;
  }

  public addBagItem(key: BagItemKey, qty = 1): number {
    this.state.bag[key] = Math.max(0, (this.state.bag[key] || 0) + qty);
    if (key === 'pokeball') {
      this.state.balls = this.state.bag.pokeball;
      this.syncPokeballToDex(this.state.bag.pokeball);
    }
    this.save();
    return this.state.bag[key];
  }

  public useBagItem(key: BagItemKey): boolean {
    if ((this.state.bag[key] || 0) <= 0) return false;
    this.state.bag[key] -= 1;
    if (key === 'pokeball') {
      this.state.balls = this.state.bag.pokeball;
      this.syncPokeballToDex(this.state.bag.pokeball);
    } else if (key === 'repel') {
      this.state.repelSteps = 60;
    }
    this.save();
    return true;
  }

  public addKeyItem(key: string) {
    if (!this.state.keyItems.includes(key)) {
      this.state.keyItems.push(key);
      this.save();
    }
  }

  public hasKeyItem(key: string): boolean {
    return this.state.keyItems.includes(key);
  }

  public tickRepelStep(): boolean {
    if (this.state.repelSteps <= 0) return false;
    this.state.repelSteps -= 1;
    if (this.state.repelSteps === 0) {
      this.save();
      return true; // Repel just wore off
    }
    return false;
  }

  public polishBadge(id: GymBadgeId, delta = 18): number {
    const next = Math.min(100, (this.state.badgeShine[id] || 0) + delta);
    this.state.badgeShine[id] = next;
    this.save();
    return next;
  }

  public markTrainerDefeated(trainerId: string) {
    if (!this.state.defeatedTrainers.includes(trainerId)) {
      this.state.defeatedTrainers.push(trainerId);
      this.save();
    }
  }

  public isTrainerDefeated(trainerId: string): boolean {
    return this.state.defeatedTrainers.includes(trainerId);
  }

  public setAutoClock(enabled: boolean) {
    this.state.autoClock = enabled;
    this.save();
  }

  public recordHallOfFame(): HallOfFameEntry {
    const entry: HallOfFameEntry = {
      at: Date.now(),
      trainerName: this.state.trainerName || 'TRAINER',
      badgesCount: this.state.badges.length,
      party: (this.state.party.length > 0 ? this.state.party : [this.ensureLeadPokemon()]).map((p) => ({
        name: p.name,
        icon: p.icon,
        level: p.level,
        type: p.type,
        isShiny: p.isShiny,
      })),
    };
    this.state.hallOfFame.unshift(entry);
    this.state.hallOfFame = this.state.hallOfFame.slice(0, 5);
    this.save();
    return entry;
  }

  private syncPokeballToDex(exactBalls: number) {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem('critterdex:v1');
      const dex = raw ? JSON.parse(raw) : { seen: {}, caught: {}, steps: 0, balls: exactBalls, quiz: [] };
      dex.balls = Math.max(0, exactBalls);
      dex.met = true;
      localStorage.setItem('critterdex:v1', JSON.stringify(dex));
    } catch {
      // ignore storage errors
    }
  }

  public catchCritter(id: string): boolean {
    if (this.state.bag.pokeball <= 0) return false;
    this.state.bag.pokeball--;
    this.state.balls = this.state.bag.pokeball;
    if (!this.state.caught.includes(id)) {
      this.state.caught.push(id);
    }
    this.addStamp('critter');
    this.save();
    return true;
  }

  public refillBalls(count = 5) {
    this.state.bag.pokeball = Math.max(this.state.bag.pokeball, count);
    this.state.balls = this.state.bag.pokeball;
    this.syncPokeballToDex(this.state.bag.pokeball);
    this.save();
  }

  public syncFromDex(balls: number, caughtIds: string[], trainerName?: string) {
    this.state.bag.pokeball = Math.max(0, balls);
    this.state.balls = this.state.bag.pokeball;
    this.state.caught = Array.from(new Set([...this.state.caught, ...caughtIds]));
    if (trainerName && trainerName !== 'TRAINER') {
      this.state.trainerName = trainerName.slice(0, 12).toUpperCase();
    }
    this.save();
  }

  public addBalls(amount: number): number {
    this.state.bag.pokeball = Math.max(0, this.state.bag.pokeball + amount);
    this.state.balls = this.state.bag.pokeball;
    this.syncPokeballToDex(this.state.bag.pokeball);
    this.save();
    return this.state.balls;
  }

  public setTrainerName(name: string) {
    this.state.trainerName = (name || 'TRAINER').slice(0, 12).toUpperCase();
    this.save();
  }

  public isCaught(id: string): boolean {
    return this.state.caught.includes(id);
  }

  public addStamp(id: 'dev' | 'twin' | 'battle' | 'critter' | 'arcade'): boolean {
    const stampToBadge: Partial<Record<string, GymBadgeId>> = {
      dev: 'cascade',
      twin: 'empathy',
      battle: 'tactical',
      arcade: 'heuristic',
    };
    const mappedBadge = stampToBadge[id];
    if (mappedBadge) {
      this.unlockBadge(mappedBadge);
    }

    if (!this.state.stamps.includes(id)) {
      this.state.stamps.push(id);
      this.save();
      const mission = STAMP_MISSIONS.find((m) => m.id === id);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('town:stamp-unlocked', {
            detail: {
              id,
              mission,
              totalStamps: this.state.stamps.length,
            },
          })
        );
      }
      return true;
    }
    return false;
  }

  public hasStamp(id: string): boolean {
    return this.state.stamps.includes(id);
  }

  public getStamps(): string[] {
    return [...this.state.stamps];
  }

  public unlockBadge(id: GymBadgeId): boolean {
    if (!this.state.badges.includes(id)) {
      this.state.badges.push(id);
      this.state.badgeShine[id] = this.state.badgeShine[id] || 40;
      this.save();
      const badge = GYM_BADGES.find((b) => b.id === id);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('town:badge-unlocked', {
            detail: {
              id,
              badge,
              totalBadges: this.state.badges.length,
            },
          })
        );
      }
      return true;
    }
    return false;
  }

  public hasBadge(id: GymBadgeId): boolean {
    return this.state.badges.includes(id);
  }

  public getBadges(): GymBadgeId[] {
    return [...this.state.badges];
  }

  public reset() {
    this.state = {
      balls: 8,
      caught: [],
      trainerName: 'TRAINER',
      stamps: [],
      badges: [],
      hasChosenStarter: false,
      starterId: null,
      party: [],
      pcBox: [],
      pokedollars: 650,
      coins: 120,
      bp: 0,
      bag: defaultBag(8),
      ownedTms: [],
      keyItems: defaultKeyItems(),
      badgeShine: {},
      defeatedTrainers: [],
      claimedDexMilestones: [],
      eggs: [],
      activeBuffs: {},
      trainerOutfit: 'classic',
      momGiftClaimedAt: 0,
      towerFloorCleared: 0,
      arenaStreakBest: 0,
      mayaTradeDone: false,
      repelSteps: 0,
      autoClock: true,
      hallOfFame: [],
      martSpentTotal: 0,
      martGiftsClaimed: 0,
      centerHealsCount: 0,
      fossilsRevived: 0,
      evolutionsDone: 0,
      shinyFossilsFound: 0,
      claimedLabQuests: [],
      towerWinsCount: 0,
      radioDrawsClaimed: 0,
      dojoDrillsCount: 0,
      cascadeGymWins: 0,
      cafeOrdersCount: 0,
      cafeLoyaltyStamps: 0,
      cafeBrewsCrafted: 0,
      arenaWinsTotal: 0,
      arenaLeagueClears: 0,
      defeatedRaidBosses: [],
    };
    if (typeof window !== 'undefined') {
      setStoredActiveFollower(null);
      const keysToRemove = [
        STORAGE_KEY,
        STORAGE_KEYS.WELCOMED,
        'critterdex:v1',
        'critters_inventory',
        'arena:elo',
        'arena:solved',
        'arena:wins',
        'garden:blends',
        'garden:harvested',
        'garden:plots:v1',
        'contest:points',
        'contest:won-categories',
        'town:found_pokeballs_v1',
        'pokecafe_alcremie_treat',
        'pokecafe_vip_rest',
        'gamecorner_stats_v1',
        'gamecorner_spare_coins_v1',
        'gamecorner_vflip_level_v1',
        'gamecorner_daily_coins_v1',
        'daycare_stats_v1',
        'daycare_eevee_pet_at',
        'daycare_warm_at',
        'daycare_daily_groom_v1',
        'home_studio_stats_v1',
        'home_coffee_at',
        'zulfan_desk_snake_hi',
        'zulfan_fridge_snack_at',
        'zulfan_1f_beatdrop_hi',
        'zulfan_1f_scooter_at',
        STORAGE_KEYS.DIGI_COMPANION,
      ];
      for (const k of keysToRemove) {
        try {
          localStorage.removeItem(k);
        } catch {
          // ignore storage errors
        }
      }
    }
    this.notify();
  }
}

export const gameStore = new GameStore();
