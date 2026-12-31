import type { SkyPlumeKey } from '../skyInteriorShared';
import type { RouteTrainer } from '../../game/pokemonRpgData';
import { gameStore, type RpgBag } from '../../game/store';
import { getDigimonById } from '../digimonCatalog';
import {
  requestDigimonSprites,
  selectDigimonOverworldFrame,
} from '../digiSpriteLoader';

export type BagItemKey = keyof RpgBag;

export const SKY_SANCTUM_RPG_KEY = 'skySanctumRpgV1';
const BLESSING_COOLDOWN_MS = 60_000;

export interface SkySanctumRpgState {
  defeatedGuardians: Partial<Record<SkyPlumeKey, number>>;
  victoryCounts: Partial<Record<SkyPlumeKey, number>>;
  lastBlessings: Partial<Record<SkyPlumeKey, number>>;
  brewsServed: number;
  relaysForged: number;
}

export interface SkyGuardianBossSpec {
  plumeKey: SkyPlumeKey;
  trainerId: string;
  speciesId: string;
  name: string;
  title: string;
  level: number;
  hp: number;
  type: 'Normal' | 'Dragon' | 'Psychic';
  color: string;
  arenaTheme: 'colosseum' | 'meadow' | 'volcanic' | 'cosmic';
  moves: string[];
  rewardMoney: number;
  rewardXp: number;
  rewardBond: number;
  itemGift: { key: BagItemKey; qty: number; label: string };
  introLine: string;
  defeatLine: string;
  blessingTitle: string;
  blessingBuff: 'speedBoostUntil' | 'xpBoostUntil' | 'shinyBoostUntil';
  blessingBuffLabel: string;
  blessingGift: { key: BagItemKey; qty: number; label: string };
}

export const SKY_GUARDIAN_BOSSES: Record<SkyPlumeKey, SkyGuardianBossSpec> = {
  sovereignty: {
    plumeKey: 'sovereignty',
    trainerId: 'sky_guardian_sovereignty',
    speciesId: 'rayquaza',
    name: 'Rayquaza',
    title: 'Sky Citadel Sovereign',
    level: 60,
    hp: 280,
    type: 'Dragon',
    color: '#22c55e',
    arenaTheme: 'colosseum',
    moves: ['dragon_ascent', 'dragon_pulse', 'hyper_beam', 'calm_mind'],
    rewardMoney: 3500,
    rewardXp: 750,
    rewardBond: 18,
    itemGift: { key: 'hyper_potion', qty: 2, label: '2x Hyper Potion' },
    introLine:
      'Step forward, Skyborne Champion. Show the High Throne whether your spirit can weather the stratosphere!',
    defeatLine:
      'Magnificent resolve. The Crown of Avalon recognizes your command over gale and thunder.',
    blessingTitle: 'Sovereign Crown Oath',
    blessingBuff: 'xpBoostUntil',
    blessingBuffLabel: '+5m Sky XP Surge',
    blessingGift: { key: 'moomoo_milk', qty: 1, label: '1x Moomoo Milk' },
  },
  gale: {
    plumeKey: 'gale',
    trainerId: 'sky_guardian_gale',
    speciesId: 'latios',
    name: 'Latios',
    title: 'Jetstream Interceptor',
    level: 55,
    hp: 245,
    type: 'Dragon',
    color: '#38bdf8',
    arenaTheme: 'meadow',
    moves: ['luster_purge', 'dragon_pulse', 'aeroblast', 'psychic'],
    rewardMoney: 2600,
    rewardXp: 580,
    rewardBond: 15,
    itemGift: { key: 'hyper_potion', qty: 2, label: '2x Hyper Potion' },
    introLine:
      'Catch my slipstream if you can! Let us test your reflexes against the Upper Cloud jetstream.',
    defeatLine:
      'Sharp instincts and clean timing—you glide effortlessly alongside Avalon’s western winds.',
    blessingTitle: 'Zephyr Tailwind Blessing',
    blessingBuff: 'speedBoostUntil',
    blessingBuffLabel: '+5m Tailwind Speed',
    blessingGift: { key: 'oran_berry', qty: 2, label: '2x Oran Berry' },
  },
  thrust: {
    plumeKey: 'thrust',
    trainerId: 'sky_guardian_thrust',
    speciesId: 'reshiram',
    name: 'Reshiram',
    title: 'Truthfire Forge Keeper',
    level: 56,
    hp: 255,
    type: 'Dragon',
    color: '#f97316',
    arenaTheme: 'volcanic',
    moves: ['blue_flare', 'dragon_pulse', 'flamethrower', 'hyper_beam'],
    rewardMoney: 2800,
    rewardXp: 610,
    rewardBond: 16,
    itemGift: { key: 'ultraball', qty: 3, label: '3x Ultra Ball' },
    introLine:
      'My azure flame tempers every airship hull in the drydock. Step onto the test deck and face Truthfire!',
    defeatLine:
      'True steel yields to no gale. May Avalon’s turbines carry your party beyond the highest clouds.',
    blessingTitle: 'Aether Forge Temper',
    blessingBuff: 'xpBoostUntil',
    blessingBuffLabel: '+5m Forge XP Aura',
    blessingGift: { key: 'blue_shard', qty: 1, label: '1x Blue Shard' },
  },
  hearth: {
    plumeKey: 'hearth',
    trainerId: 'sky_guardian_hearth',
    speciesId: 'latias',
    name: 'Latias',
    title: 'Hearth Guard of Cloudhaven',
    level: 52,
    hp: 230,
    type: 'Psychic',
    color: '#f59e0b',
    arenaTheme: 'meadow',
    moves: ['mist_ball', 'moonblast', 'dragon_pulse', 'calm_mind'],
    rewardMoney: 2400,
    rewardXp: 540,
    rewardBond: 18,
    itemGift: { key: 'sitrus_berry', qty: 3, label: '3x Sitrus Berry' },
    introLine:
      'Before tonight’s hearth-tea cools, how about a joyful friendly spar above Cloudhaven valley?',
    defeatLine:
      'What warm harmony between you and your partner! Come back to the Oak Hearth whenever you need rest.',
    blessingTitle: 'Oak Hearth Respite',
    blessingBuff: 'speedBoostUntil',
    blessingBuffLabel: '+5m Warmth Swiftness',
    blessingGift: { key: 'sitrus_berry', qty: 1, label: '1x Sitrus Berry' },
  },
  starlight: {
    plumeKey: 'starlight',
    trainerId: 'sky_guardian_starlight',
    speciesId: 'deoxys',
    name: 'Deoxys',
    title: 'Astral Prism Sentinel',
    level: 58,
    hp: 260,
    type: 'Psychic',
    color: '#c084fc',
    arenaTheme: 'cosmic',
    moves: ['psystrike', 'psychic', 'hyper_beam', 'ice_beam'],
    rewardMoney: 3000,
    rewardXp: 660,
    rewardBond: 16,
    itemGift: { key: 'star_piece', qty: 1, label: '1x Star Piece' },
    introLine:
      'Starlight bends across four amethyst lenses. Endure the gravity of the astral prism!',
    defeatLine:
      'Your party held steady under starlight refraction. The northern dome salutes your mastery.',
    blessingTitle: 'Constellation Starlight',
    blessingBuff: 'shinyBoostUntil',
    blessingBuffLabel: '+5m Shiny Starlight',
    blessingGift: { key: 'yellow_shard', qty: 1, label: '1x Yellow Shard' },
  },
  radiance: {
    plumeKey: 'radiance',
    trainerId: 'sky_guardian_radiance',
    speciesId: 'arceus',
    name: 'Arceus',
    title: 'Radiant Alpha Sovereign',
    level: 62,
    hp: 290,
    type: 'Normal',
    color: '#60a5fa',
    arenaTheme: 'cosmic',
    moves: ['judgment', 'hyper_beam', 'calm_mind', 'aura_sphere'],
    rewardMoney: 3600,
    rewardXp: 780,
    rewardBond: 20,
    itemGift: { key: 'full_restore', qty: 1, label: '1x Full Restore' },
    introLine:
      'Stand beneath the Sapphire Rose Window. Let Judgment weigh the light within your team!',
    defeatLine:
      'Your devotion shines clearer than sapphire glass. May the Alpha blessing walk beside your party.',
    blessingTitle: 'Sapphire Sanctuary Grace',
    blessingBuff: 'shinyBoostUntil',
    blessingBuffLabel: '+5m Radiance Aura',
    blessingGift: { key: 'heart_scale', qty: 1, label: '1x Heart Scale' },
  },
};

function defaultState(): SkySanctumRpgState {
  return {
    defeatedGuardians: {},
    victoryCounts: {},
    lastBlessings: {},
    brewsServed: 0,
    relaysForged: 0,
  };
}

export function getSkySanctumRpgState(): SkySanctumRpgState {
  try {
    const raw = localStorage.getItem(SKY_SANCTUM_RPG_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<SkySanctumRpgState>;
    return {
      defeatedGuardians: parsed.defeatedGuardians || {},
      victoryCounts: parsed.victoryCounts || {},
      lastBlessings: parsed.lastBlessings || {},
      brewsServed: Number(parsed.brewsServed || 0),
      relaysForged: Number(parsed.relaysForged || 0),
    };
  } catch {
    return defaultState();
  }
}

function saveState(st: SkySanctumRpgState): void {
  try {
    localStorage.setItem(SKY_SANCTUM_RPG_KEY, JSON.stringify(st));
  } catch {}
  window.dispatchEvent(new CustomEvent('sky:rpg:changed', { detail: st }));
}

export function isSkyGuardianDefeated(plumeKey: SkyPlumeKey): boolean {
  return Boolean(getSkySanctumRpgState().defeatedGuardians[plumeKey]);
}

export function countDefeatedSkyGuardians(): number {
  const st = getSkySanctumRpgState();
  return Object.values(st.defeatedGuardians).filter((ts) => typeof ts === 'number' && ts > 0).length;
}

export function markSkyGuardianDefeated(plumeKey: SkyPlumeKey): {
  firstClear: boolean;
  wins: number;
  totalCleared: number;
} {
  const st = getSkySanctumRpgState();
  const firstClear = !st.defeatedGuardians[plumeKey];
  if (firstClear) {
    st.defeatedGuardians[plumeKey] = Date.now();
  }
  const wins = (st.victoryCounts[plumeKey] || 0) + 1;
  st.victoryCounts[plumeKey] = wins;
  saveState(st);
  return { firstClear, wins, totalCleared: countDefeatedSkyGuardians() };
}

export function getSkyBlessingCooldownSec(plumeKey: SkyPlumeKey): number {
  const ts = getSkySanctumRpgState().lastBlessings[plumeKey] || 0;
  const rem = ts + BLESSING_COOLDOWN_MS - Date.now();
  return rem > 0 ? Math.ceil(rem / 1000) : 0;
}

export function claimSkySanctumBlessing(plumeKey: SkyPlumeKey): {
  ok: boolean;
  waitSec?: number;
  blessingTitle?: string;
  rewardLabel?: string;
} {
  const wait = getSkyBlessingCooldownSec(plumeKey);
  if (wait > 0) return { ok: false, waitSec: wait };

  const spec = SKY_GUARDIAN_BOSSES[plumeKey];
  gameStore.healAllParty();
  gameStore.extendBuff(spec.blessingBuff, 5 * 60 * 1000);
  gameStore.addBagItem(spec.blessingGift.key, spec.blessingGift.qty);

  const st = getSkySanctumRpgState();
  st.lastBlessings[plumeKey] = Date.now();
  saveState(st);

  return {
    ok: true,
    blessingTitle: spec.blessingTitle,
    rewardLabel: `100% Party HP + ${spec.blessingBuffLabel} + ${spec.blessingGift.label}`,
  };
}

export function brewInnSkyTea(cost = 120): {
  ok: boolean;
  reason?: 'funds';
  brewsServed?: number;
} {
  if (!gameStore.spendMoney(cost)) return { ok: false, reason: 'funds' };
  gameStore.healAllParty();
  gameStore.addBagItem('sitrus_berry', 1);
  gameStore.boostLeadFriendship(6);
  const st = getSkySanctumRpgState();
  st.brewsServed += 1;
  saveState(st);
  return { ok: true, brewsServed: st.brewsServed };
}

export function forgeWorkshopSupply(recipe: 'ultraball' | 'full_restore'): {
  ok: boolean;
  reason?: 'funds';
  label?: string;
  relaysForged?: number;
} {
  const cost = recipe === 'ultraball' ? 240 : 320;
  if (!gameStore.spendMoney(cost)) return { ok: false, reason: 'funds' };
  if (recipe === 'ultraball') {
    gameStore.addBagItem('ultraball', 2);
  } else {
    gameStore.addBagItem('full_restore', 1);
  }
  const st = getSkySanctumRpgState();
  st.relaysForged += 1;
  saveState(st);
  return {
    ok: true,
    label: recipe === 'ultraball' ? '2x Ultra Ball' : '1x Full Restore',
    relaysForged: st.relaysForged,
  };
}

export function buildSkyGuardianTrainer(plumeKey: SkyPlumeKey): RouteTrainer {
  const b = SKY_GUARDIAN_BOSSES[plumeKey];
  return {
    id: b.trainerId,
    name: b.name,
    title: b.title,
    x: 15,
    y: 5,
    facing: 'down',
    sightRange: 0,
    shirtColor: b.color,
    hairColor: '#fef08a',
    capColor: '#1e3a8a',
    npcSpriteId: 'champ_steve',
    introLine: b.introLine,
    defeatLine: b.defeatLine,
    rewardMoney: b.rewardMoney,
    rewardXp: b.rewardXp,
    rewardBond: b.rewardBond,
    bonusHeartScale: true,
    arenaTheme: b.arenaTheme,
    allowRetreat: true,
    skipDefeatedMark: true,
    retreatLine: `${b.name} steps back serenely: "Return when your party wishes to test the skies again."`,
    defeatHealLine: `${b.name} envelops your fallen team in radiant clouds, restoring every party member cleanly.`,
    vaultRewardTag: b.itemGift.label,
    team: [
      {
        name: b.name,
        type: b.type,
        level: b.level,
        hp: b.hp,
        critterId: b.speciesId,
        color: b.color,
        moves: b.moves,
      },
    ],
  };
}

export interface SkyDuelLaunchOpts {
  plumeKey: SkyPlumeKey;
  waveText?: string;
  onVictory?: (info: { firstClear: boolean; wins: number; giftLabel: string }) => void;
  onDefeat?: () => void;
  onRetreat?: () => void;
}

export function launchSkyGuardianDuel(opts: SkyDuelLaunchOpts): boolean {
  const st = gameStore.getState();
  if (!st.party || st.party.length === 0) return false;

  const boss = SKY_GUARDIAN_BOSSES[opts.plumeKey];
  const trainer = buildSkyGuardianTrainer(opts.plumeKey);

  const onEnded = (ev: Event) => {
    const detail = (ev as CustomEvent<{ trainerId?: string; outcome?: string }>).detail;
    if (!detail || detail.trainerId !== trainer.id) return;
    window.removeEventListener('town:trainer-battle-ended', onEnded);

    if (detail.outcome === 'victory') {
      const res = markSkyGuardianDefeated(opts.plumeKey);
      if (res.firstClear) {
        gameStore.addBagItem(boss.itemGift.key, boss.itemGift.qty);
      } else {
        gameStore.addBagItem('sitrus_berry', 1);
      }
      window.dispatchEvent(
        new CustomEvent('town:sky-fx', {
          detail: {
            text: opts.waveText || `${boss.name.toUpperCase()} HONORED!`,
            color: boss.color,
          },
        })
      );
      opts.onVictory?.({
        firstClear: res.firstClear,
        wins: res.wins,
        giftLabel: res.firstClear ? boss.itemGift.label : '1x Sitrus Berry + Battle Bounty',
      });
    } else if (detail.outcome === 'defeat') {
      gameStore.healAllParty();
      opts.onDefeat?.();
    } else {
      opts.onRetreat?.();
    }
  };

  window.addEventListener('town:trainer-battle-ended', onEnded);
  window.dispatchEvent(new CustomEvent('town:trainer-battle', { detail: { trainer } }));
  return true;
}

export function hydrateSkyDigimonPortraits(
  canvasAttr = 'data-sky-digi',
  fallbackClass = '.sky-digi-fallback'
): void {
  document.querySelectorAll<HTMLCanvasElement>(`[${canvasAttr}]`).forEach((canvas) => {
    const id = canvas.getAttribute(canvasAttr);
    if (!id) return;
    const entry = getDigimonById(id);
    if (!entry) return;

    const drawFrame = () => {
      const sprites = requestDigimonSprites(id, drawFrame, 'overworld', 'high');
      if (!sprites) return;
      const { frame, flipX } = selectDigimonOverworldFrame(entry, sprites, 'S', 0, false, false);
      if (!frame) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;
      const maxDim = Math.max(frame.width, frame.height);
      const targetSize = Math.max(24, Math.min(canvas.width, canvas.height) - 8);
      const scale = targetSize / Math.max(1, maxDim);
      const drawW = Math.max(12, Math.round(frame.width * scale));
      const drawH = Math.max(12, Math.round(frame.height * scale));
      const dx = Math.round((canvas.width - drawW) / 2);
      const dy = Math.round((canvas.height - drawH) / 2);
      ctx.save();
      if (flipX) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(frame.canvas, canvas.width - dx - drawW, dy, drawW, drawH);
      } else {
        ctx.drawImage(frame.canvas, dx, dy, drawW, drawH);
      }
      ctx.restore();
      const fallback = canvas.parentElement?.querySelector<HTMLElement>(fallbackClass);
      if (fallback) fallback.style.display = 'none';
    };

    drawFrame();
  });
}
