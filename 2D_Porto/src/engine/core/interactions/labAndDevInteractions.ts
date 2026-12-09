import { type TownEngine } from '../../TownEngine';
import { DIRS } from '../../types';
import { sfx } from '../../../game/sfx';
import { gameStore } from '../../../game/store';
import { DEV_PROPS, triggerDevDojoAnimation, setHighlightedDevStation } from '../../devScene';
import { LAB_PROPS, setHighlightedLabStation, triggerLabEffect } from '../../labScene';

export function handleLabInteraction(engine: TownEngine, activeTarget: string | null): void {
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
}

export function handleDevInteraction(engine: TownEngine, activeTarget: string | null): void {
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
}
