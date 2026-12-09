import { type TownEngine } from '../../TownEngine';
import { DIRS } from '../../types';
import { sfx } from '../../../game/sfx';
import { gameStore } from '../../../game/store';
import { HOME_PROPS, HOME2F_PROPS, setHighlightedHomeStation, triggerHomeAnimation, triggerHomeLucarioAura } from '../../homeScene';
import { claimMomCarePackage, getRetroTvBroadcast, restInTrainerBed, revVintageScooter, sipWorkstationCoffee } from '../../../game/homeStudio';

export function handleHomeInteraction(engine: TownEngine, activeTarget: string | null): void {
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
}
