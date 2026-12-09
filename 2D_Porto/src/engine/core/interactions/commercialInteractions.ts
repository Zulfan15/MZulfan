import { type BubbleAction, type TownEngine } from '../../TownEngine';
import { DIRS } from '../../types';
import { sfx } from '../../../game/sfx';
import { gameStore } from '../../../game/store';
import { MART_DEPARTMENT_CATALOG, getDailyMartDealKey } from '../../../game/pokemonRpgData';
import { ARCADE_PROPS, triggerArcadeAnimation, setHighlightedArcadeStation } from '../../arcadeScene';
import { ARCADE_SPARE_CABINET_IDS, buildDeoxysCosmicBattleTrainer, buyArcadeVendingItem, claimSecretPosterCoins, getClaimedSpareCabinets, loadArcadeStats, playClawMachine, tryCollectCabinetSpareCoin } from '../../../game/arcadeRewards';
import { RECEPTION_PROPS, setHighlightedReceptionStation, triggerLatiasBlessing } from '../../receptionScene';
import { MART_PROPS, triggerCashRegisterAnimation, setHighlightedMartShelf } from '../../martScene';
import { NEIGHBOUR_PROPS, triggerNeighbourAnimation, setHighlightedNeighbourStation, triggerNeighbourGardevoirBlessing } from '../../neighbourScene';
import { petCottageEevee, useFiresideTeaAndWarm } from '../../../game/neighbourDaycare';

export function handleNeighbourInteraction(engine: TownEngine, activeTarget: string | null): void {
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
}

export function handleMartInteraction(engine: TownEngine, activeTarget: string | null): void {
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
}

export function handleReceptionInteraction(engine: TownEngine, activeTarget: string | null): void {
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
}

export function handleArcadeInteraction(engine: TownEngine, activeTarget: string | null): void {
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
}
