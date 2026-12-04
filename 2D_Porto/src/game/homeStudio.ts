import { gameStore, type GameState } from './store';
import { sfx, type BgmTheme } from './sfx';

export interface TrainerOutfitOption {
  id: string;
  name: string;
  tag: string;
  jacket: string;
  accent: string;
  bg: string;
  desc: string;
}

export const TRAINER_OUTFITS: TrainerOutfitOption[] = [
  {
    id: 'classic',
    name: 'Bandung Classic',
    tag: 'DEFAULT',
    jacket: '#2bb3a3',
    accent: '#dc2626',
    bg: '#1e3a8a',
    desc: 'Signature teal studio jacket & crimson trainer cap.',
  },
  {
    id: 'varsity',
    name: 'Crate & Closet Varsity',
    tag: 'STREETWEAR',
    jacket: '#7f1d1d',
    accent: '#f59e0b',
    bg: '#451a03',
    desc: 'Vintage burgundy wool varsity with gold-embroidered sleeves.',
  },
  {
    id: 'cyber',
    name: 'TensorRT Techwear',
    tag: 'EDGE AI',
    jacket: '#0f172a',
    accent: '#38bdf8',
    bg: '#082f49',
    desc: 'Matte obsidian shell jacket with cyan telemetry piping.',
  },
  {
    id: 'champion',
    name: 'Frontier Champion',
    tag: 'PRESTIGE',
    jacket: '#312e81',
    accent: '#eab308',
    bg: '#1e1b4b',
    desc: 'Indigo-and-gold league coat worn by Hall of Fame trainers.',
  },
  {
    id: 'lofi',
    name: 'Sunset Vinyl Hoodie',
    tag: 'COZY',
    jacket: '#ea580c',
    accent: '#fde68a',
    bg: '#7c2d12',
    desc: 'Warm heavyweight sunset hoodie for late-night vinyl digging.',
  },
];

export interface VinylCrateRecord {
  theme: BgmTheme;
  title: string;
  artist: string;
  bpm: string;
  sleeveBg: string;
  sleeveAccent: string;
}

export const VINYL_CRATE_RECORDS: VinylCrateRecord[] = [
  {
    theme: 'lofi',
    title: 'Midnight TensorRT Lo-Fi',
    artist: 'Zulfan · Crate Vol. 01',
    bpm: '78 BPM',
    sleeveBg: '#1e1b4b',
    sleeveAccent: '#f472b6',
  },
  {
    theme: 'sunset',
    title: 'Bandung Golden Hour',
    artist: 'Crate & Closet Sessions',
    bpm: '88 BPM',
    sleeveBg: '#7c2d12',
    sleeveAccent: '#fbbf24',
  },
  {
    theme: 'day',
    title: 'Pallet Morning Stroll',
    artist: 'Town Square Chiptune',
    bpm: '104 BPM',
    sleeveBg: '#14532d',
    sleeveAccent: '#4ade80',
  },
  {
    theme: 'cyber',
    title: 'Kafka Edge Synthwave',
    artist: 'Jetson Orin Live Mix',
    bpm: '128 BPM',
    sleeveBg: '#0c4a6e',
    sleeveAccent: '#38bdf8',
  },
  {
    theme: 'legends',
    title: 'Frontier Boss Anthem',
    artist: 'Battle Colosseum Brass',
    bpm: '124 BPM',
    sleeveBg: '#4c1d95',
    sleeveAccent: '#fde047',
  },
  {
    theme: 'night',
    title: '2AM Neovim Nocturne',
    artist: '2F Studio Tape',
    bpm: '72 BPM',
    sleeveBg: '#0f172a',
    sleeveAccent: '#818cf8',
  },
];

export interface HomeStudioStats {
  restsCount: number;
  giftsClaimed: number;
  outfitsChanged: number;
  crateSpins: number;
  tvWatches: number;
}

const HOME_STATS_KEY = 'home_studio_stats_v1';
const HOME_COFFEE_KEY = 'home_coffee_at';
const HOME_SCOOTER_KEY = 'zulfan_1f_scooter_at';
export const MOM_GIFT_COOLDOWN_MS = 5 * 60 * 1000;
export const HOME_COFFEE_COOLDOWN_MS = 90_000;
export const HOME_SCOOTER_COOLDOWN_MS = 90_000;

const DEFAULT_HOME_STATS: HomeStudioStats = {
  restsCount: 0,
  giftsClaimed: 0,
  outfitsChanged: 0,
  crateSpins: 0,
  tvWatches: 0,
};

function dispatchHomeFx(
  text: string,
  color: string,
  kind: 'heal' | 'gift' | 'outfit' | 'vinyl' | 'pc' | 'coffee' | 'floor',
  propId?: string
) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('town:home-fx', {
      detail: { text, color, kind, propId },
    })
  );
}

export function loadHomeStats(): HomeStudioStats {
  if (typeof window === 'undefined') return { ...DEFAULT_HOME_STATS };
  try {
    const raw = localStorage.getItem(HOME_STATS_KEY);
    if (!raw) return { ...DEFAULT_HOME_STATS };
    return { ...DEFAULT_HOME_STATS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_HOME_STATS };
  }
}

export function recordHomeStat(
  patch: Partial<HomeStudioStats> | ((prev: HomeStudioStats) => Partial<HomeStudioStats>)
): HomeStudioStats {
  const prev = loadHomeStats();
  const delta = typeof patch === 'function' ? patch(prev) : patch;
  const next: HomeStudioStats = { ...prev, ...delta };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(HOME_STATS_KEY, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  }
  return next;
}

export function getTrainerOutfitOption(outfitId: string): TrainerOutfitOption {
  return TRAINER_OUTFITS.find((o) => o.id === outfitId) || TRAINER_OUTFITS[0];
}

export function getMomGiftCooldownRemainingMs(s: GameState = gameStore.getState()): number {
  if (!s.momGiftClaimedAt) return 0;
  return Math.max(0, s.momGiftClaimedAt + MOM_GIFT_COOLDOWN_MS - Date.now());
}

export function getHomeCoffeeCooldownRemainingMs(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const last = Number(localStorage.getItem(HOME_COFFEE_KEY) || '0');
    if (!Number.isFinite(last) || last <= 0) return 0;
    return Math.max(0, last + HOME_COFFEE_COOLDOWN_MS - Date.now());
  } catch {
    return 0;
  }
}

export function getHomeScooterCooldownRemainingMs(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const last = Number(localStorage.getItem(HOME_SCOOTER_KEY) || '0');
    if (!Number.isFinite(last) || last <= 0) return 0;
    return Math.max(0, last + HOME_SCOOTER_COOLDOWN_MS - Date.now());
  } catch {
    return 0;
  }
}

export function revVintageScooter(): { ok: boolean; cooldownSec: number; message: string } {
  const remMs = getHomeScooterCooldownRemainingMs();
  if (remMs > 0) {
    const sec = Math.ceil(remMs / 1000);
    sfx.blip();
    return {
      ok: false,
      cooldownSec: sec,
      message: `Bandung Scooter engine is cooling down! Next Turbo Boost ready in ${sec}s.`,
    };
  }
  try {
    localStorage.setItem(HOME_SCOOTER_KEY, String(Date.now()));
  } catch {
    // ignore storage errors
  }
  gameStore.extendBuff('speedBoostUntil', 60_000);
  sfx.scooterRev();
  dispatchHomeFx('SCOOTER TURBO +60s! 🛵', '#fb923c', 'coffee', 'motorbike');
  return {
    ok: true,
    cooldownSec: 0,
    message: 'Vroom! Revved Zulfan\'s Vintage Bandung Scooter — +60s Turbo Speed Boost active across Town!',
  };
}

export function restInTrainerBed(): { ok: boolean; healedCount: number; message: string } {
  const s = gameStore.getState();
  recordHomeStat((p) => ({ restsCount: p.restsCount + 1 }));

  if (s.party.length === 0) {
    sfx.heal();
    dispatchHomeFx('COZY POWER NAP! 💤', '#38bdf8', 'heal', 'home2f-couch');
    return {
      ok: true,
      healedCount: 0,
      message: "You took a refreshing power nap in your 2F Studio! Adopt a Starter at Professor's Lab so your team can rest here too.",
    };
  }

  const damagedCount = s.party.filter((p) => p.hp < p.maxHp).length;
  gameStore.healAllParty();
  sfx.heal();
  dispatchHomeFx(
    damagedCount > 0 ? `PARTY RESTORED (${damagedCount}) ♥` : 'COZY REST · FULL HP!',
    '#4ade80',
    'heal',
    'home2f-couch'
  );

  if (damagedCount === 0) {
    return {
      ok: true,
      healedCount: 0,
      message: 'Your entire Pokémon Party is already at 100% HP and feeling well-rested!',
    };
  }
  return {
    ok: true,
    healedCount: damagedCount,
    message: `Restful sleep! Restored 100% HP for ${damagedCount} Pokémon in your Active Party!`,
  };
}

export function claimMomCarePackage(): { ok: boolean; cooldownSec: number; message: string } {
  const remMs = getMomGiftCooldownRemainingMs();
  if (remMs > 0) {
    const sec = Math.ceil(remMs / 1000);
    sfx.blip();
    return {
      ok: false,
      cooldownSec: sec,
      message: `Mom just packed your supplies! Next care package ready in ${Math.floor(sec / 60)}m ${sec % 60}s.`,
    };
  }

  const res = gameStore.claimMomGift();
  if (!res.ok) {
    sfx.blip();
    return { ok: false, cooldownSec: Math.ceil(getMomGiftCooldownRemainingMs() / 1000), message: res.rewardText };
  }

  gameStore.addStamp('critter');
  recordHomeStat((p) => ({ giftsClaimed: p.giftsClaimed + 1 }));
  sfx.catchSuccess();
  dispatchHomeFx('MOM CARE PACKAGE! +₽150', '#f472b6', 'gift', 'counter');
  return { ok: true, cooldownSec: 0, message: res.rewardText };
}

export function equipTrainerOutfit(outfitId: string): { ok: boolean; outfit: TrainerOutfitOption; message: string } {
  const found = TRAINER_OUTFITS.find((o) => o.id === outfitId);
  if (!found) {
    sfx.bump();
    return { ok: false, outfit: getTrainerOutfitOption(gameStore.getState().trainerOutfit), message: 'Unknown outfit style.' };
  }

  gameStore.setTrainerOutfit(found.id);
  recordHomeStat((p) => ({ outfitsChanged: p.outfitsChanged + 1 }));
  sfx.confirm();
  dispatchHomeFx(`EQUIPPED ${found.name.toUpperCase()}!`, found.accent, 'outfit', 'shop-closet');
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('home:sync-visual', { detail: { outfitId: found.id } }));
  }
  return {
    ok: true,
    outfit: found,
    message: `Tried on "${found.name}" in front of the gold mirror! ${found.desc}`,
  };
}

export function spinVinylRecord(theme: BgmTheme): { ok: boolean; record: VinylCrateRecord; message: string } {
  const rec = VINYL_CRATE_RECORDS.find((r) => r.theme === theme) || VINYL_CRATE_RECORDS[0];
  sfx.discSpin();
  sfx.playTrack(rec.theme);
  recordHomeStat((p) => ({ crateSpins: p.crateSpins + 1 }));
  dispatchHomeFx(`♪ ${rec.title.toUpperCase()}`, rec.sleeveAccent, 'vinyl', 'shop-jukebox');
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('home:sync-visual', { detail: { bgmPlaying: true } }));
  }
  return {
    ok: true,
    record: rec,
    message: `Dropped the needle on "${rec.title}" (${rec.bpm}) — spinning live on the Crate & Closet Jukebox!`,
  };
}

export function sipWorkstationCoffee(): { ok: boolean; cooldownSec: number; message: string } {
  const remMs = getHomeCoffeeCooldownRemainingMs();
  if (remMs > 0) {
    const sec = Math.ceil(remMs / 1000);
    sfx.blip();
    return {
      ok: false,
      cooldownSec: sec,
      message: `Fresh cold brew is steeping! Ready for another sip in ${sec}s.`,
    };
  }

  try {
    localStorage.setItem(HOME_COFFEE_KEY, String(Date.now()));
  } catch {
    // ignore storage errors
  }

  gameStore.extendBuff('speedBoostUntil', 45_000);
  const s = gameStore.getState();
  let healedText = '';
  if (s.party.length > 0 && s.party[0].hp < s.party[0].maxHp) {
    gameStore.healPartyMember(0, 25);
    healedText = ` +25 HP to ${s.party[0].nickname || s.party[0].name} &`;
  }

  sfx.heal();
  dispatchHomeFx('ICED COFFEE +45s SPEED!', '#f59e0b', 'coffee', 'home2f-coffee');
  return {
    ok: true,
    cooldownSec: 0,
    message: `Sipped Zulfan's 2F Iced Coffee!${healedText} +45s Walk Speed boost active for exploring Town!`,
  };
}

let tvChannelCursor = 0;

export function getRetroTvBroadcast(s: GameState = gameStore.getState()): {
  channel: number;
  title: string;
  body: string;
} {
  tvChannelCursor = (tvChannelCursor % 4) + 1;
  recordHomeStat((p) => ({ tvWatches: p.tvWatches + 1 }));
  const ch = tvChannelCursor;

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('home:sync-visual', { detail: { tvChannel: ch } }));
  }

  if (ch === 1) {
    return {
      channel: 1,
      title: 'CH 1 · ZULFAN TOWN NEWS',
      body: `Trainer Progress Report: ${s.badges.length}/8 Gym Badges earned, ${s.party.length} Active Party & ${s.pcBox.length} Pokémon in Bill's PC Box, ₽${s.pokedollars} wallet!`,
    };
  }
  if (ch === 2) {
    const eggTxt =
      s.eggs.length > 0
        ? `${s.eggs.length} Mystery Egg(s) incubating (closest: ${Math.min(...s.eggs.map((e) => e.stepsLeft))} steps left)!`
        : 'No Eggs currently incubating — visit Maya\'s Day Care Cottage (/neighbour) to adopt free Mystery Eggs!';
    return {
      channel: 2,
      title: 'CH 2 · DAY CARE & NURSERY BULLETIN',
      body: eggTxt,
    };
  }
  if (ch === 3) {
    return {
      channel: 3,
      title: 'CH 3 · EDGE AI RESEARCH SHOWCASE',
      body: 'Live Demo Replay: YOLOv11 + TensorRT UAV detection hitting 1.8 ms/frame on Jetson Orin Nano, paired with Kafka + Redis real-time telemetry!',
    };
  }
  const hofTxt =
    s.hallOfFame.length > 0
      ? `Hall of Fame Champion (${s.hallOfFame.length}× inducted)! Check your Trophy Shelf or challenge Frontier Boss Raids at /arena.`
      : 'Tip: Earn Badges across Dojo (/dev), Arcade (/arcade), Arena (/arena), and Lab (/lab) to unlock Champion status!';
  return {
    channel: 4,
    title: 'CH 4 · BATTLE FRONTIER BROADCAST',
    body: hofTxt,
  };
}
