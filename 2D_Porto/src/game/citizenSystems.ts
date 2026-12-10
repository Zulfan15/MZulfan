/**
 * Rich Overworld Citizen System for Zulfan's Town (`TOWN_CITIZENS`).
 * Transforms static 1-line NPCs into living characters with:
 *  - Time-of-day (Day / Sunset / Night) & Weather (Stars / Rain / Petals) reactive dialogue
 *  - Context-aware reactions to your active Follower / Lead Pokémon & earned Badges
 *  - Side-Quests, 1×/Day Gifts & Services, In-Game Pokémon Trades, & Re-challengeable Sparring Duels
 *  - Animated PMD Partner sprites beside select citizens + Overhead Status Badges (❗ / 🎁 / 🔄)
 */

import type { BagItemKey, GameState, PartyPokemon } from './store';
import type { RouteTrainer, TownCitizen } from './pokemonRpgData';
import type { PokeType } from './pokemonTypeChart';
import {
  getCoralCoastRangerProgress,
  getCoralCoastTideState,
  setCoralTideOverride,
} from './coralCoast/coralCoastBeachcombing';

export type CitizenAtmosphere = 'day' | 'sunset' | 'night';
export type CitizenWeather = 'petals' | 'rain' | 'stars';

export interface CitizenBubbleAction {
  label: string;
  tag?: 'QUEST' | 'DUEL' | 'GIFT' | 'TRADE' | 'DEX' | 'SKY' | 'GO' | 'HEAL';
  onClick?: () => void;
  href?: string;
}

export interface CitizenCompanionSpec {
  speciesId: string;
  scale: number;
  offsetX: number;
  offsetY: number;
  label: string;
}

export interface CitizenOverheadStatus {
  kind: 'quest' | 'gift' | 'trade' | null;
  symbol: string;
  color: string;
  bgColor: string;
}

export interface CitizenContextSnapshot {
  atmosphere: CitizenAtmosphere;
  weather: CitizenWeather;
  activeFollowerId: string | null;
  activeFollowerName: string | null;
  state: GameState;
  dateKey?: string;
}

export interface CitizenHostActions {
  claimQuest: (
    questId: string,
    opts?: {
      money?: number;
      bp?: number;
      xpToLead?: number;
      friendshipBoost?: number;
      bagGrants?: Array<{ key: BagItemKey; qty: number }>;
    }
  ) => boolean;
  claimDaily: (
    dailyId: string,
    opts?: {
      money?: number;
      healPartyAmt?: number;
      healFull?: boolean;
      friendshipBoost?: number;
      bagGrants?: Array<{ key: BagItemKey; qty: number }>;
    }
  ) => boolean;
  completeTrade: (
    tradeId: string,
    matcher: { wantTypes?: string[]; wantSpeciesIds?: string[] },
    partnerSpec: {
      speciesId: string;
      name: string;
      type: string;
      secondaryType?: string;
      level: number;
      color: string;
      icon: string;
      moves?: string[];
      friendship?: number;
    }
  ) => {
    ok: boolean;
    tradedName?: string;
    intoParty?: boolean;
    reason?: 'already_done' | 'need_more_pokemon' | 'no_match';
  };
  showBubble: (speaker: string, text: string, actions?: CitizenBubbleAction[]) => void;
  startTrainerBattle: (trainer: RouteTrainer) => void;
  openBattleBook: (detail: {
    tab?: 'chart' | 'immunities' | 'mechanics' | 'party' | 'moves';
    atkType?: string;
    defType1?: string;
    defType2?: string;
  }) => void;
  openModal: (target: 'map' | 'dex') => void;
  navigate: (route: string) => void;
  walkToObject: (id: string) => void;
  setAtmosphere: (atmo: CitizenAtmosphere) => void;
  setWeather: (weather: CitizenWeather) => void;
  grantKeyItem?: (key: string) => void;
  triggerSparkle: (x: number, y: number, speciesId?: string) => void;
  playSfx: (kind: 'select' | 'heal' | 'confirm' | 'bump' | 'encounter') => void;
}

/** Animated PMD partners anchored beside signature Town Citizens. */
export const CITIZEN_COMPANIONS: Record<string, CitizenCompanionSpec> = {
  citizen_nox: {
    speciesId: 'gardevoir',
    scale: 0.65,
    offsetX: 18,
    offsetY: 2,
    label: "Nox's Gardevoir",
  },
  citizen_toby: {
    speciesId: 'celebi',
    scale: 0.64,
    offsetX: -17,
    offsetY: 1,
    label: "Toby's Celebi",
  },
  citizen_kael: {
    speciesId: 'darkrai',
    scale: 0.62,
    offsetX: 18,
    offsetY: 1,
    label: "Kael's Darkrai",
  },
  citizen_raiden: {
    speciesId: 'lucario',
    scale: 0.66,
    offsetX: -17,
    offsetY: 2,
    label: "Raiden's Lucario",
  },
  citizen_marina: {
    speciesId: 'empoleon',
    scale: 0.64,
    offsetX: 18,
    offsetY: 2,
    label: "Marina's Empoleon",
  },
  citizen_coral_ranger: {
    speciesId: 'samurott',
    scale: 0.65,
    offsetX: 18,
    offsetY: 2,
    label: "Garrick's Samurott",
  },
};

/** Optional sparring duels offered by specialist Citizens. */
export const CITIZEN_SPARRING_TRAINERS: Record<string, RouteTrainer> = {
  citizen_nox: {
    id: 'trainer_nox_twilight',
    name: 'Nox',
    title: 'Twilight Student',
    x: 49,
    y: 33,
    facing: 'down',
    sightRange: 0,
    npcSpriteId: 'npc_char_18',
    hairColor: '#7e22ce',
    shirtColor: '#312e81',
    capColor: '#4c1d95',
    introLine: 'Let’s test our Cosmic & Twilight tactics beneath the Sundial meridian!',
    defeatLine: 'Brilliant type reading! Even the moonlight bows to your strategy!',
    rewardMoney: 720,
    rewardXp: 155,
    team: [
      { critterId: 'deoxys', name: 'Deoxys', type: 'Psychic', level: 17, hp: 108, color: '#c084fc' },
      { critterId: 'darkrai', name: 'Darkrai', type: 'Dark', level: 18, hp: 118, color: '#334155' },
      { critterId: 'gardevoir', name: 'Gardevoir', type: 'Psychic', level: 20, hp: 132, color: '#ec4899' },
    ],
  },
  citizen_kael: {
    id: 'trainer_kael_rival',
    name: 'Kael',
    title: 'Shadow Rival',
    x: 49,
    y: 82,
    facing: 'up',
    sightRange: 0,
    npcSpriteId: 'npc_char_21',
    hairColor: '#1e293b',
    shirtColor: '#4c1d95',
    capColor: '#0f172a',
    introLine: 'Show me how your Dual-Type counters hold up against my Distortion squad!',
    defeatLine: 'Tch... Your coverage completely dismantled my immunities. Respect!',
    rewardMoney: 880,
    rewardXp: 185,
    team: [
      { critterId: 'darkrai', name: 'Darkrai', type: 'Dark', level: 20, hp: 136, color: '#312e81' },
      { critterId: 'garchomp', name: 'Garchomp', type: 'Dragon', level: 21, hp: 146, color: '#2563eb' },
    ],
  },
  citizen_raiden: {
    id: 'trainer_raiden_ace',
    name: 'Raiden',
    title: 'Thunder Ace',
    x: 70,
    y: 47,
    facing: 'left',
    sightRange: 0,
    npcSpriteId: 'npc_char_23',
    hairColor: '#facc15',
    shirtColor: '#0369a1',
    capColor: '#eab308',
    introLine: 'Ready for high-voltage Colosseum prep? Mind Xurkitree’s Ground weakness & Lucario’s Steel edge!',
    defeatLine: 'Lightning reflexes! You’re more than ready for Champion Mewtwo inside the Arena!',
    rewardMoney: 820,
    rewardXp: 170,
    team: [
      { critterId: 'xurkitree', name: 'Xurkitree', type: 'Electric', level: 18, hp: 116, color: '#facc15' },
      { critterId: 'lucario', name: 'Lucario', type: 'Fighting', level: 20, hp: 136, color: '#2563eb' },
    ],
  },
  citizen_vance: {
    id: 'trainer_vance_champ',
    name: 'Vance',
    title: 'Victory Road Ace',
    x: 52,
    y: 15,
    facing: 'down',
    sightRange: 0,
    npcSpriteId: 'npc_char_34',
    hairColor: '#dc2626',
    shirtColor: '#991b1b',
    capColor: '#1e293b',
    introLine: 'Victory Road Ace Vance challenges you! Prepare for Dual-Type 4× tests!',
    defeatLine: 'Flawless type discipline! Zulfan’s Town has a true Pokémon Master on its hands!',
    rewardMoney: 1150,
    rewardXp: 240,
    team: [
      { critterId: 'tyranitar', name: 'Tyranitar', type: 'Rock', level: 22, hp: 154, color: '#57534e' },
      { critterId: 'salamence', name: 'Salamence', type: 'Dragon', level: 24, hp: 164, color: '#2563eb' },
    ],
  },
};

const ASTRAL_TYPES = new Set<string>(['Psychic', 'Ghost', 'Dark', 'Dragon']);
const COSMIC_LEGENDS = new Set<string>(['lunala', 'solgaleo', 'arceus', 'reshiram', 'zekrom']);

function todayKey(explicit?: string): string {
  if (explicit) return explicit;
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function hasAnySpeciesOwned(state: GameState, activeFollowerId: string | null, speciesSet: Set<string>): boolean {
  if (activeFollowerId && speciesSet.has(activeFollowerId.toLowerCase())) return true;
  if (state.caught.some((id) => speciesSet.has(id.toLowerCase()))) return true;
  if (state.party.some((p) => speciesSet.has(p.speciesId.toLowerCase()))) return true;
  if (state.pcBox.some((p) => speciesSet.has(p.speciesId.toLowerCase()))) return true;
  return false;
}

function hasPartyType(party: ReadonlyArray<PartyPokemon>, types: Set<string>): PartyPokemon | undefined {
  return party.find((p) => types.has(p.type) || (p.secondaryType ? types.has(p.secondaryType) : false));
}

function findTradeMatch(state: GameState, wantTypes: PokeType[]): PartyPokemon | null {
  if (state.party.length + state.pcBox.length <= 1) return null;
  const check = (p: PartyPokemon) =>
    wantTypes.some(
      (wt) =>
        p.type.toLowerCase() === wt.toLowerCase() ||
        (p.secondaryType || '').toLowerCase() === wt.toLowerCase()
    );
  const boxHit = state.pcBox.find(check);
  if (boxHit) return boxHit;
  for (let i = state.party.length - 1; i >= 0; i--) {
    if (i === 0 && state.party.length <= 1) continue;
    if (check(state.party[i])) return state.party[i];
  }
  return null;
}

/**
 * Computes floating overhead status badge (`❗`, `🎁`, `🔄`) for a Town Citizen.
 */
export function getCitizenOverheadStatus(
  citizenId: string,
  ctx: CitizenContextSnapshot
): CitizenOverheadStatus {
  const { state, activeFollowerId, atmosphere, weather } = ctx;
  const dk = todayKey(ctx.dateKey);
  const dailyReady = (id: string) => state.citizenDailyCooldowns[id] !== dk;
  const questDone = (id: string) => state.claimedCitizenQuests.includes(id);
  const tradeDone = (id: string) => state.completedCitizenTrades.includes(id);

  // 1. Quest Ready Check (Highest priority: gold/crimson '!')
  if (citizenId === 'citizen_nox') {
    const tier1Ready = !questDone('nox_astral_novice') && Boolean(hasPartyType(state.party, ASTRAL_TYPES));
    const tier2Ready =
      questDone('nox_astral_novice') &&
      !questDone('nox_sundial_master') &&
      hasAnySpeciesOwned(state, activeFollowerId, COSMIC_LEGENDS);
    if (tier1Ready || tier2Ready) {
      return { kind: 'quest', symbol: '!', color: '#7c2d12', bgColor: '#fde047' };
    }
    if (
      dailyReady('nox:blessing') &&
      (atmosphere !== 'day' || weather === 'stars' || questDone('nox_sundial_master'))
    ) {
      return { kind: 'gift', symbol: '★', color: '#312e81', bgColor: '#c4b5fd' };
    }
  }

  if (citizenId === 'citizen_kaien' && !questDone('kaien_dex_5') && state.caught.length >= 5) {
    return { kind: 'quest', symbol: '!', color: '#7c2d12', bgColor: '#fde047' };
  }
  if (
    citizenId === 'citizen_marina' &&
    !questDone('marina_sea_sovereign') &&
    hasAnySpeciesOwned(state, activeFollowerId, new Set(['kyogre', 'lugia', 'gyarados', 'samurott']))
  ) {
    return { kind: 'quest', symbol: '!', color: '#7c2d12', bgColor: '#fde047' };
  }
  if (citizenId === 'citizen_vance' && !questDone('vance_4badges') && state.badges.length >= 4) {
    return { kind: 'quest', symbol: '!', color: '#7c2d12', bgColor: '#fde047' };
  }
  if (citizenId === 'citizen_coral_ranger') {
    const rangerProg = getCoralCoastRangerProgress(state);
    if (!questDone('coral_ranger_5stamps') && rangerProg.complete) {
      return { kind: 'quest', symbol: '!', color: '#7c2d12', bgColor: '#fde047' };
    }
    if (dailyReady('coral_ranger:pack')) {
      return { kind: 'gift', symbol: '🐚', color: '#0c4a6e', bgColor: '#bae6fd' };
    }
  }

  // 2. Trade Ready Check (Orange/Violet '⇄')
  if (
    citizenId === 'citizen_amber' &&
    !tradeDone('amber_gouging_trade') &&
    Boolean(findTradeMatch(state, ['Water']))
  ) {
    return { kind: 'trade', symbol: '⇄', color: '#ffffff', bgColor: '#ea580c' };
  }
  if (
    citizenId === 'citizen_kael' &&
    !tradeDone('kael_darkrai_trade') &&
    Boolean(findTradeMatch(state, ['Bug', 'Grass']))
  ) {
    return { kind: 'trade', symbol: '⇄', color: '#ffffff', bgColor: '#4c1d95' };
  }

  // 3. Daily Gift / Service Ready Check (Emerald '+')
  const dailyMap: Record<string, string> = {
    citizen_kaien: 'kaien:gift',
    citizen_toby: 'toby:camp',
    citizen_amber: 'amber:drink',
    citizen_marina: 'marina:gift',
    citizen_celine: 'celine:aid',
    citizen_raiden: 'raiden:gift',
    citizen_aqua: 'aqua:gift',
    citizen_riku: 'riku:supply',
  };
  const dKey = dailyMap[citizenId];
  if (dKey && dailyReady(dKey)) {
    return { kind: 'gift', symbol: '+', color: '#ffffff', bgColor: '#16a34a' };
  }

  return { kind: null, symbol: '', color: '', bgColor: '' };
}

/**
 * Returns subtle contextual proximity emote icon when the player walks near an NPC.
 */
export function getCitizenProximityEmote(
  citizenId: string,
  ctx: CitizenContextSnapshot
): string | null {
  const status = getCitizenOverheadStatus(citizenId, ctx);
  if (status.kind === 'quest') return '❗';
  if (citizenId === 'citizen_nox') {
    if (ctx.activeFollowerId && COSMIC_LEGENDS.has(ctx.activeFollowerId.toLowerCase())) return '🌠';
    if (ctx.atmosphere === 'night' || ctx.weather === 'stars') return '🌙';
    return '🔮';
  }
  if (status.kind === 'trade') return '🔄';
  if (status.kind === 'gift') return '🎁';
  return '💬';
}

function buildNoxInteraction(
  citizen: TownCitizen,
  ctx: CitizenContextSnapshot,
  host: CitizenHostActions
): { speaker: string; text: string; actions: CitizenBubbleAction[] } {
  const { atmosphere, weather, activeFollowerId, activeFollowerName, state } = ctx;
  const dk = todayKey(ctx.dateKey);
  const followerLower = (activeFollowerId || '').toLowerCase();
  const lead = state.party[0];
  const isTwilightOrStars = atmosphere === 'night' || atmosphere === 'sunset' || weather === 'stars';

  const tier1Done = state.claimedCitizenQuests.includes('nox_astral_novice');
  const tier2Done = state.claimedCitizenQuests.includes('nox_sundial_master');
  const astralMatch = hasPartyType(state.party, ASTRAL_TYPES);
  const hasLegend = hasAnySpeciesOwned(state, activeFollowerId, COSMIC_LEGENDS);
  const blessingReady = state.citizenDailyCooldowns['nox:blessing'] !== dk;

  // Dynamic context-aware greeting (concise 2 lines: Lore + Quest Status)
  let loreLine = '';
  if (followerLower === 'reshiram') {
    loreLine = `Reshiram's truthfire illuminates Anistar Sundial between Lunala & Arceus!`;
  } else if (followerLower === 'lunala' || followerLower === 'solgaleo' || followerLower === 'arceus') {
    loreLine = `${activeFollowerName || activeFollowerId} resonates directly with Lunala's Anistar Sundial!`;
  } else if (isTwilightOrStars) {
    loreLine = `Beneath the ${weather === 'stars' ? 'Starfall' : 'Night'} sky, Anistar Sundial aligns Lunala, Arceus & Solgaleo.`;
  } else {
    loreLine = `"${citizen.dialogue}"`;
  }

  let questLine = '';
  const astralTypeLabel = astralMatch
    ? astralMatch.secondaryType
      ? `${astralMatch.type}/${astralMatch.secondaryType}`
      : astralMatch.type
    : '';
  if (!tier1Done) {
    questLine = astralMatch
      ? `[QUEST #1 READY] ${astralMatch.name} (${astralTypeLabel}) matches the Sundial!`
      : `[QUEST #1] Bring a Psychic, Ghost, Dark, or Dragon partner.`;
  } else if (!tier2Done) {
    questLine = hasLegend
      ? `[QUEST #2 READY] Cosmic Legend resonance unlocked!`
      : `[QUEST #2] Catch or walk with Lunala, Solgaleo, Arceus, or Reshiram.`;
  } else {
    questLine = `Master Alignment complete — claim your daily Twilight Blessing anytime.`;
  }

  const speaker = `${citizen.name} (${citizen.title})`;
  const text = `${loreLine}\n${questLine}`;
  const actions: CitizenBubbleAction[] = [];

  // Action 1: Quest Claim / Progress
  if (!tier1Done && astralMatch) {
    actions.push({
      label: `Quest #1 (2× Dusk + ₽350)`,
      tag: 'QUEST',
      onClick: () => {
        if (
          host.claimQuest('nox_astral_novice', {
            money: 350,
            friendshipBoost: 10,
            bagGrants: [{ key: 'duskball', qty: 2 }],
          })
        ) {
          host.playSfx('confirm');
          host.triggerSparkle(citizen.x, citizen.y, 'gardevoir');
          host.showBubble(
            speaker,
            `"${astralMatch.name} aligns cleanly with the twilight crystals!" (+2× Dusk Ball, +₽350, +10 Friendship). Next up: Master Quest #2 — catch or travel with Lunala, Solgaleo, Arceus, or Reshiram!`
          );
        }
      },
    });
  } else if (tier1Done && !tier2Done && hasLegend) {
    actions.push({
      label: `Quest #2 (2× Ultra + ₽800)`,
      tag: 'QUEST',
      onClick: () => {
        if (
          host.claimQuest('nox_sundial_master', {
            money: 800,
            xpToLead: 220,
            friendshipBoost: 15,
            bagGrants: [
              { key: 'ultraball', qty: 2 },
              { key: 'heart_scale', qty: 1 },
            ],
          })
        ) {
          host.playSfx('confirm');
          host.triggerSparkle(citizen.x, citizen.y, 'lunala');
          host.showBubble(
            speaker,
            `ANISTAR SUNDIAL ALIGNMENT COMPLETE! Received 2× Ultra Ball, 1× Heart Scale, +₽800, & +220 XP for ${lead?.name || 'your Lead Pokémon'}!`
          );
        }
      },
    });
  }

  // Action 2: Twilight Blessing (Night/Stars or unlocked Master, else instant toggle to Night+Stars!)
  if (blessingReady) {
    if (isTwilightOrStars || tier2Done) {
      actions.push({
        label: `Twilight Blessing (+35 HP)`,
        tag: 'HEAL',
        onClick: () => {
          if (
            host.claimDaily('nox:blessing', {
              money: 150,
              healPartyAmt: 35,
              friendshipBoost: 12,
              bagGrants: [{ key: 'duskball', qty: 1 }],
            })
          ) {
            host.playSfx('heal');
            host.triggerSparkle(citizen.x, citizen.y, 'gardevoir');
            host.showBubble(
              speaker,
              `Lunala’s moonlight restores +35 HP to your whole team, grants +12 Lead Friendship, +₽150, and 1× Dusk Ball!`
            );
          }
        },
      });
    } else {
      actions.push({
        label: `Night + Stars Sky`,
        tag: 'SKY',
        onClick: () => {
          host.setAtmosphere('night');
          host.setWeather('stars');
          host.playSfx('confirm');
          host.triggerSparkle(citizen.x, citizen.y, 'gardevoir');
          host.showBubble(
            speaker,
            `The sky shifted to Starfall Night! Talk to Nox again to claim today’s Twilight Blessing!`
          );
        },
      });
    }
  }

  // Action 3: Twilight Sparring Battle
  const defeatedBefore = state.defeatedTrainers.includes('trainer_nox_twilight');
  actions.push({
    label: defeatedBefore
      ? `Rematch Nox (Lv.17-20)`
      : `Spar: Nox (Lv.17-20)`,
    tag: 'DUEL',
    onClick: () => {
      host.startTrainerBattle(CITIZEN_SPARRING_TRAINERS.citizen_nox);
    },
  });

  // Action 4: Open Battle Book focused on Lunala or Reshiram weaknesses / Guide to Sundial
  if (actions.length < 4) {
    const inspectTarget =
      followerLower === 'reshiram'
        ? { defType1: 'Dragon', defType2: 'Fire', label: 'Reshiram Matchup' }
        : { defType1: 'Psychic', defType2: 'Ghost', label: 'Lunala Matchup' };
    actions.push({
      label: inspectTarget.label,
      tag: 'DEX',
      onClick: () => {
        host.openBattleBook({
          tab: 'chart',
          defType1: inspectTarget.defType1,
          defType2: inspectTarget.defType2,
        });
      },
    });
  }

  if (actions.length < 4) {
    actions.push({
      label: `Go to Sundial (41, 49)`,
      tag: 'GO',
      onClick: () => host.walkToObject('lunala_mw0f5gi9'),
    });
  }

  return { speaker, text, actions: actions.slice(0, 4) };
}

/**
 * Builds the full interactive greeting & action list for ANY Town Citizen (`TOWN_CITIZENS`).
 */
export function buildCitizenInteraction(
  citizen: TownCitizen,
  ctx: CitizenContextSnapshot,
  host: CitizenHostActions
): { speaker: string; text: string; actions: CitizenBubbleAction[] } {
  if (citizen.id === 'citizen_nox') {
    return buildNoxInteraction(citizen, ctx, host);
  }

  const { state, activeFollowerId, activeFollowerName, atmosphere } = ctx;
  const dk = todayKey(ctx.dateKey);
  const speaker = `${citizen.name} (${citizen.title})`;
  const followerName = activeFollowerName || state.party[0]?.name || 'your partner';
  const badgeCount = state.badges.length;

  const actions: CitizenBubbleAction[] = [];
  let dynamicNote = '';

  switch (citizen.id) {
    case 'citizen_kaien': {
      const questReady = !state.claimedCitizenQuests.includes('kaien_dex_5') && state.caught.length >= 5;
      dynamicNote =
        state.caught.length >= 5
          ? `\nExplorer Progress: ${state.caught.length}/12 species caught!`
          : `\n[SCOUT GOAL] Catch ${5 - state.caught.length} more species for a bonus reward.`;
      if (questReady) {
        actions.push({
          label: '5-Dex Bonus (2× Ultra + ₽600)',
          tag: 'QUEST',
          onClick: () => {
            if (
              host.claimQuest('kaien_dex_5', {
                money: 600,
                bagGrants: [{ key: 'ultraball', qty: 2 }],
              })
            ) {
              host.playSfx('confirm');
              host.showBubble(
                speaker,
                '"A true explorer! Take 2× Ultra Ball & +₽600 from Cobalt Scouts to hunt Legendaries!"'
              );
            }
          },
        });
      }
      if (state.citizenDailyCooldowns['kaien:gift'] !== dk) {
        actions.push({
          label: 'Scout Pack (Great Ball + ₽120)',
          tag: 'GIFT',
          onClick: () => {
            if (
              host.claimDaily('kaien:gift', {
                money: 120,
                bagGrants: [{ key: 'greatball', qty: 1 }],
              })
            ) {
              host.playSfx('confirm');
              host.showBubble(speaker, 'Received 1× Great Ball & +₽120 for today’s expedition!');
            }
          },
        });
      }
      actions.push({
        label: 'World Map Habitats',
        tag: 'GO',
        onClick: () => host.openModal('map'),
      });
      actions.push({
        label: '18-Type Battle Book',
        tag: 'DEX',
        onClick: () => host.openBattleBook({ tab: 'chart' }),
      });
      break;
    }

    case 'citizen_toby': {
      dynamicNote = `\n${followerName} looks happy soaking up the trail breeze with Celebi!`;
      if (state.citizenDailyCooldowns['toby:camp'] !== dk) {
        actions.push({
          label: 'Camp Snack (+25 HP & Berries)',
          tag: 'HEAL',
          onClick: () => {
            if (
              host.claimDaily('toby:camp', {
                healPartyAmt: 25,
                friendshipBoost: 15,
                bagGrants: [
                  { key: 'oran_berry', qty: 1 },
                  { key: 'sitrus_berry', qty: 1 },
                ],
              })
            ) {
              host.playSfx('heal');
              host.triggerSparkle(citizen.x, citizen.y, 'celebi');
              host.showBubble(
                speaker,
                `Refreshing camp break! Your team recovered +25 HP, Lead Friendship grew +15, & you got 1× Oran Berry + 1× Sitrus Berry!`
              );
            }
          },
        });
      }
      actions.push({
        label: 'Party Weakness Scanner',
        tag: 'DEX',
        onClick: () => host.openBattleBook({ tab: 'party' }),
      });
      break;
    }

    case 'citizen_amber': {
      const isSunset = atmosphere === 'sunset';
      dynamicNote = isSunset
        ? '\nSunset light paints the plaza warm amber — free Lemonade ready!'
        : '\nTip: Switch the sky to Sunset for a special warm treat!';
      if (state.citizenDailyCooldowns['amber:drink'] !== dk) {
        actions.push({
          label: isSunset ? 'Sunset Treat (Lemonade)' : 'Daily Fresh Water',
          tag: 'GIFT',
          onClick: () => {
            if (
              host.claimDaily('amber:drink', {
                money: isSunset ? 100 : 0,
                bagGrants: [{ key: isSunset ? 'lemonade' : 'fresh_water', qty: 1 }],
              })
            ) {
              host.playSfx('confirm');
              host.showBubble(
                speaker,
                isSunset
                  ? 'Sunset Special! Received 1× Lemonade (+80 HP in battle) & +₽100!'
                  : 'Received 1× Fresh Water (+50 HP in battle)!'
              );
            }
          },
        });
      }
      if (!state.completedCitizenTrades.includes('amber_gouging_trade')) {
        const candidate = findTradeMatch(state, ['Water']);
        actions.push({
          label: candidate
            ? `Trade ${candidate.name} → Gouging Fire`
            : 'Trade: Needs Water Pokémon',
          tag: 'TRADE',
          onClick: () => {
            const res = host.completeTrade(
              'amber_gouging_trade',
              { wantTypes: ['Water'] },
              {
                speciesId: 'gougingfire',
                name: 'Gouging Fire',
                type: 'Fire',
                secondaryType: 'Dragon',
                level: 18,
                color: '#ef4444',
                icon: '🌋',
                moves: ['flamethrower', 'dragon_pulse', 'rock_slide', 'crunch'],
              }
            );
            if (!res.ok) {
              host.playSfx('bump');
              host.showBubble(
                speaker,
                res.reason === 'need_more_pokemon'
                  ? 'You need at least 2 Pokémon in your Party/Box before trading so your team is never empty!'
                  : 'Catch any Water-type Pokémon first to trade for Amber’s rare Gouging Fire Lv.18 (Fire/Dragon)!'
              );
              return;
            }
            host.playSfx('confirm');
            host.showBubble(
              speaker,
              `Trade Complete! ${res.tradedName} was traded for Gouging Fire Lv.18 (Fire/Dragon) — sent to ${res.intoParty ? 'your Party' : "Bill's PC Box"}!`
            );
          },
        });
      }
      if (!isSunset) {
        actions.push({
          label: 'Set Sunset Sky',
          tag: 'SKY',
          onClick: () => {
            host.setAtmosphere('sunset');
            host.playSfx('confirm');
            host.showBubble(speaker, 'The town sky shifted into a golden Sunset!');
          },
        });
      }
      actions.push({
        label: 'Visit Poké-Café',
        tag: 'GO',
        onClick: () => host.navigate('/cafe'),
      });
      break;
    }

    case 'citizen_marina': {
      const seaLegend = hasAnySpeciesOwned(
        state,
        activeFollowerId,
        new Set(['kyogre', 'lugia', 'gyarados', 'samurott'])
      );
      if (!state.claimedCitizenQuests.includes('marina_sea_sovereign') && seaLegend) {
        actions.push({
          label: 'Sea Quest (2× Ultra + Pearl)',
          tag: 'QUEST',
          onClick: () => {
            if (
              host.claimQuest('marina_sea_sovereign', {
                money: 500,
                bagGrants: [
                  { key: 'ultraball', qty: 2 },
                  { key: 'pearl', qty: 1 },
                ],
              })
            ) {
              host.playSfx('confirm');
              host.triggerSparkle(citizen.x, citizen.y, 'empoleon');
              host.showBubble(
                speaker,
                '"The tides recognize your strength! Take 2× Ultra Ball, 1× Pearl, & +₽500!"'
              );
            }
          },
        });
      }
      if (state.citizenDailyCooldowns['marina:gift'] !== dk) {
        actions.push({
          label: 'Tide Gift (Net Ball + ₽100)',
          tag: 'GIFT',
          onClick: () => {
            if (
              host.claimDaily('marina:gift', {
                money: 100,
                bagGrants: [{ key: 'netball', qty: 1 }],
              })
            ) {
              host.playSfx('confirm');
              host.showBubble(
                speaker,
                'Received 1× Net Ball (boosted catch rate on Water/Bug types) & +₽100!'
              );
            }
          },
        });
      }
      actions.push({
        label: 'Go to Kyogre Coast',
        tag: 'GO',
        onClick: () => host.walkToObject('kyogre_mw0e178b'),
      });
      actions.push({
        label: 'Kyogre Matchup',
        tag: 'DEX',
        onClick: () => host.openBattleBook({ tab: 'chart', defType1: 'Water' }),
      });
      break;
    }

    case 'citizen_kael': {
      dynamicNote = '\nReady to test your Dual-Type counters against my Distortion squad?';
      actions.push({
        label: state.defeatedTrainers.includes('trainer_kael_rival')
          ? 'Rematch Kael (Lv.20-21)'
          : 'Spar: Shadow Kael',
        tag: 'DUEL',
        onClick: () => host.startTrainerBattle(CITIZEN_SPARRING_TRAINERS.citizen_kael),
      });
      if (!state.completedCitizenTrades.includes('kael_darkrai_trade')) {
        const cand = findTradeMatch(state, ['Bug', 'Grass']);
        actions.push({
          label: cand
            ? `Trade ${cand.name} → Darkrai`
            : 'Trade: Needs Grass / Bug',
          tag: 'TRADE',
          onClick: () => {
            const res = host.completeTrade(
              'kael_darkrai_trade',
              { wantTypes: ['Bug', 'Grass'] },
              {
                speciesId: 'darkrai',
                name: 'Darkrai',
                type: 'Dark',
                level: 22,
                color: '#312e81',
                icon: '🌑',
                moves: ['dark_pulse', 'shadow_ball', 'ice_beam', 'quick_attack'],
              }
            );
            if (!res.ok) {
              host.playSfx('bump');
              host.showBubble(
                speaker,
                res.reason === 'need_more_pokemon'
                  ? 'You need at least 2 Pokémon before trading so your party stays safe.'
                  : 'Bring a Grass- or Bug-type Pokémon in your Box or Party to trade for Darkrai Lv.22!'
              );
              return;
            }
            host.playSfx('confirm');
            host.triggerSparkle(citizen.x, citizen.y, 'darkrai');
            host.showBubble(
              speaker,
              `Trade Complete! ${res.tradedName} was traded for Darkrai Lv.22 (sent to ${res.intoParty ? 'your Party' : "Bill's PC Box"})!`
            );
          },
        });
      }
      actions.push({
        label: '0× Immunities Guide',
        tag: 'DEX',
        onClick: () => host.openBattleBook({ tab: 'immunities' }),
      });
      actions.push({
        label: 'Go to Giratina Gate',
        tag: 'GO',
        onClick: () => host.walkToObject('giratina'),
      });
      break;
    }

    case 'citizen_celine': {
      dynamicNote = '\nSapphire Field Medic service standing by!';
      if (state.citizenDailyCooldowns['celine:aid'] !== dk) {
        actions.push({
          label: 'Field Aid (100% Heal + Potion)',
          tag: 'HEAL',
          onClick: () => {
            if (
              host.claimDaily('celine:aid', {
                healFull: true,
                bagGrants: [{ key: 'super_potion', qty: 1 }],
              })
            ) {
              host.playSfx('heal');
              host.showBubble(
                speaker,
                'Your entire party’s HP was fully restored (100%), plus 1× Super Potion!'
              );
            }
          },
        });
      }
      actions.push({
        label: 'Party Weakness Scanner',
        tag: 'DEX',
        onClick: () => host.openBattleBook({ tab: 'party' }),
      });
      actions.push({
        label: 'Enter Poké Center',
        tag: 'GO',
        onClick: () => host.navigate('/reception'),
      });
      break;
    }

    case 'citizen_raiden': {
      actions.push({
        label: state.defeatedTrainers.includes('trainer_raiden_ace')
          ? 'Rematch Raiden (Lv.18-20)'
          : 'Spar: Thunder Raiden',
        tag: 'DUEL',
        onClick: () => host.startTrainerBattle(CITIZEN_SPARRING_TRAINERS.citizen_raiden),
      });
      if (state.citizenDailyCooldowns['raiden:gift'] !== dk) {
        actions.push({
          label: 'Volt Gift (1× Quick Ball)',
          tag: 'GIFT',
          onClick: () => {
            if (
              host.claimDaily('raiden:gift', {
                bagGrants: [{ key: 'quickball', qty: 1 }],
              })
            ) {
              host.playSfx('confirm');
              host.triggerSparkle(citizen.x, citizen.y, 'lucario');
              host.showBubble(speaker, 'Received 1× Quick Ball for fast Turn-1 captures!');
            }
          },
        });
      }
      actions.push({
        label: 'Enter Battle Colosseum',
        tag: 'GO',
        onClick: () => host.navigate('/arena'),
      });
      actions.push({
        label: 'Lucario Matchup Chart',
        tag: 'DEX',
        onClick: () =>
          host.openBattleBook({ tab: 'chart', atkType: 'Ground', defType1: 'Fighting', defType2: 'Steel' }),
      });
      break;
    }

    case 'citizen_aqua': {
      if (state.citizenDailyCooldowns['aqua:gift'] !== dk) {
        actions.push({
          label: 'Sea Gift (Premier Ball + ₽100)',
          tag: 'GIFT',
          onClick: () => {
            if (
              host.claimDaily('aqua:gift', {
                money: 100,
                bagGrants: [{ key: 'premierball', qty: 1 }],
              })
            ) {
              host.playSfx('confirm');
              host.showBubble(speaker, 'Received 1× Collector’s Premier Ball & +₽100!');
            }
          },
        });
      }
      actions.push({
        label: 'Set Weather: Starfall',
        tag: 'SKY',
        onClick: () => {
          host.setWeather('stars');
          host.playSfx('confirm');
          host.showBubble(speaker, 'Overworld weather changed to Starfall!');
        },
      });
      actions.push({
        label: 'Sail to Harbour Town',
        tag: 'GO',
        onClick: () => host.navigate('/harbour'),
      });
      actions.push({
        label: 'Go to Lugia Shrine',
        tag: 'GO',
        onClick: () => host.walkToObject('lugia_mwe0lug1'),
      });
      break;
    }

    case 'citizen_riku': {
      const totalBalls =
        state.bag.pokeball +
        state.bag.greatball +
        state.bag.ultraball +
        state.bag.duskball +
        (state.bag.quickball || 0) +
        (state.bag.netball || 0) +
        (state.bag.premierball || 0);
      dynamicNote = `\nBag Check: ${totalBalls} Balls · ${state.bag.potion + state.bag.super_potion} Potions.`;
      if (state.citizenDailyCooldowns['riku:supply'] !== dk) {
        const lowBalls = totalBalls < 5;
        actions.push({
          label: lowBalls ? 'Emergency: 3× Poké Ball' : 'Runner Pack (Potion + ₽120)',
          tag: 'GIFT',
          onClick: () => {
            const grants: Array<{ key: BagItemKey; qty: number }> = lowBalls
              ? [{ key: 'pokeball', qty: 3 }]
              : [{ key: 'potion', qty: 1 }];
            if (
              host.claimDaily('riku:supply', {
                money: lowBalls ? 0 : 120,
                bagGrants: grants,
              })
            ) {
              host.playSfx('confirm');
              host.showBubble(
                speaker,
                lowBalls
                  ? 'Running low on Poké Balls — here’s 3× spare Poké Balls!'
                  : 'Keep up the pace! Received 1× Potion & +₽120!'
              );
            }
          },
        });
      }
      actions.push({
        label: 'Visit Poké Mart',
        tag: 'GO',
        onClick: () => host.navigate('/mart'),
      });
      break;
    }

    case 'citizen_vance': {
      dynamicNote = `\nEarned Gym Badges: ${badgeCount}/8.`;
      if (!state.claimedCitizenQuests.includes('vance_4badges') && badgeCount >= 4) {
        actions.push({
          label: '4-Badge Prize (+25 BP & ₽900)',
          tag: 'QUEST',
          onClick: () => {
            if (
              host.claimQuest('vance_4badges', {
                money: 900,
                bp: 25,
                bagGrants: [
                  { key: 'heart_scale', qty: 1 },
                  { key: 'full_restore', qty: 1 },
                ],
              })
            ) {
              host.playSfx('confirm');
              host.showBubble(
                speaker,
                'Incredible discipline! Received 1× Heart Scale, 1× Full Restore, +25 BP, & +₽900!'
              );
            }
          },
        });
      }
      actions.push({
        label: state.defeatedTrainers.includes('trainer_vance_champ')
          ? 'Rematch Vance (Lv.22-24)'
          : 'Spar: Victory Ace Vance',
        tag: 'DUEL',
        onClick: () => host.startTrainerBattle(CITIZEN_SPARRING_TRAINERS.citizen_vance),
      });
      actions.push({
        label: 'Tyranitar 4× Matchup',
        tag: 'DEX',
        onClick: () =>
          host.openBattleBook({ tab: 'chart', atkType: 'Fighting', defType1: 'Rock', defType2: 'Dark' }),
      });
      actions.push({
        label: 'STAB & Crit Mechanics',
        tag: 'DEX',
        onClick: () => host.openBattleBook({ tab: 'mechanics' }),
      });
      break;
    }

    case 'citizen_coral_ranger': {
      const prog = getCoralCoastRangerProgress(state);
      const tide = getCoralCoastTideState();
      const stampStr = prog.stamps
        .map((s) => `${s.done ? '✓' : '○'} ${s.id.toUpperCase()}`)
        .join(' · ');
      dynamicNote = `\nCoral Coast Stamps (${prog.count}/5): ${stampStr}\nTide Report: ${tide.label} · Next shift ~${tide.nextChangeMinutes}m.`;

      if (prog.complete && !state.claimedCitizenQuests.includes('coral_ranger_5stamps')) {
        actions.push({
          label: 'Claim 5/5 Prize (Wailmer Pail + ₽800 + 15 BP)',
          tag: 'QUEST',
          onClick: () => {
            if (
              host.claimQuest('coral_ranger_5stamps', {
                money: 800,
                bp: 15,
                bagGrants: [
                  { key: 'shell_bell', qty: 1 },
                  { key: 'netball', qty: 3 },
                ],
              })
            ) {
              host.grantKeyItem?.('wailmer_pail');
              if (!state.keyItems.includes('good_rod')) {
                host.grantKeyItem?.('good_rod');
              }
              host.playSfx('confirm');
              host.triggerSparkle(citizen.x, citizen.y, 'samurott');
              host.showBubble(
                speaker,
                '5/5 Coral Coast Stamps Complete! Received Key Item: Wailmer Pail, 1× Shell Bell, 3× Net Balls, +₽800 & +15 BP!'
              );
            }
          },
        });
      }

      if (state.citizenDailyCooldowns['coral_ranger:pack'] !== dk) {
        actions.push({
          label: 'Daily Coastal Pack (2× Pecha + Shoal Salt)',
          tag: 'GIFT',
          onClick: () => {
            if (
              host.claimDaily('coral_ranger:pack', {
                bagGrants: [
                  { key: 'pecha_berry', qty: 2 },
                  { key: 'shoal_salt', qty: 1 },
                ],
              })
            ) {
              host.playSfx('confirm');
              host.showBubble(
                speaker,
                'Stay hydrated along Coral Coast! Received 2× Pecha Berries & 1× Shoal Salt!'
              );
            }
          },
        });
      }

      actions.push({
        label: tide.isLowTide ? 'Set High Tide (Flood Tide Pool)' : 'Set Low Tide (Open Tide Pool)',
        tag: 'SKY',
        onClick: () => {
          const next = setCoralTideOverride(tide.isLowTide ? 'high' : 'low');
          host.playSfx('select');
          host.showBubble(
            speaker,
            next.tideOverride === 'low'
              ? 'Low Tide has receded! The Coral Coast Tide Pool at (13..14, 25..26) is now open for Corsola, Shellder & Krabby!'
              : 'High Tide swells have returned across (13..14, 25..26).'
          );
        },
      });

      actions.push({
        label: 'Visit Alola Surf Shack (/surf-shack)',
        tag: 'GO',
        onClick: () => host.navigate('/surf-shack'),
      });
      break;
    }
  }

  return {
    speaker,
    text: `"${citizen.dialogue}"${dynamicNote}`,
    actions: actions.slice(0, 4),
  };
}
