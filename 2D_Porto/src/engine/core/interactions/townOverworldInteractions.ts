import { type BubbleAction, type TownEngine } from '../../TownEngine';
import { DIRS } from '../../types';
import {
  DIGI_CELESTIA_CITADEL,
  DIGI_FROST_PALACE,
  DIGI_INFERNO_CITADEL,
  DIGI_MONUMENTS,
  DIGI_PLAZA_CONSOLE,
  DIGI_SECRET_WARP_CIRCLES,
  DIGI_YGGDRASIL,
  DIGI_ZEPHYR_CITADEL,
} from '../../digiMap';
import {
  getUnlockedCitadelSeals,
  isCitadelSealUnlocked,
  unlockCitadelSeal,
  type DigiCitadelSealId,
} from '../../digi/digiCitadelSeals';
import {
  claimWellspringFlask,
  claimYggdrasilBlessing,
  completeYggdrasilSparDrill,
  getYggdrasilConvergenceSummary,
  harvestYggdrasilOrchard,
  loadYggdrasilState,
  recordYggdrasilPulse,
  YGGDRASIL_CITADEL_LINKS,
  YGGDRASIL_DAILY_HARVEST_LIMIT,
  YGGDRASIL_DAILY_SPAR_LIMIT,
} from '../../digi/yggdrasilState';
import { triggerYggdrasilRootPulse } from '../../digiLiveFx';
import {
  SKY_CASTLE_JUMP_PADS,
  SKY_CASTLE_LANDMARKS,
  SKY_CASTLE_MICRO_SPOTS,
  SKY_CASTLE_SATELLITE_CHESTS,
  SKY_CASTLE_SATELLITE_SPOTS,
} from '../../skyCastleMap';
import {
  advanceResonanceNode,
  awardRallyStamp,
  claimSatelliteChest,
  claimSkyScoutStamp,
  collectStarlightShardState,
  getSkyWorldState,
  harvestSkyBerries,
  nextSkyRumor,
  openFountainVault,
  recordSatelliteDiscovery,
  recordSkyVista,
  SKY_CASTLE_RUMORS,
  SKY_RALLY_STAMPS,
  spendStarlightShards,
  syncRallyStampsFromPlumes,
  toggleSkyWalkerAura,
  tradeSkyBerryForTea,
  unlockSkyWalkerAura,
} from '../../skyCastle/skyCastleWorldState';
import { skyEvents } from '../../skyCastle/skyCastleEvents';
import { awakenSkyCrystal, countSkyPlumes, getSkyPlumes } from '../../skyInteriorShared';
import { KINGDOM_LANDMARKS, KINGDOM_MICRO_SPOTS } from '../../kingdomMap';
import {
  KINGDOM_NOTICES,
  claimKingdomChest,
  completeKingdomNotice,
  getKingdomWorldState,
  recordKingdomSignpost,
  recordKingdomVista,
  spendRoyalMedals,
  toggleSovereignAura,
  unlockSovereignAura,
} from '../../kingdom/kingdomWorldState';
import { kingdomEvents } from '../../kingdom/kingdomEvents';
import { HARBOUR_LANDMARKS } from '../../harbourMap';
import { DARK_CASTLE_LANDMARKS, DARK_CASTLE_MICRO_SPOTS } from '../../darkCastleMap';
import {
  ABYSSAL_SEALS_META,
  countAbyssalSeals,
  getAbyssalSeals,
  isAllSealsUnlocked,
  type AbyssalSealKey,
} from '../../darkInteriorShared';
import { awakenExcalibur, countRoyalCrests, getKingdomTimeMode, setKingdomTimeMode, type KingdomTimeMode } from '../../kingdomInteriorShared';
import { awakenVoyage, countMaritimeSeals } from '../../harbourInteriorShared';
import { DIGIMON_CATALOG, getDigimonById } from '../../digimonCatalog';
import { requestDigimonSprites } from '../../digiSpriteLoader';
import { sfx } from '../../../game/sfx';
import { gameStore } from '../../../game/store';
import { ROUTE_TRAINERS, TOWN_CITIZENS, MOVES_DB, resolveOverworldEncounterSpec } from '../../../game/pokemonRpgData';
import { townConfig, SPAWNABLE_TEMPLATES } from '../../townConfig';
import { getFoundHiddenPokeballs, HIDDEN_POKEBALL_ITEMS, markHiddenPokeballFound, SUMMIT_VISTA_POINT } from '../../world/townGeography';
import { findPocketLandmarkNear, getPocketLandmarkById } from '../../world/townPocketLandmarks';
import { isWanderingHumanNpc } from '../../npcWanderController';
import { buildOverworldCatchAction } from './shared';
import { handleLandmarkQuestsAndWestSea } from './townLandmarkQuests';
import { handleCoralCoastBoatsAndWhirlpool, handleCoralCoastLandmarks } from './coralCoastInteractions';

export function handleTownOverworldInteraction(engine: TownEngine, activeTarget: string | null): void {
    if (activeTarget && engine.promptWorldPortalById(activeTarget)) {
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

      if (engine.currentScene === 'digimon' && npc.id.startsWith('digi_npc_')) {
        const sealedCount = getUnlockedCitadelSeals().size;
        let title = `${npc.badge ? `${npc.badge} ` : ''}${npc.name}`;
        let body = npc.lines.join(' ');
        let actions: BubbleAction[] | undefined;

        if (npc.id === 'digi_npc_archivist') {
          const summary = getYggdrasilConvergenceSummary();
          body = `${body} Awakened Seals: ${sealedCount}/4 · Citadel Boss Wins: ${summary.totalBossWins} · Charms Forged: ${summary.totalCharmsForged}/12.`;
          actions = [
            {
              label: '🌋 Obsidian Citadel',
              onClick: () => engine.warpWithinScene(22, 37, 'Obsidian Dragon Citadel'),
            },
            {
              label: '🍃 Skywind Citadel',
              onClick: () => engine.warpWithinScene(78, 36, 'Skywind Aether Citadel'),
            },
            {
              label: '❄️ Frostspire Citadel',
              onClick: () => engine.warpWithinScene(23, 84, 'Frostspire Aurora Citadel'),
            },
            {
              label: '🏯 Celestia Citadel',
              onClick: () => engine.warpWithinScene(76, 83, 'Celestia Imperial Citadel'),
            },
            {
              label: '📖 Open DigiDex Showcase',
              onClick: () => {
                window.dispatchEvent(
                  new CustomEvent('digimon:open-modal', { detail: { mode: 'roster' } })
                );
              },
            },
          ];
        } else if (npc.id === 'digi_npc_vulcan') {
          actions = [
            {
              label: '🔥 Forge Ember Relic Charm (+30s Speed)',
              onClick: () => {
                sfx.heal();
                engine.callbacks.onRefill();
                engine.activateCoffeeBoost(30);
                engine.spawnFlyBurst(13, 37);
                window.dispatchEvent(
                  new CustomEvent('town:editor-toast', {
                    detail: '🔥 Tempered Ember Relic Charm! +30s Speed & 100% Stamina.',
                  })
                );
              },
            },
            {
              label: '🌳 Warp to File City Hub',
              onClick: () => engine.warpWithinScene(50, 53, 'File City Plaza'),
            },
          ];
        } else if (npc.id === 'digi_npc_zephyra') {
          actions = [
            {
              label: '🎈 Airship → Celestia Coral Pier',
              onClick: () => engine.warpWithinScene(85, 84, 'Celestia Coral Bay Pier'),
            },
            {
              label: '🌳 Shuttle → File City Hub',
              onClick: () => engine.warpWithinScene(50, 53, 'File City Plaza'),
            },
          ];
        } else if (npc.id === 'digi_npc_boreas') {
          actions = [
            {
              label: '☕ Drink Hot Polar Cocoa (+100% Stamina)',
              onClick: () => {
                sfx.heal();
                engine.callbacks.onRefill();
                engine.activateCoffeeBoost(20);
                engine.spawnFlyBurst(30, 83);
                window.dispatchEvent(
                  new CustomEvent('town:editor-toast', {
                    detail: '☕ Steaming Arctic Cocoa restored Stamina 100% (+20s Speed)!',
                  })
                );
              },
            },
            {
              label: '🌳 Warp → File City Hub',
              onClick: () => engine.warpWithinScene(50, 53, 'File City Plaza'),
            },
          ];
        } else if (npc.id === 'digi_npc_sakura') {
          actions = [
            {
              label: '🌸 Receive Sakura Blessing',
              onClick: () => {
                sfx.heal();
                engine.callbacks.onRefill();
                engine.spawnFlyBurst(65, 64);
                window.dispatchEvent(
                  new CustomEvent('town:editor-toast', {
                    detail: '🌸 Sakura petals refresh your spirit — Stamina 100%!',
                  })
                );
              },
            },
            {
              label: '⛵ Ferry → Skywind Sky Dock',
              onClick: () => engine.warpWithinScene(89, 27, 'Skywind Sky Dock'),
            },
          ];
        } else if (npc.id === 'digi_npc_angler') {
          const celSealOpen = isCitadelSealUnlocked('celestia-citadel');
          actions = [
            {
              label: '🎣 Cast Line at Coral Bay Pier',
              onClick: () => {
                const catches = [
                  'Golden Data-Koi',
                  'Coral Digi-Pearl',
                  'Rainbow Sea-Shell',
                  'Seadramon Scale',
                  'Sunken Bit-Coin',
                ];
                const haul = catches[Math.floor(Math.random() * catches.length)];
                sfx.confirm();
                engine.spawnFlyBurst(88, 84);
                gameStore.addMoney(60);
                const msg = `🎣 You reeled in a sparkling ${haul} from Coral Bay! (+₽60)`;
                window.dispatchEvent(new CustomEvent('town:editor-toast', { detail: msg }));
                engine.callbacks.onBubble?.('🎣 Coral Bay Catch!', msg);
              },
            },
            {
              label: celSealOpen
                ? '⛩️ Rowboat → Receive Sakura Islet Blessing'
                : '🧭 Visit Northern Sakura Warp Seal',
              onClick: () => {
                if (celSealOpen) {
                  sfx.heal();
                  engine.callbacks.onRefill();
                  engine.activateCoffeeBoost(30);
                  engine.spawnFlyBurst(91, 86);
                  const msg =
                    '⛩️ You row the timber wasen along the floating sea-lanterns to Sakura Islet Shrine and return with a 30s Ocean Tailwind Blessing (+100% Stamina)!';
                  window.dispatchEvent(new CustomEvent('town:editor-toast', { detail: msg }));
                  engine.callbacks.onBubble?.('⛵ Sakura-Atoll Voyage!', msg);
                } else {
                  engine.warpWithinScene(72, 62, 'Celestia Northern Warp Seal');
                }
              },
            },
            {
              label: '⛵ Ferry → Skywind Sky Dock',
              onClick: () => engine.warpWithinScene(89, 27, 'Skywind Sky Dock'),
            },
          ];
        } else if (npc.id === 'digi_npc_sentinel') {
          actions = [
            {
              label: '🌳 Escort → File City Hub',
              onClick: () => engine.warpWithinScene(50, 53, 'File City Plaza'),
            },
            {
              label: '🏰 Escort → Royal Kingdom Gate',
              onClick: () => engine.warpWithinScene(50, 91, 'Royal Kingdom Gate'),
            },
          ];
        } else if (npc.id === 'digi_npc_dark_guard') {
          actions = [
            {
              label: '🌳 Escort → File City Hub',
              onClick: () => engine.warpWithinScene(50, 53, 'File City Plaza'),
            },
            {
              label: '🌋 Escort → Obsidian Citadel',
              onClick: () => engine.warpWithinScene(22, 36, 'Obsidian Dragon Citadel'),
            },
            {
              label: '❄️ Escort → Frostspire Citadel',
              onClick: () => engine.warpWithinScene(23, 83, 'Frostspire Aurora Citadel'),
            },
          ];
        } else if (npc.id === 'digi_npc_sky_herald') {
          actions = [
            {
              label: '🌳 Escort → File City Hub',
              onClick: () => engine.warpWithinScene(50, 53, 'File City Plaza'),
            },
            {
              label: '🍃 Escort → Skywind Citadel',
              onClick: () => engine.warpWithinScene(78, 35, 'Skywind Aether Citadel'),
            },
            {
              label: '🌸 Escort → Celestia Sanctuary',
              onClick: () => engine.warpWithinScene(76, 82, 'Celestia Imperial Sanctuary'),
            },
          ];
        }

        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(title, body, actions);
        } else {
          engine.callbacks.onDialogue(title, [body]);
        }
        engine.wake();
        return;
      }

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

      if (activeTarget === 'roaming-celebi' || (!activeTarget && engine.rpgOverworld.isRoamingCelebiAt(fx, fy))) {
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

      if (handleLandmarkQuestsAndWestSea(engine, fx, fy, activeTarget)) {
        return;
      }

      if (handleCoralCoastLandmarks(engine, fx, fy, activeTarget)) {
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
            label: '⚒️ Enter Obsidian Ember Forge (/forge)',
            href: '/forge',
          },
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
          const text = `Current coastal report: ${atmoLabel}! Waxed surfboards line the bamboo rack. Step inside the Alola Surf Shack for Mantine Surf, Beach Volleyball, Shell Bell crafting & Surf Kahuna Kai 3v3!`;
          const actions: BubbleAction[] = [
            {
              label: '🏄 Enter Alola Surf Shack (/surf-shack)',
              href: '/surf-shack',
            },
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
                label: '⛩️ Enter Sacred Ilex Shrine (/shrine)',
                href: '/shrine',
              },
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
                label: '⚒️ Enter Obsidian Ember Forge (/forge)',
                href: '/forge',
              },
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
                label: '⚒️ Enter Obsidian Ember Forge (/forge)',
                href: '/forge',
              },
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

    if (engine.currentScene === 'digimon') {
      const hitMon = DIGI_MONUMENTS.find(
        (m) => fx >= m.x && fx < m.x + m.w && fy >= m.y && fy < m.y + m.h
      );
      if (hitMon) {
        if (hitMon.id === 'holy_onsen') {
          sfx.heal();
          engine.callbacks.onRefill();
          engine.activateCoffeeBoost(25);
          engine.spawnFlyBurst(83, 62);
          const title = '🌸 Sakura Cedar Hot-Spring Onsen ♨️';
          const text =
            'Steaming mineral spring water scented with falling cherry blossoms restores all fatigue! Stamina refilled 100% with tranquil Onsen warmth (+25s Speed).';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'holy_spirit_bell') {
          sfx.select();
          engine.spawnFlyBurst(60, 78);
          const title = '🔔 Sacred Celestia Spirit Bell';
          const text =
            'GONG—! A clear, soothing bronze resonance echoes across Native Forest, blessing nearby Digimon companions with calm harmony.';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'holy_chozuya') {
          sfx.heal();
          engine.callbacks.onRefill();
          const title = '💧 Chozuya Purification Pavilion';
          const text =
            'You ladle crystal-clear highland spring water over your hands in peaceful Shinto tradition before ascending to Celestia Citadel! Energy refreshed.';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'holy_ema_board') {
          sfx.select();
          const wishes = [
            '“May my Digimon partner grow strong & loyal beneath Yggdrasil’s canopy!”',
            '“Peaceful tides around Coral Bay and endless inspiration for new adventures.”',
            '“Seeking the legendary hidden Warp Seal behind Celestia Imperial Citadel...”',
            '“Wishing safe skies for Wind Sanctuary tamers and cozy Onsen evenings!”',
            '“Zero bugs in production, smooth 60 FPS exploration across every File Island biome!”',
          ];
          const chosen = wishes[Math.floor(Date.now() / 1000) % wishes.length];
          const title = '🪵 Celestia Ema Wish Board';
          const text = `Colorful wooden wish plaques sway softly in the forest breeze. You read one ribboned plaque: ${chosen}`;
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'holy_egg_nursery') {
          sfx.select();
          const title = '🥚 Native Forest Digi-Egg Nursery';
          const text = `Colorful Digi-Eggs rest inside warm cushioned cradles beneath woven bunting flags. (${DIGIMON_CATALOG.length} registered Digimon species Tier 1–4 are cataloged in DigiDex!)`;
          const actions: BubbleAction[] = [
            {
              label: '📖 Open DigiDex Showcase',
              onClick: () => {
                window.dispatchEvent(
                  new CustomEvent('digimon:open-modal', { detail: { mode: 'roster' } })
                );
              },
            },
          ];
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text, actions);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'holy_koi_pond') {
          sfx.select();
          const title = '🐟 Golden Koi Sanctuary Pond';
          const text =
            'Vibrant crimson-and-gold koi glide beneath blooming sakura lotuses fed by a bamboo shishi-odoshi spring.';
          const actions: BubbleAction[] = [
            {
              label: '✨ Feed Golden Koi (Heal + ₽30)',
              onClick: () => {
                sfx.heal();
                engine.callbacks.onRefill();
                engine.spawnFlyBurst(64, 85);
                gameStore.addMoney(30);
                window.dispatchEvent(
                  new CustomEvent('town:editor-toast', {
                    detail: '🐟 The Golden Koi leap happily in crystal ripples! Stamina 100% & +₽30!',
                  })
                );
              },
            },
          ];
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text, actions);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'holy_bench_s' || hitMon.id === 'holy_bench_e') {
          sfx.heal();
          engine.callbacks.onRefill();
          const title =
            hitMon.id === 'holy_bench_e'
              ? '🪑 East Bamboo Cliff Rest Bench'
              : '🪑 Celestia Courtyard Rest Bench';
          const text =
            hitMon.id === 'holy_bench_e'
              ? 'You pause beside the bamboo grove listening to coastal waterfalls & cherry blossoms! Party stamina restored 100%.'
              : 'You rest peacefully among drifting sakura petals beside Celestia’s Zen Garden & Koi Pond! Party stamina restored 100%.';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'holy_zen_garden') {
          sfx.select();
          const title = '🪨 Karesansui Zen Rock Garden';
          const text =
            'Crisply raked pale gravel ripples around three mossy granite stones at the foot of the Grand Staircase, inviting quiet reflection.';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'holy_conch_shrine') {
          sfx.select();
          const title = '🐚 Tidal Conch Pearl Shrine';
          const text =
            'Twin tiki flames flicker beside a luminous marine pearl listening to the gentle waves rolling along Coral Bay Pier.';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'cryo_hotspring') {
          sfx.heal();
          engine.callbacks.onRefill();
          engine.activateCoffeeBoost(25);
          engine.spawnFlyBurst(17, 59);
          const title = '♨️ Arctic Geothermal Hot Spring';
          const text =
            'Steaming crystal-blue mineral water melts away polar frostbite beneath snow-dusted boulders! Stamina restored 100% with arctic geothermal warmth (+25s Speed).';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'cryo_frost_cabin') {
          sfx.heal();
          engine.callbacks.onRefill();
          const title = '🪵 Cozy Nordic Timber Lodge';
          const text =
            'Crackling pinewood in the hearth & a steaming mug of spiced cocoa warm you to the core! Stamina refilled.';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'cryo_lighthouse') {
          sfx.select();
          const title = '🗼 Aurora Polar Lighthouse';
          const text =
            'Its golden-cyan Fresnel beam sweeps safely across ice-floe shipping lanes. Keeper’s Log: “Seek the glowing Warp Seal behind Frostspire Cathedral to reach the SW Offshore Islet.”';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'cryo_crystal_grotto') {
          sfx.select();
          const title = '💎 Singing Ice Crystal Grotto';
          const text =
            'Amethyst & sapphire mineral spires resonate like cathedral chimes whenever polar winds brush the cavern arch.';
          const actions: BubbleAction[] = [
            {
              label: '📖 Open DigiDex Showcase',
              onClick: () => {
                window.dispatchEvent(
                  new CustomEvent('digimon:open-modal', { detail: { mode: 'roster' } })
                );
              },
            },
          ];
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text, actions);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'cryo_aurora_sundial') {
          sfx.select();
          const hr = new Date().getHours();
          const aurText =
            hr >= 18 || hr < 6
              ? 'Violet-emerald Aurora ribbons dance overhead while the crystal gnomon hums with starlight!'
              : 'Sunbeams refract crisp polar rainbows off all eight golden cardinal inlays.';
          const title = '🧭 Aurora Star-Compass Sundial';
          const text = `Carved at the foot of Frostspire’s Grand Staircase. ${aurText}`;
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'cryo_igloo') {
          sfx.select();
          const title = '🧊 Polar Explorer Igloo';
          const text =
            'Inside the glowing snow-dome sit wool blankets, aurora star charts, and sketches of Freezeland Ice Digimon.';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'cryo_snowman_1' || hitMon.id === 'cryo_snowman_2') {
          sfx.select();
          const title = '⛄ Cheerful Freezeland Snowman';
          const text =
            'A freshly rolled snowman in a crimson knit scarf watches tamers skate beside the frozen pond and aurora plaza!';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'city_healing_fountain') {
          sfx.heal();
          gameStore.healAllParty();
          engine.callbacks.onRefill();
          engine.activateCoffeeBoost(25);
          const flask = claimWellspringFlask();
          if (flask.claimed) {
            gameStore.addBagItem('fresh_water', 1);
          }
          triggerYggdrasilRootPulse('#38bdf8');
          engine.spawnFlyBurst(46, 53);
          const title = '⛲ Yggdrasil Living-Sap Wellspring';
          const text = flask.claimed
            ? 'Golden-turquoise sanctuary waters fed by Yggdrasil restored 100% Party HP & Stamina (+25s Speed) and filled +1 Fresh Water in your Bag!'
            : 'Golden-turquoise sanctuary waters fed by World Tree Yggdrasil restored 100% Party HP & Stamina (+25s Speed)!';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'city_quest_board') {
          sfx.select();
          const summary = getYggdrasilConvergenceSummary();
          const marks = (id: DigiCitadelSealId, label: string) =>
            `${isCitadelSealUnlocked(id) ? '✅' : '⬜'} ${label}`;
          const title = '🧭 Yggdrasil 4-Citadel Waystone Shrine';
          const text = `Awakened Seals (${summary.sealsUnlocked}/4): ${marks('inferno-citadel', 'Obsidian')} · ${marks('zephyr-citadel', 'Skywind')} · ${marks('frost-citadel', 'Frostspire')} · ${marks('celestia-citadel', 'Celestia')}. Trial Wins: ${summary.totalBossWins} · Charms: ${summary.totalCharmsForged}/12. Choose a Citadel warp below:`;
          const actions: BubbleAction[] = YGGDRASIL_CITADEL_LINKS.map((link) => ({
            label: `${link.emoji} Warp: ${link.name.split(' ')[0]}`,
            onClick: () => engine.warpWithinScene(link.warpX, link.warpY, link.name),
          }));
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text, actions);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'city_farm_plot') {
          const harvest = harvestYggdrasilOrchard();
          engine.callbacks.onRefill();
          engine.activateCoffeeBoost(25);
          engine.spawnFlyBurst(43, 44);
          const title = '🍎 Yggdrasil Sacred Digi-Orchard';
          let text: string;
          if (harvest.ok) {
            sfx.catchSuccess();
            gameStore.addBagItem(harvest.crop.bagKey, 1);
            gameStore.addMoney(60);
            gameStore.addBp(1);
            text = `Harvested ${harvest.crop.emoji} +1 ${harvest.crop.name}, +₽60 & +1 BP! Stamina restored 100% (+25s Speed). (${harvest.state.dailyHarvestCount}/${YGGDRASIL_DAILY_HARVEST_LIMIT} daily harvests used)`;
          } else {
            sfx.heal();
            text = `Today's ${YGGDRASIL_DAILY_HARVEST_LIMIT}/${YGGDRASIL_DAILY_HARVEST_LIMIT} Digi-Orchard harvests are complete — resting beneath the root conservatory still restores 100% Stamina (+25s Speed)!`;
          }
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'city_training_ring') {
          sfx.select();
          const title = '⚔️ Yggdrasil Aether Holo-Sparring Dais';
          const text =
            'Run a live Companion Sparring Drill (+₽80, +3 BP, 3×/day) or leap directly into one of File Island’s 4 Citadel Boss Trials:';
          const actions: BubbleAction[] = [
            {
              label: '⚔️ Companion Sparring Drill (+₽80, +3 BP)',
              onClick: () => {
                const res = completeYggdrasilSparDrill();
                engine.spawnFlyBurst(57, 44);
                engine.activateCoffeeBoost(30);
                if (res.ok) {
                  sfx.catchSuccess();
                  gameStore.addMoney(80);
                  gameStore.addBp(3);
                  window.dispatchEvent(
                    new CustomEvent('town:editor-toast', {
                      detail: `⚔️ Sparring Drill clear! +₽80, +3 BP & +30s Speed (${res.state.dailySparCount}/${YGGDRASIL_DAILY_SPAR_LIMIT} today)`,
                    })
                  );
                } else {
                  sfx.confirm();
                  window.dispatchEvent(
                    new CustomEvent('town:editor-toast', {
                      detail: '⚔️ Practice sparring complete! (+30s Speed — 3/3 daily bounty reached)',
                    })
                  );
                }
              },
            },
            { label: '🌋 Enter Obsidian Trial', href: '/digimon/obsidian' },
            { label: '🍃 Enter Skywind Trial', href: '/digimon/skywind' },
            { label: '❄️ Enter Frostspire Trial', href: '/digimon/frostspire' },
            { label: '🏯 Enter Celestia Trial', href: '/digimon/celestia' },
          ];
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text, actions);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        const matchedPylon = YGGDRASIL_CITADEL_LINKS.find((l) => l.pylonId === hitMon.id);
        if (matchedPylon) {
          sfx.select();
          const sealOpen = isCitadelSealUnlocked(matchedPylon.id);
          const title = `${matchedPylon.emoji} ${matchedPylon.name} Obelisk`;
          const text = `Resonance Pillar linked to ${matchedPylon.name} (${sealOpen ? '✅ SEAL AWAKENED' : '🔒 SEAL DORMANT'}). Guardians: ${matchedPylon.guardians}.`;
          const actions: BubbleAction[] = [
            { label: `🚪 Enter ${matchedPylon.short} Citadel`, href: matchedPylon.route },
            {
              label: `🧭 Warp to ${matchedPylon.short} Overworld`,
              onClick: () => engine.warpWithinScene(matchedPylon.warpX, matchedPylon.warpY, matchedPylon.name),
            },
          ];
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text, actions);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'city_sapling_sw' || hitMon.id === 'city_sapling_se') {
          sfx.select();
          const summary = getYggdrasilConvergenceSummary();
          const title = '🌱 Sacred Yggdrasil Root Sapling';
          const text =
            `A golden-barked offshoot of World Tree Yggdrasil (${summary.sealsUnlocked}/4 Citadel Seals resonating) spilling healing spirit-dew over Mirror Lake’s edge.`;
          const actions: BubbleAction[] = [
            {
              label: '✨ Receive Root-Dew Blessing (Heal + 20s Speed)',
              onClick: () => {
                sfx.heal();
                engine.callbacks.onRefill();
                engine.activateCoffeeBoost(20);
                triggerYggdrasilRootPulse('#4ade80');
                recordYggdrasilPulse();
                engine.spawnFlyBurst(hitMon.x + 1, hitMon.y + 1);
                window.dispatchEvent(
                  new CustomEvent('town:editor-toast', {
                    detail: '🌱 Yggdrasil Root-Dew Blessing restored 100% Stamina (+20s Speed)!',
                  })
                );
              },
            },
            {
              label: '🌳 Warp to Yggdrasil Root Shrine',
              onClick: () => engine.warpWithinScene(50, 52, 'Yggdrasil Root Shrine'),
            },
          ];
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text, actions);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'city_lily_sw' || hitMon.id === 'city_lily_se') {
          sfx.select();
          const title = '🪷 Sanctuary Crystal Lotus Pool';
          const text =
            'Clear Mirror Lake spring water nourishes blooming crystal lotuses beside Yggdrasil’s southern courtyard.';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'city_bench_s' || hitMon.id === 'city_bench_se') {
          sfx.heal();
          engine.callbacks.onRefill();
          const title = '🪑 File City Sanctuary Bench';
          const text =
            'You rest peacefully beneath Yggdrasil’s glowing canopy above Mirror Lake! Party stamina restored 100%.';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'causeway_bench_w' || hitMon.id === 'causeway_bench_e') {
          sfx.heal();
          engine.callbacks.onRefill();
          const title = '🪑 Royal Causeway Rest Bench';
          const text =
            'You take a peaceful breather beside the sunlit flower beds along the South Drawbridge overlooking Mirror Bay! Stamina refilled 100%.';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'flame_obsidian_forge') {
          sfx.heal();
          engine.callbacks.onRefill();
          engine.activateCoffeeBoost(25);
          engine.spawnFlyBurst(13, 37);
          const title = '⚒️ Mount Infinity Volcanic Blacksmith Foundry';
          const text =
            'White-hot magma bellows roar inside the basalt smelter while tempered blades gleam beside the anvil! Stamina restored 100% with forged vigor (+25s Speed).';
          const actions: BubbleAction[] = [
            {
              label: '🔥 Temper Ember Charm (+25s Speed)',
              onClick: () => {
                sfx.heal();
                engine.activateCoffeeBoost(25);
                engine.spawnFlyBurst(13, 37);
                window.dispatchEvent(
                  new CustomEvent('town:editor-toast', {
                    detail: '🔥 Ember Charm tempered at the Foundry! (+25s Speed)',
                  })
                );
              },
            },
          ];
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text, actions);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'flame_caldera_pool') {
          sfx.select();
          engine.spawnFlyBurst(32, 14);
          const title = '🌋 Bubbling Magma Caldera Crater';
          const text =
            'Golden magma churns deep inside charred basalt ledges, feeding volcanic heat up into the Dragon Crown Spire.';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'flame_dragon_skull') {
          sfx.select();
          const title = '🐉 Ancient Dragon-Skull Relic Altar';
          const text =
            'Blazing amber sockets gaze across the north volcanic plateau—an ancestral shrine honoring Fire & Dragon Digimon champions.';
          const actions: BubbleAction[] = [
            {
              label: '📖 Open DigiDex Showcase',
              onClick: () => {
                window.dispatchEvent(
                  new CustomEvent('digimon:open-modal', { detail: { mode: 'roster' } })
                );
              },
            },
          ];
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text, actions);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'flame_trial_crucible') {
          sfx.select();
          engine.spawnFlyBurst(17, 42);
          const title = '🔥 Obsidian Flame Trial Crucible';
          const text =
            'An ancient basalt sparring ring inlaid with blazing rune embers—test your courage before challenging Obsidian Dragon Citadel!';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'flame_fang_w' || hitMon.id === 'flame_fang_e') {
          sfx.select();
          const title = '🦴 Colossal Dragon-Fang Archway';
          const text =
            'Giant fossilized dragon tusks frame the caldera flank. Traveler’s Note: “Check behind Obsidian Dragon Citadel to awaken the hidden NW Offshore Islet Warp Seal.”';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'zephyr_wind_fountain') {
          sfx.heal();
          engine.callbacks.onRefill();
          engine.activateCoffeeBoost(25);
          engine.spawnFlyBurst(86, 38);
          const title = '⛲ Crystal Wind Fountain Plaza';
          const text =
            'Sparkling aquamarine jets mist the alabaster terrace with brisk mountain Tailwind! Stamina restored 100% with Tailwind agility (+25s Speed).';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'zephyr_observatory') {
          sfx.select();
          const title = '🔭 Alabaster Sky-Observatory';
          const text =
            'Brass spyglasses chart high-altitude jetstreams toward Sky Castle & the NE Offshore Islet. Skykeeper’s Note: “Awaken the hidden Warp Seal behind Skywind Citadel!”';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'zephyr_harp_arch') {
          sfx.select();
          engine.spawnFlyBurst(66, 21);
          const title = '🎵 Aeolian Wind-Harp Archway';
          const text =
            'Golden strings vibrate in shimmering chords as mountain breezes drift through the ivory arch, calming nearby Wind & Angel Digimon.';
          const actions: BubbleAction[] = [
            {
              label: '📖 Open DigiDex Showcase',
              onClick: () => {
                window.dispatchEvent(
                  new CustomEvent('digimon:open-modal', { detail: { mode: 'roster' } })
                );
              },
            },
          ];
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text, actions);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'zephyr_pavilion_ne') {
          sfx.select();
          engine.spawnFlyBurst(89, 20);
          const title = '🎐 Wind Chime Gazebo';
          const text =
            'Delicate golden crystal tubes chime softly under the turquoise cupola overlooking the observatory terrace.';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'zephyr_wind_compass') {
          sfx.select();
          const title = '🧭 Zephyr Wind-Rose Compass';
          const text =
            'Eight turquoise & gold directional points align with the moored Sky-Airship at the eastern marble dock—clear skies for departure!';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'zephyr_picnic_terrace') {
          sfx.heal();
          engine.callbacks.onRefill();
          const title = '⛱️ Sunlit Wind-Terrace Patio';
          const text =
            'A breezy spot beneath the striped turquoise parasol with chilled mint-herbal tea! Stamina refilled.';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
        if (hitMon.id === 'zephyr_windmill_nw' || hitMon.id === 'zephyr_windmill_e') {
          sfx.select();
          const title = '🌬️ Zephyr Alpine Windmill';
          const text =
            'Broad timber-and-linen sails spin tirelessly at high altitude, powering Skywind Sanctuary with crisp renewable air currents.';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
          return;
        }
      }

      const nearbySeal = DIGI_SECRET_WARP_CIRCLES.find(
        (s) =>
          Math.hypot(engine.playerPos.x - s.x, engine.playerPos.y - s.y) <= 1.5 ||
          Math.hypot(fx - s.x, fy - s.y) <= 1.5
      );
      if (nearbySeal) {
        const sealUnlocked = isCitadelSealUnlocked(nearbySeal.citadelId);
        const title = `🌀 ${nearbySeal.name}`;
        if (!sealUnlocked) {
          sfx.select();
          const text =
            'This dormant runic warp circle links to the offshore Corner Islet! Inspect the front threshold of this Citadel and click "Awaken Elemental Seal" to ignite its beacon.';
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
        } else {
          sfx.heal();
          engine.callbacks.onRefill();
          engine.activateCoffeeBoost(30);
          engine.spawnFlyBurst(nearbySeal.x, nearbySeal.y);
          const text = `Awakened elemental energy surges from the offshore Corner Islet (${nearbySeal.isletX}, ${nearbySeal.isletY}) across the stepping stones! Granted Corner Islet Relic Blessing (+30s Speed & 100% Stamina).`;
          const actions: BubbleAction[] = [
            {
              label: '🌳 Warp Back to File City Plaza',
              onClick: () => engine.warpWithinScene(50, 53, 'File City Plaza'),
            },
          ];
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text, actions);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
        }
        engine.wake();
        return;
      }

      const isAtNeSkyAirship =
        (fx === 95 && fy >= 26 && fy <= 28) ||
        (engine.playerPos.x === 94 &&
          engine.playerPos.y >= 26 &&
          engine.playerPos.y <= 28 &&
          fx >= 94);
      if (isAtNeSkyAirship) {
        const sealOpen = isCitadelSealUnlocked('zephyr-citadel');
        sfx.select();
        engine.spawnFlyBurst(95, 27);
        const title = '🎈 Skywind Aether Airship Dock';
        const body = `The Skywind Observatory Dirigible bobs beside East Sky Dock (94, 27), moored with a brass gangplank and emerald wind pennant. ${
          sealOpen
            ? 'Skywind’s Aether Seal is AWAKENED — high-altitude jetstreams hum along the rigging!'
            : 'Skykeeper’s Note: “Awaken Skywind Citadel’s Elemental Seal to boost upper-air routes!”'
        }`;
        const actions: BubbleAction[] = [
          {
            label: '⛩️ Voyage → Celestia Coral Bay Pier',
            onClick: () => engine.warpWithinScene(85, 84, 'Celestia Coral Bay Pier'),
          },
          {
            label: '🌬️ Aether Tailwind Blessing (+30s Speed)',
            onClick: () => {
              sfx.heal();
              engine.callbacks.onRefill();
              engine.activateCoffeeBoost(30);
              engine.spawnFlyBurst(94, 27);
              window.dispatchEvent(
                new CustomEvent('town:editor-toast', {
                  detail: '🌬️ Aether Tailwind fills your sails! +30s Speed & 100% Stamina.',
                })
              );
            },
          },
          {
            label: '🍃 Shuttle → Skywind Citadel Plaza',
            onClick: () => engine.warpWithinScene(78, 36, 'Skywind Aether Citadel'),
          },
          {
            label: '🌳 Express → File City Hub',
            onClick: () => engine.warpWithinScene(50, 53, 'File City Plaza'),
          },
        ];
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(title, body, actions);
        } else {
          engine.callbacks.onDialogue(title, [body]);
        }
        engine.wake();
        return;
      }

      const isAtSeWasenFerry =
        (fx === 91 && fy >= 83 && fy <= 84) ||
        (engine.playerPos.x === 90 &&
          engine.playerPos.y >= 83 &&
          engine.playerPos.y <= 84 &&
          fx >= 90);
      if (isAtSeWasenFerry) {
        const celSealOpen = isCitadelSealUnlocked('celestia-citadel');
        sfx.select();
        engine.spawnFlyBurst(91, 84);
        const title = '⛵ Celestia Coral Bay Wasen Ferry';
        const body = `A crimson-and-cedar festival wasen ferry sways calmly beside Coral Bay Pier (90, 84), bound along the floating sea-lanterns toward Sakura-Atoll Islet. ${
          celSealOpen
            ? 'Celestia’s Imperial Seal is AWAKENED — warm shrine lantern light guides every voyage!'
            : 'Sakura Shrine Note: “Awaken Celestia Citadel’s Elemental Seal to unlock the Sakura-Atoll Blessing voyage!”'
        }`;
        const actions: BubbleAction[] = [
          {
            label: celSealOpen
              ? '⛩️ Row Wasen → Sakura-Atoll Blessing (+30s Speed)'
              : '🧭 Visit Celestia Northern Warp Seal',
            onClick: () => {
              if (celSealOpen) {
                sfx.heal();
                engine.callbacks.onRefill();
                engine.activateCoffeeBoost(30);
                engine.spawnFlyBurst(92, 85);
                const msg =
                  '⛩️ You glide along the floating sea-lanterns to Sakura-Atoll Shrine and return refreshed (+30s Speed & 100% Stamina)!';
                window.dispatchEvent(new CustomEvent('town:editor-toast', { detail: msg }));
                engine.callbacks.onBubble?.('⛵ Sakura-Atoll Voyage!', msg);
              } else {
                engine.warpWithinScene(72, 62, 'Celestia Northern Warp Seal');
              }
            },
          },
          {
            label: '🎈 Sail → Skywind Aether Sky Dock',
            onClick: () => engine.warpWithinScene(91, 27, 'Skywind Sky Dock'),
          },
          {
            label: '🎣 Cast Line from Pier Tip (+₽60)',
            onClick: () => {
              const catches = [
                'Golden Data-Koi',
                'Coral Digi-Pearl',
                'Rainbow Sea-Shell',
                'Seadramon Scale',
                'Sunken Bit-Coin',
              ];
              const haul = catches[Math.floor(Math.random() * catches.length)];
              sfx.confirm();
              engine.spawnFlyBurst(91, 84);
              gameStore.addMoney(60);
              const msg = `🎣 You reeled in a sparkling ${haul} off Coral Bay Pier! (+₽60)`;
              window.dispatchEvent(new CustomEvent('town:editor-toast', { detail: msg }));
              engine.callbacks.onBubble?.('🎣 Coral Bay Catch!', msg);
            },
          },
          {
            label: '🏯 Return → Celestia Citadel Steps',
            onClick: () => engine.warpWithinScene(76, 83, 'Celestia Imperial Citadel'),
          },
        ];
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(title, body, actions);
        } else {
          engine.callbacks.onDialogue(title, [body]);
        }
        engine.wake();
        return;
      }
    }

    // 1b. Check World Map Portals (standing on or facing a portal gate)
    if (engine.tryInteractWorldPortal(fx, fy)) {
      return;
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
        if (s.id === 'yggdrasil-world-tree' && engine.currentScene === 'digimon') {
          return (
            fx >= DIGI_YGGDRASIL.x &&
            fx < DIGI_YGGDRASIL.x + DIGI_YGGDRASIL.w &&
            fy >= DIGI_YGGDRASIL.y &&
            fy < DIGI_YGGDRASIL.y + DIGI_YGGDRASIL.h
          );
        }
        if (engine.currentScene === 'digimon') {
          const citadelBoxes: ReadonlyArray<{ id: string; x: number; y: number; w: number; h: number }> = [
            DIGI_INFERNO_CITADEL,
            DIGI_ZEPHYR_CITADEL,
            DIGI_FROST_PALACE,
            DIGI_CELESTIA_CITADEL,
          ];
          const matchedCitadel = citadelBoxes.find(
            (c) => s.id === c.id && fx >= c.x && fx < c.x + c.w && fy >= c.y && fy < c.y + c.h
          );
          if (matchedCitadel) return true;
        }
        return s.x === fx && s.y === fy;
      });
    if (sign) {
      sfx.select();
      if (
        sign.id === 'inferno-citadel' ||
        sign.id === 'zephyr-citadel' ||
        sign.id === 'frost-citadel' ||
        sign.id === 'celestia-citadel'
      ) {
        const sealId = sign.id as DigiCitadelSealId;
        const unlocked = isCitadelSealUnlocked(sealId);
        const body = `${sign.lines.join(' ')} ${
          unlocked
            ? 'Hidden Rear Teleportation Circle is AWAKENED — glowing stepping-stones link this peninsula to the offshore Corner Islet!'
            : 'Awaken this Citadel’s Elemental Seal to ignite the hidden warp circle behind the Keep & reveal the beacon toward the Corner Islet.'
        }`;
        const actions: BubbleAction[] = [];
        if (sign.id === 'celestia-citadel') {
          actions.push({
            label: '🏯 Enter Celestia Imperial Citadel',
            onClick: () => {
              sfx.door();
              if (typeof sessionStorage !== 'undefined') {
                sessionStorage.setItem(
                  'digimon:respawn',
                  `${DIGI_CELESTIA_CITADEL.interactX},${DIGI_CELESTIA_CITADEL.interactY},down`
                );
              }
              engine.callbacks.onNavigate('/digimon/celestia');
            },
          });
        }
        if (sign.id === 'frost-citadel') {
          actions.push({
            label: '❄️ Enter Frostspire Aurora Citadel',
            onClick: () => {
              sfx.door();
              if (typeof sessionStorage !== 'undefined') {
                sessionStorage.setItem(
                  'digimon:respawn',
                  `${DIGI_FROST_PALACE.interactX},${DIGI_FROST_PALACE.interactY},down`
                );
              }
              engine.callbacks.onNavigate('/digimon/frostspire');
            },
          });
        }
        if (sign.id === 'inferno-citadel') {
          actions.push({
            label: '🔥 Enter Obsidian Dragon Citadel',
            onClick: () => {
              sfx.door();
              if (typeof sessionStorage !== 'undefined') {
                sessionStorage.setItem(
                  'digimon:respawn',
                  `${DIGI_INFERNO_CITADEL.interactX},${DIGI_INFERNO_CITADEL.interactY},down`
                );
              }
              engine.callbacks.onNavigate('/digimon/obsidian');
            },
          });
        }
        if (sign.id === 'zephyr-citadel') {
          actions.push({
            label: '🍃 Enter Skywind Aether Citadel',
            onClick: () => {
              sfx.door();
              if (typeof sessionStorage !== 'undefined') {
                sessionStorage.setItem(
                  'digimon:respawn',
                  `${DIGI_ZEPHYR_CITADEL.interactX},${DIGI_ZEPHYR_CITADEL.interactY},down`
                );
              }
              engine.callbacks.onNavigate('/digimon/skywind');
            },
          });
        }
        if (!unlocked) {
          actions.push({
            label: '✨ Awaken Elemental Seal',
            onClick: () => {
              unlockCitadelSeal(sealId);
              sfx.select();
              engine.wake();
              engine.callbacks.onBubble?.(
                sign.name,
                'Elemental Seal awakened! Check behind the Citadel — the ancient warp circle and corner-islet beacon are now glowing!',
                undefined
              );
            },
          });
        }
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(sign.name, body, actions.length ? actions : undefined);
        } else {
          engine.callbacks.onDialogue(sign.name, [body]);
        }
        engine.wake();
        return;
      }
      if (sign.id === 'yggdrasil-world-tree') {
        const placedDigi = townConfig.getBuildings().filter((b) => b.kind === 'digimon' && !b.hidden);
        const summary = getYggdrasilConvergenceSummary();
        const blessCheck = new Date().toISOString().slice(0, 10);
        const hubLive = loadYggdrasilState();
        const blessedToday = hubLive.lastBlessingDate === blessCheck;
        const liveText = `WORLD TREE YGGDRASIL — Sovereign Great Tree at File City (50, 50). Seals: ${summary.sealsUnlocked}/4${summary.convergenceActive ? ' (★ GRAND CONVERGENCE ACTIVE)' : ''} · Trial Wins: ${summary.totalBossWins} · Charms: ${summary.totalCharmsForged}/12 · ${placedDigi.length} placed / ${DIGIMON_CATALOG.length} catalog Digimon.`;
        const yggActions: BubbleAction[] = [
          {
            label: blessedToday ? '✨ Emit Golden Root Pulse' : '✨ Commune: Daily Blessing (+₽200, +5 BP)',
            onClick: () => {
              const res = claimYggdrasilBlessing();
              triggerYggdrasilRootPulse('#fde047');
              engine.spawnFlyBurst(50, 51);
              if (res.claimed) {
                sfx.catchSuccess();
                gameStore.healAllParty();
                gameStore.addMoney(200);
                gameStore.addBp(5);
                gameStore.addBagItem('heart_scale', 1);
                if (res.convergenceBonus) {
                  gameStore.addBagItem('star_piece', 1);
                }
                engine.callbacks.onRefill();
                engine.activateCoffeeBoost(45);
                window.dispatchEvent(
                  new CustomEvent('town:editor-toast', {
                    detail: res.convergenceBonus
                      ? '✨ Yggdrasil Grand Blessing! +₽200, +5 BP, +1 Heart Scale, +1 Star Piece & 100% Heal!'
                      : '✨ Yggdrasil Daily Blessing! +₽200, +5 BP, +1 Heart Scale, 100% Heal & +45s Speed!',
                  })
                );
              } else {
                sfx.confirm();
                recordYggdrasilPulse();
                window.dispatchEvent(
                  new CustomEvent('town:editor-toast', {
                    detail: '🌳 Yggdrasil sent a Golden Cyber-Root Pulse across File City Sanctuary!',
                  })
                );
              }
            },
          },
          {
            label: '🌊 Trigger Teal Resonance Wave',
            onClick: () => {
              sfx.confirm();
              recordYggdrasilPulse();
              triggerYggdrasilRootPulse('#67e8f9');
              engine.spawnFlyBurst(50, 51);
            },
          },
          {
            label: '📖 Open DigiDex Showcase',
            onClick: () => {
              window.dispatchEvent(new CustomEvent('digimon:open-modal', { detail: { mode: 'roster' } }));
            },
          },
          {
            label: '🛠️ Open Town Editor (E)',
            onClick: () => window.dispatchEvent(new CustomEvent('town:toggle-editor')),
          },
        ];
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(sign.name, liveText, yggActions);
        } else {
          engine.callbacks.onDialogue(sign.name, [liveText]);
        }
        engine.wake();
        return;
      }
      if (sign.id === 'digidex-console') {
        const placedDigi = townConfig.getBuildings().filter((b) => b.kind === 'digimon' && !b.hidden);
        const liveText = `DIGIDEX MASTER CONSOLE — Docked at the Southern Roots of Yggdrasil (100×100). Detected ${placedDigi.length} Digimon entities across 6 habitats & ${DIGIMON_CATALOG.length} active Digimon in Catalog (Tier 1–4).`;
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
        const seals = getAbyssalSeals();
        const count = countAbyssalSeals(seals);
        if (isAllSealsUnlocked(seals)) {
          title = '🔮 Obsidian Obelisk Ring — AWAKENED (4 / 4)';
          text = 'SOVEREIGN OF THE ABYSS: All 4 Abyssal Seals are united! The Rift is stabilized and the central monolith blazes with radiant golden-amethyst power.';
          gameStore.addStamp('battle');
          actions.push(
            {
              label: '✨ Awaken Sovereign of the Abyss',
              onClick: () => {
                sfx.fly();
                engine.cameraShakeTime = 16;
                engine.cameraShakeIntensity = 2.5;
                engine.spawnFlyBurst(24, 22);
                window.dispatchEvent(new CustomEvent('dark-castle:obelisk-awakened'));
                engine.wake();
              },
            },
            { label: '⛪ Cathedral', href: '/dark-castle/cathedral' },
            { label: '🔥 Forge', href: '/dark-castle/forge' },
            { label: '🏰 Manor', href: '/dark-castle/manor' },
            { label: '⏳ Vault', href: '/dark-castle/vault' }
          );
        } else {
          const missing = (['echoes', 'ember', 'valor', 'eternity'] as AbyssalSealKey[])
            .filter((k) => !seals[k])
            .map((k) => `${ABYSSAL_SEALS_META[k].icon} ${ABYSSAL_SEALS_META[k].name} (${ABYSSAL_SEALS_META[k].ward})`);
          title = `🔮 Obsidian Obelisk Ring (${count} / 4 Seals)`;
          text = `The rift monolith hums faintly. Remaining seals to awaken: ${missing.join(' · ')}.`;
          actions.push({
            label: '🔮 Resonate Obsidian Runes',
            onClick: () => {
              sfx.confirm();
              engine.spawnFlyBurst(24, 22);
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

    // Sky Castle proximity micro-interactables, Active Plaza Booths, Scenic Vistas & Satellite Jump Pads
    if (engine.currentScene === 'sky-castle') {
      const allSkySpots = [...SKY_CASTLE_MICRO_SPOTS, ...SKY_CASTLE_SATELLITE_SPOTS];
      const rfx = Math.round(fx);
      const rfy = Math.round(fy);
      const px = engine.playerPos.x;
      const py = engine.playerPos.y;
      const skySpot =
        (activeTarget ? allSkySpots.find((sp) => sp.id === activeTarget) : undefined) ||
        allSkySpots.find(
          (sp) => rfx >= sp.x && rfx < sp.x + (sp.w ?? 1) && rfy >= sp.y && rfy < sp.y + (sp.h ?? 1)
        ) ||
        allSkySpots.find((sp) => sp.x === px && sp.y === py && sp.interactX === px && sp.interactY === py);

      if (skySpot) {
        sfx.select();
        const showSkyBubble = (title: string, text: string, actions: BubbleAction[] = []) => {
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text, actions);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
        };

        // 1. Bidirectional Aether Jump Pads
        const jumpSpec = SKY_CASTLE_JUMP_PADS.find((jp) => jp.id === skySpot.id);
        if (jumpSpec) {
          showSkyBubble(jumpSpec.title, jumpSpec.description, [
            {
              label: jumpSpec.isSatellite ? '🌪️ Return to Main Sky Island' : '🌪️ Ride Aether Wind Current',
              onClick: () => {
                const { firstTime } = recordSatelliteDiscovery(jumpSpec.isletId);
                engine.launchSkyJumpPad(jumpSpec.destX, jumpSpec.destY, jumpSpec.destDir);
                engine.callbacks.onCloseBubble?.();
                if (firstTime && !jumpSpec.isSatellite) {
                  showSkyBubble(
                    '✨ Floating Satellite Islet Reached!',
                    'The updraft carried you across the open cloud sea! Explore around the island to uncover its hidden treasure chest.',
                    []
                  );
                }
              },
            },
          ]);
          return;
        }

        // 2. Satellite Secret Treasure Chests
        const chestSpec = SKY_CASTLE_SATELLITE_CHESTS.find((c) => c.id === skySpot.id);
        if (chestSpec) {
          const curState = getSkyWorldState();
          const opened = curState.openedChests.includes(chestSpec.id);
          const isSummitGrand = chestSpec.id === 'summit-grand-chest';
          showSkyBubble(
            chestSpec.title,
            opened ? `${chestSpec.lore} (Already claimed!)` : chestSpec.lore,
            opened
              ? []
              : [
                  {
                    label: isSummitGrand
                      ? '🌸 Claim Summit Grand Coffer (+10 Balls, +3 Shards & Stamp 7/7)'
                      : '🔓 Open Chest (+5 Poké Balls & +30s Wind Stride)',
                    onClick: () => {
                      const res = claimSatelliteChest(chestSpec.id);
                      if (!res.alreadyOpened) {
                        if (isSummitGrand) {
                          gameStore.addBagItem('pokeball', 10);
                          gameStore.extendBuff('speedBoostUntil', 45 * 1000);
                          collectStarlightShardState();
                          collectStarlightShardState();
                          collectStarlightShardState();
                          syncRallyStampsFromPlumes(getSkyPlumes());
                          const rally = awardRallyStamp('secret_isle');
                          engine.spawnFlyBurst(chestSpec.x, chestSpec.y);
                          sfx.catchSuccess();
                          showSkyBubble(
                            chestSpec.title,
                            `Grand Summit Coffer unlocked! +10 Poké Balls, +3 Starlight Shards, Summit Rally Stamp (${rally.state.rallyStamps.length}/7)${rally.justCompletedRally ? ' — ✨ SOVEREIGN SKY-WALKER AURA UNLOCKED!' : ''}!`,
                            []
                          );
                          return;
                        }
                        gameStore.addBagItem('pokeball', 5);
                        gameStore.extendBuff('speedBoostUntil', 30 * 1000);
                        engine.spawnFlyBurst(chestSpec.x, chestSpec.y);
                        sfx.heal();
                      }
                      showSkyBubble(
                        chestSpec.title,
                        'Reward claimed: +5× Poké Balls added to your bag & 30s Aether Wind Stride active!',
                        []
                      );
                    },
                  },
                ]
          );
          return;
        }

        // 2B. 3-District Harmonic Resonance Chain (1 Windmill -> 2 Workshop -> 3 Chapel)
        if (
          skySpot.id === 'resonance-windmill-dial' ||
          skySpot.id === 'resonance-workshop-core' ||
          skySpot.id === 'resonance-chapel-bell'
        ) {
          const step: 1 | 2 | 3 =
            skySpot.id === 'resonance-windmill-dial'
              ? 1
              : skySpot.id === 'resonance-workshop-core'
                ? 2
                : 3;
          const nodeNames: Record<1 | 2 | 3, string> = {
            1: 'Windmill Pitch Dial (1/3)',
            2: 'Workshop Relay Core (2/3)',
            3: 'Sanctuary Chime Bell (3/3)',
          };
          const res = advanceResonanceNode(step);
          if (res.status === 'already_done') {
            showSkyBubble(
              skySpot.title,
              `${nodeNames[step]} is already humming in tune! (${res.stage}/3 Resonance active — inspect Crystal Fountain once all 3 shine!)`,
              []
            );
          } else if (res.status === 'wrong_order') {
            sfx.blip();
            const expected = (res.stage + 1) as 1 | 2 | 3;
            showSkyBubble(
              skySpot.title,
              `The harmonics fall out of sync! Tune in ascending order (1 → 2 → 3). Next required node: ${nodeNames[expected]} (currently ${res.stage}/3).`,
              []
            );
          } else if (res.status === 'completed') {
            sfx.catchSuccess();
            engine.spawnFlyBurst(skySpot.x, skySpot.y);
            engine.spawnFlyBurst(40, 40);
            showSkyBubble(
              '🌈 3-District Harmonic Resonance — COMPLETE (3/3)!',
              'The Sanctuary Chime locks cleanly into harmony! An Aether Rainbow Pillar erupts over Celestial Crystal Plaza, unlocking the Sunken Resonance Vault beneath Crystal Fountain!',
              []
            );
          } else {
            sfx.heal();
            engine.spawnFlyBurst(skySpot.x, skySpot.y);
            showSkyBubble(
              skySpot.title,
              `${nodeNames[step]} resonated clearly! (${res.stage}/3 active). Proceed next to ${nodeNames[(step + 1) as 2 | 3]}.`,
              []
            );
          }
          return;
        }

        // 2C. High-Altitude Cloud Fishing (Overlook Pier & Chapel Reflection Basin)
        if (skySpot.id === 'cloud-fishing-overlook' || skySpot.id === 'cloud-fishing-chapel') {
          const spotType = skySpot.id === 'cloud-fishing-chapel' ? 'chapel-pool' : 'overlook';
          showSkyBubble(skySpot.title, skySpot.lines.join(' '), [
            {
              label: '🎣 Cast Silk Cloud-Line',
              onClick: () => {
                const { fish, firstDiscovery, totalCaught } = skyEvents.rollCloudFish(spotType);
                sfx.catchSuccess();
                engine.spawnFlyBurst(skySpot.x, skySpot.y);
                showSkyBubble(
                  `${fish.icon} Caught ${fish.name}! (${fish.rarity})`,
                  `${fish.lore} Worth ₽${fish.value} at the Crystal Plaza Sky Curio Stall.${firstDiscovery ? ' ✨ NEW SKY-SPECIES LOGGED!' : ''} (Total caught: ${totalCaught})`,
                  []
                );
              },
            },
          ]);
          return;
        }

        // 2D. 80x80 Cinematic Panorama Flight Spots
        if (skySpot.id === 'observatory-panorama' || skySpot.id === 'citadel-panorama') {
          const actions: BubbleAction[] = [
            {
              label: '📸 Launch 80×80 Panorama Tour',
              onClick: () => {
                engine.startSkyPanorama();
              },
            },
          ];
          if (skySpot.id === 'observatory-panorama') {
            actions.push({
              label: '🌠 Trigger Observatory Starfall',
              onClick: () => {
                skyEvents.triggerStarfall();
                sfx.heal();
                engine.wake();
                showSkyBubble(
                  '🌠 Starfall Meteor Shower Active!',
                  'Meteors streak above Avalon and 5 Starlight Shards have scattered across the islands — collect them by walking nearby!',
                  []
                );
              },
            });
          }
          showSkyBubble(skySpot.title, skySpot.lines.join(' '), actions);
          return;
        }

        // 2E. Visiting Emerald-Gold Sky-Merchant Dock
        if (skySpot.id === 'visiting-sky-merchant') {
          const st = getSkyWorldState();
          if (!skyEvents.isMerchantActive()) {
            showSkyBubble(
              skySpot.title,
              'The Emerald-Gold Sky-Merchant airship is currently cruising the outer cloud lanes. Signal a flare from Upper Pier to call it in right away!',
              [
                {
                  label: '⛵ Hail Emerald Sky-Merchant Now',
                  onClick: () => {
                    skyEvents.triggerSkyMerchant();
                    sfx.fly();
                    engine.spawnFlyBurst(2, 38);
                    engine.wake();
                    showSkyBubble(
                      '⛵ Emerald Sky-Merchant Approaching!',
                      'The trading airship glides gently up to the berth south of Upper Sky-Pier! Step forward again to inspect rare Starlight trades.',
                      []
                    );
                  },
                },
              ]
            );
            return;
          }
          const actions: BubbleAction[] = [];
          if (st.starlightShards >= 2) {
            actions.push({
              label: '⭐ Trade 2 Starlight Shards → +120₽ & +30s Wind Stride',
              onClick: () => {
                const spent = spendStarlightShards(2);
                if (spent.ok) {
                  gameStore.addMoney(120);
                  gameStore.extendBuff('speedBoostUntil', 30 * 1000);
                  sfx.heal();
                  engine.spawnFlyBurst(2, 38);
                  showSkyBubble(
                    '⭐ Fair Exchange!',
                    `Traded 2 Starlight Shards for +120₽ and +30s Wind Stride! Shards left: ${spent.state.starlightShards}.`,
                    []
                  );
                }
              },
            });
          }
          if (!st.skyWalkerAuraOwned && st.starlightShards >= 3) {
            actions.push({
              label: '✨ Trade 3 Starlight Shards → Sovereign Sky-Walker Aura',
              onClick: () => {
                const spent = spendStarlightShards(3);
                if (spent.ok) {
                  unlockSkyWalkerAura(true);
                  sfx.catchSuccess();
                  engine.spawnFlyBurst(engine.playerPos.x, engine.playerPos.y);
                  showSkyBubble(
                    '✨ Sovereign Sky-Walker Aura Unlocked!',
                    'Radiant cyan-and-gold rings swirl around your footsteps! Toggle it anytime on the Sky-Scout Board or /sky-castle HUD.',
                    []
                  );
                }
              },
            });
          }
          actions.push({
            label: '🌬️ Fair-Wind Charter (Trigger Golden Gust)',
            onClick: () => {
              skyEvents.triggerGoldenGust();
              sfx.fly();
              engine.wake();
              showSkyBubble(
                '🌬️ Golden Gust Blowing!',
                'Upper Windmill accelerates (2.4×) and shimmering wind trails boost your walking speed across Avalon!',
                []
              );
            },
          });
          showSkyBubble(
            '⛵ Captain Aurelio · Emerald Sky-Merchant',
            `“Welcome aboard, sky traveler! You carry ${st.starlightShards} Starlight Shard(s).”`,
            actions
          );
          return;
        }

        // 3. Scenic Panorama "Enjoy the View" Spots
        if (skySpot.id === 'west-overlook-bench' || skySpot.id === 'chapel-south-balcony') {
          const isWest = skySpot.id === 'west-overlook-bench';
          engine.enterScenicVista(isWest ? -84 : 28, isWest ? 36 : 92, 0.72);
          const { firstTime } = recordSkyVista(skySpot.id);
          sfx.heal();
          const nextMode =
            engine.townAtmosphere === 'day' ? 'Golden Hour' : engine.townAtmosphere === 'sunset' ? 'Starlight' : 'Day';
          showSkyBubble(
            skySpot.title,
            skySpot.lines.join(' ') + (firstTime ? ' ✨ Vista Recorded!' : ''),
            [
              {
                label: `🌅 Switch Sky to ${nextMode}`,
                onClick: () => {
                  engine.cycleAtmosphere();
                  engine.wake();
                },
              },
              {
                label: '↩️ Stand Up',
                onClick: () => {
                  engine.exitScenicVista();
                  engine.callbacks.onCloseBubble?.();
                },
              },
            ]
          );
          return;
        }

        // 4. Sky-Berry Garden Harvest
        if (skySpot.id === 'sky-berry-garden') {
          const cur = getSkyWorldState();
          showSkyBubble(
            skySpot.title,
            `${skySpot.lines.join(' ')} (Carrying: ${cur.berries}/5 Sky-Berries)`,
            [
              {
                label: '🌿 Harvest Fresh Sky-Berries',
                onClick: () => {
                  const res = harvestSkyBerries();
                  if (res.gained > 0) {
                    sfx.heal();
                    engine.spawnFlyBurst(skySpot.x, skySpot.y);
                    showSkyBubble(
                      '🍇 Harvested Sky-Berries!',
                      `Picked +${res.gained} dew-fresh Sky-Berries (${res.state.berries}/5 in satchel). Bring them to Crystal Plaza NE Tea Stall!`,
                      []
                    );
                  } else {
                    showSkyBubble(
                      '🧺 Berry Satchel Full',
                      'Your Sky-Berry satchel is full (5/5)! Trade some for Cloud-Berry Tea at the NE Crystal Plaza Tea Stall.',
                      []
                    );
                  }
                },
              },
            ]
          );
          return;
        }

        // 5. Crystal Plaza Active Market Booths
        if (skySpot.id === 'plaza-booth-curio') {
          const cur = getSkyWorldState();
          const curioActions: BubbleAction[] = [
            {
              label: '🪽 Wind-Feather Charm (+25s Speed)',
              onClick: () => {
                gameStore.extendBuff('speedBoostUntil', 25 * 1000);
                engine.spawnFlyBurst(skySpot.x, skySpot.y);
                sfx.heal();
                showSkyBubble('🪽 Wind-Feather Charm Bestowed!', 'Breezy tail-winds lift your boots (+25s movement speed)!', []);
              },
            },
          ];
          if (cur.cloudFishCount > 0) {
            curioActions.push({
              label: `🐠 Appraise Cloud-Fish Archive (+150₽ · ${cur.cloudFishCaught.length}/6 Species)`,
              onClick: () => {
                gameStore.addMoney(150);
                engine.spawnFlyBurst(skySpot.x, skySpot.y);
                sfx.heal();
                showSkyBubble(
                  '🐠 Curio Appraisal Complete!',
                  `The Sky Curio Guild awarded +150₽ for your ${cur.cloudFishCaught.length}/6 logged cloud-sea species!`,
                  []
                );
              },
            });
          }
          showSkyBubble(skySpot.title, skySpot.lines.join(' '), curioActions);
          return;
        }

        if (skySpot.id === 'plaza-booth-berry') {
          const cur = getSkyWorldState();
          showSkyBubble(
            skySpot.title,
            `${skySpot.lines.join(' ')} You currently carry ${cur.berries} Sky-Berry(s).`,
            cur.berries > 0
              ? [
                  {
                    label: '🫖 Trade 1 Sky-Berry → Tea (+2 Poké Balls)',
                    onClick: () => {
                      const res = tradeSkyBerryForTea();
                      if (res.ok) {
                        gameStore.addBagItem('pokeball', 2);
                        sfx.heal();
                        engine.spawnFlyBurst(skySpot.x, skySpot.y);
                        showSkyBubble(
                          '🫖 Refreshing Cloud-Berry Tea!',
                          `Traded 1 Sky-Berry for warm tea & +2× Poké Balls! Remaining berries: ${res.state.berries}/5 (Total traded: ${res.state.berriesTraded}).`,
                          []
                        );
                      }
                    },
                  },
                ]
              : []
          );
          return;
        }

        if (skySpot.id === 'plaza-booth-rumor') {
          const cur = getSkyWorldState();
          const currentRumor = SKY_CASTLE_RUMORS[cur.rumorIndex % SKY_CASTLE_RUMORS.length];
          showSkyBubble(skySpot.title, currentRumor, [
            {
              label: '📜 Read Next Rumor',
              onClick: () => {
                const nxt = nextSkyRumor();
                sfx.blip();
                showSkyBubble(skySpot.title, nxt.rumor, []);
              },
            },
          ]);
          return;
        }

        if (skySpot.id === 'plaza-booth-quest') {
          const synced = syncRallyStampsFromPlumes(getSkyPlumes());
          const st = synced.state;
          const totalDiscoveries =
            st.discoveredIslets.length + st.vistasEnjoyed.length + (st.berriesTraded > 0 ? 1 : 0);
          const rallyProgress = `${st.rallyStamps.length}/${SKY_RALLY_STAMPS.length}`;
          const summary = `7-Stamp Rally: ${rallyProgress} · Isles ${st.discoveredIslets.length}/5 · Chests ${st.openedChests.length}/3 · Resonance ${st.resonanceStage}/3 · Cloud Fish ${st.cloudFishCaught.length}/6 · Shards ${st.starlightShards}.`;
          const actions: BubbleAction[] = [];
          if (st.skyWalkerAuraOwned) {
            actions.push({
              label: st.skyWalkerAuraActive
                ? '✨ Sovereign Sky-Walker Aura: ON (Click to Mute)'
                : '✨ Sovereign Sky-Walker Aura: OFF (Click to Equip)',
              onClick: () => {
                const toggled = toggleSkyWalkerAura();
                sfx.select();
                engine.wake();
                showSkyBubble(
                  skySpot.title,
                  `Sovereign Sky-Walker Hero Aura is now ${toggled.active ? 'ACTIVE ✨' : 'OFF'}.`,
                  []
                );
              },
            });
          }
          if (!st.scoutStampClaimed && totalDiscoveries >= 2) {
            actions.push({
              label: '⭐ Claim Avalon Sky-Scout Gift (+150₽)',
              onClick: () => {
                const claimed = claimSkyScoutStamp();
                if (claimed.claimedNow) {
                  gameStore.addMoney(150);
                  sfx.heal();
                  engine.spawnFlyBurst(skySpot.x, skySpot.y);
                }
                showSkyBubble('⭐ Avalon Sky-Scout Honored!', 'Your archipelago field log earned ₽150 from the Sky-Scout Guild!', []);
              },
            });
          }
          showSkyBubble(skySpot.title, `${skySpot.lines[0]} ${summary}`, actions);
          return;
        }

        // Default info bubble (Spyglass, Wishing Bench, Cascade Overlook, West Fork Signpost)
        showSkyBubble(skySpot.title, skySpot.lines.join(' '), []);
        return;
      }
    }

    // Royal Kingdom outdoor exploration micro-spots (Notice Board, Fishing Piers, Secret Chests, Vistas, Caravan)
    if (engine.currentScene === 'kingdom') {
      const rfx = Math.round(fx);
      const rfy = Math.round(fy);
      const px = engine.playerPos.x;
      const py = engine.playerPos.y;
      const kSpot =
        (activeTarget ? KINGDOM_MICRO_SPOTS.find((sp) => sp.id === activeTarget) : undefined) ||
        KINGDOM_MICRO_SPOTS.find(
          (sp) => rfx >= sp.x && rfx < sp.x + (sp.w ?? 1) && rfy >= sp.y && rfy < sp.y + (sp.h ?? 1)
        ) ||
        KINGDOM_MICRO_SPOTS.find((sp) => sp.x === px && sp.y === py && sp.interactX === px && sp.interactY === py);

      if (kSpot) {
        sfx.select();
        const showKingdomBubble = (title: string, text: string, actions: BubbleAction[] = []) => {
          if (engine.callbacks.onBubble) {
            engine.callbacks.onBubble(title, text, actions);
          } else {
            engine.callbacks.onDialogue(title, [text]);
          }
          engine.wake();
        };

        // 1. Four Secret Royal Chests
        if (kSpot.id.endsWith('-chest')) {
          const chestLore: Record<string, { title: string; lore: string }> = {
            'west-glade-chest': {
              title: '🗝️ Whispering Pine Glade Coffer',
              lore: 'An ancient paladin coffer hidden beyond the West Curtain Wall postern archway.',
            },
            'east-glade-chest': {
              title: '🗝️ Sunlit Oak Glade Coffer',
              lore: 'A forest ranger treasury concealed behind the East Curtain Wall moss bridge.',
            },
            'castle-rose-chest': {
              title: '💎 Sovereign Rose Garden Coffer',
              lore: 'A gilded royal chest nestled beside the golden cypress overlooking Castle Gardens.',
            },
            'chapel-cloister-chest': {
              title: '⛪ Saint Avalon Cloister Coffer',
              lore: 'A consecrated bellkeeper coffer tucked beside the Abbey west rose beds.',
            },
          };
          const meta = chestLore[kSpot.id] ?? { title: kSpot.label, lore: 'A royal treasury chest.' };
          const cur = getKingdomWorldState();
          const opened = cur.openedChests.includes(kSpot.id);
          showKingdomBubble(
            meta.title,
            opened ? `${meta.lore} (Already opened — +1 Royal Medal recorded!)` : meta.lore,
            opened
              ? []
              : [
                  {
                    label: '🔓 Open Royal Chest (+1 Medal, +180₽, +5 Balls)',
                    onClick: () => {
                      const res = claimKingdomChest(kSpot.id);
                      if (!res.alreadyOpened) {
                        gameStore.addMoney(180);
                        gameStore.addBagItem('pokeball', 5);
                        gameStore.extendBuff('speedBoostUntil', 30 * 1000);
                        sfx.catchSuccess();
                        engine.spawnFlyBurst(kSpot.x, kSpot.y);
                      }
                      showKingdomBubble(
                        meta.title,
                        `Treasury unlocked! Claimed +1 Royal Medal (${res.state.royalMedals} total), +180₽, +5 Poké Balls & +30s Overdrive Sprint! (${res.state.openedChests.length}/4 Chests)`,
                        []
                      );
                    },
                  },
                ]
          );
          return;
        }

        // 2. Canal Fishing Piers (also usable directly with F key anywhere along the water!)
        if (kSpot.id === 'west-canal-fishing-pier' || kSpot.id === 'east-canal-fishing-pier') {
          const pierType = kSpot.id === 'west-canal-fishing-pier' ? 'west-canal' : 'east-canal';
          const cur = getKingdomWorldState();
          showKingdomBubble(
            `🎣 ${kSpot.label}`,
            `Sunlit royal canal waters drift right past this oak quay. Press [F] facing water for live bobber fishing, or cast immediately! (${cur.canalFishCaught.length}/6 Species logged)`,
            [
              {
                label: '🎣 Cast Silk Canal Line',
                onClick: () => {
                  const { fish, firstDiscovery, totalCaught } = kingdomEvents.rollCanalFish(pierType);
                  gameStore.addMoney(fish.value);
                  sfx.catchSuccess();
                  engine.spawnFlyBurst(kSpot.x, kSpot.y);
                  showKingdomBubble(
                    `${fish.icon} Caught ${fish.name}! (${fish.rarity})`,
                    `${fish.lore} Royal Treasury Prize: +₽${fish.value}.${firstDiscovery ? ' ✨ NEW ROYAL CANAL SPECIES!' : ''} (Total caught: ${totalCaught})`,
                    []
                  );
                },
              },
            ]
          );
          return;
        }

        // 3. Royal Notice Board (Excalibur NW — Bounties & Festival Dispatch)
        if (kSpot.id === 'royal-notice-board') {
          const st = getKingdomWorldState();
          const ev = kingdomEvents.getSnapshot();
          const doneCount = st.noticesCompleted.length;
          const actions: BubbleAction[] = [];

          if (!st.noticesCompleted.includes('notice-canal-angler')) {
            if (st.canalFishCount >= 1) {
              actions.push({
                label: `📜 Claim "${KINGDOM_NOTICES[0].title}" (+2 Medals & +200₽)`,
                onClick: () => {
                  const res = completeKingdomNotice('notice-canal-angler');
                  if (res.completedNow) {
                    gameStore.addMoney(200);
                    sfx.catchSuccess();
                    engine.spawnFlyBurst(kSpot.x, kSpot.y);
                  }
                  showKingdomBubble('📜 Royal Bounty Complete!', `Canal Angler's Bounty stamped! Medals: ${res.state.royalMedals} · Notices: ${res.state.noticesCompleted.length}/3.`, []);
                },
              });
            }
          }
          if (!st.noticesCompleted.includes('notice-secret-glades')) {
            if (st.discoveredGlades.length >= 1) {
              actions.push({
                label: `📜 Claim "${KINGDOM_NOTICES[1].title}" (+2 Medals & +250₽)`,
                onClick: () => {
                  const res = completeKingdomNotice('notice-secret-glades');
                  if (res.completedNow) {
                    gameStore.addMoney(250);
                    sfx.catchSuccess();
                    engine.spawnFlyBurst(kSpot.x, kSpot.y);
                  }
                  showKingdomBubble('📜 Royal Bounty Complete!', `Secret Glades Survey stamped! Medals: ${res.state.royalMedals} · Notices: ${res.state.noticesCompleted.length}/3.`, []);
                },
              });
            }
          }
          if (!st.noticesCompleted.includes('notice-capital-festival')) {
            if (ev.joustingActive || ev.paradeActive || ev.caravanActive) {
              actions.push({
                label: `📜 Claim "${KINGDOM_NOTICES[2].title}" (+2 Medals & +200₽)`,
                onClick: () => {
                  const res = completeKingdomNotice('notice-capital-festival');
                  if (res.completedNow) {
                    gameStore.addMoney(200);
                    sfx.catchSuccess();
                    engine.spawnFlyBurst(kSpot.x, kSpot.y);
                  }
                  showKingdomBubble('📜 Royal Bounty Complete!', `Festival Commission stamped! Medals: ${res.state.royalMedals} · Notices: ${res.state.noticesCompleted.length}/3.`, []);
                },
              });
            }
          }
          actions.push(
            {
              label: '🐎 Sound Grand Jousting Horn',
              onClick: () => {
                kingdomEvents.triggerJoustingTournament();
                sfx.fly();
                engine.spawnFlyBurst(25, 80);
                showKingdomBubble('🐎 Grand Jousting Tournament!', 'Trumpets sound across Southwest Lists as champions gallop at full tilt!', []);
              },
            },
            {
              label: '🛡️ Dispatch Royal Guard Parade',
              onClick: () => {
                kingdomEvents.triggerRoyalParade();
                sfx.fly();
                engine.spawnFlyBurst(50, 70);
                showKingdomBubble('🛡️ Royal Guard Parade Marching!', 'Halberdiers march triumphantly down King’s Avenue (+18% sprint speed in the capital)!', []);
              },
            }
          );

          const statusLines = KINGDOM_NOTICES.map((n) => {
            const done = st.noticesCompleted.includes(n.id);
            return `${done ? '✅' : '☐'} ${n.title}: ${done ? 'CLAIMED' : n.requirement}`;
          }).join(' | ');
          showKingdomBubble(
            `📜 Royal Notice Board (${doneCount}/3 Claimed)`,
            `${statusLines} · Treasury Medals: ${st.royalMedals}.`,
            actions
          );
          return;
        }

        // 4. District Junction Signposts
        if (kSpot.id === 'signpost-plaza-north' || kSpot.id === 'signpost-kings-avenue') {
          const { firstTime } = recordKingdomSignpost(kSpot.id);
          if (kSpot.id === 'signpost-plaza-north') {
            showKingdomBubble(
              '🪧 Imperial Plaza Junction Signpost',
              `↑ North: Tier-3 Grand Royal Castle · ← West: Blacksmith & Mage Sanctum · → East: Griffin Tavern & Barracks · ↓ South: Excalibur Crystal Shrine.${firstTime ? ' ✨ Signpost Logged!' : ''}`,
              [
                { label: '👑 Walk to Castle', onClick: () => engine.walkToObject('royal_castle') },
                { label: '⚒️ Walk to Blacksmith', onClick: () => engine.walkToObject('blacksmith_forge') },
                { label: '🍺 Walk to Tavern', onClick: () => engine.walkToObject('medieval_tavern') },
              ]
            );
          } else {
            showKingdomBubble(
              "🧭 King's Avenue Southern Signpost",
              `↑ North: Excalibur Plaza · ← West: Royal Jousting Lists · → East: Saint Avalon Abbey · ↓ South: Harbour City Gatehouse.${firstTime ? ' ✨ Signpost Logged!' : ''}`,
              [
                { label: '🐎 Walk to Jousting', onClick: () => engine.walkToObject('jousting_arena') },
                { label: '⛪ Walk to Royal Chapel', onClick: () => engine.walkToObject('royal_chapel') },
                { label: '⚓ Walk to Harbour Gate', onClick: () => engine.walkToObject('harbour-gate') },
              ]
            );
          }
          return;
        }

        // 5. Scenic Viewpoint Benches
        if (kSpot.id === 'castle-rose-vista' || kSpot.id === 'west-canal-vista') {
          const isCitadel = kSpot.id === 'castle-rose-vista';
          engine.enterScenicVista(isCitadel ? -12 : -76, isCitadel ? 54 : 8, 0.72);
          const { firstTime } = recordKingdomVista(kSpot.id);
          sfx.heal();
          const curMode = getKingdomTimeMode();
          const nextMode: KingdomTimeMode = curMode === 'day' ? 'golden' : curMode === 'golden' ? 'night' : 'day';
          const nextLabel = nextMode === 'day' ? 'Sunlit Day' : nextMode === 'golden' ? 'Golden Hour' : 'Torchlit Night';
          showKingdomBubble(
            isCitadel ? '🌅 Citadel Terrace Scenic Overlook' : '🪑 West Canal Promenade Overlook',
            (isCitadel
              ? 'From the carved marble terrace rail, you overlook the scarlet carpet of Excalibur Plaza and the distant Harbour Gatehouse.'
              : 'Rippling emerald water glides down West Canal past the mossy Postern Bridge and glowing Blacksmith hearth.') +
              (firstTime ? ' ✨ Scenic Vista Recorded!' : ''),
            [
              {
                label: `🌅 Switch Capital Time → ${nextLabel}`,
                onClick: () => {
                  setKingdomTimeMode(nextMode);
                  engine.wake();
                },
              },
              {
                label: '↩️ Stand Up',
                onClick: () => {
                  engine.exitScenicVista();
                  engine.callbacks.onCloseBubble?.();
                },
              },
            ]
          );
          return;
        }

        // 6. Travelling Caravan Stand (Excalibur SE)
        if (kSpot.id === 'travelling-caravan-stand') {
          const st = getKingdomWorldState();
          if (!kingdomEvents.isCaravanActive()) {
            showKingdomBubble(
              '🚐 Royal Travelling Caravan Stand',
              `The Guild Merchant Caravan is currently restocking along Harbour Road. Blow a Caravan Signal to invite the merchant wagon right into Excalibur Plaza! (Medals: ${st.royalMedals})`,
              [
                {
                  label: '📯 Hail Travelling Caravan Now',
                  onClick: () => {
                    kingdomEvents.triggerTravellingCaravan();
                    sfx.fly();
                    engine.spawnFlyBurst(kSpot.x, kSpot.y);
                    showKingdomBubble('🚐 Emerald-Gold Caravan Arriving!', 'Look beside Excalibur Plaza SE — the merchant wagon rolls onto the flagstones! Speak again to trade Royal Medals.', []);
                  },
                },
              ]
            );
            return;
          }
          const actions: BubbleAction[] = [];
          if (st.royalMedals >= 2) {
            actions.push({
              label: '🪙 Trade 2 Royal Medals → +250₽ & +45s Sprint',
              onClick: () => {
                const spent = spendRoyalMedals(2);
                if (spent.ok) {
                  gameStore.addMoney(250);
                  gameStore.extendBuff('speedBoostUntil', 45 * 1000);
                  sfx.heal();
                  engine.spawnFlyBurst(kSpot.x, kSpot.y);
                  showKingdomBubble('🪙 Fair Capital Trade!', `Exchanged 2 Royal Medals for +250₽ and +45s Sprint! Medals remaining: ${spent.state.royalMedals}.`, []);
                }
              },
            });
          }
          if (!st.sovereignAuraOwned && st.royalMedals >= 3) {
            actions.push({
              label: '👑 Trade 3 Royal Medals → Sovereign Crown Aura',
              onClick: () => {
                const spent = spendRoyalMedals(3);
                if (spent.ok) {
                  unlockSovereignAura(true);
                  sfx.catchSuccess();
                  engine.spawnFlyBurst(engine.playerPos.x, engine.playerPos.y);
                  showKingdomBubble('👑 Sovereign Crown Aura Unlocked!', 'Golden-and-sapphire rings swirl faithfully at your footsteps! Toggle Aura anytime below or on the Capital Field Guide.', []);
                }
              },
            });
          } else if (st.sovereignAuraOwned) {
            actions.push({
              label: st.sovereignAuraActive ? '👑 Sovereign Aura: ON (Mute)' : '👑 Sovereign Aura: OFF (Equip)',
              onClick: () => {
                const t = toggleSovereignAura();
                sfx.select();
                engine.wake();
                showKingdomBubble('👑 Sovereign Crown Aura', `Footstep aura is now ${t.active ? 'ACTIVE ✨' : 'OFF'}.`, []);
              },
            });
          }
          actions.push({
            label: '🛡️ Trigger Royal Guard Parade',
            onClick: () => {
              kingdomEvents.triggerRoyalParade();
              sfx.fly();
              showKingdomBubble('🛡️ Royal Guard Parade!', 'The ceremonial halberdier column begins its march down King’s Avenue!', []);
            },
          });
          showKingdomBubble(
            '🚐 Guildmaster Rowan · Travelling Caravan',
            `“Welcome to Excalibur Plaza! Spend Royal Medals earned from Secret Chests & Notice Bounties.” (Treasury Medals: ${st.royalMedals})`,
            actions
          );
          return;
        }
      }
    }

    // Dark Castle micro-interactables (Whispering Graveyard epitaphs & Forge field anvil)
    if (engine.currentScene === 'dark-castle') {
      const microSpot = DARK_CASTLE_MICRO_SPOTS.find(
        (sp) =>
          sp.id === activeTarget ||
          (sp.x === Math.round(fx) && sp.y === Math.round(fy))
      );
      if (microSpot) {
        sfx.select();
        const text = microSpot.lines.join(' ');
        const actions: Array<{ label: string; onClick?: () => void }> = [];
        if (microSpot.id === 'forge-yard-anvil') {
          actions.push({
            label: microSpot.actionLabel ?? '⚒️ Strike Field Anvil',
            onClick: () => {
              sfx.confirm();
              engine.spawnFlyBurst(microSpot.x, microSpot.y);
              engine.wake();
            },
          });
        }
        if (engine.callbacks.onBubble) {
          engine.callbacks.onBubble(microSpot.title, text, actions);
        } else {
          engine.callbacks.onDialogue(microSpot.title, microSpot.lines);
        }
        engine.wake();
        return;
      }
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
              label: '🏰 Return to Royal Kingdom',
              href: '/kingdom?from=harbour',
            },
          ];
        } else if (customPlaced.subType === 'sky_tavern') {
          action = {
            label: '🏠 Enter Cloudhaven Timber Inn',
            href: '/sky-castle/inn',
          };
        } else if (customPlaced.subType === 'sky_observatory') {
          action = [
            {
              label: '🔭 Enter Golden Astral Observatory',
              href: '/sky-castle/observatory',
            },
            {
              label: '🌠 Summon Starfall Meteor Shower',
              onClick: () => {
                skyEvents.triggerStarfall();
                sfx.heal();
                engine.spawnFlyBurst(65, 36);
                engine.wake();
                engine.callbacks.onBubble?.(
                  '🌠 Observatory Starfall Active!',
                  'Meteors blaze above the dome and 5 Starlight Shards have scattered across the islands — walk near them to collect!'
                );
              },
            },
          ];
        } else if (customPlaced.subType === 'sky_chapel') {
          action = {
            label: '⛪ Enter Radiant Sky Chapel',
            href: '/sky-castle/chapel',
          };
        } else if (customPlaced.subType === 'sky_windmills') {
          action = [
            {
              label: '🌬️ Enter Upper Cloud Windmill',
              href: '/sky-castle/windmill',
            },
            {
              label: '🌪️ Summon Golden Gust (+Speed Wind)',
              onClick: () => {
                skyEvents.triggerGoldenGust();
                sfx.fly();
                engine.spawnFlyBurst(10, 30);
                engine.wake();
                engine.callbacks.onBubble?.(
                  '🌬️ Golden Gust Unleashed!',
                  'Upper Windmill blades spin at 2.4× speed, sweeping golden petals and tail-winds across all 5 sky islands!'
                );
              },
            },
          ];
        } else if (customPlaced.subType === 'sky_workshop') {
          action = {
            label: '⚙️ Enter Lower Sky-Dock Workshop',
            href: '/sky-castle/workshop',
          };
        } else if (customPlaced.subType === 'sky_crystal_plaza') {
          const collectedPlumes = countSkyPlumes();
          const st = getSkyWorldState();
          const plazaActions: BubbleAction[] = [
            {
              label:
                collectedPlumes >= 6
                  ? '💎 Awaken Azure Sky Crystal (6/6 Plumes!)'
                  : `💎 Touch the Sky Crystal (${collectedPlumes}/6 Plumes · +100 Energy)`,
              onClick: () => {
                sfx.heal();
                engine.callbacks.onRefill();
                engine.spawnFlyBurst(40, 40);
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
            },
          ];
          if (st.resonanceStage >= 3 && !st.fountainVaultOpened) {
            plazaActions.push({
              label: '🌈 Open Sunken Resonance Vault (+500₽ & Luxury Ball)',
              onClick: () => {
                const v = openFountainVault();
                if (v.openedNow) {
                  gameStore.addMoney(500);
                  gameStore.addBagItem('luxuryball', 1);
                  gameStore.addBagItem('full_restore', 1);
                  collectStarlightShardState();
                  collectStarlightShardState();
                  sfx.catchSuccess();
                  engine.spawnFlyBurst(40, 40);
                }
                engine.callbacks.onBubble?.(
                  '🌈 Sunken Fountain Resonance Vault — OPENED!',
                  'Beneath the Crystal Fountain lies Avalon’s harmonic treasure: +500₽, +1 Luxury Ball, +1 Full Restore, and +2 Starlight Shards!'
                );
                engine.wake();
              },
            });
          }
          action = plazaActions;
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

    // 5. Check Offshore Floating Boats at (7, 5) & (3, 14) + Whirlpool Sea-Rock Secret Grotto (4, 8)
    if (handleCoralCoastBoatsAndWhirlpool(engine, fx, fy, activeTarget)) {
      engine.wake();
      return;
    }
}
