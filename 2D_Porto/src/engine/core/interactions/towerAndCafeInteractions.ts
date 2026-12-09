import { type TownEngine } from '../../TownEngine';
import { DIRS } from '../../types';
import { sfx } from '../../../game/sfx';
import { gameStore } from '../../../game/store';
import { TOWER_PROPS, setHighlightedTowerStation } from '../../towerScene';
import { TOWER_LOUNGE_PROPS, triggerTowerLoungeFx } from '../../towerLoungeScene';
import { CAFE_PROPS, triggerCafeBrewAnimation, setHighlightedCafeStation } from '../../cafeScene';

export function handleTowerInteraction(engine: TownEngine, activeTarget: string | null): void {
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
}

export function handleCafeInteraction(engine: TownEngine, activeTarget: string | null): void {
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
}
