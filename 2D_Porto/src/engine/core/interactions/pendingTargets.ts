import { type TownEngine } from '../../TownEngine';
import { sfx } from '../../../game/sfx';

export function triggerPendingTargetHelper(engine: TownEngine, id: string): void {
    if (engine.promptWorldPortalById(id)) {
      return;
    }
    if (id.startsWith('route_trainer:') || id.startsWith('dive:') || id.startsWith('beachcomb:')) {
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
      case 'glitter-lighthouse':
      case 'boathouse-cottage':
      case 'ember-forge':
      case 'ilex-torii':
      case 'coronet-torii':
      case 'whirl-sanctum':
      case 'coral-islet':
      case 'tiki-oasis':
      case 'bellchime-pagoda':
      case 'tidal-grotto':
      case 'boat:boat_peeko_yacht':
        engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      case 'sw-gachapon':
      case 'sw-magma-crater':
      case 'star-telescope':
      case 'coast-boulder':
      case 'boat:boat_angler_skiff':
      case 'whirlpool-grotto':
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
      // Glitter Lighthouse interior props
      case 'beacon-core':
      case 'keeper-jasmine':
      case 'beacon-amphy':
      case 'ocean-telescope':
      case 'aqua-sonar':
        engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      case 'volt-generator':
        engine.playerDir = 'left';
        engine.interactFacing(id);
        break;
      case 'coast-samurott':
      case 'maritime-logbook':
        engine.playerDir = 'right';
        engine.interactFacing(id);
        break;
      // Captain Briney's Boathouse interior props
      case 'captain-briney':
      case 'peeko-wingull':
      case 'charter-helm':
      case 'sea-chart-table':
      case 'fishing-rack':
        engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      case 'salvage-bench':
        engine.playerDir = 'left';
        engine.interactFacing(id);
        break;
      case 'sailor-empoleon':
      case 'coastal-hearth':
        engine.playerDir = 'right';
        engine.interactFacing(id);
        break;
      // Obsidian Ember Forge interior props
      case 'smith-flannery':
      case 'forge-torkoal':
      case 'molten-anvil':
      case 'ore-smelter':
      case 'relic-shelf':
        engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      case 'mineral-onsen':
        engine.playerDir = 'left';
        engine.interactFacing(id);
        break;
      case 'guardian-groudon':
      case 'volcanic-ledger':
        engine.playerDir = 'right';
        engine.interactFacing(id);
        break;
      // Sacred Ilex Torii Shrine interior props
      case 'maiden-sayo':
      case 'shrine-celebi':
      case 'gs-altar':
      case 'omikuji-stand':
      case 'shrine-amulet-shop':
        engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      case 'purification-basin':
        engine.playerDir = 'left';
        engine.interactFacing(id);
        break;
      case 'guardian-gardevoir':
      case 'shrine-scroll':
        engine.playerDir = 'right';
        engine.interactFacing(id);
        break;
      // Mt. Coronet Spear Pillar Sanctum interior props
      case 'champion-cynthia':
      case 'celestial-dialga':
      case 'tri-orb-altar':
      case 'celestial-tablet':
      case 'relic-treasury':
        engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      case 'astral-fountain':
        engine.playerDir = 'left';
        engine.interactFacing(id);
        break;
      case 'celestial-palkia':
      case 'sinnoh-chronicle':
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
      // Alola Surf Shack props
      case 'mantine-wave-board':
      case 'surf-captain-kai':
      case 'shack-samurott':
      case 'volley-gear-rack':
      case 'shell-bell-counter':
        engine.playerDir = 'up';
        engine.interactFacing(id);
        break;
      case 'refresh-shower':
        engine.playerDir = 'left';
        engine.interactFacing(id);
        break;
      case 'guardian-gyarados':
      case 'coast-chronicle':
        engine.playerDir = 'right';
        engine.interactFacing(id);
        break;
      case 'coral-tide-pool':
        engine.playerDir = 'left';
        engine.interactFacing(id);
        break;
      default:
        engine.interactFacing(id);
        break;
    }
  }
