import type { BubbleAction, TownEngine } from '../TownEngine';
import { DIRS } from '../types';
import { DIGI_PLAZA_CONSOLE } from '../digiMap';
import { SKY_CASTLE_LANDMARKS } from '../skyCastleMap';
import { getSkyInteriorConfig } from '../sky/skyInteriorsRegistry';
import { triggerSkyWave } from '../sky/skySceneBase';
import { awakenSkyCrystal, countSkyPlumes } from '../skyInteriorShared';
import { KINGDOM_LANDMARKS } from '../kingdomMap';
import { getKingdomInteriorConfig, isKingdomInteriorScene } from '../kingdom/kingdomInteriorsRegistry';
import { triggerKingdomWave } from '../kingdom/kingdomSceneBase';
import { HARBOUR_LANDMARKS } from '../harbourMap';
import { getHarbourInteriorConfig } from '../harbour/harbourInteriorsRegistry';
import { triggerHarbourWave } from '../harbour/harbourSceneBase';
import { DARK_CASTLE_LANDMARKS } from '../darkCastleMap';
import { CATHEDRAL_PROPS, triggerCathedralEchoWave } from '../cathedralScene';
import { FORGE_PROPS } from '../forgeScene';
import { MANOR_PROPS, triggerManorShadowWave } from '../manorScene';
import { VAULT_PROPS, triggerVaultChronoWave } from '../vaultScene';
import { isAllSealsUnlocked } from '../darkInteriorShared';
import { awakenExcalibur, countRoyalCrests } from '../kingdomInteriorShared';
import { awakenVoyage, countMaritimeSeals } from '../harbourInteriorShared';
import { DIGIMON_CATALOG, getDigimonById } from '../digimonCatalog';
import { requestDigimonSprites } from '../digiSpriteLoader';
import { sfx } from '../../game/sfx';
import { gameStore } from '../../game/store';
import {
  ROUTE_TRAINERS,
  TOWN_CITIZENS,
  MART_DEPARTMENT_CATALOG,
  MOVES_DB,
  getDailyMartDealKey,
  resolveOverworldEncounterSpec,
} from '../../game/pokemonRpgData';
import { townConfig, SPAWNABLE_TEMPLATES } from '../townConfig';
import { HOME_PROPS, HOME2F_PROPS, setHighlightedHomeStation, triggerHomeAnimation, triggerHomeLucarioAura } from '../homeScene';
import { claimMomCarePackage, getRetroTvBroadcast, restInTrainerBed, revVintageScooter, sipWorkstationCoffee } from '../../game/homeStudio';
import { DEV_PROPS, triggerDevDojoAnimation, setHighlightedDevStation } from '../devScene';
import { LAB_PROPS, setHighlightedLabStation, triggerLabEffect } from '../labScene';
import { ARCADE_PROPS, triggerArcadeAnimation, setHighlightedArcadeStation } from '../arcadeScene';
import {
  ARCADE_SPARE_CABINET_IDS,
  buildDeoxysCosmicBattleTrainer,
  buyArcadeVendingItem,
  claimSecretPosterCoins,
  getClaimedSpareCabinets,
  loadArcadeStats,
  playClawMachine,
  tryCollectCabinetSpareCoin,
} from '../../game/arcadeRewards';
import { RECEPTION_PROPS, setHighlightedReceptionStation, triggerLatiasBlessing } from '../receptionScene';
import { MART_PROPS, triggerCashRegisterAnimation, setHighlightedMartShelf } from '../martScene';
import { TOWER_PROPS, setHighlightedTowerStation } from '../towerScene';
import { TOWER_LOUNGE_PROPS, triggerTowerLoungeFx } from '../towerLoungeScene';
import { CAFE_PROPS, triggerCafeBrewAnimation, setHighlightedCafeStation } from '../cafeScene';
import { ARENA_PROPS, triggerArenaBattleAnimation, setHighlightedArenaStation } from '../arenaScene';
import { GARDEN_PROPS, triggerGardenHarvestAnimation, setHighlightedGardenStation } from '../gardenScene';
import { CONTEST_PROPS, setHighlightedContestStation, triggerContestAppealAnimation } from '../contestScene';
import { NEIGHBOUR_PROPS, triggerNeighbourAnimation, setHighlightedNeighbourStation, triggerNeighbourGardevoirBlessing } from '../neighbourScene';
import { petCottageEevee, useFiresideTeaAndWarm } from '../../game/neighbourDaycare';
import {
  findOffshoreBoatAtTile,
  getFoundHiddenPokeballs,
  HIDDEN_POKEBALL_ITEMS,
  markHiddenPokeballFound,
  SUMMIT_VISTA_POINT,
} from '../world/townGeography';
import {
  findPocketLandmarkNear,
  getPocketLandmarkById,
} from '../world/townPocketLandmarks';
import { isWanderingHumanNpc } from '../npcWanderController';

function buildOverworldCatchAction(
  engine: TownEngine,
  rawSpeciesId: string,
  npcX: number,
  npcY: number
): BubbleAction | null {
  const spec = resolveOverworldEncounterSpec(rawSpeciesId);
  if (!spec) return null;
  const st = gameStore.getState();
  const partyIdx = st.party.findIndex((p) => p.speciesId === spec.speciesId);
  const boxIdx = st.pcBox.findIndex((p) => p.speciesId === spec.speciesId);
  const sigMoveName = MOVES_DB[spec.moves[0]]?.name || spec.moves[0];

  if (partyIdx === 0) {
    return {
      label: `✨ Caught · Battle Lead (Heal ${spec.name})`,
      onClick: () => {
        gameStore.healPartyMember(0, 999);
        engine.setActiveFollower(spec.speciesId);
        sfx.heal();
        engine.callbacks.onBubble?.(
          `${spec.icon} ${spec.name} Ready for Battle!`,
          `${spec.name} is already caught and active in Slot #1 (Lead) with full HP and signature move ${sigMoveName}!`
        );
      },
    };
  }

  if (partyIdx > 0) {
    return {
      label: `⭐ Caught · Set ${spec.name} as Lead`,
      onClick: () => {
        gameStore.setLeadPartyMember(partyIdx);
        engine.setActiveFollower(spec.speciesId);
        sfx.select();
        engine.callbacks.onBubble?.(
          `${spec.icon} ${spec.name} → Slot #1 Lead!`,
          `${spec.name} is now your Slot #1 Battle Lead for all Wild & Trainer Battles!`
        );
      },
    };
  }

  if (boxIdx >= 0) {
    return {
      label: `📥 Caught (PC) · Move ${spec.name} to Lead`,
      onClick: () => {
        const cur = gameStore.getState();
        if (cur.party.length < 6) {
          gameStore.withdrawFromBox(boxIdx);
          const newIdx = gameStore.getState().party.findIndex((p) => p.speciesId === spec.speciesId);
          if (newIdx > 0) gameStore.setLeadPartyMember(newIdx);
        } else {
          gameStore.swapPartyWithBox(0, boxIdx);
        }
        engine.setActiveFollower(spec.speciesId);
        sfx.catchSuccess();
        engine.callbacks.onBubble?.(
          `${spec.icon} ${spec.name} Ready in Slot #1!`,
          `${spec.name} was moved from Bill's PC to Slot #1 (Lead) of your active Battle Party!`
        );
      },
    };
  }

  const leadLv = Math.max(5, st.party[0]?.level || 5);
  const estLv = Math.max(
    spec.minLevel,
    Math.min(spec.maxLevel, leadLv + (spec.rarity === 'legendary' ? 3 : 2))
  );
  return {
    label: `⚔️ Battle & Catch ${spec.name} (Lv.${estLv})`,
    onClick: () => {
      const curBag = gameStore.getState().bag;
      const totalBalls =
        (curBag.pokeball || 0) +
        (curBag.greatball || 0) +
        (curBag.ultraball || 0) +
        (curBag.duskball || 0) +
        (curBag.premierball || 0) +
        (curBag.netball || 0) +
        (curBag.quickball || 0) +
        (curBag.luxuryball || 0) +
        (curBag.masterball || 0);
      if (totalBalls <= 0) {
        sfx.bump();
        engine.callbacks.onBubble?.(
          `🎒 Out of Poké Balls!`,
          `You need at least 1 Poké Ball to catch ${spec.name}. Grab free Poké Balls at the Poké Center or buy Great/Ultra Balls at the Poké Mart first!`,
          [
            { label: '🏥 Poké Center (Free Balls)', href: '/reception' },
            { label: '🏪 Poké Mart', href: '/mart' },
          ]
        );
        return;
      }
      sfx.select();
      engine.triggerSignatureMove(spec.speciesId, npcX, npcY);
      window.dispatchEvent(
        new CustomEvent('town:wild-encounter', {
          detail: {
            habitat: 'static',
            forcedSpecies: spec.speciesId,
            zoneName: spec.zoneName,
            zoneIcon: spec.icon,
          },
        })
      );
    },
  };
}

export function triggerPendingTargetHelper(engine: TownEngine, id: string): void {
    if (id.startsWith('route_trainer:')) {
      engine.interactFacing(id);
      return;
    }
    switch (id) {
      case 'statue':
        engine.playerDir = 'up';
        engine.interactFacing('statue');
        break;
      case 'twin':
        engine.playerDir = 'up';
        engine.interactFacing('twin');
        break;
      case 'reshiram':
        engine.playerDir = 'left';
        engine.interactFacing('reshiram');
        break;
      case 'zekrom':
        engine.playerDir = 'left';
        engine.interactFacing('zekrom');
        break;
      case 'giratina':
        engine.playerDir = 'right';
        engine.interactFacing('giratina');
        break;
      case 'palkia':
        engine.playerDir = 'right';
        engine.interactFacing('palkia');
        break;
      case 'dialga':
        engine.playerDir = 'right';
        engine.interactFacing('dialga');
        break;
      case 'charizard':
      case 'lebron':
        engine.playerDir = 'down';
        engine.interactFacing('charizard');
        break;
      case 'rayquaza':
        engine.playerDir = 'left';
        engine.interactFacing('rayquaza');
        break;
      case 'arceus':
        engine.playerDir = 'up';
        engine.interactFacing('arceus');
        break;
      case 'garchomp':
        engine.playerDir = 'up';
        engine.interactFacing('garchomp');
        break;
      case 'urshifu':
      case 'urshifu_gmax':
        engine.playerDir = 'up';
        engine.interactFacing('urshifu');
        break;
      case 'samurott':
        engine.playerDir = 'up';
        engine.interactFacing('samurott');
        break;
      case 'mewtwo':
        engine.playerDir = 'up';
        engine.interactFacing('mewtwo');
        break;
      case 'kiosk':
      case 'cafe':
      case 'bar':
        engine.playerDir = 'up';
        engine.interactFacing('kiosk');
        break;
      case 'linkedin':
        engine.playerDir = 'up';
        engine.interactFacing('linkedin');
        break;
      case 'resume':
        engine.playerDir = 'up';
        engine.interactFacing('resume');
        break;
      case 'github':
        engine.playerDir = 'down';
        engine.interactFacing('github');
        break;
      case 'email':
        engine.playerDir = 'down';
        engine.interactFacing('email');
        break;
      case 'shop':
      case 'mart':
      case 'depop':
        engine.playerDir = 'up';
        engine.interactFacing('depop');
        break;
      case 'lookout':
        engine.playerDir = 'up';
        engine.interactFacing('lookout');
        break;
      case 'arena':
        engine.playerDir = 'up';
        engine.interactFacing('arena');
        break;
      case 'berry':
      case 'garden':
        engine.playerDir = 'up';
        engine.interactFacing('berry');
        break;
      case 'contest':
        engine.playerDir = 'up';
        engine.interactFacing('contest');
        break;
      case 'ember-glade':
        engine.playerDir = 'up';
        engine.interactFacing('ember-glade');
        break;
      case 'ember-onsen':
        engine.playerDir = 'down';
        engine.interactFacing('ember-onsen');
        break;
      case 'stall-market':
      case 'surf-hut':
      case 'wishing-bell':
      case 'apricorn-craft':
      case 'balloon-deck':
      case 'harvest-cart':
      case 'twinleaf-well':
      case 'se-daycare-ranch':
      case 'se-lakeside-tea':
      case 'se-apricorn-apiary':
      case 'se-crystal-conservatory':
      case 'se-meteor-core':
      case 'se-ilex-shrine':
      case 'ranger-lounge':
      case 'sw-pokeathlon':
      case 'sw-prize-booth':
      case 'sw-newmoon':
      case 'sw-star-compass':
      case 'cw-sundial':
      case 'cw-cliff-grotto':
      case 'cw-trident':
      case 'cw-route-gate':
        engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      case 'sw-gachapon':
      case 'sw-magma-crater':
      case 'star-telescope':
        engine.playerDir = 'left';
        engine.interactFacing(id);
        break;
      case 'sw-lavaridge-onsen':
        engine.playerDir = 'down';
        engine.interactFacing(id);
        break;
      case 'se-homestead-garden':
        engine.playerDir = 'right';
        engine.interactFacing(id);
        break;
      case 'roaming-celebi':
        engine.rpgOverworld.interactRoamingCelebi(engine);
        break;
      case 'ranger':
      case 'tyranitar':
      case 'blastoise':
        engine.playerDir = 'up';
        engine.interactFacing('ranger');
        break;
      case 'hobby':
        engine.playerDir = 'up';
        engine.interactFacing('hobby');
        break;
      case 'ace':
        engine.playerDir = 'up';
        engine.interactFacing('ace');
        break;
      // Home 1F props
      case 'shop-posters':
        engine.playerDir = 'up';
        engine.interactFacing('shop-posters');
        break;
      case 'shop-polaroids':
        engine.playerDir = 'up';
        engine.interactFacing('shop-polaroids');
        break;
      case 'shop-jukebox':
        engine.playerDir = 'up';
        engine.interactFacing('shop-jukebox');
        break;
      case 'shop-closet':
        engine.playerDir = 'up';
        engine.interactFacing('shop-closet');
        break;
      case 'lounge':
        if (engine.currentScene === 'tower') engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      case 'crates':
      case 'decks':
      case 'sneaker-rack':
      case 'mirror':
      case 'counter':
      case 'plant':
      case 'motorbike':
        engine.interactFacing(id);
        break;
      case 'stairs-up':
        engine.switchHomeFloor('2F');
        break;
      // Home 2F props
      case 'home2f-fridge':
        engine.playerDir = 'left';
        engine.interactFacing('home2f-fridge');
        break;
      case 'home2f-kitchen':
        engine.playerDir = 'up';
        engine.interactFacing('home2f-kitchen');
        break;
      case 'home2f-tv':
        engine.playerDir = 'up';
        engine.interactFacing('home2f-tv');
        break;
      case 'home2f-bookshelf':
        engine.playerDir = 'up';
        engine.interactFacing('home2f-bookshelf');
        break;
      case 'home2f-twin':
      case 'home2f-couch':
        engine.playerDir = 'down';
        engine.interactFacing(id);
        break;
      case 'home2f-bed':
        engine.playerDir = 'left';
        engine.interactFacing('home2f-bed');
        break;
      case 'home2f-server':
        engine.playerDir = 'down';
        engine.interactFacing('home2f-server');
        break;
      case 'home2f-computer':
        engine.playerDir = 'up';
        engine.interactFacing('home2f-computer');
        break;
      case 'home2f-coffee':
        engine.playerDir = 'down';
        engine.interactFacing('home2f-coffee');
        break;
      case 'home2f-palm':
        engine.playerDir = 'left';
        engine.interactFacing('home2f-palm');
        break;
      case 'home2f-bamboo':
        engine.playerDir = 'right';
        engine.interactFacing('home2f-bamboo');
        break;
      case 'home2f-stairs-down':
        engine.switchHomeFloor('1F');
        break;
      // Reception props
      case 'mira':
      case 'chansey':
      case 'healing-machine':
      case 'directory-board':
      case 'partner-pod':
      case 'warp-globe':
        engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      case 'pc-terminal':
      case 'triage-scanner':
        engine.playerDir = 'right';
        engine.interactFacing(id);
        break;
      case 'waiting-couch':
        engine.playerDir = 'left';
        engine.interactFacing('waiting-couch');
        break;
      case 'lounge-trainer':
        engine.playerDir = 'down';
        engine.interactFacing('lounge-trainer');
        break;
      case 'latias-medic':
        engine.playerDir = 'right';
        engine.interactFacing('latias-medic');
        break;
      // Tech Tower props
      case 'xurkitree':
      case 'porygon':
        engine.playerDir = 'up';
        engine.interactFacing('xurkitree');
        break;
      case 'comms-crest':
      case 'robotics-bay':
      case 'server-rack':
      case 'career-terminal':
      case 'enterprise-hub':
      case 'holo-architecture':
        engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      case 'zeph-guard':
        engine.playerDir = 'right';
        engine.interactFacing('zeph-guard');
        break;
      case 'lounge-bar':
      case 'lounge-latios':
      case 'lounge-sofa':
      case 'lounge-telescope':
      case 'lounge-jukebox':
        engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      case 'lounge-exit':
        sfx.door();
        engine.switchTowerRoom('lobby');
        break;
      // Poké Mart props
      case 'mart-marquee':
      case 'clerk':
      case 'meowth':
      case 'services-shelf':
      case 'tech-tms':
      case 'potions-shelf':
      case 'drink-cooler':
      case 'starter-packs':
      case 'key-showcase':
        engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      // Poké-Café & Bar props
      case 'cafe-marquee':
      case 'barista':
      case 'alcremie':
      case 'vinyl-jukebox':
      case 'pastry-case':
      case 'roast-board':
      case 'craft-tap':
      case 'chalkboard-menu':
      case 'vip-booth':
        engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      // Gladiator Colosseum props
      case 'mewtwo-boss':
      case 'battle-terminal':
      case 'algorithm-dojo':
        engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      case 'lucario-coach':
        engine.playerDir = 'left';
        engine.interactFacing(id);
        break;
      case 'referee-dan':
        engine.playerDir = 'right';
        engine.interactFacing(id);
        break;
      case 'trophy-vault':
      case 'stat-radar':
        engine.playerDir = 'down';
        engine.interactFacing(id);
        break;
      // Botanical Berry Garden props
      case 'sakura-shrine':
      case 'gardevoir':
      case 'celebi':
      case 'botanist-flora':
      case 'shaymin-npc':
      case 'plot-oran':
      case 'plot-sitrus':
      case 'plot-cheri':
      case 'watering-well':
      case 'botanical-desk':
      case 'berry-blender':
      case 'aroma-lady':
        engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      case 'botanist-nora':
        engine.playerDir = 'left';
        engine.interactFacing(id);
        break;
      case 'grower-hana':
        engine.playerDir = 'right';
        engine.interactFacing(id);
        break;
      // Research Lab props
      case 'prof-zulfan':
      case 'pheromosa':
      case 'lab-posters':
      case 'lab-crest':
      case 'lab-whiteboard':
      case 'starter-tray':
      case 'jetson-rig':
      case 'lab-bench':
      case 'book-aeroscan':
      case 'book-spam':
      case 'book-omr':
      case 'vivarium':
      case 'dr-clara':
        engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      case 'hood':
      case 'fridge':
        engine.playerDir = 'right';
        engine.interactFacing(id);
        break;
      // Dev Center props
      case 'eternatus':
        engine.playerDir = 'right';
        engine.interactFacing('eternatus');
        break;
      case 'snorlax':
      case 'lebronette':
        engine.playerDir = 'up';
        engine.interactFacing('snorlax');
        break;
      case 'coffee':
        engine.playerDir = 'right';
        engine.interactFacing('coffee');
        break;
      case 'rack':
        engine.playerDir = 'up';
        engine.interactFacing('rack');
        break;
      case 'plant':
        engine.playerDir = engine.currentScene === 'lab' ? 'right' : 'left';
        engine.interactFacing('plant');
        break;
      case 'whiteboard':
        engine.playerDir = 'left';
        engine.interactFacing('whiteboard');
        break;
      case 'dev-clock':
      case 'console-wasm':
      case 'console-edge':
      case 'console-static':
      case 'telemetry':
      case 'dojo-coach':
      case 'radar':
      case 'timeline':
      case 'digidex-console':
        engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      // Neighbour Day Care Cottage props
      case 'neighbour-maya':
      case 'eevee-companion':
      case 'guestbook-board':
      case 'coop-table':
      case 'retro-console':
      case 'mentorship-shelf':
        engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      case 'fireplace-hearth':
      case 'daycare-gardevoir':
        engine.playerDir = 'right';
        engine.interactFacing(id);
        break;
      // Grand Contest Hall props
      case 'stage-podium':
      case 'latios':
      case 'latias':
      case 'judges-booth':
      case 'dressup-mirror':
      case 'ribbon-case':
      case 'sound-booth':
        engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      case 'idol-viola':
        engine.playerDir = 'left';
        engine.interactFacing('idol-viola');
        break;
      case 'coord-iris':
        engine.playerDir = 'right';
        engine.interactFacing('coord-iris');
        break;
      default:
        engine.interactFacing(id);
        break;
    }
  }

export function interactFacingHelper(engine: TownEngine, targetId?: string): void {
    const activeTarget = targetId || engine.pendingTarget;
    const activeKingdomInterior = getKingdomInteriorConfig(engine.currentScene);
    if (activeKingdomInterior) {
      const fx = engine.playerPos.x + (engine.playerDir === 'right' ? 1 : engine.playerDir === 'left' ? -1 : 0);
      const fy = engine.playerPos.y + (engine.playerDir === 'down' ? 1 : engine.playerDir === 'up' ? -1 : 0);
      const prop =
        activeKingdomInterior.props.find((p) => p.id === activeTarget) ||
        activeKingdomInterior.props.find((p) => fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h);

      if (prop) {
        sfx.select();
        triggerKingdomWave(activeKingdomInterior.id, prop.label.toUpperCase(), activeKingdomInterior.waveColor);
        const desc =
          prop.hint ||
          (prop.target.type === 'note' ? prop.target.text : `Interacted with ${prop.label}.`);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(prop.label, desc, [
            {
              label: `${activeKingdomInterior.icon} Open Sanctum Section`,
              onClick: () => {
                const target = document.getElementById(prop.scrollTarget || 'content');
                target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              },
            },
          ]);
        } else {
          engine.callbacks.onDialogue(prop.label, [desc]);
        }
        engine.pendingTarget = null;
        engine.wake();
      }
      return;
    }

    const activeHarbourInterior = getHarbourInteriorConfig(engine.currentScene);
    if (activeHarbourInterior) {
      const fx = engine.playerPos.x + (engine.playerDir === 'right' ? 1 : engine.playerDir === 'left' ? -1 : 0);
      const fy = engine.playerPos.y + (engine.playerDir === 'down' ? 1 : engine.playerDir === 'up' ? -1 : 0);
      const prop =
        activeHarbourInterior.props.find((p) => p.id === activeTarget) ||
        activeHarbourInterior.props.find((p) => fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h);

      if (prop) {
        sfx.select();
        triggerHarbourWave(activeHarbourInterior.id, prop.label.toUpperCase(), activeHarbourInterior.waveColor);
        const desc =
          prop.hint ||
          (prop.target.type === 'note' ? prop.target.text : `Interacted with ${prop.label}.`);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(prop.label, desc, [
            {
              label: `${activeHarbourInterior.icon} Open Sanctum Section`,
              onClick: () => {
                const target = document.getElementById(prop.scrollTarget || 'content');
                target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              },
            },
          ]);
        } else {
          engine.callbacks.onDialogue(prop.label, [desc]);
        }
        engine.pendingTarget = null;
        engine.wake();
      }
      return;
    }

    const activeSkyInterior = getSkyInteriorConfig(engine.currentScene);
    if (activeSkyInterior) {
      const fx = engine.playerPos.x + (engine.playerDir === 'right' ? 1 : engine.playerDir === 'left' ? -1 : 0);
      const fy = engine.playerPos.y + (engine.playerDir === 'down' ? 1 : engine.playerDir === 'up' ? -1 : 0);
      const prop =
        activeSkyInterior.props.find((p) => p.id === activeTarget) ||
        activeSkyInterior.props.find((p) => fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h);

      if (prop) {
        sfx.select();
        triggerSkyWave(activeSkyInterior.id, prop.label.toUpperCase(), activeSkyInterior.waveColor);
        const desc =
          prop.hint ||
          (prop.target.type === 'note' ? prop.target.text : `Interacted with ${prop.label}.`);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(prop.label, desc, [
            {
              label: `${activeSkyInterior.icon} Open Sanctum Section`,
              onClick: () => {
                const target = document.getElementById(prop.scrollTarget || 'content');
                target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              },
            },
          ]);
        } else {
          engine.callbacks.onDialogue(prop.label, [desc]);
        }
        engine.pendingTarget = null;
        engine.wake();
      }
      return;
    }

    if (
      engine.currentScene === 'dark-cathedral' ||
      engine.currentScene === 'dark-forge' ||
      engine.currentScene === 'dark-manor' ||
      engine.currentScene === 'dark-vault' ||
      isKingdomInteriorScene(engine.currentScene)
    ) {
      const propsList =
        engine.currentScene === 'dark-cathedral'
          ? CATHEDRAL_PROPS
          : engine.currentScene === 'dark-forge'
            ? FORGE_PROPS
            : engine.currentScene === 'dark-manor'
              ? MANOR_PROPS
              : VAULT_PROPS;

      const fx = engine.playerPos.x + (engine.playerDir === 'right' ? 1 : engine.playerDir === 'left' ? -1 : 0);
      const fy = engine.playerPos.y + (engine.playerDir === 'down' ? 1 : engine.playerDir === 'up' ? -1 : 0);

      const prop =
        propsList.find((p) => p.id === activeTarget) ||
        propsList.find((p) => fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h);

      if (prop) {
        sfx.select();
        const actionMap: Record<string, { title: string; desc: string; buttonLabel: string; scrollTarget: string }> = {
          lunala: {
            title: '🌙 Lunala · Choir Matriarch',
            desc: '"Through moonlight harmonics, chaotic production logs sing in order. Synchronize all 3 rounds on the Grand Echo Organ to claim the Seal of Echoes!"',
            buttonLabel: '🎹 Play Echo Organ',
            scrollTarget: 'cathedral-echo-puzzle',
          },
          'pipe-organ': {
            title: '🎹 Grand Echoes Pipe Organ',
            desc: 'Resonant golden organ pipes tuned to four harmonic WebAudio frequencies (C4 · E4 · G4 · C5). Reproduce 3 sequences to earn the Seal of Echoes!',
            buttonLabel: '🎵 Play Echo Organ',
            scrollTarget: 'cathedral-echo-puzzle',
          },
          'stained-rose': {
            title: '🔮 Harmonic Rose Resonance Altar',
            desc: 'The luminous heart of the Sunken Choir Nave. Glows violet and gold when all four organ tones synchronize.',
            buttonLabel: '✨ Inspect Echo Puzzle',
            scrollTarget: 'cathedral-echo-puzzle',
          },
          necrozma: {
            title: '💠 Prism Necrozma · Nocturne Keeper',
            desc: '"Listen closely through the prism to the four celestial organ tones and mirror every sequence faithfully!"',
            buttonLabel: '🎵 Challenge Necrozma',
            scrollTarget: 'cathedral-echo-puzzle',
          },
          gardevoir: {
            title: '✨ Cantor Gardevoir · Keeper of Lore',
            desc: '"I chronicle Zulfan’s deepest production war stories in The Obsidian Grimoire—from Redis stampedes to OpenCV frame leaks."',
            buttonLabel: '📖 Read Grimoire',
            scrollTarget: 'cathedral-grimoire',
          },
          'war-stories-grimoire': {
            title: '📖 The Obsidian Grimoire (NW)',
            desc: 'Illuminated manuscript recording 4 battlefield software engineering rescues and architecture transformations.',
            buttonLabel: '📖 Open Grimoire',
            scrollTarget: 'cathedral-grimoire',
          },
          'confession-shrine': {
            title: '🕯️ Spirit Cleanse & Confession Shrine (NE)',
            desc: 'Cleanse cognitive stack traces and bestow a +50% speed blessing inside the Cathedral Relic Coffer!',
            buttonLabel: '🕯️ Open Spirit Shrine',
            scrollTarget: 'cathedral-relic-section',
          },
          'east-pews': {
            title: '🔔 Brass Cathedral Chimes (SE)',
            desc: 'Tuned cathedral chimes protecting the WebAudio Synthesis Blueprint and Dark Castle Seal Tracker.',
            buttonLabel: '🟣 Open Relic Coffer',
            scrollTarget: 'cathedral-relic-section',
          },
          'magma-core': {
            title: '🌋 Crimson Geothermal Reactor Core',
            desc: 'Overclocked dark-matter turbines threaten to melt the east ward. Balance all 3 valve sliders between 95%–100% for 5 seconds to claim the Seal of Ember!',
            buttonLabel: '⚡ Stabilize Reactor',
            scrollTarget: 'forge-reactor-game',
          },
          'tech-anvil': {
            title: '🔨 The Tech Stack Anvil (NW)',
            desc: 'Combine Core Engines and Target Realms to forge production architecture blueprints, latency budgets, and trade-offs.',
            buttonLabel: '🔨 Open Tech Anvil',
            scrollTarget: 'forge-tech-anvil',
          },
          machinedramon: {
            title: '🤖 Machinedramon · Forge Master',
            desc: '"SYSTEM ALERT: Geothermal pressure critical! Balance Coolant Flush, Magnetic Confinement, and Dampening Rods inside 95–100% Optimal Zone!"',
            buttonLabel: '⚡ Stabilize Core',
            scrollTarget: 'forge-reactor-game',
          },
          'telemetry-terminal': {
            title: '📊 Reactor Telemetry Console (NE)',
            desc: 'Streams live thermal flux waveforms, throughput ceilings, and forged memory latency budgets.',
            buttonLabel: '🔨 Forge Blueprint',
            scrollTarget: 'forge-tech-anvil',
          },
          charizard: {
            title: '🔥 Charizard · Smelting Ignition',
            desc: '"GRAAAH! Keep the blast furnace blazing hot—strike raw Rust & TensorRT code on the NW Tech Anvil!"',
            buttonLabel: '🔨 Ignite Anvil',
            scrollTarget: 'forge-tech-anvil',
          },
          groudon: {
            title: '🌋 Groudon · Tectonic Core Warden',
            desc: '"THE MAGMA PLATES RUMBLE! Channel geothermal output cleanly or summon +50% Overdrive Speed from the SE Relic Coffer."',
            buttonLabel: '🔋 Inspect Coffer',
            scrollTarget: 'forge-relic-section',
          },
          'forge-altar': {
            title: '⚙️ Chaos Turbine Core Pedestal',
            desc: 'Levitating geothermal gyroscope synchronizing every conduit across the Crimson Reactor Forge.',
            buttonLabel: '⚡ Tune Reactor',
            scrollTarget: 'forge-reactor-game',
          },
          'coolant-valves': {
            title: '❄️ Liquid Nitrogen Cryo Valves (SW)',
            desc: 'High-pressure cryogenic conduits feeding sub-zero coolant straight to the magma chamber.',
            buttonLabel: '⚡ Tune Coolants',
            scrollTarget: 'forge-reactor-game',
          },
          'plasma-batteries': {
            title: '🔋 Plasma Capacitor Vault & Coffer (SE)',
            desc: 'Activate +50% Geothermal Overdrive Sprint, unlock the Edge TensorRT Blueprint, and track your 4 Abyssal Seals.',
            buttonLabel: '🔋 Open Relic Coffer',
            scrollTarget: 'forge-relic-section',
          },
          'darkrai-throne': {
            title: '👑 Obsidian Nightmare Throne',
            desc: 'Darkrai awaits a challenger brave enough to resolve production system crises in tactical debugging combat.',
            buttonLabel: '⚔️ Start Shadow Trial',
            scrollTarget: 'manor-shadow-duel',
          },
          darkrai: {
            title: '🌑 Darkrai · Sovereign of Nightmares',
            desc: '"Show me your engineering resolve! Counter distributed locks, memory leaks, TensorRT bottlenecks, and cache stampedes to claim the Seal of Valor!"',
            buttonLabel: '⚔️ Duel Darkrai',
            scrollTarget: 'manor-shadow-duel',
          },
          giratina: {
            title: '🐉 Giratina · Distortion Rift Arbiter',
            desc: '"Through the Distortion World I witness every sub-pixel glitch and cache cascade. Inspect the Cursed Bug Gallery to purify the code!"',
            buttonLabel: '🖼️ View Bug Gallery',
            scrollTarget: 'manor-bug-gallery',
          },
          urshifu: {
            title: '🥋 Urshifu · Manor Sentinel of Valor',
            desc: '"Hmph! Channel Wicked Blow focus or claim my Valor Ward in the Relic Coffer to gain +50% movement speed across all Dark Castle wards!"',
            buttonLabel: '🥋 Open Relic Coffer',
            scrollTarget: 'manor-relic-section',
          },
          'crimson-altar': {
            title: '⚔️ Sunken Arena Duel Altar',
            desc: 'Crossed crimson blades consecrated for tactical system-design trials against Darkrai.',
            buttonLabel: '⚔️ Enter Duel',
            scrollTarget: 'manor-shadow-duel',
          },
          'bug-gallery-1': {
            title: '🖼️ Gallery of Cursed Bugs (NW)',
            desc: 'Exhibit I: The Floating-Point Phantom & Cache Stampede Hydra—complete with Cursed vs. Pure Code inspections.',
            buttonLabel: '🖼️ Inspect Exhibits',
            scrollTarget: 'manor-bug-gallery',
          },
          'bug-gallery-2': {
            title: '🖼️ The Render Ouroboros Exhibit (NE)',
            desc: 'Exhibit II: Unconditional 60fps render loops and zombie DOM listener leaks, fixed with Wake-on-Demand Governors.',
            buttonLabel: '🖼️ Inspect Code Diff',
            scrollTarget: 'manor-bug-gallery',
          },
          'blood-fireplace': {
            title: '🔥 Crimson Abyssal Hearth (SW)',
            desc: 'Spectral blue-crimson flames crackle softly beside the sanctuary hearth, restoring resolve for night debugging.',
            buttonLabel: '⚔️ Resume Shadow Duel',
            scrollTarget: 'manor-shadow-duel',
          },
          'demon-crenellations': {
            title: '🦇 Winged Gargoyle & Valor Safe (SE)',
            desc: 'A perched obsidian gargoyle guarding Darkrai’s Production Incident Runbook inside the sealed Valor vault.',
            buttonLabel: '🩸 Inspect Valor Relics',
            scrollTarget: 'manor-relic-section',
          },
          'clockwork-face': {
            title: '⏳ Grand Astronomical Chronometer',
            desc: 'Four interlocking brass gears bind this sapphire sanctum. Align all four to 12:00 to shatter the chains and earn the Seal of Eternity!',
            buttonLabel: '⚙️ Align Clockwork Gears',
            scrollTarget: 'vault-clockwork-section',
          },
          dialga: {
            title: '💎 Dialga · Sovereign of Time',
            desc: '"Temporal threads weave past launches into future systems. Align the four brass gears to unlock my Adamant Coffer, or explore the Time-Machine!"',
            buttonLabel: '⚙️ Synchronize Gears',
            scrollTarget: 'vault-clockwork-section',
          },
          celebi: {
            title: '🌿 Celebi · Time-Travel Envoy',
            desc: '"Bii! I drifted across the Forest of Time straight into the Grand Horologium! Step through Zulfan’s 4 Engineering Epochs with me!"',
            buttonLabel: '🕰️ Open Time-Machine',
            scrollTarget: 'vault-chronology-section',
          },
          chronomon: {
            title: '🕰️ Chronomon DM · Sovereign Time-Keeper',
            desc: '"Every epoch inside this vault is verified—from Huawei CyberSec & YOLOv11 Edge AI to custom 60 FPS TypeScript engines!"',
            buttonLabel: '🕰️ Inspect Chronology',
            scrollTarget: 'vault-chronology-section',
          },
          'time-capsule': {
            title: '🕰️ Celestial Orrery & Epoch Time-Capsule',
            desc: 'The glowing heart of the Sunken Astrolabe Pit, chronicling Muhammad Zulfan’s engineering eras across software, CV robotics, and 2D game worlds.',
            buttonLabel: '📜 Open Time-Capsule',
            scrollTarget: 'vault-chronology-section',
          },
          'gear-pedestal-1': {
            title: '⚙️ I. NW Sun-Gear Brass Foundry',
            desc: 'Steam-driven outer bronze ring that advances Gear I (+3h) and drives Gear II (+3h) in unison.',
            buttonLabel: '⚙️ Turn Sun Gear',
            scrollTarget: 'vault-clockwork-section',
          },
          'gear-pedestal-2': {
            title: '⏱️ II. NE Escapement Crystal Loom',
            desc: 'Synchronizes Escapement crystal oscillators cleanly across the orthogonal vault channels toward 12:00.',
            buttonLabel: '⚙️ Turn Escapement',
            scrollTarget: 'vault-clockwork-section',
          },
          'chrono-pendulum': {
            title: '🔔 SW Chronicle Library & Horologe',
            desc: 'Swings in sub-millisecond precision beside bound engineering journals, keeping temporal drift below 0.001ms.',
            buttonLabel: '📜 View Archives',
            scrollTarget: 'vault-chronology-section',
          },
          'temporal-coffer': {
            title: '🔐 SE Imperial Adamant Vault Safe',
            desc: 'Sealed by the 4-Gear Clockwork Lock. Unlock the Seal of Eternity to inspect Zulfan’s 2D Canvas Engine Blueprint & Time Relics!',
            buttonLabel: '🔓 Open Coffer',
            scrollTarget: 'vault-artifact-section',
          },
        };

        const item = actionMap[prop.id];
        if (engine.currentScene === 'dark-vault') {
          const waveColor =
            prop.id === 'celebi' ? '#34d399' : prop.id === 'clockwork-face' || prop.id === 'dialga' ? '#38bdf8' : '#fbbf24';
          triggerVaultChronoWave(
            prop.id === 'dialga'
              ? 'ROAR OF TIME!'
              : prop.id === 'celebi'
                ? 'TIME TRAVEL RIPPLE!'
                : 'CHRONO RESONANCE!',
            waveColor
          );
        } else if (engine.currentScene === 'dark-manor') {
          const waveColor =
            prop.id === 'giratina' ? '#a855f7' : prop.id === 'urshifu' ? '#fde047' : '#ef4444';
          triggerManorShadowWave(
            prop.id === 'darkrai'
              ? 'DARK VOID CHALLENGE!'
              : prop.id === 'giratina'
                ? 'SHADOW FORCE RIFT!'
                : prop.id === 'urshifu'
                  ? 'WICKED VALOR WARD!'
                  : 'VALOR RESONANCE!',
            waveColor
          );
        } else if (engine.currentScene === 'dark-cathedral') {
          const waveColor =
            prop.id === 'lunala' ? '#fde047' : prop.id === 'confession-shrine' ? '#38bdf8' : '#c084fc';
          triggerCathedralEchoWave(
            prop.id === 'lunala'
              ? 'MOONGEIST ECHO!'
              : prop.id === 'pipe-organ'
                ? 'HARMONIC CHORD!'
                : prop.id === 'confession-shrine'
                  ? 'SPIRIT CLEANSED!'
                  : 'ECHO RESONANCE!',
            waveColor
          );
        }
        if (item && engine.callbacks.onBubble) {
          engine.callbacks.onBubble(item.title, item.desc, [
            {
              label: item.buttonLabel,
              onClick: () => {
                const el = document.getElementById(item.scrollTarget);
                el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              },
            },
          ]);
        }
        engine.wake();
        return;
      }
    }

    if (engine.currentScene === 'tower') {
      const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
      const fy = engine.playerPos.y + DIRS[engine.playerDir].y;

      const openSpireView = (
        tab: 'climb' | 'radio' | 'vault' | 'show' | 'lounge',
        opts?: {
          startFloor?: number;
          startOverclock?: boolean;
          startEonSpar?: boolean;
          tuneZone?: string;
          speaker?: string;
          message?: string;
        }
      ) => {
        const stationMap: Record<'climb' | 'radio' | 'vault' | 'show' | 'lounge', string> = {
          climb: 'xurkitree',
          radio: 'server-rack',
          vault: 'career-terminal',
          show: 'enterprise-hub',
          lounge: 'lounge',
        };
        setHighlightedTowerStation(stationMap[tab]);
        window.dispatchEvent(new CustomEvent('town:set-panel-open', { detail: { open: true } }));
        window.dispatchEvent(
          new CustomEvent('tower:focus-section', {
            detail: {
              tab,
              startFloor: opts?.startFloor,
              startOverclock: opts?.startOverclock,
              startEonSpar: opts?.startEonSpar,
              tuneZone: opts?.tuneZone,
              speaker: opts?.speaker,
              message: opts?.message,
            },
          })
        );
      };

      // 6F Executive Sky Lounge Penthouse Room Interactions
      if (engine.towerRoom === 'lounge') {
        const lProp =
          (activeTarget ? TOWER_LOUNGE_PROPS.find((p) => p.id === activeTarget) : undefined) ||
          TOWER_LOUNGE_PROPS.find(
            (p) =>
              (fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
              (engine.playerPos.x >= p.x - 1 &&
                engine.playerPos.x <= p.x + p.w &&
                engine.playerPos.y >= p.y - 1 &&
                engine.playerPos.y <= p.y + p.h)
          );

        if (lProp) {
          const gs = gameStore.getState();
          if (lProp.id === 'lounge-exit') {
            sfx.door();
            engine.switchTowerRoom('lobby');
            return;
          }
          sfx.select();
          if (lProp.id === 'lounge-bar') {
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Barista Vera · 6F Sky Lounge',
                'Welcome above the clouds! Which signature Executive Sky Lounge pour would you like today?',
                [
                  {
                    label: 'Castelia Mocha Pour-Over (+50% Speed, 30s)',
                    onClick: () => {
                      engine.activateCoffeeBoost(30);
                      triggerTowerLoungeFx('brew', 'MOCHA +SPEED!');
                      sfx.confirm();
                    },
                  },
                  {
                    label: 'Max Ether Nitro Brew (+50% Speed, 45s)',
                    onClick: () => {
                      engine.activateCoffeeBoost(45);
                      triggerTowerLoungeFx('brew', 'NITRO +45s!');
                      sfx.confirm();
                    },
                  },
                  {
                    label: 'Sky Berry Matcha (Full Party Heal +5 Bond)',
                    onClick: () => {
                      gameStore.healAllParty();
                      gameStore.boostLeadFriendship(5);
                      triggerTowerLoungeFx('brew', 'PARTY HEALED!');
                      sfx.heal();
                    },
                  },
                ]
              );
            } else {
              engine.activateCoffeeBoost(30);
              triggerTowerLoungeFx('brew', 'MOCHA +SPEED!');
            }
          } else if (lProp.id === 'lounge-latios') {
            triggerTowerLoungeFx('latios', 'EON BLESSING!');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Latios · Eon Sky Guardian',
                `Latios hums a gentle telepathic chord across the clouds! (Spire Progress: ${gs.towerFloorCleared}/5F · Badge: ${gs.badges.includes('stratos') ? 'Cloud Stratos Earned' : 'Locked'})`,
                [
                  {
                    label: 'Receive Eon Jet-Stream (+60s Speed & Full Heal)',
                    onClick: () => {
                      engine.activateCoffeeBoost(60);
                      gameStore.healAllParty();
                      triggerTowerLoungeFx('latios', 'JET-STREAM!');
                      sfx.heal();
                    },
                  },
                  {
                    label: 'Eon Sky Spar (2v2 Full Battle)',
                    onClick: () => {
                      openSpireView('lounge', {
                        startEonSpar: true,
                        speaker: 'Latios (Eon Guardian)',
                        message: 'The stratosphere winds rise! Prepare for an Eon 2v2 Battle!',
                      });
                    },
                  },
                  {
                    label: 'Ask Latios to Follow',
                    onClick: () => {
                      engine.setActiveFollower('latios');
                      triggerTowerLoungeFx('latios', 'LATIOS JOINED!');
                      sfx.confirm();
                    },
                  },
                  {
                    label: 'Return to 1F & Challenge Next Spire Floor',
                    onClick: () => {
                      sfx.door();
                      engine.switchTowerRoom('lobby');
                      openSpireView('climb', {
                        startFloor: Math.min(5, gs.towerFloorCleared + 1),
                        speaker: 'Latios (Telepathy)',
                        message: 'May the stratosphere winds carry your Party to the 5F Apex!',
                      });
                    },
                  },
                ]
              );
            } else {
              engine.activateCoffeeBoost(60);
              gameStore.healAllParty();
              sfx.heal();
            }
          } else if (lProp.id === 'lounge-sofa') {
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'VIP Cloud Velvet Lounge',
                'Plush cobalt velvet sofas overlooking the sunset clouds, with fresh Poké-Puffs and warm pour-over coffee on the table.',
                [
                  {
                    label: 'Cozy Rest (Full Party HP + +5 All Party Bond)',
                    onClick: () => {
                      gameStore.healAllParty();
                      gameStore.boostAllPartyFriendship(5);
                      triggerTowerLoungeFx('rest', 'ALL +5 BOND!');
                      sfx.heal();
                    },
                  },
                  {
                    label: 'Relax with Buena’s Daily Radio Show',
                    onClick: () => {
                      triggerTowerLoungeFx('music', 'RADIO LIVE!');
                      openSpireView('show', {
                        speaker: 'VIP Sky Lounge',
                        message: 'Enjoy Goldenrod 8-bit Radio & Buena’s Daily Lucky Prize Draw from the VIP sofa!',
                      });
                    },
                  },
                ]
              );
            } else {
              gameStore.healAllParty();
              triggerTowerLoungeFx('rest', 'PARTY RESTED!');
            }
          } else if (lProp.id === 'lounge-telescope') {
            triggerTowerLoungeFx('vista', 'SKYLINE SCAN!');
            const swarmLabel = gs.activeBuffs.outbreakSpecies
              ? `${gs.activeBuffs.outbreakSpecies.toUpperCase()} active at ${gs.activeBuffs.outbreakZoneId || 'Town Wilds'}`
              : 'No Mass Outbreak currently broadcasting';
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Stratosphere Sky Telescope',
                `6F Vista over Zulfan’s Town — Spire: ${gs.towerFloorCleared}/5F cleared · Cloud Stratos Badge: ${gs.badges.includes('stratos') ? 'EARNED' : 'LOCKED'} · Overworld Radar: ${swarmLabel}.`,
                [
                  {
                    label: 'Scan Horizon in 6F Lounge Console',
                    onClick: () =>
                      openSpireView('lounge', {
                        speaker: 'Sky Telescope',
                        message: 'Run a Horizon Telemetry Scan or switch Penthouse Sky Windows!',
                      }),
                  },
                  {
                    label: 'Tune 6-Channel Mass Outbreak Swarms',
                    onClick: () =>
                      openSpireView('radio', {
                        speaker: 'Sky Telescope',
                        message: 'Select any Swarm frequency to broadcast rare wild Pokémon to Town tall grass!',
                      }),
                  },
                  {
                    label: 'Inspect Silph Vault & Key Chests',
                    onClick: () =>
                      openSpireView('vault', {
                        speaker: 'Sky Telescope',
                        message: 'Track 1F–5F Spire rewards including Exp. Share, Old Amber & Cloud Stratos Badge!',
                      }),
                  },
                ]
              );
            }
          } else if (lProp.id === 'lounge-jukebox') {
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Penthouse Hi-Fi Vinyl & Radio Deck',
                'Warm analog turntable wired into Goldenrod Radio Tower. Pick a rooftop vibe:',
                [
                  {
                    label: 'Spin Lo-Fi Penthouse Vinyl',
                    onClick: () => {
                      sfx.setBgmTheme('lofi');
                      if (!sfx.isBgmPlaying()) sfx.toggleBgm();
                      triggerTowerLoungeFx('music', 'LO-FI VINYL!');
                    },
                  },
                  {
                    label: 'Spin Golden Sunset Groove',
                    onClick: () => {
                      sfx.setBgmTheme('sunset');
                      if (!sfx.isBgmPlaying()) sfx.toggleBgm();
                      triggerTowerLoungeFx('music', 'SUNSET MIX!');
                    },
                  },
                  {
                    label: sfx.isBgmPlaying() ? 'Pause Penthouse Music' : 'Play Penthouse Radio',
                    onClick: () => {
                      const on = sfx.toggleBgm();
                      triggerTowerLoungeFx('music', on ? 'ON AIR!' : 'MUTED');
                    },
                  },
                  {
                    label: 'Open Full Radio Show & Daily Quiz',
                    onClick: () =>
                      openSpireView('show', {
                        speaker: 'Hi-Fi Vinyl Deck',
                        message: '6 Chiptune Radio Channels & Buena’s Daily Lucky Prize Draw are live!',
                      }),
                  },
                ]
              );
            }
          }
          engine.wake();
          return;
        }
        return;
      }

      const facingTowerDesk = fx >= 5 && fx <= 9 && fy >= 4 && fy <= 5 ? 'xurkitree' : null;
      const prop =
        (activeTarget ? TOWER_PROPS.find((p) => p.id === activeTarget) : undefined) ||
        (facingTowerDesk ? TOWER_PROPS.find((p) => p.id === facingTowerDesk) : undefined) ||
        TOWER_PROPS.find(
          (p) =>
            (fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
            (engine.playerPos.x >= p.x - 1 &&
              engine.playerPos.x <= p.x + p.w &&
              engine.playerPos.y >= p.y - 1 &&
              engine.playerPos.y <= p.y + p.h)
        );

      if (prop) {
        sfx.select();
        if (prop.kind !== 'exit') setHighlightedTowerStation(prop.id);
        const gs = gameStore.getState();
        if (prop.id === 'lounge') {
          sfx.door();
          engine.switchTowerRoom('lounge');
          return;
        } else if (prop.target.type === 'event' && prop.target.name) {
          if (prop.target.name === 'xurkitree' || prop.target.name === 'porygon') {
            engine.setTowerFloor('1F');
            const nextFloor = Math.min(5, gs.towerFloorCleared + 1);
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Xurkitree AI Host ⚡ (5F Apex Guardian)',
                `⚡ BZZZZT-KZZT! Welcome to Silph Spire (${gs.towerFloorCleared}/5F cleared)! Defeat floor guardians up to 5F Apex for the Exp. Share (3F), Old Amber (4F), and Cloud Stratos Badge (5F), or broadcast Overworld Swarms!`,
                [
                  {
                    label: `⚔️ Challenge Floor ${nextFloor}F Now`,
                    onClick: () =>
                      openSpireView('climb', {
                        startFloor: nextFloor,
                        speaker: 'Xurkitree AI Host',
                        message: `Elevator cleared for Floor ${nextFloor}F! Victory unlocks rare Silph treasures!`,
                      }),
                  },
                  {
                    label: '📡 Tune Radio Swarm Broadcasts',
                    onClick: () =>
                      openSpireView('radio', {
                        speaker: 'Xurkitree AI Host',
                        message: 'Pick any Channel (Pikachu, Dratini, Gible, Charmeleon) to trigger an Overworld Mass Outbreak!',
                      }),
                  },
                  {
                    label: '🏢 Walk Spire Stations Directory',
                    onClick: () => engine.openWingDirectoryMenu(),
                  },
                ]
              );
            } else {
              engine.callbacks.onDialogue('Xurkitree AI Host ⚡', [
                '⚡ BZZZT-KZZT! Welcome to Silph Spire! Climb 1F–5F for the Exp. Share & Cloud Stratos Badge, or broadcast Radio Swarms!',
              ]);
            }
          } else if (prop.target.name === 'robotics-bay') {
            engine.setTowerFloor('2F');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Rotom Relay Bay · 2F Station ⚡',
                `Magnetic coil & Rotom plasma chamber! Guard Magnemite (1F → 3× Ultra Ball) & Spark Rotom (2F → 2× Hyper Potion) test your Party's speed. Cleared: ${gs.towerFloorCleared}/5F.`,
                [
                  {
                    label: '⚡ Battle 2F Spark Rotom (Lv.14)',
                    onClick: () =>
                      openSpireView('climb', {
                        startFloor: 2,
                        speaker: 'Spark Rotom',
                        message: '2F Relay active! Clear Spark Rotom to open the 2× Hyper Potion chest!',
                      }),
                  },
                  {
                    label: '▲ Open 5F Spire Floor Selector',
                    onClick: () =>
                      openSpireView('climb', {
                        speaker: 'Rotom Relay Bay',
                        message: 'Choose any unlocked Spire floor from 1F to 5F to battle!',
                      }),
                  },
                  {
                    label: '⚙️ Tune Rotom Relay Module',
                    onClick: () =>
                      openSpireView('lounge', {
                        speaker: 'Rotom Relay Bay',
                        message: 'Swap between Plasma, Heat, Wash, Frost, or Mow Rotom forms for +12% move power!',
                      }),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'zeph-guard') {
            engine.setTowerFloor('5F');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Cyber Guard Zeph · Silph Tech Security 🛡️',
                `Reporting from 1F Server Spine! Overclock Record: Wave ${gs.towerOverclockBest || 0} · Available BP: ${gs.bp || 0} · Cleared Floors: ${gs.towerFloorCleared}/5F.`,
                [
                  {
                    label: '⚡ Launch 6F+ Overclock Simulation',
                    onClick: () =>
                      openSpireView('climb', {
                        startOverclock: true,
                        speaker: 'Guard Zeph',
                        message: 'Activating 6F+ Overclock gauntlet simulation for endless BP & XP!',
                      }),
                  },
                  {
                    label: '★ Open Silph BP Tech Counter',
                    onClick: () =>
                      openSpireView('vault', {
                        speaker: 'Guard Zeph',
                        message: 'Redeem your Battle Points (BP) for Ultra Balls, Stones, Old Amber & Master Balls!',
                      }),
                  },
                  {
                    label: '⚙️ Tune Rotom Relay Module',
                    onClick: () =>
                      openSpireView('lounge', {
                        speaker: 'Guard Zeph',
                        message: 'Configure your Rotom Relay form for a +12% Spire combat type boost!',
                      }),
                  },
                ]
              );
            } else {
              engine.callbacks.onDialogue('Guard Zeph 🛡️', [
                `Cleared ${gs.towerFloorCleared}/5F · Overclock Best: W${gs.towerOverclockBest || 0} · BP: ${gs.bp || 0}.`,
              ]);
            }
          } else if (prop.target.name === 'server-rack') {
            engine.setTowerFloor('3F');
            const swarmInfo = gs.activeBuffs.outbreakSpecies
              ? `Currently broadcasting ${gs.activeBuffs.outbreakSpecies.toUpperCase()} @ ${gs.activeBuffs.outbreakZoneId}!`
              : 'No Radio Swarm frequency currently tuned.';
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Silph Radio Array · 3F Core 📡',
                `Broadcasts Mass Outbreak signals across Zulfan's Town and guards the 3F Exp. Share Vault! ${swarmInfo}`,
                [
                  {
                    label: '📡 Tune Radio Swarm Channels',
                    onClick: () =>
                      openSpireView('radio', {
                        speaker: 'Silph Radio Array',
                        message: 'Broadcast any Channel below to summon rare Pokémon swarms across Overworld grass zones!',
                      }),
                  },
                  {
                    label: '⚔️ Challenge 3F Cyber Porygon2 (Exp. Share)',
                    onClick: () =>
                      openSpireView('climb', {
                        startFloor: 3,
                        speaker: 'Cyber Porygon2',
                        message: 'Defeat 3F Core Cyber Porygon2 to claim the Exp. Share Key Item!',
                      }),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'career-terminal') {
            engine.setTowerFloor('4F');
            const hasExp = gs.keyItems.includes('exp_share');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Silph Vault & Elevator Terminal 🔑',
                `Vault Inventory: Exp. Share (${hasExp ? 'ACTIVE' : 'Locked at 3F'}) · 4F Skydeck Chest (Old Amber Fossil) · 5F Apex Summit (Cloud Stratos Badge).`,
                [
                  {
                    label: '★ Open Silph Treasure Vault',
                    onClick: () =>
                      openSpireView('vault', {
                        speaker: 'Silph Vault Terminal',
                        message: `Checked ${gs.towerFloorCleared}/5 Spire treasure chests unlocked so far!`,
                      }),
                  },
                  {
                    label: '⚔️ Ride Elevator to 4F/5F',
                    onClick: () =>
                      openSpireView('climb', {
                        startFloor: Math.min(5, Math.max(4, gs.towerFloorCleared + 1)),
                        speaker: 'Silph Elevator',
                        message: 'Riding express elevator up toward 4F Skydeck & 5F Apex!',
                      }),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'comms-crest') {
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                '📡 Silph Spire Skylight & Elevator Status',
                `Active Sensor: ${engine.activeTowerFloor} · Cleared Floors: ${gs.towerFloorCleared}/5F · Stratos Badge: ${gs.badges.includes('stratos') ? 'EARNED' : 'LOCKED'}.`,
                [
                  {
                    label: '▲ Open 5F Spire Elevator Panel',
                    onClick: () =>
                      openSpireView('climb', {
                        speaker: 'Silph Spire HQ',
                        message: 'Select any unlocked floor guardian to advance toward 5F Apex Boss Xurkitree!',
                      }),
                  },
                  {
                    label: '📡 Open Radio Swarm Tuner',
                    onClick: () =>
                      openSpireView('radio', {
                        speaker: 'Radio Operator',
                        message: 'Tune a Mass Outbreak frequency to lure rare wild Pokémon!',
                      }),
                  },
                ]
              );
            } else {
              engine.callbacks.onDialogue('Silph Spire HQ', [
                `Cleared ${gs.towerFloorCleared}/5 floors! Climb to 5F Apex to challenge Boss Xurkitree.`,
              ]);
            }
          } else if (prop.target.name === 'holo-architecture') {
            engine.setTowerFloor('5F');
            openSpireView('vault', {
              speaker: 'Silph Vault Holotable',
              message: `Cloud Stratos Badge: ${gs.badges.includes('stratos') ? 'EARNED!' : 'Defeat 5F Boss Xurkitree to unlock!'}`,
            });
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                '🏆 Apex Summit Holotable · Cloud Stratos Badge',
                `Tracks your 5-Floor Silph Spire climb (${gs.towerFloorCleared}/5F). Defeat Boss Xurkitree on 5F Apex to claim the Cloud Stratos Badge + ₽1,200 + 20 BP!`,
                [
                  {
                    label: '★ View All 5 Vault Chests',
                    onClick: () =>
                      openSpireView('vault', {
                        speaker: 'Apex Holotable',
                        message: 'Inspecting all 5 Silph Vault chests & Stratos Badge rewards.',
                      }),
                  },
                  {
                    label: '⚡ Challenge 5F Boss Xurkitree',
                    onClick: () =>
                      openSpireView('climb', {
                        startFloor: 5,
                        speaker: 'Boss Xurkitree',
                        message: '5F Apex Summit! Prove your strength to win the Cloud Stratos Badge!',
                      }),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'enterprise-hub') {
            engine.setTowerFloor('3F');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                '🛰️ Outbreak Radar & PokéGear Radio Console',
                'Direct Overworld radar transmitter! Summon wild Pikachu, Dratini, Gible, Charmeleon, Eevee, or Riolu swarms — or tune Goldenrod Radio Show!',
                [
                  {
                    label: '⚡ Broadcast Channel 101: Pikachu Swarm',
                    onClick: () => openSpireView('radio', { tuneZone: 'route-201' }),
                  },
                  {
                    label: '🦊 Broadcast Channel 515: Eevee Swarm (Ilex)',
                    onClick: () => openSpireView('radio', { tuneZone: 'ilex-twinleaf' }),
                  },
                  {
                    label: '📡 Open Full 6-Channel Radio Swarm Tuner',
                    onClick: () =>
                      openSpireView('radio', {
                        speaker: 'Outbreak Radar',
                        message: 'Pick any of the 6 Overworld channels to summon rare wild swarms!',
                      }),
                  },
                  {
                    label: '♫ Open Radio Show (BGM + Daily Lucky Draw)',
                    onClick: () =>
                      openSpireView('show', {
                        speaker: 'Goldenrod Radio Studio',
                        message: 'Spin Buena’s Daily Lucky Draw & tune live 8-bit chiptune stations!',
                      }),
                  },
                ]
              );
            }
          } else {
            document.dispatchEvent(new CustomEvent(`town:${prop.target.name}`));
          }
        } else if (prop.target.type === 'note' && prop.target.text) {
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(prop.label, prop.target.text);
          } else {
            engine.callbacks.onDialogue(prop.label, [prop.target.text]);
          }
        } else if (prop.target.type === 'place' && prop.target.id) {
          if (prop.target.id === 'town') {
            engine.exitCurrentSceneToTown();
          } else {
            sfx.door();
            engine.callbacks.onNavigate(`/${prop.target.id}`);
          }
        }
        engine.wake();
      }
      return;
    }

    if (engine.currentScene === 'cafe') {
      const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
      const fy = engine.playerPos.y + DIRS[engine.playerDir].y;

      // Over-the-counter WASD interaction: standing at y=6 facing Espresso Bar (y=5) connects directly to Barista, Marquee, or Alcremie!
      let counterOverPropId: string | null = null;
      if (!activeTarget && engine.playerPos.y === 6 && engine.playerDir === 'up' && fy === 5) {
        if (fx >= 5 && fx <= 6) counterOverPropId = 'barista';
        else if (fx === 7) counterOverPropId = 'cafe-marquee';
        else if (fx >= 8 && fx <= 9) counterOverPropId = 'alcremie';
      }

      const prop =
        (activeTarget ? CAFE_PROPS.find((p) => p.id === activeTarget) : undefined) ||
        (counterOverPropId ? CAFE_PROPS.find((p) => p.id === counterOverPropId) : undefined) ||
        CAFE_PROPS.find((p) => fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
        CAFE_PROPS.find(
          (p) =>
            engine.playerPos.x >= p.x - 1 &&
            engine.playerPos.x <= p.x + p.w &&
            engine.playerPos.y >= p.y - 1 &&
            engine.playerPos.y <= p.y + p.h
        );

      const openCafeView = (tab: 'menu' | 'brew' | 'lounge' | 'jukebox') => {
        const spotMap: Record<'menu' | 'brew' | 'lounge' | 'jukebox', string> = {
          menu: 'barista',
          brew: 'roast-board',
          lounge: 'vip-booth',
          jukebox: 'vinyl-jukebox',
        };
        setHighlightedCafeStation(spotMap[tab]);
        window.dispatchEvent(new CustomEvent('cafe:focus-section', { detail: { tab } }));
      };

      const claimAlcremieDailyTreat = () => {
        const gsNow = gameStore.getState();
        if (gsNow.party.length === 0) {
          sfx.bump();
          engine.callbacks.onBubble?.(
            'Alcremie 🍓',
            'Alcre-cremie! You need at least 1 Pokémon in your Party first before enjoying my Sweet Treat! Visit Professor Zulfan at the Lab to pick your starter.'
          );
          return;
        }
        const today = new Date().toISOString().slice(0, 10);
        const claimed = (() => {
          try {
            return localStorage.getItem('pokecafe_alcremie_treat') === today;
          } catch {
            return false;
          }
        })();
        if (claimed) {
          sfx.blip();
          engine.callbacks.onBubble?.(
            'Alcremie 🍓',
            "Alcre-cremie~! Today's free strawberry whip treat has already been claimed! Order a Castelia Cone or Alcremie Parfait from the Café Menu anytime!"
          );
          return;
        }
        try {
          localStorage.setItem('pokecafe_alcremie_treat', today);
        } catch {
          // ignore quota
        }
        gameStore.healAllParty();
        const bondGain = gsNow.keyItems.includes('soothe_bell') ? 30 : 15;
        const newBond = gameStore.boostLeadFriendship(15);
        sfx.heal();
        triggerCafeBrewAnimation(`ALCREMIE TREAT! +${bondGain} BOND`, 'alcremie');
        engine.callbacks.onBubble?.(
          'Alcremie Sweet Treat 🍓✨',
          `Alcre-cremie~! Entire Party healed to 100% HP and Lead Friendship increased by +${bondGain} (now ${newBond}/255) for FREE!`
        );
      };

      if (prop) {
        sfx.select();
        const gs = gameStore.getState();

        if (prop.target.type === 'event' && prop.target.name) {
          if (prop.target.name === 'cafe-marquee') {
            sfx.martChime();
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Pokémon Café & Vinyl Lounge ☕',
                `Wallet: ₽${gs.pokedollars} · Loyalty Stamps: ${gs.cafeLoyaltyStamps % 5}/5${gs.cafeLoyaltyStamps >= 5 ? ' (FREE VOUCHER READY!)' : ''} · Lead Bond: ${gs.party[0]?.friendship ?? '—'}. Order stackable buffs, brew Pour-Over drinks, or spin 8-bit Lo-Fi Vinyl!`,
                [
                  { label: '🍰 Open Café Menu & Buffs', onClick: () => openCafeView('menu') },
                  { label: '☕ Open Pour-Over Brew Lab', onClick: () => openCafeView('brew') },
                  { label: '🛋️ Open VIP Partner Lounge', onClick: () => openCafeView('lounge') },
                  { label: '🎵 Open Lo-Fi Vinyl Jukebox', onClick: () => openCafeView('jukebox') },
                ]
              );
            }
          } else if (prop.target.name === 'barista') {
            sfx.espressoBrew();
            triggerCafeBrewAnimation('WELCOME TO CAFÉ!', 'espresso');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Barista Rio · Pokémon Café ☕',
                'Welcome to the Pokémon Café! Every 5 orders earns a FREE Barista Drink Voucher, and buff brews now stack up to 30 minutes!',
                [
                  { label: '🍰 Open Café Menu & Deals', onClick: () => openCafeView('menu') },
                  { label: '☕ Craft Drinks in Brew Lab', onClick: () => openCafeView('brew') },
                  { label: '🍓 Greet Alcremie (Free Treat)', onClick: () => engine.walkToObject('alcremie') },
                ]
              );
            }
          } else if (prop.target.name === 'alcremie') {
            sfx.heal();
            triggerCafeBrewAnimation('ALCREMIE SWEET CHARM!', 'alcremie');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Alcremie · Pokémon Patisserie Mascot 🍓',
                '"Alcre-cremie~!" Alcremie twirls joyfully, dusting sweet strawberry cream! Claim your free Alcremie Daily Treat (+15 Bond & Full Heal) or check Evolution Bond in VIP Lounge!',
                [
                  { label: '🍓 Claim Daily Alcremie Treat (Free!)', onClick: claimAlcremieDailyTreat },
                  { label: '🍰 Open Café Menu & Parfaits', onClick: () => openCafeView('menu') },
                  { label: '🛋️ Check Party Bond in VIP Lounge', onClick: () => openCafeView('lounge') },
                ]
              );
            }
          } else if (prop.target.name === 'vinyl-jukebox') {
            sfx.discSpin();
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Lo-Fi Vinyl Jukebox · 33⅓ RPM 🎵',
                'Spin 6 official 8-bit vinyl records with live 16-bar Pixel Spectrum visualizer directly inside the Pokémon Café!',
                [
                  { label: '🎵 Open Vinyl Jukebox Player', onClick: () => openCafeView('jukebox') },
                  {
                    label: '☕ Spin Lo-Fi Café Beats Now',
                    onClick: () => {
                      sfx.playTrack('lofi');
                      window.dispatchEvent(new CustomEvent('town:bgm-toggled', { detail: { enabled: true } }));
                      triggerCafeBrewAnimation('NOW PLAYING: LO-FI!', 'vinyl');
                    },
                  },
                ]
              );
            }
          } else if (prop.target.name === 'pastry-case') {
            sfx.martChime();
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Castelia Cone & Alcremie Parfait Showcase 🍦',
                'Unova & Galar sweet specialties: Castelia Cone (₽180 · Full Heal +25 Bond), Alcremie Parfait (₽420 · +35 Bond +15 Cute), and Galar Camp Curry (₽380 · +45 XP)! Plus 1 Daily 25% OFF Special!',
                [
                  { label: '🍰 Order from Café Menu', onClick: () => openCafeView('menu') },
                  { label: '🍓 Greet Alcremie', onClick: () => engine.walkToObject('alcremie') },
                ]
              );
            }
          } else if (prop.target.name === 'roast-board') {
            sfx.espressoBrew();
            triggerCafeBrewAnimation('COPPER ROAST LAB!', 'roast');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Copper Roast Lab & Pour-Over Bar 🫘',
                'Play the 3-stage Pour-Over Timing Mini-Game to brew House Pour-Over (free 5×/day), Oran Berry Tonic, or Sitrus Starlight Blend using Berries from the Garden!',
                [
                  { label: '☕ Launch Pour-Over Brew Lab', onClick: () => openCafeView('brew') },
                  { label: '⚡ Open Café Buff Menu', onClick: () => openCafeView('menu') },
                ]
              );
            }
          } else if (prop.target.name === 'chalkboard-menu') {
            sfx.select();
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Pokémon Café Daily Specials Board 📋',
                'Check today’s rotating 25% OFF Featured Special, track your 5-Stamp Barista Loyalty Card, and stack XP/Shiny/Speed buffs up to 30m!',
                [
                  { label: '🍰 Open Order Menu & Deal', onClick: () => openCafeView('menu') },
                  { label: '☕ Open Pour-Over Brew Lab', onClick: () => openCafeView('brew') },
                ]
              );
            }
          } else if (prop.target.name === 'vip-booth') {
            sfx.heal();
            triggerCafeBrewAnimation('VIP COZY LOUNGE!', 'lounge');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'VIP Partner Lounge · Friendship Table 🛋️',
                'Rest with your entire Party (+10 Bond to everyone 1×/day!) and track Friendship Evolution progress for Pichu, Riolu, Togepi, Eevee, Lucario & Gardevoir!',
                [
                  { label: '🛋️ Open VIP Lounge & Bond Tab', onClick: () => openCafeView('lounge') },
                  { label: '🍓 Claim Daily Alcremie Treat', onClick: claimAlcremieDailyTreat },
                ]
              );
            }
          } else if (prop.target.name === 'craft-tap') {
            sfx.espressoBrew();
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Honey Tea & Berry Speed Elixir Tap 🍹',
                'Pour fresh Berry Nitro (+25s free Speed Boost for exploring town!), brew Berry Tonics in the Brew Lab, or order Honey Chamomile Tea!',
                [
                  {
                    label: '⚡ Sip Berry Nitro (Free · 25s Speed)',
                    onClick: () => {
                      sfx.espressoBrew();
                      engine.activateCoffeeBoost(25);
                      triggerCafeBrewAnimation('BERRY NITRO! +25s SPEED', 'roast');
                    },
                  },
                  { label: '☕ Craft Berry Brews in Lab', onClick: () => openCafeView('brew') },
                  { label: '🍰 Open Full Café Menu', onClick: () => openCafeView('menu') },
                ]
              );
            }
          }
        } else if (prop.target.type === 'place' && prop.target.id) {
          if (prop.target.id === 'town') {
            engine.exitCurrentSceneToTown();
          } else {
            sfx.door();
            engine.callbacks.onNavigate(`/${prop.target.id}`);
          }
        }
        engine.wake();
      }
      return;
    }

    if (engine.currentScene === 'arena') {
      const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
      const fy = engine.playerPos.y + DIRS[engine.playerDir].y;
      const prop =
        (activeTarget ? ARENA_PROPS.find((p) => p.id === activeTarget) : undefined) ||
        ARENA_PROPS.find((p) => fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
        ARENA_PROPS.find(
          (p) =>
            engine.playerPos.x >= p.x - 1 &&
            engine.playerPos.x <= p.x + p.w &&
            engine.playerPos.y >= p.y - 1 &&
            engine.playerPos.y <= p.y + p.h
        );

      const openArenaView = (
        tab: 'battle' | 'raids' | 'armory' | 'shop' | 'victors',
        opts?: { mode?: 'league' | 'tower' | 'boss'; bossId?: string; speaker?: string; message?: string }
      ) => {
        const spotMap: Record<'battle' | 'raids' | 'armory' | 'shop' | 'victors', string> = {
          battle: 'mewtwo-boss',
          raids: 'algorithm-dojo',
          armory: 'battle-terminal',
          shop: 'referee-dan',
          victors: 'trophy-vault',
        };
        setHighlightedArenaStation(spotMap[tab]);
        window.dispatchEvent(new CustomEvent('town:set-panel-open', { detail: { open: true } }));
        window.dispatchEvent(
          new CustomEvent('arena:focus-section', {
            detail: { tab, mode: opts?.mode, bossId: opts?.bossId, speaker: opts?.speaker, message: opts?.message },
          })
        );
      };

      if (prop) {
        sfx.select();
        if (prop.target.type === 'event' && prop.target.name) {
          if (prop.target.name === 'mewtwo-boss') {
            sfx.encounter();
            triggerArenaBattleAnimation('IMPERIAL PSYSTRIKE!', '#f59e0b', 'boss', 'mewtwo-boss');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Grand Champion Mewtwo · Imperial Tribune 👑',
                'MEWTWO (Telepathy): "Step onto the Colosseum sand! Defeat Tyranitar, Garchomp, and me in the 3-round League Gauntlet to claim the Tactical Badge, +₽1,500, +25 BP, & Hall of Fame glory!"',
                [
                  {
                    label: '⚔️ Start League Gauntlet (3 Rounds)',
                    onClick: () =>
                      openArenaView('battle', {
                        mode: 'league',
                        speaker: 'Champion Mewtwo',
                        message: 'Round 1 begins! Defeat Tyranitar, Garchomp, and Mewtwo in succession!',
                      }),
                  },
                  {
                    label: '🏆 Open Hall of Victors & Records',
                    onClick: () =>
                      openArenaView('victors', {
                        speaker: 'Champion Mewtwo',
                        message: 'Inspect your Tactical Badge progress, Battle Tower streak, and Hall of Fame runs.',
                      }),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'lucario-coach') {
            const gsNow = gameStore.getState();
            if (gsNow.party.length === 0) {
              sfx.bump();
              engine.callbacks.onBubble?.(
                'Lanista Lucario · Battle Coach 🥊',
                '"Pick your Starter Pokémon at Professor\'s Lab (/lab) before stepping into the Colosseum pit! Once your Party is ready, I will channel Aura Heal anytime you need it."'
              );
            } else {
              const needsHeal = gsNow.party.some((p) => p.hp < p.maxHp);
              sfx.heal();
              if (needsHeal) {
                gameStore.healAllParty();
                engine.callbacks.onRefill();
                triggerArenaBattleAnimation('LANISTA AURA HEAL! 100% HP', '#38bdf8', 'heal', 'lucario-coach');
              } else {
                const todayKey = `arena_lucario_pep:${new Date().toISOString().slice(0, 10)}`;
                let pepped = false;
                try {
                  if (localStorage.getItem(todayKey) !== '1') {
                    localStorage.setItem(todayKey, '1');
                    gameStore.boostAllPartyFriendship(4);
                    pepped = true;
                  }
                } catch {
                  // ignore storage errors
                }
                triggerArenaBattleAnimation(pepped ? 'AURA PEP TALK! +BOND' : 'AURA STEADY!', '#38bdf8', 'heal', 'lucario-coach');
              }
              if (engine.callbacks.onBubble) {
                engine.callbacks.onBubble(
                  'Lanista Lucario · Battle Coach 🥊',
                  needsHeal
                    ? '"Your Aura burns steady!" Lucario restored your entire Party to 100% HP! Step into the Battle Pit or inspect Obelisk Combat Runes.'
                    : '"Your Party is already at 100% HP and brimming with fighting spirit!" Swap your Lead in Battle Pit or inspect your Obelisk EV Runes.',
                  [
                    {
                      label: '⚔️ Open Battle Pit',
                      onClick: () =>
                        openArenaView('battle', {
                          speaker: 'Lanista Lucario',
                          message: 'Your Party is ready for battle! Pick League Gauntlet or Battle Tower above.',
                        }),
                    },
                    {
                      label: '🛡️ Inspect Obelisk Combat Runes',
                      onClick: () => {
                        engine.walkToObject('stat-radar');
                        openArenaView('victors', {
                          speaker: 'Lanista Lucario',
                          message: 'Checking your Party EV bonuses etched on the Obelisk Runes.',
                        });
                      },
                    },
                  ]
                );
              }
            }
          } else if (prop.target.name === 'referee-dan') {
            sfx.select();
            triggerArenaBattleAnimation('FRONTIER RULES SANCTIONED!', '#dc2626', 'bp', 'referee-dan');
            const gs = gameStore.getState();
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Legatus Arbiter · Chief Colosseum Judge 📯',
                `"Official Battle Frontier Rules: fight with STAB +25%, two-way Type Matchups, and Bag Medicine Picker (${gs.bp} BP banked, Best Streak: ${gs.arenaStreakBest} Win)."`,
                [
                  {
                    label: '★ Redeem BP at Frontier Counter',
                    onClick: () =>
                      openArenaView('shop', {
                        speaker: 'Frontier Attendant',
                        message: `You currently have ${gs.bp} BP. Redeem Rare Candy, Full Restore, Revive, Evolution Stones, or Master Ball!`,
                      }),
                  },
                  {
                    label: '⚔️ Enter Battle Pit',
                    onClick: () =>
                      openArenaView('battle', {
                        speaker: 'Legatus Arbiter',
                        message: 'Step forward and pick League Gauntlet or Battle Tower!',
                      }),
                  },
                  {
                    label: '📖 Open Battle Book (Types & Mechanics)',
                    onClick: () =>
                      window.dispatchEvent(
                        new CustomEvent('town:open-battle-book', { detail: { tab: 'mechanics' } })
                      ),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'battle-terminal') {
            sfx.confirm();
            triggerArenaBattleAnimation('ARMORY FORGE READY!', '#ef4444', 'clash', 'battle-terminal');
            const gs = gameStore.getState();
            const lead = gs.party[0];
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Colosseum Armory & Lead Bench ⚔️',
                lead
                  ? `Forged blades and Battle Frontier gear! Your Lead ${lead.nickname || lead.name} (Lv.${lead.level}) stands ready with ${lead.moves.length} moves equipped.`
                  : 'No Pokémon in your Party yet! Visit Professor\'s Lab (/lab) to pick your Starter before stepping onto the sand.',
                lead
                  ? [
                      {
                        label: '⚡ Open Armory (Relics, Terrain & Bounty)',
                        onClick: () =>
                          openArenaView('armory', {
                            speaker: 'Colosseum Armory',
                            message: 'Forge held Frontier Relics, switch Battlefield Terrain, and check today’s Frontier Bounty!',
                          }),
                      },
                      {
                        label: '⚔️ Enter League Gauntlet Now',
                        onClick: () =>
                          openArenaView('battle', {
                            mode: 'league',
                            speaker: 'Colosseum Armory',
                            message: `${lead.nickname || lead.name} enters Round 1 of the League Gauntlet!`,
                          }),
                      },
                      {
                        label: '🐾 Swap Lead in Battle Pit',
                        onClick: () =>
                          openArenaView('battle', {
                            speaker: 'Colosseum Armory',
                            message: 'Click any Party partner badge to promote them to Active Lead before battling.',
                          }),
                      },
                    ]
                  : [
                      {
                        label: '🔬 Visit Professor\'s Lab (/lab)',
                        onClick: () => {
                          sfx.door();
                          engine.callbacks.onNavigate('/lab');
                        },
                      },
                    ]
              );
            }
          } else if (prop.target.name === 'algorithm-dojo') {
            sfx.select();
            triggerArenaBattleAnimation('TOWER & BOSS GATE OPEN!', '#d97706', 'boss', 'algorithm-dojo');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Tower & Boss Raid Gate 🦁',
                'Beyond these iron portcullis bars await endless Battle Tower Streak challengers (+15 BP per win) and selectable Legendary Boss Raids (Groudon, Darkrai, Rayquaza, & Apex Arceus)!',
                [
                  {
                    label: '🗼 Start Battle Tower Streak (+15 BP)',
                    onClick: () =>
                      openArenaView('battle', {
                        mode: 'tower',
                        speaker: 'Tower Arbiter',
                        message: 'Battle Tower Streak started! Every consecutive win raises foe levels and pays +15 BP!',
                      }),
                  },
                  {
                    label: '👑 Choose Legendary Boss Raid',
                    onClick: () =>
                      openArenaView('raids', {
                        speaker: 'Raid Herald',
                        message: 'Select which Legendary Raid Boss to challenge in the Colosseum Pit!',
                      }),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'trophy-vault') {
            sfx.heal();
            triggerArenaBattleAnimation('HALL OF VICTORS SALUTE!', '#fbbf24', 'victory', 'trophy-vault');
            const gs = gameStore.getState();
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Hall of Victors · Marble Pedestals 🏆',
                `Tactical Badge: ${gs.badges.includes('tactical') ? 'EARNED' : 'LOCKED'} · Best Tower Streak: ${gs.arenaStreakBest} Win · Bosses Slain: ${gs.defeatedRaidBosses.length}/6 · Hall of Fame Runs: ${gs.hallOfFame.length}. Claim Frontier Symbols inside the Victors tab!`,
                [
                  {
                    label: '👑 Open Hall of Fame Plaque',
                    onClick: () => window.dispatchEvent(new CustomEvent('town:open-hall-of-fame')),
                  },
                  {
                    label: '🏆 Inspect Victors & Records Tab',
                    onClick: () =>
                      openArenaView('victors', {
                        speaker: 'Hall of Victors',
                        message: 'Reviewing Colosseum records, Frontier Rank, Boss Raid seals, and Hall of Fame runs.',
                      }),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'stat-radar') {
            sfx.select();
            triggerArenaBattleAnimation('OBELISK EV RUNES AWAKENED!', '#f59e0b', 'rune', 'stat-radar');
            const gs = gameStore.getState();
            const lead = gs.party[0];
            if (engine.callbacks.onBubble) {
              if (!lead) {
                engine.callbacks.onBubble(
                  'Obelisk of Mars · Party Combat Runes 🛡️',
                  'The ancient runes await your first Partner! Visit Professor\'s Lab (/lab) to choose your starter Pokémon.'
                );
              } else {
                const ev = lead.evBonus || { hp: 0, atk: 0, crit: 0 };
                engine.callbacks.onBubble(
                  'Obelisk of Mars · Party Combat Runes 🛡️',
                  `Runes reading ${lead.nickname || lead.name} (Lv.${lead.level}): HP EV +${ev.hp}/60 · ATK EV +${ev.atk}/30 · CRIT EV +${ev.crit}/25%. Train higher Effort Values at Cascade Dojo (/dev) to boost Colosseum damage!`,
                  [
                    {
                      label: '🛡️ View Combat Runes Panel',
                      onClick: () =>
                        openArenaView('victors', {
                          speaker: 'Obelisk of Mars',
                          message: `Live EV bonuses displayed for ${lead.nickname || lead.name}.`,
                        }),
                    },
                    {
                      label: '🥋 Travel to Cascade Dojo (/dev)',
                      onClick: () => {
                        sfx.door();
                        engine.callbacks.onNavigate('/dev');
                      },
                    },
                    {
                      label: '🐾 Open Party Weakness Scanner',
                      onClick: () =>
                        window.dispatchEvent(
                          new CustomEvent('town:open-battle-book', { detail: { tab: 'party' } })
                        ),
                    },
                  ]
                );
              }
            }
          }
        } else if (prop.target.type === 'place' && prop.target.id) {
          if (prop.target.id === 'town') {
            engine.exitCurrentSceneToTown();
          } else {
            sfx.door();
            engine.callbacks.onNavigate(`/${prop.target.id}`);
          }
        }
        engine.wake();
      }
      return;
    }

    if (engine.currentScene === 'garden') {
      const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
      const fy = engine.playerPos.y + DIRS[engine.playerDir].y;
      const prop =
        (activeTarget ? GARDEN_PROPS.find((p) => p.id === activeTarget) : undefined) ||
        GARDEN_PROPS.find(
          (p) =>
            (fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
            (engine.playerPos.x >= p.x - 1 &&
              engine.playerPos.x <= p.x + p.w &&
              engine.playerPos.y >= p.y - 1 &&
              engine.playerPos.y <= p.y + p.h)
        );

      const openGardenView = (tab: 'farm' | 'blender' | 'poffin' | 'dex' | 'guild', plotIdx?: number) => {
        const bedSlot = typeof plotIdx === 'number' ? plotIdx % 3 : 0;
        const stationMap: Record<string, string> = {
          farm: bedSlot === 1 ? 'plot-sitrus' : bedSlot === 2 ? 'plot-cheri' : 'plot-oran',
          blender: 'berry-blender',
          poffin: 'botanical-desk',
          dex: 'sakura-shrine',
          guild: 'grower-hana',
        };
        if (stationMap[tab]) setHighlightedGardenStation(stationMap[tab]);
        window.dispatchEvent(new CustomEvent('garden:focus-section', { detail: { tab, plotIdx } }));
      };

      if (prop) {
        sfx.select();
        if (prop.id !== 'exit') setHighlightedGardenStation(prop.id);
        if (prop.target.type === 'event' && prop.target.name) {
          if (prop.target.name === 'aroma-lady') {
            sfx.select();
            const tips = [
              'Welcome to the Conservatory! Match Poffin flavors to your Pokémon’s Type for a +50% Contest bonus: Fire/Dragon love Spicy, Water/Fairy love Sweet, and Grass/Psychic love Dry!',
              'Hit the GOLD PERFECT zone on the Copper Berry Blender dial 4 times in a row to whip up a Master Miracle Blend (+Heart Scale & bonus flavors)!',
              'Sprinkle Rich Mulch onto an empty Berry Plot before planting to boost every harvest by +2 extra Berries — or use Surprise Mulch for 85% hybrid mutations!',
              'Check the Dex & Hive tab to harvest fresh Combee Honey from the apiary — trade it for Rich Mulch or sell it for +₽250!',
            ];
            const tip = tips[Math.floor(Math.random() * tips.length)];
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble('Aroma Lady Flora · Master Botanist 🌸', tip, [
                {
                  label: '🍯 Play Copper Berry Blender',
                  onClick: () => openGardenView('blender'),
                },
                {
                  label: '🧁 Open Poffin Tasting Table',
                  onClick: () => openGardenView('poffin'),
                },
                {
                  label: '🐝 Open Berry Dex & Combee Hive',
                  onClick: () => openGardenView('dex'),
                },
                {
                  label: '✦ Open Guild & Greenhouse Gear',
                  onClick: () => openGardenView('guild'),
                },
              ]);
            }
          } else if (prop.target.name === 'botanist-nora') {
            sfx.select();
            triggerGardenHarvestAnimation('CROSS-POLLINATION LAB! 🧬', '#e879f9');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Botanist Nora · Crossbreed Specialist 🧬',
                'Plant parent pairs in the SAME 2-row bed to breed Rare Hybrid Berries! Recipes: Oran+Pecha → Kelpsy, Cheri+Leppa → Liechi, Sitrus+Pecha → Salac, Lum+Sitrus → Starf! Use Surprise Mulch for 85% odds.',
                [
                  {
                    label: '🌱 Open 6 Berry Plots',
                    onClick: () => openGardenView('farm'),
                  },
                  {
                    label: '✿ View 10-Cultivar Berry Dex',
                    onClick: () => openGardenView('dex'),
                  },
                  {
                    label: '✦ Buy Surprise Mulch & Gear',
                    onClick: () => openGardenView('guild'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'grower-hana') {
            sfx.select();
            triggerGardenHarvestAnimation('BOTANICAL GUILD & CLIMATE! 🌤️', '#4ade80');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Berry Grower Hana · Guild Steward 🌤️',
                'Adjust Greenhouse Micro-Climates (Sakura Drizzle / Golden Sunbeam), install permanent Auto-Irrigator & Royal Hive upgrades, claim Guild Milestones, or sell surplus berries!',
                [
                  {
                    label: '✦ Open Guild, Climate & Upgrades',
                    onClick: () => openGardenView('guild'),
                  },
                  {
                    label: '🌦️ Cycle Greenhouse Climate',
                    onClick: () => {
                      openGardenView('guild');
                      window.dispatchEvent(new CustomEvent('garden:cycle-climate'));
                    },
                  },
                  {
                    label: '🍯 Open Copper Berry Blender',
                    onClick: () => openGardenView('blender'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'sakura-shrine') {
            sfx.heal();
            triggerGardenHarvestAnimation('SAKURA SPRING BLESSING! 🌸', '#fbcfe8');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Ancient Sakura Tree & Crystal Spring 🌸',
                'Clear spring water beneath the glasshouse nourishes 6 rare Berry plots. Water every plot or ripen all Berries at once with sunlight blessings!',
                [
                  {
                    label: '💧 Water All 6 Plots (Sprayduck)',
                    onClick: () => {
                      openGardenView('farm');
                      window.dispatchEvent(new CustomEvent('garden:water-all'));
                    },
                  },
                  {
                    label: '🌞 Ripen All Plots Instantly',
                    onClick: () => {
                      openGardenView('farm');
                      window.dispatchEvent(new CustomEvent('garden:ripen-all'));
                    },
                  },
                ]
              );
            }
          } else if (prop.target.name === 'gardevoir' || prop.target.name === 'botanist-flora') {
            sfx.heal();
            triggerGardenHarvestAnimation('GARDEVOIR FAIRY BLESSING! 🌸', '#f472b6');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Gardevoir · Berry Garden Guardian 🧚',
                '"Gar-de-voir! 🌸" Gardevoir radiates warm Fairy aura that nourishes the orchard, heals your Party 1×/day, and lifts your Pokémon’s spirits!',
                [
                  {
                    label: '✨ Daily Fairy Blessing (Heal Party & Water All)',
                    onClick: () => {
                      openGardenView('farm');
                      window.dispatchEvent(new CustomEvent('garden:gardevoir-blessing'));
                    },
                  },
                  {
                    label: '💫 Test Move: Moonblast / Psychic',
                    onClick: () => engine.triggerSignatureMove('gardevoir', 5, 3),
                  },
                  {
                    label: '🤝 Ask Gardevoir to Follow',
                    onClick: () => engine.setActiveFollower('gardevoir'),
                  },
                  {
                    label: '🌱 Open 6 Berry Plots',
                    onClick: () => openGardenView('farm'),
                  },
                  {
                    label: '🧁 Open Poffin Table (Contest Stats)',
                    onClick: () => openGardenView('poffin'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'celebi' || prop.target.name === 'shaymin-npc') {
            sfx.confirm();
            triggerGardenHarvestAnimation('CELEBI TIME BLOOM! 🌿', '#4ade80');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Celebi · Guardian of Forest & Time 🌿',
                '"Bi-bi-biii! ✨" Celebi’s time-travel glow instantly ripens all 6 Berry plots to Harvest stage and grants you extra sprint speed!',
                [
                  {
                    label: '⚡ Test Move: Time Ripple / Leaf Storm',
                    onClick: () => engine.triggerSignatureMove('celebi', 9, 3),
                  },
                  {
                    label: '🌞 Ripen All Berries & Speed Boost (+50%)',
                    onClick: () => {
                      engine.activateCoffeeBoost(30);
                      openGardenView('farm');
                      window.dispatchEvent(new CustomEvent('garden:ripen-all'));
                    },
                  },
                  {
                    label: '🤝 Ask Celebi to Follow',
                    onClick: () => engine.setActiveFollower('celebi'),
                  },
                  {
                    label: '🍯 Open Copper Berry Blender',
                    onClick: () => openGardenView('blender'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'plot-oran') {
            sfx.select();
            triggerGardenHarvestAnimation('NW RAISED BED (PLOTS #1 & #4)', '#38bdf8');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Northwest Raised Bed · Plots #1 & #4',
                'Plant ANY of the 6 Berry cultivars (Oran, Pecha, Sitrus, Lum, Cheri, Leppa) here! Watch them sprout, bloom & bear colored fruit live right on this cedar bed!',
                [
                  {
                    label: '🌱 Focus Plot #1 & Choose Any Seed',
                    onClick: () => openGardenView('farm', 0),
                  },
                  {
                    label: '✿ Plant 6-Variety Rainbow Mix',
                    onClick: () => {
                      openGardenView('farm', 0);
                      window.dispatchEvent(new CustomEvent('garden:plant-mix'));
                    },
                  },
                ]
              );
            }
          } else if (prop.target.name === 'plot-sitrus') {
            sfx.select();
            triggerGardenHarvestAnimation('NE RAISED BED (PLOTS #2 & #5)', '#facc15');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Northeast Raised Bed · Plots #2 & #5',
                'Sunlit trellis bed for Sitrus, Lum, or any cultivar you choose! Water with Sprayduck for 2× faster real-time growth.',
                [
                  {
                    label: '🍋 Focus Plot #2 & Tend Crop',
                    onClick: () => openGardenView('farm', 1),
                  },
                  {
                    label: '💧 Water All 6 Plots Now',
                    onClick: () => {
                      openGardenView('farm', 1);
                      window.dispatchEvent(new CustomEvent('garden:water-all'));
                    },
                  },
                ]
              );
            }
          } else if (prop.target.name === 'plot-cheri') {
            sfx.select();
            triggerGardenHarvestAnimation('SW RAISED BED (PLOTS #3 & #6)', '#ef4444');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Southwest Raised Bed · Plots #3 & #6',
                'Warm loam bed ideal for Cheri, Leppa, or any Berry cultivar! Ripe shaking trees can drop rare Combee Honey or spawn Wild Orchard Pokémon!',
                [
                  {
                    label: '🍒 Focus Plot #3 & Tend Crop',
                    onClick: () => openGardenView('farm', 2),
                  },
                  {
                    label: '🧺 Harvest All Ripe Plots',
                    onClick: () => {
                      openGardenView('farm', 2);
                      window.dispatchEvent(new CustomEvent('garden:harvest-all'));
                    },
                  },
                ]
              );
            }
          } else if (prop.target.name === 'watering-well') {
            sfx.heal();
            triggerGardenHarvestAnimation('SPRAYDUCK WATERED ALL! 💧', '#38bdf8');
            openGardenView('farm');
            window.dispatchEvent(new CustomEvent('garden:water-all'));
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Sprayduck Well · Orchard Irrigation 💧',
                'You draw crystal-clear water with the Sprayduck pail and water all 6 Berry plots to 100% moisture (+1 growth stage)!',
                [
                  {
                    label: '🧺 Harvest All Ripe Plots',
                    onClick: () => {
                      openGardenView('farm');
                      window.dispatchEvent(new CustomEvent('garden:harvest-all'));
                    },
                  },
                ]
              );
            }
          } else if (prop.target.name === 'botanical-desk') {
            sfx.select();
            triggerGardenHarvestAnimation('POFFIN TASTING TABLE! 🧁', '#f472b6');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Poffin Tasting Table & Contest Conditions 🧁',
                'Feed Spicy, Sweet, or Dry Poffins to your Party Pokémon to raise Cool, Beauty, Cute, Smart, Tough, and Friendship before performing at the Grand Contest Hall!',
                [
                  {
                    label: '🧁 Open Poffin Tasting Table',
                    onClick: () => openGardenView('poffin'),
                  },
                  {
                    label: '🎪 Go to Grand Contest Hall',
                    onClick: () => engine.callbacks.onNavigate('/contest'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'berry-blender') {
            sfx.confirm();
            triggerGardenHarvestAnimation('COPPER BERRY BLENDER! 🍯', '#f59e0b');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Copper Berry Blender & Combee Apiary 🍯',
                'Blend 3 Berries of your choice at 3,600 RPM in the Copper Berry Blender to cook Spicy, Sweet, or Dry Miracle Poffins!',
                [
                  {
                    label: '🍯 Open Berry Blender Tab',
                    onClick: () => openGardenView('blender'),
                  },
                  {
                    label: '🧁 Open Poffin Tasting Table',
                    onClick: () => openGardenView('poffin'),
                  },
                ]
              );
            }
          }
        } else if (prop.target.type === 'place' && prop.target.id) {
          if (prop.target.id === 'town') {
            engine.exitCurrentSceneToTown();
          } else {
            sfx.door();
            engine.callbacks.onNavigate(`/${prop.target.id}`);
          }
        }
        engine.wake();
      }
      return;
    }

    if (engine.currentScene === 'contest') {
      const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
      const fy = engine.playerPos.y + DIRS[engine.playerDir].y;
      const prop =
        (activeTarget ? CONTEST_PROPS.find((p) => p.id === activeTarget) : undefined) ||
        CONTEST_PROPS.find(
          (p) =>
            (fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
            (engine.playerPos.x >= p.x - 1 &&
              engine.playerPos.x <= p.x + p.w &&
              engine.playerPos.y >= p.y - 1 &&
              engine.playerPos.y <= p.y + p.h)
        );

      const openContestView = (
        tab: 'stage' | 'dressup' | 'rhythm' | 'ribbons' | 'lights',
        cat?: 'cool' | 'beauty' | 'cute' | 'smart' | 'tough',
        autoStart = false
      ) => {
        const stationMap: Record<'stage' | 'dressup' | 'rhythm' | 'ribbons' | 'lights', string> = {
          stage: 'stage-podium',
          dressup: 'idol-viola',
          rhythm: 'coord-iris',
          ribbons: 'ribbon-case',
          lights: 'dressup-mirror',
        };
        setHighlightedContestStation(stationMap[tab]);
        window.dispatchEvent(new CustomEvent('town:set-panel-open', { detail: { open: true } }));
        window.dispatchEvent(new CustomEvent('contest:focus-section', { detail: { tab, cat, autoStart } }));
      };

      if (prop) {
        sfx.select();
        if (prop.target.type === 'event' && prop.target.name) {
          if (prop.target.name === 'stage-podium') {
            sfx.confirm();
            triggerContestAppealAnimation('SHOWTIME! STAR PODIUM!', '#fde047', 'rainbow');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Starlight Podium · Grand Super Contest 🎤',
                'Step onto the main Hearthome Dome stage! Perform 3 Rounds of Appeal Moves with your Party Pokémon in Cool, Beauty, Cute, Smart, or Tough to claim a Master Ribbon!',
                [
                  {
                    label: '🌟 Start 3-Round Super Contest Now!',
                    onClick: () => openContestView('stage', undefined, true),
                  },
                  {
                    label: '🎀 View Master Ribbon Case',
                    onClick: () => openContestView('ribbons'),
                  },
                  {
                    label: '💡 Control Stage DMX Lights & Audio',
                    onClick: () => openContestView('lights'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'latios') {
            sfx.encounter();
            triggerContestAppealAnimation('LATIOS · LUSTER PURGE!', '#38bdf8', 'cool');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Latios · Eon Cool & Beauty Coordinator 💙',
                '"Shwiii-shooo...!" Latios glides gracefully across the stage spotlights! "Use Special moves to build +2 Crowd Voltage for a +24 Encore, or heavy Physical moves to startle Rivals!"',
                [
                  {
                    label: '⚡ Test Move: Luster Purge',
                    onClick: () => engine.triggerSignatureMove('latios', 4, 3),
                  },
                  {
                    label: '🤝 Ask Latios to Follow',
                    onClick: () => engine.setActiveFollower('latios'),
                  },
                  {
                    label: '🔥 Enter COOL Contest Category',
                    onClick: () => openContestView('stage', 'cool'),
                  },
                  {
                    label: '💎 Enter BEAUTY Contest Category',
                    onClick: () => openContestView('stage', 'beauty'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'latias') {
            sfx.confirm();
            triggerContestAppealAnimation('LATIAS · MIST BALL CHARM!', '#fb7185', 'cute');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Latias · Eon Cute & Smart Star 💖',
                '"Kyuuu-wiiin...!" Latias scatters rose-crystal light across the hall! "Pro tip: feed Spicy, Sweet, or Dry Poffins in the Berry Garden first so your Visual score starts sky-high!"',
                [
                  {
                    label: '✨ Test Move: Mist Ball',
                    onClick: () => engine.triggerSignatureMove('latias', 10, 3),
                  },
                  {
                    label: '🤝 Ask Latias to Follow',
                    onClick: () => engine.setActiveFollower('latias'),
                  },
                  {
                    label: '💖 Enter CUTE Contest Category',
                    onClick: () => openContestView('stage', 'cute'),
                  },
                  {
                    label: '🌸 Go to Berry Garden (Cook Poffins)',
                    onClick: () => engine.callbacks.onNavigate('/garden'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'judges-booth') {
            sfx.confirm();
            triggerContestAppealAnimation('3-JUDGE PANEL READY!', '#f43f5e', 'rainbow');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Grand Contest 3-Judge Desk 📋',
                'The Judges score: (1) Visual Condition from Contest stats + Bond, (2) 3 Appeal Move rounds, and (3) 5★ Crowd Voltage (+24 Encore!). #1 Place wins a Master Ribbon + ₽650 + 90 XP!',
                [
                  {
                    label: '🌟 Open Stage & Start Judging',
                    onClick: () => openContestView('stage', undefined, true),
                  },
                  {
                    label: '🎀 Check Master Ribbon Case',
                    onClick: () => openContestView('ribbons'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'dressup-mirror') {
            sfx.select();
            window.dispatchEvent(new CustomEvent('contest:cycle-spotlight'));
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Vanity Mirror & DMX Spotlight Console 💡',
                'DMX stage spotlights update live on the 2D canvas! Pick Rainbow, Cool Crimson, Beauty Azure, Cute Rose, Smart Emerald, or Tough Gold presets!',
                [
                  {
                    label: '💡 Cycle Spotlight Color Now',
                    onClick: () => window.dispatchEvent(new CustomEvent('contest:cycle-spotlight')),
                  },
                  {
                    label: '🎀 Open Backstage Dress-Up & Scarves',
                    onClick: () => openContestView('dressup'),
                  },
                  {
                    label: '🎛️ Open Lighting & Audio Panel',
                    onClick: () => openContestView('lights'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'ribbon-case') {
            sfx.confirm();
            const gs = gameStore.getState();
            const allRibbons = new Set<string>();
            gs.party.forEach((p) => (p.ribbons || []).forEach((r) => allRibbons.add(r)));
            triggerContestAppealAnimation(`RIBBON CASE: ${allRibbons.size}/5!`, '#facc15', 'tough');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Pokémon Master Ribbon Showcase 🎀',
                `Your Party currently owns ${allRibbons.size} / 5 Master Ribbons (Cool, Beauty, Cute, Smart, Tough). Win #1 Place in every category to complete the golden showcase!`,
                [
                  {
                    label: '🎀 Open Master Ribbon Case',
                    onClick: () => openContestView('ribbons'),
                  },
                  {
                    label: '🌟 Challenge Stage Now',
                    onClick: () => openContestView('stage'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'sound-booth') {
            sfx.catchSuccess();
            triggerContestAppealAnimation('ENCORE FANFARE LIVE!', '#38bdf8', 'beauty');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Stage Audio & Fanfare Console 🎛️',
                'Control stage sound effects, trigger Encore Fanfare, or open the Town Jukebox to switch the Grand Contest Dome music!',
                [
                  {
                    label: '🎛️ Open Lights & Audio Tab',
                    onClick: () => openContestView('lights'),
                  },
                  {
                    label: '🎵 Play Encore Fanfare',
                    onClick: () => {
                      sfx.catchSuccess();
                      triggerContestAppealAnimation('ENCORE FANFARE!', '#fde047', 'rainbow');
                    },
                  },
                ]
              );
            }
          } else if (prop.target.name === 'idol-viola') {
            triggerContestAppealAnimation('DRESS-UP SALON READY!', '#ec4899', 'cute');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Contest Idol Viola · Backstage Stylist 🎀',
                'Want an edge before the Judges score Visual Condition? Equip Fashion Scarves or feed Poffins from your Bag to surge +14 to +21 Contest Points!',
                [
                  {
                    label: '🎀 Open Backstage Dress-Up & Poffin Pantry',
                    onClick: () => openContestView('dressup'),
                  },
                  {
                    label: '🌟 Enter 3-Round Super Contest Stage',
                    onClick: () => openContestView('stage'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'coord-iris') {
            triggerContestAppealAnimation('RHYTHM ENCORE LIVE!', '#fde047', 'rainbow');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Starlight Coordinator Iris · VIP & Dance Director ♫',
                'Warm up your Partner in the 4-Beat Rhythm Dance Encore for FREE Condition + Pokédollars + BP, and claim Ribbon Syndicate VIP rewards!',
                [
                  {
                    label: '♫ Open Rhythm Encore & VIP Rewards',
                    onClick: () => openContestView('rhythm'),
                  },
                  {
                    label: '🏆 Open Master Ribbon Case',
                    onClick: () => openContestView('ribbons'),
                  },
                ]
              );
            }
          }
        } else if (prop.target.type === 'place' && prop.target.id) {
          if (prop.target.id === 'town') {
            engine.exitCurrentSceneToTown();
          } else {
            sfx.door();
            engine.callbacks.onNavigate(`/${prop.target.id}`);
          }
        }
        engine.wake();
      }
      return;
    }

    if (engine.currentScene === 'neighbour') {
      const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
      const fy = engine.playerPos.y + DIRS[engine.playerDir].y;
      const prop =
        (activeTarget ? NEIGHBOUR_PROPS.find((p) => p.id === activeTarget) : undefined) ||
        NEIGHBOUR_PROPS.find(
          (p) => fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h
        ) ||
        NEIGHBOUR_PROPS.find(
          (p) =>
            engine.playerPos.x >= p.x - 1 &&
            engine.playerPos.x <= p.x + p.w &&
            engine.playerPos.y >= p.y - 1 &&
            engine.playerPos.y <= p.y + p.h
        );

      const openDayCareView = (
        tab: 'eggs' | 'boarding' | 'rival' | 'care' | 'rater',
        opts?: { startRival?: boolean; adoptSpecies?: string; speaker?: string; message?: string; propId?: string }
      ) => {
        if (opts?.propId) setHighlightedNeighbourStation(opts.propId);
        window.dispatchEvent(new CustomEvent('town:set-panel-open', { detail: { open: true } }));
        window.dispatchEvent(
          new CustomEvent('neighbour:focus-section', {
            detail: {
              tab,
              startRival: opts?.startRival,
              adoptSpecies: opts?.adoptSpecies,
              speaker: opts?.speaker,
              message: opts?.message,
            },
          })
        );
      };

      if (prop) {
        sfx.select();
        const gs = gameStore.getState();
        if (prop.target.type === 'event' && prop.target.name) {
          if (prop.target.name === 'neighbour-maya') {
            sfx.confirm();
            setHighlightedNeighbourStation('neighbour-maya');
            triggerNeighbourAnimation('RIVAL MAYA CHALLENGES YOU!', '#38bdf8', 'spar', 'neighbour-maya');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Rival Maya · Day Care Co-Host',
                `"Welcome neighbor! Board partners to level them passively (${(gs.dayCareSlots || []).length}/2), warm your Mystery Eggs (${gs.eggs.length}/3), or spar against my team (+P600~P1,100)!"`,
                [
                  {
                    label: 'Challenge Maya (Scaling Sparring)',
                    onClick: () =>
                      openDayCareView('rival', {
                        startRival: true,
                        propId: 'retro-console',
                      }),
                  },
                  {
                    label: 'Open 2-Slot Boarding & Breeding',
                    onClick: () =>
                      openDayCareView('boarding', {
                        propId: 'neighbour-maya',
                        speaker: 'Rival Maya',
                        message: 'Leave up to 2 Pokémon here to gain EXP per step and check Solaceon Couple Egg compatibility!',
                      }),
                  },
                  {
                    label: 'Open Mystery Egg Nursery',
                    onClick: () =>
                      openDayCareView('eggs', {
                        propId: 'guestbook-board',
                        speaker: 'Rival Maya',
                        message: `You have ${gs.eggs.length}/3 Mystery Eggs incubating! Pick from 6 species or warm them by the hearth.`,
                      }),
                  },
                  {
                    label: 'Care Lounge & Daily Groom',
                    onClick: () =>
                      openDayCareView('care', {
                        propId: 'fireplace-hearth',
                        speaker: 'Rival Maya',
                        message: 'Brew Oolong Tea to heal & warm Eggs, claim Daily Grooming, or feed Poffins!',
                      }),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'eevee-companion') {
            setHighlightedNeighbourStation('eevee-companion');
            const petRes = petCottageEevee();
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Eevee · Cottage Mascot',
                petRes.message,
                [
                  {
                    label: 'Open Care & Treat Lounge',
                    onClick: () =>
                      openDayCareView('care', {
                        propId: 'eevee-companion',
                        speaker: 'Eevee Mascot',
                        message: petRes.message,
                      }),
                  },
                  {
                    label: 'Open Shiny Vee Trade & Name Rater',
                    onClick: () =>
                      openDayCareView('rater', {
                        propId: 'coop-table',
                        speaker: 'Eevee Mascot',
                        message: 'Rename your Party partners, inspect Bond Evolution readiness, or trade for Shiny Eevee "Vee"!',
                      }),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'guestbook-board') {
            sfx.select();
            setHighlightedNeighbourStation('guestbook-board');
            triggerNeighbourAnimation('MYSTERY EGG INCUBATOR!', '#22c55e', 'egg', 'guestbook-board');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Mystery Egg Nursery & Incubator Board',
                `Active Eggs: ${gs.eggs.length}/3! Adopt Riolu, Togepi, Eevee, Pichu, Dratini, or Gible Eggs for free — walk in Town (2x faster with Flame Body!) or warm them at the Hearth!`,
                [
                  {
                    label: 'Adopt Free Riolu Egg (Aura Sphere)',
                    onClick: () => openDayCareView('eggs', { adoptSpecies: 'riolu', propId: 'guestbook-board' }),
                  },
                  {
                    label: 'View All 6 Mystery Eggs',
                    onClick: () =>
                      openDayCareView('eggs', {
                        propId: 'guestbook-board',
                        speaker: 'Day Care Board',
                        message: 'Pick Riolu, Togepi, Eevee, Pichu, Dratini, or Gible for your 3-slot Incubator!',
                      }),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'coop-table') {
            sfx.confirm();
            setHighlightedNeighbourStation('coop-table');
            triggerNeighbourAnimation('NPC TRADE DESK READY!', '#f59e0b', 'trade', 'coop-table');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Day Care Trade & Name Desk',
                gs.mayaTradeDone
                  ? 'You already completed the one-time trade for Shiny Eevee "Vee"! Use the Name Rater here anytime to customize your Party nicknames.'
                  : 'Maya offers her rare Lv.14 Shiny Eevee "Vee" (Psychic, Calm Mind & Bond 120) for a one-time P500 trade fee!',
                [
                  {
                    label: gs.mayaTradeDone ? 'Open Name Rater & Friendship' : 'Trade Shiny Eevee "Vee" (P500)',
                    onClick: () =>
                      openDayCareView('rater', {
                        propId: 'coop-table',
                        speaker: 'Trade & Name Desk',
                        message: gs.mayaTradeDone
                          ? 'Inspect your Party Friendship Judge or give a partner a new nickname!'
                          : 'Click Trade (P500) to welcome Shiny Eevee "Vee" into your Party or PC Box!',
                      }),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'daycare-gardevoir') {
            setHighlightedNeighbourStation('daycare-gardevoir');
            triggerNeighbourGardevoirBlessing(1600);
            sfx.heal();
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Gardevoir · Day Care Guardian',
                `"Gardevoir radiates a soothing Fairy Aura across the cottage! Want me to warm your Mystery Eggs (${gs.eggs.length}/3), pamper your Party, or check Boarded Pokémon?"`,
                [
                  {
                    label: 'Fairy Blessing (Heal & Warm Eggs)',
                    onClick: () => {
                      const warmRes = useFiresideTeaAndWarm();
                      triggerNeighbourGardevoirBlessing(1800);
                      engine.callbacks.onRefill();
                      engine.callbacks.onBubble?.('Gardevoir · Fairy Blessing', warmRes.message);
                    },
                  },
                  {
                    label: 'Open Care & Grooming Lounge',
                    onClick: () =>
                      openDayCareView('care', {
                        propId: 'daycare-gardevoir',
                        speaker: 'Gardevoir',
                        message: 'Claim your Daily Grooming boost or feed Poffins to maximize Party Friendship!',
                      }),
                  },
                  {
                    label: 'Spar vs Maya & Gardevoir',
                    onClick: () =>
                      openDayCareView('rival', {
                        startRival: Boolean(gs.party[0]),
                        propId: 'retro-console',
                      }),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'fireplace-hearth') {
            setHighlightedNeighbourStation('fireplace-hearth');
            const warmRes = useFiresideTeaAndWarm();
            engine.callbacks.onRefill();
            engine.activateCoffeeBoost(45);
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Fireside Oolong Tea & Egg Warmer',
                warmRes.message,
                [
                  {
                    label: 'Open Care & Tea Lounge',
                    onClick: () =>
                      openDayCareView('care', {
                        propId: 'fireplace-hearth',
                        speaker: 'Fireside Hearth',
                        message: warmRes.message,
                      }),
                  },
                  {
                    label: 'Check Egg Incubator',
                    onClick: () =>
                      openDayCareView('eggs', {
                        propId: 'guestbook-board',
                        speaker: 'Fireside Hearth',
                        message: warmRes.message,
                      }),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'retro-console') {
            sfx.select();
            setHighlightedNeighbourStation('retro-console');
            triggerNeighbourAnimation('SCALING RIVAL BATTLE!', '#10b981', 'spar', 'retro-console');
            const lead = gs.party[0];
            const leadLv = lead ? lead.level : 5;
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Cottage Sparring Monitor',
                lead
                  ? `Friendly or Master Sparring! Maya's team scales to Lv.${leadLv} and rewards +P600~P1,100, +120~220 XP & Bond!`
                  : 'Friendly or Master Sparring vs Rival Maya! Adopt a Starter at Professor\'s Lab first (or open Sparring to check tiers).',
                [
                  {
                    label: 'Open Rival Sparring Arena',
                    onClick: () => openDayCareView('rival', { startRival: Boolean(lead), propId: 'retro-console' }),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'mentorship-shelf') {
            sfx.select();
            setHighlightedNeighbourStation('mentorship-shelf');
            triggerNeighbourAnimation('NAME RATER & BOND BOOKS!', '#16a34a', 'rater', 'mentorship-shelf');
            const lead = gs.party[0];
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Name Rater & Friendship Library',
                lead
                  ? `Lead ${lead.nickname || lead.name} Friendship: ${lead.friendship}/255! Check Bond Evolution readiness (140+) or rename Party members.`
                  : 'Inspect Bond levels for Friendship Evolutions (140+) or rename Party Pokémon once you adopt a Starter at Professor\'s Lab!',
                [
                  {
                    label: 'Open Name Rater & Bond Judge',
                    onClick: () =>
                      openDayCareView('rater', {
                        propId: 'mentorship-shelf',
                        speaker: 'Name Rater',
                        message: lead
                          ? `Checking Bond for ${lead.nickname || lead.name} (${lead.friendship}/255). Pick any partner to rename!`
                          : 'Pick a Starter at Professor\'s Lab or hatch a Mystery Egg to inspect Bond & nicknames!',
                      }),
                  },
                  {
                    label: 'Visit Professor Lab (Friendship Evo)',
                    onClick: () => {
                      sfx.door();
                      engine.callbacks.onNavigate('/lab');
                    },
                  },
                ]
              );
            }
          }
        } else if (prop.target.type === 'place' && prop.target.id) {
          if (prop.target.id === 'town') {
            engine.exitCurrentSceneToTown();
          } else {
            sfx.door();
            engine.callbacks.onNavigate(`/${prop.target.id}`);
          }
        }
        engine.wake();
      }
      return;
    }

    if (engine.currentScene === 'mart') {
      const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
      const fy = engine.playerPos.y + DIRS[engine.playerDir].y;
      const prop =
        (activeTarget ? MART_PROPS.find((p) => p.id === activeTarget) : undefined) ||
        MART_PROPS.find(
          (p) =>
            (fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
            (engine.playerPos.x >= p.x - 1 &&
              engine.playerPos.x <= p.x + p.w &&
              engine.playerPos.y >= p.y - 1 &&
              engine.playerPos.y <= p.y + p.h)
        );

      const openMartView = (
        tab: 'buy' | 'sell' | 'bag' | 'vip',
        category?: 'balls' | 'medicine' | 'drinks' | 'tms' | 'gear' | 'bundles',
        qty?: number
      ) => {
        const shelfMap: Record<string, string> = {
          balls: 'services-shelf',
          medicine: 'potions-shelf',
          drinks: 'drink-cooler',
          tms: 'tech-tms',
          gear: 'key-showcase',
          bundles: 'starter-packs',
        };
        if (tab === 'sell') setHighlightedMartShelf('meowth');
        else if (tab === 'vip') setHighlightedMartShelf('clerk');
        else if (tab === 'buy' && category && shelfMap[category]) setHighlightedMartShelf(shelfMap[category]);
        window.dispatchEvent(new CustomEvent('mart:focus-section', { detail: { tab, category, qty } }));
      };

      const buyTenPackPromo = () => {
        const disc = gameStore.getMartDiscountPct();
        const price = Math.max(100, Math.round((1500 * (100 - disc)) / 100));
        if (!gameStore.spendMoney(price)) {
          sfx.bump();
          engine.callbacks.onBubble?.(
            'Poké Mart Register',
            `Not enough Pokédollars (need ₽${price.toLocaleString()} for the 10× Poké Ball + 1× Free Premier Ball Bundle). Sell loot to Meowth or battle Route Trainers first!`
          );
          return;
        }
        gameStore.recordMartSpend(price);
        gameStore.addBagItem('pokeball', 10);
        gameStore.addBagItem('premierball', 1);
        sfx.cashRegister();
        triggerCashRegisterAnimation('10+1 PREMIER!');
        engine.callbacks.onBubble?.(
          'Poké Mart 10+1 Promo ✨',
          `Purchase complete (₽${price.toLocaleString()}${disc > 0 ? `, VIP -${disc}%` : ''})! You received 10× Poké Balls plus 1× FREE Premier Ball! Stored in your Bag.`
        );
      };

      if (prop) {
        sfx.select();
        if (prop.kind !== 'exit') setHighlightedMartShelf(prop.id);
        if (prop.target.type === 'event' && prop.target.name) {
          if (prop.target.name === 'mart-marquee') {
            sfx.martChime();
            const gs = gameStore.getState();
            const disc = gameStore.getMartDiscountPct();
            const dealKey = getDailyMartDealKey();
            const dealItem = MART_DEPARTMENT_CATALOG.find((i) => i.key === dealKey);
            const stamps = Math.floor((gs.martSpentTotal || 0) / 1000) % 5;
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Poké Mart Store #01 · Daily Deal & VIP 🏷️',
                `Wallet: ₽${gs.pokedollars.toLocaleString()} · VIP Discount: ${disc}% OFF (${gs.badges.length} Badges) · Today's -25% Flash Deal: ${dealItem?.name || 'Ultra Ball'} · Stamp Card: ${stamps}/5.`,
                [
                  {
                    label: '🔴 Open Poké Balls Shelf',
                    onClick: () => openMartView('buy', 'balls'),
                  },
                  {
                    label: '🥤 Open Fresh Drinks Cooler',
                    onClick: () => openMartView('buy', 'drinks'),
                  },
                  {
                    label: '⭐ Open VIP & Stamp Card',
                    onClick: () => openMartView('vip'),
                  },
                  {
                    label: '🎒 Open Interactive Bag (Use Items)',
                    onClick: () => openMartView('bag'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'clerk') {
            sfx.martChime();
            const gs = gameStore.getState();
            const disc = gameStore.getMartDiscountPct();
            const readyGifts = gameStore.getMartAvailableGifts();
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Clerk Kevin · Poké Mart',
                `Welcome to the Poké Mart! Wallet: ₽${gs.pokedollars.toLocaleString()}${disc > 0 ? ` · Badge VIP ${disc}% OFF active!` : ' · Earn Gym Badges for up to 20% OFF!'}${readyGifts > 0 ? ` 🎁 You have ${readyGifts} Stamp Gift Pack(s) ready to claim!` : ''}`,
                [
                  {
                    label: '🔴 Shop Poké Balls (10+1 Promo)',
                    onClick: () => openMartView('buy', 'balls'),
                  },
                  {
                    label: '🧪 Shop Medicine & Repels',
                    onClick: () => openMartView('buy', 'medicine'),
                  },
                  {
                    label: '🥤 Shop Fresh Drinks (Budget Heals)',
                    onClick: () => openMartView('buy', 'drinks'),
                  },
                  {
                    label: '💿 Shop TM & HM Discs',
                    onClick: () => openMartView('buy', 'tms'),
                  },
                  {
                    label: readyGifts > 0 ? `🎁 Claim VIP Stamp Gift (${readyGifts})` : '⭐ Check VIP Card & Stamps',
                    onClick: () => openMartView('vip'),
                  },
                ]
              );
            } else {
              engine.callbacks.onDialogue('Clerk Kevin', [
                'Welcome to the Poké Mart! Buy 10× Poké Balls together for a free Premier Ball bonus!',
              ]);
            }
          } else if (prop.target.name === 'mart-shopper') {
            sfx.select();
            const dealKey = getDailyMartDealKey();
            const dealItem = MART_DEPARTMENT_CATALOG.find((i) => i.key === dealKey);
            const disc = gameStore.getMartDiscountPct();
            const tips = [
              `Hey Trainer! Pro tip: Fresh Water (₽100) heals +50 HP and Lemonade (₽200) heals +80 HP + Bond — way better ₽-per-HP than regular Potions!`,
              `Psst! Today's Daily Flash Deal is ${dealItem?.name || 'Ultra Ball'} at 25% OFF! You can snag up to 3× per day before it resets tomorrow!`,
              `Did you know? Every ₽5,000 you spend here fills all 5 slots on your Poké Mart VIP Stamp Card for a FREE Mystery Gift Pack (Ultra Balls + Premier Ball + Heart Scale)!`,
              `You can use Potions, Drinks, Revives, and Max Repels directly inside the Bag tab right here — no need to wait for a wild battle!`,
              disc > 0
                ? `Whoa, your Gym Badges unlocked ${disc}% OFF VIP Pricing on every shelf! That saves a ton on Luxury Balls and Full Restores!`
                : `Earn 2 Gym Badges and Clerk Kevin unlocks permanent Badge VIP Discounts (up to 20% OFF at 8 Badges)!`,
            ];
            const tip = tips[Math.floor(Math.random() * tips.length)];
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble('Shopper Tim · Fellow Trainer 🎒', tip, [
                {
                  label: '🥤 Browse Fresh Drinks Shelf',
                  onClick: () => openMartView('buy', 'drinks'),
                },
                {
                  label: '🎒 Use Medicine in My Bag',
                  onClick: () => openMartView('bag'),
                },
                {
                  label: '⭐ View VIP Stamp Card',
                  onClick: () => openMartView('vip'),
                },
              ]);
            }
          } else if (prop.target.name === 'meowth') {
            sfx.cashRegister();
            triggerCashRegisterAnimation('MEOWTH! PAY DAY!');
            const todayKey = new Date().toISOString().slice(0, 10);
            const paydayClaimed = (() => {
              try {
                return localStorage.getItem('pokemart_meowth_payday') === todayKey;
              } catch {
                return false;
              }
            })();
            const meowthQuotes = [
              'Meowth! The charm on my forehead is glinting! Got Gold Nuggets, Sea Pearls, or Star Pieces from fishing/dowsing? Hand ’em over for top ₽!',
              'Meowth purrs~ If you pick up the Amulet Coin from the Stones & Gear showcase, every battle payout jumps +50%!',
              "Meowth! Psst... don't sell Helix Fossils or Old Amber casually — reviving them into ancient Pokémon at the Lab is way cooler!",
              'Meowth! Buy 10× Poké Balls at once to snag a sleek white Premier Ball for free!',
            ];
            const randomQuote = meowthQuotes[Math.floor(Math.random() * meowthQuotes.length)];

            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Meowth · Pay Day Cashier',
                randomQuote,
                [
                  {
                    label: paydayClaimed ? '🪙 Daily Pay Day (Already Claimed)' : '🪙 Claim Daily Meowth Pay Day (+₽150)',
                    onClick: () => {
                      const alreadyClaimedNow = (() => {
                        try {
                          return localStorage.getItem('pokemart_meowth_payday') === todayKey;
                        } catch {
                          return false;
                        }
                      })();
                      if (alreadyClaimedNow) {
                        sfx.bump();
                        engine.callbacks.onBubble?.(
                          'Meowth',
                          "Meowth! Today's Pay Day coins were already claimed. Come back tomorrow or sell your treasure at the Sell Loot tab!"
                        );
                        return;
                      }
                      try {
                        localStorage.setItem('pokemart_meowth_payday', todayKey);
                      } catch {
                        // ignore storage quota errors
                      }
                      const bonus = gameStore.getState().keyItems.includes('amulet_coin') ? 225 : 150;
                      gameStore.addMoney(150);
                      sfx.confirm();
                      triggerCashRegisterAnimation(`PAY DAY +₽${bonus}`);
                      engine.callbacks.onBubble?.(
                        'Meowth Pay Day ✨',
                        `Ching-ching! Meowth scattered lucky coins! You received +₽${bonus}!`
                      );
                    },
                  },
                  {
                    label: '💰 Open Sell Loot Counter',
                    onClick: () => openMartView('sell'),
                  },
                  {
                    label: '🎒 Inspect Bag Inventory',
                    onClick: () => openMartView('bag'),
                  },
                  {
                    label: '👨‍💼 Talk to Clerk Kevin',
                    onClick: () => engine.walkToObject('clerk'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'services-shelf') {
            const gs = gameStore.getState();
            const disc = gameStore.getMartDiscountPct();
            const packPrice = Math.max(100, Math.round((1500 * (100 - disc)) / 100));
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Poké Balls Shelf · Cerulean Mart',
                `Bag Stock: Poké Ball ×${gs.bag.pokeball || 0} · Great Ball ×${gs.bag.greatball || 0} · Ultra Ball ×${gs.bag.ultraball || 0} · Premier ×${gs.bag.premierball || 0}.`,
                [
                  {
                    label: '🔴 Open Poké Balls Catalog',
                    onClick: () => openMartView('buy', 'balls'),
                  },
                  {
                    label: `🎁 Quick Buy 10× Poké Ball (₽${packPrice.toLocaleString()} + 1 Premier!)`,
                    onClick: buyTenPackPromo,
                  },
                ]
              );
            }
          } else if (prop.target.name === 'tech-tms') {
            const gs = gameStore.getState();
            const martTmIds = MART_DEPARTMENT_CATALOG.filter((i) => i.tmMoveId).map((i) => i.tmMoveId!);
            const ownedMartTms = martTmIds.filter((id) => gs.ownedTms.includes(id)).length;
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'TM & HM Optical Counter 💿',
                `Mart TM Collection: ${ownedMartTms}/${martTmIds.length} discs (Thunderbolt, Flamethrower, Surf, Ice Beam, Shadow Ball, Dragon Pulse, Earthquake, Psychic). Buy once, equip FREE anytime at the Poké Center!`,
                [
                  {
                    label: '💿 Open TM & HM Catalog',
                    onClick: () => openMartView('buy', 'tms'),
                  },
                  {
                    label: '🏥 Go to Poké Center (Equip TM)',
                    onClick: () => engine.callbacks.onNavigate('/reception'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'potions-shelf') {
            const gs = gameStore.getState();
            const disc = gameStore.getMartDiscountPct();
            const potionPrice = Math.max(10, Math.round((200 * (100 - disc)) / 100));
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Medicine & Utility Shelf 🧪',
                `Bag Stock: Potion ×${gs.bag.potion || 0} · Super ×${gs.bag.super_potion || 0} · Hyper ×${gs.bag.hyper_potion || 0} · Full Restore ×${gs.bag.full_restore || 0} · Revive ×${gs.bag.revive || 0} · Max Repel ×${gs.bag.repel || 0}.`,
                [
                  {
                    label: '🧪 Open Medicine Catalog',
                    onClick: () => openMartView('buy', 'medicine'),
                  },
                  {
                    label: `💧 Quick Buy 1× Potion (₽${potionPrice}${disc > 0 ? ` · VIP -${disc}%` : ''})`,
                    onClick: () => {
                      if (!gameStore.spendMoney(potionPrice)) {
                        sfx.bump();
                        engine.callbacks.onBubble?.('Medicine Shelf', `Not enough Pokédollars (need ₽${potionPrice})!`);
                        return;
                      }
                      gameStore.recordMartSpend(potionPrice);
                      gameStore.addBagItem('potion', 1);
                      sfx.cashRegister();
                      triggerCashRegisterAnimation('+1 POTION');
                      engine.callbacks.onBubble?.('Medicine Shelf ✨', `Purchased 1× Potion for ₽${potionPrice}! Added to your Bag.`);
                    },
                  },
                  {
                    label: '🥤 Walk to Drink Cooler',
                    onClick: () => engine.walkToObject('drink-cooler'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'drink-cooler') {
            const disc = gameStore.getMartDiscountPct();
            const waterPrice = Math.max(10, Math.round((100 * (100 - disc)) / 100));
            const lemonPrice = Math.max(10, Math.round((200 * (100 - disc)) / 100));
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Poké Mart Fresh Drinks Cooler 🥤',
                'Crisp Pokémon Vending Machine beverages! Stock up in your Bag or sip right here for an instant Party Heal & Sprint Boost.',
                [
                  {
                    label: '🥤 Open Fresh Drinks Shelf (Bag Stock)',
                    onClick: () => openMartView('buy', 'drinks'),
                  },
                  {
                    label: `💧 Drink Fresh Water Now (₽${waterPrice} · Heal + 25s Speed)`,
                    onClick: () => {
                      if (!gameStore.spendMoney(waterPrice)) {
                        sfx.bump();
                        engine.callbacks.onBubble?.('Fresh Drinks', `Not enough Pokédollars (need ₽${waterPrice})!`);
                        return;
                      }
                      gameStore.recordMartSpend(waterPrice);
                      gameStore.healAllParty();
                      engine.activateCoffeeBoost(25);
                      sfx.heal();
                      triggerCashRegisterAnimation('FRESH WATER!');
                      engine.callbacks.onBubble?.(
                        'Fresh Water 💧✨',
                        'Gulp-gulp! So refreshing! Party HP restored & walk speed boosted for 25 seconds!'
                      );
                    },
                  },
                  {
                    label: `🍋 Drink Lemonade Now (₽${lemonPrice} · Full Heal + Bond +8)`,
                    onClick: () => {
                      if (!gameStore.spendMoney(lemonPrice)) {
                        sfx.bump();
                        engine.callbacks.onBubble?.('Fresh Drinks', `Not enough Pokédollars (need ₽${lemonPrice})!`);
                        return;
                      }
                      gameStore.recordMartSpend(lemonPrice);
                      gameStore.healAllParty();
                      gameStore.boostLeadFriendship(8);
                      sfx.heal();
                      triggerCashRegisterAnimation('LEMONADE! +BOND');
                      engine.callbacks.onBubble?.(
                        'Lemonade 🍋✨',
                        'Your Partner Pokémon loved the sweet Lemonade! Full team HP restored & Lead Friendship increased!'
                      );
                    },
                  },
                ]
              );
            }
          } else if (prop.target.name === 'starter-packs') {
            const disc = gameStore.getMartDiscountPct();
            const packPrice = Math.max(100, Math.round((1500 * (100 - disc)) / 100));
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Classic 10+1 Poké Ball Promo Rack 🎁',
                `Every purchase of 10× Poké Balls (₽${packPrice.toLocaleString()}${disc > 0 ? `, VIP -${disc}%` : ''}) in one transaction automatically awards 1× FREE Premier Ball! Essential for catching & Shiny hunting.`,
                [
                  {
                    label: `🎁 Buy Now: 10× Poké Ball + 1 Premier (₽${packPrice.toLocaleString()})`,
                    onClick: buyTenPackPromo,
                  },
                  {
                    label: '📦 Open Expedition Bundles',
                    onClick: () => openMartView('buy', 'bundles'),
                  },
                  {
                    label: '🔴 Open Shop Panel (Qty ×10)',
                    onClick: () => openMartView('buy', 'balls', 10),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'key-showcase') {
            const gs = gameStore.getState();
            const ownedGear = ['super_rod', 'soothe_bell', 'amulet_coin'].filter((k) => gs.keyItems.includes(k)).length;
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Evolution Stones & Key Gear Showcase 💎',
                `Evolution Stones (Fire, Water, Thunder, Dawn) & Key Gear owned: ${ownedGear}/3 (Super Rod, Soothe Bell, Amulet Coin). Use Evolution Stones at Professor's Lab!`,
                [
                  {
                    label: '💎 Open Stones & Key Gear Showcase',
                    onClick: () => openMartView('buy', 'gear'),
                  },
                  {
                    label: "🔬 Go to Professor's Lab (Evolve)",
                    onClick: () => engine.callbacks.onNavigate('/lab'),
                  },
                ]
              );
            }
          } else {
            document.dispatchEvent(new CustomEvent(`town:${prop.target.name}`));
          }
        } else if (prop.target.type === 'note' && prop.target.text) {
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(prop.label, prop.target.text);
          } else {
            engine.callbacks.onDialogue(prop.label, [prop.target.text]);
          }
        } else if (prop.target.type === 'place' && prop.target.id) {
          if (prop.target.id === 'town') {
            engine.exitCurrentSceneToTown();
          } else {
            sfx.door();
            engine.callbacks.onNavigate(`/${prop.target.id}`);
          }
        }
        engine.wake();
      }
      return;
    }

    if (engine.currentScene === 'reception') {
      const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
      const fy = engine.playerPos.y + DIRS[engine.playerDir].y;
      const facingDeskNpcId =
        fx >= 5 && fx <= 9 && fy >= 4 && fy <= 5
          ? fx >= 8
            ? 'chansey'
            : 'mira'
          : null;
      const prop =
        (activeTarget ? RECEPTION_PROPS.find((p) => p.id === activeTarget) : undefined) ||
        (facingDeskNpcId ? RECEPTION_PROPS.find((p) => p.id === facingDeskNpcId) : undefined) ||
        RECEPTION_PROPS.find(
          (p) =>
            (fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
            (engine.playerPos.x >= p.x - 1 &&
              engine.playerPos.x <= p.x + p.w &&
              engine.playerPos.y >= p.y - 1 &&
              engine.playerPos.y <= p.y + p.h)
        );

      const openReceptionSection = (sectionId: string) => {
        const stationMap: Record<string, string> = {
          'healing-station-widget': 'healing-machine',
          'triage-scanner-section': 'triage-scanner',
          'bills-pc-section': 'pc-terminal',
          'move-relearner-section': 'partner-pod',
          'care-services-section': 'chansey',
          'wonder-trade-section': 'warp-globe',
        };
        if (stationMap[sectionId]) setHighlightedReceptionStation(stationMap[sectionId]);
        window.dispatchEvent(new CustomEvent('reception:focus-section', { detail: { section: sectionId } }));
      };

      if (prop) {
        sfx.select();
        if (prop.kind !== 'exit') setHighlightedReceptionStation(prop.id);
        if (prop.target.type === 'event' && prop.target.name) {
          if (prop.target.name === 'mira') {
            const gs = gameStore.getState();
            const injured = gs.party.filter((p) => p.hp < p.maxHp).length;
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Nurse Mira · Poké Center Front Desk',
                injured > 0
                  ? `Welcome to the Pokémon Center! ${injured} Pokémon in your Party could use a rest. Shall we restore your team to 100% HP for free?`
                  : `Welcome back to the Pokémon Center! Your team looks healthy (${gs.centerHealsCount || 0} visits logged). How may I help you today?`,
                [
                  {
                    label: '💖 Heal Entire Party (Free)',
                    onClick: () => {
                      openReceptionSection('healing-station-widget');
                      window.dispatchEvent(new CustomEvent('town:refill-balls'));
                      engine.callbacks.onBubble?.(
                        'Nurse Mira ✨',
                        '♪ Ding-ding-ding! Placing your Poké Balls onto the Recovery Machine — your team will be back to 100% HP in a moment!'
                      );
                    },
                  },
                  {
                    label: "🖥️ Open Bill's PC Box (60 Slots)",
                    onClick: () => openReceptionSection('bills-pc-section'),
                  },
                  {
                    label: '🩷 Move Relearner & TM Desk',
                    onClick: () => openReceptionSection('move-relearner-section'),
                  },
                  {
                    label: '♥ Care, Name Rater & Eggs',
                    onClick: () => openReceptionSection('care-services-section'),
                  },
                ]
              );
            } else {
              engine.callbacks.onDialogue('Nurse Mira', [
                "Welcome to the Pokémon Center! Restore your team or access Bill’s PC Box on the right.",
              ]);
            }
          } else if (prop.target.name === 'chansey') {
            sfx.select();
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Chansey 🥚 (Poké Center Medical Asst.)',
                'Chan-sey! 💖 Chansey cradles a warm Lucky Egg! Open the Care & Services tab for Daily Chansey Care, Name Rater, and Egg Incubator Warm-Up!',
                [
                  {
                    label: '♥ Open Chansey Care, Eggs & Name Rater',
                    onClick: () => openReceptionSection('care-services-section'),
                  },
                  {
                    label: '💖 Heal Party & Refill 10 Poké Balls',
                    onClick: () => {
                      openReceptionSection('healing-station-widget');
                      window.dispatchEvent(new CustomEvent('town:refill-balls'));
                      engine.callbacks.onBubble?.(
                        'Pokéball Healing Station ✨',
                        'Chan-sey! Restoring your entire Party to 100% HP & refilling Poké Balls to at least 10!'
                      );
                    },
                  },
                  {
                    label: '👩‍⚕️ Talk to Nurse Mira',
                    onClick: () => engine.walkToObject('mira'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'lounge-trainer') {
            sfx.select();
            const gs = gameStore.getState();
            const tips = [
              `Hey Trainer! When a move matches your Pokémon's Type (STAB), it deals +25% bonus power! Check the STAB filter in the Moves tab!`,
              `Full 6/6 Party? No need to deposit first — Bill's PC supports Direct Swap between your Active Party and PC Box!`,
              `Did you know Nurse Mira awards the Poké Center Care Ribbon to your Lead Pokémon after 5 healing visits? (You have ${gs.centerHealsCount || 0}/5!)`,
              `Got Pokémon Eggs from the Neighbour or Day Care? Check the Care tab to warm your Egg Incubator and cut -30 steps once per day!`,
              `You can reorder your Party slots AND reorder your 4 Battle Moves right from the Poké Center DS terminal!`,
            ];
            const tip = tips[Math.floor(Math.random() * tips.length)];
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble('Backpacker Ken · Visiting Trainer 🎒', tip, [
                {
                  label: "🖥️ Open Bill's PC (Direct Swap)",
                  onClick: () => openReceptionSection('bills-pc-section'),
                },
                {
                  label: '★ Open Move Tutor (STAB Filter)',
                  onClick: () => openReceptionSection('move-relearner-section'),
                },
                {
                  label: '♥ Open Care, Name Rater & Eggs',
                  onClick: () => openReceptionSection('care-services-section'),
                },
              ]);
            }
          } else if (prop.target.name === 'healing-machine') {
            openReceptionSection('healing-station-widget');
            window.dispatchEvent(new CustomEvent('town:refill-balls'));
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                '6-Slot Healing Machine ✨',
                '♪ Ding-ding-ding! Restoring all Party Pokémon slots to 100% HP and refilling emergency Poké Balls!',
                [
                  {
                    label: '📋 Open Party Status Panel',
                    onClick: () => openReceptionSection('healing-station-widget'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'pc-terminal') {
            sfx.select();
            const gs = gameStore.getState();
            openReceptionSection('bills-pc-section');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                "Bill's Pokémon Storage PC 🖥️",
                `Connected to Cloud Storage! Active Party: ${gs.party.length}/6 · PC Storage Box: ${gs.pcBox.length}/60 Pokémon. Manage Deposit, Withdraw, & Lead in the right panel!`,
                [
                  {
                    label: '🩷 Switch to Move Relearner',
                    onClick: () => openReceptionSection('move-relearner-section'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'directory-board') {
            sfx.select();
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Pokémon Town Directory Board 🗺️',
                "Quick guide to Zulfan’s Town: Poké Mart (items & sell loot), Professor's Lab (fossil revival & evolutions), Cascade Dojo (EVs & TMs), Berry Garden, Contest Hall, Game Corner, & Colosseum!",
                [
                  {
                    label: '🗺️ Open Town Map & Celebi Tracker',
                    onClick: () =>
                      document.dispatchEvent(new CustomEvent('town:open-modal', { detail: { target: 'map' } })),
                  },
                  {
                    label: '🏪 Quick Visit Poké Mart',
                    onClick: () => engine.callbacks.onNavigate('/mart'),
                  },
                  {
                    label: "🔬 Quick Visit Professor's Lab",
                    onClick: () => engine.callbacks.onNavigate('/lab'),
                  },
                  {
                    label: '🌿 Exit to Town Square',
                    onClick: () => engine.callbacks.onNavigate('/'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'partner-pod') {
            sfx.select();
            const gs = gameStore.getState();
            const lead = gs.party[0];
            const fName = engine.activeFollower
              ? `${engine.activeFollower.icon} ${engine.activeFollower.name}`
              : lead
                ? `${lead.icon} ${lead.name}`
                : 'Not Chosen Yet';
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Poké-Partner & Move Pod 🐾',
                `Active Partner: ${fName}${lead ? ` (Lv.${lead.level} · ❤️${lead.friendship})` : ''}. Swap followers, teach TM/Move Relearner moves, or test signature visual skills!`,
                [
                  {
                    label: '🩷 Open Move Relearner & TMs',
                    onClick: () => openReceptionSection('move-relearner-section'),
                  },
                  {
                    label: '🐾 Open Partner Hub (Follower / Ride)',
                    onClick: () => window.dispatchEvent(new CustomEvent('town:open-partner-hub')),
                  },
                  {
                    label: "🖥️ Open Bill's PC Box",
                    onClick: () => openReceptionSection('bills-pc-section'),
                  },
                  ...(engine.activeFollower
                    ? [
                      {
                        label: `⚡ Test ${engine.activeFollower.name}'s Move`,
                        onClick: () => {
                          if (engine.activeFollower) {
                            engine.triggerSignatureMove(engine.activeFollower.id, 4, 3);
                          }
                        },
                      },
                    ]
                    : []),
                ]
              );
            }
          } else if (prop.target.name === 'warp-globe') {
            sfx.confirm();
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Holographic Fast-Travel Globe 🌐',
                "Hologram projection of all Zulfan’s Town regions & alternate realms! Instant Fly (HM02) or link to GTS Wonder Trade.",
                [
                  {
                    label: '🌐 Open Wonder Trade GTS Terminal',
                    onClick: () => openReceptionSection('wonder-trade-section'),
                  },
                  {
                    label: '🗺️ Open Town Fast-Travel Map',
                    onClick: () =>
                      document.dispatchEvent(new CustomEvent('town:open-modal', { detail: { target: 'map' } })),
                  },
                  {
                    label: '👑 Open Hall of Fame & Champion Card',
                    onClick: () => window.dispatchEvent(new CustomEvent('town:open-hall-of-fame')),
                  },
                  {
                    label: '👾 Portal to Digi-Sanctuary',
                    onClick: () => engine.callbacks.onNavigate('/digimon'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'triage-scanner') {
            sfx.select();
            const gs = gameStore.getState();
            const healthy = gs.party.filter((p) => p.hp > 0).length;
            const totalHp = gs.party.reduce((acc, p) => acc + p.hp, 0);
            const totalMax = gs.party.reduce((acc, p) => acc + p.maxHp, 0);
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Party Vitality Scanner 🩺',
                `Team Scan: ${healthy}/${gs.party.length} Healthy (Total HP ${totalHp}/${totalMax}) · PC Box: ${gs.pcBox.length}/60 · Gym Badges: ${gs.badges.length}/8 · Heart Scales: ×${gs.bag.heart_scale || 0} · Wallet: ₽${gs.pokedollars}.`,
                [
                  {
                    label: '🩺 Open Party Diagnostics & Type Scanner',
                    onClick: () => openReceptionSection('triage-scanner-section'),
                  },
                  {
                    label: '💖 Heal & Chansey Overcharge (+15 Balls)',
                    onClick: () => {
                      openReceptionSection('healing-station-widget');
                      window.dispatchEvent(new CustomEvent('reception:overcharge-balls'));
                    },
                  },
                  {
                    label: '🩷 Open Move Relearner',
                    onClick: () => openReceptionSection('move-relearner-section'),
                  },
                  {
                    label: "🖥️ Open Bill's PC Box",
                    onClick: () => openReceptionSection('bills-pc-section'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'latias-medic') {
            triggerLatiasBlessing(1600);
            sfx.heal();
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Latias · Poké Center Recovery Guardian 💖',
                'Latias hovers gently in a warm pink mist, soothing tired Trainers and Pokémon alike!',
                [
                  {
                    label: '💖 Latias Mist Heal (100% Party HP)',
                    onClick: () => {
                      gameStore.healAllParty();
                      triggerLatiasBlessing(1800);
                      sfx.heal();
                      engine.callbacks.onRefill();
                      engine.callbacks.onBubble?.(
                        'Latias · Mist Recovery ✨',
                        'Latias enveloped your entire Pokémon Party in soothing crimson light! 100% HP restored & Poké Balls topped up!'
                      );
                    },
                  },
                  {
                    label: '✈️ Eon Tailwind Speed Boost (+35s)',
                    onClick: () => {
                      triggerLatiasBlessing(1600);
                      engine.activateCoffeeBoost(35);
                      sfx.confirm();
                    },
                  },
                  {
                    label: '🏥 Open Poké Center Panel',
                    onClick: () => openReceptionSection('healing-station-widget'),
                  },
                ]
              );
            }
          } else if (prop.target.name === 'waiting-couch') {
            sfx.select();
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Poké Center Trainer Lounge 🛋️',
                'Plush lounge seating for weary Trainers! Rest your team, grab a Lucky Egg Speed Boost, or open the full Poké Center terminal.',
                [
                  {
                    label: '💤 Rest on Couch (Heal 100% Party)',
                    onClick: () => {
                      gameStore.healAllParty();
                      sfx.heal();
                      engine.callbacks.onBubble?.(
                        'Cozy Rest 🛋️✨',
                        'You and your Pokémon team rested on the Lounge sofa. All HP restored to 100%!'
                      );
                    },
                  },
                  {
                    label: '🥚 Grab Lucky Egg Speed Boost (25s)',
                    onClick: () => {
                      engine.activateCoffeeBoost(25);
                      sfx.confirm();
                    },
                  },
                  {
                    label: '🏥 Open Full Poké Center Panel',
                    onClick: () => openReceptionSection('healing-station-widget'),
                  },
                ]
              );
            }
          } else {
            document.dispatchEvent(new CustomEvent(`town:${prop.target.name}`));
          }
        } else if (prop.target.type === 'note' && prop.target.text) {
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(prop.label, prop.target.text);
          } else {
            engine.callbacks.onDialogue(prop.label, [prop.target.text]);
          }
        } else if (prop.target.type === 'place' && prop.target.id) {
          if (prop.target.id === 'town') {
            engine.exitCurrentSceneToTown();
          } else {
            sfx.door();
            engine.callbacks.onNavigate(`/${prop.target.id}`);
          }
        }
        engine.wake();
      }
      return;
    }

    if (engine.currentScene === 'arcade') {
      const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
      const fy = engine.playerPos.y + DIRS[engine.playerDir].y;
      const prop =
        (activeTarget ? ARCADE_PROPS.find((p) => p.id === activeTarget) : undefined) ||
        ARCADE_PROPS.find(
          (p) =>
            (fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
            (engine.playerPos.x >= p.x - 1 &&
              engine.playerPos.x <= p.x + p.w &&
              engine.playerPos.y >= p.y - 1 &&
              engine.playerPos.y <= p.y + p.h)
        );

      const openArcadeView = (tab: 'voltorb' | 'slots' | 'claw' | 'prizes' | 'mancala', propId?: string) => {
        if (propId) setHighlightedArcadeStation(propId);
        window.dispatchEvent(new CustomEvent('town:set-panel-open', { detail: { open: true } }));
        window.dispatchEvent(new CustomEvent('arcade:focus-section', { detail: { tab } }));
      };

      if (prop) {
        sfx.select();
        const gs = gameStore.getState();

        if (prop.target.type === 'event' && prop.target.name) {
          if (prop.target.name === 'mancala') {
            const st = loadArcadeStats();
            setHighlightedArcadeStation('robot');
            triggerArcadeAnimation('DEOXYS MANCALA', '#7df9ff', 'deoxys', 'robot');
            engine.callbacks.onBubble?.(
              'Deoxys · Cosmic Arena & Mancala',
              `Coins: ${gs.coins} | Mancala: ${st.mancalaWins}W-${st.mancalaLosses}L-${st.mancalaDraws}D | 2v2 Wins: ${st.deoxysBattlesWon || 0}. Challenge Deoxys in Kalah Mancala or Full-Screen Cosmic 2v2 Pokemon Battle!`,
              [
                {
                  label: 'Challenge Deoxys (Game Boy Mancala)',
                  onClick: () => document.dispatchEvent(new CustomEvent('town:mancala')),
                },
                {
                  label: 'Cosmic 2v2 Battle (+120 Coins & +10 BP)',
                  onClick: () => {
                    const stNow = gameStore.getState();
                    const leadLvl = stNow.party[0]?.level || 22;
                    window.dispatchEvent(
                      new CustomEvent('town:trainer-battle', {
                        detail: { trainer: buildDeoxysCosmicBattleTrainer(leadLvl) },
                      })
                    );
                  },
                },
                { label: 'Open Deoxys & Floor Panel', onClick: () => openArcadeView('mancala', 'robot') },
              ]
            );
          } else if (prop.target.name === 'arcade-voltorb') {
            triggerArcadeAnimation('VOLTORB FLIP!', '#4ade80', 'win', 'voltorb-flip');
            openArcadeView('voltorb', 'voltorb-flip');
            engine.callbacks.onBubble?.(
              'Voltorb Flip Cabinet',
              `HGSS 5×5 Logic Puzzle opened in the side panel! Reveal 2× & 3× multipliers without flipping Voltorbs. Current Coins: ${gs.coins}.`,
              [{ label: 'Focus Voltorb Flip', onClick: () => openArcadeView('voltorb', 'voltorb-flip') }]
            );
          } else if (prop.target.name === 'arcade-prize') {
            sfx.martChime();
            triggerArcadeAnimation('PRIZE COUNTER', '#fde047', 'prize', 'prize-kiosk');
            openArcadeView('prizes', 'prize-kiosk');
            engine.callbacks.onBubble?.(
              'Prize Exchange Kiosk',
              `Redeem your ${gs.coins} Game Coins for exclusive Eevee (Lv.12), Porygon (Lv.15), Dratini (Lv.18 — Shiny chance!), 4 TMs, Dawn Stone, Heart Scale, Star Piece, or Gold Nugget!`,
              [{ label: 'Browse Prize Counter', onClick: () => openArcadeView('prizes', 'prize-kiosk') }]
            );
          } else if (prop.target.name === 'scoreboard') {
            const st = loadArcadeStats();
            const foundSpares = getClaimedSpareCabinets().length;
            setHighlightedArcadeStation('scoreboard');
            triggerArcadeAnimation('SCOREBOARD', '#c084fc', 'coin', 'scoreboard');
            engine.callbacks.onBubble?.(
              'Game Corner Scoreboard',
              `YOUR STATS — Mancala: ${st.mancalaWins}W-${st.mancalaLosses}L-${st.mancalaDraws}D · Voltorb Clears: ${st.voltorbClears} (Best Pot: ${st.voltorbBestPot} Coins) · Claw Jackpots: ${st.clawJackpots}/${st.clawPlays} · Spare Coins: ${foundSpares}/${ARCADE_SPARE_CABINET_IDS.length}. DEOXYS AI: Easy 48-12-4 | Med 89-3-2 | Hard 142-0-0.`,
              [{ label: 'Open Stats & Floor', onClick: () => openArcadeView('mancala', 'scoreboard') }]
            );
          } else if (prop.target.name === 'arcade-claw') {
            setHighlightedArcadeStation('claw');
            engine.callbacks.onBubble?.(
              'Neon Plush Claw Machine',
              `Play the interactive Timing Claw Crane for 20 Game Coins (You have ${gs.coins} Coins)! Hit the Gold Zone for +55 Coins Jackpot or Star Piece, or grab Heart Scales, Luxury Balls & Berries!`,
              [
                {
                  label: 'Open Timing Claw Game (20 Coins)',
                  onClick: () => openArcadeView('claw', 'claw'),
                },
                {
                  label: 'Quick Drop Now (20 Coins)',
                  onClick: () => {
                    const res = playClawMachine();
                    engine.callbacks.onBubble?.(res.title, res.message);
                  },
                },
              ]
            );
          } else if (prop.target.name === 'arcade-vending') {
            const lead = gs.party[0];
            setHighlightedArcadeStation('vending');
            const vendingActions: BubbleAction[] = lead
              ? [
                  {
                    label: 'Fresh Water (₽50 · +20 HP)',
                    onClick: () => {
                      const r = buyArcadeVendingItem('water', 'drink', 0);
                      engine.callbacks.onBubble?.('Fresh Water', r.message);
                    },
                  },
                  {
                    label: 'Soda Pop (₽100 · +50 HP)',
                    onClick: () => {
                      const r = buyArcadeVendingItem('soda', 'drink', 0);
                      engine.callbacks.onBubble?.('Soda Pop', r.message);
                    },
                  },
                  {
                    label: 'Lemonade to Bag (₽160)',
                    onClick: () => {
                      const r = buyArcadeVendingItem('lemonade', 'bag', 0);
                      engine.callbacks.onBubble?.('Lemonade', r.message);
                    },
                  },
                  {
                    label: 'Buy 50 Coins (₽250)',
                    onClick: () => {
                      const r = buyArcadeVendingItem('coins');
                      engine.callbacks.onBubble?.('Coin Dispenser', r.message);
                    },
                  },
                ]
              : [
                  {
                    label: 'Fresh Water to Bag (₽50)',
                    onClick: () => {
                      const r = buyArcadeVendingItem('water', 'bag');
                      engine.callbacks.onBubble?.('Fresh Water', r.message);
                    },
                  },
                  {
                    label: 'Soda Pop to Bag (₽100)',
                    onClick: () => {
                      const r = buyArcadeVendingItem('soda', 'bag');
                      engine.callbacks.onBubble?.('Soda Pop', r.message);
                    },
                  },
                  {
                    label: 'Buy 50 Coins (₽250)',
                    onClick: () => {
                      const r = buyArcadeVendingItem('coins');
                      engine.callbacks.onBubble?.('Coin Dispenser', r.message);
                    },
                  },
                ];
            engine.callbacks.onBubble?.(
              'Game Corner Vending & Coin Dispenser',
              `Wallet: ₽${gs.pokedollars} · Coins: ${gs.coins}${lead ? ` · Lead ${lead.nickname || lead.name} HP: ${lead.hp}/${lead.maxHp}` : ' · No Active Party (drinks will store safely in Bag)'}. Pick a drink or top up Game Coins:`,
              vendingActions
            );
          } else if (prop.target.name === 'arcade-slots') {
            setHighlightedArcadeStation('slot-machine');
            triggerArcadeAnimation('777 SLOTS!', '#fde047', 'coin', 'slot-machine');
            engine.callbacks.onBubble?.(
              'Goldenrod 777 Slot Bank',
              `Game Coins: ${gs.coins}. Line up 777 or Pikachu triples on the 3-reel machine to trigger 2x Fever Mode!`,
              [{ label: 'Open 777 Slot Machine', onClick: () => openArcadeView('slots', 'slot-machine') }]
            );
          } else if (prop.target.name === 'arcade-poster') {
            setHighlightedArcadeStation('secret-poster');
            const posterRes = claimSecretPosterCoins();
            engine.callbacks.onBubble?.('Game Corner Lucky Poster', posterRes.message, [
              { label: 'View Game Corner Hall Status', onClick: () => openArcadeView('mancala', 'secret-poster') },
            ]);
          } else if (prop.target.name === 'arcade-cabinet') {
            const bonus = tryCollectCabinetSpareCoin(prop.id);
            const foundCount = getClaimedSpareCabinets().length;
            const baseText = prop.target.text || `${prop.label} hums with neon CRT phosphor.`;
            engine.callbacks.onBubble?.(
              prop.label,
              bonus
                ? `${baseText} ...Clink! You found +5 spare Game Coins left in the coin return! (${foundCount}/${ARCADE_SPARE_CABINET_IDS.length} retro cabinets checked)`
                : `${baseText} (Coin return already checked · ${foundCount}/${ARCADE_SPARE_CABINET_IDS.length} cabinets found)`
            );
          } else {
            document.dispatchEvent(new CustomEvent(`town:${prop.target.name}`));
          }
        } else if (prop.target.type === 'note' && prop.target.text) {
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(prop.label, prop.target.text);
          } else {
            engine.callbacks.onDialogue(prop.label, [prop.target.text]);
          }
        } else if (prop.target.type === 'place' && prop.target.id) {
          if (prop.target.id === 'town') {
            engine.exitCurrentSceneToTown();
          } else {
            sfx.door();
            engine.callbacks.onNavigate(`/${prop.target.id}`);
          }
        }
        engine.wake();
      }
      return;
    }

    if (engine.currentScene === 'lab') {
      const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
      const fy = engine.playerPos.y + DIRS[engine.playerDir].y;
      const prop =
        (activeTarget ? LAB_PROPS.find((p) => p.id === activeTarget) : undefined) ||
        LAB_PROPS.find(
          (p) =>
            (fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
            (engine.playerPos.x >= p.x - 1 &&
              engine.playerPos.x <= p.x + p.w &&
              engine.playerPos.y >= p.y - 1 &&
              engine.playerPos.y <= p.y + p.h)
        );

      const openLabView = (tab: 'fossil' | 'evo' | 'gene' | 'dex' | 'research') => {
        const stationMap: Record<'fossil' | 'evo' | 'gene' | 'dex' | 'research', string> = {
          fossil: 'lab-bench',
          evo: 'lab-whiteboard',
          gene: 'jetson-rig',
          dex: 'lab-posters',
          research: 'prof-zulfan',
        };
        setHighlightedLabStation(stationMap[tab]);
        window.dispatchEvent(new CustomEvent('lab:focus-section', { detail: { tab } }));
      };

      const scanDailyLabFossil = () => {
        const today = new Date().toISOString().slice(0, 10);
        const claimed = (() => {
          try {
            return localStorage.getItem('pokelab_daily_fossil_scan') === today;
          } catch {
            return false;
          }
        })();
        if (claimed) {
          sfx.blip();
          engine.callbacks.onBubble?.(
            'Pheromosa · Daily Fossil Scan',
            "Today's rock samples have already been scanned! Return tomorrow or earn Fossils from Research Quests, Pokédex Evaluation & Dowsing Radar (Key G) in town."
          );
          return;
        }
        try {
          localStorage.setItem('pokelab_daily_fossil_scan', today);
        } catch {
          // ignore storage quota
        }
        const pool: Array<{ key: 'helix_fossil' | 'dome_fossil' | 'old_amber'; name: string; short: string }> = [
          { key: 'helix_fossil', name: 'Helix Fossil (Omanyte)', short: 'HELIX FOSSIL' },
          { key: 'dome_fossil', name: 'Dome Fossil (Kabuto)', short: 'DOME FOSSIL' },
          { key: 'old_amber', name: 'Old Amber (Aerodactyl)', short: 'OLD AMBER' },
        ];
        const pick = pool[Math.floor(Math.random() * pool.length)];
        gameStore.addBagItem(pick.key, 1);
        triggerLabEffect('scan', `FOUND ${pick.short}!`, '#7dd3fc');
        sfx.catchSuccess();
        engine.callbacks.onBubble?.(
          'Pheromosa · Fossil Discovery ✨',
          `Pheromosa scanned an ancient rock slab in 0.2 seconds! You found 1× ${pick.name}! Revive it at the Fossil Reviver Machine!`,
          [
            {
              label: '🦴 Revive Now at Fossil Reviver',
              onClick: () => openLabView('fossil'),
            },
          ]
        );
      };

      if (prop) {
        sfx.select();
        if (prop.kind !== 'exit') setHighlightedLabStation(prop.id);
        const gs = gameStore.getState();
        const fossilTotal =
          (gs.bag.helix_fossil || 0) + (gs.bag.dome_fossil || 0) + (gs.bag.old_amber || 0);

        if (prop.target.type === 'event' && prop.target.name === 'prof-zulfan') {
          const hasCharm = gs.keyItems.includes('shiny_charm');
          const profText = `PROF. ZULFAN: "Welcome to my Pokémon Research Lab! Your Critterdex stands at ${gs.caught.length}/12 species (${gs.fossilsRevived} Fossils revived, ${gs.evolutionsDone} Evolutions)${hasCharm ? ' — Shiny Charm active (2× Shiny odds)!' : ''}. Let's analyze your team or evaluate your Dex!"`;
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble("🧪 Prof. Zulfan · Head Pokémon Researcher", profText, [
              {
                label: '🧪 Open Research Quests & Team Analyzer',
                onClick: () => openLabView('research'),
              },
              {
                label: '📖 Pokédex Evaluation & Shiny Charm',
                onClick: () => openLabView('dex'),
              },
              {
                label: '✨ Open Evolution Chamber',
                onClick: () => openLabView('evo'),
              },
              {
                label: '🦴 Open Fossil DNA Lab',
                onClick: () => openLabView('fossil'),
              },
            ]);
          } else {
            engine.callbacks.onDialogue("🧪 Prof. Zulfan · Head Pokémon Researcher", [profText]);
          }
        } else if (prop.target.type === 'event' && prop.target.name === 'pheromosa') {
          const pheroText = `PHEROMOSA (UB-02 · Lab Assistant): "Your Pokédex has ${gs.caught.length}/12 species registered and you carry ${fossilTotal} Ancient Fossils. Want a daily rock scan or open a Lab station?"`;
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble("Pheromosa · Professor's Lab Assistant ✨", pheroText, [
              {
                label: '⛏️ Daily Lab Rock Scan (Free Fossil)',
                onClick: scanDailyLabFossil,
              },
              {
                label: '🦴 Open Fossil Reviver Machine',
                onClick: () => openLabView('fossil'),
              },
              {
                label: '✨ Open Evolution Chamber',
                onClick: () => openLabView('evo'),
              },
              {
                label: '📖 Pokédex Evaluation & Rewards',
                onClick: () => openLabView('dex'),
              },
            ]);
          } else {
            engine.callbacks.onDialogue("Pheromosa · Professor's Lab Assistant ✨", [pheroText]);
          }
        } else if (prop.target.type === 'event' && prop.target.name === 'dr-clara') {
          const claraText = `DR. CLARA (Bio-Geneticist): "Hi Trainer! Ready to synthesize EV Hyper-Training Serums, exchange duplicate Fossils 2-for-1, or log today's Bio-Vivarium Ecosystem Study?"`;
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble('🧬 Dr. Clara · Gene Lab & Bio-Vivarium', claraText, [
              {
                label: '🧬 Open Gene Lab & EV Serums',
                onClick: () => openLabView('gene'),
              },
              {
                label: '📖 Check Pokédex Habitat Tracker',
                onClick: () => openLabView('dex'),
              },
            ]);
          } else {
            engine.callbacks.onDialogue('🧬 Dr. Clara · Gene Lab & Bio-Vivarium', [claraText]);
          }
        } else if (prop.target.type === 'event' && prop.target.name === 'lab-crest') {
          const crestText = `PROFESSOR ZULFAN'S POKÉMON LAB · Ancient Fossil Reconstruction, Evolution & Mega Ascension Chamber, Starter Briefcase, and Pokédex Evaluation with Exp. Share & Master Ball rewards!`;
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble("🔬 Professor Zulfan's Lab Crest", crestText, [
              {
                label: '🔴 Open 3-Poké Ball Starter Case',
                onClick: () => window.dispatchEvent(new CustomEvent('town:open-starter-briefcase')),
              },
              {
                label: '🦴 Fossil Reviver Machine',
                onClick: () => openLabView('fossil'),
              },
              {
                label: '✨ Evolution Chamber',
                onClick: () => openLabView('evo'),
              },
              {
                label: '📖 Pokédex Evaluation',
                onClick: () => openLabView('dex'),
              },
            ]);
          } else {
            engine.callbacks.onDialogue("🔬 Professor Zulfan's Lab Crest", [crestText]);
          }
        } else if (prop.target.type === 'event' && prop.target.name === 'starter-tray') {
          const starterText =
            gs.starterId
              ? `The Professor's Starter Briefcase holds 3 capsules: Lucario (Aura), Charizard (Flame), & Samurott (Wave). Your current Lead: ${gs.party[0]?.name || 'Partner'} Lv.${gs.party[0]?.level || 5}!`
              : 'Three gleaming Poké Balls await in the Starter Briefcase! Pick your first partner: Lucario (Fighting/Steel), Charizard (Fire/Dragon), or Samurott (Water)!';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble('🔴 3-Poké Ball Starter Briefcase', starterText, [
              {
                label: '🔴 Open Starter Briefcase Now',
                onClick: () => window.dispatchEvent(new CustomEvent('town:open-starter-briefcase')),
              },
              {
                label: '✨ Check Evolution Chamber',
                onClick: () => openLabView('evo'),
              },
            ]);
          } else {
            engine.callbacks.onDialogue('🔴 3-Poké Ball Starter Briefcase', [starterText]);
          }
        } else if (prop.target.type === 'event' && prop.target.name === 'jetson-rig') {
          const shinyPct = gs.keyItems.includes('shiny_charm') ? '24%' : '12%';
          const rigText = `FOSSIL DNA & GENE SCANNER · In Bag: Helix Fossil ×${gs.bag.helix_fossil || 0} · Dome Fossil ×${gs.bag.dome_fossil || 0} · Old Amber ×${gs.bag.old_amber || 0}. Current Shiny Revival Odds: ${shinyPct}!`;
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble('🧬 Ancient Fossil DNA & Gene Scanner', rigText, [
              {
                label: '🧬 Open Gene Lab & EV Serums',
                onClick: () => openLabView('gene'),
              },
              {
                label: '🦴 Open Fossil Reviver Machine',
                onClick: () => openLabView('fossil'),
              },
              {
                label: '⛏️ Daily Lab Rock Scan',
                onClick: scanDailyLabFossil,
              },
            ]);
          } else {
            engine.callbacks.onDialogue('🧬 Ancient Fossil DNA & Gene Scanner', [rigText]);
          }
        } else if (prop.target.type === 'event' && prop.target.name === 'lab-bench') {
          const benchText = `RECONSTRUCTION & EVOLUTION DESK · Revive Ancient Fossils into Omanyte, Kabuto, or Aerodactyl, or awaken Mega Lucario, Mega Charizard X, & Hisuian Samurott!`;
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble('🦴 Fossil Reviver & Lab Bench', benchText, [
              {
                label: '🦴 Open Fossil Reviver Tab',
                onClick: () => openLabView('fossil'),
              },
              {
                label: '✨ Open Evolution Chamber Tab',
                onClick: () => openLabView('evo'),
              },
            ]);
          }
        } else if (prop.target.type === 'event' && prop.target.name === 'lab-posters') {
          const posterText = `POKÉDEX EVALUATION BOARD · Progress: ${gs.caught.length}/12 species. Claim rewards at 2 Dex (Helix Fossil), 5 Dex (Exp. Share + Dome Fossil), 8 Dex (Old Amber + Dawn Stone), 10 Dex (MASTER BALL), and 12/12 (SHINY CHARM 2× + Diploma)!`;
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble('📖 Pokédex Evaluation Board', posterText, [
              {
                label: '🎁 Open Evaluation & Habitat Tracker',
                onClick: () => openLabView('dex'),
              },
              {
                label: '📘 Open Full Critterdex',
                onClick: () => document.dispatchEvent(new CustomEvent('town:open-modal', { detail: { target: 'dex' } })),
              },
            ]);
          }
        } else if (prop.target.type === 'event' && prop.target.name === 'lab-whiteboard') {
          const stoneCount =
            (gs.bag.fire_stone || 0) +
            (gs.bag.water_stone || 0) +
            (gs.bag.thunder_stone || 0) +
            (gs.bag.dawn_stone || 0);
          const wbText = `EVOLUTION & MEGA ASCENSION CHART · Stones in Bag: ${stoneCount}. Includes 4-Way Eevee (Vaporeon/Jolteon/Flareon/Espeon), Thunder Stone (Pikachu → Raichu, Magneton → Magnezone), Fossil Evos & Mega Ascensions!`;
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble('✨ Evolution Chart Whiteboard', wbText, [
              {
                label: '✨ Open Evolution Chamber',
                onClick: () => openLabView('evo'),
              },
              {
                label: '🏪 Buy Evolution Stones at Poké Mart',
                onClick: () => engine.callbacks.onNavigate('/mart'),
              },
            ]);
          }
        } else if (prop.target.type === 'event' && prop.target.name === 'vivarium') {
          const vivText =
            'BIO-VIVARIUM HABITAT · Check the Pokédex Habitat Tracker for exact town locations of missing species, or open the Research Team Type Analyzer!';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble('🌿 Bio-Vivarium Pokémon Habitat', vivText, [
              {
                label: '🧬 Daily Vivarium Study (+₽250)',
                onClick: () => openLabView('gene'),
              },
              {
                label: '🧪 Open Team Type Analyzer',
                onClick: () => openLabView('research'),
              },
              {
                label: '📖 Check Habitat Tracker',
                onClick: () => openLabView('dex'),
              },
              {
                label: '🗺️ Open Town Map & Celebi Radar',
                onClick: () => document.dispatchEvent(new CustomEvent('town:open-modal', { detail: { target: 'map' } })),
              },
            ]);
          } else {
            engine.callbacks.onDialogue('🌿 Bio-Vivarium Pokémon Habitat', [vivText]);
          }
        } else if (prop.target.type === 'event' && prop.target.name === 'book-fossil') {
          const shinyPct = gs.keyItems.includes('shiny_charm') ? '24%' : '12%';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(
              '📚 Ancient Fossil Encyclopedia',
              `Helix Fossil revives Omanyte (Rock/Water), Dome Fossil revives Kabuto (Rock/Water), and Old Amber revives Aerodactyl (Rock/Flying) — currently ${shinyPct} chance of being born Shiny!`,
              [
                { label: '🦴 Open Fossil Reviver', onClick: () => openLabView('fossil') },
                {
                  label: '📖 Open Battle Book (Types & Chart)',
                  onClick: () =>
                    window.dispatchEvent(
                      new CustomEvent('town:open-battle-book', { detail: { tab: 'chart' } })
                    ),
                },
              ]
            );
          }
        } else if (prop.target.type === 'event' && prop.target.name === 'book-evo') {
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(
              '📚 Journal of Evolution & Stones',
              'Pokémon evolved in the Evolution Chamber immediately gain +24 to +30 permanent Max HP and learn elite signature moves like Hyper Beam, Dragon Pulse, or Psychic!',
              [
                { label: '✨ Open Evolution Chamber', onClick: () => openLabView('evo') },
                {
                  label: '📖 Open Battle Book (0× Immunities)',
                  onClick: () =>
                    window.dispatchEvent(
                      new CustomEvent('town:open-battle-book', { detail: { tab: 'immunities' } })
                    ),
                },
              ]
            );
          }
        } else if (prop.target.type === 'event' && prop.target.name === 'book-dex') {
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(
              '📚 Pokédex & Battle Manual',
              'Register 5 species to unlock the Exp. Share Key Item (bench Party members gain 50% XP!), 10 species for a Master Ball, or open the Interactive Battle Book for all 18 types & formulas!',
              [
                { label: '🧬 Open Pokédex Evaluation', onClick: () => openLabView('dex') },
                {
                  label: '📖 Open Battle Book (Party Scanner)',
                  onClick: () =>
                    window.dispatchEvent(
                      new CustomEvent('town:open-battle-book', { detail: { tab: 'party' } })
                    ),
                },
              ]
            );
          }
        } else if (prop.target.type === 'event' && prop.target.name) {
          document.dispatchEvent(new CustomEvent(`town:${prop.target.name}`));
        } else if (prop.target.type === 'note' && prop.target.text) {
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(prop.label, prop.target.text);
          } else {
            engine.callbacks.onDialogue(prop.label, [prop.target.text]);
          }
        } else if (prop.target.type === 'place' && prop.target.id) {
          if (prop.target.id === 'town') {
            engine.exitCurrentSceneToTown();
          } else {
            sfx.door();
            engine.callbacks.onNavigate(`/${prop.target.id}`);
          }
        }
        engine.wake();
      }
      return;
    }

    if (engine.currentScene === 'dev') {
      const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
      const fy = engine.playerPos.y + DIRS[engine.playerDir].y;
      const prop =
        (activeTarget ? DEV_PROPS.find((p) => p.id === activeTarget) : undefined) ||
        DEV_PROPS.find(
          (p) =>
            (fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
            (engine.playerPos.x >= p.x - 1 &&
              engine.playerPos.x <= p.x + p.w &&
              engine.playerPos.y >= p.y - 1 &&
              engine.playerPos.y <= p.y + p.h)
        );

      const openDojoView = (tab: 'ev' | 'tutor' | 'gym' | 'spar' | 'mastery') => {
        const stationMap: Record<'ev' | 'tutor' | 'gym' | 'spar' | 'mastery', string> = {
          ev: 'radar',
          tutor: 'telemetry',
          gym: 'snorlax',
          spar: 'console-edge',
          mastery: 'dojo-coach',
        };
        setHighlightedDevStation(stationMap[tab]);
        window.dispatchEvent(new CustomEvent('dev:focus-section', { detail: { tab } }));
      };

      const runCanvasEvDrill = (stat: 'hp' | 'atk' | 'crit', title: string, desc: string) => {
        const gs = gameStore.getState();
        const lead = gs.party[0];
        if (!lead) {
          engine.callbacks.onBubble?.(title, 'Choose your Starter Pokémon in Town Square first!');
          return;
        }
        const delta = stat === 'hp' ? 8 : stat === 'atk' ? 5 : 4;
        const cap = stat === 'hp' ? 60 : stat === 'atk' ? 30 : 25;
        const curVal = lead.evBonus?.[stat] || 0;
        engine.callbacks.onBubble?.(
          title,
          `${desc} Lead ${lead.nickname || lead.name} (${stat.toUpperCase()} EV: +${curVal}/${cap}) | Wallet: ₽${gs.pokedollars}.`,
          [
            {
              label: curVal >= cap ? `✓ ${stat.toUpperCase()} EV MAXED (+${cap})` : `Run ${stat.toUpperCase()} Drill (₽220 -> +${delta})`,
              onClick: () => {
                // Validate EV cap BEFORE spending money (prevents Amulet Coin refund exploit!)
                const live = gameStore.getState();
                const liveLead = live.party[0];
                const liveVal = liveLead?.evBonus?.[stat] || 0;
                if (!liveLead || liveVal >= cap) {
                  sfx.blip();
                  engine.callbacks.onBubble?.(title, `${liveLead?.nickname || liveLead?.name || 'Lead'} has already maxed ${stat.toUpperCase()} EVs (+${cap})!`);
                  return;
                }
                if (!gameStore.spendMoney(220)) {
                  sfx.bump();
                  engine.callbacks.onBubble?.(title, 'Not enough Pokédollars (need ₽220 per EV drill — or try Free Sparring in the Sparring tab!).');
                  return;
                }
                gameStore.addEvBonus(0, stat, delta);
                const bondGain = live.keyItems.includes('soothe_bell') ? 10 : 5;
                sfx.catchSuccess();
                triggerDevDojoAnimation(`+${delta} ${stat.toUpperCase()} EV!`, '#38bdf8', 'ev');
                engine.callbacks.onBubble?.(title, `Training complete! ${liveLead.nickname || liveLead.name} gained +${delta} permanent ${stat.toUpperCase()} EVs & +${bondGain} Friendship!`);
              },
            },
            { label: '🥊 Free Reflex Sparring Drill', onClick: () => openDojoView('spar') },
            { label: 'Open EV Training Tab', onClick: () => openDojoView('ev') },
          ]
        );
      };

      if (prop) {
        sfx.select();
        if (prop.kind !== 'exit') setHighlightedDevStation(prop.id);
        const gs = gameStore.getState();
        const lead = gs.party[0];

        if (prop.target.type === 'event' && prop.target.name) {
          if (prop.target.name === 'dojo-drill-hp') {
            runCanvasEvDrill('hp', 'Iron Guard Drill Station', 'Permanent defense & vitality training (+8 Max HP per drill).');
          } else if (prop.target.name === 'dojo-drill-atk') {
            runCanvasEvDrill('atk', 'Power Punch Drill Station', 'Strike training (+5 ATK EV, +7.5% permanent move power).');
          } else if (prop.target.name === 'dojo-drill-crit') {
            runCanvasEvDrill('crit', 'Agility Dash Drill Station', 'Reflex footwork (+4% Critical Hit Chance permanently).');
          } else if (prop.target.name === 'dojo-ev') {
            const ev = lead?.evBonus || { hp: 0, atk: 0, crit: 0 };
            openDojoView('ev');
            engine.callbacks.onBubble?.(
              'EV Stat Astrolabe',
              `Lead ${lead ? lead.nickname || lead.name : 'Partner'} EVs — HP: +${ev.hp}/60 · ATK: +${ev.atk}/30 · CRIT: +${ev.crit}%/25%. Opened EV Training in the DS panel!`,
              [
                { label: 'Focus EV Training', onClick: () => openDojoView('ev') },
                { label: '🥊 Free Super Training Sparring', onClick: () => openDojoView('spar') },
              ]
            );
          } else if (prop.target.name === 'dojo-tutor') {
            openDojoView('tutor');
            engine.callbacks.onBubble?.(
              'Move Tutor & TM Matrix Vault',
              `Teach 6 Dojo Ultimate Moves (Aura Sphere, Dragon Pulse, Earthquake, Hyper Beam, Giga Drain, Iron Head) — FREE if you own the TM (${gs.ownedTms.length} TMs unlocked), or ₽400!`,
              [{ label: 'Open Move Tutor Forge', onClick: () => openDojoView('tutor') }]
            );
          } else if (prop.target.name === 'dojo-gym') {
            const hasBadge = gs.badges.includes('cascade');
            openDojoView('gym');
            engine.callbacks.onBubble?.(
              'Cascade Gym Trial Board',
              `Status: ${hasBadge ? 'Cascade Badge EARNED! (Eternatus Bonus Trial Unlocked!)' : 'Challenge Open'} · Defeat Magneton (Lv.12), Metang (Lv.15), & Grandmaster Snorlax (Lv.18) for the Cascade Badge + ₽900 + 15 BP!`,
              [{ label: 'Open Gym Trial Arena', onClick: () => openDojoView('gym') }]
            );
          } else if (prop.target.name === 'eternatus') {
            const hasBadge = gs.badges.includes('cascade');
            engine.callbacks.onBubble?.(
              'Eternatus Core · Dojo Guardian',
              hasBadge
                ? 'Eternatus recognizes your Cascade Badge! Challenge the Eternatus Bonus Trial (Lv.26) in the Gym tab or channel a Dojo Speed Overclock!'
                : 'Eternatus channels astral energy into the Dojo sparring floor! Earn the Cascade Badge to unlock the Eternatus Bonus Trial, or try Free Reflex Sparring!',
              [
                {
                  label: '⚡ Overclock Dojo Speed (+50%, 30s)',
                  onClick: () => {
                    triggerDevDojoAnimation('ETERNATUS OVERCLOCK!', '#facc15', 'sparring');
                    engine.activateCoffeeBoost(30);
                  },
                },
                { label: hasBadge ? '🌌 Challenge Eternatus Bonus Trial' : '🏆 Open Cascade Gym Trial', onClick: () => openDojoView('gym') },
                { label: '⚡ Open DPS Simulator', onClick: () => openDojoView('mastery') },
                { label: '🥊 Free Reflex Sparring', onClick: () => openDojoView('spar') },
              ]
            );
          } else if (prop.target.name === 'dojo-coach') {
            engine.callbacks.onBubble?.(
              'Dojo Coach Julian · Mastery & Combat Sim 🥋',
              `Drills Logged: ${gs.dojoDrillsCount || 0} · Owned TMs: ${gs.ownedTms.length} · Claimed Belt Rewards: ${(gs.claimedDojoBelts || []).length}/4. Claim Belt milestones or benchmark your moves against Cascade Bosses!`,
              [
                { label: '⚡ Open Mastery & DPS Simulator', onClick: () => openDojoView('mastery') },
                { label: '★ Open Move & TM Forge', onClick: () => openDojoView('tutor') },
                { label: '🥊 Free Reflex Sparring', onClick: () => openDojoView('spar') },
                {
                  label: '📖 Open Battle Book (Mechanics & Formulas)',
                  onClick: () =>
                    window.dispatchEvent(
                      new CustomEvent('town:open-battle-book', { detail: { tab: 'mechanics' } })
                    ),
                },
              ]
            );
          } else if (prop.target.name === 'snorlax') {
            engine.callbacks.onBubble?.(
              'Grandmaster Snorlax · Cascade Gym',
              'Zzz... Grandmaster Snorlax guards the Cascade Badge! Challenge his 3-stage Gym Trial, try Super Training Sparring, or play the Poké Flute (1×/day Dojo Rest).',
              [
                { label: '🏆 Challenge Cascade Gym Trial', onClick: () => openDojoView('gym') },
                {
                  label: '🎵 Play Poké Flute (Daily Dojo Rest)',
                  onClick: () => {
                    const today = new Date().toISOString().slice(0, 10);
                    let used = false;
                    try { used = localStorage.getItem(`dojorest:${today}`) === '1'; } catch {}
                    if (used) {
                      sfx.blip();
                      engine.callbacks.onBubble?.(
                        'Master Snorlax',
                        'Zzz... Today’s Dojo Poké Flute rest was already claimed! Visit the Poké Center for unlimited free heals anytime.'
                      );
                      return;
                    }
                    try { localStorage.setItem(`dojorest:${today}`, '1'); } catch {}
                    gameStore.healAllParty();
                    gameStore.boostAllPartyFriendship(8);
                    sfx.heal();
                    triggerDevDojoAnimation('POKE FLUTE HEAL!', '#4ade80', 'gym');
                    engine.callbacks.onBubble?.(
                      'Master Snorlax',
                      'A serene Poké Flute melody echoes across the tatami! Your Party is restored to 100% HP and gained +8 Friendship!'
                    );
                  },
                },
                { label: '🥊 Free Reflex Sparring', onClick: () => openDojoView('spar') },
              ]
            );
          } else if (prop.target.name === 'coffee') {
            engine.callbacks.onBubble?.(
              'Brass Espresso Samovar · Dojo Brew',
              'Freshly roasted West Java robusta coffee delivers an instant +50% agility boost on the Dojo floor!',
              {
                label: 'Drink Coffee (Turbo Speed +50%, 30s)',
                onClick: () => {
                  triggerDevDojoAnimation('ROBUSTA BOOST!', '#fbbf24', 'ev');
                  engine.activateCoffeeBoost(30);
                },
              }
            );
          } else if (prop.target.name === 'dev-clock') {
            const now = new Date();
            const timeStr = now.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            });
            engine.callbacks.onBubble?.(
              'Dojo Chronometer',
              `Cascade Dojo Chronometer: ${timeStr}. Track your EV sparring tempo and Gym Trial runs!`,
              { label: 'Open Cascade Gym Trial', onClick: () => openDojoView('gym') }
            );
          } else {
            document.dispatchEvent(new CustomEvent(`town:${prop.target.name}`));
          }
        } else if (prop.target.type === 'note' && prop.target.text) {
          engine.callbacks.onBubble?.(prop.label, prop.target.text);
        } else if (prop.target.type === 'place' && prop.target.id) {
          if (prop.target.id === 'town') {
            engine.exitCurrentSceneToTown();
          } else {
            sfx.door();
            engine.callbacks.onNavigate(`/${prop.target.id}`);
          }
        }
        engine.wake();
      }
      return;
    }

    if (engine.currentScene === 'home') {
      const openHomeView = (tab: 'room' | 'pcbox' | 'pc' | 'studio', speaker: string, message: string, propId?: string) => {
        if (propId) setHighlightedHomeStation(propId);
        window.dispatchEvent(new CustomEvent('town:set-panel-open', { detail: { open: true } }));
        window.dispatchEvent(new CustomEvent('home:focus-section', { detail: { tab, speaker, message } }));
      };

      if (engine.homeFloor === '1F') {
        if (
          activeTarget === 'stairs-up' ||
          ((engine.playerPos.x === 12 || engine.playerPos.x === 13) && engine.playerPos.y <= 2)
        ) {
          sfx.door();
          engine.switchHomeFloor('2F');
          return;
        }
        const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
        const fy = engine.playerPos.y + DIRS[engine.playerDir].y;
        const prop =
          (activeTarget ? HOME_PROPS.find((p) => p.id === activeTarget) : undefined) ||
          HOME_PROPS.find(
            (p) =>
              (fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
              (engine.playerPos.x >= p.x - 1 &&
                engine.playerPos.x <= p.x + p.w &&
                engine.playerPos.y >= p.y - 1 &&
                engine.playerPos.y <= p.y + p.h)
          );

        if (prop) {
          sfx.select();
          if (prop.id === 'stairs-up') {
            sfx.door();
            engine.switchHomeFloor('2F');
            return;
          }
          setHighlightedHomeStation(prop.id);

          if (prop.id === 'shop-jukebox' || prop.id === 'crates' || prop.id === 'decks') {
            const bgmOn = sfx.isBgmEnabled();
            triggerHomeAnimation('CRATE & VINYL LOUNGE ♪', '#ff6fae', 'vinyl', prop.id, '1F');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                prop.name,
                'Crate & Closet 1F DJ Studio is live! Spin 6 chiptune vinyl records, scratch decks, or play BEAT DROP for Game Coins.',
                [
                  {
                    label: '🎛 Open 1F Fullscreen DJ & Vinyl Studio',
                    onClick: () => document.dispatchEvent(new CustomEvent('town:studio', { detail: { tab: 'vinyl' } })),
                  },
                  {
                    label: '🥁 Play BEAT DROP Rhythm Game',
                    onClick: () => document.dispatchEvent(new CustomEvent('town:studio', { detail: { tab: 'beatpad' } })),
                  },
                  {
                    label: bgmOn ? '⏸ Pause Vinyl Jukebox' : '▶ Spin Vinyl Jukebox ♪',
                    onClick: () => {
                      const nextOn = sfx.toggleBgm();
                      window.dispatchEvent(new CustomEvent('home:sync-visual', { detail: { bgmPlaying: nextOn } }));
                      engine.callbacks.onBubble?.(prop.name, nextOn ? 'Vinyl needle dropped — chiptune BGM is spinning live!' : 'Jukebox paused.');
                    },
                  },
                ]
              );
            }
          } else if (prop.id === 'shop-closet' || prop.id === 'mirror' || prop.id === 'sneaker-rack') {
            triggerHomeAnimation(
              prop.id === 'sneaker-rack' ? 'STREETWEAR DROP 👟' : 'OUTFIT WARDROBE ✨',
              '#f59e0b',
              'outfit',
              prop.id,
              '1F'
            );
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                prop.name,
                prop.id === 'sneaker-rack'
                  ? 'Fresh Bandung streetwear kicks, crimson trainer caps, and rare collectibles! Match your sneakers with 5 outfits in the Fitting Room.'
                  : 'Step up to the Gold-Framed Fitting Mirror! Try on 5 signature outfits with live pixel preview.',
                [
                  {
                    label: '🪞 Open Fullscreen Gold Mirror Fitting Room',
                    onClick: () => document.dispatchEvent(new CustomEvent('town:studio', { detail: { tab: 'closet' } })),
                  },
                  {
                    label: '🧥 Open DS Studio Wardrobe',
                    onClick: () => openHomeView('studio', prop.name, 'Try on 5 signature outfits in The Closet & Gold Mirror!', prop.id),
                  },
                ]
              );
            }
          } else if (prop.id === 'lounge') {
            triggerHomeAnimation('LO-FI VINYL CHILL 🛋️', '#2dd4bf', 'heal', 'lounge', '1F');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Vinyl Listening Lounge 🛋️',
                'Sink into the velvet loveseat, slip on the studio headphones, and let the warm lo-fi crackle refresh your team!',
                [
                  {
                    label: '♥ Chill & Heal Party 100%',
                    onClick: () => {
                      const res = restInTrainerBed();
                      engine.callbacks.onBubble?.('Vinyl Listening Lounge ♥', res.message);
                    },
                  },
                  {
                    label: '🎛 Open 1F Vinyl Lounge',
                    onClick: () => document.dispatchEvent(new CustomEvent('town:studio', { detail: { tab: 'vinyl' } })),
                  },
                ]
              );
            }
          } else if (prop.id === 'shop-posters' || prop.id === 'shop-polaroids') {
            triggerHomeAnimation(
              prop.id === 'shop-polaroids' ? 'POLAROID SNAP 📸' : 'POSTER GALLERY 🎨',
              prop.id === 'shop-polaroids' ? '#38bdf8' : '#ff6fae',
              'outfit',
              prop.id,
              '1F'
            );
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                prop.name,
                prop.lines.join(' '),
                [
                  {
                    label: '🖼️ Inspect 1F Posters & Polaroids (Fullscreen)',
                    onClick: () => document.dispatchEvent(new CustomEvent('town:studio', { detail: { tab: 'gallery' } })),
                  },
                ]
              );
            }
          } else if (prop.id === 'motorbike') {
            const sc = revVintageScooter();
            if (sc.ok) engine.activateCoffeeBoost(60);
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Vintage Bandung Scooter 🛵',
                sc.message,
                [
                  {
                    label: '🎛 Open 1F DJ Studio',
                    onClick: () => document.dispatchEvent(new CustomEvent('town:studio', { detail: { tab: 'vinyl' } })),
                  },
                ]
              );
            }
          } else if (prop.id === 'plant') {
            triggerHomeAnimation('LEAVES SPARKLE 🌿', '#4ade80', 'gift', 'plant', '1F');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                prop.name,
                'You watered the lush 1F shop plant! Its leaves perk up to the lo-fi vinyl crackle.'
              );
            }
          } else if (prop.id === 'counter') {
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                prop.name,
                prop.lines.join(' '),
                [
                  {
                    label: "🎁 Claim Mom's Care Package",
                    onClick: () => {
                      const mom = claimMomCarePackage();
                      engine.callbacks.onBubble?.('Front Counter 🎁', mom.message);
                    },
                  },
                  {
                    label: "💻 Open Creator's Portfolio PC",
                    onClick: () => openHomeView('pc', 'Front Counter', "Opened Creator's Portfolio PC & Verified CV download.", 'counter'),
                  },
                  {
                    label: '🎛 Open 1F DJ Studio',
                    onClick: () => document.dispatchEvent(new CustomEvent('town:studio', { detail: { tab: 'vinyl' } })),
                  },
                ]
              );
            }
          } else if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(prop.name, prop.lines.join(' '), prop.action);
          } else {
            engine.callbacks.onDialogue(prop.name, prop.lines);
          }
          engine.wake();
        }
      } else {
        // 2F
        if (
          activeTarget === 'home2f-stairs-down' ||
          ((engine.playerPos.x === 12 || engine.playerPos.x === 13) && engine.playerPos.y <= 2)
        ) {
          sfx.door();
          engine.switchHomeFloor('1F');
          return;
        }
        const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
        const fy = engine.playerPos.y + DIRS[engine.playerDir].y;
        const prop =
          (activeTarget ? HOME2F_PROPS.find((p) => p.id === activeTarget) : undefined) ||
          HOME2F_PROPS.find(
            (p) =>
              (fx >= p.x && fx < p.x + p.w && fy >= p.y && fy < p.y + p.h) ||
              (engine.playerPos.x >= p.x - 1 &&
                engine.playerPos.x <= p.x + p.w &&
                engine.playerPos.y >= p.y - 1 &&
                engine.playerPos.y <= p.y + p.h)
          );

        if (prop) {
          sfx.select();
          if (prop.id === 'home2f-stairs-down') {
            sfx.door();
            engine.switchHomeFloor('1F');
            return;
          }
          setHighlightedHomeStation(prop.id);

          if (prop.id === 'home2f-fridge') {
            triggerHomeAnimation('2F FRIDGE OPEN 🧊', '#38bdf8', 'gift', 'home2f-fridge', '2F');
            document.dispatchEvent(new CustomEvent('town:fridge'));
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                '2F Retro Fridge 🧊',
                'Check the Chilled Snack Shelf for free Fresh Water & Oran Berries, or pin a sticky note on the door!'
              );
            }
          } else if (prop.id === 'home2f-computer') {
            triggerHomeAnimation('ZULFAN-OS v2.7 💻', '#38bdf8', 'pc', 'home2f-computer', '2F');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                prop.name,
                'Zulfan-OS v2.7 Fullscreen Workstation is booted up! Launch the full CRT desktop, play EKANS.EXE, or manage your Party.',
                [
                  {
                    label: '💻 Open Zulfan-OS Fullscreen Workstation',
                    onClick: () => document.dispatchEvent(new CustomEvent('town:desk')),
                  },
                  {
                    label: "📦 Open Bill's PC Box (Party Storage)",
                    onClick: () => openHomeView('pcbox', 'Workstation', "Logged into Bill's PC Box! Swap, Deposit, or Withdraw Pokémon.", 'home2f-computer'),
                  },
                  {
                    label: "📂 Creator's Portfolio PC",
                    onClick: () => openHomeView('pc', 'Workstation', "Opened Creator's Portfolio Archive (Projects, Research & CV).", 'home2f-computer'),
                  },
                ]
              );
            }
          } else if (prop.id === 'home2f-coffee') {
            const cof = sipWorkstationCoffee();
            if (cof.ok) engine.activateCoffeeBoost(45);
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble('2F Iced Coffee ☕', cof.message);
            }
          } else if (prop.id === 'home2f-tv') {
            const tv = getRetroTvBroadcast(gameStore.getState());
            triggerHomeAnimation(`📺 ${tv.title}`, '#38bdf8', 'pc', 'home2f-tv', '2F');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                tv.title,
                tv.body,
                [
                  {
                    label: '📺 Next Channel',
                    onClick: () => engine.interactFacing('home2f-tv'),
                  },
                  {
                    label: '🐍 Play EKANS.EXE (CRT)',
                    onClick: () => document.dispatchEvent(new CustomEvent('town:desk', { detail: { app: 'snake' } })),
                  },
                  {
                    label: '📊 TensorRT Benchmark',
                    onClick: () => document.dispatchEvent(new CustomEvent('town:desk', { detail: { app: 'bench' } })),
                  },
                ]
              );
            }
          } else if (prop.id === 'home2f-palm' || prop.id === 'home2f-bamboo') {
            triggerHomeAnimation('LEAVES SPARKLE 🌿', '#4ade80', 'gift', prop.id, '2F');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                prop.name,
                prop.id === 'home2f-palm'
                  ? 'You misted the Areca Palm! Fresh greenery keeps 2F focused during late-night coding sessions.'
                  : 'You checked the Lucky Bamboo beside the night window. Its emerald stalks shimmer softly!'
              );
            }
          } else if (prop.id === 'home2f-kitchen') {
            triggerHomeAnimation('2F SNACK BAR 🍜', '#10b981', 'gift', 'home2f-kitchen', '2F');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                '2F Snack Bar 🍜',
                'Warm matcha kettle & late-night ramen station right beside the Mint Fridge!',
                [
                  {
                    label: '🧊 Open 2F Fridge Chilled Snacks',
                    onClick: () => document.dispatchEvent(new CustomEvent('town:fridge')),
                  },
                  {
                    label: '☕ Sip 2F Iced Coffee (+45s Speed)',
                    onClick: () => engine.interactFacing('home2f-coffee'),
                  },
                ]
              );
            }
          } else if (prop.id === 'home2f-bookshelf') {
            triggerHomeAnimation('DEV & TROPHY SHELF 📚', '#fde047', 'outfit', 'home2f-bookshelf', '2F');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Dev & Trophy Shelf 📚',
                'Stacked with Edge AI research, distributed systems guides, and your Gym Badge display case!',
                [
                  {
                    label: '🏆 Open Hall of Fame & Trophies',
                    onClick: () => window.dispatchEvent(new CustomEvent('town:open-hall-of-fame')),
                  },
                  {
                    label: "📂 Open Creator's Portfolio PC",
                    onClick: () => openHomeView('pc', 'Dev & Trophy Shelf', "Opened Creator's Portfolio Archive (Projects, Research & CV).", 'home2f-bookshelf'),
                  },
                ]
              );
            }
          } else if (prop.id === 'home2f-bed') {
            const restRes = restInTrainerBed();
            triggerHomeAnimation('COZY POKÉ BALL BED ♥', '#f43f5e', 'heal', 'home2f-bed', '2F');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble("Trainer's Bed 🛏️", restRes.message);
            }
          } else if (prop.id === 'home2f-server') {
            triggerHomeAnimation('JETSON EDGE AI CLUSTER ⚡', '#38bdf8', 'pc', 'home2f-server', '2F');
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Jetson / Kafka Edge AI Rack ⚡',
                'Jetson Orin Nano + Redis/Kafka telemetry rack humming at 1.8 ms/frame INT8!',
                [
                  {
                    label: '📊 Launch TensorRT Benchmark (Fullscreen)',
                    onClick: () => document.dispatchEvent(new CustomEvent('town:desk', { detail: { app: 'bench' } })),
                  },
                  {
                    label: '📡 Inspect Live Digital Twin Traces',
                    onClick: () => document.dispatchEvent(new CustomEvent('town:desk', { detail: { app: 'traces' } })),
                  },
                ]
              );
            }
          } else if (prop.id === 'home2f-twin') {
            triggerHomeLucarioAura(1500);
            sfx.confirm();
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Lucario · Digital Twin AI 🌀',
                "Bzzt… The Aura is strong on 2F! I'm Lucario, Zulfan's Aura-sensing AI Digital Twin — ask me about YOLOv11, IoT, robotics, or cloud systems!",
                [
                  {
                    label: '🤖 Chat with Lucario Digital Twin (/twin)',
                    onClick: () => {
                      sfx.door();
                      engine.callbacks.onNavigate('/twin');
                    },
                  },
                  {
                    label: '🌀 Trigger Lucario Aura Sphere!',
                    onClick: () => {
                      sfx.confirm();
                      triggerHomeLucarioAura(1800);
                      engine.wake();
                    },
                  },
                  {
                    label: '💤 Rest & Heal Party',
                    onClick: () => {
                      const res = restInTrainerBed();
                      engine.callbacks.onBubble?.('Lucario · Aura Rest ♥', res.message);
                    },
                  },
                ]
              );
            }
          } else if (prop.id === 'home2f-couch') {
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                '2F Retro Sofa 🛋️',
                'A cozy teal sofa facing the Retro CRT TV. Kick back or take a quick power nap!',
                [
                  {
                    label: '💤 Rest & Heal Party 100%',
                    onClick: () => {
                      const res = restInTrainerBed();
                      engine.callbacks.onBubble?.('2F Retro Sofa ♥', res.message);
                    },
                  },
                  {
                    label: '📺 Watch 2F Retro TV',
                    onClick: () => engine.interactFacing('home2f-tv'),
                  },
                ]
              );
            }
          } else if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(prop.name, prop.lines.join(' '), prop.action);
          } else {
            engine.callbacks.onDialogue(prop.name, prop.lines);
          }
          engine.wake();
        }
      }
      return;
    }

    const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
    const fy = engine.playerPos.y + DIRS[engine.playerDir].y;

    const arenaCfg = townConfig.getBuilding('arena');
    const aceX = arenaCfg ? arenaCfg.x + Math.floor(arenaCfg.w / 2) - 1 : 28;
    const aceY = arenaCfg ? arenaCfg.y + 1 : 17;

    // 1. Check NPC
    const npc =
      (activeTarget ? engine.map.npcs.find((n) => n.id === activeTarget || (n as any).subType === activeTarget) : undefined) ||
      engine.map.npcs.find((n) => {
        const cfg = townConfig.getBuilding(n.id);
        const nx = cfg ? cfg.x : (n.id === 'ace' ? aceX : n.x);
        const ny = cfg ? cfg.y : (n.id === 'ace' ? aceY : n.y);
        const nw = cfg?.w ?? (['lugia', 'charizard', 'dialga', 'palkia', 'giratina', 'rayquaza', 'arceus', 'tyranitar', 'garchomp', 'urshifu', 'groudon', 'kyogre', 'reshiram', 'zekrom', 'samurott', 'gyarados', 'snorlax', 'latias'].includes(n.id) ? 2 : 1);
        const nh = cfg?.h ?? (['lugia', 'charizard', 'dialga', 'palkia', 'giratina', 'rayquaza', 'arceus', 'tyranitar', 'garchomp', 'urshifu', 'groudon', 'kyogre', 'reshiram', 'zekrom', 'samurott', 'gyarados', 'snorlax', 'latias'].includes(n.id) ? 2 : 1);
        const inFacing = fx >= nx && fx < nx + nw && fy >= ny && fy < ny + nh;
        const isAdjacent = (
          engine.playerPos.x >= nx - 1 &&
          engine.playerPos.x <= nx + nw &&
          engine.playerPos.y >= ny - 1 &&
          engine.playerPos.y <= ny + nh
        );
        return inFacing || isAdjacent;
      });
    if (npc) {
      sfx.select();
      const withCatchAction = (
        speciesId: string,
        npcX: number,
        npcY: number,
        rest: BubbleAction[]
      ): BubbleAction[] => {
        const catchAct = buildOverworldCatchAction(engine, speciesId, npcX, npcY);
        return catchAct ? [catchAct, ...rest] : rest;
      };

      if (npc.id === 'rayquaza' || (npc as any).subType === 'rayquaza') {
        sfx.select();
        const rayquazaActions: BubbleAction[] = withCatchAction('rayquaza', (npc as any).x, (npc as any).y, [
          {
            label: '⚡ Sky Tempest (Delta Stream)',
            onClick: () => engine.triggerSignatureMove('rayquaza', (npc as any).x, (npc as any).y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('rayquaza'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Rayquaza, Sky Sovereign 🐉',
            'Kyyyaaaarrrr-shooo...! 🐉 Emerald sky-dragon aura swirls majestically overhead. [Tech Guardian: DevOps, CI/CD Cloud Pipelines & High-Availability] Riding the stratosphere to safeguard 99.99% cloud uptime!',
            rayquazaActions
          );
        } else {
          engine.callbacks.onDialogue('Rayquaza, Sky Sovereign 🐉', [
            'RAYQUAZA: "Kyyyaaaarrrr-shooo...!" 🐉',
            'Tech Guardian: DevOps, CI/CD Cloud Pipelines & High-Availability.',
          ]);
        }
        document.dispatchEvent(new CustomEvent('town:rayquaza'));
        engine.wake();
        return;
      }
      if (npc.id === 'garchomp' || (npc as any).subType === 'garchomp') {
        sfx.select();
        const garchompActions: BubbleAction[] = withCatchAction('garchomp', (npc as any).x, (npc as any).y, [
          {
            label: '⚡ Dragon Slash (Dragon Claw)',
            onClick: () => engine.triggerSignatureMove('garchomp', (npc as any).x, (npc as any).y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('garchomp'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Garchomp, Land Predator 🦈',
            'Gyaaa-shhh...! 🦈 Razor-sharp fin wings slice the air. [Tech Guardian: High-Speed Algorithms, Optimization & Clean Code] Executing compute pipelines at supersonic jet speed!',
            garchompActions
          );
        } else {
          engine.callbacks.onDialogue('Garchomp, Land Predator 🦈', [
            'GARCHOMP: "Gyaaa-shhh...!" 🦈',
            'Tech Guardian: High-Speed Algorithms, Optimization & Clean Code.',
          ]);
        }
        document.dispatchEvent(new CustomEvent('town:garchomp'));
        engine.wake();
        return;
      }
      if (
        npc.id === 'urshifu' ||
        (npc as any).subType === 'urshifu' ||
        npc.id === 'urshifu_gmax' ||
        (npc as any).subType === 'urshifu_gmax'
      ) {
        sfx.select();
        const urshifuActions: BubbleAction[] = withCatchAction('urshifu', (npc as any).x, (npc as any).y, [
          {
            label: '⚡ Rapid Flurry (G-Max Rapid Flow)',
            onClick: () => engine.triggerSignatureMove('urshifu', (npc as any).x, (npc as any).y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('urshifu'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Urshifu G-Max Rapid Strike 🌊',
            'Hssshaaarrr-kwooo...! 🌊 Surging Rapid Strike torrents roar around the Wushu Master. [Tech Guardian: Agile Execution, Rapid Prototyping & Flow State UI/UX] Delivering fast, resilient, precision-targeted solutions.',
            urshifuActions
          );
        } else {
          engine.callbacks.onDialogue('Urshifu G-Max Rapid Strike 🌊', [
            'URSHIFU: "Hssshaaarrr-kwooo...!" 🌊',
            'Tech Guardian: Agile Execution, Rapid Prototyping & Flow State UI/UX.',
          ]);
        }
        document.dispatchEvent(new CustomEvent('town:urshifu'));
        engine.wake();
        return;
      }

      if (npc.id === 'dialga' || (npc as any).subType === 'dialga') {
        sfx.select();
        const dialgaActions: BubbleAction[] = withCatchAction('dialga', npc.x, npc.y, [
          {
            label: '⚡ Time Pulse (Roar of Time)',
            onClick: () => engine.triggerSignatureMove('dialga', npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('dialga'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Dialga (The Temporal Pokémon) ⏳🔷',
            "Gugyugubah...! ⏳🔷 The diamond core on Dialga's chest radiates cosmic temporal waves. [Tech Guardian: Time-Critical Backend, Rust/WASM & Microservices] Orchestrating real-time latency, clock-tight sync, and concurrent architectures across Zulfan's Town.",
            dialgaActions
          );
        } else {
          engine.callbacks.onDialogue('Dialga, Ruler of Time ⏳🔷', [
            'DIALGA: "Gugyugubah...!" ⏳🔷',
            'Tech Guardian: Time-Critical Backend, Rust/WASM & Microservices.',
            'Its diamond core pulses with Roar of Time, guarding every microsecond of engineering evolution.',
          ]);
        }
        document.dispatchEvent(new CustomEvent('town:dialga'));
        engine.wake();
        return;
      }
      if (npc.id === 'palkia' || (npc as any).subType === 'palkia') {
        sfx.select();
        const palkiaActions: BubbleAction[] = withCatchAction('palkia', npc.x, npc.y, [
          {
            label: '⚡ Rift Slash (Spacial Rend)',
            onClick: () => engine.triggerSignatureMove('palkia', npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('palkia'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Palkia (The Spatial Pokémon) 🌌💧',
            "Gyaaa-ooohhn...! 🌌💧 Cosmic pearls on Palkia's shoulders resonate across space. [Tech Guardian: Spatial Computing & Distributed Cloud Infrastructure] Bridging every cloud node cleanly across dimensions.",
            palkiaActions
          );
        } else {
          engine.callbacks.onDialogue('Palkia, Master of Space 🌌💧', [
            'PALKIA: "Gyaaa-ooohhn...!" 🌌💧',
            'Tech Guardian: Spatial Computing, Distributed Systems & High-Speed Cloud Networking.',
            "Cosmic pearls weave distributed connectivity throughout Zulfan's Town.",
          ]);
        }
        document.dispatchEvent(new CustomEvent('town:palkia'));
        engine.wake();
        return;
      }
      if (npc.id === 'giratina' || (npc as any).subType === 'giratina') {
        sfx.select();
        const giratinaActions: BubbleAction[] = withCatchAction('giratina', npc.x, npc.y, [
          {
            label: '⚡ Shadow Strike (Shadow Force)',
            onClick: () => engine.triggerSignatureMove('giratina', npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('giratina'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Giratina (The Renegade Pokémon) 👻🌌',
            'Gyaaa-shhhooo...! 👻🌌 Antimatter shadow portals swirl beneath Giratina. [Tech Guardian: Fault Tolerance, Chaos Engineering & Resilient Rollback] Stress-testing system resilience from unexpected dimensional edge cases.',
            giratinaActions
          );
        } else {
          engine.callbacks.onDialogue('Giratina, Distortion Sovereign 👻🌌', [
            'GIRATINA: "Gyaaa-shhhooo...!" 👻🌌',
            'Tech Guardian: Fault Tolerance & Resilient Chaos Engineering.',
          ]);
        }
        document.dispatchEvent(new CustomEvent('town:giratina'));
        engine.wake();
        return;
      }
      if (npc.id === 'zekrom' || (npc as any).subType === 'zekrom') {
        sfx.select();
        const zekromActions: BubbleAction[] = withCatchAction('zekrom', npc.x, npc.y, [
          {
            label: '⚡ Thunder Surge (Fusion Bolt)',
            onClick: () => engine.triggerSignatureMove('zekrom', npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('zekrom'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Zekrom (The Deep Black Pokémon) 🖤⚡',
            'Bzzzz-Vrrrooom...! 🖤⚡ Zekrom’s lightning generator spins at full turbine speed. [Tech Guardian: Scalable Cloud Architecture & High-Voltage Compute] Delivering relentless parallel compute for massive workloads.',
            zekromActions
          );
        } else {
          engine.callbacks.onDialogue('Zekrom, Dragon of Ideals 🖤⚡', [
            'ZEKROM: "Bzzzz-Vrrrooom...!" 🖤⚡',
            'Tech Guardian: Scalable Cloud Architecture & High-Voltage Compute.',
          ]);
        }
        document.dispatchEvent(new CustomEvent('town:zekrom'));
        engine.wake();
        return;
      }
      if (npc.id === 'reshiram' || (npc as any).subType === 'reshiram') {
        sfx.select();
        const reshiramActions: BubbleAction[] = withCatchAction('reshiram', npc.x, npc.y, [
          {
            label: '⚡ Blaze Flare (Fusion Flare)',
            onClick: () => engine.triggerSignatureMove('reshiram', npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('reshiram'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Reshiram (The Vast White Pokémon) 🤍🔥',
            'Vaaa-zhooom...! 🤍🔥 Reshiram’s tail turbine blazes with pure truthfire. [Tech Guardian: Code Integrity, Rigorous Testing & Clean Architecture] Ensuring every module is verified, clean, and battle-hardened.',
            reshiramActions
          );
        } else {
          engine.callbacks.onDialogue('Reshiram, Dragon of Truth 🤍🔥', [
            'RESHIRAM: "Vaaa-zhooom...!" 🤍🔥',
            'Tech Guardian: Code Integrity, Rigorous Testing & Clean Architecture.',
          ]);
        }
        document.dispatchEvent(new CustomEvent('town:reshiram'));
        engine.wake();
        return;
      }
      if (npc.id === 'arceus' || (npc as any).subType === 'arceus') {
        sfx.select();
        const arceusActions: BubbleAction[] = withCatchAction('arceus', npc.x, npc.y, [
          {
            label: '⚡ Cosmic Light (Judgment)',
            onClick: () => engine.triggerSignatureMove('arceus', npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('arceus'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Arceus (The Alpha Pokémon) 🌟',
            'Dooo-oooonnn...! ✨ Golden cosmic rings revolve majestically above Dev Center. [Tech Guardian: Enterprise System Architecture & End-to-End Product Vision] Designing complete software ecosystems from initial blueprint to global production.',
            arceusActions
          );
        } else {
          engine.callbacks.onDialogue('Arceus, The Creator 🌟', [
            'ARCEUS: "Dooo-oooonnn...!" ✨',
            'Tech Guardian: Enterprise System Architecture & End-to-End Product Vision.',
          ]);
        }
        engine.wake();
        return;
      }
      if (npc.id === 'charizard' || npc.id === 'lebron') {
        sfx.select();
        const charizardActions: BubbleAction[] = withCatchAction('charizard', npc.x, npc.y, [
          {
            label: '🔥 Charizard Quiz & Free Poké Balls',
            onClick: () => document.dispatchEvent(new CustomEvent('town:charizard')),
          },
          {
            label: '⚡ Fire Blast (Flamethrower)',
            onClick: () => engine.triggerSignatureMove('charizard', npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('charizard'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Charizard, Flame Dragon 🔥',
            "GRAAAWWWRRR...! 🔥 Charizard’s tail flame sparks adventure across the town plaza! [Tech Guardian: Full-Stack Web Engineering & Scalable Cloud Apps] Crafting fast, resilient web systems that incinerate bugs on sight!",
            charizardActions
          );
        } else {
          engine.callbacks.onDialogue('Charizard, Flame Dragon 🔥', npc.lines, () =>
            document.dispatchEvent(new CustomEvent('town:charizard'))
          );
        }
        engine.wake();
        return;
      }
      if (npc.id === 'ranger' || npc.id === 'tyranitar' || (npc as any).subType === 'tyranitar') {
        sfx.select();
        const tyranitarActions: BubbleAction[] = withCatchAction('tyranitar', npc.x, npc.y, [
          {
            label: '⚡ Sandstorm Surge (Sandstorm)',
            onClick: () => engine.triggerSignatureMove('tyranitar', npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('tyranitar'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Tyranitar, Armored Guardian 🪨',
            "Gwoooaaargh! 🪨 Tyranitar’s steel-stone armor stands immovable on the town perimeter. [Tech Guardian: Bulletproof Security, Resilient Database & Infrastructure] Standing strong against heavy traffic spikes and cyber threats!",
            tyranitarActions
          );
        } else {
          engine.callbacks.onDialogue('Tyranitar, Armored Guardian 🪨', npc.lines);
        }
        engine.wake();
        return;
      }
      if (npc.id === 'ace' || npc.id === 'mewtwo' || (npc as any).subType === 'mewtwo') {
        sfx.select();
        const mewtwoActions: BubbleAction[] = withCatchAction('mewtwo', npc.x, npc.y, [
          {
            label: '⚡ Psychic Wave (Psystrike)',
            onClick: () => engine.triggerSignatureMove('mewtwo', npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('mewtwo'),
          },
          {
            label: '🧠 Take Tech Challenge Quiz',
            onClick: () => document.dispatchEvent(new CustomEvent('town:arena-quiz')),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Mewtwo, The Challenger 🔮',
            'I was not created to lose. This human mind... intriguing. [Tech Guardian: AI Agents, LLM Orchestration & Deep Learning] Mastering intelligent multi-agent reasoning and automation beyond ordinary compute.',
            mewtwoActions
          );
        } else {
          engine.callbacks.onDialogue('Mewtwo, The Challenger 🔮', npc.lines, () =>
            document.dispatchEvent(new CustomEvent('town:arena-quiz'))
          );
        }
        engine.wake();
        return;
      }
      if (npc.id === 'twin') {
        sfx.select();
        gameStore.addStamp('twin');
        const twinActions: BubbleAction[] = withCatchAction('lucario', npc.x, npc.y, [
          {
            label: '💬 Open Digital Twin AI',
            href: '/twin',
          },
          {
            label: '⚡ Aura Blast (Aura Sphere)',
            onClick: () => engine.triggerSignatureMove('lucario', npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('lucario'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Digital Twin & Lucario 🌀',
            "Zulfan's Aura resonates strongly here! [Tech Guardian: Intuitive UI/UX Design & Human-Centric Frontend] Sensing user needs empathetically to craft seamless digital experiences.",
            twinActions
          );
        } else {
          engine.callbacks.onDialogue('Digital Twin & Lucario 🌀', npc.lines, () =>
            engine.callbacks.onNavigate('/twin')
          );
        }
        engine.wake();
        return;
      }
      if (npc.id === 'groudon' || (npc as any).subType === 'groudon') {
        sfx.select();
        const groudonLines = [
          'GROUDON: "Gwoooaaarrr-ghuuu...!" 🌋🔥',
          "Upon the continental grounds of Zulfan's Town stands Groudon, Sovereign of Magma & Earth.",
          'Desolate Land heat radiates through the obsidian plates across its crimson armor, solidifying molten crust into unyielding bedrock.',
          'In ancient Hoenn myth, Groudon expanded the continents of the world.',
        ];
        const groudonActions: BubbleAction[] = withCatchAction('groudon', npc.x, npc.y, [
          {
            label: '⚡ Magma Roar (Precipice Blades)',
            onClick: () => engine.triggerSignatureMove('groudon', npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('groudon'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Groudon (The Continent Pokémon) 🌋🔥',
            "Gwoooaaarrr-ghuuu...! 🌋🔥 (Earth plates rumble as Desolate Land heat radiates from Groudon, anchoring the continental foundation of Zulfan's Town.)",
            groudonActions
          );
        } else {
          engine.callbacks.onDialogue('Groudon, Sovereign of Earth 🌋🔥', groudonLines);
        }
        document.dispatchEvent(new CustomEvent('town:groudon'));
        engine.wake();
        return;
      }
      if (npc.id === 'kyogre' || (npc as any).subType === 'kyogre') {
        sfx.select();
        const kyogreLines = [
          'KYOGRE: "Gyaaa-oooh-shuuu...!" 🌊💧',
          "Along the coastal trenches of Zulfan's Town glides Kyogre, Sovereign of Oceans & Deep Seas.",
          'Primordial Sea rain sweeps from its glowing red fin markings, replenishing endless ocean currents.',
          'In ancient Hoenn lore, Kyogre carved the vast basins that unite islands across the seas.',
        ];
        const kyogreActions: BubbleAction[] = withCatchAction('kyogre', npc.x, npc.y, [
          {
            label: '⚡ Ocean Surge (Origin Pulse)',
            onClick: () => engine.triggerSignatureMove('kyogre', npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('kyogre'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Kyogre (The Sea Basin Pokémon) 🌊💧',
            "Gyaaa-oooh-shuuu...! 🌊💧 (Ocean breakers and Primordial Sea mist ripple around Kyogre, purifying the coastal waters of Zulfan's Town.)",
            kyogreActions
          );
        } else {
          engine.callbacks.onDialogue('Kyogre, Sovereign of Oceans 🌊💧', kyogreLines);
        }
        document.dispatchEvent(new CustomEvent('town:kyogre'));
        engine.wake();
        return;
      }
      if (npc.id === 'latios' || (npc as any).subType === 'latios') {
        sfx.select();
        const latiosLines = [
          'LATIOS: "Shwiii-shooo...!" ✈️🔷',
          "High above Zulfan's Town, Eon Pokémon Latios banks with supersonic aerodynamics.",
          'Its sleek jet-like frame lets it streak past Mach speed while projecting tranquil telepathy.',
          'In the legends of Hoenn and Alto Mare, Latios watches over the Soul Dew to protect the entire town.',
        ];
        const latiosActions: BubbleAction[] = withCatchAction('latios', npc.x, npc.y, [
          {
            label: '⚡ Supersonic Jet (Luster Purge)',
            onClick: () => engine.triggerSignatureMove('latios', npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('latios'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Latios (The Eon Pokémon) ✈️🔷',
            "Shwiii-shooo...! ✈️🔷 (Latios’s jet wings shimmer with aerodynamic psychic waves, watching over Zulfan's Town at lightning speed.)",
            latiosActions
          );
        } else {
          engine.callbacks.onDialogue('Latios, Sky Voyager ✈️🔷', latiosLines);
        }
        document.dispatchEvent(new CustomEvent('town:latios'));
        engine.wake();
        return;
      }
      if (npc.id === 'latias' || (npc as any).subType === 'latias') {
        sfx.select();
        const latiasLines = [
          'LATIAS: "Kyuuu-wiiin...!" 💖✨',
          "Over the gardens and skies of Zulfan's Town, Eon Pokémon Latias glides with gentle grace.",
          'Its down feathers refract light for camouflage, sharing warm empathy through telepathy.',
          'In Alto Mare legend, brave yet kind-hearted Latias safeguards the harmony of the town.',
        ];
        const latiasActions: BubbleAction[] = withCatchAction('latias', npc.x, npc.y, [
          {
            label: '⚡ Mystic Light (Mist Ball)',
            onClick: () => engine.triggerSignatureMove('latias', npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('latias'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Latias (The Eon Pokémon) 💖✨',
            "Kyuuu-wiiin...! 💖✨ (Latias’s crimson wings refract shimmering Refract Light, spreading warmth and peace across Zulfan's Town.)",
            latiasActions
          );
        } else {
          engine.callbacks.onDialogue('Latias, Guardian of Empathy 💖✨', latiasLines);
        }
        document.dispatchEvent(new CustomEvent('town:latias'));
        engine.wake();
        return;
      }
      if (npc.id === 'darkrai' || (npc as any).subType === 'darkrai') {
        sfx.select();
        const darkraiLines = [
          'DARKRAI: "Zzzz-shhhwaaaddd...!" 🌑💤',
          "On the shadowed edge of Zulfan's Town floats Darkrai in moonless stillness.",
          'Swirling shadow mist trails its cloak — under the new moon it weaves Dark Void nightmares.',
          'Yet beneath its dread aura, Darkrai quietly wards away threats from the shadow realm.',
        ];
        const darkraiActions: BubbleAction[] = withCatchAction('darkrai', npc.x, npc.y, [
          {
            label: '⚡ Shadow Realm (Dark Void)',
            onClick: () => engine.triggerSignatureMove('darkrai', npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('darkrai'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Darkrai (The Pitch-Black Pokémon) 🌑💤',
            "Zzzz-shhhwaaaddd...! 🌑💤 (Dark shadow mist coils beneath Darkrai’s cloak as the Pitch-Black Sentinel watches the outer border of Zulfan's Town.)",
            darkraiActions
          );
        } else {
          engine.callbacks.onDialogue('Darkrai, Lord of Nightmares 🌑💤', darkraiLines);
        }
        document.dispatchEvent(new CustomEvent('town:darkrai'));
        engine.wake();
        return;
      }
      if (npc.id === 'necrozma' || (npc as any).subType === 'necrozma' || npc.id === 'necrozma_dusk_mane') {
        sfx.select();
        const necrozmaLines = [
          'NECROZMA (Dusk Mane): "Ggg-rraaa-shhh-kzzzt...!" 🦁☀️',
          "On the stone plaza of Zulfan's Town stands the fused Dusk Mane Necrozma, blazing with solar radiance.",
          'Its obsidian crystal prism channels Solgaleo’s limitless solar flare into pure coherent light.',
          'In Alola and Ultra Megalopolis lore, Necrozma is the legendary Bringer of Light across Ultra Space.',
        ];
        const necrozmaActions: BubbleAction[] = withCatchAction('necrozma', npc.x, npc.y, [
          {
            label: '⚡ Solar Flare (Sunsteel Strike)',
            onClick: () => engine.triggerSignatureMove('necrozma', npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('necrozma'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Necrozma Dusk Mane (The Prism Pokémon) 🦁☀️',
            "Ggg-rraaa-shhh-kzzzt...! 🦁☀️ (Black prism crystals resonate with Solgaleo’s bright sun, unleashing brilliant Sunsteel Strike across Zulfan's Town.)",
            necrozmaActions
          );
        } else {
          engine.callbacks.onDialogue('Necrozma Dusk Mane, Solar Prism 🦁☀️', necrozmaLines);
        }
        document.dispatchEvent(new CustomEvent('town:necrozma'));
        engine.wake();
        return;
      }
      if (npc.id === 'lunala' || (npc as any).subType === 'lunala') {
        sfx.select();
        const lunalaLines = [
          'LUNALA: "Mahaaalo-laaa...!" 🌙✨',
          "Under the night sky of Zulfan's Town, Lunala spreads its radiant crescent wings.",
          'Its wings drink starlight and scatter calming cosmic radiance across the sleepy streets.',
          'Revered as the Emissary of the Moon, Lunala guards peaceful rest throughout Ultra Space.',
        ];
        const lunalaActions: BubbleAction[] = withCatchAction('lunala', npc.x, npc.y, [
          {
            label: '⚡ Moonbeam (Moongeist Beam)',
            onClick: () => engine.triggerSignatureMove('lunala', npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('lunala'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Lunala (The Moone Pokémon) 🌙✨',
            "Mahaaalo-laaa...! 🌙✨ (Lunala’s crescent wings unfurl in Full Moon phase, sprinkling soothing starlight dust over Zulfan's Town.)",
            lunalaActions
          );
        } else {
          engine.callbacks.onDialogue('Lunala, Emissary of the Moon 🌙✨', lunalaLines);
        }
        document.dispatchEvent(new CustomEvent('town:lunala'));
        engine.wake();
        return;
      }
      if (npc.id === 'solgaleo' || (npc as any).subType === 'solgaleo') {
        sfx.select();
        const solgaleoLines = [
          'SOLGALEO: "Laaa-lionnn-shooo...!" ☀️🦁',
          "Across the plaza of Zulfan's Town stands Solgaleo, blazing with a radiant solar mane.",
          'Waves of stellar plasma warm the town like a rising dawn.',
          'Honored in Alolan legend as the Beast That Devours the Sun, Solgaleo embodies eternal daylight.',
        ];
        const solgaleoActions: BubbleAction[] = withCatchAction('solgaleo', npc.x, npc.y, [
          {
            label: '⚡ Solar Burst (Sunsteel Corona)',
            onClick: () => engine.triggerSignatureMove('solgaleo', npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('solgaleo'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Solgaleo (The Sunne Pokémon) ☀️🦁',
            "Laaa-lionnn-shooo...! ☀️🦁 (Solgaleo’s golden mane blazes in Radiant Sun phase, shielding Zulfan's Town with brilliant Sunsteel Strike!)",
            solgaleoActions
          );
        } else {
          engine.callbacks.onDialogue('Solgaleo, Emissary of the Sun ☀️🦁', solgaleoLines);
        }
        document.dispatchEvent(new CustomEvent('town:solgaleo'));
        engine.wake();
        return;
      }
      if (npc.id === 'samurott' || (npc as any).subType === 'samurott') {
        sfx.select();
        const samurottLines = [
          'SAMUROTT: "Rrrwooon-kllliiinggg...!" ⚔️🌊',
          "At the edge of Zulfan's Town, Samurott draws its razor-sharp seamitar shells.",
          'Honed to surgical precision, every slash slices straight through spaghetti bugs and technical bottlenecks.',
          'Guardian of Clean Code & Precision Architecture — disciplined, swift, and unyielding.',
        ];
        const samurottActions: BubbleAction[] = withCatchAction('samurott', npc.x, npc.y, [
          {
            label: '⚔️ Seamitar Slash (Razor Shell)',
            onClick: () => engine.triggerSignatureMove('samurott', npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower('samurott'),
          },
        ]);
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            'Samurott (Formidable Seamitar) ⚔️🌊',
            "Rrrwooon-kllliiinggg...! ⚔️🌊 (Samurott draws twin seamitars at lightning speed, unleashing a precision Razor Shell wave guarding Zulfan's Town.)",
            samurottActions
          );
        } else {
          engine.callbacks.onDialogue('Samurott, Formidable Seamitar ⚔️🌊', samurottLines);
        }
        document.dispatchEvent(new CustomEvent('town:samurott'));
        engine.wake();
        return;
      }

      // Universal Static Overworld Pokémon Guardian Handler (Gyarados, Empoleon, Regigigas, Koraidon,
      // Eternatus, Snorlax, Lugia, Archaludon, Salamence, Kyurem, Great Tusk, Gouging Fire, Pikachu, etc.)
      const genericOverworldSpec = resolveOverworldEncounterSpec((npc as any).subType || npc.id);
      if (genericOverworldSpec) {
        const sigMoveName = MOVES_DB[genericOverworldSpec.moves[0]]?.name || genericOverworldSpec.moves[0];
        const genericActions = withCatchAction(genericOverworldSpec.speciesId, npc.x, npc.y, [
          {
            label: `⚡ Signature Move (${sigMoveName})`,
            onClick: () => engine.triggerSignatureMove(genericOverworldSpec.speciesId, npc.x, npc.y),
          },
          {
            label: '🤝 Ask to Follow',
            onClick: () => engine.setActiveFollower(genericOverworldSpec.speciesId),
          },
        ]);
        const loreText =
          npc.lines && npc.lines.length > 0 ? npc.lines.join(' ') : genericOverworldSpec.blurb;
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(
            `${genericOverworldSpec.name} (${genericOverworldSpec.title}) ${genericOverworldSpec.icon}`,
            loreText,
            genericActions
          );
        } else {
          engine.callbacks.onDialogue(
            `${genericOverworldSpec.name}, ${genericOverworldSpec.title}`,
            [loreText]
          );
        }
        document.dispatchEvent(new CustomEvent(`town:${genericOverworldSpec.speciesId}`));
        engine.wake();
        return;
      }
      if (npc.id === 'charizard' || npc.id === 'lebron' || npc.action?.kind === 'event') {
        const evt = npc.action?.kind === 'event' ? npc.action.name : npc.id;
        document.dispatchEvent(new CustomEvent(`town:${evt}`));
        engine.wake();
        return;
      }
      if (engine.callbacks.onBubble) {
        let action: { label: string; href?: string; onClick?: () => void } | undefined;
        if (npc.action) {
          if (npc.action.kind === 'navigate') {
            action = { label: 'Talk / Enter', href: npc.action.route };
          } else if (npc.action.kind === 'refill') {
            action = { label: 'Refill Poké Balls', onClick: () => engine.callbacks.onRefill() };
          } else if (npc.action.kind === 'open') {
            const t = npc.action.target;
            action = { label: `Open ${t.toUpperCase()}`, onClick: () => engine.callbacks.onOpenModal(t) };
          }
        }
        engine.callbacks.onBubble(npc.name, npc.lines.join(' '), action);
      } else {
        let onAction: (() => void) | undefined;
        if (npc.action) {
          if (npc.action.kind === 'navigate') {
            const r = npc.action.route;
            onAction = () => engine.callbacks.onNavigate(r);
          } else if (npc.action.kind === 'refill') {
            onAction = () => engine.callbacks.onRefill();
          } else if (npc.action.kind === 'open') {
            const t = npc.action.target;
            onAction = () => engine.callbacks.onOpenModal(t);
          }
        }
        engine.callbacks.onDialogue(npc.name, npc.lines, onAction);
      }
      engine.wake();
      return;
    }

    // 1b. Hidden PokéBall Items, Route Trainers, Roaming Legendary & Follower Chat in Town Overworld
    if (engine.currentScene === 'town') {
      if (activeTarget?.startsWith('route_trainer:')) {
        const tid = activeTarget.slice('route_trainer:'.length);
        const tr =
          engine.rpgOverworld.findRouteTrainerAt(fx, fy, engine) ||
          ROUTE_TRAINERS.find((t) => t.id === tid);
        if (tr) {
          engine.rpgOverworld.interactRouteTrainer(engine, tr);
          engine.wake();
          return;
        }
      }
      const facingRouteTrainer = engine.rpgOverworld.findRouteTrainerAt(fx, fy, engine);
      if (facingRouteTrainer) {
        engine.rpgOverworld.interactRouteTrainer(engine, facingRouteTrainer);
        engine.wake();
        return;
      }

      if (activeTarget?.startsWith('town_citizen:')) {
        const cid = activeTarget.slice('town_citizen:'.length);
        const citizen =
          engine.rpgOverworld.findTownCitizenAt(fx, fy, engine) ||
          TOWN_CITIZENS.find((c) => c.id === cid);
        if (citizen) {
          engine.rpgOverworld.interactTownCitizen(engine, citizen);
          engine.wake();
          return;
        }
      }
      const facingCitizen = engine.rpgOverworld.findTownCitizenAt(fx, fy, engine);
      if (facingCitizen) {
        engine.rpgOverworld.interactTownCitizen(engine, facingCitizen);
        engine.wake();
        return;
      }

      if (activeTarget === 'roaming-celebi' || engine.rpgOverworld.isRoamingCelebiAt(fx, fy)) {
        engine.rpgOverworld.interactRoamingCelebi(engine);
        engine.wake();
        return;
      }

      if (!activeTarget && engine.rpgOverworld.tryInteractWithFollower(engine)) {
        return;
      }

      const foundSet = getFoundHiddenPokeballs();
      const hitLoot = HIDDEN_POKEBALL_ITEMS.find(
        (item) =>
          !foundSet.has(item.id) &&
          (activeTarget === item.id || (item.x === fx && item.y === fy))
      );
      if (hitLoot) {
        markHiddenPokeballFound(hitLoot.id);
        engine.map.collision[hitLoot.y * engine.map.w + hitLoot.x] = 0;
        engine.townBackgroundCanvas = null;
        const totalBalls = gameStore.addBalls(hitLoot.ballsReward);
        sfx.heal();
        engine.spawnFlyBurst(hitLoot.x, hitLoot.y);
        const remaining = HIDDEN_POKEBALL_ITEMS.length - getFoundHiddenPokeballs().size;
        const msg = `${hitLoot.lore} (+${hitLoot.ballsReward} Poké Balls · Bag total: ${totalBalls} 🎒 · Hidden treasures remaining outdoors: ${remaining}/${HIDDEN_POKEBALL_ITEMS.length})`;
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(`🎁 ${hitLoot.name}`, msg);
        } else {
          engine.callbacks.onDialogue(hitLoot.name, [msg]);
        }
        engine.wake();
        return;
      }

      const isAtVista =
        activeTarget === SUMMIT_VISTA_POINT.id ||
        (fx === SUMMIT_VISTA_POINT.x &&
          (fy === SUMMIT_VISTA_POINT.y || fy === SUMMIT_VISTA_POINT.altY)) ||
        (engine.playerPos.x === SUMMIT_VISTA_POINT.x &&
          (engine.playerPos.y === SUMMIT_VISTA_POINT.y ||
            engine.playerPos.y === SUMMIT_VISTA_POINT.altY));
      if (isAtVista) {
        sfx.heal();
        engine.spawnFlyBurst(SUMMIT_VISTA_POINT.x, SUMMIT_VISTA_POINT.y);
        const nextAtmo =
          engine.townAtmosphere === 'day'
            ? 'Sunset'
            : engine.townAtmosphere === 'sunset'
              ? 'Night'
              : 'Day';
        const vistaAction = {
          label: `🌅 Switch Atmosphere to ${nextAtmo}`,
          onClick: () => {
            engine.cycleAtmosphere();
            engine.wake();
          },
        };
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(SUMMIT_VISTA_POINT.title, SUMMIT_VISTA_POINT.text, vistaAction);
        } else {
          engine.callbacks.onDialogue(SUMMIT_VISTA_POINT.title, [SUMMIT_VISTA_POINT.text]);
        }
        engine.wake();
        return;
      }

      const isAtDragonGlacierPavilion =
        (fx >= 89 && fx <= 91 && fy === 26) ||
        (fx === 90 && fy === 28) ||
        (engine.playerPos.x === 90 && engine.playerPos.y === 28);
      if (isAtDragonGlacierPavilion) {
        sfx.heal();
        engine.spawnFlyBurst(90, 28);
        const dgTitle = "Dragon's Den & Glacier Spring Pavilion 🐉❄️🏯";
        const dgText =
          "Golden wind chimes ring softly under jade-ice eaves! Inside this cedar shrine, Kyurem’s glacial chill and Salamence’s draconic ember purify the glacier spring feeding the dragon spouts into Mirror Lake.";
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(dgTitle, dgText);
        } else {
          engine.callbacks.onDialogue(dgTitle, [dgText]);
        }
        engine.wake();
        return;
      }

      const isAtCrystalMine =
        (fx >= 74 && fx <= 76 && fy === 15) ||
        (fx === 73 && fy === 17) ||
        (fx === 77 && fy === 17) ||
        (fx === 75 && fy === 17) ||
        (engine.playerPos.x === 75 && engine.playerPos.y === 17);
      if (isAtCrystalMine) {
        sfx.heal();
        engine.spawnFlyBurst(75, 17);
        const cmTitle = 'Mt. Coronet Crystal Geode Mine & Fossil Outpost ⛏️💎🦴';
        const cmText =
          'Amethyst seams, cyan crystals, and ancient Helix Fossils glow under mining lanterns! Iron minecart rails from the Sinnoh Underground haul pure energy crystals guarded by Tyranitar.';
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(cmTitle, cmText);
        } else {
          engine.callbacks.onDialogue(cmTitle, [cmText]);
        }
        engine.wake();
        return;
      }

      const isAtEonSoulDewIsland =
        (fx >= 82 && fx <= 84 && fy === 58) ||
        (fx === 83 && fy === 61) ||
        (engine.playerPos.x === 83 && engine.playerPos.y === 61);
      if (isAtEonSoulDewIsland) {
        sfx.heal();
        engine.spawnFlyBurst(83, 61);
        const eoTitle = 'Alto Mare Soul-Dew Rotunda & Sakura Sanctum 🌸💎✈️';
        const eoText =
          'The Soul Dew hovers serenely beneath the marble rotunda on Sakura Isle, blending Latias’s rose radiance and Latios’s sky-blue gleam across crystal-clear Mirror Lake!';
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(eoTitle, eoText);
        } else {
          engine.callbacks.onDialogue(eoTitle, [eoText]);
        }
        engine.wake();
        return;
      }

      const isAtEmberOnsenFootbath =
        activeTarget === 'ember-onsen' ||
        ((fx === 6 || fx === 7) && fy === 96) ||
        (fx >= 5 && fx <= 7 && fy >= 92 && fy <= 94);
      if (isAtEmberOnsenFootbath) {
        sfx.heal();
        engine.callbacks.onRefill();
        engine.spawnFlyBurst(6, 93);
        const nextAtmo =
          engine.townAtmosphere === 'day'
            ? 'Sunset'
            : engine.townAtmosphere === 'sunset'
              ? 'Night'
              : 'Day';
        const onTitle = 'Ember Geothermal Cascade & Hinoki Footbath ♨️🌊🍂';
        const onText =
          'Warm mineral springs flowing down from Ember Ridge soak away your travel fatigue! Stamina restored to 100% — try switching the sky to Night to see the lanterns and crystal braziers glow!';
        const onAction: BubbleAction = {
          label: `🌅 Switch Sky Atmosphere to ${nextAtmo}`,
          onClick: () => {
            engine.cycleAtmosphere();
            engine.wake();
          },
        };
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(onTitle, onText, onAction);
        } else {
          engine.callbacks.onDialogue(onTitle, [onText]);
        }
        engine.wake();
        return;
      }

      const isAtEmberCrystalGlade =
        activeTarget === 'ember-glade' ||
        (fx >= 9 && fx <= 11 && fy === 93) ||
        ((fx === 13 || fx === 14) && fy === 93) ||
        (fx === 10 && fy === 95) ||
        (engine.playerPos.x === 10 && engine.playerPos.y === 95);
      if (isAtEmberCrystalGlade) {
        sfx.heal();
        engine.callbacks.onRefill();
        engine.activateCoffeeBoost(25);
        engine.spawnFlyBurst(10, 95);
        const nextAtmo =
          engine.townAtmosphere === 'day'
            ? 'Sunset'
            : engine.townAtmosphere === 'sunset'
              ? 'Night'
              : 'Day';
        const egTitle = 'Starlight Ember-Crystal Glade & Forge Sanctuary 🔥✨⚒️';
        const egText =
          'Resonance from the Ember Star Medallion (10, 95), the Smithing Pagoda furnace, and the crystal blade tempered on the Anvil restores 100% stamina and grants Ember Haste (+50% speed for 25s)!';
        const egActions: BubbleAction[] = [
          {
            label: `🌅 Switch Sky to ${nextAtmo}`,
            onClick: () => {
              engine.cycleAtmosphere();
              engine.wake();
            },
          },
          {
            label: '🕹️ Enter Neon Arcade (/arcade)',
            href: '/arcade',
          },
          {
            label: '🎪 Visit Contest Hall (/contest)',
            href: '/contest',
          },
        ];
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(egTitle, egText, egActions);
        } else {
          engine.callbacks.onDialogue(egTitle, [egText]);
        }
        engine.wake();
        return;
      }

      // Interactive Pocket Landmarks (6 handcrafted landmarks filling open Town Square meadows)
      const pocketLm =
        (activeTarget ? getPocketLandmarkById(activeTarget) : undefined) ??
        findPocketLandmarkNear(engine.playerPos.x, engine.playerPos.y, fx, fy);
      if (pocketLm) {
        const showPocketBubble = (title: string, text: string, actions?: BubbleAction | BubbleAction[]) => {
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text, actions);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
        };
        const todayKey = new Date().toISOString().slice(0, 10);

        if (pocketLm.id === 'stall-market') {
          sfx.confirm();
          const title = 'Starlight Takoyaki & Malasada Yatai 🍢🍩🏮';
          const text =
            'Sizzling Bandung-spiced takoyaki skewers, warm Alolan Malasadas, and honey Poké-Puffs fresh off the cast-iron grill! Pick a street-food treat for you and your partner:';
          const actions: BubbleAction[] = [
            {
              label: '🍩 Alolan Malasada (Full Party Heal)',
              onClick: () => {
                sfx.heal();
                gameStore.healAllParty();
                engine.callbacks.onRefill();
                engine.spawnFlyBurst(39, 62);
                showPocketBubble(
                  'Alolan Malasada Served! 🍩✨',
                  'Fluffy, warm, and dusted with cinnamon sugar — your entire Pokémon party HP and travel stamina are restored to 100%!'
                );
              },
            },
            {
              label: '🔥 Spicy Takoyaki Skewer (+50% Speed 45s)',
              onClick: () => {
                sfx.confirm();
                engine.activateCoffeeBoost(45);
                engine.spawnFlyBurst(39, 62);
                showPocketBubble(
                  'Bandung Spicy Takoyaki Boost! 🔥⚡',
                  'Savory bonito flakes and chili glaze fire up your stride — +50% Sprint Speed active for 45 seconds!'
                );
              },
            },
            {
              label: '🍯 Honey Poké-Puff (+6 Lead Friendship)',
              onClick: () => {
                sfx.heal();
                const newFriend = gameStore.boostLeadFriendship(6);
                engine.spawnFlyBurst(39, 62);
                showPocketBubble(
                  'Honey Poké-Puff Shared! 🍯💖',
                  `Your lead partner happily devours the frosted Poké-Puff! Friendship climbed to ${newFriend}/255.`
                );
              },
            },
          ];
          showPocketBubble(title, text, actions);
          return;
        }

        if (pocketLm.id === 'surf-hut') {
          sfx.confirm();
          const atmoLabel =
            engine.townAtmosphere === 'day'
              ? 'Sunny High Tide'
              : engine.townAtmosphere === 'sunset'
                ? 'Golden Surf Hour'
                : 'Bioluminescent Night Swell';
          const title = 'Alolan Surfboard & Beach Tiki Hut 🏄‍♂️🥥🌺';
          const text = `Current coastal report: ${atmoLabel}! Waxed surfboards line the bamboo rack. Pro Tip: mount Poké Ride (R) to surf across Turquoise Bay and uncover the hidden treasure on Coral Islet (5, 48)!`;
          const actions: BubbleAction[] = [
            {
              label: '🏄 Toggle Poké Ride (Surf & Speed)',
              onClick: () => {
                engine.togglePokeRide();
                engine.wake();
              },
            },
            {
              label: '🥥 Chilled Coconut Breeze (+50% Speed 45s)',
              onClick: () => {
                sfx.confirm();
                engine.activateCoffeeBoost(45);
                engine.spawnFlyBurst(19, 14);
                showPocketBubble(
                  'Chilled Coconut Breeze! 🥥🌊',
                  'Refreshing island electrolytes kick in — +50% Sprint Speed active for 45 seconds!'
                );
              },
            },
            {
              label: '🌅 Cycle Sky Atmosphere',
              onClick: () => {
                engine.cycleAtmosphere();
                engine.wake();
              },
            },
          ];
          showPocketBubble(title, text, actions);
          return;
        }

        if (pocketLm.id === 'wishing-bell') {
          const fortunes = [
            'Daikichi (Great Luck) — Your next clean architecture refactor will ship with zero regressions and sub-10ms latency.',
            'Chukichi (Middle Luck) — A curious recruiter or fellow engineer will discover your favorite project today.',
            'Kichi (Good Luck) — Steady iteration beats over-engineering; your edge AI benchmarks stay rock-solid.',
            'Shokichi (Small Luck) — Take a breather over warm matcha — your sharpest debugging insight arrives right after a pause.',
            'Daikichi (Master Builder) — All systems green, tests passing, and a Shiny Pokémon encounter awaits nearby!',
          ];
          const ringBell = () => {
            sfx.heal();
            gameStore.healAllParty();
            engine.callbacks.onRefill();
            const partyLen = gameStore.getState().party.length;
            for (let i = 0; i < partyLen; i++) {
              gameStore.boostPartyFriendship(i, 5);
            }
            engine.spawnFlyBurst(65, 57);
            const slip = fortunes[Math.floor(Math.random() * fortunes.length)];
            showPocketBubble(
              'Lakeside Sakura Tea Pavilion & Wishing Bell 🎐🌸🍵',
              `The golden bell resonates softly across Mirror Lake! Full party healed & all party friendship +5. Omikuji Slip: "${slip}"`,
              [
                {
                  label: '🔔 Ring Bell Again (New Omikuji)',
                  onClick: ringBell,
                },
                {
                  label: '🌸 Fly to Alto Mare Sakura Isle (83, 61)',
                  onClick: () => engine.flyTo(83, 61, 'Alto Mare Sakura Isle'),
                },
              ]
            );
          };
          ringBell();
          return;
        }

        if (pocketLm.id === 'apricorn-craft') {
          const storageKey = 'town_apricorn_craft_day';
          let claimedToday = false;
          try {
            claimedToday = window.localStorage.getItem(storageKey) === todayKey;
          } catch {
            claimedToday = false;
          }
          if (!claimedToday) {
            try {
              window.localStorage.setItem(storageKey, todayKey);
            } catch {
              // ignore storage quota errors
            }
            sfx.confirm();
            gameStore.addBagItem('pokeball', 3);
            gameStore.addBagItem('greatball', 1);
            engine.spawnFlyBurst(43, 77);
            showPocketBubble(
              "Kurt's Apricorn Ball Workshop 🌰⚒️✨",
              'The brass lathe hums! Kurt hollows fresh Red & Blue Apricorns and hands you a daily artisan bundle: +3 Poké Balls & +1 Great Ball added to your Bag!',
              [
                {
                  label: '🏪 Visit Poké Mart (/mart)',
                  href: '/mart',
                },
                {
                  label: '🕊️ Fly to Poké Mart Plaza (65, 33)',
                  onClick: () => engine.flyTo(65, 33, 'Poké Mart'),
                },
              ]
            );
          } else {
            sfx.confirm();
            showPocketBubble(
              "Kurt's Apricorn Ball Workshop 🌰⚒️",
              'You already claimed today’s hand-turned Apricorn Ball batch! Come back tomorrow for another fresh craft, or stock up on Ultra Balls & TMs at Poké Mart.',
              [
                {
                  label: '🏪 Visit Poké Mart (/mart)',
                  href: '/mart',
                },
                {
                  label: '🕊️ Fly to Poké Mart Plaza (65, 33)',
                  onClick: () => engine.flyTo(65, 33, 'Poké Mart'),
                },
              ]
            );
          }
          return;
        }

        if (pocketLm.id === 'balloon-deck') {
          sfx.confirm();
          const title = 'Meadow Poké-Balloon Launchpad & Picnic 🎈🧺☁️';
          const text =
            'The giant Poké Ball hot-air balloon bobs warmly above the sunlit south meadow! Climb into the wicker gondola for an instant scenic flight across Zulfan Town:';
          const actions: BubbleAction[] = [
            {
              label: '⛰️ Fly → Hall of Legends (42, 27)',
              onClick: () => engine.flyTo(42, 27, 'Hall of Legends'),
            },
            {
              label: '🌸 Fly → Alto Mare Sakura Isle (83, 61)',
              onClick: () => engine.flyTo(83, 61, 'Alto Mare Sakura Isle'),
            },
            {
              label: '🗼 Fly → Silph Spire Plaza (65, 8)',
              onClick: () => engine.flyTo(65, 8, 'Silph Spire HQ'),
            },
            {
              label: '👾 Enter Digi-Sanctuary (/digimon)',
              href: '/digimon',
            },
          ];
          showPocketBubble(title, text, actions);
          return;
        }

        if (pocketLm.id === 'harvest-cart') {
          const storageKey = 'town_harvest_cart_day';
          let claimedToday = false;
          try {
            claimedToday = window.localStorage.getItem(storageKey) === todayKey;
          } catch {
            claimedToday = false;
          }
          const cartActions: BubbleAction[] = [
            {
              label: '🏡 Walk/Fly → Day Care Ranch (73, 82)',
              onClick: () => engine.flyTo(73, 82, 'Solaceon Day Care Ranch'),
            },
            {
              label: '⛩️ Fly → Sacred Ilex Shrine (68, 94)',
              onClick: () => engine.flyTo(68, 94, 'Sacred Ilex Time-Shrine'),
            },
            {
              label: '🌿 Enter Berry Garden & Conservatory (/garden)',
              href: '/garden',
            },
          ];
          if (!claimedToday) {
            try {
              window.localStorage.setItem(storageKey, todayKey);
            } catch {
              // ignore storage quota errors
            }
            sfx.heal();
            gameStore.addBagItem('lemonade', 1);
            gameStore.addBagItem('potion', 1);
            const newFriend = gameStore.boostLeadFriendship(6);
            engine.callbacks.onRefill();
            engine.spawnFlyBurst(64, 81);
            showPocketBubble(
              'Twinleaf Crossroads Harvest Cart & Signpost 🎃🧺🪧',
              `Fresh pumpkins, golden hay & Twinleaf berries line the village crossroads! Daily Farm Basket claimed: +1 Lemonade, +1 Potion & Lead Friendship climbed to ${newFriend}/255!`,
              cartActions
            );
          } else {
            sfx.confirm();
            showPocketBubble(
              'Twinleaf Crossroads Signpost 🪧🎃',
              'East → Day Care Ranch & Home Manor · West → Crystal Botanical Conservatory & Meteor Crater · South → Sacred Ilex Time-Shrine. You already picked up today’s Harvest Basket!',
              cartActions
            );
          }
          return;
        }

        if (pocketLm.id === 'twinleaf-well') {
          const storageKey = 'town_wishing_well_day';
          let tossedToday = false;
          try {
            tossedToday = window.localStorage.getItem(storageKey) === todayKey;
          } catch {
            tossedToday = false;
          }
          const guestbookAction: BubbleAction = {
            label: '📖 Sign Trainer Guestbook',
            onClick: () => {
              window.dispatchEvent(new CustomEvent('town:open-guestbook'));
            },
          };
          const daycareAction: BubbleAction = {
            label: '🥚 Visit Pokémon Day Care (/neighbour)',
            href: '/neighbour',
          };
          if (!tossedToday) {
            try {
              window.localStorage.setItem(storageKey, todayKey);
            } catch {
              // ignore storage quota errors
            }
            sfx.heal();
            gameStore.addMoney(150);
            gameStore.addBagItem('pokeball', 2);
            gameStore.healAllParty();
            engine.callbacks.onRefill();
            engine.spawnFlyBurst(85, 85);
            showPocketBubble(
              'Twinleaf Village Wishing Well 🪙💧✨',
              'Plink! Your lucky coin sparkles down into the courtyard spring between Home Manor and Day Care — blessing received: +₽150 Pokédollars, +2 Poké Balls, and 100% Party HP restored!',
              [guestbookAction, daycareAction]
            );
          } else {
            sfx.confirm();
            showPocketBubble(
              'Twinleaf Village Wishing Well 🪙💧',
              'The stone courtyard well shimmers peacefully between Home Manor and Day Care Cottage. You already made today’s lucky coin wish — come back tomorrow or leave a note in the Trainer Guestbook!',
              [guestbookAction, daycareAction]
            );
          }
          return;
        }

        if (pocketLm.id === 'se-daycare-ranch') {
          sfx.heal();
          engine.callbacks.onRefill();
          const partyLen = gameStore.getState().party.length;
          for (let i = 0; i < partyLen; i++) {
            gameStore.boostPartyFriendship(i, 4);
          }
          engine.spawnFlyBurst(73, 82);
          const nextAtmo =
            engine.townAtmosphere === 'day'
              ? 'Sunset'
              : engine.townAtmosphere === 'sunset'
                ? 'Night'
                : 'Day';
          showPocketBubble(
            'Solaceon Pokémon Day Care Ranch 🏡🥚💖',
            'Togepi, Pichu & Mareep bound happily across the sunlit clover pasture while the Mystery Egg glows warmly in its nest! Stamina restored to 100% & all party Friendship +4.',
            [
              {
                label: "🥚 Visit Maya's Day Care Cottage (/neighbour)",
                href: '/neighbour',
              },
              {
                label: `🌅 Switch Sky Atmosphere to ${nextAtmo}`,
                onClick: () => {
                  engine.cycleAtmosphere();
                  engine.wake();
                },
              },
            ]
          );
          return;
        }

        if (pocketLm.id === 'se-lakeside-tea') {
          sfx.heal();
          engine.callbacks.onRefill();
          engine.activateCoffeeBoost(25);
          engine.spawnFlyBurst(73, 74);
          showPocketBubble(
            'Lakeside Matcha Tea Gazebo & Rowboat Wharf 🍵🚣🌸',
            'Steaming Uji Matcha and sweet Hanami Dango are served right beside the bobbing cedar skiff! Stamina restored to 100% & +50% Sprint Speed active for 25 seconds.',
            [
              {
                label: '🌸 Row / Fly Across to Sakura Isle (83, 61)',
                onClick: () => engine.flyTo(83, 61, 'Alto Mare Sakura Isle'),
              },
              {
                label: '🏡 Visit Day Care Ranch (73, 82)',
                onClick: () => engine.flyTo(73, 82, 'Solaceon Day Care Ranch'),
              },
            ]
          );
          return;
        }

        if (pocketLm.id === 'se-apricorn-apiary') {
          const storageKey = 'town_apiary_honey_day';
          let harvestedToday = false;
          try {
            harvestedToday = window.localStorage.getItem(storageKey) === todayKey;
          } catch {
            harvestedToday = false;
          }
          const apiaryActions: BubbleAction[] = [
            {
              label: "🌰 Fly → Kurt's Apricorn Workshop (43, 78)",
              onClick: () => engine.flyTo(43, 78, "Kurt's Apricorn Workshop"),
            },
            {
              label: '🌸 Visit Berry Garden & Apiary (/garden)',
              href: '/garden',
            },
          ];
          if (!harvestedToday) {
            try {
              window.localStorage.setItem(storageKey, todayKey);
            } catch {
              // ignore storage quota errors
            }
            sfx.heal();
            gameStore.healAllParty();
            const newFriend = gameStore.boostLeadFriendship(8);
            engine.callbacks.onRefill();
            engine.spawnFlyBurst(77, 88);
            showPocketBubble(
              "Kurt's Apricorn & Combee Honeybee Orchard 🍑🐝🍯",
              `The golden Combee bees share a fresh spoonful of Sweet Orchard Honey! Entire party healed to 100% & Lead Friendship climbed to ${newFriend}/255. (Tip: Tune Silph Spire Radio Ch. 515 for Ilex Eevee Swarms!)`,
              apiaryActions
            );
          } else {
            sfx.confirm();
            engine.callbacks.onRefill();
            engine.spawnFlyBurst(77, 88);
            showPocketBubble(
              "Kurt's Apricorn & Combee Honeybee Orchard 🍑🐝🍯",
              'The sweet aroma of Combee honey and ripe Apricorns fills the grove! You already harvested today’s Sweet Honey — visit Kurt’s Apricorn Workshop west of Central Boulevard to craft daily Poké Balls.',
              apiaryActions
            );
          }
          return;
        }

        if (pocketLm.id === 'se-crystal-conservatory') {
          sfx.heal();
          gameStore.healAllParty();
          const newFriend = gameStore.boostLeadFriendship(4);
          engine.callbacks.onRefill();
          engine.spawnFlyBurst(55, 79);
          showPocketBubble(
            'Royal Crystal Botanical Conservatory & Lotus Fountain 🌿💎⛲',
            `Soothing Aromatherapy spores drift out of the glass dome while lotus fountain mist cools the plaza! Full Party HP & Stamina restored to 100%, Lead Friendship ${newFriend}/255.`,
            [
              {
                label: '🌸 Enter Berry Garden & Conservatory (/garden)',
                href: '/garden',
              },
              {
                label: '🎃 Walk to Twinleaf Crossroads (64, 82)',
                onClick: () => engine.flyTo(64, 82, 'Twinleaf Crossroads'),
              },
            ]
          );
          return;
        }

        if (pocketLm.id === 'se-meteor-core') {
          sfx.confirm();
          engine.callbacks.onRefill();
          engine.activateCoffeeBoost(35);
          engine.spawnFlyBurst(54, 86);
          showPocketBubble(
            'Eternatus Meteorite Crater & Dynamax Star-Core ☄️⚡🌌',
            'Crackling magenta-cyan Dynamax plasma arcs between the four cosmic obelisks! Starlight surge fills your stamina to 100% and grants +50% Sprint Speed for 35 seconds.',
            [
              {
                label: '👾 Enter Digi-Sanctuary Portal (/digimon)',
                href: '/digimon',
              },
              {
                label: '🥋 Visit Cascade Dojo & Eternatus (/dev)',
                href: '/dev',
              },
            ]
          );
          return;
        }

        if (pocketLm.id === 'se-homestead-garden') {
          sfx.heal();
          const newFriend = gameStore.boostLeadFriendship(5);
          engine.callbacks.onRefill();
          engine.spawnFlyBurst(91, 85);
          showPocketBubble(
            'Twinleaf Homestead Sunflower & Pumpkin Patch 🌻🎃🏡',
            `Radiant Sunflora blossoms and plump autumn pumpkins thrive outside Home Manor! Sunny warmth restores your stamina to 100% & boosts Lead Friendship to ${newFriend}/255.`,
            [
              {
                label: '🏠 Enter Home & Studio (/about)',
                href: '/about',
              },
              {
                label: '🪙 Walk to Courtyard Wishing Well (85, 86)',
                onClick: () => engine.flyTo(85, 86, 'Twinleaf Village Wishing Well'),
              },
            ]
          );
          return;
        }

        if (pocketLm.id === 'se-ilex-shrine') {
          sfx.heal();
          gameStore.healAllParty();
          engine.callbacks.onRefill();
          engine.spawnFlyBurst(68, 92);
          const nextAtmo =
            engine.townAtmosphere === 'day'
              ? 'Sunset'
              : engine.townAtmosphere === 'sunset'
                ? 'Night'
                : 'Day';
          showPocketBubble(
            'Sacred Ilex Time-Shrine & Spirit Lagoon ⛩️🍃✨',
            'Ancient hinoki chimes echo over the Crescent Spring Island! Celebi’s timeless forest blessing restores your entire Pokémon party HP & Stamina to 100%.',
            [
              {
                label: `🌅 Shift Time of Day to ${nextAtmo}`,
                onClick: () => {
                  engine.cycleAtmosphere();
                  engine.wake();
                },
              },
              {
                label: '🐝 Fly to Combee Honeybee Orchard (77, 89)',
                onClick: () => engine.flyTo(77, 89, 'Combee Honeybee Orchard'),
              },
            ]
          );
          return;
        }

        if (pocketLm.id === 'ranger-lounge') {
          sfx.heal();
          gameStore.healAllParty();
          const newFriend = gameStore.boostLeadFriendship(6);
          engine.callbacks.onRefill();
          engine.spawnFlyBurst(35, 78);
          const nextAtmo =
            engine.townAtmosphere === 'day'
              ? 'Sunset'
              : engine.townAtmosphere === 'sunset'
                ? 'Night'
                : 'Day';
          showPocketBubble(
            'Viridian Ranger Campfire Lounge & Hearth Kettle 🏕️🔥🍲',
            `You warm up on the cedar log bench beside the crackling campfire with a mug of Ranger berry stew! Full Party HP & Stamina restored to 100%, Lead Friendship ${newFriend}/255.`,
            [
              {
                label: `🌅 Switch Sky Atmosphere to ${nextAtmo}`,
                onClick: () => {
                  engine.cycleAtmosphere();
                  engine.wake();
                },
              },
              {
                label: '🏅 Jog to Pokéathlon Arena (29, 85)',
                onClick: () => engine.flyTo(29, 85, 'Pokéathlon Agility Arena'),
              },
            ]
          );
          return;
        }

        if (pocketLm.id === 'sw-pokeathlon') {
          sfx.heal();
          engine.callbacks.onRefill();
          engine.activateCoffeeBoost(30);
          const partyLen = gameStore.getState().party.length;
          for (let i = 0; i < partyLen; i++) {
            gameStore.boostPartyFriendship(i, 4);
          }
          engine.spawnFlyBurst(29, 84);
          showPocketBubble(
            'Pokéathlon Agility Arena & Aprijuice Stand 🏅🏃‍♂️⚽',
            'Scorbunny tears up the clay track while Pikachu & Eevee volley the Poké-Soccer ball across center pitch! Fresh Power Aprijuice grants +50% Sprint Speed (30s), Stamina 100%, & All-Party Friendship +4!',
            [
              {
                label: '⚔️ Visit Battle Arena (/arena)',
                href: '/arena',
              },
              {
                label: '🎪 Visit Contest Hall (/contest)',
                href: '/contest',
              },
              {
                label: '🎈 Fly from Meadow Poké-Balloon (36, 91)',
                onClick: () => engine.flyTo(36, 91, 'Meadow Poké-Balloon Pad'),
              },
            ]
          );
          return;
        }

        if (pocketLm.id === 'sw-gachapon') {
          const storageKey = 'town_arcade_gachapon_day';
          let spunToday = false;
          try {
            spunToday = window.localStorage.getItem(storageKey) === todayKey;
          } catch {
            spunToday = false;
          }
          const arcadeLink: BubbleAction = {
            label: '🕹️ Enter Neon Game Corner (/arcade)',
            href: '/arcade',
          };
          if (!spunToday) {
            try {
              window.localStorage.setItem(storageKey, todayKey);
            } catch {
              // ignore storage quota errors
            }
            const roll = Math.random();
            let prizeLabel = '';
            if (roll < 0.14) {
              gameStore.addBagItem('ultraball', 1);
              gameStore.addMoney(250);
              prizeLabel = '🌟 JACKPOT GOLD CAPSULE! +1 Ultra Ball & +₽250 Pokédollars!';
            } else if (roll < 0.38) {
              gameStore.addBagItem('greatball', 2);
              prizeLabel = '🔵 SAPPHIRE CAPSULE! +2 Great Balls added to your Bag!';
            } else if (roll < 0.62) {
              gameStore.addMoney(200);
              prizeLabel = '🪙 COIN CAPSULE! +₽200 Pokédollars added to your Wallet!';
            } else if (roll < 0.82) {
              gameStore.addBagItem('lemonade', 2);
              prizeLabel = '🍋 REFRESH CAPSULE! +2 Lemonades added to your Bag!';
            } else {
              gameStore.addBagItem('pokeball', 4);
              prizeLabel = '🔴 CLASSIC CAPSULE! +4 Poké Balls added to your Bag!';
            }
            sfx.heal();
            engine.spawnFlyBurst(21, 92);
            showPocketBubble(
              'Goldenrod Neon Twin Gachapon 🎰✨🎁',
              `Clack-clack-PING! A glowing capsule drops into the neon tray — ${prizeLabel}`,
              [arcadeLink]
            );
          } else {
            sfx.confirm();
            showPocketBubble(
              'Goldenrod Neon Twin Gachapon 🎰✨',
              'You already spun today’s Free Neon Gachapon Capsule! Come back tomorrow for another lucky roll, or step inside Game Corner to play Mancala vs. Deoxys AI & Voltorb Flip.',
              [arcadeLink]
            );
          }
          return;
        }

        if (pocketLm.id === 'sw-prize-booth') {
          sfx.confirm();
          const st = gameStore.getState();
          engine.spawnFlyBurst(31, 92);
          showPocketBubble(
            'Game Corner Prize Exchange Booth 🎁🕹️🌟',
            `Collector Porygon dolls & Master Ball replicas sparkle under violet-gold neon! Current Trainer Wallet: ₽${st.pokedollars} · Poké Balls: ${st.bag.pokeball}. Play Mancala & Voltorb Flip inside for bonus rewards!`,
            [
              {
                label: '🕹️ Enter Neon Game Corner (/arcade)',
                href: '/arcade',
              },
              {
                label: '🏪 Visit Poké Mart Supply (/mart)',
                href: '/mart',
              },
            ]
          );
          return;
        }

        if (pocketLm.id === 'sw-newmoon') {
          sfx.heal();
          gameStore.healAllParty();
          const newFriend = gameStore.boostLeadFriendship(5);
          engine.callbacks.onRefill();
          engine.spawnFlyBurst(12, 71);
          const nextAtmo =
            engine.townAtmosphere === 'day'
              ? 'Sunset'
              : engine.townAtmosphere === 'sunset'
                ? 'Night'
                : 'Day';
          showPocketBubble(
            'Newmoon Crescent Sanctuary Shrine 🌙✨🌑',
            `Silvery Lunar-Wing resonance washes calmly over Newmoon Island! Full Party HP & Stamina restored to 100%, Lead Friendship ${newFriend}/255. Switch to Night to see Darkrai’s crescent lanterns illuminate the lagoon!`,
            [
              {
                label: `🌅 Switch Sky Atmosphere to ${nextAtmo}`,
                onClick: () => {
                  engine.cycleAtmosphere();
                  engine.wake();
                },
              },
              {
                label: '🌋 Fly to Ember Ridge Summit (11, 82)',
                onClick: () => engine.flyTo(11, 82, 'Ember Ridge Caldera'),
              },
            ]
          );
          return;
        }

        if (pocketLm.id === 'sw-magma-crater') {
          sfx.confirm();
          engine.callbacks.onRefill();
          engine.activateCoffeeBoost(35);
          engine.spawnFlyBurst(9, 81);
          showPocketBubble(
            "Groudon's Ember Magma Crater 🌋🔥⚡",
            'Radiant tectonic heat surges from the basalt caldera! Groudon’s Drought blessing restores 100% Stamina and fuels +50% Sprint Speed for 35 seconds.',
            [
              {
                label: '♨️ Descend to Lavaridge Hot Springs (14, 86)',
                onClick: () => engine.flyTo(14, 86, 'Lavaridge Geothermal Hot Springs'),
              },
              {
                label: '⚒️ Visit Ember-Crystal Forge Glade (10, 95)',
                onClick: () => engine.flyTo(10, 95, 'Starlight Ember-Crystal Glade'),
              },
            ]
          );
          return;
        }

        if (pocketLm.id === 'sw-lavaridge-onsen') {
          sfx.heal();
          gameStore.healAllParty();
          engine.callbacks.onRefill();
          const partyLen = gameStore.getState().party.length;
          for (let i = 0; i < partyLen; i++) {
            gameStore.boostPartyFriendship(i, 5);
          }
          engine.spawnFlyBurst(14, 87);
          const nextAtmo =
            engine.townAtmosphere === 'day'
              ? 'Sunset'
              : engine.townAtmosphere === 'sunset'
                ? 'Night'
                : 'Day';
          showPocketBubble(
            'Lavaridge Geothermal Hot Springs ♨️💧✨',
            'Warm mineral bubbles gently soothe you and your Pokémon after climbing Ember Ridge! Full Party HP & Stamina restored to 100%, All-Party Friendship +5.',
            [
              {
                label: `🌅 Switch Sky Atmosphere to ${nextAtmo}`,
                onClick: () => {
                  engine.cycleAtmosphere();
                  engine.wake();
                },
              },
              {
                label: '🕹️ Walk to Neon Game Corner (/arcade)',
                href: '/arcade',
              },
            ]
          );
          return;
        }

        if (pocketLm.id === 'sw-star-compass') {
          sfx.confirm();
          engine.spawnFlyBurst(48, 83);
          showPocketBubble(
            'Central Star-Compass Crossroads 🧭⭐',
            'The gilded Star-Compass aligns every cardinal avenue of Zulfan Town! Choose your instant fast-travel bearing:',
            [
              {
                label: '⬆️ North → Town Square & Cascade Dojo (48, 28)',
                onClick: () => engine.flyTo(48, 28, 'Town Square Plaza'),
              },
              {
                label: '⬅️ West → Pokéathlon & Neon Arcade (29, 85)',
                onClick: () => engine.flyTo(29, 85, 'Pokéathlon Agility Arena'),
              },
              {
                label: '➡️ East → Twinleaf Hamlet & Day Care (73, 82)',
                onClick: () => engine.flyTo(73, 82, 'Twinleaf Hamlet'),
              },
              {
                label: '⬇️ South → Enter Digi-Sanctuary (/digimon)',
                href: '/digimon',
              },
            ]
          );
          return;
        }

        if (pocketLm.id === 'star-telescope') {
          sfx.heal();
          const newFriend = gameStore.boostLeadFriendship(5);
          engine.callbacks.onRefill();
          engine.spawnFlyBurst(27, 52);
          const nextAtmo =
            engine.townAtmosphere === 'day'
              ? 'Sunset'
              : engine.townAtmosphere === 'sunset'
                ? 'Night'
                : 'Day';
          const skyDesc =
            engine.townAtmosphere === 'day'
              ? 'Clear cobalt skies reveal Turquoise Bay, the Lighthouse & Sunken Galleon Cove to the west.'
              : engine.townAtmosphere === 'sunset'
                ? 'Crimson-gold dusk paints the ocean waves while Lunala’s sundial begins to hum behind you.'
                : 'Crystal starlight links Arceus (41,13), Solgaleo’s Sunburst Terrace (66,21) & Lunala’s Meridian (41,49)!';
          showPocketBubble(
            'Starlight Brass Observatory Telescope 🔭✨🌌',
            `${skyDesc} Lead Friendship climbed to ${newFriend}/255 & Stamina restored to 100%!`,
            [
              {
                label: `🌅 Shift Sky to ${nextAtmo}`,
                onClick: () => {
                  engine.cycleAtmosphere();
                  engine.wake();
                },
              },
              {
                label: '🔮 Walk to Anistar Sundial (41, 54)',
                onClick: () => engine.flyTo(41, 54, 'Anistar Celestial Sundial'),
              },
              {
                label: '🏴‍☠️ Fly Down to Shipwreck Cove (18, 54)',
                onClick: () => engine.flyTo(18, 54, 'Sunken Galleon Cove'),
              },
            ]
          );
          return;
        }

        if (pocketLm.id === 'cw-sundial') {
          sfx.heal();
          gameStore.healAllParty();
          engine.callbacks.onRefill();
          const partyLen = gameStore.getState().party.length;
          for (let i = 0; i < partyLen; i++) {
            gameStore.boostPartyFriendship(i, 5);
          }
          engine.spawnFlyBurst(41, 53);
          const nextAtmo =
            engine.townAtmosphere === 'day'
              ? 'Sunset'
              : engine.townAtmosphere === 'sunset'
                ? 'Night'
                : 'Day';
          showPocketBubble(
            'Anistar Celestial Sundial & Cosmic Meridian 🔮🌙✨',
            'Prismatic starlight refracts cleanly through the crystal sundial ring! Full Party HP & Stamina restored to 100%, All-Party Friendship +5. Shift the sky to Sunset or Night to witness Lunala’s full astral aura!',
            [
              {
                label: `🌅 Shift Time of Day to ${nextAtmo}`,
                onClick: () => {
                  engine.cycleAtmosphere();
                  engine.wake();
                },
              },
              {
                label: '🔭 Visit Brass Observatory Telescope (28, 53)',
                onClick: () => engine.flyTo(28, 53, 'Starlight Brass Observatory'),
              },
            ]
          );
          return;
        }

        if (pocketLm.id === 'cw-cliff-grotto') {
          const storageKey = 'town_cliff_grotto_day';
          let minedToday = false;
          try {
            minedToday = window.localStorage.getItem(storageKey) === todayKey;
          } catch {
            minedToday = false;
          }
          const grottoActions: BubbleAction[] = [
            {
              label: '🏴‍☠️ Secret Tunnel → Sunken Shipwreck Cove (18, 54)',
              onClick: () => engine.flyTo(18, 54, 'Sunken Galleon Cove'),
            },
            {
              label: '🌺 Secret Tunnel → Alolan Tapu Pearl Atoll (15, 62)',
              onClick: () => engine.flyTo(15, 62, 'Alolan Tapu Pearl Atoll'),
            },
          ];
          if (!minedToday) {
            try {
              window.localStorage.setItem(storageKey, todayKey);
            } catch {
              // ignore storage quota errors
            }
            sfx.heal();
            gameStore.addMoney(140);
            gameStore.addBagItem('greatball', 1);
            engine.spawnFlyBurst(26, 55);
            showPocketBubble(
              'Sapphire Cliff Grotto Cave 💎🦇🌊',
              'A curious Sableye blinks from the cool sea-mist cavern and nudges a glittering cache toward you: +₽140 Pokédollars & +1 Great Ball added to your Bag! Or slip through the sea-cave tunnel down to the coast:',
              grottoActions
            );
          } else {
            sfx.confirm();
            showPocketBubble(
              'Sapphire Cliff Grotto Cave 💎🌊',
              'Cool ocean breeze echoes up from the coastal sea-cave! You already gathered today’s Sapphire Grotto crystals — use the secret cliffside tunnel below to drop straight onto the western shore:',
              grottoActions
            );
          }
          return;
        }

        if (pocketLm.id === 'cw-trident') {
          sfx.heal();
          gameStore.healAllParty();
          const newFriend = gameStore.boostLeadFriendship(5);
          engine.callbacks.onRefill();
          engine.spawnFlyBurst(28, 43);
          const nextAtmo =
            engine.townAtmosphere === 'day'
              ? 'Sunset'
              : engine.townAtmosphere === 'sunset'
                ? 'Night'
                : 'Day';
          showPocketBubble(
            'Poseidon Trident Aqueduct & Empoleon Cascade 🔱🌊🏛️',
            `Four fountain geysers shimmer around the Golden Trident Mosaic beneath Empoleon’s gaze! Full Party HP & Stamina restored to 100%, Lead Friendship ${newFriend}/255.`,
            [
              {
                label: `🌅 Switch Sky Atmosphere to ${nextAtmo}`,
                onClick: () => {
                  engine.cycleAtmosphere();
                  engine.wake();
                },
              },
              {
                label: '⛲ Walk South to Fountain Plaza (32, 57)',
                onClick: () => engine.flyTo(32, 57, 'Fountain Plaza'),
              },
            ]
          );
          return;
        }

        if (pocketLm.id === 'cw-route-gate') {
          sfx.confirm();
          engine.callbacks.onRefill();
          const st = gameStore.getState();
          engine.spawnFlyBurst(47, 57);
          showPocketBubble(
            'South Boulevard Route Gatehouse Checkpoint 🚧🏅📋',
            `Route Checkpoint Clear! Trainer Readiness — Gym Badges: ${st.badges.length}/8 · Party Size: ${st.party.length}/6 · Pokédex Caught: ${st.caught.length} · Wallet: ₽${st.pokedollars}. Stamina topped up to 100%!`,
            [
              {
                label: '⬆️ Checkpoint Express → Town Square (48, 28)',
                onClick: () => engine.flyTo(48, 28, 'Town Square Plaza'),
              },
              {
                label: '⬇️ Checkpoint Express → Digi-Sanctuary Gate (48, 95)',
                onClick: () => engine.flyTo(48, 95, 'Digi-Sanctuary Gate'),
              },
              {
                label: '🎪 Enter Contest Hall (/contest)',
                href: '/contest',
              },
            ]
          );
          return;
        }
      }

      const isAtTridentSanctuary =
        activeTarget === 'lookout' ||
        (fx >= 26 && fx <= 30 && fy === 39) ||
        (fx === 25 && (fy === 42 || fy === 43)) ||
        (fx === 28 && fy === 43) ||
        (engine.playerPos.x === 28 && engine.playerPos.y === 43);
      if (isAtTridentSanctuary) {
        sfx.heal();
        engine.callbacks.onRefill();
        engine.spawnFlyBurst(28, 43);
        const nextAtmo =
          engine.townAtmosphere === 'day'
            ? 'Sunset'
            : engine.townAtmosphere === 'sunset'
              ? 'Night'
              : 'Day';
        const trTitle = 'Poseidon Trident Aqueduct & Empoleon Cascade 🔱🌊🏛️';
        const trText =
          'Four fountain geysers dance around the Golden Trident Mosaic (28, 43) while sapphire spring waters cascade down the west cliff under Empoleon’s watch! Stamina restored 100%.';
        const trAction = {
          label: `🌅 Switch Sky Atmosphere to ${nextAtmo}`,
          onClick: () => {
            engine.cycleAtmosphere();
            engine.wake();
          },
        };
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(trTitle, trText, trAction);
        } else {
          engine.callbacks.onDialogue(trTitle, [trText]);
        }
        engine.wake();
        return;
      }

      const isAtAlolaTapuAtoll =
        (fx >= 13 && fx <= 16 && fy === 60) ||
        (fx === 10 && fy === 62) ||
        (fx === 15 && fy === 62) ||
        (engine.playerPos.x === 15 && engine.playerPos.y === 62);
      if (isAtAlolaTapuAtoll) {
        sfx.heal();
        engine.callbacks.onRefill();
        engine.activateCoffeeBoost(20);
        engine.spawnFlyBurst(15, 62);
        const alTitle = 'Alolan Tapu Coral Atoll & Giant Pearl Sanctuary 🌺🗿🐚';
        const alText =
          'Alola! Chiming glass floats at the stilt house, warm Tiki torchlight, and the Giant Tridacna Rainbow Pearl greet you! Stamina restored 100% with a tropical breeze (+20s Speed).';
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(alTitle, alText);
        } else {
          engine.callbacks.onDialogue(alTitle, [alText]);
        }
        engine.wake();
        return;
      }

      const isAtRoyalOrangerie =
        (fx >= 51 && fx <= 55 && fy === 78) ||
        (fx >= 58 && fx <= 59 && (fy === 79 || fy === 80)) ||
        (fx === 53 && fy === 80) ||
        (engine.playerPos.x === 53 && engine.playerPos.y === 80);
      if (isAtRoyalOrangerie) {
        sfx.heal();
        engine.callbacks.onRefill();
        engine.spawnFlyBurst(53, 80);
        const orTitle = 'Royal Crystal Orangerie & Lotus Fountain Parterre 🌺🏛️⛲';
        const orText =
          'Fragrant Gracidea orchids beneath the Victorian glass dome mingle with the Jade Lotus Fountain’s gentle spray! Botanical healing mist restores your stamina to 100%.';
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(orTitle, orText);
        } else {
          engine.callbacks.onDialogue(orTitle, [orText]);
        }
        engine.wake();
        return;
      }

      const isAtMeteorAmphitheater =
        (fx >= 53 && fx <= 55 && fy === 86) ||
        (fx === 54 && fy === 87) ||
        (engine.playerPos.x === 54 && engine.playerPos.y === 87);
      if (isAtMeteorAmphitheater) {
        sfx.confirm();
        engine.spawnFlyBurst(54, 87);
        const mtTitle = 'Wishing-Star Meteorite Courtyard & Star-Stone Core ☄️✨🔮';
        const mtText =
          'Golden & cerulean starlight circuits shimmer across the sunlit alabaster amphitheater in sync with crystal resonance from the ancient meteorite core beside Eternatus!';
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(mtTitle, mtText);
        } else {
          engine.callbacks.onDialogue(mtTitle, [mtText]);
        }
        engine.wake();
        return;
      }

      const isAtDigiSanctumMandala =
        ((fx === 43 || fx === 52) && (fy === 90 || fy === 95)) ||
        (engine.playerPos.x >= 47 && engine.playerPos.x <= 49 && (engine.playerPos.y === 92 || engine.playerPos.y === 93));
      if (isAtDigiSanctumMandala) {
        sfx.confirm();
        engine.spawnFlyBurst(48, 92);
        const dgTitle = 'Celestial Marble Gate Plaza ✨🌀';
        const dgText =
          'Sunlit gold & sky-crystal runes resonate between Giratina and Eternatus! Step south through the Marble Gate Archway (48, 96) to enter Digi-World Sanctuary.';
        const dgAction = {
          label: '🌀 Enter Digi-World (/digimon)',
          href: '/digimon',
        };
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(dgTitle, dgText, dgAction);
        } else {
          engine.callbacks.onDialogue(dgTitle, [dgText], () => engine.callbacks.onNavigate('/digimon'));
        }
        engine.wake();
        return;
      }

      const isAtMirrorTeaBalcony =
        (engine.playerPos.x >= 74 && engine.playerPos.x <= 75 && engine.playerPos.y >= 52 && engine.playerPos.y <= 53);
      if (isAtMirrorTeaBalcony) {
        sfx.heal();
        engine.callbacks.onRefill();
        engine.spawnFlyBurst(74, 52);
        const mbTitle = 'Mirror Lake Sakura Tea Balcony 🍵🌸🌊';
        const mbText =
          'From this wooden balcony you overlook crystal Mirror Lake, drifting cherry blossoms, and distant Alto Mare Isle. Stamina restored to 100%!';
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(mbTitle, mbText);
        } else {
          engine.callbacks.onDialogue(mbTitle, [mbText]);
        }
        engine.wake();
        return;
      }

      const isAtTikiSmoothieOasis =
        (fx >= 17 && fx <= 19 && fy === 22) ||
        (engine.playerPos.x === 18 && engine.playerPos.y === 24);
      if (isAtTikiSmoothieOasis) {
        sfx.heal();
        engine.callbacks.onRefill();
        engine.activateCoffeeBoost(20);
        engine.spawnFlyBurst(18, 23);
        const tkTitle = 'Coconut Cape Tiki Smoothie & Surf Oasis 🥥🌺🏄‍♂️';
        const tkText =
          'An icy Moomoo-Pineapple & Pecha Berry Smoothie served fresh under the thatched beach hut! Stamina restored 100% and steps feel lighter (+20s Speed).';
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(tkTitle, tkText);
        } else {
          engine.callbacks.onDialogue(tkTitle, [tkText]);
        }
        engine.wake();
        return;
      }

      const isAtMarinaTHeadPier =
        (fx >= 17 && fx <= 18 && fy === 34) ||
        (engine.playerPos.x >= 5 && engine.playerPos.x <= 6 && engine.playerPos.y >= 36 && engine.playerPos.y <= 37);
      if (isAtMarinaTHeadPier) {
        sfx.confirm();
        engine.spawnFlyBurst(6, 36);
        const mrTitle = 'Olivine Sunset Marina & T-Head Observation Pier ⚓🔭🌊';
        const mrText =
          'Through the brass telescope at the end of the T-Head pier, Kyogre & Lugia cut through azure swells beside a moored wooden rowboat!';
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(mrTitle, mrText);
        } else {
          engine.callbacks.onDialogue(mrTitle, [mrText]);
        }
        engine.wake();
        return;
      }

      const isAtBoathouseWharf =
        ((fx === 15 || fx === 16 || fx === 18 || fx === 19) && fy === 44) ||
        (engine.playerPos.x === 12 && (engine.playerPos.y === 41 || engine.playerPos.y === 42));
      if (isAtBoathouseWharf) {
        sfx.confirm();
        engine.spawnFlyBurst(13, 41);
        const bhTitle = "Captain Briney's Fisherman Wharf & Surf Rack ⚓🦀🏄";
        const bhText =
          'Sea salt air, drying fishing nets, wicker crab pots, and Alolan surfboards line the wooden wharf beside the sailor cottage!';
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(bhTitle, bhText);
        } else {
          engine.callbacks.onDialogue(bhTitle, [bhText]);
        }
        engine.wake();
        return;
      }

      const isAtRiversideAnglerDeck =
        ((fx === 27 || fx === 28) && fy === 65) ||
        (engine.playerPos.x >= 27 && engine.playerPos.x <= 28 && engine.playerPos.y === 66);
      if (isAtRiversideAnglerDeck) {
        sfx.heal();
        engine.callbacks.onRefill();
        engine.spawnFlyBurst(27, 66);
        const rvTitle = 'Crystal River Angler Deck & Snorlax Berry Hamper 🎣🧺💤';
        const rvText =
          'A woven picnic basket brimming with sweet Oran & Sitrus Berries sits beside a dozing Snorlax while bobbers drift in Crystal River! Stamina restored 100%.';
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(rvTitle, rvText);
        } else {
          engine.callbacks.onDialogue(rvTitle, [rvText]);
        }
        engine.wake();
        return;
      }

      const isAtAlpineOnsenGlade =
        (fx >= 88 && fx <= 89 && (fy === 34 || fy === 35 || fy === 36)) ||
        (engine.playerPos.x === 87 && (engine.playerPos.y === 34 || engine.playerPos.y === 35));
      if (isAtAlpineOnsenGlade) {
        sfx.heal();
        engine.callbacks.onRefill();
        engine.activateCoffeeBoost(25);
        engine.spawnFlyBurst(88, 35);
        const aoTitle = 'Mt. Coronet Geothermal Footbath Onsen ♨️🏔️🌲';
        const aoText =
          'Warm mineral water from the Ice Dragon Fountain soothes your muscles in crisp alpine air! Stamina restored 100% with geothermal warmth (+25s Speed).';
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(aoTitle, aoText);
        } else {
          engine.callbacks.onDialogue(aoTitle, [aoText]);
        }
        engine.wake();
        return;
      }
    }

    // 2. Check Sign
    const sign =
      (activeTarget ? engine.map.signs.find((s) => s.id === activeTarget) : undefined) ||
      engine.map.signs.find((s) => {
        if (s.id === 'digidex-console' && engine.currentScene === 'digimon') {
          return (
            fx >= DIGI_PLAZA_CONSOLE.x &&
            fx < DIGI_PLAZA_CONSOLE.x + DIGI_PLAZA_CONSOLE.w &&
            fy >= DIGI_PLAZA_CONSOLE.y &&
            fy < DIGI_PLAZA_CONSOLE.y + DIGI_PLAZA_CONSOLE.h
          );
        }
        return s.x === fx && s.y === fy;
      });
    if (sign) {
      sfx.select();
      if (sign.id === 'digidex-console') {
        const placedDigi = townConfig.getBuildings().filter((b) => b.kind === 'digimon' && !b.hidden);
        const liveText = `DIGIDEX MASTER CONSOLE — Digi-Sanctuary Island (40×45). Detected ${placedDigi.length} Digimon entities placed on the island & ${DIGIMON_CATALOG.length} active Digimon in Catalog (Tier 1–4).`;
        const consoleActions = [
          {
            label: '📖 Open DigiDex Showcase & Roster',
            onClick: () => {
              window.dispatchEvent(
                new CustomEvent('digimon:open-modal', { detail: { mode: 'roster' } })
              );
            },
          },
          {
            label: '🛠️ Open Town Editor (E)',
            onClick: () => window.dispatchEvent(new CustomEvent('town:toggle-editor')),
          },
        ];
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(sign.name, liveText, consoleActions);
        } else {
          engine.callbacks.onDialogue(sign.name, [liveText]);
        }
        engine.wake();
        return;
      }
      if (engine.callbacks.onBubble) {
        let action:
          | { label: string; href?: string; onClick?: () => void }
          | { label: string; href?: string; onClick?: () => void }[]
          | undefined;
        if (sign.action) {
          if (sign.action.kind === 'navigate') {
            action = { label: `Open ${sign.name}`, href: sign.action.route };
          } else if (sign.action.kind === 'open') {
            const t = sign.action.target;
            action = { label: `Open ${sign.name}`, onClick: () => engine.callbacks.onOpenModal(t) };
          } else if (sign.action.kind === 'event') {
            const evt = sign.action.name;
            action = [
              {
                label: '🚪 Enter Poké-Café & Bar (/cafe)',
                href: '/cafe',
              },
              {
                label: '☕ Order Dev Roast (+100 Energy)',
                onClick: () => {
                  sfx.espressoBrew();
                  engine.callbacks.onRefill();
                  document.dispatchEvent(new CustomEvent(`town:${evt}`));
                },
              },
            ];
          }
        }
        engine.callbacks.onBubble(sign.name, sign.lines.join(' '), action);
      } else {
        let onAction: (() => void) | undefined;
        if (sign.action) {
          if (sign.action.kind === 'navigate') {
            const r = sign.action.route;
            onAction = () => engine.callbacks.onNavigate(r);
          } else if (sign.action.kind === 'open') {
            const t = sign.action.target;
            onAction = () => engine.callbacks.onOpenModal(t);
          }
        }
        engine.callbacks.onDialogue(sign.name, sign.lines, onAction);
      }
      engine.wake();
      return;
    }

    // 2a. Check dynamic building entrance doors
    for (const b of townConfig.getBuildings()) {
      if (b.hidden || b.kind !== 'building' || !b.link) continue;
      const doorX = b.doorX !== undefined ? b.doorX : b.x + Math.floor(b.w / 2);
      const doorY = b.doorY !== undefined ? b.doorY : b.y + b.h;
      const route = b.link;

      const isFacingDoor = (fx === doorX && fy === doorY) || (b.w >= 6 && fx === doorX - 1 && fy === doorY);
      const isAtEntrance = (engine.playerDir === 'up' && engine.playerPos.y === doorY + 1 && (engine.playerPos.x === doorX || (b.w >= 6 && engine.playerPos.x === doorX - 1)));
      const isStandingOnDoor = (engine.playerPos.x === doorX && engine.playerPos.y === doorY) || (b.w >= 6 && engine.playerPos.x === doorX - 1 && engine.playerPos.y === doorY);

      if (isFacingDoor || isAtEntrance || isStandingOnDoor) {
        sfx.door();
        engine.callbacks.onNavigate(route);
        engine.wake();
        return;
      }
    }

    // Static door fallback in interactFacing: only if building hasn't moved
    for (const b of engine.map.buildings) {
      const cfg = townConfig.getBuilding(b.id);
      if (cfg && (cfg.x !== b.x || cfg.y !== b.y || cfg.hidden)) continue;
      if (Array.isArray(b.doors)) {
        for (const d of b.doors) {
          if ((fx === d.x && fy === d.y) || (engine.playerPos.x === d.x && engine.playerPos.y === d.y)) {
            sfx.door();
            engine.callbacks.onNavigate(cfg?.link ?? b.route ?? '/');
            engine.wake();
            return;
          }
        }
      }
    }

    // 2b. Check Custom Placed Objects, NPCs, Signs, Props from townConfig (plus Kingdoms built-in landmark triggers)
    const matchedKingdomLandmark =
      engine.currentScene === 'kingdom'
        ? KINGDOM_LANDMARKS.find(
          (lm) =>
            (activeTarget && (lm.id === activeTarget || lm.subType === activeTarget)) ||
            (engine.playerPos.x === lm.interactX && engine.playerPos.y === lm.interactY) ||
            (fx === lm.interactX && fy === lm.interactY - 1)
        )
        : undefined;

    const matchedHarbourLandmark =
      engine.currentScene === 'harbour'
        ? HARBOUR_LANDMARKS.find(
          (lm) =>
            (activeTarget && lm.id === activeTarget) ||
            (engine.playerPos.x === lm.interactX && engine.playerPos.y === lm.interactY) ||
            (fx === lm.interactX && fy === lm.interactY - 1)
        )
        : undefined;

    const matchedSkyLandmark =
      engine.currentScene === 'sky-castle'
        ? SKY_CASTLE_LANDMARKS.find(
          (lm) =>
            (activeTarget && lm.id === activeTarget) ||
            (engine.playerPos.x === lm.interactX && engine.playerPos.y === lm.interactY) ||
            (fx === lm.interactX && fy === lm.interactY - 1)
        )
        : undefined;

    const matchedDarkLandmark =
      engine.currentScene === 'dark-castle'
        ? DARK_CASTLE_LANDMARKS.find(
          (lm) =>
            (activeTarget && lm.id === activeTarget) ||
            (engine.playerPos.x === lm.interactX && engine.playerPos.y === lm.interactY) ||
            (fx === lm.interactX && fy === lm.interactY - 1)
        )
        : undefined;

    const customPlaced =
      (activeTarget
        ? townConfig.getBuildings().find((b) => !b.hidden && (b.id === activeTarget || b.subType === activeTarget))
        : undefined) ||
      townConfig.getBuildings().find((b) => {
        if (b.hidden) return false;
        // Skip major indoor buildings which have their own doors
        if (['dev', 'lab', 'home', 'shop', 'arcade', 'reception', 'office', 'tower'].includes(b.id)) return false;
        const anchor =
          b.kind === 'digimon'
            ? engine.digimonPatrol.getInteractAnchor(b)
            : isWanderingHumanNpc(b)
              ? engine.npcWander.getInteractAnchor(b)
              : { x: b.x, y: b.y, w: b.w, h: b.h };
        const inFacing = fx >= anchor.x && fx < anchor.x + anchor.w && fy >= anchor.y && fy < anchor.y + anchor.h;
        const isAdjacent = (
          engine.playerPos.x >= anchor.x - 1 &&
          engine.playerPos.x <= anchor.x + anchor.w &&
          engine.playerPos.y >= anchor.y - 1 &&
          engine.playerPos.y <= anchor.y + anchor.h
        );
        return inFacing || isAdjacent;
      }) ||
      (matchedKingdomLandmark
        ? {
          id: matchedKingdomLandmark.id,
          name: matchedKingdomLandmark.name,
          subType: matchedKingdomLandmark.subType,
          kind: 'building' as const,
          x: matchedKingdomLandmark.x,
          y: matchedKingdomLandmark.y,
          w: matchedKingdomLandmark.w,
          h: matchedKingdomLandmark.h,
          dialogue: matchedKingdomLandmark.dialogue,
        }
        : undefined) ||
      (matchedHarbourLandmark
        ? {
          id: matchedHarbourLandmark.id,
          name: matchedHarbourLandmark.name,
          subType: matchedHarbourLandmark.id,
          kind: 'building' as const,
          x: matchedHarbourLandmark.x,
          y: matchedHarbourLandmark.y,
          w: matchedHarbourLandmark.w,
          h: matchedHarbourLandmark.h,
          dialogue: matchedHarbourLandmark.dialogue,
        }
        : undefined) ||
      (matchedSkyLandmark
        ? {
          id: matchedSkyLandmark.id,
          name: matchedSkyLandmark.name,
          subType: matchedSkyLandmark.id,
          kind: 'building' as const,
          x: matchedSkyLandmark.x,
          y: matchedSkyLandmark.y,
          w: matchedSkyLandmark.w,
          h: matchedSkyLandmark.h,
          dialogue: matchedSkyLandmark.dialogue,
        }
        : undefined) ||
      (matchedDarkLandmark
        ? {
          id: matchedDarkLandmark.id,
          name: matchedDarkLandmark.name,
          subType: matchedDarkLandmark.id,
          kind: 'building' as const,
          x: matchedDarkLandmark.x,
          y: matchedDarkLandmark.y,
          w: matchedDarkLandmark.w,
          h: matchedDarkLandmark.h,
          dialogue: matchedDarkLandmark.lines ? matchedDarkLandmark.lines.join(' ') : matchedDarkLandmark.title,
        }
        : undefined);

    if (matchedDarkLandmark) {
      sfx.select();
      let title = matchedDarkLandmark.title;
      let text = matchedDarkLandmark.lines ? matchedDarkLandmark.lines.join(' ') : matchedDarkLandmark.title;
      let actions: Array<{ label: string; href?: string; onClick?: () => void }> = [];

      if (matchedDarkLandmark.id === 'shadow-cathedral') {
        actions.push({
          label: '🚪 Enter Shadow Cathedral (/dark-castle/cathedral)',
          href: '/dark-castle/cathedral',
        });
      } else if (matchedDarkLandmark.id === 'crimson-forge') {
        actions.push({
          label: '🚪 Enter Crimson Reactor Forge (/dark-castle/forge)',
          href: '/dark-castle/forge',
        });
      } else if (matchedDarkLandmark.id === 'blood-manor') {
        actions.push({
          label: '🚪 Enter Demon Keep & Blood Manor (/dark-castle/manor)',
          href: '/dark-castle/manor',
        });
      } else if (matchedDarkLandmark.id === 'chrono-vault') {
        actions.push({
          label: '🚪 Enter Chained Chrono Vault (/dark-castle/vault)',
          href: '/dark-castle/vault',
        });
      } else if (matchedDarkLandmark.id === 'obsidian-obelisk') {
        if (isAllSealsUnlocked()) {
          title = '🔮 Obsidian Obelisk Ring — AWAKENED';
          text = 'SOVEREIGN OF THE ABYSS: All 4 Abyssal Seals are united! The Rift is stabilized and the central monolith radiates supreme cosmic power!';
          gameStore.addStamp('battle');
          actions.push({
            label: '✨ Sovereign of the Abyss (Cosmic Aura)',
            onClick: () => {
              sfx.fly();
              engine.spawnFlyBurst(22, 29);
              engine.wake();
            },
          });
        } else {
          actions.push({
            label: '🔮 Touch Arcane Obsidian Runes',
            onClick: () => {
              sfx.confirm();
              engine.wake();
            },
          });
        }
      }

      if (engine.callbacks.onBubble) {
        engine.callbacks.onBubble(title, text, actions);
      } else {
        engine.callbacks.onDialogue(title, [text]);
      }
      engine.wake();
      return;
    }

    if (activeTarget === 'kiosk' || activeTarget === 'cafe' || activeTarget === 'bar' || customPlaced?.id === 'kiosk') {
      sfx.select();
      const kioskLines = [
        'POKÉ-CAFÉ BARISTA STAND ☕',
        'Specialty roasts & Castelia Cones crafted fresh for devs & trainers!',
        '"Today\'s blend: Dark Roasted TypeScript with notes of React & zero runtime bugs!"',
      ];
      const kioskActions = [
        {
          label: '🚪 Enter Poké-Café & Bar (/cafe)',
          href: '/cafe',
        },
        {
          label: '☕ Quick Sip Dev Roast (+100 Energy)',
          onClick: () => {
            sfx.espressoBrew();
            engine.callbacks.onRefill();
            document.dispatchEvent(new CustomEvent('town:cafe-coffee'));
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Poké-Café Barista Stand ☕',
                'You enjoyed a warm cup of Dark Roasted TypeScript! Fresh espresso aroma restored your coding focus & stamina to 100%! Step inside the Café & Bar for custom blends, Lo-Fi Vinyl Jukebox & VIP Coffee Chats! ☕✨',
                {
                  label: '🚪 Step Inside Poké-Café & Bar',
                  href: '/cafe',
                }
              );
            }
          },
        },
      ];
      if (engine.callbacks.onBubble) {
        engine.callbacks.onBubble('Poké-Café Barista Stand ☕', kioskLines.join(' '), kioskActions);
      } else {
        engine.callbacks.onDialogue('Poké-Café Barista Stand ☕', kioskLines, () => engine.callbacks.onNavigate('/cafe'));
      }
      engine.wake();
      return;
    }

    if (activeTarget === 'arena' || activeTarget === 'colosseum' || customPlaced?.id === 'arena') {
      sfx.select();
      const arenaLines = [
        'BATTLE FRONTIER & ALGORITHM COLOSSEUM ⚔️',
        'Step into the Grand Stadium where Frontier Brain Mewtwo & Tactical Coach Lucario test your AI, full-stack architecture, and competitive engineering mastery!',
      ];
      const arenaActions = [
        {
          label: '⚔️ Enter Battle Frontier Arena (/arena)',
          href: '/arena',
        },
        {
          label: '🔮 Quick Telepathy Quiz vs Mewtwo',
          onClick: () => document.dispatchEvent(new CustomEvent('town:arena-quiz')),
        },
      ];
      if (engine.callbacks.onBubble) {
        engine.callbacks.onBubble('Battle Frontier Colosseum ⚔️', arenaLines.join(' '), arenaActions);
      } else {
        engine.callbacks.onDialogue('Battle Frontier Colosseum ⚔️', arenaLines, () => engine.callbacks.onNavigate('/arena'));
      }
      engine.wake();
      return;
    }

    if (
      activeTarget === 'berry' ||
      activeTarget === 'garden' ||
      customPlaced?.id === 'garden' ||
      customPlaced?.id === 'berry'
    ) {
      sfx.select();
      const berryLines = [
        'ORGANIC BERRY ORCHARD & SAKURA GROVE 🌸',
        'Oran, Sitrus, and Cheri Berries thrive across the botanical orchard beneath the cherry blossoms.',
        'A serene sanctuary for Trainers and developers to recover stamina!',
      ];
      const berryActions = [
        {
          label: '🌸 Enter Berry Garden & Conservatory (/garden)',
          href: '/garden',
        },
        {
          label: '🍇 Pick Fresh Berries (+3 Poké Balls)',
          onClick: () => engine.harvestBerries(),
        },
      ];
      if (engine.callbacks.onBubble) {
        engine.callbacks.onBubble('Berry Garden & Sakura Grove 🌸', berryLines.join(' '), berryActions);
      } else {
        engine.callbacks.onDialogue('Berry Garden & Sakura Grove 🌸', berryLines, () =>
          engine.callbacks.onNavigate('/garden')
        );
      }
      engine.wake();
      return;
    }

    if (
      activeTarget === 'contest' ||
      activeTarget === 'podium' ||
      customPlaced?.id === 'contest'
    ) {
      sfx.select();
      const contestLines = [
        'GRAND POKÉMON CONTEST DOME & STAGE 🎪',
        'Rose-crystal showcase dome hosted by Latios & Latias! Watch AI, Full-Stack & UI/UX craft on stage, challenge Judge Scoring, and control the spotlights.',
      ];
      const contestActions = [
        {
          label: '🎪 Enter Contest Hall & Stage (/contest)',
          href: '/contest',
        },
        {
          label: '🌟 Inspect UI Craft Showcase (/dev)',
          href: '/dev',
        },
      ];
      if (engine.callbacks.onBubble) {
        engine.callbacks.onBubble('Contest Stage & Dome 🎪', contestLines.join(' '), contestActions);
      } else {
        engine.callbacks.onDialogue('Contest Stage & Dome 🎪', contestLines, () =>
          engine.callbacks.onNavigate('/contest')
        );
      }
      engine.wake();
      return;
    }

    if (
      activeTarget === 'neighbour' ||
      activeTarget === 'villa' ||
      customPlaced?.id === 'villa' ||
      customPlaced?.id === 'neighbour'
    ) {
      sfx.select();
      const neighbourLines = [
        "MAYA'S COTTAGE & POKÉMON DAY CARE.",
        'Adopt up to 3 Mystery Eggs (Riolu, Togepi, Eevee, Pichu, Dratini, Gible), board 2 Pokémon to level up passively, or collect Couple Eggs.',
        'Step inside to spar with Rival Maya, trade for Shiny Eevee "Vee", and visit the Name Rater.',
      ];
      const neighbourActions = [
        {
          label: 'Enter Pokémon Day Care (/neighbour)',
          href: '/neighbour',
        },
        {
          label: 'Say Hi to Eevee & Maya (+Heal)',
          onClick: () => {
            sfx.heal();
            gameStore.healAllParty();
            engine.callbacks.onRefill();
            window.dispatchEvent(new CustomEvent('town:neighbour-fx', { detail: { text: 'EEVEE CHEERED! PARTY HEALED!', color: '#22c55e' } }));
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                "Maya's Day Care Cottage",
                'Rival Maya and Eevee welcomed you on the porch and healed your Party! Step inside to hatch Mystery Eggs or spar with Espeon & Gardevoir!',
                {
                  label: 'Step Inside Day Care Cottage',
                  href: '/neighbour',
                }
              );
            }
          },
        },
      ];
      if (engine.callbacks.onBubble) {
        engine.callbacks.onBubble("Pokémon Day Care · Maya's Cottage", neighbourLines.join(' '), neighbourActions);
      } else {
        engine.callbacks.onDialogue("Pokémon Day Care · Maya's Cottage", neighbourLines, () => engine.callbacks.onNavigate('/neighbour'));
      }
      engine.wake();
      return;
    }

    if (customPlaced) {
      if (isWanderingHumanNpc(customPlaced)) {
        engine.npcWander.faceToward(
          customPlaced.id,
          engine.playerPos.x,
          engine.playerPos.y,
          4.5
        );
      }
      const tpl = SPAWNABLE_TEMPLATES.find(
        (t) => t.id === customPlaced.id || t.id === 'tpl_' + customPlaced.id || t.subType === customPlaced.subType || t.subType === customPlaced.id
      );
      if (customPlaced.dialogue || tpl?.defaultDialogue || customPlaced.kind === 'npc' || customPlaced.kind === 'digimon' || customPlaced.kind === 'sign' || engine.currentScene === 'kingdom' || engine.currentScene === 'harbour' || engine.currentScene === 'sky-castle') {
        sfx.select();

        let action: BubbleAction | BubbleAction[] | undefined;
        let dialogueText = customPlaced.dialogue || tpl?.defaultDialogue || `${customPlaced.name} stands at coordinates (${customPlaced.x}, ${customPlaced.y}).`;

        if (customPlaced.link) {
          action = { label: 'Open / Visit ↗', href: customPlaced.link };
        } else if (customPlaced.kind === 'digimon') {
          const entry = getDigimonById(customPlaced.subType || customPlaced.id);
          if (entry) {
            requestDigimonSprites(entry.id, () => engine.wake());
            const modalEl = typeof document !== 'undefined' ? document.getElementById('digidex-modal') : null;
            if (modalEl) {
              const anchor = engine.digimonPatrol.getInteractAnchor(customPlaced);
              engine.spawnFlyBurst(anchor.x + 1, anchor.y + 1);
              engine.wake();
              window.dispatchEvent(
                new CustomEvent('digimon:open-modal', {
                  detail: {
                    id: customPlaced.id,
                    subType: entry.id,
                    x: customPlaced.x,
                    y: customPlaced.y,
                    name: customPlaced.name,
                    customDialogue: customPlaced.dialogue,
                    mode: 'inspect',
                  },
                })
              );
              return;
            }
            dialogueText =
              customPlaced.dialogue ||
              `[${entry.stage} • ${entry.attribute} • Signature: ${entry.signatureMove}] ${entry.lore} (${entry.credit})`;
            action = {
              label: `⚡ ${entry.signatureMove.split('&')[0].trim()} Aura`,
              onClick: () => {
                sfx.fly();
                engine.spawnFlyBurst(customPlaced.x + 1, customPlaced.y + 1);
                engine.wake();
              },
            };
          }
        } else if (customPlaced.subType === 'pokeball_item') {
          action = {
            label: '🎁 Take Item (+2 Poké Balls)',
            onClick: () => {
              sfx.heal();
              engine.callbacks.onRefill();
              if (engine.callbacks.onBubble) {
                engine.callbacks.onBubble(customPlaced.name, 'You opened this Poké Ball capsule and found spare Poké Balls! ✨');
              }
            },
          };
        } else if (customPlaced.subType === 'pokestop') {
          action = {
            label: '🔄 Spin Poké-Stop Disc',
            onClick: () => {
              sfx.heal();
              engine.callbacks.onRefill();
              if (engine.callbacks.onBubble) {
                engine.callbacks.onBubble('Poké-Stop ✨', 'The Photo Disc spun rapidly! You stocked fresh Poké Balls and adventure energy! 🎒');
              }
            },
          };
        } else if (customPlaced.subType === 'groudon') {
          dialogueText = "GROUDON: 'Gwoooaaarrr-ghuuu...!' 🌋🔥 [Tech Guardian: Rock-Solid Storage & Database Partitioning] Anchoring continental bedrock and indestructible persistent data.";
          action = [
            {
              label: '⚡ Magma Roar (Precipice Blades)',
              onClick: () => engine.triggerSignatureMove('groudon', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('groudon'),
            },
          ];
        } else if (customPlaced.subType === 'kyogre') {
          dialogueText = "KYOGRE: 'Gyaaa-oooh-shuuu...!' 🌊💧 [Tech Guardian: Streaming Data Pipelines & Event-Driven Architecture] Channeling millions of continuous messages without drops.";
          action = [
            {
              label: '⚡ Ocean Surge (Origin Pulse)',
              onClick: () => engine.triggerSignatureMove('kyogre', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('kyogre'),
            },
          ];
        } else if (customPlaced.subType === 'gyarados') {
          dialogueText = "GYARADOS: 'Gwoooaaargh... Roaaar!' 🌊🐉 [Tech Guardian: High-Throughput Streaming & Resilient Network Pipelines] Surging through millions of concurrent transactions with raw velocity!";
          action = [
            {
              label: '⚡ Torrent Blast (Hydro Pump)',
              onClick: () => engine.triggerSignatureMove('gyarados', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('gyarados'),
            },
          ];
        } else if (customPlaced.subType === 'snorlax') {
          dialogueText = "SNORLAX: 'Zzz... Gwaaahhh...!' 😴💤 [Tech Guardian: Bulletproof Fault Tolerance & High-Availability Storage] Standing calmly through massive traffic spikes without ever trembling!";
          action = [
            {
              label: '⚡ Heavy Impact (Body Slam)',
              onClick: () => engine.triggerSignatureMove('snorlax', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('snorlax'),
            },
          ];
        } else if (customPlaced.subType === 'latios') {
          dialogueText = "LATIOS: 'Shwiii-shooo...!' ✈️🔷 [Tech Guardian: High-Speed Telemetry & API Edge Gateways] Steering supersonic compute traffic with ultra-low latency.";
          action = [
            {
              label: '⚡ Supersonic Jet (Luster Purge)',
              onClick: () => engine.triggerSignatureMove('latios', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('latios'),
            },
          ];
        } else if (customPlaced.subType === 'latias') {
          dialogueText = "LATIAS: 'Kyuuu-wiiin...!' 💖✨ [Tech Guardian: Responsive Frontend & Empathetic UX] Refracting inviting, silky-smooth digital interfaces across every screen.";
          action = [
            {
              label: '⚡ Mystic Light (Mist Ball)',
              onClick: () => engine.triggerSignatureMove('latias', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('latias'),
            },
          ];
        } else if (customPlaced.subType === 'darkrai') {
          dialogueText = "DARKRAI: 'Zzzz-shhhwaaaddd...!' 🌑💤 [Tech Guardian: Cyber Security, Encryption & Penetration Testing] Sealing illegal vectors and defending the perimeter from the shadow realm.";
          action = [
            {
              label: '⚡ Shadow Realm (Dark Void)',
              onClick: () => engine.triggerSignatureMove('darkrai', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('darkrai'),
            },
          ];
        } else if (customPlaced.subType === 'necrozma' || customPlaced.subType === 'necrozma_dusk_mane') {
          dialogueText = "NECROZMA: 'Ggg-rraaa-shhh-kzzzt...!' 🦁☀️ [Tech Guardian: Multi-Modal AI & Cross-Platform Convergence] Refracting infinite solar compute via coherent Sunsteel Strike.";
          action = [
            {
              label: '⚡ Solar Flare (Sunsteel Strike)',
              onClick: () => engine.triggerSignatureMove('necrozma', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('necrozma'),
            },
          ];
        } else if (customPlaced.subType === 'lunala') {
          dialogueText = "LUNALA: 'Mahaaalo-laaa...!' 🌙✨ [Tech Guardian: Dark Mode Aesthetics & Night-Shift Reliability] Sustaining 24/7 operational uptime beneath calming cosmic light.";
          action = [
            {
              label: '⚡ Moonbeam (Moongeist Beam)',
              onClick: () => engine.triggerSignatureMove('lunala', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('lunala'),
            },
          ];
        } else if (customPlaced.subType === 'solgaleo') {
          dialogueText = "SOLGALEO: 'Laaa-lionnn-shooo...!' ☀️🦁 [Tech Guardian: High-Performance GPU Computing & Radiant Power Delivery] Supplying blistering GPU throughput and inference acceleration.";
          action = [
            {
              label: '⚡ Solar Burst (Sunsteel Corona)',
              onClick: () => engine.triggerSignatureMove('solgaleo', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('solgaleo'),
            },
          ];
        } else if (customPlaced.subType === 'samurott') {
          dialogueText = "SAMUROTT: 'Rrrwooon-kllliiinggg...!' ⚔️🌊 [Tech Guardian: Precision Systems & Clean Code Mastery] Drawing twin seamitars for clean refactoring, bug dissection, and razor-sharp execution.";
          action = [
            {
              label: '⚔️ Seamitar Slash (Razor Shell)',
              onClick: () => engine.triggerSignatureMove('samurott', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('samurott'),
            },
          ];
        } else if (customPlaced.subType === 'empoleon') {
          dialogueText = "EMPOLEON: 'Gwooon-piiinggg...!' 🐧👑 [Tech Guardian: Enterprise Architecture, Marine-Grade Infrastructure & Security Hardening] Leading large-scale systems orchestration with steel-edged precision!";
          action = [
            {
              label: '🌊 Emperor Cannon (Hydro Cannon)',
              onClick: () => engine.triggerSignatureMove('empoleon', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('empoleon'),
            },
          ];
        } else if (customPlaced.subType === 'regigigas') {
          dialogueText = "REGIGIGAS: 'Zuuugii-giiigaaas...!' 🗿⚡ [Tech Guardian: Legacy Core Systems, Monolith Migration & High-Capacity Compute] Moving tectonic infrastructure with colossal endurance!";
          action = [
            {
              label: '🗿 Colossal Strike (Crush Grip)',
              onClick: () => engine.triggerSignatureMove('regigigas', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('regigigas'),
            },
          ];
        } else if (customPlaced.subType === 'koraidon') {
          dialogueText = "KORAIDON: 'Gyaaaas-krrrooo...!' 🦖🔥 [Tech Guardian: Low-Latency Kernel Engines, Concurrent Runtime & Blazing Execution Speed] Outrunning every computational bottleneck!";
          action = [
            {
              label: '⚡ Primal Rush (Collision Course)',
              onClick: () => engine.triggerSignatureMove('koraidon', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('koraidon'),
            },
          ];
        } else if (customPlaced.subType === 'eternatus') {
          dialogueText = "ETERNATUS: 'Krrr-shhhwaaazzz...!' ☄️⚡ [Tech Guardian: High-Density GPU Clusters, Distributed Compute & Infinite Power Scaling] Channeling endless Dynamax energy into the AI cluster!";
          action = [
            {
              label: '☄️ Dynamax Beam (Dynamax Cannon)',
              onClick: () => engine.triggerSignatureMove('eternatus', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('eternatus'),
            },
          ];
        } else if (customPlaced.subType === 'rayquaza') {
          dialogueText = "RAYQUAZA: 'Krrr-shhhwaaahh...!' 🐉 [Tech Guardian: DevOps, CI/CD Cloud Pipelines & High-Availability] Riding the stratosphere to hold 99.99% cloud uptime!";
          action = [
            {
              label: '⚡ Sky Tempest (Delta Stream)',
              onClick: () => engine.triggerSignatureMove('rayquaza', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('rayquaza'),
            },
          ];
        } else if (customPlaced.subType === 'charizard') {
          dialogueText = "CHARIZARD: 'GRAAAWWWRRR...!' 🔥 Charizard’s tail flame fires up adventure in Zulfan's Town! [Tech Guardian: Full-Stack Web Engineering & Scalable Cloud Apps] Fast, resilient solutions that burn away every bug!";
          action = [
            {
              label: '⚡ Fire Blast (Flamethrower)',
              onClick: () => engine.triggerSignatureMove('charizard', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('charizard'),
            },
          ];
        } else if (customPlaced.subType === 'tyranitar' || customPlaced.subType === 'blastoise') {
          dialogueText = "TYRANITAR: 'Gwoooaaargh!' 🪨 Tyranitar’s rock-steel armor is unyielding. [Tech Guardian: Bulletproof Security, Resilient Database & Infrastructure] Built to withstand massive traffic spikes and cyber attacks!";
          action = [
            {
              label: '⚡ Sandstorm Surge (Sandstorm)',
              onClick: () => engine.triggerSignatureMove('tyranitar', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('tyranitar'),
            },
          ];
        } else if (customPlaced.subType === 'garchomp') {
          dialogueText = "GARCHOMP: 'Gyaaa-shhh...!' 🦈 Garchomp’s razor fins slice the air. [Tech Guardian: High-Speed Algorithms, Optimization & Clean Code] Executing complex logic at supersonic jet speed!";
          action = [
            {
              label: '⚡ Dragon Slash (Dragon Claw)',
              onClick: () => engine.triggerSignatureMove('garchomp', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('garchomp'),
            },
          ];
        } else if (customPlaced.subType === 'urshifu' || customPlaced.subType === 'urshifu_gmax') {
          dialogueText = "URSHIFU: 'Hssshaaarrr-kwooo...!' 🌊 Surging Rapid Strike torrents roar around it. [Tech Guardian: Agile Execution, Rapid Prototyping & Flow State UI/UX] Delivering fast, resilient, precision solutions.";
          action = [
            {
              label: '⚡ Rapid Flurry (G-Max Rapid Flow)',
              onClick: () => engine.triggerSignatureMove('urshifu', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('urshifu'),
            },
          ];
        } else if (customPlaced.subType === 'lucario') {
          dialogueText = "LUCARIO: 'Zulfan’s Aura resonates strongly here!' 🌀 [Tech Guardian: Intuitive UI/UX Design & Human-Centric Frontend] Sensing user needs empathetically to craft memorable interactions.";
          action = [
            {
              label: '⚡ Aura Blast (Aura Sphere)',
              onClick: () => engine.triggerSignatureMove('lucario', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('lucario'),
            },
          ];
        } else if (customPlaced.subType === 'mewtwo') {
          dialogueText = "MEWTWO: 'I was not created to lose. This human mind... intriguing.' 🔮 [Tech Guardian: AI Agents, LLM Orchestration & Deep Learning] Mastering multi-agent reasoning and intelligent automation.";
          action = [
            {
              label: '⚡ Psychic Wave (Psystrike)',
              onClick: () => engine.triggerSignatureMove('mewtwo', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('mewtwo'),
            },
          ];
        } else if (customPlaced.subType === 'arceus') {
          dialogueText = "ARCEUS: 'Dooo-oooonnn...!' ✨ [Tech Guardian: Enterprise System Architecture & End-to-End Product Vision] Designing complete software ecosystems from blueprint to global production.";
          action = [
            {
              label: '⚡ Cosmic Light (Judgment)',
              onClick: () => engine.triggerSignatureMove('arceus', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('arceus'),
            },
          ];
        } else if (customPlaced.subType === 'dialga') {
          dialogueText = "DIALGA: 'Gugyugubah...!' ⏳🔷 [Tech Guardian: Time-Critical Backend & Microservices] Guarding real-time latency and clock-tight data synchronization.";
          action = [
            {
              label: '⚡ Time Pulse (Roar of Time)',
              onClick: () => engine.triggerSignatureMove('dialga', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('dialga'),
            },
          ];
        } else if (customPlaced.subType === 'palkia') {
          dialogueText = "PALKIA: 'Gyaaa-ooohhn...!' 🌌💧 [Tech Guardian: Spatial Computing & Distributed Cloud Infrastructure] Bridging every cloud node seamlessly across dimensions.";
          action = [
            {
              label: '⚡ Rift Slash (Spacial Rend)',
              onClick: () => engine.triggerSignatureMove('palkia', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('palkia'),
            },
          ];
        } else if (customPlaced.subType === 'reshiram') {
          dialogueText = "RESHIRAM: 'Vaaa-zhooom...!' 🤍🔥 [Tech Guardian: Code Integrity, Rigorous Testing & Clean Architecture] Ensuring every line of code stays clean and vulnerability-free.";
          action = [
            {
              label: '⚡ Blaze Flare (Fusion Flare)',
              onClick: () => engine.triggerSignatureMove('reshiram', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('reshiram'),
            },
          ];
        } else if (customPlaced.subType === 'zekrom') {
          dialogueText = "ZEKROM: 'Bzzzz-Vrrrooom...!' 🖤⚡ [Tech Guardian: Scalable Cloud Architecture & High-Voltage Compute] Delivering massive parallel compute with zero stalls.";
          action = [
            {
              label: '⚡ Thunder Surge (Fusion Bolt)',
              onClick: () => engine.triggerSignatureMove('zekrom', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('zekrom'),
            },
          ];
        } else if (customPlaced.subType === 'giratina') {
          dialogueText = "GIRATINA: 'Gyaaa-shhhooo...!' 👻🌌 [Tech Guardian: Fault Tolerance, Chaos Engineering & Resilient Rollback] Stress-testing reliability from unexpected dimensional rifts.";
          action = [
            {
              label: '⚡ Shadow Strike (Shadow Force)',
              onClick: () => engine.triggerSignatureMove('giratina', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('giratina'),
            },
          ];
        } else if (customPlaced.subType === 'pikachu') {
          dialogueText = "PIKACHU: 'Pika-Pikaaa-Chuuu!' ⚡ [Tech Guardian: Community Engagement & Interactive Web Experiences] Faithful mascot sparking joy across Zulfan's Town!";
          action = [
            {
              label: '⚡ Lightning Bolt (Thunderbolt)',
              onClick: () => engine.triggerSignatureMove('pikachu', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('pikachu'),
            },
          ];
        } else if (customPlaced.subType === 'lugia') {
          dialogueText = "LUGIA: 'Gyaaa-oooor-shuuu...!' 🌊🌪️ [Tech Guardian: Full-Stack Calm in Storms, High-Traffic Sea Scale & Atmospheric Airflow] Lugia’s silver wings calm traffic storms and preserve smooth system throughput under peak load.";
          action = [
            {
              label: '⚡ Gale Blast (Aeroblast)',
              onClick: () => engine.triggerSignatureMove('lugia', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('lugia'),
            },
          ];
        } else if (customPlaced.subType === 'archaludon') {
          dialogueText = "ARCHALUDON: 'Zzzzt-CLANGGG...!' ⚡🌉 [Tech Guardian: Structural Steel Architecture & High-Voltage Data Pipelines] Charging steel railguns to fire blazing Electro Shots across the network.";
          action = [
            {
              label: '⚡ Railgun Beam (Electro Shot)',
              onClick: () => engine.triggerSignatureMove('archaludon', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('archaludon'),
            },
          ];
        } else if (customPlaced.subType === 'gougingfire') {
          dialogueText = "GOUGING FIRE: 'Grrraa-OOOORRR!' 🔥🌋 [Tech Guardian: Hardened Firewall Bastion & Volcanic Compute Cores] Its ancient Burning Bulwark shield incinerates threats to protect system integrity.";
          action = [
            {
              label: '🔥 Pyro Bastion (Burning Bulwark)',
              onClick: () => engine.triggerSignatureMove('gougingfire', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('gougingfire'),
            },
          ];
        } else if (customPlaced.subType === 'greattusk') {
          dialogueText = "GREAT TUSK: 'Brrrooo-THUDDD!' 🐘🪨 [Tech Guardian: Heavy Data Ingestion & Unstoppable Throughput] Charging straight through heavy technical bottlenecks with seismic Headlong Rush!";
          action = [
            {
              label: '🐘 Primal Charge (Headlong Rush)',
              onClick: () => engine.triggerSignatureMove('greattusk', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('greattusk'),
            },
          ];
        } else if (customPlaced.subType === 'kyurem') {
          dialogueText = "KYUREM: 'Krrrr-SHHHOOO...!' ❄️💎 [Tech Guardian: Sub-Zero Latency Optimization & Immutable State Snapshots] Instantaneously freezing bottlenecks in crystals of Glaciate ice.";
          action = [
            {
              label: '❄️ Zero-K Freeze (Glaciate)',
              onClick: () => engine.triggerSignatureMove('kyurem', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('kyurem'),
            },
          ];
        } else if (customPlaced.subType === 'salamence') {
          dialogueText = "SALAMENCE: 'Gyaaa-RAAAHHH!' 🐲☄️ [Tech Guardian: Cloud Flight Orchestration & High-Altitude Scalability] Its scarlet wings slice across town skies while raining Draco Meteor energy!";
          action = [
            {
              label: '☄️ Meteor Shower (Draco Meteor)',
              onClick: () => engine.triggerSignatureMove('salamence', customPlaced.x, customPlaced.y),
            },
            {
              label: '🤝 Ask to Follow',
              onClick: () => engine.setActiveFollower('salamence'),
            },
          ];
        } else if (customPlaced.subType === 'royal_castle') {
          dialogueText =
            customPlaced.dialogue ||
            tpl?.defaultDialogue ||
            'Grand Royal Castle of Avalon 👑 — Sovereign Keep & Throne Hall overlooking the entire citadel.';
          action = [
            {
              label: '👑 Enter Grand Throne Hall →',
              href: '/kingdom/castle',
            },
            {
              label: '⚔️ Visit Excalibur Shrine',
              onClick: () => engine.walkToObject('excalibur_shrine'),
            },
            {
              label: '🌀 Return to Digi-Sanctuary (20, 40)',
              href: '/digimon?from=kingdom',
            },
          ];
        } else if (customPlaced.subType === 'blacksmith_forge') {
          dialogueText =
            customPlaced.dialogue ||
            tpl?.defaultDialogue ||
            'Royal Blacksmith & Armory ⚒️ — Glowing furnace where Valyrian-grade blades & shields are forged.';
          action = [
            {
              label: '⚒️ Enter Dragonflame Blacksmith →',
              href: '/kingdom/blacksmith',
            },
            {
              label: '🔨 Spark the Royal Anvil',
              onClick: () => {
                sfx.confirm();
                engine.spawnFlyBurst(customPlaced.x + 2, customPlaced.y + 2);
                engine.callbacks.onBubble?.(
                  customPlaced.name,
                  'CLANG! Hot sparks fly off the master anvil as a newly tempered knightsword shines bright!'
                );
              },
            },
          ];
        } else if (customPlaced.subType === 'medieval_tavern') {
          dialogueText =
            customPlaced.dialogue ||
            tpl?.defaultDialogue ||
            'The Golden Griffin Inn & Tavern 🍺 — Warm hearthfire, hearty feast, and travellers’ tales.';
          action = [
            {
              label: '🍺 Enter Golden Griffin Tavern →',
              href: '/kingdom/tavern',
            },
            {
              label: '🍖 Rest & Feast (+100 Energy)',
              onClick: () => {
                sfx.heal();
                engine.callbacks.onRefill();
                engine.callbacks.onBubble?.(
                  customPlaced.name,
                  'A warm bowl of royal stew and spiced cider restored your stamina to 100%!'
                );
              },
            },
          ];
        } else if (customPlaced.subType === 'mage_tower') {
          dialogueText =
            customPlaced.dialogue ||
            tpl?.defaultDialogue ||
            'Arcane Mage Observatory 🔮 — Astral crystal spire channeling dimensional ley-lines across worlds.';
          action = [
            {
              label: '🔮 Enter Astral Mage Sanctum →',
              href: '/kingdom/mage-tower',
            },
            {
              label: '✨ Cast Astral Resonance',
              onClick: () => {
                sfx.fly();
                engine.spawnFlyBurst(customPlaced.x + 2, customPlaced.y + 1);
                engine.callbacks.onBubble?.(
                  customPlaced.name,
                  'Runes orbit the crystal spire, harmonizing the bridge between Kingdom Citadel and Digi-Sanctuary!'
                );
              },
            },
          ];
        } else if (customPlaced.subType === 'knights_barracks') {
          dialogueText =
            customPlaced.dialogue ||
            tpl?.defaultDialogue ||
            'Garrison & Knights’ Barracks 🛡️ — Training hall of the Royal Vanguard and Gate Wardens.';
          action = [
            {
              label: "🛡️ Enter Knights' Barracks →",
              href: '/kingdom/barracks',
            },
            {
              label: '🐎 Inspect Jousting Arena',
              onClick: () => engine.walkToObject('jousting_arena'),
            },
          ];
        } else if (customPlaced.subType === 'jousting_arena') {
          dialogueText =
            customPlaced.dialogue ||
            tpl?.defaultDialogue ||
            'Royal Tournament & Jousting Arena 🐎 — Stone colosseum pavilion surrounding the golden sand knights’ lists.';
          action = [
            {
              label: '🐎 Enter Stone Jousting Arena →',
              href: '/kingdom/jousting',
            },
            {
              label: '🎺 Sound Tournament Fanfare',
              onClick: () => {
                sfx.select();
                engine.spawnFlyBurst(customPlaced.x + 3, customPlaced.y + 2);
              },
            },
          ];
        } else if (customPlaced.subType === 'royal_chapel') {
          dialogueText =
            customPlaced.dialogue ||
            tpl?.defaultDialogue ||
            'Royal Cathedral & Sanctuary Bell ⛪ — Peaceful stained-glass nave offering grace and renewal.';
          action = [
            {
              label: '⛪ Enter Saint Avalon Abbey →',
              href: '/kingdom/chapel',
            },
            {
              label: '💚 Receive Royal Blessing (+100 Energy)',
              onClick: () => {
                sfx.heal();
                engine.callbacks.onRefill();
                engine.callbacks.onBubble?.(
                  customPlaced.name,
                  'The cathedral bell chimes gently—your HP and Focus have been fully restored!'
                );
              },
            },
          ];
        } else if (customPlaced.subType === 'excalibur_shrine') {
          const collected = countRoyalCrests();
          dialogueText =
            collected >= 7
              ? 'Excalibur Shrine ⚔️✨: All 7/7 Royal Crests glow in golden unison! The sovereign blade yields to the Knight of Avalon!'
              : customPlaced.dialogue ||
                tpl?.defaultDialogue ||
                `Sword in the Stone — Excalibur Shrine ⚔️✨ (${collected}/7 Royal Crests): Only one bearing all 7 Crests may awaken the sovereign blade!`;
          action = {
            label:
              collected >= 7
                ? '⚔️ Draw Excalibur from the Stone (7/7 Ready!)'
                : `✨ Draw the Light of Excalibur (${collected}/7 Crests)`,
            onClick: () => {
              const latestCount = countRoyalCrests();
              sfx.heal();
              engine.callbacks.onRefill();
              engine.spawnFlyBurst(customPlaced.x + 1, customPlaced.y + 1);
              if (latestCount >= 7) {
                awakenExcalibur();
                sfx.confirm();
                engine.spawnFlyBurst(customPlaced.x - 1, customPlaced.y + 1);
                engine.spawnFlyBurst(customPlaced.x + 3, customPlaced.y + 1);
                engine.spawnFlyBurst(customPlaced.x + 1, customPlaced.y - 1);
                engine.wake();
                engine.callbacks.onBubble?.(
                  '⚔️ EXCALIBUR AWAKENED — KNIGHT OF AVALON!',
                  'All 7 Royal Crests resonate in golden harmony! You draw Excalibur from the ancient stone plinth — earning the sovereign title Knight of Avalon and blessing the entire Royal Citadel!',
                  [
                    {
                      label: '👑 Visit Royal Throne Hall',
                      href: '/kingdom/castle',
                    },
                    {
                      label: '📜 View Knighthood Certificate',
                      onClick: () => {
                        const target = document.getElementById('kingdom-excalibur-finale');
                        target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      },
                    },
                  ]
                );
              } else {
                engine.wake();
                engine.callbacks.onBubble?.(
                  'Excalibur Shrine ⚔️✨',
                  `A pillar of golden light erupts from the stone plinth and restores your energy, yet ${7 - latestCount} Royal Crest seal(s) still bind the blade (${latestCount}/7 collected).`,
                  [
                    {
                      label: '📜 Check Royal Crest Registry',
                      onClick: () => {
                        const target = document.getElementById('kingdom-excalibur-finale');
                        target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      },
                    },
                  ]
                );
              }
            },
          };
        } else if (customPlaced.subType === 'harbour_cottage') {
          action = [
            {
              label: '🚪 Enter Harbourmaster Tudor Inn',
              href: '/harbour/inn',
            },
            {
              label: '☕ Rest & Sea-Breeze Tea (+100 Energy)',
              onClick: () => {
                sfx.heal();
                engine.callbacks.onRefill();
                engine.callbacks.onBubble?.(
                  customPlaced.name,
                  'A steaming pot of spiced harbour tea and fresh bread restored your stamina to 100%!'
                );
              },
            },
          ];
        } else if (customPlaced.subType === 'harbour_lighthouse') {
          action = [
            {
              label: '🚪 Enter Old Port Lighthouse',
              href: '/harbour/lighthouse',
            },
            {
              label: '💡 Sweep Beacon Light',
              onClick: () => {
                sfx.fly();
                engine.spawnFlyBurst(11, 5);
                engine.callbacks.onBubble?.(
                  customPlaced.name,
                  'The great glass lantern rotates, casting a warm golden beam across the Azure Harbour!'
                );
              },
            },
          ];
        } else if (customPlaced.subType === 'harbour_warehouse') {
          action = {
            label: '🚪 Enter Customs & Cargo Warehouse',
            href: '/harbour/warehouse',
          };
        } else if (customPlaced.subType === 'harbour_market') {
          action = {
            label: '🚪 Enter Dockside Market Pavilion',
            href: '/harbour/market',
          };
        } else if (customPlaced.subType === 'harbour_galleon') {
          const sealCount = countMaritimeSeals();
          dialogueText =
            sealCount >= 5
              ? 'THE SOVEREIGN BRIGANTINE ⚓✨ (5/5 Maritime Seals Ready!): The twin sails billow in azure gold — sound the Grand Admiral’s Armada Salute!'
              : customPlaced.dialogue ||
                tpl?.defaultDialogue ||
                `THE SOVEREIGN BRIGANTINE (${sealCount}/5 Maritime Seals): Gather all 5 Royal Maritime Seals across Avalon Bay to awaken the Grand Fleet!`;
          action = [
            {
              label: '🚪 Board The Sovereign Brigantine',
              href: '/harbour/galleon',
            },
            {
              label:
                sealCount >= 5
                  ? '⚓ Awaken Sovereign Armada (5/5 Ready!)'
                  : `🔔 Ring Ship Brass Bell (${sealCount}/5 Seals)`,
              onClick: () => {
                const latestSeals = countMaritimeSeals();
                sfx.confirm();
                engine.spawnFlyBurst(30, 35);
                if (latestSeals >= 5) {
                  awakenVoyage();
                  engine.callbacks.onRefill();
                  engine.spawnFlyBurst(26, 28);
                  engine.spawnFlyBurst(34, 39);
                  engine.wake();
                  engine.callbacks.onBubble?.(
                    '⚓ GRAND ADMIRAL OF AVALON — SOVEREIGN VOYAGE!',
                    'All 5 Royal Maritime Seals gleam across the deck! Twin broadside cannons thunder a golden salute as you earn the title Grand Admiral of Avalon!',
                    [
                      {
                        label: '🏴‍☠️ Enter Admiral’s Great Cabin',
                        href: '/harbour/galleon',
                      },
                      {
                        label: '📜 View Admiralty Certificate',
                        onClick: () => {
                          const target = document.getElementById('harbour-voyage-finale');
                          target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        },
                      },
                    ]
                  );
                } else {
                  engine.wake();
                  engine.callbacks.onBubble?.(
                    'The Sovereign Brigantine ⚓',
                    `The quarterdeck brass bell rings clear across Avalon Bay! Collect ${5 - latestSeals} more Maritime Seal(s) (${latestSeals}/5) to unlock the Grand Admiral’s Sovereign Armada Salute.`,
                    [
                      {
                        label: '📜 Check Maritime Seals Progress',
                        onClick: () => {
                          const target = document.getElementById('harbour-voyage-finale');
                          target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        },
                      },
                    ]
                  );
                }
              },
            },
            {
              label: '🏰 Return to Royal Kingdom (22, 59)',
              href: '/kingdom?from=harbour',
            },
          ];
        } else if (customPlaced.subType === 'sky_tavern') {
          action = {
            label: '🏠 Enter Cloudhaven Timber Inn',
            href: '/sky-castle/inn',
          };
        } else if (customPlaced.subType === 'sky_observatory') {
          action = {
            label: '🔭 Enter Golden Astral Observatory',
            href: '/sky-castle/observatory',
          };
        } else if (customPlaced.subType === 'sky_chapel') {
          action = {
            label: '⛪ Enter Radiant Sky Chapel',
            href: '/sky-castle/chapel',
          };
        } else if (customPlaced.subType === 'sky_windmills') {
          action = {
            label: '🌬️ Enter Upper Cloud Windmill',
            href: '/sky-castle/windmill',
          };
        } else if (customPlaced.subType === 'sky_workshop') {
          action = {
            label: '⚙️ Enter Lower Sky-Dock Workshop',
            href: '/sky-castle/workshop',
          };
        } else if (customPlaced.subType === 'sky_crystal_plaza') {
          const collectedPlumes = countSkyPlumes();
          action = {
            label:
              collectedPlumes >= 6
                ? '💎 Awaken Azure Sky Crystal (6/6 Plumes!)'
                : `💎 Touch the Sky Crystal (${collectedPlumes}/6 Plumes · +100 Energy)`,
            onClick: () => {
              sfx.heal();
              engine.callbacks.onRefill();
              engine.spawnFlyBurst(22, 29);
              if (collectedPlumes >= 6) {
                awakenSkyCrystal();
                engine.callbacks.onBubble?.(
                  '💎 Azure Sky Crystal — AWAKENED!',
                  'All 6 Celestial Plumes resonate above the White Marble Plaza! The Azure Sky Crystal erupts with sovereign starlight!'
                );
              } else {
                engine.callbacks.onBubble?.(
                  customPlaced.name,
                  `Pure sky mana restores your stamina to full! Collect all 6 Celestial Plumes (${collectedPlumes}/6) across Sky Castle interiors to awaken the Azure Crystal.`
                );
              }
              engine.wake();
            },
          };
        } else if (customPlaced.subType === 'sky_citadel') {
          action = {
            label: '👑 Enter White Marble Sky Citadel',
            href: '/sky-castle/citadel',
          };
        } else if (customPlaced.subType === 'natural_spring') {
          action = {
            label: '♨️ Soak & Restore Stamina (+20s Speed)',
            onClick: () => {
              sfx.heal();
              engine.callbacks.onRefill();
              engine.activateCoffeeBoost(20);
              engine.spawnFlyBurst(customPlaced.x + 1, customPlaced.y + 1);
              engine.callbacks.onBubble?.(
                '♨️ Natural Hot Spring',
                'Warm alpine spring water restores your stamina to full and grants a 20-second sprint boost!'
              );
              engine.wake();
            },
          };
        } else if (customPlaced.subType === 'tree_berry') {
          action = {
            label: '🍒 Pick Fresh Berries',
            onClick: () => {
              const berries = [
                { name: 'Oran Berry', effect: 'Sweet & crisp flavor that restores energy!' },
                { name: 'Sitrus Berry', effect: 'Bright citrus aroma that quickens your step (+10s Speed)!' },
                { name: 'Pecha Berry', effect: 'Soft & fragrant, soothing the journey!' },
                { name: 'Lum Berry', effect: 'A gleaming rare Berry that refreshes mind and stamina!' },
              ];
              const picked = berries[Math.floor(Math.random() * berries.length)];
              sfx.confirm();
              engine.callbacks.onRefill();
              if (picked.name === 'Sitrus Berry') {
                engine.activateCoffeeBoost(10);
              }
              engine.spawnFlyBurst(customPlaced.x + 1, customPlaced.y + 1);
              engine.callbacks.onBubble?.(
                `🍒 Harvested: ${picked.name}!`,
                `You picked a fresh ${picked.name} from ${customPlaced.name}. ${picked.effect}`
              );
              engine.wake();
            },
          };
        } else if (
          customPlaced.subType === 'crystal_cluster' ||
          customPlaced.subType === 'mushroom_patch' ||
          customPlaced.subType === 'tree_golden'
        ) {
          action = {
            label:
              customPlaced.subType === 'tree_golden'
                ? '✨ Touch Celestia Golden Leaves'
                : customPlaced.subType === 'crystal_cluster'
                  ? '💎 Attune Crystal Cluster'
                  : '🍄 Touch Bioluminescent Glowshrooms',
            onClick: () => {
              sfx.heal();
              engine.spawnFlyBurst(
                customPlaced.x + Math.floor(customPlaced.w / 2),
                customPlaced.y + Math.floor(customPlaced.h / 2)
              );
              engine.callbacks.onBubble?.(
                customPlaced.name,
                customPlaced.subType === 'tree_golden'
                  ? 'Golden light motes drift gently down from the Celestia canopy — making the night air feel warmer!'
                  : customPlaced.subType === 'crystal_cluster'
                    ? 'The crystal cluster chimes clearly and emits a soothing cyan shimmer!'
                    : 'Bioluminescent spores drift through the air, lighting up the dusk & night!'
              );
              engine.wake();
            },
          };
        }

        if (Array.isArray(action) && customPlaced.subType) {
          const rideId =
            customPlaced.subType === 'blastoise'
              ? 'tyranitar'
              : customPlaced.subType.replace('_gmax', '').replace('_dusk_mane', '');
          action.push({
            label: '🏇 Ride (Poké Ride)',
            onClick: () => {
              engine.setActiveFollower(rideId, false);
              engine.setPokeRide(true);
            },
          });
        }

        let bubbleTitle = customPlaced.name;
        const catchSpec = resolveOverworldEncounterSpec(
          customPlaced.subType === 'blastoise'
            ? 'tyranitar'
            : customPlaced.subType || customPlaced.id
        );
        if (catchSpec && customPlaced.kind === 'npc') {
          const catchAction = buildOverworldCatchAction(
            engine,
            catchSpec.speciesId,
            customPlaced.x,
            customPlaced.y
          );
          if (catchAction) {
            if (Array.isArray(action)) {
              action.unshift(catchAction);
            } else if (action) {
              action = [catchAction, action];
            } else {
              action = [catchAction];
            }
          }
          bubbleTitle = `${catchSpec.name} (${catchSpec.title}) ${catchSpec.icon}`;
        }

        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(bubbleTitle, dialogueText, action);
        } else {
          const firstAct = Array.isArray(action) ? action[0] : action;
          engine.callbacks.onDialogue(
            bubbleTitle,
            [dialogueText],
            firstAct?.href ? () => engine.callbacks.onNavigate(firstAct!.href!) : firstAct?.onClick
          );
        }
        engine.wake();
        return;
      }
    }

    // 3. Check Prop (Statue / Fountain / East & West POIs)
    const contestCfg = townConfig.getBuilding('contest');
    const prop = engine.map.props.find((p) => {
      let px = p.x;
      let py = p.y;
      if (p.id === 'contest' && contestCfg && !contestCfg.hidden) {
        px = contestCfg.x + 3;
        py = contestCfg.y + 2;
      }
      return (
        Math.hypot(px - fx, py - fy) <= 2.8 ||
        (Math.abs(px - engine.playerPos.x) <= 2 && Math.abs(py - engine.playerPos.y) <= 2)
      );
    });
    if (prop) {
      sfx.select();
      if (prop.id === 'lookout') {
        const next = engine.townAtmosphere === 'day' ? 'Sunset' : engine.townAtmosphere === 'sunset' ? 'Night' : 'Day';
        const action = {
          label: `🌅 Switch Atmosphere to ${next}`,
          onClick: () => {
            const current = engine.cycleAtmosphere();
            const upcoming = current === 'day' ? 'Sunset' : current === 'sunset' ? 'Night' : 'Day';
            if (engine.callbacks.onBubble) {
              engine.callbacks.onBubble(
                'Poseidon Trident Aqueduct & Cascade 🔱',
                `Fountain geysers gleam beneath the ${current.toUpperCase()} sky overlooking the ocean cliffs!`,
                {
                  label: `🌅 Switch Atmosphere to ${upcoming}`,
                  onClick: () => engine.cycleAtmosphere(),
                }
              );
            }
          },
        };
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble('Poseidon Trident Aqueduct & Cascade 🔱', prop.lines.join(' '), action);
        } else {
          engine.callbacks.onDialogue('Poseidon Trident Aqueduct & Cascade', prop.lines);
        }
        engine.wake();
        return;
      }
      if (prop.id === 'berry') {
        const actions = [
          {
            label: '🌸 Enter Berry Garden & Conservatory (/garden)',
            href: '/garden',
          },
          {
            label: '🍇 Pick Berries (+3 Poké Balls)',
            onClick: () => engine.harvestBerries(),
          },
        ];
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble('Berry Garden & Sakura Grove 🌸', prop.lines.join(' '), actions);
        } else {
          engine.callbacks.onDialogue('Berry Garden', prop.lines, () => engine.callbacks.onNavigate('/garden'));
        }
        engine.wake();
        return;
      }
      if (prop.id === 'contest') {
        if (contestCfg && contestCfg.hidden) {
          return;
        }
        const actions = [
          {
            label: '🎪 Enter Contest Hall & Stage (/contest)',
            href: '/contest',
          },
          {
            label: '🌟 View Frontend Architecture (/dev)',
            onClick: () => engine.callbacks.onNavigate('/dev'),
          },
        ];
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble('Contest Stage Podium 🎪', prop.lines.join(' '), actions);
        } else {
          engine.callbacks.onDialogue('Contest Stage', prop.lines, () => engine.callbacks.onNavigate('/contest'));
        }
        engine.wake();
        return;
      }
      if (prop.id === 'arena') {
        const actions = [
          {
            label: '⚔️ Enter Battle Frontier Arena (/arena)',
            href: '/arena',
          },
          {
            label: '🔮 Quick Telepathy Quiz vs Mewtwo',
            onClick: () => document.dispatchEvent(new CustomEvent('town:arena-quiz')),
          },
        ];
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble('Pokémon Battle Arena ⚔️', prop.lines.join(' '), actions);
        } else {
          engine.callbacks.onDialogue('Battle Arena', prop.lines, () => engine.callbacks.onNavigate('/arena'));
        }
        engine.wake();
        return;
      }
      if (prop.id === 'hobby') {
        const action = {
          label: '☕ Check Arcade Showcase',
          onClick: () => engine.callbacks.onNavigate('/arcade'),
        };
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble("Off-Duty Pergola & Boardwalk 🚴", prop.lines.join(' '), action);
        } else {
          engine.callbacks.onDialogue('Off-Duty Pergola', prop.lines);
        }
        engine.wake();
        return;
      }
      if (prop.id === 'fountain' || prop.type === 'fountain') {
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(prop.name, prop.lines.join(' '), {
            label: '📖 Trainer Guestbook Board',
            onClick: () => window.dispatchEvent(new CustomEvent('town:open-guestbook')),
          });
        } else {
          engine.callbacks.onDialogue(prop.name, prop.lines);
        }
        engine.wake();
        return;
      }
      if (engine.callbacks.onBubble) {
        engine.callbacks.onBubble(prop.name, prop.lines.join(' '));
      } else {
        engine.callbacks.onDialogue(prop.name, prop.lines);
      }
      engine.wake();
      return;
    }

    // 4. Check Shop (Depop stall) using active townConfig bounds if moved/hidden
    const shopBase = engine.map.buildings.find((b) => b.id === 'shop');
    const shopCfg = townConfig.getBuilding('shop');
    const shopBounds = shopCfg?.hidden ? null : (shopCfg || shopBase);
    const shop = shopBounds && fx >= shopBounds.x && fx < shopBounds.x + shopBounds.w && fy >= shopBounds.y && fy < shopBounds.y + shopBounds.h;
    if (shop) {
      sfx.select();
      if (engine.callbacks.onBubble) {
        engine.callbacks.onBubble('Depop & Store', "Visit Muhammad Zulfan's verified classic web portfolio and showcases.", {
          label: 'Visit Portfolio',
          href: 'https://zulfan15.github.io/MZulfan',
        });
      } else {
        engine.callbacks.onDialogue('Depop & Store', ["Visit Muhammad Zulfan's verified classic web portfolio and showcases."], () => {
          window.open('https://zulfan15.github.io/MZulfan', '_blank');
        });
      }
      engine.wake();
      return;
    }

    // 5. Check Offshore Floating Boats at (7, 5) & (3, 14) when Surfing / Flying nearby!
    if (engine.currentScene === 'town') {
      const boat = findOffshoreBoatAtTile(fx, fy);
      if (boat) {
        sfx.select();
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(boat.name, boat.lore);
        } else {
          engine.callbacks.onDialogue(boat.name, [boat.lore]);
        }
        engine.wake();
        return;
      }
    }
  }
