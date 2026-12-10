import { gameStore, type BagItemKey } from '../store';
import type { RouteTrainer } from '../pokemonRpgData';
import { getTodayDateKey } from './coralCoastSystems';

export const SURF_KAHUNA_TRAINER_ID = 'quest-surf-kahuna-kai';

export interface MantineCourseSpec {
  id: 'calm_reef' | 'sunset_tube' | 'kanto_swell';
  name: string;
  desc: string;
  speedMult: number;
  rewardMult: number;
}

export const MANTINE_COURSES: readonly MantineCourseSpec[] = [
  {
    id: 'calm_reef',
    name: 'CALM REEF',
    desc: 'Calm turquoise rollers · Steady wave lips to land Spin Flips & build combos.',
    speedMult: 1.0,
    rewardMult: 1.0,
  },
  {
    id: 'sunset_tube',
    name: 'SUNSET TUBE',
    desc: 'Faster sunset swells · Tighter launch windows for ×1.4 score & BP!',
    speedMult: 1.28,
    rewardMult: 1.4,
  },
  {
    id: 'kanto_swell',
    name: 'KANTO SWELL ★',
    desc: 'Pro big-wave challenge · High speed curls & top ×1.8 BP payout!',
    speedMult: 1.55,
    rewardMult: 1.8,
  },
] as const;

export interface SurfShopItem {
  id: string;
  bagKey: BagItemKey;
  name: string;
  iconKey: string;
  baseCost: number;
  desc: string;
}

export const SURF_SHACK_SHOP: readonly SurfShopItem[] = [
  {
    id: 'surf_netball',
    bagKey: 'netball',
    name: 'Net Ball',
    iconKey: 'netball',
    baseCost: 200,
    desc: 'Effective catch rate against coastal Water & Bug Pokémon.',
  },
  {
    id: 'surf_quickball',
    bagKey: 'quickball',
    name: 'Quick Ball',
    iconKey: 'quickball',
    baseCost: 240,
    desc: 'High Turn-1 catch bonus when Surfing onto sudden ocean ripples.',
  },
  {
    id: 'surf_fresh_water',
    bagKey: 'fresh_water',
    name: 'Fresh Water',
    iconKey: 'fresh_water',
    baseCost: 120,
    desc: 'Crisp mountain mineral bottle restoring 50 HP.',
  },
  {
    id: 'surf_soda_pop',
    bagKey: 'soda_pop',
    name: 'Soda Pop',
    iconKey: 'soda_pop',
    baseCost: 180,
    desc: 'Fizzy beach soda restoring 60 HP.',
  },
  {
    id: 'surf_lemonade',
    bagKey: 'lemonade',
    name: 'Lemonade',
    iconKey: 'lemonade',
    baseCost: 220,
    desc: 'Sweet island lemonade restoring 80 HP.',
  },
  {
    id: 'surf_moomoo_milk',
    bagKey: 'moomoo_milk',
    name: 'Moomoo Milk',
    iconKey: 'moomoo_milk',
    baseCost: 300,
    desc: 'Rich ranch bottle restoring 100 HP after marathon surf runs.',
  },
  {
    id: 'surf_water_stone',
    bagKey: 'water_stone',
    name: 'Water Stone',
    iconKey: 'water_stone',
    baseCost: 950,
    desc: 'Radiant cobalt evolution stone for coastal Water partners.',
  },
] as const;

export interface ShellBellRecipe {
  id: string;
  name: string;
  desc: string;
  inputs: ReadonlyArray<{ bagKey: BagItemKey; name: string; iconKey: string; qty: number }>;
  outputs: ReadonlyArray<{ bagKey: BagItemKey; name: string; iconKey: string; qty: number }>;
}

export const SHELL_BELL_RECIPES: readonly ShellBellRecipe[] = [
  {
    id: 'craft_shell_bell',
    name: 'Shell Bell',
    desc: 'Classic Shoal Cave craft: fuse 4× Shoal Salt + 4× Shoal Shell into a healing Shell Bell!',
    inputs: [
      { bagKey: 'shoal_salt', name: 'Shoal Salt', iconKey: 'shoal_salt', qty: 4 },
      { bagKey: 'shoal_shell', name: 'Shoal Shell', iconKey: 'shoal_shell', qty: 4 },
    ],
    outputs: [{ bagKey: 'shell_bell', name: 'Shell Bell', iconKey: 'shell_bell', qty: 1 }],
  },
  {
    id: 'craft_tide_pack',
    name: 'Pearl + Net Ball',
    desc: 'Polish 2× Shoal Salt + 2× Shoal Shell into a Sea Pearl & coastal Net Ball.',
    inputs: [
      { bagKey: 'shoal_salt', name: 'Shoal Salt', iconKey: 'shoal_salt', qty: 2 },
      { bagKey: 'shoal_shell', name: 'Shoal Shell', iconKey: 'shoal_shell', qty: 2 },
    ],
    outputs: [
      { bagKey: 'pearl', name: 'Lustrous Pearl', iconKey: 'pearl', qty: 1 },
      { bagKey: 'netball', name: 'Net Ball', iconKey: 'netball', qty: 1 },
    ],
  },
] as const;

export interface SurfCoastWarp {
  id: string;
  name: string;
  coords: string;
  x: number;
  y: number;
}

export const SURF_COAST_WARPS: readonly SurfCoastWarp[] = [
  { id: 'cove', name: 'North Pearl Cove', coords: '(14, 10)', x: 14, y: 10 },
  { id: 'tiki', name: 'Tiki Smoothie & Court', coords: '(18, 23)', x: 18, y: 23 },
  { id: 'whirl_grotto', name: 'Whirlpool Grotto', coords: '(5, 8)', x: 5, y: 8 },
  { id: 'boathouse', name: "Briney's Wharf", coords: '(17, 44)', x: 17, y: 44 },
] as const;

export interface SurfShackState {
  mantineBestScore: number;
  mantineRunsTotal: number;
  volleyBestRally: number;
  volleyWinsTotal: number;
  surfTrialWins: number;
  samurottBond: number;
  samurottTreatDate: string;
  shellBellsCrafted: number;
  dailyRinseDate: string;
}

const STORAGE_KEY = 'zulfan_surf_shack_v1';

function defaultState(): SurfShackState {
  return {
    mantineBestScore: 0,
    mantineRunsTotal: 0,
    volleyBestRally: 0,
    volleyWinsTotal: 0,
    surfTrialWins: 0,
    samurottBond: 0,
    samurottTreatDate: '',
    shellBellsCrafted: 0,
    dailyRinseDate: '',
  };
}

export function loadSurfShackState(): SurfShackState {
  if (typeof window === 'undefined') return defaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const p = JSON.parse(raw) as Partial<SurfShackState>;
    return {
      mantineBestScore: typeof p.mantineBestScore === 'number' ? Math.max(0, p.mantineBestScore) : 0,
      mantineRunsTotal: typeof p.mantineRunsTotal === 'number' ? Math.max(0, p.mantineRunsTotal) : 0,
      volleyBestRally: typeof p.volleyBestRally === 'number' ? Math.max(0, p.volleyBestRally) : 0,
      volleyWinsTotal: typeof p.volleyWinsTotal === 'number' ? Math.max(0, p.volleyWinsTotal) : 0,
      surfTrialWins: typeof p.surfTrialWins === 'number' ? Math.max(0, p.surfTrialWins) : 0,
      samurottBond: typeof p.samurottBond === 'number' ? Math.max(0, Math.min(5, p.samurottBond)) : 0,
      samurottTreatDate: typeof p.samurottTreatDate === 'string' ? p.samurottTreatDate : '',
      shellBellsCrafted: typeof p.shellBellsCrafted === 'number' ? Math.max(0, p.shellBellsCrafted) : 0,
      dailyRinseDate: typeof p.dailyRinseDate === 'string' ? p.dailyRinseDate : '',
    };
  } catch {
    return defaultState();
  }
}

export function saveSurfShackState(st: SurfShackState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
  } catch {
    // ignore quota errors
  }
}

export function getSurfRank(st: SurfShackState): {
  title: string;
  discountPct: number;
  pts: number;
  nextPts: number;
  color: string;
} {
  const pts =
    st.mantineRunsTotal +
    st.volleyWinsTotal * 2 +
    st.surfTrialWins * 3 +
    st.shellBellsCrafted * 2 +
    (st.mantineBestScore >= 400 ? 3 : 0);

  if (pts >= 15) {
    return { title: 'BIG WAVE KAHUNA', discountPct: 15, pts, nextPts: 15, color: '#0284c7' };
  }
  if (pts >= 9) {
    return { title: 'TUBE MASTER', discountPct: 10, pts, nextPts: 15, color: '#0369a1' };
  }
  if (pts >= 4) {
    return { title: 'REEF RIDER', discountPct: 5, pts, nextPts: 9, color: '#0d9488' };
  }
  return { title: 'BEACH ROOKIE', discountPct: 0, pts, nextPts: 4, color: '#475569' };
}

export function computeSurfDiscountedCost(baseCost: number, discountPct: number): number {
  return Math.max(10, Math.round(baseCost * (1 - discountPct / 100)));
}

export function recordMantineSurfRun(
  courseId: string,
  score: number,
  maxCombo: number
): { bpEarned: number; moneyEarned: number; isNewBest: boolean; state: SurfShackState } {
  const st = loadSurfShackState();
  const isNewBest = score > st.mantineBestScore;
  if (isNewBest) st.mantineBestScore = score;
  st.mantineRunsTotal += 1;
  saveSurfShackState(st);

  const spec = MANTINE_COURSES.find((c) => c.id === courseId) || MANTINE_COURSES[0];
  const bpEarned = Math.min(14, Math.max(4, Math.round((4 + score / 130 + maxCombo) * spec.rewardMult)));
  const moneyEarned = Math.min(420, Math.max(120, Math.round((100 + score * 0.45) * spec.rewardMult)));
  gameStore.addBp(bpEarned);
  gameStore.addMoney(moneyEarned);
  return { bpEarned, moneyEarned, isNewBest, state: st };
}

export function recordVolleyMatch(
  hits: number,
  perfects: number,
  won: boolean
): { bpEarned: number; moneyEarned: number; state: SurfShackState } {
  const st = loadSurfShackState();
  if (hits > st.volleyBestRally) st.volleyBestRally = hits;
  if (won) st.volleyWinsTotal += 1;
  saveSurfShackState(st);

  const bpEarned = Math.min(10, Math.max(3, 3 + perfects + (won ? 3 : 0)));
  const moneyEarned = Math.min(300, Math.max(100, 90 + hits * 20 + (won ? 80 : 0)));
  gameStore.addBp(bpEarned);
  gameStore.addMoney(moneyEarned);
  gameStore.boostLeadFriendship(5);
  return { bpEarned, moneyEarned, state: st };
}

export function buySurfShackItem(itemId: string): { ok: boolean; message: string } {
  const item = SURF_SHACK_SHOP.find((i) => i.id === itemId);
  if (!item) return { ok: false, message: 'Unknown Surf Shop item.' };

  const st = loadSurfShackState();
  const rank = getSurfRank(st);
  const cost = computeSurfDiscountedCost(item.baseCost, rank.discountPct);
  if (!gameStore.spendMoney(cost)) {
    return {
      ok: false,
      message: `Need ₽${cost} for ${item.name}! Ride Mantine Surf or play Beach Volleyball to earn Pokédollars.`,
    };
  }
  gameStore.addBagItem(item.bagKey, 1);
  return {
    ok: true,
    message: `Purchased 1× ${item.name} for ₽${cost} (${rank.discountPct}% ${rank.title} discount)!`,
  };
}

export function craftSurfShackRecipe(recipeId: string): { ok: boolean; message: string; state: SurfShackState } {
  const rec = SHELL_BELL_RECIPES.find((r) => r.id === recipeId);
  const st = loadSurfShackState();
  if (!rec) return { ok: false, message: 'Unknown workbench recipe.', state: st };

  const bag = gameStore.getState().bag;
  for (const inp of rec.inputs) {
    if ((bag[inp.bagKey] || 0) < inp.qty) {
      return {
        ok: false,
        message: `Need ${inp.qty}× ${inp.name} (have ${bag[inp.bagKey] || 0}) — beachcomb or smash the coastal boulder!`,
        state: st,
      };
    }
  }
  for (const inp of rec.inputs) {
    for (let i = 0; i < inp.qty; i++) {
      gameStore.useBagItem(inp.bagKey);
    }
  }
  for (const out of rec.outputs) {
    gameStore.addBagItem(out.bagKey, out.qty);
  }
  st.shellBellsCrafted += 1;
  saveSurfShackState(st);

  return {
    ok: true,
    message: `WORKBENCH CRAFTED! ${rec.name} added to your Bag!`,
    state: st,
  };
}

export function buildSurfKahunaTrainer(leadLevel = 22): RouteTrainer {
  const lv = Math.max(18, Math.min(48, Math.round(leadLevel)));
  return {
    id: SURF_KAHUNA_TRAINER_ID,
    name: 'Surf Kahuna Kai',
    title: 'Alola Surf Association Captain',
    x: 5,
    y: 3,
    facing: 'down',
    sightRange: 0,
    shirtColor: '#0284c7',
    hairColor: '#0f172a',
    capColor: '#fde047',
    npcSpriteId: 'npc_char_25',
    introLine: '"Surfing the West Coast swell takes rhythm, nerve, and total trust in your partner! Ride our waves!"',
    defeatLine: '"Unbelievable carve! You handled every breaker like a true Big Wave Kahuna!"',
    rewardMoney: 520,
    rewardXp: 210,
    arenaTheme: 'water',
    skipDefeatedMark: true,
    allowRetreat: true,
    team: [
      {
        name: 'Mantine',
        critterId: 'mantine',
        type: 'Water',
        level: lv - 1,
        hp: 76 + lv * 5,
        color: '#1e3a8a',
        moves: ['surf', 'air_slash', 'ice_beam', 'quick_attack'],
      },
      {
        name: 'Staryu',
        critterId: 'staryu',
        type: 'Water',
        level: lv,
        hp: 70 + lv * 5,
        color: '#d97706',
        moves: ['surf', 'thunderbolt', 'ice_beam', 'calm_mind'],
      },
      {
        name: 'Samurott',
        critterId: 'samurott',
        type: 'Water',
        level: lv + 1,
        hp: 94 + lv * 6,
        color: '#0284c7',
        moves: ['razor_shell', 'hydro_pump', 'ice_beam', 'calm_mind'],
      },
    ],
  };
}

export function claimSurfTrialVictory(): { bp: number; money: number; state: SurfShackState } {
  const st = loadSurfShackState();
  st.surfTrialWins += 1;
  saveSurfShackState(st);
  gameStore.addBp(12);
  gameStore.addMoney(250);
  gameStore.addBagItem('shoal_shell', 2);
  return { bp: 12, money: 250, state: st };
}

export function tendShackSamurott(): {
  ok: boolean;
  bond: number;
  message: string;
  state: SurfShackState;
} {
  const st = loadSurfShackState();
  const today = getTodayDateKey();
  if (st.samurottTreatDate === today) {
    return {
      ok: false,
      bond: st.samurottBond,
      message: `Samurott already sparred with your lead today! Current Bond Lv.${st.samurottBond}/5.`,
      state: st,
    };
  }
  st.samurottTreatDate = today;
  st.samurottBond = Math.min(5, st.samurottBond + 1);
  saveSurfShackState(st);
  gameStore.boostLeadFriendship(8);
  gameStore.addBagItem('netball', 1);
  return {
    ok: true,
    bond: st.samurottBond,
    message: `Samurott polishes its seamitars beside your team! Lead Friendship +8, gifted 1× Net Ball (Bond ${st.samurottBond}/5)!`,
    state: st,
  };
}

export function useFreshRinseBasin(): { message: string; hatchedAny: boolean; state: SurfShackState } {
  gameStore.healAllParty();
  const st = loadSurfShackState();
  const today = getTodayDateKey();
  let extra = '';
  if (st.dailyRinseDate !== today) {
    st.dailyRinseDate = today;
    saveSurfShackState(st);
    gameStore.addBagItem('fresh_water', 1);
    extra = ' Also grabbed 1× complimentary Fresh Water bottle!';
  }
  return {
    message: `Cool fresh water rinses sea-salt off your team — 100% Party HP & Stamina restored!${extra}`,
    hatchedAny: false,
    state: st,
  };
}
