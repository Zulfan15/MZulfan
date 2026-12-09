import { type TownEngine } from '../../TownEngine';
import { DIRS } from '../../types';
import { sfx } from '../../../game/sfx';
import { gameStore } from '../../../game/store';
import { ARENA_PROPS, triggerArenaBattleAnimation, setHighlightedArenaStation } from '../../arenaScene';
import { GARDEN_PROPS, triggerGardenHarvestAnimation, setHighlightedGardenStation } from '../../gardenScene';
import { CONTEST_PROPS, setHighlightedContestStation, triggerContestAppealAnimation } from '../../contestScene';

export function handleArenaInteraction(engine: TownEngine, activeTarget: string | null): void {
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
}

export function handleGardenInteraction(engine: TownEngine, activeTarget: string | null): void {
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
}

export function handleContestInteraction(engine: TownEngine, activeTarget: string | null): void {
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
}
