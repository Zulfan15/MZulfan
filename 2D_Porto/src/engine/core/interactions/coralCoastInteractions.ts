import type { BubbleAction, TownEngine } from '../../TownEngine';
import { sfx } from '../../../game/sfx';
import { gameStore } from '../../../game/store';
import { findOffshoreBoatAtTile } from '../../world/townGeography';
import {
  PEEKOS_FERRY_ROUTES,
  buildGrottoLaprasEncounter,
  claimAnglerSkiffReward,
  exploreWhirlpoolGrotto,
  getPlayerRodTier,
  isFridayLaprasDay,
  isWhirlpoolGrottoClaimedToday,
  loadCoralOceanState,
  recordFerryTrip,
} from '../../../game/coralCoast/coralCoastOcean';
import {
  claimBeachcombingSpot,
  exploreLowTidePool,
  getCoralCoastTideState,
  getDailyBeachcombingSpots,
  isBeachcombClaimedToday,
  setCoralTideOverride,
} from '../../../game/coralCoast/coralCoastBeachcombing';
import {
  BELLCHIME_NOTES,
  SEA_GLASS_TRADES,
  TIKI_SMOOTHIE_MENU,
  buildChimechoEncounterDetail,
  claimDailySeaGlassShard,
  isBellchimeSolvedToday,
  isCoastBoulderSmashedToday,
  isDailyFreeSmoothieAvailable,
  loadCoralCoastState,
  orderTikiSmoothie,
  pressBellchimeNote,
  smashCoastBoulder,
  tradeSeaGlassShard,
} from '../../../game/coralCoast/coralCoastSystems';

function showCoralBubble(
  engine: TownEngine,
  title: string,
  text: string,
  actions?: BubbleAction[]
): void {
  if (engine.callbacks.onBubble) {
    engine.callbacks.onBubble(title, text, actions);
  } else {
    const firstAct = actions?.[0];
    engine.callbacks.onDialogue(title, [text], firstAct?.onClick);
  }
  engine.wake();
}

function openBellchimeShrineBubble(engine: TownEngine, statusBanner?: string): void {
  const st = loadCoralCoastState();
  const solvedToday = isBellchimeSolvedToday();
  const isNight = engine.townAtmosphere === 'night';
  const progressLabels =
    st.bellchimeProgress.length > 0
      ? st.bellchimeProgress
          .map((n) => BELLCHIME_NOTES.find((m) => m.id === n)?.icon ?? n)
          .join(' → ')
      : 'None yet';

  const body =
    (statusBanner ? `${statusBanner}\n\n` : '') +
    `Plaque Inscription: "Sound the four chimes from coastal breeze to still bamboo: Wind → Tide → Gold → Zen."\n` +
    `Current Melody: [${progressLabels}] (${st.bellchimeProgress.length}/4)` +
    (solvedToday
      ? `\n✨ Shrine Blessing active today${isNight ? ' · Night Resonance empowers Chimecho!' : ' · Visit at Night for Moonlit Chimecho!'}`
      : '');

  const actions: BubbleAction[] = BELLCHIME_NOTES.map((note) => ({
    label: `${note.icon} Ring ${note.label}`,
    onClick: () => {
      const res = pressBellchimeNote(note.id);
      if (res.solved) {
        sfx.heal();
        engine.spawnFlyBurst(25, 8);
      } else if (res.ok) {
        sfx.select();
      } else {
        sfx.bump();
      }
      openBellchimeShrineBubble(engine, res.message);
    },
  }));

  if (solvedToday) {
    actions.push({
      label: isNight ? '✨ Encounter Moonlit Chimecho!' : '🎐 Summon Shrine Chimecho!',
      onClick: () => {
        sfx.catchSuccess();
        engine.spawnFlyBurst(25, 8);
        const leadLv = gameStore.getState().party[0]?.level || 20;
        const detail = buildChimechoEncounterDetail(leadLv, isNight);
        window.dispatchEvent(new CustomEvent('town:wild-encounter', { detail }));
        engine.wake();
      },
    });
  }

  showCoralBubble(engine, 'Bellchime Bamboo Pagoda & Wind-Chime Shrine 🎋🎐', body, actions);
}

function openSeaGlassArchBubble(engine: TownEngine, statusBanner?: string): void {
  const bag = gameStore.getState().bag;
  const st = loadCoralCoastState();
  const today = new Date().toISOString().slice(0, 10);
  const canScan = st.seaGlassScanDate !== today;

  const shardSummary =
    `Your Shards — 🔴 Red: ${bag.red_shard || 0} | 🔵 Blue: ${bag.blue_shard || 0} | 🟡 Yellow: ${bag.yellow_shard || 0} | 🟢 Green: ${bag.green_shard || 0}`;
  const body =
    (statusBanner ? `${statusBanner}\n\n` : '') +
    `Hoenn Route 124 Treasure Hunter: "Bring colorful Shards washed up from Coral Coast caves or Dive Trenches — I’ll trade 1 Shard for any matching Evolution Stone!"\n${shardSummary}`;

  const actions: BubbleAction[] = [];
  if (canScan) {
    actions.push({
      label: '💎 Scan Sea-Glass Prism (Daily Free Shard)',
      onClick: () => {
        const res = claimDailySeaGlassShard();
        if (res.ok) {
          sfx.catchSuccess();
          engine.spawnFlyBurst(27, 18);
        } else {
          sfx.blip();
        }
        openSeaGlassArchBubble(engine, res.message);
      },
    });
  }

  for (const tr of SEA_GLASS_TRADES) {
    const have = bag[tr.shardKey] || 0;
    actions.push({
      label: `${tr.icon} Trade 1× ${tr.shardName} → ${tr.stoneName} (${have}/1)`,
      onClick: () => {
        const res = tradeSeaGlassShard(tr.id);
        if (res.ok) {
          sfx.confirm();
          engine.spawnFlyBurst(27, 18);
        } else {
          sfx.bump();
        }
        openSeaGlassArchBubble(engine, res.message);
      },
    });
  }

  showCoralBubble(engine, 'Tidal Sea-Glass Arch · Treasure Hunter 💎🏺', body, actions);
}

function openCoastBoulderBubble(engine: TownEngine): void {
  const smashed = isCoastBoulderSmashedToday();
  const partnerName = gameStore.getState().party[0]?.name || engine.activeFollower?.name || 'Your partner';
  if (smashed) {
    sfx.blip();
    showCoralBubble(
      engine,
      'Shattered Coastal Crag Boulder 🪨💨',
      'Freshly cracked granite rubble! Hidden Shards and sea minerals re-form inside tomorrow.'
    );
    return;
  }

  sfx.select();
  showCoralBubble(
    engine,
    'Cracked Coastal Boulder (HM Rock Smash) 💥🪨',
    `Deep fractures run across this heavy sea-cliff boulder. ${partnerName} senses sparkling Shards and sea-salt trapped inside!`,
    [
      {
        label: `💥 Use Rock Smash (${partnerName})!`,
        onClick: () => {
          const res = smashCoastBoulder(partnerName);
          if (res.ok) {
            sfx.catchSuccess();
            engine.spawnFlyBurst(16, 14);
          } else {
            sfx.bump();
          }
          showCoralBubble(engine, 'HM Rock Smash! 💥✨', res.message);
        },
      },
    ]
  );
}

function openTikiSmoothieBubble(engine: TownEngine, statusBanner?: string): void {
  const freeAvail = isDailyFreeSmoothieAvailable();
  const money = gameStore.getState().pokedollars;
  const body =
    (statusBanner ? `${statusBanner}\n\n` : '') +
    `Coconut Cape Tiki Bar (Balance: ₱${money})${freeAvail ? ' · 🎁 Daily Free Pecha Breeze available!' : ''}`;

  const actions: BubbleAction[] = TIKI_SMOOTHIE_MENU.map((item) => {
    const costLabel =
      item.freeOnceDaily && freeAvail ? 'FREE TODAY' : `₱${item.cost}`;
    return {
      label: `${item.icon} ${item.name} (${costLabel}) — ${item.desc}`,
      onClick: () => {
        const res = orderTikiSmoothie(item.id);
        if (res.ok) {
          sfx.heal();
          if (res.refillStamina) engine.callbacks.onRefill();
          if (res.speedSeconds > 0) engine.activateCoffeeBoost(res.speedSeconds);
          engine.spawnFlyBurst(18, 23);
          openTikiSmoothieBubble(engine, res.message);
        } else {
          sfx.bump();
          openTikiSmoothieBubble(engine, res.message);
        }
      },
    };
  });

  actions.push({
    label: '🏐 Play Beach Volleyball (/surf-shack?tab=volley)',
    href: '/surf-shack?tab=volley',
  });

  showCoralBubble(engine, 'Coconut Cape Tiki Smoothie Bar 🥥🌺🍹', body, actions);
}

/**
 * Handles interactive Coral Coast Phase 2 landmarks cleanly outside the town monolith:
 * - Bellchime Bamboo Pagoda Wind-Chime Shrine (24..26, 7..8 | walkTo 25, 9)
 * - Tidal Sea-Glass Arch Treasure Hunter (26..28, 17..18 | walkTo 27, 19)
 * - Cracked Coastal Boulder (15..16, 14..15 | walkTo 17, 14)
 * - Tiki Smoothie Bar Multi-Berry Menu (17..19, 21..22 | walkTo 18, 23)
 */
export function handleCoralCoastLandmarks(
  engine: TownEngine,
  fx: number,
  fy: number,
  activeTarget: string | null
): boolean {
  if (engine.currentScene !== 'town') return false;

  const isBellchime =
    activeTarget === 'bellchime-pagoda' ||
    (fx >= 24 && fx <= 26 && fy >= 7 && fy <= 8) ||
    (engine.playerPos.x === 25 && engine.playerPos.y === 9);
  if (isBellchime) {
    sfx.select();
    openBellchimeShrineBubble(engine);
    return true;
  }

  const isSeaGlass =
    activeTarget === 'tidal-grotto' ||
    (fx >= 26 && fx <= 28 && fy >= 17 && fy <= 18) ||
    (engine.playerPos.x === 27 && engine.playerPos.y === 19);
  if (isSeaGlass) {
    sfx.select();
    openSeaGlassArchBubble(engine);
    return true;
  }

  const isBoulder =
    activeTarget === 'coast-boulder' ||
    (fx >= 15 && fx <= 16 && fy >= 14 && fy <= 15);
  if (isBoulder) {
    openCoastBoulderBubble(engine);
    return true;
  }

  const isTikiBar =
    activeTarget === 'tiki-oasis' ||
    (fx >= 17 && fx <= 19 && fy >= 21 && fy <= 22) ||
    (engine.playerPos.x === 18 && engine.playerPos.y === 24);
  if (isTikiBar) {
    sfx.select();
    openTikiSmoothieBubble(engine);
    return true;
  }

  if (handleCoralCoastBeachcombingAndTide(engine, fx, fy, activeTarget)) {
    return true;
  }

  return false;
}

function openTidePoolBubble(engine: TownEngine, statusBanner?: string): void {
  const tide = getCoralCoastTideState();
  if (!tide.isLowTide) {
    showCoralBubble(
      engine,
      'Coral Coast Tide Pool (High Tide) 🌊',
      `${statusBanner ? `${statusBanner}\n\n` : ''}High Tide swells cover the rocky basin at (13..14, 25..26) right now! Tide shifts again in ~${tide.nextChangeMinutes} min.`,
      [
        {
          label: '🐚 Preview Low Tide Now (Expose Tide Pool)',
          onClick: () => {
            sfx.select();
            setCoralTideOverride('low');
            openTidePoolBubble(engine, 'The ocean tide receded — the Tide Pool basin is now exposed!');
          },
        },
      ]
    );
    return;
  }

  showCoralBubble(
    engine,
    'Coral Coast Low-Tide Pool (13..14, 25..26) 🐚🌊',
    `${statusBanner ? `${statusBanner}\n\n` : ''}Warm low-tide shallows reveal wild Corsola, Shellder & Krabby plus daily Shoal minerals!`,
    [
      {
        label: '🐚 Search Tide Pool (Encounter + Daily Shoal Bonus)',
        onClick: () => {
          const leadLv = gameStore.getState().party[0]?.level || 18;
          const res = exploreLowTidePool(leadLv);
          sfx.encounter();
          engine.spawnFlyBurst(14, 25);
          if (res.bonusLootMessage) {
            window.dispatchEvent(new CustomEvent('town:editor-toast', { detail: res.bonusLootMessage }));
          }
          window.dispatchEvent(new CustomEvent('town:wild-encounter', { detail: res.detail }));
          engine.wake();
        },
      },
      {
        label: '🔔 Craft Shell Bell (/surf-shack?tab=gear)',
        href: '/surf-shack?tab=gear',
      },
    ]
  );
}

export function handleCoralCoastBeachcombingAndTide(
  engine: TownEngine,
  fx: number,
  fy: number,
  activeTarget: string | null
): boolean {
  if (engine.currentScene !== 'town') return false;

  const dailySpots = getDailyBeachcombingSpots();
  const matchedSpot = activeTarget?.startsWith('beachcomb:')
    ? dailySpots.find((s) => s.id === activeTarget.slice('beachcomb:'.length))
    : dailySpots.find(
        (s) =>
          !isBeachcombClaimedToday(s.id) &&
          ((s.x === fx && s.y === fy) || (s.x === engine.playerPos.x && s.y === engine.playerPos.y))
      );

  if (matchedSpot) {
    const res = claimBeachcombingSpot(matchedSpot.id);
    if (res.ok) {
      sfx.catchSuccess();
      engine.spawnFlyBurst(matchedSpot.x, matchedSpot.y);
    } else {
      sfx.blip();
    }
    showCoralBubble(engine, 'Coral Coast Beachcombing 🐚✨', res.message);
    return true;
  }

  const isTidePool =
    activeTarget === 'coral-tide-pool' ||
    (fx >= 13 && fx <= 14 && fy >= 25 && fy <= 26);
  if (isTidePool) {
    sfx.select();
    openTidePoolBubble(engine);
    return true;
  }

  return false;
}

function openPeekoFerryBubble(engine: TownEngine): void {
  const oceanSt = loadCoralOceanState();
  const actions: BubbleAction[] = PEEKOS_FERRY_ROUTES.map((route) => ({
    label: `${route.icon} Sail to ${route.name}`,
    onClick: () => {
      sfx.confirm();
      recordFerryTrip();
      engine.spawnFlyBurst(engine.playerPos.x, engine.playerPos.y);
      if (!route.offshoreWater && engine.isRidingPokemon) {
        engine.setPokeRide(false);
      }
      engine.flyTo(route.x, route.y, `SS Peeko Breeze → ${route.name}`);
    },
  }));

  showCoralBubble(
    engine,
    'SS Peeko Breeze · Coastal Ferry Charter ⛵🌊',
    `Captain Briney’s white-and-blue coastal sailboat rides the North Bay swells (Voyages logged: ${oceanSt.ferryTripsTotal}). Pick any destination pier across Coral Coast:`,
    actions
  );
}

function openAnglerSkiffBubble(engine: TownEngine, statusBanner?: string): void {
  const st = loadCoralOceanState();
  const rodLabel = getPlayerRodTier().replace('_', ' ').toUpperCase();
  const body =
    (statusBanner ? `${statusBanner}\n\n` : '') +
    `Old Angler’s Skiff (3, 14): "Watch those 3 daily Bubbling Spots along the shore! Chain 3+ catches without losing a bite for boosted Shiny/rare odds."\n` +
    `Progress — Catches: ${st.fishReeledTotal}/3 | Best Chain: ${st.bestFishingChain}/2 | Equipped: ${rodLabel}`;

  const actions: BubbleAction[] = [];
  if (!st.anglerQuestClaimed) {
    actions.push({
      label:
        st.fishReeledTotal >= 3 || st.bestFishingChain >= 2
          ? '🏆 Claim Super Rod & 3× Net Balls!'
          : '🎁 Check Super Rod Quest Status',
      onClick: () => {
        const res = claimAnglerSkiffReward();
        if (res.ok) {
          sfx.catchSuccess();
          engine.spawnFlyBurst(3, 14);
        } else {
          sfx.blip();
        }
        openAnglerSkiffBubble(engine, res.message);
      },
    });
  }
  actions.push({
    label: '🎣 Cast Fishing Line Here',
    onClick: () => {
      engine.callbacks.onBubble?.('', '');
      engine.rpgOverworld.castOrReelFishingRod(engine);
    },
  });

  showCoralBubble(engine, "Old Rod Angler's Skiff · Chain Fishing Guide 🛶🎣", body, actions);
}

function openWhirlpoolGrottoBubble(engine: TownEngine, statusBanner?: string): void {
  const claimed = isWhirlpoolGrottoClaimedToday();
  const isFriday = isFridayLaprasDay();
  const body =
    (statusBanner ? `${statusBanner}\n\n` : '') +
    `Churning whirlpools ring this hollowed sea-rock alcove at (4, 8). Beneath the spray lies a sheltered crystal sea-cave!` +
    (isFriday ? '\n🎵 Friday Sea-Song Tide is active — Lapras resonates strongly here today!' : '');

  const actions: BubbleAction[] = [];
  if (!claimed) {
    actions.push({
      label: '🌀 Calm Whirlpool & Explore Grotto Cache',
      onClick: () => {
        const res = exploreWhirlpoolGrotto();
        if (res.ok) {
          sfx.catchSuccess();
          engine.spawnFlyBurst(4, 8);
        } else {
          sfx.blip();
        }
        openWhirlpoolGrottoBubble(engine, res.message);
      },
    });
  }

  actions.push({
    label: isFriday ? '❄️ Encounter Friday Song Lapras!' : '❄️ Encounter Wild Grotto Lapras!',
    onClick: () => {
      sfx.encounter();
      const leadLv = gameStore.getState().party[0]?.level || 20;
      const detail = buildGrottoLaprasEncounter(leadLv);
      window.dispatchEvent(new CustomEvent('town:wild-encounter', { detail }));
      engine.wake();
    },
  });

  showCoralBubble(engine, 'Whirlpool Sea-Rock Secret Grotto 🌀❄️', body, actions);
}

/**
 * Handles offshore boats (SS Peeko Breeze Ferry + Angler Skiff Quest) and the
 * Northern Whirlpool Sea-Rock Secret Grotto (4, 8).
 */
export function handleCoralCoastBoatsAndWhirlpool(
  engine: TownEngine,
  fx: number,
  fy: number,
  activeTarget: string | null
): boolean {
  if (engine.currentScene !== 'town') return false;

  const isPeeko =
    activeTarget === 'boat:boat_peeko_yacht' ||
    findOffshoreBoatAtTile(fx, fy)?.id === 'boat_peeko_yacht';
  if (isPeeko) {
    sfx.select();
    openPeekoFerryBubble(engine);
    return true;
  }

  const isSkiff =
    activeTarget === 'boat:boat_angler_skiff' ||
    findOffshoreBoatAtTile(fx, fy)?.id === 'boat_angler_skiff';
  if (isSkiff) {
    sfx.select();
    openAnglerSkiffBubble(engine);
    return true;
  }

  const isWhirlGrotto = activeTarget === 'whirlpool-grotto' || (fx === 4 && fy === 8);
  if (isWhirlGrotto) {
    sfx.select();
    openWhirlpoolGrottoBubble(engine);
    return true;
  }

  return false;
}
