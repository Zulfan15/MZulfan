import type { TownEngine } from '../TownEngine';
import { DIGI_GATE_PORTAL, TOWN_OFFSET_X } from '../map';
import {
  DIGI_DARK_CASTLE_GATE,
  DIGI_KINGDOM_GATE,
  DIGI_PLAZA_CONSOLE,
  DIGI_RETURN_GATE,
  DIGI_SKY_CASTLE_GATE,
  DIGI_CELESTIA_CITADEL,
  DIGI_FROST_PALACE,
  DIGI_INFERNO_CITADEL,
  DIGI_YGGDRASIL,
  DIGI_ZEPHYR_CITADEL,
} from '../digiMap';
import { SKY_CASTLE_LANDMARKS } from '../skyCastleMap';
import { getSkyInteriorConfig, isSkyInteriorScene } from '../sky/skyInteriorsRegistry';
import { getDigiInteriorConfig, isDigiInteriorScene } from '../digi/digiInteriorsRegistry';
import { KINGDOM_LANDMARKS } from '../kingdomMap';
import { getKingdomInteriorConfig, isKingdomInteriorScene } from '../kingdom/kingdomInteriorsRegistry';
import { HARBOUR_LANDMARKS } from '../harbourMap';
import { getHarbourInteriorConfig, isHarbourInteriorScene } from '../harbour/harbourInteriorsRegistry';
import { DARK_CASTLE_LANDMARKS } from '../darkCastleMap';
import { CATHEDRAL_PROPS } from '../cathedralScene';
import { FORGE_PROPS } from '../forgeScene';
import { MANOR_PROPS } from '../manorScene';
import { VAULT_PROPS } from '../vaultScene';
import { townConfig } from '../townConfig';
import { DEV_PROPS } from '../devScene';
import { LAB_PROPS } from '../labScene';
import { ARCADE_PROPS } from '../arcadeScene';
import { RECEPTION_PROPS } from '../receptionScene';
import { MART_PROPS, MART_ROWS } from '../martScene';
import { TOWER_PROPS } from '../towerScene';
import { TOWER_LOUNGE_PROPS } from '../towerLoungeScene';
import { CAFE_PROPS, CAFE_ROWS } from '../cafeScene';
import { ARENA_PROPS } from '../arenaScene';
import { GARDEN_PROPS, GARDEN_ROWS } from '../gardenScene';
import { CONTEST_PROPS, CONTEST_ROWS } from '../contestScene';
import { NEIGHBOUR_PROPS } from '../neighbourScene';
import { LIGHTHOUSE_PROPS } from '../lighthouseScene';
import { BOATHOUSE_PROPS } from '../boathouseScene';
import { EMBER_FORGE_PROPS } from '../emberForgeScene';
import { SHRINE_PROPS } from '../shrineScene';
import { SPEAR_PILLAR_PROPS } from '../spearPillarScene';
import { WHIRL_ISLES_PROPS } from '../whirlIslesScene';
import { SURF_SHACK_PROPS } from '../surfShackScene';

export function walkToObjectHelper(engine: TownEngine, id: string): void {
    if (
      engine.currentScene === 'dark-cathedral' ||
      engine.currentScene === 'dark-forge' ||
      engine.currentScene === 'dark-manor' ||
      engine.currentScene === 'dark-vault' ||
      isKingdomInteriorScene(engine.currentScene) ||
      isHarbourInteriorScene(engine.currentScene) ||
      isSkyInteriorScene(engine.currentScene) ||
      isDigiInteriorScene(engine.currentScene)
    ) {
      engine.pendingTarget = id;
      const kingdomCfg = getKingdomInteriorConfig(engine.currentScene);
      const harbourCfg = getHarbourInteriorConfig(engine.currentScene);
      const skyCfg = getSkyInteriorConfig(engine.currentScene);
      const digiCfg = getDigiInteriorConfig(engine.currentScene);
      const propsList = kingdomCfg
        ? kingdomCfg.props
        : harbourCfg
          ? harbourCfg.props
          : skyCfg
            ? skyCfg.props
            : digiCfg
              ? digiCfg.props
              : engine.currentScene === 'dark-cathedral'
            ? CATHEDRAL_PROPS
            : engine.currentScene === 'dark-forge'
              ? FORGE_PROPS
              : engine.currentScene === 'dark-manor'
                ? MANOR_PROPS
                : VAULT_PROPS;
      const prop = propsList.find((p) => p.id === id);
      if (prop) {
        const candidates: Array<{ x: number; y: number }> = [];
        for (let dx = 0; dx < prop.w; dx++) {
          candidates.push({ x: prop.x + dx, y: prop.y + prop.h });
        }
        for (let dx = 0; dx < prop.w; dx++) {
          candidates.push({ x: prop.x + dx, y: prop.y - 1 });
        }
        for (let dy = 0; dy < prop.h; dy++) {
          candidates.push({ x: prop.x - 1, y: prop.y + dy });
          candidates.push({ x: prop.x + prop.w, y: prop.y + dy });
        }
        const valid = candidates.find((c) => engine.canWalk(c.x, c.y)) || (digiCfg ? { x: digiCfg.spawn.x, y: digiCfg.spawn.y } : { x: 7, y: 6 });
        engine.walkTo(valid.x, valid.y);
      }
      return;
    }

    if (engine.currentScene === 'tower') {
      if (engine.towerRoom === 'lounge') {
        const isLobbyQuickTarget =
          id === 'comms-crest' ||
          id === 'xurkitree' ||
          id === 'porygon' ||
          id === 'robotics-bay' ||
          id === 'server-rack' ||
          id === 'career-terminal' ||
          id === 'enterprise-hub' ||
          id === 'holo-architecture' ||
          id === 'zeph-guard';
        if (isLobbyQuickTarget) {
          engine.switchTowerRoom('lobby');
        } else {
          engine.pendingTarget = id;
          switch (id) {
            case 'lounge-bar':
              engine.walkTo(3, 5);
              break;
            case 'lounge-latios':
              engine.walkTo(11, 5);
              break;
            case 'lounge-sofa':
              engine.walkTo(7, 9);
              break;
            case 'lounge-telescope':
              engine.walkTo(2, 10);
              break;
            case 'lounge-jukebox':
              engine.walkTo(12, 10);
              break;
            case 'lounge-exit':
            case 'exit':
              engine.walkTo(7, 13);
              break;
            case 'lounge':
              engine.pendingTarget = null;
              break;
            default: {
              const prop = TOWER_LOUNGE_PROPS.find((p) => p.id === id);
              if (prop) engine.walkTo(prop.x, prop.y + prop.h);
              break;
            }
          }
          return;
        }
      }

      engine.pendingTarget = id;
      switch (id) {
        case 'comms-crest':
          engine.walkTo(7, 6);
          break;
        case 'xurkitree':
        case 'porygon':
          engine.walkTo(7, 6);
          break;
        case 'robotics-bay':
          engine.walkTo(2, 6);
          break;
        case 'server-rack':
          engine.walkTo(12, 7);
          break;
        case 'zeph-guard':
          engine.walkTo(9, 6);
          break;
        case 'career-terminal':
          engine.walkTo(2, 11);
          break;
        case 'enterprise-hub':
          engine.walkTo(12, 11);
          break;
        case 'holo-architecture':
          engine.walkTo(2, 14);
          break;
        case 'lounge':
          engine.walkTo(12, 13);
          break;
        case 'exit':
          engine.walkTo(7, 15);
          break;
        default:
          const prop = TOWER_PROPS.find((p) => p.id === id);
          if (prop) engine.walkTo(prop.x, prop.y + prop.h);
          break;
      }
      return;
    }

    if (engine.currentScene === 'mart') {
      engine.pendingTarget = id;
      switch (id) {
        case 'mart-marquee':
          engine.walkTo(7, 6);
          break;
        case 'clerk':
          engine.walkTo(5, 6);
          break;
        case 'meowth':
          engine.walkTo(9, 6);
          break;
        case 'services-shelf':
          engine.walkTo(2, 6);
          break;
        case 'tech-tms':
          engine.walkTo(12, 6);
          break;
        case 'potions-shelf':
          engine.walkTo(2, 10);
          break;
        case 'drink-cooler':
          engine.walkTo(12, 10);
          break;
        case 'starter-packs':
          engine.walkTo(3, 14);
          break;
        case 'key-showcase':
          engine.walkTo(11, 14);
          break;
        case 'exit':
          engine.walkTo(7, MART_ROWS - 1);
          break;
        default:
          const prop = MART_PROPS.find((p) => p.id === id);
          if (prop) engine.walkTo(prop.x, prop.y + prop.h);
          break;
      }
      return;
    }

    if (engine.currentScene === 'cafe') {
      engine.pendingTarget = id;
      switch (id) {
        case 'cafe-marquee':
          engine.walkTo(7, 6);
          break;
        case 'barista':
          engine.walkTo(5, 6);
          break;
        case 'alcremie':
          engine.walkTo(9, 6);
          break;
        case 'vinyl-jukebox':
          engine.walkTo(2, 6);
          break;
        case 'pastry-case':
          engine.walkTo(12, 6);
          break;
        case 'roast-board':
          engine.walkTo(2, 10);
          break;
        case 'craft-tap':
          engine.walkTo(12, 10);
          break;
        case 'chalkboard-menu':
          engine.walkTo(3, 14);
          break;
        case 'vip-booth':
          engine.walkTo(11, 14);
          break;
        case 'exit':
          engine.walkTo(7, CAFE_ROWS - 1);
          break;
        default:
          const prop = CAFE_PROPS.find((p) => p.id === id);
          if (prop) engine.walkTo(prop.x, prop.y + prop.h);
          break;
      }
      return;
    }

    if (engine.currentScene === 'arena') {
      engine.pendingTarget = id;
      switch (id) {
        case 'mewtwo-boss':
          engine.walkTo(7, 3);
          break;
        case 'lucario-coach':
          engine.walkTo(3, 6);
          break;
        case 'referee-dan':
          engine.walkTo(11, 6);
          break;
        case 'battle-terminal':
          engine.walkTo(2, 5);
          break;
        case 'algorithm-dojo':
          engine.walkTo(12, 5);
          break;
        case 'trophy-vault':
          engine.walkTo(2, 7);
          break;
        case 'stat-radar':
          engine.walkTo(12, 7);
          break;
        case 'exit':
          engine.walkTo(7, 11);
          break;
        default:
          const prop = ARENA_PROPS.find((p) => p.id === id);
          if (prop) engine.walkTo(prop.x, prop.y + prop.h);
          break;
      }
      return;
    }

    if (engine.currentScene === 'garden') {
      engine.pendingTarget = id;
      switch (id) {
        case 'sakura-shrine':
          engine.walkTo(7, 4);
          break;
        case 'gardevoir':
        case 'botanist-flora':
          engine.walkTo(5, 4);
          break;
        case 'celebi':
        case 'shaymin-npc':
          engine.walkTo(9, 4);
          break;
        case 'plot-oran':
          engine.walkTo(2, 6);
          break;
        case 'plot-sitrus':
          engine.walkTo(12, 6);
          break;
        case 'plot-cheri':
          engine.walkTo(2, 10);
          break;
        case 'watering-well':
          engine.walkTo(12, 10);
          break;
        case 'botanical-desk':
          engine.walkTo(3, 14);
          break;
        case 'berry-blender':
          engine.walkTo(11, 14);
          break;
        case 'aroma-lady':
          engine.walkTo(9, 12);
          break;
        case 'botanist-nora':
          engine.walkTo(5, 7);
          break;
        case 'grower-hana':
          engine.walkTo(9, 7);
          break;
        case 'exit':
          engine.walkTo(7, GARDEN_ROWS - 1);
          break;
        default:
          const prop = GARDEN_PROPS.find((p) => p.id === id);
          if (prop) engine.walkTo(prop.x, prop.y + prop.h);
          break;
      }
      return;
    }

    if (engine.currentScene === 'contest') {
      engine.pendingTarget = id;
      switch (id) {
        case 'stage-podium':
          engine.walkTo(7, 4);
          break;
        case 'latios':
          engine.walkTo(4, 4);
          break;
        case 'latias':
          engine.walkTo(10, 4);
          break;
        case 'judges-booth':
          engine.walkTo(2, 5);
          break;
        case 'dressup-mirror':
          engine.walkTo(12, 5);
          break;
        case 'ribbon-case':
          engine.walkTo(2, 13);
          break;
        case 'sound-booth':
          engine.walkTo(12, 13);
          break;
        case 'idol-viola':
          engine.walkTo(3, 7);
          break;
        case 'coord-iris':
          engine.walkTo(11, 7);
          break;
        case 'exit':
          engine.walkTo(7, CONTEST_ROWS - 1);
          break;
        default:
          const prop = CONTEST_PROPS.find((p) => p.id === id);
          if (prop) engine.walkTo(prop.x, prop.y + prop.h);
          break;
      }
      return;
    }

    if (engine.currentScene === 'neighbour') {
      engine.pendingTarget = id;
      switch (id) {
        case 'neighbour-maya':
          engine.walkTo(5, 4);
          break;
        case 'eevee-companion':
          engine.walkTo(9, 4);
          break;
        case 'guestbook-board':
          engine.walkTo(2, 5);
          break;
        case 'coop-table':
          engine.walkTo(12, 5);
          break;
        case 'fireplace-hearth':
          engine.walkTo(5, 6);
          break;
        case 'daycare-gardevoir':
          engine.walkTo(8, 6);
          break;
        case 'retro-console':
          engine.walkTo(2, 9);
          break;
        case 'mentorship-shelf':
          engine.walkTo(12, 9);
          break;
        case 'exit':
          engine.walkTo(7, 11);
          break;
        default:
          const prop = NEIGHBOUR_PROPS.find((p) => p.id === id);
          if (prop) engine.walkTo(prop.x, prop.y + prop.h);
          break;
      }
      return;
    }

    if (engine.currentScene === 'lighthouse') {
      engine.pendingTarget = id;
      switch (id) {
        case 'beacon-core':
          engine.walkTo(7, 4);
          break;
        case 'keeper-jasmine':
          engine.walkTo(5, 4);
          break;
        case 'beacon-amphy':
          engine.walkTo(9, 4);
          break;
        case 'ocean-telescope':
          engine.walkTo(2, 4);
          break;
        case 'aqua-sonar':
          engine.walkTo(12, 4);
          break;
        case 'volt-generator':
          engine.walkTo(3, 7);
          break;
        case 'coast-samurott':
          engine.walkTo(8, 7);
          break;
        case 'maritime-logbook':
          engine.walkTo(11, 7);
          break;
        case 'exit':
          engine.pendingTarget = null;
          engine.walkTo(7, 11);
          break;
        default: {
          const prop = LIGHTHOUSE_PROPS.find((p) => p.id === id);
          if (prop) engine.walkTo(prop.x, prop.y + prop.h);
          break;
        }
      }
      return;
    }

    if (engine.currentScene === 'boathouse') {
      engine.pendingTarget = id;
      switch (id) {
        case 'charter-helm':
          engine.walkTo(7, 4);
          break;
        case 'captain-briney':
          engine.walkTo(5, 4);
          break;
        case 'peeko-wingull':
          engine.walkTo(9, 4);
          break;
        case 'sea-chart-table':
          engine.walkTo(2, 4);
          break;
        case 'fishing-rack':
          engine.walkTo(12, 4);
          break;
        case 'salvage-bench':
          engine.walkTo(3, 7);
          break;
        case 'sailor-empoleon':
          engine.walkTo(8, 7);
          break;
        case 'coastal-hearth':
          engine.walkTo(11, 7);
          break;
        case 'exit':
          engine.pendingTarget = null;
          engine.walkTo(7, 11);
          break;
        default: {
          const prop = BOATHOUSE_PROPS.find((p) => p.id === id);
          if (prop) engine.walkTo(prop.x, prop.y + prop.h);
          break;
        }
      }
      return;
    }

    if (engine.currentScene === 'forge') {
      engine.pendingTarget = id;
      switch (id) {
        case 'molten-anvil':
          engine.walkTo(7, 4);
          break;
        case 'smith-flannery':
          engine.walkTo(5, 4);
          break;
        case 'forge-torkoal':
          engine.walkTo(9, 4);
          break;
        case 'ore-smelter':
          engine.walkTo(2, 4);
          break;
        case 'relic-shelf':
          engine.walkTo(12, 4);
          break;
        case 'mineral-onsen':
          engine.walkTo(3, 7);
          break;
        case 'guardian-groudon':
          engine.walkTo(8, 7);
          break;
        case 'volcanic-ledger':
          engine.walkTo(11, 7);
          break;
        case 'exit':
          engine.pendingTarget = null;
          engine.walkTo(7, 11);
          break;
        default: {
          const prop = EMBER_FORGE_PROPS.find((p) => p.id === id);
          if (prop) engine.walkTo(prop.x, prop.y + prop.h);
          break;
        }
      }
      return;
    }

    if (engine.currentScene === 'shrine') {
      engine.pendingTarget = id;
      switch (id) {
        case 'gs-altar':
          engine.walkTo(7, 4);
          break;
        case 'maiden-sayo':
          engine.walkTo(5, 4);
          break;
        case 'shrine-celebi':
          engine.walkTo(9, 4);
          break;
        case 'omikuji-stand':
          engine.walkTo(2, 4);
          break;
        case 'shrine-amulet-shop':
          engine.walkTo(12, 4);
          break;
        case 'purification-basin':
          engine.walkTo(3, 7);
          break;
        case 'guardian-gardevoir':
          engine.walkTo(8, 7);
          break;
        case 'shrine-scroll':
          engine.walkTo(11, 7);
          break;
        case 'exit':
          engine.pendingTarget = null;
          engine.walkTo(7, 11);
          break;
        default: {
          const prop = SHRINE_PROPS.find((p) => p.id === id);
          if (prop) engine.walkTo(prop.x, prop.y + prop.h);
          break;
        }
      }
      return;
    }

    if (engine.currentScene === 'spear-pillar') {
      engine.pendingTarget = id;
      switch (id) {
        case 'tri-orb-altar':
          engine.walkTo(7, 4);
          break;
        case 'champion-cynthia':
          engine.walkTo(5, 4);
          break;
        case 'celestial-dialga':
          engine.walkTo(9, 4);
          break;
        case 'celestial-tablet':
          engine.walkTo(2, 4);
          break;
        case 'relic-treasury':
          engine.walkTo(12, 4);
          break;
        case 'astral-fountain':
          engine.walkTo(3, 7);
          break;
        case 'celestial-palkia':
          engine.walkTo(8, 7);
          break;
        case 'sinnoh-chronicle':
          engine.walkTo(11, 7);
          break;
        case 'exit':
          engine.pendingTarget = null;
          engine.walkTo(7, 11);
          break;
        default: {
          const prop = SPEAR_PILLAR_PROPS.find((p) => p.id === id);
          if (prop) engine.walkTo(prop.x, prop.y + prop.h);
          break;
        }
      }
      return;
    }

    if (engine.currentScene === 'surf-shack') {
      engine.pendingTarget = id;
      switch (id) {
        case 'mantine-wave-board':
          engine.walkTo(7, 4);
          break;
        case 'surf-captain-kai':
          engine.walkTo(5, 4);
          break;
        case 'shack-samurott':
          engine.walkTo(9, 4);
          break;
        case 'volley-gear-rack':
          engine.walkTo(2, 4);
          break;
        case 'shell-bell-counter':
          engine.walkTo(12, 4);
          break;
        case 'refresh-shower':
          engine.walkTo(3, 7);
          break;
        case 'guardian-gyarados':
          engine.walkTo(8, 7);
          break;
        case 'coast-chronicle':
          engine.walkTo(11, 7);
          break;
        case 'exit':
          engine.walkTo(7, 11);
          break;
        default: {
          const prop = SURF_SHACK_PROPS.find((p) => p.id === id);
          if (prop) engine.walkTo(prop.x, prop.y + prop.h);
          break;
        }
      }
      return;
    }

    if (engine.currentScene === 'whirl-isles') {
      engine.pendingTarget = id;
      switch (id) {
        case 'tidal-bell-altar':
          engine.walkTo(7, 4);
          break;
        case 'kimono-kura':
          engine.walkTo(5, 4);
          break;
        case 'sanctum-lugia':
          engine.walkTo(9, 4);
          break;
        case 'abyss-dive-chart':
          engine.walkTo(2, 4);
          break;
        case 'sea-relic-counter':
          engine.walkTo(12, 4);
          break;
        case 'tidal-spring-pool':
          engine.walkTo(3, 7);
          break;
        case 'guardian-kyogre':
          engine.walkTo(8, 7);
          break;
        case 'voyager-ledger':
          engine.walkTo(11, 7);
          break;
        case 'exit':
          engine.pendingTarget = null;
          engine.walkTo(7, 11);
          break;
        default: {
          const prop = WHIRL_ISLES_PROPS.find((p) => p.id === id);
          if (prop) engine.walkTo(prop.x, prop.y + prop.h);
          break;
        }
      }
      return;
    }

    if (engine.currentScene === 'reception') {
      engine.pendingTarget = id;
      switch (id) {
        case 'directory-board':
          engine.walkTo(3, 2);
          break;
        case 'mira':
          engine.walkTo(6, 6);
          break;
        case 'chansey':
          engine.walkTo(8, 6);
          break;
        case 'healing-machine':
          engine.walkTo(11, 4);
          break;
        case 'partner-pod':
          engine.walkTo(2, 5);
          break;
        case 'pc-terminal':
          engine.walkTo(12, 6);
          break;
        case 'warp-globe':
          engine.walkTo(2, 8);
          break;
        case 'triage-scanner':
          engine.walkTo(12, 10);
          break;
        case 'waiting-couch':
          engine.walkTo(4, 11);
          break;
        case 'lounge-trainer':
          engine.walkTo(10, 11);
          break;
        case 'latias-medic':
          engine.walkTo(11, 12);
          break;
        case 'exit':
          engine.walkTo(7, 15);
          break;
        default:
          const prop = RECEPTION_PROPS.find((p) => p.id === id);
          if (prop) engine.walkTo(prop.x, prop.y + prop.h);
          break;
      }
      return;
    }

    if (engine.currentScene === 'arcade') {
      engine.pendingTarget = id;
      switch (id) {
        case 'robot':
          engine.walkTo(9, 7);
          break;
        case 'scoreboard':
          engine.walkTo(13, 2);
          break;
        case 'vending':
          engine.walkTo(2, 7);
          break;
        case 'claw':
          engine.walkTo(15, 10);
          break;
        case 'slot-machine':
          engine.walkTo(2, 11);
          break;
        case 'secret-poster':
          engine.walkTo(3, 2);
          break;
        case 'plant-l':
          engine.walkTo(2, 12);
          break;
        case 'plant-r':
          engine.walkTo(16, 12);
          break;
        case 'exit':
          engine.walkTo(9, 13);
          break;
        default: {
          const prop = ARCADE_PROPS.find((p) => p.id === id);
          if (prop) engine.walkTo(prop.x, prop.y + prop.h);
          break;
        }
      }
      return;
    }

    if (engine.currentScene === 'lab') {
      engine.pendingTarget = id;
      switch (id) {
        case 'lab-posters':
          engine.walkTo(4, 2);
          break;
        case 'lab-crest':
          engine.walkTo(7, 2);
          break;
        case 'lab-whiteboard':
          engine.walkTo(10, 2);
          break;
        case 'starter-tray':
          engine.walkTo(3, 5);
          break;
        case 'prof-zulfan':
          engine.walkTo(7, 4);
          break;
        case 'pheromosa':
          engine.walkTo(10, 5);
          break;
        case 'hood':
          engine.walkTo(12, 4);
          break;
        case 'jetson-rig':
          engine.walkTo(2, 8);
          break;
        case 'lab-bench':
          engine.walkTo(7, 10);
          break;
        case 'fridge':
          engine.walkTo(12, 9);
          break;
        case 'book-aeroscan':
          engine.walkTo(1, 13);
          break;
        case 'book-spam':
          engine.walkTo(2, 13);
          break;
        case 'book-omr':
          engine.walkTo(3, 13);
          break;
        case 'vivarium':
          engine.walkTo(11, 13);
          break;
        case 'plant':
          engine.walkTo(12, 14);
          break;
        case 'exit':
          engine.walkTo(7, 16);
          break;
        default:
          const prop = LAB_PROPS.find((p) => p.id === id);
          if (prop) engine.walkTo(prop.x, prop.y + prop.h);
          break;
      }
      return;
    }

    if (engine.currentScene === 'dev') {
      engine.pendingTarget = id;
      switch (id) {
        case 'timeline':
          engine.walkTo(7, 2);
          break;
        case 'dev-clock':
          engine.walkTo(12, 2);
          break;
        case 'radar':
          engine.walkTo(2, 5);
          break;
        case 'telemetry':
          engine.walkTo(12, 6);
          break;
        case 'dojo-coach':
          engine.walkTo(11, 7);
          break;
        case 'lebronette':
        case 'snorlax':
          engine.walkTo(7, 15);
          break;
        case 'eternatus':
          engine.walkTo(10, 11);
          break;
        case 'console-wasm':
          engine.walkTo(3, 9);
          break;
        case 'console-edge':
          engine.walkTo(7, 9);
          break;
        case 'console-static':
          engine.walkTo(11, 9);
          break;
        case 'whiteboard':
          engine.walkTo(2, 11);
          break;
        case 'rack':
          engine.walkTo(13, 13);
          break;
        case 'coffee':
          engine.walkTo(12, 14);
          break;
        case 'plant':
          engine.walkTo(2, 16);
          break;
        case 'exit':
          engine.walkTo(7, 18);
          break;
        default:
          const prop = DEV_PROPS.find((p) => p.id === id);
          if (prop) engine.walkTo(prop.x, prop.y + prop.h);
          break;
      }
      return;
    }

    if (engine.currentScene === 'home') {
      engine.pendingTarget = id;
      switch (id) {
        case 'shop-posters':
          engine.walkTo(2, 2);
          break;
        case 'shop-polaroids':
          engine.walkTo(9, 2);
          break;
        case 'stairs-up':
          engine.switchHomeFloor('2F');
          break;
        case 'shop-jukebox':
          engine.walkTo(2, 5);
          break;
        case 'shop-closet':
          engine.walkTo(10, 5);
          break;
        case 'crates':
          engine.walkTo(6, 5);
          break;
        case 'lounge':
          engine.walkTo(3, 8);
          break;
        case 'decks':
          engine.walkTo(6, 8);
          break;
        case 'sneaker-rack':
          engine.walkTo(10, 9);
          break;
        case 'mirror':
          engine.walkTo(12, 7);
          break;
        case 'counter':
          engine.walkTo(2, 10);
          break;
        case 'plant':
          engine.walkTo(12, 12);
          break;
        case 'motorbike':
          engine.walkTo(10, 11);
          break;
        case 'exit':
          engine.walkTo(7, 14);
          break;
        case 'home2f-fridge':
          engine.walkTo(2, 3);
          break;
        case 'home2f-kitchen':
          engine.walkTo(2, 3);
          break;
        case 'home2f-tv':
          engine.walkTo(6, 3);
          break;
        case 'home2f-bookshelf':
          engine.walkTo(9, 3);
          break;
        case 'home2f-coffee':
          engine.walkTo(3, 5);
          break;
        case 'home2f-couch':
          engine.walkTo(5, 5);
          break;
        case 'home2f-twin':
          engine.walkTo(7, 5);
          break;
        case 'home2f-bed':
          engine.walkTo(3, 9);
          break;
        case 'home2f-server':
          engine.walkTo(9, 8);
          break;
        case 'home2f-computer':
          engine.walkTo(11, 10);
          break;
        case 'home2f-palm':
          engine.walkTo(2, 11);
          break;
        case 'home2f-bamboo':
          engine.walkTo(12, 11);
          break;
        case 'home2f-stairs-down':
          engine.switchHomeFloor('1F');
          break;
      }
      return;
    }

    const ALIAS_MAP: Record<string, string[]> = {
      depop: ['shop'],
      shop: ['depop'],
      berry: ['garden'],
      garden: ['berry'],
      neighbour: ['villa'],
      villa: ['neighbour'],
      lookout: ['telescope', 'sign_lookout'],
      hobby: ['gazebo', 'sign_hobby'],
      ranger: ['ranger', 'camp'],
      contest: ['contest', 'podium'],
      kiosk: ['cafe', 'bar'],
    };

    let cfg = townConfig.getBuilding(id);
    if (!cfg && ALIAS_MAP[id]) {
      for (const alias of ALIAS_MAP[id]) {
        cfg = townConfig.getBuilding(alias);
        if (cfg) break;
      }
    }

    if (cfg && cfg.doorX !== undefined && cfg.doorY !== undefined) {
      if (engine.currentScene === 'kingdom' && cfg.kind === 'building') {
        const frontY = cfg.doorY + 1;
        engine.pendingTarget = id;
        if (engine.playerPos.x === cfg.doorX && engine.playerPos.y === frontY) {
          engine.playerDir = 'up';
          engine.interactFacing(id);
          engine.wake();
        } else {
          engine.walkTo(cfg.doorX, frontY);
        }
        return;
      }
      if (cfg.kind === 'building' && cfg.id !== 'arena') {
        engine.pendingTarget = null;
      } else {
        engine.pendingTarget = id;
      }
      engine.walkTo(cfg.doorX, cfg.doorY);
      return;
    }

    // Dynamic fallback for custom/moved objects in town layout
    if (cfg) {
      if (cfg.kind === 'building') {
        if (engine.currentScene === 'kingdom') {
          const destX = cfg.x + Math.floor(cfg.w / 2);
          const destY = cfg.y + cfg.h;
          engine.pendingTarget = id;
          if (engine.playerPos.x === destX && engine.playerPos.y === destY) {
            engine.playerDir = 'up';
            engine.interactFacing(id);
            engine.wake();
          } else {
            engine.walkTo(destX, destY);
          }
        } else {
          const destX = cfg.doorX !== undefined ? cfg.doorX : cfg.x + Math.floor(cfg.w / 2);
          const destY = cfg.doorY !== undefined ? cfg.doorY : cfg.y + cfg.h;
          engine.pendingTarget = null;
          engine.walkTo(destX, destY);
        }
      } else if (cfg.kind === 'npc') {
        engine.pendingTarget = id;
        engine.walkTo(cfg.x, cfg.y + 1);
      } else {
        const destX = cfg.x + Math.floor(cfg.w / 2);
        const destY = cfg.y + cfg.h;
        engine.pendingTarget = id;
        if (engine.playerPos.x === destX && engine.playerPos.y === destY) {
          engine.playerDir = 'up';
          engine.interactFacing(id);
          engine.wake();
        } else {
          engine.walkTo(destX, destY);
        }
      }
      return;
    }

    const ox = TOWN_OFFSET_X;
    const walkToBuildingDoor = (bid: string, fallbackX: number, fallbackY: number, pending: string | null = null) => {
      engine.pendingTarget = pending;
      const cfg = townConfig.getBuilding(bid);
      if (cfg && !cfg.hidden) {
        const dx = cfg.doorX !== undefined ? cfg.doorX : cfg.x + Math.floor(cfg.w / 2);
        const dy = cfg.doorY !== undefined ? cfg.doorY : cfg.y + cfg.h;
        engine.walkTo(dx, dy);
      } else {
        engine.walkTo(fallbackX, fallbackY);
      }
    };

    switch (id) {
      case 'home':
        walkToBuildingDoor('home', 91, 80);
        break;
      case 'dev':
        walkToBuildingDoor('dev', 16 + ox, 11);
        break;
      case 'lab':
        walkToBuildingDoor('lab', 27 + ox, 6);
        break;
      case 'villa':
      case 'neighbour':
        walkToBuildingDoor('villa', 85, 93);
        break;
      case 'arcade':
        walkToBuildingDoor('arcade', 27, 95);
        break;
      case 'reception':
        walkToBuildingDoor('reception', 38 + ox, 16);
        break;
      case 'office':
      case 'tower':
        walkToBuildingDoor('office', 39 + ox, 7);
        break;
      case 'shop':
      case 'mart':
      case 'depop':
        walkToBuildingDoor('shop', 39 + ox, 32);
        break;
      case 'statue':
        walkToBuildingDoor('basin', 16 + ox, 17, 'statue');
        break;
      case 'fountain':
        walkToBuildingDoor('fountain', 6 + ox, 56, 'fountain');
        break;
      case 'twin':
        walkToBuildingDoor('twin', 41, 22, 'twin');
        break;
      case 'reshiram':
        walkToBuildingDoor('reshiram', 50, 10, 'reshiram');
        break;
      case 'zekrom':
        walkToBuildingDoor('zekrom', 60, 10, 'zekrom');
        break;
      case 'giratina':
        walkToBuildingDoor('giratina', 46, 92, 'giratina');
        break;
      case 'palkia':
        walkToBuildingDoor('palkia', 88, 14, 'palkia');
        break;
      case 'dialga':
        walkToBuildingDoor('dialga', 86, 14, 'dialga');
        break;
      case 'charizard':
      case 'lebron':
        walkToBuildingDoor('charizard', 47, 26, 'charizard');
        break;
      case 'kiosk':
        walkToBuildingDoor('kiosk', 29 + ox, 32, 'kiosk');
        break;
      case 'linkedin':
        engine.pendingTarget = 'linkedin';
        engine.walkTo(36 + ox, 48);
        break;
      case 'resume':
        engine.pendingTarget = 'resume';
        engine.walkTo(40 + ox, 48);
        break;
      case 'github':
        engine.pendingTarget = 'github';
        engine.walkTo(36 + ox, 52);
        break;
      case 'email':
        engine.pendingTarget = 'email';
        engine.walkTo(40 + ox, 52);
        break;
      case 'lookout':
        engine.pendingTarget = 'lookout';
        engine.walkTo(28, 43);
        break;
      case 'arena': {
        engine.pendingTarget = 'arena';
        const arenaCfg = townConfig.getBuilding('arena');
        const targetX = arenaCfg ? arenaCfg.x + Math.floor(arenaCfg.w / 2) : 38 + ox;
        const targetY = arenaCfg ? arenaCfg.y + arenaCfg.h - 1 : 43;
        engine.walkTo(targetX, targetY);
        break;
      }
      case 'ace': {
        engine.pendingTarget = 'ace';
        const aceCfg = townConfig.getBuilding('ace');
        const arenaCfg = townConfig.getBuilding('arena');
        const targetX = aceCfg
          ? aceCfg.x
          : arenaCfg
            ? arenaCfg.x + Math.floor(arenaCfg.w / 2) - 1
            : 63;
        const targetY = aceCfg
          ? aceCfg.y + (aceCfg.h || 1)
          : arenaCfg
            ? arenaCfg.y + 2
            : 45;
        engine.walkTo(targetX, targetY);
        break;
      }
      case 'berry': {
        engine.pendingTarget = 'berry';
        const gardenCfg = townConfig.getBuilding('garden');
        const targetX = gardenCfg ? gardenCfg.x + Math.floor(gardenCfg.w / 2) : 28 + ox;
        const targetY = gardenCfg ? gardenCfg.y + gardenCfg.h : 44;
        engine.walkTo(targetX, targetY);
        break;
      }
      case 'contest': {
        engine.pendingTarget = 'contest';
        const cCfg = townConfig.getBuilding('contest');
        if (cCfg && !cCfg.hidden) {
          engine.walkTo(cCfg.x + 3, cCfg.y + 5);
        } else {
          engine.walkTo(28 + ox, 53);
        }
        break;
      }
      case 'ranger':
      case 'tyranitar':
      case 'blastoise':
        walkToBuildingDoor('ranger', 74, 24, 'ranger');
        break;
      case 'hobby':
        walkToBuildingDoor('gazebo', 8 + ox, 31, 'hobby');
        break;
      case 'glitter-lighthouse':
        engine.pendingTarget = 'glitter-lighthouse';
        engine.walkTo(27, 32);
        break;
      case 'boathouse-cottage':
        engine.pendingTarget = 'boathouse-cottage';
        engine.walkTo(17, 44);
        break;
      case 'ember-forge':
        engine.pendingTarget = 'ember-forge';
        engine.walkTo(10, 95);
        break;
      case 'ilex-torii':
        engine.pendingTarget = 'ilex-torii';
        engine.walkTo(68, 94);
        break;
      case 'coronet-torii':
        engine.pendingTarget = 'coronet-torii';
        engine.walkTo(87, 17);
        break;
      case 'whirl-sanctum':
        if (engine.isRidingPokemon && engine.getRideClass() !== 'charge') {
          engine.pendingTarget = 'whirl-sanctum';
          engine.walkTo(5, 21);
        } else {
          engine.pendingTarget = 'boathouse-cottage';
          engine.walkTo(17, 44);
        }
        break;
      case 'surf-hut':
        engine.pendingTarget = 'surf-hut';
        engine.walkTo(19, 15);
        break;
      case 'tiki-oasis':
        engine.pendingTarget = 'tiki-oasis';
        engine.walkTo(18, 23);
        break;
      case 'bellchime-pagoda':
        engine.pendingTarget = 'bellchime-pagoda';
        engine.walkTo(25, 9);
        break;
      case 'tidal-grotto':
        engine.pendingTarget = 'tidal-grotto';
        engine.walkTo(27, 19);
        break;
      case 'digi-gate':
        engine.pendingTarget = null;
        engine.walkTo(DIGI_GATE_PORTAL.xMin + 1, DIGI_GATE_PORTAL.triggerY);
        break;
      case 'digi-return':
        engine.pendingTarget = null;
        engine.walkTo(DIGI_RETURN_GATE.centerX, DIGI_RETURN_GATE.centerY);
        break;
      case 'digidex-console':
        engine.pendingTarget = 'digidex-console';
        engine.walkTo(DIGI_PLAZA_CONSOLE.interactX, DIGI_PLAZA_CONSOLE.interactY);
        break;
      case 'yggdrasil-world-tree':
        engine.pendingTarget = 'yggdrasil-world-tree';
        engine.walkTo(DIGI_YGGDRASIL.interactX, DIGI_YGGDRASIL.interactY);
        break;
      case 'celestia-citadel':
        engine.pendingTarget = 'celestia-citadel';
        engine.walkTo(DIGI_CELESTIA_CITADEL.interactX, DIGI_CELESTIA_CITADEL.interactY);
        break;
      case 'frost-citadel':
        engine.pendingTarget = 'frost-citadel';
        engine.walkTo(DIGI_FROST_PALACE.interactX, DIGI_FROST_PALACE.interactY);
        break;
      case 'inferno-citadel':
        engine.pendingTarget = 'inferno-citadel';
        engine.walkTo(DIGI_INFERNO_CITADEL.interactX, DIGI_INFERNO_CITADEL.interactY);
        break;
      case 'zephyr-citadel':
        engine.pendingTarget = 'zephyr-citadel';
        engine.walkTo(DIGI_ZEPHYR_CITADEL.interactX, DIGI_ZEPHYR_CITADEL.interactY);
        break;
      case 'kingdom-gate':
        engine.pendingTarget = null;
        engine.walkTo(DIGI_KINGDOM_GATE.centerX, DIGI_KINGDOM_GATE.centerY);
        break;
      case 'kingdom-return':
        engine.pendingTarget = null;
        engine.walkTo(22, 4);
        break;
      case 'harbour-gate':
        engine.pendingTarget = null;
        engine.walkTo(22, 59);
        break;
      case 'harbour-return':
        engine.pendingTarget = null;
        engine.walkTo(22, 0);
        break;
      case 'dark-castle-gate':
        engine.pendingTarget = null;
        engine.walkTo(DIGI_DARK_CASTLE_GATE.centerX, DIGI_DARK_CASTLE_GATE.centerY);
        break;
      case 'dark-castle-return':
        engine.pendingTarget = null;
        engine.walkTo(22, 8);
        break;
      case 'sky-castle-gate':
        engine.pendingTarget = null;
        engine.walkTo(DIGI_SKY_CASTLE_GATE.centerX, DIGI_SKY_CASTLE_GATE.centerY);
        break;
      case 'sky-castle-return':
        engine.pendingTarget = null;
        engine.walkTo(22, 59);
        break;
      default: {
        if (engine.currentScene === 'kingdom') {
          const lm = KINGDOM_LANDMARKS.find((item) => item.id === id);
          if (lm) {
            engine.pendingTarget = lm.id;
            if (engine.playerPos.x === lm.interactX && engine.playerPos.y === lm.interactY) {
              engine.playerDir = 'up';
              engine.interactFacing(lm.id);
              engine.wake();
            } else {
              engine.walkTo(lm.interactX, lm.interactY);
            }
          }
        } else if (engine.currentScene === 'harbour') {
          const lm = HARBOUR_LANDMARKS.find((item) => item.id === id);
          if (lm) {
            engine.pendingTarget = lm.id;
            if (engine.playerPos.x === lm.interactX && engine.playerPos.y === lm.interactY) {
              engine.playerDir = 'up';
              engine.interactFacing(lm.id);
              engine.wake();
            } else {
              engine.walkTo(lm.interactX, lm.interactY);
            }
          }
        } else if (engine.currentScene === 'sky-castle') {
          const lm = SKY_CASTLE_LANDMARKS.find((item) => item.id === id);
          if (lm) {
            engine.pendingTarget = lm.id;
            if (engine.playerPos.x === lm.interactX && engine.playerPos.y === lm.interactY) {
              engine.playerDir = 'up';
              engine.interactFacing(lm.id);
              engine.wake();
            } else {
              engine.walkTo(lm.interactX, lm.interactY);
            }
          }
        } else if (engine.currentScene === 'dark-castle') {
          const lm = DARK_CASTLE_LANDMARKS.find((item) => item.id === id);
          if (lm) {
            engine.pendingTarget = lm.id;
            if (engine.playerPos.x === lm.interactX && engine.playerPos.y === lm.interactY) {
              engine.playerDir = 'up';
              engine.interactFacing(lm.id);
              engine.wake();
            } else {
              engine.walkTo(lm.interactX, lm.interactY);
            }
          }
        }
        break;
      }
    }
  }
